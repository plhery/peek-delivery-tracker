package com.plhery.peekdeliverytracker.ui.deliveries

import androidx.activity.ComponentActivity
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.test.hasContentDescription
import androidx.compose.ui.test.hasTestTag
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.v2.createAndroidComposeRule
import androidx.compose.ui.test.onAllNodesWithTag
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollToKey
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.core.AppLanguage
import com.plhery.peekdeliverytracker.core.AuthUser
import com.plhery.peekdeliverytracker.core.AuthenticationState
import com.plhery.peekdeliverytracker.core.DeviceOrders
import com.plhery.peekdeliverytracker.core.Localizer
import com.plhery.peekdeliverytracker.core.ShopShown
import com.plhery.peekdeliverytracker.core.api.FromShop
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.ParcelOrder
import com.plhery.peekdeliverytracker.core.api.ShopId
import com.plhery.peekdeliverytracker.core.isDelivered
import com.plhery.peekdeliverytracker.ui.PHONE
import com.plhery.peekdeliverytracker.ui.RootHost
import java.util.UUID
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Rule
import org.junit.Test
import org.junit.rules.RuleChain
import org.junit.runner.RunWith
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * The shop an order or a parcel was bought from: an order's card in its shop's colours, with its stage, the day it was
 * ordered and no "Add number", those settled last, and its page; a parcel card's pill naming its shop by the carrier's
 * mark, which TalkBack reads "From Amazon", and the pill on its page. Each is counted shown once and opened, by shop.
 */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = PHONE)
class ShopCardsTest {
    private val compose = createAndroidComposeRule<ComponentActivity>()

    @get:Rule
    val rules: RuleChain = RuleChain.outerRule(ZurichTime()).around(compose)

    private lateinit var source: FakeDeliveries
    private lateinit var deliveries: DeliveriesState
    private val localizer = Localizer(AppLanguage.En, variant = "android")
    private val reader = AuthenticationState.SignedIn(AuthUser(UUID(0, 11), email = "reader@example.com"))
    private val headphones = ParcelOrderFixtures.headphones
    private val mug = ParcelOrderFixtures.mug
    private val poster = ParcelOrderFixtures.poster
    private val shoes = ParcelOrderFixtures.shoes

    @Before
    fun forget() = ShopShown.reset()

    /** Two parcels on their way and one delivered, from the demo's, each but the delivered one bought from [shop]. */
    private fun parcels(shop: FromShop? = null): List<Parcel> {
        val all = DemoCards.parcels().filter { it.archivedAt == null }
        return all.filter { !it.isDelivered }.take(2).map { it.copy(fromShop = shop) } + all.first { it.isDelivered }
    }

    /** The list of [session]: an account's [orders] from the service, or a guest's kept on this phone. */
    private fun show(parcels: List<Parcel> = parcels(), orders: List<ParcelOrder> = listOf(headphones), session: AuthenticationState = reader) {
        source = FakeDeliveries(parcels, session)
        if (session == AuthenticationState.Welcome) DeviceOrders(source.deviceOrderDefaults).save(orders) else source.parcelOrdersClient.orders = orders
        compose.setContent {
            CompositionLocalProvider(LocalDeliveriesState provides { deliveries = it }) {
                RootHost(state = session, source = source, reduceMotion = true)
            }
        }
        settle()
    }

    private fun settle() {
        compose.mainClock.advanceTimeBy(1_000)
        compose.waitForIdle()
    }

    private fun text(key: String, variables: Map<String, Any> = emptyMap()) = localizer.text(key, variables)

    private fun key(order: ParcelOrder) = "order-${order.id}"

    private fun exists(tag: String): Boolean = compose.onAllNodesWithTag(tag, useUnmergedTree = true).fetchSemanticsNodes().isNotEmpty()

    private fun says(words: String): Boolean = compose.onAllNodes(hasText(words), useUnmergedTree = true).fetchSemanticsNodes().isNotEmpty()

    private fun scrollTo(order: ParcelOrder) {
        compose.onNodeWithTag(PARCEL_LIST).performScrollToKey(key(order))
        compose.waitForIdle()
    }

    /** What each order card reads, top to bottom. */
    private fun reads(): List<String> = compose.onAllNodesWithTag(ORDER_CARD).fetchSemanticsNodes().map {
        it.config.getOrNull(SemanticsProperties.ContentDescription)?.joinToString().orEmpty()
    }

    /** The actions counted, each with its reason. */
    private fun counted(): List<Pair<String, String?>> = source.actions.zip(source.reasons).filter { it.first.startsWith("shop-") }

    // An order's card

    @Test
    fun aShopsOrderReadsItsShopItsStageAndTheDayItWasOrderedWithoutAddNumber() {
        show()
        scrollTo(headphones)
        assertEquals(
            listOf("Amazon, Wireless headphones, ${text("order.stage.shipped")}, ${text("order.ordered", mapOf("date" to "Mon 26 Oct"))}"),
            reads(),
        )
        assertTrue(says(text("order.ordered", mapOf("date" to "Mon 26 Oct"))))
        assertFalse(exists(ORDER_ADD_NUMBER))
    }

    @Test
    fun anOrderedOneWaitsForItsShopAndOneWithoutAShopStillTakesItsNumber() {
        show(orders = listOf(shoes, mug))
        scrollTo(mug)
        assertEquals(
            listOf(
                "Running shoes, ${text("order.status")}",
                "Temu, Travel mug, ${text("shopWait.status", mapOf("shop" to "Temu"))}, ${text("order.ordered", mapOf("date" to "Tue 27 Oct"))}",
            ),
            reads(),
        )
        // Only the order that names no shop, and no day, offers "Add number".
        assertEquals(1, compose.onAllNodesWithTag(ORDER_ADD_NUMBER).fetchSemanticsNodes().size)
    }

    @Test
    fun ordersTheirShopDeliveredOrCancelledComeLast() {
        show(orders = listOf(poster, shoes, headphones))
        val orders = deliveries.itemKeys.map { it.toString() }.filter { it.startsWith("order-") }
        assertEquals(listOf(key(shoes), key(headphones), key(poster)), orders)
    }

    @Test
    fun eachShopsCardIsCountedShownOnceAndOpenedByShop() {
        show(orders = listOf(shoes, headphones, poster))
        scrollTo(poster)
        assertEquals(listOf("shop-order-shown" to "amazon", "shop-order-shown" to "other"), counted())

        // Drawn again, it isn't counted again.
        compose.onNodeWithTag(PARCEL_LIST).performScrollToKey("section-Delivered")
        settle()
        scrollTo(poster)
        assertEquals(2, counted().size)

        compose.onNode(hasTestTag(ORDER_CARD) and hasContentDescription("Wireless headphones", substring = true)).performClick()
        settle()
        assertEquals(headphones.id, deliveries.navigator.navigation.shown)
        assertEquals("shop-order-open" to "amazon", counted().last())
    }

    /** A guest's orders and parcels are drawn and counted by the same cards as an account's. */
    @Test
    fun aGuestsShopOrdersAndParcelsReadAndAreCountedAsAnAccountsAre() {
        show(parcels = parcels(FromShop(ShopId.Amazon, "Amazon")), orders = listOf(shoes, headphones, poster), session = AuthenticationState.Welcome)
        scrollTo(poster)
        assertEquals(
            listOf(
                "Running shoes, ${text("order.status")}",
                "Amazon, Wireless headphones, ${text("order.stage.shipped")}, ${text("order.ordered", mapOf("date" to "Mon 26 Oct"))}",
                "Corner Print Shop, Gallery poster, ${text("order.stage.cancelled")}",
            ),
            reads(),
        )
        assertEquals(
            listOf("shop-badge-shown" to "amazon", "shop-badge-shown" to "amazon", "shop-order-shown" to "amazon", "shop-order-shown" to "other"),
            counted(),
        )
        compose.onNode(hasTestTag(ORDER_CARD) and hasContentDescription("Wireless headphones", substring = true)).performClick()
        settle()
        assertEquals("shop-order-open" to "amazon", counted().last())
        assertEquals(emptyList<String>(), source.parcelOrdersClient.requests)
    }

    // An order's page

    @Test
    fun theOrdersPageWearsItsShopAndSaysItsStageAndTheDayItWasOrdered() {
        show()
        scrollTo(headphones)
        compose.onAllNodesWithTag(ORDER_CARD)[0].performClick()
        settle()
        assertTrue(says(text("order.stage.shipped")))
        assertTrue(says(text("order.orderedOn", mapOf("date" to "Mon 26 Oct"))))
        assertTrue(exists(ORDER_PAGE_ORDERED))
        assertTrue(says(text("order.added", mapOf("date" to "Wed 28 Oct"))))
    }

    @Test
    fun anOrderWithoutADayHasNoOrderedLine() {
        show(orders = listOf(shoes))
        scrollTo(shoes)
        compose.onAllNodesWithTag(ORDER_CARD)[0].performClick()
        settle()
        assertFalse(exists(ORDER_PAGE_ORDERED))
    }

    // A parcel's pill

    /** How many cards wear their shop's pill. */
    private fun badges(): Int = compose.onAllNodesWithTag(CARD_SHOP_BADGE, useUnmergedTree = true).fetchSemanticsNodes().size

    @Test
    fun aShopsParcelWearsItsPillReadsWhereItCameFromAndIsCountedShownOnceAndOpened() {
        show(parcels = parcels(FromShop(ShopId.Amazon, "Amazon")), orders = emptyList())
        val line = text("parcel.fromShop", mapOf("shop" to "Amazon"))
        // On Next up's card and on the card after it, in place of a line under the name, which TalkBack still reads.
        assertEquals(2, badges())
        assertFalse(exists(CARD_SHOP_LINE))
        assertFalse(says(line))
        assertEquals(2, compose.onAllNodes(hasContentDescription(line, substring = true)).fetchSemanticsNodes().size)
        assertEquals(listOf("shop-badge-shown" to "amazon", "shop-badge-shown" to "amazon"), counted())

        // Drawn again, it isn't counted again.
        compose.onNodeWithTag(PARCEL_LIST).performScrollToKey("section-Delivered")
        settle()
        assertEquals(2, counted().size)

        compose.onAllNodes(hasContentDescription(line, substring = true))[1].performClick()
        settle()
        assertEquals(listOf("shop-badge-open" to "amazon", "shop-badge-page-shown" to "amazon"), counted().drop(2))
    }

    @Test
    fun aParcelWhoseNameSaysItsShopStillWearsItsPill() {
        val named = parcels(FromShop(ShopId.Amazon, "Amazon")).mapIndexed { index, parcel -> if (index < 2) parcel.copy(label = "Amazon order $index") else parcel }
        show(parcels = named, orders = emptyList())
        assertEquals(2, badges())
        assertEquals(listOf("shop-badge-shown" to "amazon", "shop-badge-shown" to "amazon"), counted())
    }

    @Test
    fun aShopTheAppDoesntKnowIsCountedAsOther() {
        show(parcels = parcels(FromShop(null, "Corner Print Shop")), orders = emptyList())
        assertEquals(2, badges())
        assertEquals(listOf("shop-badge-shown" to "other", "shop-badge-shown" to "other"), counted())
    }

    @Test
    fun theParcelsPageWearsThePillUnderTheCarrierAndCountsItOnceWhileTheAppRuns() {
        val parcels = parcels(FromShop(ShopId.Amazon, "Amazon"))
        show(parcels = parcels, orders = emptyList())
        compose.runOnUiThread { deliveries.navigator.open(parcels[1].id) }
        settle()
        assertTrue(exists(PAGE_SHOP_BADGE))
        assertEquals(1, counted().count { it == "shop-badge-page-shown" to "amazon" })

        // Back to the list and in again: shown once for each parcel while the app runs.
        compose.runOnUiThread { deliveries.navigator.pop(emptyList()) }
        settle()
        compose.runOnUiThread { deliveries.navigator.open(parcels[1].id) }
        settle()
        assertEquals(1, counted().count { it == "shop-badge-page-shown" to "amazon" })
    }

    @Test
    fun aParcelWithoutAShopWearsNoPill() {
        show(parcels = parcels(), orders = emptyList())
        assertEquals(0, badges())
        compose.runOnUiThread { deliveries.navigator.open(parcels()[0].id) }
        settle()
        assertFalse(exists(PAGE_SHOP_BADGE))
        assertEquals(emptyList<Pair<String, String?>>(), counted())
    }
}
