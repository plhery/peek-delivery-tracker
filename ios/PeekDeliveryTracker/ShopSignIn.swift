import CryptoKit
import Foundation

// Signing in to a shop's site in Peek's frame: the shop's own pages in a web view with the site's own data, which tell by
// their address whether the reader is signed in, asked to sign in or asked to answer a check. Peek reads no field of
// them. Android's is core/ShopSignIn.kt and ui/settings/ShopSignInCover.kt.

/// What a page of a shop's site is to Peek, by its address and the shop's rules.
enum ShopPage: Equatable {
    /// The shop's sign-in: the reader isn't signed in.
    case signIn
    /// A check only the reader answers: a code, a CAPTCHA, a confirmation.
    case check
    /// The reader's orders: they are signed in.
    case orders
    /// Another page of the site.
    case other
    /// Not a page of the site: another host, or one not served over https.
    case elsewhere
}

extension ShopImportRules {
    /// What the page at `url` is on `site`: off the site where it isn't https on one of the site's hosts, else by the
    /// first of the rules' paths its own starts with, segment by segment (`/ap/signin` takes `/ap/signin/x`, not
    /// `/ap/signins`).
    func page(_ site: ShopImportSite, url: URL?) -> ShopPage {
        guard let address = Self.siteAddress(site, url) else { return .elsewhere }
        guard let paths else { return .other }
        let path = address.percentEncodedPath.isEmpty ? "/" : address.percentEncodedPath
        if paths.signIn.contains(where: { Self.under(path, $0) }) { return .signIn }
        if paths.checks.contains(where: { Self.under(path, $0) }) { return .check }
        if Self.under(path, paths.orders) { return .orders }
        return .other
    }

    /// Whether the frame for `site` may go to `url`: https, on one of the site's hosts. A link elsewhere opens in the
    /// browser.
    func keeps(_ site: ShopImportSite, url: URL?) -> Bool { Self.siteAddress(site, url) != nil }

    /// Where the frame starts: the site's orders, which the shop sends to its sign-in while the reader isn't signed in.
    func ordersURL(_ site: ShopImportSite) -> URL? {
        guard let host = site.hosts.first, let orders = paths?.orders else { return nil }
        return URL(string: "https://\(host)\(orders)")
    }

    /// `url` where it is https on one of `site`'s hosts, at https' own port.
    private static func siteAddress(_ site: ShopImportSite, _ url: URL?) -> URLComponents? {
        guard let url, let address = URLComponents(url: url, resolvingAgainstBaseURL: false),
              address.scheme?.lowercased() == "https", address.port == nil || address.port == 443,
              let host = address.host?.lowercased() else { return nil }
        return site.hosts.contains { $0.lowercased() == host } ? address : nil
    }

    private static func under(_ path: String, _ prefix: String) -> Bool {
        !prefix.isEmpty && (path == prefix || path.hasPrefix(prefix.hasSuffix("/") ? prefix : prefix + "/"))
    }
}

/// The web data of `account`'s sign-in to `site`: a website data store of its own, named by this identifier, so that
/// nothing of it is shared with another site, another account signed in to Peek on this device, or the app's other
/// pages. The same account and site always name the same store.
func shopDataStore(account: UUID, site: String) -> UUID {
    var bytes = Array(SHA256.hash(data: Data("shop-\(site.lowercased())-\(account.uuidString.lowercased())".utf8)).prefix(16))
    // A name-based UUID (RFC 9562's version 8, its variant 10).
    bytes[6] = (bytes[6] & 0x0F) | 0x80
    bytes[8] = (bytes[8] & 0x3F) | 0x80
    return UUID(uuid: (bytes[0], bytes[1], bytes[2], bytes[3], bytes[4], bytes[5], bytes[6], bytes[7],
                       bytes[8], bytes[9], bytes[10], bytes[11], bytes[12], bytes[13], bytes[14], bytes[15]))
}

/// One of a shop's sites as this device is connected to it, for an account.
struct ShopConnection: Codable, Equatable {
    enum State: String, Codable {
        /// Signed in.
        case connected = "Connected"
        /// The shop signed the reader out: Peek reads nothing until they sign in again.
        case signedOut = "SignedOut"
        /// The shop asks a check only the reader answers.
        case check = "Check"
    }

    let shop: String
    let site: String
    let state: State
    /// When the reader signed in, in milliseconds since 1970.
    let since: Int64
}

/// The sites this device is connected to, for each account signed in to Peek on it: kept on this device alone, never
/// synced.
struct ShopConnections {
    let defaults: UserDefaults
    var now: () -> Date = Date.init

    init(defaults: UserDefaults = .standard, now: @escaping () -> Date = Date.init) {
        self.defaults = defaults
        self.now = now
    }

    /// `account`'s connections; none where they can't be read.
    func connections(_ account: UUID) -> [ShopConnection] {
        guard let data = defaults.data(forKey: Self.key(account)) else { return [] }
        return (try? JSONDecoder().decode([ShopConnection].self, from: data)) ?? []
    }

    /// The reader signed in to `site` of `shop` for `account`: it is connected from now, in place of what it was.
    func connected(_ account: UUID, shop: String, site: String) {
        let kept = connections(account).filter { $0.site != site }
        let since = Int64((now().timeIntervalSince1970 * 1000).rounded())
        let connections = kept + [ShopConnection(shop: shop, site: site, state: .connected, since: since)]
        defaults.set(try? JSONEncoder().encode(connections), forKey: Self.key(account))
    }

    static func key(_ account: UUID) -> String { "sdt.shopConnections.v1.\(account.uuidString.lowercased())" }
}

/// What a shop's page tells its frame, or the read it runs in. Each comes on the main thread.
@MainActor
protocol ShopWebEvents: AnyObject {
    /// The main frame is at `url`: a page committed there, or its script changed the address. `error` where its page
    /// is the shop's answer of an HTTP error, which shows something else than `url`'s.
    func at(_ url: URL, error: Bool)
    /// How far the page has loaded, 0 to 1.
    func loading(_ fraction: Double)
    /// The main frame's load failed, its certificate was refused or its web content process went.
    func loadFailed()
    /// The reader followed a link off the shop's site, to `url`: it opens in their browser.
    func elsewhere(_ url: URL)
    /// The main frame's page at `url` has loaded: a read runs the shop reader on it.
    func finished(_ url: URL)
}

extension ShopWebEvents {
    func finished(_ url: URL) {}
}

/// What a shop's page is made for: the sign-in frame (`ShopFrame`) or a read (`ShopRead`). Its page keeps the data
/// store's cookies and storage, starts at `start`, and goes where `navigation` lets it.
@MainActor
protocol ShopPageOwner: ShopWebEvents {
    /// The data store the page keeps its cookies and storage in.
    var store: UUID { get }
    /// Where the page starts.
    var start: URL? { get }
    func navigation(to url: URL?, mainFrame: Bool, followed: Bool) -> ShopNavigation
}

/// A shop's page as the frame or a read holds it: a web view (ShopSignInView.swift), a fake one in tests.
@MainActor
protocol ShopWebPage: AnyObject {
    func load(_ url: URL)
    func reload()
    /// Runs `script` on the page, out of the page's own scripts' reach, and answers what it returns as text: nil where
    /// it returned none or the page has gone.
    func evaluate(_ script: String) async -> String?
}

/// Where a navigation of the shop's page may go.
enum ShopNavigation: Equatable {
    /// It loads in the frame.
    case allow
    /// It opens in the reader's browser instead.
    case browser
    /// It goes nowhere.
    case block
}

extension ShopImportRules {
    /// Where a navigation to `url` goes in the frame for `site`. The main frame, and a new window, which opens in it,
    /// stay on the site; a link off it the reader followed (`followed`) opens in their browser where it is a web page,
    /// anything else off it goes nowhere, a form posted off it included. Frames inside the page are the shop's own
    /// business.
    func navigation(_ site: ShopImportSite, to url: URL?, mainFrame: Bool, followed: Bool) -> ShopNavigation {
        if !mainFrame || keeps(site, url: url) { return .allow }
        let web = ["http", "https"].contains(url?.scheme?.lowercased() ?? "")
        return followed && web ? .browser : .block
    }
}

/// One sign-in to `site` of a shop: its page in the site's own data store, starting at the site's orders, which the
/// shop sends to its sign-in while the reader isn't signed in, or to the check a read ran into (`checking`, which the
/// frame's line says). The frame follows where the page is by the shop's rules:
/// a check counts once (`count` "shop-import-check-shown"), and the orders reached mean the reader is signed in
/// (`connected`, once), unless the shop answered them with an error (its robot page among them).
@MainActor
final class ShopFrame: ObservableObject, Identifiable, ShopPageOwner {
    let rules: ShopImportRules
    let site: ShopImportSite
    /// The data store the page keeps its cookies and storage in.
    let store: UUID
    /// Where the frame starts.
    let start: URL?
    /// It opened for a check a read ran into.
    let checking: Bool

    /// Where the page is.
    @Published private(set) var url: URL?
    /// How far the page has loaded, 0 to 1.
    @Published private(set) var progress: Double = 0
    /// The page didn't load: Try again makes it afresh.
    @Published private(set) var failed = false
    /// Each page made afresh after a failure.
    @Published private(set) var attempt = 0
    /// The page reached the orders: the sign-in is done.
    @Published private(set) var signedIn = false

    /// The page the frame shows, while it shows one.
    var page: ShopWebPage?

    private let count: (String) -> Void
    private let open: (URL) -> Void
    private let connected: () -> Void
    private var checkCounted = false

    nonisolated var id: UUID { store }

    init(rules: ShopImportRules, site: ShopImportSite, account: UUID, checking: Bool = false,
         count: @escaping (String) -> Void, open: @escaping (URL) -> Void, connected: @escaping () -> Void) {
        self.rules = rules
        self.site = site
        self.checking = checking
        store = shopDataStore(account: account, site: site.site)
        start = rules.ordersURL(site)
        url = start
        self.count = count
        self.open = open
        self.connected = connected
    }

    /// The site's host the page is at, which the bar shows.
    var host: String { url?.host ?? site.hosts.first ?? site.site }

    func navigation(to url: URL?, mainFrame: Bool, followed: Bool) -> ShopNavigation {
        rules.navigation(site, to: url, mainFrame: mainFrame, followed: followed)
    }

    func at(_ url: URL, error: Bool) {
        self.url = url
        switch rules.page(site, url: url) {
        case .check where !checkCounted:
            checkCounted = true
            count("shop-import-check-shown")
        case .orders where !error && !signedIn:
            signedIn = true
            connected()
        default:
            break
        }
    }

    func loading(_ fraction: Double) { progress = fraction }

    func loadFailed() { failed = true }

    func elsewhere(_ url: URL) { open(url) }

    func reload() {
        failed = false
        page?.reload()
    }

    /// The page made afresh at the start, after a failure.
    func again() {
        failed = false
        progress = 0
        url = start
        attempt += 1
    }
}
