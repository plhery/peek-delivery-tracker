import XCTest
@testable import PeekDeliveryTracker

/// Orders without a tracking number: when Add keeps one, its button, what an order's page adds at once, the cards'
/// colours, what a change sends, and the store's reads, keeps,
/// changes, removals and the number that turns an order into a parcel, as the web's tests
/// (src/components/orders/Orders.test.tsx, src/server/parcelOrdersRoute.test.ts) have them.
@MainActor
final class ParcelOrderTests: XCTestCase {
    private var suite = ""
    private var defaults: UserDefaults!
    private var english: Localizer!
    private var originalLanguage: AppLanguage = .en

    override func setUp() async throws {
        suite = "parcel-order-tests-\(UUID().uuidString)"
        defaults = UserDefaults(suiteName: suite)
        english = Localizer(defaults: defaults, systemUses24HourTime: { true })
        originalLanguage = english.language
        english.language = .en
    }

    override func tearDown() async throws {
        english.language = originalLanguage
        defaults.removePersistentDomain(forName: suite)
        ParcelOrderTestURLProtocol.handler = nil
    }

    private static let first = UUID(uuidString: "3B8E1F20-5C4D-4A7B-9E16-0D2C7F9A1B34")!
    private static let second = UUID(uuidString: "C61A9D47-2E0B-4F85-A3D9-7B5E14C8F026")!

    private static func json(_ id: UUID, label: String, note: String? = nil) -> String {
        let note = note.map { "\"\($0)\"" } ?? "null"
        return #"{"id":"\#(id.uuidString.lowercased())","label":"\#(label)","note":\#(note),"created_at":"2026-12-01T09:00:00.000Z"}"#
    }

    private static func order(_ id: UUID, label: String, note: String? = nil) -> ParcelOrder {
        ParcelOrder(id: id, label: label, note: note, createdAt: "2026-12-01T09:00:00.000Z")
    }

    // MARK: - Add and the card

    func testAddKeepsAnOrderOnlyForAnAccountWithNoNumberTyped() {
        XCTAssertTrue(ParcelOrders.keepsOrder(keepsOrders: true, addingNumberTo: nil, input: ""))
        XCTAssertTrue(ParcelOrders.keepsOrder(keepsOrders: true, addingNumberTo: nil, input: "  \n"))
        XCTAssertFalse(ParcelOrders.keepsOrder(keepsOrders: true, addingNumberTo: nil, input: "TESTPARCEL123789"))
        // Where no order is kept (the demo, or a guest's iPhone with no room left), Add asks for a number as before.
        XCTAssertFalse(ParcelOrders.keepsOrder(keepsOrders: false, addingNumberTo: nil, input: ""))
        // Adding an order's number asks for the number.
        XCTAssertFalse(ParcelOrders.keepsOrder(keepsOrders: true, addingNumberTo: Self.order(Self.first, label: "Desk lamp"), input: ""))
    }

    /// Where a name alone keeps an order, the number is optional too, and Add is off only while both fields are empty.
    /// Everywhere else, Add waits for a number it can save, as before.
    func testAddsButtonWaitsForANameOrANumberWhereANameAloneKeepsAnOrder() {
        let order = Self.order(Self.first, label: "Desk lamp")
        XCTAssertTrue(ParcelOrders.numberOptional(keepsOrders: true, addingNumberTo: nil))
        XCTAssertFalse(ParcelOrders.numberOptional(keepsOrders: false, addingNumberTo: nil), "The demo, or no room left")
        XCTAssertFalse(ParcelOrders.numberOptional(keepsOrders: true, addingNumberTo: order), "Adding an order's number")

        func canAdd(keeps: Bool = true, adding: ParcelOrder? = nil, label: String, input: String, canSave: Bool) -> Bool {
            ParcelOrders.canAdd(keepsOrders: keeps, addingNumberTo: adding, label: label, input: input, canSave: canSave)
        }
        XCTAssertFalse(canAdd(label: "", input: "", canSave: false), "Both fields empty")
        XCTAssertFalse(canAdd(label: "  ", input: " \n", canSave: false), "Only spaces")
        XCTAssertTrue(canAdd(label: "Desk lamp", input: "", canSave: false), "A name alone keeps an order")
        XCTAssertTrue(canAdd(label: "", input: "1Z999AA10123456784", canSave: true), "A number Add can save")
        XCTAssertFalse(canAdd(label: "Desk lamp", input: "204617", canSave: false), "A number typed must be one Add can save")
        // Where no order is kept, and for an order's number: the number is required.
        XCTAssertFalse(canAdd(keeps: false, label: "Desk lamp", input: "", canSave: false))
        XCTAssertFalse(canAdd(adding: order, label: "Desk lamp", input: "", canSave: false))
        XCTAssertTrue(canAdd(adding: order, label: "Desk lamp", input: "1Z999AA10123456784", canSave: true))
    }

    /// An order's page adds a number at once when Add would save it as it stands; anything more opens Add with the text.
    func testAnOrdersPageAddsANumberAtOnceOnlyWhenAddWouldSaveItAsItStands() {
        let ups = OrderNumberEntry.direct(trackingNumber: "1Z999AA10123456784", carrier: .ups, trackingURL: nil)
        XCTAssertEqual(OrderNumberEntry.reading("1Z999AA10123456784", demo: false), ups)
        XCTAssertEqual(OrderNumberEntry.reading("  1Z999AA10123456784 \n", demo: false), ups)
        for text in [
            "", "   ",
            // Two numbers to choose between.
            "1Z999AA10123456784 and 1ZDEMO202600000001",
            // A pickup code, and a placeholder.
            "204617", "1234567890",
            // Amazon's numbers need the account's own page.
            "TBA999999999980", "FR0000000001",
            // A carrier asking for the delivery postcode.
            "3SABCD1234567",
            // A shop's link names no number.
            "https://shop.example/orders/track",
        ] {
            XCTAssertEqual(OrderNumberEntry.reading(text, demo: false), .sheet, text)
        }
        // The demo looks nothing up, and takes a placeholder as it is.
        XCTAssertNotEqual(OrderNumberEntry.reading("1234567890", demo: true), .sheet)
    }

    /// An order's card takes the neutral colours of a parcel no carrier is known for, a shop wait's its platform's, and
    /// a platform the brand doesn't know is drawn neutral with the plain truck.
    func testAnOrdersCardIsNeutralAndAShopWaitsTakesItsPlatformsColours() {
        let order = CarrierVisualIdentity.order(localizer: english)
        XCTAssertEqual(order.name, "Order")
        XCTAssertEqual(order.decal, "default")
        let neutral = CarrierVisualIdentity(neutral: "Order")
        XCTAssertEqual(order.colors, neutral.colors)
        XCTAssertEqual(neutral.colors.count, CarrierBrandAssets.shared.derivation.count)

        let wait = ShopWait.demo()
        let platform = CarrierVisualIdentity.of(wait)
        XCTAssertEqual(platform.name, "parcelLab")
        XCTAssertEqual(platform.decal, "parcellab")
        XCTAssertEqual(platform.family, "parcellab")
        XCTAssertNotEqual(platform.colors, neutral.colors)
        XCTAssertEqual(CarrierBrandAssets.shared.platforms["parcellab"]?.color.lowercased(), "#000c41")

        let unknown = CarrierVisualIdentity(platform: "shop-platform-to-come", name: "Somewhere")
        XCTAssertEqual(unknown.name, "Somewhere")
        XCTAssertEqual(unknown.decal, "default")
        XCTAssertEqual(unknown.colors, neutral.colors)
    }

    func testAnEditSavesATrimmedNameAndSendsABlankNoteAsNull() throws {
        var edit = ParcelOrderEdit(Self.order(Self.first, label: "Desk lamp"))
        XCTAssertEqual(edit.note, "")
        XCTAssertTrue(edit.canSave)
        edit.label = "  "
        XCTAssertFalse(edit.canSave, "An order keeps a name")
        edit.label = "  Desk lamp from Nordic  "
        edit.note = " \n "
        XCTAssertEqual(edit.change.label, "Desk lamp from Nordic")
        XCTAssertNil(edit.change.note)
        edit.note = "Ordered on Monday\nBlue"
        XCTAssertEqual(edit.change.note, "Ordered on Monday\nBlue")
        edit.label = String(repeating: "a", count: 90)
        edit.note = String(repeating: "b", count: 1100)
        edit.limit()
        XCTAssertEqual([edit.label.count, edit.note.count], [ParcelOrders.labelLimit, ParcelOrders.noteLimit])
        XCTAssertEqual(ParcelOrderEdit(Self.order(Self.first, label: "Desk lamp", note: "Blue")).note, "Blue")

        // The generated request leaves a nil note out; the change deletes it.
        let deleted = try JSONEncoder.deliveryTracker.encode(ParcelOrderChange(label: "Desk lamp", note: nil))
        XCTAssertEqual(String(decoding: deleted, as: UTF8.self), #"{"label":"Desk lamp","note":null}"#)
        let kept = try JSONEncoder.deliveryTracker.encode(ParcelOrderChange(label: "Desk lamp", note: "Blue"))
        XCTAssertEqual(String(decoding: kept, as: UTF8.self), #"{"label":"Desk lamp","note":"Blue"}"#)
    }

    func testAnOrdersNumberIsSignedAsAddsAreAndEachChangeIsCounted() throws {
        let id = Self.first.uuidString.lowercased()
        XCTAssertTrue(DeliveryAPIClient.signsWithAppAttest("/api/orders/\(id)/number", method: "POST"))
        XCTAssertFalse(DeliveryAPIClient.signsWithAppAttest("/api/orders/\(id)/number", method: "GET"))
        XCTAssertFalse(DeliveryAPIClient.signsWithAppAttest("/api/orders/not-an-order/number", method: "POST"))
        XCTAssertFalse(DeliveryAPIClient.signsWithAppAttest("/api/orders", method: "POST"))
        XCTAssertFalse(DeliveryAPIClient.signsWithAppAttest("/api/orders/\(id)", method: "PATCH"))

        let catalog = try XCTUnwrap(AnalyticsCatalog.bundled)
        XCTAssertNil(catalog.event(path: "/api/orders", method: "GET", body: nil))
        XCTAssertEqual(catalog.event(path: "/api/orders", method: "POST", body: nil), "order-add")
        XCTAssertEqual(catalog.event(path: "/api/orders/\(id)/number", method: "POST", body: nil), "order-number")
        XCTAssertEqual(catalog.event(path: "/api/orders/\(id)", method: "PATCH", body: nil), "order-edit")
        XCTAssertEqual(catalog.event(path: "/api/orders/\(id)", method: "DELETE", body: nil), "order-remove")
        XCTAssertTrue(Set(catalog.actions).isSuperset(of: ["order-add", "order-number", "order-edit", "order-remove"]))
    }

    func testAnOrdersPageAndAShopWaitsCountAsScreensOfTheirOwnAndAWaitIsCountedAsItStops() throws {
        XCTAssertEqual(PendingPage.screen("parcel", opened: .order), "order")
        XCTAssertEqual(PendingPage.screen("parcel", opened: .shopWait), "shop-wait")
        XCTAssertEqual(PendingPage.screen("parcel", opened: nil), "parcel")
        XCTAssertEqual(PendingPage.screen("deliveries", opened: .order), "deliveries")

        let catalog = try XCTUnwrap(AnalyticsCatalog.bundled)
        XCTAssertTrue(Set(catalog.screens).isSuperset(of: ["order", "shop-wait"]))
        let id = Self.first.uuidString.lowercased()
        // Stopping a wait names no link; the request that starts one holds it, and is never counted (ShopLinkTests).
        XCTAssertNil(catalog.event(path: "/api/shop-waits", method: "GET", body: nil))
        XCTAssertNil(catalog.event(path: "/api/shop-waits", method: "POST", body: nil))
        XCTAssertEqual(catalog.event(path: "/api/shop-waits/\(id)", method: "DELETE", body: nil), "shop-wait-stop")
        XCTAssertTrue(catalog.actions.contains("shop-wait-stop"))
    }

    // MARK: - The store

    func testTheStoreReadsKeepsChangesRemovesAndTurnsAnOrderIntoAParcel() async throws {
        let transport = ParcelOrderTestURLProtocol.transport()
        defer { transport.invalidateAndCancel() }
        let configuration = ParcelOrderTestURLProtocol.configuration
        let user = AuthUser(id: UUID(), email: "test@example.test", isAnonymous: false)
        let signedIn = try JSONEncoder.deliveryTracker.encode(AuthSession(
            accessToken: "access", tokenType: "bearer", expiresIn: 3600,
            expiresAt: Int(Date().timeIntervalSince1970) + 3600, refreshToken: "refresh", user: user
        ))
        let parcel = Parcel(id: UUID(), trackingNumber: "TESTPARCEL123789", label: "Desk lamp from Nordic", carrier: .dhl,
                            createdAt: "2026-12-05T10:00:00Z", syncStatus: .ok, dpdPostcode: nil, notificationsMuted: false)
        let added = try JSONEncoder.deliveryTracker.encode(CreatePackageResponse(package: parcel, jobIDs: []))
        let first = Self.first.uuidString.lowercased(), second = Self.second.uuidString.lowercased()
        nonisolated(unsafe) var listed = [Self.json(Self.first, label: "Desk lamp", note: "Nordic store")]
        nonisolated(unsafe) var removal = 404
        nonisolated(unsafe) var requests: [(method: String, path: String, body: [String: Any]?)] = []
        ParcelOrderTestURLProtocol.handler = { request in
            let path = request.url?.path ?? ""
            if path == "/auth/v1/verify" { return (200, signedIn) }
            let method = request.httpMethod ?? "GET"
            let body = ParcelOrderTestURLProtocol.body(of: request)
                .flatMap { try? JSONSerialization.jsonObject(with: $0) as? [String: Any] }
            if path.hasPrefix("/api/orders") { requests.append((method, path, body)) }
            switch (method, path) {
            case ("GET", "/api/orders"): return (200, Data(#"{"orders":[\#(listed.joined(separator: ","))]}"#.utf8))
            case ("POST", "/api/orders"): return (201, Data(Self.json(Self.second, label: "Rain jacket").utf8))
            case ("PATCH", "/api/orders/\(first)"): return (200, Data(Self.json(Self.first, label: "Desk lamp from Nordic").utf8))
            case ("DELETE", _) where path.hasPrefix("/api/orders/"):
                return (removal, Data(removal == 404 ? #"{"error":"Order not found"}"#.utf8 : #"{"error":"Unavailable"}"#.utf8))
            case ("POST", "/api/orders/\(first)/number"): return (201, added)
            case ("GET", "/api/packages"): return (200, Data(#"{"packages":[]}"#.utf8))
            case ("GET", "/api/shop-waits"): return (200, Data(#"{"shop_waits":[]}"#.utf8))
            default: return (404, Data(#"{"error":"Not found"}"#.utf8))
            }
        }
        let session = SessionStore(configuration: configuration, defaults: defaults, persistence: ShopWaitTestSessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        let store = ParcelStore(configuration: configuration, session: session, localizer: english, transport: transport,
                                device: DeviceParcels(client: .api(configuration: configuration, transport: transport), storage: ShopWaitTestStorage()),
                                deviceNotifications: DeviceNotificationAccess(status: { .denied }, request: {}, register: {}, token: { nil }))
        store.setDeliveryLiveActivitiesEnabled(false)

        // Signed out, there are none to ask for or keep.
        XCTAssertFalse(store.keepsOrders)
        await store.loadOrders()
        do { try await store.keepOrder(label: "Rain jacket"); XCTFail("Nobody is signed in or a guest yet") } catch {}
        XCTAssertTrue(requests.isEmpty)

        try await session.verifyCode(email: "test@example.test", code: "123456")
        XCTAssertTrue(store.keepsOrders)
        await store.loadOrders()
        XCTAssertEqual(store.orders, [Self.order(Self.first, label: "Desk lamp", note: "Nordic store")])
        XCTAssertEqual(requests.last?.method, "GET")

        // Kept from Add: on the list at once, after the others, named as typed.
        try await store.keepOrder(label: "  Rain jacket ")
        XCTAssertEqual(requests.last?.method, "POST")
        XCTAssertEqual(requests.last?.path, "/api/orders")
        XCTAssertEqual(requests.last?.body as? [String: String], ["label": "Rain jacket"])
        XCTAssertEqual(store.orders.map(\.id), [Self.first, Self.second])

        // Edited on its card: a deleted note goes as null.
        try await store.changeOrder(Self.first, label: "Desk lamp from Nordic", note: nil)
        XCTAssertEqual(requests.last?.method, "PATCH")
        XCTAssertEqual(requests.last?.path, "/api/orders/\(first)")
        XCTAssertEqual(requests.last?.body?["label"] as? String, "Desk lamp from Nordic")
        XCTAssertTrue(requests.last?.body?["note"] is NSNull)
        XCTAssertEqual(store.orders.first, Self.order(Self.first, label: "Desk lamp from Nordic"))
        XCTAssertEqual(store.orders.map(\.id), [Self.first, Self.second], "In its place")

        // Already gone on the service (404): removed all the same.
        await store.removeOrder(Self.second)
        XCTAssertEqual(requests.last?.method, "DELETE")
        XCTAssertEqual(requests.last?.path, "/api/orders/\(second)")
        XCTAssertEqual(store.orders.map(\.id), [Self.first])

        // The service can't be told: the orders are read again, and it is back.
        removal = 503
        listed = [Self.json(Self.first, label: "Desk lamp from Nordic")]
        var before = requests.count
        await store.removeOrder(Self.first)
        XCTAssertEqual(requests.dropFirst(before).map(\.method), ["DELETE", "GET"])
        XCTAssertEqual(store.orders.map(\.id), [Self.first])

        // Its number turns it into a parcel: added as Add adds one, the order goes, and the orders are read again.
        listed = []
        before = requests.count
        let parcelAdded = try await store.add(trackingNumber: "TESTPARCEL123789", label: "Desk lamp from Nordic", carrier: .dhl,
                                              trackingURL: nil, dpdPostcode: nil, orderID: Self.first)
        XCTAssertEqual(parcelAdded.id, parcel.id)
        XCTAssertEqual(requests.dropFirst(before).first?.method, "POST")
        XCTAssertEqual(requests.dropFirst(before).first?.path, "/api/orders/\(first)/number")
        XCTAssertEqual(store.orders, [])
        XCTAssertTrue(store.parcels.contains { $0.id == parcel.id })
        for _ in 0..<100 where requests.count == before + 1 { try await Task.sleep(for: .milliseconds(20)) }
        XCTAssertEqual(requests.dropFirst(before).map(\.method), ["POST", "GET"])
        XCTAssertFalse(requests.contains { $0.method == "POST" && $0.path == "/api/packages" })

        // A read that fails keeps those shown.
        listed = [Self.json(Self.second, label: "Rain jacket")]
        await store.loadOrders()
        ParcelOrderTestURLProtocol.handler = { _ in (500, Data()) }
        await store.loadOrders()
        XCTAssertEqual(store.orders.map(\.id), [Self.second])

        // Signing out forgets them.
        session.forceSignOut()
        XCTAssertEqual(store.orders, [])
        XCTAssertFalse(store.keepsOrders)
    }
}

final class ParcelOrderTestURLProtocol: URLProtocol {
    nonisolated(unsafe) static var handler: ((URLRequest) -> (Int, Data))?

    @MainActor static var configuration: AppConfiguration {
        AppConfiguration(mode: .api, apiBaseURL: URL(string: "https://parcel-orders.test")!, supabaseURL: URL(string: "https://parcel-orders.test")!,
                         supabasePublishableKey: "public", googleAuthEnabled: false, appleAuthEnabled: false, emailOTPEnabled: true,
                         appGroupIdentifier: "parcel-orders.test")
    }

    static func transport() -> URLSession {
        let configuration = URLSessionConfiguration.ephemeral
        configuration.protocolClasses = [ParcelOrderTestURLProtocol.self]
        return URLSession(configuration: configuration)
    }

    /// A request's body, which reaches a protocol as a stream.
    static func body(of request: URLRequest) -> Data? {
        if let body = request.httpBody { return body }
        guard let stream = request.httpBodyStream else { return nil }
        stream.open()
        defer { stream.close() }
        var data = Data()
        var buffer = [UInt8](repeating: 0, count: 4096)
        while stream.hasBytesAvailable {
            let read = stream.read(&buffer, maxLength: buffer.count)
            if read <= 0 { break }
            data.append(buffer, count: read)
        }
        return data
    }

    override class func canInit(with request: URLRequest) -> Bool { request.url?.host == "parcel-orders.test" }
    override class func canonicalRequest(for request: URLRequest) -> URLRequest { request }
    override func startLoading() {
        let (status, data) = Self.handler?(request) ?? (500, Data())
        client?.urlProtocol(self, didReceive: HTTPURLResponse(url: request.url!, statusCode: status, httpVersion: nil,
                                                              headerFields: ["Content-Type": "application/json"])!, cacheStoragePolicy: .notAllowed)
        client?.urlProtocol(self, didLoad: data)
        client?.urlProtocolDidFinishLoading(self)
    }
    override func stopLoading() {}
}
