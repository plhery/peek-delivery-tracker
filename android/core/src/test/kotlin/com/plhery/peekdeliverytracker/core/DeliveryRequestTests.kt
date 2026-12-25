package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.ParcelLogicTestFixtures.event
import com.plhery.peekdeliverytracker.core.ParcelLogicTestFixtures.makeParcel
import com.plhery.peekdeliverytracker.core.api.ApiJson
import com.plhery.peekdeliverytracker.core.api.CarrierData
import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.DeliveryRequest
import com.plhery.peekdeliverytracker.core.api.DeliveryRequestKind
import com.plhery.peekdeliverytracker.core.api.DeliveryRequestWho
import com.plhery.peekdeliverytracker.core.api.ImportCharges
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.TrackingStage
import java.time.Instant
import java.time.ZoneOffset
import java.util.UUID
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/** What a parcel's carrier waits for, and the page to pay its import charges, as deliveryRequest.test.ts and importCharges.test.ts have them. */
class DeliveryRequestTests {
    private val now = Instant.parse("2026-10-01T12:00:00Z")
    private val id = UUID.randomUUID()
    private val failed = event(id, TrackingStage.FailedAttempt, "2026-09-30T10:00:00Z")
    private val moving = event(id, TrackingStage.InTransit, "2026-10-01T08:00:00Z")
    private val request = DeliveryRequest(DeliveryRequestKind.Address, failed.id, DeliveryRequestWho.Recipient, CarrierId("hermes-de"))
    private val today = request.copy(
        carrier = CarrierId.LaPoste, url = "https://www.laposte.fr/conseils-pratiques/erreur-adresse-incomplete", until = "2026-10-01T21:59:59.999Z",
    )

    /** A parcel whose failed round asks, with a scan since that leaves it waiting. */
    private fun asked(request: DeliveryRequest = this.request): Parcel = makeParcel(id, events = listOf(failed, moving)).copy(deliveryRequest = request)

    @Test
    fun theRequestIsWhatTheServerSaysForAParcelStillOnItsWay() {
        assertEquals(request, asked().openDeliveryRequest(now))
        assertNull(asked().copy(deliveryRequest = null).openDeliveryRequest(now))
        assertNull(asked().copy(archivedAt = "2026-10-01T11:00:00Z").openDeliveryRequest(now))
        assertNull(asked().copy(returnScan = failed.id).openDeliveryRequest(now))
        val delivered = event(id, TrackingStage.Delivered, "2026-10-01T11:00:00Z")
        assertNull(asked().copy(trackingEvents = listOf(failed, delivered)).openDeliveryRequest(now))
        assertNull(asked().copy(markedDeliveredAt = "2026-10-01T11:00:00Z").openDeliveryRequest(now))
    }

    @Test
    fun onceTheCarrierNoLongerTakesTheAnswerItIsForTheCarrierOrTheShop() {
        assertEquals(today, asked(today).openDeliveryRequest(Instant.parse("2026-10-01T21:59:00Z")))
        assertEquals(
            DeliveryRequest(DeliveryRequestKind.Address, failed.id, DeliveryRequestWho.Contact, CarrierId.LaPoste),
            asked(today).openDeliveryRequest(Instant.parse("2026-10-01T22:00:00Z")),
        )
    }

    @Test
    fun aScanSinceMayHeadTheParcelTheOneThatAsksIsQuoted() {
        assertEquals(moving.id, asked().currentEvent?.id)
        assertEquals(failed.id, asked().askingScan(request)?.id)
        assertNull(asked().askingScan(request.copy(scan = UUID.randomUUID())))
    }

    @Test
    fun theLineSaysWhoCanAnswer() {
        val english = Localizer(AppLanguage.En)
        for ((given, line) in listOf(
            request to "You can correct it at Hermes Germany. Peek can’t pass an address on.",
            today to "You can correct it at La Poste / Colissimo until midnight tonight. Peek can’t pass an address on.",
            request.copy(who = DeliveryRequestWho.Sender, carrier = CarrierId("austrian-post")) to "Only the sender can correct it. Tell the shop now.",
            request.copy(who = DeliveryRequestWho.Contact, carrier = CarrierId.SwissPost) to "Contact Swiss Post or the shop. Peek can’t pass an address on.",
            request.copy(who = DeliveryRequestWho.Contact, carrier = null) to "Contact the carrier or the shop. Peek can’t pass an address on.",
            // A carrier newer than the app has no name in it.
            request.copy(carrier = CarrierId("newer-carrier")) to "Contact the carrier or the shop. Peek can’t pass an address on.",
            request.copy(carrier = CarrierId.Unknown) to "Contact the carrier or the shop. Peek can’t pass an address on.",
        )) assertEquals(line, english.deliveryRequestLine(given))
    }

    @Test
    fun itsPageIsTheCarriersOwnForItOrItsHelpPageWhereNobodyIsKnownToCorrectIt() {
        val catalog = CarrierCatalog.shared
        assertEquals(today.url, catalog.requestLink(today, AppLanguage.En)?.url)
        assertEquals("La Poste / Colissimo", catalog.requestLink(today, AppLanguage.En)?.name)
        assertNull(catalog.requestLink(request, AppLanguage.En))
        assertNull(catalog.requestLink(request.copy(who = DeliveryRequestWho.Sender), AppLanguage.En))
        val contact = request.copy(who = DeliveryRequestWho.Contact, carrier = CarrierId.SwissPost)
        val help = catalog.helpUrl(CarrierId.SwissPost, AppLanguage.De)
        assertNotNull(help)
        assertEquals(help, catalog.requestLink(contact, AppLanguage.De)?.url)
        assertNull(catalog.requestLink(contact.copy(carrier = null), AppLanguage.En))
    }

    @Test
    fun theParcelIsFlaggedForItBeforeWhatItsNewestScanSaysAndExpectedOnNoDay() {
        val english = Localizer(AppLanguage.En)
        assertEquals(ParcelAttention.Address, asked().attention(now))
        assertEquals(ParcelAttention.Address, asked().notice(now))
        assertEquals(ParcelAttention.Address, asked().sharedFlag(now))
        assertEquals("The address is wrong or incomplete", ParcelAttention.Address.label(asked(), english, now))
        assertEquals(ParcelAttention.Address, asked().copy(trackingEvents = listOf(failed)).attention(now))
        assertNull(asked().copy(archivedAt = "2026-10-01T11:00:00Z").attention(now))
        assertEquals(ParcelAttention.Returning, asked().copy(returnScan = failed.id).attention(now))
        assertNull(ParcelOrganizer.nextDelivery(listOf(asked()), now))

        val expected = asked().copy(expectedDelivery = "2026-10-05")
        assertNull(english.parcelDeliveryEstimate(expected, now))
        assertNotNull(english.parcelDeliveryEstimate(expected.copy(deliveryRequest = null), now))
    }

    @Test
    fun theServersAnswerIsReadAndOneTheAppDoesNotKnowIsNone() {
        fun read(kind: String): DeliveryRequest? = ApiJson.decodeFromString(
            Parcel.serializer(),
            """
                {"id":"$id","tracking_number":"TESTPARCEL01","label":"","carrier":"la-poste","created_at":"2026-09-20T10:00:00Z","sync_status":"ok",
                 "notifications_muted":false,"tracking_events":[],
                 "delivery_request":{"kind":"$kind","scan":"${failed.id}","who":"sender","carrier":"la-poste"}}
            """.trimIndent(),
        ).deliveryRequest
        assertEquals(DeliveryRequest(DeliveryRequestKind.Address, failed.id, DeliveryRequestWho.Sender, CarrierId.LaPoste), read("address"))
        assertNull(read("signature"))
    }

    // The page to pay import charges on.

    private val page = "https://www.laposte.fr/frais-douane/TEST00000001"

    private fun charged(url: String?, paid: Boolean? = null, stage: TrackingStage = TrackingStage.Customs): Parcel =
        makeParcel(id, trackingNumber = "TEST00000001", events = listOf(event(id, stage, "2026-10-01T08:00:00Z")))
            .copy(carrierData = CarrierData(importCharges = ImportCharges(currency = "EUR", customs = 23.41, paid = paid, paymentUrl = url)))

    private fun payment(parcel: Parcel): ParcelTrackingLink? = CarrierCatalog.shared.paymentLink(parcel, AppLanguage.En)

    @Test
    fun importChargesArePaidOnTheCarriersOwnPageWhileTheyAreOwedAndTheNumberShows() {
        assertEquals(page, payment(charged(page))?.url)
        assertEquals("La Poste / Colissimo", payment(charged(page))?.name)
        assertNull(payment(charged(null)))
        assertNull(payment(charged(page, paid = true)))
        assertNull(payment(charged(page, stage = TrackingStage.Delivered)))
        assertNull(payment(charged(page, stage = TrackingStage.Returned)))
        assertNull(payment(charged(page).copy(archivedAt = "2026-10-01T11:00:00Z")))
        assertNull(payment(charged(page).copy(trackingNumber = "")))
        assertNull(payment(charged(page).copy(carrierData = null)))
    }

    @Test
    fun anAddressAnywhereElseIsNoneToPayAt() {
        for (url in listOf(
            "http://www.laposte.fr/pay", "https://laposte.fr.example.com/pay", "https://example.com/www.laposte.fr", "https://www.laposte.fr:8443/pay",
            "https://user:pass@www.laposte.fr/pay", "https://www.laposte.fr@example.com/pay", "https://www.laposte.fr\\@example.com/pay",
            "javascript:alert(1)", "www.laposte.fr/pay", "", "constructor",
        )) assertNull(url, payment(charged(url)))
    }

    // As the web's: once a day for each parcel and line.
    @Test
    fun eachLineCountsOnceADayForEachParcel() {
        DeliveryRequestShown.reset()
        val zone = ZoneOffset.UTC
        for (action in listOf(DeliveryRequestShown.action, "parcel-delivery-request-open", ImportChargesShown.action, "parcel-import-charges-open")) {
            assertTrue(action, action in AnalyticsCatalog.bundled!!.actions)
        }
        assertTrue(DeliveryRequestShown.take(id, now, zone, "recipient"))
        assertFalse(DeliveryRequestShown.take(id, now.plusSeconds(3_600), zone, "recipient"))
        assertTrue(DeliveryRequestShown.take(id, now.plusSeconds(3_600), zone, "contact"))
        assertTrue(DeliveryRequestShown.take(UUID.randomUUID(), now, zone, "recipient"))
        assertTrue(DeliveryRequestShown.take(id, now.plusSeconds(86_400), zone, "recipient"))
        DeliveryRequestShown.reset()
    }
}
