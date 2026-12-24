package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.OpeningCheck
import com.plhery.peekdeliverytracker.core.api.PackageListResponse
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.SyncJobListResponse
import com.plhery.peekdeliverytracker.core.api.SyncJobResponse
import com.plhery.peekdeliverytracker.core.api.SyncJobStatus
import com.plhery.peekdeliverytracker.core.api.SyncStatus
import java.time.Instant
import java.util.UUID
import kotlinx.coroutines.test.TestScope
import kotlinx.coroutines.test.advanceTimeBy
import kotlinx.coroutines.test.runCurrent
import kotlinx.coroutines.test.runTest
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * The checks an opening brought forward, as the store follows them: the list's `checking` asked after every 2 s, the
 * list read again once one ends, its parcel's mark set and counted, and nothing of it kept in the saved list.
 */
class ParcelCheckStoreTests {
    private val configuration = AppConfiguration(
        mode = AppConfiguration.Mode.Api, apiBaseUrl = "https://checks.test", supabaseUrl = "https://checks.test", supabasePublishableKey = "public",
        googleAuthEnabled = false, appleAuthEnabled = false, emailOtpEnabled = true, appGroupIdentifier = "checks.test",
    )
    private val start = Instant.parse("2026-12-12T09:00:00Z")
    private val accountId = UUID.randomUUID()
    private val parcelId = UUID.randomUUID()
    private val jobId = UUID.randomUUID()

    /** The account's side: its parcel, the check under way until `answered`, and the job asked after. */
    private inner class Server(private val clock: () -> Instant) {
        var answered = false
        var queued = false
        var failing = false
        val jobAsks = mutableListOf<String>()
        var listReads = 0

        private fun parcel() = Parcel(
            id = parcelId, trackingNumber = "TESTPARCEL678", label = "Synthetic parcel", carrier = CarrierId.Dhl,
            createdAt = "2026-12-01T08:00:00Z", syncStatus = SyncStatus.Ok, notificationsMuted = false,
            checkingSince = if (answered) null else "2026-12-12T09:00:00Z",
            checkingQueued = if (queued) true else null,
            checkedAt = if (answered) "2026-12-12T09:00:03Z" else "2026-12-12T07:00:00Z",
            lastSyncedAt = if (answered) "2026-12-12T09:00:03Z" else "2026-12-12T07:00:00Z",
            newsAt = if (answered) "2026-12-12T09:00:03Z" else "2026-12-11T18:00:00Z",
        )

        suspend fun answer(request: HttpRequest): HttpResponse = when (request.path) {
            "/api/packages" -> {
                listReads += 1
                val list = PackageListResponse(listOf(parcel()), checking = if (answered) null else listOf(OpeningCheck(parcelId, jobId)))
                jsonResponse(200, JsonEncoder.deliveryTracker.encode(PackageListResponse.serializer(), list).decodeToString())
            }
            "/api/sync/jobs" -> {
                jobAsks += request.url.substringAfter("ids=")
                if (failing) {
                    jsonResponse(500, """{"error":"unavailable"}""")
                } else {
                    val job = SyncJobResponse(
                        jobId, if (answered) SyncJobStatus.Succeeded else if (queued) SyncJobStatus.Queued else SyncJobStatus.Running,
                        parcelId, requestedAt = DateParser.isoString(clock()),
                    )
                    jsonResponse(200, JsonEncoder.deliveryTracker.encode(SyncJobListResponse.serializer(), SyncJobListResponse(listOf(job))).decodeToString())
                }
            }
            else -> jsonResponse(404, """{"error":"not_found"}""")
        }
    }

    private class Signed(val store: ParcelStore, val server: Server, val counted: List<String>, val files: MemoryParcelCacheFiles)

    private suspend fun TestScope.signedIn(): Signed {
        val clock = { start.plusMillis(testScheduler.currentTime) }
        val server = Server(clock)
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
        val files = MemoryParcelCacheFiles()
        val store = testParcelStore(
            configuration, session, transport, backgroundScope, cacheFiles = files, now = clock,
            analytics = { event, _ -> if (event.startsWith("parcel-checking")) counted += event },
        )
        return Signed(store, server, counted, files)
    }

    @Test
    fun aCheckShowsAtOnceIsFollowedAndEndsWithItsNews() = runTest {
        val signed = signedIn()
        signed.store.load()
        assertEquals(mapOf(parcelId to ParcelCheck.Checking), signed.store.parcelChecksFlow.value)
        assertEquals(listOf("parcel-checking-shown"), signed.counted)

        advanceTimeBy(2_001)
        assertEquals(listOf(jobId.uuidString), signed.server.jobAsks)
        assertEquals(1, signed.server.listReads)

        signed.server.answered = true
        advanceTimeBy(2_000)
        runCurrent()
        assertEquals(2, signed.server.listReads)
        assertEquals(emptyMap<UUID, ParcelCheck>(), signed.store.parcelChecksFlow.value)
        assertEquals(listOf("parcel-checking-shown", "parcel-checking-news"), signed.counted)

        // Nothing more is asked once the check has ended.
        advanceTimeBy(10_000)
        assertEquals(2, signed.server.jobAsks.size)
    }

    @Test
    fun aCheckNobodyAnswersIsGivenUpAfter45Seconds() = runTest {
        val signed = signedIn()
        signed.store.load()
        advanceTimeBy(10_001)
        assertEquals(mapOf(parcelId to ParcelCheck.Slow), signed.store.parcelChecksFlow.value)
        advanceTimeBy(35_000)
        runCurrent()
        assertEquals(mapOf(parcelId to ParcelCheck.Failed), signed.store.parcelChecksFlow.value)
        assertEquals(listOf("parcel-checking-shown", "parcel-checking-no-answer"), signed.counted)
        val asked = signed.server.jobAsks.size
        assertTrue(asked in 20..23)
        advanceTimeBy(10_000)
        assertEquals(asked, signed.server.jobAsks.size)
    }

    @Test
    fun aCheckInTheQueueIsFollowedForThreeMinutesAndReadAgainAsItStarts() = runTest {
        val signed = signedIn()
        signed.server.queued = true
        signed.store.load()
        advanceTimeBy(100_001)
        assertEquals(mapOf(parcelId to ParcelCheck.Slow), signed.store.parcelChecksFlow.value)
        val reads = signed.server.listReads

        signed.server.queued = false
        advanceTimeBy(2_000)
        runCurrent()
        assertEquals(reads + 1, signed.server.listReads)
        advanceTimeBy(40_000)
        assertEquals(mapOf(parcelId to ParcelCheck.Slow), signed.store.parcelChecksFlow.value)
        signed.server.answered = true
        advanceTimeBy(2_000)
        runCurrent()
        assertEquals(emptyMap<UUID, ParcelCheck>(), signed.store.parcelChecksFlow.value)
        assertEquals(listOf("parcel-checking-shown", "parcel-checking-news"), signed.counted)
    }

    @Test
    fun anErrorStopsFollowingTheCheck() = runTest {
        val signed = signedIn()
        signed.server.failing = true
        signed.store.load()
        advanceTimeBy(10_000)
        assertEquals(1, signed.server.jobAsks.size)
        assertEquals(1, signed.server.listReads)
    }

    @Test
    fun theSavedListKeepsNoCheck() = runTest {
        val signed = signedIn()
        signed.store.load()
        val saved = ParcelCache(signed.files).load(accountId)
        assertNull(saved?.single()?.checkingSince)
        assertFalse(signed.files.read(accountId)!!.decodeToString().contains("checking"))
    }
}
