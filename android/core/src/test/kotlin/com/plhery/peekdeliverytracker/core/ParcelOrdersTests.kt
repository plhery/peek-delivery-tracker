package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.CreatePackageRequest
import com.plhery.peekdeliverytracker.core.api.ParcelOrder
import java.util.Locale
import java.util.UUID
import kotlinx.coroutines.test.runTest
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Orders without a tracking number yet (the web's `parcelOrdersApi.ts` and `useParcelOrders`): the client's requests to
 * `/api/orders`, the number given through Add, and the store the list reads.
 */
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
        assertEquals("GET https://peek.example/api/orders", "${request.method} ${request.url}")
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
        assertNull(catalog.event("/api/orders", "GET", null))
    }

    // The store

    private class FakeClient : ParcelOrdersClient {
        var orders = listOf<ParcelOrder>()
        var failure: Exception? = null
        var removeFailure: Exception? = null
        val requests = mutableListOf<String>()

        override suspend fun list(): List<ParcelOrder> {
            requests += "list"
            failure?.let { throw it }
            return orders
        }

        override suspend fun keep(label: String): ParcelOrder {
            requests += "keep"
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
    }

    private val reader = UUID(0, 11)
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
        assertEquals(emptyList<ParcelOrder>(), store.orders(UUID(0, 12)))
        assertEquals(emptyList<ParcelOrder>(), store.orders(null))

        // A guest or the demo shows none, and asks for none.
        store.show(null)
        store.read(null)
        assertEquals(emptyList<ParcelOrder>(), store.orders(reader))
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

    @Test
    fun aKeptOrderJoinsTheListAtOnce() = runTest {
        val client = FakeClient().apply { orders = listOf(shoes) }
        val store = ParcelOrdersStore(client)
        store.show(reader)
        store.read(reader)
        store.keep(reader, "Desk lamp")
        assertEquals(listOf("Running shoes", "Desk lamp"), store.orders(reader).map { it.label })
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
        store.remove(reader, shoes.id)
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
    fun onlyAnAccountOwnsOrders() {
        assertEquals(reader, AuthenticationState.SignedIn(AuthUser(reader)).ordersOwner)
        assertNull(AuthenticationState.Demo.ordersOwner)
        assertNull(AuthenticationState.Welcome.ordersOwner)
    }
}
