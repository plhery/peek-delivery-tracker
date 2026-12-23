package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.PublicParcelResponse
import com.plhery.peekdeliverytracker.core.api.TrackingStage
import java.time.Instant

// From ParcelLinkSheet.swift, the words of a shared parcel's card. The sheet is the app's.

/**
 * Where a shared parcel waits and until when, when it is expected, or the day it arrived or its return started. It is a
 * line of its own, so it starts with a capital.
 */
fun Localizer.sharedParcelDetail(parcel: Parcel, now: Instant = AppClock.now()): String? {
    val day = parcelCompletionDate(parcel, now) ?: parcelReturningSince(parcel, now) ?: parcelExpectedDay(parcel, now)
        ?: parcelCollectBy(parcel, now)
    val line = listOfNotNull(parcel.pickupPlace, day).joinToString(" · ")
    val first = line.characterPrefix(1)
    return (first.uppercase(language.locale) + line.substring(first.length)).nonEmpty
}

/**
 * What a shared parcel's card says of its return to the sender, as the web's page does: Peek keeps following one [carrier]
 * still scans on its way back, and the sender is who to ask. Nothing of one its shop alone says is being returned
 * ([returnShop]): its reader sent it back.
 */
fun Localizer.sharedReturnLines(parcel: Parcel, carrier: String): List<String> {
    if (parcel.returnShop != null || parcel.displayedCarrier == CarrierId.Unknown) return emptyList()
    if (!parcel.returnInProgress && parcel.currentStage != TrackingStage.Returned) return emptyList()
    val held = parcel.heldReturn
    return listOfNotNull(
        "parcel.returnUnderWay".takeIf { held },
        if (held || parcel.returnInProgress) "link.returning" else "link.returned",
    ).map { text(it, mapOf("carrier" to carrier)) }
}

/**
 * "Arrives today, 13:00–17:00" while a gift is on its way; "Delivered today at 14:12" once it is there. Without a
 * clock time the card's own line gives the day ("Today").
 */
fun Localizer.giftDetail(parcel: Parcel, opened: Boolean, now: Instant = AppClock.now()): String? {
    if (opened) {
        val event = parcel.currentEvent ?: return null
        if (event.stage != TrackingStage.Delivered) return null
        if (event.calendarDay != null) return sharedParcelDetail(parcel, now)
        val date = DateParser.date(event.occurredAt) ?: return null
        return text("share.gift.delivered", mapOf("date" to deliveryDate(date, now), "time" to clockTime(date)))
    }
    parcelDeliveryEstimate(parcel, now)?.let { return text("share.gift.arrives", mapOf("date" to it)) }
    // A gift's card names no stage, so it says what out for delivery means.
    return if (parcelArrivesToday(parcel, now)) text("share.gift.arrives", mapOf("date" to text("time.today"))) else null
}

/**
 * A gift on its way whose sender shows its note before delivery (`early`): the note and who it is from, as the service
 * sends them. What is inside waits for the delivery. Nil for any other link.
 */
val PublicParcelResponse.earlyGiftWords: ParcelLinkWords?
    get() {
        if (gift != ParcelLinkGift.Wrapped) return null
        val words = link.giftWords?.takeIf { it.early == true } ?: return null
        return ParcelLinkWords(note = words.note, from = words.from)
    }
