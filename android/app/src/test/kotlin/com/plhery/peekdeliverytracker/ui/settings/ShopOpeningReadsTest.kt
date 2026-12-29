package com.plhery.peekdeliverytracker.ui.settings

import android.Manifest
import android.app.Application
import android.app.Notification
import android.app.NotificationManager
import android.os.Looper
import androidx.activity.ComponentActivity
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.test.SemanticsNodeInteraction
import androidx.compose.ui.test.hasTestTag
import androidx.compose.ui.test.junit4.v2.createAndroidComposeRule
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import androidx.lifecycle.Lifecycle
import androidx.test.core.app.ApplicationProvider
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.PeekApplication
import com.plhery.peekdeliverytracker.core.AppClock
import com.plhery.peekdeliverytracker.core.AppLanguage
import com.plhery.peekdeliverytracker.core.AuthUser
import com.plhery.peekdeliverytracker.core.AuthenticationState
import com.plhery.peekdeliverytracker.core.Localizer
import com.plhery.peekdeliverytracker.core.NativeVerificationFailed
import com.plhery.peekdeliverytracker.core.OrdersOwner
import com.plhery.peekdeliverytracker.core.ShopConnection
import com.plhery.peekdeliverytracker.core.ShopConnections
import com.plhery.peekdeliverytracker.core.ShopAddPace
import com.plhery.peekdeliverytracker.core.ShopImports
import com.plhery.peekdeliverytracker.core.ShopPick
import com.plhery.peekdeliverytracker.core.ShopPickOrder
import com.plhery.peekdeliverytracker.core.TurnstilePresenter
import com.plhery.peekdeliverytracker.core.api.CarrierData
import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.ParcelOrder
import com.plhery.peekdeliverytracker.core.api.ParcelShop
import com.plhery.peekdeliverytracker.core.api.ShopReadFailure
import com.plhery.peekdeliverytracker.core.api.ShopReadFailureReason
import com.plhery.peekdeliverytracker.core.api.ShopReadResultRequestOutcome
import com.plhery.peekdeliverytracker.core.api.SyncStatus
import com.plhery.peekdeliverytracker.core.isDelivered
import com.plhery.peekdeliverytracker.core.openSites
import com.plhery.peekdeliverytracker.core.shopProfile
import com.plhery.peekdeliverytracker.platform.AppNotifications
import com.plhery.peekdeliverytracker.platform.ShopBackgroundReads
import com.plhery.peekdeliverytracker.platform.notificationTap
import com.plhery.peekdeliverytracker.ui.PHONE
import com.plhery.peekdeliverytracker.ui.RootHost
import com.plhery.peekdeliverytracker.ui.deliveries.DeliveriesInbox
import com.plhery.peekdeliverytracker.ui.deliveries.DemoCards
import com.plhery.peekdeliverytracker.ui.deliveries.FakeDeliveries
import com.plhery.peekdeliverytracker.ui.deliveries.GUEST_SHOP_OWNER
import com.plhery.peekdeliverytracker.ui.deliveries.LIST_SHOP_ADDED_CLOSE
import com.plhery.peekdeliverytracker.ui.deliveries.LIST_SHOP_FOUND
import com.plhery.peekdeliverytracker.ui.deliveries.MemoryDefaults
import com.plhery.peekdeliverytracker.ui.deliveries.waitsForMaps
import com.plhery.peekdeliverytracker.ui.settings.FakeShop.AMAZON_NUMBER
import com.plhery.peekdeliverytracker.ui.settings.FakeShop.CARRIER_NUMBER
import com.plhery.peekdeliverytracker.ui.settings.FakeShop.KETTLE
import com.plhery.peekdeliverytracker.ui.settings.FakeShop.LAMP
import com.plhery.peekdeliverytracker.ui.settings.FakeShop.LAMP_NUMBER
import com.plhery.peekdeliverytracker.ui.settings.FakeShop.NOTEBOOK
import com.plhery.peekdeliverytracker.ui.settings.FakeShop.ORDERS
import com.plhery.peekdeliverytracker.ui.settings.FakeShop.key
import com.plhery.peekdeliverytracker.ui.settings.FakeShop.track
import com.plhery.peekdeliverytracker.ui.settings.ShopImportFixtures.amazon
import com.plhery.peekdeliverytracker.ui.settings.ShopImportFixtures.offer
import java.io.IOException
import java.time.Duration
import java.time.Instant
import java.util.UUID
import kotlin.coroutines.cancellation.CancellationException
import kotlinx.coroutines.launch
import org.json.JSONArray
import org.json.JSONObject
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.junit.Assert.assertNull
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * Import from shops' read on opening, against a local fake shop ([FakeShop]): as Peek comes to the front, a site
 * connected on this device and not read for 30 minutes is read out of sight under the parcel list, and the server hears
 * how it went. It adds by itself the packages on their way and the orders not shipped yet that the reader wasn't shown,
 * which one line at the top of the list tells of, counted as it shows; Review opens the read's list, counted, and the
 * line goes. Where it couldn't add them, the line tells of the packages waiting. The lines shown are kept, so a later
 * read doesn't add them. A site read lately isn't read. While the app is closed, a read tells of what it added in a
 * notification, which opens the site's list; what a guest's read couldn't add then, for want of the app in front to show
 * the browser check, is added once it is.
 */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = PHONE)
class ShopOpeningReadsTest {
    @get:Rule
    val compose = createAndroidComposeRule<ComponentActivity>()

    private lateinit var source: FakeDeliveries
    private val defaults = MemoryDefaults()
    private val localizer = Localizer(AppLanguage.En, variant = "android")
    private val account = UUID(0, 7)
    private val reader = AuthenticationState.SignedIn(AuthUser(account, email = "reader@example.com"))

    /** The kettle's two packages, the notebook not shipped yet and the lamp delivered: the gift card has nothing to send. */
    private val lines = setOf(key(KETTLE, "S1"), key(KETTLE, "S2"), "$NOTEBOOK/", key(LAMP, "S4"))

    /** The lines a read adds by itself: all but the delivered lamp. */
    private val added = lines - key(LAMP, "S4")

    /** The names the read adds the kettle and the tea with, on their way: the notification's words. */
    private val names = "Synthetic kettle · Loose-leaf tea"

    /**
     * amazon.fr connected [ago] ago and not read since, its pages the fake shop's; then Peek opened on the parcel list,
     * the notifications opened going to [inbox].
     */
    private fun open(
        ago: Duration = Duration.ofHours(1),
        guest: Boolean = false,
        inbox: DeliveriesInbox? = null,
        prepare: FakeDeliveries.() -> Unit = {},
    ) {
        val state = if (guest) AuthenticationState.Welcome else reader
        ShopConnections(defaults) { AppClock.now().minus(ago) }.connected(if (guest) GUEST_SHOP_OWNER else account, "amazon", "amazon.fr", background = false)
        source = FakeDeliveries(DemoCards.parcels(), state, shopImportDefaults = defaults).apply {
            isGuest = guest
            shopImportFake.offer = offer()
            shopImportFake.served = mapOf("amazon" to FakeShop.SERVED)
            val pages = FakeShop.pages()
            shopPages.shop = { pages[it] }
            prepare()
        }
        show(inbox)
    }

    /** Peek opened on [source]'s parcel list. */
    private fun show(inbox: DeliveriesInbox? = null) {
        compose.waitsForMaps()
        val state = source.session.value
        compose.setContent { RootHost(state = state, dark = false, source = source, inbox = inbox) }
        // Each page loads and is read on the main thread's next turns.
        repeat(10) { settle() }
    }

    private fun shows(text: String) = compose.onAllNodes(androidx.compose.ui.test.hasText(text)).fetchSemanticsNodes().isNotEmpty()

    private fun settle() {
        compose.mainClock.advanceTimeBy(1_000)
        compose.waitForIdle()
    }

    private fun node(tag: String): SemanticsNodeInteraction = compose.onNodeWithTag(tag)

    private fun exists(tag: String) = compose.onAllNodes(hasTestTag(tag)).fetchSemanticsNodes().isNotEmpty()

    private fun words(tag: String) = node(tag).fetchSemanticsNode().config.getOrNull(SemanticsProperties.Text)?.joinToString()

    private fun tap(tag: String) {
        node(tag).performScrollTo().performClick()
        settle()
    }

    /** A tap on the read's foot, which doesn't scroll. */
    private fun press(tag: String) {
        node(tag).performClick()
        settle()
    }

    private fun counted(name: String) = source.actions.indices.filter { source.actions[it] == name }.map { source.reasons[it] }

    @After
    fun restoreClock() {
        AppClock.source = Instant::now
    }

    /**
     * amazon.fr connected [ago] ago and not read since, read in the background where [allowed], its pages the fake
     * shop's, with the app closed: nothing is composed. The parcels read where [listed]. For the reader's account, or this
     * phone's [guest].
     */
    private fun closed(ago: Duration, allowed: Boolean = true, listed: Boolean = true, guest: Boolean = false, prepare: FakeDeliveries.() -> Unit = {}) {
        ShopConnections(defaults) { AppClock.now().minus(ago) }.connected(if (guest) GUEST_SHOP_OWNER else account, "amazon", "amazon.fr", background = allowed)
        started(listed, guest, prepare)
    }

    /** Peek's process as it starts, the app closed: what the last one kept on this device is there, its parcels are [DemoCards]'. */
    private fun started(listed: Boolean = true, guest: Boolean = false, prepare: FakeDeliveries.() -> Unit = {}) {
        source = FakeDeliveries(DemoCards.parcels(), if (guest) AuthenticationState.Welcome else reader, shopImportDefaults = defaults).apply {
            isGuest = guest
            shopImportFake.offer = offer()
            shopImportFake.served = mapOf("amazon" to FakeShop.SERVED)
            val pages = FakeShop.pages()
            shopPages.shop = { pages[it] }
            if (listed) listReadAt.value = AppClock.now()
            prepare()
        }
    }

    private val app get() = ApplicationProvider.getApplicationContext<PeekApplication>()

    /** The notification posted for [site]'s reads while the app was closed, if any. */
    private fun notification(site: String = "amazon.fr"): Notification? =
        shadowOf(app.getSystemService(NotificationManager::class.java)).getNotification("shop-$site", AppNotifications.ID)

    /**
     * The reads while the app is closed, run to their end, each notification posted as the app posts it: what each told
     * of, by site and lines.
     */
    private fun readInBackground(news: UUID? = null): List<Pair<String, Set<String>>> {
        val told = mutableListOf<Pair<String, Set<String>>>()
        var done = false
        shadowOf(app as Application).grantPermissions(Manifest.permission.POST_NOTIFICATIONS)
        source.scope.launch {
            source.shopFinds.readInBackground(source, if (source.isGuest) GUEST_SHOP_OWNER else account, compose.activity, news) { read, lines ->
                told += read.site.site to lines.map { it.first.key }.toSet()
                ShopBackgroundReads.tell(app, source, localizer, read, lines)
            }
            done = true
        }
        repeat(60) { if (!done) shadowOf(Looper.getMainLooper()).idleFor(Duration.ofSeconds(1)) }
        assertTrue(done)
        return told
    }

    /**
     * A site allowed to is read while the app is closed, in a page of its own torn down after, as on opening; the read
     * is counted by how it ended, adds by itself what is on its way and keeps what isn't shipped, and one notification
     * tells of them once, by name, counted: a later read neither adds them nor tells of them again. The delivered lamp
     * is told of by nothing.
     */
    @Test
    fun aSiteAllowedToIsReadWhileTheAppIsClosedAndWhatItAddedIsToldOnce() {
        closed(ago = Duration.ofHours(25))
        assertEquals(listOf("amazon.fr" to added), readInBackground())
        val page = source.shopPages.made.single()
        assertEquals(shopProfile(account, "amazon.fr"), page.profile)
        assertEquals(listOf(ORDERS, track(KETTLE, "S1"), track(KETTLE, "S2"), track(LAMP, "S4")), page.loads)
        assertEquals(1, page.torn)
        assertEquals(1, source.reloads)
        assertEquals(listOf("amazon.fr" to ShopReadResultRequestOutcome.Read), source.shopImportFake.results)
        assertEquals(listOf<String?>("read"), counted("shop-import-bg-read"))
        assertEquals(listOf(CARRIER_NUMBER, AMAZON_NUMBER), source.additions.map { it.trackingNumber })
        assertTrue("keep Paperback notebook from Amazon 2026-12-09 ordered" in source.parcelOrdersClient.requests)
        assertEquals(List<String?>(3) { "amazon.fr" }, counted("shop-import-auto-add"))
        assertEquals(added, ShopImports(defaults).told(account, "amazon.fr"))
        // The notification: how many on their way, and their names, the notebook not shipped yet left out; counted as it
        // is posted.
        val posted = requireNotNull(notification()) { "Nothing posted" }
        assertEquals("2 new parcels from Amazon", posted.extras.getString(Notification.EXTRA_TITLE))
        assertEquals(names, posted.extras.getCharSequence(Notification.EXTRA_TEXT)?.toString())
        assertEquals(listOf<String?>("amazon.fr"), counted("shop-import-bg-added-shown"))
        assertTrue(counted("shop-import-bg-found-shown").isEmpty())
        // What it added waits in the list's line too, for the app's next opening.
        assertEquals(3, source.shopFinds.added)
        assertEquals(0, source.shopFinds.fresh)

        // A day on, the site is read again and adds and tells nothing new.
        val later = AppClock.now().plus(Duration.ofHours(25))
        AppClock.source = { later }
        assertTrue(readInBackground().isEmpty())
        assertEquals(2, source.shopImportFake.results.size)
        assertEquals(listOf<String?>("read", "read"), counted("shop-import-bg-read"))
        assertEquals(3, counted("shop-import-auto-add").size)
        assertEquals(listOf<String?>("amazon.fr"), counted("shop-import-bg-added-shown"))
    }

    /**
     * Someone else signs in on this device, or no one, while a site is read: the read gives up. Nothing it found is added,
     * kept or told of, to them or on this device, and the server doesn't hear how it ended.
     */
    @Test
    fun aReadGivesUpOnceItsAccountSignsOut() {
        val other = AuthenticationState.SignedIn(AuthUser(UUID(0, 8), email = "other@example.com"))
        for (next in listOf(other, AuthenticationState.Welcome)) {
            closed(ago = Duration.ofHours(25)) {
                val pages = FakeShop.pages()
                shopPages.shop = { url ->
                    if (url == track(KETTLE, "S1")) {
                        session.value = next
                        isGuest = next == AuthenticationState.Welcome
                    }
                    pages[url]
                }
            }
            assertTrue(readInBackground().isEmpty())
            assertEquals(1, source.shopPages.made.single().torn)
            assertTrue(source.additions.isEmpty())
            assertTrue(source.parcelOrdersClient.requests.none { it.startsWith("keep") })
            assertTrue(source.parcelOrders.orders(OrdersOwner.Device).isEmpty())
            assertTrue(source.shopImportFake.readings.isEmpty())
            assertTrue(source.shopImportFake.results.isEmpty())
            assertTrue(source.shopFinds.found.isEmpty())
            assertNull(notification())
        }
    }

    /** Where they sign in between two of the parcels a read adds, the second isn't added: the first is their own account's. */
    @Test
    fun aReadAddsNoMoreOnceItsAccountSignsOut() {
        closed(ago = Duration.ofHours(25)) {
            addedStatus = {
                session.value = AuthenticationState.SignedIn(AuthUser(UUID(0, 8), email = "other@example.com"))
                SyncStatus.Pending
            }
        }
        assertTrue(readInBackground().isEmpty())
        assertEquals(listOf(CARRIER_NUMBER), source.additions.map { it.trackingNumber })
        assertTrue(source.parcelOrdersClient.requests.none { it.startsWith("keep") })
        assertTrue(source.shopFinds.found.isEmpty())
        assertEquals(1, source.shopImports.of(account, "amazon.fr").size)
        assertNull(notification())
    }

    /** A parcel the reader deleted isn't added back while the app is closed, nor told of. */
    @Test
    fun aParcelDeletedIsntAddedBackWhileTheAppIsClosed() {
        closed(ago = Duration.ofHours(25))
        readInBackground()
        assertEquals(2, source.additions.size)
        source.parcels.value = source.parcels.value.filterNot { it.trackingNumber == CARRIER_NUMBER }
        val later = AppClock.now().plus(Duration.ofHours(25))
        AppClock.source = { later }
        assertTrue(readInBackground().isEmpty())
        assertEquals(2, source.shopImportFake.results.size)
        assertEquals(2, source.additions.size)
        assertEquals(3, counted("shop-import-auto-add").size)
        assertEquals(0, source.shopFinds.added)
        assertEquals(0, source.shopFinds.fresh)
    }

    /** Lines a read couldn't add make no notification: they wait in the list's line, and the next read tries them again. */
    @Test
    fun linesThatCouldntBeAddedMakeNoNotification() {
        closed(ago = Duration.ofHours(25)) {
            failure = IOException("Offline")
            parcelOrdersClient.keepFailure = IOException("Offline")
        }
        assertTrue(readInBackground().isEmpty())
        assertNull(notification())
        assertTrue(ShopImports(defaults).told(account, "amazon.fr").isEmpty())
        assertEquals(0, source.shopFinds.added)
        assertEquals(3, source.shopFinds.fresh)
    }

    /**
     * The browser check a guest's lookups take, which shows with the app in front alone ([front]), as [TurnstileSheet]
     * says: it passes there, unless the reader sends it away ([sentAway]).
     */
    private class BrowserCheck(var front: () -> Boolean = { false }) : TurnstilePresenter {
        var refused = 0
        var passed = 0
        var sentAway = 0
        var cancels = false

        override suspend fun token(url: String): String {
            if (!front()) {
                refused++
                throw NativeVerificationFailed(notInFront = true)
            }
            if (cancels) {
                sentAway++
                throw CancellationException("The browser check was cancelled.")
            }
            passed++
            return "synthetic-token"
        }
    }

    /** The reader leaves Peek, and comes back. */
    private fun comeBack() {
        compose.activityRule.scenario.moveToState(Lifecycle.State.CREATED)
        compose.activityRule.scenario.moveToState(Lifecycle.State.RESUMED)
        repeat(10) { settle() }
    }

    /** The activity is resumed, as [TurnstileSheet] asks of a window in front. */
    private fun inFront() = compose.activity.lifecycle.currentState.isAtLeast(Lifecycle.State.RESUMED)

    private fun waits() = ShopImports(defaults).waitsForFront(GUEST_SHOP_OWNER, "amazon.fr")

    /**
     * A guest's read while the app is closed asks for the first package alone, refused for want of a window to show the
     * browser check in: the order not shipped is kept, the packages wait without a word, and no later read asks for them
     * in vain again.
     */
    @Test
    fun aGuestsReadWhileTheAppIsClosedAsksOnceForWhatTakesTheBrowserCheck() {
        val check = BrowserCheck()
        closed(ago = Duration.ofHours(25), guest = true) { verification = check }
        assertEquals(listOf("amazon.fr" to setOf("$NOTEBOOK/")), readInBackground())
        assertEquals(listOf<String?>("read"), counted("shop-import-bg-read"))
        assertEquals(1, check.refused)
        assertTrue(source.additions.isEmpty())
        assertEquals(listOf("Paperback notebook"), source.parcelOrders.orders(OrdersOwner.Device).map { it.label })
        assertTrue(waits())
        assertNull(notification())
        assertEquals(1, source.shopFinds.added)
        assertEquals(0, source.shopFinds.fresh)
        assertNull(source.shopFinds.found.single().read.failure)

        val later = AppClock.now().plus(Duration.ofHours(25))
        AppClock.source = { later }
        assertTrue(readInBackground().isEmpty())
        assertEquals(listOf<String?>("read", "read"), counted("shop-import-bg-read"))
        assertEquals(1, check.refused)
        assertTrue(source.additions.isEmpty())
        assertTrue(waits())
        assertTrue(source.shopFinds.found.isEmpty())
    }

    /** They are added as Peek comes to the front, from what the read kept: the shop isn't read again, and the line counts them. */
    @Test
    fun whatAGuestsReadFoundWhileTheAppWasClosedIsAddedOnOpening() {
        val check = BrowserCheck()
        closed(ago = Duration.ofHours(25), guest = true) { verification = check }
        // Peek was open before in this process.
        source.shopFinds.forAccount(GUEST_SHOP_OWNER)
        readInBackground()
        check.front = ::inFront
        show()
        assertEquals(1, source.shopPages.made.size)
        assertEquals(1, check.refused)
        assertEquals(listOf(CARRIER_NUMBER, AMAZON_NUMBER), source.additions.map { it.trackingNumber })
        assertEquals(List<String?>(3) { "amazon.fr" }, counted("shop-import-auto-add"))
        assertEquals("Peek added 3 parcels from Amazon", words(LIST_SHOP_FOUND))
        assertFalse(waits())

        // Review shows them, as any the reads added.
        tap(LIST_SHOP_FOUND)
        assertTrue(shows("3 Amazon parcels added"))
        press(SHOP_READ_DONE)
        assertFalse(exists(LIST_SHOP_FOUND))
        assertEquals(2, check.passed)
    }

    /** So they are where the process that read the shop has gone since, and where the shop can't be read as Peek opens. */
    @Test
    fun whatAGuestsReadFoundIsAddedOnOpeningByAnotherProcessThoughTheShopCantBeRead() {
        closed(ago = Duration.ofHours(25), guest = true) { verification = BrowserCheck() }
        readInBackground()
        val later = AppClock.now().plus(Duration.ofHours(2))
        AppClock.source = { later }
        started(guest = true) {
            verification = BrowserCheck(::inFront)
            shopPages.shop = { null }
        }
        show()
        assertEquals(listOf(CARRIER_NUMBER, AMAZON_NUMBER), source.additions.map { it.trackingNumber })
        assertEquals("Peek added 2 parcels from Amazon", words(LIST_SHOP_FOUND))
        assertFalse(waits())
        // The shop's page has 30 seconds to load. The line stands, and Review opens the list it tells of.
        repeat(30) { settle() }
        assertEquals(listOf("amazon.fr" to ShopReadResultRequestOutcome.Failed), source.shopImportFake.results)
        tap(LIST_SHOP_FOUND)
        assertTrue(shows("2 Amazon parcels added"))
    }

    /** A site due is read again once they are added, once each: the line still tells of them. */
    @Test
    fun whatAGuestsReadFoundIsAddedOnceWhereTheSiteIsReadOnOpening() {
        closed(ago = Duration.ofHours(25), guest = true) { verification = BrowserCheck() }
        readInBackground()
        val later = AppClock.now().plus(Duration.ofHours(2))
        AppClock.source = { later }
        val check = BrowserCheck(::inFront)
        source.verification = check
        show()
        assertEquals(2, source.shopPages.made.size)
        assertEquals(2, check.passed)
        assertEquals(listOf(CARRIER_NUMBER, AMAZON_NUMBER), source.additions.map { it.trackingNumber })
        assertEquals("Peek added 2 parcels from Amazon", words(LIST_SHOP_FOUND))
        assertFalse(waits())
    }

    /** A reader who leaves Peek during a read on opening has it finished as they come back, the shop not read again. */
    @Test
    fun aReadOnOpeningTheReaderLeftIsFinishedAsTheyComeBack() {
        var left = false
        val check = BrowserCheck { !left }
        open(guest = true) {
            verification = check
            val pages = FakeShop.pages()
            shopPages.shop = { url ->
                left = true
                pages[url]
            }
        }
        assertEquals(listOf("amazon.fr" to ShopReadResultRequestOutcome.Read), source.shopImportFake.results)
        assertEquals(1, check.refused)
        assertTrue(source.additions.isEmpty())
        assertTrue(waits())

        left = false
        comeBack()
        assertEquals(listOf(CARRIER_NUMBER, AMAZON_NUMBER), source.additions.map { it.trackingNumber })
        assertEquals(1, check.refused)
        assertEquals(1, source.shopPages.made.size)
        assertEquals("Peek added 3 parcels from Amazon", words(LIST_SHOP_FOUND))
        assertFalse(waits())
    }

    /**
     * The check the reader sends away is a no for that read: it opens no other for the packages left, which wait in the
     * list's line, and the site is read again on a later opening as ever.
     */
    @Test
    fun aBrowserCheckSentAwayOpensNoOtherAndLeavesTheNextReads() {
        val check = BrowserCheck(::inFront).apply { cancels = true }
        open(guest = true) { verification = check }
        assertEquals(1, check.sentAway)
        assertTrue(source.additions.isEmpty())
        assertEquals(listOf("amazon.fr" to ShopReadResultRequestOutcome.Read), source.shopImportFake.results)
        val find = source.shopFinds.found.single()
        assertEquals(2, find.fresh)
        assertNull(find.read.failure)
        assertFalse(waits())

        val later = AppClock.now().plus(Duration.ofHours(1))
        AppClock.source = { later }
        check.cancels = false
        comeBack()
        assertEquals(2, source.shopImportFake.results.size)
        assertEquals(listOf(CARRIER_NUMBER, AMAZON_NUMBER), source.additions.map { it.trackingNumber })
    }

    /** Sent away over what a read found while the app was closed, it doesn't come back with the read of now. */
    @Test
    fun aBrowserCheckSentAwayDoesntComeBackWithTheReadOfNow() {
        closed(ago = Duration.ofHours(25), guest = true) { verification = BrowserCheck() }
        readInBackground()
        val later = AppClock.now().plus(Duration.ofHours(2))
        AppClock.source = { later }
        val check = BrowserCheck(::inFront).apply { cancels = true }
        source.verification = check
        show()
        assertEquals(2, source.shopImportFake.results.size)
        assertEquals(1, check.sentAway)
        assertTrue(source.additions.isEmpty())
        assertEquals("2 new Amazon parcels, ${localizer.text("shopImport.review")}", words(LIST_SHOP_FOUND))
    }

    /** Nor for another site: one check sent away is a no for this opening. */
    @Test
    fun aBrowserCheckSentAwayDoesntComeBackForAnotherSite() {
        ShopConnections(defaults) { AppClock.now().minus(Duration.ofHours(25)) }.connected(GUEST_SHOP_OWNER, "amazon", "amazon.de", background = true)
        closed(ago = Duration.ofHours(25), guest = true) {
            verification = BrowserCheck()
            shopImportFake.offer = offer(amazon(open = listOf("amazon.fr", "amazon.de")))
            val pages = FakeShop.pages()
            shopPages.shop = { url -> pages[url.replace("amazon.de", "amazon.fr")] }
        }
        readInBackground()
        assertTrue(ShopImports(defaults).waitsForFront(GUEST_SHOP_OWNER, "amazon.de"))
        val check = BrowserCheck(::inFront).apply { cancels = true }
        source.verification = check
        show()
        assertEquals(1, check.sentAway)
        assertEquals("4 new Amazon parcels, ${localizer.text("shopImport.review")}", words(LIST_SHOP_FOUND))
    }

    /** A check that fails in front, as where its page doesn't load, would fail for the next package too: it opens once, and its failure shows. */
    @Test
    fun aBrowserCheckThatFailsInFrontOpensOnce() {
        var asked = 0
        val failing = object : TurnstilePresenter {
            override suspend fun token(url: String): String {
                asked++
                throw NativeVerificationFailed()
            }
        }
        closed(ago = Duration.ofHours(25), guest = true) { verification = BrowserCheck() }
        readInBackground()
        val later = AppClock.now().plus(Duration.ofHours(2))
        AppClock.source = { later }
        source.verification = failing
        show()
        assertEquals(2, source.shopImportFake.results.size)
        assertEquals(1, asked)
        assertNotNull(source.shopFinds.found.single().read.failure)
        assertFalse(waits())
    }

    /** An order kept without a number that shipped since takes its number then too, rather than a parcel beside it. */
    @Test
    fun aGuestsOrderThatShippedWhileTheAppWasClosedTakesItsNumberOnOpening() {
        val check = BrowserCheck()
        val pages = FakeShop.pages().toMutableMap()
        closed(ago = Duration.ofHours(25), guest = true) {
            verification = check
            shopPages.shop = { pages[it] }
        }
        readInBackground()
        val notebook = source.parcelOrders.orders(OrdersOwner.Device).single()

        // The notebook's box is as the kettle's first, under its own order.
        val listed = JSONObject(pages.getValue(ORDERS))
        val orders = listed.getJSONArray("orders")
        val box = orders.getJSONObject(0).getJSONArray("packages").getJSONObject(0).toString()
        fun String.asNotebooks() = replace(KETTLE, NOTEBOOK).replace("S1", "S3").replace(CARRIER_NUMBER, "6A00000000015")
        orders.getJSONObject(1).put("packages", JSONArray(listOf(JSONObject(box.asNotebooks()))))
        pages[ORDERS] = listed.toString()
        pages[track(NOTEBOOK, "S3")] = pages.getValue(track(KETTLE, "S1")).asNotebooks()
        val later = AppClock.now().plus(Duration.ofHours(25))
        AppClock.source = { later }
        readInBackground()
        assertEquals(1, check.refused)
        assertTrue(source.additions.isEmpty())

        check.front = ::inFront
        show()
        assertEquals(listOf("6A00000000015", CARRIER_NUMBER, AMAZON_NUMBER), source.additions.map { it.trackingNumber })
        assertEquals(listOf(notebook.id, null, null), source.additions.map { it.order })
        assertEquals(listOf<String?>("amazon.fr"), counted("shop-import-numbered"))
        assertEquals("Peek added 2 parcels from Amazon", words(LIST_SHOP_FOUND))
        assertFalse(waits())
    }

    /** The share links a shop gave for a guest's parcels take the check too: they wait with the rest, not asked for in vain. */
    @Test
    fun aGuestsShareLinksWaitForTheAppInFrontToo() {
        ShopRead.links.clear()
        val lamp = DemoCards.parcels().first().copy(
            id = UUID(0, 99), trackingNumber = LAMP_NUMBER, carrier = CarrierId("speedaf"), trackingUrl = null, carrierData = null,
            markedDeliveredAt = null, archivedAt = null, trackingEvents = emptyList(),
        )
        val packages = listOf(Triple(KETTLE, "S1", "NG020000006117"), Triple(LAMP, "S4", LAMP_NUMBER))
        val orders = packages.joinToString(",", """{"schema":1,"page":"orders","understood":true,"orders":[""", "]}") { (order, shipment, number) ->
            """{"order":"$order","placed":"2026-12-10","items":["Wool socks"],"nothing":false,"packages":[{"order":"$order",""" +
                """"shipment":"$shipment","items":["Wool socks"],"status":"In transit","number":"$number","carrier":"Speedaf"}]}"""
        }
        val check = BrowserCheck()
        closed(ago = Duration.ofHours(25), guest = true) {
            verification = check
            parcels.value = parcels.value + lamp
            shopImportFake.offer = offer(amazon().copy(shareCarrier = "temu-order"))
            shopPages.shop = { url -> orders.takeIf { url == ORDERS } }
            shopPages.sharing = { """{"schema":1,"page":"orders","understood":true,"share":true}""" }
            shopPages.shared = {
                val asked = shopPages.made.last().scripts.last { it.contains(""",{"share":{""") }
                """{"link":"https://share.temu.com/synthSocks${if (asked.contains(""""shipment":"S1"""")) 1 else 4}"}"""
            }
        }
        readInBackground()
        assertEquals(1, check.refused)
        assertTrue(source.carrierRequests.isEmpty())
        // Nothing says the link failed: it is asked for again within the day.
        assertTrue(counted("shop-import-share-failed").isEmpty())

        check.front = ::inFront
        show()
        assertEquals("https://share.temu.com/synthSocks1", source.additions.single().trackingUrl)
        val moved = source.carrierRequests.single()
        assertEquals(lamp.id, moved.parcelId)
        assertEquals("https://share.temu.com/synthSocks4", moved.trackingUrl)
        assertEquals(listOf<String?>("amazon.fr"), counted("shop-import-linked"))
        assertEquals(1, source.shopPages.made.size)
        assertFalse(waits())
    }

    /**
     * The notification tells of the packages on their way alone: one by its name, with its carrier where Peek knows it and
     * it isn't the shop's own, else from the shop; several by how many, over three names at most, then how many more;
     * opening the site's list. An order not shipped yet tells of nothing.
     */
    @Test
    fun theNotificationTellsOfThePackagesOnTheirWay() {
        val rules = amazon()
        val read = ShopRead(rules, rules.openSites.first(), "profile", "", "", account, ShopImports(defaults), ShopAddPace())
        fun line(item: String, kind: ShopPick.Kind = ShopPick.Kind.OnTheWay, number: String? = null, carrier: String? = null) =
            ShopPick(item, kind, 1, 1, carrier, carrier == "Amazon", number, null, null, listOf(item), null) to
                ShopPickOrder(null, null, listOf(item), emptyList())
        val five = listOf("Kettle", "Tea", "Notebook", "Lamp", "Rug").map { line(it) }
        val told = requireNotNull(ShopBackgroundReads.notification(localizer, read, five))
        assertEquals("5 new parcels from Amazon", told["title"])
        assertEquals("Kettle · Tea · Notebook + 2 more", told["body"])
        assertEquals("shop_found", told["kind"])
        assertEquals("amazon.fr", told["shop_site"])
        val notShipped = line("Paperback notebook", ShopPick.Kind.NotShipped)
        assertEquals("2 new parcels from Amazon", ShopBackgroundReads.notification(localizer, read, five.take(2) + notShipped)?.get("title"))

        val one = requireNotNull(ShopBackgroundReads.notification(localizer, read, listOf(line("Synthetic kettle", number = CARRIER_NUMBER, carrier = "Colissimo"), notShipped)))
        assertEquals("Synthetic kettle is on its way", one["title"])
        assertEquals("From Amazon, with La Poste / Colissimo.", one["body"])
        // The shop's own delivery, or a carrier Peek doesn't know: from the shop alone.
        assertEquals("From Amazon.", ShopBackgroundReads.notification(localizer, read, listOf(line("Tea", number = AMAZON_NUMBER, carrier = "Amazon")))?.get("body"))
        assertEquals("From Amazon.", ShopBackgroundReads.notification(localizer, read, five.take(1))?.get("body"))
        assertNull(ShopBackgroundReads.notification(localizer, read, listOf(notShipped)))
    }

    /** Not allowed to, or read lately with nothing waiting, a site isn't read while the app is closed, nor are the parcels. */
    @Test
    fun aSiteNotAllowedToOrReadLatelyIsntReadWhileTheAppIsClosed() {
        closed(ago = Duration.ofHours(25), allowed = false)
        assertTrue(readInBackground().isEmpty())
        assertTrue(source.shopPages.made.isEmpty())
        assertEquals(0, source.reloads)

        closed(ago = Duration.ofHours(7))
        assertTrue(readInBackground().isEmpty())
        assertTrue(source.shopPages.made.isEmpty())
        assertTrue(counted("shop-import-bg-read").isEmpty())
    }

    /** An order kept for its number makes its site read 6 hours on, not a day. */
    @Test
    fun aSiteWithAnOrderKeptForItsNumberIsReadSixHoursOn() {
        val notebook = UUID(0, 42)
        closed(ago = Duration.ofHours(7)) {
            parcelOrdersClient.orders = listOf(ParcelOrder(notebook, "Notebook", createdAt = AppClock.now().minus(Duration.ofDays(2)).toString()))
        }
        ShopImports(defaults).order(account, "amazon.fr", "$NOTEBOOK/", notebook)
        readInBackground()
        assertEquals(listOf("amazon.fr" to ShopReadResultRequestOutcome.Read), source.shopImportFake.results)
    }

    /**
     * The kettle's first package added by its share link, which Amazon's shared page says La Poste has now, with no
     * number yet: news of it, as a push brings it, has its site read though it was read 40 minutes ago, its Track page
     * opened again, and the server given the number the page shows, counted. News of another parcel reads nothing, nor
     * does news of this one within 30 minutes of a read.
     */
    @Test
    fun newsOfAParcelAddedByItsShareLinkHasItsSiteReadForTheCarriersNumber() {
        val shared = UUID(0, 51)
        val demo = DemoCards.parcels().first { !it.isDelivered && it.archivedAt == null && it.syncStatus != SyncStatus.Unsupported }
        val parcel = demo.copy(
            id = shared, carrier = CarrierId.AmazonOrder, trackingNumber = "SYNTHSHARETOKEN0000000000000001",
            shop = ParcelShop(site = "amazon.fr"), carrierData = CarrierData(deliveryCarrier = CarrierId.LaPoste),
        )
        closed(ago = Duration.ofMinutes(40)) { parcels.value = parcels.value + parcel }
        ShopImports(defaults).parcel(account, "amazon.fr", key(KETTLE, "S1"), shared)
        // News of a parcel of no shop reads nothing, and the site isn't due.
        readInBackground(news = demo.id)
        assertTrue(source.shopPages.made.isEmpty())

        readInBackground(news = shared)
        assertTrue(track(KETTLE, "S1") in source.shopPages.made.single().loads)
        assertEquals(listOf(shared to CARRIER_NUMBER), source.shopImportFake.readings.map { (id, request) -> id to request.number })
        assertEquals(listOf<String?>("amazon.fr"), counted("shop-import-bg-news-read"))
        assertEquals(listOf<String?>("amazon.fr"), counted("shop-import-share-numbered"))

        // Read just now, the site waits.
        readInBackground(news = shared)
        assertEquals(1, source.shopPages.made.size)
    }

    /** An account's sites wait for the next check where its parcels can't be read, lest the packages in Peek seem new. */
    @Test
    fun anAccountsSitesWaitWhereItsParcelsCantBeRead() {
        closed(ago = Duration.ofHours(25), listed = false)
        assertTrue(readInBackground().isEmpty())
        assertEquals(1, source.reloads)
        assertTrue(source.shopPages.made.isEmpty())
    }

    /**
     * A site due is read on opening: it adds by itself what is on its way and keeps what isn't shipped, and one line says
     * so, counted; Review opens the read's list, counted, which says what it added, and Done closes it with the line.
     */
    @Test
    fun aSiteDueIsReadOnOpeningAndWhatItAddedShowsInOneLine() {
        open()
        // Its orders, then their Track pages, in a page of the reader's web data for amazon.fr, with nothing over the list.
        val page = source.shopPages.made.single()
        assertEquals(shopProfile(account, "amazon.fr"), page.profile)
        assertEquals(listOf(ORDERS, track(KETTLE, "S1"), track(KETTLE, "S2"), track(LAMP, "S4")), page.loads)
        assertEquals(1, page.torn)
        assertEquals(listOf("amazon.fr" to ShopReadResultRequestOutcome.Read), source.shopImportFake.results)
        assertNotNull(ShopConnections(defaults).connections(account).single().read)
        assertFalse(exists(SHOP_READ))

        assertEquals(listOf(CARRIER_NUMBER, AMAZON_NUMBER), source.additions.map { it.trackingNumber })
        assertEquals(List<String?>(3) { "amazon.fr" }, counted("shop-import-auto-add"))

        assertEquals("Peek added 3 parcels from Amazon", words(LIST_SHOP_FOUND))
        assertEquals(listOf<String?>("amazon"), counted("shop-import-added-shown"))
        assertTrue(counted("shop-import-found-shown").isEmpty())

        tap(LIST_SHOP_FOUND)
        assertEquals(listOf<String?>("amazon"), counted("shop-import-added-open"))
        assertTrue(counted("shop-import-found-review").isEmpty())
        assertTrue(exists(SHOP_READ_PICK))
        assertTrue(shows("3 Amazon parcels added"))
        assertEquals(listOf<String?>("amazon.fr"), counted("shop-import-pick-shown"))
        press(SHOP_READ_DONE)
        assertFalse(exists(SHOP_READ))
        assertFalse(exists(LIST_SHOP_FOUND))
        assertEquals(2, source.additions.size)
        assertEquals(lines, ShopImports(defaults).seen(account, "amazon.fr"))
    }

    /** The line's × puts it away, counted: the finds' lists count as seen, as if they had been shown. */
    @Test
    fun theLinesCloseButtonPutsItAway() {
        open()
        assertTrue(exists(LIST_SHOP_FOUND))
        tap(LIST_SHOP_ADDED_CLOSE)
        assertEquals(listOf<String?>("amazon"), counted("shop-import-added-close"))
        assertTrue(counted("shop-import-added-open").isEmpty())
        assertFalse(exists(LIST_SHOP_FOUND))
        assertFalse(exists(SHOP_READ))
        assertEquals(lines, ShopImports(defaults).seen(account, "amazon.fr"))
    }

    /**
     * A read that couldn't add what it would have tells of the packages waiting, as before: "3 new Amazon parcels",
     * whose Review opens the list with the lines ticked and why they couldn't go in.
     */
    @Test
    fun whatAReadCouldntAddWaitsInOneLine() {
        open {
            failure = IOException("Offline")
            parcelOrdersClient.keepFailure = IOException("Offline")
        }
        assertTrue(source.additions.isEmpty())
        assertEquals("3 new Amazon parcels, ${localizer.text("shopImport.review")}", words(LIST_SHOP_FOUND))
        assertEquals(listOf<String?>("amazon"), counted("shop-import-found-shown"))
        assertTrue(counted("shop-import-added-shown").isEmpty())

        assertFalse(exists(LIST_SHOP_ADDED_CLOSE))
        tap(LIST_SHOP_FOUND)
        assertEquals(listOf<String?>("amazon"), counted("shop-import-found-review"))
        assertTrue(exists(SHOP_READ_PICK))
        assertTrue(shows(localizer.text("shopImport.pick.title")))
        assertTrue(exists(SHOP_READ_ERROR))
        assertEquals("Add 3 parcels", words(SHOP_READ_ADD))
        press(SHOP_READ_NOT_NOW)
        assertFalse(exists(LIST_SHOP_FOUND))
        assertEquals(lines, ShopImports(defaults).seen(account, "amazon.fr"))
    }

    /**
     * The notification of what a read added while the app was closed opens that site's list, counted; where the app was
     * closed since, the site is read again for it.
     */
    @Test
    fun theNotificationOfWhatAReadAddedOpensTheSitesList() {
        val inbox = DeliveriesInbox()
        open(ago = Duration.ofMinutes(10), inbox = inbox)
        assertTrue(source.shopPages.made.isEmpty())
        compose.runOnUiThread {
            inbox.follow(notificationTap(mapOf("title" to "2 new parcels from Amazon", "body" to names, "kind" to "shop_found", "shop_site" to "amazon.fr")))
        }
        repeat(10) { settle() }
        assertEquals(listOf<String?>("amazon.fr"), counted("shop-import-bg-added-open"))
        assertEquals(1, source.shopPages.made.size)
        assertTrue(exists(SHOP_READ_PICK))
        assertTrue(shows("3 Amazon parcels added"))
        assertEquals(listOf<String?>("amazon.fr"), counted("shop-import-pick-shown"))
    }

    /** A guest's site due is read on opening as an account's is, in the guest owner's web data and under its lines. */
    @Test
    fun aGuestsSiteDueIsReadOnOpening() {
        open(guest = true)
        val page = source.shopPages.made.single()
        assertEquals(shopProfile(GUEST_SHOP_OWNER, "amazon.fr"), page.profile)
        assertEquals(listOf("amazon.fr" to ShopReadResultRequestOutcome.Read), source.shopImportFake.results)
        assertNotNull(ShopConnections(defaults).connections(GUEST_SHOP_OWNER).single().read)
        assertEquals("Peek added 3 parcels from Amazon", words(LIST_SHOP_FOUND))
        assertEquals(listOf<String?>("amazon"), counted("shop-import-added-shown"))
        assertEquals(3, ShopImports(defaults).of(GUEST_SHOP_OWNER, "amazon.fr").size)

        tap(LIST_SHOP_FOUND)
        press(SHOP_READ_DONE)
        assertEquals(lines, ShopImports(defaults).seen(GUEST_SHOP_OWNER, "amazon.fr"))
        assertTrue(ShopImports(defaults).seen(account, "amazon.fr").isEmpty())
    }

    /**
     * Add on a find's list adds what the reader ticks there, as from Settings (the delivered lamp, once its row shows the
     * delivered lines, counted), and the list closes.
     */
    @Test
    fun addOnAFindsListAddsWhatIsTicked() {
        open()
        tap(LIST_SHOP_FOUND)
        assertFalse(exists(shopReadPickTag(key(LAMP, "S4"))))
        tap(SHOP_READ_DELIVERED)
        assertEquals(listOf<String?>("amazon.fr"), counted("shop-import-delivered-open"))
        tap(shopReadPickTag(key(LAMP, "S4")))
        press(SHOP_READ_ADD)
        assertEquals(listOf<String?>("amazon.fr"), counted("shop-import-add"))
        assertEquals(listOf(CARRIER_NUMBER, AMAZON_NUMBER, LAMP_NUMBER), source.additions.map { it.trackingNumber })
        assertEquals(listOf<String?>("amazon.fr", "amazon.fr", "amazon.fr"), source.shopSites)
        assertFalse(exists(SHOP_READ))
        assertFalse(exists(LIST_SHOP_FOUND))
    }

    /** Packages the reader was shown before are neither added nor make a line, though the site is read. */
    @Test
    fun packagesShownBeforeMakeNoLine() {
        ShopImports(defaults).saw(account, "amazon.fr", lines)
        open()
        assertEquals(listOf("amazon.fr" to ShopReadResultRequestOutcome.Read), source.shopImportFake.results)
        assertTrue(source.additions.isEmpty())
        assertFalse(exists(LIST_SHOP_FOUND))
        assertTrue(counted("shop-import-found-shown").isEmpty())
        assertTrue(counted("shop-import-added-shown").isEmpty())
    }

    /**
     * Orders the shop refuses (403) on opening are its check, which waits for the reader: the site says so in Settings
     * and isn't read again by itself, and nothing opens over what they are doing.
     */
    @Test
    fun ordersRefusedOnOpeningWaitForTheReader() {
        open {
            shopPages.shop = { null }
            shopPages.failures = mapOf(ORDERS to refusal)
        }
        assertEquals(1, source.shopPages.made.size)
        assertEquals(listOf(ShopReadResultRequestOutcome.Check to null), source.shopImportFake.reports.map { it.outcome to it.failure })
        assertEquals(ShopConnection.State.Check, ShopConnections(defaults).connections(account).single().state)
        assertFalse(exists(SHOP_SIGN_IN))
        assertFalse(exists(SHOP_READ))
        assertTrue(counted("shop-import-check-shown").isEmpty())
    }

    /**
     * With the app closed no page can show: orders refused there are a read that failed, which tells the reader nothing
     * and leaves the site connected, so that it is read again as the app opens.
     */
    @Test
    fun ordersRefusedWithTheAppClosedAreReadAgainOnOpening() {
        closed(ago = Duration.ofHours(25)) {
            shopPages.shop = { null }
            shopPages.failures = mapOf(ORDERS to refusal)
        }
        assertTrue(readInBackground().isEmpty())
        assertEquals(listOf(ShopReadResultRequestOutcome.Failed to refusal), source.shopImportFake.reports.map { it.outcome to it.failure })
        assertEquals(ShopConnection.State.Connected, ShopConnections(defaults).connections(account).single().state)
        assertNull(notification())

        val pages = FakeShop.pages()
        source.shopPages.failures = emptyMap()
        source.shopPages.shop = { pages[it] }
        show()
        assertEquals(ShopReadResultRequestOutcome.Read, source.shopImportFake.reports.last().outcome)
        assertEquals(listOf(CARRIER_NUMBER, AMAZON_NUMBER), source.additions.map { it.trackingNumber })
    }

    private val refusal = ShopReadFailure(ShopReadFailureReason.Http, status = 403)

    @Test
    fun aSiteReadLatelyIsNotRead() {
        open(ago = Duration.ofMinutes(10))
        assertTrue(source.shopPages.made.isEmpty())
        assertTrue(source.shopImportFake.results.isEmpty())
        assertFalse(exists(LIST_SHOP_FOUND))
    }
}
