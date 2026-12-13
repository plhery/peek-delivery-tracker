package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.ApiJson
import com.plhery.peekdeliverytracker.core.api.ShopImportResponse
import com.plhery.peekdeliverytracker.core.api.ShopImportRules
import com.plhery.peekdeliverytracker.core.api.ShopImportSite
import com.plhery.peekdeliverytracker.core.api.ShopReadResultRequestOutcome
import com.plhery.peekdeliverytracker.core.api.ShopReadingRequest
import com.plhery.peekdeliverytracker.core.api.TrackingStage
import java.io.File
import java.io.IOException
import java.util.Locale
import java.util.UUID
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.async
import kotlinx.coroutines.test.runCurrent
import kotlinx.coroutines.test.runTest
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Settings › Import from shops: the client's request for the rules, with the tag of the last answer, the answer read
 * leniently, how each site is offered, and the store behind the row.
 */
class ShopImportTests {
    private val configuration = AppConfiguration(
        mode = AppConfiguration.Mode.Api, apiBaseUrl = "https://peek.example", supabaseUrl = "https://peek.example", supabasePublishableKey = "public",
        googleAuthEnabled = false, appleAuthEnabled = false, emailOtpEnabled = true, appGroupIdentifier = "harness.test",
    )

    private fun client(transport: HttpTransport, session: TestSession = TestSession()) = DeliveryApiClient(
        configuration, session, transport,
        NativeVerification(
            NativeAttestProvider(supported = { false }, generateKey = { "" }, attest = { _, _ -> ByteArray(0) }, assert = { _, _ -> ByteArray(0) }),
            TurnstilePresenter { throw NativeVerificationFailed() }, emptyMap(), {}, language = { AppLanguage.En },
        ),
        deviceName = "Synthetic phone", region = { Locale.GERMANY },
    )

    private fun serving(response: HttpResponse) = RecordingTransport { response }

    /** The rules the repository serves (shared/shop-import/amazon.json), as the server answers them. */
    private val served: String by lazy {
        val amazon = File("../../shared/shop-import/amazon.json").readText()
        """{"schema":1,"shops":[$amazon]}"""
    }

    private fun site(name: String, enabled: Boolean = true, reason: String? = null) = ShopImportSite(name, listOf("www.$name"), enabled, reason)

    private fun rules(vararg sites: ShopImportSite, enabled: Boolean = true) = ShopImportRules(
        shop = "amazon", name = "Amazon", schema = 1, version = "2026-12-12.1", enabled = enabled,
        reason = if (enabled) null else "paused", codes = emptyMap(), sites = sites.toList(),
    )

    // The client

    @Test
    fun theRulesAreAskedInTheFormatThisVersionReadsAndComeWithTheirTag() = runTest {
        val transport = serving(jsonResponse(200, served, mapOf("ETag" to "\"tag-1\"")))
        val answer = client(transport).readShopImport(null) as ShopImportAnswer.Rules

        assertEquals("\"tag-1\"", answer.tag)
        val amazon = answer.value.shops.single()
        assertEquals("Amazon", amazon.name)
        assertEquals(listOf("amazon.fr", "amazon.de", "amazon.it"), amazon.openSites.map { it.site }.take(3))
        assertEquals(amazon.sites, amazon.openSites)
        assertEquals("/your-orders/orders", amazon.paths?.orders)
        val request = transport.requests.single()
        assertEquals("GET https://peek.example/api/account/shop-import?schema=1", "${request.method} ${request.url}")
        assertEquals("Bearer synthetic-access", request.header("Authorization"))
        assertNull(request.header("If-None-Match"))
    }

    @Test
    fun theLastTagGoesBackAndA304KeepsTheRules() = runTest {
        val transport = serving(jsonResponse(304))
        assertEquals(ShopImportAnswer.Unchanged, client(transport).readShopImport("\"tag-1\""))
        assertEquals("\"tag-1\"", transport.requests.single().header("If-None-Match"))
        // A 304 to a request that sent no tag is no answer.
        val untagged = runCatching { client(serving(jsonResponse(304))).readShopImport(null) }.exceptionOrNull()
        assertTrue(untagged is DeliveryApiError.ServiceFailed)
    }

    @Test
    fun anAccountItIsntOpenToReadsAsClosed() = runTest {
        assertEquals(ShopImportAnswer.Closed, client(serving(jsonResponse(404, """{"error":"Not found"}"""))).readShopImport(null))
        val failed = runCatching { client(serving(jsonResponse(500))).readShopImport(null) }.exceptionOrNull()
        assertTrue(failed is DeliveryApiError.ServiceFailed)
    }

    @Test
    fun whatThisVersionCantReadDropsOut() {
        val body = """
            {"schema":1,"future":true,"shops":[
              {"shop":"amazon","name":"Amazon","schema":1,"version":"2026-12-12.1","enabled":true,"selectors":{"a":1},
               "codes":{"IN_TRANSIT":"in_transit","TELEPORTED":"teleported"},
               "sites":[{"site":"amazon.fr","hosts":["www.amazon.fr"],"enabled":true},{"site":"broken"}]},
              {"shop":"later","name":"Later","schema":2,"version":"2027-01-01.1","enabled":true,"codes":{},"sites":[]},
              {"shop":"odd","name":"Odd"}
            ]}
        """.trimIndent()
        val response = ApiJson.decodeFromString(ShopImportResponseReader, body)

        val amazon = response.shops.single()
        assertEquals(mapOf("IN_TRANSIT" to TrackingStage.InTransit), amazon.codes)
        assertEquals(listOf("amazon.fr"), amazon.sites.map { it.site })
    }

    // How a site is offered

    @Test
    fun aSiteIsOpenPausedOrNotOffered() {
        val amazon = rules(site("amazon.fr"), site("amazon.de", false, "unchecked"), site("amazon.es", false, "paused"), site("amazon.it", false, "moved"))
        assertEquals(
            listOf(ShopSiteState.Open, ShopSiteState.Hidden, ShopSiteState.Paused, ShopSiteState.Hidden),
            amazon.sites.map(amazon::state),
        )
        assertEquals(listOf("amazon.fr", "amazon.es"), amazon.offeredSites.map { it.site })
        assertEquals(listOf("amazon.fr"), amazon.openSites.map { it.site })
        assertFalse(amazon.paused)

        // A shop that is off pauses each site it would offer; one it doesn't check stays out.
        val off = rules(site("amazon.fr"), site("amazon.de", false, "unchecked"), enabled = false)
        assertEquals(listOf(ShopSiteState.Paused, ShopSiteState.Hidden), off.sites.map(off::state))
        assertTrue(off.paused)
        assertNull(off.likelySite(Locale.FRANCE))
        // A shop with no site offered isn't paused: it doesn't show.
        assertFalse(rules(site("amazon.de", false, "unchecked")).paused)
    }

    @Test
    fun theLikelySiteIsTheReadersCountrysElseTheFirstOpen() {
        val amazon = rules(site("amazon.fr"), site("amazon.de"), site("amazon.co.uk"), site("amazon.com"), site("amazon.com.be"))
        assertEquals("amazon.de", amazon.likelySite(Locale.GERMANY)?.site)
        assertEquals("amazon.co.uk", amazon.likelySite(Locale.UK)?.site)
        assertEquals("amazon.com", amazon.likelySite(Locale.US)?.site)
        assertEquals("amazon.com.be", amazon.likelySite(Locale("nl", "BE"))?.site)
        assertEquals("amazon.fr", amazon.likelySite(Locale.JAPAN)?.site)
        assertEquals("amazon.fr", amazon.likelySite(Locale("fr"))?.site)
    }

    /**
     * A long list of sites reads in order: the reader's country's first, then the others by their country's name in the
     * app's language, whatever sites the rules serve.
     */
    @Test
    fun theSitesToPickFromPutTheReadersFirstThenTheOthersByCountry() {
        val sites = listOf(
            "amazon.fr", "amazon.de", "amazon.it", "amazon.co.uk", "amazon.com", "amazon.com.be", "amazon.co.jp",
            "amazon.es", "amazon.nl", "amazon.se", "amazon.pl", "amazon.com.br",
        ).map { site(it) }
        assertEquals(
            listOf(
                "amazon.it", // Italie, the reader's
                "amazon.de", // Allemagne
                "amazon.com.be", // Belgique
                "amazon.com.br", // Brésil
                "amazon.es", // Espagne
                "amazon.com", // États-Unis
                "amazon.fr", // France
                "amazon.co.jp", // Japon
                "amazon.nl", // Pays-Bas
                "amazon.pl", // Pologne
                "amazon.co.uk", // Royaume-Uni
                "amazon.se", // Suède
            ),
            shopSitePickOrder(sites, AppLanguage.Fr, Locale.ITALY).map { it.site },
        )
        assertEquals("Germany", shopSiteCountryName("amazon.de", AppLanguage.En))
        assertEquals("United Kingdom", shopSiteCountryName("amazon.co.uk", AppLanguage.En))
        assertEquals("Vereinigte Staaten", shopSiteCountryName("amazon.com", AppLanguage.De))
        // Nowhere the reader's: by name alone.
        assertEquals(listOf("amazon.fr", "amazon.de", "amazon.it"), shopSitePickOrder(sites.take(3), AppLanguage.En, Locale.JAPAN).map { it.site })
    }

    // The store

    private class FakeClient : ShopImportClient {
        val answers = ArrayDeque<suspend () -> ShopImportAnswer>()
        val tags = mutableListOf<String?>()

        override suspend fun read(tag: String?): ShopImportAnswer {
            tags += tag
            return answers.removeFirst()()
        }

        override suspend fun reading(parcel: UUID, value: ShopReadingRequest) = Unit

        override suspend fun result(site: String, outcome: ShopReadResultRequestOutcome) = Unit
    }

    private val reader = UUID(0, 1)
    private val other = UUID(0, 2)
    private val offered = ShopImportResponse(1, listOf(rules(site("amazon.fr"))))

    @Test
    fun theStoreKeepsTheRulesForTheirAccountAndSendsTheirTagBack() = runTest {
        val client = FakeClient()
        val store = ShopImportStore(client)
        assertNull(store.offer(reader))

        client.answers += { ShopImportAnswer.Rules(offered, "\"tag-1\"") }
        store.read(reader)
        assertEquals(offered, store.offer(reader))
        assertNull(store.offer(other))
        assertNull(store.offer(null))

        // Unchanged keeps them; a failure leaves them.
        client.answers += { ShopImportAnswer.Unchanged }
        client.answers += { throw IOException("offline") }
        store.read(reader)
        store.read(reader)
        assertEquals(offered, store.offer(reader))
        assertEquals(listOf(null, "\"tag-1\"", "\"tag-1\""), client.tags)

        // Another account asks without a tag, and what it reads replaces them.
        client.answers += { ShopImportAnswer.Closed }
        store.read(other)
        assertNull(client.tags.last())
        assertNull(store.offer(reader))
        assertNull(store.offerFlow.value)
    }

    @Test
    fun anAccountItIsntOpenToIsntAskedAgainUntilTheAppStartsAgain() = runTest {
        val client = FakeClient()
        val store = ShopImportStore(client)
        client.answers += { ShopImportAnswer.Closed }
        store.read(reader)
        store.read(reader)
        assertEquals(1, client.tags.size)
        assertNull(store.offer(reader))

        client.answers += { ShopImportAnswer.Rules(offered, null) }
        store.read(other)
        assertEquals(offered, store.offer(other))
        assertEquals(1, ShopImportStore(FakeClient().apply { answers += { ShopImportAnswer.Rules(offered, null) } }).run {
            read(reader)
            offer(reader)?.shops?.size
        })
    }

    @Test
    fun aReadOvertakenByANewerOneIsSetAside() = runTest {
        val client = FakeClient()
        val store = ShopImportStore(client)
        val slow = CompletableDeferred<Unit>()
        client.answers += {
            slow.await()
            ShopImportAnswer.Rules(offered, "\"old\"")
        }
        client.answers += { ShopImportAnswer.Closed }
        val first = async { store.read(reader) }
        runCurrent()
        store.read(other)
        slow.complete(Unit)
        first.await()
        assertNull(store.offerFlow.value)
    }

    // The wishes

    @Test
    fun aWishIsKeptOnceOnThisDevice() {
        val defaults = MemoryDefaults()
        val wishes = ShopImportWishes(defaults)
        assertEquals(emptySet<String>(), wishes.wished())
        assertTrue(wishes.wish("vinted"))
        assertFalse(wishes.wish("vinted"))
        assertTrue(wishes.wish("ebay"))
        assertEquals(setOf("vinted", "ebay"), ShopImportWishes(defaults).wished())
        assertEquals(listOf("vinted", "aliexpress", "temu", "ebay", "shein"), ShopImportWishes.upcoming.map { it.first })
    }
}
