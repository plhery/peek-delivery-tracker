package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.ApiJson
import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.FromShop
import com.plhery.peekdeliverytracker.core.api.OrderStage
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.ParcelOrder
import com.plhery.peekdeliverytracker.core.api.ShopId
import com.plhery.peekdeliverytracker.core.api.SyncStatus
import com.plhery.peekdeliverytracker.core.api.TrackingEvent
import com.plhery.peekdeliverytracker.core.api.TrackingStage
import java.util.Locale
import java.util.UUID
import kotlinx.coroutines.test.runTest
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * The shop's order page Peek keeps for the account's parcel or order (the web's `shopPage.ts`): `shop_page` and the
 * shop's stage read off the rows, the requests to `/api/packages/{id}/shop-page` and `/api/orders/{id}/shop-page`, the
 * parcel page's line with the shop's word, the menu's item and what each is counted under.
 */
class ShopPageTests {
    private val configuration = AppConfiguration(
        mode = AppConfiguration.Mode.Api, apiBaseUrl = "https://peek.example", supabaseUrl = "https://peek.example", supabasePublishableKey = "public",
        googleAuthEnabled = false, appleAuthEnabled = false, emailOtpEnabled = true, appGroupIdentifier = "harness.test",
    )

    private fun client(transport: HttpTransport) = DeliveryApiClient(
        configuration, TestSession(), transport,
        NativeVerification(
            NativeAttestProvider(supported = { false }, generateKey = { "" }, attest = { _, _ -> ByteArray(0) }, assert = { _, _ -> ByteArray(0) }),
            TurnstilePresenter { throw NativeVerificationFailed() }, emptyMap(), {}, language = { AppLanguage.En },
        ),
        deviceName = "Synthetic phone", region = { Locale.GERMANY },
    )

    private fun serving(response: HttpResponse) = RecordingTransport { response }

    private val english = Localizer(AppLanguage.En)
    private val amazon = FromShop(ShopId.Amazon, "Amazon")
    private val corner = FromShop(null, "Corner Print Shop")
    private val parcelId = "5b7d2e1c-3f4a-4b6c-8d9e-0a1b2c3d4e5f"
    private val orderId = "7c2e4b1a-0d3f-4e5a-8b6c-1f2a3b4c5d6e"

    /** A page Peek keeps, synthetic: no shop serves it. */
    private val page = "https://shop.example/orders/SYNTH-0001?token=synthetic"

    private fun parcel(stage: TrackingStage? = null, shopStage: OrderStage? = OrderStage.Shipped, shop: FromShop? = amazon) = Parcel(
        id = UUID.fromString(parcelId), trackingNumber = "1Z999AA10123456784", label = "Kettle", carrier = CarrierId.Ups,
        createdAt = "2026-12-10T09:00:00Z", syncStatus = SyncStatus.Ok, notificationsMuted = false, fromShop = shop, shopStage = shopStage,
        trackingEvents = listOfNotNull(stage?.let { TrackingEvent(UUID(0, 9), UUID.fromString(parcelId), it, "Scan", null, "2026-12-11T10:00:00Z") }),
    )

    @After
    fun forget() = ShopShown.reset()

    // What the rows say

    @Test
    fun aParcelReadsWhetherItsShopsPageIsKeptAndTheShopsStageApartFromItsOwn() {
        val row = """{"id":"$parcelId","tracking_number":"1Z999AA10123456784","label":"Kettle","carrier":"ups",""" +
            """"created_at":"2026-12-10T09:00:00Z","sync_status":"ok","notifications_muted":false,""" +
            """"from_shop":{"id":"amazon","name":"Amazon"},"shop_page":true,"shop_stage":"preparing","shop_stage_at":"2026-12-10T08:00:00.000Z"}"""
        val read = ApiJson.decodeFromString(Parcel.serializer(), row)
        assertEquals(true, read.shopPage)
        assertEquals(OrderStage.Preparing, read.shopStage)
        assertEquals("2026-12-10T08:00:00.000Z", read.shopStageAt)
        // The shop's word is none of the parcel's steps.
        assertTrue(read.trackingEvents.isEmpty())
        assertNull(read.currentStage)

        // Without them, as the server leaves them out where it keeps no page.
        val plain = ApiJson.decodeFromString(Parcel.serializer(), row.substringBefore(""","shop_page"""") + "}")
        assertNull(plain.shopPage)
        assertNull(plain.shopStage)
        assertNull(plain.shopStageAt)
    }

    @Test
    fun anOrderReadsWhetherItsShopsPageIsKept() {
        val json = """{"id":"$orderId","label":"Running shoes","created_at":"2026-10-28T09:00:00.000Z","from_shop":{"id":"amazon","name":"Amazon"}"""
        assertEquals(true, ApiJson.decodeFromString(ParcelOrder.serializer(), "$json,\"shop_page\":true}").shopPage)
        assertNull(ApiJson.decodeFromString(ParcelOrder.serializer(), "$json}").shopPage)
    }

    // The requests

    @Test
    fun aParcelsPageIsReadWithTheAccountsTokenAndNoneKeptIsNull() = runTest {
        val transport = serving(jsonResponse(200, """{"url":"$page"}"""))
        assertEquals(page, client(transport).packageShopPage(UUID.fromString(parcelId)))
        val request = transport.requests.single()
        // By its id as the parcel's other requests name it.
        assertEquals("GET https://peek.example/api/packages/${parcelId.uppercase()}/shop-page", "${request.method} ${request.url}")
        assertEquals("Bearer synthetic-access", request.header("Authorization"))
        assertNull(request.body)

        assertNull(client(serving(jsonResponse(404, """{"error":"Not found"}"""))).packageShopPage(UUID.fromString(parcelId)))
        val failed = runCatching { client(serving(jsonResponse(500))).packageShopPage(UUID.fromString(parcelId)) }.exceptionOrNull()
        assertTrue("$failed", failed is DeliveryApiError.ServiceFailed)
        val garbled = runCatching { client(serving(jsonResponse(200, """{"link":"$page"}"""))).packageShopPage(UUID.fromString(parcelId)) }
        assertTrue("${garbled.exceptionOrNull()}", garbled.exceptionOrNull() is DeliveryApiError.InvalidResponse)
    }

    @Test
    fun anOrdersPageIsReadByItsIdAndNoneKeptIsNull() = runTest {
        val transport = serving(jsonResponse(200, """{"url":"$page"}"""))
        assertEquals(page, client(transport).orderShopPage(UUID.fromString(orderId.uppercase())))
        val request = transport.requests.single()
        assertEquals("GET https://peek.example/api/orders/$orderId/shop-page", "${request.method} ${request.url}")
        assertEquals("Bearer synthetic-access", request.header("Authorization"))

        assertNull(client(serving(jsonResponse(404, """{"error":"Not found"}"""))).orderShopPage(UUID.fromString(orderId)))
        // Read only for the owner: the request counts no action of its own, and so the link never goes to analytics.
        val catalog = AnalyticsCatalog.bundled!!
        assertNull(catalog.event("/api/orders/$orderId/shop-page", "GET", null))
        assertNull(catalog.event("/api/packages/$parcelId/shop-page", "GET", null))
    }

    @Test
    fun onlyAWebPagesLinkOpens() {
        assertEquals(page, shopPageLink(page))
        assertEquals("http://shop.example/o/1", shopPageLink(" http://shop.example/o/1\n"))
        assertEquals("HTTPS://Shop.example", shopPageLink("HTTPS://Shop.example"))
        for (refused in listOf(null, "", "   ", "javascript:alert(1)", "intent://shop.example#Intent;end", "file:///sdcard/a.html", "https://", "https:///orders", "shop.example/orders")) {
            assertNull(refused, shopPageLink(refused))
        }
    }

    // The shop's word on the parcel's page

    @Test
    fun theShopsStageShowsUntilTheCarrierScansAndWheneverItIsCancelled() {
        assertEquals(OrderStage.Shipped, parcel().shopStageShown)
        assertEquals(OrderStage.Shipped, parcel(TrackingStage.Pending).shopStageShown)
        assertEquals(OrderStage.Shipped, parcel(TrackingStage.Registered).shopStageShown)
        for (stage in TrackingStage.entries - setOf(TrackingStage.Pending, TrackingStage.Registered)) {
            assertNull("$stage", parcel(stage).shopStageShown)
            assertEquals("$stage", OrderStage.Cancelled, parcel(stage, OrderStage.Cancelled).shopStageShown)
        }
        assertNull(parcel(shopStage = null).shopStageShown)
        // Its owner's delivered mark is no scan of the carrier's.
        assertEquals(OrderStage.Preparing, parcel(shopStage = OrderStage.Preparing).copy(markedDeliveredAt = "2026-12-12T10:00:00Z").shopStageShown)
    }

    @Test
    fun theShopsWordNamesItsShopAndItsStage() {
        assertEquals("Amazon says: shipped", english.shopSays(parcel()))
        assertEquals("Corner Print Shop says: being prepared", english.shopSays(parcel(shopStage = OrderStage.Preparing, shop = corner)))
        assertEquals("The shop says: cancelled", english.shopSays(parcel(TrackingStage.InTransit, OrderStage.Cancelled, shop = null)))
        assertEquals("The shop says: out for delivery", english.shopSays(parcel(shopStage = OrderStage.OutForDelivery, shop = FromShop(null, " "))))
        assertNull(english.shopSays(parcel(TrackingStage.InTransit)))
        assertEquals(
            listOf("ordered", "being prepared", "shipped", "out for delivery", "delivered", "cancelled"),
            OrderStage.entries.map { english.text("shopStage.${it.rawValue}") },
        )
    }

    // The menu's item

    @Test
    fun thePagesMenuOffersTheShopsPageAfterTheCarriersSupportOnTheAccountsOwnParcel() {
        val shown = parcel()
        assertEquals(
            listOf(
                ParcelMenuItem.Rename, ParcelMenuItem.AddNote, ParcelMenuItem.CopyTrackingNumber, ParcelMenuItem.ChangeCarrier,
                ParcelMenuItem.ContactCarrier, ParcelMenuItem.ShopPage, ParcelMenuItem.ReportProblem,
            ),
            ParcelMenuItem.menu(shown, onCard = false, help = true, report = true, own = true, shopPage = true)[0],
        )
        assertFalse(ParcelMenuItem.ShopPage in ParcelMenuItem.menu(shown, onCard = false, own = true).flatten())
        // Not on a card, nor someone else's parcel read through its link, nor a copy the service forgot.
        assertFalse(ParcelMenuItem.ShopPage in ParcelMenuItem.menu(shown, onCard = true, shopPage = true).flatten())
        assertFalse(ParcelMenuItem.ShopPage in ParcelMenuItem.menu(shown, onCard = false, reader = true, shopPage = true).flatten())
        assertFalse(ParcelMenuItem.ShopPage in ParcelMenuItem.menu(shown, onCard = false, frozen = true, shopPage = true).flatten())
    }

    @Test
    fun theItemNamesTheShopWhereTheParcelNamesOne() {
        val item = ParcelMenuItem.ShopPage
        assertEquals("See the order at Amazon", english.text(item.titleKey("Amazon"), item.titleValues(null, "Amazon")))
        assertEquals("See the order at the shop", english.text(item.titleKey(null), item.titleValues("DHL", null)))
        assertEquals("storefront", item.symbol)
        // The others keep their titles.
        assertEquals("detail.contactCarrier", ParcelMenuItem.ContactCarrier.titleKey("Amazon"))
        assertEquals(mapOf("carrier" to "DHL"), ParcelMenuItem.ContactCarrier.titleValues("DHL", "Amazon"))
        assertEquals(emptyMap<String, String>(), ParcelMenuItem.Rename.titleValues("DHL", "Amazon"))
    }

    // What it is counted under

    @Test
    fun itIsCountedByPlaceAndShopAndTheShopsWordOnceAParcel() {
        assertEquals("shop-page-shown", ShopShown.PAGE_SHOWN)
        assertEquals("shop-page-open", ShopShown.PAGE_OPEN)
        assertEquals("shop-stage-shown", ShopShown.STAGE_SHOWN)
        assertEquals("parcel", ShopShown.PAGE_PARCEL)
        assertEquals("order", ShopShown.PAGE_ORDER)
        val actions = AnalyticsCatalog.bundled!!.actions
        for (action in listOf(ShopShown.PAGE_SHOWN, ShopShown.PAGE_OPEN, ShopShown.STAGE_SHOWN)) assertTrue(action, action in actions)

        assertEquals("amazon", shopPageReason(amazon))
        assertEquals("other", shopPageReason(corner))
        assertEquals("other", shopPageReason(null))

        assertTrue(ShopShown.take(ShopShown.STAGE_SHOWN, UUID.fromString(parcelId)))
        assertFalse(ShopShown.take(ShopShown.STAGE_SHOWN, UUID.fromString(parcelId)))
        assertTrue(ShopShown.take(ShopShown.BADGE_PAGE_SHOWN, UUID.fromString(parcelId)))
    }
}
