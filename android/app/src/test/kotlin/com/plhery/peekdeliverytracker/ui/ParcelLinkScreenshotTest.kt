package com.plhery.peekdeliverytracker.ui

import android.view.View
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.unit.Density
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import androidx.core.graphics.Insets
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.core.AuthenticationState
import com.plhery.peekdeliverytracker.core.DateParser
import com.plhery.peekdeliverytracker.core.ParcelLinkRoute
import com.plhery.peekdeliverytracker.core.ParcelLinkStopped
import com.plhery.peekdeliverytracker.core.api.GiftWords
import com.plhery.peekdeliverytracker.core.api.PublicParcelResponse
import com.plhery.peekdeliverytracker.core.api.TrackingStage
import com.plhery.peekdeliverytracker.ui.deliveries.CAPTURED
import com.plhery.peekdeliverytracker.ui.deliveries.DemoCards
import com.plhery.peekdeliverytracker.ui.deliveries.FEEDBACK_QUESTION
import com.plhery.peekdeliverytracker.ui.deliveries.FakeParcelLinks
import com.plhery.peekdeliverytracker.ui.deliveries.LINK_REFRESH
import com.plhery.peekdeliverytracker.ui.deliveries.LinkFixtures
import com.plhery.peekdeliverytracker.ui.deliveries.ZurichTime
import com.plhery.peekdeliverytracker.ui.deliveries.pinnedIdentities
import com.plhery.peekdeliverytracker.ui.deliveries.waitsForMaps
import java.io.IOException
import org.junit.Rule
import org.junit.Test
import org.junit.rules.RuleChain
import org.junit.runner.RunWith
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * A parcel's link in its sheet over the demo's list, with the iPhone's bars: a parcel with a route (on a phone, light
 * and dark, in the iPad's window and at the largest text size), its question held back after an answer, and after a
 * wrong status with the line to the carrier (light and dark), one that arrived and one with neither, as someone
 * signed out sees them; one still checking with its carrier as it opened; the keeping block for someone signed in; a gift wrapped, wrapped with its words shown before
 * its delivery, and opened; a link gone, stopped, and
 * one whose read failed, offline and otherwise. On synthetic links.
 */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = PHONE)
class ParcelLinkScreenshotTest {
    private val compose = createComposeRule()

    @get:Rule
    val rules: RuleChain = RuleChain.outerRule(ZurichTime()).around(compose)

    private lateinit var view: View

    /** The link `answer` reads as, its sheet up over the list, as `state` sees it. */
    private fun show(
        answer: suspend () -> PublicParcelResponse?,
        state: AuthenticationState = AuthenticationState.Welcome,
        dark: Boolean = false,
        iPad: Boolean = false,
        fontScale: Float = 1f,
        /** A debug build's `sdt.debug.parcelFeedback`: the question under the history in that state. */
        feedback: String? = null,
        /** The shop the link's address names (`#s=`). */
        shop: String? = null,
    ): FakeParcelLinks {
        val links = FakeParcelLinks(session = state).apply {
            read = { _, _ -> answer() }
            feedbackPreview = feedback
        }
        compose.waitsForMaps()
        compose.setContent {
            view = LocalView.current
            val density = LocalDensity.current
            CompositionLocalProvider(LocalDensity provides Density(density.density, fontScale)) {
                Box(Modifier.fillMaxSize().testTag(SHOT)) {
                    RootHost(state = state, dark = dark, identities = pinnedIdentities, links = links)
                }
            }
        }
        compose.waitForIdle()
        if (iPad) bars(status = 32, bottom = 20) else bars(status = 62, bottom = 24)
        compose.runOnUiThread { links.links.open(ParcelLinkRoute(id = LinkFixtures.viewer().link.id, shop = shop)) }
        compose.mainClock.advanceTimeBy(1_000)
        compose.waitForIdle()
        return links
    }

    /** The status bar `status` points tall and the bottom bar `bottom`: the iPhone's 62 and 24, the iPad's 32 and 20. */
    private fun bars(status: Int, bottom: Int) {
        compose.runOnUiThread {
            val scale = view.resources.displayMetrics.density
            fun px(points: Int) = (points * scale).toInt()
            val insets = WindowInsetsCompat.Builder()
                .setInsets(WindowInsetsCompat.Type.statusBars(), Insets.of(0, px(status), 0, 0))
                .setInsets(WindowInsetsCompat.Type.navigationBars(), Insets.of(0, 0, 0, px(bottom)))
                .setVisible(WindowInsetsCompat.Type.statusBars() or WindowInsetsCompat.Type.navigationBars(), true)
                .build()
            ViewCompat.dispatchApplyWindowInsets(view, insets)
        }
        compose.waitForIdle()
    }

    @Test
    fun withARoute() {
        show({ LinkFixtures.routed() })
        compose.screenshot("link_route_phone_light")
    }

    @Test
    fun withARouteInDark() {
        show({ LinkFixtures.routed() }, dark = true)
        compose.screenshot("link_route_phone_dark")
    }

    @Test
    @Config(qualifiers = TABLET)
    fun withARouteInARegularWindow() {
        show({ LinkFixtures.routed() }, iPad = true)
        compose.screenshot("link_route_tablet_light")
    }

    @Test
    fun withARouteAtTheLargestTextSize() {
        show({ LinkFixtures.routed() }, fontScale = 2f)
        compose.screenshot("link_route_phone_text_largest")
    }

    /** A link naming its shop with no room for it before the buttons: the pill under the carrier's mark, the route that much lower. */
    @Test
    fun withARouteFromAShop() {
        show({ LinkFixtures.routed() }, shop = "Amazon")
        compose.screenshot("link_route_shop_phone_light")
    }

    /** A tablet's dialog naming its shop: the pill beside the carrier's mark, before "Updated" and the buttons. */
    @Test
    @Config(qualifiers = TABLET)
    fun withARouteFromAShopInARegularWindow() {
        show({ LinkFixtures.routed() }, iPad = true, shop = "Amazon")
        compose.screenshot("link_route_shop_tablet_light")
    }

    @Test
    fun withARouteFromAShopInDark() {
        show({ LinkFixtures.routed() }, dark = true, shop = "Mechanical Keyboard Workshop Berlin")
        compose.screenshot("link_route_shop_phone_dark")
    }

    @Test
    fun withARouteFromAShopAtTheLargestTextSize() {
        show({ LinkFixtures.routed() }, fontScale = 2f, shop = "Amazon")
        compose.screenshot("link_route_shop_phone_text_largest")
    }

    /** Without a route, and no room before the buttons, the pill takes its room under the mark. */
    @Test
    fun withNeitherRouteNorArrivalFromAShop() {
        show({ LinkFixtures.keepable() }, shop = "Amazon")
        compose.screenshot("link_plain_shop_phone_light")
    }

    /** A gift delivered whose words name its shop. */
    @Test
    fun aGiftDeliveredFromAShop() {
        show({ LinkFixtures.openedGift().let { it.copy(link = it.link.copy(giftWords = it.link.giftWords?.copy(shop = "Corner Print Shop"))) } })
        compose.screenshot("link_gift_opened_shop_phone_light")
    }

    /** Answered on an earlier visit: a link to report a problem stands in the question's place, at the sheet's foot. */
    @Test
    fun itsQuestionHeldBackAfterAnAnswer() {
        show({ LinkFixtures.routed() }, feedback = "held")
        compose.onNodeWithTag(FEEDBACK_QUESTION).performScrollTo()
        compose.mainClock.advanceTimeBy(1_000)
        compose.waitForIdle()
        compose.screenshot("link_feedback_held_phone_light")
    }

    /** Answered with a wrong status: the line to the carrier first, the link to report a problem under it. */
    @Test
    fun itsQuestionHeldBackAfterAWrongStatus() {
        show({ LinkFixtures.routed() }, feedback = "contact")
        compose.onNodeWithTag(FEEDBACK_QUESTION).performScrollTo()
        compose.mainClock.advanceTimeBy(1_000)
        compose.waitForIdle()
        compose.screenshot("link_feedback_contact_phone_light")
    }

    @Test
    fun itsQuestionHeldBackAfterAWrongStatusInDark() {
        show({ LinkFixtures.routed() }, dark = true, feedback = "contact")
        compose.onNodeWithTag(FEEDBACK_QUESTION).performScrollTo()
        compose.mainClock.advanceTimeBy(1_000)
        compose.waitForIdle()
        compose.screenshot("link_feedback_contact_phone_dark")
    }

    @Test
    fun arrived() {
        show({ LinkFixtures.arrived() })
        compose.screenshot("link_arrived_phone_light")
    }

    @Test
    fun withNeitherRouteNorArrival() {
        show({ LinkFixtures.keepable() })
        compose.screenshot("link_plain_signed_out_phone_light")
    }

    /** After a missed delivery: the card flags it, and what the carrier says stands under it. */
    @Test
    fun aMissedDelivery() {
        show({ LinkFixtures.keepable().last(TrackingStage.FailedAttempt, "Nobody was home") })
        compose.screenshot("link_missed_phone_light")
    }

    /** Held in customs, over a route in dark: the flag on the card's ground. */
    @Test
    fun heldInCustomsInDark() {
        show({ LinkFixtures.routed().last(TrackingStage.Customs, "Held by customs") }, dark = true)
        compose.screenshot("link_customs_route_phone_dark")
    }

    /** At its pickup point since 2 October with no word from its carrier after it: since when, on the card. */
    @Test
    fun aLongWaitAtItsPickupPoint() {
        show({
            LinkFixtures.keepable().last(TrackingStage.ReadyForPickup, "Ready for pickup").let { response ->
                val parcel = response.parcel
                val scan = parcel.trackingEvents.first().copy(occurredAt = "2026-10-02T09:00:00Z")
                response.copy(parcel = parcel.copy(expectedDelivery = null, waitingScan = scan.id, trackingEvents = listOf(scan)))
            }
        })
        compose.screenshot("link_long_wait_phone_light")
    }

    /** At its pickup point: where that is, when it is open and a way there, under the card. */
    @Test
    fun waitingAtItsPickupPoint() {
        show({
            LinkFixtures.keepable().last(TrackingStage.ReadyForPickup, "Ready for pickup").let { response ->
                val parcel = response.parcel
                val point = parcel.carrierData.copy(pickupPoint = "Kiosk im Hauptbahnhof\nBahnhofplatz 15, 8001 Zürich")
                response.copy(parcel = parcel.copy(expectedDelivery = null, carrierData = point, pickupHours = DemoCards.pickupHours))
            }
        })
        compose.screenshot("link_pickup_phone_light")
    }

    /** The parcel with its newest scan at `stage`, in `words`. */
    private fun PublicParcelResponse.last(stage: TrackingStage, words: String): PublicParcelResponse =
        copy(parcel = parcel.copy(trackingEvents = listOf(parcel.trackingEvents.first().copy(stage = stage, description = words)) + parcel.trackingEvents.drop(1)))

    /**
     * Checked with its carrier as the link opened, and still at it 11 s later: its words shimmer (the band stands in the
     * middle in a test), the card says so, and the history holds a row for the news.
     */
    @Test
    fun stillCheckingWithItsCarrier() {
        val links = show({ LinkFixtures.keepable().let { it.copy(parcel = it.parcel.copy(checkingSince = DateParser.isoString(CAPTURED))) } })
        links.checkNow = CAPTURED.plusSeconds(11)
        compose.onNodeWithTag(LINK_REFRESH).performClick()
        compose.mainClock.advanceTimeBy(1_000)
        compose.waitForIdle()
        compose.screenshot("link_checking_phone_light")
    }

    @Test
    fun keptBySomeoneSignedIn() {
        show({ LinkFixtures.keepable() }, state = FakeParcelLinks.READER)
        compose.screenshot("link_plain_signed_in_phone_light")
    }

    @Test
    fun aGiftOnItsWay() {
        show({ LinkFixtures.wrappedGift() })
        compose.screenshot("link_gift_wrapped_phone_light")
    }

    /** Its sender's words shown before the delivery: what is inside still a surprise. */
    @Test
    fun aGiftOnItsWayWithItsWordsShownEarly() {
        show({
            LinkFixtures.wrappedGift().let { it.copy(link = it.link.copy(giftWords = GiftWords(name = "trail running shoes", note = "Happy birthday!", from = "Sam", early = true))) }
        })
        compose.screenshot("link_gift_wrapped_early_phone_light")
    }

    @Test
    fun aGiftOnItsWayWithItsWordsShownEarlyInDark() {
        show({
            LinkFixtures.wrappedGift().let { it.copy(link = it.link.copy(giftWords = GiftWords(name = "trail running shoes", note = "Happy birthday!", from = "Sam", early = true))) }
        }, dark = true)
        compose.screenshot("link_gift_wrapped_early_phone_dark")
    }

    @Test
    fun aGiftDelivered() {
        show({ LinkFixtures.openedGift() })
        compose.screenshot("link_gift_opened_phone_light")
    }

    @Test
    fun aGiftDeliveredInDark() {
        show({ LinkFixtures.openedGift() }, dark = true)
        compose.screenshot("link_gift_opened_phone_dark")
    }

    @Test
    fun gone() {
        show({ null })
        compose.screenshot("link_nothing_phone_light")
    }

    @Test
    fun stopped() {
        show({ throw ParcelLinkStopped() })
        compose.screenshot("link_stopped_phone_light")
    }

    @Test
    fun failedOffline() {
        show({ throw IOException("offline") })
        compose.screenshot("link_failed_offline_phone_light")
    }

    @Test
    fun failedOtherwise() {
        show({ throw IllegalStateException("broken") })
        compose.screenshot("link_failed_service_phone_light")
    }
}

/** The iPad's window, 1032 × 1376 points upright, at twice the pixels. */
private const val TABLET = "w1032dp-h1376dp-xhdpi"
