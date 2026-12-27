package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.PickupHours
import com.plhery.peekdeliverytracker.core.api.PickupOpening
import java.time.DateTimeException
import java.time.Instant
import java.time.ZoneId
import java.time.temporal.ChronoUnit

/**
 * When the pickup point a parcel waits at is open, on the point's own clock ([Parcel.pickupHours]), as the web's
 * `pickupHoursLine`: "Open today until 19:00", today's other hours when it closes in between or hasn't opened yet, or
 * when it opens next. A day whose hours a holiday may change (`usual`) gives them without saying "open", and none is
 * named as the next opening. Null for a day the carrier told nothing of, or that an old answer doesn't reach.
 */
fun Localizer.pickupHoursLine(hours: PickupHours?, now: Instant = AppClock.now()): String? {
    if (hours == null) return null
    val clock = try {
        now.atZone(ZoneId.of(hours.timeZone))
    } catch (_: DateTimeException) {
        return null
    }
    // "2026-12-28" and "09:05", which sort as they follow each other.
    val date = clock.toLocalDate()
    val minute = clock.toLocalTime().truncatedTo(ChronoUnit.MINUTES).toString()
    val today = hours.days.firstOrNull { it.date == date.toString() } ?: return null
    fun ranges(open: List<PickupOpening>) =
        LittleWords.nameList(open.map { "${deliveryWallClock(it.from)}–${deliveryWallClock(it.to.sameMidnight)}" }, language.locale)
    val left = today.open.filter { it.to > minute }
    val first = left.firstOrNull()
    if (first != null) {
        val allDay = first.from == "00:00" && first.to == "24:00"
        return when {
            today.usual == true -> if (allDay) null else text("detail.pickupHoursUsual", mapOf("hours" to ranges(today.open)))
            allDay -> text("detail.pickupOpenAlways")
            left.size == 1 && first.from <= minute -> text("detail.pickupOpenUntil", mapOf("time" to deliveryWallClock(first.to.sameMidnight)))
            else -> text("detail.pickupOpenToday", mapOf("hours" to ranges(left)))
        }
    }
    val tomorrow = date.plusDays(1)
    var next = tomorrow
    while (true) {
        val day = hours.days.firstOrNull { it.date == next.toString() }
        if (day == null || day.usual == true) return text("detail.pickupClosed")
        val opens = day.open.firstOrNull()?.let { deliveryWallClock(it.from) }
        if (opens != null) {
            if (next == tomorrow) return text("detail.pickupOpensTomorrow", mapOf("time" to opens))
            return text("detail.pickupOpensOn", mapOf("date" to shortDate(next.atStartOfDay(ZoneId.systemDefault()).toInstant(), now), "time" to opens))
        }
        next = next.plusDays(1)
    }
}

/** A day's end, 24:00, as clocks show it. */
private val String.sameMidnight: String get() = if (this == "24:00") "00:00" else this

/**
 * Counts `parcel-pickup-hours-shown` as a parcel's page or a shared parcel says when its pickup point is open ([pickupHoursLine]): at most
 * once a day for each parcel while the app runs, as the web counts it on a page load.
 */
object PickupHoursShown : ShownOnceADay("parcel-pickup-hours-shown")
