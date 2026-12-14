#if os(iOS)
import UIKit
typealias PlatformApplication = UIApplication
typealias PlatformApplicationDelegate = UIApplicationDelegate
#else
import AppKit
typealias PlatformApplication = NSApplication
typealias PlatformApplicationDelegate = NSApplicationDelegate
#endif
import UserNotifications

extension Notification.Name {
    static let didReceiveAPNSToken = Notification.Name("SDTDidReceiveAPNSToken")
    static let didFailToReceiveAPNSToken = Notification.Name("SDTDidFailToReceiveAPNSToken")
    static let didOpenParcelNotification = Notification.Name("SDTDidOpenParcelNotification")
    static let didOpenLinkNotification = Notification.Name("SDTDidOpenLinkNotification")
    /// A notification about a parcel followed through its link reached the running app (its link's id is the object):
    /// shown over the app, or on a Mac, any that came in. The parcel is read at once (`ParcelStore.readNotifiedLink`).
    static let didReceiveLinkNotification = Notification.Name("SDTDidReceiveLinkNotification")
    static let didOpenFriendNotification = Notification.Name("SDTDidOpenFriendNotification")
    static let didReceiveFriendActivity = Notification.Name("SDTDidReceiveFriendActivity")
}

@MainActor
final class AppDelegate: NSObject, PlatformApplicationDelegate, UNUserNotificationCenterDelegate {
    static private(set) var currentDeviceToken: String?
    /// How many times this launch Apple said it could give no token: a wait for one ends at the next.
    static private(set) var deviceTokenFailures = 0
    static private(set) var pendingParcelID: UUID?
    static private(set) var pendingFriendID: UUID?
    /// A notification about a parcel followed through its link without an account, tapped before the app could open it.
    static private(set) var pendingLinkID: String?

    static func consumePendingFriendID() -> UUID? {
        defer { pendingFriendID = nil }
        return pendingFriendID
    }

    static func clearDeviceToken() {
        currentDeviceToken = nil
    }

    static func consumePendingParcelID() -> UUID? {
        defer { pendingParcelID = nil }
        return pendingParcelID
    }

    static func consumePendingLinkID() -> String? {
        defer { pendingLinkID = nil }
        return pendingLinkID
    }

    /// Has the deliveries list open the parcel, now or once it shows.
    static func openParcel(_ parcelID: UUID) {
        pendingParcelID = parcelID
        NotificationCenter.default.post(name: .didOpenParcelNotification, object: parcelID)
    }

    #if os(iOS)
    func application(
        _ application: UIApplication,
        didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]? = nil
    ) -> Bool {
        UNUserNotificationCenter.current().delegate = self
        // The app runs in scenes, so UIKit never calls applicationDidBecomeActive: the badge goes each time a window
        // comes to the front, a return from the background included.
        NotificationCenter.default.addObserver(
            self, selector: #selector(sceneDidActivate), name: UIScene.didActivateNotification, object: nil
        )
        return true
    }

    @objc private func sceneDidActivate(_ notification: Notification) {
        UNUserNotificationCenter.current().setBadgeCount(0)
    }
    #else
    func applicationWillFinishLaunching(_ notification: Notification) {
        // One window: no window tabs, and none of their items in the View and Window menus.
        NSWindow.allowsAutomaticWindowTabbing = false
    }

    func applicationDidFinishLaunching(_ notification: Notification) {
        UNUserNotificationCenter.current().delegate = self
        UNUserNotificationCenter.current().setBadgeCount(0)
        NSApp.servicesProvider = TrackWithPeek.shared
        let center = NotificationCenter.default
        center.addObserver(self, selector: #selector(windowWillClose), name: NSWindow.willCloseNotification, object: nil)
        for name in [NSWindow.didBecomeKeyNotification, NSWindow.didChangeOcclusionStateNotification] {
            center.addObserver(self, selector: #selector(windowDidShow), name: name, object: nil)
        }
        // Opened at login, Peek waits in the menu bar, out of the Dock.
        if MenuBarExtraSettings.shown && Self.launchedAtLogin {
            MenuBarDock.startInMenuBar()
        }
    }

    @objc private func windowWillClose(_ notification: Notification) {
        if let window = notification.object as? NSWindow { MenuBarDock.closed(window) }
    }

    @objc private func windowDidShow(_ notification: Notification) {
        if let window = notification.object as? NSWindow { MenuBarDock.shown(window) }
    }

    func applicationDidBecomeActive(_ notification: Notification) {
        UNUserNotificationCenter.current().setBadgeCount(0)
    }

    /// With Peek in the menu bar, closing the window leaves it running there, out of the Dock.
    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool {
        !MenuBarExtraSettings.shown
    }

    /// Peek opened again from Finder, Spotlight or the Dock while it waits in the menu bar: the window opens.
    func applicationShouldHandleReopen(_ sender: NSApplication, hasVisibleWindows: Bool) -> Bool {
        if !hasVisibleWindows { MenuBarDock.showWindow() }
        return true
    }

    /// Every notification that reaches the running app, in front or not: one about an account's parcel brings the menu
    /// bar's deliveries up to date, and one about a parcel followed through its link has that parcel read at once.
    func application(_ application: NSApplication, didReceiveRemoteNotification userInfo: [String: Any]) {
        switch NativeRoute(remoteNotification: userInfo) {
        case .parcel: NotificationCenter.default.post(name: .didReceiveParcelNotification, object: nil)
        case .link(let linkID): NotificationCenter.default.post(name: .didReceiveLinkNotification, object: linkID)
        default: break
        }
    }

    /// Whether the system opened Peek as a login item.
    private static var launchedAtLogin: Bool {
        #if DEBUG
        if UserDefaults.standard.bool(forKey: "sdt.debug.launchedAtLogin") { return true }
        #endif
        guard let event = NSAppleEventManager.shared().currentAppleEvent else { return false }
        return event.eventID == AEEventID(kAEOpenApplication)
            && event.paramDescriptor(forKeyword: AEKeyword(keyAEPropData))?.enumCodeValue == OSType(keyAELaunchedAsLogInItem)
    }
    #endif

    func application(_ application: PlatformApplication, didRegisterForRemoteNotificationsWithDeviceToken token: Data) {
        let value = token.map { String(format: "%02x", $0) }.joined()
        // Apple can rotate this opaque value. Keep only the current launch's
        // token in memory and forward every value received to the server.
        Self.currentDeviceToken = value
        NotificationCenter.default.post(name: .didReceiveAPNSToken, object: value)
    }

    func application(_ application: PlatformApplication, didFailToRegisterForRemoteNotificationsWithError error: Error) {
        Self.deviceTokenFailures += 1
        NotificationCenter.default.post(name: .didFailToReceiveAPNSToken, object: nil)
    }

    func userNotificationCenter(
        _ center: UNUserNotificationCenter,
        willPresent notification: UNNotification
    ) async -> UNNotificationPresentationOptions {
        switch NativeRoute(remoteNotification: notification.request.content.userInfo) {
        case .friend:
            NotificationCenter.default.post(name: .didReceiveFriendActivity, object: nil)
            return [.list]
        #if os(iOS)
        // A Mac hears it as it reaches the app, in front or not (`didReceiveRemoteNotification`).
        case .link(let linkID):
            NotificationCenter.default.post(name: .didReceiveLinkNotification, object: linkID)
        #endif
        default: break
        }
        return [.banner, .list, .sound]
    }

    func userNotificationCenter(
        _ center: UNUserNotificationCenter,
        didReceive response: UNNotificationResponse
    ) async {
        let payload = response.notification.request.content.userInfo
        // Counted here, where every tap arrives, the one that starts the app included, by what it was about.
        if let kind = PushKind(remoteNotification: payload) {
            DeliveryAnalytics.shared.action("notification-open", spot: kind.rawValue)
        }
        if case .friend(let friendID) = NativeRoute(remoteNotification: payload) {
            Self.pendingFriendID = friendID
            NotificationCenter.default.post(name: .didOpenFriendNotification, object: friendID)
        }
        if case .parcel(let parcelID) = NativeRoute(remoteNotification: payload) {
            Self.openParcel(parcelID)
        }
        if case .link(let linkID) = NativeRoute(remoteNotification: payload) {
            Self.pendingLinkID = linkID
            NotificationCenter.default.post(name: .didOpenLinkNotification, object: linkID)
        }
        #if os(macOS)
        // Waiting in the menu bar, Peek has no window to bring forward: it opens one for what was clicked.
        switch NativeRoute(remoteNotification: payload) {
        case .friend, .parcel, .link: MenuBarDock.showWindow()
        default: break
        }
        #endif
    }
}
