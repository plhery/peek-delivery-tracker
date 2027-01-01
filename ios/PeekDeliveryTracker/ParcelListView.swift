import SwiftUI
#if os(iOS)
import UIKit
import UIKit.UIGestureRecognizerSubclass
#endif

struct ParcelListView: View {
    @EnvironmentObject private var localizer: Localizer
    @EnvironmentObject private var session: SessionStore
    @EnvironmentObject private var store: ParcelStore
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Binding var selection: Int
    @State private var firstParcel: FirstParcelRequest?
    @State private var adding = false
    /// Nobody is signed in and this iPhone follows nothing: the first screen stands over the deliveries.
    @State private var showsFirstOpen = false
    /// Settings from the first screen's gear, over the window rather than the first screen: they stay open as it lifts
    /// away under them, once Import from shops has brought the first parcels in.
    @State private var showingSettings = false
    /// The sign-in one of the first screen's other ways asked for, and the way whose page opens once signed in.
    @State private var wayUnlock: UnlockReason?
    @State private var wayAfterSignIn: AddWay?
    #if os(macOS)
    @Environment(\.openSettings) private var openSettings
    #endif
    /// A sheet or an alert over a Mac's window: the tabs wait for it, and their menu items dim.
    @State private var sheetOver = false
    /// The stamps earned since the passport was last opened.
    @StateObject private var news = PassportNews()
    /// The Passport tab's own dot stands on the bar (`PassportTabDot`). A bar it cannot read keeps the system's, which
    /// the Mac's toolbar tab picker does not draw.
    @State private var tabDotPlaced = true

    /// The system's dot, where the passport's own cannot stand, takes the orange ink.
    private static let dotColour: Void = {
        #if os(iOS)
        UITabBarItem.appearance().badgeColor = UIColor(Brand.warning)
        #endif
    }()

    var body: some View {
        let _ = Self.dotColour
        tabs
        // Import from shops reads the sites connected on this device as Peek comes to the front.
        .modifier(ShopOpeningReads())
        .environmentObject(news)
        .environment(\.openPassport) { selection = 1 }
        .onChange(of: newsInput, initial: true) { _, input in
            news.update(parcels: input.parcels, scope: input.scope, loaded: input.loaded)
        }
        .tint(Brand.ink)
        .background { if !showsFirstOpen { tabKeys } }
        .focusedSceneValue(\.tabsMenu, MenuBar.shown && !showsFirstOpen && !sheetOver ? TabsMenu(choose: choose) : nil)
        #if os(macOS)
        // The window's toolbar keeps to the page's ground, rather than showing a lighter bar of its own under the
        // pointer.
        .toolbarBackgroundVisibility(.hidden, for: .windowToolbar)
        .onSheetOverMainWindow($sheetOver)
        // A parcel or Add asked for from the menu bar: the deliveries take it, in front.
        .onAppear { if MenuBarRequests.isPending { selection = 0 } }
        .onReceive(NotificationCenter.default.publisher(for: .didMakeMenuBarRequest)) { _ in selection = 0 }
        #endif
        .accessibilityHidden(showsFirstOpen)
        .overlay {
            if showsFirstOpen {
                FirstOpenView(covered: adding || showingSettings || wayUnlock != nil, onAdd: { firstParcel = $0 },
                              showSettings: { showingSettings = true }, onWay: openFirstWay)
                    // It lifts away, and the deliveries under it show the parcel that just came in.
                    .transition(.asymmetric(insertion: .opacity, removal: .move(edge: .top).combined(with: .opacity)))
            }
        }
        .sheet(isPresented: $showingSettings) { AccountView().formOnPad() }
        // Over the deliveries rather than the first screen, which lifts away once the guest has signed in.
        .unlockSheet($wayUnlock, onDismiss: openWayAfterSignIn)
        .onChange(of: showingSettings) { _, open in DeliveryAnalytics.shared.view(open ? "account" : "deliveries") }
        .onChange(of: FirstOpenPresence(guest: session.isGuest, empty: store.parcels.isEmpty && store.orders.isEmpty, adding: adding), initial: true) { before, now in
            // It comes back when the last parcel is forgotten, at once on a launch. It leaves when the
            // first parcel is in, once the sheet that added it has closed: the list is then seen receiving it.
            let shows = now.guest && (now.empty || (now.adding && showsFirstOpen))
            guard shows != showsFirstOpen else { return }
            // Add, which its field opens, is the deliveries': they stand under it whichever tab the reader left, or the
            // window came back on. A tab that isn't in front can't open it.
            if shows { selection = 0 }
            if before == now { showsFirstOpen = shows } else { withAnimation(reduceMotion ? nil : .smooth(duration: 0.55)) { showsFirstOpen = shows } }
        }
        // Text shared into Peek, or a link to a number, opens Add on the deliveries, and a notification or the widget
        // opens its parcel there. They come forward for it from any tab, even before they were ever shown, and take it
        // once they appear.
        .onAppear { if ShareInbox.isPending() || TrackLinks.isPending || AppDelegate.pendingParcelID != nil { selection = 0 } }
        .onReceive(NotificationCenter.default.publisher(for: .didOpenTrackLink)) { _ in showDeliveries() }
        .onReceive(NotificationCenter.default.publisher(for: .didOpenParcelNotification)) { _ in showDeliveries() }
        // So does a parcel tapped in Import from shops: its page opened under the Settings of the first screen's gear.
        .onReceive(NotificationCenter.default.publisher(for: .didOpenShopParcel)) { _ in showDeliveries() }
        .onReceive(NotificationCenter.default.publisher(for: PlatformApplication.didBecomeActiveNotification)) { _ in
            if ShareInbox.isPending() { selection = 0 }
        }
        .onReceive(NotificationCenter.default.publisher(for: .didSaveSharedParcelDraft)) { _ in
            if ShareInbox.isPending() { selection = 0 }
        }
        .sensoryFeedback(.selection, trigger: selection)
        .onChange(of: selection) { _, tab in
            DeliveryAnalytics.shared.view(tab == 1 ? "passport" : tab == 2 ? "friends" : "deliveries")
        }
    }

    /// Whether the keyboard acts on a tab: it is the one chosen, and the first screen doesn't stand over it.
    private func inFront(_ tab: Int) -> Bool { selection == tab && !showsFirstOpen }

    private var tabs: some View {
        // New stamps put a dot on the Passport tab until the passport is opened.
        let passportDot = !news.unseen.isEmpty && selection != 1
        return TabView(selection: $selection) {
            Tab(localizer.text("native.deliveries"), systemImage: "shippingbox.fill", value: 0) {
                DeliveryListView(isSelected: selection == 0, firstParcel: $firstParcel, adding: $adding) { selection = 0 }
                    .environment(\.keyboardInFront, inFront(0))
                    .environment(\.marksNewUpdates, store.markNewUpdates)
                    .environment(\.showsPeekAi, store.showPeekAi)
                    .environment(\.parcelChecks, store.parcelChecks)
                    .sharingTabBarRoom()
            }

            Tab(ExperimentalCopy(localizer: localizer).passport, systemImage: "book.closed.fill", value: 1) {
                PassportView(isSelected: selection == 1)
                    .environment(\.keyboardInFront, inFront(1))
                    .sharingTabBarRoom()
            }
            // An empty badge is the system's dot, where the passport's own cannot stand.
            .badge(passportDot && !tabDotPlaced ? Text("") : nil)
            .accessibilityValue(Text(localizer.text("passport.new")), isEnabled: passportDot)

            Tab(localizer.text("friends.title"), systemImage: "person.2.fill", value: 2) {
                Group {
                    if session.isGuest { FriendsSignedOutView(isSelected: selection == 2) } else { FriendsView(isSelected: selection == 2) }
                }
                    .environment(\.keyboardInFront, inFront(2))
                    .sharingTabBarRoom()
            }
        }
        .background(PassportTabDot(title: ExperimentalCopy(localizer: localizer).passport, shows: passportDot,
                                   reduceMotion: reduceMotion, placed: $tabDotPlaced))
    }

    /// What the passport's news is read from: the parcels, whose they are, and whether their list has loaded.
    private var newsInput: PassportNewsInput {
        PassportNewsInput(parcels: store.parcels, scope: PassportNews.scope(session.state),
                          loaded: PassportNews.loaded(loading: store.loading, error: store.errorMessage, account: session.user != nil,
                                                      parcels: store.parcels, listReadAt: store.listReadAt))
    }

    /// ⌘1, ⌘2 and ⌘3 choose the tabs, as the tab bar does, once nothing stands over them.
    private var tabKeys: some View {
        KeyboardShortcuts {
            Button(localizer.text("native.deliveries")) { choose(0) }.keyboardShortcut(MenuKey.tab(0))
            Button(ExperimentalCopy(localizer: localizer).passport) { choose(1) }.keyboardShortcut(MenuKey.tab(1))
            Button(localizer.text("friends.title")) { choose(2) }.keyboardShortcut(MenuKey.tab(2))
        }
    }

    /// The deliveries in front, out from under the Settings the first screen's gear opened.
    private func showDeliveries() {
        selection = 0
        showingSettings = false
    }

    private func choose(_ tab: Int) {
        if !PlatformApplication.shared.windowCovered { selection = tab }
    }

    /// One of Add's other ways on the first screen (`AddWays`): Settings opens on its page, as from Add, or a guest
    /// signs in first for Emails and ChatGPT, whose page opens once they have. Counted (`welcome-ways-open`).
    private func openFirstWay(_ way: AddWay) {
        switch AddWays.press(way, signedIn: session.user != nil, name: "welcome-ways-open") {
        case .page:
            openWayPage(way)
        case .signIn:
            wayAfterSignIn = way
            wayUnlock = .account
        }
    }

    /// The sign-in a way asked for has closed: signed in, Settings opens on its page; Not now leaves the first screen.
    private func openWayAfterSignIn() {
        guard let way = wayAfterSignIn else { return }
        wayAfterSignIn = nil
        if session.user != nil { openWayPage(way) }
    }

    /// Settings on `way`'s page: over the window on a phone or iPad, in its own window on the Mac.
    private func openWayPage(_ way: AddWay) {
        AddWays.shared.ask(way)
        #if os(macOS)
        openSettings()
        #else
        showingSettings = true
        #endif
    }
}

/// What decides whether the first screen stands over the deliveries.
private struct FirstOpenPresence: Equatable {
    let guest: Bool
    let empty: Bool
    let adding: Bool
}

private extension View {
    /// On an iPad, a page with a bar of its own shares the top of the window with the tab bar. The tab bar looks for such
    /// a page only when another tab is chosen or its own safe area changes: that happens at a launch, but not for tabs
    /// that come later, as after the sign-in page, whose page stood a bar's height too low. This has it look again as the
    /// page is first laid out, before it is drawn.
    @ViewBuilder func sharingTabBarRoom() -> some View {
        #if os(iOS)
        background(TabBarRoom())
        #else
        self
        #endif
    }
}

#if os(iOS)
private struct TabBarRoom: UIViewRepresentable {
    func makeUIView(context: Context) -> Anchor { Anchor() }
    func updateUIView(_ anchor: Anchor, context: Context) {}

    final class Anchor: UIView {
        private var asked = false

        override func didMoveToWindow() {
            super.didMoveToWindow()
            asked = false
            setNeedsLayout()
        }

        override func layoutSubviews() {
            super.layoutSubviews()
            guard window != nil, !asked, traitCollection.userInterfaceIdiom == .pad else { return }
            let above = sequence(first: self as UIResponder, next: \.next)
            guard let tabs = above.lazy.compactMap({ $0 as? UITabBarController }).first else { return }
            asked = true
            tabs.additionalSafeAreaInsets.top += 1
            tabs.additionalSafeAreaInsets.top -= 1
        }
    }
}
#endif

struct DemoModeBar: View {
    @EnvironmentObject private var session: SessionStore
    @EnvironmentObject private var localizer: Localizer

    #if DEBUG
    /// `-sdt.debug.storeScreenshots YES` leaves the bar out of the demo, for the App Store
    /// screenshots.
    private static var hidden: Bool { UserDefaults.standard.bool(forKey: "sdt.debug.storeScreenshots") }
    #else
    private static let hidden = false
    #endif

    var body: some View {
        if session.isDemo, !Self.hidden {
            Button {
                session.showWelcome()
            } label: {
                // A bar keeps to one line, as the system's do: at the largest sizes it says only how to leave.
                ViewThatFits(in: .horizontal) {
                    bar(named: true)
                    bar(named: false)
                }
                .lineLimit(1)
                .dynamicTypeSize(...DynamicTypeSize.accessibility1)
                .foregroundStyle(Brand.ink)
                .padding(.horizontal, 20)
                .padding(.vertical, 6)
                .frame(minHeight: 48)
                .frame(maxWidth: .infinity)
                .contentShape(Rectangle())
            }
            .buttonStyle(TactileButtonStyle(scale: 0.995))
            .background(Brand.cream)
            .overlay(alignment: .bottom) { Divider().opacity(0.45) }
            .accessibilityLabel("\(localizer.text("app.demo")), \(localizer.text("native.exitDemo"))")
            // Voice Control answers to the words the bar shows, one at a time or together.
            .accessibilityInputLabels([
                localizer.text("native.exitDemo"), localizer.text("app.demo"),
                "\(localizer.text("app.demo")), \(localizer.text("native.exitDemo"))",
            ])
            .accessibilityIdentifier("demo.exit")
            .accessibilityShowsLargeContentViewer()
        }
    }

    private func bar(named: Bool) -> some View {
        HStack(spacing: 12) {
            if named {
                Text(localizer.text("app.demo"))
                    .font(.caption.weight(.medium))
                    .foregroundStyle(Brand.secondaryText)
            }
            Spacer(minLength: 8)
            Text(localizer.text("native.exitDemo"))
                .font(.subheadline.weight(.semibold))
            Image(systemName: "xmark.circle.fill")
                .font(.title3)
                .symbolRenderingMode(.hierarchical)
        }
    }
}

/// A sheet sized as a form, centred over a large window, or as it always was.
private struct FormSizing: ViewModifier {
    let applies: Bool

    func body(content: Content) -> some View {
        if applies { content.presentationSizing(.form) } else { content }
    }
}

/// The foot of the deliveries: the name, then the site's landing, its privacy notice and
/// the code. Each opens as a page of the site, read without leaving the app.
struct DeliveriesFoot: View {
    let configuration: AppConfiguration
    let open: (URL) -> Void

    @EnvironmentObject private var localizer: Localizer

    var body: some View {
        VStack(spacing: 0) {
            HStack(spacing: 8) {
                PeekMark(size: 18)
                Text(verbatim: "\(localizer.text("app.title")) · \(localizer.text("native.tagline"))")
                    .multilineTextAlignment(.center)
            }
            .frame(minHeight: 44)
            .accessibilityElement(children: .combine)
            // Side by side where they fit, one under the other in a large text size.
            ViewThatFits(in: .horizontal) {
                HStack(spacing: 22) { links }
                VStack(spacing: 0) { links }
            }
        }
        .font(.caption)
        .foregroundStyle(Brand.secondaryText)
        .buttonStyle(.plain)
        .frame(maxWidth: .infinity)
        .accessibilityIdentifier("deliveries.foot")
    }

    @ViewBuilder private var links: some View {
        link(localizer.text("app.homePage"), to: configuration.homePageURL, id: "home")
        link(localizer.text("auth.privacyLink"), to: configuration.privacyURL, id: "privacy")
        link("GitHub", to: AppConfiguration.sourceURL, id: "source")
    }

    /// A quiet link with a full-height touch target.
    private func link(_ title: String, to url: URL, id: String) -> some View {
        Button { open(url) } label: {
            Text(verbatim: title)
                .underline(color: Color(uiColor: .tertiaryLabel))
                .fixedSize(horizontal: false, vertical: true)
                .frame(minHeight: 44)
                .contentShape(Rectangle())
        }
        .accessibilityIdentifier("deliveries.foot.\(id)")
    }
}

/// What the reader narrows the list by: its search, status, carrier and order.
private struct ListNarrowing: Equatable {
    let query: String
    let status: ParcelStatusFilter
    let carrier: CarrierID?
    let sort: ParcelSort
}

/// Whose deliveries the list shows: an account's, the demo's or this device's own.
private struct ListReader: Equatable {
    let user: UUID?
    let demo: Bool
}

private struct DeliveryListView: View {
    let isSelected: Bool
    /// What the first screen asked for; this list owns the sheet that adds a parcel.
    @Binding var firstParcel: FirstParcelRequest?
    @Binding var adding: Bool
    /// Brings the deliveries forward, for a parcel asked for from outside the list.
    let bringForward: () -> Void
    @EnvironmentObject private var store: ParcelStore
    @EnvironmentObject private var session: SessionStore
    @EnvironmentObject private var localizer: Localizer
    @EnvironmentObject private var links: ParcelLinkStore
    @EnvironmentObject private var invitation: FriendInvitationStore
    @EnvironmentObject private var news: PassportNews
    /// What Import from shops' reads on opening found.
    @ObservedObject private var finds = ShopFinds.shared
    /// Which shops the server lets the account, or a guest, import from, which the stopped banners' buttons need.
    @ObservedObject private var shopImport = ShopImportStore.shared
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.accessibilityVoiceOverEnabled) private var voiceOverEnabled
    @Environment(\.accessibilitySwitchControlEnabled) private var switchControlEnabled
    @Environment(\.scenePhase) private var scenePhase
    @Environment(\.horizontalSizeClass) private var horizontalSize
    @Environment(\.verticalSizeClass) private var verticalSize
    @Environment(\.dynamicTypeSize) private var typeSize
    @Environment(\.keyboardInFront) private var inFront
    @Environment(\.openURL) private var openURL
    #if os(macOS)
    @Environment(\.openSettings) private var openSettings
    #endif
    /// What swiping a card left does, as Settings has it on this device.
    @AppStorage(SwipeAction.storageKey) private var swipeAction = SwipeAction.defaultValue

    @Namespace private var parcelTransition
    @State private var navigation = DeliveriesNavigation()
    /// The parcel someone has open, kept with the window for when the system closes the app and opens it again.
    @SceneStorage("deliveries.parcel") private var savedParcel: String?
    /// Until the parcel open before is open again, or isn't to be.
    @State private var restoring = true
    /// The arrangement the window took last, which `windowArrangement` keeps near the threshold.
    @State private var lastArrangement = DeliveriesArrangement.stacked
    /// When the window last turned from side by side to stacked.
    @State private var stackedAt: Date?
    @State private var windowWidth: CGFloat = 0
    /// The card at the top of the list when it last came to rest.
    @State private var topCard: UUID?
    /// The card to bring back to the top of the list once the window has turned to another arrangement.
    @State private var keptCard: UUID?
    /// The card ↑ or ↓ went to, to bring into view.
    @State private var steppedCard: UUID?
    /// The parcel's page has something of its own open over it.
    @State private var pageCovered = false
    /// How often a page was made to give up what it had open over it (`putAway`): the page starts again.
    @State private var pageTurn = 0
    /// Which of the list's stacks this is: a new one takes its place when its reader has changed under an open page, or
    /// when a page never came (`open`).
    @State private var stackTurn = 0
    /// When a card last opened its page.
    @State private var openedAt: Date?
    /// The sample parcel, while its page is open from the empty deliveries.
    @State private var sample: Parcel?
    @State private var query = ""
    @State private var statusFilter: ParcelStatusFilter = .all
    @State private var carrierFilter: CarrierID?
    @State private var sort: ParcelSort = .standard
    @State private var showingFilters = false
    @State private var showingSearch = false
    @FocusState private var searchFocused: Bool
    @State private var showingAdd = false
    /// Add is on screen: it still is for a moment once `showingAdd` has gone false, on its way down (`addClosing`).
    @State private var addStands = false
    /// How Add opens again once the one on its way down has gone.
    @State private var nextAdd: AddOpening?
    /// Opens what waits for the Add on its way down, should the screen never say that it has gone.
    @State private var onceGone: Task<Void, Never>?
    /// Whether Add and the account open as forms, and the filters in a popover, as they do beside a list with room
    /// around it. Settled while none is open, so that a fold or a resize keeps an open one as it is, and what was typed in it.
    @State private var sheetsAsForms = false
    @State private var addedParcelID: UUID?
    @State private var revealParcelID: UUID?
    @State private var parcelBurstID: UUID?
    /// Says how many parcels the list shows once a search or filter has settled.
    @State private var shownAnnouncement: Task<Void, Never>?
    /// The search and filters were cleared to show a parcel just added, whose own news is said instead of the count.
    @State private var quietNarrowing = false
    @State private var showingAccount = false
    @State private var sitePage: SitePage?
    @State private var archivedExpanded = false
    @State private var sharedDraft: SharedParcelDraft?
    /// Add filled from a link to a number, counted as it shows the number and as it adds the parcel.
    @State private var trackLinkAdd = TrackLinkAdd()
    /// The order Add gives its number to, when it was opened from the order's card.
    @State private var numberFor: ParcelOrder?
    /// A number shared or linked while Add was open, until Add, done saving, takes it, or the reader says which parcel it
    /// is for where Add is open for an order.
    @State private var arriving: ArrivingNumber?
    /// Those that arrived behind it, each for Add once it closes.
    @State private var waiting: [ArrivingNumber] = []
    /// Add's offer of Import from shops, or one of its other ways, was tapped: Settings opens on its page once Add has
    /// gone.
    @State private var settingsAfterAdd = false
    #if !os(macOS)
    /// A stopped banner's button opened Import from shops on its site's sign-in, check or connection, over the list.
    @State private var stoppedResuming = false
    #endif
    /// The pages of orders and shop waits opened from their cards, which the navigation knows only by their ids.
    @State private var pendingPages: [UUID: PendingPage] = [:]
    /// The order whose page opens with its number field ready to type in.
    @State private var focusingNumber: UUID?
    @State private var scanning = false
    @State private var toast: ListToast?
    @State private var actionError: String?
    @State private var prompts = CardPrompts()
    @State private var pull = PullToRefreshModel()
    /// Parcels delivered since the list was last shown, held in place until their cards leave.
    @State private var holding = DeliveredHolding()
    private var delivered: DeliveredHold {
        get { holding.hold }
        nonmutating set { if holding.hold != newValue { holding.hold = newValue } }
    }
    /// The held parcels whose cards no longer show a flag (`holdingDelivered`).
    @State private var unflagged: Set<UUID> = []
    @State private var places = DeliveryCardPlaces()
    @State private var flights: [DeliveredFlight] = []
    @State private var flightProgress: CGFloat = 0
    @State private var flightRound = 0
    @State private var postmarks = 0
    @State private var paper: DeliveredPaperBurst?
    /// A parcel seen arriving was the moment to ask for a rating (`ReviewPrompt`), and the list has not asked yet.
    @State private var reviewDue = false
    /// The guest's invitation to an account, as this visit shows it.
    @State private var accountInvitation = AccountInvitationVisit()

    @ObservedObject private var catalog = CarrierCatalog.shared

    private struct ListToast: Equatable {
        let text: String
        var warning = false
        /// The parcels a full account left on this iPhone: under the archive's box, for the time it takes to read
        /// what to do about them.
        var leftOnDevice = false
        /// A postcode just given is kept, as its carrier couldn't be reached.
        var postcodeKept = false

        var symbol: String {
            leftOnDevice ? "archivebox.fill" : warning ? "exclamationmark.triangle.fill" : postcodeKept ? "info.circle.fill" : "checkmark.circle.fill"
        }
        var tint: Color {
            leftOnDevice ? ExperimentalPalette.ochre : warning ? Brand.warning : postcodeKept ? Brand.secondaryText : ExperimentalPalette.delivered
        }
    }

    /// What a card's menu asked for that waits on the person: a new name, a sheet, or a yes before a delete.
    private struct CardPrompts {
        var renaming: Parcel?
        var naming = false
        var name = ""
        var sharing: Parcel?
        var changingCarrier: Parcel?
        var deleting: UUID?
        /// A sheet stands over the list.
        var covers: Bool { sharing != nil || changingCarrier != nil }
        /// Nothing the menu asked for is open: no sheet, no name being typed, no question.
        var idle: Bool { !covers && !naming && deleting == nil }
    }

    var body: some View {
        // Filtering, sorting and grouping run once per render, not once per section.
        let layout = arrangement(of: delivered.arranged(store.parcels))
        // The cards that are others once the held parcels are let go: those leave without a trace, and are flown.
        let leaving = delivered.isEmpty ? [] : Set(layout.changing(into: arrangement(of: store.parcels)).keys)
        return reviewing(holdingDelivered(prompting(tellingLeftOnDevice(followingReader(screen(layout, leaving: leaving))))))
    }

    /// The account had no room for some of the parcels this iPhone followed before signing in: the list says how many
    /// stayed here, once, as the web's deliveries do after bringing parcels along.
    private func tellingLeftOnDevice(_ screen: some View) -> some View {
        screen.onChange(of: store.leftOnDevice, initial: true) { _, news in
            guard let news else { return }
            store.leftOnDevice = nil
            let text = localizer.text("link.bring.full.many", ["count": news.count])
            toast = ListToast(text: text, leftOnDevice: true)
            AccessibilityNotification.Announcement(text).post()
        }
    }

    /// Whose deliveries they are has changed: a page open on a parcel that isn't among them goes. Kept apart from the
    /// screen's own modifiers as `holdingDelivered` is.
    private func followingReader(_ screen: some View) -> some View {
        screen
            // Signed in over the deliveries (`UnlockSheet`): a page open on this device's parcel would have none to show
            // once the account takes it along. What Add or Settings show stays open, as signed in.
            .onChange(of: session.user?.id) { _, user in
                if user != nil { navigation = DeliveriesNavigation(); addedParcelID = nil; revealParcelID = nil; parcelBurstID = nil }
            }
            // The demo or an account left: its parcel's page would say that the parcel is gone. One a link just opened
            // among this device's own stays. The stack is made anew: a page closing as the first screen comes would leave
            // the list without its bar.
            .onChange(of: session.isGuest) { _, guest in
                guard guest, let shown = navigation.shown, !store.parcels.contains(where: { $0.id == shown }) else { return }
                navigation = DeliveriesNavigation()
                stackTurn += 1
            }
            // A search or a filter was for the deliveries that went: those that come start whole, as the web's do.
            .onChange(of: ListReader(user: session.user?.id, demo: session.isDemo)) { _, _ in
                clearFilters(quietly: true)
                closeSearch()
            }
    }

    /// What a card's menu opens over the list, kept apart from the screen's own modifiers as `holdingDelivered` is.
    private func prompting(_ screen: some View) -> some View {
        screen
            .parcelRenameAlert(isPresented: $prompts.naming, name: $prompts.name) { label in
                guard let parcel = prompts.renaming else { return }
                Task {
                    do { try await store.rename(parcel, label: label) }
                    catch { actionError = localizer.errorMessage(error) }
                }
            }
            .sheet(item: $prompts.sharing) { parcel in
                ParcelShareSheet(parcel: parcel, client: store.shareClient(for: parcel), demo: store.isDemo)
                    .environmentObject(localizer)
            }
            .sheet(item: $prompts.changingCarrier) { parcel in
                ChangeCarrierView(parcel: parcel) { carrier in
                    let words = localizer.waitingForCarrier(carrier)
                    toast = ListToast(text: words, postcodeKept: true)
                    AccessibilityNotification.Announcement(words).post()
                }
                    .environmentObject(store)
                    .environmentObject(localizer)
            }
    }

    /// A parcel seen arriving asks for a rating a moment after its card has landed, while the list is still looked at
    /// with nothing over it or at its foot. The days the list is in use count towards the first ask; a failure shown
    /// on it keeps any ask away for the day.
    private func reviewing(_ screen: some View) -> some View {
        screen
            .askingForReview(due: reviewDue, ready: reviewReady) {
                guard reviewDue else { return false }
                reviewDue = false
                return ReviewPrompt().take(at: Date(), calm: true)
            }
            .onChange(of: scenePhase == .active && settled, initial: true) { _, inUse in
                if inUse { ReviewPrompt().used(at: Date()) }
            }
            .onChange(of: failureShown) { _, shown in
                if shown { ReviewPrompt().noteBadMoment(at: Date()) }
            }
    }

    /// A parcel delivered since the list was last shown keeps its place for a moment, then its card leaves.
    /// Kept apart from the screen's own modifiers, which are as many as the compiler takes in one expression.
    private func holdingDelivered(_ screen: some View) -> some View {
        screen
            .sensoryFeedback(.success, trigger: postmarks)
            // The store announces its next list before it shows it: what was shown is still at hand.
            .onReceive(store.$parcels) { next in
                delivered.receive(shown: store.parcels, next: next, watching: watching)
                see(next)
            }
            .onChange(of: looking, initial: true) { _, looking in if looking { see(store.parcels) } }
            .onChange(of: watching) { _, watching in if !watching { delivered.release() } }
            // A held card's flag goes a moment after the hold began, so that the card's new height moves the cards
            // under it rather than jumping them.
            .onChange(of: delivered.ids) { _, ids in
                withAnimation(reduceMotion ? nil : .snappy(duration: 0.32)) { unflagged = ids }
            }
            .task(id: delivered.ids) {
                guard !delivered.isEmpty else { return }
                do {
                    // The postmark lands (`stampDeliveryDate`'s animation, done at 0.48 s), then the buzz and the paper,
                    // then the card has a moment to be read before it leaves. A list coming into view has its cards
                    // come to rest first.
                    try await Task.sleep(for: .milliseconds(delivered.late ? 700 : 500))
                    if !delivered.celebrated {
                        postmarks += 1
                        throwPaper()
                    }
                    // Shown delivered: not again, even should the list go out of view before the card leaves.
                    delivered.stamp()
                    OnTheWayRecord().forget(delivered.ids)
                    try await Task.sleep(for: .milliseconds(650))
                } catch { return }
                letGo()
            }
            .overlay { DeliveredPaper(burst: paper) }
    }

    /// The list is in view, showing `parcels`. Those it last showed on their way that have arrived since it was out of
    /// view arrive on it now, as one seen arriving would; under Reduce Motion they take their places at once, and the
    /// moment counts for a rating all the same. The demo's parcels are left out.
    private func see(_ parcels: [Parcel]) {
        guard looking, !store.isDemo else { return }
        let record = OnTheWayRecord()
        let missed = record.arrivals(in: parcels, at: Date()).filter { !delivered.holds($0.id) }
        if !missed.isEmpty {
            if watching { delivered.catchUp(missed) } else { sawArrival() }
        }
        record.seen(parcels, holding: delivered.unstamped)
    }

    /// The reader saw a parcel arrive: the moment to ask for a rating, once its card has landed.
    private func sawArrival() {
        if ReviewPrompt().isDue(at: Date(), calm: settled) { reviewDue = true }
    }

    /// Paper for the parcels that have just arrived: one burst however many they are, out of Pip's open box
    /// on the first of their cards that shows, in that card's colours.
    private func throwPaper() {
        let layout = arrangement(of: delivered.arranged(store.parcels))
        // From the top of the list down: the large card first.
        var cards: [(parcel: Parcel, top: CGFloat)] = []
        for parcel in store.parcels where delivered.holds(parcel.id) {
            if let place = places.place(of: parcel.id) { cards.append((parcel, place.frame.minY)) }
        }
        cards.sort { $0.top < $1.top }
        for (parcel, _) in cards {
            guard let mouth = places.mouth(of: parcel.id) else { continue }
            let identity = CarrierVisualIdentity.of(parcel.displayedCarrier, catalog: catalog, language: localizer.language)
            let count = layout.kind(of: parcel.id) == .next ? DeliveredConfetti.next : DeliveredConfetti.other
            let confetti = DeliveredConfetti(origin: mouth, count: count, seed: UInt64.random(in: 0...UInt64.max))
            let colors = DeliveredPaperBurst.colors(ink: identity.ink, surface: identity.surface, brand: identity.brand)
            let burst = DeliveredPaperBurst(confetti: confetti, colors: colors, started: Date.now)
            paper = burst
            Task { @MainActor in
                try? await Task.sleep(for: .seconds(burst.confetti.duration))
                if paper == burst { paper = nil }
            }
            return
        }
    }

    private func screen(_ layout: DeliveryListLayout, leaving: Set<UUID>) -> some View {
        columns(layout, leaving: leaving)
        // The reader's own list marks where its search matched: the names, and the notes' words under them.
        .environment(\.listSearch, query)
        .task(id: query) {
            guard !query.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty else { return }
            do { try await Task.sleep(for: .milliseconds(800)) } catch { return }
            DeliveryAnalytics.shared.action("search")
        }
        .onChange(of: statusFilter) { _, _ in DeliveryAnalytics.shared.action("filter-status") }
        .onChange(of: carrierFilter) { _, _ in DeliveryAnalytics.shared.action("filter-carrier") }
        .onChange(of: sort) { _, _ in DeliveryAnalytics.shared.action("sort-change") }
        // How many a search or filter leaves, for a reader who can't see the list change, as the web's count says.
        .onChange(of: ListNarrowing(query: query, status: statusFilter, carrier: carrierFilter, sort: sort)) { _, _ in
            shownAnnouncement?.cancel()
            if quietNarrowing {
                quietNarrowing = false
                return
            }
            shownAnnouncement = Task {
                do { try await Task.sleep(for: .milliseconds(700)) } catch { return }
                AccessibilityNotification.Announcement.queued(localizer.text("view.shown", ["count": visibleParcels.count + shownPending])).post()
            }
        }
        .onChange(of: archivedExpanded) { _, open in if open { DeliveryAnalytics.shared.action("archive-open") } }
        .sensoryFeedback(.success, trigger: parcelBurstID) { _, next in next != nil }
        .fullScreenCover(isPresented: addShown(asForm: false), onDismiss: addClosed) {
            addParcel
                #if os(iOS)
                // Over the whole screen, Add has no top edge to light.
                .environment(\.sheetEdgeLit, false)
                #endif
        }
        .sheet(isPresented: addShown(asForm: true), onDismiss: addClosed) { addParcel.presentationSizing(.form) }
        .onChange(of: showingAdd) { _, showing in
            adding = showing
            settleSheets()
        }
        .onChange(of: showingAccount) { _, _ in settleSheets() }
        // Another tab came forward, as a friend's notification brings theirs: nothing of the deliveries stays over it.
        .onChange(of: isSelected) { _, selected in if !selected { putAway() } }
        .onChange(of: firstParcel) { _, request in
            guard let request else { return }
            firstParcel = nil
            add(request)
        }
        .sheet(isPresented: filtersShown(asPopover: false)) { filters }
        .sheet(isPresented: $showingAccount, onDismiss: addNext) {
            AccountView()
                .environmentObject(store)
                .environmentObject(session)
                .environmentObject(localizer)
                .modifier(FormSizing(applies: sheetsAsForms))
        }
        .sheet(item: $sitePage) { SafariPage(url: $0.url).ignoresSafeArea() }
        .alert(localizer.text("native.errorTitle"), isPresented: Binding(
            get: { actionError != nil },
            set: { if !$0 { actionError = nil } }
        )) {
            Button(localizer.text("common.close"), role: .cancel) { actionError = nil }
        } message: {
            Text(actionError ?? "")
        }
        .onAppear {
            consumeSharedDraft()
            consumeTrackLink()
            consumePendingParcelNotification()
            #if os(macOS)
            consumeMenuBarRequest()
            #endif
        }
        .onDisappear { addedParcelID = nil; revealParcelID = nil; parcelBurstID = nil; flights = [] }
        .onChange(of: scenePhase) { _, phase in
            if phase != .active { addedParcelID = nil; revealParcelID = nil; parcelBurstID = nil }
            if phase == .active { accountInvitation.resume() }
        }
        .onChange(of: navigation) { before, now in
            guard let screen = now.screen(after: before) else { return }
            // An order's page and a shop wait's count as screens of their own, and what is done on them there.
            DeliveryAnalytics.shared.view(PendingPage.screen(screen, opened: now.chosen.flatMap { pendingPages[$0] }))
            revealParcelID = nil
            parcelBurstID = nil
        }
        .onChange(of: showingAdd) { _, open in
            // Add closed over an order's page leaves that page in front.
            DeliveryAnalytics.shared.view(open ? "add-parcel" : navigation.chosen.flatMap { pendingPages[$0] }?.screen ?? "deliveries")
            if open { revealParcelID = nil; parcelBurstID = nil }
        }
        .onChange(of: showingAccount) { _, open in DeliveryAnalytics.shared.view(open ? "account" : "deliveries"); if open { revealParcelID = nil; parcelBurstID = nil } }
        .onChange(of: showingFilters) { _, open in settleSheets(); if open { DeliveryAnalytics.shared.action("filters-open"); revealParcelID = nil; parcelBurstID = nil } }
        .onReceive(NotificationCenter.default.publisher(for: PlatformApplication.didBecomeActiveNotification)) { _ in
            consumeSharedDraft()
        }
        .onReceive(NotificationCenter.default.publisher(for: .didSaveSharedParcelDraft)) { _ in consumeSharedDraft() }
        .onReceive(NotificationCenter.default.publisher(for: .didOpenTrackLink)) { _ in consumeTrackLink() }
        .onReceive(NotificationCenter.default.publisher(for: .didOpenParcelNotification)) { notification in
            openParcelNotification(AppDelegate.consumePendingParcelID() ?? (notification.object as? UUID))
        }
        #if os(macOS)
        .onReceive(NotificationCenter.default.publisher(for: .didMakeMenuBarRequest)) { _ in consumeMenuBarRequest() }
        #else
        .onOpenURL(perform: handleURL)
        #endif
        .onChange(of: links.arrival, initial: true) { _, arrival in receive(arrival) }
        #if DEBUG
        .task {
            if let parcel = ParcelSharePreview.parcel(in: store.parcels) ?? ParcelFeedbackPreview.parcel(in: store.parcels)
                ?? ImportChargesPreview.parcel(in: store.parcels) ?? DeliveryRequestPreview.parcel(in: store.parcels) { show(parcel.id) }
        }
        #endif
        // An archive is read out with its Undo, from the list or the page of the parcel or the order.
        .onChange(of: undoing?.id) { _, next in
            guard next != nil, let undoing else { return }
            AccessibilityNotification.Announcement(localizer.text("app.archivedAnnouncement", ["name": undoing.name])).post()
        }
        // Undo stays seven seconds; with VoiceOver or Switch Control, until it is used or another message takes its place.
        .task(id: "\(undoing?.id.uuidString ?? ""):\(holdsUndo)") {
            guard let shown = undoing?.id, !holdsUndo else { return }
            do { try await Task.sleep(for: .seconds(7)) } catch { return }
            if undoing?.id == shown { dropUndo() }
        }
        .onChange(of: toast) { _, next in
            if next != nil, holdsUndo { dropUndo() }
        }
    }

    /// VoiceOver and Switch Control take longer than a toast's seven seconds to reach its Undo.
    private var holdsUndo: Bool { voiceOverEnabled || switchControlEnabled }

    /// What a toast calls a parcel: its name, or "Parcel".
    private func name(of parcel: Parcel) -> String { parcel.label.nonEmpty ?? localizer.text("common.parcel") }

    /// The parcel or the order last archived, whose Undo the list offers, and its name.
    private var undoing: (id: UUID, name: String)? {
        if let parcel = store.undoParcel { return (parcel.id, name(of: parcel)) }
        if let order = store.undoOrder { return (order.id, order.label) }
        return nil
    }

    /// The toast's Undo and ⌘Z: the parcel or the order comes back from the archive.
    private func undo() {
        if let parcel = store.undoParcel { restore(parcel) } else if let order = store.undoOrder { restore(order) }
    }

    private func dropUndo() {
        store.undoParcel = nil
        store.undoOrder = nil
    }

    /// The list, and a parcel opened over it or beside it, as the window has room for.
    private func columns(_ layout: DeliveryListLayout, leaving: Set<UUID>) -> some View {
        Group {
            switch windowArrangement {
            case .stacked:
                // A parcel shown by itself beside the list goes back into it as the window turns: it never opens over the list.
                NavigationStack(path: Binding(
                    get: { navigation.shownAutomatically ? [] : navigation.path },
                    set: { path in
                        // The split view going away pops the parcel off the stack that takes its place, as the
                        // window turns. Nobody goes back that fast: the parcel stays.
                        if path.count < navigation.path.count, let stackedAt, stackedAt.timeIntervalSinceNow > -1 { return }
                        navigation.path = path
                    }
                )) {
                    list(layout, leaving: leaving)
                        .navigationDestination(for: UUID.self) {
                            page($0).id(PageID(parcel: $0, turn: pageTurn)).safeAreaInset(edge: .top, spacing: 0) { DemoModeBar() }
                                .handed(store, session, localizer, links, invitation)
                        }
                }
                .id(stackTurn)
            case .sideBySide:
                NavigationSplitView(columnVisibility: .constant(.all)) {
                    list(layout, leaving: leaving)
                        .toolbar(removing: .sidebarToggle)
                        .navigationSplitViewColumnWidth(
                            min: DeliveriesArrangement.listWidth(largeText: largeText),
                            ideal: largeText ? 480 : 380, max: largeText ? 560 : 480
                        )
                } detail: {
                    beside(layout)
                        .toolbar { besideToolbar }
                        .handed(store, session, localizer, links, invitation)
                }
                .navigationSplitViewStyle(.balanced)
                #if os(macOS)
                .toolbar { macAccountToolbar }
                #else
                // Its columns keep clear of the status bar themselves. Kept clear of it too, it left a white strip above.
                .ignoresSafeArea(.container, edges: .top)
                #endif
                // A fold turns the window compact a moment before the stack takes over. Folded into one column
                // on its way out, the split view would leave the parcel on the stack with no way back.
                .environment(\.horizontalSizeClass, .regular)
            }
        }
        .onGeometryChange(for: CGFloat.self) { $0.size.width } action: { windowWidth = $0 }
        .onChange(of: windowArrangement) { _, arrangement in
            if arrangement == .stacked { stackedAt = .now }
            lastArrangement = arrangement
            keptCard = topCard
            navigation.settle(arrangement, cards: rows(layout))
            settleSheets()
        }
        .onChange(of: rows(layout), initial: true) { _, rows in navigation.settle(windowArrangement, cards: rows) }
        .onChange(of: navigation.chosen) { _, chosen in savedParcel = chosen?.uuidString }
        // The parcel open when the system closed the app opens again, as it was, once the parcels are back.
        .onReceive(store.$parcels) { parcels in
            guard restoring else { return }
            guard let parcelID = savedParcel.flatMap(UUID.init(uuidString:)) else { restoring = false; return }
            var still = Transaction()
            still.disablesAnimations = true
            withTransaction(still) { restoring = !navigation.restore(parcelID, among: parcels.map(\.id)) }
        }
        #if !os(macOS)
        .sheet(isPresented: $stoppedResuming) { stoppedResume }
        #endif
        // The stopped banners' buttons need the shops the server offers, where nothing asked for them yet.
        .task(id: "\(shopAccount?.uuidString ?? "-") \(ShopStoppedBanner.of(store.parcels).map(\.id))") {
            await readShopRules()
        }
        .onReceive(NotificationCenter.default.publisher(for: .didOpenShopParcel)) { notification in
            openShopParcel(notification.object as? UUID, order: notification.userInfo?["order"] as? Bool == true)
        }
    }

    private var largeText: Bool { typeSize.isAccessibilitySize }

    /// How the list and an open parcel share the window.
    private var windowArrangement: DeliveriesArrangement {
        DeliveriesArrangement.resolve(
            width: windowWidth, regularWidth: horizontalSize == .regular, regularHeight: verticalSize == .regular,
            largeText: largeText, current: lastArrangement
        )
    }

    /// The parcel beside the list. It lets go of its parcel for the card after it, in the list as this
    /// draws it: by the time the page has archived or deleted the parcel, its card has moved.
    @ViewBuilder private func beside(_ layout: DeliveryListLayout) -> some View {
        if let parcelID = navigation.shown {
            page(parcelID, release: { [rows = rows(layout)] in navigation.leave(parcelID, cards: rows) })
                .id(PageID(parcel: parcelID, turn: pageTurn))
        } else {
            ExperimentalBackdrop()
        }
    }

    private func list(_ layout: DeliveryListLayout, leaving: Set<UUID>) -> some View {
        ZStack {
            ExperimentalBackdrop()
            content(layout, leaving: leaving)
        }
        .dropDestination(for: DroppedText.self) { items, _ in addDropped(items) }
        .background { keyboard(layout) }
        .focusedSceneValue(\.deliveriesMenu, MenuBar.shown ? menu(layout) : nil)
        .safeAreaInset(edge: .top, spacing: 0) { DemoModeBar() }
        .navigationTitle(localizer.text("native.deliveries"))
        .navigationBarTitleDisplayMode(.inline)
        .toolbar { toolbar }
        .safeAreaInset(edge: .bottom, spacing: 8) { bottomControls }
    }

    /// Each parcel's page is its own: one opened in another's place, as a notification does over the list, takes over
    /// neither the sheet open there nor what was typed in it.
    private struct PageID: Hashable {
        let parcel: UUID
        let turn: Int
    }

    @ViewBuilder private func page(_ parcelID: UUID, release: (() -> Void)? = nil) -> some View {
        switch pendingPages[parcelID] {
        case .order:
            OrderPage(
                orderID: parcelID, transition: parcelTransition, besideList: release != nil,
                focusesNumber: focusingNumber == parcelID,
                leave: { leavePending(parcelID, release: release) },
                added: { addedToOrder($0, from: parcelID, release: release) },
                needsAdd: { order, text in
                    openAdd(AddOpening(draft: SharedParcelDraft(label: order.label, trackingInput: text), order: order))
                }
            )
            .environment(\.keyboardInFront, keyboardFree && !searchFocused)
        case .shopWait:
            ShopWaitPage(waitID: parcelID, transition: parcelTransition, besideList: release != nil,
                         leave: { leavePending(parcelID, release: release) })
        case nil:
            parcelPage(parcelID, release: release)
        }
    }

    /// Opens the page of an order or a shop wait, as a parcel's opens.
    private func open(_ id: UUID, as page: PendingPage) {
        pendingPages[id] = page
        open(id)
    }

    /// Back from an order's or a wait's page: beside the list, to the first card; over it, to the list.
    private func leavePending(_ id: UUID, release: (() -> Void)?) {
        if let release { release() } else if navigation.shown == id { navigation.path = [] }
    }

    /// An order's number added on its page: the page closes and the new parcel shows, as after Add.
    private func addedToOrder(_ parcelID: UUID, from orderID: UUID, release: (() -> Void)?) {
        if !visibleParcels.contains(where: { $0.id == parcelID }) { clearFilters(quietly: true) }
        if release != nil {
            navigation.open(parcelID)
        } else {
            if navigation.shown == orderID { navigation.path = [] }
            revealParcelID = parcelID
        }
    }

    /// The order or wait shown beside the list, whose card the ring goes round.
    private var selectedPending: UUID? {
        guard windowArrangement == .sideBySide, let shown = navigation.shown, pendingPages[shown] != nil else { return nil }
        return shown
    }

    private func parcelPage(_ parcelID: UUID, release: (() -> Void)? = nil) -> some View {
        ParcelDetailView(parcelID: parcelID, transition: parcelTransition,
                         sample: parcelID == FirstOpenJourney.parcelID ? sample : nil, release: release,
                         covering: $pageCovered, listFree: isSelected && !listCovered, chosen: navigation.chosen == parcelID,
                         trackSuggested: { trackSuggested($0, label: $1) })
            .environment(\.keyboardInFront, keyboardFree && !searchFocused)
    }

    /// Opens a parcel from its card: over the list, or beside it in place of the one shown there. A busy device can lose
    /// a page on its way in: the list then stays up with that page as the open one, and the card would do nothing. Pressed
    /// again after a moment, it gets a new stack, with the page on it. A second press within that moment is a double tap.
    private func open(_ parcelID: UUID) {
        if windowArrangement == .stacked, navigation.chosen == parcelID, let openedAt, openedAt.timeIntervalSinceNow < -1 { stackTurn += 1 }
        openedAt = .now
        navigation.open(parcelID)
    }

    /// Shows a parcel asked for from outside the list, from a notification, a link or the widget: on the
    /// deliveries, with nothing left over them.
    private func show(_ parcelID: UUID) {
        closeSheets()
        navigation.open(parcelID)
    }

    /// Add, with the number a mistyped parcel's note suggests under that parcel's name, over the list it reveals the
    /// new parcel on.
    private func trackSuggested(_ number: String, label: String) {
        openAdd(AddOpening(draft: SharedParcelDraft(label: label, trackingInput: number)), onList: true)
    }

    /// The list, as the widget opens it. Beside a parcel, it is in view already.
    private func showList() {
        closeSheets()
        if !listShown { navigation.path = [] }
    }

    /// The deliveries in front, with nothing over them.
    private func closeSheets() {
        bringForward()
        links.makeWay()
        putAway()
    }

    /// Closes what the deliveries have open over the list or over a parcel's page.
    private func putAway() {
        showingAdd = false
        nextAdd = nil
        arriving = nil
        waiting = []
        showingAccount = false
        showingFilters = false
        sitePage = nil
        #if !os(macOS)
        stoppedResuming = false
        #endif
        prompts = CardPrompts()
        if pageCovered { pageTurn += 1 }
    }

    /// The parcels the list shows a card or a row for, in its order: the archive's rows count while they show.
    private func rows(_ layout: DeliveryListLayout) -> [UUID] {
        layout.rows(archiveOpen: hasCustomView || archivedExpanded)
    }

    /// The parcel whose card is marked as the one shown beside the list.
    private var selectedCard: UUID? { windowArrangement == .sideBySide ? navigation.shown : nil }

    /// Whether the list is on screen: always beside a parcel, and under the stack while nobody opened one over it.
    private var listShown: Bool { windowArrangement == .sideBySide || navigation.chosen == nil }

    /// Whether the keyboard reaches the deliveries: they are in front, with nothing open over the list or its parcel.
    private var keyboardFree: Bool {
        inFront && !showingAdd && !showingAccount && !showingFilters && sitePage == nil && prompts.idle
            && actionError == nil && links.route == nil && !pageCovered
    }

    /// The deliveries' keys, which do what their buttons do. The parcel's own are on its page.
    @ViewBuilder private func keyboard(_ layout: DeliveryListLayout) -> some View {
        let keys = DeliveriesKey.available(
            free: keyboardFree, searching: showingSearch, typing: searchFocused, arrangement: windowArrangement,
            navigation: navigation, cards: rows(layout), hasParcels: !store.parcels.isEmpty,
            canUndo: undoing != nil
        )
        if !keys.isEmpty {
            KeyboardShortcuts {
                if keys.contains(.add) {
                    Button(localizer.text("app.addParcel")) { openAdd() }
                        .keyboardShortcut(MenuKey.add)
                }
                if keys.contains(.find) {
                    Button(localizer.text("view.search")) { find() }.keyboardShortcut(MenuKey.find)
                }
                if keys.contains(.closeSearch) {
                    Button(localizer.text("view.hideSearch")) { closeSearch() }
                        .keyboardShortcut(.escape, modifiers: [])
                }
                if keys.contains(.undo), undoing != nil {
                    Button(localizer.text("app.undo")) { undo() }.keyboardShortcut("z", modifiers: .command)
                }
                if keys.contains(.previous) {
                    Button(localizer.text("app.previousParcel")) { step(-1, through: rows(layout)) }
                        .keyboardShortcut(.upArrow, modifiers: [])
                }
                if keys.contains(.next) {
                    Button(localizer.text("app.nextParcel")) { step(1, through: rows(layout)) }
                        .keyboardShortcut(.downArrow, modifiers: [])
                }
                if keys.contains(.open), let parcelID = navigation.shown {
                    Button(localizer.text("detail.open")) { open(parcelID) }.keyboardShortcut(.return, modifiers: [])
                }
            }
        }
    }

    /// What the menu bar's Add, Search and Refresh do now. Refresh also works where the list has no button.
    private func menu(_ layout: DeliveryListLayout) -> DeliveriesMenu {
        let keys = DeliveriesKey.available(
            free: keyboardFree, searching: showingSearch, typing: searchFocused, arrangement: windowArrangement,
            navigation: navigation, cards: rows(layout), hasParcels: !store.parcels.isEmpty,
            canUndo: undoing != nil
        )
        return DeliveriesMenu(
            add: keys.contains(.add) ? { openAdd() } : nil,
            find: keys.contains(.find) ? find : nil,
            refresh: keyboardFree && listShown && !store.parcels.isEmpty && !store.refreshing
                ? { Task { await refreshFromButton() } } : nil
        )
    }

    /// Opens the search with the cursor in it.
    private func find() {
        withAnimation(reduceMotion ? nil : .snappy(duration: 0.3)) { showingSearch = true }
        searchFocused = true
    }

    /// Closes the search, as Escape does: the field never hears that key.
    private func closeSearch() {
        withAnimation(reduceMotion ? nil : .snappy(duration: 0.3)) { showingSearch = false }
        searchFocused = false
    }

    /// Shows the card before or after the parcel beside the list, and brings it into view.
    private func step(_ offset: Int, through cards: [UUID]) {
        if let card = navigation.step(offset, through: cards) { steppedCard = card }
    }

    private func settleSheets() {
        if !showingAdd, !showingAccount, !showingFilters { sheetsAsForms = windowArrangement == .sideBySide }
    }

    /// The filters open in a sheet as on a phone, or in a popover where the list has room around it.
    private func filtersShown(asPopover: Bool) -> Binding<Bool> {
        Binding(get: { showingFilters && sheetsAsForms == asPopover }, set: { showingFilters = $0 })
    }

    private var filters: some View {
        ParcelFilterView(status: $statusFilter, carrier: $carrierFilter, sort: $sort, carriers: availableCarriers)
            .environmentObject(localizer)
    }

    /// Add stands over the whole screen as on a phone, or as a form where the list has room around it.
    private func addShown(asForm: Bool) -> Binding<Bool> {
        Binding(get: { showingAdd && sheetsAsForms == asForm }, set: { showingAdd = $0 })
    }

    private var addParcel: some View {
        AddParcelView(draft: sharedDraft, order: numberFor, arriving: arriving, scanning: scanning, onOpenParcel: showFromAdd, onAdded: { id in
            trackLinkAdd.added(from: sharedDraft)
            if showingAdd && scenePhase == .active { addedParcelID = id }
        }, onArriving: answerArriving, onKept: showKept, onImport: importFromShop, onWay: openWay)
            .id(numberFor?.id)
            .onAppear { addStands = true }
            .environmentObject(store)
            .environmentObject(session)
            .environmentObject(localizer)
    }

    /// What Add opens with: text, an order's number to give, or the scanner.
    private struct AddOpening {
        var draft: SharedParcelDraft?
        var order: ParcelOrder?
        var scanning = false
    }

    /// Add has closed and is still on its way down. Opened again then, it would come back as it was, still saving what
    /// it has saved: a new one waits until it has gone (`addClosed`).
    private var addClosing: Bool { addStands && !showingAdd }

    /// Opens Add, over the list itself where `onList`, once one on its way down has gone.
    private func openAdd(_ opening: AddOpening = AddOpening(), onList: Bool = false) {
        let closing = addClosing
        if onList { showList() }
        if closing {
            nextAdd = opening
            return openOnceGone()
        }
        sharedDraft = opening.draft
        if let order = opening.order { numberFor = order }
        scanning = opening.scanning
        showingAdd = true
    }

    /// `addClosed` opens what waits for Add to go. Should the screen never say that it has, two seconds are enough, for
    /// this Add alone: the next one may be on its way down by then.
    private func openOnceGone() {
        onceGone?.cancel()
        onceGone = Task {
            try? await Task.sleep(for: .seconds(2))
            if !Task.isCancelled, addClosing { addClosed() }
        }
    }

    /// A parcel Add found in Peek already, in front: the numbers that wait for Add come after it.
    private func showFromAdd(_ parcelID: UUID) {
        let next = waiting
        show(parcelID)
        waiting = next
    }

    /// Fills Add with a number that arrived: the order's own, or another parcel's, for which Add starts afresh.
    private func answerArriving(forOrder: Bool) {
        guard let arrived = arriving else { return }
        arriving = nil
        if !forOrder { numberFor = nil }
        fill(arrived)
    }

    private func fill(_ arrived: ArrivingNumber) {
        sharedDraft = arrived.draft
        if arrived.counted { trackLinkAdd.shown(arrived.draft) }
    }

    /// Opens Add with a number shared or linked, over the list it reveals the new parcel on, in front from any tab. Add
    /// already open takes it once it is not saving (`ArrivingNumberQuestion`): in place of what it holds, or, open for an
    /// order, asking first which parcel the number is for, unless the order took one of several already. Of several, the
    /// first goes in, and Add opens again with each of the others as it closes. All wait for an Add on its way down.
    private func receive(_ arrived: [ArrivingNumber]) {
        guard !arrived.isEmpty else { return }
        let open = showingAdd, closing = addClosing
        // One that waits for Add to be done, or gone, keeps its place, and a text that comes twice is one.
        let before: [ArrivingNumber] = (arriving.map { [$0] } ?? []) + waiting
        var line: [ArrivingNumber] = []
        for number in arriving != nil || closing ? before + arrived : arrived + before
        where !line.contains(where: { $0.draft.trackingInput == number.draft.trackingInput }) { line.append(number) }
        if closing {
            showList()
            waiting = line
            return openOnceGone()
        }
        if !open || !store.orders.contains(where: { $0.id == numberFor?.id }) {
            showList()
            showingAdd = true
        }
        let first = line.removeFirst()
        if open { arriving = first } else { fill(first) }
        waiting = line
    }

    /// Opens Add as it was asked for while it was on its way down, or with the next number that arrived while it was
    /// there, once nothing else is over the list.
    private func addNext() {
        guard !showingAdd, !addStands else { return }
        if let opening = nextAdd {
            nextAdd = nil
            return openAdd(opening)
        }
        guard let next = arriving ?? waiting.first else { return }
        if arriving == nil { waiting.removeFirst() }
        arriving = nil
        fill(next)
        showingAdd = true
    }

    /// The orders and waits for a shop Add just kept show in the list, as a parcel just added does.
    private func showKept(_ ids: [UUID]) {
        let shown = Set(visibleOrders.map(\.id) + visibleWaits.map(\.id))
        if !shown.isSuperset(of: ids) { clearFilters(quietly: true) }
    }

    /// Add's offer of Import from shops for `shop`: Add closes, and Settings opens on Import from shops, which pushes the
    /// shop's page (`ShopResumes`): on a phone or iPad once Add has gone, on the Mac in Settings' window.
    private func importFromShop(_ shop: String) {
        ShopResumes.shared.open(shop: shop)
        closeAddForSettings()
    }

    /// One of Add's other ways: Add closes, and Settings opens on its page (`AddWays`), as for a shop's page.
    private func openWay(_ way: AddWay) {
        AddWays.shared.ask(way)
        closeAddForSettings()
    }

    /// Closes Add, and opens Settings: on a phone or iPad once Add has gone, on the Mac in Settings' window.
    private func closeAddForSettings() {
        showingAdd = false
        #if os(macOS)
        openSettings()
        #else
        settingsAfterAdd = true
        #endif
    }

    private func addClosed() {
        onceGone?.cancel()
        onceGone = nil
        addStands = false
        scanning = false
        numberFor = nil
        if settingsAfterAdd {
            settingsAfterAdd = false
            showingAccount = true
        } else {
            addNext()
        }
        if let id = addedParcelID, scenePhase == .active {
            // The card comes into view without a word, so VoiceOver says it was added once it has read where it is back to.
            AccessibilityNotification.Announcement.queued(localizer.text("link.added")).post()
            if !visibleParcels.contains(where: { $0.id == id }) { clearFilters(quietly: true) }
            revealParcelID = id
        }
        addedParcelID = nil
    }

    private func content(_ layout: DeliveryListLayout, leaving: Set<UUID>) -> some View {
        ScrollViewReader { proxy in
            ScrollView {
                LazyVStack(alignment: .leading, spacing: 24) {
                    VStack(alignment: .leading, spacing: 10) {
                        if let notice = store.appNotice { appNotice(notice) }
                        if !finds.found.isEmpty { shopFound }
                        shopStopped
                        if !store.parcels.isEmpty { listOverview(layout) }
                        if showingSearch { searchControls }
                        if hasCustomView { filterChips }
                        // The server is down for maintenance: the list stays, and comes back up to date by itself.
                        if let notice = store.serverDown, !store.parcels.isEmpty {
                            MaintenanceBanner(text: localizer.maintenanceText(notice, readAt: store.listReadAt), symbol: notice.symbol)
                        }
                        if let message = store.errorMessage {
                            NoticeBanner(
                                symbol: "wifi.exclamationmark",
                                title: localizer.text(store.authenticationRequired ? "app.signInNeeded" : "app.trackingBreak"),
                                message: store.usingCachedData ? LittleWords.sentences(message, localizer.text("app.cachedData")) : message,
                                tint: Brand.warning,
                                actionTitle: localizer.text(store.authenticationRequired ? "app.signInAgain" : "app.tryAgain"),
                                action: { Task { await store.load(showSpinner: true) } }
                            )
                        }
                        listEmptyState(layout)
                        // At the largest text sizes the invitation would cover the list: it scrolls with it instead.
                        if shouldShowNotificationInvitation, largeText { NotificationPromptView().id(session.user?.id) }
                        if let nextParcel = layout.next { nextCard(nextParcel, leaving: leaving) }
                        ForEach(layout.attention) { parcel in card(parcel, flagged: true, leaving: leaving) }
                        ForEach(layout.remaining) { parcel in card(parcel, flagged: false, leaving: leaving) }
                        // Then what has no number yet: the waits for shops, then the orders, each opening a page of its own.
                        ShopWaitCards(waits: visibleWaits, transition: parcelTransition, selected: selectedPending) { wait in
                            open(wait.id, as: .shopWait)
                        }
                        OrderCards(orders: visibleOrders, transition: parcelTransition, selected: selectedPending,
                                   swipe: orderSwipe(for:), menu: menu(for:)) { order in
                            focusingNumber = nil
                            open(order.id, as: .order)
                        } onAddNumber: { order in
                            focusingNumber = order.id
                            open(order.id, as: .order)
                        }
                    }
                    // Someone following parcels without an account is offered one, quietly, and may hide it after a while.
                    if session.isGuest, !store.parcels.isEmpty, !hasCustomView, accountInvitation.stands {
                        DeviceAccountRow(invitation: accountInvitation)
                    }
                    ForEach(layout.sections) { section in sectionContent(section, next: layout.next) }
                    // Archived orders and no archived parcel: the archive holds the orders alone.
                    if !layout.sections.contains(where: { $0.kind == .archived }), !archivedOrders.isEmpty {
                        archive(ParcelSection(kind: .archived, parcels: []))
                    }
                    // The foot ends the list once there is one: the first load shows its own message.
                    if !(store.loading && store.parcels.isEmpty) {
                        DeliveriesFoot(configuration: session.configuration) { sitePage = SitePage(url: $0) }
                    }
                }
                .padding(.horizontal, 16)
                // A wide window keeps the cards to a readable column. The list's space stays the whole
                // scroll content, which is what a card's picture and flight are measured in.
                .frame(maxWidth: 660)
                .frame(maxWidth: .infinity)
                .padding(.top, 8)
                .padding(.bottom, 28)
                .animation(reduceMotion ? nil : .snappy(duration: 0.32), value: store.parcels.filter { !$0.isArchived }.map(\.id))
                .coordinateSpace(.named(DeliveryListSpace.name))
                // A card that takes another place is flown there, over the list and moving with it.
                .overlay(alignment: .topLeading) {
                    ZStack(alignment: .topLeading) {
                        ForEach(flights) { flight in
                            DeliveredFlightCard(flight: flight, progress: flightProgress, transition: parcelTransition)
                        }
                    }
                }
                .background { DeliveryScrollProbe(places: places) }
                #if os(iOS)
                .modifier(PullToRefreshSpace(model: pull, pullLabel: localizer.text("app.pullToRefresh")))
                #endif
            }
            .scrollIndicators(.hidden)
            #if os(macOS)
            .onGeometryChange(for: CGRect.self) { $0.frame(in: .global) } action: { places.list = $0 }
            #endif
            #if os(iOS)
            .onScrollGeometryChange(for: PullGeometry.self, of: PullGeometry.init) { _, geometry in
                pull.track(geometry)
            }
            .refreshable {
                // SwiftUI cancels this task while the list redraws for the refresh,
                // which cancelled the request and reported a connection error. The
                // pull waits for a task of its own instead.
                await Task { await refreshFromPull() }.value
            }
            #endif
            .overlay {
                if store.loading && store.parcels.isEmpty {
                    VStack(spacing: 12) {
                        ProgressView().controlSize(.large)
                        Text(localizer.text("app.opening"))
                            .font(.subheadline)
                            .foregroundStyle(Brand.secondaryText)
                    }
                }
            }
            .task(id: revealParcelID) {
                guard let id = revealParcelID else { return }
                await Task.yield()
                guard !Task.isCancelled, revealParcelID == id else { return }
                withAnimation(reduceMotion ? nil : .smooth(duration: 0.35)) {
                    proxy.scrollTo(id, anchor: .center)
                } completion: {
                    guard revealParcelID == id, scenePhase == .active else { return }
                    parcelBurstID = id
                    revealParcelID = nil
                }
            }
            .onScrollPhaseChange { _, phase in
                if phase == .interacting { revealParcelID = nil; parcelBurstID = nil }
                if phase == .idle { topCard = places.topmost }
            }
            .task(id: keptCard) {
                guard let id = keptCard else { return }
                await Task.yield()
                proxy.scrollTo(id, anchor: .top)
                keptCard = nil
            }
            .task(id: steppedCard) {
                guard let id = steppedCard else { return }
                withAnimation(reduceMotion ? nil : .snappy(duration: 0.25)) { proxy.scrollTo(id) }
                steppedCard = nil
            }
        }
    }

    @ToolbarContentBuilder private var toolbar: some ToolbarContent {
        if windowArrangement == .stacked {
            ToolbarItem(placement: .topBarTrailing) { accountButton }
        }

        // The mark stands at the leading edge on its own tile, not on a control's glass. It is drawn as one image:
        // beside a parcel, the list's bar draws an item's shapes with vibrancy, which greyed the eyes.
        if #available(iOS 26.0, macOS 26.0, *) {
            ToolbarItem(placement: markPlacement) { PeekMark(size: 30).drawingGroup() }
                .sharedBackgroundVisibility(.hidden)
        } else {
            ToolbarItem(placement: markPlacement) { PeekMark(size: 30).drawingGroup() }
        }

        if windowArrangement == .stacked {
            ToolbarItem(placement: .topBarLeading) { addButton }
        }
    }

    /// Over the list. A Mac puts a split view's leading items at the start of the parcel's column instead, where they
    /// crowd the tabs: there the mark stays in the list's own part of the toolbar.
    private var markPlacement: ToolbarItemPlacement {
        #if os(macOS)
        .automatic
        #else
        .topBarLeading
        #endif
    }

    /// Beside a parcel, adding one and the account stand at the window's trailing edge with the parcel's menu,
    /// as on an iPhone Duo, rather than in the list's bar. On a Mac the account stands before them, on its own.
    @ToolbarContentBuilder private var besideToolbar: some ToolbarContent {
        ToolbarItem(placement: .topBarTrailing) { addButton }
        #if os(iOS)
        ToolbarItem(placement: .topBarTrailing) { accountButton }
        #endif
    }

    #if os(macOS)
    /// The account before adding and the parcel's menu: the window's toolbar puts the split view's items ahead of a
    /// column's.
    private var macAccountToolbar: some ToolbarContent {
        AccountToolbarItem { showingAccount = true }
    }
    #endif

    private var addButton: some View {
        Button { openAdd() } label: {
            Image(systemName: "plus")
                .font(.body.weight(.semibold))
                .foregroundStyle(Brand.ink)
                .frame(width: 34, height: 34)
        }
        .accessibilityLabel(localizer.text("app.addParcelAria"))
        .dropDestination(for: DroppedText.self) { items, _ in addDropped(items) }
    }

    private var accountButton: some View {
        AccountToolbarButton { showingAccount = true }
            .environment(\.keyboardInFront, keyboardFree)
    }

    /// What Import from shops' reads on opening did, in one line under the server's notice (`ShopFinds.line`): the
    /// packages they added by themselves, else those they couldn't add, counted each time the list shows it anew and as
    /// it is tapped (by shop), which opens that find's list. Where it says what they added, its × puts it away, the
    /// finds seen, counted (by shop).
    @ViewBuilder private var shopFound: some View {
        if let line = finds.line {
            let rules = line.find.read.rules
            ShopFoundLine(text: localizer.text(line.key, ["count": line.count, "shop": rules.name]),
                          review: localizer.text("shopImport.review"), closeLabel: localizer.text("common.close"),
                          action: {
                              DeliveryAnalytics.shared.action(line.opened, reason: rules.shop)
                              finds.review(line.find)
                          },
                          close: line.closed.map { event in
                              {
                                  DeliveryAnalytics.shared.action(event, reason: rules.shop)
                                  finds.putAway()
                              }
                          })
            .task(id: finds.found.map(\.read.id)) { DeliveryAnalytics.shared.action(line.shown, reason: rules.shop) }
        }
    }

    /// A banner for each site and reason among the list's parcels whose updates stopped (`ShopStoppedBanner`), under the
    /// line of what the reads on opening did, with the button the parcel's page shows where Import from shops opens the
    /// site on this device.
    @ViewBuilder private var shopStopped: some View {
        ForEach(ShopStoppedBanner.of(store.parcels)) { banner in
            ShopStoppedBannerView(banner: banner, action: shopRules(opening: banner.site) == nil ? nil : {
                resumeShop(banner)
            })
        }
    }

    /// Whom Import from shops is kept for on this device, as Settings shows it.
    private var shopAccount: UUID? { ShopImportStore.account(store.shopImportOwner) }

    /// The rules of the shop the server opens `site` of on this device; nil where it opens it to none.
    private func shopRules(opening site: String) -> ShopImportRules? {
        guard let account = shopAccount else { return nil }
        return shopImport.offer(for: account)?.offeredShops.first { $0.openSites.contains { $0.site == site } }
    }

    /// A stopped banner's button, counted (`shop-stopped-open`, spot `banner`): Import from shops' sign-in to its site
    /// again, its check or its connection, as the parcel's page opens it (`ShopResumes`): in a sheet over the list that
    /// closes once it is done, or on the Mac in Settings' window.
    private func resumeShop(_ banner: ShopStoppedBanner) {
        ShopStopped.opened(banner.pause, spot: "banner")
        ShopResumes.shared.ask(site: banner.site, pause: banner.pause)
        #if os(macOS)
        openSettings()
        #else
        stoppedResuming = true
        #endif
    }

    #if !os(macOS)
    /// Import from shops over the list, for a stopped banner's site, with Close.
    @ViewBuilder private var stoppedResume: some View {
        if let account = shopAccount {
            NavigationStack {
                ShopImportPage(store: shopImport, account: account, onResumed: { stoppedResuming = false })
                    .toolbar {
                        ToolbarItem(placement: .cancellationAction) {
                            Button(localizer.text("common.close")) { stoppedResuming = false }
                        }
                    }
                    .handed(store, session, localizer)
            }
        }
    }
    #endif

    /// Which shops the server lets the account, or a guest, import from, where a stopped banner needs them and nothing
    /// asked for them yet.
    private func readShopRules() async {
        guard !ShopStoppedBanner.of(store.parcels).isEmpty, shopImport.offer(for: shopAccount) == nil,
              let owner = store.shopImportOwner, let client = store.shopImportClient() else { return }
        await shopImport.read(owner, client: client)
    }

    /// The server's notice, above everything else in the list, the empty list's welcome included.
    @ViewBuilder
    private func appNotice(_ notice: AppNotice) -> some View {
        if let text = AppNotices.text(notice, language: localizer.language) {
            let button = AppNotices.button(notice)
            AppNoticeBanner(
                text: text,
                buttonTitle: button.map {
                    switch $0 {
                    case .update: localizer.text("appNotice.update")
                    case let .website(_, site): localizer.text("appNotice.website", ["site": site])
                    }
                },
                closeLabel: localizer.text("common.close"),
                action: {
                    switch button {
                    case .update: openURL(AppConfiguration.storeURL)
                    case let .website(url, _): sitePage = SitePage(url: url)
                    case nil: break
                    }
                },
                hide: { withAnimation(reduceMotion ? nil : .snappy) { store.hideAppNotice(notice.id) } }
            )
        }
    }

    private func listOverview(_ layout: DeliveryListLayout) -> some View {
        HStack(spacing: 8) {
            if !layout.active.isEmpty {
                // At the largest text sizes the heading gets a little smaller rather than break in two.
                Text(localizer.text("app.onTheWaySection"))
                    .font(.headline.weight(.semibold))
                    .lineLimit(largeText ? 1 : nil)
                    .minimumScaleFactor(largeText ? 0.75 : 1)
                    .layoutPriority(1)
                    .accessibilityAddTraits(.isHeader)
                Text("\(layout.active.count)")
                    .contentTransition(.numericText())
                    .font(.caption2.monospacedDigit())
                    .foregroundStyle(Brand.secondaryText)
                    .padding(.horizontal, 6).frame(minHeight: 20)
                    .background(.secondary.opacity(0.09), in: Capsule())
                    .fixedSize()
            }
            Spacer(minLength: 0)
            // Sorting stands beside the search rather than inside it, as on the web; a dot says the list isn't in its
            // usual order or shows only some parcels.
            Button {
                searchFocused = false
                if sheetsAsForms { CrashReports.opens(.filters) }
                showingFilters = true
            } label: {
                Image(systemName: "line.3.horizontal.decrease")
                    .font(.body.weight(.regular))
                    // The tools keep to their 44-point squares: past the first accessibility size their symbols would
                    // spill out of them, over each other and the edge.
                    .dynamicTypeSize(...DynamicTypeSize.accessibility1)
                    .overlay(alignment: .topTrailing) {
                        if filtered {
                            Circle().fill(ExperimentalPalette.transit).frame(width: 6, height: 6)
                                .background(Circle().fill(Brand.background).padding(-2))
                                .offset(x: 4, y: -4)
                                .transition(.scale.combined(with: .opacity))
                        }
                    }
                    .frame(width: 44, height: 44)
                    .contentShape(Rectangle())
            }
            .animation(reduceMotion ? nil : .snappy(duration: 0.2), value: filtered)
            .accessibilityLabel(localizer.text("view.sortFilter"))
            .accessibilityValue(filtered ? localizer.text("view.customized") : "")
            .accessibilityIdentifier("deliveries.filters")
            // Beside a parcel, a popover off the button, over the list it sorts.
            .popover(isPresented: filtersShown(asPopover: true)) {
                filters.frame(minWidth: 340, idealWidth: 380, minHeight: 440, idealHeight: 620)
            }
            Button {
                withAnimation(reduceMotion ? nil : .snappy(duration: 0.3)) { showingSearch.toggle() }
                searchFocused = showingSearch
            } label: {
                Image(systemName: "magnifyingglass")
                    .font(.body.weight(.regular))
                    .dynamicTypeSize(...DynamicTypeSize.accessibility1)
                    .frame(width: 44, height: 44)
                    .background(showingSearch || searched ? Brand.ink.opacity(0.06) : .clear, in: Circle())
            }
            .accessibilityLabel(localizer.text(showingSearch ? "view.hideSearch" : "view.search"))
            .accessibilityIdentifier("deliveries.search")
            // ⌘R presses it.
            if windowArrangement.showsRefreshButton(voiceOver: voiceOverEnabled, switchControl: switchControlEnabled) {
                // While the parcels are checked, the arrow turns where it is (pulses with Reduce Motion), at full
                // strength, rather than giving way to a spinner.
                Button {
                    guard !store.refreshing else { return }
                    Task { await refreshFromButton() }
                } label: {
                    Image(systemName: "arrow.clockwise")
                        .font(.body.weight(.regular))
                        .dynamicTypeSize(...DynamicTypeSize.accessibility1)
                        .symbolEffect(.rotate, isActive: store.refreshing && !reduceMotion)
                        .symbolEffect(.pulse, isActive: store.refreshing && reduceMotion)
                        .frame(width: 44, height: 44)
                }
                .keyboardShortcut(keyboardFree ? MenuKey.refresh : nil)
                .accessibilityLabel(localizer.text(store.refreshing ? "app.refreshing" : "app.refresh"))
                .accessibilityIdentifier("deliveries.refresh")
            }
        }
        .foregroundStyle(Brand.ink)
        .buttonStyle(.plain)
    }

    /// One quiet field, as the system's own search fields are: no box around it, its tools inside it.
    private var searchControls: some View {
        HStack(spacing: 7) {
            Image(systemName: "magnifyingglass").foregroundStyle(Brand.secondaryText).accessibilityHidden(true)
            TextField(placeholder: localizer.text("view.searchPlaceholder"), text: $query)
                .drawnField()
                .textInputAutocapitalization(.never)
                .autocorrectionDisabled()
                .submitLabel(.search)
                .focused($searchFocused)
                .onAppear { searchFocused = true }
                .accessibilityLabel(localizer.text("view.search"))
            if !query.isEmpty {
                Button { query = "" } label: {
                    Image(systemName: "xmark.circle.fill").foregroundStyle(.tertiary).frame(width: 30, height: 44).contentShape(Rectangle())
                }
                .accessibilityLabel(localizer.text("view.clear"))
                .transition(.opacity.combined(with: .scale(scale: 0.7)))
            }
        }
        .padding(.leading, 13).padding(.trailing, query.isEmpty ? 13 : 5).frame(minHeight: 44)
        .background(Brand.ink.opacity(0.06), in: Capsule())
        .animation(reduceMotion ? nil : .snappy(duration: 0.2), value: query.isEmpty)
        .font(.subheadline)
        .buttonStyle(.plain)
        .transition(.opacity.combined(with: .scale(scale: 0.94, anchor: .top)).combined(with: .offset(y: -10)))
    }

    @ViewBuilder private func listEmptyState(_ layout: DeliveryListLayout) -> some View {
        if !store.loading {
            if store.parcels.isEmpty, let notice = store.serverDown {
                // Nothing saved to show while the server is down: no invitation to add a first parcel, only when it is back.
                ContentUnavailableView {
                    Label(localizer.text(notice.unanswered ? "app.trackingBreak" : "maintenance.title"), systemImage: notice.symbol)
                } description: {
                    Text(notice.unanswered || notice.planned && notice.backAround != nil
                         ? localizer.maintenanceText(notice, readAt: nil) : localizer.text("maintenance.description"))
                }
                .frame(maxWidth: .infinity).padding(.vertical, 32)
                .accessibilityIdentifier("deliveries.maintenance")
            // A parcel a shop is still to ship, or an order waiting for its number, is on its way: its card stands where
            // the empty list's words would.
            } else if store.parcels.isEmpty, store.shopWaits.waits.isEmpty, store.orders.isEmpty {
                // Not where the list could not be read: the notice says so, and nobody knows yet that it is empty.
                if store.errorMessage == nil {
                    DeliveriesEmptyState(transition: parcelTransition, onAdd: add) {
                        sample = FirstOpenJourney.delivered(localizer: localizer)
                        open(FirstOpenJourney.parcelID)
                    }
                }
            } else if layout.visible.isEmpty, shownPending == 0 {
                ContentUnavailableView {
                    Label(localizer.text("view.noResultsTitle"), systemImage: "magnifyingglass")
                } description: { Text(localizer.text("view.noResultsDescription")) }
                actions: { Button(localizer.text("view.clear")) { clearFilters() } }
                    .frame(maxWidth: .infinity).padding(.vertical, 32)
            // Someone without an account is not told to track another parcel while the row under the cards speaks to
            // them; once they hid it, they are, as with an account. A card held where it was on its way, delivered,
            // is still on its way to the list: the words wait for it to leave.
            } else if !(session.isGuest && accountInvitation.stands), !hasCustomView, store.errorMessage == nil,
                      delivered.arranged(store.parcels).allSatisfy(\.isDelivered), store.shopWaits.waits.isEmpty,
                      store.orders.isEmpty {
                VStack(spacing: 12) {
                    Image(systemName: "checkmark").font(.system(size: 36, weight: .ultraLight))
                        .foregroundStyle(Brand.secondaryText).padding(.bottom, 6).accessibilityHidden(true)
                    Text(localizer.text("app.allArrived")).font(.title2.weight(.semibold))
                    Text(localizer.text("app.allArrivedDescription")).font(.subheadline).foregroundStyle(Brand.secondaryText)
                    Button(localizer.text("app.trackAnother")) { openAdd() }
                        .buttonStyle(.borderedProminent).tint(Brand.accent).foregroundStyle(Brand.onAccent)
                        .padding(.top, 6)
                }
                .multilineTextAlignment(.center).frame(maxWidth: .infinity).padding(.vertical, 32)
                .accessibilityIdentifier("deliveries.allArrived")
            }
        }
    }

    /// Holds the pull open until every parcel has been checked, 10 s at most (the
    /// parcels still being checked then say so themselves), then shows the result
    /// on the seal before letting go, as the web app does.
    private func refreshFromPull() async {
        pull.begin(label: localizer.text("app.refreshing"))
        let started = ContinuousClock.now
        let result = await checkAllParcels()
        // A check that answers at once still shows the arrow turning.
        try? await Task.sleep(until: started + .milliseconds(900), clock: .continuous)
        switch result {
        case .failed? where store.serverDown != nil:
            // The notice above the list already says the server is down: no warning on top of it.
            finishPull(succeeded: false, label: localizer.text(store.serverDown?.unanswered == true ? "detail.checkFailed" : "maintenance.title"))
            try? await Task.sleep(for: .milliseconds(1100))
        case .failed(let message)?:
            finishPull(succeeded: false, label: localizer.text("detail.checkFailed"))
            try? await Task.sleep(for: .milliseconds(1100))
            toast = ListToast(text: message, warning: true)
        case .stillChecking?:
            // The checks keep running, so the arrow keeps turning under the message.
            let label = localizer.text("app.refreshTimeout")
            pull.update(label: label)
            AccessibilityNotification.Announcement(label).post()
            try? await Task.sleep(for: .milliseconds(1100))
        case let result?:
            finishPull(succeeded: true, label: localizer.text(result.messageKey))
            try? await Task.sleep(for: .milliseconds(700))
        case nil:
            break
        }
        // The list goes back up with the gap as the seal fades.
        withAnimation(reduceMotion ? nil : .easeOut(duration: 0.3)) { pull.settle() }
    }

    /// The button turns while the parcels are checked, then says how it went.
    private func refreshFromButton() async {
        switch await checkAllParcels() {
        case .failed? where store.serverDown != nil:
            AccessibilityNotification.Announcement(localizer.maintenanceText(store.serverDown ?? .unannounced, readAt: nil)).post()
        case .failed(let message)?:
            toast = ListToast(text: message, warning: true)
            AccessibilityNotification.Announcement(message).post()
        case let result?:
            toast = ListToast(text: localizer.text(result.messageKey))
            AccessibilityNotification.Announcement(localizer.text(result.messageKey)).post()
        case nil:
            break
        }
    }

    private func finishPull(succeeded: Bool, label: String) {
        pull.finish(succeeded: succeeded, label: label)
        AccessibilityNotification.Announcement(label).post()
    }

    /// Nil when the check was interrupted, such as by signing out.
    private func checkAllParcels() async -> ParcelStore.RefreshResult? {
        let previousOutcome = store.refreshOutcome?.id
        // The waits for shops to ship are read beside the check, whose own read of the list brings any they became.
        Task { await store.loadShopWaits(readingParcels: false) }
        Task { await store.loadOrders() }
        do {
            if case .completed(let result) = try await store.refreshAll() { return result }
            // The store finishes a queued check in the background; wait for its outcome.
            for await refreshing in store.$refreshing.values where !refreshing { break }
            guard let outcome = store.refreshOutcome, outcome.id != previousOutcome else { return nil }
            return outcome.result
        } catch where error.isCancellation {
            return nil
        } catch {
            return .failed(localizer.errorMessage(error))
        }
    }

    @ViewBuilder private var bottomControls: some View {
        if let undoing {
            InlineToast(
                text: localizer.text("app.archivedToast", ["name": undoing.name]),
                button: localizer.text("app.undo"),
                symbol: "archivebox.fill",
                tint: ExperimentalPalette.ochre
            ) { undo() }
            .padding(.horizontal, 16)
            .padding(.bottom, 5)
            .transition(.move(edge: .bottom).combined(with: .opacity))
        } else if let toast {
            InlineToast(
                text: toast.text,
                button: nil,
                symbol: toast.symbol,
                tint: toast.tint,
                lines: toast.leftOnDevice || toast.postcodeKept ? nil : 2,
                action: nil
            )
            .padding(.horizontal, 16)
            .padding(.bottom, 5)
            .transition(.move(edge: .bottom).combined(with: .opacity))
            .task(id: toast) {
                // A newer message gets its own four seconds; the parcels left on this iPhone, eight.
                try? await Task.sleep(for: .seconds(toast.leftOnDevice ? 8 : 4))
                if self.toast == toast { self.toast = nil }
            }
        } else if shouldShowNotificationInvitation, !largeText {
            HStack {
                Spacer(minLength: 0)
                NotificationPromptView()
                    .id(session.user?.id)
                    .frame(maxWidth: 380)
                Spacer(minLength: 0)
            }
            .padding(.horizontal, 16)
            .padding(.bottom, 8)
        }
    }

    private var shouldShowNotificationInvitation: Bool {
        isSelected && (scenePhase == .active || store.notificationEnableInProgress)
            && listShown && !showingAdd && !showingAccount && !showingFilters && sitePage == nil && !prompts.covers
            && !showingSearch && !searchFocused && !store.refreshing && actionError == nil
            && addedParcelID == nil && revealParcelID == nil && parcelBurstID == nil
            && store.shouldInviteNotifications
    }

    private var visibleParcels: [Parcel] {
        ParcelOrganizer.visible(
            store.parcels,
            query: query,
            status: statusFilter,
            carrier: carrierFilter,
            sort: sort,
            catalog: catalog,
            language: localizer.language
        )
    }

    /// The orders without a number and the waits for a shop to ship are searched and filtered as the parcels are.
    private var visibleOrders: [ParcelOrder] {
        ParcelOrders.sorted(store.orders, query: query, status: statusFilter, carrier: carrierFilter)
    }

    private var visibleWaits: [ShopWait] {
        store.shopWaits.waits.filter { $0.shows(query: query, status: statusFilter, carrier: carrierFilter, localizer: localizer) }
    }

    /// How many of them the search and filters leave, the archived ones too: the list's count adds them to its parcels.
    private var shownPending: Int { visibleOrders.count + visibleWaits.count + archivedOrders.count }

    private var availableCarriers: [CarrierID] {
        Array(Set(store.parcels.map(\.carrier))).sorted {
            catalog.info(for: $0, language: localizer.language).displayName.compare(
                catalog.info(for: $1, language: localizer.language).displayName, options: .caseInsensitive, locale: localizer.language.locale
            ) == .orderedAscending
        }
    }

    private var searched: Bool { !query.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty }

    /// A status, a carrier or an order other than the usual one, which the filters' button marks.
    private var filtered: Bool { statusFilter != .all || carrierFilter != nil || sort != .standard }

    private var hasCustomView: Bool { searched || filtered }

    private var filterChips: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            HStack(spacing: 8) {
                if searched {
                    filterChip("“\(query)”") { query = "" }
                }
                if statusFilter != .all {
                    filterChip(localizer.text(statusFilter.localizationKey)) { statusFilter = .all }
                }
                if let carrierFilter {
                    filterChip(catalog.info(for: carrierFilter, language: localizer.language).displayName) { self.carrierFilter = nil }
                }
                if sort != .standard {
                    filterChip(localizer.text(sort.localizationKey)) { sort = .standard }
                }
                Button(localizer.text("view.clearAll")) { clearFilters() }
                    .font(.caption.weight(.semibold))
                    .buttonStyle(.plain)
                    .foregroundStyle(Brand.secondaryText)
                    .padding(.horizontal, 5)
            }
        }
    }

    private func filterChip(_ title: String, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            HStack(spacing: 6) {
                Text(title).lineLimit(1)
                Image(systemName: "xmark").font(.caption2.weight(.bold)).accessibilityHidden(true)
            }
            .font(.caption.weight(.semibold))
            .padding(.horizontal, 11)
            .padding(.vertical, largeText ? 6 : 0)
            .frame(minHeight: 34)
            .background(Brand.ink.opacity(0.06), in: Capsule())
        }
        .buttonStyle(.plain)
        .foregroundStyle(Brand.ink)
    }

    private func sectionHeader(_ section: ParcelSection) -> some View {
        HStack(spacing: 9) {
            Text(sectionTitle(section.kind))
                .font(.headline.weight(.semibold))
            Text("\(section.parcels.count + (section.kind == .archived ? archivedOrders.count : 0))")
                .contentTransition(.numericText())
                .font(.caption2.monospacedDigit())
                .foregroundStyle(Brand.secondaryText)
                .padding(.horizontal, 8)
                .frame(minHeight: 20)
                .background(.secondary.opacity(0.09), in: Capsule())
            Spacer()
        }
        .padding(.top, 3)
        // Read as one heading: the section and how many parcels it holds.
        .accessibilityElement(children: .combine)
        .accessibilityAddTraits(.isHeader)
    }

    @ViewBuilder private func sectionContent(_ section: ParcelSection, next: Parcel?) -> some View {
        switch section.kind {
        case .delivered:
            VStack(alignment: .leading, spacing: 10) {
                sectionHeader(section)
                ForEach(section.parcels) { parcel in
                    ExperimentalDeliveredParcelCard(
                        parcel: parcel,
                        transition: parcelTransition,
                        onName: { places.name(parcel.id, at: $0) },
                        selected: parcel.id == selectedCard,
                        menu: menu(for: parcel),
                        onOpen: { open(parcel.id) },
                        onArchive: { await swiped(parcel) }
                    )
                    .modifier(arrivalCelebration(for: parcel.id))
                    .modifier(place(of: parcel.id, leaving: []))
                    // The stamps this parcel earned, until the passport is opened.
                    .passportNews(news.byParcel[parcel.id], parcelID: parcel.id)
                    .id(parcel.id)
                }
            }

        case .archived:
            archive(section)

        default:
            VStack(alignment: .leading, spacing: 12) {
                sectionHeader(section)
                ForEach(section.parcels) { parcel in
                    if !hasCustomView, parcel.id == next?.id {
                        ExperimentalNextDeliveryPass(
                            parcel: parcel,
                            transition: parcelTransition,
                            selected: parcel.id == selectedCard,
                            menu: menu(for: parcel),
                            onOpen: { open(parcel.id) },
                            onArchive: { await swiped(parcel) }
                        )
                        .modifier(arrivalCelebration(for: parcel.id, stubInset: 49))
                        .id(parcel.id)
                    } else {
                        let frozen = store.isFrozen(parcel)
                        ExperimentalParcelPassCard(
                            parcel: parcel,
                            notice: section.kind == .attention && !frozen
                                ? parcel.notice().map { $0.text(for: parcel, localizer) }
                                : nil,
                            transition: parcelTransition,
                            frozen: frozen,
                            selected: parcel.id == selectedCard,
                            menu: menu(for: parcel),
                            onOpen: { open(parcel.id) },
                            onArchive: parcel.isArchived ? nil : { await swiped(parcel) }
                        )
                        .modifier(arrivalCelebration(for: parcel.id))
                        .id(parcel.id)
                    }
                }
            }
        }
    }

    /// Next up, with the parcel as it is now on a card arranged as it was.
    private func nextCard(_ parcel: Parcel, leaving: Set<UUID>) -> some View {
        ExperimentalNextDeliveryPass(
            parcel: shown(parcel), transition: parcelTransition,
            arrived: delivered.holds(parcel.id), onName: { places.name(parcel.id, at: $0) },
            selected: parcel.id == selectedCard, menu: menu(for: shown(parcel)),
            onOpen: { open(parcel.id) }, onArchive: { await swiped(parcel) }
        )
        .modifier(arrivalCelebration(for: parcel.id, stubInset: 43))
        .modifier(place(of: parcel.id, leaving: leaving))
        .environment(\.pipSight) { places.see(pip: $0, on: parcel.id) }
        .id(parcel.id)
    }

    /// A parcel on its way. A flagged one says what it needs now, which is nothing once it has arrived.
    private func card(_ parcel: Parcel, flagged: Bool, leaving: Set<UUID>) -> some View {
        let arrived = delivered.holds(parcel.id)
        let current = shown(parcel)
        // One just delivered keeps the flag it showed as it was until it lets it go (`unflagged`), so that its height moves.
        let flagging = arrived ? (unflagged.contains(parcel.id) ? nil : parcel) : current
        let notice = flagged ? flagging.flatMap { was in was.notice().map { $0.text(for: was, localizer) } } : nil
        return ExperimentalParcelPassCard(
            parcel: shown(parcel), notice: notice, transition: parcelTransition,
            arrived: arrived, frozen: store.isFrozen(parcel), onName: { places.name(parcel.id, at: $0) },
            selected: parcel.id == selectedCard, menu: menu(for: shown(parcel)),
            onOpen: { open(parcel.id) }, onArchive: { await swiped(parcel) }
        )
        .modifier(arrivalCelebration(for: parcel.id))
        .modifier(place(of: parcel.id, leaving: leaving))
        .id(parcel.id)
    }

    private func arrangement(of parcels: [Parcel]) -> DeliveryListLayout {
        DeliveryListLayout(
            parcels: parcels, query: query, status: statusFilter,
            carrier: carrierFilter, sort: sort, featuresNext: !hasCustomView, frozen: store.frozenOnTheirWay,
            language: localizer.language
        )
    }

    /// Whether the list is looked at, whole and in its own order, with nothing over it, a parcel link's sheet included.
    private var looking: Bool {
        isSelected && scenePhase == .active && listShown && !showingAdd && !showingAccount && !showingFilters
            && sitePage == nil && links.route == nil && !prompts.covers && !hasCustomView
    }

    /// Whether the list is looked at, and may show a card moving.
    private var watching: Bool { looking && !reduceMotion }

    /// Nothing in the app stands in the way of asking for a rating (`ReviewPrompt.settled`).
    private var settled: Bool {
        ReviewPrompt.settled(session: session, store: store, links: links, invitation: invitation)
    }

    /// The list could ask for a rating now: it is looked at with its cards at rest, and nothing is said at its foot or
    /// over it, nor over the parcel beside it.
    private var reviewReady: Bool {
        looking && !listCovered && !pageCovered && delivered.isEmpty && flights.isEmpty && toast == nil
            && undoing == nil && !shouldShowNotificationInvitation && !store.refreshing && !showingSearch && settled
    }

    /// Something the list opened stands over it: Add, the account, the filters, a page of the site, an alert, or what a
    /// card's menu asked for. A parcel beside the list asks for no rating meanwhile.
    private var listCovered: Bool {
        showingAdd || showingAccount || showingFilters || sitePage != nil || !prompts.idle || actionError != nil
    }

    /// Something failed in front of the reader: the list's notice, a check, or an action.
    private var failureShown: Bool {
        scenePhase == .active && (store.errorMessage != nil || toast?.warning == true || actionError != nil)
    }

    /// The parcel as it is now, for a card arranged as it was.
    private func shown(_ parcel: Parcel) -> Parcel {
        delivered.isEmpty ? parcel : store.parcels.first { $0.id == parcel.id } ?? parcel
    }

    private func place(of id: UUID, leaving: Set<UUID>) -> DeliveryCardPlace {
        DeliveryCardPlace(id: id, places: places, flying: flights.contains { $0.id == id }, leaving: leaving.contains(id))
    }

    /// The held parcels take their new places: each card that becomes another is pictured where it
    /// stands and flown to where the list now has it, and the other cards make room.
    private func letGo() {
        let ids = delivered.ids
        guard !ids.isEmpty else { return }
        sawArrival()
        let now = arrangement(of: store.parcels)
        let changes = arrangement(of: delivered.arranged(store.parcels)).changing(into: now)
        let visible = places.visible
        var taking: [DeliveredFlight] = []
        for parcel in store.parcels {
            // Only a card that shows whole can be pictured whole: another simply takes its new place.
            guard let change = changes[parcel.id], let from = places.place(of: parcel.id),
                  visible?.contains(from.frame) ?? false, let picture = places.picture(of: from.frame) else { continue }
            taking.append(DeliveredFlight(
                id: parcel.id, parcel: parcel, was: change.was, becomes: change.becomes,
                picture: picture, from: from, to: nil, lifted: ids.contains(parcel.id)
            ))
        }
        // The arrivals are drawn last, over the card that takes their place.
        taking.sort { !$0.lifted && $1.lifted }
        for flight in taking { places.forget(flight.id) }
        flightRound += 1
        let round = flightRound
        flightProgress = 0
        flights = taking
        withAnimation(.spring(duration: 0.42)) { delivered.release() }
        guard !taking.isEmpty else { return }
        Task { @MainActor in
            // The list lays its new cards out; one that stays unplaced is beyond the screen, and its picture flies out.
            for _ in 0..<4 {
                try? await Task.sleep(for: .milliseconds(30))
                if flights.allSatisfy({ places.place(of: $0.id) != nil }) { break }
            }
            guard round == flightRound else { return }
            for index in flights.indices {
                let flight = flights[index]
                flights[index].to = places.place(of: flight.id) ?? DeliveryCardPlaces.Place(
                    frame: CGRect(x: flight.from.frame.minX, y: max(flight.from.frame.maxY, visible?.maxY ?? 0) + 40,
                                  width: flight.from.frame.width, height: min(flight.from.frame.height, 102)),
                    title: min(flight.from.title, 50)
                )
            }
            withAnimation(.spring(duration: 0.62, bounce: 0.16)) {
                flightProgress = 1
            } completion: {
                guard round == flightRound else { return }
                flights = []
                flightProgress = 0
            }
        }
    }

    private func arrivalCelebration(for id: UUID, stubInset: CGFloat = 30) -> ParcelArrivalCelebration {
        ParcelArrivalCelebration(active: parcelBurstID == id, stubInset: stubInset) {
            if parcelBurstID == id { parcelBurstID = nil }
        }
    }

    /// The archive: its parcels' rows, then its orders'. Under a search or a filter its rows show under its heading;
    /// otherwise on the shelf that opens.
    @ViewBuilder private func archive(_ section: ParcelSection) -> some View {
        let orders = ArchivedOrderRows(orders: archivedOrders, transition: parcelTransition, selected: selectedPending,
                                       menu: menu(for:), onOpen: { focusingNumber = nil; open($0.id, as: .order) })
        if hasCustomView {
            if !section.parcels.isEmpty || !orders.orders.isEmpty {
                VStack(alignment: .leading, spacing: 10) {
                    sectionHeader(section)
                    ExperimentalArchivedParcelGroup(
                        parcels: section.parcels,
                        orders: orders,
                        transition: parcelTransition,
                        selected: selectedCard,
                        menu: menu(for:),
                        onOpen: { open($0) }
                    )
                }
            }
        } else {
            ExperimentalArchiveShelf(
                parcels: section.parcels,
                orders: orders,
                isExpanded: $archivedExpanded,
                transition: parcelTransition,
                selected: selectedCard,
                menu: menu(for:),
                onOpen: { open($0) }
            )
        }
    }

    /// The archived orders the archive shows, under the list's search and filters.
    private var archivedOrders: [ParcelOrder] {
        ParcelOrders.archived(store.orders, query: query, status: statusFilter, carrier: carrierFilter)
    }

    private func sectionTitle(_ kind: ParcelSectionKind) -> String {
        switch kind {
        case .attention: localizer.text("app.needsAttention")
        case .today: localizer.text("app.arrivingToday")
        case .active: localizer.text("app.onTheWaySection")
        case .delivered: localizer.text("app.pastDeliveries")
        case .returned: localizer.text("app.returned")
        case .archived: localizer.text("app.archived")
        }
    }

    /// Returns whether the parcel left the list, so a swiped card only returns after a failure.
    @discardableResult
    private func archive(_ parcel: Parcel) async -> Bool {
        do {
            try await store.archive(parcel)
            return true
        } catch {
            actionError = localizer.errorMessage(error)
            return false
        }
    }

    /// A parcel's card swiped left: archived, or asked about as its page's "Delete permanently" asks, as Settings has
    /// it. The card stays while the question is asked. Returns whether it left.
    private func swiped(_ parcel: Parcel) async -> Bool {
        DeliveryAnalytics.shared.action(swipeAction.swipeEvent)
        switch swipeAction {
        case .archive: return await archive(parcel)
        case .delete:
            prompts.deleting = parcel.id
            return false
        }
    }

    /// An order's card swiped left, as a parcel's is.
    private func orderSwipe(for order: ParcelOrder) -> CardSwipe {
        CardSwipe(title: localizer.text(swipeAction.titleKey), kind: swipeAction) {
            DeliveryAnalytics.shared.action(swipeAction.swipeEvent)
            switch swipeAction {
            case .archive: return await archive(order)
            case .delete:
                prompts.deleting = order.id
                return false
            }
        }
    }

    /// Archives an order as a parcel is archived, Undo and all. Returns whether it left the list.
    @discardableResult
    private func archive(_ order: ParcelOrder) async -> Bool {
        do {
            try await store.archiveOrder(order.id)
            return true
        } catch {
            actionError = localizer.errorMessage(error, fallback: "order.archiveFailed")
            return false
        }
    }

    /// Brings an order back from the archive: its row's Restore, and the Undo of its toast or ⌘Z.
    private func restore(_ order: ParcelOrder) {
        Task {
            do {
                try await store.restoreOrder(order.id)
                AccessibilityNotification.Announcement(localizer.text("app.restoredAnnouncement", ["name": order.label])).post()
            } catch { actionError = localizer.errorMessage(error, fallback: "order.restoreFailed") }
        }
    }

    /// Deletes an order its card's menu or swipe asked about. Its page, open beside the list, closes as it goes.
    private func delete(_ order: ParcelOrder) {
        Task {
            if await store.removeOrder(order.id) {
                AccessibilityNotification.Announcement(localizer.text("app.deletedToast", ["name": order.label])).post()
            } else {
                actionError = localizer.text("order.deleteFailed")
            }
        }
    }

    /// An order card's or archive row's menu: open, archive or restore, and delete once asked. Archiving it is the same
    /// as swiping it away.
    private func menu(for order: ParcelOrder) -> OrderCardMenu {
        OrderCardMenu(
            items: OrderMenuItem.menu(for: order, onCard: true),
            // The keys act on the order shown beside the list: its card's menu shows them.
            shortcuts: order.id == selectedPending && keyboardFree && !searchFocused,
            choose: { item in
                switch item {
                case .open:
                    focusingNumber = nil
                    open(order.id, as: .order)
                case .archive: Task { await archive(order) }
                case .restore: restore(order)
                case .delete: prompts.deleting = order.id
                // The card's menu names and opens the order; only its page offers its note and its shop's page.
                case .rename, .note, .shopPage: break
                }
            },
            deleting: Binding(get: { prompts.deleting == order.id }, set: { prompts.deleting = $0 ? order.id : nil }),
            delete: { delete(order) }
        )
    }

    /// A card's menu: the actions of the parcel's page, with opening and sharing the parcel.
    private func menu(for parcel: Parcel) -> CardMenu {
        CardMenu(
            items: ParcelMenuItem.menu(for: parcel, onCard: true, reader: store.viewerLink(for: parcel) != nil,
                                       frozen: store.isFrozen(parcel), notes: store.takesNote(parcel)),
            // The keys act on the parcel shown beside the list: its card's menu shows them.
            shortcuts: parcel.id == selectedCard && keyboardFree && !searchFocused,
            choose: { chose($0, on: parcel) },
            deleting: Binding(get: { prompts.deleting == parcel.id }, set: { prompts.deleting = $0 ? parcel.id : nil }),
            delete: { delete(parcel) }
        )
    }

    /// What a card's menu asked of its parcel. Archiving it is the same as swiping it away, Undo and all.
    private func chose(_ item: ParcelMenuItem, on parcel: Parcel) {
        switch item {
        case .open: open(parcel.id)
        case .rename:
            prompts.renaming = parcel
            prompts.name = parcel.label
            prompts.naming = true
        case .note:
            // The note's sheet opens over the parcel's page, where its card and its Undo are.
            ParcelNoteRequests.shared.parcelID = parcel.id
            open(parcel.id)
        case .share: prompts.sharing = parcel
        case .copyTrackingNumber:
            let entry = parcel.trackingNumbers[0]
            TrackingNumberCopy.copy(entry.number, carrier: entry.carrier)
            let copied = localizer.text("detail.copied")
            toast = ListToast(text: copied)
            AccessibilityNotification.Announcement(copied).post()
        case .changeCarrier: prompts.changingCarrier = parcel
        case .archive: Task { await archive(parcel) }
        case .restore: restore(parcel)
        case .delete: prompts.deleting = parcel.id
        // Only the parcel's page offers its carrier's support, its question opened again, marking it delivered and its
        // shop's order page.
        case .contactCarrier, .reportProblem, .markDelivered, .unmarkDelivered, .shopPage: break
        }
    }

    /// Brings a parcel back from the archive: the card's Restore, and the Undo of its toast or ⌘Z.
    private func restore(_ parcel: Parcel) {
        Task {
            do {
                try await store.restore(parcel)
                AccessibilityNotification.Announcement(localizer.text("app.restoredAnnouncement", ["name": name(of: parcel)])).post()
            } catch { actionError = localizer.errorMessage(error, fallback: "detail.restoreFailed") }
        }
    }

    /// Deletes a parcel its card's menu asked about. Beside the list, a card that was shown gives way as it
    /// does when the parcel is deleted from its page.
    private func delete(_ parcel: Parcel) {
        let cards = rows(arrangement(of: delivered.arranged(store.parcels)))
        Task {
            do {
                try await store.permanentlyDelete(parcel)
                navigation.leave(parcel.id, cards: cards)
                AccessibilityNotification.Announcement(localizer.text("app.deletedToast", ["name": name(of: parcel)])).post()
            } catch {
                actionError = localizer.errorMessage(error)
            }
        }
    }

    /// `quietly` for a clear the app makes to show a parcel just added, which doesn't say the count over its news.
    private func clearFilters(quietly: Bool = false) {
        if quietly, hasCustomView { quietNarrowing = true }
        query = ""
        statusFilter = .all
        carrierFilter = nil
        sort = .standard
    }

    /// Opens the sheet that adds a parcel, the way the person asked for it.
    private func add(_ request: FirstParcelRequest) {
        openAdd(AddOpening(draft: request.draft, scanning: request == .scan))
    }

    /// Text dropped on the deliveries or on Add opens Add with it, as a paste does. A drop with no tracking
    /// number in it is refused.
    private func addDropped(_ items: [DroppedText]) -> Bool {
        guard let request = FirstParcelRequest.drop(items.map(\.text)) else { return false }
        add(request)
        return true
    }

    /// Text shared into Peek: Add, as a shared parcel link opens its parcel.
    private func consumeSharedDraft() {
        let drafts = ShareInbox.consume()
        for _ in drafts { DeliveryAnalytics.shared.action("parcel-share-received") }
        receive(drafts.map { ArrivingNumber(draft: $0) })
    }

    /// A link to a number, or the app's own link to Add: Add, filled with the number, or empty when the link names none.
    private func consumeTrackLink() {
        guard let link = TrackLinks.consume() else { return }
        if let number = link.trackingInput.nonEmpty {
            receive([ArrivingNumber(draft: SharedParcelDraft(trackingInput: number), counted: link.counted)])
        } else {
            openAdd(onList: true)
        }
    }

    private func consumePendingParcelNotification() {
        openParcelNotification(AppDelegate.consumePendingParcelID())
    }

    private func openParcelNotification(_ parcelID: UUID?) {
        guard let parcelID else { return }
        show(parcelID)
    }

    /// A parcel or order a shop's screen in Import from shops asked for (`didOpenShopParcel`): on the deliveries, with
    /// nothing left over them, as from a notification.
    private func openShopParcel(_ id: UUID?, order: Bool) {
        guard let id else { return }
        guard order else { return show(id) }
        closeSheets()
        open(id, as: .order)
    }

    #if os(macOS)
    /// A parcel the menu bar showed, or Add from it, with what was pasted there.
    private func consumeMenuBarRequest() {
        switch MenuBarRequests.consume() {
        case .parcel(let parcelID)?:
            show(parcelID)
        case .add(let request)?:
            bringForward()
            if showingAdd, let draft = request.draft {
                receive([ArrivingNumber(draft: draft)])
            } else {
                add(request)
            }
        case nil:
            break
        }
    }
    #endif

    /// A parcel kept from a link arrives like one just added; one already followed opens.
    private func receive(_ arrival: ParcelLinkStore.Arrival?) {
        guard let arrival else { return }
        links.consumeArrival()
        let elsewhere = !listShown || showingAdd || showingAccount || showingFilters || sitePage != nil || prompts.covers
        showingAdd = false
        nextAdd = nil
        arriving = nil
        waiting = []
        showingAccount = false
        showingFilters = false
        sitePage = nil
        prompts = CardPrompts()
        switch arrival {
        case .open(let parcelID):
            navigation.open(parcelID)
        case .added(let parcelID):
            // Back to the list, which receives it. Beside a parcel, the list is in view already.
            if !listShown { navigation.path = [] }
            let confirmation = localizer.text("link.added")
            toast = ListToast(text: confirmation)
            AccessibilityNotification.Announcement(confirmation).post()
            guard let parcelID, scenePhase == .active else { return }
            if !visibleParcels.contains(where: { $0.id == parcelID }) { clearFilters(quietly: true) }
            Task {
                // Returning to the list clears a pending reveal, so wait until it is back.
                if elsewhere { try? await Task.sleep(for: .milliseconds(500)) }
                revealParcelID = parcelID
            }
        }
    }

    #if os(iOS)
    private func handleURL(_ url: URL) {
        // RootView keeps a parcel or Add for the list (`AppDelegate.openParcel`, `TrackLinks`), and owns the rest.
        if NativeRoute(url: url) == .parcels { showList() }
    }
    #endif
}

/// "NEXT UP" on the first card. Beside a carrier's name that needs the room, `CarrierShopLine` draws it smaller, down to
/// `least` of its size.
struct NextUpWords: View {
    static let least: CGFloat = 0.7
    @EnvironmentObject private var localizer: Localizer

    var body: some View {
        Text(localizer.text("app.nextUp"))
            .font(.caption2)
            .textCase(.uppercase)
            .tracking(1.2)
            .lineLimit(1)
            .minimumScaleFactor(Self.least)
            .dynamicTypeSize(...DynamicTypeSize.accessibility1)
    }
}

private struct ExperimentalNextDeliveryPass: View {
    let parcel: Parcel
    let transition: Namespace.ID
    /// Just delivered, and still shown where it stood: the card says so before it leaves for the past deliveries.
    var arrived = false
    /// Drawn for its look alone, on a card that flies over the list.
    var decorative = false
    /// Where the parcel's name is written, in the list's space.
    var onName: ((CGFloat) -> Void)?
    /// The parcel shown beside the list.
    var selected = false
    var menu: CardMenu?
    let onOpen: () -> Void
    let onArchive: () async -> Bool

    @EnvironmentObject private var localizer: Localizer
    /// What swiping the card left does, as Settings has it on this device.
    @AppStorage(SwipeAction.storageKey) private var swipeAction = SwipeAction.defaultValue
    @Environment(\.dynamicTypeSize) private var typeSize
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.listSearch) private var listSearch
    @Environment(\.marksNewUpdates) private var marksNewUpdates
    @Environment(\.showsPeekAi) private var showsPeekAi
    @Environment(\.parcelChecks) private var checks
    @State private var appeared = false
    @State private var atlas: WorldAtlas?
    @ObservedObject private var catalog = CarrierCatalog.shared

    private var identity: CarrierVisualIdentity {
        CarrierVisualIdentity.shown(for: parcel, catalog: catalog, localizer: localizer)
    }
    /// Scans with places are drawn as a route across the top of the card, as on the opened parcel.
    private var placed: Bool { parcel.hasMappedPlace }
    /// New since the parcel was last opened: a dot before the status line, which VoiceOver says first.
    private var marked: Bool { parcel.showsNewUpdate(marking: marksNewUpdates) }
    /// The check its opening brought forward: while it runs the status line shimmers and VoiceOver hears it after the
    /// status; once its carrier didn't answer, the line says how old the parcel's last answer is.
    private var check: ParcelCheck? { decorative ? nil : checks[parcel.id] }

    var body: some View {
        if decorative {
            card.allowsHitTesting(false).accessibilityHidden(true)
        } else {
            card
                .matchedTransitionSource(id: parcel.id, in: transition)
                .accessibilityElement(children: .combine)
                .newUpdateSaidFirst(marked)
                .experimentalSwipeToArchive(
                    title: localizer.text(swipeAction.titleKey), kind: swipeAction, cornerRadius: 24,
                    onOpen: { opened() }, action: onArchive
                )
                .cardMenu(menu, shape: RoundedRectangle(cornerRadius: 24, style: .continuous))
                .opacity(appeared ? 1 : 0)
                .accessibilityHint(localizer.text("detail.label"))
                .accessibilityAddTraits(selected ? .isSelected : [])
                .countsRoundOver(parcel)
                .countsCollectBy(parcel, shown: localizer.parcelCollectBy(parcel) != nil)
                .countsReturning(parcel)
                .countsRefusal(parcel, shown: parcel.shownCarrierTrouble?.refused == true)
                .countsPeekAiLikely(parcel, shown: localizer.parcelPeekAiLikelyShown(parcel, shown: showsPeekAi))
                .countsPeekAiDoubt(parcel, shown: localizer.parcelPeekAiDoubts(parcel, shown: showsPeekAi))
                .countsShopBadge(parcel, shop: shop)
                .countsShopStopped(parcel, spot: "card")
        }
    }

    /// The shop it was bought from, in the pill beside its carrier.
    private var shop: FromShop? { parcel.badgeShop }

    private func opened() {
        ShopShown.opened("shop-badge-open", shop: shop)
        onOpen()
    }

    private var largeText: Bool { typeSize.isAccessibilitySize }

    /// A parcel that has arrived is nobody's next: the words keep their room and go.
    private func nextUp(_ ink: Color) -> some View {
        NextUpWords()
            .foregroundStyle(ink)
            .opacity(arrived ? 0 : 1)
            .animation(arrived ? .easeIn(duration: 0.1) : nil, value: arrived)
            .accessibilityHidden(arrived)
    }

    /// Drawn again when what Peek AI says of the parcel can change.
    private var card: some View {
        PeekAiClock(parcel: parcel, shown: showsPeekAi) { card(at: $0) }
    }

    private func card(at now: Date) -> some View {
        VStack(alignment: .leading, spacing: 0) {
            // The shop's pill beside the carrier where NEXT UP leaves it room, under it where it doesn't.
            CarrierShopLine {
                CarrierFleetMark(identity: identity)
                if let shop {
                    ShopBadge(name: shop.name, ink: placed ? identity.mapInk(backing: 0.07) : identity.ink).carrierShopPart(.pill)
                }
                // It keeps to the top of the card, clear of the route drawn below it, in the card's ink: anything fainter
                // reads under 4.5:1 on some carriers' cards. Over the map, the ink that reads on its countries (`ContrastTests`).
                if !largeText { nextUp(placed ? identity.mapInk : identity.ink).carrierShopPart(.aside) }
            }
            // At the largest text sizes the carrier's name takes that line whole, and the words stand over the parcel's.
            if largeText { nextUp(identity.ink).padding(.top, placed ? 96 : 14) }
            HStack(alignment: .center, spacing: 16) {
                let name = parcel.label.nonEmpty ?? localizer.text("common.parcel")
                let snippet = parcel.noteMatch(listSearch)
                VStack(alignment: .leading, spacing: 2) {
                    ParcelNoteMark.name(of: parcel, name, search: listSearch, tint: identity.ink)
                        .font(.title2.weight(.semibold))
                        .noteMarkLabel(name, noted: parcel.hasNote, snippet: snippet, localizer: localizer)
                        .shopSaid(shop, localizer: localizer)
                        .fixedSize(horizontal: false, vertical: true)
                        .onGeometryChange(for: CGFloat.self) { $0.frame(in: .named(DeliveryListSpace.name)).midY } action: { onName?($0) }
                    if let snippet { NoteMatchLine(snippet: snippet) }
                }
                .frame(maxWidth: .infinity, alignment: .leading)
                DeliveryPostageStamp(parcel: parcel, identity: identity, appeared: appeared || decorative)
            }
            // Room for the route engraved behind the top of the card.
            .padding(.top, largeText ? 5 : placed ? 101 : 19)
            .padding(.bottom, 15)

            if parcel.shopStopped != nil { ShopStoppedLine() }
            AutomaticCarrierNotice(parcel: parcel)
            if let delivering = parcel.deliveringCarrier {
                Text(localizer.text(parcel.deliveryLineKey, ["carrier": catalog.info(for: delivering, language: localizer.language).displayName]))
                    .font(.caption).foregroundStyle(Brand.secondaryText)
                    .fixedSize(horizontal: false, vertical: true)
            }

            HStack(spacing: 0) {
                NewUpdateDot(shown: marked)
                HStack(spacing: 5) {
                    if arrived { Image(systemName: "checkmark").font(.caption2.weight(.light)).accessibilityHidden(true) }
                    let check = self.check
                    let heard = localizer.checkHeard(check, carrier: catalog.info(for: parcel.displayedCarrier, language: localizer.language).displayName)
                    let status = Text([localizer.parcelStatus(parcel, now: now), parcel.pickupPlace,
                                       localizer.parcelExpectedDay(parcel, now: now) ?? (arrived ? localizer.parcelCompletionDate(parcel, now: now) : nil)]
                        .compactMap { $0 }.joined(separator: " · "))
                        + checkedAgo(check, now: now)
                    // Peek AI's own estimate beside the status, or under it where the line has no room; its doubt on the
                    // carrier's date, a "?" after that date.
                    if let words = localizer.parcelPeekAiWords(parcel, shown: showsPeekAi, now: now) {
                        ViewThatFits(in: .horizontal) {
                            HStack(spacing: 5) {
                                status.checkSweep(check?.sweeping == true).checkSaid(heard).fixedSize()
                                Text(verbatim: "·").accessibilityHidden(true)
                                localizer.peekAiCopy.phrase(words).fixedSize()
                            }
                            // Under it, the words wrap rather than be cut at larger text sizes.
                            VStack(alignment: .leading, spacing: 4) {
                                status.checkSweep(check?.sweeping == true).checkSaid(heard)
                                localizer.peekAiCopy.phrase(words, wraps: true)
                            }
                        }
                    } else {
                        status.checkSweep(check?.sweeping == true).checkSaid(heard)
                            .peekAiDoubt(localizer.parcelPeekAiDoubts(parcel, shown: showsPeekAi, now: now) ? localizer.peekAiDoubtSaid : nil)
                    }
                }
                .deliveredLine(arrived)
                .fullDateHelp(arrived ? localizer.parcelCompletionFullDate(parcel) : nil)
            }
                .font(.caption)
                .foregroundStyle(identity.ink)
                .fixedSize(horizontal: false, vertical: true)
            // One that waits at a pickup point: until when, under where.
            if let collectBy = localizer.parcelCollectBy(parcel, now: now) {
                Text(localizer.capitalized(collectBy))
                    .font(.caption)
                    .foregroundStyle(identity.ink)
                    .fixedSize(horizontal: false, vertical: true)
                    .checkSweep(check?.sweeping == true)
                    .padding(.top, 4)
            }
            if let trouble = parcel.shownCarrierTrouble {
                ParcelFlag(text: trouble.flag(catalog.info(for: trouble.carrier, language: localizer.language).displayName, localizer: localizer),
                           symbol: "arrow.clockwise", calm: true)
                    .padding(.top, 8)
            } else if parcel.updateFailed {
                ParcelFlag(text: localizer.text("attention.sync_error"), symbol: "arrow.clockwise")
                    .padding(.top, 8)
            }
        }
        .foregroundStyle(.primary)
        .padding(18)
        .frame(maxWidth: .infinity, minHeight: 166, alignment: .leading)
        .background(alignment: .top) {
            if placed, let atlas {
                // The card is one tap target, so the drawing takes no touches of its own.
                RouteEngraving(
                    atlas: atlas, route: ParcelRoute(parcel: parcel, atlas: atlas, language: localizer.language),
                    stage: parcel.currentStage, returning: parcel.returnInProgress, identity: identity, peek: false,
                    insets: EdgeInsets(top: 40, leading: 16, bottom: 28, trailing: 16), floor: 140
                )
                .frame(height: 160)
                .clipShape(UnevenRoundedRectangle(topLeadingRadius: 24, topTrailingRadius: 24, style: .continuous))
                .allowsHitTesting(false)
                .transition(.opacity)
            }
        }
        .cardEdge(RoundedRectangle(cornerRadius: 24, style: .continuous))
        .experimentalSurface(fill: identity.surface, cornerRadius: 24)
        .overlay { SelectedCardRing(shape: RoundedRectangle(cornerRadius: 24, style: .continuous), shown: selected) }
        .modifier(DeliveredPress(arrived: arrived, dip: 0.982, wait: 0.42))
        .onAppear { withAnimation(reduceMotion ? nil : .easeOut(duration: 0.3)) { appeared = true } }
        .task(id: placed) {
            guard placed, atlas == nil else { return }
            let loaded = await WorldAtlas.bundled.value
            withAnimation(reduceMotion ? nil : .easeOut(duration: 0.5)) { atlas = loaded }
        }
    }

    /// " · checked 2 hours ago" once the carrier didn't answer the check, in the card's ink at 70 %.
    private func checkedAgo(_ check: ParcelCheck?, now: Date) -> Text {
        guard let words = localizer.checkedAgo(parcel, check: check, now: now) else { return Text(verbatim: "") }
        return Text(" · " + words).foregroundStyle(identity.ink.opacity(0.7))
    }
}

private struct ExperimentalParcelPassCard: View {
    let parcel: Parcel
    let notice: String?
    let transition: Namespace.ID
    /// Just delivered, and still shown among the parcels on their way.
    var arrived = false
    /// A copy the service has forgotten, no longer updated.
    var frozen = false
    /// Drawn for its look alone, on a card that flies over the list.
    var decorative = false
    /// Where the parcel's name is written, in the list's space.
    var onName: ((CGFloat) -> Void)?
    /// The parcel shown beside the list.
    var selected = false
    var menu: CardMenu?
    /// Shown outside the list, held still: read as one, with no swipe, menu or opening, and counted nowhere.
    var still = false
    /// Words under its name, in the secondary ink: the full names of what a shop's order says it holds.
    var detail: String?
    let onOpen: () -> Void
    let onArchive: (() async -> Bool)?

    @EnvironmentObject private var localizer: Localizer
    /// What swiping the card left does, as Settings has it on this device.
    @AppStorage(SwipeAction.storageKey) private var swipeAction = SwipeAction.defaultValue
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.dynamicTypeSize) private var typeSize
    @Environment(\.listSearch) private var listSearch
    @Environment(\.marksNewUpdates) private var marksNewUpdates
    @Environment(\.showsPeekAi) private var showsPeekAi
    @Environment(\.parcelChecks) private var checks
    @State private var atlas: WorldAtlas?
    @ObservedObject private var catalog = CarrierCatalog.shared

    private var identity: CarrierVisualIdentity {
        CarrierVisualIdentity.shown(for: parcel, catalog: catalog, localizer: localizer)
    }
    /// New since the parcel was last opened: a dot before the status line, which VoiceOver says first.
    private var marked: Bool { parcel.showsNewUpdate(marking: marksNewUpdates) }
    /// The check its opening brought forward: while it runs the status and the date shimmer and VoiceOver hears it after
    /// the status; once its carrier didn't answer, the status says how old the parcel's last answer is, in its ink at 70 %.
    private var check: ParcelCheck? { decorative || frozen ? nil : checks[parcel.id] }
    /// A copy no longer updated of a parcel still on its way says so in place of its estimate; one that arrived needs no mark.
    private func date(at now: Date) -> String? {
        if frozen, parcel.currentStage?.isFinal != true { return localizer.text("link.frozen.label") }
        return localizer.parcelExpectedDay(parcel, now: now) ?? localizer.parcelCompletionDate(parcel, now: now)
            ?? localizer.parcelCollectBy(parcel, now: now)
    }
    /// Peek AI's own estimate, under the carrier's date or in its place; none on a copy no longer updated.
    private func peekAi(at now: Date) -> String? { frozen ? nil : localizer.parcelPeekAiWords(parcel, shown: showsPeekAi, now: now) }
    /// Peek AI's doubt on the carrier's date, a "?" after it: its words for VoiceOver, while it shows.
    private func doubt(at now: Date) -> String? {
        localizer.parcelPeekAiDoubts(parcel, shown: showsPeekAi && !frozen, now: now) ? localizer.peekAiDoubtSaid : nil
    }
    /// Scans with places are drawn as a small route at the end of the card.
    private var placed: Bool { parcel.hasMappedPlace }
    /// At the largest text sizes the words take the whole card, and the route goes.
    private var drawsRoute: Bool { placed && !typeSize.isAccessibilitySize }
    /// A past delivery's card is paler, once it stands among the past deliveries.
    private var past: Bool { !arrived && (parcel.currentStage?.isFinal == true || parcel.isArchived) }
    /// The words under the top row keep clear of the route.
    private var clearance: CGFloat { drawsRoute ? CardRoute.clearance : 0 }
    /// Customs, a pickup and a return in progress say all they need in the status line; after a missed delivery or a problem,
    /// or while it or customs asks the reader for something, the carrier waits on the reader, but not while it takes the parcel
    /// back.
    private var actionNeeded: Bool {
        !parcel.returnInProgress
            && (parcel.currentEvent?.recipientAction != nil || parcel.openRequest() != nil || parcel.currentStage == .failedAttempt || parcel.currentStage == .exception)
    }
    /// The carrier's site down, or its refusing every check, tells why no update comes, unless the carrier waits on the reader.
    private var trouble: CarrierTrouble? { actionNeeded || frozen ? nil : parcel.shownCarrierTrouble }
    private var outage: String? {
        trouble.map { $0.flag(catalog.info(for: $0.carrier, language: localizer.language).displayName, localizer: localizer) }
    }
    private var flag: String? {
        let carrierIssue = parcel.returnInProgress
            || (!actionNeeded && [TrackingStage.customs, .readyForPickup].contains { $0 == parcel.currentStage })
        if let notice, !carrierIssue, outage == nil { return notice }
        if let outage { return outage }
        return parcel.updateFailed && !frozen ? localizer.text("attention.sync_error") : nil
    }
    private var flagSymbol: String {
        if notice != nil, actionNeeded { return "exclamationmark.triangle" }
        return parcel.updateFailed || outage != nil ? "arrow.clockwise" : "clock"
    }

    var body: some View {
        if decorative {
            card.allowsHitTesting(false).accessibilityHidden(true)
        } else if still {
            card.accessibilityElement(children: .combine)
        } else {
            card
                .matchedTransitionSource(id: parcel.id, in: transition)
                // Read as one before the swipe's layers go round it, as the first card is: read after them, VoiceOver
                // would say the carrier's name alone.
                .accessibilityElement(children: .combine)
                .newUpdateSaidFirst(marked)
                .experimentalSwipeToArchive(
                    title: localizer.text(swipeAction.titleKey), kind: swipeAction, cornerRadius: 16, shadow: false,
                    onOpen: { opened() }, action: onArchive
                )
                .accessibilityAddTraits(selected ? [.isButton, .isSelected] : .isButton)
                .cardMenu(menu, shape: RoundedRectangle(cornerRadius: 16, style: .continuous))
                .countsRoundOver(parcel)
                .countsCollectBy(parcel, shown: !frozen && localizer.parcelCollectBy(parcel) != nil)
                .countsReturning(parcel)
                .countsRefusal(parcel, shown: trouble?.refused == true)
                .countsPeekAiLikely(parcel, shown: localizer.parcelPeekAiLikelyShown(parcel, shown: showsPeekAi && !frozen))
                .countsPeekAiDoubt(parcel, shown: localizer.parcelPeekAiDoubts(parcel, shown: showsPeekAi && !frozen))
                // Its flag says that the carrier posts a schedule (not while the outage chip takes its place).
                .countsWrittenAhead(parcel, shown: flag != nil && flag == notice
                    && localizer.writtenAheadFlag(for: parcel) == notice ? parcel.writtenAheadLine : nil)
                .countsShopBadge(parcel, shop: shop)
                .countsShopStopped(parcel, spot: "card")
        }
    }

    /// The shop it was bought from, in the pill beside its carrier.
    private var shop: FromShop? { parcel.badgeShop }

    private func opened() {
        ShopShown.opened("shop-badge-open", shop: shop)
        onOpen()
    }

    /// Drawn again when what Peek AI says of the parcel can change.
    private var card: some View {
        PeekAiClock(parcel: parcel, shown: showsPeekAi && !frozen) { card(at: $0) }
    }

    private func card(at now: Date) -> some View {
        // Read once a body: the top row is laid out twice, and each estimate takes several parses.
        let date = self.date(at: now)
        let fullDate = date == nil ? nil : localizer.parcelCompletionFullDate(parcel)
        let peekAi = self.peekAi(at: now)
        let doubt = self.doubt(at: now)
        let check = self.check
        let sweeping = check?.sweeping == true
        return VStack(alignment: .leading, spacing: 5) {
            ViewThatFits(in: .horizontal) {
                // The carrier's mark keeps its whole width beside the date. The shop's pill stands beside the mark where
                // the date, on one line or two, leaves it room, and under the mark where it doesn't.
                CarrierShopLine {
                    CarrierFleetMark(identity: identity).fixedSize()
                    if let shop { ShopBadge(name: shop.name, ink: badgeInk).carrierShopPart(.pill) }
                    if let date {
                        dateLabel(date, full: fullDate, doubt: doubt).multilineTextAlignment(.trailing).checkSweep(sweeping)
                            .carrierShopPart(.date)
                    }
                    if let peekAi { peekAiLabel(peekAi).fixedSize().carrierShopPart(.aside) }
                }
                VStack(alignment: .leading, spacing: 6) {
                    CarrierShopLine {
                        CarrierFleetMark(identity: identity)
                        if let shop { ShopBadge(name: shop.name, ink: identity.ink).carrierShopPart(.pill) }
                    }
                    if let date { dateLabel(date, full: fullDate, doubt: doubt).checkSweep(sweeping) }
                    if let peekAi { peekAiLabel(peekAi, wraps: true) }
                }
            }
            .padding(.bottom, 3)
            VStack(alignment: .leading, spacing: 5) {
                let name = parcel.label.nonEmpty ?? localizer.text("common.parcel")
                let snippet = parcel.noteMatch(listSearch)
                ParcelNoteMark.name(of: parcel, name, search: listSearch, tint: identity.ink)
                    .font(.headline.weight(.semibold))
                    .noteMarkLabel(name, noted: parcel.hasNote, snippet: snippet, localizer: localizer)
                    .shopSaid(shop, localizer: localizer)
                    .fixedSize(horizontal: false, vertical: true)
                    .onGeometryChange(for: CGFloat.self) { $0.frame(in: .named(DeliveryListSpace.name)).midY } action: { onName?($0) }
                if let snippet { NoteMatchLine(snippet: snippet).padding(.top, -3) }
                if let detail {
                    Text(verbatim: detail)
                        .font(.footnote).foregroundStyle(Brand.secondaryText)
                        .lineLimit(3)
                        .fixedSize(horizontal: false, vertical: true)
                        .padding(.top, -2)
                }
                if parcel.shopStopped != nil { ShopStoppedLine() }
                AutomaticCarrierNotice(parcel: parcel)
                if let delivering = parcel.deliveringCarrier {
                    Text(localizer.text(parcel.deliveryLineKey, ["carrier": catalog.info(for: delivering, language: localizer.language).displayName]))
                        .font(.caption).foregroundStyle(Brand.secondaryText)
                        .fixedSize(horizontal: false, vertical: true)
                }
                if flag == nil || parcel.hasCarrierUpdate {
                    HStack(spacing: 0) {
                        NewUpdateDot(shown: marked)
                        HStack(spacing: 5) {
                            if parcel.isDelivered { Image(systemName: "checkmark").font(.caption2.weight(.light)).accessibilityHidden(true) }
                            (Text([localizer.parcelStatus(parcel, now: now), parcel.pickupPlace].compactMap { $0 }.joined(separator: " · "))
                                + checkedAgo(check, now: now))
                                .checkSweep(sweeping)
                                .checkSaid(localizer.checkHeard(
                                    check, carrier: catalog.info(for: parcel.displayedCarrier, language: localizer.language).displayName))
                        }
                        .deliveredLine(arrived)
                    }
                        .font(.caption)
                        // A long status runs over the start of the route's map.
                        .foregroundStyle(drawsRoute ? identity.mapInk : identity.ink)
                        .fixedSize(horizontal: false, vertical: true)
                }
                if let flag {
                    ParcelFlag(text: flag, symbol: flagSymbol, calm: flag == outage)
                        .padding(.top, 4)
                }
            }
            .padding(.trailing, clearance)
        }
        .parcelCardRoom()
        .background(alignment: .trailing) {
            if drawsRoute, let atlas {
                GeometryReader { proxy in
                    CardRoute(atlas: atlas, route: ParcelRoute(parcel: parcel, atlas: atlas, language: localizer.language), ink: identity.ink,
                              surface: past ? Brand.paper.mix(with: identity.surface, by: 0.35, in: .device) : identity.surface)
                        .frame(width: CardRoute.width(in: proxy.size.width))
                        .frame(maxWidth: .infinity, alignment: .trailing)
                }
                .transition(.opacity)
            }
        }
        .parcelCardFace(surface: identity.surface.opacity(past ? 0.35 : 1), selected: selected)
        .modifier(DeliveredPress(arrived: arrived, dip: 1.022, wait: 0.01))
        .task(id: placed) {
            guard placed, atlas == nil else { return }
            let loaded = await WorldAtlas.bundled.value
            withAnimation(reduceMotion ? nil : .easeOut(duration: 0.5)) { atlas = loaded }
        }
    }

    /// The pill's ink: the card's, or over the start of the route's map, the ink that reads on it.
    private var badgeInk: Color { drawsRoute ? identity.mapInk(backing: 0.07) : identity.ink }

    /// The date, followed by Peek AI's "?" while it doubts it (`doubt`, its words for VoiceOver).
    private func dateLabel(_ date: String, full: String?, doubt: String?) -> some View {
        Text(date).font(.caption)
            .fixedSize(horizontal: false, vertical: true)
            .fullDateHelp(full)
            .peekAiDoubt(doubt)
            .foregroundStyle(identity.ink)
    }

    /// Peek AI's words on one line beside the date, or, where they `wrap`, on as many as they need under it.
    private func peekAiLabel(_ words: String, wraps: Bool = false) -> some View {
        localizer.peekAiCopy.phrase(words, wraps: wraps).font(.caption).foregroundStyle(identity.ink)
    }

    /// " · checked 2 hours ago" once the carrier didn't answer the check, in the status's ink at 70 %.
    private func checkedAgo(_ check: ParcelCheck?, now: Date) -> Text {
        guard let words = localizer.checkedAgo(parcel, check: check, now: now) else { return Text(verbatim: "") }
        return Text(" · " + words).foregroundStyle((drawsRoute ? identity.mapInk : identity.ink).opacity(0.7))
    }
}

/// A parcel's card as the list draws it, held still: no swipe, menu or opening, nor the dot of a new update, and `detail`
/// under its name. Import from shops' list shows the parcels it found in Peek so (ShopReadView.swift).
struct StillParcelCard: View {
    let parcel: Parcel
    var detail: String?
    @Namespace private var transition

    var body: some View {
        ExperimentalParcelPassCard(parcel: parcel, notice: nil, transition: transition, still: true, detail: detail,
                                   onOpen: {}, onArchive: nil)
            .environment(\.marksNewUpdates, false)
    }
}

#if DEBUG
/// One card of the list drawn alone, for the tests' pictures.
struct ParcelListCardPicture: View {
    enum Kind { case card, nextUp, archived }

    let parcel: Parcel
    /// What the list is searching for.
    var search = ""
    var kind = Kind.card
    /// The card can be swiped left, as in the list.
    var swipes = false
    @Namespace private var transition

    var body: some View {
        Group {
            switch kind {
            case .card: ExperimentalParcelPassCard(parcel: parcel, notice: nil, transition: transition, onOpen: {},
                                                   onArchive: swipes ? { false } : nil)
            case .nextUp: ExperimentalNextDeliveryPass(parcel: parcel, transition: transition, onOpen: {}, onArchive: { false })
            case .archived: ExperimentalArchivedParcelRow(parcel: parcel, transition: transition, onOpen: {})
            }
        }
        .environment(\.listSearch, search)
    }
}
#endif

private struct MarksNewUpdatesKey: EnvironmentKey {
    static let defaultValue = true
}

extension EnvironmentValues {
    /// Whether cards mark the parcels with updates since they were last opened, as Settings has it.
    var marksNewUpdates: Bool {
        get { self[MarksNewUpdatesKey.self] }
        set { self[MarksNewUpdatesKey.self] = newValue }
    }
}

extension View {
    /// A card read as one says "New update" before the rest while its parcel is marked.
    func newUpdateSaidFirst(_ marked: Bool) -> some View {
        modifier(NewUpdateSaidFirst(marked: marked))
    }
}

private struct NewUpdateSaidFirst: ViewModifier {
    let marked: Bool
    @EnvironmentObject private var localizer: Localizer

    func body(content: Content) -> some View {
        content.accessibilityLabel { label in
            if marked { Text(localizer.text("parcel.newUpdate") + ".") }
            label
        }
    }
}

extension View {
    /// A parcel card's room: its padding and least height, which the cards of orders and shop waits keep too.
    func parcelCardRoom() -> some View {
        frame(maxWidth: .infinity, alignment: .leading)
            .padding(.vertical, 13)
            .padding(.horizontal, 15)
            .frame(minHeight: 102)
    }

    /// A parcel card's face: its lit edge, its colour on the paper, its corners, and the ring of the one shown beside
    /// the list.
    func parcelCardFace(surface: Color, selected: Bool) -> some View {
        cardEdge(RoundedRectangle(cornerRadius: 16))
            .background {
                RoundedRectangle(cornerRadius: 16).fill(Brand.paper)
                    .overlay { RoundedRectangle(cornerRadius: 16).fill(surface) }
            }
            .clipShape(RoundedRectangle(cornerRadius: 16))
            .overlay { SelectedCardRing(shape: RoundedRectangle(cornerRadius: 16), shown: selected) }
    }
}

/// The ring around the card of the parcel shown beside the list.
struct SelectedCardRing<Ring: InsettableShape>: View {
    let shape: Ring
    let shown: Bool

    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        shape.strokeBorder(Brand.ink, lineWidth: 2)
            .opacity(shown ? 1 : 0)
            .animation(reduceMotion ? nil : .snappy(duration: 0.2), value: shown)
            .allowsHitTesting(false)
            .accessibilityHidden(true)
    }
}

/// "Updates stopped" under a parcel's name while its updates stopped (`Parcel.shopStopped`), in the warning's orange,
/// on a line of its own: the shop it was bought from is in the pill beside its carrier (`ShopBadge`).
struct ShopStoppedLine: View {
    @EnvironmentObject private var localizer: Localizer

    var body: some View {
        Text(localizer.text("parcel.shopStopped"))
            .font(.caption)
            .foregroundStyle(Brand.warning)
            .fixedSize(horizontal: false, vertical: true)
            .accessibilityIdentifier("parcel.shopStopped")
    }
}

/// The shop a parcel was bought from, in a small neutral pill: beside its carrier where the line leaves it room, under it
/// where it doesn't (`CarrierShopLayout`). Never in the shop's or the carrier's colours: the ink of what it lies on, at 7 %
/// behind its name. Offered less than its whole name, the name ends in "…". On a card VoiceOver says "From Amazon" where
/// it reads the parcel's name (`shopSaid`), not the pill itself; elsewhere the pill says it, when `spoken`.
struct ShopBadge: View {
    let name: String
    /// The ink of the card or page it lies on.
    var ink: Color = Brand.ink
    /// What VoiceOver says of it, "From Amazon"; nil where the card says it with the parcel's name.
    var spoken: String? = nil

    @ScaledMetric(relativeTo: .caption2) private var size: CGFloat = ShopBadge.textSize
    @ScaledMetric(relativeTo: .caption2) private var height: CGFloat = 18

    /// The size of its name at the default text size, which grows with it as `.caption2` does.
    static let textSize: CGFloat = 10.5

    var body: some View {
        Text(verbatim: name)
            .font(.system(size: size, weight: .semibold))
            .lineLimit(1)
            .truncationMode(.tail)
            .foregroundStyle(ink.opacity(0.74))
            .padding(.horizontal, 7)
            .frame(minHeight: height)
            .background(ink.opacity(0.07), in: Capsule())
            .accessibilityElement(children: .ignore)
            .accessibilityLabel(spoken ?? "")
            .accessibilityHidden(spoken == nil)
            .accessibilityIdentifier("parcel.shopBadge")
    }

    /// The room a pill under a carrier's mark takes on a parcel's page: its height and the gap above it.
    static let pageRoom: CGFloat = 25
}

/// What a view stands for in a `CarrierShopLine`.
enum CarrierShopPart {
    /// The carrier's mark, first on the line.
    case mark
    /// The delivering carrier's mark, under the first.
    case second
    /// The shop's pill.
    case pill
    /// A card's date on the right, which may take two lines to leave the pill room beside the mark.
    case date
    /// One line on the right, under the date if there is one: Peek AI's words, or NEXT UP.
    case aside
}

private struct CarrierShopPartKey: LayoutValueKey {
    static let defaultValue = CarrierShopPart.mark
}

extension View {
    /// What this view stands for in a `CarrierShopLine`; a view not named so is the carrier's mark.
    func carrierShopPart(_ part: CarrierShopPart) -> some View {
        layoutValue(key: CarrierShopPartKey.self, value: part)
    }
}

/// Where the shop's pill stands on a line that starts with its carrier's mark and may end with a column on the right.
/// The pill stands beside the mark, 8 pt after it, when the room left gives it its whole name or, for a long name, a
/// good part of it (`part`): a short name is never cut. To leave it that room a date on the right may take two lines,
/// never more. Otherwise the pill goes on a line of its own under the mark, and the column keeps its one line.
struct CarrierShopFit: Equatable {
    /// On the mark's line; otherwise on a line of its own under it.
    let beside: Bool
    /// The width the pill is offered beside the mark.
    let pill: CGFloat
    /// The width the column on the right is offered.
    let column: CGFloat

    /// The gap between the mark and the pill beside it.
    static let gap: CGFloat = 8
    /// The gap between the mark, or the pill beside it, and the column on the right.
    static let columnGap: CGFloat = 12

    /// `mark` and `pill` are their whole widths; `column` is the column's width on one line, `narrowest` the least it
    /// takes on two (both 0 without one).
    static func fit(width: CGFloat, mark: CGFloat, pill: CGFloat, part: CGFloat, column: CGFloat, narrowest: CGFloat) -> CarrierShopFit {
        let need = min(pill, part)
        let left = width - mark - gap - (column > 0 ? columnGap : 0)
        if left - column >= need - 0.5 {
            return CarrierShopFit(beside: true, pill: min(pill, left - column), column: column)
        }
        let narrowest = min(narrowest, column)
        if left - narrowest >= need - 0.5 {
            let offered = min(pill, left - narrowest)
            return CarrierShopFit(beside: true, pill: offered, column: max(narrowest, left - offered))
        }
        return CarrierShopFit(beside: false, pill: 0, column: column)
    }
}

/// A carrier's mark with the shop's pill beside it or under it (`CarrierShopFit`), the delivering carrier's mark under the
/// first, and on a card's top row the date and one more line on the right (`CarrierShopPart`). Under, the pill takes up
/// to its whole name, as wide as its line. The column keeps to the top and ends at the right edge; the mark keeps its
/// whole width while it fits, and wraps or shrinks before the column does.
struct CarrierShopLine<Content: View>: View {
    /// The gap above a mark or a pill on a line of its own: 4 pt on cards, 7 pt on pages.
    var under: CGFloat = 4
    /// The lines under the first take no room: they hang under it, over a page's route.
    var over = false
    @ViewBuilder let content: Content

    /// The pill's text size, as `ShopBadge` scales it.
    @ScaledMetric(relativeTo: .caption2) private var size: CGFloat = ShopBadge.textSize

    var body: some View {
        // The least a long name's pill takes beside the mark: 6 em of the pill's own text, its padding included, 63 pt
        // at the default size.
        CarrierShopLayout(part: 6 * size, under: under, over: over) { content }
    }
}

/// `CarrierShopLine`'s layout. It decides from the width it is offered, never from the screen or the device: an iPad's
/// list column beside a page, a sheet, a Mac window as it is resized. Measured without a width, as `ViewThatFits` measures, a line with a column on the right
/// asks for the mark and the column on one line, the pill under them; one without asks for everything on one line.
/// The first mark's middle is its `.firstMark`, which a page's buttons line up with.
struct CarrierShopLayout: Layout {
    var part: CGFloat
    var under: CGFloat = 4
    var over = false

    struct Cache {
        /// The least width the date takes on two lines, once measured.
        var twoLines: CGFloat?
    }

    func makeCache(subviews: Subviews) -> Cache { Cache() }

    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout Cache) -> CGSize {
        arrange(proposal.width, subviews, &cache).size
    }

    func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout Cache) {
        let arranged = arrange(proposal.width, subviews, &cache)
        for (index, subview) in subviews.enumerated() {
            guard let frame = arranged.frames[index] else {
                subview.place(at: bounds.origin, proposal: .zero)
                continue
            }
            subview.place(at: CGPoint(x: bounds.minX + frame.minX, y: bounds.minY + frame.minY),
                          proposal: ProposedViewSize(frame.size))
        }
    }

    func explicitAlignment(of guide: VerticalAlignment, in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews,
                           cache: inout Cache) -> CGFloat? {
        guard guide == .firstMark else { return nil }
        return bounds.minY + arrange(proposal.width, subviews, &cache).mark.midY
    }

    struct Arranged {
        var frames: [Int: CGRect] = [:]
        var size = CGSize.zero
        var mark = CGRect.zero
    }

    func arrange(_ proposed: CGFloat?, _ subviews: Subviews, _ cache: inout Cache) -> Arranged {
        func first(_ part: CarrierShopPart) -> Int? { subviews.indices.first { subviews[$0][CarrierShopPartKey.self] == part } }
        let markIndex = first(.mark), secondIndex = first(.second), pillIndex = first(.pill)
        let dateIndex = first(.date), asideIndex = first(.aside)
        let whole = subviews.map { $0.sizeThatFits(.unspecified) }
        func wide(_ index: Int?) -> CGFloat { index.map { whole[$0].width } ?? 0 }
        let mark = wide(markIndex), pill = wide(pillIndex), aside = wide(asideIndex)
        var column = max(wide(dateIndex), aside)
        let columnGap = column > 0 ? CarrierShopFit.columnGap : 0
        let besideAll = mark + (pillIndex == nil ? 0 : CarrierShopFit.gap + pill)
        let width = switch proposed {
        case nil: column > 0 ? mark + columnGap + column : max(besideAll, wide(secondIndex))
        case let width? where width == .infinity: max(besideAll + columnGap + column, wide(secondIndex))
        case let width?: max(0, width)
        }

        // An aside alone on the right gives way, as far as it may shrink, to a mark that needs its room.
        if dateIndex == nil { column = max(aside * NextUpWords.least, min(aside, width - mark - columnGap)) }

        // The date's least width on two lines, measured only when its one line leaves the pill too little room.
        var narrowest = column
        if pillIndex != nil, let dateIndex,
           width - mark - CarrierShopFit.gap - columnGap - column < min(pill, part) - 0.5 {
            narrowest = max(aside, twoLines(subviews[dateIndex], whole: whole[dateIndex], cache: &cache))
        }
        let fit = pillIndex == nil ? nil
            : CarrierShopFit.fit(width: width, mark: mark, pill: pill, part: part, column: column, narrowest: narrowest)
        let columnWidth = min(fit?.column ?? column, width)

        var arranged = Arranged()
        // The column on the right, at the top: the date, then the aside 3 pt under it.
        var columnHeight: CGFloat = 0
        for index in [dateIndex, asideIndex].compactMap({ $0 }) {
            let size = subviews[index].sizeThatFits(ProposedViewSize(width: columnWidth, height: nil))
            if columnHeight > 0 { columnHeight += 3 }
            arranged.frames[index] = CGRect(x: width - size.width, y: columnHeight, width: size.width, height: size.height)
            columnHeight += size.height
        }

        // The mark's line: the mark, and the pill centred on it when it stands beside.
        let markRoom = column > 0 ? width - columnGap - columnWidth : width
        let markSize = markIndex.map { subviews[$0].sizeThatFits(ProposedViewSize(width: max(0, min(mark, markRoom)), height: nil)) } ?? .zero
        var pillSize = CGSize.zero
        if let pillIndex, let fit, fit.beside {
            pillSize = subviews[pillIndex].sizeThatFits(ProposedViewSize(width: fit.pill, height: nil))
        }
        let line = max(markSize.height, pillSize.height)
        arranged.mark = CGRect(x: 0, y: (line - markSize.height) / 2, width: markSize.width, height: markSize.height)
        if let markIndex { arranged.frames[markIndex] = arranged.mark }
        var right = markSize.width
        if let pillIndex, fit?.beside == true {
            arranged.frames[pillIndex] = CGRect(x: markSize.width + CarrierShopFit.gap, y: (line - pillSize.height) / 2,
                                                width: pillSize.width, height: pillSize.height)
            right = markSize.width + CarrierShopFit.gap + pillSize.width
        }

        // The lines under it: the second mark, then the pill, each as wide as its line, clear of the column.
        var bottom = line
        for index in [secondIndex, fit?.beside == false ? pillIndex : nil].compactMap({ $0 }) {
            let top = bottom + under
            let room = column > 0 && columnHeight > top ? width - columnGap - columnWidth : width
            let size = subviews[index].sizeThatFits(ProposedViewSize(width: max(0, min(whole[index].width, room)), height: nil))
            arranged.frames[index] = CGRect(x: 0, y: top, width: size.width, height: size.height)
            right = max(right, size.width)
            bottom = top + size.height
        }

        arranged.size = CGSize(width: column > 0 ? width : min(right, width), height: max(over ? line : bottom, columnHeight))
        return arranged
    }

    /// The least width at which the date takes no more than two lines.
    private func twoLines(_ date: LayoutSubview, whole: CGSize, cache: inout Cache) -> CGFloat {
        if let twoLines = cache.twoLines { return twoLines }
        var short: CGFloat = 0, long = whole.width
        while long - short > 0.5 {
            let middle = (short + long) / 2
            if date.sizeThatFits(ProposedViewSize(width: middle, height: nil)).height <= whole.height * 2 + 1 {
                long = middle
            } else {
                short = middle
            }
        }
        cache.twoLines = long
        return long
    }
}

/// A parcel's carrier mark at the top of its page or its link's card, the delivering carrier's under it when the parcel
/// was handed from one to the other, and the pill of the shop it was bought from: beside the first mark where the room
/// before the buttons leaves it, under the marks where it doesn't (`CarrierShopLine`). `over` a route, the lines under the
/// first take no room, and the first stays where every card has it; elsewhere they take their own. Either way the second
/// mark and the pill say where they stand (`covered`), for the map to keep clear of, and `shopBeside` tells whether the
/// pill stands beside, where the card takes no room for it (`room`). The buttons beside them line up with the first mark
/// (`.firstMark`).
struct ParcelPageMarks: View {
    let identity: CarrierVisualIdentity
    var delivery: CarrierVisualIdentity?
    var shop: FromShop?
    /// The card's ink, which the pill takes.
    var ink: Color
    let over: Bool
    /// The card's coordinate space, where `covered` is measured.
    let space: String
    var shopBeside: (Bool) -> Void = { _ in }
    var covered: (CGRect) -> Void = { _ in }

    @EnvironmentObject private var localizer: Localizer
    @State private var placed = Placed()

    private static let marksSpace = "parcel-page-marks"

    /// Where the second mark and the pill stand, in the card's space, and whether the pill stands beside the first mark.
    struct Placed: Equatable {
        var second: CGRect?
        var pill: CGRect?
        var beside = false
    }

    private struct PillPlace: Equatable {
        var frame: CGRect
        var beside: Bool
    }

    var body: some View {
        CarrierShopLine(under: 7, over: over) {
            CarrierFleetMark(identity: identity)
            if let delivery {
                CarrierFleetMark(identity: delivery)
                    .onGeometryChange(for: CGRect.self) { $0.frame(in: .named(space)) } action: { placed.second = $0 }
                    .carrierShopPart(.second)
            }
            if let shop {
                ShopBadge(name: shop.name, ink: ink, spoken: localizer.text("parcel.fromShop", ["shop": shop.name]))
                    .onGeometryChange(for: PillPlace.self) {
                        PillPlace(frame: $0.frame(in: .named(space)), beside: $0.frame(in: .named(Self.marksSpace)).minX > 0.5)
                    } action: {
                        placed.pill = $0.frame
                        placed.beside = $0.beside
                    }
                    .carrierShopPart(.pill)
            }
        }
        .coordinateSpace(.named(Self.marksSpace))
        .onChange(of: report, initial: true) { _, report in
            guard let report else { return }
            shopBeside(report.beside)
            if let area = report.covered { covered(area) }
        }
    }

    private struct Report: Equatable {
        var beside: Bool
        var covered: CGRect?
    }

    /// What it tells once the second mark and the pill it shows have stood somewhere.
    private var report: Report? {
        guard delivery == nil || placed.second != nil, shop == nil || placed.pill != nil else { return nil }
        let frames = [delivery == nil ? nil : placed.second, shop == nil ? nil : placed.pill].compactMap { $0 }
        return Report(beside: shop != nil && placed.beside, covered: frames.dropFirst().reduce(frames.first) { $0?.union($1) })
    }

    /// How much taller the lines under the first mark make a card whose route they lie over: a second mark's, and the
    /// pill's when it stands under the marks.
    static func room(delivery: Bool, pillUnder: Bool) -> CGFloat {
        (delivery ? RouteEngraving.handoverRoom : 0) + (pillUnder ? ShopBadge.pageRoom : 0)
    }
}

extension VerticalAlignment {
    /// The middle of a card's first carrier mark, which the buttons beside it line up with.
    private enum FirstMark: AlignmentID {
        static func defaultValue(in context: ViewDimensions) -> CGFloat { context[VerticalAlignment.center] }
    }
    static let firstMark = VerticalAlignment(FirstMark.self)
}

extension View {
    /// What VoiceOver says of a card or a parcel's page after its name: "From Amazon", where the shop's line used to be.
    func shopSaid(_ shop: FromShop?, localizer: Localizer) -> some View {
        accessibilityLabel { label in
            label
            if let shop { Text(localizer.text("parcel.fromShop", ["shop": shop.name])) }
        }
    }
}

/// A problem stays on the parcel's own card instead of replacing it. A calm one is no fault of the parcel's: its carrier's
/// site is down.
struct ParcelFlag: View {
    let text: String
    let symbol: String
    var calm = false

    var body: some View {
        HStack(spacing: 6) {
            Image(systemName: symbol).font(.caption2.weight(.semibold)).accessibilityHidden(true)
            Text(text).fixedSize(horizontal: false, vertical: true)
        }
        .font(.caption.weight(.medium))
        .foregroundStyle(calm ? Brand.secondaryText : Brand.warning)
        .padding(.vertical, 4)
        .padding(.leading, 8)
        .padding(.trailing, 10)
        .background(Brand.paper.opacity(0.72), in: RoundedRectangle(cornerRadius: 12))
    }
}

private struct ExperimentalDeliveredParcelCard: View {
    let parcel: Parcel
    let transition: Namespace.ID
    var onName: ((CGFloat) -> Void)?
    var selected = false
    var menu: CardMenu?
    let onOpen: () -> Void
    let onArchive: (() async -> Bool)?

    var body: some View {
        ExperimentalParcelPassCard(
            parcel: parcel,
            notice: nil,
            transition: transition,
            onName: onName,
            selected: selected,
            menu: menu,
            onOpen: onOpen,
            onArchive: onArchive
        )
    }
}

/// A card tells the list where it stands. While its picture flies to another place, the card stays unseen,
/// and one that is about to become another card leaves without fading.
private struct DeliveryCardPlace: ViewModifier {
    let id: UUID
    let places: DeliveryCardPlaces
    let flying: Bool
    let leaving: Bool

    func body(content: Content) -> some View {
        content
            .onGeometryChange(for: CGRect.self) { $0.frame(in: .named(DeliveryListSpace.name)) } action: { places.stand(id, at: $0) }
            #if os(macOS)
            .onGeometryChange(for: CGRect.self) { $0.frame(in: .global) } action: { places.show(id, at: $0) }
            #endif
            .opacity(flying ? 0 : 1)
            .transition(leaving ? .identity : .opacity)
    }
}

/// The card gives a little as the news of its delivery lands on it.
private struct DeliveredPress: ViewModifier {
    let arrived: Bool
    let dip: CGFloat
    let wait: Double
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    func body(content: Content) -> some View {
        let still = reduceMotion
        content.keyframeAnimator(initialValue: CGFloat(1), trigger: arrived) { view, scale in
            view.scaleEffect(still ? 1 : scale)
        } keyframes: { _ in
            KeyframeTrack {
                LinearKeyframe(CGFloat(1), duration: wait)
                CubicKeyframe(dip, duration: 0.17)
                CubicKeyframe(CGFloat(1), duration: 0.3)
            }
        }
    }
}

/// One card on its way to another place in the list. A picture of the card it was and the card it
/// becomes ride in one box: the box changes size from its far edge, the picture slides so that both
/// names stay on one line, and the new card comes up over it.
private struct DeliveredFlightCard: View, Animatable {
    let flight: DeliveredFlight
    var progress: CGFloat
    let transition: Namespace.ID

    @EnvironmentObject private var localizer: Localizer
    @ObservedObject private var catalog = CarrierCatalog.shared

    var animatableData: CGFloat {
        get { progress }
        set { progress = newValue }
    }

    var body: some View {
        let to = flight.to ?? flight.from
        let pose = DeliveredFlightPose(from: flight.from, to: to, was: flight.was, becomes: flight.becomes, lifted: flight.lifted, progress: progress)
        let identity = CarrierVisualIdentity.of(flight.parcel.displayedCarrier, catalog: catalog, language: localizer.language)
        ZStack(alignment: .topLeading) {
            Image(uiImage: flight.picture)
                .resizable()
                .frame(width: flight.from.frame.width, height: flight.from.frame.height)
                .offset(y: pose.leaving)
            ZStack(alignment: .topLeading) {
                // A paler card shows its own ground around it while the box is still tall.
                Rectangle().fill(Brand.paper)
                    .overlay { Rectangle().fill(identity.surface.opacity(flight.becomes == .past ? 0.35 : 1)) }
                face
                    .frame(width: to.frame.width, height: to.frame.height, alignment: .top)
                    .offset(y: pose.arriving)
            }
            .opacity(pose.arrival)
        }
        .frame(width: pose.frame.width, height: pose.frame.height, alignment: .topLeading)
        .clipShape(RoundedRectangle(cornerRadius: pose.cornerRadius, style: .continuous))
        .shadow(color: .black.opacity(0.2 * pose.shadow), radius: 14, y: 12)
        .offset(x: pose.frame.minX, y: pose.frame.minY)
        .allowsHitTesting(false)
        .accessibilityHidden(true)
    }

    @ViewBuilder private var face: some View {
        if flight.becomes == .next {
            ExperimentalNextDeliveryPass(parcel: flight.parcel, transition: transition, decorative: true, onOpen: {}, onArchive: { false })
        } else {
            ExperimentalParcelPassCard(parcel: flight.parcel, notice: nil, transition: transition, decorative: true, onOpen: {}, onArchive: nil)
        }
    }
}

/// A card's menu, under a long press or a secondary click, and the question it asks before a delete.
private struct CardMenu {
    let items: [[ParcelMenuItem]]
    /// The items show their keys: the parcel is the one the keyboard acts on.
    let shortcuts: Bool
    let choose: (ParcelMenuItem) -> Void
    let deleting: Binding<Bool>
    let delete: () -> Void
}

private extension View {
    /// A card the pointer lights up, and its menu. The card itself is lifted as the menu's preview, in its own shape.
    @ViewBuilder func cardMenu(_ menu: CardMenu?, shape: some Shape) -> some View {
        if let menu {
            #if os(macOS)
            contextMenu { ParcelMenuButtons(items: menu.items, shortcuts: menu.shortcuts, choose: menu.choose) }
                .parcelDeleteConfirmation(isPresented: menu.deleting, delete: menu.delete)
            #else
            contentShape(.hoverEffect, shape)
                .hoverEffect(.highlight)
                .contentShape(.contextMenuPreview, shape)
                .contextMenu { ParcelMenuButtons(items: menu.items, shortcuts: menu.shortcuts, choose: menu.choose) }
                .parcelDeleteConfirmation(isPresented: menu.deleting, delete: menu.delete)
            #endif
        } else {
            self
        }
    }
}

/// Text or a link dragged onto the deliveries from another app.
private struct DroppedText: Transferable {
    let text: String

    static var transferRepresentation: some TransferRepresentation {
        ProxyRepresentation(importing: { (url: URL) in DroppedText(text: url.absoluteString) })
        ProxyRepresentation(importing: { (text: String) in DroppedText(text: text) })
    }
}

private extension View {
    /// `accessible`: the card gives VoiceOver the press and the swipe's action itself, as an order's does on its name.
    func experimentalSwipeToArchive(
        title: String,
        kind: SwipeAction = .archive,
        cornerRadius: CGFloat,
        shadow: Bool = true,
        accessible: Bool = true,
        onOpen: @escaping () -> Void,
        action: (() async -> Bool)?
    ) -> some View {
        modifier(ExperimentalSwipeToArchiveModifier(
            title: title,
            kind: kind,
            cornerRadius: cornerRadius,
            shadow: shadow,
            accessible: accessible,
            onOpen: onOpen,
            action: action
        ))
    }
}

extension View {
    /// A pending card's press, and its swipe left when it has one, as a parcel card's (`experimentalSwipeToArchive`).
    @ViewBuilder func pendingCardPress(_ swipe: CardSwipe?, onOpen: @escaping () -> Void) -> some View {
        if let swipe {
            experimentalSwipeToArchive(title: swipe.title, kind: swipe.kind, cornerRadius: 16, shadow: false,
                                       accessible: false, onOpen: onOpen, action: swipe.action)
        } else {
            // A press as a parcel's card takes one that cannot be swiped.
            contentShape(Rectangle()).onTapGesture(perform: onOpen)
        }
    }

    /// A control on a swiped card, which takes its own taps: the card doesn't open under it.
    func cardControl() -> some View {
        background {
            GeometryReader { proxy in
                Color.clear.preference(key: CardControlFrames.self, value: [proxy.frame(in: .named(CardControlFrames.space))])
            }
        }
    }
}

/// Where a swiped card's own controls stand, in the card's space.
private struct CardControlFrames: PreferenceKey {
    static let space = "swipedCard"
    static let defaultValue: [CGRect] = []
    static func reduce(value: inout [CGRect], nextValue: () -> [CGRect]) { value += nextValue() }
}

/// Finger travel to revealed width, and where a released swipe settles. Matches
/// the web card: one to one across the action, resisted up to the commit point,
/// softly bounded after, and a released speed that can open, close or archive.
struct ArchiveSwipeState {
    enum Destination: Equatable { case closed, revealed, archive }
    static let actionWidth: CGFloat = 88
    static let hysteresis: CGFloat = 8
    static let resistance: CGFloat = 0.8
    /// Release speeds in points per second: a flick picks open or closed, a throw past the action archives.
    static let flickSpeed: CGFloat = 110
    static let throwSpeed: CGFloat = 1000
    private(set) var reveal: CGFloat = 0
    private var origin: (travel: CGFloat, slop: CGFloat)?
    /// Unknown until the drag has actually moved.
    private var horizontal: Bool?

    static func commitPoint(width: CGFloat) -> CGFloat {
        max(actionWidth + 56, width * 0.5)
    }

    private static func rubber(_ distance: CGFloat, limit: CGFloat) -> CGFloat {
        limit * (1 - 1 / (1 + resistance * distance / limit))
    }

    private static func unrubber(_ value: CGFloat, limit: CGFloat) -> CGFloat {
        value * limit / (resistance * (limit - value))
    }

    static func reveal(forTravel travel: CGFloat, width: CGFloat) -> CGFloat {
        let commit = commitPoint(width: width)
        let knee = actionWidth + (commit - actionWidth) / resistance
        if travel < 0 { return -rubber(-travel, limit: actionWidth / 2) }
        if travel <= actionWidth { return travel }
        if travel <= knee { return actionWidth + (travel - actionWidth) * resistance }
        return commit + rubber(travel - knee, limit: width - commit)
    }

    /// The finger travel that shows `reveal`, so a caught card continues without a jump.
    static func travel(forReveal reveal: CGFloat, width: CGFloat) -> CGFloat {
        let commit = commitPoint(width: width)
        if reveal < 0 { return -unrubber(min(-reveal, actionWidth / 2 - 0.01), limit: actionWidth / 2) }
        if reveal <= actionWidth { return reveal }
        if reveal <= commit { return actionWidth + (reveal - actionWidth) / resistance }
        return actionWidth + (commit - actionWidth) / resistance
            + unrubber(min(reveal - commit, width - commit - 0.01), limit: width - commit)
    }

    /// `velocity` is the revealing speed: positive while the card moves left.
    static func destination(reveal: CGFloat, velocity: CGFloat, width: CGFloat) -> Destination {
        if reveal >= commitPoint(width: width) || (reveal >= actionWidth && velocity >= throwSpeed) { return .archive }
        if abs(velocity) >= flickSpeed { return velocity > 0 ? .revealed : .closed }
        // Slow releases project their speed the way scrolling momentum would.
        return reveal + velocity * 0.5 > actionWidth / 2 ? .revealed : .closed
    }

    /// The first points of a drag only pick its direction, so the card starts moving without a jump.
    mutating func drag(translation: CGSize, width: CGFloat) {
        if origin == nil {
            // On iOS 27 a recognized pan reports zero first and measures from there, so
            // there is nothing to absorb; earlier versions report the travel so far.
            let slop = min(max(translation.width, -Self.hysteresis), Self.hysteresis)
            origin = (Self.travel(forReveal: reveal, width: width), slop)
        }
        // Judging a zero translation would call every drag vertical.
        if horizontal == nil, translation != .zero {
            horizontal = abs(translation.width) > abs(translation.height)
        }
        guard horizontal == true, let origin else { return }
        reveal = Self.reveal(forTravel: origin.travel - (translation.width - origin.slop), width: width)
    }

    /// `velocity` is the finger's horizontal speed in points per second.
    mutating func release(velocity: CGFloat, width: CGFloat) -> Destination? {
        defer { origin = nil; horizontal = nil }
        guard horizontal == true, origin != nil else { return nil }
        return Self.destination(reveal: reveal, velocity: -velocity, width: width)
    }

    mutating func cancel() -> Destination? {
        defer { origin = nil; horizontal = nil }
        guard horizontal == true, origin != nil else { return nil }
        return reveal > Self.actionWidth / 2 ? .revealed : .closed
    }

    mutating func settle(at reveal: CGFloat) {
        self.reveal = reveal
    }
}

/// A damped spring with a perceptual `duration` and an optional `bounce`, solved in
/// closed form so a motion can hand over to the next one at any moment with its speed.
struct SwipeSpring: Equatable {
    var duration: Double
    var bounce: Double = 0

    static let snap = SwipeSpring(duration: 0.3)
    static let fling = SwipeSpring(duration: 0.42, bounce: 0.15)
    static let leap = SwipeSpring(duration: 0.28)
    static let exit = SwipeSpring(duration: 0.32)
    static let reduced = SwipeSpring(duration: 0.24)

    /// Position and velocity, in units per second, `seconds` after leaving `from` at `velocity`.
    func state(from: Double, to: Double, velocity: Double, at seconds: Double) -> (value: Double, velocity: Double) {
        let omega = 2 * Double.pi / duration
        let damping = 1 - min(max(bounce, 0), 0.9)
        let offset = from - to
        if damping < 1 {
            let decay = damping * omega
            let frequency = omega * (1 - damping * damping).squareRoot()
            let sine = (velocity + decay * offset) / frequency
            let fade = exp(-decay * seconds)
            let cosine = cos(frequency * seconds)
            let sinus = sin(frequency * seconds)
            return (to + fade * (offset * cosine + sine * sinus),
                    fade * (velocity * cosine - (decay * velocity + omega * omega * offset) / frequency * sinus))
        }
        let slope = velocity + omega * offset
        let fade = exp(-omega * seconds)
        return (to + (offset + slope * seconds) * fade, (velocity - omega * slope * seconds) * fade)
    }

    /// Seconds until the spring rests within `precision` of its target.
    func settleTime(from: Double, to: Double, velocity: Double, precision: Double = 0.5) -> Double {
        var seconds = 0.0
        while seconds < 2 {
            let current = state(from: from, to: to, velocity: velocity, at: seconds)
            if abs(current.value - to) < precision && abs(current.velocity) < precision * 20 { return seconds }
            seconds += 1 / 120
        }
        return 2
    }
}

/// How far the card has moved left, whether the action has leapt to the card's
/// edge, and whether its label has moved to the middle of the row.
struct ArchiveSwipePose: Equatable {
    var reveal: CGFloat = 0
    var spread: CGFloat = 0
    var land: CGFloat = 0
}

/// Springs every channel of the pose to a target. The pose at any moment comes
/// from the closed form, so a new motion starts from the current one's position and speed.
struct ArchiveSwipeMotion: Identifiable {
    let id = UUID()
    let start: ArchiveSwipePose
    let target: ArchiveSwipePose
    let velocity: ArchiveSwipePose
    let revealSpring: SwipeSpring
    let leapSpring: SwipeSpring
    /// On the way out the action stays on the card's edge: its gap closes instead of widening.
    let glued: Bool
    let began: Date
    let duration: TimeInterval

    init(from start: ArchiveSwipePose, to target: ArchiveSwipePose, velocity: ArchiveSwipePose = .init(),
         spring: SwipeSpring, reduceMotion: Bool, glued: Bool = false, began: Date = .now) {
        self.start = start
        self.target = target
        self.glued = glued
        self.velocity = reduceMotion ? ArchiveSwipePose() : velocity
        revealSpring = reduceMotion ? .reduced : spring
        leapSpring = reduceMotion ? .reduced : .leap
        self.began = began
        duration = max(
            revealSpring.settleTime(from: start.reveal, to: target.reveal, velocity: self.velocity.reveal),
            leapSpring.settleTime(from: start.spread, to: target.spread, velocity: self.velocity.spread, precision: 0.002),
            leapSpring.settleTime(from: start.land, to: target.land, velocity: self.velocity.land, precision: 0.002)
        )
    }

    private func states(at seconds: Double) -> [(value: Double, velocity: Double)] {
        [revealSpring.state(from: start.reveal, to: target.reveal, velocity: velocity.reveal, at: seconds),
         leapSpring.state(from: start.spread, to: target.spread, velocity: velocity.spread, at: seconds),
         leapSpring.state(from: start.land, to: target.land, velocity: velocity.land, at: seconds)]
    }

    func pose(at date: Date) -> ArchiveSwipePose {
        pose(after: date.timeIntervalSince(began))
    }

    private func pose(after seconds: Double) -> ArchiveSwipePose {
        guard seconds < duration else { return target }
        let channels = states(at: max(0, seconds))
        var pose = ArchiveSwipePose(reveal: channels[0].value, spread: channels[1].value, land: channels[2].value)
        let action = ArchiveSwipeState.actionWidth
        let beyond = min(pose.reveal, target.reveal) - action
        if glued, start.spread < 1, beyond > 0 {
            let gap = (1 - start.spread) * max(0, min(start.reveal, target.reveal) - action)
            let progress = min(1, max(0, (pose.spread - start.spread) / (1 - start.spread)))
            pose.spread = min(1, max(0, 1 - gap * (1 - progress) / beyond))
        }
        return pose
    }

    func velocity(at date: Date) -> ArchiveSwipePose {
        let seconds = date.timeIntervalSince(began)
        guard seconds < duration else { return ArchiveSwipePose() }
        let channels = states(at: max(0, seconds))
        return ArchiveSwipePose(reveal: channels[0].velocity, spread: channels[1].velocity, land: channels[2].velocity)
    }

    /// Seconds from the start until `reached` holds along the way, or the whole motion.
    func time(until reached: (ArchiveSwipePose) -> Bool) -> TimeInterval {
        var seconds = 0.0
        while seconds < duration && !reached(pose(after: seconds)) { seconds += 1 / 120 }
        return min(seconds, duration)
    }
}

// A Mac has no swipe to archive: its cards archive from their menu and ⌃⌘A.
#if os(iOS)
/// Decline vertical intent before recognition so the parent scroll view can win.
/// Ignoring vertical values after a SwiftUI DragGesture begins is too late.
final class ArchivePanGestureDelegate: NSObject, UIGestureRecognizerDelegate {
    func gestureRecognizerShouldBegin(_ gestureRecognizer: UIGestureRecognizer) -> Bool {
        guard let pan = gestureRecognizer as? UIPanGestureRecognizer else { return false }
        let translation = pan.translation(in: pan.view)
        let direction = translation == .zero ? pan.velocity(in: pan.view) : translation
        return abs(direction.x) > abs(direction.y) * 1.25
    }

    /// The list may start scrolling while a card waits to see the drag's direction;
    /// the card stops that scroll if the drag turns out horizontal.
    func gestureRecognizer(_ gestureRecognizer: UIGestureRecognizer,
                           shouldRecognizeSimultaneouslyWith other: UIGestureRecognizer) -> Bool {
        guard let archive = gestureRecognizer as? ArchivePanGestureRecognizer,
              other is UIPanGestureRecognizer, other.view is UIScrollView else { return false }
        archive.scroll = other
        return true
    }
}

/// Also reports the press, so a card gives way under a resting finger. The press
/// waits a moment and ends as soon as the finger moves, so starting to scroll
/// does not flash every card it touches.
final class ArchivePanGestureRecognizer: UIPanGestureRecognizer {
    /// A real fingertip's first points wobble, often straight down as it settles, so
    /// the direction is judged only after this much travel. Judging it after 4 points
    /// read most swipes on an iPhone as vertical; simulated drags never showed it.
    static let decisionDistance: CGFloat = 10
    var onPressChanged: ((Bool) -> Void)?
    /// The list's scroll, which may run until the drag shows its direction.
    weak var scroll: UIGestureRecognizer?
    private var pendingPress: DispatchWorkItem?
    private var pressStart: CGPoint?
    private var origin: CGPoint?
    private var scrollStopped = false
    private var pressed = false

    override func touchesBegan(_ touches: Set<UITouch>, with event: UIEvent) {
        super.touchesBegan(touches, with: event)
        guard pressStart == nil, let touch = touches.first else { return }
        pressStart = touch.location(in: view)
        // In window space, so a list that starts scrolling does not skew the direction.
        origin = touch.location(in: nil)
        let press = DispatchWorkItem { [weak self] in self?.setPressed(true) }
        pendingPress = press
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.05, execute: press)
    }

    override func touchesMoved(_ touches: Set<UITouch>, with event: UIEvent) {
        if let pressStart, let location = touches.first?.location(in: view),
           hypot(location.x - pressStart.x, location.y - pressStart.y) > 6 { endPress() }
        if state == .possible, let origin, let location = touches.first?.location(in: nil) {
            let dx = location.x - origin.x
            let dy = location.y - origin.y
            if hypot(dx, dy) < Self.decisionDistance { return }
            if abs(dx) <= abs(dy) * 1.25 {
                state = .failed
                return
            }
        }
        super.touchesMoved(touches, with: event)
        if state == .began, !scrollStopped, let scroll {
            // Cancel the list's scroll under a card that is being swiped.
            scrollStopped = true
            scroll.isEnabled = false
            scroll.isEnabled = true
        }
    }

    override func touchesEnded(_ touches: Set<UITouch>, with event: UIEvent) {
        super.touchesEnded(touches, with: event)
        endPress()
    }

    override func touchesCancelled(_ touches: Set<UITouch>, with event: UIEvent) {
        super.touchesCancelled(touches, with: event)
        endPress()
    }

    override func reset() {
        super.reset()
        endPress()
        pressStart = nil
        origin = nil
        scrollStopped = false
    }

    private func endPress() {
        pendingPress?.cancel()
        pendingPress = nil
        setPressed(false)
    }

    private func setPressed(_ value: Bool) {
        guard pressed != value else { return }
        pressed = value
        onPressChanged?(value)
    }
}

private struct ArchivePanGesture: UIGestureRecognizerRepresentable {
    let onChanged: (CGSize) -> Void
    /// Receives the finger's velocity when it lifts.
    let onEnded: (CGPoint) -> Void
    let onCancelled: () -> Void
    let onPressChanged: (Bool) -> Void

    func makeCoordinator(converter: CoordinateSpaceConverter) -> ArchivePanGestureDelegate {
        ArchivePanGestureDelegate()
    }

    func makeUIGestureRecognizer(context: Context) -> ArchivePanGestureRecognizer {
        let recognizer = ArchivePanGestureRecognizer()
        recognizer.maximumNumberOfTouches = 1
        recognizer.delegate = context.coordinator
        recognizer.onPressChanged = onPressChanged
        return recognizer
    }

    func updateUIGestureRecognizer(_ recognizer: ArchivePanGestureRecognizer, context: Context) {
        recognizer.onPressChanged = onPressChanged
    }

    func handleUIGestureRecognizerAction(_ recognizer: ArchivePanGestureRecognizer, context: Context) {
        let step = ArchivePanStep(
            recognizer.state,
            translation: { context.converter.localTranslation ?? recognizer.translation(in: recognizer.view) },
            velocity: { context.converter.localVelocity ?? recognizer.velocity(in: recognizer.view) }
        )
        switch step {
        case .moved(let translation):
            onChanged(translation)
        case .lifted(let translation, let velocity):
            // The last change can trail the finger; decide from where it lifted.
            onChanged(translation)
            onEnded(velocity)
        case .cancelled:
            onCancelled()
        case nil:
            break
        }
    }
}

/// What a card's or a passport page's pan reports, reading where the finger went only for a pan that is moving or has
/// lifted. UIKit cancels a pan whose card SwiftUI is removing from within that removal, where the converter's local
/// translation reads the card's coordinate space as it goes and stops the app.
enum ArchivePanStep: Equatable {
    case moved(CGSize)
    case lifted(CGSize, velocity: CGPoint)
    case cancelled

    init?(_ state: UIGestureRecognizer.State, translation: () -> CGPoint, velocity: () -> CGPoint) {
        switch state {
        case .began, .changed:
            let point = translation()
            self = .moved(CGSize(width: point.x, height: point.y))
        case .ended:
            let point = translation()
            self = .lifted(CGSize(width: point.x, height: point.y), velocity: velocity())
        case .cancelled, .failed:
            self = .cancelled
        default:
            return nil
        }
    }
}
#endif

private struct ExperimentalSwipeToArchiveModifier: ViewModifier {
    let title: String
    /// The action the tray shows: its symbol and colours.
    let kind: SwipeAction
    let cornerRadius: CGFloat
    let shadow: Bool
    let accessible: Bool
    let onOpen: () -> Void
    let action: (() async -> Bool)?

    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var gestureActive = false
    @State private var pressed = false
    @State private var swipe = ArchiveSwipeState()
    /// The pose at rest or under the finger; `motion` drives it between gestures.
    @State private var pose = ArchiveSwipePose()
    @State private var motion: ArchiveSwipeMotion?
    @State private var armed = false
    @State private var committing = false
    @State private var width: CGFloat = 0
    @State private var archiveFeedback = 0
    /// The card's own controls, which take their taps (`cardControl()`).
    @State private var controls: [CGRect] = []

    private let actionWidth = ArchiveSwipeState.actionWidth
    /// While the action touches the card, it also fills under the card's round corners.
    private let reach: CGFloat = 24

    @ViewBuilder
    func body(content: Content) -> some View {
        if let action {
            // The body reads the pose and hands it to the timeline, so every change redraws
            // the card without relying on the paused timeline's closure.
            let resting = pose
            let running = motion
            let span = rowWidth
            let leapt = armed
            TimelineView(.animation(paused: running == nil)) { timeline in
                let shown = running?.pose(at: timeline.date) ?? resting
                content
                    .coordinateSpace(.named(CardControlFrames.space))
                    .onPreferenceChange(CardControlFrames.self) { controls = $0 }
                    .offset(x: -min(shown.reveal, span))
                    .background(alignment: .leading) { actionLayers(shown, width: span, armed: leapt, action: action) }
            }
            .clipShape(RoundedRectangle(cornerRadius: cornerRadius, style: .continuous))
            .shadow(
                color: shadow ? .black.opacity(0.035) : .clear,
                radius: shadow ? 10 : 0,
                y: shadow ? 4 : 0
            )
            // The same give as ExperimentalLiftButtonStyle on archived rows.
            .scaleEffect(pressed && !reduceMotion ? 0.975 : 1)
            .offset(y: pressed && !reduceMotion ? 1.5 : 0)
            .brightness(pressed ? -0.025 : 0)
            .contentShape(Rectangle())
            .onGeometryChange(for: CGFloat.self) { geometry in
                geometry.size.width
            } action: { nextWidth in
                width = nextWidth
            }
            // A card with controls of its own lets them take their taps.
            .simultaneousGesture(tapGesture, including: controls.isEmpty ? .gesture : .all)
            #if os(iOS)
            .gesture(swipeGesture(action: action))
            #endif
            .onDisappear(perform: cancelSwipe)
            .task(id: motion?.id) { await finishMotion() }
            .allowsHitTesting(!committing)
            .sensoryFeedback(.impact(weight: .medium, intensity: 0.9), trigger: armed) { wasArmed, isArmed in
                !wasArmed && isArmed
            }
            .sensoryFeedback(.impact(weight: .medium, intensity: 0.8), trigger: archiveFeedback)
            .modifier(SwipeAccessibility(applies: accessible, title: title, open: onOpen) {
                trigger(action, provideFeedback: true)
            })
        } else {
            content
                .contentShape(Rectangle())
                .onTapGesture(perform: onOpen)
                .accessibilityAddTraits(.isButton)
        }
    }

    private var rowWidth: CGFloat { max(width, actionWidth) }

    private func displayedPose(at date: Date) -> ArchiveSwipePose {
        motion?.pose(at: date) ?? pose
    }

    /// A soft tray behind the card, and the action that rides on the card's edge
    /// until it is fully shown, then leaps to that edge past the commit point.
    private func actionLayers(_ shown: ArchiveSwipePose, width: CGFloat, armed: Bool,
                              action: @escaping () async -> Bool) -> some View {
        let visible = min(shown.reveal, width)
        let tray = max(0, actionWidth - visible)
        let shift = shown.spread * max(0, visible - actionWidth)
        let blockStart = tray + width - actionWidth - shift
        let gap = (1 - shown.spread) * max(0, visible - actionWidth)
        return ZStack(alignment: .leading) {
            kind.softTint
                .offset(x: tray)
            kind.tint
                .frame(width: width)
                .offset(x: blockStart)
            // Only while the action touches the card; otherwise the tray shows in the gap. It stays
            // solid across the last few points of a leap, which would leave a hairline of tray.
            kind.tint
                .frame(width: reach)
                .offset(x: blockStart - reach)
                .opacity(min(1, max(0, 1 - (gap - 3) / 6)))
            Button {
                trigger(action, provideFeedback: true)
            } label: {
                VStack(spacing: 5) {
                    Image(systemName: kind.symbol)
                        .font(.system(size: 18, weight: .bold))
                        .scaleEffect(armed && !reduceMotion ? 1.2 : 1)
                        .symbolEffect(.bounce, value: armed && !reduceMotion)
                    Text(title)
                        .font(.caption2.weight(.semibold))
                        .lineLimit(1)
                        .minimumScaleFactor(0.7)
                }
                // The action keeps its width: its word stops growing before it outgrows it.
                .dynamicTypeSize(...DynamicTypeSize.accessibility1)
                .foregroundStyle(Brand.color(light: "#FFFFFF", dark: "#292820"))
                .frame(width: actionWidth)
                .frame(maxHeight: .infinity)
                .contentShape(Rectangle())
            }
            .buttonStyle(.plain)
            // On the way out the label moves to the middle of the row.
            .offset(x: blockStart + shown.land * (shift - (width - actionWidth) / 2))
            .allowsHitTesting(visible >= 8)
            .accessibilityHidden(visible < 8)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
        // Hidden at rest, so no colour shows through the card's anti-aliased corners.
        .opacity(visible > 0.25 ? 1 : 0)
    }

    private var tapGesture: some Gesture {
        SpatialTapGesture()
            .onEnded { value in
                handleTap(at: value.location)
            }
    }

    #if os(iOS)
    private func swipeGesture(action: @escaping () async -> Bool) -> ArchivePanGesture {
        ArchivePanGesture(
            onChanged: { translation in
                guard !committing else { return }
                let now = Date()
                quietly {
                    if !gestureActive {
                        gestureActive = true
                        // Catch the card wherever it is on screen.
                        swipe.settle(at: displayedPose(at: now).reveal)
                    }
                    swipe.drag(translation: translation, width: rowWidth)
                    follow(at: now)
                }
                setArmed(swipe.reveal >= ArchiveSwipeState.commitPoint(width: rowWidth))
            },
            onEnded: { velocity in
                gestureActive = false
                guard !committing, let destination = swipe.release(velocity: velocity.x, width: rowWidth) else {
                    setArmed(false)
                    return
                }
                if destination == .archive {
                    trigger(action, velocity: -velocity.x, provideFeedback: false)
                } else {
                    setArmed(false)
                    settle(destination, velocity: -velocity.x)
                }
            },
            onCancelled: cancelSwipe,
            onPressChanged: { isPressed in
                withAnimation(reduceMotion ? nil : .snappy(duration: 0.22)) { pressed = isPressed }
            }
        )
    }
    #endif

    /// Our own motion draws every frame; SwiftUI must not animate these changes again.
    private func quietly(_ change: () -> Void) {
        var transaction = Transaction(animation: nil)
        transaction.disablesAnimations = true
        withTransaction(transaction, change)
    }

    /// Keep the card under the finger while the action leaps to or from its edge.
    private func follow(at now: Date) {
        let shown = displayedPose(at: now)
        let speed = motion?.velocity(at: now) ?? ArchiveSwipePose()
        let leapt: CGFloat = swipe.reveal >= ArchiveSwipeState.commitPoint(width: rowWidth) ? 1 : 0
        let target = ArchiveSwipePose(reveal: swipe.reveal, spread: leapt)
        let start = ArchiveSwipePose(reveal: swipe.reveal, spread: shown.spread, land: shown.land)
        if reduceMotion || (abs(start.spread - leapt) < 0.001 && abs(speed.spread) < 0.01 && abs(start.land) < 0.001) {
            pose = target
            motion = nil
        } else {
            motion = ArchiveSwipeMotion(from: start, to: target, velocity: ArchiveSwipePose(spread: speed.spread, land: speed.land),
                                        spring: .snap, reduceMotion: reduceMotion, began: now)
        }
    }

    private func finishMotion() async {
        guard let current = motion else { return }
        try? await Task.sleep(for: .seconds(max(0, current.duration - Date().timeIntervalSince(current.began))))
        guard !Task.isCancelled, motion?.id == current.id else { return }
        quietly {
            pose = current.target
            motion = nil
        }
    }

    private func setArmed(_ value: Bool) {
        guard armed != value else { return }
        withAnimation(reduceMotion ? nil : .snappy(duration: 0.22, extraBounce: 0.16)) { armed = value }
    }

    private func cancelSwipe() {
        gestureActive = false
        setArmed(false)
        guard !committing, let destination = swipe.cancel() else { return }
        settle(destination)
    }

    /// Spring to the closed or revealed position, keeping the current speed unless the finger gave one.
    private func settle(_ destination: ArchiveSwipeState.Destination, velocity: CGFloat? = nil) {
        let now = Date()
        let shown = displayedPose(at: now)
        let speed = motion?.velocity(at: now) ?? ArchiveSwipePose()
        let reveal = destination == .revealed ? actionWidth : 0
        let flung = destination == .revealed && (velocity ?? 0) >= ArchiveSwipeState.flickSpeed
        quietly {
            swipe.settle(at: reveal)
            motion = ArchiveSwipeMotion(
                from: shown, to: ArchiveSwipePose(reveal: reveal),
                velocity: ArchiveSwipePose(reveal: velocity ?? speed.reveal, spread: speed.spread, land: speed.land),
                spring: flung ? .fling : .snap, reduceMotion: reduceMotion, began: now
            )
        }
    }

    private func handleTap(at location: CGPoint) {
        guard !committing else { return }
        let shown = displayedPose(at: .now)
        // A tap on one of the card's own controls is the control's, where the card stands under the finger.
        let onCard = CGPoint(x: location.x + min(shown.reveal, rowWidth), y: location.y)
        if controls.contains(where: { $0.contains(onCard) }) { return }
        if shown.reveal > 1 {
            guard location.x < rowWidth - shown.reveal else { return }
            settle(.closed)
            return
        }
        onOpen()
    }

    private func trigger(_ action: @escaping () async -> Bool, velocity: CGFloat? = nil, provideFeedback: Bool) {
        guard !committing else { return }
        committing = true
        if provideFeedback { archiveFeedback += 1 }
        let now = Date()
        let shown = displayedPose(at: now)
        let speed = motion?.velocity(at: now) ?? ArchiveSwipePose()
        let width = rowWidth
        let exit = ArchiveSwipeMotion(
            from: shown, to: ArchiveSwipePose(reveal: width, spread: 1, land: 1),
            velocity: ArchiveSwipePose(reveal: max(0, velocity ?? speed.reveal), spread: speed.spread, land: speed.land),
            spring: .exit, reduceMotion: reduceMotion, glued: true, began: now
        )
        quietly {
            swipe.settle(at: width)
            motion = exit
        }
        // The row leaves the list once the card is out of sight and the label has nearly centred.
        let leave = exit.time { $0.reveal >= width - 2 && $0.land >= 0.92 }
        Task { @MainActor in
            try? await Task.sleep(for: .seconds(leave))
            // The list removes the row at once; it comes back only when archiving failed.
            let archived = await action()
            guard !archived else { return }
            committing = false
            setArmed(false)
            settle(.closed)
        }
    }
}

/// A swiped card's press and its swipe's action, for VoiceOver: on the card, unless the card gives them itself.
private struct SwipeAccessibility: ViewModifier {
    let applies: Bool
    let title: String
    let open: () -> Void
    let act: () -> Void

    func body(content: Content) -> some View {
        if applies {
            content
                .accessibilityAddTraits(.isButton)
                .accessibilityAction { open() }
                .accessibilityAction(named: Text(title)) { act() }
        } else {
            content
        }
    }
}

/// The archive's orders, after its parcels: their rows, the one shown beside the list, their menus, and what a press
/// opens.
private struct ArchivedOrderRows {
    let orders: [ParcelOrder]
    let transition: Namespace.ID
    var selected: UUID?
    var menu: ((ParcelOrder) -> OrderCardMenu)?
    let onOpen: (ParcelOrder) -> Void
}

/// The archive's rows on their surface: its parcels', then its orders', a line between each.
private struct ArchiveRows: View {
    let parcels: [Parcel]
    let orders: ArchivedOrderRows
    let transition: Namespace.ID
    var selected: UUID?
    var menu: ((Parcel) -> CardMenu)?
    let onOpen: (UUID) -> Void

    var body: some View {
        let count = parcels.count + orders.orders.count
        VStack(spacing: 0) {
            ForEach(Array(parcels.enumerated()), id: \.element.id) { index, parcel in
                ExperimentalArchivedParcelRow(
                    parcel: parcel,
                    transition: transition,
                    selected: parcel.id == selected,
                    menu: menu?(parcel),
                    onOpen: { onOpen(parcel.id) }
                )
                ArchivedPassportNews(parcelID: parcel.id)
                if index < count - 1 {
                    Divider().padding(.leading, 48)
                }
            }
            ForEach(Array(orders.orders.enumerated()), id: \.element.id) { index, order in
                ArchivedOrderRow(order: order, transition: orders.transition, selected: order.id == orders.selected,
                                 menu: orders.menu?(order), onOpen: { orders.onOpen(order) })
                if parcels.count + index < count - 1 {
                    Divider().padding(.leading, 48)
                }
            }
        }
        .experimentalSurface(cornerRadius: 18, shadow: false)
    }
}

private struct ExperimentalArchiveShelf: View {
    let parcels: [Parcel]
    let orders: ArchivedOrderRows
    @Binding var isExpanded: Bool
    let transition: Namespace.ID
    /// The parcel shown beside the list.
    var selected: UUID?
    var menu: ((Parcel) -> CardMenu)?
    let onOpen: (UUID) -> Void

    @EnvironmentObject private var localizer: Localizer
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        let copy = ExperimentalCopy(localizer: localizer)

        VStack(alignment: .leading, spacing: 8) {
            Button {
                withAnimation(reduceMotion ? nil : .snappy(duration: 0.3, extraBounce: 0.02)) {
                    isExpanded.toggle()
                }
            } label: {
                HStack(spacing: 9) {
                    Image(systemName: "archivebox")
                        .font(.subheadline)
                        .foregroundStyle(Brand.secondaryText)
                        .frame(width: 22)

                    Text(localizer.text("app.archived"))
                        .font(.subheadline)
                        .foregroundStyle(Brand.secondaryText)

                    Spacer(minLength: 6)

                    Text("(\(count))").font(.caption.monospacedDigit()).foregroundStyle(Brand.secondaryText)

                    Image(systemName: "chevron.down")
                        .font(.caption.weight(.regular))
                        .foregroundStyle(Brand.secondaryText)
                        .rotationEffect(.degrees(isExpanded ? 180 : 0))
                }
                .padding(.vertical, 9)
                .padding(.horizontal, 2)
                .frame(minHeight: 44)
                .contentShape(Rectangle())
            }
            .buttonStyle(ExperimentalLiftButtonStyle())
            .accessibilityLabel("\(localizer.text("app.archived")), \(count)")
            // Open or closed, as a passport's details say.
            .accessibilityValue(localizer.text(isExpanded ? "passport.expansionState.expanded" : "passport.expansionState.collapsed"))
            .accessibilityHint(isExpanded ? copy.hideArchive : copy.showArchive)

            if isExpanded {
                ArchiveRows(parcels: parcels, orders: orders, transition: transition, selected: selected, menu: menu,
                            onOpen: onOpen)
                    .transition(.opacity.combined(with: .move(edge: .top)))
            }
        }
        .sensoryFeedback(.selection, trigger: isExpanded)
    }

    /// The parcels and orders archived.
    private var count: Int { parcels.count + orders.orders.count }
}

/// An archived parcel's "New stamp" line, under its row, while it has one.
private struct ArchivedPassportNews: View {
    let parcelID: UUID
    @EnvironmentObject private var news: PassportNews

    var body: some View {
        if let items = news.byParcel[parcelID], !items.isEmpty {
            NewStampLine(parcelID: parcelID, items: items, tucked: false)
                .padding([.horizontal, .bottom], 10)
                .transition(.opacity)
        }
    }
}

private struct ExperimentalArchivedParcelGroup: View {
    let parcels: [Parcel]
    let orders: ArchivedOrderRows
    let transition: Namespace.ID
    /// The parcel shown beside the list.
    var selected: UUID?
    var menu: ((Parcel) -> CardMenu)?
    let onOpen: (UUID) -> Void

    var body: some View {
        ArchiveRows(parcels: parcels, orders: orders, transition: transition, selected: selected, menu: menu, onOpen: onOpen)
    }
}

private struct ExperimentalArchivedParcelRow: View {
    let parcel: Parcel
    let transition: Namespace.ID
    var selected = false
    var menu: CardMenu?
    let onOpen: () -> Void

    @EnvironmentObject private var localizer: Localizer
    @Environment(\.listSearch) private var listSearch
    @Environment(\.dynamicTypeSize) private var typeSize
    @ObservedObject private var catalog = CarrierCatalog.shared

    /// At the largest text sizes the row gives its words the width, and the date goes under them.
    private var large: Bool { typeSize.isAccessibilitySize }

    var body: some View {
        let tint = ExperimentalPalette.tint(for: parcel)

        Button {
            ShopShown.opened("shop-badge-open", shop: shop)
            onOpen()
        } label: {
            HStack(spacing: 10) {
                if !large {
                    Image(systemName: parcel.lookStage?.metadata.symbol ?? "shippingbox.fill")
                        .font(.subheadline)
                        .foregroundStyle(tint)
                        .frame(width: 28)
                        .accessibilityHidden(true)
                }

                VStack(alignment: .leading, spacing: 3) {
                    let name = parcel.label.nonEmpty ?? localizer.text("common.parcel")
                    let snippet = parcel.noteMatch(listSearch)
                    ParcelNoteMark.name(of: parcel, name, search: listSearch, tint: Brand.secondaryText)
                        .font(.subheadline.weight(.semibold))
                        .foregroundStyle(.primary)
                        .noteMarkLabel(name, noted: parcel.hasNote, snippet: snippet, localizer: localizer)
                        .shopSaid(shop, localizer: localizer)
                        .lineLimit(large ? nil : 1)
                    if let snippet { NoteMatchLine(snippet: snippet) }
                    let line = Text("\(catalog.info(for: parcel.activeTrackingCarrier, language: localizer.language).displayName) · \(localizer.parcelStatus(parcel))")
                        .font(.caption)
                        .foregroundStyle(Brand.secondaryText)
                        .lineLimit(large ? nil : 1)
                    // The shop's pill after the carrier and the status where they leave it room, under them where they don't.
                    if let shop {
                        CarrierShopLine {
                            line
                            ShopBadge(name: shop.name).carrierShopPart(.pill)
                        }
                    } else {
                        line
                    }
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
        .matchedTransitionSource(id: parcel.id, in: transition)
        .accessibilityElement(children: .combine)
        .accessibilityAddTraits(selected ? .isSelected : [])
        // Rounded as the archive's surface is, which the first and last rows meet.
        .cardMenu(menu, shape: RoundedRectangle(cornerRadius: 18, style: .continuous))
        .countsShopBadge(parcel, shop: shop)
    }

    /// The shop it was bought from, in the pill after its carrier.
    private var shop: FromShop? { parcel.badgeShop }

    @ViewBuilder private var archivedDate: some View {
        if let date = parcel.experimentalArchivedDisplayDate {
            Text(localizer.shortDate(date))
                .font(.caption.weight(.semibold).monospacedDigit())
                .foregroundStyle(Brand.secondaryText)
                .lineLimit(1)
                .fullDateHelp(localizer.parcelCompletionFullDate(parcel) ?? localizer.fullDate(date, time: true))
        }
    }
}

private extension Parcel {
    var experimentalCompletionDate: Date? {
        guard let event = currentEvent, event.stage.isFinal else { return nil }
        return event.displayDate
    }

    var experimentalArchivedDisplayDate: Date? {
        experimentalCompletionDate ?? archivedAt.flatMap(DateParser.date)
    }
}

/// What the passport's news is read from: the parcels, whose they are, and whether their list has loaded.
private struct PassportNewsInput: Equatable {
    let parcels: [Parcel]
    let scope: String?
    let loaded: Bool
}

extension View {
    /// Counts a card or a parcel's page naming the day of a delivery round that is over, with no delivery recorded since
    /// (`Parcel.roundOver`): once a day for each parcel (`RoundOverShown`), as the web and Android count their cards and
    /// pages.
    func countsRoundOver(_ parcel: Parcel) -> some View {
        let roundOver = parcel.roundOver()
        return onAppear { RoundOverShown.count(parcel.id, roundOver) }
            .onChange(of: roundOver) { _, now in RoundOverShown.count(parcel.id, now) }
    }

    /// Counts a card or a parcel's page naming the last day to collect it (`Localizer.parcelCollectBy`): once a day for
    /// each parcel (`CollectByShown`), as the web counts its cards and pages.
    func countsCollectBy(_ parcel: Parcel, shown: Bool) -> some View {
        onAppear { CollectByShown.count(parcel.id, shown) }
            .onChange(of: shown) { _, now in CollectByShown.count(parcel.id, now) }
    }

    /// Counts a parcel's page saying since when it waits at its pickup point (`Localizer.parcelLongWait`): once a day for
    /// each parcel (`LongWaitShown`), as the web and Android count their pages.
    func countsLongWait(_ parcel: Parcel, shown: Bool) -> some View {
        onAppear { LongWaitShown.count(parcel.id, shown) }
            .onChange(of: shown) { _, now in LongWaitShown.count(parcel.id, now) }
    }

    /// Counts a card or a parcel's page saying that its return is in progress (`Parcel.returnInProgress`), that it was
    /// sent back (`Parcel.wasSentBack`) or that its round goes to a pickup point (`Parcel.goesToPickupPoint`): once a day
    /// for each parcel (`ReturningShown`, `SentBackShown`, `ToPickupPointShown`), as the web and Android count theirs.
    func countsReturning(_ parcel: Parcel) -> some View {
        let sentBack = parcel.wasSentBack
        let returning = parcel.returnInProgress && !sentBack
        let toPoint = parcel.goesToPickupPoint
        return onAppear {
            ReturningShown.count(parcel.id, returning)
            SentBackShown.count(parcel.id, sentBack)
            ToPickupPointShown.count(parcel.id, toPoint)
        }
        .onChange(of: returning) { _, now in ReturningShown.count(parcel.id, now) }
        .onChange(of: sentBack) { _, now in SentBackShown.count(parcel.id, now) }
        .onChange(of: toPoint) { _, now in ToPickupPointShown.count(parcel.id, now) }
    }

    /// Counts a parcel's page saying why it goes or went back to its sender (`Parcel.returnReason`): once a day for each
    /// parcel (`ReturnReasonShown`), as the web and Android count theirs.
    func countsReturnReason(_ parcel: Parcel) -> some View {
        let shown = parcel.returnReason != nil
        return onAppear { ReturnReasonShown.count(parcel.id, shown) }
            .onChange(of: shown) { _, now in ReturnReasonShown.count(parcel.id, now) }
    }

    /// Counts a parcel's page naming its carrier in the reader's own writing (`CarrierDefinition.latinName`): once a day for
    /// each parcel (`LocalNameShown`), as the web and Android count theirs.
    func countsLocalName(_ parcel: Parcel, language: AppLanguage) -> some View {
        let shown = CarrierCatalog.shared.info(for: parcel.displayedCarrier, language: language).latinName != nil
        return onAppear { LocalNameShown.count(parcel.id, shown) }
            .onChange(of: shown) { _, now in LocalNameShown.count(parcel.id, now) }
    }

    /// Counts a parcel's page saying what is known of one no carrier has scanned (`NotScannedShown`): once a day for each
    /// parcel and line, as the web and Android count theirs.
    func countsNotScanned(_ parcel: Parcel, shown: NotScannedLine?) -> some View {
        onAppear { shown.flatMap { NotScannedShown[$0] }?.count(parcel.id, true) }
            .onChange(of: shown) { _, now in now.flatMap { NotScannedShown[$0] }?.count(parcel.id, true) }
    }

    /// Counts a card or a parcel's page saying that its carrier can't be checked (`Parcel.shownCarrierTrouble`): once a day
    /// for each parcel (`CarrierRefusalShown`), as the web counts its cards and pages.
    func countsRefusal(_ parcel: Parcel, shown: Bool) -> some View {
        onAppear { CarrierRefusalShown.count(parcel.id, shown) }
            .onChange(of: shown) { _, now in CarrierRefusalShown.count(parcel.id, now) }
    }

    /// Counts a card's flag or a parcel's page that says its carrier posts a schedule (`shown`,
    /// `Parcel.writtenAheadLine`): one that reaches past the scans (`WrittenAheadStepShown`) or not
    /// (`WrittenAheadShown`); each once a day for each parcel, as the web counts its cards and pages.
    func countsWrittenAhead(_ parcel: Parcel, shown: WrittenAheadLine?) -> some View {
        onAppear { shown?.shown.count(parcel.id, true) }
            .onChange(of: shown) { _, now in now?.shown.count(parcel.id, true) }
    }

    /// Counts a delivered parcel's page naming who took it (`ReceivedByShown`) and where it was addressed to
    /// (`DeliveryAddressShown`) while it does; each once a day for each parcel, as the web counts its page.
    func countsDeliveryFacts(_ parcel: Parcel, receivedBy: Bool, address: Bool) -> some View {
        onAppear {
            ReceivedByShown.count(parcel.id, receivedBy)
            DeliveryAddressShown.count(parcel.id, address)
        }
        .onChange(of: receivedBy) { _, now in ReceivedByShown.count(parcel.id, now) }
        .onChange(of: address) { _, now in DeliveryAddressShown.count(parcel.id, now) }
    }

    /// Counts a parcel's page saying who can give its carrier the right address (`DeliveryRequestShown`): once a day for each
    /// parcel and line, as the web counts its page.
    func countsDeliveryRequest(_ parcel: Parcel, shown: DeliveryRequestWho) -> some View {
        onAppear { DeliveryRequestShown[shown]?.count(parcel.id, true) }
            .onChange(of: shown) { _, now in DeliveryRequestShown[now]?.count(parcel.id, true) }
    }

    /// Counts a parcel's page linking its carrier's page to pay the import charges (`PaymentPageShown`), as often.
    func countsPaymentPage(_ parcel: Parcel) -> some View {
        onAppear { PaymentPageShown.count(parcel.id, true) }
    }

    /// Counts a card showing the pill of the shop its parcel was bought from (`shop-badge-shown`), or a parcel's page
    /// showing it (`shop-badge-page-shown`), once for each parcel while the app runs (`ShopShown`).
    func countsShopBadge(_ parcel: Parcel, shop: FromShop?, action: String = "shop-badge-shown") -> some View {
        countsShopBadge(parcel.id, shop: shop, action: action)
    }

    func countsShopBadge(_ id: UUID, shop: FromShop?, action: String = "shop-badge-shown") -> some View {
        onAppear { ShopShown.shown(action, id, shop: shop) }
            .onChange(of: shop) { _, now in ShopShown.shown(action, id, shop: now) }
    }

    /// Counts a card's "Updates stopped" or a parcel's page's notice at `spot` while its parcel's updates stopped
    /// (`shop-stopped-shown`), once for each parcel and spot while the app runs (`ShopStopped`).
    func countsShopStopped(_ parcel: Parcel, spot: String) -> some View {
        onAppear { ShopStopped.shown(spot, parcel.id, reason: parcel.shopStopped) }
            .onChange(of: parcel.shopStopped) { _, now in ShopStopped.shown(spot, parcel.id, reason: now) }
    }

    /// Counts a card or a parcel's page adding Peek AI's likeliest day to its words, while `shown`: once a day for each
    /// parcel (`PeekAiLikelyShown`), as the web counts its cards and pages.
    func countsPeekAiLikely(_ parcel: Parcel, shown: Bool) -> some View {
        onAppear { PeekAiLikelyShown.count(parcel.id, shown) }
            .onChange(of: shown) { _, now in PeekAiLikelyShown.count(parcel.id, now) }
    }

    /// Counts a card or a parcel's page marking the carrier's date with Peek AI's "?", while `shown`: once a day for each
    /// parcel (`PeekAiDoubtShown`), as the web counts its cards and pages.
    func countsPeekAiDoubt(_ parcel: Parcel, shown: Bool) -> some View {
        onAppear { PeekAiDoubtShown.count(parcel.id, shown) }
            .onChange(of: shown) { _, now in PeekAiDoubtShown.count(parcel.id, now) }
    }
}
