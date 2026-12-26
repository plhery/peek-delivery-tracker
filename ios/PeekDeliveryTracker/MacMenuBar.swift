#if os(macOS)
import AppKit
import SwiftUI

/// Peek in the menu bar: the next deliveries and what to do with them, whether the window is open or not.
enum MenuBarExtraSettings {
    /// Whether the menu bar shows Peek: on until the person turns it off. While it does, closing the window leaves
    /// Peek running there.
    static let shownKey = "sdt.menuBar.shown.v1"
    static var shown: Bool { UserDefaults.standard.object(forKey: shownKey) as? Bool ?? true }

    /// The parcels it lists, the most pressing first.
    static let parcelLimit = 5

    /// How often it reads the deliveries again while nothing else does.
    static let refreshInterval: Duration = .seconds(15 * 60)

    /// The eyes of the mark, in the menu bar's colour.
    static let icon: NSImage = {
        let bounds = PeekMarkArtwork.eyesBounds
        let scale = 12 / bounds.height
        let size = CGSize(width: (bounds.width * scale).rounded(.up), height: 12)
        let image = NSImage(size: size, flipped: true) { _ in
            guard let context = NSGraphicsContext.current?.cgContext else { return false }
            context.scaleBy(x: scale, y: scale)
            context.translateBy(x: -bounds.minX, y: -bounds.minY)
            PeekMarkArtwork.drawEyes(in: context)
            return true
        }
        image.isTemplate = true
        image.accessibilityDescription = "Peek"
        return image
    }()
}

/// What the menu bar asks of the deliveries in the window: a parcel to show, or Add.
enum MenuBarRequest: Equatable {
    case parcel(UUID)
    case add(FirstParcelRequest)
}

extension Notification.Name {
    static let didMakeMenuBarRequest = Notification.Name("SDTDidMakeMenuBarRequest")
    static let didReceiveParcelNotification = Notification.Name("SDTDidReceiveParcelNotification")
}

/// The menu bar's request, kept until the deliveries take it: the window may have to open first.
@MainActor
enum MenuBarRequests {
    private static var pending: MenuBarRequest?

    static var isPending: Bool { pending != nil }

    static func send(_ request: MenuBarRequest) {
        pending = request
        NotificationCenter.default.post(name: .didMakeMenuBarRequest, object: nil)
    }

    static func consume() -> MenuBarRequest? {
        defer { pending = nil }
        return pending
    }
}

/// Peek in the Dock while it stays in the menu bar: there with its menus while the window or Settings is open, and
/// gone once the last of them closes, so only the menu bar's eyes show. Without the eyes, closing the window quits
/// Peek, and it never leaves the Dock.
@MainActor
enum MenuBarDock {
    /// The windows that keep Peek in the Dock: the window and Settings, on screen or minimized into the Dock. Not the
    /// menu bar's panel, a sheet or an alert.
    static func keepsDock(_ window: NSWindow) -> Bool {
        window.styleMask.contains(.titled) && !(window is NSPanel) && window.sheetParent == nil
    }

    /// Opens the window from wherever Peek is asked to: the menu bar, a notification, a service or a shortcut.
    static func showWindow(_ openWindow: OpenWindowAction? = nil) {
        enter()
        (openWindow ?? TrackWithPeek.openWindow)?(id: MacWindow.id)
        NSApp.activate()
    }

    /// Back in the Dock and in front, before a window opens. Peek comes forward as the Dock's apps do, so the menu bar
    /// shows its menus: an app still out of the Dock when it came forward leaves the menu bar to the app before it.
    static func enter() {
        waitingAtLogin = false
        guard NSApp.activationPolicy() != .regular else { return }
        NSApp.setActivationPolicy(.regular)
        if NSApp.isActive { NSApp.deactivate() }
        NSApp.activate()
    }

    /// A window closed: once none is left, Peek waits in the menu bar alone.
    static func closed(_ window: NSWindow) {
        guard MenuBarExtraSettings.shown, keepsDock(window) else { return }
        // The closing window is still listed until the close ends.
        DispatchQueue.main.async {
            guard MenuBarExtraSettings.shown, NSApp.activationPolicy() == .regular,
                  !NSApp.windows.contains(where: { $0 !== window && keepsDock($0) && ($0.isVisible || $0.isMiniaturized) })
            else { return }
            NSApp.setActivationPolicy(.accessory)
        }
    }

    /// A window showed, however it was opened: Peek comes back to the Dock.
    static func shown(_ window: NSWindow) {
        guard NSApp.activationPolicy() == .accessory, keepsDock(window), window.isVisible else { return }
        // Shown by the launch, not asked for: it stays out of sight.
        if waitingAtLogin {
            window.orderOut(nil)
            return
        }
        enter()
    }

    /// Opened at login and not opened since. Opening Peek from the menu bar, a notification, a service, Finder or
    /// Spotlight goes through `enter`, which ends this.
    private static var waitingAtLogin = false

    /// Opened at login: Peek waits in the menu bar, and the window the launch shows stays out of sight until Peek is
    /// opened. The panel reads the deliveries itself.
    static func startInMenuBar() {
        waitingAtLogin = true
        NSApp.setActivationPolicy(.accessory)
        for window in NSApp.windows where keepsDock(window) && window.isVisible { window.orderOut(nil) }
    }

    /// The eyes were taken out of the menu bar: Peek goes back to the Dock, where it can be found and quit.
    static func menuBarRemoved() {
        guard NSApp.activationPolicy() == .accessory else { return }
        NSApp.setActivationPolicy(.regular)
    }
}

/// Whether Peek is in front: the app the person is using, with its window on screen. A window left open behind other
/// apps, on another Space or covered stays active for SwiftUI, so its lists are read again every few minutes rather
/// than every 30 seconds (`ListPolling`), and at once as Peek comes back to the front.
@MainActor
enum MacFront {
    static var isInFront: Bool {
        NSApp.isActive && NSApp.windows.contains {
            MenuBarDock.keepsDock($0) && $0.isVisible && $0.occlusionState.contains(.visible)
        }
    }

    /// The window or Settings is open, on screen or not.
    static var windowOpen: Bool {
        NSApp.windows.contains { MenuBarDock.keepsDock($0) && ($0.isVisible || $0.isMiniaturized) }
    }

    /// Returns as soon as Peek is in front, after `limit` at the latest, or when the task is cancelled.
    static func wait(upTo limit: Duration) async {
        guard !isInFront else { return }
        let changes = AsyncStream<Void> { continuation in
            let center = NotificationCenter.default
            let observers = [NSApplication.didBecomeActiveNotification, NSWindow.didChangeOcclusionStateNotification]
                .map { center.addObserver(forName: $0, object: nil, queue: .main) { _ in continuation.yield() } }
            let timeout = Task {
                try? await Task.sleep(for: limit)
                continuation.finish()
            }
            continuation.onTermination = { _ in
                timeout.cancel()
                for observer in observers { center.removeObserver(observer) }
            }
        }
        for await _ in changes where isInFront { return }
    }
}

extension ParcelStore {
    /// Keeps the menu bar's deliveries current, with the window closed too: they are read again every 15 minutes and
    /// when a parcel's notification comes in, from the list the window reads. That asks no carrier, so it spends none
    /// of the signed checks, and it isn't a look at the parcels: the service checks them no sooner for it. The
    /// notification brings an open window's list up to date too, behind other apps as well, where the list is read
    /// only every few minutes. Without an account, a parcel's link notification has that parcel read the same way
    /// (`readNotifiedLink`). Import from shops' sites due are read every hour as on opening (`ShopFinds`), in a page
    /// of their own the size of an iPhone's, while Peek runs in the menu bar; they add the new packages on their way, and
    /// what they added or couldn't waits on the parcel list.
    func keepMenuBarCurrent() {
        Task { [weak self] in
            while !Task.isCancelled {
                try? await Task.sleep(for: MenuBarExtraSettings.refreshInterval)
                guard let self else { return }
                if MenuBarExtraSettings.shown { await self.load(hidden: true) }
            }
        }
        Task { [weak self] in
            for await _ in NotificationCenter.default.notifications(named: .didReceiveParcelNotification) {
                guard let self else { return }
                if MenuBarExtraSettings.shown || MacFront.windowOpen { await self.load(hidden: true) }
            }
        }
        Task {
            await ShopFinds.shared.readFromMenuBar(self, when: { MenuBarExtraSettings.shown }) { read in
                if read.page == nil { read.page = WebKitShopPage(owner: read) }
            }
        }
    }
}

/// "Track with Peek" in the Services menu: text or a link chosen in another app opens Add with it, as a drop does,
/// in front of the deliveries.
@MainActor
final class TrackWithPeek: NSObject {
    static let shared = TrackWithPeek()

    /// Opens the window when it is closed. The menu bar's eyes keep it while they show; without them, closing the
    /// window quits Peek, and the service opens it again with the window.
    static var openWindow: OpenWindowAction?

    /// The service's message (`NSMessage` in Info.plist).
    @objc func trackParcel(_ pasteboard: NSPasteboard, userData: String?, error: AutoreleasingUnsafeMutablePointer<NSString?>) {
        let items = (pasteboard.pasteboardItems ?? []).compactMap { $0.string(forType: .string) ?? $0.string(forType: .URL) }
        let text = items.joined(separator: "\n").trimmingCharacters(in: .whitespacesAndNewlines)
        guard !text.isEmpty else { return }
        // With no number in it, Add opens with the text all the same, and says what it found.
        MenuBarRequests.send(.add(FirstParcelRequest.drop(items) ?? .paste(String(text.prefix(FirstParcelRequest.pasteLimit)))))
        MenuBarDock.showWindow()
    }
}

/// Peek's eyes in the menu bar, which keep the way to the window for the Services menu.
struct MenuBarLabel: View {
    @Environment(\.openWindow) private var openWindow

    var body: some View {
        Image(nsImage: MenuBarExtraSettings.icon)
            .onAppear { TrackWithPeek.openWindow = openWindow }
    }
}

/// What opens from Peek's place in the menu bar: up to five parcels on their way, as the widget orders them, then
/// Paste, Add and Refresh, then the window, Settings and Quit.
struct MenuBarPanel: View {
    @EnvironmentObject private var store: ParcelStore
    @EnvironmentObject private var session: SessionStore
    @EnvironmentObject private var localizer: Localizer
    @Environment(\.openWindow) private var openWindow
    @Environment(\.openSettings) private var openSettings
    @Environment(\.dismiss) private var dismiss
    @State private var refreshError: String?

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            deliveries
            Divider().padding(.vertical, 5).padding(.horizontal, 9)
            Group {
                command(localizer.text("menuBar.paste"), shortcut: KeyboardShortcut("v", modifiers: .command), action: paste)
                command(localizer.text("app.addParcel"), shortcut: MenuKey.add) { open(.add(.type)) }
            }
            .disabled(!followsParcels)
            command(localizer.text("app.refresh"), shortcut: MenuKey.refresh, busy: store.refreshing, action: refresh)
                .disabled(!followsParcels || store.refreshing)
            if let refreshError {
                Text(refreshError)
                    .font(.caption)
                    .foregroundStyle(Brand.warning)
                    .fixedSize(horizontal: false, vertical: true)
                    .padding(.horizontal, 9)
                    .padding(.vertical, 3)
            }
            Divider().padding(.vertical, 5).padding(.horizontal, 9)
            command(localizer.text("menuBar.open"), action: showWindow)
            command(localizer.text("menuBar.settings"), shortcut: MenuKey.account) {
                dismiss()
                MenuBarDock.enter()
                openSettings()
            }
            command(localizer.text("menuBar.quit"), shortcut: KeyboardShortcut("q", modifiers: .command)) {
                NSApp.terminate(nil)
            }
        }
        // As tall as its lines: the panel's window follows it rather than squeezing them.
        .fixedSize(horizontal: false, vertical: true)
        .padding(5)
        .frame(width: 300)
        // Each time it opens: the list, as the window reads it. Opened at login, Peek has not shown the window, which
        // reopens the saved session: the panel does.
        .onAppear {
            Task {
                if case .loading = session.state { await session.bootstrap() }
                await store.load()
            }
        }
    }

    /// The parcels it lists: those out for delivery first, as the widget picks them, then the others, the most
    /// pressing first.
    private var parcels: ArraySlice<DeliveryWidgetParcel> {
        let next = store.nextDeliveries
        return (next.filter(\.isOutForDelivery) + next.filter { !$0.isOutForDelivery }).prefix(MenuBarExtraSettings.parcelLimit)
    }

    /// What the truck of a parcel out for delivery stands for, as the app words it: to the door, or to a pickup point.
    private func round(_ parcel: DeliveryWidgetParcel) -> String { parcel.stage?.status ?? localizer.text("stage.out_for_delivery") }

    /// Someone signed in, the demo, or the parcels this Mac follows without an account.
    private var followsParcels: Bool { session.isAuthenticated || session.isGuest }

    /// The window asks to sign in.
    private var signedOut: Bool {
        switch session.state {
        case .signedOut, .unconfigured: true
        default: false
        }
    }

    @ViewBuilder private var deliveries: some View {
        if followsParcels {
            Text(localizer.text("app.onTheWaySection"))
                .font(.system(size: 11, weight: .semibold))
                .foregroundStyle(Brand.secondaryText)
                .padding(.horizontal, 9)
                .padding(.top, 3)
                .padding(.bottom, 4)
                .accessibilityAddTraits(.isHeader)
            if parcels.isEmpty {
                Text(localizer.text("app.noneOnWay"))
                    .foregroundStyle(Brand.secondaryText)
                    .padding(.horizontal, 9)
                    .padding(.vertical, 3)
            }
            ForEach(parcels) { parcel in
                MenuBarItem(action: { open(.parcel(parcel.id)) }) {
                    HStack(spacing: 8) {
                        Image(systemName: parcel.isOutForDelivery ? "box.truck.fill" : "shippingbox")
                            .foregroundStyle(.secondary)
                            .frame(width: 20)
                            // The truck is the only sign a parcel is out for delivery, unless its line says so.
                            .accessibilityLabel(round(parcel))
                            .accessibilityHidden(!parcel.isOutForDelivery || parcel.detail == round(parcel))
                        VStack(alignment: .leading, spacing: 1) {
                            Text(parcel.label).lineLimit(1)
                            Text([parcel.detail.openingLine(in: localizer.language.locale), parcel.carrier].joined(separator: " · "))
                                .font(.caption)
                                .foregroundStyle(.secondary)
                                .lineLimit(1)
                        }
                    }
                    .padding(.vertical, 2)
                }
            }
        } else if signedOut {
            command(localizer.text("arrival.signInTitle"), action: showWindow)
        }
    }

    private func command(
        _ title: String,
        shortcut: KeyboardShortcut? = nil,
        busy: Bool = false,
        action: @escaping () -> Void
    ) -> some View {
        MenuBarItem(shortcut: shortcut, action: action) {
            HStack {
                Text(title)
                Spacer(minLength: 16)
                if busy {
                    ProgressView().controlSize(.mini)
                } else if let shortcut {
                    Text(shortcut.glyphs).foregroundStyle(.secondary)
                }
            }
        }
    }

    /// Paste reads the clipboard once it is clicked, as the window's Paste does, and opens Add with what it holds.
    private func paste() {
        DeliveryAnalytics.shared.action("parcel-paste")
        open(.add(.paste(Clipboard.string ?? "")))
    }

    private func refresh() {
        refreshError = nil
        Task {
            do {
                if case .completed(.failed(let message)) = try await store.refreshAll() { refreshError = message }
            } catch where error.isCancellation {
            } catch {
                refreshError = localizer.errorMessage(error)
            }
        }
    }

    private func open(_ request: MenuBarRequest) {
        MenuBarRequests.send(request)
        showWindow()
    }

    /// Closes the panel, as a menu closes once something is chosen, and brings the window forward.
    private func showWindow() {
        dismiss()
        MenuBarDock.showWindow(openWindow)
    }
}

/// A line of the panel, which highlights under the pointer as a menu's item does.
private struct MenuBarItem<Label: View>: View {
    var shortcut: KeyboardShortcut?
    let action: () -> Void
    @ViewBuilder let label: () -> Label
    @Environment(\.isEnabled) private var isEnabled
    @State private var hovering = false

    var body: some View {
        let highlighted = hovering && isEnabled
        Button(action: action) {
            label()
                .padding(.horizontal, 9)
                .padding(.vertical, 3)
                .frame(maxWidth: .infinity, minHeight: 22, alignment: .leading)
                // Its quieter words are the app's secondary grey, and white over the highlight.
                .foregroundStyle(
                    highlighted ? AnyShapeStyle(Color.white) : isEnabled ? AnyShapeStyle(.primary) : AnyShapeStyle(.tertiary),
                    highlighted ? AnyShapeStyle(Color.white.opacity(0.85)) : isEnabled ? AnyShapeStyle(Brand.secondaryText) : AnyShapeStyle(.tertiary)
                )
                .background(
                    highlighted ? Color(nsColor: .selectedContentBackgroundColor) : .clear,
                    in: RoundedRectangle(cornerRadius: 5, style: .continuous)
                )
                .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .onHover { hovering = $0 }
        .keyboardShortcut(shortcut)
    }
}

private extension KeyboardShortcut {
    /// The shortcut as a menu writes it, such as ⌘R.
    var glyphs: String {
        var text = ""
        if modifiers.contains(.control) { text += "⌃" }
        if modifiers.contains(.option) { text += "⌥" }
        if modifiers.contains(.shift) { text += "⇧" }
        if modifiers.contains(.command) { text += "⌘" }
        return text + String(key.character).uppercased()
    }
}
#endif
