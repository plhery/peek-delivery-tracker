package com.plhery.peekdeliverytracker.ui.settings

import android.content.Context
import android.view.View
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.Stable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.runtime.snapshotFlow
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.viewinterop.AndroidView
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.compose.LifecycleEventEffect
import androidx.lifecycle.compose.LocalLifecycleOwner
import androidx.lifecycle.withResumed
import com.plhery.peekdeliverytracker.core.AppClock
import com.plhery.peekdeliverytracker.core.AuthenticationState
import com.plhery.peekdeliverytracker.core.ShopConnection
import com.plhery.peekdeliverytracker.core.ShopPick
import com.plhery.peekdeliverytracker.core.ShopPickOrder
import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.ShopImportResponse
import com.plhery.peekdeliverytracker.core.api.ShopReadResultRequestOutcome
import com.plhery.peekdeliverytracker.core.api.SyncStatus
import com.plhery.peekdeliverytracker.core.isArchived
import com.plhery.peekdeliverytracker.core.isDelivered
import com.plhery.peekdeliverytracker.core.openSites
import com.plhery.peekdeliverytracker.core.ordersOwner
import com.plhery.peekdeliverytracker.core.shopOwner
import com.plhery.peekdeliverytracker.core.shopSiteWaits
import com.plhery.peekdeliverytracker.core.waitsForShopNumber
import com.plhery.peekdeliverytracker.platform.ShopBackgroundReads
import com.plhery.peekdeliverytracker.ui.deliveries.DeliveriesInbox
import com.plhery.peekdeliverytracker.ui.deliveries.DeliveriesSource
import com.plhery.peekdeliverytracker.ui.theme.rememberHaptics
import java.time.LocalDate
import java.time.ZoneOffset
import java.time.format.DateTimeParseException
import java.util.UUID
import kotlin.coroutines.cancellation.CancellationException
import kotlinx.coroutines.currentCoroutineContext
import kotlinx.coroutines.ensureActive
import kotlinx.coroutines.flow.distinctUntilChanged
import kotlinx.coroutines.flow.filter
import kotlinx.coroutines.flow.filterNotNull
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.launch
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock

// Import from shops reads the sites connected on this device as Peek comes to the front (TECH.md, "Refresh"): out of
// sight, under the parcel list, at most every 30 minutes a site. A read fills in the orders kept without a number, moves
// on the parcels the phone follows and adds by itself the new packages on their way the reader wasn't shown; what it
// added shows in one line on the list, "3 Amazon parcels added", whose Review opens the read's list, and so do those it
// couldn't add, "2 new Amazon parcels". Nothing opens by itself, but for the browser check a guest's lookups may take:
// with the app away they wait for it to be in front again.

/** The day of an order's [day]: "2026-12-14", or an instant's day; null where it reads as neither. */
private fun orderDay(day: String): LocalDate? = try {
    LocalDate.parse(day.take(10))
} catch (_: DateTimeParseException) {
    null
}

/**
 * A read on opening, or while the app was closed, that added packages by itself ([added], [ShopRead.automatic]), or
 * couldn't add some it would have ([fresh], [ShopRead.fresh]): how many of each.
 */
internal data class ShopFind(val read: ShopRead, val added: Int, val fresh: Int)

/**
 * The reads on opening of the account signed in, kept for the process: the one under way ([going]), whose page lies
 * under the list, those that added packages by themselves or couldn't add some they would have ([found]), each site's
 * latest, and the one whose list shows ([reviewing]). Used from the main thread.
 */
@Stable
class ShopFinds {
    internal var going by mutableStateOf<ShopRead?>(null)
        private set

    internal val found = mutableStateListOf<ShopFind>()

    internal var reviewing by mutableStateOf<ShopRead?>(null)
        private set

    /** Whom [found] is for. */
    private var account: UUID? = null

    /** When each site was last read on opening, read or not, in milliseconds since 1970: a failing site waits too. */
    private val tried = mutableMapOf<String, Long>()

    /** How many packages the reads of [found] added by themselves, across their sites. */
    internal val added: Int get() = found.sumOf { it.added }

    /** How many packages the reads of [found] couldn't add, across their sites. */
    internal val fresh: Int get() = found.sumOf { it.fresh }

    /** Held by a read on opening and one while the app is closed alike: one site is read at a time. */
    private val reading = Mutex()

    /** What was found for another account than [account] goes. */
    internal fun forAccount(account: UUID?) {
        if (this.account == account) return
        this.account = account
        found.clear()
        reviewing = null
        tried.clear()
    }

    /**
     * Reads [account]'s sites due on opening ([ShopConnection.dueOnOpening]) one after another, with the rules the server
     * offers now: none where no site is due, nor where it no longer offers the site. Each goes to [listed] once its list
     * is there, before the delivered packages come into it ([ShopRead.rest]). One of a site just [finished] goes on from
     * that read ([ShopRead.follow]). Once a browser check was sent away or failed, no other opens until the app next comes
     * to the front ([ShopRead.decline]). Answers the reads.
     */
    internal suspend fun readDue(
        source: DeliveriesSource,
        account: UUID,
        only: String? = null,
        finished: List<ShopRead> = emptyList(),
        listed: (ShopRead) -> Unit = {},
    ): List<ShopRead> {
        val now = { AppClock.now().toEpochMilli() }
        // A site [only] names is read now, as a notification of what a read added while the app was closed is opened.
        fun due(connection: ShopConnection?) = connection != null && (
            connection.site == only && connection.state == ShopConnection.State.Connected ||
                only == null && connection.dueOnOpening(now()) && tried[connection.site]?.let { now() - it < ShopConnection.OPENING_READ_GAP } != true
            )
        if (source.shopConnections.connections(account).none(::due)) return emptyList()
        var declined = finished.any { it.declined }
        return reading.withLock {
            readEach(source, account, ::due) { read, ended ->
                tried[read.site.site] = now()
                if (declined) read.decline()
                finished.firstOrNull { it.site.site == read.site.site }?.let { before -> read.follow(before, told = found.any { it.read === before }) }
                going = read
                try {
                    ended(read.run(source))
                    declined = declined || read.declined
                    listed(read)
                    read.rest()
                } finally {
                    going = null
                }
            }
        }
    }

    /**
     * Reads [account]'s sites due while the app is closed ([ShopConnection.dueInBackground]) one after another, each in a
     * page of its own made in [context], out of sight at a phone's size, and counts each read by how it ended
     * ("shop-import-bg-read"). What one adds by itself, or couldn't add, joins [found], and the lines it added that no
     * notification told the reader of yet go to [tell] (its read and the lines, with their orders), then count as told;
     * those it couldn't add are told of by no notification, and the next read tries them again. A guest's lookup that takes
     * the browser check can't show it here: the first one refused for it is the last one asked, and what the reads find
     * waits for the app to be in front ([finish]). A process the system started for the reads has neither the parcels nor
     * the orders: both are read first, and an account's sites wait for the next check where its parcels can't be read, lest
     * the packages in Peek seem new.
     *
     * With [news], the id of a parcel a push brought news of, the parcel's site is read too where the parcel waits for
     * its carrier's number ([waitsForShopNumber]: it has just shipped with an outside carrier) and the site wasn't read
     * in the last 30 minutes ([ShopConnection.dueOnNews]), counted as it starts ("shop-import-bg-news-read", by site).
     * News of a parcel the phone knows came from no shop's share link reads nothing.
     */
    internal suspend fun readInBackground(
        source: DeliveriesSource,
        account: UUID,
        context: Context,
        news: UUID? = null,
        tell: (ShopRead, List<Pair<ShopPick, ShopPickOrder>>) -> Unit,
    ) {
        val now = { AppClock.now().toEpochMilli() }
        val connections = source.shopConnections.connections(account)
        val known = news?.let { id -> source.parcels.value.firstOrNull { it.id == id } }
        val newsDue = news != null && (known == null || known.carrier == CarrierId.AmazonOrder && known.shop != null) &&
            connections.any { it.dueOnNews(now()) }
        if (!newsDue && connections.none { it.dueInBackground(now(), waits = true) }) return
        val session = source.session.value
        source.reload()
        if (session is AuthenticationState.SignedIn && source.listReadAt.value == null) return
        val owner = session.ordersOwner
        if (owner != null) {
            source.parcelOrders.show(owner)
            source.parcelOrders.read(owner)
        }
        val parcels = source.parcels.value
        val orders = source.parcelOrders.orders(owner)
        val today = AppClock.now().atZone(ZoneOffset.UTC).toLocalDate()
        fun waits(site: String): Boolean {
            val kept = source.shopImports.of(account, site).values.mapNotNull { line -> line.orderId?.let { id -> orders.firstOrNull { it.id == id } } }
            // One that goes back to the shop is told by the orders page, which can wait.
            val phoneFollows = parcels.any {
                it.syncStatus == SyncStatus.Unsupported && !it.isDelivered && !it.isArchived && it.shop?.let { shop -> shop.site == site && shop.returned == null } == true
            }
            val numberWaits = parcels.any { it.shop?.site == site && it.waitsForShopNumber }
            return shopSiteWaits(kept.map { order -> orderDay(order.orderedOn ?: order.createdAt) }, phoneFollows, today, numberWaits)
        }
        // The site of the parcel the push was about, where it waits for its number.
        val newsSite = if (newsDue) parcels.firstOrNull { it.id == news }?.takeIf { it.waitsForShopNumber }?.shop?.site else null
        fun onNews(connection: ShopConnection) = connection.site == newsSite && connection.dueOnNews(now())
        fun due(connection: ShopConnection?) = connection != null && (connection.dueInBackground(now(), waits(connection.site)) || onNews(connection))
        if (source.shopConnections.connections(account).none(::due)) return
        reading.withLock {
            readEach(source, account, ::due) { read, ended ->
                fun over(outcome: ShopReadResultRequestOutcome) {
                    ended(outcome)
                    source.action("shop-import-bg-read", reason = outcome.rawValue)
                    val told = source.shopImports.told(account, read.site.site)
                    val untold = read.added().filter { (pick) -> pick.key !in told }
                    if (untold.isEmpty()) return
                    tell(read, untold)
                    source.shopImports.tell(account, read.site.site, untold.map { it.first.key })
                }
                if (newsSite == read.site.site) source.action("shop-import-bg-news-read", reason = read.site.site)
                val page = try {
                    source.shopPages.page(context, read.profile, read.rules.computer == true, read::keeps, read)
                } catch (_: RuntimeException) {
                    null
                }
                if (page == null) {
                    read.attach(null)
                    return@readEach over(read.run(source, away = true))
                }
                // Out of sight, the page has the phone's size: a shop lays its page out for the width it has.
                val screen = context.resources.displayMetrics
                page.view.measure(
                    View.MeasureSpec.makeMeasureSpec(screen.widthPixels, View.MeasureSpec.EXACTLY),
                    View.MeasureSpec.makeMeasureSpec(screen.heightPixels, View.MeasureSpec.EXACTLY),
                )
                page.view.layout(0, 0, screen.widthPixels, screen.heightPixels)
                read.attach(page)
                try {
                    over(read.run(source, away = true))
                    read.rest()
                } finally {
                    read.detach(page)
                    page.tearDown()
                }
            }
        }
    }

    /**
     * Adds what the reads of [account]'s sites found and couldn't add with the app away ([ShopImports.waitsForFront]), from
     * what they kept on this device, once the app is in front: no page is read. What it adds shows in the list's line, with
     * what the read that found it had added. A site whose list the reader looks at is left to them. Answers the reads it
     * finished.
     */
    internal suspend fun finish(source: DeliveriesSource, account: UUID): List<ShopRead> {
        fun waiting() = source.shopConnections.connections(account).filter { source.shopImports.waitsForFront(account, it.site) }
        if (waiting().isEmpty()) return emptyList()
        return reading.withLock {
            val finished = mutableListOf<ShopRead>()
            // Parcels not read yet would seem deleted, or new.
            if (!source.listIsWhole) source.reload()
            if (!source.listIsWhole) return finished
            val owner = source.session.value.ordersOwner
            if (owner != null && source.parcelOrders.wholeOrders(owner) == null) {
                source.parcelOrders.show(owner)
                source.parcelOrders.read(owner)
            }
            source.shopImport.read(account)
            val offer = source.shopImport.offer(account) ?: return finished
            for (connection in waiting()) {
                if (!source.isShopOwner(account)) break
                if (reviewing?.site?.site == connection.site) continue
                val read = shopRead(source, account, connection, offer) ?: continue
                val kept = source.shopImports.kept(account, connection.site)
                if (kept == null) {
                    source.shopImports.waitForFront(account, connection.site, false)
                    continue
                }
                if (finished.any { it.declined }) read.decline()
                try {
                    read.finish(kept, source, before = found.firstOrNull { it.read.site.site == connection.site }?.read?.automatic.orEmpty())
                    keep(source, account, read)
                    finished += read
                } catch (error: CancellationException) {
                    // The account it was for signed out: what called for it goes on.
                    if (source.isShopOwner(account)) throw error
                    currentCoroutineContext().ensureActive()
                }
            }
            finished
        }
    }

    /**
     * What [read] added by itself, and what it couldn't add, takes the place of its site's find: not that of the one it
     * follows ([ShopRead.finished]) where it made no list of its own.
     */
    private fun keep(source: DeliveriesSource, account: UUID, read: ShopRead) {
        if (read.pickList == null && found.any { it.read === read.finished }) return
        // What waits for the app to be in front is added then, by itself: nothing to tell the reader of.
        val fresh = if (read.waits) 0 else read.fresh(source.shopImports.seen(account, read.site.site)).size
        val find = ShopFind(read, read.automatic.size, fresh)
        found.removeAll { it.read.site.site == read.site.site }
        if (find.added > 0 || find.fresh > 0) found += find
    }

    /** A read of [connection]'s site by the rules [offer] has for it; null where the server no longer offers it. */
    private fun shopRead(source: DeliveriesSource, account: UUID, connection: ShopConnection, offer: ShopImportResponse): ShopRead? {
        val rules = offer.shops.firstOrNull { it.shop == connection.shop } ?: return null
        val site = rules.openSites.firstOrNull { it.site == connection.site } ?: return null
        val served = source.shopImport.served(account, rules.shop) ?: return null
        return ShopRead(rules, site, source.shopConnections.profile(account, site.site), served, source.shopReader, account, source.shopImports, source.shopAddPace)
    }

    /**
     * Reads, with [run], each of [account]'s sites [due] the server offers now, one after another: none where no site is
     * due, nor where it no longer offers the site. [run] is given what each read's end goes to, as it ends: it is kept and
     * sent ([shopReadEnded]), and what the read added by itself, and what it couldn't add, takes the place of its site's
     * find. Someone else signing in meanwhile, or [account] signing out, stops them. Answers the reads.
     */
    private suspend fun readEach(
        source: DeliveriesSource,
        account: UUID,
        due: (ShopConnection?) -> Boolean,
        run: suspend (ShopRead, ended: (ShopReadResultRequestOutcome) -> Unit) -> Unit,
    ): List<ShopRead> {
        source.shopImport.read(account)
        val offer = source.shopImport.offer(account) ?: return emptyList()
        val reads = mutableListOf<ShopRead>()
        for (connection in source.shopConnections.connections(account)) {
            if (!source.isShopOwner(account)) break
            // Read from Settings meanwhile, or signed out there.
            if (!due(source.shopConnections.connections(account).firstOrNull { it.site == connection.site })) continue
            val read = shopRead(source, account, connection, offer) ?: continue
            reads += read
            try {
                run(read) { outcome ->
                    source.shopReadEnded(account, read, outcome)
                    // Its list and what it added are no one else's to see.
                    if (!source.isShopOwner(account)) throw CancellationException("The account the read is for signed out")
                    keep(source, account, read)
                }
            } catch (error: CancellationException) {
                // The read gave itself up as its account signed out: what called for it goes on.
                if (source.isShopOwner(account)) throw error
                currentCoroutineContext().ensureActive()
            }
        }
        return reads
    }

    /** The reader was shown [read]'s list, here or in Settings: its lines are seen, and its site's find goes. */
    internal fun shown(source: DeliveriesSource, account: UUID, read: ShopRead) {
        val list = read.pickList ?: return
        source.shopImports.saw(account, read.site.site, list.picks.filter { it.pickable }.map { it.key })
        found.removeAll { it.read.site.site == read.site.site }
    }

    /**
     * The parcel list's line put away (its ×): every find's list is seen, as if it had been shown ([shown]), and the line
     * goes.
     */
    internal fun putAway(source: DeliveriesSource) {
        val account = account ?: return
        for (find in found.toList()) shown(source, account, find.read)
        found.clear()
    }

    /** Review, or the list reviewed added: the next find's list, if any; [site]'s first where it has one. */
    internal fun review(site: String? = null) {
        reviewing = (found.firstOrNull { it.read.site.site == site } ?: found.firstOrNull())?.read
    }

    /** [read]'s list, which made no find: a notification's site read again where the app was closed since. */
    internal fun open(read: ShopRead) {
        reviewing = read
    }

    internal fun close() {
        reviewing = null
    }
}

/**
 * The reads on opening of the account signed in, for [source]: each time the app comes to the front, its sites due are
 * read in a page that lies under the list, full size and out of TalkBack's reach; and the list of a find, over the
 * window, once the reader taps Review. The list counts as it shows ("shop-import-pick-shown", by site), and Add as in
 * Settings ("shop-import-add"); the list added goes on to the next find's.
 */
@Composable
internal fun ShopOpeningReads(source: DeliveriesSource, inbox: DeliveriesInbox? = null) {
    val finds = source.shopFinds
    val session by source.session.collectAsState()
    val context = LocalContext.current
    val lifecycle = LocalLifecycleOwner.current.lifecycle
    // The account signed in, or this phone's guest: their sites are read alike.
    val account = remember(session) { session.shopOwner { source.shopGuest } }
    var opened by remember { mutableIntStateOf(0) }
    LifecycleEventEffect(Lifecycle.Event.ON_START) { opened++ }
    // A return to the front while the sites are read lets the reads go on, and looks for sites due once they are over. What
    // was found while the app was away is added first, once it can show a browser check (resumed).
    LaunchedEffect(account) {
        finds.forAccount(account)
        if (account == null || source.storeScreenshots) return@LaunchedEffect
        snapshotFlow { opened }.filter { it > 0 }.collect {
            lifecycle.withResumed {}
            val finished = finds.finish(source, account)
            finds.readDue(source, account, finished = finished)
        }
    }
    // The reads while the app is closed are checked for while one of the sites allows them.
    LaunchedEffect(account) {
        if (account == null || source.storeScreenshots) return@LaunchedEffect
        source.shopConnections.flow(account).map { connections -> connections.any { it.background } }.distinctUntilChanged().collect { on ->
            ShopBackgroundReads.sync(context, on)
        }
    }
    // The notification of what a read added while the app was closed opens that site's list: its find kept since, else
    // the site read again now, its find or its list. Counted as it is opened ("shop-import-bg-added-open", by site).
    LaunchedEffect(account, inbox) {
        if (account == null || inbox == null) return@LaunchedEffect
        inbox.notifiedShopFound.filterNotNull().collect { site ->
            inbox.consumeNotifiedShopFound(site)
            source.action("shop-import-bg-added-open", reason = site)
            val find = finds.found.firstOrNull { it.read.site.site == site }?.read
            if (find != null) finds.open(find) else finds.readDue(source, account, only = site) { read -> if (read.pickList != null) finds.open(read) }
        }
    }
    finds.going?.let { read ->
        key(read) {
            AndroidView(
                factory = { context -> ShopReadHolder(context, read, source.shopPages, hidden = true) },
                modifier = Modifier.fillMaxSize().clearAndSetSemantics {},
                onRelease = { it.release() },
            )
        }
    }
    val haptics = rememberHaptics()
    val reviewing = finds.reviewing
    LaunchedEffect(reviewing) {
        val read = reviewing ?: return@LaunchedEffect
        source.action("shop-import-pick-shown", reason = read.site.site)
        if (account != null) finds.shown(source, account, read)
    }
    ShopReadCover(
        reviewing, source,
        onAdd = { going, list ->
            source.action("shop-import-add", reason = going.site.site)
            source.scope.launch {
                val (_, failure) = going.add(source, list)
                if (failure == null) {
                    haptics.success()
                    finds.review()
                } else {
                    going.failure = source.errorMessage(failure)
                }
            }
        },
        // A find is a pick list: it has nothing to read again.
        onAgain = { finds.close() },
        onClose = finds::close,
    )
}
