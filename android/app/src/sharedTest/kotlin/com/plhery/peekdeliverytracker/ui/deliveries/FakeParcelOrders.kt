package com.plhery.peekdeliverytracker.ui.deliveries

import com.plhery.peekdeliverytracker.core.MovedOrder
import com.plhery.peekdeliverytracker.core.ParcelOrdersClient
import com.plhery.peekdeliverytracker.core.ShopNames
import com.plhery.peekdeliverytracker.core.ShopOrder
import com.plhery.peekdeliverytracker.core.api.FromShop
import com.plhery.peekdeliverytracker.core.api.OrderStage
import com.plhery.peekdeliverytracker.core.api.ParcelOrder
import com.plhery.peekdeliverytracker.core.api.ShopId
import java.util.UUID
import kotlinx.coroutines.CompletableDeferred

/**
 * Orders as a test sets them: each read answers [orders], or fails with [failure]; a keep waits for [keepHolding] when a
 * test holds it, then fails with [keepFailure], or adds an order named as asked; a change fails with [changeFailure] or
 * renames the order; a removal fails with [removeFailure] or takes the order out; an order brought from a guest's phone
 * fails with [moveFailure] or joins. [requests] notes what was asked, in order. Nothing leaves the test.
 */
class FakeParcelOrdersClient : ParcelOrdersClient {
    var orders: List<ParcelOrder> = emptyList()
    var failure: Exception? = null
    var keepFailure: Exception? = null
    var keepHolding: CompletableDeferred<Unit>? = null
    var changeHolding: CompletableDeferred<Unit>? = null
    var changeFailure: Exception? = null
    var removeFailure: Exception? = null
    var moveFailure: Exception? = null
    var archiveFailure: Exception? = null
    var restoreFailure: Exception? = null
    val requests = mutableListOf<String>()

    override suspend fun list(): List<ParcelOrder> {
        requests += "list"
        failure?.let { throw it }
        return orders
    }

    override suspend fun keep(label: String, shop: ShopOrder?): ParcelOrder {
        requests += "keep $label" + (shop?.let { " from ${it.name} ${it.orderedOn} ${it.stage?.rawValue}" } ?: "")
        keepHolding?.await()
        keepFailure?.let { throw it }
        val order = ParcelOrder(
            id = UUID(0, 100L + orders.size), label = label, createdAt = ParcelOrderFixtures.CREATED_AT,
            fromShop = ShopNames.fromShop(shop?.name),
            orderedOn = shop?.orderedOn?.toString(), stage = shop?.stage,
        )
        orders = orders + order
        return order
    }

    override suspend fun change(id: UUID, label: String, note: String?): ParcelOrder {
        requests += "change $id $label ${note.orEmpty()}"
        changeHolding?.await()
        changeFailure?.let { throw it }
        val changed = orders.first { it.id == id }.copy(label = label, note = note?.trim()?.ifEmpty { null })
        orders = orders.map { if (it.id == id) changed else it }
        return changed
    }

    override suspend fun remove(id: UUID) {
        requests += "remove $id"
        removeFailure?.let { throw it }
        orders = orders.filterNot { it.id == id }
    }

    override suspend fun archive(id: UUID): ParcelOrder {
        requests += "archive $id"
        archiveFailure?.let { throw it }
        val archived = orders.first { it.id == id }.copy(archivedAt = ParcelOrderFixtures.ARCHIVED_AT)
        orders = orders.map { if (it.id == id) archived else it }
        return archived
    }

    override suspend fun restore(id: UUID): ParcelOrder {
        requests += "restore $id"
        restoreFailure?.let { throw it }
        val restored = orders.first { it.id == id }.copy(archivedAt = null)
        orders = orders.map { if (it.id == id) restored else it }
        return restored
    }

    override suspend fun move(label: String, note: String?, shop: ShopOrder?, archived: Boolean): MovedOrder? {
        requests += "move $label" + (shop?.let { " from ${it.name}" } ?: "") + (if (archived) " archived" else "")
        moveFailure?.let { throw it }
        val order = ParcelOrder(
            id = UUID(0, 100L + orders.size), label = label, note = note, createdAt = ParcelOrderFixtures.CREATED_AT,
            fromShop = ShopNames.fromShop(shop?.name), orderedOn = shop?.orderedOn?.toString(), stage = shop?.stage,
            archivedAt = ParcelOrderFixtures.ARCHIVED_AT.takeIf { archived },
        )
        orders = orders + order
        return MovedOrder(order.id)
    }
}

/** Synthetic orders at the tests' fixed moment. */
object ParcelOrderFixtures {
    const val CREATED_AT = "2026-10-28T09:00:00Z"

    /** When the fakes archive an order. */
    const val ARCHIVED_AT = "2026-10-30T09:00:00Z"

    /** An order with a note. */
    val shoes = ParcelOrder(id = UUID.fromString("7c2e4b1a-0d3f-4e5a-8b6c-1f2a3b4c5d6e"), label = "Running shoes", note = "Size 42, blue", createdAt = CREATED_AT)

    /** An order with a name alone. */
    val lamp = ParcelOrder(id = UUID.fromString("8d3f5c2b-1e4a-4f6b-9c7d-2a3b4c5d6e7f"), label = "Desk lamp", createdAt = CREATED_AT)

    /** An order from Amazon, shipped without a number yet, placed two days before it was kept. */
    val headphones = ParcelOrder(
        id = UUID.fromString("9e4a6d3c-2f5b-4a7c-8d8e-3b4c5d6e7f80"), label = "Wireless headphones", createdAt = CREATED_AT,
        fromShop = FromShop(ShopId.Amazon, "Amazon"), orderedOn = "2026-10-26", stage = OrderStage.Shipped,
    )

    /** An order from Temu, just placed. */
    val mug = ParcelOrder(
        id = UUID.fromString("af5b7e4d-3a6c-4b8d-9e9f-4c5d6e7f8091"), label = "Travel mug", createdAt = CREATED_AT,
        fromShop = FromShop(ShopId.Temu, "Temu"), orderedOn = "2026-10-27", stage = OrderStage.Ordered,
    )

    /** An order from a shop Peek doesn't know, which the shop cancelled. */
    val poster = ParcelOrder(
        id = UUID.fromString("b06c8f5e-4b7d-4c9e-8fa0-5d6e7f8091a2"), label = "Gallery poster", createdAt = CREATED_AT,
        fromShop = FromShop(null, "Corner Print Shop"), stage = OrderStage.Cancelled,
    )
}
