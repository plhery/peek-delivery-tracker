import WebKit
import XCTest
@testable import PeekDeliveryTracker

/// A read of Amazon's site: the orders page, then the Track pages of the newest packages, each read once it has loaded,
/// and again while it builds itself, in a page the read's screen holds; the packages offered to pick, those on their
/// way ticked; Add adds them as the shop's parcels, sends what the Track page said of one the phone follows and keeps an
/// order not shipped yet. A page the reader doesn't recognise in time fails; a sign-in or check stops the read. The
/// pages are fakes answering what the reader would, and the shared fixtures (shared/shop-import/fixtures/amazon) under a
/// made-up address for the reader itself. Android's is ui/settings/ShopReadTest.kt.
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
        private var current: URL?

        init(_ answers: @escaping (URL) -> String?) { self.answers = answers }

        func load(_ url: URL) {
            loads.append(url)
            current = url
            guard answers(url) != nil else { return }
            Task { @MainActor [weak self, errors] in
                self?.owner?.at(url, error: errors.contains(url))
                self?.owner?.finished(url)
            }
        }

        func reload() {}

        func evaluate(_ script: String) async -> String? {
            scripts.append(script)
            guard let current else { return nil }
            if let part = building.keys.first(where: { current.absoluteString.contains($0) }),
               let first = building[part]?.first {
                building[part]?.removeFirst()
                return first
            }
            return answers(current)
        }
    }

    /// Amazon's pages for the made-up orders of ShopReadingTests: the orders page, then each package's Track page.
    private static func pages(orders: String = ShopReadingTests.ordersJSON, skipping: String? = nil) -> (URL) -> String? {
        { url in
            if url.path == "/your-orders/orders" { return orders }
            let query = url.query ?? ""
            if let skipping, query.contains(skipping) { return nil }
            if query.contains("SynthShip01") { return ShopReadingTests.amazonDelivered }
            if query.contains("SynthShip02") { return ShopReadingTests.upsOutForDelivery }
            if query.contains("SynthShip03") { return ShopReadingTests.notShipped }
            return nil
        }
    }

    private func read(_ page: ShopWebPage, timeout: Duration = .seconds(5), served: String = ShopReadTests.served,
                      imports: ShopImports? = nil) -> ShopRead {
        let rules = Self.rules(served)
        let site = rules.sites.first { $0.site == "amazon.fr" }!
        let read = ShopRead(rules: rules, site: site, account: account, served: served, reader: "(function () { return {}; })",
                            imports: imports, pageTimeout: timeout)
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
        var parcels: [(number: String, label: String, site: String, order: UUID?, parcel: Parcel)] = []
        var orders: [ParcelOrder] = []
        var orderDetails: [ShopOrderDetails] = []
        var readings: [(UUID, ShopReadingRequest)] = []
        var numbered: [String] = []
        var unsupported: Set<String> = []
        var keepFailure: Error?
        var addFailure: Error?

        var adder: ShopRead.Adder {
            ShopRead.Adder(
                add: { [self] number, label, carrier, site, order in
                    if let addFailure { throw addFailure }
                    let parcel = Parcel(id: UUID(), trackingNumber: number, label: label, carrier: carrier,
                                        createdAt: "2026-12-13T10:00:00Z",
                                        syncStatus: unsupported.contains(number) ? .unsupported : .pending,
                                        notificationsMuted: false)
                    parcels.append((number, label, site, order, parcel))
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
                numbered: { [self] site in numbered.append(site) }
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

        // The orders, then the Track pages, each read for amazon.fr with the rules as served.
        XCTAssertEqual(page.loads.first, read.start)
        XCTAssertEqual(page.loads.dropFirst().map { $0.query?.contains("SynthShip0") }, [true, true, true])
        XCTAssertEqual(page.loads.count, 4)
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
        XCTAssertEqual(added.parcels.map(\.label), ["Bouilloire électrique 1,7 L", "Filtres à eau, lot de 3"])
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
        // With its shop, the day it was placed, and its Track page's "shipping soon" as being prepared.
        XCTAssertEqual(added.orderDetails, [ShopOrderDetails(shop: "Amazon", orderedOn: "2026-12-12", stage: .preparing)])
        XCTAssertEqual(added.parcels.map(\.order), [nil, nil])
        // What went in shows as Already in Peek: nothing is left to add.
        XCTAssertEqual(read.done, [kettle.key, filters.key, lamp.key])
        XCTAssertTrue(read.picked(list).isEmpty)
        XCTAssertFalse(read.adding)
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
        XCTAssertEqual(page.loads.count, 4)
        // The orders page read three times, the UPS package's Track page twice, the two others once.
        XCTAssertEqual(page.scripts.count, 3 + 2 + 1 + 1)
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

        // The next read offers nothing of it again, even where the parcel has left Peek since.
        let next = read(AnswerPage(Self.pages()))
        let outcome = await next.run(ShopRead.Holding(added: kept, waiting: added.orders), with: Added().adder)
        XCTAssertEqual(outcome, .nothing)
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
        let list = try list(read)
        let (kettle, filters, lamp) = (list.onTheWay[0].picks[0], list.onTheWay[0].picks[1], list.onTheWay[1].picks[0])

        // The filters' package, the order's first with a number not in Peek, becomes the order's parcel, under its name.
        XCTAssertEqual(added.parcels.map(\.number), ["1Z999AA10123456784"])
        XCTAssertEqual(added.parcels.map(\.label), ["Filtres"])
        XCTAssertEqual(added.parcels.map(\.order), [waiting.id])
        XCTAssertEqual(added.numbered, ["amazon.fr"])
        XCTAssertEqual(read.done, [filters.key])
        XCTAssertFalse(read.ticked(filters))
        XCTAssertEqual(imports.of(account, site: "amazon.fr")[filters.key], ShopImport(parcel: added.parcels[0].parcel.id))
        // The kettle's Track page goes to its parcel.
        XCTAssertEqual(kettle.kind, .inPeek)
        XCTAssertEqual(added.readings.map { $0.0 }, [followed])
        XCTAssertEqual(added.readings.first?.1.status?.stage, .delivered)
        // Only the lamp is left, and it alone is new to the reader.
        XCTAssertEqual(read.picked(list).map(\.pick.key), [lamp.key])
        XCTAssertEqual(read.fresh([]).map(\.key), [lamp.key])
        XCTAssertEqual(read.fresh([lamp.key]).map(\.key), [])

        // Once shown, its lines are seen.
        ShopFinds(now: { Date() }).shown(read, imports: imports)
        XCTAssertEqual(imports.seen(account, site: "amazon.fr"), Set(list.picks.filter(\.pickable).map(\.key)))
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
        XCTAssertTrue(read.done.isEmpty)
        XCTAssertTrue(added.numbered.isEmpty)
        // An order no longer waiting (numbered elsewhere, or removed) takes nothing.
        let gone = self.read(AnswerPage(Self.pages()))
        let none = Added()
        _ = await gone.run(ShopRead.Holding(
            added: [ShopReading.orderKey("402-0000000-0000001"): ShopImport(order: waiting.id)]
        ), with: none.adder)
        XCTAssertTrue(none.parcels.isEmpty)
    }

    func testTheReadFollowsNoLinkOffTheSite() {
        let read = read(AnswerPage { _ in nil })
        XCTAssertEqual(read.navigation(to: URL(string: "https://www.example.com/"), mainFrame: true, followed: true), .block)
        XCTAssertEqual(read.navigation(to: read.start, mainFrame: true, followed: false), .allow)
    }

    // MARK: - The shared reader in WebKit

    /// The shared fixtures in a web view, each under the address it stands for on a made-up site (`shop.invalid`,
    /// which never resolves): no other page loads.
    private final class FixturePage: NSObject, ShopWebPage, WKNavigationDelegate {
        weak var owner: ShopRead?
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

        private static func fixture(_ url: URL) -> String? {
            let query = url.query ?? ""
            let name: String
            if url.path == "/your-orders/orders" {
                name = "orders"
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
            guard let html = Self.fixture(url) else { return }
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
                            pageTimeout: .seconds(20))
        page.owner = read
        read.page = page

        let readOutcome = await read.run(inPeek: [])

        XCTAssertEqual(readOutcome, .read)
        XCTAssertEqual(page.loads.map(\.host), Array(repeating: "shop.invalid", count: 4))
        let list = try list(read)
        XCTAssertEqual(list.onTheWay.map(\.order), ["402-0000000-0000001", "402-0000000-0000002"])
        XCTAssertEqual(list.delivered.map(\.order), ["D01-0000000-0000003"])
        XCTAssertEqual(list.picks.map(\.number), ["TBA312345678901", "1Z999AA10123456784", nil, nil])
        XCTAssertEqual(list.picks.map(\.kind), [.delivered, .onTheWay, .notShipped, .nothing])
        XCTAssertEqual(list.onTheWay[0].picks[1].carrier, "UPS")
    }
}
