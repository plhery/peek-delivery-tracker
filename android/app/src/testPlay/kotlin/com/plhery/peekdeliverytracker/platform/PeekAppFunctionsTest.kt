package com.plhery.peekdeliverytracker.platform

import android.content.Context
import androidx.test.core.app.ApplicationProvider
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.core.AppLanguage
import com.plhery.peekdeliverytracker.core.CarrierCatalog
import com.plhery.peekdeliverytracker.core.DemoRepository
import com.plhery.peekdeliverytracker.core.api.TrackingStage
import com.plhery.peekdeliverytracker.core.currentEvent
import com.plhery.peekdeliverytracker.core.displayedCarrier
import com.plhery.peekdeliverytracker.core.pickupPlace
import com.plhery.peekdeliverytracker.core.sortedEvents
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith
import java.time.Instant
import java.util.UUID

/** What an assistant reads of a parcel through Peek's app functions (PeekAppFunctions). */
@RunWith(AndroidJUnit4::class)
class PeekAppFunctionsTest {
    private val parcels = run {
        val context = ApplicationProvider.getApplicationContext<Context>()
        val preferences = context.getSharedPreferences("app-functions-${UUID.randomUUID()}", Context.MODE_PRIVATE)
        DemoRepository(PreferencesDefaults(preferences), { AppLanguage.En }, { Instant.parse("2026-12-14T10:00:00Z") }).list()
    }

    @Test
    fun aParcelReadsAsItsCarrierAndNewestScanSayIt() {
        parcels.forEach { parcel ->
            val summary = PeekAppFunctions.summary(parcel)
            val latest = parcel.currentEvent
            assertEquals(parcel.id.toString(), summary.id)
            assertEquals(CarrierCatalog.shared.info(parcel.displayedCarrier).displayName, summary.carrier)
            assertEquals((latest?.stage ?: TrackingStage.Pending).rawValue, summary.status)
            assertEquals(latest?.description ?: parcel.lastStatusText, summary.statusText)
            assertEquals(latest?.stage == TrackingStage.Delivered, summary.deliveredAt != null)
        }
    }

    @Test
    fun aParcelWaitingAtAPickupPointSaysWhere() {
        val waiting = parcels.first { it.currentEvent?.stage == TrackingStage.ReadyForPickup }
        val summary = PeekAppFunctions.summary(waiting)
        assertNotNull(summary.pickupPoint)
        assertEquals(waiting.pickupPlace, summary.pickupPoint)
        assertTrue(summary.name!!.isNotBlank())
    }

    @Test
    fun aParcelSentBackSaysSoBesideItsStage() {
        val parcel = parcels.first { it.currentEvent?.stage == TrackingStage.InTransit }
        assertFalse(PeekAppFunctions.summary(parcel).sentBack)
        val summary = PeekAppFunctions.summary(parcel.copy(returnScan = parcel.currentEvent?.id, sentBack = true))
        assertTrue(summary.sentBack)
        assertEquals("returning", summary.needsAttention)
        assertEquals("in_transit", summary.status)
    }

    @Test
    fun aParcelWithoutANameHasNone() {
        val summary = PeekAppFunctions.summary(parcels.first().copy(label = " "))
        assertNull(summary.name)
    }

    @Test
    fun aScanKeepsItsWordsAndPlace() {
        val event = parcels.first { it.sortedEvents.isNotEmpty() }.sortedEvents.first()
        val scan = PeekAppFunctions.scan(event)
        assertEquals(event.stage.rawValue, scan.status)
        assertEquals(event.description, scan.description)
        assertEquals(event.location, scan.location)
        assertEquals(event.day ?: event.occurredAt, scan.time)
    }
}
