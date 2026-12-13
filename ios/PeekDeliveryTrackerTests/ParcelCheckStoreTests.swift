import XCTest
@testable import PeekDeliveryTracker

/// The checks an opening brought forward, as the store follows them: the list's `checking` asked after every 2 s, the
/// list read again once one ends, its parcel's mark set and counted, and nothing of it kept in the saved list. The
/// store's clock is moved by hand.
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

    private final class Counted { var events: [String] = [] }

    private func signedIn() async throws -> Signed {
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
            checks: ParcelChecks { counted.events.append($0) },
            checkClock: ParcelCheckClock(now: { clock.now }, sleep: { try await clock.sleep(until: $0) })
        )
        store.setDeliveryLiveActivitiesEnabled(false)
        try await session.verifyCode(email: "reader@example.test", code: "123456")
        return Signed(store: store, session: session, server: server, clock: clock, counted: counted, user: user.id,
                      parcel: server.parcel, transport: transport)
    }

    private func at(_ seconds: Int) -> Date { start.addingTimeInterval(TimeInterval(seconds)) }

    /// Waits, a few seconds at most, for what the store does once the clock moved.
    private func eventually(_ what: String, file: StaticString = #filePath, line: UInt = #line, _ done: () -> Bool) async {
        let deadline = Date().addingTimeInterval(5)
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
        XCTAssertNil(try JSONDecoder.deliveryTracker.decode([Parcel].self, from: saved).first?.checkingSince)
    }
}

/// The account's side: its parcel, the check under way until `answered`, and the job asked after.
private final class CheckServer: @unchecked Sendable {
    let parcel: UUID
    let job: UUID
    private let lock = NSLock()
    private var _answered = false
    private var _failing = false
    private var _jobAsks: [String] = []
    private var _listReads = 0
    private var _listHidden: [Bool] = []

    init(parcel: UUID, job: UUID) {
        self.parcel = parcel
        self.job = job
    }

    var answered: Bool {
        get { lock.withLock { _answered } }
        set { lock.withLock { _answered = newValue } }
    }
    var failing: Bool {
        get { lock.withLock { _failing } }
        set { lock.withLock { _failing = newValue } }
    }
    var jobAsks: [String] { lock.withLock { _jobAsks } }
    var listReads: Int { lock.withLock { _listReads } }
    /// Whether each list read said it was out of sight (`hidden=true`).
    var listHidden: [Bool] { lock.withLock { _listHidden } }

    private func current(answered: Bool) -> Parcel {
        Parcel(id: parcel, trackingNumber: "TESTPARCEL678", label: "Synthetic parcel", carrier: .dhl, createdAt: "2026-12-01T08:00:00Z",
               lastSyncedAt: answered ? "2026-12-12T09:00:03Z" : "2026-12-12T07:00:00Z",
               checkedAt: answered ? "2026-12-12T09:00:03Z" : "2026-12-12T07:00:00Z",
               checkingSince: answered ? nil : "2026-12-12T09:00:00Z", syncStatus: .ok, notificationsMuted: false,
               newsAt: answered ? "2026-12-12T09:00:03Z" : "2026-12-11T18:00:00Z")
    }

    func answer(_ request: URLRequest) -> (Int, Data) {
        lock.withLock {
            switch request.url?.path {
            case "/api/packages":
                _listReads += 1
                _listHidden.append(URLComponents(url: request.url!, resolvingAgainstBaseURL: false)?
                    .queryItems?.contains { $0.name == "hidden" && $0.value == "true" } == true)
                let list = PackageListResponse(packages: [current(answered: _answered)],
                                               checking: _answered ? nil : [OpeningCheck(packageID: parcel, jobID: job)])
                return (200, try! JSONEncoder.deliveryTracker.encode(list))
            case "/api/sync/jobs":
                _jobAsks.append(URLComponents(url: request.url!, resolvingAgainstBaseURL: false)?
                    .queryItems?.first { $0.name == "ids" }?.value ?? "")
                if _failing { return (500, Data(#"{"error":"unavailable"}"#.utf8)) }
                let jobs = SyncJobListResponse(jobs: [SyncJobResponse(id: job, status: _answered ? .succeeded : .running,
                                                                      packageID: parcel, requestedAt: "2026-12-12T09:00:00Z")])
                return (200, try! JSONEncoder.deliveryTracker.encode(jobs))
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
