import SwiftUI
import WebKit

// The read of a shop's site in Settings › Import from shops, in a sheet: "Reading your Amazon orders…", the shop named,
// while the shop's pages load out of sight, then the list to pick from, or that there was nothing to add, or that a
// page didn't load. ShopRead.swift holds what it does; Android's is ui/settings/ShopReadCover.kt.

/// A read in a sheet: its grabber over Peek's bar (‹ in a glass circle at its leading end, the shop's name in its
/// middle), then where the read stands. `onAdd` adds what the reader ticked; `onAgain` reads again; `close` from ‹, Not
/// now, Done, Cancel and the sheet pulled down, which waits while lines are being added.
struct ShopReadSheet: View {
    @ObservedObject var read: ShopRead
    let onAdd: (ShopPickList) -> Void
    let onAgain: () -> Void
    let close: () -> Void

    @EnvironmentObject private var localizer: Localizer

    var body: some View {
        VStack(spacing: 0) {
            bar
            content.frame(maxWidth: .infinity, maxHeight: .infinity)
        }
        .background(Brand.sheet)
        .presentationDragIndicator(.visible)
        .interactiveDismissDisabled(read.adding)
        .accessibilityIdentifier("shopRead")
    }

    /// ‹ and the shop's name; 60 tall, 12 in, under the grabber.
    private var bar: some View {
        ZStack {
            HStack {
                Button(action: close) {
                    Image(systemName: "chevron.left").font(.system(size: 17, weight: .semibold))
                        .frame(width: 44, height: 44)
                        .glassSurface(in: Circle())
                }
                .drawnButton()
                .foregroundStyle(read.adding ? Brand.secondaryText : Brand.ink)
                .disabled(read.adding)
                .accessibilityLabel(localizer.text("common.close"))
                .accessibilityIdentifier("shopRead.close")
                Spacer(minLength: 0)
            }
            Text(verbatim: read.rules.name).font(.headline).foregroundStyle(Brand.ink)
                .lineLimit(1)
                .padding(.horizontal, 60)
                .accessibilityAddTraits(.isHeader)
        }
        .padding(.horizontal, 12)
        .padding(.top, 14)
        .frame(minHeight: 60)
    }

    @ViewBuilder private var content: some View {
        switch read.state {
        case .reading:
            ShopReadingView(read: read, cancel: close)
        case .picking(let list):
            ShopPickListView(read: read, list: list, onAdd: { onAdd(list) }, close: close)
        case .nothing:
            ShopReadMessage(title: localizer.text("shopImport.nothing.title"), line: localizer.text("shopImport.nothing.line"),
                            pip: true) {
                Button(action: close) {
                    FirstParcelPrimaryLabel(title: localizer.text("shopImport.done"), symbol: nil)
                }
                .buttonStyle(TactileButtonStyle())
                .accessibilityIdentifier("shopRead.done")
            }
            .accessibilityIdentifier("shopRead.nothing")
        case .failed:
            ShopReadMessage(title: localizer.text("shopImport.loadFailed", ["shop": read.rules.name]), line: nil, pip: false) {
                Button(action: onAgain) {
                    FirstParcelPrimaryLabel(title: localizer.text("app.tryAgain"), symbol: nil)
                }
                .buttonStyle(TactileButtonStyle())
                .accessibilityIdentifier("shopRead.again")
                ShopReadWords(text: localizer.text("shopImport.done"), action: close)
                    .accessibilityIdentifier("shopRead.done")
            }
            .accessibilityIdentifier("shopRead.failed")
        case .signedOut, .check:
            // The sign-in frame takes over from a sign-in or a check: nothing to show meanwhile.
            Color.clear
        }
    }
}

/// The read under way: the shop's page, full size and out of sight under the sheet's ground, as the read loads it; over
/// it a card with Pip, "Reading your Amazon orders…" (the shop named) and a line of how far it is, three cards waiting
/// for orders, and Cancel.
private struct ShopReadingView: View {
    @ObservedObject var read: ShopRead
    let cancel: () -> Void

    @EnvironmentObject private var localizer: Localizer

    var body: some View {
        ZStack(alignment: .top) {
            ShopReadPageView(read: read).accessibilityHidden(true)
            Brand.sheet
            ScrollView {
                VStack(spacing: 16) {
                    VStack(alignment: .leading, spacing: 18) {
                        HStack(spacing: 18) {
                            SmallPip().frame(width: 44).accessibilityHidden(true)
                            Text(localizer.text("shopImport.reading", ["shop": read.rules.name]))
                                .font(.title3.bold()).foregroundStyle(Brand.ink)
                                .fixedSize(horizontal: false, vertical: true)
                                .frame(maxWidth: .infinity, alignment: .leading)
                        }
                        GeometryReader { space in
                            ZStack(alignment: .leading) {
                                Capsule().fill(Brand.sheetLine(0.12))
                                Capsule().fill(Brand.ink)
                                    .frame(width: space.size.width * min(max(read.progress, 0.04), 1))
                            }
                        }
                        .frame(height: 4)
                        .accessibilityHidden(true)
                        .accessibilityIdentifier("shopRead.progress")
                    }
                    .padding(.horizontal, 18).padding(.vertical, 24)
                    .background(Brand.raised, in: RoundedRectangle(cornerRadius: 24, style: .continuous))
                    .accessibilityElement(children: .combine)
                    ForEach(0..<3, id: \.self) { _ in waitingCard }
                    ShopReadWords(text: localizer.text("common.cancel"), action: cancel)
                        .accessibilityIdentifier("shopRead.cancel")
                }
                .padding(.horizontal, 24).padding(.top, 8).padding(.bottom, 24)
                .frame(maxWidth: 520)
                .frame(maxWidth: .infinity)
            }
            .scrollBounceBehavior(.basedOnSize)
        }
        .accessibilityIdentifier("shopRead.reading")
        .onAppear {
            AccessibilityNotification.Announcement(localizer.text("shopImport.reading", ["shop": read.rules.name])).post()
        }
    }

    /// A card where an order will be: three faint lines.
    private var waitingCard: some View {
        VStack(alignment: .leading, spacing: 12) {
            Capsule().fill(Brand.sheetLine(0.08)).frame(width: 92, height: 10)
            Capsule().fill(Brand.sheetLine(0.08)).frame(width: 202, height: 12)
            Capsule().fill(Brand.sheetLine(0.08)).frame(width: 264, height: 10)
        }
        .padding(.horizontal, 16).padding(.vertical, 22)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(Brand.raised.opacity(0.5), in: RoundedRectangle(cornerRadius: 24, style: .continuous))
        .accessibilityHidden(true)
    }
}

/// The pick list: "Pick what to follow" with Select all, the orders with something still to come, then those delivered,
/// newest first, each a card with its day, its first item and how many more, and a line for each package with its
/// tick; under it why a line couldn't be added, if one couldn't, then Not now and Add n parcels.
private struct ShopPickListView: View {
    @ObservedObject var read: ShopRead
    let list: ShopPickList
    let onAdd: () -> Void
    let close: () -> Void

    @EnvironmentObject private var localizer: Localizer

    var body: some View {
        let count = read.picked(list).count
        VStack(spacing: 0) {
            ScrollView {
                VStack(alignment: .leading, spacing: 14) {
                    HStack(alignment: .firstTextBaseline, spacing: 12) {
                        Text(localizer.text("shopImport.pick.title"))
                            .font(.title2.bold()).foregroundStyle(Brand.ink)
                            .fixedSize(horizontal: false, vertical: true)
                            .frame(maxWidth: .infinity, alignment: .leading)
                            .accessibilityAddTraits(.isHeader)
                        Button { read.tickAll(list) } label: {
                            Text(localizer.text("shopImport.pick.all"))
                                .font(.subheadline).foregroundStyle(Brand.ink)
                                .underline(color: Brand.sheetLine(0.6))
                                .frame(minHeight: 44)
                                .contentShape(Rectangle())
                        }
                        .buttonStyle(.plain)
                        .disabled(read.adding)
                        .accessibilityIdentifier("shopRead.all")
                    }
                    .padding(.bottom, 4)
                    if !list.onTheWay.isEmpty { section(localizer.text("shopImport.pick.onTheWay"), list.onTheWay) }
                    if !list.delivered.isEmpty { section(localizer.text("shopImport.pick.delivered"), list.delivered) }
                }
                .padding(.horizontal, 24).padding(.vertical, 8)
                .frame(maxWidth: 520)
                .frame(maxWidth: .infinity)
            }
            VStack(spacing: 10) {
                if let failure = read.failure {
                    Text(failure)
                        .font(.footnote).foregroundStyle(Brand.warning)
                        .multilineTextAlignment(.center)
                        .fixedSize(horizontal: false, vertical: true)
                        .accessibilityIdentifier("shopRead.error")
                }
                HStack(spacing: 16) {
                    ShopReadWords(text: localizer.text("shopImport.notNow"), action: close)
                        .disabled(read.adding)
                        .accessibilityIdentifier("shopRead.notNow")
                    Button(action: onAdd) {
                        ZStack {
                            FirstParcelPrimaryLabel(title: localizer.text("shopImport.pick.add.many", ["count": count]), symbol: nil)
                                .opacity(read.adding ? 0 : 1)
                            if read.adding { ProgressView().tint(Brand.onAccent) }
                        }
                        .background(Brand.accent, in: RoundedRectangle(cornerRadius: 16, style: .continuous))
                    }
                    .buttonStyle(TactileButtonStyle())
                    .disabled(count == 0 || read.adding)
                    .opacity(count == 0 ? 0.5 : 1)
                    .accessibilityIdentifier("shopRead.add")
                }
            }
            .padding(.horizontal, 24).padding(.top, 12).padding(.bottom, 12)
            .frame(maxWidth: 520)
            .background(Brand.sheet)
            .overlay(alignment: .top) { Brand.sheetLine(0.12).frame(height: 0.5) }
        }
        .accessibilityIdentifier("shopRead.pick")
        .onChange(of: read.failure) { _, failure in
            if let failure { AccessibilityNotification.Announcement(failure).post() }
        }
    }

    @ViewBuilder private func section(_ title: String, _ orders: [ShopPickOrder]) -> some View {
        Text(title.uppercased(with: localizer.language.locale))
            .font(.caption.weight(.semibold)).tracking(1.5).foregroundStyle(Brand.secondaryText)
            .padding(.top, 8).padding(.leading, 2)
            .accessibilityAddTraits(.isHeader)
        ForEach(orders) { ShopPickOrderCard(read: read, order: $0) }
    }
}

/// An order: the day it was ordered, its first item and how many more, then a line for each of its packages.
private struct ShopPickOrderCard: View {
    @ObservedObject var read: ShopRead
    let order: ShopPickOrder

    @EnvironmentObject private var localizer: Localizer

    var body: some View {
        let shape = RoundedRectangle(cornerRadius: 20, style: .continuous)
        VStack(alignment: .leading, spacing: 12) {
            VStack(alignment: .leading, spacing: 4) {
                if let placed = order.placed {
                    Text(localizer.text("shopImport.pick.ordered", ["date": localizer.shortDate(placed)])
                        .uppercased(with: localizer.language.locale))
                        .font(.caption.weight(.medium)).tracking(1.2).foregroundStyle(Brand.secondaryText)
                }
                if let first = order.items.first {
                    let more = order.items.count - 1
                    Text(more > 0 ? localizer.text("shopImport.pick.more", ["item": first, "n": more]) : first)
                        .font(.headline).foregroundStyle(Brand.ink)
                        .lineLimit(2)
                        .fixedSize(horizontal: false, vertical: true)
                }
            }
            .accessibilityElement(children: .combine)
            .accessibilityAddTraits(.isHeader)
            ForEach(order.picks) { ShopPickLine(read: read, pick: $0, order: order) }
        }
        .padding(.horizontal, 18).padding(.vertical, 16)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(Brand.raised, in: shape)
        .overlay(shape.stroke(Brand.sheetLine(0.25), lineWidth: 0.5))
        .accessibilityIdentifier("shopRead.order.\(order.order ?? "")")
    }
}

/// A package's line: its tick (filled where ticked, a ring where not, dashed where it can't be), what carries it
/// ("Package 1 of 2 · DHL", "Amazon delivers" where the shop delivers it itself, or not shipped yet), the shop's words
/// for where it is, and what is in it where its order has several packages. VoiceOver reads it as one switch where it
/// can be ticked.
private struct ShopPickLine: View {
    @ObservedObject var read: ShopRead
    let pick: ShopPick
    let order: ShopPickOrder

    @EnvironmentObject private var localizer: Localizer

    var body: some View {
        let added = read.done.contains(pick.key)
        let pickable = pick.pickable && !added
        if pickable {
            Toggle(isOn: Binding(get: { read.ticked(pick) }, set: { read.tick(pick, $0) })) { words(inPeek: false) }
                .toggleStyle(ShopPickToggleStyle())
                .disabled(read.adding)
                .accessibilityIdentifier("shopRead.pick.\(pick.key)")
        } else {
            HStack(spacing: 14) {
                ShopPickTick(ticked: false, pickable: false)
                words(inPeek: pick.kind == .inPeek || added)
            }
            .opacity(0.55)
            .accessibilityElement(children: .combine)
            .accessibilityIdentifier("shopRead.pick.\(pick.key)")
        }
    }

    private func words(inPeek: Bool) -> some View {
        VStack(alignment: .leading, spacing: 2) {
            HStack(spacing: 8) {
                if !title.isEmpty {
                    Text(verbatim: title).font(.subheadline.weight(.semibold)).foregroundStyle(Brand.ink)
                        .fixedSize(horizontal: false, vertical: true)
                }
                if inPeek {
                    HStack(spacing: 4) {
                        Image(systemName: "checkmark").font(.caption2.weight(.bold)).accessibilityHidden(true)
                        Text(localizer.text("shopImport.pick.inPeek")).font(.caption).lineLimit(1)
                    }
                    .foregroundStyle(Brand.secondaryText)
                    .padding(.horizontal, 9).padding(.vertical, 3)
                    .background(Brand.sheetLine(0.1), in: Capsule())
                    .fixedSize()
                }
            }
            if let line {
                Text(verbatim: line).font(.subheadline).foregroundStyle(lineColor)
                    .fixedSize(horizontal: false, vertical: true)
            }
            if order.picks.count > 1 && !pick.items.isEmpty {
                Text(verbatim: pick.items.joined(separator: ", ")).font(.footnote).foregroundStyle(Brand.secondaryText)
                    .lineLimit(2)
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }

    private var title: String {
        let carrier: String? = switch pick.kind {
        case .notShipped: localizer.text("shopImport.pick.notShipped")
        case .nothing: localizer.text("shopImport.pick.nothing")
        default: pick.byShop ? localizer.text("shopImport.pick.shopDelivers", ["shop": read.rules.name]) : pick.carrier
        }
        let package = pick.of > 1 ? localizer.text("shopImport.pick.package", ["i": pick.index, "n": pick.of]) : nil
        return [package, carrier].compactMap { $0 }.joined(separator: " · ")
    }

    private var line: String? {
        switch pick.kind {
        case .notShipped: localizer.text("shopImport.pick.notShippedLine")
        case .nothing: nil
        default: pick.status
        }
    }

    private var lineColor: Color {
        if pick.kind == .notShipped || pick.stage == .delivered { return Brand.secondaryText }
        return pick.stage == .outForDelivery ? ExperimentalPalette.delivered : ExperimentalPalette.transit
    }
}

/// A line that can be ticked: its tick, then its words; 44 tall at least, the whole line pressable. VoiceOver reads it
/// as a switch.
private struct ShopPickToggleStyle: ToggleStyle {
    func makeBody(configuration: Configuration) -> some View {
        Button { configuration.isOn.toggle() } label: {
            HStack(spacing: 14) {
                ShopPickTick(ticked: configuration.isOn, pickable: true)
                configuration.label
            }
            .frame(minHeight: 44)
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityRepresentation { Toggle(isOn: configuration.$isOn) { configuration.label }.toggleStyle(.switch) }
    }
}

/// A tick of 28: filled in the ink with a check where ticked, a ring where not, a faint dashed ring where it can't be.
private struct ShopPickTick: View {
    let ticked: Bool
    let pickable: Bool

    var body: some View {
        ZStack {
            if ticked {
                Circle().fill(Brand.ink)
                Image(systemName: "checkmark").font(.system(size: 13, weight: .bold)).foregroundStyle(Brand.raised)
            } else if pickable {
                Circle().strokeBorder(Brand.secondaryText, lineWidth: 1.5)
            } else {
                Circle().strokeBorder(Brand.sheetLine(0.3), style: StrokeStyle(lineWidth: 1.5, dash: [3, 3]))
            }
        }
        .frame(width: 28, height: 28)
        .accessibilityHidden(true)
    }
}

/// A message in the middle of the sheet, after Pip where `pip`: its title, its line under it, then its actions.
private struct ShopReadMessage<Actions: View>: View {
    let title: String
    let line: String?
    let pip: Bool
    @ViewBuilder let actions: Actions

    var body: some View {
        ScrollView {
            VStack(spacing: 14) {
                if pip { SmallPip().frame(width: 72).accessibilityHidden(true).padding(.bottom, 10) }
                Text(title).font(.title2.bold()).foregroundStyle(Brand.ink)
                    .multilineTextAlignment(.center)
                    .fixedSize(horizontal: false, vertical: true)
                if let line {
                    Text(line).font(.body).foregroundStyle(Brand.secondaryText)
                        .multilineTextAlignment(.center)
                        .fixedSize(horizontal: false, vertical: true)
                }
                VStack(spacing: 8) { actions }.padding(.top, 18)
            }
            .padding(.horizontal, 32).padding(.top, 72).padding(.bottom, 32)
            .frame(maxWidth: 420)
            .frame(maxWidth: .infinity)
        }
        .scrollBounceBehavior(.basedOnSize)
        .onAppear { AccessibilityNotification.Announcement(title).post() }
    }
}

/// Words that act as a button, in the ink: Not now, Done, Cancel.
private struct ShopReadWords: View {
    let text: String
    let action: () -> Void

    @Environment(\.isEnabled) private var enabled

    var body: some View {
        Button(action: action) {
            Text(text).font(.body.weight(.semibold)).foregroundStyle(enabled ? Brand.ink : Brand.secondaryText)
                .padding(.horizontal, 8)
                .frame(minHeight: 44)
                .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
    }
}

#if os(macOS)
private typealias ShopReadPageRepresentable = NSViewRepresentable
#else
private typealias ShopReadPageRepresentable = UIViewRepresentable
#endif

/// The read's page, made in a web view of the site's own data store and given to the read, which loads it; it stops as
/// it leaves.
struct ShopReadPageView: ShopReadPageRepresentable {
    let read: ShopRead

    #if os(macOS)
    func makeNSView(context: Context) -> WKWebView { make() }
    func updateNSView(_ web: WKWebView, context: Context) {}
    static func dismantleNSView(_ web: WKWebView, coordinator: ()) { web.stopLoading() }
    #else
    func makeUIView(context: Context) -> WKWebView { make() }
    func updateUIView(_ web: WKWebView, context: Context) {}
    static func dismantleUIView(_ web: WKWebView, coordinator: ()) { web.stopLoading() }
    #endif

    private func make() -> WKWebView {
        let page = WebKitShopPage(owner: read)
        read.page = page
        return page.web
    }
}

/// Import from shops' reads on opening, for the account signed in (`ShopFinds`), over the app's tabs: each time Peek
/// comes to the front, its sites due are read in a page under them, full size and out of VoiceOver's and touch's reach;
/// and a find's pick list, in a sheet, once the reader taps Review on the parcel list's line. The pick list counts as it
/// shows (`shop-import-pick-shown`, by site), and Add as in Settings (`shop-import-add`); the list added goes on to the
/// next find's.
struct ShopOpeningReads: ViewModifier {
    @ObservedObject private var finds = ShopFinds.shared
    @EnvironmentObject private var session: SessionStore
    @EnvironmentObject private var parcels: ParcelStore
    @EnvironmentObject private var localizer: Localizer
    @Environment(\.scenePhase) private var scenePhase

    func body(content: Content) -> some View {
        let account = ShopImportStore.account(session.user?.id)
        let reading = scenePhase == .active && !parcels.isDemo
        content
            .background {
                ZStack {
                    if let read = finds.going { ShopReadPageView(read: read).id(read.id) }
                    Brand.background
                }
                .accessibilityHidden(true)
                .allowsHitTesting(false)
            }
            .task(id: "\(account?.uuidString ?? "-") \(reading)") {
                finds.forAccount(account)
                guard let account, reading else { return }
                await finds.readDue(account, parcels: parcels)
            }
            .sheet(item: Binding(get: { finds.reviewing }, set: { if $0 == nil { finds.close() } })) { read in
                ShopReadSheet(read: read, onAdd: { add($0, read) }, onAgain: { finds.close() }, close: { finds.close() })
                    .task {
                        DeliveryAnalytics.shared.action("shop-import-pick-shown", reason: read.site.site)
                        finds.shown(read)
                    }
            }
    }

    /// Add: what is ticked in `list` goes in; once all of it is, the next find's pick list, else the sheet says why a
    /// line couldn't be.
    private func add(_ list: ShopPickList, _ read: ShopRead) {
        DeliveryAnalytics.shared.action("shop-import-add", reason: read.site.site)
        let adder = ShopRead.adder(parcels, client: parcels.shopImportClient())
        Task {
            let (_, failure) = await read.add(list, with: adder)
            if let failure {
                read.failure = localizer.errorMessage(failure)
            } else {
                Haptics.success()
                finds.review()
            }
        }
    }
}

/// What Import from shops' reads on opening found, at the top of the parcel list under the server's notice: on Peek's
/// soft yellow with corners of 14, as the notice, the box in semibold subheadline 10 from "2 new Amazon packages" in
/// subheadline in the ink, and Review in footnote medium on a paper capsule 34 tall at its end. The whole line is one
/// button, which opens their pick list.
struct ShopFoundLine: View {
    let text: String
    let review: String
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            HStack(spacing: 10) {
                Image(systemName: "shippingbox").font(.subheadline.weight(.semibold)).accessibilityHidden(true)
                Text(verbatim: text).font(.subheadline)
                    .fixedSize(horizontal: false, vertical: true)
                    .frame(maxWidth: .infinity, alignment: .leading)
                Text(verbatim: review).font(.footnote.weight(.medium)).lineLimit(1)
                    .padding(.horizontal, 12)
                    .frame(minHeight: 34)
                    .background(Brand.paper, in: Capsule())
            }
            .foregroundStyle(Brand.ink)
            .padding(.leading, 16).padding(.trailing, 10).padding(.vertical, 10)
            .background(Brand.yellowSoft, in: RoundedRectangle(cornerRadius: 14, style: .continuous))
            .contentShape(RoundedRectangle(cornerRadius: 14, style: .continuous))
        }
        .buttonStyle(TactileButtonStyle())
        .accessibilityIdentifier("deliveries.shopFound")
    }
}
