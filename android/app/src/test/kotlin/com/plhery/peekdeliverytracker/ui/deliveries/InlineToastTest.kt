package com.plhery.peekdeliverytracker.ui.deliveries

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.test.click
import androidx.compose.ui.test.getUnclippedBoundsInRoot
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.text.TextLayoutResult
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.height
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.ui.PHONE
import com.plhery.peekdeliverytracker.ui.theme.PeekTheme
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * The toast's layout: its button or its answers at its end, as on the iPhone, and under its words where a small phone
 * with larger text has no room for both.
 */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = PHONE)
class InlineToastTest {
    @get:Rule
    val compose = createComposeRule()

    private var undone = 0

    private fun show(width: Dp, fontScale: Float, toast: @Composable (Modifier) -> Unit) {
        compose.setContent {
            CompositionLocalProvider(LocalDensity provides Density(LocalDensity.current.density, fontScale)) {
                PeekTheme(dark = false, carrierIdentities = null) { toast(Modifier.width(width)) }
            }
        }
        compose.waitForIdle()
    }

    private fun ask(question: String, width: Dp, fontScale: Float) = show(width, fontScale) { modifier ->
        InlineToast(question, listOf(ToastAnswer("Ja", YES) {}, ToastAnswer("Nein", NO) {}), backdrop = null, modifier) { Box(Modifier.size(34.dp)) }
    }

    private fun undo(text: String, width: Dp, fontScale: Float) = show(width, fontScale) { modifier ->
        InlineToast(text, "Rückgängig", "archivebox.fill", Color.Black, { undone++ }, backdrop = null, modifier)
    }

    private fun words(text: String): TextLayoutResult {
        val layouts = mutableListOf<TextLayoutResult>()
        compose.onNodeWithText(text, useUnmergedTree = true).fetchSemanticsNode().config[SemanticsActions.GetTextLayoutResult].action!!.invoke(layouts)
        return layouts.single()
    }

    private fun assertWhole(text: String) {
        val layout = words(text)
        assertFalse(layout.hasVisualOverflow)
        for (line in 1 until layout.lineCount) {
            assertEquals("a word broken in \"$text\"", ' ', text[layout.getLineStart(line) - 1])
        }
    }

    @Test
    fun theAnswersStandAtTheEndOfTheQuestion() {
        ask(SHORT, width = 380.dp, fontScale = 1f)
        val question = compose.onNodeWithText(SHORT, useUnmergedTree = true).getUnclippedBoundsInRoot()
        val yes = compose.onNodeWithTag(YES).getUnclippedBoundsInRoot()
        assertTrue("$yes $question", yes.left > question.right && yes.top < question.bottom && yes.bottom > question.top)
        assertWhole(SHORT)
    }

    @Test
    fun aQuestionTheRowWouldCutHasItsAnswersUnderIt() {
        ask(LONG, width = 288.dp, fontScale = 1.3f)
        val question = compose.onNodeWithText(LONG, useUnmergedTree = true).getUnclippedBoundsInRoot()
        assertTrue(compose.onNodeWithTag(YES).getUnclippedBoundsInRoot().top >= question.bottom)
        assertTrue(compose.onNodeWithTag(INLINE_TOAST).getUnclippedBoundsInRoot().bottom > compose.onNodeWithTag(NO).getUnclippedBoundsInRoot().bottom)
        assertWhole(LONG)
    }

    @Test
    fun theButtonStandsAtTheEndOfTheText() {
        undo("Schreibtischlampe archiviert", width = 380.dp, fontScale = 1f)
        assertEquals(54f, compose.onNodeWithTag(INLINE_TOAST).getUnclippedBoundsInRoot().height.value, 0.5f)
        compose.onNodeWithTag(INLINE_TOAST).performTouchInput { click(Offset(width - 40f * density, centerY)) }
        assertEquals(1, undone)
    }

    @Test
    fun aTextTheRowWouldBreakAWordOfHasItsButtonUnderIt() {
        undo("Geburtstagsgeschenk archiviert", width = 288.dp, fontScale = 1.3f)
        compose.onNodeWithTag(INLINE_TOAST).performTouchInput { click(Offset(40f * density, height - 20f * density)) }
        assertEquals(1, undone)
    }

    private companion object {
        const val SHORT = "Steht bei DHL dasselbe?"
        const val LONG = "Steht bei Deutsche Post dasselbe?"
        const val YES = "yes"
        const val NO = "no"
    }
}
