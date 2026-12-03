package com.plhery.peekdeliverytracker.ui.deliveries

import androidx.activity.ComponentActivity
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.test.hasClickAction
import androidx.compose.ui.test.hasTestTag
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.v2.createAndroidComposeRule
import androidx.compose.ui.test.performClick
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.core.AuthUser
import com.plhery.peekdeliverytracker.core.AuthenticationState
import com.plhery.peekdeliverytracker.core.DateParser
import com.plhery.peekdeliverytracker.core.api.CarrierData
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.SameParcelRequestAnswer
import com.plhery.peekdeliverytracker.ui.PHONE
import com.plhery.peekdeliverytracker.ui.RootHost
import java.time.Duration
import java.util.UUID
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * One parcel under two numbers on its page (`SameParcelNotice`): "Merged with …" with Undo and Hide for a week after a
 * merge, the merged number as the other number, and Merge or Keep both for a parcel the server takes for another open
 * one, answered to the server; after a merge the page shows the parcel kept. The demo and a guest's phone ask nothing.
 */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = PHONE)
class SameParcelNoticeTest {
    @get:Rule
    val compose = createAndroidComposeRule<ComponentActivity>()

    private lateinit var source: FakeDeliveries
    private lateinit var deliveries: DeliveriesState

    private val reader = AuthenticationState.SignedIn(AuthUser(UUID(0, 21), email = "reader@example.com"))

    private val kept = DemoCards.parcel("Birthday gift")
    private val other = DemoCards.parcel("Moon lamp")

    /** [kept] with [other] merged into it `ago`. */
    private fun merged(ago: Duration = Duration.ofDays(1)): Parcel = kept.copy(
        carrierData = (kept.carrierData ?: CarrierData()).copy(
            mergedPackageId = other.id,
            mergedTrackingNumber = other.trackingNumber,
            mergedLabel = other.label,
            mergedAt = DateParser.isoString(CAPTURED.minus(ago)),
            mergedReason = "carrier_linked",
        ),
    )

    /** [other], which the server takes for the same parcel as [kept]. */
    private fun suggesting(): Parcel = other.copy(carrierData = (other.carrierData ?: CarrierData()).copy(sameParcelAs = kept.id))

    private fun show(parcels: List<Parcel>, session: AuthenticationState = reader, prepare: FakeDeliveries.() -> Unit = {}) {
        source = FakeDeliveries(parcels, session).apply(prepare)
        compose.waitsForMaps()
        compose.setContent {
            CompositionLocalProvider(LocalDeliveriesState provides { deliveries = it }) {
                RootHost(state = session, source = source, reduceMotion = true, identities = DemoCards.identities)
            }
        }
        compose.waitForIdle()
    }

    /** Opens the page of the parcel with `id`, as a notification does. */
    private fun open(id: UUID) {
        compose.runOnUiThread { deliveries.navigator.open(id) }
        settle()
    }

    private fun settle() {
        compose.mainClock.advanceTimeBy(1_000)
        compose.waitForIdle()
    }

    private fun notice(): Boolean = compose.onAllNodes(hasTestTag(PAGE_SAME_PARCEL)).fetchSemanticsNodes().isNotEmpty()

    private fun textExists(text: String): Boolean =
        compose.onAllNodes(hasText(text, substring = true), useUnmergedTree = true).fetchSemanticsNodes().isNotEmpty()

    private fun button(text: String) = compose.onNode(hasText(text) and hasClickAction())

    private fun others(): List<Parcel> = DemoCards.parcels().filter { it.id != kept.id && it.id != other.id }

    @Test
    fun aMergeSaysWithWhatWithUndoAndHideAndTheOtherNumber() {
        show(others() + merged())
        open(kept.id)
        assertTrue(textExists("Merged with ${other.label}"))
        assertTrue(textExists("Other number"))
        button("Undo").performClick()
        settle()
        button("Hide").performClick()
        settle()
        assertEquals(listOf(kept.id to SameParcelRequestAnswer.Undo, kept.id to SameParcelRequestAnswer.Dismiss), source.sameParcelAnswers)
    }

    @Test
    fun aMergeOlderThanAWeekSaysNothing() {
        show(others() + merged(Duration.ofDays(7)))
        open(kept.id)
        assertFalse(notice())
        // The number stays, though, with the parcel.
        assertTrue(textExists("Other number"))
    }

    @Test
    fun theSameParcelAsAnotherAsksToMergeOrKeepBoth() {
        show(others() + kept + suggesting()) {
            sameParcelAnswer = { _, answer ->
                if (answer == SameParcelRequestAnswer.Merge) others() + merged(Duration.ZERO) else others() + kept + suggesting()
            }
        }
        open(other.id)
        assertTrue(textExists("Looks like the same parcel as ${kept.label}"))
        button("Keep both").performClick()
        settle()
        button("Merge").performClick()
        settle()
        assertEquals(listOf(other.id to SameParcelRequestAnswer.KeepBoth, other.id to SameParcelRequestAnswer.Merge), source.sameParcelAnswers)
        // The page stays, on the parcel kept, which says what it took in.
        assertTrue(textExists("Merged with ${other.label}"))
    }

    @Test
    fun theDemoAsksNothing() {
        show(others() + kept + suggesting(), AuthenticationState.Demo)
        open(other.id)
        assertFalse(notice())
    }

    @Test
    fun aGuestAsksNothing() {
        show(others() + kept + suggesting(), AuthenticationState.Welcome) { isGuest = true }
        open(other.id)
        assertFalse(notice())
    }
}
