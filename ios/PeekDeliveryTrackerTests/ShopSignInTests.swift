import WebKit
import XCTest
@testable import PeekDeliveryTracker

/// Signing in to a shop's site: what each page is by the repository's rules, where the frame starts and where its page
/// may go, the data store of each account and site, the connections kept, and what the frame does with what its page
/// tells it. Android's are core/ShopSignInTests.kt and ui/settings/ShopImportSettingsTest.kt.
@MainActor
final class ShopSignInTests: XCTestCase {
    /// The rules the repository serves (shared/shop-import/amazon.json).
    private static let amazon: ShopImportRules = {
        let root = URL(fileURLWithPath: #filePath).deletingLastPathComponent().deletingLastPathComponent().deletingLastPathComponent()
        let rules = try! String(contentsOf: root.appendingPathComponent("shared/shop-import/amazon.json"), encoding: .utf8)
        return try! ShopImportResponseReader.decode(Data(#"{"schema":1,"shops":[\#(rules)]}"#.utf8)).shops[0]
    }()
    private var amazon: ShopImportRules { Self.amazon }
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

    // MARK: - The frame

    private final class FakePage: ShopWebPage {
        var loads: [URL] = []
        var reloads = 0
        func load(_ url: URL) { loads.append(url) }
        func reload() { reloads += 1 }
        func evaluate(_ script: String) async -> String? { nil }
    }

    private var counted: [String] = []
    private var opened: [URL] = []
    private var connected = 0

    private func frame() -> ShopFrame {
        ShopFrame(rules: amazon, site: fr, account: one, count: { [unowned self] in counted.append($0) },
                  open: { [unowned self] in opened.append($0) }, connected: { [unowned self] in connected += 1 })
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

    /// The web view shows the address it is going to before its page loads: the orders it starts at connect nothing
    /// until they load. Nothing answers `https://localhost` in the tests, or a fake shop's sign-in does.
    func testTheStartConnectsNothingBeforeItLoads() async throws {
        var local = fr
        local.hosts = ["localhost"]
        let frame = ShopFrame(rules: amazon, site: local, account: two, count: { _ in },
                              open: { _ in }, connected: { [unowned self] in connected += 1 })
        let page = WebKitShopPage(owner: frame)
        frame.page = page
        page.load(try XCTUnwrap(frame.start))
        XCTAssertEqual(connected, 0)
        for _ in 0..<100 where !frame.failed && frame.url?.path != "/ap/signin" {
            try await Task.sleep(for: .milliseconds(100))
        }
        XCTAssertTrue(frame.failed || frame.url?.path == "/ap/signin")
        XCTAssertEqual(connected, 0)
        page.web.stopLoading()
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
