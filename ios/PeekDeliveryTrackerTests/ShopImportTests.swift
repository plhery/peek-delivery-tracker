import CryptoKit
import XCTest
@testable import PeekDeliveryTracker

/// Settings › Import from shops: the client's request for the rules, with the tag of the last answer, the answer read
/// leniently from the signed rules alone, how each site is offered, the store behind the row, and the shops the page
/// lists. Android's are core/ShopImportTests.kt and ui/settings/ShopImportSettingsTest.kt.
@MainActor
final class ShopImportTests: XCTestCase {
    private func site(_ name: String, _ enabled: Bool = true, _ reason: String? = nil) -> ShopImportSite {
        ShopImportSite(site: name, hosts: ["www.\(name)"], enabled: enabled, reason: reason)
    }

    private func rules(_ sites: ShopImportSite..., enabled: Bool = true) -> ShopImportRules {
        ShopImportRules(shop: "amazon", name: "Amazon", schema: 1, version: "2026-12-12.1", enabled: enabled,
                        reason: enabled ? nil : "paused", codes: [:], sites: sites)
    }

    // MARK: - The client

    func testTheRulesAreAskedInTheFormatThisVersionReadsAndComeWithTheirTag() async throws {
        let account = try await ShopsTestAccount()
        defer { account.close() }
        let served = Self.served
        ShopsTestURLProtocol.shops = { _ in (200, served, ["ETag": #""tag-1""#]) }

        guard case .rules(let value, let tag, let kept)? = try await account.store.shopImportClient()?.read(nil) else {
            return XCTFail("The rules")
        }
        XCTAssertEqual(tag, #""tag-1""#)
        XCTAssertEqual(value.schema, 1)
        XCTAssertEqual(value.shops, [], "Signed with the test's key, not one the app carries")
        XCTAssertEqual(kept, [:])
        let request = try XCTUnwrap(account.requests.last)
        XCTAssertEqual(request.httpMethod, "GET")
        XCTAssertEqual(request.url?.absoluteString, "https://shops.test/api/account/shop-import?schema=1")
        XCTAssertEqual(request.value(forHTTPHeaderField: "Authorization"), "Bearer access")
        XCTAssertNil(request.value(forHTTPHeaderField: "If-None-Match"))
    }

    // MARK: - The signed rules

    func testASignedShopIsReadFromItsSignedRules() throws {
        let read = try ShopImportResponseReader.read(Self.served, trust: ShopTestSigning.trust)
        let amazon = try XCTUnwrap(read.value.shops.first)
        XCTAssertEqual(read.value.shops.count, 1)
        XCTAssertEqual(amazon.name, "Amazon")
        XCTAssertEqual(amazon.openSites.map(\.site), ["amazon.fr"])
        XCTAssertEqual(amazon.paths?.orders, "/gp/css/order-history")
        XCTAssertEqual(amazon.codes["IN_TRANSIT"], .inTransit, "The page codes are the shop's own words")
        XCTAssertNil(amazon.signed)
        XCTAssertEqual(read.served, ["amazon": Self.amazon], "The signed rules, for the shop reader")

        // The fields served beside them can't change what they say.
        let edited = Self.amazon.replacingOccurrences(of: "/gp/css/order-history", with: "/elsewhere")
        let unsigned = try ShopImportResponseReader.read(ShopTestSigning.body(ShopTestSigning.shop(Self.amazon, unsigned: edited)),
                                                         trust: ShopTestSigning.trust)
        XCTAssertEqual(unsigned.value.shops.first?.paths?.orders, "/gp/css/order-history")
    }

    func testPagesAreAskedForOnlyWhereTheSignedRulesSaySo() throws {
        let trust = ShopTestSigning.trust
        XCTAssertNil(try ShopImportResponseReader.decode(Self.served, trust: trust).shops.first?.samples)
        let asking = Self.amazon.replacingOccurrences(of: #""enabled": true,"#, with: #""enabled": true, "samples": true,"#)
        XCTAssertNotEqual(asking, Self.amazon)
        let signed = try ShopImportResponseReader.decode(ShopTestSigning.body(ShopTestSigning.shop(asking)), trust: trust)
        XCTAssertEqual(signed.shops.first?.samples, true)
        // The copy served beside the signed rules can't ask for them.
        let unsigned = try ShopImportResponseReader.decode(ShopTestSigning.body(ShopTestSigning.shop(Self.amazon, unsigned: asking)),
                                                           trust: trust)
        XCTAssertNil(unsigned.shops.first?.samples)
        // Nor can a value that isn't true or false, which leaves the shop as it is.
        let odd = Self.amazon.replacingOccurrences(of: #""enabled": true,"#, with: #""enabled": true, "samples": "yes","#)
        let oddShops = try ShopImportResponseReader.decode(ShopTestSigning.body(ShopTestSigning.shop(odd)), trust: trust).shops
        XCTAssertEqual(oddShops.map(\.shop), ["amazon"])
        XCTAssertNil(oddShops.first?.samples)
    }

    func testAShopWhoseRulesDontVerifyDropsOut() throws {
        let trust = ShopTestSigning.trust
        let tampered = ShopTestSigning.shop(Self.amazon, signedRules: Self.amazon.replacingOccurrences(of: "amazon.fr", with: "amazon.de"))
        XCTAssertEqual(try ShopImportResponseReader.read(ShopTestSigning.body(tampered), trust: trust).value.shops, [])
        XCTAssertEqual(try ShopImportResponseReader.read(ShopTestSigning.body(Self.amazon), trust: trust).value.shops, [], "Unsigned")
        let otherKey = ShopTestSigning.shop(Self.amazon, key: P256.Signing.PrivateKey())
        XCTAssertEqual(try ShopImportResponseReader.read(ShopTestSigning.body(otherKey), trust: trust).value.shops, [])
        let garbled = ShopTestSigning.shop(Self.amazon, signature: "not base64!")
        XCTAssertEqual(try ShopImportResponseReader.read(ShopTestSigning.body(garbled), trust: trust).served, [:])
        // Signed rules of one shop served as another's.
        let renamed = ShopTestSigning.shop(Self.amazon, unsigned: Self.amazon.replacingOccurrences(of: #""shop": "amazon""#, with: #""shop": "other""#))
        XCTAssertEqual(try ShopImportResponseReader.read(ShopTestSigning.body(renamed), trust: trust).value.shops, [])
        // The app's own keys don't know the test's.
        XCTAssertEqual(ShopImportResponseReader.served(Self.served), [:])
    }

    func testTheServedCopyCanOnlyNarrowTheSignedRules() throws {
        let trust = ShopTestSigning.trust
        let paused = Self.amazon.replacingOccurrences(of: #""enabled": true,"#, with: #""enabled": false, "reason": "paused","#)
            .replacingOccurrences(of: #"{ "site": "amazon.com", "hosts": ["www.amazon.com", "amazon.com"], "enabled": false, "reason": "unchecked" }"#,
                                  with: #"{ "site": "amazon.it", "hosts": ["www.amazon.it"], "enabled": true }"#)
        XCTAssertNotEqual(paused, Self.amazon)
        let shop = try XCTUnwrap(try ShopImportResponseReader.read(ShopTestSigning.body(ShopTestSigning.shop(Self.amazon, unsigned: paused)),
                                                                   trust: trust).value.shops.first)
        XCTAssertFalse(shop.enabled)
        XCTAssertEqual(shop.reason, "paused")
        XCTAssertTrue(shop.paused)
        XCTAssertEqual(shop.sites.map(\.site), ["amazon.fr", "amazon.de", "amazon.co.uk"],
                       "amazon.com isn't served, and amazon.it isn't signed")

        // A site the served copy pauses; one the signed rules keep off stays off whatever it says.
        let site = Self.amazon.replacingOccurrences(of: #""hosts": ["www.amazon.fr", "amazon.fr"], "enabled": true"#,
                                                    with: #""hosts": ["www.amazon.fr", "amazon.fr"], "enabled": false, "reason": "paused""#)
            .replacingOccurrences(of: #""hosts": ["www.amazon.de", "amazon.de"], "enabled": false, "reason": "unchecked""#,
                                  with: #""hosts": ["www.amazon.de", "amazon.de"], "enabled": true"#)
        let sites = try XCTUnwrap(try ShopImportResponseReader.read(ShopTestSigning.body(ShopTestSigning.shop(Self.amazon, unsigned: site)),
                                                                    trust: trust).value.shops.first)
        XCTAssertTrue(sites.enabled)
        XCTAssertEqual(sites.sites.map(sites.state), [.paused, .hidden, .hidden, .hidden])
        XCTAssertEqual(sites.sites.first?.reason, "paused")
        XCTAssertEqual(sites.sites[1].reason, "unchecked")
    }

    func testAHostOutsideTheShopsDomainsIsDropped() throws {
        let trust = ShopTestSigning.trust
        let rules = Self.amazon.replacingOccurrences(of: #"["www.amazon.fr", "amazon.fr"]"#, with: #"["www.amazon.fr", "amazon.fr.example", "evilamazon.fr"]"#)
            .replacingOccurrences(of: #"["www.amazon.de", "amazon.de"]"#, with: #"["amazon.de.example"]"#)
        let shop = try XCTUnwrap(try ShopImportResponseReader.read(ShopTestSigning.body(ShopTestSigning.shop(rules)), trust: trust).value.shops.first)
        XCTAssertEqual(shop.sites.map(\.site), ["amazon.fr", "amazon.co.uk", "amazon.com"], "amazon.de has no host left")
        XCTAssertEqual(shop.sites.first?.hosts, ["www.amazon.fr"])

        // A shop the app pins no domain for has no site.
        let unknown = ShopTrust(keys: trust.keys, hosts: ["temu": ["temu.com"]])
        XCTAssertEqual(try ShopImportResponseReader.read(Self.served, trust: unknown).value.shops.first?.sites, [])
        XCTAssertTrue(ShopTrust.bundled.allows("www.amazon.co.jp", shop: "amazon"))
        XCTAssertFalse(ShopTrust.bundled.allows("www.amazon.example", shop: "amazon"))
        XCTAssertEqual(ShopTrust.bundled.keys.count, 2, "trust.json's keys, bundled as ShopTrust.json (npm run ios:resources)")
    }

    func testTheLastTagGoesBackAndA304KeepsTheRules() async throws {
        let account = try await ShopsTestAccount()
        defer { account.close() }
        ShopsTestURLProtocol.shops = { _ in (304, Data(), [:]) }
        let client = try XCTUnwrap(account.store.shopImportClient())

        let answer = try await client.read(#""tag-1""#)
        XCTAssertEqual(answer, .unchanged)
        XCTAssertEqual(account.requests.last?.value(forHTTPHeaderField: "If-None-Match"), #""tag-1""#)
        // A 304 to a request that sent no tag is no answer.
        do {
            _ = try await client.read(nil)
            XCTFail("A 304 without a tag")
        } catch {}
    }

    func testAnAccountItIsntOpenToReadsAsClosed() async throws {
        let account = try await ShopsTestAccount()
        defer { account.close() }
        let client = try XCTUnwrap(account.store.shopImportClient())
        ShopsTestURLProtocol.shops = { _ in (404, Data(#"{"error":"Not found"}"#.utf8), [:]) }
        let closed = try await client.read(nil)
        XCTAssertEqual(closed, .closed)
        XCTAssertTrue(account.session.isAuthenticated, "A 404 signs nobody out")

        ShopsTestURLProtocol.shops = { _ in (500, Data(), [:]) }
        do {
            _ = try await client.read(nil)
            XCTFail("A 500")
        } catch {}
    }

    func testGuestsAndTheDemoAreNeverAsked() async throws {
        let account = try await ShopsTestAccount(signedIn: false)
        defer { account.close() }
        XCTAssertNil(account.store.shopImportClient(), "Signed out, there is nothing to ask")

        let suite = "ShopImportTests.\(UUID().uuidString)"
        let preferences = try XCTUnwrap(UserDefaults(suiteName: suite))
        defer { preferences.removePersistentDomain(forName: suite) }
        let demo = AppConfiguration(mode: .demo, apiBaseURL: URL(string: "https://shops.test")!, supabaseURL: nil, supabasePublishableKey: "",
                                    googleAuthEnabled: false, appleAuthEnabled: false, emailOTPEnabled: false, appGroupIdentifier: "shops.test")
        let demoSession = SessionStore(configuration: demo, defaults: preferences, persistence: ShopsTestSessionPersistence(),
                                       transport: account.transport)
        let demoStore = ParcelStore(configuration: demo, session: demoSession, localizer: Localizer(), transport: account.transport,
                                    device: DeviceParcels(client: nil, storage: ShopsTestStorage()),
                                    deviceNotifications: ShopsTestAccount.quietNotifications)
        demoSession.enterDemo()
        XCTAssertNil(demoStore.shopImportClient())
        XCTAssertTrue(account.requests.isEmpty)
    }

    func testWhatThisVersionCantReadDropsOut() throws {
        let amazon = #"""
          {"shop":"amazon","name":"Amazon","schema":1,"version":"2026-12-12.1","enabled":true,"selectors":{"a":1},
           "codes":{"IN_TRANSIT":"in_transit","TELEPORTED":"teleported"},
           "sites":[{"site":"amazon.fr","hosts":["www.amazon.fr"],"enabled":true},{"site":"broken"}]}
        """#
        let later = #"{"shop":"later","name":"Later","schema":2,"version":"2027-01-01.1","enabled":true,"codes":{},"sites":[]}"#
        let body = #"{"schema":1,"future":true,"shops":[\#([amazon, later, #"{"shop":"odd","name":"Odd"}"#].map { ShopTestSigning.shop($0) }.joined(separator: ","))]}"#
        let response = try ShopImportResponseReader.decode(Data(body.utf8), trust: ShopTestSigning.trust)

        XCTAssertEqual(response.shops.count, 1)
        let shop = try XCTUnwrap(response.shops.first)
        XCTAssertEqual(shop.codes, ["IN_TRANSIT": .inTransit])
        XCTAssertEqual(shop.sites.map(\.site), ["amazon.fr"])
        XCTAssertThrowsError(try ShopImportResponseReader.decode(Data(#"{"shops":[]}"#.utf8)))
        XCTAssertThrowsError(try ShopImportResponseReader.decode(Data("not json".utf8)))
    }

    // MARK: - How a site is offered

    func testASiteIsOpenPausedOrNotOffered() {
        let amazon = rules(site("amazon.fr"), site("amazon.de", false, "unchecked"), site("amazon.es", false, "paused"),
                           site("amazon.it", false, "moved"))
        XCTAssertEqual(amazon.sites.map(amazon.state), [.open, .hidden, .paused, .hidden])
        XCTAssertEqual(amazon.offeredSites.map(\.site), ["amazon.fr", "amazon.es"])
        XCTAssertEqual(amazon.openSites.map(\.site), ["amazon.fr"])
        XCTAssertFalse(amazon.paused)

        // A shop that is off pauses each site it would offer; one it doesn't check stays out.
        let off = rules(site("amazon.fr"), site("amazon.de", false, "unchecked"), enabled: false)
        XCTAssertEqual(off.sites.map(off.state), [.paused, .hidden])
        XCTAssertTrue(off.paused)
        XCTAssertNil(off.likelySite(locale: Locale(identifier: "fr_FR")))
        // A shop with no site offered isn't paused: it doesn't show.
        XCTAssertFalse(rules(site("amazon.de", false, "unchecked")).paused)
    }

    func testTheLikelySiteIsTheReadersCountrysElseTheFirstOpen() {
        let amazon = rules(site("amazon.fr"), site("amazon.de"), site("amazon.co.uk"), site("amazon.com"), site("amazon.com.be"))
        XCTAssertEqual(amazon.likelySite(locale: Locale(identifier: "de_DE"))?.site, "amazon.de")
        XCTAssertEqual(amazon.likelySite(locale: Locale(identifier: "en_GB"))?.site, "amazon.co.uk")
        XCTAssertEqual(amazon.likelySite(locale: Locale(identifier: "en_US"))?.site, "amazon.com")
        XCTAssertEqual(amazon.likelySite(locale: Locale(identifier: "nl_BE"))?.site, "amazon.com.be")
        XCTAssertEqual(amazon.likelySite(locale: Locale(identifier: "ja_JP"))?.site, "amazon.fr")
        XCTAssertEqual(amazon.likelySite(locale: Locale(identifier: "fr"))?.site, "amazon.fr")
        // A country's site on its own subdomain is that country's, not the United States'.
        let shein = rules(site("us.shein.com"), site("fr.shein.com"), site("shein.co.uk"))
        XCTAssertEqual(shein.likelySite(locale: Locale(identifier: "fr_FR"))?.site, "fr.shein.com")
        XCTAssertEqual(shein.likelySite(locale: Locale(identifier: "en_GB"))?.site, "shein.co.uk")
        XCTAssertEqual(shein.likelySite(locale: Locale(identifier: "en_US"))?.site, "us.shein.com")
        XCTAssertEqual(ShopImportRules.countryName("fr.shein.com", in: Locale(identifier: "en")), "France")
    }

    /// A long list of sites reads in order: the reader's country's first, then the others by their country's name in
    /// the app's language, whatever sites the rules serve.
    func testTheSitesToPickFromPutTheReadersFirstThenTheOthersByCountry() {
        let sites = ["amazon.fr", "amazon.de", "amazon.it", "amazon.co.uk", "amazon.com", "amazon.com.be", "amazon.co.jp",
                     "amazon.es", "amazon.nl", "amazon.se", "amazon.pl", "amazon.com.br"].map { site($0) }
        let french = Locale(identifier: "fr")
        XCTAssertEqual(ShopImportRules.pickOrder(sites, locale: Locale(identifier: "it_IT"), language: french).map(\.site), [
            "amazon.it", // Italie, the reader's
            "amazon.de", // Allemagne
            "amazon.com.be", // Belgique
            "amazon.com.br", // Brésil
            "amazon.es", // Espagne
            "amazon.com", // États-Unis
            "amazon.fr", // France
            "amazon.co.jp", // Japon
            "amazon.nl", // Pays-Bas
            "amazon.pl", // Pologne
            "amazon.co.uk", // Royaume-Uni
            "amazon.se", // Suède
        ])
        XCTAssertEqual(ShopImportRules.countryName("amazon.de", in: Locale(identifier: "en")), "Germany")
        XCTAssertEqual(ShopImportRules.countryName("amazon.co.uk", in: Locale(identifier: "en")), "United Kingdom")
        XCTAssertEqual(ShopImportRules.countryName("amazon.com", in: Locale(identifier: "de")), "Vereinigte Staaten")
        // Nowhere the reader's: by name alone.
        XCTAssertEqual(ShopImportRules.pickOrder(Array(sites.prefix(3)), locale: Locale(identifier: "ja_JP"),
                                                 language: Locale(identifier: "en")).map(\.site),
                       ["amazon.fr", "amazon.de", "amazon.it"])
    }

    /// Settings shows the row only for a shop with a site to offer: the served rules, with amazon.fr open, offer one; a
    /// shop whose sites are all unchecked doesn't. A shop turned off is offered paused, and connects nothing.
    func testTheRowShowsOnlyForAShopWithASiteToOffer() throws {
        let store = ShopImportStore()
        XCTAssertFalse(store.offersShops(to: reader))

        let served = try ShopImportResponseReader.decode(Self.served, trust: ShopTestSigning.trust)
        XCTAssertEqual(served.offeredShops.map(\.shop), ["amazon"])
        XCTAssertEqual(served.offeredShops.first?.openSites.count, 1, "One open site: no menu")

        let unchecked = ShopImportResponse(schema: 1, shops: [rules(site("amazon.de", false, "unchecked"))])
        XCTAssertTrue(unchecked.offeredShops.isEmpty)

        let off = ShopImportResponse(schema: 1, shops: [rules(site("amazon.fr"), enabled: false)])
        XCTAssertEqual(off.offeredShops.map(\.paused), [true])
        XCTAssertTrue(off.offeredShops.allSatisfy { $0.openSites.isEmpty })

        let several = rules(site("amazon.fr"), site("amazon.de"))
        XCTAssertEqual(several.openSites.map(\.site), ["amazon.fr", "amazon.de"], "Several open sites make a menu")
    }

    /// Add offers Import from shops under a note only for a shop the server offers a site of to connect now: not a
    /// paused one, nor another shop.
    func testAddOffersAShopOnlyWithASiteToConnect() {
        XCTAssertEqual(ShopImportResponse(schema: 1, shops: [rules(site("amazon.fr"))]).connectable("amazon")?.name, "Amazon")
        XCTAssertNil(ShopImportResponse(schema: 1, shops: [rules(site("amazon.fr"))]).connectable("temu"))
        XCTAssertNil(ShopImportResponse(schema: 1, shops: [rules(site("amazon.fr"), enabled: false)]).connectable("amazon"),
                     "Paused")
        XCTAssertNil(ShopImportResponse(schema: 1, shops: [rules(site("amazon.de", false, "unchecked"))]).connectable("amazon"),
                     "Hidden")
        XCTAssertEqual(OrderShop.amazon.rawValue, "amazon", "An order number's shop names its rules")
    }

    // MARK: - The store

    private let reader = UUID(uuidString: "00000000-0000-0000-0000-000000000001")!
    private let other = UUID(uuidString: "00000000-0000-0000-0000-000000000002")!
    private var offered: ShopImportResponse { ShopImportResponse(schema: 1, shops: [rules(site("amazon.fr"))]) }

    func testTheStoreKeepsTheRulesForTheirAccountAndSendsTheirTagBack() async {
        let server = FakeShopImportServer()
        let store = ShopImportStore()
        XCTAssertNil(store.offer(for: reader))

        let offered = offered
        server.answers.append { .rules(offered, tag: #""tag-1""#) }
        await store.read(reader, client: server.client)
        XCTAssertEqual(store.offer(for: reader), offered)
        XCTAssertTrue(store.offersShops(to: reader))
        XCTAssertNil(store.offer(for: other))
        XCTAssertNil(store.offer(for: nil))
        XCTAssertFalse(store.offersShops(to: other))

        // Unchanged keeps them; a failure leaves them.
        server.answers.append { .unchanged }
        server.answers.append { throw URLError(.notConnectedToInternet) }
        await store.read(reader, client: server.client)
        await store.read(reader, client: server.client)
        XCTAssertEqual(store.offer(for: reader), offered)
        XCTAssertEqual(server.tags, [nil, #""tag-1""#, #""tag-1""#])

        // Another account asks without a tag, and what it reads replaces them.
        server.answers.append { .closed }
        await store.read(other, client: server.client)
        XCTAssertEqual(server.tags.last, .some(nil))
        XCTAssertNil(store.offer(for: reader))
        XCTAssertNil(store.kept)
    }

    func testAnAccountItIsntOpenToIsntAskedAgainUntilTheAppStartsAgain() async {
        let server = FakeShopImportServer()
        let store = ShopImportStore()
        server.answers.append { .closed }
        await store.read(reader, client: server.client)
        await store.read(reader, client: server.client)
        XCTAssertEqual(server.tags.count, 1)
        XCTAssertNil(store.offer(for: reader))

        let offered = offered
        server.answers.append { .rules(offered, tag: nil) }
        await store.read(other, client: server.client)
        XCTAssertEqual(store.offer(for: other), offered)

        // The next launch's store asks again.
        let next = ShopImportStore()
        await next.read(reader, client: ShopImportStore.Client(read: { _ in .rules(offered, tag: nil) }))
        XCTAssertEqual(next.offer(for: reader)?.shops.count, 1)
    }

    func testAReadOvertakenByANewerOneIsSetAside() async {
        let store = ShopImportStore()
        let offered = offered
        let gate = ShopsTestGate()
        let slow = ShopImportStore.Client(read: { _ in
            await withCheckedContinuation { gate.waiting = $0 }
            return .rules(offered, tag: #""old""#)
        })
        let reader = reader
        let first = Task { await store.read(reader, client: slow) }
        while gate.waiting == nil { await Task.yield() }
        await store.read(other, client: ShopImportStore.Client(read: { _ in .closed }))
        gate.waiting?.resume()
        await first.value
        XCTAssertNil(store.kept)
    }

    /// The shops page lists the shops the server offers, open or paused; one it serves with no site to offer isn't there.
    func testTheShopsPageListsTheShopsTheServerOffers() {
        func shop(_ id: String, _ name: String, _ sites: ShopImportSite..., enabled: Bool = true) -> ShopImportRules {
            ShopImportRules(shop: id, name: name, schema: 1, version: "2026-12-13.1", enabled: enabled,
                            reason: enabled ? nil : "paused", codes: [:], sites: sites)
        }
        let offered = ShopImportResponse(schema: 1, shops: [
            rules(site("amazon.fr")),
            shop("aliexpress", "AliExpress", site("aliexpress.com")),
            shop("ebay", "eBay", site("ebay.de"), enabled: false),
            shop("temu", "Temu", site("temu.com", false, "unchecked")),
        ]).offeredShops
        XCTAssertEqual(offered.map(\.shop), ["amazon", "aliexpress", "ebay"])
    }

    /// The shop's pages name the shop they are for, in every language.
    func testTheShopsPagesNameTheShop() {
        let localizer = Localizer()
        let original = localizer.language
        defer { localizer.language = original }
        let keys = ["shopImport.shop.title", "shopImport.promisePassword", "shopImport.site", "shopImport.continue",
                    "shopImport.checkLine", "shopImport.loadFailed", "shopImport.reading", "shopImport.pick.shopDelivers",
                    "shopImport.addSite", "shopImport.disconnectAll", "shopImport.accountRefused"]
        for language in AppLanguage.allCases {
            localizer.language = language
            for key in keys {
                let text = localizer.text(key, ["shop": "AliExpress", "account": "Google"])
                XCTAssertTrue(text.contains("AliExpress") && !text.contains("Amazon") && !text.contains("{{"),
                              "\(language.rawValue) \(key): \(text)")
            }
        }
        localizer.language = .en
        XCTAssertEqual(localizer.text("shopImport.shop.title", ["shop": "AliExpress"]), "Peek finds your AliExpress parcels")
        XCTAssertEqual(localizer.text("shopImport.pick.shopDelivers", ["shop": "Amazon"]), "Amazon delivers")
    }

    /// Amazon's rules (shared/shop-import/amazon.json's, shorter), and as the server answers them, signed with the test's key.
    private static let amazon = #"""
    {
      "shop": "amazon", "name": "Amazon", "schema": 1, "version": "2026-12-12.1", "enabled": true,
      "paths": {
        "signIn": ["/ap/signin"], "checks": ["/ap/cvf", "/ap/mfa", "/errors/validateCaptcha"],
        "orders": "/gp/css/order-history", "track": "/progress-tracker/package", "share": "/progress-tracker/package/share"
      },
      "codes": {
        "ORDER_PLACED": "registered", "SHIPPING_SOON": "registered", "SHIPPED": "in_transit", "IN_TRANSIT": "in_transit",
        "OUT_FOR_DELIVERY": "out_for_delivery", "DELIVERED": "delivered", "PICKED_UP": "delivered", "RETURNING": "exception",
        "REFUSED_BY_CUSTOMER": "exception", "LOST": "exception"
      },
      "sites": [
        { "site": "amazon.fr", "hosts": ["www.amazon.fr", "amazon.fr"], "enabled": true },
        { "site": "amazon.de", "hosts": ["www.amazon.de", "amazon.de"], "enabled": false, "reason": "unchecked" },
        { "site": "amazon.co.uk", "hosts": ["www.amazon.co.uk", "amazon.co.uk"], "enabled": false, "reason": "unchecked" },
        { "site": "amazon.com", "hosts": ["www.amazon.com", "amazon.com"], "enabled": false, "reason": "unchecked" }
      ]
    }
    """#
    private static let served = ShopTestSigning.body(ShopTestSigning.shop(amazon))
}

/// A server whose answers a test lines up, and the tags each read sent.
@MainActor
private final class FakeShopImportServer {
    var answers: [() async throws -> ShopImportAnswer] = []
    var tags: [String?] = []

    var client: ShopImportStore.Client {
        ShopImportStore.Client(read: { [self] tag in
            tags.append(tag)
            return try await answers.removeFirst()()
        })
    }
}

/// Holds a read until the test lets it answer.
@MainActor
private final class ShopsTestGate {
    var waiting: CheckedContinuation<Void, Never>?
}

/// An account signed in against the fake server, and what the app asked it for the shops.
@MainActor
private final class ShopsTestAccount {
    let transport = ShopsTestURLProtocol.transport()
    let session: SessionStore
    let store: ParcelStore

    init(signedIn: Bool = true) async throws {
        let configuration = ShopsTestURLProtocol.configuration
        session = SessionStore(configuration: configuration, persistence: ShopsTestSessionPersistence(), transport: transport)
        store = ParcelStore(configuration: configuration, session: session, localizer: Localizer(), transport: transport,
                            device: DeviceParcels(client: .api(configuration: configuration, transport: transport), storage: ShopsTestStorage()),
                            deviceNotifications: Self.quietNotifications)
        let user = AuthUser(id: UUID(), email: "test@example.test", isAnonymous: false)
        ShopsTestURLProtocol.verified = try JSONEncoder.deliveryTracker.encode(AuthSession(
            accessToken: "access", tokenType: "bearer", expiresIn: 3600,
            expiresAt: Int(Date().timeIntervalSince1970) + 3600, refreshToken: "refresh", user: user
        ))
        ShopsTestURLProtocol.asked = []
        ShopsTestURLProtocol.shops = { _ in (404, Data(#"{"error":"Not found"}"#.utf8), [:]) }
        if signedIn { try await session.verifyCode(email: "test@example.test", code: "123456") }
    }

    /// The requests for the shops, the latest last.
    var requests: [URLRequest] { ShopsTestURLProtocol.asked }

    func close() {
        session.forceSignOut()
        transport.invalidateAndCancel()
    }

    static let quietNotifications = DeviceNotificationAccess(status: { .denied }, request: {}, register: {}, token: { nil })
}

private final class ShopsTestStorage: DeviceParcelStorage {
    var parcels: [DeviceParcel] = []
    var keys: [String: String] = [:]
    func load() -> (parcels: [DeviceParcel], keys: [String: String]) { (parcels, keys) }
    func save(_ parcels: [DeviceParcel], keys: [String: String]) { self.parcels = parcels; self.keys = keys }
}

private final class ShopsTestSessionPersistence: SessionPersistence {
    var data: Data?
    func save<T: Encodable>(_ value: T) throws { data = try JSONEncoder.deliveryTracker.encode(value) }
    func load<T: Decodable>() -> T? { data.flatMap { try? JSONDecoder.deliveryTracker.decode(T.self, from: $0) } }
    func delete() { data = nil }
}

/// The fake server: the session's sign-in, and what `shops` answers to the requests for the shops, with its headers;
/// 404 to the rest.
private final class ShopsTestURLProtocol: URLProtocol {
    nonisolated(unsafe) static var verified = Data()
    nonisolated(unsafe) static var shops: (URLRequest) -> (Int, Data, [String: String]) = { _ in (404, Data(), [:]) }
    nonisolated(unsafe) static var asked: [URLRequest] = []

    @MainActor static var configuration: AppConfiguration {
        AppConfiguration(mode: .api, apiBaseURL: URL(string: "https://shops.test")!, supabaseURL: URL(string: "https://shops.test")!,
                         supabasePublishableKey: "public", googleAuthEnabled: false, appleAuthEnabled: false, emailOTPEnabled: true,
                         appGroupIdentifier: "shops.test")
    }

    static func transport() -> URLSession {
        let configuration = URLSessionConfiguration.ephemeral
        configuration.protocolClasses = [ShopsTestURLProtocol.self]
        return URLSession(configuration: configuration)
    }

    override class func canInit(with request: URLRequest) -> Bool { request.url?.host == "shops.test" }
    override class func canonicalRequest(for request: URLRequest) -> URLRequest { request }
    override func startLoading() {
        let answer: (Int, Data, [String: String])
        switch request.url?.path {
        case "/auth/v1/verify": answer = (200, Self.verified, [:])
        case "/api/account/shop-import":
            Self.asked.append(request)
            answer = Self.shops(request)
        default: answer = (404, Data(#"{"error":"Not found"}"#.utf8), [:])
        }
        let (status, data, headers) = answer
        let fields = headers.merging(["Content-Type": "application/json"]) { mine, _ in mine }
        client?.urlProtocol(self, didReceive: HTTPURLResponse(url: request.url!, statusCode: status, httpVersion: nil,
                                                              headerFields: fields)!, cacheStoragePolicy: .notAllowed)
        client?.urlProtocol(self, didLoad: data)
        client?.urlProtocolDidFinishLoading(self)
    }
    override func stopLoading() {}
}

/// A key pair made for the tests, and a trust that holds it with the app's own shop domains (and .invalid's for Amazon,
/// where a test reads fixtures under a made-up address): served answers signed as the server signs them, without
/// Peek's key.
enum ShopTestSigning {
    static let key = P256.Signing.PrivateKey()
    static let trust: ShopTrust = {
        var hosts = ShopTrust.bundled.hosts
        hosts["amazon", default: []].append("invalid")
        return ShopTrust(keys: [key.publicKey], hosts: hosts)
    }()

    /// `rules` (a shop's rules, JSON) as the server serves them: with `signed`, the rules signed with `key`, beside
    /// `unsigned` (by default the same rules). `signedRules` serves other rules under that signature, and `signature`
    /// another signature.
    static func shop(_ rules: String, unsigned: String? = nil, signedRules: String? = nil, key: P256.Signing.PrivateKey = key,
                     signature: String? = nil) -> String {
        let signed = signature ?? (try! key.signature(for: Data(rules.utf8))).derRepresentation.base64EncodedString()
        let object = try! JSONSerialization.data(withJSONObject: ["rules": signedRules ?? rules, "signature": signed])
        let fields = (unsigned ?? rules).trimmingCharacters(in: .whitespacesAndNewlines).dropFirst()
        return #"{"signed":\#(String(data: object, encoding: .utf8)!),\#(fields)"#
    }

    /// An answer serving `shops`.
    static func body(_ shops: String...) -> Data { Data(#"{"schema":1,"shops":[\#(shops.joined(separator: ","))]}"#.utf8) }

    /// `rules` as the app reads them, served signed.
    static func rules(_ rules: String) -> ShopImportRules {
        try! ShopImportResponseReader.decode(body(shop(rules)), trust: trust).shops[0]
    }
}

extension XCTestCase {
    /// How long a test may wait for a page in WebKit, once WebKit has started.
    var webKitTimeout: Duration { .seconds(90) }

    /// Starts WebKit on `page` before a test times anything on it: a busy CI runner can take over three minutes to
    /// launch a web process, more than a test waits for a page and than CI gives a test.
    @MainActor
    func startWebKit(on page: any ShopWebPage) async {
        executionTimeAllowance = 420
        let started = await page.evaluate("'started'")
        XCTAssertEqual(started, "started")
    }
}
