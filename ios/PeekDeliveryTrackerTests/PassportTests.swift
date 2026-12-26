import SwiftUI
import XCTest
@testable import PeekDeliveryTracker

/// The passport's book, its news and the year's card, as the web and Android count and word them.
@MainActor
final class PassportTests: XCTestCase {
    private var localizer: Localizer!
    private var previousLanguage: AppLanguage!

    override func setUp() async throws {
        localizer = Localizer()
        previousLanguage = localizer.language
        localizer.language = .en
    }

    override func tearDown() async throws {
        localizer.language = previousLanguage
    }

    // MARK: - The cases every platform replays

    private struct Cases: Decodable {
        let cases: [Case]
    }

    private struct Case: Decodable {
        struct Input: Decodable {
            let id: String
            let label: String
            let carrier: String
            let archivedAt: String?
            let markedDeliveredAt: String?
            let createdAt: String?
            let scans: [[String?]]
        }

        let name: String
        let timeZone: String
        let parcels: [Input]
    }

    func testThePassportCasesCountAsOnTheWebAndAndroid() throws {
        let url = try XCTUnwrap(Bundle(for: Self.self).url(forResource: "PassportCases", withExtension: "json"))
        let data = try Data(contentsOf: url)
        let cases = try JSONDecoder().decode(Cases.self, from: data).cases
        let file = try XCTUnwrap(JSONSerialization.jsonObject(with: data) as? [String: Any])
        let expectations = try XCTUnwrap(file["cases"] as? [[String: Any]]).map { $0["expect"] as? [String: Any] }
        XCTAssertFalse(cases.isEmpty)
        XCTAssertEqual(cases.count, expectations.count)
        for (input, expected) in zip(cases, expectations) {
            let expected = try XCTUnwrap(expected, input.name)
            let actual = try outcome(input)
            for key in ["deliveredCount", "activeCount", "carrierCount", "stamps", "countries", "numbers", "year2026"] {
                XCTAssertEqual(try json(actual[key] as Any), try json(expected[key] as Any), "\(input.name): \(key)")
            }
        }
    }

    /// What a case's passport holds, in the fields the web's test compares.
    private func outcome(_ input: Case) throws -> [String: Any] {
        // Ids in the order the web sorts its string ids, so ties between parcels fall the same way.
        let ids = input.parcels.map(\.id).sorted()
        func uuid(_ prefix: Int, _ index: Int) -> UUID { UUID(uuidString: String(format: "%08d-0000-0000-0000-%012d", prefix, index))! }
        let parcelIDs = Dictionary(uniqueKeysWithValues: ids.enumerated().map { ($1, uuid(0, $0)) })
        let names = Dictionary(uniqueKeysWithValues: parcelIDs.map { ($1, $0) })
        let parcels = try input.parcels.map { parcel -> Parcel in
            let id = try XCTUnwrap(parcelIDs[parcel.id])
            let events = try parcel.scans.enumerated().map { index, scan -> TrackingEvent in
                let stage = try XCTUnwrap(TrackingStage(rawValue: scan[0] ?? ""), "\(input.name): \(scan)")
                var event = TrackingEvent(id: uuid(1 + ids.firstIndex(of: parcel.id)!, index), packageID: id, stage: stage,
                                          description: stage.rawValue, location: scan.count > 2 ? scan[2] : nil, occurredAt: scan[1] ?? "")
                if scan.count > 3, let placed = scan[3] {
                    event.place = EventPlace(latitude: 0, longitude: 0, precision: .city, country: placed, name: event.location ?? placed)
                }
                if scan.count > 4 { event.day = scan[4] }
                return event
            }
            var made = Self.parcel(id: id, label: parcel.label, carrier: CarrierID(rawValue: parcel.carrier), archivedAt: parcel.archivedAt,
                                   createdAt: parcel.createdAt ?? "2026-01-01T00:00:00Z", events: events)
            made.markedDeliveredAt = parcel.markedDeliveredAt
            return made
        }
        let book = PassportBook(parcels: parcels, timeZone: try XCTUnwrap(TimeZone(identifier: input.timeZone)))
        let year = book.year(2026)
        let instant = ISO8601DateFormatter()
        instant.formatOptions = [.withInternetDateTime, .withFractionalSeconds]
        func iso(_ date: Date?) -> Any { date.map(instant.string(from:)) ?? NSNull() }
        func name(_ id: UUID?) -> Any { id.flatMap { names[$0] } ?? NSNull() }
        return [
            "deliveredCount": book.stats.deliveredCount,
            "activeCount": book.stats.activeCount,
            "carrierCount": book.stats.carrierCount,
            "stamps": Dictionary(uniqueKeysWithValues: book.stamps.map { stamp in
                (stamp.key, ["count": stamp.count, "earned": stamp.earned, "earnedAt": iso(stamp.earnedAt), "parcel": name(stamp.parcelID)] as [String: Any])
            }),
            "countries": book.countries.map { country in
                ["code": country.code, "number": country.number, "firstAt": iso(country.firstAt), "parcel": name(country.parcelID),
                 "count": country.count, "continent": country.continent.rawValue] as [String: Any]
            },
            "numbers": [
                "busiestMonth": book.numbers.busiestMonth.map { ["month": $0.month, "count": $0.count] as [String: Any] } ?? NSNull(),
                "carrierCount": book.numbers.carrierCount,
                "topCarrier": book.numbers.topCarrier.map { ["carrier": $0.carrier.rawValue, "count": $0.count] as [String: Any] } ?? NSNull(),
            ] as [String: Any],
            "year2026": [
                "deliveredCount": year.deliveredCount, "countryCount": year.countryCount,
                "countries": year.countries.map { [$0.code, $0.count] as [Any] },
                "stamps": year.stamps.map(\.key),
                "fastest": year.fastest.map { Int(($0 * 1000).rounded()) } ?? NSNull(),
            ] as [String: Any],
        ]
    }

    private func json(_ value: Any) throws -> String {
        String(decoding: try JSONSerialization.data(withJSONObject: value, options: [.sortedKeys, .fragmentsAllowed]), as: UTF8.self)
    }

    // MARK: - News

    private func delivered(_ id: Int, _ carrier: CarrierID, _ at: String) -> Parcel {
        let parcelID = UUID(uuidString: String(format: "00000000-0000-0000-0000-%012d", id))!
        return Self.parcel(id: parcelID, label: "Parcel \(id)", carrier: carrier, events: [
            TrackingEvent(id: UUID(), packageID: parcelID, stage: .inTransit, description: "In transit", occurredAt: at.replacingOccurrences(of: "T12", with: "T08")),
            TrackingEvent(id: UUID(), packageID: parcelID, stage: .delivered, description: "Delivered", occurredAt: at),
        ])
    }

    private func defaults() throws -> UserDefaults {
        let suite = "passport-tests-\(UUID().uuidString)"
        let defaults = try XCTUnwrap(UserDefaults(suiteName: suite))
        addTeardownBlock { UserDefaults().removePersistentDomain(forName: suite) }
        return defaults
    }

    func testNewStampsWaitOnTheirCardsUntilThePassportOpens() throws {
        let defaults = try defaults()
        let news = PassportNews(defaults: defaults)
        let first = [delivered(1, .dhl, "2026-09-03T12:00:00Z"), delivered(2, .ups, "2026-09-04T12:00:00Z")]
        // Before the list has loaded nothing is written; once it has, what the passport already holds counts as seen.
        news.update(parcels: [], scope: "test", loaded: false)
        XCTAssertNil(defaults.string(forKey: "peek-passport-seen:test"))
        news.update(parcels: first, scope: "test", loaded: true)
        XCTAssertTrue(news.unseen.isEmpty)
        XCTAssertEqual(defaults.string(forKey: "peek-passport-seen:test"), #"["countries:on","stamp:express","stamp:first"]"#)

        // A third carrier's delivery earns Well connected, on that parcel's card.
        let third = delivered(3, .fedex, "2026-09-05T12:00:00Z")
        news.update(parcels: first + [third], scope: "test", loaded: true)
        XCTAssertEqual(news.unseen.map(\.seen), ["stamp:connected"])
        XCTAssertEqual(news.byParcel.keys.sorted(by: { $0.uuidString < $1.uuidString }), [third.id])
        let copy = PassportStampCopy(localizer: localizer)
        let item = try XCTUnwrap(news.unseen.first)
        XCTAssertEqual("\(copy.newsHeading(1)): \(copy.name(item))", "New stamp: Well connected")
        XCTAssertEqual(copy.accessibilityLabel(try XCTUnwrap(item.stamp), fresh: true), "Well connected, Earned on 5 September 2026, New")

        // Another account keeps its own list.
        news.update(parcels: first + [third], scope: "other", loaded: true)
        XCTAssertTrue(news.unseen.isEmpty)
        news.update(parcels: first + [third], scope: "test", loaded: true)
        XCTAssertEqual(news.unseen.map(\.seen), ["stamp:connected"])

        // Opening the passport marks everything earned seen, sorted.
        news.markSeen()
        XCTAssertTrue(news.unseen.isEmpty)
        XCTAssertTrue(news.byParcel.isEmpty)
        XCTAssertEqual(defaults.string(forKey: "peek-passport-seen:test"), #"["countries:on","stamp:connected","stamp:express","stamp:first"]"#)
    }

    func testACountryADeliveryFirstReachedIsNewsUntilThePassportOpens() throws {
        let defaults = try defaults()
        let news = PassportNews(defaults: defaults)
        let first = [located(1, "2026-09-03T12:00:00Z", "Wien, AT")]
        news.update(parcels: first, scope: "test", loaded: true)
        XCTAssertTrue(news.unseen.isEmpty)
        XCTAssertEqual(defaults.string(forKey: "peek-passport-seen:test"),
                       #"["countries:on","country:AT","stamp:express","stamp:first","stamp:rightNextDoor"]"#)
        XCTAssertEqual(PassportView.openingPage(news.unseen), PassportView.countries)

        // Japan, reached for the first time, is news on that parcel's card, the line naming it in the app's language.
        let tokyo = located(2, "2026-09-08T12:00:00Z", "Tokyo, JP")
        news.update(parcels: first + [tokyo], scope: "test", loaded: true)
        XCTAssertEqual(news.unseen.map(\.seen), ["country:JP"])
        XCTAssertEqual(news.byParcel.keys.map { $0 }, [tokyo.id])
        let copy = PassportStampCopy(localizer: localizer)
        let items = try XCTUnwrap(news.byParcel[tokyo.id])
        XCTAssertEqual("\(copy.newsHeading(items.count)): \(items.map(copy.name).joined(separator: ", "))", "New stamp: Japan")
        let japan = try XCTUnwrap(items.first?.country)
        XCTAssertEqual(copy.accessibilityLabel(japan, fresh: true), "Japan, First reached on 8 September 2026, 1 parcel, New")
        XCTAssertEqual(copy.details(japan), "First reached on 8 September 2026 · Order 2\n1 parcel")
        // The passport opens on the Countries page, which holds the news.
        XCTAssertEqual(PassportView.openingPage(news.unseen), PassportView.countries)
        localizer.language = .fr
        XCTAssertEqual(copy.name(try XCTUnwrap(items.first)), "Japon")
        localizer.language = .en

        news.markSeen()
        XCTAssertTrue(news.unseen.isEmpty)
        XCTAssertEqual(defaults.string(forKey: "peek-passport-seen:test"),
                       #"["countries:on","country:AT","country:JP","stamp:express","stamp:first","stamp:rightNextDoor"]"#)
    }

    func testTheCountriesAListKeptBeforeTheyCountedAreTakenAsSeen() throws {
        let defaults = try defaults()
        defaults.set(#"["stamp:first"]"#, forKey: "peek-passport-seen:test")
        let news = PassportNews(defaults: defaults)
        let parcels = [located(1, "2026-09-03T12:00:00Z", "Wien, AT"), delivered(2, .ups, "2026-09-04T12:00:00Z")]
        news.update(parcels: parcels, scope: "test", loaded: true)
        // The stamps are news; Austria, already in the passport before countries counted, is not.
        XCTAssertEqual(news.unseen.map(\.seen), ["stamp:rightNextDoor", "stamp:express"])
        XCTAssertEqual(defaults.string(forKey: "peek-passport-seen:test"), #"["countries:on","country:AT","stamp:first"]"#)
        XCTAssertEqual(PassportView.openingPage(news.unseen), PassportView.stamps)
        XCTAssertEqual(PassportView.openingPage([]), PassportView.countries)

        // From then on a new country is news like a stamp.
        let tokyo = located(3, "2026-09-08T12:00:00Z", "Tokyo, JP")
        news.update(parcels: parcels + [tokyo], scope: "test", loaded: true)
        XCTAssertEqual(Set(news.unseen.map(\.seen)), ["stamp:rightNextDoor", "stamp:express", "country:JP"])
        XCTAssertEqual(PassportView.openingPage(news.unseen), PassportView.countries)
    }

    func testTheNumbersPageNamesTheBusiestMonthAndTheCarriers() throws {
        let utc = try XCTUnwrap(TimeZone(identifier: "UTC"))
        let copy = PassportStampCopy(localizer: localizer)
        // Months count the parcels added in them, from two.
        func added(_ id: Int, _ carrier: CarrierID, _ at: String) -> Parcel {
            Self.parcel(id: UUID(uuidString: String(format: "00000000-0000-0000-0000-%012d", id))!, label: "Parcel \(id)", carrier: carrier,
                        createdAt: at, events: [])
        }
        let one = PassportBook(parcels: [added(1, .dhl, "2026-09-03T12:00:00Z")], timeZone: utc)
        XCTAssertNil(copy.busiestMonth(one.numbers))
        XCTAssertEqual(copy.carriers(one.numbers), "DHL")
        let three = PassportBook(parcels: [added(1, .dhl, "2026-09-03T12:00:00Z"), added(2, .ups, "2026-11-04T12:00:00Z"),
                                           added(3, .ups, "2026-11-05T12:00:00Z")], timeZone: utc)
        XCTAssertEqual(copy.busiestMonth(three.numbers), "November 2026 · 2 parcels")
        XCTAssertEqual(copy.carriers(three.numbers), "2 · most often UPS")
        localizer.language = .ru
        // The month alone, in its standalone form.
        XCTAssertEqual(copy.busiestMonth(three.numbers)?.hasPrefix("ноябрь 2026"), true, copy.busiestMonth(three.numbers) ?? "")
        localizer.language = .en
        let none = PassportBook(parcels: [], timeZone: utc)
        XCTAssertNil(copy.busiestMonth(none.numbers))
        XCTAssertNil(copy.carriers(none.numbers))
    }

    // MARK: - Numbers as last shown

    func testANumberMovesOnceWhenItChangedSinceItWasLastShown() throws {
        let defaults = try defaults()
        let news = PassportNews(defaults: defaults)
        let one = [delivered(1, .dhl, "2026-09-03T12:00:00Z")]
        let two = one + [delivered(2, .ups, "2026-09-04T12:00:00Z")]
        // Nothing is noted before the list has loaded.
        news.update(parcels: one, scope: "test", loaded: false)
        XCTAssertEqual(news.show(news.book.coverNumbers), [:])
        XCTAssertNil(defaults.string(forKey: "peek-passport-numbers:test"))

        // Shown for the first time, the count stands and is noted; unchanged, it stands.
        news.update(parcels: one, scope: "test", loaded: true)
        XCTAssertEqual(news.show(news.book.coverNumbers), [:])
        XCTAssertEqual(defaults.string(forKey: "peek-passport-numbers:test"), #"{"cover":1}"#)
        XCTAssertEqual(news.show(news.book.coverNumbers), [:])

        // A second delivery: the count moves from the value shown last, once.
        news.update(parcels: two, scope: "test", loaded: true)
        XCTAssertEqual(news.show(news.book.coverNumbers), ["cover": .number(1)])
        XCTAssertEqual(news.show(news.book.coverNumbers), [:])

        // The Numbers page's are kept beside the cover's: shown for the first time, they stand.
        XCTAssertEqual(news.show(news.book.pageNumbers), [:])
        XCTAssertEqual(defaults.string(forKey: "peek-passport-numbers:test"),
                       #"{"average":14400,"best":14400,"carriers":"2 dhl","countries":0,"cover":2,"delivered":2,"month":"2026-01 2"}"#)

        // Another account keeps its own.
        let three = two + [delivered(3, .fedex, "2026-09-05T12:00:00Z")]
        news.update(parcels: three, scope: "other", loaded: true)
        XCTAssertEqual(news.show(news.book.coverNumbers), [:])
        news.update(parcels: three, scope: "test", loaded: true)
        XCTAssertEqual(news.show(news.book.pageNumbers),
                       ["delivered": .number(2), "carriers": .text("2 dhl"), "month": .text("2026-01 2")], "the times and countries did not change")
        XCTAssertEqual(news.show(news.book.coverNumbers), ["cover": .number(2)])
    }

    func testAnAccountsFirstReadThatFailedNotesNothingSoItsCountDoesNotRollUpFromZero() throws {
        let read = Date(timeIntervalSince1970: 1_790_000_000)
        let one = [delivered(1, .dhl, "2026-09-03T12:00:00Z")]
        // An account showing no parcels has loaded once its list was read; parcels shown come from a read or a saved one.
        XCTAssertFalse(PassportNews.loaded(loading: false, error: nil, account: true, parcels: [], listReadAt: nil))
        XCTAssertTrue(PassportNews.loaded(loading: false, error: nil, account: true, parcels: [], listReadAt: read))
        XCTAssertTrue(PassportNews.loaded(loading: false, error: nil, account: true, parcels: one, listReadAt: nil))
        XCTAssertTrue(PassportNews.loaded(loading: false, error: nil, account: false, parcels: [], listReadAt: nil))
        XCTAssertFalse(PassportNews.loaded(loading: true, error: nil, account: true, parcels: one, listReadAt: read))
        XCTAssertFalse(PassportNews.loaded(loading: false, error: "Offline", account: true, parcels: one, listReadAt: read))

        // The first read failed without an error, the server down: nothing is noted.
        let defaults = try defaults()
        let news = PassportNews(defaults: defaults)
        news.update(parcels: [], scope: "test", loaded: PassportNews.loaded(loading: false, error: nil, account: true, parcels: [], listReadAt: nil))
        XCTAssertEqual(news.show(news.book.coverNumbers), [:])
        XCTAssertNil(defaults.string(forKey: "peek-passport-numbers:test"))
        XCTAssertNil(defaults.string(forKey: "peek-passport-seen:test"))
        // Once it is read, the count stands at its value and what the passport holds counts as seen.
        news.update(parcels: one, scope: "test", loaded: PassportNews.loaded(loading: false, error: nil, account: true, parcels: one, listReadAt: read))
        XCTAssertEqual(news.show(news.book.coverNumbers), [:])
        XCTAssertEqual(defaults.string(forKey: "peek-passport-numbers:test"), #"{"cover":1}"#)
        XCTAssertTrue(news.unseen.isEmpty)
    }

    func testTheRowsShownLastAreWordedAgainFromWhatWasNoted() throws {
        let utc = try XCTUnwrap(TimeZone(identifier: "UTC"))
        func added(_ id: Int, _ carrier: CarrierID, _ at: String) -> Parcel {
            Self.parcel(id: UUID(uuidString: String(format: "00000000-0000-0000-0000-%012d", id))!, label: "Parcel \(id)", carrier: carrier,
                        createdAt: at, events: [])
        }
        let book = PassportBook(parcels: [added(1, .dhl, "2026-09-03T12:00:00Z"), added(2, .ups, "2026-11-04T12:00:00Z"),
                                          added(3, .ups, "2026-11-05T12:00:00Z")], timeZone: utc)
        let numbers = book.pageNumbers
        XCTAssertEqual(numbers["month"], .text("2026-11 2"))
        XCTAssertEqual(numbers["carriers"], .text("2 ups"))
        XCTAssertEqual(numbers["average"], .text(""), "no time yet")
        let copy = PassportStampCopy(localizer: localizer)
        XCTAssertEqual(copy.busiestMonth(shown: "2026-11 2"), copy.busiestMonth(book.numbers))
        XCTAssertEqual(copy.carriers(shown: "2 ups"), copy.carriers(book.numbers))
        XCTAssertEqual(copy.carriers(shown: "1 dhl"), "DHL")
        XCTAssertNil(copy.busiestMonth(shown: "2026-11"))
    }

    func testAChangedCountCountsInTwelveStepsAtMostAndTheCoverRollsOnce() {
        // From the value shown last to the new one in 500 ms, whole numbers only.
        XCTAssertEqual(PassportMotion.count(from: 9, to: 10, elapsed: -50), 9)
        XCTAssertEqual(PassportMotion.count(from: 9, to: 10, elapsed: 500), 10)
        XCTAssertEqual(PassportMotion.count(from: 12, to: 10, elapsed: 500), 10)
        let shown = Set(stride(from: 0.0, through: 500, by: 1).map { PassportMotion.count(from: 0, to: 100, elapsed: $0) })
        XCTAssertLessThanOrEqual(shown.count, 13, "the first value and twelve steps")
        XCTAssertTrue(shown.isSuperset(of: [0, 100]))
        XCTAssertEqual(Set(stride(from: 0.0, through: 500, by: 1).map { PassportMotion.count(from: 3, to: 5, elapsed: $0) }), [3, 4, 5])
        // The cover's roll and a cross-fade, from their start.
        XCTAssertEqual(PassportMotion.roll(0), 0)
        XCTAssertEqual(PassportMotion.roll(280), 1)
        XCTAssertEqual(PassportMotion.fade(100), 0.5)
        XCTAssertEqual(PassportMotion.fade(200), 1)
    }

    func testAPressAndAPopoverMoveOnTheWebsCurvesNotOnSprings() {
        // The web's --spring, which its buttons give way on, and its popover's opening curve, a little past full size.
        let points = { (curve: CubicBezier) in [curve.x1, curve.y1, curve.x2, curve.y2] }
        XCTAssertEqual(points(PassportMotion.press), [0.22, 1, 0.36, 1])
        XCTAssertEqual(points(PassportMotion.popover), [0.3, 1.3, 0.45, 1])
        XCTAssertGreaterThan(PassportMotion.popover(0.5), 1)
        XCTAssertEqual(PassportMotion.popover(1), 1)
    }

    func testANewCountryThatAddsARowGrowsThePageAndItsNeighboursGiveWay() {
        typealias Nudge = PassportMotion.Landing.Nudge
        // One opening the third row of two: the page grows first, from two rows, and the stamp above it gives way at its
        // impact.
        let opening = PassportMotion.Landing(places: [4], total: 5, columns: 2)
        XCTAssertEqual(opening.grownFrom, 2)
        XCTAssertEqual(opening.growth, 240)
        XCTAssertEqual(opening.nudges, [Nudge(neighbour: 2, x: 0, y: -1.5, impact: 240 + 180 + 234)])
        // One beside another in its row: no growing; the one before it gives way to the left, the one above it upwards.
        let beside = PassportMotion.Landing(places: [3], total: 4, columns: 2)
        XCTAssertNil(beside.grownFrom)
        XCTAssertEqual(beside.nudges, [Nudge(neighbour: 2, x: -1.5, y: 0, impact: 414), Nudge(neighbour: 1, x: 0, y: -1.5, impact: 414)])
        // Two, the second opening a row: the page grows to it; the second's neighbour on the left is new, so only the one
        // above it gives way, 120 ms after the first's.
        let two = PassportMotion.Landing(places: [3, 4], total: 5, columns: 2)
        XCTAssertEqual(two.grownFrom, 2)
        XCTAssertEqual(two.nudges, [Nudge(neighbour: 2, x: -1.5, y: 0, impact: 654), Nudge(neighbour: 1, x: 0, y: -1.5, impact: 654),
                                    Nudge(neighbour: 2, x: 0, y: -1.5, impact: 774)])
        // Three in rows of three: only the first two drop and move their neighbours.
        let three = PassportMotion.Landing(places: [6, 7, 8], total: 9, columns: 3)
        XCTAssertEqual(three.grownFrom, 2)
        XCTAssertEqual(three.nudges, [Nudge(neighbour: 3, x: 0, y: -1.5, impact: 654), Nudge(neighbour: 4, x: 0, y: -1.5, impact: 774)])
        // The very first countries open no row of their own, and have nobody to move.
        let first = PassportMotion.Landing(places: [0, 1], total: 2, columns: 2)
        XCTAssertNil(first.grownFrom)
        XCTAssertEqual(first.growth, 0)
        XCTAssertTrue(first.nudges.isEmpty)
        // One to a row, at the largest text: each adds a row, and only the stamp above the first gives way.
        let column = PassportMotion.Landing(places: [2, 3], total: 4, columns: 1)
        XCTAssertEqual(column.grownFrom, 2)
        XCTAssertEqual(column.nudges, [Nudge(neighbour: 1, x: 0, y: -1.5, impact: 654)])
        // One first reached before others sorts among them. Four kept in two rows of two, a fifth sorting second adds a
        // row at the end: the page grows from two rows, and the stamp before it gives way, none above it.
        let among = PassportMotion.Landing(places: [1], total: 5, columns: 2)
        XCTAssertEqual(among.grownFrom, 2)
        XCTAssertEqual(among.nudges, [Nudge(neighbour: 0, x: -1.5, y: 0, impact: 654)])
        // Three kept, a fourth sorting second fills the last row: the page keeps its height.
        let filling = PassportMotion.Landing(places: [1], total: 4, columns: 2)
        XCTAssertNil(filling.grownFrom)
        XCTAssertEqual(filling.nudges, [Nudge(neighbour: 0, x: -1.5, y: 0, impact: 414)])
        // Two apart: each moves its own neighbours, the second's 120 ms after the first's.
        let apart = PassportMotion.Landing(places: [1, 5], total: 7, columns: 3)
        XCTAssertEqual(apart.grownFrom, 2)
        XCTAssertEqual(apart.nudges, [Nudge(neighbour: 0, x: -1.5, y: 0, impact: 654), Nudge(neighbour: 4, x: -1.5, y: 0, impact: 774),
                                      Nudge(neighbour: 2, x: 0, y: -1.5, impact: 774)])

        // A stamp giving way jumps at the impact and is back 240 ms later; the later nudge takes over.
        XCTAssertEqual(PassportMotion.Give(two.nudges, elapsed: 653).scale, 1)
        let jump = PassportMotion.Give(two.nudges.filter { $0.neighbour == 2 }, elapsed: 654)
        XCTAssertEqual([jump.x, jump.y, jump.scale], [-1.5, 0, 0.985])
        let later = PassportMotion.Give(two.nudges.filter { $0.neighbour == 2 }, elapsed: 774)
        XCTAssertEqual([later.x, later.y, later.scale], [0, -1.5, 0.985])
        let back = PassportMotion.Give(two.nudges, elapsed: 774 + 240)
        XCTAssertEqual([back.x, back.y, back.scale], [0, 0, 1])
        // The page grows 180 ms after it shows, over 240 ms.
        XCTAssertEqual(PassportMotion.grown(180), 0)
        XCTAssertEqual(PassportMotion.grown(420), 1)
        // Each drop's caption and New pill follow its own start: 314 ms and 434 ms into it.
        XCTAssertEqual(PassportMotion.Drop(elapsed: 314).caption, 0)
        XCTAssertGreaterThan(PassportMotion.Drop(elapsed: 330).caption, 0)
        XCTAssertEqual(PassportMotion.Drop(elapsed: 434).pill, 0)
        XCTAssertGreaterThan(PassportMotion.Drop(elapsed: 450).pill, 0)
    }

    func testOneDeliveryNamesEveryStampItBroughtOnOneLine() throws {
        let news = PassportNews(defaults: try defaults())
        news.update(parcels: [], scope: "test", loaded: true)
        news.update(parcels: [delivered(1, .dhl, "2026-12-03T12:00:00Z")], scope: "test", loaded: true)
        let copy = PassportStampCopy(localizer: localizer)
        let items = try XCTUnwrap(news.byParcel.values.first)
        XCTAssertEqual("\(copy.newsHeading(items.count)): \(items.map(copy.name).joined(separator: ", "))",
                       "3 new stamps: First arrival, Express arrival, Home for the holidays")
    }

    func testAStampSaysItsDayOrItsProgress() throws {
        let book = PassportBook(parcels: [delivered(1, .dhl, "2026-09-03T12:00:00Z"), delivered(2, .ups, "2026-09-04T12:00:00Z")],
                                timeZone: try XCTUnwrap(TimeZone(identifier: "UTC")))
        let copy = PassportStampCopy(localizer: localizer)
        let connected = try XCTUnwrap(book.stamps.first { $0.key == "connected" })
        XCTAssertEqual(copy.accessibilityLabel(connected, fresh: false), "Well connected, 2 of 3")
        let first = try XCTUnwrap(book.stamps.first { $0.key == "first" })
        XCTAssertEqual(copy.accessibilityLabel(first, fresh: false), "First arrival, Earned on 3 September 2026")
        XCTAssertEqual(copy.details(first), "\(copy.explanation("first"))\nEarned on 3 September 2026 · Parcel 1")
        // Earned stamps first, in the passport's order.
        XCTAssertEqual(book.stamps.filter(\.earned).map(\.key), ["first", "express"])
    }

    func testFriendsSeeOnlyTheStampsOlderAppsKnowAndRealCarriers() throws {
        let utc = try XCTUnwrap(TimeZone(identifier: "UTC"))
        let placeholders = PassportBook(parcels: [delivered(1, .dhl, "2026-09-03T12:00:00Z"), delivered(2, .unknown, "2026-09-04T12:00:00Z"),
                                                  delivered(3, .internationalPost, "2026-09-05T12:00:00Z")], timeZone: utc)
        XCTAssertEqual(placeholders.stats.carrierCount, 1)
        XCTAssertFalse(placeholders.sharedStamps.contains(.connected))
        let three = PassportBook(parcels: [delivered(1, .dhl, "2026-09-03T12:00:00Z"), delivered(2, .ups, "2026-09-04T12:00:00Z"),
                                           delivered(3, .fedex, "2026-09-05T12:00:00Z")], timeZone: utc)
        XCTAssertTrue(three.sharedStamps.contains(.connected))
        XCTAssertTrue(Set(three.stamps.filter(\.earned).map(\.key)).isSuperset(of: three.sharedStamps.map(\.rawValue)))
    }

    // MARK: - The year's card

    private func located(_ id: Int, _ at: String, _ location: String?) -> Parcel {
        let parcelID = UUID(uuidString: String(format: "00000000-0000-0000-0000-%012d", id))!
        return Self.parcel(id: parcelID, label: "Order \(id)", carrier: .dhl, events: [
            TrackingEvent(id: UUID(), packageID: parcelID, stage: .inTransit, description: "Sorted", location: location,
                          occurredAt: at.replacingOccurrences(of: "T12", with: "T00")),
            TrackingEvent(id: UUID(), packageID: parcelID, stage: .delivered, description: "Delivered", location: location, occurredAt: at),
        ])
    }

    func testTheYearsCardIsOfferedInDecemberOnceAParcelWasDeliveredThatYear() throws {
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = try XCTUnwrap(TimeZone(identifier: "Europe/Zurich"))
        XCTAssertNil(YearCard.year(try XCTUnwrap(DateParser.date("2026-11-30T12:00:00Z")), calendar: calendar))
        XCTAssertEqual(YearCard.year(try XCTUnwrap(DateParser.date("2026-12-01T09:00:00Z")), calendar: calendar), 2026)
        XCTAssertEqual(PassportBook(parcels: [located(1, "2026-03-02T12:00:00Z", "Zürich, CH")]).year(2026).deliveredCount, 1)
        XCTAssertEqual(PassportBook(parcels: [located(1, "2025-03-02T12:00:00Z", nil)]).year(2026).deliveredCount, 0)
    }

    func testTheYearsCardSaysOnlyCountsCountriesAndTheFastestTime() throws {
        let utc = try XCTUnwrap(TimeZone(identifier: "UTC"))
        let year = PassportBook(parcels: [located(1, "2026-03-02T12:00:00Z", "Zürich, CH")], timeZone: utc).year(2026)
        let words = YearCardWords(year: year, localizer: localizer, timeZone: utc)
        XCTAssertEqual(words.lineOne, "1 delivered · 1 country")
        XCTAssertEqual(words.lineTwo, "Fastest 12h · peektracker.com")
        XCTAssertEqual(words.onlyCountry, "Switzerland")
        XCTAssertEqual(words.description, "2026 in parcels. 1 delivered, 1 country: Switzerland. Fastest 12h.")
        XCTAssertFalse("\(words)".contains("Order"))
        XCTAssertEqual(PassportDates.inkDay(try XCTUnwrap(DateParser.date("2026-08-12T12:00:00Z")), language: .en, timeZone: utc), "12 AUG 2026")
        XCTAssertEqual(YearCard.journeyDuration(34 * 3600, language: .en), "1d 10h")
        XCTAssertEqual(YearCard.journeyDuration(20, language: .en), "1m")
    }

    func testAStampIsInkedWithTheDayTheMonthAndTheYearAlone() throws {
        let utc = try XCTUnwrap(TimeZone(identifier: "UTC"))
        let day = try XCTUnwrap(DateParser.date("2026-10-14T12:00:00Z"))
        XCTAssertEqual(PassportDates.inkDay(day, language: .ptBR, timeZone: utc), "14 OUT 2026")
        XCTAssertEqual(PassportDates.inkDay(day, language: .ru, timeZone: utc), "14 ОКТ 2026")
        XCTAssertEqual(PassportDates.inkDay(day, language: .uk, timeZone: utc), "14 ЖОВТ 2026")
        XCTAssertEqual(PassportDates.inkDay(day, language: .de, timeZone: utc), "14 OKT 2026")
        XCTAssertEqual(PassportDates.inkDay(day, language: .zh, timeZone: utc), "2026年10月14日")
        XCTAssertEqual(PassportDates.inkPattern("d 'de' MMM 'de' y"), "d MMM y")
        XCTAssertEqual(PassportDates.inkPattern("d MMM y 'г'."), "d MMM y")
        XCTAssertEqual(PassportDates.inkPattern("MMM d, y"), "MMM d y")
        XCTAssertEqual(PassportDates.inkPattern("y年M月d日"), "y年M月d日")
        XCTAssertEqual(PassportDates.inkPattern("dd/MM/y"), "dd/MM/y")
    }

    func testTheYearsCardLaysOutUpToSixCountryStampsRowsCentred() {
        let five = YearCard.countryLayout(5, top: 430, bottom: 900)
        XCTAssertEqual(five.map { [Int($0.minX.rounded()), Int($0.minY.rounded())] }, [[120, 461], [416, 461], [712, 461], [268, 685], [564, 685]])
        let one = YearCard.countryLayout(1, top: 430, bottom: 900)[0]
        XCTAssertEqual([one.minX, one.width, one.height], [330, 420, 312])
        XCTAssertTrue(YearCard.countryLayout(7, top: 430, bottom: 900).isEmpty)
    }

    func testTheYearsCardDrawsAt1080By1350() throws {
        let year = PassportBook(parcels: [located(1, "2026-03-02T12:00:00Z", "Zürich, CH")]).year(2026)
        let image = try XCTUnwrap(YearCard.render(year, words: YearCardWords(year: year, localizer: localizer)))
        XCTAssertEqual([image.width, image.height], [1080, 1350])
        XCTAssertNotNil(YearCard.png(image))
    }

    // MARK: - Friends

    func testAFriendsCardCarriesCountriesOnlyWithStatsAndCountriesOn() throws {
        let now = try XCTUnwrap(DateParser.date("2026-09-08T12:00:00Z"))
        let parcels = [located(1, "2026-09-03T12:00:00Z", "Zürich, CH"), located(2, "2026-09-04T12:00:00Z", "Berlin, Germany"),
                       located(3, "2026-09-05T12:00:00Z", "Basel, CH")]
        let card = FriendsStore.ownCard(parcels: parcels, profile: FriendProfile(nickname: "Alex", shareStats: true, shareArrival: false, shareCountries: true), now: now)
        // Each country by code with how many went through it, in code order: no days and no order of arrival.
        XCTAssertEqual(card.stats?.countries, [FriendCountry(code: "CH", count: 2), FriendCountry(code: "DE", count: 1)])
        let encoded = try XCTUnwrap(String(data: JSONEncoder().encode(card), encoding: .utf8))
        for secret in ["2026", "Zürich", "Berlin", "Order"] { XCTAssertFalse(encoded.contains(secret), secret) }
        // A profile saved before the switch, one that turned it off, and one that keeps its stats private share none.
        for profile in [FriendProfile(nickname: "Alex", shareStats: true, shareArrival: false),
                        FriendProfile(nickname: "Alex", shareStats: true, shareArrival: false, shareCountries: false),
                        FriendProfile(nickname: "Alex", shareStats: false, shareArrival: false, shareCountries: true)] {
            let card = FriendsStore.ownCard(parcels: parcels, profile: profile, now: now)
            XCTAssertNil(card.stats?.countries)
            if profile.shareStats { XCTAssertEqual(card.stats?.deliveredCount, 3) }
        }
    }

    func testTheCountriesSwitchStartsOnForANewProfileAndRidesOnStats() throws {
        let new = FriendsSharing(nil)
        XCTAssertEqual([new.stats, new.sharesCountries, new.arrival], [true, true, false])
        // A profile saved before the switch reads as not sharing its countries; one that chose it keeps its choice.
        XCTAssertFalse(FriendsSharing(FriendProfile(nickname: "Alex", shareStats: true, shareArrival: false)).sharesCountries)
        XCTAssertTrue(FriendsSharing(FriendProfile(nickname: "Alex", shareStats: true, shareArrival: false, shareCountries: true)).sharesCountries)
        // While Stats & stamps are off, the switch shows off and rests; it comes back as it was.
        var sharing = new
        sharing.stats = false
        XCTAssertFalse(sharing.sharesCountries)
        XCTAssertTrue(sharing.countriesRest)
        sharing.stats = true
        XCTAssertTrue(sharing.sharesCountries)
        XCTAssertFalse(sharing.countriesRest)
        // Every save the form makes says whether it shares its countries.
        let saved = try JSONSerialization.jsonObject(with: JSONEncoder().encode(FriendsActionRequest.saveProfile(sharing.profile(nickname: "Alex")))) as? [String: Any]
        XCTAssertEqual(saved?["action"] as? String, "save_profile")
        XCTAssertEqual(saved?["shareCountries"] as? Bool, true)
        sharing.countries = false
        XCTAssertEqual(FriendsActionRequest.saveProfile(sharing.profile(nickname: "Alex")).shareCountries, false)
        // A profile that has no choice yet passes none, so the server keeps what it has.
        let kept = try JSONSerialization.jsonObject(with: JSONEncoder().encode(FriendsActionRequest.saveProfile(FriendProfile(nickname: "Alex", shareStats: true, shareArrival: false)))) as? [String: Any]
        XCTAssertNil(kept?["shareCountries"])
    }

    func testAFriendsStampsStandBesideTheReaders() throws {
        let utc = try XCTUnwrap(TimeZone(identifier: "UTC"))
        let stats = FriendStats(deliveredCount: 12, averageDays: 3, stamps: [.first, .ten, .connected, .express],
                                countries: [FriendCountry(code: "CH", count: 9), FriendCountry(code: "DE", count: 1),
                                            FriendCountry(code: "FR", count: 2), FriendCountry(code: "US", count: 1)])
        func headings(_ comparison: FriendPassportComparison) -> [String] {
            comparison.groups.map { "\(FriendPassportComparison.heading($0.kind, nickname: "Mila", localizer: localizer)) \($0.stamps.count)" }
        }
        let copy = PassportStampCopy(localizer: localizer)
        // The reader has First arrival and Express arrival; Mila has those, Double digits and Well connected.
        let reader = FriendPassportComparison(stats: stats, book: PassportBook(parcels: [delivered(1, .dhl, "2026-09-03T12:00:00Z")], timeZone: utc), language: .en)
        XCTAssertEqual(headings(reader), ["You both have 2", "Only Mila 2"])
        XCTAssertEqual(reader.groups[0].stamps.map { copy.title($0.key) }, ["First arrival", "Express arrival"])
        XCTAssertEqual(reader.groups[1].stamps.map { copy.title($0.key) }, ["Double digits", "Well connected"])
        XCTAssertEqual(reader.groups[1].stamps.compactMap { FriendPassportComparison.progress($0, localizer: localizer) }, ["You’re at 1 of 10", "You’re at 1 of 3"])
        // One count runs through the stamps, then the countries, as they rise in.
        XCTAssertEqual(reader.groups.map(\.start), [0, 2])
        XCTAssertEqual(reader.countriesStart, 4)
        // Her countries, the most-visited first, then by name; the reader's parcel went through none of them.
        XCTAssertEqual(reader.countries.map(\.code), ["CH", "FR", "DE", "US"])
        XCTAssertEqual(reader.countries.map(\.name), ["Switzerland", "France", "Germany", "United States"])
        XCTAssertEqual(reader.common, 0)

        // With no parcels of the reader's, each of Mila's stamps is hers alone, with how far the reader is when it takes more than one.
        let nobody = FriendPassportComparison(stats: stats, book: PassportBook(parcels: [], timeZone: utc), language: .en)
        XCTAssertEqual(headings(nobody), ["Only Mila 4"])
        XCTAssertEqual(nobody.groups[0].stamps.map { FriendPassportComparison.progress($0, localizer: localizer) },
                       [nil, "You’re at 0 of 10", "You’re at 0 of 3", nil])

        // A reader in Switzerland has a stamp Mila lacks, and one of her countries.
        let traveller = PassportBook(parcels: [located(1, "2026-09-03T12:00:00Z", "Zürich, CH")], timeZone: utc)
        let mine = FriendPassportComparison(stats: stats, book: traveller, language: .en)
        XCTAssertEqual(mine.groups.map(\.kind), [.both, .theirs, .mine])
        XCTAssertEqual(mine.groups.last?.stamps.map(\.key), traveller.sharedStamps.map(\.rawValue).filter { !["first", "ten", "connected", "express"].contains($0) })
        XCTAssertEqual(mine.common, 1)
        XCTAssertEqual(localizer.text("friends.countriesBoth", ["count": mine.common]), "You both have 1")

        // Neither holding a shared stamp: no groups, and the friend's collection shows instead.
        XCTAssertTrue(FriendPassportComparison(stats: FriendStats(deliveredCount: 0, stamps: []), book: PassportBook(parcels: []), language: .en).groups.isEmpty)
    }

    /// The passport's three labels stand whole on the narrowest iPhone at the largest text size, in every language.
    func testThePassportsLabelsFitAtTheLargestTextSize() {
        let localizer = Localizer()
        let previousLanguage = localizer.language
        defer { localizer.language = previousLanguage }
        let largest = UIFont.preferredFont(forTextStyle: .footnote, compatibleWith: UITraitCollection(preferredContentSizeCategory: .accessibilityExtraExtraExtraLarge))
        let font = UIFont.systemFont(ofSize: largest.pointSize, weight: .semibold)
        for language in AppLanguage.allCases {
            localizer.language = language
            for key in ["passport.pages.countries", "passport.stamps", "passport.pages.numbers"] {
                let word = localizer.text(key)
                let width = (word as NSString).size(withAttributes: [.font: font]).width
                XCTAssertLessThanOrEqual(width * PassportPageLabels.least, 335 / 3 - 16, word)
            }
        }
    }

    /// A bubble too tall for its screen scrolls, so its first and last words can be read at the largest text size; one that
    /// fits stands still at its own height.
    @MainActor func testABubbleTallerThanItsScreenScrolls() async throws {
        let screen = CGRect(x: 0, y: 0, width: 300, height: 700)
        let explanation = "Dein erstes zugestelltes Paket. Der Anfang deines Reisepasses.\n\nGesammelt am 28. November 2026"
        func scrollView(_ view: UIView) -> UIScrollView? { view as? UIScrollView ?? view.subviews.lazy.compactMap(scrollView).first }
        for (size, scrolls) in [(DynamicTypeSize.large, false), (.accessibility5, true)] {
            let host = UIHostingController(rootView: PassportBubble(title: "Erste Ankunft", explanation: explanation).environment(\.dynamicTypeSize, size))
            let window = UIWindow(windowScene: try XCTUnwrap(UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }.first))
            window.frame = screen
            window.rootViewController = host
            window.isHidden = false
            defer { window.isHidden = true; window.rootViewController = nil }
            // What the bubble asks for is the whole of its words, whatever the screen then leaves it.
            let asked = host.sizeThatFits(in: CGSize(width: screen.width, height: .greatestFiniteMagnitude)).height
            for _ in 0..<40 where (scrollView(host.view) != nil) != scrolls { try await Task.sleep(for: .milliseconds(50)) }
            XCTAssertEqual(scrollView(host.view) != nil, scrolls, "\(size)")
            XCTAssertEqual(asked > screen.height, scrolls, "\(size): \(asked)")
            if let scroll = scrollView(host.view) { XCTAssertGreaterThan(scroll.contentSize.height, scroll.bounds.height, "\(size)") }
        }
    }

    // MARK: - Parcels

    static func parcel(id: UUID, label: String, carrier: CarrierID, archivedAt: String? = nil, createdAt: String = "2026-01-01T00:00:00Z", events: [TrackingEvent]) -> Parcel {
        Parcel(
            id: id,
            trackingNumber: "T\(id.uuidString.prefix(8))",
            label: label,
            carrier: carrier,
            createdAt: createdAt,
            expectedDelivery: nil,
            lastStatusText: nil,
            lastSyncedAt: nil,
            syncStatus: .ok,
            syncError: nil,
            trackingURL: nil,
            dpdPostcode: nil,
            carrierData: nil,
            archivedAt: archivedAt,
            notificationsMuted: false,
            trackingEvents: events
        )
    }
}


@MainActor
final class PassportTabDotTests: XCTestCase {
    private func view(_ frame: CGRect, _ subviews: UIView...) -> UIView {
        let view = UIView(frame: frame)
        subviews.forEach(view.addSubview)
        return view
    }

    private func label(_ text: String, _ frame: CGRect) -> UILabel {
        let label = UILabel(frame: frame)
        label.text = text
        return label
    }

    func testOnABarThatDrawsItsItemsTwiceTheDotStandsBesideBothByTheSymbolOfTheCopyDrawnLast() throws {
        // The iPhone's bar draws its items twice, the copy under its lens first, both through its glass, which would turn
        // the dot black: it stands in the view that holds both, by the symbol drawn last.
        func button() -> (UIView, UIImageView) {
            let symbol = UIImageView(frame: CGRect(x: 34.3, y: 5.7, width: 25.3, height: 28.7))
            let titles = view(CGRect(x: 0, y: 0, width: 94, height: 54), label("Passport", CGRect(x: 24.7, y: 35, width: 44.7, height: 12)))
            return (view(CGRect(x: 90, y: 4, width: 94, height: 54), symbol, titles), symbol)
        }
        let (under, _) = button()
        let (over, symbol) = button()
        let others = view(CGRect(x: 4, y: 4, width: 94, height: 54), UIImageView(frame: CGRect(x: 32, y: 6, width: 29, height: 28)),
                          label("Deliveries", CGRect(x: 22, y: 35, width: 50, height: 12)))
        let bar = view(CGRect(x: 0, y: 0, width: 274, height: 62), view(CGRect(x: 0, y: 0, width: 274, height: 62), under),
                       view(CGRect(x: 0, y: 0, width: 274, height: 62), others, over))
        let target = try XCTUnwrap(PassportTabDotPlacement.target(in: [bar], title: "Passport"))
        XCTAssertTrue(target.view === bar)
        let corner = symbol.convert(CGPoint(x: 25.3 + 1.5, y: 2.5), to: bar)
        XCTAssertEqual(corner.x, 90 + 34.3 + 25.3 + 1.5, accuracy: 0.001)
        XCTAssertEqual(target.frame.midX, corner.x, accuracy: 0.001)
        XCTAssertEqual(target.frame.midY, corner.y, accuracy: 0.001)
        XCTAssertEqual(target.frame.size, CGSize(width: 10, height: 10))
        XCTAssertEqual(target.mask, [])
    }

    func testOnTheIPadsBarOfWordsTheDotStandsJustAfterTheWordOutsideTheGlass() throws {
        // The iPad's bar holds its items in a glass view, which would turn the dot black: it stands in what holds that.
        let words = label("Passport", CGRect(x: 16, y: 8, width: 69.5, height: 20.5))
        let item = view(CGRect(x: 0, y: 0, width: 101.5, height: 36), view(CGRect(x: 0, y: 0, width: 101.5, height: 36)), words)
        let glass = UIVisualEffectView(effect: UIBlurEffect(style: .regular))
        glass.frame = CGRect(x: 361.75, y: 0, width: 308.5, height: 44)
        glass.contentView.addSubview(view(CGRect(x: 4, y: 0, width: 300.5, height: 44), view(CGRect(x: 108.5, y: 4, width: 101.5, height: 36), item)))
        let bar = view(CGRect(x: 0, y: 32, width: 1032, height: 44), glass)
        let target = try XCTUnwrap(PassportTabDotPlacement.target(in: [bar], title: "Passport"))
        XCTAssertTrue(target.view === bar)
        // Its left edge 1.5 after the word, its centre 4 under the label's top.
        XCTAssertEqual(target.frame.minX, 361.75 + 4 + 108.5 + 16 + 69.5 + 1.5, accuracy: 0.001)
        XCTAssertEqual(target.frame.midY, 4 + 8 + 4, accuracy: 0.001)
        XCTAssertEqual(target.mask, [])
    }

    func testRightToLeftTheDotStandsBeforeTheSymbolAndNowhereWithoutTheTab() {
        let symbol = UIImageView(frame: CGRect(x: 0, y: 0, width: 25, height: 28))
        symbol.semanticContentAttribute = .forceRightToLeft
        let target = PassportTabDotPlacement.target(on: symbol, by: CGPoint(x: 1.5, y: 2.5))
        XCTAssertEqual(target.frame.midX, -1.5, accuracy: 0.001)
        XCTAssertEqual(target.mask, [.flexibleRightMargin, .flexibleBottomMargin])

        // No label reads the title, or the one that does is hidden: no place, and the tab keeps the system's dot.
        let hidden = label("Passport", CGRect(x: 0, y: 0, width: 40, height: 12))
        hidden.isHidden = true
        XCTAssertNil(PassportTabDotPlacement.target(in: [view(.zero, label("Friends", .zero), hidden)], title: "Passport"))
    }

    func testTheDotStandsOnTheTabViewsOwnBarNotOnAScreensTitleAndGoesWithIt() async throws {
        final class Model: ObservableObject {
            @Published var shows = true
            @Published var placed = false
        }
        struct Tabs: View {
            @ObservedObject var model: Model
            @State private var selection = 0
            var body: some View {
                TabView(selection: $selection) {
                    // The chosen screen has a title that reads as the tab's: the dot is never put there.
                    Tab("Deliveries", systemImage: "shippingbox.fill", value: 0) { NavigationStack { List { Text("A") }.navigationTitle("Passport") } }
                    Tab("Passport", systemImage: "book.closed.fill", value: 1) { Color.clear }
                    Tab("Friends", systemImage: "person.2.fill", value: 2) { Color.clear }
                }
                .background(PassportTabDot(title: "Passport", shows: model.shows, reduceMotion: false, placed: $model.placed))
            }
        }
        let scene = try XCTUnwrap(UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }.first)
        let model = Model()
        let window = UIWindow(windowScene: scene)
        window.rootViewController = UIHostingController(rootView: Tabs(model: model))
        window.isHidden = false
        defer { window.isHidden = true }
        func dots(in view: UIView) -> [PassportTabDotView] { [view as? PassportTabDotView].compactMap { $0 } + view.subviews.flatMap(dots) }
        // The dot stands as the bar is read; `placed` is told after that update.
        for _ in 0..<20 where dots(in: window).isEmpty || !model.placed { try await Task.sleep(for: .milliseconds(100)) }

        let dot = try XCTUnwrap(dots(in: window).first)
        XCTAssertEqual(dots(in: window).count, 1)
        XCTAssertTrue(model.placed)
        let bars = try XCTUnwrap(PassportTabDotPlacement.bars(in: window))
        XCTAssertTrue(bars.contains { dot.isDescendant(of: $0) })
        // By the symbol, or on the iPad's bar of words by the label, of the copy drawn last; beside the copies, never
        // in one, where the bar draws two.
        func labels(in view: UIView) -> [UILabel] { [view as? UILabel].compactMap { $0 } + view.subviews.flatMap(labels) }
        let copies = bars.flatMap(labels).filter { $0.text == "Passport" && !$0.isHidden }
        let label = try XCTUnwrap(copies.last)
        let host = try XCTUnwrap(dot.superview)
        if copies.count > 1 { XCTAssertTrue(copies.allSatisfy { $0.isDescendant(of: host) }) }
        let symbol = [label.superview, label.superview?.superview].compactMap { $0 }.lazy
            .compactMap { $0.subviews.first { $0 is UIImageView && !$0.isHidden } }.first
        let corner = if let symbol {
            symbol.convert(CGPoint(x: symbol.bounds.maxX + 1.5, y: symbol.bounds.minY + 2.5), to: host)
        } else {
            label.convert(CGPoint(x: label.bounds.maxX + 6.5, y: label.bounds.minY + 4), to: host)
        }
        // Never under the glass that would turn it the colour of the symbols.
        XCTAssertFalse(sequence(first: host, next: \.superview).contains { $0 is UIVisualEffectView })
        XCTAssertEqual(symbol == nil, UIDevice.current.userInterfaceIdiom == .pad)
        XCTAssertEqual(dot.frame.midX, corner.x, accuracy: 0.5)
        XCTAssertEqual(dot.frame.midY, corner.y, accuracy: 0.5)

        model.shows = false
        for _ in 0..<20 where !dots(in: window).isEmpty { try await Task.sleep(for: .milliseconds(100)) }
        XCTAssertTrue(dots(in: window).isEmpty)
        XCTAssertTrue(model.placed)
    }
}
