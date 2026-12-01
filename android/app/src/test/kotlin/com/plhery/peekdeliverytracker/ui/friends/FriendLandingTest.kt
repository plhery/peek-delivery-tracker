package com.plhery.peekdeliverytracker.ui.friends

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

/** A friend revealed lands as the web's card does (`.friend-card[data-arriving]`). */
class FriendLandingTest {
    @Test
    fun `they come from 80 to the right turned 2 degrees and settle on the web's curve over 550 ms`() {
        assertEquals(550, FriendLanding.MILLIS)
        assertEquals(80f, FriendLanding.OFFSET.value, 0f)
        assertEquals(2f, FriendLanding.TURN, 0f)
        assertEquals(1f, FriendLanding.away(0f), 0f)
        assertEquals(0f, FriendLanding.away(1f), 0f)
        // cubic-bezier(.2, .8, .25, 1) is most of the way there by half time.
        val half = FriendLanding.away(0.5f)
        assertTrue("$half", half in 0.02f..0.12f)
    }

    @Test
    fun `they fade in over the first 400 ms`() {
        assertEquals(0f, FriendLanding.opacity(0f), 0f)
        assertEquals(1f, FriendLanding.opacity(400f / 550f), 0.001f)
        assertEquals(1f, FriendLanding.opacity(1f), 0f)
        assertTrue(FriendLanding.opacity(0.2f) in 0.3f..0.7f)
    }
}
