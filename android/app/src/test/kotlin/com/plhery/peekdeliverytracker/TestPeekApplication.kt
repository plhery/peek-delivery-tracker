package com.plhery.peekdeliverytracker

import android.provider.Settings
import androidx.core.content.FileProvider
import com.plhery.peekdeliverytracker.core.AppClock
import com.plhery.peekdeliverytracker.ui.deliveries.CAPTURED

/**
 * The app as each Robolectric test makes it (`robolectric.properties`): its clock stopped at the captures' moment
 * ([CAPTURED]), read in Zurich's time as the build sets it, on a phone set to a 24-hour clock, so that the screenshots
 * are the same whatever the day and the hour. A test moves the clock on with [AppClock.source].
 *
 * `FileProvider` keeps each authority's folders for the process's life, while every test has a data folder of its own:
 * they're forgotten here, or a test's file would be looked for in the folder of the first test that shared one.
 */
class TestPeekApplication : PeekApplication() {
    override fun onCreate() {
        AppClock.source = { CAPTURED }
        Settings.System.putString(contentResolver, Settings.System.TIME_12_24, "24")
        val folders = FileProvider::class.java.getDeclaredField("sCache").apply { isAccessible = true }.get(null) as HashMap<*, *>
        synchronized(folders) { folders.clear() }
        super.onCreate()
    }
}
