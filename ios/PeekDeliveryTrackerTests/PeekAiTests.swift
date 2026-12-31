import SwiftUI
import UIKit
import XCTest
@testable import PeekDeliveryTracker

/// Peek AI's rules and words, as the web's tests (src/lib/peekAi.test.ts) have them.
@MainActor
final class PeekAiTests: XCTestCase {
    /// Tuesday 24 November 2026, 15:30 on this device's clock.
    private let now = PeekAiTests.local(2026, 11, 24, 15, 30)
    /// 15:30 on the clock `byTime` went out on (+01:00), which its hours are on, whatever this device's zone.
    private let afternoonOut = DateParser.date("2026-11-24T15:30:00+01:00")!
    private var suite = ""
    private var defaults: UserDefaults!
    private var english: Localizer!
    private var originalLanguage: AppLanguage = .en

    private static func local(_ year: Int, _ month: Int, _ day: Int, _ hour: Int = 0, _ minute: Int = 0) -> Date {
        Calendar.current.date(from: DateComponents(year: year, month: month, day: day, hour: hour, minute: minute))!
    }

    private func at(_ year: Int, _ month: Int, _ day: Int, _ hour: Int = 0, _ minute: Int = 0) -> Date {
        Self.local(year, month, day, hour, minute)
    }

    override func setUp() async throws {
        suite = "peek-ai-tests-\(UUID().uuidString)"
        defaults = UserDefaults(suiteName: suite)
        english = Localizer(defaults: defaults, systemUses24HourTime: { true })
        originalLanguage = english.language
        english.language = .en
    }

    override func tearDown() async throws {
        english.language = originalLanguage
        defaults.removePersistentDomain(forName: suite)
    }

    private let notToday = PeekAi(says: .notToday, why: .noOutForDelivery, sure: 0.82, carrierDay: "2026-11-24")
    private let byTime = PeekAi(
        says: .byTime, why: .outForDelivery, sure: 0.86, time: "16:00", outSince: "2026-11-24T08:12:00+01:00",
        hours: zip(["08:00", "09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00"],
                   [0.02, 0.05, 0.12, 0.2, 0.22, 0.16, 0.1, 0.06, 0.04, 0.03]).map { PeekAiHour(time: $0, share: $1) }
    )
    private var noDate: PeekAi {
        PeekAi(
            says: .byDay, why: .noDate, sure: 0.81, day: "2026-11-26",
            last: PeekAiStep(kind: .depot, at: DateParser.isoString(now.addingTimeInterval(-2 * 86_400 - 3_600))),
            days: [("2026-11-24", 0.05), ("2026-11-25", 0.34), ("2026-11-26", 0.41), ("2026-11-27", 0.12)].map { PeekAiDay(day: $0, p: $1) }
        )
    }
    private let sooner = PeekAi(says: .sooner, why: .ahead, sure: 0.71, day: "2026-11-25", carrierDay: "2026-11-27")

    private func with(_ ai: PeekAi, _ change: (inout PeekAi) -> Void) -> PeekAi {
        var copy = ai
        change(&copy)
        return copy
    }

    // MARK: On this device's clock

    func testItSaysNotTodayOnlyOnTheCarriersDayOrTheDayTheParcelWentOut() {
        XCTAssertEqual(notToday.current(at: now), notToday)
        XCTAssertNil(notToday.current(at: at(2026, 11, 25, 9)))
        let late = PeekAi(says: .notToday, why: .lateOut, sure: 0.9, outSince: "2026-11-24T08:12:00+01:00")
        XCTAssertEqual(late.current(at: now), late)
        XCTAssertNil(late.current(at: at(2026, 11, 25, 0, 5)))
    }

    func testItNamesAnHourUntilItComesOnTheDayTheParcelWentOut() {
        XCTAssertEqual(byTime.current(at: now), byTime)
        XCTAssertNil(byTime.current(at: at(2026, 11, 24, 16, 0)))
        XCTAssertNil(byTime.current(at: at(2026, 11, 25, 9)))
    }

    func testItHoldsADayUntilItHasPassedAndSoonerUntilTheCarriersOwnDay() {
        XCTAssertEqual(noDate.current(at: at(2026, 11, 26, 23, 59)), noDate)
        XCTAssertNil(noDate.current(at: at(2026, 11, 27, 0, 1)))
        // Earlier than the carrier's date holds until that date comes.
        XCTAssertEqual(sooner.current(at: at(2026, 11, 26, 23, 59)), sooner)
        XCTAssertNil(sooner.current(at: at(2026, 11, 27, 0, 1)))
    }

    /// A widget, unseen, drops the words when they stop holding: at the hour named, the midnight after the day, or the
    /// carrier's own day for "maybe sooner".
    func testItKnowsWhenItStopsHolding() {
        XCTAssertEqual(byTime.end(after: now), at(2026, 11, 24, 16))
        XCTAssertEqual(notToday.end(after: now), at(2026, 11, 25))
        XCTAssertEqual(noDate.end(after: now), at(2026, 11, 27))
        XCTAssertEqual(sooner.end(after: now), at(2026, 11, 27))
        XCTAssertNil(with(noDate) { $0.says = .thisWeek; $0.day = nil }.end(after: now))
    }

    /// The moment the server gives (`ends_at`) ends it, whatever this device's zone: "by 16:00" in Zurich ends at 15:00
    /// UTC on a device set to Tokyo too, where the day has already moved on.
    func testItEndsAtTheMomentTheServerGivesWhateverThisDevicesZone() throws {
        let home = NSTimeZone.default
        NSTimeZone.default = try XCTUnwrap(TimeZone(identifier: "Asia/Tokyo"))
        defer { NSTimeZone.default = home }
        func utc(_ value: String) -> Date { ISO8601DateFormatter().date(from: value)! }

        let hour = with(byTime) { $0.endsAt = "2026-11-24T16:00:00+01:00" }
        XCTAssertNil(byTime.current(at: utc("2026-11-24T14:59:00Z")), "On this device's days alone, 23:59 in Tokyo is past 16:00")
        XCTAssertEqual(hour.current(at: utc("2026-11-24T14:59:00Z")), hour)
        XCTAssertNil(hour.current(at: utc("2026-11-24T15:00:00Z")))
        XCTAssertEqual(hour.end(after: utc("2026-11-24T10:00:00Z")), utc("2026-11-24T15:00:00Z"))

        // 07:59 on the 25th in Tokyo, still the 24th in Zurich.
        let day = with(notToday) { $0.endsAt = "2026-11-25T00:00:00+01:00" }
        XCTAssertNil(notToday.current(at: utc("2026-11-24T22:59:00Z")))
        XCTAssertEqual(day.current(at: utc("2026-11-24T22:59:00Z")), day)
        XCTAssertNil(day.current(at: utc("2026-11-24T23:00:00Z")))

        // A list left open draws its card again at Tokyo's midnight, and at the moment it ends.
        var parcel = Parcel(id: UUID(), trackingNumber: "TEST0000000006", label: "Test parcel", carrier: .unknown,
                            createdAt: "2026-11-20T08:00:00Z", syncStatus: .ok, notificationsMuted: false)
        parcel.trackingEvents = [event(parcel, .inTransit)]
        parcel.peekAi = day
        let noon = utc("2026-11-24T12:00:00Z")
        XCTAssertEqual(parcel.peekAiChanges(after: noon), [utc("2026-11-24T15:00:00Z"), utc("2026-11-24T23:00:00Z")])

        // A widget drops the words then.
        let widget = try XCTUnwrap(ParcelStore.widgetDeliveries(of: [parcel], localizer: english, peekAi: true, now: noon).first)
        XCTAssertEqual(widget.peekAi, "not today")
        XCTAssertEqual(widget.peekAiUntil, utc("2026-11-24T23:00:00Z"))
        XCTAssertEqual(widget.worded(at: utc("2026-11-24T22:59:00Z")).peekAi, "not today")
        XCTAssertNil(widget.worded(at: utc("2026-11-24T23:00:00Z")).peekAi)
    }

    /// The server writes its days on the Gregorian calendar; a device that shows the Buddhist or Japanese one reads them on
    /// the same days.
    func testItReadsTheServersDaysOnTheGregorianCalendarWhateverThisDeviceShows() throws {
        XCTAssertEqual(PeekAi.calendar.identifier, .gregorian)
        XCTAssertEqual(PeekAi.calendar.timeZone, Calendar.current.timeZone)
        for identifier in [Calendar.Identifier.buddhist, .japanese] {
            var other = Calendar(identifier: identifier)
            other.timeZone = Calendar.current.timeZone
            let parts = other.dateComponents([.era, .year, .month, .day, .hour, .minute], from: now)
            XCTAssertNotEqual(parts.year, 2026, "\(identifier) counts its own years")
            let moment = try XCTUnwrap(other.date(from: parts))
            XCTAssertEqual(PeekAi.day(of: moment), "2026-11-24")
            XCTAssertEqual(PeekAi.date(of: "2026-11-24"), other.startOfDay(for: moment))
        }
    }

    /// A list left open draws a card again where its words can change: at the hour named, and at each midnight until the
    /// day's estimate ends.
    func testACardIsDrawnAgainWhereItsWordsCanChange() {
        var parcel = Parcel(id: UUID(), trackingNumber: "TEST0000000004", label: "Test parcel", carrier: .unknown,
                            createdAt: "2026-11-20T08:00:00Z", syncStatus: .ok, notificationsMuted: false)
        parcel.trackingEvents = [event(parcel, .outForDelivery)]
        XCTAssertEqual(parcel.peekAiChanges(after: now), [], "None while it says nothing")
        parcel.peekAi = byTime
        XCTAssertEqual(parcel.peekAiChanges(after: now), [at(2026, 11, 24, 16)])
        parcel.trackingEvents = [event(parcel, .inTransit)]
        parcel.peekAi = noDate
        XCTAssertEqual(parcel.peekAiChanges(after: now), [at(2026, 11, 25), at(2026, 11, 26), at(2026, 11, 27)])
        parcel.peekAi = with(noDate) { $0.says = .thisWeek; $0.day = nil }
        XCTAssertEqual(parcel.peekAiChanges(after: now), (25...30).map { at(2026, 11, $0) } + [at(2026, 12, 1)])
    }

    func testAParcelShowsItOnlyOnItsWayToTheDoor() {
        var parcel = Parcel(id: UUID(), trackingNumber: "TEST0000000001", label: "Test parcel", carrier: .unknown,
                            createdAt: "2026-11-20T08:00:00Z", syncStatus: .ok, notificationsMuted: false)
        parcel.peekAi = noDate
        parcel.trackingEvents = [event(parcel, .inTransit)]
        XCTAssertEqual(parcel.shownPeekAi(at: now), noDate)
        parcel.trackingEvents.append(event(parcel, .delivered))
        XCTAssertNil(parcel.shownPeekAi(at: now), "A copy kept from before the scan that delivered it says none")
        parcel.trackingEvents.removeLast()
        parcel.archivedAt = "2026-11-24T10:00:00Z"
        XCTAssertNil(parcel.shownPeekAi(at: now))
    }

    private func event(_ parcel: Parcel, _ stage: TrackingStage) -> TrackingEvent {
        TrackingEvent(id: UUID(), packageID: parcel.id, stage: stage, description: "", occurredAt: DateParser.isoString(now.addingTimeInterval(-3_600)))
    }

    // MARK: Its words

    func testItCommentsOnTheCarriersTodayOnACardAndSaysNotTodayWhereItStandsAlone() {
        XCTAssertEqual(english.peekAiCardWords(notToday, estimate: "2026-11-24", now: now), "unlikely")
        XCTAssertEqual(english.peekAiCardWords(notToday, estimate: nil, now: now), "not today")
        XCTAssertEqual(english.peekAiCardWords(notToday, estimate: "2026-11-25", now: now), "not today")
        XCTAssertEqual(english.peekAiCardWords(byTime, estimate: nil, now: now), "by 16:00")
        XCTAssertEqual(english.peekAiCardWords(noDate, estimate: nil, now: now), "by Thu 26 Nov")
        XCTAssertEqual(english.peekAiCardWords(with(noDate) { $0.says = .thisWeek }, estimate: nil, now: now), "this week")
        XCTAssertEqual(english.peekAiCardWords(sooner, estimate: "2026-11-27", now: now), "maybe sooner")

        let twelve = Localizer(defaults: defaults, systemUses24HourTime: { false })
        let words = twelve.peekAiCardWords(byTime, estimate: nil, now: now)
        XCTAssertNotNil(words.range(of: #"^by 4:00\sPM$"#, options: .regularExpression), words)
    }

    func testItSaysOnThePageWhatItExpectsFromTomorrowOrANamedDay() {
        XCTAssertEqual(english.peekAiClaim(notToday, now: now), "today is unlikely")
        XCTAssertEqual(english.peekAiHeading(notToday, now: now), "Today is unlikely")
        XCTAssertEqual(english.peekAiClaim(byTime, now: now), "likely by 16:00")
        XCTAssertEqual(english.peekAiClaim(sooner, now: now), "maybe sooner, from tomorrow")
        XCTAssertEqual(english.peekAiClaim(with(sooner) { $0.day = "2026-11-26" }, now: now), "maybe sooner, from Thu 26 Nov")
        // Kept past its first day, it names none.
        XCTAssertEqual(english.peekAiClaim(with(sooner) { $0.day = "2026-11-23" }, now: now), "maybe sooner")
        XCTAssertEqual(english.peekAiClaim(with(noDate) { $0.says = .byEndOfNextWeek }, now: now), "likely by the end of next week")
    }

    func testItNamesTheCarriersWordUnderItsHeadingAndSaysWhy() {
        XCTAssertEqual(english.peekAiCarrierWord(notToday, carrier: "DPD", estimate: "Today", now: now), "DPD says today")
        XCTAssertEqual(english.peekAiCarrierWord(sooner, carrier: "DPD", estimate: "Fri 27 Nov", now: now), "DPD says Fri 27 Nov")
        XCTAssertEqual(english.peekAiCarrierWord(noDate, carrier: "UPS", estimate: nil, now: now), "UPS gives no date")
        // Still out late: the carrier set out to deliver it today.
        let late = PeekAi(says: .notToday, why: .lateOut, sure: 0.9, outSince: "2026-11-24T08:12:00+01:00")
        XCTAssertEqual(english.peekAiCarrierWord(late, carrier: "DPD", estimate: nil, now: now), "DPD says today")
        XCTAssertEqual(english.peekAiWhy(notToday, carrier: "DPD", now: now), "DPD says today, but it hasn’t gone out for delivery.")
        XCTAssertEqual(english.peekAiWhy(byTime, carrier: "FedEx", now: now), "Out for delivery since 08:12. FedEx names no hour.")
        XCTAssertEqual(english.peekAiWhy(noDate, carrier: "UPS", now: now), "UPS gives no date. It reached the delivery depot 2 days ago.")
        func scanned(hoursAgo: Double) -> PeekAi {
            with(noDate) { $0.last = PeekAiStep(kind: .scan, at: DateParser.isoString(now.addingTimeInterval(-hoursAgo * 3_600))) }
        }
        XCTAssertEqual(english.peekAiWhy(scanned(hoursAgo: 5), carrier: "UPS", now: now), "UPS gives no date. Its last scan was 5 hours ago.")
        XCTAssertEqual(english.peekAiWhy(scanned(hoursAgo: 25.0 / 60), carrier: "UPS", now: now), "UPS gives no date. Its last scan was 25 minutes ago.")
        // A day or more: by the calendar, then in weeks.
        XCTAssertEqual(english.peekAiWhy(scanned(hoursAgo: 24), carrier: "UPS", now: now), "UPS gives no date. Its last scan was yesterday.")
        XCTAssertEqual(english.peekAiWhy(scanned(hoursAgo: 24 * 20), carrier: "UPS", now: now), "UPS gives no date. Its last scan was 2 weeks ago.")
    }

    /// The sheet says what it goes by: the parcels Peek has followed, the carrier's usual hour before this one's.
    func testItSaysInItsSheetWhatItGoesBy() {
        XCTAssertEqual(english.peekAiReason(notToday, carrier: "DPD", now: now),
                       "It hasn’t gone out for delivery yet. Most parcels Peek has followed that weren’t out by this hour didn’t arrive that day.")
        XCTAssertEqual(english.peekAiReason(byTime, carrier: "FedEx", now: now),
                       "Most FedEx parcels Peek has followed arrived by 16:00 on the day they went out for delivery. This one went out at 08:12.")
        XCTAssertEqual(english.peekAiReason(PeekAi(says: .notToday, why: .lateOut, sure: 0.88), carrier: "DPD", now: now),
                       "It’s still out for delivery this late. Most parcels Peek has followed that were still out at this hour didn’t arrive that day.")
        XCTAssertEqual(english.peekAiReason(with(noDate) { $0.why = .missedDate; $0.says = .todayOrTomorrow }, carrier: "DPD", now: now),
                       "It was scanned in the last 24 hours. Most parcels Peek has followed that kept moving after missing their date arrived within a day or two.")
        XCTAssertEqual(english.peekAiReason(sooner, carrier: "DPD", now: now),
                       "Most parcels Peek has followed with scans like this one’s came before the date their carrier gave.")
        XCTAssertEqual(english.peekAiReason(noDate, carrier: "UPS", now: now),
                       "Peek AI goes by how long parcels Peek has followed with scans like this one’s took. It reached the delivery depot 2 days ago.")
        english.language = .zh
        let reason = english.peekAiReason(noDate, carrier: "UPS", now: now)
        XCTAssertTrue(reason.hasPrefix(english.text("peekAi.reason.noDate")), reason)
        XCTAssertFalse(reason.contains("。 "), reason)
    }

    /// When the server says about how many parcels it stands on, the sheet says it in words, never as a number.
    func testItSaysAboutHowManyParcelsItStandsOnWhenTheServerSays() {
        XCTAssertEqual(english.peekAiReason(with(notToday) { $0.parcelsAbout = .dozens }, carrier: "DPD", now: now),
                       "It hasn’t gone out for delivery yet. Of dozens of parcels Peek has followed that weren’t out for delivery by this hour on the day their carrier gave, most didn’t arrive that day.")
        let twelve = Localizer(defaults: defaults, systemUses24HourTime: { false })
        XCTAssertEqual(twelve.peekAiReason(with(byTime) { $0.parcelsAbout = .dozens; $0.startBefore = "10:00" }, carrier: "FedEx", now: now),
                       "Of dozens of FedEx parcels Peek has followed that went out for delivery before 10:00 AM, most arrived by 4:00 PM that day. This one went out at 8:12 AM.")
        // Without the round's start, the hour is said as before.
        XCTAssertEqual(english.peekAiReason(with(byTime) { $0.parcelsAbout = .hundreds }, carrier: "FedEx", now: now),
                       "Most FedEx parcels Peek has followed arrived by 16:00 on the day they went out for delivery. This one went out at 08:12.")
        XCTAssertEqual(english.peekAiReason(PeekAi(says: .notToday, why: .lateOut, sure: 0.87, parcelsAbout: .hundreds), carrier: "DPD", now: now),
                       "It’s still out for delivery this late. Of hundreds of parcels Peek has followed that were still out at this hour, most didn’t arrive that day.")
        XCTAssertEqual(english.peekAiReason(with(sooner) { $0.parcelsAbout = .thousands }, carrier: "DPD", now: now),
                       "Peek AI learned from thousands of parcels Peek has followed. Most with scans like this one’s came before the date their carrier gave.")
        XCTAssertEqual(english.peekAiReason(with(noDate) { $0.parcelsAbout = .thousands }, carrier: "UPS", now: now),
                       "Peek AI learned from thousands of parcels Peek has followed, and goes by how long those with scans like this one’s took. It reached the delivery depot 2 days ago.")
        // A missed date names none.
        XCTAssertEqual(english.peekAiReason(with(noDate) { $0.why = .missedDate; $0.says = .todayOrTomorrow; $0.parcelsAbout = .dozens }, carrier: "DPD", now: now),
                       english.text("peekAi.reason.missedDate"))
        // Without a word for how many, the Why names none.
        XCTAssertEqual(english.peekAiReason(sooner, carrier: "DPD", now: now), english.text("peekAi.reason.ahead"))

        english.language = .ru
        let thousands = english.peekAiReason(with(sooner) { $0.parcelsAbout = .thousands }, carrier: "DPD", now: now)
        XCTAssertTrue(thousands.hasPrefix("Peek AI обучен на тысячах посылок,"), thousands)
        let hundreds = english.peekAiReason(with(notToday) { $0.parcelsAbout = .hundreds }, carrier: "DPD", now: now)
        XCTAssertTrue(hundreds.contains("Из сотен посылок,"), hundreds)
    }

    func testItCountsHowOftenItWasRightRoundedDown() {
        XCTAssertEqual(english.peekAiRecord(notToday), "Right 8 times in 10 at this hour.")
        XCTAssertEqual(english.peekAiRecord(noDate), "Right 8 times in 10 on parcels like this one.")
        XCTAssertEqual(english.peekAiRecord(with(noDate) { $0.sure = 0.95 }), "Right 9 times in 10 on parcels like this one.")
    }

    // MARK: Its doubt on the carrier's date

    /// The carrier gave a day while the parcel has only its label: such parcels came after it 62 times in 100.
    private let label = PeekAi(says: .later, why: .label, sure: 0.62, carrierDay: "2026-11-25")
    /// The carrier's day is the next delivery day, and parcels with scans like this one's often came after theirs.
    private let behind = PeekAi(
        says: .later, why: .behind, sure: 0.58, carrierDay: "2026-11-25",
        days: [("2026-11-25", 0.42), ("2026-11-26", 0.35), ("2026-11-27", 0.15)].map { PeekAiDay(day: $0, p: $1) }
    )

    /// A label's parcel, the carrier's day tomorrow, and Peek AI's doubt on it.
    private func doubted(_ ai: PeekAi? = nil) -> Parcel {
        var parcel = Parcel(id: UUID(), trackingNumber: "TEST0000000013", label: "Winter boots", carrier: .ups,
                            createdAt: "2026-11-20T08:00:00Z", syncStatus: .ok, notificationsMuted: false)
        parcel.trackingEvents = [event(parcel, .registered)]
        parcel.expectedDelivery = "2026-11-25"
        parcel.peekAi = ai ?? label
        return parcel
    }

    /// As every call it holds until the moment the server gives; a copy without one, until the carrier's day has passed.
    func testADoubtHoldsUntilTheCarriersDayHasPassed() {
        XCTAssertEqual(label.current(at: now), label)
        XCTAssertEqual(label.current(at: at(2026, 11, 25, 23, 59)), label)
        XCTAssertNil(label.current(at: at(2026, 11, 26, 0, 1)))
        XCTAssertNil(with(label) { $0.carrierDay = nil }.current(at: now), "No day to doubt")
        XCTAssertEqual(label.end(after: now), at(2026, 11, 26))
        let ends = with(label) { $0.endsAt = DateParser.isoString(at(2026, 11, 25, 18)) }
        XCTAssertEqual(ends.current(at: at(2026, 11, 25, 17, 59)), ends)
        XCTAssertNil(ends.current(at: at(2026, 11, 25, 18)))
    }

    /// On a card it is no words after Peek AI's name but a "?" after the carrier's date, which VoiceOver reads as
    /// "Peek AI: maybe after that day", where Settings shows Peek AI and the parcel is on its way with a date of the carrier's.
    func testADoubtIsAMarkAfterTheCarriersDateOnACardNotAPhrase() {
        var parcel = doubted()
        XCTAssertNil(english.parcelPeekAiWords(parcel, shown: true, now: now))
        XCTAssertFalse(english.parcelPeekAiLikelyShown(parcel, shown: true, now: now))
        XCTAssertTrue(english.parcelPeekAiDoubts(parcel, shown: true, now: now))
        XCTAssertEqual(english.peekAiDoubtSaid, "Peek AI: maybe after that day")
        XCTAssertEqual(english.parcelExpectedDay(parcel, now: now), "expected tomorrow")
        XCTAssertFalse(english.parcelPeekAiDoubts(parcel, shown: false, now: now))
        XCTAssertFalse(english.parcelPeekAiDoubts(parcel, shown: true, now: at(2026, 11, 26, 9)))
        parcel.trackingEvents.append(event(parcel, .delivered))
        XCTAssertFalse(english.parcelPeekAiDoubts(parcel, shown: true, now: now), "Not once the parcel has arrived")
        parcel = doubted()
        parcel.archivedAt = "2026-11-24T10:00:00Z"
        XCTAssertFalse(english.parcelPeekAiDoubts(parcel, shown: true, now: now))
        parcel = doubted()
        parcel.expectedDelivery = nil
        XCTAssertFalse(english.parcelPeekAiDoubts(parcel, shown: true, now: now), "Where no carrier's date shows, nothing")
        XCTAssertEqual(english.peekAiCardWords(label, estimate: "2026-11-25", now: now), "maybe after that day")
    }

    /// The page's card says "maybe after that day" and, as its why, how often such a date was missed.
    func testADoubtSaysOnThePageHowOftenSuchADateWasMissed() {
        XCTAssertEqual(english.peekAiClaim(label, now: now), "maybe after that day")
        XCTAssertEqual(english.peekAiHeading(label, now: now), "Maybe after that day")
        XCTAssertEqual(english.peekAiWhy(label, carrier: "UPS", now: now),
                       "UPS hasn’t scanned the parcel yet. At this stage, parcels arrived after the carrier’s date 6 times in 10.")
        XCTAssertEqual(english.peekAiWhy(behind, carrier: "DPD", now: now),
                       "DPD says Wed 25 Nov. Parcels with scans like this one’s arrived after the carrier’s date 5 times in 10.")
    }

    /// The sheet: the carrier's date in the page's words (the day doubted on a copy without one), why, and how often
    /// such parcels came after it, never how often Peek AI was right.
    func testADoubtsSheetSaysWhatTheCarrierSaysWhyAndHowSure() throws {
        XCTAssertEqual(english.peekAiCarrierWord(label, carrier: "UPS", estimate: "tomorrow", now: now), "UPS says tomorrow")
        XCTAssertEqual(english.peekAiCarrierWord(label, carrier: "UPS", estimate: nil, now: now), "UPS says Wed 25 Nov")
        XCTAssertEqual(english.peekAiReason(label, carrier: "UPS", now: now),
                       "UPS gave this date before scanning the parcel. Parcels Peek has followed that were given a date this early on often arrived after it.")
        XCTAssertEqual(english.peekAiReason(with(label) { $0.parcelsAbout = .dozens }, carrier: "UPS", now: now),
                       "UPS gave this date before scanning the parcel. Of dozens of parcels Peek has followed that were given a date this early on, many arrived after it.")
        XCTAssertEqual(english.peekAiReason(behind, carrier: "DPD", now: now), english.text("peekAi.reason.behind"))
        XCTAssertEqual(english.peekAiReason(with(behind) { $0.parcelsAbout = .thousands }, carrier: "DPD", now: now),
                       "The carrier’s date is the next delivery day. Of thousands of parcels Peek has followed that had scans like this one’s so close to their date, many arrived after it.")
        XCTAssertEqual(english.peekAiRecord(label), "Parcels like this one arrived after the carrier’s date 6 times in 10.")
        XCTAssertEqual(english.peekAiRecord(behind), "Parcels like this one arrived after the carrier’s date 5 times in 10.")
        XCTAssertNil(english.peekAiStrip(label, now: now))
        let strip = try XCTUnwrap(english.peekAiStrip(behind, now: now))
        XCTAssertEqual(strip.cells.map(\.carrier), [true, false, false])
    }

    /// A widget has no room for the mark: its day takes a "?" ("expected tomorrow?") in place of a Peek AI line, while
    /// Settings shows Peek AI and the doubt holds.
    func testAWidgetWritesADoubtedDayWithAQuestionMark() throws {
        let parcel = doubted()
        let shown = try XCTUnwrap(ParcelStore.widgetDeliveries(of: [parcel], localizer: english, peekAi: true, now: now).first)
        XCTAssertEqual(shown.listLine.day, "expected tomorrow?")
        XCTAssertNil(shown.peekAi)
        XCTAssertNil(shown.peekAiAlone)
        XCTAssertEqual(shown.worded(at: at(2026, 11, 25, 9)).listLine.day, "expected today?")
        XCTAssertFalse(shown.worded(at: at(2026, 11, 26, 9)).detail.contains("?"), "Gone once the day has passed")
        let hidden = try XCTUnwrap(ParcelStore.widgetDeliveries(of: [parcel], localizer: english, now: now).first)
        XCTAssertEqual(hidden.listLine.day, "expected tomorrow")
        XCTAssertEqual(english.parcelExpectedDay(parcel, peekAi: true, now: now), "expected tomorrow?")
        var hours = parcel
        hours.carrierData = CarrierData(expectedDeliveryFrom: DateParser.isoString(at(2026, 11, 25, 14)))
        hours.expectedDelivery = DateParser.isoString(at(2026, 11, 25, 16))
        XCTAssertEqual(english.parcelExpectedDayAlone(hours, peekAi: true, now: now), "expected tomorrow?", "Without its hours too")
        english.language = .fr
        XCTAssertEqual(english.parcelExpectedDay(parcel, peekAi: true, now: now), "prévu demain\u{202F}?")
        english.language = .es
        XCTAssertEqual(english.parcelExpectedDay(parcel, peekAi: true, now: now), "¿previsto mañana?")
    }

    /// As src/lib/peekAiDoubtShown.ts: the mark counts as shown once a day for each parcel.
    func testADoubtCountsAsShownOnceADayForEachParcel() throws {
        PeekAiDoubtShown.reset()
        defer { PeekAiDoubtShown.reset() }
        let calendar = Calendar(identifier: .gregorian)
        let first = UUID()
        XCTAssertEqual(PeekAiDoubtShown.action, "peek-ai-doubt-shown")
        XCTAssertTrue(try XCTUnwrap(AnalyticsCatalog.bundled).actions.contains(PeekAiDoubtShown.action))
        XCTAssertTrue(PeekAiDoubtShown.take(first, now: now, calendar: calendar))
        XCTAssertFalse(PeekAiDoubtShown.take(first, now: now.addingTimeInterval(3_600), calendar: calendar))
        XCTAssertTrue(PeekAiDoubtShown.take(UUID(), now: now, calendar: calendar))
        XCTAssertTrue(PeekAiDoubtShown.take(first, now: now.addingTimeInterval(86_400), calendar: calendar))
    }

    /// The cards and the page's parts as drawn: the date followed by the "?" in Peek AI's pill, no phrase.
    func testADoubtsMarkIsDrawnAfterTheDate() throws {
        func render(_ view: some View, name: String, width: CGFloat = 390) throws -> CGImage {
            let renderer = ImageRenderer(content: view.frame(width: width).environmentObject(english))
            renderer.scale = 2
            let image = try XCTUnwrap(renderer.cgImage)
            let attachment = XCTAttachment(image: UIImage(cgImage: image))
            attachment.name = name
            attachment.lifetime = .keepAlways
            add(attachment)
            return image
        }
        func pixels(_ image: CGImage) -> Data? { image.dataProvider?.data as Data? }
        // The cards draw at this moment: the carrier's day is tomorrow on this device's clock.
        let today = Date()
        let tomorrow = PeekAi.day(of: today.addingTimeInterval(86_400))
        var parcel = doubted(with(label) { $0.carrierDay = tomorrow })
        parcel.expectedDelivery = tomorrow
        parcel.trackingEvents = [TrackingEvent(id: UUID(), packageID: parcel.id, stage: .registered, description: "",
                                               occurredAt: DateParser.isoString(today.addingTimeInterval(-3_600)))]
        var plain = parcel
        plain.peekAi = nil
        for kind in [ParcelListCardPicture.Kind.card, .nextUp] {
            let with = try render(ParcelListCardPicture(parcel: parcel, kind: kind), name: "doubt-\(kind)")
            let without = try render(ParcelListCardPicture(parcel: plain, kind: kind), name: "doubt-\(kind)-plain")
            XCTAssertNotEqual(pixels(with), pixels(without), "\(kind)")
            let off = try render(ParcelListCardPicture(parcel: parcel, kind: kind).environment(\.showsPeekAi, false), name: "doubt-\(kind)-off")
            XCTAssertEqual(pixels(off), pixels(without), "\(kind)")
        }
        let ai = try XCTUnwrap(parcel.peekAi)
        let page = VStack(alignment: .leading, spacing: 12) {
            Text(english.parcelPageDate(parcel, frozen: false)?.text ?? "").font(.caption).peekAiDoubt(english.peekAiDoubtSaid)
            PeekAiCard(parcel: parcel, ai: ai, now: today) { _ in }
        }
        .padding(18)
        _ = try render(page, name: "doubt-page")
    }

    func testItAddsItsLikeliestDayToAClaimThatSaysByWhenAndToACardOnlyAfterAWeekOrSooner() {
        let week = PeekAi(says: .byEndOfNextWeek, why: .noDate, sure: 0.86, day: "2026-12-06", likelyDay: "2026-12-03", likelySure: 0.52)
        XCTAssertEqual(english.peekAiLikely(week, now: now), "most likely Thu 3 Dec")
        XCTAssertEqual(english.peekAiCardWords(week, estimate: nil, now: now), "by end of next week, most likely Thu 3 Dec")
        XCTAssertEqual(english.peekAiClaim(week, now: now), "likely by the end of next week, most likely Thu 3 Dec")
        XCTAssertEqual(english.peekAiHeading(week, now: now), "Likely by the end of next week, most likely Thu 3 Dec")
        XCTAssertEqual(english.peekAiRecord(week, now: now), "Right 8 times in 10 on parcels like this one. Its most likely day is right 5 times in 10.")
        // A likeliest day right as often as the call or more says so alone: the call holds whenever it does.
        XCTAssertEqual(english.peekAiRecord(with(week) { $0.sure = 0.75; $0.likelySure = 0.82 }, now: now), "Its most likely day is right 8 times in 10.")
        XCTAssertEqual(english.peekAiRecord(with(week) { $0.likelySure = 0.8 }, now: now), "Its most likely day is right 8 times in 10.")
        // Today and tomorrow in words.
        XCTAssertEqual(english.peekAiClaim(with(week) { $0.says = .todayOrTomorrow; $0.day = "2026-11-25"; $0.likelyDay = "2026-11-24" }, now: now),
                       "likely today or tomorrow, most likely today")
        XCTAssertEqual(english.peekAiClaim(with(week) { $0.likelyDay = "2026-11-25" }, now: now), "likely by the end of next week, most likely tomorrow")
        // A day names its own as "that day", and a card with a day or two of its own adds none.
        let day = with(noDate) { $0.likelyDay = "2026-11-26"; $0.likelySure = 0.61 }
        XCTAssertEqual(english.peekAiClaim(day, now: now), "likely by Thu 26 Nov, most likely that day")
        XCTAssertEqual(english.peekAiClaim(with(day) { $0.likelyDay = "2026-11-25" }, now: now), "likely by Thu 26 Nov, most likely tomorrow")
        XCTAssertEqual(english.peekAiCardWords(day, estimate: nil, now: now), "by Thu 26 Nov")
        XCTAssertNil(english.peekAiCardLikely(day, now: now))
        XCTAssertEqual(english.peekAiCardWords(with(week) { $0.says = .todayOrTomorrow; $0.likelyDay = "2026-11-24" }, estimate: nil, now: now),
                       "today or tomorrow")
        // Sooner names the likeliest day in place of the first one.
        let soonerLikely = with(sooner) { $0.likelyDay = "2026-11-26"; $0.likelySure = 0.5 }
        XCTAssertEqual(english.peekAiClaim(soonerLikely, now: now), "maybe sooner, most likely Thu 26 Nov")
        XCTAssertEqual(english.peekAiCardWords(soonerLikely, estimate: "2026-11-27", now: now), "maybe sooner, most likely Thu 26 Nov")
        // Once the day has passed on this device, the words are as without it; an hour and "not today" never add one.
        let later = at(2026, 12, 4, 9)
        XCTAssertNil(english.peekAiLikely(week, now: later))
        XCTAssertEqual(english.peekAiCardWords(week, estimate: nil, now: later), "by end of next week")
        XCTAssertEqual(english.peekAiRecord(week, now: later), "Right 8 times in 10 on parcels like this one.")
        XCTAssertNil(english.peekAiLikely(with(byTime) { $0.likelyDay = "2026-11-24" }, now: now))
        XCTAssertNil(english.peekAiLikely(with(notToday) { $0.likelyDay = "2026-11-25" }, now: now))
        // Chinese joins the two with its own comma, and its sentences without a space.
        english.language = .zh
        XCTAssertEqual(english.peekAiCardWords(week, estimate: nil, now: now),
                       english.text("peekAi.card.byEndOfNextWeek") + "，" + (english.peekAiLikely(week, now: now) ?? ""))
        XCTAssertFalse(english.peekAiRecord(week, now: now).contains("。 "))
        english.language = .fr
        XCTAssertEqual(english.peekAiClaim(week, now: now),
                       english.text("peekAi.claim.byEndOfNextWeek") + ", " + (english.peekAiLikely(week, now: now) ?? ""))
    }

    /// The likeliest day is counted as shown once a day for each parcel, where a card adds it.
    func testTheLikeliestDayCountsAsShownOnceADayWhereACardAddsIt() throws {
        PeekAiLikelyShown.reset()
        defer { PeekAiLikelyShown.reset() }
        let parcelID = UUID()
        XCTAssertTrue(PeekAiLikelyShown.take(parcelID, now: now))
        XCTAssertFalse(PeekAiLikelyShown.take(parcelID, now: now.addingTimeInterval(600)))
        XCTAssertTrue(PeekAiLikelyShown.take(parcelID, now: now.addingTimeInterval(86_400)))
        XCTAssertEqual(PeekAiLikelyShown.action, "peek-ai-likely-shown")
        XCTAssertTrue(try XCTUnwrap(AnalyticsCatalog.bundled).actions.contains(PeekAiLikelyShown.action))

        var parcel = Parcel(id: UUID(), trackingNumber: "TEST0000000011", label: "Test parcel", carrier: .unknown,
                            createdAt: "2026-11-20T08:00:00Z", syncStatus: .ok, notificationsMuted: false)
        parcel.trackingEvents = [event(parcel, .inTransit)]
        parcel.peekAi = PeekAi(says: .thisWeek, why: .noDate, sure: 0.84, day: "2026-11-29", likelyDay: "2026-11-26", likelySure: 0.5)
        XCTAssertTrue(english.parcelPeekAiLikelyShown(parcel, shown: true, now: now))
        XCTAssertFalse(english.parcelPeekAiLikelyShown(parcel, shown: false, now: now))
        parcel.peekAi = with(noDate) { $0.likelyDay = "2026-11-25" }
        XCTAssertFalse(english.parcelPeekAiLikelyShown(parcel, shown: true, now: now), "A day of its own adds none on a card")
    }

    func testItWritesTheReadersLanguageWithChineseSentencesJoinedWithoutASpace() {
        english.language = .fr
        let claim = english.peekAiClaim(notToday, now: now)
        XCTAssertEqual(claim, english.text("peekAi.claim.notToday"))
        XCTAssertNotEqual(claim, "today is unlikely")
        english.language = .zh
        let why = english.peekAiWhy(noDate, carrier: "UPS", now: now)
        XCTAssertTrue(why.hasPrefix(english.text("peekAi.why.noDate", ["carrier": "UPS"])), why)
        XCTAssertFalse(why.contains("。 "), why)
    }

    // MARK: The strip in its sheet

    /// Each cell is shaded in four steps against the likeliest still to come, none under 3 in 100 or gone by.
    func testTheStripShadesEachCellInFourStepsAgainstTheLikeliestStillToCome() {
        XCTAssertEqual(peekAiShades([0.02, 0.06, 0.15, 0.25, 0.36, 0.4].map { ($0, false) }), [0, 1, 2, 3, 4, 4])
        // The likeliest hours gone by leave the scale to the ones still to come.
        XCTAssertEqual(peekAiShades([(0.5, true), (0.2, false), (0.1, false)]), [0, 4, 2])
        XCTAssertEqual(peekAiShades([(0.5, true)]), [0])
        XCTAssertEqual(peekAiShades([]), [])
    }

    func testTheStripShowsTheDaysShadedByTheirChanceTheCarriersDayRinged() throws {
        let strip = try XCTUnwrap(english.peekAiStrip(with(noDate) { $0.carrierDay = "2026-11-27" }, now: now))
        XCTAssertEqual(strip.kind, .days)
        XCTAssertEqual(strip.cells.map { "\($0.over) \($0.main)" }, ["Tue 24", "Wed 25", "Thu 26", "Fri 27"])
        XCTAssertEqual(strip.cells.map(\.level), [1, 3, 4, 2])
        XCTAssertEqual(strip.cells.map(\.carrier), [false, false, false, true])
    }

    /// VoiceOver reads the strip as one line, which its shades and ring show: the shaded days or hours still to come,
    /// likeliest first, then the carrier's own.
    func testTheStripIsSpokenLikeliestFirstThenTheCarriers() throws {
        let days = try XCTUnwrap(english.peekAiStrip(with(noDate) { $0.carrierDay = "2026-11-27" }, now: now))
        XCTAssertEqual(english.peekAiStripSpoken(days, carrier: "DPD"), "Days, likeliest first: Thu 26, Wed 25, Fri 27, Tue 24. DPD’s date: Fri 27")
        let hours = try XCTUnwrap(english.peekAiStrip(byTime, now: afternoonOut))
        XCTAssertEqual(english.peekAiStripSpoken(hours, carrier: "FedEx"), "Hours, likeliest first: 14:00, 16:00")

        english.language = .zh
        let chinese = try XCTUnwrap(english.peekAiStrip(with(noDate) { $0.carrierDay = "2026-11-27" }, now: now))
        let spoken = english.peekAiStripSpoken(chinese, carrier: "DPD")
        XCTAssertTrue(spoken.hasPrefix(english.text("peekAi.sheet.daysByChance") + "："), spoken)
        XCTAssertTrue(spoken.contains("。" + english.text("peekAi.sheet.carrierDate", ["carrier": "DPD"]) + "："), spoken)
        XCTAssertFalse(spoken.contains(": ") || spoken.contains(". "), spoken)
    }

    func testTheStripShowsTheHoursOutForDeliveryTwoToACellThePastOnesFadedAndUnshaded() throws {
        let strip = try XCTUnwrap(english.peekAiStrip(byTime, now: afternoonOut))
        XCTAssertEqual(strip.kind, .hours)
        XCTAssertEqual(strip.cells.map(\.main), ["08:00", "10:00", "12:00", "14:00", "16:00"])
        XCTAssertEqual(strip.cells.map(\.level), [0, 0, 0, 4, 2])
        XCTAssertEqual(strip.cells.map(\.past), [true, true, true, false, false])
        // In the morning the midday hours are the likeliest; cells as likely as each other keep their order in time.
        let morning = try XCTUnwrap(english.peekAiStrip(byTime, now: DateParser.date("2026-11-24T09:30:00+01:00")!))
        XCTAssertEqual(morning.cells.map(\.level), [1, 3, 4, 2, 1])
        XCTAssertEqual(english.peekAiStripSpoken(morning, carrier: "DPD"), "Hours, likeliest first: 12:00, 10:00, 14:00, 08:00, 16:00")
        XCTAssertNil(english.peekAiStrip(notToday, now: now))
    }

    func testA12HourTimeIsWrittenOverTwoLinesItsDayPeriodWhole() {
        XCTAssertEqual(peekAiStackedClock("10:00 AM"), "10:00\nAM")
        XCTAssertEqual(peekAiStackedClock("12:00\u{202F}PM"), "12:00\nPM")
        XCTAssertEqual(peekAiStackedClock("10:00 a. m."), "10:00\na.\u{00A0}m.")
        XCTAssertEqual(peekAiStackedClock("上午10:00"), "上午\n10:00")
        // A 24-hour time and a day of the month keep to their one line.
        XCTAssertNil(peekAiStackedClock("10:00"))
        XCTAssertNil(peekAiStackedClock("27"))
    }

    /// "10:00 AM" in bold at xxLarge: shrunk on one line where 70 % of it fits, over two lines where even that has no
    /// room, never cut.
    func testAnHourWithNoRoomOnOneLineEvenShrunkStandsOverItsDayPeriod() {
        func height(_ width: CGFloat) -> CGFloat {
            let cell = PeekAiCellMain(words: "10:00 AM").font(.footnote.weight(.bold)).lineLimit(1).minimumScaleFactor(0.7)
                .dynamicTypeSize(.xxLarge)
            return UIHostingController(rootView: cell).sizeThatFits(in: CGSize(width: width, height: 1_000)).height
        }
        let whole = height(300)
        XCTAssertLessThan(height(62), whole * 1.2)
        XCTAssertGreaterThan(height(40), whole * 1.6)
    }

    /// The hours are the parcel's wall clock: out in Tokyo at 14:30 there, the morning hours have gone by and 14:00 and
    /// 16:00 are still to come, whatever this device's zone.
    func testTheStripTellsTheHoursGoneByOnTheParcelsClock() throws {
        let tokyo = with(byTime) { $0.outSince = "2026-11-24T08:12:00+09:00" }
        let strip = try XCTUnwrap(english.peekAiStrip(tokyo, now: DateParser.date("2026-11-24T14:30:00+09:00")!))
        XCTAssertEqual(strip.cells.map(\.past), [true, true, true, false, false])
        XCTAssertEqual(strip.cells.map(\.level), [0, 0, 0, 4, 2])
        XCTAssertEqual(english.peekAiStripSpoken(strip, carrier: "DPD"), "Hours, likeliest first: 14:00, 16:00")
    }

    /// A copy kept past midnight fades the days gone by and names none of them.
    func testTheStripFadesTheDaysGoneByOfACopyKeptPastMidnight() throws {
        let kept = with(sooner) {
            $0.days = [("2026-11-24", 0.4), ("2026-11-25", 0.3), ("2026-11-26", 0.2), ("2026-11-27", 0.1)].map { PeekAiDay(day: $0, p: $1) }
        }
        let strip = try XCTUnwrap(english.peekAiStrip(kept, now: at(2026, 11, 25, 9)))
        XCTAssertEqual(strip.cells.map(\.past), [true, false, false, false])
        XCTAssertEqual(strip.cells.map(\.level), [0, 4, 3, 2])
        XCTAssertEqual(english.peekAiStripSpoken(strip, carrier: "DPD"), "Days, likeliest first: Wed 25, Thu 26, Fri 27. DPD’s date: Fri 27")
    }

    // MARK: Cards and the widgets

    /// A card shows the words only where Settings shows Peek AI, and never beside the day a parcel's journey ended.
    func testACardShowsTheWordsWhereSettingsShowsThem() {
        var parcel = Parcel(id: UUID(), trackingNumber: "TEST0000000002", label: "Test parcel", carrier: .unknown,
                            createdAt: "2026-11-20T08:00:00Z", syncStatus: .ok, notificationsMuted: false)
        parcel.peekAi = noDate
        parcel.trackingEvents = [event(parcel, .inTransit)]
        XCTAssertEqual(english.parcelPeekAiWords(parcel, shown: true, now: now), "by Thu 26 Nov")
        XCTAssertNil(english.parcelPeekAiWords(parcel, shown: false, now: now))
        XCTAssertNil(english.parcelPeekAiWords(parcel, shown: true, now: at(2026, 11, 27, 9)))
    }

    /// "Unlikely" comments on the carrier's today the card shows; where the card shows none, it says "not today".
    func testACardSaysUnlikelyOnlyBesideTheCarriersToday() {
        var parcel = Parcel(id: UUID(), trackingNumber: "TEST0000000007", label: "Test parcel", carrier: .unknown,
                            createdAt: "2026-11-20T08:00:00Z", syncStatus: .ok, notificationsMuted: false)
        parcel.peekAi = notToday
        parcel.trackingEvents = [event(parcel, .inTransit)]
        parcel.expectedDelivery = "2026-11-24"
        XCTAssertEqual(english.parcelPeekAiWords(parcel, shown: true, now: now), "unlikely")
        // Out for delivery, a card shows no day the carrier gave, only its hours for today.
        parcel.peekAi = PeekAi(says: .notToday, why: .lateOut, sure: 0.9, outSince: "2026-11-24T08:12:00+01:00")
        parcel.trackingEvents = [event(parcel, .outForDelivery)]
        XCTAssertNil(english.shownEstimate(parcel, now: now))
        XCTAssertEqual(english.parcelPeekAiWords(parcel, shown: true, now: now), "not today")
        parcel.expectedDelivery = nil
        XCTAssertEqual(english.parcelPeekAiWords(parcel, shown: true, now: now), "not today")
    }

    /// The Parcels widget shows the card's words while they hold, with an entry in its timeline where they stop.
    func testTheWidgetShowsTheWordsUntilTheyStopHolding() throws {
        var parcel = Parcel(id: UUID(), trackingNumber: "TEST0000000003", label: "Test parcel", carrier: .unknown,
                            createdAt: "2026-11-20T08:00:00Z", syncStatus: .ok, notificationsMuted: false)
        parcel.peekAi = noDate
        parcel.trackingEvents = [event(parcel, .inTransit)]
        let hidden = ParcelStore.widgetDeliveries(of: [parcel], localizer: english, now: now)
        XCTAssertNil(hidden.first?.peekAi, "Off unless Settings shows it")
        let shown = try XCTUnwrap(ParcelStore.widgetDeliveries(of: [parcel], localizer: english, peekAi: true, now: now).first)
        XCTAssertEqual(shown.peekAi, "by Thu 26 Nov")
        XCTAssertEqual(shown.peekAiUntil, at(2026, 11, 27))
        XCTAssertTrue(DeliveryWidgetDays.changes(in: [shown], after: now).contains(at(2026, 11, 27)))
        XCTAssertEqual(shown.worded(at: at(2026, 11, 26, 23, 59)).peekAi, "by Thu 26 Nov")
        XCTAssertNil(shown.worded(at: at(2026, 11, 27)).peekAi)
    }

    /// The widget's words with the likeliest day hold until the midnight they change at: a date becomes "tomorrow".
    func testTheWidgetWordsTheLikeliestDayAgainAtTheMidnightItChanges() throws {
        var parcel = Parcel(id: UUID(), trackingNumber: "TEST0000000012", label: "Test parcel", carrier: .unknown,
                            createdAt: "2026-11-20T08:00:00Z", syncStatus: .ok, notificationsMuted: false)
        parcel.peekAi = PeekAi(says: .byEndOfNextWeek, why: .noDate, sure: 0.86, day: "2026-12-06", likelyDay: "2026-12-03", likelySure: 0.52)
        parcel.trackingEvents = [event(parcel, .inTransit)]
        let item = try XCTUnwrap(ParcelStore.widgetDeliveries(of: [parcel], localizer: english, peekAi: true, now: now).first)
        XCTAssertEqual(item.peekAi, "by end of next week, most likely Thu 3 Dec")
        XCTAssertEqual(item.peekAiUntil, at(2026, 12, 2))
        let tomorrow = try XCTUnwrap(ParcelStore.widgetDeliveries(of: [parcel], localizer: english, peekAi: true, now: at(2026, 12, 2, 9)).first)
        XCTAssertEqual(tomorrow.peekAi, "by end of next week, most likely tomorrow")
        XCTAssertEqual(tomorrow.peekAiUntil, at(2026, 12, 3))
    }

    /// The wide widget card gives no estimate of the carrier's at its top, so Peek AI says "not today" there, not
    /// "unlikely".
    func testTheWideWidgetCardHasTheWordsThatStandAlone() throws {
        var parcel = Parcel(id: UUID(), trackingNumber: "TEST0000000008", label: "Test parcel", carrier: .unknown,
                            createdAt: "2026-11-20T08:00:00Z", syncStatus: .ok, notificationsMuted: false)
        parcel.peekAi = notToday
        parcel.trackingEvents = [event(parcel, .inTransit)]
        parcel.expectedDelivery = "2026-11-24"
        let item = try XCTUnwrap(ParcelStore.widgetDeliveries(of: [parcel], localizer: english, peekAi: true, now: now).first)
        XCTAssertEqual(item.peekAi, "unlikely")
        XCTAssertEqual(item.peekAiAlone, "not today")
        XCTAssertNil(item.worded(at: at(2026, 11, 25)).peekAiAlone)
        parcel.expectedDelivery = nil
        let alone = try XCTUnwrap(ParcelStore.widgetDeliveries(of: [parcel], localizer: english, peekAi: true, now: now).first)
        XCTAssertEqual(alone.peekAi, "not today")
        XCTAssertNil(alone.peekAiAlone, "The same words twice are kept once")
    }

    /// The widget gallery's sample leaves Peek AI out where Settings has it off, which the app keeps in the App Group.
    func testTheAppGroupKeepsWhetherPeekAiIsShown() throws {
        let suite = "peek-ai-group-\(UUID().uuidString)"
        let group = DeliveryWidgetSharedStore(defaults: try XCTUnwrap(UserDefaults(suiteName: suite)))
        defer { UserDefaults(suiteName: suite)?.removePersistentDomain(forName: suite) }
        XCTAssertTrue(group.showsPeekAi, "Shown until switched off")
        group.setShowsPeekAi(false)
        XCTAssertFalse(group.showsPeekAi)
        group.setShowsPeekAi(true)
        XCTAssertTrue(group.showsPeekAi)
    }

    /// The widget gallery's first sample is out for delivery, and Peek AI names an hour ahead of the gallery's.
    func testTheWidgetGallerysSampleNamesAnHourAhead() {
        let english = ExtensionLocalizer(languageCode: "en")
        XCTAssertEqual(DeliveryWidgetSample.peekAi(at: at(2026, 11, 24, 9, 10), copy: english, uses24HourTime: true), "by 16:00")
        XCTAssertEqual(DeliveryWidgetSample.peekAi(at: at(2026, 11, 24, 17, 50), copy: english, uses24HourTime: true), "by 19:00")
        XCTAssertEqual(DeliveryWidgetSample.peekAi(at: at(2026, 11, 24, 9, 10), copy: english, uses24HourTime: false), "by 4:00 PM")
        XCTAssertEqual(DeliveryWidgetSample.peekAi(at: at(2026, 11, 24, 9, 10), copy: ExtensionLocalizer(languageCode: "fr"), uses24HourTime: true),
                       "avant 16:00")
        XCTAssertNil(DeliveryWidgetSample.peekAi(at: at(2026, 11, 24, 20), copy: english, uses24HourTime: true), "No courier is expected so late")
    }

    // MARK: Reading the server's answer

    /// An estimate the app cannot read, a newer server's word, leaves Peek AI out and keeps the parcel and its list.
    func testAnEstimateItCannotReadLeavesOutOnlyPeekAi() throws {
        func package(_ peekAi: String) -> String {
            """
            {"id":"5f0c7a52-3c1e-4b7a-9d55-000000000009","tracking_number":"TEST0000000009","label":"Test parcel","carrier":"dpd",\
            "created_at":"2026-11-20T08:00:00Z","sync_status":"ok","notifications_muted":false,"carrier_data":{},\
            "tracking_events":[],"peek_ai":\(peekAi)}
            """
        }
        let read = #"{"says":"by_day","why":"no_date","sure":0.81,"day":"2026-11-26","ends_at":"2026-11-27T00:00:00+01:00","likely_day":"2026-11-25","likely_sure":0.55}"#
        let unread = [
            #"{"says":"next_month","why":"no_date","sure":0.9}"#,
            #"{"says":"by_day","why":"a_hunch","sure":0.9,"day":"2026-11-26"}"#,
            #"{"says":"by_day","why":"no_date","sure":0.9,"day":"2026-11-26","last":{"kind":"drone","at":"2026-11-23T10:00:00Z"}}"#,
        ]
        let decoder = JSONDecoder.deliveryTracker
        let kept = try decoder.decode(Parcel.self, from: Data(package(read).utf8))
        XCTAssertEqual(kept.peekAi?.says, .byDay)
        XCTAssertEqual(kept.peekAi?.endsAt, "2026-11-27T00:00:00+01:00")
        XCTAssertEqual(kept.peekAi?.likelyDay, "2026-11-25")
        XCTAssertEqual(kept.peekAi?.likelySure, 0.55)
        // Kept on the device and read back, it keeps its likeliest day; a copy kept without one still reads.
        let cached = try decoder.decode(Parcel.self, from: JSONEncoder.deliveryTracker.encode(kept))
        XCTAssertEqual(cached.peekAi, kept.peekAi)
        let older = try decoder.decode(Parcel.self, from: Data(package(#"{"says":"by_day","why":"no_date","sure":0.81,"day":"2026-11-26"}"#).utf8))
        XCTAssertNil(older.peekAi?.likelyDay)
        XCTAssertEqual(older.peekAi?.says, .byDay)
        for peekAi in unread {
            let parcel = try decoder.decode(Parcel.self, from: Data(package(peekAi).utf8))
            XCTAssertEqual(parcel.trackingNumber, "TEST0000000009")
            XCTAssertNil(parcel.peekAi, peekAi)
            let list = try decoder.decode(PackageListResponse.self, from: Data(#"{"packages":[\#(package(peekAi)),\#(package(read))]}"#.utf8))
            XCTAssertEqual(list.packages.map { $0.peekAi?.says }, [nil, .byDay], peekAi)
            // A parcel's link page, read by a guest, too.
            let shared = try decoder.decode(PublicPackage.self, from: Data(package(peekAi).utf8))
            XCTAssertEqual(shared.label, "Test parcel")
            XCTAssertNil(shared.peekAi, peekAi)
        }
        XCTAssertEqual(try decoder.decode(PublicPackage.self, from: Data(package(read).utf8)).peekAi?.day, "2026-11-26")
        // A doubt on the carrier's date reads, with no day of its own.
        let doubt = #"{"says":"later","why":"label","sure":0.62,"carrier_day":"2026-11-25","ends_at":"2026-11-26T00:00:00+01:00","parcels_about":"dozens"}"#
        let later = try decoder.decode(Parcel.self, from: Data(package(doubt).utf8)).peekAi
        XCTAssertEqual(later?.says, .later)
        XCTAssertEqual(later?.why, .label)
        XCTAssertEqual(later?.carrierDay, "2026-11-25")
        XCTAssertEqual(later?.parcelsAbout, .dozens)
    }

    // MARK: The sheet

    /// The sheet shows the parcel's estimate as it is now: it follows a new one, and goes as soon as the parcel is
    /// delivered, or once the estimate ends with the sheet left open.
    func testTheSheetGoesWithTheEstimate() async throws {
        let localizer = Localizer(defaults: defaults, systemUses24HourTime: { true })
        let demo = AppConfiguration(mode: .demo, apiBaseURL: URL(string: "https://render.test")!, supabaseURL: nil, supabasePublishableKey: "",
                                    googleAuthEnabled: false, appleAuthEnabled: false, emailOTPEnabled: false, appGroupIdentifier: "render.test")
        let session = SessionStore(configuration: demo, defaults: defaults, persistence: PeekAiTestSessionPersistence())
        let store = ParcelStore(configuration: demo, session: session, localizer: localizer,
                                device: DeviceParcels(client: nil, storage: PeekAiTestStorage()))
        var parcel = Parcel(id: UUID(), trackingNumber: "TEST0000000010", label: "Test parcel", carrier: .unknown,
                            createdAt: "2026-11-20T08:00:00Z", syncStatus: .ok, notificationsMuted: false)
        parcel.trackingEvents = [event(parcel, .inTransit)]
        parcel.peekAi = PeekAi(says: .thisWeek, why: .noDate, sure: 0.84)
        let page = PeekAiTestPage(parcel: parcel)
        let host = UIHostingController(rootView: PeekAiTestPageView(page: page).environmentObject(store).environmentObject(localizer))
        let scene = try XCTUnwrap(UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }.first)
        let window = UIWindow(windowScene: scene)
        window.rootViewController = host
        window.makeKeyAndVisible()
        defer { window.isHidden = true }
        func until(_ condition: () -> Bool, _ message: String) async throws {
            for _ in 0..<100 where !condition() { try await Task.sleep(for: .milliseconds(50)) }
            XCTAssertTrue(condition(), message)
        }

        page.request = PeekAiSheetRequest(id: parcel.id)
        try await until({ host.presentedViewController != nil }, "The sheet opens")
        page.parcel?.peekAi = PeekAi(says: .byEndOfNextWeek, why: .noDate, sure: 0.84)
        try await Task.sleep(for: .milliseconds(500))
        XCTAssertNotNil(host.presentedViewController, "A new estimate keeps it open")
        page.parcel?.trackingEvents.append(event(parcel, .delivered))
        try await until({ host.presentedViewController == nil }, "Delivered, the sheet goes")
        XCTAssertNil(page.request)

        // Left open, it goes at the moment the estimate ends.
        page.parcel = parcel
        page.parcel?.peekAi = PeekAi(says: .byDay, why: .noDate, sure: 0.84, day: PeekAi.day(of: Date()),
                                     endsAt: DateParser.isoString(Date().addingTimeInterval(2)))
        page.request = PeekAiSheetRequest(id: parcel.id)
        try await until({ host.presentedViewController != nil }, "The sheet opens again")
        try await until({ host.presentedViewController == nil }, "The estimate ended, the sheet goes")
    }

    // MARK: The demo

    /// The demo works it out as the web's does: the chocolate out for delivery today, by 16:00 until then; the gift in
    /// customs with no date, by the third delivery day from today, Sundays skipped.
    func testTheDemoSaysWhatPeekAiWouldOfItsTwoSamples() throws {
        // Seeded on the morning the test reads, so no earlier scan comes after the one it moves, whatever the day it runs.
        let parcels = DemoRepository.seed(now: at(2026, 11, 24, 11))

        var chocolate = try XCTUnwrap(parcels.first { $0.trackingNumber == "DEMOCHOC20260001" })
        XCTAssertEqual(chocolate.currentStage, .outForDelivery)
        let morning = at(2026, 11, 24, 9, 40)
        chocolate.trackingEvents[chocolate.trackingEvents.count - 1].occurredAt = DateParser.isoString(morning)
        let out = try XCTUnwrap(DemoRepository.peekAi(of: chocolate, now: at(2026, 11, 24, 11)))
        XCTAssertEqual(out.says, .byTime)
        XCTAssertEqual(out.time, "16:00")
        XCTAssertEqual(english.peekAiWhy(out, carrier: "FedEx", now: at(2026, 11, 24, 11)), "Out for delivery since 09:40. FedEx names no hour.")
        XCTAssertNotNil(out.current(at: at(2026, 11, 24, 11)))
        XCTAssertNil(DemoRepository.peekAi(of: chocolate, now: at(2026, 11, 24, 16, 5)), "Past the hour it named")

        let gift = try XCTUnwrap(parcels.first { $0.trackingNumber == "LX123456789DE" })
        XCTAssertEqual(gift.currentStage, .customs)
        // Saturday 21 November: the next delivery days skip the Sunday.
        let saturday = at(2026, 11, 21, 10)
        let held = try XCTUnwrap(DemoRepository.peekAi(of: gift, now: saturday))
        XCTAssertEqual(held.says, .byDay)
        XCTAssertEqual(held.why, .noDate)
        XCTAssertEqual(held.days?.map(\.day), ["2026-11-21", "2026-11-23", "2026-11-24", "2026-11-25", "2026-11-26"])
        XCTAssertEqual(held.day, "2026-11-24")
        XCTAssertEqual(held.last?.kind, .customs)
        XCTAssertEqual(english.peekAiCardWords(held, estimate: nil, now: saturday), "by Tue 24 Nov")

        // The other samples say nothing.
        let others = parcels.filter { !["DEMOCHOC20260001", "LX123456789DE"].contains($0.trackingNumber) }
        XCTAssertFalse(others.isEmpty)
        XCTAssertTrue(others.allSatisfy { DemoRepository.peekAi(of: $0, now: saturday) == nil && DemoRepository.peekAi(of: $0, now: Date()) == nil })
    }
}

/// A page that holds Peek AI's sheet as the parcel's page does: it looks the parcel up each time it draws.
@MainActor
private final class PeekAiTestPage: ObservableObject {
    @Published var parcel: Parcel?
    @Published var request: PeekAiSheetRequest?

    init(parcel: Parcel) { self.parcel = parcel }
}

private struct PeekAiTestPageView: View {
    @ObservedObject var page: PeekAiTestPage
    @EnvironmentObject private var store: ParcelStore
    @EnvironmentObject private var localizer: Localizer

    var body: some View {
        Color.clear.sheet(item: $page.request) { _ in
            PeekAiSheet(parcel: page.parcel).environmentObject(store).environmentObject(localizer)
        }
    }
}

private final class PeekAiTestStorage: DeviceParcelStorage {
    func load() -> (parcels: [DeviceParcel], keys: [String: String]) { ([], [:]) }
    func save(_ parcels: [DeviceParcel], keys: [String: String]) {}
}

private final class PeekAiTestSessionPersistence: SessionPersistence {
    var data: Data?
    func save<T: Encodable>(_ value: T) throws { data = try JSONEncoder.deliveryTracker.encode(value) }
    func load<T: Decodable>() -> T? { data.flatMap { try? JSONDecoder.deliveryTracker.decode(T.self, from: $0) } }
    func delete() { data = nil }
}
