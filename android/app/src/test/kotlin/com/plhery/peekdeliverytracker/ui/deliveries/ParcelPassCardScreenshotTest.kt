package com.plhery.peekdeliverytracker.ui.deliveries

import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.core.AppLanguage
import com.plhery.peekdeliverytracker.core.DateParser
import com.plhery.peekdeliverytracker.core.api.FromShop
import com.plhery.peekdeliverytracker.core.api.ParcelShop
import com.plhery.peekdeliverytracker.core.api.ShopId
import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.ShopPause
import com.plhery.peekdeliverytracker.core.api.SyncStatus
import com.plhery.peekdeliverytracker.core.api.TrackingStage
import com.plhery.peekdeliverytracker.ui.screenshot
import java.time.Duration
import org.junit.Rule
import org.junit.Test
import org.junit.rules.RuleChain
import org.junit.runner.RunWith
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * The cards of the parcels on their way as the iPhone's list draws them on its captures (A-S35): each carrier's tint,
 * with a date and without, with a route and without a place to draw; a card's problem kept on it (A-ST20); a parcel's
 * probable carrier (A-S103); a parcel just delivered among them; the parcel shown beside the list; and a scan the
 * reader hasn't seen (#72); Peek AI's "?" after a day it doubts.
 */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = CARD_PHONE)
class ParcelPassCardScreenshotTest {
    private val compose = createComposeRule()

    @get:Rule
    val rules: RuleChain = RuleChain.outerRule(ZurichTime()).around(compose)

    /** At customs: the status says all it needs, so the list's notice makes no flag. */
    @Test
    fun customsLight() = shot("card_customs_light", noticed = true) { DemoCards.parcel("Birthday gift") }

    @Test
    fun customsDark() = shot("card_customs_dark", dark = true, noticed = true) { DemoCards.parcel("Birthday gift") }

    @Test
    fun outForDeliveryLight() = shot("card_out_light") { DemoCards.parcel("Belgian chocolate") }

    @Test
    fun outForDeliveryDark() = shot("card_out_dark", dark = true) { DemoCards.parcel("Belgian chocolate") }

    @Test
    fun acceptedLight() = shot("card_accepted_light") { DemoCards.parcel("Trail weekend kit") }

    @Test
    fun acceptedDark() = shot("card_accepted_dark", dark = true) { DemoCards.parcel("Trail weekend kit") }

    @Test
    fun inTransitLight() = shot("card_transit_light") { DemoCards.parcel("Moon lamp") }

    @Test
    fun inTransitDark() = shot("card_transit_dark", dark = true) { DemoCards.parcel("Moon lamp") }

    /** #72: a scan the reader hasn't seen, a dot before the status in the card's ink. */
    @Test
    fun newUpdateLight() = shot("card_new_light", newUpdate = true) { DemoCards.parcel("Moon lamp") }

    @Test
    fun newUpdateDark() = shot("card_new_dark", dark = true, newUpdate = true) { DemoCards.parcel("Moon lamp") }

    /** Before the delivered check and on another carrier's tint. */
    @Test
    fun newUpdateOutForDeliveryLight() = shot("card_new_out_light", newUpdate = true) { DemoCards.parcel("Belgian chocolate") }

    /** Scans without places: no route. */
    @Test
    fun withoutAPlaceLight() = shot("card_unplaced_light") { DemoCards.parcel("35mm film rolls") }

    @Test
    fun withoutAPlaceDark() = shot("card_unplaced_dark", dark = true) { DemoCards.parcel("35mm film rolls") }

    /** At its label, An Post's day doubted by Peek AI: its "?" after the date, and no phrase under the status. */
    @Test
    fun peekAiDoubtLight() = shot("card_peek_ai_doubt_light", peekAi = true) { DemoCards.doubted() }

    @Test
    fun peekAiDoubtDark() = shot("card_peek_ai_doubt_dark", dark = true, peekAi = true) { DemoCards.doubted() }

    /** No estimate: no date. */
    @Test
    fun withoutADateLight() = shot("card_undated_light") { DemoCards.parcel("Kind of Blue") }

    @Test
    fun withoutADateDark() = shot("card_undated_dark", dark = true) { DemoCards.parcel("Kind of Blue") }

    @Test
    fun germanLight() = shot("card_transit_de_light", AppLanguage.De) { DemoCards.parcel("Moon lamp", AppLanguage.De) }

    @Test
    fun germanCustomsDark() =
        shot("card_customs_de_dark", AppLanguage.De, dark = true, noticed = true) { DemoCards.parcel("Birthday gift", AppLanguage.De) }

    /** At twice the text size, one of the accessibility sizes: the words take the card and the route goes. */
    @Test
    fun largeTextLight() = shot("card_transit_light_text2", fontScale = 2f) { DemoCards.parcel("Moon lamp") }

    @Test
    fun largeTextDark() = shot("card_transit_dark_text2", dark = true, fontScale = 2f) { DemoCards.parcel("Moon lamp") }

    @Test
    fun largeTextGerman() =
        shot("card_failed_attempt_de_light_text2", AppLanguage.De, fontScale = 2f, noticed = true) { missed(AppLanguage.De) }

    /** With Increase Contrast: the carriers' darker inks and the map's firmer lines. */
    @Test
    fun increasedContrastLight() = shot("card_transit_light_contrast", highContrast = true) { DemoCards.parcel("Moon lamp") }

    @Test
    fun increasedContrastDark() = shot("card_transit_dark_contrast", dark = true, highContrast = true) { DemoCards.parcel("Moon lamp") }

    /** Its scans unchanged for days: the list's notice naming the day of the last, with a clock, beside the status. */
    @Test
    fun stalledLight() = shot("card_stalled_light", noticed = true) { stalled() }

    @Test
    fun stalledDark() = shot("card_stalled_dark", dark = true, noticed = true) { stalled() }

    /** A missed delivery: the carrier waits on the reader, with a warning sign. */
    @Test
    fun failedAttemptLight() = shot("card_failed_attempt_light", noticed = true) { missed() }

    @Test
    fun failedAttemptDark() = shot("card_failed_attempt_dark", dark = true, noticed = true) { missed() }

    /** The latest update failed: the flag says so, with a turning arrow. */
    @Test
    fun updateFailedLight() = shot("card_update_failed_light", noticed = true) { failed() }

    @Test
    fun updateFailedDark() = shot("card_update_failed_dark", dark = true, noticed = true) { failed() }

    /** Bought from a shop: its pill 8 after the carrier's mark, its name whole. */
    @Test
    fun fromShopLight() = shot("card_from_shop_light") { DemoCards.parcel("Moon lamp").copy(fromShop = FromShop(ShopId.Amazon, "Amazon")) }

    @Test
    fun fromShopDark() = shot("card_from_shop_dark", dark = true) { DemoCards.parcel("Moon lamp").copy(fromShop = FromShop(ShopId.Amazon, "Amazon")) }

    /** A long shop's name on a narrow phone: the mark whole, the date on two lines, the pill beside cut to a good part. */
    @Test
    @Config(qualifiers = "w320dp-h700dp-xhdpi")
    fun fromALongShopOnANarrowPhone() = shot("card_from_long_shop_narrow_light") { DemoCards.parcel("Moon lamp").copy(fromShop = LONG_SHOP) }

    /** A long carrier's name on a narrow phone leaves a short shop's name no room beside it: the pill whole under the mark. */
    @Test
    @Config(qualifiers = "w320dp-h700dp-xhdpi")
    fun fromAShopOnATightRow() = shot("card_from_shop_tight_narrow_light") {
        DemoCards.parcel("Moon lamp").copy(carrier = CarrierId("hongbang-cross-border"), fromShop = FromShop(ShopId.Amazon, "Amazon"))
    }

    /** At twice the text size the date wraps onto two lines, which leaves the pill its room beside the mark. */
    @Test
    fun fromShopLargeText() = shot("card_from_shop_light_text2", fontScale = 2f) { DemoCards.parcel("Moon lamp").copy(fromShop = FromShop(ShopId.Amazon, "Amazon")) }

    /** Updates stopped where the shop was read: the pill by the mark, and the line under the name says why. */
    @Test
    fun fromShopStopped() = shot("card_from_shop_stopped_light") {
        DemoCards.parcel("Moon lamp").copy(
            carrier = CarrierId.AmazonLogistics, trackingNumber = "TBA312345678901",
            shop = ParcelShop("amazon.fr", readAt = "2026-12-10T08:00:00Z", paused = ShopPause.SignedOut), fromShop = FromShop(ShopId.Amazon, "Amazon"),
        )
    }

    @Test
    fun probableCarrierLight() = shot("card_probable_light") { DemoCards.probable() }

    @Test
    fun probableCarrierDark() = shot("card_probable_dark", dark = true) { DemoCards.probable() }

    @Test
    fun probableCarrierGerman() = shot("card_probable_de_light", AppLanguage.De) { DemoCards.probable(AppLanguage.De) }

    /** Just delivered and still among the parcels on their way: a tick, and not yet pale. */
    @Test
    fun arrivedLight() = shot("card_arrived_light", arrived = true) { DemoCards.parcel("Coffee beans") }

    /** Card 674: its carrier wrote the whole timeline ahead and confirmed only the label; the flag says it is pre-written. */
    @Test
    fun writtenAheadLight() = shot("card_written_ahead_light", noticed = true) { preWritten() }

    @Test
    fun writtenAheadDark() = shot("card_written_ahead_dark", dark = true, noticed = true) { preWritten() }

    @Test
    fun selectedLight() = shot("card_selected_light", selected = true) { DemoCards.parcel("Belgian chocolate") }

    @Test
    fun selectedDark() = shot("card_selected_dark", dark = true, selected = true) { DemoCards.parcel("Belgian chocolate") }

    /** The trail kit, its latest scan a missed delivery. */
    private fun missed(language: AppLanguage = AppLanguage.En): Parcel {
        val parcel = DemoCards.parcel("Trail weekend kit", language)
        val latest = parcel.trackingEvents.maxBy { it.occurredAt }
        return parcel.copy(
            trackingEvents = parcel.trackingEvents.map { if (it.id == latest.id) it.copy(stage = TrackingStage.FailedAttempt) else it },
        )
    }

    private fun failed(): Parcel = DemoCards.parcel("Moon lamp").copy(syncStatus = SyncStatus.Error)

    /** The vinyl, its scans five days older: none for over four days. */
    private fun stalled(): Parcel = DemoCards.parcel("Kind of Blue").let { vinyl ->
        vinyl.copy(
            trackingEvents = vinyl.trackingEvents.map { it.copy(occurredAt = DateParser.isoString(DateParser.date(it.occurredAt)!!.minus(Duration.ofDays(5)))) },
        )
    }

    /** The vinyl at its label five days ago, carried by Yusuda, which writes the whole timeline in advance. */
    private fun preWritten(): Parcel = stalled().let { vinyl ->
        val label = vinyl.trackingEvents.minBy { it.occurredAt }.copy(stage = TrackingStage.Registered, description = "Electronic information received")
        vinyl.copy(carrier = CarrierId.Yusuda, writtenAheadBy = CarrierId.Yusuda, trackingEvents = listOf(label))
    }

    /** `noticed`: in the list's attention section, where the card says what the parcel needs. */
    private fun shot(
        name: String,
        language: AppLanguage = AppLanguage.En,
        dark: Boolean = false,
        fontScale: Float = 1f,
        highContrast: Boolean = false,
        noticed: Boolean = false,
        arrived: Boolean = false,
        selected: Boolean = false,
        newUpdate: Boolean = false,
        peekAi: Boolean = false,
        parcel: () -> Parcel,
    ) {
        compose.waitsForMaps()
        val shown = parcel()
        val said = if (noticed) DemoCards.notice(shown, language) else null
        compose.setContent {
            CardHost(language, dark, fontScale, highContrast) {
                ParcelPassCard(shown, notice = said, onOpen = {}, arrived = arrived, selected = selected, newUpdate = newUpdate, peekAi = peekAi)
            }
        }
        compose.screenshot(name)
    }
}
