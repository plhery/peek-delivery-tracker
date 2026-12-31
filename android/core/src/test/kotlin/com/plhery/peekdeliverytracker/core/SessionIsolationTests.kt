package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.AppNotice
import com.plhery.peekdeliverytracker.core.api.AppNoticeText
import com.plhery.peekdeliverytracker.core.api.CarrierData
import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.CreatePackageResponse
import com.plhery.peekdeliverytracker.core.api.EmailNote
import com.plhery.peekdeliverytracker.core.api.EmailNoteItemsItem
import com.plhery.peekdeliverytracker.core.api.NotificationPreferences
import com.plhery.peekdeliverytracker.core.api.NotificationPreferencesClock
import com.plhery.peekdeliverytracker.core.api.NotificationPreferencesDistance
import com.plhery.peekdeliverytracker.core.api.PackageListResponse
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.QueueResponse
import com.plhery.peekdeliverytracker.core.api.SameParcelRequestAnswer
import com.plhery.peekdeliverytracker.core.api.SyncJobListResponse
import com.plhery.peekdeliverytracker.core.api.SyncJobResponse
import com.plhery.peekdeliverytracker.core.api.SyncJobStatus
import com.plhery.peekdeliverytracker.core.api.SyncStatus
import com.plhery.peekdeliverytracker.core.api.SyncSummary
import com.plhery.peekdeliverytracker.core.api.TrackingEvent
import com.plhery.peekdeliverytracker.core.api.TrackingStage
import java.io.IOException
import java.time.Duration
import java.time.Instant
import java.time.ZoneId
import java.util.Locale
import java.util.UUID
import kotlin.coroutines.cancellation.CancellationException
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.async
import kotlinx.coroutines.awaitCancellation
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.launch
import kotlinx.coroutines.test.TestScope
import kotlinx.coroutines.test.UnconfinedTestDispatcher
import kotlinx.coroutines.test.advanceTimeBy
import kotlinx.coroutines.test.runCurrent
import kotlinx.coroutines.test.runTest
import kotlinx.serialization.SerializationStrategy
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonNull
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.boolean
import kotlinx.serialization.json.jsonArray
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertSame
import org.junit.Assert.assertTrue
import org.junit.After
import org.junit.Assert.fail
import org.junit.Test

/**
 * SessionIsolationTests in ParcelLogicTests.swift: SessionStore, the API client and ParcelStore under them. What the
 * store leaves to a `Task` runs in the test's `backgroundScope`; the Swift tests' expectations are deferreds and flows.
 */
class SessionIsolationTests {
    private val configuration = AppConfiguration(
        mode = AppConfiguration.Mode.Api, apiBaseUrl = "https://session.test", supabaseUrl = "https://session.test", supabasePublishableKey = "public",
        googleAuthEnabled = false, appleAuthEnabled = true, emailOtpEnabled = true, appGroupIdentifier = "session.test",
    )

    /** `Date()` in the Swift tests, held still. */
    private val now = Instant.parse("2026-09-08T12:00:00Z")

    private fun TestScope.sessionStore(
        transport: HttpTransport,
        persistence: SessionPersistence = MemorySessionPersistence(),
        apple: AppleSignInAuthorizing = StubAppleSignIn(),
    ) = testSessionStore(configuration, backgroundScope, persistence, transport, apple, now = { now })

    private fun RecordingTransport.respond(body: String, status: Int = 200) {
        handler = { jsonResponse(status, body) }
    }

    /** The phone offline: a request that gets no answer is the phone's own trouble, not the server down. */
    private fun RecordingTransport.offline() {
        Maintenance.deviceOnline = { false }
        handler = { throw IOException("The Internet connection appears to be offline.") }
    }

    @After
    fun backOnline() {
        Maintenance.deviceOnline = { true }
    }

    private fun sessionJson(user: AuthUser, expired: Boolean = false, accessToken: String = "access"): String {
        val session = AuthSession(
            accessToken = accessToken, tokenType = "bearer", expiresIn = 3600,
            expiresAt = now.epochSecond + if (expired) -120 else 3600, refreshToken = "refresh", user = user,
        )
        return JsonEncoder.deliveryTracker.encode(AuthSession.serializer(), session).decodeToString()
    }

    private suspend fun authorize(
        session: SessionStore,
        transport: RecordingTransport,
        id: UUID = UUID.randomUUID(),
        expired: Boolean = false,
        email: String = "test@example.com",
    ) {
        val user = AuthUser(id = id, email = email, isAnonymous = false)
        // This phone has told the account its time zone already, so reading the preferences sends nothing back.
        AccountTimeZone.told(ZoneId.systemDefault().id, id, defaults)
        transport.respond(sessionJson(user, expired, accessToken = "token-${id.uuidString}"))
        session.verifyCode(email = email, code = "123456")
    }

    private suspend fun authorizeWithApple(session: SessionStore, transport: RecordingTransport, id: UUID, appleUser: String = "apple-user") {
        val user = AuthUser(
            id = id, email = "relay@example.com", isAnonymous = false,
            identities = listOf(AuthUser.Identity(provider = "apple", identityData = AuthUser.IdentityData(sub = appleUser))),
        )
        transport.respond(sessionJson(user))
        session.signInWithApple()
    }

    private fun verification(): NativeVerification {
        val unsupported = NativeAttestProvider(supported = { false }, generateKey = { "" }, attest = { _, _ -> ByteArray(0) }, assert = { _, _ -> ByteArray(0) })
        return NativeVerification(unsupported, TurnstilePresenter { fail("Unexpected browser check"); "" }, emptyMap(), {}, language = { AppLanguage.En })
    }

    private fun client(session: DeliveryApiClient.Session, transport: HttpTransport) =
        DeliveryApiClient(configuration, session, transport, verification(), deviceName = "Synthetic phone", region = { Locale.UK })

    private fun parcel() = Parcel(
        id = UUID.randomUUID(), trackingNumber = "12345678", label = "Private account A parcel", carrier = CarrierId.Unknown,
        createdAt = "2026-09-08T00:00:00Z", syncStatus = SyncStatus.Ok, notificationsMuted = false,
    )

    private fun packageList(vararg parcels: Parcel): String =
        JsonEncoder.deliveryTracker.encode(PackageListResponse.serializer(), PackageListResponse(parcels.toList())).decodeToString()

    // UserDefaults.standard and the cache's folder, which every store of a Swift test shares.
    private val defaults = MemoryDefaults()
    private val cacheFiles = MemoryParcelCacheFiles()

    private fun TestScope.store(session: SessionStore, transport: HttpTransport): ParcelStore {
        val store = testParcelStore(configuration, session, transport, backgroundScope, defaults, cacheFiles, now = { now })
        return store
    }

    private fun <T> json(serializer: SerializationStrategy<T>, value: T): String = JsonEncoder.deliveryTracker.encode(serializer, value).decodeToString()

    /** A request's JSON body, as the Swift tests' RequestLog reads it. */
    private fun body(request: HttpRequest): JsonObject = request.body?.let { Json.parseToJsonElement(it.decodeToString()).jsonObject } ?: JsonObject(emptyMap())

    /**
     * An account the server can email, which has never chosen. With the clock and units the test store's app shows, so
     * reading them sends nothing back.
     */
    private val emailPreferences = NotificationPreferences(
        enabledStages = NotificationPreset.Important.stages, quietHoursStart = "22:00", quietHoursEnd = "07:00",
        timezone = "Pacific/Auckland", emailOnDelivery = null, emailAvailable = true,
        clock = NotificationPreferencesClock.TwentyFour, distance = NotificationPreferencesDistance.Km,
    )

    /** A parcel as the server answers it, with its two mutes. */
    private fun row(parcel: Parcel, muted: Boolean, emailMuted: Boolean): String =
        """{"id":"${parcel.id.uuidString}","tracking_number":"${parcel.trackingNumber}","label":"${parcel.label}",
         "carrier":"${parcel.carrier.rawValue}","created_at":"${parcel.createdAt}","sync_status":"ok",
         "notifications_muted":$muted,"email_muted":$emailMuted,"tracking_events":[]}"""

    @Test
    fun appleExchangesIdentityTokenWithOriginalNonceAndPersistsSession() = runTest {
        val apple = StubAppleSignIn()
        val persistence = MemorySessionPersistence()
        val user = AuthUser(id = UUID.randomUUID(), email = "relay@example.com", isAnonymous = false)
        val response = sessionJson(user)
        val receivedNonces = mutableListOf<String>()
        val transport = RecordingTransport { request ->
            assertEquals("/auth/v1/token", request.path)
            assertEquals("grant_type=id_token", Url.parse(request.url)?.query)
            assertEquals("POST", request.method)
            val body = Json.parseToJsonElement(request.body!!.decodeToString()).jsonObject.mapValues { it.value.jsonPrimitive.content }
            assertEquals("apple", body["provider"])
            assertEquals("apple-identity-token", body["id_token"])
            receivedNonces += body["nonce"] ?: ""
            jsonResponse(200, response)
        }
        val session = sessionStore(transport, persistence, apple)
        session.signInWithApple()
        assertEquals(user, session.user)
        assertNotNull(persistence.data)
        session.signInWithApple()
        assertEquals(2, receivedNonces.size)
        assertEquals(2, receivedNonces.toSet().size)
        assertTrue(receivedNonces.all { it.length == 64 })
        assertEquals(receivedNonces.map(AppleSignInNonce::digest), apple.nonces)
        assertNotEquals(receivedNonces, apple.nonces)
    }

    @Test
    fun cancelledAppleSignInDoesNotCallTheServerOrSaveASession() = runTest {
        val apple = StubAppleSignIn()
        apple.result = Result.failure(AuthenticationError.OauthCancelled())
        val persistence = MemorySessionPersistence()
        val session = sessionStore(RecordingTransport { throw AssertionError("Cancelled Apple sign-in reached the server") }, persistence, apple)
        try {
            session.signInWithApple()
            fail("Expected cancellation")
        } catch (_: AuthenticationError.OauthCancelled) {
        }
        assertNull(session.user)
        assertNull(persistence.data)
    }

    @Test
    fun appleAuthorizationCannotRestoreASessionAfterSignOut() = runTest {
        val apple = StubAppleSignIn()
        val persistence = MemorySessionPersistence()
        val transport = RecordingTransport()
        val session = sessionStore(transport, persistence, apple)
        authorize(session, transport)
        apple.beforeReturning = { session.forceSignOut() }
        transport.handler = { throw AssertionError("Stale Apple sign-in reached the server") }
        try {
            session.signInWithApple()
            fail("Expected cancellation")
        } catch (_: CancellationException) {
        }
        assertNull(session.user)
        assertNull(persistence.data)
    }

    @Test
    fun deletingAnAppleAccountSignsInWithAppleAgainForARevocationCode() = runTest {
        val apple = StubAppleSignIn()
        val transport = RecordingTransport()
        val session = sessionStore(transport, apple = apple)
        val id = UUID.randomUUID()
        authorizeWithApple(session, transport, id)
        val code = session.reauthenticateWithAppleBeforeDeletion()
        assertEquals("apple-code", code)
        assertEquals(2, apple.nonces.size)
        assertEquals(id, session.user?.id)
    }

    @Test
    fun deletionRefusesAnotherAppleAccountBeforeReachingTheServer() = runTest {
        val transport = RecordingTransport()
        val session = sessionStore(transport)
        authorizeWithApple(session, transport, UUID.randomUUID(), appleUser = "another-apple-user")
        transport.handler = { throw AssertionError("Another Apple Account reached the server") }
        try {
            session.reauthenticateWithAppleBeforeDeletion()
            fail("Expected a refusal")
        } catch (_: AuthenticationError.OtherAppleAccount) {
        }
        assertNotNull(session.user)
    }

    @Test
    fun deletingAnAccountWithoutAppleDoesNotAskForApple() = runTest {
        val apple = StubAppleSignIn()
        val transport = RecordingTransport()
        val session = sessionStore(transport, apple = apple)
        val user = AuthUser(id = UUID.randomUUID(), email = "test@example.com", isAnonymous = false, identities = listOf(AuthUser.Identity(provider = "email")))
        transport.respond(sessionJson(user))
        session.verifyCode(email = "test@example.com", code = "123456")
        val code = session.reauthenticateWithAppleBeforeDeletion()
        assertNull(code)
        assertTrue(apple.nonces.isEmpty())
    }

    /**
     * Android's own, in a build without Firebase Cloud Messaging: an account with parcels on a phone without pushes is
     * never invited to turn them on, where the same account on a phone with them is.
     */
    @Test
    fun aPhoneWithoutPushNeverInvitesTheAccountToTurnThemOn() = runTest {
        for (available in listOf(true, false)) {
            val transport = RecordingTransport()
            val session = sessionStore(transport)
            authorize(session, transport)
            val store = testParcelStore(
                configuration, session, transport, backgroundScope, MemoryDefaults(), now = { now },
                notifications = StubPushNotifications(available = available),
            )
            transport.respond(packageList(parcel()))
            store.load()
            store.refreshNotificationState()
            assertEquals("Pushes available: $available", available, store.shouldInviteNotifications)
        }
    }

    /**
     * Allowed, and the phone's notifications nobody's, the list takes the token for on its way and asks nothing; once
     * registering it fails, with the server or with Firebase, the invitation comes back until a token registers.
     */
    @Test
    fun aTokenThatFailsToRegisterBringsTheInvitationBackUntilOneRegisters() = runTest {
        for (firebase in listOf(false, true)) {
            val transport = RecordingTransport()
            val session = sessionStore(transport)
            authorize(session, transport)
            val store = testParcelStore(
                configuration, session, transport, backgroundScope, MemoryDefaults(), now = { now },
                notifications = StubPushNotifications(status = NotificationAuthorizationStatus.Authorized),
            )
            transport.respond(packageList(parcel()))
            store.load()
            store.refreshNotificationState()
            assertFalse("A token on its way needs no question", store.shouldInviteNotifications)
            if (firebase) {
                store.nativePushTokenFailed()
            } else {
                transport.handler = { jsonResponse(400, """{"error":"invalid_request"}""") }
                store.forwardNativePushToken("synthetic-token", AppLanguage.En)
            }
            assertTrue("Firebase failed: $firebase. A token that failed to register is offered again", store.shouldInviteNotifications)
            transport.handler = { jsonResponse(200, """{"ok":true,"testSent":false}""") }
            store.forwardNativePushToken("synthetic-token", AppLanguage.En)
            assertTrue(store.notificationsEnabledOnDevice)
            assertFalse("Firebase failed: $firebase. Once a token registers, nothing is asked", store.shouldInviteNotifications)
            assertFalse(store.nativePushRegistrationFailedFlow.value)
        }
    }

    /**
     * Android's own (C-D05): a phone without Apple's sign-in (the app's stand-in) deletes an account that uses Apple
     * without asking Apple, and so without the code, whose revocation the server then skips.
     */
    @Test
    fun aPhoneWithoutAppleSignInDeletesAnAppleAccountWithoutItsCode() = runTest {
        val apple = object : AppleSignInAuthorizing {
            var asked = 0

            override suspend fun credential(nonce: String): AppleSignInCredential {
                asked++
                throw AuthenticationError.InvalidResponse()
            }

            override val available: Boolean get() = false
        }
        val transport = RecordingTransport()
        val session = sessionStore(transport, apple = apple)
        val user = AuthUser(
            id = UUID.randomUUID(), email = "relay@example.com", isAnonymous = false,
            identities = listOf(AuthUser.Identity(provider = "apple", identityData = AuthUser.IdentityData(sub = "apple-user"))),
        )
        transport.respond(sessionJson(user))
        session.verifyCode(email = "relay@example.com", code = "123456")
        assertEquals(listOf("apple-user"), session.user?.appleSubjects)
        val store = store(session, transport)
        transport.handler = { request ->
            if (request.method == "DELETE" && request.path == "/api/account") jsonResponse(200, """{"ok":true}""") else jsonResponse(200, "{}")
        }
        store.deleteAccount(confirmation = "relay@example.com")
        assertEquals(0, apple.asked)
        val deletion = transport.requests.single { it.method == "DELETE" && it.path == "/api/account" }
        assertEquals("""{"confirmation":"relay@example.com"}""", deletion.body?.decodeToString())
        assertNull(session.user)
    }

    /**
     * Adapted: the JVM's collector frees reference cycles and nothing here holds a weak reference, so the Swift test's
     * checks that the store outlives its last strong reference and is freed with the client have nothing to check. What
     * stays: the client keeps the store it was given and reads its session, the list under it and, once it signs out,
     * nothing sent.
     */
    @Test
    fun apiClientKeepsSessionAliveWithoutCreatingARetainCycle() = runTest {
        val transport = RecordingTransport()
        val session = sessionStore(transport)
        authorize(session, transport)
        val client = client(session, transport)
        val parcel = parcel()
        transport.respond(packageList(parcel))
        val loaded = client.listPackages()
        assertEquals(listOf(parcel.id), loaded.map { it.id })
        session.forceSignOut()
        val sent = transport.requests.size
        try {
            client.listPackages()
            fail("Expected the signed-out client to stop")
        } catch (_: DeliveryApiError.AuthenticationExpired) {
        }
        assertEquals(sent, transport.requests.size)
    }

    @Test
    fun appAttestRefusalOfASignedInRequestKeepsTheSession() = runTest {
        val transport = RecordingTransport()
        val session = sessionStore(transport)
        authorize(session, transport)
        val client = client(session, transport)
        val signedIn = transport.requests.size
        transport.handler = {
            jsonResponse(403, """{"error":"Please verify this device and try again."}""", mapOf("X-Lookup-Verification" to "required"))
        }
        try {
            client.queueRefreshAll()
            fail("Expected the refusal")
        } catch (_: NativeVerificationFailed) {
        }
        assertNotNull(session.user)
        assertEquals(listOf("/api/sync", "/api/sync"), transport.requests.drop(signedIn).map { it.path })
    }

    @Test
    fun offlineAndServerErrorPreserveExpiredRefreshableSession() = runTest {
        for (serverError in listOf(false, true)) {
            val transport = RecordingTransport()
            val persistence = MemorySessionPersistence()
            val session = sessionStore(transport, persistence)
            authorize(session, transport, expired = true)
            if (serverError) transport.respond("""{"message":"Unavailable"}""", status = 503) else transport.offline()
            val relaunched = sessionStore(transport, persistence)
            relaunched.bootstrap()
            assertNotNull(relaunched.user)
            assertEquals(session.user?.id, relaunched.user?.id)
            assertNotNull(persistence.data)
            // The refresh was asked for, and its failure kept the session.
            assertEquals("/auth/v1/token", transport.requests.last().path)
            relaunched.forceSignOut()
        }
    }

    @Test
    fun invalidRefreshTokenClearsSavedSession() = runTest {
        val transport = RecordingTransport()
        val persistence = MemorySessionPersistence()
        val session = sessionStore(transport, persistence)
        authorize(session, transport, expired = true)
        transport.respond("""{"code":"refresh_token_not_found","message":"Invalid refresh token"}""", status = 400)
        val relaunched = sessionStore(transport, persistence)
        relaunched.bootstrap()
        assertNull(relaunched.user)
        assertNull(persistence.data)
    }

    /**
     * Adapted: nothing on the JVM holds the session weakly, so the Swift test's check that the store keeps the last
     * strong reference to it has nothing to check: the store is given its session. What stays: the store loads the
     * list under it, and a forced sign-out empties the list at once.
     */
    @Test
    fun parcelStoreKeepsSessionAliveForDeferredDeliveryCleanup() = runTest {
        val transport = RecordingTransport()
        val session = sessionStore(transport)
        authorize(session, transport)
        val store = store(session, transport)
        val parcel = parcel()
        transport.respond(packageList(parcel))
        store.load()
        assertEquals(listOf(parcel.id), store.parcels.map { it.id })
        session.forceSignOut()
        assertTrue(store.parcels.isEmpty())
    }

    @Test
    fun forcedSignOutClearsParcelsBeforeNextAccountLoads() = runTest {
        val transport = RecordingTransport()
        val session = sessionStore(transport)
        authorize(session, transport)
        val store = store(session, transport)
        val parcel = parcel()
        transport.respond(packageList(parcel))
        store.load()
        store.undoParcel = parcel
        assertEquals(listOf(parcel.id), store.parcels.map { it.id })
        session.forceSignOut()
        assertTrue(store.parcels.isEmpty())
        assertNull(store.undoParcel)
        val nextUser = UUID.randomUUID()
        authorize(session, transport, id = nextUser)
        transport.offline()
        store.load()
        assertEquals(nextUser, session.user?.id)
        assertTrue(store.parcels.isEmpty())
    }

    @Test
    fun successfulDeleteIsReflectedInOfflineCache() = runTest {
        val transport = RecordingTransport()
        val session = sessionStore(transport)
        authorize(session, transport)
        val store = store(session, transport)
        val parcel = parcel()
        transport.respond(packageList(parcel))
        store.load()
        transport.respond("""{"ok":true}""")
        store.permanentlyDelete(parcel)
        transport.offline()
        val relaunchedStore = store(session, transport)
        relaunchedStore.load()
        assertTrue(relaunchedStore.parcels.isEmpty())
        assertTrue(relaunchedStore.usingCachedData)
    }

    /**
     * What the shop's emails said on an account's parcel is the owner's alone: the saved list keeps it for the page, the
     * widget's snapshot and the launcher's Next delivery never carry it, and Keep in my note sends the note and its
     * removal in one change.
     */
    @Test
    fun anEmailNoteStaysOffTheWidgetAndKeepSendsTheNoteAndItsRemovalInOneChange() = runTest {
        val transport = RecordingTransport()
        val session = sessionStore(transport)
        authorize(session, transport)
        val store = store(session, transport)
        // Words, not digits alone: a snapshot's times hold any run of digits by chance.
        val said = EmailNote(items = listOf(EmailNoteItemsItem("Socks BLUEFERN", 2, "Green")), order = "ORDERMAPLE", pickupCode = "PICKUPHERON")
        val bare = parcel()
        val parcel = bare.copy(
            note = "Door code", emailNote = said,
            trackingEvents = listOf(
                TrackingEvent(id = UUID.randomUUID(), packageId = bare.id, stage = TrackingStage.InTransit, description = "In transit", occurredAt = "2026-09-08T08:00:00Z"),
            ),
        )
        transport.respond(packageList(parcel))
        store.load()
        assertEquals(said, store.parcels.single().emailNote)
        store.refreshDeliverySurfaces()
        runCurrent()
        assertTrue(requireNotNull(DeliveryWidgetSharedStore(defaults).snapshot).parcels.isNotEmpty())
        val widget = defaults.values.filterKeys { it.startsWith("sdt.deliveryWidget") }
        assertTrue(widget.isNotEmpty())
        for ((_, value) in widget) {
            val text = if (value is ByteArray) value.decodeToString() else value.toString()
            for (word in listOf("BLUEFERN", "ORDERMAPLE", "PICKUPHERON")) assertFalse(text, text.contains(word))
        }
        assertTrue(store.nextDeliveries.none { it.toString().contains("BLUEFERN") })

        transport.offline()
        val relaunched = store(session, transport)
        relaunched.load()
        assertEquals(said, relaunched.parcels.single().emailNote)

        val kept = "Door code\n\n2 × Socks BLUEFERN, Green\nOrder ORDERMAPLE\nPickup code: PICKUPHERON"
        transport.respond(json(Parcel.serializer(), parcel.copy(note = kept, emailNote = null)))
        store.removeEmailNote(store.parcels.single(), kept)
        val request = transport.requests.last()
        assertEquals("PATCH", request.method)
        assertEquals("/api/packages/${parcel.id.uuidString}", request.path)
        assertEquals(JsonPrimitive(kept), body(request)["note"])
        assertEquals(JsonPrimitive(true), body(request)["remove_email_note"])
        assertNull(store.parcels.single().emailNote)
        assertEquals(kept, store.parcels.single().note)
    }

    @Test
    fun successfulRenamePersistsForOfflineLaunch() = runTest {
        val transport = RecordingTransport()
        val session = sessionStore(transport)
        authorize(session, transport)
        val store = store(session, transport)
        var parcel = parcel()
        transport.respond(packageList(parcel))
        store.load()
        parcel = parcel.copy(label = "Updated label")
        transport.respond(json(Parcel.serializer(), parcel))
        store.rename(parcel, label = parcel.label)
        transport.offline()
        val relaunchedStore = store(session, transport)
        relaunchedStore.load()
        assertEquals("Updated label", relaunchedStore.parcels.firstOrNull()?.label)
    }

    @Test
    fun lateUnauthorizedResponseCannotSignOutNextAccount() = runTest {
        val transport = RecordingTransport()
        val session = sessionStore(transport)
        authorize(session, transport)
        val store = store(session, transport)
        val started = CompletableDeferred<Unit>()
        val answer = CompletableDeferred<HttpResponse>()
        transport.handler = { request ->
            if (request.path == "/api/packages" && request.method == "GET") {
                started.complete(Unit)
                answer.await()
            } else {
                jsonResponse(200, "{}")
            }
        }
        val pending = async { store.load() }
        started.await()
        session.forceSignOut()
        val nextUser = UUID.randomUUID()
        authorize(session, transport, id = nextUser)
        answer.complete(jsonResponse(401, "{}"))
        pending.await()
        assertEquals(nextUser, session.user?.id)
        assertTrue(store.parcels.isEmpty())
        assertNull(store.errorMessage)
    }

    @Test
    fun listStartedBeforeDeleteCannotRestoreDeletedParcel() = runTest {
        val transport = RecordingTransport()
        val session = sessionStore(transport)
        authorize(session, transport)
        val store = store(session, transport)
        val parcel = parcel()
        val data = packageList(parcel)
        transport.respond(data)
        store.load()
        val started = CompletableDeferred<Unit>()
        val answer = CompletableDeferred<HttpResponse>()
        transport.handler = { request ->
            if (request.path == "/api/packages" && request.method == "GET") {
                started.complete(Unit)
                answer.await()
            } else {
                jsonResponse(200, "{}")
            }
        }
        val pending = async { store.load() }
        started.await()
        transport.respond("""{"ok":true}""")
        store.permanentlyDelete(parcel)
        answer.complete(jsonResponse(200, data))
        pending.await()
        assertTrue(store.parcels.isEmpty())
        transport.offline()
        val relaunchedStore = store(session, transport)
        relaunchedStore.load()
        assertTrue(relaunchedStore.parcels.isEmpty())
    }

    @Test
    fun authOutageDoesNotForceSignOut() = runTest {
        val transport = RecordingTransport()
        val session = sessionStore(transport)
        authorize(session, transport)
        val store = store(session, transport)
        transport.respond("""{"error":"Authentication temporarily unavailable"}""", status = 503)
        store.load()
        assertNotNull(session.user)
        assertFalse(store.authenticationRequired)
    }

    /**
     * A host restart: Cloudflare answers 530 in the server's place. The account's saved list stays, with when it was
     * last read, under a calm notice instead of an error, the sign-in stays, and the notice goes once the server answers.
     */
    @Test
    fun theServerDownForMaintenanceKeepsTheSavedListAndTheSignInAndSaysSoCalmly() = runTest {
        val transport = RecordingTransport()
        val persistence = MemorySessionPersistence()
        val session = sessionStore(transport, persistence)
        authorize(session, transport)
        val store = store(session, transport)
        val list = packageList(parcel())
        transport.respond(list)
        store.load()
        val ids = store.parcels.map { it.id }
        assertEquals(now, store.listReadAt)
        assertTrue(store.listIsWhole)

        // /maintenance.json too: before the edge is in front, nothing says whether the maintenance was announced.
        transport.respond("error code: 1033", status = 530)
        val relaunched = store(session, transport)
        relaunched.load()
        assertEquals(ids, relaunched.parcels.map { it.id })
        assertEquals(MaintenanceNotice.Unannounced, relaunched.serverDown)
        assertNull(relaunched.errorMessage)
        assertFalse(relaunched.authenticationRequired)
        assertEquals(now, relaunched.listReadAt)
        // A saved list isn't all there is: a parcel missing from it wasn't deleted.
        assertFalse(relaunched.listIsWhole)
        assertNotNull(session.user)
        assertNotNull(persistence.data)
        runCurrent()
        assertEquals(1, transport.requests.count { it.path == "/maintenance.json" })

        // Asked again quietly, after five seconds the first time: once the server answers, the notice goes.
        transport.respond(list)
        advanceTimeBy(5_001)
        runCurrent()
        assertNull(relaunched.serverDown)
        assertEquals(ids, relaunched.parcels.map { it.id })
    }

    /** Peek down, then the phone offline too: the list says that alone, and Peek being down again takes its place. */
    @Test
    fun thePhoneOfflineTakesThePlaceOfTheMaintenanceNotice() = runTest {
        val transport = RecordingTransport()
        val session = sessionStore(transport)
        authorize(session, transport)
        val store = store(session, transport)
        transport.respond("error code: 1033", status = 530)
        store.load()
        assertEquals(MaintenanceNotice.Unannounced, store.serverDown)
        assertNull(store.errorMessage)

        transport.offline()
        store.load()
        assertNull(store.serverDown)
        assertNotNull(store.errorMessage)

        Maintenance.deviceOnline = { true }
        transport.respond("error code: 1033", status = 530)
        store.load()
        assertEquals(MaintenanceNotice.Unannounced, store.serverDown)
        assertNull(store.errorMessage)
    }

    /**
     * The app back from the background: its first read goes out on a connection closed while it was away and gets no
     * answer. It is asked again a second later, and the list never says Peek is down.
     */
    @Test
    fun aRequestLostOnAClosedConnectionIsAskedAgainWithoutSayingPeekIsDown() = runTest {
        val transport = RecordingTransport()
        val session = sessionStore(transport)
        authorize(session, transport)
        val store = store(session, transport)
        val list = packageList(parcel())
        var reads = 0
        transport.handler = { request ->
            when {
                request.path != "/api/packages" -> jsonResponse(404, """{"error":"Not found"}""")
                ++reads == 1 -> throw IOException("Connection reset")
                else -> jsonResponse(200, list)
            }
        }
        val shown = mutableListOf<MaintenanceNotice?>()
        backgroundScope.launch(UnconfinedTestDispatcher(testScheduler)) { store.serverDownFlow.collect { shown += it } }

        store.load()
        assertNull(store.serverDown)
        assertNull(store.errorMessage)
        advanceTimeBy(1_001)
        runCurrent()
        assertEquals(2, reads)
        assertEquals(1, store.parcels.size)
        assertEquals("The list said Peek was down for a lost connection", listOf<MaintenanceNotice?>(null), shown)
    }

    /**
     * Still no answer a second later: the list says it can't be reached. The line may be what failed, so no word of a
     * maintenance, until something answers in the server's place.
     */
    @Test
    fun aRequestStillUnansweredASecondLaterSaysPeekCannotBeReached() = runTest {
        val transport = RecordingTransport()
        val session = sessionStore(transport)
        authorize(session, transport)
        val store = store(session, transport)
        transport.handler = { request ->
            if (request.path == "/maintenance.json") jsonResponse(404, "<!doctype html>") else throw IOException("Connection refused")
        }

        store.load()
        assertNull(store.serverDown)
        advanceTimeBy(1_001)
        runCurrent()
        assertEquals(MaintenanceNotice.Unanswered, store.serverDown)
        assertNull(store.errorMessage)
        assertEquals(2, transport.requests.count { it.path == "/api/packages" })
        assertEquals(1, transport.requests.count { it.path == "/maintenance.json" })

        transport.respond("Bad gateway", status = 502)
        store.load()
        assertEquals(MaintenanceNotice.Unannounced, store.serverDown)
        // A request lost on its way after that doesn't take the maintenance back.
        transport.handler = { throw IOException("Connection refused") }
        store.load()
        assertEquals(MaintenanceNotice.Unannounced, store.serverDown)
    }

    /**
     * The edge answers `/maintenance.json` without the server: "nothing announced" after a lost request leaves the
     * notice speaking of the line, and an announced maintenance takes its place. A question lost on the same line is
     * asked again with the next failure.
     */
    @Test
    fun nothingAnnouncedAfterALostRequestIsNoMaintenance() = runTest {
        val transport = RecordingTransport()
        val session = sessionStore(transport)
        authorize(session, transport)
        val store = store(session, transport)
        var edge: String? = """{"planned":false,"mode":null,"since":null,"backAround":null}"""
        val lost: suspend (HttpRequest) -> HttpResponse = { request ->
            edge?.takeIf { request.path == "/maintenance.json" }?.let { jsonResponse(200, it) } ?: throw IOException("Connection refused")
        }
        fun questions() = transport.requests.count { it.path == "/maintenance.json" }
        val shown = mutableListOf<MaintenanceNotice?>()
        backgroundScope.launch(UnconfinedTestDispatcher(testScheduler)) { store.serverDownFlow.collect { shown += it } }

        transport.handler = lost
        store.load()
        advanceTimeBy(1_001)
        runCurrent()
        store.load()
        runCurrent()
        assertEquals(1, questions())
        assertEquals(MaintenanceNotice.Unanswered, store.serverDown)
        assertEquals("A lost request was called a maintenance", listOf(null, MaintenanceNotice.Unanswered), shown)

        transport.respond(packageList(parcel()))
        store.load()
        assertNull(store.serverDown)

        edge = null
        transport.handler = lost
        store.load()
        advanceTimeBy(1_001)
        runCurrent()
        assertEquals(2, questions())
        assertEquals(MaintenanceNotice.Unanswered, store.serverDown)
        edge = """{"planned":true,"mode":"soft","since":null,"backAround":"2026-11-17T15:00:00Z"}"""
        store.load()
        runCurrent()
        assertEquals(MaintenanceNotice(planned = true, backAround = DateParser.date("2026-11-17T15:00:00Z")), store.serverDown)
        assertEquals(3, questions())
    }

    /**
     * A pull to refresh as the app comes back: the check asked for gets no answer and is asked for again a second later,
     * without saying Peek is down. One asked for again that still gets none says so at once, as the pull does. One that
     * waited in vain on a slow line isn't sent again behind the reader's back: the arrow would turn as long again.
     */
    @Test
    fun aRefreshWithNoAnswerIsAskedForAgainBeforeSayingSo() = runTest {
        val transport = RecordingTransport()
        val session = sessionStore(transport)
        authorize(session, transport)
        var waited = Duration.ZERO
        val store = testParcelStore(configuration, session, transport, backgroundScope, defaults, cacheFiles, now = { now + waited })
        val list = packageList(parcel())
        var syncs = 0
        var unanswered = 1
        var wait = Duration.ZERO
        transport.handler = { request ->
            when (request.path) {
                "/api/sync" -> if (++syncs <= unanswered) {
                    waited += wait
                    throw IOException("Connection reset")
                } else jsonResponse(200, """{"queued":false,"pending":0,"jobIds":[]}""")
                "/api/packages" -> jsonResponse(200, list)
                "/maintenance.json" -> jsonResponse(404, "<!doctype html>")
                else -> jsonResponse(404, """{"error":"Not found"}""")
            }
        }
        val shown = mutableListOf<MaintenanceNotice?>()
        backgroundScope.launch(UnconfinedTestDispatcher(testScheduler)) { store.serverDownFlow.collect { shown += it } }

        assertEquals(ParcelStore.RefreshStart.Queued, store.refreshAll())
        assertEquals(2, syncs)
        runCurrent()
        assertFalse(store.refreshing)
        assertNull(store.serverDown)
        assertEquals("The refresh said Peek was down for a lost connection", listOf<MaintenanceNotice?>(null), shown)

        syncs = 0
        unanswered = 2
        try {
            store.refreshAll()
            fail("Expected the server down")
        } catch (_: ServerDown) {
        }
        assertEquals(2, syncs)
        assertEquals(MaintenanceNotice.Unanswered, store.serverDown)
        assertFalse(store.refreshing)

        syncs = 0
        wait = Duration.ofSeconds(30)
        try {
            store.refreshAll()
            fail("Expected no answer")
        } catch (down: ServerDown) {
            assertTrue(down.unanswered)
        }
        assertEquals(1, syncs)
        assertFalse(store.refreshing)
    }

    /**
     * The sign-in server down for an announced maintenance, as the edge answers for it: an expired session's refresh
     * and a refused token's both keep the session, and the list says when Peek should be back, not to sign in again.
     */
    @Test
    fun aSignInServerDownForMaintenanceKeepsTheSessionWithoutAskingToSignInAgain() = runTest {
        val maintenance = """{"error":"Peek is down for maintenance","maintenance":{"planned":true,"mode":"soft","since":null,"backAround":"2026-11-17T15:00:00Z"}}"""
        val announced = MaintenanceNotice(planned = true, backAround = DateParser.date("2026-11-17T15:00:00Z"))
        for (expired in listOf(true, false)) {
            val transport = RecordingTransport()
            val persistence = MemorySessionPersistence()
            val session = sessionStore(transport, persistence)
            authorize(session, transport, expired = expired)
            val store = store(session, transport)
            transport.handler = { request ->
                // An unexpired token the API refuses is refreshed, from a sign-in server that is down.
                if (request.path == "/api/packages") jsonResponse(401, """{"error":"Unauthorized"}""")
                else jsonResponse(503, maintenance, mapOf("Retry-After" to "120"))
            }
            store.load()
            assertEquals("expired: $expired", announced, store.serverDown)
            assertNull(store.errorMessage)
            assertFalse(store.authenticationRequired)
            assertNotNull(session.user)
            assertNotNull(persistence.data)
        }
    }

    /**
     * C-ST29: a sign-in the server refuses even with a fresh token ends the session (`endRefusedSession`), and the
     * answer, the old session's, leaves the store as it is: no error and no "sign in again", as the iPhone's `load()`
     * drops an answer once `session.generation` has moved on. The sign-in screen that follows says why.
     */
    @Test
    fun aSignInTheServerRefusesEndsTheSessionWithNoErrorLeftBehind() = runTest {
        val transport = RecordingTransport()
        val session = sessionStore(transport)
        val user = AuthUser(id = UUID.randomUUID(), email = "test@example.com", isAnonymous = false)
        authorize(session, transport, id = user.id)
        val store = store(session, transport)
        transport.handler = { request ->
            if (request.path.orEmpty().endsWith("/token")) jsonResponse(200, sessionJson(user, accessToken = "refreshed"))
            else jsonResponse(401, """{"error":"Unauthorized"}""")
        }
        store.load()
        assertNull(session.user)
        assertTrue(session.signInExpired)
        assertTrue(transport.requests.any { it.path.orEmpty().endsWith("/token") })
        assertFalse(store.authenticationRequired)
        assertNull(store.errorMessage)
    }

    /** Adapted: StateFlow drops an equal value, so the list being the same instance shows it was not set again. */
    @Test
    fun unchangedPollKeepsTheListWithoutRepublishing() = runTest {
        val transport = RecordingTransport()
        val session = sessionStore(transport)
        authorize(session, transport)
        val store = store(session, transport)
        transport.respond(packageList(parcel()))
        store.load()
        val shown = store.parcels
        store.load()
        assertSame(shown, store.parcels)
        assertEquals(1, store.parcels.size)
    }

    @Test
    fun reopenedAccountShowsItsSavedParcelsBeforeTheServerAnswers() = runTest {
        val transport = RecordingTransport()
        val persistence = MemorySessionPersistence()
        val session = sessionStore(transport, persistence)
        authorize(session, transport)
        val saved = parcel()
        transport.respond(packageList(saved))
        store(session, transport).load()

        val relaunched = sessionStore(transport, persistence)
        val relaunchedStore = store(relaunched, transport)
        transport.offline()
        relaunched.bootstrap()
        assertEquals(listOf(saved.id), relaunchedStore.parcels.map { it.id })
        assertFalse(relaunchedStore.loading)
        relaunchedStore.load()
        assertEquals(listOf(saved.id), relaunchedStore.parcels.map { it.id })
        assertTrue(relaunchedStore.usingCachedData)
    }

    @Test
    fun archivedParcelLeavesTheListBeforeTheServerAnswers() = runTest {
        val transport = RecordingTransport()
        val session = sessionStore(transport)
        authorize(session, transport)
        val store = store(session, transport)
        val parcel = parcel()
        transport.respond(packageList(parcel))
        store.load()
        for (accepted in listOf(false, true)) {
            val started = CompletableDeferred<Unit>()
            val answer = CompletableDeferred<HttpResponse>()
            transport.handler = { request ->
                if (request.method == "DELETE") {
                    started.complete(Unit)
                    answer.await()
                } else {
                    jsonResponse(200, "{}")
                }
            }
            val archiving = async {
                try {
                    store.archive(parcel)
                    null
                } catch (error: Exception) {
                    error
                }
            }
            started.await()
            assertEquals(true, store.parcels.firstOrNull()?.isArchived)
            assertNull(store.undoParcel)
            if (accepted) {
                answer.complete(jsonResponse(200, """{"ok":true}"""))
                assertNull(archiving.await())
                assertEquals(true, store.parcels.firstOrNull()?.isArchived)
                assertEquals(parcel.id, store.undoParcel?.id)
            } else {
                answer.complete(jsonResponse(500, """{"error":"Archive unavailable"}"""))
                assertNotNull("Expected the refusal", archiving.await())
                assertEquals(false, store.parcels.firstOrNull()?.isArchived)
            }
        }
    }

    @Test
    fun refreshReturnsOnceQueuedAndReportsCompletion() = runTest {
        val transport = RecordingTransport()
        val session = sessionStore(transport)
        authorize(session, transport)
        val store = store(session, transport)
        val job = UUID.randomUUID()
        val parcel = parcel()
        val queued = json(QueueResponse.serializer(), QueueResponse(queued = true, pending = 1, jobIds = listOf(job)))
        val jobs = json(
            SyncJobListResponse.serializer(),
            SyncJobListResponse(listOf(SyncJobResponse(id = job, status = SyncJobStatus.Succeeded, requestedAt = "2026-09-25T10:00:00Z"))),
        )
        val list = packageList(parcel)
        val jobsRequested = CompletableDeferred<Unit>()
        val jobsAnswer = CompletableDeferred<HttpResponse>()
        transport.handler = { request ->
            when (request.method to request.path) {
                "POST" to "/api/sync" -> jsonResponse(202, queued)
                "GET" to "/api/sync/jobs" -> {
                    jobsRequested.complete(Unit)
                    jobsAnswer.await()
                }
                else -> jsonResponse(200, list)
            }
        }
        val start = store.refreshAll()
        assertEquals(ParcelStore.RefreshStart.Queued, start)
        assertTrue(store.refreshing)
        jobsRequested.await()
        assertTrue(store.refreshing)
        jobsAnswer.complete(jsonResponse(200, jobs))
        val outcome = store.refreshOutcomeFlow.first { it != null }
        assertFalse(store.refreshing)
        // The parcel was not on the list before the check.
        assertEquals(ParcelStore.RefreshResult.Updated, outcome?.result)
        assertEquals(listOf(parcel.id), store.parcels.map { it.id })
    }

    /** Starts a check of every parcel and waits for the outcome the store reports once it is done. */
    private suspend fun refreshOutcome(store: ParcelStore): ParcelStore.RefreshResult? {
        val previous = store.refreshOutcome?.id
        assertEquals(ParcelStore.RefreshStart.Queued, store.refreshAll())
        return store.refreshOutcomeFlow.first { it != null && it.id != previous }?.result
    }

    /**
     * The checks can succeed just as the connection drops: the list read after them failing is a failed refresh, not
     * "No new updates" beside the warning.
     */
    @Test
    fun refreshSaysUnchangedOnlyAfterReadingTheListAndFailsWhenTheReadFails() = runTest {
        val transport = RecordingTransport()
        val session = sessionStore(transport)
        authorize(session, transport)
        val store = store(session, transport)
        val job = UUID.randomUUID()
        val list = packageList(parcel())
        transport.respond(list)
        store.load()
        val queued = json(QueueResponse.serializer(), QueueResponse(queued = true, pending = 1, jobIds = listOf(job)))
        val jobs = json(
            SyncJobListResponse.serializer(),
            SyncJobListResponse(listOf(SyncJobResponse(id = job, status = SyncJobStatus.Succeeded, requestedAt = "2026-09-25T10:00:00Z"))),
        )
        var listOnline = true
        Maintenance.deviceOnline = { listOnline }
        transport.handler = { request ->
            when (request.method to request.path) {
                "POST" to "/api/sync" -> jsonResponse(202, queued)
                "GET" to "/api/sync/jobs" -> jsonResponse(200, jobs)
                else -> if (listOnline) jsonResponse(200, list) else throw IOException("The Internet connection appears to be offline.")
            }
        }
        // The same list, read again, has nothing new.
        assertEquals(ParcelStore.RefreshResult.Unchanged, refreshOutcome(store))
        assertNull(store.errorMessage)

        listOnline = false
        val failed = refreshOutcome(store)
        val message = store.errorMessage ?: return@runTest fail("Expected the warning")
        assertEquals(ParcelStore.RefreshResult.Failed(message), failed)
        assertFalse(store.refreshing)
    }

    /**
     * A read that lands while the refresh's own is on its way has the list, so the refresh's answer is set aside: it was
     * not compared, so it is not "No new updates".
     */
    @Test
    fun refreshWhoseReadIsSetAsideIsStillChecking() = runTest {
        val transport = RecordingTransport()
        val session = sessionStore(transport)
        authorize(session, transport)
        val store = store(session, transport)
        val job = UUID.randomUUID()
        val list = packageList(parcel())
        transport.respond(list)
        store.load()
        val queued = json(QueueResponse.serializer(), QueueResponse(queued = true, pending = 1, jobIds = listOf(job)))
        val jobs = json(
            SyncJobListResponse.serializer(),
            SyncJobListResponse(listOf(SyncJobResponse(id = job, status = SyncJobStatus.Succeeded, requestedAt = "2026-09-25T10:00:00Z"))),
        )
        val refreshRead = CompletableDeferred<Unit>()
        val refreshAnswer = CompletableDeferred<HttpResponse>()
        var reads = 0
        transport.handler = { request ->
            when (request.method to request.path) {
                "POST" to "/api/sync" -> jsonResponse(202, queued)
                "GET" to "/api/sync/jobs" -> jsonResponse(200, jobs)
                else -> {
                    reads += 1
                    if (reads == 1) {
                        refreshRead.complete(Unit)
                        refreshAnswer.await()
                    } else {
                        jsonResponse(200, list)
                    }
                }
            }
        }
        assertEquals(ParcelStore.RefreshStart.Queued, store.refreshAll())
        refreshRead.await()
        // A poll reads the list meanwhile and lands first.
        store.load()
        refreshAnswer.complete(jsonResponse(200, list))
        val outcome = store.refreshOutcomeFlow.first { it != null }
        assertEquals(ParcelStore.RefreshResult.StillChecking, outcome?.result)
        assertFalse(store.refreshing)
        assertNull(store.errorMessage)
    }

    @Test
    fun signingOutForgetsTheTimeZoneTheAccountWasTold() = runTest {
        val transport = RecordingTransport()
        val session = sessionStore(transport)
        val owner = UUID.randomUUID()
        val here = ZoneId.systemDefault().id
        store(session, transport)
        authorize(session, transport, id = owner)
        assertFalse(AccountTimeZone.isNews(here, owner, defaults))
        session.forceSignOut()
        assertTrue(AccountTimeZone.isNews(here, owner, defaults))
    }

    @Test
    fun aTimeZoneAnsweredAfterSigningOutIsNotKeptAsTold() = runTest {
        val transport = RecordingTransport()
        val session = sessionStore(transport)
        val owner = UUID.randomUUID()
        val here = ZoneId.systemDefault().id
        val store = store(session, transport)
        authorize(session, transport, id = owner)
        AccountTimeZone.forget(owner, defaults)
        val preferences = json(NotificationPreferences.serializer(), emailPreferences)
        val sent = CompletableDeferred<Unit>()
        val answer = CompletableDeferred<HttpResponse>()
        transport.handler = { request ->
            if (request.method == "PATCH") { sent.complete(Unit); answer.await() } else jsonResponse(200, preferences)
        }
        store.loadNotificationPreferences()
        sent.await()
        session.forceSignOut()
        answer.complete(jsonResponse(200, preferences))
        runCurrent()
        assertTrue(AccountTimeZone.isNews(here, owner, defaults))
        assertNull(store.notificationPreferences)
    }

    @Test
    fun emailSwitchSendsOnlyTheChoiceAndShowsTheServersAnswer() = runTest {
        val transport = RecordingTransport()
        val session = sessionStore(transport)
        authorize(session, transport, email = "alex@example.com")
        val store = store(session, transport)
        assertNull(store.deliveryEmail)
        val saved = emailPreferences
        transport.respond(json(NotificationPreferences.serializer(), saved))
        store.loadNotificationPreferences()
        val offered = store.deliveryEmail ?: return@runTest fail("Expected the delivery email")
        assertEquals("alex@example.com", offered.address)
        assertNull(offered.choice)

        val answer = saved.copy(emailOnDelivery = true)
        transport.respond(json(NotificationPreferences.serializer(), answer))
        val before = transport.requests.size
        store.setEmailOnDelivery(true)
        val log = transport.requests.drop(before)
        assertEquals(listOf("PATCH"), log.map { it.method })
        assertEquals("/api/push/preferences", log.first().path)
        val sent = body(log.first())
        // Only the choice goes: events chosen elsewhere since this phone read them stay.
        assertEquals(setOf("emailOnDelivery"), sent.keys)
        assertEquals(true, sent["emailOnDelivery"]?.jsonPrimitive?.boolean)
        assertEquals(true, store.deliveryEmail?.isOn)

        // Saving a preset afterwards sends the events alone and clears the retired quiet hours: an email switched off
        // from its link since this phone read it stays off.
        val draft = NotificationPreferencesDraft(store.notificationPreferences).copy(preset = NotificationPreset.DeliveryDay)
        var presetAnswer = draft.preferences(timezone = "Europe/Zurich").copy(emailOnDelivery = true, emailAvailable = true)
        transport.respond(json(NotificationPreferences.serializer(), presetAnswer))
        store.saveNotificationPreferences(draft.preferences(timezone = "Europe/Zurich"))
        val preset = body(transport.requests.last())
        assertEquals(setOf("enabledStages", "quietHoursStart", "quietHoursEnd"), preset.keys)
        assertEquals(JsonNull, preset["quietHoursStart"])
        assertEquals(JsonNull, preset["quietHoursEnd"])
        assertEquals(NotificationPreset.DeliveryDay.stages.map { it.rawValue }, preset["enabledStages"]?.jsonArray?.map { it.jsonPrimitive.content })
        assertEquals(NotificationPreset.DeliveryDay.stages, store.notificationPreferences?.enabledStages)
        assertEquals(true, store.deliveryEmail?.isOn)

        // A refusal leaves what was saved.
        transport.respond("""{"error":"This account cannot be emailed"}""", status = 409)
        try {
            store.setEmailOnDelivery(false)
            fail("Expected the refusal")
        } catch (_: DeliveryApiError) {
        }
        assertEquals(true, store.deliveryEmail?.isOn)

        // The state is the server's answer, whatever was asked.
        presetAnswer = presetAnswer.copy(emailOnDelivery = false)
        transport.respond(json(NotificationPreferences.serializer(), presetAnswer))
        store.setEmailOnDelivery(true)
        assertEquals(false, store.deliveryEmail?.choice)

        // Once the server cannot email the account, there is nothing to switch.
        presetAnswer = presetAnswer.copy(emailAvailable = false)
        transport.respond(json(NotificationPreferences.serializer(), presetAnswer))
        store.loadNotificationPreferences()
        assertNull(store.deliveryEmail)
        transport.respond("{}")
        val silent = transport.requests.size
        store.setEmailOnDelivery(true)
        assertEquals(silent, transport.requests.size)
    }

    @Test
    fun aReadThatBeganBeforeTheEmailWasSwitchedCannotUndoIt() = runTest {
        val transport = RecordingTransport()
        val session = sessionStore(transport)
        authorize(session, transport, email = "alex@example.com")
        val store = store(session, transport)
        val saved = emailPreferences
        val stale = json(NotificationPreferences.serializer(), saved)
        transport.respond(stale)
        store.loadNotificationPreferences()
        val answered = json(NotificationPreferences.serializer(), saved.copy(emailOnDelivery = true))
        val started = CompletableDeferred<Unit>()
        val read = CompletableDeferred<HttpResponse>()
        transport.handler = { request ->
            if (request.method == "GET") {
                started.complete(Unit)
                read.await()
            } else {
                jsonResponse(200, answered)
            }
        }
        val reading = async { store.loadNotificationPreferences() }
        started.await()
        store.setEmailOnDelivery(true)
        read.complete(jsonResponse(200, stale))
        reading.await()
        assertEquals(true, store.deliveryEmail?.isOn)
    }

    @Test
    fun returningToTheAppReadsTheEmailChoiceAgain() = runTest {
        val transport = RecordingTransport()
        val session = sessionStore(transport)
        authorize(session, transport, email = "alex@example.com")
        val store = store(session, transport)
        var saved = emailPreferences.copy(emailOnDelivery = true)
        transport.respond(json(NotificationPreferences.serializer(), saved))
        store.loadNotificationPreferences()
        assertEquals(true, store.deliveryEmail?.isOn)

        // Meanwhile the email was switched off from a link in an email.
        saved = saved.copy(emailOnDelivery = false)
        val switchedOff = json(NotificationPreferences.serializer(), saved)
        val list = packageList()
        val before = transport.requests.size
        transport.handler = { request -> jsonResponse(200, if (request.path == "/api/push/preferences") switchedOff else list) }
        // The launch loads the preferences itself: only a return reads them again.
        store.setActive(true)
        store.setActive(false)
        store.setActive(true)
        store.notificationPreferencesFlow.first { it?.emailOnDelivery == false }
        runCurrent()
        assertEquals(false, store.deliveryEmail?.choice)
        assertEquals(listOf("GET"), transport.requests.drop(before).filter { it.path == "/api/push/preferences" }.map { it.method })
    }

    /**
     * One parcel under two numbers (`store.answerSameParcel(_:_:)`): Merge posts the answer, leaves the kept parcel in
     * the list in the other's place and loads the list again; Undo brings the other back; Hide changes the kept parcel
     * alone, with no list loaded. The demo asks nothing.
     */
    @Test
    fun aMergeLeavesTheKeptParcelAndUndoBringsTheOtherBack() = runTest {
        val transport = RecordingTransport()
        val session = sessionStore(transport)
        authorize(session, transport, email = "alex@example.com")
        val store = store(session, transport)
        val kept = parcel()
        val other = parcel().copy(trackingNumber = "87654321", label = "", carrierData = CarrierData(sameParcelAs = kept.id))
        val merged = kept.copy(
            carrierData = CarrierData(mergedPackageId = other.id, mergedTrackingNumber = other.trackingNumber, mergedAt = "2026-12-02T12:00:00Z"),
        )
        var list = listOf(kept, other)
        var answer = merged
        // What a page open under the merged parcel's id finds while Undo reads the list again.
        var otherPageWhileReading: Boolean? = null
        transport.handler = { request ->
            if (request.method == "GET" && answer == kept) {
                otherPageWhileReading = store.parcels.any { it.id == other.id || it.carrierData?.mergedPackageId == other.id }
            }
            if (request.method == "POST") jsonResponse(200, json(Parcel.serializer(), answer)) else jsonResponse(200, packageList(*list.toTypedArray()))
        }
        store.load()
        assertEquals(listOf(kept.id, other.id), store.parcels.map { it.id })

        var before = transport.requests.size
        list = listOf(merged)
        store.answerSameParcel(other, SameParcelRequestAnswer.Merge)
        var log = transport.requests.drop(before)
        assertEquals("/api/packages/${other.id.uuidString}/same-parcel", log.first().path)
        assertEquals("POST", log.first().method)
        assertEquals(JsonObject(mapOf("answer" to JsonPrimitive("merge"))), body(log.first()))
        assertEquals(listOf("GET"), log.drop(1).filter { it.path == "/api/packages" }.map { it.method })
        assertEquals(listOf(kept.id), store.parcels.map { it.id })
        assertEquals(other.id, store.parcels.single().carrierData?.mergedPackageId)

        before = transport.requests.size
        list = listOf(kept, other.copy(carrierData = null))
        answer = kept
        store.answerSameParcel(merged, SameParcelRequestAnswer.Undo)
        log = transport.requests.drop(before)
        assertEquals(JsonObject(mapOf("answer" to JsonPrimitive("undo"))), body(log.first()))
        assertEquals(setOf(kept.id, other.id), store.parcels.map { it.id }.toSet())
        assertNull(store.parcels.first { it.id == kept.id }.carrierData?.mergedPackageId)
        assertEquals(true, otherPageWhileReading)

        before = transport.requests.size
        answer = merged.copy(carrierData = merged.carrierData?.copy(mergedDismissedAt = "2026-12-02T13:00:00Z"))
        store.answerSameParcel(merged, SameParcelRequestAnswer.Dismiss)
        log = transport.requests.drop(before)
        assertEquals(listOf("POST"), log.map { it.method })
        assertEquals("2026-12-02T13:00:00Z", store.parcels.first { it.id == kept.id }.carrierData?.mergedDismissedAt)
    }

    @Test
    fun aParcelsAlertsAreSavedOneFieldAtATimeAndKeptForAnOfflineLaunch() = runTest {
        val transport = RecordingTransport()
        val session = sessionStore(transport)
        authorize(session, transport, email = "alex@example.com")
        val store = store(session, transport)
        val parcel = parcel()
        transport.respond(packageList(parcel))
        store.load()
        assertNull(store.parcels.firstOrNull()?.emailMuted)

        var before = transport.requests.size
        transport.respond(row(parcel, muted = false, emailMuted = true))
        store.setEmailMuted(parcel, muted = true)
        val log = transport.requests.drop(before)
        assertEquals(listOf("PATCH"), log.map { it.method })
        assertEquals("/api/packages/${parcel.id.uuidString}/notifications", log.first().path)
        assertEquals(JsonObject(mapOf("emailMuted" to JsonPrimitive(true))), body(log.first()))
        assertEquals(true, store.parcels.firstOrNull()?.emailMuted)
        assertEquals(false, store.parcels.firstOrNull()?.notificationsMuted)

        before = transport.requests.size
        transport.respond(row(parcel, muted = true, emailMuted = true))
        store.setMuted(parcel, muted = true)
        assertEquals(JsonObject(mapOf("muted" to JsonPrimitive(true))), body(transport.requests.drop(before).last()))
        assertEquals(true, store.parcels.firstOrNull()?.allAlertsMuted)

        // A refusal leaves the parcel as it was.
        transport.respond("""{"error":"Alerts unavailable"}""", status = 400)
        try {
            store.setEmailMuted(parcel, muted = false)
            fail("Expected the refusal")
        } catch (_: DeliveryApiError) {
        }
        assertEquals(true, store.parcels.firstOrNull()?.emailMuted)

        transport.offline()
        val relaunchedStore = store(session, transport)
        relaunchedStore.load()
        assertEquals(true, relaunchedStore.parcels.firstOrNull()?.emailMuted)
        assertEquals(true, relaunchedStore.parcels.firstOrNull()?.notificationsMuted)
    }

    @Test
    fun demoHasNoDeliveryEmail() = runTest {
        val transport = RecordingTransport()
        val session = testSessionStore(configuration, backgroundScope, transport = transport, defaults = defaults, now = { now })
        session.enterDemo()
        val store = store(session, transport)
        transport.respond(json(NotificationPreferences.serializer(), emailPreferences))
        store.loadNotificationPreferences()
        assertNotNull(store.notificationPreferences)
        assertNull(store.deliveryEmail)
        store.setEmailOnDelivery(true)
        assertNull(store.notificationPreferences?.emailOnDelivery)
        assertTrue(transport.requests.isEmpty())
    }

    /** The server's notice goes with the account it was heard for, as ParcelStore.swift's `heard(nil)`: a sign-in or the demo shows none. */
    @Test
    fun theServersNoticeGoesWithTheIdentityItWasHeardFor() = runTest {
        val notice = AppNotice(UUID.fromString("51000000-0000-4000-8000-000000000001"), listOf(AppNoticeText("en", "An update is on its way.")))
        val transport = RecordingTransport()
        val session = sessionStore(transport)
        val notices = AppNotices(MemoryDefaults(), header = null)
        testParcelStore(configuration, session, transport, backgroundScope, defaults, cacheFiles, now = { now }, appNotices = notices)
        notices.heard(notice)
        assertEquals(notice, notices.shown.value)
        authorize(session, transport)
        assertNull(notices.shown.value)

        val demo = testSessionStore(configuration, backgroundScope, transport = transport, defaults = MemoryDefaults(), now = { now })
        val demoNotices = AppNotices(MemoryDefaults(), header = null)
        testParcelStore(configuration, demo, transport, backgroundScope, MemoryDefaults(), MemoryParcelCacheFiles(), appNotices = demoNotices)
        demoNotices.heard(notice)
        demo.enterDemo()
        assertNull(demoNotices.shown.value)
    }

    @Test
    fun refusedRefreshTokenSignsOutInEitherErrorShape() = runTest {
        // Supabase Auth's answer with X-Supabase-Api-Version, and its older one, whose `code` is the HTTP status.
        val answers = listOf(
            """{"code":"refresh_token_not_found","message":"Invalid Refresh Token: Refresh Token Not Found"}""",
            """{"code":400,"error_code":"refresh_token_not_found","msg":"Invalid Refresh Token: Refresh Token Not Found"}""",
        )
        for (answer in answers) {
            val transport = RecordingTransport()
            val persistence = MemorySessionPersistence()
            val session = sessionStore(transport, persistence)
            authorize(session, transport, expired = true)
            val versions = mutableListOf<String?>()
            transport.handler = { request ->
                versions += request.header("X-Supabase-Api-Version")
                jsonResponse(400, answer)
            }
            try {
                session.accessToken()
                fail("Expected the refusal")
            } catch (_: AuthenticationError.MissingSession) {
            }
            assertNull(session.user)
            assertNull(persistence.data)
            assertEquals(listOf<String?>("2024-01-01"), versions)
        }
    }

    @Test
    fun authErrorInTheOlderShapeKeepsItsMessage() = runTest {
        val transport = RecordingTransport()
        val session = sessionStore(transport)
        transport.respond("""{"code":403,"error_code":"otp_expired","msg":"Token has expired or is invalid"}""", status = 403)
        try {
            session.verifyCode(email = "test@example.com", code = "123456")
            fail("Expected the refusal")
        } catch (error: AuthenticationError.Server) {
            assertEquals("Token has expired or is invalid", error.serverMessage)
        }
    }

    @Test
    fun refreshBegunBeforeTheAccountChangedDoesNotHoldUpLaterOnes() = runTest {
        val transport = RecordingTransport()
        val session = sessionStore(transport)
        val id = UUID.randomUUID()
        authorize(session, transport, id = id, expired = true)
        val started = CompletableDeferred<Unit>()
        val complete = CompletableDeferred<HttpResponse>()
        transport.handler = {
            started.complete(Unit)
            complete.await()
        }
        val stale = async { runCatching { session.accessToken() } }
        started.await()
        // The account changes while the refresh is under way, without the session being cleared first.
        session.showSignIn()
        authorize(session, transport, id = id, expired = true)
        val fresh = json(
            AuthSession.serializer(),
            AuthSession(
                accessToken = "fresh", tokenType = "bearer", expiresIn = 3600, expiresAt = now.epochSecond + 3600, refreshToken = "next",
                user = AuthUser(id = id, email = "test@example.com", isAnonymous = false),
            ),
        )
        complete.complete(jsonResponse(200, fresh))
        val failure = stale.await().exceptionOrNull()
        assertTrue("Expected the stale refresh to give way, got $failure", failure is CancellationException)
        transport.respond(fresh)
        val token = session.accessToken()
        assertEquals("fresh", token)
    }

    @Test
    fun signingOutWithAnExpiredTokenRefreshesItForTheServer() = runTest {
        val transport = RecordingTransport()
        val session = sessionStore(transport)
        val id = UUID.randomUUID()
        authorize(session, transport, id = id, expired = true)
        val fresh = json(
            AuthSession.serializer(),
            AuthSession(
                accessToken = "fresh", tokenType = "bearer", expiresIn = 3600, expiresAt = now.epochSecond + 3600, refreshToken = "next",
                user = AuthUser(id = id, email = "test@example.com", isAnonymous = false),
            ),
        )
        val calls = mutableListOf<String>()
        transport.handler = { request ->
            val query = Url.parse(request.url)?.query
            calls += "${request.path}?${query ?: ""} ${request.header("Authorization") ?: "-"}"
            if (query == "grant_type=refresh_token") jsonResponse(200, fresh) else jsonResponse(204)
        }
        session.signOut()
        assertNull(session.user)
        assertEquals(listOf("/auth/v1/token?grant_type=refresh_token -", "/auth/v1/logout?scope=local Bearer fresh"), calls)
    }

    @Test
    fun aSessionWhoseExpiryAnIntCannotHoldIsKept() = runTest {
        val transport = RecordingTransport()
        val session = sessionStore(transport)
        val user = AuthUser(id = UUID.randomUUID(), email = "test@example.com", isAnonymous = false)
        transport.respond(
            json(
                AuthSession.serializer(),
                AuthSession(accessToken = "access", tokenType = "bearer", expiresIn = Long.MAX_VALUE, expiresAt = null, refreshToken = "refresh", user = user),
            ),
        )
        session.verifyCode(email = "test@example.com", code = "123456")
        assertEquals(user.id, session.user?.id)
        val token = session.accessToken()
        assertEquals("access", token)
    }

    @Test
    fun lateNotificationAnswersForThePreviousAccountShowNoError() = runTest {
        for (path in listOf("/api/push/preferences", "/api/push/devices")) {
            val transport = RecordingTransport()
            val session = sessionStore(transport)
            authorize(session, transport)
            val store = store(session, transport)
            val started = CompletableDeferred<Unit>()
            val complete = CompletableDeferred<HttpResponse>()
            transport.handler = { request ->
                if (request.path == path) {
                    started.complete(Unit)
                    complete.await()
                } else {
                    jsonResponse(200, "{}")
                }
            }
            // The token goes only while this device's notifications are on and belong to the account signed in.
            for (key in listOf("sdt.notificationsDeviceOptOut", "sdt.notificationsOwner.v1")) defaults.removeObject(forKey = key)
            val pending = async {
                if (path == "/api/push/preferences") store.loadNotificationPreferences() else store.forwardNativePushToken("synthetic-token", AppLanguage.En)
            }
            started.await()
            session.forceSignOut()
            authorize(session, transport, id = UUID.randomUUID())
            complete.complete(jsonResponse(500, """{"error":"Unavailable"}"""))
            pending.await()
            assertNull(path, store.notificationError)
        }
    }

    @Test
    fun signingBackInBringsTheDevicesNotificationsBackAndAnotherAccountIsAsked() = runTest {
        val transport = RecordingTransport()
        val session = sessionStore(transport)
        val owner = UUID.randomUUID()
        authorize(session, transport, id = owner)
        val store = store(session, transport)
        for (key in listOf("sdt.notificationsDeviceOptOut", "sdt.notificationsOwner.v1")) defaults.removeObject(forKey = key)
        var registrations = 0
        val answer: suspend (HttpRequest) -> HttpResponse = { request ->
            if (request.method == "POST" && request.path == "/api/push/devices") registrations += 1
            jsonResponse(200, """{"ok":true,"testSent":false}""")
        }
        transport.handler = answer
        store.forwardNativePushToken("synthetic-token", AppLanguage.En)
        assertEquals(1, registrations)
        // Signing out, or a session that ends, takes the token away without saying no for the person.
        session.forceSignOut()
        assertFalse(defaults.bool(forKey = "sdt.notificationsDeviceOptOut"))
        authorize(session, transport)
        transport.handler = answer
        store.forwardNativePushToken("synthetic-token", AppLanguage.En)
        assertEquals("Another account is asked first", 1, registrations)
        assertFalse(store.notificationsEnabledOnDevice)
        session.forceSignOut()
        authorize(session, transport, id = owner)
        transport.handler = answer
        store.forwardNativePushToken("synthetic-token", AppLanguage.En)
        assertEquals("The same account gets its notifications back", 2, registrations)
        assertTrue(store.notificationsEnabledOnDevice)
    }

    /**
     * Android's own: a notification request cancelled under way shows no error, whatever the call ends in. The iPhone's
     * guards (ParcelStore.swift:981, :1043) know CancellationError alone, so URLError.cancelled still shows one.
     */
    @Test
    fun aCancelledNotificationRequestShowsNoErrorWhateverItEndsIn() = runTest {
        for (path in listOf("/api/push/preferences", "/api/push/devices")) {
            val transport = RecordingTransport()
            val session = sessionStore(transport)
            authorize(session, transport)
            val store = store(session, transport)
            val started = CompletableDeferred<Unit>()
            transport.handler = { request ->
                if (request.path == path) {
                    started.complete(Unit)
                    // An interrupted OkHttp call ends in an IOException of its own.
                    try {
                        awaitCancellation()
                    } catch (_: CancellationException) {
                        throw IOException("Canceled")
                    }
                } else {
                    jsonResponse(200, "{}")
                }
            }
            for (key in listOf("sdt.notificationsDeviceOptOut", "sdt.notificationsOwner.v1")) defaults.removeObject(forKey = key)
            val pending = async {
                if (path == "/api/push/preferences") store.loadNotificationPreferences() else store.forwardNativePushToken("synthetic-token", AppLanguage.En)
            }
            started.await()
            pending.cancel()
            pending.join()
            assertNull(path, store.notificationError)
        }
    }

    @Test
    fun failedAccountDeletionKeepsWatchingTheNextChecks() = runTest {
        val transport = RecordingTransport()
        val session = sessionStore(transport)
        // An account without Apple deletes without signing in again.
        val user = AuthUser(id = UUID.randomUUID(), email = "test@example.com", isAnonymous = false, identities = listOf(AuthUser.Identity(provider = "email")))
        transport.respond(sessionJson(user))
        session.verifyCode(email = "test@example.com", code = "123456")
        val store = store(session, transport)
        val added = json(CreatePackageResponse.serializer(), CreatePackageResponse(parcel = parcel(), jobIds = listOf(UUID.randomUUID())))
        var watched: CompletableDeferred<Unit>? = null
        transport.handler = { request ->
            when (request.method to request.path) {
                "POST" to "/api/packages" -> jsonResponse(201, added)
                // The checks never finish: only whether they are watched counts.
                "GET" to "/api/sync/jobs" -> {
                    watched?.complete(Unit)
                    awaitCancellation()
                }
                "DELETE" to "/api/account" -> jsonResponse(500, """{"error":"Unavailable"}""")
                else -> jsonResponse(200, "{}")
            }
        }
        for (attempt in 0 until 2) {
            val watching = CompletableDeferred<Unit>()
            watched = watching
            store.add(trackingNumber = "TESTPARCEL123789", label = "", carrier = CarrierId.Dhl, trackingUrl = null, dpdPostcode = null)
            watching.await()
            if (attempt == 0) {
                try {
                    store.deleteAccount(confirmation = "DELETE")
                    fail("Expected the refusal")
                } catch (_: DeliveryApiError) {
                }
                assertNotNull(session.user)
            }
        }
        // The monitor the deletion cancelled sets no error and starts no second one beside the next, as on the iPhone.
        runCurrent()
        assertNull(store.errorMessage)
        assertEquals(2, transport.requests.count { it.method == "GET" && it.path == "/api/sync/jobs" })
    }

    /**
     * A refused add says why in the Add sheet: the day's allowance until tomorrow, any other limit a moment. The list
     * raises no notice of its own.
     */
    @Test
    fun refusedAddSaysWhyWithoutAListNotice() = runTest {
        val transport = RecordingTransport()
        val session = sessionStore(transport)
        authorize(session, transport)
        val store = store(session, transport)
        transport.respond("""{"error":"Today’s tracking allowance is used up. Try again tomorrow.","scope":"daily"}""", status = 429)
        try {
            store.add(trackingNumber = "TESTPARCEL123789", label = "", carrier = CarrierId.Dhl, trackingUrl = null, dpdPostcode = null)
            fail("Expected the refusal")
        } catch (_: DeliveryApiError.AllowanceUsed) {
        }
        transport.respond("""{"error":"Too many requests"}""", status = 429)
        try {
            store.add(trackingNumber = "TESTPARCEL123789", label = "", carrier = CarrierId.Dhl, trackingUrl = null, dpdPostcode = null)
            fail("Expected the refusal")
        } catch (_: DeliveryApiError.RateLimited) {
        }
        assertNull(store.errorMessage)
        assertNotNull(session.user)
    }

    /**
     * The first check of a parcel just added can fail, as when its carrier can't be reached: the list is read again, so
     * the parcel says why, and raises no notice of its own.
     */
    @Test
    fun failedFirstCheckOfAnAddedParcelRereadsTheListWithoutAListNotice() = runTest {
        val transport = RecordingTransport()
        val session = sessionStore(transport)
        authorize(session, transport)
        val store = store(session, transport)
        val job = UUID.randomUUID()
        val added = parcel()
        val created = json(CreatePackageResponse.serializer(), CreatePackageResponse(parcel = added, jobIds = listOf(job)))
        val jobs = json(
            SyncJobListResponse.serializer(),
            SyncJobListResponse(listOf(SyncJobResponse(id = job, status = SyncJobStatus.Succeeded, requestedAt = "2026-09-25T10:00:00Z", result = SyncSummary(errors = 1)))),
        )
        val list = packageList(added.copy(syncStatus = SyncStatus.Error, syncError = "carrier:transport"))
        transport.handler = { request ->
            when (request.method to request.path) {
                "POST" to "/api/packages" -> jsonResponse(201, created)
                "GET" to "/api/sync/jobs" -> jsonResponse(200, jobs)
                "GET" to "/api/packages" -> jsonResponse(200, list)
                else -> jsonResponse(200, "{}")
            }
        }
        store.add(trackingNumber = "TESTPARCEL123789", label = "", carrier = CarrierId.Dhl, trackingUrl = null, dpdPostcode = null)
        store.parcelsFlow.first { it.singleOrNull()?.syncError != null }
        runCurrent()
        assertEquals(listOf("carrier:transport"), store.parcels.map { it.syncError })
        assertNull(store.errorMessage)
    }

    /**
     * In an account, a package its shop says arrived is marked delivered as it is added, so the list never shows it on
     * its way; where the mark can't be kept, it is added all the same.
     */
    @Test
    fun aPackageItsShopSaysArrivedIsMarkedDeliveredAsItIsAdded() = runTest {
        val transport = RecordingTransport()
        val session = sessionStore(transport)
        authorize(session, transport)
        for (kept in listOf(true, false)) {
            val store = store(session, transport)
            val added = parcel()
            val created = json(CreatePackageResponse.serializer(), CreatePackageResponse(parcel = added, jobIds = emptyList()))
            val marked = json(Parcel.serializer(), added.copy(markedDeliveredAt = "2026-12-26T20:00:00Z"))
            val asked = mutableListOf<String>()
            transport.handler = { request ->
                asked += "${request.method} ${request.path}"
                when (request.method) {
                    "POST" -> jsonResponse(201, created)
                    "PUT" -> if (kept) jsonResponse(200, marked) else jsonResponse(503, "{}")
                    else -> jsonResponse(200, "{}")
                }
            }
            val shown = mutableListOf<Boolean>()
            val watching = backgroundScope.launch(UnconfinedTestDispatcher(testScheduler)) {
                store.parcelsFlow.collect { list -> shown += list.map { it.isMarkedDelivered } }
            }
            val answered = store.add(
                trackingNumber = "TESTPARCEL123789", label = "", carrier = CarrierId.Dhl, trackingUrl = null, dpdPostcode = null,
                shopSite = "amazon.fr", delivered = true,
            )
            assertEquals(listOf("POST /api/packages", "PUT /api/packages/${added.id.toString().uppercase()}/delivered"), asked.toList())
            assertEquals(kept, answered.isMarkedDelivered)
            assertEquals(setOf(kept), shown.toSet())
            watching.cancel()
        }
    }

    /**
     * In an account, a number added from Add takes the place of its start added from the same sign-in minutes before:
     * the server deletes that one before it answers (src/server/halfTypedParcels.ts). The list read after the add's
     * check drops it here, the widget with it, and the account's other device drops it at its next read.
     */
    @Test
    fun anAddThatReplacesTheNumberHalfTypedDropsItHereAndOnTheAccountsOtherDevice() = runTest {
        val transport = RecordingTransport()
        val user = UUID.randomUUID()
        val phone = sessionStore(transport)
        authorize(phone, transport, id = user)
        val tablet = sessionStore(transport)
        authorize(tablet, transport, id = user)
        val other = store(tablet, transport)
        val store = store(phone, transport)
        val shared = DeliveryWidgetSharedStore(defaults)
        val start = parcel().copy(trackingNumber = "TESTPARCEL12", label = "", carrier = CarrierId.Dhl, syncStatus = SyncStatus.Pending)
        val whole = parcel().copy(trackingNumber = "TESTPARCEL123789", label = "", carrier = CarrierId.Dhl, syncStatus = SyncStatus.Pending)
        transport.respond(packageList(start))
        other.load()
        store.load()
        assertEquals(listOf(start.id), store.parcels.map { it.id })
        assertEquals(listOf(start.id), shared.snapshot?.parcels?.map { it.id })

        val job = UUID.randomUUID()
        val created = json(CreatePackageResponse.serializer(), CreatePackageResponse(parcel = whole, jobIds = listOf(job)))
        val jobs = json(
            SyncJobListResponse.serializer(),
            SyncJobListResponse(listOf(SyncJobResponse(id = job, status = SyncJobStatus.Succeeded, requestedAt = "2026-11-24T12:02:00Z", result = SyncSummary(errors = 0)))),
        )
        transport.handler = { request ->
            when (request.method to request.path) {
                "POST" to "/api/packages" -> jsonResponse(201, created)
                "GET" to "/api/sync/jobs" -> jsonResponse(200, jobs)
                "GET" to "/api/packages" -> jsonResponse(200, packageList(whole))
                else -> jsonResponse(200, "{}")
            }
        }
        store.add(trackingNumber = whole.trackingNumber, label = "", carrier = CarrierId.Dhl, trackingUrl = null, dpdPostcode = null)
        store.parcelsFlow.first { parcels -> parcels.map { it.id } == listOf(whole.id) }
        runCurrent()
        assertEquals(listOf(whole.id), store.parcels.map { it.id })
        assertEquals(listOf(whole.id), shared.snapshot?.parcels?.map { it.id })

        // The other device still shows it until it reads the list again.
        assertEquals(listOf(start.id), other.parcels.map { it.id })
        other.load()
        runCurrent()
        assertEquals(listOf(whole.id), other.parcels.map { it.id })
        assertEquals(listOf(whole.id), shared.snapshot?.parcels?.map { it.id })
    }

    /**
     * C-D14, `beginPolling`: an account's parcels are asked for again every 30 s while the app is in front; behind it
     * the rounds pass without a request, and coming back asks at once.
     */
    @Test
    fun anAccountsParcelsAreAskedForAgainEveryThirtySecondsWhileTheAppIsInFront() = runTest {
        val transport = RecordingTransport()
        val session = sessionStore(transport)
        authorize(session, transport)
        val store = store(session, transport)
        val loads = mutableListOf<Long>()
        transport.handler = { request ->
            when {
                request.path == "/api/push/preferences" -> jsonResponse(200, json(NotificationPreferences.serializer(), emailPreferences))
                request.method == "GET" && request.path == "/api/packages" -> {
                    loads += testScheduler.currentTime
                    // Each answer names its round, so the test sees when the store has taken it in.
                    jsonResponse(200, packageList(parcel().copy(label = "Round ${loads.size}")))
                }
                else -> jsonResponse(200, "{}")
            }
        }
        suspend fun taken(round: Int) = store.parcelsFlow.first { it.singleOrNull()?.label == "Round $round" }
        store.start()
        taken(1)
        for (round in 2..4) {
            advanceTimeBy(30_000)
            runCurrent()
            taken(round)
        }
        store.setActive(false)
        advanceTimeBy(60_000)
        runCurrent()
        assertEquals(4, loads.size)
        advanceTimeBy(10_000)
        store.setActive(true)
        runCurrent()
        taken(5)
        advanceTimeBy(20_000)
        runCurrent()
        taken(6)
        assertEquals(listOf(0L, 30_000L, 60_000L, 90_000L, 160_000L, 180_000L), loads.map { it - loads.first() })
    }

    /** The account's list as a server gives it, with the ETag that names it where it gives one, and the tags it was asked with. */
    private inner class ListServer(var parcels: List<Parcel>, var tag: String? = null) {
        val tagsAsked = mutableListOf<String?>()

        /** Completed, the list is answered; until then a request waits. */
        var answers = CompletableDeferred(Unit)

        fun serve(transport: RecordingTransport) {
            transport.handler = { request ->
                when {
                    request.path == "/api/push/preferences" -> jsonResponse(200, json(NotificationPreferences.serializer(), emailPreferences))
                    request.method == "GET" && request.path == "/api/packages" -> {
                        val sent = request.header("If-None-Match")
                        tagsAsked += sent
                        val headers = tag?.let { mapOf("ETag" to it) } ?: emptyMap()
                        val answer = if (sent != null && sent == tag) jsonResponse(304, headers = headers) else jsonResponse(200, packageList(*parcels.toTypedArray()), headers)
                        answers.await()
                        answer
                    }
                    else -> jsonResponse(200, "{}")
                }
            }
        }
    }

    /**
     * The app asks for its catalog once the list is read, as it opens and as it comes back, and also when the list could
     * not be read; the polls in between say nothing.
     */
    @Test
    fun theListsOpeningReadSaysWhenItIsOver() = runTest {
        val transport = RecordingTransport()
        val session = sessionStore(transport)
        authorize(session, transport)
        val store = store(session, transport)
        var opened = 0
        store.listOpened = { opened += 1 }
        val server = ListServer(listOf(parcel())).also { it.answers = CompletableDeferred() }
        server.serve(transport)
        store.setActive(true)
        val launch = async { store.start() }
        runCurrent()
        assertEquals(0, opened)
        server.answers.complete(Unit)
        launch.await()
        assertEquals(1, opened)
        store.load()
        assertEquals(1, opened)

        transport.handler = { throw IOException("Offline") }
        store.setActive(false)
        store.setActive(true)
        runCurrent()
        assertEquals(2, opened)
    }

    /**
     * The launch and the app coming to the front both ask for the list, at about the same moment: one request serves
     * both. A return asks again, whatever became of a request on its way as the app left.
     */
    @Test
    fun aLaunchAsksForTheListOnce() = runTest {
        val transport = RecordingTransport()
        val session = sessionStore(transport)
        authorize(session, transport)
        val store = store(session, transport)
        val server = ListServer(listOf(parcel())).also { it.answers = CompletableDeferred() }
        server.serve(transport)
        store.setActive(true)
        val launch = async { store.start() }
        runCurrent()
        assertEquals(1, server.tagsAsked.size)
        server.answers.complete(Unit)
        launch.await()
        assertEquals(1, server.tagsAsked.size)
        assertEquals(server.parcels.map { it.id }, store.parcels.map { it.id })
        assertFalse(store.loading)
        // The front reached once the launch's list is in: that list serves.
        store.setActive(true)
        runCurrent()
        assertEquals(1, server.tagsAsked.size)

        server.answers = CompletableDeferred()
        store.setActive(false)
        store.setActive(true)
        runCurrent()
        assertEquals(2, server.tagsAsked.size)
        // Gone and back before that one's answer: the return asks for itself.
        store.setActive(false)
        store.setActive(true)
        runCurrent()
        assertEquals(3, server.tagsAsked.size)
        server.answers.complete(Unit)
    }

    /** A read that failed after the launch's own: the front reached then asks again, and the error goes. */
    @Test
    fun theLaunchsListServesNoMoreOnceAReadFailed() = runTest {
        val transport = RecordingTransport()
        val session = sessionStore(transport)
        authorize(session, transport)
        val store = store(session, transport)
        val server = ListServer(listOf(parcel()))
        server.serve(transport)
        backgroundScope.launch { store.start() }
        runCurrent()
        assertEquals(1, server.tagsAsked.size)
        transport.handler = { jsonResponse(400, """{"error":"No"}""") }
        store.load()
        assertNotNull(store.errorMessage)
        server.serve(transport)
        store.setActive(true)
        runCurrent()
        assertEquals(2, server.tagsAsked.size)
        assertNull(store.errorMessage)
    }

    /**
     * Someone else signs in while the last one's opening read is on its way: the list is asked for again, for them, and
     * the last one's parcels never show.
     */
    @Test
    fun aSignInDoesNotShareTheLastAccountsOpeningRead() = runTest {
        val transport = RecordingTransport()
        val session = sessionStore(transport)
        authorize(session, transport)
        val store = store(session, transport)
        val first = ListServer(listOf(parcel()), tag = "W/\"first\"").also { it.answers = CompletableDeferred() }
        first.serve(transport)
        val opening = async { store.start() }
        runCurrent()
        assertEquals(1, first.tagsAsked.size)

        authorize(session, transport)
        val shown = mutableSetOf<UUID>()
        backgroundScope.launch(UnconfinedTestDispatcher(testScheduler)) { store.parcelsFlow.collect { list -> shown += list.map { it.id } } }
        val second = ListServer(listOf(parcel()), tag = "W/\"second\"")
        second.serve(transport)
        store.start()
        first.answers.complete(Unit)
        opening.await()
        runCurrent()
        // A tag of the last account's list says nothing of this one's.
        assertEquals(listOf<String?>(null), second.tagsAsked)
        assertEquals(second.parcels.map { it.id }, store.parcels.map { it.id })
        assertEquals(second.parcels.map { it.id }.toSet(), shown)
    }

    /** An unchanged list comes back as a 304: the app keeps the one it has, and says when it was read. */
    @Test
    fun anUnchangedListIsAskedForWithItsTagAndLeavesTheOneShown() = runTest {
        val transport = RecordingTransport()
        val session = sessionStore(transport)
        authorize(session, transport)
        var clock = now
        val store = testParcelStore(configuration, session, transport, backgroundScope, defaults, cacheFiles, now = { clock })
        val server = ListServer(listOf(parcel()), tag = "W/\"v1\"")
        server.serve(transport)
        store.load()
        val shown = store.parcels
        clock = clock.plusSeconds(30)
        store.load()
        assertEquals(listOf(null, "W/\"v1\""), server.tagsAsked)
        assertSame(shown, store.parcels)
        assertEquals(clock, store.listReadAt)
        assertTrue(store.listIsWhole)

        server.parcels = listOf(server.parcels.single().copy(label = "Its new name"))
        server.tag = "W/\"v2\""
        store.load()
        assertEquals("Its new name", store.parcels.single().label)
        store.load()
        assertEquals(listOf(null, "W/\"v1\"", "W/\"v1\"", "W/\"v2\""), server.tagsAsked)
        assertEquals("Its new name", store.parcels.single().label)

        // Another start of the app has the saved list, not its tag.
        val relaunched = store(session, transport)
        relaunched.load()
        assertNull(server.tagsAsked.last())
        assertEquals(store.parcels, relaunched.parcels)
    }

    /** A server that names no list, as an older one, is asked and read as ever. */
    @Test
    fun aServerWithoutTagsAnswersInFullEachTime() = runTest {
        val transport = RecordingTransport()
        val session = sessionStore(transport)
        authorize(session, transport)
        val store = store(session, transport)
        val server = ListServer(listOf(parcel()))
        server.serve(transport)
        repeat(3) { store.load() }
        assertEquals(listOf<String?>(null, null, null), server.tagsAsked)
        assertEquals(server.parcels.map { it.id }, store.parcels.map { it.id })
    }

    /** A read keeps the parcels it left as they were, and the scans of one that changed around them. */
    @Test
    fun aReadKeepsTheParcelsItLeftAsTheyWere() = runTest {
        fun scanned() = parcel().let { parcel ->
            parcel.copy(trackingEvents = listOf(TrackingEvent(UUID.randomUUID(), parcel.id, TrackingStage.InTransit, "Departed", occurredAt = "2026-09-07T10:00:00Z")))
        }
        val transport = RecordingTransport()
        val session = sessionStore(transport)
        authorize(session, transport)
        val store = store(session, transport)
        val server = ListServer(listOf(scanned(), scanned()))
        server.serve(transport)
        store.load()
        val held = store.parcels
        val added = scanned()
        server.parcels = listOf(added, server.parcels[0], server.parcels[1].copy(label = "Its new name"))
        store.load()
        assertEquals(listOf(added.id) + held.map { it.id }, store.parcels.map { it.id })
        assertSame(held[0], store.parcels[1])
        assertEquals("Its new name", store.parcels[2].label)
        assertSame(held[1].trackingEvents, store.parcels[2].trackingEvents)
    }
}
