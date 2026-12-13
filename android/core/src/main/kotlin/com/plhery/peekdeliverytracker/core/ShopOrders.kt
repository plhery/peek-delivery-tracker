package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.FromShop
import com.plhery.peekdeliverytracker.core.api.OrderStage
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.ParcelOrder
import com.plhery.peekdeliverytracker.core.api.TrackingStage
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId
import java.util.UUID

// The shop a parcel or an order was bought from (`from_shop`), as the web's `OrderCards.tsx`, `ParcelCard.tsx` and
// `shopShown.ts` show and count it: an order that names its shop wears the shop's colours and truck
// ([CarrierVisualIdentity.platform]) and says where its shop has it; a parcel's card says "From Amazon" under its name.

/** What a shop's order card or parcel line is counted under: the shop Peek knows, or `other`. */
val FromShop.reason: String get() = id?.rawValue ?: "other"

/** The colours and truck of the shop [id] names, as a carrier's card wears its carrier's; neutral for another shop. */
fun FromShop.identity(): CarrierVisualIdentity = CarrierVisualIdentity.platform(id?.rawValue.orEmpty(), name)

/**
 * The shop a parcel's card names under its name ("From Amazon"), [name] being the name the card shows: none where the
 * parcel names no shop, or its name says it already ("Amazon order"), in any case.
 */
fun Parcel.shownShop(name: String): FromShop? {
    val shop = fromShop?.takeIf { it.name.isNotBlank() } ?: return null
    return shop.takeUnless { name.lowercase().contains(shop.name.lowercase()) }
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
 * Counts a shop's order card (`shop-order-shown`) or a parcel card's line naming its shop (`shop-line-shown`) as the list
 * shows it, by shop: once for each order or parcel while the app runs, as the web counts it on a page load.
 */
object ShopShown {
    const val ORDER_SHOWN = "shop-order-shown"
    const val ORDER_OPEN = "shop-order-open"
    const val LINE_SHOWN = "shop-line-shown"
    const val LINE_OPEN = "shop-line-open"

    private val counted = mutableSetOf<String>()

    /** Whether [id]'s card counts as shown under [action]: the first time only. */
    @Synchronized
    fun take(action: String, id: UUID): Boolean = counted.add("$action:$id")

    /** Forgets what was counted, for tests. */
    @Synchronized
    fun reset() = counted.clear()
}

private fun calendarDay(value: String): LocalDate? = try {
    LocalDate.parse(value)
} catch (_: Exception) {
    null
}
