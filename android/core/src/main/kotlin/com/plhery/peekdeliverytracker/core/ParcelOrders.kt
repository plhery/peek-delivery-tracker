package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.ParcelOrder
import java.util.UUID
import kotlin.coroutines.cancellation.CancellationException
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

// The web's `useParcelOrders` and `parcelOrdersApi.ts`: an order the reader keeps before the shop sends its tracking
// number, a name and a note. It is not a parcel: no carrier, sync, notification or widget sees it. Its number, added
// through Add (`POST /api/orders/{id}/number`), turns it into a parcel with its name and note, and the order goes.
// Only an account keeps orders: the demo and a guest's device have none.

internal const val ORDERS = "/api/orders"

/** The orders' requests of `DeliveryApiClient`, for the account signed in: the app's client, or a test's fake. */
interface ParcelOrdersClient {
    /** The account's orders, oldest first. */
    suspend fun list(): List<ParcelOrder>

    /** Keeps an order named [label], with no number yet. */
    suspend fun keep(label: String): ParcelOrder

    /** Renames an order and sets its note; an empty or null note removes it. */
    suspend fun change(id: UUID, label: String, note: String?): ParcelOrder

    /** Removes an order: one already gone counts as done. */
    suspend fun remove(id: UUID)
}

/** The orders' requests through the app's API client. */
fun DeliveryApiClient.parcelOrdersClient(): ParcelOrdersClient = object : ParcelOrdersClient {
    override suspend fun list() = orders()

    override suspend fun keep(label: String) = keepOrder(label)

    override suspend fun change(id: UUID, label: String, note: String?) = changeOrder(id, label, note)

    override suspend fun remove(id: UUID) = removeOrder(id)
}

/**
 * The orders the list shows, kept for the process: the signed-in account's as last read, none for anyone else. One the
 * reader removes goes at once; one whose number was added goes as its parcel comes ([numbered]).
 */
class ParcelOrdersStore(private val client: ParcelOrdersClient) {
    /** Whose orders were last shown (the account's user id), and the orders. */
    data class Shown(val owner: UUID, val orders: List<ParcelOrder>)

    private val shownState = MutableStateFlow<Shown?>(null)

    val shownFlow: StateFlow<Shown?> = shownState.asStateFlow()

    /** The orders [owner] has, as last read or changed; none for anyone else. */
    fun orders(owner: UUID?): List<ParcelOrder> = shownState.value.orders(owner)

    /** The orders the reader removed or numbered, which a read that began before the server forgot them doesn't bring back. */
    private val gone = mutableSetOf<UUID>()

    /** Bumped as the owner changes: work begun for one never finishes for another. */
    private var generation = 0

    /** Bumped as each read begins: one that answers after a newer one began is set aside. */
    private var reads = 0

    /** The list shows [owner]'s orders, none until read; null for a guest or the demo. */
    fun show(owner: UUID?) {
        if (owner != null && shownState.value?.owner == owner) return
        generation += 1
        gone.clear()
        shownState.value = owner?.let { Shown(it, emptyList()) }
    }

    /** Reads the account's orders, once the list shows them ([show]). A failure leaves what shows: the next read tries again. */
    suspend fun read(owner: UUID?) {
        if (owner == null || shownState.value?.owner != owner) return
        val started = generation
        val read = ++reads
        val next = try {
            client.list()
        } catch (error: CancellationException) {
            throw error
        } catch (_: Exception) {
            return
        }
        if (started != generation || read != reads) return
        shownState.value = Shown(owner, next.filter { it.id !in gone })
    }

    /** Keeps an order named [label] for [owner] (Add's "Add without a number"): its card joins the list at once. Throws where it can't. */
    suspend fun keep(owner: UUID, label: String) {
        show(owner)
        val started = generation
        val kept = client.keep(label)
        val shown = shownState.value
        if (started != generation || shown == null || shown.orders.any { it.id == kept.id }) return
        shownState.value = shown.copy(orders = shown.orders + kept)
    }

    /** Renames [id] and sets its note: the card shows the server's answer. Throws where it can't, for the card to say. */
    suspend fun change(owner: UUID, id: UUID, label: String, note: String?) {
        val started = generation
        val changed = client.change(id, label, note)
        val shown = shownState.value
        if (started != generation || shown?.owner != owner) return
        shownState.value = shown.copy(orders = shown.orders.map { if (it.id == id) changed else it })
    }

    /**
     * Removes [id]: it leaves the list at once, then the server forgets it. If that fails, it comes back where it stood
     * and the orders are read again.
     */
    suspend fun remove(owner: UUID?, id: UUID) {
        val shown = shownState.value?.takeIf { owner != null && it.owner == owner } ?: return
        val index = shown.orders.indexOfFirst { it.id == id }
        if (index < 0) return
        val order = shown.orders[index]
        gone += id
        shownState.value = shown.copy(orders = shown.orders.filterNot { it.id == id })
        val started = generation
        try {
            client.remove(id)
        } catch (error: CancellationException) {
            throw error
        } catch (_: Exception) {
            if (started != generation) return
            gone -= id
            val current = shownState.value
            if (current != null && current.orders.none { it.id == id }) {
                shownState.value = current.copy(orders = current.orders.toMutableList().apply { add(index.coerceAtMost(size), order) })
            }
            read(owner)
        }
    }

    /** [id] got its number and became a parcel: its card goes, and the account's orders are read again. */
    suspend fun numbered(owner: UUID?, id: UUID) {
        val shown = shownState.value?.takeIf { owner != null && it.owner == owner } ?: return
        gone += id
        shownState.value = shown.copy(orders = shown.orders.filterNot { it.id == id })
        read(owner)
    }
}

/** What [ParcelOrdersStore.Shown] holds for [owner]: none for anyone else. */
fun ParcelOrdersStore.Shown?.orders(owner: UUID?): List<ParcelOrder> =
    this?.takeIf { owner != null && it.owner == owner }?.orders.orEmpty()

/** Whose orders the list shows: a signed-in account's; none for the demo or a guest. */
val AuthenticationState.ordersOwner: UUID? get() = (this as? AuthenticationState.SignedIn)?.user?.id
