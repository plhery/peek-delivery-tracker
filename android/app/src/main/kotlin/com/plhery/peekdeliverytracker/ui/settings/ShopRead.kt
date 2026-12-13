package com.plhery.peekdeliverytracker.ui.settings

import androidx.compose.runtime.Stable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import com.plhery.peekdeliverytracker.core.AppClock
import com.plhery.peekdeliverytracker.core.ShopPick
import com.plhery.peekdeliverytracker.core.ShopPickList
import com.plhery.peekdeliverytracker.core.ShopPickOrder
import com.plhery.peekdeliverytracker.core.ShopReaderAnswer
import com.plhery.peekdeliverytracker.core.ShopReaderParcel
import com.plhery.peekdeliverytracker.core.ShopImports
import com.plhery.peekdeliverytracker.core.ShopOrder
import com.plhery.peekdeliverytracker.core.api.OrderStage
import com.plhery.peekdeliverytracker.core.api.ShopImportRules
import com.plhery.peekdeliverytracker.core.api.ShopImportSite
import com.plhery.peekdeliverytracker.core.api.ShopReadResultRequestOutcome
import com.plhery.peekdeliverytracker.core.api.SyncStatus
import com.plhery.peekdeliverytracker.core.keeps
import com.plhery.peekdeliverytracker.core.ordersOwner
import com.plhery.peekdeliverytracker.core.ordersUrl
import com.plhery.peekdeliverytracker.core.shopCarrier
import com.plhery.peekdeliverytracker.core.shopLabel
import com.plhery.peekdeliverytracker.core.shopNumber
import com.plhery.peekdeliverytracker.core.shopNumbering
import com.plhery.peekdeliverytracker.core.shopPickList
import com.plhery.peekdeliverytracker.core.shopReaderScript
import com.plhery.peekdeliverytracker.core.shopReadingRequest
import com.plhery.peekdeliverytracker.core.trackPages
import com.plhery.peekdeliverytracker.ui.deliveries.DeliveriesSource
import com.plhery.peekdeliverytracker.ui.deliveries.keepOrder
import java.time.Instant
import java.util.UUID
import kotlin.coroutines.cancellation.CancellationException
import kotlin.coroutines.resume
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.channels.Channel
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlinx.coroutines.withTimeoutOrNull

/**
 * How a read of [site] ended for [account]: kept for the site on this device, and sent to the server, which counts the
 * reads by outcome.
 */
internal fun DeliveriesSource.shopReadEnded(account: UUID, site: String, outcome: ShopReadResultRequestOutcome) {
    shopConnections.ended(account, site, outcome)
    scope.launch {
        try {
            shopImportClient.result(site, outcome)
        } catch (error: CancellationException) {
            throw error
        } catch (_: Exception) {
        }
    }
}

/** Where a read of a shop's site stands. */
internal sealed interface ShopReadState {
    /** Reading the orders, then their Track pages: "Reading your {{shop}} orders…". */
    data object Reading : ShopReadState

    /** The packages found, for the reader to pick from. */
    data class Picking(val list: ShopPickList) : ShopReadState

    /** No package to offer: "No orders on their way". */
    data object Nothing : ShopReadState

    /** The shop asked the reader to sign in again: the sign-in frame takes over. */
    data object SignedOut : ShopReadState

    /** The shop asked for a check that only the reader answers: the sign-in frame opens on it. */
    data object Check : ShopReadState

    /** A page didn't load in time, or the reader didn't recognise it. */
    data object Failed : ShopReadState
}

/**
 * One read of [site], in a page of the reader's web data for it ([profile]) that the read's screen holds out of sight
 * ([attach]): the orders page the rules name, then the Track pages of the newest packages (at most ten), each read by
 * the shop reader ([reader], with the shop's rules as served, [served]) once it has loaded, and given up after
 * [PAGE_TIMEOUT]. A sign-in or check page stops it. It ends with the pick list, or why there is none ([state]), and what
 * the server is told ([outcome]). The page stays on the shop's site, and nothing leaves the phone during a read but an
 * order's number: what each line added became is kept on this device ([imports], for [account]), and an order kept
 * without a number takes the first one its packages show. Used from the main thread.
 */
@Stable
internal class ShopRead(
    val rules: ShopImportRules,
    val site: ShopImportSite,
    val profile: String,
    private val served: String,
    private val reader: String,
    private val account: UUID,
    private val imports: ShopImports,
    private val now: () -> Instant = AppClock::now,
) : ShopWebEvents {
    var state by mutableStateOf<ShopReadState>(ShopReadState.Reading)
        private set

    /** How far the read is, 0 to 1: the orders page, then each Track page. */
    var progress by mutableFloatStateOf(0f)
        private set

    /** What the server is told of the read, once it has ended. */
    var outcome: ShopReadResultRequestOutcome? = null
        private set

    /** When the Track pages were read, which the readings sent say. */
    private var readAt: Instant = now()

    /** The ticks of the pick list, by line: what the reader changed, over what the list opens with. */
    private val ticks = mutableStateMapOf<String, Boolean>()

    /** The ticked lines are being added. */
    var adding by mutableStateOf(false)
        private set

    /** The lines added from this read, which show as Already in Peek. */
    val done = mutableStateListOf<String>()

    /** Why a line ticked couldn't be added, under the list, until the next Add. */
    var failure by mutableStateOf<String?>(null)

    private val page = CompletableDeferred<ShopWebPage?>()

    /** Each load of the page's main frame as it ends: true where it loaded, false where it failed. */
    private val loads = Channel<Boolean>(Channel.UNLIMITED)
    private var errorPage = false
    private val script by lazy { shopReaderScript(reader, served, site.site) }

    fun keeps(url: String): Boolean = rules.keeps(site, url)

    /** The page the read runs in, once its screen has made it; null where none could be made. */
    fun attach(page: ShopWebPage?) {
        this.page.complete(page)
    }

    override fun at(url: String, error: Boolean) {
        errorPage = error
    }

    override fun progress(percent: Int) = Unit

    override fun failed() {
        loads.trySend(false)
    }

    // A read follows no link.
    override fun elsewhere(url: String) = Unit

    override fun finished(url: String) {
        loads.trySend(true)
    }

    /**
     * Reads the site against what [source] holds: the numbers in Peek, the lines added from earlier lists and the
     * orders still waiting for a number, which take theirs from the packages found; answers the outcome.
     */
    suspend fun run(source: DeliveriesSource): ShopReadResultRequestOutcome {
        val page = withTimeoutOrNull(PAGE_TIMEOUT) { page.await() } ?: return end(ShopReadState.Failed, ShopReadResultRequestOutcome.Failed)
        val start = rules.ordersUrl(site) ?: return end(ShopReadState.Failed, ShopReadResultRequestOutcome.Failed)
        val first = open(page, start) ?: return end(ShopReadState.Failed, ShopReadResultRequestOutcome.Failed)
        stopped(first)?.let { return it }
        if (first.page != ORDERS || first.understood != true) return end(ShopReadState.Failed, ShopReadResultRequestOutcome.NotUnderstood)
        val orders = first.orders.orEmpty()
        val tracks = trackPages(orders)
        val readings = mutableMapOf<String, ShopReaderParcel>()
        readAt = now()
        tracks.forEachIndexed { index, box ->
            progress = (index + 1f) / (tracks.size + 1f)
            val answer = box.track?.let { open(page, it) } ?: return@forEachIndexed
            stopped(answer)?.let { return it }
            val parcel = answer.parcel
            if (answer.page == TRACK && answer.understood == true && parcel != null) readings[box.key] = parcel
        }
        progress = 1f
        val inPeek = source.parcels.value.map { shopNumber(it.trackingNumber) }.toSet()
        val added = imports.of(account, site.site)
        val list = shopPickList(orders, readings, inPeek, rules.name, added)
        val waiting = source.session.value.ordersOwner?.let { owner -> source.parcelOrders.orders(owner) }.orEmpty()
        val kept = added.mapNotNull { (key, line) -> line.orderId?.let { id -> waiting.firstOrNull { it.id == id } }?.let { key to it.id } }.toMap()
        for ((pick, order, id) in shopNumbering(list, kept)) {
            try {
                addOne(source, pick, order, waiting.firstOrNull { it.id == id }?.label, id)
                done += pick.key
                source.action("shop-import-numbered", reason = site.site)
            } catch (error: CancellationException) {
                throw error
            } catch (_: Exception) {
                // The order waits for the next read.
            }
        }
        refresh(source, list)
        if (list.picks.none { it.pickable && it.key !in done }) return end(ShopReadState.Nothing, ShopReadResultRequestOutcome.Nothing)
        return end(ShopReadState.Picking(list), ShopReadResultRequestOutcome.Read)
    }

    /**
     * Sends what this read's Track pages said of the parcels in Peek the phone follows from the site (the shop's own
     * delivery, as Amazon's, which Peek's server can't follow): they move on with each read. One that doesn't reach the
     * server waits for the next read.
     */
    private suspend fun refresh(source: DeliveriesSource, list: ShopPickList) {
        val followed = source.parcels.value
            .filter { it.syncStatus == SyncStatus.Unsupported && it.shop?.site == site.site }
            .associateBy { shopNumber(it.trackingNumber) }
        for (pick in list.picks) {
            if (pick.kind != ShopPick.Kind.InPeek) continue
            val parcel = pick.number?.let(followed::get) ?: continue
            val reading = shopReadingRequest(pick, site.site, rules.version, readAt) ?: continue
            try {
                source.shopImportClient.reading(parcel.id, reading)
            } catch (error: CancellationException) {
                throw error
            } catch (_: Exception) {
            }
        }
    }

    /** The lines of this read's list the reader can add that they weren't shown before ([seen]): what a read on opening tells of. */
    fun fresh(seen: Set<String>): List<ShopPick> =
        (state as? ShopReadState.Picking)?.list?.picks.orEmpty().filter { it.pickable && it.key !in done && it.key !in seen }

    /** The end of a read that a sign-in or check page stops, else null. */
    private fun stopped(answer: ShopReaderAnswer): ShopReadResultRequestOutcome? = when (answer.page) {
        SIGN_IN -> end(ShopReadState.SignedOut, ShopReadResultRequestOutcome.SignedOut)
        CHECK -> end(ShopReadState.Check, ShopReadResultRequestOutcome.Check)
        else -> null
    }

    private fun end(state: ShopReadState, outcome: ShopReadResultRequestOutcome): ShopReadResultRequestOutcome {
        this.state = state
        this.outcome = outcome
        return outcome
    }

    /**
     * Loads [url] and answers what the shop reader reads there once a page has loaded that it recognises: null where the
     * load failed, the shop answered with an error, or nothing came in time. An orders or Track page it doesn't
     * understand is read again until it does, or its time is up.
     */
    private suspend fun open(page: ShopWebPage, url: String): ShopReaderAnswer? {
        // Some shops build their orders and Track pages once the page has loaded (AliExpress): one the reader doesn't
        // understand yet is read again every [REREAD] until it does, and where it never does in time, the last answer
        // stands, not understood. A page that loads meanwhile is read at the next turn.
        var building: ShopReaderAnswer? = null
        return withTimeoutOrNull(PAGE_TIMEOUT) {
            while (loads.tryReceive().isSuccess) Unit
            errorPage = false
            page.load(url)
            while (true) {
                val loaded = if (building == null) {
                    loads.receive()
                } else {
                    delay(REREAD)
                    loads.tryReceive().getOrNull() ?: true
                }
                if (!loaded || errorPage) {
                    building = null
                    break
                }
                val answer = read(page) ?: continue
                when {
                    answer.page == OTHER -> Unit
                    answer.understood != true && (answer.page == ORDERS || answer.page == TRACK) -> building = answer
                    else -> return@withTimeoutOrNull answer
                }
            }
            null
        } ?: building
    }

    private suspend fun read(page: ShopWebPage): ShopReaderAnswer? = suspendCancellableCoroutine { going ->
        page.evaluate(script) { json -> if (going.isActive) going.resume(ShopReaderAnswer.of(json)) }
    }

    /** Whether [pick] is ticked: as the list opens unless the reader changed it. */
    fun ticked(pick: ShopPick): Boolean = pick.pickable && pick.key !in done && (ticks[pick.key] ?: pick.ticked)

    fun tick(pick: ShopPick, on: Boolean) {
        if (pick.pickable && pick.key !in done && !adding) ticks[pick.key] = on
    }

    /** Ticks every line that can be. */
    fun tickAll(list: ShopPickList) {
        if (!adding) list.picks.filter { it.pickable && it.key !in done }.forEach { ticks[it.key] = true }
    }

    /** The lines ticked, with their orders. */
    fun picked(list: ShopPickList): List<Pair<ShopPick, ShopPickOrder>> =
        list.orders.flatMap { order -> order.picks.filter(::ticked).map { it to order } }

    /**
     * Adds what the reader ticked in [list] to their account: a package with a number as a parcel of the shop's site,
     * named after its items and filed under the carrier its number or the shop names; one Peek's server can't follow
     * (the shop's own delivery) followed from the phone, with what its Track page said; and an order without a number as
     * an order, which takes its number from a later read once it ships. A line that can't be added is left ticked; the
     * others leave the list as Already in Peek, and this device keeps what they became. Answers how many were added,
     * and the first failure.
     */
    suspend fun add(source: DeliveriesSource, list: ShopPickList): Pair<Int, Exception?> {
        adding = true
        failure = null
        var added = 0
        var failure: Exception? = null
        try {
            for ((pick, order) in picked(list)) {
                try {
                    addOne(source, pick, order)
                    added++
                    done += pick.key
                } catch (error: CancellationException) {
                    throw error
                } catch (error: Exception) {
                    if (failure == null) failure = error
                }
            }
        } finally {
            adding = false
        }
        return added to failure
    }

    /**
     * Adds [pick] of [order]: its number as a parcel, which takes the place of the order [kept] waiting for it, named
     * [label] (its items where none); without a number, an order. This device keeps what it became.
     */
    private suspend fun addOne(source: DeliveriesSource, pick: ShopPick, order: ShopPickOrder, label: String? = null, kept: UUID? = null) {
        val name = label ?: shopLabel(pick, order, rules.name)
        val number = pick.number
        if (number == null) {
            // The order says which shop it is from, when it was placed and how far the shop has it, when its page says.
            val shop = ShopOrder(rules.name, order.placed, order.stage ?: OrderStage.Ordered)
            imports.order(account, site.site, pick.key, source.keepOrder(name, shop).id)
            return
        }
        val parcel = source.add(
            number, name, shopCarrier(number, pick.carrier), trackingUrl = null, dpdPostcode = null, dpdPostcodeCountry = null,
            order = kept, shopSite = site.site,
        )
        imports.parcel(account, site.site, pick.key, parcel.id)
        // The order became this parcel: its card goes, and the orders are read again.
        if (kept != null) source.scope.launch { source.parcelOrders.numbered(source.session.value.ordersOwner, kept) }
        if (parcel.syncStatus != SyncStatus.Unsupported) return
        val reading = shopReadingRequest(pick, site.site, rules.version, readAt) ?: return
        // The parcel is added: a reading that doesn't reach the server waits for the next read.
        try {
            source.shopImportClient.reading(parcel.id, reading)
        } catch (error: CancellationException) {
            throw error
        } catch (_: Exception) {
        }
    }

    private companion object {
        /** How long a page has to load and be read. */
        const val PAGE_TIMEOUT = 30_000L

        /** How often an orders or Track page the reader doesn't understand yet is read again. */
        const val REREAD = 500L
        const val ORDERS = "orders"
        const val TRACK = "track"
        const val SIGN_IN = "signIn"
        const val CHECK = "check"
        const val OTHER = "other"
    }
}
