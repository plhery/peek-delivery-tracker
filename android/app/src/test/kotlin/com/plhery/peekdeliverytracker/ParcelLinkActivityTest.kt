package com.plhery.peekdeliverytracker

import android.content.ComponentName
import android.content.Intent
import android.content.pm.ActivityInfo
import android.net.Uri
import android.os.Looper
import android.provider.Settings
import androidx.compose.ui.test.junit4.v2.createEmptyComposeRule
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.test.onAllNodesWithTag
import androidx.compose.ui.test.onNodeWithTag
import androidx.test.core.app.ApplicationProvider
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.core.AppConfiguration
import com.plhery.peekdeliverytracker.core.AuthenticationState
import com.plhery.peekdeliverytracker.core.CarrierCatalog
import com.plhery.peekdeliverytracker.platform.BuildSettings
import com.plhery.peekdeliverytracker.platform.FakeAndroidKeyStore
import com.plhery.peekdeliverytracker.platform.MemoryCookieJar
import com.plhery.peekdeliverytracker.platform.PeekHttp
import com.plhery.peekdeliverytracker.platform.SignInCallbackActivity
import com.plhery.peekdeliverytracker.platform.SignInTabActivity
import com.plhery.peekdeliverytracker.platform.notificationTap
import com.plhery.peekdeliverytracker.ui.PHONE
import com.plhery.peekdeliverytracker.ui.arrival.INVITATION_WELCOME
import com.plhery.peekdeliverytracker.ui.deliveries.ADD_PARCEL
import com.plhery.peekdeliverytracker.ui.deliveries.ADD_TRACKING
import com.plhery.peekdeliverytracker.ui.deliveries.DeliveriesInbox
import com.plhery.peekdeliverytracker.ui.deliveries.DemoCards
import com.plhery.peekdeliverytracker.ui.deliveries.LINK_CARD
import com.plhery.peekdeliverytracker.ui.deliveries.LINK_GIFT_CARD
import com.plhery.peekdeliverytracker.ui.deliveries.LINK_SHEET
import com.plhery.peekdeliverytracker.ui.deliveries.LinkFixtures
import com.plhery.peekdeliverytracker.ui.theme.CarrierIdentities
import java.io.IOException
import java.security.Security
import java.time.Instant
import java.util.UUID
import java.util.concurrent.TimeUnit
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.cancel
import kotlinx.coroutines.withContext
import okhttp3.Interceptor
import okhttp3.OkHttpClient
import okhttp3.Protocol
import okhttp3.Response
import okhttp3.ResponseBody.Companion.toResponseBody
import okio.Buffer
import org.json.JSONObject
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotEquals
import org.junit.Assert.assertNotSame
import org.junit.Assert.assertNull
import org.junit.Assert.assertSame
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.Robolectric
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * Where a parcel's link comes in (A-L02, B-L01): on the site's hosts and in the app's scheme it goes to
 * [ParcelLinkActivity], which shows nothing in a task Recents neither shows nor keeps, and the app's other addresses to
 * its window. The link reaches the app's stores in memory, owner key and all, and the window it opens carries none of
 * it: cold, the window opens the sheet once its stores are made; with the app running, the sheet opens over what is up
 * in the window brought forward. A friend's invitation (`/i/<id>`, `/invite#<code>`, the scheme's `invite`) comes in
 * the same way and stands over the window. Each link the app is opened with is counted once (`deep-link-open`), by
 * the trampoline or by the window, cold or running, and not again as the window turns; a notification opened once, by
 * its kind (`notification-open`), and an intent from elsewhere with a notification's data not at all. The
 * same link again within a second is followed once (A-L01), by the trampoline or the window alike, and counted each
 * time, but for the list's own routes, which open again. Add's link (`add?tracking=`) goes to the window, which opens
 * Add with its text, counted even where no list hears it; so does a link to a number on the site's hosts
 * (`/track#<number>`), followed once within a second as the site's other links are, and counted shown in Add
 * (`track-link-shown`). Sign-in's callback is never counted. Web sign-in opens over
 * the window that came to the top last. On the app's own stores, made offline with links read from memory,
 * the analytics answered on the client itself.
 */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = PHONE)
class ParcelLinkActivityTest {
    @get:Rule
    val compose = createEmptyComposeRule()

    private val app = ApplicationProvider.getApplicationContext<PeekApplication>()
    private val configuration = BuildSettings.configuration
    private val site = checkNotNull(Uri.parse(configuration.apiBaseUrl).host)
    private val id = LinkFixtures.viewer().link.id
    private val gift = LinkFixtures.wrappedGift().link.id
    private val catalog = CarrierCatalog.shared
    private var made: AppContainer? = null

    @Before
    fun offline() {
        // Animations off: a guest with nothing followed sees the first open, whose carriers roll on frame after frame,
        // and Compose would never be idle.
        Settings.Global.putFloat(app.contentResolver, Settings.Global.ANIMATOR_DURATION_SCALE, 0f)
        app.makeStores = { application ->
            withContext(Dispatchers.IO) {
                AppContainer(
                    application, configuration.copy(mode = AppConfiguration.Mode.Demo),
                    http = OkHttpClient.Builder().addInterceptor { throw IOException("No network in this test") }.build(),
                    linkReader = { linkId, _ -> if (linkId == gift) LinkFixtures.wrappedGift() else LinkFixtures.viewer() },
                )
            }.also { made = it }
        }
    }

    @After
    fun stop() {
        made?.scope?.cancel()
        CarrierCatalog.install(catalog)
        Settings.Global.putFloat(app.contentResolver, Settings.Global.ANIMATOR_DURATION_SCALE, 1f)
        Security.removeProvider("AndroidKeyStore")
    }

    /** What Umami's collector received, answered on the client itself. */
    private val sent = mutableListOf<JSONObject>()

    /**
     * The stores made against the API instead, signed out, so that the analytics count: the server and Umami's
     * collector are answered on the client itself (synthetic hosts), so nothing leaves the machine.
     */
    private fun counting() {
        Security.addProvider(FakeAndroidKeyStore())
        val answers = Interceptor { chain ->
            val request = chain.request()
            val (code, body) = when {
                request.url.encodedPath == "/api/analytics/config" -> 200 to
                    """{"endpoint":"https://collector.example.test/api/send","hostname":"peek.example.test","androidWebsite":"00000000-0000-4000-8000-0000000000a1"}"""
                request.url.host == "collector.example.test" -> {
                    val event = JSONObject(Buffer().also { request.body!!.writeTo(it) }.readUtf8()).getJSONObject("payload")
                    synchronized(sent) { sent += event }
                    200 to "{}"
                }
                else -> 404 to "{}"
            }
            Response.Builder().request(request).protocol(Protocol.HTTP_1_1).code(code).message("").body(body.toResponseBody()).build()
        }
        val server = "https://peek.example.test"
        val api = AppConfiguration(
            mode = AppConfiguration.Mode.Api, apiBaseUrl = server, supabaseUrl = server, supabasePublishableKey = "synthetic-publishable-key",
            googleAuthEnabled = false, appleAuthEnabled = false, emailOtpEnabled = true, appGroupIdentifier = "group.test.peek",
        )
        app.makeStores = { application ->
            withContext(Dispatchers.IO) {
                AppContainer(application, api, http = PeekHttp.client(MemoryCookieJar()).newBuilder().addInterceptor(answers).build())
            }.also { made = it }
        }
    }

    /** The kinds the notifications opened were counted with, in order, or the spots of [event]. */
    private fun spots(event: String = NOTIFICATION_OPEN): List<String> = synchronized(sent) {
        sent.filter { it.optString("name") == event }.map { it.getJSONObject("data").optString("spot") }
    }

    /** How many times the app was counted opened with a link, or as [event] says. */
    private fun opens(event: String = DEEP_LINK_OPEN): Int = synchronized(sent) { sent.count { it.optString("name") == event } }

    /** The app counted opened with a link (or as [event] says) [count] times, and no more once what it had to send has gone. */
    private fun assertOpens(count: Int, event: String = DEEP_LINK_OPEN) {
        val deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(30)
        while (opens(event) < count && System.nanoTime() < deadline) {
            shadowOf(Looper.getMainLooper()).idle()
            Thread.sleep(10)
        }
        repeat(20) {
            shadowOf(Looper.getMainLooper()).idle()
            Thread.sleep(10)
        }
        assertEquals(count, opens(event))
    }

    private fun link(url: String) = Intent(Intent.ACTION_VIEW, Uri.parse(url)).addCategory(Intent.CATEGORY_BROWSABLE)

    /** What opening the notification of the push with data `data` starts, as the app posts it. */
    private fun notification(data: Map<String, String>): Intent = notificationTap(data)

    /** The activities of this package a link to `url` aimed at it opens, as a browser sends one. */
    private fun takers(url: String): List<String> =
        app.packageManager.queryIntentActivities(link(url).setPackage(app.packageName), 0).map { it.activityInfo.name }

    /** The link `url` coming in: what the trampoline started, once it has gone. */
    private fun send(url: String): Intent {
        val trampoline = Robolectric.buildActivity(ParcelLinkActivity::class.java, link(url)).create()
        assertTrue("It finishes as it starts", trampoline.get().isFinishing)
        val started = checkNotNull(shadowOf(trampoline.get()).nextStartedActivity)
        assertEquals(ComponentName(app, MainActivity::class.java), started.component)
        assertEquals("The launcher's intent", Intent.ACTION_MAIN, started.action)
        assertNull("No link in the window's intent", started.data)
        assertTrue("The window in the app's own task", started.flags and Intent.FLAG_ACTIVITY_NEW_TASK != 0)
        return started
    }

    /** The stores are made on the IO dispatcher, then started on the main thread. */
    private fun awaitStores(): AppContainer {
        val deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(30)
        while (app.container.value == null && System.nanoTime() < deadline) {
            shadowOf(Looper.getMainLooper()).idle()
            Thread.sleep(10)
        }
        return checkNotNull(app.container.value)
    }

    /** The session read, on the IO threads, and the launch screen gone. */
    private fun awaitSession(stores: AppContainer) {
        val deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(30)
        while (stores.session.state == AuthenticationState.Loading && System.nanoTime() < deadline) {
            shadowOf(Looper.getMainLooper()).idle()
            Thread.sleep(10)
        }
        assertNotEquals(AuthenticationState.Loading, stores.session.state)
    }

    /** The window's screen as it stays: once the stores are made, after the carriers, decoded on the IO dispatcher. */
    private fun settle() {
        val deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(30)
        while (app.container.value.let { it != null && it.catalog.value?.let { catalog -> CarrierIdentities.loaded(catalog) } == null } &&
            System.nanoTime() < deadline
        ) {
            compose.waitForIdle()
            Thread.sleep(10)
        }
        compose.mainClock.advanceTimeBy(1_000)
        compose.waitForIdle()
    }

    private fun exists(tag: String): Boolean = compose.onAllNodesWithTag(tag, useUnmergedTree = true).fetchSemanticsNodes().isNotEmpty()

    /** The clock the app's repeat rule reads ([PeekApplication.now]), moved by a test. */
    private var now = Instant.parse("2026-03-02T09:00:00Z")

    private fun clock() {
        app.now = { now }
    }

    /** `link` sent to the window itself, as another app may. */
    private fun toWindow(url: String) = link(url).setClass(app, MainActivity::class.java)

    @Test
    fun theSitesHostsAndTheAppsSchemeGoToTheTrampolineAndTheAppsOtherAddressesToItsWindow() {
        val trampoline = listOf(ParcelLinkActivity::class.java.name)
        for (host in setOf(site) + configuration.linkHosts) assertEquals(host, trampoline, takers("https://$host/p/$id"))
        assertEquals(trampoline, takers("peekdeliverytracker://p/$id"))
        assertEquals(listOf(MainActivity::class.java.name), takers("peekdeliverytracker://parcel/${DemoCards.parcel("Kind of Blue").id}"))
        assertEquals(listOf(MainActivity::class.java.name), takers("peekdeliverytracker://friend/11000000-0000-4000-8000-000000000001"))
        assertEquals(emptyList<String>(), takers("https://$site/privacy.html"))
        assertEquals(emptyList<String>(), takers("https://elsewhere.example/p/$id"))
        assertEquals(listOf(MainActivity::class.java.name), takers("peekdeliverytracker://add?tracking=TEST0001"))
        assertEquals(listOf(SignInCallbackActivity::class.java.name), takers("peekdeliverytracker://auth-callback?code=synthetic"))
        // Android matches the scheme as written, where the iPhone takes it in any case; a host in any case matches.
        assertEquals(emptyList<String>(), takers("PeekDeliveryTracker://parcel/${DemoCards.parcel("Kind of Blue").id}"))
        assertEquals(emptyList<String>(), takers("PEEKDELIVERYTRACKER://p/$id"))
        assertEquals(trampoline, takers("peekdeliverytracker://P/$id"))
    }

    @Test
    fun theTrampolineShowsNothingInATaskOfItsOwnThatRecentsNeitherShowsNorKeeps() {
        val info = app.packageManager.getActivityInfo(ComponentName(app, ParcelLinkActivity::class.java), 0)
        assertEquals(android.R.style.Theme_NoDisplay, info.theme)
        assertTrue("Left out of Recents", info.flags and ActivityInfo.FLAG_EXCLUDE_FROM_RECENTS != 0)
        assertTrue("Gone once left", info.flags and ActivityInfo.FLAG_NO_HISTORY != 0)
        assertTrue("No affinity for the app's task: ${info.taskAffinity}", info.taskAffinity.isNullOrEmpty())
        assertNotEquals(info.taskAffinity, app.packageManager.getActivityInfo(ComponentName(app, MainActivity::class.java), 0).taskAffinity)
    }

    @Test
    fun aLinkThatStartsTheAppWaitsForItsStoresInMemoryAndTheWindowOpensItsSheetWithoutIt() {
        val started = send("https://$site/p/$id#k=${LinkFixtures.KEY}")
        assertFalse(started.toUri(0).contains(LinkFixtures.KEY))
        assertNull("Nothing made yet: the link waits in the process", app.container.value)

        val window = Robolectric.buildActivity(MainActivity::class.java, started).setup()
        val route = awaitStores().links.route
        assertEquals(id, route?.id)
        assertEquals("Its key, in memory", LinkFixtures.KEY, route?.key)
        settle()
        assertTrue(exists(LINK_CARD))
        assertNull(window.get().intent.data)
    }

    @Test
    fun aLinkWhileTheAppRunsBringsItsWindowForwardAndOpensInItsSheetThere() {
        val window = Robolectric.buildActivity(MainActivity::class.java, Intent.makeMainActivity(ComponentName(app, MainActivity::class.java))).setup()
        val links = awaitStores().links
        settle()
        assertFalse(exists(LINK_SHEET))

        window.newIntent(send("peekdeliverytracker://p/$id"))
        settle()
        assertEquals(id, links.route?.id)
        assertTrue(exists(LINK_CARD))

        window.newIntent(send("https://$site/p/$gift"))
        settle()
        assertEquals(gift, links.route?.id)
        assertTrue(exists(LINK_GIFT_CARD))
        assertFalse(exists(LINK_CARD))
    }

    @Test
    fun aFriendsInvitationOnTheSitesHostsAndTheAppsSchemeGoesToTheTrampolineToo() {
        val trampoline = listOf(ParcelLinkActivity::class.java.name)
        for (host in setOf(site) + configuration.linkHosts) {
            assertEquals(host, trampoline, takers("https://$host/i/$INVITATION"))
            assertEquals(host, trampoline, takers("https://$host/invite#$INVITATION"))
            assertEquals(host, trampoline, takers("https://$host/invite/#$INVITATION"))
        }
        assertEquals(trampoline, takers("peekdeliverytracker://invite#$INVITATION"))
        assertEquals(emptyList<String>(), takers("https://elsewhere.example/invite#$INVITATION"))
    }

    @Test
    fun anInvitationThatStartsTheAppWaitsForItsStoresAndStandsOverTheWindow() {
        val started = send("https://$site/invite#$INVITATION")
        assertFalse(started.toUri(0).contains(INVITATION))
        assertNull("Nothing made yet: the invitation waits in the process", app.container.value)

        Robolectric.buildActivity(MainActivity::class.java, started).setup()
        val stores = awaitStores()
        assertTrue(stores.invitation.isPresenting)
        assertEquals(INVITATION, stores.invitation.code)
        // Over everything but the launch screen, which stays while the session is read on the IO threads.
        awaitSession(stores)
        settle()
        assertTrue(exists(INVITATION_WELCOME))
    }

    @Test
    fun anInvitationWhileTheAppRunsStandsOverTheWindowBroughtForward() {
        val window = Robolectric.buildActivity(MainActivity::class.java, Intent.makeMainActivity(ComponentName(app, MainActivity::class.java))).setup()
        val invitation = awaitStores().invitation
        settle()
        assertFalse(exists(INVITATION_WELCOME))

        window.newIntent(send("peekdeliverytracker://invite#$INVITATION"))
        settle()
        assertTrue(invitation.isPresenting)
        assertEquals(INVITATION, invitation.code)
        assertTrue(exists(INVITATION_WELCOME))

        window.newIntent(send("https://$site/i/$OTHER_INVITATION"))
        settle()
        assertEquals(OTHER_INVITATION, invitation.code)
        assertTrue(exists(INVITATION_WELCOME))
    }

    @Test
    fun eachLinkThatComesByTheTrampolineOrToTheRunningWindowIsCountedOnce() {
        counting()
        // Cold: counted once the stores are made and the first screen counted.
        val window = Robolectric.buildActivity(MainActivity::class.java, send("https://$site/invite#$INVITATION")).setup()
        awaitStores()
        assertOpens(1)

        window.newIntent(send("https://$site/p/$id"))
        assertOpens(2)
        // Sent to the window itself: a friend to reveal.
        window.newIntent(link("peekdeliverytracker://friend/$FRIEND").setClass(app, MainActivity::class.java))
        assertOpens(3)
        window.recreate()
        assertOpens(3)
    }

    @Test
    fun aLinkThatStartsTheWindowItselfIsCountedOnceAndNotAgainAsItTurns() {
        counting()
        val window = Robolectric.buildActivity(MainActivity::class.java, link("peekdeliverytracker://friend/$FRIEND").setClass(app, MainActivity::class.java)).setup()
        awaitStores()
        assertOpens(1)
        window.recreate()
        assertOpens(1)
        // The launcher's own start is no link.
        window.newIntent(Intent.makeMainActivity(ComponentName(app, MainActivity::class.java)))
        assertOpens(1)
    }

    /**
     * A notification opened is counted once, by what it was about (`notification-open`, its kind as the spot), and as no
     * link, where the tap arrives, as the iPhone's `AppDelegate` counts it: one that starts the app once the stores are
     * made, and not again as the window turns; one that comes to the window; a link's once, as its sheet opens.
     */
    @Test
    fun aNotificationOpenedIsCountedOnceByItsKind() {
        counting()
        val friend = mapOf(
            "title" to "Peek", "body" to "A friend accepted your invitation", "kind" to "friend_accepted", "friend_id" to FRIEND, "push_kind" to "friend",
        )
        val window = Robolectric.buildActivity(MainActivity::class.java, notification(friend)).setup()
        val stores = awaitStores()
        awaitSession(stores)
        assertEquals(AuthenticationState.Welcome, stores.session.state)
        assertOpens(1, NOTIFICATION_OPEN)
        window.recreate()
        assertOpens(1, NOTIFICATION_OPEN)
        window.newIntent(notification(mapOf("title" to "Books", "body" to "Out for delivery", "parcel_id" to PARCEL, "push_kind" to "delivery")))
        assertOpens(2, NOTIFICATION_OPEN)
        window.newIntent(notification(mapOf("title" to "Books", "body" to "Delivered", "link_id" to id, "push_kind" to "link")))
        assertOpens(3, NOTIFICATION_OPEN)
        assertEquals(listOf("friend", "delivery", "link"), spots())
        assertOpens(0)
    }

    /** A parcel's notification that starts the app is counted too, by its kind, once the stores are made. */
    @Test
    fun aParcelsNotificationThatStartsTheAppIsCounted() {
        counting()
        val push = mapOf("title" to "Books", "body" to "Out for delivery", "parcel_id" to PARCEL, "push_kind" to "email-added")
        Robolectric.buildActivity(MainActivity::class.java, notification(push)).setup()
        awaitSession(awaitStores())
        assertOpens(1, NOTIFICATION_OPEN)
        assertEquals(listOf("email-added"), spots())
    }

    /** The test notification, or one posted before the server named its kind: followed, never counted. */
    @Test
    fun aNotificationWithoutAKindIsNotCounted() {
        counting()
        val window = Robolectric.buildActivity(MainActivity::class.java, notification(mapOf("title" to "Peek", "body" to "Test", "parcel_id" to PARCEL))).setup()
        awaitSession(awaitStores())
        window.newIntent(notification(mapOf("title" to "Books", "body" to "Delivered", "link_id" to id)))
        assertOpens(0, NOTIFICATION_OPEN)
    }

    /**
     * An intent any app can send the window, with a notification's action and data, starting it or coming to it: it
     * opens nothing and counts nothing.
     */
    @Test
    fun aNotificationsIntentFromAnotherAppIsNotFollowed() {
        counting()
        val friend = notification(
            mapOf("title" to "Peek", "body" to "A friend accepted your invitation", "kind" to "friend_accepted", "friend_id" to FRIEND, "push_kind" to "friend"),
        )
        val window = Robolectric.buildActivity(MainActivity::class.java, Intent(friend).setClass(app, MainActivity::class.java)).setup()
        val stores = awaitStores()
        awaitSession(stores)
        window.newIntent(Intent(notification(mapOf("title" to "Books", "body" to "Delivered", "link_id" to id, "push_kind" to "link"))).setClass(app, MainActivity::class.java))
        assertOpens(0, NOTIFICATION_OPEN)
        assertNull(stores.links.route)
        assertOpens(0)
    }

    /**
     * `LinkDeliveries.isRepeat` (A-L01): the same address again within a second isn't followed again, whether it comes
     * by the trampoline or to the window, the app keeping one rule for both; a second on, it is; another address at
     * once is too. Each is counted, as the iPhone's analytics hear every `.onOpenURL`.
     */
    @Test
    fun theSameLinkWithinASecondIsFollowedOnceAndCountedEachTime() {
        counting()
        clock()
        val window = Robolectric.buildActivity(MainActivity::class.java, Intent.makeMainActivity(ComponentName(app, MainActivity::class.java))).setup()
        val links = awaitStores().links
        window.newIntent(send("https://$site/p/$id"))
        assertEquals(id, links.route?.id)
        val first = links.presentationId

        now = now.plusMillis(400)
        window.newIntent(send("https://$site/p/$id"))
        assertEquals("Not opened again", first, links.presentationId)
        now = now.plusMillis(400)
        window.newIntent(toWindow("https://$site/p/$id"))
        assertEquals("Nor sent to the window", first, links.presentationId)

        now = now.plusSeconds(1)
        window.newIntent(send("https://$site/p/$id"))
        assertNotEquals("A second on, opened again", first, links.presentationId)
        val again = links.presentationId
        window.newIntent(send("https://$site/p/$gift"))
        assertEquals(gift, links.route?.id)
        assertNotEquals(again, links.presentationId)
        window.newIntent(send("https://$site/p/$id"))
        assertEquals("Another address in between", id, links.route?.id)
        assertOpens(6)
    }

    /**
     * Add's link is the list's own (ParcelListView's `handleURL`, which RootView's repeat rule doesn't guard): twice
     * within a second, it opens Add twice.
     */
    @Test
    fun theWindowsAddLinkWithinASecondOpensAddAgain() {
        clock()
        val window = Robolectric.buildActivity(MainActivity::class.java, toWindow("peekdeliverytracker://add?tracking=TEST0001")).setup()
        val stores = awaitStores()
        awaitSession(stores)
        settle()
        assertTrue(exists(ADD_PARCEL))
        compose.runOnIdle { window.get().onBackPressedDispatcher.onBackPressed() }
        settle()
        assertFalse(exists(ADD_PARCEL))

        now = now.plusMillis(999)
        window.newIntent(toWindow("peekdeliverytracker://add?tracking=TEST0001"))
        settle()
        assertTrue("Opened again", exists(ADD_PARCEL))
    }

    /**
     * `open(_:)` checks every address it hears (`deliveries.isRepeat(url)` first), and drops the same one again within
     * a second where it would take it: a friend (a parcel's link and an invitation alike, above). ParcelListView's
     * `handleURL` follows `parcel/<uuid>` and `add` all the same, so those open again; and each is the address last
     * seen, so the friend after one is followed again. On the app's one rule, as the window keeps it.
     */
    @Test
    fun theListsOwnRoutesOpenAgainWithinASecondWhereOpensRoutesDoNot() {
        clock()
        val inbox = DeliveriesInbox(repeated = app::isRepeat)
        val friend = UUID.fromString(FRIEND)
        val parcel = UUID.fromString(PARCEL)
        inbox.follow(link("peekdeliverytracker://friend/$FRIEND"))
        assertEquals(friend, inbox.friend.value)
        inbox.consumeFriend(friend)
        now = now.plusMillis(200)
        inbox.follow(link("peekdeliverytracker://friend/$FRIEND"))
        assertNull("The friend not revealed again", inbox.friend.value)

        now = now.plusMillis(200)
        inbox.follow(link("peekdeliverytracker://parcel/$PARCEL"))
        assertEquals(parcel, inbox.parcel.value)
        inbox.consume(parcel)
        now = now.plusMillis(200)
        inbox.follow(link("peekdeliverytracker://parcel/$PARCEL"))
        assertEquals("The parcel shown again", parcel, inbox.parcel.value)
        inbox.consume(parcel)

        now = now.plusMillis(100)
        inbox.follow(link("peekdeliverytracker://add?tracking=TEST0001"))
        val add = checkNotNull(inbox.add.value)
        inbox.consume(add)
        now = now.plusMillis(100)
        inbox.follow(link("peekdeliverytracker://add?tracking=TEST0001"))
        val again = checkNotNull(inbox.add.value) { "Add opened again" }
        assertNotSame(add, again)
        assertEquals("TEST0001", again.trackingInput)

        now = now.plusMillis(100)
        inbox.follow(link("peekdeliverytracker://friend/$FRIEND"))
        assertEquals("Another address seen since", friend, inbox.friend.value)
    }

    /** Add's link starts the window, which opens Add with its text over the first open of a guest following nothing. */
    @Test
    fun anAddLinkOpensTheWindowWithAddAndItsText() {
        val window = Robolectric.buildActivity(MainActivity::class.java, toWindow("peekdeliverytracker://add?tracking=TEST%200001")).setup()
        val stores = awaitStores()
        awaitSession(stores)
        assertEquals(AuthenticationState.Welcome, stores.session.state)
        settle()
        val field = compose.onNodeWithTag(ADD_TRACKING).fetchSemanticsNode().config.getOrNull(SemanticsProperties.EditableText)?.text
        assertEquals("TEST 0001", field)
        assertNull(window.get().intent.data)
    }

    /** Counted once as it comes, as the iPhone's analytics hear it, and not again as the window turns. */
    @Test
    fun anAddLinkIsCountedOnce() {
        counting()
        val window = Robolectric.buildActivity(MainActivity::class.java, toWindow("peekdeliverytracker://add?tracking=TEST0001")).setup()
        awaitSession(awaitStores())
        settle()
        assertTrue(exists(ADD_PARCEL))
        assertOpens(1)
        window.recreate()
        assertOpens(1)
    }

    /**
     * A link to a number, `/track#<number>` or `/track/#<number>` on the site's hosts, is an App Link to the window
     * itself, as Add's link is; another path or host, or plain HTTP, isn't the app's. The fragment is no part of the
     * match: `/track` without one comes to the window too, which opens Add empty, and so does `/track` with a query
     * and no `#`, which the window doesn't read as a link to a number.
     */
    @Test
    fun aLinkToANumberOnTheSitesHostsGoesToTheWindowItself() {
        val window = listOf(MainActivity::class.java.name)
        for (host in setOf(site) + configuration.linkHosts) {
            assertEquals(host, window, takers("https://$host/track#TEST0001"))
            assertEquals(host, window, takers("https://$host/track/#TEST0001"))
            assertEquals(host, window, takers("https://$host/track"))
            assertEquals(host, window, takers("https://$host/track?tracking=TEST0001"))
            assertEquals(host, emptyList<String>(), takers("https://$host/track/TEST0001"))
            assertEquals(host, emptyList<String>(), takers("https://$host/tracking#TEST0001"))
            assertEquals(host, emptyList<String>(), takers("https://$host/Track#TEST0001"))
            assertEquals(host, emptyList<String>(), takers("http://$host/track#TEST0001"))
        }
        assertEquals(emptyList<String>(), takers("https://elsewhere.example/track#TEST0001"))
    }

    /** It starts the window, which opens Add with the number over the first open of a guest following nothing. */
    @Test
    fun aLinkToANumberOpensTheWindowWithAddAndItsNumber() {
        val window = Robolectric.buildActivity(MainActivity::class.java, toWindow("https://$site/track#TEST%200001")).setup()
        val stores = awaitStores()
        awaitSession(stores)
        assertEquals(AuthenticationState.Welcome, stores.session.state)
        settle()
        val field = compose.onNodeWithTag(ADD_TRACKING).fetchSemanticsNode().config.getOrNull(SemanticsProperties.EditableText)?.text
        assertEquals("TEST 0001", field)
        assertNull(window.get().intent.data)
    }

    /** With the app running, the window already open takes it (singleTop) and opens Add with the number. */
    @Test
    fun aLinkToANumberWhileTheAppRunsOpensAddInTheWindowAlreadyOpen() {
        val window = Robolectric.buildActivity(MainActivity::class.java, Intent.makeMainActivity(ComponentName(app, MainActivity::class.java))).setup()
        awaitSession(awaitStores())
        settle()
        assertFalse(exists(ADD_PARCEL))

        window.newIntent(toWindow("https://$site/track/#TEST0001"))
        settle()
        val field = compose.onNodeWithTag(ADD_TRACKING).fetchSemanticsNode().config.getOrNull(SemanticsProperties.EditableText)?.text
        assertEquals("TEST0001", field)
    }

    /**
     * Counted as a link opened (`deep-link-open`) and shown in Add (`track-link-shown`, spot `add`), once each, and not
     * again as the window turns; Add's own link is not counted shown.
     */
    @Test
    fun aLinkToANumberIsCountedOpenedAndShownInAddOnce() {
        counting()
        val window = Robolectric.buildActivity(MainActivity::class.java, toWindow("https://$site/track#TEST0001")).setup()
        awaitSession(awaitStores())
        settle()
        assertTrue(exists(ADD_PARCEL))
        assertOpens(1)
        assertOpens(1, TRACK_LINK_SHOWN)
        assertEquals(listOf("add"), spots(TRACK_LINK_SHOWN))
        window.recreate()
        assertOpens(1)
        assertOpens(1, TRACK_LINK_SHOWN)

        window.newIntent(toWindow("peekdeliverytracker://add?tracking=TEST0002"))
        assertOpens(2)
        assertOpens(1, TRACK_LINK_SHOWN)
    }

    /**
     * A web link, which can reach the app twice: the same one again within a second isn't followed again, on the app's
     * one rule, as a parcel's link isn't; a second on, it opens Add again.
     */
    @Test
    fun theSameLinkToANumberWithinASecondIsFollowedOnce() {
        clock()
        val window = Robolectric.buildActivity(MainActivity::class.java, Intent.makeMainActivity(ComponentName(app, MainActivity::class.java))).setup()
        awaitSession(awaitStores())
        settle()
        window.newIntent(toWindow("https://$site/track#TEST0001"))
        settle()
        assertTrue(exists(ADD_PARCEL))
        compose.runOnIdle { window.get().onBackPressedDispatcher.onBackPressed() }
        settle()
        assertFalse(exists(ADD_PARCEL))

        now = now.plusMillis(999)
        window.newIntent(toWindow("https://$site/track#TEST0001"))
        settle()
        assertFalse("Not opened again", exists(ADD_PARCEL))

        now = now.plusSeconds(1)
        window.newIntent(toWindow("https://$site/track#TEST0001"))
        settle()
        assertTrue("A second on, opened again", exists(ADD_PARCEL))
    }

    /**
     * Sign-in's way back is no link: never counted, never followed, whether a sign-in waits for it or not. With none
     * waiting, it brings the sign-in's own window alone forward, which ends nothing and goes.
     */
    @Test
    fun theSignInCallbackIsNeitherCountedNorFollowed() {
        counting()
        Robolectric.buildActivity(MainActivity::class.java, Intent.makeMainActivity(ComponentName(app, MainActivity::class.java))).setup()
        val stores = awaitStores()
        awaitSession(stores)
        val callback = Robolectric.buildActivity(SignInCallbackActivity::class.java, link("peekdeliverytracker://auth-callback?code=synthetic")).create()
        assertTrue(callback.get().isFinishing)
        val started = checkNotNull(shadowOf(callback.get()).nextStartedActivity)
        assertEquals(ComponentName(app, SignInTabActivity::class.java), started.component)
        assertTrue("Gone at once", Robolectric.buildActivity(SignInTabActivity::class.java, started).create().get().isFinishing)
        assertNull(stores.links.route)
        assertFalse(stores.invitation.isPresenting)
        assertOpens(0)
    }

    /**
     * Two of the app's windows on screen (a link started a second in another task, split screen): web sign-in opens
     * over the one a tap last reached, the top resumed one (`onTopResumedActivityChanged`).
     */
    @Test
    fun webSignInOpensOverTheWindowThatCameToTheTopLast() {
        val first = Robolectric.buildActivity(MainActivity::class.java, Intent.makeMainActivity(ComponentName(app, MainActivity::class.java))).setup()
        awaitStores()
        val second = Robolectric.buildActivity(MainActivity::class.java, Intent.makeMainActivity(ComponentName(app, MainActivity::class.java))).setup()
        settle()
        first.topActivityResumed(true)
        assertSame(first.get(), app.signInTab.front)
        second.topActivityResumed(true)
        assertSame(second.get(), app.signInTab.front)
        first.topActivityResumed(false)
        assertSame("Losing the top changes nothing", second.get(), app.signInTab.front)
    }

    private companion object {
        /** A made-up friend's id. */
        const val FRIEND = "11000000-0000-4000-8000-000000000001"

        /** A made-up parcel's id. */
        const val PARCEL = "12000000-0000-4000-8000-000000000002"

        const val DEEP_LINK_OPEN = "deep-link-open"
        const val NOTIFICATION_OPEN = "notification-open"
        const val TRACK_LINK_SHOWN = "track-link-shown"

        /** Made-up invitation codes, in the 16-character form the service gives. */
        const val INVITATION = "Qa3vT8nL5wZ1pR7k"
        const val OTHER_INVITATION = "Zx4cV9bN2mL6kJ8h"
    }
}
