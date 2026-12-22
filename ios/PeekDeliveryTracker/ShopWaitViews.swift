import SwiftUI

/// The page an id on the deliveries' navigation opens when it is not a parcel's.
enum PendingPage: Hashable {
    case order, shopWait

    /// The screen its page counts as, apart from a parcel's.
    var screen: String { self == .order ? "order" : "shop-wait" }

    /// The screen to count for the navigation's `screen`: a page opened as a parcel's counts as its own when it is
    /// an order's or a wait's.
    static func screen(_ screen: String, opened: PendingPage?) -> String {
        screen == "parcel" ? opened?.screen ?? screen : screen
    }
}

/// The parcels the reader waits for a shop to ship, under the parcels on their way: a card each, drawn as a parcel's,
/// as the web's `ShopWaitCards` draws them. Nothing while the first read of the list is on its way.
struct ShopWaitCards: View {
    /// The waits the list's search and filters leave.
    let waits: [ShopWait]
    let transition: Namespace.ID
    /// The page shown beside the list.
    var selected: UUID?
    let onOpen: (ShopWait) -> Void

    @EnvironmentObject private var store: ParcelStore
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        if !waits.isEmpty, !(store.loading && store.parcels.isEmpty) {
            ForEach(waits) { wait in
                ShopWaitCard(wait: wait, transition: transition, selected: selected == wait.id) { onOpen(wait) }
                    .transition(.opacity.combined(with: .scale(scale: 0.97)))
            }
            .animation(reduceMotion ? nil : .snappy(duration: 0.32), value: waits.map(\.id))
        }
    }
}

extension CarrierVisualIdentity {
    /// A shop wait's card and page: its platform's colours and livery, and its name where a carrier's stands.
    static func of(_ wait: ShopWait) -> CarrierVisualIdentity {
        CarrierVisualIdentity(platform: wait.platform.rawValue, name: wait.platformName)
    }
}

/// A parcel a shop hasn't shipped yet, as a parcel's card: the platform's truck and name, the wait's name, and whether
/// Peek still waits. Until when, and stopping, are on its page.
struct ShopWaitCard: View {
    let wait: ShopWait
    let transition: Namespace.ID
    var selected = false
    let onOpen: () -> Void

    @EnvironmentObject private var localizer: Localizer

    var body: some View {
        let text = ShopWaitCardText(wait, localizer: localizer)
        let identity = CarrierVisualIdentity.of(wait)
        PendingParcelCard(
            id: wait.id, identity: identity, transition: transition, selected: selected, name: text.title,
            status: text.state, onOpen: onOpen
        ) {
            CarrierFleetMark(identity: identity)
        } trailing: {
            EmptyView()
        }
        .accessibilityIdentifier("deliveries.shopWait")
    }
}

/// A shop wait's page, built from a parcel's: its card in the platform's colours, with the platform's truck and name,
/// the wait's name, the shop, whether Peek still asks and until when, and the empty track; under it, one quiet row
/// that stops waiting, or removes the wait once Peek stopped. The wait cannot be renamed, and its link never leaves
/// the server.
struct ShopWaitPage: View {
    let waitID: UUID
    let transition: Namespace.ID
    let besideList: Bool
    /// Back to the list, off it or from beside it.
    let leave: () -> Void

    @EnvironmentObject private var store: ParcelStore
    @EnvironmentObject private var localizer: Localizer

    private var wait: ShopWait? { store.shopWaits.waits.first { $0.id == waitID } }

    var body: some View {
        ParcelPageFrame(id: waitID, transition: transition, title: localizer.text("detail.label"), besideList: besideList) {
            if let wait {
                let text = ShopWaitCardText(wait, localizer: localizer)
                hero(wait, text: text)
                Divider().overlay(Brand.separator)
                Button { remove(wait) } label: {
                    Text(text.action)
                        .font(.body.weight(.medium))
                        .foregroundStyle(Brand.inkSoft)
                        .frame(maxWidth: .infinity, minHeight: 44)
                        .contentShape(Rectangle())
                }
                .buttonStyle(TactileButtonStyle())
                .accessibilityIdentifier("shopWait.remove")
            }
        }
        .toolbar {
            if let wait {
                ToolbarItem(placement: .topBarTrailing) {
                    Menu {
                        Button(ShopWaitCardText(wait, localizer: localizer).action, systemImage: wait.expired ? "trash" : "xmark",
                               role: .destructive) { remove(wait) }
                    } label: {
                        Image(systemName: "ellipsis")
                    }
                    .accessibilityLabel(localizer.text("detail.parcelActions"))
                    #if os(macOS)
                    .menuIndicator(.hidden)
                    #endif
                }
            }
        }
        // Gone from the list, stopped or shipped, the page goes with it.
        .onChange(of: wait == nil) { _, gone in if gone { leave() } }
    }

    private func hero(_ wait: ShopWait, text: ShopWaitCardText) -> some View {
        let identity = CarrierVisualIdentity.of(wait)
        return VStack(alignment: .leading, spacing: 16) {
            CarrierFleetMark(identity: identity)
            VStack(alignment: .leading, spacing: 6) {
                Text(text.title)
                    .font(.title2.weight(.semibold))
                    .foregroundStyle(Brand.ink)
                    .fixedSize(horizontal: false, vertical: true)
                    .accessibilityAddTraits(.isHeader)
                if let shop = wait.shopName?.nonEmpty {
                    Text(localizer.text("parcel.sender", ["sender": shop]))
                        .font(.caption)
                        .foregroundStyle(Brand.secondaryText)
                }
                VStack(alignment: .leading, spacing: 3) {
                    Text(text.state)
                        .font(.subheadline)
                        .foregroundStyle(identity.ink)
                    if let hint = text.hint {
                        Text(hint)
                            .font(.caption)
                            .foregroundStyle(identity.ink.opacity(0.7))
                    }
                }
                .fixedSize(horizontal: false, vertical: true)
                .accessibilityElement(children: .combine)
            }
            ExperimentalJourneyRail(stage: nil, tint: identity.ink.opacity(0.45), compact: true, empty: true)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .parcelPageCard(identity.surface)
    }

    /// Stops the wait at once and closes the page.
    private func remove(_ wait: ShopWait) {
        Task { await store.removeShopWait(wait.id) }
        leave()
    }
}
