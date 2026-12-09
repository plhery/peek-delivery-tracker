package com.plhery.peekdeliverytracker.platform

import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.core.DeliveryAnalytics
import org.junit.Assert.assertEquals
import org.junit.Test
import org.junit.runner.RunWith

/** Google Play's build says, in its statistics, that it came from Google Play. */
@RunWith(AndroidJUnit4::class)
class StoreTest {
    @Test
    fun theStatisticsSayGooglePlay() {
        assertEquals(DeliveryAnalytics.Store.Play, Device.store)
    }
}
