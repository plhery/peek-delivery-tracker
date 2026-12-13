import CryptoKit
import Foundation

// Settings › Import from shops: the shops whose orders Peek reads on this device, signed in to each of the shop's sites
// in a web view of its own. The server opens it to some accounts only, and serves the rules the app reads the pages with.
// Android's is core/ShopImport.kt.

extension ShopImportRules {
    /// The format of the rules this version reads: the server serves no shop to an app that asks for another.
    static let readSchema = 1
}

/// What the server answered when asked for the rules.
enum ShopImportAnswer: Equatable {
    /// 404: Import from shops isn't open to the account.
    case closed
    /// 304: the rules are the ones the tag sent was given with.
    case unchanged
    /// The rules, and the tag that names them, sent back next time; `served` holds each shop's signed rules (JSON), by
    /// shop, for the shop reader, which reads the parts the rules leave out.
    case rules(ShopImportResponse, tag: String?, served: [String: String] = [:])
}

/// The keys the shops' rules must be signed with, and the domains each shop's sites may use: shared/shop-import/trust.json,
/// bundled as ShopTrust.json. The server serves each shop's rules as committed and signed (`signed`) with a key it never
/// holds, so neither it nor a bad commit can make the app open a page outside a shop's own domains; the fields served
/// beside them only narrow them. A key or a shop's domain changes with an app release.
struct ShopTrust {
    let keys: [P256.Signing.PublicKey]
    /// Each shop's domains: a host is the shop's when it is one of them or ends with "." and one of them.
    let hosts: [String: [String]]

    /// The app's own.
    static let bundled: ShopTrust = Bundle.main.url(forResource: "ShopTrust", withExtension: "json")
        .flatMap { try? Data(contentsOf: $0) }.flatMap(ShopTrust.init(json:)) ?? ShopTrust(keys: [], hosts: [:])

    init(keys: [P256.Signing.PublicKey], hosts: [String: [String]]) {
        self.keys = keys
        self.hosts = hosts
    }

    /// trust.json: `keys`, SPKI DER in base64, and `hosts`, each shop's domains.
    init?(json: Data) {
        guard let object = try? JSONSerialization.jsonObject(with: json) as? [String: Any],
              let keys = object["keys"] as? [String], let hosts = object["hosts"] as? [String: [String]] else { return nil }
        self.init(keys: keys.compactMap { Data(base64Encoded: $0) }.compactMap { try? P256.Signing.PublicKey(derRepresentation: $0) },
                  hosts: hosts)
    }

    /// Whether `signature` (DER in base64) signs the UTF-8 of `rules` with one of the keys.
    func verifies(_ rules: String, signature: String) -> Bool {
        guard let der = Data(base64Encoded: signature),
              let signature = try? P256.Signing.ECDSASignature(derRepresentation: der) else { return false }
        let bytes = Data(rules.utf8)
        return keys.contains { $0.isValidSignature(signature, for: bytes) }
    }

    /// Whether `host` is one of `shop`'s domains.
    func allows(_ host: String, shop: String) -> Bool {
        let host = host.lowercased()
        return (hosts[shop] ?? []).contains { host == $0 || host.hasSuffix(".\($0)") }
    }

    /// The shop as the app reads it from `served`, one shop of the answer: its signed rules, once they verify, with the
    /// shop and each site enabled only where the served copy says so too (the served reason wins when that copy turns one
    /// off), a site the served copy doesn't list dropped, and each site's hosts outside the shop's domains, then a site
    /// left with none. Nil without a valid signature. `text` is the signed rules, for the shop reader.
    func shop(_ served: [String: Any]) -> (rules: [String: Any], text: String)? {
        guard let signed = served["signed"] as? [String: Any], let text = signed["rules"] as? String,
              let signature = signed["signature"] as? String, verifies(text, signature: signature),
              var rules = try? JSONSerialization.jsonObject(with: Data(text.utf8)) as? [String: Any],
              let shop = rules["shop"] as? String, shop == served["shop"] as? String else { return nil }
        Self.narrow(&rules, by: served)
        let servedSites = ((served["sites"] as? [Any]) ?? []).compactMap { $0 as? [String: Any] }
        rules["sites"] = ((rules["sites"] as? [Any]) ?? []).compactMap { $0 as? [String: Any] }.compactMap { site -> [String: Any]? in
            guard let name = site["site"] as? String,
                  let other = servedSites.first(where: { $0["site"] as? String == name }) else { return nil }
            var site = site
            Self.narrow(&site, by: other)
            let hosts = ((site["hosts"] as? [Any]) ?? []).compactMap { $0 as? String }.filter { allows($0, shop: shop) }
            guard !hosts.isEmpty else { return nil }
            site["hosts"] = hosts
            return site
        }
        return (rules, text)
    }

    /// `value` enabled only if `served` is too, with `served`'s reason when it is off.
    private static func narrow(_ value: inout [String: Any], by served: [String: Any]) {
        let on = flag(served["enabled"])
        value["enabled"] = flag(value["enabled"]) && on
        if !on, let reason = served["reason"] as? String { value["reason"] = reason }
    }

    /// A JSON `true`, and not a number.
    private static func flag(_ value: Any?) -> Bool {
        guard let number = value as? NSNumber, CFGetTypeID(number) == CFBooleanGetTypeID() else { return false }
        return number.boolValue
    }
}

/// The answer of `/api/account/shop-import`, read leniently: a shop whose rules aren't signed with a key the app trusts
/// (`ShopTrust`) drops out, and so does a shop in another format, or one this version can't read, instead of failing the
/// whole answer, and so does a site it can't read, or a page code whose stage a newer server adds. Read with the plain
/// `JSONDecoder`: the page codes are the shop's own words (`IN_TRANSIT`), which the app's snake-case decoder would
/// rewrite.
enum ShopImportResponseReader {
    /// The shops in `data` as the app reads them, and each one's signed rules (JSON) by shop, for the shop reader, which
    /// reads the parts the rules leave out.
    static func read(_ data: Data, trust: ShopTrust = .bundled) throws -> (value: ShopImportResponse, served: [String: String]) {
        try read(data, trusting: trust)
    }

    static func decode(_ data: Data, trust: ShopTrust = .bundled) throws -> ShopImportResponse {
        try read(data, trust: trust).value
    }

    /// Each shop's signed rules in `data` (JSON), by shop: none where it isn't JSON.
    static func served(_ data: Data, trust: ShopTrust = .bundled) -> [String: String] {
        (try? read(data, trust: trust).served) ?? [:]
    }

    #if DEBUG
    /// `data` read without checking signatures or domains, for the fake shop on this Mac (`ShopImportPreview`).
    static func readUnsigned(_ data: Data) throws -> (value: ShopImportResponse, served: [String: String]) {
        try read(data, trusting: nil)
    }
    #endif

    /// `data` with each shop as `trust` reads it (`ShopTrust.shop`), or as served without one.
    private static func read(_ data: Data, trusting trust: ShopTrust?) throws -> (value: ShopImportResponse, served: [String: String]) {
        guard var body = try? JSONSerialization.jsonObject(with: data) as? [String: Any] else { throw DeliveryAPIError.invalidResponse }
        var served: [String: String] = [:]
        if let shops = body["shops"] as? [Any] {
            body["shops"] = shops.compactMap { shop -> [String: Any]? in
                guard let shop = shop as? [String: Any] else { return nil }
                if let trust {
                    guard let trusted = trust.shop(shop), let name = trusted.rules["shop"] as? String else { return nil }
                    served[name] = trusted.text
                    return trusted.rules
                }
                if let name = shop["shop"] as? String, let json = try? JSONSerialization.data(withJSONObject: shop) {
                    served[name] = String(data: json, encoding: .utf8)
                }
                return shop
            }
        }
        do {
            let rebuilt = try JSONSerialization.data(withJSONObject: body)
            return (try JSONDecoder().decode(Response.self, from: rebuilt).value, served)
        } catch { throw DeliveryAPIError.invalidResponse }
    }

    private struct Response: Decodable {
        let value: ShopImportResponse

        private enum Keys: String, CodingKey { case schema, shops }

        init(from decoder: any Decoder) throws {
            let container = try decoder.container(keyedBy: Keys.self)
            value = ShopImportResponse(
                schema: try container.decode(Int.self, forKey: .schema),
                shops: try container.decode([Known<Shop>].self, forKey: .shops).compactMap(\.value?.rules)
            )
        }
    }

    /// A shop's rules in the format this version reads, with what it can't read of them left out.
    private struct Shop: Decodable {
        let rules: ShopImportRules

        private enum Keys: String, CodingKey { case shop, name, schema, version, enabled, reason, paths, codes, sites }

        init(from decoder: any Decoder) throws {
            let container = try decoder.container(keyedBy: Keys.self)
            let schema = try container.decode(Int.self, forKey: .schema)
            guard schema == ShopImportRules.readSchema else {
                throw DecodingError.dataCorruptedError(forKey: .schema, in: container, debugDescription: "Another format")
            }
            let codes = (try? container.decode([String: Known<TrackingStage>].self, forKey: .codes)) ?? [:]
            let sites = (try? container.decode([Known<ShopImportSite>].self, forKey: .sites)) ?? []
            rules = ShopImportRules(
                shop: try container.decode(String.self, forKey: .shop),
                name: try container.decode(String.self, forKey: .name),
                schema: schema,
                version: try container.decode(String.self, forKey: .version),
                enabled: try container.decode(Bool.self, forKey: .enabled),
                reason: try container.decodeIfPresent(String.self, forKey: .reason),
                paths: try container.decodeIfPresent(ShopImportRulesPaths.self, forKey: .paths),
                codes: codes.compactMapValues(\.value),
                sites: sites.compactMap(\.value)
            )
        }
    }

    /// A value this app may not be able to read: nil, where the list would otherwise fail.
    private struct Known<Value: Decodable>: Decodable {
        let value: Value?
        init(from decoder: any Decoder) throws { value = try? Value(from: decoder) }
    }
}

/// How the app offers one of a shop's sites.
enum ShopSiteState: Equatable {
    /// The reader may connect it, and Peek reads it.
    case open
    /// Peek stopped reading it while it fixes how: the server's kill switch, for the site or the whole shop.
    case paused
    /// Not offered: Peek hasn't checked it yet, or the server says why in words this version doesn't know.
    case hidden
}

extension ShopImportRules {
    /// How the app offers `site`: a shop that is off pauses each site it would offer.
    func state(_ site: ShopImportSite) -> ShopSiteState {
        if !site.enabled && site.reason != Self.pausedReason { return .hidden }
        return enabled && site.enabled ? .open : .paused
    }

    /// The sites offered, open or paused, in the order the rules list them.
    var offeredSites: [ShopImportSite] { sites.filter { state($0) != .hidden } }

    /// The sites the reader may connect now.
    var openSites: [ShopImportSite] { sites.filter { state($0) == .open } }

    /// Whether the shop offers sites, every one of them paused: its row says so, and connects none.
    var paused: Bool { !offeredSites.isEmpty && openSites.isEmpty }

    /// The open site the reader most likely shops on: the one whose domain ends with the country of `locale`
    /// (amazon.fr in France, amazon.co.uk in the United Kingdom, amazon.com in the United States), else the first open
    /// one.
    func likelySite(locale: Locale = .current) -> ShopImportSite? {
        let country = locale.region?.identifier.lowercased()
        return openSites.first { Self.siteCountry($0.site) == country } ?? openSites.first
    }

    /// The country a shop's domain is for, as ISO 3166 writes it in lowercase: "com" is the United States', "uk" "gb".
    static func siteCountry(_ site: String) -> String {
        let end = site.split(separator: ".").last.map(String.init) ?? site
        switch end {
        case "com": return "us"
        case "uk": return "gb"
        default: return end
        }
    }

    /// `sites` in the order the reader picks from them: the one of `locale`'s country first, then the others by the name
    /// of their country in `language` (amazon.de as "Allemagne" in French), so that a list of twenty reads in order.
    static func pickOrder(_ sites: [ShopImportSite], locale: Locale = .current, language: Locale) -> [ShopImportSite] {
        let country = locale.region?.identifier.lowercased()
        let own = sites.filter { siteCountry($0.site) == country }
        let others = sites.filter { siteCountry($0.site) != country }
            .map { (site: $0, name: countryName($0.site, in: language) ?? $0.site) }
            .sorted { $0.name.compare($1.name, options: [.caseInsensitive, .diacriticInsensitive], locale: language) == .orderedAscending }
            .map(\.site)
        return own + others
    }

    /// The name of the country `site` is for, in `language`: "Germany" for amazon.de in English, "United States" for
    /// amazon.com.
    static func countryName(_ site: String, in language: Locale) -> String? {
        language.localizedString(forRegionCode: siteCountry(site).uppercased())
    }

    private static let pausedReason = "paused"
}

extension ShopImportResponse {
    /// The shops with a site to offer, open or paused, in the order the server lists them: Settings shows its row only
    /// with one.
    var offeredShops: [ShopImportRules] { shops.filter { !$0.offeredSites.isEmpty } }
}

/// What the server offers the account `account`: the shops and their rules, the tag they came with, and each shop's
/// rules as served (`ShopImportAnswer.rules`).
struct ShopImportOffer: Equatable {
    let account: UUID
    let value: ShopImportResponse
    let tag: String?
    var served: [String: String] = [:]
}

/// Import from shops for the account signed in: whether the server opens it to the account, and the rules it reads each
/// shop with, asked as Settings opens.
///
/// `kept` is nil until a read finds it open: the server answers 404 to every account it isn't open to, and Settings then
/// shows no row. After a 404 the account isn't asked again until the app starts again. A read sends the tag of the rules
/// kept, and a 304 keeps them. A read that fails leaves what was read before, and what was read for one account never
/// shows for another; a read that answers after a newer one began is set aside. Nothing of it is saved on the device.
@MainActor
final class ShopImportStore: ObservableObject {
    /// How the store asks, and what a read sends Peek: `ParcelStore.shopImportClient()`, for the account signed in, or
    /// a test's fake.
    struct Client {
        /// The shops and their rules; `tag`, the last answer's, makes an unchanged one `.unchanged`.
        var read: @MainActor (_ tag: String?) async throws -> ShopImportAnswer
        /// What the phone read on the Track page of `parcel`, one it follows from the reader's shop account.
        var reading: @MainActor (_ parcel: UUID, _ value: ShopReadingRequest) async throws -> Void = { _, _ in }
        /// How a read of `site` went.
        var result: @MainActor (_ site: String, _ outcome: ShopReadResultRequestOutcome) async throws -> Void = { _, _ in }
    }

    /// The app's, kept for as long as it runs.
    static let shared = ShopImportStore()

    init() {
        #if DEBUG
        if ShopImportPreview.on { kept = ShopImportPreview.offer }
        #endif
    }

    /// The account Settings shows Import from shops for: the one `signedIn`, or the one a preview stands for.
    static func account(_ signedIn: UUID?) -> UUID? {
        #if DEBUG
        if ShopImportPreview.on { return ShopImportPreview.account }
        #endif
        return signedIn
    }

    /// What was last read, for the account it was read for.
    @Published private(set) var kept: ShopImportOffer?

    /// The accounts the server answered 404 for since the app started.
    private var closed: Set<UUID> = []
    /// Bumped as each read begins: a read that answers after a newer one began is set aside.
    private var reads = 0

    /// The shops the server offers `account`, or nil: Settings' row and pages show only for it.
    func offer(for account: UUID?) -> ShopImportResponse? {
        guard let account, kept?.account == account else { return nil }
        return kept?.value
    }

    /// `shop`'s signed rules served to `account` (JSON), which the shop reader reads pages with.
    func served(for account: UUID?, shop: String) -> String? {
        guard let account, kept?.account == account else { return nil }
        return kept?.served[shop]
    }

    /// Whether Settings shows the row to `account`: the server offers it a shop with a site to connect or paused.
    func offersShops(to account: UUID?) -> Bool {
        offer(for: account)?.offeredShops.isEmpty == false
    }

    /// Asks the server what it offers `account` through `client`, unless it answered 404 for it since the app started.
    func read(_ account: UUID, client: Client) async {
        if closed.contains(account) { return }
        reads += 1
        let read = reads
        let previous = kept?.account == account ? kept : nil
        let answer: ShopImportAnswer
        do {
            answer = try await client.read(previous?.tag)
        } catch {
            // What was read before stays: a moment offline doesn't take the row away.
            return
        }
        guard read == reads else { return }
        switch answer {
        case .closed:
            closed.insert(account)
            kept = nil
        case .unchanged:
            if let previous { kept = previous }
        case .rules(let value, let tag, let served):
            kept = ShopImportOffer(account: account, value: value, tag: tag, served: served)
        }
    }
}

/// The shops Peek can't read yet, as the shops page lists them, and those the reader said they'd use on this device
/// ("I'd use this"), kept so the page says "Noted" next time.
struct ShopImportWishes {
    let defaults: UserDefaults

    init(defaults: UserDefaults = .standard) { self.defaults = defaults }

    /// The shops the reader said they'd use.
    func wished() -> Set<String> {
        Set((defaults.string(forKey: Self.key) ?? "").split(separator: ",").map(String.init))
    }

    /// Keeps `shop` among the wished; false when it already was.
    @discardableResult func wish(_ shop: String) -> Bool {
        var wished = wished()
        guard wished.insert(shop).inserted else { return false }
        defaults.set(wished.sorted().joined(separator: ","), forKey: Self.key)
        return true
    }

    static let key = "sdt.shopImportWishes.v1"

    /// A shop Peek can't read yet: its id, and its name as the shop writes it.
    struct Upcoming: Identifiable, Equatable {
        let shop: String
        let name: String
        var id: String { shop }
    }

    /// The shops after Amazon, by how often their orders come to Peek.
    static let upcoming = [
        Upcoming(shop: "vinted", name: "Vinted"), Upcoming(shop: "aliexpress", name: "AliExpress"),
        Upcoming(shop: "temu", name: "Temu"), Upcoming(shop: "ebay", name: "eBay"), Upcoming(shop: "shein", name: "Shein"),
    ]

    /// The shops to come that the page lists: `upcoming` but those among the shops the server offers (`offered`), which
    /// show there, with Connect or paused, instead.
    static func listed(besides offered: [ShopImportRules]) -> [Upcoming] {
        let shops = Set(offered.map(\.shop))
        return upcoming.filter { !shops.contains($0.shop) }
    }
}

#if DEBUG
/// `-sdt.debug.shopImport open` shows Import from shops in the demo, to look at it in the simulator without a server:
/// Amazon, its French site open and its German one paused while Peek fixes it. `-sdt.debug.shopImport fake` signs in
/// to a fake shop on this Mac instead of Amazon (`https://localhost`, with a certificate the simulator trusts), which
/// lanes test the sign-in frame with, and reads it with the rules in the file `-sdt.debug.shopRules` names (a shop's
/// rules as served, shared/shop-import/amazon.json's with amazon.fr's hosts on localhost).
enum ShopImportPreview {
    private static let mode = UserDefaults.standard.string(forKey: "sdt.debug.shopImport")
    static let on = mode == "open" || mode == "fake"
    /// The account the preview stands for.
    static let account = UUID(uuidString: "00000000-0000-4000-8000-000000000681")!
    static let offer = fakeOffer ?? openOffer

    /// The fake shop's offer, read from the rules file.
    private static var fakeOffer: ShopImportOffer? {
        guard mode == "fake", let path = UserDefaults.standard.string(forKey: "sdt.debug.shopRules"),
              let rules = FileManager.default.contents(atPath: path) else { return nil }
        let body = Data(#"{"schema":1,"shops":["#.utf8) + rules + Data("]}".utf8)
        guard let read = try? ShopImportResponseReader.readUnsigned(body) else { return nil }
        return ShopImportOffer(account: account, value: read.value, tag: nil, served: read.served)
    }

    private static let openOffer = ShopImportOffer(account: account, value: ShopImportResponse(schema: 1, shops: [
        ShopImportRules(
            shop: "amazon", name: "Amazon", schema: 1, version: "preview", enabled: true,
            paths: ShopImportRulesPaths(signIn: ["/ap/signin"], checks: ["/ap/cvf", "/ap/mfa", "/errors/validateCaptcha"],
                                        orders: "/your-orders/orders", track: "/progress-tracker/package",
                                        share: "/progress-tracker/package/share"),
            codes: [:],
            sites: [
                ShopImportSite(site: "amazon.fr", hosts: mode == "fake" ? ["localhost"] : ["www.amazon.fr"], enabled: true),
                ShopImportSite(site: "amazon.de", hosts: ["www.amazon.de"], enabled: false, reason: "paused"),
            ]
        ),
    ]), tag: nil)
}
#endif
