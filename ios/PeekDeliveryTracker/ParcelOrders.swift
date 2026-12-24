import SwiftUI

/// An order the reader keeps before the shop sends its tracking number: a name and a note, on the list after the parcels
/// on their way and the waits for shops, a card each that opens the order's page. Adding its number, on that page or
/// through Add, turns it into a parcel with its name and note. It is archived, restored and deleted as a parcel is: an
/// archived one leaves the list for the archive, under the archived parcels.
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

    /// The orders on the list, as it shows them: those still to come, then those their shop delivered or cancelled,
    /// each in the order kept, as the list's search and filters leave them (`shows`). The archived ones are in the archive.
    static func sorted(_ orders: [ParcelOrder], query: String = "", status: ParcelStatusFilter = .all,
                       carrier: CarrierID? = nil) -> [ParcelOrder] {
        let listed = orders.filter { !$0.isArchived && shows($0, query: query, status: status, carrier: carrier) }
        return listed.filter { !$0.settled } + listed.filter(\.settled)
    }

    /// The archived orders the archive shows, the last archived first, as the list's search and filters leave them.
    static func archived(_ orders: [ParcelOrder], query: String = "", status: ParcelStatusFilter = .all,
                         carrier: CarrierID? = nil) -> [ParcelOrder] {
        orders.filter { $0.isArchived && shows($0, query: query, status: status, carrier: carrier) }
            .sorted { ($0.archivedAt ?? "") > ($1.archivedAt ?? "") }
    }

    /// Whether the list's search and filters leave an order, as the web's `viewOrders`: one still to come is on its way,
    /// one its shop delivered is delivered, one archived is archived, and one cancelled is only among all of them. An
    /// order has no carrier, no expected day and nothing that needs attention, so those filters leave none.
    static func shows(_ order: ParcelOrder, query: String, status: ParcelStatusFilter, carrier: CarrierID?) -> Bool {
        guard carrier == nil, matches(order, query: query) else { return false }
        return switch status {
        case .all: true
        case .active: !order.isArchived && !order.settled
        case .delivered: !order.isArchived && order.stage == .delivered
        case .archived: order.isArchived
        case .attention, .today: false
        }
    }

    /// Whether an order answers a search: by its name, its note, its shop, or the shop's number for it, however the
    /// reader spaces it.
    private static func matches(_ order: ParcelOrder, query: String) -> Bool {
        let words = query.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !words.isEmpty else { return true }
        if [order.label, order.note ?? "", order.fromShop?.name ?? ""].contains(where: { $0.localizedStandardContains(words) }) { return true }
        let number = numberKey(words)
        return number.contains(where: \.isNumber) && numberKey(order.shopOrder ?? "").contains(number)
    }

    /// A shop's order number as two compare: its letters and digits, in capitals.
    private static func numberKey(_ number: String) -> String {
        number.uppercased().filter { $0.isLetter || $0.isNumber }
    }
}

/// What an order's ••• menu and its card's menu offer, as a parcel's do (`ParcelMenuItem`): its card's opens it, its
/// page's renames it and writes its note; both archive it, or restore it once archived, and delete it for good.
enum OrderMenuItem: Hashable {
    case open, rename, archive, restore, delete
    /// "Add a note", or "Edit note" once it has one (`edit`).
    case note(edit: Bool)
    /// "See the order at Amazon", or "at the shop" for an order that names none (`nil`): the shop's order page Peek keeps
    /// for it (`ShopOrderPage`), as a parcel's page offers it.
    case shopPage(String?)

    /// The page's menu of an order kept with its shop's order page (`shopPage`: the account's own) also opens that page,
    /// after its note.
    static func menu(for order: ParcelOrder, onCard: Bool, shopPage: Bool = false) -> [[Self]] {
        let naming: [Self] = onCard ? [.open]
            : [.rename, .note(edit: order.note?.nonEmpty != nil)] + (shopPage ? [.shopPage(order.fromShop?.name.nonEmpty)] : [])
        return [naming, [order.isArchived ? .restore : .archive], [.delete]]
    }

    var titleKey: String {
        switch self {
        case .open: "detail.open"
        case .rename: "order.rename"
        case .note(let edit): edit ? "note.edit" : "note.add"
        case .archive: "order.archive"
        case .restore: "order.restore"
        case .delete: "detail.delete"
        case .shopPage(let shop): ParcelMenuItem.shopPage(shop).titleKey
        }
    }

    /// The values its title fills in.
    var titleValues: [String: String] {
        if case .shopPage(let shop) = self { ParcelMenuItem.shopPage(shop).titleValues } else { [:] }
    }

    /// A parcel's keys for the same actions.
    var shortcut: KeyboardShortcut? {
        switch self {
        case .archive: ParcelMenuItem.archive.shortcut
        case .restore: ParcelMenuItem.restore.shortcut
        case .delete: ParcelMenuItem.delete.shortcut
        case .open, .rename, .note, .shopPage: nil
        }
    }

    var symbol: String {
        switch self {
        case .open: ParcelMenuItem.open.symbol
        case .rename: ParcelMenuItem.rename.symbol
        case .note: ParcelMenuItem.note(edit: false).symbol
        case .archive: ParcelMenuItem.archive.symbol
        case .restore: ParcelMenuItem.restore.symbol
        case .delete: ParcelMenuItem.delete.symbol
        case .shopPage: ParcelMenuItem.shopPage(nil).symbol
        }
    }
}

/// What swiping a parcel's or an order's card left does, chosen in Settings: archive it, or ask, as the page's "Delete
/// permanently" asks, to delete it. Kept on this device only, as the time format is, and not where cards can't be
/// swiped (the Mac).
enum SwipeAction: String, CaseIterable {
    case archive, delete

    static let storageKey = "sdt.swipeAction.v1"
    static let defaultValue = SwipeAction.archive

    init(stored: String?) { self = stored.flatMap(Self.init(rawValue:)) ?? Self.defaultValue }

    /// The choice as this device keeps it.
    static func kept(_ defaults: UserDefaults = .standard) -> SwipeAction {
        SwipeAction(stored: defaults.string(forKey: storageKey))
    }

    /// The card's tray: its word and its symbol.
    var titleKey: String { self == .archive ? "parcel.archive" : "parcel.delete" }
    var symbol: String { self == .archive ? "archivebox.fill" : "trash.fill" }

    /// The tray's colours: the action's own, and the soft shade between it and the card. Archive's are the warning
    /// orange; Delete's the system's red, as every button that deletes is, its shade that red at 15% over the page.
    var tint: Color { self == .archive ? Brand.warning : .red }
    var softTint: Color { self == .archive ? Brand.warningSoft : .red.opacity(0.15) }

    /// What a card swiped this way counts (`card-swipe-archive`, `card-swipe-delete`), and the setting chosen.
    var swipeEvent: String { "card-swipe-\(rawValue)" }
    var settingEvent: String { "swipe-action-\(rawValue)" }
}

extension ParcelOrder {
    /// Its shop delivered or cancelled it: nothing more to wait for.
    var settled: Bool { stage == .delivered || stage == .cancelled }

    /// In the archive, off the list.
    var isArchived: Bool { archivedAt != nil }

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

extension ParcelOrder {
    /// An order as it is kept, named `label`, with what a shop's import knows of it, as the service keeps one: its shop by
    /// the name stored (`FromShop.named`), its day, and its stage dated `createdAt`.
    init(id: UUID, label: String, note: String? = nil, createdAt: String, details: ShopOrderDetails?) {
        self.init(id: id, label: label, note: note, createdAt: createdAt)
        guard let details else { return }
        fromShop = FromShop.named(details.shop)
        shopOrder = details.number
        orderedOn = details.orderedOn
        stage = details.stage
        stageAt = createdAt
    }
}

extension FromShop {
    /// The shops Peek knows, in their own spelling, as `src/lib/shops.ts` lists them.
    static let known: [ShopId: String] = [
        .amazon: "Amazon", .temu: "Temu", .aliexpress: "AliExpress", .shein: "Shein", .ebay: "eBay", .vinted: "Vinted",
    ]

    /// How long a shop's name may be.
    static let nameLimit = 40

    /// The known shop a value names: its id, its name in any case, or its site or store ("amazon.fr", "Amazon.co.uk",
    /// "www.temu.com"); nil for any other.
    static func id(_ value: String) -> ShopId? {
        var folded = value.trimmingCharacters(in: .whitespacesAndNewlines).lowercased()
        if folded.hasPrefix("www.") { folded.removeFirst(4) }
        guard !folded.isEmpty, folded.count <= 60 else { return nil }
        let head = folded.split(separator: ".", omittingEmptySubsequences: false).first.map(String.init) ?? folded
        return ShopId.allCases.first { $0.rawValue == folded || (head == $0.rawValue && folded.contains(".")) }
    }

    /// A shop's name as it is stored: a known shop's own spelling, else the name on one line, at most `nameLimit`
    /// characters; nil for none.
    static func storedName(_ value: String) -> String? {
        if let id = id(value) { return known[id] }
        let name = value.split(whereSeparator: \.isWhitespace).joined(separator: " ")
        return name.isEmpty ? nil : String(name.prefix(nameLimit)).trimmingCharacters(in: .whitespaces).nonEmpty
    }

    /// The shop as parcels and orders serve a stored name; nil for none.
    init?(stored: String?) {
        guard let stored, !stored.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty else { return nil }
        self.init(id: Self.id(stored), name: stored)
    }

    /// The shop a name given for it names, as the service keeps and serves it; nil for none.
    static func named(_ value: String) -> FromShop? { FromShop(stored: storedName(value)) }
}

extension Parcel {
    /// The shop it was bought from, in the pill beside its carrier, or under it where the line has no room (`ShopBadge`):
    /// on every parcel that has one, also when its name says it already ("Amazon order").
    var badgeShop: FromShop? {
        guard let shop = fromShop, !shop.name.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty else { return nil }
        return shop
    }
}

/// Counts an order's card in its shop's colours (`shop-order-shown`), a parcel card's pill naming its shop
/// (`shop-badge-shown`) or a parcel's page showing it (`shop-badge-page-shown`): once for each order or parcel while the
/// app runs, by shop. Pressing the card counts `shop-order-open` or `shop-badge-open`. The web's is `src/lib/shopShown.ts`.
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

/// The shop's order page Peek keeps for one of the account's parcels or orders (`shopPage`), which the ••• menu of the
/// parcel's or the order's page opens in the reader's browser, where their session with the shop is; and the shop's
/// word for where a parcel stands (`shopStage`), which the parcel's page says apart from the carrier's tracking. The page
/// shows the buyer's name and address: its link is read as the item is pressed, opened and forgotten, never kept, logged
/// or counted. Counted, at the spot `parcel` or `order` and by shop: the menu opened offering it (`shop-page-shown`), the
/// item pressed (`shop-page-open`, `success` once the browser took the page, `error` when it could not be read), and
/// the parcel's line shown (`shop-stage-shown`, once for each parcel while the app runs). The web's is
/// `src/lib/shopPage.ts`.
@MainActor
enum ShopOrderPage {
    enum Spot: String { case parcel, order }

    /// Takes the action, its outcome, the spot and the reason; the app's analytics where none is given.
    typealias Send = (_ action: String, _ outcome: DeliveryAnalytics.Outcome?, _ spot: String?, _ reason: String) -> Void

    /// The browser didn't take the page.
    struct NotOpened: Error {}

    /// What it is counted under: the shop Peek knows, else `other`, as the shop's badge is, also for an order or a parcel
    /// that names no shop.
    static func reason(_ shop: FromShop?) -> String { shop.map(ShopShown.reason) ?? "other" }

    /// The link the service answered as a page a browser opens: a web address, else nil.
    nonisolated static func webPage(_ link: String) -> URL? {
        guard let url = URL(string: link.trimmingCharacters(in: .whitespacesAndNewlines)),
              let scheme = url.scheme?.lowercased(), scheme == "https" || scheme == "http",
              url.host?.isEmpty == false else { return nil }
        return url
    }

    /// The menu opened offering the shop's page.
    static func shown(_ spot: Spot, shop: FromShop?, send: Send? = nil) {
        (send ?? count)("shop-page-shown", nil, spot.rawValue, reason(shop))
    }

    /// Reads the shop's page (`read`) and hands it to the browser (`browse`, which answers whether it took it). Throws
    /// when the page could not be read or opened, which the page says (`shopPage.failed`); one cancelled, as the reader
    /// signed out meanwhile, is not counted.
    static func open(_ spot: Spot, shop: FromShop?, read: () async throws -> URL, browse: (URL) async -> Bool,
                     send: Send? = nil) async throws {
        do {
            let page = try await read()
            guard await browse(page) else { throw NotOpened() }
            (send ?? count)("shop-page-open", .success, spot.rawValue, reason(shop))
        } catch {
            if !error.isCancellation { (send ?? count)("shop-page-open", .error, spot.rawValue, reason(shop)) }
            throw error
        }
    }

    /// The parcel's line saying where the shop has it shown: once for each parcel while the app runs.
    static func stageShown(_ id: UUID, shop: FromShop?, send: Send? = nil) {
        guard ShopShown.take("shop-stage-shown", id) else { return }
        (send ?? count)("shop-stage-shown", nil, nil, reason(shop))
    }

    private static func count(_ action: String, _ outcome: DeliveryAnalytics.Outcome?, _ spot: String?, _ reason: String) {
        DeliveryAnalytics.shared.action(action, outcome, spot: spot, reason: reason)
    }
}

extension Parcel {
    /// The stage the shop's order page gives it (`shopStage`), said on its page apart from the carrier's tracking: while
    /// the carrier has not scanned it (no stage yet, or still pending or registered), and whenever the shop cancelled it.
    /// Nil when there is nothing to say. The web's `shopStageShown`.
    var shopSays: OrderStage? {
        guard let shopStage else { return nil }
        if shopStage == .cancelled { return shopStage }
        switch currentStage {
        case nil, .pending, .registered: return shopStage
        default: return nil
        }
    }
}

extension Localizer {
    /// The line a parcel's page says the shop's word in: "Amazon says: being prepared", or "The shop says: shipped" for
    /// a parcel that names no shop.
    func shopStageLine(_ stage: OrderStage, shop: FromShop?) -> String {
        let word = text("shopStage.\(stage.rawValue)")
        guard let shop else { return text("shopStage.saysPlain", ["stage": word]) }
        return text("shopStage.says", ["shop": shop.name, "stage": word])
    }
}

extension OpenURLAction {
    /// Opens `url`, a web page in the reader's browser, and answers whether it was taken.
    @MainActor func taking(_ url: URL) async -> Bool {
        await withCheckedContinuation { done in self(url) { done.resume(returning: $0) } }
    }
}

extension Parcel {
    /// Why its updates stopped: Peek no longer reads the shop's site it was imported from (`shop.paused`, the service's
    /// for an account, this iPhone's for a guest), and only the phone's reads follow it, as the service's `shopFollow`
    /// is `phone`: a number only the shop tracks, not an order the service follows from a link (`amazon-order`) nor one a
    /// carrier follows. Nil once it is delivered or archived, as on the web and Android.
    var shopStopped: ShopPause? {
        guard let paused = shop?.paused, !isDelivered, !isArchived, carrier != .amazonOrder,
              CarrierCatalog.shared.requiresAmazonAccount(carrier, trackingNumber: trackingNumber) else { return nil }
        return paused
    }

    /// The shop's name its notice says updates from it stopped: the shop it was bought from, else the one its site is of
    /// ("Amazon" for amazon.fr), else the site.
    var shopStoppedName: String {
        fromShop?.name.nonEmpty ?? shop.flatMap { FromShop.named($0.site)?.name } ?? shop?.site ?? ""
    }

    /// The shop the parcel goes back to by the shop's own word (`shop.returned`), or nil. The reader sends it back
    /// themselves: the page quotes the shop, and says neither that a carrier takes it back nor whom to ask about it. When
    /// it left is not known either: the shop says a return was asked for, not that the parcel is on its way.
    var returnShop: String? { shop?.returned == nil ? nil : shopStoppedName }
}

/// What a parcel's page says of a parcel whose updates stopped (`Parcel.shopStopped`), by why: the line under its
/// title, with `{{site}}`, and the button's label, which opens Import from shops' sign-in, check or connection again.
enum ShopStoppedWords {
    static func line(_ pause: ShopPause) -> String {
        switch pause {
        case .signedOut: "parcel.shopStopped.signedOut"
        case .check: "parcel.shopStopped.check"
        case .disconnected: "parcel.shopStopped.disconnected"
        }
    }

    static func button(_ pause: ShopPause) -> String {
        switch pause {
        case .signedOut: "shopImport.signIn"
        case .check: "shopImport.confirm"
        case .disconnected: "shopImport.connect"
        }
    }
}

/// The parcel list's banner for a site whose parcels' updates stopped (`Parcel.shopStopped`), for one reason: "amazon.fr
/// signed you out. 2 parcels stopped updating."
struct ShopStoppedBanner: Equatable, Identifiable {
    let site: String
    let pause: ShopPause
    /// How many of the list's parcels stopped, of that site for that reason.
    let count: Int

    var id: String { "\(site) \(pause.rawValue)" }

    /// The banners of `parcels`: one for each site and reason among those whose updates stopped, in the order of their
    /// first parcels.
    static func of(_ parcels: [Parcel]) -> [ShopStoppedBanner] {
        var banners: [ShopStoppedBanner] = []
        for parcel in parcels {
            guard let pause = parcel.shopStopped, let site = parcel.shop?.site else { continue }
            if let index = banners.firstIndex(where: { $0.site == site && $0.pause == pause }) {
                banners[index] = ShopStoppedBanner(site: site, pause: pause, count: banners[index].count + 1)
            } else {
                banners.append(ShopStoppedBanner(site: site, pause: pause, count: 1))
            }
        }
        return banners
    }

    /// The banner's button, which does what the parcel's page's does: Sign in, Open (the check) or Connect.
    static func button(_ pause: ShopPause) -> String {
        switch pause {
        case .signedOut: "shopImport.signIn"
        case .check: "shopImport.open"
        case .disconnected: "shopImport.connect"
        }
    }

    /// Its words: why, then how many stopped.
    static func line(_ pause: ShopPause) -> String {
        switch pause {
        case .signedOut: "shopImport.stopped.signedOut"
        case .check: "shopImport.stopped.check"
        case .disconnected: "shopImport.stopped.disconnected"
        }
    }
}

/// Counts a card's "Updates stopped", a parcel's page's notice or the list's banner (`shop-stopped-shown`): once for each
/// parcel and spot, `card` or `page`, or each site and reason for the `banner`, while the app runs, by why; and the
/// page's or banner's button (`shop-stopped-open`).
@MainActor
enum ShopStopped {
    private static var counted = Set<String>()

    /// Whether `id`'s `spot` counts as shown: the first time while the app runs.
    static func take(_ spot: String, _ id: UUID) -> Bool {
        take(spot, id.uuidString)
    }

    static func take(_ spot: String, _ key: String) -> Bool {
        counted.insert("\(spot):\(key)").inserted
    }

    /// `send` takes the action, spot and reason; the app's analytics where none is given.
    static func shown(_ spot: String, _ id: UUID, reason: ShopPause?, send: ((String, String, String) -> Void)? = nil) {
        guard let reason, take(spot, id) else { return }
        (send ?? count)("shop-stopped-shown", spot, reason.rawValue)
    }

    /// The list's `banner` shown: once for its site and reason while the app runs.
    static func shown(_ banner: ShopStoppedBanner, send: ((String, String, String) -> Void)? = nil) {
        guard take("banner", banner.id) else { return }
        (send ?? count)("shop-stopped-shown", "banner", banner.pause.rawValue)
    }

    static func opened(_ reason: ShopPause, spot: String = "page", send: ((String, String, String) -> Void)? = nil) {
        (send ?? count)("shop-stopped-open", spot, reason.rawValue)
    }

    private static func count(_ action: String, _ spot: String, _ reason: String) {
        DeliveryAnalytics.shared.action(action, spot: spot, reason: reason)
    }

    /// Forgets what was counted, for tests.
    static func reset() { counted.removeAll() }
}

/// What a shop's import tells Peek of an order kept without a number: the shop's name, the day it was placed, its
/// stage and the shop's own number for it, which `POST /api/orders` takes as `shop`, `ordered_on`, `stage` and
/// `shop_order`. The service answers an order the account keeps already under that number rather than a second one.
struct ShopOrderDetails: Equatable, Sendable {
    var shop: String
    var orderedOn: String?
    var stage: OrderStage
    var number: String? = nil
}

/// The body of `POST /api/orders`: the order's name, its note, and its shop, its number there, day and stage where it
/// has them. One a guest
/// kept on this iPhone goes with `from_device` as signing in brings it along, moved rather than kept, for the server's
/// count and the analytics, and `archived` when the guest archived it. The generated request would send `ordered_on`
/// and `from_device` as `orderedOn` and `fromDevice`.
struct ParcelOrderKeep: Encodable {
    let label: String
    var note: String? = nil
    var shop: String? = nil
    var shopOrder: String? = nil
    var orderedOn: String? = nil
    var stage: OrderStage? = nil
    var fromDevice = false
    var archived = false

    /// An order Add or a shop's import keeps, with what the import knows of it.
    init(label: String, details: ShopOrderDetails? = nil) {
        self.label = label
        shop = details?.shop
        shopOrder = details?.number
        orderedOn = details?.orderedOn
        stage = details?.stage
    }

    /// An order a guest kept on this iPhone, brought into the account with all it holds; the service dates its stage.
    /// A day the service would refuse (older than two years, or later than tomorrow) stays behind, so the order moves.
    init(moving order: ParcelOrder, now: Date = Date()) {
        label = order.label
        note = order.note
        shop = order.fromShop?.name
        shopOrder = ShopReading.orderNumber(order.shopOrder)
        orderedOn = order.orderedOn.flatMap { Self.recent($0, now: now) ? $0 : nil }
        stage = order.stage
        fromDevice = true
        archived = order.isArchived
    }

    /// The service's rule for `ordered_on`: a YYYY-MM-DD day at UTC midnight, within the last 2 × 366 days and no
    /// more than two days ahead.
    static func recent(_ day: String, now: Date) -> Bool {
        let parts = day.split(separator: "-", omittingEmptySubsequences: false)
        guard day.count == 10, parts.count == 3, parts.allSatisfy({ $0.allSatisfy(\.isASCII) && $0.allSatisfy(\.isNumber) }),
              let year = Int(parts[0]), let month = Int(parts[1]), let date = Int(parts[2]) else { return false }
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = TimeZone(identifier: "UTC")!
        guard let midnight = calendar.date(from: DateComponents(year: year, month: month, day: date)),
              calendar.component(.day, from: midnight) == date, calendar.component(.month, from: midnight) == month else { return false }
        let dayLength: TimeInterval = 86_400
        return midnight <= now.addingTimeInterval(2 * dayLength) && midnight >= now.addingTimeInterval(-2 * 366 * dayLength)
    }

    private enum CodingKeys: String, CodingKey {
        case label, note, shop, stage, archived
        case shopOrder = "shop_order"
        case orderedOn = "ordered_on"
        case fromDevice = "from_device"
    }

    func encode(to encoder: any Encoder) throws {
        var container = encoder.container(keyedBy: CodingKeys.self)
        try container.encode(label, forKey: .label)
        try container.encodeIfPresent(note, forKey: .note)
        try container.encodeIfPresent(shop, forKey: .shop)
        try container.encodeIfPresent(shopOrder, forKey: .shopOrder)
        try container.encodeIfPresent(orderedOn, forKey: .orderedOn)
        try container.encodeIfPresent(stage, forKey: .stage)
        if fromDevice { try container.encode(true, forKey: .fromDevice) }
        if archived { try container.encode(true, forKey: .archived) }
    }
}

/// The orders a guest keeps on this iPhone, oldest first, beside the parcels it follows without an account: each as an
/// account's order is kept, a name, a note, and its shop, day and stage where a shop's import gave them, and when it was
/// archived, in the app's settings for this server and nowhere else, never sent to the public routes. They take the
/// device's room with its parcels, a hundred in all, archived or not, as on the web (`MAX_RECENTS`). Adding the number is
/// the guest's lookup like any other, whose parcel takes the order's name, note and shop; each start of an account brings
/// them into it (`POST /api/orders` with `from_device`, and `archived` for an archived one), and keeps here the ones it has
/// no room for.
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

    /// An order as it is stored. Rows stored before an order had a shop, day, stage or archive still read; a stage this
    /// version doesn't know is left out, with its date.
    private struct Row: Codable {
        let id: UUID
        let name: String
        let note: String?
        let createdAt: String
        var shop: String? = nil
        var orderedOn: String? = nil
        var stage: String? = nil
        var stageAt: String? = nil
        var archivedAt: String? = nil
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
                let stage = row.stage.flatMap(OrderStage.init(rawValue:))
                return ParcelOrder(id: row.id, label: $0, note: Self.note(row.note), createdAt: row.createdAt,
                                   fromShop: FromShop(stored: row.shop), orderedOn: row.orderedOn, stage: stage,
                                   stageAt: stage == nil ? nil : row.stageAt, archivedAt: row.archivedAt)
            }
        }
    }

    func save(_ orders: [ParcelOrder]) {
        guard !orders.isEmpty else { defaults.removeObject(forKey: key); return }
        let rows = orders.map {
            Row(id: $0.id, name: $0.label, note: $0.note, createdAt: $0.createdAt, shop: $0.fromShop?.name,
                orderedOn: $0.orderedOn, stage: $0.stage?.rawValue, stageAt: $0.stageAt, archivedAt: $0.archivedAt)
        }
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

/// What an order's page does with the text in its number field. A number Add would save as it stands, with nothing to
/// choose or give, is added to the order at once; anything more opens Add on the order with the text in it: several
/// numbers, a shop's order number, a number of Amazon's, a pickup code or a placeholder, a number whose check digit
/// is off, a carrier that asks for a postcode, a house number, a phone's digits or its own link, a shop link, or no number
/// at all.
enum OrderNumberEntry: Equatable {
    case direct(trackingNumber: String, carrier: CarrierID, trackingURL: String?)
    case sheet

    @MainActor static func reading(_ input: String, demo: Bool, catalog: CarrierCatalog = .shared) -> OrderNumberEntry {
        let text = input.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !text.isEmpty, catalog.severalNumbers(in: text).isEmpty, catalog.order(in: text) == nil else { return .sheet }
        let parsed = catalog.read(text)
        let number = CarrierCatalog.normalize(parsed.trackingNumber)
        guard !number.isEmpty,
              !catalog.isAmazonTrackingNumber(parsed.trackingNumber),
              !catalog.requiresAmazonAccount(parsed.carrier, trackingNumber: parsed.trackingNumber),
              !CarrierCatalog.isPickupCode(number),
              demo || !CarrierCatalog.isPlaceholderNumber(number),
              catalog.checkDigitTrouble(number) == nil else { return .sheet }
        var trackingURL = catalog.standInLink(for: parsed.carrier, trackingNumber: parsed.trackingNumber, link: parsed.trackingURL)
        if let address = catalog.addressForm(for: parsed.carrier, trackingNumber: parsed.trackingNumber, link: parsed.trackingURL) {
            // The delivery address its carrier needs comes with a pasted link, or is given in Add.
            guard address.given else { return .sheet }
            trackingURL = address.trackingURL
        }
        for requirement in catalog.requirements(for: parsed.carrier, trackingNumber: parsed.trackingNumber, link: parsed.trackingURL) {
            switch requirement.field {
            case .trackingURL:
                // The carrier reads its own page: the link pasted is it.
                let value = requirement.normalizedValue(parsed.trackingURL ?? "")
                guard requirement.accepts(value), let url = URL(string: value), url.scheme == "https", url.host != nil
                else { return .sheet }
                trackingURL = parsed.trackingURL
            case .dpdPostcode, .houseNumber, .phoneDigits:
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
