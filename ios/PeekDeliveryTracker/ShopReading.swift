import Foundation

// Reading a shop's orders: what the shop reader (shared/shop-import/reader.js, ShopReader.js in the app) answers on a
// page of the reader's account, the list of packages Peek makes of it, and which of them a read adds by itself.
// Android's is core/ShopReading.kt.

/// What the shop reader answers on a page. Every field is optional: a page it can't read answers little.
struct ShopReaderAnswer: Decodable, Equatable {
    var schema: Int?
    /// The rules' version it read the page with.
    var rules: String?
    /// `orders`, `track`, `signIn`, `check` or `other`.
    var page: String?
    /// Whether it found what such a page holds: false where the shop changed its page.
    var understood: Bool?
    var orders: [ShopReaderOrder]?
    /// The orders page's next page, on the site.
    var next: String?
    var parcel: ShopReaderParcel?
    /// What the page is made of, in counts and shapes, on a page it didn't understand or masked: nil on one the server
    /// takes none of (a sign-in or check page).
    var census: ShopPageCensus? { pageCensus?.value }
    /// The page masked, asked with `{sample: true}`: nil where it refused (a sign-in or check page, a page off the site
    /// or with a password field).
    var sample: ShopReaderSample?
    /// Whether it asked the shop for a parcel's share link, asked with `{share: true}` on its Track page or with its
    /// order and shipment on the orders page: its answer comes in later (`ShopReading.shared`). Nil where the shop's
    /// rules have no way to ask.
    var share: Bool?

    private var pageCensus: Lenient<ShopPageCensus>?

    private enum CodingKeys: String, CodingKey {
        case schema, rules, page, understood, orders, next, parcel, sample, share
        case pageCensus = "census"
    }

    /// The answer in the JSON the web view hands back, or nil for none (the page threw, or it isn't JSON).
    static func of(_ json: String?) -> ShopReaderAnswer? {
        guard let data = json?.data(using: .utf8) else { return nil }
        return try? JSONDecoder().decode(Self.self, from: data)
    }
}

/// A page the reader masked: its layout, every word and number turned into its shape, and whether it was cut short.
struct ShopReaderSample: Decodable, Equatable {
    var layout: String
    var cut: Bool?
}

/// A value read where it can be, else nil, without failing what holds it.
private struct Lenient<Value: Decodable & Equatable>: Decodable, Equatable {
    let value: Value?
    init(from decoder: any Decoder) throws { value = try? Value(from: decoder) }
}

/// An order on the orders page, newest first: its number, day, items and a package per Track link.
struct ShopReaderOrder: Codable, Equatable {
    var order: String?
    /// The day it was placed, `2026-12-08`.
    var placed: String?
    var items: [String]?
    var packages: [ShopReaderPackage]?
    /// An order with nothing to send (an e-book, a gift card).
    var nothing: Bool?
    /// How far the shop has come with it, where its orders page says (`preparing` for one its warehouse prepares): an
    /// order's stage, as `POST /api/orders` takes it. Amazon's orders have none.
    var stage: String?
}

/// A package of an order, by its Track link, with the items and status line of its box; where the orders page names
/// them (Temu's, Shein's), its number, carrier and stage too.
struct ShopReaderPackage: Codable, Equatable {
    var order: String?
    var shipment: String?
    var item: String?
    var index: String?
    var track: String?
    var items: [String]?
    var status: String?
    var number: String?
    var carrier: String?
    /// A Track page's stage (`delivered`).
    var stage: String?
    /// How far its return has come where its box says it goes back to the shop: `under_way`, `back` once the shop has it,
    /// or `refunded` where the box says only that the money went back.
    var returned: String?
    /// The shop's words for that.
    var returnText: String?
    /// Its box says that it doesn't go back.
    var stays: Bool?

    var trackingStage: TrackingStage? { stage.flatMap(TrackingStage.init(rawValue:)) }

    /// It goes back to the shop, or is there. Money back alone says nothing of where the package is, which may still come.
    var goesBack: Bool { returned == "under_way" || returned == "back" }

    /// What tells it from the order's other packages, from read to read.
    var key: String { [order ?? "", shipment ?? item ?? "", index ?? ""].joined(separator: "/") }

    /// What the orders page says of it where it names its number, as its Track page would: a read opens no Track page
    /// for it.
    var said: ShopReaderParcel? {
        guard number != nil else { return nil }
        return ShopReaderParcel(order: order, shipment: shipment, index: index, stage: stage, number: number, carrier: carrier)
    }
}

/// A package's Track page: its number, carrier, status and updates.
struct ShopReaderParcel: Codable, Equatable {
    var order: String?
    var shipment: String?
    var index: String?
    var code: String?
    var stage: String?
    var text: String?
    var number: String?
    var carrier: String?
    var updates: [ShopReaderUpdate]?

    var trackingStage: TrackingStage? { stage.flatMap(TrackingStage.init(rawValue:)) }
}

/// One of a Track page's updates, its time with its offset.
struct ShopReaderUpdate: Codable, Equatable {
    var at: String?
    var text: String?
    var place: String?
    var code: String?
    var stage: String?
}

/// One line of the pick list: a package, or an order that has none yet.
struct ShopPick: Equatable, Identifiable {
    enum Kind: Equatable {
        /// On its way: ticked.
        case onTheWay
        /// Delivered already: not ticked.
        case delivered
        /// No number yet: kept as an order, which takes the number when it ships. Ticked.
        case notShipped
        /// Its number is in Peek already.
        case inPeek
        /// Nothing to send (an e-book, a gift card), or cancelled, delivered or refunded without a number.
        case nothing
    }

    /// What tells it apart in the list, and from read to read.
    let key: String
    let kind: Kind
    /// Its place among its order's packages, from 1, and how many the order has.
    let index: Int
    let of: Int
    /// The carrier the shop names, in its words; nil where it names none.
    let carrier: String?
    /// Whether the shop delivers it itself (Amazon's own delivery).
    let byShop: Bool
    /// The carrier's number, as the shop shows it.
    let number: String?
    /// The shop's own words for where it is.
    let status: String?
    let stage: TrackingStage?
    /// What is in it, as the shop names it.
    let items: [String]
    /// Its Track page, as read, for the parcels the phone follows.
    let reading: ShopReaderParcel?
    /// The share link the shop gave for it (Amazon's own delivery, Temu's packages): the parcel is added by it, and
    /// Peek's server follows it.
    var share: String? = nil
    /// Deleted from Peek after it was added (`ShopLinesLeft.gone`), or of an order that was before all of it arrived
    /// (`ShopReading.pickList`): only the reader adds it.
    var deleted = false
    /// The shop says it was delivered, not that it goes back alone: one the reader adds is saved as delivered.
    var arrived = false
    /// Of an order placed more than `ShopReading.mostOrderDays` before the read, of which the shop doesn't say where it
    /// is: it may have arrived long ago, so only the reader adds it.
    var old = false

    var id: String { key }

    /// Whether the reader can tick it.
    var pickable: Bool { kind == .onTheWay || kind == .delivered || kind == .notShipped }

    /// Whether it is ticked as the list opens: what a read adds by itself where the reader wasn't shown it
    /// (`ShopReading.automatic`).
    var ticked: Bool { !deleted && !old && (kind == .onTheWay || kind == .notShipped) }
}

/// An order of the pick list: its day, items and its packages' lines.
struct ShopPickOrder: Equatable, Identifiable {
    let order: String?
    /// The day it was placed, at noon on this device's clock.
    let placed: Date?
    let items: [String]
    let picks: [ShopPick]
    /// Its stage, where its orders page says it; nil for one this version doesn't know.
    var stage: OrderStage? = nil

    var id: String { order ?? picks.first?.key ?? "" }

    /// Whether it goes under Delivered: none of its packages is still to come.
    var delivered: Bool {
        picks.allSatisfy { $0.kind == .delivered || $0.kind == .nothing || $0.stage == .delivered }
    }
}

/// The pick list: the orders with something still to come, then those delivered, each newest first.
struct ShopPickList: Equatable {
    let onTheWay: [ShopPickOrder]
    let delivered: [ShopPickOrder]

    var orders: [ShopPickOrder] { onTheWay + delivered }
    var picks: [ShopPick] { orders.flatMap(\.picks) }
    var isEmpty: Bool { orders.isEmpty }
}

/// A read's list as its screen shows it: the packages on their way, in Peek or not (`onTheWay`); the orders not shipped
/// yet, kept or not (`notShipped`); and the delivered packages not in Peek, folded into one row (`delivered`). A
/// delivered package in Peek, and a line with nothing to track, aren't shown.
struct ShopPickSections: Equatable {
    struct Line: Equatable, Identifiable {
        let pick: ShopPick
        let order: ShopPickOrder

        var id: String { pick.key }
    }

    var onTheWay: [Line] = []
    var notShipped: [Line] = []
    var delivered: [Line] = []

    /// The lines shown, with the delivered ones where the reader opened their row.
    func shown(delivered open: Bool) -> [Line] { onTheWay + notShipped + (open ? delivered : []) }

    /// How many lines a read found so far that it adds or that are in Peek: on their way or not shipped yet.
    var found: Int { onTheWay.count + notShipped.count }
}

enum ShopReading {
    /// The most Track pages one read opens (`trackPages`, `trackPlan`), one after another.
    static let mostTrackPages = 10
    /// How many of them stay for the packages still to come that aren't in Peek, however many open parcels are.
    static let mostNewPages = 3
    /// How long the Track page of a parcel Peek's server follows by its share link isn't opened again while the server
    /// says nothing new of it (`pageDue`).
    static let pageAgain: TimeInterval = 3 * 60 * 60
    /// How long reads may stop at the orders page that joins the last read's list (`older`): the next one after that
    /// reads all the pages again.
    static let wholeListAge: TimeInterval = 24 * 60 * 60
    /// How soon Amazon's Track page is read while it still loads its pictures (`readyScript`), and how long after it has
    /// loaded one the reader doesn't understand is given up.
    static let trackPagePace: Duration = .seconds(2)
    static let trackPageSettles: Duration = .seconds(5)
    /// How soon a page that hasn't loaded to its end is read as it stands (`readyScript`): one picture or script that
    /// never comes would keep it loading, its orders shown long since.
    static let slowPage: Duration = .seconds(8)
    /// The most orders pages one read opens: the newest orders, then the next ones (Amazon's phone page shows ten).
    static let mostOrdersPages = 3
    /// How many days after its order a package whose stage the shop doesn't say is still added by itself (`ShopPick.old`).
    static let mostOrderDays = 60
    /// The most share links one read asks the shop for, and how long each is waited for: past the reader's own wait.
    static let mostShares = 5
    static let shareTimeout: Duration = .seconds(10)
    /// The most share links one read asks the orders page for (`listedShares`), and how long it waits before the next:
    /// Temu refuses one asked right after another.
    static let mostListedShares = 10
    static let listedSharePause: Duration = .seconds(1)
    /// How old a parcel's share link from the orders page is when a read gives it another: Temu's opens for 15 days.
    static let listedShareAge: TimeInterval = 10 * 24 * 60 * 60
    /// How long a parcel in Peek whose link didn't come, or couldn't be given to it, waits before a read asks for one
    /// again; and how long a link the shop gave is as good as a new one.
    static let listedShareAgain: TimeInterval = 24 * 60 * 60
    /// How many of a Track page's updates the server takes.
    static let mostReadingUpdates = 50
    /// How long the name of a parcel added from a read's list may be, in characters, and how much of it comes before a
    /// joining word ends it.
    static let mostLabelLength = 36
    static let labelLead = 16

    /// The shop reader the app carries (ShopReader.js, written from shared/shop-import/reader.js).
    static let reader: String? = Bundle.main.url(forResource: "ShopReader", withExtension: "js")
        .flatMap { try? String(contentsOf: $0, encoding: .utf8) }

    /// The script a web view runs on a shop's page: the reader (`source`, ShopReader.js) called with the page, the
    /// shop's `rules` as the server serves them (a JSON object, which is JavaScript too) and the `site`. It answers the
    /// reader's object as JSON, or null where it throws.
    static func script(source: String, rules: String, site: String) -> String {
        let name = (try? JSONEncoder().encode(site)).flatMap { String(data: $0, encoding: .utf8) } ?? "\"\""
        return "(function(){try{return JSON.stringify((\(source))(document,location.href,\(rules),\(name),Date.now()));}"
            + "catch(e){return null;}})()"
    }

    /// `script` on a page that may still be loading: null until the whole page the shop sent is in, pictures or not.
    static func readyScript(source: String, rules: String, site: String) -> String {
        "(function(){return document.readyState==='loading'?null:\(script(source: source, rules: rules, site: site));})()"
    }

    /// The script that masks a shop's page to send it (the reader with `{sample: true}`), then watches it: from then on,
    /// a word, node or picture the page's own scripts put back (`masked`) means it is no longer all masked. The watch
    /// lives in the script's own world, and goes with the page.
    static func sampleScript(source: String, rules: String, site: String) -> String {
        let name = (try? JSONEncoder().encode(site)).flatMap { String(data: $0, encoding: .utf8) } ?? "\"\""
        return "(function(){try{var a=(\(source))(document,location.href,\(rules),\(name),Date.now(),{sample:true});"
            + "if(a&&a.sample){var w=window;if(w.peekWatch)w.peekWatch.disconnect();w.peekMasked=true;"
            + "w.peekWatch=new MutationObserver(function(rs){rs.forEach(function(r){"
            + "if(r.type==='characterData'||(r.type==='attributes'&&(r.attributeName!=='style'"
            + "||/url\\(/i.test(r.target.getAttribute('style')||'')))){w.peekMasked=false;}"
            + "else if(r.type==='childList'){for(var i=0;i<r.addedNodes.length;i++){var n=r.addedNodes[i];"
            + "if(n.nodeType===1||(n.nodeType===3&&/\\S/.test(n.data))){w.peekMasked=false;}}}});});"
            + "w.peekWatch.observe(document,{subtree:true,childList:true,characterData:true,attributeFilter:"
            + "['src','srcset','poster','style','value','alt','title','placeholder','aria-label','content']});}"
            + "else if(window.peekWatch){window.peekWatch.disconnect();window.peekMasked=false;}"
            + "return JSON.stringify(a);}catch(e){return null;}})()"
    }

    /// Answers `masked` while the page `sampleScript` masked is still all masked: nothing put back since, and the same
    /// page.
    static let masked = "(function(){return window.peekMasked===true?'masked':'changed';})()"

    /// The script that asks the shop for the share link of the parcel a Track page shows (the reader with
    /// `{share: true}`), whose answer `shared` then reads.
    static func shareScript(source: String, rules: String, site: String) -> String {
        let name = (try? JSONEncoder().encode(site)).flatMap { String(data: $0, encoding: .utf8) } ?? "\"\""
        return "(function(){try{return JSON.stringify((\(source))(document,location.href,\(rules),\(name),Date.now(),{share:true}));}"
            + "catch(e){return null;}})()"
    }

    /// The script that asks the shop for the share link of `package` on the orders page that lists it (the reader with
    /// its order and shipment as `share`), whose answer `shared` then reads.
    static func shareScript(source: String, rules: String, site: String, of package: ShopReaderPackage) -> String {
        struct Wanted: Encodable { let order, shipment: String? }
        let json = { (value: any Encodable) in (try? JSONEncoder().encode(value)).flatMap { String(data: $0, encoding: .utf8) } }
        let name = json(site) ?? "\"\""
        let wanted = json(Wanted(order: package.order, shipment: package.shipment)) ?? "{}"
        return "(function(){try{return JSON.stringify((\(source))(document,location.href,\(rules),\(name),Date.now(),{share:\(wanted)}));}"
            + "catch(e){return null;}})()"
    }

    /// Answers the shop's answer to `shareScript` once it has come, `{"link": …}` (null where it gave none), else null.
    static let shared = "(function(){var s=window.peekShare;return s&&s.done===true?"
        + "JSON.stringify({link:typeof s.link==='string'?s.link:null}):null;})()"

    /// The shop's answer that `shared` read: nil while it hasn't come, `.some(nil)` where it gave no link.
    static func sharedLink(_ json: String?) -> String?? {
        struct Answer: Decodable { var link: String? }
        guard let data = json?.data(using: .utf8), let answer = try? JSONDecoder().decode(Answer.self, from: data) else { return nil }
        return .some(answer.link)
    }

    /// Whether a read asks the shop for the share link of a package whose Track page it read (`parcel`, by `key`): one
    /// still to come, shipped or not, not in Peek yet, that the shop delivers itself (`shop` being its name) or whose
    /// page names no carrier's number yet, so that only the phone could follow it. Peek's server follows it from its
    /// share link: it sees the package ship, and the outside carrier that takes it, whose number a later read gives it
    /// (`Parcel.takesShopNumber`).
    static func shares(_ parcel: ShopReaderParcel, key: String, shop: String, inPeek: Set<String>,
                       added: [String: ShopImport]) -> Bool {
        guard added[key]?.parcel == nil, !ended.contains(parcel.trackingStage) else { return false }
        guard let number = parcel.number.map(Self.number), !number.isEmpty else { return true }
        return !inPeek.contains(number) && parcel.carrier.map { fold($0) == fold(shop) } == true
    }

    /// The stages a package has come to its end in.
    private static let ended: Set<TrackingStage?> = [.delivered, .returned]

    /// The stages a parcel in Peek takes a share link in: before its delivery round, the shop's own steps still tell
    /// where it is.
    private static let onItsWay: Set<TrackingStage?> = [nil, .pending, .registered, .accepted, .inTransit, .customs]

    /// The stages of a parcel no carrier has scanned yet; none before its first update.
    private static let unscanned: Set<TrackingStage?> = [nil, .pending, .registered]

    /// A package whose share link a read asks the orders page for, and the parcel it is in Peek, if it is there.
    struct ListedShare: Equatable {
        let package: ShopReaderPackage
        let parcel: Parcel?
    }

    /// The packages of `orders` whose share link a read asks the orders page for, where the shop's rules name the
    /// `carrier` that follows a parcel by it (Temu's), at most `mostListedShares`: those with a number still to come that
    /// aren't in Peek, newest first, which are added by it, but none the reader left out of a list they were shown
    /// (`seen`, by key); then the parcels in Peek (`parcels`) on their way that came by their number alone, from an email
    /// or an earlier version, or whose link is `listedShareAge` old at `now` with no delivery carrier to follow them yet.
    /// One given a link (`added`, by key) that is under another carrier since was moved there, and stays; one whose link
    /// didn't come waits `listedShareAgain`. A `guest`'s parcel starts over under another carrier, without the scans it
    /// has: only one with none yet is given a link.
    static func listedShares(_ orders: [ShopReaderOrder], carrier: CarrierID, added: [String: ShopImport],
                             seen shown: Set<String> = [], parcels: [Parcel], guest: Bool = false,
                             now: Date) -> [ListedShare] {
        var seen: Set<String> = []
        let packages = orders.flatMap { $0.packages ?? [] }.filter { package in
            package.order != nil && package.shipment != nil && package.said.map { !ended.contains($0.trackingStage) } == true
                && seen.insert(package.key).inserted
        }
        let wanted = packages.compactMap { package -> ListedShare? in
            let line = added[package.key]
            let number = package.number.map(Self.number)
            let parcel = parcels.first { $0.id == line?.parcel } ?? parcels.first { Self.number($0.trackingNumber) == number }
            guard let parcel else {
                let leftOut = line == nil && shown.contains(package.key)
                return line?.parcel == nil && !leftOut ? ListedShare(package: package, parcel: nil) : nil
            }
            guard !parcel.isArchived, onItsWay.contains(parcel.currentStage), parcel.carrierData?.originalCarrier == nil else { return nil }
            if let tried = line?.triedAt, now.timeIntervalSince(tried) < listedShareAgain { return nil }
            let linked = parcel.carrier == carrier
            if guest, !linked, !unscanned.contains(parcel.currentStage) { return nil }
            let given = line?.linkedAt ?? (linked ? DateParser.date(parcel.createdAt) : nil)
            let old = given.map { now.timeIntervalSince($0) >= listedShareAge }
            guard linked ? old != false : given == nil else { return nil }
            return ListedShare(package: package, parcel: parcel)
        }
        let adding = wanted.filter { $0.parcel == nil }
        let inPeek = wanted.filter { $0.parcel != nil }
        return Array((adding + inPeek).prefix(mostListedShares))
    }

    /// The site's lines added as parcels that take the number their Track pages show (`Parcel.takesShopNumber`, among
    /// `parcels`), by key.
    static func numberWaits(_ added: [String: ShopImport], parcels: [Parcel]) -> [String: UUID] {
        lines(added, parcels: parcels.filter(\.takesShopNumber))
    }

    /// The site's lines added as parcels by their share links that are still to come (`Parcel.readsShopPage`, among
    /// `parcels`), by key: a read opens their Track pages again, though Peek follows them without the phone (`settled`).
    static func pageReads(_ added: [String: ShopImport], parcels: [Parcel]) -> [String: UUID] {
        lines(added, parcels: parcels.filter(\.readsShopPage))
    }

    private static func lines(_ added: [String: ShopImport], parcels: [Parcel]) -> [String: UUID] {
        let ids = Set(parcels.map(\.id))
        return added.compactMapValues { line in line.parcel.flatMap { ids.contains($0) ? $0 : nil } }
    }

    /// What a read tells the server of a parcel added by its share link that is still to come (`Parcel.readsShopPage`):
    /// what its Track page said where it was read (`pick`), with its updates, and, where the parcel `waits` for a number
    /// (`Parcel.takesShopNumber`), the `number` its Track page or its orders page shows: an outside carrier's, or the
    /// shop's own where it delivers the parcel itself. Nil where it has neither a number the server takes nor an update.
    static func numberRequest(_ number: String?, pick: ShopPick?, site: String, rulesVersion: String,
                              readAt: Date, waits: Bool = true) -> ShopReadingRequest? {
        let read = pick.flatMap { readingRequest($0, site: site, rulesVersion: rulesVersion, readAt: readAt) }
        guard waits, let written = number.map(Self.number), (4...40).contains(written.count) else {
            return read.flatMap { ($0.updates ?? []).isEmpty ? nil : $0 }
        }
        var request = read
            ?? ShopReadingRequest(site: site, rulesVersion: rulesVersion, readAt: ISO8601DateFormatter().string(from: readAt))
        request.number = written
        return request
    }

    /// What the orders pages a read has just read (`orders`) tell of the returns of the parcels in Peek (`parcels`) added
    /// from `site`'s lists (`added`, by key), each where it is news to the server (`Parcel.shop`'s `returned`): a return
    /// under way, the parcel back with the shop, or a return called off, once the box says that the package stays. Money
    /// back alone ends a return the server knows of, and tells of none.
    static func returns(_ orders: [ShopReaderOrder], added: [String: ShopImport], parcels: [Parcel],
                        site: String) -> [(parcel: UUID, reading: ShopReturnReading)] {
        let inPeek = Dictionary(parcels.map { ($0.id, $0) }, uniquingKeysWith: { first, _ in first })
        var told: Set<UUID> = []
        return orders.flatMap { $0.packages ?? [] }.compactMap { box in
            guard let id = added[box.key]?.parcel, let shop = inPeek[id]?.shop, shop.site == site else { return nil }
            let state: ShopReturn
            switch (box.returned, shop.returned) {
            case ("under_way", nil): state = .underWay
            case ("back", nil), ("back", .underWay), ("refunded", .underWay): state = .back
            case (nil, .underWay) where box.stays == true: state = .calledOff
            default: return nil
            }
            guard told.insert(id).inserted else { return nil }
            return (id, ShopReturnReading(state: state, text: box.returnText))
        }
    }

    /// The site's lines added as parcels that Peek follows without the phone (`added`, by key; `followed`, the parcels
    /// the phone follows): their Track pages would tell Peek nothing, so a read opens none for them.
    static func settled(_ added: [String: ShopImport], followed: Set<UUID>) -> Set<String> {
        Set(added.compactMap { key, line in
            guard let parcel = line.parcel, !followed.contains(parcel) else { return nil }
            return key
        })
    }

    /// The packages of `orders` whose Track page a read opens: on the site, at most `mostTrackPages`, newest first, and
    /// none whose number the orders page names, nor one added as a parcel Peek follows without the phone (`settled`).
    /// Amazon's reads open those `trackPlan` says.
    static func trackPages(_ orders: [ShopReaderOrder], settled: Set<String> = []) -> [ShopReaderPackage] {
        var seen: Set<String> = []
        let boxes = orders.flatMap { $0.packages ?? [] }.filter {
            $0.track != nil && $0.number == nil && !settled.contains($0.key) && seen.insert($0.key).inserted
        }
        return Array(boxes.prefix(mostTrackPages))
    }

    /// The Track pages a read of Amazon opens for `orders`, what the orders pages list, against the site's last read on
    /// this device (`last`), and what it takes from that read instead (`ShopTrackPlan`). `added` are the site's lines in
    /// Peek, by key, `shared` the keys of those followed by a share link and still to come (`pageReads`), `phone` the
    /// parcels only the phone follows, `parcels` those in Peek, and `waiting` the orders kept without a number.
    ///
    /// - A package the last read saw delivered isn't opened again, nor one in Peek that is delivered there or that Peek
    ///   follows without the phone.
    /// - An open parcel in Peek goes first, the one read longest ago before the others, by the link kept of its page
    ///   where the orders pages no longer list it; `pageDue` says when it is opened again. Until then the server is sent
    ///   again what the page said, which one just added, or a send that failed, still owes it.
    /// - Then the packages not in Peek still to come, newest first: `mostNewPages` pages stay for them. Those the orders
    ///   page says were delivered are read once the list shows (`later`). One the last read listed without trying its page
    ///   isn't opened once delivered, unless that read was given up before its turn (`ShopReadKept.later`), an order in
    ///   Peek waits for its number, or its parcel was deleted from Peek since (`gone`, by key), which the list offers
    ///   again.
    /// - One that goes back to the shop has nothing more to tell: its page is opened only for an order that waits for its
    ///   number, or for a parcel deleted from Peek.
    /// - One whose page told nothing waits `pageAgain` while the orders page says the same, and isn't opened again once
    ///   delivered, unless an order waits for its number. One whose page didn't load is tried again at the next read,
    ///   after the others; one delivered, `pageAgain` later.
    static func trackPlan(_ orders: [ShopReaderOrder], last: ShopReadKept? = nil, added: [String: ShopImport] = [:],
                          shared: Set<String> = [], phone: Set<UUID> = [], parcels: [Parcel] = [],
                          waiting kept: [ParcelOrder] = [], gone: Set<String> = [], now: Date = Date()) -> ShopTrackPlan {
        let inPeek = Dictionary(parcels.map { ($0.id, $0) }, uniquingKeysWith: { first, _ in first })
        let before = Dictionary((last?.orders ?? []).flatMap { $0.packages ?? [] }.map { ($0.key, $0) },
                                uniquingKeysWith: { first, _ in first })
        let keptIDs = Set(kept.map(\.id))
        let keptNumbers = Set(kept.compactMap { $0.shopOrder.map(Self.number) })
        var plan = ShopTrackPlan()
        var turns: [(box: ShopReaderPackage, at: Date)] = []
        var new: [ShopReaderPackage] = []
        var delivered: [ShopReaderPackage] = []

        /// Whether the line `key` is a parcel in Peek still to come whose page tells Peek something.
        func open(_ key: String) -> Bool {
            guard let id = added[key]?.parcel else { return false }
            return shared.contains(key)
                || (phone.contains(id) && !ended.contains(inPeek[id]?.currentStage) && inPeek[id]?.shop?.returned == nil)
        }
        /// Whether an order Peek keeps without a number waits for this package's.
        func numbers(_ box: ShopReaderPackage) -> Bool {
            [box.key, orderKey(box.order)].contains { added[$0]?.order.map(keptIDs.contains) == true }
                || box.order.map { keptNumbers.contains(Self.number($0)) } == true
        }
        /// The last read saw the package delivered: its reading stands.
        func done(_ box: ShopReaderPackage) -> Bool {
            guard let reading = last?.readings[box.key], ended.contains(reading.trackingStage) else { return false }
            plan.known[box.key] = reading
            return true
        }
        /// The package's page told nothing or didn't load, and it isn't its turn yet.
        func waits(_ box: ShopReaderPackage) -> Bool {
            guard let seen = last?.pages?[box.key], let at = seen.at else { return false }
            let recent = now >= at && now.timeIntervalSince(at) < pageAgain
            let over = box.trackingStage == .delivered && !numbers(box)
            if seen.failed { return over && recent }
            return seen.missed == (box.status ?? "") && (over || recent)
        }
        func turn(_ box: ShopReaderPackage) {
            let seen = last?.pages?[box.key]
            if done(box) {
                plan.skipped += 1
            } else if pageDue(box, seen, parcel: added[box.key]?.parcel.flatMap { inPeek[$0] },
                              shared: shared.contains(box.key), now: now) {
                turns.append((box, seen?.at ?? .distantPast))
            } else {
                plan.skipped += 1
                let reading = last?.readings[box.key]
                if shared.contains(box.key) && seen?.missed == nil {
                    plan.known[box.key] = reading
                } else {
                    plan.earlier[box.key] = reading
                }
            }
        }

        var listed: Set<String> = []
        for box in orders.flatMap({ $0.packages ?? [] })
        where box.track != nil && box.number == nil && listed.insert(box.key).inserted {
            if open(box.key) {
                turn(box)
            } else if let id = added[box.key]?.parcel {
                // The phone followed it to its end.
                guard phone.contains(id) else { continue }
                plan.skipped += 1
                plan.earlier[box.key] = last?.readings[box.key]
            } else if done(box) || waits(box) {
                plan.skipped += 1
            } else if numbers(box) || (box.trackingStage != .delivered && !box.goesBack) {
                new.append(box)
            } else if box.goesBack, !gone.contains(box.key) {
                plan.skipped += 1
            } else if before[box.key] != nil, !gone.contains(box.key), last?.pages?[box.key]?.at == nil,
                      last?.readings[box.key] == nil, last?.later?.contains(box.key) != true {
                plan.skipped += 1
            } else {
                delivered.append(box)
            }
        }
        for key in added.keys.sorted() where !listed.contains(key) && open(key) {
            let parts = key.split(separator: "/", omittingEmptySubsequences: false).map(String.init)
            guard parts.count == 3, let track = last?.pages?[key]?.track ?? before[key]?.track else { continue }
            let box = ShopReaderPackage(order: parts[0], shipment: parts[1], index: parts[2], track: track)
            plan.unlisted.append(box)
            turn(box)
        }

        let first = turns.enumerated().sorted { ($0.element.at, $0.offset) < ($1.element.at, $1.offset) }.map(\.element.box)
        let mine = first.prefix(mostTrackPages - min(new.count, mostNewPages))
        plan.open = Array(mine + new.prefix(mostTrackPages - mine.count))
        plan.later = Array(delivered.prefix(mostTrackPages - plan.open.count))
        plan.over = delivered.dropFirst(plan.later.count).map(\.key).filter { last?.later?.contains($0) == true }
        for box in first.dropFirst(mine.count) { plan.earlier[box.key] = last?.readings[box.key] }
        return plan
    }

    /// Whether a read opens the Track page of an open parcel in Peek (`box`; `parcel`), last opened as `seen` says: at
    /// each read where only the phone follows it. Where Peek's server does, by its share link (`shared`), it checks the
    /// link all day and sees each stage, the expected day and the carrier there; only the page has Amazon's own updates,
    /// with their times and places, and the parcel's number. So the page is opened where it never was, once the server
    /// or the orders page says a stage the page didn't have yet, `pageAgain` after it was last opened, and at each read
    /// while an outside carrier's number is missing (`Parcel.waitsForShopNumber`). One that told nothing waits
    /// `pageAgain` too, unless the orders page says something else since; one that didn't load doesn't.
    static func pageDue(_ box: ShopReaderPackage, _ seen: ShopPageSeen?, parcel: Parcel?, shared: Bool, now: Date) -> Bool {
        guard let seen, let at = seen.at, now >= at, now.timeIntervalSince(at) < pageAgain else { return true }
        if let missed = seen.missed { return missed != (box.status ?? "") }
        if seen.failed || !shared || parcel?.waitsForShopNumber == true { return true }
        return [parcel?.currentStage, box.trackingStage].contains { stage in
            stage.map { !(seen.stages ?? []).contains($0.rawValue) } ?? false
        }
    }

    /// The Track pages of the packages of a read, as the next read goes by them (`ShopReadKept.pages`): what `last` kept
    /// of those still listed (`orders`) or open in Peek (`plan`), and of the pages it `opened`, by key, what they said,
    /// nil where the reader didn't understand one; `failed` are those that didn't load.
    static func pages(_ orders: [ShopReaderOrder], plan: ShopTrackPlan, opened: [String: ShopReaderParcel?],
                      failed: Set<String> = [], last: ShopReadKept?, added: [String: ShopImport], parcels: [Parcel], now: Date) -> [String: ShopPageSeen] {
        var pages: [String: ShopPageSeen] = [:]
        for box in orders.flatMap({ $0.packages ?? [] }) + plan.unlisted {
            var seen = last?.pages?[box.key] ?? ShopPageSeen()
            seen.track = box.track ?? seen.track
            if let said = opened[box.key] {
                let parcel = added[box.key]?.parcel.flatMap { id in parcels.first { $0.id == id } }
                seen.at = now
                seen.stages = [said?.trackingStage, parcel?.currentStage, box.trackingStage].compactMap { $0?.rawValue }
                seen.missed = said == nil ? box.status ?? "" : nil
            } else if failed.contains(box.key) {
                seen.at = now
                seen.stages = nil
                seen.missed = nil
            }
            if seen.at != nil || added[box.key]?.parcel != nil { pages[box.key] = seen }
        }
        return pages
    }

    /// The orders of the site's last read (`last`) past those the orders pages read so far list (`orders`), where the
    /// next pages have nothing new to tell of them: the pages join the last read's list, and each order past them is
    /// done, its packages delivered or in Peek, whose own pages are opened without the list. Nil where the next page is
    /// to be read: no such last read, one that read all the pages `wholeListAge` ago or more, or an order past them
    /// that waits, not shipped yet or not in Peek.
    static func older(_ orders: [ShopReaderOrder], last: ShopReadKept?, added: [String: ShopImport], now: Date) -> [ShopReaderOrder]? {
        guard let last, let wholeAt = last.wholeAt, now >= wholeAt, now.timeIntervalSince(wholeAt) < wholeListAge else { return nil }
        let listed = Set(orders.compactMap(\.order))
        let past = last.orders.filter { $0.order.map { !listed.contains($0) } ?? true }
        guard past.count < last.orders.count else { return nil }
        let done = past.allSatisfy { order in
            let packages = order.packages ?? []
            if packages.isEmpty { return order.nothing == true }
            return packages.allSatisfy { box in
                added[box.key]?.parcel != nil || box.trackingStage == .delivered
                    || last.pages?[box.key]?.missed == (box.status ?? "")
                    || (last.readings[box.key].map { ended.contains($0.trackingStage) } ?? false)
            }
        }
        return done ? past : nil
    }

    /// The pick list of `orders`, with the Track pages read (`readings`, by `ShopReaderPackage.key`): a package's number
    /// in Peek already (`inPeek`, numbers as `number(_:)` writes them) is shown as such, and so is a line added from an
    /// earlier list (`added`, by key: a package added as a parcel, or a line not shipped yet kept as an order, whose
    /// order's own line keeps its packages not shipped too); one its shop delivers itself is the shop's, `shop` being its
    /// name ("Amazon"). A package whose number the orders page names is read from it (`ShopReaderPackage.said`); one
    /// added as a parcel whose page wasn't read is in Peek; another whose page wasn't read this time (past
    /// `mostTrackPages`, or it didn't answer) is left for the next read, and so is an order left with none. A package the
    /// shop gave a share link for (`shares`, by key) is on its way, with or without a number. One that goes back to the
    /// shop, by its box or its Track page, is as one delivered: nothing of it is still to come. A Track page that says no
    /// stage leaves the word to the orders page. One whose money went back isn't waited for where neither page has its
    /// number or says where it is.
    ///
    /// A line deleted from Peek (`gone`, by key, which `added` is without) can be picked again but isn't ticked
    /// (`ShopPick.deleted`). Another package of its order, never in Peek itself, is new as any other while a package of
    /// the order is in Peek, archived or not, or once the shop says that each one deleted was delivered: many delete a
    /// parcel because it arrived. Else it isn't ticked either: a parcel was deleted on its way, the order before it had
    /// a number, or the shop no longer lists the deleted line, whose key it may have changed as the package shipped.
    ///
    /// Nor is a package ticked of which neither page says how far it is, where the order was placed more than
    /// `mostOrderDays` before the read (`at`; nil goes by no order's age).
    static func pickList(_ orders: [ShopReaderOrder], readings: [String: ShopReaderParcel], inPeek: Set<String>,
                         shop: String, added: [String: ShopImport] = [:], shares: [String: String] = [:],
                         gone: [String: ShopImport] = [:], at: Date? = nil) -> ShopPickList {
        let made = orders.map { order -> ShopPickOrder in
            let packages = order.packages ?? []
            let own = orderKey(order.order)
            let placed = order.placed.flatMap(day)
            let orderStage = order.stage.flatMap(OrderStage.init(rawValue:))
            let old = orderStage == nil && placed.flatMap { placed in at.map { days(from: placed, to: $0) > mostOrderDays } } == true
            let waiting = { (key: String) -> ShopPick.Kind in
                added[key] != nil || added[own]?.order != nil ? .inPeek : .notShipped
            }
            var picks: [ShopPick]
            if packages.isEmpty {
                let kind: ShopPick.Kind = order.nothing == true ? .nothing : waiting(own)
                picks = [ShopPick(key: own, kind: kind, index: 1, of: 1, carrier: nil, byShop: false,
                                  number: nil, status: nil, stage: nil, items: order.items ?? [], reading: nil)]
            } else {
                picks = packages.enumerated().compactMap { index, box in
                    let read = readings[box.key]
                    let boxItems = box.items ?? []
                    let items = boxItems.isEmpty && packages.count == 1 ? order.items ?? [] : boxItems
                    let words = box.goesBack ? box.returnText : nil
                    guard let reading = read ?? box.said else {
                        guard added[box.key]?.parcel != nil else { return nil }
                        return ShopPick(key: box.key, kind: .inPeek, index: index + 1, of: packages.count, carrier: nil,
                                        byShop: false, number: nil, status: words ?? box.status,
                                        stage: box.goesBack ? .delivered : nil, items: items, reading: nil)
                    }
                    let number = reading.number.map(Self.number).flatMap { $0.isEmpty ? nil : $0 }
                    let stage = reading.trackingStage ?? box.trackingStage
                    let over = box.goesBack || ended.contains(stage)
                    let share = shares[box.key]
                    let kind: ShopPick.Kind
                    if let number, inPeek.contains(number) || added[box.key]?.parcel != nil {
                        kind = .inPeek
                    } else if number != nil {
                        kind = over ? .delivered : .onTheWay
                    } else if share != nil, !over {
                        kind = .onTheWay
                    } else {
                        let waits = waiting(box.key)
                        let refunded = waits == .notShipped && stage == nil && box.returned == "refunded"
                        kind = over || refunded ? .nothing : waits
                    }
                    return ShopPick(
                        key: box.key, kind: kind, index: index + 1, of: packages.count, carrier: reading.carrier,
                        byShop: reading.carrier.map { fold($0) == fold(shop) } == true, number: number,
                        status: words ?? reading.text ?? box.status, stage: over ? .delivered : reading.trackingStage,
                        items: items, reading: read, share: share,
                        arrived: kind == .delivered && stage == .delivered, old: old && !over && stage == nil
                    )
                }
            }
            let deleted = (order.order ?? "").isEmpty ? [:] : gone.filter { $0.key.hasPrefix(own) }
            let parcels = Set(deleted.filter { $0.value.parcel != nil }.keys)
            let whole: Bool
            if deleted.isEmpty {
                whole = false
            } else if !parcels.isSubset(of: packages.map(\.key)) {
                whole = true
            } else if picks.contains(where: { $0.kind == .inPeek }) || added.keys.contains(where: { $0.hasPrefix(own) }) {
                whole = false
            } else {
                let arrived = packages.filter {
                    $0.goesBack || ((readings[$0.key] ?? $0.said)?.trackingStage ?? $0.trackingStage) == .delivered
                }
                whole = parcels.isEmpty || !parcels.isSubset(of: arrived.map(\.key))
            }
            for index in picks.indices where picks[index].pickable && (whole || gone[picks[index].key] != nil) {
                picks[index].deleted = true
            }
            return ShopPickOrder(order: order.order, placed: placed, items: order.items ?? [], picks: picks, stage: orderStage)
        }.filter { !$0.picks.isEmpty }
        return ShopPickList(onTheWay: made.filter { !$0.delivered }, delivered: made.filter(\.delivered))
    }

    /// `list` in the sections its screen shows (`ShopPickSections`), each in the list's order. A line in Peek is not
    /// shipped yet where it has no number and was kept as an order (`added`, by key: its own, or its order's line),
    /// else on its way, unless delivered; a delivered line added from the list stays in the delivered row.
    static func sections(_ list: ShopPickList, added: [String: ShopImport]) -> ShopPickSections {
        var sections = ShopPickSections()
        for order in list.orders {
            for pick in order.picks {
                let line = ShopPickSections.Line(pick: pick, order: order)
                switch pick.kind {
                case .onTheWay: sections.onTheWay.append(line)
                case .notShipped: sections.notShipped.append(line)
                case .delivered: sections.delivered.append(line)
                case .nothing: break
                case .inPeek:
                    guard pick.stage != .delivered else { break }
                    let kept = added[pick.key]?.parcel == nil
                        && (added[pick.key]?.order != nil || added[orderKey(order.order)]?.order != nil)
                    if kept && pick.number == nil && pick.share == nil {
                        sections.notShipped.append(line)
                    } else {
                        sections.onTheWay.append(line)
                    }
                }
            }
        }
        return sections
    }

    /// The key of an order's own line, which stands for it while it has no package: its number and a slash.
    static func orderKey(_ order: String?) -> String { "\(order ?? "")/" }

    /// What the lines `added` from a site's lists are now, against the `parcels` and the `orders` kept without a number
    /// in Peek, those archived among them: a line whose parcel or order is no longer there was deleted for good, on this
    /// device or another. A parcel merged into another stands as that one, and an order that got its number as its
    /// package's line. Nil for a list that wasn't read, as one that failed to load or the one this device saved: nothing
    /// missing from it was deleted.
    static func linesLeft(_ added: [String: ShopImport], parcels: [Parcel]?, orders: [ParcelOrder]?) -> ShopLinesLeft {
        guard let parcels else { return ShopLinesLeft(here: added) }
        let ids = Set(parcels.flatMap {
            [$0.id, $0.carrierData?.mergedPackageID, $0.carrierData?.originalPackageID].compactMap { $0 }
        })
        let packages = added.filter { $0.value.parcel.map(ids.contains) == true }
        // The numbers of the orders one of whose packages is in Peek.
        let order = { (key: String) in key.prefix { $0 != "/" } }
        let shipped = Set(packages.keys.map(order)).subtracting([""])
        let kept = orders.map { Set($0.map(\.id)) }
        let here = added.filter { key, line in
            if packages[key] != nil { return true }
            guard line.parcel == nil else { return false }
            guard let kept else { return true }
            return line.order.map(kept.contains) == true || shipped.contains(order(key))
        }
        return ShopLinesLeft(here: here, gone: added.filter { here[$0.key] == nil })
    }

    /// The lines of `list` that a read adds by itself, with their orders: those ticked as the list opens (on their way,
    /// or an order not shipped yet) that this device never showed the reader (`seen`, by key), nor their order's own
    /// line, so that an order the reader was shown before it shipped and left out stays out as its packages ship under
    /// keys of their own. Never a delivered package, nor a line in Peek already.
    static func automatic(_ list: ShopPickList, seen: Set<String>) -> [(pick: ShopPick, order: ShopPickOrder)] {
        list.orders.flatMap { order in
            order.picks.filter { pick in
                pick.pickable && pick.ticked && !seen.contains(pick.key) && !seen.contains(orderKey(order.order))
            }.map { (pick: $0, order: order) }
        }
    }

    /// The orders the account keeps without a tracking number under the shop's own number for them (`waiting`: kept by
    /// an assistant, by hand or on another device, from the shop named `shop` or none), by the key of the own line of
    /// `list`'s order of that number (`orderKey`): its first package to ship gives that order its number (`numbering`)
    /// instead of making a second parcel. Numbers compare by their letters and digits, in capitals, as the server's do.
    static func keptByNumber(_ list: ShopPickList, waiting: [ParcelOrder], shop: String) -> [String: UUID] {
        var kept: [String: UUID] = [:]
        for order in list.orders {
            guard let number = order.order.map(Self.number), !number.isEmpty,
                  let match = waiting.first(where: { candidate in
                      candidate.archivedAt == nil && candidate.shopOrder.map(Self.number) == number
                          && candidate.fromShop.map { fold($0.name) == fold(shop) } != false
                  })
            else { continue }
            kept[orderKey(order.order)] = match.id
        }
        return kept
    }

    /// The packages of `list` that give an order Peek keeps without a number (`kept`, the order's id by the key of the
    /// line it was kept from, for the orders still waiting) its number: in each order, the first package with a number,
    /// on its way or delivered, whose own line was kept, or whose order's was. Without one, the first in Peek already
    /// (the reader added its number, or another device did) whose parcel can take the order's place (`joins`, nil where the
    /// package is no parcel in Peek), whether or not this read saw its number. Where only the order's line was kept, that
    /// waits while another of its packages has no number yet or wasn't read, which the kept order may still stand for.
    /// Each order is given one number.
    static func numbering(_ list: ShopPickList, kept: [String: UUID],
                          joins: (_ pick: ShopPick, _ id: UUID) -> Bool? = { _, _ in nil }) -> [(pick: ShopPick, order: ShopPickOrder, id: UUID)] {
        var given: Set<UUID> = []
        return list.orders.flatMap { order -> [(pick: ShopPick, order: ShopPickOrder, id: UUID)] in
            let whole = kept[orderKey(order.order)]
            let numbered = { (pick: ShopPick) in pick.number != nil || pick.share != nil }
            let waits = order.picks.count < order.picks.first?.of ?? 0 || order.picks.contains { pick in
                !numbered(pick) && (pick.kind == .notShipped || pick.kind == .inPeek && whole.flatMap { joins(pick, $0) } == nil)
            }
            let new = order.picks.filter { numbered($0) && ($0.kind == .onTheWay || $0.kind == .delivered) }
                .map { (pick: $0, id: kept[$0.key] ?? whole) }
            let here = order.picks.filter { $0.kind == .inPeek }
                .map { (pick: $0, id: kept[$0.key] ?? (waits ? nil : whole)) }
                .filter { pick, id in id.flatMap { joins(pick, $0) } == true }
            return (new + here).compactMap { pick, id in
                guard let id, given.insert(id).inserted else { return nil }
                return (pick, order, id)
            }
        }
    }

    /// A tracking number as the pick list compares it with Peek's: capitals, without spaces or dashes.
    static func number(_ number: String) -> String {
        String(number.uppercased(with: Locale(identifier: "en_US_POSIX")).filter { $0.isLetter || $0.isNumber })
    }

    /// The name a parcel added from a read's list takes: its first item's, by `label(_:)`, else its order's first item's,
    /// else the shop's name. A package of several items says how many before its first one's ("3 items: Yoga mat"), in
    /// `language`.
    static func label(_ pick: ShopPick, in order: ShopPickOrder, shop: String,
                      language: String = AppLanguage.current.rawValue) -> String {
        let name = label((pick.items.first ?? order.items.first) ?? "")
        guard !name.isEmpty else { return shop }
        var seen: Set<String> = []
        let count = pick.items.filter { item in
            item.trimmingCharacters(in: .whitespacesAndNewlines).nonEmpty.map { seen.insert(fold($0)).inserted } ?? false
        }.count
        guard count > 1 else { return name }
        return ExtensionLocalizer(languageCode: language).text("shopImport.pick.items.many", count: count)
            .replacingOccurrences(of: "{{name}}", with: name)
    }

    /// A shop's long item title made a parcel's name, by the rule both apps share (shared/shop-import/labels.json's
    /// cases): without the bracketed groups it starts with, cut before its first separator (a dash, a bar, a comma, an
    /// opening bracket, a colon), and before a joining word ("for", "pour", …) once `labelLead` characters are kept, then
    /// at most `mostLabelLength` characters, on a word. A title that leaves nothing keeps its whole.
    static func label(_ title: String) -> String {
        let whole = labelSpaces.stringByReplacingMatches(in: title, range: NSRange(location: 0, length: (title as NSString).length),
                                                         withTemplate: " ").trimmingCharacters(in: CharacterSet(charactersIn: " "))
        var name = whole
        while let lead = labelLeadingGroup.firstMatch(in: name, range: NSRange(location: 0, length: (name as NSString).length)) {
            name = (name as NSString).replacingCharacters(in: lead.range, with: "")
        }
        let at = labelSeparators.compactMap { separator -> Int? in
            let found = (name as NSString).range(of: separator, options: .literal)
            return found.location == NSNotFound ? nil : found.location
        }.min()
        if let at { name = (name as NSString).substring(to: at) }
        var kept = ""
        for (index, word) in name.components(separatedBy: " ").enumerated() {
            if index > 0, kept.utf16.count >= labelLead, labelJoins.contains(word.lowercased()) { break }
            kept = index > 0 ? "\(kept) \(word)" : word
        }
        name = labelEdges(kept)
        if name.isEmpty { name = whole }
        let characters = Array(name.unicodeScalars)
        if characters.count > mostLabelLength {
            let most = String(String.UnicodeScalarView(characters.prefix(mostLabelLength)))
            let cut = Array(characters.prefix(mostLabelLength + 1))
            let space = cut.lastIndex(of: " ") ?? 0
            name = space > 0 ? String(String.UnicodeScalarView(cut[..<space])) : most
            name = labelEdges(name)
            if name.isEmpty { name = most }
        }
        return name
    }

    private static let labelJoins: Set<String> = ["for", "with", "pour", "avec", "für", "mit", "para", "con", "per", "com",
                                                  "voor", "met", "dla", "для"]
    private static let labelSeparators = [" - ", " – ", " — ", " | ", "|", ", ", "，", "、", "(", "（", "[", "【", ": ", "：", "; "]
    /// JavaScript's white space, which the rule's `\s` is.
    private static let labelSpace = "\t\n\u{0B}\u{0C}\r \u{A0}\u{1680}\u{2000}-\u{200A}\u{2028}\u{2029}\u{202F}\u{205F}\u{3000}\u{FEFF}"
    private static let labelSpaces = try! NSRegularExpression(pattern: "[\(labelSpace)]+")
    private static let labelLeadingGroup = try! NSRegularExpression(
        pattern: #"^ *(?:\([^)]*\)|\[[^\]]*\]|【[^】]*】|（[^）]*）) *"#)
    private static let labelEdge = Set("\t\n\u{0B}\u{0C}\r \u{A0}\u{1680}\u{2028}\u{2029}\u{202F}\u{205F}\u{3000}\u{FEFF}-–—|,;:/&+·•.".unicodeScalars)
        .union((UInt32(0x2000)...UInt32(0x200A)).compactMap { Unicode.Scalar($0) })

    /// `text` without the punctuation and spaces at its ends.
    private static func labelEdges(_ text: String) -> String {
        let scalars = text.unicodeScalars
        guard let first = scalars.firstIndex(where: { !labelEdge.contains($0) }),
              let last = scalars.lastIndex(where: { !labelEdge.contains($0) }) else { return "" }
        return String(scalars[first...last])
    }

    /// What an order kept without a number tells Peek, from `pick` of `order` on `shop`'s site: the shop's name, its
    /// number for the order where it fits the service's rule, the day it was placed, and how far the shop has come with it: the stage its orders page gives (Temu's), else what its
    /// Track page says, if read: sent (`shipped`, or out for delivery), being prepared (the shop's code for shipping
    /// soon, Amazon's), else ordered.
    static func orderDetails(_ pick: ShopPick, in order: ShopPickOrder, shop: String) -> ShopOrderDetails {
        let stage: OrderStage = order.stage ?? {
            switch pick.stage {
            case .accepted, .inTransit, .customs: return .shipped
            case .outForDelivery: return .outForDelivery
            default: return pick.reading?.code.map(fold) == "shippingsoon" ? .preparing : .ordered
            }
        }()
        let placed = order.placed.map { date in
            let day = Localizer.dateCalendar.dateComponents([.year, .month, .day], from: date)
            return String(format: "%04d-%02d-%02d", day.year ?? 0, day.month ?? 0, day.day ?? 0)
        }
        return ShopOrderDetails(shop: shop, orderedOn: placed, stage: stage, number: orderNumber(order.order))
    }

    /// A shop's number for an order as Peek keeps it (`shop_order`), by the service's rule: trimmed, at most 40
    /// characters, with a digit and at least four letters or digits. Nil where it doesn't fit.
    static func orderNumber(_ number: String?) -> String? {
        guard let number = number?.trimmingCharacters(in: .whitespacesAndNewlines), number.utf16.count <= 40 else { return nil }
        let digits = number.unicodeScalars.filter { (48...57).contains($0.value) }.count
        let letters = number.unicodeScalars.filter { (65...90).contains($0.value) || (97...122).contains($0.value) }.count
        return digits > 0 && digits + letters >= 4 ? number : nil
    }

    /// The carrier a package's `number` is filed under, beside the shop's word for it (`named`), as
    /// `CarrierCatalog.carrier(of:named:)` tells it; unknown leaves it to the server's checks.
    @MainActor
    static func carrier(_ number: String, named: String?, catalog: CarrierCatalog = .shared) -> CarrierID {
        catalog.carrier(of: number, named: named)
    }

    /// The parcel in Peek a line of the list is (`pick`), among `parcels`: the one it became (`added`, by key), else the
    /// one of its number.
    static func parcel(_ pick: ShopPick, added: [String: ShopImport], parcels: [Parcel]) -> Parcel? {
        if let id = added[pick.key]?.parcel, let parcel = parcels.first(where: { $0.id == id }) { return parcel }
        guard let number = pick.number else { return nil }
        return parcels.first { Self.number($0.trackingNumber) == number }
    }

    /// The order kept without a number in Peek that a line of `order` waits as (`pick`), among `orders`: its own line's,
    /// or its order's (`added`, by key).
    static func order(_ pick: ShopPick, in order: ShopPickOrder, added: [String: ShopImport],
                      orders: [ParcelOrder]) -> ParcelOrder? {
        guard let id = added[pick.key]?.order ?? added[orderKey(order.order)]?.order else { return nil }
        return orders.first { $0.id == id }
    }

    /// The items of a line the parcel's name doesn't say as they are: its full names, under the name the reader kept,
    /// joined by " · "; nil where the name is the one item.
    static func detail(_ items: [String], name: String) -> String? {
        let named = items.compactMap { $0.trimmingCharacters(in: .whitespacesAndNewlines).nonEmpty }
        guard !named.isEmpty, !(named.count == 1 && fold(named[0]) == fold(name)) else { return nil }
        return named.joined(separator: " · ")
    }

    /// What a read writes on a parcel in Peek from `shop`'s site: the shop's name where the parcel names none ("From
    /// Amazon"). None where it names one. The reader's name and note are never changed: a shop's item titles are too long
    /// for a note.
    static func description(_ parcel: Parcel, shop: String) -> ShopDescription? {
        guard parcel.fromShop == nil, let named = shop.trimmingCharacters(in: .whitespacesAndNewlines).nonEmpty else { return nil }
        return ShopDescription(shop: named)
    }

    /// What the phone read on `pick`'s Track page, as the server takes it for a parcel it follows from the phone.
    static func readingRequest(_ pick: ShopPick, site: String, rulesVersion: String, readAt: Date) -> ShopReadingRequest? {
        guard let reading = pick.reading else { return nil }
        let updates = (reading.updates ?? []).compactMap { update -> ShopReadingUpdate? in
            guard let at = update.at, let text = update.text else { return nil }
            return ShopReadingUpdate(at: at, text: text, place: update.place, code: update.code,
                                     stage: update.stage.flatMap(TrackingStage.init(rawValue:)))
        }
        let status = reading.code != nil || reading.stage != nil || reading.text != nil
            ? ShopReadingRequestStatus(code: reading.code, stage: reading.trackingStage, text: reading.text)
            : nil
        return ShopReadingRequest(site: site, rulesVersion: rulesVersion, readAt: ISO8601DateFormatter().string(from: readAt),
                                  status: status, updates: Array(updates.prefix(mostReadingUpdates)))
    }

    /// The day `value` (`2026-12-08`) at noon on this device's clock, or nil where it isn't one.
    private static func day(_ value: String) -> Date? {
        let parts = value.split(separator: "-").compactMap { Int($0) }
        guard parts.count == 3 else { return nil }
        let calendar = Localizer.dateCalendar
        let components = DateComponents(year: parts[0], month: parts[1], day: parts[2], hour: 12)
        guard let date = calendar.date(from: components),
              calendar.component(.day, from: date) == parts[2] else { return nil }
        return date
    }

    /// How many days on this device's calendar `end` is after `start`.
    private static func days(from start: Date, to end: Date) -> Int {
        let calendar = Localizer.dateCalendar
        return calendar.dateComponents([.day], from: calendar.startOfDay(for: start), to: calendar.startOfDay(for: end)).day ?? 0
    }

    /// Lowercase, without accents or what isn't a letter or digit: how names are compared.
    private static func fold(_ value: String) -> String {
        String(value.folding(options: [.diacriticInsensitive, .caseInsensitive], locale: Locale(identifier: "en_US_POSIX"))
            .lowercased().filter { $0.isLetter || $0.isNumber })
    }
}

/// What a read writes on a parcel in Peek (`ShopReading.description`): the shop it was bought from.
struct ShopDescription: Equatable {
    var shop: String
}

/// What a site's lines added from its lists are now (`ShopReading.linesLeft`), by key.
struct ShopLinesLeft: Equatable {
    /// Those still in Peek.
    var here: [String: ShopImport]
    /// Those whose parcel or order the reader deleted from Peek since, with what they had become.
    var gone: [String: ShopImport] = [:]
}

/// What a read of a site found, as the shop reader answered it, kept on this device to show its list again without
/// reading (`ShopRead.show`): its orders, the Track pages read and the share links the shop gave, by package, and when.
struct ShopReadKept: Codable, Equatable {
    var readAt: Date
    var orders: [ShopReaderOrder]
    var readings: [String: ShopReaderParcel]
    var shares: [String: String] = [:]
    /// The Track pages of the packages opened or in Peek, by key: those the orders pages list, and those of the open
    /// parcels in Peek they no longer do. Amazon's reads keep them.
    var pages: [String: ShopPageSeen]? = nil
    /// When a read of Amazon last read all the orders pages it reads (`ShopReading.older`); nil where one of them failed.
    var wholeAt: Date? = nil
    /// The lines deleted from Peek before this read (`ShopLinesLeft.gone`), which it read as those not in Peek.
    var gone: Set<String>? = nil
    /// The delivered packages whose Track pages it was still to open when it was given up, by key.
    var later: [String]? = nil

    /// Whether this read can't offer a line deleted from Peek since (`gone`, by key): it left the page of a package in
    /// Peek closed, or has no share link for one only the phone could follow without it (`shop` being the shop's name).
    func misses(_ gone: Set<String>, shop: String) -> Bool {
        orders.flatMap { $0.packages ?? [] }.contains { box in
            guard gone.contains(box.key), self.gone?.contains(box.key) != true, box.track != nil, box.said == nil else { return false }
            guard let reading = readings[box.key] else { return true }
            return shares[box.key] == nil && ShopReading.shares(reading, key: box.key, shop: shop, inPeek: [], added: [:])
        }
    }
}

/// A package's Track page, as the reads of its site saw it (`ShopReading.trackPlan`).
struct ShopPageSeen: Codable, Equatable {
    /// Its address, which opens it once the orders pages no longer list the package.
    var track: String? = nil
    /// When a read last opened it.
    var at: Date? = nil
    /// The stages it, the parcel in Peek and the orders page had then: nil where it didn't load.
    var stages: [String]? = nil
    /// What the orders page said of the package as the page told nothing of it: nil where it did tell.
    var missed: String? = nil

    /// It didn't load when a read last opened it.
    var failed: Bool { at != nil && stages == nil && missed == nil }
}

/// The Track pages a read of Amazon opens (`ShopReading.trackPlan`).
struct ShopTrackPlan: Equatable {
    /// The packages whose page is opened, in turn.
    var open: [ShopReaderPackage] = []
    /// The delivered ones whose page is opened after those, once the list shows (`ShopRead.rest`).
    var later: [ShopReaderPackage] = []
    /// Those the last read left for this one (`ShopReadKept.later`) that find no room in it either, by key: the next
    /// read's.
    var over: [String] = []
    /// What the last read's pages said of the packages that have arrived, and of the open parcels the server follows whose
    /// page stays closed, by key: it is this read's too.
    var known: [String: ShopReaderParcel] = [:]
    /// What the last read's pages said of the other parcels in Peek whose page stays closed, by key: for the list only.
    var earlier: [String: ShopReaderParcel] = [:]
    /// The open parcels in Peek the orders pages no longer list.
    var unlisted: [ShopReaderPackage] = []
    /// How many packages' pages stay closed for what is known of them.
    var skipped = 0
}

/// What a line of the pick list became in Peek: the parcel added, or the order kept until a number comes.
struct ShopImport: Codable, Equatable {
    var parcel: UUID? = nil
    var order: UUID? = nil
    /// When the shop gave the share link the parcel is followed by, asked for on the orders page
    /// (`ShopReading.listedShares`).
    var linkedAt: Date? = nil
    /// When a read last asked for that link in vain, or couldn't give it to the parcel.
    var triedAt: Date? = nil
}

/// What the lines of an account's pick lists became in Peek, by site and by the line's key (`ShopPick.key`), the lines
/// it was shown, so that a read adds by itself only packages it hasn't shown (`ShopReading.automatic`) and never one
/// the reader left out, and those whose parcel a read described
/// (`ShopReading.description`), once each: kept on this device alone, never synced, and kept when a site is
/// disconnected, for a later sign-in to it. What each site's last read found (`ShopReadKept`) is kept too, until the
/// site is disconnected.
struct ShopImports {
    /// The most lines kept as seen for a site: a read shows a few dozen at most.
    static let mostSeen = 500

    let defaults: UserDefaults

    init(defaults: UserDefaults = .standard) {
        self.defaults = defaults
    }

    /// `site`'s lines added for `account`, by key.
    func of(_ account: UUID, site: String) -> [String: ShopImport] {
        all(account)[site] ?? [:]
    }

    /// The line `key` of `site` became the parcel `id`, followed since `linkedAt` by a share link of the orders page's,
    /// if it is, and asked for one in vain at `triedAt`, if it was.
    func parcel(_ account: UUID, site: String, key: String, id: UUID, linkedAt: Date? = nil, triedAt: Date? = nil) {
        put(account, site, key, ShopImport(parcel: id, linkedAt: linkedAt, triedAt: triedAt))
    }

    /// The line `key` of `site` was kept as the order `id`, until its number comes.
    func order(_ account: UUID, site: String, key: String, id: UUID) {
        put(account, site, key, ShopImport(order: id))
    }

    /// The keys of the lines of `site`'s pick lists `account` was shown on this device.
    func seen(_ account: UUID, site: String) -> Set<String> {
        Set(allSeen(account)[site] ?? [])
    }

    /// `account` was shown `keys` in a pick list of `site`: kept, the latest `mostSeen` of each site.
    func saw(_ account: UUID, site: String, keys: [String]) {
        var all = allSeen(account)
        let kept = all[site] ?? []
        var added: [String] = []
        for key in keys where !kept.contains(key) && !added.contains(key) { added.append(key) }
        guard !added.isEmpty else { return }
        all[site] = Array((kept + added).suffix(Self.mostSeen))
        defaults.set(try? JSONEncoder().encode(all), forKey: Self.seenKey(account))
    }

    /// The keys of the lines of `site` whose parcel a read described for `account` on this device.
    func described(_ account: UUID, site: String) -> Set<String> {
        Set(allDescribed(account)[site] ?? [])
    }

    /// A read described the parcel of the line `key` of `site`: kept, the latest `mostSeen` of each site.
    func describe(_ account: UUID, site: String, key: String) {
        var all = allDescribed(account)
        let kept = all[site] ?? []
        guard !kept.contains(key) else { return }
        all[site] = Array((kept + [key]).suffix(Self.mostSeen))
        defaults.set(try? JSONEncoder().encode(all), forKey: Self.describedKey(account))
    }

    /// What the last read of `site` found for `account`, if one kept it here.
    func kept(_ account: UUID, site: String) -> ShopReadKept? {
        allKept(account)[site]
    }

    /// The read of `site` found `kept`: it stands for the site's last read.
    func keep(_ account: UUID, site: String, _ kept: ShopReadKept) {
        var all = allKept(account)
        all[site] = kept
        defaults.set(try? JSONEncoder().encode(all), forKey: Self.keptKey(account))
    }

    /// What `site`'s last read found goes: the site was disconnected.
    func forget(_ account: UUID, site: String) {
        var all = allKept(account)
        guard all.removeValue(forKey: site) != nil else { return }
        defaults.set(try? JSONEncoder().encode(all), forKey: Self.keptKey(account))
    }

    /// `from`'s lines, the lines it was shown and described, and its sites' last reads join `to`'s, `to`'s own kept where
    /// both have one; `from`'s go.
    func move(from: UUID, to: UUID) {
        var lines = all(to)
        for (site, theirs) in all(from) { lines[site] = (lines[site] ?? [:]).merging(theirs) { mine, _ in mine } }
        if !lines.isEmpty { defaults.set(try? JSONEncoder().encode(lines), forKey: Self.key(to)) }
        for (site, keys) in allSeen(from) { saw(to, site: site, keys: keys) }
        for (site, keys) in allDescribed(from) { keys.forEach { describe(to, site: site, key: $0) } }
        let reads = allKept(to).merging(allKept(from)) { mine, _ in mine }
        if !reads.isEmpty { defaults.set(try? JSONEncoder().encode(reads), forKey: Self.keptKey(to)) }
        defaults.removeObject(forKey: Self.key(from))
        defaults.removeObject(forKey: Self.seenKey(from))
        defaults.removeObject(forKey: Self.describedKey(from))
        defaults.removeObject(forKey: Self.keptKey(from))
    }

    /// The order `old`, kept from a line, is `new` from now on: a guest's order moved into the account.
    func renumber(_ account: UUID, order old: UUID, to new: UUID) {
        var lines = all(account)
        var changed = false
        for (site, kept) in lines {
            for (key, line) in kept where line.order == old {
                lines[site]?[key] = ShopImport(parcel: line.parcel, order: new)
                changed = true
            }
        }
        if changed { defaults.set(try? JSONEncoder().encode(lines), forKey: Self.key(account)) }
    }

    private func put(_ account: UUID, _ site: String, _ key: String, _ value: ShopImport) {
        var all = all(account)
        all[site, default: [:]][key] = value
        defaults.set(try? JSONEncoder().encode(all), forKey: Self.key(account))
    }

    private func all(_ account: UUID) -> [String: [String: ShopImport]] {
        defaults.data(forKey: Self.key(account)).flatMap { try? JSONDecoder().decode([String: [String: ShopImport]].self, from: $0) } ?? [:]
    }

    private func allSeen(_ account: UUID) -> [String: [String]] {
        defaults.data(forKey: Self.seenKey(account)).flatMap { try? JSONDecoder().decode([String: [String]].self, from: $0) } ?? [:]
    }

    private func allDescribed(_ account: UUID) -> [String: [String]] {
        defaults.data(forKey: Self.describedKey(account)).flatMap { try? JSONDecoder().decode([String: [String]].self, from: $0) } ?? [:]
    }

    private func allKept(_ account: UUID) -> [String: ShopReadKept] {
        defaults.data(forKey: Self.keptKey(account)).flatMap { try? JSONDecoder().decode([String: ShopReadKept].self, from: $0) } ?? [:]
    }

    static func key(_ account: UUID) -> String { "sdt.shopImports.v1.\(account.uuidString.lowercased())" }

    static func seenKey(_ account: UUID) -> String { "sdt.shopImportsSeen.v1.\(account.uuidString.lowercased())" }

    static func describedKey(_ account: UUID) -> String { "sdt.shopImportsDescribed.v1.\(account.uuidString.lowercased())" }

    static func keptKey(_ account: UUID) -> String { "sdt.shopReadKept.v1.\(account.uuidString.lowercased())" }
}

extension Parcel {
    /// Whether this parcel, added from a shop by its share link, is still to come: Peek's server follows it from the
    /// link, whose page says little of a package the shop delivers itself, so a read opens its Track page again and
    /// sends the server what it said, shown among the parcel's updates (`ShopReading.numberRequest`). Not one that goes
    /// back to the shop, which only its orders page tells (`ShopReading.returns`).
    var readsShopPage: Bool {
        guard let shop, shop.returned == nil else { return false }
        return carrier == .amazonOrder && !isArchived && currentStage != .delivered && currentStage != .returned
    }

    /// Whether this parcel, added from a shop by its share link (`readsShopPage`), takes the number its Track page shows:
    /// the server lists none for it yet (`delivery_tracking_number`), nor followed the parcel to another carrier. That is
    /// the outside carrier's that the link's page names but never numbers, which the server asks with it, or the shop's
    /// own where it delivers the parcel itself, which the server lists beside the link (`ShopReading.numberRequest`).
    var takesShopNumber: Bool {
        guard readsShopPage else { return false }
        return (carrierData?.deliveryTrackingNumber ?? "").isEmpty && carrierData?.originalCarrier == nil
    }

    /// Whether this parcel, added from a shop by its share link, waits for an outside carrier's number: the link's page
    /// names the carrier that has it but never its number, which only its Track page shows (`takesShopNumber`).
    var waitsForShopNumber: Bool {
        guard takesShopNumber, let carrier = carrierData?.deliveryCarrier else { return false }
        return !carrier.rawValue.hasPrefix("amazon")
    }
}
