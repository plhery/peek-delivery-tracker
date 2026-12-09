package com.plhery.peekdeliverytracker.platform

import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.core.DeliveryAnalytics
import org.junit.Assert.assertEquals
import org.junit.Test
import org.junit.runner.RunWith

/** F-Droid's build, which Peek's F-Droid repository and GitHub's releases carry too, says, in its statistics, that it came from F-Droid. */
@RunWith(AndroidJUnit4::class)
class StoreTest {
    @Test
    fun theStatisticsSayFdroid() {
        assertEquals(DeliveryAnalytics.Store.Fdroid, Device.store)
    }
}
