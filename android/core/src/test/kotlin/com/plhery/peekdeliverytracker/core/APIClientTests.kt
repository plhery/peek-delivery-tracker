package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.CreatePackageRequest
import com.plhery.peekdeliverytracker.core.api.NativePushTransport
import com.plhery.peekdeliverytracker.core.api.NumberRefusalRequest
import com.plhery.peekdeliverytracker.core.api.ParcelFeedbackRequest
import com.plhery.peekdeliverytracker.core.api.ParcelFeedbackRequestApp
import com.plhery.peekdeliverytracker.core.api.ParcelFeedbackRequestAsked
import com.plhery.peekdeliverytracker.core.api.PushSubscriptionKeys
import com.plhery.peekdeliverytracker.core.api.SyncJobStatus
import java.io.IOException
import java.net.SocketTimeoutException
import java.security.MessageDigest
import java.time.Instant
import java.util.Locale
import java.util.UUID
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.test.currentTime
import kotlinx.coroutines.test.runTest
import kotlinx.serialization.SerializationException
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.jsonArray
import kotlinx.serialization.json.jsonObject
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.After
import org.junit.Assert.fail
import org.junit.Test

/**
 * The client's requests and how it reads their answers. Every expected value is what APIClient.swift gave for the same
 * case, compiled into a command-line harness with a recording URL protocol.
 */
class APIClientTests {
    private val configuration = AppConfiguration(
        mode = AppConfiguration.Mode.Api, apiBaseUrl = "https://peek.example", supabaseUrl = "https://peek.example", supabasePublishableKey = "public",
        googleAuthEnabled = false, appleAuthEnabled = false, emailOtpEnabled = true, appGroupIdentifier = "harness.test",
    )
    private val parcelId = UUID.fromString("40000000-0000-0000-0000-000000000001")
    private val analytics = mutableListOf<String>()

    /** The first parcel of the contract's list fixture, as the server sends it. */
    private val parcel: String by lazy {
        Json.parseToJsonElement(SharedResources.text("ContractFixtures.json")).jsonObject["packageList"]!!.jsonObject["packages"]!!.jsonArray[0].toString()
    }

    private val unsupported =
        NativeAttestProvider(supported = { false }, generateKey = { "" }, attest = { _, _ -> ByteArray(0) }, assert = { _, _ -> ByteArray(0) })

    private fun verification(provider: DeviceAttestation = unsupported, records: Map<String, NativeAttestRecord> = emptyMap()) =
        NativeVerification(provider, TurnstilePresenter { throw NativeVerificationFailed() }, records, {}, language = { AppLanguage.En })

    private fun client(
        transport: HttpTransport,
        session: TestSession,
        verification: NativeVerification = verification(),
        now: () -> Instant = Instant::now,
        region: Locale = Locale.forLanguageTag("de-DE"),
    ) = DeliveryApiClient(
        configuration, session, transport, verification, deviceName = "Synthetic phone", region = { region },
        analytics = { event, outcome, reason -> analytics += listOfNotNull(event, outcome.rawValue, reason).joinToString(" ") }, now = now,
    )

    /** A server that gives its answers in turn, the last one again and again. An exception is a failed request. */
    private fun serving(vararg answers: Any): RecordingTransport {
        val queue = answers.toMutableList()
        return RecordingTransport {
            val next = if (queue.size > 1) queue.removeAt(0) else queue[0]
            if (next is Exception) throw next
            next as HttpResponse
        }
    }

    @After
    fun backOnline() {
        Maintenance.deviceOnline = { true }
    }

    private fun describe(error: Throwable): String = when (error) {
        is ServerDown -> "serverDown(${error.retryAfter})"
        is DeliveryApiError.AuthenticationExpired -> "authenticationExpired"
        is DeliveryApiError.DuplicateTracking -> "duplicateTracking(${error.parcelId.uuidString})"
        is DeliveryApiError.InvalidResponse -> "invalidResponse"
        is DeliveryApiError.RefreshFailed -> "refreshFailed"
        is DeliveryApiError.RefreshTimeout -> "refreshTimeout"
        is DeliveryApiError.RateLimited -> "rateLimited(${error.retryAfter})"
        is DeliveryApiError.AllowanceUsed -> "allowanceUsed"
        is DeliveryApiError.Service -> "service(${error.serviceMessage})"
        is DeliveryApiError.ServiceFailed -> "serviceFailed(${error.status})"
        is ParcelLinkStopped -> "stopped"
        is NativeVerificationFailed -> "verificationFailed"
        is IOException -> "network"
        // Swift's DecodingError, which quotes nothing of what it read.
        is DecodingError -> "decoding"
        is SerializationException -> "decoding that quotes the answer: ${error.message}"
        else -> "other ${error::class.simpleName}"
    }

    private suspend fun outcome(block: suspend () -> Any?): String = try {
        "ok ${block()}"
    } catch (error: Exception) {
        describe(error)
    }

    private fun hex(data: ByteArray): String = data.joinToString("") { "%02x".format(Locale.ROOT, it) }

    // Requests

    @Test
    fun theAccountsRequestsCarryItsTokenAndTheirBody() = runTest {
        val transport = serving(jsonResponse(200, parcel))
        val session = TestSession()
        val renamed = client(transport, session).rename(parcelId, "New name")

        assertEquals("Coffee beans", renamed.label)
        val request = transport.requests.single()
        assertEquals("PATCH", request.method)
        assertEquals("https://peek.example/api/packages/40000000-0000-0000-0000-000000000001", request.url)
        assertEquals(
            mapOf(
                "Accept" to "application/json", "Authorization" to "Bearer synthetic-access", "Content-Type" to "application/json",
                "X-Requested-With" to "XMLHttpRequest", "X-Peek-Inputs" to "phoneDigits, carrierQuestion",
            ),
            request.headers,
        )
        assertEquals("""{"label":"New name"}""", request.body?.decodeToString())
        assertEquals(30.0, request.timeout, 0.0)
        assertTrue(request.handlesCookies)
        assertEquals(listOf("token"), session.log)
        assertEquals(listOf("parcel-rename success"), analytics)

        val list = serving(jsonResponse(200, """{"packages":[$parcel]}"""))
        assertEquals(1, client(list, TestSession()).listPackages().size)
        val read = list.requests.single()
        assertEquals("GET", read.method)
        assertEquals("https://peek.example/api/packages?includeArchived=true", read.url)
        assertEquals(
            mapOf(
                "Accept" to "application/json", "Authorization" to "Bearer synthetic-access", "X-Requested-With" to "XMLHttpRequest",
                "X-Peek-Inputs" to "phoneDigits, carrierQuestion",
            ),
            read.headers,
        )
        assertNull(read.body)
    }

    /**
     * What the shop's emails said comes on the account's parcel row, and goes in one PATCH: Remove alone, or Keep in my
     * note with the note beside it, as the web sends them.
     */
    @Test
    fun anEmailNoteIsReadFromTheRowAndRemovedWithOrWithoutTheNote() = runTest {
        val said = ""","email_note":{"items":[{"name":"Wool socks","quantity":2,"variant":"Green"},{"name":"Gift card","quantity":1}],""" +
            """"order":"SYN-1042","pickup_code":"4471","return_days":30}}"""
        val row = parcel.trimEnd().removeSuffix("}") + said
        val read = client(serving(jsonResponse(200, """{"packages":[$row]}""")), TestSession()).listPackages().single().emailNote
        assertEquals(listOf("Wool socks", "Gift card"), read?.items?.map { it.name })
        assertEquals(listOf("Green", null), read?.items?.map { it.variant })
        assertEquals("SYN-1042", read?.order)
        assertEquals("4471", read?.pickupCode)
        assertEquals(30, read?.returnDays)
        assertNull(read?.returnCode)
        // A row without one has none.
        assertNull(client(serving(jsonResponse(200, """{"packages":[$parcel]}""")), TestSession()).listPackages().single().emailNote)

        val removing = serving(jsonResponse(200, parcel))
        client(removing, TestSession()).removeEmailNote(parcelId)
        val remove = removing.requests.single()
        assertEquals("PATCH https://peek.example/api/packages/40000000-0000-0000-0000-000000000001", "${remove.method} ${remove.url}")
        assertEquals("""{"remove_email_note":true}""", remove.body?.decodeToString())

        val keeping = serving(jsonResponse(200, parcel))
        client(keeping, TestSession()).removeEmailNote(parcelId, "Door code\n\n2 × Wool socks, Green")
        assertEquals("""{"note":"Door code\n\n2 × Wool socks, Green","remove_email_note":true}""", keeping.requests.single().body?.decodeToString())
    }

    /**
     * `sendFeedback(id:_:)`, as APIClient.swift makes it (not from the harness): the answer posted as the iPhone encodes
     * it, with the account's token, through `rawRequest`, which reads nothing of what comes back. The route counts
     * nothing; the page counts the answer where it is given. Its errors are the account's other requests'.
     */
    @Test
    fun aParcelsAnswerIsPostedAndWhatComesBackIsLeftUnread() = runTest {
        val answer = ParcelFeedbackRequest.right(
            id = UUID.fromString("41000000-0000-0000-0000-000000000002"), asked = ParcelFeedbackRequestAsked.Page, language = AppLanguage.En,
            app = ParcelFeedbackRequestApp.Android,
        )
        for (answered in listOf(jsonResponse(204), jsonResponse(200, "<html>Thanks</html>"))) {
            val transport = serving(answered)
            val session = TestSession()
            client(transport, session).sendFeedback(parcelId, answer)
            val request = transport.requests.single()
            assertEquals("POST https://peek.example/api/packages/40000000-0000-0000-0000-000000000001/feedback", "${request.method} ${request.url}")
            assertEquals(
                mapOf(
                    "Accept" to "application/json", "Authorization" to "Bearer synthetic-access", "Content-Type" to "application/json",
                    "X-Requested-With" to "XMLHttpRequest", "X-Peek-Inputs" to "phoneDigits, carrierQuestion",
                ),
                request.headers,
            )
            assertEquals(
                """{"answer":"right","app":"android","asked":"page","id":"41000000-0000-0000-0000-000000000002","locale":"en"}""",
                request.body?.decodeToString(),
            )
            assertEquals(listOf("token"), session.log)
        }
        assertEquals(emptyList<String>(), analytics)

        val cases = listOf(
            jsonResponse(400, """{"error":"Invalid feedback"}""") to "service(Invalid feedback)",
            jsonResponse(404, """{"error":"Package not found"}""") to "service(Package not found)",
            jsonResponse(429, headers = mapOf("Retry-After" to "30")) to "rateLimited(30.0)",
            jsonResponse(500) to "serviceFailed(500)",
            IOException("offline") to "network",
        )
        Maintenance.deviceOnline = { false }
        for ((answered, expected) in cases) {
            assertEquals(expected, outcome { client(serving(answered), TestSession()).sendFeedback(parcelId, answer) })
        }
        assertEquals(emptyList<String>(), analytics)
    }

    /**
     * Android's own: the phone's token is an FCM registration token, sent through FCM whatever the build, so it says so
     * and gives FCM's one environment. Turning notifications off names the same transport.
     */
    @Test
    fun thePhonesTokenIsRegisteredAndRemovedAsAnFcmOne() = runTest {
        val token = "synthetic-fcm:" + "a".repeat(40)
        val installation = UUID.fromString("42000000-0000-4000-8000-000000000003")
        val transport = serving(jsonResponse(200, """{"ok":true,"testSent":true}"""))
        assertTrue(client(transport, TestSession()).registerNativePushToken(token, installation, AppLanguage.Fr, sendTest = true))
        val registered = transport.requests.single()
        assertEquals("POST https://peek.example/api/push/devices", "${registered.method} ${registered.url}")
        assertEquals(
            """{"deviceName":"Synthetic phone","environment":"production","installationId":"42000000-0000-4000-8000-000000000003",""" +
                """"locale":"fr","sendTest":true,"token":"$token","transport":"fcm"}""",
            registered.body?.decodeToString(),
        )

        val removal = serving(jsonResponse(200, """{"ok":true}"""))
        client(removal, TestSession()).unregisterNativePushToken(token)
        val removed = removal.requests.single()
        assertEquals("DELETE https://peek.example/api/push/devices", "${removed.method} ${removed.url}")
        assertEquals("""{"token":"$token","transport":"fcm"}""", removed.body?.decodeToString())
    }

    /**
     * The build without Google's services: its installation token, with the UnifiedPush distributor's endpoint and keys
     * or for its inbox, and the inbox's notifications taken with the token alone.
     */
    @Test
    fun aPhoneWithoutGooglesServicesRegistersItsInstallationTokenAndTakesItsInbox() = runTest {
        val installation = UUID.fromString("42000000-0000-4000-8000-000000000003")
        val token = "A".repeat(43)
        val keys = PushSubscriptionKeys(p256dh = "B".repeat(87), auth = "C".repeat(22))
        val unifiedPush = PushAddress(token, NativePushTransport.Unifiedpush, "https://push.example.com/up/1", keys).text
        val transport = serving(jsonResponse(200, """{"ok":true,"testSent":false}"""))
        client(transport, TestSession()).registerNativePushToken(unifiedPush, installation, AppLanguage.En, sendTest = false)
        assertEquals(
            // Escaped slashes, as Swift's JSONEncoder writes them.
            """{"deviceName":"Synthetic phone","endpoint":"https:\/\/push.example.com\/up\/1","environment":"production",""" +
                """"installationId":"42000000-0000-4000-8000-000000000003","keys":{"auth":"${keys.auth}","p256dh":"${keys.p256dh}"},""" +
                """"locale":"en","sendTest":false,"token":"$token","transport":"unifiedpush"}""",
            transport.requests.single().body?.decodeToString(),
        )

        val removal = serving(jsonResponse(200, """{"ok":true}"""))
        client(removal, TestSession()).unregisterNativePushToken(PushAddress(token, NativePushTransport.Inbox).text)
        assertEquals("""{"token":"$token","transport":"inbox"}""", removal.requests.single().body?.decodeToString())

        val inbox = serving(jsonResponse(200, """{"messages":[{"title":"Parcel","body":"Out for delivery","parcel_id":"p1"}]}"""))
        assertEquals(
            listOf(mapOf("title" to "Parcel", "body" to "Out for delivery", "parcel_id" to "p1")),
            PushInbox.take(configuration, inbox, token),
        )
        val taken = inbox.requests.single()
        assertEquals("POST https://peek.example/api/public/push/inbox", "${taken.method} ${taken.url}")
        assertEquals("""{"token":"$token"}""", taken.body?.decodeToString())

        val config = serving(jsonResponse(200, """{"available":true,"publicKey":"${"V".repeat(87)}"}"""))
        assertEquals("V".repeat(87), PushInbox.vapidKey(configuration, config))
        assertEquals("GET https://peek.example/api/push/config", config.requests.single().let { "${it.method} ${it.url}" })
        assertNull(PushInbox.vapidKey(configuration, serving(jsonResponse(200, """{"available":false,"publicKey":null}"""))))
    }

    @Test
    fun peeksRelayMakesAnEndpointForAnFcmTokenOnAnotherServer() = runTest {
        val relay = serving(jsonResponse(200, """{"endpoint":"https://peek.example/api/public/relay/f1"}"""))
        assertEquals("https://peek.example/api/public/relay/f1", PushInbox.relayEndpoint(configuration, relay, "synthetic-fcm", "BKey", "fr"))
        val made = relay.requests.single()
        assertEquals("POST https://peek.example/api/public/relay", "${made.method} ${made.url}")
        assertEquals(
            Json.parseToJsonElement("""{"transport":"fcm","token":"synthetic-fcm","serverKey":"BKey","locale":"fr"}"""),
            Json.parseToJsonElement(requireNotNull(made.body).decodeToString()),
        )
        assertFalse(made.handlesCookies)
        val refused = runCatching { PushInbox.relayEndpoint(configuration, serving(jsonResponse(503, """{"error":"unavailable"}""")), "t", "BKey", "fr") }
        assertEquals(503, (refused.exceptionOrNull() as DeliveryApiError.ServiceFailed).status)
    }

    @Test
    fun aPushAddressKeepsItsWayInTheStoresOneString() {
        val keys = PushSubscriptionKeys(p256dh = "B".repeat(87), auth = "C".repeat(22))
        val fcm = "synthetic-fcm:" + "a".repeat(40)
        assertEquals(PushAddress(fcm), PushAddress.of(fcm))
        assertEquals(fcm, PushAddress(fcm).text)
        for (address in listOf(
            PushAddress("A".repeat(43), NativePushTransport.Inbox),
            PushAddress("A".repeat(43), NativePushTransport.Unifiedpush, "https://push.example.com/up/1?x=1", keys),
        )) {
            assertEquals(address, PushAddress.of(address.text))
        }
        assertTrue(PushAddress.sameDevice(PushAddress("A".repeat(43), NativePushTransport.Inbox).text, PushAddress.of("unifiedpush ${"A".repeat(43)} https://e.example/1 ${keys.p256dh} ${keys.auth}").text))
        assertFalse(PushAddress.sameDevice("inbox ${"A".repeat(43)}", "inbox ${"D".repeat(43)}"))
    }

    /** The hosts of the service's own tests (publicAddress.test.ts). */
    @Test
    fun anEndpointTheServiceCannotSendToIsKnownOnThePhone() {
        for (host in listOf("ntfy.sh", "push.example.com", "up.my-server.eu", "xn--bcher-kva.de", "8.8.8.8", "172.32.0.1", "100.128.0.1", "[2606:4700:4700::1111]")) {
            assertTrue(host, PushAddress.reachable("https://$host/up/1?x=1"))
            assertTrue(host, PushAddress.reachable("https://$host:8443/up/1"))
            assertFalse(host, PushAddress.reachable("http://$host/up/1"))
        }
        for (host in listOf(
            "localhost", "printer.local", "db.internal", "nas.lan", "router.home", "box.home.arpa", "intranet", "LOCALHOST.",
            "127.0.0.1", "10.1.2.3", "192.168.1.20", "172.16.0.9", "100.100.1.1", "169.254.1.1", "[::1]", "[fd00::1]", "[fe80::1]",
        )) assertFalse(host, PushAddress.reachable("https://$host/up/1"))
        // Left to the service: a name this phone's parser doesn't read.
        assertTrue(PushAddress.reachable("https://bücher.de/up/1"))
    }

    @Test
    fun aDetectionGoesUnsignedFromAnInstallationThatCannotSign() = runTest {
        val transport = serving(jsonResponse(200, """{"trackingNumber":"SYNTHETIC123","carrier":"dhl","recognized":["dhl","ups"]}"""))
        val detected = client(transport, TestSession()).detectCarrier("SYNTHETIC123")

        assertEquals(CarrierId("dhl"), detected.carrier)
        val request = transport.requests.single()
        assertEquals("POST", request.method)
        assertEquals("https://peek.example/api/carriers/detect", request.url)
        assertEquals("1", request.header("X-Native-Verification"))
        assertNull(request.header("X-App-Attest-Assertion"))
        assertEquals("""{"lookupCountryHint":"DE","trackingNumber":"SYNTHETIC123"}""", request.body?.decodeToString())
        assertEquals(emptyList<String>(), analytics)
    }

    /** Android-only: the region is the device's, which the app gives, whatever default the app's language sets. */
    @Test
    fun aDetectionSendsTheDevicesRegionWhateverTheAppsLanguage() = runTest {
        val language = Locale.getDefault()
        try {
            Locale.setDefault(Locale.JAPAN)
            val cases = listOf(
                "fr-CH" to """{"lookupCountryHint":"CH","trackingNumber":"SYNTHETIC123"}""",
                "en-US-u-rg-gbzzzz" to """{"lookupCountryHint":"GB","trackingNumber":"SYNTHETIC123"}""",
                "en-001" to """{"trackingNumber":"SYNTHETIC123"}""",
            )
            for ((region, sent) in cases) {
                val transport = serving(jsonResponse(200, """{"trackingNumber":"SYNTHETIC123","carrier":"dhl"}"""))
                client(transport, TestSession(), region = Locale.forLanguageTag(region)).detectCarrier("SYNTHETIC123")
                assertEquals(region, sent, transport.requests.single().body?.decodeToString())
            }
        } finally {
            Locale.setDefault(language)
        }
    }

    /** The country picked on Add for the number replaces the device's, for that check alone. */
    @Test
    fun aDetectionSendsTheCountryPickedForTheNumberInsteadOfTheDevicesRegion() = runTest {
        val transport = serving(
            jsonResponse(200, """{"trackingNumber":"SYNTHETIC123","carrier":"unknown","lookupCountry":"FR"}"""),
            jsonResponse(200, """{"trackingNumber":"SYNTHETIC123","carrier":"unknown","lookupCountry":"DE"}"""),
        )
        val client = client(transport, TestSession())
        assertEquals("FR", client.detectCarrier("SYNTHETIC123", country = "FR").lookupCountry)
        client.detectCarrier("SYNTHETIC123")
        assertEquals(
            listOf("""{"lookupCountryHint":"FR","trackingNumber":"SYNTHETIC123"}""", """{"lookupCountryHint":"DE","trackingNumber":"SYNTHETIC123"}"""),
            transport.requests.map { it.body?.decodeToString() },
        )
    }

    /** As the web's Add sheets send it: the number as typed goes beside it, for the rules that read its dashes and spaces. */
    @Test
    fun aDetectionSendsTheNumberAsTypedWhenItDiffers() = runTest {
        val cases = listOf(
            " 31415926-5 " to """{"lookupCountryHint":"DE","trackingNumber":"314159265","typedNumber":"31415926-5"}""",
            "314159265" to """{"lookupCountryHint":"DE","trackingNumber":"314159265"}""",
            null to """{"lookupCountryHint":"DE","trackingNumber":"314159265"}""",
        )
        for ((typed, sent) in cases) {
            val transport = serving(jsonResponse(200, """{"trackingNumber":"314159265","carrier":"unknown"}"""))
            client(transport, TestSession()).detectCarrier("314159265", typed)
            assertEquals("$typed", sent, transport.requests.single().body?.decodeToString())
        }
    }

    @Test
    fun theNumberAsTypedIsTrimmedAndKeptOnlyWhenItDiffersWithinEightyCharacters() {
        assertEquals("31415926-5", typedTrackingNumber("\n31415926-5 ", "314159265"))
        assertEquals("0608 0000 0000 02", typedTrackingNumber("0608 0000 0000 02", "06080000000002"))
        assertNull(typedTrackingNumber(" 314159265\n", "314159265"))
        assertNull(typedTrackingNumber(null, "314159265"))
        // Another number is not this one as typed.
        assertNull(typedTrackingNumber("31415926-6", "314159265"))
        val long = "1-" + "2".repeat(78)
        assertEquals(long, typedTrackingNumber(long, "1" + "2".repeat(78)))
        assertNull(typedTrackingNumber("$long-", "1" + "2".repeat(78)))
    }

    @Test
    fun aQueuedCheckIsSignedWithTheRegisteredKey() = runTest {
        var challenges = 0
        val transport = RecordingTransport { request ->
            when (request.path) {
                "/api/public/native/verification" -> jsonResponse(200, """{"androidAttestAppId":"android:com.plhery.peekdeliverytracker","turnstile":true}""")
                "/api/public/native/challenge" -> {
                    challenges += 1
                    jsonResponse(200, """{"challenge":"synthetic-assertion-$challenges"}""")
                }
                else -> jsonResponse(200, """{"queued":true,"pending":1,"jobIds":["42000000-0000-0000-0000-000000000004"]}""")
            }
        }
        val provider = NativeAttestProvider(
            supported = { true }, generateKey = { "unused" }, attest = { _, _ -> ByteArray(0) },
            assert = { key, hash -> "assertion:$key:${hex(hash)}".toByteArray() },
        )
        val records = mapOf("https://peek.example" to NativeAttestRecord(keyId = "synthetic-key-0", appId = "android:com.plhery.peekdeliverytracker", registered = true))
        val queued = client(transport, TestSession(), verification(provider, records)).queueRefreshAll()

        assertEquals(listOf(UUID.fromString("42000000-0000-0000-0000-000000000004")), queued)
        val (config, challenge, sync) = transport.requests
        assertEquals("GET https://peek.example/api/public/native/verification", "${config.method} ${config.url}")
        assertFalse(config.handlesCookies)
        assertEquals(15.0, config.timeout, 0.0)
        assertEquals(mapOf("Accept" to "application/json"), config.headers)
        assertEquals("POST https://peek.example/api/public/native/challenge", "${challenge.method} ${challenge.url}")
        assertEquals("""{"keyId":"synthetic-key-0","purpose":"assertion"}""", challenge.body?.decodeToString())
        assertEquals("POST https://peek.example/api/sync", "${sync.method} ${sync.url}")
        assertEquals(
            mapOf(
                "Accept" to "application/json", "Authorization" to "Bearer synthetic-access", "X-Native-Verification" to "1",
                "X-Requested-With" to "XMLHttpRequest", "X-Peek-Inputs" to "phoneDigits, carrierQuestion", "X-App-Attest-Key-Id" to "synthetic-key-0",
                "X-App-Attest-Challenge" to "synthetic-assertion-1",
                "X-App-Attest-Assertion" to
                    "YXNzZXJ0aW9uOnN5bnRoZXRpYy1rZXktMDo3N2E4Zjk0ZTVhYzRmNjA0ZTMzOTM4NDcxZDY1NzcyY2YxMDIxNDcyNGJlYWI1YzdkN2U3Mzg1ZTMzYmZkMTc1",
            ),
            sync.headers,
        )
        assertNull(sync.body)
        assertEquals(listOf("parcels-refresh success"), analytics)
    }

    // Answers

    @Test
    fun errorsReadAsTheIPhoneReadsThem() = runTest {
        val packageId = "40000000-0000-0000-0000-000000000005"
        val cases = listOf(
            jsonResponse(400, """{"error":"Bad request"}""") to "service(Bad request)",
            jsonResponse(400, """{"error":123}""") to "serviceFailed(400)",
            jsonResponse(500) to "serviceFailed(500)",
            jsonResponse(409, """{"error":"Duplicate","packageId":"$packageId"}""") to "duplicateTracking($packageId)",
            jsonResponse(409, """{"error":"Duplicate","packageId":"${packageId.lowercase(Locale.ROOT)}"}""") to "duplicateTracking($packageId)",
            jsonResponse(409, """{"error":"Duplicate","packageId":"not-a-uuid"}""") to "serviceFailed(409)",
            jsonResponse(409, """{"packageId":"$packageId"}""") to "serviceFailed(409)",
            jsonResponse(409, """{"error":"Duplicate"}""") to "service(Duplicate)",
            jsonResponse(429, headers = mapOf("Retry-After" to "30")) to "rateLimited(30.0)",
            jsonResponse(429, """{"error":"Slow down"}""") to "rateLimited(0.0)",
            // The day's allowance, which lasts until tomorrow, by its scope or by its words.
            jsonResponse(429, """{"error":"private diagnostics","scope":"daily"}""", mapOf("Retry-After" to "3600")) to "allowanceUsed",
            jsonResponse(429, """{"error":"Today’s tracking allowance is used up. Try again tomorrow."}""") to "allowanceUsed",
            jsonResponse(403, """{"error":"Please verify"}""", mapOf("X-Lookup-Verification" to "required")) to "verificationFailed",
            // No answer while the phone is online: the server down, as the proxy's and Cloudflare's own errors are.
            SocketTimeoutException("timeout") to "serverDown(0.0)",
            IOException("no answer") to "serverDown(0.0)",
            HttpResponse(400, body = """{"error":"Bad request"}""".toByteArray(Charsets.UTF_16LE)) to "service(Bad request)",
            jsonResponse(502, "<html>Bad gateway</html>") to "serverDown(0.0)",
            jsonResponse(502, """{"error":"The delivery database is temporarily unavailable"}""") to "serverDown(0.0)",
            jsonResponse(530, "error code: 1033") to "serverDown(0.0)",
            jsonResponse(404, "404 page not found\n") to "serverDown(0.0)",
            jsonResponse(404, """{"error":"Package not found"}""") to "service(Package not found)",
            jsonResponse(503, """{"error":"Push notifications are not configured"}""") to "service(Push notifications are not configured)",
            jsonResponse(
                503, """{"error":"Peek is down for maintenance","maintenance":{"planned":false,"mode":"hard","since":null,"backAround":null}}""",
                mapOf("Retry-After" to "45"),
            ) to "serverDown(45.0)",
            jsonResponse(202, """{"ok":true}""") to "ok kotlin.Unit",
            jsonResponse(304, """{"ok":true}""") to "serviceFailed(304)",
        )
        for ((answer, expected) in cases) {
            analytics.clear()
            val transport = serving(answer)
            val session = TestSession()
            assertEquals(expected, outcome { client(transport, session).archive(parcelId) })
            assertEquals(expected, 1, transport.requests.size)
            assertEquals("DELETE https://peek.example/api/packages/40000000-0000-0000-0000-000000000001", transport.requests[0].let { "${it.method} ${it.url}" })
            assertEquals(expected, listOf("token"), session.log)
            val counted = if (answer is HttpResponse && answer.statusCode == 202) "accepted" else if (expected.startsWith("ok")) "success" else "error"
            assertEquals(expected, listOf("parcel-archive $counted"), analytics)
        }
        // Offline, it is the phone's own trouble, said as before.
        Maintenance.deviceOnline = { false }
        for (failure in listOf(IOException("offline"), SocketTimeoutException("timeout"))) {
            assertEquals("network", outcome { client(serving(failure), TestSession()).archive(parcelId) })
        }
    }

    /** A failed Add says why in one fixed word, never in the service's. */
    @Test
    fun aFailedAddIsCountedWithWhy() = runTest {
        val cases = listOf<Pair<Any, String>>(
            jsonResponse(409, """{"error":"This tracking number is already in your delivery box","packageId":"$parcelId"}""") to "duplicate",
            jsonResponse(409, """{"error":"Your delivery box has reached its parcel limit"}""") to "limit",
            jsonResponse(429, """{"error":"Too many requests. Try again shortly."}""", mapOf("Retry-After" to "30")) to "limit",
            jsonResponse(429, """{"error":"Today’s tracking allowance is used up. Try again tomorrow."}""") to "limit",
            jsonResponse(400, """{"error":"Enter a valid tracking number"}""") to "refused",
            jsonResponse(500, """{"error":"The request could not be completed"}""") to "server",
            jsonResponse(502, "<html>Bad gateway</html>") to "server",
            IOException("no answer") to "offline",
        )
        for ((answer, why) in cases) {
            analytics.clear()
            outcome { client(serving(answer), TestSession()).add(CreatePackageRequest(trackingNumber = "TESTPARCEL123789")) }
            assertEquals(why, listOf("parcel-add error $why"), analytics)
        }
    }

    @Test
    fun aRefusedTokenIsRefreshedOnceThenTheSessionEnds() = runTest {
        val refused = jsonResponse(401, """{"error":"x"}""")
        val fine = jsonResponse(200, """{"ok":true}""")
        // Answers, the session's tokens, then the outcome, the session's calls and how many requests were sent.
        class Case(val answers: List<HttpResponse>, val session: TestSession, val expected: String, val log: List<String>, val sent: Int)
        val cases = listOf(
            Case(listOf(refused, fine), TestSession(), "ok kotlin.Unit", listOf("token", "refresh"), 2),
            Case(listOf(refused, refused), TestSession(), "authenticationExpired", listOf("token", "refresh", "signOut"), 2),
            // A 403 other than the device's check, such as a firewall's page in front of the service, keeps the session.
            Case(listOf(jsonResponse(403, """{"error":"x"}"""), fine), TestSession(), "service(x)", listOf("token"), 1),
            Case(
                listOf(jsonResponse(403, headers = mapOf("X-Lookup-Verification" to "Required"))), TestSession(), "serviceFailed(403)",
                listOf("token"), 1,
            ),
            Case(listOf(refused, fine), TestSession(refreshed = null), "authenticationExpired", listOf("token", "refresh", "signOut"), 1),
            Case(listOf(refused, fine), TestSession().apply { refreshFailure = IOException("offline") }, "network", listOf("token", "refresh"), 1),
            Case(listOf(refused, fine), TestSession().apply { user = null }, "authenticationExpired", emptyList(), 0),
            Case(listOf(refused, fine), TestSession(token = null), "ok kotlin.Unit", listOf("token", "refresh"), 2),
        )
        for ((index, case) in cases.withIndex()) {
            val transport = serving(*case.answers.toTypedArray())
            assertEquals("case $index", case.expected, outcome { client(transport, case.session).archive(parcelId) })
            assertEquals("case $index", case.log, case.session.log)
            assertEquals("case $index", case.sent, transport.requests.size)
        }
        // The second request goes with the refreshed token; one without a token goes without the header.
        val transport = serving(refused, fine)
        client(transport, TestSession()).archive(parcelId)
        assertEquals(listOf("Bearer synthetic-access", "Bearer synthetic-refreshed"), transport.requests.map { it.header("Authorization") })
        val anonymous = serving(refused, fine)
        client(anonymous, TestSession(token = null)).archive(parcelId)
        assertEquals(listOf(null, "Bearer synthetic-refreshed"), anonymous.requests.map { it.header("Authorization") })
    }

    @Test
    fun anAnswerIsReadInEveryEncodingJSONDecoderFinds() = runTest {
        val cases = listOf(
            parcel.toByteArray() to "ok Coffee beans",
            byteArrayOf(0xFF.toByte(), 0xFE.toByte()) + parcel.toByteArray(Charsets.UTF_16LE) to "ok Coffee beans",
            // A lone surrogate is no UTF-16, even in a field the parcel does not have.
            utf16le(parcel.dropLast(1) + ",\"padding\":\"\uD800\"}") to "invalidResponse",
            "{}".toByteArray() to "invalidResponse",
        )
        for ((body, expected) in cases) {
            analytics.clear()
            val transport = serving(HttpResponse(200, body = body))
            assertEquals(expected, outcome { client(transport, TestSession()).rename(parcelId, "New name").label })
            // The request succeeded; only its answer could not be read.
            assertEquals(listOf("parcel-rename success"), analytics)
        }
    }

    /**
     * Each answer goes through the decoder the iPhone reads it with: JSONDecoder.deliveryTracker (keys as
     * convertFromSnakeCase reads them, the first of two alike winning, no number or Bool in quotes) or, for an error,
     * the plain JSONDecoder.
     */
    @Test
    fun answersAreReadWithTheIPhonesDecoders() = runTest {
        val number = "993412345699999980"
        val parcels = listOf(
            parcel.replace("\"tracking_number\"", "\"trackingNumber\"") to "ok $number",
            parcel.replace("\"tracking_number\"", "\"TRACKING_NUMBER\"") to "ok $number",
            parcel.replace("\"tracking_number\"", "\"_tracking_number\"") to "invalidResponse",
            parcel.replace("\"notifications_muted\":false", "\"notifications_muted\":\"false\"") to "invalidResponse",
            parcel.dropLast(1) + ",\"trackingNumber\":\"SYNTHETIC-OTHER\"}" to "ok $number",
            "{\"trackingNumber\":\"SYNTHETIC-OTHER\"," + parcel.drop(1) to "ok SYNTHETIC-OTHER",
        )
        for ((body, expected) in parcels) {
            val transport = serving(jsonResponse(200, body))
            assertEquals(body, expected, outcome { client(transport, TestSession()).rename(parcelId, "New name").trackingNumber })
        }
        val packageId = "40000000-0000-0000-0000-000000000005"
        val errors = listOf(
            jsonResponse(409, """{"error":"Duplicate","package_id":"$packageId"}""") to "service(Duplicate)",
            jsonResponse(409, """{"error":"Duplicate","packageId":"$packageId","package_id":"not-a-uuid"}""") to "duplicateTracking($packageId)",
            jsonResponse(400, """{"Error":"Bad"}""") to "serviceFailed(400)",
        )
        for ((answer, expected) in errors) {
            assertEquals(expected, outcome { client(serving(answer), TestSession()).archive(parcelId) })
        }
        val previews = listOf(
            """{"preview_nickname":"Sam"}""" to "ok Sam",
            """{"previewNickname":"Max","preview_nickname":"Sam"}""" to "ok Max",
            """{"PREVIEW_NICKNAME":"Sam"}""" to "ok Sam",
        )
        for ((body, expected) in previews) {
            assertEquals(expected, outcome { DeliveryApiClient.invitationPreview("SYNTH-CODE", configuration, serving(jsonResponse(200, body))) })
        }
        val question = NumberRefusalRequest(trackingNumber = "SYNTHREFUSAL01", carrier = CarrierId.NzCouriers)
        for (body in listOf("""{"refused":"true"}""", """{"Refused":true}""")) {
            assertEquals("invalidResponse", outcome { DeliveryApiClient.numberRefusal(question, configuration, serving(jsonResponse(200, body))) })
        }
    }

    /** Android-only: an answer that cannot be read leaves no trace of itself in the error, which may reach a log. */
    @Test
    fun anUnreadableAnswerQuotesNoneOfIt() = runTest {
        val secret = "synthetic-secret-value"
        for (body in listOf("""{"previewNickname":"$secret""", """{"previewNickname":["$secret"]}""", """{"previewNickname":"$secret"}x""")) {
            try {
                DeliveryApiClient.invitationPreview("SYNTH-CODE", configuration, serving(jsonResponse(200, body)))
                fail("Expected a decoding error")
            } catch (error: DecodingError) {
                assertEquals("The data couldn’t be read because it isn’t in the correct format.", error.message)
                assertNull(error.cause)
                assertFalse(error.stackTraceToString().contains(secret))
            }
        }
    }

    /** UTF-16LE of every unit as it is, lone surrogates included, which the JDK's encoder would replace. */
    private fun utf16le(text: String): ByteArray = ByteArray(text.length * 2) { index ->
        val unit = text[index / 2].code
        (if (index % 2 == 0) unit and 0xFF else unit shr 8).toByte()
    }

    // Jobs

    private val jobs = (1..3).map { UUID.fromString("42000000-0000-0000-0000-00000000000$it") }

    /** `/api/sync/jobs` answering each job's next state, the last one again and again; a job with none is left out. */
    private fun jobServer(plan: Map<UUID, List<String>>, first: HttpResponse? = null): RecordingTransport {
        val states = plan.mapValues { it.value.toMutableList() }
        var queued = first
        return RecordingTransport { request ->
            queued?.let {
                queued = null
                return@RecordingTransport it
            }
            val ids = UrlComponents.parse(request.url)?.queryItems?.firstOrNull { it.name == "ids" }?.value.orEmpty().split(",").filter { it.isNotEmpty() }
            val items = mutableListOf<String>()
            for (id in ids) {
                val list = states[UUID.fromString(id)] ?: continue
                when (val state = if (list.size > 1) list.removeAt(0) else list[0]) {
                    "failed" -> items += """{"id":"$id","status":"failed","requestedAt":"2026-07-15T01:00:00Z","error":"Carrier unavailable"}"""
                    "failedSilently" -> items += """{"id":"$id","status":"failed","requestedAt":"2026-07-15T01:00:00Z"}"""
                    "errors" -> items += """{"id":"$id","status":"succeeded","requestedAt":"2026-07-15T01:00:00Z","result":{"checked":1,"errors":1}}"""
                    "limited" -> return@RecordingTransport jsonResponse(429, headers = mapOf("Retry-After" to "0.2"))
                    else -> items += """{"id":"$id","status":"$state","requestedAt":"2026-07-15T01:00:00Z"}"""
                }
            }
            jsonResponse(200, """{"jobs":[${items.joinToString(",")}]}""")
        }
    }

    private fun HttpRequest.jobIds(): List<UUID> =
        UrlComponents.parse(url)!!.queryItems!!.single { it.name == "ids" }.value!!.split(",").map(UUID::fromString)

    @OptIn(ExperimentalCoroutinesApi::class)
    @Test
    fun jobsArePolledUntilEachHasSucceeded() = runTest {
        val (first, second) = jobs
        // The outcome, then the jobs each poll asked for. Swift asks for them in its Set's order; here they keep theirs.
        val cases = listOf(
            mapOf(first to listOf("running", "succeeded"), second to listOf("succeeded")) to
                ("ok kotlin.Unit" to listOf(listOf(first, second), listOf(first))),
            mapOf(first to listOf("succeeded"), second to listOf("failed")) to ("service(Carrier unavailable)" to listOf(listOf(first, second))),
            mapOf(first to listOf("failedSilently"), second to listOf("succeeded")) to ("refreshFailed" to listOf(listOf(first, second))),
            mapOf(first to listOf("errors"), second to listOf("succeeded")) to ("refreshFailed" to listOf(listOf(first, second))),
            // The first one's parcel was deleted: its check is gone, and the other is still waited for.
            mapOf(second to listOf("running", "succeeded")) to ("ok kotlin.Unit" to listOf(listOf(first, second), listOf(second))),
            mapOf(first to listOf("limited", "succeeded"), second to listOf("succeeded")) to
                ("ok kotlin.Unit" to listOf(listOf(first, second), listOf(first, second))),
        )
        for ((plan, expected) in cases) {
            val transport = jobServer(plan)
            val session = TestSession()
            val started = currentTime
            val now = { Instant.ofEpochMilli(currentTime) }
            assertEquals(expected.first, outcome { client(transport, session, now = now).waitForJobs(listOf(first, second)) })
            assertEquals(expected.first, expected.second, transport.requests.map { it.jobIds() })
            assertEquals(expected.first, List(expected.second.size) { "token" }, session.log)
            // A second poll waits a second, which a shorter Retry-After does not shorten.
            assertEquals(expected.first, (expected.second.size - 1) * 1_000L, currentTime - started)
            assertTrue(transport.requests.all { it.method == "GET" && it.url.startsWith("https://peek.example/api/sync/jobs?ids=") })
        }

        val repeated = jobServer(mapOf(first to listOf("succeeded")))
        client(repeated, TestSession()).waitForJobs(listOf(first, first))
        assertEquals(listOf(listOf(first)), repeated.requests.map { it.jobIds() })

        val none = jobServer(emptyMap())
        client(none, TestSession()).waitForJobs(emptyList())
        assertTrue(none.requests.isEmpty())
    }

    @Test
    fun aRefreshQueuesTheParcelsCheckThenWaitsForIt() = runTest {
        val job = jobs[2]
        val transport = jobServer(
            mapOf(job to listOf("succeeded")),
            first = jsonResponse(200, """{"queued":true,"pending":1,"jobIds":["${job.uuidString}"]}"""),
        )
        val session = TestSession()
        val client = client(transport, session)
        val queued = client.queueRefresh(parcelId)
        assertEquals(listOf(job), queued)
        client.waitForJobs(queued)
        assertEquals(
            listOf(
                "POST https://peek.example/api/packages/40000000-0000-0000-0000-000000000001/sync",
                "GET https://peek.example/api/sync/jobs?ids=42000000-0000-0000-0000-000000000003",
            ),
            transport.requests.map { "${it.method} ${it.url}" },
        )
        assertEquals(listOf("token", "token"), session.log)
        assertEquals(listOf("parcel-refresh success"), analytics)
    }

    @OptIn(ExperimentalCoroutinesApi::class)
    @Test
    fun jobsStillRunningAfterTwoMinutesTimeOut() = runTest {
        val transport = jobServer(mapOf(jobs[0] to listOf("running")))
        val now = { Instant.ofEpochMilli(currentTime) }
        assertEquals("refreshTimeout", outcome { client(transport, TestSession(), now = now).waitForJobs(listOf(jobs[0])) })
        // Polled at 0, 1, 2.5, 4.75, 8.125, 13.1875 and 20.78 seconds, then every ten, and once more as two minutes run out.
        assertEquals(17, transport.requests.size)
        assertEquals(120_000L, currentTime)
    }

    /** A refresh by hand waits 10 s for its checks: they are asked once more as that time runs out. */
    @OptIn(ExperimentalCoroutinesApi::class)
    @Test
    fun aShorterWaitTimesOutWhenItRunsOutAndAsksOnceMoreThen() = runTest {
        val now = { Instant.ofEpochMilli(currentTime) }
        val running = jobServer(mapOf(jobs[0] to listOf("running")))
        assertEquals(
            "refreshTimeout",
            outcome { client(running, TestSession(), now = now).waitForJobs(listOf(jobs[0]), within = java.time.Duration.ofSeconds(10)) },
        )
        // Polled at 0, 1, 2.5, 4.75 and 8.125 seconds, then at 10.
        assertEquals(6, running.requests.size)
        assertEquals(10_000L, currentTime)

        // One that ends in the last moments is heard as it ran out.
        val started = currentTime
        val late = jobServer(mapOf(jobs[1] to listOf("running", "running", "running", "running", "running", "succeeded")))
        assertEquals(
            "ok kotlin.Unit",
            outcome { client(late, TestSession(), now = now).waitForJobs(listOf(jobs[1]), within = java.time.Duration.ofSeconds(10)) },
        )
        assertEquals(10_000L, currentTime - started)
    }

    /** Where each job stands: queued, running or how it ended. One the server no longer knows is left out. */
    @Test
    fun jobStatusesSayWhereEachJobStands() = runTest {
        val transport = jobServer(mapOf(jobs[0] to listOf("queued"), jobs[1] to listOf("running"), jobs[2] to listOf("failed")))
        val unknown = UUID.fromString("42000000-0000-0000-0000-000000000009")
        assertEquals(
            mapOf(jobs[0] to SyncJobStatus.Queued, jobs[1] to SyncJobStatus.Running, jobs[2] to SyncJobStatus.Failed),
            client(transport, TestSession()).jobStatuses(jobs + unknown),
        )
        assertEquals(listOf(jobs + unknown), transport.requests.map { it.jobIds() })
    }

    // Requests without an account

    @Test
    fun anInvitationShowsANameOfTwentyFourScalarsAtMost() = runTest {
        val cases = listOf(
            jsonResponse(200, """{"previewNickname":"Sam"}""") to "ok Sam",
            jsonResponse(200, """{"previewNickname":"${"x".repeat(25)}"}""") to "invalidResponse",
            jsonResponse(200, """{"previewNickname":"${"📦".repeat(24)}"}""") to "ok ${"📦".repeat(24)}",
            // Twenty-four characters of two scalars each.
            jsonResponse(200, """{"previewNickname":"${"e\u0301".repeat(24)}"}""") to "invalidResponse",
            jsonResponse(200, "{}") to "invalidResponse",
            jsonResponse(404, """{"error":"x"}""") to "service(Invitation unavailable)",
            jsonResponse(500) to "serviceFailed(500)",
            // As in Swift, an answer that is no JSON throws the decoder's own error.
            jsonResponse(200, "garbage") to "decoding",
        )
        for ((answer, expected) in cases) {
            val transport = serving(answer)
            assertEquals(expected, outcome { DeliveryApiClient.invitationPreview("SYNTH-CODE", configuration, transport) })
            val request = transport.requests.single()
            assertEquals("POST https://peek.example/api/friends/invite-preview", "${request.method} ${request.url}")
            assertEquals(mapOf("Content-Type" to "application/json"), request.headers)
            assertEquals("""{"code":"SYNTH-CODE"}""", request.body?.decodeToString())
            assertEquals(15.0, request.timeout, 0.0)
            assertTrue(request.handlesCookies)
        }
    }

    @Test
    fun aRefusalReadsOnlyItsOwnAnswer() = runTest {
        val question = NumberRefusalRequest(trackingNumber = "SYNTHREFUSAL01", carrier = CarrierId.NzCouriers)
        val cases = listOf(
            jsonResponse(200, """{"refused":true}""") to "ok true",
            jsonResponse(200, """{"refused":false}""") to "ok false",
            jsonResponse(429) to "serviceFailed(429)",
            jsonResponse(200, "garbage") to "invalidResponse",
            jsonResponse(200, """{"refused":null}""") to "invalidResponse",
        )
        for ((answer, expected) in cases) {
            val transport = serving(answer)
            assertEquals(expected, outcome { DeliveryApiClient.numberRefusal(question, configuration, transport) })
            assertEquals(
                mapOf("Accept" to "application/json", "Content-Type" to "application/json"),
                transport.requests.single().headers,
            )
        }
    }

    @Test
    fun aLinksAnswersAndAKeyWithALineBreak() = runTest {
        val cases = listOf(
            jsonResponse(410, """{"error":"Parcel not shared"}""") to "stopped",
            jsonResponse(404, """{"error":"Parcel unavailable"}""") to "ok null",
            // The proxy's own 404 while the server restarts: the server failing, not a link that leads nowhere.
            jsonResponse(404, "404 page not found\n", mapOf("Content-Type" to "text/plain; charset=utf-8")) to "serverDown(0.0)",
            jsonResponse(429, headers = mapOf("Retry-After" to "12")) to "rateLimited(12.0)",
            // A date already gone.
            jsonResponse(429, headers = mapOf("Retry-After" to "Mon, 21 Sep 2026 14:14:20 GMT")) to "rateLimited(0.0)",
            jsonResponse(503) to "serverDown(0.0)",
            jsonResponse(530, "error code: 1033") to "serverDown(0.0)",
            jsonResponse(200, "{}") to "invalidResponse",
        )
        for ((answer, expected) in cases) {
            val transport = serving(answer)
            assertEquals(expected, outcome { DeliveryApiClient.publicParcel("k7Qm2xHd9RtW", configuration = configuration, transport = transport) })
            val request = transport.requests.single()
            assertEquals("https://peek.example/api/public/parcels/k7Qm2xHd9RtW", request.url)
            assertEquals(mapOf("Accept" to "application/json", "X-Peek-Inputs" to "phoneDigits, carrierQuestion"), request.headers)
            assertFalse(request.handlesCookies)
            assertEquals(15.0, request.timeout, 0.0)
        }
        // URLRequest never sets a value with a line break; other characters go as they are.
        for ((key, sent) in listOf("a\nb" to null, "a\rb" to null, "kéy" to "kéy")) {
            val transport = serving(jsonResponse(404, """{"error":"Parcel unavailable"}"""))
            DeliveryApiClient.publicParcel("k7Qm2xHd9RtW", key, configuration, transport)
            assertEquals(sent, transport.requests.single().header("X-Parcel-Key"))
        }
    }

    @Test
    fun aHeaderIsSetAsURLRequestSetsIt() {
        val request = HttpRequest("https://peek.example", headers = linkedMapOf("X-Broken" to "a\nb", "X-Kept" to "value"))
        assertEquals(mapOf("X-Kept" to "value"), request.headers)
        assertEquals("value", request.header("x-kept"))
        assertEquals("value", request.setting("X-Kept", "line\r\nbreak").header("X-Kept"))
        val replaced = request.setting("x-kept", "new")
        assertEquals(1, replaced.headers.size)
        assertEquals("new", replaced.header("X-KEPT"))
        assertEquals(emptyMap<String, String>(), request.setting("X-KEPT", null).headers)
    }

    // The User-Agent

    @Test
    fun theTransportNamesTheAppUnlessTheRequestDoes() = runTest {
        val transport = RecordingTransport()
        val android = "PeekDeliveryTracker/42 okhttp/4.12.0 Android/16"
        val named = transport.identifying(android)
        named.data(HttpRequest("https://peek.example/api/packages"))
        named.data(HttpRequest("https://peek.example/api/packages", headers = mapOf("user-agent" to "Own/1")))
        assertEquals(listOf(android, "Own/1"), transport.requests.map { it.header("User-Agent") })

        // The iPhone's, which the server reads as the app's (NATIVE_USER_AGENT in src/server/nativeVerification.ts);
        // the Android app's does not match it, so the server never takes it for an iPhone that failed to sign.
        val native = Regex("^PeekDeliveryTracker/\\S+ CFNetwork/\\S+ Darwin/\\S+$")
        val iphone = iosUserAgent(build = "42", cfNetwork = "3826.400.120", darwin = "25.0.0")
        assertEquals("PeekDeliveryTracker/42 CFNetwork/3826.400.120 Darwin/25.0.0", iphone)
        assertTrue(native.matches(iphone))
        assertFalse(native.matches(android))
    }

    // Pure rules

    @Test
    fun retryAfterReadsSecondsAndDatesAsTheIPhoneDoes() {
        // 2026-09-21 14:13:20 UTC, a Monday.
        val now = Instant.ofEpochSecond(1_790_000_000)
        val cases = listOf(
            "12" to "12.0", "1.5" to "1.5", "-3" to "0.0", "abc" to "0.0", null to "0.0", "0x10" to "16.0", "0X10" to "0.0", "inf" to "0.0",
            "nan" to "0.0", "1e3" to "1000.0", "12\u0000x" to "12.0", "-0" to "-0.0", " 12" to "0.0", "12 " to "0.0", "+5" to "5.0", ".5" to "0.5",
            "5." to "5.0", "0x1p4" to "16.0", "0x.8" to "0.5", "1_000" to "0.0", "١٢" to "0.0", "" to "0.0",
            "Mon, 21 Sep 2026 14:14:20 GMT" to "60.0", "Mon, 21 Sep 2026 15:14:20 GMT+1" to "60.0", "Mon, 21 Sep 2026 07:14:20 PDT" to "60.0",
            // The weekday is not checked.
            "Fri, 21 Sep 2026 14:14:20 GMT" to "60.0", "Sun, 06 Sep 2020 12:00:12 GMT" to "0.0",
            // RFC 850 and asctime dates, which DateFormatter's one pattern does not read.
            "Monday, 21-Sep-26 14:14:20 GMT" to "0.0", "Mon Sep 21 14:14:20 2026" to "0.0",
            "mon, 21 sep 2026 14:14:20 gmt" to "60.0", "Mon, 21 Sep 2026 14:14:20 UTC" to "60.0", "Mon, 21 Sep 2026 14:14:20" to "0.0",
            "Mon, 21 Sep 2026 14:14:20.5 GMT" to "0.0", "Mon,  21 Sep 2026 14:14:20 GMT" to "60.0", "Mon, 21 Sep 2026 14:14:20 GMT " to "60.0",
            "Mon, 21 Sep 2026 14:14:20 CEST" to "0.0", "12, 13" to "0.0",
        )
        for ((value, expected) in cases) {
            assertEquals("$value", expected, DeliveryApiClient.retryAfterSeconds(value, now).toString())
        }
    }

    @Test
    fun theLookupCountryIsTheRegionOrItsOverride() {
        val cases = listOf(
            "en-GB" to "GB", "en-UK" to "GB", "en-US-u-rg-gbzzzz" to "GB", "en-US-u-rg-ukzzzz" to null, "en" to null, "en-150" to null,
            "en-EU" to null, "sr-CS" to "RS", "en-XK" to "XK", "fr-CH" to "CH", "en-AQ" to "AQ", "en-u-rg-chzzzz" to "CH",
            "de-DE-u-rg-uszzzz" to "US", "en-US-u-rg-zzzzzz" to null,
        )
        for ((tag, expected) in cases) {
            assertEquals(tag, expected, ParcelLookupCountry.hint(Locale.forLanguageTag(tag)))
        }
    }

    @Test
    fun onlyRequestsThatAskCarriersAreSigned() {
        val id = "40000000-0000-0000-0000-000000000001"
        val cases = listOf(
            "/api/packages" to "POST" to true, "/api/packages" to "GET" to false, "/api/carriers/detect" to "POST" to true,
            "/api/sync" to "POST" to true, "/api/sync" to "post" to false, "/api/sync/" to "POST" to false, "/api/sync/jobs" to "POST" to false,
            "/api/packages/claim" to "POST" to false, "/api/packages/$id/sync" to "POST" to true,
            "/api/packages/${id.lowercase(Locale.ROOT)}/sync" to "POST" to true, "/api/packages/$id/sync/" to "POST" to true,
            "//api/packages/$id//sync" to "POST" to true, "/api/packages/not-a-uuid/sync" to "POST" to false,
            "/api/packages/$id/sync" to "PATCH" to false, "api/packages/$id/sync" to "POST" to true, "/api/packages/$id/sync?x=1" to "POST" to false,
        )
        for ((request, expected) in cases) {
            assertEquals("$request", expected, DeliveryApiClient.signsWithAppAttest(request.first, request.second))
        }
    }

    @Test
    fun anAssertionSignsTheChallengeMethodPathAndBodyHash() {
        val empty = "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
        val cases = listOf(
            HttpRequest("https://peek.example/api/sync", "POST") to "synthetic-assertion-challenge" to
                ("native-request-v1\nsynthetic-assertion-challenge\nPOST\n/api/sync\n$empty" to
                    "440d0d8c02984e4aeaf66043ec0eb036cd481e2a90a1c1826f92ac27bc52b1e9"),
            HttpRequest("https://peek.example/api/public/parcels", "POST", body = """{"trackingNumber":"SYNTHETIC"}""".toByteArray()) to
                "synthetic-assertion-challenge" to
                (
                    "native-request-v1\nsynthetic-assertion-challenge\nPOST\n/api/public/parcels\n" +
                        "bc53d0944c5beeaf316d3a7f4adcc50c1d04a20fbf80bd17e79da6e6a1793fb9" to
                        "00d53fd714f4ed0e5faba66877ae04a93d044097fd2e4c6e9b4fabb6de0cd3d2"
                    ),
            // The path as URL.path reads it: percent escapes decoded, query and fragment left out.
            HttpRequest("https://peek.example/api/caf%C3%A9?a=b#c", body = ByteArray(0)) to "caf\u00e9" to
                ("native-request-v1\ncaf\u00e9\nGET\n/api/caf\u00e9\n$empty" to "ec3e989f8325a24fe745995e79b6a3635d9280972b46b7c30f414575cb05ab8d"),
            HttpRequest("https://peek.example", "DELETE", body = ByteArray(0)) to "synthetic-assertion-challenge" to
                ("native-request-v1\nsynthetic-assertion-challenge\nDELETE\n\n$empty" to "a398765edddbda0f6dad2b813011a71d1ff5d6dc38e2854132a9f9a4a159a156"),
        )
        for ((input, expected) in cases) {
            val payload = NativeVerification.payload(input.first, input.second)
            assertEquals(expected.first, payload)
            assertEquals(expected.second, hex(MessageDigest.getInstance("SHA-256").digest(payload.toByteArray())))
        }
    }

    @Test
    fun aRefusalNeedsTheExactHeader() {
        assertTrue(NativeVerification.needsVerification(HttpResponse(403, mapOf("x-lookup-verification" to "required"))))
        assertFalse(NativeVerification.needsVerification(HttpResponse(403, mapOf("X-Lookup-Verification" to "Required"))))
        assertFalse(NativeVerification.needsVerification(HttpResponse(429, mapOf("X-Lookup-Verification" to "required"))))
        assertFalse(NativeVerification.needsVerification(HttpResponse(403)))
    }
}
