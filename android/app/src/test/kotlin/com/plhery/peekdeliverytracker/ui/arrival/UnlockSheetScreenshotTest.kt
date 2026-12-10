package com.plhery.peekdeliverytracker.ui.arrival

import android.view.View
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.core.graphics.Insets
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.core.AppLanguage
import com.plhery.peekdeliverytracker.core.AuthenticationState
import com.plhery.peekdeliverytracker.ui.RootHost
import com.plhery.peekdeliverytracker.ui.SHOT
import com.plhery.peekdeliverytracker.ui.deliveries.CARD_PHONE
import com.plhery.peekdeliverytracker.ui.deliveries.DemoCards
import com.plhery.peekdeliverytracker.ui.deliveries.FakeDeliveries
import com.plhery.peekdeliverytracker.ui.deliveries.ZurichTime
import com.plhery.peekdeliverytracker.ui.deliveries.pinnedIdentities
import com.plhery.peekdeliverytracker.ui.deliveries.waitsForMaps
import com.plhery.peekdeliverytracker.ui.screenshot
import org.junit.Rule
import org.junit.Test
import org.junit.rules.RuleChain
import org.junit.runner.RunWith
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * "Sign in to unlock this" over a guest's list, as the iPhone's `UnlockSheet` draws it: on a phone with the iPhone's
 * bars, light and dark, and as a form in the iPad's window. Email sign-in alone, its form open. Nothing reaches a
 * server: the auth service is a fake.
 */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = CARD_PHONE)
class UnlockSheetScreenshotTest {
    private val compose = createComposeRule()

    @get:Rule
    val rules: RuleChain = RuleChain.outerRule(ZurichTime()).around(compose)

    private val service = FakeAuthService()
    private lateinit var view: View

    /** A guest's list (the demo's parcels) with the iPhone's bars, or the iPad's, and the sheet up over it for [reason]. */
    private fun show(reason: UnlockReason, dark: Boolean = false, iPad: Boolean = false) {
        compose.waitsForMaps()
        val source = FakeDeliveries(DemoCards.parcels(AppLanguage.En), AuthenticationState.Welcome).apply { isGuest = true }
        compose.setContent {
            view = LocalView.current
            val scope = rememberCoroutineScope()
            val session = remember { signInSession(scope, signInConfiguration(), service).also { it.showWelcome() } }
            Box(Modifier.fillMaxSize().testTag(SHOT)) {
                RootHost(dark = dark, session = session, source = source, identities = pinnedIdentities)
            }
        }
        compose.waitForIdle()
        if (iPad) bars(status = 32, bottom = 20) else bars(status = 62, bottom = 24)
        compose.runOnIdle { source.unlock.ask(reason) }
        compose.mainClock.advanceTimeBy(1_000)
        compose.waitForIdle()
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

    /** Several numbers in one text, from Add. */
    @Test
    fun overTheListOnAPhone() {
        show(UnlockReason.Several)
        compose.screenshot("unlock_phone_light")
    }

    /** Friends, from the friends tab. */
    @Test
    fun overTheListOnAPhoneInDark() {
        show(UnlockReason.Friends, dark = true)
        compose.screenshot("unlock_phone_dark")
    }

    /** No lookups left today, as a form in the iPad's window. */
    @Test
    @Config(qualifiers = TABLET)
    fun overTheListInARegularWindow() {
        show(UnlockReason.Daily, iPad = true)
        compose.screenshot("unlock_tablet_light")
    }
}

private const val TABLET = "w1032dp-h1376dp-xhdpi"
