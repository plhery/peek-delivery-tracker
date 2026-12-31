package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.CarrierDetectionResponse
import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.ClaimParcelResultOutcome
import com.plhery.peekdeliverytracker.core.api.ClaimParcelLink
import com.plhery.peekdeliverytracker.core.api.ClaimParcelsRequest
import com.plhery.peekdeliverytracker.core.api.CreatePackageRequest
import com.plhery.peekdeliverytracker.core.api.CreatePackageRequestAddedBy
import com.plhery.peekdeliverytracker.core.api.CreatePackageRequestCarrierFrom
import com.plhery.peekdeliverytracker.core.api.CreatePackageResponse
import com.plhery.peekdeliverytracker.core.api.DeliveryAddress
import com.plhery.peekdeliverytracker.core.api.DeliveryPostcode
import com.plhery.peekdeliverytracker.core.api.EventPlacePrecision
import com.plhery.peekdeliverytracker.core.api.FromShop
import com.plhery.peekdeliverytracker.core.api.NotificationPreferences
import com.plhery.peekdeliverytracker.core.api.NotificationPreferencesClock
import com.plhery.peekdeliverytracker.core.api.NotificationPreferencesDistance
import com.plhery.peekdeliverytracker.core.api.PackageFile
import com.plhery.peekdeliverytracker.core.api.PackageListResponse
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.ParcelAlertPreset
import com.plhery.peekdeliverytracker.core.api.ParcelOrder
import com.plhery.peekdeliverytracker.core.api.PublicParcelResponse
import com.plhery.peekdeliverytracker.core.api.SameParcelRequestAnswer
import com.plhery.peekdeliverytracker.core.api.ShareParcelRequest
import com.plhery.peekdeliverytracker.core.api.ShopPause
import com.plhery.peekdeliverytracker.core.api.ShopReadingRequest
import com.plhery.peekdeliverytracker.core.api.SyncJobStatus
import com.plhery.peekdeliverytracker.core.api.SyncStatus
import com.plhery.peekdeliverytracker.core.api.TrackingStage
import java.io.File
import java.time.Duration
import java.time.Instant
import java.time.ZoneId
import java.util.Locale
import java.util.UUID
import kotlin.coroutines.CoroutineContext
import kotlin.coroutines.cancellation.CancellationException
import kotlin.math.pow
import kotlin.time.Duration.Companion.milliseconds
import kotlin.time.Duration.Companion.seconds
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.CoroutineStart
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.currentCoroutineContext
import kotlinx.coroutines.delay
import kotlinx.coroutines.ensureActive
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.drop
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.coroutines.withContext
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonNull
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.jsonObject

// From ParcelStore.swift: the parcels on screen, and everything done to them, for an account, the demo or this phone
// alone. The offline cache is in ParcelCache.kt and the demo's parcels in DemoRepository.kt.

/**
 * The phone's notifications as the store reaches them: UNUserNotificationCenter, UIApplication's registration and
 * AppDelegate's token on the iPhone. Called on the main thread; `currentDeviceToken` is set on the main thread too
 * (Firebase's callbacks come on others), and `authorizationStatus` never throws.
 *
 * On Android, the permission is POST_NOTIFICATIONS with NotificationManagerCompat, and the token Firebase Cloud
 * Messaging's, which the service sends through FCM (`/api/push/devices` and the parcels' app alerts say `fcm`).
 */
interface PushNotifications {
    /**
     * Whether this phone can receive pushes at all: not on Android in a build without Firebase Cloud Messaging's
     * settings. Without them nothing offers notifications, asks for the permission or tunes them, and a parcel's alerts
     * are its email.
     */
    val available: Boolean get() = true

    /** `notificationSettings().authorizationStatus`: `NotificationAuthorizationStatus.fromAndroid` reads it. */
    suspend fun authorizationStatus(): NotificationAuthorizationStatus

    /**
     * `requestAuthorization(options: [.alert, .badge, .sound])`: asks once, and says whether notifications may be
     * shown. From Android 13 the POST_NOTIFICATIONS request, from the activity on screen; on Android 12, which asks
     * nothing, whether the app's notifications are on. Throws when it cannot ask, as when no activity is on screen.
     */
    suspend fun requestAuthorization(): Boolean

    /**
     * Whether the phone asked before and was answered. iOS's status leaves `notDetermined` with the first answer, so the
     * question after a parcel comes to this phone without an account is asked once; Android 13 may ask a second time,
     * which `fromAndroid` leaves to the account's invitation and switch, and the guest's question skips it. False where
     * nothing is asked.
     */
    val answeredBefore: Boolean get() = false

    /**
     * `registerForRemoteNotifications()`: asks for this launch's token (`FirebaseMessaging.getInstance().token`) and
     * returns at once. When the token arrives, and on each `FirebaseMessagingService.onNewToken`, the app keeps it as
     * `currentDeviceToken` and then, on the main thread, calls `forwardNativePushToken` and `registerDeviceAlerts`
     * with its language, in that order, as the iPhone's app does with each APNs token. It calls both again when the
     * app's language changes.
     */
    fun registerForRemoteNotifications()

    /** `unregisterForRemoteNotifications()`: this phone hears no more pushes (`FirebaseMessaging.deleteToken()`). */
    fun unregisterForRemoteNotifications()

    /** AppDelegate's `currentDeviceToken`: the token this launch was given, kept in memory alone; nil until then. */
    val currentDeviceToken: String?

    /**
     * The address the service may hold for this phone, given this launch or not. F-Droid's build keeps its installation
     * token between launches until [unregisterForRemoteNotifications] forgets it, which the service never hears of, so
     * an account that leaves takes it off by this. Firebase's token is [currentDeviceToken]: deleting it ends it on the
     * service too.
     */
    val savedDeviceToken: String? get() = currentDeviceToken

    /**
     * AppDelegate's `deviceTokenFailures`: how many times this launch Firebase said it could give no token (no Google
     * Play services, no network). A wait for a token ends at the next one.
     */
    val deviceTokenFailures: Int get() = 0

    /** AppDelegate's `clearDeviceToken()`: forgets `currentDeviceToken`. */
    fun clearDeviceToken()

    /**
     * `DeviceNotificationAccess.clearAccount`: takes the notifications of the account signed in off the phone, and
     * leaves those of the parcels it follows without one.
     */
    fun clearAccountNotifications()
}

/**
 * WidgetKit's `WidgetCenter`: told that what the widget shows changed (DeliveryWidgetSharedStore holds it), so it
 * draws again. On Android an update of the app's Glance widgets.
 */
fun interface WidgetCenter {
    fun reloadTimelines(ofKind: String)
}

/**
 * Where an account's export is written for the share sheet: the iPhone's temporary folder. On Android a file in the
 * app's cache (`cacheDir/exports/<name>`, replacing one of the same name) that a FileProvider hands to the share
 * intent, written whole beside it, synced and renamed over it, as Swift's `.atomic` write: a half-written file is
 * never shared. Throws when it cannot be written.
 */
fun interface ExportFiles {
    suspend fun write(name: String, data: ByteArray): File
}

/**
 * How the store reaches the phone for the notifications of the parcels it follows itself: the permission, the
 * question for it, the registration and the token. Tests answer for the phone.
 */
class DeviceNotificationAccess(
    val status: suspend () -> NotificationAuthorizationStatus,
    val request: suspend () -> Unit,
    val register: () -> Unit,
    val token: () -> String?,
) {
    companion object {
        /**
         * `DeviceNotificationAccess.system`: the phone's own, whose question never fails the caller and is asked only
         * while it never was answered ([PushNotifications.answeredBefore]).
         */
        fun system(notifications: PushNotifications): DeviceNotificationAccess = DeviceNotificationAccess(
            status = { notifications.authorizationStatus() },
            request = { if (!notifications.answeredBefore) tryQuietly { notifications.requestAuthorization() } },
            register = { notifications.registerForRemoteNotifications() },
            token = { notifications.currentDeviceToken },
        )
    }
}

/**
 * The parcels on screen: an account's, the demo's, or those this phone follows without an account. Each change is
 * shown at once and kept for an offline launch; work begun for one account never lands in the next one's.
 *
 * Used from the main thread, as the iPhone's store is `@MainActor`; each `…Flow` publishes its property as it
 * changes. What the iPhone leaves to a `Task` runs in `scope`, the app's own on the main thread, which nothing cancels
 * while the app runs (the one `MainScope()` the application keeps and gives every store). Its dispatcher must not be
 * `Main.immediate`: a Swift `Task` starts once the code that made it has returned, never inside it. The store lives as
 * long as the process, as the iPhone's does: it never stops following the session's identity.
 *
 * `parcelsFlow` publishes a list once it is shown, and an equal list not at all, where the iPhone's `$parcels` sends the
 * next list before it is shown, on every assignment. A collector that compares what changed (the delivered postmark,
 * the open parcel kept on screen: ParcelListView's `onReceive(store.$parcels)`) keeps the last list it received and
 * compares the new one with that, never with `parcels`, which already holds the new one.
 *
 * The app makes one, as the iPhone's app makes its ParcelStore, from the session, the account's client and the
 * device's parcels it gives everything else. `defaults` is the standard UserDefaults stand-in, which also keeps the
 * demo's parcels; `deliveryWidgetStore` the preferences the widget reads;
 * `cacheFiles` the offline lists. `region` is the device's region, whose country an added parcel's lookup is hinted
 * with (`Resources.getSystem().configuration.locales[0]`, never `Locale.getDefault()`, which follows the app's
 * language); `analytics` counts the catalog's actions (`DeliveryAnalytics.shared.action`); `importCharges` is the
 * debug build's import charges setting for the demo (`ImportChargesPreview`), nil in a release build. `widgetPictures`
 * draws the widget's cards, as the iPhone's store does into its App Group; without it (the iPhone without an App Group,
 * and the tests) the widget shows words alone.
 */
class ParcelStore(
    val configuration: AppConfiguration,
    // Background delivery cleanup can outlive the screen that supplied the session.
    private val session: SessionStore,
    private val localizer: Localizer,
    private val api: DeliveryApiClient,
    private val device: DeviceParcels,
    private val defaults: UserDefaults,
    private val deliveryWidgetStore: DeliveryWidgetSharedStore,
    cacheFiles: ParcelCacheFiles,
    private val notifications: PushNotifications,
    private val widgetCenter: WidgetCenter,
    private val exportFiles: ExportFiles,
    private val region: () -> Locale,
    private val scope: CoroutineScope,
    private val deviceNotifications: DeviceNotificationAccess = DeviceNotificationAccess.system(notifications),
    private val widgetPictures: DeliveryWidgetArtist? = null,
    private val analytics: (event: String, outcome: DeliveryAnalytics.Outcome?) -> Unit = { _, _ -> },
    private val now: () -> Instant = AppClock::now,
    importCharges: () -> String? = { null },
    /** The server's notice at the top of the list, which goes with the account it was heard for. */
    private val appNotices: AppNotices? = null,
    /** Where the files of notes kept on this phone are read and written, off the main thread. */
    private val noteFileContext: CoroutineContext = Dispatchers.IO,
    /**
     * The orders without a number: a guest's, kept on this phone, give a number added to them their name and note, go
     * with Forget all, and join the account at each start of its list ([ParcelOrdersStore.bringAlong]).
     */
    private val orders: ParcelOrdersStore? = null,
    /**
     * Counts the parcels' check marks ([ParcelChecks]) with why each check ran (`opened` or `refresh`), as
     * `DeliveryAnalytics.shared.action(name, reason:)` does: without it they go to `analytics` without one.
     */
    private val countCheck: (event: String, reason: String?) -> Unit = { event, _ -> analytics(event, null) },
    /** Counts a guest's Add that failed, with why ([AddFailure]): without it, it goes to `analytics` without the reason. */
    private val countFailure: (event: String, reason: String) -> Unit = { event, _ -> analytics(event, DeliveryAnalytics.Outcome.Error) },
) {
    sealed class RefreshStart {
        data object Queued : RefreshStart()

        data class Completed(val result: RefreshResult) : RefreshStart()

        data object AlreadyRunning : RefreshStart()
    }

    /** How a check ended; a failure's message is shown as is. */
    sealed class RefreshResult {
        data object Updated : RefreshResult()

        data object Unchanged : RefreshResult()

        data object StillChecking : RefreshResult()

        data class Failed(val message: String) : RefreshResult()

        /** Shared with the web app's pull, refresh button and parcel check. */
        val messageKey: String
            get() = when (this) {
                Updated -> "app.refreshComplete"
                Unchanged -> "app.refreshUnchanged"
                StillChecking -> "app.refreshTimeout"
                is Failed -> "detail.checkFailed"
            }
    }

    /** How a background check of every parcel ended. */
    data class RefreshOutcome(val result: RefreshResult, val id: UUID = UUID.randomUUID())

    /** How many of the parcels followed on this phone before signing in stayed here, because the account was full. */
    data class LeftOnDevice(val count: Int, val id: UUID = UUID.randomUUID())

    /**
     * How a read of the account's list ended. `Skipped`: nothing was read or the answer was set aside, because a change
     * was made meanwhile, a newer read began or the account changed.
     */
    private sealed class LoadOutcome {
        data object Loaded : LoadOutcome()

        data class Failed(val message: String) : LoadOutcome()

        data object Skipped : LoadOutcome()
    }

    private val parcelsState = MutableStateFlow<List<Parcel>>(emptyList())
    private val loadingState = MutableStateFlow(false)
    private val refreshingState = MutableStateFlow(false)
    private val refreshOutcomeState = MutableStateFlow<RefreshOutcome?>(null)
    private val errorMessageState = MutableStateFlow<String?>(null)
    private val authenticationRequiredState = MutableStateFlow(false)
    private val usingCachedDataState = MutableStateFlow(false)
    private val notificationEnableInProgressState = MutableStateFlow(false)
    private val notificationStateLoadedState = MutableStateFlow(false)
    private val notificationInvitationDismissedState = MutableStateFlow(false)
    private val notificationStatusState = MutableStateFlow(NotificationAuthorizationStatus.NotDetermined)
    private val notificationsEnabledOnDeviceState = MutableStateFlow(false)
    private val notificationPreferencesState = MutableStateFlow<NotificationPreferences?>(null)
    private val deviceAlertPresetState = MutableStateFlow(
        defaults.string(forKey = NotificationDeviceKeys.ALERT_PRESET)?.let { ParcelAlertPreset.fromRawValue(it) },
    )
    private val notificationErrorState = MutableStateFlow<String?>(null)
    private val nativePushRegistrationFailedState = MutableStateFlow(false)
    private val undoParcelState = MutableStateFlow<Parcel?>(null)
    private val leftOnDeviceState = MutableStateFlow<LeftOnDevice?>(null)
    private val unlistedDeviceParcelsState = MutableStateFlow(0)
    private val frozenState = MutableStateFlow<Set<UUID>>(emptySet())
    private val serverDownState = MutableStateFlow<MaintenanceNotice?>(null)
    private val listReadAtState = MutableStateFlow<Instant?>(null)

    val parcelsFlow: StateFlow<List<Parcel>> = parcelsState.asStateFlow()
    val loadingFlow: StateFlow<Boolean> = loadingState.asStateFlow()
    val refreshingFlow: StateFlow<Boolean> = refreshingState.asStateFlow()
    val refreshOutcomeFlow: StateFlow<RefreshOutcome?> = refreshOutcomeState.asStateFlow()
    val errorMessageFlow: StateFlow<String?> = errorMessageState.asStateFlow()
    val authenticationRequiredFlow: StateFlow<Boolean> = authenticationRequiredState.asStateFlow()
    val usingCachedDataFlow: StateFlow<Boolean> = usingCachedDataState.asStateFlow()
    val notificationEnableInProgressFlow: StateFlow<Boolean> = notificationEnableInProgressState.asStateFlow()
    val notificationStateLoadedFlow: StateFlow<Boolean> = notificationStateLoadedState.asStateFlow()
    val notificationInvitationDismissedFlow: StateFlow<Boolean> = notificationInvitationDismissedState.asStateFlow()
    val notificationStatusFlow: StateFlow<NotificationAuthorizationStatus> = notificationStatusState.asStateFlow()
    val notificationsEnabledOnDeviceFlow: StateFlow<Boolean> = notificationsEnabledOnDeviceState.asStateFlow()
    val notificationPreferencesFlow: StateFlow<NotificationPreferences?> = notificationPreferencesState.asStateFlow()

    /**
     * The preset chosen on the Delivery updates page without an account, which every parcel this phone follows itself
     * is signed up with; null until one is chosen there, and each parcel keeps the one it was first given.
     */
    val deviceAlertPresetFlow: StateFlow<ParcelAlertPreset?> = deviceAlertPresetState.asStateFlow()
    private val markNewUpdates = AccountSwitch(MarkNewUpdatesChoice(defaults), { api.saveDisplayPreferences(markNewUpdates = it) }) {
        preferences, enabled -> preferences.copy(markNewUpdates = enabled)
    }
    private val showPeekAi = AccountSwitch(ShowPeekAiChoice(defaults), { api.saveDisplayPreferences(showPeekAi = it) }) {
        preferences, enabled -> preferences.copy(showPeekAi = enabled)
    }

    /** Whether cards mark their parcel's new updates (#72), "Dot on updated parcels" in Settings. */
    val markNewUpdatesFlow: StateFlow<Boolean> = markNewUpdates.choice.enabled

    /** Whether cards, pages and widgets show Peek AI's estimates, "Peek AI" in Settings. */
    val showPeekAiFlow: StateFlow<Boolean> = showPeekAi.choice.enabled
    val notificationErrorFlow: StateFlow<String?> = notificationErrorState.asStateFlow()

    /** The last try to register this phone's token, with Firebase or with the server, failed: the invitation offers it again. */
    val nativePushRegistrationFailedFlow: StateFlow<Boolean> = nativePushRegistrationFailedState.asStateFlow()
    val undoParcelFlow: StateFlow<Parcel?> = undoParcelState.asStateFlow()
    val leftOnDeviceFlow: StateFlow<LeftOnDevice?> = leftOnDeviceState.asStateFlow()

    /**
     * The server is down for maintenance: the list keeps what it shows under a calm notice instead of an error, and asks
     * again by itself until the server answers. Nothing signs out or forgets a parcel for it.
     */
    val serverDownFlow: StateFlow<MaintenanceNotice?> = serverDownState.asStateFlow()

    /**
     * When the list shown was last read from the server: kept on the account's saved list, and a guest's parcels' last
     * answer. Nil when this phone never read it.
     */
    val listReadAtFlow: StateFlow<Instant?> = listReadAtState.asStateFlow()

    /**
     * Whether [parcels] are all there are, archived ones too, so that one missing was deleted: an account's once read from
     * the service since it opened, not those this phone saved; a guest's while each link it keeps has its parcel.
     */
    val listIsWhole: Boolean
        get() = when {
            isDemo -> true
            isGuest -> device.unlistedCount == 0
            else -> session.isAuthenticated && listReadAt != null && !showingSavedParcels && !usingCachedData
        }

    /**
     * Signed out, the parcels of this phone's own kept by their key alone, their saved copy lost and not read again yet
     * ([DeviceParcels.unlistedCount]): Settings offers Forget all for them too, and counts them. Taken each time the
     * list is set, the same list again included.
     */
    val unlistedDeviceParcelsFlow: StateFlow<Int> = unlistedDeviceParcelsState.asStateFlow()

    /**
     * Signed out, the parcels whose copy the service forgot ([isFrozen]). A copy freezes without changing its parcel, so
     * the list stays equal and only this tells the screen. Taken each time the list is set, before the list itself.
     */
    val frozenFlow: StateFlow<Set<UUID>> = frozenState.asStateFlow()

    /**
     * What each of the account's parcels shows while a check its opening or a refresh by hand brought forward runs
     * ([ParcelChecks]): only those that show something.
     */
    val parcelChecksFlow: StateFlow<Map<UUID, ParcelCheck>> get() = checks.states

    /** `objectWillChange`, for what no flow publishes: the postcodes this phone suggests. */
    val objectWillChange = PassthroughSignal()

    var parcels: List<Parcel>
        get() = parcelsState.value
        private set(value) {
            takeFrozen(value)
            parcelsState.value = value
            takeUnlistedDeviceParcels()
            if (!holdingDeliverySurfaces) publishDeliverySurfaces()
        }

    /** [frozenFlow] for [list]: also when the list stays equal, as a copy freezes without changing its parcel. */
    private fun takeFrozen(list: List<Parcel>) {
        frozenState.value = if (isGuest) list.filter { device.isFrozen(it.id) }.mapTo(HashSet()) { it.id } else emptySet()
    }

    private fun takeUnlistedDeviceParcels() {
        unlistedDeviceParcelsState.value = if (isGuest) device.unlistedCount else 0
    }

    var loading: Boolean
        get() = loadingState.value
        private set(value) {
            loadingState.value = value
        }

    var refreshing: Boolean
        get() = refreshingState.value
        private set(value) {
            refreshingState.value = value
        }

    var refreshOutcome: RefreshOutcome?
        get() = refreshOutcomeState.value
        private set(value) {
            refreshOutcomeState.value = value
        }

    var errorMessage: String?
        get() = errorMessageState.value
        private set(value) {
            errorMessageState.value = value
        }

    var authenticationRequired: Boolean
        get() = authenticationRequiredState.value
        private set(value) {
            authenticationRequiredState.value = value
        }

    var usingCachedData: Boolean
        get() = usingCachedDataState.value
        private set(value) {
            usingCachedDataState.value = value
        }

    var serverDown: MaintenanceNotice?
        get() = serverDownState.value
        private set(value) {
            serverDownState.value = value
        }

    var listReadAt: Instant?
        get() = listReadAtState.value
        private set(value) {
            listReadAtState.value = value
        }

    var notificationEnableInProgress: Boolean
        get() = notificationEnableInProgressState.value
        private set(value) {
            notificationEnableInProgressState.value = value
        }

    var notificationStateLoaded: Boolean
        get() = notificationStateLoadedState.value
        private set(value) {
            notificationStateLoadedState.value = value
        }

    var notificationInvitationDismissed: Boolean
        get() = notificationInvitationDismissedState.value
        private set(value) {
            notificationInvitationDismissedState.value = value
        }

    var notificationStatus: NotificationAuthorizationStatus
        get() = notificationStatusState.value
        private set(value) {
            notificationStatusState.value = value
        }

    var notificationsEnabledOnDevice: Boolean
        get() = notificationsEnabledOnDeviceState.value
        private set(value) {
            notificationsEnabledOnDeviceState.value = value
        }

    var notificationPreferences: NotificationPreferences?
        get() = notificationPreferencesState.value
        private set(value) {
            notificationPreferencesState.value = value
            // An account's choices about the list's mark (#72) and Peek AI follow it here from its other devices.
            value?.markNewUpdates?.let(markNewUpdates::follow)
            value?.showPeekAi?.let(showPeekAi::follow)
            saveUnitsAndTimeZone()
        }

    var notificationError: String?
        get() = notificationErrorState.value
        private set(value) {
            notificationErrorState.value = value
        }

    private var nativePushRegistrationFailed: Boolean
        get() = nativePushRegistrationFailedState.value
        set(value) {
            nativePushRegistrationFailedState.value = value
        }

    var undoParcel: Parcel?
        get() = undoParcelState.value
        set(value) {
            undoParcelState.value = value
        }

    /** News for the list to say once, and then set back to null: the account had no room for some of this phone's parcels. */
    var leftOnDevice: LeftOnDevice?
        get() = leftOnDeviceState.value
        set(value) {
            leftOnDeviceState.value = value
        }

    private val demo = DemoRepository(defaults, { localizer.language }, now, importCharges)
    private val demoShares = DemoParcelShares(defaults)
    private val shareNotes = ParcelShareNotes(defaults)
    private val cache = ParcelCache(cacheFiles)
    private var pollingTask: Job? = null
    private var jobMonitoringTask: Job? = null
    private var refreshTask: Job? = null

    /**
     * The checks an opening or a refresh by hand brought forward, each followed until when, and the read that follows
     * them ([followChecks]).
     */
    private val followedChecks = LinkedHashMap<UUID, FollowedCheck>()
    private var checkFollowTask: Job? = null
    private var checkTickTask: Job? = null
    private val checks = ParcelChecks { event, reason -> countCheck(event, reason) }

    /**
     * A followed check: until when, and whether its start is read too, as a refresh's or that of one still in the queue
     * (`started` once it was seen running).
     */
    private class FollowedCheck(var until: Instant, val fromStart: Boolean) {
        var started = false
    }

    /**
     * The reads the follow of the checks makes and a refresh's own take turns: one started while the other is on its
     * way would set it aside ([loadAccountParcels]), and the refresh would say it is still checking once all are done.
     */
    private val checkReads = Mutex()

    /** While the server is down: how many quiet retries ran, the next one, and whether `/maintenance.json` was asked. */
    private var downRetries = 0
    private var downRetryTask: Job? = null
    private var askedEdge = false

    /** Where a request that got no answer while the notice was not shown stands (`noteDown`). */
    private enum class Recheck { Idle, Waiting, Sent }
    private var recheck = Recheck.Idle

    /** Optimistic changes in flight; a list loaded meanwhile could undo them on screen. */
    private val pendingMutations = mutableSetOf<UUID>()

    /**
     * A reopened account shows its saved list at once. Until the service confirms it, the widget keeps what it last
     * showed.
     */
    private var holdingDeliverySurfaces = false
    private var showingSavedParcels = false
    private var cacheCurrent = false
    private var publishedWidgetState: DeliveryWidgetState? = null

    /** The cards whose pictures could not be drawn, by the name of their pictures, and the drawing under way. */
    private val widgetPicturesFailed = mutableSetOf<String>()
    private var widgetPicturesTask: Job? = null

    // A Set in Swift, whose order is its own each launch; here the order the jobs were queued in.
    private val pendingJobIds = LinkedHashSet<UUID>()

    /** Swift's `isActive`: the app is in front. */
    private var appActive = true

    /** When a notification last had each link's parcel read ([readNotifiedLink]). */
    private val notifiedReads = mutableMapOf<String, Instant>()
    private val identityObservation: AutoCloseable
    private var cacheOwnerId: UUID? = null

    /**
     * The last list the server gave, with the ETag that names it: asked with it, an unchanged list comes back without its
     * parcels, and is this one. In memory only, and never for another sign-in.
     */
    private class ListAnswer(val generation: UUID, val tag: String, val read: PackageListResponse)
    private var lastList: ListAnswer? = null

    /** The read of the list as the app opens ([openList]), while it is on its way, and an account's once it is in too. */
    private class OpeningRead(val generation: UUID, val revision: Int, val began: Instant) {
        var read: Job? = null
        var isIn = false
    }
    private var openingRead: OpeningRead? = null

    /** The list was read as the app opened or came back, or could not be: what can wait for it has the line now. */
    var listOpened: () -> Unit = {}

    /**
     * Whether the claim of the parcels kept on this phone had no answer ([claimDeviceParcels]): it goes again once the
     * list has been read ([bringTheRest]).
     */
    private var claimCutShort = false
    private var mutationRevision = 0
    private var loadSequence = 0

    /**
     * The `seen_at` the account's parcels were last marked with on this phone (#72), until a read of the list brings
     * one as late: opening a parcel leaves a read in flight to land, with the later of the two.
     */
    private val seenHere = mutableMapOf<UUID, String>()
    private var nativePushGeneration = 0
    private val settlingNativePushRevocation = Mutex()

    /** Counts saved preferences: the answer to a read that began before a save is older than it. */
    private var notificationPreferenceSaves = 0

    /**
     * The clock, units and time zone sent with the account's preferences and not yet kept, so a server that does not keep
     * them is not asked again and again.
     */
    private var unitsSent: String? = null

    /** Each server knows this device by its own id ([AppConfiguration.storageSuffix]). */
    private val installationId: UUID = installationIdentifier(defaults, installationIdKey + configuration.storageSuffix)
    private val notificationOptOutKey = NotificationDeviceKeys.OPT_OUT
    private val nativePushRegisteredKey = "sdt.notificationsNativePushRegistered.v1"
    private val notificationOwnerKey = NotificationDeviceKeys.OWNER
    /** Kept per server ([AppConfiguration.storageSuffix]): a token left on one server is taken off that one. */
    private val nativePushRevocationKey = NotificationDeviceKeys.REVOCATION + configuration.storageSuffix
    private val demoNotificationsKey = NotificationDeviceKeys.DEMO

    init {
        NotificationDevicePolicy.repairAccountChangeOptOut(defaults)
        NotificationDevicePolicy.carryDeviceAlertsOff(defaults)
        cacheOwnerId = session.user?.id
        listReadAt = if (session.isGuest) device.lastCheckedAt else null
        notificationInvitationDismissed = invitationDismissed()
        identityObservation = session.identityChanges.sink { resetForSessionChange() }
        // The delivery email writes a time and a distance as the app does: those chosen in Settings go to the account.
        scope.launch { combine(localizer.use24HourTimeFlow, localizer.distanceUnitFlow) { _, _ -> }.drop(1).collect { saveUnitsAndTimeZone() } }
    }

    /** Whether the list was this phone's own before the session changed ([showsDeviceList]). */
    private var deviceListShown = showsDeviceList

    private fun resetForSessionChange() {
        val reopening = session.reopeningSavedAccount
        // Between a guest's list and the sign-in over it the list, the widget's and its shortcut's, stay as they were.
        val sameList = deviceListShown && showsDeviceList
        deviceListShown = showsDeviceList
        pollingTask?.cancel()
        pollingTask = null
        jobMonitoringTask?.cancel()
        jobMonitoringTask = null
        refreshTask?.cancel()
        refreshTask = null
        checkFollowTask?.cancel()
        checkFollowTask = null
        checkTickTask?.cancel()
        checkTickTask = null
        followedChecks.clear()
        notifiedReads.clear()
        checks.forget()
        noteUp()
        appNotices?.heard(null)
        pendingMutations.clear()
        pendingJobIds.clear()
        seenHere.clear()
        markNewUpdates.saving = 0
        showPeekAi.saving = 0
        unitsSent = null
        nativePushGeneration += 1
        // Nobody was signed in: the phone's parcels left to read go to the account instead ([claimDeviceParcels]).
        if (cacheOwnerId == null) openingRead?.read?.cancel()
        cacheOwnerId?.let { owner ->
            cache.delete(owner)
            // The words its links carried leave the device with the account.
            shareNotes.forgetAll()
            // So does what it answered about its parcels.
            ParcelFeedbackMemory(defaults, now).forgetAll()
            // The next sign-in hears again about the parcels its account had no room for.
            LeftOnDeviceMemory.forget(owner, defaults)
            AccountTimeZone.forget(owner, defaults)
            keepNativePushTokenToRevoke()
            releaseDeviceNotifications(from = owner)
        }
        cacheOwnerId = session.user?.id
        notificationInvitationDismissed = invitationDismissed()
        mutationRevision += 1
        loadSequence += 1
        lastList = null
        openingRead = null
        holdingDeliverySurfaces = reopening
        cacheCurrent = false
        val saved = if (reopening) session.user?.let { cache.load(it.id) } else null
        showingSavedParcels = saved != null
        // Open on content: the saved list, or the demo box, instead of an empty frame.
        parcels = saved ?: if (session.isDemo) demo.list() else if (showsDeviceList) deviceList() else emptyList()
        listReadAt = if (saved != null) session.user?.let { cache.readAt(it.id) } else if (session.isGuest) device.lastCheckedAt else null
        // On screen without a check, its parcels show one the first read brings a moment later.
        saved?.let(::observeChecks)
        undoParcel = null
        leftOnDevice = null
        loading = session.isAuthenticated && parcels.isEmpty()
        refreshing = false
        errorMessage = null
        authenticationRequired = false
        usingCachedData = false
        notificationPreferences = null
        notificationError = null
        notificationEnableInProgress = false
        notificationsEnabledOnDevice = false
        nativePushRegistrationFailed = false
        notificationStateLoaded = false
        notificationStatus = NotificationAuthorizationStatus.NotDetermined
        if (!reopening && !sameList) clearDeliverySurfaces()
    }

    val isDemo: Boolean
        get() = session.isDemo

    /** Nobody is signed in: the parcels are the ones this phone follows itself. */
    val isGuest: Boolean
        get() = session.isGuest

    /**
     * The parcels this phone follows without an account, which the counting id's sighting carries: the list for a
     * guest; signed in, those the account could not keep.
     */
    val followedHere: Int
        get() = if (isGuest) parcels.size else device.count

    /** Whether tracking without an account works at all: a build without a server only has its demo. */
    val tracksWithoutAccount: Boolean
        get() = configuration.mode == AppConfiguration.Mode.Api

    /**
     * The postcodes given before, for Add and Change carrier to suggest: the delivery postcode saved in Settings, the
     * account's or this phone's, then the parcels' own, then the ones this phone remembers from lookups without an account.
     */
    val givenPostcodes: List<GivenPostcode>
        get() = GivenPostcode.candidates(
            parcels, device.postcodes.entries, saved = DeliveryPostcodeSetting.given(deliveryPostcode, hasAccount || keepsDevicePostcode),
        )

    /** Signed in to an account, not the demo nor a guest: what Settings' delivery postcode needs. */
    private val hasAccount: Boolean
        get() = session.isAuthenticated && !isGuest && !isDemo

    /** A guest on a server: Settings' delivery postcode is this phone's own ([PostcodeMemory.delivery]). */
    private val keepsDevicePostcode: Boolean
        get() = isGuest && tracksWithoutAccount

    /**
     * The delivery postcode saved in Settings: the account's, as last read or saved, or a guest's that this phone keeps;
     * none for the demo.
     */
    val deliveryPostcode: DeliveryPostcode?
        get() = if (keepsDevicePostcode) device.postcodes.delivery else notificationPreferences?.deliveryPostcode?.takeIf { hasAccount }

    /** The delivery postcode this phone keeps from a guest's Settings, signed in or not. */
    val devicePostcode: DeliveryPostcode?
        get() = device.postcodes.delivery

    /**
     * Saves the account's delivery postcode, or clears it (null), alone, and the server's answer becomes the
     * preferences the app reads. A guest's stays on this phone, and its links learn it with their next request. Nothing
     * to save for the demo.
     */
    suspend fun saveDeliveryPostcode(postcode: DeliveryPostcode?) {
        if (keepsDevicePostcode) {
            objectWillChange.send()
            device.postcodes.keepDelivery(postcode)
            return
        }
        if (!hasAccount) return
        val generation = session.generation
        val saved = api.saveDeliveryPostcode(postcode)
        if (generation != session.generation) return
        settleNotificationPreferences(saved)
    }

    /** This phone stops suggesting the postcode, for every carrier. */
    fun forgetPostcode(postcode: String) {
        objectWillChange.send()
        device.postcodes.forget(postcode)
    }

    /**
     * `typed`: the number as typed, its dashes and spaces kept, which both services read beside it when it differs.
     * `country`: the country to ask the carriers for, picked on the Add sheet; else the device's.
     */
    suspend fun detectCarrier(trackingNumber: String, typed: String? = null, country: String? = null): CarrierDetectionResponse {
        if (isGuest) return device.detect(trackingNumber, typed, country)
        return api.detectCarrier(trackingNumber, typed, country)
    }

    val activeCount: Int
        get() = parcels.count { it.isActive }

    val isSynchronizing: Boolean
        get() = parcels.any { it.syncStatus == SyncStatus.Pending || it.syncStatus == SyncStatus.Syncing }

    /** The widget again, as after a change of language. */
    fun refreshDeliverySurfaces() {
        publishDeliverySurfaces()
    }

    /**
     * The widgets' days are worded for the midnights of the time zone the app published them in: in a new zone, the
     * app words them again and reloads the widgets, which also place their redraws at the new midnights.
     */
    fun timeZoneChanged() {
        publishedWidgetState = null
        if (!holdingDeliverySurfaces) publishDeliverySurfaces()
    }

    fun clearDeliverySurfaces() {
        deliveryWidgetStore.setLanguageCode(localizer.language.rawValue)
        deliveryWidgetStore.clearSnapshot()
        publishedWidgetState = null
        widgetPictures?.let { DeliveryWidgetPictures.sweep(keeping = emptyList(), it.folder) }
        widgetCenter.reloadTimelines(DeliveryWidgetSharedStore.kind)
    }

    suspend fun start() {
        pollingTask?.cancel()
        jobMonitoringTask?.cancel()
        jobMonitoringTask = null
        pendingJobIds.clear()
        val generation = session.generation
        if (errorMessage != null) errorMessage = null
        if (authenticationRequired) authenticationRequired = false
        if (usingCachedData) usingCachedData = false
        if (!session.isAuthenticated) {
            if (loading) loading = false
            if (!isGuest) {
                if (parcels.isNotEmpty()) parcels = emptyList()
                settleNativePushRevocation()
                return
            }
            openList(showSpinner = false)
            if (!stillCurrent(generation)) return
            beginDevicePolling()
            // What the phone allows decides whether the list invites it to notifications; a phone without pushes has none.
            if (notifications.available) refreshNotificationState()
            if (!stillCurrent(generation)) return
            resumeDeviceAlerts()
            return
        }
        if (!isDemo) {
            val moving = device.claims.isNotEmpty()
            claimDeviceParcels()
            // A list asked for before they had all moved into the account may lack some.
            if (moving) openingRead = null
            if (!stillCurrent(generation)) return
            // On a line that gave no answer the orders wait with the parcels, rather than hold the list back as long again.
            if (!claimCutShort) bringOrdersAlong()
        }
        if (!stillCurrent(generation)) return
        openList(showSpinner = true)
        if (!isDemo) sendNoteFilesAfterTheList(generation)
        if (!stillCurrent(generation)) return
        refreshNotificationState()
        if (!stillCurrent(generation)) return
        if (!isDemo) {
            loadNotificationPreferences()
            if (!stillCurrent(generation)) return
            beginPolling()
        }
    }

    /**
     * The files of the notes brought along, and those that could not go last time, follow the list, which reads them
     * again once some have arrived.
     */
    private fun sendNoteFilesAfterTheList(generation: UUID) {
        if (device.noteFiles?.sending?.isNotEmpty() != true) return
        scope.launch {
            if (sendKeptNoteFiles() > 0 && stillCurrent(generation)) load(showSpinner = false)
        }
    }

    fun setActive(active: Boolean) {
        val returning = active && !appActive
        appActive = active
        // A request on its way as the app leaves the front may never be answered: the return asks again.
        if (!active) openingRead = null
        // A request left without an answer as the app went away is asked again on its return, as a new one.
        if (returning && serverDown == null) recheck = Recheck.Idle
        // A parcel whose first answer may have come meanwhile is asked about soon again, not at the list's pace.
        if (returning && isGuest && device.isWaiting) beginDevicePolling()
        if (active && session.isAuthenticated) {
            scope.launch {
                refreshNotificationState()
                openList(showSpinner = false)
            }
            // The launch loads the preferences itself. A return reads them again: the email can be switched off
            // outside the app, from a link in an email.
            if (returning && !isDemo) scope.launch { refreshNotificationPreferences() }
        } else if (active && isGuest) {
            // A token to take off the service first may wait on a slow network; the list doesn't wait for it.
            if (notifications.available) scope.launch { refreshNotificationState() }
            scope.launch { openList(showSpinner = false) }
        } else if (active) {
            scope.launch { settleNativePushRevocation() }
        }
    }

    suspend fun load(showSpinner: Boolean = false) {
        if (isGuest) {
            loadDeviceParcels()
            return
        }
        loadAccountParcels(showSpinner)
        bringTheRest()
        tellForgotten()
    }

    /**
     * The parcels kept on this phone that a lost line held back as the account's list started join the account, and the
     * orders after them, as soon as the list is read, rather than at the next launch: until then the reader misses them.
     */
    private suspend fun bringTheRest() {
        if (!claimCutShort || !session.isAuthenticated || isDemo) return
        if (errorMessage != null || serverDown != null || recheck != Recheck.Idle) return
        val generation = session.generation
        val parcelsHere = device.claims.size
        claimDeviceParcels()
        if (!stillCurrent(generation)) return
        if (!claimCutShort) bringOrdersAlong()
        if (!stillCurrent(generation) || device.claims.size == parcelsHere) return
        // The opening read's list lacks them.
        openingRead = null
        loadAccountParcels(showSpinner = false)
        sendNoteFilesAfterTheList(generation)
    }

    /** The orders kept on this phone join the account ([ParcelOrdersStore.bringAlong]). */
    private suspend fun bringOrdersAlong() {
        val user = session.user ?: return
        val generation = session.generation
        orders?.bringAlong(OrdersOwner.Account(user.id)) { session.generation == generation }
    }

    /**
     * A notification about a parcel this phone follows through its link came in, or was `opened`: that parcel is read at
     * once, however fresh its last answer, so the list, its page and the widget say what the notification said rather
     * than what was read up to 5 minutes before it. A plain read, as the list's own: no check is asked for, and one that
     * came in while the app is away reads out of sight (`hidden=true`). Two notifications about one link within
     * [NOTIFIED_READ_GAP], one that came in and was then opened, read it once.
     */
    suspend fun readNotifiedLink(linkId: String, opened: Boolean = false) {
        if (!isGuest) return
        val id = device.parcelId(linkId) ?: return
        val at = now()
        val last = notifiedReads[linkId]
        if (last != null && !at.isBefore(last) && at.isBefore(last.plusSeconds(NOTIFIED_READ_GAP))) return
        notifiedReads[linkId] = at
        loadDeviceParcels(only = id, hidden = !opened && !appActive)
    }

    /**
     * Reads the list as the app opens, the account's or the phone's own parcels. A launch and the app coming to the front
     * each ask for it, at about the same moment: the second waits for the first one's read, or takes the account's list it
     * brought, rather than ask for the same list again. A read that failed is asked again.
     */
    private suspend fun openList(showSpinner: Boolean) {
        // One begun long before may be a launch's in the background, held with the app: it may never be answered.
        val reading = openingRead?.takeIf {
            it.generation == session.generation && it.revision == mutationRevision && now().timeIntervalSince(it.began) in 0.0..5.0
        }
        if (reading != null) {
            if (showSpinner && parcels.isEmpty() && !loading && !reading.isIn) loading = true
            reading.read?.join()
        } else {
            val opening = OpeningRead(session.generation, mutationRevision, now())
            openingRead = opening
            // In the store's own scope: a launch cut short takes no read away from the one that waits for it. It begins
            // here and now: what the main thread has to draw first would hold its request back.
            val read = scope.launch(start = CoroutineStart.UNDISPATCHED) {
                if (isGuest) loadDeviceParcels() else opening.isIn = loadAccountParcels(showSpinner) == LoadOutcome.Loaded
                if (openingRead === opening && !opening.isIn) openingRead = null
                listOpened()
            }
            opening.read = read
            read.join()
        }
        bringTheRest()
        tellForgotten()
    }

    /**
     * What was forgotten on this phone before signing in, while the service couldn't be told, is told now rather than at
     * the sign-out's first refresh.
     */
    private suspend fun tellForgotten() {
        if (session.isAuthenticated && !isDemo) tryQuietly { device.tellForgotten() }
    }

    /** Reads the account's list and says how the read ended, so a refresh compares parcels only with a list it read. */
    private suspend fun loadAccountParcels(showSpinner: Boolean): LoadOutcome {
        if (!session.isAuthenticated) return LoadOutcome.Skipped
        val generation = session.generation
        val revision = mutationRevision
        val ownerId = session.user?.id
        loadSequence += 1
        val sequence = loadSequence
        if (showSpinner && parcels.isEmpty() && !loading) loading = true
        try {
            val read = list()
            session.checkGeneration(generation)
            if (revision != mutationRevision || sequence != loadSequence || pendingMutations.isNotEmpty()) return LoadOutcome.Skipped
            holdingDeliverySurfaces = false
            showingSavedParcels = false
            val next = keeping(parcels, seenAsHere(read))
            observeChecks(read)
            val changed = next != parcels
            if (changed) {
                parcels = next
            } else {
                // An unchanged poll re-renders nothing; the widget still updates if its wording changed, such as
                // "tomorrow" becoming "today".
                publishDeliverySurfaces()
            }
            if ((changed || !cacheCurrent) && ownerId != null) {
                cache.save(next, ownerId)
                cacheCurrent = true
            }
            val readAt = now()
            ownerId?.let { cache.markRead(it, readAt) }
            listReadAt = readAt
            noteUp()
            if (errorMessage != null) errorMessage = null
            if (authenticationRequired) authenticationRequired = false
            if (usingCachedData) usingCachedData = false
            return LoadOutcome.Loaded
        } catch (error: Exception) {
            if (!stillCurrent(generation) || revision != mutationRevision || sequence != loadSequence ||
                error is CancellationException
            ) {
                return LoadOutcome.Skipped
            }
            // The next ask tries again, rather than take the opening read's list.
            openingRead = null
            val message = localizer.errorMessage(error)
            if (error is ServerDown) {
                noteDown(error)
            } else {
                // The phone is offline, or Peek answered: the list never says it is down for maintenance beside that.
                noteUp()
                if (errorMessage != message) errorMessage = message
                val expired = error is DeliveryApiError.AuthenticationExpired
                if (authenticationRequired != expired) authenticationRequired = expired
            }
            val cached = if (parcels.isEmpty() && ownerId != null) cache.load(ownerId) else null
            if (cached != null) {
                observeChecks(cached)
                parcels = cached
                listReadAt = ownerId?.let { cache.readAt(it) }
                usingCachedData = true
            } else if (showingSavedParcels && !usingCachedData) {
                usingCachedData = true
            }
            return LoadOutcome.Failed(message)
        } finally {
            if (generation == session.generation && sequence == loadSequence && loading) loading = false
        }
    }

    /**
     * `lookupCountry`: the country picked on the Add sheet for the number, which its lookups keep; else the device's.
     * `order`: the order the number is for, which the parcel takes the place of ([ParcelOrdersStore]): the account's,
     * through the service; a guest's on this phone, whose name, shop and note the parcel takes ([numbered]).
     * `carrierFrom`: who named the carrier, for a new add only, kept to count how often Peek does.
     * `asTyped`: an ID no carrier's rule recognises ([CarrierCatalog.readTrackingInput]) goes as typed, trimmed, its case
     * kept, as the web sends every number: the server reads its case.
     * `shopSite`: the shop's site Import from shops read the package on, which files the parcel under it, the account's
     * or a guest's lookup (`addedBy: shop`); a guest's parcel names its shop on this phone too.
     * `deliveryAddress`: what a carrier's own link is built from, in place of a link or a postcode ([CarrierAddressForm]).
     * `delivered`: it arrived, as its shop says: the list first shows it marked delivered ([arrived]).
     */
    suspend fun add(
        trackingNumber: String,
        label: String,
        carrier: CarrierId,
        trackingUrl: String?,
        dpdPostcode: String?,
        dpdPostcodeCountry: String? = null,
        phoneDigits: String? = null,
        lookupCountry: String? = null,
        order: UUID? = null,
        carrierFrom: CreatePackageRequestCarrierFrom? = null,
        asTyped: Boolean = false,
        shopSite: String? = null,
        deliveryAddress: DeliveryAddress? = null,
        delivered: Boolean = false,
    ): Parcel {
        val generation = session.generation
        val request = CreatePackageRequest(
            trackingNumber = if (asTyped) trackingNumber.trimmingWhitespacesAndNewlines() else CarrierCatalog.carrierTrackingNumber(trackingNumber, carrier),
            label = label.trimmingWhitespacesAndNewlines(),
            carrier = carrier,
            trackingUrl = trackingUrl?.trimmingWhitespacesAndNewlines()?.nonEmpty,
            deliveryAddress = deliveryAddress,
            dpdPostcode = dpdPostcode?.trimmingWhitespacesAndNewlines()?.nonEmpty,
            dpdPostcodeCountry = dpdPostcodeCountry,
            phoneDigits = phoneDigits?.trimmingWhitespacesAndNewlines()?.nonEmpty,
            lookupCountryHint = lookupCountry ?: ParcelLookupCountry.hint(region()),
            // A package read from the reader's shop account: the server takes the shop's own numbers from it.
            addedBy = if (shopSite != null) CreatePackageRequestAddedBy.Shop else null,
            carrierFrom = carrierFrom,
            shopSite = shopSite,
        )
        val parcel: Parcel
        if (isDemo) {
            parcel = demo.add(request).let { if (delivered) arrived(it) else it }
        } else if (isGuest) {
            val taken = order?.let { orders?.onDevice(it) }
            var added = try {
                // An order names its parcel once it is found ([numbered]): one the lookup took the place of leaves it its name.
                device.add(if (taken == null) request else request.copy(label = null))
            } catch (error: DeliveryApiError.DuplicateTracking) {
                // An order's number this phone follows already: that parcel takes the order's place.
                if (taken == null) {
                    if (shopSite == null) countFailure("parcel-lookup", AddFailure.of(error).word)
                    throw error
                }
                session.checkGeneration(generation)
                device.list().firstOrNull { it.id == error.parcelId } ?: throw error
            } catch (error: CancellationException) {
                throw error
            } catch (error: Exception) {
                // How a lookup from Add ends, as the web counts it; what Import from shops adds has counts of its own.
                if (shopSite == null) countFailure(if (taken == null) "parcel-lookup" else "order-number", AddFailure.of(error).word)
                throw error
            }
            // An order's number is counted as the order takes it ([ParcelOrdersStore.numbered]).
            if (shopSite == null && taken == null) analytics("parcel-lookup", DeliveryAnalytics.Outcome.Success)
            session.checkGeneration(generation)
            if (taken != null) {
                // Two notes that don't fit in one keep the order.
                if (!takesNote(added, taken)) {
                    parcels = deviceList()
                    throw DeliveryApiError.DuplicateTracking(added.id)
                }
                added = numbered(added, taken)
            } else if (shopSite != null) {
                // Imported from the guest's shop account: the parcel names its shop, as an order's number gives it its
                // order's, and the claim takes it into the account.
                added = try {
                    device.setShop(added.id, shopSite)
                } catch (_: Exception) {
                    added
                }
            }
            parcel = if (delivered) arrived(added) else added
            // The lookups it took the place of, such as the start of its number typed before, leave the list with it.
            parcels = deviceList()
            // Its carrier answers in a moment: ask again soon.
            beginDevicePolling()
            val language = localizer.language
            scope.launch { askForDeviceAlerts(language) }
        } else {
            // Kept by a guest who signed in with Add open for it, the order joins the account before its number does.
            if (order != null && orders?.onDevice(order) != null) {
                bringOrdersAlong()
                session.checkGeneration(generation)
            }
            val response = if (order != null) addOrderNumber(orders?.current(order) ?: order, request) else api.add(request)
            session.checkGeneration(generation)
            parcel = if (delivered) arrived(response.parcel) else response.parcel
            session.checkGeneration(generation)
            monitorJobs(response.jobIds)
            if (parcel.carrier == CarrierId.Unknown) readWhileChecking(response.jobIds)
        }
        session.checkGeneration(generation)
        upsert(parcel)
        if (session.user != null) order?.let { orders?.onDevice(it) }?.let { takePlace(parcel, it) }
        return parcel
    }

    /** [order], which couldn't join the account, hands the [parcel] its number led to its shop and note, and goes. */
    private suspend fun takePlace(parcel: Parcel, order: ParcelOrder) {
        try {
            describe(parcel, order.fromShop?.name, order.note)
        } catch (error: CancellationException) {
            throw error
        } catch (_: Exception) {
            return
        }
        orders?.numbered(OrdersOwner.Device, order.id)
    }

    /**
     * Gives an account's order its number. Where the order waits for none any more, as when it took this very number and
     * the answer was lost on the way, the number is added as any other: one the account follows already says so.
     */
    private suspend fun addOrderNumber(order: UUID, request: CreatePackageRequest): CreatePackageResponse {
        val generation = session.generation
        return try {
            api.addOrderNumber(order, request)
        } catch (error: DeliveryApiError.Service) {
            if (error.serviceMessage != "Order not found") throw error
            session.checkGeneration(generation)
            session.user?.let { user -> scope.launch { orders?.numbered(OrdersOwner.Account(user.id), order) } }
            api.add(request)
        }
    }

    /**
     * What the phone read on the shop's Track page of [id], a parcel it follows from the reader's shop account: through
     * the account's route signed in; for a guest, through the parcel's link with its owner key, whose answer the list
     * shows at once.
     */
    suspend fun shopReading(id: UUID, request: ShopReadingRequest) {
        if (!isGuest) {
            api.sendShopReading(id, request)
            return
        }
        val generation = session.generation
        device.shopReading(id, request) ?: return
        session.checkGeneration(generation)
        mutationRevision += 1
        parcels = deviceList()
    }

    /**
     * A guest's parcels from the shop's [site] still out say their updates stopped ([paused]: signed out, a check, the
     * site disconnected), or no longer (null), on this phone, as the server marks an account's.
     */
    fun pauseShopSite(site: String, paused: ShopPause?) {
        if (!isGuest || device.pauseShop(site, paused) == 0) return
        mutationRevision += 1
        parcels = deviceList()
    }

    /**
     * Whether [parcel] can take the place of [order], whose package it is ([join]): it is still in Peek, a guest's copy is
     * still updated, and their notes fit in one.
     */
    fun joins(parcel: Parcel, order: ParcelOrder): Boolean {
        val held = (if (isGuest) device.list() else parcels).firstOrNull { it.id == parcel.id } ?: return false
        return !(isGuest && device.isFrozen(held.id)) && takesNote(held, order)
    }

    /**
     * Gives [order] the parcel its package is already ([parcel]), which the reader follows: the parcel takes the order's
     * place where it can ([joins]). A guest's does so on this phone, without a lookup; an account's through the service,
     * told all the parcel is followed by, as a number given on [shopSite].
     */
    suspend fun join(parcel: Parcel, order: ParcelOrder, shopSite: String): Parcel {
        val taken = if (isGuest) orders?.onDevice(order.id) else order
        if (taken == null || !joins(parcel, taken)) throw DeliveryApiError.DuplicateTracking(parcel.id)
        if (!isGuest) {
            return add(
                parcel.trackingNumber, "", parcel.carrier, parcel.trackingUrl, parcel.dpdPostcode, phoneDigits = parcel.phoneDigits,
                order = taken.id, asTyped = true, shopSite = shopSite,
            )
        }
        val held = device.list().firstOrNull { it.id == parcel.id } ?: throw DeliveryApiError.DuplicateTracking(parcel.id)
        val joined = numbered(held, taken)
        parcels = deviceList()
        return joined
    }

    /** Whether [parcel] can keep what [order]'s note says beside its own: always where the order has none. */
    private fun takesNote(parcel: Parcel, order: ParcelOrder): Boolean {
        val note = order.note?.nonEmpty ?: return true
        return (!isGuest || device.takesNote(parcel.id)) && ParcelNotes.joined(parcel.note, note) != null
    }

    /**
     * The parcel a guest's order's number led to takes the order's name and shop where it has none, as one this phone
     * followed already may, and its note, below its own, when it is this phone's own, as an account's does on the
     * service; the order goes.
     */
    private suspend fun numbered(parcel: Parcel, order: ParcelOrder): Parcel {
        var taken = parcel
        if (parcel.label.isBlank()) {
            taken = try {
                device.rename(parcel.id, order.label)
            } catch (_: Exception) {
                taken
            }
        }
        order.fromShop?.takeIf { parcel.fromShop == null }?.let { shop ->
            taken = try {
                device.setShop(parcel.id, shop.name)
            } catch (_: Exception) {
                taken
            }
        }
        val note = order.note?.nonEmpty?.let { ParcelNotes.joined(taken.note, it) }
        if (note != null && note != taken.note && device.takesNote(parcel.id)) {
            taken = try {
                device.setNote(parcel.id, note)
            } catch (_: Exception) {
                taken
            }
        }
        mutationRevision += 1
        orders?.numbered(OrdersOwner.Device, order.id)
        return taken
    }

    /**
     * Keeps a parcel shared through a link in this account, under the name the link suggests. The list is then
     * reloaded, so the parcel is on it before the sheet closes. A link the site handed over with its owner key goes
     * with the key, as a lookup made on this phone would.
     */
    suspend fun keep(link: ParcelLinkRoute): ParcelLinkClaim {
        if (session.user == null) throw DeliveryApiError.AuthenticationExpired()
        val generation = session.generation
        val response = api.claimParcels(
            ClaimParcelsRequest(listOf(ClaimParcelLink(id = link.id, key = link.key, label = link.name, shop = link.shop?.let(ShopNames::stored)))),
        )
        session.checkGeneration(generation)
        val claim = ParcelLinkClaim(response, link.id) ?: throw DeliveryApiError.InvalidResponse()
        when (claim) {
            is ParcelLinkClaim.Added, is ParcelLinkClaim.Already -> load()
            ParcelLinkClaim.Full, ParcelLinkClaim.Unavailable -> {}
        }
        return claim
    }

    /**
     * Follows the parcel behind a link on this phone, without an account: as its own when the site handed its owner
     * key over, else as its reader. The demo or the sign-in screen gives way to the device's parcels, and
     * notifications are asked for. `Already` when it was here.
     */
    fun follow(link: ParcelLinkRoute, response: PublicParcelResponse): ParcelLinkClaim {
        if (!tracksWithoutAccount || session.user != null) throw DeliveryApiError.ServiceFailed(503)
        if (!isGuest) session.showWelcome()
        // A wrapped gift's name is what is inside, and its shop waits with it.
        val wrapped = response.gift == ParcelLinkGift.Wrapped
        val followed = device.follow(response, key = link.key, label = if (wrapped) null else link.name, shop = if (wrapped) null else link.shop)
        mutationRevision += 1
        parcels = deviceList()
        beginDevicePolling()
        val language = localizer.language
        scope.launch { askForDeviceAlerts(language) }
        return if (followed.added) ParcelLinkClaim.Added(followed.id) else ParcelLinkClaim.Already(followed.id)
    }

    /** The parcel this phone follows itself behind a link, by the link or by the parcel. */
    fun followedHere(response: PublicParcelResponse): UUID? {
        if (!tracksWithoutAccount || session.user != null) return null
        // A copy the service forgot of the same parcel gives way to the link, which `follow` takes it over with.
        return device.parcelId(response.link.id) ?: device.list().firstOrNull { it.id == response.parcel.id && !device.isFrozen(it.id) }?.id
    }

    /** The parcel this phone follows through a link, for a notification about it. */
    fun followedHere(linkId: String): UUID? = device.parcelId(linkId)

    /**
     * The sign-in from the tabs: over the parcels this phone follows on its own, if it follows any, which stay the
     * list, the widget's and its shortcut's until someone signs in ([SessionStore.signInOverDeviceList]).
     */
    fun showSignIn() = session.showSignIn(overDeviceList = isGuest && (parcels.isNotEmpty() || device.unlistedCount > 0))

    /** Shows the parcels this phone follows itself, leaving the demo or the sign-in screen. */
    fun showDeviceParcels() {
        if (session.user != null || isGuest) return
        session.showWelcome()
    }

    /**
     * The link of a parcel followed here through someone else's link: all this phone may share of it, and the sign
     * that its carrier and details are not this phone's to change.
     */
    fun viewerLink(parcel: Parcel): String? = if (isGuest) device.viewerLink(parcel.id) else null

    /**
     * Whether the service forgot this lookup made without an account: the phone shows its last answer, no longer
     * updated, with nothing left to share, refresh or be notified about, and removes it without asking the service.
     */
    fun isFrozen(parcel: Parcel): Boolean = isGuest && device.isFrozen(parcel.id)

    /**
     * Whether a postcode went with the lookup behind a parcel followed without an account, which its link never shows.
     * An account's parcel holds its own postcode instead.
     */
    fun postcodeGiven(parcel: Parcel): Boolean = isGuest && device.postcodeGiven(parcel.id) == true

    /**
     * Whether the page knows the parcel's phone digits: an account's parcel holds them, and one followed without an
     * account only once this phone noted that its lookup went without any ([DeviceParcel.phoneDigitsGiven]).
     */
    fun knowsPhoneDigits(parcel: Parcel): Boolean = !isGuest || device.phoneDigitsGiven(parcel.id) == false

    // Notifications without an account

    /**
     * Asks for notifications once a parcel comes to this phone without an account: the phone asks for permission the
     * first time, and the device's parcels are signed up once the token is known. Nothing on a phone without pushes, or
     * whose notifications were turned off on the Delivery updates page.
     */
    suspend fun askForDeviceAlerts(language: AppLanguage) {
        if (!notifications.available || !tracksWithoutAccount || isDemo || !device.hasParcelsOnTheirWay) return
        if (deviceAlertsHeld) return
        // Never asked yet, the phone is asked only from the list's invitation (`shouldInviteNotifications`).
        if (!NotificationDevicePolicy.isAuthorized(deviceNotifications.status())) return
        deviceNotifications.register()
        deviceNotifications.token()?.let { registerDeviceAlerts(it, language) }
    }

    /** At launch, with permission given already, the phone hands the token over again and the parcels are signed up on it. Nothing is asked. */
    private suspend fun resumeDeviceAlerts() {
        if (!notifications.available || !tracksWithoutAccount || isDemo || !device.hasParcelsOnTheirWay || deviceAlertsHeld ||
            !NotificationDevicePolicy.isAuthorized(deviceNotifications.status())
        ) {
            return
        }
        deviceNotifications.register()
    }

    /**
     * Signs the device's own parcels up for notifications on this token, in this language, with the preset chosen for
     * every parcel ([deviceAlertPresetFlow]). Signed in, these are the parcels the account could not take over; the
     * account's own registration stays as it is. Nothing is signed up while they are turned off ([deviceAlertsHeld]).
     */
    suspend fun registerDeviceAlerts(token: String, language: AppLanguage): Boolean {
        if (!tracksWithoutAccount || isDemo) return true
        if (deviceAlertsHeld) return true
        val locale = NativePushLocale(language)
        val preset = deviceAlertPresetState.value
        device.registerAlerts(token, locale, preset)
        return device.alertsSettled(token, locale, preset)
    }

    /**
     * Signs the device's parcels up again after a round cut short by an outage or a pause, on the conditions of the
     * first. Turned off on the Delivery updates page without an account, it tells the service again about the links it
     * could not tell then ([DeviceParcels.alertsOff]), signed in since or not.
     */
    private suspend fun retryDeviceAlerts() {
        if (!tracksWithoutAccount || isDemo) return
        if (deviceAlertsOff) {
            device.alertsOff()
            return
        }
        if (deviceAlertsHeld) return
        device.retryAlerts(deviceAlertPresetState.value)
    }

    /** The person turned off, on the Delivery updates page without an account, the notifications of this phone's parcels. */
    val deviceAlertsOff: Boolean
        get() = defaults.bool(forKey = NotificationDeviceKeys.DEVICE_ALERTS_OFF)

    /** No parcel this phone follows itself is signed up: turned off without an account, or by the account signed in. */
    private val deviceAlertsHeld: Boolean
        get() = deviceAlertsOff || (session.user != null && defaults.bool(forKey = notificationOptOutKey))

    /** The "off" that applies: a guest's, for the parcels followed without an account, or the account's. */
    private val notificationsOptedOut: Boolean
        get() = if (isGuest) deviceAlertsOff else defaults.bool(forKey = notificationOptOutKey)

    /**
     * Chooses what every parcel this phone follows itself tells, from the Delivery updates page without an account: the
     * choice is kept on the phone, and each parcel on its way is signed up again with it on the token known, or as the
     * next one comes. Muted parcels and copies the service forgot stay as they are, and nothing is signed up while the
     * page's switch is off.
     */
    suspend fun saveDeviceAlertPreset(preset: ParcelAlertPreset) {
        defaults.set(preset.rawValue, forKey = NotificationDeviceKeys.ALERT_PRESET)
        deviceAlertPresetState.value = preset
        if (!notifications.available) return
        deviceNotifications.token()?.let { registerDeviceAlerts(it, localizer.language) }
    }

    /** How the share sheet reaches this parcel's link: through the service, or the demo's own made-up links, which lead nowhere. */
    fun shareClient(parcel: Parcel): ParcelShareModel.Client {
        val id = parcel.id
        return ParcelShareModel.Client(
            current = {
                if (isDemo) {
                    demoShares.link(id)
                } else if (isGuest) {
                    device.share(id)
                } else {
                    val generation = session.generation
                    val link = api.parcelShare(id)
                    session.checkGeneration(generation)
                    link
                }
            },
            share = { settings ->
                if (isDemo) {
                    demoShares.share(id, showNumber = settings.showNumber, gift = settings.gift, giftWords = settings.giftWords, now = now())
                } else if (isGuest) {
                    device.setShare(id, showNumber = settings.showNumber, gift = settings.gift, giftWords = settings.giftWords)
                        ?: throw DeliveryApiError.InvalidResponse()
                } else {
                    val generation = session.generation
                    val link = api.shareParcel(id, ShareParcelRequest(showNumber = settings.showNumber, gift = settings.gift, giftWords = settings.giftWords))
                    session.checkGeneration(generation)
                    link
                }
            },
            stop = {
                if (isDemo) {
                    demoShares.stop(id)
                } else if (isGuest) {
                    device.setShare(id, showNumber = false, gift = false, shared = false)
                } else {
                    val generation = session.generation
                    api.stopSharingParcel(id)
                    session.checkGeneration(generation)
                }
            },
        )
    }

    /**
     * How a parcel's page sends what its reader says of it. The demo's pages ask nothing; an answer for one of its
     * parcels would go nowhere.
     */
    fun feedbackClient(parcel: Parcel): ParcelFeedbackClient {
        val id = parcel.id
        return ParcelFeedbackClient { feedback ->
            if (isDemo || !configuration.asksParcelFeedback) return@ParcelFeedbackClient
            if (isGuest) {
                device.sendFeedback(feedback, id)
                return@ParcelFeedbackClient
            }
            val generation = session.generation
            api.sendFeedback(id, feedback)
            session.checkGeneration(generation)
        }
    }

    /** The same for a parcel opened through a link, which is read with or without an account. */
    fun feedbackClient(linkId: String): ParcelFeedbackClient = ParcelFeedbackClient { feedback ->
        // A build without a server reads no link: what it shows is made up. A server that keeps no answers gets none.
        if (!tracksWithoutAccount || !configuration.asksParcelFeedback) return@ParcelFeedbackClient
        device.sendFeedback(feedback, linkId)
    }

    suspend fun rename(parcel: Parcel, label: String) {
        val generation = session.generation
        val cleaned = label.trimmingWhitespacesAndNewlines()
        val updated = if (isDemo) {
            demo.rename(parcel.id, cleaned)
        } else if (isGuest) {
            device.rename(parcel.id, cleaned)
        } else {
            api.rename(parcel.id, cleaned)
        }
        session.checkGeneration(generation)
        upsert(updated)
    }

    /**
     * Saves the parcel's private note: in the account, in the demo, or on this phone alone. Its text is trimmed and cut
     * to 1,000 characters; nothing left deletes it.
     */
    suspend fun setNote(parcel: Parcel, text: String?) {
        val generation = session.generation
        val note = ParcelNotes.saved(text)
        val updated = if (isDemo) {
            demo.setNote(parcel.id, note)
        } else if (isGuest) {
            device.setNote(parcel.id, note)
        } else {
            api.setNote(parcel.id, note)
        }
        session.checkGeneration(generation)
        upsert(updated)
    }

    /**
     * Names the shop a parcel was bought from and writes its whole note, as Import from shops describes a parcel it found
     * in Peek ([shopDescription]): null leaves either as it is. An account's go to the service in one change, a guest's
     * own lookup's stay on this phone; the demo's and a parcel followed through someone else's link aren't.
     */
    suspend fun describe(parcel: Parcel, shop: String?, note: String?) {
        if (isDemo || (shop == null && note == null)) return
        val generation = session.generation
        val updated = if (isGuest) {
            if (!device.takesNote(parcel.id)) return
            var changed = parcel
            if (shop != null) changed = device.setShop(parcel.id, shop)
            if (note != null) changed = device.setNote(parcel.id, note)
            changed
        } else {
            if (session.user == null) return
            api.describe(parcel.id, shop, note?.let(ParcelNotes::clip))
        }
        session.checkGeneration(generation)
        upsert(updated)
    }

    /**
     * Removes what the shop's emails said on one of the account's parcels, for good; with `note`, keeps that as its
     * note in the same change (Keep in my note), trimmed and cut to 1,000 characters. The demo and a guest have none.
     */
    suspend fun removeEmailNote(parcel: Parcel, note: String? = null) {
        check(!isDemo && !isGuest) { "Only an account's parcels have what their emails said" }
        val generation = session.generation
        val updated = api.removeEmailNote(parcel.id, note?.let(ParcelNotes::saved))
        session.checkGeneration(generation)
        upsert(updated)
    }

    /**
     * Adds a photo or PDF to the parcel's note and returns the file as the note lists it. Without an account it stays
     * on this phone. One that can't join says why ([NoteFileError]).
     */
    suspend fun addFile(parcel: Parcel, upload: NoteFileUpload): Parcel {
        val generation = session.generation
        val updated = if (isDemo) {
            demo.addFile(parcel.id, upload)
        } else if (isGuest) {
            withContext(noteFileContext) { device.addFile(parcel.id, upload) }
        } else {
            api.addFile(parcel.id, upload).parcel
        }
        session.checkGeneration(generation)
        upsert(updated)
        return updated
    }

    /** Removes a file from the parcel's note: once its Undo has passed. */
    suspend fun removeFile(parcel: Parcel, fileId: UUID) {
        val generation = session.generation
        val updated = if (isDemo) {
            demo.removeFile(parcel.id, fileId)
        } else if (isGuest) {
            withContext(noteFileContext) { device.removeFile(parcel.id, fileId) }
        } else {
            api.removeFile(parcel.id, fileId)
            null
        }
        session.checkGeneration(generation)
        val current = parcels.firstOrNull { it.id == parcel.id } ?: return
        upsert(updated ?: current.withoutFile(fileId))
    }

    /**
     * The bytes of a note's file kept on this phone: a guest's, or one of the demo's. Nil for one on the service, which
     * is read at its address.
     */
    suspend fun localNoteFile(file: PackageFile): ByteArray? = when {
        file.url.startsWith(NoteFileAddress.DEMO) -> demo.fileBytes(file.id)
        file.url.startsWith(NoteFileAddress.DEVICE) -> withContext(noteFileContext) { device.noteFiles?.bytes(file.id) }
        else -> null
    }

    /**
     * A note's file's bytes, or its thumbnail's: kept on this phone for a guest's or the demo's, else read at its signed
     * address, read again once that has passed. Null once the file has gone, and for the demo's drawn photo.
     */
    suspend fun noteFileBytes(parcelId: UUID, file: PackageFile, thumbnail: Boolean = false): ByteArray? {
        if (NoteFileAddress.isLocal(file.url)) return localNoteFile(file)
        val fresh = freshFile(parcelId, file.id) ?: return null
        return api.fileBytes(if (thumbnail) fresh.thumbnailUrl ?: fresh.url else fresh.url)
    }

    /**
     * The service's addresses of a note's files last a while: once one has passed, the parcels are read again for new
     * ones. Returns the file as it is now, nil once it has gone.
     */
    suspend fun freshFile(parcelId: UUID, fileId: UUID): PackageFile? {
        val current = parcels.firstOrNull { it.id == parcelId }?.files?.firstOrNull { it.id == fileId } ?: return null
        if (!current.expired(now())) return current
        load(showSpinner = false)
        return parcels.firstOrNull { it.id == parcelId }?.files?.firstOrNull { it.id == fileId }
    }

    /**
     * Sends the files of guest notes that the account now keeps, one at a time, each leaving the phone once it
     * arrived; those another account kept wait for it. One that fails stays for the next start, and one the account
     * had no room for (409) for a start a day later, then longer each time, until it leaves after about a month. One
     * whose parcel has left the account (404), or whose size or type the service refuses (413, 415), has nowhere to
     * go. Returns how many arrived.
     */
    private suspend fun sendKeptNoteFiles(): Int {
        val files = device.noteFiles ?: return 0
        // One round at a time: a start while one is under way leaves the files to it.
        if (sendingNoteFiles) return 0
        sendingNoteFiles = true
        try {
            return sendNoteFiles(files)
        } finally {
            sendingNoteFiles = false
        }
    }

    private var sendingNoteFiles = false

    private suspend fun sendNoteFiles(files: DeviceNoteFiles): Int {
        val account = session.user?.id ?: return 0
        val generation = session.generation
        var sent = 0
        for (file in files.due(account)) {
            val packageId = file.packageId ?: continue
            val bytes = withContext(noteFileContext) { files.bytes(file.id) }
            if (bytes == null) {
                withContext(noteFileContext) { files.remove(file.id) }
                continue
            }
            try {
                api.addFile(packageId, NoteFileUpload(bytes, file.name, file.fileType, file.width, file.height))
                sent += 1
            } catch (error: Exception) {
                if (error is CancellationException) currentCoroutineContext().ensureActive()
                if (generation != session.generation) return sent
                if (error is NoteFileError && error.status == 409) {
                    withContext(noteFileContext) { files.refused(file.id) }
                    continue
                }
                if (error !is DeliveryApiError.ParcelMissing && !(error is NoteFileError && error.status in setOf(404, 413, 415))) continue
            }
            withContext(noteFileContext) { files.remove(file.id) }
        }
        return sent
    }

    suspend fun changeCarrier(
        parcel: Parcel,
        carrier: CarrierId,
        trackingUrl: String?,
        dpdPostcode: String?,
        dpdPostcodeCountry: String?,
        providerPostcode: String? = null,
        phoneDigits: String? = null,
        deliveryAddress: DeliveryAddress? = null,
        onPostcodeKept: () -> Unit = {},
    ) {
        val generation = session.generation
        val cleanedUrl = trackingUrl?.trimmingWhitespacesAndNewlines()?.nonEmpty
        val cleanedPostcode = dpdPostcode?.trimmingWhitespacesAndNewlines()?.nonEmpty
        // One emptied over the parcel's own goes as it is, which removes it.
        val sentPostcode = dpdPostcode?.let { cleanedPostcode.orEmpty() }
        // None sent removes the ones the parcel had.
        val cleanedDigits = phoneDigits?.trimmingWhitespacesAndNewlines()?.nonEmpty
        val updated: Parcel
        if (isDemo) {
            updated = demo.changeCarrier(parcel.id, carrier, cleanedUrl, cleanedPostcode, dpdPostcodeCountry, cleanedDigits, deliveryAddress)
        } else if (isGuest) {
            // The parcel's link moves to the new carrier with its notifications, or a new lookup takes its place.
            // The postcode a tracking service asks for goes to the link, as another for the carrier that refused one.
            device.changeCarrier(
                parcel.id, carrier, cleanedUrl, sentPostcode, dpdPostcodeCountry, cleanedDigits, providerPostcode, deliveryAddress,
                onPostcodeKept,
            )
            session.checkGeneration(generation)
            mutationRevision += 1
            parcels = deviceList()
            beginDevicePolling()
            // A new lookup's link is signed up for notifications at once, as an added one is; a moved link has them.
            val language = localizer.language
            scope.launch { askForDeviceAlerts(language) }
            return
        } else {
            val response = api.changeCarrier(
                parcel.id, carrier, cleanedUrl, sentPostcode, dpdPostcodeCountry, providerPostcode, cleanedDigits, deliveryAddress,
            )
            updated = response.parcel
            session.checkGeneration(generation)
            monitorJobs(response.jobIds)
        }
        session.checkGeneration(generation)
        upsert(updated)
    }

    suspend fun setMuted(parcel: Parcel, muted: Boolean) {
        val generation = session.generation
        // A parcel followed without an account hears its notifications on this phone alone, which turns them off itself.
        if (isGuest) {
            val updated = device.setMuted(parcel.id, muted)
            session.checkGeneration(generation)
            upsert(updated)
            if (!muted) scope.launch { device.alertsAgain(deviceAlertPresetState.value) }
            return
        }
        val updated = if (isDemo) demo.setMuted(parcel.id, muted) else api.setMuted(parcel.id, muted)
        session.checkGeneration(generation)
        upsert(updated)
    }

    /**
     * One parcel under two numbers, an account's only: merging leaves the kept parcel, and Undo brings the other back,
     * so the list loads again.
     */
    suspend fun answerSameParcel(parcel: Parcel, answer: SameParcelRequestAnswer) {
        if (isDemo || isGuest) return
        val generation = session.generation
        val updated = api.answerSameParcel(parcel.id, answer)
        session.checkGeneration(generation)
        // A page open under the merged parcel's id shows the kept one until Undo brings it back: the list is read first,
        // so that page never goes without a parcel. Read without it, the kept parcel is changed in place as below.
        val returning = parcel.carrierData?.mergedPackageId.takeIf { answer == SameParcelRequestAnswer.Undo }
        if (returning != null) {
            load()
            if (parcels.any { it.id == returning }) return
        }
        val merged = updated.carrierData?.mergedPackageId
        parcels = parcels.filter { it.id == updated.id || (it.id != parcel.id && it.id != merged) }
        upsert(updated)
        if (answer == SameParcelRequestAnswer.Merge || answer == SameParcelRequestAnswer.Undo) load()
    }

    /**
     * Marks the reader's own parcel delivered by their word, when its carrier never said so, or takes the mark back
     * (`marked`): on the account, in the demo, or on this phone alone for a guest ([DeviceParcels.setMarkedDelivered]).
     * The list shows the parcel as the answer has it at once.
     */
    suspend fun setMarkedDelivered(parcel: Parcel, marked: Boolean) {
        val generation = session.generation
        val updated = keepMark(parcel, marked)
        session.checkGeneration(generation)
        upsert(updated)
    }

    /** Writes the mark where the parcel is kept, and answers the parcel with it. */
    private suspend fun keepMark(parcel: Parcel, marked: Boolean): Parcel = when {
        isGuest -> device.setMarkedDelivered(parcel.id, marked)
        isDemo -> demo.setMarkedDelivered(parcel.id, marked)
        marked -> api.markDelivered(parcel.id)
        else -> api.unmarkDelivered(parcel.id)
    }

    /**
     * A parcel just added that its shop says arrived, marked delivered before the list shows it: its carrier may tell
     * nothing of it any more, and what the carrier does tell later takes the mark's place. As it is where its scans say
     * how it ended, where only this phone follows it, with the shop's own word, or where the mark can't be kept.
     */
    private suspend fun arrived(parcel: Parcel): Parcel {
        if (parcel.syncStatus == SyncStatus.Unsupported || parcel.carrierEvent?.stage?.isFinal == true) return parcel
        return try {
            keepMark(parcel, true)
        } catch (error: CancellationException) {
            throw error
        } catch (_: Exception) {
            parcel
        }
    }

    /** Switches the delivery email off, or back on, for this parcel only. */
    suspend fun setEmailMuted(parcel: Parcel, muted: Boolean) {
        val generation = session.generation
        val updated = if (isDemo) demo.setEmailMuted(parcel.id, muted) else api.setEmailMuted(parcel.id, muted)
        session.checkGeneration(generation)
        upsert(updated)
    }

    suspend fun archive(parcel: Parcel) {
        val generation = session.generation
        val updated = parcel.copy(archivedAt = DateParser.isoString(now()))
        // A swiped card leaves at once; it returns only if the service refuses.
        val mutation = UUID.randomUUID()
        pendingMutations += mutation
        upsert(updated)
        try {
            if (isDemo) {
                demo.archive(parcel.id)
            } else if (isGuest) {
                device.setArchived(parcel.id, true)
            } else {
                api.archive(parcel.id)
            }
            session.checkGeneration(generation)
        } catch (error: Exception) {
            if (!pendingMutations.remove(mutation)) throw error
            if (parcels.firstOrNull { it.id == parcel.id } == updated) upsert(parcel)
            throw error
        }
        if (!pendingMutations.remove(mutation)) return
        // Lists requested while the change was in flight may predate it.
        mutationRevision += 1
        undoParcel = parcel
    }

    suspend fun restore(parcel: Parcel) {
        val generation = session.generation
        val restored = if (isDemo) {
            demo.restore(parcel.id)
        } else if (isGuest) {
            device.setArchived(parcel.id, false)
        } else {
            api.restore(parcel.id)
        }
        session.checkGeneration(generation)
        upsert(restored)
        if (undoParcel?.id == parcel.id) undoParcel = null
    }

    suspend fun permanentlyDelete(parcel: Parcel) {
        val generation = session.generation
        var answered = false
        if (isDemo) {
            demo.permanentlyDelete(parcel.id)
            demoShares.stop(parcel.id)
        } else if (isGuest) {
            answered = device.forget(parcel.id)
        } else {
            api.permanentlyDelete(parcel.id)
        }
        session.checkGeneration(generation)
        // A guest's list may hold nothing more to read: the service forgetting the parcel says it is up.
        if (answered) noteUp()
        // What its link carried goes with the parcel.
        shareNotes.forget(parcel.id)
        mutationRevision += 1
        parcels = parcels.filter { it.id != parcel.id }
        persistCache()
        if (undoParcel?.id == parcel.id) undoParcel = null
    }

    /**
     * Asks the service to check every parcel and returns once the check is queued, so pull-to-refresh ends quickly.
     * `refreshing` stays on until the results are loaded, 10 s at most ([ParcelChecks.REFRESH_HOLD]), and
     * `refreshOutcome` then reports how the check ended: still checking once that time is up. The checks are followed
     * meanwhile and for two minutes ([followChecks]): the list is read as each starts, so its parcel's mark shows, and as
     * each ends, so it settles. Signed out, the phone reads its parcels, its own lookups asking for a check, waits up to
     * a minute for those checks before this returns, and reports how that ended too, to a pull made meanwhile.
     */
    suspend fun refreshAll(): RefreshStart {
        val generation = session.generation
        if (refreshing) return RefreshStart.AlreadyRunning
        refreshing = true
        // Compared with the list as the check began: a push may reload it first.
        val before = parcels
        if (isDemo) {
            parcels = demo.refreshAll()
            refreshing = false
            return RefreshStart.Completed(if (Parcel.trackingChanged(before, parcels)) RefreshResult.Updated else RefreshResult.Unchanged)
        }
        if (isGuest) {
            var trouble: Exception? = null
            var contacted = false
            try {
                contacted = askingAgainIfUnanswered { device.refresh(all = true, check = true) }
                // The checks this phone's own lookups asked for are read as they land, after 2 s and then more slowly,
                // for a minute at most, each shown at once, and the refresh reports what they found, as an account's does.
                for (wait in listOf(2, 3, 5, 8, 13, 20)) {
                    if (!device.isChecking || generation != session.generation) break
                    parcels = deviceList()
                    listReadAt = device.lastCheckedAt
                    delay(wait.seconds)
                    if (device.refresh()) contacted = true
                }
            } catch (error: Exception) {
                trouble = error
            }
            if (generation != session.generation) throw CancellationException("The signed-in account changed.")
            parcels = deviceList()
            listReadAt = device.lastCheckedAt
            if (trouble is ServerDown) noteDown(trouble, askedAgain = true) else if (trouble == null && contacted) noteUp()
            // The caller's own cancellation goes on, once the list is shown as it is.
            val givenUp = trouble is CancellationException && !currentCoroutineContext().isActive
            val result = when {
                trouble != null -> RefreshResult.Failed(localizer.errorMessage(trouble))
                device.isChecking -> RefreshResult.StillChecking
                Parcel.trackingChanged(before, parcels) -> RefreshResult.Updated
                else -> RefreshResult.Unchanged
            }
            // A pull made while this check ran (`AlreadyRunning`) waits for it and shows how it ended.
            if (!givenUp) refreshOutcome = RefreshOutcome(result)
            refreshing = false
            if (givenUp) currentCoroutineContext().ensureActive()
            return RefreshStart.Completed(result)
        }
        val jobIds = try {
            askingAgainIfUnanswered { api.queueRefreshAll() }.also { session.checkGeneration(generation) }
        } catch (error: Exception) {
            if (generation == session.generation) {
                refreshing = false
                if (error is ServerDown) noteDown(error, askedAgain = true)
            }
            throw error
        }
        followChecks(jobIds, ParcelChecks.REFRESH_FOLLOW, refresh = true)
        refreshTask = scope.launch { finishRefresh(jobIds, before, generation) }
        return RefreshStart.Queued
    }

    private suspend fun finishRefresh(jobIds: List<UUID>, before: List<Parcel>, generation: UUID) {
        val result: RefreshResult = try {
            api.waitForJobs(jobIds, within = ParcelChecks.REFRESH_HOLD)
            session.checkGeneration(generation)
            when (val read = checkReads.withLock { loadAccountParcels(showSpinner = false) }) {
                LoadOutcome.Loaded -> if (Parcel.trackingChanged(before, parcels)) RefreshResult.Updated else RefreshResult.Unchanged
                // The checks are done but the list could not be read: they are not "no new updates".
                is LoadOutcome.Failed -> RefreshResult.Failed(read.message)
                // A newer read, or the next one after a change made meanwhile, shows what the checks found.
                LoadOutcome.Skipped -> RefreshResult.StillChecking
            }
        } catch (_: DeliveryApiError.RefreshTimeout) {
            // The checks keep running, each parcel's marked while its own does: the follow reads them as they end.
            RefreshResult.StillChecking
        } catch (error: Exception) {
            if (error is CancellationException) return
            if (error is ServerDown && generation == session.generation) noteDown(error)
            RefreshResult.Failed(localizer.errorMessage(error))
        }
        if (!stillCurrent(generation)) return
        refreshing = false
        refreshTask = null
        refreshOutcome = RefreshOutcome(result)
    }

    /**
     * Checks the parcel again. The check is waited for 10 s at most ([ParcelChecks.REFRESH_HOLD]), then this throws
     * [DeliveryApiError.RefreshTimeout] while the follow carries on: the parcel's mark shows while its check runs and it
     * settles as the check ends ([followChecks]; a guest's list reads it, [beginDevicePolling]).
     */
    suspend fun refresh(parcel: Parcel) {
        val generation = session.generation
        if (isDemo) {
            session.checkGeneration(generation)
            upsert(demo.refresh(parcel.id))
        } else if (isGuest) {
            askingAgainIfUnanswered { device.refresh(only = parcel.id, check = true) }
            session.checkGeneration(generation)
            parcels = deviceList()
            for (wait in listOf(2, 3, 5)) {
                if (!device.isChecking(parcel.id)) break
                delay(wait.seconds)
                session.checkGeneration(generation)
                try {
                    device.refresh()
                } catch (cancellation: CancellationException) {
                    throw cancellation
                } catch (_: Exception) {
                    break
                }
                session.checkGeneration(generation)
                parcels = deviceList()
                listReadAt = device.lastCheckedAt
            }
            // One that takes longer is read as it lands, soon and a few times, as a parcel's first check is.
            if (device.isWaiting) beginDevicePolling()
            if (device.isChecking(parcel.id)) throw DeliveryApiError.RefreshTimeout()
        } else {
            val jobIds = askingAgainIfUnanswered { api.queueRefresh(parcel.id) }
            session.checkGeneration(generation)
            followChecks(jobIds, ParcelChecks.REFRESH_FOLLOW, refresh = true)
            api.waitForJobs(jobIds, within = ParcelChecks.REFRESH_HOLD)
            session.checkGeneration(generation)
            checkReads.withLock { load(showSpinner = false) }
        }
    }

    suspend fun exportAccount(): File {
        val data = when {
            isDemo -> exportEncoder.encode(
                DemoExport.serializer(),
                DemoExport(exportedAt = DateParser.isoString(now()), mode = "demo", packages = parcels),
            )
            isGuest -> exportEncoder.encode(deviceExport())
            else -> api.exportAccount()
        }
        val day = ParcelOrganizer.dayKey(now())
        return exportFiles.write("peek-export-$day.json", data)
    }

    /**
     * The parcels followed here as a guest's file writes them, as the web's does: each as last shown, with its name, the
     * shop it came from, its link, when it was archived, and its private note with its files' names, then the orders
     * still waiting for a number, each with its shop, the day it was ordered and its stage, under the names an account's
     * file gives them. The owner keys stay out: a file passed around would let anyone forget the lookups or keep them.
     */
    fun deviceExport(): JsonObject {
        val packages = parcels.map { parcel ->
            // A file is no live view: the check under way stays out, and the note's files are named, not their bytes. It goes
            // round with the parcel's link: who it is for, where it was addressed to and who took it stay out.
            val told = parcel.copy(
                checkingSince = null, checkingReason = null, checkingQueued = null, files = null,
                carrierData = parcel.carrierData?.copy(receiverName = null, receiverAddress = null, signedBy = null, signedByRecipient = null),
            )
            val shown = exportEncoder.element(Parcel.serializer(), told).jsonObject
            val files = parcel.files.orEmpty().map { file ->
                JsonObject(
                    mapOf(
                        "name" to JsonPrimitive(file.name), "type" to JsonPrimitive(file.contentType.rawValue),
                        "size" to JsonPrimitive(file.size), "added" to JsonPrimitive(file.createdAt),
                    ),
                )
            }
            JsonObject(
                buildMap {
                    putAll(shown)
                    device.linkId(parcel.id)?.let { put("link", JsonPrimitive(ParcelLinkRoute.address(id = it, baseUrl = configuration.apiBaseUrl))) }
                    if (files.isNotEmpty()) put("files", JsonArray(files))
                },
            )
        }
        val kept = orders?.deviceFlow?.value.orEmpty()
        return JsonObject(
            buildMap {
                put("exportedAt", JsonPrimitive(DateParser.isoString(now())))
                put("mode", JsonPrimitive("device"))
                put("packages", JsonArray(packages))
                if (kept.isNotEmpty()) put("orders", JsonArray(kept.map(::exportedOrder)))
            },
        )
    }

    /** An order as an account's file writes it, without its id: what it does not know is left out. */
    private fun exportedOrder(order: ParcelOrder): JsonObject = JsonObject(
        buildMap {
            put("label", JsonPrimitive(order.label))
            put("note", order.note?.let(::JsonPrimitive) ?: JsonNull)
            put("created_at", JsonPrimitive(order.createdAt))
            order.fromShop?.let { put("from_shop", exportEncoder.element(FromShop.serializer(), it)) }
            order.orderedOn?.let { put("ordered_on", JsonPrimitive(it)) }
            order.stage?.let { stage ->
                put("stage", JsonPrimitive(stage.rawValue))
                order.stageAt?.let { put("stage_at", JsonPrimitive(it)) }
            }
        },
    )

    /** The demo writes its sample parcels in the app's language. */
    fun demoLanguageChanged() {
        if (!isDemo) return
        parcels = demo.list()
    }

    suspend fun resetDemoData() {
        analytics("demo-reset", null)
        if (!isDemo) return
        demo.reset()
        demoShares.reset()
        shareNotes.forgetAll()
        undoParcel = null
        parcels = demo.list()
    }

    /** Forgets every parcel followed on this phone without an account, here and on the service. */
    suspend fun forgetDeviceParcels() {
        if (!isGuest) return
        val generation = session.generation
        // The orders are this phone's alone: nothing waits for the service.
        orders?.forgetDevice()
        try {
            val answered = device.forgetAll()
            undoParcel = null
            if (answered && generation == session.generation && isGuest) noteUp()
        } finally {
            if (generation == session.generation && isGuest) {
                mutationRevision += 1
                parcels = deviceList()
            }
        }
    }

    suspend fun deleteAccount(confirmation: String) {
        val generation = session.generation
        if (isDemo) {
            resetDemoData()
            return
        }
        val appleAuthorizationCode = session.reauthenticateWithAppleBeforeDeletion()
        session.checkGeneration(generation)
        nativePushGeneration += 1
        jobMonitoringTask?.cancel()
        jobMonitoringTask = null
        pendingJobIds.clear()
        api.deleteAccount(confirmation, appleAuthorizationCode)
        notifications.clearAccountNotifications()
        session.checkGeneration(generation)
        releaseDeviceNotifications(from = session.user?.id)
        notificationsEnabledOnDevice = false
        notificationPreferences = null
        notificationError = null
        session.user?.id?.let { cache.delete(it) }
        session.forceSignOut()
        parcels = emptyList()
    }

    /**
     * Before the app switches servers. The parcels followed here without an account stop their notifications from this
     * server and stay on its list, for a switch back; an account signs out, with its notifications. The phone's push
     * address goes either way, as the next server gets one of its own; the widget and the shortcut clear, and the store
     * stops. A sign-out that fails throws, and the app stays.
     */
    suspend fun leaveServer() {
        if (!isDemo) device.alertsOff()
        if (session.isAuthenticated && !isDemo) signOut()
        nativePushGeneration += 1
        appActive = false
        for (task in listOf(pollingTask, jobMonitoringTask, refreshTask, downRetryTask)) task?.cancel()
        notifications.unregisterForRemoteNotifications()
        notifications.clearDeviceToken()
        clearDeliverySurfaces()
    }

    /**
     * Sign out: the account's notifications go with it, those the phone shows included. A session that ends without
     * the person asking, expired or refused, leaves the ones shown.
     */
    suspend fun signOut() {
        val generation = session.generation
        nativePushGeneration += 1
        jobMonitoringTask?.cancel()
        jobMonitoringTask = null
        pendingJobIds.clear()
        val token = notifications.savedDeviceToken
        if (token != null && !isDemo) revokeNativePushToken(token)
        // Once no more are sent, and even where the service refused the session just now, which ends this sign-out here.
        if (!isDemo) notifications.clearAccountNotifications()
        session.checkGeneration(generation)
        releaseDeviceNotifications(from = session.user?.id)
        notificationsEnabledOnDevice = false
        notificationPreferences = null
        notificationError = null
        session.user?.id?.let { cache.delete(it) }
        session.signOut()
    }

    /**
     * An account leaves the device: its token goes with it, while the person's own on or off for this device stays.
     * The device keeps whose notifications they were, so that account gets them back when it signs in again and
     * another account is asked first.
     */
    private fun releaseDeviceNotifications(from: UUID?) {
        notifications.unregisterForRemoteNotifications()
        notifications.clearDeviceToken()
        if (from != null && defaults.bool(forKey = nativePushRegisteredKey) && defaults.string(forKey = notificationOwnerKey) == null) {
            defaults.set(from.uuidString, forKey = notificationOwnerKey)
        }
        defaults.set(false, forKey = nativePushRegisteredKey)
    }

    private val notificationOwner: UUID?
        get() = defaults.string(forKey = notificationOwnerKey)?.let(::uuid)

    /**
     * Takes the phone's token off the account signing out. When the service can't be reached, the token is kept until it
     * is off ([settleNativePushRevocation]): Firebase, offline too, keeps handing the same one out, and it would otherwise
     * still bring that account's notifications, under the next account too.
     */
    private suspend fun revokeNativePushToken(token: String) {
        try {
            api.unregisterNativePushToken(token)
            if (defaults.string(forKey = nativePushRevocationKey) == token) defaults.removeObject(forKey = nativePushRevocationKey)
        } catch (error: Exception) {
            if (error is CancellationException) currentCoroutineContext().ensureActive()
            defaults.set(token, forKey = nativePushRevocationKey)
        }
    }

    /**
     * An account whose session ends without Sign out, expired or ended elsewhere, can no longer take its token off the
     * service, so the token waits as one Sign out couldn't take off does ([settleNativePushRevocation]). F-Droid's
     * address, forgotten on the phone with the account, would otherwise still be the account's on the service, and its
     * notifications would go on to an endpoint nobody listens to.
     */
    private fun keepNativePushTokenToRevoke() {
        if (!defaults.bool(forKey = nativePushRegisteredKey) || defaults.string(forKey = nativePushRevocationKey) != null) return
        notifications.savedDeviceToken?.let { defaults.set(it, forKey = nativePushRevocationKey) }
    }

    /**
     * Settles a token the account that left could not take off the service, and says whether none is left. With nobody
     * signed in, the token alone takes itself off; a self-hosted server too old for that keeps it waiting for the next
     * account, and the parcels this phone follows itself still sign up for their own alerts meanwhile. That account
     * signing in again takes it off as its own before the phone registers again, as the phone's address may be a new
     * one. Another account takes the token over, which moves it to that account on the service, then takes it off: the
     * service lets an account remove only its own tokens. One at a time, so an answer that comes late never takes off
     * what the next account has just registered.
     */
    private suspend fun settleNativePushRevocation(): Boolean = settlingNativePushRevocation.withLock {
        val token = defaults.string(forKey = nativePushRevocationKey) ?: return true
        if (isDemo) return false
        val user = session.user?.id
        try {
            if (user == null) {
                api.forgetNativePushToken(token)
            } else {
                if (notificationOwner != user) api.registerNativePushToken(token, installationId, localizer.language, sendTest = false)
                api.unregisterNativePushToken(token)
            }
        } catch (error: Exception) {
            if (error is CancellationException) currentCoroutineContext().ensureActive()
            return false
        }
        if (defaults.string(forKey = nativePushRevocationKey) == token) defaults.removeObject(forKey = nativePushRevocationKey)
        return true
    }

    suspend fun refreshNotificationState() {
        val generation = session.generation
        val status = notifications.authorizationStatus()
        if (!stillCurrent(generation)) return
        // Every foreground checks this; publish only what changed.
        if (notificationStatus != status) notificationStatus = status
        val optedOut = notificationsOptedOut
        // Without an account nothing registers the phone itself: its token signs each parcel up as it comes.
        val enabled = if (isGuest) {
            NotificationDevicePolicy.isEnabledWithoutAccount(notificationStatus, optedOut)
        } else {
            NotificationDevicePolicy.isEnabled(
                isDemo = isDemo,
                status = notificationStatus,
                optedOut = optedOut,
                nativePushRegistered = defaults.bool(forKey = nativePushRegisteredKey),
                demoNotificationsEnabled = defaults.bool(forKey = demoNotificationsKey),
            )
        }
        if (notificationsEnabledOnDevice != enabled) notificationsEnabledOnDevice = enabled
        if (!notificationStateLoaded) notificationStateLoaded = true
        // Another account signed in brings the phone back to Firebase only once the token of the account before is off
        // the service, so that account's notifications can't come in under this one, nor with this one's turned off.
        val settled = settleNativePushRevocation()
        if (!stillCurrent(generation)) return
        // Allowed again in Android's settings, a guest's parcels are signed up as the token comes back, with nothing to tap.
        if (!NotificationDevicePolicy.shouldRegisterForRemoteNotifications(notificationStatus, optedOut)) return
        if (!settled && session.isAuthenticated) return
        notifications.registerForRemoteNotifications()
    }

    suspend fun enableNotifications(language: AppLanguage): Boolean {
        analytics("notifications-enable", DeliveryAnalytics.Outcome.Started)
        var succeeded = false
        try {
            val generation = session.generation
            notificationEnableInProgress = true
            try {
                val granted = notifications.requestAuthorization()
                session.checkGeneration(generation)
                refreshNotificationState()
                session.checkGeneration(generation)
                if (!granted) {
                    dismissNotificationInvitation()
                    throw DeliveryApiError.NotificationsDenied()
                }
                if (isGuest) {
                    // No account to register: the phone's token signs each parcel on its way up, as it comes. A switch
                    // turned off before is on again, an account's own "off" as it was; a parcel muted on its page stays so.
                    defaults.removeObject(forKey = NotificationDeviceKeys.DEVICE_ALERTS_OFF)
                    notificationsEnabledOnDevice = true
                    dismissNotificationInvitation()
                    deviceNotifications.register()
                    deviceNotifications.token()?.let { registerDeviceAlerts(it, language) }
                    succeeded = true
                    return false
                }
                defaults.set(false, forKey = notificationOptOutKey)
                val failures = notifications.deviceTokenFailures
                notifications.registerForRemoteNotifications()
                if (isDemo) {
                    defaults.set(true, forKey = demoNotificationsKey)
                    notificationsEnabledOnDevice = true
                    succeeded = true
                    return true
                }
                val token = waitForApnsToken(failures) ?: throw DeliveryApiError.PushTokenUnavailable()
                session.checkGeneration(generation)
                val sent = api.registerNativePushToken(token, installationId, language, sendTest = true)
                session.checkGeneration(generation)
                defaults.set(true, forKey = nativePushRegisteredKey)
                session.user?.id?.let { defaults.set(it.uuidString, forKey = notificationOwnerKey) }
                notificationsEnabledOnDevice = true
                nativePushRegistrationFailed = false
                dismissNotificationInvitation()
                succeeded = true
                return sent
            } finally {
                // As the iPhone's `checkGeneration`: a cancelled call leaves it on too.
                if (generation == session.generation && currentCoroutineContext().isActive) notificationEnableInProgress = false
            }
        } finally {
            analytics("notifications-enable", if (succeeded) DeliveryAnalytics.Outcome.Success else DeliveryAnalytics.Outcome.Error)
        }
    }

    suspend fun disableNotifications() {
        analytics("notifications-disable", DeliveryAnalytics.Outcome.Started)
        dismissNotificationInvitation()
        if (isGuest) {
            // No account to tell: each link signed up here hears nothing more on this phone, the choice is kept so that
            // no round, launch or invitation signs one up again until the switch is on, and the phone lets its token go.
            // An account signed in later keeps its own choice.
            defaults.set(true, forKey = NotificationDeviceKeys.DEVICE_ALERTS_OFF)
            notificationsEnabledOnDevice = false
            device.alertsOff()
            notifications.unregisterForRemoteNotifications()
            notifications.clearDeviceToken()
            refreshNotificationState()
            analytics("notifications-disable", DeliveryAnalytics.Outcome.Success)
            return
        }
        nativePushGeneration += 1
        val token = notifications.savedDeviceToken
        if (token != null && !isDemo) api.unregisterNativePushToken(token)
        notifications.unregisterForRemoteNotifications()
        notifications.clearDeviceToken()
        defaults.set(true, forKey = notificationOptOutKey)
        defaults.set(false, forKey = nativePushRegisteredKey)
        defaults.set(false, forKey = demoNotificationsKey)
        notificationsEnabledOnDevice = false
        refreshNotificationState()
        analytics("notifications-disable", DeliveryAnalytics.Outcome.Success)
    }

    /**
     * Whether the list invites the account to turn notifications on; never on a phone without pushes. Without an
     * account, it invites the phone while a parcel is on its way and it was never asked, in place of asking at once.
     */
    val shouldInviteNotifications: Boolean
        get() {
            if (!notifications.available || loading || errorMessage != null || authenticationRequired) return false
            if (isGuest) {
                return notificationStateLoaded && notificationStatus == NotificationAuthorizationStatus.NotDetermined &&
                    !notificationInvitationDismissed && !deviceAlertsOff && device.hasParcelsOnTheirWay
            }
            return NotificationInvitationPolicy.shouldPresent(
                isAuthenticated = session.isAuthenticated,
                isDemo = isDemo,
                hasParcels = parcels.isNotEmpty(),
                status = if (notificationStateLoaded) notificationStatus else null,
                enabled = notificationsEnabledOnDevice,
                optedOut = defaults.bool(forKey = notificationOptOutKey),
                dismissed = notificationInvitationDismissed,
                registering = NotificationDevicePolicy.isRegistering(
                    notificationStatus, session.user?.id, notificationOwner, failed = nativePushRegistrationFailed,
                ),
            )
        }

    fun dismissNotificationInvitation() {
        if (isDemo) return
        val userId = session.user?.id
        if (userId == null && !isGuest) return
        NotificationInvitationPreference.dismiss(userId, defaults)
        notificationInvitationDismissed = true
    }

    /** The account's, or the phone's own without one. */
    private fun invitationDismissed(): Boolean = session.user?.let { NotificationInvitationPreference.isDismissed(it.id, defaults) }
        ?: (session.isGuest && NotificationInvitationPreference.isDismissed(null, defaults))

    suspend fun loadNotificationPreferences() {
        // Alerts belong to an account.
        if (isGuest) return
        val saves = notificationPreferenceSaves
        val generation = session.generation
        try {
            val loaded = if (isDemo) demo.notificationPreferences else api.notificationPreferences()
            // A save was answered meanwhile: its answer is the newer one.
            if (saves != notificationPreferenceSaves) return
            notificationPreferences = loaded
            notificationError = null
        } catch (error: Exception) {
            // Unlike the iPhone, which shows URLError.cancelled, a call cancelled under way ends as a cancellation whatever
            // it threw (OkHttp's IOException).
            currentCoroutineContext().ensureActive()
            // An answer for the account before this one says nothing about this one.
            if (generation != session.generation || error is CancellationException) return
            notificationError = localizer.errorMessage(error)
        }
    }

    /**
     * Saves the events of `value` and clears the retired quiet hours. The delivery email and the display choices save
     * on their own, so what `value` says of them is not sent.
     */
    suspend fun saveNotificationPreferences(value: NotificationPreferences) {
        val saved = if (isDemo) {
            demo.saveNotificationPreferences(
                demo.notificationPreferences.copy(
                    enabledStages = value.enabledStages, quietHoursStart = null, quietHoursEnd = null, timezone = value.timezone,
                ),
            )
        } else {
            api.saveNotificationEvents(value.enabledStages)
        }
        settleNotificationPreferences(saved)
    }

    private fun settleNotificationPreferences(saved: NotificationPreferences) {
        notificationPreferenceSaves += 1
        notificationPreferences = saved
        notificationError = null
    }

    /** The account's delivery email, when the server can write to the address it signs in with. */
    val deliveryEmail: DeliveryEmail?
        get() = DeliveryEmail(isDemo = isDemo, preferences = notificationPreferences, address = session.user?.email)

    /**
     * Switches the account's delivery email at once and apart from the preset: only the choice is sent, so events chosen
     * elsewhere stay, and the server's answer becomes the state.
     */
    suspend fun setEmailOnDelivery(enabled: Boolean) {
        // Nothing to switch in the demo, or while the server cannot email the account.
        if (deliveryEmail == null) return
        settleNotificationPreferences(api.saveEmailOnDelivery(enabled))
    }

    /**
     * Switches "Dot on updated parcels" (#72) at once on this phone; what was seen is kept either way. An account's choice is
     * saved with its preferences. A choice the account has not taken, made without one or while the server could not
     * take it, stands on this phone until it is saved, and goes to the account when its preferences are next read.
     */
    suspend fun setMarkNewUpdates(enabled: Boolean) = markNewUpdates.set(enabled)

    /** Switches Peek AI on cards, pages and widgets, as [setMarkNewUpdates] switches the list's mark. */
    suspend fun setShowPeekAi(enabled: Boolean) = showPeekAi.set(enabled)

    /**
     * A display choice an account keeps with its preferences ([AccountChoice]), switched on this phone and saved with the
     * account's preferences as stored (`save`); `taking` writes it into an answer.
     */
    private inner class AccountSwitch(
        val choice: AccountChoice,
        private val save: suspend (Boolean) -> NotificationPreferences,
        private val taking: (NotificationPreferences, Boolean) -> NotificationPreferences,
    ) {
        /** The saves on their way: an answer meanwhile does not say whether the latest choice was taken. */
        var saving = 0

        /** The choices made, counted: the answer to an earlier one does not undo a later one. */
        private var write: Job? = null
        private var choices = 0

        suspend fun set(enabled: Boolean) {
            if (choice.enabled.value == enabled) return
            keep(enabled)
            if (isDemo) return
            choice.unsaved = AccountChoice.Unsaved(session.user?.id, enabled)
            saveChoice(enabled)?.join()
        }

        /** Saves the choice. Taken, it follows the account again. */
        private fun saveChoice(enabled: Boolean): Job? {
            if (!session.isAuthenticated || isDemo || isGuest) return null
            // A read of the preferences that lands before the answer leaves the choice standing (follow), and the
            // answer's count turns away one that lands after it. Counting here too would turn away the launch's read
            // when this save fails.
            choices += 1
            saving += 1
            val made = choices
            val generation = session.generation
            val previous = write
            return scope.launch {
                try {
                    previous?.join()
                    if (generation != session.generation) return@launch
                    var saved = save(enabled)
                    if (generation != session.generation) return@launch
                    if (made == choices) {
                        choice.unsaved = null
                    } else {
                        // Switched again meanwhile: that choice stands, and its own save is on its way.
                        saved = taking(saved, choice.enabled.value)
                    }
                    notificationPreferenceSaves += 1
                    notificationPreferences = saved
                } catch (error: Exception) {
                    currentCoroutineContext().ensureActive()
                } finally {
                    if (generation == session.generation) saving -= 1
                }
            }.also { write = it }
        }

        /**
         * The account's choice, as read or saved, unless one made on this phone for this account, or without one, has
         * not been saved: that one stands and goes to the account, or, the account holding it already, follows the
         * account again. One another account made here waits for that account.
         */
        fun follow(stored: Boolean) {
            val unsaved = choice.unsaved
            if (unsaved == null || (unsaved.owner != null && unsaved.owner != session.user?.id)) return keep(stored)
            if (saving > 0) return
            keep(unsaved.enabled)
            if (stored == unsaved.enabled) choice.unsaved = null else saveChoice(unsaved.enabled)
        }

        /** The choice as this phone or the account made it: the widgets follow the cards. */
        private fun keep(enabled: Boolean) {
            if (choice.enabled.value == enabled) return
            choice.keep(enabled)
            if (!holdingDeliverySurfaces) publishDeliveryWidget()
        }
    }

    /**
     * The delivery email writes a time and a distance as the app last opened does: the account learns this phone's clock
     * and units whenever its preferences, as read or saved, have others. Its time zone, which the notifications and the
     * reminders keep to as well, goes along, or alone, only once it isn't the one this phone last told the account
     * ([AccountTimeZone]); no other save sends it. The rest goes as stored, and the email choice is left out, so the
     * server keeps it.
     */
    private fun saveUnitsAndTimeZone() {
        if (!session.isAuthenticated || isDemo || isGuest) return
        val account = session.user?.id ?: return
        val stored = notificationPreferences ?: return
        val clock = if (localizer.use24HourTime) NotificationPreferencesClock.TwentyFour else NotificationPreferencesClock.Twelve
        val distance = if (localizer.distanceUnit == DistanceUnit.Miles) NotificationPreferencesDistance.Mi else NotificationPreferencesDistance.Km
        val zone = ZoneId.systemDefault().id
        val zoneIsNews = AccountTimeZone.isNews(zone, account, defaults)
        val sent = "${clock.rawValue} ${distance.rawValue} $zone"
        if ((stored.clock == clock && stored.distance == distance && !zoneIsNews) || unitsSent == sent) return
        unitsSent = sent
        val saves = notificationPreferenceSaves
        val generation = session.generation
        scope.launch {
            try {
                val saved = api.saveDisplayPreferences(
                    clock = clock.takeIf { it != stored.clock }, distance = distance.takeIf { it != stored.distance },
                    timezone = zone.takeIf { zoneIsNews },
                )
                if (generation != session.generation) return@launch
                if (zoneIsNews) AccountTimeZone.told(zone, account, defaults)
                // Kept: should another device change them, the next difference read here is sent again.
                if (unitsSent == sent && saved.clock == clock && saved.distance == distance) unitsSent = null
                // A switch saved meanwhile stays as its own answer has it: this one may be older.
                if (saves != notificationPreferenceSaves) return@launch
                notificationPreferenceSaves += 1
                notificationPreferences = saved
            } catch (error: Exception) {
                currentCoroutineContext().ensureActive()
                if (generation == session.generation && unitsSent == sent) unitsSent = null
            }
        }
    }

    /**
     * The parcel's page is in front (#72): a parcel with news is seen now, whether or not its dot shows, as of the
     * `news_at` the page showed in [parcel], so that a scan stored meanwhile stays new. Its dot goes at once, its
     * `seen_at` then being that `news_at`, and the server's moment comes after; the account's other devices hear of it
     * at their next read. A read of the list in flight lands all the same, so the page shows the scans it brings, seen
     * as late as this phone marked the parcel. A call that fails says nothing: the next read of the list brings what
     * the server holds.
     */
    suspend fun markSeen(parcel: Parcel) {
        val shown = parcels.firstOrNull { it.id == parcel.id } ?: return
        if (!shown.hasNewUpdate) return
        val news = parcel.newsAt ?: return
        if (isGuest) {
            device.markSeen(parcel.id, news)
            mutationRevision += 1
            parcels = deviceList()
            return
        }
        if (isDemo) {
            upsert(demo.markSeen(parcel.id))
            return
        }
        seeHere(parcel.id, news)
        val generation = session.generation
        val seenAt = try {
            api.markSeen(parcel.id, news)
        } catch (error: Exception) {
            currentCoroutineContext().ensureActive()
            if (generation == session.generation) seenHere.remove(parcel.id)
            return
        }
        if (generation != session.generation) return
        seeHere(parcel.id, seenAt)
    }

    /**
     * The account's parcel is seen at [seenAt] on this phone, unless it was seen later already. Unlike the list's other
     * changes this one lets a read of the list in flight land, which then keeps it ([seenAsHere]): its newer scans show
     * on the open page.
     */
    private fun seeHere(id: UUID, seenAt: String) {
        val index = parcels.indexOfFirst { it.id == id }
        if (index < 0) return
        val marked = DateParser.date(seenAt) ?: return
        val already = parcels[index].seenAt?.let(DateParser::date)
        if (already != null && already > marked) return
        seenHere[id] = seenAt
        parcels = parcels.toMutableList().also { it[index] = it[index].copy(seenAt = seenAt) }
        persistCache()
    }

    /** The account's list as read, each parcel seen as late as this phone marked it; a mark the read has caught up with goes. */
    private fun seenAsHere(read: List<Parcel>): List<Parcel> {
        if (seenHere.isEmpty()) return read
        seenHere.keys.retainAll(read.map { it.id }.toSet())
        return read.map { parcel ->
            val mark = seenHere[parcel.id] ?: return@map parcel
            val markedAt = DateParser.date(mark)
            val readAt = parcel.seenAt?.let(DateParser::date)
            if (markedAt == null || (readAt != null && readAt >= markedAt)) {
                seenHere.remove(parcel.id)
                parcel
            } else {
                parcel.copy(seenAt = mark)
            }
        }
    }

    /** Reads the preferences again without a word when that fails: what is loaded stays. The phone may have moved meanwhile. */
    private suspend fun refreshNotificationPreferences() {
        val saves = notificationPreferenceSaves
        val loaded = try {
            api.notificationPreferences()
        } catch (error: Exception) {
            if (error is CancellationException) currentCoroutineContext().ensureActive()
            return
        }
        if (saves != notificationPreferenceSaves) return
        if (loaded == notificationPreferences) saveUnitsAndTimeZone() else notificationPreferences = loaded
    }

    suspend fun forwardNativePushToken(token: String, language: AppLanguage): Boolean {
        if (notificationEnableInProgress) return false
        if (isDemo || !session.isAuthenticated || defaults.bool(forKey = notificationOptOutKey)) return true
        val user = session.user?.id ?: return false
        if (!NotificationDevicePolicy.belongs(user, notificationOwner)) return true
        val generation = nativePushGeneration
        val sessionGeneration = session.generation
        try {
            api.registerNativePushToken(token, installationId, language, sendTest = false)
            if (generation != nativePushGeneration || !session.isAuthenticated || defaults.bool(forKey = notificationOptOutKey)) {
                tryQuietly { api.unregisterNativePushToken(token) }
                return false
            }
            defaults.set(true, forKey = nativePushRegisteredKey)
            defaults.set(user.uuidString, forKey = notificationOwnerKey)
            notificationsEnabledOnDevice = session.isAuthenticated
            nativePushRegistrationFailed = false
            notificationError = null
            return true
        } catch (error: Exception) {
            currentCoroutineContext().ensureActive()
            if (sessionGeneration == session.generation && error !is CancellationException) {
                nativePushRegistrationFailed = true
                notificationError = localizer.errorMessage(error)
            }
            return false
        }
    }

    /** AppDelegate's `.didFailToReceiveAPNSToken`: Firebase gave this phone no token, so the invitation offers it again. */
    fun nativePushTokenFailed() {
        nativePushRegistrationFailed = true
    }

    private suspend fun list(): List<Parcel> {
        if (isDemo) return demo.list()
        val generation = session.generation
        val last = lastList?.takeIf { it.generation == generation }
        val read = when (val answer = api.readPackageList(last?.tag)) {
            PackageListAnswer.Unchanged -> last?.read ?: throw DeliveryApiError.InvalidResponse()
            is PackageListAnswer.Read -> answer.value.copy(packages = keeping(parcels, answer.value.packages)).also { read ->
                if (generation == session.generation) lastList = answer.tag?.let { ListAnswer(generation, it, read) }
            }
        }
        val queued = read.packages.filter { it.checkingQueued == true }.map { it.id }.toSet()
        val (waiting, running) = read.checking.orEmpty().partition { it.packageId in queued }
        if (waiting.isNotEmpty()) followChecks(waiting.map { it.jobId }, ParcelChecks.QUEUED_FOR, fromStart = true)
        if (running.isNotEmpty()) followChecks(running.map { it.jobId })
        return read.packages
    }

    /**
     * The list as [read], a parcel that is as it was being the one the app has ([held]), and the scans of one that changed
     * around them being the list the app has: the cards and what is worked out from the scans then know them at once for
     * the same, without comparing every scan.
     */
    private fun keeping(held: List<Parcel>, read: List<Parcel>): List<Parcel> {
        val known = held.associateBy { it.id }
        return read.map { parcel ->
            val kept = known[parcel.id]
            when {
                kept == null -> parcel
                kept == parcel -> kept
                kept.trackingEvents == parcel.trackingEvents -> parcel.copy(trackingEvents = kept.trackingEvents)
                else -> parcel
            }
        }
    }

    /** Takes in what a read of the account's list says of its checks ([ParcelChecks]), and waits for their next moment. */
    private fun observeChecks(read: List<Parcel>) {
        scheduleCheckTick(checks.observe(read, now()))
    }

    /**
     * This phone's own parcels as the list shows them, with the checks their last reads said were under way taken in,
     * as the account's list's are.
     */
    private fun deviceList(): List<Parcel> = device.list().also(::observeChecks)

    private fun scheduleCheckTick(next: Instant?) {
        checkTickTask?.cancel()
        checkTickTask = next?.let { moment ->
            scope.launch {
                delay(maxOf(0L, moment.toEpochMilli() - now().toEpochMilli()).milliseconds)
                checkTickTask = null
                scheduleCheckTick(checks.tick(now()))
            }
        }
    }

    /**
     * Follows checks every two seconds: those an opening of the apps brought forward (the list's `checking`) for as long
     * as their marks show ([ParcelChecks.QUEUED_FOR] until each starts, then [ParcelChecks.GIVE_UP]), those a refresh by
     * hand queued for [within] ([ParcelChecks.REFRESH_FOLLOW]). The list is read again as soon as some have ended, so
     * their parcels settle within about two seconds rather than at the next poll, and as soon as one that waited its turn
     * ([fromStart]) is first seen running: a refresh's parcel then shows its mark, and an opening's gives its carrier the
     * time to answer. One read a poll at most. An error stops it: the next poll settles them.
     */
    private fun followChecks(jobIds: List<UUID>, within: Duration = ParcelChecks.GIVE_UP, fromStart: Boolean = false, refresh: Boolean = false) {
        val until = now().plus(within)
        for (jobId in jobIds) {
            val followed = followedChecks[jobId]
            when {
                // A refresh that names a check already followed follows it as its own.
                followed == null || (refresh && !followed.fromStart) -> followedChecks[jobId] =
                    FollowedCheck(maxOf(until, followed?.until ?: until), fromStart || refresh).also { it.started = followed?.started == true }
                // The list names a refresh's check once it runs, and that read marks its parcel.
                !refresh && !fromStart -> {
                    followed.started = true
                    followed.until = maxOf(followed.until, until)
                }
            }
        }
        if (checkFollowTask != null || followedChecks.isEmpty()) return
        val generation = session.generation
        checkFollowTask = scope.launch {
            try {
                while (followedChecks.isNotEmpty()) {
                    delay(ParcelChecks.POLL.toMillis().milliseconds)
                    val current = now()
                    followedChecks.entries.removeAll { it.value.until <= current }
                    val ids = followedChecks.keys.take(20)
                    if (ids.isEmpty()) break
                    val statuses = api.jobStatuses(ids)
                    if (!stillCurrent(generation)) return@launch
                    val ended = ids.filter { statuses[it] != SyncJobStatus.Queued && statuses[it] != SyncJobStatus.Running }
                    val started = ids.filter { id ->
                        val followed = followedChecks[id]
                        statuses[id] == SyncJobStatus.Running && followed != null && followed.fromStart && !followed.started
                    }
                    for (id in started) followedChecks[id]?.let {
                        it.started = true
                        it.until = maxOf(it.until, now().plus(ParcelChecks.GIVE_UP))
                    }
                    followedChecks.keys.removeAll(ended.toSet())
                    if (ended.isNotEmpty() || started.isNotEmpty()) checkReads.withLock { loadAccountParcels(showSpinner = false) }
                }
            } catch (error: Exception) {
                if (error is CancellationException || !stillCurrent(generation)) return@launch
                followedChecks.clear()
            }
            // A follow a sign-out cancelled leaves the next one's handle alone.
            if (stillCurrent(generation)) checkFollowTask = null
        }
    }

    private fun upsert(parcel: Parcel) {
        mutationRevision += 1
        val index = parcels.indexOfFirst { it.id == parcel.id }
        parcels = if (index >= 0) parcels.toMutableList().also { it[index] = parcel } else parcels + parcel
        persistCache()
    }

    private fun persistCache() {
        val userId = session.user?.id ?: return
        cache.save(parcels, userId)
    }

    private fun publishDeliverySurfaces() {
        publishDeliveryWidget()
    }

    /** The parcels on their way, the most pressing first, as the widget picks from them. */
    val nextDeliveries: List<DeliveryWidgetParcel>
        get() = nextDeliveries(followed, localizer, now())

    /** The parcels still followed: a guest's copy the service forgot is history, which the widget and its shortcut pass over. */
    private val followed: List<Parcel>
        get() = if (showsDeviceList) parcels.filter { !device.isFrozen(it.id) } else parcels

    /** The list is this phone's own: a guest's, or the one a sign-in shows over until someone signs in. */
    private val showsDeviceList: Boolean
        get() = isGuest || session.signInOverDeviceList

    private fun publishDeliveryWidget() {
        val snapshot = if (session.isAuthenticated || showsDeviceList) {
            DeliveryWidgetSnapshot(
                generatedAt = now(),
                languageCode = localizer.language.rawValue,
                parcels = carded(widgetOrder(followed, localizer, now(), markNewUpdatesFlow.value, showPeekAiFlow.value)),
            )
        } else {
            null
        }
        // Cards still being drawn come with the next publication, so that the widget reloads once for them.
        if (snapshot != null && widgetPicturesTask != null) return

        // Reloads spend the widget's system budget; skip them when nothing it shows changed.
        val state = DeliveryWidgetState(languageCode = localizer.language.rawValue, parcels = snapshot?.parcels)
        if (state == publishedWidgetState) return
        publishedWidgetState = state
        deliveryWidgetStore.setLanguageCode(localizer.language.rawValue)
        if (snapshot != null) {
            deliveryWidgetStore.save(snapshot)
        } else {
            deliveryWidgetStore.clearSnapshot()
        }
        widgetPictures?.let { DeliveryWidgetPictures.sweep(keeping = snapshot?.parcels.orEmpty().mapNotNull { it.card }, it.folder) }
        widgetCenter.reloadTimelines(DeliveryWidgetSharedStore.kind)
    }

    /**
     * Gives each of the first [DeliveryWidgetSelection.limit] parcels its card once the card's pictures are drawn, and
     * starts drawing those that aren't, once each: a card that could not be drawn is not drawn again while the app
     * runs. The widget shows the others as rows.
     */
    private fun carded(shown: List<DeliveryWidgetParcel>): List<DeliveryWidgetParcel> {
        val artist = widgetPictures ?: return shown
        val missing = mutableListOf<Pair<Parcel, DeliveryWidgetCard>>()
        val carded = shown.mapIndexed { index, item ->
            if (index >= DeliveryWidgetSelection.limit) return@mapIndexed item
            val parcel = parcels.firstOrNull { it.id == item.id } ?: return@mapIndexed item
            val card = DeliveryWidgetPictures.card(parcel, localizer, artist.scale)
            if (!DeliveryWidgetPictures.isDrawn(card, artist.folder)) {
                if (card.pictures !in widgetPicturesFailed) missing += parcel to card
                return@mapIndexed item
            }
            item.copy(card = card)
        }
        if (missing.isNotEmpty() && widgetPicturesTask == null) {
            val language = localizer.language
            val distanceUnit = localizer.distanceUnit
            widgetPicturesTask = scope.launch {
                for ((parcel, card) in missing) {
                    if (!artist.draw(parcel, card, language, distanceUnit)) widgetPicturesFailed += card.pictures
                }
                widgetPicturesTask = null
                publishDeliveryWidget()
            }
        }
        return carded
    }

    private fun beginPolling() {
        pollingTask?.cancel()
        pollingTask = scope.launch {
            while (true) {
                delay(30.seconds)
                if (appActive) load(showSpinner = false)
            }
        }
    }

    /**
     * Brings the device's own parcels up to date, quietly: trouble leaves the list as it is. A round of notification
     * requests cut short is tried again once its time comes. `only`: that parcel alone, read whatever the age of its
     * answer, out of sight when `hidden`.
     */
    private suspend fun loadDeviceParcels(only: UUID? = null, hidden: Boolean = false) {
        val generation = session.generation
        var trouble: Exception? = null
        var contacted = false
        try {
            contacted = device.refresh(all = serverDown != null, only = only, hidden = hidden)
        } catch (error: Exception) {
            if (error is CancellationException) currentCoroutineContext().ensureActive()
            trouble = error
        }
        if (generation != session.generation || !isGuest) return
        // A round the service answered nothing says nothing of it; one that failed for it says it is down.
        if (trouble is ServerDown) noteDown(trouble) else if (trouble == null && contacted) noteUp()
        listReadAt = device.lastCheckedAt
        if (pendingMutations.isEmpty()) {
            val next = deviceList()
            if (next != parcels) {
                parcels = next
            } else {
                // A key let go, a copy the service forgot, or one read again into a parcel already listed through
                // another link, leaves the list as it was.
                takeFrozen(next)
                takeUnlistedDeviceParcels()
                publishDeliverySurfaces()
            }
        }
        retryDeviceAlerts()
    }

    /**
     * The server is down: no error, and a quiet retry, as soon as it asked for and at least once a minute. The edge is
     * asked once whether the maintenance was announced, and until when, and again where the question was lost on the
     * same line. A request that got no answer is asked again a second later before the notice shows, and others failing
     * meanwhile wait for that one: the first requests after the app comes back can go out on a connection closed while
     * it was away. `askedAgain`: the request was already sent again (`askingAgainIfUnanswered`), so the notice shows at
     * once.
     */
    private fun noteDown(down: ServerDown, askedAgain: Boolean = false) {
        if (errorMessage != null) errorMessage = null
        if (authenticationRequired) authenticationRequired = false
        if (down.unanswered && !askedAgain && serverDown == null) {
            when (recheck) {
                Recheck.Idle -> {
                    recheck = Recheck.Waiting
                    askAgain(Maintenance.UNANSWERED_RECHECK) { recheck = Recheck.Sent }
                    return
                }
                Recheck.Waiting -> return
                Recheck.Sent -> Unit
            }
        }
        // A request lost on its way says nothing of a maintenance something answered about before.
        val notice = down.notice ?: serverDown?.takeIf { !it.unanswered } ?: down.told
        if (serverDown != notice) serverDown = notice
        if (down.notice == null && !askedEdge) {
            askedEdge = true
            val generation = session.generation
            scope.launch {
                val edge = api.maintenance()
                val notice = serverDown
                if (session.generation != generation || notice == null) return@launch
                if (edge != null) serverDown = notice.hearing(edge) else if (down.unanswered) askedEdge = false
            }
        }
        askAgain(Maintenance.retryDelay(downRetries, down.retryAfter))
        downRetries += 1
    }

    private fun askAgain(wait: Double, sending: () -> Unit = {}) {
        downRetryTask?.cancel()
        downRetryTask = scope.launch {
            delay(wait.seconds)
            // Its wait is over: the answer that ends the retries ([noteUp]) must not cancel what this load asks next.
            downRetryTask = null
            sending()
            if (appActive) load()
        }
    }

    /**
     * Sends a check asked for by hand again a second later, once, when it got no answer, as a read is (`noteDown`): the
     * first requests after the app comes back can go out on a connection closed while it was away. Not one that waited
     * in vain on a slow line: the reader would wait as long again. The service takes a check asked for twice as one.
     */
    private suspend fun <T> askingAgainIfUnanswered(send: suspend () -> T): T {
        val asked = now()
        return try {
            send()
        } catch (down: ServerDown) {
            if (!down.unanswered || !now().isBefore(asked.plusSeconds(Maintenance.CLOSED_CONNECTION))) throw down
            delay(Maintenance.UNANSWERED_RECHECK.seconds)
            send()
        }
    }

    /** The server answered, the phone went offline or the account changed: the notice goes, and with it the retries. */
    private fun noteUp() {
        downRetryTask?.cancel()
        downRetryTask = null
        downRetries = 0
        askedEdge = false
        recheck = Recheck.Idle
        if (serverDown != null) serverDown = null
    }

    /**
     * Asks again while the list is on screen: soon and a few times while a parcel waits for its carrier's first
     * answer, after 1 s as an opened link is read, then at the pace of the signed-in list.
     */
    private fun beginDevicePolling() {
        pollingTask?.cancel()
        pollingTask = scope.launch {
            var round = 0
            while (true) {
                val soon = device.isWaiting && round < 8
                delay((if (soon) minOf(10.0, 1.5.pow(round)) else 30.0).seconds)
                if (!isGuest) return@launch
                round = if (soon) round + 1 else 0
                if (appActive) loadDeviceParcels()
            }
        }
    }

    /**
     * The parcels followed on this phone before signing in join the account, under the names they had here, and archived
     * or quiet as they were here, each time the account's list starts: at sign-in, at each launch and as an invitation
     * comes or goes. The device lets go of each one the account now has. One whose link the service no longer has, as
     * when it expired, stays here no longer updated, with its note and its files. One the account has no room for stays
     * here, and the list says how many stayed once a sign-in, and again only when that number changes; a claim cut short
     * says nothing, and one that had no answer goes again once the list is read ([bringTheRest]).
     */
    private suspend fun claimDeviceParcels() {
        claimCutShort = false
        val user = session.user ?: return
        val claims = device.claims
        val generation = session.generation
        var full = 0
        for (start in claims.indices step 20) {
            val batch = claims.subList(start, minOf(start + 20, claims.size)).toList()
            val response = try {
                api.claimParcels(ClaimParcelsRequest(batch))
            } catch (error: Exception) {
                // No answer came, or Peek is down. A refusal waits for the next launch.
                val unanswered = error.isUnanswered || error is CancellationException || error is ServerDown
                if (generation == session.generation && unanswered) claimCutShort = true
                if (error is CancellationException) currentCoroutineContext().ensureActive()
                return
            }
            if (generation != session.generation) return
            for (result in response.results) {
                // The note's words, and whether the parcel was archived or quiet here, went with the claim; its files
                // follow, to the parcel this account has now.
                val kept = result.outcome == ClaimParcelResultOutcome.Kept || result.outcome == ClaimParcelResultOutcome.Already
                result.packageId?.let { if (kept) device.handOverNote(result.id, it, user.id) }
                // A parcel its reader marked delivered here is marked on the account too; one that can't be yet shows its
                // scans until it is marked again.
                val packageId = result.packageId
                if (kept && packageId != null && device.isMarkedDelivered(result.id)) {
                    try {
                        api.markDelivered(packageId)
                    } catch (error: Exception) {
                        if (error is CancellationException) currentCoroutineContext().ensureActive()
                    }
                    if (generation != session.generation) return
                }
            }
            // A parcel the account has no room for stays on the device, and so does someone else's that it could not keep.
            device.release(
                response.results.filter {
                    it.outcome == ClaimParcelResultOutcome.Kept || it.outcome == ClaimParcelResultOutcome.Already
                }.map { it.id }.toSet(),
            )
            // One of this phone's own whose link is gone, as when it expired, stays too, with its note and its files, no
            // longer updated, for the reader to delete.
            device.freeze(
                response.results.filter {
                    it.outcome == ClaimParcelResultOutcome.Unavailable && !device.isViewer(it.id)
                }.map { it.id }.toSet(),
            )
            full += response.results.count { it.outcome == ClaimParcelResultOutcome.Quota }
        }
        if (LeftOnDeviceMemory.isNews(full, user.id, defaults)) leftOnDevice = LeftOnDevice(full)
    }

    private fun monitorJobs(jobIds: List<UUID>) {
        pendingJobIds += jobIds
        if (jobMonitoringTask != null || pendingJobIds.isEmpty()) return
        val generation = session.generation
        jobMonitoringTask = scope.launch {
            while (isActive && pendingJobIds.isNotEmpty()) {
                val current = pendingJobIds.toList()
                try {
                    api.waitForJobs(current)
                    pendingJobIds -= current.toSet()
                    load(showSpinner = false)
                } catch (_: Exception) {
                    if (!stillCurrent(generation)) return@launch
                    pendingJobIds -= current.toSet()
                    // A failed check says why on its parcel, read again here: the list's notice is for a list that can't be
                    // read. A lapsed sign-in signs out on its own.
                    load(showSpinner = false)
                }
            }
            // A monitor a sign-out or deletion cancelled ends in stillCurrent, with no error and the next one's handle left alone.
            if (!stillCurrent(generation)) return@launch
            jobMonitoringTask = null
            if (pendingJobIds.isNotEmpty()) monitorJobs(emptyList())
        }
    }

    /**
     * Reads the list once while the first check of a parcel without a carrier still runs: 10 seconds into it the server
     * asks who delivers it. As the web's `readWhileChecking`.
     */
    private fun readWhileChecking(jobIds: List<UUID>) {
        val generation = session.generation
        scope.launch {
            delay(10_500.milliseconds)
            if (stillCurrent(generation) && jobIds.any { it in pendingJobIds }) load(showSpinner = false)
        }
    }

    /**
     * The token Firebase gives, waited for up to 8 seconds; null as soon as Firebase says it can give none after the
     * question asked when [failures] were counted, so the reader is told at once instead of after the whole wait.
     */
    private suspend fun waitForApnsToken(failures: Int): String? {
        notifications.currentDeviceToken?.let { return it }
        repeat(80) {
            delay(100.milliseconds)
            notifications.currentDeviceToken?.let { return it }
            if (notifications.deviceTokenFailures != failures) return null
        }
        return null
    }

    /**
     * Swift's `(try? session.checkGeneration(generation)) != nil`: the identity is still the one the work began for.
     * The caller's own cancellation goes on.
     */
    private suspend fun stillCurrent(generation: UUID): Boolean {
        currentCoroutineContext().ensureActive()
        return session.generation == generation
    }

    companion object {
        /**
         * Two notifications about one link this close together, in seconds, have its parcel read once: one that came in
         * and was then opened, say.
         */
        const val NOTIFIED_READ_GAP = 10L

        private const val installationIdKey = "sdt.installationID.v1"

        // As JSONEncoder.deliveryTracker writes the iPhone's models.
        private val exportEncoder = JsonEncoder(sortedKeys = true, swiftKeys = true)

        /**
         * `midnights` are those the details are also worded for, as the widgets show them while the app stays closed. A
         * day Peek AI doubts takes its "?" while `showPeekAi` ([peekAiExpectedDay]).
         */
        fun nextDeliveries(
            parcels: List<Parcel>,
            localizer: Localizer,
            now: Instant = AppClock.now(),
            midnights: List<Instant> = emptyList(),
            showPeekAi: Boolean = true,
        ): List<DeliveryWidgetParcel> {
            val ordered = ParcelOrganizer.visible(parcels, query = "", status = ParcelStatusFilter.Active, carrier = null, sort = ParcelSort.Eta, now = now)
            return ordered.map { parcel ->
                val item = widgetParcel(parcel, localizer, now, midnights) {
                    localizer.peekAiExpectedDay(parcel, showPeekAi, it) to localizer.peekAiExpectedDayAlone(parcel, showPeekAi, it)
                }
                // Where its line holds one or the other, a parcel the carrier has keeps its day, which says it is
                // expected; one not handed over yet keeps its stage, as a label's date often doesn't hold, and so does
                // one that needs the reader ("At customs"), which its day alone would read as on its way.
                val keepsStage = parcel.currentStage in setOf(null, TrackingStage.Pending, TrackingStage.Registered) || parcel.attention(now) != null
                if (keepsStage) item else item.copy(dayAlone = true)
            }
        }

        /** The first [DeliveryWidgetSelection.limit] parcels in the widget's order ([widgetOrder]). */
        fun widgetDeliveries(
            parcels: List<Parcel>, localizer: Localizer, now: Instant = AppClock.now(), markNewUpdates: Boolean = true, showPeekAi: Boolean = true,
        ): List<DeliveryWidgetParcel> = widgetOrder(parcels, localizer, now, markNewUpdates, showPeekAi).take(DeliveryWidgetSelection.limit)

        /**
         * The widget's parcels, in its order ([DeliveryWidgetSelection.ordered]): those on their way, then those
         * delivered within the last day, the latest first. Their details are also worded for the next midnights. Each
         * carries the dot its card in the app shows while "Dot on updated parcels" is on ([DeliveryWidgetParcel.newUpdate]),
         * and Peek AI's words while Peek AI is on ([DeliveryWidgetParcel.peekAi]).
         */
        fun widgetOrder(
            parcels: List<Parcel>, localizer: Localizer, now: Instant = AppClock.now(), markNewUpdates: Boolean = true, showPeekAi: Boolean = true,
        ): List<DeliveryWidgetParcel> {
            val zone = ZoneId.systemDefault()
            val midnights = DeliveryWidgetDays.midnights(after = now, zone = zone).toSortedSet()
            for (parcel in parcels) {
                // The end of a delivery round's day, at midnight on the carrier's clock: the parcel then waits among the
                // others. And the end of its round, which can be days later: the list then flags it for no update.
                listOfNotNull(parcel.deliveryRoundDayEnd, parcel.deliveryRoundEnd).filter { it > now }.forEach(midnights::add)
                for (value in listOfNotNull(parcel.expectedDelivery, parcel.carrierData?.expectedDeliveryFrom)) {
                    val day = DateParser.deliveryDate(value)?.atZone(zone)?.toLocalDate() ?: continue
                    for (offset in -1L..1L) {
                        val transition = day.plusDays(offset).atStartOfDay(zone).toInstant()
                        if (transition > now) midnights.add(transition)
                    }
                }
            }
            val days = midnights.toList()
            // Only those the widget shows are worded: most of a long list was delivered long ago.
            val recent = parcels.filter { parcel ->
                parcel.isDelivered && parcel.currentEvent?.displayDate?.let { DeliveryWidgetSelection.isShown(it, now) } == true
            }
            val delivered = ParcelOrganizer
                .visible(recent, query = "", status = ParcelStatusFilter.Delivered, carrier = null, sort = ParcelSort.Updated, now = now)
                .mapNotNull { parcel ->
                    val arrived = parcel.currentEvent?.displayDate ?: return@mapNotNull null
                    widgetParcel(parcel, localizer, now, days) { localizer.parcelCompletionDate(parcel, it) to null }.copy(deliveredAt = arrived)
                }
            // The iPhone's nextDeliveries estimates with Date() rather than this `now`; passing it on can only make the two agree.
            val ordered = DeliveryWidgetSelection.ordered(
                onTheWay = nextDeliveries(parcels, localizer, now, days, showPeekAi), delivered = delivered, now = now,
            )
            // What the widget shows besides: where the app's list puts each parcel, which is its Next up, the
            // carrier shown, and the last steps of the first parcels. Whichever ends up alone in the list is among
            // them: one on its way comes first, and with none, the one delivered last stays longest and leads. The
            // sections and Next up are also written for the next midnights, as the details are.
            // A parcel's section doesn't depend on the others, and Next up is one on its way.
            val ids = ordered.mapTo(HashSet()) { it.id }
            val shown = parcels.filter { it.id in ids }
            fun sections(at: Instant) = ParcelOrganizer.sections(shown, at).flatMap { section -> section.parcels.map { it.id to section.kind.rawValue } }.toMap()
            val sections = sections(now)
            val next = ParcelOrganizer.nextDelivery(shown, now)?.id
            val sectionsLater = days.map(::sections)
            val nextLater = days.map { ParcelOrganizer.nextDelivery(shown, it)?.id }
            val byId = shown.associateBy { it.id }
            return ordered.mapIndexed { index, item ->
                val parcel = byId[item.id] ?: return@mapIndexed item
                val section = sections[item.id]
                val nextUp = item.id == next
                val peekAi = localizer.parcelPeekAiWords(parcel, showPeekAi, now)
                val later = DeliveryWidgetDays.later(DeliveryWidgetWording(now, item.detail, section, nextUp, day = item.day), days) { midnight ->
                    val at = days.indexOf(midnight)
                    val worded = item.worded(midnight)
                    DeliveryWidgetWording(midnight, worded.detail, sectionsLater[at][item.id], item.id == nextLater[at], day = worded.day)
                }
                item.copy(
                    later = later, section = section, nextUp = nextUp, carrierId = parcel.displayedCarrier.rawValue,
                    steps = if (index < DeliveryWidgetSelection.limit) widgetSteps(parcel, localizer).ifEmpty { null } else null,
                    newUpdate = true.takeIf { parcel.marksNewUpdate(markNewUpdates) },
                    peekAi = peekAi, peekAiUntil = peekAi?.let { parcelPeekAi(parcel, now)?.let { localizer.peekAiWordsUntil(it, now) } },
                )
            }
        }

        /**
         * The parcel's last steps, the first rows of its page's journal ([journalEntries]), so another carrier's copy of a
         * scan is no step of its own; as the page words them: when, the carrier's words (else its stage's), the place, else
         * its town on the map, and the time. A country alone on the map is the end of a line drawn there, which its carrier
         * never wrote.
         */
        private fun widgetSteps(parcel: Parcel, localizer: Localizer): List<DeliveryWidgetStep> = parcel.journalEntries
            .mapNotNull { (event) -> DateParser.date(event.occurredAt)?.let { event to it } }
            .take(DeliveryWidgetSelection.steps)
            .map { (event, at) ->
                val day = event.calendarDay
                DeliveryWidgetStep(
                    // A step dated by its day alone is on that day where the reader is, and has no time.
                    at = day ?: at,
                    text = localizer.journalWording(event, parcel.wasSentBack),
                    place = event.journalLocation?.let { TrackingLocation.spoken(it, event.place, localizer.language, event.writtenPlace) }
                        ?: event.place?.takeIf { it.precision == EventPlacePrecision.City }?.name,
                    clock = if (day == null) localizer.clockTime(at) else "",
                )
            }

        /** `words` when the parcel is expected or arrived, as of a moment, and the day it is expected alone where that is shorter. */
        private fun widgetParcel(
            parcel: Parcel,
            localizer: Localizer,
            now: Instant,
            midnights: List<Instant>,
            words: (Instant) -> Pair<String?, String?>,
        ): DeliveryWidgetParcel {
            fun wording(at: Instant): DeliveryWidgetWording {
                val (detail, day) = words(at)
                return DeliveryWidgetWording(at, detail ?: localizer.widgetStatus(parcel, at), day = day)
            }
            val first = wording(now)
            val roundEnd = parcel.deliveryRoundDayEnd.takeIf { parcel.isOnDeliveryRound(now) }
            // As the list's rows mark it, in transit again once its round's day is over.
            val stage = widgetRowStage(parcel, localizer, now)
            return DeliveryWidgetParcel(
                id = parcel.id,
                label = parcel.label.nonEmpty ?: localizer.text("common.parcel"),
                carrier = CarrierCatalog.shared.info(parcel.displayedCarrier, localizer.language).displayName,
                trackingNumber = CarrierCatalog.format(parcel.trackingNumber, parcel.carrier),
                detail = first.detail,
                day = first.day,
                // Out for delivery on a round that is over, it waits among the others.
                isOutForDelivery = parcel.isOnDeliveryRound(now),
                roundEndsAt = roundEnd,
                afterRound = roundEnd?.let { widgetRowStage(parcel, localizer, it) }?.takeIf { it != stage },
                stage = stage,
                named = parcel.label.nonEmpty != null,
                later = DeliveryWidgetDays.later(than = first, at = midnights, wording = ::wording),
            )
        }

        /** How a widget's row marks the parcel at `now` ([widgetStage]). */
        private fun widgetRowStage(parcel: Parcel, localizer: Localizer, now: Instant): DeliveryWidgetStage {
            val stage = parcel.widgetStage(now)
            val key = if (parcel.returnInProgress || stage == parcel.currentStage) parcel.displayStatus.key else TrackingStage.InTransit.localizationKey
            val status = localizer.widgetStatus(parcel, now)
            return DeliveryWidgetStage.of(stage, status, localizer.widgetShortStatus(key, status))
        }

        private fun installationIdentifier(defaults: UserDefaults, key: String): UUID {
            defaults.string(forKey = key)?.let(::uuid)?.let { return it }
            val value = UUID.randomUUID()
            defaults.set(value.uuidString, forKey = key)
            return value
        }
    }
}

/**
 * How many of this phone's parcels an account was last told had stayed here for want of room, so that bringing them
 * along again at a launch, or as an invitation comes or goes, says nothing new. Signing out forgets it.
 */
object LeftOnDeviceMemory {
    private fun key(userId: UUID): String = "sdt.leftOnDevice.v1.${userId.uuidString}"

    /**
     * Whether `count` parcels staying here is news to the account: some stay, and not as many as it was last told.
     * Remembers the count as told; none staying forgets it.
     */
    fun isNews(count: Int, userId: UUID, defaults: UserDefaults): Boolean {
        val key = key(userId)
        val told = defaults.string(forKey = key)?.toIntOrNull() ?: 0
        if (count <= 0) {
            if (told != 0) defaults.removeObject(forKey = key)
            return false
        }
        if (count == told) return false
        defaults.set(count.toString(), forKey = key)
        return true
    }

    fun forget(userId: UUID, defaults: UserDefaults) {
        defaults.removeObject(forKey = key(userId))
    }
}

/**
 * The time zone this phone last told an account, which its notifications, its reminders and its delivery email are
 * written in. The phone tells it again only once its own zone is another one, so that of two phones in two zones the
 * account keeps the zone told last, whichever is opened. Signing out forgets it.
 */
object AccountTimeZone {
    private fun key(userId: UUID): String = "sdt.accountTimeZone.v1.${userId.uuidString}"

    fun isNews(zone: String, userId: UUID, defaults: UserDefaults): Boolean = defaults.string(forKey = key(userId)) != zone

    fun told(zone: String, userId: UUID, defaults: UserDefaults) {
        defaults.set(zone, forKey = key(userId))
    }

    fun forget(userId: UUID, defaults: UserDefaults) {
        defaults.removeObject(forKey = key(userId))
    }
}

/** What the widget displays; the snapshot's timestamp alone never needs a reload. */
private data class DeliveryWidgetState(val languageCode: String, val parcels: List<DeliveryWidgetParcel>?)

@Serializable
private class DemoExport(val exportedAt: String, val mode: String, val packages: List<Parcel>)

/**
 * Swift's `try?` (or an empty `catch`) on the caller's path. The caller's own cancellation goes on, as every catch on
 * its path lets it; any other CancellationException is the account changing under the call (`checkGeneration`),
 * which ends here as the Swift ends it.
 */
private suspend inline fun tryQuietly(block: () -> Unit) {
    try {
        block()
    } catch (_: CancellationException) {
        currentCoroutineContext().ensureActive()
    } catch (_: Exception) {
    }
}
