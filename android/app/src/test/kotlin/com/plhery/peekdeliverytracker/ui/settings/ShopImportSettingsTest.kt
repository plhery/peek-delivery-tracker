package com.plhery.peekdeliverytracker.ui.settings

import androidx.activity.ComponentActivity
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.state.ToggleableState
import androidx.compose.ui.test.SemanticsNodeInteraction
import androidx.compose.ui.test.hasTestTag
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.v2.createAndroidComposeRule
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.core.AppLanguage
import com.plhery.peekdeliverytracker.core.AuthUser
import com.plhery.peekdeliverytracker.core.AuthenticationState
import com.plhery.peekdeliverytracker.core.Localizer
import com.plhery.peekdeliverytracker.core.ShopConnection
import com.plhery.peekdeliverytracker.core.ShopConnections
import com.plhery.peekdeliverytracker.core.ShopImportWishes
import com.plhery.peekdeliverytracker.core.UserDefaults
import com.plhery.peekdeliverytracker.core.shopProfile
import com.plhery.peekdeliverytracker.ui.PHONE
import com.plhery.peekdeliverytracker.ui.RootHost
import com.plhery.peekdeliverytracker.ui.deliveries.DeliveriesState
import com.plhery.peekdeliverytracker.ui.deliveries.DemoCards
import com.plhery.peekdeliverytracker.ui.deliveries.FakeDeliveries
import com.plhery.peekdeliverytracker.ui.deliveries.LocalDeliveriesState
import com.plhery.peekdeliverytracker.ui.deliveries.MemoryDefaults
import com.plhery.peekdeliverytracker.ui.deliveries.waitsForMaps
import com.plhery.peekdeliverytracker.ui.settings.ShopImportFixtures.amazon
import com.plhery.peekdeliverytracker.ui.settings.ShopImportFixtures.offer
import java.io.IOException
import java.util.UUID
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * Settings' "Import from shops": its row, marked Beta, only for an account the server opens it to (its 404 otherwise,
 * not asked again until the app starts again); the shops page with Amazon to connect or paused and the shops to come,
 * each wished for once on this device; and Amazon's page before the sign-in, with the sites open and the background
 * reading off until ticked. Each is counted.
 */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = PHONE)
class ShopImportSettingsTest {
    @get:Rule
    val compose = createAndroidComposeRule<ComponentActivity>()

    private lateinit var source: FakeDeliveries
    private lateinit var deliveries: DeliveriesState
    private val localizer = Localizer(AppLanguage.En, variant = "android")
    private val reader = AuthenticationState.SignedIn(AuthUser(UUID(0, 7), email = "reader@example.com"))

    private fun show(
        session: AuthenticationState = reader,
        defaults: UserDefaults = MemoryDefaults(),
        prepare: FakeDeliveries.() -> Unit = {},
    ) {
        source = FakeDeliveries(DemoCards.parcels(), session, shopImportDefaults = defaults).apply(prepare)
        compose.waitsForMaps()
        compose.setContent {
            CompositionLocalProvider(LocalDeliveriesState provides { deliveries = it }) {
                RootHost(state = session, dark = false, source = source)
            }
        }
        settle()
        open()
    }

    private fun open() {
        compose.runOnUiThread { deliveries.account() }
        settle()
    }

    private fun close() {
        compose.runOnUiThread { deliveries.closeAccount() }
        settle()
    }

    private fun settle() {
        compose.mainClock.advanceTimeBy(1_000)
        compose.waitForIdle()
    }

    private fun text(key: String) = localizer.text(key)

    private fun node(tag: String): SemanticsNodeInteraction = compose.onNodeWithTag(tag)

    private fun exists(tag: String) = compose.onAllNodes(hasTestTag(tag)).fetchSemanticsNodes().isNotEmpty()

    private fun shows(text: String) = compose.onAllNodes(hasText(text)).fetchSemanticsNodes().isNotEmpty()

    private fun words(tag: String) = node(tag).fetchSemanticsNode().config.getOrNull(SemanticsProperties.Text)?.joinToString()

    private fun tap(tag: String) {
        node(tag).performScrollTo().performClick()
        settle()
    }

    /** A tap on the sign-in frame's bar, which doesn't scroll. */
    private fun press(tag: String) {
        node(tag).performClick()
        settle()
    }

    private fun back() {
        compose.runOnUiThread { compose.activity.onBackPressedDispatcher.onBackPressed() }
        settle()
    }

    private fun counted(name: String) = source.actions.indices.filter { source.actions[it] == name }.map { source.reasons[it] }

    @Test
    fun anAccountTheServerOpensItToHasTheRowMarkedBetaCountedAsItShows() {
        show { shopImportClient.offer = offer() }
        assertTrue(exists(SETTINGS_SHOP_IMPORT))
        assertTrue(words(SETTINGS_SHOP_IMPORT).orEmpty().contains(text("inbox.experimental").uppercase()))
        assertEquals(listOf<String?>(null), source.shopImportClient.tags)
        assertEquals(1, counted("shop-import-row-shown").size)
        // Under Delivery updates, in the same group.
        val updates = node(SETTINGS_DELIVERY_UPDATES).fetchSemanticsNode().boundsInRoot
        val row = node(SETTINGS_SHOP_IMPORT).fetchSemanticsNode().boundsInRoot
        assertTrue(row.top >= updates.bottom)

        // Opened again, Settings sends the last answer's tag, and the row counts again.
        close()
        open()
        assertEquals(listOf(null, "\"synthetic\""), source.shopImportClient.tags)
        assertEquals(2, counted("shop-import-row-shown").size)
    }

    /** The server answers 404 to every account it doesn't open it to: no row, and no other ask until the app starts again. */
    @Test
    fun withoutAnOfferThereIsNoRowAndNoSecondAsk() {
        show()
        assertFalse(exists(SETTINGS_SHOP_IMPORT))
        assertTrue(counted("shop-import-row-shown").isEmpty())
        close()
        open()
        assertEquals(listOf<String?>(null), source.shopImportClient.tags)
    }

    @Test
    fun aFailedReadShowsNoRow() {
        show { shopImportClient.failure = IOException("Offline") }
        assertFalse(exists(SETTINGS_SHOP_IMPORT))
    }

    @Test
    fun theDemoIsNeverAsked() {
        show(AuthenticationState.Demo) { shopImportClient.offer = offer() }
        assertFalse(exists(SETTINGS_SHOP_IMPORT))
        assertEquals(emptyList<String?>(), source.shopImportClient.tags)
    }

    /** A shop whose sites Peek hasn't checked yet isn't offered: with no other, there is no row. */
    @Test
    fun aShopWithOnlyUncheckedSitesIsNotOffered() {
        show { shopImportClient.offer = offer(amazon(open = emptyList())) }
        assertFalse(exists(SETTINGS_SHOP_IMPORT))
    }

    @Test
    fun theShopsPageOffersAmazonAndTheShopsToCome() {
        show { shopImportClient.offer = offer() }
        tap(SETTINGS_SHOP_IMPORT)
        assertEquals("shop-import", source.views.last())
        assertTrue(shows(text("shopImport.whenOpen")))
        assertEquals("Amazon, ${text("shopImport.connect")}", words(shopImportShopTag("amazon")))
        for ((shop, name) in listOf("vinted" to "Vinted", "aliexpress" to "AliExpress", "temu" to "Temu", "ebay" to "eBay", "shein" to "Shein")) {
            assertEquals("$name, ${text("shopImport.wish")}", words(shopImportShopTag(shop)))
        }
        assertTrue(shows(text("shopImport.noDates")))

        back()
        assertFalse(shows(text("shopImport.whenOpen")))
        assertEquals("account", source.views.last())
    }

    /** "I'd use this" is counted once per shop on this device, says Noted, and stays so, kept on the device. */
    @Test
    fun aWishIsCountedOnceAndKept() {
        val defaults = MemoryDefaults()
        show(defaults = defaults) { shopImportClient.offer = offer() }
        tap(SETTINGS_SHOP_IMPORT)
        tap(shopImportShopTag("vinted"))
        assertEquals("Vinted, ${text("shopImport.wished")}", words(shopImportShopTag("vinted")))
        assertEquals(listOf<String?>("vinted"), counted("shop-import-wish"))
        tap(shopImportShopTag("vinted"))
        assertEquals(listOf<String?>("vinted"), counted("shop-import-wish"))
        tap(shopImportShopTag("temu"))
        assertEquals(listOf<String?>("vinted", "temu"), counted("shop-import-wish"))

        assertEquals(setOf("vinted", "temu"), ShopImportWishes(defaults).wished())

        back()
        tap(SETTINGS_SHOP_IMPORT)
        assertEquals("Vinted, ${text("shopImport.wished")}", words(shopImportShopTag("vinted")))
        assertEquals("eBay, ${text("shopImport.wish")}", words(shopImportShopTag("ebay")))
    }

    @Test
    fun connectOpensAmazonsPageWithItsOneOpenSiteAndTheBackgroundReadingOff() {
        show { shopImportClient.offer = offer() }
        tap(SETTINGS_SHOP_IMPORT)
        tap(shopImportShopTag("amazon"))
        assertEquals(listOf<String?>("amazon"), counted("shop-import-connect"))
        assertTrue(shows(text("shopImport.amazon.title")))
        assertTrue(shows(text("shopImport.promisePassword")))
        assertTrue(shows(text("shopImport.promisePhone")))
        assertEquals("${text("shopImport.site")}, amazon.fr", words(SHOP_IMPORT_SITE))
        assertFalse(exists(SHOP_IMPORT_SITE_PICKER))

        fun ticked() = node(SHOP_IMPORT_BACKGROUND).fetchSemanticsNode().config.getOrNull(SemanticsProperties.ToggleableState)
        assertEquals(ToggleableState.Off, ticked())
        tap(SHOP_IMPORT_BACKGROUND)
        assertEquals(ToggleableState.On, ticked())
        assertTrue(exists(SHOP_IMPORT_CONTINUE))

        // Back to the shops page, then to Settings.
        back()
        assertFalse(shows(text("shopImport.amazon.title")))
        assertTrue(shows(text("shopImport.whenOpen")))
        back()
        assertTrue(exists(SETTINGS_SHOP_IMPORT))
        assertFalse(shows(text("shopImport.whenOpen")))
    }

    /** Several open sites make a menu, the reader's country's first where it is one of them; the others aren't in it. */
    @Test
    fun severalOpenSitesMakeAMenu() {
        show { shopImportClient.offer = offer(amazon(open = listOf("amazon.fr", "amazon.de"))) }
        tap(SETTINGS_SHOP_IMPORT)
        tap(shopImportShopTag("amazon"))
        val site = node(SHOP_IMPORT_SITE).fetchSemanticsNode().config
        assertEquals(text("shopImport.site"), site.getOrNull(SemanticsProperties.ContentDescription)?.joinToString())
        assertEquals("amazon.fr", site.getOrNull(SemanticsProperties.StateDescription))
    }

    /** A shop paused on every site it was open on says so, and Connect is not there. */
    @Test
    fun aPausedShopSaysSoWithoutConnect() {
        show { shopImportClient.offer = offer(amazon(open = emptyList(), paused = listOf("amazon.fr"))) }
        assertTrue(exists(SETTINGS_SHOP_IMPORT))
        tap(SETTINGS_SHOP_IMPORT)
        assertEquals("Amazon, ${text("shopImport.pausedLine")}, ${text("shopImport.paused")}", words(shopImportShopTag("amazon")))
        tap(shopImportShopTag("amazon"))
        assertEquals(emptyList<String?>(), counted("shop-import-connect"))
        assertFalse(shows(text("shopImport.amazon.title")))
    }

    /** A shop the server turns off is paused on every site. */
    @Test
    fun aShopTurnedOffIsPaused() {
        show { shopImportClient.offer = offer(amazon(enabled = false)) }
        tap(SETTINGS_SHOP_IMPORT)
        assertTrue(words(shopImportShopTag("amazon")).orEmpty().contains(text("shopImport.paused")))
    }

    /** Continue to Amazon with the background reading ticked, and the frame that opens. */
    private fun signIn(defaults: UserDefaults = MemoryDefaults()): FakeShopWebPage {
        show(defaults = defaults) { shopImportClient.offer = offer() }
        tap(SETTINGS_SHOP_IMPORT)
        tap(shopImportShopTag("amazon"))
        tap(SHOP_IMPORT_BACKGROUND)
        tap(SHOP_IMPORT_CONTINUE)
        return source.shopPages.made.last()
    }

    private fun FakeShopWebPage.at(url: String, error: Boolean = false) {
        compose.runOnUiThread { events.at(url, error) }
        settle()
    }

    @Test
    fun continueOpensTheSiteInAProfileOfItsOwnAtItsOrders() {
        val page = signIn()
        assertEquals(listOf<String?>("amazon.fr"), counted("shop-import-sign-in"))
        assertTrue(exists(SHOP_SIGN_IN))
        assertEquals(1, source.shopPages.made.size)
        assertEquals(shopProfile(UUID(0, 7), "amazon.fr"), page.profile)
        assertEquals(listOf("https://www.amazon.fr/your-orders/orders"), page.loads)
        assertEquals(text("shopImport.frameLine"), words(SHOP_SIGN_IN_LINE))
        assertEquals("www.amazon.fr", words(SHOP_SIGN_IN_HOST))
        // The main frame stays on the site, over https.
        assertTrue(page.keeps("https://www.amazon.fr/ap/signin?openid.mode=checkid_setup"))
        assertFalse(page.keeps("http://www.amazon.fr/ap/signin"))
        assertFalse(page.keeps("https://www.amazon.de/ap/signin"))
        assertFalse(page.keeps("https://example.com/"))
    }

    /**
     * A check counts once; the orders reached connect the site on this device, once, and the frame closes. Orders the
     * shop answered with an error (its robot page) connect nothing.
     */
    @Test
    fun theOrdersReachedConnectTheSite() {
        val defaults = MemoryDefaults()
        val page = signIn(defaults)
        page.at("https://www.amazon.fr/ap/signin?openid.mode=checkid_setup")
        assertTrue(exists(SHOP_SIGN_IN))
        page.at("https://www.amazon.fr/ap/cvf/request?arb=synthetic")
        page.at("https://www.amazon.fr/ap/mfa?arb=synthetic")
        assertEquals(listOf<String?>("amazon.fr"), counted("shop-import-check-shown"))
        assertTrue(counted("shop-import-connected").isEmpty())
        page.at("https://www.amazon.fr/your-orders/orders?ref_=synthetic", error = true)
        assertTrue(counted("shop-import-connected").isEmpty())
        assertTrue(exists(SHOP_SIGN_IN))

        page.at("https://www.amazon.fr/your-orders/orders?ref_=synthetic")
        assertEquals(listOf<String?>("amazon.fr"), counted("shop-import-connected"))
        val connection = ShopConnections(defaults).connections(UUID(0, 7)).single()
        assertEquals("amazon" to "amazon.fr", connection.shop to connection.site)
        assertEquals(ShopConnection.State.Connected, connection.state)
        assertTrue(connection.background)
        assertFalse(exists(SHOP_SIGN_IN))
        assertEquals(1, page.torn)
        // Back on the shops page, Amazon connected.
        assertEquals("Amazon, ${text("shopImport.connected")}", words(shopImportShopTag("amazon")))
        assertFalse(shows(text("shopImport.amazon.title")))
    }

    /** The back goes back in the page while it has a page to go back to, then closes the frame, which connects nothing. */
    @Test
    fun backGoesBackInThePageThenCloses() {
        val page = signIn()
        page.history = true
        page.at("https://www.amazon.fr/ap/signin")
        back()
        assertEquals(1, page.backs)
        assertTrue(exists(SHOP_SIGN_IN))
        page.history = false
        page.at("https://www.amazon.fr/ap/signin")
        back()
        assertFalse(exists(SHOP_SIGN_IN))
        assertEquals(1, page.torn)
        assertTrue(counted("shop-import-connected").isEmpty())
        // Still on Amazon's page; ✕ closes the frame opened again.
        assertTrue(shows(text("shopImport.amazon.title")))
        tap(SHOP_IMPORT_CONTINUE)
        assertEquals(2, source.shopPages.made.size)
        press(SHOP_SIGN_IN_CLOSE)
        assertFalse(exists(SHOP_SIGN_IN))
        assertEquals(1, source.shopPages.made.last().torn)
        assertEquals(listOf<String?>("amazon.fr", "amazon.fr"), counted("shop-import-sign-in"))
    }

    /** Reload reloads the page; a page that didn't load says so, and Try again makes it afresh at the orders. */
    @Test
    fun aPageThatDidntLoadIsMadeAfresh() {
        val page = signIn()
        press(SHOP_SIGN_IN_RELOAD)
        assertEquals(1, page.reloads)
        compose.runOnUiThread { page.events.failed() }
        settle()
        assertTrue(shows(text("shopImport.loadFailed")))
        press(SHOP_SIGN_IN_AGAIN)
        assertFalse(exists(SHOP_SIGN_IN_FAILED))
        assertEquals(2, source.shopPages.made.size)
        assertEquals(1, page.torn)
        assertEquals(listOf("https://www.amazon.fr/your-orders/orders"), source.shopPages.made.last().loads)
    }

    /** A link off the site that the reader followed opens in their browser, and the frame stays. */
    @Test
    fun aLinkOffTheSiteOpensInTheBrowser() {
        val page = signIn()
        compose.runOnUiThread { page.events.elsewhere("https://example.com/help") }
        settle()
        assertEquals("https://example.com/help", shadowOf(compose.activity.application).nextStartedActivity?.dataString)
        assertTrue(exists(SHOP_SIGN_IN))
    }
}
