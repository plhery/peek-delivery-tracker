package com.plhery.peekdeliverytracker.ui.deliveries

import androidx.activity.ComponentActivity
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.test.hasAnyAncestor
import androidx.compose.ui.test.hasContentDescription
import androidx.compose.ui.test.hasTestTag
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.v2.createAndroidComposeRule
import androidx.lifecycle.Lifecycle
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.core.AuthenticationState
import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.SyncStatus
import com.plhery.peekdeliverytracker.core.api.TrackingEvent
import com.plhery.peekdeliverytracker.core.api.TrackingStage
import com.plhery.peekdeliverytracker.ui.PHONE
import com.plhery.peekdeliverytracker.ui.RootHost
import java.time.Instant
import java.util.TimeZone
import java.util.UUID
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertSame
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.rules.RuleChain
import org.junit.runner.RunWith
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * The list on another day than it was last looked at, no parcel read anew since: as the app comes back, and at midnight
 * while it stays in front, Next up is the day's own, and the cards and an open page say "today" and "tomorrow" of the
 * day it is; in another time zone they write its hours. The app is left on Thursday 29 October 2026 at 23:30 in Zurich.
 */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = PHONE)
class ListDayTest {
    private val compose = createAndroidComposeRule<ComponentActivity>()

    @get:Rule
    val rules: RuleChain = RuleChain.outerRule(ZurichTime()).around(compose)

    private val left: Instant = Instant.parse("2026-10-29T22:30:00Z")

    /** The app's clock, one function for the screens' life as `AppClock::now` is. */
    private var clock: Instant = left

    private lateinit var deliveries: DeliveriesState

    private fun parcel(number: Int, name: String, expected: String) = Parcel(
        id = UUID(0, number.toLong()), trackingNumber = "DEMO$number", label = name, carrier = CarrierId.SwissPost,
        createdAt = "2026-10-27T08:00:00Z", syncStatus = SyncStatus.Ok, notificationsMuted = false, expectedDelivery = expected,
        lastSyncedAt = "2026-10-29T22:00:00Z",
        trackingEvents = listOf(
            TrackingEvent(
                id = UUID(1, number.toLong()), packageId = UUID(0, number.toLong()), stage = TrackingStage.InTransit,
                description = "Sorted at the parcel centre", occurredAt = "2026-10-29T15:0$number:00Z",
            ),
        ),
    )

    private val thursday = parcel(1, "Raincoat", "2026-10-29")
    private val friday = parcel(2, "Teapot", "2026-10-30")
    private val saturday = parcel(3, "Bookends", "2026-10-31")

    private fun show() {
        val source = FakeDeliveries(listOf(thursday, friday, saturday), AuthenticationState.Demo)
        compose.setContent {
            CompositionLocalProvider(LocalDeliveriesState provides { deliveries = it }) {
                RootHost(state = AuthenticationState.Demo, source = source, now = { clock })
            }
        }
        compose.waitForIdle()
    }

    private fun comeBack(at: String) {
        compose.activityRule.scenario.moveToState(Lifecycle.State.CREATED)
        clock = Instant.parse(at)
        compose.activityRule.scenario.moveToState(Lifecycle.State.RESUMED)
        compose.waitForIdle()
    }

    /** Whether the named parcel's card says `words`, as TalkBack hears the card. */
    private fun says(name: String, words: String): Boolean = compose
        .onAllNodes(hasContentDescription(name, substring = true) and hasContentDescription(words, substring = true))
        .fetchSemanticsNodes().isNotEmpty()

    /** Whether the open page writes `words`. */
    private fun writes(words: String): Boolean = compose
        .onAllNodes(hasText(words, substring = true, ignoreCase = true) and hasAnyAncestor(hasTestTag(PARCEL_PAGE)), useUnmergedTree = true)
        .fetchSemanticsNodes().isNotEmpty()

    @Test
    fun theListIsTheNewDaysAsTheAppComesBackAfterMidnight() {
        show()
        assertEquals(thursday.id, deliveries.layout.next?.id)
        assertTrue(says("Raincoat", "expected today"))
        assertTrue(says("Teapot", "expected tomorrow"))
        assertTrue(says("Bookends", "expected Sat 31 Oct"))

        comeBack("2026-10-29T23:10:00Z")
        assertEquals(friday.id, deliveries.layout.next?.id)
        assertFalse(says("Raincoat", "expected"))
        assertTrue(says("Teapot", "expected today"))
        // Its place in the list is the one it had: the card alone is drawn again.
        assertTrue(says("Bookends", "expected tomorrow"))
    }

    @Test
    fun theSameDayArrangesNothingAgain() {
        show()
        val layout = deliveries.layout
        comeBack("2026-10-29T22:50:00Z")
        assertSame(layout, deliveries.layout)
    }

    @Test
    fun theListTurnsAtMidnightWhileTheAppStaysInFront() {
        clock = Instant.parse("2026-10-29T22:59:50Z")
        show()
        assertEquals(thursday.id, deliveries.layout.next?.id)
        assertTrue(says("Teapot", "expected tomorrow"))

        clock = Instant.parse("2026-10-29T23:00:05Z")
        compose.mainClock.advanceTimeBy(11_000)
        compose.waitForIdle()
        assertEquals(friday.id, deliveries.layout.next?.id)
        assertTrue(says("Teapot", "expected today"))
    }

    /** The phone is in New York's zone as the app comes back, on the same Thursday: the scan of 15:02 UTC is written there. */
    @Test
    fun anOpenPageIsTheNewZonesAsTheAppComesBackFromAFlight() {
        show()
        compose.openCard("Teapot")
        compose.mainClock.advanceTimeBy(1_000)
        compose.waitForIdle()
        assertTrue(writes("16:02"))
        TimeZone.setDefault(TimeZone.getTimeZone("America/New_York"))
        comeBack("2026-10-29T22:50:00Z")
        assertTrue(writes("11:02"))
        assertFalse(writes("16:02"))
    }

    @Test
    fun aPageLeftOpenSaysTheNewDay() {
        show()
        compose.openCard("Teapot")
        compose.mainClock.advanceTimeBy(1_000)
        compose.waitForIdle()
        assertTrue(writes("tomorrow"))
        comeBack("2026-10-29T23:10:00Z")
        assertFalse(writes("tomorrow"))
        assertTrue(writes("today"))
    }
}
