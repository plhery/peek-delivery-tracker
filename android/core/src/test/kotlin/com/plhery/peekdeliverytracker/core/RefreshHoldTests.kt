package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.CheckingReason
import com.plhery.peekdeliverytracker.core.api.OpeningCheck
import com.plhery.peekdeliverytracker.core.api.PackageListResponse
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.QueueResponse
import com.plhery.peekdeliverytracker.core.api.SyncJobListResponse
import com.plhery.peekdeliverytracker.core.api.SyncJobResponse
import com.plhery.peekdeliverytracker.core.api.SyncJobStatus
import com.plhery.peekdeliverytracker.core.api.SyncStatus
import java.time.Instant
import java.util.UUID
import kotlinx.coroutines.async
import kotlinx.coroutines.test.TestScope
import kotlinx.coroutines.test.advanceTimeBy
import kotlinx.coroutines.test.runCurrent
import kotlinx.coroutines.test.runTest
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * A refresh by hand hands over to the parcels' check marks: its pull, spinner or button waits for its checks 10 s at
 * most ([ParcelChecks.REFRESH_HOLD]) and ends as it did when they all ended by then, still checking otherwise. Its checks
 * are followed for two minutes, the list read again as each is first seen running, so its parcel's mark shows, and as
 * each ends, so it settles.
 */
class RefreshHoldTests {
    private val configuration = AppConfiguration(
        mode = AppConfiguration.Mode.Api, apiBaseUrl = "https://refresh.test", supabaseUrl = "https://refresh.test", supabasePublishableKey = "public",
        googleAuthEnabled = false, appleAuthEnabled = false, emailOtpEnabled = true, appGroupIdentifier = "refresh.test",
    )
    private val start = Instant.parse("2026-12-12T09:00:00Z")
    private val accountId = UUID.randomUUID()
    private val shoes = UUID.fromString("00000000-0000-4000-8000-000000000001")
    private val lamp = UUID.fromString("00000000-0000-4000-8000-000000000002")
    private val shoesJob = UUID.fromString("00000000-0000-4000-8000-000000000011")
    private val lampJob = UUID.fromString("00000000-0000-4000-8000-000000000012")

    /** A parcel's check a refresh queues: when it starts and ends, in ms of the test's clock, and whether it brings news. */
    private class Check(val parcel: UUID, val job: UUID, val startsAt: Long, val endsAt: Long, val news: Boolean = true)

    /**
     * The account's side, as the server answers since a refresh's checks take turns: a check is marked on the list only
     * while it runs (`checking_reason: refresh`), and the list's `checking` names it then.
     */
    private inner class Server(private val clock: () -> Long) {
        /** What the next refresh queues: none when every parcel was checked in the last 2 minutes. */
        var queues: List<Check> = emptyList()
        private var checks: List<Check> = emptyList()
        val listReads = mutableListOf<Long>()
        val jobAsks = mutableListOf<Long>()

        private fun iso(ms: Long) = DateParser.isoString(start.plusMillis(ms))

        private fun status(check: Check): SyncJobStatus = when {
            clock() < check.startsAt -> SyncJobStatus.Queued
            clock() < check.endsAt -> SyncJobStatus.Running
            else -> SyncJobStatus.Succeeded
        }

        private fun parcel(id: UUID, number: String): Parcel {
            val check = checks.firstOrNull { it.parcel == id }
            val running = check != null && status(check) == SyncJobStatus.Running
            val ended = check?.takeIf { status(it) == SyncJobStatus.Succeeded }
            val news = ended?.takeIf { it.news }
            return Parcel(
                id = id, trackingNumber = number, label = "Synthetic parcel", carrier = CarrierId.Dhl,
                createdAt = "2026-12-01T08:00:00Z", syncStatus = SyncStatus.Ok, notificationsMuted = false,
                checkingSince = if (running) iso(check!!.startsAt) else null,
                checkingReason = if (running) CheckingReason.Refresh else null,
                checkedAt = ended?.let { iso(it.endsAt) } ?: "2026-12-12T07:00:00Z",
                lastSyncedAt = ended?.let { iso(it.endsAt) } ?: "2026-12-12T07:00:00Z",
                newsAt = news?.let { iso(it.endsAt) } ?: "2026-12-11T18:00:00Z",
                lastStatusText = if (news != null) "Out for delivery" else "In transit",
            )
        }

        private fun queue(checks: List<Check>): HttpResponse {
            this.checks = checks
            val answer = QueueResponse(queued = checks.isNotEmpty(), pending = checks.size, jobIds = checks.map { it.job })
            return jsonResponse(202, JsonEncoder.deliveryTracker.encode(QueueResponse.serializer(), answer).decodeToString())
        }

        suspend fun answer(request: HttpRequest): HttpResponse = when {
            request.method == "GET" && request.path == "/api/packages" -> {
                listReads += clock()
                val running = checks.filter { status(it) == SyncJobStatus.Running }.map { OpeningCheck(it.parcel, it.job) }
                val list = PackageListResponse(listOf(parcel(shoes, "TESTSHOES001"), parcel(lamp, "TESTLAMP0002")), checking = running.ifEmpty { null })
                jsonResponse(200, JsonEncoder.deliveryTracker.encode(PackageListResponse.serializer(), list).decodeToString())
            }
            request.method == "POST" && request.path == "/api/sync" -> queue(queues)
            request.method == "POST" && request.path.orEmpty().let { it.startsWith("/api/packages/") && it.endsWith("/sync") } -> queue(queues)
            request.path == "/api/sync/jobs" -> {
                jobAsks += clock()
                val ids = request.url.substringAfter("ids=").split(",").map(UUID::fromString)
                val jobs = ids.mapNotNull { id -> checks.firstOrNull { it.job == id } }.map {
                    SyncJobResponse(it.job, status(it), it.parcel, requestedAt = iso(0))
                }
                jsonResponse(200, JsonEncoder.deliveryTracker.encode(SyncJobListResponse.serializer(), SyncJobListResponse(jobs)).decodeToString())
            }
            else -> jsonResponse(404, """{"error":"not_found"}""")
        }
    }

    private class Signed(val store: ParcelStore, val server: Server, val counted: List<String>)

    private suspend fun TestScope.signedIn(): Signed {
        val clock = { start.plusMillis(testScheduler.currentTime) }
        val server = Server { testScheduler.currentTime }
        val transport = RecordingTransport()
        val session = testSessionStore(configuration, backgroundScope, transport = transport, now = clock)
        val user = AuthUser(id = accountId, email = "reader@example.com", isAnonymous = false)
        val auth = AuthSession(
            accessToken = "token", tokenType = "bearer", expiresIn = 3600, expiresAt = start.epochSecond + 3600, refreshToken = "refresh", user = user,
        )
        transport.handler = { jsonResponse(200, JsonEncoder.deliveryTracker.encode(AuthSession.serializer(), auth).decodeToString()) }
        session.verifyCode(email = "reader@example.com", code = "123456")
        transport.handler = { server.answer(it) }
        val counted = mutableListOf<String>()
        val store = testParcelStore(
            configuration, session, transport, backgroundScope, now = clock, countCheck = { event, reason -> counted += "$event $reason" },
        )
        store.load()
        return Signed(store, server, counted)
    }

    private fun ParcelStore.status(id: UUID): String? = parcels.single { it.id == id }.lastStatusText

    @Test
    fun aRefreshWhoseChecksEndWithinTheHoldEndsAsBefore() = runTest {
        val signed = signedIn()
        val (store, server) = signed.store to signed.server
        val t0 = testScheduler.currentTime
        server.queues = listOf(Check(shoes, shoesJob, t0, t0 + 1_500), Check(lamp, lampJob, t0 + 1_500, t0 + 3_000, news = false))

        assertEquals(ParcelStore.RefreshStart.Queued, store.refreshAll())
        assertTrue(store.refreshing)
        advanceTimeBy(4_700)
        assertTrue(store.refreshing)
        // The checks were followed meanwhile: the list read as the lamp's started and as it ended, the shoes' news with it.
        assertEquals(listOf(t0, t0 + 2_000, t0 + 4_000), server.listReads)
        assertEquals("Out for delivery", store.status(shoes))

        // Heard ended at 4.75 s: the refresh reads the list once more and says what it found, as it always has.
        advanceTimeBy(100)
        runCurrent()
        assertFalse(store.refreshing)
        assertEquals(ParcelStore.RefreshResult.Updated, store.refreshOutcome?.result)
        assertEquals(listOf(t0, t0 + 2_000, t0 + 4_000, t0 + 4_750), server.listReads)
        // The lamp's check showed, and counts with why it ran.
        assertEquals(listOf("parcel-checking-shown refresh", "parcel-checking-no-news refresh"), signed.counted)

        // Nothing more is asked once every check has ended.
        val asked = server.jobAsks.size
        advanceTimeBy(20_000)
        assertEquals(asked, server.jobAsks.size)
    }

    @Test
    fun aRefreshThatOutlivesTheHoldEndsStillCheckingAndTheFollowCarriesOn() = runTest {
        val signed = signedIn()
        val (store, server) = signed.store to signed.server
        val t0 = testScheduler.currentTime
        server.queues = listOf(Check(shoes, shoesJob, t0 + 500, t0 + 3_000), Check(lamp, lampJob, t0 + 3_000, t0 + 25_000))

        assertEquals(ParcelStore.RefreshStart.Queued, store.refreshAll())
        // The shoes' check started (read at 2 s), then ended as the lamp's started (one read at 4 s): their news shows
        // while the refresh still waits.
        advanceTimeBy(4_400)
        assertEquals(listOf(t0, t0 + 2_000, t0 + 4_000), server.listReads)
        assertEquals("Out for delivery", store.status(shoes))
        assertEquals(mapOf(lamp to ParcelCheck.Checking), store.parcelChecksFlow.value)
        assertTrue(store.refreshing)

        // 10 s after its checks were queued, the refresh ends as one that outlived its wait: still checking.
        advanceTimeBy(5_599)
        assertTrue(store.refreshing)
        advanceTimeBy(2)
        runCurrent()
        assertFalse(store.refreshing)
        assertEquals(ParcelStore.RefreshResult.StillChecking, store.refreshOutcome?.result)
        assertEquals(listOf(t0, t0 + 2_000, t0 + 4_000), server.listReads)

        // The lamp says it is still at it, and settles as its check ends: the follow reads the list at the next poll.
        advanceTimeBy(5_000)
        assertEquals(mapOf(lamp to ParcelCheck.Slow), store.parcelChecksFlow.value)
        assertEquals("In transit", store.status(lamp))
        advanceTimeBy(11_100)
        runCurrent()
        assertEquals(listOf(t0, t0 + 2_000, t0 + 4_000, t0 + 26_000), server.listReads)
        assertEquals("Out for delivery", store.status(lamp))
        assertEquals(emptyMap<UUID, ParcelCheck>(), store.parcelChecksFlow.value)
        assertEquals(
            listOf(
                "parcel-checking-shown refresh", "parcel-checking-news refresh",
                "parcel-checking-shown refresh", "parcel-checking-news refresh",
            ),
            signed.counted,
        )
        // Nothing more is asked once every check has ended.
        val asked = server.jobAsks.size
        advanceTimeBy(20_000)
        assertEquals(asked, server.jobAsks.size)
    }

    @Test
    fun aRefreshWithNothingDueEndsAtOnce() = runTest {
        val signed = signedIn()
        val (store, server) = signed.store to signed.server
        val t0 = testScheduler.currentTime
        server.queues = emptyList()

        assertEquals(ParcelStore.RefreshStart.Queued, store.refreshAll())
        runCurrent()
        assertFalse(store.refreshing)
        assertEquals(ParcelStore.RefreshResult.Unchanged, store.refreshOutcome?.result)
        assertEquals(t0, testScheduler.currentTime)
        assertEquals(listOf(t0, t0), server.listReads)
        advanceTimeBy(10_000)
        assertEquals(emptyList<Long>(), server.jobAsks)
    }

    @Test
    fun aFollowedCheckIsGivenUpTwoMinutesAfterTheRefresh() = runTest {
        val signed = signedIn()
        val (store, server) = signed.store to signed.server
        val t0 = testScheduler.currentTime
        server.queues = listOf(Check(shoes, shoesJob, t0 + 500, t0 + 300_000))

        store.refreshAll()
        advanceTimeBy(119_000)
        val asked = server.jobAsks.size
        advanceTimeBy(2_000)
        // One more poll at most, then none: the follow has given up.
        assertTrue(server.jobAsks.size <= asked + 1)
        val last = server.jobAsks.size
        advanceTimeBy(20_000)
        assertEquals(last, server.jobAsks.size)
        assertTrue(server.jobAsks.last() <= t0 + 120_000)
    }

    @Test
    fun aParcelsRefreshWaitsTenSecondsAtMostThenTheFollowCarriesOn() = runTest {
        val signed = signedIn()
        val (store, server) = signed.store to signed.server

        // Answered within the hold: the page hears it, the parcel read with its news.
        var t0 = testScheduler.currentTime
        server.queues = listOf(Check(shoes, shoesJob, t0 + 200, t0 + 2_000))
        val quick = async { runCatching { store.refresh(store.parcels.single { it.id == shoes }) } }
        advanceTimeBy(2_600)
        runCurrent()
        assertTrue(quick.isCompleted)
        assertTrue(quick.await().isSuccess)
        assertEquals("Out for delivery", store.status(shoes))

        // Still running after 10 s: the page's refresh ends as one that outlived its wait, and the lamp settles later.
        t0 = testScheduler.currentTime
        server.queues = listOf(Check(lamp, lampJob, t0 + 200, t0 + 15_000))
        val slow = async { runCatching { store.refresh(store.parcels.single { it.id == lamp }) } }
        advanceTimeBy(9_999)
        assertFalse(slow.isCompleted)
        advanceTimeBy(2)
        runCurrent()
        assertTrue(slow.isCompleted)
        assertTrue(slow.await().exceptionOrNull() is DeliveryApiError.RefreshTimeout)
        assertEquals("In transit", store.status(lamp))
        assertEquals(mapOf(lamp to ParcelCheck.Checking), store.parcelChecksFlow.value)
        val reads = server.listReads.size
        advanceTimeBy(6_100)
        runCurrent()
        assertEquals(reads + 1, server.listReads.size)
        assertEquals("Out for delivery", store.status(lamp))
    }
}
