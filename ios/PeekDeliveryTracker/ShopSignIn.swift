import CoreGraphics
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
    /// `/ap/signins`), once the language segment the site may put first is off (`/-/en/your-orders/orders` is the
    /// orders), as the reader does.
    func page(_ site: ShopImportSite, url: URL?) -> ShopPage {
        guard let address = Self.siteAddress(site, url) else { return .elsewhere }
        guard let paths else { return .other }
        let path = Self.withoutLanguage(address.percentEncodedPath.isEmpty ? "/" : address.percentEncodedPath,
                                        paths.language)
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

    /// `path` without the language segment the rules' `language` pattern finds at its start (Amazon's `/-/en/` where
    /// the reader picked English on amazon.de): "/" where nothing else is left, and as it is without a pattern or with
    /// one this device can't read.
    static func withoutLanguage(_ path: String, _ pattern: String?) -> String {
        guard let pattern, !pattern.isEmpty, let language = try? NSRegularExpression(pattern: pattern),
              let match = language.firstMatch(in: path, range: NSRange(path.startIndex..., in: path)),
              let range = Range(match.range, in: path) else { return path }
        var rest = path
        rest.removeSubrange(range)
        return rest.isEmpty ? "/" : rest
    }
}

/// The web data of `account`'s sign-in to `site`: a website data store of its own, named by this identifier, so that
/// nothing of it is shared with another site, another account signed in to Peek on this device, or the app's other
/// pages. The same account and site always name the same store: the one its owner made, or the one a guest signed in to
/// before signing in to Peek, which the account took over (`ShopImportHandover`).
func shopDataStore(account: UUID, site: String, defaults: UserDefaults = .standard) -> UUID {
    shopDataStore(named: ShopImportHandover.storeOwner(account, site: site, defaults: defaults) ?? account, site: site)
}

/// The store `owner`'s sign-in to `site` made.
private func shopDataStore(named owner: UUID, site: String) -> UUID {
    var bytes = Array(SHA256.hash(data: Data("shop-\(site.lowercased())-\(owner.uuidString.lowercased())".utf8)).prefix(16))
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
    /// When a read of it last reached the orders, in milliseconds since 1970: nil before the first.
    var read: Int64? = nil

    /// The shortest time between two reads of a site as Peek comes to the front: 30 minutes, in milliseconds.
    static let openingReadGap: Int64 = 30 * 60 * 1000

    /// Whether Peek reads the site as it comes to the front at `now` (milliseconds since 1970): connected, and last read,
    /// or signed in where it hasn't been read yet, `openingReadGap` or longer ago.
    func dueOnOpening(_ now: Int64) -> Bool {
        state == .connected && now - (read ?? since) >= Self.openingReadGap
    }
}

/// Whom a guest's Import from shops is kept for on this device: an owner of its own, made as Import from shops is first
/// asked for without an account and kept until the guest signs in to Peek, which keys their connections, lines and web
/// data as an account's id keys an account's. Never sent anywhere.
enum ShopImportGuest {
    static let key = "sdt.shopImportGuest.v1"

    /// The guest's owner, made now where there is none.
    static func owner(_ defaults: UserDefaults = .standard) -> UUID {
        if let owner = existing(defaults) { return owner }
        let owner = UUID()
        defaults.set(owner.uuidString.lowercased(), forKey: key)
        return owner
    }

    /// The guest's owner, if one was made.
    static func existing(_ defaults: UserDefaults = .standard) -> UUID? {
        defaults.string(forKey: key).flatMap(UUID.init(uuidString:))
    }

    /// The next guest starts afresh.
    static func forget(_ defaults: UserDefaults = .standard) {
        defaults.removeObject(forKey: key)
    }
}

/// What a guest's Import from shops becomes as they sign in to Peek on this device: the account carries on with it. Each
/// site the guest connected that the account hasn't is the account's, as it stood, and its web data with it, so the
/// shop's sign-in holds and the reader doesn't sign in to the shop again; the lines its pick lists added and showed join
/// the account's. A site the account has already stays the account's, and the guest's sign-in to it is forgotten. The
/// guest's owner goes: a guest on this device later starts with nothing of the account's.
enum ShopImportHandover {
    /// Moves the guest's Import from shops to `account`, and answers the sites whose web data, the guest's (`guest`), is
    /// to be forgotten (`forgetShopData`). Nothing where no guest connected a shop.
    @discardableResult
    static func move(to account: UUID, defaults: UserDefaults = .standard) -> (guest: UUID, sites: [String])? {
        guard let guest = ShopImportGuest.existing(defaults), guest != account else { return nil }
        let connections = ShopConnections(defaults: defaults)
        let theirs = connections.connections(guest)
        let mine = connections.connections(account)
        var taken = stores(account, defaults)
        var forgotten: [String] = []
        for connection in theirs {
            if mine.contains(where: { $0.site == connection.site }) {
                forgotten.append(connection.site)
            } else {
                taken[connection.site.lowercased()] = guest.uuidString.lowercased()
            }
        }
        let moved = theirs.filter { connection in !mine.contains { $0.site == connection.site } }
        connections.replace(account, with: mine + moved)
        connections.replace(guest, with: [])
        defaults.set(taken, forKey: storesKey(account))
        ShopImports(defaults: defaults).move(from: guest, to: account)
        ShopImportGuest.forget(defaults)
        return (guest, forgotten)
    }

    /// The guest whose store `account` took over for `site`, if it did.
    static func storeOwner(_ account: UUID, site: String, defaults: UserDefaults = .standard) -> UUID? {
        stores(account, defaults)[site.lowercased()].flatMap(UUID.init(uuidString:))
    }

    /// `account` no longer uses the store it took over for `site`: its next sign-in to the site makes its own.
    static func release(_ account: UUID, site: String, defaults: UserDefaults = .standard) {
        var taken = stores(account, defaults)
        guard taken.removeValue(forKey: site.lowercased()) != nil else { return }
        if taken.isEmpty { defaults.removeObject(forKey: storesKey(account)) } else { defaults.set(taken, forKey: storesKey(account)) }
    }

    private static func stores(_ account: UUID, _ defaults: UserDefaults) -> [String: String] {
        defaults.dictionary(forKey: storesKey(account)) as? [String: String] ?? [:]
    }

    static func storesKey(_ account: UUID) -> String { "sdt.shopDataFrom.v1.\(account.uuidString.lowercased())" }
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

    /// The reader signed in to `site` of `shop` for `account`: it is connected from now, in place of what it was, its
    /// last read kept.
    func connected(_ account: UUID, shop: String, site: String) {
        let all = connections(account)
        let read = all.first { $0.site == site }?.read
        let kept = all.filter { $0.site != site }
        save(kept + [ShopConnection(shop: shop, site: site, state: .connected, since: millis(now()), read: read)], account)
    }

    /// A read of `site` ended for `account`: it reached the orders (`.connected`, which is now its last read), or the
    /// shop signed the reader out (`.signedOut`) or asked a check (`.check`). A site not connected here stays so.
    func read(_ account: UUID, site: String, state: ShopConnection.State) {
        var all = connections(account)
        guard let index = all.firstIndex(where: { $0.site == site }) else { return }
        let was = all[index]
        all[index] = ShopConnection(shop: was.shop, site: site, state: state, since: was.since,
                                    read: state == .connected ? millis(now()) : was.read)
        save(all, account)
    }

    /// The reader disconnected `sites` for `account`: this device forgets them. Their web data goes apart
    /// (`ShopImportPage`).
    func disconnect(_ account: UUID, sites: Set<String>) {
        save(connections(account).filter { !sites.contains($0.site) }, account)
    }

    /// `account`'s connections are `connections` from now: none forgets them all.
    func replace(_ account: UUID, with connections: [ShopConnection]) {
        if connections.isEmpty { defaults.removeObject(forKey: Self.key(account)) } else { save(connections, account) }
    }

    private func save(_ connections: [ShopConnection], _ account: UUID) {
        defaults.set(try? JSONEncoder().encode(connections), forKey: Self.key(account))
    }

    private func millis(_ date: Date) -> Int64 { Int64((date.timeIntervalSince1970 * 1000).rounded()) }

    static func key(_ account: UUID) -> String { "sdt.shopConnections.v1.\(account.uuidString.lowercased())" }
}

extension ShopImportRules {
    /// The sites of this shop in `connections` that the server still offers, open or paused, in the order the rules
    /// list them: the shop's screen shows one row for each.
    func connected(_ connections: [ShopConnection]) -> [ShopConnection] {
        offeredSites.compactMap { site in connections.first { $0.shop == shop && $0.site == site.site } }
    }

    /// The open sites not in `connections`, which "Add another Amazon site" (the shop named) offers to connect next.
    func toConnect(_ connections: [ShopConnection]) -> [ShopImportSite] {
        openSites.filter { site in !connections.contains { $0.site == site.site } }
    }

    /// `shops` as Settings lists them: those with a site in `connections` first, then the others, each in their order.
    static func listed(_ shops: [ShopImportRules], _ connections: [ShopConnection]) -> (connected: [ShopImportRules],
                                                                                       more: [ShopImportRules]) {
        let connected = shops.filter { !$0.connected(connections).isEmpty }
        return (connected, shops.filter { !connected.contains($0) })
    }

    /// How this shop's sites in `connections` stand, where one is.
    func standing(_ connections: [ShopConnection]) -> ShopStanding? {
        let sites = connected(connections)
        guard !sites.isEmpty else { return nil }
        let read = sites.compactMap(\.read).max().map { Date(timeIntervalSince1970: Double($0) / 1000) }
        return ShopStanding(sites: sites.count, read: read, trouble: sites.first { $0.state != .connected })
    }
}

/// How a shop's connected sites stand on this device: how many, when one was last read, and the first the shop signed
/// the reader out of or asks a check on.
struct ShopStanding: Equatable {
    let sites: Int
    let read: Date?
    let trouble: ShopConnection?
}

/// The second line of Settings' Import from shops row for `shops`, as `connections` stand: the first site in trouble,
/// in the warning's orange ("amazon.de signed you out"), else when a shop was last read ("Amazon · read 12 min ago");
/// with whether it is the warning. None before a first read.
@MainActor
func shopImportLine(_ shops: [ShopImportRules], _ connections: [ShopConnection], localizer: Localizer,
                    now: Date = Date()) -> (text: String, warning: Bool)? {
    let standings = shops.compactMap { shop in shop.standing(connections).map { (shop, $0) } }
    if let trouble = standings.lazy.compactMap({ $0.1.trouble }).first {
        let key = trouble.state == .check ? "shopImport.confirmSite" : "shopImport.rowSignedOut"
        return (localizer.text(key, ["site": trouble.site]), true)
    }
    guard let (shop, read) = standings.compactMap({ shop, standing in standing.read.map { (shop, $0) } })
        .max(by: { $0.1 < $1.1 }) else { return nil }
    return (localizer.text("shopImport.rowRead", ["shop": shop.name, "age": localizer.relativeTime(read, now: now)]), false)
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
    /// The main frame asked for a page, which hasn't come yet (`on`), or has it or gave it up.
    func waiting(_ on: Bool)
    /// The page the main frame asked for turned out to be off the shop's site, where it doesn't go: none comes.
    func refused()
}

extension ShopWebEvents {
    func finished(_ url: URL) {}
    func waiting(_ on: Bool) {}
    func refused() {}
}

/// What a shop's page is made for: the sign-in frame (`ShopFrame`) or a read (`ShopRead`). Its page keeps the data
/// store's cookies and storage, starts at `start`, and goes where `navigation` lets it.
@MainActor
protocol ShopPageOwner: ShopWebEvents {
    /// The shop's rules, which say what the page tells the shop it is (`computer`).
    var rules: ShopImportRules { get }
    /// The data store the page keeps its cookies and storage in.
    var store: UUID { get }
    /// Where the page starts.
    var start: URL? { get }
    func navigation(to url: URL?, mainFrame: Bool, followed: Bool) -> ShopNavigation
    /// Who holds the windows the page opens for the reader: nil where it opens none, as in a read.
    var windows: (any ShopWindows)? { get }
}

extension ShopPageOwner {
    var windows: (any ShopWindows)? { nil }
}

/// A window a shop's page opened for the reader, over it.
@MainActor
protocol ShopSignInWindow: AnyObject {
    /// The page itself was on its way there, and waits: once the window closes, it starts again at the orders.
    var own: Bool { get }
    func reload()
    /// Stops it, as it goes.
    func tearDown()
}

/// Who holds a page's windows.
@MainActor
protocol ShopWindows: AnyObject {
    /// Whether a window may go to `url`.
    func windowKeeps(_ url: URL?) -> Bool
    /// Whether the page's own trip to `url` opens a window there, as it signs the reader in.
    func windowTakes(_ url: URL?) -> Bool
    func opened(_ window: any ShopSignInWindow)
    /// How far `window`'s page has loaded, 0 to 1.
    func loading(_ window: any ShopSignInWindow, _ fraction: Double)
    /// `window` is at `url` (`isBlankPage` where it shows no page), whose server refused it (403) where `refused`.
    func at(_ window: any ShopSignInWindow, _ url: URL, refused: Bool)
    /// `window` was sent to `url`, where none goes; `followed` where the reader's tap sent it.
    func elsewhere(_ window: any ShopSignInWindow, _ url: URL, followed: Bool)
    /// A form was posted in `window` to where none goes: nothing comes of it.
    func nowhere(_ window: any ShopSignInWindow)
    /// `window`'s own page closed it.
    func closed(_ window: any ShopSignInWindow)
    /// `window`'s page didn't load, or its web content process went.
    func failed(_ window: any ShopSignInWindow)
}

extension URL {
    /// A window's address before its first page, which whoever opened it may write in.
    var isBlankPage: Bool { absoluteString.prefix { $0 != "#" } == "about:blank" }

    /// The host of an address served over https at its own port, in small letters.
    var secureHost: String? {
        guard scheme?.lowercased() == "https", port == nil || port == 443, let host, !host.isEmpty else { return nil }
        return host.lowercased()
    }
}

/// Whose account a reader may sign in to a shop with, where it isn't the shop's own; the raw value in the counts.
enum ShopSignInAccount: String, CaseIterable {
    case google, facebook, apple

    var label: String {
        switch self {
        case .google: "Google"
        case .facebook: "Facebook"
        case .apple: "Apple"
        }
    }

    private var domain: String { rawValue + ".com" }

    /// Whose sign-in `url` is, if anyone's: where a shop sends the reader to sign in, and not another page of theirs.
    static func at(_ url: URL?) -> ShopSignInAccount? {
        guard let url, let host = url.secureHost else { return nil }
        let path = url.path
        if host == "accounts.google.com" { return .google }
        if host == "appleid.apple.com" { return .apple }
        return host.isUnder("facebook.com") && (path.contains("/dialog/oauth") || path.hasPrefix("/login")) ? .facebook : nil
    }

    /// Whether a sign-in with one of these accounts may go to `url`: their own sites, and the two Google signs the
    /// reader in to on its way back, YouTube's and its own of the reader's country.
    static func keeps(_ url: URL?) -> Bool {
        guard let host = url?.secureHost else { return false }
        return allCases.contains { host.isUnder($0.domain) } || host == "accounts.youtube.com"
            || host.wholeMatch(of: /accounts\.google\.(com?\.)?[a-z]{2}/) != nil
    }

    /// Whether `url` is where they say that they don't sign the reader in here: Google's own pages for it, or a page the
    /// server `refused`.
    func refuses(_ url: URL, refused: Bool) -> Bool {
        guard let host = url.secureHost, host.isUnder(domain) else { return false }
        return refused || self == .google && (url.path.hasSuffix("/signin/rejected") || url.path.hasPrefix("/signin/oauth/error"))
    }
}

private extension String {
    /// Whether this host is `domain` or on it.
    func isUnder(_ domain: String) -> Bool { self == domain || hasSuffix("." + domain) }
}

/// A shop's page as the frame or a read holds it: a web view (ShopSignInView.swift), a fake one in tests.
@MainActor
protocol ShopWebPage: AnyObject {
    func load(_ url: URL)
    func reload()
    /// Runs `script` on the page, out of the page's own scripts' reach, and answers what it returns as text: nil where
    /// it returned none or the page has gone.
    func evaluate(_ script: String) async -> String?
    /// A picture of the page as it shows, once its pending updates are drawn: nil where it isn't laid out on a screen.
    func picture() async -> CGImage?
    /// Why the page loaded last didn't come, or is an HTTP error's, or where off the site its script tried to go: nil
    /// where nothing went wrong. A host at most, never an address.
    var failure: ShopReadFailure? { get }
}

extension ShopWebPage {
    func picture() async -> CGImage? { nil }
    var failure: ShopReadFailure? { nil }
}

extension ShopReadFailure {
    /// The shop refused the page (HTTP 403): the reader's orders answered so are the shop's own check, at the orders'
    /// address and not at one the rules know as a check (Shein), which only the reader passes, on the shop's own page.
    var isRefusal: Bool { reason == .http && status == 403 }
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
/// frame's line says). The frame follows where the page is by the shop's rules: a check, or a page the shop refuses
/// (403, its check at the page's own address), counts once (`count` "shop-import-check-shown"), and the orders reached
/// mean the reader is signed in (`connected`, once, with whether they answered a check here), unless the shop answered
/// them with an error (its robot page among them).
///
/// Some shops (Temu, AliExpress) serve their orders page to a reader who isn't signed in, and only then do its scripts
/// send them to the sign-in: the orders' address alone isn't a sign-in. So the shop reader (`script`) reads the orders
/// page every half second while the frame is at it, and the site connects once it understands them, as the read will.
/// It reads the orders page alone, never the sign-in. An orders page it still doesn't understand after `patience`
/// there, and that shows no sign-in, connects all the same: the read then says it couldn't, and reports how the page
/// is built. Without a script, the orders' address connects.
///
/// A shop's button may spin until the next page comes. One that hasn't come after `patience`, or that is off the site,
/// is said not to have loaded, like one that failed; one that comes later still shows.
///
/// A sign-in with an account of Google's, Facebook's or Apple's (`ShopSignInAccount`) shows in a window over the page
/// (`window`), whether the page opened one or was on its way there itself. The window goes to theirs and to the shop's
/// domains alone, and closes as its page asks, as it comes to the orders, as the reader closes it, or where they won't
/// sign the reader in there, which the line then says (`refusedBy`). Each counts by the account: shown, come back to the
/// shop, refused, and the site connected after one came back ("shop-import-window-shown", "-back", "-refused",
/// "-connected").
@MainActor
final class ShopFrame: ObservableObject, Identifiable, ShopPageOwner, ShopWindows {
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

    /// The window the page opened, over it.
    @Published private(set) var window: (any ShopSignInWindow)?
    /// Who said in the window opened last that they don't sign the reader in here.
    @Published private(set) var refusedBy: ShopSignInAccount?
    /// Where the window is: nil while it shows no page of its own.
    @Published private var windowURL: URL?
    /// The window has shown a page.
    private var windowCame = false
    /// How far the window's page has loaded.
    @Published private var windowProgress: Double = 0
    /// Whose sign-in the window came to.
    private var with: ShopSignInAccount?
    /// The window came back from it to the shop.
    private var cameBack = false
    /// Whose account the reader signed in with here last, by a window that came back.
    private var through: ShopSignInAccount?

    private let script: String?
    private let patience: Duration
    private let count: (_ event: String, _ spot: String?) -> Void
    private let open: (URL) -> Void
    private let connected: (_ checked: Bool) -> Void
    /// The shop asked its check in the frame.
    private var metCheck = false
    /// The orders page being read until the reader understands it, while the frame is at it.
    private var watch: Task<Void, Never>?
    /// The page the main frame asked for, until it comes or `patience` has passed.
    private var coming: Task<Void, Never>?
    /// The page is said not to have loaded only because it took longer than `patience`.
    private var late = false
    /// The frame has gone: nothing connects any more.
    private var gone = false

    nonisolated var id: UUID { store }

    /// `script`: the shop reader on the site (`ShopReading.script`), which tells whether the orders are the reader's.
    init(rules: ShopImportRules, site: ShopImportSite, account: UUID, checking: Bool = false, script: String? = nil,
         patience: Duration = .seconds(30), count: @escaping (_ event: String, _ spot: String?) -> Void, open: @escaping (URL) -> Void,
         connected: @escaping (_ checked: Bool) -> Void) {
        self.rules = rules
        self.site = site
        self.checking = checking
        store = shopDataStore(account: account, site: site.site)
        start = rules.ordersURL(site)
        url = start
        self.script = script
        self.patience = patience
        self.count = count
        self.open = open
        self.connected = connected
    }

    /// The host the bar shows: the site's the page is at, or the window's over it.
    var host: String { (windowURL ?? url)?.host ?? site.hosts.first ?? site.site }

    /// How far what the frame shows has loaded, 0 to 1: the window, or the page.
    var shownProgress: Double { window == nil ? progress : windowProgress }

    func navigation(to url: URL?, mainFrame: Bool, followed: Bool) -> ShopNavigation {
        rules.navigation(site, to: url, mainFrame: mainFrame, followed: followed)
    }

    var windows: (any ShopWindows)? { self }

    /// Whether `url` is on the shop: one of the site's hosts, or another on the shop's domains (its sign-ins' own).
    private func onShop(_ url: URL?) -> Bool {
        rules.keeps(site, url: url) || url?.secureHost.map { ShopTrust.bundled.allows($0, shop: rules.shop) } == true
    }

    func windowKeeps(_ url: URL?) -> Bool { ShopSignInAccount.keeps(url) || onShop(url) }

    // The shop's own page may stand between, on a host of its sign-ins (AliExpress's thirdparty.aliexpress.com/login.htm).
    func windowTakes(_ url: URL?) -> Bool {
        if ShopSignInAccount.at(url) != nil { return true }
        guard let url, !rules.keeps(site, url: url), onShop(url) else { return false }
        return ((url.host ?? "") + url.path).contains(/(?i)log-?in|sign-?in|oauth/)
    }

    func opened(_ window: any ShopSignInWindow) {
        if gone { return window.tearDown() }
        drop(restart: false)
        refusedBy = nil
        through = nil
        self.window = window
    }

    func loading(_ window: any ShopSignInWindow, _ fraction: Double) {
        if self.window === window { windowProgress = fraction }
    }

    func at(_ window: any ShopSignInWindow, _ url: URL, refused: Bool) {
        guard self.window === window else { return }
        // Whoever opened it may write there: the bar names the shop again.
        if url.isBlankPage {
            windowURL = nil
            return
        }
        // A form posted may be sent on to where none goes.
        guard windowKeeps(url) else { return drop(restart: window.own) }
        let first = !windowCame
        windowURL = url
        windowCame = true
        if with == nil, let account = ShopSignInAccount.at(url) {
            with = account
            count("shop-import-window-shown", account.rawValue)
        }
        if let with, onShop(url) {
            back(from: with)
        } else if let with, with.refuses(url, refused: refused) {
            refusedBy = with
            count("shop-import-window-refused", with.rawValue)
            return drop(restart: window.own)
        }
        // A window the page only opened to write in has the page's own address.
        if rules.page(site, url: url) == .orders && (window.own || !first) { drop(restart: true) }
    }

    /// The window came back from `account`'s sign-in, by its own page's doing: once.
    private func back(from account: ShopSignInAccount) {
        guard !cameBack else { return }
        cameBack = true
        through = account
        count("shop-import-window-back", account.rawValue)
    }

    func elsewhere(_ window: any ShopSignInWindow, _ url: URL, followed: Bool) {
        guard self.window === window else { return }
        let empty = !windowCame
        if empty { drop(restart: window.own) }
        if (empty || followed) && ["http", "https"].contains(url.scheme?.lowercased() ?? "") { open(url) }
    }

    func nowhere(_ window: any ShopSignInWindow) {
        if self.window === window && !windowCame { drop(restart: window.own) }
    }

    func closed(_ window: any ShopSignInWindow) {
        guard self.window === window else { return }
        if let with { back(from: with) }
        drop(restart: window.own)
    }

    func failed(_ window: any ShopSignInWindow) {
        guard self.window === window else { return }
        drop(restart: false)
        loadFailed()
    }

    /// The reader closes the window, if there is one. One that had come back may have signed them in: the page starts
    /// again.
    func closeWindow() {
        if let window { drop(restart: window.own || cameBack) }
    }

    /// The window goes, if there is one, and the page starts again where `restart`.
    private func drop(restart: Bool) {
        guard let open = window else { return }
        window = nil
        windowURL = nil
        windowCame = false
        windowProgress = 0
        with = nil
        cameBack = false
        open.tearDown()
        if restart && !gone { again() }
    }

    func at(_ url: URL, error: Bool) {
        self.url = url
        let here = rules.page(site, url: url)
        if here == .check || error && here != .signIn && page?.failure?.isRefusal == true, !metCheck {
            metCheck = true
            count("shop-import-check-shown", nil)
        }
        if here == .orders && !error { watchOrders() } else { stopWatching() }
    }

    /// The frame is at the orders: they connect the site once the reader understands them (`script`), at once without
    /// one.
    private func watchOrders() {
        guard !signedIn, !gone, watch == nil else { return }
        guard let script else { return connect() }
        watch = Task { [weak self, patience = self.patience] in
            let clock = ContinuousClock()
            var until = clock.now + patience
            while !Task.isCancelled {
                try? await Task.sleep(for: Self.readAgain)
                guard !Task.isCancelled, let self else { return }
                let answer = ShopReaderAnswer.of(await self.page?.evaluate(script))
                guard !Task.isCancelled else { return }
                switch answer?.page {
                case "orders" where answer?.understood == true:
                    return self.connect()
                case _ where self.window != nil, "signIn", "check":
                    // The shop asks on the orders' own address (a password field on them), or a window over them does: the
                    // reader is answering it.
                    until = clock.now + patience
                default:
                    if clock.now >= until { return self.connect() }
                }
            }
        }
    }

    private func stopWatching() {
        watch?.cancel()
        watch = nil
    }

    private func connect() {
        stopWatching()
        guard !signedIn, !gone else { return }
        signedIn = true
        if let through { count("shop-import-window-connected", through.rawValue) }
        connected(checking || metCheck)
    }

    /// How long an orders page the reader doesn't understand yet waits before it is read again.
    private static let readAgain: Duration = .milliseconds(500)

    /// The frame has gone, its sheet closed: an orders page it was reading connects nothing.
    func left() {
        gone = true
        closeWindow()
        stopWatching()
        stopWaiting()
    }

    func loading(_ fraction: Double) { progress = fraction }

    func loadFailed() {
        stopWaiting()
        failed = true
    }

    func waiting(_ on: Bool) {
        if late { failed = false }
        stopWaiting()
        guard on, !signedIn, !gone else { return }
        coming = Task { [weak self, patience = self.patience] in
            try? await Task.sleep(for: patience)
            guard !Task.isCancelled, let self else { return }
            self.late = true
            self.failed = true
        }
    }

    func refused() { loadFailed() }

    private func stopWaiting() {
        coming?.cancel()
        coming = nil
        late = false
    }

    func elsewhere(_ url: URL) { open(url) }

    /// Reload: the window's page, where one is over the shop's.
    func reload() {
        if let window { return window.reload() }
        stopWaiting()
        failed = false
        page?.reload()
    }

    /// The page made afresh at the start, after a failure or its window: an orders page being read waits afresh too.
    func again() {
        stopWatching()
        stopWaiting()
        failed = false
        progress = 0
        url = start
        attempt += 1
    }
}
