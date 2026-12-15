package com.plhery.peekdeliverytracker.ui.deliveries

import android.content.Context
import android.graphics.Bitmap
import android.graphics.Canvas
import android.view.View
import androidx.activity.ComponentActivity
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.width
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.platform.ViewRootForTest
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.test.assert
import androidx.compose.ui.test.hasClickAction
import androidx.compose.ui.test.hasContentDescription
import androidx.compose.ui.test.hasStateDescription
import androidx.compose.ui.test.junit4.v2.createAndroidComposeRule
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.test.performClick
import androidx.compose.ui.unit.dp
import androidx.test.core.app.ApplicationProvider
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.ui.LocalLocalizer
import com.plhery.peekdeliverytracker.ui.PHONE
import com.plhery.peekdeliverytracker.ui.symbols.PeekSymbol
import com.plhery.peekdeliverytracker.ui.theme.PeekTheme
import com.plhery.peekdeliverytracker.ui.theme.SensoryFeedback
import com.plhery.peekdeliverytracker.ui.theme.hapticFeedbackConstant
import kotlin.math.abs
import kotlin.math.roundToInt
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * The archive shelf's tick (A-H06, `.sensoryFeedback(.selection, trigger: isExpanded)`): each toggle, not as it shows;
 * and an archived order's symbol, the iPhone's shipping box in its shop's ink.
 */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = PHONE)
class ArchiveShelfTest {
    @get:Rule
    val compose = createAndroidComposeRule<ComponentActivity>()

    @Test
    fun eachToggleTicksAndShowingDoesNot() {
        val feeling = FeelingView(ApplicationProvider.getApplicationContext<Context>())
        var expanded by mutableStateOf(false)
        compose.setContent {
            CompositionLocalProvider(LocalView provides feeling) {
                CardHost {
                    ArchiveShelf(DemoCards.archived(), expanded = expanded, onExpandedChange = { expanded = it }, onOpen = {})
                }
            }
        }
        compose.waitForIdle()
        assertEquals(emptyList<Int>(), feeling.played)
        val tick = hapticFeedbackConstant(SensoryFeedback.Selection)
        val header = compose.onNode(hasContentDescription("Archived", substring = true) and hasClickAction())
        header.performClick()
        compose.waitForIdle()
        assertEquals(listOf(tick), feeling.played)
        header.performClick()
        compose.waitForIdle()
        assertEquals(listOf(tick, tick), feeling.played)
    }

    /** TalkBack hears whether the shelf is open, as a passport's details say it, besides "Archived, n". */
    @Test
    fun theHeaderSaysWhetherTheArchiveIsOpen() {
        var expanded by mutableStateOf(false)
        compose.setContent {
            CardHost {
                ArchiveShelf(DemoCards.archived(), expanded = expanded, onExpandedChange = { expanded = it }, onOpen = {})
            }
        }
        compose.waitForIdle()
        val header = compose.onNode(hasContentDescription("Archived, ${DemoCards.archived().size}") and hasClickAction())
        header.assert(hasStateDescription("Collapsed"))
        header.performClick()
        compose.waitForIdle()
        header.assert(hasStateDescription("Expanded"))
    }

    /** The window drawn now in software, cut to the node tagged `tag`. */
    private fun drawn(tag: String): Bitmap {
        val view = (compose.onRoot().fetchSemanticsNode().root as ViewRootForTest).view
        val whole = Bitmap.createBitmap(view.width, view.height, Bitmap.Config.ARGB_8888)
        compose.runOnUiThread { view.draw(Canvas(whole)) }
        val bounds = compose.onNodeWithTag(tag, useUnmergedTree = true).fetchSemanticsNode().boundsInRoot
        return Bitmap.createBitmap(
            whole, bounds.left.roundToInt(), bounds.top.roundToInt(), bounds.width.roundToInt(), bounds.height.roundToInt(),
        )
    }

    /** How far apart two drawings are: each channel's difference, summed over the pixels both cover. */
    private fun difference(a: Bitmap, b: Bitmap): Long {
        var total = 0L
        for (y in 0 until minOf(a.height, b.height)) {
            for (x in 0 until minOf(a.width, b.width)) {
                val p = a.getPixel(x, y)
                val q = b.getPixel(x, y)
                total += listOf(16, 8, 0).sumOf { shift -> abs((p shr shift and 0xFF) - (q shr shift and 0xFF)) }
            }
        }
        return total
    }

    /** The pixel that stands furthest from the drawing's corner, the page behind it. */
    private fun ink(drawing: Bitmap): Int {
        val page = drawing.getPixel(0, 0)
        var furthest = page
        var distance = 0
        for (y in 0 until drawing.height) {
            for (x in 0 until drawing.width) {
                val pixel = drawing.getPixel(x, y)
                val apart = listOf(16, 8, 0).sumOf { shift -> abs((pixel shr shift and 0xFF) - (page shr shift and 0xFF)) }
                if (apart > distance) { distance = apart; furthest = pixel }
            }
        }
        return furthest
    }

    /** As the iPhone's `ArchivedOrderRow` draws it: a shipping box at the subheadline's size, in the shop's ink. */
    @Test
    fun anArchivedOrdersRowDrawsAShippingBoxInItsShopsInk() {
        val order = ParcelOrderFixtures.headphones.copy(archivedAt = ParcelOrderFixtures.ARCHIVED_AT)
        var expected = Color.Unspecified
        compose.setContent {
            CardHost {
                Column {
                    ArchivedOrderRow(order, onOpen = {})
                    expected = PeekTheme.colors.resolve(orderIdentity(order, LocalLocalizer.current.text("order.mark")).ink)
                    for (name in listOf("shippingbox", "hourglass")) {
                        Box(Modifier.width(28.dp).testTag(name), contentAlignment = Alignment.Center) {
                            PeekSymbol(name, font = PeekTheme.type.subheadline, tint = expected)
                        }
                    }
                }
            }
        }
        compose.waitForIdle()
        val symbol = drawn(ARCHIVED_ORDER_SYMBOL)
        val box = difference(symbol, drawn("shippingbox"))
        val hourglass = difference(symbol, drawn("hourglass"))
        assertTrue("$box, $hourglass", box * 4 < hourglass)
        val pixel = ink(symbol)
        val want = listOf(expected.red, expected.green, expected.blue).map { (it * 255).roundToInt() }
        val got = listOf(16, 8, 0).map { shift -> pixel shr shift and 0xFF }
        for (channel in 0..2) assertEquals("$want, $got", want[channel].toDouble(), got[channel].toDouble(), 6.0)
    }

    /** A view that keeps the touch feedback asked of it. */
    private class FeelingView(context: Context) : View(context) {
        val played = mutableListOf<Int>()

        override fun performHapticFeedback(feedbackConstant: Int): Boolean {
            played += feedbackConstant
            return true
        }
    }
}
