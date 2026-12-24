package com.plhery.peekdeliverytracker.ui

import android.view.View
import android.view.accessibility.AccessibilityManager
import android.view.accessibility.AccessibilityNodeInfo
import androidx.activity.ComponentActivity
import androidx.compose.ui.platform.ViewRootForTest
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.test.junit4.v2.createAndroidComposeRule
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.test.performScrollTo
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.core.AppLanguage
import com.plhery.peekdeliverytracker.core.AuthenticationState
import com.plhery.peekdeliverytracker.ui.deliveries.ACCOUNT_BUTTON
import com.plhery.peekdeliverytracker.ui.deliveries.DemoCards
import com.plhery.peekdeliverytracker.ui.deliveries.FakeDeliveries
import com.plhery.peekdeliverytracker.ui.settings.SETTINGS_LANGUAGE
import com.plhery.peekdeliverytracker.ui.settings.SETTINGS_SHEET
import com.plhery.peekdeliverytracker.ui.settings.settingsLanguageTag
import org.junit.Assert.assertEquals
import org.junit.Before
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/** Where TalkBack's focus goes as a sheet comes over what it was on, and as the sheet goes. */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = TABLET)
class TalkBackFocusTest {
    @get:Rule
    val compose = createAndroidComposeRule<ComponentActivity>()

    private lateinit var view: View

    @Before
    fun showWithTalkBack() {
        val source = FakeDeliveries(DemoCards.parcels(), AuthenticationState.Demo)
        compose.setContent { RootHost(state = AuthenticationState.Demo, source = source) }
        settle()
        val root = compose.onRoot().fetchSemanticsNode().root as ViewRootForTest
        view = root.view
        val manager = shadowOf(compose.activity.getSystemService(AccessibilityManager::class.java))
        compose.runOnUiThread {
            manager.setEnabled(true)
            manager.setTouchExplorationEnabled(true)
            root.forceAccessibilityForTesting(true)
        }
        settle()
    }

    private fun settle() {
        compose.mainClock.advanceTimeBy(1_500)
        compose.waitForIdle()
    }

    /** What TalkBack's focus is on, by its tag or its words. */
    private fun read(): String? {
        var node: String? = null
        compose.runOnUiThread {
            node = view.read()?.config?.let { it.getOrNull(SemanticsProperties.TestTag) ?: it.getOrNull(SemanticsProperties.Text)?.joinToString() }
        }
        return node
    }

    /** A double tap with TalkBack: its focus on the element, then its click. */
    private fun press(tag: String) {
        val id = compose.onNodeWithTag(tag).fetchSemanticsNode().id
        perform(id, AccessibilityNodeInfo.ACTION_ACCESSIBILITY_FOCUS)
        assertEquals(tag, read())
        perform(id, AccessibilityNodeInfo.ACTION_CLICK)
    }

    private fun perform(id: Int, action: Int) {
        compose.runOnUiThread { view.accessibilityNodeProvider.performAction(id, action, null) }
        settle()
    }

    private fun back() {
        compose.runOnUiThread { compose.activity.onBackPressedDispatcher.onBackPressed() }
        settle()
    }

    /** Settings, over the list: TalkBack starts at its title, not at what stands where the button was, and comes back to the button. */
    @Test
    fun settingsIsReadFromItsTitleAndGivesTheFocusBack() {
        press(ACCOUNT_BUTTON)
        compose.onNodeWithTag(SETTINGS_SHEET).assertExists()
        assertEquals("Settings", read())
        back()
        compose.onNodeWithTag(SETTINGS_SHEET).assertDoesNotExist()
        assertEquals(ACCOUNT_BUTTON, read())
    }

    /** What stands over the sheet gives the focus back to the sheet, which then gives it back to the window. */
    @Test
    fun aMenuInTheSheetKeepsWhatOpenedTheSheet() {
        press(ACCOUNT_BUTTON)
        compose.onNodeWithTag(SETTINGS_LANGUAGE).performScrollTo()
        settle()
        press(SETTINGS_LANGUAGE)
        compose.onNodeWithTag(settingsLanguageTag(AppLanguage.Fr)).assertExists()
        back()
        compose.onNodeWithTag(settingsLanguageTag(AppLanguage.Fr)).assertDoesNotExist()
        assertEquals(SETTINGS_LANGUAGE, read())
        back()
        assertEquals(ACCOUNT_BUTTON, read())
    }
}

private const val TABLET = "w1032dp-h1376dp-xhdpi"
