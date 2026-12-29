package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.ParcelLogicTestFixtures.event
import com.plhery.peekdeliverytracker.core.ParcelLogicTestFixtures.makeParcel
import com.plhery.peekdeliverytracker.core.api.CarrierData
import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.FromShop
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.ParcelOrder
import com.plhery.peekdeliverytracker.core.api.ParcelShop
import com.plhery.peekdeliverytracker.core.api.ShopId
import com.plhery.peekdeliverytracker.core.api.ShopLinkParcel
import com.plhery.peekdeliverytracker.core.api.ShopLinkParcelConfidence
import com.plhery.peekdeliverytracker.core.api.ShopLinkResponse
import com.plhery.peekdeliverytracker.core.api.ShopPageCensusPage
import com.plhery.peekdeliverytracker.core.api.ShopPageSampleRequest
import com.plhery.peekdeliverytracker.core.api.ShopPageSampleRequestWhy
import com.plhery.peekdeliverytracker.core.api.ShopReadFailure
import com.plhery.peekdeliverytracker.core.api.ShopReadFailureReason
import com.plhery.peekdeliverytracker.core.api.ShopReadResultRequest
import com.plhery.peekdeliverytracker.core.api.ShopReadResultRequestOutcome
import com.plhery.peekdeliverytracker.core.api.ShopReadingRequest
import com.plhery.peekdeliverytracker.core.api.ShopReturn
import com.plhery.peekdeliverytracker.core.api.ShopReturnReading
import com.plhery.peekdeliverytracker.core.api.TrackingStage
import java.io.File
import java.time.Instant
import java.time.LocalDate
import java.util.Base64
import java.util.UUID
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.jsonArray
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive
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
    private val english = Localizer(AppLanguage.En)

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
    fun aScriptThatMasksThePageAsksTheReaderForItsSampleAndWatchesThePage() {
        val script = shopReaderScript("(function () { return {}; })", "{}", "amazon.fr", sample = true)
        assertTrue(script.startsWith("(function(){try{var a=((function () { return {}; }))(document,location.href,{},\"amazon.fr\",Date.now(),{\"sample\":true});"))
        assertTrue(script.endsWith(";return a;}catch(e){return null;}})()"))
        // Only a page the reader masked is watched; the regular expressions reach the page as written.
        assertTrue(script.contains("if(a&&a.sample){var w=window;"))
        assertTrue(script.contains("new MutationObserver("))
        assertTrue(script.contains("/url\\(/i.test("))
        assertTrue(script.contains("/\\S/.test(n.data)"))
        assertFalse(shopReaderScript("(function () { return {}; })", "{}", "amazon.fr").contains("MutationObserver"))
    }

    @Test
    fun aPageIsStillMaskedOnlyWhereItSaysSo() {
        assertTrue(shopPageStillMasked("\"masked\""))
        assertFalse(shopPageStillMasked("\"changed\""))
        assertFalse(shopPageStillMasked("null"))
        assertFalse(shopPageStillMasked(null))
    }

    // What a page the reader didn't understand says of itself

    /** A census as the reader counts a page: its shapes and counts, no word of it. Made up. */
    private val census = """
        {"page":"orders","host":null,"path":"/your-orders/orders","language":"fr-FR","width":412,"elements":812,
         "fingerprint":"0a1b2c3d","selectors":[{"rule":"orders.card","selector":".order-card","count":0}],
         "links":[{"path":"/gp/*/*","params":["ref"],"count":3}],"later":1}
    """.trimIndent()

    private val notUnderstood = """{"schema":1,"rules":"2026-12-13.7","page":"orders","understood":false,"orders":[],"census":$census}"""

    @Test
    fun aReadThatFailedOrDidntUnderstandItsPageReportsItsCensus() {
        val last = ShopReaderAnswer.of(notUnderstood)!!
        val report = shopReadResult("amazon.fr", ShopReadResultRequestOutcome.NotUnderstood, last, "2026-12-13.6")
        assertEquals("2026-12-13.7", report.rulesVersion)
        val counted = report.census!!
        assertEquals(ShopPageCensusPage.Orders, counted.page)
        assertEquals("/your-orders/orders", counted.path)
        assertEquals(812, counted.elements)
        assertEquals("0a1b2c3d", counted.fingerprint)
        assertEquals(".order-card", counted.selectors.single().selector)
        assertEquals(listOf("ref"), counted.links.single().params)
        assertEquals(
            """{"census":{"elements":812,"fingerprint":"0a1b2c3d","language":"fr-FR","links":[{"count":3,"params":["ref"],""" +
                """"path":"\/gp\/*\/*"}],"page":"orders","path":"\/your-orders\/orders","selectors":[{"count":0,"rule":"orders.card",""" +
                """"selector":".order-card"}],"width":412},"outcome":"not_understood","rulesVersion":"2026-12-13.7","site":"amazon.fr"}""",
            JsonEncoder.deliveryTracker.encode(ShopReadResultRequest.serializer(), report).decodeToString(),
        )

        // A read that timed out on a page the reader called other still tells of it.
        val other = ShopReaderAnswer.of("""{"schema":1,"rules":"2026-12-13.7","page":"other","census":${census.replace("\"orders\",\"host\"", "\"other\",\"host\"")}}""")
        assertEquals(ShopPageCensusPage.Other, shopReadResult("amazon.fr", ShopReadResultRequestOutcome.Failed, other, "x").census!!.page)
        // No answer at all: the rules' version alone.
        val none = shopReadResult("amazon.fr", ShopReadResultRequestOutcome.Failed, null, "2026-12-13.6")
        assertEquals(ShopReadResultRequest("amazon.fr", ShopReadResultRequestOutcome.Failed, rulesVersion = "2026-12-13.6"), none)
        // And why the page didn't come.
        val off = ShopReadFailure(ShopReadFailureReason.OffSite, host = "login.example")
        assertEquals(
            """{"failure":{"host":"login.example","reason":"off_site"},"outcome":"failed","rulesVersion":"x","site":"amazon.fr"}""",
            JsonEncoder.deliveryTracker.encode(
                ShopReadResultRequest.serializer(),
                shopReadResult("amazon.fr", ShopReadResultRequestOutcome.Failed, null, "x", off),
            ).decodeToString(),
        )
    }

    @Test
    fun aReadThatEndedOtherwiseReportsItsOutcomeAlone() {
        val last = ShopReaderAnswer.of(notUnderstood)!!
        for (outcome in listOf(ShopReadResultRequestOutcome.Read, ShopReadResultRequestOutcome.Nothing, ShopReadResultRequestOutcome.SignedOut)) {
            val report = shopReadResult("amazon.fr", outcome, last, "2026-12-13.7", ShopReadFailure(ShopReadFailureReason.Slow))
            assertEquals(ShopReadResultRequest("amazon.fr", outcome), report)
        }
        assertEquals(
            """{"outcome":"read","site":"amazon.fr"}""",
            JsonEncoder.deliveryTracker.encode(ShopReadResultRequest.serializer(), ShopReadResultRequest("amazon.fr", ShopReadResultRequestOutcome.Read)).decodeToString(),
        )
        // A sign-in page's census names a page the server doesn't count, and isn't one.
        val signIn = ShopReaderAnswer.of("""{"page":"signIn","census":${census.replace("\"orders\",\"host\"", "\"signIn\",\"host\"")}}""")!!
        assertEquals("signIn", signIn.page)
        assertNull(signIn.pageCensus)
    }

    // A page sent

    private val jpeg = byteArrayOf(0xFF.toByte(), 0xD8.toByte(), 0xFF.toByte(), 0xE0.toByte(), 1, 2, 3)

    private fun masked(sample: String) =
        ShopReaderAnswer.of("""{"schema":1,"rules":"2026-12-13.7","page":"orders","understood":false,"census":$census,"sample":$sample}""")!!

    @Test
    fun aPageSentCarriesItsCensusLayoutAndPicture() {
        val answer = masked("""{"layout":"<!doctype html><html><body><p>Xxxxx 00</p></body></html>","cut":true}""")
        val sample = shopPageSample("amazon.fr", ShopPageSampleRequestWhy.NotUnderstood, answer, jpeg)!!
        assertEquals("amazon.fr", sample.site)
        assertEquals(ShopPageSampleRequestWhy.NotUnderstood, sample.why)
        assertEquals("2026-12-13.7", sample.rulesVersion)
        assertEquals("<!doctype html><html><body><p>Xxxxx 00</p></body></html>", sample.layout)
        assertEquals(true, sample.layoutCut)
        assertEquals(answer.pageCensus, sample.census)
        assertTrue(Base64.getDecoder().decode(sample.screenshot).contentEquals(jpeg))
        val body = Json.parseToJsonElement(JsonEncoder.deliveryTracker.encode(ShopPageSampleRequest.serializer(), sample).decodeToString()).jsonObject
        assertEquals(listOf("census", "layout", "layoutCut", "rulesVersion", "screenshot", "site", "why"), body.keys.toList())
        assertEquals("\"not_understood\"", body["why"].toString())
        assertEquals("\"/9j/4AECAw==\"", body["screenshot"].toString())
    }

    @Test
    fun nothingIsSentOfAPageTheReaderDidntMask() {
        val layout = """{"layout":"<html></html>","cut":false}"""
        // The reader refused: a sign-in or check page, one off the site, one with a password field.
        assertNull(shopPageSample("amazon.fr", ShopPageSampleRequestWhy.Failed, masked("null"), jpeg))
        assertNull(shopPageSample("amazon.fr", ShopPageSampleRequestWhy.Failed, masked("""{"layout":""}"""), jpeg))
        // No census, or a picture that isn't a JPEG the server takes.
        val bare = ShopReaderAnswer.of("""{"page":"orders","sample":$layout}""")!!
        assertNull(shopPageSample("amazon.fr", ShopPageSampleRequestWhy.Missing, bare, jpeg))
        assertNull(shopPageSample("amazon.fr", ShopPageSampleRequestWhy.Missing, masked(layout), byteArrayOf(0x89.toByte(), 0x50, 0x4E, 0x47)))
        assertNull(shopPageSample("amazon.fr", ShopPageSampleRequestWhy.Missing, masked(layout), jpeg + ByteArray(MOST_SHOP_SAMPLE_PICTURE)))
        assertEquals(false, shopPageSample("amazon.fr", ShopPageSampleRequestWhy.Missing, masked(layout), jpeg)!!.layoutCut)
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
        assertTrue(kettle.arrived)
        assertFalse(filters.arrived)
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
    fun aLineAddedFromAnEarlierListIsInPeekEvenWithoutItsNumber() {
        val kettle = UUID.fromString("00000000-0000-4000-8000-0000000000a1")
        val lampOrder = UUID.fromString("00000000-0000-4000-8000-0000000000a2")
        val added = mapOf(
            "402-0000000-0000001/SynthShip01/0" to ShopImport(parcel = kettle.toString()),
            "402-0000000-0000002/SynthShip03/0" to ShopImport(order = lampOrder.toString()),
        )
        val list = shopPickList(orders, read, inPeek = emptySet(), shop = "Amazon", added = added)
        val (first, filters) = list.onTheWay.first().picks
        assertEquals(ShopPick.Kind.InPeek, first.kind)
        assertEquals(ShopPick.Kind.OnTheWay, filters.kind)
        // The lamp's order is kept until it ships.
        val lamp = list.onTheWay[1].picks.single()
        assertEquals(ShopPick.Kind.InPeek, lamp.kind)
        assertFalse(lamp.pickable)
        // An order kept without packages stays in Peek too.
        val waiting = ShopReaderOrder(order = "402-0000000-0000007", placed = "2026-12-13", items = listOf("Tapis de yoga"), packages = emptyList(), nothing = false)
        val kept = mapOf(shopOrderKey("402-0000000-0000007") to ShopImport(order = lampOrder.toString()))
        assertEquals(ShopPick.Kind.InPeek, shopPickList(listOf(waiting), emptyMap(), emptySet(), "Amazon", kept).picks.single().kind)
    }

    /**
     * A line whose parcel is no longer in Peek was deleted, whichever way it left the list: not one archived or merged
     * into another, nor an order that got its number, nor anything while the list isn't read.
     */
    @Test
    fun aLineAddedIsGoneOnceItsParcelIsDeleted() {
        val kettle = "402-0000000-0000001/SynthShip01/0"
        val filters = "402-0000000-0000001/SynthShip02/0"
        val lamp = "402-0000000-0000002/SynthShip03/0"
        val (kettleId, filtersId, lampId) = List(3) { UUID.randomUUID() }
        val added = mapOf(kettle to ShopImport(parcel = kettleId.toString()), filters to ShopImport(parcel = filtersId.toString()), lamp to ShopImport(order = lampId.toString()))
        val lampOrder = ParcelOrder(id = lampId, label = "Lampe", createdAt = "2026-12-12T10:00:00Z")
        val both = listOf(makeParcel(kettleId), makeParcel(filtersId).copy(archivedAt = "2026-12-14T10:00:00Z"))
        assertEquals(ShopLinesLeft(added), shopLinesLeft(added, both, listOf(lampOrder)))
        // The kettle was deleted, then the lamp's order too.
        assertEquals(setOf(kettle), shopLinesLeft(added, both.drop(1), listOf(lampOrder)).gone.keys)
        val left = shopLinesLeft(added, both.drop(1), emptyList())
        assertEquals(setOf(filters), left.here.keys)
        assertEquals(added - filters, left.gone)
        // Merged into another parcel, or the other into it, it stands.
        for (data in listOf(CarrierData(mergedPackageId = kettleId), CarrierData(originalPackageId = kettleId))) {
            val one = makeParcel(UUID.randomUUID()).copy(carrierData = data)
            assertEquals(ShopLinesLeft(added), shopLinesLeft(added, both.drop(1) + one, listOf(lampOrder)))
        }
        // An order that got its number is its package's line now, until that parcel is deleted.
        val line = shopOrderKey("402-0000000-0000001") to ShopImport(order = UUID.randomUUID().toString())
        assertEquals(setOf(lamp), shopLinesLeft(added + line, both, emptyList()).gone.keys)
        assertEquals(added.keys + line.first, shopLinesLeft(added + line, emptyList(), emptyList()).gone.keys)
        // A list that wasn't read deleted nothing.
        assertEquals(ShopLinesLeft(added), shopLinesLeft(added, null, null))
        assertEquals(ShopLinesLeft(added), shopLinesLeft(added, null, emptyList()))
        assertEquals(ShopLinesLeft(added), shopLinesLeft(added, both, null))
    }

    /** A parcel deleted from Peek is a line to pick again, not ticked, which no read adds by itself. */
    @Test
    fun aLineDeletedFromPeekIsOfferedAgainAndNeverAddedByItself() {
        val kettle = "402-0000000-0000001/SynthShip01/0"
        val filters = "402-0000000-0000001/SynthShip02/0"
        val lamp = "402-0000000-0000002/SynthShip03/0"
        fun became() = ShopImport(parcel = UUID.randomUUID().toString())
        val list = shopPickList(orders, read, emptySet(), "Amazon", gone = mapOf(filters to became()))
        val picks = list.picks.associateBy { it.key }
        assertEquals(ShopPick.Kind.OnTheWay, picks.getValue(filters).kind)
        assertTrue(picks.getValue(filters).pickable)
        assertFalse(picks.getValue(filters).ticked)
        assertTrue(picks.getValue(lamp).ticked)
        assertEquals(listOf(lamp), shopAutomatic(list, emptySet()).map { it.first.key })
        // Its order may have shipped it under another key: still the reader's to add.
        val rekeyed = shopPickList(orders, read, emptySet(), "Amazon", gone = mapOf("402-0000000-0000001/SynthShip09/0" to became()))
        assertEquals(listOf(lamp), shopAutomatic(rekeyed, emptySet()).map { it.first.key })
        val beside = shopPickList(orders, read, emptySet(), "Amazon", mapOf(kettle to became()), gone = mapOf("402-0000000-0000001/SynthShip09/0" to became()))
        assertEquals(ShopPick.Kind.InPeek, beside.picks.single { it.key == kettle }.kind)
        assertEquals(listOf(lamp), shopAutomatic(beside, emptySet()).map { it.first.key })
        // An order deleted before it shipped: nothing of it is added by itself, unless one of its packages is in Peek.
        val order = mapOf(shopOrderKey("402-0000000-0000001") to ShopImport(order = UUID.randomUUID().toString()))
        assertEquals(listOf(lamp), shopAutomatic(shopPickList(orders, read, emptySet(), "Amazon", gone = order), emptySet()).map { it.first.key })
        val readded = shopPickList(orders, read, emptySet(), "Amazon", mapOf(kettle to became()), gone = order)
        assertEquals(listOf(filters, lamp), shopAutomatic(readded, emptySet()).map { it.first.key })
        // Another order's lines, or those of orders the shop numbers nothing of, go by their own keys.
        val unnumbered = orders.map { it.copy(order = null) }
        val other = shopPickList(unnumbered, read, emptySet(), "Amazon", gone = mapOf(filters to became()))
        assertEquals(listOf(lamp), shopAutomatic(other, emptySet()).map { it.first.key })
        // Added again by its number (an email, by hand), it is in Peek like any other.
        val again = shopPickList(orders, read, setOf(shopNumber("1Z999AA10123456784")), "Amazon", gone = mapOf(filters to became()))
        assertEquals(ShopPick.Kind.InPeek, again.picks.single { it.key == filters }.kind)
    }

    /**
     * Another package of an order one of whose parcels was deleted is new as any other while one of the order is in Peek,
     * or once each one deleted was delivered, by its Track page or the orders page; it is the reader's to add while one
     * was deleted on its way. The one deleted never comes back by itself.
     */
    @Test
    fun anotherPackageOfAnOrderAParcelOfWasDeletedFrom() {
        val kettle = "402-0000000-0000001/SynthShip01/0"
        val filters = "402-0000000-0000001/SynthShip02/0"
        val lamp = "402-0000000-0000002/SynthShip03/0"
        val cord = ShopReaderPackage(order = "402-0000000-0000001", shipment = "SynthShip04", index = "0", stage = "in_transit")
        val became = ShopImport(parcel = UUID.randomUUID().toString())
        fun automatic(
            stage: String?, vararg gone: String, box: String? = null, added: Map<String, ShopImport> = emptyMap(), order: Boolean = false,
        ): List<String> {
            val packages = orders[0].packages!!
            val listed = listOf(orders[0].copy(packages = listOf(packages[0].copy(stage = box)) + packages.drop(1) + cord)) + orders.drop(1)
            val pages = read.toMutableMap()
            if (stage == null && box != null) pages -= kettle else pages[kettle] = pages.getValue(kettle).copy(stage = stage)
            pages[cord.key] = ShopReaderParcel(
                order = cord.order, shipment = cord.shipment, index = "0", stage = "in_transit", number = "1Z999AA10123456792", carrier = "UPS",
            )
            val lines = gone.associateWith { became } +
                if (order) mapOf(shopOrderKey(cord.order) to ShopImport(order = UUID.randomUUID().toString())) else emptyMap()
            return shopAutomatic(shopPickList(listed, pages, emptySet(), "Amazon", added, gone = lines), emptySet()).map { it.first.key }
        }
        // One is still in Peek, whatever became of the deleted one.
        assertEquals(listOf(cord.key, lamp), automatic("in_transit", kettle, added = mapOf(filters to became)))
        assertEquals(listOf(cord.key, lamp), automatic("delivered", filters, added = mapOf(kettle to became)))
        // All deleted once delivered, as the Track page or the orders page says, an order Peek kept before it shipped too.
        assertEquals(listOf(filters, cord.key, lamp), automatic("delivered", kettle))
        assertEquals(listOf(filters, cord.key, lamp), automatic(null, kettle, box = "delivered"))
        assertEquals(listOf(filters, cord.key, lamp), automatic("delivered", kettle, order = true))
        // One deleted on its way, alone or beside a delivered one, or that the shop says nothing of.
        assertEquals(listOf(lamp), automatic("in_transit", kettle))
        assertEquals(listOf(lamp), automatic("delivered", kettle, filters))
        assertEquals(listOf(lamp), automatic(null, kettle))
        assertEquals(listOf(lamp), automatic("returned", kettle))
    }

    @Test
    fun theReadsScreenShowsWhatIsOnItsWayThenNotShippedAndFoldsTheDeliveredOnes() {
        val list = shopPickList(orders, read, inPeek = emptySet(), shop = "Amazon")
        val sections = shopPickSections(list, emptyMap())
        assertEquals(listOf("402-0000000-0000001/SynthShip02/0"), sections.onTheWay.map { it.pick.key })
        assertEquals(listOf("402-0000000-0000002/SynthShip03/0"), sections.notShipped.map { it.pick.key })
        assertEquals("402-0000000-0000002", sections.notShipped.single().order.order)
        // The delivered kettle folds into the row; the e-book, with nothing to send, isn't shown.
        assertEquals(listOf("402-0000000-0000001/SynthShip01/0"), sections.delivered.map { it.pick.key })
        assertEquals(2, sections.found)
        assertEquals(sections.onTheWay + sections.notShipped, sections.shown(deliveredOpen = false))
        assertEquals(sections.onTheWay + sections.notShipped + sections.delivered, sections.shown(deliveredOpen = true))

        // In Peek: a parcel on its way stays on its way, an order kept without a number stays not shipped, and a
        // delivered one in Peek isn't shown.
        val added = mapOf(
            "402-0000000-0000001/SynthShip01/0" to ShopImport(parcel = "00000000-0000-4000-8000-0000000000a1"),
            "402-0000000-0000002/SynthShip03/0" to ShopImport(order = "00000000-0000-4000-8000-0000000000a2"),
        )
        val inPeek = shopPickList(orders, read, inPeek = setOf(shopNumber("1Z999AA10123456784")), shop = "Amazon", added = added)
        val kept = shopPickSections(inPeek, added)
        assertEquals(listOf("402-0000000-0000001/SynthShip02/0"), kept.onTheWay.map { it.pick.key })
        assertEquals(listOf("402-0000000-0000002/SynthShip03/0"), kept.notShipped.map { it.pick.key })
        assertEquals(emptyList<ShopPickLine>(), kept.delivered)
        assertEquals(2, kept.found)

        // Where its Track page wasn't read this time, a line in Peek whose parcel stands delivered isn't shown either.
        val lampId = UUID.fromString("00000000-0000-4000-8000-0000000000a3")
        val lampAdded = mapOf("402-0000000-0000001/SynthShip02/0" to ShopImport(parcel = lampId.toString()))
        val unread = shopPickList(orders, readings(amazonDelivered, notShipped), inPeek = emptySet(), shop = "Amazon", added = lampAdded)
        val lamp = makeParcel(lampId, events = listOf(event(lampId, TrackingStage.Delivered, "2026-12-14T10:00:00Z")))
        assertEquals(listOf("402-0000000-0000001/SynthShip02/0"), shopPickSections(unread, lampAdded).onTheWay.map { it.pick.key })
        assertEquals(emptyList<ShopPickLine>(), shopPickSections(unread, lampAdded, listOf(lamp)).onTheWay)
    }

    @Test
    fun aReadsListFillsInAsItsTrackPagesAreRead() {
        // Once the orders pages are read: the lines they give alone, an order not shipped yet with no package among them.
        val waiting = ShopReaderOrder(order = "402-0000000-0000007", placed = "2026-12-13", items = listOf("Tapis de yoga"), packages = emptyList(), nothing = false)
        val known = shopPickSections(shopPickList(orders + waiting, emptyMap(), emptySet(), "Amazon"), emptyMap())
        assertEquals(listOf(shopOrderKey("402-0000000-0000007")), known.notShipped.map { it.pick.key })
        assertEquals(1, known.found)
        // Each Track page read adds its line, in its order's place.
        val one = shopPickSections(shopPickList(orders + waiting, readings(amazonDelivered, upsOutForDelivery), emptySet(), "Amazon"), emptyMap())
        assertEquals(listOf("402-0000000-0000001/SynthShip02/0"), one.onTheWay.map { it.pick.key })
        assertEquals(2, one.found)
        val all = shopPickSections(shopPickList(orders + waiting, read, emptySet(), "Amazon"), emptyMap())
        assertEquals(listOf("402-0000000-0000002/SynthShip03/0", shopOrderKey("402-0000000-0000007")), all.notShipped.map { it.pick.key })
        assertEquals(3, all.found)
    }

    @Test
    fun anOrderKeptWithoutANumberTakesItsFirstPackageWithOne() {
        val order = UUID.fromString("00000000-0000-4000-8000-0000000000b1")
        val other = UUID.fromString("00000000-0000-4000-8000-0000000000b2")
        val list = shopPickList(orders, read, inPeek = emptySet(), shop = "Amazon")
        // Kept from the order's line, before it had packages: its first package with a number gives it one.
        val byOrder = shopNumbering(list, mapOf(shopOrderKey("402-0000000-0000001") to order))
        assertEquals(listOf("402-0000000-0000001/SynthShip01/0" to order), byOrder.map { it.first.key to it.third })
        assertEquals("402-0000000-0000001", byOrder.single().second.order)
        // Kept from a package's line: that package, once it has a number; the lamp has none yet.
        val byPackage = shopNumbering(
            list,
            mapOf("402-0000000-0000001/SynthShip02/0" to order, "402-0000000-0000002/SynthShip03/0" to other),
        )
        assertEquals(listOf("402-0000000-0000001/SynthShip02/0" to order), byPackage.map { it.first.key to it.third })
        assertEquals(emptyList<Triple<ShopPick, ShopPickOrder, UUID>>(), shopNumbering(list, emptyMap()))
    }

    /**
     * A package in Peek already, its number added by hand or from another device, takes the place of the order kept for
     * it: after a new one of the order, and where only the order's own line was kept, once none of its other packages
     * waits for its number.
     */
    @Test
    fun aPackageInPeekAlreadyTakesTheKeptOrdersPlace() {
        val order = UUID.fromString("00000000-0000-4000-8000-0000000000b1")
        val kettle = "402-0000000-0000001/SynthShip01/0"
        val filters = "402-0000000-0000001/SynthShip02/0"
        val whole = shopOrderKey("402-0000000-0000001")
        val both = trackPages(orders).mapNotNull { read[it.key]?.number }.map(::shopNumber).toSet()
        fun numbered(
            kept: String, inPeek: Set<String>, from: List<ShopReaderOrder> = orders, pages: Map<String, ShopReaderParcel> = read,
            added: Map<String, ShopImport> = emptyMap(), joins: Set<String> = setOf(kettle, filters),
        ) = shopNumbering(shopPickList(from, pages, inPeek, "Amazon", added), mapOf(kept to order)) { pick, _ -> if (added[pick.key]?.order != null) null else pick.key in joins }
            .map { it.first.key to it.third }

        // Kept from the package's own line, or from the order's.
        assertEquals(listOf(kettle to order), numbered(kettle, both))
        assertEquals(listOf(filters to order), numbered(filters, both))
        assertEquals(listOf(kettle to order), numbered(whole, both))
        // A package of the order not in Peek yet comes first.
        assertEquals(listOf(filters to order), numbered(whole, setOf(shopNumber(read.getValue(kettle).number!!))))
        // Another package of the order without a number yet: the order's card may stand for that one, and stays. Kept
        // from the package's own line, it goes.
        val cord = ShopReaderPackage(order = "402-0000000-0000001", shipment = "SynthShip04", index = "0")
        val more = listOf(orders[0].copy(packages = orders[0].packages!! + cord)) + orders.drop(1)
        val pages = read + (cord.key to ShopReaderParcel(order = cord.order, shipment = cord.shipment, index = "0", stage = "ordered"))
        assertEquals(emptyList<Pair<String, UUID>>(), numbered(whole, both, more, pages))
        assertEquals(listOf(kettle to order), numbered(kettle, both, more, pages))
        // In Peek as an order of its own, or its Track page not read this time, that other package waits the same.
        val own = mapOf(cord.key to ShopImport(order = UUID.randomUUID().toString()))
        assertEquals(emptyList<Pair<String, UUID>>(), numbered(whole, both, more, pages, own))
        assertEquals(emptyList<Pair<String, UUID>>(), numbered(whole, both, more))
        // A parcel in Peek takes the order's place whether or not this read saw its number, and where the first one can't
        // take it, the next does.
        val here = mapOf(kettle to ShopImport(parcel = UUID.randomUUID().toString()))
        assertEquals(listOf(kettle to order), numbered(kettle, emptySet(), pages = read - kettle, added = here))
        assertEquals(listOf(kettle to order), numbered(whole, setOf(shopNumber(read.getValue(filters).number!!)), pages = read - kettle, added = here))
        assertEquals(listOf(filters to order), numbered(whole, both, joins = setOf(filters)))
        assertEquals(emptyList<Pair<String, UUID>>(), numbered(whole, both, joins = emptySet()))
        assertEquals(emptyList<Pair<String, UUID>>(), numbered(kettle, both, joins = setOf(filters)))
        // The first one, a parcel all the same, isn't waited for either where this read didn't see its number.
        assertEquals(
            listOf(filters to order),
            numbered(whole, setOf(shopNumber(read.getValue(filters).number!!)), pages = read - kettle, added = here, joins = setOf(filters)),
        )
    }

    @Test
    fun aReadAddsByItselfWhatIsOnItsWayOrNotShippedYetThatTheReaderWasntShown() {
        val list = shopPickList(orders, read, inPeek = emptySet(), shop = "Amazon")
        val filters = "402-0000000-0000001/SynthShip02/0"
        val lamp = "402-0000000-0000002/SynthShip03/0"
        // On its way, and not shipped yet, with their orders: never the delivered kettle, nor the e-book with nothing to send.
        val automatic = shopAutomatic(list, seen = emptySet())
        assertEquals(listOf(filters, lamp), automatic.map { it.first.key })
        assertEquals(listOf("402-0000000-0000001", "402-0000000-0000002"), automatic.map { it.second.order })
        // Never a line in Peek already.
        val inPeek = shopPickList(orders, read, inPeek = setOf(shopNumber("1Z999AA10123456784")), shop = "Amazon")
        assertEquals(listOf(lamp), shopAutomatic(inPeek, emptySet()).map { it.first.key })
        // Nor one the reader was shown and left out.
        assertEquals(listOf(lamp), shopAutomatic(list, setOf(filters)).map { it.first.key })
        // Nor the packages of an order whose own line the reader was shown before it shipped.
        assertEquals(listOf(lamp), shopAutomatic(list, setOf(shopOrderKey("402-0000000-0000001"))).map { it.first.key })
    }

    @Test
    fun aNotificationNamesThreeParcelsAddedAtMost() {
        assertEquals("Kettle", shopAddedNames(listOf("Kettle"), english))
        assertEquals("Kettle · Lamp · Tea", shopAddedNames(listOf("Kettle", "Lamp", "Tea"), english))
        assertEquals("Kettle · Lamp · Tea + 2 more", shopAddedNames(listOf("Kettle", "Lamp", "Tea", "Mug", "Rug"), english))
        assertEquals("Kettle · Lamp · Tea +2", shopAddedNames(listOf("Kettle", "Lamp", "Tea", "Mug", "Rug"), Localizer(AppLanguage.De)))
    }

    /**
     * A line added as a parcel Peek follows without the phone needs no Track page: it shows in Peek as the orders page
     * says. One the phone follows has its page opened, to move it on.
     */
    @Test
    fun aLineAddedAsAParcelPeekFollowsOpensNoTrackPage() {
        val boxes = trackPages(orders)
        val (kettle, filters) = boxes[0].key to boxes[1].key
        val byServer = UUID.randomUUID()
        val byPhone = UUID.randomUUID()
        val added = mapOf(
            kettle to ShopImport(parcel = byServer.toString()), filters to ShopImport(parcel = byPhone.toString()),
            boxes[2].key to ShopImport(order = UUID.randomUUID().toString()),
        )
        val settled = shopSettled(added, setOf(byPhone))
        assertEquals(setOf(kettle), settled)
        assertEquals(listOf("SynthShip02", "SynthShip03"), trackPages(orders, settled).map { it.shipment })

        val list = shopPickList(orders, read.filterKeys { it != kettle }, emptySet(), "Amazon", added)
        val line = list.picks.single { it.key == kettle }
        assertEquals(ShopPick.Kind.InPeek, line.kind)
        assertEquals("Livré le 9 décembre", line.status)
        assertNull(line.number)
    }

    /**
     * A package still to come, shipped or not, that only the phone could follow, the shop's own delivery or one without a
     * number, and not added yet, is asked for its share link; with one, it is on its way, and gives an order kept its parcel.
     */
    @Test
    fun aShareLinkIsAskedForAPackageOnlyThePhoneCouldFollow() {
        val parcel = { json: String -> ShopReaderAnswer.of(json)!!.parcel!! }
        val onItsWay = parcel(amazonDelivered.replace("\"stage\":\"delivered\",\"text\"", "\"stage\":\"in_transit\",\"text\""))
        val key = trackPages(orders)[0].key
        assertTrue(shopShares(onItsWay, key, "Amazon", emptySet(), emptyMap()))
        assertFalse(shopShares(onItsWay, key, "Amazon", setOf("TBA312345678901"), emptyMap()))
        assertFalse(shopShares(onItsWay, key, "Amazon", emptySet(), mapOf(key to ShopImport(parcel = UUID.randomUUID().toString()))))
        assertTrue(shopShares(onItsWay, key, "Amazon", emptySet(), mapOf(key to ShopImport(order = UUID.randomUUID().toString()))))
        assertFalse(shopShares(parcel(amazonDelivered), key, "Amazon", emptySet(), emptyMap()))
        assertFalse(shopShares(parcel(upsOutForDelivery), key, "Amazon", emptySet(), emptyMap()))
        assertTrue(shopShares(parcel(notShipped), key, "Amazon", emptySet(), emptyMap()))
        assertFalse(shopShares(parcel(amazonDelivered.replace("\"stage\":\"delivered\"", "\"stage\":\"returned\"")), key, "Amazon", emptySet(), emptyMap()))
        val shippedJson = notShipped.replace("\"stage\":\"registered\"", "\"stage\":\"in_transit\"")
        assertTrue(shopShares(parcel(shippedJson), key, "Amazon", emptySet(), emptyMap()))

        assertNull(ShopShared.of(null))
        assertNull(ShopShared.of("null"))
        assertEquals(ShopShared(null), ShopShared.of("""{"link":null}"""))
        assertEquals(ShopShared("https://amzn.eu/d/synthLink"), ShopShared.of("""{"link":"https://amzn.eu/d/synthLink"}"""))
        val script = shopReaderScript("(function(){})", "{}", "amazon.fr", share = true)
        assertTrue(script.contains(""",{"share":true})""") && script.contains("\"amazon.fr\""))

        val shareUrl = "https://www.amazon.fr/progress-tracker/package/share/?shareToken=synth-link&vt=SHARED_PACKAGE_TRACKING"
        val named = ShopLinkResponse(
            links = 1, unresolved = emptyList(),
            parcels = listOf(
                ShopLinkParcel(trackingNumber = "TBA312345678901", carrier = "amazon-logistics", confidence = ShopLinkParcelConfidence.High),
                ShopLinkParcel(trackingNumber = "synth-link", trackingUrl = shareUrl, carrier = "amazon-order", confidence = ShopLinkParcelConfidence.High),
            ),
        )
        assertEquals("synth-link", shopSharedParcel(named)?.trackingNumber)
        assertNull(shopSharedParcel(named.copy(parcels = named.parcels.take(1))))

        val lamp = trackPages(orders)[2].key
        val shipped = readings(amazonDelivered, upsOutForDelivery, shippedJson)
        assertEquals(ShopPick.Kind.NotShipped, shopPickList(orders, shipped, emptySet(), "Amazon").picks.single { it.key == lamp }.kind)
        val with = shopPickList(orders, shipped, emptySet(), "Amazon", shares = mapOf(lamp to "https://amzn.eu/d/synthLink"))
        val line = with.picks.single { it.key == lamp }
        assertEquals(ShopPick.Kind.OnTheWay, line.kind)
        assertEquals("https://amzn.eu/d/synthLink", line.share)
        val kept = UUID.randomUUID()
        assertEquals(listOf(lamp), shopNumbering(with, mapOf(shopOrderKey("402-0000000-0000002") to kept)).map { it.first.key })
    }

    @Test
    fun whatTheLinesBecameIsKeptByAccountAndSite() {
        val defaults = MemoryDefaults()
        val one = UUID.fromString("00000000-0000-4000-8000-000000000001")
        val two = UUID.fromString("00000000-0000-4000-8000-000000000002")
        val parcel = UUID.fromString("00000000-0000-4000-8000-0000000000c1")
        val order = UUID.fromString("00000000-0000-4000-8000-0000000000c2")
        val imports = ShopImports(defaults)
        imports.parcel(one, "amazon.fr", "a/b/0", parcel)
        imports.order(one, "amazon.fr", "c/", order)
        imports.order(one, "amazon.de", "d/", order)
        val kept = ShopImports(defaults).of(one, "amazon.fr")
        assertEquals(setOf("a/b/0", "c/"), kept.keys)
        assertEquals(parcel, kept.getValue("a/b/0").parcelId)
        assertNull(kept.getValue("a/b/0").orderId)
        assertEquals(order, kept.getValue("c/").orderId)
        assertEquals(setOf("d/"), imports.of(one, "amazon.de").keys)
        assertEquals(emptyMap<String, ShopImport>(), imports.of(two, "amazon.fr"))
        // A line added again keeps what it became last.
        imports.order(one, "amazon.fr", "a/b/0", order)
        assertEquals(ShopImport(order = order.toString()), imports.of(one, "amazon.fr").getValue("a/b/0"))
        // When its share link was given is kept with it.
        val given = Instant.parse("2026-12-20T10:00:00Z")
        imports.parcel(one, "temu.com", "e/f/", parcel, linkedAt = given)
        assertEquals(ShopImport(parcel = parcel.toString(), linkedAt = given), ShopImports(defaults).of(one, "temu.com").getValue("e/f/"))
        // And when a read last asked for one in vain.
        imports.parcel(one, "temu.com", "e/f/", parcel, linkedAt = given, triedAt = given.plusSeconds(60))
        assertEquals(
            ShopImport(parcel = parcel.toString(), linkedAt = given, triedAt = given.plusSeconds(60)),
            ShopImports(defaults).of(one, "temu.com").getValue("e/f/"),
        )
        // What can't be read is nothing.
        defaults.set("{\"amazon.fr\":", forKey = "sdt.shopImports.v1.$two")
        assertEquals(emptyMap<String, ShopImport>(), imports.of(two, "amazon.fr"))
    }

    @Test
    fun theLinesShownAreKeptByAccountAndSiteTheLatestFiveHundred() {
        val defaults = MemoryDefaults()
        val one = UUID.fromString("00000000-0000-4000-8000-000000000001")
        val two = UUID.fromString("00000000-0000-4000-8000-000000000002")
        val imports = ShopImports(defaults)
        imports.saw(one, "amazon.fr", listOf("a/b/0", "c/"))
        imports.saw(one, "amazon.fr", listOf("c/", "e/f/0"))
        imports.saw(one, "amazon.de", listOf("d/"))
        assertEquals(setOf("a/b/0", "c/", "e/f/0"), ShopImports(defaults).seen(one, "amazon.fr"))
        assertEquals(setOf("d/"), imports.seen(one, "amazon.de"))
        assertEquals(emptySet<String>(), imports.seen(two, "amazon.fr"))
        imports.saw(two, "amazon.fr", (1..510).map { "$it/" })
        val kept = imports.seen(two, "amazon.fr")
        assertEquals(500, kept.size)
        assertFalse("10/" in kept)
        assertTrue("11/" in kept && "510/" in kept)
        // What can't be read is nothing.
        defaults.set("{\"amazon.fr\":", forKey = "sdt.shopImportsSeen.v1.$one")
        assertEquals(emptySet<String>(), imports.seen(one, "amazon.fr"))
    }

    @Test
    fun theLinesANotificationToldOfAreKeptApartFromThoseShown() {
        val defaults = MemoryDefaults()
        val one = UUID.fromString("00000000-0000-4000-8000-000000000001")
        val imports = ShopImports(defaults)
        imports.saw(one, "amazon.fr", listOf("a/"))
        imports.tell(one, "amazon.fr", listOf("b/", "c/"))
        imports.tell(one, "amazon.fr", listOf("c/", "d/"))
        assertEquals(setOf("b/", "c/", "d/"), ShopImports(defaults).told(one, "amazon.fr"))
        assertEquals(setOf("a/"), imports.seen(one, "amazon.fr"))
        assertEquals(emptySet<String>(), imports.told(one, "amazon.de"))
    }

    /** A package of a made-up order [n], the newest first. */
    private fun box(n: Int, delivered: Boolean = false, status: String? = null): ShopReaderPackage {
        val order = "402-0000000-%07d".format(n)
        return ShopReaderPackage(
            order = order, shipment = "S$n", index = "0",
            track = "https://www.amazon.fr/progress-tracker/package?orderId=$order&shipmentId=S$n&packageIndex=0",
            status = status ?: if (delivered) "Livré le 9 décembre" else "Arrive jeudi", stage = if (delivered) "delivered" else null,
        )
    }

    private fun listing(vararg boxes: ShopReaderPackage) = boxes.map { ShopReaderOrder(order = it.order, packages = listOf(it)) }

    private fun listing(boxes: List<ShopReaderPackage>) = listing(*boxes.toTypedArray())

    private fun shared(stage: TrackingStage, deliveryCarrier: CarrierId? = null): Parcel {
        val id = UUID.randomUUID()
        return makeParcel(id = id, trackingNumber = "SYNTHSHARETOKEN${id.toString().take(8)}", events = listOf(event(id, stage, "2026-12-14T10:00:00Z")))
            .copy(carrier = CarrierId.AmazonOrder, shop = ParcelShop(site = "amazon.fr"), carrierData = CarrierData(deliveryCarrier = deliveryCarrier))
    }

    private val now = Instant.ofEpochSecond(1_797_325_200)

    private fun List<ShopReaderPackage>.shipments() = map { it.shipment }

    /** Amazon's first read: every package it lists is new; the pages of those the orders page says were delivered wait until the list shows. */
    @Test
    fun aFirstReadOfAmazonOpensThePackagesStillToComeFirst() {
        val boxes = (1..14).map { box(it, delivered = it % 2 == 0) }
        val plan = trackPlan(listing(boxes + boxes[0]), now = now)
        assertEquals(listOf("S1", "S3", "S5", "S7", "S9", "S11", "S13"), plan.open.shipments())
        assertEquals("Ten pages at most, both together", listOf("S2", "S4", "S6"), plan.later.shipments())
        assertEquals(ShopTrackPlan(plan.open, plan.later), plan)
        // A read given up before it came to them leaves them to the next, which opens them after what is new; one it had no
        // page left for stays closed.
        val last = ShopReadKept(now, listing(boxes), emptyMap(), pages = emptyMap(), later = listOf(box(4).key, box(6).key))
        val next = trackPlan(listing(listOf(box(15)) + boxes), last, now = now)
        assertEquals(listOf("S15", "S1", "S3", "S5", "S7", "S9", "S11", "S13"), next.open.shipments())
        assertEquals(listOf("S4", "S6"), next.later.shipments())
        assertEquals(emptyList<String>(), next.over)
        // Those that find no room in this read either stay the next one's.
        val full = trackPlan(listing(boxes), last.copy(later = listOf(2, 4, 6, 8, 10).map { box(it).key }), now = now)
        assertEquals(listOf("S2", "S4", "S6"), full.later.shipments())
        assertEquals(listOf(box(8).key, box(10).key), full.over)
    }

    /**
     * The page of a package that goes back to the shop tells nothing more: it is opened only where an order waits for its
     * number, or for a parcel deleted from Peek. A parcel in Peek the server knows goes back isn't opened again.
     */
    @Test
    fun aPackageThatGoesBackToAmazonKeepsItsTrackPageClosed() {
        val back = box(1).copy(returned = "under_way")
        val over = box(2, delivered = true).copy(returned = "back")
        val stays = box(3).copy(stays = true)
        val all = listing(back, over, stays)
        val plan = trackPlan(all, now = now)
        assertEquals(listOf("S3"), plan.open.shipments())
        assertEquals(emptyList<ShopReaderPackage>(), plan.later)
        assertEquals(2, plan.skipped)
        val waiting = ParcelOrder(id = UUID.randomUUID(), label = "Lampe", createdAt = "2026-12-12T10:00:00Z", shopOrder = over.order)
        assertEquals(listOf("S2", "S3"), trackPlan(all, waiting = listOf(waiting), now = now).open.shipments())
        assertEquals(listOf("S1"), trackPlan(all, gone = setOf(back.key), now = now).later.shipments())

        // In Peek, one whose return the server hasn't heard of is read as before; one it has isn't.
        fun open(parcel: Parcel, phone: Boolean) = trackPlan(
            listing(stays), added = mapOf(stays.key to ShopImport(parcel = parcel.id.toString())),
            shared = if (phone || !parcel.readsShopPage) emptySet() else setOf(stays.key),
            phone = if (phone) setOf(parcel.id) else emptySet(), parcels = listOf(parcel), now = now,
        ).open.shipments()
        val parcel = shared(TrackingStage.InTransit)
        assertEquals(listOf("S3"), open(parcel, phone = true))
        assertEquals(listOf("S3"), open(parcel, phone = false))
        val returning = parcel.copy(shop = ParcelShop(site = "amazon.fr", returned = ShopReturn.UnderWay))
        assertEquals(emptyList<String>(), open(returning, phone = true))
        assertEquals(emptyList<String>(), open(returning, phone = false))
    }

    /**
     * What the orders pages say of a return goes to the server once, for the parcels in Peek added from that site: that it
     * has started, that the shop has the parcel back, or that it was called off, once the box says the package stays.
     */
    @Test
    fun theOrdersPageTellsOfTheReturnsOfTheParcelsInPeek() {
        fun told(returned: String?, stays: Boolean? = null, known: ShopReturn? = null, site: String = "amazon.fr"): List<ShopReturnReading> {
            val box = box(1, delivered = returned == null).copy(returned = returned, returnText = returned?.let { "Retour lancé" }, stays = stays)
            val parcel = shared(TrackingStage.Delivered).copy(shop = ParcelShop(site = "amazon.fr", returned = known))
            val told = shopReturns(
                listing(box, box, box(2)), mapOf(box.key to ShopImport(parcel = parcel.id.toString())),
                listOf(parcel, shared(TrackingStage.InTransit)), site,
            )
            assertTrue(told.all { it.parcel == parcel.id })
            return told.map { it.reading }
        }
        val started = listOf(ShopReturnReading(state = ShopReturn.UnderWay, text = "Retour lancé"))
        val over = listOf(ShopReturnReading(state = ShopReturn.Back, text = "Retour lancé"))
        val none = emptyList<ShopReturnReading>()
        assertEquals(started, told("under_way"))
        assertEquals("The server knows", none, told("under_way", known = ShopReturn.UnderWay))
        assertEquals("The shop has it: that is the end", none, told("under_way", known = ShopReturn.Back))
        assertEquals(over, told("back"))
        assertEquals(over, told("back", known = ShopReturn.UnderWay))
        assertEquals(none, told("back", known = ShopReturn.Back))
        // Money back with nothing sent back is no return; it ends one under way.
        assertEquals(none, told("refunded"))
        assertEquals(over, told("refunded", known = ShopReturn.UnderWay))
        // A box that says nothing of a return may say it in words Peek doesn't know: only one that stays calls it off.
        assertEquals(none, told(null, known = ShopReturn.UnderWay))
        assertEquals(listOf(ShopReturnReading(state = ShopReturn.CalledOff)), told(null, stays = true, known = ShopReturn.UnderWay))
        assertEquals(none, told(null, stays = true))
        assertEquals(none, told(null, stays = true, known = ShopReturn.Back))
        assertEquals("What a later reader may say", none, told("swapped"))
        assertEquals("Another site's parcel", none, told("under_way", site = "amazon.de"))
        // A line that is no parcel in Peek, or whose parcel was deleted, tells nothing.
        val box = box(1).copy(returned = "under_way")
        val id = UUID.randomUUID().toString()
        assertEquals(emptyList<ShopParcelReturn>(), shopReturns(listing(box), emptyMap(), listOf(shared(TrackingStage.Delivered)), "amazon.fr"))
        assertEquals(emptyList<ShopParcelReturn>(), shopReturns(listing(box), mapOf(box.key to ShopImport(parcel = id)), emptyList(), "amazon.fr"))
        assertEquals(emptyList<ShopParcelReturn>(), shopReturns(listing(box), mapOf(box.key to ShopImport(order = id)), emptyList(), "amazon.fr"))
    }

    /**
     * A package that goes back to the shop is never ticked nor added by itself: with a number, it is with the delivered ones
     * under the shop's words; without, there is nothing to track.
     */
    @Test
    fun aPackageThatGoesBackIsListedWithTheDelivered() {
        val words = "Remboursement à réception de l’article"
        val box = box(1).copy(returned = "under_way", returnText = words)
        val other = box(2).copy(returned = "back")
        val moving = ShopReaderParcel(
            order = box.order, shipment = "S1", index = "0", stage = "in_transit", text = "Arrive jeudi", number = "1Z999AA10123456784", carrier = "UPS",
        )
        val list = shopPickList(
            listing(box, other), mapOf(box.key to moving, other.key to ShopReaderParcel(stage = "returned", text = "Retourné")), emptySet(), "Amazon",
        )
        assertTrue(list.onTheWay.isEmpty())
        val picks = list.delivered.flatMap { it.picks }
        assertEquals(listOf(ShopPick.Kind.Delivered, ShopPick.Kind.Nothing), picks.map { it.kind })
        assertEquals(listOf(TrackingStage.Delivered, TrackingStage.Delivered), picks.map { it.stage })
        assertEquals("Going back says nothing of its having arrived", listOf(false, false), picks.map { it.arrived })
        // One that arrived before it went back did, by its Track page, or by the orders page where that one says no stage.
        for ((page, orders) in listOf("delivered" to null, null to "delivered")) {
            val back = shopPickList(listing(box.copy(stage = orders)), mapOf(box.key to moving.copy(stage = page)), emptySet(), "Amazon")
            assertEquals(listOf(true), back.delivered.flatMap { it.picks }.map { it.arrived })
        }
        assertEquals(listOf(words, "Retourné"), picks.map { it.status })
        assertTrue(shopAutomatic(list, emptySet()).isEmpty())
        // Its Track page alone may say so, where the orders page is in words Peek doesn't know.
        val third = box(3)
        val said = ShopReaderParcel(stage = "returned", text = "Retourné", number = "1Z999AA10123456784", carrier = "UPS")
        assertEquals(
            listOf(ShopPick.Kind.Delivered to false),
            shopPickList(listing(third), mapOf(third.key to said), emptySet(), "Amazon").delivered.flatMap { it.picks }.map { it.kind to it.arrived },
        )
        // The orders page alone may say that one arrived: it is listed with its number, as delivered, and none without one is
        // still to come. A Track page that says another stage is believed over it.
        val over = box(5).copy(stage = "delivered", status = "Completed")
        fun listed(reading: ShopReaderParcel) = shopPickList(listing(over), mapOf(over.key to reading), emptySet(), "AliExpress")
        val quiet = ShopReaderParcel(text = "Arrived at destination", number = "RB000000001CN", carrier = "Swiss Post")
        assertEquals(listOf(ShopPick.Kind.Delivered to true), listed(quiet).delivered.flatMap { it.picks }.map { it.kind to it.arrived })
        assertTrue(shopAutomatic(listed(quiet), emptySet()).isEmpty())
        assertEquals(listOf(ShopPick.Kind.Nothing), listed(quiet.copy(number = null)).delivered.flatMap { it.picks }.map { it.kind })
        assertEquals(listOf(ShopPick.Kind.OnTheWay), listed(quiet.copy(stage = "in_transit")).onTheWay.flatMap { it.picks }.map { it.kind })
        // Money back alone doesn't say where the package is: it is listed, added and read as any other, under its own words.
        val refunded = box(4).copy(returned = "refunded", returnText = "Remboursement effectué")
        assertEquals(listOf("S4"), trackPlan(listing(refunded), now = now).open.shipments())
        val paid = shopPickList(listing(refunded), mapOf(refunded.key to moving), emptySet(), "Amazon")
        assertEquals(listOf(ShopPick.Kind.OnTheWay to "Arrive jeudi"), paid.onTheWay.flatMap { it.picks }.map { it.kind to it.status })
        assertEquals(1, shopAutomatic(paid, emptySet()).size)
        // In Peek, its line says what the shop says, its page unread.
        val mine = shopPickList(listing(box), emptyMap(), emptySet(), "Amazon", added = mapOf(box.key to ShopImport(parcel = UUID.randomUUID().toString())))
        val line = (mine.onTheWay + mine.delivered).first().picks.first()
        assertEquals(ShopPick.Kind.InPeek, line.kind)
        assertEquals(words, line.status)
        assertEquals(TrackingStage.Delivered, line.stage)
    }

    /**
     * A later one opens no page of a package the last read saw delivered, nor of one it listed and never opened that is
     * delivered now, unless an order in Peek waits for its number; a page that told nothing waits, or for a delivered
     * package stays closed, until the orders page says something else.
     */
    @Test
    fun aLaterReadOfAmazonLeavesTheDeliveredPackagesClosed() {
        val read = box(1, delivered = true)
        val unread = box(2, delivered = true)
        val quiet = box(3)
        val stuck = box(4, delivered = true)
        val new = box(5)
        val awaited = box(6, delivered = true)
        val said = ShopReaderParcel(order = read.order, shipment = "S1", index = "0", stage = "delivered", number = "TBA312345678901")
        val last = ShopReadKept(
            now, listing(read, unread, quiet, stuck, awaited), mapOf(read.key to said),
            pages = mapOf(
                read.key to ShopPageSeen(at = now), quiet.key to ShopPageSeen(at = now, missed = "Arrive jeudi"),
                stuck.key to ShopPageSeen(at = now, missed = "Livré le 9 décembre"),
            ),
        )
        val waiting = ParcelOrder(id = UUID.randomUUID(), label = "Lampe", createdAt = "2026-12-12T10:00:00Z", shopOrder = awaited.order)
        val all = listing(read, unread, quiet, stuck, new, awaited)
        val soon = now.plusSeconds(600)
        val plan = trackPlan(all, last, waiting = listOf(waiting), now = soon)
        assertEquals(listOf("S5", "S6"), plan.open.shipments())
        assertEquals(mapOf(read.key to said), plan.known)
        assertEquals(4, plan.skipped)
        // The order is kept from its own line: the same.
        val line = mapOf(shopOrderKey(awaited.order) to ShopImport(order = waiting.id.toString()))
        val numberless = waiting.copy(shopOrder = null)
        assertEquals(listOf("S5", "S6"), trackPlan(all, last, line, waiting = listOf(numberless), now = soon).open.shipments())
        assertEquals(listOf("S5"), trackPlan(all, last, line, now = soon).open.shipments())
        // Three hours later the page that told nothing is tried again; a new status line does it at once.
        assertEquals(listOf("S3", "S5"), trackPlan(all, last, now = now.plus(SHOP_PAGE_AGAIN)).open.shipments())
        assertEquals(listOf("S3"), trackPlan(listing(box(3, status = "Arrive demain")), last, now = soon).open.shipments())
    }

    /**
     * A delivered package the last read left closed, its parcel being in Peek, has its page opened once that parcel is
     * deleted, so that the list can offer it again; the list kept from that read can't.
     */
    @Test
    fun aDeliveredPackageDeletedFromPeekHasItsPageReadOnce() {
        val mine = box(1, delivered = true)
        val other = box(2, delivered = true)
        val all = listing(mine, other)
        val last = ShopReadKept(now, all, emptyMap(), pages = emptyMap())
        val soon = now.plusSeconds(600)
        assertEquals(ShopTrackPlan(emptyList(), skipped = 2), trackPlan(all, last, now = soon))
        assertEquals(listOf("S1"), trackPlan(all, last, gone = setOf(mine.key), now = soon).later.shipments())
        assertTrue(last.misses(setOf(mine.key), "Amazon"))
        assertFalse(last.misses(emptySet(), "Amazon"))
        assertFalse("Not on the list", last.misses(setOf(box(3).key), "Amazon"))
        // The next read opened the page, or found it told nothing: it isn't opened again.
        val said = ShopReaderParcel(order = mine.order, shipment = "S1", index = "0", stage = "delivered", number = "1Z999AA10123456784", carrier = "UPS")
        val next = ShopReadKept(soon, all, mapOf(mine.key to said), pages = mapOf(mine.key to ShopPageSeen(at = soon)), gone = setOf(mine.key))
        assertEquals(emptyList<String>(), trackPlan(all, next, gone = setOf(mine.key), now = soon).later.shipments())
        assertFalse(next.misses(setOf(mine.key), "Amazon"))
        assertFalse(last.copy(gone = setOf(mine.key)).misses(setOf(mine.key), "Amazon"))
        // One still to come that only the phone could follow needs its share link, which a read of a parcel in Peek doesn't ask for.
        val coming = box(4)
        val moving = ShopReaderParcel(order = coming.order, shipment = "S4", index = "0", stage = "in_transit", number = "TBA312345678901", carrier = "Amazon")
        val listed = ShopReadKept(now, listing(coming), mapOf(coming.key to moving))
        assertTrue(listed.misses(setOf(coming.key), "Amazon"))
        assertFalse(listed.copy(shares = mapOf(coming.key to "https://amzn.eu/d/synth")).misses(setOf(coming.key), "Amazon"))
    }

    /**
     * An open parcel the server follows by its share link: its page is opened where it never was, once the server or the
     * orders page has a stage the page didn't, three hours after the last time, and at each read while the outside
     * carrier's number is missing. One only the phone follows, at each read.
     */
    @Test
    fun anOpenParcelsTrackPageIsOpenedForWhatTheServerCantSee() {
        val seen = ShopPageSeen(at = now.minusSeconds(600), stages = listOf("in_transit"))
        fun due(seen: ShopPageSeen?, parcel: Parcel?, box: ShopReaderPackage = box(1), followed: Boolean = true, at: Instant = now) =
            shopPageDue(box, seen, parcel, followed, at)
        val moving = shared(TrackingStage.InTransit)
        assertFalse(due(seen, moving))
        assertFalse(due(seen, shared(TrackingStage.InTransit, CarrierId.AmazonLogistics)))
        assertTrue(due(null, moving))
        assertTrue(due(ShopPageSeen(track = "https://www.amazon.fr/"), moving))
        assertTrue(due(seen, shared(TrackingStage.OutForDelivery)))
        assertTrue(due(seen, moving, box(1, delivered = true)))
        assertFalse(due(seen, moving, at = now.plus(SHOP_PAGE_AGAIN).minusSeconds(601)))
        assertTrue(due(seen, moving, at = now.plus(SHOP_PAGE_AGAIN).minusSeconds(600)))
        assertTrue("The clock was set back", due(seen, moving, at = now.minusSeconds(3600)))
        assertTrue(due(seen, shared(TrackingStage.InTransit, CarrierId.LaPoste)))
        assertTrue(due(seen, moving, followed = false))
        // A page that told nothing waits, whoever follows the parcel.
        val quiet = seen.copy(missed = "Arrive jeudi")
        assertFalse(due(quiet, shared(TrackingStage.InTransit, CarrierId.LaPoste)))
        assertFalse(due(quiet, moving, followed = false))
        assertTrue(due(quiet, moving, box(1, status = "Arrive demain")))
    }

    /**
     * A page that didn't load is tried again at the next read, an open parcel's after the others; that of a delivered
     * package three hours later. So is one that told nothing of a delivered package whose number an order waits for.
     */
    @Test
    fun aPageThatDidntLoadIsTriedAgain() {
        val soon = now.plusSeconds(600)
        val later = now.plus(SHOP_PAGE_AGAIN)
        val first = box(1)
        val second = box(2)
        val over = box(3, delivered = true)
        val new = box(4)
        val stuck = box(5, delivered = true)
        val all = listing(first, second, over, new, stuck)
        val open = listOf(first, second).associateWith { shared(TrackingStage.InTransit) }
        val parcels = open.values.toList()
        val added = open.entries.associate { (box, parcel) -> box.key to ShopImport(parcel = parcel.id.toString()) }
        fun plan(last: ShopReadKept?, at: Instant, waiting: List<ParcelOrder> = emptyList()) =
            trackPlan(all, last, added, added.keys, parcels = parcels, waiting = waiting, now = at)
        val opened = plan(null, now)
        assertEquals(listOf("S1", "S2", "S4"), opened.open.shipments())
        assertEquals(listOf("S3", "S5"), opened.later.shipments())
        val pages = shopPagesSeen(
            all, opened, mapOf(second.key to ShopReaderParcel(stage = "in_transit"), stuck.key to null), null, added, parcels, now,
            failed = setOf(first.key, over.key, new.key),
        )
        assertEquals(ShopPageSeen(first.track, now), pages[first.key])
        assertEquals(setOf(first.key, over.key, new.key), pages.filterValues { it.failed }.keys)
        assertEquals(listOf("S1", "S4"), plan(ShopReadKept(now, all, emptyMap(), pages = pages), soon).open.shipments())
        // The other open parcel's turn has come: it goes before the one that didn't load.
        val turned = pages + (second.key to pages.getValue(second.key).copy(at = now.minus(SHOP_PAGE_AGAIN)))
        val last = ShopReadKept(now, all, emptyMap(), pages = turned)
        assertEquals(listOf("S2", "S1", "S4"), plan(last, soon).open.shipments())
        assertEquals(emptyList<ShopReaderPackage>(), plan(last, soon).later)
        plan(last, later).let { assertEquals(listOf("S2", "S1", "S4") to listOf("S3"), it.open.shipments() to it.later.shipments()) }
        val waiting = listOf(ParcelOrder(id = UUID.randomUUID(), label = "Lampe", createdAt = "2026-12-12T10:00:00Z", shopOrder = stuck.order))
        assertEquals(listOf("S2", "S1", "S4"), plan(last, soon, waiting).open.shipments())
        plan(last, later, waiting).let { assertEquals(listOf("S2", "S1", "S4", "S5") to listOf("S3"), it.open.shipments() to it.later.shipments()) }
    }

    /**
     * The open parcels in Peek take the slots first, the one read longest ago before the others, those the orders pages
     * no longer list by the link kept of their page; three slots stay for the packages not in Peek that wait. A parcel the
     * server follows by its number, and one that has arrived, take none.
     */
    @Test
    fun theOpenParcelsInPeekTakeTheSlotsFirst() {
        val mine = (1..9).map { box(it) }
        val old = listOf(box(21), box(22))
        val new = (10..14).map { box(it) }
        val numbered = box(15)
        val arrived = box(16, delivered = true)
        val open = (mine + old).associateWith { shared(TrackingStage.InTransit) }
        val phone = shared(TrackingStage.Delivered)
        val parcels = open.values + phone
        val added = open.entries.associate { (box, parcel) -> box.key to ShopImport(parcel = parcel.id.toString()) } +
            mapOf(numbered.key to ShopImport(parcel = UUID.randomUUID().toString()), arrived.key to ShopImport(parcel = phone.id.toString()))
        val followed = (mine + old).map { it.key }.toSet()
        // S21 was listed at the last read; S22's link was kept at an earlier one; S9 was read longest ago.
        val pages = mine.mapIndexed { index, box ->
            box.key to ShopPageSeen(box.track, now.minusSeconds(86_400L + index * 60), listOf("in_transit"))
        }.toMap() + (old[1].key to ShopPageSeen(old[1].track, now.minusSeconds(90_000)))
        val last = ShopReadKept(now, listing(old[0]), emptyMap(), pages = pages)
        val listed = listing(new + mine + numbered + arrived)
        val plan = trackPlan(listed, last, added, followed, setOf(phone.id), parcels, now = now)
        assertEquals(listOf("S21", "S22", "S9", "S8", "S7", "S6", "S5", "S10", "S11", "S12"), plan.open.shipments())
        assertEquals(old.map { it.key to it.track }, plan.unlisted.map { it.key to it.track })
        assertEquals(1, plan.skipped)
        // Without new packages, the open parcels take every slot.
        assertEquals(MOST_TRACK_PAGES, trackPlan(listing(mine), last, added, followed, parcels = parcels, now = now).open.size)
        // What is kept for the next read: the links of the open parcels, listed or not.
        val kept = shopPagesSeen(
            listed, plan, mapOf(old[0].key to ShopReaderParcel(stage = "out_for_delivery"), new[0].key to null), last, added, parcels, now,
        )
        assertEquals(ShopPageSeen(old[0].track, now, listOf("out_for_delivery", "in_transit")), kept[old[0].key])
        assertEquals(pages[old[1].key], kept[old[1].key])
        assertEquals(ShopPageSeen(new[0].track, now, emptyList(), missed = "Arrive jeudi"), kept[new[0].key])
        assertNull(kept[new[1].key])
    }

    /** The next orders page stays closed where the pages read join the last read's list and nothing past them waits: for a day after a read of all of them. */
    @Test
    fun aLaterReadStopsAtTheOrdersPageThatJoinsTheLastList() {
        val boxes = (1..4).map { box(it, delivered = it > 2) }
        val ebook = ShopReaderOrder(order = "D01-0000000-0000003", packages = emptyList(), nothing = true)
        val last = ShopReadKept(now, listing(boxes) + ebook, emptyMap(), wholeAt = now.minusSeconds(3600))
        val page = listing(box(9), boxes[0], boxes[1])
        assertEquals(last.orders.takeLast(3), shopOlder(page, last, emptyMap(), now))
        assertNull(shopOlder(page, null, emptyMap(), now))
        assertNull("It doesn't join the last list", shopOlder(listing(box(9)), last, emptyMap(), now))
        assertNull(shopOlder(page, last, emptyMap(), now.plus(SHOP_WHOLE_LIST_AGE)))
        // An order past the page that waits: a package on its way not in Peek, or one not shipped yet.
        val first = listing(box(9), boxes[0])
        assertNull(shopOlder(first, last, emptyMap(), now))
        val id = UUID.randomUUID().toString()
        assertEquals(4, shopOlder(first, last, mapOf(boxes[1].key to ShopImport(parcel = id)), now)?.size)
        assertNull(shopOlder(first, last, mapOf(boxes[1].key to ShopImport(order = id)), now))
        val unshipped = ShopReaderOrder(order = "402-0000000-0000099", packages = emptyList(), nothing = false)
        assertNull(shopOlder(page, last.copy(orders = last.orders + unshipped), emptyMap(), now))
        assertNull(shopOlder(page, last.copy(wholeAt = null), emptyMap(), now))
    }

    @Test
    fun aSiteWaitsForTheAppInFrontUntilItIsAddedOrForgottenAndMovesWithTheAccount() {
        val defaults = MemoryDefaults()
        val one = UUID.fromString("00000000-0000-4000-8000-000000000001")
        val two = UUID.fromString("00000000-0000-4000-8000-000000000002")
        val imports = ShopImports(defaults)
        assertFalse(imports.waitsForFront(one, "amazon.fr"))
        for (site in listOf("amazon.fr", "amazon.fr", "amazon.de", "amazon.it")) imports.waitForFront(one, site, true)
        assertTrue(ShopImports(defaults).waitsForFront(one, "amazon.fr"))
        assertFalse(imports.waitsForFront(two, "amazon.fr"))
        imports.waitForFront(one, "amazon.fr", false)
        assertFalse(imports.waitsForFront(one, "amazon.fr"))
        assertTrue(imports.waitsForFront(one, "amazon.de"))

        // A guest's join the account's.
        imports.waitForFront(two, "amazon.es", true)
        imports.handOver(one, two)
        assertEquals(listOf("amazon.de", "amazon.es", "amazon.it"), listOf("amazon.de", "amazon.es", "amazon.fr", "amazon.it").filter { imports.waitsForFront(two, it) })
        assertFalse(imports.waitsForFront(one, "amazon.de"))

        // A site disconnected has nothing left to add; what can't be read is none.
        imports.forget(two, "amazon.de")
        assertFalse(imports.waitsForFront(two, "amazon.de"))
        assertTrue(imports.waitsForFront(two, "amazon.it"))
        defaults.set("[\"amazon.it", forKey = "sdt.shopImportsWaiting.v1.$two")
        assertFalse(imports.waitsForFront(two, "amazon.it"))
    }

    @Test
    fun whatAReadDescribedAndFoundIsKeptBySiteUntilItIsForgottenAndMovesWithTheAccount() {
        val defaults = MemoryDefaults()
        val one = UUID.fromString("00000000-0000-4000-8000-000000000001")
        val two = UUID.fromString("00000000-0000-4000-8000-000000000002")
        val imports = ShopImports(defaults)
        imports.describe(one, "amazon.fr", "a/b/0")
        imports.describe(one, "amazon.fr", "a/b/0")
        imports.describe(one, "amazon.de", "c/")
        assertEquals(setOf("a/b/0"), ShopImports(defaults).described(one, "amazon.fr"))
        assertEquals(emptySet<String>(), imports.described(two, "amazon.fr"))

        val found = ShopReadKept(
            readAt = Instant.ofEpochSecond(1_797_000_000, 123_456_789),
            orders = orders,
            readings = mapOf("402-0000000-0000001/SynthShip01/0" to read.values.first()),
            shares = mapOf("402-0000000-0000002/SynthShip03/0" to "https://www.amazon.fr/progress-tracker/package/share/synth"),
            pages = mapOf("402-0000000-0000001/SynthShip01/0" to ShopPageSeen("https://www.amazon.fr/", now, listOf("delivered"), missed = null)),
            wholeAt = now,
        )
        imports.keep(one, "amazon.fr", found)
        assertEquals(found, ShopImports(defaults).kept(one, "amazon.fr"))
        assertNull(imports.kept(one, "amazon.de"))
        assertNull(imports.kept(two, "amazon.fr"))

        // A guest's join the account's, the account's own kept where both have one.
        val mine = ShopReadKept(Instant.ofEpochSecond(1_797_100_000), emptyList(), emptyMap())
        imports.keep(two, "amazon.fr", mine)
        imports.keep(one, "amazon.it", found)
        imports.handOver(one, two)
        assertEquals(mine, imports.kept(two, "amazon.fr"))
        assertEquals(found, imports.kept(two, "amazon.it"))
        assertEquals(setOf("a/b/0"), imports.described(two, "amazon.fr"))
        assertEquals(setOf("c/"), imports.described(two, "amazon.de"))
        assertNull(imports.kept(one, "amazon.it"))
        assertEquals(emptySet<String>(), imports.described(one, "amazon.fr"))

        // Disconnecting a site forgets what its last read found, not what was described.
        imports.forget(two, "amazon.fr")
        assertNull(imports.kept(two, "amazon.fr"))
        assertEquals(found, imports.kept(two, "amazon.it"))
        assertEquals(setOf("a/b/0"), imports.described(two, "amazon.fr"))
        // One an earlier version kept, without the pages, is read too.
        defaults.set("""{"amazon.fr":{"readAt":"2026-12-14T10:00:00Z","orders":[],"readings":{},"shares":{}}}""", forKey = "sdt.shopReadKept.v1.$two")
        assertEquals(ShopReadKept(Instant.parse("2026-12-14T10:00:00Z"), emptyList(), emptyMap()), imports.kept(two, "amazon.fr"))
        // What can't be read is nothing.
        defaults.set("{\"amazon.fr\":", forKey = "sdt.shopReadKept.v1.$two")
        assertNull(imports.kept(two, "amazon.it"))
    }

    /** A site is read every 6 hours in the background while an order kept for its number is 14 days old at most, or a parcel only the phone follows is on its way. */
    @Test
    fun aSiteWaitsWhileAnOrderKeptIsRecentOrThePhoneFollowsAParcel() {
        val today = LocalDate.parse("2026-12-14")
        assertFalse(shopSiteWaits(emptyList(), phoneFollows = false, today))
        assertTrue(shopSiteWaits(emptyList(), phoneFollows = true, today))
        assertTrue(shopSiteWaits(listOf(LocalDate.parse("2026-11-30")), phoneFollows = false, today))
        assertFalse(shopSiteWaits(listOf(LocalDate.parse("2026-11-29")), phoneFollows = false, today))
        // An order of an unknown day waits.
        assertTrue(shopSiteWaits(listOf(LocalDate.parse("2026-01-01"), null), phoneFollows = false, today))
        // So does a parcel waiting for its carrier's number.
        assertTrue(shopSiteWaits(emptyList(), phoneFollows = false, today, numberWaits = true))
    }

    /**
     * A parcel added by Amazon's share link that the share page says an outside carrier has, with no number yet, waits
     * for it: a read opens its Track page again, and gives the server the number it shows.
     */
    @Test
    fun aParcelAddedByItsShareLinkWaitsForTheOutsideCarriersNumber() {
        val id = UUID.fromString("00000000-0000-4000-8000-0000000000a1")
        fun parcel(data: CarrierData, carrier: CarrierId = CarrierId.AmazonOrder, shop: ParcelShop? = ParcelShop(site = "amazon.fr")) =
            makeParcel(id, events = listOf(event(id, TrackingStage.InTransit, "2026-12-14T10:00:00Z")))
                .copy(carrier = carrier, shop = shop, carrierData = data)
        val colisPrive = CarrierData(deliveryCarrier = CarrierId.ColisPrive)
        val waits = parcel(colisPrive)
        assertTrue(waits.waitsForShopNumber)
        assertFalse(parcel(colisPrive.copy(deliveryTrackingNumber = "12345678901234567")).waitsForShopNumber)
        assertFalse(parcel(colisPrive.copy(originalCarrier = CarrierId.AmazonOrder)).waitsForShopNumber)
        assertFalse(parcel(CarrierData(deliveryCarrier = CarrierId.AmazonLogistics)).waitsForShopNumber)
        assertFalse(parcel(CarrierData()).waitsForShopNumber)
        assertFalse(parcel(colisPrive, shop = null).waitsForShopNumber)
        assertFalse(parcel(colisPrive, carrier = CarrierId.ColisPrive).waitsForShopNumber)

        val lamp = trackPages(orders)[2].key
        val other = UUID.fromString("00000000-0000-4000-8000-0000000000a2")
        val added = mapOf(lamp to ShopImport(parcel = id.toString()), "x/" to ShopImport(order = other.toString()))
        assertEquals(mapOf(lamp to id), shopNumberWaits(added, listOf(waits, parcel(CarrierData()).copy(id = other))))
        // Its Track page is read again though Peek follows it without the phone.
        assertTrue(lamp in shopSettled(added, emptySet()))

        val readAt = Instant.parse("2026-12-15T09:00:00Z")
        val shipped = notShipped.replace("\"stage\":\"registered\"", "\"stage\":\"in_transit\"")
            .replace("\"number\":null,\"carrier\":null", "\"number\":\"1234 5678 9012 34567\",\"carrier\":\"Colis Privé\"")
        val pick = shopPickList(orders, readings(amazonDelivered, upsOutForDelivery, shipped), emptySet(), "Amazon", added).picks.single { it.key == lamp }
        assertEquals(ShopPick.Kind.InPeek, pick.kind)
        val request = shopNumberRequest(pick.number, pick, "amazon.fr", "2026-12-13.2", readAt)!!
        assertEquals("12345678901234567", request.number)
        assertEquals(TrackingStage.InTransit, request.status?.stage)
        assertEquals(ShopReadingRequest(site = "amazon.fr", rulesVersion = "2026-12-13.2", readAt = readAt.toString(), number = "CP12345678FR"),
            shopNumberRequest("cp 1234-5678 fr", null, "amazon.fr", "2026-12-13.2", readAt))
        assertNull(shopNumberRequest(null, null, "amazon.fr", "2026-12-13.2", readAt))
        assertNull(shopNumberRequest("AB1", null, "amazon.fr", "2026-12-13.2", readAt))
        assertNull(shopNumberRequest("A".repeat(41), null, "amazon.fr", "2026-12-13.2", readAt))
    }

    /**
     * A parcel added by Amazon's share link that is still to come has its Track page read again, whoever delivers it: the
     * share page says little of a package Amazon delivers itself, so the server is sent the updates the Track page shows,
     * without a number; one delivered, returned or archived isn't read again.
     */
    @Test
    fun aParcelAddedByItsShareLinkStillToComeSendsWhatItsTrackPageSaid() {
        val id = UUID.fromString("00000000-0000-4000-8000-0000000000b1")
        fun parcel(data: CarrierData, carrier: CarrierId = CarrierId.AmazonOrder, stage: TrackingStage = TrackingStage.InTransit) =
            makeParcel(id, events = listOf(event(id, stage, "2026-12-14T10:00:00Z")))
                .copy(carrier = carrier, shop = ParcelShop(site = "amazon.fr"), carrierData = data)
        val byAmazon = parcel(CarrierData(deliveryCarrier = CarrierId.AmazonLogistics))
        assertTrue(byAmazon.readsShopPage)
        assertFalse(byAmazon.waitsForShopNumber)
        assertTrue(parcel(CarrierData()).readsShopPage)
        assertTrue(parcel(CarrierData(deliveryCarrier = CarrierId.ColisPrive)).readsShopPage)
        assertFalse(parcel(CarrierData(), stage = TrackingStage.Delivered).readsShopPage)
        assertFalse(parcel(CarrierData(), stage = TrackingStage.Returned).readsShopPage)
        assertFalse(parcel(CarrierData()).copy(archivedAt = "2026-12-15T08:00:00Z").readsShopPage)
        assertFalse(parcel(CarrierData()).copy(shop = null).readsShopPage)
        assertFalse(parcel(CarrierData(), carrier = CarrierId.AmazonLogistics).readsShopPage)

        val lamp = trackPages(orders)[2].key
        val other = UUID.fromString("00000000-0000-4000-8000-0000000000b2")
        val delivered = parcel(CarrierData(), stage = TrackingStage.Delivered).copy(id = other)
        val added = mapOf(lamp to ShopImport(parcel = id.toString()), "x/" to ShopImport(parcel = other.toString()))
        val reads = shopPageReads(added, listOf(byAmazon, delivered))
        assertEquals(mapOf(lamp to id), reads)
        assertEquals(emptyMap<String, UUID>(), shopNumberWaits(added, listOf(byAmazon, delivered)))
        // Its Track page is one more a read opens: two before, three now.
        assertEquals(2, trackPages(orders, shopSettled(added, emptySet())).size)
        assertEquals(3, trackPages(orders, shopSettled(added, emptySet()) - reads.keys).size)

        val readAt = Instant.parse("2026-12-15T09:00:00Z")
        val onItsWay = notShipped.replace("\"stage\":\"registered\"", "\"stage\":\"in_transit\"")
            .replace("\"number\":null,\"carrier\":null", "\"number\":null,\"carrier\":\"Amazon\"")
            .replace("\"updates\":[]", "\"updates\":[{\"at\":\"2026-12-14T18:40:00+01:00\",\"text\":\"Colis arrivé au centre de tri\",\"place\":\"Exempleville\"}," +
                "{\"at\":\"2026-12-14T09:05:00+01:00\",\"text\":\"Colis expédié\",\"place\":null,\"stage\":\"in_transit\"}]")
        val pick = shopPickList(orders, readings(amazonDelivered, upsOutForDelivery, onItsWay), emptySet(), "Amazon", added).picks.single { it.key == lamp }
        assertTrue(pick.byShop)
        // A parcel that takes no number (the server holds one) is sent the page's updates alone.
        val request = shopNumberRequest(pick.number, pick, "amazon.fr", "2026-12-13.2", readAt, waits = false)!!
        assertNull(request.number)
        assertEquals(listOf("Colis arrivé au centre de tri", "Colis expédié"), request.updates?.map { it.text })
        assertEquals(TrackingStage.InTransit, request.status?.stage)
        assertNull(shopNumberRequest("FR9999999980", pick, "amazon.fr", "2026-12-13.2", readAt, waits = false)!!.number)
        // A page with no update, and no number to give, sends nothing.
        val quiet = shopPickList(orders, readings(amazonDelivered, upsOutForDelivery, notShipped), emptySet(), "Amazon", added).picks.single { it.key == lamp }
        assertNull(shopNumberRequest(null, quiet, "amazon.fr", "2026-12-13.2", readAt, waits = false))
    }

    /**
     * A parcel added by Amazon's share link and still to come takes the number its Track page shows while the server holds
     * none, whoever's it is: an outside carrier's, or Amazon's own where Amazon delivers it itself, which the server lists
     * as its delivery number. Not once it holds one, nor where the server followed the parcel to another carrier.
     */
    @Test
    fun aParcelAddedByItsShareLinkTakesTheNumberItsTrackPageShowsWhoeversItIs() {
        val id = UUID.fromString("00000000-0000-4000-8000-0000000000c1")
        fun parcel(data: CarrierData?, stage: TrackingStage = TrackingStage.InTransit) =
            makeParcel(id, events = listOf(event(id, stage, "2026-12-14T10:00:00Z")))
                .copy(carrier = CarrierId.AmazonOrder, shop = ParcelShop(site = "amazon.fr"), carrierData = data)
        val byAmazon = parcel(CarrierData(deliveryCarrier = CarrierId.AmazonLogistics))
        assertTrue(byAmazon.takesShopNumber)
        assertFalse(byAmazon.waitsForShopNumber)
        val colisPrive = parcel(CarrierData(deliveryCarrier = CarrierId.ColisPrive))
        assertTrue(colisPrive.takesShopNumber)
        assertTrue(colisPrive.waitsForShopNumber)
        assertTrue(parcel(CarrierData()).takesShopNumber)
        assertTrue(parcel(null).takesShopNumber)
        assertTrue(parcel(CarrierData(deliveryCarrier = CarrierId.AmazonLogistics, deliveryTrackingNumber = "")).takesShopNumber)
        assertFalse(parcel(CarrierData(deliveryCarrier = CarrierId.AmazonLogistics, deliveryTrackingNumber = "FR9999999980")).takesShopNumber)
        assertFalse(parcel(CarrierData(deliveryCarrier = CarrierId.ColisPrive, originalCarrier = CarrierId.AmazonOrder)).takesShopNumber)
        assertFalse(parcel(CarrierData(), stage = TrackingStage.Delivered).takesShopNumber)
        assertFalse(byAmazon.copy(archivedAt = "2026-12-15T08:00:00Z").takesShopNumber)
        assertFalse(byAmazon.copy(carrier = CarrierId.AmazonLogistics).takesShopNumber)

        val lamp = trackPages(orders)[2].key
        val other = UUID.fromString("00000000-0000-4000-8000-0000000000c2")
        val numbered = parcel(CarrierData(deliveryCarrier = CarrierId.AmazonLogistics, deliveryTrackingNumber = "FR9999999980")).copy(id = other)
        val added = mapOf(lamp to ShopImport(parcel = id.toString()), "x/" to ShopImport(parcel = other.toString()))
        assertEquals(mapOf(lamp to id), shopNumberTakes(added, listOf(byAmazon, numbered)))
        assertEquals(emptyMap<String, UUID>(), shopNumberWaits(added, listOf(byAmazon, numbered)))
        assertEquals(mapOf(lamp to id, "x/" to other), shopPageReads(added, listOf(byAmazon, numbered)))

        // Amazon's Track page names Amazon as the carrier, with its own number: it goes with the page's updates.
        val readAt = Instant.parse("2026-12-15T09:00:00Z")
        val byShop = notShipped.replace("\"stage\":\"registered\"", "\"stage\":\"in_transit\"")
            .replace("\"number\":null,\"carrier\":null", "\"number\":\"FR 9999999980\",\"carrier\":\"Amazon\"")
            .replace("\"updates\":[]", "\"updates\":[{\"at\":\"2026-12-14T09:05:00+01:00\",\"text\":\"Colis expédié\",\"place\":null,\"stage\":\"in_transit\"}]")
        val pick = shopPickList(orders, readings(amazonDelivered, upsOutForDelivery, byShop), emptySet(), "Amazon", added).picks.single { it.key == lamp }
        assertTrue(pick.byShop)
        assertEquals("FR9999999980", pick.number)
        val request = shopNumberRequest(pick.number, pick, "amazon.fr", "2026-12-13.2", readAt, waits = true)!!
        assertEquals("FR9999999980", request.number)
        assertEquals(listOf("Colis expédié"), request.updates?.map { it.text })
        // Once the server holds a number, the page's updates go alone.
        assertNull(shopNumberRequest(pick.number, pick, "amazon.fr", "2026-12-13.2", readAt, waits = false)!!.number)
        // An outside carrier's number goes as before.
        val outside = pick.copy(byShop = false, carrier = "Colis Privé", number = "12345678901234567")
        assertEquals("12345678901234567", shopNumberRequest(outside.number, outside, "amazon.fr", "2026-12-13.2", readAt)!!.number)
    }

    /**
     * An order kept in Peek elsewhere (by the assistant, another device) under the shop's order number takes the first
     * package of the list's order of that number that ships, rather than the read adding it as a parcel beside it: the
     * same number written as capitals, letters and digits only, of the same shop or none, and not archived.
     */
    @Test
    fun anOrderKeptElsewhereUnderTheShopsOrderNumberTakesItsShippedPackage() {
        val mat = "402-1234567-1234567"
        val shipped = ShopReaderOrder(
            order = mat, placed = "2026-12-14", items = listOf("Tapis de yoga"), nothing = false,
            packages = listOf(
                ShopReaderPackage(
                    order = mat, shipment = "SynthShip09", index = "0",
                    track = "https://www.amazon.fr/progress-tracker/package?orderId=$mat&shipmentId=SynthShip09&packageIndex=0",
                    number = "1Z999AA10123456784", carrier = "UPS", stage = "in_transit",
                ),
            ),
        )
        val list = shopPickList(orders + shipped, read, emptySet(), "Amazon")
        val id = UUID.fromString("00000000-0000-4000-8000-0000000000d1")
        val other = UUID.fromString("00000000-0000-4000-8000-0000000000d2")
        fun kept(number: String?, shop: String? = "Amazon", archived: String? = null, order: UUID = id) = ParcelOrder(
            id = order, label = "Tapis de yoga", createdAt = "2026-12-14T10:00:00Z", fromShop = shop?.let { FromShop(name = it) },
            shopOrder = number, archivedAt = archived,
        )
        val byNumber = shopKeptByNumber(list, listOf(kept(mat)), "Amazon")
        assertEquals(mapOf(shopOrderKey(mat) to id), byNumber)
        assertEquals(listOf("$mat/SynthShip09/0" to id), shopNumbering(list, byNumber).map { it.first.key to it.third })
        // The same number written otherwise, an order of no shop, or the shop's name in other capitals.
        assertEquals(byNumber, shopKeptByNumber(list, listOf(kept(" 402 1234567 1234567 ")), "Amazon"))
        assertEquals(byNumber, shopKeptByNumber(list, listOf(kept(mat, shop = null)), "Amazon"))
        assertEquals(byNumber, shopKeptByNumber(list, listOf(kept(mat, shop = "AMAZON")), "Amazon"))
        // Another shop's order, an archived one, one without the shop's number or with another: none.
        assertEquals(emptyMap<String, UUID>(), shopKeptByNumber(list, listOf(kept(mat, shop = "Fnac")), "Amazon"))
        assertEquals(emptyMap<String, UUID>(), shopKeptByNumber(list, listOf(kept(mat, archived = "2026-12-15T08:00:00Z")), "Amazon"))
        assertEquals(emptyMap<String, UUID>(), shopKeptByNumber(list, listOf(kept(null)), "Amazon"))
        assertEquals(emptyMap<String, UUID>(), shopKeptByNumber(list, listOf(kept("402-1234567-7654321")), "Amazon"))
        // An order kept already, under any line, isn't put under another; nor is a line kept already given another order.
        val fromLine = mapOf("$mat/SynthShip09/0" to id)
        assertEquals(fromLine, shopKeptByNumber(list, listOf(kept(mat)), "Amazon", fromLine))
        val keptAlready = mapOf(shopOrderKey(mat) to other)
        assertEquals(keptAlready, shopKeptByNumber(list, listOf(kept(mat)), "Amazon", keptAlready))
        // Two orders of the list each take their own.
        val kettle = "402-0000000-0000001"
        val both = shopKeptByNumber(list, listOf(kept(mat), kept(kettle, order = other)), "Amazon")
        assertEquals(mapOf(shopOrderKey(mat) to id, shopOrderKey(kettle) to other), both)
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
    fun anOldOrderWhosePackageTheShopSaysNothingOfIsOnlyTheReadersToAdd() {
        // Placed on 1 October: 60 days before 30 November.
        fun pick(
            on: LocalDate?,
            stage: String? = null,
            said: String? = null,
            order: String? = null,
            number: String? = "RB000000001CN",
            placed: String? = "2026-10-01",
        ): ShopPick {
            val box = box(1).copy(stage = said)
            val reading = ShopReaderParcel(text = "Arrived at destination", number = number, carrier = "Swiss Post", stage = stage)
            val made = ShopReaderOrder(order = box.order, placed = placed, packages = listOf(box), stage = order)
            return shopPickList(listOf(made), mapOf(box.key to reading), emptySet(), "AliExpress", on = on).picks.single()
        }
        val still = LocalDate.parse("2026-11-30")
        val late = LocalDate.parse("2026-12-01")

        assertTrue(pick(still).ticked)
        val old = pick(late)
        assertEquals(ShopPick.Kind.OnTheWay, old.kind)
        assertTrue(old.pickable)
        assertFalse(old.ticked)
        assertFalse("Nor is it kept as an order that waits for its number", pick(late, number = null).ticked)
        // The shop says where it is, on any of its pages, or gives no day: it is added as any other.
        assertTrue(pick(late, stage = "in_transit").ticked)
        assertTrue(pick(late, said = "in_transit").ticked)
        assertTrue(pick(late, order = "shipped").ticked)
        assertTrue(pick(late, placed = null).ticked)
        assertTrue(pick(null).ticked)
        assertFalse(pick(late, stage = "delivered").old)

        // An order without a package isn't shipped yet, however old (one placed before its item is out).
        val waiting = ShopReaderOrder(order = "402-0000000-0000007", placed = "2026-08-13", items = listOf("Tapis de yoga"), packages = emptyList(), nothing = false)
        assertEquals(1, shopAutomatic(shopPickList(listOf(waiting), emptyMap(), emptySet(), "Amazon", on = late), emptySet()).size)
    }

    @Test
    fun aPackageWhoseMoneyWentBackIsWaitedForOnlyWhereTheShopHasMoreToSayOfIt() {
        fun pick(
            returned: String? = "refunded",
            number: String? = null,
            stage: String? = null,
            added: Map<String, ShopImport> = emptyMap(),
        ): ShopPick {
            val box = box(1).copy(stage = null, returned = returned)
            val made = ShopReaderOrder(order = box.order, placed = "2026-12-10", packages = listOf(box))
            return shopPickList(listOf(made), mapOf(box.key to ShopReaderParcel(number = number, stage = stage)), emptySet(), "eBay", added).picks.single()
        }

        assertEquals(ShopPick.Kind.Nothing, pick().kind)
        assertEquals(ShopPick.Kind.NotShipped, pick(returned = null).kind)
        // Money may come back for a parcel that is late.
        assertEquals(ShopPick.Kind.NotShipped, pick(stage = "in_transit").kind)
        assertEquals(ShopPick.Kind.OnTheWay, pick(number = "RB000000001CN").kind)
        assertEquals(ShopPick.Kind.InPeek, pick(added = mapOf(box(1).key to ShopImport(order = UUID.randomUUID().toString()))).kind)
    }

    @Test
    fun anOrderWithNoTrackLinkYetIsNotShipped() {
        val waiting = ShopReaderOrder(order = "402-0000000-0000007", placed = "2026-12-13", items = listOf("Tapis de yoga"), packages = emptyList(), nothing = false)
        val pick = shopPickList(listOf(waiting), emptyMap(), emptySet(), "Amazon").onTheWay.single().picks.single()
        assertEquals(ShopPick.Kind.NotShipped, pick.kind)
        assertEquals(listOf("Tapis de yoga"), pick.items)
    }

    /** Temu's and Shein's orders pages name a package's number, carrier and stage: no Track page is opened for it. */
    private val numberedJson = """
        {"schema":1,"page":"orders","understood":true,"orders":[
          {"order":"PO-211-00000000000000002","placed":"2026-12-10","items":["Wool socks, 3 pairs"],"nothing":false,"packages":[
            {"order":"PO-211-00000000000000002","shipment":"SynthPkg02","track":"https://www.temu.com/bgst_express.html?package_sn=SynthPkg02",
             "items":["Wool socks, 3 pairs"],"status":"In transit","number":"SY000000003FR","carrier":"Colissimo"}]},
          {"order":"PO-211-00000000000000003","placed":"2026-12-03","items":["Bike bell"],"nothing":false,"packages":[
            {"order":"PO-211-00000000000000003","shipment":"SynthPkg04","track":null,"items":["Bike bell"],"status":"Delivered",
             "number":"SY000000004FR","carrier":"La Poste","stage":"delivered"}]}]}
    """.trimIndent()

    @Test
    fun aPackageWhoseNumberTheOrdersPageNamesIsReadFromIt() {
        val orders = ShopReaderAnswer.of(numberedJson)!!.orders!!
        assertEquals(emptyList<ShopReaderPackage>(), trackPages(orders))

        val list = shopPickList(orders, emptyMap(), inPeek = emptySet(), shop = "Temu")
        val socks = list.onTheWay.single().picks.single()
        assertEquals(ShopPick.Kind.OnTheWay, socks.kind)
        assertEquals("SY000000003FR", socks.number)
        assertEquals("Colissimo", socks.carrier)
        assertFalse(socks.byShop)
        assertEquals("In transit", socks.status)
        assertNull(socks.reading)
        val bell = list.delivered.single().picks.single()
        assertEquals(ShopPick.Kind.Delivered, bell.kind)
        assertEquals(TrackingStage.Delivered, bell.stage)
        assertEquals("La Poste", bell.carrier)

        val again = shopPickList(orders, emptyMap(), inPeek = setOf("SY000000003FR"), shop = "Temu")
        assertEquals(ShopPick.Kind.InPeek, again.onTheWay.single().picks.single().kind)
    }

    /**
     * Where the shop's rules name the carrier that follows a parcel by its share link, the orders page is asked for the
     * link of each package it names the number of, still to come: one to add, or in Peek by its number alone. A parcel
     * under the link's carrier takes another once its link is ten days old, unless its delivery carrier follows it; one
     * past its road, archived, or moved to another carrier since keeps what it has.
     */
    @Test
    fun theOrdersPageIsAskedForTheLinksOfThePackagesItNumbers() {
        val orders = ShopReaderAnswer.of(numberedJson)!!.orders!!
        val temu = CarrierId("temu-order")
        val now = Instant.parse("2026-12-20T10:00:00Z")
        val socks = "PO-211-00000000000000002/SynthPkg02/"
        fun asked(parcel: Parcel? = null, added: Map<String, ShopImport> = emptyMap()) =
            shopListedShares(orders, temu, added, listOfNotNull(parcel), now)

        val new = asked().single()
        assertEquals(socks, new.listed.key)
        assertNull(new.parcel)
        // Added before and removed from Peek since: left alone.
        assertTrue(asked(added = mapOf(socks to ShopImport(parcel = UUID.randomUUID().toString()))).isEmpty())
        assertEquals(1, asked(added = mapOf(socks to ShopImport(order = UUID.randomUUID().toString()))).size)

        val byNumber = makeParcel(trackingNumber = "SY 000000003 FR").copy(createdAt = "2026-12-01T10:00:00Z")
        fun line(linkedAt: String?) = mapOf(socks to ShopImport(parcel = byNumber.id.toString(), linkedAt = linkedAt?.let(Instant::parse)))
        assertEquals(byNumber, asked(byNumber).single().parcel)
        assertEquals(byNumber, asked(byNumber, line(null)).single().parcel)
        assertTrue(asked(byNumber, line("2026-12-01T10:00:00Z")).isEmpty())
        assertTrue(asked(byNumber.copy(archivedAt = "2026-12-19T10:00:00Z")).isEmpty())
        for (stage in listOf(TrackingStage.OutForDelivery, TrackingStage.Delivered)) {
            assertTrue(asked(byNumber.copy(trackingEvents = listOf(event(byNumber.id, stage, "2026-12-19T10:00:00Z")))).isEmpty())
        }

        // Its link didn't come: a day until the next try.
        fun tried(at: String) = mapOf(socks to ShopImport(parcel = byNumber.id.toString(), triedAt = Instant.parse(at)))
        assertTrue(asked(byNumber, tried("2026-12-19T10:00:01Z")).isEmpty())
        assertEquals(byNumber, asked(byNumber, tried("2026-12-19T10:00:00Z")).single().parcel)

        val byLink = byNumber.copy(carrier = temu)
        assertTrue(asked(byLink, line("2026-12-10T10:00:01Z")).isEmpty())
        assertEquals(byLink, asked(byLink, line("2026-12-10T10:00:00Z")).single().parcel)
        // Added from another device: its link is as old as the parcel.
        assertEquals(byLink, asked(byLink).single().parcel)
        assertTrue(asked(byLink.copy(createdAt = "2026-12-15T10:00:00Z")).isEmpty())
        assertTrue(asked(byLink.copy(carrierData = CarrierData(originalCarrier = temu)), line("2026-12-01T10:00:00Z")).isEmpty())

        // A guest's parcel would lose its scans: only one without any is given a link.
        fun guest(parcel: Parcel) = shopListedShares(orders, temu, emptyMap(), listOf(parcel), now, guest = true).map { it.parcel }
        val scanned = byNumber.copy(trackingEvents = listOf(event(byNumber.id, TrackingStage.InTransit, "2026-12-19T10:00:00Z")))
        assertEquals(listOf<Parcel?>(byNumber), guest(byNumber))
        assertTrue(guest(scanned).isEmpty())
        assertEquals(scanned, asked(scanned).single().parcel)
        assertEquals(1, guest(scanned.copy(carrier = temu)).size)

        // Left out of a list the reader was shown; an order kept from it is theirs to follow.
        val seen = setOf(socks)
        assertTrue(shopListedShares(orders, temu, emptyMap(), emptyList(), now, seen).isEmpty())
        assertEquals(1, shopListedShares(orders, temu, mapOf(socks to ShopImport(order = UUID.randomUUID().toString())), emptyList(), now, seen).size)
        assertEquals(1, shopListedShares(orders, temu, emptyMap(), listOf(byNumber), now, seen).size)

        val script = shopListedShareScript("(function(){})", "{}", "temu.com", new.listed)
        assertTrue(script, script.contains(""",{"share":{"order":"PO-211-00000000000000002","shipment":"SynthPkg02"}})""") && script.contains("\"temu.com\""))
    }

    /** At most ten links a read, the packages to add before the parcels in Peek. */
    @Test
    fun aReadAsksTheOrdersPageForTenLinksAtMostThoseToAddFirst() {
        val packages = (1..12).map { ShopReaderPackage(order = "PO-$it", shipment = "S$it", number = "SY00000000${it}FR") }
        val orders = packages.map { ShopReaderOrder(order = it.order, packages = listOf(it)) }
        val known = makeParcel(trackingNumber = packages.first().number!!)
        val asked = shopListedShares(orders, CarrierId("temu-order"), emptyMap(), listOf(known), Instant.parse("2026-12-20T10:00:00Z"))
        assertEquals((2..11).map { "PO-$it/S$it/" }, asked.map { it.listed.key })
        val two = shopListedShares(orders.take(2), CarrierId("temu-order"), emptyMap(), listOf(known), Instant.parse("2026-12-20T10:00:00Z"))
        assertEquals(listOf(null, known), two.map { it.parcel })
    }

    // What goes to Peek

    private fun parcel(label: String, number: String = "TBA312345678901", note: String? = null, shop: FromShop? = null) =
        makeParcel(trackingNumber = number).copy(label = label, carrier = CarrierId.AmazonOrder, note = note, fromShop = shop)

    /** A parcel found in Peek keeps the name and note its reader gave it: the shop is named where none is, and the items' long titles stay out of the note. */
    @Test
    fun aParcelInPeekIsGivenItsShopWhereItHasNoneAndKeepsItsNote() {
        assertEquals(ShopDescription("Amazon"), shopDescription(parcel("Kettle stuff"), "Amazon"))
        assertEquals(ShopDescription("Amazon"), shopDescription(parcel("Kettle stuff", note = "For Mum"), " Amazon "))
        assertNull(shopDescription(parcel("Kettle stuff", note = "For Mum", shop = FromShop(id = ShopId.Amazon, name = "Amazon")), "Amazon"))
        // A parcel named by another shop keeps it.
        assertNull(shopDescription(parcel("Lampe de bureau LED", shop = FromShop(name = "Fnac")), "Amazon"))
    }

    /** Under a parcel's name, the card says the items it holds where the name isn't the one item. */
    @Test
    fun aCardSaysTheItemsUnderTheParcelsNameWhereTheNameIsntTheOneItem() {
        assertNull(shopDetail(listOf("Lampe de bureau LED"), "lampe de bureau led"))
        assertNull(shopDetail(listOf(" ", ""), "Lamp"))
        assertEquals("Lampe de bureau LED", shopDetail(listOf("Lampe de bureau LED"), "Desk lamp"))
        assertEquals(
            "Filtres à eau, lot de 3 · Détartrant 500 ml",
            shopDetail(listOf("Filtres à eau, lot de 3", " Détartrant 500 ml "), "Filtres à eau, lot de 3"),
        )
    }

    /** A line finds its parcel in Peek by what it became, else by its number, and its order by its own line or its order's. */
    @Test
    fun aLineFindsTheParcelAndTheOrderItIsInPeek() {
        val list = shopPickList(orders, read, inPeek = setOf("TBA312345678901"), shop = "Amazon")
        val order = list.onTheWay[0]
        val (kettle, filters) = order.picks
        val byNumber = parcel("Kettle", number = "tba 3123 4567 8901")
        val added = parcel("Filters", number = "SOMETHINGELSE1")
        val parcels = listOf(byNumber, added)
        assertEquals(byNumber.id, shopParcel(kettle, emptyMap(), parcels)?.id)
        assertEquals(added.id, shopParcel(filters, mapOf(filters.key to ShopImport(parcel = added.id.toString())), parcels)?.id)
        assertNull(shopParcel(filters, mapOf(filters.key to ShopImport(parcel = UUID.randomUUID().toString())), parcels))
        val lamp = list.onTheWay[1]
        val waiting = ParcelOrder(id = UUID.randomUUID(), label = "Lamp", createdAt = "2026-12-12T10:00:00Z")
        assertEquals(waiting.id, shopOrder(lamp.picks[0], lamp, mapOf(lamp.picks[0].key to ShopImport(order = waiting.id.toString())), listOf(waiting))?.id)
        assertEquals(waiting.id, shopOrder(filters, order, mapOf(shopOrderKey(order.order) to ShopImport(order = waiting.id.toString())), listOf(waiting))?.id)
        assertNull(shopOrder(filters, order, emptyMap(), listOf(waiting)))
    }

    @Test
    fun aParcelIsNamedAfterItsFirstItemsFirstWords() {
        val list = shopPickList(orders, read, inPeek = emptySet(), shop = "Amazon")
        val order = list.onTheWay.first()
        // Its package holds two items.
        assertEquals("2 items: Filtres à eau", shopLabel(order.picks[1], order, "Amazon", english))

        val long = ShopPickOrder("o", null, listOf("Casque audio sans fil à réduction de bruit active, noir, 40 heures d’autonomie"), emptyList())
        val pick = shopPickList(listOf(ShopReaderOrder(order = "o", items = long.items)), emptyMap(), emptySet(), "Amazon").orders.single().picks.single()
        assertEquals("Casque audio sans fil à réduction de", shopLabel(pick, long, "Amazon", english))
        assertEquals("Amazon", shopLabel(pick.copy(items = emptyList()), long.copy(items = emptyList()), "Amazon", english))
    }

    @Test
    fun aLineOfSeveralItemsSaysHowManyBeforeTheFirstOnesName() {
        val items = listOf("Desk lamp, black, 40 W", "Light bulbs, pack of 4", "Desk lamp, black, 40 W", " Lamp shade ")
        // An order not shipped yet: its line holds the order's items.
        val order = shopPickList(listOf(ShopReaderOrder(order = "402-1234567-1234567", items = items)), emptyMap(), emptySet(), "Amazon").orders.single()
        val pick = order.picks.single()
        assertEquals(items, pick.items)
        // Three titles: the one repeated counts once.
        assertEquals("3 items: Desk lamp", shopLabel(pick, order, "Amazon", english))
        assertEquals("3 articles\u00A0: Desk lamp", shopLabel(pick, order, "Amazon", Localizer(AppLanguage.Fr)))
        val yoga = listOf("Tapis de yoga", "Gourde isotherme", "Bande élastique")
        val french = ShopPickOrder("o", null, yoga, emptyList())
        assertEquals("3 articles\u00A0: Tapis de yoga", shopLabel(pick.copy(items = yoga), french, "Amazon", Localizer(AppLanguage.Fr)))

        // One item, or one title with blanks beside it or written otherwise, is named alone.
        assertEquals("Tapis de yoga", shopLabel(pick.copy(items = listOf("Tapis de yoga")), french, "Amazon", english))
        assertEquals("Tapis de yoga", shopLabel(pick.copy(items = listOf("Tapis de yoga", "  ", "TAPIS DE YOGA ")), french, "Amazon", english))
        // A package that names no items of its own takes its order's first, or the shop's name, without a count: it may
        // hold only some of them.
        assertEquals("Tapis de yoga", shopLabel(pick.copy(items = emptyList()), french, "Amazon", english))
        assertEquals("Amazon", shopLabel(pick.copy(items = emptyList()), french.copy(items = emptyList()), "Amazon", english))
    }

    @Test
    fun aParcelsNameFollowsTheRuleBothAppsShare() {
        val cases = Json.parseToJsonElement(File("../../shared/shop-import/labels.json").readText()).jsonArray
        assertTrue(cases.size >= 19)
        for (case in cases) {
            val title = case.jsonObject.getValue("title").jsonPrimitive.content
            assertEquals(title, case.jsonObject.getValue("label").jsonPrimitive.content, shopLabel(title))
        }
        // A title of spaces names nothing: the shop's name stands.
        val order = ShopPickOrder("o", null, listOf("   "), emptyList())
        val pick = shopPickList(listOf(ShopReaderOrder(order = "o", items = order.items)), emptyMap(), emptySet(), "Temu").orders.single().picks.single()
        assertEquals("Temu", shopLabel(pick, order, "Temu", english))
    }

    @Test
    fun theCarrierIsTheOneTheNumberNamesElseTheOneTheShopNames() {
        assertEquals(CarrierId.Ups, shopCarrier("1Z999AA10123456784", "UPS"))
        // A number no carrier's shape claims is left to the server.
        assertEquals(CarrierId.Unknown, shopCarrier("ZZ", null))
    }

    @Test
    fun aShopsWordForTheCarrierCountsWhereTheNumberFitsIt() {
        // Ten digits fit a dozen carriers.
        assertEquals(CarrierId.MondialRelay, shopCarrier("1234567892", "Mondial Relay"))
        assertEquals(CarrierId.MondialRelay, shopCarrier("1234567892", "MONDIAL RELAY"))
        // DHL alone is several networks: only DHL Express's check digit tells which.
        assertEquals(CarrierId.DhlExpress, shopCarrier("1234567891", "DHL"))
        assertEquals(CarrierId.Unknown, shopCarrier("1234567892", "DHL"))
        assertEquals(CarrierId.Unknown, shopCarrier("1234567892", "DHL Express"))
        // The shop's word holds over a check digit that one number in ten passes.
        assertEquals(CarrierId.MondialRelay, shopCarrier("1234567891", "Mondial Relay"))
    }

    @Test
    fun aNumberSeveralCarriersFitIsFiledUnderNoneWhereTheShopNamesNoneOfThem() {
        for (named in listOf(null, "", "Example Courier", "UPS")) {
            assertEquals(named, CarrierId.Unknown, shopCarrier("1234567892", named))
            // One its check digit backs, and the only one a number fits, need no word.
            assertEquals(named, CarrierId.DhlExpress, shopCarrier("1234567891", named))
            assertEquals(named, CarrierId.Aliexpress, shopCarrier("LP12345678901234", named))
        }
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
    fun theRulesAreKeptAsSignedForTheReader() {
        val rules = """{"shop":"amazon","read":{"orders":{"nothingToSend":"^D\\d{2}-"}}}"""
        val body = """{"schema":1,"shops":[${ShopTestSigning.shop(rules)},{"name":"no id"},3]}"""
        val served = ShopTestSigning.reader.served(body.encodeToByteArray())
        assertEquals(mapOf("amazon" to rules), served)
        val read = Json.parseToJsonElement(served.getValue("amazon")).jsonObject["read"] as JsonObject
        assertEquals("""{"nothingToSend":"^D\\d{2}-"}""", read["orders"].toString())
        assertEquals(emptyMap<String, String>(), ShopImportResponseReader.served("not json".encodeToByteArray()))
    }
}
