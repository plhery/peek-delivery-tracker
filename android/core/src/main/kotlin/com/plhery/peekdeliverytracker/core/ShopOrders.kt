package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.FromShop
import com.plhery.peekdeliverytracker.core.api.OrderStage
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.ParcelOrder
import com.plhery.peekdeliverytracker.core.api.ShopId
import com.plhery.peekdeliverytracker.core.api.ShopImportRules
import com.plhery.peekdeliverytracker.core.api.ShopPause
import com.plhery.peekdeliverytracker.core.api.TrackingStage
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId
import java.util.UUID

// The shop a parcel or an order was bought from (`from_shop`), as the web's `OrderCards.tsx`, `ParcelCard.tsx` and
// `shopShown.ts` show and count it: an order that names its shop wears the shop's colours and truck
// ([CarrierVisualIdentity.platform]) and says where its shop has it; a parcel's card says "From Amazon" under its name.

/**
 * A shop's name as the server keeps and serves it (`src/lib/shops.ts`): a shop Peek knows ([ShopId]) in its own
 * spelling, whichever way it was written ("Amazon.co.uk", "TEMU", amazon.fr), else the name on one line. A guest's
 * orders and parcels keep it so on this phone, as an account's are kept on the server.
 */
object ShopNames {
    /** How long a shop's name may be (`MOST_SHOP_NAME_LENGTH`). */
    const val MOST_LENGTH = 40

    /** A known shop's own spelling (`SHOPS`). */
    fun name(id: ShopId): String = when (id) {
        ShopId.Amazon -> "Amazon"
        ShopId.Temu -> "Temu"
        ShopId.Aliexpress -> "AliExpress"
        ShopId.Shein -> "Shein"
        ShopId.Ebay -> "eBay"
        ShopId.Vinted -> "Vinted"
    }

    /** The known shop [value] names: its id, its name in any case, or its site or store; null for any other. */
    fun id(value: String): ShopId? {
        val folded = value.trim(::jsSpace).lowercase().removePrefix("www.")
        if (folded.isEmpty() || folded.length > 60) return null
        val head = folded.substringBefore('.')
        return ShopId.entries.firstOrNull { it.rawValue == folded || (head == it.rawValue && '.' in folded) }
    }

    /** [value] as it is kept: a known shop's own spelling, else one line of at most [MOST_LENGTH] characters; null for none. */
    fun stored(value: String): String? {
        id(value)?.let { return name(it) }
        val line = SPACES.replace(value, " ").trim(::jsSpace)
        if (line.isEmpty()) return null
        val end = line.offsetByCodePoints(0, minOf(MOST_LENGTH, line.codePointCount(0, line.length)))
        return line.substring(0, end).trim(::jsSpace)
    }

    /** The shop a kept name is served as (`fromShop`); null for none. */
    fun fromShop(stored: String?): FromShop? = stored?.takeIf { it.isNotBlank() }?.let { FromShop(id(it), it) }

    /** JavaScript's `\s`, which its `trim` takes off too. */
    private val SPACES = Regex("[\\s\\p{Z}\\uFEFF]+")

    private fun jsSpace(char: Char): Boolean = SPACES.matches(char.toString())
}

/** What a shop's order card or parcel line is counted under: the shop Peek knows, or `other`. */
val FromShop.reason: String get() = id?.rawValue ?: "other"

/** The colours and truck of the shop [id] names, as a carrier's card wears its carrier's; neutral for another shop. */
fun FromShop.identity(): CarrierVisualIdentity = CarrierVisualIdentity.platform(id?.rawValue.orEmpty(), name)

/**
 * The shop a parcel's card and page name in the pill beside its carrier: the one it came from, on every parcel that
 * names one, even where its name says it already ("Amazon order"); none where it names no shop.
 */
val Parcel.badgeShop: FromShop? get() = fromShop?.takeIf { it.name.isNotBlank() }

/** What the shop's order page is counted under (`shopPageReason`): the shop Peek knows, else `other`, as for none. */
fun shopPageReason(shop: FromShop?): String = shop?.reason ?: "other"

/** The link of a shop's order page as it opens (`openShopPage`): a web page's alone, http or https with a host; else none. */
fun shopPageLink(url: String?): String? {
    val link = url?.trim() ?: return null
    val scheme = listOf("https://", "http://").firstOrNull { link.startsWith(it, ignoreCase = true) } ?: return null
    val host = link.substring(scheme.length).substringBefore('/').substringBefore('?').substringBefore('#').substringAfterLast('@')
    return link.takeIf { host.isNotEmpty() }
}

/**
 * The stage the shop's order page gives a parcel (`shop_stage`), which its page says apart from its carrier's and never
 * among its steps (`shopStageShown`): while its carrier has not scanned it (no step of the carrier's, or still pending or
 * registered; its owner's delivered mark is none), and whenever the shop cancelled it. Null when there is nothing to say.
 */
val Parcel.shopStageShown: OrderStage?
    get() {
        val said = shopStage ?: return null
        val stage = carrierEvent?.stage
        val scanned = stage != null && stage != TrackingStage.Pending && stage != TrackingStage.Registered
        return said.takeIf { it == OrderStage.Cancelled || !scanned }
    }

/**
 * The parcel page's line with the shop's word ([shopStageShown]), under its status: "Amazon says: shipped", with the shop
 * its pill names, or "The shop says: shipped" where it names none. Null when there is nothing to say.
 */
fun Localizer.shopSays(parcel: Parcel): String? {
    val stage = parcel.shopStageShown ?: return null
    val word = text("shopStage.${stage.rawValue}")
    return parcel.badgeShop?.let { text("shopStage.says", mapOf("shop" to it.name, "stage" to word)) }
        ?: text("shopStage.saysPlain", mapOf("stage" to word))
}

/**
 * Why the updates of a parcel only the phone follows from its shop stopped: the shop signed the reader out of the site
 * it was imported from, asked a check, or the reader disconnected the site (`shop.paused`: the server's for an
 * account, this phone's for a guest, as [DeviceParcels.pauseShop] keeps it). Only the phone's reads move such a parcel
 * on, as the server's `shopFollow` is `phone` (`requiresAmazonAccount`); a parcel its carrier follows, and an Amazon
 * order the server follows from its link, keep moving, and say nothing. None once delivered or archived.
 */
val Parcel.shopStopped: ShopPause?
    get() {
        val paused = shop?.paused ?: return null
        if (isDelivered || isArchived || carrier == CarrierId.AmazonOrder) return null
        return paused.takeIf { CarrierCatalog.shared.requiresAmazonAccount(carrier, trackingNumber) }
    }

/** The shop a stopped parcel's notice names ("Updates from Amazon stopped"): the one its shop line names, else its site. */
val Parcel.stoppedShopName: String get() = fromShop?.name?.takeIf { it.isNotBlank() } ?: shop?.site.orEmpty()

/**
 * The shop the parcel goes back to by the shop's own word (`shop.returned`), or null. The reader sends it back themselves:
 * the page quotes the shop, and says neither that a carrier takes it back nor whom to ask about it. When it left is not
 * known either: the shop says a return was asked for, not that the parcel is on its way.
 */
val Parcel.returnShop: String? get() = if (shop?.returned == null) null else stoppedShopName

/** The parcel page's line under "Updates from … stopped" that says why, with the site (`{{site}}`). */
val ShopPause.stoppedKey: String
    get() = when (this) {
        ShopPause.SignedOut -> "parcel.shopStopped.signedOut"
        ShopPause.Check -> "parcel.shopStopped.check"
        ShopPause.Disconnected -> "parcel.shopStopped.disconnected"
    }

/** The notice's button, as Import from shops' Settings names it: Sign in, Confirm it's you, or Connect. */
val ShopPause.buttonKey: String
    get() = when (this) {
        ShopPause.SignedOut -> "shopImport.signIn"
        ShopPause.Check -> "shopImport.confirm"
        ShopPause.Disconnected -> "shopImport.connect"
    }

/**
 * The parcel list's banner for a site whose parcels' updates stopped ([shopStopped]) for one reason: "amazon.fr signed
 * you out. 2 parcels stopped updating.", [count] being those parcels.
 */
data class ShopStoppedBanner(val site: String, val pause: ShopPause, val count: Int) {
    /** What it is counted shown by, once while the app runs ([ShopShown.takeBanner]). */
    val key: String get() = "$site ${pause.rawValue}"

    /** Its words: why, with the site (`{{site}}`), then how many stopped ([COUNT_KEY]). */
    val titleKey: String
        get() = when (pause) {
            ShopPause.SignedOut -> "shopImport.stopped.signedOut"
            ShopPause.Check -> "shopImport.stopped.check"
            ShopPause.Disconnected -> "shopImport.stopped.disconnected"
        }

    /** Its button, which does what the parcel's page's does: Sign in, Open (the check) or Connect. */
    val buttonKey: String
        get() = when (pause) {
            ShopPause.SignedOut -> "shopImport.signIn"
            ShopPause.Check -> "shopImport.open"
            ShopPause.Disconnected -> "shopImport.connect"
        }

    companion object {
        /** How many of its parcels stopped: "2 parcels stopped updating." (`{{count}}`). */
        const val COUNT_KEY = "shopImport.stopped.count.many"
    }
}

/** The banners of [parcels]: one for each site and reason among those whose updates stopped, in the order of their first parcels. */
fun shopStoppedBanners(parcels: List<Parcel>): List<ShopStoppedBanner> {
    val counts = LinkedHashMap<Pair<String, ShopPause>, Int>()
    for (parcel in parcels) {
        val pause = parcel.shopStopped ?: continue
        val site = parcel.shop?.site?.takeIf { it.isNotBlank() } ?: continue
        counts[site to pause] = (counts[site to pause] ?: 0) + 1
    }
    return counts.map { (at, count) -> ShopStoppedBanner(at.first, at.second, count) }
}

/** An order its shop delivered or cancelled: nothing more to wait for. */
val ParcelOrder.isSettled: Boolean get() = stage == OrderStage.Delivered || stage == OrderStage.Cancelled

/** The orders as the list shows them: those still to come in their order, then those settled ([isSettled]). */
fun List<ParcelOrder>.settledLast(): List<ParcelOrder> = filterNot { it.isSettled } + filter { it.isSettled }

/**
 * How far an order's progress track goes: a parcel's stage once its shop shipped it, out for delivery or delivered;
 * none before.
 */
val ParcelOrder.trackedStage: TrackingStage?
    get() = when (stage) {
        OrderStage.Shipped -> TrackingStage.InTransit
        OrderStage.OutForDelivery -> TrackingStage.OutForDelivery
        OrderStage.Delivered -> TrackingStage.Delivered
        else -> null
    }

/**
 * Where an order stands: the stage its shop or an assistant gave, else waiting for its shop to ship, or for a tracking
 * number where it names no shop.
 */
fun Localizer.orderStatus(order: ParcelOrder): String = when (order.stage) {
    OrderStage.Preparing -> text("order.stage.preparing")
    OrderStage.Shipped -> text("order.stage.shipped")
    OrderStage.OutForDelivery -> text("stage.out_for_delivery")
    OrderStage.Delivered -> text("stage.delivered")
    OrderStage.Cancelled -> text("order.stage.cancelled")
    OrderStage.Ordered, null -> order.fromShop?.name?.takeIf { it.isNotBlank() }?.let { text("shopWait.status", mapOf("shop" to it)) }
        ?: text("order.status")
}

/** The day an order was placed ([ParcelOrder.orderedOn]), as the reader's calendar writes it; null when unknown. */
fun Localizer.orderedDay(order: ParcelOrder, now: Instant = AppClock.now(), zone: ZoneId = ZoneId.systemDefault()): String? {
    val day = order.orderedOn?.let(::calendarDay) ?: return null
    return shortDate(day.atTime(12, 0).atZone(zone).toInstant(), now)
}

/**
 * Counts a shop's order card (`shop-order-shown`), a parcel card's pill naming its shop (`shop-badge-shown`) as the list
 * shows it, and a parcel page's pill (`shop-badge-page-shown`, the account's page or a link's, the owner's or the
 * receiver's), by shop: once for each order or parcel while the app runs, as the web counts it on a page load. A card
 * with a pill opened counts `shop-badge-open`. And a parcel whose updates stopped ([shopStopped]), as its card or page
 * says so (`shop-stopped-shown`, by [STOPPED_CARD] or [STOPPED_PAGE] and why), once for each parcel and place, or the
 * list's banner ([STOPPED_BANNER]) once for each site and why, and the page's or banner's button pressed
 * (`shop-stopped-open`). The shop's order page Peek keeps for a parcel or an order counts each time their menu opens
 * offering it (`shop-page-shown`) and when it is pressed (`shop-page-open`, success once open, error where it could not
 * be read), by [PAGE_PARCEL] or [PAGE_ORDER] and shop ([shopPageReason]); and the parcel page's line with the shop's word
 * ([shopSays]) once for each parcel (`shop-stage-shown`).
 */
object ShopShown {
    const val ORDER_SHOWN = "shop-order-shown"
    const val ORDER_OPEN = "shop-order-open"
    const val BADGE_SHOWN = "shop-badge-shown"
    const val BADGE_OPEN = "shop-badge-open"
    const val BADGE_PAGE_SHOWN = "shop-badge-page-shown"
    const val STOPPED_SHOWN = "shop-stopped-shown"
    const val STOPPED_OPEN = "shop-stopped-open"
    const val STOPPED_CARD = "card"
    const val STOPPED_PAGE = "page"
    const val STOPPED_BANNER = "banner"
    const val PAGE_SHOWN = "shop-page-shown"
    const val PAGE_OPEN = "shop-page-open"
    const val PAGE_PARCEL = "parcel"
    const val PAGE_ORDER = "order"
    const val STAGE_SHOWN = "shop-stage-shown"

    private val counted = mutableSetOf<String>()

    /** Whether [id]'s card counts as shown under [action]: the first time only. */
    @Synchronized
    fun take(action: String, id: UUID): Boolean = counted.add("$action:$id")

    /** Whether [banner] counts as shown: the first time for its site and why. */
    @Synchronized
    fun takeBanner(banner: ShopStoppedBanner): Boolean = counted.add("$STOPPED_BANNER:${banner.key}")

    /** Forgets what was counted, for tests. */
    @Synchronized
    fun reset() = counted.clear()
}

/**
 * This shop's parcels in Peek, delivered, archived or not: those of [parcels] from its sites, and those that name it as
 * their shop (by its id, else its name), as an email or an assistant keeps them.
 */
fun ShopImportRules.inPeek(parcels: List<Parcel>): List<Parcel> {
    val sites = sites.map { it.site }.toSet()
    return parcels.filter { it.shop?.site in sites || it.fromShop?.let(::names) == true }
}

/** Whether [from] names this shop: by its id, else its name. */
fun ShopImportRules.names(from: FromShop): Boolean = from.id?.let { it.rawValue == shop } ?: (from.name.lowercase() == name.lowercase())

/** What a shop's screen lists under In Peek ([held]): its parcels, then its orders. */
data class ShopHeld(val parcels: List<Parcel> = emptyList(), val orders: List<ParcelOrder> = emptyList()) {
    val isEmpty: Boolean get() = parcels.isEmpty() && orders.isEmpty()
}

/**
 * What the shop's screen lists under In Peek: its parcels in [parcels] neither delivered nor archived, the one expected
 * soonest first and those with no day after them, then its orders in [orders] (by its id, else its name) that its shop
 * hasn't delivered or cancelled and aren't archived, as the list has them.
 */
fun ShopImportRules.held(parcels: List<Parcel>, orders: List<ParcelOrder>): ShopHeld {
    val expected = { parcel: Parcel -> parcel.expectedDelivery?.let(DateParser::deliveryDate) }
    val shown = inPeek(parcels).filter { !it.isArchived && !it.isDelivered }
        .sortedWith(compareBy(nullsLast()) { parcel: Parcel -> expected(parcel) })
    return ShopHeld(
        shown,
        orders.filter { order ->
            val from = order.fromShop ?: return@filter false
            !order.isArchived && order.stage != OrderStage.Delivered && order.stage != OrderStage.Cancelled && names(from)
        },
    )
}

internal fun calendarDay(value: String): LocalDate? = try {
    LocalDate.parse(value)
} catch (_: Exception) {
    null
}
