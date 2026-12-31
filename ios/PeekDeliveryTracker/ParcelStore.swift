import Foundation
import Combine
#if os(iOS)
import UIKit
#endif
import UserNotifications
import WidgetKit

@MainActor
final class ParcelStore: ObservableObject {
    enum RefreshStart: Equatable { case queued, completed(RefreshResult), alreadyRunning }

    /// How a check ended; a failure's message is shown as is.
    enum RefreshResult: Equatable {
        case updated, unchanged, stillChecking, failed(String)

        /// Shared with the web app's pull, refresh button and parcel check.
        var messageKey: String {
            switch self {
            case .updated: "app.refreshComplete"
            case .unchanged: "app.refreshUnchanged"
            case .stillChecking: "app.refreshTimeout"
            case .failed: "detail.checkFailed"
            }
        }
    }

    /// How a background check of every parcel ended.
    struct RefreshOutcome: Equatable {
        let id = UUID()
        let result: RefreshResult
    }

    /// How many of the parcels followed on this iPhone before signing in stayed here, because the account was full.
    struct LeftOnDevice: Equatable {
        let id = UUID()
        let count: Int
    }

    /// How a read of the account's list ended. `skipped`: nothing was read or the answer was set aside,
    /// because a change was made meanwhile, a newer read began or the account changed.
    private enum LoadOutcome: Equatable { case loaded, failed(String), skipped }

    @Published private(set) var parcels: [Parcel] = [] {
        didSet { if !holdingDeliverySurfaces { publishDeliveryWidget() } }
    }
    /// The account's waits for shops to ship, under the parcels on their way (`ShopWaits.swift`).
    @Published private(set) var shopWaits = ShopWaitList()
    /// The orders without a tracking number yet, after the waits for shops (`ParcelOrders.swift`): the account's, or
    /// for a guest, this iPhone's own (`DeviceOrders`), the archived ones too.
    @Published private(set) var orders: [ParcelOrder] = []
    /// Counts the changes made to the account's orders: a read that began before one is set aside.
    private var orderChanges = 0
    /// Counts the reads of the account's orders: one that answers after a newer one began is set aside.
    private var orderReads = 0
    /// The account's orders were read since it opened.
    private var ordersRead = false
    /// The last read of the account's orders failed, or was set aside: the list's next one brings them with it.
    private var ordersMissed = false
    /// The ids an account gave the orders it took from this iPhone, by their ids here: Add open for one as the guest signs
    /// in gives it its number all the same.
    private var movedOrders: [UUID: UUID] = [:]
    /// This iPhone's orders on their way into the account.
    private var movingOrders: Task<Void, Never>?
    @Published private(set) var loading = false
    @Published private(set) var refreshing = false
    @Published private(set) var refreshOutcome: RefreshOutcome?
    @Published private(set) var errorMessage: String?
    @Published private(set) var authenticationRequired = false
    @Published private(set) var usingCachedData = false
    /// The server is down for maintenance: the list keeps what it shows under a calm notice instead of an error, and
    /// asks again by itself until the server answers. Nothing signs out or forgets a parcel for it.
    @Published private(set) var serverDown: MaintenanceNotice?
    /// The notice the server sets at the top of the list (`AppNotices`), from the last list or guest parcel read that
    /// answered, unless its reader hid it on this device. A failed read keeps it; it lives in memory only.
    @Published private(set) var appNotice: AppNotice?
    private var heardNotice: AppNotice?
    /// Where the hidden notices' ids are kept; tests give their own.
    var appNoticeDefaults: UserDefaults = .standard
    /// When the list shown was last read from the server: saved beside the account's saved list, and a guest's
    /// parcels' last answer. Nil when this device never read it.
    ///
    /// Set at each read, of an unchanged list too: that draws the days and the "2 hours ago" again as time goes by.
    @Published private(set) var listReadAt: Date?
    /// What each of the account's parcels shows while a check its opening or a refresh by hand brought forward runs
    /// (`ParcelChecks`): only those that show something.
    @Published private(set) var parcelChecks: [UUID: ParcelCheck] = [:]
    @Published private(set) var notificationEnableInProgress = false
    @Published private(set) var notificationStateLoaded = false
    @Published private(set) var notificationInvitationDismissed = false
    @Published private(set) var notificationStatus: UNAuthorizationStatus = .notDetermined
    @Published private(set) var notificationsEnabledOnDevice = false
    /// What every parcel followed without an account announces, chosen in Settings; nil until one is.
    @Published private(set) var deviceAlertPreset: ParcelAlertPreset? =
        UserDefaults.standard.string(forKey: NotificationDeviceKeys.deviceAlertPreset).flatMap(ParcelAlertPreset.init(rawValue:))
    @Published private(set) var notificationPreferences: NotificationPreferences? {
        didSet {
            // An account's choices about the list's mark and Peek AI follow it here from its other devices.
            for choice in DisplayChoice.allCases {
                if let chosen = notificationPreferences?[keyPath: choice.field] { follow(choice, chosen) }
            }
            saveUnitsAndTimeZone()
        }
    }
    /// A choice about what the list shows that follows the account. An account's choice is stored with its
    /// preferences; this device keeps its copy, and the choice of someone without an account.
    enum DisplayChoice: CaseIterable {
        /// The mark on parcels with updates since they were last opened: off until switched on.
        case markNewUpdates
        /// Peek AI's own estimates (PeekAi.swift): on until switched off.
        case showPeekAi

        /// Whether the choice is on before one is made.
        var startsOn: Bool { self == .showPeekAi }

        /// Where this device keeps the choice: true while it is away from where it starts (`startsOn`).
        var key: String {
            switch self {
            case .markNewUpdates: "sdt.markNewUpdatesOn.v1"
            case .showPeekAi: "sdt.showPeekAiOff.v1"
            }
        }

        /// The choice as this device keeps it.
        var kept: Bool { UserDefaults.standard.bool(forKey: key) != startsOn }

        /// Set while a choice made on this device, without an account or while the server could not take it, has not
        /// been saved to the account: whose it is ("device" without an account) and what it is (`UnsavedChoice`).
        var unsavedKey: String {
            switch self {
            case .markNewUpdates: "sdt.markNewUpdatesUnsaved.v2"
            case .showPeekAi: "sdt.showPeekAiUnsaved.v2"
            }
        }

        /// Where an earlier version kept an unsaved choice without saying whose.
        var legacyUnsavedKey: String {
            switch self {
            case .markNewUpdates: "sdt.markNewUpdatesUnsaved.v1"
            case .showPeekAi: "sdt.showPeekAiUnsaved.v1"
            }
        }

        var field: WritableKeyPath<NotificationPreferences, Bool?> {
            switch self {
            case .markNewUpdates: \.markNewUpdates
            case .showPeekAi: \.showPeekAi
            }
        }
    }
    /// Whether the list marks the parcels with updates since they were last opened.
    @Published private(set) var markNewUpdates = DisplayChoice.markNewUpdates.kept
    static let markNewUpdatesKey = DisplayChoice.markNewUpdates.key
    static let markNewUpdatesUnsavedKey = DisplayChoice.markNewUpdates.unsavedKey
    /// Whether cards, pages and the widgets show Peek AI's estimates.
    @Published private(set) var showPeekAi = DisplayChoice.showPeekAi.kept
    @Published private(set) var notificationError: String?
    /// The last try to register this device's token, with Apple or with the server, failed: the invitation offers it again.
    @Published private var nativePushRegistrationFailed = false
    /// The parcel or the order last archived, whose Undo the list offers: one at a time.
    @Published var undoParcel: Parcel? { didSet { if undoParcel != nil { undoOrder = nil } } }
    @Published var undoOrder: ParcelOrder? { didSet { if undoOrder != nil { undoParcel = nil } } }
    /// News for the list to say once, and then set back to nil: the account had no room for some of this iPhone's parcels.
    @Published var leftOnDevice: LeftOnDevice?

    let configuration: AppConfiguration
    // Background delivery cleanup can outlive the screen that supplied the session.
    private let session: SessionStore
    private let localizer: Localizer
    private let api: DeliveryAPIClient
    private let demo: DemoRepository
    private let device: DeviceParcels
    /// A guest's orders without a number, kept on this iPhone for this server.
    private let deviceOrders: DeviceOrders
    /// Where Import from shops keeps its connections, lines and a guest's owner on this device.
    let shopImportDefaults: UserDefaults
    private var shopImports: ShopImports { ShopImports(defaults: shopImportDefaults) }
    private let deviceNotifications: DeviceNotificationAccess
    private let demoShares = DemoParcelShares()
    private let shareNotes = ParcelShareNotes()
    private let deliveryWidgetStore: DeliveryWidgetSharedStore?
    private let cache = ParcelCache()
    private let transport: URLSession
    /// While the server is down: how many quiet retries ran, the next one, and whether `/maintenance.json` was asked.
    private var downRetries = 0
    private var downRetryTask: Task<Void, Never>?
    private var askedEdge = false
    /// When a request first got no answer while the notice was not shown (`noteDown`).
    private var unansweredSince: Date?
    private var pollingTask: Task<Void, Never>?
    private var jobMonitoringTask: Task<Void, Never>?
    private var refreshTask: Task<Void, Never>?
    /// The checks an opening or a refresh by hand brought forward, and the read that follows them (`followChecks`).
    private var followedChecks: [FollowedCheck] = []
    private var checkFollowTask: Task<Void, Never>?
    /// The refreshes by hand waiting for their checks, which the follow tells as they end (`awaitRefresh`).
    private var refreshWaits: [RefreshWait] = []
    private var checkTickTask: Task<Void, Never>?
    private var checks: ParcelChecks
    private let checkClock: ParcelCheckClock
    /// Optimistic changes in flight; a list loaded meanwhile could undo them on screen.
    private var pendingMutations = Set<UUID>()
    private var sendingKeptNoteFiles = false
    /// A reopened account shows its saved list at once. Until the service confirms
    /// it, the widget keeps what it last showed.
    private var holdingDeliverySurfaces = false
    private var showingSavedParcels = false
    private var cacheCurrent = false
    private var publishedWidgetState: DeliveryWidgetState?
    /// Where the widget's cards are drawn, and the cards drawn there or that could not be, by the name of their pictures.
    private let widgetPictures: URL?
    private var widgetPicturesFailed = Set<String>()
    private var widgetPicturesTask: Task<Void, Never>?
    /// Where the carriers' trucks are drawn for the Parcels widget, and those drawn since the app opened.
    private let widgetTrucks: URL?
    private var widgetTrucksDrawn = Set<CarrierID>()
    private var pendingJobIDs = Set<UUID>()
    private var isActive = true
    /// Whether the app is on screen, even when it is not in front, as while iOS asks something over it.
    private var onScreen = true
    /// Set once the app left this store's server (`leaveServer`): nothing starts on it again.
    private var retired = false
    private var identityObservation: AnyCancellable?
    private var timeZoneObservation: AnyCancellable?
    private var deviceTokenFailureObservation: AnyCancellable?
    private var linkNotificationObservation: AnyCancellable?
    /// When a notification last had each link's parcel read (`readNotifiedLink`).
    private var notifiedReads: [String: Date] = [:]
    private var cacheOwnerID: UUID?
    /// The last list the server gave, with the ETag that names it: asked with it, an unchanged list comes back without
    /// its parcels, and is this one. In memory only, and never for another sign-in.
    private struct ListAnswer {
        let generation: UUID
        let tag: String
        let read: PackageListResponse
    }
    private var lastList: ListAnswer?
    /// The read of the list as the app opens (`openList`), while it is on its way, and an account's once it is in too.
    private struct OpeningRead {
        let id: UUID
        let generation: UUID
        let revision: Int
        let began: ContinuousClock.Instant
        var task: Task<Void, Never>?
        var isIn = false
    }
    private var openingRead: OpeningRead?
    /// The list was read as the app opened or came back, or could not be: what can wait for it has the line now.
    var listOpened: () -> Void = {}
    /// Whether the claim of the parcels kept on this iPhone had no answer (`claimDeviceParcels`): it goes again once the
    /// list has been read (`bringTheRest`).
    private var claimCutShort = false
    /// Counts what `start` began: a launch calls it twice, the first one cancelled at once.
    private var starts = 0
    private var mutationRevision = 0
    private var loadSequence = 0
    /// The `seen_at` the account's parcels were last marked with on this device, until a read of the list brings one
    /// as late: opening a parcel lets a read in flight land, with the later of the two.
    private var seenHere: [UUID: String] = [:]
    private var nativePushGeneration = 0
    /// The removal, without an account, of a token an account left on the service (`takeLeftTokenOff`), while under way.
    private var leftTokenRemoval: Task<Bool, Never>?
    /// The device waits to register with Apple until such a token is off the service (`registerWithApple`).
    private var registrationWaits = false
    /// Counts saved preferences: the answer to a read that began before a save is older than it.
    private var notificationPreferenceSaves = 0
    /// Each display choice's saves: the last on its way, how many choices were made, so the answer to an earlier one
    /// does not undo a later one, and how many saves are on their way, while an answer does not say whether the latest
    /// choice was taken.
    private struct DisplayChoiceSaves {
        var write: Task<Void, Never>?
        var choices = 0
        var saving = 0
    }
    private var displayChoiceSaves: [DisplayChoice: DisplayChoiceSaves] = [:]
    var markNewUpdatesSaving: Int { displayChoiceSaves[.markNewUpdates]?.saving ?? 0 }
    var showPeekAiSaving: Int { displayChoiceSaves[.showPeekAi]?.saving ?? 0 }
    /// The clock, units and time zone sent with the account's preferences and not yet kept, so a server that does not
    /// keep them is not asked again and again.
    private var unitsSent: String?
    private var unitsObservation: AnyCancellable?
    private let installationID: UUID
    private let notificationOptOutKey = NotificationDeviceKeys.optOut
    private let nativePushRegisteredKey = "sdt.notificationsNativePushRegistered.v1"
    private let notificationOwnerKey = NotificationDeviceKeys.owner
    /// Kept per server (`AppConfiguration.storageSuffix`): a token left on one server is taken off that one.
    private let nativePushRevocationKey: String
    private let forwardedTokenKey = NotificationDeviceKeys.forwarded
    private let demoNotificationsKey = NotificationDeviceKeys.demo
    /// Each server knows this device by its own id (`AppConfiguration.storageSuffix`).
    static let installationIDKey = "sdt.installationID.v1"

    /// `checks` and `checkClock`: what counts the checks an opening or a refresh brought forward and times them, which a
    /// test gives.
    init(configuration: AppConfiguration = .current, session: SessionStore, localizer: Localizer, transport: URLSession = .shared,
         device: DeviceParcels? = nil, deviceOrders: DeviceOrders? = nil, deviceNotifications: DeviceNotificationAccess = .system,
         checks: ParcelChecks? = nil, checkClock: ParcelCheckClock = ParcelCheckClock(),
         shopImportDefaults: UserDefaults = .standard) {
        self.configuration = configuration
        self.shopImportDefaults = shopImportDefaults
        self.checks = checks ?? ParcelChecks { DeliveryAnalytics.shared.action($0, reason: $1?.rawValue) }
        self.checkClock = checkClock
        self.deviceNotifications = deviceNotifications
        self.session = session
        self.localizer = localizer
        self.transport = transport
        installationID = Self.installationIdentifier(key: Self.installationIDKey + configuration.storageSuffix)
        nativePushRevocationKey = NotificationDeviceKeys.revocation + configuration.storageSuffix
        NotificationDevicePolicy.repairAccountChangeOptOut(.standard)
        deliveryWidgetStore = DeliveryWidgetSharedStore(
            appGroupIdentifier: configuration.appGroupIdentifier,
            fallbackToStandard: true
        )
        widgetPictures = DeliveryWidgetPicture.folder(appGroupIdentifier: configuration.appGroupIdentifier)
        widgetTrucks = DeliveryWidgetTruck.folder(appGroupIdentifier: configuration.appGroupIdentifier)
        api = DeliveryAPIClient(configuration: configuration, session: session, transport: transport)
        demo = DemoRepository()
        self.device = device ?? DeviceParcels(client: configuration.mode == .api ? .api(configuration: configuration, transport: transport) : nil,
                                              storage: DeviceParcelFiles(suffix: configuration.storageSuffix))
        self.deviceOrders = deviceOrders ?? DeviceOrders(suffix: configuration.storageSuffix)
        deliveryWidgetStore?.setShowsPeekAi(showPeekAi)
        cacheOwnerID = session.user?.id
        listReadAt = session.isGuest ? self.device.lastCheckedAt : nil
        notificationInvitationDismissed = NotificationInvitationPreference.isDismissed(for: session.user?.id)
        identityObservation = session.identityChanges.sink { [weak self] in self?.resetForSessionChange() }
        timeZoneObservation = NotificationCenter.default.publisher(for: .NSSystemTimeZoneDidChange)
            .receive(on: DispatchQueue.main)
            .sink { [weak self] _ in MainActor.assumeIsolated { self?.timeZoneChanged() } }
        deviceTokenFailureObservation = NotificationCenter.default.publisher(for: .didFailToReceiveAPNSToken)
            .receive(on: DispatchQueue.main)
            .sink { [weak self] _ in MainActor.assumeIsolated { self?.nativePushRegistrationFailed = true } }
        linkNotificationObservation = NotificationCenter.default.publisher(for: .didReceiveLinkNotification)
            .compactMap { $0.object as? String }
            .receive(on: DispatchQueue.main)
            .sink { [weak self] linkID in
                MainActor.assumeIsolated {
                    guard let self else { return }
                    Task { await self.readNotifiedLink(linkID) }
                }
            }
        unitsObservation = localizer.$use24HourTime.map { _ in () }.merge(with: localizer.$distanceUnit.map { _ in () })
            .dropFirst(2)
            .receive(on: DispatchQueue.main)
            .sink { [weak self] in MainActor.assumeIsolated { self?.saveUnitsAndTimeZone() } }
        self.device.heard = { [weak self] notice in
            guard let self, self.isGuest else { return }
            self.heard(notice)
        }
    }

    /// The notice an answer carries, or none, which takes the one shown away.
    private func heard(_ notice: AppNotice?) {
        heardNotice = notice
        let shown = notice.flatMap { AppNotices.hidden(in: appNoticeDefaults).contains($0.id) ? nil : $0 }
        if appNotice != shown { appNotice = shown }
    }

    /// The × on the notice: it stays hidden on this device, and another notice shows.
    func hideAppNotice(_ id: UUID) {
        AppNotices.hide(id, in: appNoticeDefaults)
        heard(heardNotice)
    }

    /// The widgets' days are worded for the midnights of the time zone the app published them in: in a new zone, the
    /// app words them again and reloads the widgets, which also place their entries at the new midnights.
    private func timeZoneChanged() {
        publishedWidgetState = nil
        guard !holdingDeliverySurfaces else { return }
        publishDeliveryWidget()
    }

    private func resetForSessionChange() {
        let reopening = session.reopeningSavedAccount
        pollingTask?.cancel()
        pollingTask = nil
        jobMonitoringTask?.cancel()
        jobMonitoringTask = nil
        refreshTask?.cancel()
        refreshTask = nil
        checkFollowTask?.cancel()
        checkFollowTask = nil
        checkTickTask?.cancel()
        checkTickTask = nil
        followedChecks.removeAll()
        // A refresh waiting for its checks stops: its account is gone.
        for wait in refreshWaits { wait.finish() }
        refreshWaits.removeAll()
        notifiedReads.removeAll()
        checks.forget()
        parcelChecks = [:]
        noteUp()
        heard(nil)
        pendingMutations.removeAll()
        pendingJobIDs.removeAll()
        seenHere.removeAll()
        for choice in DisplayChoice.allCases { displayChoiceSaves[choice]?.saving = 0 }
        unitsSent = nil
        nativePushGeneration += 1
        // Nobody was signed in: the device's parcels left to read go to the account instead (`claimDeviceParcels`).
        if cacheOwnerID == nil { openingRead?.task?.cancel() }
        if let cacheOwnerID {
            cache.delete(userID: cacheOwnerID)
            // The words its links carried leave the device with the account.
            shareNotes.forgetAll()
            // So does what it answered about its parcels.
            ParcelFeedbackMemory().forgetAll()
            // The next sign-in hears again about the parcels its account had no room for.
            LeftOnDeviceMemory.forget(cacheOwnerID)
            AccountTimeZone.forget(cacheOwnerID)
            keepTokenLeftOnTheService()
            releaseDeviceNotifications(from: cacheOwnerID)
        }
        cacheOwnerID = session.user?.id
        notificationInvitationDismissed = NotificationInvitationPreference.isDismissed(for: session.user?.id)
        mutationRevision += 1
        loadSequence += 1
        lastList = nil
        openingRead = nil
        holdingDeliverySurfaces = reopening
        cacheCurrent = false
        let saved = reopening ? session.user.flatMap { cache.load(userID: $0.id) } : nil
        showingSavedParcels = saved != nil
        // Open on content: the saved list, or the demo box, instead of an empty frame.
        parcels = saved ?? (session.isDemo ? demo.list() : session.isGuest ? deviceList() : [])
        shopWaits = .opening(demo: session.isDemo)
        orders = ordersOnDevice ? deviceOrders.load() : []
        ordersRead = false
        ordersMissed = false
        listReadAt = saved != nil ? session.user.flatMap { cache.readAt(userID: $0.id) } : session.isGuest ? device.lastCheckedAt : nil
        // On screen without a check, its parcels show one the first read brings a moment later.
        if let saved { observeChecks(saved) }
        undoParcel = nil
        undoOrder = nil
        leftOnDevice = nil
        loading = session.isAuthenticated && parcels.isEmpty
        refreshing = false
        errorMessage = nil
        authenticationRequired = false
        usingCachedData = false
        notificationPreferences = nil
        notificationError = nil
        notificationEnableInProgress = false
        notificationsEnabledOnDevice = false
        nativePushRegistrationFailed = false
        notificationStateLoaded = false
        notificationStatus = .notDetermined
        if !reopening { clearDeliverySurfaces() }
    }

    var isDemo: Bool { session.isDemo }
    /// Nobody is signed in: the parcels are the ones this iPhone follows itself.
    var isGuest: Bool { session.isGuest }
    /// Whether tracking without an account works at all: a build without a server only has its demo.
    var tracksWithoutAccount: Bool { configuration.mode == .api }

    /// The postcodes given before, for the add sheet to suggest: the parcels' own, then the
    /// ones this iPhone remembers from lookups without an account.
    var givenPostcodes: [GivenPostcode] {
        GivenPostcode.candidates(parcels: parcels, remembered: device.postcodes.entries)
    }

    /// The delivery postcode saved in Settings, which a carrier's postcode field tries before any given before
    /// (`CarrierCatalog.settingsPostcode`): the account's, or without one the one this iPhone keeps
    /// (`PostcodeMemory.delivery`). The demo has none.
    var settingsPostcode: DeliveryPostcode? {
        if isGuest { return tracksWithoutAccount ? device.postcodes.delivery : nil }
        return offersAccountPages ? notificationPreferences?.deliveryPostcode : nil
    }

    /// Settings shows the account's delivery postcode once the account's preferences are read, and the one this
    /// iPhone keeps without an account.
    var offersSettingsPostcode: Bool {
        isGuest ? tracksWithoutAccount : offersAccountPages && notificationPreferences != nil
    }

    /// Saves the account's delivery postcode, or clears it (nil): the server's answer becomes the preferences the
    /// rest of the app reads. Without an account, this iPhone keeps it, and its links learn it with their next request.
    func saveDeliveryPostcode(_ value: DeliveryPostcode?) async throws {
        if isGuest {
            guard tracksWithoutAccount else { return }
            objectWillChange.send()
            device.postcodes.keepDelivery(value)
            return
        }
        guard offersAccountPages else { return }
        let generation = session.generation
        let saved = try await api.saveDeliveryPostcode(value)
        // An answer for the account before this one says nothing about this one.
        guard generation == session.generation else { return }
        settleNotificationPreferences(saved)
    }

    /// This iPhone stops suggesting the postcode, for every carrier.
    func forgetPostcode(_ postcode: String) {
        objectWillChange.send()
        device.postcodes.forget(postcode)
    }

    /// Which carrier knows the number. `typed`: the number as read from the field, dashes and spaces kept.
    /// `lookupCountry`: a country picked for this number, in place of the device's.
    func detectCarrier(trackingNumber: String, typed: String? = nil, lookupCountry: String? = nil) async throws -> CarrierDetectionResponse {
        let typedNumber = CarrierDetectionRequest.typedNumber(typed, for: trackingNumber)
        if isGuest { return try await device.detect(trackingNumber: trackingNumber, typedNumber: typedNumber, lookupCountry: lookupCountry) }
        return try await api.detectCarrier(trackingNumber: trackingNumber, typedNumber: typedNumber, lookupCountry: lookupCountry)
    }
    var activeCount: Int { parcels.filter(\.isActive).count }
    var isSynchronizing: Bool {
        parcels.contains { $0.syncStatus == .pending || $0.syncStatus == .syncing }
    }

    /// Switches the list's mark on parcels with new updates. What was seen is kept either way.
    func setMarkNewUpdates(_ enabled: Bool) { set(.markNewUpdates, enabled) }

    /// Shows or hides Peek AI's estimates on cards, pages and the widgets.
    func setShowPeekAi(_ enabled: Bool) { set(.showPeekAi, enabled) }

    func value(of choice: DisplayChoice) -> Bool {
        switch choice {
        case .markNewUpdates: markNewUpdates
        case .showPeekAi: showPeekAi
        }
    }

    /// An account's choice is saved with its preferences. A choice the account has not taken, made without one or while
    /// the server could not take it, stands on this device until it is saved, and goes to the account when its
    /// preferences are next read: one made without an account goes to the account signed in to, and one an account made
    /// waits for that account, so another signed in meanwhile neither takes it nor loses it.
    private func set(_ choice: DisplayChoice, _ enabled: Bool) {
        guard value(of: choice) != enabled else { return }
        keep(choice, enabled)
        guard !isDemo else { return }
        setUnsaved(choice, UnsavedChoice(owner: session.user?.id, enabled: enabled))
        save(choice, enabled)
    }

    /// A choice made on this device (`enabled`) that the account `owner` has not taken, or made with no account (`owner` nil).
    struct UnsavedChoice: Equatable {
        let owner: UUID?
        let enabled: Bool
    }

    func unsaved(_ choice: DisplayChoice) -> UnsavedChoice? {
        let defaults = UserDefaults.standard
        if let stored = defaults.string(forKey: choice.unsavedKey) {
            let parts = stored.split(separator: " ").map(String.init)
            guard parts.count == 2 else { return nil }
            let owner = UUID(uuidString: parts[0])
            guard owner != nil || parts[0] == "device" else { return nil }
            return UnsavedChoice(owner: owner, enabled: parts[1] != "off")
        }
        // Left by an earlier version, which didn't say whose: the next account's, as it was then.
        return defaults.bool(forKey: choice.legacyUnsavedKey) ? UnsavedChoice(owner: nil, enabled: value(of: choice)) : nil
    }

    private func setUnsaved(_ choice: DisplayChoice, _ unsaved: UnsavedChoice?) {
        UserDefaults.standard.removeObject(forKey: choice.legacyUnsavedKey)
        guard let unsaved else { return UserDefaults.standard.removeObject(forKey: choice.unsavedKey) }
        UserDefaults.standard.set("\(unsaved.owner?.uuidString ?? "device") \(unsaved.enabled ? "on" : "off")", forKey: choice.unsavedKey)
    }

    /// Saves the choice with the account's preferences, the rest as stored. Taken, the choice follows the account again.
    private func save(_ choice: DisplayChoice, _ enabled: Bool) {
        guard session.isAuthenticated, !isDemo, !isGuest else { return }
        // A read of the preferences that lands before the answer leaves the choice standing (follow), and the answer's
        // count turns away one that lands after it. Counting here too would turn away the launch's read when this save
        // fails.
        var saves = displayChoiceSaves[choice] ?? DisplayChoiceSaves()
        saves.choices += 1
        saves.saving += 1
        let made = saves.choices
        let generation = session.generation
        let previous = saves.write
        saves.write = Task {
            defer { if generation == session.generation { displayChoiceSaves[choice]?.saving -= 1 } }
            await previous?.value
            guard generation == session.generation else { return }
            let answer = switch choice {
            case .markNewUpdates: try? await api.saveDisplayPreferences(markNewUpdates: enabled)
            case .showPeekAi: try? await api.saveDisplayPreferences(showPeekAi: enabled)
            }
            guard var saved = answer, generation == session.generation else { return }
            if made == displayChoiceSaves[choice]?.choices { setUnsaved(choice, nil) }
            // Switched again meanwhile: that choice stands, and its own save is on its way.
            else { saved[keyPath: choice.field] = value(of: choice) }
            notificationPreferenceSaves += 1
            notificationPreferences = saved
        }
        displayChoiceSaves[choice] = saves
    }

    /// The account's choice, as read or saved, unless one made on this device for this account, or without one, has not
    /// been saved: that one stands and goes to the account, or, the account holding it already, follows the account
    /// again. One another account made here waits for that account.
    private func follow(_ choice: DisplayChoice, _ stored: Bool) {
        guard let unsaved = unsaved(choice), unsaved.owner == nil || unsaved.owner == session.user?.id else {
            return keep(choice, stored)
        }
        guard (displayChoiceSaves[choice]?.saving ?? 0) == 0 else { return }
        keep(choice, unsaved.enabled)
        if stored == unsaved.enabled { setUnsaved(choice, nil) } else { save(choice, unsaved.enabled) }
    }

    private func keep(_ choice: DisplayChoice, _ enabled: Bool) {
        if value(of: choice) != enabled {
            switch choice {
            case .markNewUpdates: markNewUpdates = enabled
            case .showPeekAi: showPeekAi = enabled
            }
            // The Parcels widget shows the list's mark and Peek AI, and its sample in the gallery Peek AI.
            if choice == .showPeekAi { deliveryWidgetStore?.setShowsPeekAi(enabled) }
            publishDeliveryWidget()
        }
        UserDefaults.standard.set(enabled != choice.startsOn, forKey: choice.key)
    }

    /// The delivery email writes a time and a distance as the app last opened does: the account learns this device's
    /// clock and units whenever its preferences, as read or saved, have others. Its time zone, which the notifications
    /// and the reminders keep to as well, goes along, or alone, only once it isn't the one this device last told the
    /// account (`AccountTimeZone`); no other save sends it. The rest goes as stored, and the email choice is left out,
    /// so the server keeps it.
    private func saveUnitsAndTimeZone() {
        guard session.isAuthenticated, !isDemo, !isGuest, let account = session.user?.id, let stored = notificationPreferences else { return }
        let clock: NotificationPreferencesClock = localizer.use24HourTime ? .twentyFour : .twelve
        let distance: NotificationPreferencesDistance = localizer.distanceUnit == .miles ? .mi : .km
        let zone = TimeZone.current.identifier
        let zoneIsNews = AccountTimeZone.isNews(zone, for: account)
        let sent = "\(clock.rawValue) \(distance.rawValue) \(zone)"
        guard stored.clock != clock || stored.distance != distance || zoneIsNews, unitsSent != sent else { return }
        unitsSent = sent
        let saves = notificationPreferenceSaves
        let generation = session.generation
        Task {
            do {
                let saved = try await api.saveDisplayPreferences(clock: stored.clock == clock ? nil : clock,
                                                                 distance: stored.distance == distance ? nil : distance,
                                                                 timezone: zoneIsNews ? zone : nil)
                guard generation == session.generation else { return }
                if zoneIsNews { AccountTimeZone.told(zone, to: account) }
                // Kept: should another device change them, the next difference read here is sent again.
                if unitsSent == sent, saved.clock == clock, saved.distance == distance { unitsSent = nil }
                // A switch saved meanwhile stays as its own answer has it: this one may be older.
                guard saves == notificationPreferenceSaves else { return }
                notificationPreferenceSaves += 1
                notificationPreferences = saved
            } catch {
                if generation == session.generation, unitsSent == sent { unitsSent = nil }
            }
        }
    }

    /// The parcel's page is in front of the reader: what it tells now is seen, as of the news the page shows, so a scan
    /// stored meanwhile stays new. Its mark leaves the list at once, and the account's other devices at their next
    /// read. A read of the list in flight lands all the same, so the page shows the scans it brings, seen as late as
    /// this device marked the parcel. A parcel with no news is left alone, and a mark the server could not take comes
    /// back with the next read of the list.
    func markSeen(_ id: UUID, newsAt: String?) async {
        guard let news = newsAt, let parcel = parcels.first(where: { $0.id == id }), parcel.hasNewUpdate else { return }
        if isGuest {
            if let seen = try? device.markSeen(id: id, newsAt: news) { upsert(seen) }
            return
        }
        if isDemo {
            if let seen = try? demo.markSeen(id: id, newsAt: news) { upsert(seen) }
            return
        }
        let generation = session.generation
        // Seen as of its news, whatever this device's clock says, and so the server stores it.
        seeHere(id, news)
        do {
            let seenAt = try await api.markSeen(id: id, newsAt: news)
            if generation == session.generation { seeHere(id, seenAt) }
        } catch {
            if generation == session.generation, seenHere[id] == news { seenHere[id] = nil }
        }
    }

    /// The account's parcel is seen at `seenAt` on this device. Unlike the list's other changes this one lets a read
    /// of the list in flight land, which then keeps it (`seenAsHere`): its newer scans show on the open page.
    private func seeHere(_ id: UUID, _ seenAt: String) {
        guard let index = parcels.firstIndex(where: { $0.id == id }), let mark = DateParser.date(seenAt),
              parcels[index].seenAt.flatMap(DateParser.date).map({ $0 <= mark }) ?? true else { return }
        seenHere[id] = seenAt
        parcels[index].seenAt = seenAt
        persistCache()
    }

    /// The account's list as read, each parcel seen as late as this device marked it; a mark the read has caught up
    /// with, or whose parcel the list no longer holds, goes.
    private func seenAsHere(_ read: [Parcel]) -> [Parcel] {
        guard !seenHere.isEmpty else { return read }
        let ids = Set(read.map(\.id))
        seenHere = seenHere.filter { ids.contains($0.key) }
        return read.map { parcel in
            guard let mark = seenHere[parcel.id] else { return parcel }
            if let markedAt = DateParser.date(mark),
               parcel.seenAt.flatMap(DateParser.date).map({ $0 < markedAt }) ?? true {
                var seen = parcel
                seen.seenAt = mark
                return seen
            }
            seenHere[parcel.id] = nil
            return parcel
        }
    }

    /// The list as read, a parcel that is as it was being the one the app has (`Parcel` holds its fields by reference),
    /// and the scans of one that changed around them being the array the app has: the cards and what is worked out from
    /// the scans then know them at once for the same, without comparing every scan.
    static func keeping(_ held: [Parcel], in read: [Parcel]) -> [Parcel] {
        let known = Dictionary(held.map { ($0.id, $0) }) { first, _ in first }
        return read.map { parcel in
            guard let held = known[parcel.id] else { return parcel }
            if held == parcel { return held }
            guard held.trackingEvents == parcel.trackingEvents else { return parcel }
            var parcel = parcel
            parcel.trackingEvents = held.trackingEvents
            return parcel
        }
    }

    func refreshDeliverySurfaces() {
        publishDeliveryWidget()
    }

    func clearDeliverySurfaces() {
        deliveryWidgetStore?.setLanguageCode(localizer.language.rawValue)
        deliveryWidgetStore?.clearSnapshot()
        publishedWidgetState = nil
        if let widgetPictures { DeliveryWidgetPictures.sweep(keeping: [], in: widgetPictures) }
        if let widgetTrucks { DeliveryWidgetPictures.drawTrucks([], drawn: &widgetTrucksDrawn, localizer: localizer, in: widgetTrucks) }
        for kind in DeliveryWidgetSharedStore.kinds { WidgetCenter.shared.reloadTimelines(ofKind: kind) }
    }

    func start() async {
        guard !retired else { return }
        pollingTask?.cancel()
        jobMonitoringTask?.cancel()
        jobMonitoringTask = nil
        pendingJobIDs.removeAll()
        let generation = session.generation
        if errorMessage != nil { errorMessage = nil }
        if authenticationRequired { authenticationRequired = false }
        if usingCachedData { usingCachedData = false }
        guard session.isAuthenticated else {
            if loading { loading = false }
            guard isGuest else {
                if !parcels.isEmpty { parcels = [] }
                return
            }
            await loadOrders()
            await openList(showSpinner: false)
            guard (try? session.checkGeneration(generation)) != nil else { return }
            beginDevicePolling()
            // With permission given already, iOS hands the token over again and the parcels are signed up on it.
            await refreshNotificationState()
            return
        }
        if !isDemo {
            // What a guest connected in Import from shops carries on in the account, before its orders and parcels move.
            if let account = session.user?.id, let left = ShopImportHandover.move(to: account, defaults: shopImportDefaults) {
                for site in left.sites { Task { await forgetShopData(account: left.guest, site: site) } }
            }
            let moving = !device.claims.isEmpty
            await claimDeviceParcels()
            // A list asked for before they had all moved into the account may lack some.
            if moving { openingRead = nil }
            // On a line that gave no answer the orders wait with the parcels, rather than hold the list back as long again.
            if !claimCutShort { await bringDeviceOrdersAlong() }
        }
        guard (try? session.checkGeneration(generation)) != nil else { return }
        if !isDemo {
            starts += 1
            let turn = starts
            Task { if turn == starts { await loadShopWaits() } }
            Task { if turn == starts { await loadOrders() } }
        }
        await openList(showSpinner: true)
        guard (try? session.checkGeneration(generation)) != nil else { return }
        await refreshNotificationState()
        guard (try? session.checkGeneration(generation)) != nil else { return }
        if !isDemo {
            await loadNotificationPreferences()
            guard (try? session.checkGeneration(generation)) != nil else { return }
            beginPolling()
        }
    }

    /// `onScreen`: the app shows, though it may not be in front (`self.onScreen`). Without it, as `active`.
    func setActive(_ active: Bool, onScreen: Bool? = nil) {
        let returning = active && !isActive
        isActive = active
        // A request on its way as the app leaves the front may never be answered: the return asks again.
        if !active { openingRead = nil }
        let shown = onScreen ?? active
        let back = shown && !self.onScreen
        self.onScreen = shown
        // A parcel whose first answer may have come meanwhile is asked about soon again, not at the list's pace.
        if back, isGuest, device.isWaiting { beginDevicePolling() }
        // A request left without an answer as the app went away is asked again on its return, as a new one.
        if returning, serverDown == nil { unansweredSince = nil }
        #if DEBUG
        // `-sdt.debug.demoRefreshOnReturn YES`: the demo moves its parcels on a stage a moment after the app comes back,
        // as an account's list read at the return does, so that a parcel turning delivered as the app opens can be watched.
        if returning, isDemo, UserDefaults.standard.bool(forKey: "sdt.debug.demoRefreshOnReturn") {
            Task { [weak self] in
                try? await Task.sleep(for: .milliseconds(500))
                _ = try? await self?.refreshAll()
            }
        }
        #endif
        if active && session.isAuthenticated {
            Task {
                await refreshNotificationState()
                await openList(showSpinner: false)
            }
            // The launch loads the preferences itself. A return reads them again: the email
            // can be switched off outside the app, from a link in an email.
            // It reads the waits for shops to ship and the orders again too.
            if returning && !isDemo {
                Task { await refreshNotificationPreferences() }; Task { await loadShopWaits() }; Task { await loadOrders() }
            }
        } else if active && isGuest {
            Task {
                // Notifications allowed in iOS Settings meanwhile sign the parcels up as the token comes back.
                await refreshNotificationState()
                await openList(showSpinner: false)
            }
        }
    }

    /// `hidden`: read with no window on screen, as the menu bar reads it; the service then doesn't count it as a look
    /// at the parcels, which would check them sooner.
    func load(showSpinner: Bool = false, hidden: Bool = false) async {
        guard !retired else { return }
        if isGuest { await loadDeviceParcels(hidden: hidden); return }
        await loadAccountParcels(showSpinner: showSpinner, hidden: hidden)
        await bringTheRest()
        await tellForgotten()
    }

    /// The parcels kept on this iPhone that a lost line held back as the account's list started join the account, and the
    /// orders after them, as soon as the list is read, rather than at the next launch: until then the reader misses them.
    private func bringTheRest() async {
        guard claimCutShort, session.isAuthenticated, !isDemo,
              errorMessage == nil, serverDown == nil, unansweredSince == nil else { return }
        let generation = session.generation
        let parcelsHere = device.claims.count
        let ordersHere = deviceOrders.load().count
        await claimDeviceParcels()
        if !claimCutShort { await bringDeviceOrdersAlong() }
        guard (try? session.checkGeneration(generation)) != nil else { return }
        if device.claims.count < parcelsHere {
            // The opening read's list lacks them.
            openingRead = nil
            await loadAccountParcels(showSpinner: false)
        }
        if deviceOrders.load().count < ordersHere { await loadOrders() }
    }

    /// The links forgotten on this iPhone before the service could be told reach it as a guest's refresh sends them,
    /// rather than wait for a sign-out with their parcels and pushes.
    private func tellForgotten() async {
        if session.isAuthenticated && !isDemo { await device.tellForgotten() }
    }

    /// Reads the list as the app opens, the account's or the device's own parcels. A launch and the app coming to the front
    /// each ask for it, at about the same moment: the second waits for the first one's read, or takes the account's list
    /// it brought, rather than ask for the same list again. A read that failed is asked again.
    private func openList(showSpinner: Bool) async {
        guard !retired else { return }
        // One begun long before may be a launch's in the background, held with the app: it may never be answered.
        if let reading = openingRead, reading.generation == session.generation, reading.revision == mutationRevision,
           reading.began.duration(to: .now) < .seconds(5) {
            if showSpinner && parcels.isEmpty && !loading && !reading.isIn { loading = true }
            await reading.task?.value
        } else {
            let id = UUID()
            openingRead = OpeningRead(id: id, generation: session.generation, revision: mutationRevision, began: .now)
            let task = Task.atOnce { [self] in
                var isIn = false
                if isGuest { await loadDeviceParcels() } else { isIn = await loadAccountParcels(showSpinner: showSpinner) == .loaded }
                if openingRead?.id == id { if isIn { openingRead?.isIn = true } else { openingRead = nil } }
                if !Task.isCancelled { listOpened() }
            }
            if openingRead?.id == id { openingRead?.task = task }
            await task.value
        }
        await bringTheRest()
        await tellForgotten()
    }

    /// Two notifications about one link this close together have its parcel read once: one shown over the app, then
    /// tapped, say, or one a Mac hears both as it comes and as it shows.
    static let notifiedReadGap: TimeInterval = 10

    /// A notification about a parcel this device follows through its link reached the running app, or was tapped
    /// (`opened`): that parcel is read at once, however fresh its last answer, so the list, its page and the widget say
    /// what the notification said rather than what was read up to 5 minutes before it. A plain read, as the list's own:
    /// no check is asked for, and it counts as a look only with the app in front or the notification opened.
    func readNotifiedLink(_ linkID: String, opened: Bool = false) async {
        guard isGuest, !retired, let id = device.parcelID(linkID: linkID) else { return }
        let now = Date()
        if let last = notifiedReads[linkID], now >= last, now.timeIntervalSince(last) < Self.notifiedReadGap { return }
        notifiedReads[linkID] = now
        await loadDeviceParcels(hidden: !opened && !isActive, only: id)
    }

    /// Reads the account's waits for shops to ship; a failed read keeps those shown. One gone without the reader
    /// removing it became parcels: the list is read again, unless `readingParcels` is off as the caller reads it next.
    func loadShopWaits(readingParcels: Bool = true) async {
        guard session.user != nil, !isDemo else { return }
        let generation = session.generation
        shopWaits.asking()
        guard let read = try? await api.shopWaits(), generation == session.generation else { return }
        if shopWaits.read(read), readingParcels { await load() }
    }

    /// Takes the wait off the list at once, then tells the service. When it can't be told, the wait comes back and the
    /// waits are read again. The demo's goes until the demo starts again.
    func removeShopWait(_ id: UUID) async {
        guard shopWaits.remove(id), session.user != nil, !isDemo else { return }
        let generation = session.generation
        do {
            try await api.removeShopWait(id: id)
        } catch {
            guard generation == session.generation else { return }
            shopWaits.restore(id)
            await loadShopWaits()
        }
    }

    // MARK: - Orders without a tracking number

    /// Whether Add keeps an order with only a name, its number to come: an account's, and a guest's on this iPhone while
    /// it has room for one beside its parcels; never the demo.
    var keepsOrders: Bool {
        keepsAccountOrders || (ordersOnDevice && device.count + orders.count < DeviceOrders.room)
    }

    private var keepsAccountOrders: Bool { session.user != nil && !isDemo }

    /// A guest's orders are this iPhone's own (`DeviceOrders`), counted as an account's are, in guest mode.
    private var ordersOnDevice: Bool { isGuest && tracksWithoutAccount }

    /// Reads the account's orders; a failed read keeps those shown, for the next read to try again. A guest's are read
    /// from this iPhone.
    func loadOrders() async {
        if ordersOnDevice {
            let kept = deviceOrders.load()
            if orders != kept { orders = kept }
            return
        }
        guard keepsAccountOrders else { return }
        let generation = session.generation
        let changes = orderChanges
        orderReads += 1
        let turn = orderReads
        let answer = try? await api.orders()
        guard generation == session.generation, turn == orderReads else { return }
        ordersMissed = answer == nil || changes != orderChanges
        guard let read = answer, changes == orderChanges else { return }
        ordersRead = true
        if orders != read { orders = read }
    }

    /// Whether `parcels` are all there are, archived ones too, so that one missing was deleted: an account's once read
    /// from the service since it opened, not those this iPhone saved; a guest's while each link it keeps has its parcel.
    var listIsWhole: Bool {
        if isDemo { return true }
        if isGuest { return device.unlisted == 0 }
        return session.isAuthenticated && listReadAt != nil && !showingSavedParcels && !usingCachedData
    }

    /// All the orders, so that one missing was deleted or got its number; nil until they were read.
    var wholeOrders: [ParcelOrder]? { ordersOnDevice || (keepsAccountOrders && ordersRead) ? orders : nil }

    /// Keeps an order named as Add's name field holds it, and answers it: it shows on the list at once, after the
    /// others. A guest's stays on this iPhone, named as the web's front door names one; a name that is a link, or no room
    /// left, keeps nothing.
    /// `details`: what a shop's import knows of it (its shop, day and stage), which an order keeps, a guest's as an
    /// account's.
    @discardableResult
    func keepOrder(label: String, details: ShopOrderDetails? = nil) async throws -> ParcelOrder {
        if ordersOnDevice {
            guard keepsOrders, let name = DeviceOrders.name(label) else {
                DeliveryAnalytics.shared.action("order-add", .error)
                throw DeliveryAPIError.invalidResponse
            }
            let order = ParcelOrder(id: UUID(), label: name, createdAt: Date().ISO8601Format(), details: details)
            orders.append(order)
            deviceOrders.save(orders)
            DeliveryAnalytics.shared.action("order-add", .success)
            return order
        }
        guard keepsAccountOrders else { throw DeliveryAPIError.authenticationExpired }
        let generation = session.generation
        let kept = try await api.keepOrder(label: label.trimmingCharacters(in: .whitespacesAndNewlines), details: details)
        try session.checkGeneration(generation)
        orderChanges += 1
        orders.removeAll { $0.id == kept.id }
        orders.append(kept)
        return kept
    }

    /// Renames an order and sets its note; a refusal is thrown for its card to say.
    func changeOrder(_ id: UUID, label: String, note: String?) async throws {
        if ordersOnDevice {
            guard let index = orders.firstIndex(where: { $0.id == id }), let name = DeviceOrders.name(label) else {
                DeliveryAnalytics.shared.action("order-edit", .error)
                throw DeliveryAPIError.invalidResponse
            }
            orders[index].label = name
            orders[index].note = DeviceOrders.note(note)
            deviceOrders.save(orders)
            DeliveryAnalytics.shared.action("order-edit", .success)
            return
        }
        guard keepsAccountOrders else { throw DeliveryAPIError.authenticationExpired }
        let generation = session.generation
        let changed = try await api.changeOrder(id: id, label: label, note: note)
        try session.checkGeneration(generation)
        orderChanges += 1
        if let index = orders.firstIndex(where: { $0.id == id }) { orders[index] = changed }
    }

    /// Archives an order, as a parcel is archived: it leaves the list for the archive at once, and returns only if the
    /// service refuses, which is thrown. The list then offers its Undo. A guest's is archived on this iPhone.
    func archiveOrder(_ id: UUID) async throws {
        guard let index = orders.firstIndex(where: { $0.id == id }), !orders[index].isArchived else { return }
        let order = orders[index]
        var archived = order
        archived.archivedAt = DateParser.isoString(Date())
        if ordersOnDevice {
            orders[index] = archived
            deviceOrders.save(orders)
            DeliveryAnalytics.shared.action("order-archive", .success)
            undoOrder = order
            return
        }
        guard keepsAccountOrders else { throw DeliveryAPIError.authenticationExpired }
        let generation = session.generation
        orderChanges += 1
        orders[index] = archived
        do {
            let answered = try await api.archiveOrder(id: id)
            try session.checkGeneration(generation)
            // A read that began meanwhile may not know it yet.
            orderChanges += 1
            if let index = orders.firstIndex(where: { $0.id == id }) { orders[index] = answered }
        } catch {
            guard generation == session.generation else { throw error }
            if let index = orders.firstIndex(where: { $0.id == id }), orders[index] == archived { orders[index] = order }
            throw error
        }
        undoOrder = order
    }

    /// Brings an archived order back to the list: the archive's Restore, and the Undo of its toast. A refusal
    /// is thrown with the service's words.
    func restoreOrder(_ id: UUID) async throws {
        guard let index = orders.firstIndex(where: { $0.id == id }) else { return }
        if orders[index].isArchived {
            if ordersOnDevice {
                orders[index].archivedAt = nil
                deviceOrders.save(orders)
                DeliveryAnalytics.shared.action("order-restore", .success)
            } else {
                guard keepsAccountOrders else { throw DeliveryAPIError.authenticationExpired }
                let generation = session.generation
                let restored = try await api.restoreOrder(id: id)
                try session.checkGeneration(generation)
                orderChanges += 1
                if let index = orders.firstIndex(where: { $0.id == id }) { orders[index] = restored }
            }
        }
        if undoOrder?.id == id { undoOrder = nil }
    }

    /// Deletes an order for good: it goes at once, then the service is told. When it can't be told, the orders are read
    /// again and it answers false. A guest's is gone from this iPhone at once.
    @discardableResult
    func removeOrder(_ id: UUID) async -> Bool {
        guard orders.contains(where: { $0.id == id }) else { return true }
        if undoOrder?.id == id { undoOrder = nil }
        if ordersOnDevice {
            orders.removeAll { $0.id == id }
            deviceOrders.save(orders)
            DeliveryAnalytics.shared.action("order-remove", .success)
            return true
        }
        guard keepsAccountOrders else { return false }
        let generation = session.generation
        orderChanges += 1
        orders.removeAll { $0.id == id }
        do {
            try await api.removeOrder(id: id)
            guard generation == session.generation else { return true }
            // A read that began meanwhile may hold it still, or have brought it back.
            orderChanges += 1
            orders.removeAll { $0.id == id }
            return true
        } catch {
            guard generation == session.generation else { return false }
            await loadOrders()
            return false
        }
    }

    /// Whether Add reads the shop links pasted or shared into it: for an account, and without one wherever tracking
    /// without an account works, the demo's too, as on the web.
    var readsShopLinks: Bool {
        #if DEBUG
        if isDemo, ShopLinkPreview.variant != nil { return true }
        #endif
        return session.user != nil || tracksWithoutAccount
    }

    /// Whether Peek can wait for a shop to ship: only for an account, which keeps the wait.
    var waitsForShops: Bool {
        #if DEBUG
        if isDemo, ShopLinkPreview.variant != nil { return true }
        #endif
        return session.user != nil && !isDemo
    }

    /// What the shop links Add holds name (`ShopLinks.swift`), asked for the account or, without one, as a visitor.
    /// Whatever goes wrong is a page that doesn't answer.
    func readShopLink(_ links: String) async -> ShopLinkOutcome {
        #if DEBUG
        if isDemo, let variant = ShopLinkPreview.variant { return ShopLinkOutcome(ShopLinkPreview.answer(variant)) }
        #endif
        guard readsShopLinks else { return .failed }
        let generation = session.generation
        do {
            let answer = session.user != nil
                ? try await api.readShopLink(links)
                : try await DeliveryAPIClient.publicShopLink(links, configuration: configuration, transport: transport)
            return generation == session.generation ? ShopLinkOutcome(answer) : .failed
        } catch {
            return .failed
        }
    }

    /// Waits for the parcels of Add's shop links, named as the reader named them: the wait shows on the list at once,
    /// and the waits are read again. A link that gives its order but no parcel yet is kept as that order, which shows on
    /// the list at once in its wait's place, after the others, as an order kept by hand does. Answers the ids of the
    /// waits and orders that stand for the links.
    @discardableResult
    func keepShopWait(_ links: String, label: String) async throws -> [UUID] {
        let label = label.trimmingCharacters(in: .whitespacesAndNewlines)
        #if DEBUG
        if isDemo, let variant = ShopLinkPreview.variant {
            let wait = ShopLinkPreview.wait(variant, label: label)
            shopWaits.kept([wait])
            return [wait.id]
        }
        #endif
        guard session.user != nil, !isDemo else { throw DeliveryAPIError.authenticationExpired }
        let generation = session.generation
        let kept = try await api.keepShopWait(links, label: label)
        try session.checkGeneration(generation)
        shopWaits.kept(kept.waits.filter { $0.orderID == nil })
        if !kept.orders.isEmpty {
            orderChanges += 1
            for order in kept.orders {
                orders.removeAll { $0.id == order.id }
                orders.append(order)
            }
        }
        Task { await loadShopWaits() }
        return Array(Set(kept.waits.map { $0.orderID ?? $0.id } + kept.orders.map(\.id)))
    }

    /// Reads the account's list and says how the read ended, so a refresh compares parcels only with a list it read.
    @discardableResult
    private func loadAccountParcels(showSpinner: Bool, hidden: Bool = false) async -> LoadOutcome {
        guard session.isAuthenticated else { return .skipped }
        let generation = session.generation
        let revision = mutationRevision
        let ownerID = session.user?.id
        loadSequence += 1
        let sequence = loadSequence
        if showSpinner && parcels.isEmpty && !loading { loading = true }
        defer { if generation == session.generation && sequence == loadSequence && loading { loading = false } }
        do {
            let read = try await list(hidden: hidden)
            try session.checkGeneration(generation)
            if let checking = read.checking, !checking.isEmpty {
                let queued = Set(read.packages.filter { $0.checkingQueued == true }.map(\.id))
                followChecks(checking.filter { queued.contains($0.packageID) }.map(\.jobID), for: ParcelChecks.queuedFor, fromStart: true)
                followChecks(checking.filter { !queued.contains($0.packageID) }.map(\.jobID))
            }
            guard revision == mutationRevision, sequence == loadSequence, pendingMutations.isEmpty else { return .skipped }
            holdingDeliverySurfaces = false
            showingSavedParcels = false
            heard(read.notice)
            observeChecks(read.packages)
            let next = Self.keeping(parcels, in: seenAsHere(read.packages))
            let changed = next != parcels
            if changed {
                parcels = next
            } else {
                // An unchanged poll re-renders nothing; the widget still updates if its
                // wording changed, such as "tomorrow" becoming "today".
                publishDeliveryWidget()
            }
            if changed || !cacheCurrent, let ownerID {
                cache.save(next, userID: ownerID)
                cacheCurrent = true
            }
            if let ownerID { cache.markRead(userID: ownerID) }
            listReadAt = Date()
            noteUp()
            if ordersMissed { Task { await loadOrders() } }
            if errorMessage != nil { errorMessage = nil }
            if authenticationRequired { authenticationRequired = false }
            if usingCachedData { usingCachedData = false }
            return .loaded
        } catch {
            guard (try? session.checkGeneration(generation)) != nil,
                  revision == mutationRevision, sequence == loadSequence,
                  !error.isCancellation else { return .skipped }
            // The next ask tries again, rather than take the opening read's list.
            openingRead = nil
            let message = localizer.errorMessage(error)
            if let down = error as? ServerDown {
                noteDown(down)
            } else {
                // The iPhone is offline, or Peek answered: the list never says it is down for maintenance beside that.
                noteUp()
                if errorMessage != message { errorMessage = message }
                var expired = false
                if let apiError = error as? DeliveryAPIError, case .authenticationExpired = apiError { expired = true }
                if authenticationRequired != expired { authenticationRequired = expired }
            }
            if parcels.isEmpty, let ownerID, let cached = cache.load(userID: ownerID) {
                observeChecks(cached)
                parcels = cached
                listReadAt = cache.readAt(userID: ownerID)
                usingCachedData = true
            } else if showingSavedParcels, !usingCachedData {
                usingCachedData = true
            }
            return .failed(message)
        }
    }

    /// `lookupCountry`: a country picked for this number in the Add sheet, in place of the device's. `carrierFrom`: who
    /// named the carrier, for a new add only, kept to count how often Peek does. `asTyped`: an ID no carrier's rule
    /// recognises (`CarrierCatalog.readTrackingInput`) goes as typed, trimmed, its case kept, as the web sends every
    /// number: the server reads its case. `shopSite`: a package Import from shops read on that site of the reader's
    /// account, which the server files as the shop's. `deliveryAddress`: what a carrier's own link is built from, in
    /// place of a link or a postcode (`CarrierAddressForm`). `delivered`: it arrived, as its shop says: the list first
    /// shows it marked delivered (`arrived`).
    @discardableResult
    func add(
        trackingNumber: String,
        label: String,
        carrier: CarrierID,
        trackingURL: String?,
        deliveryAddress: DeliveryAddress? = nil,
        dpdPostcode: String?,
        dpdPostcodeCountry: String? = nil,
        phoneDigits: String? = nil,
        lookupCountry: String? = nil,
        orderID: UUID? = nil,
        carrierFrom: CreatePackageRequestCarrierFrom? = nil,
        asTyped: Bool = false,
        shopSite: String? = nil,
        delivered: Bool = false
    ) async throws -> Parcel {
        let generation = session.generation
        var request = CreatePackageRequest(
            trackingNumber: asTyped
                ? trackingNumber.trimmingCharacters(in: .whitespacesAndNewlines)
                : CarrierCatalog.carrierTrackingNumber(trackingNumber, carrier: carrier),
            label: label.trimmingCharacters(in: .whitespacesAndNewlines),
            carrier: carrier,
            trackingURL: trackingURL?.trimmingCharacters(in: .whitespacesAndNewlines).nonEmpty,
            deliveryAddress: deliveryAddress,
            dpdPostcode: dpdPostcode?.trimmingCharacters(in: .whitespacesAndNewlines).nonEmpty,
            dpdPostcodeCountry: dpdPostcodeCountry,
            phoneDigits: phoneDigits?.trimmingCharacters(in: .whitespacesAndNewlines).nonEmpty,
            lookupCountryHint: lookupCountry ?? ParcelLookupCountry.hint(),
            // A package read from the reader's shop account: the server takes the shop's own numbers from it.
            addedBy: shopSite != nil ? .shop : nil,
            carrierFrom: carrierFrom,
            shopSite: shopSite
        )
        let parcel: Parcel
        if isDemo {
            let added = try demo.add(request)
            parcel = delivered ? await arrived(added) : added
        } else if isGuest {
            let order = orderID.flatMap { id in orders.first { $0.id == id } }
            // The order names its parcel once it is found (`numbered`): one the lookup took the place of leaves it its name.
            if order != nil { request.label = nil }
            var added: Parcel
            do {
                added = try await device.add(request)
            } catch DeliveryAPIError.duplicateTracking(let existing) where order != nil {
                // An order's number this iPhone follows already: that parcel takes the order's place.
                try session.checkGeneration(generation)
                guard let followed = device.list().first(where: { $0.id == existing }) else { throw DeliveryAPIError.duplicateTracking(existing) }
                added = followed
            } catch {
                // How a lookup from Add ends, as the web counts it; what Import from shops adds has counts of its own.
                if shopSite == nil, !error.isCancellation {
                    DeliveryAnalytics.shared.action(order == nil ? "parcel-lookup" : "order-number", .error, reason: AddFailure(error).rawValue)
                }
                throw error
            }
            // An order's number is counted as the order takes it (`numbered`).
            if shopSite == nil, order == nil { DeliveryAnalytics.shared.action("parcel-lookup", .success) }
            try session.checkGeneration(generation)
            // Two notes that don't fit in one keep the order.
            if let order, !takesNote(added, of: order) {
                parcels = deviceList()
                throw DeliveryAPIError.duplicateTracking(added.id)
            }
            // A package read on a shop's site is that shop's, as the server files an account's.
            if let shopSite, order?.fromShop == nil, added.fromShop == nil,
               let taken = try? device.setShop(id: added.id, shop: shopSite) { added = taken }
            if let order { added = numbered(added, from: order) }
            parcel = delivered ? await arrived(added) : added
            // A lookup can take others' places, such as the start of its number looked up a minute before.
            parcels = deviceList()
            // Its carrier answers in a moment: ask again soon.
            beginDevicePolling()
            let language = localizer.language
            Task { await askForDeviceAlerts(language: language) }
        } else {
            // Kept by a guest who signed in with Add open for it, the order joins the account before its number does.
            if let orderID, movedOrders[orderID] == nil, deviceOrders.load().contains(where: { $0.id == orderID }) {
                await bringDeviceOrdersAlong()
                try session.checkGeneration(generation)
            }
            // An order's number turns the order into this parcel, which takes its name and note.
            let orderID = orderID.map { movedOrders[$0] ?? $0 }
            let response = if let orderID { try await addNumber(toOrder: orderID, request) } else { try await api.add(request) }
            try session.checkGeneration(generation)
            parcel = delivered ? await arrived(response.package) : response.package
            try session.checkGeneration(generation)
            monitorJobs(response.jobIDs)
            if parcel.carrier == .unknown { readWhileChecking(response.jobIDs) }
            if let orderID {
                orders.removeAll { $0.id == orderID }
                Task { await loadOrders() }
            }
        }
        try session.checkGeneration(generation)
        upsert(parcel)
        // An order that couldn't join the account hands the parcel its shop and note, and goes.
        if let orderID, session.user != nil, let left = deviceOrders.load().first(where: { $0.id == orderID }),
           (try? await describe(parcel, shop: left.fromShop?.name, note: left.note)) != nil {
            deviceOrders.save(deviceOrders.load().filter { $0.id != orderID })
            DeliveryAnalytics.shared.action("order-number", .success)
        }
        return parcel
    }

    /// Gives an account's order its number. Where the order waits for none any more, as when it took this very number and
    /// the answer was lost on the way, the number is added as any other: one the account follows already says so.
    private func addNumber(toOrder id: UUID, _ request: CreatePackageRequest) async throws -> CreatePackageResponse {
        let generation = session.generation
        do {
            return try await api.addNumber(toOrder: id, request)
        } catch DeliveryAPIError.service("Order not found") {
            try session.checkGeneration(generation)
            orders.removeAll { $0.id == id }
            return try await api.add(request)
        }
    }

    /// Whether `parcel` can take the place of `order`, whose package it is (`join`): it is still in Peek, a guest's copy
    /// is still updated, and their notes fit in one.
    func joins(_ parcel: Parcel, _ order: ParcelOrder) -> Bool {
        guard let held = (isGuest ? device.list() : parcels).first(where: { $0.id == parcel.id }) else { return false }
        return !(isGuest && device.isFrozen(id: held.id)) && takesNote(held, of: order)
    }

    /// Gives `order` the parcel its package is already (`parcel`), which the reader follows: the parcel takes the order's
    /// place where it can (`joins`). A guest's does so on this iPhone, without a lookup; an account's through the service,
    /// told all the parcel is followed by, as a number given on `shopSite`.
    func join(_ parcel: Parcel, _ order: ParcelOrder, shopSite: String) async throws -> Parcel {
        guard let order = orders.first(where: { $0.id == order.id }), joins(parcel, order)
        else { throw DeliveryAPIError.duplicateTracking(parcel.id) }
        guard isGuest else {
            return try await add(trackingNumber: parcel.trackingNumber, label: "", carrier: parcel.carrier,
                                 trackingURL: parcel.trackingURL, dpdPostcode: parcel.dpdPostcode, phoneDigits: parcel.phoneDigits,
                                 orderID: order.id, asTyped: true, shopSite: shopSite)
        }
        guard let held = device.list().first(where: { $0.id == parcel.id }) else { throw DeliveryAPIError.duplicateTracking(parcel.id) }
        let joined = numbered(held, from: order)
        parcels = deviceList()
        return joined
    }

    /// Whether `parcel` can keep what `order`'s note says beside its own: always where the order has none.
    private func takesNote(_ parcel: Parcel, of order: ParcelOrder) -> Bool {
        guard let note = order.note?.nonEmpty else { return true }
        return (!isGuest || device.takesNote(id: parcel.id)) && ParcelNoteText.joined(parcel.note, note) != nil
    }

    /// The parcel a guest's order's number led to takes the order's name and shop where it has none, as one this iPhone
    /// followed already may, and its note below its own, as an account's does on the service; the order goes.
    private func numbered(_ parcel: Parcel, from order: ParcelOrder) -> Parcel {
        var taken = parcel
        if parcel.label.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
            taken = (try? device.rename(id: parcel.id, label: order.label)) ?? taken
        }
        if let shop = order.fromShop, parcel.fromShop == nil {
            taken = (try? device.setShop(id: parcel.id, shop: shop.name)) ?? taken
        }
        if let note = order.note?.nonEmpty.flatMap({ ParcelNoteText.joined(taken.note, $0) }), note != taken.note,
           device.takesNote(id: parcel.id) {
            taken = (try? device.setNote(id: parcel.id, note: note)) ?? taken
        }
        mutationRevision += 1
        orders.removeAll { $0.id == order.id }
        deviceOrders.save(orders)
        DeliveryAnalytics.shared.action("order-number", .success)
        return taken
    }

    /// Keeps a parcel shared through a link in this account, under the name and with the shop the link suggests.
    /// The list is then reloaded, so the parcel is on it before the sheet closes. A link the site
    /// handed over with its owner key goes with the key, as a lookup made on this iPhone would.
    func keep(_ link: ParcelLinkRoute) async throws -> ParcelLinkClaim {
        guard session.user != nil else { throw DeliveryAPIError.authenticationExpired }
        let generation = session.generation
        let response = try await api.claimParcels(ClaimParcelsRequest(links: [ClaimParcelLink(id: link.id, key: link.key, label: link.name, shop: link.shop)]))
        try session.checkGeneration(generation)
        guard let claim = ParcelLinkClaim(response: response, linkID: link.id) else { throw DeliveryAPIError.invalidResponse }
        switch claim {
        case .added, .already: await load()
        case .full, .unavailable: break
        }
        return claim
    }

    /// Follows the parcel behind a link on this iPhone, without an account: as its own when the
    /// site handed its owner key over, else as its reader. The demo or the sign-in screen gives way
    /// to the device's parcels, and notifications are asked for. `.already` when it was here.
    func follow(_ link: ParcelLinkRoute, _ response: PublicParcelResponse) async throws -> ParcelLinkClaim {
        guard tracksWithoutAccount, session.user == nil else { throw DeliveryAPIError.serviceFailed(503) }
        if !isGuest { session.showWelcome() }
        // A wrapped gift's name is what is inside, and its shop says where it comes from.
        let wrapped = response.gift == .wrapped
        let followed = try device.follow(response, key: link.key, label: wrapped ? nil : link.name, shop: wrapped ? nil : link.shop)
        mutationRevision += 1
        parcels = deviceList()
        beginDevicePolling()
        let language = localizer.language
        Task { await askForDeviceAlerts(language: language) }
        return followed.added ? .added(followed.id) : .already(followed.id)
    }

    /// The parcel this iPhone follows itself behind a link, by the link or by the parcel.
    func followedHere(_ response: PublicParcelResponse) -> UUID? {
        guard tracksWithoutAccount, session.user == nil else { return nil }
        // A copy no longer updated of the same parcel gives way to the link, which `follow` takes it over with.
        return device.parcelID(linkID: response.link.id)
            ?? device.list().first { $0.id == response.package.id && !device.isFrozen(id: $0.id) }?.id
    }

    /// The parcel this iPhone follows through a link, for a notification about it.
    func followedHere(linkID: String) -> UUID? { device.parcelID(linkID: linkID) }

    /// Shows the parcels this iPhone follows itself, leaving the demo or the sign-in screen.
    func showDeviceParcels() {
        guard session.user == nil, !isGuest else { return }
        session.showWelcome()
    }

    /// Whether a postcode went with the lookup behind a parcel followed without an account, which its link never shows.
    /// An account's parcel holds its own postcode instead.
    func postcodeGiven(for parcel: Parcel) -> Bool {
        isGuest && device.postcodeGiven(id: parcel.id) == true
    }

    /// Whether the page knows the parcel's phone digits: an account's parcel holds them, and one followed without an
    /// account only once this iPhone noted that its lookup went without any (`DeviceParcel.phoneDigitsGiven`).
    func knowsPhoneDigits(for parcel: Parcel) -> Bool {
        !isGuest || device.phoneDigitsGiven(id: parcel.id) == false
    }

    /// The link of a parcel followed here through someone else's link: all this iPhone may share
    /// of it, and the sign that its carrier and details are not this iPhone's to change.
    func viewerLink(for parcel: Parcel) -> String? {
        isGuest ? device.viewerLink(id: parcel.id) : nil
    }

    /// Whether the parcel is a lookup of this iPhone's own that the service has forgotten: its last copy, no longer
    /// updated, with nothing left to share, check, change or be notified about.
    func isFrozen(_ parcel: Parcel) -> Bool {
        isGuest && device.isFrozen(id: parcel.id)
    }

    /// The parcels the list shows as no longer updated that were still on their way: none can lead the list or the
    /// widget, and none has an estimate left to give.
    var frozenOnTheirWay: Set<UUID> {
        guard isGuest else { return [] }
        return Set(parcels.filter { $0.currentStage?.isFinal != true && device.isFrozen(id: $0.id) }.map(\.id))
    }

    // MARK: - Notifications without an account

    /// Whether the person turned off, in Settings, the notifications of the parcels followed without an account.
    var deviceAlertsOff: Bool { UserDefaults.standard.bool(forKey: NotificationDeviceKeys.deviceAlertsOff) }

    /// Asks for notifications once a parcel comes to this iPhone without an account: iOS asks for
    /// permission the first time, and the device's parcels are signed up once the token is known. Nothing is asked
    /// once they were turned off in Settings.
    func askForDeviceAlerts(language: AppLanguage) async {
        guard configuration.appNotifications, tracksWithoutAccount, !isDemo, !deviceAlertsOff, device.hasParcelsOnTheirWay else { return }
        var status = await deviceNotifications.status()
        if status == .notDetermined {
            await deviceNotifications.request()
            status = await deviceNotifications.status()
        }
        if isGuest { noteNotificationStatus(status) }
        guard NotificationDevicePolicy.isAuthorized(status), await registerWithApple() else { return }
        if let token = deviceNotifications.token() { await registerDeviceAlerts(token: token, language: language) }
    }

    /// Turns the notifications of the parcels followed without an account on, from the invitation or the switch in
    /// Settings: iOS is asked first when it hasn't been, and every parcel on its way is signed up once the token is
    /// known. A refusal throws, and Settings then offers iOS's own settings.
    private func enableDeviceAlerts(language: AppLanguage) async throws {
        let generation = session.generation
        var status = await deviceNotifications.status()
        if status == .notDetermined {
            await deviceNotifications.request()
            status = await deviceNotifications.status()
        }
        try session.checkGeneration(generation)
        let allowed = NotificationDevicePolicy.isAuthorized(status)
        if allowed { UserDefaults.standard.removeObject(forKey: NotificationDeviceKeys.deviceAlertsOff) }
        noteNotificationStatus(status)
        dismissNotificationInvitation()
        guard allowed else { throw DeliveryAPIError.notificationsDenied }
        guard await registerWithApple() else { return }
        if let token = deviceNotifications.token() { await registerDeviceAlerts(token: token, language: language) }
    }

    /// Turns them off from the switch in Settings: the service is told about every link signed up here, and nothing
    /// signs one up again until they are turned back on.
    private func disableDeviceAlerts() async {
        dismissNotificationInvitation()
        UserDefaults.standard.set(true, forKey: NotificationDeviceKeys.deviceAlertsOff)
        noteNotificationStatus(notificationStatus)
        await device.alertsOff()
    }

    /// Saves on this iPhone what every parcel followed without an account announces, and asks again with it for the
    /// notifications already on: the service replaces what they told.
    func saveDeviceAlertPreset(_ preset: ParcelAlertPreset) async {
        UserDefaults.standard.set(preset.rawValue, forKey: NotificationDeviceKeys.deviceAlertPreset)
        deviceAlertPreset = preset
        guard !deviceAlertsOff else { return }
        await device.alertsAgain(preset: preset)
    }

    /// Signs the device's own parcels up for notifications on this token, in this language.
    /// Signed in, these are the parcels the account could not take over; the account's own
    /// registration stays as it is, and so does its choice to have no notifications on this iPhone.
    func registerDeviceAlerts(token: String, language: AppLanguage) async {
        guard configuration.appNotifications, tracksWithoutAccount, !isDemo, !deviceAlertsOff else { return }
        if session.user != nil, UserDefaults.standard.bool(forKey: notificationOptOutKey) { return }
        await device.registerAlerts(token: token, locale: NativePushLocale(language), preset: deviceAlertPreset)
    }

    /// Signs the device's parcels up again after a round cut short by an outage or a pause, on the conditions of the
    /// first. Turned off, a link the service couldn't be told about yet is told again.
    private func retryDeviceAlerts() async {
        guard tracksWithoutAccount, !isDemo else { return }
        if deviceAlertsOff {
            if device.hasAlertsOn { await device.alertsOff() }
            return
        }
        if session.user != nil, UserDefaults.standard.bool(forKey: notificationOptOutKey) { return }
        await device.retryAlerts()
    }

    /// How the share sheet reaches this parcel's link: through the service, or the demo's own
    /// made-up links, which lead nowhere.
    func shareClient(for parcel: Parcel) -> ParcelShareModel.Client {
        let id = parcel.id
        return ParcelShareModel.Client(
            current: { [self] in
                if isDemo { return demoShares.link(for: id) }
                if isGuest { return try await device.share(id: id) }
                let generation = session.generation
                let link = try await api.parcelShare(id: id)
                try session.checkGeneration(generation)
                return link
            },
            share: { [self] settings in
                if isDemo { return demoShares.share(id, showNumber: settings.showNumber, gift: settings.gift, giftWords: settings.giftWords) }
                if isGuest {
                    guard let link = try await device.setShare(id: id, showNumber: settings.showNumber, gift: settings.gift, giftWords: settings.giftWords) else { throw DeliveryAPIError.invalidResponse }
                    return link
                }
                let generation = session.generation
                let link = try await api.shareParcel(id: id, ShareParcelRequest(showNumber: settings.showNumber, gift: settings.gift, giftWords: settings.giftWords))
                try session.checkGeneration(generation)
                return link
            },
            stop: { [self] in
                if isDemo { demoShares.stop(id); return }
                if isGuest { _ = try await device.setShare(id: id, showNumber: false, gift: false, shared: false); return }
                let generation = session.generation
                try await api.stopSharingParcel(id: id)
                try session.checkGeneration(generation)
            }
        )
    }

    /// Whether Settings has Add parcels by email and Assistants, from its first frame: for an account, never the demo or
    /// the parcels this iPhone follows itself. Their clients are made on the same terms.
    var offersAccountPages: Bool { session.user != nil && !isDemo }

    /// How Settings reaches the assistants connected to the account. Nil without an account: the demo and the parcels
    /// this iPhone follows itself have none.
    func assistantsClient() -> AssistantsModel.Client? {
        guard offersAccountPages, let account = session.user?.id else { return nil }
        let generation = session.generation
        return AssistantsModel.Client(
            read: { [self] in
                let offer = try await api.assistants()
                try session.checkGeneration(generation)
                // A 404 takes Add's ChatGPT chip away with the row (`AddWays`).
                AddWays.shared.answered(.chatgpt, account: account, offered: offer != nil)
                return offer
            },
            revoke: { [self] id in
                try await api.revokeAssistant(id)
                try session.checkGeneration(generation)
            },
            notify: { [self] on in
                let offer = try await api.setAssistantsNotify(on)
                try session.checkGeneration(generation)
                return offer
            }
        )
    }

    /// Whom Import from shops is kept for on this device: the account signed in, or a guest's own owner
    /// (`ShopImportGuest`), made as this is first asked. Nil in the demo and signed out.
    var shopImportOwner: UUID? {
        if isDemo { return nil }
        if let user = session.user { return user.id }
        return isGuest && tracksWithoutAccount ? ShopImportGuest.owner(shopImportDefaults) : nil
    }

    /// Whether a read of a shop may offer to send Peek a page: an account's alone.
    var sendsShopPages: Bool { shopImportClient()?.sample != nil }

    /// How Settings asks which shops the account may import from, and what a read of a shop sends Peek
    /// (`ShopImport.swift`). A guest asks through the parcels' links (`DeviceParcels`): the guest routes, and the
    /// parcels of the site's that a read finds signed out are paused here, as the service pauses an account's; an
    /// account's list is read again once the service changed a parcel's pause. Nil in the demo and signed out.
    func shopImportClient() -> ShopImportStore.Client? {
        guard !isDemo else { return nil }
        if session.user == nil {
            guard isGuest, tracksWithoutAccount else { return nil }
            let generation = session.generation
            return ShopImportStore.Client(
                read: { [self] tag in
                    let answer = try await device.shopImport(tag: tag)
                    try session.checkGeneration(generation)
                    return answer
                },
                reading: { [self] parcel, value in
                    try session.checkGeneration(generation)
                    try await device.shopReading(id: parcel, value)
                    try session.checkGeneration(generation)
                    mutationRevision += 1
                    parcels = deviceList()
                },
                result: { [self] value in
                    try session.checkGeneration(generation)
                    if Self.changesShopPause(value.outcome) {
                        device.pauseShop(site: value.site, Self.shopPause(value.outcome))
                        mutationRevision += 1
                        parcels = deviceList()
                    }
                    try await device.shopRead(value)
                },
                sample: nil
            )
        }
        let generation = session.generation
        return ShopImportStore.Client(
            read: { [self] tag in
                let answer = try await api.readShopImport(tag: tag)
                try session.checkGeneration(generation)
                return answer
            },
            reading: { [self] parcel, value in
                try session.checkGeneration(generation)
                try await api.sendShopReading(parcel, value)
            },
            result: { [self] value in
                try session.checkGeneration(generation)
                try await api.sendShopRead(value)
                // The service paused the site's parcels, or read them again: the list shows it, their notice with it.
                guard Self.changesShopPause(value.outcome), parcels.contains(where: {
                    !$0.isArchived && $0.shop?.site == value.site && $0.shop?.paused != Self.shopPause(value.outcome)
                }) else { return }
                try session.checkGeneration(generation)
                await load()
            },
            sample: { [self] value in
                try session.checkGeneration(generation)
                return try await api.sendShopPage(value)
            }
        )
    }

    /// Whether a read of a shop's site that ended with `outcome` changes its parcels' pause, as the service changes an
    /// account's (`pause_shop_site`): a read that failed or wasn't understood leaves it.
    static func changesShopPause(_ outcome: ShopReadResultRequestOutcome) -> Bool {
        outcome != .failed && outcome != .notUnderstood
    }

    /// The pause a read that ended with `outcome` leaves its site's parcels with: signed out, a check or disconnected
    /// pauses them; read or nothing new clears it.
    static func shopPause(_ outcome: ShopReadResultRequestOutcome) -> ShopPause? {
        switch outcome {
        case .signedOut: .signedOut
        case .check: .check
        case .disconnected: .disconnected
        case .read, .nothing, .failed, .notUnderstood: nil
        }
    }

    /// How Settings reaches the account's forwarding address for adding parcels by email. Nil without an account: the
    /// demo and the parcels this iPhone follows itself have none.
    func addByEmailClient() -> AddByEmailModel.Client? {
        guard offersAccountPages, let account = session.user?.id else { return nil }
        let generation = session.generation
        return AddByEmailModel.Client(
            read: { [self] in
                let offer = try await api.addByEmail()
                try session.checkGeneration(generation)
                // A 404 takes Add's Emails chip away with the row (`AddWays`).
                AddWays.shared.answered(.emails, account: account, offered: offer != nil)
                return offer
            },
            open: { [self] renew in
                let offer = try await api.openAddByEmail(renew: renew)
                try session.checkGeneration(generation)
                return offer
            },
            close: { [self] in
                try await api.closeAddByEmail()
                try session.checkGeneration(generation)
            },
            notify: { [self] on in
                let offer = try await api.setAddByEmailNotify(on)
                try session.checkGeneration(generation)
                return offer
            },
            emailNotes: { [self] on in
                let offer = try await api.setAddByEmailNotes(on)
                try session.checkGeneration(generation)
                return offer
            }
        )
    }

    /// How a parcel's page sends what its reader says of it. The demo's pages ask nothing; an
    /// answer for one of its parcels would go nowhere. Nor does one to a server that keeps none.
    func feedbackClient(for parcel: Parcel) -> ParcelFeedbackClient {
        let id = parcel.id
        return ParcelFeedbackClient(send: { [self] feedback in
            if isDemo || !configuration.asksParcelFeedback { return }
            if isGuest { try await device.sendFeedback(feedback, id: id); return }
            let generation = session.generation
            try await api.sendFeedback(id: id, feedback)
            try session.checkGeneration(generation)
        }, mark: { [self] marked in
            // The parcel as the list has it now, which the answer may have changed.
            guard let current = parcels.first(where: { $0.id == id }) else { throw DeliveryAPIError.parcelMissing }
            try await setMarkedDelivered(current, marked)
        })
    }

    /// The same for a parcel opened through a link, which is read with or without an account.
    func feedbackClient(forLink linkID: String) -> ParcelFeedbackClient {
        ParcelFeedbackClient { [self] feedback in
            // A build without a server reads no link: what it shows is made up.
            guard tracksWithoutAccount, configuration.asksParcelFeedback else { return }
            try await device.sendFeedback(feedback, linkID: linkID)
        }
    }

    func rename(_ parcel: Parcel, label: String) async throws {
        let generation = session.generation
        let cleaned = label.trimmingCharacters(in: .whitespacesAndNewlines)
        let updated = isDemo ? try demo.rename(id: parcel.id, label: cleaned)
            : isGuest ? try device.rename(id: parcel.id, label: cleaned)
            : try await api.rename(id: parcel.id, label: cleaned)
        try session.checkGeneration(generation)
        upsert(updated)
    }

    // MARK: - Notes

    /// Whether the parcel can have a private note here: an account's or the demo's, or a lookup of this iPhone's own
    /// without an account. Someone else's parcel followed through their link has none.
    func takesNote(_ parcel: Parcel) -> Bool {
        if isDemo { return true }
        if isGuest { return device.takesNote(id: parcel.id) }
        return session.user != nil
    }

    /// Saves the note's words; nil or blank text deletes them. An account's go to the service, a guest's and the demo's
    /// stay on this device.
    func saveNote(_ parcel: Parcel, text: String?) async throws {
        let generation = session.generation
        let cleaned = text?.trimmingCharacters(in: .whitespacesAndNewlines).nonEmpty.map(ParcelNoteText.clip)
        let updated = isDemo ? try demo.setNote(id: parcel.id, note: cleaned)
            : isGuest ? try device.setNote(id: parcel.id, note: cleaned)
            : try await api.setNote(id: parcel.id, note: cleaned)
        try session.checkGeneration(generation)
        upsert(updated)
    }

    /// Names the shop a parcel was bought from and writes its whole note, as Import from shops describes a parcel it found
    /// in Peek (`ShopReading.description`): nil leaves either as it is. An account's go to the service in one change, a
    /// guest's own lookup's stay on this device; the demo's and a parcel followed through someone else's link aren't.
    func describe(_ parcel: Parcel, shop: String?, note: String?) async throws {
        guard !isDemo, shop != nil || note != nil else { return }
        let generation = session.generation
        let updated: Parcel
        if isGuest {
            guard device.takesNote(id: parcel.id) else { return }
            var changed = parcel
            if let shop { changed = try device.setShop(id: parcel.id, shop: shop) }
            if let note { changed = try device.setNote(id: parcel.id, note: note) }
            updated = changed
        } else {
            guard session.user != nil else { return }
            updated = try await api.describe(id: parcel.id, shop: shop, note: note.map(ParcelNoteText.clip))
        }
        try session.checkGeneration(generation)
        upsert(updated)
    }

    /// Whether the parcel's page shows what a shop's email listed about it: an account's parcel only, never a guest's or
    /// the demo's.
    func takesEmailNote(_ parcel: Parcel) -> Bool {
        !isDemo && !isGuest && session.user != nil
    }

    /// Removes what the emails said about the parcel for good; with `keeping`, saves that as its note in the same change.
    func removeEmailNote(_ parcel: Parcel, keeping note: String?) async throws {
        guard takesEmailNote(parcel) else { return }
        let generation = session.generation
        let updated = try await api.removeEmailNote(id: parcel.id, keeping: note)
        try session.checkGeneration(generation)
        upsert(updated)
    }

    /// Adds a photo or PDF, ready to send, to the parcel's note. A refusal is a `NoteFileError`.
    func addNoteFile(_ parcel: Parcel, _ file: PreparedNoteFile) async throws {
        let generation = session.generation
        let updated = isDemo ? try demo.addFile(id: parcel.id, file)
            : isGuest ? try device.addFile(id: parcel.id, file)
            : try await api.addFile(id: parcel.id, file).package
        try session.checkGeneration(generation)
        upsert(updated)
    }

    /// Removes one of the note's files.
    func removeNoteFile(_ parcel: Parcel, fileID: UUID) async throws {
        let generation = session.generation
        if isDemo { upsert(try demo.removeFile(id: parcel.id, fileID: fileID)); return }
        if isGuest { upsert(try device.removeFile(id: parcel.id, fileID: fileID)); return }
        try await api.removeFile(id: parcel.id, fileID: fileID)
        try session.checkGeneration(generation)
        guard var current = parcels.first(where: { $0.id == parcel.id }) else { return }
        let left = (current.files ?? []).filter { $0.id != fileID }
        current.files = left.isEmpty ? nil : left
        upsert(current)
    }

    /// The address of one of a note's files: on this device, or the service's, which is relative to the API.
    func noteFileURL(_ address: String) -> URL? {
        LocalNoteFiles.resolve(address, apiBase: configuration.apiBaseURL)
    }

    /// An account's file addresses are signed and expire: the list is read again for new ones once one has passed.
    func freshenNoteFiles(_ parcel: Parcel, now: Date = Date()) async {
        guard !isDemo, !isGuest, (parcel.files ?? []).contains(where: { file in
            DateParser.date(file.expiresAt).map { $0 <= now.addingTimeInterval(5) } ?? false
        }) else { return }
        await load()
    }

    /// The photos and PDFs of guest notes kept in the account go after them, one at a time, each leaving this iPhone once
    /// it arrived or once the service says it never will. One the account has no room for waits a day, then longer; one
    /// that failed otherwise, the next start; one another account kept, for that account (`LocalNoteFiles.sendKept`).
    @discardableResult
    func sendKeptNoteFiles() async -> Int {
        guard let user = session.user, !sendingKeptNoteFiles else { return 0 }
        sendingKeptNoteFiles = true
        defer { sendingKeptNoteFiles = false }
        let generation = session.generation
        return await device.noteFiles.sendKept(account: user.id, going: { generation == session.generation }) { packageID, file in
            _ = try await api.addFile(id: packageID, file)
        }
    }

    /// Whether the postcode given is kept for a carrier that couldn't be asked about it, which the page then says.
    @discardableResult
    func changeCarrier(
        _ parcel: Parcel,
        carrier: CarrierID,
        trackingURL: String?,
        deliveryAddress: DeliveryAddress? = nil,
        dpdPostcode: String?,
        dpdPostcodeCountry: String?,
        phoneDigits: String? = nil,
        providerPostcode: String? = nil
    ) async throws -> Bool {
        let generation = session.generation
        let cleanedURL = trackingURL?
            .trimmingCharacters(in: .whitespacesAndNewlines).nonEmpty
        let cleanedPostcode = dpdPostcode?
            .trimmingCharacters(in: .whitespacesAndNewlines).nonEmpty
        // One emptied over the parcel's own goes as it is, which removes it.
        let sentPostcode = dpdPostcode.map { _ in cleanedPostcode ?? "" }
        // None sent removes the ones the parcel had.
        let cleanedDigits = phoneDigits?
            .trimmingCharacters(in: .whitespacesAndNewlines).nonEmpty
        let updated: Parcel
        if isDemo {
            updated = try demo.changeCarrier(
                id: parcel.id,
                carrier: carrier,
                trackingURL: cleanedURL,
                deliveryAddress: deliveryAddress,
                dpdPostcode: cleanedPostcode,
                dpdPostcodeCountry: dpdPostcodeCountry,
                phoneDigits: cleanedDigits
            )
        } else if isGuest {
            // The link moves to the parcel of its number with these details, which can be another one, under a new id.
            // The postcode the link asks for goes to it, counted by why it was asked as the website counts it.
            let answer = parcel.linkPostcodeAnswer(carrier: carrier, trackingURL: cleanedURL, deliveryAddress: deliveryAddress,
                                                   dpdPostcode: cleanedPostcode, phoneDigits: cleanedDigits,
                                                   providerPostcode: providerPostcode)
            var postcodeKept = false
            do {
                _ = try await device.changeCarrier(id: parcel.id, carrier: carrier, trackingURL: cleanedURL,
                                                   deliveryAddress: deliveryAddress,
                                                   dpdPostcode: sentPostcode, dpdPostcodeCountry: dpdPostcodeCountry,
                                                   phoneDigits: cleanedDigits, providerPostcode: providerPostcode,
                                                   postcodeKept: { postcodeKept = true })
            } catch {
                if let answer { DeliveryAnalytics.shared.action("parcel-link-postcode", .error, reason: answer.ask) }
                throw error
            }
            if let answer { DeliveryAnalytics.shared.action("parcel-link-postcode", .success, reason: answer.ask) }
            try session.checkGeneration(generation)
            mutationRevision += 1
            parcels = deviceList()
            beginDevicePolling()
            return postcodeKept
        } else {
            let response = try await api.changeCarrier(
                id: parcel.id,
                carrier: carrier,
                trackingURL: cleanedURL,
                deliveryAddress: deliveryAddress,
                dpdPostcode: sentPostcode,
                dpdPostcodeCountry: dpdPostcodeCountry,
                phoneDigits: cleanedDigits,
                providerPostcode: providerPostcode
            )
            updated = response.package
            try session.checkGeneration(generation)
            monitorJobs(response.jobIDs)
        }
        try session.checkGeneration(generation)
        upsert(updated)
        return false
    }

    /// The bell on a parcel's page. Without an account, it turns the parcel's notifications on this iPhone off or on.
    func setMuted(_ parcel: Parcel, muted: Bool) async throws {
        let generation = session.generation
        let updated = isGuest ? try await device.setMuted(id: parcel.id, muted: muted)
            : isDemo ? try demo.setMuted(id: parcel.id, muted: muted)
            : try await api.setMuted(id: parcel.id, muted: muted)
        try session.checkGeneration(generation)
        upsert(updated)
    }

    /// One parcel under two numbers, an account's only: merging leaves the kept parcel, and Undo brings the other back,
    /// so the list loads again.
    func answerSameParcel(_ parcel: Parcel, _ answer: SameParcelRequestAnswer) async throws {
        guard !isDemo, !isGuest else { return }
        let generation = session.generation
        let updated = try await api.answerSameParcel(id: parcel.id, answer: answer)
        try session.checkGeneration(generation)
        // A page open under the merged parcel's id shows the kept one until Undo brings it back: the list is read first,
        // so that page never goes without a parcel. Read without it, the kept parcel is changed in place as below.
        if answer == .undo, let returning = parcel.carrierData?.mergedPackageID {
            await load()
            if parcels.contains(where: { $0.id == returning }) { return }
        }
        parcels.removeAll { $0.id != updated.id && ($0.id == parcel.id || $0.id == updated.carrierData?.mergedPackageID) }
        upsert(updated)
        if answer == .merge || answer == .undo { await load() }
    }

    /// Switches the delivery email off, or back on, for this parcel only.
    func setEmailMuted(_ parcel: Parcel, muted: Bool) async throws {
        let generation = session.generation
        let updated = isDemo
            ? try demo.setEmailMuted(id: parcel.id, muted: muted)
            : try await api.setEmailMuted(id: parcel.id, muted: muted)
        try session.checkGeneration(generation)
        upsert(updated)
    }

    func archive(_ parcel: Parcel) async throws {
        let generation = session.generation
        var updated = parcel
        updated.archivedAt = DateParser.isoString(Date())
        // A swiped card leaves at once; it returns only if the service refuses.
        let mutation = UUID()
        pendingMutations.insert(mutation)
        upsert(updated)
        do {
            if isDemo { try demo.archive(id: parcel.id) }
            else if isGuest { _ = try device.setArchived(id: parcel.id, true) }
            else { try await api.archive(id: parcel.id) }
            try session.checkGeneration(generation)
        } catch {
            guard pendingMutations.remove(mutation) != nil else { throw error }
            if parcels.first(where: { $0.id == parcel.id }) == updated { upsert(parcel) }
            throw error
        }
        guard pendingMutations.remove(mutation) != nil else { return }
        // Lists requested while the change was in flight may predate it.
        mutationRevision += 1
        undoParcel = parcel
    }

    /// What the page's menu offers about a delivery its reader saw: on the reader's own parcel, an account's, the
    /// demo's or one this iPhone keeps as its own (`Parcel.markDeliveredItem`).
    func markDeliveredItem(_ parcel: Parcel) -> ParcelMenuItem? {
        parcel.markDeliveredItem(own: ownsDelivery(parcel))
    }

    /// Whether the parcel is the reader's own to mark delivered: one of the account's or the demo's, or one this iPhone
    /// keeps as its own; not someone else's followed through their link, nor a copy no longer updated.
    func ownsDelivery(_ parcel: Parcel) -> Bool {
        if isGuest { return device.ownsDelivery(id: parcel.id) }
        return (isDemo || session.user != nil) && parcels.contains { $0.id == parcel.id }
    }

    /// Whether the parcel's page offers the shop's order page Peek keeps for it (`shopPage`): one of the account's own
    /// parcels, never the demo's, a guest's or someone else's followed through their link.
    func offersShopPage(_ parcel: Parcel) -> Bool {
        parcel.shopPage == true && keepsAccountOrders && parcels.contains { $0.id == parcel.id }
    }

    /// Whether the order's page offers the shop's order page Peek keeps for it: one of the account's orders.
    func offersShopPage(_ order: ParcelOrder) -> Bool {
        order.shopPage == true && keepsAccountOrders && orders.contains { $0.id == order.id }
    }

    /// The shop's order page Peek keeps for the account's parcel, read as it is opened and kept nowhere
    /// (`ShopOrderPage`).
    func shopPage(for parcel: Parcel) async throws -> URL {
        guard offersShopPage(parcel) else { throw DeliveryAPIError.parcelMissing }
        let generation = session.generation
        let page = try await api.shopPage(packageID: parcel.id)
        try session.checkGeneration(generation)
        return page
    }

    /// The shop's order page Peek keeps for the account's order, as a parcel's.
    func shopPage(for order: ParcelOrder) async throws -> URL {
        guard offersShopPage(order) else { throw DeliveryAPIError.parcelMissing }
        let generation = session.generation
        let page = try await api.shopPage(orderID: order.id)
        try session.checkGeneration(generation)
        return page
    }

    /// The moment a guest marked the parcel this iPhone keeps through the link delivered, for the link's page, while the
    /// `scans` it shows don't overtake the mark.
    func deviceMarkedDeliveredAt(linkID: String, under scans: [TrackingEvent]) -> String? {
        isGuest ? device.markedDeliveredAt(linkID: linkID, under: scans) : nil
    }

    /// Marks the parcel delivered as its owner saw it come, or takes the mark back: the page shows the answered parcel
    /// at once. A guest's mark stays on this iPhone, beside the link.
    func setMarkedDelivered(_ parcel: Parcel, _ marked: Bool) async throws {
        let generation = session.generation
        let updated = try await keepMark(parcel, marked)
        try session.checkGeneration(generation)
        upsert(updated)
    }

    /// Writes the mark where the parcel is kept, and answers the parcel with it.
    private func keepMark(_ parcel: Parcel, _ marked: Bool) async throws -> Parcel {
        isDemo ? try demo.setMarkedDelivered(id: parcel.id, marked)
            : isGuest ? try device.setMarkedDelivered(id: parcel.id, marked)
            : marked ? try await api.markDelivered(id: parcel.id) : try await api.unmarkDelivered(id: parcel.id)
    }

    /// A parcel just added that its shop says arrived, marked delivered before the list shows it: its carrier may tell
    /// nothing of it any more, and what the carrier does tell later takes the mark's place. As it is where its scans say
    /// how it ended, where only this device follows it, with the shop's own word, or where the mark can't be kept.
    private func arrived(_ parcel: Parcel) async -> Parcel {
        guard parcel.syncStatus != .unsupported, parcel.currentScan?.stage.isFinal != true else { return parcel }
        return (try? await keepMark(parcel, true)) ?? parcel
    }

    func restore(_ parcel: Parcel) async throws {
        let generation = session.generation
        let restored = isDemo ? try demo.restore(id: parcel.id)
            : isGuest ? try device.setArchived(id: parcel.id, false)
            : try await api.restore(id: parcel.id)
        try session.checkGeneration(generation)
        upsert(restored)
        if undoParcel?.id == parcel.id { undoParcel = nil }
    }

    func permanentlyDelete(_ parcel: Parcel) async throws {
        let generation = session.generation
        var answered = false
        if isDemo {
            try demo.permanentlyDelete(id: parcel.id)
            demoShares.stop(parcel.id)
        } else if isGuest {
            answered = await device.forget(id: parcel.id)
        } else {
            try await api.permanentlyDelete(id: parcel.id)
        }
        try session.checkGeneration(generation)
        // A guest's list may hold nothing more to read: the service forgetting the parcel says it is up.
        if answered { noteUp() }
        // What its link carried goes with the parcel.
        shareNotes.forget(parcel.id)
        mutationRevision += 1
        parcels.removeAll { $0.id == parcel.id }
        persistCache()
        if undoParcel?.id == parcel.id { undoParcel = nil }
    }

    /// Asks the service to check every parcel and returns once the check is queued,
    /// so pull-to-refresh ends quickly. `refreshing` stays on until the results
    /// are loaded, 10 s at most (`awaitRefresh`), and `refreshOutcome` then reports how the check ended: still
    /// checking once that wait is over, the parcels being checked then saying so themselves.
    @discardableResult
    func refreshAll() async throws -> RefreshStart {
        let generation = session.generation
        guard !refreshing else { return .alreadyRunning }
        refreshing = true
        // Compared with the list as the check began: a push may reload it first.
        let before = parcels
        if isDemo {
            parcels = demo.refreshAll()
            refreshing = false
            return .completed(Parcel.trackingChanged(from: before, to: parcels) ? .updated : .unchanged)
        }
        if isGuest {
            var trouble: Error?
            var contacted = false
            // A refresh by hand asks the service to check this iPhone's own lookups before they are due.
            do { contacted = try await askingAgainIfUnanswered { try await device.refresh(all: true, read: .byHand) } } catch { trouble = error }
            guard generation == session.generation else { throw CancellationError() }
            parcels = deviceList()
            listReadAt = device.lastCheckedAt
            if let down = trouble as? ServerDown { noteDown(down, askedAgain: true) } else if trouble == nil, contacted { noteUp() }
            if let trouble {
                refreshing = false
                // A check given up on says nothing went wrong.
                if trouble.isCancellation { throw CancellationError() }
                return .completed(.failed(localizer.errorMessage(trouble)))
            }
            // The checks it queued land in the background, as an account's do.
            if device.isChecking {
                refreshTask = Task { [weak self] in
                    await self?.finishDeviceRefresh(since: before, generation: generation)
                }
                return .queued
            }
            refreshing = false
            return .completed(Parcel.trackingChanged(from: before, to: parcels) ? .updated : .unchanged)
        }
        let jobIDs: [UUID]
        do {
            jobIDs = try await askingAgainIfUnanswered { try await api.queueRefreshAll() }
            try session.checkGeneration(generation)
        } catch {
            if generation == session.generation {
                refreshing = false
                if let down = error as? ServerDown { noteDown(down, askedAgain: true) }
            }
            throw error
        }
        refreshTask = Task { [weak self] in
            await self?.finishRefresh(jobIDs, since: before, generation: generation)
        }
        return .queued
    }

    private func finishRefresh(_ jobIDs: [UUID], since before: [Parcel], generation: UUID) async {
        let result: RefreshResult
        do {
            let read: LoadOutcome
            // Nothing was due: the list is read at once.
            if jobIDs.isEmpty { read = await loadAccountParcels(showSpinner: false) }
            else { read = try await awaitRefresh(jobIDs, generation: generation) }
            try session.checkGeneration(generation)
            switch read {
            case .loaded: result = Parcel.trackingChanged(from: before, to: parcels) ? .updated : .unchanged
            // The checks are done but the list could not be read: they are not "no new updates".
            case .failed(let message): result = .failed(message)
            // A newer read, or the next one after a change made meanwhile, shows what the checks found.
            case .skipped: result = .stillChecking
            }
        } catch DeliveryAPIError.refreshTimeout {
            // The checks keep running, followed: each parcel shows its own and settles as it lands.
            result = .stillChecking
        } catch {
            guard !error.isCancellation else { return }
            if let down = error as? ServerDown, generation == session.generation { noteDown(down) }
            result = .failed(localizer.errorMessage(error))
        }
        guard (try? session.checkGeneration(generation)) != nil else { return }
        refreshing = false
        refreshTask = nil
        refreshOutcome = RefreshOutcome(result: result)
    }

    /// A parcel page's refresh by hand. For an account's parcel it waits for the check 10 s at most, as the list's
    /// refresh does, then throws `refreshTimeout`: the parcel says it is still checking from there.
    func refresh(_ parcel: Parcel) async throws {
        let generation = session.generation
        if isDemo {
            try session.checkGeneration(generation)
            upsert(try demo.refresh(id: parcel.id))
        } else if isGuest {
            try await askingAgainIfUnanswered { try await device.refresh(only: parcel.id, read: .byHand) }
            try session.checkGeneration(generation)
            parcels = deviceList()
            // The check it queued shows as it lands, while the arrow turns; one that takes longer comes with the list, and
            // the page doesn't call it done.
            _ = try? await followDeviceChecks(of: parcel.id, generation: generation)
            try session.checkGeneration(generation)
            if device.isChecking(parcel.id) { throw DeliveryAPIError.refreshTimeout }
        } else {
            let jobIDs = try await askingAgainIfUnanswered { try await api.queueRefresh(id: parcel.id) }
            try session.checkGeneration(generation)
            // Checked a moment ago: the list is read at once. Otherwise the follow read it as the check ended.
            if jobIDs.isEmpty { await load(showSpinner: false); return }
            _ = try await awaitRefresh(jobIDs, generation: generation)
            // As `load` tells them.
            if session.isAuthenticated { await device.tellForgotten() }
        }
    }

    /// Follows the checks a guest's refresh by hand queued, and says what they found.
    private func finishDeviceRefresh(since before: [Parcel], generation: UUID) async {
        let result: RefreshResult
        do {
            result = try await followDeviceChecks(generation: generation)
                ? (Parcel.trackingChanged(from: before, to: parcels) ? .updated : .unchanged)
                : .stillChecking
        } catch {
            guard !error.isCancellation, generation == session.generation else { return }
            if let down = error as? ServerDown { noteDown(down) }
            result = .failed(localizer.errorMessage(error))
        }
        guard generation == session.generation else { return }
        refreshing = false
        refreshTask = nil
        refreshOutcome = RefreshOutcome(result: result)
    }

    /// Reads the device's parcels again while the service says a check of one is queued or under way: after 2 s, then
    /// ever more slowly up to 10 s, for a minute at most. Returns whether every check landed; the first trouble is thrown.
    /// With `id`, only that parcel's check counts.
    private func followDeviceChecks(of id: UUID? = nil, generation: UUID) async throws -> Bool {
        let checking = { [device] in id.map { device.isChecking($0) } ?? device.isChecking }
        var wait = Duration.seconds(2)
        var waited = Duration.zero
        while checking(), waited < .seconds(60) {
            try await Task.sleep(for: wait)
            try session.checkGeneration(generation)
            waited += wait
            wait = min(wait * 1.5, ParcelLinkStore.checkReadMax)
            try await device.refresh()
            try session.checkGeneration(generation)
            parcels = deviceList()
            listReadAt = device.lastCheckedAt
        }
        return !checking()
    }

    func exportAccount() async throws -> URL {
        let data: Data
        if isDemo {
            data = try JSONEncoder.deliveryTracker.encode(DemoExport(
                exportedAt: DateParser.isoString(Date()),
                mode: "demo",
                packages: parcels
            ))
        } else if isGuest {
            data = try JSONEncoder.deliveryTracker.encode(deviceExport())
        } else {
            data = try await api.exportAccount()
        }
        let day = ParcelOrganizer.dayKey(Date())
        let url = FileManager.default.temporaryDirectory
            .appending(path: "peek-export-\(day).json")
        try data.write(to: url, options: [.atomic, .completeFileProtectionUntilFirstUserAuthentication])
        return url
    }

    /// A guest's file, as the web writes one: each parcel as shown, with its link, then the orders kept here.
    func deviceExport(now: Date = Date()) -> DeviceExport {
        DeviceExport(
            exportedAt: DateParser.isoString(now),
            packages: parcels.map { parcel in
                DeviceExport.Package(parcel: parcel, link: device.linkID(parcelID: parcel.id).map { ParcelLinkRoute.address(id: $0, baseURL: configuration.apiBaseURL) })
            },
            orders: ordersOnDevice && !orders.isEmpty ? orders.map(DeviceExport.Order.init) : nil
        )
    }

    /// The demo writes its sample parcels in the app's language.
    func demoLanguageChanged() {
        guard isDemo else { return }
        parcels = demo.list()
    }

    func resetDemoData() async {
        DeliveryAnalytics.shared.action("demo-reset")
        guard isDemo else { return }
        demo.reset()
        demoShares.reset()
        shareNotes.forgetAll()
        undoParcel = nil
        undoOrder = nil
        parcels = demo.list()
        shopWaits = .opening(demo: true)
        orders = []
    }

    /// The parcels this device follows without an account: the list for a guest; signed in, those the account could
    /// not keep.
    var followedHere: Int { isGuest ? parcels.count : device.count }

    /// Signed out, this iPhone's parcels whose saved copy is lost and still to be read again: Forget all forgets them too.
    var unlistedDeviceParcels: Int { isGuest ? device.unlisted : 0 }

    /// What a guest's Forget all forgets, as the web's counts it: the parcels listed, those still to be read again and the
    /// orders kept on this iPhone. Settings offers it while there is any.
    var forgottenByForgetAll: Int { isGuest ? parcels.count + device.unlisted + (ordersOnDevice ? orders.count : 0) : 0 }

    /// Forgets every parcel followed on this iPhone without an account, here and on the service.
    func forgetDeviceParcels() async {
        guard isGuest else { return }
        let generation = session.generation
        defer { if generation == session.generation, isGuest { mutationRevision += 1; parcels = deviceList() } }
        // The orders are this iPhone's alone: nothing waits for the service.
        orders = []
        deviceOrders.save([])
        let answered = await device.forgetAll()
        undoParcel = nil
        undoOrder = nil
        if answered, generation == session.generation, isGuest { noteUp() }
    }

    func deleteAccount(confirmation: String) async throws {
        let generation = session.generation
        guard !isDemo else {
            await resetDemoData()
            return
        }
        let appleAuthorizationCode = try await session.reauthenticateWithAppleBeforeDeletion()
        try session.checkGeneration(generation)
        nativePushGeneration += 1
        jobMonitoringTask?.cancel()
        jobMonitoringTask = nil
        pendingJobIDs.removeAll()
        try await api.deleteAccount(confirmation: confirmation, appleAuthorizationCode: appleAuthorizationCode)
        await deviceNotifications.clearAccount()
        try session.checkGeneration(generation)
        releaseDeviceNotifications(from: session.user?.id)
        notificationsEnabledOnDevice = false
        notificationPreferences = nil
        notificationError = nil
        if let userID = session.user?.id { cache.delete(userID: userID) }
        session.forceSignOut()
        parcels = []
    }

    /// Before the app switches servers (`AppStores.switchServer`). The parcels followed here without an account stop
    /// their notifications from this server and stay on its list, for a switch back; an account signs out, with its
    /// notifications; the widgets clear, and the store stops. When this server can't be told to
    /// send the device nothing more, or the sign-out fails, this throws and the app stays.
    func leaveServer() async throws {
        if !isDemo {
            nativePushGeneration += 1
            do {
                await device.alertsOff()
                guard !device.hasAlertsOn else { throw DeliveryAPIError.serviceFailed(503) }
                if session.isAuthenticated { try await takeTokensOffTheAccount() } else { _ = await settleNativePushRevocation() }
            } catch {
                // The app stays: signed up again as before.
                await refreshNotificationState()
                throw error
            }
        }
        if session.isAuthenticated, !isDemo { try await signOut() }
        retired = true
        listOpened = {}
        isActive = false
        pollingTask?.cancel()
        jobMonitoringTask?.cancel()
        downRetryTask?.cancel()
        refreshTask?.cancel()
        checkFollowTask?.cancel()
        checkTickTask?.cancel()
        clearDeliverySurfaces()
    }

    /// Sign out: the account's notifications go with it, those the device shows included. A session that ends without
    /// the person asking, expired or refused, leaves the ones shown.
    func signOut() async throws {
        let generation = session.generation
        nativePushGeneration += 1
        jobMonitoringTask?.cancel()
        jobMonitoringTask = nil
        pendingJobIDs.removeAll()
        if let token = AppDelegate.currentDeviceToken ?? UserDefaults.standard.string(forKey: forwardedTokenKey), !isDemo {
            await revokeNativePushToken(token)
        }
        // Once no more are sent, and even where the service refused the session just now, which ends this sign-out here.
        if !isDemo { await deviceNotifications.clearAccount() }
        try session.checkGeneration(generation)
        releaseDeviceNotifications(from: session.user?.id)
        notificationsEnabledOnDevice = false
        notificationPreferences = nil
        notificationError = nil
        if let userID = session.user?.id { cache.delete(userID: userID) }
        try await session.signOut()
    }

    /// An account leaves the device: its token goes with it, while the person's own on or off for this device stays.
    /// The device keeps whose notifications they were, so that account gets them back when it signs in again and
    /// another account is asked first.
    private func releaseDeviceNotifications(from account: UUID?) {
        PlatformApplication.shared.unregisterForRemoteNotifications()
        AppDelegate.clearDeviceToken()
        let defaults = UserDefaults.standard
        defaults.removeObject(forKey: forwardedTokenKey)
        if let account, defaults.bool(forKey: nativePushRegisteredKey), defaults.string(forKey: notificationOwnerKey) == nil {
            defaults.set(account.uuidString, forKey: notificationOwnerKey)
        }
        defaults.set(false, forKey: nativePushRegisteredKey)
    }

    /// An account the app signed out on its own, its session refused, took nothing off the service: its token is kept
    /// to take off, as after a Sign out that couldn't reach the service (`settleNativePushRevocation`).
    private func keepTokenLeftOnTheService() {
        let defaults = UserDefaults.standard
        let left = defaults.string(forKey: forwardedTokenKey)
            ?? (defaults.bool(forKey: nativePushRegisteredKey) ? AppDelegate.currentDeviceToken : nil)
        guard !isDemo, let left else { return }
        defaults.set(left, forKey: nativePushRevocationKey)
    }

    private var notificationOwner: UUID? {
        UserDefaults.standard.string(forKey: notificationOwnerKey).flatMap(UUID.init(uuidString:))
    }

    /// Reads what iOS says of notifications, and asks Apple for the token when they are allowed and on: an account's,
    /// or, without one, while a parcel is on its way.
    func refreshNotificationState() async {
        let generation = session.generation
        let status = await deviceNotifications.status()
        guard (try? session.checkGeneration(generation)) != nil else { return }
        noteNotificationStatus(status)
        guard configuration.appNotifications, NotificationDevicePolicy.shouldRegisterForRemoteNotifications(
            status: notificationStatus,
            optedOut: notificationsOptedOut
        ), !isGuest || device.hasParcelsOnTheirWay else { return }
        _ = await registerWithApple()
    }

    /// Brings the device back to Apple's service, only once the token an account left is off the service: that account's
    /// notifications would otherwise come in under another account, or with nobody signed in. While it can't be taken
    /// off, as with the service out of reach, the device waits: the app's next return tries again, and without an account
    /// the list's next answer does too.
    private func registerWithApple() async -> Bool {
        let generation = session.generation
        let settled = await settleNativePushRevocation()
        guard (try? session.checkGeneration(generation)) != nil else { return false }
        registrationWaits = !settled
        if settled { deviceNotifications.register() }
        return settled
    }

    /// The "off" that applies: a guest's, for the parcels followed without an account, or the account's.
    private var notificationsOptedOut: Bool {
        isGuest ? deviceAlertsOff : UserDefaults.standard.bool(forKey: notificationOptOutKey)
    }

    /// Publishes what iOS says, and whether notifications are on here: an account's once its token is registered, a
    /// guest's while allowed and not turned off, as their parcels are signed up as the token comes.
    private func noteNotificationStatus(_ status: UNAuthorizationStatus) {
        // Every foreground checks this; publish only what changed.
        if notificationStatus != status { notificationStatus = status }
        let enabled = NotificationDevicePolicy.isEnabled(
            isDemo: isDemo,
            status: status,
            optedOut: notificationsOptedOut,
            nativePushRegistered: isGuest || UserDefaults.standard.bool(forKey: nativePushRegisteredKey),
            demoNotificationsEnabled: UserDefaults.standard.bool(forKey: demoNotificationsKey)
        )
        if notificationsEnabledOnDevice != enabled { notificationsEnabledOnDevice = enabled }
        if !notificationStateLoaded { notificationStateLoaded = true }
    }

    /// Takes the device's token off the account signing out. When the service can't be reached, the token is kept
    /// until it is off (`settleNativePushRevocation`): it would otherwise still bring that account's notifications.
    func revokeNativePushToken(_ token: String) async {
        let defaults = UserDefaults.standard
        do {
            try await api.unregisterNativePushToken(token)
            if defaults.string(forKey: nativePushRevocationKey) == token { defaults.removeObject(forKey: nativePushRevocationKey) }
        } catch {
            defaults.set(token, forKey: nativePushRevocationKey)
        }
    }

    /// Settles a token the account that signed out could not take off the service, and says whether the device may
    /// register with Apple again. That account signing in again has its notifications back as its own. Another account
    /// takes the token over, which moves it to that account on the service, then takes it off; the service lets an
    /// account remove only its own tokens. Without an account signed in, the device takes it off itself.
    func settleNativePushRevocation() async -> Bool {
        // A removal without an account ends first: a late one could take the token off someone who signed in meanwhile.
        if let removal = leftTokenRemoval {
            let settled = await removal.value
            guard session.isAuthenticated else { return settled }
        }
        let defaults = UserDefaults.standard
        guard let token = defaults.string(forKey: nativePushRevocationKey) else { return true }
        guard !isDemo else { return false }
        guard session.isAuthenticated else { return await takeLeftTokenOff(token) }
        guard let user = session.user?.id else { return false }
        if notificationOwner == user {
            defaults.removeObject(forKey: nativePushRevocationKey)
            return true
        }
        do {
            _ = try await api.registerNativePushToken(token, installationID: installationID, language: localizer.language, sendTest: false)
            try await api.unregisterNativePushToken(token)
        } catch {
            return false
        }
        if defaults.string(forKey: nativePushRevocationKey) == token { defaults.removeObject(forKey: nativePushRevocationKey) }
        return true
    }

    /// Takes off the service, with nobody signed in, the token an account left there. A server from before it could be
    /// asked that refuses, and the token waits for the next account; the parcels followed here still get their
    /// notifications meanwhile. One out of reach, down or busy, or whose guard turned the app away (403), is asked again.
    private func takeLeftTokenOff(_ token: String) async -> Bool {
        let removal = Task { [configuration, transport, nativePushRevocationKey] in
            do {
                try await DeliveryAPIClient.forgetNativePushToken(token, configuration: configuration, transport: transport)
            } catch DeliveryAPIError.serviceFailed(let status) where (400..<500).contains(status) && status != 403 {
                return true
            } catch {
                return false
            }
            let defaults = UserDefaults.standard
            if defaults.string(forKey: nativePushRevocationKey) == token { defaults.removeObject(forKey: nativePushRevocationKey) }
            return true
        }
        leftTokenRemoval = removal
        defer { leftTokenRemoval = nil }
        return await removal.value
    }

    /// Takes the device's tokens off the account signed in, before this server stops being the one to notify it: the
    /// account's own, and one an account before could not take off (`settleNativePushRevocation`), moved while the
    /// relay, if any, can still move it. Throws while one is left on the service. With the relay off, that one can't
    /// be moved, and waits for the relay turned on again.
    private func takeTokensOffTheAccount() async throws {
        let defaults = UserDefaults.standard
        if let token = AppDelegate.currentDeviceToken ?? defaults.string(forKey: forwardedTokenKey) {
            try await api.unregisterNativePushToken(token)
        }
        // This account's own token from before it signed out offline is taken off, not kept as its own.
        if let left = defaults.string(forKey: nativePushRevocationKey), let user = session.user?.id, notificationOwner == user {
            try await api.unregisterNativePushToken(left)
            if defaults.string(forKey: nativePushRevocationKey) == left { defaults.removeObject(forKey: nativePushRevocationKey) }
        }
        guard configuration.appNotifications else { return }
        guard await settleNativePushRevocation() else { throw DeliveryAPIError.serviceFailed(503) }
    }

    func enableNotifications(language: AppLanguage) async throws -> Bool {
        guard configuration.appNotifications else { return false }
        DeliveryAnalytics.shared.action("notifications-enable", .started)
        var succeeded = false
        defer { DeliveryAnalytics.shared.action("notifications-enable", succeeded ? .success : .error) }
        let generation = session.generation
        notificationEnableInProgress = true
        defer {
            if (try? session.checkGeneration(generation)) != nil { notificationEnableInProgress = false }
        }
        // Without an account no welcome notification goes out, so none failed to.
        if isGuest {
            try await enableDeviceAlerts(language: language)
            succeeded = true
            return true
        }
        let granted = try await UNUserNotificationCenter.current().requestAuthorization(
            options: [.alert, .badge, .sound]
        )
        try session.checkGeneration(generation)
        await refreshNotificationState()
        try session.checkGeneration(generation)
        guard granted else {
            dismissNotificationInvitation()
            throw DeliveryAPIError.notificationsDenied
        }
        UserDefaults.standard.set(false, forKey: notificationOptOutKey)
        PlatformApplication.shared.registerForRemoteNotifications()
        if isDemo {
            UserDefaults.standard.set(true, forKey: demoNotificationsKey)
            notificationsEnabledOnDevice = true
            succeeded = true
            return true
        }
        guard let token = await waitForAPNSToken() else {
            throw DeliveryAPIError.pushTokenUnavailable
        }
        try session.checkGeneration(generation)
        let sent = try await api.registerNativePushToken(
            token,
            installationID: installationID,
            language: language,
            sendTest: true
        )
        try session.checkGeneration(generation)
        UserDefaults.standard.set(true, forKey: nativePushRegisteredKey)
        UserDefaults.standard.set(token, forKey: forwardedTokenKey)
        if let user = session.user?.id { UserDefaults.standard.set(user.uuidString, forKey: notificationOwnerKey) }
        notificationsEnabledOnDevice = true
        nativePushRegistrationFailed = false
        dismissNotificationInvitation()
        succeeded = true
        return sent
    }

    func disableNotifications() async throws {
        DeliveryAnalytics.shared.action("notifications-disable", .started)
        if isGuest {
            await disableDeviceAlerts()
            DeliveryAnalytics.shared.action("notifications-disable", .success)
            return
        }
        dismissNotificationInvitation()
        nativePushGeneration += 1
        let token = AppDelegate.currentDeviceToken ?? UserDefaults.standard.string(forKey: forwardedTokenKey)
        if let token, !isDemo { try await api.unregisterNativePushToken(token) }
        UserDefaults.standard.removeObject(forKey: forwardedTokenKey)
        PlatformApplication.shared.unregisterForRemoteNotifications()
        AppDelegate.clearDeviceToken()
        UserDefaults.standard.set(true, forKey: notificationOptOutKey)
        UserDefaults.standard.set(false, forKey: nativePushRegisteredKey)
        UserDefaults.standard.set(false, forKey: demoNotificationsKey)
        notificationsEnabledOnDevice = false
        await refreshNotificationState()
        DeliveryAnalytics.shared.action("notifications-disable", .success)
    }

    /// Turns Peek's relay on or off for this server, which can't notify the app itself (`PushRelay`). On, notifications
    /// start as on a server that sends them: those allowed and on sign up through the relay. Off, the server is first
    /// told to send this device nothing more, a token an account before left on it included, which only the relay
    /// can move; when it can't be, this throws and the relay stays on.
    func usePushRelay(_ on: Bool) async throws {
        let suffix = configuration.storageSuffix
        guard configuration.relayKey != nil, on != (configuration.pushRelay?.isOn == true) else { return }
        if on {
            PushRelay.choose(true, for: suffix)
            objectWillChange.send()
            await refreshNotificationState()
            return
        }
        if !isDemo {
            nativePushGeneration += 1
            do {
                if session.isAuthenticated { try await takeTokensOffTheAccount() } else { _ = await settleNativePushRevocation() }
                await device.alertsOff()
                guard !device.hasAlertsOn else { throw DeliveryAPIError.serviceFailed(503) }
            } catch {
                // Signed up again as before.
                await refreshNotificationState()
                throw error
            }
        }
        PushRelay.choose(false, for: suffix)
        UserDefaults.standard.removeObject(forKey: forwardedTokenKey)
        UserDefaults.standard.set(false, forKey: nativePushRegisteredKey)
        notificationsEnabledOnDevice = false
        objectWillChange.send()
    }

    var shouldInviteNotifications: Bool {
        configuration.appNotifications && !loading && errorMessage == nil && !authenticationRequired
            && NotificationInvitationPolicy.shouldPresent(
                isDemo: isDemo,
                // Without an account, only a parcel on its way has notifications to turn on.
                hasParcels: isGuest ? device.hasParcelsOnTheirWay : !parcels.isEmpty,
                status: notificationStateLoaded ? notificationStatus : nil,
                enabled: notificationsEnabledOnDevice,
                optedOut: notificationsOptedOut,
                dismissed: notificationInvitationDismissed,
                registering: NotificationDevicePolicy.isRegistering(
                    status: notificationStatus,
                    user: session.user?.id,
                    owner: notificationOwner,
                    failed: nativePushRegistrationFailed
                )
            )
    }

    func dismissNotificationInvitation() {
        guard !isDemo else { return }
        NotificationInvitationPreference.dismiss(for: session.user?.id)
        notificationInvitationDismissed = true
    }

    func loadNotificationPreferences() async {
        // Alerts belong to an account.
        guard !isGuest else { return }
        let saves = notificationPreferenceSaves
        let generation = session.generation
        do {
            let loaded = isDemo
                ? demo.notificationPreferences
                : try await api.notificationPreferences()
            // A save was answered meanwhile: its answer is the newer one.
            guard saves == notificationPreferenceSaves else { return }
            notificationPreferences = loaded
            notificationError = nil
        } catch {
            // An answer for the account before this one says nothing about this one.
            guard generation == session.generation, !error.isCancellation else { return }
            notificationError = localizer.errorMessage(error)
        }
    }

    /// Saves the events of `value` and clears the retired quiet hours. The delivery email and the display choices
    /// save on their own, so what `value` says of them is not sent.
    func saveNotificationPreferences(_ value: NotificationPreferences) async throws {
        let saved: NotificationPreferences
        if isDemo {
            var stored = demo.notificationPreferences
            stored.enabledStages = value.enabledStages
            stored.quietHoursStart = nil
            stored.quietHoursEnd = nil
            stored.timezone = value.timezone
            saved = demo.saveNotificationPreferences(stored)
        } else {
            saved = try await api.saveNotificationEvents(value.enabledStages)
        }
        settleNotificationPreferences(saved)
    }

    private func settleNotificationPreferences(_ saved: NotificationPreferences) {
        notificationPreferenceSaves += 1
        notificationPreferences = saved
        notificationError = nil
    }

    /// The account's delivery email, when the server can write to the address it signs in with.
    var deliveryEmail: DeliveryEmail? {
        DeliveryEmail(isDemo: isDemo, preferences: notificationPreferences, address: session.user?.email)
    }

    /// Switches the account's delivery email at once and apart from the preset: only the choice is sent, so events
    /// chosen elsewhere stay, and the server's answer becomes the state.
    func setEmailOnDelivery(_ enabled: Bool) async throws {
        // Nothing to switch in the demo, or while the server cannot email the account.
        guard deliveryEmail != nil else { return }
        settleNotificationPreferences(try await api.saveEmailOnDelivery(enabled))
    }

    /// Reads the preferences again without a word when that fails: what is loaded stays. The device may have moved
    /// meanwhile.
    private func refreshNotificationPreferences() async {
        let saves = notificationPreferenceSaves
        guard let loaded = try? await api.notificationPreferences(), saves == notificationPreferenceSaves else { return }
        if loaded == notificationPreferences { saveUnitsAndTimeZone() } else { notificationPreferences = loaded }
    }

    func forwardNativePushToken(_ token: String, language: AppLanguage) async {
        guard configuration.appNotifications, !isDemo,
              session.isAuthenticated,
              !notificationEnableInProgress,
              !UserDefaults.standard.bool(forKey: notificationOptOutKey),
              let user = session.user?.id,
              NotificationDevicePolicy.belongs(to: user, owner: notificationOwner) else { return }
        let generation = nativePushGeneration
        let sessionGeneration = session.generation
        do {
            _ = try await api.registerNativePushToken(
                token,
                installationID: installationID,
                language: language,
                sendTest: false
            )
            if generation != nativePushGeneration
                || !session.isAuthenticated
                || UserDefaults.standard.bool(forKey: notificationOptOutKey) {
                try? await api.unregisterNativePushToken(token)
                return
            }
            UserDefaults.standard.set(true, forKey: nativePushRegisteredKey)
            UserDefaults.standard.set(token, forKey: forwardedTokenKey)
            UserDefaults.standard.set(user.uuidString, forKey: notificationOwnerKey)
            notificationsEnabledOnDevice = session.isAuthenticated
            nativePushRegistrationFailed = false
            notificationError = nil
        } catch {
            guard sessionGeneration == session.generation, !error.isCancellation else { return }
            nativePushRegistrationFailed = true
            notificationError = localizer.errorMessage(error)
        }
    }

    /// The demo's list has no notice.
    private func list(hidden: Bool = false) async throws -> PackageListResponse {
        if isDemo { return PackageListResponse(packages: demo.list()) }
        let generation = session.generation
        let last = lastList.flatMap { $0.generation == generation ? $0 : nil }
        switch try await api.packageList(hidden: hidden, tag: last?.tag) {
        case .unchanged:
            guard let last else { throw DeliveryAPIError.invalidResponse }
            return last.read
        case .list(var read, let tag):
            read.packages = Self.keeping(parcels, in: read.packages)
            if generation == session.generation { lastList = tag.map { ListAnswer(generation: generation, tag: $0, read: read) } }
            return read
        }
    }

    /// Takes in what a read of the account's list says of its checks (`ParcelChecks`), and waits for their next moment.
    private func observeChecks(_ read: [Parcel]) {
        scheduleCheckTick(checks.observe(read, now: checkClock.now()))
    }

    /// This iPhone's own parcels as the list shows them, with the checks their last reads said were under way taken
    /// in, as the account's list's are.
    private func deviceList() -> [Parcel] {
        let list = device.list()
        observeChecks(list)
        return list
    }

    private func scheduleCheckTick(_ next: Date?) {
        if parcelChecks != checks.states { parcelChecks = checks.states }
        checkTickTask?.cancel()
        checkTickTask = next.map { moment in
            let clock = checkClock
            return Task { [weak self] in
                guard (try? await clock.sleep(moment)) != nil, !Task.isCancelled, let self else { return }
                self.checkTickTask = nil
                self.scheduleCheckTick(self.checks.tick(now: clock.now()))
            }
        }
    }

    /// A check the store follows (`followChecks`): until when, and whether its start is read too, as a refresh's or that
    /// of one still in the queue, and was seen.
    private struct FollowedCheck {
        let job: UUID
        var until: Date
        var fromStart = false
        var started = false
    }

    /// A refresh by hand waiting for its checks (`awaitRefresh`): those not seen ending yet, the first trouble one
    /// ended with, and how the read after the last one went.
    @MainActor private final class RefreshWait {
        var jobs: Set<UUID>
        var trouble: Error?
        var read: LoadOutcome?
        private var finished = false
        private var waiting: CheckedContinuation<Void, Never>?

        init(jobs: Set<UUID>) { self.jobs = jobs }

        func wait() async {
            guard !finished else { return }
            await withCheckedContinuation { waiting = $0 }
        }

        func finish() {
            guard !finished else { return }
            finished = true
            waiting?.resume()
            waiting = nil
        }
    }

    /// Follows the checks an opening of the apps brought forward (the list's `checking`), or a refresh by hand queued,
    /// every two seconds: an opening's for as long as its mark shows (`ParcelChecks.queuedFor` until it starts, then
    /// `giveUp`), a refresh's for `ParcelChecks.followRefresh`, as they take turns. It reads the list again as soon as some
    /// have ended, so their parcels settle within about two seconds rather than at the next poll, and as soon as one that
    /// waited its turn (`fromStart`) is first seen running, so its parcel shows it is being checked, or gives its carrier
    /// the time to answer. One read a poll at most. An error stops it: the next poll settles them. That read is no look at the parcels
    /// (`hidden`): the read that named the checks, or the refresh, was one already, or, from the Mac's menu bar, was none.
    private func followChecks(_ jobIDs: [UUID], for span: TimeInterval = ParcelChecks.giveUp, fromStart: Bool = false, refresh: Bool = false) {
        let until = checkClock.now().addingTimeInterval(span)
        for job in jobIDs {
            if let index = followedChecks.firstIndex(where: { $0.job == job }) {
                guard refresh else { continue }
                followedChecks[index].fromStart = true
                followedChecks[index].until = max(followedChecks[index].until, until)
            } else {
                followedChecks.append(FollowedCheck(job: job, until: until, fromStart: fromStart || refresh))
            }
        }
        guard checkFollowTask == nil, !followedChecks.isEmpty else { return }
        let generation = session.generation
        let clock = checkClock
        checkFollowTask = Task { [weak self] in
            do {
                while let self, !self.followedChecks.isEmpty {
                    try await clock.sleep(clock.now().addingTimeInterval(ParcelChecks.poll))
                    let now = clock.now()
                    self.followedChecks.removeAll { $0.until <= now }
                    let ids = self.followedChecks.prefix(20).map(\.job)
                    if ids.isEmpty { break }
                    let jobs: [SyncJobResponse]
                    do {
                        jobs = try await self.api.jobs(ids)
                    } catch DeliveryAPIError.rateLimited {
                        // Asked again at the next poll.
                        try self.session.checkGeneration(generation)
                        continue
                    }
                    try self.session.checkGeneration(generation)
                    await self.noteJobs(ids, jobs)
                }
            } catch {
                guard let self, !error.isCancellation, generation == self.session.generation else { return }
                self.followedChecks.removeAll()
                // A refresh waiting for its checks fails as the follow does.
                for wait in self.refreshWaits {
                    wait.trouble = wait.trouble ?? error
                    wait.finish()
                }
            }
            // A follow a sign-out cancelled leaves the next one's handle alone.
            guard let self, generation == self.session.generation, !Task.isCancelled else { return }
            self.checkFollowTask = nil
        }
    }

    /// Takes in what the server says of the jobs asked after: one it no longer knows has ended. Reads the list again once
    /// one ended or one that waited its turn started, then tells the refreshes whose checks have all ended, or one failed, how.
    private func noteJobs(_ asked: [UUID], _ jobs: [SyncJobResponse]) async {
        let answers = Dictionary(jobs.map { ($0.id, $0) }, uniquingKeysWith: { first, _ in first })
        var read = false
        for id in asked {
            let job = answers[id]
            if let status = job?.status, status == .queued || status == .running {
                if status == .running, let index = followedChecks.firstIndex(where: { $0.job == id }),
                   followedChecks[index].fromStart, !followedChecks[index].started {
                    followedChecks[index].started = true
                    followedChecks[index].until = max(followedChecks[index].until, checkClock.now().addingTimeInterval(ParcelChecks.giveUp))
                    read = true
                }
                continue
            }
            read = true
            followedChecks.removeAll { $0.job == id }
            for wait in refreshWaits where wait.jobs.contains(id) {
                wait.jobs.remove(id)
                // A check that failed, or whose source failed, fails the refresh, as it says why.
                if wait.trouble == nil, let job, job.status == .failed || (job.result?.errors ?? 0) > 0 {
                    wait.trouble = job.error.map(DeliveryAPIError.service) ?? DeliveryAPIError.refreshFailed
                }
            }
        }
        guard read else { return }
        let outcome = await loadAccountParcels(showSpinner: false, hidden: true)
        for wait in refreshWaits where wait.jobs.isEmpty || wait.trouble != nil {
            wait.read = wait.read ?? outcome
            wait.finish()
        }
    }

    /// Follows a refresh by hand's checks (`followChecks`) and waits for them, `ParcelChecks.slowAfter` from its ask at
    /// most: says how the read after the last one ended went. Throws the trouble a check ended with, or
    /// `refreshTimeout` once that wait is over: the checks go on, their parcels show it, and the follow reads the list
    /// as each starts and ends.
    private func awaitRefresh(_ jobIDs: [UUID], generation: UUID) async throws -> LoadOutcome {
        let clock = checkClock
        let deadline = clock.now().addingTimeInterval(ParcelChecks.slowAfter)
        let wait = RefreshWait(jobs: Set(jobIDs))
        refreshWaits.append(wait)
        defer { refreshWaits.removeAll { $0 === wait } }
        followChecks(jobIDs, for: ParcelChecks.followRefresh, refresh: true)
        let hold = Task {
            guard (try? await clock.sleep(deadline)) != nil else { return }
            wait.finish()
        }
        defer { hold.cancel() }
        await withTaskCancellationHandler {
            await wait.wait()
        } onCancel: {
            Task { @MainActor in wait.finish() }
        }
        try Task.checkCancellation()
        try session.checkGeneration(generation)
        if let trouble = wait.trouble { throw trouble }
        guard let read = wait.read else { throw DeliveryAPIError.refreshTimeout }
        return read
    }

    private func upsert(_ parcel: Parcel) {
        mutationRevision += 1
        if let index = parcels.firstIndex(where: { $0.id == parcel.id }) { parcels[index] = parcel }
        else { parcels.append(parcel) }
        persistCache()
    }

    private func persistCache() {
        guard let userID = session.user?.id else { return }
        cache.save(parcels, userID: userID)
    }

    /// The parcels on their way, the most pressing first, as the widget picks from them and a Mac's menu bar lists them.
    /// A copy no longer updated is none (`frozenOnTheirWay`).
    var nextDeliveries: [DeliveryWidgetParcel] {
        let frozen = frozenOnTheirWay
        return Self.nextDeliveries(of: parcels.filter { !frozen.contains($0.id) }, localizer: localizer)
    }

    /// `midnights` are those the details are also worded for, as the widgets show them while the app stays closed. Where
    /// the reader shows Peek AI (`peekAi`), its doubt on the carrier's date is a "?" after it: "expected tomorrow?".
    static func nextDeliveries(of parcels: [Parcel], localizer: Localizer, now: Date = Date(),
                               midnights: [Date] = [], peekAi: Bool = false) -> [DeliveryWidgetParcel] {
        let ordered = ParcelOrganizer.visible(
            parcels,
            query: "",
            status: .active,
            carrier: nil,
            sort: .standard,
            now: now
        )
        return ordered.map { parcel in
            var item = widgetParcel(parcel, localizer: localizer, now: now, midnights: midnights) {
                (localizer.parcelExpectedDay(parcel, peekAi: peekAi, now: $0), localizer.parcelExpectedDayAlone(parcel, peekAi: peekAi, now: $0))
            }
            // Where its line holds one or the other, a parcel the carrier has keeps its day, which says it is expected;
            // one not handed over yet keeps its stage, as a label's date often doesn't hold, and so does one that needs
            // the reader ("At customs"), which its day alone would read as on its way.
            if ![nil, .pending, .registered].contains(parcel.currentStage) && parcel.attention(now: now) == nil { item.dayAlone = true }
            return item
        }
    }

    /// The widgets' parcels: those on their way, then those delivered within the last day, the latest first. Their
    /// details are also worded for the next midnights.
    ///
    /// What the Parcels widget shows besides: where the app's list puts each parcel and which is its Next up, also for
    /// those midnights, the carrier shown, and the last steps of the first parcels. Whichever ends up alone in the widget
    /// is among them: one on its way comes first, and with none, the one delivered last stays longest and leads. Which
    /// parcels the list marks with the dot for new updates, `marking` as Settings has it, and Peek AI's words while they
    /// hold, or its "?" after a carrier's date it doubts, where Settings shows them (`peekAi`).
    static func widgetDeliveries(
        of parcels: [Parcel], localizer: Localizer, marking: Bool = true, peekAi: Bool = false, now: Date = Date()
    ) -> [DeliveryWidgetParcel] {
        let calendar = Calendar.current
        var transitions = Set(DeliveryWidgetDays.midnights(after: now))
        for parcel in parcels {
            // The end of a delivery round's day, at midnight on the carrier's clock: the parcel then waits among the
            // others. And the end of its round, which can be days later: the list then flags it for no update.
            for end in [parcel.deliveryRoundDayEnd, parcel.deliveryRoundEnd].compactMap({ $0 }) where end > now {
                transitions.insert(end)
            }
            for value in [parcel.expectedDelivery, parcel.carrierData?.expectedDeliveryFrom].compactMap({ $0 }) {
                guard let date = DateParser.deliveryDate(value) else { continue }
                for offset in -1...1 {
                    if let day = calendar.date(byAdding: .day, value: offset, to: calendar.startOfDay(for: date)), day > now {
                        transitions.insert(day)
                    }
                }
            }
        }
        let midnights = transitions.sorted()
        // Only those the widgets show are worded: most of a long list was delivered long ago.
        let recent = parcels.filter { parcel in
            parcel.isDelivered && parcel.currentEvent?.displayDate.map { DeliveryWidgetSelection.isShown(deliveredAt: $0, now: now) } == true
        }
        let delivered = ParcelOrganizer.visible(recent, query: "", status: .delivered, carrier: nil, sort: .updated, now: now)
            .compactMap { parcel -> DeliveryWidgetParcel? in
                guard let arrived = parcel.currentEvent?.displayDate else { return nil }
                var item = widgetParcel(parcel, localizer: localizer, now: now, midnights: midnights) {
                    (localizer.parcelCompletionDate(parcel, now: $0), nil)
                }
                item.deliveredAt = arrived
                return item
            }
        let ordered = DeliveryWidgetSelection.parcels(
            onTheWay: nextDeliveries(of: parcels, localizer: localizer, now: now, midnights: midnights, peekAi: peekAi),
            delivered: delivered, now: now
        )
        // A parcel's section doesn't depend on the others, and Next up is one on its way.
        let ids = Set(ordered.map(\.id))
        let shown = parcels.filter { ids.contains($0.id) }
        func sections(at date: Date) -> [UUID: String] {
            let pairs = ParcelOrganizer.sections(from: shown, now: date).flatMap { section in section.parcels.map { ($0.id, section.kind.rawValue) } }
            return Dictionary(pairs) { first, _ in first }
        }
        let section = sections(at: now)
        let next = ParcelOrganizer.nextDelivery(from: shown, now: now)?.id
        let sectionLater = midnights.map(sections(at:))
        let nextLater = midnights.map { ParcelOrganizer.nextDelivery(from: shown, now: $0)?.id }
        let byID = Dictionary(shown.map { ($0.id, $0) }) { first, _ in first }
        return ordered.enumerated().map { index, published in
            guard let parcel = byID[published.id] else { return published }
            var item = published
            item.section = section[item.id]
            item.nextUp = item.id == next
            item.carrierId = parcel.displayedCarrier.rawValue
            item.steps = index < DeliveryWidgetSelection.limit ? widgetSteps(parcel, localizer: localizer) : nil
            item.newUpdate = parcel.showsNewUpdate(marking: marking) ? true : nil
            item.peekAi = localizer.parcelPeekAiWords(parcel, shown: peekAi, now: now)
            if item.peekAi != nil, let ai = parcel.shownPeekAi(at: now) {
                item.peekAiUntil = ai.end(after: now)
                // The likeliest day's words hold until the midnight they change at: "Thu 3 Dec" becomes "tomorrow", then
                // "today", then goes.
                if localizer.peekAiCardLikely(ai, now: now) != nil, let likely = ai.likelyDay.flatMap(PeekAi.date(of:)),
                   let change = (-1...1).compactMap({ PeekAi.calendar.date(byAdding: .day, value: $0, to: likely) }).first(where: { $0 > now }) {
                    item.peekAiUntil = min(item.peekAiUntil ?? change, change)
                }
                // Apart from the carrier's date, as at the top of a whole medium widget, "unlikely" says "not today".
                let alone = localizer.peekAiCardWords(ai, estimate: nil, now: now)
                item.peekAiAlone = alone == item.peekAi ? nil : alone
            }
            let first = DeliveryWidgetWording(from: now, detail: item.detail, day: item.day, section: item.section, nextUp: item.nextUp)
            item.later = DeliveryWidgetDays.later(than: first, at: midnights) { midnight in
                let at = midnights.firstIndex(of: midnight) ?? 0
                let worded = published.worded(at: midnight)
                return DeliveryWidgetWording(from: midnight, detail: worded.detail, day: worded.day,
                                             section: sectionLater[at][item.id], nextUp: item.id == nextLater[at])
            }
            return item
        }
    }

    /// The parcel's last steps, latest first: the first rows of its page's history (`Parcel.journalEntries`), so another
    /// carrier's copy of a scan is none, as that history words them: when, the carrier's words, the place, else its town on
    /// the map, and the time. A country alone on the map is the end of a line drawn there, which its carrier never wrote.
    /// A delivery its owner marked is in its own words.
    private static func widgetSteps(_ parcel: Parcel, localizer: Localizer) -> [DeliveryWidgetStep]? {
        let steps = Array(parcel.journalEntries.lazy.compactMap { entry -> DeliveryWidgetStep? in
            let event = entry.event
            // A step dated by its day alone is on that day where the reader is.
            guard let at = event.displayDate else { return nil }
            let location = event.location?.trimmingCharacters(in: .whitespacesAndNewlines).nonEmpty
            return DeliveryWidgetStep(
                at: at,
                text: event.isMarked ? localizer.text("parcel.markedByYou") : localizer.eventWording(event, sentBack: parcel.wasSentBack),
                place: location.map { EventLocation.spoken($0, placed: event.place, written: event.writtenPlace, language: localizer.language) }
                    ?? event.place.flatMap { $0.precision == .city ? $0.name : nil },
                clock: event.showsTime ? localizer.clockTime(at) : ""
            )
        }.prefix(DeliveryWidgetSelection.steps))
        return steps.isEmpty ? nil : steps
    }

    /// `words` says when the parcel is expected or arrived, as of a moment, and that day alone where it is shorter.
    private static func widgetParcel(_ parcel: Parcel, localizer: Localizer, now: Date, midnights: [Date],
                                     words: (Date) -> (detail: String?, day: String?)) -> DeliveryWidgetParcel {
        func wording(at date: Date) -> DeliveryWidgetWording {
            let (detail, day) = words(date)
            return DeliveryWidgetWording(from: date, detail: detail ?? localizer.widgetStatus(parcel, now: date), day: day)
        }
        let first = wording(at: now)
        let roundEnd = parcel.isOnDeliveryRound(now: now) ? parcel.deliveryRoundDayEnd : nil
        var item = DeliveryWidgetParcel(
            id: parcel.id,
            label: parcel.label.nonEmpty ?? localizer.text("common.parcel"),
            carrier: CarrierCatalog.shared.info(for: parcel.displayedCarrier, language: localizer.language).displayName,
            trackingNumber: CarrierCatalog.format(parcel.trackingNumber, carrier: parcel.carrier),
            detail: first.detail,
            day: first.day,
            // Out for delivery on a round that is over, it waits among the others.
            isOutForDelivery: parcel.isOnDeliveryRound(now: now),
            roundEndsAt: roundEnd,
            // As the list's rows mark it, in transit again once its round's day is over.
            stage: widgetRowStage(parcel, localizer: localizer, now: now),
            named: parcel.label.nonEmpty != nil
        )
        item.afterRound = roundEnd.map { widgetRowStage(parcel, localizer: localizer, now: $0) }.flatMap { $0 == item.stage ? nil : $0 }
        item.later = DeliveryWidgetDays.later(than: first, at: midnights, wording(at:))
        return item
    }

    /// How a widget's row marks the parcel at `now` (`Parcel.widgetStage`).
    private static func widgetRowStage(_ parcel: Parcel, localizer: Localizer, now: Date) -> DeliveryWidgetStage {
        let stage = parcel.widgetStage(now: now)
        return DeliveryWidgetStage(
            status: localizer.widgetStatus(parcel, now: now), symbol: stage?.metadata.symbol ?? "shippingbox.fill",
            tint: ExperimentalPalette.tintHex(for: stage), short: localizer.widgetShortStatus(parcel, now: now)
        )
    }

    private func publishDeliveryWidget() {
        // The widgets are the new server's store's to fill once the app has left this one.
        guard !retired else { return }
        let snapshot: DeliveryWidgetSnapshot?
        if session.isAuthenticated || isGuest {
            // A copy no longer updated of a parcel on its way says nothing true about today.
            let frozen = frozenOnTheirWay
            snapshot = DeliveryWidgetSnapshot(
                generatedAt: Date(),
                languageCode: localizer.language.rawValue,
                parcels: carded(Self.widgetDeliveries(of: parcels.filter { !frozen.contains($0.id) },
                                                      localizer: localizer, marking: markNewUpdates, peekAi: showPeekAi))
            )
        } else {
            snapshot = nil
        }
        // Cards still being drawn come with the next publication, so that the widget reloads once for them.
        guard snapshot == nil || widgetPicturesTask == nil else { return }
        if let widgetTrucks {
            let carriers = Set((snapshot?.parcels ?? []).compactMap { $0.carrierId.map(CarrierID.init(rawValue:)) })
            DeliveryWidgetPictures.drawTrucks(carriers, drawn: &widgetTrucksDrawn, localizer: localizer, in: widgetTrucks)
        }

        // Reloads spend the widget's system budget; skip them when nothing it shows changed.
        let state = DeliveryWidgetState(
            languageCode: localizer.language.rawValue,
            parcels: snapshot?.parcels
        )
        guard state != publishedWidgetState else { return }
        publishedWidgetState = state
        deliveryWidgetStore?.setLanguageCode(localizer.language.rawValue)
        if let snapshot {
            _ = deliveryWidgetStore?.save(snapshot)
        } else {
            deliveryWidgetStore?.clearSnapshot()
        }
        if let widgetPictures { DeliveryWidgetPictures.sweep(keeping: snapshot?.parcels.compactMap(\.card) ?? [], in: widgetPictures) }
        for kind in DeliveryWidgetSharedStore.kinds { WidgetCenter.shared.reloadTimelines(ofKind: kind) }
    }

    /// Gives each of the first `DeliveryWidgetSelection.limit` parcels its card once the card's pictures are drawn, and
    /// starts drawing those that aren't. The widget shows the others as rows.
    private func carded(_ shown: [DeliveryWidgetParcel]) -> [DeliveryWidgetParcel] {
        guard let folder = widgetPictures else { return shown }
        var missing: [(parcel: Parcel, card: DeliveryWidgetCard)] = []
        let carded = shown.prefix(DeliveryWidgetSelection.limit).map { item in
            guard let parcel = parcels.first(where: { $0.id == item.id }) else { return item }
            let card = DeliveryWidgetPictures.card(for: parcel, localizer: localizer)
            guard DeliveryWidgetPictures.isDrawn(card, in: folder) else {
                if !widgetPicturesFailed.contains(card.pictures) { missing.append((parcel, card)) }
                return item
            }
            var item = item
            item.card = card
            return item
        }
        if !missing.isEmpty, widgetPicturesTask == nil {
            let distanceUnit = localizer.distanceUnit
            widgetPicturesTask = Task { [weak self, localizer] in
                let atlas = await WorldAtlas.bundled.value
                for (parcel, card) in missing {
                    guard await DeliveryWidgetPictures.draw(parcel, as: card, atlas: atlas, localizer: localizer, in: folder, distanceUnit: distanceUnit) else {
                        self?.widgetPicturesFailed.insert(card.pictures)
                        continue
                    }
                }
                self?.widgetPicturesTask = nil
                self?.publishDeliveryWidget()
            }
        }
        return carded + shown.dropFirst(DeliveryWidgetSelection.limit)
    }

    static func installationIdentifier(
        key: String = installationIDKey,
        defaults: UserDefaults = .standard
    ) -> UUID {
        if let raw = defaults.string(forKey: key), let value = UUID(uuidString: raw) {
            return value
        }
        let value = UUID()
        defaults.set(value.uuidString, forKey: key)
        return value
    }

    private func beginPolling() {
        guard !retired else { return }
        pollingTask?.cancel()
        pollingTask = Task { [weak self] in
            while !Task.isCancelled {
                try? await ListPolling.next()
                guard !Task.isCancelled, let self else { return }
                if self.isActive { await self.load(showSpinner: false) }
                if self.isActive, self.shopWaits.due() { await self.loadShopWaits() }
            }
        }
    }

    /// Brings the device's own parcels up to date, quietly: trouble leaves the list as it is. A round of notification
    /// requests cut short is tried again once its time comes.
    /// `only`: that parcel alone, read whatever the age of its answer.
    private func loadDeviceParcels(hidden: Bool = false, only id: UUID? = nil) async {
        let generation = session.generation
        var trouble: Error?
        var contacted = false
        do { contacted = try await device.refresh(all: serverDown != nil, only: id, read: hidden ? .hidden : .shown) } catch { trouble = error }
        guard generation == session.generation, isGuest, !retired else { return }
        // A round the service answered nothing says nothing of it; one that failed for it says it is down.
        if let down = trouble as? ServerDown { noteDown(down) } else if trouble == nil, contacted { noteUp() }
        if trouble == nil, contacted, registrationWaits { Task { await refreshNotificationState() } }
        listReadAt = device.lastCheckedAt
        if pendingMutations.isEmpty {
            let next = deviceList()
            if next != parcels { parcels = next } else { publishDeliveryWidget() }
        }
        await retryDeviceAlerts()
    }

    /// The server is down: no error, and a quiet retry, as soon as it asked for and at least once a minute. The edge
    /// is asked once whether the maintenance was announced, and until when, and again where the question was lost on
    /// the same line. A request that got no answer is asked again a second later before the notice shows, and others
    /// failing meanwhile wait for that one: the first requests after the app comes back can go out on a connection iOS
    /// closed while the app was suspended.
    /// `askedAgain`: the request was already sent again (`askingAgainIfUnanswered`), so the notice shows at once.
    private func noteDown(_ down: ServerDown, askedAgain: Bool = false) {
        if errorMessage != nil { errorMessage = nil }
        if authenticationRequired { authenticationRequired = false }
        if down.unanswered, !askedAgain, serverDown == nil {
            guard let since = unansweredSince else {
                unansweredSince = Date()
                askAgain(after: Maintenance.unansweredRecheck)
                return
            }
            if Date().timeIntervalSince(since) < Maintenance.unansweredRecheck { return }
        }
        // A request lost on its way says nothing of a maintenance something answered about before.
        let notice = down.notice ?? serverDown.flatMap { $0.unanswered ? nil : $0 } ?? down.told
        if serverDown != notice { serverDown = notice }
        if down.notice == nil, !askedEdge {
            askedEdge = true
            let generation = session.generation
            Task { [weak self, configuration = self.configuration, transport = self.transport] in
                let edge = await Maintenance.read(configuration: configuration, transport: transport)
                guard let self, self.session.generation == generation, let notice = self.serverDown else { return }
                if let edge {
                    let heard = notice.hearing(edge: edge)
                    if heard != notice { self.serverDown = heard }
                } else if down.unanswered {
                    self.askedEdge = false
                }
            }
        }
        askAgain(after: Maintenance.retryDelay(attempt: downRetries, retryAfter: down.retryAfter))
        downRetries += 1
    }

    private func askAgain(after delay: TimeInterval) {
        downRetryTask?.cancel()
        downRetryTask = Task { [weak self] in
            try? await Task.sleep(for: .seconds(delay))
            guard !Task.isCancelled, let self else { return }
            // Its wait is over: the answer that ends the retries (`noteUp`) must not cancel what this load asks next.
            self.downRetryTask = nil
            guard self.isActive else { return }
            await self.load()
        }
    }

    /// Sends a check asked for by hand again a second later, once, when it got no answer, as a read is
    /// (`noteDown`): the first requests after the app comes back can go out on a connection iOS closed while it was
    /// suspended. Not one that waited in vain on a slow line: the reader would wait as long again. The service takes a
    /// check asked for twice as one.
    @discardableResult
    private func askingAgainIfUnanswered<T>(_ send: () async throws -> T) async throws -> T {
        let asked = ContinuousClock.now
        do {
            return try await send()
        } catch let down as ServerDown where down.unanswered && ContinuousClock.now - asked < .seconds(Maintenance.closedConnection) {
            try await Task.sleep(for: .seconds(Maintenance.unansweredRecheck))
            return try await send()
        }
    }

    /// The server answered, the iPhone went offline or the account changed: the notice goes, and with it the retries.
    private func noteUp() {
        downRetryTask?.cancel()
        downRetryTask = nil
        downRetries = 0
        askedEdge = false
        unansweredSince = nil
        if serverDown != nil { serverDown = nil }
    }

    /// Asks again while the list is on screen: soon and a few times while a parcel waits for its carrier's first answer,
    /// after 1 s as an opened link is read, then at the pace of the signed-in list. The soon ones go on while iOS asks
    /// something over the app, as it does about notifications right after the first parcel is added.
    private func beginDevicePolling() {
        guard !retired else { return }
        pollingTask?.cancel()
        pollingTask = Task { [weak self] in
            var round = 0
            while !Task.isCancelled {
                guard let waiting = self?.device.isWaiting else { return }
                let soon = waiting && round < 8
                if soon { try? await Task.sleep(for: .seconds(min(10, pow(1.5, Double(round))))) } else { try? await ListPolling.next() }
                guard !Task.isCancelled, let self, self.isGuest else { return }
                round = soon ? round + 1 : 0
                if self.isActive || (soon && self.onScreen) { await self.loadDeviceParcels() }
            }
        }
    }

    /// The parcels followed on this iPhone before signing in join the account, under the names they had here, and
    /// archived or quiet as they were here (the claim says so), each time the account's list starts: at sign-in, at each launch and as an
    /// invitation comes or goes. The device lets go of each one the account now has. One whose link the service no
    /// longer has, as when it expired, stays here no longer updated, with its note and its files. One the account
    /// has no room for stays here, and the list says how many stayed once a sign-in, and again only
    /// when that number changes; a claim cut short says nothing, and one that had no answer goes again once the list is
    /// read (`bringTheRest`). Tests call it directly: the rest of a signed-in start asks the system for the notification
    /// settings, which a fresh simulator can hold for minutes.
    func claimDeviceParcels() async {
        claimCutShort = false
        guard let user = session.user else { return }
        let claims = device.claims
        let generation = session.generation
        var full = 0
        for start in stride(from: 0, to: claims.count, by: 20) {
            let batch = Array(claims[start..<min(start + 20, claims.count)])
            let response: ClaimParcelsResponse
            do {
                response = try await api.claimParcels(ClaimParcelsRequest(links: batch))
            } catch {
                // No answer came, or Peek is down. A refusal waits for the next launch.
                if generation == session.generation, error.isUnanswered || error.isCancellation || error is ServerDown { claimCutShort = true }
                return
            }
            guard generation == session.generation else { return }
            for result in response.results where result.outcome == .kept || result.outcome == .already {
                // The note went with the claim; its files follow, to the account's parcel.
                if let id = result.packageID { device.handOverNoteFiles(linkID: result.id, to: id, account: user.id) }
                // A delivery marked here is marked on the account's parcel. One that can't be stays unmarked: the claim goes on.
                if let id = result.packageID, device.markedDeliveredAt(linkID: result.id) != nil {
                    _ = try? await api.markDelivered(id: id)
                    guard generation == session.generation else { return }
                }
            }
            // A parcel the account has no room for stays on the device, and so does someone else's that it could not keep.
            device.release(Set(response.results.filter { $0.outcome == .kept || $0.outcome == .already }.map(\.id)))
            // One of this iPhone's own whose link is gone, as when it expired, stays too, with its note and its files,
            // no longer updated, for the reader to delete.
            device.freeze(Set(response.results.filter { $0.outcome == .unavailable && !device.isViewer(linkID: $0.id) }.map(\.id)))
            full += response.results.count { $0.outcome == .quota }
        }
        if LeftOnDeviceMemory.isNews(full, for: user.id) { leftOnDevice = LeftOnDevice(count: full) }
        // The files of notes kept in the account go after them, those that waited since an earlier start too.
        if await sendKeptNoteFiles() > 0, generation == session.generation { await load() }
    }

    /// The orders a guest kept on this iPhone join the account, oldest first, with their notes, shops, days and stages,
    /// each time its list starts, as the parcels do (`claimDeviceParcels`), or as one gets its number in Add. Each one kept
    /// leaves the device; one the account has no room for (409) stays here, for a later start to bring; any other failure
    /// stops until then: sent again soon, one whose answer was lost would be there twice. They count as moved, never as
    /// orders kept.
    func bringDeviceOrdersAlong() async {
        // One pass at a time: two would bring an order twice.
        while let movingOrders { await movingOrders.value }
        // With none, the account's list is asked for at once (`openList`).
        guard !deviceOrders.load().isEmpty else { return }
        let pass = Task {
            await moveDeviceOrders()
            movingOrders = nil
        }
        movingOrders = pass
        await pass.value
    }

    private func moveDeviceOrders() async {
        guard session.user != nil, !isDemo else { return }
        let generation = session.generation
        for order in deviceOrders.load() {
            guard let account = session.user?.id, let moved = try? await api.moveOrder(order) else { return }
            // Kept, it leaves the device even if the account changed meanwhile: it is in the account it went to.
            if moved.kept { deviceOrders.save(deviceOrders.load().filter { $0.id != order.id }) }
            // A line of a shop's pick list it was kept from follows it, and its number still turns it into a parcel.
            if let id = moved.id {
                shopImports.renumber(account, order: order.id, to: id)
                movedOrders[order.id] = id
            }
            guard generation == session.generation else { return }
        }
    }

    private func monitorJobs(_ jobIDs: [UUID]) {
        pendingJobIDs.formUnion(jobIDs)
        guard jobMonitoringTask == nil, !pendingJobIDs.isEmpty else { return }
        let generation = session.generation
        jobMonitoringTask = Task { [weak self] in
            guard let self else { return }
            while !Task.isCancelled, !self.pendingJobIDs.isEmpty {
                let current = Array(self.pendingJobIDs)
                do {
                    try await self.api.waitForJobs(current)
                    self.pendingJobIDs.subtract(current)
                    await self.load(showSpinner: false)
                } catch {
                    // Whoever stopped the wait has let its jobs and this task go.
                    guard (try? self.session.checkGeneration(generation)) != nil, !error.isCancellation else { return }
                    self.pendingJobIDs.subtract(current)
                    // A failed check says why on its parcel, read again here: the list's notice is for a list that can't be
                    // read. A lapsed sign-in signs out on its own.
                    await self.load(showSpinner: false)
                }
            }
            guard (try? self.session.checkGeneration(generation)) != nil else { return }
            self.jobMonitoringTask = nil
            if !self.pendingJobIDs.isEmpty { self.monitorJobs([]) }
        }
    }

    /// Reads the list once while the first check of a parcel without a carrier still runs: 10 seconds into it the server
    /// asks who delivers it. As the web's `readWhileChecking`.
    private func readWhileChecking(_ jobIDs: [UUID]) {
        let generation = session.generation
        Task { [weak self] in
            try? await Task.sleep(for: .milliseconds(10_500))
            guard let self, (try? self.session.checkGeneration(generation)) != nil,
                  !self.pendingJobIDs.isDisjoint(with: jobIDs) else { return }
            await self.load(showSpinner: false)
        }
    }

    /// The token Apple gives, waited for up to 8 seconds; nil as soon as Apple says it can give none (no network, a
    /// build without the push entitlement), so the reader is told at once instead of after the whole wait.
    private func waitForAPNSToken() async -> String? {
        if let existing = AppDelegate.currentDeviceToken { return existing }
        let failures = AppDelegate.deviceTokenFailures
        for _ in 0..<80 {
            try? await Task.sleep(for: .milliseconds(100))
            if let token = AppDelegate.currentDeviceToken { return token }
            if AppDelegate.deviceTokenFailures != failures { return nil }
        }
        return nil
    }
}

/// When a list on screen is read again: the parcels, and the friends' activity. Every 30 seconds while the app is in
/// front. On the Mac, Peek's window stays active behind other apps too: there, 5 minutes after the last read, or at
/// once as Peek comes back to the front, once 30 seconds have passed. A read every few minutes still counts as a look,
/// so the parcels keep their full schedule meanwhile.
@MainActor
enum ListPolling {
    static let interval: Duration = .seconds(30)
    static let behindInterval: Duration = .seconds(5 * 60)

    /// Waits until the list is due; throws when the task is cancelled.
    static func next() async throws {
        try await Task.sleep(for: interval)
        #if os(macOS)
        if !MacFront.isInFront { await MacFront.wait(upTo: behindInterval - interval) }
        try Task.checkCancellation()
        #endif
    }
}

/// How many of this iPhone's parcels an account was last told had stayed here for want of room, so that bringing them
/// along again at a launch, or as an invitation comes or goes, says nothing new. Signing out forgets it.
enum LeftOnDeviceMemory {
    private static func key(for userID: UUID) -> String { "sdt.leftOnDevice.v1.\(userID.uuidString)" }

    /// Whether `count` parcels staying here is news to the account: some stay, and not as many as it was last told.
    /// Remembers the count as told; none staying forgets it.
    static func isNews(_ count: Int, for userID: UUID, defaults: UserDefaults = .standard) -> Bool {
        let key = key(for: userID)
        let told = defaults.integer(forKey: key)
        guard count > 0 else {
            if told != 0 { defaults.removeObject(forKey: key) }
            return false
        }
        guard count != told else { return false }
        defaults.set(count, forKey: key)
        return true
    }

    static func forget(_ userID: UUID, defaults: UserDefaults = .standard) {
        defaults.removeObject(forKey: key(for: userID))
    }
}

/// The time zone this device last told an account, which its notifications, its reminders and its delivery email are
/// written in. The device tells it again only once its own zone is another one, so that of two devices in two zones the
/// account keeps the zone told last, whichever is opened. Signing out forgets it.
enum AccountTimeZone {
    private static func key(for userID: UUID) -> String { "sdt.accountTimeZone.v1.\(userID.uuidString)" }

    static func isNews(_ zone: String, for userID: UUID, defaults: UserDefaults = .standard) -> Bool {
        defaults.string(forKey: key(for: userID)) != zone
    }

    static func told(_ zone: String, to userID: UUID, defaults: UserDefaults = .standard) {
        defaults.set(zone, forKey: key(for: userID))
    }

    static func forget(_ userID: UUID, defaults: UserDefaults = .standard) {
        defaults.removeObject(forKey: key(for: userID))
    }
}

/// How the store reaches iOS for the notifications of the parcels this iPhone follows itself:
/// the permission, the question for it, the registration and the token. Tests answer for iOS.
struct DeviceNotificationAccess {
    var status: @MainActor () async -> UNAuthorizationStatus
    var request: @MainActor () async -> Void
    var register: @MainActor () -> Void
    var token: @MainActor () -> String?
    /// Takes the notifications of the account signed in off the device, and leaves those of the parcels it follows
    /// without one (`NativeRoute.isAccounts`).
    var clearAccount: @MainActor () async -> Void = {}

    static let system = DeviceNotificationAccess(
        status: { await UNUserNotificationCenter.current().notificationSettings().authorizationStatus },
        request: { _ = try? await UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .badge, .sound]) },
        register: { PlatformApplication.shared.registerForRemoteNotifications() },
        token: { AppDelegate.currentDeviceToken },
        clearAccount: {
            let center = UNUserNotificationCenter.current()
            let delivered = await center.deliveredNotifications()
            center.removeDeliveredNotifications(withIdentifiers: delivered.filter {
                NativeRoute.isAccounts(remoteNotification: $0.request.content.userInfo)
            }.map { $0.request.identifier })
        }
    )
}

/// What the widget displays; the snapshot's timestamp alone never needs a reload.
private struct DeliveryWidgetState: Equatable {
    let languageCode: String
    let parcels: [DeliveryWidgetParcel]?
}

private struct DemoExport: Encodable {
    let exportedAt: String
    let mode: String
    let packages: [Parcel]
}

/// The parcels followed here as a guest's file writes them, as the web's does: each as last shown, with its name, the
/// shop it came from, its link, when it was archived, and its private note with its files' names, then the orders still
/// waiting for a number, each with its shop, the day it was ordered and its stage, under the names an account's file
/// gives them. The owner keys stay out: a file passed around would let anyone forget the lookups or keep them.
struct DeviceExport: Encodable {
    let exportedAt: String
    let mode = "device"
    let packages: [Package]
    /// Left out when there are none.
    let orders: [Order]?

    struct Package: Encodable {
        let parcel: Parcel
        let link: URL?

        private enum Keys: String, CodingKey { case link, files }

        func encode(to encoder: any Encoder) throws {
            var shown = parcel
            // A file is no live view: the check under way stays out, and the note's files are named, not their bytes.
            shown.checkingSince = nil
            shown.checkingReason = nil
            shown.checkingQueued = nil
            shown.files = nil
            // The file goes round with the parcel's link: who it is for, where it was addressed to and who took it stay out.
            shown.carrierData?.receiverName = nil
            shown.carrierData?.receiverAddress = nil
            shown.carrierData?.signedBy = nil
            shown.carrierData?.signedByRecipient = nil
            try shown.encode(to: encoder)
            var container = encoder.container(keyedBy: Keys.self)
            try container.encodeIfPresent(link?.absoluteString, forKey: .link)
            let files = (parcel.files ?? []).map { File(name: $0.name, type: $0.contentType.rawValue, size: $0.size, added: $0.createdAt) }
            if !files.isEmpty { try container.encode(files, forKey: .files) }
        }
    }

    struct File: Encodable {
        let name: String
        let type: String
        let size: Int
        let added: String
    }

    /// An order as an account's file writes it, without its id: what it does not know is left out.
    struct Order: Encodable {
        let order: ParcelOrder

        private enum Keys: String, CodingKey {
            case label, note, stage
            case createdAt = "created_at", fromShop = "from_shop", orderedOn = "ordered_on", stageAt = "stage_at"
        }

        func encode(to encoder: any Encoder) throws {
            var container = encoder.container(keyedBy: Keys.self)
            try container.encode(order.label, forKey: .label)
            if let note = order.note { try container.encode(note, forKey: .note) } else { try container.encodeNil(forKey: .note) }
            try container.encode(order.createdAt, forKey: .createdAt)
            try container.encodeIfPresent(order.fromShop, forKey: .fromShop)
            try container.encodeIfPresent(order.orderedOn, forKey: .orderedOn)
            if let stage = order.stage {
                try container.encode(stage, forKey: .stage)
                try container.encodeIfPresent(order.stageAt, forKey: .stageAt)
            }
        }
    }
}

private extension Data {
    var hexadecimalString: String {
        map { String(format: "%02x", $0) }.joined()
    }
}

/// Encoding and writing happen on one serial queue, off the main thread and in
/// call order, so a sign-out's delete always runs after any earlier save.
private final class ParcelCache: @unchecked Sendable {
    private static let queue = DispatchQueue(label: "com.plhery.PeekDeliveryTracker.parcel-cache", qos: .utility)

    func save(_ parcels: [Parcel], userID: UUID) {
        Self.queue.async {
            do {
                // A check under way when the list was saved is long over: the saved list keeps none (`ParcelChecks`).
                let data = try JSONEncoder.deliveryTracker.encode(parcels.map(\.withoutCheck))
                try data.write(
                    to: try Self.fileURL(userID: userID),
                    options: [.atomic, .completeFileProtectionUntilFirstUserAuthentication]
                )
            } catch {
                Self.remove(userID: userID)
            }
        }
    }

    /// Waits for pending writes, so it returns the latest saved list.
    func load(userID: UUID) -> [Parcel]? {
        Self.queue.sync {
            guard let url = try? Self.fileURL(userID: userID), let data = try? Data(contentsOf: url) else { return nil }
            return (try? JSONDecoder.deliveryTracker.decode([Parcel].self, from: data))?.map(\.withoutCheck)
        }
    }

    func delete(userID: UUID) {
        Self.queue.async { Self.remove(userID: userID) }
    }

    /// Notes that the list was read from the server now, on the saved list's own file: it goes with it.
    func markRead(userID: UUID, at date: Date = Date()) {
        Self.queue.async {
            guard let url = try? Self.fileURL(userID: userID) else { return }
            try? FileManager.default.setAttributes([.modificationDate: date], ofItemAtPath: url.path(percentEncoded: false))
        }
    }

    /// When the saved list was last read from the server, or nil without one.
    func readAt(userID: UUID) -> Date? {
        Self.queue.sync {
            guard let url = try? Self.fileURL(userID: userID) else { return nil }
            return (try? FileManager.default.attributesOfItem(atPath: url.path(percentEncoded: false)))?[.modificationDate] as? Date
        }
    }

    private static func remove(userID: UUID) {
        guard let url = try? fileURL(userID: userID) else { return }
        try? FileManager.default.removeItem(at: url)
    }

    private static func fileURL(userID: UUID) throws -> URL {
        let manager = FileManager.default
        let directory = try manager.url(
            for: .applicationSupportDirectory,
            in: .userDomainMask,
            appropriateFor: nil,
            create: true
        ).appending(path: "ParcelCache", directoryHint: .isDirectory)
        try manager.createDirectory(at: directory, withIntermediateDirectories: true)
        return directory.appending(path: "\(userID.uuidString).json")
    }
}

final class DemoRepository {
    private let catalogKey = "sdt.native.demo.catalog.v2"
    private let placesKey = "sdt.native.demo.places.v1"
    private let key = "sdt.native.demo.parcels.v1"
    private let preferencesKey = "sdt.native.demo.preferences.v1"
    /// The language the saved demo text is written in; English when absent.
    private let languageKey = "sdt.native.demo.language.v1"
    private let defaults: UserDefaults
    private let language: () -> AppLanguage
    private let catalog: CarrierCatalog
    /// The photos and PDFs of the demo's notes, by parcel, on this device alone.
    let noteFiles: LocalNoteFiles

    init(defaults: UserDefaults = .standard, language: @escaping () -> AppLanguage = { AppLanguage.current },
         noteFiles: LocalNoteFiles = .demo, catalog: CarrierCatalog = .shared) {
        self.defaults = defaults
        self.language = language
        self.catalog = catalog
        self.noteFiles = noteFiles
    }

    var notificationPreferences: NotificationPreferences {
        guard let data = defaults.data(forKey: preferencesKey),
              let value = try? JSONDecoder.deliveryTracker.decode(NotificationPreferences.self, from: data)
        else { return Self.defaultPreferences }
        return value
    }

    func saveNotificationPreferences(_ value: NotificationPreferences) -> NotificationPreferences {
        defaults.set(try? JSONEncoder.deliveryTracker.encode(value), forKey: preferencesKey)
        return value
    }

    func list(now: Date = Date()) -> [Parcel] {
        let parcels = Self.withPeekAi(withFiles(load(now: now)).sorted { $0.createdAt > $1.createdAt }, now: now)
        #if DEBUG
        return ParcelCheckPreview.checking(DeliveryRequestPreview.asking(ImportChargesPreview.charging(parcels)))
        #else
        return parcels
        #endif
    }

    func add(_ request: CreatePackageRequest) throws -> Parcel {
        guard let carrier = request.carrier else { throw DeliveryAPIError.invalidResponse }
        var all = load()
        if let existing = all.first(where: { $0.trackingNumber == request.trackingNumber }) {
            throw DeliveryAPIError.duplicateTracking(existing.id)
        }
        let id = UUID()
        let now = DateParser.isoString(Date())
        let event = TrackingEvent(
            id: UUID(), packageID: id, stage: .pending,
            description: "Tracking added; the carrier has not announced it yet",
            location: nil, occurredAt: now
        )
        let parcel = Parcel(
            id: id,
            trackingNumber: request.trackingNumber,
            label: request.label ?? "",
            carrier: carrier,
            createdAt: now,
            expectedDelivery: nil,
            lastStatusText: nil,
            lastSyncedAt: now,
            syncStatus: .ok,
            syncError: nil,
            trackingURL: request.deliveryAddress.flatMap {
                catalog.addressLink(for: carrier, trackingNumber: request.trackingNumber, address: $0)
            } ?? request.trackingURL,
            dpdPostcode: request.dpdPostcode,
            phoneDigits: request.phoneDigits,
            carrierData: Self.startingCarrierData(request.trackingNumber, postcode: request.dpdPostcode, country: request.dpdPostcodeCountry),
            archivedAt: nil,
            notificationsMuted: false,
            trackingEvents: [event]
        )
        all.append(parcel)
        save(all)
        return parcel
    }

    func rename(id: UUID, label: String) throws -> Parcel {
        guard label.count <= 80 else { throw DeliveryAPIError.labelTooLong }
        return try update(id: id) { $0.label = label }
    }

    /// The demo keeps a note as an account does, with its files on this device.
    func setNote(id: UUID, note: String?) throws -> Parcel {
        try update(id: id) { $0.note = note?.trimmingCharacters(in: .whitespacesAndNewlines).nonEmpty.map(ParcelNoteText.clip) }
    }

    func addFile(id: UUID, _ file: PreparedNoteFile) throws -> Parcel {
        guard load().contains(where: { $0.id == id }) else { throw DeliveryAPIError.parcelMissing }
        try noteFiles.add(file, to: id.uuidString)
        return try update(id: id) { _ in }
    }

    func removeFile(id: UUID, fileID: UUID) throws -> Parcel {
        noteFiles.remove(Set(noteFiles.of(id.uuidString).filter { $0.id == fileID }.map(\.id)))
        return try update(id: id) { _ in }
    }

    /// The parcels with their notes' files, which are kept apart.
    private func withFiles(_ parcels: [Parcel]) -> [Parcel] {
        parcels.map { parcel in
            var filed = parcel
            filed.files = noteFiles.packageFiles(of: parcel.id.uuidString)
            return filed
        }
    }

    func changeCarrier(
        id: UUID,
        carrier: CarrierID,
        trackingURL: String?,
        deliveryAddress: DeliveryAddress? = nil,
        dpdPostcode: String?,
        dpdPostcodeCountry: String?,
        phoneDigits: String? = nil
    ) throws -> Parcel {
        // The history stays, as the service keeps it and the sheet says, while the new carrier is checked.
        try update(id: id) { parcel in
            parcel.carrier = carrier
            parcel.trackingURL = deliveryAddress.flatMap {
                catalog.addressLink(for: carrier, trackingNumber: parcel.trackingNumber, address: $0)
            } ?? trackingURL
            parcel.dpdPostcode = dpdPostcode
            parcel.phoneDigits = phoneDigits
            parcel.expectedDelivery = nil
            parcel.lastStatusText = nil
            parcel.lastSyncedAt = nil
            parcel.syncStatus = .pending
            parcel.syncError = nil
            parcel.carrierData = Self.startingCarrierData(parcel.trackingNumber, postcode: dpdPostcode, country: dpdPostcodeCountry)
        }
    }

    /// A parcel's carrier data as the service starts it: Swiss Post's handoff, and the country of a postcode from abroad.
    private static func startingCarrierData(_ trackingNumber: String, postcode: String?, country: String?) -> CarrierData? {
        var data = CarrierCatalog.supportsSwissPostHandoff(trackingNumber)
            ? CarrierData(activeTrackingCarrier: .aliexpress, swissPostReady: false) : CarrierData()
        if let postcode, let country { data.postcodeCountry = PostcodeCountry(postcode: postcode, country: country) }
        return data == CarrierData() ? nil : data
    }

    func setMuted(id: UUID, muted: Bool) throws -> Parcel {
        try update(id: id) { $0.notificationsMuted = muted }
    }

    func setEmailMuted(id: UUID, muted: Bool) throws -> Parcel {
        try update(id: id) { $0.emailMuted = muted }
    }

    func archive(id: UUID) throws {
        _ = try update(id: id) { $0.archivedAt = DateParser.isoString(Date()) }
    }

    func restore(id: UUID) throws -> Parcel {
        try update(id: id) { $0.archivedAt = nil }
    }

    /// Marks a made-up parcel delivered now, keeping a first mark, or takes the mark back.
    func setMarkedDelivered(id: UUID, _ marked: Bool) throws -> Parcel {
        try update(id: id) { $0.markedDeliveredAt = marked ? $0.markedDeliveredAt ?? DateParser.isoString(Date()) : nil }
    }

    func permanentlyDelete(id: UUID) throws {
        var all = load()
        guard all.contains(where: { $0.id == id }) else {
            throw DeliveryAPIError.parcelMissing
        }
        all.removeAll { $0.id == id }
        save(all)
    }

    func refreshAll() -> [Parcel] {
        let updated = load().map { advance($0) }
        save(updated)
        return Self.withPeekAi(updated.sorted { $0.createdAt > $1.createdAt }, now: Date())
    }

    func refresh(id: UUID) throws -> Parcel {
        try update(id: id) { $0 = advance($0) }
    }

    /// The parcel was opened: its made-up scan is news no more.
    func markSeen(id: UUID, newsAt: String? = nil) throws -> Parcel {
        try update(id: id) { parcel in
            guard let news = newsAt ?? parcel.newsAt, let mark = DateParser.date(news),
                  parcel.seenAt.flatMap(DateParser.date).map({ $0 < mark }) ?? true else { return }
            parcel.seenAt = news
        }
    }

    func reset() {
        defaults.removeObject(forKey: key)
        defaults.removeObject(forKey: preferencesKey)
        defaults.removeObject(forKey: languageKey)
        noteFiles.forgetAll()
    }

    /// The saved parcels with the demo's own text in the app's language. Names
    /// someone edited and text the demo did not write match nothing and stay.
    /// The saved parcels in the app's language; a first read seeds the samples at `now`.
    private func load(now: Date = Date()) -> [Parcel] {
        let parcels = saved(now: now)
        let target = language().rawValue
        let written = defaults.string(forKey: languageKey) ?? "en"
        guard written != target else { return parcels }
        let wanted = Self.catalog.translations[target] ?? [:]
        let english = Dictionary((Self.catalog.translations[written] ?? [:]).map { ($0.value, $0.key) }, uniquingKeysWith: { first, _ in first })
        func say(_ text: String) -> String {
            let original = english[text] ?? text
            return wanted[original] ?? original
        }
        let translated = parcels.map { parcel in
            var copy = parcel
            copy.label = say(parcel.label)
            copy.note = DemoNote.text(parcel.note, in: language())
            copy.lastStatusText = parcel.lastStatusText.map(say)
            copy.trackingEvents = parcel.trackingEvents.map { event in
                var scan = event
                scan.description = say(event.description)
                scan.location = event.location.map(say)
                return scan
            }
            copy.plannedEvents = parcel.plannedEvents?.map { planned in
                var step = planned
                step.description = say(planned.description)
                step.location = planned.location.map(say)
                return step
            }
            return copy
        }
        save(translated)
        defaults.set(target, forKey: languageKey)
        return translated
    }

    /// A simulated scan's text, said in the language the demo is written in.
    private func said(_ text: String) -> String {
        Self.catalog.translations[language().rawValue]?[text] ?? text
    }

    private func saved(now: Date = Date()) -> [Parcel] {
        if let data = defaults.data(forKey: key),
           let parcels = try? JSONDecoder.deliveryTracker.decode([Parcel].self, from: data) {
            if !defaults.bool(forKey: catalogKey) {
                let legacyNumbers = ["12345678901234", "993412345678901234", "1Z999AA10123456784", "RR123456785DE", "443412345678901234"]
                if parcels.contains(where: { legacyNumbers.contains($0.trackingNumber) }) {
                    let existing = Set(parcels.map(\.trackingNumber))
                    let upgraded = Self.withPlaces(parcels) + Self.seed().filter { !existing.contains($0.trackingNumber) }
                    save(upgraded)
                    return upgraded
                }
                defaults.set(true, forKey: catalogKey)
            }
            if !defaults.bool(forKey: placesKey) {
                // Demo parcels saved before scans had places get them from the same samples.
                let located = Self.withPlaces(parcels)
                save(located)
                return located
            }
            return parcels
        }
        let seeded = Self.seed(now: now)
        save(seeded)
        defaults.removeObject(forKey: languageKey)
        // The sample with a note gets its receipt and photo, drawn afresh.
        noteFiles.forgetAll()
        if let noted = seeded.first(where: { $0.trackingNumber == DemoNote.parcel }) {
            for file in DemoNote.files() { _ = try? noteFiles.add(file, to: noted.id.uuidString, now: now) }
        }
        return seeded
    }

    /// Peek AI is worked out when the parcels are shown, never kept.
    private func save(_ parcels: [Parcel]) {
        let kept = parcels.map { parcel in
            var copy = parcel
            copy.peekAi = nil
            // The notes' files are kept apart (`noteFiles`).
            copy.files = nil
            return copy
        }
        defaults.set(try? JSONEncoder.deliveryTracker.encode(kept), forKey: key)
        defaults.set(true, forKey: catalogKey)
        defaults.set(true, forKey: placesKey)
    }

    private static func withPlaces(_ parcels: [Parcel]) -> [Parcel] {
        var known: [String: EventPlace] = [:]
        for event in seed().flatMap(\.trackingEvents) {
            if let location = event.location, let place = event.place { known[location] = place }
        }
        for update in updates.values {
            if let location = update.location, let place = update.place { known[location] = place }
        }
        return parcels.map { parcel in
            var located = parcel
            located.trackingEvents = parcel.trackingEvents.map { event in
                guard event.place == nil, let location = event.location, let place = known[location] else { return event }
                var placed = event
                placed.place = place
                return placed
            }
            return located
        }
    }

    private func update(id: UUID, change: (inout Parcel) -> Void) throws -> Parcel {
        var all = load()
        guard let index = all.firstIndex(where: { $0.id == id }) else {
            throw DeliveryAPIError.parcelMissing
        }
        change(&all[index])
        save(all)
        return Self.withPeekAi(withFiles([all[index]]), now: Date())[0]
    }

    /// The samples that show Peek AI, by number, and what they show: `by_time` out for delivery, `by_day` with no date.
    private static let peekAiKinds: [String: String] = Dictionary(
        catalog.parcels.compactMap { sample in sample.peekAi.map { (sample.trackingNumber, $0) } }
    ) { first, _ in first }

    /// The share of a courier's deliveries in each hour of its day, from 08:00.
    private static let peekAiHours = [0.03, 0.07, 0.12, 0.16, 0.17, 0.14, 0.11, 0.09, 0.05, 0.03, 0.02, 0.01]

    /// The parcels as they are shown: the samples that show Peek AI say what it expects at `now`.
    static func withPeekAi(_ parcels: [Parcel], now: Date) -> [Parcel] {
        parcels.map { parcel in
            var shown = parcel
            shown.peekAi = peekAi(of: parcel, now: now)
            return shown
        }
    }

    /// What Peek AI says of a sample parcel that shows it, at `now`, in the shapes the server gives, as the web's demo
    /// works it out: out for delivery today, by 16:00 until then; on its way with no carrier date, by the third delivery
    /// day from today.
    static func peekAi(of parcel: Parcel, now: Date) -> PeekAi? {
        guard let kind = peekAiKinds[parcel.trackingNumber], let latest = parcel.currentEvent, !parcel.isArchived else { return nil }
        let calendar = Calendar.current
        if kind == PeekAiSays.byTime.rawValue {
            guard latest.stage == .outForDelivery, let out = DateParser.date(latest.occurredAt), calendar.isDate(out, inSameDayAs: now),
                  calendar.component(.hour, from: out) < 16, calendar.component(.hour, from: now) < 16 else { return nil }
            let local = DateFormatter()
            local.locale = Locale(identifier: "en_US_POSIX")
            local.calendar = Calendar(identifier: .gregorian)
            local.dateFormat = "yyyy-MM-dd'T'HH:mm:ssxxxxx"
            return PeekAi(
                says: .byTime, why: .outForDelivery, sure: 0.86, time: "16:00", outSince: local.string(from: out),
                hours: peekAiHours.enumerated().map { PeekAiHour(time: String(format: "%02d:00", 8 + $0.offset), share: $0.element) }
            )
        }
        guard parcel.expectedDelivery == nil, parcel.plannedEvents?.isEmpty ?? true,
              [.accepted, .inTransit, .customs].contains(latest.stage) else { return nil }
        // The next delivery days, from today; no courier comes on Sundays.
        var days: [String] = []
        var day = calendar.startOfDay(for: now)
        while days.count < 5 {
            if calendar.component(.weekday, from: day) != 1 { days.append(PeekAi.day(of: day)) }
            day = calendar.date(byAdding: .day, value: 1, to: day) ?? day.addingTimeInterval(86_400)
        }
        let chances = [0.04, 0.27, 0.41, 0.18, 0.06]
        return PeekAi(
            says: .byDay, why: .noDate, sure: 0.81, day: days[2],
            last: PeekAiStep(kind: latest.stage == .customs ? .customs : .scan, at: latest.occurredAt),
            days: days.enumerated().map { PeekAiDay(day: $0.element, p: chances[$0.offset]) }
        )
    }

    private func advance(_ parcel: Parcel) -> Parcel {
        guard parcel.isActive, let stage = parcel.currentStage, let next = Self.next(stage) else { return parcel }
        var copy = parcel
        let update = Self.updates[next] ?? ("Tracking updated", nil, nil)
        let timestamp = DateParser.isoString(Date())
        let description = said(update.description)
        copy.trackingEvents.append(TrackingEvent(
            id: UUID(), packageID: copy.id, stage: next,
            description: description, location: update.location.map(said), occurredAt: timestamp, place: update.place
        ))
        copy.lastSyncedAt = timestamp
        copy.lastStatusText = description
        // The made-up scan is news until the parcel is opened.
        copy.newsAt = timestamp
        copy.seenAt = copy.seenAt ?? copy.createdAt
        if CarrierCatalog.supportsSwissPostHandoff(copy.trackingNumber),
           [.inTransit, .customs, .outForDelivery, .delivered].contains(next) {
            copy.carrierData = CarrierData(activeTrackingCarrier: .swissPost, swissPostReady: true)
        }
        return Self.stillPlanned(copy)
    }

    /// The stages a parcel moves through in order, which tell how far its scans have come.
    private static let progress: [TrackingStage] = [.registered, .accepted, .inTransit, .outForDelivery, .delivered]

    /// The planned steps a demo parcel still shows once its scans move on, by the server's rule: none once it is
    /// delivered or returned, and none a scan is as late as or has come further than.
    static func stillPlanned(_ parcel: Parcel) -> Parcel {
        guard let planned = parcel.plannedEvents else { return parcel }
        var copy = parcel
        copy.plannedEvents = nil
        if parcel.trackingEvents.contains(where: { $0.stage == .delivered || $0.stage == .returned }) { return copy }
        let latest = parcel.trackingEvents.compactMap { DateParser.date($0.occurredAt) }.max()
        let reached = parcel.trackingEvents.compactMap { progress.firstIndex(of: $0.stage) }.max() ?? -1
        let kept = planned.filter { step in
            guard let date = DateParser.date(step.occurredAt) else { return false }
            if let latest, date <= latest { return false }
            guard let stage = progress.firstIndex(of: step.stage) else { return true }
            return stage >= reached
        }
        if !kept.isEmpty { copy.plannedEvents = kept }
        return copy
    }

    /// The scan each simulated refresh adds, placed where the server would place it.
    private static let updates: [TrackingStage: (description: String, location: String?, place: EventPlace?)] = {
        let zurich = EventPlace(latitude: 47.367, longitude: 8.55, precision: .city, country: "CH", name: "Zürich")
        let harkingen = EventPlace(latitude: 47.305, longitude: 7.821, precision: .city, country: "CH", name: "Härkingen")
        return [
            .registered: ("The sender created a shipping label", nil, nil),
            .accepted: ("Parcel accepted at the counter", "Zürich-Mülligen", zurich),
            .inTransit: ("Sorted at the parcel centre", "Härkingen", harkingen),
            .outForDelivery: ("With the courier for delivery today", "Your neighbourhood", nil),
            .delivered: ("Delivered to your letterbox", "Home", nil),
            .readyForPickup: ("Ready for pickup at your branch", "Post branch", nil),
            .exception: ("A problem is holding up the parcel", "Härkingen", harkingen),
        ]
    }()

    private static func next(_ stage: TrackingStage) -> TrackingStage? {
        switch stage {
        case .pending: .registered
        case .registered: .accepted
        case .accepted, .customs, .exception: .inTransit
        case .inTransit: .outForDelivery
        case .outForDelivery, .readyForPickup: .delivered
        case .failedAttempt: .readyForPickup
        case .delivered, .returned: nil
        }
    }

    private static let defaultPreferences = NotificationPreferences(
        enabledStages: [.registered, .accepted, .inTransit, .customs, .exception, .outForDelivery,
                        .failedAttempt, .readyForPickup, .delivered, .returned],
        quietHoursStart: nil,
        quietHoursEnd: nil,
        timezone: TimeZone.current.identifier
    )

    /// The sample parcels, in English, and each language's translation of their text.
    private struct Catalog: Decodable {
        struct Sample: Decodable {
            struct Event: Decodable {
                let stage: TrackingStage
                let hoursAgo: Double
                let description: String
                let location: String?
                let place: EventPlace?
            }
            let label: String
            let trackingNumber: String
            let carrier: CarrierID
            let expectedInDays: Int?
            let archivedHoursAgo: Double?
            let senderName: String?
            let pickupPoint: String?
            let weightKg: Double?
            let events: [Event]
            /// Steps the carrier wrote ahead, never scans; a negative `hoursAgo` is still to come.
            let plannedEvents: [Event]?
            /// What Peek AI shows of it, worked out when it is shown (`peekAi(of:now:)`).
            let peekAi: String?
        }
        let parcels: [Sample]
        let translations: [String: [String: String]]
    }

    private static let catalog: Catalog = {
        guard let url = Bundle.main.url(forResource: "DeliveryDemo", withExtension: "json"),
              let data = try? Data(contentsOf: url),
              let catalog = try? JSONDecoder().decode(Catalog.self, from: data) else { return Catalog(parcels: [], translations: [:]) }
        return catalog
    }()

    /// The sample parcels in English; `list()` writes them in the app's language.
    static func seed(now: Date = Date()) -> [Parcel] {
        func iso(_ hoursAgo: Double) -> String { DateParser.isoString(now.addingTimeInterval(-hoursAgo * 3_600)) }
        return catalog.parcels.map { sample in
            let id = UUID()
            let history = sample.events.map { event in
                TrackingEvent(id: UUID(), packageID: id, stage: event.stage,
                    description: event.description, location: event.location, occurredAt: iso(event.hoursAgo),
                    place: event.place)
            }
            let planned = sample.plannedEvents?.map { step in
                PlannedTrackingEvent(description: step.description, stage: step.stage, location: step.location,
                                     occurredAt: iso(step.hoursAgo))
            }
            let expected = sample.expectedInDays.flatMap { days in
                Calendar.current.date(byAdding: .day, value: days, to: now).map { ParcelOrganizer.dayKey($0) }
            }
            return Parcel(
                id: id, trackingNumber: sample.trackingNumber, label: sample.label, carrier: sample.carrier,
                createdAt: iso(sample.events.map(\.hoursAgo).max() ?? 0), expectedDelivery: expected,
                lastStatusText: history.sorted(by: { $0.occurredAt > $1.occurredAt }).first?.description,
                lastSyncedAt: iso(0.2), syncStatus: .ok, syncError: nil,
                trackingURL: nil, dpdPostcode: sample.carrier == .dpd ? "8000" : sample.carrier == .glsDe ? "80331" : nil,
                carrierData: sample.senderName == nil && sample.pickupPoint == nil && sample.weightKg == nil ? nil
                    : CarrierData(senderName: sample.senderName, pickupPoint: sample.pickupPoint, weightKg: sample.weightKg),
                archivedAt: sample.archivedHoursAgo.map(iso), notificationsMuted: false,
                trackingEvents: history, plannedEvents: planned
            )
        }.map { parcel in
            // One sample carries a private note; its files are drawn when the samples are first saved.
            guard parcel.trackingNumber == DemoNote.parcel else { return parcel }
            var noted = parcel
            noted.note = DemoNote.text[.en]
            return noted
        }
    }
}
