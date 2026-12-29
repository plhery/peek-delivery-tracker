package com.plhery.peekdeliverytracker

import android.app.Application
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import androidx.annotation.VisibleForTesting
import androidx.compose.ui.text.TextMeasurer
import androidx.compose.ui.text.font.createFontFamilyResolver
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.LayoutDirection
import androidx.lifecycle.Lifecycle
import androidx.work.Configuration
import com.plhery.peekdeliverytracker.core.AppClock
import com.plhery.peekdeliverytracker.core.AppLanguage
import com.plhery.peekdeliverytracker.core.CarrierCatalog
import com.plhery.peekdeliverytracker.core.FriendInvitationLink
import com.plhery.peekdeliverytracker.core.LinkDeliveries
import com.plhery.peekdeliverytracker.core.Localizer
import com.plhery.peekdeliverytracker.core.Maintenance
import com.plhery.peekdeliverytracker.core.PushKind
import com.plhery.peekdeliverytracker.core.ParcelLinkRoute
import com.plhery.peekdeliverytracker.core.ShareInbox
import com.plhery.peekdeliverytracker.core.ServerChoice
import com.plhery.peekdeliverytracker.core.SharedResources
import com.plhery.peekdeliverytracker.core.TrackLink
import com.plhery.peekdeliverytracker.core.UserDefaults
import com.plhery.peekdeliverytracker.platform.AppFunctionLinks
import com.plhery.peekdeliverytracker.platform.AppNotifications
import com.plhery.peekdeliverytracker.platform.BuildSettings
import com.plhery.peekdeliverytracker.platform.CustomTabSignIn
import com.plhery.peekdeliverytracker.platform.LocalNetworkPermission
import com.plhery.peekdeliverytracker.platform.NotificationPermission
import com.plhery.peekdeliverytracker.platform.PreferencesDefaults
import com.plhery.peekdeliverytracker.platform.ShopBackgroundReads
import com.plhery.peekdeliverytracker.platform.Store
import com.plhery.peekdeliverytracker.ui.draw.phoneLocales
import com.plhery.peekdeliverytracker.ui.theme.CarrierIdentities
import java.io.FileNotFoundException
import java.time.Instant
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.MainScope
import kotlinx.coroutines.async
import kotlinx.coroutines.NonCancellable
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

/**
 * The process: :core reads the shared data (brand, catalog, copy, map) from the app's assets. Open for the tests' own,
 * which sets the clock first. WorkManager starts the first time work is scheduled or a widget is drawn, with
 * [workManagerConfiguration], rather than with the process.
 */
open class PeekApplication : Application(), Configuration.Provider {
    private val containerState = MutableStateFlow<AppContainer?>(null)

    /** The app's stores once made and started ([makeContainer]); null until then. */
    val container: StateFlow<AppContainer?> = containerState.asStateFlow()

    private var making = false

    /** How the stores are made: [AppContainer.make], or a test's own, set before the first window asks for them. */
    @VisibleForTesting
    internal var makeStores: suspend (PeekApplication) -> AppContainer = { AppContainer.make(it) }

    /**
     * Where what another app shared waits for Add (`ShareInbox.defaults`): the app's own defaults, which [ShareActivity]
     * saves to, reading the app's language there, and the window takes from; or a test's.
     */
    @VisibleForTesting
    internal var shareDefaults: () -> UserDefaults = { PreferencesDefaults.standard(this) }

    /** A parcel's link that came before the stores were made, which opens once they are. */
    private var waitingLink: ParcelLinkRoute? = null

    /** The address a web sign-in ended on before the stores were made, which they finish once they are ([signInReturned]). */
    @VisibleForTesting
    internal var waitingSignIn: String? = null
        private set

    /** A friend's invitation that came before the stores were made, which shows once they are. */
    private var waitingInvitation: String? = null

    /** The last link the app saw and when, so the same one again within a second is followed once ([isRepeat]). */
    private val deliveries = LinkDeliveries()

    /** The clock [isRepeat] reads: the phone's, or a test's. */
    @VisibleForTesting
    internal var now: () -> Instant = AppClock::now

    /** The links the app was opened with before the stores were made, counted once they are ([linkOpened]). */
    private var waitingOpens = 0

    /** The widget's taps that opened the app before the stores were made, by spot, counted once they are ([widgetOpened]). */
    private val waitingWidgetOpens = mutableListOf<String>()

    /** The kinds of the notifications opened before the stores were made, counted once they are ([notificationOpened]). */
    private val waitingNotificationOpens = mutableListOf<PushKind>()

    /** The functions whose pages the window opened before the stores were made, counted once they are ([appFunctionOpened]). */
    private val waitingFunctionOpens = mutableListOf<String>()

    /** The app in front or left, as the stores follow it: its windows', the share card's aside ([AppForeground]). */
    internal val foreground = AppForeground()

    /** POST_NOTIFICATIONS' question, which each window registers with as it is made ([MainActivity]). */
    internal val notificationPermission by lazy { NotificationPermission(this) }

    /** ACCESS_LOCAL_NETWORK's question, for a reader's own server, which each window registers with too. */
    internal val localNetworkPermission by lazy { LocalNetworkPermission(this) }

    /**
     * Web sign-in (ASWebAuthenticationSession), opened over the window in front, which each window registers with as
     * it is made ([MainActivity]), and which its callback hands the address back to ([CustomTabSignIn]).
     */
    internal val signInTab by lazy { CustomTabSignIn(returned = ::signInReturned) }

    /**
     * The notifications posted from a push ([AppNotifications]), on whatever thread it comes: whether the app is on
     * screen is its windows', read from the state they publish to any thread, and a friend's that comes then refreshes
     * the stores' notices on the main thread, once there are stores. A link's has its parcel read then. A parcel's or a
     * link's may have the parcel's shop read ([ShopBackgroundReads.nudge]).
     */
    internal val posted by lazy {
        AppNotifications(
            this,
            onScreen = { foreground.lifecycle.currentStateFlow.value.isAtLeast(Lifecycle.State.STARTED) },
            friendActivity = { container.value?.friendActivity() },
            linkArrived = { container.value?.linkNotified(it) },
            parcelNews = { ShopBackgroundReads.nudge(this, it) },
            signedIn = { container.value?.session?.user != null },
        )
    }

    override val workManagerConfiguration: Configuration
        get() = Configuration.Builder().build()

    override fun onCreate() {
        super.onCreate()
        // The server chosen on this device, which the crash reports and every store follow.
        BuildSettings.load(PreferencesDefaults.standard(this))
        // Google Play's build reports a crash from here on, as the iPhone's does; F-Droid's reports none.
        Store.reportCrashes(this)
        // Compose keeps whether the emoji font has loaded in a state it makes the first time any text is measured. Made
        // here, before anything else measures text, every snapshot can read it; made by a map's names or the widget's,
        // measured off the main thread while a composition was open, that composition couldn't, and the app stopped.
        TextMeasurer(createFontFamilyResolver(this), phoneLocales(), Density(1f), LayoutDirection.Ltr).measure(" ")
        registerActivityLifecycleCallbacks(foreground)
        // A request that gets no answer while the phone is online means the server is down for maintenance; offline,
        // it is the phone's own trouble, said as before.
        val connectivity = getSystemService(ConnectivityManager::class.java)
        Maintenance.deviceOnline = {
            try {
                connectivity?.getNetworkCapabilities(connectivity.activeNetwork)?.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET) == true
            } catch (_: SecurityException) {
                true
            }
        }
        // Google Play's build starts Firebase, which the manifest no longer does: before a push or a new token reaches it.
        Store.start(this)
        // What another app shared and Add never took goes once it is past its ten minutes, whatever starts the process.
        ShareInbox.discardStale(shareDefaults())
        val assets = assets
        SharedResources.install { name ->
            try {
                assets.open("peek/$name")
            } catch (_: FileNotFoundException) {
                null
            }
        }
    }

    /**
     * A token Firebase made (`FirebaseMessagingService.onNewToken`) once the stores are made, for them to hand to the
     * service; one that comes before them goes to its own background work (`PushTokenHandover`). On the main thread.
     */
    fun pushTokenRefreshed(token: String) {
        container.value?.pushTokenRefreshed(token)
    }

    /**
     * Makes the app's stores off the main thread and starts them on it: once, when the first window asks, as the
     * iPhone makes its stores with the app, and not for every test's process; and again after a switch of servers. On
     * the main thread.
     */
    fun makeContainer() {
        if (making) return
        making = true
        MainScope().launch {
            // The carriers' brand data, every language's copy and the carrier catalog are read beside the stores rather
            // than after them: the first window waits for them all, and starting the stores names the notifications'
            // channels in that copy.
            CarrierIdentities.prefetch(this)
            launch(Dispatchers.Default) { Localizer(AppLanguage.En).text("") }
            val suffix = BuildSettings.configuration.storageSuffix
            val catalog = async(Dispatchers.Default) { CarrierCatalog.stored(CarrierCatalog.cacheFile(cacheDir, suffix)) }
            val container = makeStores(this@PeekApplication)
            container.start(foreground.lifecycle, catalog)
            waitingLink?.let(container.links::open)
            waitingLink = null
            waitingSignIn?.let(container::signInReturned)
            waitingSignIn = null
            waitingInvitation?.let(container.invitation::open)
            waitingInvitation = null
            repeat(waitingOpens) { container.linkOpened() }
            waitingOpens = 0
            waitingWidgetOpens.forEach(container::widgetOpened)
            waitingWidgetOpens.clear()
            waitingNotificationOpens.forEach(container::notificationOpened)
            waitingNotificationOpens.clear()
            waitingFunctionOpens.forEach(container::appFunctionOpened)
            waitingFunctionOpens.clear()
            containerState.value = container
        }
    }

    /**
     * Web sign-in's way back with no call waiting for it: the process that opened its page ended under the browser, and
     * this one's stores finish the sign-in ([AppContainer.signInReturned]), once they are made. On the main thread.
     */
    private fun signInReturned(address: String) {
        val container = container.value
        if (container != null) container.signInReturned(address) else waitingSignIn = address
    }

    /** A switch of servers under way ([switchServer]): one at a time. */
    private var switching = false

    /**
     * Settings › Server's Switch: leaves the server the stores work with ([AppContainer.leaveServer]), then works with
     * `choice`, null for the build's own: the choice kept for the next launch, the crash reports following it, and the
     * stores made again for it, the windows' screens with them. Leaving goes on if the screen that asked goes; nothing
     * changes when it fails, such as a sign-out that couldn't finish, which this throws. On the main thread.
     */
    suspend fun switchServer(choice: ServerChoice?) {
        val old = container.value ?: return
        if (switching) return
        switching = true
        try {
            withContext(NonCancellable) { old.leaveServer() }
        } finally {
            switching = false
        }
        BuildSettings.use(choice, PreferencesDefaults.standard(this))
        Store.followCrashReports(this)
        makeStoresAgain()
    }

    /** The stores made afresh in place of those the windows show; also as the tests end the process and start the next. */
    @VisibleForTesting
    internal fun makeStoresAgain() {
        container.value?.close()
        containerState.value = null
        making = false
        makeContainer()
    }

    /**
     * `open(_:)`'s first route (A-L02): a parcel's link, on the site (`https://<the site>/p/<id>`, or a host it
     * answered on before) or in the app's scheme (`peekdeliverytracker://p/<id>`), opens its sheet over whatever is up,
     * signed in or not; false for any other address. [ParcelLinkActivity] hands each one here. One that comes before
     * the stores are made waits for them, in the process rather than in a window's saved state, so the owner key a
     * handed-over link carries is never written down; it goes with the process, as the iPhone's does. On the main thread.
     */
    fun openParcelLink(url: String): Boolean {
        val configuration = BuildSettings.configuration
        val route = ParcelLinkRoute(url, configuration.apiBaseUrl, configuration.linkHosts) ?: return false
        val container = container.value
        if (container != null) container.links.open(route) else waitingLink = route
        return true
    }

    /**
     * `open(_:)`'s last route (C-S02): a friend's invitation, on the site (`https://<the site>/i/<id>` or
     * `/invite#<code>`, or a host it answered on before) or in the app's scheme (`peekdeliverytracker://invite#<code>`),
     * shown over everything (`FriendInvitationStore.open(_:)`), which keeps its code for a week in the app's defaults;
     * false for any other address. One that comes before the stores are made waits for them. On the main thread.
     */
    fun openInvitation(url: String): Boolean {
        val configuration = BuildSettings.configuration
        if (!FriendInvitationLink.isInvitation(url, configuration.apiBaseUrl, configuration.linkHosts)) return false
        val container = container.value
        if (container != null) container.invitation.open(url) else waitingInvitation = url
        return true
    }

    /**
     * A link to a number, on the site (`https://<the site>/track#<number>`, or a host it answered on before), which
     * comes to the window itself: the text Add opens with ([TrackLink]), null for any other address.
     */
    fun trackLink(url: String): String? {
        val configuration = BuildSettings.configuration
        return TrackLink.trackingInput(url, configuration.apiBaseUrl, configuration.linkHosts)
    }

    /**
     * A link [ParcelLinkActivity] was handed: a parcel's ([openParcelLink]) or else a friend's invitation
     * ([openInvitation]), unless the app has just followed it ([isRepeat]).
     */
    fun openLink(url: String): Boolean = !isRepeat(url) && (openParcelLink(url) || openInvitation(url))

    /**
     * `open(_:)`'s `deliveries.isRepeat(url)` (A-L01): whether this is the address the app saw last, less than a
     * second ago, which it doesn't follow again where `open(_:)` would drop it; a tapped link can reach the app twice.
     * Each address asked about becomes the last seen, the list's own routes too, which open again all the same
     * (`DeliveriesInbox.follow`). The iPhone's one window keeps one `LinkDeliveries`; the app keeps one for
     * [ParcelLinkActivity] and every window's links alike, and a notification opened is no link to it. On the main
     * thread.
     */
    fun isRepeat(url: String): Boolean = deliveries.isRepeat(url, now())

    /**
     * `.onOpenURL`'s count (`deep-link-open`, [AppContainer.linkOpened]): once for each link the app is opened with,
     * whatever it leads to, by [ParcelLinkActivity] or to the window itself, the same one again within a second too, as
     * the iPhone's analytics hear each before `open(_:)` drops a repeat; one that comes before the stores are made is
     * counted once they are. Sign-in's way back (`peekdeliverytracker://auth-callback`, [CustomTabSignIn]) is no link
     * the app opens, and isn't counted. On the main thread.
     */
    fun linkOpened() {
        val container = container.value
        if (container != null) container.linkOpened() else waitingOpens++
    }

    /**
     * A tap on the widget opened the app with its link ([WidgetCounting]), counted as `widget-open` by `spot` in place of
     * [linkOpened]; one that comes before the stores are made is counted once they are. On the main thread.
     */
    fun widgetOpened(spot: String) {
        val container = container.value
        if (container != null) container.widgetOpened(spot) else waitingWidgetOpens += spot
    }

    /**
     * `notification-open` for a notification opened, with what it was about, as the iPhone's `AppDelegate` counts it:
     * every tap, once, the one that starts the app included, counted once the stores are made if it comes before. On
     * the main thread.
     */
    fun notificationOpened(kind: PushKind) {
        val container = container.value
        if (container != null) container.notificationOpened(kind) else waitingNotificationOpens += kind
    }

    /**
     * `app-function-open` for the page an app function gave an assistant, opened in the window ([AppFunctionLinks]),
     * by the function: counted once the stores are made if it comes before. On the main thread.
     */
    fun appFunctionOpened(function: String) {
        val container = container.value
        if (container != null) container.appFunctionOpened(function) else waitingFunctionOpens += function
    }
}
