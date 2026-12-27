package com.plhery.peekdeliverytracker.platform

import android.content.Context
import androidx.test.core.app.ApplicationProvider
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.core.AppLanguage
import com.plhery.peekdeliverytracker.core.CarrierCatalog
import com.plhery.peekdeliverytracker.core.DemoRepository
import com.plhery.peekdeliverytracker.core.Localizer
import com.plhery.peekdeliverytracker.core.api.CarrierId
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
    private val now = Instant.parse("2026-12-14T10:00:00Z")
    private val parcels = run {
        val context = ApplicationProvider.getApplicationContext<Context>()
        val preferences = context.getSharedPreferences("app-functions-${UUID.randomUUID()}", Context.MODE_PRIVATE)
        DemoRepository(PreferencesDefaults(preferences), { AppLanguage.En }, { now }).list()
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
        assertNull(summary.collectedFrom)
        assertTrue(summary.name!!.isNotBlank())
    }

    /** Its page says "Picked up at" once it is delivered, and the parcel waits nowhere any more. */
    @Test
    fun aParcelCollectedAtAPickupPointSaysWhere() {
        val waiting = parcels.first { it.currentEvent?.stage == TrackingStage.ReadyForPickup }
        val collected = waiting.currentEvent!!.copy(id = UUID.randomUUID(), stage = TrackingStage.Delivered, occurredAt = "2026-12-14T09:00:00Z")
        val summary = PeekAppFunctions.summary(waiting.copy(trackingEvents = waiting.trackingEvents + collected), localizer, now)
        assertEquals(waiting.pickupPlace, summary.collectedFrom)
        assertNull(summary.pickupPoint)
        assertNull(summary.lastDayToCollect)
        val moving = parcels.first { it.currentEvent?.stage == TrackingStage.InTransit }
        assertNull(PeekAppFunctions.summary(moving.copy(carrierData = waiting.carrierData), localizer, now).collectedFrom)
    }

    /** As the parcel's page, the web's page tools and the assistant tools on the server do. */
    @Test
    fun anExpectedDayAndALastDayToCollectAreThoseItsPageShows() {
        val moving = parcels.first { it.currentEvent?.stage == TrackingStage.InTransit }
        fun days(stage: TrackingStage, expected: String?, collectBy: String? = null, archivedAt: String? = null): Pair<String?, String?> {
            val scan = moving.currentEvent!!.copy(stage = stage)
            val parcel = moving.copy(
                trackingEvents = listOf(scan), expectedDelivery = expected, pickupDeadline = collectBy, archivedAt = archivedAt,
            )
            return PeekAppFunctions.summary(parcel, localizer, now).let { it.expectedDelivery to it.lastDayToCollect }
        }
        // On its way, until the day has passed; hours stay as the carrier gives them.
        assertEquals("2026-12-15" to null, days(TrackingStage.InTransit, "2026-12-15"))
        assertEquals("2026-12-14T16:30:00+01:00" to null, days(TrackingStage.InTransit, "2026-12-14T16:30:00+01:00"))
        assertEquals(null to null, days(TrackingStage.InTransit, "2026-12-13"))
        // Out for delivery, today's day stays: the page leaves it out only because its status says it already.
        assertEquals("2026-12-14" to null, days(TrackingStage.OutForDelivery, "2026-12-14", collectBy = "2026-12-20"))
        // Missed, in trouble, waiting, delivered or returned, it is expected no more, whatever day is still stored.
        for (stage in listOf(
            TrackingStage.FailedAttempt, TrackingStage.Exception, TrackingStage.ReadyForPickup, TrackingStage.Delivered, TrackingStage.Returned,
        )) assertEquals(stage.rawValue, null to null, days(stage, "2026-12-16"))
        // At its pickup point, the last day to collect it, that day included.
        assertEquals(null to "2026-12-20", days(TrackingStage.ReadyForPickup, "2026-12-16", collectBy = "2026-12-20"))
        assertEquals(null to "2026-12-14", days(TrackingStage.ReadyForPickup, null, collectBy = "2026-12-14"))
        assertEquals(null to null, days(TrackingStage.ReadyForPickup, null, collectBy = "2026-12-13"))
        assertEquals(null to null, days(TrackingStage.ReadyForPickup, null, collectBy = "2026-12-20", archivedAt = "2026-12-14T09:00:00Z"))
    }

    /** The time of Peek's own check is not one the carrier gave. */
    @Test
    fun aStatusSeenAtACheckIsOfItsDayAlone() {
        val parcel = parcels.first { it.currentEvent?.stage == TrackingStage.InTransit }
        val seen = parcel.currentEvent!!.copy(stage = TrackingStage.Delivered, occurredAt = "2026-12-13T11:10:40Z", day = null, observed = true)
        val summary = PeekAppFunctions.summary(parcel.copy(trackingEvents = listOf(seen)), localizer, now)
        assertEquals("2026-12-13", summary.deliveredAt)
        assertEquals("2026-12-13", summary.lastUpdateAt)
        assertEquals("2026-12-13", PeekAppFunctions.scans(parcel.copy(trackingEvents = listOf(seen)), localizer).single().time)

        val timed = PeekAppFunctions.summary(parcel.copy(trackingEvents = listOf(seen.copy(observed = null))), localizer, now)
        assertEquals("2026-12-13T11:10:40Z", timed.deliveredAt)
        assertEquals("2026-12-13T11:10:40Z", timed.lastUpdateAt)
    }

    /** As the journal lists them, and as the web's page tools and the assistant tools on the server give them. */
    @Test
    fun aScanIsListedOnceWithTheOtherWordsToldOfIt() {
        val parcel = parcels.first { it.currentEvent?.stage == TrackingStage.InTransit }
        val first = parcel.currentEvent!!.copy(
            id = UUID.randomUUID(), occurredAt = "2026-12-08T08:00:00Z", day = null, observed = null, description = "Accepted", location = null, relayOf = null,
        )
        val hub = first.copy(id = UUID.randomUUID(), occurredAt = "2026-12-08T10:00:00Z", description = "At the hub", location = "Basel")
        // Another carrier's copy in the same words, one in other words, and a notice of two days later.
        val same = hub.copy(id = UUID.randomUUID(), occurredAt = "2026-12-08T10:02:00Z", relayOf = hub.id)
        val partner = same.copy(id = UUID.randomUUID(), occurredAt = "2026-12-08T10:03:00Z", description = "Arrived at the partner")
        val kept = same.copy(id = UUID.randomUUID(), occurredAt = "2026-12-10T09:00:00Z", description = "Kept at the hub")
        val scans = PeekAppFunctions.scans(parcel.copy(trackingEvents = listOf(first, hub, same, partner, kept)), localizer)
        assertEquals(listOf("At the hub", "Accepted"), scans.map { it.description })
        assertEquals("2026-12-08T10:00:00Z", scans.first().time)
        assertEquals("Basel", scans.first().location)
        assertEquals(setOf("Arrived at the partner", "Kept at the hub (2026-12-10)"), scans.first().also.toSet())
        assertEquals(emptyList<String>(), scans.last().also)
    }

    @Test
    fun anUnknownCarrierIsNamedInTheReadersLanguage() {
        val parcel = parcels.first().copy(carrier = CarrierId.Unknown, carrierData = null)
        assertEquals("Transporteur inconnu", PeekAppFunctions.summary(parcel, Localizer(AppLanguage.Fr, variant = "android"), now).carrier)
    }

    @Test
    fun aRoundToAPickupPointSaysSoBesideItsStage() {
        val parcel = parcels.first { it.currentEvent?.stage == TrackingStage.OutForDelivery }
        assertFalse(PeekAppFunctions.summary(parcel, localizer).toPickupPoint)
        val summary = PeekAppFunctions.summary(parcel.copy(roundToPickupPoint = true), localizer)
        assertTrue(summary.toPickupPoint)
        assertEquals("out_for_delivery", summary.status)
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
        val parcel = parcels.first { it.sortedEvents.isNotEmpty() }
        val event = parcel.sortedEvents.first()
        val scan = PeekAppFunctions.scans(parcel, localizer).first()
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
        assertEquals("Marked as delivered by the user", PeekAppFunctions.scans(marked, localizer).first().description)

        val scan = parcel.currentEvent!!.copy(stage = TrackingStage.OutForDelivery, description = "")
        val unworded = parcel.copy(trackingEvents = listOf(scan), lastStatusText = "Parcel received")
        assertEquals("Out for delivery", PeekAppFunctions.summary(unworded, localizer).statusText)
        assertEquals("Out for delivery", PeekAppFunctions.scans(unworded, localizer).single().description)

        // Before a carrier's first scan, the parcel's own line says where it stands, and none is no line at all.
        val waiting = parcel.copy(trackingEvents = listOf(scan.copy(stage = TrackingStage.Pending)))
        assertEquals("Label created", PeekAppFunctions.summary(waiting.copy(lastStatusText = "Label created"), localizer).statusText)
        assertNull(PeekAppFunctions.summary(waiting.copy(lastStatusText = ""), localizer).statusText)
    }
}
