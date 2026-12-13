import XCTest
@testable import PeekDeliveryTracker

/// The marks a check an opening brought forward leaves on its parcel, as the web's parcelCheck.ts sets them.
@MainActor
final class ParcelChecksTests: XCTestCase {
    private let id = UUID(uuidString: "00000000-0000-4000-8000-000000000678")!
    private let start = DateParser.date("2026-12-12T09:00:00Z")!
    private let since = "2026-12-12T09:00:00Z"
    private let counted = Counted()
    private lazy var checks = ParcelChecks { [counted = self.counted] in counted.events.append($0) }

    private final class Counted { var events: [String] = [] }

    private func parcel(
        _ checkingSince: String? = nil,
        checkedAt: String? = "2026-12-12T07:00:00Z",
        lastSyncedAt: String? = "2026-12-12T07:00:00Z",
        newsAt: String? = "2026-12-11T18:00:00Z"
    ) -> Parcel {
        Parcel(id: id, trackingNumber: "TESTPARCEL678", label: "Synthetic parcel", carrier: .dhl, createdAt: "2026-12-01T08:00:00Z",
               lastSyncedAt: lastSyncedAt, checkedAt: checkedAt, checkingSince: checkingSince, syncStatus: .ok,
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

    func testForgettingClearsEveryMark() {
        _ = checks.observe([parcel(since)], now: at(0))
        checks.forget()
        XCTAssertNil(state(0))
        XCTAssertEqual(checks.states, [:])
    }

    func testTheSavedListKeepsNoCheck() throws {
        let saved = try JSONEncoder.deliveryTracker.encode([parcel(since)].map(\.withoutCheck))
        XCTAssertFalse(String(decoding: saved, as: UTF8.self).contains("checkingSince"))
        XCTAssertEqual(parcel().withoutCheck, parcel())
    }
}
