package com.plhery.peekdeliverytracker

import android.provider.Settings
import androidx.compose.ui.platform.AndroidUiDispatcher
import androidx.core.content.FileProvider
import com.plhery.peekdeliverytracker.core.AppClock
import com.plhery.peekdeliverytracker.ui.deliveries.CAPTURED
import kotlin.coroutines.ContinuationInterceptor
import kotlin.coroutines.EmptyCoroutineContext

/**
 * The app as each Robolectric test makes it (`robolectric.properties`): its clock stopped at the captures' moment
 * ([CAPTURED]), read in Zurich's time as the build sets it, on a phone set to a 24-hour clock, so that the screenshots
 * are the same whatever the day and the hour. A test moves the clock on with [AppClock.source].
 *
 * `FileProvider` keeps each authority's folders for the process's life, while every test has a data folder of its own:
 * they're forgotten here, or a test's file would be looked for in the folder of the first test that shared one. Compose
 * keeps its frames that long too ([dropFramesLeftWaiting]).
 */
class TestPeekApplication : PeekApplication() {
    override fun onCreate() {
        AppClock.source = { CAPTURED }
        Settings.System.putString(contentResolver, Settings.System.TIME_12_24, "24")
        val folders = FileProvider::class.java.getDeclaredField("sCache").apply { isAccessible = true }.get(null) as HashMap<*, *>
        synchronized(folders) { folders.clear() }
        dropFramesLeftWaiting()
        super.onCreate()
    }

    /**
     * Compose's dispatcher asks the main looper for a frame once, and for no other until that one comes. Robolectric
     * empties the looper between tests: a frame a finished test still waited for never comes, and no window drawn
     * without a Compose rule would be drawn for the rest of the run. The frame is dropped; what else the dispatcher had
     * to run, as the watch it keeps on state for the whole process, is run by this test.
     */
    private fun dropFramesLeftWaiting() {
        val dispatcher = AndroidUiDispatcher.Main[ContinuationInterceptor] as AndroidUiDispatcher
        fun field(name: String) = AndroidUiDispatcher::class.java.getDeclaredField(name).apply { isAccessible = true }
        (field("toRunOnFrame").get(dispatcher) as MutableList<*>).clear()
        field("scheduledFrameDispatch").setBoolean(dispatcher, false)
        field("scheduledTrampolineDispatch").setBoolean(dispatcher, false)
        if ((field("toRunTrampolined").get(dispatcher) as Collection<*>).isNotEmpty()) {
            dispatcher.dispatch(EmptyCoroutineContext) {}
        }
    }
}
