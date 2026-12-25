import XCTest
@testable import PeekDeliveryTracker

/// The checks an opening or a refresh by hand brought forward, as the store follows them: the list's `checking`, or the
/// refresh's jobs, asked after every 2 s, the list read again once one ends, or a refresh's starts, its parcel's mark set
/// and counted with what started it, and nothing of it kept in the saved list. A refresh waits 10 s at most for its
/// checks. The store's clock is moved by hand.
@MainActor
final class ParcelCheckStoreTests: XCTestCase {
    private let start = DateParser.date("2026-12-12T09:00:00Z")!

    @MainActor private struct Signed {
        let store: ParcelStore
        let session: SessionStore
        let server: CheckServer
        let clock: HandClock
        let counted: Counted
        let user: UUID
        let parcel: UUID
        let transport: URLSession

        func close() {
            session.forceSignOut()
            transport.invalidateAndCancel()
        }
    }

    private final class Counted {
        var events: [String] = []
        var reasons: [CheckingReason?] = []
    }

    /// `opening`: the first read of the list names a check an opening brought forward.
    private func signedIn(opening: Bool = true) async throws -> Signed {
        let transport = CheckTestURLProtocol.transport()
        let configuration = AppConfiguration(
            mode: .api, apiBaseURL: URL(string: "https://checks.test")!, supabaseURL: URL(string: "https://checks.test")!,
            supabasePublishableKey: "public", googleAuthEnabled: false, appleAuthEnabled: false, emailOTPEnabled: true,
            appGroupIdentifier: "checks.test"
        )
        let user = AuthUser(id: UUID(), email: "reader@example.test", isAnonymous: false)
        let signedIn = try JSONEncoder.deliveryTracker.encode(AuthSession(
            accessToken: "access", tokenType: "bearer", expiresIn: 3600,
            expiresAt: Int(Date().timeIntervalSince1970) + 3600, refreshToken: "refresh", user: user
        ))
        let server = CheckServer(parcel: UUID(), job: UUID())
        server.opening = opening
        CheckTestURLProtocol.handler = { request in
            request.url?.path == "/auth/v1/verify" ? (200, signedIn) : server.answer(request)
        }
        let clock = HandClock(start)
        let counted = Counted()
        let session = SessionStore(configuration: configuration, persistence: CheckTestSessionPersistence(), transport: transport)
        let store = ParcelStore(
            configuration: configuration, session: session, localizer: Localizer(), transport: transport,
            device: DeviceParcels(client: .api(configuration: configuration, transport: transport), storage: CheckTestStorage()),
            deviceNotifications: DeviceNotificationAccess(status: { .denied }, request: {}, register: {}, token: { nil }),
            checks: ParcelChecks { counted.events.append($0); counted.reasons.append($1) },
            checkClock: ParcelCheckClock(now: { clock.now }, sleep: { try await clock.sleep(until: $0) })
        )
        try await session.verifyCode(email: "reader@example.test", code: "123456")
        return Signed(store: store, session: session, server: server, clock: clock, counted: counted, user: user.id,
                      parcel: server.parcel, transport: transport)
    }

    private func at(_ seconds: Int) -> Date { start.addingTimeInterval(TimeInterval(seconds)) }
    private func at(_ seconds: Double) -> Date { start.addingTimeInterval(seconds) }

    /// Waits, two minutes at most, for what the store does once the clock moved: a busy test machine can stall it for half a minute.
    private func eventually(_ what: String, file: StaticString = #filePath, line: UInt = #line, _ done: () -> Bool) async {
        let deadline = Date().addingTimeInterval(120)
        while !done() {
            if Date() > deadline { return XCTFail("Never happened: \(what)", file: file, line: line) }
            try? await Task.sleep(for: .milliseconds(5))
        }
    }

    /// Lets anything the store would wrongly do happen.
    private func pause() async {
        try? await Task.sleep(for: .milliseconds(150))
    }

    func testACheckShowsAtOnceIsFollowedAndEndsWithItsNews() async throws {
        let signed = try await signedIn()
        defer { signed.close() }
        await signed.store.load()
        XCTAssertEqual(signed.store.parcelChecks, [signed.parcel: .checking])
        XCTAssertEqual(signed.counted.events, ["parcel-checking-shown"])
        await eventually("asks after the job in 2 seconds") { signed.clock.waits(at: at(2)) }

        signed.clock.advance(to: at(2))
        await eventually("asked once") { signed.server.jobAsks.count == 1 && signed.clock.waits(at: at(4)) }
        XCTAssertEqual(signed.server.jobAsks, [signed.server.job.uuidString])
        XCTAssertEqual(signed.server.listReads, 1)

        signed.server.answered = true
        signed.clock.advance(to: at(4))
        await eventually("reads the list again as the job ends") {
            signed.server.listReads == 2 && signed.store.parcelChecks.isEmpty
                && signed.counted.events == ["parcel-checking-shown", "parcel-checking-news"]
        }
        // Each counted with what started the check, as the list said.
        XCTAssertEqual(signed.counted.reasons, [.opened, .opened])
        // The read that settles it is no look at the parcels, which would record an opening.
        XCTAssertEqual(signed.server.listHidden, [false, true])

        // Nothing more is asked once the check has ended.
        signed.clock.advance(to: at(14))
        await pause()
        XCTAssertEqual(signed.server.jobAsks.count, 2)
        XCTAssertEqual(signed.server.listReads, 2)
    }

    func testACheckNobodyAnswersIsGivenUpAfter45Seconds() async throws {
        let signed = try await signedIn()
        defer { signed.close() }
        await signed.store.load()
        await eventually("asks after the job in 2 seconds") { signed.clock.waits(at: at(2)) }
        for ask in 1...22 {
            signed.clock.advance(to: at(2 * ask))
            // The next ask's wait. At 10 s the mark waits too, to turn slow: there the follow's wait is the second, and
            // moving the clock on before it has begun would let the follow sleep from 10 s to 12 s.
            let next = 2 * ask + 2
            let waiting = TimeInterval(next) == ParcelChecks.slowAfter ? 2 : 1
            await eventually("ask \(ask)") { signed.server.jobAsks.count == ask && signed.clock.waiting(at: at(next)) == waiting }
            if ask == 5 { await eventually("still checking from 10 s") { signed.store.parcelChecks == [signed.parcel: .slow] } }
        }
        signed.clock.advance(to: at(45))
        await eventually("given up at 45 s") {
            signed.store.parcelChecks == [signed.parcel: .failed]
                && signed.counted.events == ["parcel-checking-shown", "parcel-checking-no-answer"]
        }
        signed.clock.advance(to: at(46))
        await eventually("stops following") { signed.clock.idle }
        signed.clock.advance(to: at(56))
        await pause()
        XCTAssertEqual(signed.server.jobAsks.count, 22)
        XCTAssertEqual(signed.server.listReads, 1)
        XCTAssertEqual(signed.store.parcelChecks, [signed.parcel: .failed])
    }

    func testACheckInTheQueueIsFollowedPast45SecondsAndTheListReadAgainAsItStarts() async throws {
        let signed = try await signedIn()
        defer { signed.close() }
        signed.server.queued = true
        await signed.store.load()
        await eventually("asks after the job in 2 seconds") { signed.clock.waits(at: at(2)) }
        for ask in 1...30 {
            signed.clock.advance(to: at(2 * ask))
            // As above: at 10 s the mark waits too.
            let next = 2 * ask + 2
            let waiting = TimeInterval(next) == ParcelChecks.slowAfter ? 2 : 1
            await eventually("ask \(ask)") { signed.server.jobAsks.count == ask && signed.clock.waiting(at: at(next)) == waiting }
        }
        XCTAssertEqual(signed.store.parcelChecks, [signed.parcel: .slow])
        XCTAssertEqual(signed.server.listReads, 1)

        signed.server.queued = false
        signed.clock.advance(to: at(62))
        await eventually("reads the list again as the check starts") { signed.server.listReads == 2 && signed.clock.waits(at: at(64)) }
        XCTAssertEqual(signed.store.parcelChecks, [signed.parcel: .slow])
        XCTAssertEqual(signed.counted.events, ["parcel-checking-shown"])

        signed.server.answered = true
        signed.clock.advance(to: at(64))
        await eventually("settles as it ends") {
            signed.store.parcelChecks.isEmpty && signed.counted.events == ["parcel-checking-shown", "parcel-checking-news"]
        }
    }

    func testAnErrorStopsFollowingTheCheck() async throws {
        let signed = try await signedIn()
        defer { signed.close() }
        signed.server.failing = true
        await signed.store.load()
        await eventually("asks after the job in 2 seconds") { signed.clock.waits(at: at(2)) }
        signed.clock.advance(to: at(2))
        await eventually("asked once") { signed.server.jobAsks.count == 1 }
        await pause()
        signed.clock.advance(to: at(10))
        await pause()
        XCTAssertEqual(signed.server.jobAsks.count, 1)
        XCTAssertEqual(signed.server.listReads, 1)
    }

    func testARefreshWhoseCheckEndsWithinTenSecondsEndsAsBeforeAndItsParcelShowsTheCheck() async throws {
        let signed = try await signedIn(opening: false)
        defer { signed.close() }
        await signed.store.load()
        XCTAssertEqual(signed.store.parcelChecks, [:])
        let start = try await signed.store.refreshAll()
        XCTAssertEqual(start, .queued)
        XCTAssertTrue(signed.store.refreshing)
        await eventually("follows its job from 2 s, and waits for it 10 s") {
            signed.clock.waits(at: at(2)) && signed.clock.waits(at: at(10))
        }
        XCTAssertEqual(signed.server.refreshAsks, ["/api/sync"])

        // Waiting its turn: nothing to read.
        signed.clock.advance(to: at(2))
        await eventually("asked once") { signed.server.jobAsks.count == 1 && signed.clock.waits(at: at(4)) }
        XCTAssertEqual(signed.server.jobAsks, [signed.server.refreshJob.uuidString])
        XCTAssertEqual(signed.server.listReads, 1)

        // Its check starts: the list is read again, and the parcel shows it a moment later.
        signed.server.refresh = .running
        signed.clock.advance(to: at(4))
        await eventually("reads the list as the check starts") { signed.server.listReads == 2 && signed.clock.waits(at: at(6)) }
        signed.clock.advance(to: at(4.3))
        await eventually("the mark shows") { signed.store.parcelChecks == [signed.parcel: .checking] }
        XCTAssertTrue(signed.store.refreshing)

        // It ends: one read, the parcel settles with its news, and the refresh ends as it always has.
        signed.server.refresh = .succeeded
        signed.clock.advance(to: at(6))
        await eventually("the refresh ends") { !signed.store.refreshing }
        XCTAssertEqual(signed.store.refreshOutcome?.result, .updated)
        XCTAssertEqual(signed.server.listReads, 3)
        XCTAssertEqual(signed.server.listHidden, [false, true, true])
        await eventually("the parcel settles") { signed.store.parcelChecks.isEmpty }
        XCTAssertEqual(signed.counted.events, ["parcel-checking-shown", "parcel-checking-news"])
        XCTAssertEqual(signed.counted.reasons, [.refresh, .refresh])
        await eventually("nothing more is followed or waited for") { signed.clock.idle }
    }

    func testARefreshStillCheckingAfterTenSecondsEndsThereAndTheFollowCarriesOn() async throws {
        let signed = try await signedIn(opening: false)
        defer { signed.close() }
        await signed.store.load()
        _ = try await signed.store.refreshAll()
        await eventually("follows its job from 2 s, and waits for it 10 s") {
            signed.clock.waits(at: at(2)) && signed.clock.waits(at: at(10))
        }
        // Its turn doesn't come within 10 s.
        for ask in 1...4 {
            signed.clock.advance(to: at(2 * ask))
            let next = 2 * ask + 2
            await eventually("ask \(ask)") {
                signed.server.jobAsks.count == ask && signed.clock.waiting(at: at(next)) == (next == 10 ? 2 : 1)
            }
        }
        XCTAssertTrue(signed.store.refreshing)
        XCTAssertEqual(signed.server.listReads, 1)

        signed.clock.advance(to: at(10))
        await eventually("the refresh ends, still checking") { !signed.store.refreshing }
        XCTAssertEqual(signed.store.refreshOutcome?.result, .stillChecking)
        XCTAssertNil(signed.store.errorMessage)
        await eventually("the follow goes on") { signed.server.jobAsks.count == 5 && signed.clock.waits(at: at(12)) }

        // The check starts: the list is read again, and the parcel shows it.
        signed.server.refresh = .running
        signed.clock.advance(to: at(12))
        await eventually("reads the list as the check starts") { signed.server.listReads == 2 && signed.clock.waits(at: at(14)) }
        signed.clock.advance(to: at(12.3))
        await eventually("the mark shows") { signed.store.parcelChecks == [signed.parcel: .checking] }
        signed.clock.advance(to: at(14))
        await eventually("asked again") { signed.server.jobAsks.count == 7 && signed.clock.waits(at: at(16)) }
        XCTAssertEqual(signed.server.listReads, 2, "A check seen running again is not read again")

        // It ends: the list is read again and the parcel settles.
        signed.server.refresh = .succeeded
        signed.clock.advance(to: at(16))
        await eventually("reads the list as the check ends") {
            signed.server.listReads == 3 && signed.store.parcelChecks.isEmpty
                && signed.counted.events == ["parcel-checking-shown", "parcel-checking-news"]
        }
        XCTAssertEqual(signed.counted.reasons, [.refresh, .refresh])
        XCTAssertEqual(signed.server.listHidden, [false, true, true])
        await eventually("nothing more is followed") { signed.clock.idle }
    }

    func testARefreshWithNothingDueEndsAtOnce() async throws {
        let signed = try await signedIn(opening: false)
        defer { signed.close() }
        signed.server.refreshQueues = false
        await signed.store.load()
        _ = try await signed.store.refreshAll()
        await eventually("the refresh ends") { !signed.store.refreshing }
        XCTAssertEqual(signed.store.refreshOutcome?.result, .unchanged)
        XCTAssertEqual(signed.server.listReads, 2)
        XCTAssertEqual(signed.server.jobAsks, [])
        XCTAssertTrue(signed.clock.idle)
    }

    func testARefreshWhoseCheckFailsWithinTenSecondsFails() async throws {
        let signed = try await signedIn(opening: false)
        defer { signed.close() }
        await signed.store.load()
        _ = try await signed.store.refreshAll()
        await eventually("follows its job from 2 s") { signed.clock.waits(at: at(2)) }
        signed.server.refresh = .failed
        signed.clock.advance(to: at(2))
        await eventually("the refresh ends") { !signed.store.refreshing }
        guard case .failed = signed.store.refreshOutcome?.result else {
            return XCTFail("Expected a failed refresh, got \(String(describing: signed.store.refreshOutcome?.result))")
        }
        XCTAssertEqual(signed.server.listReads, 2)
        await eventually("nothing more is followed or waited for") { signed.clock.idle }
    }

    func testAParcelPagesRefreshStillCheckingAfterTenSecondsSaysSoAndItsParcelCarriesOn() async throws {
        let signed = try await signedIn(opening: false)
        defer { signed.close() }
        await signed.store.load()
        let parcel = try XCTUnwrap(signed.store.parcels.first)
        let refresh = Task { try await signed.store.refresh(parcel) }
        await eventually("follows its job from 2 s, and waits for it 10 s") {
            signed.clock.waits(at: at(2)) && signed.clock.waits(at: at(10))
        }
        XCTAssertEqual(signed.server.refreshAsks, ["/api/packages/\(parcel.id.uuidString)/sync"])

        signed.server.refresh = .running
        signed.clock.advance(to: at(2))
        await eventually("reads the list as the check starts") { signed.server.listReads == 2 && signed.clock.waits(at: at(4)) }
        for ask in 2...4 {
            signed.clock.advance(to: at(2 * ask))
            let next = 2 * ask + 2
            await eventually("ask \(ask)") {
                signed.server.jobAsks.count == ask && signed.clock.waiting(at: at(next)) == (next == 10 ? 2 : 1)
            }
        }
        XCTAssertEqual(signed.store.parcelChecks, [signed.parcel: .checking])

        signed.clock.advance(to: at(10))
        do {
            try await refresh.value
            XCTFail("Expected the refresh to stop waiting")
        } catch DeliveryAPIError.refreshTimeout {}
        XCTAssertEqual(signed.store.parcelChecks, [signed.parcel: .checking])
        await eventually("the follow goes on") { signed.server.jobAsks.count == 5 && signed.clock.waits(at: at(12)) }
        XCTAssertEqual(signed.server.listReads, 2)

        signed.server.refresh = .succeeded
        signed.clock.advance(to: at(12))
        await eventually("reads the list as the check ends") {
            signed.server.listReads == 3 && signed.store.parcelChecks.isEmpty
                && signed.counted.events == ["parcel-checking-shown", "parcel-checking-news"]
        }
        XCTAssertEqual(signed.counted.reasons, [.refresh, .refresh])
    }

    func testTheSavedListKeepsNoCheck() async throws {
        let signed = try await signedIn()
        defer { signed.close() }
        await signed.store.load()
        XCTAssertNotNil(signed.store.parcels.first?.checkingSince, "The list on screen has it")
        let file = try FileManager.default.url(for: .applicationSupportDirectory, in: .userDomainMask, appropriateFor: nil, create: true)
            .appending(path: "ParcelCache/\(signed.user.uuidString).json")
        await eventually("saves the list") { FileManager.default.fileExists(atPath: file.path) }
        let saved = try Data(contentsOf: file)
        XCTAssertTrue(String(decoding: saved, as: UTF8.self).contains("TESTPARCEL678"))
        XCTAssertFalse(String(decoding: saved, as: UTF8.self).contains("checkingSince"))
        XCTAssertFalse(String(decoding: saved, as: UTF8.self).contains("checkingReason"))
        XCTAssertNil(try JSONDecoder.deliveryTracker.decode([Parcel].self, from: saved).first?.checkingSince)
    }
}

/// The account's side: its parcel, the check an opening brought forward under way until `answered`, the job asked after,
/// and a refresh by hand's job, as `refresh` says it is once one was asked for.
private final class CheckServer: @unchecked Sendable {
    let parcel: UUID
    let job: UUID
    let refreshJob = UUID()
    private let lock = NSLock()
    private var _opening = true
    private var _answered = false
    private var _queued = false
    private var _failing = false
    private var _refresh: SyncJobStatus?
    private var _refreshQueues = true
    private var _refreshAsks: [String] = []
    private var _jobAsks: [String] = []
    private var _listReads = 0
    private var _listHidden: [Bool] = []

    init(parcel: UUID, job: UUID) {
        self.parcel = parcel
        self.job = job
    }

    /// The list names a check an opening brought forward, until `answered`.
    var opening: Bool {
        get { lock.withLock { _opening } }
        set { lock.withLock { _opening = newValue } }
    }
    var answered: Bool {
        get { lock.withLock { _answered } }
        set { lock.withLock { _answered = newValue } }
    }
    /// That check still waits its turn.
    var queued: Bool {
        get { lock.withLock { _queued } }
        set { lock.withLock { _queued = newValue } }
    }
    var failing: Bool {
        get { lock.withLock { _failing } }
        set { lock.withLock { _failing = newValue } }
    }
    /// The refresh's job: queued as it is asked for, running from 09:00:03 on the parcel's mark, then ended.
    var refresh: SyncJobStatus? {
        get { lock.withLock { _refresh } }
        set { lock.withLock { _refresh = newValue } }
    }
    /// A refresh queues a check; otherwise the parcel was just checked, and none is.
    var refreshQueues: Bool {
        get { lock.withLock { _refreshQueues } }
        set { lock.withLock { _refreshQueues = newValue } }
    }
    var refreshAsks: [String] { lock.withLock { _refreshAsks } }
    var jobAsks: [String] { lock.withLock { _jobAsks } }
    var listReads: Int { lock.withLock { _listReads } }
    /// Whether each list read said it was out of sight (`hidden=true`).
    var listHidden: [Bool] { lock.withLock { _listHidden } }

    private func current() -> Parcel {
        let opened = _opening && !_answered
        let refreshing = _refresh == .running
        let refreshed = _refresh == .succeeded || _refresh == .failed
        let answered = (_opening && _answered) || refreshed
        let answeredAt = refreshed ? "2026-12-12T09:01:00Z" : "2026-12-12T09:00:03Z"
        // A refresh's check finds a new scan.
        return Parcel(id: parcel, trackingNumber: "TESTPARCEL678", label: "Synthetic parcel", carrier: .dhl, createdAt: "2026-12-01T08:00:00Z",
                      lastStatusText: refreshed ? "Sorted at the local depot" : nil,
                      lastSyncedAt: answered ? answeredAt : "2026-12-12T07:00:00Z",
                      checkedAt: answered ? answeredAt : "2026-12-12T07:00:00Z",
                      checkingSince: opened ? "2026-12-12T09:00:00Z" : refreshing ? "2026-12-12T09:00:03Z" : nil,
                      checkingReason: opened ? .opened : refreshing ? .refresh : nil,
                      checkingQueued: opened && _queued ? true : nil,
                      syncStatus: .ok, notificationsMuted: false,
                      newsAt: answered ? answeredAt : "2026-12-11T18:00:00Z")
    }

    func answer(_ request: URLRequest) -> (Int, Data) {
        lock.withLock {
            let path = request.url?.path ?? ""
            switch (request.httpMethod, path) {
            case ("POST", "/api/sync"), ("POST", "/api/packages/\(parcel.uuidString)/sync"):
                _refreshAsks.append(path)
                if _refreshQueues { _refresh = .queued }
                let queued = QueueResponse(queued: _refreshQueues, pending: _refreshQueues ? 1 : 0,
                                           jobIDs: _refreshQueues ? [refreshJob] : [])
                return (202, try! JSONEncoder.deliveryTracker.encode(queued))
            case (_, "/api/packages"):
                _listReads += 1
                _listHidden.append(URLComponents(url: request.url!, resolvingAgainstBaseURL: false)?
                    .queryItems?.contains { $0.name == "hidden" && $0.value == "true" } == true)
                // The list names a check under way, an opening's or a refresh's that runs.
                let checking = (_opening && !_answered ? [OpeningCheck(packageID: parcel, jobID: job)] : [])
                    + (_refresh == .running ? [OpeningCheck(packageID: parcel, jobID: refreshJob)] : [])
                let list = PackageListResponse(packages: [current()], checking: checking.isEmpty ? nil : checking)
                return (200, try! JSONEncoder.deliveryTracker.encode(list))
            case (_, "/api/sync/jobs"):
                let ids = URLComponents(url: request.url!, resolvingAgainstBaseURL: false)?
                    .queryItems?.first { $0.name == "ids" }?.value ?? ""
                _jobAsks.append(ids)
                if _failing { return (500, Data(#"{"error":"unavailable"}"#.utf8)) }
                let jobs = ids.split(separator: ",").compactMap { UUID(uuidString: String($0)) }.compactMap { id -> SyncJobResponse? in
                    if id == job {
                        return SyncJobResponse(id: job, status: _answered ? .succeeded : _queued ? .queued : .running, packageID: parcel,
                                               requestedAt: "2026-12-12T09:00:00Z")
                    }
                    guard id == refreshJob, let status = _refresh else { return nil }
                    return SyncJobResponse(id: refreshJob, status: status, packageID: parcel, requestedAt: "2026-12-12T09:00:00Z",
                                           result: status == .failed ? SyncSummary(errors: 1) : nil,
                                           error: status == .failed ? "The carrier could not be reached" : nil)
                }
                return (200, try! JSONEncoder.deliveryTracker.encode(SyncJobListResponse(jobs: jobs)))
            default:
                return (404, Data(#"{"error":"not_found"}"#.utf8))
            }
        }
    }
}

/// A clock the test moves: what the store waits for wakes once the test moves past it.
@MainActor
private final class HandClock {
    private(set) var now: Date
    private var sleepers: [(id: UUID, until: Date, wake: CheckedContinuation<Void, Error>)] = []

    init(_ now: Date) { self.now = now }

    func sleep(until moment: Date) async throws {
        let id = UUID()
        try await withTaskCancellationHandler {
            try await withCheckedThrowingContinuation { (wake: CheckedContinuation<Void, Error>) in
                if Task.isCancelled {
                    wake.resume(throwing: CancellationError())
                } else if moment <= now {
                    wake.resume()
                } else {
                    sleepers.append((id, moment, wake))
                }
            }
        } onCancel: {
            Task { @MainActor in self.cancel(id) }
        }
    }

    private func cancel(_ id: UUID) {
        guard let index = sleepers.firstIndex(where: { $0.id == id }) else { return }
        sleepers.remove(at: index).wake.resume(throwing: CancellationError())
    }

    /// Something waits until `moment`.
    func waits(at moment: Date) -> Bool { waiting(at: moment) > 0 }

    /// How many wait until `moment`.
    func waiting(at moment: Date) -> Int { sleepers.filter { abs($0.until.timeIntervalSince(moment)) < 0.001 }.count }

    /// Nothing waits.
    var idle: Bool { sleepers.isEmpty }

    /// Moves to `moment` and wakes everything due by then.
    func advance(to moment: Date) {
        now = moment
        let due = sleepers.filter { $0.until <= moment }
        sleepers.removeAll { $0.until <= moment }
        for sleeper in due { sleeper.wake.resume() }
    }
}

private final class CheckTestStorage: DeviceParcelStorage {
    var parcels: [DeviceParcel] = []
    var keys: [String: String] = [:]
    func load() -> (parcels: [DeviceParcel], keys: [String: String]) { (parcels, keys) }
    func save(_ parcels: [DeviceParcel], keys: [String: String]) { self.parcels = parcels; self.keys = keys }
}

private final class CheckTestSessionPersistence: SessionPersistence {
    var data: Data?
    func save<T: Encodable>(_ value: T) throws { data = try JSONEncoder.deliveryTracker.encode(value) }
    func load<T: Decodable>() -> T? { data.flatMap { try? JSONDecoder.deliveryTracker.decode(T.self, from: $0) } }
    func delete() { data = nil }
}

private final class CheckTestURLProtocol: URLProtocol {
    nonisolated(unsafe) static var handler: ((URLRequest) -> (Int, Data))?

    static func transport() -> URLSession {
        let configuration = URLSessionConfiguration.ephemeral
        configuration.protocolClasses = [CheckTestURLProtocol.self]
        return URLSession(configuration: configuration)
    }

    override class func canInit(with request: URLRequest) -> Bool { request.url?.host == "checks.test" }
    override class func canonicalRequest(for request: URLRequest) -> URLRequest { request }
    override func startLoading() {
        let (status, data) = Self.handler?(request) ?? (500, Data())
        client?.urlProtocol(self, didReceive: HTTPURLResponse(url: request.url!, statusCode: status, httpVersion: nil,
                                                              headerFields: ["Content-Type": "application/json"])!, cacheStoragePolicy: .notAllowed)
        client?.urlProtocol(self, didLoad: data)
        client?.urlProtocolDidFinishLoading(self)
    }
    override func stopLoading() {}
}
