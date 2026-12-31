package com.plhery.peekdeliverytracker

import android.app.Activity
import android.content.BroadcastReceiver
import android.content.ComponentCallbacks
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.res.Configuration
import android.util.Log
import androidx.core.content.ContextCompat
import androidx.lifecycle.DefaultLifecycleObserver
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleOwner
import com.plhery.peekdeliverytracker.core.AccountInvitationMemory
import com.plhery.peekdeliverytracker.core.AddByEmailStore
import com.plhery.peekdeliverytracker.core.CarrierPicks
import com.plhery.peekdeliverytracker.core.ShopAddPace
import com.plhery.peekdeliverytracker.core.ShopConnections
import com.plhery.peekdeliverytracker.core.ShopImports
import com.plhery.peekdeliverytracker.core.addByEmailClient
import com.plhery.peekdeliverytracker.core.AnalyticsCatalog
import com.plhery.peekdeliverytracker.core.AnalyticsLifecycleObserver
import com.plhery.peekdeliverytracker.core.AppClock
import com.plhery.peekdeliverytracker.core.AppConfiguration
import com.plhery.peekdeliverytracker.core.AppLanguage
import com.plhery.peekdeliverytracker.core.AppNotices
import com.plhery.peekdeliverytracker.core.AssistantsStore
import com.plhery.peekdeliverytracker.core.SharedResources
import com.plhery.peekdeliverytracker.core.ShopImportStore
import com.plhery.peekdeliverytracker.core.ShopGuest
import com.plhery.peekdeliverytracker.core.ShopImportClient
import com.plhery.peekdeliverytracker.core.OwnerShopImportClient
import com.plhery.peekdeliverytracker.core.guestShopImportClient
import com.plhery.peekdeliverytracker.core.assistantsClient
import com.plhery.peekdeliverytracker.core.shopImportClient
import com.plhery.peekdeliverytracker.core.ParcelOrdersStore
import com.plhery.peekdeliverytracker.core.ShopWaitsStore
import com.plhery.peekdeliverytracker.core.parcelOrdersClient
import com.plhery.peekdeliverytracker.core.shopWaitsClient
import com.plhery.peekdeliverytracker.core.AuthenticationState
import com.plhery.peekdeliverytracker.core.PushKind
import com.plhery.peekdeliverytracker.core.CarrierBrandAssets
import com.plhery.peekdeliverytracker.core.CarrierCatalog
import com.plhery.peekdeliverytracker.core.CarrierCatalogRefreshResult
import com.plhery.peekdeliverytracker.core.ClockPreference
import com.plhery.peekdeliverytracker.core.DeliveryAnalytics
import com.plhery.peekdeliverytracker.core.DeliveryApiClient
import com.plhery.peekdeliverytracker.core.FriendsActivityStore
import com.plhery.peekdeliverytracker.core.FriendInvitationStore
import com.plhery.peekdeliverytracker.core.FriendsClient
import com.plhery.peekdeliverytracker.core.FriendsStore
import com.plhery.peekdeliverytracker.core.friends
import com.plhery.peekdeliverytracker.core.DeliveryEmail
import com.plhery.peekdeliverytracker.core.DeliveryWidgetSharedStore
import com.plhery.peekdeliverytracker.core.DemoRepository
import com.plhery.peekdeliverytracker.core.DeviceNoteFiles
import com.plhery.peekdeliverytracker.core.DeviceOrders
import com.plhery.peekdeliverytracker.core.DeviceParcelClient
import com.plhery.peekdeliverytracker.core.DeviceParcelFiles
import com.plhery.peekdeliverytracker.core.DeviceParcels
import com.plhery.peekdeliverytracker.core.HttpTransport
import com.plhery.peekdeliverytracker.core.DistancePreference
import com.plhery.peekdeliverytracker.core.Localizer
import com.plhery.peekdeliverytracker.core.NativeVerification
import com.plhery.peekdeliverytracker.core.ParcelChecks
import com.plhery.peekdeliverytracker.core.ParcelLinkReader
import com.plhery.peekdeliverytracker.core.ParcelLinkStore
import com.plhery.peekdeliverytracker.core.ParcelSharePreview
import com.plhery.peekdeliverytracker.core.ParcelStore
import com.plhery.peekdeliverytracker.core.PlayIntegrityTokens
import com.plhery.peekdeliverytracker.core.PostcodeMemory
import com.plhery.peekdeliverytracker.core.PushNotifications
import com.plhery.peekdeliverytracker.core.ReviewPrompt
import com.plhery.peekdeliverytracker.core.ReviewRequester
import com.plhery.peekdeliverytracker.core.ServerAnswer
import com.plhery.peekdeliverytracker.core.ServerSetting
import com.plhery.peekdeliverytracker.core.SessionStore
import com.plhery.peekdeliverytracker.core.SwipeAction
import com.plhery.peekdeliverytracker.core.TextMeasurer
import com.plhery.peekdeliverytracker.core.TrackingLocation
import com.plhery.peekdeliverytracker.core.UserDefaults
import com.plhery.peekdeliverytracker.core.WebAuthenticating
import com.plhery.peekdeliverytracker.core.WeightPreference
import com.plhery.peekdeliverytracker.core.api.ShopLinkResponse
import com.plhery.peekdeliverytracker.core.identifying
import com.plhery.peekdeliverytracker.platform.AndroidPushNotifications
import com.plhery.peekdeliverytracker.platform.AppFunctionLinks
import com.plhery.peekdeliverytracker.platform.AppNotifications
import com.plhery.peekdeliverytracker.platform.BuildSettings
import com.plhery.peekdeliverytracker.platform.CacheExportFiles
import com.plhery.peekdeliverytracker.platform.CarrierCatalogLoader
import com.plhery.peekdeliverytracker.platform.CustomTabSignIn
import com.plhery.peekdeliverytracker.platform.Device
import com.plhery.peekdeliverytracker.platform.DeviceParcelsFile
import com.plhery.peekdeliverytracker.platform.AndroidAttestationKeys
import com.plhery.peekdeliverytracker.platform.KeystoreAttestation
import com.plhery.peekdeliverytracker.platform.KeystoreSecretStore
import com.plhery.peekdeliverytracker.platform.LauncherShortcuts
import com.plhery.peekdeliverytracker.platform.LocalNetworkPermission
import com.plhery.peekdeliverytracker.platform.MemoryCookieJar
import com.plhery.peekdeliverytracker.platform.NotificationPermission
import com.plhery.peekdeliverytracker.platform.NoAppleSignIn
import com.plhery.peekdeliverytracker.platform.OkHttpTransport
import com.plhery.peekdeliverytracker.platform.ParcelCacheFolder
import com.plhery.peekdeliverytracker.platform.PeekHttp
import com.plhery.peekdeliverytracker.platform.PreferencesDefaults
import com.plhery.peekdeliverytracker.platform.PushTokens
import com.plhery.peekdeliverytracker.platform.QueuedDeviceParcelStorage
import com.plhery.peekdeliverytracker.platform.ReadAheadSecretStore
import com.plhery.peekdeliverytracker.platform.SensorArrivalMotion
import com.plhery.peekdeliverytracker.platform.Store
import com.plhery.peekdeliverytracker.platform.WebViewShopPages
import com.plhery.peekdeliverytracker.platform.WebViewTurnstilePages
import com.plhery.peekdeliverytracker.platform.askingForLocalNetwork
import com.plhery.peekdeliverytracker.platform.serverFolder
import com.plhery.peekdeliverytracker.ui.TurnstileSheet
import com.plhery.peekdeliverytracker.ui.arrival.ArrivalMotionSource
import com.plhery.peekdeliverytracker.ui.deliveries.AccountInvitationVisit
import com.plhery.peekdeliverytracker.ui.deliveries.LaunchPreviews
import com.plhery.peekdeliverytracker.ui.deliveries.ParcelLinkSheetState
import com.plhery.peekdeliverytracker.ui.draw.MapTextWidths
import com.plhery.peekdeliverytracker.ui.settings.ShopFinds
import com.plhery.peekdeliverytracker.ui.settings.ShopWebPages
import com.plhery.peekdeliverytracker.ui.theme.CarrierIdentities
import com.plhery.peekdeliverytracker.widget.DeliveryWidgetUpdates
import com.plhery.peekdeliverytracker.widget.GlanceWidgetCenter
import com.plhery.peekdeliverytracker.widget.WidgetCardPictures
import java.util.UUID
import kotlin.time.Duration
import kotlin.time.Duration.Companion.seconds
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Deferred
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.MainScope
import kotlinx.coroutines.cancel
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.collectLatest
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.distinctUntilChanged
import kotlinx.coroutines.flow.drop
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import okhttp3.HttpUrl.Companion.toHttpUrlOrNull
import okhttp3.OkHttpClient

/**
 * The stores the iPhone app makes at launch (PeekDeliveryTrackerApp's `init`, `DeliveryAnalytics.shared`,
 * `NativeVerification.shared`, `CarrierCatalog.shared`) and what its root view starts with them (RootView's tasks), made
 * by PeekApplication once for the process and again for each server it switches to. Every store shares `scope`, the
 * `MainScope()` these stores keep: on the main thread, cancelled only once the app leaves their server ([close]). The
 * screens read the stores' StateFlows.
 *
 * It is made off the main thread ([make]): the stores read their secrets and files as they are made, and the session's
 * is read then too, for the bootstrap ([ReadAheadSecretStore]). The device's parcels are saved on a thread of their own
 * ([QueuedDeviceParcelStorage]). The session is still saved on the main thread, as the iPhone saves it: SessionStore
 * saves it and then takes it in, with no suspension between, so a sign-out can never land in between and see a late
 * write bring the account back, and a save that failed is the sign-in's or refresh's failure.
 *
 * What the app cannot do yet is a stand-in (platform/StandIns.kt): Sign in with Apple and device attestation. Web
 * sign-in opens a Custom Tab (platform/CustomTabSignIn.kt). Pushes come through Firebase Cloud Messaging in a build
 * with its settings, and in no other (platform/FirebasePush.kt).
 * The home screen widget reads what the store publishes for it, and the cards' pictures it draws (widget/); the next
 * delivery's shortcut on the app's icon follows it (platform/LauncherShortcuts.kt).
 */
class AppContainer(
    private val context: Context,
    val configuration: AppConfiguration = BuildSettings.configuration,
    http: OkHttpClient = PeekHttp.client(MemoryCookieJar()),
    val scope: CoroutineScope = MainScope(),
    private val debug: Boolean = BuildConfig.DEBUG,
    /** What a parcel's link reads: the API's, unless a test gives its own. */
    linkReader: ParcelLinkReader? = null,
    /** POST_NOTIFICATIONS' question from the window on screen: the process's, which each window registers with. */
    notificationPermission: NotificationPermission = (context as? PeekApplication)?.notificationPermission ?: NotificationPermission(context),
    /** The local network's question, on a server of the reader's own: the process's, which each window registers with. */
    internal val localNetwork: LocalNetworkPermission = (context as? PeekApplication)?.localNetworkPermission ?: LocalNetworkPermission(context),
    /** The notifications the app posts and takes away: the process's. */
    val posted: AppNotifications = (context as? PeekApplication)?.posted ?: AppNotifications(context),
    /** Web sign-in in an Auth Tab or a Custom Tab over the window in front: the process's, which each window registers with. */
    webAuthentication: WebAuthenticating = (context as? PeekApplication)?.signInTab ?: CustomTabSignIn(),
    /**
     * The pushes' tokens: Firebase Cloud Messaging's in Google Play's build with its settings, UnifiedPush's or the
     * inbox's in F-Droid's and in Google Play's on a server without Firebase ([Store]), or a test's; null without them.
     */
    pushTokens: PushTokens? = Store.pushTokens(context),
) {
    /** The launch: the same for every window of the process, another once the system made the process again. */
    val launch: UUID = UUID.randomUUID()

    /** `UserDefaults.standard`. */
    val defaults: UserDefaults = PreferencesDefaults.standard(context)

    /**
     * Ends the names of what the stores keep for this server: its secrets, its files under `servers/<host>/`, its ids
     * and its catalog. Empty on the build's own server, whose names stay as they were.
     */
    private val suffix = configuration.storageSuffix

    /** The app group's defaults, which the iPhone shares with its widget. */
    private val groupDefaults: UserDefaults = PreferencesDefaults.appGroup(context, configuration.appGroupIdentifier)

    /** What the store publishes for the widget, which the next delivery's shortcut on the app's icon follows too. */
    private val deliveryWidgetStore = DeliveryWidgetSharedStore(groupDefaults)

    private val userAgent = PeekHttp.userAgent(BuildConfig.VERSION_CODE)
    private val log: ((String) -> Unit)? = if (debug) { line -> Log.d("PeekHttp", line) } else null

    /**
     * URLSession.shared: the API, sign-in, catalog and link requests, cookies kept for the process. On another server than
     * Peek's, the first that would reach the reader's local network, for the API or for a sign-in with a host of its own,
     * waits for Android's question ([LocalNetworkPermission]).
     */
    val transport: HttpTransport = OkHttpTransport(http, log).identifying(userAgent).let {
        if (ServerSetting.isPeeks(configuration)) it
        else it.askingForLocalNetwork(localNetwork, listOfNotNull(configuration.apiBaseUrl, configuration.supabaseUrl))
    }

    /** Whether Android keeps the app from the reader's own server, on their local network, and it answers at no other address. */
    suspend fun serverHeldBack(): Boolean {
        val host = configuration.apiBaseUrl.toHttpUrlOrNull()?.host ?: return false
        if (ServerSetting.isPeeks(configuration) || !localNetwork.holdsBack(host)) return false
        return ServerSetting.ask(configuration.apiBaseUrl, transport, heldBack = true) ==
            ServerAnswer.Refused(ServerSetting.Failure.LocalNetwork)
    }

    /**
     * `Localizer()`: the language saved here, else the phone's first the app speaks, and the phone's again when they
     * change ([deviceLanguagesChanged]). Where the copy names the iPhone, its `.android` variant names this device and
     * Android's settings, as an iPad reads `.ipad`. Its clock, distance and weight units are those saved, Automatic
     * following the phone's, read again when they may have changed ([deviceFormatsChanged]); where no weight unit is saved,
     * the one the distance units saved brought, saved once ([savedWeight]).
     */
    val localizer = Localizer(
        deviceLanguage(), variant = "android",
        clockPreference = ClockPreference.from(defaults.string(ClockPreference.storageKey)),
        systemUses24HourTime = Device.uses24HourTime(context),
        distancePreference = DistancePreference.from(defaults.string(DistancePreference.storageKey)),
        systemDistanceUnit = Device.distanceUnit(),
        weightPreference = savedWeight(),
        systemWeightUnit = Device.weightUnit(),
    )

    /**
     * The weight unit saved; where none is, the one the distance units saved brought before weights had their own
     * choice, saved once so that a later change of distance units leaves weights as they are.
     */
    private fun savedWeight(): WeightPreference {
        defaults.string(WeightPreference.storageKey)?.let { return WeightPreference.from(it) }
        return WeightPreference.carriedFrom(DistancePreference.from(defaults.string(DistancePreference.storageKey)))
            .also { defaults.set(it.code, forKey = WeightPreference.storageKey) }
    }

    /** The language the phone's languages gave, taken without being chosen; null once a change has been seen. */
    private var followed: AppLanguage? = null

    /** `DeliveryAnalytics.shared`, through an ephemeral session of its own: its cookies are its alone, in memory. */
    val analytics = DeliveryAnalytics(
        app = configuration,
        transport = OkHttpTransport(http.newBuilder().cookieJar(MemoryCookieJar()).build(), log).identifying(userAgent),
        defaults = defaults,
        scope = scope,
        platform = { Device.analyticsPlatform(context) },
        version = BuildConfig.VERSION_NAME,
        store = Device.store,
        preferredLanguages = Device::systemLanguages,
        collects = !Device.isEmulator,
        catalog = AnalyticsCatalog.bundled,
        // Read once a sighting goes, after start: the parcels are made by then.
        deviceParcels = { parcels.followedHere },
        build = BuildConfig.VERSION_CODE.toString(),
    )

    private val analyticsObserver = AnalyticsLifecycleObserver(analytics, scope)

    /** Whether the root has shown, its first screen counted ([analytics]); the links opened before then wait for it. */
    private var rootShown = false
    private var linksBeforeRoot = 0

    /** The widget's taps before the root showed, by spot ([widgetOpened]). */
    private val widgetOpensBeforeRoot = mutableListOf<String>()

    /** `ArrivalMotion`'s device motion, which the welcome's parcel tilts with: the phone's sensors. */
    val motion: ArrivalMotionSource = SensorArrivalMotion(context)

    val session = SessionStore(
        configuration = configuration,
        defaults = defaults,
        persistence = ReadAheadSecretStore(KeystoreSecretStore.of(context, "com.plhery.PeekDeliveryTracker.auth" + suffix)),
        transport = transport,
        appleSignIn = NoAppleSignIn,
        webAuthentication = webAuthentication,
        scope = scope,
        analytics = analytics::action,
        webSignIns = KeystoreSecretStore.of(context, "com.plhery.PeekDeliveryTracker.webSignIn" + suffix),
    )

    /** The address a web sign-in ended on after the process that waited for it had ended ([SessionStore.finishSignIn]). */
    fun signInReturned(address: String) {
        scope.launch { session.finishSignIn(address) }
    }

    /** `NativeTurnstilePresenter.shared`: the browser check's sheet, in a WebView, over whichever window is in front. */
    val turnstile = TurnstileSheet(WebViewTurnstilePages)

    /**
     * `NativeVerification.shared`, its records in the keychain service the iPhone keeps them in. A key the phone's secure
     * hardware attests stands in for App Attest (KeystoreAttestation), with Play Integrity's word in the Play build, the
     * browser check where it cannot. The app has no Sentry: a Play Integrity configuration bug goes to the log.
     */
    val verification = NativeVerification(
        provider = KeystoreAttestation(
            defaults,
            // Play Integrity's tokens are readable by Peek's Cloud project alone: another server gets the attestation alone.
            tokens = (if (suffix.isEmpty()) Store.standardIntegrity(context) else null)?.let { api ->
                PlayIntegrityTokens(api, report = { code -> Log.w("NativeVerification", "Play Integrity error $code") })
            },
            keys = AndroidAttestationKeys(context),
            server = suffix,
        ),
        present = turnstile,
        persistence = KeystoreSecretStore.of(context, "com.plhery.PeekDeliveryTracker.appAttest" + suffix),
        language = { localizer.language },
        defaults = defaults,
        server = suffix,
    )

    private val pushes = AndroidPushNotifications(
        context, notificationPermission, pushTokens, received = { forwardPushToken(it) }, failed = { parcels.nativePushTokenFailed() },
        removeAccount = posted::removeAccount,
    )

    val notifications: PushNotifications = pushes

    /**
     * When the app asks for a rating (ReviewPrompt), in this version. A debug build's `sdt.debug.reviewDue` asks at
     * every calm moment, as the iPhone's `-sdt.debug.reviewDue YES`, over the demo too.
     */
    val reviewPrompt = ReviewPrompt(defaults, BuildConfig.VERSION_NAME, forced = ::reviewForced)

    /** `ReviewPrompt.forced`: a debug build's `sdt.debug.reviewDue`, read at each use as the iPhone reads it. */
    private fun reviewForced(): Boolean = debug && defaults.bool(DEBUG_REVIEW_DUE)

    /** The carriers this phone's reader said deliver a parcel; how often the one tapped has it is counted (`CarrierPicks`). */
    val carrierPicks = CarrierPicks(defaults) { outcome, spot, reason ->
        analytics.action("parcel-carrier-ask-answered", outcome, spot = spot.rawValue, reason = reason)
    }

    /** The guest's invitation to an account under their parcels, for every window the process makes. */
    val accountInvitation = AccountInvitationVisit(AccountInvitationMemory(defaults, configuration.remindsOfAccount, configuration.storageSuffix))

    /**
     * `DemoModeBar.hidden`: a debug build's `sdt.debug.storeScreenshots` leaves the demo's bar out, for the store's
     * screenshots, as the iPhone's `-sdt.debug.storeScreenshots YES`; read at each use as the iPhone reads it.
     */
    val storeScreenshots: Boolean get() = debug && defaults.bool(DEBUG_STORE_SCREENSHOTS)

    /** The system's prompt for a rating over `activity`: Play In-App Review, where the iPhone asks StoreKit; none in F-Droid's build. */
    fun reviews(activity: Activity): ReviewRequester = Store.reviews(activity)

    /** The map's names, measured as the renderer writes them; made when a map first needs it. */
    val mapText: TextMeasurer by lazy { MapTextWidths.of(context) }

    /** The iPhone's `-sdt.debug.importCharges`: a debug build's import charges preview (ImportChargesPreview), from the defaults. */
    private val importCharges: () -> String? = { if (debug) defaults.string(DEBUG_IMPORT_CHARGES) else null }

    /**
     * What a debug build opens at launch ([LaunchPreviews]), as the iPhone's `#if DEBUG` launch arguments: the share
     * sheet in `sdt.debug.parcelShare`'s state, the question in `sdt.debug.parcelFeedback`'s (on the parcel
     * `sdt.debug.parcelFeedback.parcel` names) and the import charges; read at each use. A release build opens none.
     */
    val launchPreviews: LaunchPreviews get() = if (!debug) LaunchPreviews() else LaunchPreviews(
        feedback = defaults.string(DEBUG_PARCEL_FEEDBACK),
        feedbackParcel = defaults.string(DEBUG_PARCEL_FEEDBACK_PARCEL),
        share = defaults.string(DEBUG_PARCEL_SHARE),
        importCharges = importCharges(),
        prepare = { parcelId, variant -> ParcelSharePreview.prepare(parcelId, variant, defaults) },
    )

    /** The notice the server sets at the top of the parcel list, which the account's list and a link's parcel carry. */
    val appNotices = AppNotices(defaults, AppNotices.header(BuildConfig.VERSION_NAME, BuildConfig.VERSION_CODE))

    /** The account's service, which the parcels and the friends ask (`DeliveryAPIClient`). */
    private val api = DeliveryApiClient(
        configuration, session, transport, verification, deviceName = Device.name, region = Device::region,
        analytics = { event, outcome, reason -> analytics.action(event, outcome, reason = reason) }, notices = appNotices,
    )

    /**
     * The list's orders without a tracking number yet: the account's, or a guest's on this phone, for this server, which
     * share the device's room with the parcels it follows.
     */
    val parcelOrders = ParcelOrdersStore(
        api.parcelOrdersClient(),
        device = if (configuration.mode == AppConfiguration.Mode.Api) DeviceOrders(defaults, suffix) else null,
        deviceParcels = { parcels.followedHere },
        analytics = analytics::action,
        // A guest's order Import from shops kept goes on matching its shop's order under its id in the account.
        moved = { from, to -> shopImports.movedOrder(from, to) },
    )

    val parcels: ParcelStore = run {
        val region = Device::region
        val deviceParcels = DeviceParcels(
            client = if (configuration.mode == AppConfiguration.Mode.Api) {
                DeviceParcelClient.api(configuration, transport, verification, region, appNotices) { PostcodeMemory.deliveryHeader(defaults) }
            } else {
                null
            },
            storage = QueuedDeviceParcelStorage(
                DeviceParcelFiles(
                    KeystoreSecretStore.of(context, "com.plhery.PeekDeliveryTracker.deviceParcels" + suffix), DeviceParcelsFile.of(context, suffix),
                    forgets = KeystoreSecretStore.of(context, "com.plhery.PeekDeliveryTracker.deviceParcelForgets" + suffix),
                    log = { line -> Log.w("PeekDeviceParcels", line) },
                ),
            ),
            postcodes = PostcodeMemory(defaults),
            scope = scope,
            region = region,
            language = { localizer.language },
            noteFiles = DeviceNoteFiles(java.io.File(context.filesDir, serverFolder(suffix) + "ParcelNotes")),
        )
        ParcelStore(
            configuration = configuration,
            session = session,
            localizer = localizer,
            api = api,
            device = deviceParcels,
            defaults = defaults,
            deliveryWidgetStore = deliveryWidgetStore,
            cacheFiles = ParcelCacheFolder.of(context, suffix),
            notifications = notifications,
            widgetCenter = LauncherShortcuts.widgetCenter(context, deliveryWidgetStore, scope, GlanceWidgetCenter(context)),
            exportFiles = CacheExportFiles.of(context),
            region = region,
            scope = scope,
            widgetPictures = WidgetCardPictures(context),
            analytics = analytics::action,
            importCharges = importCharges,
            appNotices = appNotices,
            orders = parcelOrders,
            countCheck = { event, reason -> analytics.action(event, reason = reason) },
            countFailure = { event, reason -> analytics.action(event, DeliveryAnalytics.Outcome.Error, reason = reason) },
        )
    }

    /** The account's friends (`DeliveryAPIClient`'s), which the friends' stores ask. */
    val friendsClient: FriendsClient = api.friends()

    /** FriendsView's `FriendsStore()`, kept for the process as the tab's `@StateObject` is kept for the window. */
    val friends = FriendsStore(friendsClient)

    /** The app's `FriendsActivityStore()`: who accepted an invitation, while someone is signed in. */
    val friendsActivity = FriendsActivityStore(
        friendsClient, signedIn = { session.user != null }, removeNotifications = posted::removeFriend, defaults = defaults,
        account = { session.user?.id },
    )

    /**
     * The app's `FriendInvitationStore()`: the invitation a link brought, its code waiting in the app's defaults, its
     * sender's name asked of the service without signing in (`invitationPreview(code:)`).
     */
    val invitation = FriendInvitationStore(
        defaults, configuration.apiBaseUrl, configuration.linkHosts,
        preview = { DeliveryApiClient.invitationPreview(it, configuration, transport) },
        friends = friendsClient,
    )

    /** Settings' "Add parcels by email": the account's forwarding address, on a server set up for it. */
    val addByEmail = AddByEmailStore(api.addByEmailClient())

    /** Settings' Assistants: Peek's address for assistants and the ones connected, on a server set up for them. */
    val assistants = AssistantsStore(api.assistantsClient())

    /** Whom Import from shops reads for on this phone while nobody is signed in: an id of the install's own. */
    val shopGuest = ShopGuest(defaults, suffix)
    val shopAddPace = ShopAddPace()

    /**
     * Import from shops' requests for the account signed in, else the guest's public ones: the rules, Track pages read,
     * and how each read went. A guest's readings go through each parcel's link, and its reads mark its parcels paused here.
     */
    val shopImportClient: ShopImportClient = OwnerShopImportClient(
        account = api.shopImportClient(),
        guest = guestShopImportClient(
            configuration, transport,
            reading = { id, value -> parcels.shopReading(id, value) },
            pause = { site, paused -> parcels.pauseShopSite(site, paused) },
        ),
        guestNow = { session.isGuest },
    )

    /** Settings' Import from shops: whether the server has it, and the rules it reads each shop with. */
    val shopImport = ShopImportStore(shopImportClient)

    /** The shop reader, as shared/shop-import/reader.js has it, read once a read needs it. */
    val shopReader: String by lazy { SharedResources.text("ShopReader.js") }

    /** Import from shops' sign-in frame, in a WebView profile for each account and site. */
    val shopPages: ShopWebPages = WebViewShopPages

    /** The shops' sites this device is signed in to, for each account. */
    val shopConnections = ShopConnections(defaults)

    /** What each line added from a shop's list became, on this device. */
    val shopImports = ShopImports(defaults)

    /** Import from shops' reads on opening and what they found, for the process. */
    val shopFinds = ShopFinds()

    /** The list's waits for shops that haven't shipped yet: the demo's one, or the account's. */
    val shopWaits = ShopWaitsStore(api.shopWaitsClient())

    /**
     * What the shop links in a text name, as Add reads a shop's tracking-page link: the account's request signed in,
     * the public one for anyone else. The links go in the request's body alone.
     */
    suspend fun readShopLink(text: String): ShopLinkResponse =
        if (session.stateFlow.value is AuthenticationState.SignedIn) api.readShopLink(text)
        else DeliveryApiClient.publicShopLink(text, configuration, transport)

    /**
     * The shop's order page Peek keeps for the account's parcel `packageId` (`/api/packages/{id}/shop-page`), or null
     * where it keeps none or nobody is signed in. The page shows the buyer's name and address: never logged nor kept.
     */
    suspend fun parcelShopPage(packageId: UUID): String? =
        if (session.stateFlow.value is AuthenticationState.SignedIn) api.packageShopPage(packageId) else null

    /** The shop's order page Peek keeps for the account's order `orderId`, as [parcelShopPage] reads a parcel's. */
    suspend fun orderShopPage(orderId: UUID): String? =
        if (session.stateFlow.value is AuthenticationState.SignedIn) api.orderShopPage(orderId) else null

    /**
     * `ParcelLinkStore()`, or in a debug build the preview `sdt.debug.parcelLink` asks for; a test's reads before both. The
     * check opening a link queued is counted as the account's are ([linkChecks]), on the link's screen.
     */
    val links: ParcelLinkStore = linkReader?.let { ParcelLinkStore(defaults, read = it, checks = linkChecks(), checkScope = scope) }
        ?: (if (debug) debugLinkPreview() else null)
        ?: ParcelLinkStore(
            defaults, configuration, api = { id, key -> DeliveryApiClient.publicParcel(id, key, configuration, transport) },
            checks = linkChecks(), checkScope = scope,
        )

    /** The link sheet's presentation (ParcelLinkSheet's `@State`), which outlives the window made again. */
    val linkSheet = ParcelLinkSheetState()

    /**
     * `ReviewPrompt.settled(session:store:links:invitation:)` as the stores change: someone's own parcels, loaded and
     * current, with nothing over them.
     */
    val reviewSettled: StateFlow<Boolean> = combine(
        listOf(
            session.stateFlow, parcels.parcelsFlow, parcels.loadingFlow, parcels.errorMessageFlow, parcels.authenticationRequiredFlow,
            parcels.usingCachedDataFlow, parcels.notificationEnableInProgressFlow, links.routeFlow, invitation.presentingFlow,
        ),
    ) { reviewSettledNow() }.stateIn(scope, SharingStarted.Eagerly, reviewSettledNow())

    private fun reviewSettledNow(): Boolean = ReviewPrompt.settled(
        session = session.stateFlow.value,
        hasParcels = parcels.parcelsFlow.value.isNotEmpty(),
        loading = parcels.loadingFlow.value,
        errorMessage = parcels.errorMessageFlow.value,
        authenticationRequired = parcels.authenticationRequiredFlow.value,
        usingCachedData = parcels.usingCachedDataFlow.value,
        notificationEnableInProgress = parcels.notificationEnableInProgressFlow.value,
        linkOpen = links.routeFlow.value != null,
        invitationShown = invitation.isPresenting,
        asksInDemo = reviewForced(),
    )

    /** `parcels.shouldInviteNotifications` as the session, the parcels and what the phone allows change. */
    val notificationInvitation: StateFlow<Boolean> = combine(
        listOf(
            session.stateFlow, parcels.parcelsFlow, parcels.loadingFlow, parcels.errorMessageFlow, parcels.authenticationRequiredFlow,
            parcels.notificationStateLoadedFlow, parcels.notificationStatusFlow, parcels.notificationsEnabledOnDeviceFlow,
            parcels.notificationInvitationDismissedFlow, parcels.nativePushRegistrationFailedFlow,
        ),
    ) { parcels.shouldInviteNotifications }.stateIn(scope, SharingStarted.Eagerly, parcels.shouldInviteNotifications)

    /** `parcels.deliveryEmail` as the account's preferences and the session change. */
    val deliveryEmail: StateFlow<DeliveryEmail?> = combine(session.stateFlow, parcels.notificationPreferencesFlow) { _, _ ->
        parcels.deliveryEmail
    }.stateIn(scope, SharingStarted.Eagerly, parcels.deliveryEmail)

    private val catalogState = MutableStateFlow<CarrierCatalog?>(null)

    /** The app's carrier catalog, installed as `CarrierCatalog.shared` once read; null until then. */
    val catalog: StateFlow<CarrierCatalog?> = catalogState.asStateFlow()

    private var started = false

    /** The app is in front (`scenePhase == .active`); it opens so unless it was left before its stores were made. */
    private var active = true

    /** What the stores hear from the app and the phone once started, which [close] lets go. */
    private var heard: (() -> Unit)? = null

    private val serverTooOldState = MutableStateFlow(false)

    /** The chosen server answered at launch with a version this app can't use ([ServerSetting.recheck]). */
    val serverTooOld: StateFlow<Boolean> = serverTooOldState.asStateFlow()

    /** The alert that says so was closed. */
    fun serverTooOldSeen() {
        serverTooOldState.value = false
    }

    private val swipeActionState = MutableStateFlow(SwipeAction.from(defaults.string(SwipeAction.storageKey)))

    /** What swiping a card left does, kept on this phone only, as the time format is: never with the account. */
    val swipeAction: StateFlow<SwipeAction> = swipeActionState.asStateFlow()

    /** Cards swiped left do [action] from now on, saved on this phone. */
    fun setSwipeAction(action: SwipeAction) {
        swipeActionState.value = action
        defaults.set(action.code, forKey = SwipeAction.storageKey)
    }

    init {
        // Localizer's `saveSharedLanguage()`: the widget reads the app's language from the group.
        groupDefaults.set(localizer.language.rawValue, forKey = AppLanguage.storageKey)
    }

    /**
     * Reads the carrier catalog off the main thread, or takes the one `stored` read beside the stores, and installs it
     * with its carriers' liveries where the brand data has been decoded by then, never waiting for it, so the first
     * window has them from the frame it hears of the catalog; then starts what RootView's tasks start: the session's
     * bootstrap, the catalog's refresh, the parcels of each identity, the browser check's preparation and the sign-in
     * emails' language. Once.
     *
     * `lifecycle` is the app's windows' ([AppForeground]), whose start and stop are the app coming to the front and
     * leaving it (`scenePhase`): a dialog, the share sheet, a permission prompt or a window beside it in split screen
     * covers the app without stopping it, a rotation or a foldable opened makes the window again without a stop, and the
     * share card, the iPhone's extension, neither starts nor stops it.
     */
    fun start(lifecycle: Lifecycle, stored: Deferred<CarrierCatalog.Stored>? = null) {
        check(!started) { "The app's stores start once." }
        started = true
        if (!lifecycle.currentState.isAtLeast(Lifecycle.State.STARTED)) sceneActive(false)
        // The notifications' channels, named in the app's language, before anything is posted in them.
        posted.updateChannels(localizer)
        val scene = object : DefaultLifecycleObserver {
            override fun onStart(owner: LifecycleOwner) = sceneActive(true)
            override fun onStop(owner: LifecycleOwner) = sceneActive(false)
        }
        lifecycle.addObserver(scene)
        heard = { lifecycle.removeObserver(scene) }
        // The iPhone's detached lookup tables, built before the first card or parcel needs them.
        scope.launch(Dispatchers.Default) {
            CarrierBrandAssets.shared
            TrackingLocation.prepare()
        }
        scope.launch {
            val catalog = withContext(Dispatchers.Default) {
                val file = CarrierCatalog.cacheFile(context.cacheDir, suffix)
                val read = stored?.await()?.takeIf { it.file == file } ?: CarrierCatalog.stored(file)
                CarrierCatalog(read, CarrierCatalogLoader(transport)).also { CarrierIdentities.madeIfDecoded(it) }
            }
            CarrierCatalog.install(catalog)
            catalogState.value = catalog
            root()
        }
    }

    private fun root() {
        scope.launch { if (session.state == AuthenticationState.Loading) session.bootstrap() }
        // The shops a guest connected join the account signed in, with their sign-ins and the lines they added.
        scope.launch {
            session.stateFlow.collect { state ->
                if (state is AuthenticationState.SignedIn) shopGuest.handOver(state.user.id, shopConnections, shopImports)
            }
        }
        parcels.listOpened = { scope.launch { refreshCatalog() } }
        scope.launch { refreshCatalog(after = CATALOG_WAIT) }
        val identity = session.stateFlow.map { it.rootIdentity }.distinctUntilChanged()
        // `.task(id: sessionIdentity + (invitation.isPresenting ? "-invitation" : ""))`: an invitation coming or going
        // starts the parcels again.
        val parcelsIdentity = combine(identity, invitation.presentingFlow) { id, presenting -> if (presenting) "$id-invitation" else id }
        scope.launch {
            parcelsIdentity.distinctUntilChanged().collectLatest {
                if (session.isAuthenticated || session.isGuest) {
                    parcels.start()
                } else if (session.state != AuthenticationState.Loading && !session.signInOverDeviceList) {
                    // Over a guest's list, the sign-in leaves the widget and its shortcut to it until someone signs in.
                    parcels.clearDeliverySurfaces()
                }
            }
        }
        if (configuration.mode == AppConfiguration.Mode.Api) {
            scope.launch { verification.prepare(configuration.apiBaseUrl, transport) }
        }
        scope.launch {
            combine(identity, localizer.languageFlow) { _, language -> language }.collectLatest { session.saveEmailLanguage(it) }
        }
        scope.launch { localizer.languageFlow.drop(1).collect(::languageChanged) }
        scope.launch { localizer.clockPreferenceFlow.drop(1).collect { defaults.set(it.code, forKey = ClockPreference.storageKey) } }
        scope.launch { localizer.distancePreferenceFlow.drop(1).collect { defaults.set(it.code, forKey = DistancePreference.storageKey) } }
        scope.launch { localizer.weightPreferenceFlow.drop(1).collect { defaults.set(it.code, forKey = WeightPreference.storageKey) } }
        // The widgets' times and distances are the app's, written again.
        scope.launch { localizer.use24HourTimeFlow.drop(1).collect { parcels.refreshDeliverySurfaces() } }
        scope.launch { localizer.distanceUnitFlow.drop(1).collect { parcels.refreshDeliverySurfaces() } }
        val formats = object : ComponentCallbacks {
            override fun onConfigurationChanged(newConfig: Configuration) {
                deviceLanguagesChanged()
                deviceFormatsChanged()
            }

            @Deprecated("Deprecated in Java")
            override fun onLowMemory() = Unit
        }
        context.registerComponentCallbacks(formats)
        // Sent when the phone's 24-hour switch is turned, as when its time is set.
        val clockChanged = object : BroadcastReceiver() {
            override fun onReceive(context: Context, intent: Intent) = deviceFormatsChanged()
        }
        ContextCompat.registerReceiver(context, clockChanged, IntentFilter(Intent.ACTION_TIME_CHANGED), ContextCompat.RECEIVER_NOT_EXPORTED)
        // Sent when the phone's time zone changes, as after a flight: the widgets' days follow the new zone's midnights.
        val zoneChanged = object : BroadcastReceiver() {
            override fun onReceive(context: Context, intent: Intent) = parcels.timeZoneChanged()
        }
        ContextCompat.registerReceiver(context, zoneChanged, IntentFilter(Intent.ACTION_TIMEZONE_CHANGED), ContextCompat.RECEIVER_NOT_EXPORTED)
        val scene = heard
        heard = {
            scene?.invoke()
            context.unregisterComponentCallbacks(formats)
            context.unregisterReceiver(clockChanged)
            context.unregisterReceiver(zoneChanged)
        }
        analytics()
        // Another server is asked again what it offers, and so is the build's own where it isn't Peek's; the answer
        // counts from the next launch.
        if (suffix.isNotEmpty()) {
            scope.launch { if (ServerSetting.recheck(transport, defaults, BuildSettings.builtIn)) serverTooOldState.value = true }
        } else if (configuration.mode == AppConfiguration.Mode.Api) {
            scope.launch { ServerSetting.recheckOwn(transport, defaults, BuildSettings.builtIn) }
        }
    }

    /** Before the app switches servers ([PeekApplication.switchServer]): throws when the sign-out can't finish, and nothing changes. */
    suspend fun leaveServer() = parcels.leaveServer()

    /**
     * Stops these stores once the app has left their server: their work in [scope], and what they heard from the app's
     * windows and the phone. The next server's stores take over.
     */
    fun close() {
        heard?.invoke()
        heard = null
        scope.cancel()
    }

    /**
     * AnalyticsLifecycleObserver's view: the screen the session shows (`invitation` while one is presented), in its mode,
     * and whether a link covers it.
     */
    private fun analytics() {
        analyticsObserver.appeared()
        scope.launch {
            combine(
                session.stateFlow,
                // A guest's orders without a number are on the list too.
                combine(parcels.parcelsFlow, parcelOrders.deviceFlow) { listed, orders -> listed.isEmpty() && orders.isEmpty() }.distinctUntilChanged(),
                links.routeFlow,
                invitation.presentingFlow,
            ) { state, empty, route, presenting ->
                Triple(AnalyticsLifecycleObserver.screen(presenting, state, hasParcels = !empty), analyticsMode(), route != null)
            }.distinctUntilChanged().collect { (screen, mode, linkOpen) ->
                analyticsObserver.update(screen, mode, linkOpen)
                if (!rootShown) {
                    rootShown = true
                    repeat(linksBeforeRoot) { analyticsObserver.urlOpened() }
                    linksBeforeRoot = 0
                    widgetOpensBeforeRoot.forEach(analyticsObserver::widgetOpened)
                    widgetOpensBeforeRoot.clear()
                }
            }
        }
    }

    /**
     * `.onOpenURL`'s `deep-link-open`: the app was opened with a link, whatever it leads to. One that comes with the
     * app's start is counted once the root has shown and counted its first screen, as `.onOpenURL` comes to a root
     * already shown. On the main thread.
     */
    fun linkOpened() {
        if (rootShown) analyticsObserver.urlOpened() else linksBeforeRoot++
    }

    /** A widget's tap, `widget-open` by `spot`, counted as [linkOpened] counts a link. On the main thread. */
    fun widgetOpened(spot: String) {
        if (rootShown) analyticsObserver.widgetOpened(spot) else widgetOpensBeforeRoot += spot
    }

    /**
     * `.didReceiveFriendActivity`: a friend accepted while the app is on screen, so the notices are read again at once
     * while someone is signed in, rather than at the next of their 30 s. On the main thread.
     */
    fun friendActivity() {
        if (session.user == null || !active) return
        scope.launch { friendsActivity.refresh() }
    }

    /**
     * `.didReceiveLinkNotification`: news of the parcel behind link `linkId` came in, so a guest's copy is read at once
     * rather than when it is next due ([ParcelStore.readNotifiedLink]). On the main thread.
     */
    fun linkNotified(linkId: String) {
        scope.launch { parcels.readNotifiedLink(linkId) }
    }

    /** `notification-open`: a notification was opened, with what it was about ([PeekApplication.notificationOpened]). */
    fun notificationOpened(kind: PushKind) = analytics.action("notification-open", spot = kind.rawValue)

    /**
     * `app-function`: an assistant called the app function `function` ([AppFunctionLinks]' names, `list-parcels` or
     * `get-parcel`), which answered, or failed, `failure` saying why.
     */
    fun appFunctionCalled(function: String, failure: String? = null) = analytics.action(
        "app-function",
        if (failure == null) DeliveryAnalytics.Outcome.Success else DeliveryAnalytics.Outcome.Error,
        spot = function,
        reason = failure,
    )

    /** `app-function-open`: the window opened on the page an app function gave ([PeekApplication.appFunctionOpened]). */
    fun appFunctionOpened(function: String) = analytics.action("app-function-open", spot = function)

    private fun analyticsMode(): DeliveryAnalytics.Mode = when {
        session.isDemo -> DeliveryAnalytics.Mode.Demo
        session.user == null -> DeliveryAnalytics.Mode.Anonymous
        else -> DeliveryAnalytics.Mode.Account
    }

    private fun deviceLanguage(): AppLanguage =
        AppLanguage.current(defaults.string(AppLanguage.storageKey), Device.preferredLanguages())

    /**
     * The phone's languages changed, which relaunches the iPhone app: with no language saved, the app takes the one
     * they now give, as the relaunched app would, without saving it or counting a change of language.
     */
    private fun deviceLanguagesChanged() {
        val language = deviceLanguage()
        if (language == localizer.language) return
        followed = language
        localizer.language = language
    }

    /** The phone's clock, distance and weight units read again, which the localizer's Automatic choices follow. */
    private fun deviceFormatsChanged() {
        localizer.systemUses24HourTime = Device.uses24HourTime(context)
        localizer.systemDistanceUnit = Device.distanceUnit()
        localizer.systemWeightUnit = Device.weightUnit()
    }

    /**
     * Localizer's `didSet` and RootView's `onChange(of: localizer.language)`. The language the phone's gave
     * ([deviceLanguagesChanged]) is the relaunched iPhone app's: saved for the widget alone, and no change counted.
     */
    private fun languageChanged(language: AppLanguage) {
        val chosen = language != followed
        followed = null
        if (chosen) defaults.set(language.rawValue, forKey = AppLanguage.storageKey)
        groupDefaults.set(language.rawValue, forKey = AppLanguage.storageKey)
        if (chosen) analytics.action("language-change")
        parcels.demoLanguageChanged()
        parcels.refreshDeliverySurfaces()
        posted.updateChannels(localizer)
        notifications.currentDeviceToken?.let { forwardPushToken(it, language) }
    }

    /** A token Firebase made (`FirebaseMessagingService.onNewToken`), kept and handed on unless it is the one kept. */
    fun pushTokenRefreshed(token: String) = pushes.tokenRefreshed(token)

    /**
     * RootView's `.didReceiveAPNSToken`, and its language's change: the token goes to the account's devices and to the
     * parcels this phone follows without one, in `language`.
     */
    private fun forwardPushToken(token: String, language: AppLanguage = localizer.language) {
        scope.launch {
            parcels.forwardNativePushToken(token, language)
            parcels.registerDeviceAlerts(token, language)
        }
    }

    /**
     * Asks for a newer catalog: once the list is read ([ParcelStore.listOpened]), as both come on one line and the catalog
     * is far the larger, or `after` a wait where there is no list to read or it takes its time. The catalog skips the
     * second ask.
     */
    private suspend fun refreshCatalog(after: Duration = Duration.ZERO) {
        delay(after)
        val catalog = catalogState.value ?: return
        if (catalog.refresh(configuration.apiBaseUrl) == CarrierCatalogRefreshResult.Updated) parcels.refreshDeliverySurfaces()
    }

    /**
     * The app came to the front or left it (`scenePhase`): the parcels poll only while it is in front, an invitation's
     * sender is forgotten as it leaves, and coming back counts a foreground and asks for a newer catalog.
     */
    private fun sceneActive(active: Boolean) {
        if (active == this.active) return
        this.active = active
        parcels.setActive(active)
        links.setOnScreen(active)
        // RootView's `onChange(of: scenePhase)`: who sent an invitation is asked afresh on the way back.
        if (!active) invitation.clearPreview()
        if (!active) return
        analyticsObserver.foreground()
        // The home screen widgets, counted at each open ([WidgetCounting]).
        analyticsObserver.widgetsCounted(DeliveryWidgetUpdates.placedIds(context).size, deliveryWidgetStore.takeShownDays(AppClock.now()), defaults)
        scope.launch { refreshCatalog(after = CATALOG_WAIT) }
        // The next delivery's shortcut, which the system may have kept from changing while the app was away: in front it
        // allows the change again.
        LauncherShortcuts.reload(context, deliveryWidgetStore, scope)
    }

    private fun debugLinkPreview(): ParcelLinkStore? = ParcelLinkStore.debugPreview(
        variant = defaults.string("sdt.debug.parcelLink"),
        defaults = defaults,
        signedIn = defaults.bool("sdt.debug.parcelLink.signedIn"),
        importCharges = importCharges(),
        demoParcels = { DemoRepository(defaults, { localizer.language }, importCharges = importCharges).list() },
        checking = defaults.bool("sdt.debug.parcelLink.checking"),
        checks = linkChecks(),
        checkScope = scope,
    )

    /** `parcel-checking-shown` and how the check ended, with why it ran, as [ParcelStore] counts the account's. */
    private fun linkChecks() = ParcelChecks { event, reason -> analytics.action(event, reason = reason) }

    companion object {
        private val CATALOG_WAIT = 5.seconds
        private const val DEBUG_IMPORT_CHARGES = "sdt.debug.importCharges"
        private const val DEBUG_PARCEL_FEEDBACK = "sdt.debug.parcelFeedback"
        private const val DEBUG_PARCEL_FEEDBACK_PARCEL = "sdt.debug.parcelFeedback.parcel"
        private const val DEBUG_PARCEL_SHARE = "sdt.debug.parcelShare"
        private const val DEBUG_REVIEW_DUE = "sdt.debug.reviewDue"
        private const val DEBUG_STORE_SCREENSHOTS = "sdt.debug.storeScreenshots"

        /** A container made on the IO dispatcher, where its stores first read the Keystore and the disk. */
        suspend fun make(context: Context, configuration: AppConfiguration = BuildSettings.configuration): AppContainer =
            withContext(Dispatchers.IO) { AppContainer(context, configuration) }

        /** RootView's `sessionIdentity`. */
        private val AuthenticationState.rootIdentity: String
            get() = when (this) {
                AuthenticationState.Loading -> "loading"
                AuthenticationState.Welcome -> "welcome"
                AuthenticationState.Demo -> "demo"
                AuthenticationState.Unconfigured -> "unconfigured"
                AuthenticationState.SignedOut -> "signed-out"
                is AuthenticationState.SignedIn -> user.id.toString().uppercase()
            }
    }
}
