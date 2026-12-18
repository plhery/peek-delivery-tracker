package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.ApiJson
import com.plhery.peekdeliverytracker.core.api.ShopImportResponse
import com.plhery.peekdeliverytracker.core.api.ShopImportRules
import com.plhery.peekdeliverytracker.core.api.ShopImportSite
import com.plhery.peekdeliverytracker.core.api.ShopPageCensus
import com.plhery.peekdeliverytracker.core.api.ShopPageCensusPage
import com.plhery.peekdeliverytracker.core.api.ShopPageCensusSelectorsItem
import com.plhery.peekdeliverytracker.core.api.ShopPageSampleRequest
import com.plhery.peekdeliverytracker.core.api.ShopPageSampleRequestWhy
import com.plhery.peekdeliverytracker.core.api.ShopReadResultRequest
import com.plhery.peekdeliverytracker.core.api.ShopReadResultRequestOutcome
import com.plhery.peekdeliverytracker.core.api.ShopReadingRequest
import com.plhery.peekdeliverytracker.core.api.TrackingStage
import java.io.File
import java.io.IOException
import java.security.KeyPair
import java.security.KeyPairGenerator
import java.security.PrivateKey
import java.security.Signature
import java.security.spec.ECGenParameterSpec
import java.util.Base64
import java.util.Locale
import java.util.UUID
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.async
import kotlinx.coroutines.test.runCurrent
import kotlinx.coroutines.test.runTest
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.put
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Settings › Import from shops: the client's request for the rules, with the tag of the last answer, the answer read
 * leniently from the signed rules alone, how each site is offered, and the store behind the row.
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

    /**
     * The rules the repository serves (shared/shop-import/amazon.json), as the server answers them: with `signed`, the
     * file's compact JSON and its committed signature (signatures.json), which the app's own keys verify.
     */
    private val served: String by lazy {
        val amazon = File("../../shared/shop-import/amazon.json").readText()
        val signature = Json.parseToJsonElement(File("../../shared/shop-import/signatures.json").readText()).jsonObject.getValue("amazon")
        val signed = buildJsonObject {
            put("rules", Json.parseToJsonElement(amazon).toString())
            put("signature", signature)
        }
        """{"schema":1,"shops":[{"signed":$signed,${amazon.trim().drop(1)}]}"""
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
    fun aReadsReportGoesWithTheCensusOfAPageItDidntUnderstand() = runTest {
        val transport = serving(jsonResponse(200, """{"parcels":0}"""))
        val census = ShopPageCensus(
            page = ShopPageCensusPage.Orders, path = "/your-orders/orders", width = 412, elements = 812, fingerprint = "0a1b2c3d",
            selectors = listOf(ShopPageCensusSelectorsItem("orders.card", ".order-card", 0)), links = emptyList(),
        )
        client(transport).sendShopRead(ShopReadResultRequest("amazon.fr", ShopReadResultRequestOutcome.NotUnderstood, "2026-12-13.7", census))
        val request = transport.requests.single()
        assertEquals("POST https://peek.example/api/account/shop-import/reads", "${request.method} ${request.url}")
        assertEquals(
            """{"census":{"elements":812,"fingerprint":"0a1b2c3d","links":[],"page":"orders","path":"\/your-orders\/orders",""" +
                """"selectors":[{"count":0,"rule":"orders.card","selector":".order-card"}],"width":412},"outcome":"not_understood",""" +
                """"rulesVersion":"2026-12-13.7","site":"amazon.fr"}""",
            request.body!!.decodeToString(),
        )
    }

    @Test
    fun aPageSentIsKeptOrNot() = runTest {
        val census = ShopPageCensus(page = ShopPageCensusPage.Orders, elements = 3, fingerprint = "0a1b2c3d", selectors = emptyList(), links = emptyList())
        val sample = ShopPageSampleRequest("amazon.fr", ShopPageSampleRequestWhy.Missing, "2026-12-13.7", census, "<html></html>", false, "/9j/AA==")
        val transport = serving(jsonResponse(200, """{"kept":true}"""))
        assertTrue(client(transport).sendShopPage(sample))
        val request = transport.requests.single()
        assertEquals("POST https://peek.example/api/account/shop-import/samples", "${request.method} ${request.url}")
        assertEquals(
            """{"census":{"elements":3,"fingerprint":"0a1b2c3d","links":[],"page":"orders","selectors":[]},"layout":"<html><\/html>",""" +
                """"layoutCut":false,"rulesVersion":"2026-12-13.7","screenshot":"\/9j\/AA==","site":"amazon.fr","why":"missing"}""",
            request.body!!.decodeToString(),
        )
        // The day's pages are in.
        assertFalse(client(serving(jsonResponse(200, """{"kept":false}"""))).sendShopPage(sample))
        // A shop that takes no pages, too many pages, too big a page.
        for (status in listOf(409, 413, 429)) {
            val refused = runCatching { client(serving(jsonResponse(status, """{"error":"No"}"""))).sendShopPage(sample) }.exceptionOrNull()
            assertTrue("$status", refused is DeliveryApiError)
        }
    }

    @Test
    fun whatThisVersionCantReadDropsOut() {
        val amazon = """
            {"shop":"amazon","name":"Amazon","schema":1,"version":"2026-12-12.1","enabled":true,"selectors":{"a":1},
             "codes":{"IN_TRANSIT":"in_transit","TELEPORTED":"teleported"},
             "sites":[{"site":"amazon.fr","hosts":["www.amazon.fr"],"enabled":true},{"site":"broken"}]}
        """.trimIndent()
        val later = """{"shop":"later","name":"Later","schema":2,"version":"2027-01-01.1","enabled":true,"codes":{},"sites":[]}"""
        val shops = listOf(amazon, later, """{"shop":"odd","name":"Odd"}""").joinToString(",") { ShopTestSigning.shop(it) }
        val response = ApiJson.decodeFromString(ShopTestSigning.reader, """{"schema":1,"future":true,"shops":[$shops]}""")

        val shop = response.shops.single()
        assertEquals(mapOf("IN_TRANSIT" to TrackingStage.InTransit), shop.codes)
        assertEquals(listOf("amazon.fr"), shop.sites.map { it.site })
    }

    // The signed rules

    /** Amazon's rules (shared/shop-import/amazon.json's, shorter). */
    private val amazon = """
        {
          "shop": "amazon", "name": "Amazon", "schema": 1, "version": "2026-12-12.1", "enabled": true,
          "paths": {
            "signIn": ["/ap/signin"], "checks": ["/ap/cvf"], "orders": "/gp/css/order-history",
            "track": "/progress-tracker/package", "share": "/progress-tracker/package/share"
          },
          "codes": { "IN_TRANSIT": "in_transit", "DELIVERED": "delivered" },
          "sites": [
            { "site": "amazon.fr", "hosts": ["www.amazon.fr", "amazon.fr"], "enabled": true },
            { "site": "amazon.de", "hosts": ["www.amazon.de", "amazon.de"], "enabled": false, "reason": "unchecked" },
            { "site": "amazon.co.uk", "hosts": ["www.amazon.co.uk", "amazon.co.uk"], "enabled": false, "reason": "unchecked" },
            { "site": "amazon.com", "hosts": ["www.amazon.com", "amazon.com"], "enabled": false, "reason": "unchecked" }
          ]
        }
    """.trimIndent()

    private fun read(vararg shops: String, trust: ShopTrust = ShopTestSigning.trust): Pair<ShopImportResponse, Map<String, String>> {
        val body = """{"schema":1,"shops":[${shops.joinToString(",")}]}"""
        val reader = ShopImportReader { trust }
        return ApiJson.decodeFromString(reader, body) to reader.served(body.encodeToByteArray())
    }

    @Test
    fun aSignedShopIsReadFromItsSignedRules() {
        val (response, served) = read(ShopTestSigning.shop(amazon))
        val shop = response.shops.single()
        assertEquals("Amazon", shop.name)
        assertEquals(listOf("amazon.fr"), shop.openSites.map { it.site })
        assertEquals("/gp/css/order-history", shop.paths?.orders)
        assertNull(shop.signed)
        assertEquals(mapOf("amazon" to amazon), served)

        // The fields served beside them can't change what they say.
        val edited = amazon.replace("/gp/css/order-history", "/elsewhere")
        assertEquals("/gp/css/order-history", read(ShopTestSigning.shop(amazon, unsigned = edited)).first.shops.single().paths?.orders)
    }

    /** Pages are offered to send only where the signed rules take them: the served copy can't ask for them. */
    @Test
    fun pagesAreSentOnlyWhereTheSignedRulesTakeThem() {
        assertFalse(read(ShopTestSigning.shop(amazon)).first.shops.single().takesSamples)
        val taking = amazon.replace("\"enabled\": true,", "\"enabled\": true, \"samples\": true,")
        assertTrue(read(ShopTestSigning.shop(taking)).first.shops.single().takesSamples)
        assertFalse(read(ShopTestSigning.shop(amazon, unsigned = taking)).first.shops.single().takesSamples)
        assertFalse(read(ShopTestSigning.shop(amazon.replace("\"enabled\": true,", "\"enabled\": true, \"samples\": false,"))).first.shops.single().takesSamples)
        // The repository's Amazon rules take them.
        assertTrue(ApiJson.decodeFromString(ShopImportRules.serializer(), File("../../shared/shop-import/amazon.json").readText()).takesSamples)
    }

    /** A shop's pages are a computer's only where its signed rules ask for them (`computer`). */
    @Test
    fun aComputersPagesAreAskedOnlyInTheSignedRules() {
        assertNull(read(ShopTestSigning.shop(amazon)).first.shops.single().computer)
        val computer = amazon.replace("\"enabled\": true,", "\"enabled\": true, \"computer\": true,")
        assertEquals(true, read(ShopTestSigning.shop(computer)).first.shops.single().computer)
        assertNull(read(ShopTestSigning.shop(amazon, unsigned = computer)).first.shops.single().computer)
    }

    @Test
    fun aShopWhoseRulesDontVerifyDropsOut() {
        val tampered = ShopTestSigning.shop(amazon, signedRules = amazon.replace("amazon.fr", "amazon.de"))
        assertEquals(emptyList<ShopImportRules>(), read(tampered).first.shops)
        assertEquals(emptyMap<String, String>(), read(tampered).second)
        assertEquals("Unsigned", emptyList<ShopImportRules>(), read(amazon).first.shops)
        assertEquals(emptyList<ShopImportRules>(), read(ShopTestSigning.shop(amazon, key = ShopTestSigning.keyPair().private)).first.shops)
        assertEquals(emptyList<ShopImportRules>(), read(ShopTestSigning.shop(amazon, signature = "not base64!")).first.shops)
        assertEquals(emptyList<ShopImportRules>(), read(ShopTestSigning.shop(amazon, signature = "AAAA")).first.shops)
        // Signed rules of one shop served as another's.
        val renamed = ShopTestSigning.shop(amazon, unsigned = amazon.replace("\"shop\": \"amazon\"", "\"shop\": \"other\""))
        assertEquals(emptyList<ShopImportRules>(), read(renamed).first.shops)
        // The app's own keys don't know the test's.
        assertEquals(emptyList<ShopImportRules>(), read(ShopTestSigning.shop(amazon), trust = ShopTrust.bundled).first.shops)
    }

    @Test
    fun theServedCopyCanOnlyNarrowTheSignedRules() {
        val paused = amazon.replace("\"enabled\": true,", "\"enabled\": false, \"reason\": \"paused\",")
            .replace(
                """{ "site": "amazon.com", "hosts": ["www.amazon.com", "amazon.com"], "enabled": false, "reason": "unchecked" }""",
                """{ "site": "amazon.it", "hosts": ["www.amazon.it"], "enabled": true }""",
            )
        val shop = read(ShopTestSigning.shop(amazon, unsigned = paused)).first.shops.single()
        assertFalse(shop.enabled)
        assertEquals("paused", shop.reason)
        assertTrue(shop.paused)
        assertEquals("amazon.com isn't served, amazon.it isn't signed", listOf("amazon.fr", "amazon.de", "amazon.co.uk"), shop.sites.map { it.site })

        // A site the served copy pauses; one the signed rules keep off stays off whatever it says.
        val site = amazon
            .replace(""""hosts": ["www.amazon.fr", "amazon.fr"], "enabled": true""", """"hosts": ["www.amazon.fr", "amazon.fr"], "enabled": false, "reason": "paused"""")
            .replace(""""hosts": ["www.amazon.de", "amazon.de"], "enabled": false, "reason": "unchecked"""", """"hosts": ["www.amazon.de", "amazon.de"], "enabled": true""")
        val sites = read(ShopTestSigning.shop(amazon, unsigned = site)).first.shops.single()
        assertTrue(sites.enabled)
        assertEquals(listOf(ShopSiteState.Paused, ShopSiteState.Hidden, ShopSiteState.Hidden, ShopSiteState.Hidden), sites.sites.map(sites::state))
        assertEquals("paused", sites.sites[0].reason)
        assertEquals("unchecked", sites.sites[1].reason)
    }

    @Test
    fun aHostOutsideTheShopsDomainsIsDropped() {
        val rules = amazon.replace("""["www.amazon.fr", "amazon.fr"]""", """["www.amazon.fr", "amazon.fr.example", "evilamazon.fr"]""")
            .replace("""["www.amazon.de", "amazon.de"]""", """["amazon.de.example"]""")
        val shop = read(ShopTestSigning.shop(rules)).first.shops.single()
        assertEquals("amazon.de has no host left", listOf("amazon.fr", "amazon.co.uk", "amazon.com"), shop.sites.map { it.site })
        assertEquals(listOf("www.amazon.fr"), shop.sites.first().hosts)

        // A shop the app pins no domain for has no site.
        val unknown = ShopTrust(ShopTestSigning.trust.keys, mapOf("temu" to listOf("temu.com")))
        assertEquals(emptyList<ShopImportSite>(), read(ShopTestSigning.shop(amazon), trust = unknown).first.shops.single().sites)
        assertTrue(ShopTrust.bundled.allows("www.amazon.co.jp", "amazon"))
        assertFalse(ShopTrust.bundled.allows("www.amazon.example", "amazon"))
        assertEquals("trust.json's keys, bundled as ShopTrust.json", 2, ShopTrust.bundled.keys.size)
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
        // A country's site on its own subdomain is that country's, not the United States'.
        val shein = rules(site("us.shein.com"), site("fr.shein.com"), site("shein.co.uk"))
        assertEquals("fr.shein.com", shein.likelySite(Locale.FRANCE)?.site)
        assertEquals("shein.co.uk", shein.likelySite(Locale.UK)?.site)
        assertEquals("us.shein.com", shein.likelySite(Locale.US)?.site)
        assertEquals("France", shopSiteCountryName("fr.shein.com", AppLanguage.En))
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

        override suspend fun result(value: ShopReadResultRequest) = Unit

        override suspend fun sample(value: ShopPageSampleRequest) = true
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
}

/**
 * A key pair made for the tests, and a trust that holds it with the app's own shop domains: served answers signed as the
 * server signs them, without Peek's key.
 */
object ShopTestSigning {
    fun keyPair(): KeyPair = KeyPairGenerator.getInstance("EC").apply { initialize(ECGenParameterSpec("secp256r1")) }.generateKeyPair()

    private val pair = keyPair()
    val trust = ShopTrust(listOf(pair.public), ShopTrust.bundled.hosts)
    val reader = ShopImportReader { trust }

    /**
     * [rules] (a shop's rules, JSON) as the server serves them: with `signed`, the rules signed with [key], beside
     * [unsigned] (by default the same rules). [signedRules] serves other rules under that signature, and [signature]
     * another signature.
     */
    fun shop(rules: String, unsigned: String = rules, signedRules: String = rules, key: PrivateKey = pair.private, signature: String? = null): String {
        val signed = signature ?: Base64.getEncoder().encodeToString(
            Signature.getInstance("SHA256withECDSA").run {
                initSign(key)
                update(rules.encodeToByteArray())
                sign()
            },
        )
        val field = JsonObject(mapOf("rules" to JsonPrimitive(signedRules), "signature" to JsonPrimitive(signed)))
        return """{"signed":$field,${unsigned.trim().drop(1)}"""
    }
}
