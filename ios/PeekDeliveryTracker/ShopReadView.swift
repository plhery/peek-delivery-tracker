import SwiftUI
import WebKit

// The read of a shop's site in Settings › Import from shops, in a sheet: "Reading your Amazon orders…", the shop named,
// while the shop's pages load out of sight, then the list of what it found, as the parcel list's cards (those in Peek,
// added by the read or before, as they stand there), or that there was nothing to add, or that a page didn't load.
// ShopRead.swift holds what it does; Android's is ui/settings/ShopReadCover.kt.

/// A read in a sheet: its grabber over Peek's bar (‹ in a glass circle at its leading end, the shop's name in its
/// middle), then where the read stands, over the read's page, full size and out of sight under the sheet's ground for
/// as long as the sheet shows (a list shown again from the site's last read has none). `onAdd` adds what the reader
/// ticked; `onAgain` reads again, from Try again or a kept list's Read again; `onDone` from the list's Done; `close`
/// from ‹, Not now, the other Dones, Cancel and the sheet pulled down, which waits while lines are being added. Where
/// the shop's signed rules ask for pages, the failed screen offers to send the page the read ended on, and the pick
/// list the orders page ("Something missing?"), each counted as it shows (`shop-import-send-shown`, by site); either
/// opens the page masked in a sheet over this one (`shop-import-send-preview`).
struct ShopReadSheet: View {
    @ObservedObject var read: ShopRead
    let onAdd: (ShopPickList) -> Void
    let onAgain: () -> Void
    let onDone: () -> Void
    let close: () -> Void

    @EnvironmentObject private var localizer: Localizer
    @EnvironmentObject private var parcels: ParcelStore
    /// A page being sent, in its sheet.
    @State private var sending: ShopPageSend?

    var body: some View {
        VStack(spacing: 0) {
            bar
            content.frame(maxWidth: .infinity, maxHeight: .infinity)
        }
        .background(Brand.sheet)
        .background {
            // A list shown again from the site's last read has no page.
            if !read.fromKept {
                ShopReadPageView(read: read).id(read.id)
                    .shopReadPageSize()
                    .accessibilityHidden(true)
                    .allowsHitTesting(false)
            }
        }
        .presentationDragIndicator(.visible)
        .interactiveDismissDisabled(read.adding)
        .accessibilityIdentifier("shopRead")
        .sheet(item: $sending) { send in
            ShopPageSendSheet(send: send, deliver: parcels.shopImportClient()?.sample) { sending = nil }
        }
    }

    /// Opens the page to send for `why`, masked, in its sheet.
    private func send(_ why: ShopPageSampleRequestWhy) {
        guard !read.sampling else { return }
        DeliveryAnalytics.shared.action("shop-import-send-preview", reason: read.site.site)
        sending = ShopPageSend(read: read, why: why)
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
        .padding(.horizontal, 16)
        .padding(.top, 14)
        .frame(minHeight: 60)
    }

    @ViewBuilder private var content: some View {
        switch read.state {
        case .reading, .picking, .allInPeek:
            // One view from the read to its list, which fills in as it reads and stays as it ends.
            ShopReadListView(read: read, onAdd: onAdd, onMissing: { send(.missing) }, onAgain: onAgain, onDone: onDone,
                             close: close)
        case .nothing:
            ShopReadMessage(title: localizer.text("shopImport.nothing.connected", ["shop": read.rules.name]),
                            line: localizer.text("shopImport.nothing.connectedLine"), badge: .check) {
                Button(action: close) {
                    FirstParcelPrimaryLabel(title: localizer.text("shopImport.done"), symbol: nil)
                }
                .buttonStyle(TactileButtonStyle())
                .accessibilityIdentifier("shopRead.done")
            }
            .accessibilityIdentifier("shopRead.nothing")
        case .failed:
            ShopReadMessage(title: localizer.text("shopImport.failed.title", ["shop": read.rules.name]),
                            line: localizer.text("shopImport.failed.line"), badge: .pip) {
                Button(action: onAgain) {
                    FirstParcelPrimaryLabel(title: localizer.text("app.tryAgain"), symbol: nil)
                }
                .buttonStyle(TactileButtonStyle())
                .accessibilityIdentifier("shopRead.again")
                ShopReadWords(text: localizer.text("shopImport.done"), action: close)
                    .accessibilityIdentifier("shopRead.done")
                if let why = read.failedOffer {
                    ShopSendOffer(text: localizer.text("shopImport.send.offer"), site: read.site.site, quiet: true) { send(why) }
                        .disabled(read.sampling)
                        .accessibilityIdentifier("shopRead.send")
                }
            }
            .accessibilityIdentifier("shopRead.failed")
        case .signedOut, .check:
            // The sign-in frame takes over from a sign-in or a check: nothing to show meanwhile.
            Color.clear
        }
    }
}

/// A read and the list it ends with, in one view, so that the list read so far stays as the read ends.
///
/// While it reads, its page loading under the sheet's ground: Pip and "Reading your Amazon orders…" (the shop named), a
/// line of how far it is, how many parcels it found so far ("3 parcels found", once it found one), the lines read so far
/// (`ShopRead.partial`: those the orders pages give, each updated as its Track page is read), each sliding in as it
/// comes, a card waiting for the next (three before the first), and Cancel.
///
/// Once it ends: "3 Amazon parcels added" where the read added lines by itself, else "All in Peek already" and why, or
/// "Pick what to follow"; Select all while a line shown can still be added; the packages on their way, in Peek or not,
/// then the orders not shipped yet, each a card as the parcel list draws it; the delivered ones not in Peek folded into
/// one row ("12 delivered orders · not added") that shows them, unticked, for Add
/// (`shop-import-delivered-open`, by site); and "Something missing? Send the page to Peek" where the shop takes pages
/// (`onMissing`). Under it why a line couldn't be added, if one couldn't, then Done (`onDone`) while nothing is ticked,
/// else Not now and Add n parcels, which shows how far it is while it adds several. Where a line shown can be ticked,
/// each card has its tick beside it: the whole row ticks one that can be, one in Peek, added now or before, has a soft
/// check. A list shown again from the site's last read (`ShopRead.fromKept`) says when that was, with Read again
/// (`onAgain`), counted as Read now (`shop-import-read-now`, by site).
private struct ShopReadListView: View {
    @ObservedObject var read: ShopRead
    let onAdd: (ShopPickList) -> Void
    let onMissing: () -> Void
    let onAgain: () -> Void
    let onDone: () -> Void
    let close: () -> Void

    @EnvironmentObject private var localizer: Localizer
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.dynamicTypeSize) private var dynamicTypeSize
    /// The delivered lines not in Peek show.
    @State private var deliveredOpen = false

    var body: some View {
        let reading = read.state == .reading
        let list = read.list ?? read.partial
        let sections = list.map { ShopReading.sections($0, added: read.became) } ?? ShopPickSections()
        let shown = sections.shown(delivered: !reading && deliveredOpen)
        let ticks = read.list != nil && shown.contains { $0.pick.pickable && !read.done.contains($0.pick.key) }
        VStack(spacing: 0) {
            ScrollView {
                VStack(alignment: .leading, spacing: 10) {
                    if reading {
                        readingHeader(found: sections.found)
                    } else {
                        header(shown, ticks: ticks)
                    }
                    if !sections.onTheWay.isEmpty {
                        section(localizer.text("shopImport.pick.onTheWay"), sections.onTheWay, ticks: ticks)
                    }
                    if !sections.notShipped.isEmpty {
                        section(localizer.text("shopImport.pick.notShipped"), sections.notShipped, ticks: ticks)
                    }
                    if reading {
                        ForEach(0..<(sections.found == 0 ? 3 : 1), id: \.self) { _ in waitingCard }
                        ShopReadWords(text: localizer.text("common.cancel"), action: close)
                            .frame(maxWidth: .infinity)
                            .accessibilityIdentifier("shopRead.cancel")
                    } else {
                        if !sections.delivered.isEmpty { deliveredRow(sections.delivered.count) }
                        if deliveredOpen {
                            ForEach(sections.delivered) { line in
                                ShopPickRow(read: read, pick: line.pick, order: line.order, ticks: ticks)
                                    .transition(.opacity)
                            }
                        }
                        if read.missingOffer {
                            ShopSendOffer(text: localizer.text("shopImport.send.missing"), site: read.site.site, quiet: true,
                                          action: onMissing)
                                .disabled(read.sampling || read.adding)
                                .frame(maxWidth: .infinity)
                                .padding(.top, 6)
                                .accessibilityIdentifier("shopRead.missing")
                        }
                    }
                }
                .padding(.horizontal, 24).padding(.top, 12).padding(.bottom, 8)
                .frame(maxWidth: 520)
                .frame(maxWidth: .infinity)
                .animation(reduceMotion ? nil : .snappy(duration: 0.32), value: shown.map(\.id))
                .animation(reduceMotion ? nil : .snappy(duration: 0.32), value: reading)
            }
            .scrollBounceBehavior(.basedOnSize)
            if let list = read.list { bottom(list) }
        }
        .accessibilityIdentifier(reading ? "shopRead.reading" : allInPeek ? "shopRead.allInPeek" : "shopRead.pick")
        .onAppear {
            guard reading else { return }
            AccessibilityNotification.Announcement(localizer.text("shopImport.reading", ["shop": read.rules.name])).post()
        }
        .onChange(of: read.failure) { _, failure in
            if let failure { AccessibilityNotification.Announcement(failure).post() }
        }
    }

    /// Pip and "Reading your Amazon orders…", how far the read is, and how many parcels it found so far.
    private func readingHeader(found: Int) -> some View {
        VStack(alignment: .leading, spacing: 14) {
            HStack(spacing: 16) {
                SmallPip().frame(width: 44).accessibilityHidden(true)
                Text(localizer.text("shopImport.reading", ["shop": read.rules.name]))
                    .font(.title3.bold()).foregroundStyle(Brand.ink)
                    .fixedSize(horizontal: false, vertical: true)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .accessibilityAddTraits(.isHeader)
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
            if found > 0 {
                Text(localizer.text("shopImport.reading.found.many", ["count": found]))
                    .font(.subheadline).foregroundStyle(Brand.secondaryText)
                    .contentTransition(.numericText())
                    .accessibilityIdentifier("shopRead.found")
            }
        }
        .padding(.top, 8).padding(.bottom, 6)
    }

    /// The title, Select all where a line shown can still be added, under it at the accessibility sizes, and the line
    /// under the title.
    @ViewBuilder private func header(_ shown: [ShopPickSections.Line], ticks: Bool) -> some View {
        let layout = dynamicTypeSize.isAccessibilitySize
            ? AnyLayout(VStackLayout(alignment: .leading, spacing: 4))
            : AnyLayout(HStackLayout(alignment: .firstTextBaseline, spacing: 12))
        layout {
            Text(title)
                .font(.title2.bold()).foregroundStyle(Brand.ink)
                .fixedSize(horizontal: false, vertical: true)
                // At the very largest size a long verb is wider than most phones, and breaks.
                .dynamicTypeSize(...DynamicTypeSize.accessibility4)
                .frame(maxWidth: .infinity, alignment: .leading)
                .accessibilityAddTraits(.isHeader)
            if ticks {
                Button { read.tickAll(shown.map(\.pick)) } label: {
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
        }
        .padding(.top, 8)
        if read.fromKept {
            keptLine
        } else if let line {
            Text(line)
                .font(.subheadline).foregroundStyle(Brand.secondaryText)
                .fixedSize(horizontal: false, vertical: true)
        }
    }

    /// "3 Amazon parcels added" where the read added lines by itself, else "All in Peek already" or "Pick what to
    /// follow".
    private var title: String {
        if !read.automatic.isEmpty {
            return localizer.text("shopImport.added.many", ["count": read.automatic.count, "shop": read.rules.name])
        }
        return localizer.text(allInPeek ? "shopImport.allInPeek.title" : "shopImport.pick.title")
    }

    /// The line under "All in Peek already": why every line is there. What a read added needs none.
    private var line: String? {
        allInPeek && read.automatic.isEmpty ? localizer.text("shopImport.allInPeek.line") : nil
    }

    private var allInPeek: Bool {
        if case .allInPeek = read.state { return true }
        return false
    }

    /// Done while nothing is ticked, else Not now and Add n parcels; why a line couldn't be added over them.
    private func bottom(_ list: ShopPickList) -> some View {
        let count = read.picked(list).count
        return VStack(spacing: 10) {
            if let failure = read.failure {
                Text(failure)
                    .font(.footnote).foregroundStyle(Brand.warning)
                    .multilineTextAlignment(.center)
                    .fixedSize(horizontal: false, vertical: true)
                    .accessibilityIdentifier("shopRead.error")
            }
            if count == 0 && !read.adding {
                Button(action: onDone) {
                    FirstParcelPrimaryLabel(title: localizer.text("shopImport.done"), symbol: nil)
                }
                .buttonStyle(TactileButtonStyle())
                .accessibilityIdentifier("shopRead.done")
            } else {
                ShopReadActions {
                    ShopReadWords(text: localizer.text("shopImport.notNow"), action: close)
                        .disabled(read.adding)
                        .accessibilityIdentifier("shopRead.notNow")
                } main: {
                    Button { onAdd(list) } label: {
                        ZStack {
                            FirstParcelPrimaryLabel(title: localizer.text("shopImport.pick.add.many", ["count": count]),
                                                    symbol: nil)
                                .opacity(read.adding ? 0 : 1)
                            if read.adding && read.addingOf > 1 {
                                // Several lines, a guest's at the pace their lookups allow: how far the Add is.
                                ProgressView(value: Double(read.addingDone), total: Double(read.addingOf))
                                    .progressViewStyle(.linear).tint(Brand.onAccent)
                                    .padding(.horizontal, 28)
                            } else if read.adding {
                                ProgressView().tint(Brand.onAccent)
                            }
                        }
                        .background(Brand.accent, in: RoundedRectangle(cornerRadius: 16, style: .continuous))
                    }
                    .buttonStyle(TactileButtonStyle())
                    .disabled(read.adding)
                    .accessibilityIdentifier("shopRead.add")
                }
            }
        }
        .padding(.horizontal, 24).padding(.top, 12).padding(.bottom, 12)
        .frame(maxWidth: 520)
        .background(Brand.sheet)
        .overlay(alignment: .top) { Brand.sheetLine(0.12).frame(height: 0.5) }
    }

    /// "Read 2 hours ago · Read again", under the title of a list shown again from the site's last read; Read again under
    /// the time at the accessibility sizes.
    private var keptLine: some View {
        let stacked = dynamicTypeSize.isAccessibilitySize
        let layout = stacked ? AnyLayout(VStackLayout(alignment: .leading, spacing: 0)) : AnyLayout(HStackLayout(spacing: 6))
        return layout {
            Text(localizer.text("shopImport.read", ["age": localizer.relativeTime(read.readAt, now: Date())]))
                .foregroundStyle(Brand.secondaryText)
                .fixedSize(horizontal: false, vertical: stacked)
            if !stacked { Text(verbatim: "·").foregroundStyle(Brand.secondaryText).accessibilityHidden(true) }
            Button {
                DeliveryAnalytics.shared.action("shop-import-read-now", reason: read.site.site)
                onAgain()
            } label: {
                Text(localizer.text("shopImport.readAgain"))
                    .foregroundStyle(Brand.ink)
                    .underline(color: Brand.sheetLine(0.6))
                    .frame(minHeight: 44)
                    .contentShape(Rectangle())
            }
            .buttonStyle(.plain)
            .disabled(read.adding)
            .accessibilityIdentifier("shopRead.readAgain")
        }
        .font(.subheadline)
        .padding(.top, stacked ? 0 : -10)
    }

    @ViewBuilder private func section(_ title: String, _ lines: [ShopPickSections.Line], ticks: Bool) -> some View {
        Text(title.uppercased(with: localizer.language.locale))
            .font(.caption2.weight(.medium)).tracking(1).foregroundStyle(Brand.secondaryText)
            .padding(.top, 14).padding(.leading, 2)
            .accessibilityAddTraits(.isHeader)
        ForEach(lines) { line in
            ShopPickRow(read: read, pick: line.pick, order: line.order, ticks: ticks)
                .transition(.move(edge: .bottom).combined(with: .opacity))
        }
    }

    /// "12 delivered orders · not added" and a chevron, on the raised surface: a tap shows those lines, or hides them.
    private func deliveredRow(_ count: Int) -> some View {
        Button {
            if !deliveredOpen { DeliveryAnalytics.shared.action("shop-import-delivered-open", reason: read.site.site) }
            deliveredOpen.toggle()
        } label: {
            HStack(spacing: 10) {
                Text(localizer.text("shopImport.deliveredRest.many", ["count": count]))
                    .font(.subheadline).foregroundStyle(Brand.secondaryText)
                    .fixedSize(horizontal: false, vertical: true)
                    .frame(maxWidth: .infinity, alignment: .leading)
                Image(systemName: "chevron.right").font(.system(size: 12, weight: .semibold))
                    .foregroundStyle(Brand.secondaryText)
                    .rotationEffect(.degrees(deliveredOpen ? 90 : 0))
                    .accessibilityHidden(true)
            }
            .padding(.horizontal, 16)
            .frame(minHeight: 50)
            .background(Brand.raised.opacity(0.6), in: RoundedRectangle(cornerRadius: 16, style: .continuous))
            .contentShape(RoundedRectangle(cornerRadius: 16, style: .continuous))
        }
        .buttonStyle(TactileButtonStyle())
        .padding(.top, 6)
        .accessibilityValue(localizer.text(deliveredOpen ? "passport.expansionState.expanded" : "passport.expansionState.collapsed"))
        .accessibilityIdentifier("shopRead.delivered")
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

/// A line of the pick list, as the parcel list draws a parcel's card: the parcel or order in Peek it is, as it stands
/// there, with the full names of its items under its name; else the package as the shop shows it, in its carrier's
/// colours (the shop's where it delivers it itself or hasn't shipped it), its first item for its name and the others
/// under it, "From Amazon", which package of the order it is, and the shop's words for where it is; and in the date's
/// place the day it was ordered. Where the list has `ticks`, its tick beside it: the whole row a switch for VoiceOver
/// where it can be ticked, a soft check where it is in Peek.
private struct ShopPickRow: View {
    @ObservedObject var read: ShopRead
    let pick: ShopPick
    let order: ShopPickOrder
    let ticks: Bool

    @EnvironmentObject private var localizer: Localizer
    @EnvironmentObject private var parcels: ParcelStore

    var body: some View {
        let added = read.done.contains(pick.key)
        let inPeek = pick.kind == .inPeek || added
        if ticks && pick.pickable && !added {
            Toggle(isOn: Binding(get: { read.ticked(pick) }, set: { read.tick(pick, $0) })) { card(inPeek: false) }
                .toggleStyle(ShopPickToggleStyle())
                .disabled(read.adding)
                .accessibilityIdentifier("shopRead.pick.\(pick.key)")
        } else if ticks {
            HStack(spacing: 12) {
                ShopPickTick(state: inPeek ? .inPeek : .none)
                card(inPeek: inPeek)
            }
            .accessibilityElement(children: .combine)
            .accessibilityValue(inPeek ? localizer.text("shopImport.pick.inPeek") : "")
            .accessibilityIdentifier("shopRead.pick.\(pick.key)")
        } else {
            card(inPeek: inPeek)
                .accessibilityValue(inPeek ? localizer.text("shopImport.pick.inPeek") : "")
                .accessibilityIdentifier("shopRead.pick.\(pick.key)")
        }
    }

    @ViewBuilder private func card(inPeek: Bool) -> some View {
        if inPeek, let parcel = ShopReading.parcel(pick, added: read.became, parcels: parcels.parcels) {
            StillParcelCard(parcel: parcel, detail: ShopReading.detail(pick.items, name: parcel.label))
        } else if inPeek, let kept = ShopReading.order(pick, in: order, added: read.became, orders: parcels.orders) {
            let identity = CarrierVisualIdentity.of(kept, localizer: localizer)
            ShopPickCard(identity: identity,
                         trailing: kept.orderedDay(localizer: localizer).map { localizer.text("order.ordered", ["date": $0]) },
                         name: kept.label, detail: ShopReading.detail(pick.items, name: kept.label),
                         status: kept.status(localizer: localizer)) {
                OrderMark(order: kept, identity: identity)
            }
        } else {
            let identity = identity
            let items = pick.items.compactMap { $0.trimmingCharacters(in: .whitespacesAndNewlines).nonEmpty }
            ShopPickCard(identity: identity, trailing: ordered, name: items.first ?? read.rules.name,
                         detail: items.count > 1 ? items.dropFirst().joined(separator: " · ") : nil,
                         shop: FromShop(stored: read.rules.name), lines: lines(inPeek: inPeek), status: status,
                         delivered: pick.stage == .delivered || pick.kind == .delivered) {
                if pick.kind == .notShipped {
                    AwaitedFleetMark(identity: identity)
                } else {
                    CarrierFleetMark(identity: identity)
                }
            }
            .opacity(pick.kind == .nothing ? 0.6 : 1)
        }
    }

    /// The colours of the carrier the package is filed under, as Add would file it, else of the carrier the shop names;
    /// the shop's where it delivers it itself, hasn't shipped it, or there is nothing to track.
    private var identity: CarrierVisualIdentity {
        let shop = CarrierVisualIdentity(platform: read.rules.shop, name: read.rules.name)
        guard !pick.byShop, pick.kind != .notShipped, pick.kind != .nothing else { return shop }
        if let number = pick.number {
            let carrier = ShopReading.carrier(number, named: pick.carrier)
            if carrier != .unknown { return .of(carrier, language: localizer.language) }
        }
        return pick.carrier.map { CarrierVisualIdentity(neutral: $0) } ?? shop
    }

    /// "Ordered 8 Dec", in the date's place.
    private var ordered: String? {
        order.placed.map { localizer.text("shopImport.pick.ordered", ["date": localizer.shortDate($0)]) }
    }

    /// "Parcel 1 of 2" where the order has several, and what Add does with a line not shipped yet.
    private func lines(inPeek: Bool) -> [String] {
        var lines: [String] = []
        if pick.of > 1 { lines.append(localizer.text("shopImport.pick.package", ["i": pick.index, "n": pick.of])) }
        if pick.kind == .notShipped && !inPeek { lines.append(localizer.text("shopImport.pick.notShippedLine")) }
        return lines
    }

    private var status: String? {
        switch pick.kind {
        case .notShipped: localizer.text("shopImport.pick.notShipped")
        case .nothing: localizer.text("shopImport.pick.nothing")
        default: pick.status
        }
    }
}

/// A card of the pick list drawn as a parcel's on the parcel list, in its room and on its face: its `mark` and, in the
/// date's place, `trailing`; its name, `detail` under it in the secondary ink, "From Amazon" (`shop`), its `lines`, and
/// its status in the card's ink, with a tick once `delivered`, on the paler face of a past delivery. Read as one.
private struct ShopPickCard<Mark: View>: View {
    let identity: CarrierVisualIdentity
    var trailing: String?
    let name: String
    var detail: String?
    var shop: FromShop?
    var lines: [String] = []
    var status: String?
    var delivered = false
    @ViewBuilder let mark: Mark

    @EnvironmentObject private var localizer: Localizer

    var body: some View {
        VStack(alignment: .leading, spacing: 5) {
            ViewThatFits(in: .horizontal) {
                HStack(alignment: .top, spacing: 12) {
                    mark.fixedSize()
                    Spacer(minLength: 0)
                    if let trailing { date(trailing).fixedSize() }
                }
                VStack(alignment: .leading, spacing: 6) {
                    mark
                    if let trailing { date(trailing) }
                }
            }
            .padding(.bottom, 3)
            VStack(alignment: .leading, spacing: 5) {
                Text(verbatim: name)
                    .font(.headline.weight(.semibold))
                    .lineLimit(3)
                    .fixedSize(horizontal: false, vertical: true)
                if let detail {
                    Text(verbatim: detail)
                        .font(.footnote).foregroundStyle(Brand.secondaryText)
                        .lineLimit(3)
                        .fixedSize(horizontal: false, vertical: true)
                        .padding(.top, -2)
                }
                if let shop {
                    Text(localizer.text("parcel.fromShop", ["shop": shop.name]))
                        .font(.caption).foregroundStyle(Brand.secondaryText)
                        .fixedSize(horizontal: false, vertical: true)
                        .accessibilityIdentifier("parcel.fromShop")
                }
                ForEach(lines, id: \.self) { line in
                    Text(verbatim: line)
                        .font(.caption).foregroundStyle(Brand.secondaryText)
                        .fixedSize(horizontal: false, vertical: true)
                }
                if let status {
                    HStack(spacing: 5) {
                        if delivered { Image(systemName: "checkmark").font(.caption2.weight(.light)).accessibilityHidden(true) }
                        Text(verbatim: status)
                    }
                    .font(.caption)
                    .foregroundStyle(identity.ink)
                    .fixedSize(horizontal: false, vertical: true)
                }
            }
        }
        .parcelCardRoom()
        .parcelCardFace(surface: identity.surface.opacity(delivered ? 0.35 : 1), selected: false)
        .accessibilityElement(children: .combine)
    }

    private func date(_ text: String) -> some View {
        Text(verbatim: text).font(.caption).foregroundStyle(identity.ink)
            .fixedSize(horizontal: false, vertical: true)
    }
}

/// A line that can be ticked: its tick, then its card; the whole row pressable. VoiceOver reads it as a switch.
private struct ShopPickToggleStyle: ToggleStyle {
    func makeBody(configuration: Configuration) -> some View {
        Button { configuration.isOn.toggle() } label: {
            HStack(spacing: 12) {
                ShopPickTick(state: configuration.isOn ? .ticked : .open)
                configuration.label
            }
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityRepresentation { Toggle(isOn: configuration.$isOn) { configuration.label }.toggleStyle(.switch) }
    }
}

/// A tick of 28 beside a card: filled in the ink with a check where ticked, a ring where not, a soft disc with a check
/// in the secondary ink where the line is in Peek already, and room alone where it can't be ticked.
private struct ShopPickTick: View {
    enum State {
        case ticked, open, inPeek, none
    }

    let state: State

    var body: some View {
        ZStack {
            switch state {
            case .ticked:
                Circle().fill(Brand.ink)
                Image(systemName: "checkmark").font(.system(size: 13, weight: .bold)).foregroundStyle(Brand.raised)
            case .open:
                Circle().strokeBorder(Brand.secondaryText, lineWidth: 1.5)
            case .inPeek:
                Circle().fill(Brand.sheetLine(0.12))
                Image(systemName: "checkmark").font(.system(size: 12, weight: .bold)).foregroundStyle(Brand.secondaryText)
            case .none:
                Color.clear
            }
        }
        .frame(width: 28, height: 28)
        .accessibilityHidden(true)
    }
}

/// A message in the middle of the sheet, after its badge (Pip, or a check in the success's green on its soft disc): its
/// title, its line under it, then its actions.
private struct ShopReadMessage<Actions: View>: View {
    enum Badge {
        case pip, check
    }

    let title: String
    let line: String?
    let badge: Badge
    @ViewBuilder let actions: Actions

    var body: some View {
        ScrollView {
            VStack(spacing: 14) {
                switch badge {
                case .pip:
                    SmallPip().frame(width: 72).accessibilityHidden(true).padding(.bottom, 10)
                case .check:
                    Image(systemName: "checkmark").font(.system(size: 30, weight: .semibold))
                        .foregroundStyle(ExperimentalPalette.delivered)
                        .frame(width: 72, height: 72)
                        .background(ExperimentalPalette.deliveredSurface, in: Circle())
                        .accessibilityHidden(true)
                        .padding(.bottom, 10)
                }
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

/// An offer to send the page to Peek: words in the ink, or `quiet`, smaller and underlined, as a link. Counted once as it
/// shows (`shop-import-send-shown`, by site).
private struct ShopSendOffer: View {
    let text: String
    let site: String
    let quiet: Bool
    let action: () -> Void

    @Environment(\.isEnabled) private var enabled
    @State private var counted = false

    var body: some View {
        Button(action: action) {
            Text(text)
                .font(quiet ? .subheadline : .body.weight(.semibold))
                .foregroundStyle(enabled ? Brand.ink : Brand.secondaryText)
                .underline(quiet, color: Brand.sheetLine(0.6))
                .multilineTextAlignment(.center)
                .fixedSize(horizontal: false, vertical: true)
                .padding(.horizontal, 8)
                .frame(minHeight: 44)
                .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .onAppear {
            guard !counted else { return }
            counted = true
            DeliveryAnalytics.shared.action("shop-import-send-shown", reason: site)
        }
    }
}

/// A page sent to Peek, in a sheet over the read: "Send this page?", what Peek gets, and the picture of the page masked,
/// as it is sent ("Preparing the page…" while it is made), the sheet scrolling where it is long; then Not now and Send,
/// counted (`shop-import-send`, by site). Sent says "Sent. Thanks!"; a page that couldn't be prepared, or that Peek
/// didn't keep, "Couldn't send it. Try again later."; each with Done.
struct ShopPageSendSheet: View {
    @ObservedObject var send: ShopPageSend
    /// Sends the page and answers whether Peek kept it: nil where nothing can be sent (no one signed in, the demo).
    let deliver: (@MainActor (ShopPageSampleRequest) async throws -> Bool)?
    let close: () -> Void

    @EnvironmentObject private var localizer: Localizer

    var body: some View {
        VStack(spacing: 0) {
            ScrollView {
                VStack(alignment: .leading, spacing: 14) {
                    Text(localizer.text("shopImport.send.title"))
                        .font(.title2.bold()).foregroundStyle(Brand.ink)
                        .fixedSize(horizontal: false, vertical: true)
                        .accessibilityAddTraits(.isHeader)
                    Text(localizer.text("shopImport.send.line"))
                        .font(.body).foregroundStyle(Brand.secondaryText)
                        .fixedSize(horizontal: false, vertical: true)
                    picture.padding(.top, 6)
                }
                .padding(.horizontal, 24).padding(.top, 32).padding(.bottom, 16)
                .frame(maxWidth: 520)
                .frame(maxWidth: .infinity)
            }
            footer
        }
        .background(Brand.sheet)
        #if os(macOS)
        .frame(minWidth: 460, minHeight: 560)
        #endif
        .presentationDragIndicator(.visible)
        .interactiveDismissDisabled(sending)
        .accessibilityIdentifier("shopSend")
        .task { await send.prepare() }
        .onChange(of: send.state) { _, state in
            switch state {
            case .sent:
                Haptics.success()
                AccessibilityNotification.Announcement(localizer.text("shopImport.send.sent")).post()
            case .failed:
                AccessibilityNotification.Announcement(localizer.text("shopImport.send.failed")).post()
            default:
                break
            }
        }
    }

    private var sending: Bool {
        if case .sending = send.state { return true }
        return false
    }

    private var ready: Bool {
        if case .ready = send.state { return true }
        return false
    }

    @ViewBuilder private var picture: some View {
        let shape = RoundedRectangle(cornerRadius: 16, style: .continuous)
        if let image = send.image {
            Image(decorative: image, scale: 1)
                .resizable()
                .scaledToFit()
                .frame(maxWidth: .infinity)
                .clipShape(shape)
                .overlay(shape.stroke(Brand.sheetLine(0.25), lineWidth: 0.5))
                .accessibilityIdentifier("shopSend.picture")
        } else if send.state == .preparing {
            VStack(spacing: 12) {
                ProgressView()
                Text(localizer.text("shopImport.send.preparing"))
                    .font(.subheadline).foregroundStyle(Brand.secondaryText)
                    .multilineTextAlignment(.center)
            }
            .frame(maxWidth: .infinity, minHeight: 280)
            .background(Brand.raised, in: shape)
            .accessibilityElement(children: .combine)
            .accessibilityIdentifier("shopSend.preparing")
        }
    }

    private var footer: some View {
        VStack(spacing: 10) {
            switch send.state {
            case .sent, .failed:
                let sent = send.state != .failed
                Text(localizer.text(sent ? "shopImport.send.sent" : "shopImport.send.failed"))
                    .font(sent ? .subheadline.weight(.semibold) : .footnote)
                    .foregroundStyle(sent ? Brand.ink : Brand.warning)
                    .multilineTextAlignment(.center)
                    .fixedSize(horizontal: false, vertical: true)
                    .accessibilityIdentifier(sent ? "shopSend.sent" : "shopSend.failed")
                Button(action: close) {
                    FirstParcelPrimaryLabel(title: localizer.text("shopImport.done"), symbol: nil)
                }
                .buttonStyle(TactileButtonStyle())
                .accessibilityIdentifier("shopSend.done")
            case .preparing, .ready, .sending:
                ShopReadActions {
                    ShopReadWords(text: localizer.text("shopImport.notNow"), action: close)
                        .disabled(sending)
                        .accessibilityIdentifier("shopSend.notNow")
                } main: {
                    Button {
                        DeliveryAnalytics.shared.action("shop-import-send", reason: send.read.site.site)
                        Task { await send.send(deliver) }
                    } label: {
                        ZStack {
                            FirstParcelPrimaryLabel(title: localizer.text("shopImport.send.send"), symbol: nil)
                                .opacity(sending ? 0 : 1)
                            if sending { ProgressView().tint(Brand.onAccent) }
                        }
                        .background(Brand.accent, in: RoundedRectangle(cornerRadius: 16, style: .continuous))
                    }
                    .buttonStyle(TactileButtonStyle())
                    .disabled(!ready)
                    .opacity(ready || sending ? 1 : 0.5)
                    .accessibilityIdentifier("shopSend.send")
                }
            }
        }
        .padding(.horizontal, 24).padding(.top, 12).padding(.bottom, 12)
        .frame(maxWidth: 520)
        .frame(maxWidth: .infinity)
        .background(Brand.sheet)
        .overlay(alignment: .top) { Brand.sheetLine(0.12).frame(height: 0.5) }
    }
}

/// A sheet's two ways on: `words` (Not now) and `main`, the filled button that takes the room left. At the accessibility
/// sizes `words` stands under `main`, as a message's actions do.
private struct ShopReadActions<Words: View, Main: View>: View {
    @ViewBuilder let words: Words
    @ViewBuilder let main: Main

    @Environment(\.dynamicTypeSize) private var dynamicTypeSize

    var body: some View {
        if dynamicTypeSize.isAccessibilitySize {
            VStack(spacing: 8) { main; words }
        } else {
            HStack(spacing: 16) { words; main }
        }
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
                .multilineTextAlignment(.center)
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

/// The read's page, made in a web view of the site's own data store and given to the read, which loads it, or the one
/// it was read in already (a read on opening's, under the app's tabs); it stops as the last view showing it leaves.
struct ShopReadPageView: ShopReadPageRepresentable {
    let read: ShopRead

    #if os(macOS)
    func makeNSView(context: Context) -> WKWebView { make(context.coordinator) }
    func updateNSView(_ web: WKWebView, context: Context) {}
    static func dismantleNSView(_ web: WKWebView, coordinator: Shown) { coordinator.leave() }
    #else
    func makeUIView(context: Context) -> WKWebView { make(context.coordinator) }
    func updateUIView(_ web: WKWebView, context: Context) {}
    static func dismantleUIView(_ web: WKWebView, coordinator: Shown) { coordinator.leave() }
    #endif

    func makeCoordinator() -> Shown { Shown() }

    private func make(_ shown: Shown) -> WKWebView {
        let page = read.page as? WebKitShopPage ?? WebKitShopPage(owner: read)
        if read.page == nil { read.page = page }
        shown.show(page)
        return page.web
    }

    /// The page one view shows. The list opened from the parcel list takes the page of a read still under the tabs,
    /// whose own view leaves after it: that must not stop the load under way.
    @MainActor
    final class Shown {
        private var page: WebKitShopPage?

        func show(_ page: WebKitShopPage) {
            page.views += 1
            self.page = page
        }

        func leave() {
            guard let page else { return }
            self.page = nil
            page.views -= 1
            if page.views == 0 { page.web.stopLoading() }
        }
    }
}

/// Import from shops' reads on opening, for the account signed in (`ShopFinds`), over the app's tabs: each time Peek
/// comes to the front, its sites due are read in a page under them, full size and out of VoiceOver's and touch's reach,
/// each adding what it adds by itself; and a find's list, in a sheet, once the reader taps the parcel list's line. The
/// list counts as it shows (`shop-import-pick-shown`, by site), and Add as in Settings (`shop-import-add`); the list
/// added goes on to the next find's, and Done closes it.
struct ShopOpeningReads: ViewModifier {
    @ObservedObject private var finds = ShopFinds.shared
    @EnvironmentObject private var session: SessionStore
    @EnvironmentObject private var parcels: ParcelStore
    @EnvironmentObject private var localizer: Localizer
    @Environment(\.scenePhase) private var scenePhase

    func body(content: Content) -> some View {
        let account = ShopImportStore.account(parcels.shopImportOwner)
        let reading = scenePhase == .active && !parcels.isDemo
        content
            .background {
                ZStack {
                    if let read = finds.going { ShopReadPageView(read: read).id(read.id).shopReadPageSize() }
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
                ShopReadSheet(read: read, onAdd: { add($0, read) }, onAgain: { finds.close() }, onDone: { finds.close() },
                              close: { finds.close() })
                    .task {
                        DeliveryAnalytics.shared.action("shop-import-pick-shown", reason: read.site.site)
                        finds.shown(read)
                    }
            }
    }

    /// Add: what is ticked in `list` goes in; once all of it is, the next find's list, else the sheet says why a line
    /// couldn't be.
    private func add(_ list: ShopPickList, _ read: ShopRead) {
        DeliveryAnalytics.shared.action("shop-import-add", reason: read.site.site)
        let adder = ShopRead.adder(parcels, client: parcels.shopImportClient(), account: read.account)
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

/// What Import from shops' reads on opening added, or couldn't, at the top of the parcel list under the server's notice,
/// with corners of 14 as the notice. What they added ("Peek added 2 parcels from Amazon", `close` given): a check in
/// the success's green and the words in subheadline in the ink, on the success's soft green, the line one button that
/// opens a read's list, and a × in a soft disc at its end that puts the line away. What they couldn't add ("2 new Amazon
/// packages"): on Peek's soft yellow, the box in semibold subheadline 10 from the words, and Review in footnote medium on
/// a paper capsule 34 tall at its end, the whole line one button that opens a read's list.
struct ShopFoundLine: View {
    let text: String
    let review: String
    var closeLabel = ""
    let action: () -> Void
    /// Puts the line away, where it says what the reads added.
    var close: (() -> Void)? = nil

    var body: some View {
        let shape = RoundedRectangle(cornerRadius: 14, style: .continuous)
        if let close {
            HStack(spacing: 0) {
                Button(action: action) {
                    HStack(spacing: 10) {
                        Image(systemName: "checkmark").font(.subheadline.weight(.semibold))
                            .foregroundStyle(ExperimentalPalette.delivered)
                            .accessibilityHidden(true)
                        Text(verbatim: text).font(.subheadline).foregroundStyle(Brand.ink)
                            .fixedSize(horizontal: false, vertical: true)
                            .frame(maxWidth: .infinity, alignment: .leading)
                    }
                    .padding(.leading, 16).padding(.vertical, 10)
                    .frame(minHeight: 54)
                    .contentShape(Rectangle())
                }
                .buttonStyle(.plain)
                .accessibilityIdentifier("deliveries.shopFound")
                Button(action: close) {
                    Image(systemName: "xmark").font(.system(size: 12, weight: .semibold))
                        .foregroundStyle(ExperimentalPalette.delivered)
                        .frame(width: 30, height: 30)
                        .background(ExperimentalPalette.delivered.opacity(0.12), in: Circle())
                        .frame(width: 44, height: 44)
                        .contentShape(Rectangle())
                }
                .buttonStyle(.plain)
                .padding(.trailing, 5)
                .accessibilityLabel(closeLabel)
                .accessibilityIdentifier("deliveries.shopFound.close")
            }
            .background(ExperimentalPalette.deliveredSurface, in: shape)
        } else {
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
                .background(Brand.yellowSoft, in: shape)
                .contentShape(shape)
            }
            .buttonStyle(TactileButtonStyle())
            .accessibilityIdentifier("deliveries.shopFound")
        }
    }
}
