import XCTest
@testable import PeekDeliveryTracker

/// The question a parcel's page asks its reader: which one, what the device remembers of it,
/// what an answer carries, and where it is sent.
@MainActor
final class ParcelFeedbackTests: XCTestCase {
    private final class Clock {
        var now = Date(timeIntervalSince1970: 1_790_000_000)
    }

    /// What a page sent, and what it showed while each answer was on its way.
    private final class Sent {
        var requests: [ParcelFeedbackRequest] = []
        var moments: [ParcelFeedbackModel.Moment] = []
        var counted: [String] = []
        var fails = false
        /// The marks the page made, true marking the parcel delivered and false taking the mark back.
        var marks: [Bool] = []
        var markFails = false
        weak var model: ParcelFeedbackModel?

        var client: ParcelFeedbackClient {
            ParcelFeedbackClient(send: { [self] request in
                requests.append(request)
                if let model { moments.append(model.moment) }
                if fails { throw DeliveryAPIError.serviceFailed(500) }
            }, mark: { [self] marked in
                marks.append(marked)
                if markFails { throw DeliveryAPIError.serviceFailed(502) }
            })
        }
    }

    private let linkID = "22222222222A"
    private let update = "3:2026-10-02T08:00:00Z|in_transit|"

    private func defaults() -> (UserDefaults, String) {
        let suite = "ParcelFeedbackTests.\(UUID().uuidString)"
        return (UserDefaults(suiteName: suite)!, suite)
    }

    private func parcel(carrier: CarrierID = .dhl, stage: TrackingStage? = .inTransit, sync: SyncStatus = .ok, archived: Bool = false) -> Parcel {
        let id = UUID()
        return Parcel(
            id: id, trackingNumber: "TESTPARCEL123789", label: "", carrier: carrier, createdAt: "2026-10-01T08:00:00Z",
            syncStatus: sync, archivedAt: archived ? "2026-10-03T08:00:00Z" : nil, notificationsMuted: false,
            trackingEvents: stage.map { [TrackingEvent(id: UUID(), packageID: id, stage: $0, description: "", occurredAt: "2026-10-02T08:00:00Z")] } ?? []
        )
    }

    private func page(_ subject: ParcelFeedbackSubject, _ question: ParcelFeedbackQuestion = .found, update: String? = nil) -> ParcelFeedbackModel.Page {
        ParcelFeedbackModel.Page(subject: subject, question: question, update: update ?? self.update, carrier: "DHL", language: .fr)
    }

    /// A page as one visit holds it: another visit is another model over the same memory.
    private func visit(_ page: ParcelFeedbackModel.Page, _ sent: Sent, _ store: UserDefaults, _ clock: Clock) -> ParcelFeedbackModel {
        let model = ParcelFeedbackModel(memory: ParcelFeedbackMemory(defaults: store, now: { clock.now }), now: { clock.now },
                                        report: { name, outcome in sent.counted.append([name, outcome?.rawValue].compactMap { $0 }.joined(separator: " ")) },
                                        review: ReviewPrompt(defaults: store))
        sent.model = model
        model.show(page, through: sent.client)
        return model
    }

    /// The reader opens a carrier's page from this one and comes back after a while.
    private func comeBack(_ model: ParcelFeedbackModel, _ clock: Clock, from site: String = "DHL", after seconds: TimeInterval = 30, busy: Bool = false) {
        model.visited(site)
        model.left()
        clock.now += seconds
        model.returned(busy: busy)
    }

    // MARK: - Which question

    func testAParcelACarrierAnswersForIsAskedWhetherItIsRight() {
        XCTAssertEqual(ParcelFeedbackQuestion(parcel: parcel(), showsHistory: true), .found)
        // Still being asked about, with what an earlier answer said on the page.
        XCTAssertEqual(ParcelFeedbackQuestion(parcel: parcel(sync: .syncing), showsHistory: true), .found)
        // A carrier answered for a parcel nobody named one for.
        XCTAssertEqual(ParcelFeedbackQuestion(parcel: parcel(carrier: .unknown), showsHistory: true), .found)
        // Announced, not scanned yet: the page shows that much.
        XCTAssertEqual(ParcelFeedbackQuestion(parcel: parcel(stage: .pending), showsHistory: true), .found)
    }

    func testAParcelNoCarrierKnowsIsAskedWhoseItIs() {
        XCTAssertEqual(ParcelFeedbackQuestion(parcel: parcel(carrier: .unknown, stage: nil), showsHistory: false), .unknown)
        XCTAssertEqual(ParcelFeedbackQuestion(parcel: parcel(carrier: .unknown, stage: .pending, sync: .waiting), showsHistory: true), .unknown)
    }

    func testNothingIsAskedOfAnArchivedParcelOrBeforeItsFirstAnswer() {
        XCTAssertNil(ParcelFeedbackQuestion(parcel: parcel(archived: true), showsHistory: true))
        XCTAssertNil(ParcelFeedbackQuestion(parcel: parcel(carrier: .unknown, stage: nil, archived: true), showsHistory: false))
        for waiting in [SyncStatus.pending, .syncing] {
            XCTAssertNil(ParcelFeedbackQuestion(parcel: parcel(stage: nil, sync: waiting), showsHistory: true))
            XCTAssertNil(ParcelFeedbackQuestion(parcel: parcel(carrier: .unknown, stage: .pending, sync: waiting), showsHistory: true))
        }
        // A carrier the page shows no history for.
        XCTAssertNil(ParcelFeedbackQuestion(parcel: parcel(stage: nil, sync: .unsupported), showsHistory: false))
    }

    func testTheScanIsWhatThePageEndsOn() {
        var parcel = parcel(stage: nil)
        XCTAssertEqual(parcel.feedbackScan, "")
        parcel.trackingEvents = [TrackingEvent(id: UUID(), packageID: parcel.id, stage: .inTransit, description: "", occurredAt: "2026-10-02T08:00:00Z")]
        XCTAssertEqual(parcel.feedbackScan, "1:2026-10-02T08:00:00Z")
        parcel.trackingEvents.append(TrackingEvent(id: UUID(), packageID: parcel.id, stage: .delivered, description: "", occurredAt: "2026-10-03T09:30:00Z"))
        XCTAssertEqual(parcel.feedbackScan, "2:2026-10-03T09:30:00Z")
    }

    // MARK: - What the device remembers

    func testAnAnswerKeepsTheWayBackQuietAboutItsScanAndForADay() {
        let (store, suite) = defaults()
        defer { store.removePersistentDomain(forName: suite) }
        let clock = Clock()
        let memory = ParcelFeedbackMemory(defaults: store, now: { clock.now })
        let subject = ParcelFeedbackSubject.parcel(UUID())
        let next = "4:2026-10-03T09:30:00Z"

        XCTAssertTrue(memory.asksOnReturn(subject, update: update))
        memory.rememberAnswer(subject, update: update)

        XCTAssertFalse(memory.asksOnReturn(subject, update: update))
        XCTAssertTrue(memory.asksOnReturn(.parcel(UUID()), update: update), "Another parcel was never answered for")
        clock.now += 2 * 3_600
        XCTAssertFalse(memory.asksOnReturn(subject, update: next), "A new scan the same day is not asked about")
        clock.now = clock.now - 2 * 3_600 + ParcelFeedbackMemory.quiet - 1
        XCTAssertFalse(memory.asksOnReturn(subject, update: next))
        clock.now += 1
        XCTAssertTrue(memory.asksOnReturn(subject, update: next), "A new scan a day later is")
        clock.now += 30 * ParcelFeedbackMemory.quiet
        XCTAssertFalse(memory.asksOnReturn(subject, update: update), "The scan answered for never is again")
    }

    func testAClockSetBackHidesNoNewScan() {
        let (store, suite) = defaults()
        defer { store.removePersistentDomain(forName: suite) }
        let clock = Clock()
        let memory = ParcelFeedbackMemory(defaults: store, now: { clock.now })
        let subject = ParcelFeedbackSubject.parcel(UUID())
        memory.rememberAnswer(subject, update: update)

        clock.now -= 7 * ParcelFeedbackMemory.quiet

        XCTAssertTrue(memory.asksOnReturn(subject, update: "4:2026-10-03T09:30:00Z"))
        XCTAssertFalse(memory.asksOnReturn(subject, update: update))
    }

    func testTheWayBackAsksOncePerScanAndNotAfterAnAnswer() {
        let (store, suite) = defaults()
        defer { store.removePersistentDomain(forName: suite) }
        let clock = Clock()
        let memory = ParcelFeedbackMemory(defaults: store, now: { clock.now })
        let subject = ParcelFeedbackSubject.parcel(UUID())

        XCTAssertTrue(memory.asksOnReturn(subject, update: update))
        memory.rememberAskedOnReturn(subject, update: update)
        XCTAssertFalse(memory.asksOnReturn(subject, update: update))

        let next = "4:2026-10-03T09:30:00Z"
        XCTAssertTrue(memory.asksOnReturn(subject, update: next))
        memory.rememberAnswer(subject, update: next)
        XCTAssertFalse(memory.asksOnReturn(subject, update: next))
        let third = "5:2026-10-04T07:15:00Z"
        XCTAssertFalse(memory.asksOnReturn(subject, update: third), "Not twice in a day")
        clock.now += ParcelFeedbackMemory.quiet
        XCTAssertFalse(memory.asksOnReturn(subject, update: next), "Nor ever about the scan answered for")
        XCTAssertTrue(memory.asksOnReturn(subject, update: third))
    }

    func testAnyAnswerHoldsTheQuestionBackUntilTheNextUpdate() {
        let (store, suite) = defaults()
        defer { store.removePersistentDomain(forName: suite) }
        let memory = ParcelFeedbackMemory(defaults: store)
        let subject = ParcelFeedbackSubject.parcel(UUID())
        let next = "4:2026-10-03T09:30:00Z|in_transit|"

        XCTAssertFalse(memory.heldBack(subject, update: update))
        memory.rememberAskedOnReturn(subject, update: update)
        XCTAssertFalse(memory.heldBack(subject, update: update), "Being asked is not an answer")
        memory.rememberAnswer(subject, update: update)
        XCTAssertTrue(memory.heldBack(subject, update: update))
        XCTAssertFalse(memory.heldBack(subject, update: next), "Only about the update it was given on")
        XCTAssertFalse(memory.heldBack(.parcel(UUID()), update: update))
    }

    // As sameUpdate in src/peek/parcel/feedbackModel.ts.
    func testAnUpdateIsANewScanStageOrDayNamedButNotADayDropped() {
        let was = "3:2026-10-02T08:00:00Z|in_transit|2026-10-05"
        XCTAssertTrue(sameFeedbackUpdate(was, was))
        XCTAssertTrue(sameFeedbackUpdate(was, "3:2026-10-02T08:00:00Z|in_transit|"), "A day the carrier stops naming is no update")
        XCTAssertFalse(sameFeedbackUpdate(was, "3:2026-10-02T08:00:00Z|in_transit|2026-10-06"), "Another day is")
        XCTAssertFalse(sameFeedbackUpdate("3:2026-10-02T08:00:00Z|in_transit|", was), "So is a day named where there was none")
        XCTAssertFalse(sameFeedbackUpdate(was, "3:2026-10-02T08:00:00Z|out_for_delivery|2026-10-05"), "Another stage is")
        XCTAssertFalse(sameFeedbackUpdate(was, "4:2026-10-03T09:30:00Z|in_transit|2026-10-05"), "Another scan is")
        // Remembered before stages and days were: matched on its scan.
        XCTAssertTrue(sameFeedbackUpdate("3:2026-10-02T08:00:00Z", was))
        XCTAssertFalse(sameFeedbackUpdate("3:2026-10-02T08:00:00Z", "4:2026-10-03T09:30:00Z|in_transit|"))
        XCTAssertFalse(sameFeedbackUpdate(nil, was))
    }

    func testTheUpdateIsTheScanItsStageAndTheDayItsCarrierNames() {
        var parcel = parcel(stage: nil)
        XCTAssertEqual(parcel.feedbackUpdate, "||")
        parcel.trackingEvents = [TrackingEvent(id: UUID(), packageID: parcel.id, stage: .inTransit, description: "", occurredAt: "2026-10-02T08:00:00Z")]
        XCTAssertEqual(parcel.feedbackUpdate, "1:2026-10-02T08:00:00Z|in_transit|")
        parcel.expectedDelivery = " 2026-10-05T10:00:00+02:00"
        XCTAssertEqual(parcel.feedbackUpdate, "1:2026-10-02T08:00:00Z|in_transit|2026-10-05")
        parcel.expectedDelivery = "Soon"
        XCTAssertEqual(parcel.feedbackUpdate, "1:2026-10-02T08:00:00Z|in_transit|", "Only a day its carrier names")
    }

    func testAnAnswerKeptAsAScanAloneStillHoldsTheQuestionBackForThatScan() throws {
        let (store, suite) = defaults()
        defer { store.removePersistentDomain(forName: suite) }
        let (right, wrong) = (UUID(), UUID())
        let scan = "3:2026-10-02T08:00:00Z"
        let old = #"{"\#(right.uuidString)":{"answeredAt":810000000,"scan":"\#(scan)","right":"\#(scan)","savedAt":810000000},"#
            + #""\#(wrong.uuidString)":{"answeredAt":810000000,"scan":"\#(scan)","back":"\#(scan)","savedAt":810000000}}"#
        store.set(Data(old.utf8), forKey: "sdt.parcelFeedback.v1")
        let memory = ParcelFeedbackMemory(defaults: store)

        XCTAssertTrue(memory.heldBack(.parcel(right), update: update))
        XCTAssertTrue(memory.heldBack(.parcel(wrong), update: update), "Whatever the answer was")
        XCTAssertFalse(memory.heldBack(.parcel(right), update: "4:2026-10-03T09:30:00Z|in_transit|"))
        XCTAssertFalse(memory.asksOnReturn(.parcel(wrong), update: update), "The rest of it still reads")
        XCTAssertEqual(visit(page(.parcel(wrong)), Sent(), store, Clock()).moment, .held)
    }

    func testALinkIsRememberedByItsDigestOnly() throws {
        let (store, suite) = defaults()
        defer { store.removePersistentDomain(forName: suite) }
        let memory = ParcelFeedbackMemory(defaults: store)
        let key = ParcelFeedbackSubject.link(linkID).memoryKey

        XCTAssertEqual(key.count, 64)
        XCTAssertEqual(key, ParcelFeedbackSubject.link(linkID).memoryKey)
        XCTAssertNotEqual(key, ParcelFeedbackSubject.link("22222222222B").memoryKey)

        memory.rememberAnswer(.link(linkID), update: update)
        memory.rememberAskedOnReturn(.link(linkID), update: update)
        XCTAssertFalse(memory.asksOnReturn(.link(linkID), update: update))
        let kept = try XCTUnwrap(store.dictionaryRepresentation().values.compactMap { $0 as? Data }.first { String(decoding: $0, as: UTF8.self).contains(key) })
        XCTAssertFalse(String(decoding: kept, as: UTF8.self).contains(linkID), "The link's id opens its parcel")

        let id = UUID()
        XCTAssertEqual(ParcelFeedbackSubject.parcel(id).memoryKey, id.uuidString)
    }

    func testOnlyTheLatestParcelsAreRemembered() {
        let (store, suite) = defaults()
        defer { store.removePersistentDomain(forName: suite) }
        let clock = Clock()
        let memory = ParcelFeedbackMemory(defaults: store, now: { clock.now })
        let subjects = (0...ParcelFeedbackMemory.limit).map { _ in ParcelFeedbackSubject.parcel(UUID()) }

        for subject in subjects {
            memory.rememberAnswer(subject, update: update)
            clock.now += 1
        }

        XCTAssertTrue(memory.asksOnReturn(subjects[0], update: update), "The oldest made room")
        XCTAssertFalse(memory.asksOnReturn(subjects[1], update: update))
        XCTAssertFalse(memory.asksOnReturn(subjects[ParcelFeedbackMemory.limit], update: update))

        memory.forgetAll()
        XCTAssertTrue(memory.asksOnReturn(subjects[1], update: update))
    }

    // MARK: - What an answer carries

    func testRightComesAlone() throws {
        let id = UUID()
        let request = ParcelFeedbackRequest.right(id: id, asked: .back, language: .de)

        XCTAssertEqual(request, ParcelFeedbackRequest(id: id, answer: .right, asked: .back, app: .ios, locale: .de))
        let body = try XCTUnwrap(JSONSerialization.jsonObject(with: JSONEncoder.deliveryTracker.encode(request)) as? [String: String])
        XCTAssertEqual(body, ["id": id.uuidString, "answer": "right", "asked": "back", "app": "ios", "locale": "de"])
    }

    func testWrongCarriesItsReasonsInThePagesOrderAndATrimmedNote() throws {
        let request = ParcelFeedbackRequest.wrong(reasons: [.other, .arrived, .timePlace], note: "  It came on Monday.\n", asked: .page, language: .en)

        XCTAssertEqual(request.answer, .wrong)
        XCTAssertEqual(request.reasons, [.arrived, .timePlace, .other])
        XCTAssertEqual(request.note, "It came on Monday.")
        XCTAssertNil(request.carrierName)
        XCTAssertNil(request.trackingPage)
        let body = try XCTUnwrap(JSONSerialization.jsonObject(with: JSONEncoder.deliveryTracker.encode(request)) as? [String: Any])
        XCTAssertEqual(body["reasons"] as? [String], ["arrived", "time_place", "other"])

        // Nothing is said with empty words.
        let bare = ParcelFeedbackRequest.wrong(reasons: [], note: " \n ", asked: .page, language: .en)
        XCTAssertNil(bare.reasons)
        XCTAssertNil(bare.note)
        let noteOnly = try XCTUnwrap(JSONSerialization.jsonObject(with: JSONEncoder.deliveryTracker.encode(
            ParcelFeedbackRequest.wrong(reasons: [], note: "Two days late", asked: .back, language: .en)
        )) as? [String: Any])
        XCTAssertEqual(Set(noteOnly.keys), ["id", "answer", "note", "asked", "app", "locale"])
    }

    func testWordsStayWithinWhatAnAnswerMayCarry() {
        let long = String(repeating: "a", count: ParcelFeedbackRequest.noteLimit + 20)
        XCTAssertEqual(ParcelFeedbackRequest.wrong(reasons: [], note: long, asked: .page, language: .en).note?.count, ParcelFeedbackRequest.noteLimit)
        // A flag is two code points: it is kept whole or not at all.
        XCTAssertEqual(ParcelFeedbackRequest.limited("ab🇨🇭", to: 3), "ab")
        XCTAssertEqual(ParcelFeedbackRequest.limited("ab🇨🇭", to: 4), "ab🇨🇭")
        XCTAssertEqual(ParcelFeedbackRequest.limited("abc", to: 3), "abc")
        XCTAssertNil(ParcelFeedbackRequest.words("  \n", limit: 10))
    }

    func testFoundElsewhereCarriesANameOrItsPageAsTyped() throws {
        let request = ParcelFeedbackRequest.foundElsewhere(carrierName: " Example Parcels ", trackingPage: " example.com/track?id=TEST ", language: .pl)

        XCTAssertEqual(request.answer, .foundElsewhere)
        XCTAssertEqual(request.carrierName, "Example Parcels")
        XCTAssertEqual(request.trackingPage, "example.com/track?id=TEST")
        XCTAssertEqual(request.asked, .page)
        XCTAssertEqual(request.locale, .pl)
        let body = try XCTUnwrap(JSONSerialization.jsonObject(with: JSONEncoder.deliveryTracker.encode(request)) as? [String: String])
        XCTAssertEqual(body["answer"], "found_elsewhere")
        XCTAssertEqual(Set(body.keys), ["id", "answer", "carrierName", "trackingPage", "asked", "app", "locale"])

        let named = ParcelFeedbackRequest.foundElsewhere(carrierName: String(repeating: "n", count: 200), trackingPage: "", language: .en)
        XCTAssertEqual(named.carrierName?.count, ParcelFeedbackRequest.carrierNameLimit)
        XCTAssertNil(named.trackingPage)
        XCTAssertEqual(ParcelFeedbackRequest.foundElsewhere(carrierName: "", trackingPage: String(repeating: "p", count: 600), language: .en).trackingPage?.count,
                       ParcelFeedbackRequest.trackingPageLimit)
    }

    // MARK: - Pip asks

    func testYesIsShownAtOnceSentAndHeldBackUntilTheNextUpdate() async {
        let (store, suite) = defaults()
        defer { store.removePersistentDomain(forName: suite) }
        let clock = Clock()
        let sent = Sent()
        let subject = ParcelFeedbackSubject.parcel(UUID())
        let model = visit(page(subject), sent, store, clock)
        XCTAssertEqual(model.standing, .found)
        XCTAssertEqual(model.moment, .ask)

        await model.right()

        XCTAssertEqual(sent.moments, [.right], "The thanks do not wait for the service")
        XCTAssertEqual(sent.requests.map(\.answer), [.right])
        XCTAssertEqual(sent.requests.first?.asked, .page)
        XCTAssertEqual(sent.requests.first?.app, .ios)
        XCTAssertEqual(sent.requests.first?.locale, .fr)
        XCTAssertEqual(sent.counted, ["parcel-feedback-right success"])
        XCTAssertEqual(model.moment, .right)
        XCTAssertEqual(model.standing, .found, "On this visit the thanks stay to be read")
        XCTAssertNil(model.word)

        // A later visit to the same update holds the question back.
        clock.now += 2 * 3_600
        let later = visit(page(subject), Sent(), store, clock)
        XCTAssertEqual(later.standing, .found)
        XCTAssertEqual(later.moment, .held)
        let next = "4:2026-10-03T09:30:00Z|in_transit|"
        XCTAssertEqual(visit(page(subject, update: next), Sent(), store, clock).moment, .ask, "A new scan is asked about")
        XCTAssertEqual(visit(page(subject, update: "3:2026-10-02T08:00:00Z|delivered|"), Sent(), store, clock).moment, .ask, "So is a new stage")
        XCTAssertEqual(visit(page(subject, update: update + "2026-10-05"), Sent(), store, clock).moment, .ask, "And a day the carrier names")
        XCTAssertEqual(visit(page(.parcel(UUID())), Sent(), store, clock).moment, .ask, "Another parcel was never answered for")

        // What else the page shows changes nothing; a new update while it is open asks.
        var calm = page(subject)
        calm.untroubled = true
        later.show(calm, through: Sent().client)
        XCTAssertEqual(later.moment, .held)
        later.show(page(subject, update: next), through: Sent().client)
        XCTAssertEqual(later.moment, .ask)
    }

    func testReportAProblemOpensTheQuestionHeldBackAtWhatIsOff() async {
        let (store, suite) = defaults()
        defer { store.removePersistentDomain(forName: suite) }
        let clock = Clock()
        let subject = ParcelFeedbackSubject.parcel(UUID())
        let review = ReviewPrompt(defaults: store)
        review.used(at: clock.now - 2 * 86_400)
        review.used(at: clock.now - 86_400)
        await visit(page(subject), Sent(), store, clock).right()
        XCTAssertTrue(review.isDue(at: clock.now, calm: true))

        let sent = Sent()
        let held = visit(page(subject), sent, store, clock)
        XCTAssertEqual(held.moment, .held)
        XCTAssertEqual(sent.counted, ["parcel-feedback-held"])
        held.notQuite()
        XCTAssertEqual(held.moment, .held, "Only by choice")
        held.reopen()

        XCTAssertEqual(held.moment, .reasons)
        XCTAssertEqual(sent.counted, ["parcel-feedback-held", "parcel-feedback-reopen"])
        XCTAssertFalse(review.isDue(at: clock.now, calm: true), "Something is off: no rating is asked for today")
        XCTAssertTrue(sent.requests.isEmpty)
        held.reopen()
        XCTAssertEqual(sent.counted.count, 2, "Opened once")
        XCTAssertEqual(visit(page(subject), Sent(), store, clock).moment, .held, "Nothing new was answered")

        await held.pick(.status)

        XCTAssertEqual(held.moment, .sent, "The thanks stay until the page is left")
        XCTAssertEqual(sent.requests.map(\.answer), [.wrong])
        XCTAssertEqual(sent.requests.first?.reasons, [.status])
        XCTAssertEqual(visit(page(subject), Sent(), store, clock).moment, .held, "Whatever the answer, it waits for the next update")
    }

    func testAPageOpeningOnTheQuestionHeldBackCountsItOnceForEachUpdate() async {
        let (store, suite) = defaults()
        defer { store.removePersistentDomain(forName: suite) }
        let clock = Clock()
        let subject = ParcelFeedbackSubject.parcel(UUID())
        await visit(page(subject), Sent(), store, clock).right()

        let sent = Sent()
        let model = visit(page(subject), sent, store, clock)
        var calm = page(subject)
        calm.untroubled = true
        model.show(calm, through: sent.client)
        XCTAssertEqual(sent.counted, ["parcel-feedback-held"], "Once for the update it shows")

        // A day named: asked again, and answered on it.
        let named = update + "2026-10-05"
        model.show(page(subject, update: named), through: sent.client)
        XCTAssertEqual(model.moment, .ask)
        await model.right()
        XCTAssertEqual(sent.counted, ["parcel-feedback-held", "parcel-feedback-right success"])

        // The carrier stops naming it: no update.
        let later = Sent()
        XCTAssertEqual(visit(page(subject), later, store, clock).moment, .held)
        XCTAssertEqual(later.counted, ["parcel-feedback-held"])
        XCTAssertTrue(visit(page(subject, .unknown), later, store, clock).moment == .ask && later.counted.count == 1,
                      "Only Pip's question is held back")
    }

    func testEveryAnswerHoldsTheQuestionBack() async {
        let (store, suite) = defaults()
        defer { store.removePersistentDomain(forName: suite) }
        let clock = Clock()

        // The sheet the way back's "No" opens.
        let back = ParcelFeedbackSubject.link(linkID)
        let fromBack = visit(page(back), Sent(), store, clock)
        comeBack(fromBack, clock)
        fromBack.wrongOnReturn()
        _ = await fromBack.sendWords([], note: "Their site says it was returned")
        XCTAssertEqual(visit(page(back), Sent(), store, clock).moment, .held)

        // The parcel hasn't come.
        let missing = ParcelFeedbackSubject.parcel(UUID())
        var waiting = page(missing)
        waiting.missing = ParcelFeedbackMissingStep(pageSaid: .inTransit, carrier: "DHL")
        let notReceived = visit(waiting, Sent(), store, clock)
        notReceived.notQuite()
        await notReceived.notReceived()
        XCTAssertEqual(notReceived.moment, .missing)
        XCTAssertEqual(visit(waiting, Sent(), store, clock).moment, .held)

        // An answer that could not be sent holds nothing back.
        let failed = ParcelFeedbackSubject.parcel(UUID())
        let refused = Sent()
        refused.fails = true
        let model = visit(page(failed), refused, store, clock)
        model.notQuite()
        await model.pick(.status)
        XCTAssertEqual(visit(page(failed), Sent(), store, clock).moment, .ask)
    }

    func testAnAnswerThatCouldNotBeSentIsTakenBack() async {
        let (store, suite) = defaults()
        defer { store.removePersistentDomain(forName: suite) }
        let clock = Clock()
        let sent = Sent()
        sent.fails = true
        let subject = ParcelFeedbackSubject.parcel(UUID())
        let model = visit(page(subject), sent, store, clock)

        await model.right()

        XCTAssertEqual(sent.moments, [.right])
        XCTAssertEqual(model.moment, .ask)
        XCTAssertEqual(model.word, .failed)
        XCTAssertEqual(sent.counted, ["parcel-feedback-right error"])
        XCTAssertEqual(visit(page(subject), Sent(), store, clock).standing, .found, "Nothing was answered")

        model.notQuite()
        await model.pick(.status)

        XCTAssertEqual(sent.moments, [.right, .sent])
        XCTAssertEqual(model.moment, .reasons, "The reasons are offered again")
        XCTAssertEqual(model.word, .failed)
        model.addNote()
        XCTAssertNil(model.words, "There is no answer to add a note to")
    }

    func testNotQuiteOffersTheReasonsAndOneTapSendsOne() async {
        let (store, suite) = defaults()
        defer { store.removePersistentDomain(forName: suite) }
        let clock = Clock()
        let sent = Sent()
        let subject = ParcelFeedbackSubject.parcel(UUID())
        let model = visit(page(subject), sent, store, clock)

        model.notQuite()
        XCTAssertEqual(model.moment, .reasons)
        XCTAssertTrue(sent.requests.isEmpty, "Nothing is sent before a reason is given")
        XCTAssertEqual(visit(page(subject), Sent(), store, clock).standing, .found, "Nor is anything answered")

        await model.pick(.steps)

        XCTAssertEqual(sent.moments, [.sent])
        XCTAssertEqual(model.moment, .sent)
        XCTAssertEqual(sent.requests.map(\.answer), [.wrong])
        XCTAssertEqual(sent.requests.first?.reasons, [.steps])
        XCTAssertNil(sent.requests.first?.note)
        XCTAssertEqual(sent.counted, ["parcel-feedback-wrong success"])
        XCTAssertEqual(visit(page(subject), Sent(), store, clock).standing, .found)

        // A note follows under the same id, with the reason given still on.
        model.addNote()
        XCTAssertEqual(model.words?.id, sent.requests.first?.id)
        XCTAssertEqual(model.words?.reasons, [.steps])
        XCTAssertEqual(model.words?.asked, .page)

        let closed = await model.sendWords([.steps, .carrier], note: " It changed hands in Lyon. ")

        XCTAssertTrue(closed)
        XCTAssertNil(model.words)
        XCTAssertEqual(model.moment, .noted, "The thanks stay, with nothing more to add")
        XCTAssertEqual(sent.requests.count, 2)
        XCTAssertEqual(sent.requests[1].id, sent.requests[0].id)
        XCTAssertEqual(sent.requests[1].reasons, [.steps, .carrier])
        XCTAssertEqual(sent.requests[1].note, "It changed hands in Lyon.")
        XCTAssertEqual(sent.requests[1].asked, .page)
        XCTAssertEqual(sent.counted, ["parcel-feedback-wrong success"], "The note is the same answer")
    }

    func testIHaventReceivedItSaysWhoToAskAndTakesANoteAlone() async throws {
        let (store, suite) = defaults()
        defer { store.removePersistentDomain(forName: suite) }
        let clock = Clock()
        let sent = Sent()
        let subject = ParcelFeedbackSubject.parcel(UUID())
        var asked = page(subject)
        asked.missing = ParcelFeedbackMissingStep(pageSaid: .delivered, carrier: "DHL",
                                                  help: .init(name: "DHL", url: try XCTUnwrap(URL(string: "https://example.com/help"))))
        let model = visit(asked, sent, store, clock)

        // Only among the reasons.
        await model.notReceived()
        XCTAssertTrue(sent.requests.isEmpty)
        model.notQuite()
        await model.notReceived()

        XCTAssertEqual(sent.moments, [.missing], "The next step does not wait for the service")
        XCTAssertEqual(model.moment, .missing)
        XCTAssertEqual(sent.requests.map(\.answer), [.notReceived])
        XCTAssertEqual(sent.requests.first?.pageSaid, .delivered)
        XCTAssertNil(sent.requests.first?.reasons)
        XCTAssertNil(sent.requests.first?.note)
        XCTAssertEqual(sent.requests.first?.asked, .page)
        XCTAssertEqual(sent.counted, ["parcel-feedback-not-received success"])

        // The note alone, under the same answer, and it needs one.
        model.addNote()
        XCTAssertEqual(model.words?.id, sent.requests.first?.id)
        XCTAssertEqual(model.words?.pageSaid, .delivered)
        XCTAssertEqual(model.words?.reasons, [])
        let blank = await model.sendWords([], note: "  ")
        XCTAssertFalse(blank)
        XCTAssertEqual(sent.requests.count, 1)

        let closed = await model.sendWords([], note: " Not in the mailbox. ")

        XCTAssertTrue(closed)
        XCTAssertNil(model.words)
        XCTAssertEqual(model.moment, .missingNoted)
        XCTAssertEqual(sent.requests.count, 2)
        XCTAssertEqual(sent.requests[1].id, sent.requests[0].id)
        XCTAssertEqual(sent.requests[1].answer, .notReceived)
        XCTAssertEqual(sent.requests[1].pageSaid, .delivered)
        XCTAssertEqual(sent.requests[1].note, "Not in the mailbox.")
        XCTAssertEqual(sent.counted, ["parcel-feedback-not-received success"], "The note is the same answer")
    }

    /// The claim page's link is counted once for each link on a visit: the note added beside it leaves it standing.
    func testTheClaimLinkIsCountedOnceForEachLinkOnAVisit() async throws {
        let (store, suite) = defaults()
        defer { store.removePersistentDomain(forName: suite) }
        let clock = Clock()
        let sent = Sent()
        let claim = try XCTUnwrap(URL(string: "https://claims.example/dhl"))
        var asked = page(.parcel(UUID()))
        asked.missing = ParcelFeedbackMissingStep(pageSaid: .delivered, carrier: "DHL", help: nil, claim: .init(name: "DHL", url: claim))
        let model = visit(asked, sent, store, clock)
        model.notQuite()
        await model.notReceived()
        XCTAssertTrue(model.claimShown(claim))
        XCTAssertFalse(model.claimShown(claim), "Drawn again for the same link")
        model.addNote()
        let closed = await model.sendWords([], note: "Not in the mailbox.")
        XCTAssertTrue(closed)
        XCTAssertEqual(model.moment, .missingNoted)
        XCTAssertFalse(model.claimShown(claim), "The note leaves the link standing")
        // Another link is counted; another parcel's page starts over.
        XCTAssertTrue(model.claimShown(try XCTUnwrap(URL(string: "https://claims.example/other"))))
        model.show(page(.parcel(UUID())), through: sent.client)
        XCTAssertTrue(model.claimShown(claim))
    }

    func testIHaventReceivedItThatCouldNotBeSentGoesBackToTheReasons() async {
        let (store, suite) = defaults()
        defer { store.removePersistentDomain(forName: suite) }
        let clock = Clock()
        let sent = Sent()
        sent.fails = true
        var asked = page(.parcel(UUID()))
        asked.missing = ParcelFeedbackMissingStep(pageSaid: .inTransit, carrier: "DHL", help: nil)
        let model = visit(asked, sent, store, clock)

        model.notQuite()
        await model.notReceived()

        XCTAssertEqual(sent.moments, [.missing])
        XCTAssertEqual(model.moment, .reasons)
        XCTAssertEqual(model.word, .failed)
        XCTAssertEqual(sent.counted, ["parcel-feedback-not-received error"])
        model.addNote()
        XCTAssertNil(model.words, "Nothing was given to add a note to")
    }

    func testIHaventReceivedItSaysWhatThePageSaid() throws {
        let catalog = CarrierCatalog.shared
        let name = { (carrier: CarrierID) in catalog.info(for: carrier, language: .en).displayName }
        let delivered = parcel(stage: .delivered)
        let help = catalog.helpLink(for: delivered, language: .en)
        let step = ParcelFeedbackMissingStep.of(delivered, carrier: "DHL", language: .en)
        XCTAssertEqual(step.pageSaid, .delivered)
        XCTAssertEqual(step.help?.url, help?.url)
        XCTAssertEqual(step.carrier, help?.name ?? "DHL", "The carrier that helps, else the one the page names")
        XCTAssertEqual(ParcelFeedbackMissingStep.of(parcel(stage: .inTransit), carrier: "DHL", language: .en).pageSaid, .inTransit)

        // A route its carrier writes ahead names that carrier, delivered or not.
        var written = parcel(stage: .inTransit)
        written.writtenAheadBy = .glsDe
        let ahead = ParcelFeedbackMissingStep.of(written, carrier: "DHL", language: .en)
        XCTAssertEqual(ahead.pageSaid, .writtenAhead)
        XCTAssertEqual(ahead.carrier, name(.glsDe))

        // Offered under Pip's question only.
        let found = try XCTUnwrap(ParcelFeedbackModel.Page(parcel: delivered, subject: .parcel(delivered.id), showsHistory: true,
                                                           madeUp: false, carrier: "DHL", language: .en))
        XCTAssertEqual(found.missing, step)
        let unknown = parcel(carrier: .unknown, stage: nil)
        let row = try XCTUnwrap(ParcelFeedbackModel.Page(parcel: unknown, subject: .parcel(unknown.id), showsHistory: false,
                                                         madeUp: false, carrier: "", language: .en))
        XCTAssertEqual(row.question, .unknown)
        XCTAssertNil(row.missing)
    }

    /// A parcel a scan says delivered that never came links its carrier's own page for a claim or complaint, where the
    /// site serves the carriers' pages and that carrier's page cites one.
    func testADeliveredParcelLinksItsCarriersClaimPage() throws {
        let bundled = try XCTUnwrap(Bundle.main.url(forResource: "CarrierCatalog", withExtension: "json"))
        var served = try XCTUnwrap(JSONSerialization.jsonObject(with: Data(contentsOf: bundled)) as? [String: Any])
        served["guidePages"] = true
        served["carrierPages"] = ["dhl": ["page": "dhl", "statuses": ["en"], "claim": "https://claims.example/dhl"]]
        let catalog = try CarrierCatalog(data: JSONSerialization.data(withJSONObject: served))
        let step = ParcelFeedbackMissingStep.of(parcel(stage: .delivered), carrier: "DHL", language: .en, catalog: catalog)
        XCTAssertEqual(step.claim?.url.absoluteString, "https://claims.example/dhl")
        XCTAssertEqual(step.claim?.name, catalog.info(for: .dhl, language: .en).displayName)
        XCTAssertNil(ParcelFeedbackMissingStep.of(parcel(stage: .inTransit), carrier: "DHL", language: .en, catalog: catalog).claim)
        XCTAssertNil(ParcelFeedbackMissingStep.of(parcel(carrier: .glsDe, stage: .delivered), carrier: "GLS", language: .en, catalog: catalog).claim)
        served["guidePages"] = false
        let off = try CarrierCatalog(data: JSONSerialization.data(withJSONObject: served))
        XCTAssertNil(ParcelFeedbackMissingStep.of(parcel(stage: .delivered), carrier: "DHL", language: .en, catalog: off).claim)
    }

    func testANoteThatCouldNotBeSentKeepsItsSheetOpen() async {
        let (store, suite) = defaults()
        defer { store.removePersistentDomain(forName: suite) }
        let sent = Sent()
        let model = visit(page(.parcel(UUID())), sent, store, Clock())
        model.notQuite()
        await model.pick(.other)
        model.addNote()
        sent.fails = true

        let closed = await model.sendWords([.other], note: "The box was empty")

        XCTAssertFalse(closed)
        XCTAssertNotNil(model.words)
        XCTAssertEqual(model.moment, .sent)
        XCTAssertFalse(model.sending)
        XCTAssertNil(model.word, "The sheet says it itself")
        XCTAssertEqual(sent.counted, ["parcel-feedback-wrong success"])
    }

    // MARK: - On the way back

    func testTheWayBackFromACarriersSiteAsksOncePerScan() async {
        let (store, suite) = defaults()
        defer { store.removePersistentDomain(forName: suite) }
        let clock = Clock()
        let sent = Sent()
        let subject = ParcelFeedbackSubject.parcel(UUID())
        let model = visit(page(subject), sent, store, clock)

        // Back without having left for a carrier's page.
        model.left()
        clock.now += 30
        model.returned()
        XCTAssertNil(model.word)

        comeBack(model, clock, from: "Swiss Post")
        XCTAssertEqual(model.word, .back(site: "Swiss Post"))
        XCTAssertEqual(ParcelFeedbackModel.Word.back(site: "Swiss Post").stay, .seconds(12))

        // It leaves by itself; that counts as asked.
        model.wordLeft(.failed)
        XCTAssertNotNil(model.word, "Only the word that stayed its time leaves")
        model.wordLeft(.back(site: "Swiss Post"))
        XCTAssertNil(model.word)
        comeBack(model, clock)
        XCTAssertNil(model.word)
        XCTAssertNil(comeBackOnALaterVisit(subject, store, clock), "Nor on a later visit")
        XCTAssertEqual(model.standing, .found, "Pip still asks")

        // A new scan is asked about once more.
        model.show(page(subject, update: "4:2026-10-03T09:30:00Z"), through: sent.client)
        comeBack(model, clock)
        XCTAssertEqual(model.word, .back(site: "DHL"))
        XCTAssertTrue(sent.requests.isEmpty)
    }

    private func comeBackOnALaterVisit(_ subject: ParcelFeedbackSubject, _ store: UserDefaults, _ clock: Clock) -> ParcelFeedbackModel.Word? {
        let model = visit(page(subject), Sent(), store, clock)
        comeBack(model, clock)
        return model.word
    }

    func testTheWayBackAsksNothingWhenThereIsNothingToCompare() async {
        let (store, suite) = defaults()
        defer { store.removePersistentDomain(forName: suite) }
        let clock = Clock()

        // A glance away is not a look at the carrier's page.
        let glance = visit(page(.parcel(UUID())), Sent(), store, clock)
        comeBack(glance, clock, after: 1)
        XCTAssertNil(glance.word)
        comeBack(glance, clock)
        XCTAssertNotNil(glance.word, "A real visit is still asked about")

        // Something else is said or asked over the page: the question waits for another visit.
        let busy = visit(page(.parcel(UUID())), Sent(), store, clock)
        comeBack(busy, clock, busy: true)
        XCTAssertNil(busy.word)
        busy.returned()
        XCTAssertNil(busy.word, "The visit was spent")
        comeBack(busy, clock)
        XCTAssertNotNil(busy.word)

        // A parcel no carrier knows has no site to compare with.
        let unknown = visit(page(.parcel(UUID()), .unknown, update: ""), Sent(), store, clock)
        comeBack(unknown, clock)
        XCTAssertNil(unknown.word)

        // Already answered for this scan, on this visit or within the day.
        let subject = ParcelFeedbackSubject.parcel(UUID())
        let answered = visit(page(subject), Sent(), store, clock)
        await answered.right()
        comeBack(answered, clock)
        XCTAssertNil(answered.word)
        XCTAssertNil(comeBackOnALaterVisit(subject, store, clock))

        // One of the sheets is open.
        let writing = visit(page(.parcel(UUID())), Sent(), store, clock)
        writing.notQuite()
        await writing.pick(.status)
        writing.addNote()
        comeBack(writing, clock)
        XCTAssertNil(writing.word)
    }

    func testYesOnTheWayBackThanksInBothPlaces() async {
        let (store, suite) = defaults()
        defer { store.removePersistentDomain(forName: suite) }
        let clock = Clock()
        let sent = Sent()
        let model = visit(page(.link(linkID)), sent, store, clock)
        comeBack(model, clock)

        await model.right(.back)

        XCTAssertEqual(sent.requests.map(\.answer), [.right])
        XCTAssertEqual(sent.requests.first?.asked, .back)
        XCTAssertEqual(model.word, .backRight)
        XCTAssertEqual(ParcelFeedbackModel.Word.backRight.stay, .seconds(4))
        XCTAssertEqual(model.moment, .right)
        XCTAssertEqual(sent.counted, ["parcel-feedback-right success"])
        XCTAssertNil(comeBackOnALaterVisit(.link(linkID), store, clock), "Not asked again on the way back")
        let later = visit(page(.link(linkID)), Sent(), store, clock)
        XCTAssertEqual(later.standing, .found)
        XCTAssertEqual(later.moment, .held, "Nor by Pip, until the next update")
    }

    func testNoOnTheWayBackOpensTheSheetWithNothingChosen() async {
        let (store, suite) = defaults()
        defer { store.removePersistentDomain(forName: suite) }
        let clock = Clock()
        let sent = Sent()
        let subject = ParcelFeedbackSubject.parcel(UUID())
        let model = visit(page(subject), sent, store, clock)
        comeBack(model, clock)

        model.wrongOnReturn()

        XCTAssertNil(model.word)
        XCTAssertEqual(model.words?.reasons, [])
        XCTAssertEqual(model.words?.asked, .back)
        XCTAssertTrue(sent.requests.isEmpty)

        // Closed without a word: Pip's question stands as it stood.
        model.words = nil
        XCTAssertEqual(model.moment, .ask)
        XCTAssertEqual(visit(page(subject), Sent(), store, clock).standing, .found)

        model.wrongOnReturn()
        let id = model.words?.id
        let closed = await model.sendWords([], note: "Their site says it was returned")

        XCTAssertTrue(closed)
        XCTAssertEqual(sent.requests.count, 1)
        XCTAssertEqual(sent.requests.first?.id, id)
        XCTAssertEqual(sent.requests.first?.answer, .wrong)
        XCTAssertNil(sent.requests.first?.reasons)
        XCTAssertEqual(sent.requests.first?.note, "Their site says it was returned")
        XCTAssertEqual(sent.requests.first?.asked, .back)
        XCTAssertEqual(model.word, .backSent)
        XCTAssertEqual(model.moment, .noted, "Pip thanks too, with nothing to add")
        XCTAssertEqual(sent.counted, ["parcel-feedback-wrong success"])
    }

    // MARK: - A parcel no carrier knows

    func testNotYetIsAnAnswerThatSendsNothing() {
        let (store, suite) = defaults()
        defer { store.removePersistentDomain(forName: suite) }
        let clock = Clock()
        let sent = Sent()
        let subject = ParcelFeedbackSubject.parcel(UUID())
        let model = visit(page(subject, .unknown, update: ""), sent, store, clock)
        XCTAssertEqual(model.standing, .unknown)

        model.notYet()

        XCTAssertEqual(model.moment, .early)
        XCTAssertTrue(sent.requests.isEmpty)
        XCTAssertTrue(sent.counted.isEmpty)
        // Tomorrow the carrier's site may show it: the row asks again on the next visit.
        let later = visit(page(subject, .unknown, update: ""), Sent(), store, clock)
        XCTAssertEqual(later.standing, .unknown)
        XCTAssertEqual(later.moment, .ask)
    }

    func testNamingTheCarrierSendsItAndThanks() async {
        let (store, suite) = defaults()
        defer { store.removePersistentDomain(forName: suite) }
        let clock = Clock()
        let sent = Sent()
        let subject = ParcelFeedbackSubject.parcel(UUID())
        let model = visit(page(subject, .unknown, update: ""), sent, store, clock)

        model.elsewhere()
        XCTAssertTrue(model.namingCarrier)
        // Closed without sending: back to the question.
        model.namingCarrier = false
        XCTAssertEqual(model.moment, .ask)
        XCTAssertEqual(model.standing, .unknown)
        XCTAssertTrue(sent.requests.isEmpty)

        model.elsewhere()
        sent.fails = true
        let refused = await model.sendCarrier(name: "Example Parcels", page: "")
        XCTAssertFalse(refused)
        XCTAssertTrue(model.namingCarrier, "What was typed stays to be sent again")
        XCTAssertEqual(model.moment, .ask)
        XCTAssertNil(model.word)

        sent.fails = false
        let closed = await model.sendCarrier(name: " Example Parcels ", page: "example.com/track")

        XCTAssertTrue(closed)
        XCTAssertFalse(model.namingCarrier)
        XCTAssertEqual(model.moment, .named)
        XCTAssertEqual(sent.requests.last?.answer, .foundElsewhere)
        XCTAssertEqual(sent.requests.last?.carrierName, "Example Parcels")
        XCTAssertEqual(sent.requests.last?.trackingPage, "example.com/track")
        XCTAssertEqual(sent.counted, ["parcel-feedback-carrier error", "parcel-feedback-carrier success"])
        // More may be said later: the row stands on the next visit too.
        XCTAssertEqual(visit(page(subject, .unknown, update: ""), Sent(), store, clock).standing, .unknown)
        XCTAssertEqual(visit(page(subject, .found), Sent(), store, clock).standing, .found, "Once it is found, Pip asks about what he shows")
    }

    // MARK: - The page

    func testAnotherParcelOrACarrierFoundStartsOver() async {
        let (store, suite) = defaults()
        defer { store.removePersistentDomain(forName: suite) }
        let clock = Clock()
        let sent = Sent()
        let subject = ParcelFeedbackSubject.parcel(UUID())
        let model = visit(page(subject, .unknown, update: ""), sent, store, clock)
        model.notYet()
        XCTAssertEqual(model.standing, .unknown)

        // A carrier answers while the page is open: the row's word goes, and Pip asks.
        model.show(page(subject, .found), through: sent.client)
        XCTAssertEqual(model.moment, .ask)
        XCTAssertEqual(model.standing, .found)

        // A new scan leaves an answer given on this visit in place.
        await model.right()
        model.show(page(subject, .found, update: "5:2026-10-04T07:15:00Z"), through: sent.client)
        XCTAssertEqual(model.moment, .right)
        XCTAssertEqual(model.standing, .found)

        // Another parcel has its own question, and none of the first one's sheets.
        model.words = ParcelFeedbackModel.Words(id: UUID(), reasons: [], asked: .back)
        model.show(page(.link(linkID)), through: sent.client)
        XCTAssertEqual(model.moment, .ask)
        XCTAssertNil(model.words)

        model.show(nil, through: nil)
        XCTAssertNil(model.standing)
        await model.right()
        XCTAssertEqual(sent.requests.count, 1, "A page that shows no parcel sends nothing")
    }

    // MARK: - The service

    func testAnAnswerThroughALinkCarriesTheOwnerKeyOnlyWhenThisIPhoneHoldsIt() async throws {
        let transport = FeedbackTestURLProtocol.transport()
        defer { transport.invalidateAndCancel() }
        nonisolated(unsafe) var requests: [(method: String, path: String, key: String?, authorization: String?, body: [String: Any])] = []
        nonisolated(unsafe) var status = 204
        FeedbackTestURLProtocol.handler = { request in
            let body = (try? JSONSerialization.jsonObject(with: FeedbackTestURLProtocol.body(of: request)) as? [String: Any]) ?? [:]
            requests.append((request.httpMethod ?? "", request.url?.path ?? "", request.value(forHTTPHeaderField: "X-Parcel-Key"),
                             request.value(forHTTPHeaderField: "Authorization"), body))
            return (status, status == 204 ? Data() : Data(#"{"error":"Parcel unavailable"}"#.utf8))
        }
        let followed = UUID()
        let key = String(repeating: "k", count: 43)
        let storage = FeedbackTestStorage()
        storage.keys = [linkID: key]
        storage.parcels = [DeviceParcel(linkID: linkID, label: "", archivedAt: nil, parcel: parcel(), checkedAt: Date())]
        storage.parcels[0].parcel.id = followed
        let device = DeviceParcels(client: .api(configuration: FeedbackTestURLProtocol.configuration, transport: transport), storage: storage)
        let answer = ParcelFeedbackRequest.wrong(reasons: [.status], asked: .page, language: .it)

        try await device.sendFeedback(answer, id: followed)

        XCTAssertEqual(requests.count, 1)
        XCTAssertEqual(requests.first?.method, "POST")
        XCTAssertEqual(requests.first?.path, "/api/public/parcels/\(linkID)/feedback")
        XCTAssertEqual(requests.first?.key, key)
        XCTAssertNil(requests.first?.authorization)
        XCTAssertEqual(requests.first?.body["id"] as? String, answer.id.uuidString)
        XCTAssertEqual(requests.first?.body["answer"] as? String, "wrong")
        XCTAssertEqual(requests.first?.body["reasons"] as? [String], ["status"])
        XCTAssertEqual(requests.first?.body["app"] as? String, "ios")
        XCTAssertEqual(requests.first?.body["locale"] as? String, "it")

        // Someone else's link: no key to send.
        try await device.sendFeedback(.right(asked: .back, language: .en), linkID: "33333333333B")
        XCTAssertEqual(requests.last?.path, "/api/public/parcels/33333333333B/feedback")
        XCTAssertNil(requests.last?.key)

        // A parcel this iPhone does not follow has no link to answer through.
        do {
            try await device.sendFeedback(answer, id: UUID())
            XCTFail("An unknown parcel was answered for")
        } catch {
            XCTAssertEqual(requests.count, 2)
        }

        // A link that is gone is a failure like any other.
        for gone in [404, 410] {
            status = gone
            do {
                try await device.sendFeedback(answer, linkID: linkID)
                XCTFail("\(gone) was taken for sent")
            } catch {}
        }
    }

    func testAStoreOnAServerThatKeepsNoAnswersSendsNone() async throws {
        let transport = FeedbackTestURLProtocol.transport()
        defer { transport.invalidateAndCancel() }
        var configuration = FeedbackTestURLProtocol.configuration
        configuration.asksParcelFeedback = false
        nonisolated(unsafe) var asked: [String] = []
        FeedbackTestURLProtocol.handler = { request in
            asked.append(request.url?.path ?? "")
            return (204, Data())
        }
        let (preferences, suite) = defaults()
        defer { preferences.removePersistentDomain(forName: suite) }
        let session = SessionStore(configuration: configuration, defaults: preferences, persistence: FeedbackTestSessionPersistence(), transport: transport)
        let store = ParcelStore(configuration: configuration, session: session, localizer: Localizer(), transport: transport,
                                device: DeviceParcels(client: .api(configuration: configuration, transport: transport), storage: FeedbackTestStorage()))
        store.setDeliveryLiveActivitiesEnabled(false)
        let answer = ParcelFeedbackRequest.right(asked: .page, language: .en)

        try await store.feedbackClient(for: parcel()).send(answer)
        try await store.feedbackClient(forLink: linkID).send(answer)

        XCTAssertEqual(asked.filter { $0.hasSuffix("/feedback") }, [])
    }

    func testTheStoreSendsThroughTheAccountAndNothingInABuildWithoutAServer() async throws {
        let transport = FeedbackTestURLProtocol.transport()
        defer { transport.invalidateAndCancel() }
        let configuration = FeedbackTestURLProtocol.configuration
        let user = AuthUser(id: UUID(), email: "test@example.com", isAnonymous: false)
        let signedIn = try JSONEncoder.deliveryTracker.encode(AuthSession(
            accessToken: "access", tokenType: "bearer", expiresIn: 3600,
            expiresAt: Int(Date().timeIntervalSince1970) + 3600, refreshToken: "refresh", user: user
        ))
        let parcel = parcel()
        nonisolated(unsafe) var requests: [(method: String, path: String, authorization: String?, body: [String: Any])] = []
        FeedbackTestURLProtocol.handler = { request in
            let asked = request.url?.path ?? ""
            if asked == "/auth/v1/verify" { return (200, signedIn) }
            let body = (try? JSONSerialization.jsonObject(with: FeedbackTestURLProtocol.body(of: request)) as? [String: Any]) ?? [:]
            requests.append((request.httpMethod ?? "", asked, request.value(forHTTPHeaderField: "Authorization"), body))
            return asked.hasSuffix("/feedback") ? (204, Data()) : (404, Data(#"{"error":"Package not found"}"#.utf8))
        }
        let session = SessionStore(configuration: configuration, persistence: FeedbackTestSessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        let store = ParcelStore(configuration: configuration, session: session, localizer: Localizer(), transport: transport,
                                device: DeviceParcels(client: .api(configuration: configuration, transport: transport), storage: FeedbackTestStorage()))
        store.setDeliveryLiveActivitiesEnabled(false)
        try await session.verifyCode(email: "test@example.com", code: "123456")
        let answer = ParcelFeedbackRequest.right(asked: .page, language: .en)

        try await store.feedbackClient(for: parcel).send(answer)

        let sent = try XCTUnwrap(requests.last { $0.path.hasSuffix("/feedback") })
        XCTAssertEqual(sent.method, "POST")
        XCTAssertEqual(sent.path, "/api/packages/\(parcel.id.uuidString)/feedback")
        XCTAssertEqual(sent.authorization, "Bearer access")
        XCTAssertEqual(sent.body["id"] as? String, answer.id.uuidString)
        XCTAssertEqual(sent.body["answer"] as? String, "right")

        // A link's parcel is answered for through the link, signed in or not.
        try await store.feedbackClient(forLink: linkID).send(answer)
        XCTAssertEqual(requests.last?.path, "/api/public/parcels/\(linkID)/feedback")
        XCTAssertNil(requests.last?.authorization)

        // The demo's parcels are made up: their answers go nowhere, and succeed.
        let count = requests.count
        let (preferences, suite) = defaults()
        defer { preferences.removePersistentDomain(forName: suite) }
        let demo = AppConfiguration(mode: .demo, apiBaseURL: URL(string: "https://feedback.test")!, supabaseURL: nil, supabasePublishableKey: "",
                                    googleAuthEnabled: false, appleAuthEnabled: false, emailOTPEnabled: false, appGroupIdentifier: "feedback.test")
        let demoSession = SessionStore(configuration: demo, defaults: preferences, persistence: FeedbackTestSessionPersistence(), transport: transport)
        let demoStore = ParcelStore(configuration: demo, session: demoSession, localizer: Localizer(), transport: transport,
                                    device: DeviceParcels(client: nil, storage: FeedbackTestStorage()))
        demoStore.setDeliveryLiveActivitiesEnabled(false)
        demoSession.enterDemo()
        XCTAssertTrue(demoStore.isDemo)
        try await demoStore.feedbackClient(for: parcel).send(answer)
        // A build without a server reads no link either.
        try await demoStore.feedbackClient(forLink: linkID).send(answer)
        XCTAssertEqual(requests.count, count)

        // Nor do their pages ask: the demo's stories are not something to judge.
        XCTAssertNil(ParcelFeedbackModel.Page(parcel: parcel, subject: .parcel(parcel.id), showsHistory: true, madeUp: demoStore.isDemo,
                                              carrier: "DHL", language: .en))
        XCTAssertNil(ParcelFeedbackModel.Page(parcel: parcel, subject: .link(linkID), showsHistory: true, madeUp: !demoStore.tracksWithoutAccount,
                                              carrier: "DHL", language: .en))
        XCTAssertNotNil(ParcelFeedbackModel.Page(parcel: parcel, subject: .parcel(parcel.id), showsHistory: true, madeUp: store.isDemo,
                                                 carrier: "DHL", language: .en))
        XCTAssertNotNil(ParcelFeedbackModel.Page(parcel: parcel, subject: .link(linkID), showsHistory: true, madeUp: !store.tracksWithoutAccount,
                                                 carrier: "DHL", language: .en))
    }

    func testAMadeUpParcelIsAskedNothing() {
        let (store, suite) = defaults()
        defer { store.removePersistentDomain(forName: suite) }
        let parcel = parcel()
        func page(_ parcel: Parcel, madeUp: Bool, showsHistory: Bool = true) -> ParcelFeedbackModel.Page? {
            ParcelFeedbackModel.Page(parcel: parcel, subject: .parcel(parcel.id), showsHistory: showsHistory, madeUp: madeUp, carrier: "DHL", language: .de)
        }

        // The carrier to contact is the help page the next step links, as the menu's "Contact … support" opens it. With
        // no scan since October the parcel has gone quiet: its note links that help already.
        let step = ParcelFeedbackMissingStep.of(parcel, carrier: "DHL", language: .de)
        XCTAssertEqual(parcel.attention(), .stalled)
        XCTAssertEqual(page(parcel, madeUp: false),
                       ParcelFeedbackModel.Page(subject: .parcel(parcel.id), question: .found, update: "1:2026-10-02T08:00:00Z|in_transit|", carrier: "DHL", language: .de,
                                                missing: step, contact: step.help, helpShown: true))
        XCTAssertEqual(page(self.parcel(carrier: .unknown, stage: nil), madeUp: false, showsHistory: false)?.question, .unknown)
        XCTAssertEqual(page(self.parcel(carrier: .unknown, stage: nil), madeUp: false, showsHistory: false)?.update, "||")
        XCTAssertNil(page(self.parcel(archived: true), madeUp: false))

        // The demo's stories: whatever they show, nothing stands on their pages.
        XCTAssertNil(page(parcel, madeUp: true))
        XCTAssertNil(page(self.parcel(carrier: .unknown, stage: nil), madeUp: true, showsHistory: false))
        let sent = Sent()
        let clock = Clock()
        let model = visit(self.page(.parcel(parcel.id)), sent, store, clock)
        XCTAssertEqual(model.standing, .found)
        model.show(page(parcel, madeUp: true), through: sent.client)
        XCTAssertNil(model.standing)
        comeBack(model, clock)
        XCTAssertNil(model.word)
    }

    func testAParcelTheCarrierHasNotScannedOffersNoWrongTimeOrPlace() throws {
        func reasons(_ parcel: Parcel) throws -> [ParcelFeedbackReason] {
            try XCTUnwrap(ParcelFeedbackModel.Page(parcel: parcel, subject: .parcel(parcel.id), showsHistory: true, madeUp: false,
                                                   carrier: "DHL", language: .en)).reasons
        }
        XCTAssertEqual(try reasons(parcel()), ParcelFeedbackReason.offered)
        // The only row is the app's own "Tracking added".
        XCTAssertEqual(try reasons(parcel(stage: .pending)), [.arrived, .status, .steps, .carrier, .other])
    }

    func testAnswersAreCountedWhereTheyAreGiven() throws {
        let catalog = try XCTUnwrap(AnalyticsCatalog.bundled)
        for action in ["parcel-feedback-right", "parcel-feedback-wrong", "parcel-feedback-carrier", "parcel-feedback-contact-reply-shown",
                       "parcel-feedback-contact-reply", "parcel-feedback-contact-line-shown", "parcel-feedback-contact-line"] {
            XCTAssertTrue(catalog.actions.contains(action), action)
            XCTAssertFalse(catalog.operations.contains { $0.event == action }, "\(action) is counted where it happens")
        }
        // A note added to an answer goes over the same route: the route itself counts nothing.
        XCTAssertNil(catalog.event(path: "/api/packages/43000000-0000-0000-0000-000000000006/feedback", method: "POST", body: nil))
    }

    // MARK: - The carrier to contact after an answer

    private let support = ParcelFeedbackMissingStep.Help(name: "DHL", url: URL(string: "https://example.com/dhl-help")!)

    /// A page that links the carrier's support page, as the menu's "Contact … support" opens it.
    private func contactPage(_ subject: ParcelFeedbackSubject, update: String? = nil, contact: Bool = true, helpShown: Bool = false) -> ParcelFeedbackModel.Page {
        var page = page(subject, update: update)
        page.missing = ParcelFeedbackMissingStep(pageSaid: .inTransit, carrier: "DHL", help: contact ? support : nil)
        page.contact = contact ? support : nil
        page.helpShown = helpShown
        return page
    }

    func testAWrongStatusOrEstimateNamesTheCarrierToContact() async {
        let (store, suite) = defaults()
        defer { store.removePersistentDomain(forName: suite) }
        let clock = Clock()
        for reason in [ParcelFeedbackReason.status, .estimate] {
            let sent = Sent()
            let model = visit(contactPage(.parcel(UUID())), sent, store, clock)
            model.notQuite()
            await model.pick(reason)

            XCTAssertEqual(model.moment, .sent)
            XCTAssertEqual(model.contactReply, support, "\(reason)")
            XCTAssertEqual(model.contactReply?.url.absoluteString, "https://example.com/dhl-help")
            XCTAssertEqual(sent.counted, ["parcel-feedback-contact-reply-shown", "parcel-feedback-wrong success"])
        }

        // Other reasons keep the thanks.
        let sent = Sent()
        let steps = visit(contactPage(.parcel(UUID())), sent, store, clock)
        steps.notQuite()
        await steps.pick(.steps)
        XCTAssertNil(steps.contactReply)
        XCTAssertEqual(sent.counted, ["parcel-feedback-wrong success"])
    }

    func testWithoutASupportPageTheThanksStayButTheAnswerIsRemembered() async {
        let (store, suite) = defaults()
        defer { store.removePersistentDomain(forName: suite) }
        let clock = Clock()
        let subject = ParcelFeedbackSubject.parcel(UUID())
        let sent = Sent()
        let model = visit(contactPage(subject, contact: false), sent, store, clock)
        model.notQuite()
        await model.pick(.status)

        XCTAssertEqual(model.moment, .sent)
        XCTAssertNil(model.contactReply)
        XCTAssertEqual(sent.counted, ["parcel-feedback-wrong success"])
        // The carrier's page known on a later visit: the line names it.
        XCTAssertEqual(visit(contactPage(subject), Sent(), store, clock).contactLine, support)
    }

    func testDetailsSentKeepTheReplyAndItsLinkCountedOnce() async {
        let (store, suite) = defaults()
        defer { store.removePersistentDomain(forName: suite) }
        let clock = Clock()
        let sent = Sent()
        let model = visit(contactPage(.parcel(UUID())), sent, store, clock)
        model.notQuite()
        await model.pick(.estimate)
        model.addNote()
        XCTAssertEqual(model.words?.reasons, [.estimate])
        let taken = await model.sendWords([.estimate], note: "The carrier's site says Friday")

        XCTAssertTrue(taken)
        XCTAssertEqual(model.moment, .noted)
        XCTAssertEqual(model.contactReply, support, "The sentence and the link stay; the thanks take the details' place")
        XCTAssertEqual(sent.counted, ["parcel-feedback-contact-reply-shown", "parcel-feedback-wrong success"])
    }

    func testAnAnswerThatCouldNotBeSentTakesTheReplyBack() async {
        let (store, suite) = defaults()
        defer { store.removePersistentDomain(forName: suite) }
        let clock = Clock()
        let subject = ParcelFeedbackSubject.parcel(UUID())
        let sent = Sent()
        sent.fails = true
        let model = visit(contactPage(subject), sent, store, clock)
        model.notQuite()
        await model.pick(.status)

        XCTAssertEqual(model.moment, .reasons)
        XCTAssertNil(model.contactReply)
        XCTAssertEqual(visit(contactPage(subject), Sent(), store, clock).moment, .ask, "Nothing was remembered")
    }

    func testTheNextVisitNamesTheCarrierQuietlyInPipsPlaceUntilTheNextUpdate() async {
        let (store, suite) = defaults()
        defer { store.removePersistentDomain(forName: suite) }
        let clock = Clock()
        let subject = ParcelFeedbackSubject.parcel(UUID())
        let first = visit(contactPage(subject), Sent(), store, clock)
        first.notQuite()
        await first.pick(.status)

        let sent = Sent()
        let model = visit(contactPage(subject), sent, store, clock)
        XCTAssertEqual(model.moment, .held, "No Pip")
        XCTAssertEqual(model.contactLine, support)
        XCTAssertEqual(sent.counted, ["parcel-feedback-held", "parcel-feedback-contact-line-shown"], "Counted with the held count")
        var calm = contactPage(subject)
        calm.untroubled = true
        model.show(calm, through: sent.client)
        XCTAssertEqual(sent.counted.count, 2, "Once for the update it shows")

        // Opening the question by choice puts it in the line's place.
        model.reopen()
        XCTAssertEqual(model.moment, .reasons)
        XCTAssertNil(model.contactLine)

        // The next update asks again, and the line goes.
        let next = visit(contactPage(subject, update: "4:2026-10-03T08:00:00Z|in_transit|"), Sent(), store, clock)
        XCTAssertEqual(next.moment, .ask)
        XCTAssertNil(next.contactLine)
    }

    func testIHaventReceivedItAlsoLeavesTheLine() async {
        let (store, suite) = defaults()
        defer { store.removePersistentDomain(forName: suite) }
        let clock = Clock()
        let subject = ParcelFeedbackSubject.link(linkID)
        let model = visit(contactPage(subject), Sent(), store, clock)
        model.notQuite()
        await model.notReceived()
        XCTAssertEqual(model.moment, .missing)
        XCTAssertNil(model.contactReply, "Its own reply says who to ask")

        XCTAssertEqual(visit(contactPage(subject), Sent(), store, clock).contactLine, support)
    }

    func testOnlyAnAnswerADeliveryIssueMayLieBehindLeavesTheLine() async {
        let (store, suite) = defaults()
        defer { store.removePersistentDomain(forName: suite) }
        let clock = Clock()

        // "Yes", and another reason.
        let right = ParcelFeedbackSubject.parcel(UUID())
        await visit(contactPage(right), Sent(), store, clock).right()
        XCTAssertNil(visit(contactPage(right), Sent(), store, clock).contactLine)
        let steps = ParcelFeedbackSubject.parcel(UUID())
        let stepsVisit = visit(contactPage(steps), Sent(), store, clock)
        stepsVisit.notQuite()
        await stepsVisit.pick(.steps)
        let quiet = Sent()
        XCTAssertNil(visit(contactPage(steps), quiet, store, clock).contactLine)
        XCTAssertEqual(quiet.counted, ["parcel-feedback-held"])

        // The sheet's reasons picked again count: one taken away drops the line, one added brings it.
        let dropped = ParcelFeedbackSubject.parcel(UUID())
        let droppedVisit = visit(contactPage(dropped), Sent(), store, clock)
        droppedVisit.notQuite()
        await droppedVisit.pick(.status)
        droppedVisit.addNote()
        _ = await droppedVisit.sendWords([.steps], note: "")
        XCTAssertNil(visit(contactPage(dropped), Sent(), store, clock).contactLine)
        let added = ParcelFeedbackSubject.parcel(UUID())
        let addedVisit = visit(contactPage(added), Sent(), store, clock)
        addedVisit.notQuite()
        await addedVisit.pick(.steps)
        addedVisit.addNote()
        _ = await addedVisit.sendWords([.steps, .estimate], note: "")
        XCTAssertEqual(visit(contactPage(added), Sent(), store, clock).contactLine, support)

        // Asked on the way back: no reply, but the answer is remembered as any other.
        let back = ParcelFeedbackSubject.parcel(UUID())
        let backVisit = visit(contactPage(back), Sent(), store, clock)
        comeBack(backVisit, clock)
        backVisit.wrongOnReturn()
        _ = await backVisit.sendWords([.status], note: "")
        XCTAssertEqual(backVisit.moment, .noted)
        XCTAssertNil(backVisit.contactReply)
        XCTAssertEqual(visit(contactPage(back), Sent(), store, clock).contactLine, support)
    }

    func testNoLineWithoutASupportPageOrBesideTheQuietNotesHelp() async {
        let (store, suite) = defaults()
        defer { store.removePersistentDomain(forName: suite) }
        let clock = Clock()
        let subject = ParcelFeedbackSubject.parcel(UUID())
        let model = visit(contactPage(subject), Sent(), store, clock)
        model.notQuite()
        await model.pick(.estimate)

        let none = Sent()
        let without = visit(contactPage(subject, contact: false), none, store, clock)
        XCTAssertEqual(without.moment, .held)
        XCTAssertNil(without.contactLine)
        let beside = Sent()
        XCTAssertNil(visit(contactPage(subject, helpShown: true), beside, store, clock).contactLine, "The page never offers it twice")
        XCTAssertEqual(none.counted + beside.counted, ["parcel-feedback-held", "parcel-feedback-held"])
    }

    // MARK: - "It has arrived" marks the parcel

    private func marking(_ subject: ParcelFeedbackSubject) -> ParcelFeedbackModel.Page {
        var page = page(subject)
        page.marks = true
        return page
    }

    func testItHasArrivedMarksAParcelTheMenuWouldMarkAndUndoTakesTheMarkBack() async {
        let (store, suite) = defaults()
        defer { store.removePersistentDomain(forName: suite) }
        let sent = Sent()
        let model = visit(marking(.parcel(UUID())), sent, store, Clock())

        model.notQuite()
        XCTAssertEqual(sent.counted, ["parcel-mark-delivered-answer-shown"])
        await model.pick(.arrived)

        XCTAssertEqual(sent.requests.map(\.answer), [.wrong], "The answer is sent as ever")
        XCTAssertEqual(sent.requests.first?.reasons, [.arrived])
        XCTAssertEqual(sent.marks, [true])
        XCTAssertEqual(model.moment, .sent)
        XCTAssertTrue(model.markedArrival)
        XCTAssertEqual(sent.counted, ["parcel-mark-delivered-answer-shown", "parcel-feedback-wrong success",
                                      "parcel-mark-delivered-answer success"])

        await model.undoMark()
        XCTAssertEqual(sent.marks, [true, false])
        XCTAssertFalse(model.markedArrival)
        XCTAssertEqual(model.moment, .sent, "The thanks stay")
        XCTAssertEqual(sent.counted.last, "parcel-mark-delivered-undo success")
        // Once taken back, there is nothing left to undo.
        await model.undoMark()
        XCTAssertEqual(sent.marks, [true, false])
    }

    func testAMarkThatFailsLeavesTheUsualThanks() async {
        let (store, suite) = defaults()
        defer { store.removePersistentDomain(forName: suite) }
        let sent = Sent()
        sent.markFails = true
        let model = visit(marking(.parcel(UUID())), sent, store, Clock())
        model.notQuite()
        await model.pick(.arrived)

        XCTAssertEqual(sent.requests.count, 1)
        XCTAssertEqual(sent.marks, [true])
        XCTAssertEqual(model.moment, .sent)
        XCTAssertFalse(model.markedArrival)
        XCTAssertNil(model.word)
        XCTAssertEqual(sent.counted.last, "parcel-mark-delivered-answer error")
    }

    func testAnUndoThatFailsSaysSoAndKeepsTheUndo() async {
        let (store, suite) = defaults()
        defer { store.removePersistentDomain(forName: suite) }
        let sent = Sent()
        let model = visit(marking(.parcel(UUID())), sent, store, Clock())
        model.notQuite()
        await model.pick(.arrived)
        sent.markFails = true

        await model.undoMark()

        XCTAssertEqual(sent.marks, [true, false])
        XCTAssertTrue(model.markedArrival)
        XCTAssertEqual(model.word, .markFailed)
        XCTAssertEqual(sent.counted.last, "parcel-mark-delivered-undo error")
    }

    func testOnlyItHasArrivedOnAParcelTheMenuWouldMarkMarksIt() async {
        let (store, suite) = defaults()
        defer { store.removePersistentDomain(forName: suite) }
        // Another reason marks nothing.
        let other = Sent()
        let steps = visit(marking(.parcel(UUID())), other, store, Clock())
        steps.notQuite()
        await steps.pick(.steps)
        XCTAssertEqual(other.marks, [])
        XCTAssertFalse(steps.markedArrival)

        // A parcel the menu wouldn't mark (someone else's, or one marked already) neither shows it nor counts it.
        let sent = Sent()
        let model = visit(page(.parcel(UUID())), sent, store, Clock())
        model.notQuite()
        await model.pick(.arrived)
        XCTAssertEqual(sent.marks, [])
        XCTAssertFalse(model.markedArrival)
        XCTAssertEqual(sent.counted, ["parcel-feedback-wrong success"])

        // Nor does an answer that could not be sent.
        let failing = Sent()
        failing.fails = true
        let unsent = visit(marking(.parcel(UUID())), failing, store, Clock())
        unsent.notQuite()
        await unsent.pick(.arrived)
        XCTAssertEqual(failing.marks, [])
        XCTAssertEqual(unsent.word, .failed)
    }

    func testAPageFromAMarkedParcelKeepsItsQuestionAndItsScan() throws {
        var parcel = parcel()
        let before = try XCTUnwrap(ParcelFeedbackModel.Page(parcel: parcel, subject: .parcel(parcel.id), showsHistory: true, madeUp: false,
                                                            carrier: "DHL", language: .en, marks: true))
        parcel.markedDeliveredAt = "2026-10-04T08:00:00Z"
        let after = try XCTUnwrap(ParcelFeedbackModel.Page(parcel: parcel, subject: .parcel(parcel.id), showsHistory: true, madeUp: false,
                                                           carrier: "DHL", language: .en))
        XCTAssertEqual(after.question, before.question)
        XCTAssertEqual(after.update, before.update, "The mark is no update of the carrier's")
        XCTAssertEqual(after.scanned, before.scanned)
        XCTAssertTrue(before.marks)
        XCTAssertFalse(after.marks)
    }
}

private final class FeedbackTestStorage: DeviceParcelStorage {
    var parcels: [DeviceParcel] = []
    var keys: [String: String] = [:]
    func load() -> (parcels: [DeviceParcel], keys: [String: String]) { (parcels, keys) }
    func save(_ parcels: [DeviceParcel], keys: [String: String]) { self.parcels = parcels; self.keys = keys }
}

private final class FeedbackTestSessionPersistence: SessionPersistence {
    var data: Data?
    func save<T: Encodable>(_ value: T) throws { data = try JSONEncoder.deliveryTracker.encode(value) }
    func load<T: Decodable>() -> T? { data.flatMap { try? JSONDecoder.deliveryTracker.decode(T.self, from: $0) } }
    func delete() { data = nil }
}

private final class FeedbackTestURLProtocol: URLProtocol {
    nonisolated(unsafe) static var handler: ((URLRequest) -> (Int, Data))?

    @MainActor static var configuration: AppConfiguration {
        AppConfiguration(mode: .api, apiBaseURL: URL(string: "https://feedback.test")!, supabaseURL: URL(string: "https://feedback.test")!,
                         supabasePublishableKey: "public", googleAuthEnabled: false, appleAuthEnabled: false, emailOTPEnabled: true,
                         appGroupIdentifier: "feedback.test")
    }

    static func transport() -> URLSession {
        let configuration = URLSessionConfiguration.ephemeral
        configuration.protocolClasses = [FeedbackTestURLProtocol.self]
        return URLSession(configuration: configuration)
    }

    /// A request's body reaches a URL protocol as a stream.
    static func body(of request: URLRequest) -> Data {
        var data = request.httpBody ?? Data()
        guard let stream = request.httpBodyStream else { return data }
        stream.open()
        defer { stream.close() }
        var bytes = [UInt8](repeating: 0, count: 1024)
        while stream.hasBytesAvailable {
            let count = stream.read(&bytes, maxLength: bytes.count)
            if count <= 0 { break }
            data.append(contentsOf: bytes.prefix(count))
        }
        return data
    }

    override class func canInit(with request: URLRequest) -> Bool { request.url?.host == "feedback.test" }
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
