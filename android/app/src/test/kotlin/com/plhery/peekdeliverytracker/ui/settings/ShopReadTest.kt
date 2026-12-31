package com.plhery.peekdeliverytracker.ui.settings

import android.view.KeyEvent
import androidx.activity.ComponentActivity
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.toPixelMap
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.state.ToggleableState
import androidx.compose.ui.test.SemanticsNodeInteraction
import androidx.compose.ui.test.captureToImage
import androidx.compose.ui.test.hasTestTag
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.v2.createAndroidComposeRule
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.core.AppClock
import com.plhery.peekdeliverytracker.core.AppLanguage
import com.plhery.peekdeliverytracker.core.AuthUser
import com.plhery.peekdeliverytracker.core.AuthenticationState
import com.plhery.peekdeliverytracker.core.DeliveryApiError
import com.plhery.peekdeliverytracker.core.Localizer
import com.plhery.peekdeliverytracker.core.OrdersOwner
import com.plhery.peekdeliverytracker.core.ParcelNotes
import com.plhery.peekdeliverytracker.core.ShopConnection
import com.plhery.peekdeliverytracker.core.ShopConnections
import com.plhery.peekdeliverytracker.core.ShopImports
import com.plhery.peekdeliverytracker.core.api.OrderStage
import com.plhery.peekdeliverytracker.core.SHOP_SHARED
import com.plhery.peekdeliverytracker.core.api.CarrierData
import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.FromShop
import com.plhery.peekdeliverytracker.core.api.ParcelOrder
import com.plhery.peekdeliverytracker.core.api.ShopId
import com.plhery.peekdeliverytracker.core.api.ShopLinkParcel
import com.plhery.peekdeliverytracker.core.api.ShopLinkParcelConfidence
import com.plhery.peekdeliverytracker.core.api.ShopLinkResponse
import com.plhery.peekdeliverytracker.core.api.ShopReadFailure
import com.plhery.peekdeliverytracker.core.api.ShopReadFailureReason
import com.plhery.peekdeliverytracker.core.api.ShopReadResultRequestOutcome
import com.plhery.peekdeliverytracker.core.api.SyncStatus
import com.plhery.peekdeliverytracker.core.api.TrackingEvent
import com.plhery.peekdeliverytracker.core.api.TrackingStage
import com.plhery.peekdeliverytracker.core.shopProfile
import com.plhery.peekdeliverytracker.ui.PHONE
import com.plhery.peekdeliverytracker.ui.RootHost
import com.plhery.peekdeliverytracker.ui.awaitFrame
import com.plhery.peekdeliverytracker.ui.deliveries.DeliveriesState
import com.plhery.peekdeliverytracker.ui.deliveries.DemoCards
import com.plhery.peekdeliverytracker.ui.deliveries.FakeDeliveries
import com.plhery.peekdeliverytracker.ui.deliveries.GUEST_SHOP_OWNER
import com.plhery.peekdeliverytracker.ui.deliveries.LocalDeliveriesState
import com.plhery.peekdeliverytracker.ui.deliveries.MemoryDefaults
import com.plhery.peekdeliverytracker.ui.deliveries.ParcelOrderFixtures
import com.plhery.peekdeliverytracker.ui.deliveries.waitsForMaps
import com.plhery.peekdeliverytracker.ui.settings.FakeShop.AMAZON_NUMBER
import com.plhery.peekdeliverytracker.ui.settings.FakeShop.CARRIER_NUMBER
import com.plhery.peekdeliverytracker.ui.settings.FakeShop.GIFT_CARD
import com.plhery.peekdeliverytracker.ui.settings.FakeShop.KETTLE
import com.plhery.peekdeliverytracker.ui.settings.FakeShop.LAMP
import com.plhery.peekdeliverytracker.ui.settings.FakeShop.LAMP_NUMBER
import com.plhery.peekdeliverytracker.ui.settings.FakeShop.NOTEBOOK
import com.plhery.peekdeliverytracker.ui.settings.FakeShop.ORDERS
import com.plhery.peekdeliverytracker.ui.settings.FakeShop.key
import com.plhery.peekdeliverytracker.ui.settings.FakeShop.track
import com.plhery.peekdeliverytracker.ui.settings.ShopImportFixtures.amazon
import com.plhery.peekdeliverytracker.ui.settings.ShopImportFixtures.offer
import com.plhery.peekdeliverytracker.ui.theme.PeekColors
import java.io.IOException
import java.time.Duration
import java.time.Instant
import java.util.UUID
import kotlin.math.abs
import kotlinx.coroutines.runBlocking
import org.json.JSONObject
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * A read of Amazon's site, against a local fake shop ([FakeShop]): Read now on Amazon's screen, once a site is connected
 * on this device, reads its orders and their Track pages in a page out of sight, adds by itself the packages on their way
 * and keeps the orders not shipped yet that the reader was never shown, then lists them with the others to pick; Add
 * adds those ticked alike. A parcel added sends what the Track page said of one the phone follows, and each later read
 * sends it again. Where the shop gives a share link for the package it delivers itself, the parcel is added by that
 * link, for Peek's server to follow. A page the reader doesn't recognise fails; a sign-in or check hands over to the
 * sign-in frame. The server hears how each read ended, and the list, what a read adds and Add are counted. The lines
 * show as the parcel cards of the main screen; the parcels a read finds in Peek are given their shop and items; and the
 * site's row shows its last list again without reading.
 */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = PHONE)
class ShopReadTest {
    @get:Rule
    val compose = createAndroidComposeRule<ComponentActivity>()

    private lateinit var source: FakeDeliveries
    private lateinit var deliveries: DeliveriesState
    private val defaults = MemoryDefaults()
    private val localizer = Localizer(AppLanguage.En, variant = "android")
    private val account = UUID(0, 7)
    private val reader = AuthenticationState.SignedIn(AuthUser(account, email = "reader@example.com"))

    /**
     * Settings with Amazon connected on amazon.fr, its pages answering as [shop] says; then Amazon's Read now. A [guest]
     * reads with this phone's guest owner ([GUEST_SHOP_OWNER]) where an account reads with its id.
     */
    private fun read(shop: (String) -> String?, guest: Boolean = false, prepare: FakeDeliveries.() -> Unit = {}) {
        val state = if (guest) AuthenticationState.Welcome else reader
        ShopConnections(defaults).connected(if (guest) GUEST_SHOP_OWNER else account, "amazon", "amazon.fr", background = true)
        source = FakeDeliveries(DemoCards.parcels(), state, shopImportDefaults = defaults).apply {
            isGuest = guest
            shopImportFake.offer = offer()
            shopImportFake.served = mapOf("amazon" to FakeShop.SERVED)
            shopPages.shop = shop
            prepare()
        }
        compose.waitsForMaps()
        compose.setContent {
            CompositionLocalProvider(LocalDeliveriesState provides { deliveries = it }) {
                RootHost(state = state, dark = false, source = source)
            }
        }
        settle()
        compose.runOnUiThread { deliveries.account() }
        settle()
        tap(SETTINGS_SHOP_IMPORT)
        tap(shopImportShopTag("amazon"))
        tap(SHOP_IMPORT_READ_NOW)
        // Each page loads and is read on the main thread's next turns.
        repeat(10) { settle() }
    }

    private fun read(pages: Map<String, String>, guest: Boolean = false, prepare: FakeDeliveries.() -> Unit = {}) = read({ pages[it] }, guest, prepare)

    private fun settle() {
        compose.mainClock.advanceTimeBy(1_000)
        compose.waitForIdle()
    }

    /** The 30 seconds a page has to load and be read. */
    private fun waitOutThePage() = repeat(30) { settle() }

    private fun node(tag: String): SemanticsNodeInteraction = compose.onNodeWithTag(tag)

    private fun exists(tag: String) = compose.onAllNodes(hasTestTag(tag)).fetchSemanticsNodes().isNotEmpty()

    private fun words(tag: String) = node(tag).fetchSemanticsNode().config.getOrNull(SemanticsProperties.Text)?.joinToString()

    private fun shows(text: String) = compose.onAllNodes(hasText(text)).fetchSemanticsNodes().isNotEmpty()

    /** The reader was shown the site's lines in an earlier list: a read adds none of them by itself. */
    private fun shownBefore(owner: UUID = account) = ShopImports(defaults).saw(owner, "amazon.fr", lines)

    /** What TalkBack hears of a line: its card, then whether it is in Peek. */
    private fun heard(tag: String) = node(tag).fetchSemanticsNode().config.let { config ->
        (config.getOrNull(SemanticsProperties.ContentDescription).orEmpty() + listOfNotNull(config.getOrNull(SemanticsProperties.StateDescription)))
            .joinToString(", ")
    }

    private fun tick(tag: String) = node(tag).fetchSemanticsNode().config.getOrNull(SemanticsProperties.ToggleableState)

    private fun tap(tag: String) {
        node(tag).performScrollTo().performClick()
        settle()
    }

    /** A tap on the read's foot or a message's button, which don't scroll. */
    private fun press(tag: String) {
        node(tag).performClick()
        settle()
    }

    private fun counted(name: String) = source.actions.indices.filter { source.actions[it] == name }.map { source.reasons[it] }

    /** Opens the row the delivered lines fold into, where they are folded. */
    private fun unfoldDelivered() {
        if (!exists(lamp)) tap(SHOP_READ_DELIVERED)
    }

    private val kettle = shopReadPickTag(key(KETTLE, "S1"))
    private val tea = shopReadPickTag(key(KETTLE, "S2"))
    private val notebook = shopReadPickTag("$NOTEBOOK/")
    private val giftCard = shopReadPickTag("$GIFT_CARD/")
    private val lamp = shopReadPickTag(key(LAMP, "S4"))
    private val lines = setOf(key(KETTLE, "S1"), key(KETTLE, "S2"), "$NOTEBOOK/", key(LAMP, "S4"))

    private companion object {
        const val KETTLE_NAME = "Synthetic kettle, 1.7 litres, brushed steel with a blue light"
        const val TEA = "Loose-leaf tea, 100 g"

        /** What the reader is called with to ask an orders page for a package's share link. */
        const val SHARE_ASKED = """,{"share":{"""
        const val SHARE_URL = "https://www.amazon.fr/progress-tracker/package/share/?shareToken=synth-tea&vt=SHARED_PACKAGE_TRACKING"

        /** A page that isn't the orders', such as the shop's error page: how it is built, made up. */
        const val OTHER_PAGE =
            """{"schema":1,"rules":"2026-12-12.1","page":"other","understood":true,"census":{"page":"other","host":"www.amazon.fr",""" +
                """"path":"/your-orders/orders","elements":43,"fingerprint":"9f8e7d6c","selectors":[],"links":[]}}"""
    }

    /** Lines the reader was shown before: none is added by itself, and the list offers them, those on their way ticked. */
    @Test
    fun aReadOffersThePackagesShownBeforeAndAddsThoseTicked() {
        shownBefore()
        read(FakeShop.pages()) { addedStatus = { if (it == AMAZON_NUMBER) SyncStatus.Unsupported else SyncStatus.Pending } }
        assertTrue(exists(SHOP_READ_PICK))
        assertTrue(counted("shop-import-auto-add").isEmpty())
        assertTrue(shows(localizer.text("shopImport.pick.title")))
        assertEquals(listOf<String?>("amazon.fr"), counted("shop-import-pick-shown"))
        assertEquals(listOf("amazon.fr" to ShopReadResultRequestOutcome.Read), source.shopImportFake.results)

        // The orders, then the Track pages, in a page of the reader's web data for amazon.fr, each read for amazon.fr.
        val page = source.shopPages.made.single()
        assertEquals(shopProfile(account, "amazon.fr"), page.profile)
        assertEquals(listOf(ORDERS, track(KETTLE, "S1"), track(KETTLE, "S2"), track(LAMP, "S4")), page.loads)
        assertTrue(page.scripts.isNotEmpty() && page.scripts.all { it.contains("\"amazon.fr\"") })

        // On their way and not shipped ticked; delivered folded into its row, and not once it opens; the gift card, with
        // nothing to track, isn't listed.
        assertEquals(ToggleableState.On, tick(kettle))
        assertEquals(ToggleableState.On, tick(tea))
        assertEquals(ToggleableState.On, tick(notebook))
        assertFalse(exists(lamp))
        unfoldDelivered()
        assertEquals(listOf<String?>("amazon.fr"), counted("shop-import-delivered-open"))
        assertEquals(ToggleableState.Off, tick(lamp))
        assertFalse(exists(giftCard))
        // Each a card as the main screen draws a parcel's: its carrier, the day it was ordered, its first item for its name,
        // the shop, which package of the order it is, and the shop's words for where it is.
        assertEquals("La Poste / Colissimo, Ordered Thu 10 Dec, $KETTLE_NAME, From Amazon, Parcel 1 of 2, Arriving Tuesday", heard(kettle))
        assertEquals("Amazon, Ordered Thu 10 Dec, $TEA, From Amazon, Parcel 2 of 2, Out for delivery", heard(tea))
        assertEquals(
            "Amazon, Ordered Wed 9 Dec, Paperback notebook, From Amazon, ${localizer.text("shopImport.pick.notShippedLine")}, " +
                localizer.text("shopImport.pick.notShipped"),
            heard(notebook),
        )
        assertEquals("Add 3 parcels", words(SHOP_READ_ADD))

        tap(tea)
        assertEquals(ToggleableState.Off, tick(tea))
        assertEquals("Add 2 parcels", words(SHOP_READ_ADD))
        tap(SHOP_READ_ALL)
        assertEquals(ToggleableState.On, tick(tea))
        assertEquals(ToggleableState.On, tick(lamp))
        tap(lamp)
        assertEquals("Add 3 parcels", words(SHOP_READ_ADD))

        press(SHOP_READ_ADD)
        assertEquals(listOf<String?>("amazon.fr"), counted("shop-import-add"))
        assertTrue(counted("shop-import-auto-add").isEmpty())
        assertEquals(listOf(CARRIER_NUMBER, AMAZON_NUMBER), source.additions.map { it.trackingNumber })
        assertEquals(listOf<String?>("amazon.fr", "amazon.fr"), source.shopSites)
        assertTrue(source.additions.first().label.startsWith("Synthetic kettle"))
        // Only the parcel the server can't follow gets what its Track page said.
        val (id, reading) = source.shopImportFake.readings.single()
        assertEquals(source.parcels.value.single { it.trackingNumber == AMAZON_NUMBER }.id, id)
        assertEquals("amazon.fr", reading.site)
        assertEquals("2026-12-12.1", reading.rulesVersion)
        assertEquals(TrackingStage.OutForDelivery, reading.status?.stage)
        assertEquals(listOf("Left the sorting centre"), reading.updates.orEmpty().map { it.text })
        // The notebook, not shipped yet, is kept as an order.
        assertTrue("keep Paperback notebook from Amazon 2026-12-09 ordered" in source.parcelOrdersClient.requests)
        assertFalse(exists(SHOP_READ))
        assertEquals(1, page.torn)
    }

    /**
     * Lines the reader was never shown: the read adds by itself those on their way and keeps the order not shipped yet,
     * each counted, then stops on its list under "3 Amazon parcels added", the lines added in Peek, and Done; the
     * delivered lamp waits to be ticked, which brings back Not now and Add. The server hears the read found lines to add,
     * and the next read adds nothing more.
     */
    @Test
    fun aReadAddsByItselfWhatIsOnItsWayAndKeepsWhatIsntShipped() {
        read(FakeShop.pages()) { addedStatus = { if (it == AMAZON_NUMBER) SyncStatus.Unsupported else SyncStatus.Pending } }
        assertEquals(listOf(CARRIER_NUMBER, AMAZON_NUMBER), source.additions.map { it.trackingNumber })
        assertTrue("keep Paperback notebook from Amazon 2026-12-09 ordered" in source.parcelOrdersClient.requests)
        assertEquals(List<String?>(3) { "amazon.fr" }, counted("shop-import-auto-add"))
        assertTrue(counted("shop-import-add").isEmpty())
        assertEquals(setOf(key(KETTLE, "S1"), key(KETTLE, "S2"), "$NOTEBOOK/"), source.shopImports.of(account, "amazon.fr").keys)
        // What the tea's Track page said goes with it, as with Add.
        assertEquals(source.parcels.value.single { it.trackingNumber == AMAZON_NUMBER }.id, source.shopImportFake.readings.single().first)
        assertEquals(listOf("amazon.fr" to ShopReadResultRequestOutcome.Read), source.shopImportFake.results)

        assertTrue(exists(SHOP_READ_PICK))
        assertTrue(shows("3 Amazon parcels added"))
        assertFalse(shows(localizer.text("shopImport.pick.title")))
        assertEquals(listOf<String?>("amazon.fr"), counted("shop-import-pick-shown"))
        for (line in listOf(kettle, tea, notebook)) {
            assertNull(tick(line))
            assertTrue(heard(line), heard(line).endsWith(localizer.text("shopImport.pick.inPeek")))
        }
        unfoldDelivered()
        assertEquals(ToggleableState.Off, tick(lamp))
        assertTrue(exists(SHOP_READ_ALL))
        // Nothing ticked: Done alone.
        assertEquals("Done", words(SHOP_READ_DONE))
        assertFalse(exists(SHOP_READ_ADD))
        assertFalse(exists(SHOP_READ_NOT_NOW))
        // The lines shown are seen now: the next read adds none it left out.
        assertEquals(lines, source.shopImports.seen(account, "amazon.fr"))

        tap(lamp)
        assertEquals("Add 1 parcel", words(SHOP_READ_ADD))
        assertTrue(exists(SHOP_READ_NOT_NOW))
        assertFalse(exists(SHOP_READ_DONE))
        tap(lamp)
        press(SHOP_READ_DONE)
        assertFalse(exists(SHOP_READ))

        tap(SHOP_IMPORT_READ_NOW)
        repeat(10) { settle() }
        assertEquals(3, counted("shop-import-auto-add").size)
        assertEquals(2, source.additions.size)
        assertTrue(shows(localizer.text("shopImport.pick.title")))
        unfoldDelivered()
        assertEquals(ToggleableState.Off, tick(lamp))
    }

    /**
     * A read whose lines all went in by themselves stops on its list, where one whose lines were all in Peek already
     * hands over to the shop's next site at once: "3 Amazon parcels added" and Done, which goes on to the next site.
     */
    @Test
    fun aReadThatAddedEverythingStopsOnItsListAndDoneGoesOn() {
        val pages = FakeShop.pages()
        read({ url -> if ("amazon.de" in url) FakeShop.nothing()[url.replace("amazon.de", "amazon.fr")] else pages[url] }) {
            shopImportFake.offer = offer(amazon(open = listOf("amazon.fr", "amazon.de")))
            shopConnections.connected(account, "amazon", "amazon.de", background = true)
            // The delivered lamp is in Peek already.
            parcels.value = parcels.value + DemoCards.parcels().first().copy(id = UUID(0, 99), trackingNumber = LAMP_NUMBER)
        }
        assertTrue(exists(SHOP_READ_ALL_IN_PEEK))
        assertTrue(shows("3 Amazon parcels added"))
        assertFalse(shows(localizer.text("shopImport.allInPeek.title")))
        assertFalse(exists(SHOP_READ_ALL))
        assertEquals(listOf<String?>("amazon.fr"), counted("shop-import-pick-shown"))
        assertEquals(listOf("amazon.fr" to ShopReadResultRequestOutcome.Read), source.shopImportFake.results)
        assertEquals(1, source.shopPages.made.size)

        press(SHOP_READ_DONE)
        repeat(10) { settle() }
        assertEquals(
            listOf("amazon.fr" to ShopReadResultRequestOutcome.Read, "amazon.de" to ShopReadResultRequestOutcome.Nothing),
            source.shopImportFake.results,
        )
        assertTrue(exists(SHOP_READ_NOTHING))
    }

    /**
     * Read now over amazon.fr, whose kettle and tea are in Peek with the [numbers] given and whose lamp was delivered, then
     * amazon.de, which has nothing to add.
     */
    private fun readTwoSites(vararg numbers: String) {
        val list = JSONObject(FakeShop.pages().getValue(ORDERS))
        val orders = list.getJSONArray("orders")
        orders.getJSONObject(3).getJSONArray("packages").getJSONObject(0).put("stage", "delivered")
        orders.remove(1)
        val pages = FakeShop.pages() + (ORDERS to list.toString())
        read({ url -> if ("amazon.de" in url) FakeShop.nothing()[url.replace("amazon.de", "amazon.fr")] else pages[url] }) {
            shopImportFake.offer = offer(amazon(open = listOf("amazon.fr", "amazon.de")))
            shopConnections.connected(account, "amazon", "amazon.de", background = true)
            parcels.value = parcels.value + numbers.mapIndexed { n, number -> DemoCards.parcels().first().copy(id = UUID(0, 99L + n), trackingNumber = number) }
        }
        repeat(10) { settle() }
    }

    /** All in Peek but a delivered package, whose page is read once the list shows: the read stops there, for the reader to add it. */
    @Test
    fun aDeliveredPackageLeftToAddKeepsTheReadFromGoingOn() {
        readTwoSites(CARRIER_NUMBER, AMAZON_NUMBER)
        assertEquals(listOf("amazon.fr"), source.shopImportFake.results.map { it.first })
        assertEquals(listOf<String?>("amazon.fr"), counted("shop-import-pick-shown"))
        unfoldDelivered()
        assertEquals(ToggleableState.Off, tick(lamp))
    }

    /** All in Peek, the delivered package too: the read goes on to the next site, once. */
    @Test
    fun aReadWhoseDeliveredPackagesAreInPeekTooGoesOn() {
        readTwoSites(CARRIER_NUMBER, AMAZON_NUMBER, LAMP_NUMBER)
        assertEquals(listOf("amazon.fr", "amazon.de"), source.shopImportFake.results.map { it.first })
        assertTrue(exists(SHOP_READ_NOTHING))
        assertTrue(counted("shop-import-pick-shown").isEmpty())
    }

    /**
     * A guest reads as an account does, under this phone's guest owner: the parcels added are the shop's lookups, at the
     * pace the server takes a guest's (six a minute), the order not shipped is kept on this phone with its shop, day and
     * stage, the Track page's reading goes through the guest's client, and nothing offers to send a page. The lines were
     * shown before, so that Add adds them.
     */
    @Test
    fun aGuestReadsAddsAtTheGuestsPaceAndKeepsTheOrderOnThePhone() {
        // A week after the notebook was ordered, so the phone keeps its day.
        AppClock.source = { Instant.parse("2026-12-14T09:00:00Z") }
        shownBefore(GUEST_SHOP_OWNER)
        read(FakeShop.pages(), guest = true) { addedStatus = { if (it == AMAZON_NUMBER) SyncStatus.Unsupported else SyncStatus.Pending } }
        assertEquals(shopProfile(GUEST_SHOP_OWNER, "amazon.fr"), source.shopPages.made.single().profile)
        assertEquals(listOf("amazon.fr" to ShopReadResultRequestOutcome.Read), source.shopImportFake.results)
        assertEquals(listOf<String?>("amazon.fr"), counted("shop-import-pick-shown"))
        assertEquals("Add 3 parcels", words(SHOP_READ_ADD))

        // Five lookups went in the minute before: the first of the two this read adds waits for the oldest to be a minute old.
        source.shopPaceClock = source.shopPaceClock.minusSeconds(1)
        runBlocking { repeat(5) { source.shopAddPace.next() } }
        source.shopPaceClock = source.shopPaceClock.plusSeconds(10)
        press(SHOP_READ_ADD)
        repeat(5) { settle() }
        assertEquals(listOf(Duration.ofSeconds(50)), source.shopPaceWaits)
        assertEquals(listOf(CARRIER_NUMBER, AMAZON_NUMBER), source.additions.map { it.trackingNumber })
        assertEquals(listOf<String?>("amazon.fr", "amazon.fr"), source.shopSites)
        assertEquals(listOf<String?>("amazon.fr"), counted("shop-import-add"))
        val (id, reading) = source.shopImportFake.readings.single()
        assertEquals(source.parcels.value.single { it.trackingNumber == AMAZON_NUMBER }.id, id)
        assertEquals("amazon.fr", reading.site)
        // The notebook, not shipped yet, is an order on this phone: Amazon's, ordered on the 9th, not shipped.
        val notebook = source.parcelOrders.orders(OrdersOwner.Device).single { it.label == "Paperback notebook" }
        assertEquals("Amazon", notebook.fromShop?.name)
        assertEquals("2026-12-09", notebook.orderedOn)
        assertEquals(OrderStage.Ordered, notebook.stage)
        assertFalse(source.parcelOrdersClient.requests.any { it.startsWith("keep") })
        // What the guest added is kept under the guest's owner, and no page was offered to send.
        assertEquals(3, source.shopImports.of(GUEST_SHOP_OWNER, "amazon.fr").size)
        assertTrue(source.shopImports.of(account, "amazon.fr").isEmpty())
        assertTrue(source.shopImportFake.samples.isEmpty())
        assertFalse(exists(SHOP_READ))
    }

    /** Someone signs in while Add goes through what the guest ticked: the rest isn't added to their account. */
    @Test
    fun addStopsWhereSomeoneSignsInMeanwhile() {
        shownBefore(GUEST_SHOP_OWNER)
        read(FakeShop.pages(), guest = true) {
            addedStatus = {
                session.value = reader
                isGuest = false
                SyncStatus.Pending
            }
        }
        assertEquals("Add 3 parcels", words(SHOP_READ_ADD))
        press(SHOP_READ_ADD)
        repeat(5) { settle() }
        assertEquals(listOf(CARRIER_NUMBER), source.additions.map { it.trackingNumber })
        assertFalse(source.parcelOrdersClient.requests.any { it.startsWith("keep") })
        assertTrue(source.parcelOrders.orders(OrdersOwner.Device).isEmpty())
        assertTrue(source.shopImports.of(account, "amazon.fr").isEmpty())
    }

    /**
     * The parcel Amazon delivers itself, which the phone follows, moves on with each read: the next one sends what its
     * Track page says again, though the list doesn't offer it again.
     */
    @Test
    fun aParcelThePhoneFollowsMovesOnAtEachRead() {
        read(FakeShop.pages()) { addedStatus = { if (it == AMAZON_NUMBER) SyncStatus.Unsupported else SyncStatus.Pending } }
        press(SHOP_READ_DONE)
        assertFalse(exists(SHOP_READ))
        tap(SHOP_IMPORT_READ_NOW)
        repeat(10) { settle() }
        val followed = source.parcels.value.single { it.trackingNumber == AMAZON_NUMBER }.id
        assertEquals(listOf(followed, followed), source.shopImportFake.readings.map { it.first })
        // The lamp is still there to pick; the parcels added aren't.
        assertNull(tick(tea))
        unfoldDelivered()
        assertEquals(ToggleableState.Off, tick(lamp))
        assertEquals(listOf("amazon.fr" to ShopReadResultRequestOutcome.Read, "amazon.fr" to ShopReadResultRequestOutcome.Read), source.shopImportFake.results)
    }

    /**
     * Amazon delivers the tea itself: the shop is asked for its share link, as its Share button does, and the read adds
     * it as a parcel Peek's server follows by that link, counted. Nothing is sent of its Track page.
     */
    @Test
    fun aParcelTheShopDeliversIsAddedByItsShareLink() {
        ShopRead.links.clear()
        read(FakeShop.pages()) {
            shopPages.sharing = { """{"schema":1,"page":"track","understood":true,"share":true}""" }
            shopPages.shared = { url -> if (url == track(KETTLE, "S2")) """{"link":"https://amzn.eu/d/synthTea"}""" else null }
            shopLinkAnswer = ShopLinkResponse(
                links = 1, unresolved = emptyList(),
                parcels = listOf(ShopLinkParcel(trackingNumber = "synth-tea", trackingUrl = SHARE_URL, carrier = "amazon-order", confidence = ShopLinkParcelConfidence.High)),
            )
        }
        assertTrue(exists(SHOP_READ_PICK))
        assertEquals(1, source.shopPages.made.single().scripts.count { it == SHOP_SHARED })
        assertNull(tick(tea))
        assertEquals(listOf(CARRIER_NUMBER, "synth-tea"), source.additions.map { it.trackingNumber })
        val byLink = source.additions.last()
        assertEquals(CarrierId.AmazonOrder, byLink.carrier)
        assertEquals(SHARE_URL, byLink.trackingUrl)
        assertEquals(listOf("https://amzn.eu/d/synthTea"), source.shopLinkReads.map { it.first })
        assertEquals(listOf<String?>("amazon.fr"), counted("shop-import-shared"))
        assertTrue(counted("shop-import-share-failed").isEmpty())
        assertTrue(source.shopImportFake.readings.isEmpty())
    }

    /**
     * The tea, added by its share link, is still to come: the next read opens its Track page again and sends what it
     * said, which the server shows among the parcel's updates, with Amazon's own number, which the server lists as the
     * parcel's delivery number; counted. Once the server holds it, a read sends the page's updates alone.
     */
    @Test
    fun aParcelAddedByItsShareLinkIsSentWhatItsTrackPageSaysAtTheNextRead() {
        ShopRead.links.clear()
        read(FakeShop.pages()) {
            shopPages.sharing = { """{"schema":1,"page":"track","understood":true,"share":true}""" }
            shopPages.shared = { url -> if (url == track(KETTLE, "S2")) """{"link":"https://amzn.eu/d/synthTea"}""" else null }
            shopLinkAnswer = ShopLinkResponse(
                links = 1, unresolved = emptyList(),
                parcels = listOf(ShopLinkParcel(trackingNumber = "synth-tea", trackingUrl = SHARE_URL, carrier = "amazon-order", confidence = ShopLinkParcelConfidence.High)),
            )
        }
        assertTrue(source.shopImportFake.readings.isEmpty())
        press(SHOP_READ_DONE)
        tap(SHOP_IMPORT_READ_NOW)
        repeat(10) { settle() }
        val byLink = source.parcels.value.single { it.trackingUrl == SHARE_URL }.id
        val (id, reading) = source.shopImportFake.readings.single()
        assertEquals(byLink, id)
        assertEquals(AMAZON_NUMBER, reading.number)
        assertEquals(1, reading.updates?.size)
        assertEquals(listOf<String?>("amazon.fr"), counted("shop-import-share-numbered"))
        assertTrue(counted("shop-import-share-read").isEmpty())

        // The server lists it as the tea's delivery number.
        source.parcels.value = source.parcels.value.map {
            if (it.id == byLink) it.copy(carrierData = CarrierData(deliveryCarrier = CarrierId.AmazonLogistics, deliveryTrackingNumber = AMAZON_NUMBER)) else it
        }
        press(SHOP_READ_DONE)
        tap(SHOP_IMPORT_READ_NOW)
        repeat(10) { settle() }
        val (again, updates) = source.shopImportFake.readings.last()
        assertEquals(2, source.shopImportFake.readings.size)
        assertEquals(byLink, again)
        assertNull(updates.number)
        assertEquals(1, updates.updates?.size)
        assertEquals(listOf<String?>("amazon.fr"), counted("shop-import-share-read"))
    }

    /**
     * The kettle's order was kept elsewhere (by the assistant, another device) under Amazon's order number, written
     * otherwise: the read gives it the number of its first package shipped, which becomes that order with its name,
     * counted, rather than a parcel beside it. The tea, the order's other package, is added by itself.
     */
    @Test
    fun anOrderKeptElsewhereUnderItsOrderNumberTakesItsShippedPackage() {
        val kept = ParcelOrder(
            id = UUID(0, 50), label = "Kettle for the office", createdAt = ParcelOrderFixtures.CREATED_AT,
            fromShop = FromShop(id = ShopId.Amazon, name = "Amazon"), shopOrder = "171 0000001 0000001",
        )
        read(FakeShop.pages()) {
            parcelOrdersClient.orders = listOf(kept)
            addedStatus = { if (it == AMAZON_NUMBER) SyncStatus.Unsupported else SyncStatus.Pending }
        }
        assertEquals(listOf(CARRIER_NUMBER, AMAZON_NUMBER), source.additions.map { it.trackingNumber })
        val numbered = source.additions.first()
        assertEquals(kept.id, numbered.order)
        assertEquals("Kettle for the office", numbered.label)
        assertNull(source.additions.last().order)
        assertEquals(listOf<String?>("amazon.fr"), counted("shop-import-numbered"))
        assertEquals(List<String?>(2) { "amazon.fr" }, counted("shop-import-auto-add"))
    }

    /** The lamp's order, kept in Peek before it shipped. */
    private val keptLamp = ParcelOrder(
        id = UUID(0, 50), label = "Lamp for the office", createdAt = ParcelOrderFixtures.CREATED_AT,
        fromShop = FromShop(id = ShopId.Amazon, name = "Amazon"), shopOrder = "171 0000004 0000004",
    )

    /**
     * The lamp's number was added by hand while its order waited in Peek: the read gives the order that parcel, counted,
     * with no other lookup or parcel made of it and none added in its place.
     */
    @Test
    fun anOrderKeptWhosePackageIsInPeekJoinsItsParcel() {
        val mine = DemoCards.parcels().first().copy(id = UUID(0, 98), trackingNumber = LAMP_NUMBER)
        read(FakeShop.pages()) {
            parcelOrdersClient.orders = listOf(keptLamp)
            parcels.value = parcels.value + mine
        }
        assertEquals(listOf(Triple(keptLamp.id, mine.id, "amazon.fr")), source.joins)
        assertEquals(listOf(CARRIER_NUMBER, AMAZON_NUMBER), source.additions.map { it.trackingNumber })
        assertTrue(source.parcelOrdersClient.orders.none { it.id == keptLamp.id })
        assertEquals(listOf<String?>("amazon.fr"), counted("shop-import-numbered"))
        assertEquals(mine.id.toString(), ShopImports(defaults).of(account, "amazon.fr")[key(LAMP, "S4")]?.parcel)
    }

    /** The lamp in Peek is followed by its share link, not by the number its Track page shows: the order joins it as it is. */
    @Test
    fun anOrderKeptWhosePackageIsFollowedByItsLinkJoinsItsParcel() {
        val mine = DemoCards.parcels().first().copy(id = UUID(0, 98), trackingNumber = "SYNTHLINK98")
        ShopImports(defaults).parcel(account, "amazon.fr", key(LAMP, "S4"), mine.id)
        read(FakeShop.pages()) {
            parcelOrdersClient.orders = listOf(keptLamp)
            parcels.value = parcels.value + mine
        }
        assertEquals(listOf(Triple(keptLamp.id, mine.id, "amazon.fr")), source.joins)
        assertTrue(source.additions.none { it.trackingNumber == LAMP_NUMBER || it.order != null })
        assertEquals(listOf<String?>("amazon.fr"), counted("shop-import-numbered"))
    }

    /** A parcel whose copy is no longer updated can't take the order's place, nor one whose note leaves no room for its. */
    @Test
    fun anOrderKeptWaitsWhereItsParcelCantTakeItsPlace() {
        val full = "x".repeat(ParcelNotes.MAX_LENGTH)
        val mine = DemoCards.parcels().first().copy(id = UUID(0, 98), trackingNumber = LAMP_NUMBER, note = full)
        read(FakeShop.pages()) {
            parcelOrdersClient.orders = listOf(keptLamp.copy(note = "Second floor"))
            parcels.value = parcels.value + mine
        }
        assertTrue(source.joins.isEmpty())
        assertTrue(source.additions.none { it.trackingNumber == LAMP_NUMBER || it.order != null })
        assertEquals(1, source.parcelOrdersClient.orders.count { it.id == keptLamp.id })
        assertTrue(counted("shop-import-numbered").isEmpty())
    }

    @Test
    fun anOrderKeptWaitsWhereItsParcelsCopyIsFrozen() {
        val mine = DemoCards.parcels().first().copy(id = UUID(0, 98), trackingNumber = LAMP_NUMBER)
        read(FakeShop.pages()) {
            parcelOrdersClient.orders = listOf(keptLamp)
            parcels.value = parcels.value + mine
            frozen = setOf(mine.id)
        }
        assertTrue(source.joins.isEmpty())
        assertTrue(source.additions.none { it.trackingNumber == LAMP_NUMBER || it.order != null })
        assertEquals(1, source.parcelOrdersClient.orders.count { it.id == keptLamp.id })
    }

    /**
     * The kettle and the tea are in one box, their Track pages showing one number: the read adds its parcel for the first and
     * keeps the second as that parcel, without another lookup, failure or count, and both show in Peek.
     */
    @Test
    fun packagesInOneBoxAreAddedByAReadAsOneParcel() {
        read(FakeShop.pages(carrierNumber = AMAZON_NUMBER))
        assertEquals(listOf(AMAZON_NUMBER), source.additions.map { it.trackingNumber })
        assertEquals("The box and the notebook's order", List<String?>(2) { "amazon.fr" }, counted("shop-import-auto-add"))
        assertTrue(shows("2 Amazon parcels added"))
        assertFalse(exists(SHOP_READ_ERROR))
        assertFalse(exists(SHOP_READ_ADD))
        for (line in listOf(kettle, tea)) {
            assertNull(tick(line))
            assertTrue(heard(line), heard(line).endsWith(localizer.text("shopImport.pick.inPeek")))
        }
        val parcel = source.parcels.value.single { it.trackingNumber == AMAZON_NUMBER }.id
        val kept = source.shopImports.of(account, "amazon.fr")
        assertEquals(listOf(parcel, parcel), listOf("S1", "S2").map { kept[key(KETTLE, it)]?.parcelId })
    }

    /** Ticked, they go in as one parcel too, and the next Add, for the notebook that couldn't be kept, doesn't send the number again. */
    @Test
    fun packagesInOneBoxAreAddedByAddAsOneParcel() {
        shownBefore()
        read(FakeShop.pages(carrierNumber = AMAZON_NUMBER)) { parcelOrdersClient.keepFailure = IOException("Offline") }
        assertEquals("Add 3 parcels", words(SHOP_READ_ADD))
        press(SHOP_READ_ADD)
        assertTrue(exists(SHOP_READ_ERROR))
        assertNull(tick(kettle))
        assertNull(tick(tea))
        assertEquals("Add 1 parcel", words(SHOP_READ_ADD))

        source.parcelOrdersClient.keepFailure = null
        press(SHOP_READ_ADD)
        assertFalse(exists(SHOP_READ))
        assertEquals(listOf(AMAZON_NUMBER), source.additions.map { it.trackingNumber })
    }

    /** A guest's box takes one of the minute's lookups. */
    @Test
    fun aGuestsPackagesInOneBoxTakeOneLookup() {
        shownBefore(GUEST_SHOP_OWNER)
        read(FakeShop.pages(carrierNumber = AMAZON_NUMBER), guest = true)
        runBlocking { repeat(5) { source.shopAddPace.next() } }
        press(SHOP_READ_ADD)
        repeat(5) { settle() }
        assertTrue(source.shopPaceWaits.isEmpty())
        assertEquals(listOf(AMAZON_NUMBER), source.additions.map { it.trackingNumber })
        assertEquals(3, source.shopImports.of(GUEST_SHOP_OWNER, "amazon.fr").size)
        assertFalse(exists(SHOP_READ))
    }

    /** The kettle's number came into Peek since the read began, as from an email: refused as followed already, the line is that parcel. */
    @Test
    fun aLineWhoseNumberCameIntoPeekMeanwhileIsThatParcel() {
        val mine = UUID(0, 98)
        read(FakeShop.pages()) { additionFailures = mapOf(CARRIER_NUMBER to DeliveryApiError.DuplicateTracking(mine)) }
        assertFalse(exists(SHOP_READ_ERROR))
        assertTrue(shows("2 Amazon parcels added"))
        assertEquals(List<String?>(2) { "amazon.fr" }, counted("shop-import-auto-add"))
        assertEquals(mine, source.shopImports.of(account, "amazon.fr")[key(KETTLE, "S1")]?.parcelId)
        assertNull(tick(kettle))
        assertFalse(exists(SHOP_READ_ADD))
    }

    @Test
    fun aLineTickedWhoseNumberCameIntoPeekMeanwhileIsThatParcel() {
        val mine = UUID(0, 98)
        shownBefore()
        read(FakeShop.pages()) { additionFailures = mapOf(CARRIER_NUMBER to DeliveryApiError.DuplicateTracking(mine)) }
        press(SHOP_READ_ADD)
        assertFalse(exists(SHOP_READ))
        assertEquals(mine, source.shopImports.of(account, "amazon.fr")[key(KETTLE, "S1")]?.parcelId)
        assertEquals(listOf(AMAZON_NUMBER), source.additions.map { it.trackingNumber })
    }

    /** The lamp's order, kept before it shipped, is in the kettle's box: it takes the number, and the kettle is its parcel. */
    @Test
    fun anOrderKeptAndAPackageInItsBoxAreOneParcel() {
        read(FakeShop.pages(carrierNumber = LAMP_NUMBER)) { parcelOrdersClient.orders = listOf(keptLamp) }
        assertEquals(listOf(LAMP_NUMBER to keptLamp.id, AMAZON_NUMBER to null), source.additions.map { it.trackingNumber to it.order })
        assertEquals(listOf<String?>("amazon.fr"), counted("shop-import-numbered"))
        assertFalse(exists(SHOP_READ_ERROR))
        val kept = source.shopImports.of(account, "amazon.fr")
        assertEquals(kept[key(LAMP, "S4")]?.parcelId, kept[key(KETTLE, "S1")]?.parcelId)
        assertNotNull(kept[key(KETTLE, "S1")]?.parcelId)
    }

    /** The shop gives no link: counted, and the read adds the tea by its number, followed from the phone. */
    @Test
    fun aShareLinkTheShopDoesntGiveIsCountedAndTheParcelAddedByItsNumber() {
        ShopRead.links.clear()
        read(FakeShop.pages()) {
            addedStatus = { if (it == AMAZON_NUMBER) SyncStatus.Unsupported else SyncStatus.Pending }
            shopPages.sharing = { """{"schema":1,"page":"track","understood":true,"share":true}""" }
            shopPages.shared = { """{"link":null}""" }
        }
        assertEquals(listOf<String?>("refused"), counted("shop-import-share-failed"))
        assertEquals(listOf(CARRIER_NUMBER, AMAZON_NUMBER), source.additions.map { it.trackingNumber })
        assertEquals(1, source.shopImportFake.readings.size)
    }

    /** The lamp in Peek, added by its number alone. */
    private val lampInPeek = DemoCards.parcels().first().copy(
        id = UUID(0, 99), trackingNumber = LAMP_NUMBER, carrier = CarrierId("speedaf"), trackingUrl = null, carrierData = null,
        markedDeliveredAt = null, archivedAt = null, trackingEvents = emptyList(),
    )

    /**
     * Reads a shop whose orders page names its packages' numbers and gives their share links, as Temu's: the packages of
     * [orders], as order to shipment and number, whose links are [links], by shipment.
     */
    private fun readNumbered(orders: List<Triple<String, String, String>>, links: Map<String, String?>, prepare: FakeDeliveries.() -> Unit = {}) {
        ShopRead.links.clear()
        val page = orders.joinToString(",", """{"schema":1,"page":"orders","understood":true,"orders":[""", "]}") { (order, shipment, number) ->
            """{"order":"$order","placed":"2026-12-10","items":["Wool socks"],"nothing":false,"packages":[{"order":"$order",""" +
                """"shipment":"$shipment","items":["Wool socks"],"status":"In transit","number":"$number","carrier":"Speedaf"}]}"""
        }
        read(mapOf(ORDERS to page)) {
            shopImportFake.offer = offer(amazon().copy(shareCarrier = "temu-order"))
            shopPages.sharing = { """{"schema":1,"page":"orders","understood":true,"share":true}""" }
            shopPages.shared = {
                val asked = shopPages.made.last().scripts.last { it.contains(SHARE_ASKED) }
                val link = links.entries.single { (shipment) -> asked.contains(""""shipment":"$shipment"""") }.value
                if (link == null) """{"link":null}""" else """{"link":"$link"}"""
            }
            prepare()
        }
    }

    /** How many share links the shop was asked for, by every read so far. */
    private fun asked() = source.shopPages.made.sumOf { page -> page.scripts.count { it.contains(SHARE_ASKED) } }

    private fun readAgain() {
        press(if (exists(SHOP_READ_DONE)) SHOP_READ_DONE else SHOP_READ_NOT_NOW)
        tap(SHOP_IMPORT_READ_NOW)
        repeat(10) { settle() }
    }

    /**
     * The read asks for each package's link, a second apart, and opens no Track page. It adds the package it finds under
     * its own number, followed by the link, and gives the parcel in Peek, added by its number alone, its link; both
     * counted. The next read asks for neither again.
     */
    @Test
    fun theLinksAnOrdersPageGivesFollowItsPackagesAndTheParcelsInPeek() {
        val links = mapOf("S1" to "https://share.temu.com/synthSocks1", "S4" to "https://share.temu.com/synthSocks4")
        readNumbered(listOf(Triple(KETTLE, "S1", "NG020000006117"), Triple(LAMP, "S4", LAMP_NUMBER)), links) {
            parcels.value = parcels.value + lampInPeek
        }
        assertEquals(listOf(ORDERS), source.shopPages.made.single().loads)
        val added = source.additions.single()
        assertEquals("NG020000006117", added.trackingNumber)
        assertEquals(CarrierId("temu-order"), added.carrier)
        assertEquals(links["S1"], added.trackingUrl)
        val moved = source.carrierRequests.single()
        assertEquals(lampInPeek.id, moved.parcelId)
        assertEquals(CarrierId("temu-order"), moved.carrier)
        assertEquals(links["S4"], moved.trackingUrl)
        assertEquals(listOf<String?>("amazon.fr"), counted("shop-import-shared"))
        assertEquals(listOf<String?>("amazon.fr"), counted("shop-import-linked"))
        assertTrue(counted("shop-import-share-failed").isEmpty())
        assertTrue(source.shopLinkReads.isEmpty())

        readAgain()
        assertEquals(2, asked())
        assertEquals(1, source.additions.size)
        assertEquals(1, source.carrierRequests.size)
    }

    /** A link Peek's server refuses: counted, and the package is added by its number, its link asked for again a day later. */
    @Test
    fun aPackageWhoseLinkTheServerRefusesIsAddedByItsNumber() {
        readNumbered(listOf(Triple(KETTLE, "S1", "NG020000006117")), mapOf("S1" to "https://share.temu.com/synthSocks1")) {
            linkFailure = DeliveryApiError.Service("Enter the tracking link")
        }
        val added = source.additions.single()
        assertEquals("NG020000006117", added.trackingNumber)
        assertNull(added.trackingUrl)
        assertFalse(added.carrier == CarrierId("temu-order"))
        assertEquals(listOf<String?>("unresolved"), counted("shop-import-share-failed"))
        assertTrue(counted("shop-import-shared").isEmpty())
        val line = source.shopImports.of(account, "amazon.fr").getValue("$KETTLE/S1/")
        assertNull(line.linkedAt)
        assertNotNull(line.triedAt)

        readAgain()
        assertEquals(1, asked())
    }

    /** A link that didn't reach the server says nothing of the link: the package waits in the list, added by no number. */
    @Test
    fun aPackageWhoseLinkDoesntReachTheServerWaitsInTheList() {
        readNumbered(listOf(Triple(KETTLE, "S1", "NG020000006117")), mapOf("S1" to "https://share.temu.com/synthSocks1")) {
            linkFailure = IOException("Offline")
        }
        assertTrue(source.additions.isEmpty())
        assertTrue(counted("shop-import-share-failed").isEmpty())
        assertEquals(ToggleableState.On, tick(shopReadPickTag("$KETTLE/S1/")))
    }

    /** A parcel in Peek whose link the shop refuses: counted, and left as it is for a day, after which a read asks again. */
    @Test
    fun aParcelInPeekWhoseLinkDoesntComeIsAskedForAgainADayLater() {
        val start = Instant.parse("2026-12-14T09:00:00Z")
        AppClock.source = { start }
        val links = mutableMapOf<String, String?>("S4" to null)
        readNumbered(listOf(Triple(LAMP, "S4", LAMP_NUMBER)), links) { parcels.value = parcels.value + lampInPeek }
        assertEquals(1, asked())
        assertEquals(listOf<String?>("refused"), counted("shop-import-share-failed"))
        assertTrue(source.carrierRequests.isEmpty())

        links["S4"] = "https://share.temu.com/synthSocks4"
        AppClock.source = { start.plus(Duration.ofHours(23)) }
        readAgain()
        assertEquals(1, asked())
        AppClock.source = { start.plus(Duration.ofHours(24)) }
        readAgain()
        assertEquals(2, asked())
        assertEquals(links["S4"], source.carrierRequests.single().trackingUrl)
        assertEquals(listOf<String?>("amazon.fr"), counted("shop-import-linked"))
    }

    /** A link Peek can't read: counted, and the tea is added by its number. */
    @Test
    fun aShareLinkPeekCantReadIsCountedAndTheParcelAddedByItsNumber() {
        ShopRead.links.clear()
        read(FakeShop.pages()) {
            shopPages.sharing = { """{"schema":1,"page":"track","understood":true,"share":true}""" }
            shopPages.shared = { """{"link":"https://amzn.eu/d/synthTea"}""" }
            shopLinkFailure = IOException("Offline")
        }
        assertEquals(listOf(CARRIER_NUMBER, AMAZON_NUMBER), source.additions.map { it.trackingNumber })
        assertEquals(listOf<String?>("unresolved"), counted("shop-import-share-failed"))
        assertTrue(counted("shop-import-shared").isEmpty())
    }

    /**
     * A number already in Peek shows that parcel's own card, held still, with the full name of what the shop says it holds
     * under its name, and says it is in Peek; Not now closes, adding nothing of the lines shown before.
     */
    @Test
    fun aNumberInPeekShowsItsParcelAndNotNowAddsNothing() {
        val parcel = DemoCards.parcels().first()
        shownBefore()
        read(FakeShop.pages(carrierNumber = parcel.trackingNumber))
        assertNull(tick(kettle))
        val line = heard(kettle)
        assertTrue(line, line.contains(parcel.label) && line.contains(KETTLE_NAME))
        assertTrue(line, line.endsWith(localizer.text("shopImport.pick.inPeek")))
        assertEquals("Add 2 parcels", words(SHOP_READ_ADD))
        press(SHOP_READ_NOT_NOW)
        assertFalse(exists(SHOP_READ))
        assertTrue(source.additions.isEmpty())
        assertTrue(counted("shop-import-add").isEmpty())
    }

    /**
     * A line the read can't add stays ticked, the others go in, and why shows under the list; Add tries it again. The
     * server still hears the read found lines to add.
     */
    @Test
    fun aLineThatCantBeAddedSaysWhy() {
        read(FakeShop.pages()) { parcelOrdersClient.keepFailure = IOException("Offline") }
        assertEquals(listOf(CARRIER_NUMBER, AMAZON_NUMBER), source.additions.map { it.trackingNumber })
        assertEquals(List<String?>(2) { "amazon.fr" }, counted("shop-import-auto-add"))
        assertTrue(exists(SHOP_READ_ERROR))
        assertTrue(shows("2 Amazon parcels added"))
        assertEquals(ToggleableState.On, tick(notebook))
        assertNull(tick(kettle))
        assertEquals("Add 1 parcel", words(SHOP_READ_ADD))
        assertEquals(listOf("amazon.fr" to ShopReadResultRequestOutcome.Read), source.shopImportFake.results)

        source.parcelOrdersClient.keepFailure = null
        press(SHOP_READ_ADD)
        assertTrue("keep Paperback notebook from Amazon 2026-12-09 ordered" in source.parcelOrdersClient.requests)
        assertEquals(listOf<String?>("amazon.fr"), counted("shop-import-add"))
        assertFalse(exists(SHOP_READ))
    }

    @Test
    fun nothingToPickSaysSo() {
        read(FakeShop.nothing())
        assertTrue(exists(SHOP_READ_NOTHING))
        assertEquals(listOf("amazon.fr" to ShopReadResultRequestOutcome.Nothing), source.shopImportFake.results)
        assertTrue(counted("shop-import-pick-shown").isEmpty())
        press(SHOP_READ_DONE)
        assertFalse(exists(SHOP_READ))
    }

    /**
     * Once every package found is in Peek (the read added three, the reader the lamp), the next read still lists them,
     * greyed, and says they are all in Peek rather than that no order is on its way; Done closes it.
     */
    @Test
    fun ordersAllInPeekAreListedAsSuch() {
        read(FakeShop.pages())
        unfoldDelivered()
        tap(SHOP_READ_ALL)
        press(SHOP_READ_ADD)
        assertEquals(listOf(CARRIER_NUMBER, AMAZON_NUMBER, LAMP_NUMBER), source.additions.map { it.trackingNumber })
        assertEquals("The shop says the lamp arrived", listOf(LAMP_NUMBER), source.addedDelivered)
        assertFalse(exists(SHOP_READ))
        // Peek follows the lamp, the last added, as delivered; the next read opens no Track page for it.
        val lampParcel = source.parcels.value.last()
        val handed = TrackingEvent(
            id = UUID.randomUUID(), packageId = lampParcel.id, stage = TrackingStage.Delivered, description = "",
            occurredAt = "2026-12-13T10:00:00Z",
        )
        source.parcels.value = source.parcels.value.dropLast(1) + lampParcel.copy(trackingEvents = listOf(handed))
        tap(SHOP_IMPORT_READ_NOW)
        repeat(10) { settle() }
        assertTrue(exists(SHOP_READ_ALL_IN_PEEK))
        assertFalse(exists(SHOP_READ_NOTHING))
        assertFalse(exists(SHOP_READ_ADD))
        for (line in listOf(kettle, tea, notebook)) {
            assertTrue(exists(line))
            assertNull(tick(line))
        }
        // The delivered lamp, in Peek, isn't listed, nor its fold.
        assertFalse(exists(lamp))
        assertFalse(exists(SHOP_READ_DELIVERED))
        assertEquals(ShopReadResultRequestOutcome.Nothing, source.shopImportFake.results.last().second)
        assertTrue(shows(localizer.text("shopImport.allInPeek.title")))
        assertEquals(listOf<String?>("amazon.fr"), counted("shop-import-pick-shown"))
        press(SHOP_READ_DONE)
        assertFalse(exists(SHOP_READ))
    }

    /** A key pressed and let go on a hardware keyboard, through the window as the system sends it. */
    private fun press(key: Int) {
        val window = compose.activity.window.decorView.parent
        val deliver = window.javaClass.getMethod("dispatchKeyFromIme", KeyEvent::class.java)
        compose.runOnUiThread {
            deliver.invoke(window, KeyEvent(0, 0, KeyEvent.ACTION_DOWN, key, 0, 0))
            deliver.invoke(window, KeyEvent(0, 0, KeyEvent.ACTION_UP, key, 0, 0))
        }
        compose.waitForIdle()
    }

    /** The sides of the control tagged [tag] where the keyboard's ring shows, looked at in its middle, 1.5 points out. */
    private fun ringed(tag: String): List<String> {
        compose.awaitFrame()
        val map = compose.onRoot().captureToImage().toPixelMap()
        val out = 1.5f * compose.activity.resources.displayMetrics.density
        val accent = PeekColors(dark = false).accent
        val box = node(tag).fetchSemanticsNode().boundsInRoot
        val sides = mapOf(
            "top" to Offset(box.center.x, box.top - out), "bottom" to Offset(box.center.x, box.bottom + out),
            "left" to Offset(box.left - out, box.center.y), "right" to Offset(box.right + out, box.center.y),
        )
        return sides.filterValues { at ->
            val pixel = map[at.x.toInt(), at.y.toInt()]
            maxOf(abs(pixel.red - accent.red), abs(pixel.green - accent.green), abs(pixel.blue - accent.blue)) < 0.04f
        }.keys.toList()
    }

    /** With a hardware keyboard, each row of the list that takes the focus has its whole ring round it. */
    @Test
    fun theKeyboardsRingGoesWholeRoundTheListsRows() {
        shownBefore()
        read(FakeShop.pages())
        for (tag in listOf(kettle, SHOP_READ_DELIVERED)) {
            node(tag).performScrollTo()
            repeat(30) { if (node(tag).fetchSemanticsNode().config.getOrNull(SemanticsProperties.Focused) != true) press(KeyEvent.KEYCODE_TAB) }
            assertEquals(tag, listOf("top", "bottom", "left", "right"), ringed(tag))
        }
    }

    /**
     * A package the orders page says was delivered joins the list once it shows, not ticked: the list counts once, and what
     * the reader waited for is told without that package's page.
     */
    @Test
    fun aDeliveredPackageJoinsTheListOnceItShows() {
        shownBefore()
        val pages = FakeShop.pages()
        val arrived = """"status":"Delivered 4 December""""
        read(pages + (ORDERS to pages.getValue(ORDERS).replace(arrived, """$arrived,"stage":"delivered"""")))
        assertEquals(listOf(track(KETTLE, "S1"), track(KETTLE, "S2"), track(LAMP, "S4")), source.shopPages.made.single().loads.drop(1))
        assertTrue(counted("shop-import-read-time").single()!!.endsWith(" 1 2 0"))
        assertEquals(listOf<String?>("amazon.fr"), counted("shop-import-pick-shown"))
        assertEquals(ToggleableState.On, tick(kettle))
        unfoldDelivered()
        assertEquals(ToggleableState.Off, tick(lamp))
        press(SHOP_READ_ADD)
        assertEquals(listOf(CARRIER_NUMBER, AMAZON_NUMBER), source.additions.map { it.trackingNumber })
    }

    /** Takes the parcels of [numbers] out of Peek for good, as Delete permanently does. */
    private fun delete(vararg numbers: String) {
        source.parcels.value = source.parcels.value.filterNot { it.trackingNumber in numbers }
        settle()
    }

    /**
     * The tea and the kettle, added by a read, then deleted for good: the site's row and the next read list them again,
     * not ticked and not in Peek, and add neither by itself; ticked, one is added and is in Peek like any other.
     */
    @Test
    fun aParcelDeletedFromPeekIsOfferedAgainAndNotAddedByItself() {
        read(FakeShop.pages())
        press(SHOP_READ_DONE)
        delete(CARRIER_NUMBER, AMAZON_NUMBER)

        tap(shopImportSiteOpenTag("amazon.fr"))
        assertEquals("The kept list is shown", 1, source.shopPages.made.size)
        for (line in listOf(kettle, tea)) assertEquals(ToggleableState.Off, tick(line))
        assertNull(tick(notebook))
        press(SHOP_READ_DONE)

        tap(SHOP_IMPORT_READ_NOW)
        repeat(10) { settle() }
        assertTrue(exists(SHOP_READ_PICK))
        assertTrue(shows(localizer.text("shopImport.pick.title")))
        for (line in listOf(kettle, tea)) {
            assertEquals(ToggleableState.Off, tick(line))
            assertFalse(heard(line), heard(line).endsWith(localizer.text("shopImport.pick.inPeek")))
        }
        assertEquals(3, counted("shop-import-auto-add").size)
        assertEquals(2, source.additions.size)

        tap(tea)
        assertEquals("Add 1 parcel", words(SHOP_READ_ADD))
        press(SHOP_READ_ADD)
        assertEquals(listOf(CARRIER_NUMBER, AMAZON_NUMBER, AMAZON_NUMBER), source.additions.map { it.trackingNumber })
        assertEquals(listOf<String?>("amazon.fr"), counted("shop-import-add"))
        tap(SHOP_IMPORT_READ_NOW)
        repeat(10) { settle() }
        assertNull(tick(tea))
        assertTrue(heard(tea).endsWith(localizer.text("shopImport.pick.inPeek")))
        assertEquals(ToggleableState.Off, tick(kettle))
        assertEquals(3, counted("shop-import-auto-add").size)
    }

    /** With nothing left but the parcels deleted, the list offers them and doesn't say that all is in Peek; one archived is. */
    @Test
    fun onlyDeletedParcelsLeftArentAllInPeek() {
        val pages = FakeShop.pages()
        read(pages) { shopImports.saw(account, "amazon.fr", setOf(key(LAMP, "S4"))) }
        unfoldDelivered()
        tap(SHOP_READ_ALL)
        press(SHOP_READ_ADD)
        source.parcels.value = source.parcels.value.map { if (it.trackingNumber == CARRIER_NUMBER) it.copy(archivedAt = "2026-12-14T10:00:00Z") else it }
        delete(LAMP_NUMBER)

        tap(SHOP_IMPORT_READ_NOW)
        repeat(10) { settle() }
        assertTrue(exists(SHOP_READ_PICK))
        assertFalse(exists(SHOP_READ_ALL_IN_PEEK))
        assertFalse(shows(localizer.text("shopImport.allInPeek.title")))
        assertNull("Archived", tick(kettle))
        unfoldDelivered()
        assertEquals(ToggleableState.Off, tick(lamp))
        assertEquals(ShopReadResultRequestOutcome.Read, source.shopImportFake.results.last().second)
        press(SHOP_READ_DONE)
    }

    /** While the parcels aren't read, or only the list this phone saved shows, a line added stays in Peek. */
    @Test
    fun aParcelMissingFromAListThatIsntWholeIsntDeleted() {
        read(FakeShop.pages())
        press(SHOP_READ_DONE)
        source.listIsWhole = false
        delete(CARRIER_NUMBER, AMAZON_NUMBER)
        tap(shopImportSiteOpenTag("amazon.fr"))
        for (line in listOf(kettle, tea)) {
            assertNull(tick(line))
            assertTrue(heard(line).endsWith(localizer.text("shopImport.pick.inPeek")))
        }
    }

    /** A package whose number came into Peek by hand, once deleted, isn't added by the next read either. */
    @Test
    fun aParcelAddedByHandAndDeletedIsntAddedByAReadEither() {
        val mine = DemoCards.parcels().first().copy(id = UUID(0, 98), trackingNumber = CARRIER_NUMBER)
        read(FakeShop.pages()) { parcels.value = parcels.value + mine }
        assertNull(tick(kettle))
        assertEquals(listOf(AMAZON_NUMBER), source.additions.map { it.trackingNumber })
        press(SHOP_READ_DONE)
        delete(CARRIER_NUMBER)
        tap(SHOP_IMPORT_READ_NOW)
        repeat(10) { settle() }
        assertEquals(ToggleableState.Off, tick(kettle))
        assertEquals(listOf(AMAZON_NUMBER), source.additions.map { it.trackingNumber })
    }

    /**
     * An order kept before it shipped, whose first package was deleted once delivered: the next one, new to the reader, is
     * added by itself, and the deleted one isn't.
     */
    @Test
    fun thePackageThatShipsAfterADeletedOneArrivedIsAddedByItself() {
        with(ShopImports(defaults)) {
            order(account, "amazon.fr", "$KETTLE/", UUID(0, 96))
            parcel(account, "amazon.fr", key(KETTLE, "S1"), UUID(0, 97))
            saw(account, "amazon.fr", setOf("$KETTLE/", key(KETTLE, "S1")))
        }
        val pages = FakeShop.pages()
        val delivered = pages.getValue(track(KETTLE, "S1")).replace(""""stage":"in_transit"""", """"stage":"delivered"""")
        read(pages + (track(KETTLE, "S1") to delivered))
        assertEquals(listOf(AMAZON_NUMBER), source.additions.map { it.trackingNumber })
        assertNull(tick(tea))
        unfoldDelivered()
        assertEquals(ToggleableState.Off, tick(kettle))
    }

    /**
     * An orders page the reader doesn't understand is read again, in case the shop is still building it, and fails once
     * its time is up; Try again reads afresh.
     */
    @Test
    fun aPageTheReaderDoesntUnderstandFails() {
        read(mapOf(ORDERS to FakeShop.NOT_UNDERSTOOD))
        assertTrue(exists(SHOP_READ_READING))
        assertTrue(source.shopImportFake.results.isEmpty())
        waitOutThePage()
        assertTrue(exists(SHOP_READ_FAILED))
        assertEquals(listOf("amazon.fr" to ShopReadResultRequestOutcome.NotUnderstood), source.shopImportFake.results)
        val page = source.shopPages.made.single()
        assertEquals(listOf(ORDERS), page.loads)
        assertTrue(page.scripts.size > 1)
        press(SHOP_READ_AGAIN)
        waitOutThePage()
        assertEquals(2, source.shopPages.made.size)
        assertTrue(exists(SHOP_READ_FAILED))
        assertEquals(2, source.shopImportFake.results.size)
    }

    /**
     * A shop that builds its orders page once it has loaded (AliExpress) has no orders to read at first: the read reads
     * the page again every half second, without loading it again, and goes on once the orders are there.
     */
    @Test
    fun aPageThatBuildsItselfIsReadAgainUntilUnderstood() {
        val pages = FakeShop.pages()
        // The orders show from the page's third read on.
        read({ url -> if (url == ORDERS && source.shopPages.made.first().scripts.size < 3) FakeShop.NOT_UNDERSTOOD else pages[url] })
        assertTrue(exists(SHOP_READ_PICK))
        assertEquals(listOf("amazon.fr" to ShopReadResultRequestOutcome.Read), source.shopImportFake.results)
        val page = source.shopPages.made.single()
        assertEquals(listOf(ORDERS, track(KETTLE, "S1"), track(KETTLE, "S2"), track(LAMP, "S4")), page.loads)
        // Three reads of the orders, then one of each Track page, and one asking for the share link of the package Amazon
        // delivers itself: the reader answers that it can't, so the read asks no more.
        assertEquals(7, page.scripts.size)
    }

    /** A page kept loading, by a picture that never comes, is read as it stands after eight seconds. */
    @Test
    fun aPageStillLoadingIsReadAsItStands() {
        read(FakeShop.pages()) { shopPages.unfinished = setOf(ORDERS) }
        repeat(5) { settle() }
        assertTrue(exists(SHOP_READ_PICK))
        assertEquals(listOf("amazon.fr" to ShopReadResultRequestOutcome.Read), source.shopImportFake.results)
        val page = source.shopPages.made.single()
        assertEquals(1, page.loads.count { it == ORDERS })
        assertTrue("document.readyState" in page.scripts.first())
    }

    /** One that shows no orders yet as it loads may be about to: it is read again, and says what it is once its time is up. */
    @Test
    fun aPageStillLoadingWithoutOrdersWaitsForThem() {
        read(mapOf(ORDERS to FakeShop.NO_ORDERS)) { shopPages.unfinished = setOf(ORDERS) }
        repeat(5) { settle() }
        assertTrue(exists(SHOP_READ_READING))
        waitOutThePage()
        assertFalse(exists(SHOP_READ_FAILED))
        assertEquals(listOf("amazon.fr" to ShopReadResultRequestOutcome.Nothing), source.shopImportFake.results)
    }

    /** A page still loading with its time up that the reader doesn't recognise says how it is built, and where it was slow. */
    @Test
    fun aPageThatNeverLoadsFailsAsSlow() {
        read(mapOf(ORDERS to OTHER_PAGE)) { shopPages.unfinished = setOf(ORDERS) }
        waitOutThePage()
        assertTrue(exists(SHOP_READ_FAILED))
        val report = source.shopImportFake.reports.single()
        assertEquals(ShopReadResultRequestOutcome.Failed, report.outcome)
        assertEquals(ShopReadFailure(ShopReadFailureReason.Slow, host = "www.amazon.fr"), report.failure)
        assertEquals(43, report.census?.elements)
    }

    /** A page that never came says so, with nothing of a page. */
    @Test
    fun aPageThatNeverComesFailsAsSlow() {
        read(emptyMap<String, String>())
        waitOutThePage()
        val report = source.shopImportFake.reports.single()
        assertEquals(ShopReadFailure(ShopReadFailureReason.Slow), report.failure)
        assertNull(report.census)
    }

    /** Sent off the shop's site, or without a connection, the read ends at once and says which. */
    @Test
    fun aPageThatDoesntComeEndsTheReadAtOnce() {
        listOf(
            ShopReadFailure(ShopReadFailureReason.OffSite, host = "login.example"),
            ShopReadFailure(ShopReadFailureReason.Network, code = -2),
        ).let { failures ->
            read(emptyMap<String, String>()) { shopPages.failures = mapOf(ORDERS to failures[0]) }
            assertTrue(exists(SHOP_READ_FAILED))
            source.shopPages.failures = mapOf(ORDERS to failures[1])
            press(SHOP_READ_AGAIN)
            repeat(2) { settle() }
            assertTrue(exists(SHOP_READ_FAILED))
            assertEquals(failures, source.shopImportFake.reports.map { it.failure })
            assertTrue(source.shopImportFake.reports.all { it.outcome == ShopReadResultRequestOutcome.Failed && it.census == null })
        }
    }

    /** A page the shop answers with an error fails, with its status and how it is built. */
    @Test
    fun anErrorPageSaysHowItIsBuilt() {
        val broken = ShopReadFailure(ShopReadFailureReason.Http, status = 503)
        read(mapOf(ORDERS to OTHER_PAGE)) { shopPages.failures = mapOf(ORDERS to broken) }
        assertTrue(exists(SHOP_READ_FAILED))
        val report = source.shopImportFake.reports.single()
        assertEquals(broken, report.failure)
        assertEquals(43, report.census?.elements)
    }

    /** An error page that is the shop's check hands over to the sign-in frame, as any check does. */
    @Test
    fun anErrorPageThatIsACheckHandsOverToTheSignInFrame() {
        read({ url -> if (source.shopPages.made.size == 1 && url == ORDERS) FakeShop.CHECK else null }) {
            shopPages.failures = mapOf(ORDERS to ShopReadFailure(ShopReadFailureReason.Http, status = 503))
        }
        val report = source.shopImportFake.reports.single()
        assertEquals(ShopReadResultRequestOutcome.Check, report.outcome)
        assertNull(report.failure)
        assertTrue(exists(SHOP_SIGN_IN))
    }

    /**
     * Orders the shop refuses (403) are its check, for the reader alone to answer: the sign-in frame opens on the shop's
     * own page with the check's line, counted once as a check, and connects nothing while it is refused. Answered, the
     * site is read again.
     */
    @Test
    fun ordersTheShopRefusesOpenItsOwnPageForTheReaderToAnswer() {
        refusedAtFirst()
        assertEquals(1, source.shopImportFake.reports.size)
        val report = source.shopImportFake.reports.single()
        assertEquals(ShopReadResultRequestOutcome.Check, report.outcome)
        assertNull(report.failure)
        assertFalse(exists(SHOP_READ_FAILED))
        assertTrue(exists(SHOP_SIGN_IN))
        assertEquals(localizer.text("shopImport.checkLine", mapOf("shop" to "Amazon")), words(SHOP_SIGN_IN_LINE))
        val frame = source.shopPages.made.last()
        assertEquals(listOf(ORDERS), frame.loads)
        assertEquals(listOf<String?>("amazon.fr"), counted("shop-import-check-shown"))
        compose.runOnUiThread { frame.events.at(ORDERS, error = true) }
        settle()
        assertEquals(1, counted("shop-import-check-shown").size)
        assertTrue(counted("shop-import-connected").isEmpty())
        assertEquals(ShopConnection.State.Check, ShopConnections(defaults).connections(account).single().state)

        answer(frame, FakeShop.pages())
        assertFalse(exists(SHOP_SIGN_IN))
        assertEquals(listOf<String?>("amazon.fr"), counted("shop-import-connected"))
        assertTrue(exists(SHOP_READ_PICK))
        assertEquals(ShopConnection.State.Connected, ShopConnections(defaults).connections(account).single().state)
        assertEquals(listOf(ShopReadResultRequestOutcome.Check, ShopReadResultRequestOutcome.Read), source.shopImportFake.reports.map { it.outcome })
    }

    /**
     * Refused again right after the reader answered it, the read says it failed, with the refusal, rather than show the
     * same page again and again; Try again is the reader's to ask for it.
     */
    @Test
    fun ordersRefusedAgainAfterTheReadersAnswerFail() {
        refusedAtFirst()
        val refused = source.shopPages.failures
        answer(source.shopPages.made.last(), FakeShop.pages(), then = refused)
        assertFalse(exists(SHOP_SIGN_IN))
        assertTrue(exists(SHOP_READ_FAILED))
        assertEquals(3, source.shopPages.made.size)
        val report = source.shopImportFake.reports.last()
        assertEquals(ShopReadResultRequestOutcome.Failed, report.outcome)
        assertEquals(refused[ORDERS], report.failure)

        press(SHOP_READ_AGAIN)
        repeat(3) { settle() }
        assertTrue(exists(SHOP_SIGN_IN))
        assertEquals(ShopReadResultRequestOutcome.Check, source.shopImportFake.reports.last().outcome)
    }

    /** Opened for the check a read ran into, the frame's orders shown at once answered it: refused again, the read fails. */
    @Test
    fun ordersRefusedAgainFailWhereTheFrameMetNoRefusal() {
        val refused = mapOf(ORDERS to ShopReadFailure(ShopReadFailureReason.Http, status = 403))
        answered = mapOf(ORDERS to FakeShop.NO_ORDERS)
        read({ answered[it] }) {
            shopPages.failures = refused
            // The frame's page is the second made, the only one the shop doesn't refuse.
            shopPages.refuses = { it != 2 }
        }
        repeat(10) { settle() }
        assertEquals(3, source.shopPages.made.size)
        assertFalse(exists(SHOP_SIGN_IN))
        assertTrue(exists(SHOP_READ_FAILED))
        assertTrue(counted("shop-import-check-shown").isEmpty())
        assertEquals(listOf(ShopReadResultRequestOutcome.Check, ShopReadResultRequestOutcome.Failed), source.shopImportFake.reports.map { it.outcome })
    }

    /**
     * A check the rules know that comes back right after the frame showed the orders without it fails the read too:
     * nothing opens or is read again until the reader asks.
     */
    @Test
    fun aCheckTheFrameNeverShowsFailsTheNextRead() {
        read({ url -> if (url != ORDERS) null else if (source.shopPages.made.size == 2) FakeShop.NO_ORDERS else FakeShop.CHECK })
        assertTheCheckIsntAnsweredAgain()
    }

    /** So does one on a Track page, which the frame never opens: it starts at the orders. */
    @Test
    fun aCheckOnATrackPageFailsTheNextRead() {
        val pages = FakeShop.pages()
        read({ url -> if (url == ORDERS) pages[url] else FakeShop.CHECK })
        assertTheCheckIsntAnsweredAgain()
    }

    private fun assertTheCheckIsntAnsweredAgain() {
        repeat(10) { settle() }
        assertEquals(3, source.shopPages.made.size)
        assertFalse(exists(SHOP_SIGN_IN))
        assertTrue(exists(SHOP_READ_FAILED))
        assertEquals(listOf(ShopReadResultRequestOutcome.Check, ShopReadResultRequestOutcome.Failed), source.shopImportFake.reports.map { it.outcome })
    }

    /** What the shop's pages answer in the tests of a refusal, from the reader's answer on. */
    private var answered: Map<String, String> = emptyMap()

    /** Amazon's orders refused (403), on a page the shop reader doesn't know. */
    private fun refusedAtFirst() {
        answered = mapOf(ORDERS to OTHER_PAGE)
        read({ answered[it] }) { shopPages.failures = mapOf(ORDERS to ShopReadFailure(ShopReadFailureReason.Http, status = 403)) }
    }

    /** The reader answers the shop's check in [frame], whose orders then load as [pages] says; the next page made meets [then]. */
    private fun answer(frame: FakeShopWebPage, pages: Map<String, String>, then: Map<String, ShopReadFailure> = emptyMap()) {
        answered = if (then.isEmpty()) pages else pages + (ORDERS to FakeShop.NO_ORDERS)
        frame.failure = null
        source.shopPages.failures = then
        compose.runOnUiThread { frame.events.at(ORDERS, error = false) }
        repeat(10) { settle() }
    }

    /**
     * Signed out, the read hands over to the sign-in frame, on the orders page; back in, the site stays connected with
     * its background reading as it was, and it reads again.
     */
    @Test
    fun aSignInPageHandsOverToTheSignInFrame() {
        // The read's page is signed out; the frame's loads nothing until the test says where it is, and its orders are
        // the reader's once the reader is back in.
        var back = false
        read({ url ->
            when {
                source.shopPages.made.size == 1 && url == ORDERS -> FakeShop.SIGN_IN
                back && source.shopPages.made.size == 2 && url == ORDERS -> FakeShop.NO_ORDERS
                else -> null
            }
        })
        assertEquals(listOf("amazon.fr" to ShopReadResultRequestOutcome.SignedOut), source.shopImportFake.results)
        assertTrue(exists(SHOP_SIGN_IN))
        assertFalse(exists(SHOP_READ_PICK))
        val frame = source.shopPages.made.last()
        assertEquals(listOf(ORDERS), frame.loads)
        back = true
        compose.runOnUiThread { frame.events.at(ORDERS, error = false) }
        repeat(3) { settle() }
        assertFalse(exists(SHOP_SIGN_IN))
        assertTrue(ShopConnections(defaults).connections(account).single().background)
        assertTrue(exists(SHOP_READ_READING))
        assertEquals(3, source.shopPages.made.size)
    }

    /** A check only the reader answers opens the frame on it too. */
    @Test
    fun aCheckHandsOverToTheSignInFrame() {
        read({ url -> if (source.shopPages.made.size == 1 && url == ORDERS) FakeShop.CHECK else null })
        assertEquals(listOf("amazon.fr" to ShopReadResultRequestOutcome.Check), source.shopImportFake.results)
        assertTrue(exists(SHOP_SIGN_IN))
    }

    /**
     * A read keeps what it found, and the site's row shows that list again at once, counted, against what Peek holds now:
     * no page, no read, no word to the server; the pick list counts as shown, as on the iPhone. Read again, counted as Read now,
     * reads the site afresh.
     */
    @Test
    fun theSitesRowShowsItsLastListWithoutReading() {
        read(FakeShop.pages())
        val kept = source.shopImports.kept(account, "amazon.fr")
        assertNotNull(kept)
        assertEquals(3, kept!!.readings.size)
        press(SHOP_READ_DONE)
        assertFalse(exists(SHOP_READ))

        tap(shopImportSiteOpenTag("amazon.fr"))
        assertEquals(listOf<String?>("amazon.fr"), counted("shop-import-site-open"))
        assertTrue(exists(SHOP_READ_PICK))
        assertEquals(1, source.shopPages.made.size)
        assertEquals(1, source.shopImportFake.results.size)
        assertEquals(listOf<String?>("amazon.fr", "amazon.fr"), counted("shop-import-pick-shown"))
        assertTrue(words(SHOP_READ_KEPT).orEmpty().startsWith("Read "))
        assertFalse(exists(SHOP_READ_SEND_OFFER))
        // The kettle the read added is in Peek; a list shown again adds nothing by itself.
        assertNull(tick(kettle))
        unfoldDelivered()
        assertEquals(ToggleableState.Off, tick(lamp))
        assertTrue(shows(localizer.text("shopImport.pick.title")))
        assertEquals(3, counted("shop-import-auto-add").size)

        tap(SHOP_READ_AGAIN_KEPT)
        repeat(10) { settle() }
        assertEquals(listOf<String?>("amazon", "amazon.fr"), counted("shop-import-read-now"))
        assertEquals(2, source.shopPages.made.size)
        assertEquals(2, source.shopImportFake.results.size)
        assertTrue(exists(SHOP_READ_PICK))
        assertFalse(exists(SHOP_READ_KEPT))
    }

    /**
     * What was added since the list was kept shows in Peek, each as it stands there: the kettle as its parcel, the
     * notebook as the order kept for it. Disconnecting the site forgets the list, and its row then reads.
     */
    @Test
    fun aKeptListShowsWhatWasAddedSinceAndGoesWithTheSite() {
        read(FakeShop.pages())
        press(SHOP_READ_DONE)
        assertFalse(exists(SHOP_READ))

        tap(shopImportSiteOpenTag("amazon.fr"))
        assertEquals(1, source.shopPages.made.size)
        assertTrue(exists(SHOP_READ_PICK))
        assertNull(tick(kettle))
        assertTrue(heard(kettle), heard(kettle).startsWith("La Poste / Colissimo") && heard(kettle).endsWith(localizer.text("shopImport.pick.inPeek")))
        // The notebook's card is its order's: the order's day and status, not the shop's line.
        assertEquals("Amazon, ordered Wed 9 Dec, Paperback notebook, Waiting for Amazon to ship, ${localizer.text("shopImport.pick.inPeek")}", heard(notebook))
        unfoldDelivered()
        assertEquals(ToggleableState.Off, tick(lamp))
        press(SHOP_READ_DONE)

        tap(shopImportSiteMenuTag("amazon.fr"))
        press(SHOP_IMPORT_SITE_DISCONNECT)
        press(SHOP_IMPORT_DISCONNECT_CONFIRM)
        assertNull(source.shopImports.kept(account, "amazon.fr"))
    }

    /**
     * A read gives a parcel it finds in Peek the shop's name where it names none, counted, and leaves its note: once on this
     * device, and again with the next read where it didn't reach the server.
     */
    @Test
    fun aReadDescribesTheParcelsItFindsInPeekOnce() {
        val parcel = DemoCards.parcels().first { it.fromShop == null }
        shownBefore()
        read(FakeShop.pages(carrierNumber = parcel.trackingNumber)) { describeFailure = IOException("Offline") }
        assertTrue(source.descriptions.isEmpty())
        assertTrue(counted("shop-import-described").isEmpty())
        press(SHOP_READ_NOT_NOW)

        source.describeFailure = null
        tap(SHOP_IMPORT_READ_NOW)
        repeat(10) { settle() }
        assertEquals(listOf(Triple<UUID, String?, String?>(parcel.id, "Amazon", null)), source.descriptions)
        assertEquals(listOf<String?>("amazon.fr"), counted("shop-import-described"))
        press(SHOP_READ_NOT_NOW)

        tap(SHOP_IMPORT_READ_NOW)
        repeat(10) { settle() }
        assertEquals(1, source.descriptions.size)
    }

    /**
     * A parcel a read adds is described as it goes in: the shop is named on the kettle's and the tea's, whose names are
     * their items cut short, and their notes stay empty; an order kept without a number isn't a parcel to describe.
     */
    @Test
    fun aParcelAddedByAReadIsDescribedAsItGoesIn() {
        read(FakeShop.pages())
        val kettleParcel = source.parcels.value.single { it.trackingNumber == CARRIER_NUMBER }
        val teaParcel = source.parcels.value.single { it.trackingNumber == AMAZON_NUMBER }
        assertEquals(
            listOf(Triple<UUID, String?, String?>(kettleParcel.id, "Amazon", null), Triple<UUID, String?, String?>(teaParcel.id, "Amazon", null)),
            source.descriptions,
        )
        assertEquals(listOf<String?>("amazon.fr", "amazon.fr"), counted("shop-import-described"))
    }
}
