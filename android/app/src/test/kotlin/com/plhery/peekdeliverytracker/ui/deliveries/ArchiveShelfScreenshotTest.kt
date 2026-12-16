package com.plhery.peekdeliverytracker.ui.deliveries

import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.core.AppLanguage
import com.plhery.peekdeliverytracker.core.api.FromShop
import com.plhery.peekdeliverytracker.core.api.ParcelOrder
import com.plhery.peekdeliverytracker.core.api.ShopId
import com.plhery.peekdeliverytracker.ui.screenshot
import org.junit.Rule
import org.junit.Test
import org.junit.rules.RuleChain
import org.junit.runner.RunWith
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * The archive under the deliveries as the iPhone's list draws it on its captures (A-S39, A-S40): closed, its header
 * alone; and open, the archived parcels' rows on one surface, then the archived orders', each a shipping box in its
 * shop's ink.
 */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = CARD_PHONE)
class ArchiveShelfScreenshotTest {
    private val compose = createComposeRule()

    @get:Rule
    val rules: RuleChain = RuleChain.outerRule(ZurichTime()).around(compose)

    @Test
    fun closedLight() = shot("shelf_closed_light", expanded = false)

    @Test
    fun closedDark() = shot("shelf_closed_dark", expanded = false, dark = true)

    @Test
    fun openLight() = shot("shelf_open_light", expanded = true)

    @Test
    fun openDark() = shot("shelf_open_dark", expanded = true, dark = true)

    @Test
    fun openWithOrdersLight() = shot("shelf_open_orders_light", expanded = true, orders = archivedOrders)

    @Test
    fun openWithOrdersDark() = shot("shelf_open_orders_dark", expanded = true, dark = true, orders = archivedOrders)

    @Test
    fun openGerman() = shot("shelf_open_de_light", expanded = true, language = AppLanguage.De)

    /** The parcel shown beside the list, tinted with the ink. */
    @Test
    fun selectedLight() = shot("shelf_selected_light", expanded = true, selected = 1)

    @Test
    fun selectedDark() = shot("shelf_selected_dark", expanded = true, dark = true, selected = 1)

    /** At twice the text size, one of the accessibility sizes: no symbols, the words wrap and the day goes under them. */
    @Test
    fun largeText() = shot("shelf_open_light_text2", expanded = true, fontScale = 2f)

    @Test
    fun largeTextDark() = shot("shelf_open_dark_text2", expanded = true, dark = true, fontScale = 2f)

    /** Parcels bought from a shop: the pill after the carrier and status with its whole name or a good part of a long one, else under them. */
    @Test
    fun fromShopsLight() = shot("shelf_open_shops_light", expanded = true, shops = true)

    @Test
    fun fromShopsDark() = shot("shelf_open_shops_dark", expanded = true, dark = true, shops = true)

    /** At twice the text size the pill goes under the carrier and status. */
    @Test
    fun fromShopsLargeText() = shot("shelf_open_shops_light_text2", expanded = true, fontScale = 2f, shops = true)

    private fun shot(
        name: String,
        expanded: Boolean,
        dark: Boolean = false,
        language: AppLanguage = AppLanguage.En,
        fontScale: Float = 1f,
        selected: Int? = null,
        orders: List<ParcelOrder> = emptyList(),
        shops: Boolean = false,
    ) {
        val archived = DemoCards.archived(language)
        // The first from Amazon, the second from a shop with a long name.
        val parcels = if (!shops) archived else archived.mapIndexed { index, parcel ->
            when (index) {
                0 -> parcel.copy(fromShop = FromShop(ShopId.Amazon, "Amazon"))
                1 -> parcel.copy(fromShop = LONG_SHOP)
                else -> parcel
            }
        }
        compose.setContent {
            CardHost(language, dark, fontScale) {
                ArchiveShelf(
                    parcels, expanded = expanded, onExpandedChange = {}, onOpen = {},
                    selected = selected?.let { parcels[it].id }, orders = orders,
                )
            }
        }
        compose.screenshot(name)
    }

    /** An order from a shop and one that names none. */
    private val archivedOrders = listOf(ParcelOrderFixtures.headphones, ParcelOrderFixtures.lamp)
        .map { it.copy(archivedAt = ParcelOrderFixtures.ARCHIVED_AT) }
}
