package com.plhery.peekdeliverytracker.ui.deliveries

import android.view.View
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.unit.Density
import androidx.core.graphics.Insets
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.core.AppLanguage
import com.plhery.peekdeliverytracker.core.AuthUser
import com.plhery.peekdeliverytracker.core.AuthenticationState
import com.plhery.peekdeliverytracker.core.CarrierAskSpot
import com.plhery.peekdeliverytracker.core.DateParser
import com.plhery.peekdeliverytracker.core.api.CarrierQuestion
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.ui.RootHost
import com.plhery.peekdeliverytracker.ui.SHOT
import com.plhery.peekdeliverytracker.ui.screenshot
import java.time.Duration
import java.util.UUID
import kotlinx.coroutines.CompletableDeferred
import org.junit.Rule
import org.junit.Test
import org.junit.rules.RuleChain
import org.junit.runner.RunWith
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * "Do you know who delivers it?" under the pass of a parcel no carrier was found for, with the iPhone's bars: three
 * carriers its number fits, one of them asked, after a week, one clear guess with a name several companies share, and no
 * carrier at all; light and dark, in German, and at the largest Android text size; and the list behind that name.
 */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = CARD_PHONE)
class CarrierAskScreenshotTest {
    private val compose = createComposeRule()

    @get:Rule
    val rules: RuleChain = RuleChain.outerRule(ZurichTime()).around(compose)

    private lateinit var view: View
    private lateinit var deliveries: DeliveriesState

    private val reader = AuthenticationState.SignedIn(AuthUser(UUID(0, 10), email = "reader@example.com"))

    /** The page of `parcel`, with the window's bars, once `before` has been done on it. */
    private fun shot(
        name: String,
        parcel: Parcel = DemoCards.unfound(),
        dark: Boolean = false,
        fontScale: Float = 1f,
        language: AppLanguage = AppLanguage.En,
        prepare: FakeDeliveries.() -> Unit = {},
        before: () -> Unit = {},
    ) {
        val source = FakeDeliveries(listOf(DemoCards.parcel("Birthday gift"), parcel), reader).apply(prepare)
        compose.waitsForMaps()
        compose.setContent {
            view = LocalView.current
            val density = LocalDensity.current
            CompositionLocalProvider(LocalDensity provides Density(density.density, fontScale), LocalDeliveriesState provides { deliveries = it }) {
                Box(Modifier.fillMaxSize().testTag(SHOT)) {
                    RootHost(state = reader, dark = dark, language = language, reduceMotion = true, source = source, identities = pinnedIdentities)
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
        compose.runOnUiThread { deliveries.navigator.open(parcel.id) }
        settle()
        before()
        compose.screenshot(name)
    }

    private fun settle() {
        compose.mainClock.advanceTimeBy(1_000)
        compose.waitForIdle()
    }

    private fun tap(spot: CarrierAskSpot) {
        compose.onNodeWithTag(CARRIER_QUESTION_ANSWER + spot.rawValue).performScrollTo().performClick()
        settle()
    }

    private fun asking(question: CarrierQuestion) = DemoCards.unfound(question = question)

    @Test
    fun threeCarriers() = shot("carrier_ask_several_light")

    @Test
    fun threeCarriersInDark() = shot("carrier_ask_several_dark", dark = true)

    @Test
    fun threeCarriersInGerman() = shot("carrier_ask_several_de_light", DemoCards.unfound(AppLanguage.De), language = AppLanguage.De)

    @Test
    fun threeCarriersAtTheLargestText() = shot("carrier_ask_several_light_text2", fontScale = 2f) {
        compose.onNodeWithTag(CARRIER_QUESTION_ANSWER + CarrierAskSpot.Other.rawValue).performScrollTo()
        settle()
    }

    @Test
    fun oneOfThemAsked() = shot("carrier_ask_asking_light", prepare = { changing = CompletableDeferred() }) { tap(CarrierAskSpot.Third) }

    @Test
    fun aWeekOn() = shot("carrier_ask_week_light", DemoCards.unfound().copy(createdAt = DateParser.isoString(CAPTURED.minus(Duration.ofDays(8)))))

    @Test
    fun oneGuessThenANameSeveralCompaniesShare() = shot("carrier_ask_guess_light", asking(DemoCards.oneGuess))

    @Test
    fun noCarrier() = shot("carrier_ask_none_light", asking(DemoCards.noCarrier))

    @Test
    fun noCarrierInDark() = shot("carrier_ask_none_dark", asking(DemoCards.noCarrier), dark = true)

    @Test
    fun theListWithThoseThatShareTheNameFirst() = shot("carrier_ask_list_light", asking(DemoCards.oneGuess)) { tap(CarrierAskSpot.Second) }

    @Test
    fun theListOfEveryCarrier() = shot("carrier_ask_list_used_dark", dark = true) { tap(CarrierAskSpot.Other) }
}
