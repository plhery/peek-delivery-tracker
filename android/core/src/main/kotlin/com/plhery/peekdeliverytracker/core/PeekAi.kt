package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.PeekAi
import com.plhery.peekdeliverytracker.core.api.PeekAiSays
import com.plhery.peekdeliverytracker.core.api.PeekAiStepKind
import com.plhery.peekdeliverytracker.core.api.PeekAiWhy
import com.plhery.peekdeliverytracker.core.api.TrackingStage
import java.time.Duration
import java.time.Instant
import java.time.LocalDate
import java.time.LocalTime
import java.time.ZoneId
import java.time.ZoneOffset
import java.time.temporal.ChronoUnit
import java.util.Locale
import kotlin.math.floor

// Peek AI: Peek's own estimate of when a parcel will come, which the server gives only on a strong hint (`peek_ai` in
// contracts/openapi.json). It is always named as Peek's, never the carrier's. The web's is src/lib/peekAi.ts.

/** Whether cards, pages and widgets show Peek AI ("Peek AI" in Settings), as an [AccountChoice]. */
class ShowPeekAiChoice(defaults: UserDefaults) :
    AccountChoice(defaults, key = "sdt.showPeekAi.v1", unsavedKey = "sdt.showPeekAiUnsaved.v1")

/** The day a time with its offset names, on its own clock: "2026-11-24T08:12:00+01:00" is the 24th. */
private fun dayOf(iso: String?): String? = iso?.take(10)

/** A day the server wrote ("2026-11-24"). */
private fun dateOf(day: String): LocalDate? = runCatching { LocalDate.parse(day.take(10)) }.getOrNull()

/** A day on this phone's calendar, as the server writes days. */
private fun isoDay(at: Instant, zone: ZoneId = ZoneId.systemDefault()): String = at.atZone(zone).toLocalDate().toString()

/** The offset a time states at its end ("…T08:12:00+01:00"). */
private val statedOffset = Regex("""T[\d:.]+([+-])(\d{2}):?(\d{2})$""")

/**
 * The hour [now] is, its minutes as a fraction, on the clock a time states by its offset ("…T08:12:00+01:00"), the
 * clock Peek AI gives its hours on; on this phone's clock for a time that states none ("Z", "-00:00").
 */
private fun peekAiHour(now: Instant, stated: String?): Double {
    val offset = stated?.let(statedOffset::find)?.destructured?.let { (sign, hours, minutes) ->
        val seconds = hours.toInt() * 3_600 + minutes.toInt() * 60
        if (sign == "-" && seconds == 0) null else runCatching { ZoneOffset.ofTotalSeconds(if (sign == "-") -seconds else seconds) }.getOrNull()
    }
    val at = now.atZone(offset ?: ZoneId.systemDefault())
    return at.hour + at.minute / 60.0
}

/** When the estimate stops holding, as the server gives it (`ends_at`, a moment with the parcel's offset); none where it doesn't. */
private val PeekAi.endsAtMoment: Instant? get() = endsAt?.let(DateParser::date)

/**
 * Peek AI's estimate while it still holds: none from the moment the server gives (`ends_at`), whatever this phone's
 * zone, else once its day or the hour it named has passed on this phone's clock. A page left open, or kept for a while
 * without a connection, would otherwise go on saying it.
 */
fun currentPeekAi(ai: PeekAi?, now: Instant = AppClock.now()): PeekAi? {
    ai ?: return null
    ai.endsAtMoment?.let { end -> return if (now < end) ai else null }
    val today = isoDay(now)
    return when (ai.says) {
        PeekAiSays.NotToday -> ai.takeIf { (ai.carrierDay ?: dayOf(ai.outSince)) == today }
        PeekAiSays.ByTime -> {
            val time = ai.time ?: return null
            if (dayOf(ai.outSince) != today) return null
            val at = now.atZone(ZoneId.systemDefault())
            ai.takeIf { String.format(Locale.ROOT, "%02d:%02d", at.hour, at.minute) < time }
        }
        // Earlier than the carrier's date holds until that date comes; a doubt on it, until it has passed; the other
        // days, until their own has.
        PeekAiSays.Sooner -> ai.takeIf { ai.carrierDay.let { it == null || it > today } }
        PeekAiSays.Later -> ai.takeIf { ai.carrierDay.let { it != null && it >= today } }
        else -> ai.takeIf { ai.day.let { it == null || it >= today } }
    }
}

/**
 * When [currentPeekAi] stops holding, for a widget drawn while the app is closed and a screen left open: the moment the
 * server gives, else the hour it named, the start of the carrier's day for "maybe sooner", the end of the carrier's day
 * for "maybe after that day", or the end of its own day. None while it holds all along.
 */
fun peekAiUntil(ai: PeekAi, zone: ZoneId = ZoneId.systemDefault()): Instant? {
    ai.endsAtMoment?.let { return it }
    fun start(day: String?) = day?.let(::dateOf)?.atStartOfDay(zone)?.toInstant()
    fun after(day: String?) = day?.let(::dateOf)?.plusDays(1)?.atStartOfDay(zone)?.toInstant()
    return when (ai.says) {
        PeekAiSays.NotToday -> after(ai.carrierDay ?: dayOf(ai.outSince))
        PeekAiSays.ByTime -> {
            val day = dayOf(ai.outSince)?.let(::dateOf) ?: return null
            val time = ai.time?.let { runCatching { LocalTime.parse(it) }.getOrNull() } ?: return null
            day.atTime(time).atZone(zone).toInstant()
        }
        PeekAiSays.Sooner -> start(ai.carrierDay)
        PeekAiSays.Later -> after(ai.carrierDay)
        else -> after(ai.day)
    }
}

/**
 * When a card's words stop holding, for a widget drawn while the app is closed: [peekAiUntil], or the next midnight
 * while they name the likeliest day ([peekAiCardLikely]), whose "tomorrow" or passing changes them then.
 */
fun Localizer.peekAiWordsUntil(ai: PeekAi, now: Instant = AppClock.now(), zone: ZoneId = ZoneId.systemDefault()): Instant? {
    val until = peekAiUntil(ai, zone)
    if (peekAiCardLikely(ai, now) == null) return until
    val midnight = now.atZone(zone).toLocalDate().plusDays(1).atStartOfDay(zone).toInstant()
    return if (until == null || midnight < until) midnight else until
}

/** Stages after which a parcel is no longer on its way to the door, as the server has them. */
private val notDue = setOf(TrackingStage.Delivered, TrackingStage.Returned, TrackingStage.ReadyForPickup, TrackingStage.FailedAttempt)

/**
 * Peek AI's estimate for a parcel while it holds, and while the parcel is still on its way: a copy kept from before a
 * scan that delivered it, an archived parcel or one on its way back says none.
 */
fun parcelPeekAi(parcel: Parcel, now: Instant = AppClock.now()): PeekAi? {
    if (parcel.isArchived || parcel.returnScan != null || parcel.currentStage in notDue) return null
    return currentPeekAi(parcel.peekAi, now)
}

/**
 * Whether Peek AI doubts the carrier's date ("maybe after that day"). The date stays where it is, with Peek AI's "?" after it,
 * where its other estimates are words after its name; the parcel's page says how often such a date was missed.
 */
val PeekAi?.doubts: Boolean get() = this?.says == PeekAiSays.Later

/**
 * When what Peek AI says of the parcel on a card can next change, for a list left open: the moment its estimate ends
 * ([peekAiUntil]), and each midnight before it, when "today" moves on, a week of them at most. None while it says
 * nothing.
 */
fun peekAiChanges(parcel: Parcel, now: Instant = AppClock.now()): List<Instant> {
    val ai = parcelPeekAi(parcel, now) ?: return emptyList()
    val zone = ZoneId.systemDefault()
    val end = peekAiUntil(ai, zone)?.takeIf { it > now }
    val midnights = generateSequence(now.atZone(zone).toLocalDate().plusDays(1)) { it.plusDays(1) }
        .map { it.atStartOfDay(zone).toInstant() }
        .takeWhile { end == null || it < end }
        .take(7)
        .toList()
    return midnights + listOfNotNull(end)
}

/** A wall clock Peek AI names ("15:30"), or the hour on a time it gives with its offset, as the reader writes times. */
private fun Localizer.peekAiClock(value: String): String =
    deliveryWallClock(if (value.length > 5) value.substring(11, 16) else value)

private fun Localizer.calendar(day: String, now: Instant = AppClock.now()): String =
    dateOf(day)?.let { shortDate(it.atStartOfDay(ZoneId.systemDefault()).toInstant(), now) } ?: day

/**
 * The day Peek AI finds likeliest, in the words that follow a claim: "most likely tomorrow", "most likely Thu 17 Dec",
 * or "most likely that day" when it is the very day the claim names. None for an hour or "not today", and none once
 * the day has passed on this phone's calendar.
 */
fun Localizer.peekAiLikely(ai: PeekAi, now: Instant = AppClock.now()): String? {
    val likely = ai.likelyDay ?: return null
    if (ai.says == PeekAiSays.NotToday || ai.says == PeekAiSays.ByTime) return null
    val today = now.atZone(ZoneId.systemDefault()).toLocalDate()
    if (likely < today.toString()) return null
    return when {
        ai.says == PeekAiSays.ByDay && likely == ai.day -> text("peekAi.likely.thatDay")
        likely == today.toString() -> text("peekAi.likely.today")
        likely == today.plusDays(1).toString() -> text("peekAi.likely.tomorrow")
        else -> text("peekAi.likely.day", mapOf("date" to calendar(likely, now)))
    }
}

/** The claims that name no day of their own: a card has the room to add the likeliest one to them. */
private val wide = setOf(PeekAiSays.ThisWeek, PeekAiSays.ByEndOfNextWeek, PeekAiSays.Sooner)

/** The likeliest day as a card adds it: after a week or "maybe sooner", never after a day or an hour. */
fun Localizer.peekAiCardLikely(ai: PeekAi, now: Instant = AppClock.now()): String? =
    if (ai.says in wide) peekAiLikely(ai, now) else null

/**
 * The few words after the name on a card: "unlikely" beside the carrier's date when it says today (`estimate`, the
 * carrier's estimate the card shows, as the server wrote it), "not today" where Peek AI stands alone, else what it
 * expects ("by 16:00", "by Thu 26 Nov"), with the likeliest day after a week ("by end of next week, most likely Thu 3 Dec").
 */
fun Localizer.peekAiCardWords(ai: PeekAi, estimate: String?, now: Instant = AppClock.now()): String {
    val words = cardWords(ai, estimate, now)
    val likely = peekAiCardLikely(ai, now) ?: return words
    return text("peekAi.likely.with", mapOf("words" to words, "likely" to likely))
}

private fun Localizer.cardWords(ai: PeekAi, estimate: String?, now: Instant): String = when (ai.says) {
    PeekAiSays.NotToday -> {
        val zone = ZoneId.systemDefault()
        val day = estimate?.let(DateParser::deliveryDate)?.atZone(zone)?.toLocalDate()
        text(if (day != null && day == now.atZone(zone).toLocalDate()) "peekAi.card.unlikely" else "peekAi.card.notToday")
    }
    PeekAiSays.ByTime -> text("peekAi.card.byTime", mapOf("time" to peekAiClock(ai.time ?: "")))
    PeekAiSays.ByDay -> ai.day?.let { text("peekAi.card.byDay", mapOf("date" to calendar(it, now))) } ?: text("peekAi.card.todayOrTomorrow")
    PeekAiSays.TodayOrTomorrow -> text("peekAi.card.todayOrTomorrow")
    PeekAiSays.ThisWeek -> text("peekAi.card.thisWeek")
    PeekAiSays.ByEndOfNextWeek -> text("peekAi.card.byEndOfNextWeek")
    PeekAiSays.Sooner -> text("peekAi.card.sooner")
    PeekAiSays.Later -> text("peekAi.card.later")
}

/**
 * Peek AI's words on a parcel's card while `show` is on and its call holds: none once the parcel has arrived, nor while
 * Peek AI says nothing, nor for its doubt on the carrier's date, which is a "?" after that date ([parcelPeekAiDoubt]).
 */
fun Localizer.parcelPeekAiWords(parcel: Parcel, show: Boolean, now: Instant = AppClock.now()): String? {
    if (!show || parcelCompletionDate(parcel, now) != null) return null
    val ai = parcelPeekAi(parcel, now)?.takeUnless { it.doubts } ?: return null
    // The carrier's estimate as the card shows it, beside which Peek AI says "unlikely".
    val estimate = if (parcelDeliveryEstimate(parcel, now) != null) shownEstimate(parcel, now) else null
    return peekAiCardWords(ai, estimate, now)
}

/**
 * Whether a parcel's card adds Peek AI's likeliest day to its words while `show` is on ([parcelPeekAiWords],
 * [peekAiCardLikely]): counted as `peek-ai-likely-shown`.
 */
fun Localizer.parcelPeekAiLikelyShown(parcel: Parcel, show: Boolean, now: Instant = AppClock.now()): Boolean {
    if (!show || parcelCompletionDate(parcel, now) != null) return false
    val ai = parcelPeekAi(parcel, now) ?: return false
    return peekAiCardLikely(ai, now) != null
}

/**
 * Peek AI's doubt on the carrier's date where a card, a row or the parcel's page shows that date, while `show` is on and
 * the call holds: what a screen reader hears in the mark's place ("Peek AI: maybe after that day"), counted as
 * `peek-ai-doubt-shown`. None where the place shows no carrier's date, nor once the parcel has arrived.
 */
fun Localizer.parcelPeekAiDoubt(parcel: Parcel, show: Boolean, now: Instant = AppClock.now()): String? {
    if (!show || parcelCompletionDate(parcel, now) != null || parcelDeliveryEstimate(parcel, now) == null) return null
    if (!parcelPeekAi(parcel, now).doubts) return null
    return text("peekAi.says", mapOf("words" to text("peekAi.card.later")))
}

/**
 * The expected day as a widget or another plain line writes it ([Localizer.parcelExpectedDay]), with Peek AI's "?" while
 * `show` is on and it doubts the carrier's date: "expected tomorrow?". Notifications, shared words and titles keep the
 * day plain.
 */
fun Localizer.peekAiExpectedDay(parcel: Parcel, show: Boolean, now: Instant = AppClock.now()): String? =
    parcelExpectedDay(parcel, now)?.let { doubted(parcel, it, show, now) }

/** [peekAiExpectedDay] by its day alone ([Localizer.parcelExpectedDayAlone]); none where that says the same. */
fun Localizer.peekAiExpectedDayAlone(parcel: Parcel, show: Boolean, now: Instant = AppClock.now()): String? =
    parcelExpectedDayAlone(parcel, now)?.let { doubted(parcel, it, show, now) }

private fun Localizer.doubted(parcel: Parcel, day: String, show: Boolean, now: Instant): String =
    if (show && parcelPeekAi(parcel, now).doubts) text("peekAi.doubted", mapOf("date" to day)) else day

/**
 * What Peek AI says on the parcel's page, after its name: "today is unlikely", "maybe sooner, from tomorrow", and with
 * its likeliest day, "likely by the end of next week, most likely Thu 3 Dec". Sooner names the likeliest day in place of
 * the first one.
 */
fun Localizer.peekAiClaim(ai: PeekAi, now: Instant = AppClock.now()): String {
    val likely = peekAiLikely(ai, now) ?: return claimWords(ai, now)
    val words = if (ai.says == PeekAiSays.Sooner) text("peekAi.claim.sooner") else claimWords(ai, now)
    return text("peekAi.likely.with", mapOf("words" to words, "likely" to likely))
}

private fun Localizer.claimWords(ai: PeekAi, now: Instant): String = when (ai.says) {
    PeekAiSays.NotToday -> text("peekAi.claim.notToday")
    PeekAiSays.ByTime -> text("peekAi.claim.byTime", mapOf("time" to peekAiClock(ai.time ?: "")))
    PeekAiSays.ByDay -> ai.day?.let { text("peekAi.claim.byDay", mapOf("date" to calendar(it, now))) } ?: text("peekAi.claim.todayOrTomorrow")
    PeekAiSays.TodayOrTomorrow -> text("peekAi.claim.todayOrTomorrow")
    PeekAiSays.ThisWeek -> text("peekAi.claim.thisWeek")
    PeekAiSays.ByEndOfNextWeek -> text("peekAi.claim.byEndOfNextWeek")
    PeekAiSays.Later -> text("peekAi.claim.later")
    PeekAiSays.Sooner -> {
        val today = now.atZone(ZoneId.systemDefault()).toLocalDate()
        val day = ai.day
        when {
            // A copy kept since its first day has gone by names no day.
            day == null || day < today.toString() -> text("peekAi.claim.sooner")
            day == today.plusDays(1).toString() -> text("peekAi.claim.soonerTomorrow")
            else -> text("peekAi.claim.soonerFrom", mapOf("date" to calendar(day, now)))
        }
    }
}

/** The claim as a heading: "Today is unlikely". */
fun Localizer.peekAiHeading(ai: PeekAi, now: Instant = AppClock.now()): String {
    val claim = peekAiClaim(ai, now)
    if (claim.isEmpty()) return claim
    val first = claim.codePointAt(0)
    val size = Character.charCount(first)
    return claim.substring(0, size).uppercase(language.locale) + claim.substring(size)
}

/**
 * What the carrier says, under Peek AI's heading in its sheet: "DPD says today", "UPS gives no date". `estimate` is the
 * carrier's estimate as the card words it. A parcel still out late is one the carrier set out to deliver today.
 */
fun Localizer.peekAiCarrierWord(ai: PeekAi, carrier: String, estimate: String?, now: Instant = AppClock.now()): String {
    val named = mapOf("carrier" to carrier)
    return when {
        ai.why == PeekAiWhy.MissedDate -> text("peekAi.carrier.wasDue", named)
        ai.why == PeekAiWhy.OutForDelivery -> text("peekAi.carrier.noHour", named)
        ai.why == PeekAiWhy.NoOutForDelivery || ai.why == PeekAiWhy.LateOut -> text("peekAi.carrier.saysToday", named)
        // A doubt is on the date the page gives, in the page's own words; a copy kept without one names the day doubted.
        (ai.why == PeekAiWhy.Ahead || (ai.doubts && estimate == null)) && ai.carrierDay != null ->
            text("peekAi.carrier.saysDate", named + ("date" to calendar(ai.carrierDay!!, now)))
        estimate != null -> text("peekAi.carrier.saysDate", named + ("date" to estimate))
        else -> text("peekAi.carrier.noDate", named)
    }
}

/**
 * How long ago, in words that sit in a sentence: "5 hours ago", "yesterday", "2 days ago", by the calendar on this
 * phone once a day has passed.
 */
private fun Localizer.ago(iso: String, now: Instant): String {
    val then = DateParser.date(iso) ?: return ""
    val elapsed = Duration.between(then, now)
    val zone = ZoneId.systemDefault()
    val days = ChronoUnit.DAYS.between(then.atZone(zone).toLocalDate(), now.atZone(zone).toLocalDate()).toInt()
    val (offset, unit) = when {
        elapsed.toHours() < 1 -> maxOf(1, elapsed.toMinutes().toInt()) to RelativeUnit.Minute
        elapsed.toHours() < 24 -> elapsed.toHours().toInt() to RelativeUnit.Hour
        days < 14 -> days to RelativeUnit.Day
        else -> days / 7 to RelativeUnit.Week
    }
    Icu.relativeTimes?.let { return it.format(-offset, unit, language.locale) }
    // A JVM without ICU: the app's own short words.
    return when (unit) {
        RelativeUnit.Minute -> text("time.minutesAgo", mapOf("count" to offset))
        RelativeUnit.Hour -> text("time.hoursAgo", mapOf("count" to offset))
        RelativeUnit.Day -> if (offset == 1) text("time.yesterday") else text("time.daysAgo", mapOf("count" to offset))
        RelativeUnit.Week -> text("time.daysAgo", mapOf("count" to days))
    }
}

/** With no carrier date, the last step the parcel took, after the sentence before it ([first]). */
private fun Localizer.withLastStep(first: String, ai: PeekAi, now: Instant): String {
    val last = ai.last ?: return first
    val key = when (last.kind) {
        PeekAiStepKind.Depot -> "peekAi.last.depot"
        PeekAiStepKind.Customs -> "peekAi.last.customs"
        PeekAiStepKind.Country -> "peekAi.last.country"
        PeekAiStepKind.Scan -> "peekAi.last.scan"
    }
    val step = text(key, mapOf("ago" to ago(last.at, now)))
    return if (language == AppLanguage.Zh) "$first$step" else "$first $step"
}

/** Why Peek AI thinks so, about this parcel, in a line under its card: one or two sentences. */
fun Localizer.peekAiWhy(ai: PeekAi, carrier: String, now: Instant = AppClock.now()): String {
    val named = mapOf("carrier" to carrier)
    return when (ai.why) {
        PeekAiWhy.NoOutForDelivery -> text("peekAi.why.noOutForDelivery", named)
        PeekAiWhy.OutForDelivery -> text("peekAi.why.outForDelivery", named + ("time" to peekAiClock(ai.outSince ?: "")))
        PeekAiWhy.LateOut -> text("peekAi.why.lateOut", named)
        PeekAiWhy.MissedDate -> text("peekAi.why.missedDate", named)
        PeekAiWhy.Ahead -> text("peekAi.why.ahead", named + ("date" to (ai.carrierDay?.let { calendar(it, now) } ?: "")))
        PeekAiWhy.NoDate -> withLastStep(text("peekAi.why.noDate", named), ai, now)
        // A doubt says how often such a date was missed, here and not only in the sheet: the figure is what it has to say.
        PeekAiWhy.Label -> text("peekAi.why.label", named + ("n" to timesInTen(ai.sure)))
        PeekAiWhy.Behind -> text(
            "peekAi.why.behind",
            named + ("date" to (ai.carrierDay?.let { calendar(it, now) } ?: "")) + ("n" to timesInTen(ai.sure)),
        )
    }
}

/**
 * The sheet's Why: what Peek AI goes by, the parcels Peek has followed that were like this one, under the carrier's word
 * the sheet shows above it, with about how many it stands on when the server says (`parcels_about`). Out for delivery, the
 * carrier's usual hour for rounds that left before `start_before` is the reason; the hour this one went out comes after.
 */
fun Localizer.peekAiReason(ai: PeekAi, carrier: String, now: Instant = AppClock.now()): String {
    peekAiCounted(ai, carrier, now)?.let { return it }
    return when (ai.why) {
        PeekAiWhy.NoOutForDelivery -> text("peekAi.reason.noOutForDelivery")
        PeekAiWhy.OutForDelivery -> text(
            "peekAi.reason.outForDelivery",
            mapOf("carrier" to carrier, "time" to peekAiClock(ai.time ?: ""), "since" to peekAiClock(ai.outSince ?: "")),
        )
        PeekAiWhy.LateOut -> text("peekAi.reason.lateOut")
        PeekAiWhy.MissedDate -> text("peekAi.reason.missedDate")
        PeekAiWhy.Ahead -> text("peekAi.reason.ahead")
        PeekAiWhy.NoDate -> withLastStep(text("peekAi.reason.noDate"), ai, now)
        PeekAiWhy.Label -> text("peekAi.reason.label", mapOf("carrier" to carrier))
        PeekAiWhy.Behind -> text("peekAi.reason.behind")
    }
}

/**
 * The Why saying about how many parcels it stands on when the server says (`parcels_about`), as the iPhone does:
 * "thousands of parcels", never the number. None for a missed date, nor out for delivery without the round's start
 * (`start_before`): the sentence without it says it then.
 */
private fun Localizer.peekAiCounted(ai: PeekAi, carrier: String, now: Instant): String? {
    val about = ai.parcelsAbout?.rawValue ?: return null
    return when (ai.why) {
        PeekAiWhy.NoOutForDelivery -> text("peekAi.counted.noOutForDelivery.$about")
        PeekAiWhy.OutForDelivery -> ai.startBefore?.takeIf { it.isNotEmpty() }?.let { start ->
            text(
                "peekAi.counted.outForDelivery.$about",
                mapOf(
                    "carrier" to carrier, "start" to peekAiClock(start), "time" to peekAiClock(ai.time ?: ""),
                    "since" to peekAiClock(ai.outSince ?: ""),
                ),
            )
        }
        PeekAiWhy.LateOut -> text("peekAi.counted.lateOut.$about")
        PeekAiWhy.Ahead -> text("peekAi.counted.ahead.$about")
        PeekAiWhy.NoDate -> withLastStep(text("peekAi.counted.noDate.$about"), ai, now)
        PeekAiWhy.Label -> text("peekAi.counted.label.$about", mapOf("carrier" to carrier))
        PeekAiWhy.Behind -> text("peekAi.counted.behind.$about")
        PeekAiWhy.MissedDate -> null
    }
}

/** A share as times in 10, rounded down so it never says more than it was. */
private fun timesInTen(share: Double): Int = floor(share * 10 + 1e-9).toInt().coerceIn(1, 9)

/**
 * How often Peek AI was right on parcels like this one: "Right 8 times in 10 at this hour.", and after it how often its
 * likeliest day was the day, while the sheet names one: "Its most likely day is right 5 times in 10." A doubt says how
 * often such parcels came after their carrier's date, which is all it claims.
 *
 * The call holds whenever its likeliest day does, so where that day was right at least as often, it says that alone:
 * the call's own record, measured on every parcel it is made for, would read as less sure than one day within it.
 */
fun Localizer.peekAiRecord(ai: PeekAi, now: Instant = AppClock.now()): String {
    val key = when (ai.says) {
        PeekAiSays.Later -> "peekAi.sure.later"
        PeekAiSays.NotToday -> "peekAi.sure.hour"
        else -> "peekAi.sure.parcels"
    }
    val record = text(key, mapOf("n" to timesInTen(ai.sure)))
    val sure = ai.likelySure ?: return record
    if (peekAiLikely(ai, now) == null) return record
    val likely = text("peekAi.sure.likely", mapOf("n" to timesInTen(sure)))
    if (timesInTen(sure) >= timesInTen(ai.sure)) return likely
    return if (language == AppLanguage.Zh) "$record$likely" else "$record $likely"
}

/** One cell of the sheet's strip: a day or two hours, how likely, and whether it is the carrier's date or has passed. */
data class PeekAiCell(
    val key: String,
    /** The small line: a weekday, or nothing for hours. */
    val over: String,
    /** The bold line: the day of the month, or the hour. */
    val main: String,
    /** Its chance: the day's, or its two hours' share of the carrier's deliveries. */
    val chance: Double,
    /** How strongly it is shaded, from 0 (no shade) to 4 (the likeliest): [peekAiShades]. */
    val level: Int,
    val carrier: Boolean,
    val past: Boolean,
)

/** The sheet's strip: days, or hours two to a cell. */
data class PeekAiStrip(val kind: Kind, val cells: List<PeekAiCell>) {
    enum class Kind { Days, Hours }
}

/**
 * A 12-hour time written over two lines, for a strip cell with no room for it on one: the time over its "AM" or "PM",
 * or under "上午" in Chinese, each line kept whole ("a. m." stays together). Null for words that hold no such time: a
 * day of the month, a 24-hour time.
 */
fun peekAiStackedClock(words: String): String? {
    val time = Regex("""\d{1,2}:\d{2}""").find(words) ?: return null
    fun whole(part: String) = part.split(Regex("""[\s\p{Z}]+""")).filter { it.isNotEmpty() }.joinToString("\u00A0")
    val before = whole(words.substring(0, time.range.first))
    val after = whole(words.substring(time.range.last + 1))
    return when {
        before.isEmpty() && after.isNotEmpty() -> "${time.value}\n$after"
        before.isNotEmpty() && after.isEmpty() -> "$before\n${time.value}"
        else -> null
    }
}

/** Under this chance a cell has no shade: a day or two hours that seldom see a delivery. */
private const val UNSHADED_BELOW = 0.03

/**
 * Each cell's shade, from its chance against the likeliest cell still to come (`cells`, each its chance and whether it
 * has passed): 4 at 85 % of it or more (the likeliest), 3 from 55 %, 2 from 25 %, 1 below that, and none under 3 in
 * 100. Four steps a reader tells apart at a glance. Days and hours gone by are unshaded: the parcel did not come in them.
 */
fun peekAiShades(cells: List<Pair<Double, Boolean>>): List<Int> {
    val top = cells.filterNot { (_, past) -> past }.maxOfOrNull { (chance, _) -> chance }?.coerceAtLeast(0.0) ?: 0.0
    return cells.map { (chance, past) ->
        when {
            past || chance < UNSHADED_BELOW || top <= 0 -> 0
            chance >= 0.85 * top -> 4
            chance >= 0.55 * top -> 3
            chance >= 0.25 * top -> 2
            else -> 1
        }
    }
}

/**
 * The strip as TalkBack reads it, which its shades and ring show: the shaded cells still to come, likeliest first, then
 * the carrier's, "Days, likeliest first: Thu 26, Wed 25, Fri 27, Tue 24. DPD’s date: Fri 27", with the language's own
 * list, colon and full stop, as the iPhone's. Empty where it shows neither.
 */
fun Localizer.peekAiStripSpoken(strip: PeekAiStrip, carrier: String): String {
    fun named(cell: PeekAiCell) = listOf(cell.over, cell.main).filter { it.isNotEmpty() }.joinToString(" ")
    // A stable sort: cells as likely as each other keep their order in time.
    val ranked = strip.cells.filter { it.level > 0 }.sortedByDescending { it.chance }.map(::named)
    val ringed = strip.cells.firstOrNull { it.carrier }
    // Chinese writes full-width marks without spaces, and French a space before its colon.
    val (colon, stop) = when (language) {
        AppLanguage.Zh -> "：" to "。"
        AppLanguage.Fr -> "\u00A0: " to ". "
        else -> ": " to ". "
    }
    return listOfNotNull(
        ranked.takeIf { it.isNotEmpty() }?.let {
            text(if (strip.kind == PeekAiStrip.Kind.Hours) "peekAi.sheet.hoursByChance" else "peekAi.sheet.daysByChance") + colon +
                Icu.narrowLists.join(it, language.locale)
        },
        ringed?.let { text("peekAi.sheet.carrierDate", mapOf("carrier" to carrier)) + colon + named(it) },
    ).joinToString(stop)
}

/** The cells with their shades ([peekAiShades]). */
private fun List<PeekAiCell>.shaded(): List<PeekAiCell> {
    val levels = peekAiShades(map { it.chance to it.past })
    return mapIndexed { index, cell -> cell.copy(level = levels[index]) }
}

/**
 * Days shaded by their chance, the carrier's date ringed, a day gone by on this phone's calendar marked and unshaded;
 * or, out for delivery, two hours to a cell, the ones gone by on the parcel's clock ([peekAiHour]) marked and unshaded.
 */
fun Localizer.peekAiStrip(ai: PeekAi, now: Instant = AppClock.now()): PeekAiStrip? {
    val hours = ai.hours.orEmpty()
    if (hours.isNotEmpty()) {
        val hour = peekAiHour(now, ai.outSince ?: ai.endsAt)
        val cells = hours.chunked(2).map { pair ->
            val start = pair.first().time.take(2).toIntOrNull() ?: 0
            PeekAiCell(
                key = pair.first().time, over = "", main = deliveryWallClock(pair.first().time),
                chance = pair.sumOf { it.share }, level = 0, carrier = false, past = start + pair.size <= hour,
            )
        }
        return PeekAiStrip(PeekAiStrip.Kind.Hours, cells.shaded())
    }
    val days = ai.days.orEmpty().ifEmpty { return null }
    val today = isoDay(now)
    return PeekAiStrip(
        PeekAiStrip.Kind.Days,
        days.mapNotNull { entry ->
            val date = dateOf(entry.day) ?: return@mapNotNull null
            PeekAiCell(
                key = entry.day, over = shortWeekday(date.dayOfWeek.value % 7), main = date.dayOfMonth.toString(),
                chance = entry.p, level = 0, carrier = entry.day == ai.carrierDay, past = entry.day < today,
            )
        }.shaded(),
    )
}
