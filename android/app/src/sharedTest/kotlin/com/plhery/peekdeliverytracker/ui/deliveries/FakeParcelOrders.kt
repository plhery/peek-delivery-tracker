package com.plhery.peekdeliverytracker.ui.deliveries

import com.plhery.peekdeliverytracker.core.ParcelOrdersClient
import com.plhery.peekdeliverytracker.core.api.ParcelOrder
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
    var changeFailure: Exception? = null
    var removeFailure: Exception? = null
    var moveFailure: Exception? = null
    val requests = mutableListOf<String>()

    override suspend fun list(): List<ParcelOrder> {
        requests += "list"
        failure?.let { throw it }
        return orders
    }

    override suspend fun keep(label: String): ParcelOrder {
        requests += "keep $label"
        keepHolding?.await()
        keepFailure?.let { throw it }
        val order = ParcelOrder(id = UUID(0, 100L + orders.size), label = label, createdAt = ParcelOrderFixtures.CREATED_AT)
        orders = orders + order
        return order
    }

    override suspend fun change(id: UUID, label: String, note: String?): ParcelOrder {
        requests += "change $id $label ${note.orEmpty()}"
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

    override suspend fun move(label: String, note: String?): Boolean {
        requests += "move $label"
        moveFailure?.let { throw it }
        orders = orders + ParcelOrder(id = UUID(0, 100L + orders.size), label = label, note = note, createdAt = ParcelOrderFixtures.CREATED_AT)
        return true
    }
}

/** Synthetic orders at the tests' fixed moment. */
object ParcelOrderFixtures {
    const val CREATED_AT = "2026-10-28T09:00:00Z"

    /** An order with a note. */
    val shoes = ParcelOrder(id = UUID.fromString("7c2e4b1a-0d3f-4e5a-8b6c-1f2a3b4c5d6e"), label = "Running shoes", note = "Size 42, blue", createdAt = CREATED_AT)

    /** An order with a name alone. */
    val lamp = ParcelOrder(id = UUID.fromString("8d3f5c2b-1e4a-4f6b-9c7d-2a3b4c5d6e7f"), label = "Desk lamp", createdAt = CREATED_AT)
}
