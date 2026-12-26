import XCTest
@testable import PeekDeliveryTracker

/// The marks a check an opening or a refresh brought forward leaves on its parcel, as the web's parcelCheck.ts sets them.
@MainActor
final class ParcelChecksTests: XCTestCase {
    private let id = UUID(uuidString: "00000000-0000-4000-8000-000000000678")!
    private let start = DateParser.date("2026-12-12T09:00:00Z")!
    private let since = "2026-12-12T09:00:00Z"
    private let counted = Counted()
    private lazy var checks = ParcelChecks { [counted = self.counted] in
        counted.events.append($0)
        counted.reasons.append($1)
    }

    private final class Counted {
        var events: [String] = []
        var reasons: [CheckingReason?] = []
    }

    private func parcel(
        _ checkingSince: String? = nil,
        reason: CheckingReason? = nil,
        checkedAt: String? = "2026-12-12T07:00:00Z",
        lastSyncedAt: String? = "2026-12-12T07:00:00Z",
        newsAt: String? = "2026-12-11T18:00:00Z",
        queued: Bool? = nil
    ) -> Parcel {
        Parcel(id: id, trackingNumber: "TESTPARCEL678", label: "Synthetic parcel", carrier: .dhl, createdAt: "2026-12-01T08:00:00Z",
               lastSyncedAt: lastSyncedAt, checkedAt: checkedAt, checkingSince: checkingSince, checkingReason: reason, checkingQueued: queued, syncStatus: .ok,
               notificationsMuted: false, newsAt: newsAt)
    }

    private func at(_ milliseconds: Int) -> Date { start.addingTimeInterval(Double(milliseconds) / 1000) }

    private func state(_ milliseconds: Int) -> ParcelCheck? { checks.state(id, now: at(milliseconds)) }

    private func assertMoment(_ moment: Date?, _ milliseconds: Int, file: StaticString = #filePath, line: UInt = #line) {
        guard let moment else { return XCTFail("No next moment", file: file, line: line) }
        XCTAssertEqual(moment.timeIntervalSince(start), Double(milliseconds) / 1000, accuracy: 0.000_001, file: file, line: line)
    }

    func testACheckOnTheFirstReadShowsAtOnceThenSaysItIsSlowThenGivesUp() {
        assertMoment(checks.observe([parcel(since)], now: at(0)), 800)
        XCTAssertEqual(state(0), .checking)
        XCTAssertEqual(checks.states, [id: .checking])
        XCTAssertEqual(counted.events, ["parcel-checking-shown"])
        XCTAssertEqual(state(9_999), .checking)
        XCTAssertEqual(state(10_000), .slow)
        XCTAssertEqual(state(45_000), .failed)

        XCTAssertNil(checks.tick(now: at(45_000)))
        XCTAssertEqual(checks.states, [id: .failed])
        XCTAssertEqual(counted.events, ["parcel-checking-shown", "parcel-checking-no-answer"])
    }

    func testACheckWaitingItsTurnIsStillAtItAndItsCarrierHasItsTimeFromWhenItIsAsked() {
        _ = checks.observe([parcel(since, queued: true)], now: at(0))
        _ = checks.tick(now: at(100_000))
        XCTAssertEqual(state(100_000), .slow)
        assertMoment(checks.observe([parcel(since)], now: at(100_000)), 145_000)
        // A later read of the same check gives it no more time.
        _ = checks.observe([parcel(since)], now: at(110_000))
        XCTAssertEqual(state(144_999), .slow)
        XCTAssertEqual(state(145_000), .failed)
        _ = checks.tick(now: at(145_000))
        XCTAssertEqual(counted.events, ["parcel-checking-shown", "parcel-checking-no-answer"])
    }

    func testACheckThatNeverLeftTheQueueBlamesNoCarrierAndShowsNoMore() {
        _ = checks.observe([parcel(since, queued: true)], now: at(0))
        XCTAssertEqual(state(179_999), .slow)
        XCTAssertNil(state(180_000))
        XCTAssertNil(checks.tick(now: at(180_000)))
        XCTAssertEqual(checks.states, [:])
        // Its turn comes after all: the parcel changes as it answers, with no mark before.
        _ = checks.observe([parcel(since)], now: at(200_000))
        _ = checks.observe([parcel(checkedAt: "2026-12-12T09:04:00Z", lastSyncedAt: "2026-12-12T09:04:00Z")], now: at(240_000))
        XCTAssertNil(state(240_000))
        XCTAssertEqual(counted.events, ["parcel-checking-shown", "parcel-checking-no-news"])
    }

    func testACheckThatStartsWhileTheParcelIsOnScreenShowsAMomentLater() {
        _ = checks.observe([parcel()], now: at(0))
        assertMoment(checks.observe([parcel(since)], now: at(1_000)), 1_300)
        XCTAssertNil(state(1_299))
        XCTAssertEqual(counted.events, [])
        XCTAssertEqual(state(1_300), .checking)
    }

    func testAQuickAnswerWhileTheParcelIsOnScreenShowsAndCountsNothing() {
        _ = checks.observe([parcel()], now: at(0))
        _ = checks.observe([parcel(since)], now: at(1_000))
        _ = checks.observe([parcel(checkedAt: "2026-12-12T09:00:01Z", lastSyncedAt: "2026-12-12T09:00:01Z")], now: at(1_200))
        XCTAssertNil(state(1_300))
        _ = checks.tick(now: at(2_100))
        XCTAssertEqual(counted.events, [])
        XCTAssertEqual(checks.states, [:])
    }

    func testAnAnswerWithNewsStaysShownItsShortestTimeThenCountsAsNews() {
        _ = checks.observe([parcel(since)], now: at(0))
        let answered = parcel(checkedAt: "2026-12-12T09:00:02Z", lastSyncedAt: "2026-12-12T09:00:02Z", newsAt: "2026-12-12T09:00:02Z")
        assertMoment(checks.observe([answered], now: at(200)), 800)
        XCTAssertEqual(state(799), .checking)
        XCTAssertNil(state(800))
        XCTAssertEqual(counted.events, ["parcel-checking-shown", "parcel-checking-news"])
        XCTAssertNil(checks.tick(now: at(800)))
        XCTAssertEqual(checks.states, [:])
    }

    func testAnAnswerWithoutNewsCountsAsNoNews() {
        _ = checks.observe([parcel(since)], now: at(0))
        _ = checks.observe([parcel(checkedAt: "2026-12-12T09:00:02Z", lastSyncedAt: "2026-12-12T09:00:02Z")], now: at(3_000))
        XCTAssertNil(state(3_000))
        XCTAssertEqual(counted.events, ["parcel-checking-shown", "parcel-checking-no-news"])
    }

    func testACheckThatReachedOnlyLastSyncedAtIsACarrierThatDidNotAnswerUntilALaterCheckHearsIt() {
        _ = checks.observe([parcel(since)], now: at(0))
        _ = checks.observe([parcel(lastSyncedAt: "2026-12-12T09:00:05Z")], now: at(5_000))
        XCTAssertEqual(state(5_000), .failed)
        XCTAssertEqual(counted.events, ["parcel-checking-shown", "parcel-checking-no-answer"])
        // The same read again leaves it said.
        _ = checks.observe([parcel(lastSyncedAt: "2026-12-12T09:00:05Z")], now: at(7_000))
        XCTAssertEqual(state(7_000), .failed)
        _ = checks.observe([parcel(checkedAt: "2026-12-12T09:30:00Z", lastSyncedAt: "2026-12-12T09:30:00Z")], now: at(1_800_000))
        XCTAssertNil(state(1_800_000))
        XCTAssertEqual(checks.states, [:])
    }

    func testACheckTheServerDroppedMovesNeitherDateAndIsNoNews() {
        _ = checks.observe([parcel(since)], now: at(0))
        _ = checks.observe([parcel()], now: at(2_000))
        XCTAssertNil(state(2_000))
        XCTAssertEqual(counted.events, ["parcel-checking-shown", "parcel-checking-no-news"])
    }

    func testAMarkOlderThanTenMinutesIsAStaleCopyAndShowsNothing() {
        _ = checks.observe([parcel("2026-12-12T08:49:59Z")], now: at(0))
        XCTAssertNil(state(0))
        XCTAssertEqual(counted.events, [])
    }

    func testANewCheckAfterAnUnansweredOneStartsAgain() {
        _ = checks.observe([parcel(since)], now: at(0))
        _ = checks.tick(now: at(45_000))
        XCTAssertEqual(state(45_000), .failed)
        _ = checks.observe([parcel("2026-12-12T09:05:00Z")], now: at(300_000))
        // Read with the old one's mark still on, it shows at once.
        XCTAssertEqual(state(300_000), .checking)
    }

    func testEachCountCarriesWhatStartedTheCheckAsTheReadThatFirstMarkedItSaid() {
        _ = checks.observe([parcel(since, reason: .refresh)], now: at(0))
        // A later read saying otherwise of the same check changes nothing.
        _ = checks.observe([parcel(since, reason: .opened)], now: at(2_000))
        _ = checks.observe([parcel(checkedAt: "2026-12-12T09:00:03Z", lastSyncedAt: "2026-12-12T09:00:03Z")], now: at(3_000))
        XCTAssertEqual(counted.events, ["parcel-checking-shown", "parcel-checking-no-news"])
        XCTAssertEqual(counted.reasons, [.refresh, .refresh])

        // The next check, an opening's, counts its own.
        _ = checks.observe([parcel("2026-12-12T09:01:00Z", reason: .opened)], now: at(60_000))
        _ = checks.tick(now: at(60_300))
        XCTAssertEqual(counted.reasons, [.refresh, .refresh, .opened])
    }

    func testACheckWhoseReadSaidNothingOfWhatStartedItCountsNoReason() {
        _ = checks.observe([parcel(since)], now: at(0))
        _ = checks.tick(now: at(45_000))
        XCTAssertEqual(counted.events, ["parcel-checking-shown", "parcel-checking-no-answer"])
        XCTAssertEqual(counted.reasons, [nil, nil])
    }

    func testTheAgeAParcelSaysIsItsLastAnswersNotAFailedChecks() throws {
        let suite = "parcel-checks-tests-\(UUID().uuidString)"
        let defaults = try XCTUnwrap(UserDefaults(suiteName: suite))
        defer { defaults.removePersistentDomain(forName: suite) }
        let english = Localizer(defaults: defaults, systemUses24HourTime: { true })
        let language = english.language
        defer { english.language = language }
        english.language = .en
        let unanswered = parcel(checkedAt: "2026-12-12T04:00:00Z", lastSyncedAt: "2026-12-12T09:00:05Z")
        XCTAssertEqual(english.lastChecked(unanswered, now: at(10_000)), "Last checked: 5 h ago")
        XCTAssertEqual(english.updated(unanswered, now: at(10_000)), "Updated: 5 h ago")
        // Without the moment of an answer, the last check's; before the first, nothing.
        XCTAssertEqual(english.lastChecked(parcel(checkedAt: nil, lastSyncedAt: "2026-12-12T09:00:05Z"), now: at(10_000)), "Last checked: just now")
        XCTAssertNil(english.lastChecked(parcel(checkedAt: nil, lastSyncedAt: nil)))
    }

    func testForgettingClearsEveryMark() {
        _ = checks.observe([parcel(since)], now: at(0))
        checks.forget()
        XCTAssertNil(state(0))
        XCTAssertEqual(checks.states, [:])
    }

    func testTheSavedListKeepsNoCheck() throws {
        let saved = try JSONEncoder.deliveryTracker.encode([parcel(since, reason: .refresh)].map(\.withoutCheck))
        XCTAssertFalse(String(decoding: saved, as: UTF8.self).contains("checkingSince"))
        XCTAssertFalse(String(decoding: saved, as: UTF8.self).contains("checkingReason"))
        XCTAssertEqual(parcel().withoutCheck, parcel())
    }
}
