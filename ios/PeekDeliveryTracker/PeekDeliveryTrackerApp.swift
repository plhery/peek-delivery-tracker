import Combine
import SwiftUI

@main
struct PeekDeliveryTrackerApp: App {
    #if os(macOS)
    @NSApplicationDelegateAdaptor(AppDelegate.self) private var appDelegate
    #else
    @UIApplicationDelegateAdaptor(AppDelegate.self) private var appDelegate
    #endif
    @StateObject private var app: AppStores
    @AppStorage(AppAppearance.storageKey) private var appearance = AppAppearance.defaultValue
    #if os(macOS)
    @AppStorage(MenuBarExtraSettings.shownKey) private var menuBarShown = true
    #endif

    init() {
        // The stores read the carrier catalog and the copy once the window is up. Read them meanwhile, off the main
        // thread, while it waits for the system to bring the window up.
        Task.detached(priority: .userInitiated) { _ = CarrierCatalog.shared }
        Task.detached(priority: .userInitiated) { _ = ExtensionLocalizer.bundledDictionaries }
        CrashReports.start()
        AppNotices.nameApp()
        _app = StateObject(wrappedValue: AppStores())
        // Build lookup tables off the main thread before the first card or parcel needs them.
        Task.detached(priority: .utility) {
            _ = CarrierBrandAssets.shared
            TrackingLocation.prepare()
        }
        Task.detached(priority: .utility) { _ = CarrierBrandAssets.truckDecals }
    }

    var body: some Scene {
        #if os(macOS)
        // One window: links, notifications and the shared draft all go to the one set of deliveries. It is never
        // narrower than the list beside a parcel.
        Window("Peek", id: MacWindow.id) {
            stores(RootView().background { AnalyticsLifecycleObserver() })
                .frame(minWidth: MacWindow.minimumWidth, minHeight: MacWindow.minimumHeight)
        }
        .defaultSize(width: 1180, height: 820)
        .windowResizability(.contentMinSize)
        .commands { PeekCommands(localizer: app.localizer) }

        Settings {
            stores(SettingsWindow())
        }
        .windowResizability(.contentSize)

        MenuBarExtra(isInserted: menuBarInserted) {
            stores(MenuBarPanel())
        } label: {
            MenuBarLabel()
        }
        .menuBarExtraStyle(.window)
        #else
        WindowGroup {
            stores(RootView().background { AnalyticsLifecycleObserver() })
        }
        .commands { PeekCommands(localizer: app.localizer) }
        #endif
    }

    #if os(macOS)
    /// Whether Peek is in the menu bar, which taking it out of there turns off too. SwiftUI sets it again as the
    /// scene updates, so only a change is stored: storing the same value would update the scene again, without end.
    private var menuBarInserted: Binding<Bool> {
        Binding(get: { menuBarShown }, set: { shown in
            guard shown != menuBarShown else { return }
            menuBarShown = shown
            if !shown { MenuBarDock.menuBarRemoved() }
        })
    }
    #endif

    /// A switch of servers makes the stores again: `id` gives the views that held the last ones a fresh start.
    private func stores(_ content: some View) -> some View {
        content
            .id(app.generation)
            .environmentObject(app)
            .environmentObject(app.session)
            .environmentObject(app.parcels)
            .environmentObject(app.localizer)
            .environmentObject(app.invitation)
            .environmentObject(app.friendsActivity)
            .environmentObject(app.links)
            .environment(\.locale, app.localizer.language.locale)
            .environment(\.distanceUnit, app.localizer.distanceUnit)
            .background { AppWindowAppearance(appearance: appearance) }
            .tint(Brand.accent)
    }
}

/// The stores the app's windows share. Switching servers (Settings › Account & data › Advanced › Server) leaves the
/// current server, then makes them again for the new one.
@MainActor
final class AppStores: ObservableObject {
    @Published private(set) var generation = 0
    let localizer: Localizer
    private(set) var session: SessionStore
    private(set) var parcels: ParcelStore
    private(set) var links: ParcelLinkStore
    private(set) var invitation: FriendInvitationStore
    private(set) var friendsActivity: FriendsActivityStore
    private var language: AnyCancellable?

    init() {
        let localizer = Localizer(sharedClockDefaults: DeviceClock.sharedDefaults())
        self.localizer = localizer
        (session, parcels, links, invitation, friendsActivity) = Self.make(localizer: localizer)
        // The scenes read the language and units for every window.
        language = localizer.objectWillChange.sink { [weak self] _ in self?.objectWillChange.send() }
    }

    private static func make(localizer: Localizer)
        -> (SessionStore, ParcelStore, ParcelLinkStore, FriendInvitationStore, FriendsActivityStore) {
        let configuration = AppConfiguration.current
        let session = SessionStore(configuration: configuration)
        let parcels = ParcelStore(configuration: configuration, session: session, localizer: localizer)
        #if os(macOS)
        parcels.keepMenuBarCurrent()
        #endif
        #if DEBUG
        let links = ParcelLinkStore.debugPreview() ?? ParcelLinkStore()
        #else
        let links = ParcelLinkStore()
        #endif
        return (session, parcels, links, FriendInvitationStore(), FriendsActivityStore())
    }

    /// Leaves this server (`ParcelStore.leaveServer`), then works with `choice`, nil for the build's own. Nothing
    /// changes when leaving fails, such as a sign-out that couldn't finish.
    func switchServer(to choice: ServerChoice?) async throws {
        try await parcels.leaveServer()
        session.forgetAwaitedCode()
        ServerSetting.use(choice)
        CrashReports.follow()
        DeliveryAnalytics.shared.leaveServer()
        CarrierCatalog.shared.use(cacheURL: CarrierCatalog.defaultCacheURL(suffix: AppConfiguration.current.storageSuffix))
        (session, parcels, links, invitation, friendsActivity) = Self.make(localizer: localizer)
        generation += 1
    }
}

extension View {
    /// The stores a page reads, given by the page that opens it in a navigation stack or beside a list. UIKit measures a
    /// page's bar items as it comes in, which can draw the page before the stack has passed its own surroundings on: a
    /// store missing then closes the app.
    func handed(_ parcels: ParcelStore, _ session: SessionStore, _ localizer: Localizer) -> some View {
        modifier(HandedStores(parcels: parcels, session: session, localizer: localizer))
    }

    /// The same for the page of a parcel or of what is not one yet, which reads two stores more.
    func handed(_ parcels: ParcelStore, _ session: SessionStore, _ localizer: Localizer, _ links: ParcelLinkStore,
                _ invitation: FriendInvitationStore) -> some View {
        handed(parcels, session, localizer).environmentObject(links).environmentObject(invitation)
    }
}

private struct HandedStores: ViewModifier {
    let parcels: ParcelStore
    let session: SessionStore
    let localizer: Localizer

    func body(content: Content) -> some View {
        content.environmentObject(parcels).environmentObject(session).environmentObject(localizer)
    }
}

struct RootView: View {
    @EnvironmentObject private var session: SessionStore
    @EnvironmentObject private var parcels: ParcelStore
    @EnvironmentObject private var localizer: Localizer
    @EnvironmentObject private var invitation: FriendInvitationStore
    @EnvironmentObject private var friendsActivity: FriendsActivityStore
    @EnvironmentObject private var links: ParcelLinkStore
    @Environment(\.scenePhase) private var scenePhase
    /// Kept with the window, so the tab is still there after the system closes the app and opens it again.
    @SceneStorage("tab") private var selectedTab = 0
    @State private var deliveries = LinkDeliveries()
    /// The sheet a guest was signing in from when the system closed the app, its emailed code still to type.
    @State private var unlock: UnlockReason?
    /// The chosen server answered at launch with a version this app can't use.
    @State private var serverTooOld = false
    private let carrierCatalog = CarrierCatalog.shared

    private var sessionContent: some View {
        Group {
            if invitation.isPresenting, sessionIdentity != "loading" {
                ArrivalView().id(invitation.presentationID)
            } else {
            switch session.state {
            case .loading:
                LaunchView()
            case .unconfigured, .signedOut:
                ArrivalView()
            // Nobody is signed in: the deliveries this iPhone follows itself, under the first screen until there is one.
            case .welcome, .demo, .signedIn:
                ParcelListView(selection: $selectedTab)
            }
            }
        }
        // Once a launch: a window opened again finds the session as it was left.
        .task {
            guard case .loading = session.state else { return }
            await session.bootstrap()
            if session.isGuest, !invitation.isPresenting { unlock = session.awaitedCode?.unlock.flatMap(UnlockReason.init(rawValue:)) }
        }
        .unlockSheet($unlock)
        .onChange(of: sessionIdentity) { _, _ in friendsActivity.clear() }
        .task(id: sessionIdentity + (scenePhase == .active ? "-active" : "-hidden")) {
            guard session.user != nil else { friendsActivity.clear(); return }
            guard scenePhase == .active else { friendsActivity.hidePrivateContent(); return }
            if let friendID = AppDelegate.consumePendingFriendID() { friendsActivity.reveal(friendID) }
            while !Task.isCancelled {
                await friendsActivity.refresh(session: session)
                do { try await ListPolling.next() } catch { return }
            }
        }
    }

    private var lifecycleContent: some View {
        sessionContent
        .overlay(alignment: .top) {
            if !invitation.isPresenting, session.user != nil, let update = friendsActivity.updates.first {
                FriendAcceptedNotice(update: update) {
                    friendsActivity.reveal(update.friendID)
                    Task { await friendsActivity.acknowledge(update.friendID, session: session) }
                } dismiss: { Task { await friendsActivity.acknowledge(update.friendID, session: session) } }
                .padding(.horizontal, 16).padding(.top, 6)
                .transition(.move(edge: .top).combined(with: .opacity))
            }
        }
        .task {
            parcels.listOpened = { Task { await refreshCatalog() } }
            await refreshCatalog(after: .seconds(5))
        }
        // Another server is asked again what it offers, and so is the build's own where it isn't Peek's; the answer
        // counts from the next launch.
        .task {
            if AppConfiguration.current.storageSuffix.isEmpty {
                await ServerSetting.recheckOwn()
            } else {
                serverTooOld = await ServerSetting.recheck()
            }
        }
        .alert(localizer.text("server.tooOld"), isPresented: $serverTooOld) {
            Button(localizer.text("common.close"), role: .cancel) {}
        }
        .task(id: sessionIdentity + (invitation.isPresenting ? "-invitation" : "")) {
            guard session.isAuthenticated || session.isGuest else {
                switch session.state {
                case .loading: break
                default: parcels.clearDeliverySurfaces()
                }
                return
            }
            await parcels.start()
        }
        .onChange(of: scenePhase) { _, phase in
            parcels.setActive(phase == .active, onScreen: phase != .background)
            links.setOnScreen(phase != .background)
            if phase != .active { invitation.clearPreview() }
            guard phase == .active else { return }
            Task { await refreshCatalog(after: .seconds(5)) }
        }
    }

    /// Asks for a newer catalog: once the list is read (`listOpened`), as both come on one line and the catalog is far the
    /// larger, or after `wait` where there is no list to read or it takes its time. The catalog skips the second ask.
    private func refreshCatalog(after wait: Duration = .zero) async {
        guard (try? await Task.sleep(for: wait)) != nil else { return }
        if await carrierCatalog.refresh(from: AppConfiguration.current.apiBaseURL) == .updated { parcels.refreshDeliverySurfaces() }
    }

    private var routedContent: some View {
        lifecycleContent
        .onOpenURL(perform: open)
        .onContinueUserActivity(NSUserActivityTypeBrowsingWeb) { if let url = $0.webpageURL { open(url) } }
        .onChange(of: invitation.completed) { _, _ in selectedTab = 2 }
        .onChange(of: friendsActivity.presentationID) { _, _ in
            if friendsActivity.focusID != nil { selectedTab = 2; links.makeWay() }
        }
        .onReceive(NotificationCenter.default.publisher(for: .didOpenFriendNotification)) { notification in
            guard session.user != nil, let friendID = notification.object as? UUID else { return }
            _ = AppDelegate.consumePendingFriendID()
            friendsActivity.reveal(friendID)
        }
        .onReceive(NotificationCenter.default.publisher(for: .didReceiveFriendActivity)) { _ in
            guard session.user != nil, scenePhase == .active else { return }
            Task { await friendsActivity.refresh(session: session) }
        }
        .onReceive(NotificationCenter.default.publisher(for: .didOpenLinkNotification)) { _ in openLinkNotification() }
        .onChange(of: sessionIdentity, initial: true) { _, _ in openLinkNotification() }
    }

    /// A notification about a parcel followed through its link: the parcel opens among the ones
    /// this iPhone follows itself, read at once for what the notification said, or the link opens when this iPhone no
    /// longer has it there.
    private func openLinkNotification() {
        guard sessionIdentity != "loading", let linkID = AppDelegate.consumePendingLinkID() else { return }
        if session.user == nil, let parcelID = parcels.followedHere(linkID: linkID) {
            parcels.showDeviceParcels()
            AppDelegate.openParcel(parcelID)
            Task { await parcels.readNotifiedLink(linkID, opened: true) }
        } else {
            links.open(ParcelLinkRoute(id: linkID))
        }
    }

    /// A parcel link opens as a sheet over whatever is on screen, signed in or not.
    private var linkedContent: some View {
        routedContent
        .background {
            FrontmostSheet(isPresented: links.route != nil, onClose: links.close, onDismiss: links.dismissed) {
                ParcelLinkSheet()
                    .environmentObject(links)
                    .environmentObject(session)
                    .environmentObject(parcels)
                    .environmentObject(localizer)
            }
            .accessibilityHidden(true)
        }
        // A link opened before signing in comes back once someone is signed in.
        .onChange(of: session.user?.id, initial: true) { _, user in
            if user != nil { links.resume() }
        }
        .onChange(of: links.arrival) { _, arrival in
            if arrival != nil { selectedTab = 0 }
        }
    }

    private func open(_ url: URL) {
        guard !deliveries.isRepeat(url) else { return }
        // A link to a number opens Add on the deliveries, which take it once they are there.
        if let track = TrackLinkRoute(url: url) { TrackLinks.send(track); return }
        #if os(macOS)
        // The window may open again for the link on another tab, before the deliveries are made: the parcel or Add
        // waits for them, as the menu bar's do.
        switch NativeRoute(url: url) {
        case .parcel(let parcelID): MenuBarRequests.send(.parcel(parcelID)); return
        case .add(let trackingInput): MenuBarRequests.send(.add(.paste(trackingInput))); return
        default: break
        }
        #else
        // On a launch, or from another tab, the deliveries may not be there yet: the widget's parcel or Add waits for
        // them, and its list is their tab.
        switch NativeRoute(url: url) {
        case .parcel(let parcelID): AppDelegate.openParcel(parcelID); return
        case .add(let trackingInput): TrackLinks.send(TrackLinkRoute(trackingInput: trackingInput, counted: false)); return
        case .parcels: selectedTab = 0
        default: break
        }
        #endif
        if let link = ParcelLinkRoute(url: url) { links.open(link) }
        else if case .friend(let friendID) = NativeRoute(url: url), session.user != nil { friendsActivity.reveal(friendID) }
        else { invitation.open(url) }
    }

    var body: some View {
        linkedContent
        .onReceive(NotificationCenter.default.publisher(for: .didReceiveAPNSToken)) { notification in
            guard let token = notification.object as? String else { return }
            Task {
                await parcels.forwardNativePushToken(token, language: localizer.language)
                await parcels.registerDeviceAlerts(token: token, language: localizer.language)
            }
        }
        .task {
            let config = AppConfiguration.current
            if config.mode == .api { await NativeVerification.shared.prepare(baseURL: config.apiBaseURL) }
        }
        .task(id: "\(sessionIdentity)-\(localizer.language.rawValue)") {
            await session.saveEmailLanguage(localizer.language)
        }
        .onChange(of: localizer.use24HourTime) { _, _ in
            parcels.refreshDeliverySurfaces()
        }
        .onChange(of: localizer.distanceUnit) { _, _ in
            parcels.refreshDeliverySurfaces()
        }
        .onChange(of: localizer.language) { _, language in
            parcels.demoLanguageChanged()
            parcels.refreshDeliverySurfaces()
            guard let token = AppDelegate.currentDeviceToken else { return }
            Task {
                await parcels.forwardNativePushToken(token, language: language)
                await parcels.registerDeviceAlerts(token: token, language: language)
            }
        }
    }

    private var sessionIdentity: String {
        switch session.state {
        case .loading: "loading"
        case .welcome: "welcome"
        case .demo: "demo"
        case .unconfigured: "unconfigured"
        case .signedOut: "signed-out"
        case .signedIn(let user): user.id.uuidString
        }
    }
}

/// Restoring the saved session takes a frame or two. Match the launch screen and
/// show progress only if it takes longer, instead of flashing a spinner.
private struct LaunchView: View {
    @EnvironmentObject private var localizer: Localizer
    @State private var slow = false

    var body: some View {
        ZStack {
            Brand.background.ignoresSafeArea()
            if slow {
                VStack(spacing: 20) {
                    PeekMark(size: 78)
                    ProgressView()
                        .controlSize(.large)
                        .tint(Brand.ink)
                    Text(localizer.text("auth.loading"))
                        .font(.subheadline)
                        .foregroundStyle(Brand.secondaryText)
                }
                .transition(.opacity)
            }
        }
        .task {
            do { try await Task.sleep(for: .milliseconds(600)) } catch { return }
            withAnimation(.easeOut(duration: 0.2)) { slow = true }
        }
    }
}
