package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.ParcelLink
import com.plhery.peekdeliverytracker.core.api.ParcelLinkKind
import com.plhery.peekdeliverytracker.core.api.ParcelLinkRole
import com.plhery.peekdeliverytracker.core.api.ParcelShop
import com.plhery.peekdeliverytracker.core.api.PublicLookupRequest
import com.plhery.peekdeliverytracker.core.api.PublicLookupRequestAddedBy
import com.plhery.peekdeliverytracker.core.api.PublicLookupResponse
import com.plhery.peekdeliverytracker.core.api.PublicPackage
import com.plhery.peekdeliverytracker.core.api.PublicPackageCarrierData
import com.plhery.peekdeliverytracker.core.api.PublicParcelResponse
import com.plhery.peekdeliverytracker.core.api.ShopId
import com.plhery.peekdeliverytracker.core.api.ShopPageCensus
import com.plhery.peekdeliverytracker.core.api.ShopPageCensusPage
import com.plhery.peekdeliverytracker.core.api.ShopPageSampleRequest
import com.plhery.peekdeliverytracker.core.api.ShopPageSampleRequestWhy
import com.plhery.peekdeliverytracker.core.api.ShopPause
import com.plhery.peekdeliverytracker.core.api.ShopReadResultRequest
import com.plhery.peekdeliverytracker.core.api.ShopReadResultRequestOutcome
import com.plhery.peekdeliverytracker.core.api.ShopReadingRequest
import com.plhery.peekdeliverytracker.core.api.ShopReadingRequestStatus
import com.plhery.peekdeliverytracker.core.api.SyncStatus
import com.plhery.peekdeliverytracker.core.api.TrackingEvent
import com.plhery.peekdeliverytracker.core.api.TrackingStage
import java.io.File
import java.time.Duration
import java.time.Instant
import java.util.Locale
import java.util.UUID
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.launch
import kotlinx.coroutines.test.TestScope
import kotlinx.coroutines.test.UnconfinedTestDispatcher
import kotlinx.coroutines.test.runTest
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.put
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Import from shops for a guest: the public routes' client, the parcels imported through the guest's lookup with their
 * site and shop, the Track page's readings through the parcel's link with its key, the updates stopped marked on this
 * phone, the pace of a pick list's lookups, and the guest's sites and lines joining the account at sign-in.
 */
class ShopGuestTests {
    private val configuration = AppConfiguration(
        mode = AppConfiguration.Mode.Api, apiBaseUrl = "https://peek.example", supabaseUrl = "https://peek.example", supabasePublishableKey = "public",
        googleAuthEnabled = false, appleAuthEnabled = false, emailOtpEnabled = true, appGroupIdentifier = "harness.test",
    )
    private val key = "k".repeat(43)

    private fun guestClient(
        transport: HttpTransport,
        readings: MutableList<Pair<UUID, ShopReadingRequest>> = mutableListOf(),
        pauses: MutableList<Pair<String, ShopPause?>> = mutableListOf(),
    ) = guestShopImportClient(configuration, transport, reading = { id, value -> readings += id to value }, pause = { site, paused -> pauses += site to paused })

    // The public routes

    @Test
    fun aGuestsRulesComeFromThePublicRouteWithoutSignInOrPages() = runTest {
        // The rules the repository serves (shared/shop-import/amazon.json), signed as the server answers them.
        val amazon = File("../../shared/shop-import/amazon.json").readText()
        val signature = Json.parseToJsonElement(File("../../shared/shop-import/signatures.json").readText()).jsonObject.getValue("amazon")
        val signed = buildJsonObject {
            put("rules", Json.parseToJsonElement(amazon).toString())
            put("signature", signature)
        }
        val served = """{"schema":1,"shops":[{"signed":$signed,${amazon.trim().drop(1)}]}"""
        val transport = RecordingTransport { jsonResponse(200, served, mapOf("ETag" to "\"tag-1\"")) }
        val answer = guestClient(transport).read("\"tag-0\"") as ShopImportAnswer.Rules

        val request = transport.requests.single()
        assertEquals("GET https://peek.example/api/public/shop-import?schema=1", "${request.method} ${request.url}")
        assertEquals("\"tag-0\"", request.header("If-None-Match"))
        assertNull(request.header("Authorization"))
        assertFalse(request.handlesCookies)
        assertEquals("\"tag-1\"", answer.tag)
        // The server takes pages from accounts alone: a guest's rules offer to send none.
        assertNull(answer.value.shops.single().samples)
        val census = ShopPageCensus(page = ShopPageCensusPage.Orders, elements = 3, fingerprint = "0a1b2c3d", selectors = emptyList(), links = emptyList())
        assertFalse(guestClient(transport).sample(ShopPageSampleRequest("amazon.fr", ShopPageSampleRequestWhy.NotUnderstood, census = census, layout = "<main></main>")))
        assertEquals(1, transport.requests.size)
    }

    @Test
    fun anUnchangedOrClosedOfferReadsAsAnAccountsDoes() = runTest {
        assertEquals(ShopImportAnswer.Unchanged, guestClient(RecordingTransport { jsonResponse(304) }).read("\"tag-1\""))
        assertEquals(ShopImportAnswer.Closed, guestClient(RecordingTransport { jsonResponse(404, """{"error":"Not found"}""") }).read(null))
        val failed = runCatching { guestClient(RecordingTransport { jsonResponse(500) }).read(null) }.exceptionOrNull()
        assertTrue(failed is DeliveryApiError.ServiceFailed)
    }

    @Test
    fun aGuestsReadIsReportedAsItsSiteAndOutcomeAndMarksItsParcels() = runTest {
        val transport = RecordingTransport { jsonResponse(200, """{"parcels":0}""") }
        val pauses = mutableListOf<Pair<String, ShopPause?>>()
        val client = guestClient(transport, pauses = pauses)

        client.result(ShopReadResultRequest("amazon.fr", ShopReadResultRequestOutcome.SignedOut, "2026-12-12.1"))
        client.result(ShopReadResultRequest("amazon.fr", ShopReadResultRequestOutcome.Check))
        client.result(ShopReadResultRequest("amazon.fr", ShopReadResultRequestOutcome.Disconnected))
        client.result(ShopReadResultRequest("amazon.fr", ShopReadResultRequestOutcome.Read))
        client.result(ShopReadResultRequest("amazon.fr", ShopReadResultRequestOutcome.Failed))

        val request = transport.requests.first()
        assertEquals("POST https://peek.example/api/public/shop-import/reads", "${request.method} ${request.url}")
        assertEquals("""{"outcome":"signed_out","site":"amazon.fr"}""", request.body!!.decodeToString())
        assertNull(request.header("Authorization"))
        assertEquals(5, transport.requests.size)
        // A failed read says nothing of the site's sign-in.
        assertEquals(
            listOf("amazon.fr" to ShopPause.SignedOut, "amazon.fr" to ShopPause.Check, "amazon.fr" to ShopPause.Disconnected, "amazon.fr" to null),
            pauses,
        )
    }

    @Test
    fun aTrackPagesReadingGoesThroughTheParcelsLinkWithItsKey() = runTest {
        val id = UUID.randomUUID()
        val answer = PublicParcelResponse(link = link("22222222222A"), parcel = pkg(id, shop = ParcelShop("amazon.fr", readAt = "2026-12-14T08:00:00Z")))
        var response = jsonResponse(200, JsonEncoder.deliveryTracker.encode(PublicParcelResponse.serializer(), answer).decodeToString())
        val transport = RecordingTransport { response }
        val send = DeviceParcelClient.api(configuration, transport, verificationWithoutAppAttest(), region = { Locale.UK }).shopReading!!

        val reading = ShopReadingRequest(site = "amazon.fr", rulesVersion = "2026-12-12.1", status = ShopReadingRequestStatus(stage = TrackingStage.InTransit))
        assertEquals("amazon.fr", send("22222222222A", key, reading)?.parcel?.shop?.site)
        val request = transport.requests.single()
        assertEquals("POST", request.method)
        assertEquals("/api/public/parcels/22222222222A/shop-reading", request.path)
        assertEquals(key, request.headers["X-Parcel-Key"])
        assertEquals(Json.parseToJsonElement(JsonEncoder.deliveryTracker.encode(ShopReadingRequest.serializer(), reading).decodeToString()), Json.parseToJsonElement(request.body!!.decodeToString()))

        // A link the service no longer has for the key is no parcel; a parcel its carrier follows is refused.
        response = jsonResponse(404, """{"error":"Parcel unavailable","code":"parcel_unavailable"}""")
        assertNull(send("22222222222A", key, reading))
        response = jsonResponse(409, """{"error":"Followed by its carrier","code":"carrier_follows"}""")
        assertTrue(runCatching { send("22222222222A", key, reading) }.isFailure)
    }

    // The guest's parcels

    @Test
    fun aGuestsImportIsALookupFiledUnderItsSiteAndTheParcelNamesItsShop() = runTest {
        val lookups = mutableListOf<PublicLookupRequest>()
        val id = UUID.randomUUID()
        val device = device(
            client(lookup = { request ->
                lookups += request
                PublicLookupResponse(link = link("22222222222A"), key = key, parcel = pkg(id, shop = ParcelShop("amazon.fr")))
            }),
            backgroundScope,
        )
        val store = guestStore(device)

        val parcel = store.add(trackingNumber = "TESTPARCEL123789", label = "Kettle", carrier = CarrierId.Dhl, trackingUrl = null, dpdPostcode = null, shopSite = "amazon.fr")

        assertEquals(PublicLookupRequestAddedBy.Shop, lookups.single().addedBy)
        assertEquals("amazon.fr", lookups.single().shopSite)
        assertEquals("amazon.fr", parcel.shop?.site)
        assertEquals(ShopId.Amazon, parcel.fromShop?.id)
        assertEquals("Amazon", store.parcels.single().fromShop?.name)
    }

    /**
     * A package its shop says arrived is a guest's marked delivered from the first list that holds it; one whose carrier
     * says how it ended, or that only the phone follows, is added as it is.
     */
    @Test
    fun aPackageItsShopSaysArrivedIsAddedMarkedHere() = runTest {
        for ((stage, sync, marked) in listOf(
            Triple(null, SyncStatus.Ok, true),
            Triple(TrackingStage.InTransit, SyncStatus.Ok, true),
            Triple(TrackingStage.Returned, SyncStatus.Ok, false),
            Triple(null, SyncStatus.Unsupported, false),
        )) {
            val id = UUID.randomUUID()
            val scans = listOfNotNull(stage).map { TrackingEvent(id = UUID.randomUUID(), packageId = id, stage = it, description = "", occurredAt = "2026-10-02T08:00:00Z") }
            val device = device(
                client(lookup = { PublicLookupResponse(link = link("22222222222A"), key = key, parcel = pkg(id).copy(syncStatus = sync, trackingEvents = scans)) }),
                backgroundScope,
            )
            val store = guestStore(device)
            val shown = mutableListOf<Boolean>()
            backgroundScope.launch(UnconfinedTestDispatcher(testScheduler)) { store.parcelsFlow.collect { list -> shown += list.map { it.isMarkedDelivered } } }

            val parcel = store.add(
                trackingNumber = "TESTPARCEL123789", label = "Kettle", carrier = CarrierId.Dhl, trackingUrl = null, dpdPostcode = null,
                shopSite = "amazon.fr", delivered = true,
            )
            assertEquals(marked, parcel.isMarkedDelivered)
            assertEquals("The list never shows it otherwise", setOf(marked), shown.toSet())
            assertEquals(marked, device.isMarkedDelivered("22222222222A"))
        }
    }

    /** How a guest's Add ends is counted, with why it failed; what Import from shops adds has counts of its own. */
    @Test
    fun aGuestsAddIsCountedByHowItEnds() = runTest {
        var failure: Exception? = null
        val device = device(
            client(lookup = {
                failure?.let { throw it }
                PublicLookupResponse(link = link("22222222222A"), key = key, parcel = pkg(UUID.randomUUID()))
            }),
            backgroundScope,
        )
        val counted = mutableListOf<String>()
        val store = guestStore(device, counted)
        suspend fun add(number: String, shopSite: String? = null) = runCatching {
            store.add(trackingNumber = number, label = "", carrier = CarrierId.Dhl, trackingUrl = null, dpdPostcode = null, shopSite = shopSite)
        }

        for ((error, why) in listOf(
            DeviceLookupsSpent() to "limit",
            DeliveryApiError.RateLimited(60.0) to "limit",
            DeliveryApiError.Service("Enter a valid tracking number") to "refused",
            NativeVerificationFailed() to "check",
            ServerDown(unanswered = true) to "offline",
            ServerDown() to "server",
        )) {
            failure = error
            assertTrue(add("TESTPARCEL123789").isFailure)
            assertTrue(add("TESTPARCEL123789", shopSite = "amazon.fr").isFailure)
            assertEquals(listOf("parcel-lookup error $why"), counted.toList())
            counted.clear()
        }
        failure = null
        assertTrue(add("TESTPARCEL123789").isSuccess)
        assertTrue(add("TESTPARCEL123789").isFailure)
        assertTrue(add("TESTPARCEL456", shopSite = "amazon.fr").isSuccess)
        assertEquals(listOf("parcel-lookup success", "parcel-lookup error duplicate"), counted.toList())
    }

    @Test
    fun aGuestsReadingTakesTheAnswerAndASignedOutSiteStopsItsParcelsUpdates() = runTest {
        val id = UUID.randomUUID()
        val readings = mutableListOf<String>()
        val device = device(
            client(
                lookup = { PublicLookupResponse(link = link("22222222222A"), key = key, parcel = pkg(id, shop = ParcelShop("amazon.fr"))) },
                shopReading = { linkId, sent, request ->
                    readings += "$linkId ${sent.take(1)} ${request.site}"
                    PublicParcelResponse(link = link(linkId), parcel = pkg(id, shop = ParcelShop("amazon.fr", readAt = "2026-12-14T08:00:00Z")))
                },
            ),
            backgroundScope,
        )
        val store = guestStore(device)
        store.add(trackingNumber = "TESTPARCEL123789", label = "Kettle", carrier = CarrierId.Dhl, trackingUrl = null, dpdPostcode = null, shopSite = "amazon.fr")

        store.shopReading(id, ShopReadingRequest(site = "amazon.fr", rulesVersion = "2026-12-12.1"))
        assertEquals(listOf("22222222222A k amazon.fr"), readings)
        assertEquals("2026-12-14T08:00:00Z", store.parcels.single().shop?.readAt)
        // The reading kept the name given here and the shop.
        assertEquals("Kettle", store.parcels.single().label)
        assertEquals("Amazon", store.parcels.single().fromShop?.name)

        store.pauseShopSite("amazon.fr", ShopPause.SignedOut)
        assertEquals(ShopPause.SignedOut, store.parcels.single().shop?.paused)
        // DHL follows it: its updates go on, and nothing says they stopped.
        assertNull(store.parcels.single().shopStopped)
        store.pauseShopSite("amazon.de", ShopPause.Check)
        assertEquals(ShopPause.SignedOut, store.parcels.single().shop?.paused)
        store.pauseShopSite("amazon.fr", null)
        assertNull(store.parcels.single().shop?.paused)
    }

    @Test
    fun aGuestsParcelOnlyThePhoneFollowsSaysItsUpdatesStoppedAsTheServerSaysAnAccounts() = runTest {
        val id = UUID.randomUUID()
        val device = device(
            client(lookup = {
                PublicLookupResponse(
                    link = link("22222222222A"), key = key,
                    parcel = pkg(id, shop = ParcelShop("amazon.fr")).copy(trackingNumber = "TBA312345678901", carrier = CarrierId.AmazonLogistics),
                )
            }),
            backgroundScope,
        )
        val store = guestStore(device)
        store.add(trackingNumber = "TBA312345678901", label = "Kettle", carrier = CarrierId.AmazonLogistics, trackingUrl = null, dpdPostcode = null, shopSite = "amazon.fr")
        assertNull(store.parcels.single().shopStopped)

        for (paused in ShopPause.entries) {
            store.pauseShopSite("amazon.fr", paused)
            assertEquals(paused, store.parcels.single().shopStopped)
        }
        // The next good read clears it.
        store.pauseShopSite("amazon.fr", null)
        assertNull(store.parcels.single().shopStopped)
    }

    // Pacing

    @Test
    fun aGuestsPickListWaitsBetweenLookupsOnceTheMinutesSixAreMade() = runTest {
        var clock = Instant.parse("2026-12-14T08:00:00Z")
        val waits = mutableListOf<Duration>()
        val pace = ShopAddPace(now = { clock }, wait = { waits += it; clock = clock.plus(it) })

        repeat(6) {
            pace.next()
            clock = clock.plusSeconds(1)
        }
        assertEquals(emptyList<Duration>(), waits)
        // The seventh waits until the first is a minute old, the eighth until the second is.
        pace.next()
        pace.next()
        assertEquals(listOf(Duration.ofSeconds(54), Duration.ofSeconds(1)), waits)
        // A minute later there is room again.
        clock = clock.plusSeconds(60)
        pace.next()
        assertEquals(2, waits.size)

        pace.refused(30.0)
        pace.refused(600.0)
        assertEquals(listOf(Duration.ofSeconds(30), Duration.ofSeconds(65)), waits.drop(2))
    }

    // Who owns the reads

    @Test
    fun theGuestKeepsOneOwnerPerInstallAndTheAccountsOwnOnceSignedIn() {
        val defaults = MemoryDefaults()
        val guest = ShopGuest(defaults)
        val id = guest.id
        assertEquals(id, ShopGuest(defaults).id)
        assertEquals(id, AuthenticationState.Welcome.shopOwner { guest.id })
        val account = UUID(0, 7)
        assertEquals(account, AuthenticationState.SignedIn(AuthUser(account, email = "reader@example.com")).shopOwner { guest.id })
        assertNull(AuthenticationState.Demo.shopOwner { guest.id })
    }

    @Test
    fun atSignInTheGuestsSitesAndLinesJoinTheAccountWithTheirWebData() {
        val defaults = MemoryDefaults()
        val guest = ShopGuest(defaults)
        val connections = ShopConnections(defaults)
        val imports = ShopImports(defaults)
        val before = guest.id
        val account = UUID(0, 7)
        connections.connected(before, "amazon", "amazon.fr", background = true)
        connections.connected(before, "amazon", "amazon.de", background = false)
        connections.connected(account, "amazon", "amazon.de", background = true)
        imports.parcel(before, "amazon.fr", "order-1/S1", UUID(0, 1))
        imports.order(before, "amazon.fr", "order-2/", UUID(0, 2))
        imports.parcel(account, "amazon.fr", "order-2/", UUID(0, 3))
        imports.saw(before, "amazon.fr", listOf("order-1/S1", "order-4/"))
        imports.tell(before, "amazon.fr", listOf("order-5/"))
        connections.askBackground(before, "amazon")

        guest.handOver(account, connections, imports)

        // amazon.fr keeps the guest's sign-in; the account's own amazon.de stays, and the guest's is to be deleted.
        assertEquals(listOf("amazon.de", "amazon.fr"), connections.connections(account).map { it.site }.sorted())
        assertEquals(shopProfile(before, "amazon.fr"), connections.profile(account, "amazon.fr"))
        assertEquals(shopProfile(account, "amazon.de"), connections.profile(account, "amazon.de"))
        assertEquals(setOf(shopProfile(before, "amazon.de")), connections.forgotten())
        assertTrue(connections.connections(before).isEmpty())
        // The lines move, the account's winning where both have one.
        assertEquals(
            mapOf("order-1/S1" to ShopImport(parcel = UUID(0, 1).toString()), "order-2/" to ShopImport(parcel = UUID(0, 3).toString())),
            imports.of(account, "amazon.fr"),
        )
        assertEquals(setOf("order-1/S1", "order-4/"), imports.seen(account, "amazon.fr"))
        assertEquals(setOf("order-5/"), imports.told(account, "amazon.fr"))
        assertTrue(imports.told(before, "amazon.fr").isEmpty())
        // Asked once whether Amazon is read in the background, they aren't asked again.
        assertTrue(connections.askedBackground(account, "amazon"))
        assertFalse(connections.askedBackground(before, "amazon"))
        assertTrue(imports.of(before, "amazon.fr").isEmpty())
        // The next guest is someone new, whose web data no account shares.
        assertNotEquals(before, guest.id)

        // Disconnected, the site's web data the account took over is the one deleted.
        connections.disconnect(account, "amazon.fr")
        assertTrue(shopProfile(before, "amazon.fr") in connections.forgotten())
    }

    // Helpers

    private fun link(id: String) = ParcelLink(
        id = id, role = ParcelLinkRole.Owner, kind = ParcelLinkKind.Lookup, createdAt = "2026-10-01T08:00:00Z", numberShown = true,
        canKeep = true, showNumber = false, gift = false, shared = false,
    )

    private fun pkg(id: UUID, shop: ParcelShop? = null) = PublicPackage(
        id = id, trackingNumber = "TESTPARCEL123789", label = "", carrier = CarrierId.Dhl, createdAt = "2026-10-01T08:00:00Z",
        syncStatus = SyncStatus.Ok, carrierData = PublicPackageCarrierData(), notificationsMuted = false, trackingEvents = emptyList(), shop = shop,
    )

    private fun client(
        lookup: suspend (PublicLookupRequest) -> PublicLookupResponse,
        shopReading: (suspend (String, String, ShopReadingRequest) -> PublicParcelResponse?)? = null,
    ) = DeviceParcelClient(
        lookup = lookup,
        read = { _, _ -> null },
        forget = { _, _ -> },
        update = { _, _, _ -> throw AssertionError("No update") },
        detect = { _, _, _, _ -> throw DeliveryApiError.ServiceFailed(503) },
        shopReading = shopReading,
    )

    private fun device(client: DeviceParcelClient, scope: CoroutineScope) =
        DeviceParcels(client, MemoryDeviceParcelStorage(), PostcodeMemory(MemoryDefaults()), scope, region = { Locale.UK }, language = { AppLanguage.En })

    /** `counted`: takes what the store counts, as `event outcome reason`. */
    private fun TestScope.guestStore(device: DeviceParcels, counted: MutableList<String> = mutableListOf()): ParcelStore {
        val transport = RecordingTransport { jsonResponse(404) }
        val session = testSessionStore(configuration, backgroundScope, transport = transport)
        session.showWelcome()
        return testParcelStore(
            configuration, session, transport, backgroundScope, device = device,
            deviceNotifications = DeviceNotificationAccess(status = { NotificationAuthorizationStatus.Denied }, request = {}, register = {}, token = { null }),
            analytics = { event, outcome -> counted += listOfNotNull(event, outcome?.rawValue).joinToString(" ") },
            countFailure = { event, reason -> counted += "$event error $reason" },
        )
    }
}
