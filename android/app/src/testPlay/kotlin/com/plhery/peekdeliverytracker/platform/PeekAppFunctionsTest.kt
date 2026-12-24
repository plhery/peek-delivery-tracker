package com.plhery.peekdeliverytracker.platform

import android.content.Context
import androidx.test.core.app.ApplicationProvider
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.core.AppLanguage
import com.plhery.peekdeliverytracker.core.CarrierCatalog
import com.plhery.peekdeliverytracker.core.DemoRepository
import com.plhery.peekdeliverytracker.core.Localizer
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
    private val localizer = Localizer(AppLanguage.En, variant = "android")
    private val parcels = run {
        val context = ApplicationProvider.getApplicationContext<Context>()
        val preferences = context.getSharedPreferences("app-functions-${UUID.randomUUID()}", Context.MODE_PRIVATE)
        DemoRepository(PreferencesDefaults(preferences), { AppLanguage.En }, { Instant.parse("2026-12-14T10:00:00Z") }).list()
    }

    @Test
    fun aParcelReadsAsItsCarrierAndNewestScanSayIt() {
        parcels.forEach { parcel ->
            val summary = PeekAppFunctions.summary(parcel, localizer)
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
        val summary = PeekAppFunctions.summary(waiting, localizer)
        assertNotNull(summary.pickupPoint)
        assertEquals(waiting.pickupPlace, summary.pickupPoint)
        assertTrue(summary.name!!.isNotBlank())
    }

    @Test
    fun aParcelSentBackSaysSoBesideItsStage() {
        val parcel = parcels.first { it.currentEvent?.stage == TrackingStage.InTransit }
        assertFalse(PeekAppFunctions.summary(parcel, localizer).sentBack)
        val summary = PeekAppFunctions.summary(parcel.copy(returnScan = parcel.currentEvent?.id, sentBack = true), localizer)
        assertTrue(summary.sentBack)
        assertEquals("returning", summary.needsAttention)
        assertEquals("in_transit", summary.status)
    }

    @Test
    fun aParcelWithoutANameHasNone() {
        val summary = PeekAppFunctions.summary(parcels.first().copy(label = " "), localizer)
        assertNull(summary.name)
    }

    @Test
    fun aScanKeepsItsWordsAndPlace() {
        val event = parcels.first { it.sortedEvents.isNotEmpty() }.sortedEvents.first()
        val scan = PeekAppFunctions.scan(event, localizer)
        assertEquals(event.stage.rawValue, scan.status)
        assertEquals(event.description, scan.description)
        assertEquals(event.location, scan.location)
        assertEquals(event.day ?: event.occurredAt, scan.time)
    }

    /** As Peek's assistant tools on the server and the website's page tools word them. */
    @Test
    fun aStepWithoutWordsSaysWhoMarkedItOrItsStageNeverAnEmptyLine() {
        val parcel = parcels.first { it.currentEvent?.stage == TrackingStage.InTransit }
        val marked = parcel.copy(markedDeliveredAt = "2026-12-14T09:30:00Z")
        assertEquals("Marked as delivered by the user", PeekAppFunctions.summary(marked, localizer).statusText)
        assertEquals("delivered", PeekAppFunctions.summary(marked, localizer).status)
        assertEquals("Marked as delivered by the user", PeekAppFunctions.scan(marked.sortedEvents.first(), localizer).description)

        val scan = parcel.currentEvent!!.copy(stage = TrackingStage.OutForDelivery, description = "")
        val unworded = parcel.copy(trackingEvents = listOf(scan), lastStatusText = "Parcel received")
        assertEquals("Out for delivery", PeekAppFunctions.summary(unworded, localizer).statusText)
        assertEquals("Out for delivery", PeekAppFunctions.scan(scan, localizer).description)

        // Before a carrier's first scan, the parcel's own line says where it stands, and none is no line at all.
        val waiting = parcel.copy(trackingEvents = listOf(scan.copy(stage = TrackingStage.Pending)))
        assertEquals("Label created", PeekAppFunctions.summary(waiting.copy(lastStatusText = "Label created"), localizer).statusText)
        assertNull(PeekAppFunctions.summary(waiting.copy(lastStatusText = ""), localizer).statusText)
    }
}
