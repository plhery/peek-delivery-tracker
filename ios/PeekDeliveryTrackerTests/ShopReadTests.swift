import ImageIO
import WebKit
import XCTest
@testable import PeekDeliveryTracker

/// A read of Amazon's site: the orders page and the next ones, then the Track pages of the newest packages but those
/// Peek follows without the phone, each read once it has loaded, and again while it builds itself, in a page the read's
/// screen holds; the packages offered to pick, those on their way ticked, and those the reader was never shown added by
/// the read itself; Add adds the others as the shop's parcels, by the share link the shop gave for one only the phone
/// could follow, sends what the Track page said of one the phone follows and keeps an order not shipped yet. A page the reader doesn't recognise in time fails; a sign-in or check stops the read. The
/// pages are fakes answering what the reader would, and the shared fixtures (shared/shop-import/fixtures/amazon) under a
/// made-up address for the reader itself. A read that fails reports the census of the last page it saw; where the
/// shop's rules ask for pages, the page is sent masked, with its picture. Android's is ui/settings/ShopReadTest.kt.
@MainActor
final class ShopReadTests: XCTestCase {
    /// The rules the repository serves (shared/shop-import/amazon.json), as served and as read.
    private static let served: String = {
        let root = URL(fileURLWithPath: #filePath).deletingLastPathComponent().deletingLastPathComponent().deletingLastPathComponent()
        return try! String(contentsOf: root.appendingPathComponent("shared/shop-import/amazon.json"), encoding: .utf8)
    }()

    private static func rules(_ served: String) -> ShopImportRules {
        ShopTestSigning.rules(served)
    }

    private let account = UUID(uuidString: "00000000-0000-4000-8000-000000000007")!

    /// Each test starts without the share links an earlier test was given.
    override func setUp() async throws {
        ShopRead.links = [:]
    }

    /// A page that answers, once each address has loaded, what the reader would read there: nil never loads.
    private final class AnswerPage: ShopWebPage {
        weak var owner: ShopRead?
        let answers: (URL) -> String?
        var loads: [URL] = []
        var scripts: [String] = []
        /// Addresses the shop answers with an HTTP error.
        var errors: Set<URL> = []
        /// Pages that build themselves once loaded, by a part of their address: what the reader reads there, in turn,
        /// before what `answers` says.
        var building: [String: [String]] = [:]
        /// What the reader answers asked to mask the page, by address: nil answers as for a read.
        var sampled: ((URL) -> String?)?
        /// What each check of the masked page answers in turn, then "masked".
        var checks: [String] = []
        /// What the reader answers asked for a share link, by address: nil answers as for a read.
        var sharing: ((URL) -> String?)?
        /// What the shop's answer to a share link reads in turn, by a part of the Track page's address, the last again.
        var shared: [String: [String?]] = [:]
        /// The page's picture.
        var image: CGImage?
        /// How many times the page was masked.
        var samples = 0
        /// Pages that never finish loading their pictures, by a part of their address.
        var unfinished: [String] = []
        /// Addresses whose page doesn't come, or is an error's, and why.
        var failures: [URL: ShopReadFailure] = [:]
        private(set) var failure: ShopReadFailure?
        private var current: URL?

        init(_ answers: @escaping (URL) -> String?) { self.answers = answers }

        func load(_ url: URL) {
            loads.append(url)
            current = url
            failure = failures[url]
            guard failure != nil || answers(url) != nil else { return }
            let finishes = !unfinished.contains { url.absoluteString.contains($0) }
            Task { @MainActor [weak self, errors, failure] in
                switch failure?.reason {
                case .offSite: self?.owner?.refused()
                case .network: self?.owner?.loadFailed()
                default:
                    self?.owner?.at(url, error: errors.contains(url) || failure?.reason == .http)
                    if finishes { self?.owner?.finished(url) }
                }
            }
        }

        func reload() {}

        func evaluate(_ script: String) async -> String? {
            scripts.append(script)
            guard let current else { return nil }
            if script == ShopReading.masked { return checks.isEmpty ? "masked" : checks.removeFirst() }
            if script == ShopReading.shared {
                guard let part = shared.keys.first(where: { current.absoluteString.contains($0) }),
                      let answers = shared[part], let first = answers.first else { return nil }
                if answers.count > 1 { shared[part]?.removeFirst() }
                return first
            }
            if script.contains(",{share:"), let sharing { return sharing(current) }
            if script.contains("{sample:true}"), let sampled {
                samples += 1
                return sampled(current)
            }
            if let part = building.keys.first(where: { current.absoluteString.contains($0) }),
               let first = building[part]?.first {
                building[part]?.removeFirst()
                return first
            }
            return answers(current)
        }

        func picture() async -> CGImage? { image }
    }

    /// Amazon's pages for the made-up orders of ShopReadingTests: the orders page and the next one, with none, then each
    /// package's Track page.
    private static func pages(orders: String = ShopReadingTests.ordersJSON, skipping: String? = nil) -> (URL) -> String? {
        { url in
            if url.path == "/your-orders/orders" { return url.query?.contains("startIndex=10") == true ? noMore : orders }
            let query = url.query ?? ""
            if let skipping, query.contains(skipping) { return nil }
            if query.contains("SynthShip01") { return ShopReadingTests.amazonDelivered }
            if query.contains("SynthShip02") { return ShopReadingTests.upsOutForDelivery }
            if query.contains("SynthShip03") { return ShopReadingTests.notShipped }
            return nil
        }
    }

    /// An orders page without orders.
    private static let noMore = #"{"schema":1,"page":"orders","understood":true,"orders":[]}"#

    private func read(_ page: ShopWebPage, timeout: Duration = .seconds(5), slow: Duration = ShopReading.slowPage,
                      served: String = ShopReadTests.served,
                      imports: ShopImports? = nil, asksCheck: Bool = true, checked: Bool = false,
                      now: @escaping () -> Date = Date.init) -> ShopRead {
        let rules = Self.rules(served)
        let site = rules.sites.first { $0.site == "amazon.fr" }!
        let read = ShopRead(rules: rules, site: site, account: account, served: served, reader: "(function () { return {}; })",
                            imports: imports, pageTimeout: timeout, slowPage: slow, asksCheck: asksCheck, checked: checked, now: now)
        (page as? AnswerPage)?.owner = read
        read.page = page
        return read
    }

    private func list(_ read: ShopRead, file: StaticString = #filePath, line: UInt = #line) throws -> ShopPickList {
        guard case .picking(let list) = read.state else {
            XCTFail("The pick list, not \(read.state)", file: file, line: line)
            throw CancellationError()
        }
        return list
    }

    /// A fake of ParcelStore's adding: what it was asked, and the parcels it answers, followed by the server unless
    /// `unsupported` names them.
    private final class Added {
        var parcels: [(number: String, label: String, site: String, order: UUID?, url: String?, delivered: Bool, parcel: Parcel)] = []
        var orders: [ParcelOrder] = []
        /// The orders given a parcel in Peek already, with the shop's site; the parcels that can take no order's place.
        var joins: [(parcel: Parcel, order: UUID, site: String)] = []
        var refused: Set<UUID> = []
        var orderDetails: [ShopOrderDetails] = []
        var readings: [(UUID, ShopReadingRequest)] = []
        var numbered: [String] = []
        var unsupported: Set<String> = []
        var keepFailure: Error?
        var addFailure: Error?
        /// A failure whatever is added or followed by a link throws.
        var linkFailure: Error?
        /// The parcels share links name, by link; the links read; parcels added by them, by site; links that failed.
        var links: [String: ShopLinkOutcome.Found] = [:]
        var linksRead: [String] = []
        var shared: [String] = []
        var shareFailed: [String] = []
        var shareNumbered: [String] = []
        var shareRead: [String] = []
        /// The parcels in Peek given a share link, with the carrier that follows it, and the sites counted.
        var followed: [(parcel: Parcel, carrier: CarrierID, link: String)] = []
        var linked: [String] = []
        /// The parcels described, what was written on them, the sites counted; a failure each describing throws.
        var descriptions: [(parcel: Parcel, change: ShopDescription)] = []
        var describedSites: [String] = []
        var describeFailure: Error?
        /// The sites of the lines a read added by itself.
        var automatic: [String] = []
        /// How long each read took and what it opened, by site.
        var readTimes: [String] = []

        var adder: ShopRead.Adder {
            ShopRead.Adder(
                add: { [self] number, label, carrier, site, order, url, delivered in
                    if let addFailure { throw addFailure }
                    if url != nil, let linkFailure { throw linkFailure }
                    let parcel = Parcel(id: UUID(), trackingNumber: number, label: label, carrier: carrier,
                                        createdAt: "2026-12-13T10:00:00Z",
                                        syncStatus: unsupported.contains(number) ? .unsupported : .pending,
                                        notificationsMuted: false)
                    parcels.append((number, label, site, order, url, delivered, parcel))
                    return parcel
                },
                joins: { [self] parcel, _ in !refused.contains(parcel.id) },
                join: { [self] parcel, order, site in
                    joins.append((parcel, order.id, site))
                    return parcel
                },
                keepOrder: { [self] label, details in
                    if let keepFailure { throw keepFailure }
                    orderDetails.append(details)
                    let order = ParcelOrder(id: UUID(), label: label, createdAt: "2026-12-13T10:00:00Z")
                    orders.append(order)
                    return order
                },
                reading: { [self] parcel, value in readings.append((parcel, value)) },
                numbered: { [self] site in numbered.append(site) },
                link: { [self] link in
                    linksRead.append(link)
                    return links[link]
                },
                shared: { [self] site in shared.append(site) },
                shareNumbered: { [self] site in shareNumbered.append(site) },
                shareRead: { [self] site in shareRead.append(site) },
                follow: { [self] parcel, carrier, link in
                    if let linkFailure { throw linkFailure }
                    followed.append((parcel, carrier, link))
                },
                linked: { [self] site in linked.append(site) },
                shareFailed: { [self] why in shareFailed.append(why) },
                describe: { [self] parcel, change in
                    if let describeFailure { throw describeFailure }
                    descriptions.append((parcel, change))
                },
                described: { [self] site in describedSites.append(site) },
                readTime: { [self] site, said in readTimes.append("\(site) \(said)") },
                automatic: { [self] site in automatic.append(site) }
            )
        }
    }

    /// Defaults of a suite of the test's own, emptied.
    private func defaults() -> UserDefaults {
        let name = "ShopReadTests.\(name)"
        let defaults = UserDefaults(suiteName: name)!
        defaults.removePersistentDomain(forName: name)
        return defaults
    }

    func testAReadOffersThePackagesAndAddsThoseTicked() async throws {
        let page = AnswerPage(Self.pages())
        let read = read(page)
        let outcome = await read.run(inPeek: [])
        XCTAssertEqual(outcome, .read)
        XCTAssertEqual(read.outcome, .read)
        XCTAssertEqual(read.progress, 1)

        // The orders, the next orders page, then the Track pages, each read for amazon.fr with the rules as served.
        XCTAssertEqual(page.loads.first, read.start)
        XCTAssertEqual(page.loads.dropFirst().first?.query?.contains("startIndex=10"), true)
        XCTAssertEqual(page.loads.dropFirst(2).map { $0.query?.contains("SynthShip0") }, [true, true, true])
        XCTAssertEqual(page.loads.count, 5)
        XCTAssertTrue(!page.scripts.isEmpty && page.scripts.allSatisfy { $0.contains(#""amazon.fr""#) && $0.contains(#""shop": "amazon""#) })

        // On their way and not shipped ticked; delivered not; the e-book can't be.
        let list = try list(read)
        let kettle = list.onTheWay[0].picks[0]
        let filters = list.onTheWay[0].picks[1]
        let lamp = list.onTheWay[1].picks[0]
        let book = list.delivered[0].picks[0]
        XCTAssertFalse(read.ticked(kettle))
        XCTAssertTrue(read.ticked(filters))
        XCTAssertTrue(read.ticked(lamp))
        XCTAssertFalse(read.ticked(book))
        XCTAssertEqual(read.picked(list).count, 2)

        read.tick(filters, false)
        XCTAssertEqual(read.picked(list).count, 1)
        read.tick(book, true)
        XCTAssertFalse(read.ticked(book), "Nothing to track can't be ticked")
        read.tickAll(list)
        XCTAssertEqual(read.picked(list).map(\.pick.key), [kettle.key, filters.key, lamp.key])

        let added = Added()
        added.unsupported = ["TBA312345678901"]
        let (count, failure) = await read.add(list, with: added.adder)
        XCTAssertEqual(count, 3)
        XCTAssertNil(failure)
        XCTAssertEqual(added.parcels.map(\.number), ["TBA312345678901", "1Z999AA10123456784"])
        XCTAssertEqual(added.parcels.map(\.site), ["amazon.fr", "amazon.fr"])
        XCTAssertEqual(added.parcels.map(\.label), ["Bouilloire électrique 1,7 L", "2 items: Filtres à eau"])
        XCTAssertEqual(added.parcels.map(\.delivered), [true, false], "The kettle arrived, the shop says")
        XCTAssertEqual(added.parcels.map(\.parcel.carrier)[1], .ups)
        // Only the parcel the server can't follow gets what its Track page said.
        XCTAssertEqual(added.readings.count, 1)
        let (id, reading) = try XCTUnwrap(added.readings.first)
        XCTAssertEqual(id, added.parcels[0].parcel.id)
        XCTAssertEqual(reading.site, "amazon.fr")
        XCTAssertEqual(reading.rulesVersion, read.rules.version)
        XCTAssertEqual(reading.status?.stage, .delivered)
        // The lamp, not shipped yet, is kept as an order.
        XCTAssertEqual(added.orders.map(\.label), ["Lampe de bureau LED"])
        // With its shop, its number there, the day it was placed, and its Track page's "shipping soon" as being prepared.
        XCTAssertEqual(added.orderDetails, [ShopOrderDetails(shop: "Amazon", orderedOn: "2026-12-12", stage: .preparing,
                                                             number: "402-0000000-0000002")])
        XCTAssertEqual(added.parcels.map(\.order), [nil, nil])
        // What went in shows as Already in Peek: nothing is left to add.
        XCTAssertEqual(read.done, [kettle.key, filters.key, lamp.key])
        XCTAssertTrue(read.picked(list).isEmpty)
        XCTAssertFalse(read.adding)
    }

    /// While it reads, a read's list fills in: the orders pages' lines, then each Track page's as it is read, counted
    /// found once on their way or not shipped yet; the list it ends with takes its place.
    func testAReadsListFillsInAsItReads() async throws {
        final class Seen {
            weak var read: ShopRead?
            var tracks: Set<URL> = []
            var found: [Int] = []
        }
        let seen = Seen()
        let pages = Self.pages()
        // As each Track page loads (the first ask of its address), what the read shows so far.
        let page = AnswerPage { url in
            if url.query?.contains("SynthShip0") == true, seen.tracks.insert(url).inserted, let read = seen.read {
                seen.found.append(read.partial.map { ShopReading.sections($0, added: read.became).found } ?? -1)
            }
            return pages(url)
        }
        let read = read(page)
        seen.read = read
        XCTAssertNil(read.partial)
        let outcome = await read.run(inPeek: [])
        XCTAssertEqual(outcome, .read)
        // Nothing before a Track page is read; the delivered kettle counts none; the filters on their way one.
        XCTAssertEqual(seen.found, [0, 0, 1])
        XCTAssertNil(read.partial)
        XCTAssertEqual(ShopReading.sections(try list(read), added: read.became).found, 2)
    }

    /// An Add says how far it is, line by line; the day's lookups spent stop it, as the rest would fail alike.
    func testAnAddShowsHowFarItIsAndStopsWhenTheDaysLookupsAreSpent() async throws {
        let read = read(AnswerPage(Self.pages()))
        _ = await read.run(inPeek: [])
        let list = try list(read)
        read.tickAll(list)
        let added = Added()
        var adder = added.adder
        let add = adder.add
        var steps: [String] = []
        adder.add = { number, label, carrier, site, order, url, delivered in
            steps.append("\(read.addingDone)/\(read.addingOf)")
            return try await add(number, label, carrier, site, order, url, delivered)
        }
        let (count, failure) = await read.add(list, with: adder)
        XCTAssertNil(failure)
        XCTAssertEqual(count, 3)
        XCTAssertEqual(steps, ["0/3", "1/3"])
        XCTAssertEqual(read.addingDone, 3)

        let spent = self.read(AnswerPage(Self.pages()))
        _ = await spent.run(inPeek: [])
        let again = try self.list(spent)
        spent.tickAll(again)
        let refused = Added()
        refused.addFailure = DeviceLookupsSpent()
        let (none, why) = await spent.add(again, with: refused.adder)
        XCTAssertEqual(none, 0)
        XCTAssertTrue(why is DeviceLookupsSpent)
        XCTAssertTrue(refused.orders.isEmpty, "Nothing more is tried")
        XCTAssertEqual(spent.picked(again).count, 3, "Each stays ticked")
    }

    /// A guest's lookups go 6 a minute: the seventh waits for the first to be a minute old. One the service turns away
    /// for now tries again after the wait it asks, at most a minute, twice at most.
    func testAGuestsLookupsGoSixAMinuteAndTryAgainWhenTurnedAway() async throws {
        var clock = Date(timeIntervalSince1970: 1_800_000_000)
        var waits: [TimeInterval] = []
        let pace = ShopLookupPace(now: { clock }, sleep: { waits.append($0); clock += $0 })
        for _ in 0..<8 {
            _ = try await pace.run { clock += 1 }
        }
        XCTAssertEqual(waits, [54], "The seventh, at 6 s, waits until the first is a minute old")

        let busy = ShopLookupPace(now: { clock }, sleep: { waits.append($0); clock += $0 })
        waits = []
        var tries = 0
        let value = try await busy.run { () async throws -> String in
            tries += 1
            if tries < 3 { throw DeliveryAPIError.rateLimited(5) }
            return "added"
        }
        XCTAssertEqual(value, "added")
        XCTAssertEqual(waits, [5, 5])

        let full = ShopLookupPace(now: { clock }, sleep: { waits.append($0); clock += $0 })
        waits = []
        tries = 0
        do {
            _ = try await full.run { () async throws -> Int in
                tries += 1
                throw DeliveryAPIError.rateLimited(500)
            }
            XCTFail("Turned away three times")
        } catch DeliveryAPIError.rateLimited {}
        XCTAssertEqual(tries, 3)
        XCTAssertEqual(waits, [60, 60])

        let spent = ShopLookupPace(now: { clock }, sleep: { waits.append($0); clock += $0 })
        waits = []
        tries = 0
        do {
            _ = try await spent.run { () async throws -> Int in
                tries += 1
                throw DeviceLookupsSpent()
            }
            XCTFail("Spent")
        } catch is DeviceLookupsSpent {}
        XCTAssertEqual(tries, 1)
        XCTAssertEqual(waits, [])
    }

    func testANumberInPeekIsGreyedAndNotTicked() async throws {
        let read = read(AnswerPage(Self.pages()))
        _ = await read.run(inPeek: [ShopReading.number("1Z 999 AA1 0123456784")])
        let list = try list(read)
        let filters = list.onTheWay[0].picks[1]
        XCTAssertEqual(filters.kind, .inPeek)
        XCTAssertFalse(read.ticked(filters))
        XCTAssertEqual(read.picked(list).map(\.pick.kind), [.notShipped])
    }

    func testALineThatCantBeAddedStaysTickedAndSaysWhy() async throws {
        let read = read(AnswerPage(Self.pages()))
        _ = await read.run(inPeek: [])
        let list = try list(read)
        let added = Added()
        added.keepFailure = URLError(.notConnectedToInternet)
        let (count, failure) = await read.add(list, with: added.adder)
        XCTAssertEqual(count, 1)
        XCTAssertEqual((failure as? URLError)?.code, .notConnectedToInternet)
        XCTAssertEqual(added.parcels.map(\.number), ["1Z999AA10123456784"])
        XCTAssertEqual(read.picked(list).map(\.pick.kind), [.notShipped])
    }

    func testNothingToPickSaysSo() async {
        let ebook = #"""
            {"schema":1,"page":"orders","understood":true,"orders":[
              {"order":"D01-0000000-0000003","placed":"2026-12-02","items":["Livre numérique : Un roman inventé"],"packages":[],"nothing":true}]}
            """#
        let page = AnswerPage(Self.pages(orders: ebook))
        let read = read(page)
        let outcome = await read.run(inPeek: [])
        XCTAssertEqual(outcome, .nothing)
        XCTAssertEqual(read.state, .nothing)
        XCTAssertEqual(page.loads, [read.start])
    }

    func testAnOrdersPageTheReaderDoesntUnderstandInTimeFails() async {
        let page = AnswerPage(Self.pages(orders: Self.unbuilt("orders")))
        let read = read(page, timeout: .seconds(1))
        let outcome = await read.run(inPeek: [])
        XCTAssertEqual(outcome, .notUnderstood)
        XCTAssertEqual(read.state, .failed)
        // Read as it loaded, then again until the deadline.
        XCTAssertEqual(page.loads, [read.start])
        XCTAssertGreaterThan(page.scripts.count, 1)
    }

    /// The orders page and a Track page that a shop's script fills in after they have loaded: each is read again every
    /// half second, without loading it again, until the reader understands it.
    func testAPageThatBuildsItselfIsReadAgainUntilTheReaderUnderstandsIt() async throws {
        let page = AnswerPage(Self.pages())
        page.building = ["/your-orders/orders": [Self.unbuilt("orders"), Self.unbuilt("orders")],
                         "SynthShip02": [Self.unbuilt("track")]]
        let read = read(page)
        let outcome = await read.run(inPeek: [])
        XCTAssertEqual(outcome, .read)
        XCTAssertEqual(page.loads.count, 5)
        // The orders page read three times, the next once, the UPS package's Track page twice, the two others once,
        // and the lamp, not shipped yet, asked once for its share link.
        XCTAssertEqual(page.scripts.count, 3 + 1 + 2 + 1 + 1 + 1)
        XCTAssertTrue(page.building.values.allSatisfy(\.isEmpty))
        // The UPS package, read once its Track page showed it.
        let list = try list(read)
        XCTAssertEqual(list.onTheWay[0].picks[1].number, "1Z999AA10123456784")
        XCTAssertEqual(list.onTheWay[0].picks[1].carrier, "UPS")
    }

    /// A page waiting to be read again still hears the shop's next page: one that loads as an error fails the read at
    /// once, which the reading again alone would have read as not understood at the deadline.
    func testAPageLoadedWhileOneBuildsItselfIsReadAsItLoads() async throws {
        let page = AnswerPage { _ in Self.unbuilt("orders") }
        let read = read(page, timeout: .seconds(2))
        let running = Task { await read.run(inPeek: []) }
        while page.scripts.isEmpty { await Task.yield() }
        let start = try XCTUnwrap(read.start)
        read.at(start, error: true)
        read.finished(start)
        let outcome = await running.value
        XCTAssertEqual(outcome, .failed)
        XCTAssertEqual(read.state, .failed)
    }

    /// What the reader answers on an orders or Track page whose orders aren't there yet.
    private static func unbuilt(_ page: String) -> String {
        #"{"schema":1,"page":"\#(page)","understood":false}"#
    }

    func testAnErrorPageOrAPageThatNeverLoadsFails() async {
        let page = AnswerPage(Self.pages())
        page.errors = [read(page).start!]
        let errored = read(page)
        let erroredOutcome = await errored.run(inPeek: [])
        XCTAssertEqual(erroredOutcome, .failed)
        XCTAssertEqual(errored.state, .failed)

        let never = read(AnswerPage { _ in nil }, timeout: .milliseconds(100))
        let neverOutcome = await never.run(inPeek: [])
        XCTAssertEqual(neverOutcome, .failed)
        XCTAssertEqual(never.state, .failed)
    }

    /// A page kept loading, by a picture that never comes, is read as it stands once it is slow.
    func testAPageStillLoadingIsReadAsItStands() async throws {
        let page = AnswerPage(Self.pages())
        page.unfinished = ["/your-orders/orders"]
        page.building = ["/your-orders/orders": [Self.unbuilt("orders")]]
        let read = read(page, slow: .milliseconds(50))
        let outcome = await read.run(inPeek: [])
        XCTAssertEqual(outcome, .read)
        XCTAssertEqual(page.loads.filter { $0 == read.start }.count, 1)
        XCTAssertTrue(try XCTUnwrap(page.scripts.first).contains("document.readyState"))
        XCTAssertNil(read.pageFailure)
    }

    /// One that shows no orders yet as it loads may be about to: it is read again, and is without any at the deadline.
    func testAPageStillLoadingWithoutOrdersWaitsForThem() async {
        let page = AnswerPage { _ in Self.noMore }
        page.unfinished = ["/your-orders/orders"]
        let read = read(page, timeout: .seconds(1), slow: .milliseconds(50))
        let outcome = await read.run(inPeek: [])
        XCTAssertEqual(outcome, .nothing)
        XCTAssertGreaterThan(page.scripts.count, 1)
    }

    /// A page still loading at the deadline that the reader doesn't recognise says how it is built and where it was slow;
    /// one that never came, that it was.
    func testAPageThatNeverLoadsFailsAsSlow() async {
        let page = AnswerPage { _ in Self.refusal }
        page.unfinished = ["/your-orders/orders"]
        let read = read(page, timeout: .milliseconds(300), slow: .milliseconds(50))
        let outcome = await read.run(inPeek: [])
        XCTAssertEqual(outcome, .failed)
        XCTAssertEqual(read.report(.failed).failure, ShopReadFailure(reason: .slow, host: "www.amazon.fr"))
        XCTAssertEqual(read.report(.failed).census?.elements, 43)

        let never = self.read(AnswerPage { _ in nil }, timeout: .milliseconds(100))
        _ = await never.run(inPeek: [])
        XCTAssertEqual(never.report(.failed).failure, ShopReadFailure(reason: .slow))
        XCTAssertNil(never.report(.failed).census)
        XCTAssertNil(never.report(.read).failure)
    }

    /// Sent off the shop's site, or without a connection, the read ends at once and says which.
    func testAPageThatDoesntComeEndsTheReadAtOnce() async throws {
        for failure in [ShopReadFailure(reason: .offSite, host: "login.example"),
                        ShopReadFailure(reason: .network, code: NSURLErrorNotConnectedToInternet)] {
            let page = AnswerPage { _ in nil }
            let read = read(page, timeout: .seconds(60))
            page.failures = [try XCTUnwrap(read.start): failure]
            let outcome = await read.run(inPeek: [])
            XCTAssertEqual(outcome, .failed)
            XCTAssertEqual(read.report(.failed).failure, failure)
        }
    }

    /// A page the shop answers with an error fails, with its status and how it is built; one that is the shop's check or
    /// its sign-in stops the read as any does.
    func testAnErrorPageSaysWhatItIs() async throws {
        let broken = ShopReadFailure(reason: .http, status: 503)
        for (answer, expected) in [(Self.refusal, ShopReadResultRequestOutcome.failed),
                                   (#"{"schema":1,"page":"check","understood":true}"#, .check),
                                   (#"{"schema":1,"page":"signIn","understood":true}"#, .signedOut)] {
            let page = AnswerPage { _ in answer }
            let read = read(page)
            page.failures = [try XCTUnwrap(read.start): broken]
            let outcome = await read.run(inPeek: [])
            XCTAssertEqual(outcome, expected)
            XCTAssertEqual(read.report(expected).failure, expected == .failed ? broken : nil)
            XCTAssertEqual(read.report(expected).census?.elements, expected == .failed ? 43 : nil)
        }
    }

    /// Orders the shop refuses (403) are its check, which only the reader answers on the shop's own page; refused again
    /// right after they did, or with no screen to show it on, the read failed, with the refusal.
    func testOrdersTheShopRefusesAreItsCheckForTheReaderToAnswer() async throws {
        let refused = ShopReadFailure(reason: .http, status: 403)
        for (asksCheck, checked, expected) in [(true, false, ShopReadResultRequestOutcome.check), (true, true, .failed), (false, false, .failed)] {
            let page = AnswerPage { _ in Self.refusal }
            let read = read(page, asksCheck: asksCheck, checked: checked)
            page.failures = [try XCTUnwrap(read.start): refused]
            let outcome = await read.run(inPeek: [])
            XCTAssertEqual(outcome, expected)
            XCTAssertEqual(read.state, expected == .check ? .check : .failed)
            XCTAssertEqual(page.loads.count, 1)
            XCTAssertEqual(read.report(expected).failure, expected == .check ? nil : refused)
        }
        // The shop's sign-in is still its sign-in, refused or not.
        let page = AnswerPage { _ in #"{"schema":1,"page":"signIn","understood":true}"# }
        let read = read(page)
        page.failures = [try XCTUnwrap(read.start): refused]
        let outcome = await read.run(inPeek: [])
        XCTAssertEqual(outcome, .signedOut)
    }

    /// A page that isn't the orders', such as the shop's error page: how it is built, made up.
    private static let refusal = #"""
    {"schema":1,"page":"other","understood":true,"census":{"page":"other","host":"www.amazon.fr","path":"/your-orders/orders",
     "elements":43,"fingerprint":"9f8e7d6c","selectors":[],"links":[]}}
    """#

    func testATrackPageThatDoesntLoadWaitsForTheNextRead() async throws {
        let read = read(AnswerPage(Self.pages(skipping: "SynthShip02")), timeout: .milliseconds(100))
        let readOutcome = await read.run(inPeek: [])
        XCTAssertEqual(readOutcome, .read)
        let list = try list(read)
        // The filters' package, not read, is left out; its order, delivered otherwise, goes under Delivered.
        XCTAssertEqual(list.picks.map(\.number), [nil, "TBA312345678901", nil])
        XCTAssertEqual(list.picks.map(\.kind), [.notShipped, .delivered, .nothing])
    }

    func testASignInOrCheckPageStopsTheRead() async {
        let signIn = read(AnswerPage { _ in #"{"schema":1,"page":"signIn","understood":true}"# })
        let signInOutcome = await signIn.run(inPeek: [])
        XCTAssertEqual(signInOutcome, .signedOut)
        XCTAssertEqual(signIn.state, .signedOut)

        let check = read(AnswerPage { _ in #"{"schema":1,"page":"check","understood":true}"# })
        let checkOutcome = await check.run(inPeek: [])
        XCTAssertEqual(checkOutcome, .check)
        XCTAssertEqual(check.state, .check)
    }

    /// A check met again right after the reader answered the shop's, on the orders or on a Track page, which the sign-in
    /// frame never opens, failed: it would open the frame again and again, without a tap. A sign-in is still one.
    func testACheckMetAgainRightAfterTheReadersAnswerFails() async {
        let asked = #"{"schema":1,"page":"check","understood":true}"#
        let pages = Self.pages()
        for answer in [{ _ in asked }, { url in url.path.hasPrefix("/progress-tracker") ? asked : pages(url) }] as [(URL) -> String?] {
            let first = read(AnswerPage(answer))
            let firstOutcome = await first.run(inPeek: [])
            XCTAssertEqual(firstOutcome, .check)
            let again = read(AnswerPage(answer), checked: true)
            let againOutcome = await again.run(inPeek: [])
            XCTAssertEqual(againOutcome, .failed)
            XCTAssertEqual(again.state, .failed)
        }
        let signIn = read(AnswerPage { _ in #"{"schema":1,"page":"signIn","understood":true}"# }, checked: true)
        let signInOutcome = await signIn.run(inPeek: [])
        XCTAssertEqual(signInOutcome, .signedOut)
    }

    func testAReadGivenUpEndsWithNoOutcome() async {
        let read = read(AnswerPage { _ in nil }, timeout: .seconds(30))
        let running = Task { await read.run(inPeek: []) }
        try? await Task.sleep(for: .milliseconds(100))
        running.cancel()
        let outcome = await running.value
        XCTAssertNil(outcome)
        XCTAssertNil(read.outcome)
    }

    func testWhatALineBecameIsKeptAndALaterReadShowsItInPeek() async throws {
        let imports = ShopImports(defaults: defaults())
        let first = read(AnswerPage(Self.pages()), imports: imports)
        _ = await first.run(inPeek: [])
        let list = try list(first)
        let (kettle, filters, lamp) = (list.onTheWay[0].picks[0], list.onTheWay[0].picks[1], list.onTheWay[1].picks[0])
        first.tickAll(list)
        let added = Added()
        _ = await first.add(list, with: added.adder)
        let kept = imports.of(account, site: "amazon.fr")
        XCTAssertEqual(kept[kettle.key], ShopImport(parcel: added.parcels[0].parcel.id))
        XCTAssertEqual(kept[filters.key], ShopImport(parcel: added.parcels[1].parcel.id))
        XCTAssertEqual(kept[lamp.key], ShopImport(order: added.orders[0].id))
        XCTAssertTrue(imports.of(account, site: "amazon.de").isEmpty)

        // The next read offers nothing of it again, and says it is all in Peek.
        // The parcels Peek follows without the phone need no Track page: only the lamp's is opened.
        let nextPage = AnswerPage(Self.pages())
        let next = read(nextPage)
        let outcome = await next.run(ShopRead.Holding(added: kept, waiting: added.orders), with: Added().adder)
        XCTAssertEqual(outcome, .nothing)
        XCTAssertEqual(nextPage.loads.dropFirst(2).map { $0.query?.contains("SynthShip03") }, [true])
        guard case .allInPeek(let shown) = next.state else { return XCTFail("\(next.state)") }
        XCTAssertFalse(shown.picks.contains(where: \.pickable))
        for line in [kettle, filters, lamp] {
            XCTAssertEqual(shown.picks.first { $0.key == line.key }?.kind, .inPeek)
        }
    }

    /// A read keeps what it found, and opening the site later shows that list again, as Peek holds it now, without a
    /// page or a read.
    func testWhatAReadFoundIsShownAgainWithoutReading() async throws {
        let imports = ShopImports(defaults: defaults())
        let first = read(AnswerPage(Self.pages()), imports: imports)
        _ = await first.run(inPeek: [])
        let list = try list(first)
        let kept = try XCTUnwrap(imports.kept(account, site: "amazon.fr"))
        XCTAssertEqual(kept.readAt, first.readAt)
        XCTAssertEqual(kept.orders.count, 3)
        XCTAssertEqual(kept.readings.count, 3)

        let page = AnswerPage(Self.pages())
        let again = read(page, imports: imports)
        again.show(kept, ShopRead.Holding())
        XCTAssertTrue(again.fromKept)
        XCTAssertEqual(again.state, .picking(list))
        XCTAssertEqual(again.readAt, first.readAt)
        XCTAssertEqual(again.progress, 1)
        XCTAssertTrue(page.loads.isEmpty)
        XCTAssertTrue(again.ticked(list.onTheWay[0].picks[1]))

        // What was added since shows as in Peek: here, all of it.
        let lamp = list.onTheWay[1].picks[0]
        let order = UUID()
        let added = [lamp.key: ShopImport(order: order)]
        let later = read(AnswerPage(Self.pages()), imports: imports)
        later.show(kept, ShopRead.Holding(inPeek: ["TBA312345678901", "1Z999AA10123456784"], added: added))
        guard case .allInPeek(let shown) = later.state else { return XCTFail("\(later.state)") }
        XCTAssertFalse(shown.picks.contains(where: \.pickable))
        XCTAssertEqual(later.became, added)
    }

    /// The parcels of the list already in Peek keep their reader's name and note; the shop is named where they name none,
    /// once on this device, counted. A newly added parcel is described as it is added.
    func testAReadDescribesTheParcelsInPeekOnce() async throws {
        let imports = ShopImports(defaults: defaults())
        var kettle = Parcel(id: UUID(), trackingNumber: "TBA312345678901", label: "Kettle", carrier: .amazonOrder,
                            createdAt: "2026-12-08T10:00:00Z", syncStatus: .ok, notificationsMuted: false)
        kettle.note = "Christmas"
        var filters = Parcel(id: UUID(), trackingNumber: "1Z999AA10123456784", label: "Filtres à eau, lot de 3", carrier: .ups,
                             createdAt: "2026-12-08T10:00:00Z", syncStatus: .ok, notificationsMuted: false)
        filters.fromShop = FromShop(id: .amazon, name: "Amazon")
        let holding = ShopRead.Holding(inPeek: ["TBA312345678901", "1Z999AA10123456784"], parcels: [kettle, filters])
        // The reader was shown the lamp and left it out: no read adds it by itself.
        let lamp = ShopReading.trackPages(try XCTUnwrap(ShopReaderAnswer.of(ShopReadingTests.ordersJSON)?.orders))[2].key
        imports.saw(account, site: "amazon.fr", keys: [lamp])
        let added = Added()
        added.describeFailure = URLError(.notConnectedToInternet)
        _ = await read(AnswerPage(Self.pages()), imports: imports).run(holding, with: added.adder)
        // One that doesn't reach the server is described with the next read.
        XCTAssertTrue(added.descriptions.isEmpty)
        XCTAssertTrue(added.describedSites.isEmpty)

        added.describeFailure = nil
        _ = await read(AnswerPage(Self.pages()), imports: imports).run(holding, with: added.adder)
        // The filters name their shop already: nothing is written on them.
        XCTAssertEqual(added.descriptions.map(\.parcel.id), [kettle.id])
        XCTAssertEqual(added.descriptions.map(\.change), [ShopDescription(shop: "Amazon")])
        XCTAssertEqual(added.describedSites, ["amazon.fr"])

        // Each line once: what the reader changes since stays.
        _ = await read(AnswerPage(Self.pages()), imports: imports).run(holding, with: added.adder)
        XCTAssertEqual(added.descriptions.count, 1)

        // The lamp, added from the list, is described as it goes in.
        let read = read(AnswerPage(Self.pages()), imports: imports)
        _ = await read.run(holding, with: added.adder)
        let list = try list(read)
        _ = await read.add(list, with: added.adder)
        XCTAssertEqual(added.orders.map(\.label), ["Lampe de bureau LED"])
        XCTAssertEqual(added.descriptions.count, 1, "An order kept without a number isn't a parcel to describe")
        XCTAssertEqual(read.became[lamp], ShopImport(order: added.orders[0].id))
        XCTAssertTrue(added.automatic.isEmpty)
    }

    func testAParcelAddedFromTheListIsDescribedAsItGoesIn() async throws {
        let read = read(AnswerPage(Self.pages()))
        _ = await read.run(inPeek: [])
        let list = try list(read)
        let added = Added()
        _ = await read.add(list, with: added.adder)
        // The filters' parcel is named after its first item's first words, and given the shop; its note stays empty.
        XCTAssertEqual(added.descriptions.map(\.parcel.id), [added.parcels[0].parcel.id])
        XCTAssertEqual(added.descriptions.map(\.change), [ShopDescription(shop: "Amazon")])
        XCTAssertEqual(read.became[list.onTheWay[0].picks[1].key], ShopImport(parcel: added.parcels[0].parcel.id))
    }

    func testAReadNumbersAnOrderKeptAndMovesOnTheParcelsThePhoneFollows() async throws {
        let imports = ShopImports(defaults: defaults())
        let read = read(AnswerPage(Self.pages()), imports: imports)
        // The kettle is in Peek, followed by the phone; the first order was kept without a number before it shipped.
        let followed = UUID()
        let waiting = ParcelOrder(id: UUID(), label: "Filtres", createdAt: "2026-12-08T10:00:00Z")
        let holding = ShopRead.Holding(
            inPeek: ["TBA312345678901"], followed: ["TBA312345678901": followed],
            added: [ShopReading.orderKey("402-0000000-0000001"): ShopImport(order: waiting.id)], waiting: [waiting]
        )
        let added = Added()
        let outcome = await read.run(holding, with: added.adder)
        XCTAssertEqual(outcome, .read)
        let list = try XCTUnwrap(read.list)
        let (kettle, filters, lamp) = (list.onTheWay[0].picks[0], list.onTheWay[0].picks[1], list.onTheWay[1].picks[0])

        // The filters' package, the order's first with a number not in Peek, becomes the order's parcel, under its name.
        XCTAssertEqual(added.parcels.map(\.number), ["1Z999AA10123456784"])
        XCTAssertEqual(added.parcels.map(\.label), ["Filtres"])
        XCTAssertEqual(added.parcels.map(\.order), [waiting.id])
        XCTAssertEqual(added.numbered, ["amazon.fr"])
        XCTAssertFalse(read.ticked(filters))
        XCTAssertEqual(imports.of(account, site: "amazon.fr")[filters.key], ShopImport(parcel: added.parcels[0].parcel.id))
        // The kettle's Track page goes to its parcel.
        XCTAssertEqual(kettle.kind, .inPeek)
        XCTAssertEqual(added.readings.map { $0.0 }, [followed])
        XCTAssertEqual(added.readings.first?.1.status?.stage, .delivered)
        // The lamp, new to the reader, is kept as an order by the read itself: nothing is left to add.
        XCTAssertEqual(added.orders.map(\.label), ["Lampe de bureau LED"])
        XCTAssertEqual(read.automatic, [lamp.key])
        XCTAssertEqual(read.done, [filters.key, lamp.key])
        XCTAssertEqual(read.state, .allInPeek(list))
        XCTAssertTrue(read.picked(list).isEmpty)
        XCTAssertTrue(read.fresh([]).isEmpty)

        // Once shown, its lines are seen.
        ShopFinds(now: { Date() }).shown(read, imports: imports)
        XCTAssertEqual(imports.seen(account, site: "amazon.fr"), Set(list.picks.filter(\.pickable).map(\.key)))
    }

    /// A parcel in Peek already takes the place of the order kept for its package, counted, with no other parcel or lookup
    /// made of it: one followed by its number, or by its share link. Where neither package of the order can, both in Peek,
    /// the order waits, and their numbers still make no other parcel.
    func testAnOrderKeptWhosePackageIsInPeekJoinsItsParcel() async throws {
        let kettle = "402-0000000-0000001/SynthShip01/0"
        let waiting = ParcelOrder(id: UUID(), label: "Bouilloire", note: "Second floor", createdAt: "2026-12-08T10:00:00Z")
        func parcel(_ number: String) -> Parcel {
            Parcel(id: UUID(), trackingNumber: number, label: "Kettle", carrier: .amazonLogistics,
                   createdAt: "2026-12-08T09:00:00Z", syncStatus: .ok, notificationsMuted: false)
        }
        let filters = parcel("1Z999AA10123456784")
        func reading(_ mine: Parcel, _ line: ShopImport, refused: Bool = false) async -> (added: Added, kept: ShopImport?, done: Bool) {
            let imports = ShopImports(defaults: defaults())
            let read = self.read(AnswerPage(Self.pages()), imports: imports)
            let added = Added()
            if refused { added.refused = [mine.id, filters.id] }
            _ = await read.run(ShopRead.Holding(
                inPeek: [mine.trackingNumber, filters.trackingNumber],
                added: [kettle: line, ShopReading.orderKey("402-0000000-0000001"): ShopImport(order: waiting.id)],
                waiting: [waiting], parcels: [mine, filters]
            ), with: added.adder)
            return (added, imports.of(account, site: "amazon.fr")[kettle], read.done.contains(kettle))
        }
        let typed = parcel("TBA312345678901"), link = parcel("SYNTHLINK98")
        for (mine, line) in [(typed, ShopImport(order: waiting.id)), (link, ShopImport(parcel: link.id))] {
            let read = await reading(mine, line)
            XCTAssertEqual(read.added.joins.map(\.parcel.id), [mine.id])
            XCTAssertEqual(read.added.joins.map(\.order), [waiting.id])
            XCTAssertEqual(read.added.joins.map(\.site), ["amazon.fr"])
            XCTAssertTrue(read.added.parcels.isEmpty)
            XCTAssertEqual(read.added.numbered, ["amazon.fr"])
            XCTAssertFalse(read.done)
            if mine.id == typed.id { XCTAssertEqual(read.kept?.parcel, mine.id) }
        }
        let left = await reading(typed, ShopImport(order: waiting.id), refused: true)
        XCTAssertTrue(left.added.joins.isEmpty)
        XCTAssertTrue(left.added.parcels.isEmpty)
        XCTAssertEqual(left.added.numbered, [])
    }

    /// The lamp, added by its share link, which Amazon's shared page says La Poste has now with no number yet, has its
    /// Track page read again though Peek follows it without the phone; the server is given the number it shows, counted.
    func testAParcelAddedByItsShareLinkIsGivenTheNumberItsTrackPageShows() async throws {
        let shipped = ShopReadingTests.notShipped.replacingOccurrences(of: #""stage":"registered""#, with: #""stage":"in_transit""#)
            .replacingOccurrences(of: #""number":null,"carrier":null"#, with: #""number":"6A00000000014","carrier":"Colissimo""#)
        let pages = Self.pages()
        let page = AnswerPage { url in (url.query ?? "").contains("SynthShip03") ? shipped : pages(url) }
        let read = read(page)
        let lamp = ShopReading.trackPages(try XCTUnwrap(ShopReaderAnswer.of(ShopReadingTests.ordersJSON)?.orders))[2].key
        let shared = UUID()
        let added = Added()
        let outcome = await read.run(ShopRead.Holding(added: [lamp: ShopImport(parcel: shared)], numberWaits: [lamp: shared]),
                                     with: added.adder)
        XCTAssertEqual(outcome, .read)
        XCTAssertTrue(page.loads.contains { $0.query?.contains("SynthShip03") == true })
        XCTAssertEqual(added.readings.map(\.0), [shared])
        XCTAssertEqual(added.readings.first?.1.number, "6A00000000014")
        XCTAssertEqual(added.shareNumbered, ["amazon.fr"])

        // Not waiting, its page isn't read again.
        let settled = AnswerPage(Self.pages())
        _ = await self.read(settled).run(ShopRead.Holding(added: [lamp: ShopImport(parcel: shared)]), with: Added().adder)
        XCTAssertFalse(settled.loads.contains { $0.query?.contains("SynthShip03") == true })
    }

    /// The lamp, added by its share link and still to come, which Amazon delivers itself, has its Track page read again
    /// though Peek follows it without the phone: the server is sent what the page said, without Amazon's own number, counted.
    func testAParcelAddedByItsShareLinkIsSentWhatItsTrackPageSays() async throws {
        let onItsWay = ShopReadingTests.notShipped.replacingOccurrences(of: #""stage":"registered""#, with: #""stage":"in_transit""#)
            .replacingOccurrences(of: #""number":null,"carrier":null"#, with: #""number":"TBA312345678903","carrier":"Amazon""#)
            .replacingOccurrences(of: #""updates":[]"#, with: #""updates":[{"at":"2026-12-14T09:05:00+01:00","text":"Colis expédié","place":null}]"#)
        let pages = Self.pages()
        let page = AnswerPage { url in (url.query ?? "").contains("SynthShip03") ? onItsWay : pages(url) }
        let read = read(page)
        let lamp = ShopReading.trackPages(try XCTUnwrap(ShopReaderAnswer.of(ShopReadingTests.ordersJSON)?.orders))[2].key
        let shared = UUID()
        let added = Added()
        let outcome = await read.run(ShopRead.Holding(added: [lamp: ShopImport(parcel: shared)], pageReads: [lamp: shared]),
                                     with: added.adder)
        XCTAssertEqual(outcome, .read)
        XCTAssertTrue(page.loads.contains { $0.query?.contains("SynthShip03") == true })
        XCTAssertEqual(added.readings.map(\.0), [shared])
        XCTAssertNil(added.readings.first?.1.number)
        XCTAssertEqual(added.readings.first?.1.updates?.map(\.text), ["Colis expédié"])
        XCTAssertEqual(added.shareRead, ["amazon.fr"])
        XCTAssertEqual(added.shareNumbered, [])
    }

    // MARK: - What a later read of Amazon opens

    /// An Amazon account made up: orders of one package each, the newest first, ten to an orders page, three pages at
    /// most, and what Peek and this device hold of them between reads.
    private final class Account {
        struct Order {
            var n: Int
            var stage: TrackingStage
            var parcel: UUID?
        }

        var orders: [Order]
        /// What the server has each parcel at, by order, where it isn't the Track page's.
        var served: [Int: TrackingStage] = [:]
        /// The orders whose Track pages answer with an error, and with the sign-in page.
        var broken: Set<Int> = []
        var signedOut: Set<Int> = []
        /// The orders whose Track pages never load.
        var stuck: Set<Int> = []
        /// What the orders page says of the orders that go back to the shop (`ShopReaderPackage.returned`), or that one
        /// stays, and what the server knows of it.
        var returned: [Int: String] = [:]
        var known: [Int: ShopReturn] = [:]
        var now = Date(timeIntervalSince1970: 1_797_325_200)
        let imports: ShopImports
        let account: UUID

        /// The orders `open` are on their way, in Peek by their share links; the rest were delivered, not in Peek.
        init(orders count: Int, open: Set<Int>, imports: ShopImports, account: UUID) {
            self.imports = imports
            self.account = account
            orders = (1...count).map { Order(n: $0, stage: open.contains($0) ? .inTransit : .delivered, parcel: open.contains($0) ? UUID() : nil) }
            for order in orders { if let id = order.parcel { imports.parcel(account, site: "amazon.fr", key: key(order.n), id: id) } }
        }

        func key(_ n: Int) -> String { "\(number(n))/S\(n)/0" }

        private func number(_ n: Int) -> String { String(format: "402-0000000-%07d", n) }

        func track(_ n: Int) -> String {
            "https://www.amazon.fr/progress-tracker/package?orderId=\(number(n))&shipmentId=S\(n)&packageIndex=0"
        }

        func answer(_ url: URL) -> String? {
            let query = Dictionary((URLComponents(url: url, resolvingAgainstBaseURL: false)?.queryItems ?? []).map { ($0.name, $0.value ?? "") },
                                   uniquingKeysWith: { first, _ in first })
            guard url.path == "/your-orders/orders" else {
                guard let order = orders.first(where: { "S\($0.n)" == query["shipmentId"] }) else { return nil }
                if stuck.contains(order.n) { return nil }
                if signedOut.contains(order.n) { return #"{"schema":1,"page":"signIn","understood":true}"# }
                return #"""
                    {"schema":1,"page":"track","understood":true,"parcel":{"order":"\#(number(order.n))","shipment":"S\#(order.n)","index":"0",
                      "stage":"\#(order.stage.rawValue)","text":"Suivi","number":"TBA\#(String(format: "%012d", order.n))","carrier":"Amazon",
                      "updates":[{"at":"2026-12-13T08:15:00+01:00","text":"Colis en transit","place":"Exempleville"}]}}
                    """#
            }
            let start = Int(query["startIndex"] ?? "") ?? 0
            let listed = orders.dropFirst(start).prefix(10).map { order in
                let delivered = order.stage == .delivered
                let back = returned[order.n].map { $0 == "stays" ? #","stays":true"# : #","returned":"\#($0)","returnText":"Retour lancé""# } ?? ""
                return #"""
                    {"order":"\#(number(order.n))","items":["Article \#(order.n)"],"nothing":false,"packages":[
                      {"order":"\#(number(order.n))","shipment":"S\#(order.n)","index":"0","items":["Article \#(order.n)"],
                       "track":"\#(track(order.n))",
                       "status":"\#(delivered ? "Livré le 9 décembre" : "Arrive jeudi")"\#(delivered ? #","stage":"delivered""# : "")\#(back)}]}
                    """#
            }
            let next = start + 10 < orders.count
                ? #""https://www.amazon.fr/your-orders/orders?timeFilter=months-3&startIndex=\#(start + 10)""# : "null"
            return #"{"schema":1,"page":"orders","understood":true,"orders":[\#(listed.joined(separator: ","))],"next":\#(next)}"#
        }

        var holding: ShopRead.Holding {
            let parcels = orders.compactMap { order -> Parcel? in
                guard let id = order.parcel else { return nil }
                var parcel = Parcel(id: id, trackingNumber: "SYNTHSHARETOKEN\(order.n)", label: "Article \(order.n)", carrier: .amazonOrder,
                                    createdAt: "2026-12-12T10:00:00Z", syncStatus: .ok, notificationsMuted: false)
                parcel.shop = ParcelShop(site: "amazon.fr", returned: known[order.n])
                parcel.carrierData = CarrierData(deliveryCarrier: .amazonLogistics,
                                                 deliveryTrackingNumber: "TBA\(String(format: "%012d", order.n))")
                parcel.trackingEvents = [TrackingEvent(id: UUID(), packageID: id, stage: served[order.n] ?? order.stage, description: "",
                                                       occurredAt: "2026-12-14T10:00:00Z")]
                return parcel
            }
            let added = imports.of(account, site: "amazon.fr")
            return ShopRead.Holding(added: added, numberWaits: ShopReading.numberWaits(added, parcels: parcels),
                                    pageReads: ShopReading.pageReads(added, parcels: parcels), parcels: parcels)
        }

        /// The packages whose Track pages each read opened before reads went by the last one's (`ShopReading.trackPages`).
        var opensBefore: [Int] {
            let holding = holding
            let listed = orders.prefix(10 * ShopReading.mostOrdersPages).map { order in
                ShopReaderOrder(order: number(order.n), packages: [
                    ShopReaderPackage(order: number(order.n), shipment: "S\(order.n)", index: "0", track: "https://www.amazon.fr/"),
                ])
            }
            return ShopReading.trackPages(listed, settled: ShopReading.settled(holding.added, followed: [])
                .subtracting(holding.pageReads.keys)).compactMap { $0.shipment.flatMap { Int($0.dropFirst()) } }
        }
    }

    /// A read of `shop` to its end: the orders pages it loaded, the packages whose Track pages it opened, in turn, the
    /// parcels the server heard of, by order, what the counter was told, and the returns the server heard of.
    private func later(_ shop: Account) async -> (lists: Int, tracks: [Int], sent: [Int], counted: String, returns: [String]) {
        let page = AnswerPage(shop.answer)
        page.errors = Set(shop.broken.compactMap { URL(string: shop.track($0)) })
        let added = Added()
        let read = read(page, imports: shop.imports, now: { shop.now })
        _ = await read.run(shop.holding, with: added.adder)
        await read.rest()
        let tracks = Self.tracks(page)
        func order(_ parcel: UUID) -> Int? { shop.orders.first { $0.parcel == parcel }?.n }
        let sent = added.readings.filter { $0.1.returned == nil }.compactMap { order($0.0) }
        let returns = added.readings.compactMap { id, reading in
            reading.returned.map { "\(order(id) ?? 0) \($0.state.rawValue) \($0.text ?? "-")" }
        }
        // A return is told by itself.
        XCTAssertTrue(added.readings.allSatisfy { $0.1.returned == nil || ($0.1.status == nil && $0.1.updates == nil) })
        return (page.loads.count - tracks.count, tracks, sent, added.readTimes.joined(separator: ", "), returns)
    }

    /// The packages of an `Account` whose Track pages `page` opened, in turn.
    private static func tracks(_ page: AnswerPage) -> [Int] {
        page.loads.compactMap { url in
            URLComponents(url: url, resolvingAgainstBaseURL: false)?.queryItems?.first { $0.name == "shipmentId" }?.value.flatMap { Int($0.dropFirst()) }
        }
    }

    /// A first read shows its list once the packages still to come are read; the delivered ones come into it one at a
    /// time as their pages are. Those left when the sheet closes are the next read's.
    func testTheDeliveredPackagesAreReadOnceTheListShows() async throws {
        let imports = ShopImports(defaults: defaults())
        let shop = Account(orders: 5, open: [1], imports: imports, account: account)
        let page = AnswerPage(shop.answer)
        let added = Added()
        let first = read(page, timeout: .seconds(60), imports: imports, now: { shop.now })
        shop.stuck = [4]
        let outcome = await first.run(shop.holding, with: added.adder)
        XCTAssertEqual(outcome, .nothing)
        guard case .allInPeek = first.state else { return XCTFail("Only the parcel in Peek, not \(first.state)") }
        XCTAssertEqual(Self.tracks(page), [1])
        XCTAssertEqual(added.readTimes, ["amazon.fr first 0 1 1 0"], "What the reader waited for")
        func left() -> [String]? { imports.kept(account, site: "amazon.fr")?.later }
        XCTAssertEqual(left(), [shop.key(2), shop.key(3), shop.key(4), shop.key(5)])

        let rest = Task { await first.rest() }
        while Self.tracks(page).last != 4 { try await Task.sleep(for: .milliseconds(10)) }
        XCTAssertEqual(try list(first).delivered.flatMap(\.picks).map(\.key), [shop.key(2), shop.key(3)])
        XCTAssertFalse(try list(first).delivered.flatMap(\.picks).contains { first.ticked($0) })
        rest.cancel()
        let whole = await rest.value
        XCTAssertFalse(whole)
        XCTAssertEqual(left(), [shop.key(4), shop.key(5)])
        // Nothing is left to do for this read.
        await first.rest()
        XCTAssertEqual(Self.tracks(page), [1, 2, 3, 4])
        // Its page can still be sent.
        page.sampled = { _ in Self.sampled }
        page.image = Self.picture()
        let sent = await first.sample(.missing)
        XCTAssertNotNil(sent)

        shop.stuck = []
        shop.now += 600
        let next = await later(shop)
        XCTAssertEqual(next.tracks, [4, 5])
        XCTAssertNil(left())
        XCTAssertEqual(next.counted, "amazon.fr later 0 1 0 3")
    }

    /// The next read opens ten pages at most too: the delivered packages past them stay for the one after.
    func testTheDeliveredPackagesTheNextReadHasNoRoomForStayForTheOneAfter() async throws {
        let imports = ShopImports(defaults: defaults())
        let shop = Account(orders: 20, open: [], imports: imports, account: account)
        let first = read(AnswerPage(shop.answer), imports: imports, now: { shop.now })
        _ = await first.run(shop.holding, with: Added().adder)
        XCTAssertTrue(first.hasRest)
        XCTAssertEqual(imports.kept(account, site: "amazon.fr")?.later, (2...10).map(shop.key))

        // Eight are on their way by the time the whole list is read again.
        for n in 11...18 { shop.orders[n - 1].stage = .inTransit }
        shop.now += ShopReading.wholeListAge
        let next = await later(shop)
        XCTAssertEqual(next.tracks, Array(11...18) + [2, 3])
        XCTAssertEqual(imports.kept(account, site: "amazon.fr")?.later, (4...10).map(shop.key))
    }

    /// The list opened from the parcel list shows the page of a read still under the tabs, whose view leaves first.
    func testAPageTwoViewsShowStopsAsTheLastOneLeaves() {
        let page = WebKitShopPage(owner: read(AnswerPage { _ in nil }))
        let (tabs, sheet) = (ShopReadPageView.Shown(), ShopReadPageView.Shown())
        tabs.show(page)
        sheet.show(page)
        tabs.leave()
        tabs.leave()
        XCTAssertEqual(page.views, 1)
        sheet.leave()
        XCTAssertEqual(page.views, 0)
    }

    /// Where the list would be empty without them, their pages are read until one has something to list.
    func testADeliveredPackageIsReadAtOnceWhereTheListHasNothingElse() async throws {
        let imports = ShopImports(defaults: defaults())
        let shop = Account(orders: 3, open: [], imports: imports, account: account)
        let page = AnswerPage(shop.answer)
        let added = Added()
        let read = read(page, imports: imports, now: { shop.now })
        let outcome = await read.run(shop.holding, with: added.adder)
        XCTAssertEqual(outcome, .read)
        XCTAssertEqual(try list(read).delivered.count, 1)
        XCTAssertEqual(Self.tracks(page), [1])
        XCTAssertEqual(added.readTimes, ["amazon.fr first 0 1 1 0"])
        let whole = await read.rest()
        XCTAssertTrue(whole)
        XCTAssertEqual(try list(read).delivered.count, 3)
        XCTAssertTrue(added.parcels.isEmpty, "Never added by themselves")
    }

    /// A site disconnected while they are read keeps nothing of it.
    func testTheDeliveredPackagesOfADisconnectedSiteAreLeft() async throws {
        let imports = ShopImports(defaults: defaults())
        let shop = Account(orders: 4, open: [1], imports: imports, account: account)
        let page = AnswerPage(shop.answer)
        let read = read(page, imports: imports, now: { shop.now })
        _ = await read.run(shop.holding, with: Added().adder)
        imports.forget(account, site: "amazon.fr")
        await read.rest()
        XCTAssertEqual(Self.tracks(page), [1, 2])
        XCTAssertNil(imports.kept(account, site: "amazon.fr"))
    }

    /// What the orders page says of a return reaches the server without a Track page, once: that it has started, that the
    /// shop has the parcel back, or that it was called off. An older order's is told once its page is read again.
    func testAReadTellsTheServerOfAReturnTheOrdersPageShows() async {
        let shop = Account(orders: 30, open: [1, 2, 25], imports: ShopImports(defaults: defaults()), account: account)
        for n in [2, 25] { shop.orders[n - 1].stage = .delivered }
        let first = await later(shop)
        XCTAssertEqual(first.returns, [])

        shop.now += 600
        shop.returned = [2: "under_way", 25: "under_way", 7: "under_way"]
        let started = await later(shop)
        XCTAssertEqual(started.lists, 1)
        XCTAssertEqual(started.tracks, [])
        XCTAssertEqual(started.returns, ["2 under_way Retour lancé"])
        shop.known[2] = .underWay
        shop.now += 600
        let quiet = await later(shop)
        XCTAssertEqual(quiet.returns, [])

        shop.now += ShopReading.wholeListAge
        shop.returned[2] = "back"
        let whole = await later(shop)
        XCTAssertEqual(whole.lists, 3)
        XCTAssertEqual(whole.returns, ["2 back Retour lancé", "25 under_way Retour lancé"])
        shop.known = [2: .back, 25: .underWay]
        shop.now += ShopReading.wholeListAge
        shop.returned[25] = nil
        let unsaid = await later(shop)
        XCTAssertEqual(unsaid.returns, [], "A page that no longer says it doesn't call it off")
        shop.now += ShopReading.wholeListAge
        shop.returned[25] = "stays"
        let off = await later(shop)
        XCTAssertEqual(off.returns, ["25 called_off -"])
    }

    /// A package that goes back to the shop is never added by itself, however its Track page reads.
    func testAPackageThatGoesBackIsNotAddedByItself() async {
        let shop = Account(orders: 3, open: [1], imports: ShopImports(defaults: defaults()), account: account)
        shop.orders[1].stage = .inTransit
        shop.returned = [2: "under_way"]
        let page = AnswerPage(shop.answer)
        let added = Added()
        let read = read(page, imports: shop.imports, now: { shop.now })
        _ = await read.run(shop.holding, with: added.adder)
        await read.rest()
        XCTAssertEqual(Self.tracks(page), [1, 3])
        XCTAssertTrue(added.parcels.isEmpty && added.automatic.isEmpty)
    }

    /// A typical account, 30 orders of which 3 open in Peek by their share links. A later read opens the first orders page
    /// alone; a Track page once the server has a new stage, or three hours after it was last opened; one delivered since
    /// is opened a last time, for its delivery, and never again.
    func testALaterReadOfATypicalAccountOpensOnlyWhatHasNews() async {
        let shop = Account(orders: 30, open: [1, 2, 12], imports: ShopImports(defaults: defaults()), account: account)
        XCTAssertEqual(shop.opensBefore, Array(1...10))
        let first = await later(shop)
        XCTAssertEqual(first.lists, 3)
        XCTAssertEqual(first.tracks, [1, 2, 12, 3, 4, 5, 6, 7, 8, 9])
        XCTAssertEqual(first.sent, [1, 2, 12])
        XCTAssertEqual(first.counted, "amazon.fr first 0 3 3 0", "The seven delivered come once the list shows")

        // Ten minutes later, nothing new: the first orders page alone. The server is sent what the pages said again.
        shop.now += 600
        let quiet = await later(shop)
        XCTAssertEqual(quiet.lists, 1)
        XCTAssertEqual(quiet.tracks, [])
        XCTAssertEqual(quiet.sent, [1, 2, 12])
        XCTAssertEqual(quiet.counted, "amazon.fr later 0 1 0 30")

        // The server has one out for delivery; another's order says it was delivered.
        shop.now += 600
        shop.served = [2: .outForDelivery]
        shop.orders[0].stage = .delivered
        shop.served[1] = .inTransit
        let news = await later(shop)
        XCTAssertEqual(news.tracks, [1, 2])
        XCTAssertEqual(news.sent, [1, 2, 12])
        // Its delivery read, it isn't opened again while the server hears of it, nor once it has.
        shop.now += 600
        let since = await later(shop)
        XCTAssertEqual(since.tracks, [])
        XCTAssertEqual(since.sent, [1, 2, 12])
        shop.served[1] = .delivered
        let settled = await later(shop)
        XCTAssertEqual(settled.tracks, [])
        XCTAssertEqual(settled.sent, [2, 12])

        // Three hours on, the open ones have their steps read again; a day after the last whole list, all the pages.
        shop.now += ShopReading.pageAgain
        let again = await later(shop)
        XCTAssertEqual(again.lists, 1)
        XCTAssertEqual(again.tracks, [12, 2])
        shop.now += ShopReading.wholeListAge
        let whole = await later(shop)
        XCTAssertEqual(whole.lists, 3)
        XCTAssertEqual(whole.tracks, [2, 12])
    }

    /// A busy account, 12 of its 30 orders open in Peek; the next day it has 15 more, which push two open parcels off the
    /// orders pages a read opens. Those are read by the link kept of their page, and the server hears of them.
    func testALaterReadOfABusyAccountReadsTheOpenParcelsTheOrdersPagesNoLongerList() async {
        let shop = Account(orders: 30, open: Set(1...10).union([29, 30]), imports: ShopImports(defaults: defaults()), account: account)
        let first = await later(shop)
        XCTAssertEqual(first.lists, 3)
        XCTAssertEqual(first.tracks, Array(1...10))
        shop.orders = (101...115).map { Account.Order(n: $0, stage: $0 == 101 ? .inTransit : .delivered) } + shop.orders
        shop.now += ShopReading.wholeListAge
        XCTAssertEqual(shop.opensBefore, Array(101...110), "None of the open parcels")
        // The two never read first, then those read the day before; a page stays for the new package on its way.
        let second = await later(shop)
        XCTAssertEqual(second.lists, 3)
        XCTAssertEqual(second.tracks, [29, 30, 1, 2, 3, 4, 5, 6, 7, 101])
        XCTAssertEqual(second.sent, [1, 2, 3, 4, 5, 6, 7, 29, 30])
        // The rest at the next read, then nothing, and three hours on those read first again.
        shop.now += 600
        let third = await later(shop)
        XCTAssertEqual(third.lists, 1)
        XCTAssertEqual(third.tracks, [8, 9, 10])
        shop.now += 600
        let fourth = await later(shop)
        XCTAssertEqual(fourth.tracks, [])
        shop.now += ShopReading.pageAgain - 1200
        let fifth = await later(shop)
        XCTAssertEqual(fifth.tracks, [1, 2, 3, 4, 5, 6, 7, 29, 30])
    }

    /// A Track page that answers with an error is tried again at the next read, and so is the kept link of a parcel the
    /// orders pages no longer list where it asks to sign in: the read goes on. A listed one that does ends it.
    func testAPageThatDidntLoadIsTriedAgainAtTheNextRead() async {
        let shop = Account(orders: 30, open: [1, 30], imports: ShopImports(defaults: defaults()), account: account)
        _ = await later(shop)
        shop.orders.insert(Account.Order(n: 101, stage: .delivered), at: 0)
        shop.now += ShopReading.wholeListAge
        shop.broken = [1]
        shop.signedOut = [30]
        let failed = await later(shop)
        XCTAssertEqual(failed.tracks, [1, 30, 101])
        XCTAssertEqual(failed.sent, [])
        shop.now += 600
        shop.broken = []
        shop.signedOut = []
        let again = await later(shop)
        XCTAssertEqual(again.tracks, [1, 30])
        XCTAssertEqual(again.sent, [1, 30])
        shop.now += 600
        let quiet = await later(shop)
        XCTAssertEqual(quiet.tracks, [])
        shop.now += ShopReading.pageAgain
        shop.signedOut = [1]
        let ended = await later(shop)
        XCTAssertEqual(ended.tracks, [1])
        XCTAssertEqual(ended.counted, "")
    }

    /// The Track page before that of a package whose link names no shipment loads to its end: finishing late, it couldn't
    /// be told from that package's own.
    func testTheTrackPageBeforeOneWithoutAShipmentLoadsToItsEnd() async throws {
        func track(_ query: String) -> String { "https://www.amazon.fr/progress-tracker/package?orderId=402-0000000-0000001&\(query)" }
        func parcel(_ box: String, number: String) -> String {
            #"{"schema":1,"page":"track","understood":true,"parcel":{"order":"402-0000000-0000001",\#(box),"stage":"in_transit","number":"\#(number)","#
                + #""carrier":"Amazon","updates":[{"at":"2026-12-13T08:15:00+01:00","text":"Colis en transit"}]}}"#
        }
        let orders = #"""
            {"schema":1,"page":"orders","understood":true,"orders":[{"order":"402-0000000-0000001","items":["Lampe","Vis"],"nothing":false,"packages":[
              {"order":"402-0000000-0000001","shipment":"S1","index":"0","items":["Lampe"],"track":"\#(track("shipmentId=S1"))","status":"Arrive jeudi"},
              {"order":"402-0000000-0000001","item":"I2","index":"0","items":["Vis"],"track":"\#(track("itemId=I2"))","status":"Arrive jeudi"}]}]}
            """#
        let page = AnswerPage { url in
            let query = url.query ?? ""
            if query.contains("S1") { return parcel(#""shipment":"S1","index":"0""#, number: "TBA000000000001") }
            return query.contains("I2") ? parcel(#""index":"0""#, number: "TBA000000000002") : orders
        }
        page.unfinished = ["S1"]
        let imports = ShopImports(defaults: defaults())
        let outcome = await read(page, timeout: .seconds(4), imports: imports).run(inPeek: [])
        XCTAssertEqual(outcome, .read)
        let kept = try XCTUnwrap(imports.kept(account, site: "amazon.fr"))
        XCTAssertEqual(kept.readings.mapValues(\.number), ["402-0000000-0000001/I2/0": "TBA000000000002"])
        XCTAssertEqual(kept.pages?["402-0000000-0000001/S1/0"]?.failed, true)
    }

    /// Amazon's Track page is taken while its pictures load, once it says its number and updates; one the reader doesn't
    /// understand is given up five seconds after it has loaded, long before the page's time is out.
    func testAnAmazonTrackPageIsReadBeforeItsPicturesAreIn() async throws {
        let pages = Self.pages()
        let page = AnswerPage { url in (url.query ?? "").contains("SynthShip03") ? Self.unbuilt("track") : pages(url) }
        page.unfinished = ["SynthShip02"]
        let read = read(page, timeout: .seconds(60))
        let began = Date()
        let outcome = await read.run(inPeek: [])
        XCTAssertEqual(outcome, .read)
        XCTAssertLessThan(Date().timeIntervalSince(began), 30)
        XCTAssertEqual(page.loads.count, 5)
        XCTAssertEqual(try list(read).onTheWay[0].picks.map(\.number), ["TBA312345678901", "1Z999AA10123456784"])
        XCTAssertTrue(page.scripts.contains { $0.contains("document.readyState") })
    }

    func testAnOrderThatCantBeNumberedWaitsForTheNextRead() async throws {
        let read = read(AnswerPage(Self.pages()))
        let waiting = ParcelOrder(id: UUID(), label: "Filtres", createdAt: "2026-12-08T10:00:00Z")
        let added = Added()
        added.addFailure = URLError(.notConnectedToInternet)
        let outcome = await read.run(ShopRead.Holding(
            inPeek: ["TBA312345678901"], added: [ShopReading.orderKey("402-0000000-0000001"): ShopImport(order: waiting.id)],
            waiting: [waiting]
        ), with: added.adder)
        XCTAssertEqual(outcome, .read)
        // The filters' package isn't added by itself beside the order either: it stays in the list, and numbers the
        // order at the next read. The lamp, new to the reader, is kept as an order.
        let list = try list(read)
        let (filters, lamp) = (list.onTheWay[0].picks[1], list.onTheWay[1].picks[0])
        XCTAssertEqual(read.done, [lamp.key])
        XCTAssertTrue(read.ticked(filters))
        XCTAssertTrue(added.parcels.isEmpty)
        XCTAssertTrue(added.numbered.isEmpty)
        XCTAssertTrue(read.fresh([]).isEmpty)
        // An order no longer waiting (numbered elsewhere, or removed) takes nothing: its package, new to the reader, is
        // added as a parcel of its own.
        let gone = self.read(AnswerPage(Self.pages()))
        let none = Added()
        _ = await gone.run(ShopRead.Holding(
            added: [ShopReading.orderKey("402-0000000-0000001"): ShopImport(order: waiting.id)]
        ), with: none.adder)
        XCTAssertTrue(none.numbered.isEmpty)
        XCTAssertEqual(none.parcels.map(\.number), ["1Z999AA10123456784"])
        XCTAssertEqual(none.parcels.map(\.order), [nil])
    }

    // MARK: - Several orders in one box

    /// Amazon's pages with the lamp's order in the filters' box: its Track page shows their number.
    private static func oneBox() -> (URL) -> String? {
        let pages = pages()
        let lamp = ShopReadingTests.upsOutForDelivery.replacingOccurrences(of: "402-0000000-0000001", with: "402-0000000-0000002")
            .replacingOccurrences(of: "SynthShip02", with: "SynthShip03")
        return { $0.query?.contains("SynthShip03") == true ? lamp : pages($0) }
    }

    /// `added`'s adder, which refuses as `ParcelStore` does a number it has added or `held` says is in Peek; each number
    /// it was asked for goes to `asked`.
    private func store(_ added: Added, held: [String: UUID] = [:], asked: @escaping (String) -> Void) -> ShopRead.Adder {
        var adder = added.adder
        let add = adder.add
        adder.add = { number, label, carrier, site, order, url, delivered in
            asked(number)
            if let parcel = held[number] ?? added.parcels.first(where: { $0.number == number })?.parcel.id {
                throw DeliveryAPIError.duplicateTracking(parcel)
            }
            return try await add(number, label, carrier, site, order, url, delivered)
        }
        return adder
    }

    /// Two orders of one box show one number: a read adds its parcel for the first and keeps the second as that parcel,
    /// without another lookup, failure or count, and nothing is left to add; once the parcel is deleted, both are.
    func testOrdersInOneBoxAreAddedByAReadAsOneParcel() async throws {
        let imports = ShopImports(defaults: defaults())
        let read = read(AnswerPage(Self.oneBox()), imports: imports)
        let added = Added()
        var asked: [String] = []
        _ = await read.run(ShopRead.Holding(), with: store(added) { asked.append($0) })
        let list = try list(read)
        let (filters, lamp) = (list.onTheWay[0].picks[1], list.onTheWay[1].picks[0])
        XCTAssertEqual(lamp.number, filters.number)
        XCTAssertEqual(asked, ["1Z999AA10123456784"])
        XCTAssertNil(read.automaticFailure)
        XCTAssertEqual(read.automatic, [filters.key])
        XCTAssertEqual(added.automatic, ["amazon.fr"])
        XCTAssertEqual(read.done, [filters.key, lamp.key])
        XCTAssertTrue(read.picked(list).isEmpty)
        XCTAssertTrue(read.fresh([]).isEmpty)
        let parcel = ShopImport(parcel: added.parcels[0].parcel.id)
        XCTAssertEqual(imports.of(account, site: "amazon.fr"), [filters.key: parcel, lamp.key: parcel])
        XCTAssertEqual(Set(ShopReading.linesLeft(imports.of(account, site: "amazon.fr"), parcels: [], orders: []).gone.keys),
                       [filters.key, lamp.key])
    }

    /// Ticked, they go in as one parcel too: Add counts one, and the next Add doesn't send the number again.
    func testOrdersInOneBoxAreAddedByAddAsOneParcel() async throws {
        let read = read(AnswerPage(Self.oneBox()))
        _ = await read.run(inPeek: [])
        let list = try list(read)
        XCTAssertEqual(read.picked(list).count, 2)
        let added = Added()
        var asked: [String] = []
        let adder = store(added) { asked.append($0) }
        let (count, failure) = await read.add(list, with: adder)
        XCTAssertEqual(count, 1)
        XCTAssertNil(failure)
        XCTAssertEqual(read.addingDone, 2)
        XCTAssertTrue(read.picked(list).isEmpty)
        _ = await read.add(list, with: adder)
        XCTAssertEqual(asked, ["1Z999AA10123456784"])
    }

    /// A number that came into Peek since the read began, as from an email, is refused once: the line is that parcel.
    func testALineWhoseNumberCameIntoPeekMeanwhileIsThatParcel() async throws {
        let mine = UUID()
        for automatic in [true, false] {
            let imports = ShopImports(defaults: defaults())
            let read = read(AnswerPage(Self.pages()), imports: imports)
            let added = Added()
            var asked: [String] = []
            let adder = store(added, held: ["1Z999AA10123456784": mine]) { asked.append($0) }
            if automatic {
                _ = await read.run(ShopRead.Holding(), with: adder)
                XCTAssertNil(read.automaticFailure)
                XCTAssertEqual(added.automatic, ["amazon.fr"], "The lamp's order alone")
            } else {
                _ = await read.run(inPeek: [])
                let (count, failure) = await read.add(try list(read), with: adder)
                XCTAssertEqual(count, 1)
                XCTAssertNil(failure)
            }
            let list = try list(read)
            let filters = list.onTheWay[0].picks[1].key
            XCTAssertEqual(imports.of(account, site: "amazon.fr")[filters], ShopImport(parcel: mine))
            XCTAssertTrue(read.done.contains(filters))
            XCTAssertTrue(read.picked(list).isEmpty)
            XCTAssertEqual(asked, ["1Z999AA10123456784"])
        }
    }

    /// The lamp's order was kept before it shipped, in the filters' box: it takes the number, and the filters are its parcel.
    /// Where the store can't give it the parcel that has the number, the order waits, as before.
    func testAnOrderKeptAndAnotherInItsBoxAreOneParcel() async throws {
        let waiting = ParcelOrder(id: UUID(), label: "Lampe", createdAt: "2026-12-12T10:00:00Z")
        let holding = ShopRead.Holding(added: [ShopReading.orderKey("402-0000000-0000002"): ShopImport(order: waiting.id)], waiting: [waiting])
        let read = read(AnswerPage(Self.oneBox()))
        let added = Added()
        var asked: [String] = []
        _ = await read.run(holding, with: store(added) { asked.append($0) })
        let list = try list(read)
        let (filters, lamp) = (list.onTheWay[0].picks[1].key, list.onTheWay[1].picks[0].key)
        XCTAssertEqual(asked, ["1Z999AA10123456784"])
        XCTAssertEqual(added.parcels.map(\.order), [waiting.id])
        XCTAssertEqual(added.numbered, ["amazon.fr"])
        XCTAssertEqual(read.became[filters]?.parcel, added.parcels[0].parcel.id)
        XCTAssertEqual(read.done, [filters, lamp])
        XCTAssertTrue(read.automatic.isEmpty)
        XCTAssertNil(read.automaticFailure)

        let refused = self.read(AnswerPage(Self.oneBox()))
        let none = Added()
        _ = await refused.run(holding, with: store(none, held: ["1Z999AA10123456784": UUID()]) { _ in })
        XCTAssertTrue(none.numbered.isEmpty)
        XCTAssertNil(refused.became[lamp])
        XCTAssertFalse(refused.done.contains(lamp))
    }

    // MARK: - What a read adds by itself

    /// A read adds by itself the lines on their way or not shipped yet that the reader was never shown, as Add adds
    /// them, kept on this device and counted by site; the server hears the list as it was read. The delivered kettle is
    /// left to the reader, and once the lines were shown, no read adds them again.
    func testAReadAddsTheLinesOnTheirWayNewToTheReaderByItself() async throws {
        let imports = ShopImports(defaults: defaults())
        let read = read(AnswerPage(Self.pages()), imports: imports)
        let added = Added()
        let outcome = await read.run(ShopRead.Holding(), with: added.adder)
        XCTAssertEqual(outcome, .read)
        XCTAssertEqual(read.outcome, .read)
        let list = try list(read)
        let (kettle, filters, lamp) = (list.onTheWay[0].picks[0], list.onTheWay[0].picks[1], list.onTheWay[1].picks[0])
        XCTAssertEqual(read.automatic, [filters.key, lamp.key])
        XCTAssertEqual(read.done, [filters.key, lamp.key])
        XCTAssertNil(read.automaticFailure)
        XCTAssertEqual(added.parcels.map(\.number), ["1Z999AA10123456784"])
        XCTAssertEqual(added.parcels.map(\.label), ["2 items: Filtres à eau"])
        XCTAssertEqual(added.orders.map(\.label), ["Lampe de bureau LED"])
        XCTAssertEqual(added.automatic, ["amazon.fr", "amazon.fr"])
        XCTAssertEqual(read.became, [filters.key: ShopImport(parcel: added.parcels[0].parcel.id),
                                     lamp.key: ShopImport(order: added.orders[0].id)])
        XCTAssertEqual(imports.of(account, site: "amazon.fr"), read.became)
        // The kettle, delivered, waits for the reader, unticked; nothing is new.
        XCTAssertTrue(kettle.pickable)
        XCTAssertFalse(read.ticked(kettle))
        XCTAssertTrue(read.picked(list).isEmpty)
        XCTAssertTrue(read.fresh([]).isEmpty)

        // Shown, its lines are seen: the next read adds nothing, nor one that finds them out of Peek.
        ShopFinds().shown(read, imports: imports)
        for holding in [ShopRead.Holding(added: imports.of(account, site: "amazon.fr")), ShopRead.Holding()] {
            let next = self.read(AnswerPage(Self.pages()), imports: imports)
            let again = Added()
            _ = await next.run(holding, with: again.adder)
            XCTAssertTrue(next.automatic.isEmpty)
            XCTAssertTrue(again.parcels.isEmpty)
            XCTAssertTrue(again.orders.isEmpty)
            XCTAssertNil(ShopFind.of(next, seen: imports.seen(account, site: "amazon.fr")))
        }
    }

    /// The parcels a read added, deleted since: the next read and the list shown again offer them, not ticked and not in
    /// Peek, and add none by itself; added again by the reader, one is in Peek like any other.
    func testAParcelDeletedFromPeekIsOfferedAgainAndNotAddedByItself() async throws {
        let imports = ShopImports(defaults: defaults())
        let first = read(AnswerPage(Self.pages()), imports: imports)
        _ = await first.run(ShopRead.Holding(), with: Added().adder)
        let (filters, lamp) = (first.list!.onTheWay[0].picks[1], first.list!.onTheWay[1].picks[0])
        // Both left Peek before the reader was even shown the list.
        let left = ShopReading.linesLeft(imports.of(account, site: "amazon.fr"), parcels: [], orders: [])
        XCTAssertEqual(Set(left.gone.keys), [filters.key, lamp.key])
        let holding = ShopRead.Holding(added: left.here, gone: left.gone)
        let next = read(AnswerPage(Self.pages()), imports: imports)
        let added = Added()
        let outcome = await next.run(holding, with: added.adder)
        XCTAssertEqual(outcome, .read)
        XCTAssertTrue(next.automatic.isEmpty)
        XCTAssertTrue(added.parcels.isEmpty && added.orders.isEmpty)
        XCTAssertNil(ShopFind.of(next, seen: []))
        let list = try list(next)
        let picks = list.picks.filter { [filters.key, lamp.key].contains($0.key) }
        XCTAssertEqual(picks.map(\.kind), [.onTheWay, .notShipped])
        XCTAssertFalse(picks.contains(where: next.ticked))

        let kept = try XCTUnwrap(imports.kept(account, site: "amazon.fr"))
        XCTAssertEqual(kept.gone, [filters.key, lamp.key])
        let shown = read(AnswerPage(Self.pages()), imports: imports)
        shown.show(kept, holding)
        XCTAssertEqual(try self.list(shown), list)

        // The kettle, delivered, was left out all along: the reader adds the filters back alone.
        next.tick(picks[0], true)
        _ = await next.add(list, with: added.adder)
        XCTAssertEqual(added.parcels.map(\.number), ["1Z999AA10123456784"])
        let back = ShopReading.linesLeft(imports.of(account, site: "amazon.fr"), parcels: added.parcels.map(\.parcel), orders: [])
        XCTAssertEqual(back.here, [filters.key: ShopImport(parcel: added.parcels[0].parcel.id)])
        XCTAssertEqual(Set(back.gone.keys), [lamp.key])
        let later = read(AnswerPage(Self.pages()), imports: imports)
        _ = await later.run(ShopRead.Holding(added: back.here, gone: back.gone), with: Added().adder)
        XCTAssertEqual(try self.list(later).picks.first { $0.key == filters.key }?.kind, .inPeek)
    }

    /// With nothing left but parcels deleted, the list offers them and doesn't say that all is in Peek.
    func testOnlyDeletedParcelsLeftArentAllInPeek() async throws {
        let imports = ShopImports(defaults: defaults())
        let keys = ShopReading.trackPages(try XCTUnwrap(ShopReaderAnswer.of(ShopReadingTests.ordersJSON)?.orders)).map(\.key)
        let became = ShopImport(parcel: UUID())
        let read = read(AnswerPage(Self.pages()), imports: imports)
        let outcome = await read.run(ShopRead.Holding(added: [keys[1]: became, keys[2]: ShopImport(order: UUID())], gone: [keys[0]: became]),
                                     with: Added().adder)
        XCTAssertEqual(outcome, .read)
        XCTAssertEqual(try list(read).picks.filter(\.pickable).map(\.key), [keys[0]])
    }

    /// A package whose number came into Peek by hand is kept as its line's, so that once deleted no read adds it.
    func testAParcelAddedByHandAndDeletedIsntAddedByAReadEither() async throws {
        let imports = ShopImports(defaults: defaults())
        let mine = Parcel(id: UUID(), trackingNumber: "1Z999AA10123456784", label: "Filtres", carrier: .ups,
                          createdAt: "2026-12-08T10:00:00Z", syncStatus: .ok, notificationsMuted: false)
        let first = read(AnswerPage(Self.pages()), imports: imports)
        _ = await first.run(ShopRead.Holding(inPeek: [mine.trackingNumber], parcels: [mine]), with: Added().adder)
        let filters = first.list!.onTheWay[0].picks[1].key
        XCTAssertEqual(imports.of(account, site: "amazon.fr")[filters], ShopImport(parcel: mine.id))
        let left = ShopReading.linesLeft(imports.of(account, site: "amazon.fr"), parcels: [], orders: nil)
        XCTAssertEqual(Set(left.gone.keys), [filters])
        let added = Added()
        let next = read(AnswerPage(Self.pages()), imports: imports)
        _ = await next.run(ShopRead.Holding(added: left.here, gone: left.gone), with: added.adder)
        XCTAssertTrue(added.parcels.isEmpty)
        XCTAssertEqual(try list(next).picks.first { $0.key == filters }?.kind, .onTheWay)
    }

    /// A line the read can't add by itself stays in its list, ticked, with why; the day's lookups spent stop the rest.
    func testALineAReadCantAddByItselfStaysTickedInItsList() async throws {
        let read = read(AnswerPage(Self.pages()))
        let added = Added()
        added.addFailure = URLError(.notConnectedToInternet)
        let outcome = await read.run(ShopRead.Holding(), with: added.adder)
        XCTAssertEqual(outcome, .read)
        let list = try list(read)
        let (filters, lamp) = (list.onTheWay[0].picks[1], list.onTheWay[1].picks[0])
        // The lamp, kept as an order, goes in; the filters' parcel can't.
        XCTAssertEqual(read.automatic, [lamp.key])
        XCTAssertEqual(read.done, [lamp.key])
        XCTAssertEqual(added.automatic, ["amazon.fr"])
        XCTAssertEqual((read.automaticFailure as? URLError)?.code, .notConnectedToInternet)
        XCTAssertTrue(read.ticked(filters))
        XCTAssertEqual(read.picked(list).map(\.pick.key), [filters.key])
        XCTAssertEqual(read.fresh([]).map(\.key), [filters.key])
        XCTAssertTrue(read.fresh([filters.key]).isEmpty)

        let spent = self.read(AnswerPage(Self.pages()))
        let refused = Added()
        refused.addFailure = DeviceLookupsSpent()
        _ = await spent.run(ShopRead.Holding(), with: refused.adder)
        let again = try self.list(spent)
        XCTAssertTrue(spent.automaticFailure is DeviceLookupsSpent)
        XCTAssertTrue(spent.automatic.isEmpty)
        XCTAssertTrue(refused.orders.isEmpty, "Nothing more is tried")
        XCTAssertEqual(spent.picked(again).count, 2, "Each stays ticked")
    }

    /// An order kept without a number, shown to the reader before it shipped, ships in two packages: the first takes
    /// its place, and the other, new to the reader, is added by itself, as the order the reader kept wasn't left out.
    func testTheOtherPackagesOfAnOrderKeptWithoutANumberAreAddedAsTheyShip() async throws {
        let imports = ShopImports(defaults: defaults())
        let kept = ShopReading.orderKey("402-0000000-0000001")
        imports.saw(account, site: "amazon.fr", keys: [kept])
        let waiting = ParcelOrder(id: UUID(), label: "Cuisine", createdAt: "2026-12-08T10:00:00Z")
        let read = read(AnswerPage(Self.pages()), imports: imports)
        let added = Added()
        _ = await read.run(ShopRead.Holding(added: [kept: ShopImport(order: waiting.id)], waiting: [waiting]),
                           with: added.adder)
        let list = try XCTUnwrap(read.list)
        let (kettle, filters, lamp) = (list.onTheWay[0].picks[0], list.onTheWay[0].picks[1], list.onTheWay[1].picks[0])
        XCTAssertEqual(added.parcels.map(\.number), ["TBA312345678901", "1Z999AA10123456784"])
        XCTAssertEqual(added.parcels.map(\.order), [waiting.id, nil])
        XCTAssertEqual(added.numbered, ["amazon.fr"])
        XCTAssertEqual(read.automatic, [filters.key, lamp.key])
        XCTAssertEqual(read.done, [kettle.key, filters.key, lamp.key])
    }

    /// An order kept before it shipped, whose first package was deleted once delivered: the next one, new to the reader,
    /// is added by itself, and the deleted one isn't.
    func testThePackageThatShipsAfterADeletedOneArrivedIsAddedByItself() async throws {
        let imports = ShopImports(defaults: defaults())
        let own = ShopReading.orderKey("402-0000000-0000001")
        let keys = ShopReading.trackPages(try XCTUnwrap(ShopReaderAnswer.of(ShopReadingTests.ordersJSON)?.orders)).map(\.key)
        imports.saw(account, site: "amazon.fr", keys: [own, keys[0]])
        let read = read(AnswerPage(Self.pages()), imports: imports)
        let added = Added()
        _ = await read.run(ShopRead.Holding(gone: [own: ShopImport(order: UUID()), keys[0]: ShopImport(parcel: UUID())]),
                           with: added.adder)
        XCTAssertEqual(added.parcels.map(\.number), ["1Z999AA10123456784"])
        XCTAssertEqual(read.automatic, [keys[1], keys[2]])
        let kettle = try XCTUnwrap(try list(read).picks.first { $0.key == keys[0] })
        XCTAssertTrue(kettle.pickable && !read.ticked(kettle))
    }

    /// What a read on opening found: the lines it added by itself and those it couldn't, none once the reader was shown
    /// them, nor for a delivered line. The parcel list's line says what the reads added across their sites, named after
    /// the first that added some; else, with failures only, what they couldn't add.
    func testAFindSaysWhatItsReadAddedAndCouldntAndTheParcelListsLineSaysIt() async throws {
        let adding = read(AnswerPage(Self.pages()))
        _ = await adding.run(ShopRead.Holding(), with: Added().adder)
        let added = try XCTUnwrap(ShopFind.of(adding, seen: []))
        XCTAssertEqual([added.added, added.fresh], [2, 0])

        let failing = Added()
        failing.addFailure = URLError(.notConnectedToInternet)
        failing.keepFailure = URLError(.notConnectedToInternet)
        let unadded = read(AnswerPage(Self.pages()))
        _ = await unadded.run(ShopRead.Holding(), with: failing.adder)
        let couldnt = try XCTUnwrap(ShopFind.of(unadded, seen: []))
        XCTAssertEqual([couldnt.added, couldnt.fresh], [0, 2])
        let shown = try list(unadded).picks.map(\.key)
        XCTAssertNil(ShopFind.of(unadded, seen: Set(shown)))

        // The filters in Peek and the lamp kept before: the delivered kettle alone is left, which makes no find.
        let lamp = ShopReading.trackPages(try XCTUnwrap(ShopReaderAnswer.of(ShopReadingTests.ordersJSON)?.orders))[2].key
        let delivered = read(AnswerPage(Self.pages()))
        _ = await delivered.run(ShopRead.Holding(inPeek: ["1Z999AA10123456784"], added: [lamp: ShopImport(order: UUID())]),
                                with: Added().adder)
        XCTAssertEqual(try list(delivered).picks.filter(\.pickable).map(\.kind), [.delivered])
        XCTAssertNil(ShopFind.of(delivered, seen: []))

        let localizer = Localizer()
        let line = try XCTUnwrap(ShopFinds.line([couldnt, added, added]))
        XCTAssertEqual(line.key, "shopImport.addedLine.many")
        XCTAssertEqual(line.count, 4)
        XCTAssertTrue(line.find.read === adding)
        XCTAssertEqual([line.shown, line.opened, line.closed], ["shop-import-added-shown", "shop-import-added-open", "shop-import-added-close"])
        XCTAssertTrue(line.added)
        XCTAssertEqual(localizer.text(line.key, ["count": line.count, "shop": "Amazon"]), "Peek added 4 parcels from Amazon")
        XCTAssertEqual(localizer.text(line.key, ["count": 1, "shop": "Amazon"]), "Peek added 1 parcel from Amazon")

        let failed = try XCTUnwrap(ShopFinds.line([couldnt]))
        XCTAssertEqual(failed.key, "shopImport.found.many")
        XCTAssertEqual(failed.count, 2)
        XCTAssertTrue(failed.find.read === unadded)
        XCTAssertEqual([failed.shown, failed.opened], ["shop-import-found-shown", "shop-import-found-review"])
        XCTAssertNil(failed.closed, "Reviewed, not put away")
        XCTAssertFalse(failed.added)
        XCTAssertEqual(localizer.text(failed.key, ["count": failed.count, "shop": "Amazon"]), "2 new Amazon parcels")
        XCTAssertNil(ShopFinds.line([]))
    }

    // MARK: - More orders, and share links

    /// The orders page names the next, which names the next: a read opens three at most, and takes no order twice.
    func testAReadOpensTheNextOrdersPagesThreeAtMost() async throws {
        let first = #"""
            {"schema":1,"page":"orders","understood":true,"orders":[
              {"order":"402-0000000-0000001","placed":"2026-12-08","items":["Bouilloire électrique 1,7 L"],"packages":[
                {"order":"402-0000000-0000001","shipment":"SynthShip01","index":"0","items":["Bouilloire électrique 1,7 L"],
                 "track":"https://www.amazon.fr/progress-tracker/package?orderId=402-0000000-0000001&shipmentId=SynthShip01&packageIndex=0"}]}],
             "next":"https://www.amazon.fr/your-orders/orders?page=synthPage1&timeFilter=months-3"}
            """#
        let second = #"""
            {"schema":1,"page":"orders","understood":true,"orders":[
              {"order":"402-0000000-0000002","placed":"2026-12-12","items":["Lampe de bureau LED"],"packages":[
                {"order":"402-0000000-0000002","shipment":"SynthShip03","index":"0","items":["Lampe de bureau LED"],
                 "track":"https://www.amazon.fr/progress-tracker/package?orderId=402-0000000-0000002&shipmentId=SynthShip03&packageIndex=0"}]}],
             "next":"https://www.amazon.fr/your-orders/orders?page=synthPage2&timeFilter=months-3"}
            """#
        let third = #"""
            {"schema":1,"page":"orders","understood":true,"orders":[
              {"order":"402-0000000-0000001","placed":"2026-12-08","items":["Bouilloire électrique 1,7 L"],"packages":[]},
              {"order":"D01-0000000-0000003","placed":"2026-12-02","items":["Livre numérique : Un roman inventé"],"packages":[],"nothing":true}],
             "next":"https://www.amazon.fr/your-orders/orders?page=synthPage3&timeFilter=months-3"}
            """#
        let page = AnswerPage { url in
            let query = url.query ?? ""
            if url.path == "/your-orders/orders" {
                if query.contains("synthPage1") { return second }
                if query.contains("synthPage2") { return third }
                if query.contains("synthPage3") { return Self.noMore }
                return first
            }
            if query.contains("SynthShip01") { return ShopReadingTests.amazonDelivered }
            if query.contains("SynthShip03") { return ShopReadingTests.notShipped }
            return nil
        }
        let read = read(page)
        let outcome = await read.run(inPeek: [])
        XCTAssertEqual(outcome, .read)
        XCTAssertEqual(page.loads.prefix(3).map { $0.path }, Array(repeating: "/your-orders/orders", count: 3))
        XCTAssertFalse(page.loads.contains { ($0.query ?? "").contains("synthPage3") }, "A fourth orders page is opened")
        XCTAssertEqual(page.loads.dropFirst(3).map { ($0.query ?? "").contains("SynthShip0") }, [true, true])
        let list = try list(read)
        XCTAssertEqual(list.orders.compactMap(\.order).sorted(), ["402-0000000-0000001", "402-0000000-0000002", "D01-0000000-0000003"])
    }

    /// Amazon delivers the kettle itself, and the lamp's page names no number: the shop is asked for their share links,
    /// as its Share button does, and the read adds them by itself as parcels Peek's server follows by those links. The
    /// UPS package is added by its number. A link the shop gave is not asked for again.
    func testAReadAsksForTheShareLinksOfPackagesOnlyThePhoneCouldFollowAndAddsThemByThem() async throws {
        ShopRead.links = [:]
        let page = AnswerPage(Self.sharing)
        page.sharing = { _ in Self.asked(true) }
        page.shared = ["SynthShip01": [nil, #"{"link":"https://amzn.eu/d/synthKettle"}"#],
                       "SynthShip03": [#"{"link":"https://amzn.eu/d/synthLamp"}"#]]
        let read = read(page)
        let added = Added()
        let shareURL = { (token: String) in "https://www.amazon.fr/progress-tracker/package/share/?shareToken=\(token)&vt=SHARED_PACKAGE_TRACKING" }
        added.links = [
            "https://amzn.eu/d/synthKettle": ShopLinkOutcome.Found(trackingNumber: "synth-kettle", carrier: .amazonOrder,
                                                                    trackingURL: shareURL("synth-kettle")),
            "https://amzn.eu/d/synthLamp": ShopLinkOutcome.Found(trackingNumber: "synth-lamp", carrier: .amazonOrder,
                                                                  trackingURL: shareURL("synth-lamp"))
        ]
        let outcome = await read.run(ShopRead.Holding(), with: added.adder)
        XCTAssertEqual(outcome, .read)
        XCTAssertEqual(page.scripts.filter { $0.contains("{share:true}") }.count, 2)
        XCTAssertTrue(added.shareFailed.isEmpty)
        let list = try XCTUnwrap(read.list)
        let (kettle, filters, lamp) = (list.onTheWay[0].picks[0], list.onTheWay[0].picks[1], list.onTheWay[1].picks[0])
        XCTAssertEqual([kettle.share, filters.share, lamp.share], ["https://amzn.eu/d/synthKettle", nil, "https://amzn.eu/d/synthLamp"])
        XCTAssertEqual([kettle.kind, filters.kind, lamp.kind], [.onTheWay, .onTheWay, .onTheWay])

        // All three on their way and new to the reader, they are added by the read itself.
        XCTAssertEqual(read.automatic, [kettle.key, filters.key, lamp.key])
        XCTAssertTrue(read.picked(list).isEmpty)
        XCTAssertEqual(added.parcels.map(\.number), ["synth-kettle", "1Z999AA10123456784", "synth-lamp"])
        XCTAssertEqual(added.parcels.map(\.parcel.carrier), [.amazonOrder, .ups, .amazonOrder])
        XCTAssertEqual(added.parcels.map(\.url), [shareURL("synth-kettle"), nil, shareURL("synth-lamp")])
        XCTAssertEqual(added.parcels.map(\.label), ["Bouilloire électrique 1,7 L", "2 items: Filtres à eau", "Lampe de bureau LED"])
        XCTAssertEqual(added.shared, ["amazon.fr", "amazon.fr"])
        XCTAssertTrue(added.orders.isEmpty)
        XCTAssertTrue(added.readings.isEmpty, "Peek's server follows them")
        XCTAssertEqual(added.automatic, ["amazon.fr", "amazon.fr", "amazon.fr"])

        // The next read takes the links it was given.
        let again = AnswerPage(Self.sharing)
        again.sharing = { _ in Self.asked(true) }
        let next = self.read(again)
        _ = await next.run(inPeek: [])
        XCTAssertFalse(again.scripts.contains { $0.contains("{share:true}") })
        XCTAssertEqual(try self.list(next).onTheWay[0].picks[0].share, "https://amzn.eu/d/synthKettle")
    }

    /// Temu's orders, the socks' and the bell's, as its orders page names them.
    private static let temuSocks = #"""
        {"order":"PO-211-01","placed":"2026-12-10","items":["Wool socks"],"packages":[
          {"order":"PO-211-01","shipment":"SynthPkg01","items":["Wool socks"],"status":"In transit","number":"NG020000006117","carrier":"Speedaf"}]}
        """#
    private static let temuBell = #"""
        {"order":"PO-211-02","placed":"2026-12-09","items":["Bike bell"],"packages":[
          {"order":"PO-211-02","shipment":"SynthPkg02","items":["Bike bell"],"status":"In transit","number":"SY000000004FR","carrier":"Speedaf"}]}
        """#

    /// The bell in Peek, added by its number alone.
    private let bell = Parcel(id: UUID(), trackingNumber: "SY000000004FR", label: "Bell", carrier: .laPoste,
                              createdAt: "2026-12-13T10:00:00Z", syncStatus: .ok, notificationsMuted: false)

    /// Reads temu.com at `now`, days after its orders were placed, by its own rules: its orders page shows `orders`, and
    /// answers `links` in turn when asked for a share link. Answers the page, for what it was asked.
    @discardableResult
    private func readTemu(_ orders: [String], links: [String?], _ holding: ShopRead.Holding, _ added: Added,
                          _ imports: ShopImports, at now: Date = Date(timeIntervalSince1970: 1_797_800_000)) async throws -> AnswerPage {
        let served = try String(contentsOf: URL(fileURLWithPath: #filePath).deletingLastPathComponent().deletingLastPathComponent()
            .deletingLastPathComponent().appendingPathComponent("shared/shop-import/temu.json"), encoding: .utf8)
        let rules = Self.rules(served)
        let page = AnswerPage { _ in
            #"{"schema":1,"page":"orders","understood":true,"orders":[\#(orders.joined(separator: ","))]}"#
        }
        page.sharing = { _ in #"{"schema":1,"page":"orders","understood":true,"share":true}"# }
        page.shared = ["bgt_orders": links.map { link in link.map { #"{"link":"\#($0)"}"# } ?? #"{"link":null}"# }]
        let read = ShopRead(rules: rules, site: try XCTUnwrap(rules.sites.first), account: account, served: served,
                            reader: "(function () { return {}; })", imports: imports, pageTimeout: .seconds(5), now: { now })
        page.owner = read
        read.page = page
        _ = await read.run(holding, with: added.adder)
        return page
    }

    /// How many share links `page` was asked for.
    private func asked(_ page: AnswerPage) -> Int { page.scripts.filter { $0.contains(",{share:{") }.count }

    /// Temu's orders page names its packages' numbers and gives their share links: the read asks for each one's, a second
    /// apart, and opens no Track page. It adds the package it finds under its own number, followed by the link, and gives
    /// the parcel in Peek, added by its number alone, its link; both counted. The next read asks for neither again.
    func testTheLinksAnOrdersPageGivesFollowItsPackagesAndTheParcelsInPeek() async throws {
        ShopRead.links = [:]
        let imports = ShopImports(defaults: defaults())
        let added = Added()
        let links = ["https://share.temu.com/synthSocks1", "https://share.temu.com/synthBell2"]
        let page = try await readTemu([Self.temuSocks, Self.temuBell], links: links,
                                      ShopRead.Holding(inPeek: [bell.trackingNumber], parcels: [bell]), added, imports)

        XCTAssertEqual(page.loads.map(\.path), ["/bgt_orders.html"])
        XCTAssertEqual(asked(page), 2)
        XCTAssertEqual(added.parcels.map(\.number), ["NG020000006117"])
        XCTAssertEqual(added.parcels.map(\.parcel.carrier), [CarrierID(rawValue: "temu-order")])
        XCTAssertEqual(added.parcels.map(\.url), [links[0]])
        XCTAssertEqual(added.followed.map(\.parcel), [bell])
        XCTAssertEqual(added.followed.map(\.carrier), [CarrierID(rawValue: "temu-order")])
        XCTAssertEqual(added.followed.map(\.link), [links[1]])
        XCTAssertEqual(added.shared, ["temu.com"])
        XCTAssertEqual(added.linked, ["temu.com"])
        XCTAssertEqual(added.shareFailed, [])
        XCTAssertEqual(added.linksRead, [], "Nothing to look the link up for: the orders page named the number")

        var moved = bell
        moved.carrier = CarrierID(rawValue: "temu-order")
        let parcels = [moved] + added.parcels.map(\.parcel)
        let again = try await readTemu([Self.temuSocks, Self.temuBell], links: links,
                                       ShopRead.Holding(inPeek: Set(parcels.map(\.trackingNumber)),
                                                        added: imports.of(account, site: "temu.com"), parcels: parcels),
                                       added, imports)
        XCTAssertEqual(asked(again), 0)
        XCTAssertEqual(added.parcels.count, 1)
        XCTAssertEqual(added.followed.count, 1)
    }

    /// A link Peek's server refuses: counted, and the package is added by its number, its link asked for again a day
    /// later. One that didn't reach the server says nothing of the link: the package waits in the list.
    func testAPackageWhoseLinkTheServerRefusesIsAddedByItsNumber() async throws {
        ShopRead.links = [:]
        let imports = ShopImports(defaults: defaults())
        let link = "https://share.temu.com/synthSocks1"
        let offline = Added()
        offline.linkFailure = URLError(.notConnectedToInternet)
        try await readTemu([Self.temuSocks], links: [link], ShopRead.Holding(), offline, imports)
        XCTAssertEqual(offline.parcels.map(\.number), [])
        XCTAssertEqual(offline.shareFailed, [])

        let refused = Added()
        refused.linkFailure = DeliveryAPIError.service("Enter the tracking link")
        let now = Date(timeIntervalSince1970: 1_797_800_000)
        try await readTemu([Self.temuSocks], links: [link], ShopRead.Holding(), refused, imports, at: now)
        XCTAssertEqual(refused.parcels.map(\.number), ["NG020000006117"])
        XCTAssertEqual(refused.parcels.map(\.url), [nil])
        XCTAssertNotEqual(refused.parcels.map(\.parcel.carrier), [CarrierID(rawValue: "temu-order")])
        XCTAssertEqual(refused.shareFailed, ["unresolved"])
        XCTAssertEqual(refused.shared, [])
        XCTAssertEqual(imports.of(account, site: "temu.com")["PO-211-01/SynthPkg01/"],
                       ShopImport(parcel: refused.parcels.first?.parcel.id, triedAt: now))
    }

    /// A parcel in Peek whose link the shop refuses, or Peek's server does: counted, and left as it is for a day, after
    /// which a read asks for a new one.
    func testAParcelInPeekWhoseLinkDoesntComeIsAskedForAgainADayLater() async throws {
        ShopRead.links = [:]
        let imports = ShopImports(defaults: defaults())
        let added = Added()
        let start = Date(timeIntervalSince1970: 1_797_800_000)
        let hour: TimeInterval = 60 * 60
        func read(after hours: Double, _ link: String?) async throws -> Int {
            asked(try await readTemu([Self.temuBell], links: [link],
                                     ShopRead.Holding(inPeek: [bell.trackingNumber], added: imports.of(account, site: "temu.com"),
                                                      parcels: [bell]),
                                     added, imports, at: start.addingTimeInterval(hours * hour)))
        }
        let refused = try await read(after: 0, nil)
        XCTAssertEqual(refused, 1)
        XCTAssertEqual(added.shareFailed, ["refused"])
        let soon = try await read(after: 23, "https://share.temu.com/synthBell2")
        XCTAssertEqual(soon, 0)

        added.linkFailure = DeliveryAPIError.service("Enter the tracking link")
        let turnedAway = try await read(after: 24, "https://share.temu.com/synthBell2")
        XCTAssertEqual(turnedAway, 1)
        XCTAssertEqual(added.shareFailed, ["refused", "unresolved"])
        added.linkFailure = nil
        let waiting = try await read(after: 47, "https://share.temu.com/synthBell3")
        XCTAssertEqual(waiting, 0)
        XCTAssertTrue(added.followed.isEmpty)

        let given = try await read(after: 48, "https://share.temu.com/synthBell3")
        XCTAssertEqual(given, 1)
        XCTAssertEqual(added.followed.map(\.link), ["https://share.temu.com/synthBell3"])
        XCTAssertEqual(added.linked, ["temu.com"])
        XCTAssertEqual(imports.of(account, site: "temu.com")["PO-211-02/SynthPkg02/"],
                       ShopImport(parcel: bell.id, linkedAt: start.addingTimeInterval(48 * hour)))
    }

    /// The reader left the socks out of the list they were shown: the shop isn't asked for their link.
    func testAPackageLeftOutIsNotAskedFor() async throws {
        ShopRead.links = [:]
        let imports = ShopImports(defaults: defaults())
        imports.saw(account, site: "temu.com", keys: ["PO-211-01/SynthPkg01/"])
        let added = Added()
        let page = try await readTemu([Self.temuSocks], links: ["https://share.temu.com/synthSocks1"], ShopRead.Holding(), added, imports)
        XCTAssertEqual(asked(page), 0)
        XCTAssertTrue(added.parcels.isEmpty)
    }

    /// No share link: the shop gave none, the reader couldn't ask, nothing came in time, or Peek couldn't read the
    /// link. Each is counted, and the package is offered as without one. Rules without a way to ask stop the asking.
    func testAShareLinkThatDoesntComeIsCountedAndThePackageOfferedAsBefore() async throws {
        ShopRead.links = [:]
        let page = AnswerPage(Self.sharing)
        page.sharing = { url in Self.asked(!(url.query ?? "").contains("SynthShip03")) }
        page.shared = ["SynthShip01": [#"{"link":null}"#]]
        let read = read(page)
        let added = Added()
        _ = await read.run(ShopRead.Holding(), with: added.adder)
        XCTAssertEqual(added.shareFailed, ["refused", "unasked"])
        let list = try XCTUnwrap(read.list)
        XCTAssertEqual(list.picks.map(\.share), [nil, nil, nil, nil])
        XCTAssertEqual(list.picks.map(\.kind), [.onTheWay, .onTheWay, .notShipped, .nothing])

        let slow = AnswerPage(Self.sharing)
        slow.sharing = { _ in Self.asked(true) }
        slow.shared = ["SynthShip03": [#"{"link":"https://amzn.eu/d/synthLamp"}"#]]
        let late = self.read(slow, timeout: .milliseconds(600))
        let lateAdded = Added()
        lateAdded.unsupported = ["TBA312345678901"]
        _ = await late.run(ShopRead.Holding(), with: lateAdded.adder)
        let lateList = try XCTUnwrap(late.list)
        XCTAssertEqual(lateList.picks.map(\.share), [nil, nil, "https://amzn.eu/d/synthLamp", nil])

        // A link Peek can't read: the read adds the kettle by its number and keeps the lamp as an order.
        XCTAssertEqual(late.automatic, lateList.picks.prefix(3).map(\.key))
        XCTAssertNil(late.automaticFailure)
        XCTAssertEqual(lateAdded.linksRead, ["https://amzn.eu/d/synthLamp"])
        XCTAssertEqual(lateAdded.shareFailed, ["timeout", "unresolved"])
        XCTAssertEqual(lateAdded.parcels.map(\.number), ["TBA312345678901", "1Z999AA10123456784"])
        XCTAssertEqual(lateAdded.orders.map(\.label), ["Lampe de bureau LED"])
        XCTAssertTrue(lateAdded.shared.isEmpty)

        // Rules that say nothing of share links: the reader answers none, and no other package is asked for.
        let silent = AnswerPage(Self.sharing)
        silent.sharing = { _ in #"{"schema":1,"page":"track","understood":true}"# }
        let quiet = self.read(silent)
        let quietAdded = Added()
        _ = await quiet.run(ShopRead.Holding(), with: quietAdded.adder)
        XCTAssertEqual(silent.scripts.filter { $0.contains("{share:true}") }.count, 1)
        XCTAssertTrue(quietAdded.shareFailed.isEmpty)
    }

    /// The made-up orders with the kettle on its way, delivered by Amazon, and the lamp shipped without a number.
    private static func sharing(_ url: URL) -> String? {
        let query = url.query ?? ""
        if query.contains("SynthShip01") { return amazonOnItsWay }
        if query.contains("SynthShip03") { return shippedWithoutNumber }
        return pages()(url)
    }

    /// The reader's answer asked for a share link: whether it asked.
    private static func asked(_ asked: Bool) -> String {
        #"{"schema":1,"page":"track","understood":true,"share":\#(asked)}"#
    }

    private static let amazonOnItsWay = #"""
        {"schema":1,"page":"track","understood":true,"parcel":{"order":"402-0000000-0000001","shipment":"SynthShip01","index":"0",
          "code":"IN_TRANSIT","stage":"in_transit","text":"Arrive demain","number":"TBA312345678901","carrier":"Amazon",
          "timeZone":"Europe/Paris","updates":[],"dropped":0}}
        """#

    private static let shippedWithoutNumber = #"""
        {"schema":1,"page":"track","understood":true,"parcel":{"order":"402-0000000-0000002","shipment":"SynthShip03","index":"0",
          "code":"IN_TRANSIT","stage":"in_transit","text":"Arrive vendredi","number":null,"carrier":null,
          "timeZone":"Europe/Paris","updates":[],"dropped":0}}
        """#

    func testTheReadFollowsNoLinkOffTheSite() {
        let read = read(AnswerPage { _ in nil })
        XCTAssertEqual(read.navigation(to: URL(string: "https://www.example.com/"), mainFrame: true, followed: true), .block)
        XCTAssertEqual(read.navigation(to: read.start, mainFrame: true, followed: false), .allow)
    }

    // MARK: - What a read that fails reports

    /// A census as the reader writes it, made up.
    private static let census = #"{"page":"other","host":null,"path":"/gp/*/x","language":"fr-FR","width":390,"elements":812,"fingerprint":"0a1b2c3d","selectors":[{"rule":"orders.card","selector":".order-card","count":0}],"links":[{"path":"/gp/*","params":["ref"],"count":3}]}"#

    /// What the server heard of reads.
    private final class Reports {
        var sent: [ShopReadResultRequest] = []
        var client: ShopImportStore.Client {
            ShopImportStore.Client(read: { _ in .closed }, result: { [self] in sent.append($0) })
        }
    }

    func testAReadThatFailsReportsTheCensusOfTheLastPageItSaw() async throws {
        // The orders address lands on a page the reader doesn't know, and no other comes.
        let other = #"{"schema":1,"rules":"2026-12-13.7","page":"other","understood":false,"census":\#(Self.census)}"#
        let read = read(AnswerPage { _ in other }, timeout: .milliseconds(200))
        let outcome = await read.run(inPeek: [])
        XCTAssertEqual(outcome, .failed)

        let report = read.report(.failed)
        XCTAssertEqual(report.site, "amazon.fr")
        XCTAssertEqual(report.rulesVersion, "2026-12-13.7")
        XCTAssertEqual(report.census?.page, .other)
        XCTAssertEqual(report.census?.fingerprint, "0a1b2c3d")
        XCTAssertEqual(report.census?.selectors, [ShopPageCensusSelectorsItem(rule: "orders.card", selector: ".order-card", count: 0)])

        // The body as the server takes it: the census as the reader gave it, a null left out.
        let body = try XCTUnwrap(try JSONSerialization.jsonObject(with: JSONEncoder.deliveryTracker.encode(report)) as? [String: Any])
        XCTAssertEqual(body["outcome"] as? String, "failed")
        XCTAssertEqual(body["rulesVersion"] as? String, "2026-12-13.7")
        let census = try XCTUnwrap(body["census"] as? [String: Any])
        XCTAssertEqual(census["page"] as? String, "other")
        XCTAssertEqual(census["path"] as? String, "/gp/*/x")
        XCTAssertEqual(census["language"] as? String, "fr-FR")
        XCTAssertEqual(census["width"] as? Int, 390)
        XCTAssertEqual(census["elements"] as? Int, 812)
        XCTAssertNil(census["host"])
        XCTAssertEqual((census["links"] as? [[String: Any]])?.first?["params"] as? [String], ["ref"])

        // It goes as the read ends.
        let reports = Reports()
        read.ended(outcome!, connections: ShopConnections(defaults: defaults()), client: reports.client)
        for _ in 0..<50 where reports.sent.isEmpty { try await Task.sleep(for: .milliseconds(20)) }
        XCTAssertEqual(reports.sent, [report])
    }

    func testAnOrdersPageNotUnderstoodReportsItsCensusAndAReadReportsNone() async {
        let orders = Self.census.replacingOccurrences(of: #""page":"other""#, with: #""page":"orders""#)
        let page = #"{"schema":1,"rules":"2026-12-13.7","page":"orders","understood":false,"orders":[],"census":\#(orders)}"#
        let read = read(AnswerPage(Self.pages(orders: page)), timeout: .seconds(1))
        let outcome = await read.run(inPeek: [])
        XCTAssertEqual(outcome, .notUnderstood)
        XCTAssertEqual(read.report(.notUnderstood).census?.page, .orders)
        XCTAssertEqual(read.report(.notUnderstood).rulesVersion, "2026-12-13.7")

        // A read that reached its pages says how it went, and nothing of them.
        let fine = self.read(AnswerPage(Self.pages()))
        let fineOutcome = await fine.run(inPeek: [])
        XCTAssertEqual(fineOutcome, .read)
        XCTAssertEqual(fine.report(.read), ShopReadResultRequest(site: "amazon.fr", outcome: .read))
        // An error page counts too: its census is the one reported.
        let errored = AnswerPage { _ in #"{"schema":1,"rules":"2026-12-13.7","page":"other","understood":false,"census":\#(Self.census)}"# }
        let failing = self.read(errored)
        errored.errors = [failing.start!]
        _ = await failing.run(inPeek: [])
        XCTAssertEqual(failing.report(.failed).census?.fingerprint, "0a1b2c3d")
    }

    // MARK: - Sending a page

    /// The reader's answer on a page it masked, made up.
    private static let sampled = #"{"schema":1,"rules":"2026-12-13.7","page":"orders","understood":false,"orders":[],"census":\#(census.replacingOccurrences(of: #""page":"other""#, with: #""page":"orders""#)),"sample":{"layout":"<!doctype html><html><body><p>Xxxxxx 00</p></body></html>","cut":false}}"#

    /// A page's picture as a phone takes it, plain grey.
    private static func picture(width: Int = 1170, height: Int = 2400) -> CGImage {
        let context = CGContext(data: nil, width: width, height: height, bitsPerComponent: 8, bytesPerRow: 0,
                                space: CGColorSpace(name: CGColorSpace.sRGB)!, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
        context.setFillColor(CGColor(red: 0.8, green: 0.8, blue: 0.8, alpha: 1))
        context.fill(CGRect(x: 0, y: 0, width: width, height: height / 2))
        return context.makeImage()!
    }

    /// A read that failed, on a page that masks as `sampled` says.
    private func failedRead(_ given: AnswerPage? = nil) async -> ShopRead {
        let page = given ?? AnswerPage { _ in nil }
        if page.sampled == nil { page.sampled = { _ in Self.sampled } }
        if page.image == nil { page.image = Self.picture() }
        let read = read(page, timeout: .milliseconds(100))
        _ = await read.run(inPeek: [])
        return read
    }

    private static func width(_ jpeg: Data) -> Int? {
        CGImageSourceCreateWithData(jpeg as CFData, nil).flatMap { CGImageSourceCreateImageAtIndex($0, 0, nil) }?.width
    }

    func testPagesAreOfferedOnlyWhereTheShopsSignedRulesAskForThem() async {
        // amazon.json asks for them: the failed screen offers its page, the pick list the orders page.
        let failed = read(AnswerPage { _ in nil }, timeout: .milliseconds(100))
        XCTAssertTrue(failed.takesSamples)
        XCTAssertNil(failed.failedOffer, "Nothing before the read ends")
        _ = await failed.run(inPeek: [])
        XCTAssertEqual(failed.failedOffer, .failed)
        XCTAssertFalse(failed.missingOffer)
        let notUnderstood = read(AnswerPage(Self.pages(orders: Self.unbuilt("orders"))), timeout: .seconds(1))
        _ = await notUnderstood.run(inPeek: [])
        XCTAssertEqual(notUnderstood.failedOffer, .notUnderstood)
        let picking = read(AnswerPage(Self.pages()))
        _ = await picking.run(inPeek: [])
        XCTAssertTrue(picking.missingOffer)
        XCTAssertNil(picking.failedOffer)

        // Rules that don't ask offer nothing, and send nothing.
        let quiet = Self.served.replacingOccurrences(of: #""samples": true,"#, with: "")
        XCTAssertNotEqual(quiet, Self.served, "amazon.json's samples")
        let page = AnswerPage { _ in nil }
        page.sampled = { _ in Self.sampled }
        page.image = Self.picture()
        let none = read(page, timeout: .milliseconds(100), served: quiet)
        _ = await none.run(inPeek: [])
        XCTAssertFalse(none.takesSamples)
        XCTAssertNil(none.failedOffer)
        let sent = await none.sample(.failed)
        XCTAssertNil(sent)
        XCTAssertEqual(page.samples, 0)
        let quietPicking = read(AnswerPage(Self.pages()), served: quiet)
        _ = await quietPicking.run(inPeek: [])
        XCTAssertFalse(quietPicking.missingOffer)
    }

    func testASentPageIsTheMaskedPageWithItsPicture() async throws {
        let page = AnswerPage { _ in nil }
        let read = await failedRead(page)
        let made = await read.sample(.failed)
        let sample = try XCTUnwrap(made)
        XCTAssertEqual(page.samples, 1)
        XCTAssertTrue(page.scripts.contains { $0.contains("{sample:true}") && $0.contains(#""amazon.fr""#) })

        let request = sample.request
        XCTAssertEqual(request.site, "amazon.fr")
        XCTAssertEqual(request.why, .failed)
        XCTAssertEqual(request.rulesVersion, "2026-12-13.7")
        XCTAssertEqual(request.census.page, .orders)
        XCTAssertEqual(request.layout, "<!doctype html><html><body><p>Xxxxxx 00</p></body></html>")
        XCTAssertEqual(request.layoutCut, false)
        // The picture: a JPEG at most 1,080 wide, under 2,000,000 bytes, the one shown.
        let jpeg = try XCTUnwrap(Data(base64Encoded: try XCTUnwrap(request.screenshot)))
        XCTAssertEqual(jpeg, sample.picture)
        XCTAssertEqual(Array(jpeg.prefix(3)), [0xFF, 0xD8, 0xFF])
        XCTAssertLessThan(jpeg.count, 2_000_000)
        XCTAssertEqual(Self.width(jpeg), 1080)

        // The body as the server takes it.
        let body = try XCTUnwrap(try JSONSerialization.jsonObject(with: JSONEncoder.deliveryTracker.encode(request)) as? [String: Any])
        XCTAssertEqual(Set(body.keys), ["site", "why", "rulesVersion", "census", "layout", "layoutCut", "screenshot"])
        XCTAssertEqual(body["why"] as? String, "failed")
        XCTAssertEqual(body["layoutCut"] as? Bool, false)
        XCTAssertEqual((body["census"] as? [String: Any])?["fingerprint"] as? String, "0a1b2c3d")
        let notUnderstood = try JSONEncoder.deliveryTracker.encode(ShopPageSampleRequestWhy.notUnderstood)
        XCTAssertEqual(String(data: notUnderstood, encoding: .utf8), #""not_understood""#)
    }

    func testAPageRefusedOrPutBackIsntSent() async {
        // The reader refuses it (a sign-in or check page, a password field, a page off the site).
        let refused = AnswerPage { _ in nil }
        refused.sampled = { _ in #"{"schema":1,"rules":"2026-12-13.7","page":"other","understood":false,"census":\#(Self.census),"sample":null}"# }
        let refusedRead = await failedRead(refused)
        let refusedSample = await refusedRead.sample(.failed)
        XCTAssertNil(refusedSample)
        XCTAssertNil(refused.scripts.first { $0 == ShopReading.masked }, "Nothing pictured")

        // A page whose scripts put something back is masked again, then pictured.
        let once = AnswerPage { _ in nil }
        once.checks = ["changed"]
        let onceRead = await failedRead(once)
        let onceSample = await onceRead.sample(.failed)
        XCTAssertNotNil(onceSample)
        XCTAssertEqual(once.samples, 2)
        // Also where it changed while it was pictured.
        let during = AnswerPage { _ in nil }
        during.checks = ["masked", "changed"]
        let duringRead = await failedRead(during)
        let duringSample = await duringRead.sample(.failed)
        XCTAssertNotNil(duringSample)
        XCTAssertEqual(during.samples, 2)

        // One that keeps doing it isn't sent.
        let restless = AnswerPage { _ in nil }
        restless.checks = Array(repeating: "changed", count: 10)
        let restlessRead = await failedRead(restless)
        let restlessSample = await restlessRead.sample(.failed)
        XCTAssertNil(restlessSample)
        XCTAssertEqual(restless.samples, 3)

        // Nor one with no picture (a web view out of a window).
        let unseen = AnswerPage { _ in nil }
        let unseenRead = await failedRead(unseen)
        unseen.image = nil
        let unseenSample = await unseenRead.sample(.failed)
        XCTAssertNil(unseenSample)
    }

    func testSomethingMissingLoadsTheOrdersPageAgainAndSendsIt() async throws {
        let page = AnswerPage(Self.pages())
        page.sampled = { _ in Self.sampled }
        page.image = Self.picture()
        let read = read(page)
        _ = await read.run(inPeek: [])
        XCTAssertTrue(read.missingOffer)
        let loads = page.loads.count
        let made = await read.sample(.missing)
        XCTAssertEqual(made?.request.why, .missing)
        XCTAssertEqual(page.loads.count, loads + 1)
        XCTAssertEqual(page.loads.last, read.start)
        XCTAssertEqual(page.samples, 1)
    }

    /// It takes the page from the delivered packages still being read, which are left to the next read.
    func testSomethingMissingStopsTheDeliveredPackagesBeingRead() async throws {
        let imports = ShopImports(defaults: defaults())
        let shop = Account(orders: 4, open: [1], imports: imports, account: account)
        shop.stuck = [3]
        let page = AnswerPage(shop.answer)
        page.sampled = { _ in Self.sampled }
        page.image = Self.picture()
        let read = read(page, timeout: .seconds(60), imports: imports, now: { shop.now })
        _ = await read.run(shop.holding, with: Added().adder)
        let rest = Task { await read.rest() }
        while Self.tracks(page).last != 3 { try await Task.sleep(for: .milliseconds(10)) }
        let made = await read.sample(.missing)
        XCTAssertEqual(made?.request.why, .missing)
        let whole = await rest.value
        XCTAssertFalse(whole)
        XCTAssertEqual(Self.tracks(page), [1, 2, 3])
        XCTAssertEqual(page.loads.last, read.start)
        XCTAssertEqual(imports.kept(account, site: "amazon.fr")?.later, [shop.key(3), shop.key(4)])
    }

    func testSendingShowsThePageThenSaysWhetherPeekKeptIt() async throws {
        let read = await failedRead()
        let send = ShopPageSend(read: read, why: .failed)
        XCTAssertEqual(send.state, .preparing)
        await send.prepare()
        guard case .ready(let sample) = send.state else { return XCTFail("Ready, not \(send.state)") }
        XCTAssertEqual(send.image?.width, 1080, "The picture as sent")

        var sent: [ShopPageSampleRequest] = []
        await send.send { sent.append($0); return true }
        XCTAssertEqual(sent, [sample.request])
        XCTAssertEqual(send.state, .sent(sample))
        XCTAssertNil(read.failedOffer, "Once kept, it isn't offered again")

        // Not kept (the day's are in), refused (a shop that takes none now, too big, too many this hour), offline, or
        // nowhere to send it: it failed, and is offered again.
        let delivers: [(@MainActor (ShopPageSampleRequest) async throws -> Bool)?] = [
            { _ in false },
            { _ in throw DeliveryAPIError.serviceFailed(409) },
            { _ in throw DeliveryAPIError.rateLimited(60) },
            { _ in throw URLError(.notConnectedToInternet) },
            nil,
        ]
        for deliver in delivers {
            let other = await failedRead()
            let failing = ShopPageSend(read: other, why: .failed)
            await failing.prepare()
            await failing.send(deliver)
            XCTAssertEqual(failing.state, .failed)
            XCTAssertEqual(other.failedOffer, .failed)
        }

        // One that can't be prepared fails before anything goes.
        let refused = AnswerPage { _ in nil }
        refused.sampled = { _ in #"{"schema":1,"page":"orders","understood":false,"sample":null}"# }
        let refusedSend = ShopPageSend(read: await failedRead(refused), why: .failed)
        await refusedSend.prepare()
        XCTAssertEqual(refusedSend.state, .failed)
        XCTAssertNil(refusedSend.image)
    }

    func testAPictureIsAJPEGAtMost1080WideAndUnder2MB() throws {
        let phone = try XCTUnwrap(ShopPagePicture.jpeg(Self.picture(width: 1290, height: 2796)))
        XCTAssertEqual(Array(phone.prefix(3)), [0xFF, 0xD8, 0xFF])
        XCTAssertEqual(Self.width(phone), 1080)
        let narrow = try XCTUnwrap(ShopPagePicture.jpeg(Self.picture(width: 600, height: 1300)))
        XCTAssertEqual(Self.width(narrow), 600, "A narrower one keeps its width")

        // One too detailed for 2,000,000 bytes is made smaller until it fits.
        let (width, height) = (1080, 4000)
        var bytes = [UInt8](repeating: 0, count: width * height * 4)
        var state: UInt64 = 0x9E37_79B9_7F4A_7C15
        bytes.withUnsafeMutableBytes { raw in
            for index in raw.bindMemory(to: UInt64.self).indices {
                state ^= state << 13
                state ^= state >> 7
                state ^= state << 17
                raw.storeBytes(of: state, toByteOffset: index * 8, as: UInt64.self)
            }
        }
        let noise = try XCTUnwrap(CGImage(
            width: width, height: height, bitsPerComponent: 8, bitsPerPixel: 32, bytesPerRow: width * 4,
            space: CGColorSpace(name: CGColorSpace.sRGB)!, bitmapInfo: CGBitmapInfo(rawValue: CGImageAlphaInfo.noneSkipLast.rawValue),
            provider: CGDataProvider(data: Data(bytes) as CFData)!, decode: nil, shouldInterpolate: false, intent: .defaultIntent
        ))
        let fitted = try XCTUnwrap(ShopPagePicture.jpeg(noise))
        XCTAssertLessThan(fitted.count, 2_000_000)
        XCTAssertEqual(Array(fitted.prefix(3)), [0xFF, 0xD8, 0xFF])
    }

    // MARK: - The shared reader in WebKit

    /// The shared fixtures in a web view, each under the address it stands for on a made-up site (`shop.invalid`,
    /// which never resolves): no other page loads.
    private final class FixturePage: NSObject, ShopWebPage, WKNavigationDelegate {
        weak var owner: ShopRead?
        /// The fixture of the orders page.
        var orders = "orders"
        let web: WKWebView
        var loads: [URL] = []
        private var current: URL?

        init(width: CGFloat = 390) {
            let configuration = WKWebViewConfiguration()
            configuration.websiteDataStore = .nonPersistent()
            web = WKWebView(frame: CGRect(x: 0, y: 0, width: width, height: 844), configuration: configuration)
            super.init()
            web.navigationDelegate = self
        }

        private func fixture(_ url: URL) -> String? {
            let query = url.query ?? ""
            let name: String
            if url.path == "/your-orders/orders" {
                name = orders
            } else if query.contains("SynthShip01") {
                name = "track-amazon"
            } else if query.contains("SynthShip02") {
                name = "track-ups"
            } else if query.contains("SynthShip03") {
                name = "track-not-shipped"
            } else {
                return nil
            }
            let root = URL(fileURLWithPath: #filePath).deletingLastPathComponent().deletingLastPathComponent().deletingLastPathComponent()
            return try? String(contentsOf: root.appendingPathComponent("shared/shop-import/fixtures/amazon/\(name).html"), encoding: .utf8)
        }

        func load(_ url: URL) {
            loads.append(url)
            guard let html = fixture(url) else { return }
            current = url
            web.loadHTMLString(html, baseURL: url)
        }

        func reload() {}

        func evaluate(_ script: String) async -> String? {
            await withCheckedContinuation { answer in
                web.evaluateJavaScript(script, in: nil, in: .defaultClient) { result in
                    answer.resume(returning: try? result.get() as? String)
                }
            }
        }

        func picture() async -> CGImage? { await web.shopPicture() }

        func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction) async -> WKNavigationActionPolicy {
            action.request.url == current && action.navigationType == .other ? .allow : .cancel
        }

        func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
            if let current { owner?.finished(current) }
        }
    }

    func testTheSharedReaderReadsTheFixturesInWebKit() async throws {
        let served = Self.served.replacingOccurrences(of: #""hosts": ["www.amazon.fr", "amazon.fr"]"#, with: #""hosts": ["shop.invalid"]"#)
        XCTAssertNotEqual(served, Self.served, "amazon.fr's hosts in amazon.json")
        let rules = Self.rules(served)
        let site = try XCTUnwrap(rules.sites.first { $0.site == "amazon.fr" })
        let page = FixturePage()
        let read = ShopRead(rules: rules, site: site, account: account, served: served, reader: try XCTUnwrap(ShopReading.reader),
                            pageTimeout: webKitTimeout)
        page.owner = read
        read.page = page
        await startWebKit(on: page)

        let readOutcome = await read.run(inPeek: [])

        XCTAssertEqual(readOutcome, .read)
        // The orders page, its next (the same fixture: no order twice), then the Track pages of the two on their way.
        XCTAssertEqual(page.loads.map(\.host), Array(repeating: "shop.invalid", count: 4))
        XCTAssertEqual(try list(read).picks.map(\.kind), [.onTheWay, .notShipped, .nothing])
        // The delivered one's comes after the list.
        XCTAssertTrue(read.hasRest)
        let whole = await read.rest()
        XCTAssertTrue(whole)
        XCTAssertEqual(page.loads.map(\.host), Array(repeating: "shop.invalid", count: 5))
        let list = try list(read)
        XCTAssertEqual(list.onTheWay.map(\.order), ["402-0000000-0000001", "402-0000000-0000002"])
        XCTAssertEqual(list.delivered.map(\.order), ["D01-0000000-0000003"])
        XCTAssertEqual(list.picks.map(\.number), ["TBA312345678901", "1Z999AA10123456784", nil, nil])
        XCTAssertEqual(list.picks.map(\.kind), [.delivered, .onTheWay, .notShipped, .nothing])
        XCTAssertEqual(list.onTheWay[0].picks[1].carrier, "UPS")
    }

    /// The orders going back to the shop, each a parcel in Peek the carrier has delivered: the server hears of every
    /// return from the orders page alone.
    func testTheSharedReaderReadsReturnsInWebKit() async throws {
        let served = Self.served.replacingOccurrences(of: #""hosts": ["www.amazon.fr", "amazon.fr"]"#, with: #""hosts": ["shop.invalid"]"#)
        let rules = Self.rules(served)
        let site = try XCTUnwrap(rules.sites.first { $0.site == "amazon.fr" })
        let page = FixturePage()
        page.orders = "orders-returns"
        let read = ShopRead(rules: rules, site: site, account: account, served: served, reader: try XCTUnwrap(ShopReading.reader),
                            pageTimeout: webKitTimeout)
        page.owner = read
        read.page = page
        await startWebKit(on: page)
        var lines: [String: ShopImport] = [:]
        var shipments: [UUID: Int] = [:]
        var parcels: [Parcel] = []
        for (n, order) in [(10, 10), (11, 11), (12, 12), (13, 13), (14, 14), (15, 15), (16, 15), (17, 16)] {
            var parcel = Parcel(id: UUID(), trackingNumber: "1Z999AA101234567\(n)", label: "Article \(n)", carrier: .ups,
                                createdAt: "2026-12-12T10:00:00Z", syncStatus: .ok, notificationsMuted: false)
            parcel.shop = ParcelShop(site: "amazon.fr", returned: n == 14 || n == 16 ? .underWay : nil)
            parcels.append(parcel)
            shipments[parcel.id] = n
            lines["402-0000000-00000\(order)/SynthShip\(n)/0"] = ShopImport(parcel: parcel.id)
        }
        let added = Added()

        _ = await read.run(ShopRead.Holding(added: lines, parcels: parcels), with: added.adder)

        XCTAssertEqual(page.loads.count, 1, "No Track page")
        XCTAssertEqual(added.readings.map { "\(shipments[$0.0] ?? 0) \($0.1.returned?.state.rawValue ?? "-")" },
                       ["10 under_way", "11 under_way", "12 back", "13 under_way", "14 called_off", "15 back", "16 called_off"])
        XCTAssertEqual(added.readings.first?.1.returned?.text, "Your refund will be processed when we receive your item.")
        XCTAssertTrue(added.parcels.isEmpty)
    }

    #if os(iOS)
    /// The orders fixture masked by the shared reader in a web view on the screen, as under a read's sheet, then pictured:
    /// none of its words is left in the page, its layout or its picture's page.
    func testTheSharedReaderMasksAFixtureThatIsThenPictured() async throws {
        let served = Self.served.replacingOccurrences(of: #""hosts": ["www.amazon.fr", "amazon.fr"]"#, with: #""hosts": ["shop.invalid"]"#)
        let rules = Self.rules(served)
        let site = try XCTUnwrap(rules.sites.first { $0.site == "amazon.fr" })
        let window = try XCTUnwrap(UIApplication.shared.connectedScenes.compactMap { ($0 as? UIWindowScene)?.keyWindow }.first)
        let page = FixturePage()
        window.insertSubview(page.web, at: 0)
        defer { page.web.removeFromSuperview() }
        let read = ShopRead(rules: rules, site: site, account: account, served: served, reader: try XCTUnwrap(ShopReading.reader),
                            pageTimeout: webKitTimeout)
        page.owner = read
        read.page = page
        await startWebKit(on: page)
        let outcome = await read.run(inPeek: [])
        XCTAssertEqual(outcome, .read)

        let made = await read.sample(.missing)
        let sample = try XCTUnwrap(made)
        XCTAssertEqual(page.loads.last?.path, "/your-orders/orders")
        XCTAssertEqual(sample.request.census.page, .orders)
        XCTAssertNotNil(sample.request.census.width)
        XCTAssertFalse(sample.request.layout.isEmpty)
        let innerText = await page.evaluate("(function(){return document.body.innerText;})()")
        let text = try XCTUnwrap(innerText)
        for word in ["Bouilloire", "402-0000000-0000001", "Lampe"] {
            XCTAssertFalse(sample.request.layout.contains(word), word)
            XCTAssertFalse(text.contains(word), word)
        }
        XCTAssertEqual(Array(sample.picture.prefix(3)), [0xFF, 0xD8, 0xFF])
        XCTAssertLessThanOrEqual(try XCTUnwrap(Self.width(sample.picture)), 1080)
        XCTAssertLessThan(sample.picture.count, 2_000_000)
    }
    #endif
}
