package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.ApiJson
import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.OrderStage
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.ParcelOrder
import com.plhery.peekdeliverytracker.core.api.ShopLinkParcel
import com.plhery.peekdeliverytracker.core.api.ShopLinkResponse
import com.plhery.peekdeliverytracker.core.api.ShopPageCensus
import com.plhery.peekdeliverytracker.core.api.ShopPageSampleRequest
import com.plhery.peekdeliverytracker.core.api.ShopPageSampleRequestWhy
import com.plhery.peekdeliverytracker.core.api.ShopReadFailure
import com.plhery.peekdeliverytracker.core.api.ShopReadResultRequest
import com.plhery.peekdeliverytracker.core.api.ShopReadResultRequestOutcome
import com.plhery.peekdeliverytracker.core.api.ShopReadingRequest
import com.plhery.peekdeliverytracker.core.api.ShopReadingRequestStatus
import com.plhery.peekdeliverytracker.core.api.ShopReadingUpdate
import com.plhery.peekdeliverytracker.core.api.ShopReturn
import com.plhery.peekdeliverytracker.core.api.ShopReturnReading
import com.plhery.peekdeliverytracker.core.api.TrackingStage
import java.text.Normalizer
import java.time.Duration
import java.time.Instant
import java.time.LocalDate
import java.time.temporal.ChronoUnit
import java.util.Base64
import java.util.Locale
import java.util.UUID
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive

// Reading a shop's orders: what the shop reader (shared/shop-import/reader.js, ShopReader.js in the apps) answers on a
// page of the reader's account, the list of packages Peek makes of it, and which of them a read adds by itself.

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
    /**
     * Whether it asked the shop for a parcel's share link, asked to on its Track page, or on the orders page with its
     * order and shipment: the shop's answer comes in later ([SHOP_SHARED]). Null where the shop's rules have no way to ask.
     */
    val share: Boolean? = null,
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
    /**
     * How far its return has come where its box says it goes back to the shop: `under_way`, `back` once the shop has it, or
     * `refunded` where the box says only that the money went back.
     */
    val returned: String? = null,
    /** The shop's words for that. */
    val returnText: String? = null,
    /** Its box says that it doesn't go back. */
    val stays: Boolean? = null,
) {
    val trackingStage: TrackingStage? get() = stage?.let(TrackingStage::fromRawValue)

    /** It goes back to the shop, or is there. Money back alone says nothing of where the package is, which may still come. */
    val goesBack: Boolean get() = returned == "under_way" || returned == "back"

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
 * ([SHOP_PAGE_MASKED]). With [share], on a Track page, the reader asks the shop for the parcel's share link, whose
 * answer [SHOP_SHARED] then reads.
 */
fun shopReaderScript(source: String, rules: String, site: String, sample: Boolean = false, share: Boolean = false): String {
    val call = "($source)(document,location.href,$rules,${JsonPrimitive(site)},Date.now()"
    if (share) return "(function(){try{return $call,{\"share\":true});}catch(e){return null;}})()"
    if (!sample) return "(function(){try{return $call);}catch(e){return null;}})()"
    return "(function(){try{var a=$call,{\"sample\":true});$SHOP_PAGE_WATCH;return a;}catch(e){return null;}})()"
}

/** [shopReaderScript] on a page that may still be loading: null until the whole page the shop sent is in, pictures or not. */
fun shopReadyScript(source: String, rules: String, site: String): String =
    "(function(){return document.readyState==='loading'?null:${shopReaderScript(source, rules, site)};})()"

/**
 * The script that asks the shop for the share link of [wanted] on the orders page that lists it (the reader with its
 * order and shipment as `share`), whose answer [SHOP_SHARED] then reads.
 */
fun shopListedShareScript(source: String, rules: String, site: String, wanted: ShopReaderPackage): String {
    val share = JsonObject(listOfNotNull(wanted.order?.let { "order" to JsonPrimitive(it) }, wanted.shipment?.let { "shipment" to JsonPrimitive(it) }).toMap())
    return "(function(){try{return ($source)(document,location.href,$rules,${JsonPrimitive(site)},Date.now(),{\"share\":$share});}" +
        "catch(e){return null;}})()"
}

/** Answers the shop's answer to a share link asked for once it has come, `{"link": …}` (null where it gave none), else null. */
const val SHOP_SHARED =
    "(function(){var s=window.peekShare;return s&&s.done===true?{link:typeof s.link==='string'?s.link:null}:null;})()"

/** The shop's answer to a share link asked for, as [SHOP_SHARED] reads it: its [link], null where it gave none. */
@Serializable
data class ShopShared(val link: String? = null) {
    companion object {
        /** The answer in the JSON the web view hands back: null while it hasn't come. */
        fun of(json: String?): ShopShared? = try {
            json?.takeIf { it != "null" }?.let { ApiJson.decodeFromString(serializer(), it) }
        } catch (_: Exception) {
            null
        }
    }
}

/** The parcel Peek's server follows by a shop's share link, among what Peek read of the link: null where it names none. */
fun shopSharedParcel(answer: ShopLinkResponse): ShopLinkParcel? =
    answer.parcels.firstOrNull { it.carrier == CarrierId.AmazonOrder.rawValue && !it.trackingUrl.isNullOrEmpty() }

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
 * brings the census of the last page the reader answered on ([last]), the version of the [rules] it read with, and why
 * the page didn't come, or where off the site it was sent ([failure]).
 */
fun shopReadResult(
    site: String,
    outcome: ShopReadResultRequestOutcome,
    last: ShopReaderAnswer?,
    rules: String,
    failure: ShopReadFailure? = null,
): ShopReadResultRequest {
    val unread = outcome == ShopReadResultRequestOutcome.Failed || outcome == ShopReadResultRequestOutcome.NotUnderstood
    return ShopReadResultRequest(
        site = site,
        outcome = outcome,
        rulesVersion = if (unread) last?.rules ?: rules else null,
        census = if (unread) last?.pageCensus else null,
        failure = if (unread) failure else null,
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

/** The most Track pages one read opens ([trackPages], [trackPlan]), one after another. */
const val MOST_TRACK_PAGES = 10

/** How many of them stay for the packages still to come that aren't in Peek, however many open parcels are. */
const val MOST_NEW_PAGES = 3

/**
 * How long the Track page of a parcel Peek's server follows by its share link isn't opened again while the server says
 * nothing new of it ([shopPageDue]).
 */
val SHOP_PAGE_AGAIN: Duration = Duration.ofHours(3)

/**
 * How long reads may stop at the orders page that joins the last read's list ([shopOlder]): the next one after that
 * reads all the pages again.
 */
val SHOP_WHOLE_LIST_AGE: Duration = Duration.ofHours(24)

/**
 * How soon Amazon's Track page is read while it still loads its pictures ([shopReadyScript]), and how long after it has
 * loaded one the reader doesn't understand is given up, in milliseconds.
 */
const val TRACK_PAGE_PACE = 2_000L
const val TRACK_PAGE_SETTLES = 5_000L

/**
 * How soon a page that hasn't loaded to its end is read as it stands ([shopReadyScript]), in milliseconds: one picture or
 * script that never comes would keep it loading, its orders shown long since.
 */
const val SLOW_PAGE = 8_000L

/** The most orders pages one read opens: the newest orders, then the next ones (Amazon's phone page shows ten). */
const val MOST_ORDERS_PAGES = 3

/** How many days after its order a package whose stage the shop doesn't say is still added by itself ([ShopPick.old]). */
const val MOST_ORDER_DAYS = 60

/** The most share links one read asks the shop for, and how long each is waited for, past the reader's own wait. */
const val MOST_SHARES = 5
const val SHARE_TIMEOUT = 10_000L

/**
 * The most share links one read asks the orders page for ([shopListedShares]), and how long it waits before the next, in
 * milliseconds: Temu refuses one asked right after another.
 */
const val MOST_LISTED_SHARES = 10
const val LISTED_SHARE_PAUSE = 1_000L

/** How old a parcel's share link from the orders page is when a read gives it another: Temu's opens for 15 days. */
val LISTED_SHARE_AGE: Duration = Duration.ofDays(10)

/**
 * How long a parcel in Peek whose link didn't come, or couldn't be given to it, waits before a read asks for one again;
 * and how long a link the shop gave is as good as a new one.
 */
val LISTED_SHARE_AGAIN: Duration = Duration.ofDays(1)

/**
 * The packages of [orders] whose Track page a read opens: on the site, at most [MOST_TRACK_PAGES], newest first, and none
 * whose number the orders page names, nor one added as a parcel Peek follows without the phone ([settled]). Amazon's
 * reads open those [trackPlan] says.
 */
fun trackPages(orders: List<ShopReaderOrder>, settled: Set<String> = emptySet()): List<ShopReaderPackage> =
    orders.flatMap { it.packages.orEmpty() }.filter { it.track != null && it.number == null && it.key !in settled }
        .distinctBy { it.key }.take(MOST_TRACK_PAGES)

/** The Track pages a read of Amazon opens ([trackPlan]). */
data class ShopTrackPlan(
    /** The packages whose page is opened, in turn. */
    val open: List<ShopReaderPackage> = emptyList(),
    /** The delivered ones whose page is opened after those, once the list shows. */
    val later: List<ShopReaderPackage> = emptyList(),
    /** Those the last read left for this one ([ShopReadKept.later]) that find no room in it either, by key: the next read's. */
    val over: List<String> = emptyList(),
    /**
     * What the last read's pages said of the packages that have arrived, and of the open parcels the server follows whose
     * page stays closed, by key: it is this read's too.
     */
    val known: Map<String, ShopReaderParcel> = emptyMap(),
    /** What the last read's pages said of the other parcels in Peek whose page stays closed, by key: for the list only. */
    val earlier: Map<String, ShopReaderParcel> = emptyMap(),
    /** The open parcels in Peek the orders pages no longer list. */
    val unlisted: List<ShopReaderPackage> = emptyList(),
    /** How many packages' pages stay closed for what is known of them. */
    val skipped: Int = 0,
)

/**
 * The Track pages a read of Amazon opens for [orders], what the orders pages list, against the site's last read on this
 * device ([last]), and what it takes from that read instead ([ShopTrackPlan]). [added] are the site's lines in Peek, by
 * key, [shared] the keys of those followed by a share link and still to come ([shopPageReads]), [phone] the parcels only
 * the phone follows, [parcels] those in Peek, and [waiting] the orders kept without a number.
 *
 * - A package the last read saw delivered isn't opened again, nor one in Peek that is delivered there or that Peek
 *   follows without the phone.
 * - An open parcel in Peek goes first, the one read longest ago before the others, by the link kept of its page where
 *   the orders pages no longer list it; [shopPageDue] says when it is opened again. Until then the server is sent again
 *   what the page said, which one just added, or a send that failed, still owes it.
 * - Then the packages not in Peek still to come, newest first: [MOST_NEW_PAGES] pages stay for them. Those the orders
 *   page says were delivered are read once the list shows ([ShopTrackPlan.later]). One the last read listed without trying
 *   its page isn't opened once delivered, unless that read was given up before its turn ([ShopReadKept.later]), an order
 *   in Peek waits for its number, or its parcel was deleted from Peek since ([gone], by key), which the list offers again.
 * - One that goes back to the shop has nothing more to tell: its page is opened only for an order that waits for its
 *   number, or for a parcel deleted from Peek.
 * - One whose page told nothing waits [SHOP_PAGE_AGAIN] while the orders page says the same, and isn't opened again once
 *   delivered, unless an order waits for its number. One whose page didn't load is tried again at the next read, after
 *   the others; one delivered, [SHOP_PAGE_AGAIN] later.
 */
fun trackPlan(
    orders: List<ShopReaderOrder>,
    last: ShopReadKept? = null,
    added: Map<String, ShopImport> = emptyMap(),
    shared: Set<String> = emptySet(),
    phone: Set<UUID> = emptySet(),
    parcels: List<Parcel> = emptyList(),
    waiting: List<ParcelOrder> = emptyList(),
    gone: Set<String> = emptySet(),
    now: Instant,
): ShopTrackPlan {
    val inPeek = parcels.associateBy { it.id }
    val before = last?.orders.orEmpty().flatMap { it.packages.orEmpty() }.distinctBy { it.key }.associateBy { it.key }
    val keptIds = waiting.map { it.id }.toSet()
    val keptNumbers = waiting.mapNotNull { order -> order.shopOrder?.let(::shopNumber) }.toSet()
    val known = mutableMapOf<String, ShopReaderParcel>()
    val earlier = mutableMapOf<String, ShopReaderParcel>()
    val unlisted = mutableListOf<ShopReaderPackage>()
    val turns = mutableListOf<Pair<ShopReaderPackage, Instant>>()
    val new = mutableListOf<ShopReaderPackage>()
    val delivered = mutableListOf<ShopReaderPackage>()
    var skipped = 0

    // Whether the line [key] is a parcel in Peek still to come whose page tells Peek something.
    fun open(key: String): Boolean {
        val id = added[key]?.parcelId ?: return false
        return key in shared || (id in phone && inPeek[id]?.currentStage !in ENDED && inPeek[id]?.shop?.returned == null)
    }
    // Whether an order Peek keeps without a number waits for this package's.
    fun numbers(box: ShopReaderPackage): Boolean =
        listOf(box.key, shopOrderKey(box.order)).any { key -> added[key]?.orderId?.let { it in keptIds } == true } ||
            box.order?.let { shopNumber(it) in keptNumbers } == true
    // The last read saw the package delivered: its reading stands.
    fun done(box: ShopReaderPackage): Boolean {
        val reading = last?.readings?.get(box.key)?.takeIf { it.trackingStage in ENDED } ?: return false
        known[box.key] = reading
        return true
    }
    // The package's page told nothing or didn't load, and it isn't its turn yet.
    fun waits(box: ShopReaderPackage): Boolean {
        val seen = last?.pages?.get(box.key) ?: return false
        val recent = recent(seen.at ?: return false, now, SHOP_PAGE_AGAIN)
        val over = box.trackingStage == TrackingStage.Delivered && !numbers(box)
        if (seen.failed) return over && recent
        return seen.missed == box.status.orEmpty() && (over || recent)
    }
    // [box]'s page stays closed: the list shows what the last read's said.
    fun skip(box: ShopReaderPackage) {
        skipped++
        last?.readings?.get(box.key)?.let { earlier[box.key] = it }
    }
    fun turn(box: ShopReaderPackage) {
        val seen = last?.pages?.get(box.key)
        val parcel = added[box.key]?.parcelId?.let(inPeek::get)
        when {
            done(box) -> skipped++
            shopPageDue(box, seen, parcel, shared = box.key in shared, now) -> turns += box to (seen?.at ?: Instant.MIN)
            box.key in shared && seen?.missed == null -> {
                skipped++
                last?.readings?.get(box.key)?.let { known[box.key] = it }
            }
            else -> skip(box)
        }
    }

    val listed = mutableSetOf<String>()
    for (box in orders.flatMap { it.packages.orEmpty() }) {
        if (box.track == null || box.number != null || !listed.add(box.key)) continue
        val id = added[box.key]?.parcelId
        when {
            open(box.key) -> turn(box)
            // The phone followed it to its end; Peek follows the others without the phone.
            id != null -> if (id in phone) skip(box)
            done(box) || waits(box) -> skipped++
            numbers(box) || box.trackingStage != TrackingStage.Delivered && !box.goesBack -> new += box
            box.goesBack && box.key !in gone -> skipped++
            box.key in before && box.key !in gone && last?.pages?.get(box.key)?.at == null && last?.readings?.get(box.key) == null &&
                box.key !in last?.later.orEmpty() -> skipped++
            else -> delivered += box
        }
    }
    for (key in added.keys.sorted()) {
        if (key in listed || !open(key)) continue
        val parts = key.split("/")
        val track = last?.pages?.get(key)?.track ?: before[key]?.track
        if (parts.size != 3 || track == null) continue
        val box = ShopReaderPackage(order = parts[0], shipment = parts[1], index = parts[2], track = track)
        unlisted += box
        turn(box)
    }

    val first = turns.sortedBy { it.second }.map { it.first }
    val mine = first.take(MOST_TRACK_PAGES - minOf(new.size, MOST_NEW_PAGES))
    for (box in first.drop(mine.size)) last?.readings?.get(box.key)?.let { earlier[box.key] = it }
    val open = mine + new.take(MOST_TRACK_PAGES - mine.size)
    val room = MOST_TRACK_PAGES - open.size
    val over = delivered.drop(room).map { it.key }.filter { it in last?.later.orEmpty() }
    return ShopTrackPlan(open, delivered.take(room), over, known, earlier, unlisted, skipped)
}

/** Whether [at] is less than [age] before [now]: not where the clock went back. */
private fun recent(at: Instant, now: Instant, age: Duration): Boolean = !now.isBefore(at) && Duration.between(at, now) < age

/**
 * Whether a read opens the Track page of an open parcel in Peek ([box]; [parcel]), last opened as [seen] says: at each
 * read where only the phone follows it. Where Peek's server does, by its share link ([shared]), it checks the link all
 * day and sees each stage, the expected day and the carrier there; only the page has Amazon's own updates, with their
 * times and places, and the parcel's number. So the page is opened where it never was, once the server or the orders
 * page says a stage the page didn't have yet, [SHOP_PAGE_AGAIN] after it was last opened, and at each read while an
 * outside carrier's number is missing ([waitsForShopNumber]). One that told nothing waits [SHOP_PAGE_AGAIN] too, unless
 * the orders page says something else since; one that didn't load doesn't.
 */
fun shopPageDue(box: ShopReaderPackage, seen: ShopPageSeen?, parcel: Parcel?, shared: Boolean, now: Instant): Boolean {
    val at = seen?.at ?: return true
    if (!recent(at, now, SHOP_PAGE_AGAIN)) return true
    if (seen.missed != null) return seen.missed != box.status.orEmpty()
    if (seen.failed || !shared || parcel?.waitsForShopNumber == true) return true
    return listOfNotNull(parcel?.currentStage, box.trackingStage).any { it.rawValue !in seen.stages.orEmpty() }
}

/**
 * The Track pages of the packages of a read, as the next read goes by them ([ShopReadKept.pages]): what [last] kept of
 * those still listed ([orders]) or open in Peek ([plan]), and of the pages it [opened], by key, what they said, null
 * where the reader didn't understand one; [failed] are those that didn't load.
 */
fun shopPagesSeen(
    orders: List<ShopReaderOrder>,
    plan: ShopTrackPlan,
    opened: Map<String, ShopReaderParcel?>,
    last: ShopReadKept?,
    added: Map<String, ShopImport>,
    parcels: List<Parcel>,
    now: Instant,
    failed: Set<String> = emptySet(),
): Map<String, ShopPageSeen> {
    val pages = mutableMapOf<String, ShopPageSeen>()
    for (box in orders.flatMap { it.packages.orEmpty() } + plan.unlisted) {
        val before = last?.pages?.get(box.key) ?: ShopPageSeen()
        var seen = before.copy(track = box.track ?: before.track)
        val id = added[box.key]?.parcelId
        if (box.key in opened) {
            val said = opened[box.key]
            val parcel = id?.let { parcels.firstOrNull { parcel -> parcel.id == it } }
            seen = seen.copy(
                at = now,
                stages = listOfNotNull(said?.trackingStage, parcel?.currentStage, box.trackingStage).map { it.rawValue },
                missed = if (said == null) box.status.orEmpty() else null,
            )
        } else if (box.key in failed) {
            seen = seen.copy(at = now, stages = null, missed = null)
        }
        if (seen.at != null || id != null) pages[box.key] = seen
    }
    return pages
}

/**
 * The orders of the site's last read ([last]) past those the orders pages read so far list ([orders]), where the next
 * pages have nothing new to tell of them: the pages join the last read's list, and each order past them is done, its
 * packages delivered or in Peek, whose own pages are opened without the list. Null where the next page is to be read: no
 * such last read, one that read all the pages [SHOP_WHOLE_LIST_AGE] ago or more, or an order past them that waits, not
 * shipped yet or not in Peek.
 */
fun shopOlder(orders: List<ShopReaderOrder>, last: ShopReadKept?, added: Map<String, ShopImport>, now: Instant): List<ShopReaderOrder>? {
    val wholeAt = last?.wholeAt ?: return null
    if (!recent(wholeAt, now, SHOP_WHOLE_LIST_AGE)) return null
    val listed = orders.mapNotNull { it.order }.toSet()
    val past = last.orders.filter { it.order == null || it.order !in listed }
    if (past.size >= last.orders.size) return null
    val done = past.all { order ->
        val packages = order.packages.orEmpty()
        if (packages.isEmpty()) return@all order.nothing == true
        packages.all { box ->
            added[box.key]?.parcel != null || box.trackingStage == TrackingStage.Delivered ||
                last.pages?.get(box.key)?.missed == box.status.orEmpty() ||
                last.readings[box.key]?.let { it.trackingStage in ENDED } == true
        }
    }
    return past.takeIf { done }
}

/** What the orders page tells the server of the return of a [parcel] in Peek ([shopReturns]). */
data class ShopParcelReturn(val parcel: UUID, val reading: ShopReturnReading)

/**
 * What the orders pages a read has just read ([orders]) tell of the returns of the parcels in Peek ([parcels]) added from
 * [site]'s lists ([added], by key), each where it is news to the server (`returned` of [Parcel.shop]): a return under way,
 * the parcel back with the shop, or a return called off, once the box says that the package stays. Money back alone ends
 * a return the server knows of, and tells of none.
 */
fun shopReturns(orders: List<ShopReaderOrder>, added: Map<String, ShopImport>, parcels: List<Parcel>, site: String): List<ShopParcelReturn> {
    val inPeek = parcels.associateBy { it.id }
    return orders.flatMap { it.packages.orEmpty() }.mapNotNull { box ->
        val id = added[box.key]?.parcelId ?: return@mapNotNull null
        val shop = inPeek[id]?.shop?.takeIf { it.site == site } ?: return@mapNotNull null
        val known = shop.returned
        val state = when (box.returned) {
            "under_way" -> ShopReturn.UnderWay.takeIf { known == null }
            "back" -> ShopReturn.Back.takeIf { known == null || known == ShopReturn.UnderWay }
            "refunded" -> ShopReturn.Back.takeIf { known == ShopReturn.UnderWay }
            null -> ShopReturn.CalledOff.takeIf { known == ShopReturn.UnderWay && box.stays == true }
            else -> null
        } ?: return@mapNotNull null
        ShopParcelReturn(id, ShopReturnReading(state = state, text = box.returnText))
    }.distinctBy { it.parcel }
}

/**
 * The site's lines added as parcels that Peek follows without the phone ([added], by key; [followed], the parcels the
 * phone follows): their Track pages would tell Peek nothing, so a read opens none for them.
 */
fun shopSettled(added: Map<String, ShopImport>, followed: Set<UUID>): Set<String> =
    added.filter { (_, line) -> line.parcelId?.let { it !in followed } == true }.keys

/**
 * Whether something of a site waits on this phone, so that it is read every [ShopConnection.BACKGROUND_WAITING_GAP]
 * while the app is closed rather than once a day: an order kept for its number ordered (or kept) on one of [kept] no
 * more than [SHOP_WAIT_DAYS] before [today], or one unknown day; a parcel only the phone follows still on its way
 * ([phoneFollows]); or a parcel that waits for its carrier's number ([numberWaits], [waitsForShopNumber]).
 */
fun shopSiteWaits(kept: List<LocalDate?>, phoneFollows: Boolean, today: LocalDate, numberWaits: Boolean = false): Boolean =
    phoneFollows || numberWaits || kept.any { it == null || !it.isBefore(today.minusDays(SHOP_WAIT_DAYS)) }

/** How long an order kept for its number makes its site read more often while the app is closed: 14 days. */
const val SHOP_WAIT_DAYS = 14L

/**
 * Whether a read asks the shop for the share link of a package whose Track page it read ([parcel], by [key]): one still
 * to come, shipped or not, not in Peek yet, that the shop delivers itself ([shop] being its name) or whose page names no
 * carrier's number yet, so that only the phone could follow it. Peek's server follows it from its share link: it sees
 * the package ship, and the outside carrier that takes it, whose number a later read gives it, or the shop's own
 * ([takesShopNumber]).
 */
fun shopShares(parcel: ShopReaderParcel, key: String, shop: String, inPeek: Set<String>, added: Map<String, ShopImport>): Boolean {
    if (added[key]?.parcel != null || parcel.trackingStage in ENDED) return false
    val number = parcel.number?.let(::shopNumber)?.takeIf { it.isNotEmpty() } ?: return true
    return number !in inPeek && parcel.carrier?.let { fold(it) == fold(shop) } == true
}

/** The stages a package has come to its end in. */
private val ENDED = setOf(TrackingStage.Delivered, TrackingStage.Returned)

/** The stages a parcel in Peek takes a share link in: before its delivery round, the shop's own steps still tell where it is. */
private val ON_ITS_WAY =
    setOf(null, TrackingStage.Pending, TrackingStage.Registered, TrackingStage.Accepted, TrackingStage.InTransit, TrackingStage.Customs)

/** The stages of a parcel no carrier has scanned yet; none before its first update. */
private val UNSCANNED = setOf(null, TrackingStage.Pending, TrackingStage.Registered)

/** A package ([listed]) whose share link a read asks the orders page for, and the [parcel] it is in Peek, if it is there. */
data class ShopListedShare(val listed: ShopReaderPackage, val parcel: Parcel?)

/**
 * The packages of [orders] whose share link a read asks the orders page for, where the shop's rules name the [carrier]
 * that follows a parcel by it (Temu's), at most [MOST_LISTED_SHARES]: those with a number still to come that aren't in
 * Peek, newest first, which are added by it, but none the reader left out of a list they were shown ([seen], by key);
 * then the parcels in Peek ([parcels]) on their way that came by their number alone, from an email or an earlier version,
 * or whose link is [LISTED_SHARE_AGE] old at [now] with no delivery carrier to follow them yet. One given a link
 * ([added], by key) that is under another carrier since was moved there, and stays; one whose link didn't come waits
 * [LISTED_SHARE_AGAIN]. A [guest]'s parcel starts over under another carrier, without the scans it has: only one with
 * none yet is given a link.
 */
fun shopListedShares(
    orders: List<ShopReaderOrder>,
    carrier: CarrierId,
    added: Map<String, ShopImport>,
    parcels: List<Parcel>,
    now: Instant,
    seen: Set<String> = emptySet(),
    guest: Boolean = false,
): List<ShopListedShare> {
    val packages = orders.flatMap { it.packages.orEmpty() }
        .filter { listed -> listed.order != null && listed.shipment != null && listed.said?.let { it.trackingStage !in ENDED } == true }
        .distinctBy { it.key }
    val wanted = packages.mapNotNull { listed ->
        val line = added[listed.key]
        val number = listed.number?.let(::shopNumber)
        val parcel = parcels.firstOrNull { it.id == line?.parcelId } ?: parcels.firstOrNull { shopNumber(it.trackingNumber) == number }
        if (parcel == null) {
            val leftOut = line == null && listed.key in seen
            return@mapNotNull if (line?.parcelId == null && !leftOut) ShopListedShare(listed, null) else null
        }
        if (parcel.isArchived || parcel.currentStage !in ON_ITS_WAY || parcel.carrierData?.originalCarrier != null) return@mapNotNull null
        if (line?.triedAt?.let { Duration.between(it, now) < LISTED_SHARE_AGAIN } == true) return@mapNotNull null
        val linked = parcel.carrier == carrier
        if (guest && !linked && parcel.currentStage !in UNSCANNED) return@mapNotNull null
        val given = line?.linkedAt ?: if (linked) DateParser.date(parcel.createdAt) else null
        val due = if (linked) given == null || Duration.between(given, now) >= LISTED_SHARE_AGE else given == null
        if (due) ShopListedShare(listed, parcel) else null
    }
    return wanted.sortedBy { it.parcel != null }.take(MOST_LISTED_SHARES)
}

/**
 * Whether [this], a parcel added from a shop by its share link, is still to come: Peek's server follows it from the link,
 * whose page says little of a package the shop delivers itself, so a read opens its Track page again and sends the
 * server what it said, shown among the parcel's updates ([shopNumberRequest]). Not one that goes back to the shop, which
 * only its orders page tells ([shopReturns]).
 */
val Parcel.readsShopPage: Boolean
    get() = carrier == CarrierId.AmazonOrder && shop?.let { it.returned == null } == true && !isArchived && currentStage !in ENDED

/**
 * Whether [this], a parcel added from a shop by its share link ([readsShopPage]), waits for its carrier's number: the
 * link's page names the outside carrier that has it but never its number, and the server holds none yet
 * (`delivery_tracking_number`), nor followed the parcel to that carrier. A read gives the server the number its Track
 * page shows ([shopNumberRequest]).
 */
val Parcel.waitsForShopNumber: Boolean
    get() {
        val data = carrierData ?: return false
        val partner = data.deliveryCarrier ?: return false
        return readsShopPage && !partner.rawValue.startsWith("amazon") && data.deliveryTrackingNumber.isNullOrEmpty() &&
            data.originalCarrier == null
    }

/**
 * Whether [this], a parcel added from a shop by its share link ([readsShopPage]), takes the number its Track page shows,
 * whoever's it is: the outside carrier's that the share page names but never numbers, or the shop's own where it
 * delivers the parcel itself. The server holds no delivery number for it yet (`delivery_tracking_number`), nor followed
 * the parcel to another carrier. A read gives the server the number ([shopNumberRequest]).
 */
val Parcel.takesShopNumber: Boolean
    get() = readsShopPage && carrierData?.deliveryTrackingNumber.isNullOrEmpty() && carrierData?.originalCarrier == null

/**
 * The site's lines added as parcels that wait for their carrier's number ([waitsForShopNumber], among [parcels]), by
 * key: a read opens their Track pages again, though Peek follows them without the phone ([shopSettled]).
 */
fun shopNumberWaits(added: Map<String, ShopImport>, parcels: List<Parcel>): Map<String, UUID> = shopLines(added, parcels) { it.waitsForShopNumber }

/** The site's lines added as parcels that take the number their Track page shows ([takesShopNumber], among [parcels]), by key. */
fun shopNumberTakes(added: Map<String, ShopImport>, parcels: List<Parcel>): Map<String, UUID> = shopLines(added, parcels) { it.takesShopNumber }

/**
 * The site's lines added as parcels by their share links that are still to come ([readsShopPage], among [parcels]), by
 * key: a read opens their Track pages again, though Peek follows them without the phone ([shopSettled]).
 */
fun shopPageReads(added: Map<String, ShopImport>, parcels: List<Parcel>): Map<String, UUID> = shopLines(added, parcels) { it.readsShopPage }

private fun shopLines(added: Map<String, ShopImport>, parcels: List<Parcel>, kept: (Parcel) -> Boolean): Map<String, UUID> {
    val ids = parcels.filter(kept).map { it.id }.toSet()
    return added.mapNotNull { (key, line) -> line.parcelId?.takeIf { it in ids }?.let { key to it } }.toMap()
}

/**
 * What a read tells the server of a parcel added by its share link that is still to come ([readsShopPage]): what its
 * Track page said where it was read ([pick]), with its updates, and, where the parcel [waits] for a number
 * ([takesShopNumber]), the [number] its Track page or its orders page shows, of 4 to 40 letters and digits: an outside
 * carrier's, or the shop's own where the page names the shop as its carrier, which the server lists as the parcel's
 * delivery number. Null where it has neither a number the server takes nor an update.
 */
fun shopNumberRequest(
    number: String?,
    pick: ShopPick?,
    site: String,
    rulesVersion: String,
    readAt: Instant,
    waits: Boolean = true,
): ShopReadingRequest? {
    val written = number?.takeIf { waits }?.let(::shopNumber)?.takeIf { it.length in 4..40 }
    val read = pick?.let { shopReadingRequest(it, site, rulesVersion, readAt) }
    if (written == null) return read?.takeIf { it.updates.orEmpty().isNotEmpty() }
    return (read ?: ShopReadingRequest(site = site, rulesVersion = rulesVersion, readAt = readAt.toString())).copy(number = written)
}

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
    /**
     * The share link the shop gave for it (Amazon's own delivery, Temu's packages): the parcel is added by it, and
     * Peek's server follows it.
     */
    val share: String? = null,
    /**
     * Deleted from Peek after it was added ([ShopLinesLeft.gone]), or of an order that was before all of it arrived
     * ([shopPickList]): only the reader adds it.
     */
    val deleted: Boolean = false,
    /** The shop says it was delivered, not that it goes back alone: one the reader adds is saved as delivered. */
    val arrived: Boolean = false,
    /**
     * Of an order placed more than [MOST_ORDER_DAYS] before the read, of which the shop doesn't say where it is: it may
     * have arrived long ago, so only the reader adds it.
     */
    val old: Boolean = false,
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

        /** Nothing to send (an e-book, a gift card), or cancelled, delivered or refunded without a number. */
        Nothing,
    }

    /** Whether the reader can tick it. */
    val pickable: Boolean get() = kind == Kind.OnTheWay || kind == Kind.Delivered || kind == Kind.NotShipped

    /** Whether it is ticked as the list opens: what a read adds by itself where the reader wasn't shown it ([shopAutomatic]). */
    val ticked: Boolean get() = !deleted && !old && (kind == Kind.OnTheWay || kind == Kind.NotShipped)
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
 * package whose number the orders page names is read from it ([ShopReaderPackage.said]); one added as a parcel whose page
 * wasn't read is in Peek; another whose page wasn't read this time (past [MOST_TRACK_PAGES], or it didn't answer) is
 * left for the next read, and so is an order left with none. A package the shop gave a share link for ([shares], by
 * key) is on its way, with or without a number. One that goes back to the shop, by its box or its Track page, is as one
 * delivered: nothing of it is still to come. A Track page that says no stage leaves the word to the orders page. One
 * whose money went back isn't waited for where neither page has its number or says where it is.
 *
 * A line deleted from Peek ([gone], by key, which [added] is without) can be picked again but isn't ticked
 * ([ShopPick.deleted]). Another package of its order, never in Peek itself, is new as any other while a package of the
 * order is in Peek, archived or not, or once the shop says that each one deleted was delivered: many delete a parcel
 * because it arrived. Else it isn't ticked either: a parcel was deleted on its way, the order before it had a number, or
 * the shop no longer lists the deleted line, whose key it may have changed as the package shipped.
 *
 * Nor is a package ticked of which neither page says how far it is, where the order was placed more than
 * [MOST_ORDER_DAYS] before the read's day ([on]; null goes by no order's age).
 */
fun shopPickList(
    orders: List<ShopReaderOrder>,
    readings: Map<String, ShopReaderParcel>,
    inPeek: Set<String>,
    shop: String,
    added: Map<String, ShopImport> = emptyMap(),
    shares: Map<String, String> = emptyMap(),
    gone: Map<String, ShopImport> = emptyMap(),
    on: LocalDate? = null,
): ShopPickList {
    val made = orders.map { order ->
        val packages = order.packages.orEmpty()
        val orderKey = shopOrderKey(order.order)
        val placed = order.placed?.let(::day)
        val old = order.orderStage == null && placed != null && on != null && ChronoUnit.DAYS.between(placed, on) > MOST_ORDER_DAYS
        val waiting = { key: String -> if (added[key] != null || added[orderKey]?.order != null) ShopPick.Kind.InPeek else ShopPick.Kind.NotShipped }
        val picks = if (packages.isEmpty()) {
            val kind = if (order.nothing == true) ShopPick.Kind.Nothing else waiting(orderKey)
            listOf(ShopPick(orderKey, kind, 1, 1, null, false, null, null, null, order.items.orEmpty(), null))
        } else {
            packages.mapIndexedNotNull { index, box ->
                val read = readings[box.key]
                val items = box.items.orEmpty().ifEmpty { if (packages.size == 1) order.items.orEmpty() else emptyList() }
                val words = box.returnText.takeIf { box.goesBack }
                val reading = read ?: box.said
                if (reading == null) {
                    if (added[box.key]?.parcel == null) return@mapIndexedNotNull null
                    return@mapIndexedNotNull ShopPick(
                        box.key, ShopPick.Kind.InPeek, index + 1, packages.size, null, false, null, words ?: box.status,
                        if (box.goesBack) TrackingStage.Delivered else null, items, null,
                    )
                }
                val number = reading.number?.let(::shopNumber)?.takeIf { it.isNotEmpty() }
                val stage = reading.trackingStage ?: box.trackingStage
                val over = box.goesBack || stage in ENDED
                val share = shares[box.key]
                val kind = when {
                    number != null && (number in inPeek || added[box.key]?.parcel != null) -> ShopPick.Kind.InPeek
                    number != null -> if (over) ShopPick.Kind.Delivered else ShopPick.Kind.OnTheWay
                    share != null && !over -> ShopPick.Kind.OnTheWay
                    over -> ShopPick.Kind.Nothing
                    else -> waiting(box.key).let {
                        val refunded = it == ShopPick.Kind.NotShipped && stage == null && box.returned == "refunded"
                        if (refunded) ShopPick.Kind.Nothing else it
                    }
                }
                ShopPick(
                    key = box.key,
                    kind = kind,
                    index = index + 1,
                    of = packages.size,
                    carrier = reading.carrier,
                    byShop = reading.carrier?.let { fold(it) == fold(shop) } == true,
                    number = number,
                    status = words ?: reading.text ?: box.status,
                    stage = if (over) TrackingStage.Delivered else reading.trackingStage,
                    items = items,
                    reading = read,
                    share = share,
                    arrived = kind == ShopPick.Kind.Delivered && stage == TrackingStage.Delivered,
                    old = old && !over && stage == null,
                )
            }
        }
        val deleted = if (order.order.isNullOrEmpty()) emptyMap() else gone.filterKeys { it.startsWith(orderKey) }
        val parcels = deleted.filterValues { it.parcel != null }.keys
        val whole = when {
            deleted.isEmpty() -> false
            !packages.map { it.key }.containsAll(parcels) -> true
            picks.any { it.kind == ShopPick.Kind.InPeek } || added.keys.any { it.startsWith(orderKey) } -> false
            else -> {
                val arrived = packages.filter {
                    it.goesBack || ((readings[it.key] ?: it.said)?.trackingStage ?: it.trackingStage) == TrackingStage.Delivered
                }
                parcels.isEmpty() || !arrived.map { it.key }.containsAll(parcels)
            }
        }
        val marked = picks.map { if (it.pickable && (whole || it.key in gone)) it.copy(deleted = true) else it }
        ShopPickOrder(order.order, placed, order.items.orEmpty(), marked, order.orderStage)
    }.filter { it.picks.isNotEmpty() }
    return ShopPickList(made.filterNot { it.delivered }, made.filter { it.delivered })
}

/** A line of a read's list, with its order. */
data class ShopPickLine(val pick: ShopPick, val order: ShopPickOrder)

/**
 * A read's list as its screen shows it: the packages on their way, in Peek or not ([onTheWay]); the orders not shipped
 * yet, kept or not ([notShipped]); and the delivered packages not in Peek, folded into one row ([delivered]). A delivered
 * package in Peek, and a line with nothing to track, aren't shown.
 */
data class ShopPickSections(
    val onTheWay: List<ShopPickLine> = emptyList(),
    val notShipped: List<ShopPickLine> = emptyList(),
    val delivered: List<ShopPickLine> = emptyList(),
) {
    /** The lines shown, with the delivered ones where the reader opened their row. */
    fun shown(deliveredOpen: Boolean): List<ShopPickLine> = onTheWay + notShipped + if (deliveredOpen) delivered else emptyList()

    /** How many lines a read found so far that it adds or that are in Peek: on their way or not shipped yet. */
    val found: Int get() = onTheWay.size + notShipped.size
}

/**
 * [list] in the sections its screen shows ([ShopPickSections]), each in the list's order. A line in Peek is not shipped
 * yet where it has no number and was kept as an order ([added], by key: its own, or its order's line), else on its way,
 * unless delivered: by its Track page, or as its parcel in Peek ([parcels]) stands where the page wasn't read this time.
 */
fun shopPickSections(list: ShopPickList, added: Map<String, ShopImport>, parcels: List<Parcel> = emptyList()): ShopPickSections {
    val onTheWay = mutableListOf<ShopPickLine>()
    val notShipped = mutableListOf<ShopPickLine>()
    val delivered = mutableListOf<ShopPickLine>()
    for (order in list.orders) {
        for (pick in order.picks) {
            val line = ShopPickLine(pick, order)
            when (pick.kind) {
                ShopPick.Kind.OnTheWay -> onTheWay += line
                ShopPick.Kind.NotShipped -> notShipped += line
                ShopPick.Kind.Delivered -> delivered += line
                ShopPick.Kind.Nothing -> Unit
                ShopPick.Kind.InPeek -> {
                    if (pick.stage == TrackingStage.Delivered || shopParcel(pick, added, parcels)?.isDelivered == true) continue
                    val kept = added[pick.key]?.parcel == null &&
                        (added[pick.key]?.order != null || added[shopOrderKey(order.order)]?.order != null)
                    if (kept && pick.number == null && pick.share == null) notShipped += line else onTheWay += line
                }
            }
        }
    }
    return ShopPickSections(onTheWay, notShipped, delivered)
}

/** The key of an order's own line, which stands for it while it has no package: its number and a slash. */
fun shopOrderKey(order: String?): String = "${order.orEmpty()}/"

/**
 * The lines of [list] that a read adds by itself, with their orders: those ticked as the list opens (on their way, or an
 * order not shipped yet) that this device never showed the reader ([seen], by key), nor their order's own line, so that
 * an order the reader was shown before it shipped and left out stays out as its packages ship under keys of their own.
 * Never a delivered package, nor a line in Peek already.
 */
fun shopAutomatic(list: ShopPickList, seen: Set<String>): List<Pair<ShopPick, ShopPickOrder>> =
    list.orders.flatMap { order ->
        if (shopOrderKey(order.order) in seen) return@flatMap emptyList()
        order.picks.filter { it.pickable && it.ticked && it.key !in seen }.map { it to order }
    }

/**
 * The names of the parcels a read added by itself ([shopLabel]), as a notification tells of them: joined by " · ", three
 * at most, and past three how many more ("Kettle · Lamp · Tea + 2 more").
 */
fun shopAddedNames(names: List<String>, localizer: Localizer): String {
    val shown = names.take(3).joinToString(" · ")
    if (names.size <= 3) return shown
    return localizer.text("shopImport.pick.more", mapOf("item" to shown, "n" to names.size - 3))
}

/**
 * The packages of [list] that give an order Peek keeps without a number ([kept], the order's id by the key of the line
 * it was kept from, for the orders still waiting) its number: in each order, the first package with a number or a share
 * link, on its way or delivered, whose own line was kept, or whose order's was. Without one, the first in Peek already
 * (the reader added its number, or another device did) whose parcel can take the order's place ([joins], null where the
 * package is no parcel in Peek), whether or not this read saw its number. Where only the order's line was kept, that waits
 * while another of its packages has no number yet or wasn't read, which the kept order may still stand for. Each order is
 * given one number.
 */
fun shopNumbering(
    list: ShopPickList,
    kept: Map<String, UUID>,
    joins: (pick: ShopPick, id: UUID) -> Boolean? = { _, _ -> null },
): List<Triple<ShopPick, ShopPickOrder, UUID>> {
    val given = mutableSetOf<UUID>()
    return list.orders.flatMap { order ->
        val whole = kept[shopOrderKey(order.order)]
        val numbered = { pick: ShopPick -> pick.number != null || pick.share != null }
        val waits = order.picks.size < (order.picks.firstOrNull()?.of ?: 0) || order.picks.any { pick ->
            !numbered(pick) &&
                (pick.kind == ShopPick.Kind.NotShipped || pick.kind == ShopPick.Kind.InPeek && whole?.let { joins(pick, it) } == null)
        }
        val new = order.picks.filter { numbered(it) && (it.kind == ShopPick.Kind.OnTheWay || it.kind == ShopPick.Kind.Delivered) }
            .map { it to (kept[it.key] ?: whole) }
        val here = order.picks.filter { it.kind == ShopPick.Kind.InPeek }
            .map { it to (kept[it.key] ?: whole.takeUnless { waits }) }
            .filter { (pick, id) -> id != null && joins(pick, id) == true }
        (new + here).mapNotNull { (pick, id) -> if (id != null && given.add(id)) Triple(pick, order, id) else null }
    }
}

/**
 * [kept] (the order's id by the key of the line it was kept from, for the orders still waiting) with the orders of
 * [list] that an order waiting in Peek ([waiting], not archived) holds under the same shop's order number, kept
 * elsewhere (by the assistant, another device): the same number as capitals, letters and digits only, as the server
 * compares them, of the same shop ([shop], its name) or none. Each is put under its order's own line ([shopOrderKey]),
 * so the first package shipped gives that order its number ([shopNumbering]) rather than becoming a parcel beside it;
 * never over a line kept already, nor an order kept already under another line.
 */
fun shopKeptByNumber(list: ShopPickList, waiting: List<ParcelOrder>, shop: String, kept: Map<String, UUID> = emptyMap()): Map<String, UUID> {
    val result = kept.toMutableMap()
    val open = waiting.filter { order ->
        !order.isArchived && order.fromShop?.name?.let { fold(it) == fold(shop) } != false &&
            order.shopOrder?.let(::shopNumber)?.isNotEmpty() == true
    }
    for (order in list.orders) {
        val number = order.order?.let(::shopNumber)?.takeIf { it.isNotEmpty() } ?: continue
        val key = shopOrderKey(order.order)
        if (key in result) continue
        val match = open.firstOrNull { it.shopOrder?.let(::shopNumber) == number && it.id !in result.values } ?: continue
        result[key] = match.id
    }
    return result
}

/** A tracking number as the pick list compares it with Peek's: capitals, without spaces or dashes. */
fun shopNumber(number: String): String = number.uppercase(Locale.ROOT).filter { it.isLetterOrDigit() }

/**
 * The name a parcel or an order added from a read's list takes: its first item's, by [shopLabel], else its order's first
 * item's, else the shop's name. A line whose own items hold two titles or more says how many before the name
 * ("3 items: Desk lamp", `shopImport.pick.items`); one named after its order's items or the shop doesn't, as its
 * package may hold only some of them.
 */
fun shopLabel(pick: ShopPick, order: ShopPickOrder, shop: String, localizer: Localizer): String {
    val name = shopLabel(pick.items.firstOrNull() ?: order.items.firstOrNull() ?: "").ifEmpty { shop }
    val count = pick.items.filter { it.isNotBlank() }.map(::fold).distinct().size
    if (count < 2) return name
    return localizer.text("shopImport.pick.items.many", mapOf("count" to count, "name" to name))
}

/**
 * A shop's long item title made a parcel's name, by the rule both apps share (shared/shop-import/labels.json's cases):
 * without the bracketed groups it starts with, cut before its first separator (a dash, a bar, a comma, an opening
 * bracket, a colon), and before a joining word ("for", "pour", …) once [LABEL_LEAD] characters are kept, then at most
 * [MOST_LABEL_LENGTH] characters, on a word. A title that leaves nothing keeps its whole.
 */
fun shopLabel(title: String): String {
    val whole = title.replace(LABEL_SPACES, " ").trim(' ')
    var name = whole
    while (true) name = name.replaceFirst(LABEL_LEADING_GROUP, "").takeIf { it != name } ?: break
    val at = LABEL_SEPARATORS.mapNotNull { separator -> name.indexOf(separator).takeIf { it >= 0 } }.minOrNull()
    if (at != null) name = name.substring(0, at)
    var kept = ""
    for ((index, word) in name.split(' ').withIndex()) {
        if (index > 0 && kept.length >= LABEL_LEAD && word.lowercase(Locale.ROOT) in LABEL_JOINS) break
        kept = if (index > 0) "$kept $word" else word
    }
    name = kept.replace(LABEL_EDGES, "").ifEmpty { whole }
    val characters = name.codePoints().toArray()
    if (characters.size > MOST_LABEL_LENGTH) {
        val most = String(characters, 0, MOST_LABEL_LENGTH)
        val cut = String(characters, 0, MOST_LABEL_LENGTH + 1)
        val space = cut.lastIndexOf(' ')
        name = (if (space > 0) cut.substring(0, space) else most).replace(LABEL_EDGES, "").ifEmpty { most }
    }
    return name
}

/**
 * The carrier a package's [number] is filed under, beside the shop's word for it ([named]), as
 * [CarrierCatalog.carrierOf] tells it; unknown leaves it to the server's checks.
 */
fun shopCarrier(number: String, named: String?, catalog: CarrierCatalog = CarrierCatalog.shared): CarrierId =
    catalog.carrierOf(number, named)

/** The parcel in Peek a line of the list is ([pick]), among [parcels]: the one it became ([added], by key), else the one of its number. */
fun shopParcel(pick: ShopPick, added: Map<String, ShopImport>, parcels: List<Parcel>): Parcel? {
    added[pick.key]?.parcelId?.let { id -> parcels.firstOrNull { it.id == id }?.let { return it } }
    val number = pick.number ?: return null
    return parcels.firstOrNull { shopNumber(it.trackingNumber) == number }
}

/** The order kept without a number in Peek that a line of [order] waits as ([pick]), among [orders]: its own line's, or its order's ([added], by key). */
fun shopOrder(pick: ShopPick, order: ShopPickOrder, added: Map<String, ShopImport>, orders: List<ParcelOrder>): ParcelOrder? {
    val id = added[pick.key]?.orderId ?: added[shopOrderKey(order.order)]?.orderId ?: return null
    return orders.firstOrNull { it.id == id }
}

/** The items of a line the parcel's name doesn't say as they are: their full names, under the name, joined by " · "; null where the name is the one item. */
fun shopDetail(items: List<String>, name: String): String? {
    val named = items.mapNotNull { it.trimmingWhitespacesAndNewlines().nonEmpty }
    if (named.isEmpty() || (named.size == 1 && fold(named[0]) == fold(name))) return null
    return named.joinToString(" · ")
}

/** What a read writes on a parcel in Peek ([shopDescription]): the shop it was bought from. */
data class ShopDescription(val shop: String)

/**
 * What a read writes on a parcel in Peek from [shop]'s site: the shop's name where the parcel names none ("From Amazon").
 * None where it names one. The reader's name and note are never changed: a shop's item titles are too long for a note.
 */
fun shopDescription(parcel: Parcel, shop: String): ShopDescription? {
    if (parcel.fromShop != null) return null
    return shop.trimmingWhitespacesAndNewlines().nonEmpty?.let(::ShopDescription)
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

/** How long a parcel's name from a read's list may be, in characters, and how much of it comes before a joining word ends it. */
private const val MOST_LABEL_LENGTH = 36
private const val LABEL_LEAD = 16
private val LABEL_JOINS = setOf("for", "with", "pour", "avec", "für", "mit", "para", "con", "per", "com", "voor", "met", "dla", "для")
private val LABEL_SEPARATORS = listOf(" - ", " – ", " — ", " | ", "|", ", ", "，", "、", "(", "（", "[", "【", ": ", "：", "; ")

/** JavaScript's white space, which the rule's `\s` is. */
private const val LABEL_SPACE = "\\t\\n\\u000B\\f\\r \\u00A0\\u1680\\u2000-\\u200A\\u2028\\u2029\\u202F\\u205F\\u3000\\uFEFF"
private val LABEL_SPACES = Regex("[$LABEL_SPACE]+")
private val LABEL_LEADING_GROUP = Regex("^[$LABEL_SPACE]*(?:\\([^)]*\\)|\\[[^\\]]*\\]|【[^】]*】|（[^）]*）)[$LABEL_SPACE]*")
private val LABEL_EDGES = Regex("^[$LABEL_SPACE\\-–—|,;:/&+·•.]+|[$LABEL_SPACE\\-–—|,;:/&+·•.]+$")
private const val MOST_READING_UPDATES = 50
