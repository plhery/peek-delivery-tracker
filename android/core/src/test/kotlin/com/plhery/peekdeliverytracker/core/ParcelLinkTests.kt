package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.ApiJson
import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.CarrierOutage
import com.plhery.peekdeliverytracker.core.api.CarrierRefusal
import com.plhery.peekdeliverytracker.core.api.CheckingReason
import com.plhery.peekdeliverytracker.core.api.ClaimParcelLink
import com.plhery.peekdeliverytracker.core.api.ClaimParcelsRequest
import com.plhery.peekdeliverytracker.core.api.ClaimParcelsResponse
import com.plhery.peekdeliverytracker.core.api.DeleteParcelAppAlertRequest
import com.plhery.peekdeliverytracker.core.api.EventPlace
import com.plhery.peekdeliverytracker.core.api.EventPlacePrecision
import com.plhery.peekdeliverytracker.core.api.GiftWords
import com.plhery.peekdeliverytracker.core.api.ImportCharges
import com.plhery.peekdeliverytracker.core.api.NativePushEnvironment
import com.plhery.peekdeliverytracker.core.api.NativePushLocale
import com.plhery.peekdeliverytracker.core.api.NumberRefusalRequest
import com.plhery.peekdeliverytracker.core.api.PackageListResponse
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.ParcelAlertPreset
import com.plhery.peekdeliverytracker.core.api.ParcelAppAlertRequest
import com.plhery.peekdeliverytracker.core.api.ParcelLink
import com.plhery.peekdeliverytracker.core.api.ParcelLinkKind
import com.plhery.peekdeliverytracker.core.api.ParcelLinkRole
import com.plhery.peekdeliverytracker.core.api.ParcelNumberHint
import com.plhery.peekdeliverytracker.core.api.PublicLookupResponse
import com.plhery.peekdeliverytracker.core.api.PublicPackage
import com.plhery.peekdeliverytracker.core.api.PublicPackageCarrierData
import com.plhery.peekdeliverytracker.core.api.PublicParcelResponse
import com.plhery.peekdeliverytracker.core.api.SyncStatus
import com.plhery.peekdeliverytracker.core.api.TrackingEvent
import com.plhery.peekdeliverytracker.core.api.TrackingStage
import java.io.IOException
import java.net.SocketTimeoutException
import java.net.UnknownHostException
import java.time.Instant
import java.util.Locale
import java.util.UUID
import kotlin.coroutines.cancellation.CancellationException
import kotlin.time.Duration
import kotlin.time.Duration.Companion.seconds
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.awaitCancellation
import kotlinx.coroutines.launch
import kotlinx.coroutines.test.advanceTimeBy
import kotlinx.coroutines.test.runCurrent
import kotlinx.coroutines.test.runTest
import kotlinx.coroutines.withTimeout
import kotlinx.coroutines.yield
import kotlinx.serialization.Serializable
import kotlinx.serialization.builtins.MapSerializer
import kotlinx.serialization.builtins.serializer
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertSame
import org.junit.Assert.assertTrue
import org.junit.Assert.fail
import org.junit.Test

/**
 * ParcelLinkTests.swift. `DeliveryAPIClient`'s and `DeviceParcelClient`'s requests go through a recording transport, as
 * through the Swift tests' URL protocol. The tests that go through `ParcelStore` over HTTP keep here what does not need
 * the app: the bodies those calls send and how their answers read.
 */
class ParcelLinkTests {
    private val linkId = "k7Qm2xHd9RtW"

    private val linkConfiguration = AppConfiguration(
        mode = AppConfiguration.Mode.Api, apiBaseUrl = "https://links.test", supabaseUrl = "https://links.test", supabasePublishableKey = "public",
        googleAuthEnabled = false, appleAuthEnabled = false, emailOtpEnabled = true, appGroupIdentifier = "links.test",
    )

    @Serializable
    private class Fixture(val publicParcel: PublicParcelResponse, val publicLookup: PublicLookupResponse)

    private fun fixture(): Fixture = ApiJson.decodeFromString(Fixture.serializer(), SharedResources.text("ContractFixtures.json"))

    private fun body(bytes: ByteArray): String = bytes.decodeToString()

    // Contract

    @Test
    fun decodesThePublicParcelFixtures() {
        val fixture = fixture()

        val viewed = fixture.publicParcel
        assertEquals(linkId, viewed.link.id)
        assertEquals(ParcelLinkRole.Viewer, viewed.link.role)
        assertEquals(ParcelLinkKind.Lookup, viewed.link.kind)
        assertFalse(viewed.link.numberShown)
        assertFalse(viewed.link.canKeep)
        assertNotNull(viewed.link.forgetAt)
        assertNull(viewed.parcel.trackingNumber)
        assertEquals(ParcelNumberHint(head = "", tail = "3456"), viewed.parcel.numberHint)
        assertEquals(CarrierId.Dpd, viewed.parcel.carrier)
        assertNull(viewed.parcel.carrierData.senderName)
        assertEquals(1.2, viewed.parcel.carrierData.weightKg)
        assertEquals(TrackingStage.InTransit, viewed.parcel.trackingEvents.firstOrNull()?.stage)

        val looked = fixture.publicLookup
        assertEquals(ParcelLinkRole.Owner, looked.link.role)
        assertTrue(looked.link.numberShown)
        assertTrue(looked.link.canKeep)
        assertEquals(43, looked.key.characterCount)
        assertEquals("TESTPARCEL983456", looked.parcel.trackingNumber)
        assertNull(looked.parcel.numberHint)
        assertEquals(PublicPackageCarrierData(), looked.parcel.carrierData)
    }

    @Test
    fun claimRequestSendsOnlyTheLinkAndItsSuggestedName() {
        val named = JsonEncoder.deliveryTracker.encode(
            ClaimParcelsRequest.serializer(), ClaimParcelsRequest(links = listOf(ClaimParcelLink(id = linkId, label = "Moon lamp"))),
        )
        assertEquals("""{"links":[{"id":"k7Qm2xHd9RtW","label":"Moon lamp"}]}""", body(named))
        val plain = JsonEncoder.deliveryTracker.encode(ClaimParcelsRequest.serializer(), ClaimParcelsRequest(links = listOf(ClaimParcelLink(id = linkId))))
        assertEquals("""{"links":[{"id":"k7Qm2xHd9RtW"}]}""", body(plain))
    }

    // The app's parcel

    @Test
    fun aHiddenNumberStaysHiddenOnTheAppsParcel() {
        val shared = fixture().publicParcel.parcel
        val parcel = Parcel(shared = shared)

        assertEquals(shared.id, parcel.id)
        assertEquals("", parcel.trackingNumber)
        assertEquals("••• 3456", shared.numberHint?.masked)
        assertEquals("", parcel.label)
        assertEquals(CarrierId.Dpd, parcel.carrier)
        assertEquals("2026-10-03", parcel.expectedDelivery)
        assertEquals("2026-10-02T08:05:00+00:00", parcel.lastSyncedAt)
        assertEquals(SyncStatus.Ok, parcel.syncStatus)
        assertNull(parcel.trackingUrl)
        assertNull(parcel.dpdPostcode)
        assertFalse(parcel.isArchived)
        assertFalse(parcel.notificationsMuted)
        assertNull(parcel.carrierData?.senderName)
        assertEquals(1.2, parcel.carrierData?.weightKg)
        assertEquals("CH", parcel.carrierData?.destinationCountry)
        assertEquals(shared.trackingEvents, parcel.trackingEvents)
        assertEquals(TrackingStage.InTransit, parcel.currentStage)
        assertEquals("stage.in_transit", parcel.displayStatus.key)
        assertNull(parcel.carrierOutage)
        // The carrier's site down goes along, with its page for the number, and so does a carrier that refuses every check.
        val outage = CarrierOutage(carrier = CarrierId.Dpd, since = "2026-10-02T09:00:00Z", trackingUrl = "https://example.com/track")
        assertEquals(outage, Parcel(shared = shared.copy(carrierOutage = outage)).carrierOutage)
        val refusal = CarrierRefusal(carrier = CarrierId.Dpd, since = "2026-10-02T09:00:00Z", trackingUrl = "https://example.com/track")
        assertEquals(refusal, Parcel(shared = shared.copy(carrierRefusal = refusal)).carrierRefusal)
        // When the carrier last answered goes along and dates the parcel over its last check; without it, the check does.
        val answered = Parcel(shared = shared.copy(checkedAt = "2026-10-02T07:40:00+00:00"))
        assertEquals("2026-10-02T07:40:00+00:00", answered.checkedAt)
        assertEquals("2026-10-02T07:40:00+00:00", answered.answeredAt)
        assertEquals("2026-10-02T08:05:00+00:00", parcel.answeredAt)
    }

    @Test
    fun aShownNumberIsTheAppsParcelNumber() {
        val parcel = Parcel(shared = fixture().publicLookup.parcel)

        assertEquals("TESTPARCEL983456", parcel.trackingNumber)
        assertEquals(listOf("TESTPARCEL983456"), parcel.trackingNumbers.map { it.number })
        assertEquals(TrackingStage.Pending, parcel.currentStage)
        assertTrue(parcel.displayStatus.syncing)
    }

    @Test
    fun placesAndTheSharedCarrierDataReachTheAppsParcel() {
        val json = """
            {
              "id": "43000000-0000-0000-0000-000000000005",
              "tracking_number": "TESTPARCEL654321",
              "number_hint": null,
              "label": "",
              "carrier": "asendia",
              "created_at": "2026-10-01T08:00:00+00:00",
              "expected_delivery": "2026-10-04",
              "last_status_text": "Out for delivery",
              "last_synced_at": "2026-10-02T08:05:00+00:00",
              "sync_status": "ok",
              "sync_error": null,
              "tracking_url": null,
              "dpd_postcode": null,
              "carrier_data": {
                "active_tracking_carrier": "swiss-post",
                "active_tracking_number": "990000000000000001",
                "original_carrier": "asendia",
                "original_tracking_number": "TESTPARCEL654321",
                "tracking_provider": "17TRACK",
                "carrier_answered": true,
                "auto_changed_from": "unknown",
                "auto_changed_to": "asendia",
                "auto_changed_at": "2026-10-01T09:00:00+00:00",
                "sender_name": "Example Shop",
                "swiss_post_ready": true,
                "expected_delivery_from": "2026-10-03",
                "pickup_point": "Example Kiosk\nBahnhofstrasse 1, 8000 Zürich",
                "dimensions_text": "30 × 20 × 10 cm",
                "weight_kg": 0.8,
                "import_charges": { "currency": "EUR", "customs": 23.41, "carrier_fee": 11, "carrier_fee_online": 8.09 },
                "destination_country": "CH",
                "receiver_name": "Never shared",
                "receiver_address": "Never shared",
                "signed_by": "Never shared",
                "signed_by_recipient": true,
                "routing": { "input_needed": { "carrier": "dpd", "field": "dpdPostcode" } }
              },
              "archived_at": null,
              "notifications_muted": false,
              "tracking_events": [{
                "id": "44000000-0000-0000-0000-000000000005",
                "package_id": "43000000-0000-0000-0000-000000000005",
                "stage": "out_for_delivery",
                "description": "Out for delivery",
                "location": "Zürich, CH",
                "occurred_at": "2026-10-02T08:05:00+00:00",
                "place": { "latitude": 47.37, "longitude": 8.54, "precision": "city", "country": "CH", "name": "Zürich" }
              }]
            }
        """.trimIndent()
        val shared = ApiJson.decodeFromString(PublicPackage.serializer(), json)
        val parcel = Parcel(shared = shared)
        val data = parcel.carrierData!!

        assertEquals(EventPlace(latitude = 47.37, longitude = 8.54, precision = EventPlacePrecision.City, country = "CH", name = "Zürich"), parcel.trackingEvents.firstOrNull()?.place)
        assertEquals(TrackingStage.OutForDelivery, parcel.currentStage)
        assertEquals(CarrierId.SwissPost, parcel.activeTrackingCarrier)
        assertEquals(CarrierId("asendia"), parcel.displayedCarrier)
        assertEquals(listOf("990000000000000001", "TESTPARCEL654321"), parcel.trackingNumbers.map { it.number })
        assertEquals("17TRACK", data.trackingProvider)
        assertEquals(true, data.carrierAnswered)
        assertEquals(CarrierId.Unknown, data.autoChangedFrom)
        assertEquals(CarrierId("asendia"), data.autoChangedTo)
        assertEquals("2026-10-01T09:00:00+00:00", data.autoChangedAt)
        assertEquals("Example Shop", data.senderName)
        assertEquals(true, data.swissPostReady)
        assertEquals("2026-10-03", data.expectedDeliveryFrom)
        assertEquals("Example Kiosk", PickupPoint(data.pickupPoint)?.name)
        assertEquals("30 × 20 × 10 cm", data.dimensionsText)
        assertEquals(0.8, data.weightKg)
        assertEquals(ImportCharges(currency = "EUR", customs = 23.41, carrierFee = 11.0, carrierFeeOnline = 8.09), data.importCharges)
        assertEquals("CH", data.destinationCountry)
        // Whatever else a response carried, the parcel shows only what a link shares.
        assertNull(data.receiverName)
        assertNull(data.receiverAddress)
        assertNull(data.signedBy)
        assertNull(data.signedByRecipient)
        assertNull(data.routing)
        assertNull(data.originalPackageId)
        assertNull(data.originalTrackingUrl)
        assertNull(data.dpdPostcodeVerified)
        assertNull(parcel.inputNeededPrompt)
    }

    /**
     * Who the parcel is for, who took it and where it was addressed to: the server sends them to the link's owner alone, and a
     * viewer's parcel would not take them.
     */
    @Test
    fun theOwnersParcelNamesItsRecipientAndAViewersDoesNot() {
        val id = UUID.randomUUID()
        val shared = PublicPackage(
            id = id, trackingNumber = "TESTPARCEL123789", label = "", carrier = CarrierId.Dhl, createdAt = "2026-10-01T08:00:00Z",
            syncStatus = SyncStatus.Ok, notificationsMuted = false,
            carrierData = PublicPackageCarrierData(
                receiverName = "Alex Example", receiverAddress = "1 Sample Street\n9999 Sampletown", signedBy = "N. Example", signedByRecipient = true,
            ),
            trackingEvents = listOf(
                TrackingEvent(id = UUID.randomUUID(), packageId = id, stage = TrackingStage.Delivered, description = "", occurredAt = "2026-10-02T08:00:00Z"),
            ),
        )
        fun parcel(role: ParcelLinkRole) = Parcel(
            shared = shared,
            link = ParcelLink(id = "22222222222A", role = role, kind = ParcelLinkKind.Lookup, createdAt = "2026-10-01T08:00:00Z", numberShown = true, canKeep = true),
        )
        val own = parcel(ParcelLinkRole.Owner)
        val viewed = parcel(ParcelLinkRole.Viewer)
        assertEquals("Alex Example", own.carrierData?.receiverName)
        assertEquals("N. Example", own.carrierData?.signedBy)
        assertEquals(true, own.carrierData?.signedByRecipient)
        assertEquals("1 Sample Street\n9999 Sampletown", own.deliveryAddress)
        assertNull(viewed.carrierData?.receiverName)
        assertNull(viewed.carrierData?.signedBy)
        assertNull(viewed.carrierData?.signedByRecipient)
        assertNull(viewed.deliveryAddress)
    }

    // Keeping

    @Test
    fun claimOutcomesNameWhatTheSheetDoesNext() {
        val kept = UUID.randomUUID()
        val json = """
            {"results":[
              {"id":"$linkId","outcome":"kept","packageId":"${kept.uuidString}"},
              {"id":"22222222222A","outcome":"already","packageId":"${kept.uuidString}"},
              {"id":"22222222222B","outcome":"quota"},
              {"id":"22222222222C","outcome":"unavailable"}
            ]}
        """.trimIndent()
        val response = ApiJson.decodeFromString(ClaimParcelsResponse.serializer(), json)

        assertEquals(ParcelLinkClaim.Added(kept), ParcelLinkClaim(response = response, linkId = linkId))
        assertEquals(ParcelLinkClaim.Already(kept), ParcelLinkClaim(response = response, linkId = "22222222222A"))
        assertEquals(ParcelLinkClaim.Full, ParcelLinkClaim(response = response, linkId = "22222222222B"))
        assertEquals(ParcelLinkClaim.Unavailable, ParcelLinkClaim(response = response, linkId = "22222222222C"))
        assertNull(ParcelLinkClaim(response = response, linkId = "22222222222D"))
        assertNull(ParcelLinkClaim(response = ClaimParcelsResponse(results = emptyList()), linkId = linkId))
    }

    /** Swift compares link ids canonically: one written with the Kelvin sign, U+212A, is the same link. */
    @Test
    fun aLinkIdWrittenWithTheKelvinSignIsTheSameLink() {
        val plain = "k7Qm2xHd9RtK"
        val kelvin = "k7Qm2xHd9Rt\u212A"
        val response = ApiJson.decodeFromString(ClaimParcelsResponse.serializer(), """{"results":[{"id":"$plain","outcome":"quota"}]}""")
        assertEquals(ParcelLinkClaim.Full, ParcelLinkClaim(response = response, linkId = kelvin))

        // The link kept for after sign-in is settled by the same link written the other way.
        val store = ParcelLinkStore(defaults = MemoryDefaults(), read = { _, _ -> null })
        store.open(ParcelLinkRoute(plain))
        store.rememberForSignIn()
        assertEquals(plain, store.remembered?.id)
        store.open(ParcelLinkRoute(kelvin))
        store.close()
        assertNull(store.remembered)
    }

    @Test
    fun anAddedParcelClosesTheSheetAndReachesTheListOnceItHasGone() {
        val store = ParcelLinkStore(defaults = MemoryDefaults(), read = { _, _ -> null })
        val kept = UUID.randomUUID()
        store.open(ParcelLinkRoute(linkId, name = "Moon lamp"))

        store.resolve(ParcelLinkClaim.Added(kept))
        assertNull(store.route)
        assertNull("The list waits for the sheet to leave the screen", store.arrival)
        store.dismissed()
        assertEquals(ParcelLinkStore.Arrival.Added(kept), store.arrival)
        store.consumeArrival()
        assertNull(store.arrival)
        store.dismissed()
        assertNull("An arrival is announced once", store.arrival)
    }

    @Test
    fun giftWordsArriveFromTheServiceAfterDelivery() = runTest {
        var answer = fixture().publicParcel
        answer = answer.copy(link = answer.link.copy(gift = true))
        val store = ParcelLinkStore(defaults = MemoryDefaults(), read = { _, _ -> answer })
        store.open(ParcelLinkRoute(linkId))
        store.load()
        assertNull(store.route?.name)
        assertNull(store.route?.note)
        assertNull(store.route?.from)
        val events = answer.parcel.trackingEvents
        answer = answer.copy(
            parcel = answer.parcel.copy(trackingEvents = listOf(events[0].copy(stage = TrackingStage.Delivered)) + events.drop(1)),
            link = answer.link.copy(giftWords = GiftWords(name = "Trail shoes", note = "Happy birthday!", from = "Sam")),
        )
        store.load()
        assertEquals("Trail shoes", store.route?.name)
        assertEquals("Happy birthday!", store.route?.note)
        assertEquals("Sam", store.route?.from)
        assertNull(store.route?.shop)
    }

    @Test
    fun aDeliveredGiftsWordsNameItsShop() = runTest {
        var answer = fixture().publicParcel
        answer = answer.copy(link = answer.link.copy(gift = true))
        val store = ParcelLinkStore(defaults = MemoryDefaults(), read = { _, _ -> answer })
        store.open(ParcelLinkRoute(linkId))
        store.load()
        assertNull("A wrapped gift keeps its shop with its name", store.route?.shop)
        val events = answer.parcel.trackingEvents
        answer = answer.copy(
            parcel = answer.parcel.copy(trackingEvents = listOf(events[0].copy(stage = TrackingStage.Delivered)) + events.drop(1)),
            link = answer.link.copy(giftWords = GiftWords(name = "Trail shoes", shop = "amazon.de")),
        )
        store.load()
        assertEquals("Trail shoes", store.route?.name)
        assertEquals("Amazon", store.route?.shop)

        // A plain link's address names it; gift words without one leave it.
        val plain = fixture().publicParcel
        val named = ParcelLinkStore(defaults = MemoryDefaults(), read = { _, _ -> plain.copy(link = plain.link.copy(giftWords = GiftWords(name = "Lamp"))) })
        named.open(ParcelLinkRoute(linkId, shop = "Corner Shop"))
        named.load()
        assertEquals("Corner Shop", named.route?.shop)
    }

    @Test
    fun aLinksShopWaitsWithItThroughSignIn() {
        val defaults = MemoryDefaults()
        val store = ParcelLinkStore(defaults = defaults, read = { _, _ -> null })
        store.open(ParcelLinkRoute(linkId, name = "Desk lamp", shop = "Corner Shop"))
        store.rememberForSignIn()
        val later = ParcelLinkStore(defaults = defaults, read = { _, _ -> null })
        assertEquals(ParcelLinkRoute(linkId, name = "Desk lamp", shop = "Corner Shop"), later.remembered)
    }

    @Test
    fun otherOutcomesStayOnTheSheet() = runTest {
        val shown = fixture().publicParcel
        val store = ParcelLinkStore(defaults = MemoryDefaults(), read = { _, _ -> shown })
        val existing = UUID.randomUUID()
        store.open(ParcelLinkRoute(linkId))
        store.load()
        assertEquals(ParcelLinkStore.Phase.Shown(shown), store.phase)

        store.resolve(ParcelLinkClaim.Full)
        assertEquals(ParcelLinkClaim.Full, store.claim)
        assertNotNull(store.route)

        store.resolve(ParcelLinkClaim.Already(existing))
        assertEquals(ParcelLinkClaim.Already(existing), store.claim)
        assertNotNull(store.route)
        store.openExisting(existing)
        assertNull(store.route)
        store.dismissed()
        assertEquals(ParcelLinkStore.Arrival.Open(existing), store.arrival)
        store.consumeArrival()

        store.open(ParcelLinkRoute(linkId))
        assertNull("A link opened again starts afresh", store.claim)
        store.resolve(ParcelLinkClaim.Unavailable)
        assertEquals(ParcelLinkStore.Phase.Unavailable, store.phase)
        assertNotNull(store.route)
        store.close()
        store.dismissed()
        assertNull(store.arrival)
    }

    // Reading

    /** Swift's `URLError`s are the `IOException`s OkHttp throws; a call the app cancelled ends in a `CancellationException`. */
    @Test
    fun readingALinkShowsItOrSaysWhyNot() = runTest {
        val shown = fixture().publicParcel
        var answer: Result<PublicParcelResponse?> = Result.success(shown)
        val asked = mutableListOf<String>()
        val store = ParcelLinkStore(defaults = MemoryDefaults(), read = { id, _ ->
            asked.add(id)
            answer.getOrThrow()
        })

        store.load()
        assertTrue("Nothing is read until a link opens", asked.isEmpty())

        store.open(ParcelLinkRoute(linkId, name = "Moon lamp"))
        assertEquals(ParcelLinkStore.Phase.Loading, store.phase)
        store.load()
        assertEquals(ParcelLinkStore.Phase.Shown(shown), store.phase)
        assertEquals("Only the id is sent, never the name", listOf(linkId), asked)

        // A failed refresh keeps the parcel on screen.
        answer = Result.failure(UnknownHostException())
        store.load()
        assertEquals(ParcelLinkStore.Phase.Shown(shown), store.phase)
        assertEquals(ParcelLinkFailure.Offline, store.refreshFailure)
        answer = Result.success(shown)
        store.load()
        assertNull(store.refreshFailure)

        // A link that stops leading anywhere replaces it.
        answer = Result.success(null)
        store.load()
        assertEquals(ParcelLinkStore.Phase.Unavailable, store.phase)

        for ((error, failure) in listOf(
            SocketTimeoutException() to ParcelLinkFailure.Offline,
            ServerDown(unanswered = true) to ParcelLinkFailure.Offline,
            ServerDown() to ParcelLinkFailure.Service,
            DeliveryApiError.RateLimited(30.0) to ParcelLinkFailure.RateLimited,
            DeliveryApiError.ServiceFailed(502) to ParcelLinkFailure.Service,
            DeliveryApiError.InvalidResponse() to ParcelLinkFailure.Service,
        )) {
            store.open(ParcelLinkRoute(linkId))
            answer = Result.failure(error)
            store.load()
            assertEquals(ParcelLinkStore.Phase.Failed(failure), store.phase)
        }
        assertEquals("error.connection", ParcelLinkFailure.Offline.messageKey)
        assertEquals("error.rateLimited", ParcelLinkFailure.RateLimited.messageKey)
        assertNull(ParcelLinkFailure(CancellationException()))
        assertNull(ParcelLinkFailure(CancellationException("Canceled")))
    }

    /**
     * A `withTimeout` around a read that runs out is a read that timed out, as `URLError.timedOut` is: offline. A read
     * the app cancelled leaves the sheet as it was.
     */
    @Test
    fun aReadThatTimesOutIsOfflineAndOneTheAppCancelledSaysNothing() = runTest {
        val shown = fixture().publicParcel
        var slow = true
        var hanging = false
        var entered = false
        val store = ParcelLinkStore(defaults = MemoryDefaults(), read = { _, _ ->
            entered = true
            if (slow) withTimeout(15_000) { awaitCancellation() }
            if (hanging) awaitCancellation()
            shown
        })
        store.open(ParcelLinkRoute(linkId))
        store.load()
        assertEquals(ParcelLinkStore.Phase.Failed(ParcelLinkFailure.Offline), store.phase)
        slow = false
        store.load()
        assertEquals(ParcelLinkStore.Phase.Shown(shown), store.phase)
        slow = true
        store.load()
        assertEquals("A refresh that timed out keeps the parcel", ParcelLinkStore.Phase.Shown(shown), store.phase)
        assertEquals(ParcelLinkFailure.Offline, store.refreshFailure)

        slow = false
        hanging = true
        store.open(ParcelLinkRoute(linkId))
        entered = false
        val reading = launch { store.load() }
        while (!entered) yield()
        reading.cancel()
        reading.join()
        assertEquals(ParcelLinkStore.Phase.Loading, store.phase)
        assertNull(store.refreshFailure)

        val timedOut = runCatching { withTimeout(1) { awaitCancellation() } }.exceptionOrNull()!!
        assertTrue(timedOut is CancellationException)
        assertEquals(ParcelLinkFailure.Offline, ParcelLinkFailure(timedOut))
        // OkHttp's `Call.cancel()` from outside the coroutine, as a network failure.
        assertEquals(ParcelLinkFailure.Offline, ParcelLinkFailure(IOException("Canceled")))
    }

    /** Swift compares routes canonically: words the service writes another way leave the route as it is. */
    @Test
    fun wordsWrittenAnotherWayLeaveTheRouteAsItIs() = runTest {
        var answer = fixture().publicParcel
        val events = answer.parcel.trackingEvents
        answer = answer.copy(
            parcel = answer.parcel.copy(trackingEvents = listOf(events[0].copy(stage = TrackingStage.Delivered)) + events.drop(1)),
            link = answer.link.copy(gift = true, giftWords = GiftWords(name = "Cafe\u0301 lamp", note = "Bonne anne\u0301e", from = "Zoe\u0308")),
        )
        val store = ParcelLinkStore(defaults = MemoryDefaults(), read = { _, _ -> answer })
        val opened = ParcelLinkRoute(linkId, name = "Caf\u00E9 lamp", note = "Bonne ann\u00E9e", from = "Zo\u00EB")
        store.open(opened)
        store.load()
        assertSame(opened, store.route)
        assertSame(opened, store.routeFlow.value)

        answer = answer.copy(link = answer.link.copy(giftWords = GiftWords(name = "Cafe lamp", note = "Bonne anne\u0301e", from = "Zoe\u0308")))
        store.load()
        assertEquals("Cafe lamp", store.route?.name)
        assertEquals("Bonne anne\u0301e", store.route?.note)
    }

    /**
     * The sheet reads the link again while its parcel waits for a check, as the web page does: a check queued on
     * opening, or the parcel's first, for about a minute at most.
     */
    @Test
    fun theSheetReadsAgainUntilTheCheckItWaitsForLands() = runTest {
        val checked = fixture().publicParcel.let { it.copy(parcel = it.parcel.copy(syncStatus = SyncStatus.Ok), checkQueued = null) }
        val queued = checked.copy(checkQueued = true)
        val first = checked.copy(parcel = checked.parcel.copy(syncStatus = SyncStatus.Pending))

        // A check queued on opening: read again after 1 s, then 1.5 s, until an answer no longer waits for it.
        var answers = mutableListOf(queued, queued, checked)
        var reads = 0
        val store = ParcelLinkStore(defaults = MemoryDefaults(), read = { _, _ ->
            reads += 1
            answers.removeFirstOrNull() ?: checked
        })
        store.open(ParcelLinkRoute(linkId))
        store.load()
        val waits = mutableListOf<Duration>()
        store.followCheck { waits.add(it) }
        assertEquals(listOf(1.seconds, 1.5.seconds), waits)
        assertEquals(3, reads)
        assertEquals(ParcelLinkStore.Phase.Shown(checked), store.phase)

        // Nothing on its way: nothing read again.
        waits.clear()
        store.followCheck { waits.add(it) }
        assertEquals(emptyList<Duration>(), waits)
        assertEquals(3, reads)

        // A first check that never lands is read for about three minutes, ten seconds apart at most.
        answers = MutableList(30) { first }
        store.open(ParcelLinkRoute(linkId))
        store.load()
        store.followCheck { waits.add(it) }
        assertEquals(22, waits.size)
        assertEquals(10.seconds, waits.last())
        assertTrue(waits.dropLast(1).fold(Duration.ZERO, Duration::plus) < 180.seconds)
        assertTrue(waits.fold(Duration.ZERO, Duration::plus) >= 180.seconds)

        // The link opened again, or the service asking for a pause, ends the reads.
        answers = MutableList(30) { queued }
        store.open(ParcelLinkRoute(linkId))
        store.load()
        reads = 0
        store.followCheck { store.open(ParcelLinkRoute(linkId)) }
        assertEquals(0, reads)
        var paused = false
        val limited = ParcelLinkStore(defaults = MemoryDefaults(), read = { _, _ ->
            if (paused) throw DeliveryApiError.RateLimited(30.0)
            paused = true
            queued
        })
        limited.open(ParcelLinkRoute(linkId))
        limited.load()
        waits.clear()
        limited.followCheck { waits.add(it) }
        assertEquals(listOf(1.seconds), waits)
        assertEquals(ParcelLinkFailure.RateLimited, limited.refreshFailure)
        assertEquals(ParcelLinkStore.Phase.Shown(queued), limited.phase)
    }

    /**
     * The app gone from the screen reads nothing more, however long the check takes; back on it, the sheet reads at once
     * and goes on as before.
     */
    @OptIn(ExperimentalCoroutinesApi::class)
    @Test
    fun theSheetReadsNothingWhileTheAppIsAway() = runTest {
        val checked = fixture().publicParcel.let { it.copy(parcel = it.parcel.copy(syncStatus = SyncStatus.Ok), checkQueued = null) }
        val queued = checked.copy(checkQueued = true)
        var reads = 0
        val store = ParcelLinkStore(defaults = MemoryDefaults(), read = { _, _ ->
            reads += 1
            if (reads < 3) queued else checked
        })
        store.open(ParcelLinkRoute(linkId))
        store.load()

        val waits = mutableListOf<Duration>()
        val following = launch {
            store.followCheck {
                waits.add(it)
                if (waits.size == 1) store.setOnScreen(false)
            }
        }
        advanceTimeBy(60_000)
        runCurrent()
        assertEquals(listOf(1.seconds), waits)
        assertEquals(1, reads)
        assertTrue(store.catchingUp)

        store.setOnScreen(true)
        following.join()
        assertEquals(listOf(1.seconds, 1.5.seconds), waits)
        assertEquals(3, reads)
        assertFalse(store.catchingUp)
    }

    /** The sheet asks nothing while the check opening the link queued is on its way, as the web page does. */
    @Test
    fun theSheetIsCatchingUpWhileTheCheckOpeningTheLinkQueuedIsOnItsWay() = runTest {
        val checked = fixture().publicParcel.let { it.copy(parcel = it.parcel.copy(syncStatus = SyncStatus.Ok), checkQueued = null) }
        val queued = checked.copy(checkQueued = true)

        // Opening the link queued a check: catching up from the first answer until the check lands.
        var answers = mutableListOf(queued, queued, checked)
        val store = ParcelLinkStore(defaults = MemoryDefaults(), read = { _, _ -> answers.removeFirstOrNull() ?: checked })
        store.open(ParcelLinkRoute(linkId))
        assertFalse(store.catchingUp)
        store.load()
        assertTrue(store.catchingUp)
        val seen = mutableListOf<Boolean>()
        store.followCheck { seen.add(store.catchingUp) }
        assertEquals(listOf(true, true), seen)
        assertFalse(store.catchingUp)

        // A check that has not landed once the quick reads end holds nothing back, nor does a later answer about it.
        answers = MutableList(30) { queued }
        store.open(ParcelLinkRoute(linkId))
        store.load()
        assertTrue(store.catchingUp)
        store.followCheck { }
        assertFalse(store.catchingUp)
        store.load()
        assertFalse(store.catchingUp)

        // Opening a link again starts over.
        store.open(ParcelLinkRoute(linkId))
        store.load()
        assertTrue(store.catchingUp)
    }

    /**
     * As the iPhone's link store: a link's parcel checked with its carrier as it opens shows the check (`checking_since`,
     * [ParcelChecks]) and counts it as the account's parcels count theirs. Time moves only as the link is read: no scope
     * moves the mark on between reads.
     */
    @Test
    fun aLinksParcelCheckedWithItsCarrierAsItOpensShimmersSaysSoAndCountsTheCheck() = runTest {
        val start = Instant.parse("2026-12-13T09:30:00Z")
        fun at(seconds: Long) = DateParser.isoString(start.plusSeconds(seconds))
        // A lookup last checked two hours ago, which opening its link checks with its carrier again.
        val settled = fixture().publicParcel.let {
            it.copy(
                checkQueued = null,
                parcel = it.parcel.copy(syncStatus = SyncStatus.Ok, lastSyncedAt = at(-7_200), checkedAt = at(-7_200), newsAt = at(-10_800)),
            )
        }
        val checking = settled.copy(checkQueued = true, parcel = settled.parcel.copy(checkingSince = at(0), checkingReason = CheckingReason.Opened))
        val answered = settled.copy(parcel = settled.parcel.copy(lastSyncedAt = at(4), checkedAt = at(4), newsAt = at(4)))

        var clock = start
        val counted = mutableListOf<String>()
        val reasons = mutableSetOf<String?>()
        var answer: PublicParcelResponse? = checking
        val store = ParcelLinkStore(
            defaults = MemoryDefaults(), read = { _, _ -> answer },
            checks = ParcelChecks { event, reason ->
                counted += event
                reasons += reason
            },
            checkNow = { clock },
        )

        // Shown on the first read, at once, and still at it from 10 s.
        store.open(ParcelLinkRoute(linkId))
        assertEquals(ParcelCheck.None, store.check)
        store.load()
        assertEquals(ParcelCheck.Checking, store.check)
        assertEquals(listOf("parcel-checking-shown"), counted)
        clock = start.plusSeconds(11)
        store.load()
        assertEquals(ParcelCheck.Slow, store.check)

        // The carrier answered with a scan: the card reads as before, and the news is counted once.
        answer = answered
        clock = start.plusSeconds(12)
        store.load()
        assertEquals(ParcelCheck.None, store.check)
        store.load()
        assertEquals(listOf("parcel-checking-shown", "parcel-checking-news"), counted)
        // Each counted with why the check ran, as the read that started it said.
        assertEquals(setOf<String?>("opened"), reasons)

        // Opened again, a check its carrier never answers gives up at 45 s and says so until a later check answers.
        answer = checking
        counted.clear()
        clock = start.plusSeconds(20)
        store.open(ParcelLinkRoute(linkId))
        store.load()
        assertEquals(ParcelCheck.Checking, store.check)
        clock = start.plusSeconds(66)
        store.load()
        assertEquals(ParcelCheck.Failed, store.check)
        assertEquals(listOf("parcel-checking-shown", "parcel-checking-no-answer"), counted)
        answer = settled
        store.load()
        assertEquals(ParcelCheck.Failed, store.check)
        answer = settled.copy(parcel = settled.parcel.copy(checkedAt = at(70), lastSyncedAt = at(70)))
        store.load()
        assertEquals(ParcelCheck.None, store.check)

        // Closing the sheet forgets a check under way, and counts nothing more of it.
        answer = checking
        counted.clear()
        store.open(ParcelLinkRoute(linkId))
        store.load()
        assertEquals(ParcelCheck.Checking, store.check)
        store.close()
        assertEquals(ParcelCheck.None, store.check)
        assertEquals(listOf("parcel-checking-shown"), counted)

        // A link gone shows none either.
        store.open(ParcelLinkRoute(linkId))
        store.load()
        assertEquals(ParcelCheck.Checking, store.check)
        answer = null
        store.load()
        assertEquals(ParcelCheck.None, store.check)

        // The card reads the mark; the copy this phone keeps of a followed link never does.
        assertEquals(at(0), Parcel(shared = checking.parcel).checkingSince)
        assertEquals(CheckingReason.Opened, Parcel(shared = checking.parcel).checkingReason)
        assertEquals(at(-7_200), Parcel(shared = checking.parcel).checkedAt)
        assertNull(Parcel(shared = checking.parcel, link = checking.link).checkingSince)
        assertNull(Parcel(shared = checking.parcel, link = checking.link).checkingReason)
    }

    /** The app's API client stands in for `DeliveryAPIClient.publicParcel`, failing as a request to links.test would. */
    @Test
    fun aBuildWithoutAServerNeverReadsALink() = runTest {
        val demo = AppConfiguration(
            mode = AppConfiguration.Mode.Demo, apiBaseUrl = "https://links.test", supabaseUrl = null, supabasePublishableKey = "",
            googleAuthEnabled = false, appleAuthEnabled = false, emailOtpEnabled = true, appGroupIdentifier = "links.test",
        )
        val store = ParcelLinkStore(defaults = MemoryDefaults(), configuration = demo, api = { _, _ -> throw IOException("links.test") })
        store.open(ParcelLinkRoute(linkId))
        store.load()
        // A request to this host would fail, and read as trouble rather than as a link that leads nowhere.
        assertEquals(ParcelLinkStore.Phase.Unavailable, store.phase)
    }

    @Test
    fun theLinkIsReadWithoutSignInCookiesOrAnOwnerKey() = runTest {
        val served = JsonEncoder.deliveryTracker.encode(PublicParcelResponse.serializer(), fixture().publicParcel)
        var response = HttpResponse(200, body = served)
        val transport = RecordingTransport { response }

        val shown = DeliveryApiClient.publicParcel(linkId, configuration = linkConfiguration, transport = transport)
        assertEquals(fixture().publicParcel, shown)
        assertEquals(linkId, shown?.link?.id)
        assertEquals("••• 3456", shown?.parcel?.numberHint?.masked)
        val request = transport.requests.first()
        assertEquals("GET", request.method)
        assertEquals("https://links.test/api/public/parcels/$linkId", request.url)
        assertFalse(request.handlesCookies)
        for (header in listOf("Authorization", "Cookie", "X-Parcel-Key")) {
            assertNull(header, request.header(header))
        }

        response = jsonResponse(404, """{"error":"Parcel unavailable"}""")
        val gone = DeliveryApiClient.publicParcel(linkId, configuration = linkConfiguration, transport = transport)
        assertNull(gone)

        response = jsonResponse(429, """{"error":"Too many requests. Try again shortly."}""", mapOf("Retry-After" to "12"))
        try {
            DeliveryApiClient.publicParcel(linkId, configuration = linkConfiguration, transport = transport)
            fail("Expected a rate limit")
        } catch (error: DeliveryApiError.RateLimited) {
            assertEquals(12.0, error.retryAfter, 0.0)
        }

        for ((status, data) in listOf(503 to "", 200 to "{}")) {
            response = jsonResponse(status, data)
            try {
                DeliveryApiClient.publicParcel(linkId, configuration = linkConfiguration, transport = transport)
                fail("Expected a failure")
            } catch (error: Exception) {
                assertEquals(ParcelLinkFailure.Service, ParcelLinkFailure(error))
            }
        }
    }

    @Test
    fun aRefusalIsAskedWithoutSignInOrCookies() = runTest {
        var response = jsonResponse(200, """{"refused":true}""")
        val transport = RecordingTransport { response }
        val question = NumberRefusalRequest(trackingNumber = "SYNTHREFUSAL01", carrier = CarrierId.NzCouriers)

        val refused = DeliveryApiClient.numberRefusal(question, configuration = linkConfiguration, transport = transport)
        assertTrue(refused)
        val request = transport.requests.first()
        assertEquals("POST", request.method)
        assertEquals("https://links.test/api/public/refusal", request.url)
        assertFalse(request.handlesCookies)
        for (header in listOf("Authorization", "Cookie", "X-Parcel-Key")) {
            assertNull(header, request.header(header))
        }
        val sent = ApiJson.decodeFromString(MapSerializer(String.serializer(), String.serializer()), body(request.body!!))
        assertEquals(mapOf("carrier" to "nz-couriers", "trackingNumber" to "SYNTHREFUSAL01"), sent)
        // As JSONEncoder.deliveryTracker writes it, keys sorted.
        assertEquals("""{"carrier":"nz-couriers","trackingNumber":"SYNTHREFUSAL01"}""", body(request.body))

        for ((status, data) in listOf(429 to "", 200 to "{}")) {
            response = jsonResponse(status, data)
            try {
                DeliveryApiClient.numberRefusal(question, configuration = linkConfiguration, transport = transport)
                fail("Expected a failure")
            } catch (_: DeliveryApiError) {
            }
        }
    }

    @Test
    fun keepingSendsTheSuggestedNameUnderTheAccountAndReloadsTheList() = runTest {
        val user = AuthUser(id = UUID.randomUUID(), email = "test@example.com", isAnonymous = false)
        val signedIn = JsonEncoder.deliveryTracker.encode(
            AuthSession.serializer(),
            AuthSession(
                accessToken = "access", tokenType = "bearer", expiresIn = 3600, expiresAt = Instant.now().epochSecond + 3600,
                refreshToken = "refresh", user = user,
            ),
        ).decodeToString()
        val kept = Parcel(
            id = UUID.randomUUID(), trackingNumber = "TESTPARCEL983456", label = "Moon lamp", carrier = CarrierId.Dpd,
            createdAt = "2026-10-02T08:00:00Z", syncStatus = SyncStatus.Pending, notificationsMuted = false,
        )
        val list = JsonEncoder.deliveryTracker.encode(PackageListResponse.serializer(), PackageListResponse(listOf(kept))).decodeToString()
        val claims = mutableListOf<Pair<String?, String>>()
        var outcome = "kept"
        val transport = RecordingTransport { request ->
            when (request.path) {
                "/auth/v1/verify" -> jsonResponse(200, signedIn)
                "/api/packages/claim" -> {
                    claims += request.header("Authorization") to body(request.body ?: ByteArray(0))
                    val id = if (outcome == "quota") "" else ""","packageId":"${kept.id.uuidString}""""
                    jsonResponse(200, """{"results":[{"id":"k7Qm2xHd9RtW","outcome":"$outcome"$id}]}""")
                }
                "/api/packages" -> jsonResponse(200, list)
                else -> jsonResponse(404)
            }
        }
        val session = testSessionStore(linkConfiguration, backgroundScope, transport = transport)
        val store = testParcelStore(linkConfiguration, session, transport, backgroundScope)

        try {
            store.keep(ParcelLinkRoute(linkId))
            fail("Keeping needs an account")
        } catch (_: DeliveryApiError) {
            assertTrue(claims.isEmpty())
        }

        session.verifyCode(email = "test@example.com", code = "123456")
        val claim = store.keep(ParcelLinkRoute(linkId, name = "Moon lamp"))
        assertEquals(ParcelLinkClaim.Added(kept.id), claim)
        assertEquals("Bearer access", claims.last().first)
        assertEquals("""{"links":[{"id":"k7Qm2xHd9RtW","label":"Moon lamp"}]}""", claims.last().second)
        assertEquals("The kept parcel is on the list before the sheet closes", listOf(kept.id), store.parcels.map { it.id })

        outcome = "quota"
        val full = store.keep(ParcelLinkRoute(linkId))
        assertEquals(ParcelLinkClaim.Full, full)
        assertEquals("""{"links":[{"id":"k7Qm2xHd9RtW"}]}""", claims.last().second)
    }

    // Across sign-in

    @Test
    fun aLinkOpenedBeforeSigningInComesBackOnceForSevenDays() {
        val defaults = MemoryDefaults()
        var now = Instant.ofEpochSecond(1_790_000_000)
        val link = ParcelLinkRoute(linkId, name = "Moon lamp")
        val store = ParcelLinkStore(defaults = defaults, now = { now }, read = { _, _ -> null })

        store.open(link)
        store.resume()
        assertNull("Looking at a link does not remember it", store.remembered)

        store.rememberForSignIn()
        assertEquals("Sign-in happens over the sheet", link, store.route)
        assertEquals(link, store.remembered)

        // The app may be relaunched by the sign-in round trip.
        now = now.plusSeconds(6 * 86_400)
        val relaunched = ParcelLinkStore(defaults = defaults, now = { now }, read = { _, _ -> null })
        assertNull("Nothing reopens until someone is signed in", relaunched.route)
        relaunched.resume()
        assertEquals(link, relaunched.route)
        assertEquals(ParcelLinkStore.Phase.Loading, relaunched.phase)

        // Added: the link is settled.
        relaunched.resolve(ParcelLinkClaim.Added(UUID.randomUUID()))
        assertNull(relaunched.remembered)
        relaunched.resume()
        assertNull(relaunched.route)
    }

    @Test
    fun overTheSignInScreenTheSheetMakesWayAndComesBackOnceSignedIn() {
        val defaults = MemoryDefaults()
        val link = ParcelLinkRoute(linkId)
        val store = ParcelLinkStore(defaults = defaults, now = { Instant.ofEpochSecond(1_790_000_000) }, read = { _, _ -> null })
        store.open(link)
        store.rememberForSignIn()
        store.makeWayForSignIn()
        assertNull("The sign-in screen under the sheet shows", store.route)
        assertEquals("The link is still remembered", link, store.remembered)
        store.resume()
        assertEquals(link, store.route)
    }

    @Test
    fun aRememberedLinkExpiresAndIsDroppedOnceSettled() {
        val defaults = MemoryDefaults()
        var now = Instant.ofEpochSecond(1_790_000_000)
        val link = ParcelLinkRoute(linkId)
        val other = ParcelLinkRoute("22222222222A")
        val store = ParcelLinkStore(defaults = defaults, now = { now }, read = { _, _ -> null })
        fun remember() {
            store.open(link)
            store.rememberForSignIn()
            assertEquals(link, store.remembered)
        }

        remember()
        now = now.plusSeconds(7 * 86_400)
        assertNull("Seven days on, the link is forgotten", store.remembered)
        store.close()
        store.resume()
        assertNull(store.route)
        assertNull(defaults.values["sdt.pendingParcelLink.v1"])

        // A clock set back does not keep a link alive.
        remember()
        now = now.minusSeconds(60)
        assertNull(store.remembered)
        now = now.plusSeconds(60)

        // Closing another link leaves the remembered one alone; closing it forgets it.
        remember()
        store.open(other)
        store.close()
        assertEquals(link, store.remembered)
        store.resume()
        assertEquals(link, store.route)
        store.close()
        assertNull(store.remembered)

        // So does an answer that settles it.
        for (claim in listOf(ParcelLinkClaim.Already(UUID.randomUUID()), ParcelLinkClaim.Unavailable)) {
            remember()
            store.resume()
            store.resolve(claim)
            assertNull(store.remembered)
            store.close()
        }
        // No room yet: the link stays for another try.
        remember()
        store.resume()
        store.resolve(ParcelLinkClaim.Full)
        assertEquals(link, store.remembered)

        // Only a well-formed link is ever restored.
        defaults.set("""{"id":"not-a-link","receivedAt":0}""".toByteArray(), forKey = "sdt.pendingParcelLink.v1")
        assertNull(store.remembered)
        assertNull(defaults.values["sdt.pendingParcelLink.v1"])
    }

    // Following on this phone

    @Test
    fun aHandedOverLinkIsReadWithItsKeyWhichIsNeverRemembered() = runTest {
        val defaults = MemoryDefaults()
        val key = "K".repeat(43)
        var answer = fixture().publicParcel
        answer = answer.copy(link = answer.link.copy(role = ParcelLinkRole.Owner))
        val sent = mutableListOf<String?>()
        val store = ParcelLinkStore(defaults = defaults, read = { _, key ->
            sent.add(key)
            answer
        })

        store.open(ParcelLinkRoute(linkId, name = "Moon lamp", key = key))
        store.load()
        assertEquals(listOf(key), sent)
        assertEquals("The owner's link keeps its key, for the parcel to come along", key, store.route?.key)

        // Kept for after sign-in, the link goes without its key.
        store.rememberForSignIn()
        assertEquals("Moon lamp", store.remembered?.name)
        assertNull(store.remembered?.key)
        val pending = defaults.data(forKey = "sdt.pendingParcelLink.v1")!!
        assertFalse(pending.decodeToString().contains(key))

        // A key the link does not answer to as its owner's is dropped, and is not sent again.
        answer = answer.copy(link = answer.link.copy(role = ParcelLinkRole.Viewer))
        store.open(ParcelLinkRoute(linkId, key = key))
        store.load()
        assertNull(store.route?.key)
        store.load()
        assertEquals(listOf(key, key, null), sent)
    }

    @Test
    fun aHandedOverLinkSendsItsKeyInAHeaderAlone() = runTest {
        val served = JsonEncoder.deliveryTracker.encode(PublicParcelResponse.serializer(), fixture().publicParcel)
        val transport = RecordingTransport { HttpResponse(200, body = served) }
        val key = "K".repeat(43)

        DeliveryApiClient.publicParcel(linkId, key, configuration = linkConfiguration, transport = transport)

        val request = transport.requests.first()
        assertEquals("https://links.test/api/public/parcels/$linkId", request.url)
        assertEquals(key, request.header("X-Parcel-Key"))
        assertFalse(request.handlesCookies)
        assertNull(request.header("Authorization"))
    }

    @Test
    fun appAlertsGoWithTheKeyOnlyForTheOwnerAndStopWithTheTokenAlone() = runTest {
        var status = 204
        var notFound = """{"error":"Parcel unavailable"}"""
        val transport = RecordingTransport { HttpResponse(status, body = if (status == 404) notFound.toByteArray() else ByteArray(0)) }
        val verification = NativeVerification(
            NativeAttestProvider(supported = { false }, generateKey = { "" }, attest = { _, _ -> ByteArray(0) }, assert = { _, _ -> ByteArray(0) }),
            TurnstilePresenter { throw NativeVerificationFailed() }, emptyMap(), {}, language = { AppLanguage.En },
        )
        val client = DeviceParcelClient.api(configuration = linkConfiguration, transport = transport, verification = verification, region = { Locale.UK })
        val key = "K".repeat(43)
        val alert = ParcelAppAlertRequest(
            token = "a1b2c3d4", environment = NativePushEnvironment.Production, preset = ParcelAlertPreset.All, locale = NativePushLocale.Fr,
        )

        val owned = client.setAlert(linkId, key, alert)
        val read = client.setAlert(linkId, null, alert)

        assertEquals(listOf(DeviceAlertAnswer.On, DeviceAlertAnswer.On), listOf(owned, read))
        assertEquals(listOf("PUT", "PUT"), transport.requests.map { it.method })
        assertEquals(setOf("https://links.test/api/public/parcels/$linkId/app-alerts"), transport.requests.map { it.url }.toSet())
        assertEquals(listOf(key, null), transport.requests.map { it.header("X-Parcel-Key") })
        for (request in transport.requests) {
            assertFalse(request.handlesCookies)
            assertNull(request.header("Authorization"))
            // The bytes the iPhone sends: its keys sorted.
            assertEquals("""{"environment":"production","locale":"fr","preset":"all","token":"a1b2c3d4"}""", body(request.body ?: ByteArray(0)))
        }

        for ((code, expected) in listOf(
            404 to DeviceAlertAnswer.Gone, 409 to DeviceAlertAnswer.Full, 410 to DeviceAlertAnswer.Stopped, 503 to DeviceAlertAnswer.Unavailable,
        )) {
            status = code
            assertEquals("$code", expected, client.setAlert(linkId, null, alert))
        }
        // A proxy's 404 while the server restarts says nothing of the link.
        status = 404
        notFound = "404 page not found\n"
        try {
            client.setAlert(linkId, null, alert)
            fail("Expected the server down")
        } catch (error: ServerDown) {
            assertEquals(ServerDown(), error)
        }
        status = 429
        try {
            client.setAlert(linkId, null, alert)
            fail("Expected a rate limit")
        } catch (_: DeliveryApiError.RateLimited) {
        }

        status = 204
        val asked = transport.requests.size
        client.removeAlert(linkId, DeleteParcelAppAlertRequest(token = "a1b2c3d4"))
        val removal = transport.requests[asked]
        assertEquals("DELETE", removal.method)
        assertEquals("https://links.test/api/public/parcels/$linkId/app-alerts", removal.url)
        assertNull(removal.header("X-Parcel-Key"))
        assertEquals("""{"token":"a1b2c3d4"}""", body(removal.body ?: ByteArray(0)))
    }
}
