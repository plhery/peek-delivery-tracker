package com.plhery.peekdeliverytracker.ui.settings

import android.graphics.Bitmap
import androidx.compose.runtime.Stable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import com.plhery.peekdeliverytracker.core.AppClock
import com.plhery.peekdeliverytracker.core.CarrierCatalog
import com.plhery.peekdeliverytracker.core.LISTED_SHARE_AGAIN
import com.plhery.peekdeliverytracker.core.LISTED_SHARE_PAUSE
import com.plhery.peekdeliverytracker.core.MOST_ORDERS_PAGES
import com.plhery.peekdeliverytracker.core.MOST_SHARES
import com.plhery.peekdeliverytracker.core.MOST_SHOP_SAMPLE_PICTURE
import com.plhery.peekdeliverytracker.core.NativeVerificationFailed
import com.plhery.peekdeliverytracker.core.SHARE_TIMEOUT
import com.plhery.peekdeliverytracker.core.SHOP_PAGE_MASKED
import com.plhery.peekdeliverytracker.core.SHOP_SHARED
import com.plhery.peekdeliverytracker.core.SHOP_SAMPLE_QUALITY
import com.plhery.peekdeliverytracker.core.SHOP_SAMPLE_WIDTH
import com.plhery.peekdeliverytracker.core.ShopLinesLeft
import com.plhery.peekdeliverytracker.core.ShopListedShare
import com.plhery.peekdeliverytracker.core.ShopPick
import com.plhery.peekdeliverytracker.core.ShopPickList
import com.plhery.peekdeliverytracker.core.ShopPickOrder
import com.plhery.peekdeliverytracker.core.ShopReaderAnswer
import com.plhery.peekdeliverytracker.core.ShopReaderOrder
import com.plhery.peekdeliverytracker.core.ShopReaderPackage
import com.plhery.peekdeliverytracker.core.ShopReaderParcel
import com.plhery.peekdeliverytracker.core.ShopShared
import com.plhery.peekdeliverytracker.core.ShopTrackPlan
import com.plhery.peekdeliverytracker.core.SLOW_PAGE
import com.plhery.peekdeliverytracker.core.TRACK_PAGE_PACE
import com.plhery.peekdeliverytracker.core.TRACK_PAGE_SETTLES
import com.plhery.peekdeliverytracker.core.TrackingInputMatch
import com.plhery.peekdeliverytracker.core.ShopImport
import com.plhery.peekdeliverytracker.core.ShopImportClient
import com.plhery.peekdeliverytracker.core.ShopImports
import com.plhery.peekdeliverytracker.core.ShopReadKept
import com.plhery.peekdeliverytracker.core.ShopOrder
import com.plhery.peekdeliverytracker.core.ShopAddPace
import com.plhery.peekdeliverytracker.core.DeliveryApiError
import com.plhery.peekdeliverytracker.core.DeviceLookupsSpent
import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.OrderStage
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.ParcelOrder
import com.plhery.peekdeliverytracker.core.api.ShopImportRules
import com.plhery.peekdeliverytracker.core.api.ShopImportSite
import com.plhery.peekdeliverytracker.core.api.ShopPageSampleRequest
import com.plhery.peekdeliverytracker.core.api.ShopPageSampleRequestWhy
import com.plhery.peekdeliverytracker.core.api.ShopReadFailure
import com.plhery.peekdeliverytracker.core.api.ShopReadFailureReason
import com.plhery.peekdeliverytracker.core.api.ShopReadResultRequestOutcome
import com.plhery.peekdeliverytracker.core.api.ShopReadingRequest
import com.plhery.peekdeliverytracker.core.api.SyncStatus
import com.plhery.peekdeliverytracker.core.isRefusal
import com.plhery.peekdeliverytracker.core.keeps
import com.plhery.peekdeliverytracker.core.ordersOwner
import com.plhery.peekdeliverytracker.core.ordersUrl
import com.plhery.peekdeliverytracker.core.shopAutomatic
import com.plhery.peekdeliverytracker.core.shopCarrier
import com.plhery.peekdeliverytracker.core.shopDescription
import com.plhery.peekdeliverytracker.core.shopKeptByNumber
import com.plhery.peekdeliverytracker.core.shopLabel
import com.plhery.peekdeliverytracker.core.shopLinesLeft
import com.plhery.peekdeliverytracker.core.shopNumber
import com.plhery.peekdeliverytracker.core.shopNumberRequest
import com.plhery.peekdeliverytracker.core.shopNumberTakes
import com.plhery.peekdeliverytracker.core.shopNumberWaits
import com.plhery.peekdeliverytracker.core.shopNumbering
import com.plhery.peekdeliverytracker.core.shopOlder
import com.plhery.peekdeliverytracker.core.shopOwner
import com.plhery.peekdeliverytracker.core.shopPageReads
import com.plhery.peekdeliverytracker.core.shopListedShareScript
import com.plhery.peekdeliverytracker.core.shopListedShares
import com.plhery.peekdeliverytracker.core.shopPageSample
import com.plhery.peekdeliverytracker.core.shopPagesSeen
import com.plhery.peekdeliverytracker.core.shopParcel
import com.plhery.peekdeliverytracker.core.shopPickList
import com.plhery.peekdeliverytracker.core.shopReadResult
import com.plhery.peekdeliverytracker.core.shopPageStillMasked
import com.plhery.peekdeliverytracker.core.shopReaderScript
import com.plhery.peekdeliverytracker.core.shopReadingRequest
import com.plhery.peekdeliverytracker.core.shopReadyScript
import com.plhery.peekdeliverytracker.core.shopReturns
import com.plhery.peekdeliverytracker.core.shopSettled
import com.plhery.peekdeliverytracker.core.shopShares
import com.plhery.peekdeliverytracker.core.shopSharedParcel
import com.plhery.peekdeliverytracker.core.takesSamples
import com.plhery.peekdeliverytracker.core.trackPages
import com.plhery.peekdeliverytracker.core.trackPlan
import com.plhery.peekdeliverytracker.ui.deliveries.DeliveriesSource
import com.plhery.peekdeliverytracker.ui.deliveries.keepOrder
import java.io.ByteArrayOutputStream
import java.net.URI
import java.time.Duration
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId
import java.util.UUID
import kotlin.coroutines.cancellation.CancellationException
import kotlin.coroutines.resume
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.Job
import kotlinx.coroutines.cancelAndJoin
import kotlinx.coroutines.channels.Channel
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.currentCoroutineContext
import kotlinx.coroutines.delay
import kotlinx.coroutines.ensureActive
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.filterNotNull
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.launch
import kotlinx.coroutines.selects.onTimeout
import kotlinx.coroutines.selects.select
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlinx.coroutines.withContext
import kotlinx.coroutines.withTimeoutOrNull

/** Whether Import from shops is [account]'s now: the account signed in, or this phone's guest ([shopOwner]). */
internal fun DeliveriesSource.isShopOwner(account: UUID): Boolean = session.value.shopOwner { shopGuest } == account

/**
 * How [read] ended for [account] ([outcome]): kept for its site on this device, and sent to the server while [account] is
 * still signed in, which counts the reads by outcome; one that failed or didn't understand its page brings the census of
 * the last page the reader read, and why no page came.
 */
internal fun DeliveriesSource.shopReadEnded(account: UUID, read: ShopRead, outcome: ShopReadResultRequestOutcome) {
    shopConnections.ended(account, read.site.site, outcome)
    if (!isShopOwner(account)) return
    val report = shopReadResult(read.site.site, outcome, read.last, read.rules.version, read.pageFailure)
    scope.launch {
        try {
            shopImportClient.result(report)
        } catch (error: CancellationException) {
            throw error
        } catch (_: Exception) {
        }
    }
}

/** What [account]'s lines added from [site]'s lists are now, against the parcels and the orders in Peek ([shopLinesLeft]). */
internal fun DeliveriesSource.shopLinesLeft(account: UUID, site: String): ShopLinesLeft =
    shopLinesLeft(shopImports.of(account, site), parcels.value.takeIf { listIsWhole }, parcelOrders.wholeOrders(session.value.ordersOwner))

/** [picture] as the JPEG a page sent carries: at quality 60, lower where that is more than the server takes; else null. */
internal fun shopSampleJpeg(picture: Bitmap): ByteArray? {
    for (quality in listOf(SHOP_SAMPLE_QUALITY, 40, 20)) {
        val bytes = ByteArrayOutputStream().also { picture.compress(Bitmap.CompressFormat.JPEG, quality, it) }.toByteArray()
        if (bytes.size <= MOST_SHOP_SAMPLE_PICTURE) return bytes
    }
    return null
}

/** Where a read of a shop's site stands. */
internal sealed interface ShopReadState {
    /** Reading the orders, then their Track pages: "Reading your {{shop}} orders…". */
    data object Reading : ShopReadState

    /** The packages found, some of them still to add, for the reader to pick from. */
    data class Picking(val list: ShopPickList) : ShopReadState

    /** No package to offer: "No orders on their way". */
    data object Nothing : ShopReadState

    /**
     * The packages found, all in Peek: the list, greyed, under "3 Amazon parcels added" where the read added some by
     * itself, else "All in Peek already".
     */
    data class AllInPeek(val list: ShopPickList) : ShopReadState

    /** The shop asked the reader to sign in again: the sign-in frame takes over. */
    data object SignedOut : ShopReadState

    /** The shop asked for a check that only the reader answers: the sign-in frame opens on it. */
    data object Check : ShopReadState

    /** A page didn't load in time, or the reader didn't recognise it. */
    data object Failed : ShopReadState
}

/** Sending Peek the read's page, masked, from the reader's tap on the offer to the server's answer. */
internal sealed interface ShopSendState {
    /** The page is being masked and pictured: "Preparing the page…". */
    data object Preparing : ShopSendState

    /** The masked page's [picture], and what Send sends ([request]); [sending] once Send is tapped. */
    data class Preview(val picture: Bitmap, val request: ShopPageSampleRequest, val sending: Boolean = false) : ShopSendState

    /** "Sent. Thanks!" */
    data object Sent : ShopSendState

    /** "Couldn't send it": the reader refused the page, its picture didn't come, or the server didn't keep it. */
    data object Failed : ShopSendState
}

/**
 * One read of [site], in a page of the reader's web data for it ([profile]) that the read's screen holds out of sight
 * ([attach]): the orders page the rules name and the next ones (at most three), then the Track pages of the newest
 * packages (at most ten) but those added as parcels Peek follows without the phone, each read by the shop reader
 * ([reader], with the shop's rules as served, [served]) once it has loaded, or as it stands where it is still loading
 * after [SLOW_PAGE], and given up after [PAGE_TIMEOUT]. A read of
 * Amazon goes by the site's last read on this device: it doesn't open again what that one settled ([trackPlan],
 * [shopOlder]). Where the
 * rules say how, the shop is asked for the share link of a package still to come, shipped or not, that only the phone
 * could follow (at most five), which Peek's server follows once it is added; or, on the orders page, for those of the
 * packages it lists with their numbers (at most ten, [shopListedShares]), which tell the shop's own steps before the
 * carrier's first scan, for a package to add and for a parcel already in Peek. A parcel added by its share link that an
 * outside carrier has now has its Track page read again, and the server is given the carrier's number it shows. A
 * sign-in or check page stops it, and so does the shop's refusal of the orders (403), its check, which only the reader can
 * pass, on the shop's own page. One refused again right after the reader did ([checked]), or with the app closed, where
 * no page can show, failed. The Track pages of packages delivered already, which are only listed for the reader to add,
 * come once the list shows ([rest]). A read adds by itself the packages on their way and the orders not shipped yet that
 * this device never showed the reader ([automatic]), but none the reader deleted from Peek since it was added, which the
 * list offers again ([ShopPick.deleted]). It ends with the list of what it found, or why there is none
 * ([state]), and what the server is told ([outcome]). The page stays on the shop's site, and nothing leaves the phone
 * during a read but what it moves on in Peek: what it adds, an order kept without a number takes the first one its
 * packages show, the parcels it finds in Peek are given their shop and items ([describe]), and the server hears what the
 * orders page says of those going back to the shop ([sendReturns]). What each line added
 * became is kept on this device ([imports], for [account]), and so is what the read found, which shows the list again
 * without reading ([show]).
 *
 * Where the shop's signed rules take pages ([takesSamples]), the reader may send Peek the page a read couldn't make
 * sense of, or the orders page loaded again when the list misses something ([sendWhy]): the reader masks it in place,
 * the page is pictured once it has drawn the mask, and the reader sees the picture before it goes ([send]). Used from
 * the main thread.
 *
 * [account] is whom the read is for: the account signed in, or this phone's guest ([com.plhery.peekdeliverytracker.core.ShopGuest]),
 * whose parcels are lookups the server takes six a minute of: a guest's lines with a number are added at that pace
 * ([pace]), and one the server turns away for it waits and is tried once more.
 */
@Stable
internal class ShopRead(
    val rules: ShopImportRules,
    val site: ShopImportSite,
    val profile: String,
    private val served: String,
    private val reader: String,
    val account: UUID,
    private val imports: ShopImports,
    private val pace: ShopAddPace,
    private val now: () -> Instant = AppClock::now,
    private val checked: Boolean = false,
) : ShopWebEvents {
    var state by mutableStateOf<ShopReadState>(ShopReadState.Reading)
        private set

    /** How far the read is, 0 to 1: the orders page, then each Track page. */
    var progress by mutableFloatStateOf(0f)
        private set

    /**
     * The list as far as the read has come: the lines its orders pages give, each updated as its Track page is read;
     * null before the orders pages are read, and once the read ends, when the list it ends with takes its place.
     */
    var partial by mutableStateOf<ShopPickList?>(null)
        private set

    /** What the server is told of the read, once it has ended. */
    var outcome: ShopReadResultRequestOutcome? = null
        private set

    /** When the Track pages were read, which the readings sent say, and a list shown again says ("Read 2 hours ago"). */
    var readAt: Instant = now()
        private set

    /** The day of the read on this device, which an order's age goes by ([ShopPick.old]). */
    private fun readDay(): LocalDate = readAt.atZone(ZoneId.systemDefault()).toLocalDate()

    /** What the site's lines became in Peek, by key: those added from earlier lists and still there, then from this one. */
    val became = mutableStateMapOf<String, ShopImport>()

    /** The site's lines deleted from Peek before this read, by key ([DeliveriesSource.shopLinesLeft]). */
    private var gone: Set<String> = emptySet()

    /** The list shows what the site's last read found, kept on this device, without a page ([show]). */
    var fromKept = false
        private set

    /** The ticks of the pick list, by line: what the reader changed, over what the list opens with. */
    private val ticks = mutableStateMapOf<String, Boolean>()

    /** The ticked lines are being added. */
    var adding by mutableStateOf(false)
        private set

    /** The lines added from this read, or found in Peek as it added them ([addOne]), which show as Already in Peek. */
    val done = mutableStateListOf<String>()

    /** The lines this read added by itself ([shopAutomatic]), in the order it added them: the list's title counts them. */
    val automatic = mutableStateListOf<String>()

    /**
     * The lines that give an order kept without a number its number ([shopNumbering]): one that couldn't waits for the
     * next read, and isn't added by itself in the order's place.
     */
    private val numbering = mutableSetOf<String>()

    /** The parcels this read's lines became, by number: a shop that puts several orders in one box shows its number on each. */
    private val boxes = mutableMapOf<String, UUID>()

    /**
     * What the read found waits for the app to be in front, for a guest's lookups: the first one asked with the app away
     * took the browser check, which shows nowhere else. The next ones aren't asked ([finish] does, in front); this device
     * keeps that they wait ([ShopImports.waitsForFront]).
     */
    var waits = false
        private set

    /** The reader sent the browser check away, or it failed in front, as it would again: the read opens no other. */
    var declined = false
        private set

    /** The read that added what the site's last one had found, right before this one ([finish]). */
    var finished: ShopRead? = null
        private set

    /** Why a line couldn't be added, by the read or from the reader's ticks, under the list, until the next Add. */
    var failure by mutableStateOf<String?>(null)

    /** The last answer the reader gave in this read, on any page: its census goes with a read that failed. */
    var last: ShopReaderAnswer? = null
        private set

    /** Why the page opened last didn't come, or off the site to where it was sent: null where nothing went wrong. */
    var pageFailure: ShopReadFailure? = null
        private set

    /** Sending Peek the page: null until the reader taps the offer, and again once they close the preview. */
    var send by mutableStateOf<ShopSendState?>(null)
        private set

    private val page = CompletableDeferred<ShopWebPage?>()

    /** The page the read's screen holds now, which a page sent is masked and pictured in. */
    private val held = MutableStateFlow<ShopWebPage?>(null)

    /** The page held has loaded a page of its own since its screen made it. */
    private var loaded = false

    /** Bumped as the page goes to another address or fails: a picture is of the page masked in that same load alone. */
    private var visits = 0

    /** Each load of the page's main frame as it ends: true where it loaded, false where it failed. */
    private val loads = Channel<Boolean>(Channel.UNLIMITED)
    private var errorPage = false

    /** The page asked for last has come, whether it has loaded to its end or not. */
    private var came = false

    /** The host the main frame is at. */
    private var host: String? = null
    private val script by lazy { shopReaderScript(reader, served, site.site) }
    private val readyScript by lazy { shopReadyScript(reader, served, site.site) }
    private val sampleScript by lazy { shopReaderScript(reader, served, site.site, sample = true) }
    private val shareScript by lazy { shopReaderScript(reader, served, site.site, share = true) }
    private var preparing: Job? = null

    /** What the read has found, while Track pages of delivered packages are left to open ([rest]). */
    private var left by mutableStateOf<Told?>(null)

    /** Whether [run] left some for after its list, which isn't all the site has before [rest] has read them. */
    var hasRest = false
        private set

    /** They are being opened. */
    private var resting: Job? = null

    fun keeps(url: String): Boolean = rules.keeps(site, url)

    /** The page the read runs in, once its screen has made it; null where none could be made. A page sent is masked in the one held last. */
    fun attach(page: ShopWebPage?) {
        this.page.complete(page)
        loaded = false
        held.value = page
    }

    /** [page] has left the read's screen, and is torn down. */
    fun detach(page: ShopWebPage?) {
        if (held.value === page) held.value = null
    }

    override fun at(url: String, error: Boolean) {
        errorPage = error
        host = runCatching { URI(url).host }.getOrNull()?.lowercase()
        visits++
    }

    override fun waiting(on: Boolean) {
        if (!on) came = true
    }

    // One that came before stays.
    override fun refused() {
        if (!came) loads.trySend(false)
    }

    override fun progress(percent: Int) = Unit

    override fun failed() {
        visits++
        loads.trySend(false)
    }

    // A read follows no link.
    override fun elsewhere(url: String) = Unit

    // The page before, read while it was loading, may finish as the next one is asked for.
    override fun finished(url: String) {
        if (!came) return
        loaded = true
        loads.trySend(true)
    }

    /** What the orders and Track pages of a read told so far. */
    private inner class Told(
        val orders: List<ShopReaderOrder>,
        val plan: ShopTrackPlan,
        /** The site's last read here, for Amazon's, and when the orders pages were last read to their end. */
        val earlier: ShopReadKept?,
        val wholeAt: Instant?,
        val inPeek: Set<String>,
        val parcels: List<Parcel>,
        val added: Map<String, ShopImport>,
        val gone: Map<String, ShopImport>,
    ) {
        /** What the Track pages said, by key: this read's, and the last one's that stand. */
        val readings = plan.known.toMutableMap()

        /** The pages opened, by key, with what they said: null where the reader didn't understand one. */
        val seen = mutableMapOf<String, ShopReaderParcel?>()

        /** The ones that didn't load. */
        val failed = mutableSetOf<String>()

        /** The share links the shop gave, by key. */
        val shares = mutableMapOf<String, String>()

        /** The delivered packages whose page is still to open. */
        val later = plan.later.toMutableList()

        /** The list as far as the read has come. */
        fun list(): ShopPickList = shopPickList(orders, plan.earlier + readings, inPeek, rules.name, added, shares.toMap(), gone, on = readDay())

        /** Keeps the read on this device: Amazon's with what its next one goes by. */
        fun keep() = imports.keep(
            account, site.site,
            if (amazon) {
                val pages = shopPagesSeen(orders, plan, seen, earlier, added, parcels, readAt, failed)
                ShopReadKept(readAt, orders, plan.earlier + readings, shares.toMap(), pages, wholeAt, gone.keys, (later.map { it.key } + plan.over).ifEmpty { null })
            } else {
                ShopReadKept(readAt, orders, plan.earlier + readings, shares.toMap(), gone = gone.keys)
            },
        )
    }

    /** What came of opening a Track page. */
    private sealed interface Loaded {
        /** The shop reader read it. */
        data class Read(val parcel: ShopReaderParcel) : Loaded

        /** It didn't load, or the reader didn't understand it. */
        data object Nothing : Loaded

        /** The shop asks the reader to sign in, or for a check. */
        data class Stopped(val answer: ShopReaderAnswer) : Loaded
    }

    /** Opens the Track page of [box], the package [next] coming after it, and puts what it says in [told]. */
    private suspend fun load(page: ShopWebPage, box: ShopReaderPackage, next: ShopReaderPackage?, told: Told): Loaded {
        val track = box.track ?: return Loaded.Nothing
        // The next page is told from this one, still loading, by its shipment: without one, this one loads to its end.
        val early = next == null || next.shipment != null
        val answer = if (amazon) openTrack(page, track, box, early) else open(page, track)
        // The link kept of a package the orders pages no longer list may ask to sign in where they don't.
        if (answer == null || answer.page == SIGN_IN && told.plan.unlisted.any { it.key == box.key }) {
            told.failed += box.key
            return Loaded.Nothing
        }
        if (answer.page == SIGN_IN || answer.page == CHECK) return Loaded.Stopped(answer)
        val parcel = answer.parcel
        if (answer.page != TRACK || answer.understood != true || parcel == null) {
            told.seen[box.key] = null
            return Loaded.Nothing
        }
        told.seen[box.key] = parcel
        told.readings[box.key] = parcel
        return Loaded.Read(parcel)
    }

    /**
     * Opens the Track pages of the delivered packages that [run] left for after its list, one at a time: each adds its
     * line as it is read. Those left where the reader closes the list, sends its page or is asked to sign in there are the
     * next read's. Answers whether it came to its end: not where there were none, nor where the page was wanted to send it.
     */
    suspend fun rest(): Boolean {
        val told = left ?: return false
        val page = held.value
        return try {
            if (page == null) return false
            coroutineScope {
                val opening = launch {
                    while (told.later.isNotEmpty()) {
                        val box = told.later.first()
                        if (load(page, box, told.later.getOrNull(1), told) is Loaded.Stopped) break
                        told.later.removeAt(0)
                        // Disconnected meanwhile, or read again elsewhere: what is kept of the site is no longer this read's.
                        if (imports.kept(account, site.site)?.readAt != readAt) break
                        told.keep()
                        state = listed(told.list())
                    }
                }
                resting = opening
                opening.join()
                !opening.isCancelled
            }
        } finally {
            resting = null
            left = null
        }
    }

    /**
     * Reads the site against what [source] holds: the numbers in Peek, the lines added from earlier lists and the
     * orders still waiting for a number, which take theirs from the packages found; then adds the lines new to the
     * reader on their way ([addAutomatic]). With the app closed ([away]), it asks for no guest's lookup while those of the
     * site's last read still wait for the app in front ([waits]). Answers the outcome.
     */
    suspend fun run(source: DeliveriesSource, away: Boolean = false): ShopReadResultRequestOutcome {
        val began = now()
        waits = away && source.isGuest && imports.waitsForFront(account, site.site)
        // What the site's last read found here: Amazon's reads don't do again what it settles.
        val before = imports.kept(account, site.site)
        val earlier = before?.takeIf { amazon }
        val page = withTimeoutOrNull(PAGE_TIMEOUT) { page.await() } ?: run {
            pageFailure = ShopReadFailure(ShopReadFailureReason.NoPage)
            return end(ShopReadState.Failed, ShopReadResultRequestOutcome.Failed)
        }
        val start = rules.ordersUrl(site) ?: return end(ShopReadState.Failed, ShopReadResultRequestOutcome.Failed)
        val first = open(page, start) ?: run {
            // The shop's error may be its sign-in or its check.
            if (errorPage) last?.let(::stopped)?.let { return it }
            if (pageFailure?.isRefusal == true && !checked && !away) return end(ShopReadState.Check, ShopReadResultRequestOutcome.Check)
            return end(ShopReadState.Failed, ShopReadResultRequestOutcome.Failed)
        }
        stopped(first)?.let { return it }
        if (first.page != ORDERS || first.understood != true) return end(ShopReadState.Failed, ShopReadResultRequestOutcome.NotUnderstood)
        val orders = first.orders.orEmpty().toMutableList()
        val (added, gone) = source.shopLinesLeft(account, site.site)
        // The next orders pages, while the shop has more: one that fails or isn't understood ends them, and so does one
        // that joins the last read's list, whose older orders then stand ([shopOlder]).
        val opened = mutableSetOf(start)
        var more = first.next
        var wholeAt: Instant? = began
        var older = emptyList<ShopReaderOrder>()
        while (opened.size < MOST_ORDERS_PAGES) {
            val next = more ?: break
            val past = shopOlder(orders, earlier, added, began)
            if (past != null) {
                older = past
                wholeAt = earlier?.wholeAt
                break
            }
            if (!opened.add(next)) break
            val answer = open(page, next)
            answer?.let(::stopped)?.let { return it }
            if (answer == null || answer.page != ORDERS || answer.understood != true) {
                wholeAt = null
                break
            }
            val known = orders.mapNotNull { it.order }.toSet()
            orders += answer.orders.orEmpty().filter { it.order == null || it.order !in known }
            more = answer.next
        }
        val pages = opened.size
        // What the pages say now, which the last read's older orders may not.
        val current = orders.toList()
        orders += older
        checkOwner(source)
        val inPeek = source.parcels.value.map { shopNumber(it.trackingNumber) }.toSet()
        became.putAll(added)
        this.gone = gone.keys
        val followed = source.parcels.value.filter { it.syncStatus == SyncStatus.Unsupported && it.shop?.site == site.site }.map { it.id }.toSet()
        // A parcel added by its share link and still to come has its Track page read again: the server shows what it
        // says, and takes the number it shows while it holds none, an outside carrier's or the shop's own.
        val numberWaits = shopNumberWaits(added, source.parcels.value)
        val numberTakes = shopNumberTakes(added, source.parcels.value)
        val pageReads = shopPageReads(added, source.parcels.value) + numberWaits
        val plan = if (amazon) {
            trackPlan(orders, earlier, added, pageReads.keys, followed, source.parcels.value, waiting(source), gone.keys, began)
        } else {
            ShopTrackPlan(trackPages(orders, shopSettled(added, followed) - pageReads.keys))
        }
        val tracks = plan.open
        val told = Told(orders, plan, earlier, wholeAt, inPeek, source.parcels.value, added, gone)
        val shares = told.shares
        var asks = 0
        var asked = 0
        var sharing = true
        readAt = now()
        // The shop is asked for the links its orders page gives, from the page the read is on.
        val carrier = rules.shareCarrier?.let(::CarrierId)
        val asking = carrier?.let {
            shopListedShares(orders, it, added, source.parcels.value, readAt, imports.seen(account, site.site) + gone.keys, source.isGuest)
        }.orEmpty()
        val steps = pages + asking.size + tracks.size + minOf(told.later.size, 1)
        // The list as far as the read has come, once the orders pages are read, then as each Track page is.
        partial = told.list()
        for ((index, wanted) in asking.withIndex()) {
            progress = (pages + index).toFloat() / steps
            if (index > 0) delay(LISTED_SHARE_PAUSE)
            val key = wanted.listed.key
            val script = shopListedShareScript(reader, served, site.site, wanted.listed)
            when (val shared = share(page, key, script, since = readAt - LISTED_SHARE_AGAIN)) {
                is Shared.Link -> shares[key] = shared.link
                Shared.None -> break
                is Shared.Failed -> source.action("shop-import-share-failed", reason = shared.why)
            }
        }
        tracks.forEachIndexed { index, box ->
            progress = (pages + asking.size + index).toFloat() / steps
            if (box.track != null) asks++
            val loaded = load(page, box, tracks.getOrNull(index + 1) ?: told.later.firstOrNull(), told)
            if (loaded is Loaded.Stopped) stopped(loaded.answer)?.let { return it }
            val parcel = (loaded as? Loaded.Read)?.parcel ?: return@forEachIndexed
            if (sharing && asked < MOST_SHARES && !box.goesBack && shopShares(parcel, box.key, rules.name, inPeek, added)) {
                asked++
                when (val shared = share(page, box.key, shareScript)) {
                    is Shared.Link -> shares[box.key] = shared.link
                    Shared.None -> sharing = false
                    is Shared.Failed -> source.action("shop-import-share-failed", reason = shared.why)
                }
            }
            partial = told.list()
        }
        // The delivered packages come after the list, unless it has nothing without them.
        while (told.later.isNotEmpty() && listed(told.list()) == ShopReadState.Nothing) {
            progress = (steps - 1).toFloat() / steps
            val box = told.later.removeAt(0)
            if (box.track != null) asks++
            val loaded = load(page, box, told.later.firstOrNull(), told)
            if (loaded is Loaded.Stopped) stopped(loaded.answer)?.let { return it }
        }
        progress = 1f
        source.action(
            "shop-import-read-time", spot = site.site,
            reason = readTime(later = before != null, Duration.between(began, now()), pages, asks, plan.skipped),
        )
        told.keep()
        val list = told.list()
        numberOrders(source, list, added)
        // What the parcels in Peek hear is what this read's pages said, those off the orders pages too.
        val unlisted = plan.unlisted.map { ShopReaderOrder(order = it.order, packages = listOf(it)) }
        val said = shopPickList(orders + unlisted, told.readings, inPeek, rules.name, added, shares)
        refresh(source, said)
        sendShared(source, said, orders, pageReads, numberTakes.keys)
        describe(source, list, added)
        adopt(source, list)
        sendReturns(source, current)
        // The server hears what the list was before the read added to it: a read that found lines to add has read.
        val found = listed(list) is ShopReadState.Picking
        addAutomatic(source, list)
        if (carrier != null) link(source, asking, shares, carrier)
        if (!waits) imports.waitForFront(account, site.site, false)
        if (told.later.isNotEmpty()) left = told
        hasRest = left != null
        return end(listed(list), if (found) ShopReadResultRequestOutcome.Read else ShopReadResultRequestOutcome.Nothing)
    }

    /**
     * Gives the orders kept without a number theirs, from the packages of [list] that shipped: those this device kept from
     * a list ([added]), then those kept elsewhere (the assistant, another device) under the shop's order number of one of
     * the list's. The package gives each its number, not a parcel beside it. Where it is a parcel in Peek already, that one
     * takes the order's place, if it can ([DeliveriesSource.joins]). An order that can't be numbered waits for the next read.
     */
    private suspend fun numberOrders(source: DeliveriesSource, list: ShopPickList, added: Map<String, ShopImport>) {
        val waiting = waiting(source)
        val kept = shopKeptByNumber(
            list, waiting, rules.name,
            added.mapNotNull { (key, line) -> line.orderId?.let { id -> waiting.firstOrNull { it.id == id } }?.let { key to it.id } }.toMap(),
        )
        fun inPeek(pick: ShopPick): Parcel? = shopParcel(pick, added, source.parcels.value)
        val numbered = shopNumbering(list, kept) { pick, id ->
            inPeek(pick)?.let { parcel -> waiting.firstOrNull { it.id == id }?.let { source.joins(parcel, it) } == true }
        }
        for ((pick, order, id) in numbered) {
            numbering += pick.key
            if (heldBack) continue
            try {
                val waits = waiting.firstOrNull { it.id == id }
                if (pick.kind == ShopPick.Kind.InPeek) {
                    val parcel = inPeek(pick)
                    if (parcel == null || waits == null || !source.joins(parcel, waits)) continue
                    checkOwner(source)
                    val joined = source.join(parcel, waits, site.site)
                    if (became[pick.key]?.parcel == null) keep(pick.key, joined.id)
                    source.scope.launch { source.parcelOrders.numbered(source.session.value.ordersOwner, id) }
                } else {
                    addOne(source, pick, order, waits?.label, id)
                    done += pick.key
                }
                source.action("shop-import-numbered", reason = site.site)
            } catch (error: Exception) {
                holds(source, error)
            }
        }
    }

    /** Whether the read asks for no other lookup: those left would meet the same browser check ([waits], [declined]). */
    private val heldBack: Boolean get() = waits || declined

    /**
     * Whether [error], a lookup's, only holds back the read's next ones, with no failure to show: the browser check it takes
     * had no window in front to show in, or the reader sent it away, which is a no to the check alone. One that failed in
     * front holds them back too, and is a failure to show. What ends the read itself is thrown on.
     */
    private suspend fun holds(source: DeliveriesSource, error: Exception): Boolean {
        when {
            error is CancellationException -> {
                currentCoroutineContext().ensureActive()
                if (!source.isShopOwner(account)) throw error
                declined = true
            }
            error is NativeVerificationFailed && error.notInFront -> {
                waits = true
                imports.waitForFront(account, site.site, true)
            }
            else -> {
                // One that failed in front shows why, as any other failure.
                if (error is NativeVerificationFailed) declined = true
                return false
            }
        }
        return true
    }

    /** Whether the read is Amazon's, which the rules of [trackPlan] and [shopOlder] were made for. */
    private val amazon: Boolean get() = rules.shop == "amazon"

    /** The orders [source] keeps without a number. */
    private fun waiting(source: DeliveriesSource): List<ParcelOrder> =
        source.session.value.ordersOwner?.let { owner -> source.parcelOrders.orders(owner) }.orEmpty()

    /** The list the read shows: to pick from, or all in Peek; null while it reads, or where it found none or stopped. */
    val pickList: ShopPickList?
        get() = when (val shown = state) {
            is ShopReadState.Picking -> shown.list
            is ShopReadState.AllInPeek -> shown.list
            else -> null
        }

    /**
     * The lines of [list] this read adds by itself ([shopAutomatic], against the lines this device showed the reader,
     * [seen]) that aren't in Peek yet: none added from this read or an earlier one, nor one that numbers an order kept
     * without a number, which waits for the next read where it couldn't. A line added already, deleted since or not,
     * wasn't left out: the packages of an order kept before it shipped are added as they ship, though the reader was shown
     * its line.
     */
    private fun pending(list: ShopPickList, seen: Set<String>): List<Pair<ShopPick, ShopPickOrder>> =
        shopAutomatic(list, seen - became.keys - gone).filter { (pick) -> pick.key !in done && pick.key !in became && pick.key !in numbering }

    /**
     * Adds by itself the lines of [list] the reader was never shown that are on their way or not shipped yet ([pending]),
     * each as Add adds it ([addOne]), kept as added by itself ([automatic]) and counted ("shop-import-auto-add", by site),
     * but one that was a parcel in Peek already. One that can't be added stays in the list, ticked, and the first failure
     * shows under it ([failure]); the day's lookups spent stop the rest, which would fail alike, and so does a browser
     * check that can't show or that the reader sent away ([heldBack]), for the lines that take a lookup, without a failure
     * to show.
     */
    private suspend fun addAutomatic(source: DeliveriesSource, list: ShopPickList) {
        var failed: Exception? = null
        for ((pick, order) in pending(list, imports.seen(account, site.site))) {
            // An order kept without a number takes no lookup.
            if (heldBack && (pick.number != null || pick.share != null)) continue
            try {
                val added = addOne(source, pick, order)
                done += pick.key
                if (!added) continue
                automatic += pick.key
                source.action("shop-import-auto-add", reason = site.site)
            } catch (error: Exception) {
                if (holds(source, error)) continue
                if (failed == null) failed = error
                if (error is DeviceLookupsSpent) break
            }
        }
        failed?.let { failure = source.errorMessage(it) }
    }

    /**
     * Gives the read up once someone else than [account] is signed in, or no one: nothing of it reaches Peek. Asked again
     * after each wait, right before Peek is told anything.
     */
    private fun checkOwner(source: DeliveriesSource) {
        if (!source.isShopOwner(account)) throw CancellationException("The account the read is for signed out")
    }

    /** Where a read whose list is [list] stands: to pick from, else all in Peek already, else nothing to add. */
    private fun listed(list: ShopPickList): ShopReadState {
        if (list.picks.any { it.pickable && it.key !in done }) return ShopReadState.Picking(list)
        val inPeek = done.isNotEmpty() || list.picks.any { it.kind == ShopPick.Kind.InPeek }
        return if (inPeek) ShopReadState.AllInPeek(list) else ShopReadState.Nothing
    }

    /**
     * Shows what the site's last read found ([kept]) against what [source] holds now, without a page or a read: its list,
     * all in Peek already, or nothing to add. It adds nothing by itself; what the reader's ticks add is as a read's. It
     * is never [run].
     */
    fun show(kept: ShopReadKept, source: DeliveriesSource) {
        fromKept = true
        readAt = kept.readAt
        val (added, gone) = source.shopLinesLeft(account, site.site)
        became.putAll(added)
        this.gone = gone.keys
        progress = 1f
        val inPeek = source.parcels.value.map { shopNumber(it.trackingNumber) }.toSet()
        state = listed(shopPickList(kept.orders, kept.readings, inPeek, rules.name, added, kept.shares, gone, on = readDay()))
    }

    /**
     * Adds, now that the app is in front, what the site's last read found ([kept]) and couldn't add while it was away
     * ([waits]): the numbers of the orders kept without one, the lines it adds by itself ([addAutomatic]), then the share
     * links of parcels in Peek. No page is read. The lines that read added by itself ([before]) count with these.
     */
    suspend fun finish(kept: ShopReadKept, source: DeliveriesSource, before: List<String> = emptyList()) {
        show(kept, source)
        val list = pickList ?: return imports.waitForFront(account, site.site, false)
        automatic += before
        numberOrders(source, list, became.toMap())
        addAutomatic(source, list)
        val carrier = rules.shareCarrier?.let(::CarrierId)
        if (carrier != null) {
            val asking = shopListedShares(
                kept.orders, carrier, became.toMap(), source.parcels.value, readAt, imports.seen(account, site.site) + gone, source.isGuest,
            )
            // Those the shop gave no link for are asked for with the next read.
            link(source, asking.filter { it.listed.key in kept.shares }, kept.shares, carrier)
        }
        if (!waits) imports.waitForFront(account, site.site, false)
        state = listed(list)
    }

    /**
     * This read comes right after [finished]: what that one added counts with this one's where the list still tells of it
     * ([told]), and why its browser check failed shows here too, where none opens again ([decline]).
     */
    fun follow(finished: ShopRead, told: Boolean) {
        this.finished = finished
        if (finished.declined) failure = finished.failure
        if (told) automatic += finished.automatic
    }

    /** The browser check was sent away, or failed, on this opening of the app: the read opens none. */
    fun decline() {
        declined = true
    }

    /**
     * Keeps, as if added from the list, each line of [list] found in Peek by its number alone, the parcel having come by
     * hand or from an email: once the reader deletes it, no read adds it by itself.
     */
    private fun adopt(source: DeliveriesSource, list: ShopPickList) {
        for (pick in list.picks) {
            if (pick.kind != ShopPick.Kind.InPeek || pick.key in became) continue
            shopParcel(pick, became, source.parcels.value)?.let { keep(pick.key, it.id) }
        }
    }

    /**
     * Writes on the parcels in Peek of [list] the shop's name where one names none ([shopDescription]). Each line once on
     * this device; one that doesn't reach the server is tried with the next read.
     */
    private suspend fun describe(source: DeliveriesSource, list: ShopPickList, added: Map<String, ShopImport>) {
        val described = imports.described(account, site.site)
        for (pick in list.picks) {
            if (pick.kind != ShopPick.Kind.InPeek || pick.key in described) continue
            val parcel = shopParcel(pick, added, source.parcels.value) ?: continue
            describe(source, parcel, pick)
        }
    }

    /** Writes on [parcel], [pick]'s, the shop's name, counted ("shop-import-described", by site) where it changed it. */
    private suspend fun describe(source: DeliveriesSource, parcel: Parcel, pick: ShopPick) {
        val change = shopDescription(parcel, rules.name)
        if (change == null) {
            imports.describe(account, site.site, pick.key)
            return
        }
        try {
            checkOwner(source)
            source.describe(parcel, change.shop, null)
            imports.describe(account, site.site, pick.key)
            source.action("shop-import-described", reason = site.site)
        } catch (error: CancellationException) {
            throw error
        } catch (_: Exception) {
            // Tried again with the next read.
        }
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
                checkOwner(source)
                source.shopImportClient.reading(parcel.id, reading)
            } catch (error: CancellationException) {
                throw error
            } catch (_: Exception) {
            }
        }
    }

    /**
     * Sends each parcel of [reads] (by line), added by its share link and still to come, what its Track page said: Peek's
     * server shows its updates among the parcel's. One that takes a number ([waiting],
     * [com.plhery.peekdeliverytracker.core.takesShopNumber]) is given the one its Track page shows, else its line of the
     * orders page ([orders]): an outside carrier's, which the server asks that carrier with at once and follows the parcel
     * there once it has scanned it, or the shop's own, which it lists as the parcel's delivery number. Counted as the
     * server takes it ("shop-import-share-numbered" with a number, else "shop-import-share-read", by site); one that
     * doesn't reach the server waits for the next read.
     */
    private suspend fun sendShared(
        source: DeliveriesSource,
        list: ShopPickList,
        orders: List<ShopReaderOrder>,
        reads: Map<String, UUID>,
        waiting: Set<String>,
    ) {
        if (reads.isEmpty()) return
        val said = orders.flatMap { it.packages.orEmpty() }.associateBy { it.key }
        for ((key, id) in reads) {
            val pick = list.picks.firstOrNull { it.key == key }
            val number = pick?.number ?: said[key]?.number
            val request = shopNumberRequest(number, pick, site.site, rules.version, readAt, waits = key in waiting) ?: continue
            try {
                checkOwner(source)
                source.shopImportClient.reading(id, request)
                source.action(if (request.number != null) "shop-import-share-numbered" else "shop-import-share-read", reason = site.site)
            } catch (error: CancellationException) {
                throw error
            } catch (_: Exception) {
            }
        }
    }

    /**
     * Tells the server of the parcels in Peek whose return the orders pages just read ([orders]) say has started, has
     * ended or was called off ([shopReturns]). The server counts them (`shop_import_returns_total`); one that doesn't
     * reach it waits for the next read.
     */
    private suspend fun sendReturns(source: DeliveriesSource, orders: List<ShopReaderOrder>) {
        for ((parcel, reading) in shopReturns(orders, became, source.parcels.value, site.site)) {
            try {
                checkOwner(source)
                source.shopImportClient.reading(
                    parcel, ShopReadingRequest(site = site.site, rulesVersion = rules.version, readAt = readAt.toString(), returned = reading),
                )
            } catch (error: CancellationException) {
                throw error
            } catch (_: Exception) {
            }
        }
    }

    /**
     * Gives each parcel in Peek of [asking] the share link the shop gave for it ([shares], by line), under the [carrier]
     * that follows it: Peek's server then shows the shop's own steps, and asks the parcel's delivery carrier as before.
     * Counted ("shop-import-linked", by site). One the shop gave no link for, or that can't be given it, waits a day
     * ([LISTED_SHARE_AGAIN]).
     */
    private suspend fun link(source: DeliveriesSource, asking: List<ShopListedShare>, shares: Map<String, String>, carrier: CarrierId) {
        for ((wanted, parcel) in asking) {
            if (parcel == null) continue
            val link = shares[wanted.key]
            // Not asked for in vain: the link the shop gave waits with the rest.
            if (heldBack && link != null) continue
            val given = link != null && try {
                paced(source) { source.changeCarrier(parcel, carrier, trackingUrl = link) }
                true
            } catch (_: DeviceLookupsSpent) {
                // The rest would fail alike: the next read gives them theirs.
                return
            } catch (error: Exception) {
                if (holds(source, error)) continue
                source.action("shop-import-share-failed", reason = "unresolved")
                false
            }
            if (given) {
                keep(wanted.key, parcel.id, linkedAt = readAt)
                source.action("shop-import-linked", reason = site.site)
            } else {
                keep(wanted.key, parcel.id, linkedAt = became[wanted.key]?.linkedAt, triedAt = readAt)
            }
        }
    }

    /**
     * The line [key] is the parcel [id] in Peek, followed since [linkedAt] by a share link of the orders page's, if it
     * is, and asked for one in vain at [triedAt], if it was.
     */
    private fun keep(key: String, id: UUID, linkedAt: Instant? = null, triedAt: Instant? = null) {
        imports.parcel(account, site.site, key, id, linkedAt, triedAt)
        became[key] = ShopImport(parcel = id.toString(), linkedAt = linkedAt, triedAt = triedAt)
    }

    /**
     * The lines of this read's list it adds by itself, against the lines the reader was shown ([seen]), that it couldn't
     * add: what a read on opening tells of where it added nothing.
     */
    fun fresh(seen: Set<String>): List<ShopPick> = pickList?.let { list -> pending(list, seen).map { it.first } }.orEmpty()

    /** The lines this read added by itself ([automatic]), with their orders, as its list has them. */
    fun added(): List<Pair<ShopPick, ShopPickOrder>> =
        pickList?.orders.orEmpty().flatMap { order -> order.picks.filter { it.key in automatic }.map { it to order } }

    /** What the shop answered when asked for a package's share link. */
    private sealed interface Shared {
        data class Link(val link: String) : Shared

        /** The shop's rules have no way to ask. */
        data object None : Shared

        /** Why none came: the reader couldn't ask (`unasked`), the shop gave none (`refused`), or nothing came in time (`timeout`). */
        data class Failed(val why: String) : Shared
    }

    /**
     * Asks the shop for the share link of a package ([key]) with the script [asked] on the page that shows it, its Track
     * page or the orders page, as its Share button does, and waits for it, at most [SHARE_TIMEOUT]. A link the shop gave
     * on this device after [since] isn't asked for again.
     */
    private suspend fun share(page: ShopWebPage, key: String, asked: String, since: Instant = Instant.MIN): Shared {
        val saved = "${site.site} $key"
        links[saved]?.let { (link, at) -> if (at > since) return Shared.Link(link) }
        when (read(page, asked)?.share) {
            null -> return Shared.None
            false -> return Shared.Failed("unasked")
            true -> Unit
        }
        val answer = withTimeoutOrNull(minOf(SHARE_TIMEOUT, PAGE_TIMEOUT)) {
            var shared = shared(page)
            while (shared == null) {
                delay(SHARE_AGAIN)
                shared = shared(page)
            }
            shared
        } ?: return Shared.Failed("timeout")
        val link = answer.link ?: return Shared.Failed("refused")
        links[saved] = link to readAt
        return Shared.Link(link)
    }

    private suspend fun shared(page: ShopWebPage): ShopShared? = suspendCancellableCoroutine { going ->
        page.evaluate(SHOP_SHARED) { json -> if (going.isActive) going.resume(ShopShared.of(json)) }
    }

    /**
     * The end of a read that a sign-in or check page stops, else null. A check met again right after the reader answered
     * the shop's ([checked]) failed: the frame, which starts at the orders, may never be shown it, and would open again.
     */
    private fun stopped(answer: ShopReaderAnswer): ShopReadResultRequestOutcome? = when {
        answer.page == SIGN_IN -> end(ShopReadState.SignedOut, ShopReadResultRequestOutcome.SignedOut)
        answer.page == CHECK && checked -> end(ShopReadState.Failed, ShopReadResultRequestOutcome.Failed)
        answer.page == CHECK -> end(ShopReadState.Check, ShopReadResultRequestOutcome.Check)
        else -> null
    }

    private fun end(state: ShopReadState, outcome: ShopReadResultRequestOutcome): ShopReadResultRequestOutcome {
        this.state = state
        this.outcome = outcome
        partial = null
        return outcome
    }

    /**
     * Loads [url] and answers what the shop reader reads there once a page has loaded that it recognises: null where the
     * load failed, the shop answered with an error or sent the page off its site, or nothing came in time ([pageFailure]
     * says which). An orders or Track page it doesn't understand is read again until it does, or its time is up. A page
     * that hasn't loaded to its end after [SLOW_PAGE] is read as it stands, as often, and taken once it is a sign-in, a
     * check or says what it is for ([says]); with its time up, once more, as it is then ([late]).
     */
    @OptIn(ExperimentalCoroutinesApi::class)
    private suspend fun open(page: ShopWebPage, url: String): ShopReaderAnswer? {
        // Some shops build their orders and Track pages once the page has loaded (AliExpress): one the reader doesn't
        // understand yet is read again every [REREAD] until it does, and where it never does in time, the last answer
        // stands, not understood.
        var building: ShopReaderAnswer? = null
        // A page has loaded to its end; and the load is over, with none to read.
        var whole = false
        var over = false
        pageFailure = null
        val found = withTimeoutOrNull(PAGE_TIMEOUT) {
            while (loads.tryReceive().isSuccess) Unit
            errorPage = false
            came = false
            page.load(url)
            var wait = SLOW_PAGE
            while (true) {
                val ended = select<Boolean?> {
                    loads.onReceive { it }
                    onTimeout(wait) { null }
                }
                if (ended == null) wait = REREAD
                if (ended == true) whole = true
                if (ended == false) break
                if (ended == null && !came) continue
                val answer = read(page, if (ended == true) script else readyScript)
                if (answer != null) last = answer
                // An error page says how it is built too: the census reported is its own.
                if (errorPage && (ended == true || answer != null)) break
                when {
                    answer == null || answer.page == OTHER -> Unit
                    answer.understood != true && (answer.page == ORDERS || answer.page == TRACK) -> {
                        building = answer
                        wait = REREAD
                    }
                    whole || says(answer) -> return@withTimeoutOrNull answer
                }
            }
            over = true
            null
        }
        if (found != null) return found
        val answer = if (over) null else late(page, building)
        pageFailure = page.failure ?: if (answer == null && !over && !whole) ShopReadFailure(ShopReadFailureReason.Slow, host = host.takeIf { came }) else null
        return answer
    }

    /**
     * What the page reads as with its time up: what the reader understands there, a sign-in or a check, else [building], as
     * it last read. One the shop hasn't sent whole says only how it is built, or that it is one of those two.
     */
    private suspend fun late(page: ShopWebPage, building: ShopReaderAnswer?): ShopReaderAnswer? {
        if (!came) return building
        withTimeoutOrNull(LAST_LOOK) { read(page, readyScript) }?.let { answer ->
            last = answer
            return if (errorPage) null else answer.takeIf { it.page != OTHER } ?: building
        }
        if (building != null) return building
        val answer = withTimeoutOrNull(LAST_LOOK) { read(page) } ?: return null
        last = answer
        return answer.takeIf { !errorPage && stops(it) }
    }

    /** Whether [answer] is of a page that ends a read: the shop's sign-in or its check. */
    private fun stops(answer: ShopReaderAnswer): Boolean = answer.page == SIGN_IN || answer.page == CHECK

    /**
     * Whether a page still loading says what it is for already: it ends the read, or shows orders, or a package's number and
     * updates. An orders page with none yet may be about to show them.
     */
    private fun says(answer: ShopReaderAnswer): Boolean = stops(answer) || answer.understood == true &&
        (answer.orders.orEmpty().isNotEmpty() || answer.parcel?.let { !it.number.isNullOrBlank() && it.updates.orEmpty().isNotEmpty() } == true)

    /**
     * [open], for the Track page of [box] at Amazon, which sends it whole: it is read from [TRACK_PAGE_PACE] on while its
     * pictures load, and taken once it says all it can ([whole]), unless [early] is false; one the reader doesn't
     * understand is given up [TRACK_PAGE_SETTLES] after it has loaded, and answered as it last read.
     */
    @OptIn(ExperimentalCoroutinesApi::class)
    private suspend fun openTrack(page: ShopWebPage, url: String, box: ShopReaderPackage, early: Boolean): ShopReaderAnswer? {
        // The page of the package before may still finish loading as this one is asked for.
        val left = last?.parcel?.takeIf { box.shipment != null && it.shipment != null }
        var found: ShopReaderAnswer? = null
        return withTimeoutOrNull(PAGE_TIMEOUT) {
            while (loads.tryReceive().isSuccess) Unit
            errorPage = false
            came = false
            page.load(url)
            var wait = TRACK_PAGE_PACE
            // How long the page still has to be understood, once it has loaded.
            var settles: Long? = null
            while (true) {
                val ended = select<Boolean?> {
                    loads.onReceive { it }
                    onTimeout(wait) { null }
                }
                if (ended == false || errorPage && (ended == true || settles != null)) {
                    found = null
                    break
                }
                if (ended == null) {
                    wait = REREAD
                    val still = settles
                    if (still == null) {
                        val loading = if (errorPage || !early) null else read(page, readyScript)
                        if (loading != null && whole(loading, box)) return@withTimeoutOrNull loading.also { last = it }
                        continue
                    }
                    if (still <= REREAD) break
                    settles = still - REREAD
                }
                val answer = read(page)
                val parcel = answer?.parcel
                if (left != null && parcel != null && same(parcel, left)) continue
                if (ended == true) {
                    settles = TRACK_PAGE_SETTLES
                    wait = REREAD
                }
                if (answer == null) continue
                last = answer
                if (answer.page != OTHER && (answer.understood == true || answer.page != ORDERS && answer.page != TRACK)) {
                    return@withTimeoutOrNull answer
                }
                found = answer
            }
            null
        } ?: found
    }

    /**
     * Whether [answer] is all the Track page of [box] can say: its number and its updates, none of which come later.
     * Never for a box whose link names no shipment, which the page of another package could be taken for.
     */
    private fun whole(answer: ShopReaderAnswer, box: ShopReaderPackage): Boolean {
        val parcel = answer.parcel?.takeIf { answer.page == TRACK && answer.understood == true && box.shipment != null } ?: return false
        return parcel.order == box.order && parcel.shipment == box.shipment && parcel.index == box.index &&
            !parcel.number.isNullOrBlank() && parcel.updates.orEmpty().isNotEmpty()
    }

    /** Whether two Track pages are of one package. */
    private fun same(one: ShopReaderParcel, other: ShopReaderParcel): Boolean =
        one.order == other.order && one.shipment == other.shipment && one.index == other.index

    private suspend fun read(page: ShopWebPage, script: String = this.script): ShopReaderAnswer? = suspendCancellableCoroutine { going ->
        page.evaluate(script) { json -> if (going.isActive) going.resume(ShopReaderAnswer.of(json)) }
    }

    /**
     * Why the read's screen offers to send the page, where the shop's signed rules take pages: the read failed, or
     * didn't understand its page, or its list may miss something; null where it offers nothing, as for a list shown
     * again without reading ([fromKept]), which has no page.
     */
    val sendWhy: ShopPageSampleRequestWhy?
        get() = when {
            !rules.takesSamples || fromKept -> null
            state is ShopReadState.Picking || state is ShopReadState.AllInPeek -> ShopPageSampleRequestWhy.Missing
            state != ShopReadState.Failed -> null
            outcome == ShopReadResultRequestOutcome.NotUnderstood -> ShopPageSampleRequestWhy.NotUnderstood
            else -> ShopPageSampleRequestWhy.Failed
        }

    /**
     * Whether the read's screen holds its page: while it reads, its delivered packages included ([rest]), then while the
     * page it ended on may still be sent, and while a page to send is prepared.
     */
    val holdsPage: Boolean
        get() = state == ShopReadState.Reading || left != null || send == ShopSendState.Preparing ||
            state == ShopReadState.Failed && rules.takesSamples

    /**
     * Prepares the page to send, in [scope]: the page the read ended on, or the orders page loaded again when the list
     * misses something ([ShopPageSampleRequestWhy.Missing]) or that page has gone; the reader masks it, and it is
     * pictured once the mask is drawn. Nothing is pictured where the reader refuses (a sign-in or check page, one off the
     * site), nor where the page went elsewhere meanwhile.
     */
    fun prepare(scope: CoroutineScope, why: ShopPageSampleRequestWhy) {
        if (send == ShopSendState.Preparing || send is ShopSendState.Preview) return
        send = ShopSendState.Preparing
        preparing = scope.launch {
            val preview = try {
                sample(why)
            } catch (error: CancellationException) {
                throw error
            } catch (_: Exception) {
                null
            }
            send = preview ?: ShopSendState.Failed
        }
    }

    private suspend fun sample(why: ShopPageSampleRequestWhy): ShopSendState.Preview? {
        resting?.cancelAndJoin()
        val page = withTimeoutOrNull(PAGE_TIMEOUT) { held.filterNotNull().first() } ?: return null
        if (why == ShopPageSampleRequestWhy.Missing || !loaded) {
            val start = rules.ordersUrl(site) ?: return null
            if (!load(page, start)) return null
        }
        val visit = visits
        repeat(SAMPLE_TRIES) {
            val answer = read(page, sampleScript) ?: return null
            if (answer.sample == null || visits != visit) return null
            // The page's own scripts may put back what was masked, as more orders or pictures come: masked again.
            if (!stillMasked(page)) return@repeat
            val picture = withTimeoutOrNull(PICTURE_TIMEOUT) { picture(page) } ?: return null
            if (visits != visit) return null
            if (!stillMasked(page)) return@repeat
            val jpeg = withContext(Dispatchers.Default) { shopSampleJpeg(picture) } ?: return null
            val request = shopPageSample(site.site, why, answer, jpeg) ?: return null
            return ShopSendState.Preview(picture, request)
        }
        return null
    }

    /** Whether the page masked last is still all masked: nothing its scripts put back since, and the same page. */
    private suspend fun stillMasked(page: ShopWebPage): Boolean = suspendCancellableCoroutine { going ->
        page.evaluate(SHOP_PAGE_MASKED) { json -> if (going.isActive) going.resume(shopPageStillMasked(json)) }
    }

    /** Loads [url] in [page]: whether it loaded, and not as an error's page, in time. */
    private suspend fun load(page: ShopWebPage, url: String): Boolean = withTimeoutOrNull(PAGE_TIMEOUT) {
        while (loads.tryReceive().isSuccess) Unit
        errorPage = false
        came = false
        page.load(url)
        loads.receive() && !errorPage
    } == true

    private suspend fun picture(page: ShopWebPage): Bitmap? = suspendCancellableCoroutine { going ->
        page.picture(SHOP_SAMPLE_WIDTH) { picture -> if (going.isActive) going.resume(picture) }
    }

    /** Sends the page previewed, once: Sent, or Failed where the server didn't keep it or couldn't be reached. */
    suspend fun sendPage(client: ShopImportClient) {
        val preview = send as? ShopSendState.Preview ?: return
        if (preview.sending) return
        send = preview.copy(sending = true)
        val kept = try {
            client.sample(preview.request)
        } catch (error: CancellationException) {
            throw error
        } catch (_: Exception) {
            false
        }
        send = if (kept) ShopSendState.Sent else ShopSendState.Failed
    }

    /** Not now: the preview, or what was being prepared, goes, and the offer shows again. */
    fun closeSend() {
        val shown = send
        if (shown == ShopSendState.Preparing || shown is ShopSendState.Preview && !shown.sending) {
            preparing?.cancel()
            preparing = null
            send = null
        }
    }

    /** Whether [pick] is ticked: as the list opens unless the reader changed it. */
    fun ticked(pick: ShopPick): Boolean = pick.pickable && pick.key !in done && (ticks[pick.key] ?: pick.ticked)

    fun tick(pick: ShopPick, on: Boolean) {
        if (pick.pickable && pick.key !in done && !adding) ticks[pick.key] = on
    }

    /** Ticks every line of [picks] that can be: those the list shows. */
    fun tickAll(picks: List<ShopPick>) {
        if (!adding) picks.filter { it.pickable && it.key !in done }.forEach { ticks[it.key] = true }
    }

    /** The lines ticked, with their orders. */
    fun picked(list: ShopPickList): List<Pair<ShopPick, ShopPickOrder>> =
        list.orders.flatMap { order -> order.picks.filter(::ticked).map { it to order } }

    /**
     * Adds what the reader ticked in [list] to their account, as a read adds what it adds by itself: a package the shop
     * gave a share link for as a parcel Peek's server follows by it; another with a number as a parcel of the shop's
     * site, named after its items and filed under the carrier its number or the shop names; one Peek's server can't
     * follow (the shop's own delivery) followed from the phone, with what its Track page said; and an order without a
     * number as an order, which takes its number from a later read once it ships. A line that can't be added is left ticked; the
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
                    if (addOne(source, pick, order)) added++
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
     * Adds [pick] of [order] ([addNew]), and answers whether it did. A line of a box in Peek already, another line's of
     * this read, which isn't looked up again, or one that came since the read began, is that parcel: this device keeps it
     * as such, and nothing is added. An order that waits for its number ([kept]) is the store's to join to its parcel.
     */
    private suspend fun addOne(source: DeliveriesSource, pick: ShopPick, order: ShopPickOrder, label: String? = null, kept: UUID? = null): Boolean {
        val box = pick.number?.takeIf { kept == null }?.let(boxes::get)
        val parcel = box ?: try {
            addNew(source, pick, order, label, kept)
            null
        } catch (error: DeliveryApiError.DuplicateTracking) {
            if (kept != null) throw error
            error.parcelId
        }
        if (parcel != null) keep(pick.key, parcel)
        became[pick.key]?.parcelId?.let { id -> pick.number?.let { boxes[it] = id } }
        return parcel == null
    }

    /**
     * Adds [pick] of [order]: by its share link where the shop gave one Peek reads, under its own number where the rules
     * name the carrier that follows it (`shareCarrier`), else by its number, as a parcel, which takes the place of the
     * order [kept] waiting for it, named [label] (its items where none), and described as a parcel found in Peek is
     * ([describe]); without either, an order. One the reader picked that the shop says arrived is saved as delivered, as
     * its carrier may tell nothing of it any more. This device keeps what it became.
     */
    private suspend fun addNew(source: DeliveriesSource, pick: ShopPick, order: ShopPickOrder, label: String?, kept: UUID?) {
        val name = label ?: shopLabel(pick, order, rules.name, source.localizer)
        val arrived = kept == null && pick.arrived
        val number = pick.number
        val share = pick.share
        var triedAt: Instant? = null
        if (share != null) {
            val follower = rules.shareCarrier
            val found = if (follower != null && number != null) {
                Followed(number, CarrierId(follower), share, linkedAt = readAt)
            } else {
                linked(source, share)
            }
            if (found != null) {
                val parcel = try {
                    paced(source) {
                        source.add(
                            found.number, name, found.carrier, trackingUrl = found.link, dpdPostcode = null, dpdPostcodeCountry = null,
                            order = kept, shopSite = site.site, delivered = arrived,
                        )
                    }
                } catch (error: DeliveryApiError.Service) {
                    // The server refused it, as it does a link it can't read: the number still tells what its carrier knows.
                    if (found.linkedAt == null) throw error
                    triedAt = readAt
                    null
                }
                if (parcel != null) {
                    keep(pick.key, parcel.id, linkedAt = found.linkedAt)
                    if (kept != null) source.scope.launch { source.parcelOrders.numbered(source.session.value.ordersOwner, kept) }
                    source.action("shop-import-shared", reason = site.site)
                    describe(source, parcel, pick)
                    return
                }
            }
            source.action("shop-import-share-failed", reason = "unresolved")
        }
        if (number == null) {
            // An order kept already waits on for its number.
            if (kept != null) throw IllegalStateException("No number yet")
            // The order says which shop it is from, when it was placed, how far the shop has it, when its page says, and
            // the shop's number for it, under which the server answers the order the account keeps already.
            val shop = ShopOrder(rules.name, order.placed, order.stage ?: OrderStage.Ordered, order.order)
            checkOwner(source)
            val id = source.keepOrder(name, shop).id
            imports.order(account, site.site, pick.key, id)
            became[pick.key] = ShopImport(order = id.toString())
            return
        }
        val parcel = paced(source) {
            source.add(
                number, name, shopCarrier(number, pick.carrier), trackingUrl = null, dpdPostcode = null, dpdPostcodeCountry = null,
                order = kept, shopSite = site.site, delivered = arrived,
            )
        }
        keep(pick.key, parcel.id, triedAt = triedAt)
        // The order became this parcel: its card goes, and the orders are read again.
        if (kept != null) source.scope.launch { source.parcelOrders.numbered(source.session.value.ordersOwner, kept) }
        describe(source, parcel, pick)
        if (parcel.syncStatus != SyncStatus.Unsupported) return
        val reading = shopReadingRequest(pick, site.site, rules.version, readAt) ?: return
        // The parcel is added: a reading that doesn't reach the server waits for the next read.
        try {
            checkOwner(source)
            source.shopImportClient.reading(parcel.id, reading)
        } catch (error: CancellationException) {
            throw error
        } catch (_: Exception) {
        }
    }

    /**
     * [lookUp] at a guest's pace: once more after the server's wait where it turned the lookup away for the minute's; for
     * the read's account alone ([checkOwner]).
     */
    private suspend fun <T> paced(source: DeliveriesSource, lookUp: suspend () -> T): T {
        checkOwner(source)
        if (!source.isGuest) return lookUp()
        pace.next()
        checkOwner(source)
        return try {
            lookUp()
        } catch (error: DeliveryApiError.RateLimited) {
            pace.refused(error.retryAfter)
            pace.next()
            checkOwner(source)
            lookUp()
        }
    }

    /** A parcel to add by a share link: its number, the carrier that follows it by [link], and when an orders page gave that. */
    private class Followed(val number: String, val carrier: CarrierId, val link: String, val linkedAt: Instant? = null)

    /**
     * The parcel a shop's share [link] names, as Peek reads it: the catalog's where it knows the link, else Peek's
     * server's; null where it names none Peek follows by its link.
     */
    private suspend fun linked(source: DeliveriesSource, link: String): Followed? {
        val read = CarrierCatalog.shared.readTrackingInput(link)
        val url = read.trackingUrl
        if (read.source == TrackingInputMatch.Source.Link && read.carrier == CarrierId.AmazonOrder && url != null) return Followed(read.trackingNumber, CarrierId.AmazonOrder, url)
        val parcel = try {
            checkOwner(source)
            shopSharedParcel(source.readShopLink(link))
        } catch (error: CancellationException) {
            throw error
        } catch (_: Exception) {
            null
        } ?: return null
        return Followed(parcel.trackingNumber, CarrierId.AmazonOrder, parcel.trackingUrl ?: return null)
    }

    internal companion object {
        /**
         * The share links the shops gave on this device and when, by site and package: a package's link is asked for
         * once, one of the orders page's once a day ([LISTED_SHARE_AGAIN]).
         */
        val links = mutableMapOf<String, Pair<String, Instant>>()

        /** How often a share link asked for is looked for. */
        const val SHARE_AGAIN = 250L

        /** How long a page has to load and be read. */
        const val PAGE_TIMEOUT = 30_000L

        /** How often an orders or Track page the reader doesn't understand yet is read again. */
        const val REREAD = 500L

        /** How long a page whose time is up has to answer the reader. */
        const val LAST_LOOK = 2_000L

        /** How long a masked page has to be drawn. */
        const val PICTURE_TIMEOUT = 5_000L

        /** How many times a page is masked again where its scripts keep putting something back. */
        const val SAMPLE_TRIES = 3

        /**
         * How long a read [took] and what it opened, for the counter `shop-import-read-time`: whether this device kept
         * an earlier read of the site, seconds, orders pages, Track pages opened and those left closed.
         */
        fun readTime(later: Boolean, took: Duration, lists: Int, opened: Int, skipped: Int): String =
            "${if (later) "later" else "first"} ${maxOf(0, took.plusMillis(500).seconds)} $lists $opened $skipped"

        const val ORDERS = "orders"
        const val TRACK = "track"
        const val SIGN_IN = "signIn"
        const val CHECK = "check"
        const val OTHER = "other"
    }
}
