package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.DeliveryPostcode
import com.plhery.peekdeliverytracker.core.api.NotificationPreferences
import java.time.Instant
import java.util.UUID
import kotlinx.coroutines.test.TestScope
import kotlinx.coroutines.test.runTest
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonNull
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Assert.fail
import org.junit.Test

/** The delivery postcode an account saves in Settings: its shape, its save, and its place first among the suggestions. */
class DeliveryPostcodeSettingTests {
    private val catalog = CarrierCatalog(cacheFile = null)

    private fun postcodeRequirement(carrier: CarrierId, number: String): CarrierRequirement =
        catalog.requirements(carrier, trackingNumber = number).first { it.field == CarrierRequirement.Field.DpdPostcode }

    private fun settings(postcode: String, country: String): GivenPostcode =
        DeliveryPostcodeSetting.given(DeliveryPostcode(postcode, country), account = true)!!

    @Test
    fun aPostcodeIsCheckedAsTheServerChecksIt() {
        for (valid in listOf("8001", "75001", "10115", "sw1a 1aa", "  1011   ab ", "K1A 0B1", "1000-001", "123")) {
            assertTrue(valid, DeliveryPostcodeSetting.isValid(valid))
        }
        for (invalid in listOf("", "12", "ABCDE", "1234567890123", "12--34", "12 -34", "8001!", "-8001", "8001-")) {
            assertFalse(invalid, DeliveryPostcodeSetting.isValid(invalid))
        }
        assertEquals("SW1A 1AA", DeliveryPostcodeSetting.printed("  sw1a   1aa "))
        assertTrue(DeliveryPostcodeSetting.isCountry("CH"))
        assertFalse(DeliveryPostcodeSetting.isCountry("EU"))
        assertFalse(DeliveryPostcodeSetting.isCountry(null))
    }

    @Test
    fun theSaveSendsThePostcodeOrNullToClearIt() {
        val saved = DeliveryPostcodeSetting.patch(DeliveryPostcode("sw1a  1aa", "gb"), "Europe/London")
        val sent = saved["deliveryPostcode"]!!.jsonObject
        assertEquals("SW1A 1AA", sent["postcode"]!!.jsonPrimitive.content)
        assertEquals("GB", sent["country"]!!.jsonPrimitive.content)
        assertEquals("Europe/London", saved["timezone"]!!.jsonPrimitive.content)

        // Clearing sends null, written out: a save that leaves the field out keeps the postcode.
        val cleared = DeliveryPostcodeSetting.patch(null, "Europe/Zurich")
        assertTrue("deliveryPostcode" in cleared)
        assertEquals(JsonNull, cleared["deliveryPostcode"])
        assertEquals("""{"deliveryPostcode":null,"timezone":"Europe/Zurich"}""", cleared.toString())
    }

    @Test
    fun theFormOffersSaveOnceSomethingNewIsTyped() {
        val empty = DeliveryPostcodeForm.start(null, region = "ch")
        assertEquals("CH", empty.country)
        assertFalse(empty.canSave)
        assertTrue(empty.copy(typed = "8001").canSave)
        assertEquals(DeliveryPostcode("8001", "CH"), empty.copy(typed = " 8001 ").request)
        // No country chosen yet: nothing to save.
        assertNull(DeliveryPostcodeForm.start(null, region = null).country)
        assertFalse(DeliveryPostcodeForm.start(null, region = null).copy(typed = "8001").canSave)
        assertNull(DeliveryPostcodeForm.start(null, region = "EU").country)

        val saved = DeliveryPostcodeForm.start(DeliveryPostcode("75001", "FR"), region = "CH")
        assertEquals("FR", saved.country)
        assertEquals("75001", saved.typed)
        assertFalse(saved.canSave)
        assertFalse(saved.copy(typed = "75001 ").canSave)
        assertTrue(saved.copy(typed = "75002").canSave)
        assertTrue(saved.copy(country = "MC").canSave)
        assertFalse(saved.copy(typed = "").canSave)
        assertFalse(saved.copy(typed = "ABCDE").isValid)
    }

    @Test
    fun theSettingsPostcodeComesFirstWhereItFits() {
        val mondialRelay = postcodeRequirement(CarrierId.MondialRelay, "76434219")
        val gls = postcodeRequirement(CarrierId.GlsCh, "999999999916")
        val french = GivenPostcode(CarrierId.MondialRelay, "75001", "FR")
        val belgian = settings("1000", "BE")

        // Ahead of the one given the same carrier, with its country, for a lookup that reads it.
        val first = catalog.rememberedPostcode(CarrierId.MondialRelay, mondialRelay, listOf(belgian, french))
        assertEquals("1000", first?.postcode)
        assertEquals("BE", first?.country)
        // The country the reader picked is not its own: the old order applies.
        assertEquals("75001", catalog.rememberedPostcode(CarrierId.MondialRelay, mondialRelay, listOf(belgian, french), chosen = "FR")?.postcode)
        assertEquals("1000", catalog.rememberedPostcode(CarrierId.MondialRelay, mondialRelay, listOf(belgian, french), chosen = "BE")?.postcode)

        // A lookup that reads the postcode alone takes it from one of the carrier's own countries, in its shape.
        val swiss = GivenPostcode(CarrierId.GlsCh, "3011")
        val fromSettings = catalog.rememberedPostcode(CarrierId.GlsCh, gls, listOf(settings("8001", "CH"), swiss))
        assertEquals("8001", fromSettings?.postcode)
        assertNull(fromSettings?.country)
        // A Belgian postcode has GLS Switzerland's shape, but Belgium is not its country.
        assertEquals("3011", catalog.rememberedPostcode(CarrierId.GlsCh, gls, listOf(belgian, swiss))?.postcode)
        // A postcode from there of another shape does not fit the field.
        assertEquals("3011", catalog.rememberedPostcode(CarrierId.GlsCh, gls, listOf(settings("80010", "CH"), swiss))?.postcode)
        assertNull(catalog.rememberedPostcode(CarrierId.GlsCh, gls, listOf(belgian)))
        // DPD Switzerland reads the postcode alone but takes any country's: a French one goes too.
        val dpd = postcodeRequirement(CarrierId.Dpd, "19999999999980")
        assertEquals("75001", catalog.rememberedPostcode(CarrierId.Dpd, dpd, listOf(settings("75001", "FR")))?.postcode)
    }

    @Test
    fun onlyAnAccountHasASettingsPostcode() {
        val saved = DeliveryPostcode("10115", "DE")
        assertNull(DeliveryPostcodeSetting.given(saved, account = false))
        assertNull(DeliveryPostcodeSetting.given(null, account = true))
        val given = DeliveryPostcodeSetting.given(saved, account = true)
        assertNotNull(given)
        assertTrue(given!!.settings)
        assertEquals("DE", given.country)

        val remembered = listOf(GivenPostcode(CarrierId.MondialRelay, "75001", "FR"))
        assertEquals(remembered, GivenPostcode.candidates(emptyList(), remembered, catalog, saved = DeliveryPostcodeSetting.given(saved, account = false)))
        assertEquals(listOf(given) + remembered, GivenPostcode.candidates(emptyList(), remembered, catalog, saved = given))
    }

    private val configuration = AppConfiguration(
        mode = AppConfiguration.Mode.Api, apiBaseUrl = "https://postcode.test", supabaseUrl = "https://postcode.test",
        supabasePublishableKey = "public", googleAuthEnabled = false, appleAuthEnabled = false, emailOtpEnabled = true,
        appGroupIdentifier = "postcode.test",
    )
    private val now = Instant.parse("2026-12-14T12:00:00Z")

    /** The account's preferences as the server keeps them, and what each save sent. */
    private class Server {
        var deliveryPostcode: DeliveryPostcode? = null
        var refuses = false
        val saves = mutableListOf<JsonObject>()

        fun answer(request: HttpRequest): HttpResponse {
            if (request.path != "/api/push/preferences") throw AssertionError("Unexpected request ${request.method} ${request.url}")
            if (request.method == "PATCH") {
                if (refuses) return jsonResponse(400, """{"error":"Use a valid postcode"}""")
                val sent = Json.parseToJsonElement(request.body!!.decodeToString()).jsonObject
                saves += sent
                if ("deliveryPostcode" in sent) {
                    deliveryPostcode = (sent["deliveryPostcode"] as? JsonObject)?.let {
                        DeliveryPostcode(it["postcode"]!!.jsonPrimitive.content, it["country"]!!.jsonPrimitive.content)
                    }
                }
            }
            val preferences = NotificationPreferences(
                enabledStages = NotificationPreset.Important.stages, timezone = "Europe/Zurich", deliveryPostcode = deliveryPostcode,
            )
            return jsonResponse(200, JsonEncoder.deliveryTracker.encode(NotificationPreferences.serializer(), preferences).decodeToString())
        }
    }

    private suspend fun TestScope.signedIn(server: Server): ParcelStore {
        val transport = RecordingTransport()
        val session = testSessionStore(configuration, backgroundScope, transport = transport, now = { now })
        val user = AuthUser(id = UUID.randomUUID(), email = "reader@example.com", isAnonymous = false)
        val auth = AuthSession(
            accessToken = "token-${UUID.randomUUID()}", tokenType = "bearer", expiresIn = 3600, expiresAt = now.epochSecond + 3600,
            refreshToken = "refresh", user = user,
        )
        transport.handler = { jsonResponse(200, JsonEncoder.deliveryTracker.encode(AuthSession.serializer(), auth).decodeToString()) }
        session.verifyCode(email = "reader@example.com", code = "123456")
        transport.handler = { server.answer(it) }
        val store = testParcelStore(configuration, session, transport, backgroundScope, now = { now })
        store.setDeliveryLiveActivitiesEnabled(false)
        return store
    }

    @Test
    fun anAccountSavesAndClearsItsPostcodeAndAddStartsFromIt() = runTest {
        val server = Server()
        val store = signedIn(server)
        store.loadNotificationPreferences()
        assertNull(store.deliveryPostcode)
        assertTrue(store.givenPostcodes.none { it.settings })

        store.saveDeliveryPostcode(DeliveryPostcode("8001", "CH"))
        assertEquals(DeliveryPostcode("8001", "CH"), server.deliveryPostcode)
        // The server's answer is what the app reads, and Add and Change carrier start from it.
        assertEquals(DeliveryPostcode("8001", "CH"), store.notificationPreferencesFlow.value?.deliveryPostcode)
        assertEquals(GivenPostcode(CarrierId.Unknown, "8001", "CH", settings = true), store.givenPostcodes.first())

        // Another save leaves it out, which keeps it.
        store.setShowPeekAi(false)
        assertFalse("deliveryPostcode" in server.saves.last())
        assertEquals(DeliveryPostcode("8001", "CH"), server.deliveryPostcode)

        // Cleared with null.
        store.saveDeliveryPostcode(null)
        assertEquals(JsonNull, server.saves.last()["deliveryPostcode"])
        assertNull(server.deliveryPostcode)
        assertNull(store.notificationPreferencesFlow.value?.deliveryPostcode)
        assertTrue(store.givenPostcodes.none { it.settings })

        // A refused save says so, and what was saved stays.
        server.refuses = true
        try {
            store.saveDeliveryPostcode(DeliveryPostcode("8001", "CH"))
            fail("The save was refused")
        } catch (_: DeliveryApiError) {
        }
        assertNull(store.notificationPreferencesFlow.value?.deliveryPostcode)
    }
}
