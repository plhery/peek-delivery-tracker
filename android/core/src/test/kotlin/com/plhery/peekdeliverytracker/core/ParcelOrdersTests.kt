package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.ApiJson
import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.CreatePackageRequest
import com.plhery.peekdeliverytracker.core.api.CreateParcelOrderRequest
import com.plhery.peekdeliverytracker.core.api.FromShop
import com.plhery.peekdeliverytracker.core.api.OrderStage
import com.plhery.peekdeliverytracker.core.api.ParcelOrder
import com.plhery.peekdeliverytracker.core.api.ShopId
import java.time.Instant
import java.time.LocalDate
import java.util.Locale
import java.util.UUID
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.launch
import kotlinx.coroutines.test.runCurrent
import kotlinx.coroutines.test.runTest
import kotlinx.serialization.json.Json
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Orders without a tracking number yet (the web's `parcelOrdersApi.ts` and `useParcelOrders`): the client's requests to
 * `/api/orders`, the number given through Add, and the store the list reads.
 */
@OptIn(ExperimentalCoroutinesApi::class)
class ParcelOrdersTests {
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

    private val shoesId = "7c2e4b1a-0d3f-4e5a-8b6c-1f2a3b4c5d6e"
    private val shoes = ParcelOrder(id = UUID.fromString(shoesId), label = "Running shoes", note = "Size 42", createdAt = "2026-10-28T09:00:00.000Z")
    private val shoesJson = """{"id":"$shoesId","label":"Running shoes","note":"Size 42","created_at":"2026-10-28T09:00:00.000Z"}"""

    private fun HttpRequest.text() = body?.decodeToString()

    // The requests

    @Test
    fun theOrdersAreReadWithTheAccountsToken() = runTest {
        val transport = serving(jsonResponse(200, """{"orders":[$shoesJson,{"id":"8d3f5c2b-1e4a-4f6b-9c7d-2a3b4c5d6e7f","label":"Lamp","note":null,"created_at":"2026-10-28T10:00:00.000Z"}]}"""))
        val orders = client(transport).orders()

        assertEquals(listOf(shoes, ParcelOrder(UUID.fromString("8d3f5c2b-1e4a-4f6b-9c7d-2a3b4c5d6e7f"), "Lamp", null, "2026-10-28T10:00:00.000Z")), orders)
        val request = transport.requests.single()
        // Archived ones come too, for the Archived section.
        assertEquals("GET https://peek.example/api/orders?include=archived", "${request.method} ${request.url}")
        assertEquals("Bearer synthetic-access", request.header("Authorization"))
        assertNull(request.body)
    }

    @Test
    fun anOrderIsKeptByItsNameAlone() = runTest {
        val transport = serving(jsonResponse(201, shoesJson))
        assertEquals(shoes, client(transport).keepOrder("Running shoes"))

        val request = transport.requests.single()
        assertEquals("POST https://peek.example/api/orders", "${request.method} ${request.url}")
        assertEquals("""{"label":"Running shoes"}""", request.text())

        // The parcel limit, as the server says it.
        val full = runCatching { client(serving(jsonResponse(409, """{"error":"Your delivery box has reached its parcel limit"}"""))).keepOrder("Lamp") }.exceptionOrNull()
        assertTrue("$full", full is DeliveryApiError.Service)
    }

    @Test
    fun anOrderFromAShopSendsTheShopTheDayAndTheStage() = runTest {
        val transport = serving(jsonResponse(201, shoesJson))
        val shop = ShopOrder("Amazon", LocalDate.of(2026, 10, 26), OrderStage.Preparing)
        client(transport).parcelOrdersClient().keep("Running shoes", shop)

        assertEquals(
            Json.parseToJsonElement("""{"label":"Running shoes","shop":"Amazon","ordered_on":"2026-10-26","stage":"preparing"}"""),
            Json.parseToJsonElement(transport.requests.single().text().orEmpty()),
        )
    }

    @Test
    fun anOrderFromAShopSendsTheShopsNumberForItWhereKnown() = runTest {
        val transport = serving(jsonResponse(201, shoesJson))
        val shop = ShopOrder("Amazon", LocalDate.of(2026, 10, 26), OrderStage.Preparing, " 402-1234567-1234567 ")
        client(transport).parcelOrdersClient().keep("Running shoes", shop)
        client(transport).parcelOrdersClient().move("Running shoes", null, shop)
        // One the service wouldn't take goes without.
        client(transport).parcelOrdersClient().keep("Running shoes", shop.copy(number = "A-1"))

        val (kept, moved, without) = transport.requests.map { Json.parseToJsonElement(it.text().orEmpty()) }
        assertEquals(
            Json.parseToJsonElement("""{"label":"Running shoes","shop":"Amazon","shop_order":"402-1234567-1234567","ordered_on":"2026-10-26","stage":"preparing"}"""),
            kept,
        )
        assertEquals(
            Json.parseToJsonElement(
                """{"label":"Running shoes","shop":"Amazon","shop_order":"402-1234567-1234567","ordered_on":"2026-10-26","stage":"preparing","from_device":true}""",
            ),
            moved,
        )
        assertEquals(Json.parseToJsonElement("""{"label":"Running shoes","shop":"Amazon","ordered_on":"2026-10-26","stage":"preparing"}"""), without)
        // The answer reads the number the order is kept under.
        assertEquals(
            "402-1234567-1234567",
            ApiJson.decodeFromString(ParcelOrder.serializer(), shoesJson.dropLast(1) + ""","shop_order":"402-1234567-1234567"}""").shopOrder,
        )
    }

    @Test
    fun aShopsNumberIsKeptAsTheServiceTakesIt() {
        val now = Instant.parse("2026-12-13T12:00:00Z")
        assertEquals("402-1234567-1234567", ShopOrder("Amazon", number = " 402-1234567-1234567\n").kept(now)?.number)
        assertEquals("PO1234", ShopOrder.number("PO1234"))
        assertEquals("9".repeat(40), ShopOrder.number("9".repeat(40)))
        for (refused in listOf(null, "", "   ", "9".repeat(41), "A-12", "ABCDEFGH", "#1 2", "١٢٣٤٥", "ÉÉÉ1")) assertNull(refused, ShopOrder.number(refused))
    }

    @Test
    fun aShopIsKeptAsTheServerKeepsItAndADayTooOldOrTooLateIsLeftOut() {
        val now = Instant.parse("2026-12-13T12:00:00Z")
        assertEquals(ShopOrder("Amazon", LocalDate.of(2026, 12, 8), OrderStage.Shipped), ShopOrder(" amazon.co.uk ", LocalDate.of(2026, 12, 8), OrderStage.Shipped).kept(now))
        assertEquals(ShopOrder("AliExpress", LocalDate.of(2026, 12, 15)), ShopOrder("www.AliExpress.com", LocalDate.of(2026, 12, 15)).kept(now))
        assertEquals(ShopOrder("Corner Bike Shop", null), ShopOrder("  Corner \n Bike   Shop ", LocalDate.of(2026, 12, 16)).kept(now))
        assertEquals(ShopOrder("Temu", null), ShopOrder("TEMU", LocalDate.of(2024, 12, 1)).kept(now))
        assertNull(ShopOrder("   ").kept(now))

        assertEquals("x".repeat(40), ShopNames.stored("x".repeat(45)))
        assertEquals("😀".repeat(40), ShopNames.stored("😀".repeat(41)))
        assertEquals(ShopId.Ebay, ShopNames.id("ebay.de"))
        assertNull(ShopNames.id("ebaystore"))
        assertNull(ShopNames.id("shop.ebay.de"))
        assertEquals(FromShop(ShopId.Shein, "Shein"), ShopNames.fromShop("Shein"))
        assertEquals(FromShop(null, "Corner Bike Shop"), ShopNames.fromShop("Corner Bike Shop"))
        assertNull(ShopNames.fromShop(" "))
        for (id in ShopId.entries) assertEquals(id, ShopNames.id(ShopNames.name(id)))
    }

    @Test
    fun anOrderWithItsShopReadsTheShopTheDayAndTheStage() = runTest {
        val json = """{"id":"$shoesId","label":"Running shoes","created_at":"2026-10-28T09:00:00.000Z",""" +
            """"from_shop":{"id":"amazon","name":"Amazon"},"ordered_on":"2026-10-26","stage":"shipped","stage_at":"2026-10-28T08:00:00.000Z"}"""
        val order = client(serving(jsonResponse(200, """{"orders":[$json]}"""))).orders().single()
        assertEquals(FromShop(ShopId.Amazon, "Amazon"), order.fromShop)
        assertEquals("2026-10-26", order.orderedOn)
        assertEquals(OrderStage.Shipped, order.stage)
    }

    @Test
    fun aChangeSendsTheNameAndTheNoteAndAnEmptyNoteRemovesIt() = runTest {
        val transport = serving(jsonResponse(200, shoesJson))
        client(transport).changeOrder(UUID.fromString(shoesId.uppercase()), "Running shoes", "Size 42")
        client(transport).changeOrder(UUID.fromString(shoesId), "Running shoes", null)

        val (changed, cleared) = transport.requests
        assertEquals("PATCH https://peek.example/api/orders/$shoesId", "${changed.method} ${changed.url}")
        assertEquals("""{"label":"Running shoes","note":"Size 42"}""", changed.text())
        assertEquals("""{"label":"Running shoes","note":""}""", cleared.text())
    }

    @Test
    fun removingAnOrderDeletesItAndOneAlreadyGoneCountsAsRemoved() = runTest {
        val transport = serving(jsonResponse(200, """{"ok":true}"""))
        client(transport).removeOrder(UUID.fromString(shoesId))
        val request = transport.requests.single()
        assertEquals("DELETE https://peek.example/api/orders/$shoesId", "${request.method} ${request.url}")

        client(serving(jsonResponse(404, """{"error":"Not found"}"""))).removeOrder(UUID.fromString(shoesId))
        val failed = runCatching { client(serving(jsonResponse(500))).removeOrder(UUID.fromString(shoesId)) }.exceptionOrNull()
        assertTrue(failed is DeliveryApiError.ServiceFailed)
    }

    @Test
    fun anOrderIsArchivedAndRestoredByItsIdAndAFullAccountRefusesTheRestore() = runTest {
        val archivedJson = """{"id":"$shoesId","label":"Running shoes","note":"Size 42","created_at":"2026-10-28T09:00:00.000Z",""" +
            """"archived_at":"2026-10-30T09:00:00.000Z"}"""
        val archiving = serving(jsonResponse(200, archivedJson))
        val archived = client(archiving).parcelOrdersClient().archive(UUID.fromString(shoesId.uppercase()))
        assertEquals(shoes.copy(archivedAt = "2026-10-30T09:00:00.000Z"), archived)
        assertTrue(archived.isArchived)
        val request = archiving.requests.single()
        assertEquals("POST https://peek.example/api/orders/$shoesId/archive", "${request.method} ${request.url}")

        val restoring = serving(jsonResponse(200, shoesJson))
        val restored = client(restoring).parcelOrdersClient().restore(UUID.fromString(shoesId))
        assertEquals(shoes, restored)
        assertEquals(false, restored.isArchived)
        assertEquals("POST https://peek.example/api/orders/$shoesId/restore", restoring.requests.single().let { "${it.method} ${it.url}" })
        assertEquals(false, DeliveryApiClient.signsWithAppAttest("/api/orders/$shoesId/archive", "POST"))
        assertEquals(false, DeliveryApiClient.signsWithAppAttest("/api/orders/$shoesId/restore", "POST"))

        val full = runCatching {
            client(serving(jsonResponse(409, """{"error":"Your delivery box has reached its parcel limit"}"""))).restoreOrder(UUID.fromString(shoesId))
        }.exceptionOrNull()
        assertTrue("$full", full is DeliveryApiError.Service)
    }

    @Test
    fun anOrdersNumberGoesAsAddsBodyAndIsSignedAsAddIs() = runTest {
        val parcel = """{"id":"40000000-0000-0000-0000-000000000001","tracking_number":"1Z999AA10123456784","label":"Running shoes",""" +
            """"carrier":"ups","created_at":"2026-10-28T09:00:00.000Z","sync_status":"pending","notifications_muted":false}"""
        val transport = serving(jsonResponse(201, """{"package":$parcel,"jobIds":[]}"""))
        val input = CreatePackageRequest(trackingNumber = "1Z999AA10123456784", label = "", carrier = CarrierId("ups"))
        val response = client(transport).addOrderNumber(UUID.fromString(shoesId), input)

        assertEquals("Running shoes", response.parcel.label)
        val request = transport.requests.single()
        assertEquals("POST https://peek.example/api/orders/$shoesId/number", "${request.method} ${request.url}")
        assertTrue(DeliveryApiClient.signsWithAppAttest("/api/orders/$shoesId/number", "POST"))
        assertEquals(false, DeliveryApiClient.signsWithAppAttest("/api/orders/$shoesId", "POST"))
        assertEquals(false, DeliveryApiClient.signsWithAppAttest("/api/orders", "POST"))
        assertEquals(false, DeliveryApiClient.signsWithAppAttest("/api/orders/not-a-uuid/number", "POST"))

        // A number the account follows already keeps the order, and says which parcel it is.
        val duplicate = runCatching {
            client(serving(jsonResponse(409, """{"error":"Already tracked","packageId":"40000000-0000-0000-0000-000000000001"}"""))).addOrderNumber(UUID.fromString(shoesId), input)
        }.exceptionOrNull()
        assertTrue("$duplicate", duplicate is DeliveryApiError.DuplicateTracking)
    }

    @Test
    fun eachOrderCallIsCountedAsTheCatalogNamesIt() {
        val catalog = AnalyticsCatalog.bundled!!
        assertEquals("order-add", catalog.event("/api/orders", "POST", null))
        assertEquals("order-number", catalog.event("/api/orders/$shoesId/number", "POST", null))
        assertEquals("order-edit", catalog.event("/api/orders/$shoesId", "PATCH", """{"label":"Shoes","note":""}""".toByteArray()))
        assertEquals("order-remove", catalog.event("/api/orders/$shoesId", "DELETE", null))
        assertEquals("order-archive", catalog.event("/api/orders/$shoesId/archive", "POST", null))
        assertEquals("order-restore", catalog.event("/api/orders/$shoesId/restore", "POST", null))
        assertNull(catalog.event("/api/orders", "GET", null))
    }

    // The store

    private class FakeClient : ParcelOrdersClient {
        var orders = listOf<ParcelOrder>()
        var failure: Exception? = null
        var removeFailure: Exception? = null
        var archiveFailure: Exception? = null
        var restoreFailure: Exception? = null
        val requests = mutableListOf<String>()

        /** What the service answers a kept order with where it keeps one already under the shop's number. */
        var already: ParcelOrder? = null

        /** Holds the answer to a read, as it stood, until completed. */
        var held: CompletableDeferred<Unit>? = null

        override suspend fun list(): List<ParcelOrder> {
            requests += "list"
            val answer = orders
            held?.await()
            failure?.let { throw it }
            return answer
        }

        override suspend fun keep(label: String, shop: ShopOrder?): ParcelOrder {
            requests += "keep" + (shop?.let { " $it" } ?: "")
            already?.let { return it }
            val order = ParcelOrder(UUID(0, 9), label, null, "2026-10-29T10:00:00.000Z")
            orders = orders + order
            return order
        }

        override suspend fun change(id: UUID, label: String, note: String?): ParcelOrder {
            requests += "change"
            failure?.let { throw it }
            return orders.first { it.id == id }.copy(label = label, note = note)
        }

        override suspend fun remove(id: UUID) {
            requests += "remove"
            removeFailure?.let { throw it }
            orders = orders.filterNot { it.id == id }
        }

        override suspend fun archive(id: UUID): ParcelOrder {
            requests += "archive"
            archiveFailure?.let { throw it }
            return orders.first { it.id == id }.copy(archivedAt = "2026-10-30T09:00:00.000Z").also { set(it) }
        }

        override suspend fun restore(id: UUID): ParcelOrder {
            requests += "restore"
            restoreFailure?.let { throw it }
            return orders.first { it.id == id }.copy(archivedAt = null).also { set(it) }
        }

        private fun set(order: ParcelOrder) {
            orders = orders.map { if (it.id == order.id) order else it }
        }

        /** Each order brought from the phone: kept (true), refused for room (false), or a failure thrown. */
        var moving: (String) -> Boolean = { true }

        override suspend fun move(label: String, note: String?, shop: ShopOrder?, archived: Boolean): MovedOrder? {
            requests += "move $label${note?.let { " ($it)" } ?: ""}${shop?.let { " $it" } ?: ""}${if (archived) " archived" else ""}"
            if (!moving(label)) return null
            val order = ParcelOrder(UUID(0, 20L + orders.size), label, note, "2026-10-29T10:00:00.000Z")
            orders = orders + order
            return MovedOrder(order.id)
        }
    }

    private val reader = OrdersOwner.Account(UUID(0, 11))
    private val lamp = ParcelOrder(UUID.fromString("8d3f5c2b-1e4a-4f6b-9c7d-2a3b4c5d6e7f"), "Desk lamp", null, "2026-10-28T10:00:00.000Z")

    @Test
    fun onlyTheAccountShownHasOrders() = runTest {
        val client = FakeClient().apply { orders = listOf(shoes) }
        val store = ParcelOrdersStore(client)
        store.read(reader)
        assertEquals(emptyList<ParcelOrder>(), store.orders(reader))

        store.show(reader)
        store.read(reader)
        assertEquals(listOf(shoes), store.orders(reader))
        assertEquals(emptyList<ParcelOrder>(), store.orders(OrdersOwner.Account(UUID(0, 12))))
        assertEquals(emptyList<ParcelOrder>(), store.orders(null))

        // The demo shows none, and a build without a server keeps none for a guest; neither asks the service.
        store.show(null)
        store.read(null)
        assertEquals(emptyList<ParcelOrder>(), store.orders(reader))
        store.show(OrdersOwner.Device)
        store.read(OrdersOwner.Device)
        assertEquals(emptyList<ParcelOrder>(), store.orders(OrdersOwner.Device))
        assertEquals(false, store.keepsOrders(OrdersOwner.Device))
        assertEquals(listOf("list"), client.requests)
    }

    @Test
    fun aFailedReadKeepsWhatShows() = runTest {
        val client = FakeClient().apply { orders = listOf(shoes) }
        val store = ParcelOrdersStore(client)
        store.show(reader)
        store.read(reader)
        client.failure = IllegalStateException("offline")
        store.read(reader)
        assertEquals(listOf(shoes), store.orders(reader))
    }

    /** An order kept while the first read is on its way stays, and the others come with the list's next read. */
    @Test
    fun anOrderKeptDuringTheFirstReadLeavesTheOthersToTheNext() = runTest {
        for (lost in listOf(null, DeliveryApiError.InvalidResponse())) {
            val client = FakeClient().apply {
                orders = listOf(shoes)
                held = CompletableDeferred()
            }
            val store = ParcelOrdersStore(client)
            store.show(reader)
            val first = launch { store.read(reader) }
            runCurrent()
            store.keep(reader, "Desk lamp")
            client.failure = lost
            checkNotNull(client.held).complete(Unit)
            first.join()
            assertEquals(listOf("Desk lamp"), store.orders(reader).map { it.label })
            assertTrue(store.missed)

            client.failure = null
            store.read(reader)
            assertEquals(listOf("Running shoes", "Desk lamp"), store.orders(reader).map { it.label })
            assertEquals(false, store.missed)
        }
    }

    /** A read that began before an order was renamed doesn't bring its old name back; what else it told comes with the next. */
    @Test
    fun aReadBegunBeforeARenameLeavesTheNewName() = runTest {
        val client = FakeClient().apply { orders = listOf(shoes) }
        val store = ParcelOrdersStore(client)
        store.show(reader)
        store.read(reader)
        client.orders = listOf(shoes, lamp)
        client.held = CompletableDeferred()
        val before = launch { store.read(reader) }
        runCurrent()
        store.change(reader, shoes.id, "Trail shoes", null)
        checkNotNull(client.held).complete(Unit)
        before.join()
        assertEquals(listOf("Trail shoes"), store.orders(reader).map { it.label })
        assertTrue(store.missed)
        client.orders = listOf(shoes.copy(label = "Trail shoes"), lamp)
        store.read(reader)
        assertEquals(listOf("Trail shoes", "Desk lamp"), store.orders(reader).map { it.label })
    }

    /** An account's orders are all there are once read, and stay so past a read that fails; before, one missing may just not be read yet. */
    @Test
    fun theOrdersAreWholeOnceRead() = runTest {
        val client = FakeClient().apply {
            orders = listOf(shoes)
            failure = IllegalStateException("offline")
        }
        val store = ParcelOrdersStore(client)
        assertEquals(null, store.wholeOrders(reader))
        store.show(reader)
        store.read(reader)
        assertEquals(null, store.wholeOrders(reader))
        client.failure = null
        store.read(reader)
        assertEquals(listOf(shoes), store.wholeOrders(reader))
        assertEquals(null, store.wholeOrders(OrdersOwner.Account(UUID(0, 12))))
        client.failure = IllegalStateException("offline")
        store.read(reader)
        assertEquals(listOf(shoes), store.wholeOrders(reader))

        // A guest's are this phone's own.
        val guest = ParcelOrdersStore(client, DeviceOrders(MemoryDefaults()))
        guest.show(OrdersOwner.Device)
        assertEquals(emptyList<ParcelOrder>(), guest.wholeOrders(OrdersOwner.Device))
    }

    @Test
    fun theOrdersAShopLinkGaveJoinTheListAtOnceAndOnlyOnce() = runTest {
        val store = ParcelOrdersStore(FakeClient().apply { orders = listOf(shoes) })
        store.show(reader)
        store.read(reader)

        val coat = shoes.copy(id = UUID(0, 31), label = "Wool coat")
        store.kept(reader, listOf(coat))
        assertEquals(listOf(shoes, coat), store.orders(reader))
        store.kept(reader, listOf(shoes.copy(label = "Trainers"), coat))
        assertEquals(listOf("Trainers", "Wool coat"), store.orders(reader).map { it.label })
    }

    @Test
    fun aKeptOrderJoinsTheListAtOnce() = runTest {
        val client = FakeClient().apply { orders = listOf(shoes) }
        val store = ParcelOrdersStore(client)
        store.show(reader)
        store.read(reader)
        store.keep(reader, "Desk lamp")
        assertEquals(listOf("Running shoes", "Desk lamp"), store.orders(reader).map { it.label })
    }

    /** An order the account keeps already under the shop's number (the assistant's) is answered: its card is not doubled. */
    @Test
    fun anOrderTheAccountKeepsAlreadyTakesThePlaceOfItsCard() = runTest {
        val client = FakeClient().apply { orders = listOf(shoes, lamp) }
        val store = ParcelOrdersStore(client)
        store.show(reader)
        store.read(reader)
        val answered = lamp.copy(fromShop = FromShop(ShopId.Amazon, "Amazon"), shopOrder = "402-1234567-1234567", stage = OrderStage.Preparing)
        client.already = answered
        val kept = store.keep(reader, "3 items: Desk lamp", ShopOrder("Amazon", stage = OrderStage.Preparing, number = "402-1234567-1234567"))
        assertEquals(answered, kept)
        assertEquals(listOf(shoes, answered), store.orders(reader))
    }

    @Test
    fun aChangeShowsTheServersAnswerAndAFailureThrows() = runTest {
        val client = FakeClient().apply { orders = listOf(shoes, lamp) }
        val store = ParcelOrdersStore(client)
        store.show(reader)
        store.read(reader)
        store.change(reader, shoes.id, "Trail shoes", null)
        assertEquals(listOf(shoes.copy(label = "Trail shoes", note = null), lamp), store.orders(reader))

        client.failure = DeliveryApiError.ServiceFailed(500)
        val failed = runCatching { store.change(reader, lamp.id, "Lamp", null) }.exceptionOrNull()
        assertTrue(failed is DeliveryApiError.ServiceFailed)
        assertEquals("Desk lamp", store.orders(reader).last().label)
    }

    @Test
    fun aRemovedOrderGoesAtOnceAndComesBackWhereTheServerKeepsIt() = runTest {
        val client = FakeClient().apply { orders = listOf(shoes, lamp) }
        val store = ParcelOrdersStore(client)
        store.show(reader)
        store.read(reader)

        client.removeFailure = DeliveryApiError.ServiceFailed(500)
        val failed = runCatching { store.remove(reader, shoes.id) }.exceptionOrNull()
        assertTrue("$failed", failed is DeliveryApiError.ServiceFailed)
        assertEquals(listOf(shoes, lamp), store.orders(reader))

        client.removeFailure = null
        store.remove(reader, shoes.id)
        assertEquals(listOf(lamp), store.orders(reader))
    }

    @Test
    fun aNumberedOrderGoesAndARaceDoesntBringItBack() = runTest {
        val client = FakeClient().apply { orders = listOf(shoes, lamp) }
        val store = ParcelOrdersStore(client)
        store.show(reader)
        store.read(reader)
        // The server still lists it a moment: the card stays gone.
        store.numbered(reader, shoes.id)
        assertEquals(listOf(lamp), store.orders(reader))
        assertEquals(listOf("list", "list"), client.requests)
    }

    @Test
    fun anArchivedOrderLeavesAtOnceOffersItsUndoAndComesBackIfTheServerRefuses() = runTest {
        val client = FakeClient().apply { orders = listOf(shoes, lamp) }
        val store = ParcelOrdersStore(client, now = { Instant.parse("2026-10-30T09:00:00Z") })
        store.show(reader)
        store.read(reader)

        client.archiveFailure = DeliveryApiError.ServiceFailed(500)
        val failed = runCatching { store.archive(reader, shoes.id) }.exceptionOrNull()
        assertTrue("$failed", failed is DeliveryApiError.ServiceFailed)
        assertEquals(listOf(shoes, lamp), store.orders(reader))
        assertNull(store.undoFlow.value)

        client.archiveFailure = null
        store.archive(reader, shoes.id)
        assertEquals("2026-10-30T09:00:00.000Z", store.orders(reader).first().archivedAt)
        assertEquals(shoes, store.undoFlow.value)

        // The toast's time over, the Undo goes; only this very order's.
        store.forgetUndo(shoes.copy())
        assertEquals(shoes, store.undoFlow.value)
        store.forgetUndo(store.undoFlow.value!!)
        assertNull(store.undoFlow.value)
        assertEquals(listOf("list", "archive", "archive"), client.requests)
    }

    @Test
    fun aRestoreWaitsForTheServerAndAFullAccountKeepsTheOrderArchived() = runTest {
        val archived = shoes.copy(archivedAt = "2026-10-30T09:00:00.000Z")
        val client = FakeClient().apply { orders = listOf(archived, lamp) }
        val store = ParcelOrdersStore(client)
        store.show(reader)
        store.read(reader)

        client.restoreFailure = DeliveryApiError.Service("Your delivery box has reached its parcel limit")
        val full = runCatching { store.restore(reader, shoes.id) }.exceptionOrNull()
        assertTrue("$full", full is DeliveryApiError.Service)
        assertEquals(listOf(archived, lamp), store.orders(reader))

        client.restoreFailure = null
        store.archive(reader, lamp.id)
        store.restore(reader, lamp.id)
        // Restoring the order the toast offers takes its Undo away.
        assertNull(store.undoFlow.value)
        store.restore(reader, shoes.id)
        assertEquals(listOf(shoes, lamp), store.orders(reader))
    }

    // The archive (the iPhone's `ParcelOrders.archived`)

    private val open = ParcelOrder(id = UUID(0, 1), label = "Desk lamp", createdAt = "2026-10-28T09:00:00.000Z")
    private val jacket = ParcelOrder(
        id = UUID(0, 2), label = "Rain jacket", note = "Size M, café colour", createdAt = "2026-10-28T09:00:00.000Z",
        archivedAt = "2026-12-09T08:00:00.000Z",
    )
    private val tent = ParcelOrder(id = UUID(0, 3), label = "Tent", createdAt = "2026-10-28T09:00:00.000Z", archivedAt = "2026-12-11T08:00:00.000Z")
    private val all = listOf(open, jacket, tent)

    /** The archived orders, off the list, the last archived first; with no search or filter, all of them. */
    @Test
    fun theArchiveHoldsTheArchivedOrdersTheLastArchivedFirst() {
        assertEquals(listOf(tent, jacket), all.archived())
        assertEquals(listOf(open), all.filterNot { it.isArchived }.settledLast())
        assertEquals(emptyList<ParcelOrder>(), listOf(open).archived())
    }

    /** A search keeps the archived orders whose name or note holds its words, case and accents aside, trimmed. */
    @Test
    fun aSearchKeepsTheArchivedOrdersWhoseNameOrNoteHoldsItsWords() {
        assertEquals(listOf(jacket), all.archived(query = "jacket"))
        assertEquals(listOf(jacket), all.archived(query = "  RAIN Jacket "))
        assertEquals("Its note too", listOf(jacket), all.archived(query = "size m"))
        assertEquals("Accents aside", listOf(jacket), all.archived(query = "Cafe"))
        assertEquals("An open order is never in the archive", emptyList<ParcelOrder>(), all.archived(query = "lamp"))
        assertEquals(emptyList<ParcelOrder>(), all.archived(query = "bicycle"))
        assertEquals(listOf(tent, jacket), all.archived(query = " \n"))
    }

    /**
     * The orders among the cards answer the search as the archived ones do, by their shop and its number for them too, and
     * the filters by how far each has gone; none has a carrier, an expected day or anything that needs attention.
     */
    @Test
    fun theOpenOrdersAnswerTheSearchAndTheFilters() {
        val shoes = open.copy(id = UUID(0, 5), label = "Running shoes", fromShop = FromShop(name = "Example Shop"), shopOrder = "402-0000000-0000001", stage = OrderStage.Shipped)
        val arrived = open.copy(id = UUID(0, 6), label = "Kettle", stage = OrderStage.Delivered)
        val cancelled = open.copy(id = UUID(0, 7), label = "Scarf", stage = OrderStage.Cancelled)
        val orders = listOf(arrived, open, cancelled, shoes, jacket)
        assertEquals("Delivered and cancelled last, none archived", listOf(open, shoes, arrived, cancelled), orders.listed())
        assertEquals(listOf(shoes), orders.listed(query = " SHOES "))
        assertEquals("Its shop", listOf(shoes), orders.listed(query = "example shop"))
        assertEquals("The shop's number, however it is spaced", listOf(shoes), orders.listed(query = "402 0000000 0000001"))
        assertEquals("No number to look for", emptyList<ParcelOrder>(), orders.listed(query = "-"))
        assertEquals("An archived order is only in the archive", emptyList<ParcelOrder>(), orders.listed(query = "jacket"))
        assertEquals(listOf(open, shoes), orders.listed(status = ParcelStatusFilter.Active))
        assertEquals(listOf(arrived), orders.listed(status = ParcelStatusFilter.Delivered))
        for (status in listOf(ParcelStatusFilter.Attention, ParcelStatusFilter.Today, ParcelStatusFilter.Archived)) {
            assertEquals("$status", emptyList<ParcelOrder>(), orders.listed(status = status))
        }
        assertEquals(emptyList<ParcelOrder>(), orders.listed(carrier = CarrierId("dhl")))
    }

    /** A status keeps them only under All and Archived, and a carrier never: an order has none. */
    @Test
    fun aStatusKeepsThemUnderAllAndArchivedAndACarrierNever() {
        assertEquals(listOf(tent, jacket), all.archived(status = ParcelStatusFilter.All))
        assertEquals(listOf(tent, jacket), all.archived(status = ParcelStatusFilter.Archived))
        assertEquals(listOf(jacket), all.archived(query = "jacket", status = ParcelStatusFilter.Archived))
        for (status in listOf(ParcelStatusFilter.Active, ParcelStatusFilter.Attention, ParcelStatusFilter.Today, ParcelStatusFilter.Delivered)) {
            assertEquals("$status", emptyList<ParcelOrder>(), all.archived(status = status))
        }
        assertEquals(emptyList<ParcelOrder>(), all.archived(carrier = CarrierId("dhl")))
        assertEquals(emptyList<ParcelOrder>(), all.archived(status = ParcelStatusFilter.Archived, carrier = CarrierId("dhl")))
    }

    @Test
    fun anAccountAndAGuestOwnOrdersAndTheDemoNone() {
        assertEquals(reader, AuthenticationState.SignedIn(AuthUser(reader.id)).ordersOwner)
        assertEquals(OrdersOwner.Device, AuthenticationState.Welcome.ordersOwner)
        assertNull(AuthenticationState.Demo.ordersOwner)
    }

    // A guest's orders, on this phone (the iPhone's `DeviceOrders`, the web's `deviceOrders.ts`)

    @Test
    fun aGuestsOrderIsNamedAsTheWebsFrontDoorNamesOne() {
        assertEquals("Running shoes", DeviceOrders.name("  Running   shoes "))
        assertEquals("x".repeat(80), DeviceOrders.name("x".repeat(80)))
        for (refused in listOf("", "   ", "Shoes\nfor Sam", "Shoes\u2028for Sam", "x".repeat(81), "https://shop.example/1", "shop://x", "www.shop.example", "WWW.Shop")) {
            assertNull(refused, DeviceOrders.name(refused))
        }
        assertEquals("Size 42", DeviceOrders.note("  Size 42 \n"))
        assertNull(DeviceOrders.note("  "))
        assertNull(DeviceOrders.note(null))
        assertEquals(1000, DeviceOrders.note("n".repeat(1200))!!.length)
    }

    @Test
    fun aGuestsOrdersAreKeptForTheirServerAndARowThatCantBeReadIsLeftOut() {
        val defaults = MemoryDefaults()
        val orders = DeviceOrders(defaults, ".peek.example")
        val archivedLamp = lamp.copy(archivedAt = "2026-10-30T09:00:00Z")
        orders.save(listOf(shoes.copy(id = UUID.fromString(shoesId.uppercase())), archivedLamp))
        assertEquals(listOf(shoes, archivedLamp), orders.load())
        assertEquals(listOf("sdt.deviceOrders.v1.peek.example"), defaults.values.keys.toList())
        assertTrue((defaults.values.values.single() as ByteArray).decodeToString().contains("\"id\":\"$shoesId\""))
        assertEquals(emptyList<ParcelOrder>(), DeviceOrders(defaults).load())

        defaults.set(
            ("[" + listOf(
                """{"id":"$shoesId","name":"  Running   shoes ","note":" Size 42 ","createdAt":"2026-10-28T09:00:00.000Z","later":1}""",
                """{"id":"not-a-uuid","name":"Lamp","createdAt":"2026-10-28T10:00:00.000Z"}""",
                """{"id":"${lamp.id}","name":"   ","createdAt":"2026-10-28T10:00:00.000Z"}""",
                """{"name":"No id"}""",
                "7",
            ).joinToString(",") + "]").encodeToByteArray(),
            "sdt.deviceOrders.v1",
        )
        assertEquals(listOf(shoes), DeviceOrders(defaults).load())
        defaults.set("{".encodeToByteArray(), "sdt.deviceOrders.v1")
        assertEquals(emptyList<ParcelOrder>(), DeviceOrders(defaults).load())

        orders.save(emptyList())
        assertTrue("sdt.deviceOrders.v1.peek.example" !in defaults.values)
    }

    private class Counted {
        val events = mutableListOf<String>()
        val count: (String, DeliveryAnalytics.Outcome?) -> Unit = { event, outcome -> events += "$event ${outcome?.name?.lowercase()}" }
    }

    @Test
    fun aGuestKeepsChangesRemovesAndNumbersOrdersOnThisPhone() = runTest {
        val defaults = MemoryDefaults()
        val client = FakeClient()
        val counted = Counted()
        val store = ParcelOrdersStore(
            client, DeviceOrders(defaults), analytics = counted.count, now = { java.time.Instant.parse("2026-10-29T10:00:00Z") },
        )
        val guest = OrdersOwner.Device
        assertTrue(store.keepsOrders(guest))

        store.keep(guest, "  Running   shoes ")
        store.keep(guest, "Desk lamp")
        val (kept, lampKept) = store.orders(guest)
        assertEquals("Running shoes", kept.label)
        assertEquals("2026-10-29T10:00:00Z", kept.createdAt)
        assertEquals(listOf(kept, lampKept), DeviceOrders(defaults).load())
        assertEquals(listOf(kept, lampKept), store.deviceFlow.value)

        // A link is no name: nothing is kept.
        val link = runCatching { store.keep(guest, "https://shop.example/order/1") }.exceptionOrNull()
        assertTrue("$link", link is DeliveryApiError.InvalidResponse)
        assertEquals(2, store.orders(guest).size)

        store.change(guest, kept.id, "Trail shoes", "  Size 42 ")
        assertEquals(kept.copy(label = "Trail shoes", note = "Size 42"), DeviceOrders(defaults).load().first())
        val gone = runCatching { store.change(guest, UUID(0, 99), "Lamp", null) }.exceptionOrNull()
        assertTrue("$gone", gone is DeliveryApiError.InvalidResponse)

        store.remove(guest, lampKept.id)
        assertEquals(listOf("Trail shoes"), store.orders(guest).map { it.label })

        // Its number came: it goes once, counted once.
        assertEquals(kept.copy(label = "Trail shoes", note = "Size 42"), store.onDevice(kept.id))
        store.numbered(guest, kept.id)
        store.numbered(guest, kept.id)
        assertEquals(emptyList<ParcelOrder>(), store.orders(guest))
        assertTrue(defaults.values.isEmpty())

        assertEquals(
            listOf("order-add success", "order-add success", "order-add error", "order-edit success", "order-edit error", "order-remove success", "order-number success"),
            counted.events,
        )
        // None of it reaches the service.
        assertEquals(emptyList<String>(), client.requests)
    }

    @Test
    fun aGuestArchivesAndRestoresOrdersOnThisPhoneCountedAsAnAccountsAre() = runTest {
        val defaults = MemoryDefaults()
        val client = FakeClient()
        val counted = Counted()
        val store = ParcelOrdersStore(
            client, DeviceOrders(defaults), analytics = counted.count, now = { Instant.parse("2026-10-30T09:00:00Z") },
        )
        val guest = OrdersOwner.Device
        store.show(guest)
        val kept = store.keep(guest, "Running shoes")

        store.archive(guest, kept.id)
        val archived = kept.copy(archivedAt = "2026-10-30T09:00:00Z")
        assertEquals(listOf(archived), store.orders(guest))
        assertEquals(listOf(archived), DeviceOrders(defaults).load())
        assertEquals(kept, store.undoFlow.value)
        // One archived already isn't archived again.
        store.archive(guest, kept.id)

        store.restore(guest, kept.id)
        assertEquals(listOf(kept), DeviceOrders(defaults).load())
        assertNull(store.undoFlow.value)

        // Deleting the order the toast offers takes its Undo too.
        store.archive(guest, kept.id)
        store.remove(guest, kept.id)
        assertNull(store.undoFlow.value)

        assertEquals(
            listOf("order-add success", "order-archive success", "order-restore success", "order-archive success", "order-remove success"),
            counted.events,
        )
        assertEquals(emptyList<String>(), client.requests)
    }

    /** Import from shops' order on a guest's phone is kept as the service keeps an account's: shop, day, stage and its time. */
    @Test
    fun aGuestsOrderFromAShopKeepsItsShopDayAndStageAsAnAccountsDoes() = runTest {
        val defaults = MemoryDefaults()
        val client = FakeClient()
        val now = Instant.parse("2026-12-13T12:00:00Z")
        val store = ParcelOrdersStore(client, DeviceOrders(defaults), now = { now })
        val shop = ShopOrder("amazon.fr", LocalDate.of(2026, 12, 8), OrderStage.Preparing)

        val kept = store.keep(OrdersOwner.Device, "Running shoes", shop)
        assertEquals(FromShop(ShopId.Amazon, "Amazon"), kept.fromShop)
        assertEquals("2026-12-08", kept.orderedOn)
        assertEquals(OrderStage.Preparing, kept.stage)
        assertEquals("2026-12-13T12:00:00Z", kept.stageAt)
        assertEquals(listOf(kept), DeviceOrders(defaults).load())
        assertEquals(ShopOrder("Amazon", LocalDate.of(2026, 12, 8), OrderStage.Preparing), kept.shop)
        assertNull(kept.shopOrder)

        // With the shop's number for it, kept on the phone and brought along with it.
        val numbered = store.keep(OrdersOwner.Device, "Desk lamp", shop.copy(number = "402-1234567-1234567"))
        assertEquals("402-1234567-1234567", numbered.shopOrder)
        assertEquals(numbered, DeviceOrders(defaults).load().last())
        assertEquals(ShopOrder("Amazon", LocalDate.of(2026, 12, 8), OrderStage.Preparing, "402-1234567-1234567"), numbered.shop)

        // One without a shop has none of it.
        val plain = store.keep(OrdersOwner.Device, "Desk lamp")
        assertEquals(listOf(null, null, null, null), listOf(plain.fromShop, plain.orderedOn, plain.stage, plain.stageAt))
        assertNull(plain.shop)

        // An account's goes to the service as given, for the service to keep it so.
        store.keep(reader, "Running shoes", shop)
        assertEquals(listOf("keep $shop"), client.requests)
    }

    @Test
    fun aGuestsOrderStoredBeforeShopsLoadsAndAStageThisVersionCantReadIsLeftOut() {
        val defaults = MemoryDefaults()
        defaults.set(
            ("[" + listOf(
                """{"id":"$shoesId","name":"Running shoes","note":"Size 42","createdAt":"2026-10-28T09:00:00.000Z"}""",
                """{"id":"${lamp.id}","name":"Desk lamp","createdAt":"2026-10-28T10:00:00.000Z","shop":"Temu","orderedOn":"someday",""" +
                    """"stage":"teleported","stageAt":"2026-10-28T10:00:00.000Z"}""",
                """{"id":"${UUID(0, 5)}","name":"Phone case","createdAt":"2026-10-28T11:00:00.000Z","shop":"Corner Bike Shop","orderedOn":"2026-10-27",""" +
                    """"stage":"shipped","stageAt":"2026-10-28T11:00:00.000Z"}""",
            ).joinToString(",") + "]").encodeToByteArray(),
            "sdt.deviceOrders.v1",
        )
        assertEquals(
            listOf(
                shoes,
                lamp.copy(fromShop = FromShop(ShopId.Temu, "Temu")),
                ParcelOrder(
                    UUID(0, 5), "Phone case", null, "2026-10-28T11:00:00.000Z", FromShop(null, "Corner Bike Shop"), orderedOn = "2026-10-27",
                    stage = OrderStage.Shipped, stageAt = "2026-10-28T11:00:00.000Z",
                ),
            ),
            DeviceOrders(defaults).load(),
        )
    }

    @Test
    fun aGuestsOrdersShareTheDevicesRoomWithItsParcels() = runTest {
        var parcels = 98
        val counted = Counted()
        val store = ParcelOrdersStore(FakeClient(), DeviceOrders(MemoryDefaults()), deviceParcels = { parcels }, analytics = counted.count)
        store.keep(OrdersOwner.Device, "Running shoes")
        assertTrue(store.keepsOrders(OrdersOwner.Device))
        store.keep(OrdersOwner.Device, "Desk lamp")
        assertEquals(false, store.keepsOrders(OrdersOwner.Device))

        val full = runCatching { store.keep(OrdersOwner.Device, "Phone case") }.exceptionOrNull()
        assertTrue("$full", full is DeliveryApiError.InvalidResponse)
        assertEquals(2, store.deviceFlow.value.size)
        assertEquals("order-add error", counted.events.last())

        parcels = 97
        assertTrue(store.keepsOrders(OrdersOwner.Device))
        // An account's room is the server's to say.
        assertTrue(store.keepsOrders(reader, parcels = 500, orders = 500))
    }

    @Test
    fun forgetAllTakesAGuestsOrders() = runTest {
        val defaults = MemoryDefaults()
        val store = ParcelOrdersStore(FakeClient(), DeviceOrders(defaults))
        store.show(OrdersOwner.Device)
        store.keep(OrdersOwner.Device, "Running shoes")
        store.forgetDevice()
        assertEquals(emptyList<ParcelOrder>(), store.orders(OrdersOwner.Device))
        assertEquals(emptyList<ParcelOrder>(), DeviceOrders(defaults).load())
        assertTrue(defaults.values.isEmpty())
    }

    @Test
    fun signingInBringsTheOrdersKeptOnThisPhoneIntoTheAccount() = runTest {
        val defaults = MemoryDefaults()
        // The phone case came from a shop; the day it was ordered is too old for the service now, and goes without it.
        val case = shoes.copy(id = UUID(0, 5), label = "Phone case", note = null, fromShop = FromShop(ShopId.Temu, "Temu"), orderedOn = "2023-01-02", stage = OrderStage.Shipped)
        DeviceOrders(defaults).save(listOf(shoes, lamp, case.copy(archivedAt = "2026-10-30T09:00:00Z")))
        val client = FakeClient()
        val counted = Counted()
        val store = ParcelOrdersStore(client, DeviceOrders(defaults), analytics = counted.count)
        store.show(reader)

        // The account has no room for the lamp: it stays here; the others join, oldest first, and the list reads them.
        client.moving = { it != "Desk lamp" }
        store.bringAlong(reader)
        assertEquals(listOf("move Running shoes (Size 42)", "move Desk lamp", "move Phone case ${ShopOrder("Temu", null, OrderStage.Shipped)} archived", "list"), client.requests)
        assertEquals(listOf(lamp), DeviceOrders(defaults).load())
        assertEquals(listOf("Running shoes", "Phone case"), store.orders(reader).map { it.label })
        // The service counts them as moved, not kept.
        assertEquals(emptyList<String>(), counted.events)

        // A failure stops until the next start, and nothing moved reads nothing again.
        client.requests.clear()
        client.moving = { throw DeliveryApiError.ServiceFailed(503) }
        store.bringAlong(reader)
        assertEquals(listOf("move Desk lamp"), client.requests)
        assertEquals(listOf(lamp), DeviceOrders(defaults).load())

        // Signed out meanwhile: none goes to an account no longer here.
        client.requests.clear()
        client.moving = { true }
        store.bringAlong(reader) { false }
        assertEquals(emptyList<String>(), client.requests)

        store.bringAlong(reader)
        assertEquals(emptyList<ParcelOrder>(), DeviceOrders(defaults).load())
        assertTrue(defaults.values.isEmpty())
    }

    @Test
    fun aGuestsOrderFromAShopStillMatchesItsShopsOrderOnceItJoinsTheAccount() = runTest {
        val defaults = MemoryDefaults()
        val guest = ShopGuest(defaults)
        val connections = ShopConnections(defaults)
        val imports = ShopImports(defaults)
        val before = guest.id
        // Two orders a guest's read of amazon.fr kept without a number, and one the guest kept by hand.
        val socks = shoes.copy(id = UUID(0, 31), label = "Socks", note = null, fromShop = FromShop(ShopId.Amazon, "Amazon"))
        val mug = shoes.copy(id = UUID(0, 32), label = "Mug", note = null, fromShop = FromShop(ShopId.Amazon, "Amazon"))
        DeviceOrders(defaults).save(listOf(socks, lamp, mug))
        imports.order(before, "amazon.fr", "order-1/", socks.id)
        imports.order(before, "amazon.fr", "order-2/", mug.id)
        imports.parcel(before, "amazon.fr", "order-3/S3", UUID(0, 33))
        val client = FakeClient()
        val store = ParcelOrdersStore(client, DeviceOrders(defaults), moved = imports::movedOrder)

        // Signing in: the orders join the account under new ids, the mug's only on a later start, after the guest's
        // lines joined the account's.
        client.moving = { it != "Mug" }
        store.show(reader)
        store.bringAlong(reader)
        guest.handOver(reader.id, connections, imports)
        client.moving = { true }
        store.bringAlong(reader)

        val orders = store.orders(reader).associateBy { it.label }
        val lines = imports.of(reader.id, "amazon.fr")
        // Each line names its order as the account keeps it, which a later read gives its number to.
        assertEquals(orders.getValue("Socks").id, lines.getValue("order-1/").orderId)
        assertEquals(orders.getValue("Mug").id, lines.getValue("order-2/").orderId)
        assertEquals(UUID(0, 33), lines.getValue("order-3/S3").parcelId)
        assertNotEquals(socks.id, orders.getValue("Socks").id)
        assertTrue(DeviceOrders(defaults).load().isEmpty())
    }

    @Test
    fun anOrderBroughtAlongSendsItsShopDayAndStageAsKeepingOneDoes() = runTest {
        val shop = ShopOrder("Amazon", LocalDate.of(2026, 10, 26), OrderStage.Preparing)
        val moving = serving(jsonResponse(201, shoesJson))
        assertEquals(MovedOrder(UUID.fromString(shoesId)), client(moving).moveOrder("Running shoes", "Size 42", shop))
        assertEquals(
            Json.parseToJsonElement("""{"label":"Running shoes","note":"Size 42","shop":"Amazon","ordered_on":"2026-10-26","stage":"preparing","from_device":true}"""),
            Json.parseToJsonElement(moving.requests.single().text().orEmpty()),
        )
        // One body for both: keeping sends the same without from_device.
        val keeping = serving(jsonResponse(201, shoesJson))
        client(keeping).keepOrder("Running shoes", shop)
        assertEquals(orderRequest("Running shoes", shop = shop), Json.decodeFromString(CreateParcelOrderRequest.serializer(), keeping.requests.single().text()!!))
    }

    @Test
    fun anOrderBroughtAlongSaysItCameFromThePhoneAndARefusalIsNoFailure() = runTest {
        val transport = serving(jsonResponse(201, shoesJson))
        // Kept, under the id the account gave it.
        assertEquals(MovedOrder(UUID.fromString(shoesId)), client(transport).moveOrder("Running shoes", "Size 42"))
        val request = transport.requests.single()
        assertEquals("POST https://peek.example/api/orders", "${request.method} ${request.url}")
        assertEquals("""{"from_device":true,"label":"Running shoes","note":"Size 42"}""", request.text())

        // One archived on the phone stays archived in the account.
        val archiving = serving(jsonResponse(201, shoesJson))
        assertNotNull(client(archiving).moveOrder("Running shoes", null, archived = true))
        assertEquals(
            Json.parseToJsonElement("""{"label":"Running shoes","from_device":true,"archived":true}"""),
            Json.parseToJsonElement(archiving.requests.single().text().orEmpty()),
        )

        assertNull(client(serving(jsonResponse(409, """{"error":"Your delivery box has reached its parcel limit"}"""))).moveOrder("Lamp", null))
        // An answer that can't be read was still kept: it leaves the phone, without its id.
        assertEquals(MovedOrder(null), client(serving(jsonResponse(201, "{}"))).moveOrder("Lamp", null))
        val failed = runCatching { client(serving(jsonResponse(500))).moveOrder("Lamp", null) }.exceptionOrNull()
        assertTrue("$failed", failed is DeliveryApiError.ServiceFailed)

        // Counted as it was kept on the phone, never again as it joins.
        val catalog = AnalyticsCatalog.bundled!!
        assertNull(catalog.event("/api/orders", "POST", """{"label":"Lamp","from_device":true}""".toByteArray()))
        assertEquals("order-add", catalog.event("/api/orders", "POST", """{"label":"Lamp","from_device":false}""".toByteArray()))
        assertEquals("order-add", catalog.event("/api/orders", "POST", """{"label":"Lamp"}""".toByteArray()))
    }
}
