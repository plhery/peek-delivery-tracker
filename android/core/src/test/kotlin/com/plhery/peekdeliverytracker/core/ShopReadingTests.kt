package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.TrackingStage
import java.io.File
import java.time.Instant
import java.time.LocalDate
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.jsonObject
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Reading a shop's orders: the shop reader's answers as the web view hands them back (the shared reader's own test,
 * src/lib/shopImportReader.test.ts, reads the same made-up orders from its pages), the pick list made of them, and what
 * goes to the server. Nothing here comes from a real account.
 */
class ShopReadingTests {
    private val ordersJson = """
        {"schema":1,"rules":"2026-12-13.2","page":"orders","understood":true,"future":{"a":1},"orders":[
          {"order":"402-0000000-0000001","placed":"2026-12-08","nothing":false,
           "items":["Bouilloire électrique 1,7 L","Filtres à eau, lot de 3","Détartrant 500 ml"],
           "packages":[
             {"order":"402-0000000-0000001","shipment":"SynthShip01","item":"synthitem01","index":"0",
              "track":"https://www.amazon.fr/progress-tracker/package?itemId=synthitem01&orderId=402-0000000-0000001&packageIndex=0&shipmentId=SynthShip01",
              "items":["Bouilloire électrique 1,7 L"],"status":"Livré le 9 décembre"},
             {"order":"402-0000000-0000001","shipment":"SynthShip02","item":"synthitem02","index":"0",
              "track":"https://www.amazon.fr/progress-tracker/package?itemId=synthitem02&orderId=402-0000000-0000001&packageIndex=0&shipmentId=SynthShip02",
              "items":["Filtres à eau, lot de 3","Détartrant 500 ml"],"status":"Arrive jeudi"}]},
          {"order":"402-0000000-0000002","placed":"2026-12-12","items":["Lampe de bureau LED"],"nothing":false,
           "packages":[{"order":"402-0000000-0000002","shipment":"SynthShip03","item":null,"index":"0",
             "track":"https://www.amazon.fr/progress-tracker/package?orderId=402-0000000-0000002&shipmentId=SynthShip03&packageIndex=0",
             "items":["Lampe de bureau LED"],"status":"Expédition prévue demain"}]},
          {"order":"D01-0000000-0000003","placed":"2026-12-02","items":["Livre numérique : Un roman inventé"],"packages":[],"nothing":true}
        ],"next":"https://www.amazon.fr/your-orders/orders?timeFilter=months-3&startIndex=10"}
    """.trimIndent()

    private val amazonDelivered = """
        {"schema":1,"page":"track","understood":true,"parcel":{"order":"402-0000000-0000001","shipment":"SynthShip01","index":"0",
          "code":"DELIVERED","stage":"delivered","text":"Livré mercredi 9 décembre","number":"TBA312345678901","carrier":"Amazon",
          "timeZone":"Europe/Paris","updates":[
            {"at":"2026-12-09T14:02:00+01:00","text":"Livré, remis en main propre","place":"Exempleville","stage":"delivered"},
            {"at":"2026-12-09T07:31:00+01:00","text":"Le colis est en cours de livraison","place":null}],"dropped":0}}
    """.trimIndent()

    private val upsOutForDelivery = """
        {"schema":1,"page":"track","understood":true,"parcel":{"order":"402-0000000-0000001","shipment":"SynthShip02","index":"0",
          "code":"OUT_FOR_DELIVERY","stage":"out_for_delivery","text":"Arrive aujourd’hui","number":"1Z999AA10123456784",
          "carrier":"UPS","timeZone":"Europe/Paris","updates":[
            {"at":"2026-12-13T08:15:00+01:00","text":"En cours de livraison","place":"EXEMPLEVILLE, FR","stage":"out_for_delivery"},
            {"at":"2026-12-12T18:42:00+01:00","text":"Arrivé au centre de tri","place":"EXEMPLEVILLE, FR"},
            {"at":"2026-12-12T06:03:00+01:00","text":"Colis en transit","place":null}],"dropped":1}}
    """.trimIndent()

    private val notShipped = """
        {"schema":1,"page":"track","understood":true,"parcel":{"order":"402-0000000-0000002","shipment":"SynthShip03","index":"0",
          "code":"SHIPPING_SOON","stage":"registered","text":"Expédition prévue demain","number":null,"carrier":null,
          "timeZone":"Europe/Paris","updates":[],"dropped":0}}
    """.trimIndent()

    private val orders get() = ShopReaderAnswer.of(ordersJson)!!.orders!!

    private fun readings(vararg answers: String): Map<String, ShopReaderParcel> {
        val pages = trackPages(orders)
        return answers.mapIndexed { index, json -> pages[index].key to ShopReaderAnswer.of(json)!!.parcel!! }.toMap()
    }

    private val read get() = readings(amazonDelivered, upsOutForDelivery, notShipped)

    // The reader's answers

    @Test
    fun theReadersAnswerIsReadWithWhatThisVersionDoesntKnowLeftOut() {
        val answer = ShopReaderAnswer.of(ordersJson)!!
        assertEquals("orders", answer.page)
        assertEquals(true, answer.understood)
        assertEquals("2026-12-13.2", answer.rules)
        assertEquals(listOf("402-0000000-0000001", "402-0000000-0000002", "D01-0000000-0000003"), answer.orders!!.map { it.order })
        assertEquals(listOf(false, false, true), answer.orders!!.map { it.nothing })
        assertEquals("https://www.amazon.fr/your-orders/orders?timeFilter=months-3&startIndex=10", answer.next)

        val parcel = ShopReaderAnswer.of(upsOutForDelivery)!!.parcel!!
        assertEquals(TrackingStage.OutForDelivery, parcel.trackingStage)
        assertEquals("1Z999AA10123456784", parcel.number)
        assertEquals(3, parcel.updates!!.size)
    }

    @Test
    fun aPageThatThrewOrAnsweredNoJsonGivesNoAnswer() {
        assertNull(ShopReaderAnswer.of(null))
        assertNull(ShopReaderAnswer.of("null"))
        assertNull(ShopReaderAnswer.of("\"a string\""))
        assertNull(ShopReaderAnswer.of("{not json"))
        // A sign-in page answers its kind alone.
        assertEquals("signIn", ShopReaderAnswer.of("""{"schema":1,"rules":"2026-12-13.2","page":"signIn","understood":true}""")!!.page)
        // A stage a newer reader names reads as none.
        assertNull(ShopReaderAnswer.of("""{"parcel":{"stage":"teleported"}}""")!!.parcel!!.trackingStage)
    }

    @Test
    fun theScriptCallsTheReaderWithThePageTheRulesAndTheSite() {
        val rules = """{"shop":"amazon","version":"2026-12-13.2"}"""
        val script = shopReaderScript("(function (doc, url, rules, site, now) { return {}; })", rules, "amazon.fr")
        assertEquals(
            "(function(){try{return ((function (doc, url, rules, site, now) { return {}; }))(document,location.href," +
                "{\"shop\":\"amazon\",\"version\":\"2026-12-13.2\"},\"amazon.fr\",Date.now());}catch(e){return null;}})()",
            script,
        )
    }

    @Test
    fun theSharedReaderIsOneExpressionTheScriptCanCall() {
        val source = File("../../shared/shop-import/reader.js").readText().trim()
        // Its opening comments, each ending with its line, then the function in brackets, with no semicolon to end it.
        val lines = source.lines()
        val start = lines.indexOfFirst { it.startsWith("(function") }
        assertTrue(start > 0)
        assertTrue(lines.take(start).all { it.startsWith("/*") || it.startsWith(" *") || it.startsWith("//") })
        assertTrue(source.endsWith("})"))
        assertFalse(source.endsWith(";"))
    }

    // Which Track pages a read opens

    @Test
    fun aReadOpensTheTrackPagesOfTheNewestPackagesOnly() {
        assertEquals(listOf("SynthShip01", "SynthShip02", "SynthShip03"), trackPages(orders).map { it.shipment })

        val many = (1..14).map { n ->
            ShopReaderOrder(order = "402-0000000-%07d".format(n), packages = listOf(ShopReaderPackage(order = "402-0000000-%07d".format(n), shipment = "S$n", index = "0", track = "https://www.amazon.fr/progress-tracker/package?shipmentId=S$n")))
        }
        val repeated = many + many.first()
        val pages = trackPages(repeated + ShopReaderOrder(order = "x", packages = listOf(ShopReaderPackage(order = "x", shipment = "off-site"))))
        assertEquals(MOST_TRACK_PAGES, pages.size)
        assertEquals((1..10).map { "S$it" }, pages.map { it.shipment })
    }

    // The pick list

    @Test
    fun thePickListGroupsOrdersByWhetherSomethingIsStillToCome() {
        val list = shopPickList(orders, read, inPeek = emptySet(), shop = "Amazon")

        assertEquals(listOf("402-0000000-0000001", "402-0000000-0000002"), list.onTheWay.map { it.order })
        assertEquals(listOf("D01-0000000-0000003"), list.delivered.map { it.order })
        assertEquals(LocalDate.of(2026, 12, 8), list.onTheWay.first().placed)

        val (kettle, filters) = list.onTheWay.first().picks
        assertEquals(ShopPick.Kind.Delivered, kettle.kind)
        assertTrue(kettle.byShop)
        assertEquals("TBA312345678901", kettle.number)
        assertEquals(1 to 2, kettle.index to kettle.of)
        assertFalse(kettle.ticked)
        assertTrue(kettle.pickable)

        assertEquals(ShopPick.Kind.OnTheWay, filters.kind)
        assertFalse(filters.byShop)
        assertEquals("UPS", filters.carrier)
        assertEquals("Arrive aujourd’hui", filters.status)
        assertEquals(listOf("Filtres à eau, lot de 3", "Détartrant 500 ml"), filters.items)
        assertTrue(filters.ticked)

        val lamp = list.onTheWay[1].picks.single()
        assertEquals(ShopPick.Kind.NotShipped, lamp.kind)
        assertNull(lamp.number)
        assertTrue(lamp.ticked)

        val book = list.delivered.single().picks.single()
        assertEquals(ShopPick.Kind.Nothing, book.kind)
        assertFalse(book.pickable)
        assertFalse(book.ticked)
    }

    @Test
    fun aNumberInPeekAlreadyIsShownAsSuchAndNotPickable() {
        val list = shopPickList(orders, read, inPeek = setOf(shopNumber("1z 999 aa1 0123456784")), shop = "Amazon")
        val filters = list.onTheWay.first().picks[1]
        assertEquals(ShopPick.Kind.InPeek, filters.kind)
        assertFalse(filters.pickable)
        // Still on its way: its order stays under On their way.
        assertEquals("402-0000000-0000001", list.onTheWay.first().order)
    }

    @Test
    fun aPackageNotReadThisTimeWaitsForTheNextRead() {
        val list = shopPickList(orders, readings(amazonDelivered), inPeek = emptySet(), shop = "Amazon")
        // The kettle alone is read: its order is all delivered, and the lamp's order waits.
        assertEquals(emptyList<String?>(), list.onTheWay.map { it.order })
        assertEquals(listOf("402-0000000-0000001", "D01-0000000-0000003"), list.delivered.map { it.order })
        assertEquals(1, list.delivered.first().picks.size)

        assertTrue(shopPickList(emptyList(), emptyMap(), emptySet(), "Amazon").isEmpty)
    }

    @Test
    fun anOrderWithNoTrackLinkYetIsNotShipped() {
        val waiting = ShopReaderOrder(order = "402-0000000-0000007", placed = "2026-12-13", items = listOf("Tapis de yoga"), packages = emptyList(), nothing = false)
        val pick = shopPickList(listOf(waiting), emptyMap(), emptySet(), "Amazon").onTheWay.single().picks.single()
        assertEquals(ShopPick.Kind.NotShipped, pick.kind)
        assertEquals(listOf("Tapis de yoga"), pick.items)
    }

    // What goes to Peek

    @Test
    fun aParcelIsNamedAfterItsFirstItemsFirstWords() {
        val list = shopPickList(orders, read, inPeek = emptySet(), shop = "Amazon")
        val order = list.onTheWay.first()
        assertEquals("Filtres à eau, lot de 3", shopLabel(order.picks[1], order, "Amazon"))

        val long = ShopPickOrder("o", null, listOf("Casque audio sans fil à réduction de bruit active, noir, 40 heures d’autonomie"), emptyList())
        val pick = shopPickList(listOf(ShopReaderOrder(order = "o", items = long.items)), emptyMap(), emptySet(), "Amazon").orders.single().picks.single()
        assertEquals("Casque audio sans fil à réduction de", shopLabel(pick, long, "Amazon"))
        assertEquals("Amazon", shopLabel(pick.copy(items = emptyList()), long.copy(items = emptyList()), "Amazon"))
    }

    @Test
    fun theCarrierIsTheOneTheNumberNamesElseTheOneTheShopNames() {
        assertEquals(CarrierId.Ups, shopCarrier("1Z999AA10123456784", "UPS"))
        // A number no carrier's shape claims is left to the server.
        assertEquals(CarrierId.Unknown, shopCarrier("ZZ", null))
    }

    @Test
    fun aParcelFollowedFromThePhoneSendsWhatItsTrackPageSaid() {
        val list = shopPickList(orders, read, inPeek = emptySet(), shop = "Amazon")
        val kettle = list.onTheWay.first().picks.first()
        val request = shopReadingRequest(kettle, "amazon.fr", "2026-12-13.2", Instant.parse("2026-12-13T10:00:00Z"))!!

        assertEquals("amazon.fr", request.site)
        assertEquals("2026-12-13.2", request.rulesVersion)
        assertEquals("2026-12-13T10:00:00Z", request.readAt)
        assertEquals("DELIVERED", request.status?.code)
        assertEquals(TrackingStage.Delivered, request.status?.stage)
        assertEquals("Livré mercredi 9 décembre", request.status?.text)
        assertEquals(listOf("2026-12-09T14:02:00+01:00", "2026-12-09T07:31:00+01:00"), request.updates!!.map { it.at })
        assertEquals(TrackingStage.Delivered, request.updates!!.first().stage)
        assertEquals("Exempleville", request.updates!!.first().place)

        val book = list.delivered.single().picks.single()
        assertNull(shopReadingRequest(book, "amazon.fr", "2026-12-13.2", Instant.EPOCH))
    }

    @Test
    fun theRulesAreKeptAsServedForTheReader() {
        val body = """{"schema":1,"shops":[{"shop":"amazon","read":{"orders":{"nothingToSend":"^D\\d{2}-"}}},{"name":"no id"},3]}"""
        val served = ShopImportResponseReader.served(body.encodeToByteArray())
        assertEquals(setOf("amazon"), served.keys)
        val read = Json.parseToJsonElement(served.getValue("amazon")).jsonObject["read"] as JsonObject
        assertEquals("""{"nothingToSend":"^D\\d{2}-"}""", read["orders"].toString())
        assertEquals(emptyMap<String, String>(), ShopImportResponseReader.served("not json".encodeToByteArray()))
    }
}
