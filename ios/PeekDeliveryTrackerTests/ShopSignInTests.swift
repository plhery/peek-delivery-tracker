import WebKit
import XCTest
@testable import PeekDeliveryTracker

/// Signing in to a shop's site: what each page is by the repository's rules, where the frame starts and where its page
/// may go, the data store of each account and site, the connections kept, and what the frame does with what its page
/// tells it. Android's are core/ShopSignInTests.kt and ui/settings/ShopImportSettingsTest.kt.
@MainActor
final class ShopSignInTests: XCTestCase {
    /// The rules the repository serves (shared/shop-import/amazon.json), signed as the server serves them.
    private static let amazon: ShopImportRules = {
        let root = URL(fileURLWithPath: #filePath).deletingLastPathComponent().deletingLastPathComponent().deletingLastPathComponent()
        let rules = try! String(contentsOf: root.appendingPathComponent("shared/shop-import/amazon.json"), encoding: .utf8)
        return ShopTestSigning.rules(rules)
    }()
    private var amazon: ShopImportRules { Self.amazon }
    /// Temu's rules as the server serves them (shared/shop-import/temu.json): its orders page is served to a reader who
    /// isn't signed in too, and its scripts then send them to the sign-in.
    private static let temu: String = {
        let root = URL(fileURLWithPath: #filePath).deletingLastPathComponent().deletingLastPathComponent().deletingLastPathComponent()
        return try! String(contentsOf: root.appendingPathComponent("shared/shop-import/temu.json"), encoding: .utf8)
    }()
    private var fr: ShopImportSite { amazon.sites.first { $0.site == "amazon.fr" }! }
    private var de: ShopImportSite { amazon.sites.first { $0.site == "amazon.de" }! }
    private let one = UUID(uuidString: "00000000-0000-4000-8000-000000000001")!
    private let two = UUID(uuidString: "00000000-0000-4000-8000-000000000002")!

    private func page(_ site: ShopImportSite, _ url: String) -> ShopPage { amazon.page(site, url: URL(string: url)) }

    func testEachPageIsKnownByItsAddress() {
        XCTAssertEqual(page(fr, "https://www.amazon.fr/ap/signin?openid.return_to=x"), .signIn)
        XCTAssertEqual(page(fr, "https://amazon.fr/ap/signin"), .signIn)
        XCTAssertEqual(page(fr, "https://www.amazon.fr/ap/cvf/request?arb=x"), .check)
        XCTAssertEqual(page(fr, "https://www.amazon.fr/ap/mfa?ie=UTF8"), .check)
        XCTAssertEqual(page(fr, "https://www.amazon.fr/errors/validateCaptcha"), .check)
        XCTAssertEqual(page(fr, "https://www.amazon.fr/your-orders/orders?ref_=nav"), .orders)
        XCTAssertEqual(page(fr, "https://WWW.AMAZON.FR:443/your-orders/orders/"), .orders)
        XCTAssertEqual(page(fr, "https://www.amazon.fr/"), .other)
        XCTAssertEqual(page(fr, "https://www.amazon.fr"), .other)
        // A path that only begins like a rule's is another page.
        XCTAssertEqual(page(fr, "https://www.amazon.fr/ap/signinx"), .other)
    }

    /// A site read in a language other than its own puts it first in the path (amazon.de in English, /-/en/): each page
    /// is known without it, as the reader knows it.
    func testAPageInAnotherLanguageIsKnownWithoutIt() {
        XCTAssertEqual(page(de, "https://www.amazon.de/-/en/your-orders/orders?ref_=nav"), .orders)
        XCTAssertEqual(page(de, "https://www.amazon.de/-/en_GB/your-orders/orders"), .orders)
        XCTAssertEqual(page(de, "https://www.amazon.de/-/en/ap/signin?openid.mode=checkid_setup"), .signIn)
        XCTAssertEqual(page(de, "https://www.amazon.de/-/en/ap/cvf/request"), .check)
        XCTAssertEqual(page(de, "https://www.amazon.de/-/en/"), .other)
        XCTAssertEqual(page(de, "https://www.amazon.de/-/english/your-orders/orders"), .other)
        // Only at the start of the path.
        XCTAssertEqual(page(de, "https://www.amazon.de/x/-/en/your-orders/orders"), .other)
        // Without a pattern, or with one this device can't read, the path stays as it is.
        XCTAssertEqual(ShopImportRules.withoutLanguage("/-/en/your-orders/orders", nil), "/-/en/your-orders/orders")
        XCTAssertEqual(ShopImportRules.withoutLanguage("/-/en/your-orders/orders", "("), "/-/en/your-orders/orders")
        XCTAssertEqual(ShopImportRules.withoutLanguage("/-/en", "^/-/[a-z]{2}"), "/")
    }

    func testAPageOffTheSiteIsElsewhere() {
        XCTAssertEqual(page(fr, "http://www.amazon.fr/your-orders/orders"), .elsewhere)
        XCTAssertEqual(page(fr, "https://www.amazon.de/your-orders/orders"), .elsewhere)
        XCTAssertEqual(page(de, "https://www.amazon.fr/ap/signin"), .elsewhere)
        XCTAssertEqual(page(fr, "https://www.amazon.fr:8443/your-orders/orders"), .elsewhere)
        XCTAssertEqual(page(fr, "https://www.amazon.fr.example/your-orders/orders"), .elsewhere)
        XCTAssertEqual(page(fr, "https://evil.example/?u=https://www.amazon.fr/"), .elsewhere)
        XCTAssertEqual(page(fr, "amazon://www.amazon.fr/your-orders/orders"), .elsewhere)
        XCTAssertEqual(page(fr, "about:blank"), .elsewhere)
        XCTAssertEqual(amazon.page(fr, url: nil), .elsewhere)
        XCTAssertTrue(amazon.keeps(fr, url: URL(string: "https://amazon.fr/ap/signin")))
        XCTAssertFalse(amazon.keeps(fr, url: URL(string: "https://www.amazon.com/ap/signin")))
    }

    func testTheFrameStartsAtTheSitesOrders() {
        XCTAssertEqual(amazon.ordersURL(fr)?.absoluteString, "https://www.amazon.fr/your-orders/orders")
        var bare = amazon
        bare.paths = nil
        XCTAssertNil(bare.ordersURL(fr))
        var hostless = fr
        hostless.hosts = []
        XCTAssertNil(amazon.ordersURL(hostless))
        // Rules without paths know no page but the site's.
        XCTAssertEqual(bare.page(fr, url: URL(string: "https://www.amazon.fr/ap/signin")), .other)
    }

    /// The main frame stays on the site over https; a link off it the reader followed opens in the browser, anything
    /// else off it goes nowhere. Frames inside the page go where the shop sends them.
    func testThePageStaysOnTheSite() {
        func go(_ url: String, mainFrame: Bool = true, followed: Bool = false) -> ShopNavigation {
            amazon.navigation(fr, to: URL(string: url), mainFrame: mainFrame, followed: followed)
        }
        XCTAssertEqual(go("https://www.amazon.fr/ap/signin?openid.mode=checkid_setup"), .allow)
        XCTAssertEqual(go("https://amazon.fr/your-orders/orders", followed: true), .allow)
        XCTAssertEqual(go("https://www.amazon.de/", followed: true), .browser)
        XCTAssertEqual(go("http://www.amazon.fr/ap/signin", followed: true), .browser)
        XCTAssertEqual(go("https://example.com/"), .block, "A redirect or a script's")
        XCTAssertEqual(go("http://www.amazon.fr/ap/signin"), .block)
        XCTAssertEqual(go("mailto:help@example.com", followed: true), .block)
        XCTAssertEqual(go("amazon://orders", followed: true), .block)
        XCTAssertEqual(go("https://ads.example/frame", mainFrame: false), .allow)
    }

    func testEachAccountAndSiteHasADataStoreOfItsOwn() async throws {
        XCTAssertEqual(shopDataStore(account: one, site: "amazon.fr"), shopDataStore(account: one, site: "AMAZON.FR"))
        XCTAssertNotEqual(shopDataStore(account: one, site: "amazon.fr"), shopDataStore(account: two, site: "amazon.fr"))
        XCTAssertNotEqual(shopDataStore(account: one, site: "amazon.fr"), shopDataStore(account: one, site: "amazon.de"))
        // WebKit takes it.
        let identifier = shopDataStore(account: two, site: "amazon.test")
        XCTAssertEqual(WKWebsiteDataStore(forIdentifier: identifier).identifier, identifier)
        // Clearing it up is best-effort: WebKit may still hold the store it just made and answer that it couldn't.
        try? await WKWebsiteDataStore.remove(forIdentifier: identifier)
    }

    func testAConnectionIsKeptForItsAccountOnThisDevice() throws {
        let suite = "ShopSignInTests.\(UUID().uuidString)"
        let defaults = try XCTUnwrap(UserDefaults(suiteName: suite))
        defer { defaults.removePersistentDomain(forName: suite) }
        var now = Date(timeIntervalSince1970: 1_797_152_400)
        let connections = ShopConnections(defaults: defaults) { now }
        connections.connected(one, shop: "amazon", site: "amazon.fr")
        XCTAssertEqual(connections.connections(one),
                       [ShopConnection(shop: "amazon", site: "amazon.fr", state: .connected, since: 1_797_152_400_000)])
        XCTAssertEqual(connections.connections(two), [])
        // Signing in again to the same site keeps one connection, from then.
        now += 60
        connections.connected(one, shop: "amazon", site: "amazon.fr")
        connections.connected(one, shop: "amazon", site: "amazon.de")
        XCTAssertEqual(connections.connections(one).map(\.site), ["amazon.fr", "amazon.de"])
        XCTAssertEqual(Set(connections.connections(one).map(\.since)), [1_797_152_460_000])
        // Kept: a store made afresh reads them back.
        XCTAssertEqual(ShopConnections(defaults: defaults).connections(one), connections.connections(one))
        // What can't be read is none.
        defaults.set(Data(#"[{"shop":"amazon""#.utf8), forKey: ShopConnections.key(one))
        XCTAssertEqual(connections.connections(one), [])
    }

    /// A read reaching the orders is the site's last read; one stopped at a sign-in or a check says so until the reader
    /// signs in again, which keeps the last read. A disconnection forgets the sites.
    func testAReadAndADisconnectionAreKept() throws {
        let suite = "ShopSignInTests.\(UUID().uuidString)"
        let defaults = try XCTUnwrap(UserDefaults(suiteName: suite))
        defer { defaults.removePersistentDomain(forName: suite) }
        var now = Date(timeIntervalSince1970: 1_797_152_400)
        let connections = ShopConnections(defaults: defaults) { now }
        connections.connected(one, shop: "amazon", site: "amazon.fr")
        connections.connected(one, shop: "amazon", site: "amazon.de")
        now += 60
        connections.read(one, site: "amazon.fr", state: .connected)
        connections.read(one, site: "amazon.de", state: .signedOut)
        // A site not connected here stays so.
        connections.read(one, site: "amazon.it", state: .connected)
        XCTAssertEqual(connections.connections(one), [
            ShopConnection(shop: "amazon", site: "amazon.fr", state: .connected, since: 1_797_152_400_000, read: 1_797_152_460_000),
            ShopConnection(shop: "amazon", site: "amazon.de", state: .signedOut, since: 1_797_152_400_000),
        ])
        now += 60
        connections.read(one, site: "amazon.fr", state: .check)
        XCTAssertEqual(connections.connections(one).first { $0.site == "amazon.fr" }?.read, 1_797_152_460_000)
        connections.connected(one, shop: "amazon", site: "amazon.fr")
        XCTAssertEqual(connections.connections(one).first { $0.site == "amazon.fr" },
                       ShopConnection(shop: "amazon", site: "amazon.fr", state: .connected, since: 1_797_152_520_000,
                                      read: 1_797_152_460_000))
        connections.disconnect(one, sites: ["amazon.fr"])
        XCTAssertEqual(connections.connections(one).map(\.site), ["amazon.de"])
        connections.disconnect(one, sites: ["amazon.de", "amazon.it"])
        XCTAssertEqual(connections.connections(one), [])
        // A connection kept before reads were is read without one.
        defaults.set(Data(#"[{"shop":"amazon","site":"amazon.fr","state":"Connected","since":1}]"#.utf8),
                     forKey: ShopConnections.key(one))
        XCTAssertEqual(connections.connections(one), [ShopConnection(shop: "amazon", site: "amazon.fr", state: .connected, since: 1)])
    }

    /// A site connected is read as Peek comes to the front once its last read, or its sign-in before the first, is 30
    /// minutes old; one that signed the reader out or asks a check waits for them.
    func testAConnectedSiteIsReadOnOpeningEveryThirtyMinutesAtMost() {
        let gap = ShopConnection.openingReadGap
        let read = ShopConnection(shop: "amazon", site: "amazon.fr", state: .connected, since: 1_000, read: 10_000)
        XCTAssertFalse(read.dueOnOpening(10_000 + gap - 1))
        XCTAssertTrue(read.dueOnOpening(10_000 + gap))
        let new = ShopConnection(shop: "amazon", site: "amazon.fr", state: .connected, since: 1_000)
        XCTAssertFalse(new.dueOnOpening(1_000 + gap - 1))
        XCTAssertTrue(new.dueOnOpening(1_000 + gap))
        XCTAssertFalse(ShopConnection(shop: "amazon", site: "amazon.fr", state: .signedOut, since: 1_000, read: 10_000).dueOnOpening(10_000 + gap))
        XCTAssertFalse(ShopConnection(shop: "amazon", site: "amazon.fr", state: .check, since: 1_000, read: 10_000).dueOnOpening(10_000 + gap))
    }

    /// The shop's screen lists its sites connected here that the server offers, in the rules' order; "Add an Amazon
    /// site" the open ones left; the shops page and Settings say how they stand: the first site in trouble, else when
    /// one was last read.
    func testAShopsSitesStandAsConnectedHere() {
        // The repository's rules with three of their sites: amazon.es then isn't offered.
        var amazon = self.amazon
        amazon.sites = amazon.sites.filter { ["amazon.fr", "amazon.de", "amazon.it"].contains($0.site) }
        var paused = amazon
        paused.sites = amazon.sites.map { site in
            var site = site
            if site.site == "amazon.it" {
                site.enabled = false
                site.reason = "paused"
            }
            return site
        }
        let de = ShopConnection(shop: "amazon", site: "amazon.de", state: .signedOut, since: 1, read: 2_000)
        let es = ShopConnection(shop: "amazon", site: "amazon.es", state: .connected, since: 1)
        let fr = ShopConnection(shop: "amazon", site: "amazon.fr", state: .connected, since: 1, read: 5_000)
        let other = ShopConnection(shop: "other", site: "other.fr", state: .connected, since: 1)
        let connections = [de, es, fr, other]
        // amazon.es isn't offered.
        XCTAssertEqual(amazon.connected(connections).map(\.site), ["amazon.fr", "amazon.de"])
        XCTAssertEqual(amazon.toConnect(connections).map(\.site), ["amazon.it"])
        XCTAssertEqual(paused.toConnect(connections).map(\.site), [])
        XCTAssertEqual(amazon.standing(connections), ShopStanding(sites: 2, read: Date(timeIntervalSince1970: 5), trouble: de))
        XCTAssertNil(amazon.standing([es, other]))

        let localizer = Localizer()
        let original = localizer.language
        defer { localizer.language = original }
        localizer.language = .en
        let now = Date(timeIntervalSince1970: 5 + 12 * 60)
        func line(_ connections: [ShopConnection]) -> String? {
            shopImportLine([amazon], connections, localizer: localizer, now: now).map { "\($0.warning ? "!" : "")\($0.text)" }
        }
        XCTAssertEqual(line(connections), "!amazon.de signed you out")
        let check = ShopConnection(shop: "amazon", site: "amazon.de", state: .check, since: 1)
        XCTAssertEqual(line([fr, check]), "!amazon.de: confirm it’s you")
        XCTAssertEqual(line([fr]), "Amazon · read 12 min ago")
        XCTAssertNil(line([ShopConnection(shop: "amazon", site: "amazon.fr", state: .connected, since: 1)]))
        XCTAssertNil(line([]))
        XCTAssertEqual(localizer.text("shopImport.sitesRead.many", ["count": 1, "age": "just now"]), "1 site · read just now")
        XCTAssertEqual(localizer.text("shopImport.inPeek.many", ["count": 5]), "5 parcels in Peek")
    }

    /// Settings lists the shops with a site on this device first, whatever they stand at, then the others, each in the
    /// server's order. A shop's row counts its parcels in Peek; its screen lists under In Peek those still to come, the
    /// one expected soonest first and those with no day after, then its orders still open.
    func testSettingsListsConnectedShopsFirstAndAShopsScreenWhatItHoldsInPeek() throws {
        let temu = ShopTestSigning.rules(Self.temu)
        let signedOut = ShopConnection(shop: "amazon", site: "amazon.fr", state: .signedOut, since: 1)
        let listed = ShopImportRules.listed([temu, amazon], [signedOut])
        XCTAssertEqual([listed.connected.map(\.shop), listed.more.map(\.shop)], [["amazon"], ["temu"]])
        let none = ShopImportRules.listed([temu, amazon], [])
        XCTAssertEqual([none.connected.map(\.shop), none.more.map(\.shop)], [[], ["temu", "amazon"]])

        func parcel(_ number: String, site: String? = "amazon.fr", expected: String? = nil, from: FromShop? = nil) -> Parcel {
            var parcel = Parcel(id: UUID(), trackingNumber: number, label: number, carrier: .amazonLogistics,
                                createdAt: "2026-12-01T09:00:00Z", syncStatus: .unsupported, notificationsMuted: false)
            parcel.shop = site.map { ParcelShop(site: $0, readAt: "2026-12-10T09:00:00Z") }
            parcel.fromShop = from
            parcel.expectedDelivery = expected
            return parcel
        }
        var delivered = parcel("TBA309182736455")
        delivered.trackingEvents = [TrackingEvent(id: UUID(), packageID: delivered.id, stage: .delivered, description: "Delivered",
                                                  occurredAt: "2026-12-12T09:00:00Z")]
        var archived = parcel("TBA316450927381", expected: "2026-12-17")
        archived.archivedAt = "2026-12-12T09:00:00Z"
        let parcels = [
            parcel("TBA312345678901"), parcel("TBA305918274631", site: "amazon.de", expected: "2026-12-20"),
            parcel("TBA318273645509", expected: "2026-12-18"), delivered, archived,
            parcel("TESTPARCEL123789", site: "temu.com", expected: "2026-12-17"), parcel("TBA301928374655", site: nil),
            parcel("TBA314263748590"), parcel("TBA307715420963", site: nil, from: FromShop(id: .amazon, name: "Amazon")),
            parcel("TESTPARCEL456123", site: nil, from: FromShop(name: "amazon")),
            parcel("TESTPARCEL789456", site: nil, from: FromShop(id: .temu, name: "Amazon")),
        ]
        XCTAssertEqual(amazon.inPeek(parcels).map(\.trackingNumber), [
            "TBA312345678901", "TBA305918274631", "TBA318273645509", "TBA309182736455", "TBA316450927381", "TBA314263748590",
            "TBA307715420963", "TESTPARCEL456123",
        ])

        func order(_ label: String, _ shop: FromShop?, stage: OrderStage? = .shipped, archived: Bool = false) -> ParcelOrder {
            ParcelOrder(id: UUID(), label: label, createdAt: "2026-12-01T09:00:00.000Z", fromShop: shop, stage: stage,
                        archivedAt: archived ? "2026-12-12T09:00:00Z" : nil)
        }
        let orders = [
            order("Kettle", FromShop(id: .amazon, name: "Amazon")), order("Lamp", FromShop(name: "amazon"), stage: nil),
            order("Desk", FromShop(id: .amazon, name: "Amazon"), stage: .delivered),
            order("Chair", FromShop(id: .amazon, name: "Amazon"), stage: .cancelled),
            order("Rug", FromShop(id: .amazon, name: "Amazon"), archived: true),
            order("Mug", FromShop(id: .temu, name: "Amazon")), order("Pen", nil),
        ]
        let held = amazon.held(parcels, orders: orders)
        XCTAssertEqual(held.parcels.map(\.trackingNumber), ["TBA318273645509", "TBA305918274631", "TBA312345678901", "TBA314263748590",
                                                      "TBA307715420963", "TESTPARCEL456123"])
        XCTAssertEqual(held.orders.map(\.label), ["Kettle", "Lamp"])
        XCTAssertTrue(amazon.held([delivered, archived], orders: []).isEmpty)
    }

    // MARK: - The frame

    private final class FakePage: ShopWebPage {
        var loads: [URL] = []
        var reloads = 0
        /// What the shop reader answers, in turn, the last one again once they run out; how often it was asked.
        var answers: [String?] = []
        var reads = 0
        var failure: ShopReadFailure?
        func load(_ url: URL) { loads.append(url) }
        func reload() { reloads += 1 }
        func evaluate(_ script: String) async -> String? {
            reads += 1
            return answers.count > 1 ? answers.removeFirst() : answers.first ?? nil
        }
    }

    private static let notUnderstood = #"{"page":"orders","understood":false}"#
    private static let understood = #"{"page":"orders","understood":true,"orders":[]}"#
    private static let signInAnswer = #"{"page":"signIn","understood":true}"#
    private let orders = URL(string: "https://www.amazon.fr/your-orders/orders")!

    private func readingFrame(patience: Duration = .seconds(30)) -> ShopFrame {
        ShopFrame(rules: amazon, site: fr, account: one, script: "reader", patience: patience, count: { _, _ in },
                  open: { _ in }, connected: { [unowned self] in connected += 1; checked = $0 })
    }

    private func waitUntil(_ done: () -> Bool, within: Duration = .seconds(10)) async throws {
        let clock = ContinuousClock()
        let end = clock.now + within
        while !done() && clock.now < end { try await Task.sleep(for: .milliseconds(50)) }
        XCTAssertTrue(done())
    }

    private var counted: [String] = []
    private var opened: [URL] = []
    private var connected = 0
    /// Whether the reader answered the shop's check in the frame, as it connected.
    private var checked: Bool?

    private func frame(checking: Bool = false) -> ShopFrame {
        ShopFrame(rules: amazon, site: fr, account: one, checking: checking, count: { [unowned self] in counted.append([$0, $1].compactMap(\.self).joined(separator: " ")) },
                  open: { [unowned self] in opened.append($0) }, connected: { [unowned self] in connected += 1; checked = $0 })
    }

    func testTheFrameOpensTheSitesOrdersInItsOwnDataStore() {
        let frame = frame()
        XCTAssertEqual(frame.start?.absoluteString, "https://www.amazon.fr/your-orders/orders")
        XCTAssertEqual(frame.store, shopDataStore(account: one, site: "amazon.fr"))
        XCTAssertEqual(frame.host, "www.amazon.fr")
        frame.at(URL(string: "https://amazon.fr/ap/signin")!, error: false)
        XCTAssertEqual(frame.host, "amazon.fr")
    }

    /// A check counts once; the orders reached connect the site, once. Orders the shop answered with an error (its robot
    /// page) connect nothing.
    func testTheOrdersReachedConnectTheSite() {
        let frame = frame()
        frame.at(URL(string: "https://www.amazon.fr/ap/signin?openid.mode=checkid_setup")!, error: false)
        frame.at(URL(string: "https://www.amazon.fr/ap/cvf/request?arb=synthetic")!, error: false)
        frame.at(URL(string: "https://www.amazon.fr/ap/mfa?arb=synthetic")!, error: false)
        XCTAssertEqual(counted, ["shop-import-check-shown"])
        XCTAssertEqual(connected, 0)
        frame.at(URL(string: "https://www.amazon.fr/your-orders/orders?ref_=synthetic")!, error: true)
        XCTAssertEqual(connected, 0)
        XCTAssertFalse(frame.signedIn)
        frame.at(URL(string: "https://www.amazon.fr/your-orders/orders?ref_=synthetic")!, error: false)
        frame.at(URL(string: "https://www.amazon.fr/your-orders/orders?page=2")!, error: false)
        XCTAssertEqual(connected, 1)
        XCTAssertTrue(frame.signedIn)
        XCTAssertEqual(counted, ["shop-import-check-shown"])
    }

    /// Orders the shop refuses (403) show its check at their own address: it counts once, as a check, and the orders
    /// connect once the reader passed it, saying so. Another error isn't one, nor a sign-in answered so.
    func testOrdersTheShopRefusesCountAsItsCheck() {
        let frame = frame()
        let page = FakePage()
        frame.page = page
        page.failure = ShopReadFailure(reason: .http, status: 503)
        frame.at(orders, error: true)
        XCTAssertEqual(counted, [])
        page.failure = ShopReadFailure(reason: .http, status: 403)
        frame.at(URL(string: "https://www.amazon.fr/ap/signin")!, error: true)
        XCTAssertEqual(counted, [])
        frame.at(orders, error: true)
        frame.at(orders, error: true)
        XCTAssertEqual(counted, ["shop-import-check-shown"])
        XCTAssertEqual(connected, 0)
        page.failure = nil
        frame.at(orders, error: false)
        XCTAssertEqual(connected, 1)
        XCTAssertEqual(checked, true)
        XCTAssertEqual(counted, ["shop-import-check-shown"])

        let plain = self.frame()
        plain.at(orders, error: false)
        XCTAssertEqual(connected, 2)
        XCTAssertEqual(checked, false)
        // Opened for the check a read ran into, it was answered even where the shop shows the orders at once.
        self.frame(checking: true).at(orders, error: false)
        XCTAssertEqual(connected, 3)
        XCTAssertEqual(checked, true)
    }

    /// A sign-in that lands on the orders in a language other than the site's own connects it.
    func testASignInLandingOnTheOrdersInAnotherLanguageConnects() {
        let frame = frame()
        frame.at(URL(string: "https://www.amazon.fr/-/en/ap/signin?openid.mode=checkid_setup")!, error: false)
        XCTAssertEqual(connected, 0)
        frame.at(URL(string: "https://www.amazon.fr/-/en/your-orders/orders")!, error: false)
        XCTAssertEqual(connected, 1)
        XCTAssertTrue(frame.signedIn)
    }

    /// A shop that serves its orders page to a reader who isn't signed in too (Temu, AliExpress), and only then sends them
    /// to its sign-in, connects nothing at its orders' address: the shop reader reads them every half second while the
    /// frame is at them, and they connect once it understands them. The sign-in isn't read.
    func testTheOrdersConnectOnceTheReaderUnderstandsThem() async throws {
        let frame = readingFrame()
        let page = FakePage()
        frame.page = page
        page.answers = [Self.notUnderstood]
        frame.at(orders, error: false)
        try await waitUntil { page.reads >= 2 }
        XCTAssertEqual(connected, 0)
        XCTAssertFalse(frame.signedIn)

        frame.at(URL(string: "https://www.amazon.fr/ap/signin?openid.mode=checkid_setup")!, error: false)
        let reads = page.reads
        try await Task.sleep(for: .milliseconds(1200))
        XCTAssertEqual(page.reads, reads, "The sign-in isn't read")
        XCTAssertEqual(connected, 0)

        page.answers = [Self.notUnderstood, Self.understood]
        frame.at(URL(string: "https://www.amazon.fr/your-orders/orders?ref_=synthetic")!, error: false)
        try await waitUntil { connected == 1 }
        XCTAssertTrue(frame.signedIn)
        frame.at(URL(string: "https://www.amazon.fr/your-orders/orders?page=2")!, error: false)
        try await Task.sleep(for: .milliseconds(700))
        XCTAssertEqual(connected, 1)
    }

    /// An orders page the reader never understands connects after the frame's patience, so the read reports how it is
    /// built; one asking to sign in on the orders' own address (a password field) waits while the reader answers it. A
    /// frame whose sheet has gone connects nothing.
    func testOrdersTheReaderDoesntUnderstandConnectAfterAWhile() async throws {
        let frame = readingFrame(patience: .seconds(1))
        let page = FakePage()
        frame.page = page
        page.answers = [Self.signInAnswer]
        frame.at(orders, error: false)
        try await Task.sleep(for: .seconds(2))
        XCTAssertEqual(connected, 0)
        page.answers = [Self.notUnderstood]
        try await waitUntil { connected == 1 }

        let gone = readingFrame(patience: .milliseconds(300))
        let other = FakePage()
        gone.page = other
        other.answers = [Self.understood]
        gone.at(orders, error: false)
        gone.left()
        try await Task.sleep(for: .seconds(1))
        XCTAssertEqual(connected, 1)
        XCTAssertFalse(gone.signedIn)
    }

    /// In WebKit, with the app's shop reader and Temu's rules as served: Temu's orders page as a reader who isn't signed
    /// in gets it, before its scripts send them to the sign-in, connects nothing; the orders of one who is, none in them,
    /// connect.
    func testTemusOrdersPageConnectsOnlyOnceItHoldsTheReadersOrders() async throws {
        let rules = ShopTestSigning.rules(Self.temu)
        let site = try XCTUnwrap(rules.sites.first { $0.site == "temu.com" })
        let script = ShopReading.script(source: try XCTUnwrap(ShopReading.reader), rules: Self.temu, site: site.site)
        let frame = ShopFrame(rules: rules, site: site, account: two, script: script, count: { _, _ in }, open: { _ in },
                              connected: { [unowned self] in connected += 1; checked = $0 })
        let page = WebKitShopPage(owner: frame)
        frame.page = page
        let start = try XCTUnwrap(frame.start)
        XCTAssertEqual(start.absoluteString, "https://www.temu.com/bgt_orders.html")
        await startWebKit(on: page)
        page.web.loadHTMLString("<!doctype html><html><body><div id=\"main\"></div></body></html>", baseURL: start)
        try await waitUntil({ frame.url == start && !page.web.isLoading }, within: webKitTimeout)
        try await Task.sleep(for: .milliseconds(1500))
        XCTAssertEqual(connected, 0)

        let root = URL(fileURLWithPath: #filePath).deletingLastPathComponent().deletingLastPathComponent().deletingLastPathComponent()
        let empty = try String(contentsOf: root.appendingPathComponent("shared/shop-import/fixtures/temu/orders-empty-mobile.html"),
                               encoding: .utf8)
        page.web.loadHTMLString(empty, baseURL: start)
        try await waitUntil({ connected == 1 }, within: webKitTimeout)
        XCTAssertTrue(frame.signedIn)
        page.web.stopLoading()
    }

    /// A link off the site opens in the browser; reload reloads the page; a page that didn't load says so until Try again
    /// makes it afresh at the orders.
    func testReloadAndTryAgain() {
        let frame = frame()
        let page = FakePage()
        frame.page = page
        frame.elsewhere(URL(string: "https://www.amazon.de/")!)
        XCTAssertEqual(opened, [URL(string: "https://www.amazon.de/")!])
        frame.at(URL(string: "https://www.amazon.fr/ap/signin")!, error: false)
        frame.loading(0.4)
        frame.loadFailed()
        XCTAssertTrue(frame.failed)
        frame.reload()
        XCTAssertFalse(frame.failed)
        XCTAssertEqual(page.reloads, 1)
        frame.loadFailed()
        frame.again()
        XCTAssertFalse(frame.failed)
        XCTAssertEqual(frame.attempt, 1)
        XCTAssertEqual(frame.progress, 0)
        XCTAssertEqual(frame.url, frame.start)
        XCTAssertEqual(connected, 0)
    }

    private final class FakeWindow: ShopSignInWindow {
        let own: Bool
        var reloads = 0
        var gone = 0
        init(own: Bool = false) { self.own = own }
        func reload() { reloads += 1 }
        func tearDown() { gone += 1 }
    }

    /// The main frame's answer is a file, which no page shows. WebKit can't let go of one it didn't make: `main` stays.
    private final class FileAnswer: WKNavigationResponse {
        static let main = FileAnswer()
        override var isForMainFrame: Bool { true }
        override var canShowMIMEType: Bool { false }
        override var response: URLResponse {
            URLResponse(url: URL(string: "https://www.amazon.fr/file")!, mimeType: "application/octet-stream", expectedContentLength: 1, textEncodingName: nil)
        }
    }

    private let google = URL(string: "https://accounts.google.com/v3/signin/identifier")!

    /// A window is for a sign-in with Google, Facebook or Apple, and goes to their sites and the shop's domains alone.
    func testAWindowGoesToTheSignInsAndTheShop() {
        let frame = frame()
        func url(_ text: String) -> URL? { URL(string: text) }
        XCTAssertEqual(ShopSignInAccount.at(google), .google)
        XCTAssertEqual(ShopSignInAccount.at(url("https://www.facebook.com/v19.0/dialog/oauth?client_id=1")), .facebook)
        XCTAssertEqual(ShopSignInAccount.at(url("https://m.facebook.com/login.php")), .facebook)
        XCTAssertEqual(ShopSignInAccount.at(url("https://appleid.apple.com/auth/authorize")), .apple)
        for other in ["https://www.facebook.com/ashop", "https://www.google.com/maps", "https://www.apple.com/",
                      "http://accounts.google.com/", "https://accounts.google.com.off.example/"] {
            XCTAssertNil(ShopSignInAccount.at(url(other)), other)
        }

        for kept in [google.absoluteString, "https://accounts.youtube.com/accounts/SetSID", "https://accounts.google.fr/x",
                     "https://accounts.google.co.uk/x", "https://myaccount.google.com/", "https://m.facebook.com/login.php",
                     "https://www.amazon.fr/ap/signin", "https://sign-in.amazon.fr/callback", "https://www.amazon.co.uk/ap/signin"] {
            XCTAssertTrue(frame.windowKeeps(url(kept)), kept)
        }
        for stopped in ["https://off.example/", "http://accounts.google.com/", "https://accounts.google.evil/",
                        "https://www.youtube.com/", "https://notgoogle.com/", "https://other.fr/", "https://other.co.uk/",
                        "https://notamazon.fr/", "https://accounts.google.com:8443/", "https://www.amazon.fr@off.example/"] {
            XCTAssertFalse(frame.windowKeeps(url(stopped)), stopped)
        }

        XCTAssertTrue(frame.windowTakes(google))
        XCTAssertTrue(frame.windowTakes(url("https://thirdparty.amazon.fr/login.htm")), "The shop's own step before theirs")
        for page in ["https://www.amazon.fr/ap/signin", "https://help.amazon.fr/orders?next=login", "https://www.facebook.com/ashop",
                     "https://off.example/login", "https://other.co.uk/login"] {
            XCTAssertFalse(frame.windowTakes(url(page)), page)
        }
    }

    /// A sign-in in a window: shown, back at the shop, closed by its own page, then connected, each counted once with
    /// whose it was. The bar shows the window's host and reloads it.
    func testASignInInAWindowConnectsTheSite() {
        let frame = frame()
        let page = FakePage()
        frame.page = page
        frame.at(URL(string: "https://www.amazon.fr/ap/signin")!, error: false)
        let window = FakeWindow()
        frame.opened(window)
        XCTAssertEqual(counted, [], "An empty window is no one's yet")
        frame.at(window, google, refused: false)
        frame.at(window, URL(string: "https://accounts.google.com/v3/signin/challenge/pwd")!, refused: false)
        XCTAssertEqual(frame.host, "accounts.google.com")
        frame.reload()
        XCTAssertEqual([window.reloads, page.reloads], [1, 0])
        frame.loading(0.7)
        frame.loading(window, 0.3)
        XCTAssertEqual(frame.shownProgress, 0.3)
        frame.at(window, URL(string: "https://www.amazon.fr/third-party")!, refused: false)
        frame.closed(window)
        XCTAssertNil(frame.window)
        XCTAssertEqual(window.gone, 1)
        XCTAssertEqual(frame.host, "www.amazon.fr")
        XCTAssertEqual(frame.shownProgress, 0.7)
        XCTAssertEqual(frame.attempt, 0, "The page under it goes on by itself")
        frame.at(orders, error: false)
        XCTAssertEqual(connected, 1)
        XCTAssertEqual(counted, ["shop-import-window-shown google", "shop-import-window-back google",
                                 "shop-import-window-connected google"])
    }

    /// The orders count for the last window alone: here one the reader gave up.
    func testOrdersAfterAWindowTheReaderClosedCountForNone() {
        let frame = frame()
        let first = FakeWindow()
        frame.opened(first)
        frame.at(first, google, refused: false)
        frame.closed(first)
        let second = FakeWindow()
        frame.opened(second)
        frame.at(second, URL(string: "https://m.facebook.com/login.php")!, refused: false)
        frame.closeWindow()
        frame.at(orders, error: false)
        XCTAssertEqual(connected, 1)
        XCTAssertEqual(counted, ["shop-import-window-shown google", "shop-import-window-back google",
                                 "shop-import-window-shown facebook"])
    }

    /// A window that comes to the orders closes, and one the page itself was on its way to restarts it as it closes: the
    /// page starts again at the orders, as it does after one that came back and the reader closed. What a closed window
    /// says is heard no more, and none opens once the frame has gone.
    func testThePageStartsAgainAfterItsWindow() {
        let frame = frame()
        let orders = FakeWindow()
        frame.opened(orders)
        frame.at(orders, google, refused: false)
        frame.at(orders, self.orders, refused: false)
        XCTAssertNil(frame.window)
        XCTAssertEqual(frame.attempt, 1)

        let own = FakeWindow(own: true)
        frame.opened(own)
        frame.at(own, google, refused: false)
        frame.closeWindow()
        XCTAssertEqual(frame.attempt, 2)
        frame.at(own, google, refused: true)
        frame.failed(own)
        XCTAssertFalse(frame.failed)
        XCTAssertNil(frame.refusedBy)
        XCTAssertEqual(counted, ["shop-import-window-shown google", "shop-import-window-back google", "shop-import-window-shown google"])

        let straight = FakeWindow(own: true)
        frame.opened(straight)
        frame.at(straight, self.orders, refused: false)
        XCTAssertEqual(frame.attempt, 3, "It came straight back signed in")

        let back = FakeWindow()
        frame.opened(back)
        frame.at(back, google, refused: false)
        frame.at(back, URL(string: "https://www.amazon.fr/")!, refused: false)
        frame.closeWindow()
        XCTAssertEqual(frame.attempt, 4)

        let last = FakeWindow(own: true)
        frame.opened(last)
        frame.left()
        let late = FakeWindow()
        frame.opened(late)
        XCTAssertNil(frame.window)
        XCTAssertEqual([last.gone, late.gone], [1, 1])
        XCTAssertEqual(frame.attempt, 4)
        XCTAssertEqual(connected, 0)
    }

    /// A window the page writes in itself has the page's own address, and an empty one after a sign-in is the shop's
    /// again.
    func testAWindowThePageWritesInIsTheShops() {
        let frame = frame()
        frame.at(URL(string: "https://www.amazon.fr/ap/signin")!, error: false)
        let window = FakeWindow()
        frame.opened(window)
        frame.at(window, URL(string: "about:blank")!, refused: false)
        frame.at(window, orders, refused: false)
        XCTAssertNotNil(frame.window)
        XCTAssertEqual(frame.attempt, 0)
        frame.at(window, google, refused: false)
        XCTAssertEqual(frame.host, "accounts.google.com")
        frame.at(window, URL(string: "about:blank#x")!, refused: false)
        XCTAssertEqual(frame.host, "www.amazon.fr")
        frame.elsewhere(window, URL(string: "https://off.example/")!, followed: false)
        XCTAssertNotNil(frame.window)
        XCTAssertEqual(opened, [])
    }

    /// The orders page under a window waits for the reader, however long they take in it.
    func testAnOrdersPageUnderAWindowWaits() async throws {
        let frame = readingFrame(patience: .milliseconds(600))
        let page = FakePage()
        frame.page = page
        frame.at(orders, error: false)
        frame.opened(FakeWindow())
        try await Task.sleep(for: .milliseconds(2_000))
        XCTAssertEqual(connected, 0)
        frame.closeWindow()
        try await waitUntil { self.connected == 1 }
    }

    /// The page starts again after its window: the orders page it was reading connects nothing, the next one does.
    func testAnOrdersPageThatStartsAgainIsReadAfresh() async throws {
        let frame = readingFrame(patience: .milliseconds(600))
        frame.page = FakePage()
        frame.at(orders, error: false)
        frame.opened(FakeWindow(own: true))
        frame.closeWindow()
        XCTAssertEqual(frame.attempt, 1)
        try await Task.sleep(for: .milliseconds(2_000))
        XCTAssertEqual(connected, 0)
        frame.at(orders, error: false)
        try await waitUntil { self.connected == 1 }
    }

    /// Google's, Facebook's or Apple's refusal closes the window and stays said until another opens.
    func testARefusalClosesTheWindowAndIsSaid() {
        let frame = frame()
        for (url, refused) in [("https://accounts.google.com/v3/signin/rejected?rrk=46", false),
                               ("https://accounts.google.com/signin/oauth/error/v2", false),
                               ("https://accounts.google.com/v3/signin/identifier", true)] {
            for first in [true, false] {
                counted = []
                let window = FakeWindow()
                frame.opened(window)
                XCTAssertNil(frame.refusedBy)
                if !first { frame.at(window, google, refused: false) }
                frame.at(window, URL(string: url)!, refused: refused)
                XCTAssertNil(frame.window, url)
                XCTAssertEqual(frame.refusedBy, .google, url)
                XCTAssertEqual(counted, ["shop-import-window-shown google", "shop-import-window-refused google"])
            }
        }
        let facebook = FakeWindow()
        frame.opened(facebook)
        frame.at(facebook, URL(string: "https://m.facebook.com/login.php")!, refused: false)
        frame.at(facebook, URL(string: "https://www.amazon.fr/third-party")!, refused: true)
        XCTAssertNil(frame.refusedBy, "The shop's refusal isn't Facebook's")
        XCTAssertNotNil(frame.window)
    }

    /// A window that turns out to be for another site closes, and that site opens in the browser; a link off a sign-in
    /// the reader follows does too, with the window kept; a page that didn't load closes it and says so.
    func testAWindowOffTheSignInOpensInTheBrowser() {
        let frame = frame()
        let away = URL(string: "https://off.example/")!
        let empty = FakeWindow()
        frame.opened(empty)
        frame.elsewhere(empty, away, followed: false)
        XCTAssertNil(frame.window)
        XCTAssertEqual(opened, [away])

        let window = FakeWindow()
        frame.opened(window)
        frame.at(window, google, refused: false)
        frame.elsewhere(window, away, followed: false)
        XCTAssertEqual(opened, [away], "Where a page sends itself goes nowhere")
        frame.elsewhere(window, away, followed: true)
        frame.elsewhere(window, URL(string: "ashop://open")!, followed: true)
        XCTAssertEqual(opened, [away, away])
        frame.nowhere(window)
        XCTAssertNotNil(frame.window, "A form posted off it goes nowhere")
        frame.at(window, away, refused: false)
        XCTAssertNil(frame.window, "One sent on there closes it")

        let posted = FakeWindow()
        frame.opened(posted)
        frame.nowhere(posted)
        XCTAssertNil(frame.window)
        XCTAssertEqual(opened, [away, away])

        let lost = FakeWindow(own: true)
        frame.opened(lost)
        frame.failed(lost)
        XCTAssertNil(frame.window)
        XCTAssertTrue(frame.failed)
        XCTAssertEqual(frame.attempt, 0)
    }

    /// The page's own trip goes on in a window without the name the page gives.
    func testAWindowGivesItsOwnName() {
        var trip = URLRequest(url: google)
        trip.setValue(ShopWebLook.computerUserAgent, forHTTPHeaderField: "User-Agent")
        trip.setValue("https://www.amazon.fr/", forHTTPHeaderField: "Referer")
        XCTAssertEqual(WebKitShopWindow.unnamed(trip).allHTTPHeaderFields, ["Referer": "https://www.amazon.fr/"])
    }

    /// In WebKit, a window the shop's page opens shares its data, holds it as its opener, tells its own name where the
    /// page says it is a computer's, and closes as it asks; one to another site opens nothing here.
    func testAShopsPageOpensAWindow() async throws {
        let root = URL(fileURLWithPath: #filePath).deletingLastPathComponent().deletingLastPathComponent().deletingLastPathComponent()
        let rules = ShopTestSigning.rules(try String(contentsOf: root.appendingPathComponent("shared/shop-import/aliexpress.json"), encoding: .utf8))
        let site = try XCTUnwrap(rules.sites.first)
        let frame = ShopFrame(rules: rules, site: site, account: two, count: { _, _ in }, open: { [unowned self] in opened.append($0) },
                              connected: { _ in })
        let page = WebKitShopPage(owner: frame)
        frame.page = page
        await startWebKit(on: page)
        page.web.configuration.preferences.javaScriptCanOpenWindowsAutomatically = true
        let signIn = URL(string: "https://\(try XCTUnwrap(site.hosts.first))/synthetic")!
        page.web.loadHTMLString("<!doctype html><title>shop</title>", baseURL: signIn)
        try await waitUntil({ frame.url == signIn && !page.web.isLoading }, within: webKitTimeout)
        _ = try await page.web.evaluateJavaScript("window.seen = ''; window.box = window.open('', 'signin'); box.document.write('<title>window</title>'); ''")
        try await waitUntil({ frame.window != nil }, within: webKitTimeout)
        let window = try XCTUnwrap(frame.window as? WebKitShopWindow)
        XCTAssertFalse(window.own)
        XCTAssertEqual(window.web.configuration.websiteDataStore, page.web.configuration.websiteDataStore)
        let agent = try await window.web.evaluateJavaScript("opener.seen = document.title; navigator.userAgent") as? String
        XCTAssertNotEqual(agent, ShopWebLook.computerUserAgent)
        let seen = try await page.web.evaluateJavaScript("seen") as? String
        XCTAssertEqual(seen, "window")
        _ = try await page.web.evaluateJavaScript("box.close(); ''")
        try await waitUntil({ frame.window == nil }, within: webKitTimeout)
        _ = try await page.web.evaluateJavaScript("window.open('https://off.example/'); ''")
        try await Task.sleep(for: .milliseconds(500))
        XCTAssertNil(frame.window)
        XCTAssertFalse(frame.failed)

        // One that posts a form off its sites goes nowhere, and closes.
        let form = "<form method=post action=https://off.example/></form>"
        _ = try await page.web.evaluateJavaScript("box = window.open('', 'posts'); box.document.body.innerHTML = '\(form)'; ''")
        try await waitUntil({ frame.window != nil }, within: webKitTimeout)
        _ = try await page.web.evaluateJavaScript("box.document.forms[0].submit(); ''")
        try await waitUntil({ frame.window == nil }, within: webKitTimeout)
        XCTAssertFalse(frame.failed)
        XCTAssertEqual(opened, [])

        // One answered with what no page shows didn't load.
        _ = try await page.web.evaluateJavaScript("box = window.open('', 'file'); ''")
        try await waitUntil({ frame.window != nil }, within: webKitTimeout)
        let file = try XCTUnwrap(frame.window as? WebKitShopWindow)
        let policy = await file.webView(file.web, decidePolicyFor: FileAnswer.main)
        XCTAssertEqual(policy, .cancel)
        XCTAssertNil(frame.window)
        XCTAssertTrue(frame.failed)
        page.web.stopLoading()
    }

    /// A page the shop's button waits for (eBay's spins) and that doesn't come in the frame's patience didn't load; it
    /// shows if it comes after all.
    func testAPageThatDoesntComeDidntLoad() async throws {
        let frame = readingFrame(patience: .milliseconds(400))
        frame.at(URL(string: "https://www.amazon.fr/ap/signin")!, error: false)
        frame.waiting(true)
        XCTAssertFalse(frame.failed)
        frame.waiting(false)
        try await Task.sleep(for: .milliseconds(900))
        XCTAssertFalse(frame.failed)

        frame.waiting(true)
        try await waitUntil { frame.failed }
        frame.waiting(false)
        XCTAssertFalse(frame.failed)
        XCTAssertEqual(frame.attempt, 0)

        frame.waiting(true)
        frame.left()
        try await Task.sleep(for: .milliseconds(900))
        XCTAssertFalse(frame.failed)
    }

    /// A page off the shop's site, where the frame doesn't go, never comes: the frame says at once that it didn't load.
    /// In WebKit, a form its page posts off the site; one for a new window leaves the page as it is.
    func testAPageOffTheSiteDidntLoad() async throws {
        let frame = frame()
        let page = WebKitShopPage(owner: frame)
        frame.page = page
        await startWebKit(on: page)
        let signIn = URL(string: "https://www.amazon.fr/ap/signin")!
        page.web.loadHTMLString("""
        <!doctype html><form method="post" action="https://off.example/"></form>
        <form method="post" action="https://off.example/" target="_blank"></form>
        <form method="post" action="https://accounts.google.com/synthetic"></form>
        """, baseURL: signIn)
        try await waitUntil({ frame.url == signIn && !page.web.isLoading }, within: webKitTimeout)
        XCTAssertFalse(frame.failed)
        _ = await page.evaluate("document.forms[1].submit(); ''")
        try await Task.sleep(for: .milliseconds(500))
        XCTAssertFalse(frame.failed)
        XCTAssertNil(page.failure)
        _ = await page.evaluate("document.forms[0].submit(); ''")
        try await waitUntil({ frame.failed }, within: webKitTimeout)
        XCTAssertEqual(page.failure, ShopReadFailure(reason: .offSite, host: "off.example"))
        // A window would lose what the form posts.
        frame.again()
        _ = await page.evaluate("document.forms[2].submit(); ''")
        try await waitUntil({ frame.failed }, within: webKitTimeout)
        XCTAssertNil(frame.window)
        XCTAssertEqual(opened, [])
        XCTAssertEqual(connected, 0)

        // An answer no page shows is no page either.
        frame.again()
        let policy = await page.webView(page.web, decidePolicyFor: FileAnswer.main)
        XCTAssertEqual(policy, .cancel)
        XCTAssertTrue(frame.failed)
        XCTAssertEqual(page.failure, ShopReadFailure(reason: .network))
        page.web.stopLoading()
    }

    /// The web view shows the address it is going to before its page loads: the orders it starts at connect nothing
    /// until they load. Nothing answers `https://localhost` in the tests, or a fake shop's sign-in does.
    func testTheStartConnectsNothingBeforeItLoads() async throws {
        var local = fr
        local.hosts = ["localhost"]
        let frame = ShopFrame(rules: amazon, site: local, account: two, count: { _, _ in },
                              open: { _ in }, connected: { [unowned self] in connected += 1; checked = $0 })
        let page = WebKitShopPage(owner: frame)
        frame.page = page
        await startWebKit(on: page)
        page.load(try XCTUnwrap(frame.start))
        XCTAssertEqual(connected, 0)
        try await waitUntil({ frame.failed || frame.url?.path == "/ap/signin" }, within: webKitTimeout)
        XCTAssertEqual(connected, 0)
        if frame.failed { XCTAssertEqual(page.failure?.reason, .network) }
        page.web.stopLoading()
    }

    /// On the Mac, the shop sees an iPhone's web view: its user agent, so it serves the phone pages the rules and the
    /// shop reader are written for, and an iPhone's size. On an iPhone, WebKit's own, which is that one.
    func testTheMacShowsShopsAnIPhonesWebView() async throws {
        func agent(_ page: WebKitShopPage) async throws -> String? {
            await startWebKit(on: page)
            page.web.loadHTMLString("<html><body></body></html>", baseURL: nil)
            try await waitUntil({ !page.web.isLoading }, within: webKitTimeout)
            return await page.evaluate("navigator.userAgent")
        }
        let phone = WebKitShopPage(owner: frame(), asPhone: true)
        XCTAssertEqual(phone.web.customUserAgent, ShopWebLook.phoneUserAgent)
        XCTAssertEqual(phone.web.frame.size, ShopWebLook.phoneSize)
        let shown = try await agent(phone)
        XCTAssertEqual(shown, ShopWebLook.phoneUserAgent)
        XCTAssertTrue(ShopWebLook.phoneUserAgent.hasPrefix("Mozilla/5.0 (iPhone; CPU iPhone OS "))
        XCTAssertTrue(ShopWebLook.phoneUserAgent.contains(" Mobile/"))
        #if os(iOS)
        XCTAssertFalse(ShopWebLook.onMac)
        let own = WebKitShopPage(owner: frame())
        XCTAssertEqual(own.web.customUserAgent ?? "", "", "An iPhone's own")
        if UIDevice.current.userInterfaceIdiom == .phone {
            // What an iPhone's web view says it is, but for the system version Safari freezes, which moves in a release.
            func shape(_ agent: String?) -> String? {
                agent?.replacingOccurrences(of: #"iPhone OS [0-9_]+ "#, with: "iPhone OS * ", options: .regularExpression)
            }
            let real = try await agent(own)
            XCTAssertEqual(shape(real), shape(ShopWebLook.phoneUserAgent))
        }
        #else
        XCTAssertTrue(ShopWebLook.onMac)
        XCTAssertEqual(WebKitShopPage(owner: frame()).web.customUserAgent, ShopWebLook.phoneUserAgent)
        #endif
    }

    /// A shop whose phone pages can't be read (`computer`: AliExpress sends a phone to an orders page that names no order)
    /// is told a Mac's web view on every device, at an iPhone's size on the Mac.
    func testAShopAskingForAComputersPagesIsToldAMacsWebView() throws {
        let root = URL(fileURLWithPath: #filePath).deletingLastPathComponent().deletingLastPathComponent().deletingLastPathComponent()
        let aliexpress = ShopTestSigning.rules(try String(contentsOf: root.appendingPathComponent("shared/shop-import/aliexpress.json"), encoding: .utf8))
        XCTAssertEqual(aliexpress.computer, true)
        XCTAssertNil(amazon.computer)
        let site = try XCTUnwrap(aliexpress.sites.first)
        let frame = ShopFrame(rules: aliexpress, site: site, account: one, count: { _, _ in }, open: { _ in }, connected: { _ in })
        for asPhone in [true, false] {
            let page = WebKitShopPage(owner: frame, asPhone: asPhone)
            XCTAssertEqual(page.web.customUserAgent, ShopWebLook.computerUserAgent)
            XCTAssertEqual(page.web.frame.size, asPhone ? ShopWebLook.phoneSize : .zero)
        }
        XCTAssertTrue(ShopWebLook.computerUserAgent.hasPrefix("Mozilla/5.0 (Macintosh; Intel Mac OS X "))
        XCTAssertFalse(ShopWebLook.computerUserAgent.contains("Mobile"))
    }

    /// A guest's Import from shops goes to the account they sign in to on this device: each site the account hasn't
    /// connected is the account's as it stood, with the guest's sign-in to it, so the shop doesn't ask again; one it has
    /// stays its own, and the guest's sign-in to it goes. The lines join the account's, the account's own kept. The next
    /// guest starts afresh.
    func testAGuestsShopsGoToTheAccountTheySignInTo() throws {
        let suite = "ShopSignInTests.\(UUID().uuidString)"
        let defaults = try XCTUnwrap(UserDefaults(suiteName: suite))
        defer { defaults.removePersistentDomain(forName: suite) }
        XCTAssertNil(ShopImportHandover.move(to: one, defaults: defaults), "No guest, nothing to move")
        let guest = ShopImportGuest.owner(defaults)
        XCTAssertEqual(ShopImportGuest.owner(defaults), guest, "Made once")
        var clock = Date(timeIntervalSince1970: 1_800_000_000)
        let connections = ShopConnections(defaults: defaults, now: { clock })
        connections.connected(guest, shop: "amazon", site: "amazon.fr")
        connections.connected(guest, shop: "amazon", site: "amazon.de")
        clock += 60
        connections.read(guest, site: "amazon.fr", state: .connected)
        connections.connected(one, shop: "amazon", site: "amazon.de")
        let theirs = connections.connections(guest)
        let mine = connections.connections(one)
        let imports = ShopImports(defaults: defaults)
        let parcel = UUID(), order = UUID(), own = UUID()
        imports.parcel(guest, site: "amazon.fr", key: "kettle", id: parcel)
        imports.order(guest, site: "amazon.fr", key: "lamp", id: order)
        imports.saw(guest, site: "amazon.fr", keys: ["kettle", "lamp"])
        imports.parcel(one, site: "amazon.fr", key: "kettle", id: own)

        let left = try XCTUnwrap(ShopImportHandover.move(to: one, defaults: defaults))
        XCTAssertEqual(left.guest, guest)
        XCTAssertEqual(left.sites, ["amazon.de"], "The guest's sign-in to a site the account has goes")
        XCTAssertEqual(Set(connections.connections(one).map(\.site)), ["amazon.fr", "amazon.de"])
        XCTAssertEqual(connections.connections(one).first { $0.site == "amazon.fr" }, theirs.first { $0.site == "amazon.fr" },
                       "As it stood, its last read kept")
        XCTAssertEqual(connections.connections(one).first { $0.site == "amazon.de" }, mine.first)
        XCTAssertEqual(connections.connections(guest), [])
        // The account reads amazon.fr with the guest's sign-in, and amazon.de with its own.
        XCTAssertEqual(shopDataStore(account: one, site: "amazon.fr", defaults: defaults), shopDataStore(account: guest, site: "amazon.fr"))
        XCTAssertEqual(shopDataStore(account: one, site: "AMAZON.FR", defaults: defaults), shopDataStore(account: guest, site: "amazon.fr"))
        XCTAssertEqual(shopDataStore(account: one, site: "amazon.de", defaults: defaults), shopDataStore(account: one, site: "amazon.de"))
        XCTAssertEqual(shopDataStore(account: two, site: "amazon.fr", defaults: defaults), shopDataStore(account: two, site: "amazon.fr"))
        // The lines, the account's own kept, and those it was shown.
        XCTAssertEqual(imports.of(one, site: "amazon.fr"), ["kettle": ShopImport(parcel: own), "lamp": ShopImport(order: order)])
        XCTAssertEqual(imports.seen(one, site: "amazon.fr"), ["kettle", "lamp"])
        XCTAssertEqual(imports.of(guest, site: "amazon.fr"), [:])
        // The order moved into the account takes its new id along.
        let moved = UUID()
        imports.renumber(one, order: order, to: moved)
        XCTAssertEqual(imports.of(one, site: "amazon.fr")["lamp"], ShopImport(order: moved))

        // The next guest starts afresh, and the account keeps what it has.
        XCTAssertNil(ShopImportGuest.existing(defaults))
        XCTAssertNotEqual(ShopImportGuest.owner(defaults), guest)
        XCTAssertEqual(ShopImportHandover.move(to: one, defaults: defaults)?.sites, [], "A guest who connected nothing")
        XCTAssertEqual(connections.connections(one).count, 2)
        XCTAssertEqual(shopDataStore(account: one, site: "amazon.fr", defaults: defaults), shopDataStore(account: guest, site: "amazon.fr"))

        // Disconnected, the account's next sign-in to the site makes its own store.
        ShopImportHandover.release(one, site: "amazon.fr", defaults: defaults)
        XCTAssertEqual(shopDataStore(account: one, site: "amazon.fr", defaults: defaults), shopDataStore(account: one, site: "amazon.fr"))
    }

    /// The web view's data stays on this device: out of iCloud and computer backups.
    func testTheSignInsStayOutOfBackups() throws {
        let page = WebKitShopPage(owner: frame())
        XCTAssertEqual(page.web.configuration.websiteDataStore.identifier, shopDataStore(account: one, site: "amazon.fr"))
        XCTAssertTrue(page.web.configuration.websiteDataStore.isPersistent)
        let values = try ShopDataStores.folder.resourceValues(forKeys: [.isExcludedFromBackupKey])
        XCTAssertEqual(values.isExcludedFromBackup, true)
    }
}
