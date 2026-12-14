package com.plhery.peekdeliverytracker.ui.settings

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
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.viewinterop.AndroidView
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.compose.LifecycleEventEffect
import com.plhery.peekdeliverytracker.core.AppClock
import com.plhery.peekdeliverytracker.core.ShopConnection
import com.plhery.peekdeliverytracker.core.openSites
import com.plhery.peekdeliverytracker.core.shopOwner
import com.plhery.peekdeliverytracker.ui.deliveries.DeliveriesSource
import com.plhery.peekdeliverytracker.ui.theme.rememberHaptics
import java.util.UUID
import kotlinx.coroutines.flow.filter
import kotlinx.coroutines.launch

// Import from shops reads the sites connected on this device as Peek comes to the front (TECH.md, "Refresh"): out of
// sight, under the parcel list, at most every 30 minutes a site. A read fills in the orders kept without a number and
// moves on the parcels the phone follows; the packages it finds that the reader wasn't shown wait in one line on the
// list, "2 new Amazon packages", whose Review opens their pick list. Nothing opens by itself.

/** A read on opening that found packages the reader wasn't shown, and how many. */
internal data class ShopFind(val read: ShopRead, val fresh: Int)

/**
 * The reads on opening of the account signed in, kept for the process: the one under way ([going]), whose page lies
 * under the list, those that found packages the reader wasn't shown ([found]), each site's latest, and the one whose
 * pick list shows ([reviewing]). Used from the main thread.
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

    /** How many packages [found] holds, across its sites. */
    internal val count: Int get() = found.sumOf { it.fresh }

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
     * offers now: none where no site is due, nor where it no longer offers the site.
     */
    internal suspend fun readDue(source: DeliveriesSource, account: UUID) {
        val now = { AppClock.now().toEpochMilli() }
        fun due(connection: ShopConnection?) = connection != null && connection.dueOnOpening(now()) &&
            tried[connection.site]?.let { now() - it < ShopConnection.OPENING_READ_GAP } != true
        if (source.shopConnections.connections(account).none(::due)) return
        source.shopImport.read(account)
        val offer = source.shopImport.offer(account) ?: return
        for (connection in source.shopConnections.connections(account)) {
            val rules = offer.shops.firstOrNull { it.shop == connection.shop } ?: continue
            val site = rules.openSites.firstOrNull { it.site == connection.site } ?: continue
            // Read from Settings meanwhile, or signed out there.
            if (!due(source.shopConnections.connections(account).firstOrNull { it.site == site.site })) continue
            val served = source.shopImport.served(account, rules.shop) ?: continue
            val read = ShopRead(rules, site, source.shopConnections.profile(account, site.site), served, source.shopReader, account, source.shopImports, source.shopAddPace)
            tried[site.site] = now()
            going = read
            val outcome = try {
                read.run(source)
            } finally {
                going = null
            }
            source.shopReadEnded(account, read, outcome)
            val fresh = read.fresh(source.shopImports.seen(account, site.site)).size
            found.removeAll { it.read.site.site == site.site }
            if (fresh > 0) found += ShopFind(read, fresh)
        }
    }

    /** The reader was shown [read]'s pick list, here or in Settings: its lines are seen, and its site's find goes. */
    internal fun shown(source: DeliveriesSource, account: UUID, read: ShopRead) {
        val list = (read.state as? ShopReadState.Picking)?.list ?: return
        source.shopImports.saw(account, read.site.site, list.picks.filter { it.pickable }.map { it.key })
        found.removeAll { it.read.site.site == read.site.site }
    }

    /** Review, or the list reviewed added: the next find's pick list, if any. */
    internal fun review() {
        reviewing = found.firstOrNull()?.read
    }

    internal fun close() {
        reviewing = null
    }
}

/**
 * The reads on opening of the account signed in, for [source]: each time the app comes to the front, its sites due are
 * read in a page that lies under the list, full size and out of TalkBack's reach; and the pick list of a find, over the
 * window, once the reader taps Review. The pick list counts as it shows ("shop-import-pick-shown", by site), and Add as
 * in Settings ("shop-import-add"); the list added goes on to the next find's.
 */
@Composable
internal fun ShopOpeningReads(source: DeliveriesSource) {
    val finds = source.shopFinds
    val session by source.session.collectAsState()
    // The account signed in, or this phone's guest: their sites are read alike.
    val account = remember(session) { session.shopOwner { source.shopGuest } }
    var opened by remember { mutableIntStateOf(0) }
    LifecycleEventEffect(Lifecycle.Event.ON_START) { opened++ }
    // A return to the front while the sites are read lets the reads go on, and looks for sites due once they are over.
    LaunchedEffect(account) {
        finds.forAccount(account)
        if (account == null || source.storeScreenshots) return@LaunchedEffect
        snapshotFlow { opened }.filter { it > 0 }.collect { finds.readDue(source, account) }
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
