package com.plhery.peekdeliverytracker

import android.Manifest
import android.app.Application
import android.app.NotificationManager
import android.content.Context
import android.content.Intent
import android.os.LocaleList
import android.os.Looper
import android.provider.Settings
import androidx.core.content.pm.ShortcutInfoCompat
import androidx.core.content.pm.ShortcutManagerCompat
import androidx.core.net.toUri
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleOwner
import androidx.lifecycle.LifecycleRegistry
import androidx.test.core.app.ApplicationProvider
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.core.AppClock
import com.plhery.peekdeliverytracker.core.AppConfiguration
import com.plhery.peekdeliverytracker.core.AppLanguage
import com.plhery.peekdeliverytracker.core.AuthSession
import com.plhery.peekdeliverytracker.core.AuthUser
import com.plhery.peekdeliverytracker.core.AuthenticationState
import com.plhery.peekdeliverytracker.core.CarrierCatalog
import com.plhery.peekdeliverytracker.core.ClockPreference
import com.plhery.peekdeliverytracker.core.DeliveryWidgetSharedStore
import com.plhery.peekdeliverytracker.core.DistancePreference
import com.plhery.peekdeliverytracker.core.DistanceUnit
import com.plhery.peekdeliverytracker.core.JsonEncoder
import com.plhery.peekdeliverytracker.core.NoteFileUpload
import com.plhery.peekdeliverytracker.core.ParcelFeedbackModel
import com.plhery.peekdeliverytracker.core.ParcelFeedbackSubject
import com.plhery.peekdeliverytracker.core.ParcelSharePreview
import com.plhery.peekdeliverytracker.core.ServerChoice
import com.plhery.peekdeliverytracker.core.ServerSetting
import com.plhery.peekdeliverytracker.core.WeightPreference
import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.InstanceResponse
import com.plhery.peekdeliverytracker.core.api.InstanceResponsePush
import com.plhery.peekdeliverytracker.core.api.PackageFileType
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.SyncStatus
import com.plhery.peekdeliverytracker.platform.AppNotifications
import com.plhery.peekdeliverytracker.platform.BuildSettings
import com.plhery.peekdeliverytracker.platform.FakeAndroidKeyStore
import com.plhery.peekdeliverytracker.platform.KeystoreSecretStore
import com.plhery.peekdeliverytracker.platform.LauncherShortcuts
import com.plhery.peekdeliverytracker.platform.MemoryCookieJar
import com.plhery.peekdeliverytracker.platform.PeekHttp
import com.plhery.peekdeliverytracker.platform.PreferencesDefaults
import com.plhery.peekdeliverytracker.platform.PushTokens
import com.plhery.peekdeliverytracker.platform.SignInTabActivity
import com.plhery.peekdeliverytracker.ui.deliveries.ContainerDeliveries
import com.plhery.peekdeliverytracker.ui.deliveries.ContainerParcelLinks
import com.plhery.peekdeliverytracker.ui.theme.CarrierIdentities
import java.security.Security
import java.util.UUID
import java.util.concurrent.TimeUnit
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.MainScope
import kotlinx.coroutines.awaitCancellation
import kotlinx.coroutines.cancel
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch
import kotlinx.coroutines.runBlocking
import kotlinx.coroutines.sync.withLock
import mockwebserver3.Dispatcher
import mockwebserver3.MockResponse
import mockwebserver3.MockWebServer
import mockwebserver3.RecordedRequest
import okhttp3.Interceptor
import okhttp3.Protocol
import okhttp3.Response
import okhttp3.ResponseBody.Companion.toResponseBody
import okio.Buffer
import org.json.JSONObject
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNotSame
import org.junit.Assert.assertNull
import org.junit.Assert.assertSame
import org.junit.Assert.assertTrue
import org.junit.Assert.fail
import org.junit.Before
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.Robolectric
import org.robolectric.Shadows.shadowOf

/** The stores the app starts with, against a server on this machine. */
@RunWith(AndroidJUnit4::class)
class AppContainerTest {
    private val context = ApplicationProvider.getApplicationContext<Context>()
    private val server = MockWebServer()
    private val paths = mutableListOf<String>()
    private val agents = mutableListOf<String?>()
    private lateinit var previousCatalog: CarrierCatalog
    private var container: AppContainer? = null

    /** The app's windows' lifecycle (AppForeground's), in front. */
    private val process = object : LifecycleOwner {
        override val lifecycle = LifecycleRegistry(this)
    }

    @Before
    fun start() {
        previousCatalog = CarrierCatalog.shared
        process.lifecycle.currentState = Lifecycle.State.RESUMED
        server.dispatcher = object : Dispatcher() {
            override fun dispatch(request: RecordedRequest): MockResponse {
                synchronized(paths) {
                    paths += "${request.method} ${request.url.encodedPath}"
                    agents += request.headers["User-Agent"]
                }
                // The catalog keeps the one it has; nothing else is served.
                return MockResponse.Builder().code(if (request.url.encodedPath == "/api/carriers") 503 else 404).build()
            }
        }
        server.start()
    }

    @After
    fun stop() {
        container?.scope?.cancel()
        CarrierCatalog.install(previousCatalog)
        server.close()
    }

    private fun configuration(signIn: Boolean = false): AppConfiguration {
        val base = server.url("/").toString().trimEnd('/')
        return AppConfiguration(
            mode = AppConfiguration.Mode.Api, apiBaseUrl = base, supabaseUrl = if (signIn) base else null,
            supabasePublishableKey = if (signIn) "synthetic-publishable-key" else "", googleAuthEnabled = false,
            appleAuthEnabled = false, emailOtpEnabled = true, appGroupIdentifier = "group.test.peek",
        )
    }

    private fun container(): AppContainer = AppContainer(context, configuration(), scope = MainScope()).also { container = it }

    /** Runs the main thread's work, and lets the server and the background threads answer, until `done`. */
    private fun idleUntil(what: String, done: () -> Boolean) {
        val deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(30)
        while (true) {
            shadowOf(Looper.getMainLooper()).idle()
            if (done()) return
            if (System.nanoTime() > deadline) fail("Timed out waiting for $what")
            Thread.sleep(10)
        }
    }

    /**
     * The app's dynamic shortcuts, read between its changes to them, which it makes off the main thread: Robolectric
     * keeps them in a map that such a change can be resizing as the read copies it.
     */
    private fun dynamicShortcuts(): List<ShortcutInfoCompat> =
        runBlocking { LauncherShortcuts.lock.withLock { ShortcutManagerCompat.getDynamicShortcuts(context) } }

    private fun requested(path: String) = synchronized(paths) { path in paths }

    private fun count(path: String) = synchronized(paths) { paths.count { it == path } }

    /** Gives anything the main thread or the server still had to do a moment to land. */
    private fun settle() {
        shadowOf(Looper.getMainLooper()).idle()
        Thread.sleep(200)
        shadowOf(Looper.getMainLooper()).idle()
    }

    @Test
    fun aFreshInstallInstallsTheCatalogAndOpensOnTheFrontDoorWithNoParcels() {
        val app = container()
        // Nothing starts before `start`.
        shadowOf(Looper.getMainLooper()).idle()
        assertEquals(AuthenticationState.Loading, app.session.state)

        app.start(process.lifecycle)
        idleUntil("the catalog") { app.catalog.value != null }
        assertSame(app.catalog.value, CarrierCatalog.shared)
        idleUntil("the session") { app.session.state != AuthenticationState.Loading }
        assertEquals(AuthenticationState.Welcome, app.session.state)
        assertTrue(app.session.isGuest)
        idleUntil("the catalog's refresh") { requested("GET /api/carriers") }
        assertTrue(app.parcels.parcelsFlow.value.isEmpty())

        // The app's own User-Agent, on every request.
        val agent = synchronized(paths) { agents.first() }
        assertTrue("$agent", agent!!.startsWith("PeekDeliveryTracker/${BuildConfig.VERSION_CODE} okhttp/"))
        assertFalse(synchronized(paths) { agents.any { it != agent } })
        // The language the widget reads, in the app group's defaults.
        assertEquals("en", PreferencesDefaults.appGroup(context, "group.test.peek").string(AppLanguage.storageKey))

        try {
            app.start(process.lifecycle)
            fail("Expected a second start to be refused")
        } catch (_: IllegalStateException) {
        }
    }

    /**
     * The catalog read beside the stores (PeekApplication's) is the one they install, with its carriers' liveries made
     * before they publish it where the brand data was decoded beside them too, so the first window has them in the frame
     * it hears of the catalog.
     */
    @Test
    fun theCatalogReadBesideTheStoresIsInstalledWithItsLiveries() {
        runBlocking { CarrierIdentities.prefetch(this) }
        val stored = CarrierCatalog.stored(CarrierCatalog.cacheFile(context.cacheDir, configuration().storageSuffix))
        val app = container()
        app.start(process.lifecycle, CompletableDeferred(stored))
        idleUntil("the catalog") { app.catalog.value != null }
        val catalog = app.catalog.value!!
        assertSame(CarrierCatalog(stored).definitions, catalog.definitions)
        assertNotNull(CarrierIdentities.loaded(catalog))
    }

    /** One read from another server's cache, which a switch leaves behind, isn't theirs: they read their own. */
    @Test
    fun aCatalogReadForAnotherServerIsReadAgain() {
        val elsewhere = CarrierCatalog.stored(CarrierCatalog.cacheFile(context.cacheDir, "-elsewhere.example"))
        val app = container()
        app.start(process.lifecycle, CompletableDeferred(elsewhere))
        idleUntil("the catalog") { app.catalog.value != null }
        assertNotSame(CarrierCatalog(elsewhere).definitions, app.catalog.value!!.definitions)
    }

    @Test
    fun theStoresReadTheirSecretsOffTheMainThread() {
        Security.addProvider(FakeAndroidKeyStore())
        val services = listOf("auth", "appAttest", "deviceParcels").map { "com.plhery.PeekDeliveryTracker.$it" }
        try {
            // Something under each that the stores cannot decode: they read it, then start as with nothing saved.
            for (service in services) KeystoreSecretStore.of(context, service).save("[]".toByteArray())
            FakeAndroidKeyStore.reads.clear()
            var made: AppContainer? = null
            MainScope().launch { made = AppContainer.make(context, configuration(signIn = true)).also { container = it } }
            idleUntil("the stores") { made != null }
            val app = made!!
            app.start(process.lifecycle)
            idleUntil("the session") { app.session.state != AuthenticationState.Loading }
            assertEquals(AuthenticationState.Welcome, app.session.state)

            // Each secret was read, the session's for the bootstrap too, and none on the main thread.
            val reads = synchronized(FakeAndroidKeyStore.reads) { FakeAndroidKeyStore.reads.toList() }
            assertEquals(services.map { "peek.secret.$it" }.toSet(), reads.map { it.first }.toSet())
            assertFalse("$reads", reads.any { it.second })
        } finally {
            for (service in services) KeystoreSecretStore.of(context, service).delete()
            Security.removeProvider("AndroidKeyStore")
        }
    }

    @Test
    fun theDemoOpensOnItsParcels() {
        PreferencesDefaults.standard(context).set("demo", forKey = "sdt.native.experience.v1")
        val app = container()
        app.start(process.lifecycle)
        idleUntil("the demo") { app.session.state == AuthenticationState.Demo }
        idleUntil("the demo's parcels") { app.parcels.parcelsFlow.value.isNotEmpty() }
        assertTrue(app.session.isDemo)
    }

    /**
     * The clock and the distance units are saved by their codes, nothing saved reading as Automatic, which follows the
     * phone's as it changes: its 24-hour switch, which Android tells with `ACTION_TIME_CHANGED`.
     */
    @Test
    fun theClockAndTheDistanceUnitsAreSavedAndAutomaticFollowsThePhone() {
        val defaults = PreferencesDefaults.standard(context)
        defaults.set("mi", forKey = "sdt.native.distanceUnit")
        Settings.System.putString(context.contentResolver, Settings.System.TIME_12_24, "12")
        val app = container()
        val localizer = app.localizer
        assertEquals(ClockPreference.Automatic, localizer.clockPreference)
        assertFalse(localizer.use24HourTime)
        assertEquals(DistancePreference.Miles, localizer.distancePreference)
        assertEquals(DistanceUnit.Miles, localizer.distanceUnit)
        app.start(process.lifecycle)
        idleUntil("the session") { app.session.state != AuthenticationState.Loading }

        Settings.System.putString(context.contentResolver, Settings.System.TIME_12_24, "24")
        context.sendBroadcast(Intent(Intent.ACTION_TIME_CHANGED))
        settle()
        assertTrue(localizer.use24HourTime)

        for ((preference, code) in listOf(ClockPreference.TwelveHour to "12", ClockPreference.TwentyFourHour to "24", ClockPreference.Automatic to "auto")) {
            localizer.clockPreference = preference
            settle()
            assertEquals(code, defaults.string("sdt.native.clock"))
        }
        for ((preference, code) in listOf(DistancePreference.Kilometres to "km", DistancePreference.Automatic to "auto")) {
            localizer.distancePreference = preference
            settle()
            assertEquals(code, defaults.string("sdt.native.distanceUnit"))
        }
        // Miles chosen before weights had their own choice brought pounds, saved once: distance units leave them since.
        assertEquals(WeightPreference.Pounds, localizer.weightPreference)
        assertEquals("lb", defaults.string("sdt.native.weightUnit"))
        for ((preference, code) in listOf(WeightPreference.Kilograms to "kg", WeightPreference.Automatic to "auto")) {
            localizer.weightPreference = preference
            settle()
            assertEquals(code, defaults.string("sdt.native.weightUnit"))
        }
    }

    /**
     * Settings' widget switch is gone: a phone that had turned it off, which then left the widget no parcels, gives it
     * the demo's again as the app next starts.
     */
    @Test
    fun aPhoneThatTurnedTheWidgetOffFillsItAgainAtTheNextStart() {
        PreferencesDefaults.standard(context).set("demo", forKey = "sdt.native.experience.v1")
        val shared = PreferencesDefaults.appGroup(context, "group.test.peek")
        shared.set(false, forKey = "sdt.deliveryWidget.enabled.v1")
        val widget = DeliveryWidgetSharedStore(shared)
        assertNull(widget.snapshot)
        val app = container()
        app.start(process.lifecycle)
        idleUntil("the demo's widget") { widget.snapshot?.parcels?.isNotEmpty() == true }
    }

    /**
     * The next delivery's shortcut on the app's icon follows what the store publishes for the widget: the demo's first
     * parcel on its way, by its name.
     */
    @Test
    fun theNextDeliverysShortcutFollowsTheWidget() {
        PreferencesDefaults.standard(context).set("demo", forKey = "sdt.native.experience.v1")
        val app = container()
        val widget = DeliveryWidgetSharedStore(PreferencesDefaults.appGroup(context, "group.test.peek"))
        app.start(process.lifecycle)
        idleUntil("the demo's next delivery") { dynamicShortcuts().isNotEmpty() }
        val next = checkNotNull(widget.snapshot).parcels.first { it.deliveredAt == null }
        val shortcut = dynamicShortcuts().single()
        assertEquals(LauncherShortcuts.NEXT_DELIVERY, shortcut.id)
        assertEquals(next.label, shortcut.shortLabel.toString())
        assertEquals(next.deepLink, shortcut.intent.dataString)
    }

    /**
     * SPEC "Where it never shows": a parcel's note and its files stay in the app. The widget's keys and the next
     * delivery's shortcut, which read what the store publishes, carry none of it; a push about the parcel shows what the
     * service sent, never the note kept on the phone.
     */
    @Test
    fun aNoteNeverReachesTheShortcutsTheWidgetOrANotification() {
        PreferencesDefaults.standard(context).set("demo", forKey = "sdt.native.experience.v1")
        shadowOf(context as android.app.Application).grantPermissions(android.Manifest.permission.POST_NOTIFICATIONS)
        val app = container()
        app.start(process.lifecycle)
        idleUntil("the demo's parcels") { app.parcels.parcels.isNotEmpty() }
        val secret = "Door code 4512 behind the blue gate"
        // The note's words, not its digits: a parcel's random id holds 4512 about once in 1,500.
        fun leaks(text: String) = text.contains("blue gate") || text.contains("Hidden receipt")
        var noted = false
        app.scope.launch {
            for (parcel in app.parcels.parcels) {
                app.parcels.setNote(parcel, secret)
                app.parcels.addFile(parcel, NoteFileUpload(byteArrayOf(1, 2, 3), "Hidden receipt.pdf", PackageFileType.ApplicationPdf))
            }
            app.parcels.refreshDeliverySurfaces()
            noted = true
        }
        idleUntil("the notes") { noted }
        idleUntil("the next delivery") { dynamicShortcuts().isNotEmpty() }
        assertTrue(app.parcels.parcels.all { it.note == secret })
        for (shortcut in dynamicShortcuts()) {
            for (text in listOf(shortcut.shortLabel, shortcut.longLabel, shortcut.intent.dataString)) {
                assertFalse("$text", leaks("$text"))
            }
        }
        val widget = context.getSharedPreferences("group.test.peek", Context.MODE_PRIVATE).all.filterKeys { it.startsWith("sdt.deliveryWidget") }
        assertTrue(widget.isNotEmpty())
        for ((key, value) in widget) {
            // Data is kept as one Base64 string in a set.
            val text = (value as? Set<*>)?.joinToString { android.util.Base64.decode(it.toString(), android.util.Base64.NO_WRAP).decodeToString() }
                ?: value.toString()
            assertFalse(key, leaks(text))
        }
        val parcel = app.parcels.parcels.first()
        AppNotifications(context).post(mapOf("title" to parcel.label, "body" to "Out for delivery", "parcel_id" to "${parcel.id}"))
        val shade = shadowOf(context.getSystemService(android.app.NotificationManager::class.java))
        val posted = requireNotNull(shade.getNotification("${parcel.id}", AppNotifications.ID))
        // Every extra, whatever its type, which only the deprecated untyped read gives.
        @Suppress("DEPRECATION")
        val extras = posted.extras.keySet().joinToString { "${posted.extras.get(it)}" }
        assertFalse(extras, leaks(extras))
    }

    /** Firebase giving no token tells the store, as AppDelegate's failure does the iPhone's: the invitation offers it again. */
    @Test
    fun aTokenFirebaseCannotGiveIsToldToTheStore() {
        val failing = object : PushTokens {
            override fun token(answer: (Result<String>) -> Unit) = answer(Result.failure(IllegalStateException("SERVICE_NOT_AVAILABLE")))

            override fun delete() = Unit
        }
        val app = AppContainer(context, configuration(), scope = MainScope(), pushTokens = failing).also { container = it }
        assertFalse(app.parcels.nativePushRegistrationFailedFlow.value)
        app.notifications.registerForRemoteNotifications()
        assertTrue(app.parcels.nativePushRegistrationFailedFlow.value)
    }

    /**
     * A switch of servers: the stores leave this one, the phone's push address going with it, and stop; the choice is
     * kept, and the stores made again work with the chosen server, under its own names.
     */
    @Test
    fun aSwitchLeavesTheServerAndMakesTheStoresAgainForTheChosenOne() {
        val app = context as PeekApplication
        val defaults = PreferencesDefaults.standard(context)
        var deleted = 0
        val tokens = object : PushTokens {
            override fun token(answer: (Result<String>) -> Unit) = answer(Result.success("synthetic-token"))

            override fun delete() {
                deleted++
            }
        }
        val origin = server.url("/").toString().trimEnd('/')
        val choice = ServerChoice(origin, InstanceResponse(apiVersion = 1, name = "Parcels", push = InstanceResponsePush()))
        app.makeStores = {
            val chosen = BuildSettings.configuration.takeUnless { it === BuildSettings.builtIn } ?: configuration()
            AppContainer(it, chosen, scope = MainScope(), pushTokens = tokens)
        }
        try {
            app.makeContainer()
            idleUntil("the first stores") { app.container.value?.session?.state?.let { it != AuthenticationState.Loading } == true }
            val first = app.container.value!!
            var failure: Throwable? = null
            MainScope().launch { runCatching { app.switchServer(choice) }.onFailure { failure = it } }
            idleUntil("the next stores") { app.container.value.let { it != null && it !== first } }
            assertNull(failure)
            val next = app.container.value!!.also { container = it }
            assertFalse("The first stores stopped", first.scope.isActive)
            assertEquals(1, deleted)
            assertEquals(choice, ServerSetting.storedChoice(defaults, BuildSettings.builtIn))
            assertEquals(origin, next.configuration.apiBaseUrl)
            assertEquals(ServerSetting.storageSuffix(origin), next.configuration.storageSuffix)
            idleUntil("the next session") { next.session.state != AuthenticationState.Loading }
            assertEquals(AuthenticationState.Welcome, next.session.state)
        } finally {
            BuildSettings.use(null, defaults)
            app.makeStores = { AppContainer.make(it) }
        }
    }

    /**
     * A change of the shortcut that the system turned down while the app was in the background, which allows an app
     * there only so many, is made as the app comes back to the front, where the system allows it again, though what
     * the widget shows hasn't changed since.
     */
    @Test
    fun theNextDeliverysShortcutTurnedDownInTheBackgroundIsMadeInFront() {
        PreferencesDefaults.standard(context).set("demo", forKey = "sdt.native.experience.v1")
        val app = container()
        val widget = DeliveryWidgetSharedStore(PreferencesDefaults.appGroup(context, "group.test.peek"))
        app.start(process.lifecycle)
        idleUntil("the demo's next delivery") { dynamicShortcuts().isNotEmpty() }
        val next = checkNotNull(widget.snapshot).parcels.first { it.deliveredAt == null }
        process.lifecycle.currentState = Lifecycle.State.CREATED
        settle()
        // The shortcut as it stands where the system turned down a change to the next one.
        val earlier = ShortcutInfoCompat.Builder(context, LauncherShortcuts.NEXT_DELIVERY).setShortLabel("Earlier parcel")
            .setIntent(Intent(Intent.ACTION_VIEW, "peek://parcel/earlier".toUri())).build()
        runBlocking { LauncherShortcuts.lock.withLock { ShortcutManagerCompat.setDynamicShortcuts(context, listOf(earlier)) } }
        process.lifecycle.currentState = Lifecycle.State.RESUMED
        idleUntil("the next delivery's shortcut") {
            dynamicShortcuts().singleOrNull()?.shortLabel?.toString() == next.label
        }
        assertEquals(next.deepLink, dynamicShortcuts().single().intent.dataString)
    }

    /**
     * C-D05 / C-D20: with Apple's sign-in on in the build's configuration, an account that uses Apple is still deleted
     * on Android, whose stand-in can't sign in with Apple again: DELETE /api/account goes without Apple's code.
     */
    @Test
    fun anAppleAccountIsDeletedWithoutSigningInWithAppleAgain() {
        Security.addProvider(FakeAndroidKeyStore())
        val deletions = mutableListOf<String>()
        val user = AuthUser(
            UUID(0, 7), email = "relay@example.com", isAnonymous = false,
            identities = listOf(AuthUser.Identity(provider = "apple", identityData = AuthUser.IdentityData(sub = "synthetic-apple-user"))),
        )
        val answers = Interceptor { chain ->
            val request = chain.request()
            val (code, body) = when (request.method to request.url.encodedPath) {
                "POST" to "/auth/v1/verify" -> 200 to JsonEncoder.deliveryTracker.encode(
                    AuthSession.serializer(),
                    AuthSession(
                        accessToken = "synthetic-access", tokenType = "bearer", expiresIn = 3600,
                        expiresAt = AppClock.now().epochSecond + 3600, refreshToken = "synthetic-refresh", user = user,
                    ),
                ).decodeToString()
                "DELETE" to "/api/account" -> {
                    synchronized(deletions) { deletions += Buffer().also { request.body!!.writeTo(it) }.readUtf8() }
                    200 to """{"ok":true}"""
                }
                else -> 404 to "{}"
            }
            Response.Builder().request(request).protocol(Protocol.HTTP_1_1).code(code).message("").body(body.toResponseBody()).build()
        }
        try {
            val server = "https://peek.example.test"
            val configuration = AppConfiguration(
                mode = AppConfiguration.Mode.Api, apiBaseUrl = server, supabaseUrl = server,
                supabasePublishableKey = "synthetic-publishable-key", googleAuthEnabled = false, appleAuthEnabled = true,
                emailOtpEnabled = true, appGroupIdentifier = "group.test.peek",
            )
            val http = PeekHttp.client(MemoryCookieJar()).newBuilder().addInterceptor(answers).build()
            val app = AppContainer(context, configuration, http, scope = MainScope()).also { container = it }
            app.start(process.lifecycle)
            idleUntil("the session") { app.session.state != AuthenticationState.Loading }
            app.scope.launch { app.session.verifyCode(email = "relay@example.com", code = "123456") }
            idleUntil("the sign-in") { app.session.state is AuthenticationState.SignedIn }
            shadowOf(context as Application).grantPermissions(Manifest.permission.POST_NOTIFICATIONS)
            app.posted.post(mapOf("title" to "Books", "body" to "Delivered", "parcel_id" to "${UUID(0, 101)}"))
            app.posted.post(mapOf("title" to "Shoes", "body" to "Delivered", "link_id" to "33333333333A"))

            var deleted: Result<Unit>? = null
            app.scope.launch { deleted = runCatching { app.parcels.deleteAccount(confirmation = "relay@example.com") } }
            idleUntil("the deletion") { deleted != null }
            deleted!!.getOrThrow()
            assertEquals(listOf("""{"confirmation":"relay@example.com"}"""), synchronized(deletions) { deletions.toList() })
            assertTrue(app.session.state !is AuthenticationState.SignedIn)
            val shown = context.getSystemService(NotificationManager::class.java).activeNotifications.map { it.tag }
            assertEquals("Its notifications go with it, not those of a parcel this phone follows itself", listOf("link-33333333333A"), shown)
        } finally {
            KeystoreSecretStore.of(context, "com.plhery.PeekDeliveryTracker.auth").delete()
            Security.removeProvider("AndroidKeyStore")
        }
    }

    /**
     * The app's process ended while the sign-in's page was open in the browser: the address that comes back opens the
     * next one, whose stores, once made, finish the sign-in with what the first kept.
     */
    @Test
    fun aBrowserSignInWhoseProcessEndedIsFinishedByTheNextOnesStores() {
        Security.addProvider(FakeAndroidKeyStore())
        val kept = KeystoreSecretStore.of(context, "com.plhery.PeekDeliveryTracker.webSignIn")
        val traded = mutableListOf<JSONObject>()
        val user = AuthUser(UUID(0, 9), email = "reader@example.com", isAnonymous = false)
        val answers = Interceptor { chain ->
            val request = chain.request()
            val (code, body) = if (request.url.encodedPath == "/auth/v1/token") {
                synchronized(traded) { traded += JSONObject(Buffer().also { request.body!!.writeTo(it) }.readUtf8()) }
                200 to JsonEncoder.deliveryTracker.encode(
                    AuthSession.serializer(),
                    AuthSession(
                        accessToken = "synthetic-access", tokenType = "bearer", expiresIn = 3600,
                        expiresAt = AppClock.now().epochSecond + 3600, refreshToken = "synthetic-refresh", user = user,
                    ),
                ).decodeToString()
            } else {
                404 to "{}"
            }
            Response.Builder().request(request).protocol(Protocol.HTTP_1_1).code(code).message("").body(body.toResponseBody()).build()
        }
        val app = context as PeekApplication
        val before = MainScope()
        try {
            val server = "https://peek.example.test"
            val configuration = AppConfiguration(
                mode = AppConfiguration.Mode.Api, apiBaseUrl = server, supabaseUrl = server,
                supabasePublishableKey = "synthetic-publishable-key", googleAuthEnabled = true, appleAuthEnabled = false,
                emailOtpEnabled = true, appGroupIdentifier = "group.test.peek",
            )
            val http = PeekHttp.client(MemoryCookieJar()).newBuilder().addInterceptor(answers).build()
            // The process that asked: its call waits for good, as a process that ended gives nothing back.
            val asked = AppContainer(context, configuration, http, scope = before, webAuthentication = { _, _ -> awaitCancellation() })
            before.launch { asked.session.signInWithGoogle() }
            idleUntil("the page") { kept.load() != null }

            // The next one, which the address starts, before its stores are made.
            Robolectric.buildActivity(SignInTabActivity::class.java, Intent().setData("peekdeliverytracker://auth-callback?code=synthetic".toUri())).create()
            app.makeStores = { AppContainer(it, configuration, http, scope = MainScope()).also { made -> container = made } }
            app.makeContainer()
            idleUntil("the sign-in") { container?.session?.state is AuthenticationState.SignedIn }
            assertEquals(user.id, container!!.session.user?.id)
            val trade = synchronized(traded) { traded.single() }
            assertEquals("synthetic", trade.getString("auth_code"))
            assertTrue(trade.getString("code_verifier").isNotEmpty())
            assertNull(kept.load())
            assertNull(app.waitingSignIn)
        } finally {
            before.cancel()
            app.makeStores = { AppContainer.make(it) }
            KeystoreSecretStore.of(context, "com.plhery.PeekDeliveryTracker.auth").delete()
            kept.delete()
            Security.removeProvider("AndroidKeyStore")
        }
    }

    /** The question a page asks about `subject`, as the page shows it, in the model's state to say "Yes". */
    private fun asked(subject: ParcelFeedbackSubject) =
        ParcelFeedbackModel.Page(subject, update = "1:2026-10-02T08:00:00Z|in_transit|", carrier = "DHL", language = AppLanguage.En)

    /** Runs the page's "Yes" in the app's scope, as its button does, until the model has the service's answer. */
    private fun sayRight(app: AppContainer, model: ParcelFeedbackModel) {
        val answer = app.scope.launch { model.right() }
        idleUntil("the answer") { answer.isCompleted }
    }

    /**
     * A page's answer goes to the service through the store (`store.feedbackClient(for:)` and `(forLink:)`), and says
     * it comes from `android`: a parcel's through the account, with its token, a link's through the link, without the
     * token or a key this phone does not hold. One the service refuses is taken back, as the iPhone's is.
     */
    @Test
    fun aPagesAnswerReachesTheServiceThroughTheStore() {
        Security.addProvider(FakeAndroidKeyStore())
        class Sent(val route: String, val authorization: String?, val key: String?, val body: JSONObject)
        val sent = mutableListOf<Sent>()
        val gone = "33333333333B"
        val user = AuthUser(UUID(0, 9), email = "reader@example.com", isAnonymous = false)
        val answers = Interceptor { chain ->
            val request = chain.request()
            val path = request.url.encodedPath
            val (code, body) = when {
                path == "/auth/v1/verify" -> 200 to JsonEncoder.deliveryTracker.encode(
                    AuthSession.serializer(),
                    AuthSession(
                        accessToken = "synthetic-access", tokenType = "bearer", expiresIn = 3600,
                        expiresAt = AppClock.now().epochSecond + 3600, refreshToken = "synthetic-refresh", user = user,
                    ),
                ).decodeToString()
                path.endsWith("/feedback") -> {
                    val answer = JSONObject(Buffer().also { request.body!!.writeTo(it) }.readUtf8())
                    synchronized(sent) { sent += Sent("${request.method} $path", request.header("Authorization"), request.header("X-Parcel-Key"), answer) }
                    if (gone in path) 404 to """{"error":"Parcel unavailable"}""" else 204 to ""
                }
                else -> 404 to "{}"
            }
            Response.Builder().request(request).protocol(Protocol.HTTP_1_1).code(code).message("").body(body.toResponseBody()).build()
        }
        fun last(): Sent = synchronized(sent) { sent.lastOrNull() } ?: throw AssertionError("No answer reached the service")
        try {
            val server = "https://peek.example.test"
            val configuration = AppConfiguration(
                mode = AppConfiguration.Mode.Api, apiBaseUrl = server, supabaseUrl = server,
                supabasePublishableKey = "synthetic-publishable-key", googleAuthEnabled = false, appleAuthEnabled = false,
                emailOtpEnabled = true, appGroupIdentifier = "group.test.peek",
            )
            val http = PeekHttp.client(MemoryCookieJar()).newBuilder().addInterceptor(answers).build()
            val app = AppContainer(context, configuration, http, scope = MainScope()).also { container = it }
            app.start(process.lifecycle)
            idleUntil("the session") { app.session.state != AuthenticationState.Loading }
            app.scope.launch { app.session.verifyCode(email = "reader@example.com", code = "123456") }
            idleUntil("the sign-in") { app.session.state is AuthenticationState.SignedIn }

            // A parcel's page, with the model and the client ParcelPage takes from the deliveries' source.
            val deliveries = ContainerDeliveries(app)
            val parcel = Parcel(
                id = UUID(0, 21), trackingNumber = "TESTPARCEL000021", label = "", carrier = CarrierId.Dhl,
                createdAt = "2026-10-01T08:00:00Z", syncStatus = SyncStatus.Ok, notificationsMuted = false,
            )
            val page = deliveries.feedbackModel().apply { show(asked(ParcelFeedbackSubject.Parcel(parcel.id)), deliveries.feedbackClient(parcel)) }
            sayRight(app, page)
            val answer = last()
            assertEquals("POST /api/packages/00000000-0000-0000-0000-000000000015/feedback", answer.route)
            assertEquals("Bearer synthetic-access", answer.authorization)
            assertNull(answer.key)
            assertEquals(listOf("right", "android", "page", "en"), listOf("answer", "app", "asked", "locale").map(answer.body::getString))
            assertEquals(ParcelFeedbackModel.Moment.Right, page.moment)
            assertNull(page.word)

            // A link's sheet, with those ParcelLinkSheet takes from the links' source.
            val links = ContainerParcelLinks(app)
            val link = links.feedbackModel().apply { show(asked(ParcelFeedbackSubject.Link("22222222222A")), links.feedbackClient("22222222222A")) }
            sayRight(app, link)
            val linked = last()
            assertEquals("POST /api/public/parcels/22222222222A/feedback", linked.route)
            assertNull(linked.authorization)
            assertNull(linked.key)
            assertEquals(listOf("right", "android"), listOf("answer", "app").map(linked.body::getString))
            assertEquals(ParcelFeedbackModel.Moment.Right, link.moment)

            // The service refuses it: the "Yes" is taken back, and the page says it could not be sent.
            val refused = links.feedbackModel().apply { show(asked(ParcelFeedbackSubject.Link(gone)), links.feedbackClient(gone)) }
            sayRight(app, refused)
            assertEquals("POST /api/public/parcels/$gone/feedback", last().route)
            assertEquals(ParcelFeedbackModel.Moment.Ask, refused.moment)
            assertEquals(ParcelFeedbackModel.Word.Failed, refused.word)
            assertEquals(3, synchronized(sent) { sent.size })
        } finally {
            KeystoreSecretStore.of(context, "com.plhery.PeekDeliveryTracker.auth").delete()
            Security.removeProvider("AndroidKeyStore")
        }
    }

    /**
     * The demo's parcels are made up: a page's answer about one goes nowhere and is taken as sent, under a debug build's
     * look at the question too (`sdt.debug.parcelFeedback`, which asks it on the demo's pages), as on the iPhone.
     */
    @Test
    fun theDemosAnswersGoNowhereEvenUnderADebugBuildsLook() {
        val defaults = PreferencesDefaults.standard(context)
        defaults.set("demo", forKey = "sdt.native.experience.v1")
        defaults.set("ask", forKey = "sdt.debug.parcelFeedback")
        val app = AppContainer(context, configuration(), scope = MainScope(), debug = true).also { container = it }
        app.start(process.lifecycle)
        idleUntil("the demo's parcels") { app.session.state == AuthenticationState.Demo && app.parcels.parcelsFlow.value.isNotEmpty() }
        val deliveries = ContainerDeliveries(app)
        val parcel = deliveries.launchPreviews.parcel(app.parcels.parcelsFlow.value)!!

        val page = deliveries.feedbackModel().apply { show(asked(ParcelFeedbackSubject.Parcel(parcel.id)), deliveries.feedbackClient(parcel)) }
        sayRight(app, page)
        settle()
        assertEquals(ParcelFeedbackModel.Moment.Right, page.moment)
        assertNull(page.word)
        assertFalse(synchronized(paths) { paths.toList() }.toString(), synchronized(paths) { paths.any { it.endsWith("/feedback") } })
    }

    /**
     * A-SE07: a debug build's `sdt.debug.storeScreenshots` leaves the demo's bar out (`DemoModeBar.hidden`), read at
     * each use as the iPhone reads it; never in a release.
     */
    @Test
    fun aDebugBuildsStoreScreenshotsKeyLeavesTheDemosBarOut() {
        val defaults = PreferencesDefaults.standard(context)
        val debug = AppContainer(context, configuration(), scope = MainScope(), debug = true).also { container = it }
        assertFalse(debug.storeScreenshots)
        defaults.set(true, forKey = "sdt.debug.storeScreenshots")
        assertTrue(debug.storeScreenshots)
        assertTrue(ContainerDeliveries(debug).storeScreenshots)
        debug.scope.cancel()
        val release = AppContainer(context, configuration(), scope = MainScope(), debug = false).also { container = it }
        assertFalse(release.storeScreenshots)
    }

    /**
     * B-L10: a debug build reads the iPhone's launch previews, `sdt.debug.parcelShare` and `sdt.debug.parcelFeedback`
     * (on the parcel `.parcel` names), at each use, and the share's puts the demo's link and words in its state; a
     * release reads none, whatever the defaults say.
     */
    @Test
    fun aDebugBuildReadsTheLaunchPreviewsAndAReleaseNone() {
        val defaults = PreferencesDefaults.standard(context)
        defaults.set("demo", forKey = "sdt.native.experience.v1")
        val debug = AppContainer(context, configuration(), scope = MainScope(), debug = true).also { container = it }
        assertFalse(debug.launchPreviews.opensPage)
        debug.start(process.lifecycle)
        idleUntil("the demo's parcels") { debug.session.state == AuthenticationState.Demo && debug.parcels.parcelsFlow.value.isNotEmpty() }
        val parcels = debug.parcels.parcelsFlow.value
        val named = parcels.last()
        defaults.set("gift", forKey = "sdt.debug.parcelShare")
        defaults.set("ask", forKey = "sdt.debug.parcelFeedback")
        defaults.set(named.id.toString(), forKey = "sdt.debug.parcelFeedback.parcel")
        val deliveries = ContainerDeliveries(debug)
        assertEquals("gift", deliveries.launchPreviews.share)
        assertEquals("ask", deliveries.launchPreviews.feedback)
        assertEquals("ask", ContainerParcelLinks(debug).feedbackPreview)
        val shared = ParcelSharePreview.parcel(parcels, variant = "gift")!!
        assertEquals(shared, deliveries.launchPreviews.parcel(parcels))
        // The share sheet's `prepare`: the demo's link to the parcel, a gift, with its words on this phone.
        deliveries.launchPreviews.prepareShare(shared.id)
        assertEquals(true, runBlocking { deliveries.shareClient(shared).current() }?.gift)
        assertEquals("Sam", deliveries.shareNotes.words(shared.id)?.from)
        defaults.removeObject(forKey = "sdt.debug.parcelShare")
        assertEquals(named, deliveries.launchPreviews.parcel(parcels))
        debug.scope.cancel()
        defaults.set("gift", forKey = "sdt.debug.parcelShare")
        val release = AppContainer(context, configuration(), scope = MainScope(), debug = false).also { container = it }
        assertFalse(release.launchPreviews.opensPage)
        assertNull(release.launchPreviews.share)
        assertNull(release.launchPreviews.feedback)
        assertNull(ContainerParcelLinks(release).feedbackPreview)
    }

    @Test
    fun theDemoNeverAsksForARatingButForADebugBuildsLook() {
        val defaults = PreferencesDefaults.standard(context)
        defaults.set("demo", forKey = "sdt.native.experience.v1")
        val app = container()
        // Nothing asks over the first screen, before any parcel.
        assertFalse(app.reviewSettled.value)
        app.start(process.lifecycle)
        idleUntil("the demo's parcels") { app.session.state == AuthenticationState.Demo && app.parcels.parcelsFlow.value.isNotEmpty() }
        settle()
        assertFalse(app.reviewSettled.value)
        app.scope.cancel()

        // `sdt.debug.reviewDue`: every calm moment asks, over the demo too.
        defaults.set(true, forKey = "sdt.debug.reviewDue")
        val forced = AppContainer(context, configuration(), scope = MainScope(), debug = true).also { container = it }
        forced.start(process.lifecycle)
        idleUntil("the demo's parcels") { forced.session.state == AuthenticationState.Demo && forced.parcels.parcelsFlow.value.isNotEmpty() }
        idleUntil("a calm moment") { forced.reviewSettled.value }
        assertTrue(forced.reviewPrompt.isDue(AppClock.now(), calm = true))
        // Read at each use, as the iPhone reads it: cleared while the app runs, a calm moment is an ordinary one again.
        defaults.set(false, forKey = "sdt.debug.reviewDue")
        assertFalse(forced.reviewPrompt.isDue(AppClock.now(), calm = true))
        defaults.set(true, forKey = "sdt.debug.reviewDue")
        assertTrue(forced.reviewPrompt.isDue(AppClock.now(), calm = true))
        // Never in a release, whatever the defaults say.
        forced.scope.cancel()
        val release = AppContainer(context, configuration(), scope = MainScope(), debug = false).also { container = it }
        release.start(process.lifecycle)
        idleUntil("the demo's parcels") { release.session.state == AuthenticationState.Demo && release.parcels.parcelsFlow.value.isNotEmpty() }
        settle()
        assertFalse(release.reviewSettled.value)
        assertFalse(release.reviewPrompt.isDue(AppClock.now(), calm = true))
    }

    @Test
    fun theSavedLanguageOpensTheAppAndAChangeIsSavedForAppAndWidget() {
        PreferencesDefaults.standard(context).set("de", forKey = AppLanguage.storageKey)
        val app = container()
        assertEquals(AppLanguage.De, app.localizer.language)
        assertEquals("Auf diesem Gerät verfolgen", app.localizer.text("native.follow.action"))
        app.start(process.lifecycle)
        idleUntil("the session") { app.session.state != AuthenticationState.Loading }

        app.localizer.language = AppLanguage.Fr
        idleUntil("the saved language") { app.defaults.string(AppLanguage.storageKey) == "fr" }
        assertEquals("fr", PreferencesDefaults.appGroup(context, "group.test.peek").string(AppLanguage.storageKey))
    }

    @Test
    fun withNoLanguageSavedTheAppTakesThePhonesNewOneWithoutSavingIt() {
        val phone = LocaleList.getDefault()
        try {
            LocaleList.setDefault(LocaleList.forLanguageTags("nl-NL,en-GB"))
            val app = container()
            app.start(process.lifecycle)
            idleUntil("the session") { app.session.state != AuthenticationState.Loading }
            assertEquals(AppLanguage.En, app.localizer.language)
            val widget = PreferencesDefaults.appGroup(context, "group.test.peek")

            // The phone's languages change, which relaunches the iPhone app.
            LocaleList.setDefault(LocaleList.forLanguageTags("de-DE,en-GB"))
            (context as Application).onConfigurationChanged(context.resources.configuration)
            assertEquals(AppLanguage.De, app.localizer.language)
            idleUntil("the widget's language") { widget.string(AppLanguage.storageKey) == "de" }
            assertNull(app.defaults.string(AppLanguage.storageKey))

            // One chosen is saved, and the phone's languages no longer count.
            app.localizer.language = AppLanguage.Fr
            idleUntil("the saved language") { app.defaults.string(AppLanguage.storageKey) == "fr" }
            LocaleList.setDefault(LocaleList.forLanguageTags("it-IT"))
            context.onConfigurationChanged(context.resources.configuration)
            settle()
            assertEquals(AppLanguage.Fr, app.localizer.language)
            assertEquals("fr", widget.string(AppLanguage.storageKey))
        } finally {
            LocaleList.setDefault(phone)
        }
    }

    @Test
    fun onlyLeavingTheAppAndComingBackCountsAsAForeground() {
        val app = container()
        app.start(process.lifecycle)
        idleUntil("the catalog's refresh") { requested("GET /api/carriers") }
        // The server has no analytics: each start asks again.
        idleUntil("the analytics' start") { requested("GET /api/analytics/config") }

        // A dialog or the share sheet over the app pauses it and leaves it started: still in front.
        process.lifecycle.handleLifecycleEvent(Lifecycle.Event.ON_PAUSE)
        process.lifecycle.handleLifecycleEvent(Lifecycle.Event.ON_RESUME)
        settle()
        assertEquals(1, count("GET /api/analytics/config"))

        // Left and back: a foreground, which starts the analytics again; the catalog, read at launch, waits its interval.
        process.lifecycle.handleLifecycleEvent(Lifecycle.Event.ON_STOP)
        settle()
        assertEquals(1, count("GET /api/analytics/config"))
        process.lifecycle.handleLifecycleEvent(Lifecycle.Event.ON_START)
        idleUntil("the foreground's analytics") { count("GET /api/analytics/config") == 2 }
        settle()
        assertEquals(1, count("GET /api/carriers"))
    }

    /**
     * The sign-in counted through the app's own wiring: the screen the session shows is `sign-in`, and the session's
     * actions go to the analytics (`analytics::action`), each from that screen. The server and Umami's collector are
     * answered on the client itself (synthetic hosts), so nothing leaves the machine.
     */
    @Test
    fun theSignInIsCountedAsItsScreenWithItsActions() {
        Security.addProvider(FakeAndroidKeyStore())
        val sent = mutableListOf<JSONObject>()
        val answers = Interceptor { chain ->
            val request = chain.request()
            val path = request.url.encodedPath
            val (code, body) = when {
                path == "/api/analytics/config" -> 200 to
                    """{"endpoint":"https://collector.example.test/api/send","hostname":"peek.example.test","androidWebsite":"00000000-0000-4000-8000-0000000000a1"}"""
                request.url.host == "collector.example.test" -> {
                    val event = JSONObject(Buffer().also { request.body!!.writeTo(it) }.readUtf8()).getJSONObject("payload")
                    synchronized(sent) { sent += event }
                    200 to "{}"
                }
                path == "/auth/v1/otp" -> 200 to "{}"
                else -> 404 to "{}"
            }
            Response.Builder().request(request).protocol(Protocol.HTTP_1_1).code(code).message("").body(body.toResponseBody()).build()
        }
        fun events() = synchronized(sent) { sent.map { "${it.getString("url")} ${it.optString("name")} ${it.getJSONObject("data").optString("outcome")}".trim() } }
        try {
            val server = "https://peek.example.test"
            val configuration = AppConfiguration(
                mode = AppConfiguration.Mode.Api, apiBaseUrl = server, supabaseUrl = server,
                supabasePublishableKey = "synthetic-publishable-key", googleAuthEnabled = false, appleAuthEnabled = false,
                emailOtpEnabled = true, appGroupIdentifier = "group.test.peek",
            )
            val http = PeekHttp.client(MemoryCookieJar()).newBuilder().addInterceptor(answers).build()
            val app = AppContainer(context, configuration, http, scope = MainScope()).also { container = it }
            app.start(process.lifecycle)
            idleUntil("the front door's view") { "/front-door" in events() }
            app.session.showSignIn()
            idleUntil("the sign-in's view") { "/sign-in" in events() }
            app.scope.launch { app.session.sendCode("reader@example.com", AppLanguage.En) }
            idleUntil("the send's outcome") { "/sign-in sign-in-code-send success" in events() }
            val signIn = events().dropWhile { it != "/sign-in" }
            assertEquals(listOf("/sign-in", "/sign-in sign-in-code-send started", "/sign-in sign-in-code-send success"), signIn)
            assertTrue(synchronized(sent) { sent.all { it.getJSONObject("data").getString("mode") == "anonymous" } })
        } finally {
            Security.removeProvider("AndroidKeyStore")
        }
    }
}
