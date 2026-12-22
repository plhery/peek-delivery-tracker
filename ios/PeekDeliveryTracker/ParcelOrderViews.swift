import SwiftUI

/// Swiping a card left, as a parcel's card is swiped: the tray's word, the action it shows (its symbol and colours), and
/// what completing it does, which answers whether the card left.
struct CardSwipe {
    let title: String
    let kind: SwipeAction
    let action: () async -> Bool
}

/// A card drawn as a parcel's is, for what has no tracking number yet: an order, or a parcel a shop has yet to ship.
/// It has the parcel card's room, edge and colours, its mark where the carrier's stands and its name and status line;
/// `trailing` takes the date's place. A press anywhere opens its page, out of the card as a parcel's opens. One with a
/// `swipe` (an order's) swipes left as a parcel's does; a wait's doesn't. VoiceOver reads the mark (when `spokenMark`),
/// the name and the status as one button, with the swipe's action, and `trailing` on its own after it.
struct PendingParcelCard<Mark: View, Trailing: View>: View {
    let id: UUID
    let identity: CarrierVisualIdentity
    let transition: Namespace.ID
    /// The card shown beside the list.
    var selected = false
    let name: String
    var noted = false
    let status: String
    /// The mark is part of what VoiceOver reads, as a carrier's name is on a parcel's card.
    var spokenMark = true
    var swipe: CardSwipe?
    let onOpen: () -> Void
    @ViewBuilder let mark: Mark
    @ViewBuilder let trailing: Trailing

    @EnvironmentObject private var localizer: Localizer

    var body: some View {
        VStack(alignment: .leading, spacing: 5) {
            ViewThatFits(in: .horizontal) {
                HStack(alignment: .top, spacing: 12) {
                    mark.fixedSize().accessibilityHidden(true)
                    Spacer(minLength: 0)
                    trailing.fixedSize()
                }
                VStack(alignment: .leading, spacing: 6) {
                    mark.accessibilityHidden(true)
                    trailing
                }
            }
            .padding(.bottom, 3)
            .accessibilityElement(children: .contain)
            // Read after the name and status.
            .accessibilitySortPriority(-1)
            VStack(alignment: .leading, spacing: 5) {
                ParcelNoteMark.name(name, noted: noted, tint: identity.ink)
                    .font(.headline.weight(.semibold))
                    .noteMarkLabel(name, noted: noted, localizer: localizer)
                    .fixedSize(horizontal: false, vertical: true)
                Text(status)
                    .font(.caption)
                    .foregroundStyle(identity.ink)
                    .fixedSize(horizontal: false, vertical: true)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            .accessibilityElement(children: .ignore)
            .accessibilityLabel(Text(spoken))
            .accessibilityAddTraits(selected ? [.isButton, .isSelected] : .isButton)
            .accessibilityAction { onOpen() }
            .accessibilityActions {
                if let swipe { Button(swipe.title) { Task { _ = await swipe.action() } } }
            }
        }
        .parcelCardRoom()
        .parcelCardFace(surface: identity.surface, selected: selected)
        .matchedTransitionSource(id: id, in: transition)
        .pendingCardPress(swipe, onOpen: onOpen)
        .accessibilityElement(children: .contain)
    }

    private var spoken: String {
        let named = ParcelNoteMark.spokenName(name, noted: noted, snippet: nil, localizer: localizer)
        return (spokenMark ? [identity.fullName, named, status] : [named, status]).joined(separator: ", ")
    }
}

/// The orders the reader keeps before they have a tracking number, after the parcels on their way and the waits for
/// shops, in the same column: a card each, drawn as a parcel's, as the web's `OrderCards` draws them, those delivered or
/// cancelled last, the archived ones in the archive. Each swipes left as a parcel's card does (`swipe`) and has its
/// menu (`menu`). Nothing while the first read of the list is on its way.
struct OrderCards: View {
    /// The orders the list's search and filters leave (`ParcelOrders.sorted`).
    let orders: [ParcelOrder]
    let transition: Namespace.ID
    /// The page shown beside the list.
    var selected: UUID?
    var swipe: ((ParcelOrder) -> CardSwipe)?
    var menu: ((ParcelOrder) -> OrderCardMenu)?
    let onOpen: (ParcelOrder) -> Void
    /// Opens the order's page with its number field ready to type in.
    let onAddNumber: (ParcelOrder) -> Void

    @EnvironmentObject private var store: ParcelStore
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        if !orders.isEmpty, !(store.loading && store.parcels.isEmpty) {
            ForEach(orders) { order in
                OrderCard(order: order, transition: transition, selected: selected == order.id, swipe: swipe?(order),
                          menu: menu?(order), onOpen: { onOpen(order) }, onAddNumber: { onAddNumber(order) })
                    .transition(.opacity.combined(with: .scale(scale: 0.97)))
            }
            .animation(reduceMotion ? nil : .snappy(duration: 0.32), value: orders.map(\.id))
        }
    }
}

/// An order card's menu, as a parcel card's: what it offers (`OrderMenuItem`), whether its items show their keys, and
/// the question before a delete.
struct OrderCardMenu {
    let items: [[OrderMenuItem]]
    /// The items show their keys: the order is the one the keyboard acts on.
    let shortcuts: Bool
    let choose: (OrderMenuItem) -> Void
    let deleting: Binding<Bool>
    let delete: () -> Void
}

/// An order's menu items, drawn as `ParcelMenuButtons` draws a parcel's.
struct OrderMenuButtons: View {
    let items: [[OrderMenuItem]]
    /// Delete waits while another change is saved.
    var busy = false
    /// The items show their keys, on the order the keyboard acts on, while a keyboard is connected.
    var shortcuts = false
    /// Told of each item as the menu opens with it, for those counted as shown.
    var shown: (OrderMenuItem) -> Void = { _ in }
    let choose: (OrderMenuItem) -> Void

    @EnvironmentObject private var localizer: Localizer
    @ObservedObject private var keyboard = ConnectedKeyboard.shared

    var body: some View {
        ForEach(Array(items.enumerated()), id: \.offset) { index, group in
            if index > 0 { Divider() }
            ForEach(group, id: \.self) { item in
                Button(localizer.text(item.titleKey, item.titleValues), systemImage: item.symbol) { choose(item) }
                    .keyboardShortcut(shortcuts && keyboard.isConnected ? item.shortcut : nil)
                    .disabled(busy && item == .delete)
                    .onAppear { shown(item) }
            }
        }
    }
}

extension View {
    /// An order's card or archive row that the pointer lights up, with its menu, as a parcel's card has its own. The card
    /// is lifted as the menu's preview, in its own shape.
    @ViewBuilder func orderCardMenu(_ menu: OrderCardMenu?, shape: some Shape) -> some View {
        if let menu {
            #if os(macOS)
            contextMenu { OrderMenuButtons(items: menu.items, shortcuts: menu.shortcuts, choose: menu.choose) }
                .parcelDeleteConfirmation(isPresented: menu.deleting, order: true, delete: menu.delete)
            #else
            contentShape(.hoverEffect, shape)
                .hoverEffect(.highlight)
                .contentShape(.contextMenuPreview, shape)
                .contextMenu { OrderMenuButtons(items: menu.items, shortcuts: menu.shortcuts, choose: menu.choose) }
                .parcelDeleteConfirmation(isPresented: menu.deleting, order: true, delete: menu.delete)
            #endif
        } else {
            self
        }
    }
}

extension CarrierVisualIdentity {
    /// An order's card and page: the neutral colours of a parcel whose carrier is unknown, and "Order" in the
    /// carrier's place.
    @MainActor static func order(localizer: Localizer) -> CarrierVisualIdentity {
        CarrierVisualIdentity(neutral: localizer.text("order.mark"))
    }

    /// An order's card and page in its shop's colours and truck, with the shop's name in the carrier's place, as a
    /// parcel's wears its carrier's (`platforms` in `Resources/Brand.json`): neutral for a shop Peek doesn't know. One
    /// that names no shop is `order(localizer:)`'s.
    @MainActor static func of(_ order: ParcelOrder, localizer: Localizer) -> CarrierVisualIdentity {
        guard let shop = order.fromShop else { return .order(localizer: localizer) }
        return CarrierVisualIdentity(platform: shop.id?.rawValue ?? "", name: shop.name)
    }
}

/// Where a carrier's mark stands on an order's card and page: its shop's truck and name, else a truck still to come.
struct OrderMark: View {
    let order: ParcelOrder
    let identity: CarrierVisualIdentity

    var body: some View {
        if order.fromShop != nil {
            CarrierFleetMark(identity: identity)
        } else {
            AwaitedFleetMark(identity: identity)
        }
    }
}

/// An order without a tracking number yet, as a parcel's card. One that names its shop wears the shop's colours and
/// truck, says where its shop stands with it and, in the date's place, the day it was ordered. One that names none has
/// the awaited mark and "Order", "+ Add number" in the date's place, and "Waiting for a tracking number". Its name
/// carries the note mark when it has a note.
struct OrderCard: View {
    let order: ParcelOrder
    let transition: Namespace.ID
    var selected = false
    var swipe: CardSwipe?
    var menu: OrderCardMenu?
    let onOpen: () -> Void
    let onAddNumber: () -> Void

    @EnvironmentObject private var localizer: Localizer

    var body: some View {
        let identity = CarrierVisualIdentity.of(order, localizer: localizer)
        let shop = order.fromShop
        PendingParcelCard(
            id: order.id, identity: identity, transition: transition, selected: selected, name: order.label,
            noted: order.note?.nonEmpty != nil, status: order.status(localizer: localizer), spokenMark: shop != nil,
            swipe: swipe,
            onOpen: {
                ShopShown.opened("shop-order-open", shop: shop)
                onOpen()
            }
        ) {
            OrderMark(order: order, identity: identity)
        } trailing: {
            // In the date's slot, set as the date is.
            if let ordered = order.orderedDay(localizer: localizer) {
                Text(localizer.text("order.ordered", ["date": ordered]))
                    .font(.caption)
                    .foregroundStyle(identity.ink)
            } else if shop == nil {
                addNumber(identity)
            }
        }
        .orderCardMenu(menu, shape: RoundedRectangle(cornerRadius: 16, style: .continuous))
        .accessibilityIdentifier("deliveries.order")
        .onAppear { ShopShown.shown("shop-order-shown", order.id, shop: shop) }
    }

    private func addNumber(_ identity: CarrierVisualIdentity) -> some View {
        Button(action: onAddNumber) {
            HStack(spacing: 3) {
                Image(systemName: "plus").font(.caption2.weight(.semibold))
                Text(localizer.text("order.addShort"))
            }
            .font(.caption.weight(.medium))
            .foregroundStyle(identity.brand)
            .contentShape(Rectangle().inset(by: -10))
        }
        .buttonStyle(TactileButtonStyle())
        // Its own tap: the card doesn't open under it.
        .cardControl()
        .accessibilityLabel(localizer.text("order.addNumber"))
        .accessibilityIdentifier("deliveries.order.addNumber")
    }
}

/// An archived order's row in the archive, under the archived parcels' and drawn as theirs: its shop's or the awaited
/// truck's symbol, its name, "Order" or its shop and where it stands, and the day it was archived. It opens the order's
/// page, where it is restored or deleted, and its menu does both.
struct ArchivedOrderRow: View {
    let order: ParcelOrder
    let transition: Namespace.ID
    var selected = false
    var menu: OrderCardMenu?
    let onOpen: () -> Void

    @EnvironmentObject private var localizer: Localizer
    @Environment(\.dynamicTypeSize) private var typeSize

    /// At the largest text sizes the row gives its words the width, and the date goes under them.
    private var large: Bool { typeSize.isAccessibilitySize }

    var body: some View {
        let identity = CarrierVisualIdentity.of(order, localizer: localizer)
        Button(action: onOpen) {
            HStack(spacing: 10) {
                if !large {
                    Image(systemName: "shippingbox")
                        .font(.subheadline)
                        .foregroundStyle(identity.ink)
                        .frame(width: 28)
                        .accessibilityHidden(true)
                }
                VStack(alignment: .leading, spacing: 3) {
                    ParcelNoteMark.name(order.label, noted: order.note?.nonEmpty != nil, tint: Brand.secondaryText)
                        .font(.subheadline.weight(.semibold))
                        .foregroundStyle(.primary)
                        .noteMarkLabel(order.label, noted: order.note?.nonEmpty != nil, localizer: localizer)
                        .lineLimit(large ? nil : 1)
                    Text("\(identity.fullName) · \(order.status(localizer: localizer))")
                        .font(.caption)
                        .foregroundStyle(Brand.secondaryText)
                        .lineLimit(large ? nil : 1)
                    if large { archivedDate }
                }
                Spacer(minLength: 6)
                if !large { archivedDate }
                Image(systemName: "chevron.right")
                    .font(.caption2.weight(.bold))
                    .foregroundStyle(.tertiary)
                    .accessibilityHidden(true)
            }
            .padding(.horizontal, 13)
            .padding(.vertical, large ? 10 : 0)
            .frame(minHeight: 58)
            .background { if selected { Brand.ink.opacity(0.08) } }
            .contentShape(Rectangle())
        }
        .buttonStyle(ExperimentalLiftButtonStyle())
        .matchedTransitionSource(id: order.id, in: transition)
        .accessibilityElement(children: .combine)
        .accessibilityAddTraits(selected ? .isSelected : [])
        .accessibilityIdentifier("deliveries.archivedOrder")
        // Rounded as the archive's surface is, which the first and last rows meet.
        .orderCardMenu(menu, shape: RoundedRectangle(cornerRadius: 18, style: .continuous))
    }

    @ViewBuilder private var archivedDate: some View {
        if let date = order.archivedAt.flatMap(DateParser.date) {
            Text(localizer.shortDate(date))
                .font(.caption.weight(.semibold).monospacedDigit())
                .foregroundStyle(Brand.secondaryText)
                .lineLimit(1)
                .fullDateHelp(localizer.fullDate(date, time: true))
        }
    }
}

#if DEBUG
/// One order's card drawn alone, for the tests' pictures.
struct OrderCardPicture: View {
    let order: ParcelOrder
    @Namespace private var transition

    var body: some View {
        OrderCard(order: order, transition: transition, onOpen: {}, onAddNumber: {})
    }
}
#endif

/// An order's page, built from a parcel's: its card in its card's colours, with its mark, the name to rename, where it
/// stands and the track, empty until its shop has sent it; under it, where a parcel shows its number, a field to give the
/// order its number, unless it is archived; the note; and when it was kept. The ••• menu renames it, writes its note,
/// opens the shop's order page Peek keeps for an account's order (`ShopOrderPage`), archives or restores it and deletes
/// it for good once asked, as a parcel's page does, with the same keys. A number Add
/// would save as it stands is added to the order at once, and the page closes on the new parcel; anything more opens Add
/// with the text.
struct OrderPage: View {
    let orderID: UUID
    let transition: Namespace.ID
    /// The page stands beside the list rather than over it.
    let besideList: Bool
    /// The number field takes the keyboard as the page opens: "Add number" opened it.
    var focusesNumber = false
    /// Back to the list, off it or from beside it.
    let leave: () -> Void
    /// The number was added: the order became this parcel.
    let added: (UUID) -> Void
    /// Add is needed for the text typed, on this order.
    let needsAdd: (ParcelOrder, String) -> Void

    @EnvironmentObject private var store: ParcelStore
    @EnvironmentObject private var localizer: Localizer
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.keyboardInFront) private var keyboardInFront
    @Environment(\.openURL) private var openURL

    @State private var number = ""
    @State private var adding = false
    @State private var problem: String?
    @State private var renaming = false
    @State private var editedName = ""
    @State private var editingNote = false
    @State private var deleting = false
    /// An archive, a restore or a delete is on its way.
    @State private var working = false
    @State private var failure: String?
    @FocusState private var numberFocused: Bool

    private var order: ParcelOrder? { store.orders.first { $0.id == orderID } }

    var body: some View {
        ParcelPageFrame(id: orderID, transition: transition, title: localizer.text("order.details"), besideList: besideList) {
            if let order {
                hero(order)
                numberRow
                Divider().overlay(Brand.separator)
                if let note = order.note?.nonEmpty {
                    ParcelNoteCard(text: note, files: [], fileURL: { _ in nil }, edit: { editingNote = true }, open: { _ in })
                }
                if let ordered = order.orderedDay(localizer: localizer) {
                    Text(localizer.text("order.orderedOn", ["date": ordered]))
                        .font(.caption.weight(.medium))
                        .foregroundStyle(Brand.secondaryText)
                }
                if let kept = DateParser.date(order.createdAt) {
                    Text(localizer.text("order.added", ["date": localizer.shortDate(kept)]))
                        .font(.caption.weight(.medium))
                        .foregroundStyle(Brand.secondaryText)
                }
            }
        }
        .background { if keyboard { keys } }
        .toolbar {
            if let order {
                ToolbarItem(placement: .topBarTrailing) {
                    Menu {
                        OrderMenuButtons(items: OrderMenuItem.menu(for: order, onCard: false, shopPage: store.offersShopPage(order)),
                                         busy: working, shortcuts: keyboard,
                                         // The menu opened with the shop's order page in it.
                                         shown: { if case .shopPage = $0 { ShopOrderPage.shown(.order, shop: order.fromShop) } }
                        ) { chose($0, on: order) }
                    } label: {
                        Image(systemName: "ellipsis")
                    }
                    .accessibilityLabel(localizer.text("order.actions"))
                    .accessibilityIdentifier("order.actions")
                    #if os(macOS)
                    .menuIndicator(.hidden)
                    #endif
                    // On an iPad the question is a popover: off the menu, as a parcel's page asks it.
                    .parcelDeleteConfirmation(isPresented: $deleting, order: true, popover: .deleteOrder) { delete(order) }
                }
            }
        }
        .parcelRenameAlert(isPresented: $renaming, name: $editedName, title: localizer.text("order.rename")) { name in
            guard let order, !name.isEmpty else { return }
            change(order, label: name, note: order.note)
        }
        .sheet(isPresented: $editingNote) {
            if let order {
                OrderNoteSheet(order: order) { note in
                    try await store.changeOrder(order.id, label: order.label, note: note)
                }
                .environmentObject(localizer)
            }
        }
        .alert(localizer.text("native.errorTitle"), isPresented: Binding(
            get: { failure != nil },
            set: { if !$0 { failure = nil } }
        )) {
            Button(localizer.text("common.close"), role: .cancel) { failure = nil }
        } message: {
            Text(failure ?? "")
        }
        // Gone from the list, its number added or the order deleted, the page goes with it; a delete the service
        // refused brings it back, and the page says so.
        .onChange(of: order == nil) { _, gone in if gone, !adding, !working { leave() } }
        .task {
            guard focusesNumber else { return }
            // Once the page has come in: a field asked for during the zoom doesn't take the keyboard, so it is asked
            // again until it does.
            for _ in 0..<6 {
                try? await Task.sleep(for: .milliseconds(350))
                if Task.isCancelled || numberFocused { break }
                numberFocused = true
            }
        }
    }

    private func hero(_ order: ParcelOrder) -> some View {
        let identity = CarrierVisualIdentity.of(order, localizer: localizer)
        let track = order.trackStage
        return VStack(alignment: .leading, spacing: 16) {
            OrderMark(order: order, identity: identity)
                .accessibilityHidden(order.fromShop == nil)
            VStack(alignment: .leading, spacing: 6) {
                Button {
                    editedName = order.label
                    renaming = true
                } label: {
                    Text(order.label)
                        .font(.title2.weight(.semibold))
                        .foregroundStyle(Brand.ink)
                        .multilineTextAlignment(.leading)
                        .fixedSize(horizontal: false, vertical: true)
                }
                .buttonStyle(.plain)
                .accessibilityAddTraits(.isHeader)
                .accessibilityHint(localizer.text("order.rename"))
                Text(order.status(localizer: localizer))
                    .font(.subheadline)
                    .foregroundStyle(identity.ink)
                    .fixedSize(horizontal: false, vertical: true)
            }
            ExperimentalJourneyRail(stage: track, tint: track == nil ? identity.ink.opacity(0.45) : identity.ink,
                                    compact: true, empty: track == nil)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .parcelPageCard(identity.surface)
    }

    /// "Tracking number", and the field with its one button: Paste while it is empty, Add once it holds text.
    private var numberRow: some View {
        let typed = !number.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty
        let shape = RoundedRectangle(cornerRadius: 14, style: .continuous)
        return VStack(alignment: .leading, spacing: 6) {
            Text(localizer.text("detail.trackingNumber"))
                .font(.caption2)
                .foregroundStyle(Brand.secondaryText)
                .accessibilityHidden(true)
            HStack(spacing: 8) {
                // What is typed is set in the monospaced face; the placeholder is not.
                TextField(text: $number, prompt: Text(localizer.text("order.numberPlaceholder")).font(.body)
                    .foregroundStyle(Brand.secondaryText)) {
                    Text(localizer.text("detail.trackingNumber"))
                }
                .drawnField()
                .font(.body.monospaced())
                .accessibilityLabel(localizer.text("detail.trackingNumber"))
                .foregroundStyle(Brand.ink)
                .textInputAutocapitalization(.never)
                .autocorrectionDisabled()
                .submitLabel(.done)
                .focused($numberFocused)
                .onSubmit(add)
                .onChange(of: number) { _, _ in problem = nil }
                .accessibilityIdentifier("order.number")
                Button(action: typed ? add : paste) {
                    HStack(spacing: 5) {
                        if adding {
                            ProgressView().controlSize(.small).tint(Brand.onAccent)
                        } else if !typed {
                            Image(systemName: "doc.on.clipboard").font(.footnote.weight(.semibold))
                        }
                        Text(localizer.text(typed ? "order.add" : "add.paste"))
                    }
                    .font(.subheadline.weight(.semibold))
                    .foregroundStyle(Brand.onAccent)
                    .padding(.horizontal, 14)
                    .frame(minHeight: 40)
                    .background(Brand.accent, in: RoundedRectangle(cornerRadius: 10, style: .continuous))
                    .contentShape(RoundedRectangle(cornerRadius: 10, style: .continuous))
                    .fixedSize()
                }
                .buttonStyle(TactileButtonStyle())
                .disabled(adding)
                .accessibilityIdentifier("order.number.action")
            }
            .padding(.leading, 14)
            .padding(.trailing, 6)
            .padding(.vertical, 6)
            .frame(minHeight: 50)
            .background(Brand.yellowSoft.opacity(0.55), in: shape)
            .overlay(shape.strokeBorder(ExperimentalPalette.ochre.opacity(numberFocused ? 0.8 : 0.45), lineWidth: 1))
            .contentShape(shape)
            .onTapGesture { numberFocused = true }
            if let problem {
                HStack(alignment: .firstTextBaseline, spacing: 6) {
                    Image(systemName: "exclamationmark.circle").accessibilityHidden(true)
                    Text(problem).fixedSize(horizontal: false, vertical: true)
                }
                .font(.footnote)
                .foregroundStyle(Brand.warning)
                .accessibilityElement(children: .combine)
                .onAppear { AccessibilityNotification.Announcement(problem).post() }
            }
        }
        .animation(reduceMotion ? nil : .easeOut(duration: 0.2), value: typed)
        .animation(reduceMotion ? nil : .easeOut(duration: 0.2), value: problem)
    }

    private func paste() {
        DeliveryAnalytics.shared.action("parcel-paste")
        guard let value = Clipboard.string?.trimmingCharacters(in: .whitespacesAndNewlines), !value.isEmpty else {
            problem = localizer.text("add.pasteFailed")
            return
        }
        problem = nil
        number = value
        numberFocused = true
    }

    /// Adds the number at once when Add would save it as it stands; otherwise Add opens on the order with the text.
    private func add() {
        guard let order, !adding else { return }
        let text = number.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !text.isEmpty else { return }
        switch OrderNumberEntry.reading(text, demo: store.isDemo) {
        case .sheet:
            numberFocused = false
            needsAdd(order, text)
        case .direct(let trackingNumber, let carrier, let trackingURL):
            numberFocused = false
            adding = true
            problem = nil
            Task {
                do {
                    // A number added as it stands: its shape named the carrier.
                    let parcel = try await store.add(
                        trackingNumber: trackingNumber, label: order.label, carrier: carrier, trackingURL: trackingURL,
                        dpdPostcode: nil, orderID: order.id,
                        carrierFrom: carrier == .unknown ? CreatePackageRequestCarrierFrom.none : .format
                    )
                    added(parcel.id)
                } catch where error.isCancellation {
                } catch {
                    problem = localizer.errorMessage(error)
                }
                adding = false
            }
        }
    }

    private func change(_ order: ParcelOrder, label: String, note: String?) {
        Task {
            do { try await store.changeOrder(order.id, label: label, note: note) }
            catch where error.isCancellation {}
            catch { failure = localizer.text("order.failed") }
        }
    }

    /// Whether the keyboard reaches the page: its screen is in front, and nothing stands over the page.
    private var keyboard: Bool {
        keyboardInFront && !renaming && !editingNote && !deleting && failure == nil
    }

    /// The keys of the ••• menu's items that have one, as a parcel's page has them.
    private var keys: some View {
        KeyboardShortcuts {
            if let order {
                ForEach(OrderMenuItem.menu(for: order, onCard: false).joined().filter { $0.shortcut != nil }, id: \.self) { item in
                    Button(localizer.text(item.titleKey, item.titleValues)) { chose(item, on: order) }
                        .keyboardShortcut(item.shortcut)
                        .disabled(working)
                }
            }
        }
    }

    private func chose(_ item: OrderMenuItem, on order: ParcelOrder) {
        switch item {
        case .open: break
        case .rename:
            editedName = order.label
            renaming = true
        case .note: editingNote = true
        case .archive:
            // The list offers its Undo, as for a parcel's.
            run("order.archiveFailed") {
                try await store.archiveOrder(order.id)
                leave()
            }
        case .restore:
            run("order.restoreFailed") {
                try await store.restoreOrder(order.id)
                leave()
                AccessibilityNotification.Announcement(localizer.text("app.restoredAnnouncement", ["name": order.label])).post()
            }
        case .delete: deleting = true
        case .shopPage: openShopPage(order)
        }
    }

    /// Opens the shop's order page Peek keeps for the order in the reader's browser, as a parcel's page does: read now
    /// and forgotten once opened; a failure says the page couldn't be opened.
    private func openShopPage(_ order: ParcelOrder) {
        failure = nil
        Task {
            do {
                try await ShopOrderPage.open(.order, shop: order.fromShop, read: { try await store.shopPage(for: order) },
                                             browse: { await openURL.taking($0) })
            } catch where error.isCancellation {
            } catch {
                failure = localizer.text("shopPage.failed")
            }
        }
    }

    /// Deletes the order for good, once asked, and closes the page; one the service could not delete stays, and the
    /// page says so.
    private func delete(_ order: ParcelOrder) {
        guard !working else { return }
        working = true
        Task {
            let deleted = await store.removeOrder(order.id)
            working = false
            if deleted {
                leave()
                AccessibilityNotification.Announcement(localizer.text("app.deletedToast", ["name": order.label])).post()
            } else {
                failure = localizer.text("order.deleteFailed")
            }
        }
    }

    /// Runs an archive or a restore; a failure is said in `fallback`'s words, unless the app words that refusal itself.
    private func run(_ fallback: String, _ work: @escaping () async throws -> Void) {
        guard !working else { return }
        working = true
        Task {
            do { try await work() }
            catch where error.isCancellation {}
            catch { failure = localizer.errorMessage(error, fallback: fallback) }
            working = false
        }
    }
}

/// An order's note, text alone: the parcel note sheet's heading, field and buttons, without files. An emptied note is
/// deleted.
struct OrderNoteSheet: View {
    let order: ParcelOrder
    let save: (_ note: String?) async throws -> Void

    @EnvironmentObject private var localizer: Localizer
    @Environment(\.dismiss) private var dismiss
    @State private var draft: String
    @State private var saving = false
    @State private var failed = false
    @State private var contentHeight: CGFloat = 420
    @State private var detent = PresentationDetent.large
    @FocusState private var writing: Bool

    init(order: ParcelOrder, save: @escaping (_ note: String?) async throws -> Void) {
        self.order = order
        self.save = save
        _draft = State(initialValue: order.note ?? "")
    }

    private var existing: Bool { order.note?.nonEmpty != nil }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 14) {
                heading
                field
                if failed {
                    HStack(alignment: .firstTextBaseline, spacing: 8) {
                        Image(systemName: "exclamationmark.circle").accessibilityHidden(true)
                        Text(localizer.text("note.failed")).fixedSize(horizontal: false, vertical: true)
                        Spacer(minLength: 0)
                    }
                    .font(.footnote)
                    .foregroundStyle(Brand.warning)
                    .padding(12)
                    .background(Brand.warningSoft.opacity(0.6), in: RoundedRectangle(cornerRadius: 12, style: .continuous))
                    .onAppear { AccessibilityNotification.Announcement(localizer.text("note.failed")).post() }
                }
                saveButton
                if existing { deleteButton }
            }
            .padding(.horizontal, 22)
            .padding(.top, 24)
            .padding(.bottom, 18)
            .frame(maxWidth: 560)
            .frame(maxWidth: .infinity)
            .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { contentHeight = $0 }
        }
        .scrollBounceBehavior(.basedOnSize)
        .scrollDismissesKeyboard(.interactively)
        .sheetGround()
        .tint(Brand.ink)
        .environment(\.locale, localizer.language.locale)
        .fittedSheet(height: contentHeight, detent: $detent)
        .presentationDragIndicator(.visible)
        .presentationBackground(Brand.sheet)
        .interactiveDismissDisabled(saving)
        .onChange(of: draft) { _, typed in
            if typed.count > ParcelOrders.noteLimit { draft = String(typed.prefix(ParcelOrders.noteLimit)) }
            failed = false
        }
        .task {
            try? await Task.sleep(for: .milliseconds(350))
            writing = true
        }
    }

    private var heading: some View {
        HStack(alignment: .top, spacing: 16) {
            VStack(alignment: .leading, spacing: 2) {
                Text(order.label)
                    .font(.footnote)
                    .foregroundStyle(Brand.secondaryText)
                    .lineLimit(2)
                Text(localizer.text("note.title"))
                    .font(.title2.weight(.semibold))
                    .fixedSize(horizontal: false, vertical: true)
                    .accessibilityAddTraits(.isHeader)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            Button { dismiss() } label: {
                Image(systemName: "xmark")
                    .font(.system(size: 13, weight: .semibold))
                    .frame(width: 36, height: 36)
                    .background(Brand.sheetButton, in: Circle())
                    .frame(width: 44, height: 44)
                    .contentShape(Circle())
            }
            .buttonStyle(.plain)
            .keyboardShortcut(.cancelAction)
            .disabled(saving)
            .accessibilityLabel(localizer.text("common.close"))
        }
    }

    private var field: some View {
        let shape = RoundedRectangle(cornerRadius: 14, style: .continuous)
        return TextField(text: $draft, prompt: Text(localizer.text("note.placeholder")).foregroundStyle(Brand.secondaryText),
                         axis: .vertical) {
            Text(localizer.text("note.fieldNamed", ["name": order.label]))
        }
        .drawnField()
        .font(.body)
        .lineLimit(5...14)
        .focused($writing)
        .padding(.horizontal, 14)
        .padding(.vertical, 12)
        .frame(minHeight: 130, alignment: .topLeading)
        .background(Brand.raised, in: shape)
        .overlay(shape.strokeBorder(writing ? ExperimentalPalette.ochre : Brand.sheetLine(0.6), lineWidth: writing ? 1.5 : 1))
        .contentShape(shape)
        .onTapGesture { writing = true }
        .accessibilityIdentifier("order.note")
    }

    private var saveButton: some View {
        Button { send(draft) } label: {
            HStack(spacing: 9) {
                if saving { ProgressView().tint(Brand.onAccent) }
                Text(localizer.text("note.save")).multilineTextAlignment(.center)
            }
            .font(.headline)
            .foregroundStyle(Brand.onAccent)
            .padding(.horizontal, 20)
            .padding(.vertical, 13)
            .frame(maxWidth: .infinity, minHeight: 50)
            .background(Brand.accent, in: RoundedRectangle(cornerRadius: 16, style: .continuous))
            .contentShape(RoundedRectangle(cornerRadius: 16, style: .continuous))
        }
        .buttonStyle(TactileButtonStyle())
        .keyboardShortcut(.return, modifiers: .command)
        .disabled(saving)
        .accessibilityIdentifier("order.note.save")
    }

    private var deleteButton: some View {
        Button(role: .destructive) { send("") } label: {
            Text(localizer.text("note.delete"))
                .font(.body.weight(.medium))
                .foregroundStyle(Brand.warning)
                .frame(maxWidth: .infinity, minHeight: 44)
                .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .disabled(saving)
    }

    private func send(_ text: String) {
        guard !saving else { return }
        var edit = ParcelOrderEdit(order)
        edit.note = text
        edit.limit()
        saving = true
        failed = false
        Task {
            do {
                try await save(edit.change.note)
                dismiss()
            } catch where error.isCancellation {
            } catch {
                failed = true
            }
            saving = false
        }
    }
}
