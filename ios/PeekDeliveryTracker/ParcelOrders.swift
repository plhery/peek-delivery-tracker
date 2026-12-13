import Foundation

/// An order the reader keeps before the shop sends its tracking number: a name and a note, on the list after the parcels
/// on their way and the waits for shops, a card each that opens the order's page. Adding its number, on that page or
/// through Add, turns it into a parcel with its name and note.
/// An account keeps them on the service (`/api/orders`), a guest on this device (`DeviceOrders`); the demo has none. The
/// web's are `src/components/orders/OrderCards.tsx`, `src/lib/parcelOrdersApi.ts` and, a guest's, `src/peek/deviceOrders.ts`.
enum ParcelOrders {
    static let labelLimit = 80
    static let noteLimit = 1000

    /// Whether Add keeps an order by its name rather than add a parcel: where orders are kept, when it isn't adding an
    /// order's number and no number is typed.
    static func keepsOrder(keepsOrders: Bool, addingNumberTo order: ParcelOrder?, input: String) -> Bool {
        keepsOrders && order == nil && input.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty
    }

    /// Whether Add's tracking field says "Optional": where a name alone is kept, adding a parcel.
    static func numberOptional(keepsOrders: Bool, addingNumberTo order: ParcelOrder?) -> Bool {
        keepsOrders && order == nil
    }

    /// Whether Add's button can be pressed, while nothing is saving. With no number typed where a name alone is kept,
    /// a name keeps an order, and the button is off only while both fields are empty; otherwise it waits for a
    /// number Add can save (`canSave`).
    static func canAdd(keepsOrders: Bool, addingNumberTo order: ParcelOrder?, label: String, input: String,
                       canSave: Bool) -> Bool {
        if keepsOrder(keepsOrders: keepsOrders, addingNumberTo: order, input: input) {
            return !label.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty
        }
        return canSave
    }

    /// The orders as the list shows them: those still to come, then those their shop delivered or cancelled, each in
    /// the order kept.
    static func sorted(_ orders: [ParcelOrder]) -> [ParcelOrder] {
        orders.filter { !$0.settled } + orders.filter(\.settled)
    }
}

extension ParcelOrder {
    /// Its shop delivered or cancelled it: nothing more to wait for.
    var settled: Bool { stage == .delivered || stage == .cancelled }

    /// The key of the words saying where it stands: the stage its shop or an assistant gave, else none
    /// (`ParcelOrder.status`).
    var stageKey: String? {
        switch stage {
        case .preparing: "order.stage.preparing"
        case .shipped: "order.stage.shipped"
        case .outForDelivery: "stage.out_for_delivery"
        case .delivered: "stage.delivered"
        case .cancelled: "order.stage.cancelled"
        case .ordered, nil: nil
        }
    }

    /// Where it stands, as the web's `orderStatus` says it: its stage, else waiting for its shop to ship, or for a number.
    @MainActor func status(localizer: Localizer) -> String {
        if let stageKey { return localizer.text(stageKey) }
        if let shop = fromShop?.name { return localizer.text("shopWait.status", ["shop": shop]) }
        return localizer.text("order.status")
    }

    /// How far an order's page draws the track: a parcel's stage once its shop has sent it, else none.
    var trackStage: TrackingStage? {
        switch stage {
        case .shipped: .inTransit
        case .outForDelivery: .outForDelivery
        case .delivered: .delivered
        default: nil
        }
    }

    /// The day it was ordered, as the reader's calendar writes it; nil when unknown.
    @MainActor func orderedDay(localizer: Localizer, now: Date = Date()) -> String? {
        orderedOn.flatMap { DateParser.deliveryDate($0) }.map { localizer.shortDate($0, now: now) }
    }
}

extension Parcel {
    /// The shop it was bought from, said under its name ("From Amazon"), unless the name says it already
    /// ("Amazon order"), as the web's `ParcelCard` has it.
    func shownShop(name: String) -> FromShop? {
        guard let shop = fromShop, !shop.name.isEmpty,
              !name.lowercased().contains(shop.name.lowercased()) else { return nil }
        return shop
    }
}

/// Counts an order's card in its shop's colours (`shop-order-shown`) or a parcel card's line naming its shop
/// (`shop-line-shown`) as the list shows it: once for each order or parcel while the app runs, by shop. Pressing the
/// card counts `shop-order-open` or `shop-line-open`. The web's is `src/lib/shopShown.ts`.
@MainActor
enum ShopShown {
    private static var counted = Set<String>()

    /// What a shop is counted under: the shop Peek knows, else `other`.
    static func reason(_ shop: FromShop) -> String { shop.id?.rawValue ?? "other" }

    /// Whether `id`'s card counts as shown for `action`: the first time while the app runs.
    static func take(_ action: String, _ id: UUID) -> Bool {
        counted.insert("\(action):\(id)").inserted
    }

    static func shown(_ action: String, _ id: UUID, shop: FromShop?) {
        guard let shop, take(action, id) else { return }
        DeliveryAnalytics.shared.action(action, reason: reason(shop))
    }

    static func opened(_ action: String, shop: FromShop?) {
        guard let shop else { return }
        DeliveryAnalytics.shared.action(action, reason: reason(shop))
    }

    /// Forgets what was counted, for tests.
    static func reset() { counted.removeAll() }
}

/// What a shop's import tells Peek of an order kept without a number: the shop's name, the day it was placed and its
/// stage, which `POST /api/orders` takes as `shop`, `ordered_on` and `stage`.
struct ShopOrderDetails: Equatable, Sendable {
    var shop: String
    var orderedOn: String?
    var stage: OrderStage
}

/// The body of `POST /api/orders` that keeps an order: its name, and what a shop's import knows of it. The generated
/// request would send `ordered_on` as `orderedOn`.
struct ParcelOrderKeep: Encodable {
    let label: String
    var details: ShopOrderDetails?

    private enum CodingKeys: String, CodingKey {
        case label, shop, stage
        case orderedOn = "ordered_on"
    }

    func encode(to encoder: any Encoder) throws {
        var container = encoder.container(keyedBy: CodingKeys.self)
        try container.encode(label, forKey: .label)
        guard let details else { return }
        try container.encode(details.shop, forKey: .shop)
        try container.encodeIfPresent(details.orderedOn, forKey: .orderedOn)
        try container.encode(details.stage, forKey: .stage)
    }
}

/// The orders a guest keeps on this iPhone, oldest first, beside the parcels it follows without an account: a name and
/// a note each, in the app's settings for this server and nowhere else, never sent to the public routes. They take the
/// device's room with its parcels, a hundred in all, as on the web (`MAX_RECENTS`). Adding the number is the guest's
/// lookup like any other, whose parcel takes the order's name and note; each start of an account brings them into it
/// (`POST /api/orders` with `from_device`), and keeps here the ones it has no room for.
struct DeviceOrders {
    /// The parcels and orders a device keeps in all.
    static let room = 100

    private let key: String
    private let defaults: UserDefaults

    /// `suffix`: the server's `AppConfiguration.storageSuffix`, as for the device's parcels.
    init(suffix: String = "", defaults: UserDefaults = .standard) {
        key = "sdt.deviceOrders.v1" + suffix
        self.defaults = defaults
    }

    private struct Row: Codable {
        let id: UUID
        let name: String
        let note: String?
        let createdAt: String
    }

    private struct Readable: Decodable {
        let row: Row?
        init(from decoder: any Decoder) throws { row = try? Row(from: decoder) }
    }

    /// The orders kept, oldest first. One that can't be read, or has no name left, is left out.
    func load() -> [ParcelOrder] {
        guard let data = defaults.data(forKey: key),
              let rows = try? JSONDecoder().decode([Readable].self, from: data) else { return [] }
        return rows.compactMap(\.row).compactMap { row in
            ParcelLinkWords.cleanName(row.name).map {
                ParcelOrder(id: row.id, label: $0, note: Self.note(row.note), createdAt: row.createdAt)
            }
        }
    }

    func save(_ orders: [ParcelOrder]) {
        guard !orders.isEmpty else { defaults.removeObject(forKey: key); return }
        let rows = orders.map { Row(id: $0.id, name: $0.label, note: $0.note, createdAt: $0.createdAt) }
        if let data = try? JSONEncoder().encode(rows) { defaults.set(data, forKey: key) }
    }

    /// Words that can name an order, as the web's front door takes them (`orderName`): one line, short enough for a name,
    /// and not a link; then trimmed, without control characters and with single spaces. Nil for anything else.
    static func name(_ text: String) -> String? {
        let typed = text.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !typed.isEmpty, !typed.contains(where: \.isNewline), typed.utf16.count <= ParcelLinkWords.nameLimit,
              !typed.contains("://"), !typed.lowercased().hasPrefix("www.") else { return nil }
        return ParcelLinkWords.cleanName(typed)
    }

    /// A note as an order keeps it: trimmed and at most 1000 characters; a blank one is none.
    static func note(_ text: String?) -> String? {
        text?.trimmingCharacters(in: .whitespacesAndNewlines).nonEmpty.map { String($0.prefix(ParcelOrders.noteLimit)) }
    }
}

/// The body of `POST /api/orders` that brings a guest's order into the account: `from_device` makes it moved rather
/// than kept, for the server's count and the analytics, which the generated request would send as `fromDevice`.
struct ParcelOrderMove: Encodable {
    let label: String
    let note: String?

    private enum CodingKeys: String, CodingKey {
        case label, note
        case fromDevice = "from_device"
    }

    func encode(to encoder: any Encoder) throws {
        var container = encoder.container(keyedBy: CodingKeys.self)
        try container.encode(label, forKey: .label)
        try container.encodeIfPresent(note, forKey: .note)
        try container.encode(true, forKey: .fromDevice)
    }
}

/// What an order's page does with the text in its number field. A number Add would save as it stands, with nothing to
/// choose or give, is added to the order at once; anything more opens Add on the order with the text in it: several
/// numbers, a shop's order number, a number of Amazon's, a pickup code or a placeholder, a number whose check digit
/// is off, a carrier that asks for a postcode, a phone's digits or its own link, a shop link, or no number at all.
enum OrderNumberEntry: Equatable {
    case direct(trackingNumber: String, carrier: CarrierID, trackingURL: String?)
    case sheet

    @MainActor static func reading(_ input: String, demo: Bool, catalog: CarrierCatalog = .shared) -> OrderNumberEntry {
        let text = input.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !text.isEmpty, catalog.numbers(in: text).isEmpty, catalog.order(in: text) == nil else { return .sheet }
        let parsed = catalog.read(text)
        let number = CarrierCatalog.normalize(parsed.trackingNumber)
        guard !number.isEmpty,
              !catalog.isAmazonTrackingNumber(parsed.trackingNumber),
              !catalog.requiresAmazonAccount(parsed.carrier, trackingNumber: parsed.trackingNumber),
              !CarrierCatalog.isPickupCode(number),
              demo || !CarrierCatalog.isPlaceholderNumber(number),
              catalog.checkDigitTrouble(number) == nil else { return .sheet }
        var trackingURL: String?
        for requirement in catalog.requirements(for: parsed.carrier, trackingNumber: parsed.trackingNumber) {
            switch requirement.field {
            case .trackingURL:
                // The carrier reads its own page: the link pasted is it.
                let value = requirement.normalizedValue(parsed.trackingURL ?? "")
                guard requirement.accepts(value), let url = URL(string: value), url.scheme == "https", url.host != nil
                else { return .sheet }
                trackingURL = parsed.trackingURL
            case .dpdPostcode, .phoneDigits:
                return .sheet
            }
        }
        return .direct(trackingNumber: parsed.trackingNumber, carrier: parsed.carrier, trackingURL: trackingURL)
    }
}

/// An order's name and note as its page changes them: the name required, the note deleted by an empty field.
struct ParcelOrderEdit: Equatable {
    var label: String
    var note: String

    init(_ order: ParcelOrder) {
        label = order.label
        note = order.note ?? ""
    }

    var canSave: Bool { !label.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty }

    /// The name as the service keeps it, and the note as typed, or none.
    var change: (label: String, note: String?) {
        (label.trimmingCharacters(in: .whitespacesAndNewlines),
         note.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty ? nil : note)
    }

    /// Keeps each field to what the service takes.
    mutating func limit() {
        if label.count > ParcelOrders.labelLimit { label = String(label.prefix(ParcelOrders.labelLimit)) }
        if note.count > ParcelOrders.noteLimit { note = String(note.prefix(ParcelOrders.noteLimit)) }
    }
}

/// The body of `PATCH /api/orders/{id}`: the name, and the note, sent as null to delete it, which the generated
/// request leaves out instead.
struct ParcelOrderChange: Encodable {
    let label: String
    let note: String?

    private enum CodingKeys: String, CodingKey { case label, note }

    func encode(to encoder: any Encoder) throws {
        var container = encoder.container(keyedBy: CodingKeys.self)
        try container.encode(label, forKey: .label)
        if let note { try container.encode(note, forKey: .note) } else { try container.encodeNil(forKey: .note) }
    }
}
