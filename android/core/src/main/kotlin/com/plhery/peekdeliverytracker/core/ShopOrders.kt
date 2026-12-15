package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.FromShop
import com.plhery.peekdeliverytracker.core.api.OrderStage
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.ParcelOrder
import com.plhery.peekdeliverytracker.core.api.ShopId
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
 * says so (`shop-stopped-shown`, by [STOPPED_CARD] or [STOPPED_PAGE] and why), once for each parcel and place, and the
 * page's button pressed (`shop-stopped-open`).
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

    private val counted = mutableSetOf<String>()

    /** Whether [id]'s card counts as shown under [action]: the first time only. */
    @Synchronized
    fun take(action: String, id: UUID): Boolean = counted.add("$action:$id")

    /** Forgets what was counted, for tests. */
    @Synchronized
    fun reset() = counted.clear()
}

internal fun calendarDay(value: String): LocalDate? = try {
    LocalDate.parse(value)
} catch (_: Exception) {
    null
}
