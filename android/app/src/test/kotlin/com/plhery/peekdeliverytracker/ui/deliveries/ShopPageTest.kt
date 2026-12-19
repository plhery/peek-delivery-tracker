package com.plhery.peekdeliverytracker.ui.deliveries

import androidx.activity.ComponentActivity
import androidx.compose.ui.test.assertContentDescriptionEquals
import androidx.compose.ui.test.assertTextEquals
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.v2.createAndroidComposeRule
import androidx.compose.ui.test.onAllNodesWithTag
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollToKey
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.core.AuthUser
import com.plhery.peekdeliverytracker.core.AuthenticationState
import com.plhery.peekdeliverytracker.core.DeliveryAnalytics
import com.plhery.peekdeliverytracker.core.ParcelMenuItem
import com.plhery.peekdeliverytracker.core.ShopShown
import com.plhery.peekdeliverytracker.core.api.FromShop
import com.plhery.peekdeliverytracker.core.api.OrderStage
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.ParcelOrder
import com.plhery.peekdeliverytracker.core.api.ShopId
import com.plhery.peekdeliverytracker.core.api.TrackingEvent
import com.plhery.peekdeliverytracker.core.api.TrackingStage
import com.plhery.peekdeliverytracker.ui.PHONE
import com.plhery.peekdeliverytracker.ui.RootHost
import java.util.UUID
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Rule
import org.junit.Test
import org.junit.rules.RuleChain
import org.junit.runner.RunWith
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * The shop's order page Peek keeps for the account's own parcel or order (the web's `shopPage.ts`): the ••• menu's "See
 * the order at Amazon", read once pressed and opened in the browser, a failure said on the page, and each counted by
 * place and shop; and the parcel page's line with the shop's word, before the carrier's first scan.
 */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = PHONE)
class ShopPageTest {
    private val compose = createAndroidComposeRule<ComponentActivity>()

    @get:Rule
    val rules: RuleChain = RuleChain.outerRule(ZurichTime()).around(compose)

    private lateinit var source: FakeDeliveries
    private val reader = AuthenticationState.SignedIn(AuthUser(UUID(0, 11), email = "reader@example.com"))
    private val amazon = FromShop(ShopId.Amazon, "Amazon")
    private val gift = DemoCards.parcel("Birthday gift")

    /** A page Peek keeps, synthetic: no shop serves it. */
    private val page = "https://shop.example/orders/SYNTH-0001?token=synthetic"

    @Before
    fun forget() = ShopShown.reset()

    /** The demo's parcels for `session`, the birthday gift as `gift` makes it, and the account's `orders`. */
    private fun show(
        session: AuthenticationState = reader,
        orders: List<ParcelOrder> = emptyList(),
        guest: Boolean = false,
        gift: (Parcel) -> Parcel = { it.copy(shopPage = true, fromShop = amazon) },
    ) {
        source = FakeDeliveries(DemoCards.parcels().map { if (it.id == this.gift.id) gift(it) else it }, session)
        source.isGuest = guest
        source.parcelOrdersClient.orders = orders
        compose.setContent { RootHost(state = session, source = source, reduceMotion = true) }
        settle()
    }

    private fun settle() {
        compose.mainClock.advanceTimeBy(1_000)
        compose.waitForIdle()
    }

    private fun exists(tag: String): Boolean = compose.onAllNodesWithTag(tag, useUnmergedTree = true).fetchSemanticsNodes().isNotEmpty()

    private fun says(words: String): Boolean = compose.onAllNodes(hasText(words, substring = true)).fetchSemanticsNodes().isNotEmpty()

    private fun openGift() {
        compose.openCard("Birthday gift")
        settle()
        compose.onNodeWithTag(PAGE_STATUS, useUnmergedTree = true).assertExists()
    }

    private fun openMenu() {
        compose.onNodeWithTag(PAGE_MENU_BUTTON).performClick()
        settle()
        compose.onNodeWithTag(PAGE_MENU).assertExists()
    }

    private fun shopItem() = compose.onNodeWithTag(menuItemTag(ParcelMenuItem.ShopPage))

    private fun offered(): Boolean = exists(menuItemTag(ParcelMenuItem.ShopPage))

    private fun opened(): String? = shadowOf(compose.activity.application).nextStartedActivity?.dataString

    /** The spot, reason and outcome each `action` was counted with, in order. */
    private fun counted(action: String) =
        source.actions.indices.filter { source.actions[it] == action }.map { Triple(source.spots[it], source.reasons[it], source.outcomes[it]) }

    // The parcel's menu

    @Test
    fun theAccountsOwnParcelOpensItsShopsOrderPageAndCountsIt() {
        show()
        source.keptShopPages[gift.id] = page
        openGift()
        openMenu()
        shopItem().assertContentDescriptionEquals("See the order at Amazon")
        assertEquals(listOf(Triple("parcel", "amazon", null)), counted(ShopShown.PAGE_SHOWN))
        assertTrue(source.shopPageReads.isEmpty())

        shopItem().performClick()
        settle()
        assertEquals(page, opened())
        assertEquals(listOf(gift.id), source.shopPageReads)
        assertEquals(listOf(Triple("parcel", "amazon", DeliveryAnalytics.Outcome.Success)), counted(ShopShown.PAGE_OPEN))
        assertFalse(exists(ACTION_ERROR))
        // The link goes to no counter.
        assertTrue(source.reasons.none { it?.contains("shop.example") == true })

        // Counted each time the menu opens offering it.
        openMenu()
        assertEquals(2, counted(ShopShown.PAGE_SHOWN).size)
    }

    @Test
    fun aParcelThatNamesNoShopOffersTheShopsPageCountedUnderOther() {
        show(gift = { it.copy(shopPage = true, fromShop = null) })
        source.keptShopPages[gift.id] = page
        openGift()
        openMenu()
        shopItem().assertContentDescriptionEquals("See the order at the shop")
        shopItem().performClick()
        settle()
        assertEquals(page, opened())
        assertEquals(listOf(Triple("parcel", "other", null)), counted(ShopShown.PAGE_SHOWN))
        assertEquals(listOf(Triple("parcel", "other", DeliveryAnalytics.Outcome.Success)), counted(ShopShown.PAGE_OPEN))
    }

    @Test
    fun aShopsPageThatIsNoLongerKeptSaysSoAndCountsAnError() {
        show()
        openGift()
        openMenu()
        shopItem().performClick()
        settle()
        assertNull(opened())
        assertTrue(says("Couldn’t open the shop’s page. Try again."))
        assertEquals(listOf(Triple("parcel", "amazon", DeliveryAnalytics.Outcome.Error)), counted(ShopShown.PAGE_OPEN))
    }

    @Test
    fun aLinkThatIsNoWebPagesOpensNothing() {
        show()
        source.keptShopPages[gift.id] = "intent://shop.example#Intent;scheme=https;end"
        openGift()
        openMenu()
        shopItem().performClick()
        settle()
        assertNull(opened())
        assertTrue(says("Couldn’t open the shop’s page. Try again."))
        assertEquals(listOf(DeliveryAnalytics.Outcome.Error), counted(ShopShown.PAGE_OPEN).map { it.third })
    }

    @Test
    fun aParcelWithoutAKeptPageOffersNone() {
        show(gift = { it.copy(fromShop = amazon) })
        openGift()
        openMenu()
        assertFalse(offered())
        assertTrue(counted(ShopShown.PAGE_SHOWN).isEmpty())
    }

    @Test
    fun theDemoOffersNone() {
        show(session = AuthenticationState.Demo)
        openGift()
        openMenu()
        assertFalse(offered())
        assertTrue(counted(ShopShown.PAGE_SHOWN).isEmpty())
    }

    @Test
    fun aGuestsParcelOffersNone() {
        show(session = AuthenticationState.Welcome, guest = true)
        openGift()
        openMenu()
        assertFalse(offered())
        assertTrue(counted(ShopShown.PAGE_SHOWN).isEmpty())
    }

    @Test
    fun aParcelReadThroughSomeoneElsesLinkOffersNone() {
        show()
        source.viewerLinks = mapOf(gift.id to "22222222222A")
        openGift()
        openMenu()
        assertFalse(offered())
        assertTrue(counted(ShopShown.PAGE_SHOWN).isEmpty())
    }

    // The shop's word on the page

    @Test
    fun theShopsWordShowsBeforeTheCarriersFirstScanCountedOnceAParcel() {
        show(gift = { it.copy(fromShop = amazon, shopStage = OrderStage.Shipped, trackingEvents = emptyList()) })
        openGift()
        compose.onNodeWithTag(PAGE_SHOP_STAGE, useUnmergedTree = true).assertTextEquals("Amazon says: shipped")
        assertEquals(listOf(Triple(null, "amazon", null)), counted(ShopShown.STAGE_SHOWN))

        // Opened again while the app runs, it isn't counted again.
        compose.activity.onBackPressedDispatcher.let { back -> compose.runOnUiThread { back.onBackPressed() } }
        settle()
        openGift()
        assertTrue(exists(PAGE_SHOP_STAGE))
        assertEquals(1, counted(ShopShown.STAGE_SHOWN).size)
    }

    @Test
    fun onceTheCarrierScannedItTheShopsWordGivesWayUnlessItCancelled() {
        val scan = { parcel: Parcel ->
            listOf(TrackingEvent(UUID(0, 9), parcel.id, TrackingStage.InTransit, "In transit", null, "2026-10-28T10:00:00Z"))
        }
        show(gift = { it.copy(fromShop = amazon, shopStage = OrderStage.Shipped, trackingEvents = scan(it)) })
        openGift()
        assertFalse(exists(PAGE_SHOP_STAGE))
        assertTrue(counted(ShopShown.STAGE_SHOWN).isEmpty())
    }

    @Test
    fun aCancelledOrderIsSaidEvenOnceScannedWithoutAShopNamed() {
        show(gift = { it.copy(fromShop = null, shopStage = OrderStage.Cancelled) })
        openGift()
        compose.onNodeWithTag(PAGE_SHOP_STAGE, useUnmergedTree = true).assertTextEquals("The shop says: cancelled")
        assertEquals(listOf(Triple(null, "other", null)), counted(ShopShown.STAGE_SHOWN))
    }

    // The order's menu

    private val headphones = ParcelOrderFixtures.headphones.copy(shopPage = true)

    private fun openOrder(order: ParcelOrder) {
        compose.onNodeWithTag(PARCEL_LIST).performScrollToKey("order-${order.id}")
        compose.waitForIdle()
        compose.onAllNodesWithTag(ORDER_CARD)[0].performClick()
        settle()
    }

    @Test
    fun theAccountsOrderOpensItsShopsOrderPageAndCountsIt() {
        show(orders = listOf(headphones))
        source.keptShopPages[headphones.id] = page
        openOrder(headphones)
        openMenu()
        compose.onNodeWithTag(ORDER_MENU_SHOP_PAGE).assertContentDescriptionEquals("See the order at Amazon")
        assertEquals(listOf(Triple("order", "amazon", null)), counted(ShopShown.PAGE_SHOWN))

        compose.onNodeWithTag(ORDER_MENU_SHOP_PAGE).performClick()
        settle()
        assertEquals(page, opened())
        assertEquals(listOf(headphones.id), source.shopPageReads)
        assertEquals(listOf(Triple("order", "amazon", DeliveryAnalytics.Outcome.Success)), counted(ShopShown.PAGE_OPEN))
    }

    @Test
    fun anOrdersPageThatCantBeReadIsSaidOnThePage() {
        show(orders = listOf(headphones))
        source.shopPageFailure = IllegalStateException("No connection")
        openOrder(headphones)
        openMenu()
        compose.onNodeWithTag(ORDER_MENU_SHOP_PAGE).performClick()
        settle()
        assertNull(opened())
        assertTrue(says("Couldn’t open the shop’s page. Try again."))
        assertEquals(listOf(Triple("order", "amazon", DeliveryAnalytics.Outcome.Error)), counted(ShopShown.PAGE_OPEN))
    }

    @Test
    fun anOrderWithoutAKeptPageOffersNone() {
        show(orders = listOf(ParcelOrderFixtures.headphones))
        openOrder(ParcelOrderFixtures.headphones)
        openMenu()
        assertTrue(exists(ORDER_MENU_RENAME))
        assertFalse(exists(ORDER_MENU_SHOP_PAGE))
        assertTrue(counted(ShopShown.PAGE_SHOWN).isEmpty())
    }
}
