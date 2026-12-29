package com.plhery.peekdeliverytracker.ui.settings

import android.content.Context
import android.graphics.Bitmap
import android.graphics.Color
import android.os.Handler
import android.os.Looper
import android.view.View
import com.plhery.peekdeliverytracker.core.SHOP_PAGE_MASKED
import com.plhery.peekdeliverytracker.core.SHOP_SHARED
import com.plhery.peekdeliverytracker.core.ShopImportAnswer
import com.plhery.peekdeliverytracker.core.ShopImportClient
import com.plhery.peekdeliverytracker.core.api.ShopImportResponse
import com.plhery.peekdeliverytracker.core.api.ShopImportRules
import com.plhery.peekdeliverytracker.core.api.ShopImportRulesPaths
import com.plhery.peekdeliverytracker.core.api.ShopImportSite
import com.plhery.peekdeliverytracker.core.api.ShopPageSampleRequest
import com.plhery.peekdeliverytracker.core.api.ShopReadFailure
import com.plhery.peekdeliverytracker.core.api.ShopReadFailureReason
import com.plhery.peekdeliverytracker.core.api.ShopReadResultRequest
import com.plhery.peekdeliverytracker.core.api.ShopReadResultRequestOutcome
import com.plhery.peekdeliverytracker.core.api.ShopReadingRequest
import com.plhery.peekdeliverytracker.core.api.TrackingStage
import java.util.UUID
import org.json.JSONArray
import org.json.JSONObject

/**
 * Import from shops as a test sets it: each read answers [offer] (null for a server that opens it to no account, as
 * its 404 reads), or fails with [failure], with [served] as each shop's rules as written. [tags] notes the tag each read
 * sent, [readings] the Track pages sent, [results] how each read went and [reports] all that was said of it, in order;
 * [samples] the pages sent, each kept as [kept] says, or failing with [sampleFailure]. Nothing leaves the test.
 */
class FakeShopImportClient : ShopImportClient {
    var offer: ShopImportResponse? = null
    var served: Map<String, String> = emptyMap()
    var failure: Exception? = null
    var kept = true
    var sampleFailure: Exception? = null
    val tags = mutableListOf<String?>()
    val readings = mutableListOf<Pair<UUID, ShopReadingRequest>>()
    val results = mutableListOf<Pair<String, ShopReadResultRequestOutcome>>()
    val reports = mutableListOf<ShopReadResultRequest>()
    val samples = mutableListOf<ShopPageSampleRequest>()

    override suspend fun read(tag: String?): ShopImportAnswer {
        tags += tag
        failure?.let { throw it }
        val offer = offer ?: return ShopImportAnswer.Closed
        return ShopImportAnswer.Rules(offer, "\"synthetic\"", served)
    }

    override suspend fun reading(parcel: UUID, value: ShopReadingRequest) {
        readings += parcel to value
    }

    override suspend fun result(value: ShopReadResultRequest) {
        results += value.site to value.outcome
        reports += value
    }

    override suspend fun sample(value: ShopPageSampleRequest): Boolean {
        samples += value
        sampleFailure?.let { throw it }
        return kept
    }
}

/**
 * The shops' rules as the server serves them: Amazon's with amazon.fr open, the other sites not checked yet unless a test
 * opens them, and AliExpress's.
 */
object ShopImportFixtures {
    private fun site(name: String, enabled: Boolean, reason: String? = null) = ShopImportSite(name, listOf("www.$name"), enabled, reason)

    fun amazon(
        open: List<String> = listOf("amazon.fr"),
        paused: List<String> = emptyList(),
        enabled: Boolean = true,
        samples: Boolean? = null,
    ) = ShopImportRules(
        shop = "amazon", name = "Amazon", schema = 1, version = "2026-12-12.1", enabled = enabled, samples = samples,
        reason = if (enabled) null else "paused",
        paths = ShopImportRulesPaths(
            signIn = listOf("/ap/signin"), checks = listOf("/ap/cvf", "/ap/mfa"), orders = "/your-orders/orders",
            track = "/progress-tracker/package", share = "/progress-tracker/package/share",
        ),
        codes = mapOf("IN_TRANSIT" to TrackingStage.InTransit, "DELIVERED" to TrackingStage.Delivered),
        sites = listOf("amazon.fr", "amazon.de", "amazon.es", "amazon.it", "amazon.co.uk").map {
            when (it) {
                in open -> site(it, true)
                in paused -> site(it, false, "paused")
                else -> site(it, false, "unchecked")
            }
        },
    )

    /** AliExpress's rules, open on aliexpress.com: a shop the server may offer beside Amazon. */
    fun aliExpress() = ShopImportRules(
        shop = "aliexpress", name = "AliExpress", schema = 1, version = "2026-12-13.1", enabled = true,
        paths = ShopImportRulesPaths(
            signIn = listOf("/p/ug-login-page/login.html"), checks = emptyList(), orders = "/p/order/index.html",
            track = "/p/tracking/index.html", share = "/p/tracking/index.html",
        ),
        codes = emptyMap(),
        sites = listOf(site("aliexpress.com", true)),
    )

    fun offer(amazon: ShopImportRules = amazon(), vararg others: ShopImportRules) = ShopImportResponse(schema = 1, shops = listOf(amazon) + others)
}

/**
 * The shop's pages as a test drives them: each page made lands in [made], a plain view that loads nothing; a test tells
 * the frame where the page is through its [FakeShopWebPage.events]. With [failing], no page can be made. With [shop],
 * a local fake shop: a page loads each address at once, and the shop reader answers there what [shop] gives for it
 * (null for a page that never loads), what [sampled] gives where it is asked to mask the page, whether a masked page
 * is still all masked as [masked] says, asked each time in turn, what [sharing] gives where it is asked for a share
 * link, and the shop's answer to it as [shared] gives it. An address in [unfinished] comes and never loads to its end, and
 * one in [failures] fails as they say, on the pages [refuses] says, by their place among those made. Without [shop], the reader answers [reading] wherever it is
 * asked, as on the sign-in frame's page: by default the orders of a reader signed in, so a frame told it is at the
 * orders connects.
 */
class FakeShopWebPages : ShopWebPages {
    val made = mutableListOf<FakeShopWebPage>()
    var failing = false
    var shop: ((String) -> String?)? = null
    var reading: String? = FakeShop.NO_ORDERS
    var sampled: ((String) -> String?)? = null
    var masked: (Int) -> Boolean = { true }
    var sharing: ((String) -> String?)? = null
    var shared: ((String) -> String?)? = null
    var unfinished: Set<String> = emptySet()
    var failures: Map<String, ShopReadFailure> = emptyMap()
    var refuses: (Int) -> Boolean = { true }

    override fun page(context: Context, profile: String, computer: Boolean, keeps: (String) -> Boolean, events: ShopWebEvents): ShopWebPage {
        if (failing) throw IllegalStateException("No WebView.")
        val fails = if (refuses(made.size + 1)) failures else emptyMap()
        return FakeShopWebPage(View(context), profile, keeps, events, shop, sampled, masked, sharing, shared, computer, fails) { reading }
            .also { it.unfinished = unfinished }.also { made += it }
    }

    /** The profiles forgotten, in order. */
    val forgotten = mutableListOf<String>()

    /** The profiles a sweep may delete: all of them, unless a test says otherwise. */
    var deletable: (String) -> Boolean = { true }

    override fun forget(profile: String, hosts: List<String>) {
        forgotten += profile
    }

    override fun sweep(profiles: Set<String>): Set<String> = profiles.filter(deletable).toSet()
}

/**
 * A page the frame or a read holds: what it was asked to load, its reloads, a history a test sets, the scripts run on
 * it, the pictures taken of it and whether it was torn down. On a [shop]'s page an address loads on the main thread's
 * next turn; a script that masks it answers what [sampled] gives, the page stays masked as [masked] says for each time
 * it is asked, and its picture is a grey page. Asked for a share link, the reader answers what [sharing] gives (as for a
 * read where none), and the shop's answer reads as [shared] gives it.
 */
class FakeShopWebPage(
    override val view: View,
    val profile: String,
    val keeps: (String) -> Boolean,
    val events: ShopWebEvents,
    private val shop: ((String) -> String?)? = null,
    private val sampled: ((String) -> String?)? = null,
    private val masked: (Int) -> Boolean = { true },
    private val sharing: ((String) -> String?)? = null,
    private val shared: ((String) -> String?)? = null,
    /** Whether the page tells the shop it is a computer's browser, as the shop's rules ask. */
    val computer: Boolean = false,
    private val failures: Map<String, ShopReadFailure> = emptyMap(),
    private val reading: () -> String? = { null },
) : ShopWebPage {
    val loads = mutableListOf<String>()
    var reloads = 0
    var backs = 0
    var history = false
    var torn = 0
    var pictures = 0
    val scripts = mutableListOf<String>()

    /** How many times the page was asked whether it is still all masked. */
    var maskChecks = 0

    /** The addresses whose page is read but never finishes loading, as one whose pictures don't come; the one left by a new load finishes then. */
    var unfinished: Set<String> = emptySet()
    override var failure: ShopReadFailure? = null
    private val main = Handler(Looper.getMainLooper())

    override fun load(url: String) {
        val left = loads.lastOrNull()
        loads += url
        failure = failures[url]
        if (left in unfinished) events.finished(left!!)
        val fails = failure?.reason
        if (fails == null && shop?.invoke(url) == null) return
        main.post {
            if (torn > 0) return@post
            if (fails == ShopReadFailureReason.OffSite) return@post events.refused()
            if (fails == ShopReadFailureReason.Network) return@post events.failed()
            events.waiting(false)
            events.at(url, error = fails == ShopReadFailureReason.Http)
            if (url !in unfinished) events.finished(url)
        }
    }

    override fun evaluate(script: String, answer: (String?) -> Unit) {
        scripts += script
        val at = loads.lastOrNull()
        if (script == SHOP_PAGE_MASKED) {
            val still = masked(maskChecks++)
            main.post { answer(if (torn > 0 || at == null) null else if (still) "\"masked\"" else "\"changed\"") }
            return
        }
        val reader = when {
            script == SHOP_SHARED -> shared
            script.contains(SAMPLE) -> sampled
            script.contains(SHARE) && sharing != null -> sharing
            else -> shop ?: { _ -> reading() }
        }
        main.post { answer(if (torn > 0 || at == null) null else reader?.invoke(at)) }
    }

    override fun picture(width: Int, answer: (Bitmap?) -> Unit) {
        pictures++
        main.post {
            answer(if (torn > 0) null else Bitmap.createBitmap(width.coerceAtMost(PICTURE_WIDTH), PICTURE_HEIGHT, Bitmap.Config.ARGB_8888).apply { eraseColor(Color.LTGRAY) })
        }
    }

    override fun reload() {
        reloads++
    }

    override fun canGoBack(): Boolean = history

    override fun goBack() {
        backs++
    }

    override fun tearDown() {
        torn++
    }

    private companion object {
        /** What the reader is called with to mask the page. */
        const val SAMPLE = "{\"sample\":true}"

        /** What the reader is called with to ask for a share link. */
        const val SHARE = ",{\"share\":"
        const val PICTURE_WIDTH = 360
        const val PICTURE_HEIGHT = 640
    }
}

/**
 * A local fake shop on amazon.fr: what the shop reader answers on its pages, with made-up orders and numbers. Its
 * orders page has an order of two packages on their way (one a carrier's, one Amazon delivers itself), an order not
 * shipped yet, a gift card with nothing to send and a lamp delivered; each package's Track page says where it is.
 */
object FakeShop {
    const val ORDERS = "https://www.amazon.fr/your-orders/orders"
    const val KETTLE = "171-0000001-0000001"
    const val NOTEBOOK = "171-0000002-0000002"
    const val GIFT_CARD = "D01-0000003-0000003"
    const val LAMP = "171-0000004-0000004"

    /** The carrier's number, the number Amazon delivers under, and the lamp's. */
    const val CARRIER_NUMBER = "6A00000000011"
    const val AMAZON_NUMBER = "TBA000000000012"
    const val LAMP_NUMBER = "6A00000000014"

    /** The rules as the server serves them, which the reader takes: the fake shop doesn't run it. */
    const val SERVED = """{"shop":"amazon"}"""

    fun track(order: String, shipment: String) =
        "https://www.amazon.fr/progress-tracker/package?orderId=$order&shipmentId=$shipment&packageIndex=0"

    fun key(order: String, shipment: String) = "$order/$shipment/0"

    /** The shop's pages by address; [carrierNumber] for the kettle's, which a test may make one already in Peek. */
    fun pages(carrierNumber: String = CARRIER_NUMBER): Map<String, String> = mapOf(
        ORDERS to orders(
            order(KETTLE, "2026-12-10", listOf(KETTLE_NAME, TEA), box(KETTLE, "S1", KETTLE_NAME, "Arriving Tuesday"), box(KETTLE, "S2", TEA, "Out for delivery")),
            order(NOTEBOOK, "2026-12-09", listOf("Paperback notebook")),
            order(GIFT_CARD, "2026-12-08", listOf("Gift card"), nothing = true),
            order(LAMP, "2026-12-01", listOf("Desk lamp"), box(LAMP, "S4", "Desk lamp", "Delivered 4 December")),
        ),
        track(KETTLE, "S1") to parcel(KETTLE, "S1", carrierNumber, "Colissimo", "in_transit", "Arriving Tuesday"),
        track(KETTLE, "S2") to parcel(KETTLE, "S2", AMAZON_NUMBER, "Amazon", "out_for_delivery", "Out for delivery"),
        track(LAMP, "S4") to parcel(LAMP, "S4", LAMP_NUMBER, "Colissimo", "delivered", "Delivered 4 December"),
    )

    /** An orders page with only the gift card: nothing to pick. */
    fun nothing(): Map<String, String> = mapOf(ORDERS to orders(order(GIFT_CARD, "2026-12-08", listOf("Gift card"), nothing = true)))

    /** An orders page with no order on it, which the reader understands: the reader is signed in. */
    const val NO_ORDERS = """{"schema":1,"rules":"2026-12-12.1","page":"orders","understood":true,"orders":[]}"""

    /** An orders page whatever reads it can't make sense of: the shop changed it, or serves it before its sign-in. */
    const val NOT_UNDERSTOOD = """{"schema":1,"rules":"2026-12-12.1","page":"orders","understood":false,"orders":[]}"""
    const val SIGN_IN = """{"schema":1,"rules":"2026-12-12.1","page":"signIn","understood":true}"""
    const val CHECK = """{"schema":1,"rules":"2026-12-12.1","page":"check","understood":true}"""

    private const val KETTLE_NAME = "Synthetic kettle, 1.7 litres, brushed steel with a blue light"
    private const val TEA = "Loose-leaf tea, 100 g"

    private fun answer(page: String) = JSONObject().put("schema", 1).put("rules", "2026-12-12.1").put("page", page).put("understood", true)

    private fun orders(vararg orders: JSONObject) = answer("orders").put("orders", JSONArray(orders.toList())).toString()

    private fun order(order: String, placed: String, items: List<String>, vararg boxes: JSONObject, nothing: Boolean = false) =
        JSONObject().put("order", order).put("placed", placed).put("items", JSONArray(items)).put("packages", JSONArray(boxes.toList()))
            .put("nothing", nothing)

    private fun box(order: String, shipment: String, item: String, status: String) =
        JSONObject().put("order", order).put("shipment", shipment).put("index", "0").put("track", track(order, shipment))
            .put("items", JSONArray(listOf(item))).put("status", status)

    private fun parcel(order: String, shipment: String, number: String, carrier: String, stage: String, text: String): String {
        val update = JSONObject().put("at", "2026-12-11T08:12:00+01:00").put("text", "Left the sorting centre").put("place", "Lyon")
        val parcel = JSONObject().put("order", order).put("shipment", shipment).put("index", "0").put("number", number)
            .put("carrier", carrier).put("stage", stage).put("text", text).put("updates", JSONArray(listOf(update)))
        return answer("track").put("parcel", parcel).toString()
    }
}
