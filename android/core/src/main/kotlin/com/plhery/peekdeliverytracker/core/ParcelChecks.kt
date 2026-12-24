package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.Parcel
import java.time.Duration
import java.time.Instant
import java.util.UUID
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

/**
 * What a parcel shows while the check an opening of the apps brought forward, or a refresh by hand, runs (the list's
 * `checking_since`, docs/ROUTING.md): its words shimmer ([Checking]), the page says it is still at it from 10 s
 * ([Slow]), and a carrier that didn't answer leaves the check's age said ([Failed]). It has 45 s to, from when it is
 * asked: a check waiting its turn in Peek's queue (`checking_queued`) asked nobody, and one still there after 3 minutes
 * shows [None] again, as a parcel with no check under way always has.
 */
enum class ParcelCheck {
    None, Checking, Slow, Failed;

    /** Its words shimmer. */
    val sweeping: Boolean get() = this == Checking || this == Slow
}

/**
 * The checks the account's list reads name, or the reads of the parcels followed without an account, as the web follows
 * them (`parcelCheck.ts`): each shows at once on the first read that has it, or [SHOW_AFTER] later when the parcel was
 * already on screen without it, stays at least [MIN_SHOWN], turns [ParcelCheck.Slow] after [SLOW_AFTER], and gives up as
 * unanswered [GIVE_UP] after its carrier was asked, or, with nobody blamed, once it waited in the queue for [QUEUED_FOR].
 * When the list's read no longer marks it, the parcel's `checked_at` says whether a source answered: news when its `news_at` moved. A carrier
 * that didn't answer stays said until a later read has another `checked_at`.
 *
 * [count] hears each check once as it shows (`parcel-checking-shown`) and once as it ends: `parcel-checking-news`,
 * `-no-news` (one that never left the queue included) or `-no-answer`, each with why the check ran as the read that started it said (`checking_reason`:
 * `opened` or `refresh`), or none when it said nothing. A check that ends before it shows counts nothing. Called on
 * the store's thread.
 */
class ParcelChecks(private val count: (event: String, reason: String?) -> Unit = { _, _ -> }) {
    private enum class Outcome(val event: String) {
        News("parcel-checking-news"), NoNews("parcel-checking-no-news"), NoAnswer("parcel-checking-no-answer"),

        /** The check still waited its turn when the app stopped waiting for it. */
        NotAsked("parcel-checking-no-news"),
    }

    private class Watch(
        /** The server's `checking_since`. */
        val since: String,
        /** The server's `checking_reason` as the check started, which its counts carry. */
        val reason: String?,
        val start: Instant,
        /** When the mark shows. */
        val show: Instant,
        /** From when its carrier has had time to answer: once a read says the check left the queue, null before. */
        var asked: Instant?,
        /** What the parcel said when the check started, to tell news from none once it ends. */
        val checkedAt: String?,
        val newsAt: String?,
    ) {
        var ended: Instant? = null
        var outcome: Outcome? = null
        var shownCounted = false
        var endCounted = false

        /** When the app stops waiting for it, and what it then takes it for. */
        val givenUp: Pair<Instant, Outcome>
            get() = asked?.let { it.plus(GIVE_UP) to Outcome.NoAnswer } ?: (show.plus(QUEUED_FOR) to Outcome.NotAsked)
    }

    private val watches = HashMap<UUID, Watch>()

    /** Parcels read without a check under way: a check that starts later starts while the reader looks. */
    private val known = HashSet<UUID>()

    private val statesState = MutableStateFlow<Map<UUID, ParcelCheck>>(emptyMap())

    /** Each parcel's mark other than [ParcelCheck.None], as of the last [observe] or [tick]. */
    val states: StateFlow<Map<UUID, ParcelCheck>> = statesState.asStateFlow()

    /**
     * Takes in what a read of the account's list says, then [tick]s: the next moment a mark changes, or null. Only the
     * list, and the device's copies as their last reads left them, carry `checking_since`: a parcel read on its own, or a
     * saved list, says nothing of a check.
     */
    fun observe(parcels: List<Parcel>, now: Instant): Instant? {
        for (parcel in parcels) observe(parcel, now)
        return tick(now)
    }

    private fun observe(parcel: Parcel, now: Instant) {
        val since = parcel.checkingSince?.takeIf { value ->
            DateParser.date(value)?.let { Duration.between(it, now) < STALE } == true
        }
        val watch = watches[parcel.id]
        if (since != null && watch?.since != since) {
            val show = if (parcel.id in known) now.plus(SHOW_AFTER) else now
            watches[parcel.id] = Watch(
                since, parcel.checkingReason?.rawValue, DateParser.date(since)!!, show, show.takeIf { parcel.checkingQueued != true },
                parcel.checkedAt, parcel.newsAt,
            )
        } else if (since != null && watch != null && watch.asked == null && watch.ended == null && parcel.checkingQueued != true) {
            // Its turn came: the carrier is being asked now.
            watch.asked = maxOf(now, watch.show)
        } else if (since == null && watch != null && watch.ended == null) {
            // Cleared: a source answered once checked_at reaches the check, none did when only last_synced_at does. A
            // check the server dropped, the parcel being fresh by then, moved neither.
            watch.ended = now
            watch.outcome = when {
                reaches(parcel.checkedAt, watch.start) -> if (parcel.newsAt != watch.newsAt) Outcome.News else Outcome.NoNews
                reaches(parcel.lastSyncedAt, watch.start) -> Outcome.NoAnswer
                else -> Outcome.NoNews
            }
        } else if (since == null && watch != null &&
            (watch.outcome == Outcome.NotAsked || (watch.outcome == Outcome.NoAnswer && parcel.checkedAt != watch.checkedAt))
        ) {
            // The check the app no longer waited for ended, or a later one heard from the carrier: the parcel reads as
            // before.
            watches.remove(parcel.id)
        }
        if (since == null) known += parcel.id
    }

    private fun reaches(value: String?, start: Instant): Boolean = value?.let(DateParser::date)?.let { it >= start } == true

    /** The parcel's mark at [now]: a pure reading of what [observe] took in. */
    fun state(id: UUID, now: Instant): ParcelCheck {
        val watch = watches[id] ?: return ParcelCheck.None
        if (now < watch.show) return ParcelCheck.None
        val (end, left) = watch.givenUp
        val ended = watch.ended ?: end.takeIf { now >= it }
        val outcome = watch.outcome ?: if (ended != null) left else null
        val failed = if (outcome == Outcome.NoAnswer) ParcelCheck.Failed else ParcelCheck.None
        // Ended before it showed: nothing showed, unless nobody answered.
        if (ended != null && ended < watch.show) return failed
        if (ended == null) return if (Duration.between(watch.show, now) >= SLOW_AFTER) ParcelCheck.Slow else ParcelCheck.Checking
        if (Duration.between(watch.show, now) < MIN_SHOWN) return ParcelCheck.Checking
        return failed
    }

    /**
     * Gives up on the checks that had their time ([Watch.givenUp]), counts what showed and ended, forgets the checks that have nothing
     * left to show, and sets [states]. Returns the next moment a mark changes, for the next tick, or null.
     */
    fun tick(now: Instant): Instant? {
        var next: Instant? = null
        val iterator = watches.entries.iterator()
        while (iterator.hasNext()) {
            val watch = iterator.next().value
            val (end, left) = watch.givenUp
            if (watch.ended == null && now >= end) {
                watch.ended = end
                watch.outcome = left
            }
            val showed = now >= watch.show && watch.ended.let { it == null || it >= watch.show }
            if (showed && !watch.shownCounted) {
                watch.shownCounted = true
                count("parcel-checking-shown", watch.reason)
            }
            val outcome = watch.outcome
            if (watch.ended != null && outcome != null && watch.shownCounted && !watch.endCounted) {
                watch.endCounted = true
                count(outcome.event, watch.reason)
            }
            // A check that ended with an answer, or never showed, leaves nothing behind once its last moment has passed.
            // One the app gave up on is remembered, so that the reads that still mark it show nothing new.
            if (watch.ended != null && outcome != Outcome.NoAnswer && outcome != Outcome.NotAsked && now >= watch.show.plus(MIN_SHOWN)) {
                iterator.remove()
                continue
            }
            for (moment in listOf(watch.show, watch.show.plus(MIN_SHOWN), watch.show.plus(SLOW_AFTER), end)) {
                if (moment > now && (next == null || moment < next)) next = moment
            }
        }
        statesState.value = watches.keys.mapNotNull { id -> state(id, now).takeIf { it != ParcelCheck.None }?.let { id to it } }.toMap()
        return next
    }

    /** Forgets every check, as the account changes. */
    fun forget() {
        watches.clear()
        known.clear()
        statesState.value = emptyMap()
    }

    companion object {
        /** A check that starts while the reader looks shows only after this, so a quick one never flashes. */
        val SHOW_AFTER: Duration = Duration.ofMillis(300)

        /** Once shown, the mark stays at least this long, so it never blinks. */
        val MIN_SHOWN: Duration = Duration.ofMillis(800)

        /** From then the page says it is still checking. */
        val SLOW_AFTER: Duration = Duration.ofSeconds(10)

        /** The app gives the carrier this long to answer, from when it is asked, then says it didn't. */
        val GIVE_UP: Duration = Duration.ofSeconds(45)

        /**
         * A check still waiting its turn in Peek's queue by then leaves the parcel as it was: nobody was asked, so nobody
         * is blamed.
         */
        val QUEUED_FOR: Duration = Duration.ofMinutes(3)

        /** How often the store asks after the checks it follows. */
        val POLL: Duration = Duration.ofSeconds(2)

        /**
         * How long a refresh by hand holds its pull, spinner or button for its checks, from when they were queued: then
         * it hands over to the parcels' marks, as the slow mark comes.
         */
        val REFRESH_HOLD: Duration = SLOW_AFTER

        /** How long the store follows a refresh's checks, reading the list as each starts and ends. */
        val REFRESH_FOLLOW: Duration = Duration.ofSeconds(120)

        /** A mark older than the server keeps one is a stale copy: nothing shows for it. */
        private val STALE: Duration = Duration.ofMinutes(10)
    }
}
