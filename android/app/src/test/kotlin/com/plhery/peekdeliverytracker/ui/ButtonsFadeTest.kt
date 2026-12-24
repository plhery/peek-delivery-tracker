package com.plhery.peekdeliverytracker.ui

import android.view.View
import androidx.activity.ComponentActivity
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.toPixelMap
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.test.captureToImage
import androidx.compose.ui.test.junit4.v2.createAndroidComposeRule
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.unit.dp
import androidx.core.graphics.Insets
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.ui.sheet.LocalSheetInsets
import com.plhery.peekdeliverytracker.ui.sheet.SheetInsets
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/** Black content on a white ground, over the system's navigation buttons ([fadesUnderTheButtons]). */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = "w360dp-h640dp-xhdpi")
class ButtonsFadeTest {
    @get:Rule
    val compose = createAndroidComposeRule<ComponentActivity>()

    private lateinit var view: View

    @Test
    fun behindTheButtonsWhatScrollsFadesIntoItsGround() {
        show(WindowInsetsCompat.Type.navigationBars() or WindowInsetsCompat.Type.tappableElement(), points = 48)
        assertEquals("Whole above them", 0f, grey(fromBottom = 50f), 0.01f)
        assertTrue("On its way at their top", grey(fromBottom = 42f) in 0.2f..0.8f)
        assertEquals("Gone behind them", 1f, grey(fromBottom = 30f), 0.01f)
        assertEquals(1f, grey(fromBottom = 1f), 0.01f)
    }

    /** Over glass, here a grey, what fades leaves the glass as it is. */
    @Test
    fun overGlassTheContentAloneFades() {
        show(WindowInsetsCompat.Type.navigationBars() or WindowInsetsCompat.Type.tappableElement(), points = 48, glass = true)
        assertEquals("Whole above them", 0f, grey(fromBottom = 50f), 0.01f)
        assertEquals("The glass alone behind them", 0.5f, grey(fromBottom = 30f), 0.01f)
    }

    @Test
    fun theGestureBarFadesNothing() {
        show(WindowInsetsCompat.Type.navigationBars(), points = 24)
        assertEquals(0f, grey(fromBottom = 1f), 0.01f)
    }

    @Test
    fun aSheetThatEndsAboveTheButtonsFadesNothing() {
        show(WindowInsetsCompat.Type.navigationBars() or WindowInsetsCompat.Type.tappableElement(), points = 48, reachesBottom = false)
        assertEquals(0f, grey(fromBottom = 1f), 0.01f)
    }

    private fun show(types: Int, points: Int, reachesBottom: Boolean = true, glass: Boolean = false) {
        compose.setContent {
            view = LocalView.current
            CompositionLocalProvider(LocalSheetInsets provides SheetInsets.sheet(360.dp, reachesBottom)) {
                if (glass) {
                    Box(Modifier.fillMaxSize().background(Color(0.5f, 0.5f, 0.5f)).fadesUnderTheButtons()) { Black() }
                } else {
                    Box(Modifier.fillMaxSize().ground(Color.White)) { Black() }
                }
            }
        }
        compose.waitForIdle()
        compose.runOnUiThread {
            val insets = WindowInsetsCompat.Builder().setInsets(types, Insets.of(0, 0, 0, points * 2)).setVisible(types, true).build()
            ViewCompat.dispatchApplyWindowInsets(view, insets)
        }
        compose.waitForIdle()
    }

    @Composable
    private fun Black() = Box(Modifier.fillMaxSize().background(Color.Black))

    /** The window's shade [fromBottom] points over its bottom: 0 the content's black, 1 the ground's white. */
    private fun grey(fromBottom: Float): Float {
        compose.awaitFrame()
        val pixels = compose.onRoot().captureToImage().toPixelMap()
        return pixels[pixels.width / 2, pixels.height - (fromBottom * 2).toInt()].red
    }
}
