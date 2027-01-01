import SwiftUI
import WebKit

// Settings › Import from shops, which the server opens to some accounts only: the shops Peek reads orders from on this
// device; a shop's page before the reader signs in to it; once a site of it is connected, the shop's screen of its
// sites; and over that screen, the sites to add. Android's is ui/settings/ShopImportSettings.kt.

/// The shops page: the shops the server offers, each drawn as a parcel card draws it (its truck and name in its colours),
/// those with a site connected on this device first under Connected, each saying how many of its parcels are in Peek and
/// when it was last read ("3 in Peek · read 12 min ago"), or the first site in trouble in the warning's orange with Sign
/// in or Open, and pushing its screen of sites; then the others under More shops (Shops where none is connected), each
/// with a quiet Connect, or paused while Peek fixes how it reads them. Connect is counted (`shop-import-connect`) and
/// pushes the shop's page. A page goes back where the server no longer offers it. VoiceOver reads each shop as one row:
/// its name and what it does.
///
/// Every sign-in shows in Peek's frame (ShopSignInView.swift) and every read in a sheet (ShopReadView.swift), over the
/// page on top, with the rules the server serves; a read's outcome goes to the server once it ends, and to the site's
/// connection on this device. A site signed in to is read at once. One just connected from the shop's page or the sites
/// to add offers the shop's sites left to connect once its read ends, so that they are signed in to one after another;
/// with none left, the sites to add go back. Each read adds by itself the new packages on their way
/// (`ShopRead.automatic`). Read now reads the shop's sites one after another: a read that finds nothing, or whose lines
/// were all in Peek already, hands over to the next; one that added lines stops on its list, whose Done goes on; one
/// that stops at a sign-in or a check hands over to the sign-in, and closing the sheet ends them. The list shows once a
/// read (`shop-import-pick-shown`, by site), with why a line the read would have added couldn't be; Add adds what is
/// ticked (`shop-import-add`, by site) and goes on once all of it is in, or says why a line couldn't be.
/// A site's row opens at once the list its last read found on this device, against what Peek holds now, counted
/// (`shop-import-site-open`, by site): a site with none kept, or nothing in it, is read instead.
///
/// A parcel's page whose updates stopped asks for a site's sign-in again, its check or its connection (`ShopResumes`):
/// the page opens it as Sign in on the site's row would, and `onResumed` hears once its sheets are closed.
/// Add's offer of Import from shops, under a number Peek can't follow, asks for its shop's page (`ShopResumes`), which
/// the page pushes as the shop's row would.
struct ShopImportPage: View {
    @ObservedObject var store: ShopImportStore
    let account: UUID
    var connections = ShopConnections()
    var imports = ShopImports()
    var onResumed: (() -> Void)? = nil

    @EnvironmentObject private var localizer: Localizer
    @EnvironmentObject private var parcels: ParcelStore
    @Environment(\.openURL) private var openURL
    @Environment(\.dynamicTypeSize) private var dynamicTypeSize
    /// The sites connected on this device for the account, read again as they change.
    @State private var connected: [ShopConnection] = []
    /// The shop whose page or screen of sites stands over this page.
    @State private var opened: String?
    /// The shop's sites to add, over its screen.
    @State private var addingSite = false
    /// The read, or a sign-in, in a sheet over the page on top.
    @State private var cover: ShopCover?
    /// The sites Read now reads after the one under way, of its shop.
    @State private var queue: [ShopImportSite] = []
    /// The shop a site was just connected of: its sites left to connect are offered once the read ends.
    @State private var offering: String?
    @ObservedObject private var resumes = ShopResumes.shared
    /// A sign-in a parcel's page asked for is under way: `onResumed` hears once its sheets are closed.
    @State private var resuming = false

    var body: some View {
        let shops = store.offer(for: account)?.offeredShops ?? []
        let listed = ShopImportRules.listed(shops, connected)
        ScrollView {
            VStack(alignment: .leading, spacing: 24) {
                if !listed.connected.isEmpty {
                    shopGroup(localizer.text("shopImport.connected"), listed.connected)
                }
                if !listed.more.isEmpty {
                    shopGroup(localizer.text(listed.connected.isEmpty ? "shopImport.shops" : "shopImport.moreShops"), listed.more)
                }
            }
            .padding(24)
            .frame(maxWidth: 520)
            .frame(maxWidth: .infinity)
        }
        .sheetGround()
        .navigationTitle(localizer.text("shopImport.title"))
        .navigationBarTitleDisplayMode(.inline)
        .sheet(item: opened == nil ? $cover : .constant(nil), onDismiss: coverClosed, content: coverView)
        .navigationDestination(item: $opened) { shop in
            shopPage(shop).environmentObject(parcels).environmentObject(localizer)
        }
        .onAppear { reload() }
        // A parcel's page asked for a site's sign-in, once the server's rules are here.
        .task(id: "\(resumes.pending?.id.uuidString ?? "-") \(shops.count)") { await resume() }
        // Add asked for a shop's page, once the server's rules offer it.
        .task(id: "\(resumes.shop?.id.uuidString ?? "-") \(shops.count)") { await openAsked() }
        // A read or sign-in open here: the Mac's menu bar reads none meanwhile.
        .onChange(of: cover != nil, initial: true) { _, open in ShopFinds.shared.importing = open }
        .onDisappear { ShopFinds.shared.importing = false }
        // The server no longer offers the shop, or a site of it to connect: its page goes.
        .onChange(of: opened.flatMap { page($0) }) { _, page in
            if page == nil { opened = nil }
        }
        // Nor the site read or signed in to: its sheet closes.
        .onChange(of: shops.flatMap { $0.openSites.map(\.site) }) { _, sites in
            if let site = cover?.site, !sites.contains(site) { cover = nil }
        }
    }

    /// The page pushed for `shop`: its screen of sites, with the sites to add over it, or its page to connect one.
    @ViewBuilder private func shopPage(_ shop: String) -> some View {
        Group {
            switch page(shop) {
            case .sites(let rules):
                ShopSitesPage(
                    rules: rules, connections: rules.connected(connected),
                    held: rules.held(parcels.parcels, orders: parcels.orders),
                    onOpen: { site in openSite(rules, site) },
                    onRead: { sites, all in readNow(rules, sites: sites, all: all) },
                    onSignIn: { trouble in signInAgain(rules, trouble) },
                    onAddSite: { addingSite = true },
                    onDisconnect: { sites, all in disconnect(rules, sites: sites, all: all) }
                )
            case .connect(let rules):
                ShopConnectPage(rules: rules) { site in
                    DeliveryAnalytics.shared.action("shop-import-sign-in", reason: site.site)
                    signIn(rules, site, adding: true)
                }
            case nil:
                EmptyView()
            }
        }
        .backUnderSettingsTabs()
        .sheet(item: addingSite ? .constant(nil) : $cover, onDismiss: coverClosed, content: coverView)
        .navigationDestination(isPresented: $addingSite) {
            if case .sites(let rules) = page(shop) {
                ShopAddSitePage(rules: rules, connections: connected.filter { $0.shop == rules.shop }) { site, connection in
                    DeliveryAnalytics.shared.action("shop-import-sign-in", reason: site.site)
                    signIn(rules, site, checking: connection?.state == .check, adding: true)
                }
                .backUnderSettingsTabs()
                .sheet(item: $cover, onDismiss: coverClosed, content: coverView)
                .environmentObject(parcels)
                .environmentObject(localizer)
            }
        }
    }

    @ViewBuilder private func coverView(_ cover: ShopCover) -> some View {
        switch cover {
        case .read(let read):
            ShopReadSheet(read: read, onAdd: { add($0, read) }, onAgain: { startRead(read.rules, read.site) },
                          onDone: { readNext(after: read) }, close: { self.cover = nil })
                .task { await run(read) }
        case .signIn(let frame):
            ShopSignInSheet(frame: frame) { self.cover = nil }
        }
    }

    private func reload() {
        connected = connections.connections(account)
    }

    /// The rules the server serves for `shop` while it offers a site of it.
    private func rules(_ shop: String) -> ShopImportRules? {
        store.offer(for: account)?.offeredShops.first { $0.shop == shop }
    }

    /// What `shop`'s page is: its screen of sites while one is connected here, else its page to connect one while one is
    /// open; none once the server no longer offers it.
    private func page(_ shop: String) -> ShopPushed? {
        guard let rules = rules(shop) else { return nil }
        if !rules.connected(connected).isEmpty { return .sites(rules) }
        return rules.openSites.isEmpty ? nil : .connect(rules)
    }

    /// How many parcels and orders `rules`' screen lists under In Peek.
    private func inPeek(_ rules: ShopImportRules) -> Int {
        let held = rules.held(parcels.parcels, orders: parcels.orders)
        return held.parcels.count + held.orders.count
    }

    /// Reads `site` of `rules`' shop in the sheet, with the rules as the server serves them; answers false where it
    /// serves none. `checked`: the reader has just answered the shop's check for it, which isn't shown again at once.
    @discardableResult
    private func startRead(_ rules: ShopImportRules, _ site: ShopImportSite, checked: Bool = false) -> Bool {
        guard let served = store.served(for: account, shop: rules.shop), let reader = ShopReading.reader else { return false }
        cover = .read(ShopRead(rules: rules, site: site, account: account, served: served, reader: reader, imports: imports,
                               sendsPages: parcels.sendsShopPages, checked: checked))
        return true
    }

    /// A site's row tapped (`shop-import-site-open`, by site): the list its last read found on this device, shown again
    /// against what Peek holds now, its lines seen; where some of it can be added, it counts as a pick list shown. A site
    /// with none kept, or nothing in it, is read, and so is one whose last read can't offer a parcel deleted since.
    private func openSite(_ rules: ShopImportRules, _ site: ShopImportSite) {
        DeliveryAnalytics.shared.action("shop-import-site-open", reason: site.site)
        queue = []
        let holding = ShopRead.holding(parcels, account: account, site: site.site, imports: imports)
        guard let kept = imports.kept(account, site: site.site), !kept.misses(Set(holding.gone.keys), shop: rules.name),
              let served = store.served(for: account, shop: rules.shop), let reader = ShopReading.reader else {
            startRead(rules, site)
            return
        }
        let read = ShopRead(rules: rules, site: site, account: account, served: served, reader: reader, imports: imports,
                            sendsPages: false)
        read.show(kept, holding)
        guard read.state != .nothing else {
            startRead(rules, site)
            return
        }
        cover = .read(read)
        if case .picking = read.state { DeliveryAnalytics.shared.action("shop-import-pick-shown", reason: site.site) }
        ShopFinds.shared.shown(read, imports: imports)
    }

    /// Read now: `sites` one after another, counted by shop where it is `all` of them, else by site.
    private func readNow(_ rules: ShopImportRules, sites: [ShopImportSite], all: Bool) {
        DeliveryAnalytics.shared.action("shop-import-read-now", reason: all ? rules.shop : sites.first?.site)
        queue = Array(sites.dropFirst())
        guard let site = sites.first, startRead(rules, site) else {
            queue = []
            return
        }
    }

    /// The next site Read now reads, after `read`, while the server still opens it; the sheet closes after the last.
    private func readNext(after read: ShopRead) {
        while !queue.isEmpty {
            let next = queue.removeFirst()
            if let rules = rules(read.rules.shop), let site = rules.openSites.first(where: { $0.site == next.site }),
               startRead(rules, site) { return }
        }
        cover = nil
    }

    /// Runs `read` against what Peek holds, adding what it adds by itself, then tells the server how it went, and the
    /// site's connection; a sign-in or check page hands over to the sign-in frame. The list shown, a read that added lines
    /// included, is seen: no read adds what the reader left out of it.
    private func run(_ read: ShopRead) async {
        // A list shown again from the site's last read reads nothing.
        guard !read.fromKept else { return }
        let client = parcels.shopImportClient()
        let holding = ShopRead.holding(parcels, account: account, site: read.site.site, imports: imports)
        guard let outcome = await read.run(holding, with: ShopRead.adder(parcels, client: client, account: read.account)) else { return }
        read.ended(outcome, connections: connections, client: client)
        // Whom the read was for is no longer signed in: it added no more, and its sheet, which can add nothing, closes.
        guard ShopImportStore.account(parcels.shopImportOwner) == read.account else {
            if shown(read) {
                queue = []
                cover = nil
            }
            return
        }
        if let failure = read.automaticFailure { read.failure = localizer.errorMessage(failure) }
        if !read.automatic.isEmpty { Haptics.success() }
        switch read.state {
        case .picking:
            DeliveryAnalytics.shared.action("shop-import-pick-shown", reason: read.site.site)
            ShopFinds.shared.shown(read, imports: imports)
        case .allInPeek where !read.automatic.isEmpty:
            // What the read added stays in front of the reader, whose Done goes on.
            DeliveryAnalytics.shared.action("shop-import-pick-shown", reason: read.site.site)
            ShopFinds.shared.shown(read, imports: imports)
        case .nothing, .allInPeek:
            if !read.hasRest, shown(read), !queue.isEmpty { readNext(after: read) }
        case .signedOut:
            if shown(read) { signIn(read.rules, read.site, adding: false) }
        case .check:
            if shown(read) { signIn(read.rules, read.site, checking: true, adding: false) }
        default:
            break
        }
        reload()
        guard shown(read) else { return }
        // The list shows: the delivered packages come into it as their pages are read. One that has nothing to add after
        // them either goes on to the next site.
        let state = read.state
        let whole = await read.rest()
        guard shown(read) else { return }
        guard case .picking = read.state else {
            if whole, read.automatic.isEmpty, !queue.isEmpty { readNext(after: read) }
            return
        }
        if case .allInPeek = state, read.automatic.isEmpty { DeliveryAnalytics.shared.action("shop-import-pick-shown", reason: read.site.site) }
        ShopFinds.shared.shown(read, imports: imports)
    }

    /// Whether `read` is the one the sheet shows.
    private func shown(_ read: ShopRead) -> Bool {
        if case .read(let current) = cover { return current === read }
        return false
    }

    /// Add: what is ticked in `list` goes in; once all of it is, the next site Read now reads, or the sheet closes; else
    /// the sheet says why a line couldn't be.
    private func add(_ list: ShopPickList, _ read: ShopRead) {
        DeliveryAnalytics.shared.action("shop-import-add", reason: read.site.site)
        let adder = ShopRead.adder(parcels, client: parcels.shopImportClient(), account: read.account)
        Task {
            let (_, failure) = await read.add(list, with: adder)
            if let failure {
                read.failure = localizer.errorMessage(failure)
            } else {
                Haptics.success()
                if shown(read) { readNext(after: read) }
            }
        }
    }

    /// The sign-in a parcel's page asked for (`ShopResumes`): to the site again, its check or its connection, as Sign in on
    /// its row opens it, after the sheet or window this page came in has settled. One the server no longer opens waits.
    private func resume() async {
        guard resumes.pending != nil, (try? await Task.sleep(for: .milliseconds(400))) != nil,
              cover == nil, let pending = resumes.take() else { return }
        guard let rules = store.offer(for: account)?.offeredShops.first(where: { $0.openSites.contains { $0.site == pending.site } }),
              let site = rules.openSites.first(where: { $0.site == pending.site }) else {
            resumes.pending = pending
            return
        }
        resuming = true
        signIn(rules, site, checking: pending.pause == .check, adding: false)
    }

    /// The shop's page Add asked for (`ShopResumes.open(shop:)`), pushed as its row pushes it, after the sheet or window
    /// this page came in has settled. One the server doesn't offer yet waits.
    private func openAsked() async {
        guard resumes.shop != nil, (try? await Task.sleep(for: .milliseconds(400))) != nil,
              cover == nil, let asked = resumes.takeShop() else { return }
        guard page(asked.shop) != nil else {
            resumes.shop = asked
            return
        }
        opened = asked.shop
    }

    /// Sign in or Open on a site in trouble: its sign-in again, counted (`shop-import-sign-in-again`, by site).
    private func signInAgain(_ rules: ShopImportRules, _ trouble: ShopConnection) {
        guard let site = rules.openSites.first(where: { $0.site == trouble.site }) else { return }
        DeliveryAnalytics.shared.action("shop-import-sign-in-again", reason: trouble.site)
        signIn(rules, site, checking: trouble.state == .check, adding: false)
    }

    /// `site`'s sign-in in Peek's frame, where the shop asks a check only the reader can answer where `checking`. The
    /// orders reached, once the shop reader understands them, connect it on this device and count once
    /// (`shop-import-connected`, by site); VoiceOver hears "Connected", and it is read. One `adding` offers the shop's
    /// sites left to connect once its read ends.
    private func signIn(_ rules: ShopImportRules, _ site: ShopImportSite, checking: Bool = false, adding: Bool) {
        let name = site.site
        queue = []
        let script = store.served(for: account, shop: rules.shop).flatMap { served in
            ShopReading.reader.map { ShopReading.script(source: $0, rules: served, site: name) }
        }
        cover = .signIn(ShopFrame(
            rules: rules, site: site, account: account, checking: checking, script: script,
            count: { DeliveryAnalytics.shared.action($0, spot: $1, reason: name) },
            open: { openURL($0) },
            connected: { [connections, account, localizer] checked in
                connections.connected(account, shop: rules.shop, site: name)
                DeliveryAnalytics.shared.action("shop-import-connected", reason: name)
                Haptics.success()
                reload()
                if adding { offering = rules.shop }
                AccessibilityNotification.Announcement(localizer.text("shopImport.connected")).post()
                if !startRead(rules, site, checked: checked) { cover = nil }
            }
        ))
    }

    /// A sheet went. Where none stands over the page now, Read now's sites left go; a site just connected offers its
    /// shop's sites left to connect, or takes the sites to add back once none is left.
    private func coverClosed() {
        guard cover == nil else { return }
        queue = []
        if resuming {
            resuming = false
            onResumed?()
        }
        guard let shop = offering else { return }
        offering = nil
        guard opened == shop, let rules = rules(shop), !rules.connected(connected).isEmpty else { return }
        addingSite = !rules.toConnect(connected).isEmpty
    }

    /// Disconnects `sites` of `rules`' shop on this device, counted by shop where it is `all` of them, else by site:
    /// their web data goes, the server hears it, and VoiceOver "Disconnected"; with none of the shop left, its screen
    /// goes back.
    private func disconnect(_ rules: ShopImportRules, sites: [String], all: Bool) {
        let sites = all ? connected.filter { $0.shop == rules.shop }.map(\.site) : sites
        connections.disconnect(account, sites: Set(sites))
        for site in sites { imports.forget(account, site: site) }
        reload()
        let client = parcels.shopImportClient()
        for site in sites {
            Task { [account] in
                await forgetShopData(account: account, site: site)
                try? await client?.result(ShopReadResultRequest(site: site, outcome: .disconnected))
            }
        }
        DeliveryAnalytics.shared.action("shop-import-disconnect", reason: all ? rules.shop : sites.first)
        AccessibilityNotification.Announcement(localizer.text("shopImport.disconnected")).post()
        if rules.connected(connected).isEmpty {
            addingSite = false
            opened = nil
        }
    }

    private func shopGroup(_ title: String, _ shops: [ShopImportRules]) -> some View {
        SettingsGroup(title: title) {
            ForEach(Array(shops.enumerated()), id: \.element.shop) { index, shop in
                if index > 0 { settingsDivider }
                shopRow(shop)
            }
        }
    }

    @ViewBuilder private func shopRow(_ shop: ShopImportRules) -> some View {
        if let standing = shop.standing(connected) {
            let trouble = shop.paused ? nil : standing.trouble
            let detail: String? = if shop.paused {
                localizer.text("shopImport.pausedLine")
            } else if trouble == nil, let read = standing.read {
                localizer.text("shopImport.rowInPeek", ["count": inPeek(shop), "age": localizer.relativeTime(read)])
            } else {
                nil
            }
            // At the accessibility sizes the way back stands under the shop's words, as a row's own do.
            let stacked = dynamicTypeSize.isAccessibilitySize
            let layout = stacked ? AnyLayout(VStackLayout(alignment: .leading, spacing: 0)) : AnyLayout(HStackLayout(spacing: 0))
            layout {
                Button {
                    opened = shop.shop
                } label: {
                    ShopImportRow(shop: shop, detail: detail, warning: trouble.map { troubleLine($0) }) {
                        if trouble == nil {
                            Image(systemName: "chevron.right").font(.system(size: 10, weight: .light))
                                .foregroundStyle(Brand.secondaryText)
                        }
                    }
                }
                .buttonStyle(.plain)
                .accessibilityIdentifier("shopImport.shop.\(shop.shop)")
                if let trouble {
                    ShopTroublePill(trouble: trouble) { signInAgain(shop, trouble) }
                        .padding(.trailing, 15)
                        .padding(.leading, stacked ? ShopImportRowMetrics.words : 0)
                        .padding(.bottom, stacked ? 15 : 0)
                        .accessibilityIdentifier("shopImport.shop.\(shop.shop).signIn")
                }
            }
        } else if shop.paused {
            ShopImportRow(shop: shop, detail: localizer.text("shopImport.pausedLine"), endsInWords: true) {
                Text(localizer.text("shopImport.paused")).font(.caption).foregroundStyle(Brand.secondaryText)
            }
            .accessibilityElement(children: .combine)
            .accessibilityIdentifier("shopImport.shop.\(shop.shop)")
        } else {
            Button {
                DeliveryAnalytics.shared.action("shop-import-connect", reason: shop.shop)
                opened = shop.shop
            } label: {
                ShopImportRow(shop: shop, endsInWords: true) {
                    ShopImportPill(text: localizer.text("shopImport.connect"), fill: Brand.sheet, ink: Brand.ink)
                }
            }
            .buttonStyle(.plain)
            .accessibilityIdentifier("shopImport.shop.\(shop.shop)")
        }
    }

    /// "amazon.de signed you out", or "amazon.de: confirm it’s you".
    private func troubleLine(_ trouble: ShopConnection) -> String {
        localizer.text(trouble.state == .check ? "shopImport.confirmSite" : "shopImport.rowSignedOut", ["site": trouble.site])
    }
}

/// A parcel's page asking Import from shops to read a site again whose parcels' updates stopped (`Parcel.shopStopped`):
/// its sign-in again where the site signed the reader out, its check, or its connection where it was disconnected.
struct ShopResume: Equatable, Identifiable {
    let site: String
    let pause: ShopPause
    var id = UUID()
    var at = Date()
}

/// A shop's page Add asked for from its offer of Import from shops, under a number Peek can't follow.
struct ShopOpening: Equatable, Identifiable {
    let shop: String
    var id = UUID()
    var at = Date()
}

/// The sign-in a parcel's page asked for, which the Import from shops page shown next opens (`ShopImportPage`): in the
/// sheet the page opens over itself, or on the Mac in Settings' window, which shows Import from shops for it. Or the
/// shop's page Add asked for, which that page pushes: Settings opens on Import from shops for it. One asked for over a
/// minute ago is let go.
@MainActor
final class ShopResumes: ObservableObject {
    static let shared = ShopResumes()

    @Published var pending: ShopResume?
    /// The shop's page Add asked for.
    @Published var shop: ShopOpening?

    /// Asks for `site`'s sign-in, check or connection, as `pause` says.
    func ask(site: String, pause: ShopPause) {
        pending = ShopResume(site: site, pause: pause)
    }

    /// The sign-in asked for, which no other page opens then; nil where none was, or one over a minute ago.
    func take(now: Date = Date()) -> ShopResume? {
        defer { pending = nil }
        guard let pending, now.timeIntervalSince(pending.at) < 60 else { return nil }
        return pending
    }

    /// Asks for `shop`'s page: its page to connect a site, or its screen of sites where one is connected here.
    func open(shop: String) {
        self.shop = ShopOpening(shop: shop)
    }

    /// The shop's page asked for, which no other page opens then; nil where none was, or one over a minute ago.
    func takeShop(now: Date = Date()) -> ShopOpening? {
        defer { shop = nil }
        guard let shop, now.timeIntervalSince(shop.at) < 60 else { return nil }
        return shop
    }
}

extension Notification.Name {
    /// A row of a shop's screen asks the parcel list for its parcel's page (`object`, its id), or its order's where
    /// `userInfo["order"]` is true.
    static let didOpenShopParcel = Notification.Name("SDTDidOpenShopParcel")
}

/// What a shop's screen lists under In Peek (`ShopImportRules.held`): its parcels, then its orders.
struct ShopHeld: Equatable {
    var parcels: [Parcel] = []
    var orders: [ParcelOrder] = []

    var isEmpty: Bool { parcels.isEmpty && orders.isEmpty }
}

extension ShopImportRules {
    /// This shop's parcels in Peek, whether delivered, archived or not: those of `parcels` from its sites, and those
    /// that name it as their shop (by its id, else its name), as an email or an assistant keeps them.
    func inPeek(_ parcels: [Parcel]) -> [Parcel] {
        let sites = Set(sites.map(\.site))
        return parcels.filter { parcel in
            parcel.shop.map { sites.contains($0.site) } ?? false || parcel.fromShop.map(names) == true
        }
    }

    /// Whether `from` names this shop: by its id, else its name.
    func names(_ from: FromShop) -> Bool {
        from.id.map { $0.rawValue == shop } ?? (from.name.lowercased() == name.lowercased())
    }

    /// What its screen lists under In Peek: its parcels in `parcels` neither delivered nor archived, the one expected
    /// soonest first and those with no day after them, then its orders in `orders` (by its id, else its name) that its
    /// shop hasn't delivered or cancelled and aren't archived, as the list has them.
    func held(_ parcels: [Parcel], orders: [ParcelOrder]) -> ShopHeld {
        let expected = { (parcel: Parcel) in parcel.expectedDelivery.flatMap { DateParser.deliveryDate($0) } }
        let shown = inPeek(parcels).filter { !$0.isArchived && !$0.isDelivered }.enumerated().sorted { first, second in
            switch (expected(first.element), expected(second.element)) {
            case let (one?, other?) where one != other: one < other
            case (.some, nil): true
            case (nil, .some): false
            default: first.offset < second.offset
            }
        }
        return ShopHeld(parcels: shown.map(\.element), orders: orders.filter { order in
            guard let from = order.fromShop, !order.isArchived, !order.settled else { return false }
            return names(from)
        })
    }
}

/// What a shop's pushed page is: its screen of sites, or its page to connect one.
private enum ShopPushed: Equatable {
    case sites(ShopImportRules)
    case connect(ShopImportRules)
}

/// What stands over the page on top: a read of a connected site, or a sign-in.
private enum ShopCover: Identifiable {
    case read(ShopRead)
    case signIn(ShopFrame)

    var id: String {
        switch self {
        case .read(let read): "read.\(read.id)"
        case .signIn(let frame): "signIn.\(frame.id)"
        }
    }

    /// The site it is of.
    @MainActor var site: String {
        switch self {
        case .read(let read): read.site.site
        case .signIn(let frame): frame.site.site
        }
    }
}

/// Deletes the web data of `account`'s sign-in to `site` (`shopDataStore`): its store goes, or what is in it where a
/// page still holds it.
@MainActor
func forgetShopData(account: UUID, site: String) async {
    let store = shopDataStore(account: account, site: site)
    // A store taken over from a guest goes too: the next sign-in makes the account's own.
    ShopImportHandover.release(account, site: site)
    do {
        try await WKWebsiteDataStore.remove(forIdentifier: store)
    } catch {
        await WKWebsiteDataStore(forIdentifier: store)
            .removeData(ofTypes: WKWebsiteDataStore.allWebsiteDataTypes(), modifiedSince: .distantPast)
    }
}

/// A shop's page before the reader signs in, its name in the bar: Pip and "Peek finds your Amazon parcels" in title
/// bold; what it does and that the password stays with the shop, each after its symbol; where the shop has several open
/// sites, the one to sign in to as a menu, each with its country's name, the reader's country first and the others by
/// name, that of the reader's country picked (else the first, which a shop of one open site signs in to); then
/// "Continue to Amazon", which hands the site to `onContinue` for its sign-in in Peek's frame. Each line names the shop
/// the page is for.
struct ShopConnectPage: View {
    let rules: ShopImportRules
    let onContinue: (ShopImportSite) -> Void

    @EnvironmentObject private var localizer: Localizer
    /// The site the reader picked from the menu, if any.
    @State private var chosen: String?

    var body: some View {
        let open = ShopImportRules.pickOrder(rules.openSites, language: localizer.language.locale)
        let site = open.first { $0.site == chosen } ?? rules.likelySite()
        ScrollView {
            VStack(alignment: .leading, spacing: 24) {
                HStack(spacing: 16) {
                    SmallPip().frame(width: 64)
                    Text(localizer.text("shopImport.shop.title", ["shop": rules.name]))
                        .font(.title.bold()).foregroundStyle(Brand.ink)
                        .fixedSize(horizontal: false, vertical: true)
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .accessibilityAddTraits(.isHeader)
                }
                VStack(spacing: 0) {
                    promise("shippingbox", localizer.text("shopImport.promiseFind"))
                    settingsDivider
                    promise("lock", localizer.text("shopImport.promisePassword", ["shop": rules.name]))
                }
                // A shop of one open site has no site to pick.
                if let site, open.count > 1 {
                    SettingsGroup {
                        SettingsPickerRow(title: localizer.text("shopImport.site", ["shop": rules.name]), shown: site.site,
                                          spoken: site.site,
                                          selection: Binding(get: { site.site }, set: { chosen = $0 })) {
                            ForEach(open, id: \.site) { Text(verbatim: siteName($0)).tag($0.site) }
                        }
                        .accessibilityIdentifier("shopImport.site")
                    }
                }
                Button {
                    if let site { onContinue(site) }
                } label: {
                    FirstParcelPrimaryLabel(title: localizer.text("shopImport.continue", ["shop": rules.name]), symbol: nil)
                }
                .buttonStyle(TactileButtonStyle())
                .disabled(site.flatMap { rules.ordersURL($0) } == nil)
                .accessibilityIdentifier("shopImport.continue")
            }
            .padding(24)
            .frame(maxWidth: 520)
            .frame(maxWidth: .infinity)
        }
        .sheetGround()
        .navigationTitle(rules.name)
        .navigationBarTitleDisplayMode(.inline)
    }

    /// "amazon.de · Germany", in the reader's language.
    private func siteName(_ site: ShopImportSite) -> String {
        ShopImportRules.countryName(site.site, in: localizer.language.locale).map { "\(site.site) · \($0)" } ?? site.site
    }

    /// A promise: its symbol in 17 light in the secondary grey, 20 wide, 14 from its words in subheadline; 12 above and
    /// below.
    private func promise(_ symbol: String, _ text: String) -> some View {
        HStack(alignment: .top, spacing: 14) {
            Image(systemName: symbol).font(.system(size: 17, weight: .light)).foregroundStyle(Brand.secondaryText)
                .frame(width: 20)
                .accessibilityHidden(true)
            Text(text).font(.subheadline).foregroundStyle(Brand.ink)
                .fixedSize(horizontal: false, vertical: true)
                .frame(maxWidth: .infinity, alignment: .leading)
        }
        .padding(.vertical, 12)
        .accessibilityElement(children: .combine)
    }
}

/// A shop's screen once a site of it is connected on this device, its name in the bar, counted as it first shows
/// (`shop-import-shop-shown`, by shop): a card in the shop's colours with its mark, whether it is connected or why not,
/// that it adds each new order by itself, when it was last read, and Read now, which reads the sites open to reading,
/// those in trouble last (`onRead`, all of them); then its parcels in Peek neither delivered nor archived and its orders
/// waiting for it, each a row that opens its page (`shop-import-shop-parcel-open`, by shop); then its sites, each with when
/// it was last read, that it is paused, or its trouble in the warning's orange with Sign in or Open (`onSignIn`), and a
/// ··· menu of Read now and Disconnect; a tap on a site not paused opens what it found (`onOpen`); "Add another Amazon site" while an open one isn't connected (`onAddSite`); and
/// Disconnect Amazon, each naming the shop. A disconnection asks first ("Disconnect amazon.fr? Parcels you added
/// stay."), then goes to `onDisconnect`, with whether it was every site.
private struct ShopSitesPage: View {
    let rules: ShopImportRules
    let connections: [ShopConnection]
    /// The shop's parcels and orders in Peek still to come.
    let held: ShopHeld
    let onOpen: (ShopImportSite) -> Void
    let onRead: (_ sites: [ShopImportSite], _ all: Bool) -> Void
    let onSignIn: (ShopConnection) -> Void
    let onAddSite: () -> Void
    let onDisconnect: (_ sites: [String], _ all: Bool) -> Void

    @EnvironmentObject private var localizer: Localizer
    @Environment(\.dynamicTypeSize) private var dynamicTypeSize
    /// What the reader asked to disconnect, until they answer.
    @State private var asking: Asking?
    @State private var counted = false

    private enum Asking: Identifiable {
        case site(String)
        case all

        var id: String {
            switch self {
            case .site(let site): site
            case .all: "*"
            }
        }
    }

    var body: some View {
        let open = rules.openSites
        let readable = (connections.filter { $0.state == .connected } + connections.filter { $0.state != .connected })
            .compactMap { connection in open.first { $0.site == connection.site } }
        ScrollView {
            VStack(alignment: .leading, spacing: 24) {
                TimelineView(.everyMinute) { context in header(readable, now: context.date) }
                if !held.isEmpty { inPeek }
                TimelineView(.everyMinute) { context in
                    SettingsGroup(title: localizer.text("shopImport.sites")) {
                        ForEach(Array(connections.enumerated()), id: \.element.site) { index, connection in
                            if index > 0 { settingsDivider }
                            siteRow(connection, site: open.first { $0.site == connection.site }, now: context.date)
                        }
                        if !rules.toConnect(connections).isEmpty {
                            if !connections.isEmpty { settingsDivider }
                            Button(action: onAddSite) {
                                SettingsRow(title: localizer.text("shopImport.addSite", ["shop": rules.name]), symbol: "plus",
                                            chevron: true)
                            }
                            .buttonStyle(.plain)
                            .accessibilityIdentifier("shopImport.addSite")
                        }
                    }
                }
                SettingsGroup {
                    Button { asking = .all } label: {
                        Text(localizer.text("shopImport.disconnectAll", ["shop": rules.name])).font(.subheadline)
                            .foregroundStyle(.red)
                            .padding(15)
                            .frame(maxWidth: .infinity, minHeight: 54, alignment: .leading)
                            .contentShape(Rectangle())
                    }
                    .buttonStyle(.plain)
                    .accessibilityIdentifier("shopImport.disconnectAll")
                }
            }
            .padding(24)
            .frame(maxWidth: 520)
            .frame(maxWidth: .infinity)
        }
        .sheetGround()
        .navigationTitle(rules.name)
        .navigationBarTitleDisplayMode(.inline)
        .alert(title, isPresented: Binding(get: { asking != nil }, set: { if !$0 { asking = nil } }), presenting: asking) { asked in
            Button(localizer.text("shopImport.disconnect"), role: .destructive) {
                switch asked {
                case .site(let site): onDisconnect([site], false)
                case .all: onDisconnect(connections.map(\.site), true)
                }
            }
            .accessibilityIdentifier("shopImport.disconnect")
            Button(localizer.text("common.cancel"), role: .cancel) {}
        } message: { _ in
            Text(localizer.text("shopImport.disconnect.line"))
        }
        .onAppear {
            guard !counted else { return }
            counted = true
            DeliveryAnalytics.shared.action("shop-import-shop-shown", reason: rules.shop)
        }
    }

    /// "Disconnect amazon.fr?", or "Disconnect Amazon?" for every site.
    private var title: String {
        switch asking {
        case .site(let site): localizer.text("shopImport.disconnect.ask", ["site": site])
        case .all, nil: localizer.text("shopImport.disconnect.ask", ["site": rules.name])
        }
    }

    /// The shop's card, on its surface, 16 in: its truck and name, and how it stands in a pill at the end (Connected in
    /// the success's green; signed out, confirm it's you or paused in the warning's orange); "Each new order is added
    /// automatically." in title3 bold; then when a site was last read and Read now, underlined, dimmed while no site is
    /// open to reading.
    private func header(_ readable: [ShopImportSite], now: Date) -> some View {
        let identity = CarrierVisualIdentity(platform: rules.shop, name: rules.name)
        let (state, warning) = standing
        let read = connections.compactMap(\.read).max().map { Date(timeIntervalSince1970: Double($0) / 1000) }
        let stacked = dynamicTypeSize.isAccessibilitySize
        let mark = stacked ? AnyLayout(VStackLayout(alignment: .leading, spacing: 10)) : AnyLayout(HStackLayout(spacing: 12))
        let last = stacked ? AnyLayout(VStackLayout(alignment: .leading, spacing: 0)) : AnyLayout(HStackLayout(spacing: 6))
        return VStack(alignment: .leading, spacing: 10) {
            mark {
                CarrierFleetMark(identity: identity)
                if !stacked { Spacer(minLength: 0) }
                ShopImportPill(text: localizer.text(state),
                               fill: warning ? ExperimentalPalette.pickupSurface : ExperimentalPalette.deliveredSurface,
                               ink: warning ? ExperimentalPalette.pickup : ExperimentalPalette.delivered,
                               symbol: warning ? nil : "checkmark")
                    .accessibilityIdentifier("shopImport.standing")
            }
            .accessibilityElement(children: .combine)
            Text(localizer.text("shopImport.promiseFind"))
                .font(.title3.bold()).foregroundStyle(Brand.ink)
                .fixedSize(horizontal: false, vertical: true)
                .accessibilityAddTraits(.isHeader)
            last {
                if let read {
                    Text(localizer.text("shopImport.read", ["age": localizer.relativeTime(read, now: now)]))
                        .foregroundStyle(Brand.secondaryText)
                        .fixedSize(horizontal: false, vertical: stacked)
                    if !stacked { Text(verbatim: "·").foregroundStyle(Brand.secondaryText).accessibilityHidden(true) }
                }
                Button { onRead(readable, true) } label: {
                    Text(localizer.text("shopImport.readNow"))
                        .foregroundStyle(Brand.ink)
                        .underline(color: Brand.sheetLine(0.6))
                        .frame(minHeight: 44)
                        .contentShape(Rectangle())
                }
                .buttonStyle(.plain)
                .disabled(readable.isEmpty)
                .opacity(readable.isEmpty ? 0.5 : 1)
                .accessibilityIdentifier("shopImport.readNow")
            }
            .font(.subheadline)
            .padding(.top, stacked && read != nil ? 0 : -10)
            .padding(.bottom, -10)
        }
        .padding(16)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(identity.surface, in: RoundedRectangle(cornerRadius: 20, style: .continuous))
    }

    /// How the shop stands, the key of its words and whether it is the warning: its first open site in trouble, else
    /// paused where none of its sites is open, else connected.
    private var standing: (key: String, warning: Bool) {
        let open = Set(rules.openSites.map(\.site))
        let reachable = connections.filter { open.contains($0.site) }
        if let trouble = reachable.first(where: { $0.state != .connected }) {
            return (trouble.state == .check ? "shopImport.confirm" : "shopImport.signedOut", true)
        }
        return reachable.isEmpty ? ("shopImport.paused", true) : ("shopImport.connected", false)
    }

    /// In Peek: the shop's parcels, then its orders, each a row that opens its page from the parcel list.
    private var inPeek: some View {
        SettingsGroup(title: localizer.text("shopImport.inPeekHeader")) {
            ForEach(Array(held.parcels.enumerated()), id: \.element.id) { index, parcel in
                if index > 0 { settingsDivider }
                heldRow(parcel.id, order: false, name: parcel.label.nonEmpty ?? localizer.text("common.parcel"),
                        identity: .shown(for: parcel, localizer: localizer),
                        status: [localizer.parcelStatus(parcel), localizer.parcelExpectedDay(parcel)].compactMap { $0 }
                            .joined(separator: " · "))
            }
            ForEach(Array(held.orders.enumerated()), id: \.element.id) { index, order in
                if index > 0 || !held.parcels.isEmpty { settingsDivider }
                heldRow(order.id, order: true, name: order.label, identity: .of(order, localizer: localizer),
                        status: order.status(localizer: localizer))
            }
        }
        .accessibilityIdentifier("shopImport.inPeek")
    }

    /// A parcel or order of the shop: its carrier's truck, its name in subheadline semibold over its status in caption,
    /// and a chevron. A tap counts (`shop-import-shop-parcel-open`, by shop) and asks the parcel list for its page.
    private func heldRow(_ id: UUID, order: Bool, name: String, identity: CarrierVisualIdentity, status: String) -> some View {
        Button {
            DeliveryAnalytics.shared.action("shop-import-shop-parcel-open", reason: rules.shop)
            NotificationCenter.default.post(name: .didOpenShopParcel, object: id, userInfo: ["order": order])
        } label: {
            HStack(spacing: 12) {
                CarrierTruckMark(identity: identity)
                VStack(alignment: .leading, spacing: 2) {
                    Text(verbatim: name).font(.subheadline.weight(.semibold)).foregroundStyle(Brand.ink)
                        .lineLimit(2)
                    Text(verbatim: status).font(.caption).foregroundStyle(Brand.secondaryText)
                        .fixedSize(horizontal: false, vertical: true)
                }
                .frame(maxWidth: .infinity, alignment: .leading)
                Image(systemName: "chevron.right").font(.system(size: 10, weight: .light))
                    .foregroundStyle(Brand.secondaryText)
            }
            .padding(.horizontal, 15).padding(.vertical, 10)
            .frame(minHeight: 54)
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityElement(children: .combine)
        .accessibilityAddTraits(.isButton)
        .accessibilityIdentifier("shopImport.inPeek.\(id.uuidString.lowercased())")
    }

    /// A site: its domain in subheadline, and under it in caption when it was last read ("Read 12 min ago"), that it is
    /// paused while Peek fixes it (`site` nil), or its trouble in the warning's orange ("Signed out", "Confirm it’s you")
    /// with Sign in or Open beside it; then its ···, a menu of Read now (none while paused) and Disconnect amazon.fr. Its
    /// domain and line are one button, but while paused, which opens what the site's last read found. VoiceOver reads
    /// the row as one, then the buttons.
    private func siteRow(_ connection: ShopConnection, site: ShopImportSite?, now: Date) -> some View {
        let trouble = site != nil && connection.state != .connected
        let line: String = if site == nil {
            localizer.text("shopImport.pausedLine")
        } else if connection.state == .signedOut {
            localizer.text("shopImport.signedOut")
        } else if connection.state == .check {
            localizer.text("shopImport.confirm")
        } else if let read = connection.read {
            localizer.text("shopImport.read", ["age": localizer.relativeTime(Date(timeIntervalSince1970: Double(read) / 1000),
                                                                             now: now)])
        } else {
            localizer.text("shopImport.connected")
        }
        let words = VStack(alignment: .leading, spacing: 2) {
            Text(verbatim: connection.site).font(.subheadline).foregroundStyle(Brand.ink)
            Text(line).font(.caption).foregroundStyle(trouble ? ExperimentalPalette.pickup : Brand.secondaryText)
                .fixedSize(horizontal: false, vertical: true)
        }
        .frame(maxWidth: .infinity, minHeight: 38, alignment: .leading)
        .contentShape(Rectangle())
        let layout = dynamicTypeSize.isAccessibilitySize
            ? AnyLayout(VStackLayout(alignment: .leading, spacing: 8)) : AnyLayout(HStackLayout(spacing: 8))
        return HStack(spacing: 8) {
            layout {
                Group {
                    if let site {
                        Button { onOpen(site) } label: { words }
                            .buttonStyle(.plain)
                    } else {
                        words
                    }
                }
                .accessibilityElement(children: .combine)
                .accessibilityIdentifier("shopImport.sites.\(connection.site)")
                if trouble {
                    ShopTroublePill(trouble: connection) { onSignIn(connection) }
                        .accessibilityIdentifier("shopImport.sites.\(connection.site).signIn")
                }
            }
            Menu {
                if let site {
                    Button(localizer.text("shopImport.readNow"), systemImage: "arrow.clockwise") { onRead([site], false) }
                }
                Button(localizer.text("shopImport.disconnectSite", ["site": connection.site]), systemImage: "xmark",
                       role: .destructive) { asking = .site(connection.site) }
            } label: {
                Image(systemName: "ellipsis").font(.system(size: 17, weight: .semibold)).foregroundStyle(Brand.secondaryText)
                    .frame(width: 44, height: 44)
                    .contentShape(Rectangle())
            }
            .accessibilityLabel(localizer.text("shopImport.siteMenu", ["site": connection.site]))
            .accessibilityIdentifier("shopImport.sites.\(connection.site).menu")
            #if os(macOS)
            .menuIndicator(.hidden)
            #endif
        }
        .padding(.leading, 15).padding(.trailing, 4).padding(.vertical, 8)
        .frame(minHeight: 54)
    }
}

/// A shop's sites to add, "Add another Amazon site" in the bar, the shop named, counted as it shows
/// (`shop-import-sites-shown`, by shop): "Each site has its own sign-in." over the sites open to connecting, each over
/// its country's name: the reader's own first (those connected here, then the one of their country), then the others by
/// their country's name. One connected is greyed with Connected, one in trouble has its trouble in orange and a
/// chevron, as one not connected yet has: a tap hands it to `onPick` for its sign-in.
private struct ShopAddSitePage: View {
    let rules: ShopImportRules
    let connections: [ShopConnection]
    let onPick: (ShopImportSite, ShopConnection?) -> Void

    @EnvironmentObject private var localizer: Localizer
    @Environment(\.dynamicTypeSize) private var dynamicTypeSize
    @State private var counted = false

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 16) {
                Text(localizer.text("shopImport.addSite.line")).font(.subheadline).foregroundStyle(Brand.secondaryText)
                    .fixedSize(horizontal: false, vertical: true)
                    .padding(.leading, 2)
                SettingsGroup {
                    ForEach(Array(sites.enumerated()), id: \.element.site) { index, site in
                        if index > 0 { settingsDivider }
                        row(site, connection: connections.first { $0.site == site.site })
                    }
                }
            }
            .padding(24)
            .frame(maxWidth: 520)
            .frame(maxWidth: .infinity)
        }
        .sheetGround()
        .navigationTitle(localizer.text("shopImport.addSite", ["shop": rules.name]))
        .navigationBarTitleDisplayMode(.inline)
        .onAppear {
            guard !counted else { return }
            counted = true
            DeliveryAnalytics.shared.action("shop-import-sites-shown", reason: rules.shop)
        }
    }

    /// The open sites, the reader's own first.
    private var sites: [ShopImportSite] {
        let ordered = ShopImportRules.pickOrder(rules.openSites, language: localizer.language.locale)
        let own = { (site: ShopImportSite) in connections.contains { $0.site == site.site } }
        return ordered.filter(own) + ordered.filter { !own($0) }
    }

    /// The site's domain in subheadline, `ink`, over its country's name in caption secondary.
    private func name(_ site: ShopImportSite, ink: Color) -> some View {
        VStack(alignment: .leading, spacing: 2) {
            Text(verbatim: site.site).font(.subheadline).foregroundStyle(ink)
            if let country = ShopImportRules.countryName(site.site, in: localizer.language.locale) {
                Text(verbatim: country).font(.caption).foregroundStyle(Brand.secondaryText)
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }

    @ViewBuilder private func row(_ site: ShopImportSite, connection: ShopConnection?) -> some View {
        // At the accessibility sizes how the site stands goes under its name.
        let layout = dynamicTypeSize.isAccessibilitySize
            ? AnyLayout(VStackLayout(alignment: .leading, spacing: 6)) : AnyLayout(HStackLayout(spacing: 10))
        if let connection, connection.state == .connected {
            layout {
                name(site, ink: Brand.secondaryText)
                ShopImportPill(text: localizer.text("shopImport.connected"), fill: ExperimentalPalette.deliveredSurface,
                               ink: ExperimentalPalette.delivered, symbol: "checkmark")
            }
            .padding(15)
            .frame(minHeight: 54)
            .accessibilityElement(children: .combine)
            .accessibilityIdentifier("shopImport.addSite.\(site.site)")
        } else {
            Button { onPick(site, connection) } label: {
                HStack(spacing: 10) {
                    layout {
                        name(site, ink: Brand.ink)
                        if let connection {
                            Text(localizer.text(connection.state == .check ? "shopImport.confirm" : "shopImport.signedOut"))
                                .font(.caption).foregroundStyle(ExperimentalPalette.pickup)
                        }
                    }
                    Image(systemName: "chevron.right").font(.system(size: 10, weight: .light))
                        .foregroundStyle(Brand.secondaryText)
                }
                .padding(15)
                .frame(minHeight: 54)
                .contentShape(Rectangle())
            }
            .buttonStyle(.plain)
            .accessibilityIdentifier("shopImport.addSite.\(site.site)")
        }
    }
}

private extension View {
    /// A shop's page on the Mac goes back with a ‹ of its own, under the Settings window's tabs: the system's stands in
    /// the toolbar before them, and each tab then opens the one next to it. As it is elsewhere.
    @ViewBuilder func backUnderSettingsTabs() -> some View {
        #if os(macOS)
        modifier(BackUnderSettingsTabs())
        #else
        self
        #endif
    }
}

#if os(macOS)
private struct BackUnderSettingsTabs: ViewModifier {
    @EnvironmentObject private var localizer: Localizer
    @Environment(\.dismiss) private var dismiss

    func body(content: Content) -> some View {
        content
            .navigationBarBackButtonHidden()
            .safeAreaInset(edge: .top, alignment: .leading, spacing: 0) {
                Button { dismiss() } label: {
                    Image(systemName: "chevron.left").font(.system(size: 13, weight: .semibold))
                        .frame(width: 32, height: 32)
                        .glassSurface(in: Circle())
                }
                .drawnButton()
                .foregroundStyle(Brand.ink)
                .accessibilityLabel(localizer.text("detail.back"))
                .accessibilityIdentifier("shopImport.back")
                .padding(.init(top: 4, leading: 12, bottom: 10, trailing: 0))
            }
    }
}
#endif

private enum ShopImportRowMetrics {
    /// Where a shop's words start in its row: 15 in, after its truck of 27 and 12 more.
    static let words: CGFloat = 54
}

/// A shop's row: its truck in its colours, its name in subheadline semibold in its brand colour, as a parcel card draws
/// the shop, the detail under it in caption secondary and the warning under that in the warning's orange, and what ends
/// it; 15 in and 54 tall at least. Where it ends in words (`endsInWords`), they stand under the shop's at the
/// accessibility sizes. A shop the brand doesn't know has the neutral truck.
private struct ShopImportRow<Trailing: View>: View {
    let shop: ShopImportRules
    var detail: String? = nil
    var warning: String? = nil
    var endsInWords = false
    @ViewBuilder let trailing: Trailing

    @Environment(\.dynamicTypeSize) private var dynamicTypeSize

    var body: some View {
        let identity = CarrierVisualIdentity(platform: shop.shop, name: shop.name)
        let under = endsInWords && dynamicTypeSize.isAccessibilitySize
        HStack(spacing: 12) {
            HStack(spacing: 12) {
                CarrierTruckMark(identity: identity)
                VStack(alignment: .leading, spacing: 2) {
                    Text(verbatim: shop.name).font(.subheadline.weight(.semibold)).foregroundStyle(identity.brand)
                    if let detail {
                        Text(detail).font(.caption).foregroundStyle(Brand.secondaryText)
                            .fixedSize(horizontal: false, vertical: true)
                    }
                    if let warning {
                        Text(warning).font(.caption).foregroundStyle(ExperimentalPalette.pickup)
                            .fixedSize(horizontal: false, vertical: true)
                    }
                    if under { trailing.padding(.top, 6) }
                }
                .frame(maxWidth: .infinity, alignment: .leading)
            }
            if !under { trailing }
        }
        .padding(15)
        .frame(minHeight: 54)
        .contentShape(Rectangle())
    }
}

/// Sign in for a site that signed the reader out, Open for one that asks a check: its words in the warning's orange on
/// peach.
private struct ShopTroublePill: View {
    let trouble: ShopConnection
    let action: () -> Void

    @EnvironmentObject private var localizer: Localizer

    var body: some View {
        Button(action: action) {
            ShopImportPill(text: localizer.text(trouble.state == .check ? "shopImport.open" : "shopImport.signIn"),
                           fill: ExperimentalPalette.pickupSurface, ink: ExperimentalPalette.pickup)
        }
        .buttonStyle(TactileButtonStyle())
    }
}

/// A capsule of words in footnote semibold, after `symbol` where there is one: `ink` on `fill`. On one line, but at the
/// accessibility sizes words wider than the room are drawn smaller, over several lines where they still don't fit.
private struct ShopImportPill: View {
    let text: String
    let fill: Color
    let ink: Color
    var symbol: String? = nil

    @Environment(\.dynamicTypeSize) private var dynamicTypeSize

    var body: some View {
        if dynamicTypeSize.isAccessibilitySize {
            ViewThatFits(in: .horizontal) {
                capsule(lines: 1).fixedSize()
                capsule(lines: nil).fixedSize(horizontal: false, vertical: true)
                    .dynamicTypeSize(...DynamicTypeSize.accessibility3)
            }
        } else {
            capsule(lines: 1).fixedSize()
        }
    }

    private func capsule(lines: Int?) -> some View {
        HStack(spacing: 5) {
            if let symbol {
                Image(systemName: symbol).font(.system(size: 12, weight: .semibold)).accessibilityHidden(true)
            }
            Text(text).font(.footnote.weight(.semibold)).lineLimit(lines)
        }
        .foregroundStyle(ink)
        .padding(.horizontal, 14).padding(.vertical, 7)
        .background(fill, in: Capsule())
    }
}

/// The parcel list's banner for a site whose parcels' updates stopped (`ShopStoppedBanner`): a lock, then "amazon.fr
/// signed you out. 2 parcels stopped updating.", the count in semibold, in the warning's orange on its soft peach with
/// corners of 14; and at its end, where Import from shops opens the site on this device (`action`), the button the
/// parcel's page shows for the reason (Sign in, Open or Connect) on a paper capsule. Counted shown once a launch for its
/// site and reason (`ShopStopped.shown`).
struct ShopStoppedBannerView: View {
    let banner: ShopStoppedBanner
    let action: (() -> Void)?

    @EnvironmentObject private var localizer: Localizer

    var body: some View {
        HStack(spacing: 12) {
            Image(systemName: "lock").font(.subheadline.weight(.semibold)).accessibilityHidden(true)
            (Text(localizer.text(ShopStoppedBanner.line(banner.pause), ["site": banner.site])) + Text(verbatim: " ")
                + Text(localizer.text("shopImport.stopped.count.many", ["count": banner.count])).fontWeight(.semibold))
                .font(.subheadline)
                .fixedSize(horizontal: false, vertical: true)
                .frame(maxWidth: .infinity, alignment: .leading)
            if let action {
                Button(action: action) {
                    Text(localizer.text(ShopStoppedBanner.button(banner.pause)))
                        .font(.footnote.weight(.semibold))
                        .padding(.horizontal, 14)
                        .frame(minHeight: 34)
                        .background(Brand.paper, in: Capsule())
                        .fixedSize()
                        .contentShape(Capsule())
                }
                .buttonStyle(TactileButtonStyle())
                .accessibilityIdentifier("deliveries.shopStopped.open")
            }
        }
        .foregroundStyle(ExperimentalPalette.pickup)
        .padding(.leading, 16).padding(.trailing, 10).padding(.vertical, 12)
        .frame(minHeight: 54)
        .background(ExperimentalPalette.pickupSurface, in: RoundedRectangle(cornerRadius: 14, style: .continuous))
        .accessibilityElement(children: .contain)
        .accessibilityIdentifier("deliveries.shopStopped")
        .onAppear { ShopStopped.shown(banner) }
    }
}
