import Foundation
import ImageIO
import UniformTypeIdentifiers

// One read of a shop's site for Import from shops: its pages out of sight, the new packages on their way it adds by
// itself, then the list of what it found and what Add does with the lines ticked. ShopReading.swift holds what the reader
// answers and the list; the screen is ShopReadView.swift. Android's is ui/settings/ShopRead.kt.

/// Where a read of a shop's site stands.
enum ShopReadState: Equatable {
    /// Reading the orders, then their Track pages: "Reading your Amazon orders…", the shop named.
    case reading
    /// The packages found, some of them still to add, for the reader to pick from.
    case picking(ShopPickList)
    /// No package to offer: "No orders on their way".
    case nothing
    /// The packages found, all in Peek: the list, greyed, under "3 Amazon parcels added" where the read added some by
    /// itself, else "All in Peek already".
    case allInPeek(ShopPickList)
    /// The shop asked the reader to sign in again: the sign-in frame takes over.
    case signedOut
    /// The shop asked for a check that only the reader answers: the sign-in frame opens on it.
    case check
    /// A page didn't load in time, or the reader didn't recognise it.
    case failed
}

/// One read of `site`, in a page of the reader's data store for it that the read's screen holds out of sight
/// (`page`): the orders page the rules name and the next ones (at most three), then the Track pages of the newest
/// packages (at most ten) but those added as parcels Peek follows without the phone, each read by the shop reader
/// (`reader`, with the shop's rules as served, `served`) once it has loaded, and given up after `pageTimeout`. Where
/// the rules say how, the shop is asked for the share link of a package still to come, shipped or not, that only the
/// phone could follow (at most five), which Peek's server follows once it is added; or, on the orders page, for those of
/// the packages it lists with their numbers (at most ten, `ShopReading.listedShares`), which tell the shop's own steps
/// before the carrier's first scan, for a package to add and for a parcel already in Peek. A parcel added by its share link
/// that an outside carrier has now has its Track page read again, and the server is given the carrier's number it shows.
/// An orders or Track page the reader doesn't understand
/// yet is read again every half second until it does or that time is up: some shops build those pages in the browser
/// after they have loaded. A page still loading after `slowPage` is read as it stands. A sign-in or check page stops it,
/// and so does the shop's refusal of the orders (403), its check, which only the reader can pass, on the shop's own page.
/// One refused again right after the reader did, or with no screen to show the page on (not `asksCheck`), failed. The
/// Track pages of packages delivered already, which are only listed for the reader to add, come once the list shows
/// (`rest`). A read that may add (`run(_:with:)`) adds by itself the
/// packages on their way and the orders not shipped yet that this device never showed the reader (`automatic`), but none
/// the reader deleted from Peek since it was added, which the list offers again (`ShopPick.deleted`). It ends
/// with the list of what it found, or why there is none (`state`), and what the server is told (`outcome`), with the
/// census of the page it ended on where it failed or didn't understand it, and why no page came (`report`). The page stays on the shop's site,
/// and nothing leaves the device during a read but what it moves on in Peek: what it adds, an order kept without a
/// number takes the first one its packages show, the parcels the phone follows from the site hear what their Track pages
/// say, and those going back to the shop what the orders page says. What each line added became is kept on this device (`imports`, for `account`), and so is what the read found, which
/// shows the list again without reading (`show`). Where the shop's signed rules ask for them (`samples`), the reader may
/// then send Peek the page masked (`sample`).
@MainActor
final class ShopRead: ObservableObject, Identifiable, ShopPageOwner {
    let rules: ShopImportRules
    let site: ShopImportSite
    let account: UUID
    let store: UUID
    let start: URL?
    nonisolated let id = UUID()

    @Published private(set) var state: ShopReadState = .reading
    /// How far the read is, 0 to 1: the orders page, then each Track page.
    @Published private(set) var progress: Double = 0
    /// The list as far as the read has come: the lines its orders pages give, each line of a Track page as it is read;
    /// nil before the orders pages are read. The list the read ends with takes its place.
    @Published private(set) var partial: ShopPickList?
    /// The ticks of the pick list, by line: what the reader changed, over what the list opens with.
    @Published private var ticks: [String: Bool] = [:]
    /// The ticked lines are being added.
    @Published private(set) var adding = false
    /// How far an Add is: the ticked lines tried, of how many. A guest's go at the pace their lookups allow
    /// (`ShopLookupPace`), so a long list shows its progress.
    @Published private(set) var addingDone = 0
    @Published private(set) var addingOf = 0
    /// The lines added from this read, or found in Peek as it added them (`addOne`), which show as Already in Peek.
    @Published private(set) var done: Set<String> = []
    /// The lines this read added by itself (`ShopReading.automatic`), in the order it added them.
    @Published private(set) var automatic: [String] = []
    /// Why a line the read would have added by itself couldn't be, the first: it stays in the list, ticked.
    private(set) var automaticFailure: Error?
    /// What the site's lines became in Peek, by key: those added from earlier lists, then from this one.
    @Published private(set) var became: [String: ShopImport] = [:]
    /// The site's lines deleted from Peek before this read, by key (`Holding.gone`).
    private var gone: Set<String> = []
    /// The parcels this read's lines became, by number: a shop that puts several orders in one box shows its number on each.
    private var boxes: [String: UUID] = [:]
    /// The list shows what the site's last read found, kept on this device, without a page (`show`).
    private(set) var fromKept = false
    /// Why a line ticked couldn't be added, under the list, until the next Add.
    @Published var failure: String?

    /// What the server is told of the read, once it has ended.
    private(set) var outcome: ShopReadResultRequestOutcome?
    /// The shop reader's last answer, on whatever page: the census a read that failed or wasn't understood reports.
    private(set) var last: ShopReaderAnswer?
    /// Why the page opened last didn't come, or off the site to where it was sent: nil where nothing went wrong.
    private(set) var pageFailure: ShopReadFailure?
    /// A page of the read is being masked to send.
    @Published private(set) var sampling = false
    /// Why pages of this read were sent, and kept: each is offered once.
    @Published private(set) var sent: Set<ShopPageSampleRequestWhy> = []

    /// The page the read runs in, once its screen has made it.
    var page: ShopWebPage? {
        didSet { if let page { post(.attached(page)) } }
    }

    private let served: String
    private let reader: String
    private let imports: ShopImports?
    private let pageTimeout: Duration
    private let slowPage: Duration
    private let now: () -> Date
    /// Orders the shop refuses are its check, for the reader to answer; else the read failed.
    private let asksCheck: Bool
    /// The reader has just answered the shop's check in the sign-in frame: one met again at once failed.
    private let checked: Bool
    /// Whether the read may offer to send Peek a page: an account's (`ParcelStore.sendsShopPages`).
    private let sendsPages: Bool
    /// When the Track pages were read, which the readings sent say, and a list shown again says ("Read 2 hours ago").
    private(set) var readAt: Date
    /// The page loaded last was the shop's answer of an HTTP error.
    private var errorPage = false
    /// The host of the page that came for the address loaded last, nil while none has.
    private var host: String?
    private lazy var script = ShopReading.script(source: reader, rules: served, site: site.site)
    private lazy var readyScript = ShopReading.readyScript(source: reader, rules: served, site: site.site)
    private lazy var sampleScript = ShopReading.sampleScript(source: reader, rules: served, site: site.site)
    private lazy var shareScript = ShopReading.shareScript(source: reader, rules: served, site: site.site)
    /// The share links the shops gave on this device and when, by site and package: a package's link is asked for once,
    /// one of the orders page's once a day (`ShopReading.listedShareAgain`).
    static var links: [String: (link: String, at: Date)] = [:]

    /// What the read waits for, in the order it came.
    private enum Event {
        case attached(ShopWebPage)
        case finished
        case failed
        /// The shop sent the page asked for off its site: it doesn't come.
        case refused
        /// A time `arm` set has come, by its number: a page's deadline, or the moment to read a page again.
        case timer(Int)
        /// `rest` is to stop.
        case halted
        case cancelled
    }

    private var events: [Event] = []
    private var waiting: CheckedContinuation<Event, Never>?
    private var timers = 0
    private var cancelled = false
    /// The lines that give an order kept without a number its number (`number`): one that couldn't waits for the next
    /// read, and isn't added by itself in the order's place.
    private var numbering: Set<String> = []
    /// What the read has found, while Track pages of delivered packages are left to open (`rest`).
    private var left: Told?
    /// Whether `run` left some for after its list, which isn't all the site has before `rest` has read them.
    private(set) var hasRest = false
    /// They are being opened.
    private var resting: Task<Void, Never>?
    /// The page is wanted for something else: they are left to the next read.
    private var halted = false

    init(rules: ShopImportRules, site: ShopImportSite, account: UUID, served: String, reader: String,
         imports: ShopImports? = nil, pageTimeout: Duration = .seconds(30), slowPage: Duration = ShopReading.slowPage,
         sendsPages: Bool = true, asksCheck: Bool = true, checked: Bool = false,
         now: @escaping () -> Date = Date.init) {
        self.rules = rules
        self.site = site
        self.account = account
        store = shopDataStore(account: account, site: site.site, defaults: imports?.defaults ?? .standard)
        self.sendsPages = sendsPages
        self.asksCheck = asksCheck
        self.checked = checked
        start = rules.ordersURL(site)
        self.served = served
        self.reader = reader
        self.imports = imports
        self.pageTimeout = pageTimeout
        self.slowPage = slowPage
        self.now = now
        readAt = now()
    }

    // MARK: The page's events

    func navigation(to url: URL?, mainFrame: Bool, followed: Bool) -> ShopNavigation {
        // A read follows no link: nothing of it opens in the browser.
        let going = rules.navigation(site, to: url, mainFrame: mainFrame, followed: followed)
        return going == .browser ? .block : going
    }

    func at(_ url: URL, error: Bool) {
        errorPage = error
        host = url.host?.lowercased()
    }

    func loading(_ fraction: Double) {}

    func loadFailed() { post(.failed) }

    func refused() { post(.refused) }

    func elsewhere(_ url: URL) {}

    func finished(_ url: URL) { post(.finished) }

    // MARK: Reading

    /// What a read is read against on this device.
    struct Holding {
        /// The numbers in Peek, as `ShopReading.number` writes them.
        var inPeek: Set<String> = []
        /// The parcels in Peek the phone follows from the site (the shop's own delivery, as Amazon's), by number as
        /// `inPeek` holds them.
        var followed: [String: UUID] = [:]
        /// The site's lines added from earlier lists and still in Peek, by key.
        var added: [String: ShopImport] = [:]
        /// Those deleted from Peek since (`ShopReading.linesLeft`).
        var gone: [String: ShopImport] = [:]
        /// The orders kept without a number, waiting for one.
        var waiting: [ParcelOrder] = []
        /// The site's lines added as parcels that take the number their Track pages show, by key (`ShopReading.numberWaits`).
        var numberWaits: [String: UUID] = [:]
        /// The site's lines added as parcels by their share links that are still to come, by key (`ShopReading.pageReads`).
        var pageReads: [String: UUID] = [:]
        /// The parcels in Peek, which a read describes (`ShopReading.description`).
        var parcels: [Parcel] = []
        /// They are a guest's, kept on this iPhone.
        var guest = false
    }

    /// Reads the site, numbers in Peek already being `inPeek` (as `ShopReading.number` writes them); answers the
    /// outcome, or nil where the read was given up (its screen closed) before it ended.
    func run(inPeek: Set<String>) async -> ShopReadResultRequestOutcome? {
        await run(Holding(inPeek: inPeek), with: nil)
    }

    /// Reads the site against what `holding` says Peek holds; with `adder`, the orders still waiting for a number take
    /// theirs from the packages found, the parcels the phone follows hear what their Track pages said, and the lines new
    /// to the reader on their way are added (`ShopReading.automatic`). Answers the outcome, or nil where the read was
    /// given up (its screen closed) before it ended.
    func run(_ holding: Holding, with adder: Adder?) async -> ShopReadResultRequestOutcome? {
        await withTaskCancellationHandler {
            await read(holding, adder)
        } onCancel: {
            Task { @MainActor [weak self] in self?.post(.cancelled) }
        }
    }

    /// What the orders and Track pages of a read told so far.
    private struct Told {
        let holding: Holding
        let shop: String
        let began: Date
        /// The site's last read here, for Amazon's.
        let last: ShopReadKept?
        let orders: [ShopReaderOrder]
        let wholeAt: Date?
        let plan: ShopTrackPlan
        /// What the Track pages said, by key: this read's, and the last one's that stand.
        var readings: [String: ShopReaderParcel]
        /// The pages opened, by key, with what they said: nil where the reader didn't understand one.
        var seen: [String: ShopReaderParcel?] = [:]
        /// The ones that didn't load.
        var failed: Set<String> = []
        /// The share links the shop gave, by key.
        var shares: [String: String] = [:]
        /// The delivered packages whose page is still to open.
        var later: [ShopReaderPackage]

        /// The Track pages the list goes by.
        private var shown: [String: ShopReaderParcel] { plan.earlier.merging(readings) { _, read in read } }

        /// The list as far as the read has come.
        var list: ShopPickList {
            ShopReading.pickList(orders, readings: shown, inPeek: holding.inPeek, shop: shop, added: holding.added,
                                 shares: shares, gone: holding.gone, at: began)
        }

        /// What this device keeps of the read, `amazon`'s with what its next one goes by.
        func kept(_ readAt: Date, amazon: Bool) -> ShopReadKept {
            var kept = ShopReadKept(readAt: readAt, orders: orders, readings: shown, shares: shares, gone: Set(holding.gone.keys))
            guard amazon else { return kept }
            kept.wholeAt = wholeAt
            kept.pages = ShopReading.pages(orders, plan: plan, opened: seen, failed: failed, last: last,
                                           added: holding.added, parcels: holding.parcels, now: readAt)
            let next = later.map(\.key) + plan.over
            kept.later = next.isEmpty ? nil : next
            return kept
        }
    }

    /// Opens the Track pages of the delivered packages that `run` left for after its list, one at a time: each adds its
    /// line as it is read. Those left where the reader closes the list, or a page asks them to sign in, are the next
    /// read's. Answers whether it came to its end: not where there were none, nor where it was stopped (`halt`).
    @discardableResult
    func rest() async -> Bool {
        guard left != nil, resting == nil else { return false }
        halted = false
        let reading = Task { await readRest() }
        resting = reading
        await withTaskCancellationHandler {
            await reading.value
        } onCancel: {
            Task { @MainActor [weak self] in self?.halt() }
        }
        resting = nil
        return !halted && !Task.isCancelled
    }

    /// Stops `rest`, whose page may still be used: to send it, or for a list its screen shows again.
    private func halt() {
        guard resting != nil, !halted else { return }
        halted = true
        post(.halted)
    }

    private func readRest() async {
        defer { left = nil }
        while !halted, let page, var told = left, !told.later.isEmpty {
            let box = told.later.removeFirst()
            let opened = await load(box, before: told.later.first, on: page, &told)
            if halted { return }
            if case .stopped = opened { return }
            // Disconnected meanwhile, or read again elsewhere: what is kept of the site is no longer this read's.
            if let imports, imports.kept(account, site: site.site)?.readAt != readAt { return }
            left = told
            imports?.keep(account, site: site.site, told.kept(readAt, amazon: amazon))
            state = listed(told.list)
        }
    }

    private func read(_ holding: Holding, _ adder: Adder?) async -> ShopReadResultRequestOutcome? {
        became = holding.added
        gone = Set(holding.gone.keys)
        left = nil
        let began = now()
        // What the site's last read found here: Amazon's reads don't do again what it settles.
        let before = imports?.kept(account, site: site.site)
        let earlier = amazon ? before : nil
        guard let page = await attached() else {
            pageFailure = ShopReadFailure(reason: .noPage)
            return cancelled ? nil : end(.failed, .failed)
        }
        guard let start else { return end(.failed, .failed) }
        guard let first = await open(page, start) else {
            if cancelled { return nil }
            // The shop's error may be its sign-in or its check.
            if errorPage, let last, let stop = stopped(last) { return stop }
            if asksCheck, !checked, pageFailure?.isRefusal == true { return end(.check, .check) }
            return end(.failed, .failed)
        }
        if let stop = stopped(first) { return stop }
        guard first.page == Self.orders, first.understood == true else { return end(.failed, .notUnderstood) }
        var orders = first.orders ?? []
        // The next orders pages, while the shop has more: one that fails or isn't understood ends them, and so does one
        // that joins the last read's list, whose older orders then stand (`ShopReading.older`).
        var opened: Set<URL> = [start]
        var more = first.next
        var wholeAt: Date? = began
        var older: [ShopReaderOrder] = []
        while opened.count < ShopReading.mostOrdersPages, let next = more.flatMap(URL.init(string:)) {
            if let past = ShopReading.older(orders, last: earlier, added: holding.added, now: began) {
                older = past
                wholeAt = earlier?.wholeAt
                break
            }
            guard opened.insert(next).inserted else { break }
            guard let answer = await open(page, next) else {
                if cancelled { return nil }
                wholeAt = nil
                break
            }
            if let stop = stopped(answer) { return stop }
            guard answer.page == Self.orders, answer.understood == true else {
                wholeAt = nil
                break
            }
            let known = Set(orders.compactMap(\.order))
            orders += (answer.orders ?? []).filter { $0.order.map { !known.contains($0) } ?? true }
            more = answer.next
        }
        let pages = opened.count
        // What the pages say now, which the last read's older orders may not.
        let current = orders
        orders += older
        // A parcel added by its share link and still to come has its Track page read again: the server shows what it
        // says, and takes the number it shows until it lists one.
        let pageReads = holding.pageReads.merging(holding.numberWaits) { read, _ in read }
        let phone = Set(holding.followed.values)
        var plan = ShopTrackPlan()
        if amazon {
            plan = ShopReading.trackPlan(orders, last: earlier, added: holding.added, shared: Set(pageReads.keys), phone: phone,
                                         parcels: holding.parcels, waiting: holding.waiting,
                                         gone: Set(holding.gone.keys), now: began)
        } else {
            plan.open = ShopReading.trackPages(orders, settled: ShopReading.settled(holding.added, followed: phone)
                .subtracting(pageReads.keys))
        }
        let tracks = plan.open
        var told = Told(holding: holding, shop: rules.name, began: began, last: earlier, orders: orders, wholeAt: wholeAt, plan: plan,
                        readings: plan.known, later: plan.later)
        var asks = 0
        var asked = 0
        var sharing = true
        readAt = now()
        // The shop is asked for the links its orders page gives, from the page the read is on.
        let carrier = rules.shareCarrier.map(CarrierID.init(rawValue:))
        let asking = carrier.map {
            ShopReading.listedShares(orders, carrier: $0, added: holding.added,
                                     seen: (imports?.seen(account, site: site.site) ?? []).union(holding.gone.keys),
                                     parcels: holding.parcels, guest: holding.guest, now: readAt)
        } ?? []
        let steps = pages + asking.count + tracks.count + min(told.later.count, 1)
        // The list as far as the read has come, once the orders pages are read, then as each Track page is.
        partial = told.list
        for (index, wanted) in asking.enumerated() {
            progress = Double(pages + index) / Double(steps)
            if index > 0 { await wait(ShopReading.listedSharePause) }
            if cancelled { return nil }
            let shared = await share(page, key: wanted.package.key, asked: ShopReading.shareScript(
                source: reader, rules: served, site: site.site, of: wanted.package),
                                     since: readAt.addingTimeInterval(-ShopReading.listedShareAgain))
            if cancelled { return nil }
            if shared == .none { break }
            if case .link(let link) = shared { told.shares[wanted.package.key] = link }
            if case .failed(let why) = shared { adder?.shareFailed(why) }
        }
        for (index, box) in tracks.enumerated() {
            progress = Double(pages + asking.count + index) / Double(steps)
            if box.track != nil { asks += 1 }
            let loaded = await load(box, before: index + 1 < tracks.count ? tracks[index + 1] : told.later.first, on: page, &told)
            if cancelled { return nil }
            if case .stopped(let answer) = loaded, let stop = stopped(answer) { return stop }
            guard case .read(let parcel) = loaded else { continue }
            defer { partial = told.list }
            guard sharing, asked < ShopReading.mostShares, !box.goesBack,
                  ShopReading.shares(parcel, key: box.key, shop: rules.name, inPeek: holding.inPeek, added: holding.added)
            else { continue }
            asked += 1
            let shared = await share(page, key: box.key, asked: shareScript)
            if cancelled { return nil }
            switch shared {
            case .link(let link): told.shares[box.key] = link
            case .none: sharing = false
            case .failed(let why): adder?.shareFailed(why)
            }
        }
        // The delivered packages come after the list, unless it has nothing without them.
        while !told.later.isEmpty, listed(told.list) == .nothing {
            progress = Double(steps - 1) / Double(steps)
            let box = told.later.removeFirst()
            if box.track != nil { asks += 1 }
            let loaded = await load(box, before: told.later.first, on: page, &told)
            if cancelled { return nil }
            if case .stopped(let answer) = loaded, let stop = stopped(answer) { return stop }
        }
        progress = 1
        adder?.readTime(site.site, Self.readTime(later: before != nil, now().timeIntervalSince(began), lists: pages,
                                                 opened: asks, skipped: plan.skipped))
        imports?.keep(account, site: site.site, told.kept(readAt, amazon: amazon))
        let list = told.list
        if let adder {
            // What the parcels in Peek hear is what this read's pages said, those off the orders pages too.
            let unlisted = plan.unlisted.map { ShopReaderOrder(order: $0.order, packages: [$0]) }
            let said = ShopReading.pickList(orders + unlisted, readings: told.readings, inPeek: holding.inPeek,
                                            shop: rules.name, added: holding.added, shares: told.shares)
            await follow(said, holding.followed, adder)
            await number(list, holding, adder)
            await sendShared(said, orders, pageReads, waiting: Set(holding.numberWaits.keys), adder)
            await describe(list, holding, adder)
            adopt(list, holding)
            await sendReturns(current, holding, adder)
        }
        // The server hears what the list was before the read added to it: a read that found lines to add has read.
        let found = listed(list) == .picking(list)
        if let adder {
            await addAutomatic(list, adder)
            if let carrier { await link(asking, told.shares, to: carrier, adder) }
        }
        if !told.later.isEmpty { left = told }
        hasRest = left != nil
        return end(listed(list), found ? .read : .nothing)
    }

    /// What came of opening a Track page.
    private enum Loaded {
        /// The shop reader read it.
        case read(ShopReaderParcel)
        /// It didn't load, or the reader didn't understand it.
        case nothing
        /// The shop asks the reader to sign in, or for a check.
        case stopped(ShopReaderAnswer)
    }

    /// Opens the Track page of `box`, the package `next` coming after it, and puts what it says in `told`.
    private func load(_ box: ShopReaderPackage, before next: ShopReaderPackage?, on page: ShopWebPage,
                      _ told: inout Told) async -> Loaded {
        guard let track = box.track.flatMap(URL.init(string:)) else { return .nothing }
        // The next page is told from this one, still loading, by its shipment: without one, this one loads to its end.
        let early = next == nil || next?.shipment != nil
        guard let answer = await open(page, track, of: amazon ? box : nil, early: early) else {
            told.failed.insert(box.key)
            return .nothing
        }
        // The link kept of a package the orders pages no longer list may ask to sign in where they don't.
        if answer.page == Self.signIn, told.plan.unlisted.contains(where: { $0.key == box.key }) {
            told.failed.insert(box.key)
            return .nothing
        }
        if answer.page == Self.signIn || answer.page == Self.check { return .stopped(answer) }
        guard answer.page == Self.track, answer.understood == true, let parcel = answer.parcel else {
            told.seen.updateValue(nil, forKey: box.key)
            return .nothing
        }
        told.seen[box.key] = parcel
        told.readings[box.key] = parcel
        return .read(parcel)
    }

    /// The list the read shows: to pick from, or all in Peek; nil while it reads, or where it found none or stopped.
    var list: ShopPickList? {
        switch state {
        case .picking(let list), .allInPeek(let list): list
        default: nil
        }
    }

    /// The lines of `list` this read adds by itself (`ShopReading.automatic`, against the lines this device showed the
    /// reader, `seen`, less those added, deleted since or not: such a line wasn't left out, so the packages of an order
    /// kept without a number are added as they ship) that aren't in Peek yet: none added from this read or an earlier
    /// one, nor one that numbers an order kept without a number, which waits for the next read where it couldn't.
    private func pending(_ list: ShopPickList, seen: Set<String>) -> [(pick: ShopPick, order: ShopPickOrder)] {
        ShopReading.automatic(list, seen: seen.subtracting(became.keys).subtracting(gone)).filter { line in
            !done.contains(line.pick.key) && became[line.pick.key] == nil && !numbering.contains(line.pick.key)
        }
    }

    /// Adds by itself the lines of `list` the reader was never shown that are on their way or not shipped yet
    /// (`pending`), each as Add adds it, kept as added by itself (`automatic`) and counted (`shop-import-auto-add`, by
    /// site), but one that was a parcel in Peek already. One that can't be added stays in the list, ticked, and the first
    /// failure is kept (`automaticFailure`); the day's lookups spent, or the read given up, stop the rest, which would
    /// fail alike.
    private func addAutomatic(_ list: ShopPickList, _ adder: Adder) async {
        automaticFailure = nil
        for (pick, order) in pending(list, seen: imports?.seen(account, site: site.site) ?? []) {
            do {
                let added = try await addOne(pick, order, adder)
                done.insert(pick.key)
                guard added else { continue }
                automatic.append(pick.key)
                adder.automatic(site.site)
            } catch {
                if automaticFailure == nil { automaticFailure = error }
                if error is DeviceLookupsSpent || error is CancellationError || Task.isCancelled { break }
            }
        }
    }

    /// Where a read whose list is `list` stands: to pick from, else all in Peek already, else nothing to add.
    private func listed(_ list: ShopPickList) -> ShopReadState {
        if list.picks.contains(where: { $0.pickable && !done.contains($0.key) }) { return .picking(list) }
        let inPeek = !done.isEmpty || list.picks.contains { $0.kind == .inPeek }
        return inPeek ? .allInPeek(list) : .nothing
    }

    /// Shows what the site's last read found (`kept`) against what `holding` says Peek holds now, without a page or a
    /// read: its list, all in Peek already, or nothing to add. What its lines add is as a read's.
    func show(_ kept: ShopReadKept, _ holding: Holding) {
        fromKept = true
        readAt = kept.readAt
        became = holding.added
        gone = Set(holding.gone.keys)
        progress = 1
        state = listed(ShopReading.pickList(kept.orders, readings: kept.readings, inPeek: holding.inPeek, shop: rules.name,
                                            added: holding.added, shares: kept.shares, gone: holding.gone, at: kept.readAt))
    }

    /// Keeps, as if added from the list, each line of `list` found in Peek by its number alone, the parcel having come by
    /// hand or from an email: once the reader deletes it, no read adds it by itself.
    private func adopt(_ list: ShopPickList, _ holding: Holding) {
        for pick in list.picks where pick.kind == .inPeek && became[pick.key] == nil {
            guard let parcel = ShopReading.parcel(pick, added: became, parcels: holding.parcels) else { continue }
            keep(pick.key, parcel.id)
        }
    }

    /// Writes on the parcels in Peek of `list` the shop's name where one names none (`ShopReading.description`). Each
    /// line once on this device; one that doesn't reach the server is tried with the next read.
    private func describe(_ list: ShopPickList, _ holding: Holding, _ adder: Adder) async {
        let described = imports?.described(account, site: site.site) ?? []
        for pick in list.picks where pick.kind == .inPeek && !described.contains(pick.key) {
            guard let parcel = ShopReading.parcel(pick, added: holding.added, parcels: holding.parcels) else { continue }
            await describe(parcel, pick.key, adder)
        }
    }

    /// Writes on `parcel`, the line `key`'s, the shop's name, counted (`shop-import-described`, by site) where it changed
    /// it.
    private func describe(_ parcel: Parcel, _ key: String, _ adder: Adder) async {
        guard let change = ShopReading.description(parcel, shop: rules.name) else {
            imports?.describe(account, site: site.site, key: key)
            return
        }
        do {
            try await adder.describe(parcel, change)
            imports?.describe(account, site: site.site, key: key)
            adder.described(site.site)
        } catch {}
    }

    /// Sends what this read's Track pages said of the parcels in Peek the phone follows from the site (`followed`): they
    /// move on with each read. One that doesn't reach the server waits for the next read.
    private func follow(_ list: ShopPickList, _ followed: [String: UUID], _ adder: Adder) async {
        for pick in list.picks where pick.kind == .inPeek {
            guard let number = pick.number, let parcel = followed[number],
                  let reading = ShopReading.readingRequest(pick, site: site.site, rulesVersion: rules.version, readAt: readAt)
            else { continue }
            try? await adder.reading(parcel, reading)
        }
    }

    /// Gives the orders kept without a number from earlier lists, or kept elsewhere under the shop's number for the
    /// order (`ShopReading.keptByNumber`), and still waiting, the first number their packages show
    /// (`ShopReading.numbering`): each becomes that parcel, counted (`shop-import-numbered`, by site), and leaves the
    /// list as Already in Peek. Where the package is a parcel in Peek already, that one takes the order's place, if it can
    /// (`ParcelStore.joins`). One that can't be numbered waits for the next read.
    private func number(_ list: ShopPickList, _ holding: Holding, _ adder: Adder) async {
        var kept: [String: UUID] = [:]
        for (key, line) in holding.added {
            if let id = line.order, holding.waiting.contains(where: { $0.id == id }) { kept[key] = id }
        }
        for (key, id) in ShopReading.keptByNumber(list, waiting: holding.waiting, shop: rules.name)
        where kept[key] == nil && !kept.values.contains(id) {
            kept[key] = id
        }
        func inPeek(_ pick: ShopPick) -> Parcel? { ShopReading.parcel(pick, added: holding.added, parcels: holding.parcels) }
        func waits(_ id: UUID) -> ParcelOrder? { holding.waiting.first { $0.id == id } }
        let numbered = ShopReading.numbering(list, kept: kept) { pick, id in
            inPeek(pick).map { parcel in waits(id).map { adder.joins(parcel, $0) } ?? false }
        }
        for (pick, order, id) in numbered {
            numbering.insert(pick.key)
            do {
                if pick.kind == .inPeek {
                    guard let parcel = inPeek(pick), let kept = waits(id) else { continue }
                    let joined = try await adder.join(parcel, kept, site.site)
                    if became[pick.key]?.parcel == nil { keep(pick.key, joined.id) }
                } else {
                    try await addOne(pick, order, adder, label: waits(id)?.label, kept: id)
                    done.insert(pick.key)
                }
                adder.numbered(site.site)
            } catch {}
        }
    }

    /// Sends each parcel of `reads` (by line), added by its share link and still to come, what its Track page said:
    /// Peek's server shows its updates among the parcel's. One that takes a number (`waiting`) is given the one its Track
    /// page shows, else its line of the orders page (`orders`): the server asks an outside carrier with it at once, and
    /// follows the parcel there once it has scanned it, or lists the shop's own beside the link. Counted as the server takes it
    /// (`shop-import-share-numbered` with a number, else `shop-import-share-read`, by site); one that doesn't reach the
    /// server waits for the next read.
    private func sendShared(_ list: ShopPickList, _ orders: [ShopReaderOrder], _ reads: [String: UUID],
                            waiting: Set<String>, _ adder: Adder) async {
        guard !reads.isEmpty else { return }
        var said: [String: ShopReaderPackage] = [:]
        for box in orders.flatMap({ $0.packages ?? [] }) where said[box.key] == nil { said[box.key] = box }
        for (key, parcel) in reads.sorted(by: { $0.key < $1.key }) {
            let pick = list.picks.first { $0.key == key }
            guard let request = ShopReading.numberRequest(pick?.number ?? said[key]?.number, pick: pick, site: site.site,
                                                          rulesVersion: rules.version, readAt: readAt,
                                                          waits: waiting.contains(key))
            else { continue }
            do {
                try await adder.reading(parcel, request)
                if request.number != nil { adder.shareNumbered(site.site) } else { adder.shareRead(site.site) }
            } catch {}
        }
    }

    /// Tells the server of the parcels in Peek whose return the orders pages just read (`orders`) say has started, has
    /// ended or was called off (`ShopReading.returns`). The server counts them (`shop_import_returns_total`); one that
    /// doesn't reach it waits for the next read.
    private func sendReturns(_ orders: [ShopReaderOrder], _ holding: Holding, _ adder: Adder) async {
        for (parcel, reading) in ShopReading.returns(orders, added: became, parcels: holding.parcels, site: site.site) {
            try? await adder.reading(parcel, ShopReadingRequest(
                site: site.site, rulesVersion: rules.version, readAt: ISO8601DateFormatter().string(from: readAt), returned: reading))
        }
    }

    /// Gives each parcel in Peek of `listed` the share link the shop gave for it (`shares`, by line), under the `carrier`
    /// that follows it: Peek's server then shows the shop's own steps, and asks the parcel's delivery carrier as before.
    /// Counted (`shop-import-linked`, by site). One the shop gave no link for, or that can't be given it, waits a day
    /// (`ShopReading.listedShareAgain`).
    private func link(_ listed: [ShopReading.ListedShare], _ shares: [String: String], to carrier: CarrierID,
                      _ adder: Adder) async {
        for wanted in listed {
            let key = wanted.package.key
            guard let parcel = wanted.parcel else { continue }
            if cancelled { return }
            do {
                guard let link = shares[key] else { throw Unlinked() }
                try await adder.follow(parcel, carrier, link)
                keep(key, parcel.id, linkedAt: readAt)
                adder.linked(site.site)
            } catch {
                // The day's lookups are spent, or the read was given up: the next read gives them theirs.
                if error is DeviceLookupsSpent || cancelled || Task.isCancelled { return }
                if !(error is Unlinked) { adder.shareFailed("unresolved") }
                keep(key, parcel.id, linkedAt: became[key]?.linkedAt, triedAt: readAt)
            }
        }
    }

    /// The shop gave no link for a parcel in Peek.
    private struct Unlinked: Error {}

    /// The line `key` is the parcel `id` in Peek, followed since `linkedAt` by a link of the orders page's, if it is, and
    /// asked for one in vain at `triedAt`, if it was.
    private func keep(_ key: String, _ id: UUID, linkedAt: Date? = nil, triedAt: Date? = nil) {
        imports?.parcel(account, site: site.site, key: key, id: id, linkedAt: linkedAt, triedAt: triedAt)
        became[key] = ShopImport(parcel: id, linkedAt: linkedAt, triedAt: triedAt)
    }

    /// The lines of this read's list it would add by itself, against the lines the reader was shown (`seen`), that it
    /// couldn't add: those a read on opening tells of as new packages where it added none.
    func fresh(_ seen: Set<String>) -> [ShopPick] {
        guard let list else { return [] }
        return pending(list, seen: seen).map(\.pick)
    }

    /// What the shop answered when asked for a package's share link.
    private enum Shared: Equatable {
        case link(String)
        /// The shop's rules have no way to ask.
        case none
        /// Why none came: the reader couldn't ask (`unasked`), the shop gave none (`refused`), or nothing came in time
        /// (`timeout`).
        case failed(String)
    }

    /// Asks the shop for the share link of a package (`key`) with the script `asked` on the page that shows it, its Track
    /// page or the orders page, as its Share button does, and waits for it, at most `ShopReading.shareTimeout` and no
    /// longer than a page. A link the shop gave on this device after `since` isn't asked for again.
    private func share(_ page: ShopWebPage, key: String, asked: String, since: Date = .distantPast) async -> Shared {
        let saved = "\(site.site) \(key)"
        if let given = Self.links[saved], given.at > since { return .link(given.link) }
        switch ShopReaderAnswer.of(await page.evaluate(asked))?.share {
        case nil: return .none
        case false?: return .failed("unasked")
        case true?: break
        }
        let deadline = arm(min(ShopReading.shareTimeout, pageTimeout))
        while true {
            if let answer = ShopReading.sharedLink(await page.evaluate(ShopReading.shared)) {
                guard let link = answer else { return .failed("refused") }
                Self.links[saved] = (link, readAt)
                return .link(link)
            }
            let again = arm(Self.shareAgain)
            looked: while true {
                switch await next() {
                case .timer(let at) where at == again: break looked
                case .timer(let at) where at == deadline: return .failed("timeout")
                case .cancelled: return .failed("cancelled")
                default: continue
                }
            }
        }
    }

    /// Waits `time`, or until the read is given up.
    private func wait(_ time: Duration) async {
        let over = arm(time)
        while true {
            switch await next() {
            case .timer(let at) where at == over: return
            case .cancelled: return
            default: continue
            }
        }
    }

    /// How often a share link asked for is looked for.
    private static let shareAgain: Duration = .milliseconds(250)

    /// Whether the read is Amazon's, which the rules of `ShopReading.trackPlan` and `older` were made for.
    private var amazon: Bool { rules.shop == "amazon" }

    /// The end of a read that a sign-in or check page stops, else nil. A check met again right after the reader answered
    /// the shop's (`checked`) failed: the frame, which starts at the orders, may never be shown it, and would open again.
    private func stopped(_ answer: ShopReaderAnswer) -> ShopReadResultRequestOutcome? {
        switch answer.page {
        case Self.signIn: end(.signedOut, .signedOut)
        case Self.check: checked ? end(.failed, .failed) : end(.check, .check)
        default: nil
        }
    }

    private func end(_ state: ShopReadState, _ outcome: ShopReadResultRequestOutcome) -> ShopReadResultRequestOutcome {
        self.state = state
        self.outcome = outcome
        partial = nil
        return outcome
    }

    /// The page, once the screen has made it: nil where it didn't in time, or the read was given up.
    private func attached() async -> ShopWebPage? {
        if let page { return page }
        let deadline = arm(pageTimeout)
        while true {
            switch await next() {
            case .attached(let page): return page
            case .timer(let at) where at == deadline: return nil
            case .cancelled: return nil
            default: continue
            }
        }
    }

    /// Loads `url` and answers what the shop reader reads there once a page has loaded that it recognises: nil where
    /// the load failed, the shop answered with an error or sent the page off its site, nothing came in time, or the read
    /// was given up (`pageFailure` says which). An orders or Track page it doesn't understand may still be building
    /// itself, as a shop's script fills it in after the load: it is read again every `readAgain` until the reader
    /// understands it, and answered as it last read at the deadline. A page that hasn't loaded to its end after
    /// `slowPage` is read as it stands, as often, and taken once it is a sign-in, a check or says what it is for
    /// (`says`); at the deadline, once more, as it is then.
    ///
    /// Amazon sends its Track pages whole: the one of `box` is read from `trackPagePace` on while its pictures load, and
    /// taken once it says all it can (`whole`), unless `early` is false; one not understood is given up
    /// `trackPageSettles` after it has loaded.
    private func open(_ page: ShopWebPage, _ url: URL, of box: ShopReaderPackage? = nil,
                      early taken: Bool = true) async -> ShopReaderAnswer? {
        events.removeAll { if case .cancelled = $0 { false } else { true } }
        errorPage = false
        host = nil
        pageFailure = nil
        defer { if pageFailure == nil { pageFailure = page.failure } }
        let deadline = arm(pageTimeout)
        // The page of the package before, which may still finish loading as this one is asked for.
        let left = box?.shipment == nil || last?.parcel?.shipment == nil ? nil : last?.parcel
        var early = taken ? box.map { _ in arm(ShopReading.trackPagePace) } : nil
        var settled: Int?
        var loaded = false
        // A page has loaded to its end.
        var ended = false
        // The page it loaded instead, if it did.
        var elsewhere: ShopReaderAnswer?
        // The last answer of an orders or Track page the reader didn't understand, and the time set to read it again.
        var building: ShopReaderAnswer?
        var again = box == nil ? arm(slowPage) : nil
        page.load(url)
        while true {
            switch await next() {
            case .finished:
                if errorPage {
                    // An error page says how it is built too: the census reported is its own.
                    if let answer = ShopReaderAnswer.of(await page.evaluate(script)) { last = answer }
                    return nil
                }
                loaded = true
                ended = true
            case .timer(let at) where at == early:
                if let box, !errorPage, let answer = ShopReaderAnswer.of(await page.evaluate(readyScript)),
                   Self.whole(answer, box) {
                    last = answer
                    return answer
                }
                early = arm(Self.readAgain)
                continue
            case .timer(let at) where at == settled:
                return building ?? elsewhere
            case .timer(let at) where at == again && box == nil:
                // One that has loaded may be followed by another, still loading.
                if host != nil, let answer = await looked(page, readyScript, within: Self.busyPage) {
                    last = answer
                    if errorPage { return nil }
                    if Self.says(answer) || ended && answer.page != Self.other && !Self.unbuilt(answer) { return answer }
                    if Self.unbuilt(answer) { building = answer }
                }
                again = arm(Self.readAgain)
                continue
            case .timer(let at) where at == again:
                // The shop has answered with an error page since: it ends this as it finishes loading.
                if errorPage { continue }
            case .failed: return nil
            case .refused:
                // One that came before stays.
                if host == nil { return nil }
                continue
            case .timer(let at) where at == deadline:
                guard box == nil else { return building }
                let answer = await late(page, building)
                if answer == nil, !ended { pageFailure = page.failure ?? ShopReadFailure(reason: .slow, host: host) }
                return answer
            case .cancelled, .halted: return nil
            case .attached, .timer: continue
            }
            let answer = ShopReaderAnswer.of(await page.evaluate(script))
            if box != nil {
                if let left, let parcel = answer?.parcel, Self.same(parcel, left) { continue }
                if loaded {
                    loaded = false
                    early = nil
                    settled = arm(ShopReading.trackPageSettles)
                }
            }
            if let answer { last = answer }
            if let answer, Self.unbuilt(answer) {
                building = answer
            } else if let answer, answer.page != Self.other {
                return answer
            } else if box != nil {
                elsewhere = answer
            }
            if building != nil { again = arm(Self.readAgain) }
        }
    }

    /// What the page reads as with its time up: what the reader understands there, a sign-in or a check, else `building`,
    /// as it last read. One the shop hasn't sent whole says only how it is built, or that it is one of those two.
    private func late(_ page: ShopWebPage, _ building: ShopReaderAnswer?) async -> ShopReaderAnswer? {
        guard host != nil else { return building }
        if let answer = await looked(page, readyScript, within: Self.lastLook) {
            last = answer
            if errorPage { return nil }
            return answer.page == Self.other ? building : answer
        }
        guard building == nil, let answer = await looked(page, script, within: Self.lastLook) else { return building }
        last = answer
        return !errorPage && Self.stops(answer) ? answer : nil
    }

    /// What `script` answers on the page, waited for `limit` at most: a page busy with its own scripts may never answer.
    private func looked(_ page: ShopWebPage, _ script: String, within limit: Duration) async -> ShopReaderAnswer? {
        let first = FirstAnswer()
        return ShopReaderAnswer.of(await withCheckedContinuation { waiting in
            first.waiting = waiting
            Task { first.take(await page.evaluate(script)) }
            Task {
                try? await Task.sleep(for: limit)
                first.take(nil)
            }
        })
    }

    /// Takes the first of two answers.
    @MainActor
    private final class FirstAnswer {
        var waiting: CheckedContinuation<String?, Never>?

        func take(_ answer: String?) {
            waiting?.resume(returning: answer)
            waiting = nil
        }
    }

    /// Whether `answer` is of a page that ends a read: the shop's sign-in or its check.
    private static func stops(_ answer: ShopReaderAnswer) -> Bool { answer.page == signIn || answer.page == check }

    /// Whether a page still loading says what it is for already: it ends the read, or shows orders, or a package's number
    /// and updates. An orders page with none yet may be about to show them.
    private static func says(_ answer: ShopReaderAnswer) -> Bool {
        if stops(answer) { return true }
        guard answer.understood == true else { return false }
        return answer.orders?.isEmpty == false || answer.parcel?.number?.nonEmpty != nil && answer.parcel?.updates?.isEmpty == false
    }

    /// Whether `answer` is all the Track page of `box` can say: its number and its updates, none of which come later.
    /// Never for a box whose link names no shipment, which the page of another package could be taken for.
    private static func whole(_ answer: ShopReaderAnswer, _ box: ShopReaderPackage) -> Bool {
        guard answer.page == track, answer.understood == true, box.shipment != nil, let parcel = answer.parcel else { return false }
        return parcel.order == box.order && parcel.shipment == box.shipment && parcel.index == box.index
            && parcel.number?.nonEmpty != nil && parcel.updates?.isEmpty == false
    }

    /// Whether two Track pages are of one package.
    private static func same(_ one: ShopReaderParcel, _ other: ShopReaderParcel) -> Bool {
        one.order == other.order && one.shipment == other.shipment && one.index == other.index
    }

    /// How long a read took and what it opened, for the counter `shop-import-read-time`: whether this device kept an
    /// earlier read of the site, seconds, orders pages, Track pages opened and those left closed.
    static func readTime(later: Bool, _ seconds: TimeInterval, lists: Int, opened: Int, skipped: Int) -> String {
        "\(later ? "later" : "first") \(max(0, Int(seconds.rounded()))) \(lists) \(opened) \(skipped)"
    }

    /// Whether `answer` is of an orders or Track page the reader didn't understand: one a shop builds in the browser
    /// may not show its orders yet.
    private static func unbuilt(_ answer: ShopReaderAnswer) -> Bool {
        (answer.page == orders || answer.page == track) && answer.understood != true
    }

    /// How long a page still building waits before it is read again.
    private static let readAgain: Duration = .milliseconds(500)
    /// How long a page still loading has to answer the reader, and one whose time is up.
    private static let busyPage: Duration = .seconds(5)
    private static let lastLook: Duration = .seconds(2)

    /// The next event, as it comes.
    private func next() async -> Event {
        if cancelled { return .cancelled }
        if !events.isEmpty { return events.removeFirst() }
        return await withCheckedContinuation { waiting = $0 }
    }

    private func post(_ event: Event) {
        if case .cancelled = event { cancelled = true }
        if let waiting {
            self.waiting = nil
            waiting.resume(returning: event)
        } else {
            events.append(event)
        }
    }

    /// A time `delay` from now, which comes as an event with its number.
    private func arm(_ delay: Duration) -> Int {
        timers += 1
        let number = timers
        Task { [weak self] in
            try? await Task.sleep(for: delay)
            self?.post(.timer(number))
        }
        return number
    }

    // MARK: Picking

    /// Whether `pick` is ticked: as the list opens unless the reader changed it.
    func ticked(_ pick: ShopPick) -> Bool {
        pick.pickable && !done.contains(pick.key) && (ticks[pick.key] ?? pick.ticked)
    }

    func tick(_ pick: ShopPick, _ on: Bool) {
        if pick.pickable && !done.contains(pick.key) && !adding { ticks[pick.key] = on }
    }

    /// Ticks every line that can be.
    func tickAll(_ list: ShopPickList) {
        tickAll(list.picks)
    }

    /// Ticks every line of `picks` that can be: those the list shows.
    func tickAll(_ picks: [ShopPick]) {
        guard !adding else { return }
        for pick in picks where pick.pickable && !done.contains(pick.key) { ticks[pick.key] = true }
    }

    /// The lines ticked, with their orders.
    func picked(_ list: ShopPickList) -> [(pick: ShopPick, order: ShopPickOrder)] {
        list.orders.flatMap { order in order.picks.filter { ticked($0) }.map { (pick: $0, order: order) } }
    }

    /// How a read adds what it adds by itself and what the reader ticked, and numbers the orders kept: `ParcelStore`'s,
    /// or a test's fake.
    struct Adder {
        /// Adds a parcel of the shop's site: the number, its name, its carrier and the site, and the link the carrier
        /// tracks it by where it needs one; in place of the order kept without a number (`order`) where it is that
        /// order's; saved as delivered where the shop says it arrived (`delivered`).
        var add: @MainActor (_ number: String, _ label: String, _ carrier: CarrierID, _ site: String, _ order: UUID?,
                             _ trackingURL: String?, _ delivered: Bool) async throws -> Parcel
        /// Whether a parcel in Peek can take the place of an order kept without a number (`ParcelStore.joins`).
        var joins: @MainActor (_ parcel: Parcel, _ order: ParcelOrder) -> Bool
        /// Gives that order the parcel its package is already, on a site (`ParcelStore.join`).
        var join: @MainActor (_ parcel: Parcel, _ order: ParcelOrder, _ site: String) async throws -> Parcel
        /// Keeps an order without a number yet, by its name, with its shop, day and stage, and answers it.
        var keepOrder: @MainActor (_ label: String, _ details: ShopOrderDetails) async throws -> ParcelOrder
        /// What the phone read on the Track page of a parcel the server can't follow, or the carrier's number of one it
        /// follows from a share link.
        var reading: @MainActor (_ parcel: UUID, _ value: ShopReadingRequest) async throws -> Void
        /// The carrier a number is filed under.
        var carrier: @MainActor (_ number: String, _ named: String?) -> CarrierID = { ShopReading.carrier($0, named: $1) }
        /// An order kept without a number took one, on a site.
        var numbered: @MainActor (_ site: String) -> Void = { DeliveryAnalytics.shared.action("shop-import-numbered", reason: $0) }
        /// The parcel a shop's share link names, as Peek reads it: nil where it names none Peek follows by its link.
        var link: @MainActor (_ link: String) async -> ShopLinkOutcome.Found? = { _ in nil }
        /// A parcel was added by its share link, on a site.
        var shared: @MainActor (_ site: String) -> Void = { DeliveryAnalytics.shared.action("shop-import-shared", reason: $0) }
        /// A parcel added by its share link was given its carrier's number, on a site.
        var shareNumbered: @MainActor (_ site: String) -> Void = {
            DeliveryAnalytics.shared.action("shop-import-share-numbered", reason: $0)
        }
        /// A parcel added by its share link was sent what its Track page said, on a site.
        var shareRead: @MainActor (_ site: String) -> Void = {
            DeliveryAnalytics.shared.action("shop-import-share-read", reason: $0)
        }
        /// Files a parcel in Peek under the carrier that follows it by its share link.
        var follow: @MainActor (_ parcel: Parcel, _ carrier: CarrierID, _ link: String) async throws -> Void = { _, _, _ in }
        /// A parcel in Peek was given its share link, on a site.
        var linked: @MainActor (_ site: String) -> Void = { DeliveryAnalytics.shared.action("shop-import-linked", reason: $0) }
        /// A share link didn't come (`unasked`, `refused`, `timeout`), or Peek couldn't read it (`unresolved`).
        var shareFailed: @MainActor (_ why: String) -> Void = {
            DeliveryAnalytics.shared.action("shop-import-share-failed", reason: $0)
        }
        /// Writes on a parcel in Peek the shop it was bought from and its note, as `ShopReading.description` says.
        var describe: @MainActor (_ parcel: Parcel, _ change: ShopDescription) async throws -> Void = { _, _ in }
        /// A parcel in Peek was described, on a site.
        var described: @MainActor (_ site: String) -> Void = { DeliveryAnalytics.shared.action("shop-import-described", reason: $0) }
        /// A read went through a site's orders and Track pages: how long it took, and how many (`ShopRead.readTime`).
        var readTime: @MainActor (_ site: String, _ said: String) -> Void = {
            DeliveryAnalytics.shared.action("shop-import-read-time", spot: $0, reason: $1)
        }
        /// A read added a line by itself, on a site.
        var automatic: @MainActor (_ site: String) -> Void = {
            DeliveryAnalytics.shared.action("shop-import-auto-add", reason: $0)
        }
    }

    /// `ParcelStore`'s, for a read begun for `account` (`shopImportOwner`): what is added goes to the account signed in,
    /// or to this iPhone for a guest, whose lookups go at the pace the service allows them (`pace`); readings through
    /// `client`. Once someone else is signed in, or no one, nothing of the read reaches Peek: every call gives up.
    static func adder(_ parcels: ParcelStore, client: ShopImportStore.Client?, account: UUID, pace: ShopLookupPace? = nil) -> Adder {
        let pace = pace ?? .shared
        // Asked again after each wait, right before Peek is told anything.
        let checkOwner: @MainActor () throws -> Void = { [parcels] in
            guard ShopImportStore.account(parcels.shopImportOwner) == account else { throw CancellationError() }
        }
        return Adder(
            add: { [parcels] number, label, carrier, site, order, trackingURL, delivered in
                let add = {
                    try checkOwner()
                    return try await parcels.add(trackingNumber: number, label: label, carrier: carrier, trackingURL: trackingURL,
                                                 dpdPostcode: nil, orderID: order, shopSite: site, delivered: delivered)
                }
                return parcels.isGuest ? try await pace.run(add) : try await add()
            },
            joins: { [parcels] parcel, order in parcels.joins(parcel, order) },
            join: { [parcels] parcel, order, site in
                try checkOwner()
                return try await parcels.join(parcel, order, shopSite: site)
            },
            keepOrder: { [parcels] label, details in
                try checkOwner()
                return try await parcels.keepOrder(label: label, details: details)
            },
            reading: { parcel, value in
                try checkOwner()
                try await client?.reading(parcel, value)
            },
            link: { [parcels] link in
                guard (try? checkOwner()) != nil else { return nil }
                let read = CarrierCatalog.shared.readTrackingInput(link)
                if read.source == .link, read.carrier == .amazonOrder, let url = read.trackingURL {
                    return ShopLinkOutcome.Found(trackingNumber: read.trackingNumber, carrier: .amazonOrder, trackingURL: url)
                }
                guard case .found(let found) = await parcels.readShopLink(link), found.carrier == .amazonOrder,
                      found.trackingURL != nil
                else { return nil }
                return found
            },
            follow: { [parcels] parcel, carrier, link in
                let follow = {
                    try checkOwner()
                    try await parcels.changeCarrier(parcel, carrier: carrier, trackingURL: link, dpdPostcode: nil,
                                                    dpdPostcodeCountry: nil)
                }
                if parcels.isGuest { try await pace.run(follow) } else { try await follow() }
            },
            describe: { [parcels] parcel, change in
                try checkOwner()
                try await parcels.describe(parcel, shop: change.shop, note: nil)
            }
        )
    }

    /// What `parcels` holds that a read of `site` is read against, with what this device kept of the site's lines
    /// (`imports`, for `account`).
    static func holding(_ parcels: ParcelStore, account: UUID, site: String, imports: ShopImports) -> Holding {
        var followed: [String: UUID] = [:]
        for parcel in parcels.parcels where parcel.syncStatus == .unsupported && parcel.shop?.site == site {
            followed[ShopReading.number(parcel.trackingNumber)] = parcel.id
        }
        let left = ShopReading.linesLeft(imports.of(account, site: site), parcels: parcels.listIsWhole ? parcels.parcels : nil,
                                         orders: parcels.wholeOrders)
        let added = left.here
        return Holding(inPeek: Set(parcels.parcels.map { ShopReading.number($0.trackingNumber) }), followed: followed,
                       added: added, gone: left.gone, waiting: parcels.orders,
                       numberWaits: ShopReading.numberWaits(added, parcels: parcels.parcels),
                       pageReads: ShopReading.pageReads(added, parcels: parcels.parcels), parcels: parcels.parcels,
                       guest: parcels.isGuest)
    }

    /// The read ended with `outcome`: the server hears it (through `client`, `report`), and the site's connection on
    /// this device (`connections`) keeps how: reached the orders, signed out, or a check asked. A page that didn't load
    /// changes nothing.
    func ended(_ outcome: ShopReadResultRequestOutcome, connections: ShopConnections, client: ShopImportStore.Client?) {
        let site = site.site
        if let client {
            let report = report(outcome)
            Task { try? await client.result(report) }
        }
        switch state {
        case .picking, .nothing, .allInPeek: connections.read(account, site: site, state: .connected)
        case .signedOut: connections.read(account, site: site, state: .signedOut)
        case .check: connections.read(account, site: site, state: .check)
        case .reading, .failed: break
        }
    }

    /// Adds what the reader ticked in `list` to their account, as a read adds what it adds by itself: a package the shop
    /// gave a share link for as a parcel Peek's server follows by it; another with a number as a parcel of the shop's
    /// site, named after its items and filed under the carrier its number or the shop names; one Peek's server can't
    /// follow (the shop's own delivery, as Amazon's) followed from the phone, with what its Track page said; and an order
    /// without a number as an order, which takes its number when it ships. A line that can't be added is left ticked;
    /// the others leave the list as Already in Peek. Answers how many were added, and the first failure.
    func add(_ list: ShopPickList, with adder: Adder) async -> (added: Int, failure: Error?) {
        let picked = picked(list)
        adding = true
        failure = nil
        addingDone = 0
        addingOf = picked.count
        defer { adding = false }
        var added = 0
        var first: Error?
        for (pick, order) in picked {
            do {
                if try await addOne(pick, order, adder) { added += 1 }
                done.insert(pick.key)
            } catch {
                if first == nil { first = error }
                // The day's lookups are spent, the Add was given up or its account signed out: the rest would fail alike.
                if error is DeviceLookupsSpent || error is CancellationError || Task.isCancelled { break }
            }
            addingDone += 1
        }
        return (added, first)
    }

    /// Adds `pick` of `order` (`addNew`), and answers whether it did. A line of a box in Peek already, another line's of
    /// this read, which isn't looked up again, or one that came since the read began, is that parcel: this device keeps
    /// it as such, and nothing is added. An order that waits for its number (`kept`) is the store's to join to its parcel.
    @discardableResult
    private func addOne(_ pick: ShopPick, _ order: ShopPickOrder, _ adder: Adder, label: String? = nil,
                        kept: UUID? = nil) async throws -> Bool {
        var box = kept == nil ? pick.number.flatMap { boxes[$0] } : nil
        if box == nil {
            do {
                try await addNew(pick, order, adder, label: label, kept: kept)
            } catch DeliveryAPIError.duplicateTracking(let parcel) where kept == nil {
                box = parcel
            }
        }
        if let box { keep(pick.key, box) }
        if let number = pick.number, let parcel = became[pick.key]?.parcel { boxes[number] = parcel }
        return box == nil
    }

    /// Adds `pick` of `order`: by its share link where the shop gave one Peek reads, under its own number where the rules
    /// name the carrier that follows it (`shareCarrier`), else by its number, as a parcel, which takes the place of the
    /// order `kept` waiting for it, named `label` (its items where none), and described as a parcel found in Peek is
    /// (`describe`); without either, an order. One the reader picked that the shop says arrived is saved as delivered,
    /// as its carrier may tell nothing of it any more. This device keeps what it became.
    private func addNew(_ pick: ShopPick, _ order: ShopPickOrder, _ adder: Adder, label: String?, kept: UUID?) async throws {
        let name = label ?? ShopReading.label(pick, in: order, shop: rules.name)
        let arrived = kept == nil && pick.arrived
        var triedAt: Date?
        if let share = pick.share, let number = pick.number, let carrier = rules.shareCarrier {
            do {
                let parcel = try await adder.add(number, name, CarrierID(rawValue: carrier), site.site, kept, share, arrived)
                keep(pick.key, parcel.id, linkedAt: readAt)
                adder.shared(site.site)
                await describe(parcel, pick.key, adder)
                return
            } catch DeliveryAPIError.service {
                // The server refused it, as it does a link it can't read: the number still tells what its carrier knows.
                adder.shareFailed("unresolved")
                triedAt = readAt
            }
        } else if let share = pick.share {
            if let found = await adder.link(share) {
                let parcel = try await adder.add(found.trackingNumber, name, found.carrier ?? .amazonOrder, site.site, kept,
                                                 found.trackingURL, arrived)
                keep(pick.key, parcel.id)
                adder.shared(site.site)
                await describe(parcel, pick.key, adder)
                return
            }
            adder.shareFailed("unresolved")
        }
        guard let number = pick.number else {
            // An order kept already waits on for its number.
            if kept != nil { throw Unnumbered() }
            let order = try await adder.keepOrder(name, ShopReading.orderDetails(pick, in: order, shop: rules.name))
            imports?.order(account, site: site.site, key: pick.key, id: order.id)
            became[pick.key] = ShopImport(order: order.id)
            return
        }
        let parcel = try await adder.add(number, name, adder.carrier(number, pick.carrier), site.site, kept, nil, arrived)
        keep(pick.key, parcel.id, triedAt: triedAt)
        await describe(parcel, pick.key, adder)
        guard parcel.syncStatus == .unsupported,
              let reading = ShopReading.readingRequest(pick, site: site.site, rulesVersion: rules.version, readAt: readAt)
        else { return }
        // The parcel is added: a reading that doesn't reach the server waits for the next read.
        try? await adder.reading(parcel.id, reading)
    }

    /// A package of an order kept without a number still has none.
    private struct Unnumbered: Error {}

    /// What the server is told of a read that ended with `outcome`: where it failed or didn't understand its page, the
    /// census of the last page the shop reader answered on, as it gave it, the rules' version, and why the page didn't
    /// come, or where off the site it was sent.
    func report(_ outcome: ShopReadResultRequestOutcome) -> ShopReadResultRequest {
        guard outcome == .failed || outcome == .notUnderstood else { return ShopReadResultRequest(site: site.site, outcome: outcome) }
        return ShopReadResultRequest(site: site.site, outcome: outcome, rulesVersion: last?.rules ?? rules.version,
                                     census: last?.census, failure: pageFailure)
    }

    // MARK: Sending a page

    /// Whether the shop's signed rules ask for pages (`samples`): the read offers none otherwise.
    var takesSamples: Bool { sendsPages && rules.samples == true }

    /// What the read's failed screen offers to send, once: the page it ended on, as failed or not understood; nil where
    /// the shop takes no page, or the read didn't end so.
    var failedOffer: ShopPageSampleRequestWhy? {
        let why: ShopPageSampleRequestWhy? = switch outcome {
        case .failed?: .failed
        case .notUnderstood?: .notUnderstood
        default: nil
        }
        guard takesSamples, state == .failed, page != nil, let why, !sent.contains(why) else { return nil }
        return why
    }

    /// Whether the pick list offers to send the orders page ("Something missing?"), once.
    var missingOffer: Bool {
        guard takesSamples, page != nil else { return false }
        switch state {
        case .picking, .allInPeek: return !sent.contains(.missing)
        default: return false
        }
    }

    /// The page to send for `why`, masked by the shop reader in the page as it is, with its picture: the page the read
    /// ended on, or the orders page loaded again for `missing`. Nil where the shop takes none, the reader refuses it (a
    /// sign-in or check page, a page off the site or with a password field), no picture comes, or the page keeps
    /// putting back what was masked. The picture is taken once the masked page has repainted, and only while the page
    /// masked in that same load is still all masked. The page stays masked: a read loads each page again.
    func sample(_ why: ShopPageSampleRequestWhy) async -> ShopPageSample? {
        guard takesSamples, let page, !sampling else { return nil }
        sampling = true
        defer { sampling = false }
        if let resting {
            halt()
            await resting.value
        }
        if why == .missing {
            guard let start, await open(page, start) != nil else { return nil }
        }
        for _ in 0..<Self.sampleTries {
            guard !Task.isCancelled, let answer = ShopReaderAnswer.of(await page.evaluate(sampleScript)),
                  let sample = answer.sample, let census = answer.census else { return nil }
            try? await Task.sleep(for: Self.repaint)
            guard await page.evaluate(ShopReading.masked) == "masked" else { continue }
            guard let image = await page.picture() else { return nil }
            guard await page.evaluate(ShopReading.masked) == "masked" else { continue }
            guard let picture = ShopPagePicture.jpeg(image) else { return nil }
            let request = ShopPageSampleRequest(
                site: site.site, why: why, rulesVersion: answer.rules ?? rules.version, census: census,
                layout: sample.layout, layoutCut: sample.cut == true, screenshot: picture.base64EncodedString()
            )
            return ShopPageSample(request: request, picture: picture)
        }
        return nil
    }

    /// The page sent for `why` was kept: it isn't offered again.
    func kept(_ why: ShopPageSampleRequestWhy) {
        sent.insert(why)
    }

    /// How many times a page is masked again where its scripts put something back.
    private static let sampleTries = 3
    /// How long the masked page is given to repaint, a few frames.
    private static let repaint: Duration = .milliseconds(80)

    private static let orders = "orders"
    private static let track = "track"
    private static let signIn = "signIn"
    private static let check = "check"
    private static let other = "other"
}

// MARK: A guest's lookups

/// The pace of a guest's lookups from Import from shops: the service takes 6 a minute from a phone without an account,
/// so an Add of more waits for room, at most `perMinute` in any minute, and one the service turns away for now (429)
/// tries again after the wait it asks, up to `retries` times. The day's lookups spent stops at once.
@MainActor
final class ShopLookupPace {
    static let shared = ShopLookupPace()
    static let perMinute = 6
    static let window: TimeInterval = 60
    static let retries = 2
    /// The longest wait a 429 is given before trying again.
    static let longestWait: TimeInterval = 60

    private let now: () -> Date
    private let sleep: (TimeInterval) async throws -> Void
    /// When the lookups of the last minute went.
    private var sent: [Date] = []

    init(now: @escaping () -> Date = Date.init,
         sleep: @escaping (TimeInterval) async throws -> Void = { try await Task.sleep(for: .seconds($0)) }) {
        self.now = now
        self.sleep = sleep
    }

    /// Runs `lookup` once there is room for it in the minute.
    func run<Value>(_ lookup: () async throws -> Value) async throws -> Value {
        var tries = 0
        while true {
            try await room()
            sent.append(now())
            do {
                return try await lookup()
            } catch DeliveryAPIError.rateLimited(let wait) where tries < Self.retries {
                tries += 1
                try await sleep(min(max(wait, 1), Self.longestWait))
            }
        }
    }

    /// Waits until fewer than `perMinute` lookups went in the last minute.
    private func room() async throws {
        while true {
            let at = now()
            sent.removeAll { at.timeIntervalSince($0) >= Self.window }
            guard sent.count >= Self.perMinute, let first = sent.first else { return }
            try await sleep(max(Self.window - at.timeIntervalSince(first), 0.1))
        }
    }
}

// MARK: Reads on opening

/// A read on opening that added packages by itself, or couldn't add some it would have: how many of each.
struct ShopFind {
    let read: ShopRead
    /// The lines it added by itself (`ShopRead.automatic`).
    let added: Int
    /// The lines it would have added by itself that it couldn't (`ShopRead.fresh`).
    let fresh: Int

    /// What `read` found, against the lines the reader was shown (`seen`): none where it added nothing and has nothing
    /// left it would have added.
    @MainActor static func of(_ read: ShopRead, seen: Set<String>) -> ShopFind? {
        let find = ShopFind(read: read, added: read.automatic.count, fresh: read.fresh(seen).count)
        return find.added > 0 || find.fresh > 0 ? find : nil
    }
}

/// The parcel list's line of what the reads on opening found: its words (`key`, a plural for `count`, named after
/// `find`'s shop), the find its button opens, and the events it counts as it shows and as it is tapped; and where it
/// says what they added, the event its × counts (`closed`), in place of Review.
struct ShopFindsLine {
    let key: String
    let count: Int
    let find: ShopFind
    let shown: String
    let opened: String
    var closed: String? = nil

    /// It says what the reads added: a check on the success tone, the whole line opening the list, and a × that puts it
    /// away; else Review.
    var added: Bool { closed != nil }
}

/// Import from shops' reads as Peek comes to the front, for the account signed in or the guest
/// (`ParcelStore.shopImportOwner`), kept for as long as the app runs: the one under way (`going`), whose page lies under
/// the app's screen; those that added packages by themselves, or couldn't add some they would have (`found`), each site's
/// latest; and the one whose list shows (`reviewing`). A connected site is read once its last read is 30 minutes old
/// (`ShopConnection.dueOnOpening`), and tried at most that often while Peek runs, so a site whose read fails waits too.
/// A read updates what Peek holds and adds the new packages on their way (`ShopRead.run`); what it added, or couldn't,
/// shows as one line on the parcel list, and nothing opens by itself. On the Mac, Peek running in the menu bar reads the
/// sites due the same way every hour (`readDueFromMenuBar`), in a page of its own out of sight.
@MainActor
final class ShopFinds: ObservableObject {
    static let shared = ShopFinds()

    @Published private(set) var going: ShopRead?
    @Published private(set) var found: [ShopFind] = []
    @Published private(set) var reviewing: ShopRead?
    /// The reader has a read or a shop's sign-in open in Import from shops: the menu bar's reads wait.
    var importing = false

    /// How often Peek running in the Mac's menu bar reads the sites due.
    nonisolated static let menuBarGap: Duration = .seconds(60 * 60)

    /// Sites are being read, on opening or from the menu bar: one round at a time.
    private var running = false

    /// Whom `found` is for.
    private var account: UUID?
    /// When each site was last read on opening, read or not, in milliseconds since 1970.
    private var tried: [String: Int64] = [:]
    private let now: () -> Date

    init(now: @escaping () -> Date = Date.init) {
        self.now = now
    }

    /// The parcel list's line of `found`, if any (`line(_:)`).
    var line: ShopFindsLine? { Self.line(found) }

    /// The parcel list's line of `found`, if any: the packages their reads added by themselves across their sites, named
    /// after the first find that added some ("Peek added 3 parcels from Amazon", `shop-import-added-shown`,
    /// `shop-import-added-open`, its × `shop-import-added-close`); else those they couldn't add, named after the first
    /// find ("1 new Amazon parcel", `shop-import-found-shown`, `shop-import-found-review`). It opens that find's list.
    static func line(_ found: [ShopFind]) -> ShopFindsLine? {
        if let find = found.first(where: { $0.added > 0 }) {
            return ShopFindsLine(key: "shopImport.addedLine.many", count: found.reduce(0) { $0 + $1.added }, find: find,
                                 shown: "shop-import-added-shown", opened: "shop-import-added-open",
                                 closed: "shop-import-added-close")
        }
        guard let find = found.first else { return nil }
        return ShopFindsLine(key: "shopImport.found.many", count: found.reduce(0) { $0 + $1.fresh }, find: find,
                             shown: "shop-import-found-shown", opened: "shop-import-found-review")
    }

    /// What was found for another account than `account` goes.
    func forAccount(_ account: UUID?) {
        guard self.account != account else { return }
        self.account = account
        found = []
        reviewing = nil
        tried = [:]
    }

    /// Reads `account`'s sites due on opening one after another, against what `parcels` holds, with the rules the server
    /// offers now: none where no site is due, nor where it no longer offers the site. A read given up, as Peek leaves the
    /// front, stops them; that site is read again the next time. So does someone else signing in, or `account` signing out.
    /// `attach` gives a read its page where no screen does: the menu bar's, where a shop's refusal of the orders can't be
    /// answered either, so that the site is read again as Peek next comes to the front.
    func readDue(_ account: UUID, parcels: ParcelStore, store: ShopImportStore? = nil,
                 connections: ShopConnections = ShopConnections(), imports: ShopImports = ShopImports(),
                 attach: ((ShopRead) -> Void)? = nil) async {
        guard !running, connections.connections(account).contains(where: { due($0) }) else { return }
        running = true
        defer { running = false }
        let store = store ?? .shared
        let client = parcels.shopImportClient()
        if let client, !Self.preview { await store.read(account, client: client) }
        guard !Task.isCancelled, let offer = store.offer(for: account), let reader = ShopReading.reader else { return }
        let isOwner = { ShopImportStore.account(parcels.shopImportOwner) == account }
        for connection in connections.connections(account) {
            guard isOwner() else { return }
            guard let rules = offer.offeredShops.first(where: { $0.shop == connection.shop }),
                  let site = rules.openSites.first(where: { $0.site == connection.site }),
                  // Read from Settings meanwhile, or signed out there.
                  due(connections.connections(account).first { $0.site == site.site }),
                  let served = store.served(for: account, shop: rules.shop) else { continue }
            let read = ShopRead(rules: rules, site: site, account: account, served: served, reader: reader, imports: imports,
                                sendsPages: client?.sample != nil, asksCheck: attach == nil)
            tried[site.site] = millis()
            going = read
            attach?(read)
            let outcome = await read.run(ShopRead.holding(parcels, account: account, site: site.site, imports: imports),
                                         with: ShopRead.adder(parcels, client: client, account: account))
            guard let outcome else {
                going = nil
                tried[site.site] = nil
                return
            }
            read.ended(outcome, connections: connections, client: client)
            if attach != nil, read.pageFailure?.isRefusal == true { tried[site.site] = nil }
            // Someone else signed in meanwhile, or no one: the read's list isn't theirs, nor are the sites left.
            guard isOwner() else {
                going = nil
                return
            }
            found.removeAll { $0.read.site.site == site.site }
            if let find = ShopFind.of(read, seen: imports.seen(account, site: site.site)) { found.append(find) }
            await read.rest()
            going = nil
        }
    }

    /// Whether the menu bar may read now: no read under way, and the reader in no read, sign-in or read's list.
    var readsFromMenuBar: Bool { going == nil && !running && !importing && reviewing == nil }

    /// Peek runs in the Mac's menu bar: the sites due are read as on opening, each in a page `attach` gives it, unless a
    /// read is under way or the reader is in one.
    func readDueFromMenuBar(_ parcels: ParcelStore, store: ShopImportStore? = nil,
                            connections: ShopConnections = ShopConnections(), imports: ShopImports = ShopImports(),
                            attach: @escaping (ShopRead) -> Void) async {
        guard readsFromMenuBar, let account = ShopImportStore.account(parcels.shopImportOwner) else { return }
        forAccount(account)
        await readDue(account, parcels: parcels, store: store, connections: connections, imports: imports, attach: attach)
    }

    /// Reads from the menu bar every `gap` for as long as the task runs, the first a gap after it starts.
    func readFromMenuBar(_ parcels: ParcelStore, every gap: Duration = ShopFinds.menuBarGap, store: ShopImportStore? = nil,
                         connections: ShopConnections = ShopConnections(), imports: ShopImports = ShopImports(),
                         sleep: (Duration) async throws -> Void = { try await Task.sleep(for: $0) },
                         when shown: () -> Bool = { true }, attach: @escaping (ShopRead) -> Void) async {
        while !Task.isCancelled {
            do { try await sleep(gap) } catch { return }
            guard shown(), !parcels.isDemo else { continue }
            await readDueFromMenuBar(parcels, store: store, connections: connections, imports: imports, attach: attach)
        }
    }

    /// The reader was shown `read`'s list, here or in Settings: its lines are seen, and its site's find goes.
    func shown(_ read: ShopRead, imports: ShopImports = ShopImports()) {
        guard let list = read.list else { return }
        imports.saw(read.account, site: read.site.site, keys: list.picks.filter(\.pickable).map(\.key))
        found.removeAll { $0.read.site.site == read.site.site }
    }

    /// The line's × (`ShopFindsLine.closed`): every find's list is seen, as if it had been shown, and the line goes.
    func putAway(imports: ShopImports = ShopImports()) {
        for find in found { shown(find.read, imports: imports) }
        found = []
    }

    /// The parcel list's line tapped, or the list reviewed added: `find`'s list, else the first find's, if any.
    func review(_ find: ShopFind? = nil) {
        reviewing = (find ?? found.first)?.read
    }

    func close() {
        reviewing = nil
    }

    private func due(_ connection: ShopConnection?) -> Bool {
        guard let connection, connection.dueOnOpening(millis()) else { return false }
        return tried[connection.site].map { millis() - $0 >= ShopConnection.openingReadGap } ?? true
    }

    private func millis() -> Int64 { Int64((now().timeIntervalSince1970 * 1000).rounded()) }

    /// A preview of Import from shops (`-sdt.debug.shopImport`) keeps its own offer, which the server doesn't know.
    private static var preview: Bool {
        #if DEBUG
        ShopImportPreview.on
        #else
        false
        #endif
    }
}

// MARK: Sending a page

/// A page of a read, masked, as Peek takes it, and its picture (a JPEG), for the reader to look at first.
struct ShopPageSample: Equatable {
    let request: ShopPageSampleRequest
    let picture: Data
}

/// Sending Peek a page of `read`, masked, for `why`: it is prepared (`ShopRead.sample`), shown, and sent only once the
/// reader says Send. Kept pages aren't offered again.
@MainActor
final class ShopPageSend: ObservableObject, Identifiable {
    enum State: Equatable {
        /// The page is being masked and its picture taken: "Preparing the page…".
        case preparing
        /// The masked page and its picture, for the reader to send or not.
        case ready(ShopPageSample)
        case sending(ShopPageSample)
        /// Peek kept it: "Sent. Thanks!".
        case sent(ShopPageSample)
        /// It couldn't be prepared, or Peek didn't keep it: "Couldn't send it. Try again later."
        case failed
    }

    let read: ShopRead
    let why: ShopPageSampleRequestWhy
    nonisolated let id = UUID()
    @Published private(set) var state: State = .preparing
    /// The picture as it is sent, read back from its JPEG, once there is one.
    private(set) var image: CGImage?

    init(read: ShopRead, why: ShopPageSampleRequestWhy) {
        self.read = read
        self.why = why
    }

    /// Masks the page and takes its picture.
    func prepare() async {
        guard state == .preparing else { return }
        guard let sample = await read.sample(why) else {
            if !Task.isCancelled { state = .failed }
            return
        }
        image = CGImageSourceCreateWithData(sample.picture as CFData, nil).flatMap { CGImageSourceCreateImageAtIndex($0, 0, nil) }
        state = .ready(sample)
    }

    /// Sends the page through `deliver`, which answers whether Peek kept it: one it didn't keep (the day's are in), or
    /// that didn't reach it (a shop that takes none now, a page too big, too many sent this hour, offline) failed.
    func send(_ deliver: (@MainActor (ShopPageSampleRequest) async throws -> Bool)?) async {
        guard case .ready(let sample) = state else { return }
        state = .sending(sample)
        let kept = (try? await deliver?(sample.request)) ?? false
        if kept {
            read.kept(why)
            state = .sent(sample)
        } else {
            state = .failed
        }
    }
}

/// A page's picture as Peek takes it: a JPEG at most `mostWidth` pixels wide, at about 0.6 quality, under `mostBytes`.
enum ShopPagePicture {
    static let mostWidth = 1080
    static let mostBytes = 2_000_000

    /// `image` as such a JPEG, white where it is clear; at lower quality, then narrower, where it would be too big.
    /// Nil where it can't be made.
    static func jpeg(_ image: CGImage, quality: Double = 0.6) -> Data? {
        var width = min(image.width, mostWidth)
        var quality = quality
        for _ in 0..<8 {
            guard width > 0, let scaled = scaled(image, width: width), let data = encoded(scaled, quality: quality) else { return nil }
            if data.count < mostBytes { return data }
            if quality > 0.3 { quality -= 0.15 } else { width = width * 3 / 4 }
        }
        return nil
    }

    private static func scaled(_ image: CGImage, width: Int) -> CGImage? {
        let height = max(1, Int((Double(image.height) * Double(width) / Double(max(image.width, 1))).rounded()))
        guard let space = CGColorSpace(name: CGColorSpace.sRGB),
              let context = CGContext(data: nil, width: width, height: height, bitsPerComponent: 8, bytesPerRow: 0, space: space,
                                      bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue) else { return nil }
        let rect = CGRect(x: 0, y: 0, width: width, height: height)
        context.setFillColor(CGColor(red: 1, green: 1, blue: 1, alpha: 1))
        context.fill(rect)
        context.interpolationQuality = .high
        context.draw(image, in: rect)
        return context.makeImage()
    }

    private static func encoded(_ image: CGImage, quality: Double) -> Data? {
        let data = NSMutableData()
        guard let destination = CGImageDestinationCreateWithData(data, UTType.jpeg.identifier as CFString, 1, nil) else { return nil }
        CGImageDestinationAddImage(destination, image, [kCGImageDestinationLossyCompressionQuality: quality] as CFDictionary)
        return CGImageDestinationFinalize(destination) ? data as Data : nil
    }
}
