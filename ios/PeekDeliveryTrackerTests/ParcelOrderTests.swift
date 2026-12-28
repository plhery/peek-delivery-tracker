import SwiftUI
import UIKit
import XCTest
@testable import PeekDeliveryTracker

/// Orders without a tracking number: when Add keeps one, its button, what an order's page adds at once, the cards'
/// colours, what a change sends, the archive, the menus and the swipe, and the store's reads, keeps,
/// changes, archives, restores, removals and the number that turns an order into a parcel, as the web's tests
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

    private static func json(_ id: UUID, label: String, note: String? = nil, archivedAt: String? = nil) -> String {
        let note = note.map { "\"\($0)\"" } ?? "null"
        let archived = archivedAt.map { #","archived_at":"\#($0)""# } ?? ""
        return #"{"id":"\#(id.uuidString.lowercased())","label":"\#(label)","note":\#(note),"created_at":"2026-12-01T09:00:00.000Z"\#(archived)}"#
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
        // A carrier whose link carries the delivery address: a link with all of it is saved, one without opens Add.
        let catalog = CarrierCatalog(cacheURL: nil)
        let link = "https://www.trans-o-flex.com/sendungsverfolgung/tracking?ref=9000000001&type=ref&zip=10115"
        XCTAssertEqual(OrderNumberEntry.reading("\(link)&streetno=12a", demo: false, catalog: catalog),
                       .direct(trackingNumber: "9000000001", carrier: .transOFlex, trackingURL: "\(link)&streetno=12a"))
        XCTAssertEqual(OrderNumberEntry.reading(link, demo: false, catalog: catalog), .sheet)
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

    private static func shopOrder(_ shop: FromShop?, stage: OrderStage? = nil, orderedOn: String? = nil,
                                  id: UUID = UUID()) -> ParcelOrder {
        ParcelOrder(id: id, label: "Desk lamp", createdAt: "2026-12-01T09:00:00.000Z", fromShop: shop, orderedOn: orderedOn,
                    stage: stage)
    }

    private static let amazon = FromShop(id: .amazon, name: "Amazon")

    /// One of the app's Swift files, read as written.
    private static func appSource(_ name: String) -> URL {
        URL(fileURLWithPath: #filePath).deletingLastPathComponent().deletingLastPathComponent()
            .appending(path: "PeekDeliveryTracker").appending(path: name + ".swift")
    }

    /// An order from a shop wears the shop's colours and truck, as the web's `shopPlatformBrand` draws it: Amazon's
    /// exactly as an Amazon Logistics parcel (its palette sets the navy truck over the derived one), Temu in its own
    /// orange, and a shop Peek doesn't know neutral, under its own name.
    func testAShopsOrderWearsItsShopsColoursAndAmazonsIsAmazonLogistics() {
        let neutral = CarrierVisualIdentity(neutral: "Order")
        let amazon = CarrierVisualIdentity.of(Self.shopOrder(Self.amazon), localizer: english)
        let logistics = CarrierVisualIdentity.of(.amazonLogistics, language: .en)
        XCTAssertEqual(amazon.name, "Amazon")
        XCTAssertEqual(amazon.colors, logistics.colors)
        XCTAssertEqual(amazon.decal, logistics.decal)
        let properties = CarrierBrandAssets.shared.derivation.map(\.property)
        XCTAssertEqual(properties.firstIndex(of: "truck").map { amazon.colors[$0] }, "#232f3e")
        XCTAssertEqual(properties.firstIndex(of: "edge").map { amazon.colors[$0] }, "#131a22")
        // Without its palette, the truck would be derived from Amazon's orange.
        let derivedTruck = CarrierBrandAssets.shared.derivation.first { $0.property == "truck" }
            .map { CarrierVisualIdentity.derived("#ff9900", $0) }
        XCTAssertNotEqual(derivedTruck, "#232f3e")

        let temu = CarrierVisualIdentity.of(Self.shopOrder(FromShop(id: .temu, name: "Temu")), localizer: english)
        XCTAssertEqual(temu.name, "Temu")
        XCTAssertEqual(temu.decal, "temu")
        XCTAssertNotEqual(temu.colors, neutral.colors)
        XCTAssertEqual(CarrierBrandAssets.shared.platforms["temu"]?.color, "#fb7701")

        let other = CarrierVisualIdentity.of(Self.shopOrder(FromShop(id: nil, name: "Nordic Lamps")), localizer: english)
        XCTAssertEqual(other.name, "Nordic Lamps")
        XCTAssertEqual(other.colors, neutral.colors)
        let shein = CarrierVisualIdentity.of(Self.shopOrder(FromShop(id: .shein, name: "Shein")), localizer: english)
        XCTAssertEqual(shein.decal, "shein")
        XCTAssertNotEqual(shein.colors, neutral.colors)
        let ebay = CarrierVisualIdentity.of(Self.shopOrder(FromShop(id: .ebay, name: "eBay")), localizer: english)
        XCTAssertEqual(ebay.decal, "ebay")
        XCTAssertEqual(properties.firstIndex(of: "truck").map { ebay.colors[$0] }, "#ffffff")
        let vinted = CarrierVisualIdentity.of(Self.shopOrder(FromShop(id: .vinted, name: "Vinted")), localizer: english)
        XCTAssertEqual(vinted.colors, neutral.colors, "A shop Peek knows without colours of its own")

        let plain = CarrierVisualIdentity.of(Self.shopOrder(nil), localizer: english)
        XCTAssertEqual(plain.name, "Order")
        XCTAssertEqual(plain.colors, neutral.colors)
    }

    func testAnOrdersStatusSaysItsStageElseWhatItWaitsFor() {
        func status(_ shop: FromShop?, _ stage: OrderStage?) -> String {
            Self.shopOrder(shop, stage: stage).status(localizer: english)
        }
        XCTAssertEqual(status(nil, nil), "Waiting for a tracking number")
        XCTAssertEqual(status(Self.amazon, nil), "Waiting for Amazon to ship")
        XCTAssertEqual(status(Self.amazon, .ordered), "Waiting for Amazon to ship")
        XCTAssertEqual(status(nil, .ordered), "Waiting for a tracking number")
        XCTAssertEqual(status(Self.amazon, .preparing), "Being prepared")
        XCTAssertEqual(status(Self.amazon, .shipped), "Shipped, no tracking number yet")
        XCTAssertEqual(status(Self.amazon, .outForDelivery), "Out for delivery")
        XCTAssertEqual(status(nil, .delivered), "Delivered")
        XCTAssertEqual(status(Self.amazon, .cancelled), "Cancelled")

        // Its page's track: a parcel's stage once the shop has sent it.
        XCTAssertNil(Self.shopOrder(Self.amazon, stage: .preparing).trackStage)
        XCTAssertNil(Self.shopOrder(Self.amazon).trackStage)
        XCTAssertEqual(Self.shopOrder(Self.amazon, stage: .shipped).trackStage, .inTransit)
        XCTAssertEqual(Self.shopOrder(Self.amazon, stage: .outForDelivery).trackStage, .outForDelivery)
        XCTAssertEqual(Self.shopOrder(Self.amazon, stage: .delivered).trackStage, .delivered)
        XCTAssertNil(Self.shopOrder(Self.amazon, stage: .cancelled).trackStage)
    }

    func testTheDayAnOrderWasPlacedIsACalendarDay() throws {
        let now = try XCTUnwrap(DateParser.date("2026-12-13T12:00:00Z"))
        let day = try XCTUnwrap(Self.shopOrder(Self.amazon, orderedOn: "2026-12-08").orderedDay(localizer: english, now: now))
        let monday = try XCTUnwrap(DateParser.deliveryDate("2026-12-08"))
        XCTAssertEqual(day, english.shortDate(monday, now: now))
        XCTAssertTrue(day.contains("8"), day)
        XCTAssertTrue(english.text("order.ordered", ["date": day]).hasPrefix("ordered "))
        XCTAssertNil(Self.shopOrder(Self.amazon).orderedDay(localizer: english))
        XCTAssertNil(Self.shopOrder(Self.amazon, orderedOn: "not a day").orderedDay(localizer: english))
    }

    func testDeliveredAndCancelledOrdersComeLast() {
        let ids = (0..<5).map { _ in UUID() }
        let orders = [
            Self.shopOrder(Self.amazon, stage: .delivered, id: ids[0]),
            Self.shopOrder(nil, id: ids[1]),
            Self.shopOrder(Self.amazon, stage: .cancelled, id: ids[2]),
            Self.shopOrder(Self.amazon, stage: .shipped, id: ids[3]),
            Self.shopOrder(Self.amazon, stage: .outForDelivery, id: ids[4]),
        ]
        XCTAssertEqual(ParcelOrders.sorted(orders).map(\.id), [ids[1], ids[3], ids[4], ids[0], ids[2]])
        XCTAssertEqual(ParcelOrders.sorted([]), [])
    }

    /// An archived order is off the list and in the archive, the last archived first; a search keeps those whose name or
    /// note matches, a status shows them only under All and Archived, and a carrier never, as orders have none.
    func testArchivedOrdersLeaveTheListForTheArchiveAndAnswerItsSearchAndFilters() {
        let open = Self.order(Self.first, label: "Desk lamp")
        var older = Self.order(Self.second, label: "Rain jacket", note: "Size M")
        older.archivedAt = "2026-12-09T08:00:00.000Z"
        var newer = Self.order(UUID(), label: "Tent")
        newer.archivedAt = "2026-12-11T08:00:00.000Z"
        let orders = [open, older, newer]
        XCTAssertFalse(open.isArchived)
        XCTAssertTrue(older.isArchived)
        XCTAssertEqual(ParcelOrders.sorted(orders), [open])
        XCTAssertEqual(ParcelOrders.archived(orders), [newer, older])
        XCTAssertEqual(ParcelOrders.archived(orders, query: "jacket"), [older])
        XCTAssertEqual(ParcelOrders.archived(orders, query: "size m"), [older], "Its note too")
        XCTAssertEqual(ParcelOrders.archived(orders, query: "lamp"), [])
        XCTAssertEqual(ParcelOrders.archived(orders, status: .archived), [newer, older])
        XCTAssertEqual(ParcelOrders.archived(orders, status: .active), [])
        XCTAssertEqual(ParcelOrders.archived(orders, carrier: .dhl), [])
    }

    /// A search and the filters leave the orders as they leave the parcels: by name, note, shop and the shop's number, by
    /// how far each has gone, and none under a carrier, an expected day or what needs attention.
    func testOrdersAnswerTheListsSearchAndFilters() {
        let ids = (0..<5).map { _ in UUID() }
        var lamp = Self.order(ids[0], label: "Desk lamp", note: "For the study")
        lamp.shopOrder = "402-0000000-0000001"
        var shoes = Self.shopOrder(Self.amazon, stage: .shipped, id: ids[1])
        shoes.label = "Running shoes"
        var arrived = Self.shopOrder(nil, stage: .delivered, id: ids[2])
        arrived.label = "Tent"
        var cancelled = Self.shopOrder(nil, stage: .cancelled, id: ids[3])
        cancelled.label = "Kettle"
        var archived = Self.order(ids[4], label: "Lamp shade")
        archived.archivedAt = "2026-12-11T08:00:00.000Z"
        let orders = [arrived, lamp, cancelled, shoes, archived]
        func listed(_ query: String = "", _ status: ParcelStatusFilter = .all, _ carrier: CarrierID? = nil) -> [UUID] {
            ParcelOrders.sorted(orders, query: query, status: status, carrier: carrier).map(\.id)
                + ParcelOrders.archived(orders, query: query, status: status, carrier: carrier).map(\.id)
        }
        XCTAssertEqual(listed(), [ids[0], ids[1], ids[2], ids[3], ids[4]])
        XCTAssertEqual(listed(" LAMP "), [ids[0], ids[4]])
        XCTAssertEqual(listed("study"), [ids[0]])
        XCTAssertEqual(listed("amazon"), [ids[1]])
        XCTAssertEqual(listed("402 0000000 0000001"), [ids[0]], "The shop's number, however it is spaced")
        XCTAssertEqual(listed("0000001"), [ids[0]])
        XCTAssertEqual(listed("-"), [], "Not a number")
        XCTAssertEqual(listed("zzz"), [])
        XCTAssertEqual(listed("", .active), [ids[0], ids[1]])
        XCTAssertEqual(listed("", .delivered), [ids[2]])
        XCTAssertEqual(listed("", .archived), [ids[4]])
        XCTAssertEqual(listed("", .attention), [])
        XCTAssertEqual(listed("", .today), [])
        XCTAssertEqual(listed("lamp", .active), [ids[0]])
        XCTAssertEqual(listed("", .all, .dhl), [])
    }

    /// An order's card and page offer what a parcel's do: archive, or restore once archived, and delete for good, with
    /// a parcel's keys and the words of a parcel's delete.
    func testAnOrdersMenusArchiveOrRestoreAndDeleteAsAParcelsDo() {
        var order = Self.order(Self.first, label: "Desk lamp")
        XCTAssertEqual(OrderMenuItem.menu(for: order, onCard: true), [[.open], [.archive], [.delete]])
        XCTAssertEqual(OrderMenuItem.menu(for: order, onCard: false), [[.rename, .note(edit: false)], [.archive], [.delete]])
        order.note = "Nordic store"
        order.archivedAt = "2026-12-11T08:00:00.000Z"
        XCTAssertEqual(OrderMenuItem.menu(for: order, onCard: true), [[.open], [.restore], [.delete]])
        XCTAssertEqual(OrderMenuItem.menu(for: order, onCard: false), [[.rename, .note(edit: true)], [.restore], [.delete]])

        XCTAssertEqual(OrderMenuItem.archive.shortcut, ParcelMenuItem.archive.shortcut)
        XCTAssertEqual(OrderMenuItem.restore.shortcut, ParcelMenuItem.restore.shortcut)
        XCTAssertEqual(OrderMenuItem.delete.shortcut, ParcelMenuItem.delete.shortcut)
        XCTAssertNil(OrderMenuItem.open.shortcut)
        XCTAssertEqual(english.text(OrderMenuItem.delete.titleKey), english.text("detail.delete"))
        XCTAssertEqual(english.text(OrderMenuItem.archive.titleKey), "Archive order")
        XCTAssertEqual(english.text(OrderMenuItem.restore.titleKey), "Restore order")
        for item in [OrderMenuItem.open, .rename, .note(edit: false), .note(edit: true), .archive, .restore, .delete] {
            XCTAssertNotEqual(english.text(item.titleKey), item.titleKey, item.titleKey)
        }
        // The delete asks as a parcel's page does, in an order's words.
        for key in ["order.deleteQuestion", "order.deleteDescription", "order.archiveFailed", "order.restoreFailed", "order.deleteFailed"] {
            XCTAssertNotEqual(english.text(key), key, key)
        }
    }

    /// Swiping a card left archives it until this device chooses Delete; whatever else is kept reads as Archive.
    func testSwipingACardArchivesUnlessThisDeviceChoseDelete() throws {
        XCTAssertEqual(SwipeAction.kept(defaults), .archive)
        defaults.set("delete", forKey: SwipeAction.storageKey)
        XCTAssertEqual(SwipeAction.kept(defaults), .delete)
        defaults.set("shred", forKey: SwipeAction.storageKey)
        XCTAssertEqual(SwipeAction.kept(defaults), .archive)
        XCTAssertEqual(SwipeAction(stored: nil), .archive)

        XCTAssertEqual(english.text(SwipeAction.archive.titleKey), english.text("parcel.archive"))
        XCTAssertEqual(english.text(SwipeAction.delete.titleKey), english.text("parcel.delete"))
        XCTAssertEqual(SwipeAction.allCases.map(\.symbol), ["archivebox.fill", "trash.fill"])
        XCTAssertEqual(SwipeAction.allCases.map(\.swipeEvent), ["card-swipe-archive", "card-swipe-delete"])
        XCTAssertEqual(SwipeAction.allCases.map(\.settingEvent), ["swipe-action-archive", "swipe-action-delete"])
        let catalog = try XCTUnwrap(AnalyticsCatalog.bundled)
        let counted = ["swipe-action-shown"] + SwipeAction.allCases.flatMap { [$0.swipeEvent, $0.settingEvent] }
        XCTAssertTrue(Set(catalog.actions).isSuperset(of: counted))
        for key in ["settings.swipeAction", "settings.swipeArchive", "settings.swipeDelete"] {
            XCTAssertNotEqual(english.text(key), key, key)
        }
    }

    /// Delete's tray is the system's red, as every button that deletes is, its soft shade that red at 15%; Archive's keeps
    /// the warning orange, in light and in dark.
    func testDeletesTrayIsTheSystemsRedAndArchivesKeepsItsOrange() {
        func rgba(_ color: UIColor, _ traits: UITraitCollection) -> [CGFloat] {
            var red: CGFloat = 0, green: CGFloat = 0, blue: CGFloat = 0, alpha: CGFloat = 0
            color.resolvedColor(with: traits).getRed(&red, green: &green, blue: &blue, alpha: &alpha)
            return [red, green, blue, alpha]
        }
        func assertSame(_ shown: [CGFloat], _ expected: [CGFloat], _ message: String) {
            for (channel, (value, wanted)) in zip(shown, expected).enumerated() {
                XCTAssertEqual(value, wanted, accuracy: 0.002, "\(message), channel \(channel)")
            }
        }
        for (name, traits) in [("light", UITraitCollection(userInterfaceStyle: .light)), ("dark", UITraitCollection(userInterfaceStyle: .dark))] {
            let red = rgba(.systemRed, traits)
            assertSame(rgba(UIColor(SwipeAction.delete.tint), traits), red, "Delete, \(name)")
            assertSame(rgba(UIColor(SwipeAction.delete.softTint), traits), Array(red.prefix(3)) + [0.15], "Delete's shade, \(name)")
            assertSame(rgba(UIColor(SwipeAction.archive.tint), traits), rgba(UIColor(Brand.warning), traits), "Archive, \(name)")
            assertSame(rgba(UIColor(SwipeAction.archive.softTint), traits), rgba(UIColor(Brand.warningSoft), traits), "Archive's shade, \(name)")
        }
        XCTAssertNotEqual(rgba(.systemRed, UITraitCollection(userInterfaceStyle: .light)),
                          rgba(.systemRed, UITraitCollection(userInterfaceStyle: .dark)))
    }

    /// An account's archive and restore are counted by the service's routes; a guest's are counted here.
    func testArchivingAndRestoringAnOrderIsCounted() throws {
        let id = Self.first.uuidString.lowercased()
        let catalog = try XCTUnwrap(AnalyticsCatalog.bundled)
        XCTAssertEqual(catalog.event(path: "/api/orders/\(id)/archive", method: "POST", body: nil), "order-archive")
        XCTAssertEqual(catalog.event(path: "/api/orders/\(id)/restore", method: "POST", body: nil), "order-restore")
        XCTAssertNil(catalog.event(path: "/api/orders/\(id)/archive", method: "GET", body: nil))
        XCTAssertTrue(Set(catalog.actions).isSuperset(of: ["order-archive", "order-restore"]))
    }

    /// A guest's archived order moves into the account archived; an open one sends nothing more.
    func testAnArchivedOrderMovesIntoTheAccountArchived() throws {
        var order = Self.order(Self.first, label: "Desk lamp")
        var body = try XCTUnwrap(JSONSerialization.jsonObject(with: JSONEncoder.deliveryTracker.encode(ParcelOrderKeep(moving: order))) as? [String: Any])
        XCTAssertNil(body["archived"])
        XCTAssertEqual(body["from_device"] as? Bool, true)
        order.archivedAt = "2026-12-11T08:00:00.000Z"
        body = try XCTUnwrap(JSONSerialization.jsonObject(with: JSONEncoder.deliveryTracker.encode(ParcelOrderKeep(moving: order))) as? [String: Any])
        XCTAssertEqual(body["archived"] as? Bool, true)
        XCTAssertEqual(body["from_device"] as? Bool, true)
        XCTAssertNil(body["archived_at"])
    }

    /// Every parcel with a shop wears its pill, also when its name says the shop already; VoiceOver says "From Amazon".
    func testEveryParcelWithAShopWearsItsPill() {
        var parcel = Parcel(id: UUID(), trackingNumber: "TESTPARCEL123789", label: "Desk lamp", carrier: .dhl,
                            createdAt: "2026-12-01T09:00:00Z", syncStatus: .ok, notificationsMuted: false)
        XCTAssertNil(parcel.badgeShop, "No shop")
        parcel.fromShop = Self.amazon
        XCTAssertEqual(parcel.badgeShop, Self.amazon)
        parcel.label = "Amazon order"
        XCTAssertEqual(parcel.badgeShop, Self.amazon, "Its name says the shop: the pill shows all the same")
        parcel.fromShop = FromShop(id: nil, name: "Nordic Lamps")
        XCTAssertEqual(parcel.badgeShop?.name, "Nordic Lamps")
        parcel.fromShop = FromShop(id: nil, name: "  ")
        XCTAssertNil(parcel.badgeShop, "A blank shop has no pill")
        XCTAssertEqual(english.text("parcel.fromShop", ["shop": "Amazon"]), "From Amazon")
    }

    /// Each shop's cards and pills are counted shown once an order or a parcel while the app runs, and opened, by shop; a
    /// parcel's page on its own count. The old line's counts stay in the catalog for older versions, unsent.
    func testShopCardsAndPillsAreCountedOnceAndByShop() throws {
        ShopShown.reset()
        defer { ShopShown.reset() }
        XCTAssertEqual(ShopShown.reason(Self.amazon), "amazon")
        XCTAssertEqual(ShopShown.reason(FromShop(id: .vinted, name: "Vinted")), "vinted")
        XCTAssertEqual(ShopShown.reason(FromShop(id: nil, name: "Nordic Lamps")), "other")
        let id = UUID()
        XCTAssertTrue(ShopShown.take("shop-order-shown", id))
        XCTAssertFalse(ShopShown.take("shop-order-shown", id))
        XCTAssertTrue(ShopShown.take("shop-badge-shown", id), "Its own count")
        XCTAssertFalse(ShopShown.take("shop-badge-shown", id), "Once while the app runs")
        XCTAssertTrue(ShopShown.take("shop-badge-page-shown", id), "The page has its own")
        XCTAssertFalse(ShopShown.take("shop-badge-page-shown", id))
        XCTAssertTrue(ShopShown.take("shop-order-shown", UUID()))

        let catalog = try XCTUnwrap(AnalyticsCatalog.bundled)
        XCTAssertTrue(Set(catalog.actions).isSuperset(of: [
            "shop-order-shown", "shop-order-open", "shop-badge-shown", "shop-badge-open", "shop-badge-page-shown",
            "parcel-link-shop-shown", "parcel-link-shop-on", "shop-line-shown", "shop-line-open",
        ]))
        // The app counts the pill now, never the old line.
        let sources = try ["ParcelListView", "ParcelDetailView", "ParcelLinkSheet", "ParcelShareSheet", "ParcelOrders"].map { name in
            try String(contentsOf: Self.appSource(name), encoding: .utf8)
        }
        XCTAssertFalse(sources.contains { $0.contains("\"shop-line-shown\"") || $0.contains("\"shop-line-open\"") })
    }

    /// An account's parcel from a shop whose site Peek stopped reading says its updates stopped only while the phone's
    /// reads alone follow it, as the service's `shopFollow` is `phone`: not delivered, not archived, not an order the
    /// service follows from a link, nor a number a carrier follows.
    func testAShopParcelSaysItsUpdatesStoppedOnlyWhileThePhoneAloneFollowsIt() {
        func parcel(_ number: String = "TBA312345678901", carrier: CarrierID = .amazonLogistics,
                    paused: ShopPause? = .signedOut) -> Parcel {
            var parcel = Parcel(id: UUID(), trackingNumber: number, label: "Desk lamp", carrier: carrier,
                                createdAt: "2026-12-01T09:00:00Z", syncStatus: .unsupported, notificationsMuted: false)
            parcel.shop = ParcelShop(site: "amazon.fr", readAt: "2026-12-10T09:00:00Z", paused: paused)
            parcel.fromShop = Self.amazon
            return parcel
        }
        XCTAssertEqual(parcel().shopStopped, .signedOut)
        XCTAssertEqual(parcel(paused: .check).shopStopped, .check)
        XCTAssertEqual(parcel(paused: .disconnected).shopStopped, .disconnected)
        XCTAssertEqual(parcel("TBA312345678901", carrier: .dhl).shopStopped, .signedOut, "Amazon's own number, whoever it is filed under")
        XCTAssertNil(parcel(paused: nil).shopStopped, "The site is read")
        var unread = parcel()
        unread.shop = nil
        XCTAssertNil(unread.shopStopped, "Not from a shop's site")
        XCTAssertNil(parcel("TESTPARCEL123789", carrier: .dhl).shopStopped, "A carrier follows it")
        XCTAssertNil(parcel("402-0000000-0000001", carrier: .amazonOrder).shopStopped, "The service follows it from a link")
        var archived = parcel()
        archived.archivedAt = "2026-12-12T09:00:00Z"
        XCTAssertNil(archived.shopStopped, "Archived")
        var delivered = parcel()
        delivered.trackingEvents = [TrackingEvent(id: UUID(), packageID: delivered.id, stage: .delivered, description: "Delivered",
                                                  occurredAt: "2026-12-12T09:00:00Z")]
        XCTAssertNil(delivered.shopStopped, "Delivered")

        // The shop's name the notice says: the shop it was bought from, else its site's, else the site.
        XCTAssertEqual(parcel().shopStoppedName, "Amazon")
        var unnamed = parcel()
        unnamed.fromShop = nil
        XCTAssertEqual(unnamed.shopStoppedName, "Amazon")
        unnamed.shop?.site = "shop.example"
        XCTAssertEqual(unnamed.shopStoppedName, "shop.example")
    }

    /// The card's line, and the page's notice: its title, why and the button, by why.
    func testAStoppedParcelsLineNoticeAndButtonSayWhy() {
        XCTAssertEqual(english.text("parcel.shopStopped"), "Updates stopped")
        XCTAssertEqual(english.text("parcel.shopStopped.title", ["shop": "Amazon"]), "Updates from Amazon stopped")
        let words = ShopPause.allCases.map { pause in
            (english.text(ShopStoppedWords.line(pause), ["site": "amazon.fr"]), english.text(ShopStoppedWords.button(pause)))
        }
        XCTAssertEqual(words.map { $0.0 }, [
            "amazon.fr signed you out. Sign in again to keep following this parcel.",
            "amazon.fr wants to confirm it’s you. Confirm it to keep following this parcel.",
            "You disconnected amazon.fr. Connect it again to keep following this parcel.",
        ])
        XCTAssertEqual(words.map { $0.1 }, ["Sign in", "Confirm it’s you", "Connect"])
    }

    /// A stopped parcel's card and page are each counted shown once while the app runs, by why; the page's button each
    /// time it is pressed.
    func testAStoppedParcelIsCountedOnceACardAndPageAndItsButtonEachPress() throws {
        ShopStopped.reset()
        defer { ShopStopped.reset() }
        var sent: [String] = []
        let send: (String, String, String) -> Void = { sent.append("\($0) \($1) \($2)") }
        let id = UUID()
        ShopStopped.shown("card", id, reason: .signedOut, send: send)
        ShopStopped.shown("card", id, reason: .signedOut, send: send)
        ShopStopped.shown("page", id, reason: .check, send: send)
        ShopStopped.shown("page", id, reason: .check, send: send)
        ShopStopped.shown("card", UUID(), reason: nil, send: send)
        ShopStopped.shown("card", UUID(), reason: .disconnected, send: send)
        ShopStopped.opened(.check, send: send)
        ShopStopped.opened(.check, send: send)
        XCTAssertEqual(sent, ["shop-stopped-shown card signed_out", "shop-stopped-shown page check",
                              "shop-stopped-shown card disconnected", "shop-stopped-open page check", "shop-stopped-open page check"])

        let catalog = try XCTUnwrap(AnalyticsCatalog.bundled)
        XCTAssertTrue(Set(catalog.actions).isSuperset(of: ["shop-stopped-shown", "shop-stopped-open"]))
    }

    /// The list's banners: one for each site and reason among the parcels whose updates stopped, in the order of their
    /// first parcels, with how many; their words and button by why; each counted shown once while the app runs, and its
    /// button each press, at the spot `banner`.
    func testTheListsStoppedBannersGroupTheParcelsBySiteAndWhyAndAreCountedOnce() {
        ShopStopped.reset()
        defer { ShopStopped.reset() }
        func parcel(_ number: String, site: String = "amazon.fr", paused: ShopPause?) -> Parcel {
            var parcel = Parcel(id: UUID(), trackingNumber: number, label: "Desk lamp", carrier: .amazonLogistics,
                                createdAt: "2026-12-01T09:00:00Z", syncStatus: .unsupported, notificationsMuted: false)
            parcel.shop = ParcelShop(site: site, readAt: "2026-12-10T09:00:00Z", paused: paused)
            parcel.fromShop = Self.amazon
            return parcel
        }
        let banners = ShopStoppedBanner.of([
            parcel("TBA312345678901", paused: .signedOut), parcel("TBA305918274631", site: "amazon.de", paused: .check),
            parcel("TBA318273645509", paused: .signedOut), parcel("TBA309182736455", paused: nil),
            parcel("TBA316450927381", paused: .check),
        ])
        XCTAssertEqual(banners, [
            ShopStoppedBanner(site: "amazon.fr", pause: .signedOut, count: 2),
            ShopStoppedBanner(site: "amazon.de", pause: .check, count: 1),
            ShopStoppedBanner(site: "amazon.fr", pause: .check, count: 1),
        ])
        XCTAssertEqual(ShopStoppedBanner.of([parcel("TBA312345678901", paused: nil)]), [])

        let words = ShopPause.allCases.map { pause in
            (english.text(ShopStoppedBanner.line(pause), ["site": "amazon.fr"]), english.text(ShopStoppedBanner.button(pause)))
        }
        XCTAssertEqual(words.map { $0.0 }, ["amazon.fr signed you out.", "amazon.fr wants to confirm it’s you.",
                                            "You disconnected amazon.fr."])
        XCTAssertEqual(words.map { $0.1 }, ["Sign in", "Open", "Connect"])
        XCTAssertEqual(english.text("shopImport.stopped.count.many", ["count": 2]), "2 parcels stopped updating.")
        XCTAssertEqual(english.text("shopImport.stopped.count.many", ["count": 1]), "1 parcel stopped updating.")

        var sent: [String] = []
        let send: (String, String, String) -> Void = { sent.append("\($0) \($1) \($2)") }
        for banner in banners + banners { ShopStopped.shown(banner, send: send) }
        ShopStopped.opened(.signedOut, spot: "banner", send: send)
        XCTAssertEqual(sent, ["shop-stopped-shown banner signed_out", "shop-stopped-shown banner check",
                              "shop-stopped-shown banner check", "shop-stopped-open banner signed_out"])
    }

    /// The page's button asks Import from shops for the site's sign-in, which the page shown next takes once; one asked
    /// for over a minute ago is let go.
    func testTheStoppedNoticesButtonAsksImportFromShopsOnce() {
        let resumes = ShopResumes()
        resumes.ask(site: "amazon.fr", pause: .check)
        let asked = resumes.take()
        XCTAssertEqual(asked?.site, "amazon.fr")
        XCTAssertEqual(asked?.pause, .check)
        XCTAssertNil(resumes.pending)
        XCTAssertNil(resumes.take(), "Taken once")
        resumes.ask(site: "amazon.de", pause: .signedOut)
        XCTAssertNil(resumes.take(now: Date().addingTimeInterval(61)), "Too old")
        XCTAssertNil(resumes.pending)
    }

    /// Add's offer of Import from shops asks for the shop's page, which the page shown next takes once, apart from a
    /// sign-in a parcel's page asked for; one asked for over a minute ago is let go.
    func testAddsOfferAsksImportFromShopsForTheShopsPageOnce() throws {
        let resumes = ShopResumes()
        resumes.open(shop: "amazon")
        XCTAssertNil(resumes.pending, "No sign-in asked")
        XCTAssertNil(resumes.take())
        XCTAssertEqual(resumes.takeShop()?.shop, "amazon")
        XCTAssertNil(resumes.shop)
        XCTAssertNil(resumes.takeShop(), "Taken once")
        resumes.open(shop: "temu")
        XCTAssertNil(resumes.takeShop(now: Date().addingTimeInterval(61)), "Too old")
        XCTAssertNil(resumes.shop)

        let catalog = try XCTUnwrap(AnalyticsCatalog.bundled)
        XCTAssertTrue(Set(catalog.actions).isSuperset(of: ["shop-import-offer-shown", "shop-import-offer-open"]))
    }

    /// The server's order with its shop, day and stage; and what an import sends to keep one.
    func testAnOrdersShopDayAndStageAreReadAndAnImportSendsThem() throws {
        let json = #"{"id":"\#(Self.first.uuidString.lowercased())","label":"Desk lamp","note":null,"created_at":"2026-12-01T09:00:00.000Z","from_shop":{"id":"amazon","name":"Amazon"},"ordered_on":"2026-12-08","stage":"out_for_delivery","stage_at":"2026-12-13T08:00:00.000Z"}"#
        let order = try JSONDecoder.deliveryTracker.decode(ParcelOrder.self, from: Data(json.utf8))
        XCTAssertEqual(order.fromShop, Self.amazon)
        XCTAssertEqual(order.orderedOn, "2026-12-08")
        XCTAssertEqual(order.stage, .outForDelivery)
        let other = #"{"id":"\#(Self.first.uuidString.lowercased())","label":"Desk lamp","note":null,"created_at":"2026-12-01T09:00:00.000Z","from_shop":{"id":null,"name":"Nordic Lamps"}}"#
        XCTAssertEqual(try JSONDecoder.deliveryTracker.decode(ParcelOrder.self, from: Data(other.utf8)).fromShop,
                       FromShop(id: nil, name: "Nordic Lamps"))

        let kept = try JSONEncoder.deliveryTracker.encode(ParcelOrderKeep(
            label: "Desk lamp", details: ShopOrderDetails(shop: "Amazon", orderedOn: "2026-12-08", stage: .preparing,
                                                          number: "402-0000000-0000001")))
        XCTAssertEqual(String(decoding: kept, as: UTF8.self),
                       #"{"label":"Desk lamp","ordered_on":"2026-12-08","shop":"Amazon","shop_order":"402-0000000-0000001","stage":"preparing"}"#)
        let undated = try JSONEncoder.deliveryTracker.encode(ParcelOrderKeep(
            label: "Desk lamp", details: ShopOrderDetails(shop: "Amazon", orderedOn: nil, stage: .ordered)))
        XCTAssertEqual(String(decoding: undated, as: UTF8.self), #"{"label":"Desk lamp","shop":"Amazon","stage":"ordered"}"#)
        let plain = try JSONEncoder.deliveryTracker.encode(ParcelOrderKeep(label: "Desk lamp"))
        XCTAssertEqual(String(decoding: plain, as: UTF8.self), #"{"label":"Desk lamp"}"#)

        // A guest's order brought into the account: the same body, with all it holds and `from_device`; the service
        // dates its stage.
        let guests = ParcelOrder(id: Self.first, label: "Desk lamp", note: "Blue", createdAt: "2026-12-01T09:00:00.000Z",
                                 fromShop: FromShop(id: nil, name: "Nordic Lamps"), shopOrder: "NL-1234", orderedOn: "2026-12-08",
                                 stage: .shipped, stageAt: "2026-12-02T09:00:00.000Z")
        let today = try XCTUnwrap(ISO8601DateFormatter().date(from: "2026-12-14T10:00:00Z"))
        let moved = try JSONEncoder.deliveryTracker.encode(ParcelOrderKeep(moving: guests, now: today))
        XCTAssertEqual(String(decoding: moved, as: UTF8.self),
                       #"{"from_device":true,"label":"Desk lamp","note":"Blue","ordered_on":"2026-12-08","shop":"Nordic Lamps","shop_order":"NL-1234","stage":"shipped"}"#)
        let bare = try JSONEncoder.deliveryTracker.encode(ParcelOrderKeep(moving: ParcelOrder(id: Self.first, label: "Tent", createdAt: "x")))
        XCTAssertEqual(String(decoding: bare, as: UTF8.self), #"{"from_device":true,"label":"Tent"}"#)

        // A day the service would refuse stays behind, so the order moves: older than two years (2 × 366 days), later
        // than tomorrow, or no day at all. The rest goes.
        func day(_ orderedOn: String) -> String? {
            ParcelOrderKeep(moving: ParcelOrder(id: Self.first, label: "Tent", createdAt: "x", orderedOn: orderedOn), now: today).orderedOn
        }
        XCTAssertEqual(day("2026-12-15"), "2026-12-15", "Tomorrow")
        XCTAssertEqual(day("2026-12-16"), "2026-12-16", "Midnight that day is less than two days ahead")
        XCTAssertNil(day("2026-12-17"))
        XCTAssertEqual(day("2024-12-13"), "2024-12-13")
        XCTAssertNil(day("2024-12-11"))
        XCTAssertNil(day("2023-05-01"))
        XCTAssertNil(day("2026-02-30"))
        XCTAssertNil(day("26-12-08"))
        XCTAssertNil(day("2026-1-08"))
        let old = try JSONEncoder.deliveryTracker.encode(ParcelOrderKeep(moving: ParcelOrder(
            id: Self.first, label: "Tent", createdAt: "x", fromShop: FromShop(id: .temu, name: "Temu"), orderedOn: "2023-05-01",
            stage: .shipped), now: today))
        XCTAssertEqual(String(decoding: old, as: UTF8.self), #"{"from_device":true,"label":"Tent","shop":"Temu","stage":"shipped"}"#)
    }

    /// A shop's name as the service keeps it (`src/lib/shops.ts`): a known shop's own spelling from its name, id, site or
    /// store, any other on one line and at most 40 characters, nothing for a blank one.
    func testAShopIsNamedAsTheServiceKeepsIt() {
        XCTAssertEqual(FromShop.named("amazon.fr"), FromShop(id: .amazon, name: "Amazon"))
        XCTAssertEqual(FromShop.named("Amazon.co.uk"), FromShop(id: .amazon, name: "Amazon"))
        XCTAssertEqual(FromShop.named(" www.TEMU.com "), FromShop(id: .temu, name: "Temu"))
        XCTAssertEqual(FromShop.named("EBAY"), FromShop(id: .ebay, name: "eBay"))
        XCTAssertEqual(FromShop.named("aliexpress"), FromShop(id: .aliexpress, name: "AliExpress"))
        XCTAssertEqual(FromShop.named("Amazonia Plants"), FromShop(id: nil, name: "Amazonia Plants"))
        XCTAssertEqual(FromShop.named(" Nordic \n  Lamps "), FromShop(id: nil, name: "Nordic Lamps"))
        XCTAssertEqual(FromShop.named(String(repeating: "a", count: 50))?.name.count, 40)
        XCTAssertNil(FromShop.named("   "))
        XCTAssertEqual(FromShop(stored: "Vinted"), FromShop(id: .vinted, name: "Vinted"))
        XCTAssertNil(FromShop(stored: nil))
    }

    /// The cards as drawn: an Amazon order in Amazon's livery, not the neutral card; a parcel from a shop with its pill
    /// beside the carrier, no taller, also when its name says Amazon, on the list's cards, Next up and the archive; a long
    /// shop's name cut short beside the carrier where a good part of it fits; "Updates stopped" on a line of its own.
    func testAShopsOrderCardAndAParcelsPillAreDrawn() throws {
        func render(_ view: some View, name: String, width: CGFloat = 390) throws -> CGImage {
            let renderer = ImageRenderer(content: view.frame(width: width).environmentObject(english))
            renderer.scale = 2
            let image = try XCTUnwrap(renderer.cgImage)
            let attachment = XCTAttachment(image: UIImage(cgImage: image))
            attachment.name = name
            attachment.lifetime = .keepAlways
            add(attachment)
            return image
        }
        func pixels(_ image: CGImage) -> Data? { image.dataProvider?.data as Data? }

        let amazon = try render(OrderCardPicture(order: Self.shopOrder(Self.amazon, stage: .preparing, orderedOn: "2026-12-08")),
                                name: "order-card-amazon")
        let plain = try render(OrderCardPicture(order: Self.shopOrder(nil)), name: "order-card-plain")
        XCTAssertEqual(amazon.width, plain.width)
        XCTAssertNotEqual(pixels(amazon), pixels(plain))

        var parcel = Parcel(id: UUID(), trackingNumber: "TESTPARCEL123789", label: "Desk lamp", carrier: .dhl,
                            createdAt: "2026-12-01T09:00:00Z", syncStatus: .ok, notificationsMuted: false)
        parcel.trackingEvents = [TrackingEvent(id: UUID(), packageID: parcel.id, stage: .inTransit, description: "In transit",
                                               occurredAt: "2026-12-02T09:00:00Z")]
        for kind in [ParcelListCardPicture.Kind.card, .nextUp, .archived] {
            var plain = parcel
            plain.fromShop = nil
            let without = try render(ParcelListCardPicture(parcel: plain, kind: kind), name: "\(kind)-card")
            let with = try render(ParcelListCardPicture(parcel: parcel.with(shop: Self.amazon), kind: kind), name: "\(kind)-card-shop")
            XCTAssertEqual(with.height, without.height, "\(kind): the pill takes no line of its own")
            XCTAssertNotEqual(pixels(with), pixels(without), "\(kind): the pill is drawn")
            var named = parcel.with(shop: Self.amazon)
            named.label = "Amazon desk lamp"
            plain.label = named.label
            let namedCard = try render(ParcelListCardPicture(parcel: named, kind: kind), name: "\(kind)-card-named-shop")
            let namedPlain = try render(ParcelListCardPicture(parcel: plain, kind: kind), name: "\(kind)-card-named")
            XCTAssertNotEqual(pixels(namedCard), pixels(namedPlain), "\(kind): the pill also where the name says the shop")
        }

        // On a narrow card a long shop's name ends in "…" beside the carrier.
        let long = FromShop(id: nil, name: "Mechanical Keyboard Workshop Berlin")
        let short = try render(ParcelListCardPicture(parcel: parcel.with(shop: Self.amazon)), name: "narrow-card-shop", width: 320)
        let longCard = try render(ParcelListCardPicture(parcel: parcel.with(shop: long)), name: "narrow-card-long-shop", width: 320)
        XCTAssertEqual(longCard.height, short.height)
        XCTAssertNotEqual(pixels(longCard), pixels(short))
        let longNext = try render(ParcelListCardPicture(parcel: parcel.with(shop: long), kind: .nextUp), name: "narrow-next-long-shop",
                                  width: 320)
        let shortNext = try render(ParcelListCardPicture(parcel: parcel.with(shop: Self.amazon), kind: .nextUp), name: "narrow-next-shop",
                                   width: 320)
        XCTAssertEqual(longNext.height, shortNext.height)

        // Its updates stopped: "Updates stopped" on a line of its own, whatever its name says.
        var stopped = parcel.with(shop: Self.amazon)
        stopped.trackingNumber = "TBA312345678901"
        stopped.carrier = .amazonLogistics
        stopped.syncStatus = .unsupported
        stopped.shop = ParcelShop(site: "amazon.fr", paused: .signedOut)
        let read = try render(ParcelListCardPicture(parcel: { var read = stopped; read.shop?.paused = nil; return read }()),
                              name: "list-card-from-shop-read")
        let stoppedCard = try render(ParcelListCardPicture(parcel: stopped), name: "list-card-from-shop-stopped")
        XCTAssertGreaterThan(stoppedCard.height, read.height)
        stopped.label = "Amazon desk lamp"
        let namedStopped = try render(ParcelListCardPicture(parcel: stopped), name: "list-card-named-shop-stopped")
        XCTAssertEqual(namedStopped.height, stoppedCard.height)

        // The page's notice: its title and why; no button without Import from shops on this device.
        let transport = ParcelOrderTestURLProtocol.transport()
        defer { transport.invalidateAndCancel() }
        let configuration = ParcelOrderTestURLProtocol.configuration
        ParcelOrderTestURLProtocol.handler = { _ in (404, Data()) }
        let session = SessionStore(configuration: configuration, defaults: defaults, persistence: ShopWaitTestSessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        let store = ParcelStore(configuration: configuration, session: session, localizer: english, transport: transport,
                                device: DeviceParcels(client: .api(configuration: configuration, transport: transport), storage: ShopWaitTestStorage()),
                                deviceNotifications: DeviceNotificationAccess(status: { .denied }, request: {}, register: {}, token: { nil }))
        for pause in ShopPause.allCases {
            let notice = try render(ShopStoppedNotice(parcel: stopped, pause: pause, site: "amazon.fr", tint: Brand.ink)
                .padding(16).background(Color.white).environmentObject(store), name: "page-notice-\(pause.rawValue)")
            XCTAssertGreaterThan(notice.height, 60)
        }
    }

    /// The rule on widths, as on the web and Android: the pill stands beside its carrier's mark when the room left gives it
    /// its whole name or, for a long name, a good part of it; a short name is never cut. A date on the right may take two
    /// lines, never more, to leave it that room. Otherwise the pill goes under the mark, and the date keeps its one line.
    func testTheShopsPillStandsBesideItsCarrierWhereTheRoomLeftHoldsItAndUnderWhereNot() {
        func fit(_ width: CGFloat, mark: CGFloat = 60, pill: CGFloat, column: CGFloat = 0, narrowest: CGFloat = 0) -> CarrierShopFit {
            CarrierShopFit.fit(width: width, mark: mark, pill: pill, part: 64, column: column, narrowest: narrowest)
        }
        // A short name, whole beside or under.
        XCTAssertEqual(fit(300, pill: 50), CarrierShopFit(beside: true, pill: 50, column: 0))
        XCTAssertEqual(fit(118, pill: 50), CarrierShopFit(beside: true, pill: 50, column: 0), "Just its whole name's room")
        XCTAssertFalse(fit(116, pill: 50).beside, "Never cut: it goes under")
        // A long name beside with a good part of it, else under.
        XCTAssertEqual(fit(300, pill: 200), CarrierShopFit(beside: true, pill: 200, column: 0))
        XCTAssertEqual(fit(200, pill: 200), CarrierShopFit(beside: true, pill: 132, column: 0), "Cut short, beside")
        XCTAssertEqual(fit(132, pill: 200), CarrierShopFit(beside: true, pill: 64, column: 0))
        XCTAssertFalse(fit(130, pill: 200).beside)
        // A date on one line leaves it room.
        XCTAssertEqual(fit(320, mark: 80, pill: 50, column: 140, narrowest: 80), CarrierShopFit(beside: true, pill: 50, column: 140))
        // On two lines it does; the pill takes its whole name and the date the rest.
        XCTAssertEqual(fit(260, mark: 80, pill: 50, column: 140, narrowest: 80), CarrierShopFit(beside: true, pill: 50, column: 110))
        // A long name takes what two lines leave.
        XCTAssertEqual(fit(260, mark: 80, pill: 200, column: 140, narrowest: 80), CarrierShopFit(beside: true, pill: 80, column: 80))
        // Not even on two: under, and the date keeps its one line.
        XCTAssertEqual(fit(200, mark: 80, pill: 50, column: 140, narrowest: 80), CarrierShopFit(beside: false, pill: 0, column: 140))
        XCTAssertFalse(fit(240, mark: 80, pill: 200, column: 140, narrowest: 80).beside, "60 pt is less than a good part")
    }

    /// The line as laid out: a mark and its pill on one line where it has room, the pill under the mark, 4 pt down, where
    /// it hasn't; a long name cut short beside, never under a good part.
    func testTheCarriersLineLaysThePillBesideOrUnderTheMark() {
        let dhl = CarrierVisualIdentity.of(.dhl, language: .en)
        func size(_ shop: String?, width: CGFloat) -> CGSize {
            let line = CarrierShopLine {
                CarrierFleetMark(identity: dhl)
                if let shop { ShopBadge(name: shop).carrierShopPart(.pill) }
            }
            return UIHostingController(rootView: line).sizeThatFits(in: CGSize(width: width, height: 1_000))
        }
        let alone = size(nil, width: 390)
        let amazon = size("Amazon", width: 390)
        XCTAssertEqual(amazon.height, alone.height, accuracy: 0.5, "Beside: no taller")
        XCTAssertGreaterThan(amazon.width, alone.width + 8 + 40)
        let whole = amazon.width - alone.width - 8
        let tight = size("Amazon", width: alone.width + 8 + whole - 6)
        XCTAssertGreaterThan(tight.height, alone.height + 4 + 17, "Under, whole, rather than cut")
        XCTAssertEqual(tight.width, max(alone.width, whole), accuracy: 0.5)

        let long = "Atelier Lumière Concept Store"
        let cut = size(long, width: alone.width + 8 + 90)
        XCTAssertEqual(cut.height, alone.height, accuracy: 0.5, "A good part of a long name beside")
        XCTAssertLessThanOrEqual(cut.width, alone.width + 8 + 90 + 0.5)
        XCTAssertGreaterThan(cut.width, alone.width + 8 + 64)
        let under = size(long, width: alone.width + 8 + 50)
        XCTAssertGreaterThan(under.height, alone.height + 4 + 17, "Less than a good part: under")
    }

    /// The first card's carrier keeps its name whole beside NEXT UP, which draws smaller on a narrow iPhone at a large text
    /// size and stands over the parcel's name at the largest ones.
    func testNextUpLeavesTheCarriersNameItsRoom() {
        english.language = .uk
        func line(_ carrier: String, words: Bool) -> CGFloat {
            let line = CarrierShopLine {
                CarrierFleetMark(identity: .of(CarrierID(rawValue: carrier), language: .uk))
                if words { NextUpWords().carrierShopPart(.aside) }
            }
            .environmentObject(english).environment(\.dynamicTypeSize, .xxxLarge)
            return UIHostingController(rootView: line).sizeThatFits(in: CGSize(width: 307, height: 1_000)).height
        }
        for carrier in ["dhl", "chronopost", "fedex"] {
            XCTAssertEqual(line(carrier, words: true), line(carrier, words: false), accuracy: 0.5, "\(carrier) breaks")
        }
        func card(_ carrier: String) -> CGFloat {
            let parcel = Parcel(id: UUID(), trackingNumber: "TESTPARCEL123789", label: "Lamp", carrier: CarrierID(rawValue: carrier),
                                createdAt: "2026-12-20T08:00:00Z", syncStatus: .ok, notificationsMuted: false)
            let card = ParcelListCardPicture(parcel: parcel, kind: .nextUp)
                .environmentObject(english).environment(\.dynamicTypeSize, .accessibility5)
            return UIHostingController(rootView: card).sizeThatFits(in: CGSize(width: 408, height: 4_000)).height
        }
        XCTAssertEqual(card("chronopost"), card("dhl"), accuracy: 0.5, "A name of one word on one line")
    }

    /// A parcel's page and a link's card: the pill beside the first mark in the room before the buttons, where the card
    /// takes no room for it; under the marks where that room is too little, where the card takes `ShopBadge.pageRoom`.
    /// Either way the map is told where it stands.
    func testOnAPageThePillStandsBesideTheCarrierBeforeTheButtonsOrUnderIt() async throws {
        let dhl = CarrierVisualIdentity.of(.dhl, language: .en)
        final class Told {
            var beside: Bool?
            var covered: CGRect?
        }
        struct Header: View {
            let identity: CarrierVisualIdentity
            var delivery: CarrierVisualIdentity?
            let shop: FromShop
            let over: Bool
            let told: Told
            var body: some View {
                HStack(alignment: .firstMark, spacing: 0) {
                    ParcelPageMarks(identity: identity, delivery: delivery, shop: shop, ink: Brand.ink, over: over, space: "card",
                                    shopBeside: { told.beside = $0 }) { told.covered = $0 }
                        .layoutPriority(1)
                    Spacer(minLength: 8)
                    // The globe, share and bell buttons.
                    Color.gray.opacity(0.2).frame(width: 132, height: 44)
                }
                .padding(18)
                .coordinateSpace(.named("card"))
            }
        }
        let scene = try XCTUnwrap(UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }.first)
        func header(_ shop: String, width: CGFloat, over: Bool = true, delivery: CarrierVisualIdentity? = nil) async throws -> Told {
            let told = Told()
            let view = Header(identity: dhl, delivery: delivery, shop: FromShop(id: nil, name: shop), over: over, told: told)
                .frame(width: width).background(Color.white).environmentObject(english)
            let window = UIWindow(windowScene: scene)
            let host = UIHostingController(rootView: view)
            window.rootViewController = host
            window.isHidden = false
            defer { window.isHidden = true }
            for _ in 0..<40 where told.beside == nil || told.covered == nil { try await Task.sleep(for: .milliseconds(50)) }
            let renderer = ImageRenderer(content: view)
            renderer.scale = 2
            if let image = renderer.uiImage {
                let attachment = XCTAttachment(image: image)
                attachment.name = "page-marks-\(shop)-\(Int(width))\(over ? "" : "-plain")\(delivery == nil ? "" : "-handover")"
                attachment.lifetime = .keepAlways
                add(attachment)
            }
            return told
        }

        // A wide page: beside the carrier, on the first mark's line, and the card takes no room for it.
        let wide = try await header("Amazon", width: 390)
        XCTAssertEqual(wide.beside, true)
        let besideArea = try XCTUnwrap(wide.covered)
        XCTAssertLessThan(besideArea.maxY, 18 + 44, "On the buttons' line")
        XCTAssertGreaterThan(besideArea.minX, 18 + 40, "After the carrier's mark")
        XCTAssertEqual(ParcelPageMarks.room(delivery: false, pillUnder: !(wide.beside ?? false)), 0)
        // A long name: a good part of it beside, up to the buttons.
        let long = try await header("Atelier Lumière Concept Store", width: 390)
        XCTAssertEqual(long.beside, true)
        XCTAssertLessThanOrEqual(try XCTUnwrap(long.covered).maxX, 390 - 18 - 132 - 8 + 0.5)
        // Too little room before the buttons: under the carrier, and the card takes the pill's room.
        let narrow = try await header("Amazon", width: 260)
        XCTAssertEqual(narrow.beside, false)
        let underArea = try XCTUnwrap(narrow.covered)
        XCTAssertEqual(underArea.minX, 18, accuracy: 0.5, "Under the carrier's mark")
        XCTAssertEqual(ParcelPageMarks.room(delivery: false, pillUnder: !(narrow.beside ?? true)), ShopBadge.pageRoom)
        // Handed over: under both marks where it doesn't fit beside the first.
        let dpd = CarrierVisualIdentity.of(.dpd, language: .en)
        let handover = try await header("Amazon", width: 260, delivery: dpd)
        XCTAssertEqual(handover.beside, false)
        XCTAssertGreaterThan(try XCTUnwrap(handover.covered).height, 18 + 7 + 17)

        // Without a route the marks take their own room: none more for a pill beside, its line for one under.
        func marks(_ shop: FromShop?, width: CGFloat) -> CGSize {
            let view = ParcelPageMarks(identity: dhl, shop: shop, ink: Brand.ink, over: false, space: "card")
                .environmentObject(english)
            return UIHostingController(rootView: view).sizeThatFits(in: CGSize(width: width, height: 1_000))
        }
        let amazon = FromShop(id: nil, name: "Amazon")
        let alone = marks(nil, width: 214)
        XCTAssertEqual(marks(amazon, width: 214).height, alone.height, accuracy: 0.5, "Beside: no taller")
        XCTAssertGreaterThanOrEqual(marks(amazon, width: 84).height, alone.height + 7 + 17, "Under: its own line")
    }

    /// The cards as drawn: a short name beside the carrier, no taller, while the date keeps its one line; a long name cut
    /// short beside; on Next up, whose NEXT UP never wraps, a short name either whole beside or under the carrier, never
    /// cut, at every width. The date leaves the pill its room, and its width changes with the day: "Wed 30 Dec" takes
    /// some 22 pt more than "Fri 1 Jan", enough to send a long name under the carrier at 430 pt. The cards are drawn as of
    /// Saturday 26 December 2026, with these two dates, whatever day the test runs.
    func testTheCardsPutThePillBesideTheirCarrierOrUnderItNeverCuttingAShortName() throws {
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = Calendar.current.timeZone
        func moment(_ year: Int, _ month: Int, _ day: Int, _ hour: Int, _ minute: Int = 0) throws -> Date {
            try XCTUnwrap(calendar.date(from: DateComponents(year: year, month: month, day: day, hour: hour, minute: minute)))
        }
        let now = try moment(2026, 12, 26, 12)
        func render(_ view: some View, name: String, width: CGFloat) throws -> CGImage {
            let renderer = ImageRenderer(content: view.frame(width: width).environmentObject(english).environment(\.cardMoment, now))
            renderer.scale = 2
            let image = try XCTUnwrap(renderer.cgImage)
            let attachment = XCTAttachment(image: UIImage(cgImage: image))
            attachment.name = name
            attachment.lifetime = .keepAlways
            add(attachment)
            return image
        }
        // Expected between 10:50 and 11:50, with a carrier's long name.
        func expected(_ start: Date) -> Parcel {
            var parcel = Parcel(id: UUID(), trackingNumber: "TESTPARCEL123790", label: "Desk lamp", carrier: .mondialRelay,
                                createdAt: "2026-12-01T09:00:00Z", syncStatus: .ok, notificationsMuted: false)
            parcel.trackingEvents = [TrackingEvent(id: UUID(), packageID: parcel.id, stage: .inTransit, description: "In transit",
                                                   occurredAt: "2026-12-02T09:00:00Z")]
            parcel.carrierData = CarrierData(expectedDeliveryFrom: DateParser.isoString(start))
            parcel.expectedDelivery = DateParser.isoString(start.addingTimeInterval(3_600))
            return parcel
        }
        let friday = expected(try moment(2027, 1, 1, 10, 50)), wednesday = expected(try moment(2026, 12, 30, 10, 50))
        XCTAssertEqual(english.parcelExpectedDay(friday, now: now)?.contains("Fri 1 Jan"), true)
        XCTAssertEqual(english.parcelExpectedDay(wednesday, now: now)?.contains("Wed 30 Dec"), true)

        // Wide: beside, and no taller than without a shop.
        let plain = try render(ParcelListCardPicture(parcel: friday), name: "card-dated-430", width: 430)
        let amazon = try render(ParcelListCardPicture(parcel: friday.with(shop: Self.amazon)), name: "card-dated-amazon-beside-430", width: 430)
        XCTAssertEqual(amazon.height, plain.height, "Beside the carrier")
        let long = FromShop(id: nil, name: "Atelier Lumière Concept Store")
        let cut = try render(ParcelListCardPicture(parcel: friday.with(shop: long)), name: "card-dated-long-beside-430", width: 430)
        XCTAssertEqual(cut.height, plain.height, "A good part of a long name beside")
        // Narrower: the date takes two lines, or the pill goes under; pictures kept with the results.
        for width: CGFloat in [390, 360, 340] {
            _ = try render(ParcelListCardPicture(parcel: friday.with(shop: Self.amazon)), name: "card-dated-amazon-\(Int(width))", width: width)
            _ = try render(ParcelListCardPicture(parcel: friday.with(shop: long)), name: "card-dated-long-\(Int(width))", width: width)
        }

        // A wide date: a short name still whole beside the carrier at 430 pt; a long one, left too little room, whole on a
        // line of its own under it, as on a narrower card.
        let wednesdayPlain = try render(ParcelListCardPicture(parcel: wednesday), name: "card-wednesday-430", width: 430)
        let wednesdayAmazon = try render(ParcelListCardPicture(parcel: wednesday.with(shop: Self.amazon)),
                                         name: "card-wednesday-amazon-430", width: 430)
        XCTAssertEqual(wednesdayAmazon.height, wednesdayPlain.height, "A short name beside the carrier, whole")
        for width: CGFloat in [430, 390] {
            let under = try render(ParcelListCardPicture(parcel: wednesday.with(shop: long)), name: "card-wednesday-long-\(Int(width))", width: width)
            XCTAssertGreaterThan(under.height, wednesdayPlain.height, "\(width): under the carrier")
        }

        // Next up: a short name whole beside, or under, never cut; under somewhere as the card narrows. The parcel's name
        // takes three lines or more, so that the card is taller than its least height (166), which would hide part of the
        // pill's line.
        for (day, var parcel) in [("friday", friday), ("wednesday", wednesday)] {
            parcel.label = "Desk lamp for the study upstairs, with its shade, two bulbs and the long cable"
            var unders: [CGFloat] = []
            for width in stride(from: CGFloat(250), through: 430, by: 10) {
                let without = try render(ParcelListCardPicture(parcel: parcel, kind: .nextUp), name: "next-\(day)-\(Int(width))", width: width)
                XCTAssertGreaterThan(CGFloat(without.height) / 2, 166, "\(day) \(width): over the card's least height")
                let with = try render(ParcelListCardPicture(parcel: parcel.with(shop: Self.amazon), kind: .nextUp),
                                      name: "next-\(day)-amazon-\(Int(width))", width: width)
                let taller = CGFloat(with.height - without.height) / 2
                XCTAssertTrue(taller == 0 || taller >= 4 + 17, "\(day) \(width): beside, or a line of its own under the carrier (\(taller))")
                if taller > 0 { unders.append(width) }
            }
            XCTAssertFalse(unders.isEmpty, "\(day): under the carrier on a tight row")
            XCTAssertFalse(unders.contains(430), "\(day): beside on a wide one")
            if let widest = unders.max() {
                XCTAssertFalse(stride(from: CGFloat(250), through: widest, by: 10).contains { !unders.contains($0) },
                               "\(day): under at every width up to the widest where it is")
            }
        }
    }

    /// A parcel's page as the list opens it, on a phone upright and on its side (which keeps the list stacked, so the page
    /// stands over it): the pill beside the carrier, before the share and bell buttons.
    func testAParcelsPageDrawsThePillBesideItsCarrier() async throws {
        var parcel = Parcel(id: UUID(), trackingNumber: "TESTPARCEL123791", label: "Desk lamp", carrier: .dhl,
                            createdAt: "2026-12-01T09:00:00Z", syncStatus: .ok, notificationsMuted: false)
        parcel.trackingEvents = [TrackingEvent(id: UUID(), packageID: parcel.id, stage: .inTransit, description: "In transit",
                                               occurredAt: "2026-12-02T09:00:00Z")]
        parcel.fromShop = Self.amazon
        let storage = ShopWaitTestStorage()
        storage.parcels = [DeviceParcel(linkID: "test-link", label: "Desk lamp", parcel: parcel, checkedAt: Date())]
        let configuration = AppConfiguration(mode: .demo, apiBaseURL: URL(string: "https://render.test")!, supabaseURL: nil,
                                             supabasePublishableKey: "", googleAuthEnabled: false, appleAuthEnabled: false,
                                             emailOTPEnabled: false, appGroupIdentifier: "render.test")
        let session = SessionStore(configuration: configuration, defaults: defaults, persistence: ShopWaitTestSessionPersistence())
        let store = ParcelStore(configuration: configuration, session: session, localizer: english,
                                device: DeviceParcels(client: nil, storage: storage),
                                deviceNotifications: DeviceNotificationAccess(status: { .denied }, request: {}, register: {}, token: { nil }))
        // A guest: the store lists the parcels this device follows.
        session.showWelcome()
        for _ in 0..<20 where store.parcels.isEmpty { try await Task.sleep(for: .milliseconds(100)) }
        let shown = try XCTUnwrap(store.parcels.first, "The guest's parcel is listed")
        XCTAssertEqual(shown.badgeShop, Self.amazon)

        struct Page: View {
            let id: UUID
            @Namespace private var transition
            var body: some View { NavigationStack { ParcelDetailView(parcelID: id, transition: transition) } }
        }
        let links = ParcelLinkStore(defaults: defaults, configuration: configuration)
        let news = PassportNews(defaults: defaults)
        let scene = try XCTUnwrap(UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }.first)
        for size in [CGSize(width: 430, height: 932), CGSize(width: 320, height: 700), CGSize(width: 956, height: 440)] {
            let host = UIHostingController(rootView: Page(id: shown.id)
                .environmentObject(session).environmentObject(store).environmentObject(english)
                .environmentObject(FriendInvitationStore(defaults: defaults)).environmentObject(FriendsActivityStore())
                .environmentObject(links).environmentObject(news)
                // A Pro Max on its side: regular width, compact height.
                .environment(\.horizontalSizeClass, size.width > 900 ? .regular : .compact)
                .environment(\.verticalSizeClass, size.width > size.height ? .compact : .regular))
            host.overrideUserInterfaceStyle = .light
            let window = UIWindow(windowScene: scene)
            window.rootViewController = host
            window.frame = CGRect(origin: .zero, size: size)
            window.isHidden = false
            defer { window.isHidden = true }
            try await Task.sleep(for: .milliseconds(600))
            let image = UIGraphicsImageRenderer(size: size).image { _ in
                host.view.drawHierarchy(in: host.view.bounds, afterScreenUpdates: true)
            }
            let attachment = XCTAttachment(image: image)
            attachment.name = "page-amazon-\(Int(size.width))"
            attachment.lifetime = .keepAlways
            add(attachment)
        }
    }

    /// UIKit can draw a page as it comes in before the stack's own surroundings reach it: the pages of a parcel, an order
    /// and a shop wait draw, bar and all, with nothing but the stores handed to them (`View.handed`).
    func testAPageTheListOpensDrawsWithOnlyTheStoresHandedToIt() async throws {
        var parcel = Parcel(id: UUID(), trackingNumber: "TESTPARCEL123792", label: "Desk lamp", carrier: .dhl,
                            createdAt: "2026-12-01T09:00:00Z", syncStatus: .ok, notificationsMuted: false)
        parcel.trackingEvents = [TrackingEvent(id: UUID(), packageID: parcel.id, stage: .inTransit, description: "In transit",
                                               occurredAt: "2026-12-02T09:00:00Z")]
        let english = try XCTUnwrap(english)
        let storage = ShopWaitTestStorage()
        storage.parcels = [DeviceParcel(linkID: "test-link", label: "Desk lamp", parcel: parcel, checkedAt: Date())]
        let configuration = AppConfiguration(mode: .demo, apiBaseURL: URL(string: "https://render.test")!, supabaseURL: nil,
                                             supabasePublishableKey: "", googleAuthEnabled: false, appleAuthEnabled: false,
                                             emailOTPEnabled: false, appGroupIdentifier: "render.test")
        let session = SessionStore(configuration: configuration, defaults: defaults, persistence: ShopWaitTestSessionPersistence())
        let store = ParcelStore(configuration: configuration, session: session, localizer: english,
                                device: DeviceParcels(client: nil, storage: storage),
                                deviceNotifications: DeviceNotificationAccess(status: { .denied }, request: {}, register: {}, token: { nil }))
        session.showWelcome()
        for _ in 0..<20 where store.parcels.isEmpty { try await Task.sleep(for: .milliseconds(100)) }
        let shown = try XCTUnwrap(store.parcels.first, "The guest's parcel is listed")

        struct Opened<Page: View>: View {
            let page: (Namespace.ID) -> Page
            @Namespace private var transition
            var body: some View {
                NavigationStack { Color.clear.navigationDestination(isPresented: .constant(true)) { page(transition) } }
            }
        }
        let links = ParcelLinkStore(defaults: defaults, configuration: configuration)
        let invitation = FriendInvitationStore(defaults: defaults)
        let pages: [(String, UIViewController)] = [
            ("parcel", UIHostingController(rootView: Opened { transition in
                ParcelDetailView(parcelID: shown.id, transition: transition).handed(store, session, english, links, invitation)
            })),
            ("order", UIHostingController(rootView: Opened { transition in
                OrderPage(orderID: UUID(), transition: transition, besideList: false, focusesNumber: false, leave: {}, added: { _ in },
                          needsAdd: { _, _ in }).handed(store, session, english, links, invitation)
            })),
            ("wait", UIHostingController(rootView: Opened { transition in
                ShopWaitPage(waitID: UUID(), transition: transition, besideList: false, leave: {})
                    .handed(store, session, english, links, invitation)
            })),
        ]
        let scene = try XCTUnwrap(UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }.first)
        for (name, host) in pages {
            let window = UIWindow(windowScene: scene)
            window.rootViewController = host
            window.isHidden = false
            defer { window.isHidden = true }
            try await Task.sleep(for: .milliseconds(600))
            XCTAssertNotNil(host.viewIfLoaded?.window, name)
        }
    }

    /// Every page a stack holds or opens, or the list sets beside it, is handed its stores there.
    func testEveryPageAStackOpensIsHandedItsStores() throws {
        let opening = /\.navigationDestination\([^\n]*\{|\bNavigationLink\b[^\n{]*\{|\} detail: \{|\bNavigationStack \{(?=\s*\w+(?:Page|PickerView|SettingsView)\()/
        let folder = Self.appSource("ParcelListView").deletingLastPathComponent()
        var pages = 0
        for file in try FileManager.default.contentsOfDirectory(at: folder, includingPropertiesForKeys: nil) where file.pathExtension == "swift" {
            let source = try String(contentsOf: file, encoding: .utf8)
            for match in source.matches(of: opening) {
                var depth = 1
                let page = source[match.range.upperBound...].prefix { character in
                    if character == "{" { depth += 1 } else if character == "}" { depth -= 1 }
                    return depth > 0
                }
                pages += 1
                XCTAssertTrue(page.contains(".handed(") || page.contains(".environmentObject(localizer)"),
                              "\(file.lastPathComponent): \(match.output)\(page.prefix(120))")
            }
        }
        XCTAssertGreaterThanOrEqual(pages, 17)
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

    /// Orders whose read failed, as with no line at the start, come with the list's next good read.
    func testOrdersAReadMissedComeWithTheListsNextOne() async throws {
        try await ordersComeWithTheListsNextRead { store in
            await store.loadOrders()
            XCTAssertEqual(store.orders, [])
        }
    }

    /// So do those whose read was on its way as another order was kept.
    func testOrdersAReadSetAsideComeWithTheListsNextOne() async throws {
        try await ordersComeWithTheListsNextRead(lost: false) { store in
            let held = ParcelOrderTestURLProtocol.hold("GET")
            let first = Task { await store.loadOrders() }
            try await ParcelOrderTestURLProtocol.untilHeld()
            try await store.keepOrder(label: "Rain jacket")
            held.signal()
            await first.value
            XCTAssertEqual(store.orders.map(\.id), [Self.second])
        }
    }

    /// The orders `miss` left out are all there after the list's next good read, and nothing else.
    private func ordersComeWithTheListsNextRead(lost atFirst: Bool = true, miss: (ParcelStore) async throws -> Void) async throws {
        let transport = ParcelOrderTestURLProtocol.transport()
        defer { transport.invalidateAndCancel() }
        let configuration = ParcelOrderTestURLProtocol.configuration
        let user = AuthUser(id: UUID(), email: "test@example.test", isAnonymous: false)
        let signedIn = try JSONEncoder.deliveryTracker.encode(AuthSession(
            accessToken: "access", tokenType: "bearer", expiresIn: 3600,
            expiresAt: Int(Date().timeIntervalSince1970) + 3600, refreshToken: "refresh", user: user
        ))
        nonisolated(unsafe) var lost = atFirst
        ParcelOrderTestURLProtocol.handler = { request in
            switch request.url?.path ?? "" {
            case "/auth/v1/verify": return (200, signedIn)
            case "/api/orders" where request.httpMethod == "POST": return (201, Data(Self.json(Self.second, label: "Rain jacket").utf8))
            case "/api/orders": return lost ? (500, Data()) : (200, Data(#"{"orders":[\#(Self.json(Self.first, label: "Desk lamp"))]}"#.utf8))
            case "/api/packages": return lost ? (500, Data()) : (200, Data(#"{"packages":[]}"#.utf8))
            default: return (404, Data(#"{"error":"Not found"}"#.utf8))
            }
        }
        let session = SessionStore(configuration: configuration, defaults: defaults, persistence: ShopWaitTestSessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        let store = ParcelStore(configuration: configuration, session: session, localizer: english, transport: transport,
                                device: DeviceParcels(client: .api(configuration: configuration, transport: transport), storage: ShopWaitTestStorage()),
                                deviceNotifications: DeviceNotificationAccess(status: { .denied }, request: {}, register: {}, token: { nil }))
        try await session.verifyCode(email: "test@example.test", code: "123456")
        try await miss(store)
        XCTAssertNil(store.wholeOrders)
        // The list's next read, on its own, is all that runs.
        lost = false
        await store.load()
        for _ in 0..<100 where store.wholeOrders == nil { try await Task.sleep(for: .milliseconds(20)) }
        XCTAssertEqual(store.orders.map(\.id), [Self.first])
    }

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

        // Signed out, there are none to ask for or keep.
        XCTAssertFalse(store.keepsOrders)
        await store.loadOrders()
        do { try await store.keepOrder(label: "Rain jacket"); XCTFail("Nobody is signed in or a guest yet") } catch {}
        XCTAssertTrue(requests.isEmpty)

        try await session.verifyCode(email: "test@example.test", code: "123456")
        XCTAssertTrue(store.keepsOrders)
        XCTAssertNil(store.wholeOrders, "Not read yet: one missing wasn't deleted")
        await store.loadOrders()
        XCTAssertEqual(store.orders, [Self.order(Self.first, label: "Desk lamp", note: "Nordic store")])
        XCTAssertEqual(store.wholeOrders, store.orders)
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
        XCTAssertEqual(store.wholeOrders, store.orders)

        // Signing out forgets them.
        session.forceSignOut()
        XCTAssertEqual(store.orders, [])
        XCTAssertNil(store.wholeOrders)
        XCTAssertFalse(store.keepsOrders)
    }

    /// Two reads at once: the first one's answer comes last, and doesn't undo the second one's.
    func testAnOlderReadOfTheOrdersDoesNotReplaceANewerOne() async throws {
        let transport = ParcelOrderTestURLProtocol.transport()
        defer { transport.invalidateAndCancel(); ParcelOrderTestURLProtocol.delay = nil }
        let configuration = ParcelOrderTestURLProtocol.configuration
        let signedIn = try JSONEncoder.deliveryTracker.encode(AuthSession(
            accessToken: "access", tokenType: "bearer", expiresIn: 3600,
            expiresAt: Int(Date().timeIntervalSince1970) + 3600, refreshToken: "refresh",
            user: AuthUser(id: UUID(), email: "test@example.test", isAnonymous: false)
        ))
        nonisolated(unsafe) var reads = 0
        ParcelOrderTestURLProtocol.handler = { request in
            switch request.url?.path {
            case "/auth/v1/verify": return (200, signedIn)
            case "/api/orders":
                reads += 1
                let listed = reads == 1 ? "" : Self.json(Self.first, label: "Desk lamp")
                return (200, Data(#"{"orders":[\#(listed)]}"#.utf8))
            default: return (404, Data(#"{"error":"Not found"}"#.utf8))
            }
        }
        ParcelOrderTestURLProtocol.delay = { $0.url?.path == "/api/orders" && reads == 1 ? 0.5 : 0 }
        let session = SessionStore(configuration: configuration, defaults: defaults, persistence: ShopWaitTestSessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        let store = ParcelStore(configuration: configuration, session: session, localizer: english, transport: transport,
                                device: DeviceParcels(client: .api(configuration: configuration, transport: transport), storage: ShopWaitTestStorage()),
                                deviceNotifications: DeviceNotificationAccess(status: { .denied }, request: {}, register: {}, token: { nil }))
        try await session.verifyCode(email: "test@example.test", code: "123456")

        let older = Task { await store.loadOrders() }
        for _ in 0..<100 where reads == 0 { try await Task.sleep(for: .milliseconds(20)) }
        XCTAssertEqual(reads, 1)
        await store.loadOrders()
        XCTAssertEqual(store.orders.map(\.id), [Self.first])
        await older.value
        XCTAssertEqual(store.orders.map(\.id), [Self.first])
    }

    /// An account's order is archived, restored and deleted as a parcel is: the list reads the archived ones too, an
    /// archive shows at once and comes back if the service refuses, the toast's Undo restores it, a restore past the
    /// account's room is refused in the order's words, and a delete is for good.
    func testTheStoreArchivesRestoresAndDeletesAnAccountsOrder() async throws {
        let transport = ParcelOrderTestURLProtocol.transport()
        defer { transport.invalidateAndCancel() }
        let configuration = ParcelOrderTestURLProtocol.configuration
        let user = AuthUser(id: UUID(), email: "test@example.test", isAnonymous: false)
        let signedIn = try JSONEncoder.deliveryTracker.encode(AuthSession(
            accessToken: "access", tokenType: "bearer", expiresIn: 3600,
            expiresAt: Int(Date().timeIntervalSince1970) + 3600, refreshToken: "refresh", user: user
        ))
        let first = Self.first.uuidString.lowercased(), second = Self.second.uuidString.lowercased()
        nonisolated(unsafe) var archiving = 200
        nonisolated(unsafe) var restoring = 200
        nonisolated(unsafe) var requests: [String] = []
        ParcelOrderTestURLProtocol.handler = { request in
            let path = request.url?.path ?? ""
            if path == "/auth/v1/verify" { return (200, signedIn) }
            let method = request.httpMethod ?? "GET"
            if path.hasPrefix("/api/orders") { requests.append("\(method) \(path)" + (request.url?.query.map { "?\($0)" } ?? "")) }
            switch (method, path) {
            case ("GET", "/api/orders"):
                let listed = [Self.json(Self.first, label: "Desk lamp"),
                              Self.json(Self.second, label: "Rain jacket", archivedAt: "2026-12-09T08:00:00.000Z")]
                return (200, Data(#"{"orders":[\#(listed.joined(separator: ","))]}"#.utf8))
            case ("POST", "/api/orders/\(first)/archive"):
                guard archiving == 200 else { return (archiving, Data(#"{"error":"Unavailable"}"#.utf8)) }
                return (200, Data(Self.json(Self.first, label: "Desk lamp", archivedAt: "2026-12-12T10:00:00.000Z").utf8))
            case ("POST", "/api/orders/\(first)/restore"), ("POST", "/api/orders/\(second)/restore"):
                guard restoring == 200 else { return (409, Data(#"{"error":"Your delivery box has reached its parcel limit"}"#.utf8)) }
                let id = path.contains(first) ? Self.first : Self.second
                return (200, Data(Self.json(id, label: id == Self.first ? "Desk lamp" : "Rain jacket").utf8))
            case ("DELETE", "/api/orders/\(second)"): return (200, Data(#"{"ok":true}"#.utf8))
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
        try await session.verifyCode(email: "test@example.test", code: "123456")
        await store.loadOrders()

        // The archived ones are read with the others, for the archive.
        XCTAssertEqual(requests.last, "GET /api/orders?include=archived")
        XCTAssertEqual(store.orders.map(\.id), [Self.first, Self.second])
        XCTAssertEqual(ParcelOrders.sorted(store.orders).map(\.id), [Self.first])
        XCTAssertEqual(ParcelOrders.archived(store.orders).map(\.id), [Self.second])

        // The service can't be told: it is back on the list, and the reason is thrown.
        archiving = 500
        do { try await store.archiveOrder(Self.first); XCTFail("Refused") } catch {
            XCTAssertEqual(english.errorMessage(error, fallback: "order.archiveFailed"), english.text("order.archiveFailed"))
        }
        XCTAssertEqual(requests.last, "POST /api/orders/\(first)/archive")
        XCTAssertFalse(try XCTUnwrap(store.orders.first).isArchived)
        XCTAssertNil(store.undoOrder)

        // Archived: in the archive as the service dated it, with the toast's Undo.
        archiving = 200
        try await store.archiveOrder(Self.first)
        XCTAssertEqual(store.orders.first?.archivedAt, "2026-12-12T10:00:00.000Z")
        XCTAssertEqual(store.undoOrder?.id, Self.first)
        XCTAssertFalse(try XCTUnwrap(store.undoOrder).isArchived, "Undo brings back the order as it was")
        XCTAssertEqual(ParcelOrders.sorted(store.orders), [])

        // Undo restores it; the toast goes.
        try await store.restoreOrder(Self.first)
        XCTAssertEqual(requests.last, "POST /api/orders/\(first)/restore")
        XCTAssertFalse(try XCTUnwrap(store.orders.first).isArchived)
        XCTAssertNil(store.undoOrder)

        // An account at its limit of open parcels keeps it in the archive, and is told that it is full.
        restoring = 409
        do { try await store.restoreOrder(Self.second); XCTFail("No room") } catch {
            XCTAssertEqual(english.errorMessage(error, fallback: "order.restoreFailed"), english.text("detail.restoreFull"))
        }
        XCTAssertTrue(try XCTUnwrap(store.orders.last).isArchived)

        // Deleted for good from the archive, though a read that passes the deletion on its way still has it.
        let before = requests.count
        let held = ParcelOrderTestURLProtocol.hold("DELETE")
        let deletion = Task { await store.removeOrder(Self.second) }
        try await ParcelOrderTestURLProtocol.untilHeld()
        await store.loadOrders()
        held.signal()
        let deleted = await deletion.value
        XCTAssertTrue(deleted)
        XCTAssertEqual(Array(requests.dropFirst(before)), ["GET /api/orders?include=archived", "DELETE /api/orders/\(second)"])
        XCTAssertEqual(store.orders.map(\.id), [Self.first])

        // A parcel's toast takes the order's place, and the other way round.
        try await store.archiveOrder(Self.first)
        XCTAssertNotNil(store.undoOrder)
        store.undoParcel = Parcel(id: UUID(), trackingNumber: "TESTPARCEL123789", label: "Desk lamp", carrier: .dhl,
                                  createdAt: "2026-12-05T10:00:00Z", syncStatus: .ok, dpdPostcode: nil, notificationsMuted: false)
        XCTAssertNil(store.undoOrder)
        store.undoOrder = store.orders.first
        XCTAssertNil(store.undoParcel)
    }

    // MARK: - The shop's order page

    /// A made-up shop's order page: never a reader's.
    private static let shopPage = URL(string: "https://shop.example/orders/status?token=synthetic")!

    private static func parcelRow(_ id: UUID, extra: String = "") -> String {
        #"{"id":"\#(id.uuidString.lowercased())","tracking_number":"TESTPARCEL123789","label":"Desk lamp","carrier":"dhl","created_at":"2026-12-01T09:00:00Z","sync_status":"ok","notifications_muted":false\#(extra)}"#
    }

    /// The account's parcel says whether Peek keeps the shop's order page for it and where that page has it, and an
    /// order whether it keeps its page; the page's link is answered alone, and only a web page is opened.
    func testAParcelsAndAnOrdersShopPageAndTheShopsStageAreRead() throws {
        let kept = try JSONDecoder.deliveryTracker.decode(Parcel.self, from: Data(Self.parcelRow(Self.first,
            extra: #","from_shop":{"id":null,"name":"Nordic Lamps"},"shop_page":true,"shop_stage":"preparing","shop_stage_at":"2026-12-02T09:00:00.000Z""#).utf8))
        XCTAssertEqual(kept.shopPage, true)
        XCTAssertEqual(kept.shopStage, .preparing)
        XCTAssertEqual(kept.shopStageAt, "2026-12-02T09:00:00.000Z")
        let undated = try JSONDecoder.deliveryTracker.decode(Parcel.self, from: Data(Self.parcelRow(Self.first,
            extra: #","shop_stage":"out_for_delivery""#).utf8))
        XCTAssertEqual(undated.shopStage, .outForDelivery)
        XCTAssertNil(undated.shopStageAt)
        XCTAssertNil(undated.shopPage)
        let plain = try JSONDecoder.deliveryTracker.decode(Parcel.self, from: Data(Self.parcelRow(Self.first).utf8))
        XCTAssertNil(plain.shopPage)
        XCTAssertNil(plain.shopStage)

        let order = try JSONDecoder.deliveryTracker.decode(ParcelOrder.self, from: Data(#"{"id":"\#(Self.first.uuidString.lowercased())","label":"Desk lamp","note":null,"created_at":"2026-12-01T09:00:00.000Z","stage":"preparing","shop_page":true}"#.utf8))
        XCTAssertEqual(order.shopPage, true)
        XCTAssertNil(try JSONDecoder.deliveryTracker.decode(ParcelOrder.self, from: Data(Self.json(Self.first, label: "Desk lamp").utf8)).shopPage)

        let answer = try JSONDecoder.deliveryTracker.decode(ShopPageResponse.self, from: Data(#"{"url":"\#(Self.shopPage.absoluteString)"}"#.utf8))
        XCTAssertEqual(ShopOrderPage.webPage(answer.url), Self.shopPage)
        XCTAssertEqual(ShopOrderPage.webPage("http://shop.example/orders/1")?.host, "shop.example")
        for link in ["", "shop.example/orders/1", "javascript:alert(1)", "mailto:orders@shop.example", "https://", "file:///etc/hosts",
                     "peekdeliverytracker://p/abc"] {
            XCTAssertNil(ShopOrderPage.webPage(link), link)
        }
    }

    /// The shop's word shows while the carrier hasn't scanned the parcel, or whenever the shop cancelled it, in its own
    /// line: "Amazon says: being prepared", "The shop says: …" without a shop. The carrier's stage is left as it is.
    func testTheShopsStageShowsUntilTheCarriersFirstScanAndWheneverTheShopCancelled() {
        func parcel(_ shopStage: OrderStage?, scans: [TrackingStage] = [], marked: Bool = false) -> Parcel {
            var parcel = Parcel(id: UUID(), trackingNumber: "TESTPARCEL123789", label: "Desk lamp", carrier: .dhl,
                                createdAt: "2026-12-01T09:00:00Z", syncStatus: .ok, notificationsMuted: false)
            parcel.shopStage = shopStage
            parcel.trackingEvents = scans.enumerated().map { index, stage in
                TrackingEvent(id: UUID(), packageID: parcel.id, stage: stage, description: stage.rawValue,
                              occurredAt: "2026-12-0\(index + 2)T09:00:00Z")
            }
            if marked { parcel.markedDeliveredAt = "2026-12-09T09:00:00Z" }
            return parcel
        }
        XCTAssertNil(parcel(nil).shopSays, "The shop's page said nothing")
        XCTAssertNil(parcel(nil, scans: [.registered]).shopSays)
        XCTAssertEqual(parcel(.preparing).shopSays, .preparing, "No scan yet")
        XCTAssertEqual(parcel(.shipped, scans: [.pending]).shopSays, .shipped)
        XCTAssertEqual(parcel(.shipped, scans: [.registered]).shopSays, .shipped, "Only the label")
        XCTAssertNil(parcel(.shipped, scans: [.registered, .inTransit]).shopSays, "The carrier has it")
        XCTAssertNil(parcel(.delivered, scans: [.outForDelivery]).shopSays)
        XCTAssertNil(parcel(.preparing, marked: true).shopSays, "Its owner marked it delivered")
        XCTAssertEqual(parcel(.cancelled, scans: [.inTransit]).shopSays, .cancelled, "A cancelled order is said whatever the carrier says")
        XCTAssertEqual(parcel(.cancelled, scans: [.delivered]).shopSays, .cancelled)
        // The carrier's own stage is untouched.
        let cancelled = parcel(.cancelled, scans: [.inTransit])
        XCTAssertEqual(cancelled.currentStage, .inTransit)
        XCTAssertEqual(cancelled.trackingEvents.count, 1)

        XCTAssertEqual(english.shopStageLine(.preparing, shop: Self.amazon), "Amazon says: being prepared")
        XCTAssertEqual(english.shopStageLine(.outForDelivery, shop: nil), "The shop says: out for delivery")
        XCTAssertEqual(english.shopStageLine(.cancelled, shop: FromShop(id: nil, name: "Nordic Lamps")), "Nordic Lamps says: cancelled")
        for stage in OrderStage.allCases {
            XCTAssertNotEqual(english.text("shopStage.\(stage.rawValue)"), "shopStage.\(stage.rawValue)", stage.rawValue)
        }
        english.language = .fr
        XCTAssertEqual(english.shopStageLine(.shipped, shop: nil), "La boutique indique\u{00A0}: expédié")
    }

    /// The parcel's page and the order's page offer the shop's order page in their ••• menu, named by the shop the pill
    /// or the order names, after the carrier's support on a parcel's and after the note on an order's; never on a card.
    func testThePagesMenusOfferTheShopsOrderPageNamedByItsShop() {
        var parcel = Parcel(id: UUID(), trackingNumber: "TESTPARCEL123789", label: "Desk lamp", carrier: .dhl,
                            createdAt: "2026-12-01T09:00:00Z", syncStatus: .ok, notificationsMuted: false)
        parcel.fromShop = Self.amazon
        XCTAssertEqual(ParcelMenuItem.menu(for: parcel, onCard: false, help: "DHL", report: true, shopPage: true), [
            [.rename, .copyTrackingNumber, .changeCarrier, .contactCarrier("DHL"), .shopPage("Amazon"), .reportProblem],
            [.archive], [.delete],
        ])
        XCTAssertEqual(ParcelMenuItem.menu(for: parcel, onCard: false, reader: true, shopPage: true)[0].last, .shopPage("Amazon"))
        XCTAssertEqual(ParcelMenuItem.menu(for: parcel, onCard: false), [[.rename, .copyTrackingNumber, .changeCarrier], [.archive], [.delete]],
                       "Nothing kept: no item")
        XCTAssertEqual(ParcelMenuItem.menu(for: parcel, onCard: true, shopPage: true),
                       ParcelMenuItem.menu(for: parcel, onCard: true), "A card's menu doesn't offer it")
        parcel.fromShop = FromShop(id: nil, name: " ")
        XCTAssertEqual(ParcelMenuItem.menu(for: parcel, onCard: false, shopPage: true)[0].last, .shopPage(nil), "No pill: the shop")

        XCTAssertEqual(english.text(ParcelMenuItem.shopPage("Amazon").titleKey, ParcelMenuItem.shopPage("Amazon").titleValues),
                       "See the order at Amazon")
        XCTAssertEqual(english.text(ParcelMenuItem.shopPage(nil).titleKey, ParcelMenuItem.shopPage(nil).titleValues),
                       "See the order at the shop")
        XCTAssertEqual(ParcelMenuItem.shopPage(nil).symbol, "storefront")
        XCTAssertNil(ParcelMenuItem.shopPage("Amazon").shortcut)
        XCTAssertEqual(english.text("shopPage.failed"), "Couldn’t open the shop’s page. Try again.")

        var order = Self.shopOrder(Self.amazon, stage: .preparing)
        XCTAssertEqual(OrderMenuItem.menu(for: order, onCard: false, shopPage: true),
                       [[.rename, .note(edit: false), .shopPage("Amazon")], [.archive], [.delete]])
        XCTAssertEqual(OrderMenuItem.menu(for: order, onCard: false), [[.rename, .note(edit: false)], [.archive], [.delete]])
        XCTAssertEqual(OrderMenuItem.menu(for: order, onCard: true, shopPage: true), [[.open], [.archive], [.delete]])
        order.fromShop = nil
        XCTAssertEqual(OrderMenuItem.menu(for: order, onCard: false, shopPage: true)[0].last, .shopPage(nil))
        XCTAssertEqual(english.text(OrderMenuItem.shopPage("Temu").titleKey, OrderMenuItem.shopPage("Temu").titleValues),
                       "See the order at Temu")
        XCTAssertEqual(english.text(OrderMenuItem.shopPage(nil).titleKey, OrderMenuItem.shopPage(nil).titleValues),
                       "See the order at the shop")
        XCTAssertEqual(OrderMenuItem.shopPage(nil).symbol, ParcelMenuItem.shopPage(nil).symbol)
        XCTAssertNil(OrderMenuItem.shopPage(nil).shortcut)
    }

    /// The menu opened offering the shop's page counts each time, the item pressed counts how it went, and the stage's
    /// line once for each parcel while the app runs: at the spot `parcel` or `order`, by the shop Peek knows, else
    /// `other`. The link itself is in no count.
    func testTheShopsPageAndStageAreCountedBySpotAndShop() async throws {
        ShopShown.reset()
        defer { ShopShown.reset() }
        var sent: [String] = []
        let send: ShopOrderPage.Send = { action, outcome, spot, reason in
            sent.append([action, outcome?.rawValue, spot, reason].compactMap { $0 }.joined(separator: " "))
        }
        XCTAssertEqual(ShopOrderPage.reason(Self.amazon), "amazon")
        XCTAssertEqual(ShopOrderPage.reason(FromShop(id: nil, name: "Nordic Lamps")), "other")
        XCTAssertEqual(ShopOrderPage.reason(nil), "other")

        ShopOrderPage.shown(.parcel, shop: Self.amazon, send: send)
        ShopOrderPage.shown(.parcel, shop: Self.amazon, send: send)
        ShopOrderPage.shown(.order, shop: nil, send: send)

        var browsed: [URL] = []
        try await ShopOrderPage.open(.parcel, shop: Self.amazon, read: { Self.shopPage }, browse: { browsed.append($0); return true }, send: send)
        do {
            try await ShopOrderPage.open(.order, shop: nil, read: { throw DeliveryAPIError.serviceFailed(404) },
                                         browse: { browsed.append($0); return true }, send: send)
            XCTFail("No page kept")
        } catch {}
        do {
            try await ShopOrderPage.open(.parcel, shop: FromShop(id: .vinted, name: "Vinted"), read: { Self.shopPage },
                                         browse: { _ in false }, send: send)
            XCTFail("The browser didn't take it")
        } catch { XCTAssertTrue(error is ShopOrderPage.NotOpened) }
        do {
            try await ShopOrderPage.open(.order, shop: Self.amazon, read: { throw CancellationError() }, browse: { _ in true }, send: send)
            XCTFail("Cancelled")
        } catch { XCTAssertTrue(error.isCancellation) }
        XCTAssertEqual(browsed, [Self.shopPage])

        let id = UUID()
        ShopOrderPage.stageShown(id, shop: Self.amazon, send: send)
        ShopOrderPage.stageShown(id, shop: Self.amazon, send: send)
        ShopOrderPage.stageShown(UUID(), shop: nil, send: send)
        XCTAssertTrue(ShopShown.take("shop-badge-page-shown", id), "The badge's count is its own")

        XCTAssertEqual(sent, [
            "shop-page-shown parcel amazon", "shop-page-shown parcel amazon", "shop-page-shown order other",
            "shop-page-open success parcel amazon", "shop-page-open error order other", "shop-page-open error parcel vinted",
            "shop-stage-shown amazon", "shop-stage-shown other",
        ])
        XCTAssertFalse(sent.contains { $0.contains("shop.example") })

        let catalog = try XCTUnwrap(AnalyticsCatalog.bundled)
        XCTAssertTrue(Set(catalog.actions).isSuperset(of: ["shop-page-shown", "shop-page-open", "shop-stage-shown"]))
        // Reading the page is counted where it is pressed, never by the route.
        XCTAssertNil(catalog.event(path: "/api/packages/\(Self.first.uuidString.lowercased())/shop-page", method: "GET", body: nil))
        XCTAssertNil(catalog.event(path: "/api/orders/\(Self.first.uuidString.lowercased())/shop-page", method: "GET", body: nil))
    }

    /// Only the account's own parcels and orders offer the shop's page: not before signing in, nor one off the list, nor
    /// one with no page kept. The link is asked of the service as the item is pressed, for that parcel or order alone.
    func testOnlyTheAccountsOwnParcelsAndOrdersOfferTheShopsPageWhichIsReadAsItIsPressed() async throws {
        let transport = ParcelOrderTestURLProtocol.transport()
        defer { transport.invalidateAndCancel() }
        let configuration = ParcelOrderTestURLProtocol.configuration
        let user = AuthUser(id: UUID(), email: "test@example.test", isAnonymous: false)
        let signedIn = try JSONEncoder.deliveryTracker.encode(AuthSession(
            accessToken: "access", tokenType: "bearer", expiresIn: 3600,
            expiresAt: Int(Date().timeIntervalSince1970) + 3600, refreshToken: "refresh", user: user
        ))
        let kept = Self.first, plain = Self.second, order = UUID()
        let page = Self.shopPage.absoluteString
        nonisolated(unsafe) var answer = (200, Data(#"{"url":"\#(page)"}"#.utf8))
        nonisolated(unsafe) var asked: [String] = []
        ParcelOrderTestURLProtocol.handler = { request in
            let path = request.url?.path ?? ""
            if path == "/auth/v1/verify" { return (200, signedIn) }
            let method = request.httpMethod ?? "GET"
            if path.hasSuffix("/shop-page") { asked.append("\(method) \(path)") }
            switch (method, path) {
            case ("GET", "/api/packages"):
                let rows = [Self.parcelRow(kept, extra: #","from_shop":{"id":"amazon","name":"Amazon"},"shop_page":true,"shop_stage":"preparing""#),
                            Self.parcelRow(plain)]
                return (200, Data(#"{"packages":[\#(rows.joined(separator: ","))]}"#.utf8))
            case ("GET", "/api/orders"):
                return (200, Data(#"{"orders":[{"id":"\#(order.uuidString.lowercased())","label":"Desk lamp","note":null,"created_at":"2026-12-01T09:00:00.000Z","shop_page":true}]}"#.utf8))
            case ("GET", "/api/packages/\(kept.uuidString.lowercased())/shop-page"),
                 ("GET", "/api/orders/\(order.uuidString.lowercased())/shop-page"):
                return answer
            case ("GET", "/api/shop-waits"): return (200, Data(#"{"shop_waits":[]}"#.utf8))
            default: return (404, Data(#"{"error":"Not found"}"#.utf8))
            }
        }
        let session = SessionStore(configuration: configuration, defaults: defaults, persistence: ShopWaitTestSessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        let store = ParcelStore(configuration: configuration, session: session, localizer: english, transport: transport,
                                device: DeviceParcels(client: .api(configuration: configuration, transport: transport), storage: ShopWaitTestStorage()),
                                deviceNotifications: DeviceNotificationAccess(status: { .denied }, request: {}, register: {}, token: { nil }))

        var outsider = try JSONDecoder.deliveryTracker.decode(Parcel.self, from: Data(Self.parcelRow(kept, extra: #","shop_page":true"#).utf8))
        XCTAssertFalse(store.offersShopPage(outsider), "Nobody is signed in")
        do { _ = try await store.shopPage(for: outsider); XCTFail("Not offered") } catch {}
        XCTAssertTrue(asked.isEmpty)

        try await session.verifyCode(email: "test@example.test", code: "123456")
        await store.load()
        await store.loadOrders()
        let parcel = try XCTUnwrap(store.parcels.first { $0.id == kept })
        XCTAssertTrue(store.offersShopPage(parcel))
        XCTAssertFalse(store.offersShopPage(try XCTUnwrap(store.parcels.first { $0.id == plain })), "No page kept")
        outsider.id = UUID()
        XCTAssertFalse(store.offersShopPage(outsider), "Not one of the account's")
        let keptOrder = try XCTUnwrap(store.orders.first)
        XCTAssertTrue(store.offersShopPage(keptOrder))
        var plainOrder = keptOrder
        plainOrder.shopPage = nil
        XCTAssertFalse(store.offersShopPage(plainOrder))

        let parcelPage = try await store.shopPage(for: parcel)
        XCTAssertEqual(parcelPage, Self.shopPage)
        let orderPage = try await store.shopPage(for: keptOrder)
        XCTAssertEqual(orderPage, Self.shopPage)
        XCTAssertEqual(asked, ["GET /api/packages/\(kept.uuidString.lowercased())/shop-page",
                               "GET /api/orders/\(order.uuidString.lowercased())/shop-page"])

        // None kept any more (404), or a link that is no web page: nothing to open.
        answer = (404, Data(#"{"error":"No shop page is kept for this parcel"}"#.utf8))
        do { _ = try await store.shopPage(for: parcel); XCTFail("None kept") } catch { XCTAssertFalse(error.isCancellation) }
        answer = (200, Data(#"{"url":"javascript:alert(1)"}"#.utf8))
        do { _ = try await store.shopPage(for: keptOrder); XCTFail("Not a web page") } catch {
            guard case DeliveryAPIError.invalidResponse = error else { return XCTFail("\(error)") }
        }

        // Signed out, the parcels and orders go, and nothing is offered.
        session.forceSignOut()
        XCTAssertFalse(store.offersShopPage(parcel))
    }

    // MARK: - A shop link kept as an order

    /// Keeping a wait for a link that gives its order but no parcel yet answers that order beside its wait: the order
    /// shows with the account's orders at once, after the others, as an order kept by hand does, and the wait nowhere; an
    /// order this app can't read drops out. An answer without orders leaves them as they are.
    func testAShopLinkKeptAsAnOrderShowsWithTheOrdersAtOnce() async throws {
        let transport = ParcelOrderTestURLProtocol.transport()
        defer { transport.invalidateAndCancel() }
        let configuration = ParcelOrderTestURLProtocol.configuration
        let user = AuthUser(id: UUID(), email: "test@example.test", isAnonymous: false)
        let signedIn = try JSONEncoder.deliveryTracker.encode(AuthSession(
            accessToken: "access", tokenType: "bearer", expiresIn: 3600,
            expiresAt: Int(Date().timeIntervalSince1970) + 3600, refreshToken: "refresh", user: user
        ))
        let earlier = UUID(), kept = UUID(), unreadable = UUID(), wait = UUID()
        func order(_ id: UUID, _ label: String, stage: String = "preparing") -> String {
            #"{"id":"\#(id.uuidString.lowercased())","label":"\#(label)","note":null,"created_at":"2026-12-01T09:00:00.000Z","#
                + #""from_shop":{"name":"Example Shop"},"stage":"\#(stage)"}"#
        }
        func waiting(_ id: UUID, _ label: String, order: UUID? = nil) -> String {
            #"{"id":"\#(id.uuidString.lowercased())","platform":"parcellab","platform_name":"parcelLab","shop_name":"Example Shop","label":"\#(label)","#
                + #""created_at":"2026-12-01T09:00:00.000Z","expires_at":"2026-12-15T09:00:00.000Z","expired_at":null"#
                + (order.map { #","order_id":"\#($0.uuidString.lowercased())""# } ?? "") + "}"
        }
        let asOrder = #"{"shop_waits":[\#(waiting(UUID(), "Wool coat", order: kept))],"#
            + #""orders":[\#(order(kept, "Wool coat")),\#(order(unreadable, "Scarf", stage: "teleported"))]}"#
        let asWait = #"{"shop_waits":[\#(waiting(wait, "Boots"))]}"#
        nonisolated(unsafe) var answer = asOrder
        nonisolated(unsafe) var keeping = 0
        ParcelOrderTestURLProtocol.handler = { request in
            let path = request.url?.path ?? ""
            if path == "/auth/v1/verify" { return (200, signedIn) }
            switch (request.httpMethod ?? "GET", path) {
            case ("GET", "/api/packages"): return (200, Data(#"{"packages":[]}"#.utf8))
            // The service lists the order it kept, as the list's reads after a wait kept find it.
            case ("GET", "/api/orders"):
                let listed = [order(earlier, "Desk lamp")] + (keeping > 0 ? [order(kept, "Wool coat")] : [])
                return (200, Data(#"{"orders":[\#(listed.joined(separator: ","))]}"#.utf8))
            case ("POST", "/api/shop-waits"):
                keeping += 1
                return (200, Data(answer.utf8))
            case ("GET", "/api/shop-waits"): return (200, Data(#"{"shop_waits":[]}"#.utf8))
            default: return (404, Data(#"{"error":"Not found"}"#.utf8))
            }
        }

        // Read as the answer comes: the waits alone for the list's reads, the orders too for a wait kept.
        let read = try ShopWaitsOffer.read(Data(asOrder.utf8))
        XCTAssertEqual(read.waits.map(\.orderID), [kept])
        XCTAssertEqual(read.orders.map(\.id), [kept], "An order this app can't read drops out")
        XCTAssertEqual(read.orders.first?.fromShop?.name, "Example Shop")
        XCTAssertEqual(try ShopWaitsOffer.read(Data(asWait.utf8)).orders, [], "No orders in the answer")
        XCTAssertEqual(try ShopWaitsOffer.read(Data(#"{"shop_waits":[],"orders":null}"#.utf8)).orders, [])
        XCTAssertEqual(try ShopWaitsOffer.decode(Data(asWait.utf8)).map(\.id), [wait])

        let session = SessionStore(configuration: configuration, defaults: defaults, persistence: ShopWaitTestSessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        let store = ParcelStore(configuration: configuration, session: session, localizer: english, transport: transport,
                                device: DeviceParcels(client: .api(configuration: configuration, transport: transport), storage: ShopWaitTestStorage()),
                                deviceNotifications: DeviceNotificationAccess(status: { .denied }, request: {}, register: {}, token: { nil }))
        try await session.verifyCode(email: "test@example.test", code: "123456")
        await store.load()
        await store.loadOrders()
        XCTAssertEqual(store.orders.map(\.id), [earlier])

        let link = "https://track.example/orders/status?token=synthetic"
        let keptIDs = try await store.keepShopWait(link, label: "Wool coat")
        XCTAssertEqual(keptIDs, [kept], "The list shows it, whatever it was searched for")
        XCTAssertEqual(keeping, 1)
        XCTAssertEqual(store.orders.map(\.id), [earlier, kept], "The order shows at once, after the others")
        XCTAssertEqual(store.orders.last?.label, "Wool coat")
        XCTAssertTrue(store.shopWaits.waits.isEmpty, "No wait for a link kept as its order")

        // Kept again, it shows once.
        try await store.keepShopWait(link, label: "Wool coat")
        XCTAssertEqual(store.orders.map(\.id), [earlier, kept])

        // A link that waits leaves the orders alone.
        answer = asWait
        try await store.keepShopWait(link, label: "Boots")
        XCTAssertEqual(keeping, 3)
        XCTAssertEqual(store.orders.map(\.id), [earlier, kept])
        XCTAssertEqual(store.shopWaits.waits.map(\.id), [wait], "The wait shows at once")
    }
}

/// Add's other ways under its button (docs/ARCHITECTURE.md): which chips show, on their rows' terms in Settings; what a
/// press does and asks of Settings; and how the row and its presses are counted.
@MainActor
final class AddWaysTests: XCTestCase {
    private static let account = UUID(uuidString: "5D1C8E3A-7B42-4F69-A0E5-92C6B1D74F38")!
    private static let other = UUID(uuidString: "E48B2F16-C93A-4D07-B5E1-3A7F60D9C2B5")!

    /// Shops where Import from shops is offered; Emails and ChatGPT for an account from the first frame, as Settings'
    /// rows show, until the server answers 404 for that account, and for a guest who can sign in; none in the demo's
    /// place, where nothing is offered.
    func testTheChipsShowWhereSettingsShowsTheirRows() {
        let ways = AddWays()
        XCTAssertEqual(ways.shown(shops: true, account: Self.account, guest: false), [.shops, .emails, .chatgpt])
        XCTAssertEqual(ways.shown(shops: false, account: Self.account, guest: false), [.emails, .chatgpt])

        ways.answered(.emails, account: Self.account, offered: false)
        XCTAssertEqual(ways.shown(shops: true, account: Self.account, guest: false), [.shops, .chatgpt], "404: the row goes, and the chip")
        XCTAssertEqual(ways.shown(shops: false, account: Self.other, guest: false), [.emails, .chatgpt], "Only for that account")
        ways.answered(.chatgpt, account: Self.account, offered: false)
        XCTAssertEqual(ways.shown(shops: false, account: Self.account, guest: false), [], "No chip, no row")
        XCTAssertEqual(ways.shown(shops: true, account: Self.account, guest: false), [.shops])
        ways.answered(.emails, account: Self.account, offered: true)
        ways.answered(.emails, account: Self.account, offered: true)
        XCTAssertEqual(ways.shown(shops: false, account: Self.account, guest: false), [.emails], "An offer brings it back")

        XCTAssertEqual(ways.shown(shops: true, account: nil, guest: true), [.shops, .emails, .chatgpt], "A guest who can sign in")
        XCTAssertEqual(ways.shown(shops: true, account: nil, guest: false), [.shops], "Nobody to sign in")
        XCTAssertEqual(ways.shown(shops: false, account: nil, guest: false), [])
    }

    /// A chip asks Settings for its page, which Settings opens once its row shows there, and only once; one asked for over
    /// a minute ago is let go.
    func testAChipAsksSettingsForItsPageWhichItOpensOnceItsRowShows() {
        let ways = AddWays()
        XCTAssertNil(ways.waiting { _ in true })
        ways.ask(.emails)
        XCTAssertNil(ways.waiting { $0 != .emails }, "Its row doesn't show yet: the ask waits")
        XCTAssertEqual(ways.asked?.way, .emails)
        XCTAssertEqual(ways.waiting { $0 == .emails }, .emails)
        XCTAssertEqual(ways.take(), .emails)
        XCTAssertNil(ways.asked)
        XCTAssertNil(ways.take(), "Taken once")

        for way in AddWay.allCases {
            ways.ask(way)
            XCTAssertEqual(ways.take(), way)
        }
        ways.ask(.chatgpt, now: Date().addingTimeInterval(-61))
        XCTAssertNil(ways.take(), "Too old")
        XCTAssertNil(ways.asked)
    }

    /// Each chip opens its page; a guest's Emails or ChatGPT opens sign-in first, Shops its page. Each press is counted
    /// by what it did (`spot`) and by chip (`reason`).
    func testAPressOpensItsPageOrSignInForAGuestAndIsCountedByChipAndSpot() throws {
        var sent: [String] = []
        let send = { (name: String, spot: String, reason: String) in sent.append("\(name) \(spot) \(reason)") }
        XCTAssertEqual(AddWay.allCases.map { AddWays.press($0, signedIn: true, send: send) }, [.page, .page, .page])
        XCTAssertEqual(AddWay.allCases.map { AddWays.press($0, signedIn: false, send: send) }, [.page, .signIn, .signIn])
        XCTAssertEqual(sent, ["add-ways-open page shops", "add-ways-open page emails", "add-ways-open page chatgpt",
                              "add-ways-open page shops", "add-ways-open sign-in emails", "add-ways-open sign-in chatgpt"])

        // The first open's chips are counted apart from Add's.
        sent = []
        XCTAssertEqual(AddWays.press(.emails, signedIn: false, name: "welcome-ways-open", send: send), .signIn)
        XCTAssertEqual(AddWays.press(.shops, signedIn: false, name: "welcome-ways-open", send: send), .page)
        XCTAssertEqual(sent, ["welcome-ways-open sign-in emails", "welcome-ways-open page shops"])

        let catalog = try XCTUnwrap(AnalyticsCatalog.bundled)
        XCTAssertTrue(Set(catalog.actions).isSuperset(of: ["add-ways-shown", "add-ways-open", "welcome-ways-shown", "welcome-ways-open"]))
    }

    /// The row is counted once each time Add opens with it, not as it draws again or its chips change; not where none shows.
    func testTheRowIsCountedOnceEachTimeAddOpensWithIt() {
        var sent: [String] = []
        let send = { (name: String) in sent.append(name) }
        var already = false
        AddWays.counted([], already: &already, send: send)
        XCTAssertEqual(sent, [])
        XCTAssertFalse(already)
        AddWays.counted([.shops], already: &already, send: send)
        AddWays.counted([.shops, .emails, .chatgpt], already: &already, send: send)
        XCTAssertEqual(sent, ["add-ways-shown"])

        var next = false
        AddWays.counted([.emails], already: &next, send: send)
        XCTAssertEqual(sent, ["add-ways-shown", "add-ways-shown"], "Add opened again")

        var welcome = false
        AddWays.counted([.emails, .chatgpt], already: &welcome, name: "welcome-ways-shown", send: send)
        AddWays.counted([.shops, .emails, .chatgpt], already: &welcome, name: "welcome-ways-shown", send: send)
        XCTAssertEqual(sent.last, "welcome-ways-shown", "The first open's own, once")
        XCTAssertEqual(sent.count, 3)
    }

    /// In every language the three chips fit on one row under the button: with their symbols on the largest iPhone, and
    /// at least as words alone on the narrowest, as does the line over them.
    func testTheChipsFitOnOneRowUnderTheButtonInEveryLanguage() throws {
        let suite = "add-ways-tests-\(UUID().uuidString)"
        let defaults = try XCTUnwrap(UserDefaults(suiteName: suite))
        defer { defaults.removePersistentDomain(forName: suite) }
        let localizer = Localizer(defaults: defaults, systemUses24HourTime: { true })
        // The button's width, inside its margins, on the narrowest iPhone and on the largest.
        let narrowest = 375 - 40, largest = 440 - 40
        func width(_ view: some View, _ language: AppLanguage) throws -> Int {
            let renderer = ImageRenderer(content: view.fixedSize().environmentObject(localizer))
            renderer.scale = 1
            let image = try XCTUnwrap(renderer.cgImage, language.rawValue)
            XCTAssertLessThan(image.height, 40, "\(language.rawValue): one line")
            return image.width
        }
        for language in AppLanguage.allCases {
            localizer.language = language
            let ways = AddWay.allCases
            XCTAssertLessThanOrEqual(try width(AddWayChips(ways: ways) { _ in }, language), largest, language.rawValue)
            XCTAssertLessThanOrEqual(try width(AddWayChips(ways: ways, symbols: false) { _ in }, language), narrowest, language.rawValue)
            XCTAssertLessThanOrEqual(try width(Text(localizer.text("add.ways.title")).font(.footnote), language), narrowest, language.rawValue)
        }
        localizer.language = .en
        XCTAssertLessThanOrEqual(try width(AddWayChips(ways: AddWay.allCases) { _ in }, .en), narrowest, "English keeps its symbols")

        let renderer = ImageRenderer(content: AddWaysRow(ways: AddWay.allCases) { _ in }.frame(width: CGFloat(largest)).environmentObject(localizer))
        renderer.scale = 2
        let attachment = XCTAttachment(image: try XCTUnwrap(renderer.uiImage))
        attachment.name = "add-ways"
        add(attachment)
    }
}

final class ParcelOrderTestURLProtocol: URLProtocol {
    nonisolated(unsafe) static var handler: ((URLRequest) -> (Int, Data))?
    /// Seconds an answer takes to arrive, asked once the handler gave it; none when nil.
    nonisolated(unsafe) static var delay: ((URLRequest) -> TimeInterval)?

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

    nonisolated(unsafe) private static var held: (method: String, until: DispatchSemaphore)?

    /// Holds the next `method` of the orders until what this answers is signalled, while other requests go on.
    static func hold(_ method: String) -> DispatchSemaphore {
        let until = DispatchSemaphore(value: 0)
        held = (method, until)
        return until
    }

    static func untilHeld() async throws {
        for _ in 0..<100 where held != nil { try await Task.sleep(for: .milliseconds(20)) }
        XCTAssertNil(held)
    }

    override func startLoading() {
        guard let held = Self.held, request.httpMethod == held.method, request.url?.path.hasPrefix("/api/orders") == true else { return answer() }
        Self.held = nil
        nonisolated(unsafe) let loading = self
        DispatchQueue.global().async {
            held.until.wait()
            loading.answer()
        }
    }

    private func answer() {
        let (status, data) = Self.handler?(request) ?? (500, Data())
        // A request that never gets its answer.
        guard status != 0 else { return }
        let delay = Self.delay?(request) ?? 0
        guard delay > 0 else { return answer(status, data) }
        nonisolated(unsafe) let loading = self
        DispatchQueue.global().asyncAfter(deadline: .now() + delay) { loading.answer(status, data) }
    }
    private func answer(_ status: Int, _ data: Data) {
        client?.urlProtocol(self, didReceive: HTTPURLResponse(url: request.url!, statusCode: status, httpVersion: nil,
                                                              headerFields: ["Content-Type": "application/json"])!, cacheStoragePolicy: .notAllowed)
        client?.urlProtocol(self, didLoad: data)
        client?.urlProtocolDidFinishLoading(self)
    }
    override func stopLoading() {}
}

private extension Parcel {
    func with(shop: FromShop?) -> Parcel {
        var parcel = self
        parcel.fromShop = shop
        return parcel
    }
}
