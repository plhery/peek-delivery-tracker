package com.plhery.peekdeliverytracker.ui.tabs

import android.view.KeyEvent
import android.view.View
import androidx.activity.ComponentActivity
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.clickable
import androidx.compose.foundation.focusGroup
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.input.rememberTextFieldState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.SideEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.junit4.v2.createAndroidComposeRule
import androidx.compose.ui.unit.dp
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.ui.PHONE
import com.plhery.peekdeliverytracker.ui.sheet.LocalSheetMenus
import com.plhery.peekdeliverytracker.ui.sheet.Sheet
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
 * A hardware keyboard and what stands over the window, two buttons in each of the screen, a sheet, a sheet over that and
 * a menu open on the first: Tab, the arrows and Return keep to the one on top, wherever the focus was; the focus comes
 * back to what had it once that one has gone; and Escape closes the one on top, and nothing under it.
 */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = PHONE)
class FocusFloorTest {
    @get:Rule
    val compose = createAndroidComposeRule<ComponentActivity>()

    private lateinit var view: View
    private var sheet by mutableStateOf(false)
    private var over by mutableStateOf(false)
    private var menu by mutableStateOf(false)
    private var dismissible by mutableStateOf(true)
    private val pressed = mutableListOf<String>()
    private val field = FocusRequester()

    /** The backs that reached the screen. */
    private var screenBacks = 0

    @Composable
    private fun Buttons(name: String) {
        Column {
            repeat(2) { index ->
                val tag = "$name $index"
                Box(Modifier.size(80.dp, 48.dp).testTag(tag).clickable { pressed += tag })
            }
        }
    }

    private fun show() {
        compose.setContent {
            view = LocalView.current
            PeekTheme(dark = false, highContrast = false, reduceMotion = false, reduceTransparency = false, carrierIdentities = null) {
                val window = remember { WindowLayers() }
                val overlay = remember { TabOverlay(window = window, name = "sheets") }
                Box(Modifier.fillMaxSize()) {
                    Box(Modifier.fillMaxSize().underLayers(window)) {
                        BackHandler { screenBacks++ }
                        // In groups of their own, as a page's list and its buttons are.
                        Column(Modifier.focusGroup()) {
                            Box(Modifier.focusGroup()) { Buttons(SCREEN) }
                        }
                        CompositionLocalProvider(LocalTabOverlay provides overlay) {
                            Sheet(sheet, onDismiss = { sheet = false }, paneTitle = SHEET, id = SHEET, dismissible = dismissible) {
                                Column {
                                    Buttons(SHEET)
                                    BasicTextField(rememberTextFieldState(), Modifier.testTag(FIELD).focusRequester(field))
                                }
                                val menus = LocalSheetMenus.current!!
                                val open = menu
                                SideEffect {
                                    menus.content = if (!open) null else {
                                        {
                                            BackHandler { menu = false }
                                            Box(Modifier.fillMaxSize()) { Buttons(MENU) }
                                        }
                                    }
                                }
                            }
                            Sheet(over, onDismiss = { over = false }, paneTitle = OVER, id = OVER) { Buttons(OVER) }
                        }
                        overlay.Content()
                    }
                    window.Content()
                }
            }
        }
        settle()
    }

    private fun settle() {
        compose.mainClock.advanceTimeBy(1_000)
        compose.waitForIdle()
    }

    private fun send(key: Int, meta: Int = 0) {
        val window = view.rootView.parent
        val deliver = window.javaClass.getMethod("dispatchKeyFromIme", KeyEvent::class.java)
        compose.runOnUiThread {
            deliver.invoke(window, KeyEvent(0, 0, KeyEvent.ACTION_DOWN, key, 0, meta))
            deliver.invoke(window, KeyEvent(0, 0, KeyEvent.ACTION_UP, key, 0, meta))
        }
    }

    /** A key pressed and let go on a hardware keyboard, as the system delivers it, and what it did settled. */
    private fun press(key: Int, meta: Int = 0) {
        send(key, meta)
        settle()
    }

    /** What has the keyboard's focus, by its tag; null for nothing. */
    private fun focused(): String? =
        compose.onAllNodes(SemanticsMatcher.expectValue(SemanticsProperties.Focused, true), useUnmergedTree = true)
            .fetchSemanticsNodes().firstNotNullOfOrNull { it.config.getOrNull(SemanticsProperties.TestTag) }

    private fun assertStaysIn(name: String, key: Int, meta: Int = 0) = repeat(5) {
        press(key, meta)
        val at = focused()
        assertTrue("Key $key, press ${it + 1}: the focus is on $at", at?.startsWith(name) == true)
    }

    @Test
    fun theKeyboardGoesIntoTheSheetAndStaysThere() {
        show()
        press(KeyEvent.KEYCODE_TAB)
        press(KeyEvent.KEYCODE_TAB)
        assertEquals("$SCREEN 1", focused())
        sheet = true
        settle()

        // Return no longer presses the screen's button, which the focus was on.
        press(KeyEvent.KEYCODE_ENTER)
        press(KeyEvent.KEYCODE_SPACE)
        assertEquals(emptyList<String>(), pressed)

        press(KeyEvent.KEYCODE_TAB)
        assertEquals("$SHEET 0", focused())
        press(KeyEvent.KEYCODE_ENTER)
        assertEquals(listOf("$SHEET 0"), pressed)
        for (name in listOf(KeyEvent.KEYCODE_DPAD_DOWN, KeyEvent.KEYCODE_DPAD_UP, KeyEvent.KEYCODE_DPAD_LEFT, KeyEvent.KEYCODE_DPAD_RIGHT)) {
            repeat(5) {
                press(name)
                assertFalse("Key $name, press ${it + 1}: the focus is on ${focused()}", focused().orEmpty().startsWith(SCREEN))
            }
        }

        // Once the sheet has gone, the focus is back where it was.
        press(KeyEvent.KEYCODE_ESCAPE)
        assertFalse(sheet)
        assertEquals("$SCREEN 1", focused())
        press(KeyEvent.KEYCODE_ENTER)
        assertEquals(listOf("$SHEET 0", "$SCREEN 1"), pressed)
    }

    /** With the focus nowhere, as after a finger opened the sheet, Tab comes into its top and Shift-Tab into its foot. */
    @Test
    fun fromNowhereTabComesIntoTheSheetOnTop() {
        show()
        sheet = true
        settle()
        press(KeyEvent.KEYCODE_TAB)
        assertEquals("$SHEET 0", focused())
        over = true
        settle()
        assertStaysIn(OVER, KeyEvent.KEYCODE_TAB)
        assertStaysIn(OVER, KeyEvent.KEYCODE_TAB, SHIFT)
        press(KeyEvent.KEYCODE_ESCAPE)
        assertFalse(over)
        assertTrue(sheet)
        assertEquals("$SHEET 0", focused())
    }

    @Test
    fun aMenuOnTheSheetHasTheKeyboardAndEscapeClosesItFirst() {
        show()
        sheet = true
        settle()
        press(KeyEvent.KEYCODE_TAB)
        press(KeyEvent.KEYCODE_TAB)
        assertEquals("$SHEET 1", focused())
        menu = true
        settle()
        assertStaysIn(MENU, KeyEvent.KEYCODE_DPAD_DOWN)
        assertStaysIn(MENU, KeyEvent.KEYCODE_TAB)
        press(KeyEvent.KEYCODE_ESCAPE)
        assertFalse(menu)
        assertTrue(sheet)
        assertEquals("$SHEET 1", focused())
        press(KeyEvent.KEYCODE_ESCAPE)
        assertFalse(sheet)
        assertEquals(0, screenBacks)
    }

    /** A sheet that can't be dismissed stays, and one on its way out takes a second Escape: neither reaches the screen. */
    @Test
    fun escapeNeverReachesWhatIsUnderTheSheet() {
        show()
        dismissible = false
        sheet = true
        settle()
        press(KeyEvent.KEYCODE_ESCAPE)
        assertTrue(sheet)

        dismissible = true
        compose.waitForIdle()
        compose.mainClock.autoAdvance = false
        send(KeyEvent.KEYCODE_ESCAPE)
        repeat(5) {
            compose.mainClock.advanceTimeByFrame()
            compose.waitForIdle()
        }
        assertFalse(sheet)
        send(KeyEvent.KEYCODE_ESCAPE)
        compose.mainClock.autoAdvance = true
        settle()
        assertEquals(0, screenBacks)
    }

    /** A field takes the focus for itself, as Add's does as it opens, with the on-screen keyboard. */
    @Test
    fun aFieldStillAsksForTheFocusItself() {
        show()
        sheet = true
        settle()
        compose.runOnUiThread { field.requestFocus() }
        settle()
        assertEquals(FIELD, focused())
        press(KeyEvent.KEYCODE_ESCAPE)
        assertFalse(sheet)
    }
}

private const val SCREEN = "Screen"
private const val SHEET = "Sheet"
private const val OVER = "Over"
private const val MENU = "Menu"
private const val FIELD = "Sheet field"
private const val SHIFT = KeyEvent.META_SHIFT_ON or KeyEvent.META_SHIFT_LEFT_ON
