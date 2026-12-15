package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.ParcelLogicTestFixtures.event
import com.plhery.peekdeliverytracker.core.ParcelLogicTestFixtures.makeParcel
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.TrackingStage
import java.util.UUID
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/** A parcel its owner marked as delivered: the step the mark shows, what reads the carrier's scans alone, and the menu. */
class MarkedDeliveredTests {
    private val id = UUID.fromString("00000000-0000-4000-8000-000000000042")
    private val transit = makeParcel(id = id, events = listOf(event(id, TrackingStage.InTransit, "2026-12-01T08:00:00Z")))
    private val marked = transit.copy(markedDeliveredAt = "2026-12-05T18:30:00Z")

    @Test
    fun aMarkedParcelShowsOneDeliveredStepItsScansNeverHold() {
        assertEquals(TrackingStage.Delivered, marked.currentStage)
        assertTrue(marked.isMarkedDelivered)
        val step = marked.sortedEvents.single { it.isMarked }
        assertEquals(TrackingStage.Delivered, step.stage)
        assertEquals("2026-12-05T18:30:00Z", step.occurredAt)
        assertEquals(id, step.packageId)
        assertEquals("", step.description)
        assertNull(step.location)
        // The latest step, above the carrier's.
        assertEquals(step, marked.sortedEvents.first())
        // Never kept among the scans: what reads them sees the carrier's alone.
        assertEquals(transit.trackingEvents, marked.trackingEvents)
        assertEquals(TrackingStage.InTransit, marked.carrierEvent?.stage)
        assertFalse(marked.trackingEvents.any { it.isMarked })
        // Made again the same from the row each time it is read.
        assertEquals(step, marked.copy().markedStep)
        assertEquals(Parcel.markedStepId(id), step.id)
        // The timeline words it as the owner's.
        assertEquals("Marked as delivered by you", Localizer(AppLanguage.En).journalWording(step))
    }

    @Test
    fun noMarkNoStep() {
        assertNull(transit.markedStep)
        assertFalse(transit.isMarkedDelivered)
        assertEquals(transit.trackingEvents, transit.steps)
        assertEquals(TrackingStage.InTransit, transit.currentStage)
        assertFalse(transit.sortedEvents.any { it.isMarked })
        // A mark that reads as no date shows nothing either.
        assertNull(transit.copy(markedDeliveredAt = "soon").markedStep)
    }

    @Test
    fun aMarkWithoutScansStillReadsDelivered() {
        val bare = makeParcel(id = id).copy(markedDeliveredAt = "2026-12-05T18:30:00Z")
        assertEquals(TrackingStage.Delivered, bare.currentStage)
        assertTrue(bare.hasCarrierUpdate)
        assertNull(bare.carrierEvent)
    }

    @Test
    fun theCarriersDeliveredOrReturnedScanWinsOverTheMark() {
        for (stage in listOf(TrackingStage.Delivered, TrackingStage.Returned)) {
            val parcel = marked.copy(trackingEvents = marked.trackingEvents + event(id, stage, "2026-12-04T08:00:00Z"))
            assertNull(parcel.markedStep)
            assertEquals(stage, parcel.currentStage)
            assertEquals(1, parcel.sortedEvents.count { it.stage == stage })
        }
    }

    @Test
    fun scansThatSayDeliveredReturnedOrAnythingNewerTakeTheMarkBack() {
        val at = "2026-12-05T18:30:00Z"
        assertFalse("Older scans keep it", transit.clearsMark(at))
        assertTrue(transit.copy(trackingEvents = transit.trackingEvents + event(id, TrackingStage.Delivered, "2026-12-03T08:00:00Z")).clearsMark(at))
        assertTrue(transit.copy(trackingEvents = transit.trackingEvents + event(id, TrackingStage.Returned, "2026-12-03T08:00:00Z")).clearsMark(at))
        assertTrue("A newer scan", transit.copy(trackingEvents = transit.trackingEvents + event(id, TrackingStage.OutForDelivery, "2026-12-06T08:00:00Z")).clearsMark(at))
        assertTrue("A newer label-only row", transit.copy(trackingEvents = transit.trackingEvents + event(id, TrackingStage.Pending, "2026-12-06T08:00:00Z")).clearsMark(at))
        assertTrue("A mark with no date", transit.clearsMark("soon"))
    }

    @Test
    fun onlyItsOwnersPageOffersTheMarkAndTakesItBack() {
        assertEquals(ParcelMenuItem.MarkDelivered, transit.deliveredMarkItem(own = true))
        assertTrue(transit.marksDelivered(own = true))
        assertEquals(ParcelMenuItem.UnmarkDelivered, marked.deliveredMarkItem(own = true))
        assertFalse(marked.marksDelivered(own = true))
        // Not someone else's, not an archived one, not an order without a number, not one the carrier says arrived.
        assertNull(transit.deliveredMarkItem(own = false))
        assertNull(marked.deliveredMarkItem(own = false))
        assertNull(transit.copy(archivedAt = "2026-12-06T08:00:00Z").deliveredMarkItem(own = true))
        assertNull(transit.copy(trackingNumber = "").deliveredMarkItem(own = true))
        assertNull(transit.copy(trackingEvents = listOf(event(id, TrackingStage.Delivered, "2026-12-03T08:00:00Z"))).deliveredMarkItem(own = true))

        // On the page, beside Archive; never on the card, nor through someone else's link or a forgotten copy.
        assertEquals(
            listOf(ParcelMenuItem.MarkDelivered, ParcelMenuItem.Archive),
            ParcelMenuItem.menu(transit, onCard = false, own = true)[1],
        )
        assertEquals(
            listOf(ParcelMenuItem.UnmarkDelivered, ParcelMenuItem.Archive),
            ParcelMenuItem.menu(marked, onCard = false, own = true)[1],
        )
        assertEquals(listOf(ParcelMenuItem.Archive), ParcelMenuItem.menu(transit, onCard = false)[1])
        assertEquals(listOf(ParcelMenuItem.Archive), ParcelMenuItem.menu(transit, onCard = true, own = true)[2])
        assertFalse(ParcelMenuItem.menu(transit, onCard = false, reader = true, own = true).flatten().contains(ParcelMenuItem.MarkDelivered))
        assertFalse(ParcelMenuItem.menu(transit, onCard = false, reader = true, frozen = true, own = true).flatten().contains(ParcelMenuItem.MarkDelivered))
        val english = Localizer(AppLanguage.En)
        assertEquals("Mark as delivered", english.text(ParcelMenuItem.MarkDelivered.titleKey))
        assertEquals("Mark as not delivered", english.text(ParcelMenuItem.UnmarkDelivered.titleKey))
    }
}
