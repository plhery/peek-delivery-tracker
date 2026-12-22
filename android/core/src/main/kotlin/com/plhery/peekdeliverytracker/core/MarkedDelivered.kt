package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.TrackingEvent
import com.plhery.peekdeliverytracker.core.api.TrackingStage
import java.util.UUID

// A parcel its owner marked as delivered (`marked_delivered_at`) when its carrier never said so. The mark is the
// reader's word, never a scan: the parcel shows one delivered step for it, made again from the row each time it is
// read, never kept among the scans, sent anywhere or counted as news. Whatever is about the carrier's scans (the map,
// the journey, how long since the last scan, the quiet note's age, the carrier's quote, the feedback's `scanned`)
// reads them without it ([carrierEvent], [Parcel.trackingEvents]).

/** The id of the step a parcel marked delivered shows (`marked-delivered:<packageId>`): the same for every read. */
fun Parcel.Companion.markedStepId(packageId: UUID): UUID =
    UUID(packageId.mostSignificantBits xor MARK_HIGH, packageId.leastSignificantBits xor MARK_LOW)

// "marked-d" and "elivered" in ASCII: no scan's id the service makes is its parcel's id turned so.
private const val MARK_HIGH = 0x6d61726b65642d64L
private const val MARK_LOW = 0x656c697665726564L

/** The step is the owner's delivered mark, not a carrier's scan. */
val TrackingEvent.isMarked: Boolean get() = id == Parcel.markedStepId(packageId)

/**
 * The delivered step the owner's mark shows: delivered at the mark's moment, with no words, place or location. None
 * without a mark that reads as a date, or once the carrier's own scans say the parcel was delivered or returned: the
 * carrier's scan always wins.
 */
val Parcel.markedStep: TrackingEvent?
    get() {
        val at = markedDeliveredAt?.takeIf { DateParser.date(it) != null } ?: return null
        if (carrierEvent?.stage?.isFinal == true) return null
        return TrackingEvent(id = Parcel.markedStepId(id), packageId = id, stage = TrackingStage.Delivered, description = "", occurredAt = at)
    }

/** The parcel shows as delivered by its owner's word ([markedStep]). */
val Parcel.isMarkedDelivered: Boolean get() = markedStep != null

/** The parcel's steps: the carrier's scans and, while it holds, the owner's delivered mark ([markedStep]). */
val Parcel.steps: List<TrackingEvent>
    get() = markedStep?.let { trackingEvents + it } ?: trackingEvents

/**
 * Whether the parcel's rows take back a delivered mark made at `markedAt`: the newest says it was delivered or
 * returned, or any row is newer than the mark. One the marked copy (`known`) holds already doesn't count: its carrier
 * dated it ahead before the parcel was marked. A guest's phone drops its own mark so, as the service drops an account's.
 */
fun Parcel.clearsMark(markedAt: String, known: List<TrackingEvent> = emptyList()): Boolean {
    if (carrierEvent?.stage?.isFinal == true) return true
    val mark = DateParser.date(markedAt) ?: return true
    return trackingEvents.any { event ->
        DateParser.date(event.occurredAt)?.let { it > mark } == true &&
            known.none { it.stage == event.stage && it.occurredAt == event.occurredAt }
    }
}

/**
 * What the owner may do with the delivered mark of their own parcel (`own`: an account's, or one this phone follows
 * through its own link; not a friend's, nor one read through someone else's link, nor an order without a number), from
 * its page: take back a mark, or mark one whose scans say neither delivered nor returned. Nothing on an archived parcel.
 */
fun Parcel.deliveredMarkItem(own: Boolean): ParcelMenuItem? = when {
    !own || isArchived || trackingNumber.isEmpty() -> null
    isMarkedDelivered -> ParcelMenuItem.UnmarkDelivered
    carrierEvent?.stage?.isFinal == true -> null
    else -> ParcelMenuItem.MarkDelivered
}

/** The owner's own parcel may be marked delivered now ([deliveredMarkItem]): the quiet note and the feedback offer it. */
fun Parcel.marksDelivered(own: Boolean): Boolean = deliveredMarkItem(own) == ParcelMenuItem.MarkDelivered
