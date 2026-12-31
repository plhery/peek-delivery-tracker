package com.plhery.peekdeliverytracker.ui.settings

import androidx.activity.ComponentActivity
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.state.ToggleableState
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.SemanticsNodeInteraction
import androidx.compose.ui.test.hasContentDescription
import androidx.compose.ui.test.hasTestTag
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.v2.createAndroidComposeRule
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.test.performSemanticsAction
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.core.AppLanguage
import com.plhery.peekdeliverytracker.core.AuthUser
import com.plhery.peekdeliverytracker.core.AuthenticationState
import com.plhery.peekdeliverytracker.core.Localizer
import com.plhery.peekdeliverytracker.core.ShopConnection
import com.plhery.peekdeliverytracker.core.ShopConnections
import com.plhery.peekdeliverytracker.core.api.FromShop
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.ParcelOrder
import com.plhery.peekdeliverytracker.core.api.ParcelShop
import com.plhery.peekdeliverytracker.core.api.ShopId
import com.plhery.peekdeliverytracker.core.api.ShopReadFailure
import com.plhery.peekdeliverytracker.core.api.ShopReadFailureReason
import com.plhery.peekdeliverytracker.core.api.ShopReadResultRequestOutcome
import com.plhery.peekdeliverytracker.core.isDelivered
import com.plhery.peekdeliverytracker.core.UserDefaults
import com.plhery.peekdeliverytracker.core.api.ShopImportRules
import com.plhery.peekdeliverytracker.core.shopProfile
import com.plhery.peekdeliverytracker.ui.PHONE
import com.plhery.peekdeliverytracker.ui.RootHost
import com.plhery.peekdeliverytracker.ui.deliveries.DeliveriesInbox
import com.plhery.peekdeliverytracker.ui.deliveries.DeliveriesState
import com.plhery.peekdeliverytracker.ui.deliveries.DemoCards
import com.plhery.peekdeliverytracker.ui.deliveries.FakeDeliveries
import com.plhery.peekdeliverytracker.ui.deliveries.GUEST_SHOP_OWNER
import com.plhery.peekdeliverytracker.ui.deliveries.LocalDeliveriesState
import com.plhery.peekdeliverytracker.ui.deliveries.MemoryDefaults
import com.plhery.peekdeliverytracker.ui.deliveries.waitsForMaps
import com.plhery.peekdeliverytracker.ui.friends.FRIENDS_ACCOUNT_BUTTON
import com.plhery.peekdeliverytracker.ui.passport.PASSPORT_ACCOUNT_BUTTON
import com.plhery.peekdeliverytracker.ui.settings.ShopImportFixtures.aliExpress
import com.plhery.peekdeliverytracker.ui.settings.ShopImportFixtures.amazon
import com.plhery.peekdeliverytracker.ui.settings.ShopImportFixtures.offer
import com.plhery.peekdeliverytracker.ui.tabs.PeekTab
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
 * not asked again until the app starts again); the shops page with the shops the server offers, Amazon to connect or
 * paused; and Amazon's page before the sign-in, with the sites open. Each is counted.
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
        inbox: DeliveriesInbox? = null,
        prepare: FakeDeliveries.() -> Unit = {},
    ) {
        source = FakeDeliveries(DemoCards.parcels(), session, shopImportDefaults = defaults).apply(prepare)
        compose.waitsForMaps()
        compose.setContent {
            CompositionLocalProvider(LocalDeliveriesState provides { deliveries = it }) {
                RootHost(state = session, dark = false, source = source, inbox = inbox)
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

    /** Lets [ms] pass on the frame's clock half a second at a time, so each of the reader's reads of the orders runs. */
    private fun pass(ms: Long) = repeat((ms / ShopRead.REREAD).toInt()) {
        compose.mainClock.advanceTimeBy(ShopRead.REREAD)
        compose.waitForIdle()
    }

    private fun text(key: String) = localizer.text(key)

    /** Copy that names the shop: Amazon's, as these tests connect it. */
    private fun amazonText(key: String) = localizer.text(key, mapOf("shop" to "Amazon"))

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

    /** A switch row turned, as TalkBack turns it. */
    private fun toggle(tag: String) {
        node(tag).performScrollTo().performSemanticsAction(SemanticsActions.OnClick)
        settle()
    }

    private fun back() {
        compose.runOnUiThread { compose.activity.onBackPressedDispatcher.onBackPressed() }
        settle()
    }

    private fun counted(name: String) = source.actions.indices.filter { source.actions[it] == name }.map { source.reasons[it] }

    @Test
    fun anAccountTheServerOpensItToHasTheRowMarkedBetaCountedAsItShows() {
        show { shopImportFake.offer = offer() }
        assertTrue(exists(SETTINGS_SHOP_IMPORT))
        assertTrue(words(SETTINGS_SHOP_IMPORT).orEmpty().contains(text("inbox.experimental").uppercase()))
        assertEquals(listOf<String?>(null), source.shopImportFake.tags)
        assertEquals(1, counted("shop-import-row-shown").size)
        // Under Delivery updates, in the same group.
        val updates = node(SETTINGS_DELIVERY_UPDATES).fetchSemanticsNode().boundsInRoot
        val row = node(SETTINGS_SHOP_IMPORT).fetchSemanticsNode().boundsInRoot
        assertTrue(row.top >= updates.bottom)

        // Opened again, Settings sends the last answer's tag, and the row counts again.
        close()
        open()
        assertEquals(listOf(null, "\"synthetic\""), source.shopImportFake.tags)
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
        assertEquals(listOf<String?>(null), source.shopImportFake.tags)
    }

    /** A guest the server opens it to has the row too, asked for and counted as an account's is. */
    @Test
    fun aGuestTheServerOpensItToHasTheRow() {
        show(AuthenticationState.Welcome) {
            isGuest = true
            shopImportFake.offer = offer()
        }
        assertTrue(exists(SETTINGS_SHOP_IMPORT))
        assertEquals(listOf<String?>(null), source.shopImportFake.tags)
        assertEquals(1, counted("shop-import-row-shown").size)
        tap(SETTINGS_SHOP_IMPORT)
        assertEquals("Amazon, ${text("shopImport.connect")}", words(shopImportShopTag("amazon")))
    }

    /** Closed to guests (its 404), a guest's Settings has no row. */
    @Test
    fun aGuestItIsClosedToHasNoRow() {
        show(AuthenticationState.Welcome) { isGuest = true }
        assertFalse(exists(SETTINGS_SHOP_IMPORT))
        assertEquals(listOf<String?>(null), source.shopImportFake.tags)
    }

    /** A guest signs in to the shop in web data of this phone's guest owner, which keeps the site connected. */
    @Test
    fun aGuestsSiteIsConnectedUnderThePhonesGuestOwner() {
        val defaults = MemoryDefaults()
        val page = signIn(defaults, guest = true)
        assertEquals(shopProfile(GUEST_SHOP_OWNER, "amazon.fr"), page.profile)
        page.at("https://www.amazon.fr/your-orders/orders?ref_=synthetic")
        assertEquals(listOf<String?>("amazon.fr"), counted("shop-import-connected"))
        assertEquals(listOf("amazon.fr"), ShopConnections(defaults).connections(GUEST_SHOP_OWNER).map { it.site })
        assertTrue(ShopConnections(defaults).connections(UUID(0, 7)).isEmpty())
    }

    @Test
    fun aFailedReadShowsNoRow() {
        show { shopImportFake.failure = IOException("Offline") }
        assertFalse(exists(SETTINGS_SHOP_IMPORT))
    }

    @Test
    fun theDemoIsNeverAsked() {
        show(AuthenticationState.Demo) { shopImportFake.offer = offer() }
        assertFalse(exists(SETTINGS_SHOP_IMPORT))
        assertEquals(emptyList<String?>(), source.shopImportFake.tags)
    }

    /** A shop whose sites Peek hasn't checked yet isn't offered: with no other, there is no row. */
    @Test
    fun aShopWithOnlyUncheckedSitesIsNotOffered() {
        show { shopImportFake.offer = offer(amazon(open = emptyList())) }
        assertFalse(exists(SETTINGS_SHOP_IMPORT))
    }

    @Test
    fun theShopsPageOffersTheShopsTheServerServes() {
        show { shopImportFake.offer = offer() }
        tap(SETTINGS_SHOP_IMPORT)
        assertEquals("shop-import", source.views.last())
        // None connected here: the shops under Shops.
        assertTrue(shows(text("shopImport.shops").uppercase()))
        assertFalse(shows(text("shopImport.moreShops").uppercase()))
        assertEquals("Amazon, ${text("shopImport.connect")}", words(shopImportShopTag("amazon")))
        for (shop in listOf("vinted", "aliexpress", "temu", "ebay", "shein")) assertFalse(exists(shopImportShopTag(shop)))

        back()
        assertEquals("account", source.views.last())
    }

    /** Another shop the server offers shows among the shops, to connect; its page before the sign-in names it. */
    @Test
    fun anotherShopTheServerOffersIsOneToConnect() {
        show { shopImportFake.offer = offer(amazon(), aliExpress()) }
        tap(SETTINGS_SHOP_IMPORT)
        assertEquals("AliExpress, ${text("shopImport.connect")}", words(shopImportShopTag("aliexpress")))

        tap(shopImportShopTag("aliexpress"))
        assertEquals(listOf<String?>("aliexpress"), counted("shop-import-connect"))
        val aliExpress = mapOf("shop" to "AliExpress")
        assertTrue(shows(localizer.text("shopImport.shop.title", aliExpress)))
        assertTrue(shows(localizer.text("shopImport.promisePassword", aliExpress)))
        // Its one open site has no row to pick it.
        assertFalse(exists(SHOP_IMPORT_SITE))
        assertTrue(shows(localizer.text("shopImport.continue", aliExpress)))
    }

    @Test
    fun connectOpensAmazonsPageWithItsOneOpenSite() {
        show { shopImportFake.offer = offer() }
        tap(SETTINGS_SHOP_IMPORT)
        tap(shopImportShopTag("amazon"))
        assertEquals(listOf<String?>("amazon"), counted("shop-import-connect"))
        assertTrue(shows(amazonText("shopImport.shop.title")))
        // What Peek finds first, then the password; neither the iPhone's device line nor a background reading yet.
        val find = compose.onNode(hasText(text("shopImport.promiseFind"))).fetchSemanticsNode().boundsInRoot
        val password = compose.onNode(hasText(amazonText("shopImport.promisePassword"))).fetchSemanticsNode().boundsInRoot
        assertTrue(password.top >= find.bottom)
        assertFalse(shows(text("shopImport.promisePhone")))
        assertFalse(shows(text("shopImport.bg.title")))
        assertFalse(exists(SHOP_IMPORT_SITE))
        assertFalse(exists(SHOP_IMPORT_SITE_PICKER))
        assertTrue(exists(SHOP_IMPORT_CONTINUE))

        // Back to the shops page, then to Settings.
        back()
        assertFalse(shows(amazonText("shopImport.shop.title")))
        assertTrue(exists(shopImportShopTag("amazon")))
        back()
        assertTrue(exists(SETTINGS_SHOP_IMPORT))
        assertFalse(exists(shopImportShopTag("amazon")))
    }

    /**
     * Several open sites make a menu, the reader's country's first where it is one of them; the others aren't in it. The
     * menu names each site's country, the sites by that name; the row says the site alone.
     */
    @Test
    fun severalOpenSitesMakeAMenu() {
        show { shopImportFake.offer = offer(amazon(open = listOf("amazon.fr", "amazon.it", "amazon.de"))) }
        tap(SETTINGS_SHOP_IMPORT)
        tap(shopImportShopTag("amazon"))
        val site = node(SHOP_IMPORT_SITE).fetchSemanticsNode().config
        assertEquals(amazonText("shopImport.site"), site.getOrNull(SemanticsProperties.ContentDescription)?.joinToString())
        assertEquals("amazon.fr", site.getOrNull(SemanticsProperties.StateDescription))
        compose.onNodeWithTag(SHOP_IMPORT_SITE_PICKER, useUnmergedTree = true).performClick()
        settle()
        val names = listOf("amazon.fr · France", "amazon.de · Germany", "amazon.it · Italy")
        val tops = names.map { name -> compose.onAllNodes(hasText(name)).fetchSemanticsNodes().single().boundsInRoot.top }
        assertEquals(tops.sorted(), tops)
    }

    /**
     * A shop with a site connected here comes first, under Connected, saying how many of its parcels are in Peek and
     * when it was last read; the others follow under More shops, each with Connect.
     */
    @Test
    fun theShopsConnectedHereComeFirst() {
        val defaults = MemoryDefaults()
        ShopConnections(defaults).connected(UUID(0, 7), "aliexpress", "aliexpress.com", background = false)
        ShopConnections(defaults).ended(UUID(0, 7), "aliexpress.com", ShopReadResultRequestOutcome.Read)
        show(defaults = defaults) { shopImportFake.offer = offer(amazon(), aliExpress()) }
        tap(SETTINGS_SHOP_IMPORT)
        val connected = compose.onNode(hasText(text("shopImport.connected").uppercase())).fetchSemanticsNode().boundsInRoot
        val more = compose.onNode(hasText(text("shopImport.moreShops").uppercase())).fetchSemanticsNode().boundsInRoot
        val aliExpress = node(shopImportShopTag("aliexpress")).fetchSemanticsNode().boundsInRoot
        val amazon = node(shopImportShopTag("amazon")).fetchSemanticsNode().boundsInRoot
        assertTrue(connected.bottom <= aliExpress.top && aliExpress.bottom <= more.top && more.bottom <= amazon.top)
        val line = localizer.text("shopImport.rowInPeek", mapOf("count" to 0, "age" to "")).substringBefore(" · ")
        assertTrue(words(shopImportShopTag("aliexpress")).orEmpty(), words(shopImportShopTag("aliexpress")).orEmpty().startsWith("AliExpress, $line · "))
        assertFalse(shows(text("shopImport.shops").uppercase()))
        assertEquals("Amazon, ${text("shopImport.connect")}", words(shopImportShopTag("amazon")))
    }

    /**
     * A shop's screen: its card says it is connected and that each new order is added by itself, with Read now; under In
     * Peek, its parcels neither delivered nor archived, the one expected soonest first, then its orders waiting for it,
     * each opening its page from the deliveries as it is counted. Another shop's order and a delivered parcel aren't
     * there; a shop with none of them has no group.
     */
    @Test
    fun theShopsScreenSaysHowItStandsAndWhatOfItIsInPeek() {
        val defaults = MemoryDefaults()
        // Read in the background already, so the screen doesn't ask.
        ShopConnections(defaults).connected(UUID(0, 7), "amazon", "amazon.fr", background = true)
        ShopConnections(defaults).ended(UUID(0, 7), "amazon.fr", ShopReadResultRequestOutcome.Read)
        val all = DemoCards.parcels().filter { it.archivedAt == null }
        val (later, sooner) = all.filter { !it.isDelivered }.take(2)
        val site = ParcelShop("amazon.fr", readAt = "2026-12-10T08:00:00Z")
        val parcels = listOf(
            later.copy(shop = site, expectedDelivery = "2026-12-30"),
            sooner.copy(shop = site, expectedDelivery = "2026-12-28"),
            all.first { it.isDelivered }.copy(shop = site),
        )
        val waiting = ParcelOrder(UUID(1, 1), "Paperback notebook", createdAt = "2026-12-09T10:00:00Z", fromShop = FromShop(ShopId.Amazon, "Amazon"))
        val elsewhere = ParcelOrder(UUID(1, 2), "Desk lamp", createdAt = "2026-12-09T10:00:00Z", fromShop = FromShop(ShopId.Temu, "Temu"))
        show(defaults = defaults) {
            this.parcels.value = parcels + DemoCards.parcels().filter { it.id !in parcels.map(Parcel::id) }
            parcelOrdersClient.orders = listOf(waiting, elsewhere)
            shopImportFake.offer = offer()
        }
        tap(SETTINGS_SHOP_IMPORT)
        tap(shopImportShopTag("amazon"))
        assertTrue(shows(text("shopImport.connected")))
        assertTrue(shows(text("shopImport.promiseFind")))
        assertTrue(exists(SHOP_IMPORT_READ_NOW))
        assertTrue(exists(SHOP_IMPORT_IN_PEEK))
        val tops = listOf(sooner.id, later.id, waiting.id).map { node(shopImportHeldTag(it)).fetchSemanticsNode().boundsInRoot.top }
        assertEquals(tops.sorted(), tops)
        assertFalse(exists(shopImportHeldTag(parcels[2].id)))
        assertFalse(exists(shopImportHeldTag(elsewhere.id)))
        assertTrue(words(shopImportHeldTag(waiting.id)).orEmpty().startsWith("Paperback notebook, "))

        tap(shopImportHeldTag(sooner.id))
        assertEquals(listOf<String?>("amazon"), counted("shop-import-shop-parcel-open"))
        assertFalse(deliveries.showingAccount)
        assertEquals(listOf(sooner.id), deliveries.navigator.navigation.path)
    }

    /** Settings opened from the passport or the friends has no list under it: the deliveries come forward with the page. */
    @Test
    fun aRowInPeekOpensItsParcelFromThePassportsSettings() = opensFrom(PeekTab.Passport, PASSPORT_ACCOUNT_BUTTON)

    @Test
    fun aRowInPeekOpensItsParcelFromTheFriendsSettings() = opensFrom(PeekTab.Friends, FRIENDS_ACCOUNT_BUTTON)

    private fun opensFrom(tab: PeekTab, accountButton: String) {
        val defaults = MemoryDefaults()
        ShopConnections(defaults).connected(UUID(0, 7), "amazon", "amazon.fr", background = true)
        ShopConnections(defaults).ended(UUID(0, 7), "amazon.fr", ShopReadResultRequestOutcome.Read)
        val parcel = DemoCards.parcels().first { it.archivedAt == null && !it.isDelivered }
            .copy(shop = ParcelShop("amazon.fr", readAt = "2026-12-10T08:00:00Z"))
        show(defaults = defaults, inbox = DeliveriesInbox()) {
            parcels.value = listOf(parcel)
            shopImportFake.offer = offer()
        }
        close()
        compose.onNode(hasContentDescription(text(tab.copyKey)) and SemanticsMatcher.expectValue(SemanticsProperties.Role, Role.Tab)).performClick()
        settle()
        assertTrue(exists(tab.screen))
        press(accountButton)
        tap(SETTINGS_SHOP_IMPORT)
        tap(shopImportShopTag("amazon"))
        tap(shopImportHeldTag(parcel.id))
        assertFalse(exists(SHOP_IMPORT_IN_PEEK))
        assertFalse(exists(tab.screen))
        assertEquals(listOf(parcel.id), deliveries.navigator.navigation.path)
    }

    @Test
    fun aShopWithNothingInPeekHasNoInPeekGroup() {
        val defaults = MemoryDefaults()
        ShopConnections(defaults).connected(UUID(0, 7), "amazon", "amazon.fr", background = false)
        show(defaults = defaults) { shopImportFake.offer = offer() }
        tap(SETTINGS_SHOP_IMPORT)
        tap(shopImportShopTag("amazon"))
        assertTrue(exists(SHOP_IMPORT_READ_NOW))
        assertFalse(exists(SHOP_IMPORT_IN_PEEK))
    }

    /** A shop paused on every site it was open on says so, and Connect is not there. */
    @Test
    fun aPausedShopSaysSoWithoutConnect() {
        show { shopImportFake.offer = offer(amazon(open = emptyList(), paused = listOf("amazon.fr"))) }
        assertTrue(exists(SETTINGS_SHOP_IMPORT))
        tap(SETTINGS_SHOP_IMPORT)
        assertEquals("Amazon, ${text("shopImport.pausedLine")}, ${text("shopImport.paused")}", words(shopImportShopTag("amazon")))
        tap(shopImportShopTag("amazon"))
        assertEquals(emptyList<String?>(), counted("shop-import-connect"))
        assertFalse(shows(amazonText("shopImport.shop.title")))
    }

    /** A shop the server turns off is paused on every site. */
    @Test
    fun aShopTurnedOffIsPaused() {
        show { shopImportFake.offer = offer(amazon(enabled = false)) }
        tap(SETTINGS_SHOP_IMPORT)
        assertTrue(words(shopImportShopTag("amazon")).orEmpty().contains(text("shopImport.paused")))
    }

    /** Continue to Amazon, and the frame that opens: an account's, or a [guest]'s. */
    private fun signIn(defaults: UserDefaults = MemoryDefaults(), rules: ShopImportRules = amazon(), guest: Boolean = false): FakeShopWebPage {
        show(if (guest) AuthenticationState.Welcome else reader, defaults = defaults) {
            isGuest = guest
            shopImportFake.offer = offer(rules)
            shopImportFake.served = mapOf("amazon" to FakeShop.SERVED)
        }
        tap(SETTINGS_SHOP_IMPORT)
        tap(shopImportShopTag("amazon"))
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
        assertFalse(page.computer)
        assertEquals(text("shopImport.frameLine"), words(SHOP_SIGN_IN_LINE))
        assertEquals("www.amazon.fr", words(SHOP_SIGN_IN_HOST))
        // The main frame stays on the site, over https.
        assertTrue(page.keeps("https://www.amazon.fr/ap/signin?openid.mode=checkid_setup"))
        assertFalse(page.keeps("http://www.amazon.fr/ap/signin"))
        assertFalse(page.keeps("https://www.amazon.de/ap/signin"))
        assertFalse(page.keeps("https://example.com/"))
    }

    /** A shop whose phone pages can't be read (`computer` in its rules) has its page tell it it is a computer's. */
    @Test
    fun aShopAskingForAComputersPagesHasOne() {
        assertTrue(signIn(rules = amazon().copy(computer = true)).computer)
    }

    /**
     * A check counts once; the orders reached connect the site on this device, once, and the frame closes on Amazon's
     * screen, where the site is read. Orders the shop answered with an error (its robot page) connect nothing.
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
        assertFalse(connection.background)
        assertFalse(exists(SHOP_SIGN_IN))
        assertEquals(1, page.torn)
        // Amazon's screen, the page to connect gone, and the site read at once in a page of its own.
        assertEquals(listOf<String?>("amazon"), counted("shop-import-shop-shown"))
        assertFalse(shows(amazonText("shopImport.shop.title")))
        assertTrue(exists(SHOP_READ_READING))
        assertEquals(2, source.shopPages.made.size)
        assertEquals(shopProfile(UUID(0, 7), "amazon.fr"), source.shopPages.made.last().profile)
    }

    /**
     * Orders the shop refuses (403) in the frame are its check, counted once, but not the sign-in it answers so. The
     * reader having passed it, orders refused again right after say they failed, rather than show the same page again.
     */
    @Test
    fun ordersRefusedInTheFrameAreTheShopsCheck() {
        val page = signIn()
        val refused = ShopReadFailure(ShopReadFailureReason.Http, status = 403)
        page.failure = refused
        page.at("https://www.amazon.fr/ap/signin?openid.mode=checkid_setup", error = true)
        assertTrue(counted("shop-import-check-shown").isEmpty())
        page.at(FakeShop.ORDERS, error = true)
        page.at(FakeShop.ORDERS, error = true)
        assertEquals(listOf<String?>("amazon.fr"), counted("shop-import-check-shown"))
        assertTrue(counted("shop-import-connected").isEmpty())

        page.failure = null
        source.shopPages.shop = { null }
        source.shopPages.failures = mapOf(FakeShop.ORDERS to refused)
        page.at(FakeShop.ORDERS)
        repeat(3) { settle() }
        assertEquals(listOf<String?>("amazon.fr"), counted("shop-import-connected"))
        assertFalse(exists(SHOP_SIGN_IN))
        assertTrue(exists(SHOP_READ_FAILED))
        assertEquals(1, counted("shop-import-check-shown").size)
    }

    /**
     * A shop that serves its orders page to a reader who isn't signed in too (Temu, AliExpress), and only then sends them
     * to its sign-in, connects nothing at its orders' address: the shop reader reads them every half second while the
     * frame is at them, and they connect once it understands them. The sign-in isn't read.
     */
    @Test
    fun theOrdersConnectOnceTheReaderUnderstandsThem() {
        val page = signIn()
        source.shopPages.reading = FakeShop.NOT_UNDERSTOOD
        page.at("https://www.amazon.fr/your-orders/orders")
        repeat(3) { settle() }
        assertTrue(counted("shop-import-connected").isEmpty())
        assertTrue(exists(SHOP_SIGN_IN))
        val reads = page.scripts.size
        assertTrue(reads >= 2)

        page.at("https://www.amazon.fr/ap/signin?openid.mode=checkid_setup")
        repeat(3) { settle() }
        assertEquals(reads, page.scripts.size)
        assertTrue(counted("shop-import-connected").isEmpty())

        source.shopPages.reading = FakeShop.NO_ORDERS
        page.at("https://www.amazon.fr/your-orders/orders?ref_=synthetic")
        settle()
        assertEquals(listOf<String?>("amazon.fr"), counted("shop-import-connected"))
        assertFalse(exists(SHOP_SIGN_IN))
    }

    /**
     * An orders page the reader never understands connects after the 30 seconds a page has, so the read reports how it
     * is built; one asking to sign in on the orders' own address (a password field) waits while the reader answers it.
     */
    @Test
    fun ordersTheReaderDoesntUnderstandConnectAfterAWhile() {
        val page = signIn()
        source.shopPages.reading = FakeShop.SIGN_IN
        page.at("https://www.amazon.fr/your-orders/orders")
        pass(40_000)
        assertTrue(counted("shop-import-connected").isEmpty())
        source.shopPages.reading = FakeShop.NOT_UNDERSTOOD
        pass(28_000)
        assertTrue(counted("shop-import-connected").isEmpty())
        pass(3_000)
        assertEquals(listOf<String?>("amazon.fr"), counted("shop-import-connected"))
    }

    /** A frame closed while it reads the orders connects nothing. */
    @Test
    fun aFrameClosedWhileItReadsTheOrdersConnectsNothing() {
        val page = signIn()
        compose.runOnUiThread { page.events.at("https://www.amazon.fr/your-orders/orders", error = false) }
        press(SHOP_SIGN_IN_CLOSE)
        // Past the 30 seconds an orders page the reader doesn't understand has.
        pass(35_000)
        assertFalse(exists(SHOP_SIGN_IN))
        assertTrue(counted("shop-import-connected").isEmpty())
    }

    /**
     * Once the read of a site connected for the first time is over, the shop's other open sites are offered, so they are
     * signed in to one after another; with none left, nothing more opens. A site signed in to again offers nothing.
     */
    @Test
    fun aSiteConnectedOffersTheOthersOnceItsReadIsOver() {
        val page = signIn(rules = amazon(open = listOf("amazon.fr", "amazon.de")))
        source.shopPages.shop = { url -> FakeShop.nothing()[url.replace("amazon.de", "amazon.fr")] }
        page.at("https://www.amazon.fr/your-orders/orders")
        repeat(10) { settle() }
        assertTrue(exists(SHOP_READ_NOTHING))
        assertTrue(counted("shop-import-sites-shown").isEmpty())

        press(SHOP_READ_DONE)
        assertEquals(listOf<String?>("amazon"), counted("shop-import-sites-shown"))
        assertTrue(words(shopImportAddSiteTag("amazon.fr")).orEmpty().contains(text("shopImport.connected")))
        // amazon.de's sign-in loads its orders, which connects it; its read finds nothing either.
        tap(shopImportAddSiteTag("amazon.de"))
        assertEquals(listOf<String?>("amazon.fr", "amazon.de"), counted("shop-import-sign-in"))
        repeat(10) { settle() }
        assertEquals(listOf<String?>("amazon.fr", "amazon.de"), counted("shop-import-connected"))
        assertTrue(exists(SHOP_READ_NOTHING))
        press(SHOP_READ_DONE)
        // Both connected: Amazon's screen stays, without Add another Amazon site, once Not now answers whether Peek
        // reads Amazon while the app is closed, asked only now that no sign-in or read is under way.
        assertEquals(listOf<String?>("amazon"), counted("shop-import-bg-shown"))
        press(SETTINGS_ALERT_CANCEL)
        assertTrue(counted("shop-import-bg-allow").isEmpty())
        assertEquals(listOf<String?>("amazon"), counted("shop-import-sites-shown"))
        assertFalse(exists(SHOP_READ))
        assertTrue(exists(shopImportSiteTag("amazon.de")))
        assertFalse(exists(SHOP_IMPORT_ADD_SITE))
    }

    /**
     * Once a site of the shop was read, the reader is asked once whether Peek reads the shop while the app is closed,
     * counted as it shows; Allow allows it for the shop's sites, counted, and the shop's screen's switch turns it off and
     * on, counted. The shop's screen opened again doesn't ask again.
     */
    @Test
    fun aShopReadAsksOnceAboutReadingWhileTheAppIsClosedThenHasItsSwitch() {
        val defaults = MemoryDefaults()
        val page = signIn(defaults)
        source.shopPages.shop = { url -> FakeShop.nothing()[url] }
        page.at("https://www.amazon.fr/your-orders/orders")
        repeat(10) { settle() }
        assertTrue(exists(SHOP_READ_NOTHING))
        // Not over the read.
        assertTrue(counted("shop-import-bg-shown").isEmpty())

        press(SHOP_READ_DONE)
        assertEquals(listOf<String?>("amazon"), counted("shop-import-bg-shown"))
        assertTrue(shows(text("shopImport.bg.title")))
        assertTrue(shows(text("shopImport.bg.text")))
        press(SHOP_IMPORT_BACKGROUND_ALLOW)
        assertEquals(listOf<String?>("amazon"), counted("shop-import-bg-allow"))
        assertFalse(shows(text("shopImport.bg.title")))
        assertTrue(ShopConnections(defaults).connections(UUID(0, 7)).single().background)
        assertTrue(node(SHOP_IMPORT_BACKGROUND).fetchSemanticsNode().config.getOrNull(SemanticsProperties.ToggleableState) == ToggleableState.On)

        toggle(SHOP_IMPORT_BACKGROUND)
        assertEquals(listOf<String?>("amazon"), counted("shop-import-bg-off"))
        assertFalse(ShopConnections(defaults).connections(UUID(0, 7)).single().background)
        toggle(SHOP_IMPORT_BACKGROUND)
        assertEquals(listOf<String?>("amazon"), counted("shop-import-bg-on"))
        assertTrue(ShopConnections(defaults).connections(UUID(0, 7)).single().background)

        toggle(SHOP_IMPORT_BACKGROUND)
        back()
        tap(shopImportShopTag("amazon"))
        assertEquals(listOf<String?>("amazon"), counted("shop-import-bg-shown"))
        assertFalse(shows(text("shopImport.bg.title")))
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
        assertTrue(shows(amazonText("shopImport.shop.title")))
        tap(SHOP_IMPORT_CONTINUE)
        assertEquals(2, source.shopPages.made.size)
        press(SHOP_SIGN_IN_CLOSE)
        assertFalse(exists(SHOP_SIGN_IN))
        assertEquals(1, source.shopPages.made.last().torn)
        assertEquals(listOf<String?>("amazon.fr", "amazon.fr"), counted("shop-import-sign-in"))
    }

    /**
     * A sign-in with Google shows over the shop's page, its host in the bar; ✕ and the back close it first, and Google's
     * refusal closes it and is said on the line, with the shop's page still there. Each is counted by site and account.
     */
    @Test
    fun aSignInWithGoogleShowsOverTheShopsPage() {
        class Window : ShopSignInWindow {
            override val view = android.view.View(compose.activity)
            override val own = false

            override fun reload() = Unit

            override fun tearDown() = Unit
        }
        val google = "https://accounts.google.com/v3/signin/identifier"
        val page = signIn()
        val windows = checkNotNull(page.events.windows)
        fun opens(): Window {
            val window = Window()
            compose.runOnUiThread {
                windows.opened(window)
                windows.at(window, google)
            }
            settle()
            assertTrue(exists(SHOP_SIGN_IN_WINDOW))
            assertEquals("accounts.google.com", words(SHOP_SIGN_IN_HOST))
            return window
        }
        page.at("https://www.amazon.fr/ap/signin?openid.mode=checkid_setup")
        opens()
        press(SHOP_SIGN_IN_CLOSE)
        assertFalse(exists(SHOP_SIGN_IN_WINDOW))
        assertTrue(exists(SHOP_SIGN_IN))
        opens()
        back()
        assertFalse(exists(SHOP_SIGN_IN_WINDOW))
        assertTrue(exists(SHOP_SIGN_IN))
        assertEquals("www.amazon.fr", words(SHOP_SIGN_IN_HOST))
        assertEquals(text("shopImport.frameLine"), words(SHOP_SIGN_IN_LINE))

        val refused = opens()
        compose.runOnUiThread { windows.at(refused, "https://accounts.google.com/v3/signin/rejected?rrk=46") }
        settle()
        assertFalse(exists(SHOP_SIGN_IN_WINDOW))
        assertTrue(exists(SHOP_SIGN_IN_PAGE))
        assertEquals("Google won’t sign you in here. Use your Amazon password if you have one.", words(SHOP_SIGN_IN_LINE))
        assertEquals(List<String?>(3) { "amazon.fr" }, counted("shop-import-window-shown"))
        assertEquals(listOf<String?>("amazon.fr"), counted("shop-import-window-refused"))
        assertEquals("google", source.spots[source.actions.indexOf("shop-import-window-refused")])
    }

    /** Reload reloads the page; a page that didn't load says so, and Try again makes it afresh at the orders. */
    @Test
    fun aPageThatDidntLoadIsMadeAfresh() {
        val page = signIn()
        press(SHOP_SIGN_IN_RELOAD)
        assertEquals(1, page.reloads)
        compose.runOnUiThread { page.events.failed() }
        settle()
        assertTrue(shows(amazonText("shopImport.loadFailed")))
        press(SHOP_SIGN_IN_AGAIN)
        assertFalse(exists(SHOP_SIGN_IN_FAILED))
        assertEquals(2, source.shopPages.made.size)
        assertEquals(1, page.torn)
        assertEquals(listOf("https://www.amazon.fr/your-orders/orders"), source.shopPages.made.last().loads)
    }

    /**
     * A page the shop's button waits for (eBay's spins) and that doesn't come within 30 seconds didn't load; it shows if
     * it comes after all. A page all loaded that only fetches another ahead waits for none.
     */
    @Test
    fun aPageThatDoesntComeDidntLoad() {
        val page = signIn()
        page.at("https://www.amazon.fr/ap/signin")
        fun waiting(on: Boolean, progress: Int) {
            compose.runOnUiThread {
                page.events.progress(progress)
                page.events.waiting(on)
            }
            settle()
        }
        waiting(true, progress = 100)
        pass(35_000)
        assertFalse(exists(SHOP_SIGN_IN_FAILED))

        waiting(true, progress = 10)
        pass(20_000)
        waiting(false, progress = 40)
        pass(35_000)
        assertFalse(exists(SHOP_SIGN_IN_FAILED))

        waiting(true, progress = 10)
        pass(25_000)
        assertFalse(exists(SHOP_SIGN_IN_FAILED))
        pass(5_000)
        assertTrue(shows(amazonText("shopImport.loadFailed")))
        waiting(false, progress = 40)
        assertFalse(exists(SHOP_SIGN_IN_FAILED))
        assertTrue(exists(SHOP_SIGN_IN))
        assertEquals(1, source.shopPages.made.size)
    }

    /**
     * A page the shop sent off its site, where the frame doesn't go, never comes: the frame says at once that it didn't
     * load, and Try again starts at the orders, which connect where the shop had signed the reader in.
     */
    @Test
    fun aPageOffTheSiteDidntLoadAndTryAgainStartsAtTheOrders() {
        val page = signIn()
        page.at("https://www.amazon.fr/ap/signin")
        compose.runOnUiThread {
            page.events.waiting(true)
            page.events.refused()
        }
        settle()
        assertTrue(shows(amazonText("shopImport.loadFailed")))
        press(SHOP_SIGN_IN_AGAIN)
        assertFalse(exists(SHOP_SIGN_IN_FAILED))
        pass(35_000)
        assertFalse(exists(SHOP_SIGN_IN_FAILED))
        val next = source.shopPages.made.last()
        assertEquals(listOf("https://www.amazon.fr/your-orders/orders"), next.loads)
        next.at("https://www.amazon.fr/your-orders/orders")
        assertEquals(listOf<String?>("amazon.fr"), counted("shop-import-connected"))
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
