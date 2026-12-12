package com.plhery.peekdeliverytracker.ui.deliveries

import androidx.activity.ComponentActivity
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.test.hasAnyAncestor
import androidx.compose.ui.test.hasTestTag
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.v2.createAndroidComposeRule
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.performScrollToNode
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.core.AppLanguage
import com.plhery.peekdeliverytracker.core.AuthUser
import com.plhery.peekdeliverytracker.core.AuthenticationState
import com.plhery.peekdeliverytracker.core.Localizer
import com.plhery.peekdeliverytracker.core.ParcelCheck
import com.plhery.peekdeliverytracker.core.answeredAt
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.displayedCarrier
import com.plhery.peekdeliverytracker.ui.PHONE
import com.plhery.peekdeliverytracker.ui.RootHost
import java.util.UUID
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.rules.RuleChain
import org.junit.runner.RunWith
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * A parcel checked with its carrier on opening (`ParcelChecks`), as the web shows it: its card says so to TalkBack while
 * the check runs and says how old its last answer is once the carrier didn't answer; its page says it is still at it
 * from 10 s, puts a row for the check at the top of its history, tells TalkBack each step, says the carrier didn't
 * answer above its freshness line, and holds its question back while the check runs.
 */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = PHONE)
class ParcelCheckTest {
    private val compose = createAndroidComposeRule<ComponentActivity>()

    @get:Rule
    val rules: RuleChain = RuleChain.outerRule(ZurichTime()).around(compose)

    private lateinit var source: FakeDeliveries
    private val localizer = Localizer(AppLanguage.En, variant = "android")
    private val gift = DemoCards.parcel("Birthday gift")
    private val trainers = DemoCards.parcel("New trainers")
    private val kit = DemoCards.parcel("Trail weekend kit")
    private val lamp = DemoCards.parcel("Moon lamp")

    /** The account the question needs; the demo asks nothing. */
    private val reader = AuthenticationState.SignedIn(AuthUser(UUID(0, 9), email = "reader@example.com"))

    private fun show(
        parcels: List<Parcel> = DemoCards.parcels(),
        session: AuthenticationState = AuthenticationState.Demo,
        checks: Map<UUID, ParcelCheck> = emptyMap(),
    ) {
        source = FakeDeliveries(parcels, session).apply { this.checks = checks }
        compose.waitsForMaps()
        compose.setContent { RootHost(state = session, source = source) }
        compose.waitForIdle()
    }

    private fun settle() {
        compose.mainClock.advanceTimeBy(1_000)
        compose.waitForIdle()
    }

    /** Birthday gift's page, landed. */
    private fun openTheGift() {
        compose.openCard(gift.label)
        settle()
    }

    private fun check(parcel: Parcel, check: ParcelCheck) {
        compose.runOnUiThread { source.checks = mapOf(parcel.id to check) }
        compose.waitForIdle()
    }

    private fun exists(tag: String): Boolean = compose.onAllNodes(hasTestTag(tag), useUnmergedTree = true).fetchSemanticsNodes().isNotEmpty()

    /** What TalkBack reads for the card of the parcel named `name`, scrolled to. */
    private fun heard(name: String): String {
        compose.onNodeWithTag(PARCEL_LIST).performScrollToNode(cardNamed(name))
        return compose.card(name).fetchSemanticsNode().config.getOrNull(SemanticsProperties.ContentDescription).orEmpty().joinToString()
    }

    /** What TalkBack is told of the page's status besides its words. */
    private fun statusState(): String? =
        compose.onNodeWithTag(PAGE_STATUS, useUnmergedTree = true).fetchSemanticsNode().config.getOrNull(SemanticsProperties.StateDescription)

    /** `key`'s words for `parcel`'s carrier. */
    private fun text(key: String, parcel: Parcel = gift): String =
        localizer.text(key, mapOf("carrier" to DemoCards.identities.displayName(parcel.displayedCarrier, AppLanguage.En)))

    @Test
    fun aCardSaysItsCheckWhileItRunsAndHowOldItsAnswerIsOnceItsCarrierDidNotAnswer() {
        show(
            checks = mapOf(
                trainers.id to ParcelCheck.Checking, gift.id to ParcelCheck.Slow, kit.id to ParcelCheck.Failed,
            ),
        )
        val checkedAgo = localizer.text("check.checkedAgo", mapOf("age" to localizer.relativeTime(checkNotNull(kit.answeredAt), CAPTURED)))
        // The next one up and a card, checking: after their status.
        assertTrue(heard(trainers.label), heard(trainers.label).contains(text("check.aria", trainers)))
        assertTrue(heard(gift.label), heard(gift.label).contains(text("check.aria")))
        assertFalse(heard(gift.label).contains(checkedAgo))
        // No answer: no longer checking, the age of its last answer after its status, on the card too.
        assertFalse(heard(kit.label), heard(kit.label).contains("checking with"))
        assertTrue(heard(kit.label), heard(kit.label).contains(checkedAgo))
        assertTrue(compose.onAllNodes(hasText("· $checkedAgo", substring = true), useUnmergedTree = true).fetchSemanticsNodes().isNotEmpty())
        // Unchecked: neither.
        assertFalse(heard(lamp.label).contains("checking with"))
        assertFalse(heard(lamp.label).contains("checked "))
    }

    @Test
    fun aPageSaysEachStepOfItsCheck() {
        show(checks = mapOf(gift.id to ParcelCheck.Checking))
        openTheGift()
        // Checking: TalkBack is told, the history leads with its row under a heading of today's (its last scan was
        // yesterday), nothing said yet of a wait or a silence.
        assertEquals(text("check.with"), statusState())
        assertTrue(exists(JOURNAL_CHECKING))
        val today = hasText(localizer.text("time.today"), ignoreCase = true) and hasAnyAncestor(hasTestTag(PAGE_JOURNAL))
        assertTrue(compose.onAllNodes(today, useUnmergedTree = true).fetchSemanticsNodes().isNotEmpty())
        assertFalse(exists(PAGE_STILL_CHECKING))
        assertFalse(exists(SYNC_NO_ANSWER))

        // From 10 s: still at it, under the status, which TalkBack hears in the line's place.
        check(gift, ParcelCheck.Slow)
        assertEquals(text("check.still"), statusState())
        assertTrue(exists(PAGE_STILL_CHECKING))
        assertNull(compose.onNodeWithTag(PAGE_STILL_CHECKING, useUnmergedTree = true).fetchSemanticsNode().config.getOrNull(SemanticsProperties.Text))
        assertTrue(exists(JOURNAL_CHECKING))

        // No answer: said first in the freshness line, the history's row gone.
        check(gift, ParcelCheck.Failed)
        assertEquals(text("check.noAnswer"), statusState())
        assertFalse(exists(PAGE_STILL_CHECKING))
        assertFalse(exists(JOURNAL_CHECKING))
        assertTrue(compose.onAllNodes(hasTestTag(SYNC_NO_ANSWER) and hasText(text("check.noAnswer")), useUnmergedTree = true).fetchSemanticsNodes().isNotEmpty())

        // Answered since: nothing of it is left.
        check(gift, ParcelCheck.None)
        assertNull(statusState())
        assertFalse(exists(JOURNAL_CHECKING))
        assertFalse(exists(SYNC_NO_ANSWER))
    }

    @Test
    fun theQuestionWaitsForTheCheckToEnd() {
        show(listOf(gift, DemoCards.probable()), reader, mapOf(gift.id to ParcelCheck.Checking))
        openTheGift()
        assertFalse(exists(FEEDBACK_QUESTION))
        check(gift, ParcelCheck.Slow)
        assertFalse(exists(FEEDBACK_QUESTION))
        check(gift, ParcelCheck.None)
        settle()
        assertTrue(exists(FEEDBACK_QUESTION))
    }
}
