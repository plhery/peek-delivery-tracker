package com.plhery.peekdeliverytracker

import android.os.Looper
import androidx.compose.runtime.withFrameNanos
import androidx.compose.ui.platform.AndroidUiDispatcher
import androidx.test.ext.junit.runners.AndroidJUnit4
import java.time.Duration
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.launch
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.Shadows.shadowOf

/**
 * What one test leaves behind doesn't reach the next: a frame Compose still waits for as a test ends, whichever of these
 * two comes first, doesn't keep the next test's windows from ever being drawn.
 */
@RunWith(AndroidJUnit4::class)
class TestPeekApplicationTest {
    @Test
    fun aFrameATestLeftWaitingDoesNotHoldUpTheNextTests() = drawThenLeaveAFrameWaiting()

    @Test
    fun norDoesTheOneThisTestLeaves() = drawThenLeaveAFrameWaiting()

    private fun drawThenLeaveAFrameWaiting() {
        val scope = CoroutineScope(AndroidUiDispatcher.Main)
        var drawn = false
        scope.launch { withFrameNanos { drawn = true } }
        shadowOf(Looper.getMainLooper()).idleFor(Duration.ofSeconds(1))
        assertTrue("The frame came", drawn)
        scope.launch { withFrameNanos {} }
    }
}
