package com.plhery.peekdeliverytracker.ui.deliveries

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.test.hasContentDescription
import androidx.compose.ui.test.hasTestTag
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.compose.ui.test.onAllNodesWithTag
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollToKey
import androidx.compose.ui.test.performTextReplacement
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.core.AuthUser
import com.plhery.peekdeliverytracker.core.AuthenticationState
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.ParcelOrder
import com.plhery.peekdeliverytracker.core.isDelivered
import com.plhery.peekdeliverytracker.ui.PHONE
import com.plhery.peekdeliverytracker.ui.RootHost
import com.plhery.peekdeliverytracker.ui.SHOT
import com.plhery.peekdeliverytracker.ui.screenshot
import java.util.UUID
import org.junit.Rule
import org.junit.Test
import org.junit.rules.RuleChain
import org.junit.runner.RunWith
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * Orders without a number and shop waits, light and dark: their cards among parcels, an order's page empty, with a
 * number typed and with its ••• menu open, a shop wait's page, and Add for an account, empty and with a name alone;
 * orders that name their shop, in its colours, and the page of one shipped.
 */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = PHONE)
class AwaitedScreenshotTest {
    private val compose = createComposeRule()

    @get:Rule
    val rules: RuleChain = RuleChain.outerRule(ZurichTime()).around(compose)

    private val reader = AuthenticationState.SignedIn(AuthUser(UUID(0, 11), email = "reader@example.com"))
    private val shoes = ParcelOrderFixtures.shoes
    private val lamp = ParcelOrderFixtures.lamp
    private val coat = ShopWaitFixtures.coat

    /** Two parcels on their way and one delivered, from the demo's. */
    private fun parcels(): List<Parcel> {
        val all = DemoCards.parcels().filter { it.archivedAt == null }
        return all.filter { !it.isDelivered }.take(2) + all.first { it.isDelivered }
    }

    private fun show(dark: Boolean, orders: List<ParcelOrder> = listOf(shoes, lamp)) {
        val source = FakeDeliveries(parcels(), reader)
        source.parcelOrdersClient.orders = orders
        source.shopWaitsClient.waits = listOf(coat)
        compose.setContent {
            Box(Modifier.fillMaxSize().testTag(SHOT)) {
                RootHost(state = reader, dark = dark, source = source, reduceMotion = true)
            }
        }
        settle()
    }

    private fun settle() {
        compose.mainClock.advanceTimeBy(1_000)
        compose.waitForIdle()
    }

    private fun click(tag: String) {
        compose.onNodeWithTag(tag).performClick()
        settle()
    }

    private fun theme(dark: Boolean) = if (dark) "dark" else "light"

    private fun list(dark: Boolean) {
        show(dark)
        compose.onNodeWithTag(PARCEL_LIST).performScrollToKey("shopWait-${coat.id}")
        settle()
        compose.screenshot("awaited_list_${theme(dark)}")
    }

    private fun orderPage(dark: Boolean, then: () -> String) {
        show(dark)
        compose.onNodeWithTag(PARCEL_LIST).performScrollToKey("order-${shoes.id}")
        settle()
        compose.onAllNodesWithTag(ORDER_CARD)[0].performClick()
        settle()
        compose.screenshot("${then()}_${theme(dark)}")
    }

    @Test fun listLight() = list(false)

    @Test fun listDark() = list(true)

    @Test fun orderPageLight() = orderPage(false) { "awaited_order_page" }

    @Test fun orderPageDark() = orderPage(true) { "awaited_order_page" }

    private fun typed(dark: Boolean) = orderPage(dark) {
        compose.onNodeWithTag(ORDER_PAGE_NUMBER).performTextReplacement("1Z999AA10123456784")
        settle()
        "awaited_order_typed"
    }

    @Test fun orderTypedLight() = typed(false)

    @Test fun orderTypedDark() = typed(true)

    private fun menu(dark: Boolean) = orderPage(dark) {
        click(PAGE_MENU_BUTTON)
        "awaited_order_menu"
    }

    @Test fun orderMenuLight() = menu(false)

    @Test fun orderMenuDark() = menu(true)

    private fun waitPage(dark: Boolean) {
        show(dark)
        compose.onNodeWithTag(PARCEL_LIST).performScrollToKey("shopWait-${coat.id}")
        settle()
        click(SHOP_WAIT_CARD)
        compose.screenshot("awaited_wait_page_${theme(dark)}")
    }

    private val shopOrders = listOf(ParcelOrderFixtures.poster, ParcelOrderFixtures.headphones, ParcelOrderFixtures.mug)

    private fun shopList(dark: Boolean) {
        show(dark, shopOrders)
        compose.onNodeWithTag(PARCEL_LIST).performScrollToKey("order-${ParcelOrderFixtures.poster.id}")
        settle()
        compose.screenshot("awaited_shop_list_${theme(dark)}")
    }

    @Test fun shopListLight() = shopList(false)

    @Test fun shopListDark() = shopList(true)

    private fun shopPage(dark: Boolean) {
        show(dark, shopOrders)
        compose.onNodeWithTag(PARCEL_LIST).performScrollToKey("order-${ParcelOrderFixtures.headphones.id}")
        settle()
        compose.onNode(hasTestTag(ORDER_CARD) and hasContentDescription("Wireless headphones", substring = true)).performClick()
        settle()
        compose.screenshot("awaited_shop_order_page_${theme(dark)}")
    }

    @Test fun shopPageLight() = shopPage(false)

    @Test fun shopPageDark() = shopPage(true)

    @Test fun waitPageLight() = waitPage(false)

    @Test fun waitPageDark() = waitPage(true)

    private fun add(dark: Boolean, name: String?) {
        show(dark)
        click(ADD_BUTTON)
        if (name != null) {
            compose.onNodeWithTag(ADD_NAME).performTextReplacement(name)
            settle()
        }
        compose.screenshot("awaited_add_${if (name == null) "empty" else "named"}_${theme(dark)}")
    }

    @Test fun addEmptyLight() = add(false, null)

    @Test fun addEmptyDark() = add(true, null)

    @Test fun addNamedLight() = add(false, "Desk lamp")

    @Test fun addNamedDark() = add(true, "Desk lamp")
}
