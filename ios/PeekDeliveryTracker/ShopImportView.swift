import SwiftUI

// Settings › Import from shops, which the server opens to some accounts only: the shops Peek reads orders from on this
// device, and a shop's page before the reader signs in to it. Android's is ui/settings/ShopImportSettings.kt.

/// The shops page: when Peek reads the orders, on the ochre surface; the shops the server offers, each with Connect, or
/// paused while Peek fixes how it reads them; then the shops Peek can't read yet, dimmed, each with "I'd use this", which
/// this device keeps and counts once (`shop-import-wish`), then says "Noted"; and that they have no date. Connect is
/// counted (`shop-import-connect`) and pushes the shop's page, which goes back where the server no longer offers a site
/// of it to connect, and once the reader has signed in to it; a shop signed in to on this device says "Connected"
/// instead. VoiceOver reads each shop as one row: its name and what it does.
///
/// A site just signed in to is read at once, and a shop connected on this device is read again when tapped, in a sheet
/// over the page (ShopReadView.swift), with the rules the server serves; its outcome goes to the server once it ends. The
/// pick list shows once a read (`shop-import-pick-shown`, by site); Add adds what is ticked (`shop-import-add`, by site)
/// and the sheet closes once all of it is in, or says why a line couldn't be. A sign-in or check page in a read hands
/// over to the site's sign-in in Peek's frame, which reads again once the reader is back in.
struct ShopImportPage: View {
    @ObservedObject var store: ShopImportStore
    let account: UUID
    var wishes = ShopImportWishes()
    var connections = ShopConnections()

    @EnvironmentObject private var localizer: Localizer
    @EnvironmentObject private var parcels: ParcelStore
    @Environment(\.openURL) private var openURL
    @State private var wished: Set<String> = []
    /// The shops signed in to on this device, for the account.
    @State private var connected: Set<String> = []
    /// The shop whose page stands over this one.
    @State private var connecting: String?
    /// The read, or the sign-in again, in a sheet over the page.
    @State private var cover: ShopCover?

    var body: some View {
        let shops = store.offer(for: account)?.offeredShops ?? []
        ScrollView {
            VStack(alignment: .leading, spacing: 24) {
                ShopImportNote(text: localizer.text("shopImport.whenOpen"))
                if !shops.isEmpty {
                    SettingsGroup(title: localizer.text("shopImport.shops")) {
                        ForEach(Array(shops.enumerated()), id: \.element.shop) { index, shop in
                            if index > 0 { settingsDivider }
                            shopRow(shop)
                        }
                    }
                }
                VStack(alignment: .leading, spacing: 9) {
                    SettingsGroup(title: localizer.text("shopImport.notYet")) {
                        ForEach(Array(ShopImportWishes.upcoming.enumerated()), id: \.element.id) { index, shop in
                            if index > 0 { settingsDivider }
                            wishRow(shop)
                        }
                    }
                    Text(localizer.text("shopImport.noDates"))
                        .font(.caption).foregroundStyle(Brand.secondaryText)
                        .fixedSize(horizontal: false, vertical: true)
                        .padding(.leading, 2)
                }
            }
            .padding(24)
            .frame(maxWidth: 520)
            .frame(maxWidth: .infinity)
        }
        .sheetGround()
        .navigationTitle(localizer.text("shopImport.title"))
        .navigationBarTitleDisplayMode(.inline)
        .navigationDestination(item: $connecting) { shop in
            if let rules = connectable(shop) {
                ShopConnectPage(rules: rules, account: account, connections: connections) { site in
                    readConnections()
                    connecting = nil
                    startRead(rules, site)
                }
            }
        }
        .sheet(item: $cover) { cover in
            switch cover {
            case .read(let read):
                ShopReadSheet(read: read, onAdd: { add($0, read) }, onAgain: { startRead(read.rules, read.site) },
                              close: { self.cover = nil })
                    .task { await run(read) }
            case .signIn(let frame):
                ShopSignInSheet(frame: frame) { self.cover = nil }
            }
        }
        .onAppear {
            wished = wishes.wished()
            readConnections()
        }
        // The server no longer offers a site of it to connect: its page goes.
        .onChange(of: connecting.flatMap { connectable($0) }) { _, rules in
            if rules == nil { connecting = nil }
        }
        // Nor the site read or signed in to again: its sheet closes.
        .onChange(of: shops.flatMap { $0.openSites.map(\.site) }) { _, sites in
            if let site = cover?.site, !sites.contains(site) { cover = nil }
        }
    }

    private func readConnections() {
        connected = Set(connections.connections(account).filter { $0.state == .connected }.map(\.shop))
    }

    /// The open site of `shop` connected on this device, if any.
    private func connectedSite(_ shop: ShopImportRules) -> ShopImportSite? {
        let sites = connections.connections(account).filter { $0.shop == shop.shop && $0.state == .connected }.map(\.site)
        return shop.openSites.first { sites.contains($0.site) }
    }

    /// Reads `site` of `rules`' shop in the sheet, with the rules as the server serves them; answers false where it
    /// serves none.
    @discardableResult
    private func startRead(_ rules: ShopImportRules, _ site: ShopImportSite) -> Bool {
        guard let served = store.served(for: account, shop: rules.shop), let reader = ShopReading.reader else { return false }
        cover = .read(ShopRead(rules: rules, site: site, account: account, served: served, reader: reader))
        return true
    }

    /// Runs `read` with the numbers in Peek already, then tells the server how it went; a sign-in or check page hands
    /// over to the sign-in frame.
    private func run(_ read: ShopRead) async {
        let inPeek = Set(parcels.parcels.map { ShopReading.number($0.trackingNumber) })
        guard let outcome = await read.run(inPeek: inPeek) else { return }
        let site = read.site.site
        if let client = parcels.shopImportClient() {
            Task { try? await client.result(site, outcome) }
        }
        switch read.state {
        case .picking: DeliveryAnalytics.shared.action("shop-import-pick-shown", reason: site)
        case .signedOut: signInAgain(read, checking: false)
        case .check: signInAgain(read, checking: true)
        default: break
        }
    }

    /// Add: what is ticked in `list` goes in; the sheet closes once all of it is in, or says why a line couldn't be.
    private func add(_ list: ShopPickList, _ read: ShopRead) {
        DeliveryAnalytics.shared.action("shop-import-add", reason: read.site.site)
        let client = parcels.shopImportClient()
        let adder = ShopRead.Adder(
            add: { [parcels] number, label, carrier, site in
                try await parcels.add(trackingNumber: number, label: label, carrier: carrier, trackingURL: nil,
                                      dpdPostcode: nil, shopSite: site)
            },
            keepOrder: { [parcels] label in try await parcels.keepOrder(label: label) },
            reading: { parcel, value in try await client?.reading(parcel, value) }
        )
        Task {
            let (_, failure) = await read.add(list, with: adder)
            if let failure {
                read.failure = localizer.errorMessage(failure)
            } else {
                Haptics.success()
                if case .read(let shown) = cover, shown === read { cover = nil }
            }
        }
    }

    /// The site's sign-in in Peek's frame after the shop signed the reader out, or asked a check (`checking`); signed in
    /// again, it is read again.
    private func signInAgain(_ read: ShopRead, checking: Bool) {
        let rules = read.rules
        let site = read.site
        let name = site.site
        cover = .signIn(ShopFrame(
            rules: rules, site: site, account: account, checking: checking,
            count: { DeliveryAnalytics.shared.action($0, reason: name) },
            open: { openURL($0) },
            connected: { [connections, account, localizer] in
                connections.connected(account, shop: rules.shop, site: name)
                DeliveryAnalytics.shared.action("shop-import-connected", reason: name)
                Haptics.success()
                readConnections()
                AccessibilityNotification.Announcement(localizer.text("shopImport.connected")).post()
                if !startRead(rules, site) { cover = nil }
            }
        ))
    }

    /// The rules of `shop` while it has a site the reader may connect.
    private func connectable(_ shop: String) -> ShopImportRules? {
        store.offer(for: account)?.shops.first { $0.shop == shop && !$0.openSites.isEmpty }
    }

    @ViewBuilder private func shopRow(_ shop: ShopImportRules) -> some View {
        if shop.paused {
            ShopImportRow(name: shop.name, detail: localizer.text("shopImport.pausedLine")) {
                Text(localizer.text("shopImport.paused")).font(.caption).foregroundStyle(Brand.secondaryText)
            }
            .accessibilityElement(children: .combine)
            .accessibilityIdentifier("shopImport.shop.\(shop.shop)")
        } else {
            Button {
                // A shop connected on this device reads its site again; another pushes its page, to connect it.
                if let site = connectedSite(shop), startRead(shop, site) { return }
                DeliveryAnalytics.shared.action("shop-import-connect", reason: shop.shop)
                connecting = shop.shop
            } label: {
                ShopImportRow(name: shop.name) {
                    if connected.contains(shop.shop) {
                        ShopImportPill(text: localizer.text("shopImport.connected"), fill: ExperimentalPalette.deliveredSurface,
                                       ink: ExperimentalPalette.delivered, symbol: "checkmark")
                    } else {
                        ShopImportPill(text: localizer.text("shopImport.connect"), fill: Brand.accent, ink: Brand.onAccent)
                    }
                }
            }
            .buttonStyle(.plain)
            .accessibilityIdentifier("shopImport.shop.\(shop.shop)")
        }
    }

    /// A shop to come: "I'd use this" until the reader taps it, then "Noted", which this device keeps.
    @ViewBuilder private func wishRow(_ shop: ShopImportWishes.Upcoming) -> some View {
        if wished.contains(shop.shop) {
            ShopImportRow(name: shop.name, dimmed: true) {
                ShopImportPill(text: localizer.text("shopImport.wished"), fill: ExperimentalPalette.deliveredSurface,
                               ink: ExperimentalPalette.delivered, symbol: "checkmark")
            }
            .accessibilityElement(children: .combine)
            .accessibilityIdentifier("shopImport.shop.\(shop.shop)")
        } else {
            Button {
                if wishes.wish(shop.shop) { DeliveryAnalytics.shared.action("shop-import-wish", reason: shop.shop) }
                wished = wishes.wished()
                Haptics.success()
                AccessibilityNotification.Announcement(localizer.text("shopImport.wished")).post()
            } label: {
                ShopImportRow(name: shop.name, dimmed: true) {
                    ShopImportPill(text: localizer.text("shopImport.wish"), fill: Brand.raised, ink: Brand.ink, outlined: true)
                }
            }
            .buttonStyle(.plain)
            .accessibilityIdentifier("shopImport.shop.\(shop.shop)")
        }
    }
}

/// What stands over the shops page: a read of a connected site, or its sign-in again.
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

/// A shop's page before the reader signs in, its name in the bar: Pip and "Import your Amazon orders" in title bold; the
/// two promises, each after its symbol (the password stays with the shop, the sign-in on this device); to open Peek from
/// time to time, as it reads the orders only while it is open here (Android asks to read them in the background too);
/// the site to sign in to, the open one of the reader's country first, as a menu where there are several; then
/// "Continue to Amazon", counted (`shop-import-sign-in`, by site), which opens the site's sign-in in Peek's frame
/// (ShopSignInView.swift).
///
/// The orders reached connect the site on this device, for the account; it counts once (`shop-import-connected`, by
/// site), the frame closes, and `onConnected` takes the page back to the shops with the site, where VoiceOver hears
/// "Connected" and the site is read. The frame closes too where the server no longer offers its site.
struct ShopConnectPage: View {
    let rules: ShopImportRules
    let account: UUID
    let connections: ShopConnections
    let onConnected: (ShopImportSite) -> Void

    @EnvironmentObject private var localizer: Localizer
    @Environment(\.openURL) private var openURL
    /// The site the reader picked from the menu, if any.
    @State private var chosen: String?
    /// The sign-in under way, while its frame shows.
    @State private var signIn: ShopFrame?
    /// The site whose sign-in reached the orders: the page goes back as its frame has closed.
    @State private var signedIn: ShopImportSite?

    var body: some View {
        let open = rules.openSites
        let site = open.first { $0.site == chosen } ?? rules.likelySite()
        ScrollView {
            VStack(alignment: .leading, spacing: 24) {
                HStack(spacing: 16) {
                    SmallPip().frame(width: 64)
                    Text(localizer.text("shopImport.amazon.title"))
                        .font(.title.bold()).foregroundStyle(Brand.ink)
                        .fixedSize(horizontal: false, vertical: true)
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .accessibilityAddTraits(.isHeader)
                }
                VStack(spacing: 0) {
                    promise("lock", localizer.text("shopImport.promisePassword"))
                    settingsDivider
                    promise(deviceSymbol, localizer.text("shopImport.promisePhone"))
                }
                ShopImportNote(text: localizer.text("shopImport.openOften"))
                if let site {
                    SettingsGroup {
                        if open.count > 1 {
                            SettingsPickerRow(title: localizer.text("shopImport.site"), shown: site.site, spoken: site.site,
                                              selection: Binding(get: { site.site }, set: { chosen = $0 })) {
                                ForEach(open, id: \.site) { Text(verbatim: $0.site).tag($0.site) }
                            }
                            .accessibilityIdentifier("shopImport.site")
                        } else {
                            SettingsRow(title: localizer.text("shopImport.site"), value: site.site)
                                .accessibilityElement(children: .combine)
                                .accessibilityIdentifier("shopImport.site")
                        }
                    }
                }
                Button {
                    if let site { startSignIn(site) }
                } label: {
                    FirstParcelPrimaryLabel(title: localizer.text("shopImport.continue"), symbol: nil)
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
        .sheet(item: $signIn, onDismiss: {
            if let signedIn { onConnected(signedIn) }
        }) { frame in
            ShopSignInSheet(frame: frame) { signIn = nil }
        }
        .onChange(of: open.map(\.site)) { _, sites in
            if let frame = signIn, !sites.contains(frame.site.site) { signIn = nil }
        }
    }

    /// Continue: the site's sign-in in Peek's frame.
    private func startSignIn(_ site: ShopImportSite) {
        let name = site.site
        DeliveryAnalytics.shared.action("shop-import-sign-in", reason: name)
        signedIn = nil
        signIn = ShopFrame(
            rules: rules, site: site, account: account,
            count: { DeliveryAnalytics.shared.action($0, reason: name) },
            open: { openURL($0) },
            connected: { [connections, account, localizer] in
                connections.connected(account, shop: rules.shop, site: name)
                DeliveryAnalytics.shared.action("shop-import-connected", reason: name)
                Haptics.success()
                signedIn = site
                signIn = nil
                let said = localizer.text("shopImport.connected")
                Task {
                    // After the page has gone back, which VoiceOver would talk over.
                    try? await Task.sleep(for: .milliseconds(700))
                    AccessibilityNotification.Announcement(said).post()
                }
            }
        )
    }

    /// The device the sign-in stays on, as the promise names it.
    private var deviceSymbol: String {
        switch DeliveryAnalytics.Platform.current {
        case .iphone: "iphone"
        case .ipad: "ipad"
        case .mac: "laptopcomputer"
        }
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

/// When Peek reads a shop's orders: the clock in ochre, then the words in subheadline, their `**marked**` part bold, on
/// the yellow surface.
private struct ShopImportNote: View {
    let text: String

    var body: some View {
        HStack(spacing: 12) {
            Image(systemName: "clock").font(.system(size: 17, weight: .medium)).foregroundStyle(ExperimentalPalette.ochre)
                .accessibilityHidden(true)
            StepText(text: text)
        }
        .padding(.horizontal, 16).padding(.vertical, 14)
        .background(Brand.yellowSoft, in: RoundedRectangle(cornerRadius: 16, style: .continuous))
        .accessibilityElement(children: .combine)
    }
}

/// A shop's row: its initial on a tile, its name in subheadline (both at half where `dimmed`), the detail under it in
/// caption secondary, and what ends it; 15 in and 54 tall at least.
private struct ShopImportRow<Trailing: View>: View {
    let name: String
    var detail: String? = nil
    var dimmed = false
    @ViewBuilder let trailing: Trailing

    var body: some View {
        HStack(spacing: 12) {
            HStack(spacing: 12) {
                Text(verbatim: name.prefix(1).lowercased())
                    .font(.headline.weight(.semibold)).foregroundStyle(Brand.ink)
                    .frame(width: 36, height: 36)
                    .background(Brand.sheet, in: RoundedRectangle(cornerRadius: 9, style: .continuous))
                    .overlay(RoundedRectangle(cornerRadius: 9, style: .continuous).stroke(Brand.sheetLine(0.5), lineWidth: 0.5))
                    .accessibilityHidden(true)
                VStack(alignment: .leading, spacing: 2) {
                    Text(verbatim: name).font(.subheadline).foregroundStyle(Brand.ink)
                    if let detail {
                        Text(detail).font(.caption).foregroundStyle(Brand.secondaryText)
                            .fixedSize(horizontal: false, vertical: true)
                    }
                }
                .frame(maxWidth: .infinity, alignment: .leading)
            }
            .opacity(dimmed ? 0.5 : 1)
            trailing
        }
        .padding(15)
        .frame(minHeight: 54)
        .contentShape(Rectangle())
    }
}

/// A capsule of words in footnote semibold, after `symbol` where there is one: `ink` on `fill`, with a hairline where
/// `outlined`.
private struct ShopImportPill: View {
    let text: String
    let fill: Color
    let ink: Color
    var symbol: String? = nil
    var outlined = false

    var body: some View {
        HStack(spacing: 5) {
            if let symbol {
                Image(systemName: symbol).font(.system(size: 12, weight: .semibold)).accessibilityHidden(true)
            }
            Text(text).font(.footnote.weight(.semibold)).lineLimit(1)
        }
        .foregroundStyle(ink)
        .padding(.horizontal, 14).padding(.vertical, 7)
        .background(fill, in: Capsule())
        .overlay { if outlined { Capsule().stroke(Brand.sheetLine(0.6), lineWidth: 1) } }
        .fixedSize()
    }
}
