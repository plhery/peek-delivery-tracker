import Foundation

// One read of a shop's site for Settings › Import from shops: its pages out of sight, then the list of packages to pick
// from and what Add does with those ticked. ShopReading.swift holds what the reader answers and the list; the screen is
// ShopReadView.swift. Android's is ui/settings/ShopRead.kt.

/// Where a read of a shop's site stands.
enum ShopReadState: Equatable {
    /// Reading the orders, then their Track pages: "Reading your Amazon orders…".
    case reading
    /// The packages found, for the reader to pick from.
    case picking(ShopPickList)
    /// No package to offer: "No orders on their way".
    case nothing
    /// The shop asked the reader to sign in again: the sign-in frame takes over.
    case signedOut
    /// The shop asked for a check that only the reader answers: the sign-in frame opens on it.
    case check
    /// A page didn't load in time, or the reader didn't recognise it.
    case failed
}

/// One read of `site`, in a page of the reader's data store for it that the read's screen holds out of sight
/// (`page`): the orders page the rules name, then the Track pages of the newest packages (at most ten), each read by the
/// shop reader (`reader`, with the shop's rules as served, `served`) once it has loaded, and given up after
/// `pageTimeout`. A sign-in or check page stops it. It ends with the pick list, or why there is none (`state`), and what
/// the server is told (`outcome`). The page stays on the shop's site, and nothing leaves the device during a read.
@MainActor
final class ShopRead: ObservableObject, Identifiable, ShopPageOwner {
    let rules: ShopImportRules
    let site: ShopImportSite
    let store: UUID
    let start: URL?
    nonisolated let id = UUID()

    @Published private(set) var state: ShopReadState = .reading
    /// How far the read is, 0 to 1: the orders page, then each Track page.
    @Published private(set) var progress: Double = 0
    /// The ticks of the pick list, by line: what the reader changed, over what the list opens with.
    @Published private var ticks: [String: Bool] = [:]
    /// The ticked lines are being added.
    @Published private(set) var adding = false
    /// The lines added from this read, which show as Already in Peek.
    @Published private(set) var done: Set<String> = []
    /// Why a line ticked couldn't be added, under the list, until the next Add.
    @Published var failure: String?

    /// What the server is told of the read, once it has ended.
    private(set) var outcome: ShopReadResultRequestOutcome?

    /// The page the read runs in, once its screen has made it.
    var page: ShopWebPage? {
        didSet { if let page { post(.attached(page)) } }
    }

    private let served: String
    private let reader: String
    private let pageTimeout: Duration
    private let now: () -> Date
    /// When the Track pages were read, which the readings sent say.
    private var readAt: Date
    /// The page loaded last was the shop's answer of an HTTP error.
    private var errorPage = false
    private lazy var script = ShopReading.script(source: reader, rules: served, site: site.site)

    /// What the read waits for, in the order it came.
    private enum Event {
        case attached(ShopWebPage)
        case finished
        case failed
        case timeout(Int)
        case cancelled
    }

    private var events: [Event] = []
    private var waiting: CheckedContinuation<Event, Never>?
    private var deadlines = 0
    private var cancelled = false

    init(rules: ShopImportRules, site: ShopImportSite, account: UUID, served: String, reader: String,
         pageTimeout: Duration = .seconds(30), now: @escaping () -> Date = Date.init) {
        self.rules = rules
        self.site = site
        store = shopDataStore(account: account, site: site.site)
        start = rules.ordersURL(site)
        self.served = served
        self.reader = reader
        self.pageTimeout = pageTimeout
        self.now = now
        readAt = now()
    }

    // MARK: The page's events

    func navigation(to url: URL?, mainFrame: Bool, followed: Bool) -> ShopNavigation {
        // A read follows no link: nothing of it opens in the browser.
        let going = rules.navigation(site, to: url, mainFrame: mainFrame, followed: followed)
        return going == .browser ? .block : going
    }

    func at(_ url: URL, error: Bool) { errorPage = error }

    func loading(_ fraction: Double) {}

    func loadFailed() { post(.failed) }

    func elsewhere(_ url: URL) {}

    func finished(_ url: URL) { post(.finished) }

    // MARK: Reading

    /// Reads the site, numbers in Peek already being `inPeek` (as `ShopReading.number` writes them); answers the
    /// outcome, or nil where the read was given up (its screen closed) before it ended.
    func run(inPeek: Set<String>) async -> ShopReadResultRequestOutcome? {
        await withTaskCancellationHandler {
            await read(inPeek: inPeek)
        } onCancel: {
            Task { @MainActor [weak self] in self?.post(.cancelled) }
        }
    }

    private func read(inPeek: Set<String>) async -> ShopReadResultRequestOutcome? {
        guard let page = await attached() else { return cancelled ? nil : end(.failed, .failed) }
        guard let start else { return end(.failed, .failed) }
        guard let first = await open(page, start) else { return cancelled ? nil : end(.failed, .failed) }
        if let stop = stopped(first) { return stop }
        guard first.page == Self.orders, first.understood == true else { return end(.failed, .notUnderstood) }
        let orders = first.orders ?? []
        let tracks = ShopReading.trackPages(orders)
        var readings: [String: ShopReaderParcel] = [:]
        readAt = now()
        for (index, box) in tracks.enumerated() {
            progress = Double(index + 1) / Double(tracks.count + 1)
            guard let track = box.track.flatMap(URL.init(string:)) else { continue }
            guard let answer = await open(page, track) else {
                if cancelled { return nil }
                continue
            }
            if let stop = stopped(answer) { return stop }
            if answer.page == Self.track, answer.understood == true, let parcel = answer.parcel { readings[box.key] = parcel }
        }
        progress = 1
        let list = ShopReading.pickList(orders, readings: readings, inPeek: inPeek, shop: rules.name)
        if !list.picks.contains(where: \.pickable) { return end(.nothing, .nothing) }
        return end(.picking(list), .read)
    }

    /// The end of a read that a sign-in or check page stops, else nil.
    private func stopped(_ answer: ShopReaderAnswer) -> ShopReadResultRequestOutcome? {
        switch answer.page {
        case Self.signIn: end(.signedOut, .signedOut)
        case Self.check: end(.check, .check)
        default: nil
        }
    }

    private func end(_ state: ShopReadState, _ outcome: ShopReadResultRequestOutcome) -> ShopReadResultRequestOutcome {
        self.state = state
        self.outcome = outcome
        return outcome
    }

    /// The page, once the screen has made it: nil where it didn't in time, or the read was given up.
    private func attached() async -> ShopWebPage? {
        if let page { return page }
        let deadline = arm()
        while true {
            switch await next() {
            case .attached(let page): return page
            case .timeout(let at) where at == deadline: return nil
            case .cancelled: return nil
            default: continue
            }
        }
    }

    /// Loads `url` and answers what the shop reader reads there once a page has loaded that it recognises: nil where
    /// the load failed, the shop answered with an error, nothing came in time, or the read was given up.
    private func open(_ page: ShopWebPage, _ url: URL) async -> ShopReaderAnswer? {
        events.removeAll { if case .cancelled = $0 { false } else { true } }
        errorPage = false
        let deadline = arm()
        page.load(url)
        while true {
            switch await next() {
            case .finished:
                if errorPage { return nil }
                if let answer = ShopReaderAnswer.of(await page.evaluate(script)), answer.page != Self.other { return answer }
            case .failed: return nil
            case .timeout(let at) where at == deadline: return nil
            case .cancelled: return nil
            case .attached, .timeout: continue
            }
        }
    }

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

    /// A deadline `pageTimeout` from now, which comes as an event with its number.
    private func arm() -> Int {
        deadlines += 1
        let deadline = deadlines
        let timeout = pageTimeout
        Task { [weak self] in
            try? await Task.sleep(for: timeout)
            self?.post(.timeout(deadline))
        }
        return deadline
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
        guard !adding else { return }
        for pick in list.picks where pick.pickable && !done.contains(pick.key) { ticks[pick.key] = true }
    }

    /// The lines ticked, with their orders.
    func picked(_ list: ShopPickList) -> [(pick: ShopPick, order: ShopPickOrder)] {
        list.orders.flatMap { order in order.picks.filter { ticked($0) }.map { (pick: $0, order: order) } }
    }

    /// How a read adds what the reader ticked: `ParcelStore`'s, or a test's fake.
    struct Adder {
        /// Adds a parcel of the shop's site: the number, its name, its carrier and the site.
        var add: @MainActor (_ number: String, _ label: String, _ carrier: CarrierID, _ site: String) async throws -> Parcel
        /// Keeps an order without a number yet, by its name.
        var keepOrder: @MainActor (_ label: String) async throws -> Void
        /// What the phone read on the Track page of a parcel the server can't follow.
        var reading: @MainActor (_ parcel: UUID, _ value: ShopReadingRequest) async throws -> Void
        /// The carrier a number is filed under.
        var carrier: @MainActor (_ number: String, _ named: String?) -> CarrierID = { ShopReading.carrier($0, named: $1) }
    }

    /// Adds what the reader ticked in `list` to their account: a package with a number as a parcel of the shop's site,
    /// named after its items and filed under the carrier its number or the shop names; one Peek's server can't follow
    /// (Amazon's own delivery) followed from the phone, with what its Track page said; and an order without a number as
    /// an order, which takes its number when it ships. A line that can't be added is left ticked; the others leave the
    /// list as Already in Peek. Answers how many were added, and the first failure.
    func add(_ list: ShopPickList, with adder: Adder) async -> (added: Int, failure: Error?) {
        adding = true
        failure = nil
        defer { adding = false }
        var added = 0
        var first: Error?
        for (pick, order) in picked(list) {
            do {
                try await addOne(pick, order, adder)
                added += 1
                done.insert(pick.key)
            } catch {
                if first == nil { first = error }
            }
        }
        return (added, first)
    }

    private func addOne(_ pick: ShopPick, _ order: ShopPickOrder, _ adder: Adder) async throws {
        let label = ShopReading.label(pick, in: order, shop: rules.name)
        guard let number = pick.number else {
            try await adder.keepOrder(label)
            return
        }
        let parcel = try await adder.add(number, label, adder.carrier(number, pick.carrier), site.site)
        guard parcel.syncStatus == .unsupported,
              let reading = ShopReading.readingRequest(pick, site: site.site, rulesVersion: rules.version, readAt: readAt)
        else { return }
        // The parcel is added: a reading that doesn't reach the server waits for the next read.
        try? await adder.reading(parcel.id, reading)
    }

    private static let orders = "orders"
    private static let track = "track"
    private static let signIn = "signIn"
    private static let check = "check"
    private static let other = "other"
}
