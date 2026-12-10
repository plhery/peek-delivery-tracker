package com.plhery.peekdeliverytracker.ui.deliveries

import android.content.Context
import android.view.View
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.snapshots.Snapshot
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.core.graphics.Insets
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.test.core.app.ApplicationProvider
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.core.AppLanguage
import com.plhery.peekdeliverytracker.core.AuthenticationState
import com.plhery.peekdeliverytracker.core.DemoRepository
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.platform.PreferencesDefaults
import com.plhery.peekdeliverytracker.ui.RootHost
import com.plhery.peekdeliverytracker.ui.SHOT
import com.plhery.peekdeliverytracker.ui.awaitFrame
import com.plhery.peekdeliverytracker.ui.map.LocalMapsAtOnce
import com.plhery.peekdeliverytracker.ui.screenshot
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.rules.RuleChain
import org.junit.runner.RunWith
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * The demo's check delivering New trainers and Belgian chocolate on the iPhone the captures were taken on (440 × 956
 * points at three pixels to the point), as the list is looked at: New trainers' card held with its postmark, the paper
 * out of its Pip's box mid-burst in light and dark, the cards mid-flight, and the list once they have landed.
 */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = CARD_PHONE)
class DeliveredCelebrationScreenshotTest {
    private val compose = createComposeRule()

    @get:Rule
    val rules: RuleChain = RuleChain.outerRule(ZurichTime()).around(compose)

    private lateinit var view: View
    private lateinit var source: FakeDeliveries
    private lateinit var deliveries: DeliveriesState

    /** The demo's parcels as they are, and as its check finds them. */
    private val demo: Pair<List<Parcel>, List<Parcel>> by lazy {
        val context = ApplicationProvider.getApplicationContext<Context>()
        val preferences = context.getSharedPreferences("celebration-shots", Context.MODE_PRIVATE)
        val repository = DemoRepository(PreferencesDefaults(preferences), { AppLanguage.En }, { CAPTURED })
        val first = repository.list()
        val checked = repository.refreshAll()
        first to first.map { parcel -> checked.first { it.id == parcel.id } }
    }

    /**
     * The demo's list with the iPhone's bars, the status bar 62 points tall, the gesture bar 24, then the check. With
     * [atOnce], every map's picture is made as its card is composed ([LocalMapsAtOnce]), so no map is still fading in,
     * and Pip stands where his map has him when the postmark lands. The paper comes out of his box from there: with the
     * maps made on another thread, it came out a few points off on a run whose map was made in time (CI's runner).
     */
    private fun deliver(dark: Boolean, atOnce: Boolean = false) {
        source = FakeDeliveries(demo.first, AuthenticationState.Demo)
        compose.waitsForMaps()
        compose.setContent {
            view = LocalView.current
            CompositionLocalProvider(
                LocalPaperSeeds provides { SEED }, LocalDeliveriesState provides { deliveries = it }, LocalMapsAtOnce provides atOnce,
            ) {
                Box(Modifier.fillMaxSize().testTag(SHOT)) {
                    RootHost(state = AuthenticationState.Demo, dark = dark, reduceMotion = false, source = source)
                }
            }
        }
        compose.waitForIdle()
        compose.runOnUiThread {
            val scale = view.resources.displayMetrics.density
            val insets = WindowInsetsCompat.Builder()
                .setInsets(WindowInsetsCompat.Type.statusBars(), Insets.of(0, (62 * scale).toInt(), 0, 0))
                .setInsets(WindowInsetsCompat.Type.navigationBars(), Insets.of(0, 0, 0, (24 * scale).toInt()))
                .setVisible(WindowInsetsCompat.Type.statusBars() or WindowInsetsCompat.Type.navigationBars(), true)
                .build()
            ViewCompat.dispatchApplyWindowInsets(view, insets)
        }
        compose.waitForIdle()
        compose.mainClock.autoAdvance = false
        compose.runOnUiThread {
            source.parcels.value = demo.second
            Snapshot.sendApplyNotifications()
        }
    }

    /**
     * The clock moved on `milliseconds` a frame at a time, and the maps each frame asks for made before the next, as a
     * phone has them in time: the paper comes out of Pip's box where his map has him, whatever the maps made before.
     */
    private fun advance(milliseconds: Long) {
        repeat(((milliseconds + FRAME - 1) / FRAME).toInt()) {
            compose.mainClock.advanceTimeByFrame()
            compose.waitForIdle()
        }
    }

    /** The shot `milliseconds` later. */
    private fun shot(milliseconds: Long, name: String) {
        advance(milliseconds)
        compose.screenshot(name)
    }

    private fun theme(dark: Boolean) = if (dark) "dark" else "light"

    /** The postmark has landed with its tap, and the card is read; the paper falls about it, the maps made at once. */
    @Test
    fun theCardHeldWithItsPostmark() {
        deliver(dark = false, atOnce = true)
        shot(1_100, "celebration_held_light")
    }

    /**
     * The paper 0.65 s after the check, 0.15 s into its burst, the maps made at once: a card whose map came from another thread after the check
     * would still be fading it in, a frame further on or not as that thread was quick, which a slow runner showed.
     */
    private fun paper(dark: Boolean) {
        deliver(dark, atOnce = true)
        shot(650, "celebration_paper_${theme(dark)}")
    }

    @Test
    fun thePaperMidBurst() = paper(dark = false)

    @Test
    fun thePaperMidBurstInDark() = paper(dark = true)

    /**
     * 0.2 s into the flights: New trainers' card has shrunk most of the way to its place among the past deliveries,
     * below the screen, as it goes down to it, and Moon lamp's comes up into Next up, growing to it with its new card
     * coming in over it. Both show, each clear of the other, under the paper out of Pip's box, the maps made at once.
     */
    @Test
    fun theCardsMidFlight() {
        deliver(dark = false, atOnce = true)
        advance(1_100)
        // The window draws the held cards, whose pictures fly: Robolectric draws it only when asked, as for a shot.
        compose.awaitFrame()
        // The flights set off once the list has laid out the cards they become.
        var frames = 0
        while (!deliveries.flightProgress.isRunning) {
            check(frames++ < 30) { "The flights didn't set off" }
            advance(FRAME)
        }
        // The counts roll with the release's spring.
        assertTrue(deliveries.listChange?.releasing == true)
        shot(200, "celebration_flight_light")
    }

    /**
     * The cards landed and the paper gone: a frame at a time until the flights have set off from the list's layout, then
     * the rest of the five seconds at once, a frame waiting only for a map's picture ([advanceWithMaps]), and the window
     * drawn at the end.
     */
    @Test
    fun theListOnceTheCardsHaveLanded() {
        deliver(dark = false)
        advance(1_200)
        compose.advanceWithMaps(3_800)
        compose.waitForIdle()
        compose.screenshot("celebration_landed_light")
    }

    private companion object {
        /** One burst of paper, the same in every run. */
        const val SEED = 0x5EED_CAFEuL

        /** The test clock's frame, in milliseconds. */
        const val FRAME = 16L
    }
}
