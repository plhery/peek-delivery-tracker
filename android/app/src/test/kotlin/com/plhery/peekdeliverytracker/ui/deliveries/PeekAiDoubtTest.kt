package com.plhery.peekdeliverytracker.ui.deliveries

import androidx.activity.ComponentActivity
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.test.hasAnyAncestor
import androidx.compose.ui.test.hasContentDescription
import androidx.compose.ui.test.hasTestTag
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.v2.createAndroidComposeRule
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollToNode
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.core.AppLanguage
import com.plhery.peekdeliverytracker.core.AuthenticationState
import com.plhery.peekdeliverytracker.core.Localizer
import com.plhery.peekdeliverytracker.core.PeekAiDoubtShown
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.PeekAi
import com.plhery.peekdeliverytracker.core.displayedCarrier
import com.plhery.peekdeliverytracker.core.peekAiReason
import com.plhery.peekdeliverytracker.core.peekAiWhy
import com.plhery.peekdeliverytracker.ui.PHONE
import com.plhery.peekdeliverytracker.ui.RootHost
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * Peek AI's doubt on the carrier's day, as src/components/ParcelCard.test.tsx and ParcelDetail.peekAiDoubt.test.tsx:
 * the film rolls have only their label and An Post's day, which a card and the page give as any other day. While Peek
 * AI doubts it, the day takes Peek AI's "?" and the card says "Peek AI: maybe after that day" in place of a phrase; the page's
 * Peek AI card says how often such a day was missed, and its sheet why. Counted shown once a day for each parcel.
 */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = PHONE)
class PeekAiDoubtTest {
    @get:Rule
    val compose = createAndroidComposeRule<ComponentActivity>()

    private lateinit var source: FakeDeliveries
    private val copy = Localizer(AppLanguage.En, variant = "android")
    private val rolls get() = DemoCards.parcel("35mm film rolls")

    @Before
    fun reset() = PeekAiDoubtShown.reset()

    @After
    fun resetAfter() = PeekAiDoubtShown.reset()

    private fun show(parcels: List<Parcel> = doubted(), prepare: FakeDeliveries.() -> Unit = {}) {
        source = FakeDeliveries(parcels, AuthenticationState.Demo).apply(prepare)
        compose.waitsForMaps()
        compose.setContent {
            CompositionLocalProvider(LocalDeliveriesState provides { deliveriesState = it }) {
                RootHost(state = AuthenticationState.Demo, source = source, reduceMotion = false, now = { CAPTURED })
            }
        }
        compose.waitForIdle()
        settle()
    }

    private var deliveriesState: DeliveriesState? = null

    /** As a notification opens it. */
    private fun openRolls() {
        compose.runOnUiThread { requireNotNull(deliveriesState).navigator.open(rolls.id) }
        settle()
    }

    private fun settle() {
        compose.mainClock.advanceTimeBy(1_000)
        compose.waitForIdle()
    }

    private fun exists(tag: String): Boolean =
        compose.onAllNodes(hasTestTag(tag), useUnmergedTree = true).fetchSemanticsNodes().isNotEmpty()

    private fun says(words: String): Boolean =
        compose.onAllNodes(hasContentDescription(words, substring = true)).fetchSemanticsNodes().isNotEmpty()

    /** What TalkBack hears of the film rolls' card, scrolled to. */
    private fun rollsCard(): String {
        compose.onNodeWithTag(PARCEL_LIST).performScrollToNode(cardNamed(rolls.label))
        settle()
        return compose.card(rolls.label).fetchSemanticsNode().config[SemanticsProperties.ContentDescription].joinToString()
    }

    private fun shows(words: String): Boolean =
        compose.onAllNodes(hasText(words, substring = true), useUnmergedTree = true).fetchSemanticsNodes().isNotEmpty()

    /** What TalkBack hears of the node tagged `tag`, or of the one in it that speaks for it. */
    private fun heard(tag: String): String? = compose.onAllNodes(hasTestTag(tag) or hasAnyAncestor(hasTestTag(tag)))
        .fetchSemanticsNodes().firstNotNullOfOrNull { it.config.getOrNull(SemanticsProperties.ContentDescription)?.joinToString() }

    private val shown get() = source.actions.count { it == "peek-ai-doubt-shown" }

    private val carrier get() = DemoCards.identities.displayName(rolls.displayedCarrier, AppLanguage.En)

    @Test
    fun aLabelsDayIsGivenAsAnyOtherWithoutPeekAisMark() {
        show(parcels = DemoCards.parcels())
        val day = requireNotNull(copy.parcelExpectedDay(rolls, CAPTURED))
        assertEquals("An Post, $day, ${rolls.label}, Label created", rollsCard())
        openRolls()
        assertFalse(exists(PEEK_AI_DOUBT))
        assertFalse(shows("estimate:"))
        assertEquals(0, shown)
    }

    @Test
    fun aDoubtedDayTakesPeekAisMarkOnTheCardAndThePageCountedShownOnceADay() {
        show()
        // The card says Peek AI's doubt where it would say its phrase, and draws no phrase.
        val day = requireNotNull(copy.parcelExpectedDay(rolls, CAPTURED))
        assertEquals("An Post, $day, ${rolls.label}, Label created, $SAYS", rollsCard())
        assertFalse(shows(copy.text("peekAi.card.later")))
        assertEquals(1, shown)

        openRolls()
        assertTrue(exists(PEEK_AI_DOUBT))
        assertEquals("Expected: ${copy.parcelDeliveryWindow(rolls, CAPTURED)}, $SAYS", heard(PAGE_DATE))
        assertEquals(SAYS, heard(PEEK_AI_CARD))
        val why = copy.peekAiWhy(DOUBT, carrier, CAPTURED)
        assertEquals("An Post hasn’t scanned the parcel yet. At this stage, parcels arrived after the carrier’s date 6 times in 10.", why)
        assertTrue(shows(why))
        assertEquals(1, shown)

        // The sheet: the doubt as its heading, what such a day came to, and how sure.
        compose.onNodeWithTag(PEEK_AI_INFO).performClick()
        settle()
        assertTrue(exists(PEEK_AI_SHEET))
        assertTrue(shows("Maybe after that day"))
        assertTrue(shows(copy.peekAiReason(DOUBT, carrier, CAPTURED)))
        assertTrue(shows(copy.text("peekAi.sure.later", mapOf("n" to "6"))))
        assertFalse(exists(PEEK_AI_STRIP))
    }

    @Test
    fun noMarkWhilePeekAiIsOff() {
        show { showPeekAi.value = false }
        assertFalse(rollsCard().contains("Peek AI"))
        openRolls()
        assertFalse(exists(PEEK_AI_DOUBT))
        assertFalse(exists(PEEK_AI_CARD))
        assertEquals(0, shown)
    }

    /** The demo's parcels, the film rolls with Peek AI's doubt on An Post's day. */
    private fun doubted(): List<Parcel> = DemoCards.parcels().map { if (it.id == rolls.id) DemoCards.doubted() else it }

    private val DOUBT: PeekAi get() = requireNotNull(DemoCards.doubted().peekAi)

    private companion object {
        const val SAYS = "Peek AI: maybe after that day"
    }
}
