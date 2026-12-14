package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.ApiJson
import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.OrderStage
import com.plhery.peekdeliverytracker.core.api.ShopPageCensus
import com.plhery.peekdeliverytracker.core.api.ShopPageSampleRequest
import com.plhery.peekdeliverytracker.core.api.ShopPageSampleRequestWhy
import com.plhery.peekdeliverytracker.core.api.ShopReadResultRequest
import com.plhery.peekdeliverytracker.core.api.ShopReadResultRequestOutcome
import com.plhery.peekdeliverytracker.core.api.ShopReadingRequest
import com.plhery.peekdeliverytracker.core.api.ShopReadingRequestStatus
import com.plhery.peekdeliverytracker.core.api.ShopReadingUpdate
import com.plhery.peekdeliverytracker.core.api.TrackingStage
import java.text.Normalizer
import java.time.Instant
import java.time.LocalDate
import java.util.Base64
import java.util.Locale
import java.util.UUID
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive

// Reading a shop's orders: what the shop reader (shared/shop-import/reader.js, ShopReader.js in the apps) answers on a
// page of the reader's account, and the list of packages Peek makes of it for the reader to pick from.

/** What the shop reader answers on a page. Every field is optional: a page it can't read answers little. */
@Serializable
data class ShopReaderAnswer(
    val schema: Int? = null,
    /** The rules' version it read the page with. */
    val rules: String? = null,
    /** `orders`, `track`, `signIn`, `check` or `other`. */
    val page: String? = null,
    /** Whether it found what such a page holds: false where the shop changed its page. */
    val understood: Boolean? = null,
    val orders: List<ShopReaderOrder>? = null,
    /** The orders page's next page, on the site. */
    val next: String? = null,
    val parcel: ShopReaderParcel? = null,
    /** What a page it didn't understand is made of, in counts and shapes: kept as the reader wrote it. */
    val census: JsonObject? = null,
    /** The page masked, where it was asked to mask it; null where it refused (a sign-in or check page, one off the site). */
    val sample: ShopReaderSample? = null,
) {
    /** [census] as the server takes it; null where there is none, or it isn't one (a sign-in page's). */
    val pageCensus: ShopPageCensus?
        get() = census?.let {
            try {
                ApiJson.decodeFromJsonElement(ShopPageCensus.serializer(), it)
            } catch (_: Exception) {
                null
            }
        }

    companion object {
        /** The answer in the JSON the web view hands back, or null for none (the page threw, or it isn't JSON). */
        fun of(json: String?): ShopReaderAnswer? = try {
            json?.takeIf { it != "null" }?.let { ApiJson.decodeFromString(serializer(), it) }
        } catch (_: Exception) {
            null
        }
    }
}

/** A page the reader masked: its layout, every word and number turned into its shape, and whether it was cut short. */
@Serializable
data class ShopReaderSample(
    val layout: String? = null,
    val cut: Boolean? = null,
)

/** An order on the orders page, newest first: its number, day, items and a package per Track link. */
@Serializable
data class ShopReaderOrder(
    val order: String? = null,
    /** The day it was placed, `2026-12-08`. */
    val placed: String? = null,
    val items: List<String>? = null,
    val packages: List<ShopReaderPackage>? = null,
    /** An order with nothing to send (an e-book, a gift card). */
    val nothing: Boolean? = null,
    /** How far the shop has it, as an order stage (`preparing`), when its page says: Temu's do, Amazon's don't. */
    val stage: String? = null,
) {
    /** [stage] as Peek's order stage; none when absent or not one of them. */
    val orderStage: OrderStage? get() = OrderStage.entries.firstOrNull { it.rawValue == stage }
}

/**
 * A package of an order, by its Track link, with the items and status line of its box; where the orders page names them
 * (Temu's, Shein's), its number, carrier and stage too.
 */
@Serializable
data class ShopReaderPackage(
    val order: String? = null,
    val shipment: String? = null,
    val item: String? = null,
    val index: String? = null,
    val track: String? = null,
    val items: List<String>? = null,
    val status: String? = null,
    val number: String? = null,
    val carrier: String? = null,
    /** A Track page's stage (`delivered`). */
    val stage: String? = null,
) {
    /** What tells it from the order's other packages, from read to read. */
    val key: String get() = listOf(order.orEmpty(), shipment ?: item.orEmpty(), index.orEmpty()).joinToString("/")

    /** What the orders page says of it where it names its number, as its Track page would: a read opens no Track page for it. */
    val said: ShopReaderParcel?
        get() = number?.let { ShopReaderParcel(order = order, shipment = shipment, index = index, stage = stage, number = it, carrier = carrier) }
}

/** A package's Track page: its number, carrier, status and updates. */
@Serializable
data class ShopReaderParcel(
    val order: String? = null,
    val shipment: String? = null,
    val index: String? = null,
    val code: String? = null,
    val stage: String? = null,
    val text: String? = null,
    val number: String? = null,
    val carrier: String? = null,
    val updates: List<ShopReaderUpdate>? = null,
) {
    val trackingStage: TrackingStage? get() = stage?.let(TrackingStage::fromRawValue)
}

/** One of a Track page's updates, its time with its offset. */
@Serializable
data class ShopReaderUpdate(
    val at: String? = null,
    val text: String? = null,
    val place: String? = null,
    val code: String? = null,
    val stage: String? = null,
)

/**
 * The script a web view runs on a shop's page: the reader ([source], ShopReader.js) called with the page, the shop's
 * [rules] as the server serves them (a JSON object, which is JavaScript too) and the [site]. It answers the reader's
 * object, or null where it throws. With [sample], the reader masks the page in place and answers its layout too, and
 * the page is watched from then on: a word, node or picture its own scripts put back means it is no longer all masked
 * ([SHOP_PAGE_MASKED]).
 */
fun shopReaderScript(source: String, rules: String, site: String, sample: Boolean = false): String {
    val call = "($source)(document,location.href,$rules,${JsonPrimitive(site)},Date.now()"
    if (!sample) return "(function(){try{return $call);}catch(e){return null;}})()"
    return "(function(){try{var a=$call,{\"sample\":true});$SHOP_PAGE_WATCH;return a;}catch(e){return null;}})()"
}

/** Watches the page the reader has just masked (`a`): `window.peekMasked` turns false once its scripts put anything back. */
private const val SHOP_PAGE_WATCH =
    "if(a&&a.sample){var w=window;if(w.peekWatch)w.peekWatch.disconnect();w.peekMasked=true;" +
        "w.peekWatch=new MutationObserver(function(rs){rs.forEach(function(r){" +
        "if(r.type==='characterData'||(r.type==='attributes'&&(r.attributeName!=='style'" +
        "||/url\\(/i.test(r.target.getAttribute('style')||'')))){w.peekMasked=false;}" +
        "else if(r.type==='childList'){for(var i=0;i<r.addedNodes.length;i++){var n=r.addedNodes[i];" +
        "if(n.nodeType===1||(n.nodeType===3&&/\\S/.test(n.data))){w.peekMasked=false;}}}});});" +
        "w.peekWatch.observe(document,{subtree:true,childList:true,characterData:true,attributeFilter:" +
        "['src','srcset','poster','style','value','alt','title','placeholder','aria-label','content']});}" +
        "else if(window.peekWatch){window.peekWatch.disconnect();window.peekMasked=false;}"

/** Answers `"masked"` while the page a sample script masked is still all masked: nothing put back since, and the same page. */
const val SHOP_PAGE_MASKED = "(function(){return window.peekMasked===true?'masked':'changed';})()"

/** Whether [SHOP_PAGE_MASKED]'s answer, as the web view gives it (JSON), says the page is still all masked. */
fun shopPageStillMasked(json: String?): Boolean = json == "\"masked\""

/**
 * What the server is told of a read of [site] that ended in [outcome]: one that failed or didn't understand its page
 * brings the census of the last page the reader answered on ([last]) and the version of the [rules] it read with.
 */
fun shopReadResult(site: String, outcome: ShopReadResultRequestOutcome, last: ShopReaderAnswer?, rules: String): ShopReadResultRequest {
    val unread = outcome == ShopReadResultRequestOutcome.Failed || outcome == ShopReadResultRequestOutcome.NotUnderstood
    return ShopReadResultRequest(
        site = site,
        outcome = outcome,
        rulesVersion = if (unread) last?.rules ?: rules else null,
        census = if (unread) last?.pageCensus else null,
    )
}

/** The widest picture of a page sent, in pixels, and its JPEG's quality, 0 to 100. */
const val SHOP_SAMPLE_WIDTH = 1080
const val SHOP_SAMPLE_QUALITY = 60

/** The most bytes the server takes in a page's picture. */
const val MOST_SHOP_SAMPLE_PICTURE = 2_000_000

/**
 * The page a reader chose to send ([why]), as the reader masked it ([answer], run with its `sample`) with its picture
 * ([picture], a JPEG of the masked page): null where the reader refused to mask it, or gave no census or layout, or the
 * picture isn't a JPEG the server takes.
 */
fun shopPageSample(site: String, why: ShopPageSampleRequestWhy, answer: ShopReaderAnswer, picture: ByteArray): ShopPageSampleRequest? {
    val layout = answer.sample?.layout?.takeIf { it.isNotEmpty() } ?: return null
    val census = answer.pageCensus ?: return null
    val jpeg = picture.size in 3..MOST_SHOP_SAMPLE_PICTURE &&
        picture[0] == 0xFF.toByte() && picture[1] == 0xD8.toByte() && picture[2] == 0xFF.toByte()
    if (!jpeg) return null
    return ShopPageSampleRequest(
        site = site, why = why, rulesVersion = answer.rules, census = census, layout = layout,
        layoutCut = answer.sample?.cut == true, screenshot = Base64.getEncoder().encodeToString(picture),
    )
}

/** The most Track pages one read opens, newest orders first (TECH.md, "What a read costs Amazon"). */
const val MOST_TRACK_PAGES = 10

/**
 * The packages of [orders] whose Track page a read opens: on the site, at most [MOST_TRACK_PAGES], newest first, and none
 * whose number the orders page names.
 */
fun trackPages(orders: List<ShopReaderOrder>): List<ShopReaderPackage> =
    orders.flatMap { it.packages.orEmpty() }.filter { it.track != null && it.number == null }.distinctBy { it.key }.take(MOST_TRACK_PAGES)

/** One line of the pick list: a package, or an order that has none yet. */
data class ShopPick(
    /** What tells it apart in the list, and from read to read. */
    val key: String,
    val kind: Kind,
    /** Its place among its order's packages, from 1, and how many the order has. */
    val index: Int,
    val of: Int,
    /** The carrier the shop names, in its words; null where it names none. */
    val carrier: String?,
    /** Whether the shop delivers it itself (Amazon's own delivery). */
    val byShop: Boolean,
    /** The carrier's number, as the shop shows it. */
    val number: String?,
    /** The shop's own words for where it is. */
    val status: String?,
    val stage: TrackingStage?,
    /** What is in it, as the shop names it. */
    val items: List<String>,
    /** Its Track page, as read, for the parcels the phone follows. */
    val reading: ShopReaderParcel?,
) {
    enum class Kind {
        /** On its way: ticked. */
        OnTheWay,

        /** Delivered already: not ticked. */
        Delivered,

        /** No number yet: kept as an order, which takes the number when it ships. Ticked. */
        NotShipped,

        /** Its number is in Peek already. */
        InPeek,

        /** Nothing to send (an e-book, a gift card), or delivered without a number. */
        Nothing,
    }

    /** Whether the reader can tick it. */
    val pickable: Boolean get() = kind == Kind.OnTheWay || kind == Kind.Delivered || kind == Kind.NotShipped

    /** Whether it is ticked as the list opens. */
    val ticked: Boolean get() = kind == Kind.OnTheWay || kind == Kind.NotShipped
}

/** An order of the pick list: its day, items and its packages' lines. */
data class ShopPickOrder(
    val order: String?,
    val placed: LocalDate?,
    val items: List<String>,
    val picks: List<ShopPick>,
    /** How far the shop has it, when its page says. */
    val stage: OrderStage? = null,
) {
    /** Whether it goes under Delivered: none of its packages is still to come. */
    val delivered: Boolean
        get() = picks.all { it.kind == ShopPick.Kind.Delivered || it.kind == ShopPick.Kind.Nothing || it.stage == TrackingStage.Delivered }
}

/** The pick list: the orders with something still to come, then those delivered, each newest first. */
data class ShopPickList(val onTheWay: List<ShopPickOrder>, val delivered: List<ShopPickOrder>) {
    val orders: List<ShopPickOrder> get() = onTheWay + delivered
    val picks: List<ShopPick> get() = orders.flatMap { it.picks }
    val isEmpty: Boolean get() = orders.isEmpty()
}

/**
 * The pick list of [orders], with the Track pages read ([readings], by [ShopReaderPackage.key]): a package's number in
 * Peek already ([inPeek], numbers as [shopNumber] writes them) is shown as such, and so is a line added from an earlier
 * list ([added], by key: a package added as a parcel, or a line not shipped yet kept as an order, whose order's own line
 * keeps its packages not shipped too); one its shop delivers itself is the shop's, [shop] being its name ("Amazon"). A
 * package whose number the orders page names is read from it ([ShopReaderPackage.said]); one whose page wasn't read this
 * time (past [MOST_TRACK_PAGES], or it didn't answer) is left for the next read, and so is an order left with none.
 */
fun shopPickList(
    orders: List<ShopReaderOrder>,
    readings: Map<String, ShopReaderParcel>,
    inPeek: Set<String>,
    shop: String,
    added: Map<String, ShopImport> = emptyMap(),
): ShopPickList {
    val made = orders.map { order ->
        val packages = order.packages.orEmpty()
        val orderKey = shopOrderKey(order.order)
        val waiting = { key: String -> if (added[key] != null || added[orderKey]?.order != null) ShopPick.Kind.InPeek else ShopPick.Kind.NotShipped }
        val picks = if (packages.isEmpty()) {
            val kind = if (order.nothing == true) ShopPick.Kind.Nothing else waiting(orderKey)
            listOf(ShopPick(orderKey, kind, 1, 1, null, false, null, null, null, order.items.orEmpty(), null))
        } else {
            packages.mapIndexedNotNull { index, box ->
                val read = readings[box.key]
                val reading = read ?: box.said ?: return@mapIndexedNotNull null
                val number = reading.number?.let(::shopNumber)?.takeIf { it.isNotEmpty() }
                val stage = reading.trackingStage
                val kind = when {
                    number != null && (number in inPeek || added[box.key]?.parcel != null) -> ShopPick.Kind.InPeek
                    number != null -> if (stage == TrackingStage.Delivered) ShopPick.Kind.Delivered else ShopPick.Kind.OnTheWay
                    stage == TrackingStage.Delivered -> ShopPick.Kind.Nothing
                    else -> waiting(box.key)
                }
                ShopPick(
                    key = box.key,
                    kind = kind,
                    index = index + 1,
                    of = packages.size,
                    carrier = reading.carrier,
                    byShop = reading.carrier?.let { fold(it) == fold(shop) } == true,
                    number = number,
                    status = reading.text ?: box.status,
                    stage = stage,
                    items = box.items.orEmpty().ifEmpty { if (packages.size == 1) order.items.orEmpty() else emptyList() },
                    reading = read,
                )
            }
        }
        ShopPickOrder(order.order, order.placed?.let(::day), order.items.orEmpty(), picks, order.orderStage)
    }.filter { it.picks.isNotEmpty() }
    return ShopPickList(made.filterNot { it.delivered }, made.filter { it.delivered })
}

/** The key of an order's own line, which stands for it while it has no package: its number and a slash. */
fun shopOrderKey(order: String?): String = "${order.orEmpty()}/"

/**
 * The packages of [list] that give an order Peek keeps without a number ([kept], the order's id by the key of the line
 * it was kept from, for the orders still waiting) its number: in each order, the first package with a number, on its
 * way or delivered, whose own line was kept, or whose order's was. Each order is given one number.
 */
fun shopNumbering(list: ShopPickList, kept: Map<String, UUID>): List<Triple<ShopPick, ShopPickOrder, UUID>> {
    val given = mutableSetOf<UUID>()
    return list.orders.flatMap { order ->
        order.picks.mapNotNull { pick ->
            if (pick.number == null || (pick.kind != ShopPick.Kind.OnTheWay && pick.kind != ShopPick.Kind.Delivered)) return@mapNotNull null
            val id = kept[pick.key] ?: kept[shopOrderKey(order.order)] ?: return@mapNotNull null
            if (!given.add(id)) return@mapNotNull null
            Triple(pick, order, id)
        }
    }
}

/** A tracking number as the pick list compares it with Peek's: capitals, without spaces or dashes. */
fun shopNumber(number: String): String = number.uppercase(Locale.ROOT).filter { it.isLetterOrDigit() }

/**
 * The name a parcel added from the pick list takes: its first item, else its order's, else the shop's name. A shop's
 * names are long: it keeps their first words, up to [MOST_LABEL_LENGTH] characters.
 */
fun shopLabel(pick: ShopPick, order: ShopPickOrder, shop: String): String {
    val name = (pick.items.firstOrNull() ?: order.items.firstOrNull())?.trim()?.takeIf { it.isNotEmpty() } ?: return shop
    if (name.length <= MOST_LABEL_LENGTH) return name
    val cut = name.take(MOST_LABEL_LENGTH + 1)
    val words = cut.substringBeforeLast(' ', "").trimEnd { !it.isLetterOrDigit() }
    return words.ifEmpty { name.take(MOST_LABEL_LENGTH).let { if (it.last().isHighSurrogate()) it.dropLast(1) else it } }
}

/**
 * The carrier a package's [number] is filed under: the one its shape names, else among the carriers it fits the one
 * whose name is the shop's word for it ([named]), else the first that fits, else none known (the server's own choice).
 */
fun shopCarrier(number: String, named: String?, catalog: CarrierCatalog = CarrierCatalog.shared): CarrierId {
    val match = catalog.detect(number)
    if (match.confidence == CarrierMatch.Confidence.High && match.carrier != CarrierId.Unknown) return match.carrier
    val candidates = match.preferred + match.candidates
    val word = named?.let(::fold)?.takeIf { it.isNotEmpty() }
    val byName = word?.let { candidates.firstOrNull { fold(catalog.info(it).displayName) == word } }
    return byName ?: candidates.firstOrNull() ?: CarrierId.Unknown
}

/** What the phone read on [pick]'s Track page, as the server takes it for a parcel it follows from the phone. */
fun shopReadingRequest(pick: ShopPick, site: String, rulesVersion: String, readAt: Instant): ShopReadingRequest? {
    val reading = pick.reading ?: return null
    val updates = reading.updates.orEmpty().mapNotNull { update ->
        val at = update.at ?: return@mapNotNull null
        val text = update.text ?: return@mapNotNull null
        ShopReadingUpdate(at = at, text = text, place = update.place, code = update.code, stage = update.stage?.let(TrackingStage::fromRawValue))
    }.take(MOST_READING_UPDATES)
    val status = if (reading.code != null || reading.stage != null || reading.text != null) {
        ShopReadingRequestStatus(code = reading.code, stage = reading.trackingStage, text = reading.text)
    } else {
        null
    }
    return ShopReadingRequest(site = site, rulesVersion = rulesVersion, readAt = readAt.toString(), status = status, updates = updates)
}

private fun day(value: String): LocalDate? = try {
    LocalDate.parse(value)
} catch (_: Exception) {
    null
}

/** Lowercase, without accents or what isn't a letter or digit: how names are compared. */
private fun fold(value: String): String =
    Normalizer.normalize(value, Normalizer.Form.NFD).replace(Regex("\\p{M}+"), "").lowercase(Locale.ROOT).filter { it.isLetterOrDigit() }

private const val MOST_LABEL_LENGTH = 40
private const val MOST_READING_UPDATES = 50
