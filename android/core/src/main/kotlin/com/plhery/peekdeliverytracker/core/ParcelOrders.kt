package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.CreateParcelOrderRequest
import com.plhery.peekdeliverytracker.core.api.OrderStage
import com.plhery.peekdeliverytracker.core.api.ParcelOrder
import java.time.Duration
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneOffset
import java.util.Locale
import java.util.UUID
import kotlin.coroutines.cancellation.CancellationException
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.serialization.Serializable
import kotlinx.serialization.builtins.ListSerializer
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonArray

// The web's `useParcelOrders` and `parcelOrdersApi.ts`: an order the reader keeps before the shop sends its tracking
// number, a name and a note, and the shop it comes from, the day it was ordered and its stage where Import from shops
// read them. It is not a parcel: no carrier, sync, notification or widget sees it. Its number, added through Add, turns
// it into a parcel with its name, note and shop, and the order goes. One archived leaves the list for the Archived
// section, as a parcel does, until restored or deleted. An account keeps its orders on the service
// (`POST /api/orders/{id}/number` gives one its number); a guest keeps them on this phone ([DeviceOrders]), as the
// service would keep them, and its number is the guest's lookup like any other. The demo keeps none. The iPhone's are
// `ParcelOrders.swift` and `DeviceOrders`, the web's guest orders `src/peek/deviceOrders.ts`.

internal const val ORDERS = "/api/orders"

/** The orders' requests of `DeliveryApiClient`, for the account signed in: the app's client, or a test's fake. */
interface ParcelOrdersClient {
    /** The account's orders, oldest first, archived ones with them. */
    suspend fun list(): List<ParcelOrder>

    /** Keeps an order named [label], with no number yet, from [shop] ([ShopOrder]) where one is known. */
    suspend fun keep(label: String, shop: ShopOrder? = null): ParcelOrder

    /** Renames an order and sets its note; an empty or null note removes it. */
    suspend fun change(id: UUID, label: String, note: String?): ParcelOrder

    /** Removes an order for good: one already gone counts as done. */
    suspend fun remove(id: UUID)

    /** Archives an order, and answers it with its `archived_at`. */
    suspend fun archive(id: UUID): ParcelOrder

    /** Brings an archived order back: refused (409) when the account follows all the parcels it can. */
    suspend fun restore(id: UUID): ParcelOrder

    /**
     * Brings an order a guest kept on this phone into the account, with its note and [shop], [archived] where it was
     * (`from_device`, counted as moved, not kept): what it became once kept, none when the account has no room for it
     * (409).
     */
    suspend fun move(label: String, note: String?, shop: ShopOrder? = null, archived: Boolean = false): MovedOrder?
}

/** An order a guest kept on this phone, brought into the account: kept there under [id], where the answer gave it. */
data class MovedOrder(val id: UUID?)

/** The orders' requests through the app's API client. */
fun DeliveryApiClient.parcelOrdersClient(): ParcelOrdersClient = object : ParcelOrdersClient {
    override suspend fun list() = orders()

    override suspend fun keep(label: String, shop: ShopOrder?) = keepOrder(label, shop)

    override suspend fun change(id: UUID, label: String, note: String?) = changeOrder(id, label, note)

    override suspend fun remove(id: UUID) = removeOrder(id)

    override suspend fun archive(id: UUID) = archiveOrder(id)

    override suspend fun restore(id: UUID) = restoreOrder(id)

    override suspend fun move(label: String, note: String?, shop: ShopOrder?, archived: Boolean) = moveOrder(label, note, shop, archived)
}

/**
 * What keeping an order sends (`POST /api/orders`), Add's or Import from shops' for an account and a guest's brought
 * along ([fromDevice]) alike: its name, note and shop, with the day, stage and the shop's number for it
 * ([ShopOrder.number], which the server answers an order the account keeps already under with that order), and whether it
 * comes [archived].
 */
internal fun orderRequest(
    label: String,
    note: String? = null,
    shop: ShopOrder? = null,
    fromDevice: Boolean? = null,
    archived: Boolean = false,
) = CreateParcelOrderRequest(
    label = label, note = note, shop = shop?.name, shopOrder = ShopOrder.number(shop?.number), orderedOn = shop?.orderedOn?.toString(),
    stage = shop?.stage, fromDevice = fromDevice, archived = archived.takeIf { it },
)

/**
 * The shop an order is kept from, as Import from shops reads it: its [name] ("Amazon"), the day it was placed there, how
 * far the shop has it: the stage its orders page gives (Temu's), else ordered, and the shop's own [number] for the order
 * (402-1234567-1234567 at Amazon) where known.
 */
data class ShopOrder(
    val name: String,
    val orderedOn: LocalDate? = null,
    val stage: OrderStage? = OrderStage.Ordered,
    val number: String? = null,
) {
    /**
     * As the service keeps it (`parcelOrders.ts`), for an account and on a guest's phone alike: the name as [ShopNames]
     * keeps it, the day while it is no older than two years and no later than tomorrow, and the number as [number] keeps
     * it. Null where no name is left.
     */
    fun kept(now: Instant): ShopOrder? {
        val name = ShopNames.stored(name) ?: return null
        val day = orderedOn?.takeIf {
            val midnight = it.atStartOfDay(ZoneOffset.UTC).toInstant()
            midnight <= now + Duration.ofDays(2) && midnight >= now - Duration.ofDays(2 * 366)
        }
        return ShopOrder(name, day, stage, number(number))
    }

    companion object {
        /**
         * A shop's number for an order as the service takes it (`shop_order`): trimmed, at most 40 characters, with at
         * least four ASCII letters or digits, one of them a digit. Null for anything else, which the order goes without.
         */
        fun number(text: String?): String? {
            val number = text?.trim()?.takeIf { it.isNotEmpty() && it.length <= 40 } ?: return null
            val digits = number.count { it in '0'..'9' }
            val letters = number.count { it in 'a'..'z' || it in 'A'..'Z' }
            return number.takeIf { digits > 0 && digits + letters >= 4 }
        }
    }
}

/** Whether the order waits in the Archived section rather than on the list. */
val ParcelOrder.isArchived: Boolean
    get() = archivedAt != null

/**
 * The archived orders the Archived section shows, the last archived first (the iPhone's `ParcelOrders.archived`), as the
 * list's search and filters leave them ([shows]).
 */
fun List<ParcelOrder>.archived(
    query: String = "",
    status: ParcelStatusFilter = ParcelStatusFilter.All,
    carrier: CarrierId? = null,
): List<ParcelOrder> =
    filter { it.isArchived && it.shows(query, status, carrier) }.sortedByDescending { order -> order.archivedAt?.let(DateParser::date) }

/** The orders among the cards, those delivered or cancelled last, as the list's search and filters leave them ([shows]). */
fun List<ParcelOrder>.listed(
    query: String = "",
    status: ParcelStatusFilter = ParcelStatusFilter.All,
    carrier: CarrierId? = null,
): List<ParcelOrder> = filter { !it.isArchived && it.shows(query, status, carrier) }.settledLast()

/**
 * Whether the list's search and filters leave the order (the iPhone's `ParcelOrders.shows`, the web's `viewOrders`): one
 * still to come is on its way, one its shop delivered is delivered, one archived is archived, and one cancelled is only
 * among all of them. An order has no carrier, no expected day and nothing that needs attention: those filters leave none.
 */
fun ParcelOrder.shows(query: String, status: ParcelStatusFilter, carrier: CarrierId?): Boolean =
    carrier == null && matches(query) && when (status) {
        ParcelStatusFilter.All -> true
        ParcelStatusFilter.Active -> !isArchived && !isSettled
        ParcelStatusFilter.Delivered -> !isArchived && stage == OrderStage.Delivered
        ParcelStatusFilter.Archived -> isArchived
        ParcelStatusFilter.Attention, ParcelStatusFilter.Today -> false
    }

/**
 * Whether the order answers a search: by its name, its note or its shop, case and accents aside, or by the shop's number
 * for it, however the reader spaces it.
 */
private fun ParcelOrder.matches(query: String): Boolean {
    if (holdWords(query, label, note, fromShop?.name)) return true
    val number = orderNumberKey(query)
    return number.any(Char::isDigit) && shopOrder?.let(::orderNumberKey)?.contains(number) == true
}

/** Whether one of [texts] holds the words searched, case and accents aside; true where nothing is searched. */
internal fun holdWords(query: String, vararg texts: String?): Boolean {
    val words = query.trimmingWhitespacesAndNewlines().foldingCaseAndDiacritics()
    return words.isEmpty() || texts.any { it?.foldingCaseAndDiacritics()?.contains(words) == true }
}

/** A shop's order number as two compare: its letters and digits, in capitals. */
private fun orderNumberKey(number: String): String = number.uppercase(Locale.ROOT).filter(Char::isLetterOrDigit)

/**
 * The shop a kept order names, with the day it was ordered, its stage and the shop's number for it; none where it names
 * no shop.
 */
val ParcelOrder.shop: ShopOrder?
    get() = fromShop?.let { ShopOrder(it.name, orderedOn?.let(::calendarDay), stage, shopOrder) }

/** Whose orders the list shows: an account's, kept on the service, or a guest's, kept on this phone ([DeviceOrders]). */
sealed interface OrdersOwner {
    data class Account(val id: UUID) : OrdersOwner

    data object Device : OrdersOwner
}

/**
 * The orders a guest keeps on this phone, oldest first, beside the parcels it follows without an account: a name and a
 * note each, the shop, the day it was ordered, the stage and the shop's number for it where it has them, and when it
 * was archived, in the app's preferences for this server and nowhere else, never sent to the public routes. They take
 * the device's room with its parcels, a hundred in all, as on the web (`MAX_RECENTS`). Each start of an account brings
 * them into it ([ParcelOrdersStore.bringAlong]).
 * `suffix`: the server's [AppConfiguration.storageSuffix], as for the device's parcels.
 */
class DeviceOrders(private val defaults: UserDefaults, suffix: String = "") {
    private val key = "sdt.deviceOrders.v1$suffix"

    /** An order as it is stored: the shop's name as [ShopNames] keeps it, the day as YYYY-MM-DD, the stage's raw value. */
    @Serializable
    private data class Row(
        val id: String,
        val name: String,
        val note: String? = null,
        val createdAt: String,
        val shop: String? = null,
        val shopOrder: String? = null,
        val orderedOn: String? = null,
        val stage: String? = null,
        val stageAt: String? = null,
        val archivedAt: String? = null,
    )

    /**
     * The orders kept, oldest first. One that can't be read, or has no name left, is left out; one kept before orders
     * had a shop has none, and a day or stage this version can't read is left out of its order.
     */
    fun load(): List<ParcelOrder> {
        val data = defaults.data(key) ?: return emptyList()
        val rows = try {
            json.parseToJsonElement(data.decodeToString()) as? JsonArray
        } catch (_: Exception) {
            null
        } ?: return emptyList()
        return rows.mapNotNull { element ->
            val row = try {
                json.decodeFromJsonElement(Row.serializer(), element)
            } catch (_: Exception) {
                return@mapNotNull null
            }
            val id = try {
                UUID.fromString(row.id)
            } catch (_: IllegalArgumentException) {
                return@mapNotNull null
            }
            val name = ParcelLinkWords.cleanName(row.name) ?: return@mapNotNull null
            val stage = row.stage?.let(OrderStage::fromRawValue)
            ParcelOrder(
                id = id, label = name, note = note(row.note), createdAt = row.createdAt,
                fromShop = ShopNames.fromShop(row.shop?.let(ShopNames::stored)), shopOrder = ShopOrder.number(row.shopOrder),
                orderedOn = row.orderedOn?.takeIf { calendarDay(it) != null },
                stage = stage, stageAt = row.stageAt.takeIf { stage != null }, archivedAt = row.archivedAt,
            )
        }
    }

    /** Keeps [orders] as they are now; none removes the entry. Storage that can't be written keeps them for the session. */
    fun save(orders: List<ParcelOrder>) {
        if (orders.isEmpty()) {
            defaults.removeObject(key)
            return
        }
        val rows = orders.map {
            Row(
                it.id.toString().lowercase(), it.label, it.note, it.createdAt, it.fromShop?.name, it.shopOrder, it.orderedOn,
                it.stage?.rawValue, it.stageAt, it.archivedAt,
            )
        }
        defaults.set(json.encodeToString(ListSerializer(Row.serializer()), rows).encodeToByteArray(), key)
    }

    companion object {
        /** The parcels and orders a device keeps in all. */
        const val ROOM = 100

        private val json = Json { ignoreUnknownKeys = true }

        /**
         * Words that can name an order, as the web's front door takes them (`orderName`): one line, short enough for a
         * name, and not a link; then trimmed, without control characters and with single spaces. Null for anything else.
         */
        fun name(text: String): String? {
            val typed = text.trimmingWhitespacesAndNewlines()
            if (typed.isEmpty() || typed.any { it in NEWLINES } || typed.length > ParcelLinkWords.nameLimit) return null
            if ("://" in typed || typed.lowercase().startsWith("www.")) return null
            return ParcelLinkWords.cleanName(typed)
        }

        /** A note as an order keeps it: trimmed and at most 1,000 characters; a blank one is none. */
        fun note(text: String?): String? = ParcelNotes.saved(text)

        /** Swift's `Character.isNewline`. */
        private const val NEWLINES = "\n\r\u000B\u000C\u0085\u2028\u2029"
    }
}

/**
 * The orders the list shows, kept for the process: the signed-in account's as last read, or a guest's on this phone
 * ([device]; none in a build without a server), none for anyone else. One the reader removes goes at once; one whose
 * number was added goes as its parcel comes ([numbered]). A guest's are counted here as the service counts an
 * account's ([analytics]), in guest mode. [deviceParcels]: how many parcels this phone follows itself, which share the
 * device's room with its orders. [moved]: a guest's order brought into the account, under its id there, so that what
 * Import from shops kept of it ([ShopImports.movedOrder]) still finds it.
 */
class ParcelOrdersStore(
    private val client: ParcelOrdersClient,
    private val device: DeviceOrders? = null,
    private val deviceParcels: () -> Int = { 0 },
    private val analytics: (event: String, outcome: DeliveryAnalytics.Outcome?) -> Unit = { _, _ -> },
    private val now: () -> Instant = AppClock::now,
    private val moved: (from: UUID, to: UUID) -> Unit = { _, _ -> },
) {
    /** Whose orders were last shown, the orders, and whether they are all there are: an account's once read. */
    data class Shown(val owner: OrdersOwner, val orders: List<ParcelOrder>, val whole: Boolean = false)

    private val shownState = MutableStateFlow<Shown?>(null)

    val shownFlow: StateFlow<Shown?> = shownState.asStateFlow()

    private val deviceState = MutableStateFlow(device?.load().orEmpty())

    /** The orders a guest keeps on this phone, whoever is signed in: the first open and the screen counted look at them. */
    val deviceFlow: StateFlow<List<ParcelOrder>> = deviceState.asStateFlow()

    /** The orders [owner] has, as last read or changed; none for anyone else. */
    fun orders(owner: OrdersOwner?): List<ParcelOrder> = shownState.value.orders(owner)

    /** All the orders [owner] has, so that one missing was deleted or got its number; null until they were read. */
    fun wholeOrders(owner: OrdersOwner?): List<ParcelOrder>? = shownState.value?.takeIf { it.owner == owner && it.whole }?.orders

    private val undoState = MutableStateFlow<ParcelOrder?>(null)

    /** The order archived last, as it was before, which its toast's Undo brings back ([restore]). */
    val undoFlow: StateFlow<ParcelOrder?> = undoState.asStateFlow()

    /** The Undo goes once the toast has had its time: only while it still offers this very order ([undoFlow]). */
    fun forgetUndo(order: ParcelOrder) {
        if (undoState.value === order) undoState.value = null
    }

    /**
     * Whether Add keeps an order with only a name, its number to come: an account's, and a guest's on this phone while
     * it has room for one beside its [parcels] and [orders]; never the demo's.
     */
    fun keepsOrders(owner: OrdersOwner?, parcels: Int = deviceParcels(), orders: Int = deviceState.value.size): Boolean = when (owner) {
        is OrdersOwner.Account -> true
        OrdersOwner.Device -> device != null && parcels + orders < DeviceOrders.ROOM
        null -> false
    }

    /** The guest's order [id] on this phone, which a number added to it gives its name and note to. */
    fun onDevice(id: UUID): ParcelOrder? = deviceState.value.firstOrNull { it.id == id }

    /**
     * The ids an account gave the orders it took from this phone, by their ids here: Add open for one as the guest signs
     * in gives it its number all the same.
     */
    private val movedIds = mutableMapOf<UUID, UUID>()

    /** The id the order [id] has now: the one its account gave it, once it left this phone for one. */
    fun current(id: UUID): UUID = movedIds[id] ?: id

    /** The orders the reader removed or numbered, which a read that began before the server forgot them doesn't bring back. */
    private val gone = mutableSetOf<UUID>()

    /** Bumped as the owner changes: work begun for one never finishes for another. */
    private var generation = 0

    /** Bumped as each read begins, and as an order joins or changes: a read begun before is set aside. */
    private var reads = 0

    /** The last read of an account's orders failed, or was set aside: the list's next one brings them with it. */
    @Volatile
    var missed = false
        private set

    /** The list shows [owner]'s orders: an account's none until read, a guest's as this phone keeps them; null for the demo. */
    fun show(owner: OrdersOwner?) {
        if (owner != null && shownState.value?.owner == owner) return
        generation += 1
        missed = false
        gone.clear()
        undoState.value = null
        shownState.value = when (owner) {
            is OrdersOwner.Account -> Shown(owner, emptyList())
            OrdersOwner.Device -> device?.let { Shown(owner, deviceState.value, whole = true) }
            null -> null
        }
    }

    /**
     * Reads the account's orders, once the list shows them ([show]). A failure leaves what shows: the next read tries
     * again. A guest's are read from this phone.
     */
    suspend fun read(owner: OrdersOwner?) {
        if (owner == null || shownState.value?.owner != owner) return
        if (owner == OrdersOwner.Device) {
            device?.let { setDevice(it.load(), save = false) }
            return
        }
        val started = generation
        val read = ++reads
        val next = try {
            client.list()
        } catch (error: CancellationException) {
            throw error
        } catch (_: Exception) {
            null
        }
        if (started != generation) return
        if (next == null || read != reads) {
            missed = true
            return
        }
        missed = false
        shownState.value = Shown(owner, next.filter { it.id !in gone }, whole = true)
    }

    /**
     * Keeps an order named [label] for [owner] (Add's "Add without a number", or Import from shops' order not shipped
     * yet, from [shop]), and answers it: its card joins the list at once, or takes the place of the one the account keeps
     * already under the shop's number for it, which the service answers then. Throws where it can't. A guest's stays on
     * this phone, named as the web's front door names one, with its shop, day, stage and number kept as the service keeps
     * an account's ([ShopOrder.kept]) and its stage dated now; a name that is a link, or no room left, keeps nothing.
     */
    suspend fun keep(owner: OrdersOwner, label: String, shop: ShopOrder? = null): ParcelOrder {
        show(owner)
        if (owner == OrdersOwner.Device) {
            val kept = shop?.kept(now())
            val name = DeviceOrders.name(label)
            if (!keepsOrders(owner) || name == null) {
                analytics("order-add", DeliveryAnalytics.Outcome.Error)
                throw DeliveryApiError.InvalidResponse()
            }
            val at = DateParser.isoString(now())
            val order = ParcelOrder(
                id = UUID.randomUUID(), label = name, createdAt = at, fromShop = ShopNames.fromShop(kept?.name), shopOrder = kept?.number,
                orderedOn = kept?.orderedOn?.toString(), stage = kept?.stage, stageAt = kept?.stage?.let { at },
            )
            setDevice(deviceState.value + order)
            analytics("order-add", DeliveryAnalytics.Outcome.Success)
            return order
        }
        val started = generation
        val order = client.keep(label, shop)
        val shown = shownState.value
        if (started != generation || shown == null) return order
        reads += 1
        shownState.value = shown.with(order)
        return order
    }

    /** The orders the service kept for shop links [owner] waits for ([ShopWaitsStore.keep]): their cards join the list at once. */
    fun kept(owner: OrdersOwner.Account, orders: List<ParcelOrder>) {
        show(owner)
        reads += 1
        shownState.value = orders.fold(shownState.value ?: return) { shown, order -> shown.with(order) }
    }

    /**
     * [order] on the list. The service answers an order the account keeps already under the shop's number with that
     * order: it takes the place of its card rather than joining the list again.
     */
    private fun Shown.with(order: ParcelOrder): Shown =
        copy(orders = if (orders.any { it.id == order.id }) orders.map { if (it.id == order.id) order else it } else orders + order)

    /**
     * Renames [id] and sets its note: the card shows the server's answer. Throws where it can't, for the card to say. A
     * guest's changes on this phone at once.
     */
    suspend fun change(owner: OrdersOwner, id: UUID, label: String, note: String?) {
        if (owner == OrdersOwner.Device) {
            val name = DeviceOrders.name(label)
            if (name == null || deviceState.value.none { it.id == id }) {
                analytics("order-edit", DeliveryAnalytics.Outcome.Error)
                throw DeliveryApiError.InvalidResponse()
            }
            setDevice(deviceState.value.map { if (it.id == id) it.copy(label = name, note = DeviceOrders.note(note)) else it })
            analytics("order-edit", DeliveryAnalytics.Outcome.Success)
            return
        }
        val started = generation
        val changed = client.change(id, label, note)
        if (started == generation) replace(owner, changed)
    }

    /**
     * Removes [id]: it leaves the list at once, then the server forgets it. If that fails, it comes back where it stood,
     * the orders are read again and the failure is thrown for the page to say. A guest's is gone from this phone at once.
     */
    suspend fun remove(owner: OrdersOwner?, id: UUID) {
        val shown = shownState.value?.takeIf { owner != null && it.owner == owner } ?: return
        val index = shown.orders.indexOfFirst { it.id == id }
        if (index < 0) return
        if (undoState.value?.id == id) undoState.value = null
        if (owner == OrdersOwner.Device) {
            setDevice(deviceState.value.filterNot { it.id == id })
            analytics("order-remove", DeliveryAnalytics.Outcome.Success)
            return
        }
        val order = shown.orders[index]
        gone += id
        shownState.value = shown.copy(orders = shown.orders.filterNot { it.id == id })
        val started = generation
        try {
            client.remove(id)
        } catch (error: CancellationException) {
            throw error
        } catch (error: Exception) {
            if (started != generation) return
            gone -= id
            val current = shownState.value
            if (current != null && current.orders.none { it.id == id }) {
                shownState.value = current.copy(orders = current.orders.toMutableList().apply { add(index.coerceAtMost(size), order) })
            }
            read(owner)
            throw error
        }
    }

    /**
     * Archives [id]: its card leaves the list for the Archived section at once, and the toast offers its Undo
     * ([undoFlow]). If the server refuses, it comes back as it was and this throws. A guest's is archived on this phone,
     * counted as the service counts an account's.
     */
    suspend fun archive(owner: OrdersOwner?, id: UUID) {
        val shown = shownState.value?.takeIf { owner != null && it.owner == owner } ?: return
        val order = shown.orders.firstOrNull { it.id == id }?.takeIf { !it.isArchived } ?: return
        val archived = order.copy(archivedAt = DateParser.isoString(now()))
        if (owner == OrdersOwner.Device) {
            setDevice(deviceState.value.map { if (it.id == id) archived else it })
            analytics("order-archive", DeliveryAnalytics.Outcome.Success)
            undoState.value = order
            return
        }
        replace(owner, archived)
        val started = generation
        val answer = try {
            client.archive(id)
        } catch (error: CancellationException) {
            throw error
        } catch (error: Exception) {
            if (started == generation && orders(owner).firstOrNull { it.id == id } == archived) replace(owner, order)
            throw error
        }
        if (started != generation) return
        replace(owner, answer)
        undoState.value = order
    }

    /**
     * Brings the archived [id] back to the list once the server has: throws where it can't, a full account's 409 among
     * them, for the page or the toast to say. A guest's is restored on this phone at once.
     */
    suspend fun restore(owner: OrdersOwner?, id: UUID) {
        val shown = shownState.value?.takeIf { owner != null && it.owner == owner } ?: return
        val order = shown.orders.firstOrNull { it.id == id } ?: return
        if (owner == OrdersOwner.Device) {
            setDevice(deviceState.value.map { if (it.id == id) order.copy(archivedAt = null) else it })
            analytics("order-restore", DeliveryAnalytics.Outcome.Success)
        } else {
            val started = generation
            val answer = client.restore(id)
            if (started != generation) return
            replace(owner, answer)
        }
        if (undoState.value?.id == id) undoState.value = null
    }

    /**
     * [order] takes the place of the one with its id that [owner]'s list shows, if it shows one. A read begun before may
     * predate the change, so it is set aside.
     */
    private fun replace(owner: OrdersOwner?, order: ParcelOrder) {
        val shown = shownState.value?.takeIf { it.owner == owner } ?: return
        reads += 1
        shownState.value = shown.copy(orders = shown.orders.map { if (it.id == order.id) order else it })
    }

    /**
     * [id] got its number and became a parcel: its card goes, and the account's orders are read again. A guest's leaves
     * this phone, counted as the service counts an account's, once.
     */
    suspend fun numbered(owner: OrdersOwner?, id: UUID) {
        if (owner == OrdersOwner.Device) {
            if (deviceState.value.none { it.id == id }) return
            setDevice(deviceState.value.filterNot { it.id == id })
            analytics("order-number", DeliveryAnalytics.Outcome.Success)
            return
        }
        val shown = shownState.value?.takeIf { owner != null && it.owner == owner } ?: return
        val kept = current(id)
        gone += kept
        shownState.value = shown.copy(orders = shown.orders.filterNot { it.id == kept })
        read(owner)
    }

    /** Forget all on a guest's phone: its orders go with its parcels, with nothing for the service to hear. */
    fun forgetDevice() {
        setDevice(emptyList())
        if (shownState.value?.owner == OrdersOwner.Device) undoState.value = null
    }

    private val bringing = Mutex()

    /**
     * The orders a guest kept on this phone join [owner]'s account, oldest first, with their notes and shops, each time
     * its list starts, as the parcels do; a day grown too old for the service since goes without ([ShopOrder.kept]),
     * so that it doesn't stop the rest. Each one kept leaves the phone; one the account has no room for (409) stays
     * here, for a later start to bring; any other failure stops until then. They count as moved, never as orders kept.
     * The account's orders are read again once some have joined. [current]: whether [owner] is still the one signed
     * in, checked after each.
     */
    suspend fun bringAlong(owner: OrdersOwner.Account, current: () -> Boolean = { true }) {
        if (device == null) return
        var brought = false
        bringing.withLock {
            for (order in deviceState.value.toList()) {
                if (!current()) break
                val kept = try {
                    client.move(order.label, order.note, order.shop?.kept(now()), archived = order.isArchived)
                } catch (error: CancellationException) {
                    throw error
                } catch (_: Exception) {
                    break
                }
                // Kept, it leaves the phone even if the account changed meanwhile: it is in the account it went to.
                if (kept != null) {
                    setDevice(deviceState.value.filterNot { it.id == order.id })
                    kept.id?.let {
                        movedIds[order.id] = it
                        moved(order.id, it)
                    }
                    brought = true
                }
            }
        }
        if (brought) read(owner)
    }

    /** The guest's orders are now [orders]: kept on this phone, and shown where the list shows a guest's. */
    private fun setDevice(orders: List<ParcelOrder>, save: Boolean = true) {
        if (save) device?.save(orders)
        deviceState.value = orders
        val shown = shownState.value
        if (shown?.owner == OrdersOwner.Device && shown.orders != orders) shownState.value = shown.copy(orders = orders)
    }
}

/** What [ParcelOrdersStore.Shown] holds for [owner]: none for anyone else. */
fun ParcelOrdersStore.Shown?.orders(owner: OrdersOwner?): List<ParcelOrder> =
    this?.takeIf { owner != null && it.owner == owner }?.orders.orEmpty()

/** Whose orders the list shows: a signed-in account's, or a guest's on this phone; none for the demo. */
val AuthenticationState.ordersOwner: OrdersOwner?
    get() = when (this) {
        is AuthenticationState.SignedIn -> OrdersOwner.Account(user.id)
        AuthenticationState.Welcome -> OrdersOwner.Device
        else -> null
    }
