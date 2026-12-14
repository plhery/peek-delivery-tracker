package com.plhery.peekdeliverytracker.ui.settings

import androidx.activity.ComponentActivity
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.test.SemanticsNodeInteraction
import androidx.compose.ui.test.hasTestTag
import androidx.compose.ui.test.junit4.v2.createAndroidComposeRule
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.core.AppClock
import com.plhery.peekdeliverytracker.core.AppLanguage
import com.plhery.peekdeliverytracker.core.AuthUser
import com.plhery.peekdeliverytracker.core.AuthenticationState
import com.plhery.peekdeliverytracker.core.Localizer
import com.plhery.peekdeliverytracker.core.ShopConnections
import com.plhery.peekdeliverytracker.core.ShopImports
import com.plhery.peekdeliverytracker.core.api.ShopReadResultRequestOutcome
import com.plhery.peekdeliverytracker.core.shopProfile
import com.plhery.peekdeliverytracker.ui.PHONE
import com.plhery.peekdeliverytracker.ui.RootHost
import com.plhery.peekdeliverytracker.ui.deliveries.DemoCards
import com.plhery.peekdeliverytracker.ui.deliveries.FakeDeliveries
import com.plhery.peekdeliverytracker.ui.deliveries.GUEST_SHOP_OWNER
import com.plhery.peekdeliverytracker.ui.deliveries.LIST_SHOP_FOUND
import com.plhery.peekdeliverytracker.ui.deliveries.MemoryDefaults
import com.plhery.peekdeliverytracker.ui.deliveries.waitsForMaps
import com.plhery.peekdeliverytracker.ui.settings.FakeShop.AMAZON_NUMBER
import com.plhery.peekdeliverytracker.ui.settings.FakeShop.CARRIER_NUMBER
import com.plhery.peekdeliverytracker.ui.settings.FakeShop.KETTLE
import com.plhery.peekdeliverytracker.ui.settings.FakeShop.LAMP
import com.plhery.peekdeliverytracker.ui.settings.FakeShop.NOTEBOOK
import com.plhery.peekdeliverytracker.ui.settings.FakeShop.ORDERS
import com.plhery.peekdeliverytracker.ui.settings.FakeShop.key
import com.plhery.peekdeliverytracker.ui.settings.FakeShop.track
import com.plhery.peekdeliverytracker.ui.settings.ShopImportFixtures.offer
import java.time.Duration
import java.util.UUID
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * Import from shops' read on opening, against a local fake shop ([FakeShop]): as Peek comes to the front, a site
 * connected on this device and not read for 30 minutes is read out of sight under the parcel list, and the server hears
 * how it went. The packages it found that the reader wasn't shown wait in one line at the top of the list, counted as
 * it shows; Review opens their pick list, counted, and the line goes. The lines shown are kept, so a later read doesn't
 * tell of them again. A site read lately isn't read.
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

    /** amazon.fr connected [ago] ago and not read since, its pages the fake shop's; then Peek opened on the parcel list. */
    private fun open(ago: Duration = Duration.ofHours(1), guest: Boolean = false, prepare: FakeDeliveries.() -> Unit = {}) {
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
        compose.waitsForMaps()
        compose.setContent { RootHost(state = state, dark = false, source = source) }
        // Each page loads and is read on the main thread's next turns.
        repeat(10) { settle() }
    }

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

    @Test
    fun aSiteDueIsReadOnOpeningAndWhatItFoundWaitsInOneLine() {
        open()
        // Its orders, then their Track pages, in a page of the reader's web data for amazon.fr, with nothing over the list.
        val page = source.shopPages.made.single()
        assertEquals(shopProfile(account, "amazon.fr"), page.profile)
        assertEquals(listOf(ORDERS, track(KETTLE, "S1"), track(KETTLE, "S2"), track(LAMP, "S4")), page.loads)
        assertEquals(1, page.torn)
        assertEquals(listOf("amazon.fr" to ShopReadResultRequestOutcome.Read), source.shopImportFake.results)
        assertNotNull(ShopConnections(defaults).connections(account).single().read)
        assertFalse(exists(SHOP_READ))

        assertEquals("4 new Amazon packages, ${localizer.text("shopImport.review")}", words(LIST_SHOP_FOUND))
        assertEquals(listOf<String?>("amazon"), counted("shop-import-found-shown"))

        tap(LIST_SHOP_FOUND)
        assertEquals(listOf<String?>("amazon"), counted("shop-import-found-review"))
        assertTrue(exists(SHOP_READ_PICK))
        assertEquals(listOf<String?>("amazon.fr"), counted("shop-import-pick-shown"))
        press(SHOP_READ_NOT_NOW)
        assertFalse(exists(SHOP_READ))
        assertFalse(exists(LIST_SHOP_FOUND))
        assertTrue(source.additions.isEmpty())
        assertEquals(lines, ShopImports(defaults).seen(account, "amazon.fr"))
    }

    /** A guest's site due is read on opening as an account's is, in the guest owner's web data and under its lines. */
    @Test
    fun aGuestsSiteDueIsReadOnOpening() {
        open(guest = true)
        val page = source.shopPages.made.single()
        assertEquals(shopProfile(GUEST_SHOP_OWNER, "amazon.fr"), page.profile)
        assertEquals(listOf("amazon.fr" to ShopReadResultRequestOutcome.Read), source.shopImportFake.results)
        assertNotNull(ShopConnections(defaults).connections(GUEST_SHOP_OWNER).single().read)
        assertEquals("4 new Amazon packages, ${localizer.text("shopImport.review")}", words(LIST_SHOP_FOUND))
        assertEquals(listOf<String?>("amazon"), counted("shop-import-found-shown"))

        tap(LIST_SHOP_FOUND)
        press(SHOP_READ_NOT_NOW)
        assertEquals(lines, ShopImports(defaults).seen(GUEST_SHOP_OWNER, "amazon.fr"))
        assertTrue(ShopImports(defaults).seen(account, "amazon.fr").isEmpty())
    }

    /** Add on a find's pick list adds what is ticked, as from Settings, and the list closes. */
    @Test
    fun addOnAFindsPickListAddsWhatIsTicked() {
        open()
        tap(LIST_SHOP_FOUND)
        press(SHOP_READ_ADD)
        assertEquals(listOf<String?>("amazon.fr"), counted("shop-import-add"))
        assertEquals(listOf(CARRIER_NUMBER, AMAZON_NUMBER), source.additions.map { it.trackingNumber })
        assertEquals(listOf<String?>("amazon.fr", "amazon.fr"), source.shopSites)
        assertFalse(exists(SHOP_READ))
        assertFalse(exists(LIST_SHOP_FOUND))
    }

    /** Packages the reader was shown before make no line, though the site is read. */
    @Test
    fun packagesShownBeforeMakeNoLine() {
        ShopImports(defaults).saw(account, "amazon.fr", lines)
        open()
        assertEquals(listOf("amazon.fr" to ShopReadResultRequestOutcome.Read), source.shopImportFake.results)
        assertFalse(exists(LIST_SHOP_FOUND))
        assertTrue(counted("shop-import-found-shown").isEmpty())
    }

    @Test
    fun aSiteReadLatelyIsNotRead() {
        open(ago = Duration.ofMinutes(10))
        assertTrue(source.shopPages.made.isEmpty())
        assertTrue(source.shopImportFake.results.isEmpty())
        assertFalse(exists(LIST_SHOP_FOUND))
    }
}
