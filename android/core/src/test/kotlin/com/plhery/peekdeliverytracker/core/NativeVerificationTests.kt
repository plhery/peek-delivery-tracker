package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.ApiJson
import java.io.IOException
import java.net.SocketTimeoutException
import java.security.MessageDigest
import java.time.Instant
import java.util.Base64
import kotlin.coroutines.cancellation.CancellationException
import kotlin.time.Duration
import kotlin.time.Duration.Companion.milliseconds
import kotlin.time.Duration.Companion.seconds
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.async
import kotlinx.coroutines.awaitAll
import kotlinx.coroutines.awaitCancellation
import kotlinx.coroutines.cancel
import kotlinx.coroutines.currentCoroutineContext
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.test.currentTime
import kotlinx.coroutines.test.runTest
import kotlinx.coroutines.withTimeout
import kotlinx.serialization.builtins.MapSerializer
import kotlinx.serialization.builtins.serializer
import org.junit.After
import org.junit.Assert.assertArrayEquals
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertSame
import org.junit.Assert.assertTrue
import org.junit.Assert.fail
import org.junit.Test

/**
 * NativeVerificationTests.swift. The server is a transport that answers as the Swift tests' actor does, and every wait
 * runs on the test's virtual clock. An `XCTFail` inside a closure is noted and fails the test once it has run, as
 * XCTest records it and lets the test go on.
 */
class NativeVerificationTests {
    private val failures = mutableListOf<String>()

    private fun xctFail(message: String) {
        synchronized(failures) { failures += message }
    }

    private fun <T> xctAssertEqual(actual: T, expected: T, what: String) {
        if (actual != expected) xctFail("$what: $actual is not $expected")
    }

    @After
    fun nothingUnexpectedHappened() {
        assertEquals(emptyList<String>(), failures)
    }

    private val base = "https://peek.example"

    private fun lookup(): HttpRequest =
        HttpRequest(url = base.appendingPath("api/public/parcels"), method = "POST", body = "{\"trackingNumber\":\"SYNTHETIC\"}".toByteArray())

    private val unsupported =
        NativeAttestProvider(supported = { false }, generateKey = { "unused" }, attest = { _, _ -> ByteArray(0) }, assert = { _, _ -> ByteArray(0) })

    private fun refresh(): HttpRequest = HttpRequest(url = base.appendingPath("api/sync"), method = "POST")

    private val registered: Map<String, NativeAttestRecord>
        get() = mapOf(base to NativeAttestRecord(keyId = "synthetic-key", appId = "android:com.plhery.peekdeliverytracker", registered = true))

    private val neverRegisters = NativeAttestProvider(
        supported = { true },
        generateKey = {
            xctFail("Unexpected new key")
            ""
        },
        attest = { _, _ ->
            xctFail("Unexpected registration")
            ByteArray(0)
        },
        assert = { _, _ ->
            xctFail("Unexpected assertion")
            ByteArray(0)
        },
    )

    private fun verification(
        provider: DeviceAttestation,
        present: TurnstilePresenter,
        records: Map<String, NativeAttestRecord> = emptyMap(),
        save: (Map<String, NativeAttestRecord>) -> Unit = {},
        now: () -> Instant = AppClock::now,
    ): NativeVerification = NativeVerification(provider, present, records, save, language = { AppLanguage.En }, now = now)

    private fun unexpectedCheck(message: String = "Unexpected browser check") = TurnstilePresenter {
        xctFail(message)
        ""
    }

    private fun sha256(text: String): List<Byte> = MessageDigest.getInstance("SHA-256").digest(text.toByteArray()).toList()

    private fun base64(text: String): String = Base64.getEncoder().encodeToString(text.toByteArray())

    @Test
    fun neverAttestsUnderAppAttestsAppId() = runTest {
        // The server offers App Attest's app ID and no Android one: no key is made, registered or asked to sign.
        val server = NativeTestServer(paid = false)
        val verifier = verification(neverRegisters, TurnstilePresenter { "synthetic-turnstile-token" })
        verifier.prepare(base, server.transport)
        assertEquals(201, verifier.send(lookup(), base, using = server.transport).statusCode)
        assertEquals(0, server.requests.count { it.path == "/api/public/native/challenge" })
        assertEquals("synthetic-proof", server.requests.last().header("X-Lookup-Proof"))
    }

    @Test
    fun freeBuildExchangesTokenThroughNativeTransportAndReusesProof() = runTest {
        val server = NativeTestServer()
        val verifier = verification(
            unsupported,
            TurnstilePresenter { url ->
                server.present(url)
                "synthetic-turnstile-token"
            },
        )
        val first = verifier.send(lookup(), base, using = server.transport)
        val second = verifier.send(lookup(), base, using = server.transport)
        assertEquals(201, first.statusCode)
        assertEquals(201, second.statusCode)
        val requests = server.requests
        assertEquals(1, requests.count { it.path == "/api/public/verification" })
        assertEquals(1, server.presented.size)
        assertArrayEquals(lookup().body, requests.last().body)
        assertEquals("1", requests.last().header("X-Native-Verification"))
        assertEquals("synthetic-proof", requests.last().header("X-Lookup-Proof"))
    }

    @Test
    fun cancellationDoesNotRetryOrExchangeToken() = runTest {
        val server = NativeTestServer()
        val verifier = verification(unsupported, TurnstilePresenter { throw CancellationException("The check was closed.") })
        try {
            verifier.send(lookup(), base, using = server.transport)
            fail("Expected cancellation")
        } catch (_: CancellationException) {
        }
        val requests = server.requests
        assertEquals(1, requests.count { it.path == "/api/public/parcels" })
        assertFalse(requests.any { it.path == "/api/public/verification" })
    }

    @Test
    fun disabledVerificationAndRateLimitsNeverPresent() = runTest {
        for (status in listOf(201, 429, 503)) {
            val server = NativeTestServer(initialStatus = status)
            val verifier = verification(unsupported, unexpectedCheck("Unexpected verification"))
            val result = verifier.send(lookup(), base, using = server.transport)
            assertEquals(status, result.statusCode)
            assertEquals(1, server.requests.size)
        }
    }

    @Test
    fun backgroundDetectionNeverPresentsWhileTyping() = runTest {
        val server = NativeTestServer()
        val verifier = verification(unsupported, unexpectedCheck("Unexpected check while typing"))
        try {
            verifier.send(lookup(), base, allowPresentation = false, using = server.transport)
            fail("Expected verification requirement")
        } catch (_: NativeVerificationFailed) {
        }
        assertFalse(server.requests.any { it.path == "/api/public/verification" })
    }

    @Test
    fun failedProofDoesNotLoop() = runTest {
        val server = NativeTestServer(rejectProof = true)
        val verifier = verification(unsupported, TurnstilePresenter { "token" })
        try {
            verifier.send(lookup(), base, using = server.transport)
            fail("Expected rejection")
        } catch (_: NativeVerificationFailed) {
        }
        assertEquals(2, server.requests.count { it.path == "/api/public/parcels" })
    }

    @Test
    fun paidBuildRegistersKeyAndSignsExactPayloadWithoutPresenting() = runTest {
        val server = NativeTestServer(paid = true)
        val provider = NativeAttestProvider(
            supported = { true },
            generateKey = { "synthetic-key" },
            attest = { key, hash ->
                xctAssertEqual(key, "synthetic-key", "attested key")
                xctAssertEqual(hash.toList(), sha256("synthetic-attestation-challenge"), "attested hash")
                "synthetic-attestation".toByteArray()
            },
            assert = { key, hash ->
                val request = HttpRequest(
                    url = "https://peek.example/api/public/parcels", method = "POST", body = "{\"trackingNumber\":\"SYNTHETIC\"}".toByteArray(),
                )
                xctAssertEqual(key, "synthetic-key", "asserted key")
                xctAssertEqual(hash.toList(), sha256(NativeVerification.payload(request, "synthetic-assertion-challenge")), "asserted hash")
                "synthetic-assertion".toByteArray()
            },
        )
        val verifier = verification(provider, unexpectedCheck())
        repeat(2) {
            val result = verifier.send(lookup(), base, using = server.transport)
            assertEquals(201, result.statusCode)
        }
        val requests = server.requests
        assertEquals(1, requests.count { it.path == "/api/public/native/verification" && it.method == "POST" })
        assertEquals(base64("synthetic-assertion"), requests.last().header("X-App-Attest-Assertion"))
        assertNull(requests.last().header("X-Lookup-Proof"))
    }

    @Test
    fun invalidKeyAfterReinstallIsRemovedBeforeFallback() = runTest {
        val server = NativeTestServer(paid = true)
        var removed = 0
        var assertions = 0
        val provider = NativeAttestProvider(
            supported = { true },
            generateKey = {
                xctFail("Unexpected new key during backoff")
                "new"
            },
            attest = { _, _ -> ByteArray(0) },
            assert = { _, _ ->
                assertions += 1
                if (assertions == 1) "synthetic-assertion".toByteArray() else throw DeviceAttestation.InvalidKey()
            },
        )
        val verifier = verification(
            provider, TurnstilePresenter { "token" },
            records = mapOf(base to NativeAttestRecord(keyId = "old", appId = "android:com.plhery.peekdeliverytracker", registered = true)),
            save = { records ->
                xctAssertEqual(records.isEmpty(), true, "records left")
                removed += 1
            },
        )
        // Populate the configuration, then invalidate the already registered key.
        verifier.send(lookup(), base, using = server.transport)
        val result = verifier.send(lookup(), base, using = server.transport)
        assertEquals(201, result.statusCode)
        assertEquals("Invalid key removed", 1, removed)
    }

    @Test
    fun appleOutageFallsBackAndConcurrentRequestsShareVerification() = runTest {
        val server = NativeTestServer(paid = true)
        val provider = NativeAttestProvider(
            supported = { true }, generateKey = { throw NativeVerificationFailed() }, attest = { _, _ -> ByteArray(0) }, assert = { _, _ -> ByteArray(0) },
        )
        val verifier = verification(
            provider,
            TurnstilePresenter { url ->
                server.present(url)
                "token"
            },
        )
        val first = async { verifier.send(lookup(), base, using = server.transport) }
        val second = async { verifier.send(lookup(), base, using = server.transport) }
        val results = awaitAll(first, second)
        assertTrue(results.all { it.statusCode == 201 })
        assertEquals(1, server.presented.size)
        assertEquals(1, server.maximumConcurrent)
    }

    // Android attestation's modes

    /** A key the phone's keystore attests, with Play Integrity's [token] where the build has one. */
    private class Attestation(private val token: String? = null, private val onPrepare: () -> Unit = {}) : DeviceAttestation {
        val prepared = mutableListOf<Long>()
        val attested = mutableListOf<Long?>()
        val outcomes = mutableListOf<Boolean>()
        var keys = 0

        override fun supported() = true

        override suspend fun generateKey(): String = "synthetic-key-${++keys}"

        override suspend fun prepare(playIntegrityProject: Long) {
            onPrepare()
            prepared += playIntegrityProject
        }

        override suspend fun attest(keyId: String, clientDataHash: ByteArray, playIntegrityProject: Long?): DeviceAttestation.Statement {
            attested += playIntegrityProject
            return DeviceAttestation.Statement("synthetic-attestation".toByteArray(), token)
        }

        override suspend fun assert(keyId: String, clientDataHash: ByteArray) = "synthetic-assertion".toByteArray()

        override fun registered(accepted: Boolean) {
            outcomes += accepted
        }
    }

    private fun HttpRequest.fields(): Map<String, String> = ApiJson.decodeFromString(MapSerializer(String.serializer(), String.serializer()), body!!.decodeToString())

    private val NativeTestServer.registrations get() = requests.filter { it.path == "/api/public/native/verification" && it.method == "POST" }

    @Test
    fun logModeRegistersTheKeyAtLaunchUnderItsAppIdAndSignsNothing() = runTest {
        val server = NativeTestServer(mode = "log")
        val provider = Attestation()
        var saved = emptyMap<String, NativeAttestRecord>()
        val verifier = verification(provider, TurnstilePresenter { "synthetic-turnstile-token" }, save = { saved = it })
        verifier.prepare(base, server.transport)
        // No token: the field is left out.
        assertEquals(
            mapOf("keyId" to "synthetic-key-1", "challenge" to "synthetic-attestation-challenge", "attestation" to base64("synthetic-attestation")),
            server.registrations.single().fields(),
        )
        assertEquals(mapOf(base to NativeAttestRecord(keyId = "synthetic-key-1", appId = "android:com.plhery.peekdeliverytracker", registered = true)), saved)
        assertEquals(listOf(true), provider.outcomes)
        assertEquals(listOf<Long?>(null), provider.attested)
        assertTrue(provider.prepared.isEmpty())

        // Lookups go through the browser check, as before.
        assertEquals(201, verifier.send(lookup(), base, using = server.transport).statusCode)
        assertTrue(server.requests.none { it.header("X-App-Attest-Assertion") != null })
        assertEquals(1, server.requests.count { it.path == "/api/public/native/challenge" })
        assertEquals("synthetic-proof", server.requests.last().header("X-Lookup-Proof"))
    }

    @Test
    fun thePlayBuildReadiesPlayIntegrityBeforeTheChallengeAndSendsItsToken() = runTest {
        val server = NativeTestServer(mode = "log", playIntegrityProject = "123456789012")
        var challengesBeforePrepare = -1
        val provider = Attestation(token = "synthetic.integrity-token") {
            challengesBeforePrepare = server.requests.count { it.path == "/api/public/native/challenge" }
        }
        verification(provider, unexpectedCheck()).prepare(base, server.transport)
        assertEquals(0, challengesBeforePrepare)
        assertEquals(listOf(123456789012L), provider.prepared)
        assertEquals(listOf<Long?>(123456789012L), provider.attested)
        assertEquals("synthetic.integrity-token", server.registrations.single().fields()["playIntegrity"])

        // A registered key readies nothing and registers nothing.
        val registeredProvider = Attestation(token = "unused")
        verification(registeredProvider, unexpectedCheck(), registered).prepare(base, server.transport)
        assertTrue(registeredProvider.prepared.isEmpty())
        assertEquals(1, server.registrations.size)
    }

    @Test
    fun aLookupDoesNotWaitOnTheRegistrationsPlayIntegrityToken() = runTest {
        val server = NativeTestServer(mode = "log", playIntegrityProject = "123456789012")
        val asked = CompletableDeferred<Unit>()
        val token = CompletableDeferred<String>()
        val provider = object : DeviceAttestation {
            override fun supported() = true
            override suspend fun generateKey() = "synthetic-key"
            override suspend fun attest(keyId: String, clientDataHash: ByteArray, playIntegrityProject: Long?): DeviceAttestation.Statement {
                asked.complete(Unit)
                return DeviceAttestation.Statement("synthetic-attestation".toByteArray(), token.await())
            }
            override suspend fun assert(keyId: String, clientDataHash: ByteArray) = "synthetic-assertion".toByteArray()
        }
        val verifier = verification(provider, TurnstilePresenter { "synthetic-turnstile-token" })
        val preparing = launch { verifier.prepare(base, server.transport) }
        asked.await()
        assertEquals(201, verifier.send(lookup(), base, using = server.transport).statusCode)
        assertTrue(preparing.isActive)
        token.complete("synthetic.integrity-token")
        preparing.join()
        assertEquals("synthetic.integrity-token", server.registrations.single().fields()["playIntegrity"])
    }

    @Test
    fun aRefusedOrUnreadableRegistrationDropsTheKeyAndLeavesTheBrowserCheck() = runTest {
        for (status in listOf(403, 400, 413)) {
            val server = NativeTestServer(mode = "log", registrationStatus = status)
            val provider = Attestation()
            var saved = emptyMap<String, NativeAttestRecord>()
            val verifier = verification(provider, TurnstilePresenter { "synthetic-turnstile-token" }, save = { saved = it })
            verifier.prepare(base, server.transport)
            assertEquals("status $status", emptyMap<String, NativeAttestRecord>(), saved)
            assertEquals("status $status", if (status == 403) listOf(false) else emptyList(), provider.outcomes)
            // Paused: the next launch's attempt waits 10 minutes.
            verifier.prepare(base, server.transport)
            assertEquals("status $status", 1, server.registrations.size)
            assertEquals("status $status", 201, verifier.send(lookup(), base, using = server.transport).statusCode)
            assertEquals("synthetic-proof", server.requests.last().header("X-Lookup-Proof"))
        }
    }

    @Test
    fun aLimitedOrUnavailableRegistrationKeepsTheKeyForLater() = runTest {
        for (status in listOf(429, 503)) {
            val server = NativeTestServer(mode = "log", registrationStatus = status)
            val provider = Attestation()
            var clock = Instant.parse("2026-01-01T12:00:00Z")
            var saved = emptyMap<String, NativeAttestRecord>()
            val verifier = verification(provider, unexpectedCheck(), save = { saved = it }, now = { clock })
            verifier.prepare(base, server.transport)
            assertEquals(mapOf(base to NativeAttestRecord(keyId = "synthetic-key-1", appId = "android:com.plhery.peekdeliverytracker", registered = false)), saved)
            assertTrue(provider.outcomes.isEmpty())
            verifier.prepare(base, server.transport)
            assertEquals(1, server.registrations.size)

            clock = clock.plusSeconds(601)
            server.registrationStatus = 204
            verifier.prepare(base, server.transport)
            assertEquals(1, provider.keys)
            assertEquals("synthetic-key-1", server.registrations.last().fields()["keyId"])
            assertEquals(true, saved[base]?.registered)
        }
    }

    /** Each instance is a launch: the pauses it keeps are what the last one saved. */
    @Test
    fun aLimitedRegistrationWaitsAsLongAsTheServerSaysEvenAcrossLaunches() = runTest {
        val server = NativeTestServer(mode = "log", registrationStatus = 429, registrationRetryAfter = "3600")
        var clock = Instant.parse("2026-01-01T12:00:00Z")
        var records = emptyMap<String, NativeAttestRecord>()
        var pauses = emptyMap<String, Instant>()
        fun launch() = NativeVerification(
            Attestation(), unexpectedCheck(), records, { records = it }, language = { AppLanguage.En }, now = { clock },
            pauses = pauses, savePauses = { pauses = it },
        )
        launch().prepare(base, server.transport)
        assertEquals(mapOf(base to clock.plusSeconds(3600)), pauses)
        // Past the 10 minutes, within the hour the server asked for: nothing is asked.
        clock = clock.plusSeconds(601)
        launch().prepare(base, server.transport)
        assertEquals(1, server.registrations.size)
        clock = clock.plusSeconds(3000)
        server.registrationStatus = 204
        launch().prepare(base, server.transport)
        assertEquals(2, server.registrations.size)
        assertEquals(true, records[base]?.registered)
        assertEquals(emptyMap<String, Instant>(), pauses)
    }

    @Test
    fun aKeyPastItsAllowanceIsKeptAndThatKindGoesUnsignedUntilRetryAfter() = runTest {
        val server = NativeTestServer(paid = true, refuseAssertions = true, refusal = "limited", retryAfter = "3600")
        var clock = Instant.now()
        val verifier = verification(signs, TurnstilePresenter { "synthetic-turnstile-token" }, registered, save = { xctFail("Unexpected key change") }, now = { clock })
        verifier.prepare(base, server.transport)
        assertEquals(201, verifier.send(lookup(), base, using = server.transport).statusCode)
        val lookups = { server.requests.filter { it.path == "/api/public/parcels" } }
        // Signed once, then straight to the browser check, with no signed retry.
        assertEquals(listOf(true, false), lookups().map { it.header("X-App-Attest-Assertion") != null })
        assertEquals(1, server.requests.count { it.path == "/api/public/verification" })

        // Lookups go unsigned, with the proof; detections are still signed.
        assertEquals(201, verifier.send(lookup(), base, using = server.transport).statusCode)
        assertNull(lookups().last().header("X-App-Attest-Assertion"))
        val detection = HttpRequest(url = base.appendingPath("api/public/detect"), method = "POST", body = "{\"trackingNumber\":\"SYNTHETIC\"}".toByteArray())
        assertEquals(201, verifier.send(detection, base, using = server.transport).statusCode)
        assertEquals(base64("synthetic-assertion"), server.requests.last().header("X-App-Attest-Assertion"))

        clock = clock.plusSeconds(3601)
        verifier.send(lookup(), base, using = server.transport)
        assertEquals(base64("synthetic-assertion"), lookups()[3].header("X-App-Attest-Assertion"))
    }

    @Test
    fun aServerNoLongerEnforcingKeepsTheKeyAndIsAskedItsConfigurationAgain() = runTest {
        val server = NativeTestServer(paid = true, refuseAssertions = true, refusal = "mode")
        val verifier = verification(signs, TurnstilePresenter { "synthetic-turnstile-token" }, registered, save = { xctFail("Unexpected key change") })
        verifier.prepare(base, server.transport)
        assertEquals(201, verifier.send(lookup(), base, using = server.transport).statusCode)
        assertEquals(1, server.requests.count { it.header("X-App-Attest-Assertion") != null })
        assertEquals(2, server.requests.count { it.path == "/api/public/native/verification" && it.method == "GET" })
        assertEquals("synthetic-proof", server.requests.last().header("X-Lookup-Proof"))
    }

    @Test
    fun aRefusedKeySignsOnceMoreThenIsDroppedForTheBrowserCheck() = runTest {
        val server = NativeTestServer(paid = true, refuseAssertions = true)
        var saved: Map<String, NativeAttestRecord>? = null
        val verifier = verification(signs, TurnstilePresenter { "synthetic-turnstile-token" }, registered, save = { saved = it })
        verifier.prepare(base, server.transport)
        assertEquals(201, verifier.send(lookup(), base, using = server.transport).statusCode)
        assertEquals(2, server.requests.count { it.header("X-App-Attest-Assertion") != null })
        assertEquals(emptyMap<String, NativeAttestRecord>(), saved)
        assertEquals("synthetic-proof", server.requests.last().header("X-Lookup-Proof"))
    }

    // Signed-in requests

    @Test
    fun signedInRequestSignsItsEmptyBodyWithTheRegisteredKey() = runTest {
        val server = NativeTestServer(paid = true, initialStatus = 202)
        val expected = sha256(NativeVerification.payload(refresh(), "synthetic-assertion-challenge"))
        val provider = NativeAttestProvider(
            supported = { true },
            generateKey = {
                xctFail("Unexpected new key")
                ""
            },
            attest = { _, _ ->
                xctFail("Unexpected registration")
                ByteArray(0)
            },
            assert = { key, hash ->
                xctAssertEqual(key, "synthetic-key", "asserted key")
                xctAssertEqual(hash.toList(), expected, "asserted hash")
                "synthetic-assertion".toByteArray()
            },
        )
        val verifier = verification(provider, unexpectedCheck(), registered, save = { xctFail("Unexpected key change") })
        val result = verifier.sendSignedIn(refresh(), base, using = server.transport)
        assertEquals(201, result.statusCode)
        val sent = server.requests.filter { it.path == "/api/sync" }
        assertEquals(1, sent.size)
        assertEquals("synthetic-key", sent.first().header("X-App-Attest-Key-Id"))
        assertEquals("synthetic-assertion-challenge", sent.first().header("X-App-Attest-Challenge"))
        assertEquals(base64("synthetic-assertion"), sent.first().header("X-App-Attest-Assertion"))
        assertEquals("1", sent.first().header("X-Native-Verification"))
        assertNull(sent.first().body)
    }

    @Test
    fun signedInRequestGoesUnsignedWhenThisInstallationCannotSign() = runTest {
        val unregistered = mapOf(base to NativeAttestRecord(keyId = "synthetic-key", appId = "android:com.plhery.peekdeliverytracker", registered = false))
        val otherApp = mapOf(base to NativeAttestRecord(keyId = "synthetic-key", appId = "android:com.example.other", registered = true))
        val cases = listOf(
            Triple(unsupported, registered, true), Triple(neverRegisters, emptyMap<String, NativeAttestRecord>(), true), Triple(neverRegisters, unregistered, true),
            Triple(neverRegisters, otherApp, true), Triple(neverRegisters, registered, false),
        )
        for ((provider, records, paid) in cases) {
            val server = NativeTestServer(paid = paid, initialStatus = 202)
            val verifier = verification(provider, unexpectedCheck(), records, save = { xctFail("Unexpected key change") })
            val result = verifier.sendSignedIn(refresh(), base, using = server.transport)
            assertEquals(202, result.statusCode)
            val requests = server.requests
            assertEquals(1, requests.count { it.path == "/api/sync" })
            assertNull(requests.last().header("X-App-Attest-Assertion"))
            assertEquals("1", requests.last().header("X-Native-Verification"))
            assertFalse(requests.any { it.path == "/api/public/native/challenge" })
            assertFalse(requests.any { it.path == "/api/public/native/verification" && it.method == "POST" })
        }
    }

    /** Adapted: the test's virtual clock measures the wait, where Swift reads a ContinuousClock. */
    @OptIn(ExperimentalCoroutinesApi::class)
    @Test
    fun slowChallengeSendsSignedInRequestUnsignedOnTime() = runTest {
        val server = NativeTestServer(paid = true, initialStatus = 202, challengeDelay = 3.seconds)
        val provider = NativeAttestProvider(supported = { true }, generateKey = { "" }, attest = { _, _ -> ByteArray(0) }, assert = { _, _ -> "late".toByteArray() })
        val verifier = verification(provider, unexpectedCheck(), registered)
        val started = currentTime
        val result = verifier.sendSignedIn(refresh(), base, limit = 200.milliseconds, using = server.transport)
        assertTrue(currentTime - started < 2_000)
        assertEquals(202, result.statusCode)
        assertNull(server.requests.last { it.path == "/api/sync" }.header("X-App-Attest-Assertion"))
    }

    @Test
    fun challengeFailureSendsSignedInRequestsUnsignedAndBacksOff() = runTest {
        val server = NativeTestServer(paid = true, initialStatus = 202, challengeStatus = 503)
        val provider = NativeAttestProvider(
            supported = { true },
            generateKey = { "" },
            attest = { _, _ -> ByteArray(0) },
            assert = { _, _ ->
                xctFail("Unexpected assertion")
                ByteArray(0)
            },
        )
        val verifier = verification(provider, unexpectedCheck(), registered, save = { xctFail("Unexpected key change") })
        repeat(2) {
            val result = verifier.sendSignedIn(refresh(), base, using = server.transport)
            assertEquals(202, result.statusCode)
        }
        val requests = server.requests
        assertEquals(1, requests.count { it.path == "/api/public/native/challenge" })
        assertTrue(requests.filter { it.path == "/api/sync" }.all { it.header("X-App-Attest-Assertion") == null })
    }

    @Test
    fun refusedSignedInRequestIsSignedAgainOnceThenDropsTheKey() = runTest {
        val server = NativeTestServer(paid = true, refuseAssertions = true)
        var assertions = 0
        var removed = 0
        val provider = NativeAttestProvider(
            supported = { true },
            generateKey = {
                xctFail("Unexpected new key")
                ""
            },
            attest = { _, _ -> ByteArray(0) },
            assert = { _, _ ->
                assertions += 1
                "synthetic-assertion-$assertions".toByteArray()
            },
        )
        val verifier = verification(
            provider, unexpectedCheck(), registered,
            save = { records ->
                xctAssertEqual(records.isEmpty(), true, "records left")
                removed += 1
            },
        )
        val result = verifier.sendSignedIn(refresh(), base, using = server.transport)
        assertEquals(403, result.statusCode)
        assertEquals("Refused key removed", 1, removed)
        assertEquals(
            listOf("synthetic-assertion-1", "synthetic-assertion-2").map(::base64),
            server.requests.filter { it.path == "/api/sync" }.mapNotNull { it.header("X-App-Attest-Assertion") },
        )
        assertTrue(server.presented.isEmpty())
    }

    @Test
    fun concurrentSignedInRequestsReachTheServerInSigningOrder() = runTest {
        val server = NativeTestServer(paid = true, initialStatus = 202)
        val provider = NativeAttestProvider(
            supported = { true }, generateKey = { "" }, attest = { _, _ -> ByteArray(0) }, assert = { _, _ -> "synthetic-assertion".toByteArray() },
        )
        val verifier = verification(provider, unexpectedCheck(), registered)
        val first = async { verifier.sendSignedIn(refresh(), base, using = server.transport) }
        val second = async { verifier.sendSignedIn(refresh(), base, using = server.transport) }
        val results = awaitAll(first, second)
        assertEquals(listOf(201, 201), results.map { it.statusCode })
        assertEquals(1, server.maximumConcurrent)
    }

    // Cancelled requests

    /** The provider of a build whose key is registered: it signs whatever it is given. */
    private val signs = NativeAttestProvider(
        supported = { true },
        generateKey = {
            xctFail("Unexpected new key")
            ""
        },
        attest = { _, _ ->
            xctFail("Unexpected registration")
            ByteArray(0)
        },
        assert = { _, _ -> "synthetic-assertion".toByteArray() },
    )

    /** Adapted: the transport ends in a CancellationException, as HttpTransport's cancelled call does, for URLError.cancelled. */
    @Test
    fun cancelledLookupLeavesAppAttestOn() = runTest {
        val server = NativeTestServer(paid = true)
        val verifier = verification(signs, unexpectedCheck(), registered)
        var cancelChallenge = false
        // HttpTransport ends a cancelled call with a CancellationException, where URLSession throws URLError.cancelled.
        val send = HttpTransport { request ->
            if (request.path == "/api/public/native/challenge" && cancelChallenge) {
                cancelChallenge = false
                throw CancellationException("The call was cancelled.")
            }
            server.transport.data(request)
        }
        // Cancelled first while signing after the server asked, then while signing ahead of it.
        repeat(2) {
            cancelChallenge = true
            try {
                verifier.send(lookup(), base, using = send)
                fail("Expected cancellation")
            } catch (_: CancellationException) {
            }
            val result = verifier.send(lookup(), base, using = send)
            assertEquals(201, result.statusCode)
        }
        assertFalse(server.requests.any { it.path == "/api/public/verification" })
    }

    /** Adapted: `prepare` is given its transport, so one that never answers stands for the URLProtocol holding URLSession's. */
    @Test
    fun cancelledPreparationLeavesAppAttestOn() = runTest {
        val base = "https://prepare.peek.example"
        val started = CompletableDeferred<Unit>()
        // A request to the preparation host that never gets an answer.
        val held = HttpTransport {
            started.complete(Unit)
            awaitCancellation()
        }
        val server = NativeTestServer(paid = true)
        val verifier = verification(
            signs, unexpectedCheck(),
            records = mapOf(base to NativeAttestRecord(keyId = "synthetic-key", appId = "android:com.plhery.peekdeliverytracker", registered = true)),
        )
        val preparing = launch { verifier.prepare(base, held) }
        withTimeout(2.seconds) { started.await() }
        preparing.cancel()
        preparing.join()
        val request = HttpRequest(url = base.appendingPath("api/public/parcels"), method = "POST", body = lookup().body)
        val result = verifier.send(request, base, using = server.transport)
        assertEquals(201, result.statusCode)
    }

    // Android-only

    /**
     * Once its coroutine is cancelled, a call may end in an error of its own rather than a CancellationException (the
     * IOException OkHttp ends a cancelled call with): App Attest stays on all the same.
     */
    @Test
    fun aCancellationEndingInAnotherErrorLeavesAppAttestOn() = runTest {
        val server = NativeTestServer(paid = true)
        val verifier = verification(signs, unexpectedCheck(), registered)
        var cancelAt: String? = null
        val send = HttpTransport { request ->
            if (request.path == cancelAt) {
                cancelAt = null
                currentCoroutineContext().cancel()
                throw IOException("Canceled")
            }
            server.transport.data(request)
        }
        // Cancelled while preparing, then while signing after the server asked, then while signing ahead of it.
        cancelAt = "/api/public/native/verification"
        launch { verifier.prepare(base, send) }.join()
        repeat(2) {
            cancelAt = "/api/public/native/challenge"
            launch {
                verifier.send(lookup(), base, using = send)
                xctFail("Expected cancellation")
            }.join()
            assertEquals(201, verifier.send(lookup(), base, using = send).statusCode)
        }
        assertFalse(server.requests.any { it.path == "/api/public/verification" })
    }

    /**
     * A line that fails while signing says nothing of the key: the reader hears of the line, no browser check opens on
     * it, and the next lookup is signed.
     */
    @Test
    fun aLineThatFailsWhileSigningLeavesAppAttestOn() = runTest {
        for (failure in listOf(SocketTimeoutException("timeout"), IOException("Unable to resolve host"), ServerDown(unanswered = true))) {
            val server = NativeTestServer(paid = true)
            val verifier = verification(signs, unexpectedCheck(), registered, save = { xctFail("Unexpected key change") })
            var failChallenge = true
            val send = HttpTransport { request ->
                if (request.path == "/api/public/native/challenge" && failChallenge) {
                    failChallenge = false
                    throw failure
                }
                server.transport.data(request)
            }
            try {
                verifier.send(lookup(), base, using = send)
                fail("Expected the line's failure")
            } catch (error: Exception) {
                assertSame(failure, error)
            }
            // Then while signing ahead of the server's question, with and without an account.
            failChallenge = true
            assertEquals(201, verifier.send(lookup(), base, using = send).statusCode)
            failChallenge = true
            verifier.sendSignedIn(refresh(), base, using = send)
            assertEquals(201, verifier.send(lookup(), base, using = send).statusCode)
            assertFalse(server.requests.any { it.path == "/api/public/verification" })
        }
    }

    /** Cancelled while it registers the key, preparation leaves that to the next lookup, which attests. */
    @Test
    fun aPreparationCancelledWhileRegisteringLeavesAppAttestOn() = runTest {
        val server = NativeTestServer(paid = true, challengeDelay = 1.seconds)
        val provider = NativeAttestProvider(
            supported = { true }, generateKey = { "synthetic-key" }, attest = { _, _ -> "synthetic-attestation".toByteArray() },
            assert = { _, _ -> "synthetic-assertion".toByteArray() },
        )
        val verifier = verification(provider, unexpectedCheck())
        val preparing = launch { verifier.prepare(base, server.transport) }
        delay(500.milliseconds)
        preparing.cancel()
        preparing.join()

        val result = verifier.send(lookup(), base, using = server.transport)
        assertEquals(201, result.statusCode)
        assertEquals(base64("synthetic-assertion"), server.requests.last().header("X-App-Attest-Assertion"))
        assertTrue(server.presented.isEmpty())
    }

    /** A save that throws keeps the records in memory, as Swift's `try?` does, and lets the signing lock go. */
    @OptIn(ExperimentalCoroutinesApi::class)
    @Test
    fun aSaveThatFailsNeitherHoldsTheLockNorStopsTheRequest() = runTest(timeout = 10.seconds) {
        val server = NativeTestServer(paid = true, initialStatus = 202)
        val provider = NativeAttestProvider(
            supported = { true }, generateKey = { "synthetic-key" }, attest = { _, _ -> ByteArray(0) }, assert = { _, _ -> throw DeviceAttestation.InvalidKey() },
        )
        var saves = 0
        val verifier = verification(
            provider, unexpectedCheck(), registered,
            save = {
                saves += 1
                throw IOException("The keychain is unavailable.")
            },
        )
        val started = currentTime
        assertEquals(202, verifier.sendSignedIn(refresh(), base, using = server.transport).statusCode)
        assertTrue(currentTime - started < 2_000)
        assertEquals(1, saves)
        assertEquals(202, verifier.send(lookup(), base, using = server.transport).statusCode)
        // A lock still held would keep the next signer waiting until the two-second deadline.
        val again = currentTime
        assertEquals(202, verifier.sendSignedIn(refresh(), base, using = server.transport).statusCode)
        assertTrue(currentTime - again < 2_000)
        assertEquals(1, server.requests.count { it.path == "/api/public/native/challenge" })
        assertTrue(server.requests.none { it.header("X-App-Attest-Assertion") != null })
    }

    /** An answer that cannot be read leaves no trace of itself in the error, which may reach a log. */
    @Test
    fun anUnreadableProofQuotesNoneOfIt() = runTest {
        val secret = "synthetic-secret-proof"
        val transport = HttpTransport { request ->
            when (request.path) {
                "/api/public/native/verification" -> HttpResponse(200, body = """{"androidAttestAppId":null,"turnstile":true}""".toByteArray())
                "/api/public/verification" -> HttpResponse(200, body = """{"proof":"$secret","expiresAt":"soon"}""".toByteArray())
                else -> HttpResponse(403, mapOf("X-Lookup-Verification" to "required"))
            }
        }
        try {
            verification(unsupported, TurnstilePresenter { "synthetic-turnstile-token" }).send(lookup(), base, using = transport)
            fail("Expected a decoding error")
        } catch (error: DecodingError) {
            assertNull(error.cause)
            assertFalse(error.stackTraceToString().contains(secret))
        }
    }

    /** The keychain item is read as KeychainStore reads it, with JSONDecoder.deliveryTracker. */
    @Test
    fun keyRecordsAreReadAsTheKeychainStoreReadsThem() {
        val record = NativeAttestRecord(keyId = "synthetic-key", appId = "TESTTEAM01.com.example.Peek", registered = true)
        val cases = listOf(
            """{"https://peek.example":{"keyID":"synthetic-key","appID":"TESTTEAM01.com.example.Peek","registered":true}}""" to mapOf(base to record),
            """{"https://peek_example":{"keyID":"synthetic-key","appID":"TESTTEAM01.com.example.Peek","registered":true}}""" to
                mapOf("https://peek_example" to record),
            """{"https://peek.example":{"key_id":"synthetic-key","app_id":"TESTTEAM01.com.example.Peek","registered":true}}""" to emptyMap(),
            """{"https://peek.example":{"keyID":"synthetic-key","appID":"TESTTEAM01.com.example.Peek","registered":"true"}}""" to emptyMap(),
            "garbage" to emptyMap(),
        )
        for ((saved, expected) in cases) {
            val persistence = MemorySessionPersistence().apply { data = saved.toByteArray() }
            assertEquals(saved, expected, NativeVerification.savedRecords(persistence))
        }
    }

    /** What the WebView's message listener gives `answer`: the body the page's handler forwards, as WebKit would give it. */
    @Test
    fun theBrowserChecksMessagesReadAsWebKitGivesThem() {
        val page = "https://peek.example/api/public/native/turnstile?language=en"
        fun answer(message: String?, frameUrl: String? = page, isMainFrame: Boolean = true, host: String = "peek.example") =
            NativeTurnstilePresenter.answer(page, isMainFrame, "https", host, frameUrl, NativeTurnstilePresenter.body(message))

        assertEquals(mapOf("type" to "token", "token" to "abc"), NativeTurnstilePresenter.body("""{"type":"token","token":"abc"}"""))
        assertEquals(NativeTurnstilePresenter.Answer.Token("abc"), answer("""{"type":"token","token":"abc"}"""))
        // `send('error')` posts no token, which JSON.stringify leaves out.
        assertEquals(NativeTurnstilePresenter.Answer.Failed, answer("""{"type":"error"}"""))
        for (message in listOf("""{"type":"token","token":12}""", """{"type":"token","token":""}""", """{"type":"token"}""", "\"token\"", "[1]", "garbage", null)) {
            assertNull(message, answer(message))
        }
        // The frame's URL is the WebView's: nil, or another page's, is ignored, as is a frame or an origin not the page's.
        assertNull(answer("""{"type":"token","token":"abc"}""", frameUrl = null))
        assertNull(answer("""{"type":"token","token":"abc"}""", frameUrl = "https://peek.example/elsewhere"))
        assertNull(answer("""{"type":"token","token":"abc"}""", isMainFrame = false))
        assertNull(answer("""{"type":"token","token":"abc"}""", host = "challenges.cloudflare.com"))
    }
}

/** The Swift tests' `NativeTestServer` actor. Every request takes 10 ms, a challenge `challengeDelay` more. */
private class NativeTestServer(
    /** Android attestation enforced: lookups are signed. */
    private val paid: Boolean = false,
    private val initialStatus: Int = 403,
    private val rejectProof: Boolean = false,
    private val refuseAssertions: Boolean = false,
    private val challengeStatus: Int = 200,
    private val challengeDelay: Duration = Duration.ZERO,
    /** `androidAttestation.mode`, null where Android attestation is off. */
    private val mode: String? = if (paid) "enforce" else null,
    private val playIntegrityProject: String? = null,
    var registrationStatus: Int = 204,
    /** The `X-Native-Assertion` a refused signed request gets, and its `Retry-After`. */
    private val refusal: String = "refused",
    private val retryAfter: String? = null,
    /** The `Retry-After` a registration that isn't accepted gets. */
    private val registrationRetryAfter: String? = null,
) {
    val requests = mutableListOf<HttpRequest>()
    val presented = mutableListOf<String>()
    var maximumConcurrent = 0
    private var concurrent = 0

    val transport = HttpTransport { send(it) }

    fun present(url: String) {
        presented += url
    }

    private suspend fun send(request: HttpRequest): HttpResponse {
        requests += request
        concurrent += 1
        maximumConcurrent = maxOf(concurrent, maximumConcurrent)
        try {
            delay(10.milliseconds)
            var status = 200
            var body = "{}"
            val headers = mutableMapOf<String, String>()
            when (request.path) {
                "/api/public/native/verification" ->
                    if (request.method == "POST") {
                        status = registrationStatus
                        if (status == 403) headers["X-Lookup-Verification"] = "required"
                        if (status !in 200 until 300) registrationRetryAfter?.let { headers["Retry-After"] = it }
                    } else {
                        val appId = "\"android:com.plhery.peekdeliverytracker\""
                        val project = playIntegrityProject?.let { "\"$it\"" } ?: "null"
                        val attestation = mode?.let { """{"mode":"$it","appId":$appId,"playIntegrityCloudProjectNumber":$project}""" } ?: "null"
                        body = """{"appAttestAppId":"TESTTEAM01.com.example.Peek","androidAttestAppId":${if (paid) appId else "null"},""" +
                            """"androidAttestation":$attestation,"turnstile":true}"""
                    }
                "/api/public/native/challenge" -> {
                    delay(challengeDelay)
                    status = challengeStatus
                    val sent = ApiJson.decodeFromString(MapSerializer(String.serializer(), String.serializer()), request.body!!.decodeToString())
                    body = """{"challenge":"synthetic-${sent["purpose"]}-challenge"}"""
                }
                "/api/public/verification" -> body = """{"proof":"synthetic-proof","expiresAt":${Instant.now().plusSeconds(900).toEpochMilli()}}"""
                else -> {
                    val signed = !refuseAssertions && request.header("X-App-Attest-Assertion") != null
                    val proven = !rejectProof && request.header("X-Lookup-Proof") != null
                    status = if (signed || proven) 201 else initialStatus
                    if (status == 403) headers["X-Lookup-Verification"] = "required"
                    if (status == 403 && request.header("X-App-Attest-Assertion") != null) {
                        headers["X-Native-Assertion"] = refusal
                        retryAfter?.let { headers["Retry-After"] = it }
                    }
                }
            }
            return HttpResponse(status, headers, body.toByteArray())
        } finally {
            concurrent -= 1
        }
    }
}
