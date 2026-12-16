package com.plhery.peekdeliverytracker.ui.deliveries

import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.core.AppLanguage
import com.plhery.peekdeliverytracker.core.api.FromShop
import com.plhery.peekdeliverytracker.core.api.ShopId
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.SyncStatus
import com.plhery.peekdeliverytracker.ui.screenshot
import org.junit.Rule
import org.junit.Test
import org.junit.rules.RuleChain
import org.junit.runner.RunWith
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * The Next up card as the iPhone's list draws it on its captures (A-S34): the demo's trainers waiting at a kiosk, their
 * route across the top of the card; a parcel whose scans have no places; one just delivered; one whose update failed;
 * the parcel shown beside the list; and Peek AI's "?" after a day it doubts.
 */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = CARD_PHONE)
class NextDeliveryPassScreenshotTest {
    private val compose = createComposeRule()

    @get:Rule
    val rules: RuleChain = RuleChain.outerRule(ZurichTime()).around(compose)

    @Test
    fun routeLight() = shot("nextup_route_light") { DemoCards.parcel("New trainers") }

    @Test
    fun routeDark() = shot("nextup_route_dark", dark = true) { DemoCards.parcel("New trainers") }

    /** #72: a scan the reader hasn't seen, a dot first on the status line. */
    @Test
    fun newUpdateLight() = shot("nextup_new_light", newUpdate = true) { DemoCards.parcel("New trainers") }

    /** Bought from a shop: "From Temu" under its name. */
    @Test
    fun fromShopLight() = shot("nextup_from_shop_light") { DemoCards.parcel("New trainers").copy(fromShop = FromShop(ShopId.Temu, "Temu")) }

    @Test
    fun fromShopDark() = shot("nextup_from_shop_dark", dark = true) { DemoCards.parcel("New trainers").copy(fromShop = FromShop(ShopId.Temu, "Temu")) }

    /** A long shop's name on a narrow phone: the pill cut short before "Next up". */
    @Test
    @Config(qualifiers = "w320dp-h700dp-xhdpi")
    fun fromALongShopOnANarrowPhone() = shot("nextup_from_long_shop_narrow_light") { DemoCards.parcel("New trainers").copy(fromShop = LONG_SHOP) }

    @Test
    fun fromShopLargeText() = shot("nextup_from_shop_light_text2", fontScale = 2f) { DemoCards.parcel("New trainers").copy(fromShop = FromShop(ShopId.Temu, "Temu")) }

    @Test
    fun routeGerman() = shot("nextup_route_de_light", AppLanguage.De) { DemoCards.parcel("New trainers", AppLanguage.De) }

    @Test
    fun routeLargeText() = shot("nextup_route_light_text2", fontScale = 2f) { DemoCards.parcel("New trainers") }

    @Test
    fun routeLargeTextDark() = shot("nextup_route_dark_text2", dark = true, fontScale = 2f) { DemoCards.parcel("New trainers") }

    /** With Increase Contrast: the carrier's darker ink and the map's firmer lines. */
    @Test
    fun increasedContrastLight() = shot("nextup_route_light_contrast", highContrast = true) { DemoCards.parcel("New trainers") }

    @Test
    fun increasedContrastDark() = shot("nextup_route_dark_contrast", dark = true, highContrast = true) { DemoCards.parcel("New trainers") }

    @Test
    fun withoutAPlaceLight() = shot("nextup_unplaced_light") { DemoCards.parcel("35mm film rolls") }

    @Test
    fun withoutAPlaceDark() = shot("nextup_unplaced_dark", dark = true) { DemoCards.parcel("35mm film rolls") }

    /** At its label, An Post's day doubted by Peek AI: its "?" after the status and the date. */
    @Test
    fun peekAiDoubtLight() = shot("nextup_peek_ai_doubt_light", peekAi = true) { DemoCards.doubted() }

    @Test
    fun arrivedLight() = shot("nextup_arrived_light", arrived = true) { DemoCards.parcel("Coffee beans") }

    @Test
    fun arrivedDark() = shot("nextup_arrived_dark", dark = true, arrived = true) { DemoCards.parcel("Coffee beans") }

    @Test
    fun updateFailedLight() = shot("nextup_failed_light") { failed() }

    @Test
    fun updateFailedDark() = shot("nextup_failed_dark", dark = true) { failed() }

    @Test
    fun selectedLight() = shot("nextup_selected_light", selected = true) { DemoCards.parcel("New trainers") }

    @Test
    fun selectedDark() = shot("nextup_selected_dark", dark = true, selected = true) { DemoCards.parcel("New trainers") }

    private fun failed(): Parcel = DemoCards.parcel("Moon lamp").copy(syncStatus = SyncStatus.Error)

    private fun shot(
        name: String,
        language: AppLanguage = AppLanguage.En,
        dark: Boolean = false,
        fontScale: Float = 1f,
        highContrast: Boolean = false,
        arrived: Boolean = false,
        selected: Boolean = false,
        newUpdate: Boolean = false,
        peekAi: Boolean = false,
        parcel: () -> Parcel,
    ) {
        compose.waitsForMaps()
        val shown = parcel()
        compose.setContent {
            CardHost(language, dark, fontScale, highContrast) {
                NextDeliveryPass(shown, onOpen = {}, arrived = arrived, selected = selected, newUpdate = newUpdate, peekAi = peekAi)
            }
        }
        compose.screenshot(name)
    }
}
