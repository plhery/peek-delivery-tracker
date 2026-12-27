package com.plhery.peekdeliverytracker.ui.settings

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.width
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.semantics.SemanticsNode
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.compose.ui.text.TextLayoutResult
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.dp
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.core.AppLanguage
import com.plhery.peekdeliverytracker.core.Localizer
import com.plhery.peekdeliverytracker.core.NotificationPreset
import com.plhery.peekdeliverytracker.ui.PHONE
import com.plhery.peekdeliverytracker.ui.ProvideLocalizer
import com.plhery.peekdeliverytracker.ui.deliveries.DemoCards
import com.plhery.peekdeliverytracker.ui.theme.PeekTheme
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/** Where a settings row's value stands: beside its title, or under it where a word of the title would break. */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = PHONE)
class SettingsRowTest {
    @get:Rule
    val compose = createComposeRule()

    private data class Shown(val title: String, val value: String, val fontScale: Float = 1f, val language: AppLanguage = AppLanguage.En)

    private var shown by mutableStateOf(Shown("", ""))

    /** The Notifications row as it stands in the group of a screen 360 wide. */
    private fun show() = compose.setContent {
        val density = LocalDensity.current
        CompositionLocalProvider(LocalDensity provides Density(density.density, shown.fontScale)) {
            ProvideLocalizer(Localizer(shown.language, variant = "android")) {
                PeekTheme(dark = false, highContrast = false, reduceMotion = false, carrierIdentities = DemoCards.identities) {
                    Box(Modifier.width(312.dp)) { SettingsRow(shown.title, symbol = "bell", value = shown.value, chevron = true) }
                }
            }
        }
    }

    private fun words(text: String): SemanticsNode = compose.onNode(hasText(text), useUnmergedTree = true).fetchSemanticsNode()

    private fun bounds(row: Shown): Pair<Rect, Rect> {
        compose.runOnIdle { shown = row }
        compose.waitForIdle()
        return words(row.title).boundsInRoot to words(row.value).boundsInRoot
    }

    /** The words of [text] that a line's end breaks. */
    private fun broken(text: String): List<String> {
        val layouts = mutableListOf<TextLayoutResult>()
        words(text).config[SemanticsActions.GetTextLayoutResult].action!!.invoke(layouts)
        val layout = layouts.single()
        return (0 until layout.lineCount - 1).map { layout.getLineEnd(it) }
            .filter { text[it - 1].isLetter() && text[it].isLetter() }
            .map { text.substring(0, it) + "|" + text.substring(it) }
    }

    @Test
    fun theValueStandsBesideTheTitleWhereBothFit() {
        show()
        val (title, value) = bounds(Shown("Notifications", "Delivery day only"))
        assertTrue("$title beside $value", title.right < value.left)
        assertEquals(title.center.y, value.center.y, 1f)
    }

    @Test
    fun theValueGoesUnderATitleItWouldBreak() {
        show()
        val (title, value) = bounds(Shown("Notifications", "Delivery day only", fontScale = 1.3f))
        assertTrue("$value under $title", value.top >= title.bottom)
        assertEquals(title.left, value.left, 0f)
    }

    @Test
    fun aTitleOfShortWordsWrapsBesideItsValue() {
        show()
        val (title, value) = bounds(Shown("What to do as you swipe a parcel aside", "Archive the parcel"))
        assertTrue("$title beside $value", title.right < value.left)
    }

    @Test
    fun noLanguageBreaksAWordOfTheNotificationsRow() {
        show()
        val found = mutableListOf<String>()
        // Chinese breaks its lines between any two characters.
        for (language in AppLanguage.entries - AppLanguage.Zh) {
            val localizer = Localizer(language, variant = "android")
            for (preset in NotificationPreset.entries) for (scale in listOf(1f, 1.15f, 1.3f, 1.5f)) {
                val row = Shown(localizer.text("settings.deliveryUpdates"), localizer.text(preset.titleKey), scale, language)
                bounds(row)
                found += (broken(row.title) + broken(row.value)).map { "$language at $scale: $it" }
            }
        }
        assertEquals(emptyList<String>(), found)
    }
}
