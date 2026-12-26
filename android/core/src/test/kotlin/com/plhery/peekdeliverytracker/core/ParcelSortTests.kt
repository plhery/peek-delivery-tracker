package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.ParcelLogicTestFixtures.makeParcel
import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.DeliveryRequest
import com.plhery.peekdeliverytracker.core.api.DeliveryRequestKind
import com.plhery.peekdeliverytracker.core.api.DeliveryRequestWho
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.TrackingEvent
import com.plhery.peekdeliverytracker.core.api.TrackingStage
import java.time.Instant
import java.util.TimeZone
import java.util.UUID
import org.junit.Assert.assertEquals
import org.junit.Test

/**
 * The list's orders against the web's (src/lib/parcelView.ts `parcelComparator`, src/lib/parcelView.test.ts), with the
 * web test's parcels: Delivery date, the list's own order, takes the soonest expected day first and parcels without one
 * last, then the one that moved last, then the name. Priority, which ordered the same way, is gone.
 */
class ParcelSortTests {
    @Test
    fun theOrdersAreTheWebsWithoutPriority() {
        assertEquals(listOf("updated", "newest", "eta", "carrier"), ParcelSort.entries.map { it.rawValue })
    }

    /** The web's "combines search, status, carrier, and stable sort choices". */
    @Test
    fun searchStatusCarrierAndOrderCombineAsOnTheWeb() {
        val swiss = parcel("long-name", TrackingStage.InTransit, CarrierId.SwissPost).copy(expectedDelivery = "2026-08-08")
        val ups = parcel("ups", TrackingStage.InTransit, CarrierId.Ups).copy(expectedDelivery = "2026-08-06")
        val delivered = parcel("past", TrackingStage.Delivered, CarrierId.SwissPost)
        val all = listOf(swiss, ups, delivered)

        assertEquals(listOf("ups", "long-name"), names(ParcelOrganizer.visible(all, "", ParcelStatusFilter.Active, null, ParcelSort.Eta, NOW)))
        assertEquals(
            listOf("long-name", "past"),
            names(ParcelOrganizer.visible(all, "coffee", ParcelStatusFilter.All, CarrierId.SwissPost, ParcelSort.Newest, NOW)),
        )
    }

    @Test
    fun ofTwoDueTheSameDayTheOneThatMovedLastComesFirst() {
        // "alpha" comes first by name, "zulu" moved last; "date" moved last of all but has no expected day.
        val alpha = parcel("alpha", TrackingStage.InTransit, moved = "2026-08-02T09:00:00Z").copy(expectedDelivery = "2026-08-08")
        val zulu = parcel("zulu", TrackingStage.InTransit, moved = "2026-08-04T09:00:00Z").copy(expectedDelivery = "2026-08-08 13:00–15:00")
        val soon = parcel("soon", TrackingStage.InTransit, moved = "2026-08-01T09:00:00Z").copy(expectedDelivery = "2026-08-06")
        val undated = parcel("date", TrackingStage.InTransit, moved = "2026-08-05T09:00:00Z")

        assertEquals(
            listOf("soon", "zulu", "alpha", "date"),
            names(ParcelOrganizer.visible(listOf(undated, alpha, zulu, soon), "", ParcelStatusFilter.All, null, ParcelSort.Eta, NOW)),
        )
    }

    @Test
    fun aDayThatHasPassedSortsAsNoneThoughItsCarrierStillNamesIt() {
        val passed = parcel("passed", TrackingStage.InTransit, moved = "2026-08-01T09:00:00Z").copy(expectedDelivery = "2026-08-03")
        val undated = parcel("undated", TrackingStage.InTransit, moved = "2026-08-02T09:00:00Z")
        val due = parcel("due", TrackingStage.InTransit, moved = "2026-08-01T09:00:00Z").copy(expectedDelivery = "2026-08-07")

        assertEquals(
            listOf("due", "undated", "passed"),
            names(ParcelOrganizer.visible(listOf(passed, undated, due), "", ParcelStatusFilter.All, null, ParcelSort.Eta, NOW)),
        )
    }

    @Test
    fun arrivingTodayAsAFilterKeepsWhatIsOnTodaysRound() {
        val out = parcel("out", TrackingStage.OutForDelivery, moved = "2026-08-05T06:00:00Z")
            .copy(expectedDelivery = "2026-08-07", deliveryRoundEndsAt = "2026-08-05T22:00:00Z")
        val due = parcel("due", TrackingStage.InTransit, moved = "2026-08-04T09:00:00Z").copy(expectedDelivery = "2026-08-05")
        fun today(vararg parcels: Parcel) =
            names(ParcelOrganizer.visible(parcels.toList(), "", ParcelStatusFilter.Today, null, ParcelSort.Eta, NOW))

        assertEquals("The filter keeps what the list has under Arriving today", setOf("out", "due"), today(out, due).toSet())
        assertEquals("The round is over: it did not come", emptyList<String>(), today(out.copy(deliveryRoundEndsAt = "2026-08-04T22:00:00Z")))
    }

    /** The card of each of these shows no expected day, so neither the filter nor the section has it come today. */
    @Test
    fun arrivingTodayLeavesOutAParcelWhoseCardShowsNoExpectedDay() {
        fun due(name: String, stage: TrackingStage) = parcel(name, stage, moved = "2026-08-05T06:00:00Z").copy(expectedDelivery = "2026-08-05")
        val moving = due("moving", TrackingStage.InTransit)
        val hidden = listOf(
            due("missed", TrackingStage.FailedAttempt), due("waiting", TrackingStage.ReadyForPickup), due("problem", TrackingStage.Exception),
            due("returning", TrackingStage.InTransit).let { it.copy(returnScan = it.trackingEvents.single().id) },
            due("address", TrackingStage.InTransit)
                .let { it.copy(deliveryRequest = DeliveryRequest(DeliveryRequestKind.Address, it.trackingEvents.single().id, DeliveryRequestWho.Recipient)) },
        )
        for (parcel in hidden) assertEquals(parcel.label, null, parcel.liveEstimate(NOW))

        assertEquals(listOf("moving"), names(ParcelOrganizer.visible(hidden + moving, "", ParcelStatusFilter.Today, null, ParcelSort.Eta, NOW)))
        assertEquals(
            mapOf(ParcelSectionKind.Attention to hidden.map { it.label }.toSet(), ParcelSectionKind.Today to setOf(moving.label)),
            ParcelOrganizer.sections(hidden + moving, NOW).associate { section -> section.kind to section.parcels.map { it.label }.toSet() },
        )
    }

    /** An estimate given as a moment comes on the day it is for the reader, as its card says, whichever day it is written with. */
    @Test
    fun arrivingTodayGoesByTheReadersDay() {
        val saved = TimeZone.getDefault()
        TimeZone.setDefault(TimeZone.getTimeZone("Europe/Zurich"))
        try {
            // 04:00 on the 6th in Zurich, and 23:00 on the 4th.
            val evening = parcel("evening", TrackingStage.InTransit, moved = "2026-08-04T09:00:00Z").copy(expectedDelivery = "2026-08-05T21:00:00-05:00")
            val morning = parcel("morning", TrackingStage.InTransit, moved = "2026-08-04T09:00:00Z").copy(expectedDelivery = "2026-08-05T06:00:00+09:00")
            fun onDay(day: Int): List<String> {
                val now = Instant.parse("2026-08-0${day}T10:00:00Z")
                return names(ParcelOrganizer.visible(listOf(evening, morning), "", ParcelStatusFilter.Today, null, ParcelSort.Eta, now))
            }
            assertEquals(listOf(listOf("morning"), emptyList(), listOf("evening")), listOf(4, 5, 6).map(::onDay))
        } finally {
            TimeZone.setDefault(saved)
        }
    }

    /** So do the order and Next up: ten in the evening here is tomorrow on a clock far to the east. */
    @Test
    fun theDayAParcelSortsByIsTheReaders() {
        val saved = TimeZone.getDefault()
        TimeZone.setDefault(TimeZone.getTimeZone("Europe/Zurich"))
        try {
            val now = Instant.parse("2026-08-05T10:00:00Z")
            // 22:00 on the 5th in Zurich, and 02:00 on the 6th.
            val tonight = parcel("tonight", TrackingStage.InTransit, moved = "2026-08-04T07:00:00Z").copy(expectedDelivery = "2026-08-06T10:00:00+14:00")
            val early = parcel("early", TrackingStage.InTransit, moved = "2026-08-04T09:00:00Z").copy(expectedDelivery = "2026-08-05T12:00:00-12:00")
            assertEquals(listOf("tonight", "early"), names(ParcelOrganizer.sorted(listOf(early, tonight), ParcelSort.Eta, now)))
            assertEquals(tonight.id, ParcelOrganizer.nextDelivery(listOf(early, tonight), now)?.id)
            // Days without an hour are the same day everywhere.
            val tomorrow = early.copy(expectedDelivery = "2026-08-06")
            val today = tonight.copy(expectedDelivery = "2026-08-05")
            assertEquals(listOf("tonight", "early"), names(ParcelOrganizer.sorted(listOf(tomorrow, today), ParcelSort.Eta, now)))
            assertEquals(today.id, ParcelOrganizer.nextDelivery(listOf(tomorrow, today), now)?.id)
        } finally {
            TimeZone.setDefault(saved)
        }
    }

    @Test
    fun aParcelWithoutAScanMovedWhenItWasAdded() {
        // The web's `currentEvent(...)?.occurredAt ?? createdAt`.
        val scanned = parcel("scanned", TrackingStage.InTransit, moved = "2026-08-03T09:00:00Z").copy(expectedDelivery = "2026-08-08")
        val unscanned = parcel("unscanned", TrackingStage.InTransit)
            .copy(createdAt = "2026-08-04T09:00:00Z", trackingEvents = emptyList(), expectedDelivery = "2026-08-08")

        assertEquals(listOf("unscanned", "scanned"), names(ParcelOrganizer.sorted(listOf(scanned, unscanned), ParcelSort.Eta)))
    }

    @Test
    fun theSameDayAndTheSameMoveFallBackToTheName() {
        val bravo = parcel("bravo", TrackingStage.InTransit, moved = "2026-08-03T09:00:00Z").copy(expectedDelivery = "2026-08-08")
        val alpha = parcel("alpha", TrackingStage.InTransit, moved = "2026-08-03T09:00:00Z").copy(expectedDelivery = "2026-08-08")

        assertEquals(listOf("alpha", "bravo"), names(ParcelOrganizer.sorted(listOf(bravo, alpha), ParcelSort.Eta)))
    }

    /** The web test's `parcel(id, stage, carrier)`: named "<id> coffee", added and scanned on days from the id's length. */
    private fun parcel(name: String, stage: TrackingStage, carrier: CarrierId = CarrierId.SwissPost, moved: String? = null): Parcel {
        val id = UUID.randomUUID()
        val scan = TrackingEvent(
            id = UUID.randomUUID(), packageId = id, stage = stage, description = "${stage.rawValue} at the parcel center",
            location = "Härkingen", occurredAt = moved ?: "2026-08-0${minOf(name.length + 1, 9)}T08:00:00Z",
        )
        return makeParcel(id, trackingNumber = "9934.${name}56-12345678", events = listOf(scan))
            .copy(label = "$name coffee", carrier = carrier, createdAt = "2026-08-0${minOf(name.length, 9)}T08:00:00Z")
    }

    private fun names(parcels: List<Parcel>): List<String> = parcels.map { it.label.removeSuffix(" coffee") }

    private companion object {
        /** The web test's NOW, 5 August 2026 at noon. */
        val NOW: Instant = Instant.parse("2026-08-05T12:00:00Z")
    }
}
