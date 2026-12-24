package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.CheckingReason
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.SyncStatus
import java.time.Instant
import java.util.UUID
import org.junit.Test
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull

/** The marks a check an opening brought forward leaves on its parcel, as the web's parcelCheck.ts sets them. */
class ParcelChecksTests {
    private val id = UUID.fromString("00000000-0000-4000-8000-000000000678")
    private val start: Instant = Instant.parse("2026-12-12T09:00:00Z")
    private val since = "2026-12-12T09:00:00Z"
    private val counted = mutableListOf<String>()
    private val reasons = mutableListOf<String?>()
    private val checks = ParcelChecks { event, reason ->
        counted += event
        reasons += reason
    }

    private fun parcel(
        checkingSince: String? = null,
        checkedAt: String? = "2026-12-12T07:00:00Z",
        lastSyncedAt: String? = "2026-12-12T07:00:00Z",
        newsAt: String? = "2026-12-11T18:00:00Z",
        reason: CheckingReason? = null,
        queued: Boolean? = null,
    ) = Parcel(
        id = id, trackingNumber = "TESTPARCEL678", label = "Synthetic parcel", carrier = CarrierId.Dhl,
        createdAt = "2026-12-01T08:00:00Z", syncStatus = SyncStatus.Ok, notificationsMuted = false,
        checkingSince = checkingSince, checkingReason = reason, checkingQueued = queued, checkedAt = checkedAt, lastSyncedAt = lastSyncedAt, newsAt = newsAt,
    )

    private fun at(milliseconds: Long): Instant = start.plusMillis(milliseconds)

    private fun state(milliseconds: Long) = checks.state(id, at(milliseconds))

    @Test
    fun aCheckOnTheFirstReadShowsAtOnceThenSaysItIsSlowThenGivesUp() {
        assertEquals(at(800), checks.observe(listOf(parcel(since)), at(0)))
        assertEquals(ParcelCheck.Checking, state(0))
        assertEquals(mapOf(id to ParcelCheck.Checking), checks.states.value)
        assertEquals(listOf("parcel-checking-shown"), counted)
        assertEquals(ParcelCheck.Checking, state(9_999))
        assertEquals(ParcelCheck.Slow, state(10_000))
        assertEquals(ParcelCheck.Failed, state(45_000))

        assertNull(checks.tick(at(45_000)))
        assertEquals(mapOf(id to ParcelCheck.Failed), checks.states.value)
        assertEquals(listOf("parcel-checking-shown", "parcel-checking-no-answer"), counted)
    }

    @Test
    fun aCheckWaitingItsTurnIsStillAtItAndItsCarrierHasItsTimeFromWhenItIsAsked() {
        checks.observe(listOf(parcel(since, queued = true)), at(0))
        checks.tick(at(100_000))
        assertEquals(ParcelCheck.Slow, state(100_000))
        assertEquals(at(145_000), checks.observe(listOf(parcel(since)), at(100_000)))
        // A later read of the same check gives it no more time.
        checks.observe(listOf(parcel(since)), at(110_000))
        assertEquals(ParcelCheck.Slow, state(144_999))
        assertEquals(ParcelCheck.Failed, state(145_000))
        checks.tick(at(145_000))
        assertEquals(listOf("parcel-checking-shown", "parcel-checking-no-answer"), counted)
    }

    @Test
    fun aCheckThatNeverLeftTheQueueBlamesNoCarrierAndShowsNoMore() {
        checks.observe(listOf(parcel(since, queued = true)), at(0))
        assertEquals(ParcelCheck.Slow, state(179_999))
        assertEquals(ParcelCheck.None, state(180_000))
        assertNull(checks.tick(at(180_000)))
        assertEquals(emptyMap<UUID, ParcelCheck>(), checks.states.value)
        // Its turn comes after all: the parcel changes as it answers, with no mark before.
        checks.observe(listOf(parcel(since)), at(200_000))
        checks.observe(listOf(parcel(checkedAt = "2026-12-12T09:04:00Z", lastSyncedAt = "2026-12-12T09:04:00Z")), at(240_000))
        assertEquals(ParcelCheck.None, state(240_000))
        assertEquals(listOf("parcel-checking-shown", "parcel-checking-no-news"), counted)
    }

    @Test
    fun aCheckThatStartsWhileTheParcelIsOnScreenShowsAMomentLater() {
        checks.observe(listOf(parcel()), at(0))
        assertEquals(at(1_300), checks.observe(listOf(parcel(since)), at(1_000)))
        assertEquals(ParcelCheck.None, state(1_299))
        assertEquals(emptyList<String>(), counted)
        assertEquals(ParcelCheck.Checking, state(1_300))
    }

    @Test
    fun aQuickAnswerWhileTheParcelIsOnScreenShowsAndCountsNothing() {
        checks.observe(listOf(parcel()), at(0))
        checks.observe(listOf(parcel(since)), at(1_000))
        checks.observe(listOf(parcel(checkedAt = "2026-12-12T09:00:01Z", lastSyncedAt = "2026-12-12T09:00:01Z")), at(1_200))
        assertEquals(ParcelCheck.None, state(1_300))
        checks.tick(at(2_100))
        assertEquals(emptyList<String>(), counted)
        assertEquals(emptyMap<UUID, ParcelCheck>(), checks.states.value)
    }

    @Test
    fun anAnswerWithNewsStaysShownItsShortestTimeThenCountsAsNews() {
        checks.observe(listOf(parcel(since)), at(0))
        val answered = parcel(checkedAt = "2026-12-12T09:00:02Z", lastSyncedAt = "2026-12-12T09:00:02Z", newsAt = "2026-12-12T09:00:02Z")
        assertEquals(at(800), checks.observe(listOf(answered), at(200)))
        assertEquals(ParcelCheck.Checking, state(799))
        assertEquals(ParcelCheck.None, state(800))
        assertEquals(listOf("parcel-checking-shown", "parcel-checking-news"), counted)
        assertNull(checks.tick(at(800)))
        assertEquals(emptyMap<UUID, ParcelCheck>(), checks.states.value)
    }

    @Test
    fun anAnswerWithoutNewsCountsAsNoNews() {
        checks.observe(listOf(parcel(since)), at(0))
        checks.observe(listOf(parcel(checkedAt = "2026-12-12T09:00:02Z", lastSyncedAt = "2026-12-12T09:00:02Z")), at(3_000))
        assertEquals(ParcelCheck.None, state(3_000))
        assertEquals(listOf("parcel-checking-shown", "parcel-checking-no-news"), counted)
    }

    @Test
    fun aCheckThatReachedOnlyLastSyncedAtIsACarrierThatDidNotAnswerUntilALaterCheckHearsIt() {
        checks.observe(listOf(parcel(since)), at(0))
        checks.observe(listOf(parcel(lastSyncedAt = "2026-12-12T09:00:05Z")), at(5_000))
        assertEquals(ParcelCheck.Failed, state(5_000))
        assertEquals(listOf("parcel-checking-shown", "parcel-checking-no-answer"), counted)
        // The same read again leaves it said.
        checks.observe(listOf(parcel(lastSyncedAt = "2026-12-12T09:00:05Z")), at(7_000))
        assertEquals(ParcelCheck.Failed, state(7_000))
        checks.observe(listOf(parcel(checkedAt = "2026-12-12T09:30:00Z", lastSyncedAt = "2026-12-12T09:30:00Z")), at(1_800_000))
        assertEquals(ParcelCheck.None, state(1_800_000))
        assertEquals(emptyMap<UUID, ParcelCheck>(), checks.states.value)
    }

    @Test
    fun aCheckTheServerDroppedMovesNeitherDateAndIsNoNews() {
        checks.observe(listOf(parcel(since)), at(0))
        checks.observe(listOf(parcel()), at(2_000))
        assertEquals(ParcelCheck.None, state(2_000))
        assertEquals(listOf("parcel-checking-shown", "parcel-checking-no-news"), counted)
    }

    @Test
    fun aMarkOlderThanTenMinutesIsAStaleCopyAndShowsNothing() {
        checks.observe(listOf(parcel("2026-12-12T08:49:59Z")), at(0))
        assertEquals(ParcelCheck.None, state(0))
        assertEquals(emptyList<String>(), counted)
    }

    @Test
    fun aNewCheckAfterAnUnansweredOneStartsAgain() {
        checks.observe(listOf(parcel(since)), at(0))
        checks.tick(at(45_000))
        assertEquals(ParcelCheck.Failed, state(45_000))
        checks.observe(listOf(parcel("2026-12-12T09:05:00Z")), at(300_000))
        // Read with the old one's mark still on, it shows at once.
        assertEquals(ParcelCheck.Checking, state(300_000))
    }

    @Test
    fun eachCountCarriesWhyTheCheckRanAsTheReadThatStartedItSaid() {
        // A refresh's check, shown and answered with news.
        checks.observe(listOf(parcel(since, reason = CheckingReason.Refresh)), at(0))
        checks.observe(listOf(parcel(checkedAt = "2026-12-12T09:00:03Z", lastSyncedAt = "2026-12-12T09:00:03Z", newsAt = "2026-12-12T09:00:03Z")), at(3_000))
        assertEquals(listOf("parcel-checking-shown", "parcel-checking-news"), counted)
        assertEquals(listOf<String?>("refresh", "refresh"), reasons)

        // An opening's, given up unanswered.
        checks.observe(listOf(parcel("2026-12-12T09:01:00Z", reason = CheckingReason.Opened)), at(60_000))
        checks.tick(at(60_300 + 45_000))
        assertEquals(listOf<String?>("refresh", "refresh", "opened", "opened"), reasons)

        // A read that says nothing of why counts no reason.
        counted.clear()
        reasons.clear()
        checks.forget()
        checks.observe(listOf(parcel(since)), at(0))
        assertEquals(listOf("parcel-checking-shown"), counted)
        assertEquals(listOf<String?>(null), reasons)
    }

    @Test
    fun forgettingClearsEveryMark() {
        checks.observe(listOf(parcel(since)), at(0))
        checks.forget()
        assertEquals(ParcelCheck.None, state(0))
        assertEquals(emptyMap<UUID, ParcelCheck>(), checks.states.value)
    }
}
