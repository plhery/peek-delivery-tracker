package com.plhery.peekdeliverytracker.ui.deliveries

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.AnimationVector1D
import androidx.compose.animation.core.animate
import androidx.compose.foundation.gestures.animateScrollBy
import androidx.compose.foundation.gestures.scrollBy
import androidx.compose.foundation.lazy.LazyListState
import androidx.compose.foundation.text.input.TextFieldState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.MutableState
import androidx.compose.runtime.Stable
import androidx.compose.runtime.derivedStateOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.Saver
import androidx.compose.runtime.saveable.listSaver
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.runtime.snapshots.SnapshotStateList
import androidx.compose.runtime.snapshots.SnapshotStateMap
import androidx.compose.runtime.withFrameNanos
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.graphics.GraphicsContext
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.LayoutDirection
import com.plhery.peekdeliverytracker.core.AppLanguage
import com.plhery.peekdeliverytracker.core.AuthenticationState
import com.plhery.peekdeliverytracker.core.CarrierAskPicking
import com.plhery.peekdeliverytracker.core.CarrierAskSpot
import com.plhery.peekdeliverytracker.core.CarrierAsking
import com.plhery.peekdeliverytracker.core.CarrierCatalog
import com.plhery.peekdeliverytracker.core.CarrierChange
import com.plhery.peekdeliverytracker.core.DeliveredConfetti
import com.plhery.peekdeliverytracker.core.DeliveredHold
import com.plhery.peekdeliverytracker.core.DeliveriesArrangement
import com.plhery.peekdeliverytracker.core.DeliveriesNavigation
import com.plhery.peekdeliverytracker.core.DeliveryAnalytics
import com.plhery.peekdeliverytracker.core.DeliveryApiError
import com.plhery.peekdeliverytracker.core.DeliveryCardKind
import com.plhery.peekdeliverytracker.core.DeliveryCardPlace
import com.plhery.peekdeliverytracker.core.DeliveryListLayout
import com.plhery.peekdeliverytracker.core.FirstOpenJourney
import com.plhery.peekdeliverytracker.core.FirstParcelRequest
import com.plhery.peekdeliverytracker.core.Localizer
import com.plhery.peekdeliverytracker.core.NumberInText
import com.plhery.peekdeliverytracker.core.ParcelAddition
import com.plhery.peekdeliverytracker.core.ParcelLinkRoute
import com.plhery.peekdeliverytracker.core.ParcelLookupCountry
import com.plhery.peekdeliverytracker.core.ParcelMenuItem
import com.plhery.peekdeliverytracker.core.ParcelOrganizer
import com.plhery.peekdeliverytracker.core.ParcelSectionKind
import com.plhery.peekdeliverytracker.core.ParcelShareModel
import com.plhery.peekdeliverytracker.core.ParcelSort
import com.plhery.peekdeliverytracker.core.ParcelStatusFilter
import com.plhery.peekdeliverytracker.core.ParcelStore
import com.plhery.peekdeliverytracker.core.ParcelTrackingNumber
import com.plhery.peekdeliverytracker.core.PullToRefreshModel
import com.plhery.peekdeliverytracker.core.Rect as CoreRect
import com.plhery.peekdeliverytracker.core.SharedParcelDraft
import com.plhery.peekdeliverytracker.core.ShopShown
import com.plhery.peekdeliverytracker.core.ShopWaitsOwner
import com.plhery.peekdeliverytracker.core.SwipeAction
import com.plhery.peekdeliverytracker.core.TrackingNumberCopy
import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.CarrierQuestionChoicesItem
import com.plhery.peekdeliverytracker.core.api.CreatePackageRequestCarrierFrom
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.ParcelOrder
import com.plhery.peekdeliverytracker.core.api.SameParcelRequestAnswer
import com.plhery.peekdeliverytracker.core.api.ShopWait
import com.plhery.peekdeliverytracker.core.archived
import com.plhery.peekdeliverytracker.core.badgeShop
import com.plhery.peekdeliverytracker.core.carrierAsk
import com.plhery.peekdeliverytracker.core.displayedCarrier
import com.plhery.peekdeliverytracker.core.isArchived
import com.plhery.peekdeliverytracker.core.listed
import com.plhery.peekdeliverytracker.core.oneOfSeveral
import com.plhery.peekdeliverytracker.core.orders
import com.plhery.peekdeliverytracker.core.ordersOwner
import com.plhery.peekdeliverytracker.core.parcelName
import com.plhery.peekdeliverytracker.core.reason
import com.plhery.peekdeliverytracker.core.shopPageLink
import com.plhery.peekdeliverytracker.core.shopPageReason
import com.plhery.peekdeliverytracker.core.shows
import com.plhery.peekdeliverytracker.core.title
import com.plhery.peekdeliverytracker.core.trackingChanged
import com.plhery.peekdeliverytracker.core.trackingNumbers
import com.plhery.peekdeliverytracker.core.waits
import com.plhery.peekdeliverytracker.platform.Device
import com.plhery.peekdeliverytracker.ui.AccessibilityFocus
import com.plhery.peekdeliverytracker.ui.arrival.UnlockReason
import com.plhery.peekdeliverytracker.ui.setTextIfChanged
import com.plhery.peekdeliverytracker.ui.settings.AccountHost
import com.plhery.peekdeliverytracker.ui.settings.DELIVERY_UPDATES_PAGE
import com.plhery.peekdeliverytracker.ui.settings.SETTINGS_PAGE
import com.plhery.peekdeliverytracker.ui.settings.ShopAsk
import com.plhery.peekdeliverytracker.ui.settings.ShopOpenAsk
import com.plhery.peekdeliverytracker.ui.settings.ShopSiteAsk
import com.plhery.peekdeliverytracker.ui.theme.CarrierIdentities
import com.plhery.peekdeliverytracker.ui.theme.Motion
import com.plhery.peekdeliverytracker.ui.zoom.ZoomStack
import com.plhery.peekdeliverytracker.ui.zoom.ZoomTransition
import java.time.Instant
import java.util.UUID
import kotlin.math.abs
import kotlin.math.max
import kotlin.math.min
import kotlin.random.Random
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Deferred
import kotlinx.coroutines.Job
import kotlinx.coroutines.async
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.currentCoroutineContext
import kotlinx.coroutines.delay
import kotlinx.coroutines.ensureActive
import kotlinx.coroutines.isActive
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.launch

/**
 * ParcelListView's navigation: the parcel shown and how it came to be shown ([DeliveriesNavigation]), the parcel kept
 * with the window (`@SceneStorage("deliveries.parcel")`, A-SE03) and whether it still waits for the parcels to open it
 * again, and the arrangement the window last had.
 *
 * Each change of the navigation counts the screen it shows (`now.screen(after: before)`), and only a change does: the
 * window made again finds its navigation as it left it, and counts nothing.
 */
@Stable
internal class DeliveriesNavigator(
    navigation: DeliveriesNavigation = DeliveriesNavigation(),
    savedParcel: UUID? = null,
    restoring: Boolean = true,
    arrangement: DeliveriesArrangement? = null,
) {
    var navigation: DeliveriesNavigation by mutableStateOf(navigation)
        private set

    /** The parcel someone chose, kept for the window. */
    var savedParcel: UUID? by mutableStateOf(savedParcel)
        private set

    /** The saved parcel waits for the parcels before it opens again. */
    var restoring: Boolean by mutableStateOf(restoring)
        private set

    /**
     * The arrangement the window last had, null before its first: what keeps it near the line between them. Taken as
     * the window lays out, so nothing is drawn again for it.
     */
    var arrangement: DeliveriesArrangement? = arrangement
        private set

    /** The card the list showed at its top when the window turned, which it shows there again once laid out anew. */
    var keptCard: UUID? by mutableStateOf(null)

    /** Counts a screen. */
    var view: (String) -> Unit = {}

    /** The page with this id has gone, over the list or beside it, as the iPhone's page goes with its state. */
    var left: (UUID) -> Unit = {}

    /** The page with this id opens, over the list or beside it, as the iPhone pushes a page with its state afresh. */
    var opened: (UUID) -> Unit = {}

    private fun update(next: DeliveriesNavigation) {
        val before = navigation
        if (next == before) return
        navigation = next
        if (next.chosen != before.chosen) savedParcel = next.chosen
        if (next.shown != before.shown) {
            before.shown?.let(left)
            next.shown?.let(opened)
        }
        next.screen(after = before)?.let(view)
    }

    /** Opens the parcel someone asked for: over the list, or beside it in place of the one shown there. */
    fun open(parcelId: UUID) = update(navigation.open(parcelId))

    /**
     * The stack went back to `path`, from the system's back or its gesture. The iPhone holds the parcel for a second
     * after the window turns stacked, against the split view popping it as it goes; nothing pops the stack as the
     * window turns here, so every back goes back.
     */
    fun pop(path: List<UUID>) = update(navigation.copy(path = path))

    /**
     * The window takes `arrangement`: having turned, it keeps the card at the top of the list ([topCard], read only
     * then) at the top. The first arrangement the window has is no turn.
     */
    fun turn(arrangement: DeliveriesArrangement, topCard: () -> UUID?) {
        val last = this.arrangement
        this.arrangement = arrangement
        if (last == null || last == arrangement) return
        keptCard = topCard()
    }

    fun settle(arrangement: DeliveriesArrangement, rows: List<UUID>) = update(navigation.settle(arrangement, rows))

    /** Back to the list alone, nothing chosen: what a page showed may have gone with the account taking it along. */
    fun reset() = update(DeliveriesNavigation())

    /** The parcel shown beside the list has gone from it: the card after it shows instead. */
    fun leave(parcelId: UUID, rows: List<UUID>) = update(navigation.leave(parcelId, rows))

    /** Shows the card `offset` on from the one shown, as ↑ and ↓ do; false past either end. */
    fun step(offset: Int, rows: List<UUID>): UUID? {
        val next = navigation.step(offset, rows) ?: return null
        update(next)
        return next.shown
    }

    /**
     * The parcels came: the parcel open when the system closed the app opens again, once they are back. True when it
     * did, and not when someone opened one first.
     */
    fun restore(parcels: List<Parcel>): Boolean {
        if (!restoring) return false
        val parcelId = savedParcel
        if (parcelId == null) {
            restoring = false
            return false
        }
        val restored = navigation.restore(parcelId, parcels.map { it.id }) ?: return false
        val opened = navigation.chosen == null && restored.chosen == parcelId
        update(restored)
        restoring = false
        return opened
    }

    companion object {
        /**
         * Kept with the window. Made again in the same launch, the navigation comes back as it was, as the iPhone's
         * view lives on through a rotation; after the process died, only the parcel someone chose comes back, once the
         * parcels do.
         */
        fun saver(launch: UUID): Saver<DeliveriesNavigator, Any> = listSaver(
            save = { navigator ->
                val navigation = navigator.navigation
                listOf(
                    launch.toString(),
                    navigation.path.joinToString(",") { it.toString() },
                    navigation.shownAutomatically,
                    navigator.savedParcel?.toString(),
                    navigator.restoring,
                    navigator.arrangement?.name,
                )
            },
            restore = { saved ->
                val savedParcel = (saved[3] as String?)?.let(UUID::fromString)
                if (saved[0] != launch.toString()) {
                    DeliveriesNavigator(savedParcel = savedParcel)
                } else {
                    val path = (saved[1] as String).split(",").filter { it.isNotEmpty() }.map(UUID::fromString)
                    val navigation = if (saved[2] as Boolean) shownAutomatically(path.single()) else DeliveriesNavigation(path)
                    DeliveriesNavigator(navigation, savedParcel, saved[4] as Boolean, (saved[5] as String?)?.let(DeliveriesArrangement::valueOf))
                }
            },
        )

        /** The navigation with `parcelId` shown beside the list by itself: what settling on it as the only card gives. */
        private fun shownAutomatically(parcelId: UUID): DeliveriesNavigation =
            DeliveriesNavigation().settle(DeliveriesArrangement.SideBySide, listOf(parcelId))
    }
}

/**
 * `@State` that lives as long as the iPhone's view does: through the window being made again (a rotation, a fold),
 * not past the process, whose next launch starts afresh.
 */
@Composable
internal fun <T> rememberForLaunch(launch: UUID, initial: T): MutableState<T> =
    rememberSaveable(
        launch,
        saver = listSaver(
            save = { listOf(launch.toString(), it.value) },
            restore = { saved ->
                @Suppress("UNCHECKED_CAST")
                mutableStateOf(if (saved[0] == launch.toString()) saved[1] as T else initial)
            },
        ),
    ) { mutableStateOf(initial) }

/** A text field's `@State` held as [rememberForLaunch] holds a value: its words through the window made again, not past the process. */
@Composable
internal fun rememberTextFieldStateForLaunch(launch: UUID, initial: String = ""): TextFieldState =
    rememberSaveable(
        launch,
        saver = listSaver(
            save = { listOf(launch.toString(), it.text.toString()) },
            restore = { saved -> TextFieldState(if (saved[0] == launch.toString()) saved[1] else initial) },
        ),
    ) { TextFieldState(initial) }

/**
 * What ParcelListView keeps in `@State` for its search and its filters (A-SE04): whether the search shows, the query,
 * the status, the carrier (its raw value, which a window keeps) and the sort, whether the filters or the account are
 * open, the account's page a guest is signing in for and whether sheets show as forms, each held for the launch
 * ([rememberForLaunch]), whether the search field has the focus, and the query last counted.
 */
internal class ListViewStates(
    val showingSearch: MutableState<Boolean>,
    val query: TextFieldState,
    val status: MutableState<ParcelStatusFilter>,
    val carrier: MutableState<String?>,
    val sort: MutableState<ParcelSort>,
    val showingFilters: MutableState<Boolean>,
    val showingAccount: MutableState<Boolean>,
    val pageAfterSignIn: MutableState<String?>,
    val sheetsAsForms: MutableState<Boolean>,
    val searchFocused: MutableState<Boolean>,
    val countedQuery: MutableState<String?>,
)

@Composable
internal fun rememberListViewStates(launch: UUID): ListViewStates = ListViewStates(
    showingSearch = rememberForLaunch(launch, false),
    query = rememberTextFieldStateForLaunch(launch),
    status = rememberForLaunch(launch, ParcelStatusFilter.All),
    carrier = rememberForLaunch<String?>(launch, null),
    sort = rememberForLaunch(launch, ParcelSort.Eta),
    showingFilters = rememberForLaunch(launch, false),
    showingAccount = rememberForLaunch(launch, false),
    pageAfterSignIn = rememberForLaunch<String?>(launch, null),
    sheetsAsForms = rememberForLaunch(launch, false),
    searchFocused = rememberForLaunch(launch, false),
    countedQuery = rememberForLaunch<String?>(launch, null),
)

/**
 * What a menu opened over the deliveries that waits for an answer, each held for the launch ([rememberForLaunch]) as
 * the iPhone's `@State` is through a rotation: the delete it asks about, the parcel being named, the carrier editor
 * open, a parcel's alerts open, its share sheet open and Add open ([DeleteRequest.saved], [RenameRequest.saved],
 * [CarrierEditorRequest.saved], [AlertsRequest.saved], [ShareRequest.saved], [AddRequest.saved]), its note sheet open
 * ([NoteRequest.saved]), the list of who may deliver it open ([CarrierPickRequest.saved]), its page's Peek AI sheet
 * open ([DeliveriesState.peekAiOpened]), and the name typed so far.
 * Add open is [adding], which the first open over the tabs reads too ([FirstOpen.adding]); a number that came while it
 * was open for an order is [arriving], as the Add it may open ([AddRequest.saved]), and those behind it are [waiting].
 * The note sheet whose
 * person has gone to the camera or a chooser ([noteAway]) is kept past the process too.
 */
internal class PromptStates(
    val deleting: MutableState<String?>,
    val renaming: MutableState<String?>,
    val name: TextFieldState,
    val changingCarrier: MutableState<String?>,
    val pickingCarrier: MutableState<String?>,
    val alerts: MutableState<String?>,
    val sharing: MutableState<String?>,
    val adding: MutableState<String?>,
    val arriving: MutableState<String?>,
    val waiting: MutableState<List<String>>,
    val noting: MutableState<String?>,
    val peekAi: MutableState<String?>,
    val noteAway: MutableState<NoteAway?>,
)

@Composable
internal fun rememberPromptStates(launch: UUID, adding: MutableState<String?>): PromptStates = PromptStates(
    deleting = rememberForLaunch<String?>(launch, null),
    renaming = rememberForLaunch<String?>(launch, null),
    name = rememberTextFieldStateForLaunch(launch),
    changingCarrier = rememberForLaunch<String?>(launch, null),
    pickingCarrier = rememberForLaunch<String?>(launch, null),
    alerts = rememberForLaunch<String?>(launch, null),
    sharing = rememberForLaunch<String?>(launch, null),
    adding = adding,
    arriving = rememberForLaunch<String?>(launch, null),
    waiting = rememberForLaunch(launch, emptyList()),
    noting = rememberForLaunch<String?>(launch, null),
    peekAi = rememberForLaunch<String?>(launch, null),
    noteAway = rememberSaveable(saver = NoteAway.saver) { mutableStateOf<NoteAway?>(null) },
)

/**
 * A message under the list (`ListToast`): what a check of the parcels found, how many of this phone's parcels a full
 * account left here ([news]), or, up to Android 12L, that a number was copied ([Device.confirmsCopies]). Each one shown
 * is another ([id]), even with the same words, and has its own four seconds; the parcels left here, under the archive's
 * box, have eight, the time it takes to read what to do about them. One about the parcel on a page, [pageId], shows on
 * that page while it is open: a carrier that couldn't be asked about the postcode given there, and is asked again
 * ([waiting]).
 */
@Immutable
internal data class ListToast(
    val id: Int,
    val text: String,
    val warning: Boolean = false,
    val news: ParcelStore.LeftOnDevice? = null,
    val waiting: Boolean = false,
    val pageId: UUID? = null,
) {
    val leftOnDevice: Boolean get() = news != null
}

/** News TalkBack is told that nothing on screen says (`AccessibilityNotification.Announcement`), each one once. */
@Immutable
internal data class Announcement(val text: String, val count: Int)

/**
 * What the deliveries' list and the parcel beside it share: the parcels as the list arranges them, the window's
 * arrangement, the navigation, the list's scroll and the archive's shelf; and what ParcelListView keeps for its
 * feedback: the pull, the toast, the error of an action, the card menu open, the delete it asks about and the rename.
 *
 * The list's own work (a refresh, the pull, a card on its way out) runs in `scope`, the tab's, so that drawing the
 * list again, as the window turns, doesn't cancel it, as the iPhone's pull runs in a task of its own. Its changes to
 * the parcels (an archive, a restore, a delete) run in the app's scope ([DeliveriesSource.scope]), which leaving the
 * tab doesn't cancel either.
 */
@Stable
internal class DeliveriesState(
    override val source: DeliveriesSource,
    val navigator: DeliveriesNavigator,
    val listState: LazyListState,
    archiveOpenState: MutableState<Boolean>,
    reviewDueState: MutableState<Boolean>,
    sampleShownState: MutableState<Boolean>,
    val firstOpen: FirstOpen,
    mapCoverState: MutableState<String?>,
    private val views: ListViewStates,
    private val prompts: PromptStates,
    private val now: () -> Instant,
    val scope: CoroutineScope,
) : AccountHost {
    /** The parcels as the list last received them: the store's, a moment before it shows them. */
    var parcels: List<Parcel> by mutableStateOf(source.parcels.value)

    /** The parcels that have just arrived, which keep their place a moment (DeliveredHold). */
    var hold: DeliveredHold by mutableStateOf(DeliveredHold())

    /** How the list and an open parcel share the window. */
    var arrangement: DeliveriesArrangement by mutableStateOf(DeliveriesArrangement.Stacked)

    var archiveOpen: Boolean by archiveOpenState
    var showingSearch: Boolean by views.showingSearch

    /** The search field's words, kept as they are while the search hides, as the iPhone keeps them. */
    val queryField: TextFieldState get() = views.query

    /** What the search field holds ([queryField]); set, its words become these, the cursor after them. */
    var query: String
        get() = views.query.text.toString()
        set(value) = views.query.setTextIfChanged(value)

    /**
     * The search field has the keyboard's focus (`@FocusState searchFocused`), kept with the window so that a rotation
     * finds it focused again.
     */
    var searchFocused: Boolean by views.searchFocused

    /** The query a search was last counted for, kept with the window so that a rotation doesn't count it again. */
    var countedQuery: String? by views.countedQuery

    /** Whether the foot's link to donate was counted as shown, which it is once. */
    private var donateCounted = false

    /** The foot's link to donate is on screen. */
    fun donateShown() {
        if (donateCounted) return
        donateCounted = true
        source.action("donate-view", spot = DONATE_SPOT)
    }

    /** The foot's link to donate was followed. */
    fun donateOpened() = source.action("donate-open", spot = DONATE_SPOT)

    /** The filters' button's bounds in the window, which their popover points at. */
    var filtersAnchor: Rect by mutableStateOf(Rect.Zero)

    /**
     * An ask for the search field to take the focus (true), or to give it up (false), not yet taken by the field
     * ([takeFocusRequest]): each is taken once, by the field there or by the one that shows next.
     */
    var focusRequest: Boolean? by mutableStateOf(null)
        private set

    /**
     * The field's ask for the focus, which no other field then takes; none while the list scrolls back to the field
     * ([searchReturning]), which takes it once it is there.
     */
    fun takeFocusRequest(): Boolean? = if (searchReturning) null else focusRequest.also { focusRequest = null }

    /**
     * The list scrolling back to its top for the search that opened scrolled past it ([openSearch]): the iPhone's
     * scroll view brings the field it focuses into view, and the field only takes the cursor once it shows, rather than
     * under the bar at the window's top, where Compose would leave a field that takes the focus as it scrolls in.
     */
    var searchReturning: Boolean by mutableStateOf(false)
        private set

    /** The parcels the list shows, by their status. Each change counts as `filter-status`. */
    var statusFilter: ParcelStatusFilter
        get() = views.status.value
        set(value) {
            if (value == views.status.value) return
            views.status.value = value
            source.action("filter-status")
        }

    /** The carrier whose parcels the list shows, or all. Each change counts as `filter-carrier`. */
    var carrierFilter: CarrierId?
        get() = views.carrier.value?.let(::CarrierId)
        set(value) {
            if (value?.rawValue == views.carrier.value) return
            views.carrier.value = value?.rawValue
            source.action("filter-carrier")
        }

    /** The list's order. Each change counts as `sort-change`. */
    var sort: ParcelSort
        get() = views.sort.value
        set(value) {
            if (value == views.sort.value) return
            views.sort.value = value
            source.action("sort-change")
        }

    /**
     * The filters are open: a sheet over the list, or a popover off its button while sheets show as forms. Opening
     * them counts as `filters-open`, and ends the arrival of a card just added.
     */
    var showingFilters: Boolean
        get() = views.showingFilters.value
        set(value) {
            if (value == views.showingFilters.value) return
            views.showingFilters.value = value
            settleSheets()
            if (value) {
                source.action("filters-open")
                endArrival()
            }
        }

    /** Sheets show as forms, and the filters in a popover: side by side, as settled while none is open. */
    override val sheetsAsForms: Boolean get() = views.sheetsAsForms.value

    /**
     * `settleSheets()`: sheets take the window's arrangement, but only while none of Add, the filters and the account is
     * open (nor Add on its way down), so a resize keeps one as it is.
     */
    fun settleSheets() {
        if (!showingFilters && !showingAccount && addition == null && !additionClosing) {
            views.sheetsAsForms.value = arrangement == DeliveriesArrangement.SideBySide
        }
    }

    /** Something to search for in the field (`searched`), which the search's button marks. */
    val searched: Boolean get() = query.isNotBlank()

    /** A status, a carrier or an order other than the usual one (`filtered`), which the filters' button marks. */
    val filtered: Boolean get() = statusFilter != ParcelStatusFilter.All || carrierFilter != null || sort != ParcelSort.Eta

    /** A search, a status, a carrier or a sort other than the list's own (`hasCustomView`). */
    val hasCustomView: Boolean get() = searched || filtered

    /** "n shown", the parcels, orders and waits for a shop the list's search and filters leave, as the web's count says. */
    val shownWords: String get() {
        val session = source.session.value
        val orders = source.parcelOrders.shownFlow.value.orders(session.ordersOwner)
        val pending = listedOrders(orders).size + archivedOrders(orders).size + shownWaits(shopWaitsShown()).size
        return text("view.shown", mapOf("count" to layout.visible.size + pending))
    }

    /** The orders among the cards, as the list's search and filters leave them. */
    fun listedOrders(orders: List<ParcelOrder>): List<ParcelOrder> = orders.listed(query, statusFilter, carrierFilter)

    /** The archived orders, as the list's search and filters leave them. */
    fun archivedOrders(orders: List<ParcelOrder>): List<ParcelOrder> = orders.archived(query, statusFilter, carrierFilter)

    /** The waits for a shop to ship, as the list's search and filters leave them. */
    fun shownWaits(waits: List<ShopWait>): List<ShopWait> =
        waits.filter { it.shows(localizer?.let(it::title) ?: it.label, query, statusFilter, carrierFilter) }

    private fun shopWaitsShown(): List<ShopWait> = source.shopWaits.shownFlow.value.waits(ShopWaitsOwner.of(source.session.value))

    /** The search and filters were cleared to show a parcel just added ([clearFilters]): the count isn't said for it. */
    var quietNarrowing = false

    /**
     * `clearFilters()`: the list as it was, its query emptied too; `quietly` for a clear made to show a parcel just added,
     * which doesn't say the count over its news ([quietNarrowing]).
     */
    fun clearFilters(quietly: Boolean = false) {
        if (quietly && hasCustomView) quietNarrowing = true
        query = ""
        statusFilter = ParcelStatusFilter.All
        carrierFilter = null
        sort = ParcelSort.Eta
    }

    /** `find()` and the search's button: the search shows and its field takes the focus. */
    fun openSearch() {
        showingSearch = true
        searchReturning = itemKeys.firstOrNull() == OVERVIEW_KEY &&
            (listState.firstVisibleItemIndex > 0 || listState.firstVisibleItemScrollOffset > 0)
        focusSearch(true)
    }

    /** `closeSearch()`: the search hides and its field gives up the focus; what it holds stays. */
    fun closeSearch() {
        showingSearch = false
        focusSearch(false)
    }

    /** The field takes the focus, or gives it up. */
    fun focusSearch(focus: Boolean) {
        focusRequest = focus
    }

    /** The filters' button: the field gives up the focus, then the filters open. */
    fun openFilters() {
        focusSearch(false)
        showingFilters = true
    }

    /** The list is looked at, whole and in its own order, with nothing over it (`looking`), as it was last drawn. */
    var looking: Boolean = false

    /** The list is looked at, and may show a card moving (`watching`): [looking], with animations on. */
    var watching: Boolean = false

    /**
     * A card's share sheet or carrier editor stands over the list (`prompts.covers`); a page's stands over its page, and
     * leaves the list beside it in view.
     */
    val promptsCover: Boolean
        get() = sharing.let { it != null && it.pageId == null } || carrierEditor.let { it != null && it.pageId == null }

    /**
     * The app's clock as the screens last had it, another function on another day or in another time zone
     * ([com.plhery.peekdeliverytracker.ui.rememberDayClock]): the list is arranged again then, though no parcel changed, so
     * that Next up isn't yesterday's.
     */
    var clock: () -> Instant by mutableStateOf(now)

    /** Filtering, sorting and grouping, once for each change of the parcels, of the search and filters, or of the day. */
    val layout: DeliveryListLayout by derivedStateOf { arrange(hold.arranged(parcels)) }

    /**
     * The cards that are others once the held parcels are let go: those leave without a trace (where the iPhone flies
     * their picture to their new place), the others fade.
     */
    val leaving: Set<UUID> by derivedStateOf {
        if (hold.isEmpty) emptySet() else layout.changing(into = arrange(parcels)).keys
    }

    /**
     * `arrangement(of:)`: Next up is featured only in the list's own view, and never with a copy the service forgot,
     * whose estimate may no longer hold.
     */
    private fun arrange(parcels: List<Parcel>) = DeliveryListLayout(
        parcels, query = query, status = statusFilter, carrier = carrierFilter, sort = sort, featuresNext = !hasCustomView,
        now = clock(), frozen = parcels.filter(source::isFrozen).mapTo(HashSet()) { it.id }, language = localizer?.language,
    )

    /**
     * The parcels the list shows a card or a row for, in its order: the archive's rows count while they show, as they
     * always do in a custom view, which shows them as a group.
     */
    val rows: List<UUID> by derivedStateOf { layout.rows(hasCustomView || archiveOpen) }

    /**
     * The carriers of all the parcels, each once, in the order of their names (`availableCarriers`), for the filters;
     * and the one filtered on, whose parcels may all have gone since, so that the picker shows it chosen as its chip
     * does.
     */
    fun availableCarriers(language: AppLanguage, name: (CarrierId) -> String): List<CarrierId> =
        (parcels.map { it.carrier } + listOfNotNull(carrierFilter)).distinct()
            .sortedWith(compareBy(ParcelOrganizer.carrierNameOrder(language)) { name(it) })

    /** The parcel whose card is marked as the one shown beside the list. */
    val selectedCard: UUID? get() = if (arrangement == DeliveriesArrangement.SideBySide) navigator.navigation.shown else null

    /** Whether the list is on screen: always beside a parcel, and under the stack while nobody opened one over it. */
    val listShown: Boolean
        get() = arrangement == DeliveriesArrangement.SideBySide || navigator.navigation.chosen == null

    /** The parcel as it is now, for a card arranged as it was, or for one let go whose picture still flies ([arrived]). */
    fun shown(parcel: Parcel): Parcel =
        if (hold.isEmpty && flights.isEmpty()) parcel else parcels.firstOrNull { it.id == parcel.id } ?: parcel

    /**
     * Whether the parcel has just arrived: held where its card was, or let go while its card's picture still flies to its
     * new place. The card stays a few frames in the list after it, unseen, and the picture draws it as it is: were it to
     * show its parcel as it was before arriving again, its picture would fly blank or as another card.
     */
    fun arrived(parcelId: UUID): Boolean = hold.holds(parcelId) || flights.any { it.id == parcelId && it.lifted }

    /** The parcels came from the store. */
    fun receive(next: List<Parcel>) {
        val held = hold.receive(shown = parcels, next = next, watching = watching)
        // Holding nothing as before is no change: the list isn't arranged again for it.
        if (!held.isEmpty || !hold.isEmpty) hold = held
        see(next)
        if (listed(next) != listed(parcels)) move(ListChange(releasing = false))
        parcels = next
        // The parcel open when the system closed the app opens again as it was, without its zoom.
        if (navigator.restore(next) && arrangement == DeliveriesArrangement.Stacked) {
            navigator.navigation.chosen?.let(zoom::showStill)
        }
    }

    /**
     * `see(_:)`: the list is in view, showing `parcels`. Those it last showed on their way that have arrived since it was
     * out of view ([DeliveriesSource.onTheWay]) arrive on it now, as one seen arriving would; under Remove animations
     * they take their places at once, and the moment counts for a rating all the same. The demo's parcels are left out.
     */
    fun see(parcels: List<Parcel>) {
        if (!looking || source.isDemo) return
        val record = source.onTheWay
        val missed = record.arrivals(parcels, at = now()).filter { !hold.holds(it.id) }
        if (missed.isNotEmpty()) {
            if (watching) hold = hold.catchUp(missed) else sawArrival()
        }
        record.seen(parcels, holding = hold.unstamped)
    }

    /** `store.parcels.filter { !$0.isArchived }.map(\.id)`: the value the list's animation follows. */
    private fun listed(parcels: List<Parcel>): List<UUID> = parcels.mapNotNull { parcel -> parcel.id.takeUnless { parcel.isArchived } }

    /** Nobody looks at the list any more: the parcels just arrived take their new places at once, unseen (`release()`). */
    fun release() {
        if (!hold.isEmpty) hold = hold.release()
    }

    /** Where each card stands, Pip's box and what each card shows, which the paper and the flights start from. */
    val places = DeliveryCardPlaces()

    /** The zoom from a card, an archived row or Pip's box to its parcel's page over the list ([ZoomStack]). */
    val zoom = ZoomTransition()

    /** The cards on their way to their new places, over the list ([DeliveredFlights]). */
    var flights: List<DeliveredFlight> by mutableStateOf(emptyList())
        private set

    /**
     * How far along the flights are, from 0 to 1 and past it as a spring goes: a new one for each letting go, so that
     * the new flights start from 0 on their first frame, whatever the last ones reached.
     */
    var flightProgress: Animatable<Float, AnimationVector1D> by mutableStateOf(Animatable(0f))
        private set

    /** Each letting go counts one, so that a flight still landing doesn't end the next. */
    private var flightRound = 0
    private var flightJob: Job? = null

    /** Each postmark that lands taps success (`.sensoryFeedback(.success, trigger: postmarks)`). */
    var postmarks by mutableIntStateOf(0)
        private set

    /** The paper out of the card just delivered, while it flies ([DeliveredPaper]). */
    var paper: DeliveredPaperBurst? by mutableStateOf(null)
        private set

    /**
     * A parcel seen arriving was the moment to ask for a rating (ReviewPrompt), and the list has not asked yet: kept as
     * `@State` is, through the window being made again and another tab.
     */
    var reviewDue: Boolean by reviewDueState

    /**
     * The list's change its items take their places with ([ListMotion]), from the moment it is made until the list has
     * been laid out anew: the release's spring as the held parcels are let go, or the list's snappy motion as its parcels
     * change. Between changes there is none, and the items take their places at once, as a search, a filter, the sort or
     * a chip moves the iPhone's cards (their transaction has no animation).
     */
    var moving: ListChange? = null
        private set

    /**
     * The list's last animated change, which its counts roll with ([CountPill]): the parcels on it, unarchived, added,
     * archived, brought back, deleted or in another order (`.animation(.snappy(duration: 0.32), value:)` on their ids),
     * or the held parcels let go (`withAnimation(.spring(duration: 0.42))`). A count that changes without a new one (a
     * search, a filter, a parcel taking another stage) just changes, as SwiftUI's transaction has no animation then.
     */
    var listChange: ListChange? by mutableStateOf(null)
        private set

    /**
     * The guest closed their invitation to an account: it leaves the list, which closes up behind it with its snappy
     * motion, as `withAnimation(.snappy(duration: 0.32))` closes the iPhone's.
     */
    fun closeAccountInvitation() {
        move(ListChange(releasing = false))
        source.accountInvitation.close()
    }

    /** The list changes: its counts roll with it, and its items move with it until the list has been laid out anew. */
    private fun move(change: ListChange) {
        listChange = change
        moving = change
        scope.launch {
            // The list is laid out anew in the next frame, and its items start moving with the change's motion.
            withFrameNanos {}
            withFrameNanos {}
            if (moving === change) moving = null
        }
    }

    /** What the list draws with, as it was last drawn: the carriers' liveries, the language and the window's graphics. */
    var identities: CarrierIdentities? = null
    var language: AppLanguage = AppLanguage.En
    var graphics: GraphicsContext? = null
    var density: Density = Density(1f)
    var layoutDirection: LayoutDirection = LayoutDirection.Ltr

    /** Where each burst of paper is thrown from: random, but in the tests ([LocalPaperSeeds]). */
    var seeds: () -> ULong = { Random.nextLong().toULong() }

    /**
     * The postmark landed: a tap, and paper for the parcels that have just arrived (`postmarks += 1`, `throwPaper()`),
     * but for one that joins the hold while the first ones' paper still flies, which has its postmark alone
     * ([DeliveredHold.celebrated]). They have been shown delivered: not again, even should the list go out of view
     * before their cards leave (`delivered.stamp()`, `OnTheWayRecord().forget(delivered.ids)`).
     */
    fun postmark() {
        if (!hold.celebrated) {
            postmarks++
            throwPaper()
        }
        hold = hold.stamp()
        source.onTheWay.forget(hold.ids)
    }

    /**
     * `throwPaper()`: one burst however many have arrived, out of Pip's open box on the first of their cards that
     * shows, from the top of the list down, in that card's colours.
     */
    private fun throwPaper() {
        val identities = identities ?: return
        val cards = parcels.filter { hold.holds(it.id) }
            .mapNotNull { parcel -> places.place(parcel.id)?.let { parcel to it.frame.minY } }
            .sortedBy { it.second }
        for ((parcel, _) in cards) {
            val mouth = places.mouth(parcel.id) ?: continue
            val identity = identities.of(parcel.displayedCarrier, language)
            val count = if (layout.kind(parcel.id) == DeliveryCardKind.Next) DeliveredConfetti.next else DeliveredConfetti.other
            val confetti = DeliveredConfetti(mouth, count, seeds())
            val burst = DeliveredPaperBurst(confetti, DeliveredConfetti.colors(identity.ink, identity.surface, identity.brand))
            paper = burst
            scope.launch {
                delay((confetti.duration * 1000).toLong())
                if (paper === burst) paper = null
            }
            return
        }
    }

    /**
     * `letGo()`: the held parcels take their new places. Each card that becomes another and shows whole is pictured
     * where it stands and flown to where the list now has it, and the other cards make room; a card already in flight
     * simply takes its place, as its picture would be of nothing. The moment a parcel was seen arriving may be the one
     * to ask for a rating, once its card has landed ([sawArrival]).
     */
    fun letGo() {
        val ids = hold.ids
        if (ids.isEmpty()) return
        sawArrival()
        val changes = layout.changing(into = arrange(parcels))
        val visible = places.visible
        val graphics = graphics
        val inFlight = flights.mapTo(HashSet()) { it.id }
        val taking = mutableListOf<DeliveredFlight>()
        if (visible != null && graphics != null) {
            for (parcel in parcels) {
                val change = changes[parcel.id] ?: continue
                if (parcel.id in inFlight) continue
                // Only a card that shows whole can be pictured whole: another simply takes its new place.
                val from = places.place(parcel.id)?.takeIf { visible.contains(it.frame) } ?: continue
                val picture = places.picture(parcel.id, graphics, density, layoutDirection) ?: continue
                taking += DeliveredFlight(parcel.id, parcel, change.was, change.becomes, picture, from, parcel.id in ids, contentShift)
            }
        }
        // The arrivals are drawn last, over the card that takes their place.
        taking.sortBy { it.lifted }
        for (flight in taking) places.forget(flight.id)
        flightJob?.cancel()
        endFlights()
        val round = ++flightRound
        val progress = Animatable(0f)
        flightProgress = progress
        flights = taking
        move(ListChange(releasing = true))
        hold = hold.release()
        if (taking.isEmpty()) return
        flightJob = scope.launch {
            // The list lays its new cards out; one that stays unplaced is beyond the screen, and its picture flies out.
            for (attempt in 0 until PLACE_ATTEMPTS) {
                delay(PLACE_WAIT)
                if (taking.all { places.place(it.id) != null }) break
            }
            if (round != flightRound) return@launch
            val since = contentShift
            for (flight in taking) {
                val from = flight.from
                // Measured as the list now stands, told as it stood when the flight began.
                flight.to = places.place(flight.id)?.let { it.shifted(-(since - flight.shift) / places.density) }
                    ?: DeliveryCardPlace(
                        CoreRect(from.frame.minX, max(from.frame.maxY, visible?.maxY ?: 0.0) + 40, from.frame.width, min(from.frame.height, 102.0)),
                        min(from.title, 50.0),
                    )
            }
            progress.animateTo(1f, Motion.spring(FLIGHT_DURATION, FLIGHT_BOUNCE))
            if (round == flightRound) endFlights()
        }
    }

    /** `sawArrival()`: the reader saw a parcel arrive, the moment to ask for a rating once its card has landed. */
    private fun sawArrival() {
        if (source.reviewPrompt.isDue(now(), calm = source.reviewSettled.value)) reviewDue = true
    }

    /** The flights end, and the pictures they drew go. */
    private fun endFlights() {
        val ended = flights
        if (ended.isEmpty()) return
        flights = emptyList()
        graphics?.let { graphics -> ended.forEach { graphics.releaseGraphicsLayer(it.picture) } }
    }

    /**
     * The list has gone (`.onDisappear { flights = [] }`), or taken another size or another place than the flights
     * measured: its cards in flight are at their places already.
     */
    fun dropFlights() {
        if (flights.isEmpty() && flightJob?.isActive != true) return
        flightRound++
        flightJob?.cancel()
        flightJob = null
        endFlights()
    }

    /** Whether the parcel's card is in flight to its place, where it stays unseen until it lands. */
    fun flies(parcelId: UUID): Boolean = flights.any { it.id == parcelId }

    /**
     * How far the list's content has moved down since the list was made, in pixels: scrolled by a finger or a throw,
     * pulled, and pushed down by the gap held open as it refreshes and the room for the seal's grown words. The iPhone
     * flies its cards in the scroll content's space, which moves with all of these; here a flight is drawn over the
     * list, moved by as much as this has changed since it began. The list's own scrolls (to its top, to a card) end the
     * flights first.
     */
    val contentShift: Float get() = listPull.scrolled + listPull.shown + listPull.room.value

    fun openArchive(open: Boolean) {
        if (open == archiveOpen) return
        archiveOpen = open
        if (open) source.action("archive-open")
    }

    /**
     * Add, open over the window (`showingAdd`), kept with the window ([rememberForLaunch]) as the iPhone's `@State` is
     * through a rotation: each opening its own request, with the text it opens with ([AddRequest]).
     */
    var addition: AddRequest?
        get() = prompts.adding.value?.let(AddRequest::from)
        private set(value) {
            prompts.adding.value = value?.saved
        }

    /** Add has closed and is still on its way down: the list's keys and TalkBack come back once it has gone. */
    var additionClosing: Boolean by mutableStateOf(false)
        private set

    /** The parcel Add added while the window was in front (`addedParcelID`), which the list shows once Add has gone. */
    private var addedParcel: UUID? = null

    /** The card the list brings to its middle once Add has gone (`revealParcelID`). */
    var revealParcel: UUID? by mutableStateOf(null)

    /**
     * The reveal of [revealParcel] waits 500 ms first (`Task.sleep(for: .milliseconds(500))`): a parcel kept from its
     * link while something stood over the list, which the list comes back from first. Read once as the reveal starts.
     */
    var revealWaits: Boolean = false

    /**
     * The card whose arrival plays once the list has brought it to its middle (`parcelBurstID`): it wobbles and little
     * parcels fly out of its stamp ([ArrivalCelebration]), with a tap of success as it starts.
     */
    var parcelBurst: UUID? by mutableStateOf(null)

    /** The window is in front (`scenePhase == .active`): only then is a parcel added shown on the list. */
    var inFront: Boolean = true

    /**
     * The reveal's scroll has ended (its `completion`), or it needed none: the card's arrival plays, if the card is still
     * the one revealed and the window still in front.
     */
    fun revealed(parcelId: UUID) {
        if (revealParcel != parcelId || !inFront) return
        parcelBurst = parcelId
        revealParcel = null
    }

    /** The arrival on the card of `parcelId` is over (`if parcelBurstID == id { parcelBurstID = nil }`), if still its own. */
    fun burstFinished(parcelId: UUID) {
        if (parcelBurst == parcelId) parcelBurst = null
    }

    /**
     * `revealParcelID = nil; parcelBurstID = nil`: Add, the account or the filters opening, a screen the navigation
     * shows, a drag of the list and the window leaving the front end the reveal and the arrival.
     */
    fun endArrival() {
        revealParcel = null
        revealWaits = false
        parcelBurst = null
    }

    /**
     * Someone signed in over the deliveries: `navigation = DeliveriesNavigation(); addedParcelID = nil;
     * revealParcelID = nil; parcelBurstID = nil`. Where a guest signed in from one of Add's other ways, Settings opens on
     * its page ([openWay]).
     */
    fun signedIn() {
        navigator.reset()
        addedParcel = null
        endArrival()
        openPageAfterSignIn()
    }

    /** A search or a filter was for the deliveries that went: those that come start whole, as the iPhone's and the web's do. */
    fun readerChanged() {
        clearFilters(quietly = true)
        if (showingSearch) closeSearch()
    }

    /**
     * The demo or an account was left for this device's own parcels: a page open on one that isn't among them would say
     * that it is gone (`navigation = DeliveriesNavigation()`). One a link just opened among them stays.
     */
    fun leftByReader() {
        val shown = navigator.navigation.shown ?: return
        if (source.parcels.value.none { it.id == shown }) navigator.reset()
    }

    /**
     * The window has left the front (`scenePhase != .active`): `addedParcelID = nil` too, so that the card Add added
     * isn't brought to the middle once Add has gone, even where the window is back in front by then.
     */
    fun leftFront() {
        addedParcel = null
        endArrival()
    }

    /** What the clipboard holds as text, read as the reader asks for it (`Clipboard.string`); the composition's. */
    var readClipboard: () -> String? = { null }

    /**
     * `sharedDraft = nil; showingAdd = true`: the + button, the empty list's Add and Ctrl or Meta with N open Add empty.
     * TalkBack goes back to the button that opened it, [focus], once Add has gone, as UIKit returns it to what presented.
     */
    fun add(focus: AccessibilityFocus? = null) = add(FirstParcelRequest.Type, focus)

    /**
     * What another app shared (`consumeSharedDraft()`'s `sharedDraft = draft; showingAdd = true`): Add opens with its
     * name and its whole text (all a share brings, [ParcelAddition.tracking]), as the iPhone's `init(draft:)`; Add
     * already open takes them in place of what it holds, as a paste does (`fill(_:)`, [AddRequest.fill]), once it is
     * not saving. Add open for an order that still waits for its number asks first which parcel it is for ([arriving]).
     * Of several, the first goes in, or waits so, and Add opens again with each of the others as it closes ([waiting]).
     * All wait for an Add on its way down, which may hold one that arrived as it saved ([addClosed]).
     * Text from a link to a number on the site ([trackLink]) is counted shown in Add (`track-link-shown`), and Add's
     * save then counted too ([saveAddition]).
     */
    fun addSharedDrafts(drafts: List<SharedParcelDraft>, trackLink: Boolean = false) {
        val open = addition
        val before = arriving ?: open?.takeIf { it.fill != null }
        val known = (listOfNotNull(before) + waiting).map { it.draft }
        val arrived = drafts.map {
            AddRequest(UUID.randomUUID(), ParcelAddition.tracking(it.trackingInput), label = ParcelAddition.label(it.label), trackLink = trackLink)
        }.filter { it.draft !in known }
        if (arrived.isEmpty()) return
        // One that waits for Add to be done keeps its place.
        if (before != null || (open == null && additionClosing)) {
            waiting = waiting + arrived
            return
        }
        val first = arrived.first()
        waiting = arrived.drop(1) + waiting
        when {
            open == null -> open(first, focus = null)
            shownOrder(order(open)) != null -> {
                arriving = first
                return
            }
            else -> fill(open, first)
        }
        if (trackLink) source.action("track-link-shown", spot = TRACK_LINK_SPOT)
    }

    private fun fill(open: AddRequest, arrived: AddRequest) {
        addition = open.copy(draft = arrived.draft, label = arrived.label, fill = arrived.id, trackLink = arrived.trackLink)
    }

    /**
     * A number shared or linked while Add was open for an order, until the reader says which parcel it is for
     * ([answerArriving]). It waits while Add saves.
     */
    var arriving: AddRequest?
        get() = prompts.arriving.value?.let(AddRequest::from)
        private set(value) {
            prompts.arriving.value = value?.saved
        }

    /** Those that arrived behind one that waits for Add, each for an Add of its own once Add closes ([addWaiting]). */
    private var waiting: List<AddRequest>
        get() = prompts.waiting.value.map(AddRequest::from)
        set(value) {
            prompts.waiting.value = value.map { it.saved }
        }

    /** Opens Add with the next number that arrived while it was open, once nothing else is over the list. */
    fun addWaiting(): Boolean {
        if (addition != null || additionClosing || showingAccount) return false
        val next = waiting.firstOrNull() ?: return false
        waiting = waiting.drop(1)
        open(next, focus = null)
        if (next.trackLink) source.action("track-link-shown", spot = TRACK_LINK_SPOT)
        return true
    }

    /** The order Add gives its number to: none once it took the first of several numbers and a later one failed. */
    fun order(request: AddRequest): UUID? = request.order.takeIf { source.pageWork.beganWith(request.id) == null }

    /** Fills Add with the number that arrived: the order's own, or another parcel's, for which Add starts afresh. */
    fun answerArriving(forOrder: Boolean) {
        val arrived = arriving ?: return
        val open = addition ?: return
        arriving = null
        if (forOrder) {
            fill(open, arrived)
        } else {
            source.pageWork.forget(open.id)
            addition = arrived
        }
        if (arrived.trackLink) source.action("track-link-shown", spot = TRACK_LINK_SPOT)
    }

    /**
     * `consumeSharedDraft()`: what another app shared opens Add over the list it reveals the new parcel on, with
     * nothing else over it, as a shared parcel link opens its parcel: what [showList] closes closes but Add, which,
     * already up, takes the draft ([addSharedDrafts]).
     */
    fun receiveSharedDrafts(drafts: List<SharedParcelDraft>) {
        if (drafts.isEmpty()) return
        closeCovers(keepAdd = true)
        if (!listShown) navigator.pop(emptyList())
        addSharedDrafts(drafts)
    }

    /**
     * `consumeTrackLink()`: a link to a number on the site, counted shown in Add, the app's own link to Add, uncounted,
     * or the shortcut on the app's icon opens Add as what another app shared does ([receiveSharedDrafts]). One that
     * brings no number leaves Add already up as it is, a number typed in it included.
     */
    fun receiveAdd(add: AddLink) {
        if (add.trackingInput.isEmpty() && addition != null) return
        closeCovers(keepAdd = true)
        if (!listShown) navigator.pop(emptyList())
        addSharedDrafts(listOf(SharedParcelDraft(trackingInput = add.trackingInput)), trackLink = add.trackLink)
    }

    /**
     * `trackSuggested(_:label:)`: the number a mistyped parcel's note suggests opens Add under that parcel's name, over
     * the list it reveals the new parcel on.
     */
    fun trackSuggested(number: String, label: String) {
        source.action("parcel-track-suggested")
        showList()
        addSharedDrafts(listOf(SharedParcelDraft(label = label, trackingInput = number)))
    }

    /**
     * Add has taken the text and the name it opened with, or was filled with while it was up ([AddRequest.fill]): its
     * form keeps them from then on, the window doesn't keep them twice, and a window made again doesn't fill it again.
     */
    fun taken(request: AddRequest) {
        val open = addition
        if (open != null && open.id == request.id && open.fill == request.fill) addition = open.copy(draft = null, label = "", fill = null)
    }

    /** The account's sheet is open over the window (`showingAccount`, [com.plhery.peekdeliverytracker.ui.settings.AccountSheetHost]). */
    override val showingAccount: Boolean get() = views.showingAccount.value

    /**
     * `showingAccount = true`, from the account button: Settings opens over the window, counted as the `account` screen,
     * and the arrival of a card just added ends (`revealParcelID = nil; parcelBurstID = nil`). It opens afresh, as the
     * iPhone's view comes with new state: what an earlier one asked for and didn't see end is forgotten.
     */
    fun account() {
        if (showingAccount) return
        source.pageWork.forget(SETTINGS_PAGE)
        source.pageWork.forget(DELIVERY_UPDATES_PAGE)
        views.showingAccount.value = true
        settleSheets()
        endArrival()
        source.view("account")
    }

    override var shopAsk by mutableStateOf<ShopAsk?>(null)
        private set

    override fun tookShopAsk() {
        shopAsk = null
    }

    /**
     * A parcel's page's way back to the shop's [site] whose reading stopped: Settings opens on Import from shops, which
     * begins the sign-in again, the check ([checking]) or the connection, as the site's own button there does. Its
     * good read clears the pause, and with it the page's notice.
     */
    fun shopSignIn(site: String, checking: Boolean) {
        shopAsk = ShopSiteAsk(site, checking)
        account()
    }

    /**
     * Add's offer of Import from shops for the [shop] a number belongs to: Add closes, and Settings opens on Import from
     * shops with the shop's page over it, to connect it, or its screen of sites where one is connected here.
     */
    fun importFrom(shop: String) {
        closeAdd()
        shopAsk = ShopOpenAsk(shop)
        account()
    }

    override var pageAsk by mutableStateOf<String?>(null)
        private set

    override fun tookPageAsk() {
        pageAsk = null
    }

    /** The page of Add's other ways a guest signs in for, opened once signed in ([signedIn]). */
    private var pageAfterSignIn: String? by views.pageAfterSignIn

    private fun openPageAfterSignIn() {
        pageAsk = pageAfterSignIn ?: return
        pageAfterSignIn = null
        account()
    }

    /**
     * One of Add's other ways pressed ([AddWaysRow]): Add closes, and Settings opens on the [way]'s page, as Add's offer
     * of Import from shops opens it ([importFrom]). A guest's Emails and ChatGPT need an account: the sign-in comes first,
     * over the list, and its page opens once signed in. Counted as [name], `add-ways-open` from Add or `welcome-ways-open`
     * from the first open ([FirstOpen.askWay]), by way, and by what it did (`page` or `sign-in`).
     */
    fun openWay(way: AddWay, name: String = "add-ways-open") {
        val signIn = way.needsAccount && source.session.value == AuthenticationState.Welcome
        source.action(name, reason = way.reason, spot = if (signIn) "sign-in" else "page")
        closeAdd()
        if (signIn) {
            pageAfterSignIn = way.page
            source.askToSignIn(UnlockReason.Account)
        } else {
            pageAsk = way.page
            account()
        }
    }

    /**
     * No sign-in sheet is up. Where nobody signed in, the page a guest was to sign in for won't open later on its own;
     * where someone did while the window was being made again, it opens now.
     */
    fun unlockClosed() {
        if (source.session.value is AuthenticationState.SignedIn) openPageAfterSignIn() else pageAfterSignIn = null
    }

    /** `showingAccount = false`: Settings closes, its Close, a drag, the back or what it did; the list is counted again. */
    override fun closeAccount() {
        if (!showingAccount) return
        views.showingAccount.value = false
        settleSheets()
        source.view("deliveries")
    }

    /**
     * The empty list's Paste (`onAdd(.paste(Clipboard.string ?? ""))`, which counts nothing, unlike the welcome's):
     * Add opens with what the clipboard holds, empty where it holds no text; TalkBack goes back to it ([focus]) once Add
     * has gone.
     */
    fun pasteFirst(focus: AccessibilityFocus? = null) {
        if (addition != null) return
        add(FirstParcelRequest.Paste(readClipboard().orEmpty()), focus)
    }

    /**
     * `add(_:)`: Add opens, with pasted or dropped text as its draft, cut to what Add takes in, or on the camera for a
     * scan (`scanning = request == .scan`); TalkBack goes back to [focus] once it has gone.
     */
    fun add(request: FirstParcelRequest, focus: AccessibilityFocus? = null) {
        if (addition != null) return
        val draft = (request as? FirstParcelRequest.Paste)?.draft
        open(AddRequest(UUID.randomUUID(), draft, scanning = request == FirstParcelRequest.Scan), focus)
    }

    private fun open(request: AddRequest, focus: AccessibilityFocus?) {
        additionClosing = false
        addedParcel = null
        endArrival()
        returnFocus = focus
        addition = request
        source.view("add-parcel")
    }

    /**
     * Text or a link dropped on the list or on the + (`addDropped(_:)`): Add opens with it, as a paste does. False, and
     * nothing opens, where it holds no number, or while Add is up, as the iPhone's list under it takes no drop.
     */
    fun addDropped(items: List<String>): Boolean {
        if (addition != null) return false
        val request = FirstParcelRequest.drop(items, identities?.catalog ?: CarrierCatalog.shared, ParcelLookupCountry.hint(Device.region())) ?: return false
        add(request)
        return true
    }

    /**
     * Add's `save()` for `request`: `form`'s number, named `label`, with its carrier (the one suggested once its field is
     * filled in, [ParcelAddition.sentCarrier]), the link, the postcode or the delivery address it needs,
     * the postcode's country, the phone digits its carrier asks for and the country picked to look it up for, goes to
     * the store, in the app's scope while Add waits, which a window made again still hears of ([PageWork.add], by the
     * request's id). Where a link to a number on the site gave Add its text, as it opened or since, the save is counted
     * once it is done (`track-link-add`).
     */
    fun saveAddition(request: AddRequest, form: ParcelAddition, label: String) {
        if (!form.canSave || addition?.id != request.id) return
        val trackLink = addition?.trackLink == true
        val order = order(request)
        source.pageWork.add(request.id, source.scope, source::errorMessage) {
            val parcel = source.add(
                form.parsed.trackingNumber, label, form.sentCarrier, form.sentTrackingUrl, form.sentPostcode, form.sentPostcodeCountry,
                form.sentPhoneDigits, form.pickedLookupCountry, order, form.carrierFrom, asTyped = form.parsed.unrecognized,
                deliveryAddress = form.sentDeliveryAddress,
            )
            // That one went with a parcel, never the number itself.
            if (form.sentDeliveryAddress != null) source.action(HOUSE_NUMBER_GIVEN, spot = "add")
            if (form.parsed.unrecognized) source.action("parcel-add-unrecognized")
            if (form.several.isNotEmpty()) {
                source.action("add-several-add", DeliveryAnalytics.Outcome.Success, reason = if (form.textPast.isEmpty()) "one" else "more")
            }
            if (trackLink) source.action("track-link-add", spot = TRACK_LINK_SPOT)
            order?.let(::numbered)
            parcel.id
        }
    }

    /** The order became a parcel: its card goes, and the orders are read again. */
    private fun numbered(order: UUID) {
        source.scope.launch { source.parcelOrders.numbered(source.session.value.ordersOwner, order) }
        leaveAwaited(order)
    }

    /**
     * Add's `addTogether()` for `request`: the numbers picked of the several in `form`, one after the other, all named
     * `label`, the first of them for the order Add was opened for ([PageWork.addTogether]). Where one fails, as at the
     * day's limit, it says how many were added and why it stopped, with the number where that is what was refused.
     */
    fun addTogether(request: AddRequest, form: ParcelAddition, label: String) {
        val several = form.several
        val numbers = form.picked
        if (numbers.size < 2 || addition?.id != request.id) return
        val work = source.pageWork
        val trackLink = addition?.trackLink == true
        val order = order(request)
        val reason = if (numbers.size == several.size) "all" else "some"
        val total = form.choice.addedCount(several) + numbers.size
        val message = { error: Throwable, number: NumberInText? ->
            source.action("add-several-add", DeliveryAnalytics.Outcome.Error, reason = reason)
            val why = source.errorMessage(error)
            val message = if (number == null || (error as? DeliveryApiError)?.refusesNumber != true) {
                why
            } else {
                text("add.several.refused", mapOf("number" to CarrierCatalog.format(number.match.trackingNumber, number.match.carrier), "message" to why))
            }
            val added = work.several(request.id).addedCount(several)
            if (added == 0) message else text("add.several.stopped", mapOf("count" to added, "total" to total, "message" to message))
        }
        val done = {
            source.action("add-several-add", DeliveryAnalytics.Outcome.Success, reason = if (form.textPast.isEmpty()) reason else "more")
            if (trackLink) source.action("track-link-add", spot = TRACK_LINK_SPOT)
        }
        work.addTogether(request.id, numbers, source.scope, message, done) { number, first ->
            val one = form.catalog.oneOfSeveral(number, source.givenPostcodes, form.region)
            val parcel = source.add(
                one.trackingNumber, label, one.carrier, one.trackingUrl, one.postcode, one.postcodeCountry,
                order = order.takeIf { first }, carrierFrom = one.carrierFrom,
            )
            if (first) order?.let(::numbered)
            parcel.id
        }
    }

    /**
     * An order's "Add tracking number": Add opens titled so, its name filled in, and gives the order its number, which
     * turns it into a parcel. TalkBack goes back to [focus] once Add has gone.
     */
    fun addNumber(order: ParcelOrder, focus: AccessibilityFocus? = null, draft: String? = null) {
        if (addition != null) return
        open(AddRequest(UUID.randomUUID(), draft = draft, label = order.label, order = order.id), focus)
    }

    /**
     * An order's or a shop wait's card: its page opens as a parcel's does, out of the card; with [number], the order's
     * page opens with its number's field focused (the card's "Add number"). TalkBack goes back to [focus] as it closes.
     */
    fun openAwaited(id: UUID, focus: AccessibilityFocus? = null, number: Boolean = false) {
        if (modal) return
        focusNumber = if (number) id else null
        navigator.open(id)
    }

    /** The order whose page opens with its number's field focused, until the page has taken it ([numberFocused]). */
    var focusNumber: UUID? by mutableStateOf(null)
        private set

    fun numberFocused(id: UUID) {
        if (focusNumber == id) focusNumber = null
    }

    /** The order's page writes its note in place, from the note's pen or the ••• menu's "Add a note" ([OrderDraft.note]). */
    fun writeOrderNote(pageId: UUID) {
        val order = shownOrder(pageId) ?: return
        source.orderDrafts.of(order.id).writeNote(order.note)
    }

    /** The account's order with [id], as the list shows it now; none for anyone else's. */
    fun shownOrder(id: UUID?): ParcelOrder? =
        id?.let { source.parcelOrders.orders(source.session.value.ordersOwner).firstOrNull { order -> order.id == it } }

    /** The shop's wait with [id], as the list shows it now. */
    fun shownWait(id: UUID?): ShopWait? =
        id?.let { source.shopWaits.waits(ShopWaitsOwner.of(source.session.value)).firstOrNull { wait -> wait.id == it } }

    /**
     * The screen to count for the navigation's [screen]: a page opened as a parcel's counts as its own when it is an
     * order's (`order`) or a shop wait's (`shop-wait`).
     */
    fun countedScreen(screen: String): String = if (screen == "parcel") awaitedScreen() ?: screen else screen

    /** The screen of the order's or the shop wait's page someone opened; none over a parcel's page or the list. */
    private fun awaitedScreen(): String? {
        val chosen = navigator.navigation.chosen
        return when {
            shownOrder(chosen) != null -> "order"
            shownWait(chosen) != null -> "shop-wait"
            else -> null
        }
    }

    /**
     * The order's page leaves, removed or turned into a parcel: over the list it goes back into its card, beside it the
     * next card shows in its place ([leaveShown]). What was being typed for the order goes, wherever its page is.
     */
    fun leaveAwaited(id: UUID) {
        source.orderDrafts.forget(id)
        if (navigator.navigation.shown != id) return
        pageMenu = null
        leaveShown(rows)
    }

    /** The order's page's name, tapped, or its ••• menu's "Edit name": the rename alert asks for its new name. */
    fun renameOrderOnPage(pageId: UUID, focus: AccessibilityFocus?) {
        if (modal) return
        val order = shownOrder(pageId) ?: return
        returnFocus = focus
        renameText = order.label
        renamingParcel = null
        renaming = RenameRequest(order.id, pageId)
    }

    /**
     * The order's page's "Your note", saved: its name kept, [note] its note, none once empty. While it saves the page
     * waits; once saved, the note is no longer being written; once failed, the page says why ([PageWork.failure]).
     */
    fun saveOrderNote(pageId: UUID, note: String) {
        val order = shownOrder(pageId) ?: return
        val owner = source.session.value.ordersOwner ?: return
        val draft = source.orderDrafts.of(order.id)
        source.pageWork.run(pageId, source.scope, ::changeFailure) {
            source.parcelOrders.change(owner, order.id, order.label, note.trim().ifEmpty { null })
            draft.noteSaved(note)
        }
    }

    /**
     * The order page's ••• "Archive order": once archived, the page closes and the toast offers its Undo, as a parcel's
     * page does; a failure is said on the page.
     */
    fun archiveOrderOnPage(pageId: UUID) {
        if (navigator.navigation.shown != pageId) return
        val order = shownOrder(pageId)?.takeUnless { it.isArchived } ?: return
        source.pageWork.run(pageId, source.scope, { changeFailure(it, "order.archiveFailed") }, cards = rows) { saveOrderArchive(order) }
    }

    /**
     * The archived order page's ••• "Restore order": once restored, the page closes and the order is back on the list; a
     * failure, a full account's among them, is said on the page.
     */
    fun restoreOrderOnPage(pageId: UUID) {
        if (navigator.navigation.shown != pageId) return
        val order = shownOrder(pageId)?.takeIf { it.isArchived } ?: return
        val owner = source.session.value.ordersOwner ?: return
        source.pageWork.run(pageId, source.scope, { changeFailure(it, "order.restoreFailed") }, cards = rows) {
            source.parcelOrders.restore(owner, order.id)
            announce(text("app.restoredAnnouncement", mapOf("name" to order.label)))
        }
    }

    /**
     * The order page's ••• "Delete permanently": asks first, as a parcel's page does, the question standing off the •••;
     * TalkBack goes back to `focus` once it has closed.
     */
    fun deleteOrderOnPage(pageId: UUID, focus: AccessibilityFocus?) {
        if (modal || pageWorking(pageId)) return
        val order = shownOrder(pageId) ?: return
        returnFocus = focus
        deleting = DeleteRequest(order.id, pageId)
    }

    /** The shop wait page's "Stop waiting", or "Remove" once it ran out: the wait goes at once, and its page closes. */
    fun stopWaitingOnPage(pageId: UUID) {
        source.stopWaiting(pageId)
        leaveAwaited(pageId)
    }

    /**
     * The order page's Add, with the number's field holding [text]: where the Add sheet would save it as it stands
     * ([OrderNumber.direct]), it goes straight to the order (`POST /api/orders/{id}/number`) while the page waits, and once
     * added the page closes and the parcel arrives on the list as after an Add; a refusal is said on the page and the order
     * stays. Where Add needs more, the Add sheet opens for the order with the text filled in.
     */
    fun addOrderNumber(pageId: UUID, text: String, demo: Boolean, region: String?, lookupCountry: String?, focus: AccessibilityFocus?) {
        val order = shownOrder(pageId) ?: return
        val catalog = identities?.catalog ?: CarrierCatalog.shared
        val addition = OrderNumber.direct(text, catalog, demo, region, lookupCountry)
        if (addition == null) {
            addNumber(order, focus, draft = text)
            return
        }
        val message = { error: Throwable ->
            if (error is DeliveryApiError.DuplicateTracking) localizer?.text("add.alreadyExists") ?: source.errorMessage(error) else source.errorMessage(error)
        }
        source.pageWork.run(pageId, source.scope, message) {
            val parcel = source.add(
                addition.parsed.trackingNumber, order.label, addition.sentCarrier, addition.sentTrackingUrl, addition.sentPostcode,
                addition.sentPostcodeCountry, addition.sentPhoneDigits, addition.pickedLookupCountry, order.id,
                // A number added as it stands: its shape named the carrier.
                if (addition.sentCarrier == CarrierId.Unknown) CreatePackageRequestCarrierFrom.None else CreatePackageRequestCarrierFrom.Format,
            )
            source.scope.launch { source.parcelOrders.numbered(source.session.value.ordersOwner, order.id) }
            leaveAwaited(pageId)
            if (inFront) {
                if (layout.visible.none { it.id == parcel.id }) clearFilters(quietly = true)
                revealWaits = true
                revealParcel = parcel.id
            }
        }
    }

    /**
     * Why a change of an order's, or a parcel's restore, failed: in the app's words for what the server said where it has
     * some, else `fallback`'s, "Couldn't save this order".
     */
    private fun changeFailure(error: Throwable, fallback: String = "order.failed"): String =
        localizer?.errorMessage(error, fallback) ?: source.errorMessage(error)

    /**
     * Add's "Add without a number" (the web's `onKeepOrder`): the account keeps an order named by the trimmed `label`,
     * while Add waits as it does for a save; once kept, its card is on the list and Add closes. Once failed, why.
     */
    fun keepOrder(request: AddRequest, label: String) {
        if (addition?.id != request.id) return
        source.pageWork.run(request.id, source.scope, { error -> localizer?.errorMessage(error, "order.failed") ?: source.errorMessage(error) }) {
            val kept = source.keepOrder(label.trim())
            if (addition?.id == request.id) {
                // The order just kept shows, as a parcel just added does.
                if (!kept.shows(query, statusFilter, carrierFilter)) clearFilters(quietly = true)
                closeAdd()
            }
        }
    }

    /**
     * Add's "Wait for H&M" (the web's `waitForShop` submit): the account waits for the shop links in `text`, named by
     * the trimmed `label`, while Add waits as it does for a save; once kept, its card is on the list and Add closes.
     * Once failed, why, as a save's failure.
     */
    fun waitForShop(request: AddRequest, text: String, label: String) {
        if (addition?.id != request.id) return
        source.pageWork.run(request.id, source.scope, source::errorMessage) {
            val kept = source.waitForShop(text, label.trim())
            if (addition?.id == request.id) {
                // The wait just kept shows too, or the order its link gave in its place.
                val orders = source.parcelOrders.orders(source.session.value.ordersOwner)
                val shown = (listedOrders(orders) + archivedOrders(orders)).map { it.id } + shownWaits(shopWaitsShown()).map { it.id }
                if (!shown.containsAll(kept)) clearFilters(quietly = true)
                closeAdd()
            }
        }
    }

    /** `onAdded`: the parcel Add with `request` added, kept to show on the list only while the window is in front. */
    fun added(request: AddRequest, parcelId: UUID) {
        if (addition?.id == request.id && inFront) addedParcel = parcelId
    }

    /**
     * Its close button, Escape, the back, or its parcel saved (`dismiss()`): Add closes, and goes down. Over an order's
     * page, which Add opened from, that page is counted again.
     */
    fun closeAdd() {
        if (addition == null) return
        addition = null
        additionClosing = true
        source.view(awaitedScreen() ?: "deliveries")
    }

    /**
     * `receive(.added)`: a parcel kept or followed from its link's sheet arrives as one just added. Add, the account, the
     * filters, a card's menu and what it opened close (`prompts = CardPrompts()`), a parcel open over the list goes back
     * to it, the list says "link.added" and tells TalkBack, and, while the window is in front, brings the card to its
     * middle, clearing a search or filters that would hide it: 500 ms later where any of those stood over the list
     * (`elsewhere`), once it is back rather than under what closes ([revealWaits]). A page beside the list keeps what it
     * has open.
     */
    fun linkAdded(parcelId: UUID?) {
        val elsewhere = !listShown || showingFilters || modal
        closeCovers(keepPage = listShown)
        if (!listShown) navigator.pop(emptyList())
        show(text("link.added"))
        if (parcelId == null || !inFront) return
        if (layout.visible.none { it.id == parcelId }) clearFilters(quietly = true)
        revealWaits = elsewhere
        revealParcel = parcelId
    }

    /** A row of a shop's screen in Settings: Settings closes, and its parcel's or order's page opens ([show]). */
    override fun openShopParcel(id: UUID) = show(id)

    /**
     * "Open existing" (`dismiss(); onOpenParcel(id)`, the list's `show(_:)`): Add closes, and the parcel opens. The
     * numbers that wait for Add come after it.
     */
    fun openExisting(parcelId: UUID) {
        val next = waiting
        show(parcelId)
        waiting = next
    }

    /**
     * `show(_:)`: a parcel asked for from outside the list, by a notification, a link or Add's "Open existing", opens on
     * the deliveries with nothing left over them ([putAway]), its own page's sheet included where it is the parcel open
     * already. TalkBack goes on to the page.
     */
    fun show(parcelId: UUID) {
        closeCovers()
        returnFocus = null
        navigator.open(parcelId)
    }

    /**
     * `showList()`: the list, as the list widget opens it, with nothing left over it: what [show] closes closes, and a
     * parcel open over the list goes back to it. Beside a parcel, it is in view already.
     */
    fun showList() {
        closeCovers()
        if (!listShown) navigator.pop(emptyList())
    }

    /**
     * `putAway()`: closes what the deliveries have open over the list or over a parcel's page, a sheet with something
     * typed in it included: what was asked for from outside shows, on another tab too ([PutAwayWithTab]), and nothing
     * comes back over it.
     */
    fun putAway() = closeCovers()

    /**
     * Add (but where it is to stay, [keepAdd]) with the number that arrived for it, the account, the filters, a card's
     * menu and what it opened close; and, unless the page keeps them ([keepPage]), its own menu and what it opened, and
     * what stands over the page itself (its map, a photo of its note, its question's sheet, Peek AI's).
     */
    private fun closeCovers(keepAdd: Boolean = false, keepPage: Boolean = false) {
        if (!keepAdd) {
            closeAdd()
            // A tab left at once never hears that Add has gone ([addClosed]).
            arriving = null
            waiting = emptyList()
        }
        closeAccount()
        showingFilters = false
        menu = null
        if (!keepPage || deleting?.pageId == null) deleting = null
        if (!keepPage || renaming?.pageId == null) cancelRename()
        if (!keepPage || sharing?.pageId == null) closeShare()
        if (!keepPage || carrierEditor?.pageId == null) closeCarrierEditor()
        if (!keepPage || noting?.pageId == null) closeNote()
        if (keepPage) return
        pageMenu = null
        noteFileMenu = null
        closeCarrierPicker()
        closeAlerts()
        // What a camera or a chooser in front brings back has no sheet to join any more.
        noteAway = null
        noteAsked = null
        source.notes.viewing = null
        mapCover = null
        navigator.navigation.shown?.let { source.feedbacks.of(it)?.dismissWords() }
        peekAiOpened.value = null
    }

    /**
     * `addClosed()`, once Add has gone (`request`'s): the card it added comes to the list's middle, the search and
     * filters that would hide it cleared, while the window is in front. A draft shared while it saved, or behind another,
     * opens Add again instead.
     */
    fun addClosed(request: AddRequest?) {
        if (addition != null) return
        additionClosing = false
        request?.let { source.pageWork.forget(it.id) }
        // The order was being given its number as another arrived: Add opens again with that one.
        val arrived = arriving
        arriving = null
        if (arrived != null && addedParcel != null) {
            open(arrived, focus = null)
            if (arrived.trackLink) source.action("track-link-shown", spot = TRACK_LINK_SPOT)
            return
        }
        // What another app shared while Add saved, which waited for it to go, opens Add again.
        if (request?.fill != null) {
            open(AddRequest(UUID.randomUUID(), request.draft, label = request.label, trackLink = request.trackLink), focus = null)
            return
        }
        if (addWaiting()) return
        val parcelId = addedParcel ?: return
        addedParcel = null
        if (!inFront) return
        // The card comes into view without a word, so TalkBack hears that it was added.
        announce(text("link.added"))
        if (layout.visible.none { it.id == parcelId }) clearFilters(quietly = true)
        revealWaits = false
        revealParcel = parcelId
    }

    /**
     * Whether the sample parcel Pip holds has been opened (`sample`), kept with the window: its page shows it until the
     * app is closed, as the iPhone keeps it once made.
     */
    private var sampleShown: Boolean by sampleShownState
    private var sampleParcel: Parcel? = null

    /** Opens the sample parcel Pip holds out of the empty deliveries (`FirstOpenJourney.delivered`). */
    fun openSample() {
        sampleShown = true
        navigator.open(FirstOpenJourney.parcelId)
    }

    /** Whether the first open stands over the tabs (`showsFirstOpen`), the shell's ([FirstOpen.shown]). */
    val firstOpenShown: Boolean get() = firstOpen.shown

    /**
     * Whether the first open shows its sample parcel's page, in a stack of its own over it (`showingSample`), kept with
     * the window. Its picture zooms into the page with [firstOpenZoom].
     */
    val firstSampleShown: Boolean get() = firstOpen.sampleShown

    /** The zoom from the first open's picture to its sample parcel's page, in the first open's own stack. */
    val firstOpenZoom: ZoomTransition get() = firstOpen.zoom

    /**
     * The first open's picture opens its parcel's page (`openSample()`), picked up, made up anew as it opens, over the
     * first open rather than in the deliveries' stack. The page keeps it on its way back.
     */
    fun openFirstSample() {
        if (firstSampleShown) return
        sampleParcel = null
        sampleShown = true
        firstOpen.sampleShown = true
    }

    /** The first open's sample page goes back into its picture. */
    fun closeFirstSample() {
        firstOpen.sampleShown = false
    }

    /**
     * The sample parcel, for the page with `parcelId` (ParcelListView's `page(_:)`): made up as it was first asked for,
     * its scans in the hours before then; none for any other page, or before it was opened, there or from the first
     * open.
     */
    fun sample(parcelId: UUID): Parcel? {
        if (parcelId != FirstOpenJourney.parcelId || !sampleShown) return null
        val localizer = localizer ?: return null
        return sampleParcel ?: FirstOpenJourney.delivered(localizer, now()).also { sampleParcel = it }
    }

    /**
     * The parcel the page with `parcelId` shows (ParcelDetailView's `parcel`): the sample, else the parcel in `parcels`
     * with that id, or that had it before its carrier changed (`originalPackageID`), or the one it was merged into as the
     * same parcel (`mergedPackageID`).
     */
    fun pageParcel(parcelId: UUID, parcels: List<Parcel>): Parcel? =
        sample(parcelId) ?: parcels.firstOrNull { it.answersTo(parcelId) }

    /**
     * The parcel of the deliveries the page with `parcelId` acts on, its ••• menu and its keys (ParcelDetailView's
     * `if let parcel, sample == nil`): none for the sample, nor for a parcel gone.
     */
    fun menuParcel(parcelId: UUID?, parcels: List<Parcel> = source.parcels.value): Parcel? =
        parcelId?.takeIf { sample(it) == null }?.let { pageParcel(it, parcels) }

    /** The app's words, in its language: the composition hands them in. */
    var localizer: Localizer? = null

    private fun text(key: String, variables: Map<String, Any> = emptyMap()): String =
        localizer?.text(key, variables) ?: key

    /** The pull's state, which the list drives and the seal draws. */
    val pull = PullToRefreshModel(scope)

    /** The finger's pull on the list, kept here rather than with the list so that a turn of the window keeps it. */
    val listPull = ListPull(pull, scope, ::refreshFromPull)

    /** The message under the list, the same in every window this process makes ([ListMessages]). */
    val toast: ListToast? get() = source.listMessages.toast

    /**
     * Shows a message under the list, for its four seconds, or eight for the parcels left here, which a window made again
     * meanwhile shows out ([ListMessages]); and tells TalkBack where the iPhone posts it too (`announce`): not the failed
     * pull's message, whose result TalkBack has already heard. An Undo held for TalkBack or Switch Access gives way to
     * it (`onChange(of: toast)`, [UndoClock.held]).
     */
    fun show(
        text: String,
        warning: Boolean = false,
        announce: Boolean = true,
        news: ParcelStore.LeftOnDevice? = null,
        waiting: Boolean = false,
        pageId: UUID? = null,
    ) {
        val source = source
        // The parcels left here, said once: a message taking that one's place lets its news go.
        toast?.news?.let(source::forgetLeftOnDevice)
        val undo = combine(source.undoParcel, source.parcelOrders.undoFlow) { parcel, order -> parcel ?: order }
        source.listMessages.show(text, warning, news, waiting, pageId, undo, source.scope) { shown ->
            source.listMessages.dismiss(shown.id)?.news?.let(source::forgetLeftOnDevice)
        }
        if (source.undoClock.held.value) {
            source.undoParcel.value?.let(source::forgetUndo)
            source.parcelOrders.undoFlow.value?.let(source.parcelOrders::forgetUndo)
        }
        if (announce) announce(text)
    }

    /**
     * The account had no room for some of the parcels this phone followed before signing in: the list says how many
     * stayed here, once, as the web's deliveries do after bringing parcels along, and lets the news go once the message
     * has run. A window made again meanwhile shows it out, as the iPhone's view state keeps it through a turn.
     */
    fun tellLeftOnDevice(news: ParcelStore.LeftOnDevice) {
        if (toast?.news?.id == news.id) return
        show(text("link.bring.full.many", mapOf("count" to news.count)), news = news)
    }

    /** The message `id` goes before its time is up, unless a newer one took its place. */
    fun dismiss(id: Int) {
        source.listMessages.dismiss(id)?.news?.let(source::forgetLeftOnDevice)
    }

    /** What the toast of an archived parcel says (`app.archivedToast`). */
    fun archivedText(parcel: Parcel): String = text("app.archivedToast", mapOf("name" to spokenName(parcel)))

    /** What a message calls a parcel: its name, or "Parcel" (`name(of:)`, `spokenName(_:)`). */
    private fun spokenName(parcel: Parcel): String = parcel.label.ifEmpty { text("common.parcel") }

    /** What TalkBack is told of a change to `parcel`, `key` saying which, as VoiceOver is. */
    private fun announce(key: String, parcel: Parcel) = announce(text(key, mapOf("name" to spokenName(parcel))))

    /** What went wrong with an action of a card, said in an alert (`actionError`). */
    var actionError: String?
        get() = source.pageWork.cardFailure
        set(value) {
            source.pageWork.cardFailure = value
        }

    /**
     * `shouldShowNotificationInvitation` (A-W07, C-ST19), as the tab last worked it out ([inviting]): under the list,
     * or among its cards at the accessibility sizes ([NotificationPrompt]).
     */
    var invitationShown: Boolean by mutableStateOf(false)

    /**
     * `shouldShowNotificationInvitation`: the store invites ([invited]), the window is in front or the phone's question
     * stands over it while notifications are being turned on ([active]), and the list is looked at with nothing over it
     * or under way on it: no Add, account, filters, share sheet or carrier editor (`prompts.covers`), no search or its
     * field, no refresh ([refreshing]), no alert, and no card just added still arriving. The tab is the one chosen, as
     * Android draws no other.
     */
    fun inviting(active: Boolean, refreshing: Boolean, invited: Boolean): Boolean =
        invited && active && listShown && addition == null && !showingAccount && !showingFilters && sharing == null &&
            carrierEditor == null && !showingSearch && !searchFocused && !refreshing && actionError == null && addedParcel == null &&
            revealParcel == null && parcelBurst == null

    /**
     * Why the change the page shown asked for failed, said in an alert over it (ParcelDetailView's `errorMessage`): only
     * that page's, and only while it shows ([PageWork]).
     */
    val pageError: String? get() = navigator.navigation.shown?.let(source.pageWork::failure)

    /** The alert closed: a card's, or else the page's. */
    fun closeError() {
        if (actionError != null) {
            actionError = null
        } else {
            navigator.navigation.shown?.let(source.pageWork::dismiss)
        }
    }

    /** The card whose menu is open, and its parcel. */
    var menu: CardMenuRequest? by mutableStateOf(null)

    /** Where TalkBack goes back to once the menu and what it opened have closed: the card the menu came from. */
    var returnFocus: AccessibilityFocus? = null

    /** A card's delete question, answered and still on its way out: TalkBack goes back to the card once it has gone. */
    var deleteGoing: Boolean by mutableStateOf(false)

    /** The cards and archived rows on the list as drawn, by their parcel: a card's delete question points at its card. */
    internal val cardMenus: SnapshotStateMap<UUID, CardMenuSource> = mutableStateMapOf()

    /** The order cards on the list as drawn, by their order, for a swipe's delete question to point at ([OrderCardPlace]). */
    internal val orderCards: SnapshotStateMap<UUID, OrderCardPlace> = mutableStateMapOf()

    /**
     * The swipes of the cards open on the list as drawn, in the order they opened: the last one's action is kept from
     * the system's back gesture.
     */
    val openSwipes: SnapshotStateList<ArchiveSwipe> = mutableStateListOf()

    /** The parcel a menu asks about before deleting it (`prompts.deleting`), kept with the window. */
    var deleting: DeleteRequest?
        get() = prompts.deleting.value?.let { DeleteRequest.from(it) }
        set(value) {
            prompts.deleting.value = value?.saved
        }

    /**
     * The parcel being named (`prompts.renaming`, the page's `showingTitleEditor`), kept with the window: its alert
     * stands over the deliveries until answered ([saveRename], [cancelRename]).
     */
    var renaming: RenameRequest?
        get() = prompts.renaming.value?.let { RenameRequest.from(it) }
        private set(value) {
            prompts.renaming.value = value?.saved
        }

    /** The rename alert's field (`prompts.name`, the page's `editedTitle`), kept with the window as typed. */
    val renameField: TextFieldState get() = prompts.name

    /** What the rename alert's field holds ([renameField]); set, its words become these, the cursor after them. */
    var renameText: String
        get() = prompts.name.text.toString()
        set(value) = prompts.name.setTextIfChanged(value)

    /**
     * The parcel a card's menu asked to name, as it was then (`prompts.renaming`): the name goes to it, even once it has
     * left the list, for the store to refuse. A window made again keeps only its id ([renaming]).
     */
    private var renamingParcel: Parcel? = null

    /** The parcel page's ••• menu, open over the window. */
    var pageMenu: PageMenuRequest? by mutableStateOf(null)

    /** Where the page's ••• stands in the window, which its menu and its delete question come out of. */
    var pageMenuButton: Rect by mutableStateOf(Rect.Zero)

    /** The menu of a file of the page's note, open over the window from a long press on its tile ([NoteFileMenuRequest]). */
    var noteFileMenu: NoteFileMenuRequest? by mutableStateOf(null)

    /**
     * "Add a note" chosen on a card: the parcel whose page opens, and whose note's sheet then opens over it
     * (`ParcelNoteRequests.parcelID`).
     */
    var noteAsked: UUID? by mutableStateOf(null)

    /**
     * The page with `pageId` waits for a change it asked for to be saved (its `working`): its bell, refresh, switch and
     * Delete wait, and no other change of its starts ([PageWork]).
     */
    fun pageWorking(pageId: UUID): Boolean = source.pageWork.working(pageId)

    /**
     * The page whose map is open over the whole window, kept with the window ([rememberForLaunch]): a rotation, a fold
     * or a change of theme finds the map still open, as the iPhone's cover stays up.
     */
    private var mapCoverPage: String? by mapCoverState

    /** The parcel page's map, open over the whole window (`showingMap`): the page's, made again from its id. */
    var mapCover: MapCoverRequest?
        get() = mapCoverPage?.let { MapCoverRequest(UUID.fromString(it)) }
        set(value) {
            mapCoverPage = value?.pageId?.toString()
        }

    /**
     * A menu, the question it asks, an alert, the page's map or one of its sheets, or Settings, shows over the list, and
     * TalkBack reaches nothing else; nor do the keys, nor the rating's question (`listCovered`, `keyboardFree`).
     */
    val modal: Boolean get() = menu != null || coveredBesidesMenu

    /** What [modal] counts but a card's menu. */
    private val coveredBesidesMenu: Boolean
        get() = pageMenu != null || noteFileMenu != null || deleting != null || renaming != null || actionError != null || pageError != null ||
            mapCover != null || carrierEditor != null || carrierEditorClosing || pickingCarrier != null || carrierPickerClosing ||
            deleteGoing || alerts != null || alertsClosing ||
            sharing != null || sharingClosing || noting != null || notingClosing || source.feedbacks.covering || feedbackSheetShown || peekAiShown || addition != null || additionClosing ||
            showingAccount

    /**
     * A parcel's link's sheet is up over the window (`links.route != nil`), the root's: the deliveries' keys rest under
     * it ([keyboardFree]).
     */
    var linkShown: Boolean by mutableStateOf(false)

    /**
     * Whether the keyboard reaches the deliveries (`keyboardFree`): nothing stands over the list or its parcel, neither
     * what [modal] counts nor the filters, the first open or a parcel's link's sheet over the window.
     */
    val keyboardFree: Boolean get() = menu == null && keyboardFreeUnderMenu

    /**
     * [keyboardFree] as a card's open menu reads it to show its items' keys (`shortcuts`): the iPhone's context menu
     * isn't one of what `keyboardFree` counts.
     */
    val keyboardFreeUnderMenu: Boolean get() = !coveredBesidesMenu && !showingFilters && !firstOpenShown && !linkShown

    /**
     * Opens the map of the page with `pageId` over the window (`openMap()`), from its globe or its route; TalkBack goes
     * back to `focus` once it has closed.
     */
    fun openMap(pageId: UUID, focus: AccessibilityFocus?) {
        if (modal) return
        source.action("parcel-map-open")
        mapCover = MapCoverRequest(pageId)
        returnFocus = focus
    }

    /**
     * The bell of the page with `pageId` (`store.setMuted(_:muted:)` in the page's `run`): switches the parcel's
     * notifications off or back on, one change at a time, then `saved`, where the bell rings; an alert says why it
     * failed. A notification already posted for the parcel stays, as the iPhone leaves its delivered ones.
     */
    fun muteOnPage(pageId: UUID, parcel: Parcel, muted: Boolean, saved: () -> Unit) = workOnPage(pageId) {
        source.setMuted(parcel, muted)
        saved()
        announce(text(if (muted) "detail.mutedAnnouncement" else "detail.unmutedAnnouncement"))
    }

    /**
     * The answer the page with `pageId` gives about one parcel under two numbers (`store.answerSameParcel(_:_:)` in the
     * page's `run`): Merge or Keep both a suggested pair, Undo a merge or Hide its line, one change at a time with the
     * bell; an alert says why it failed. A merge leaves the page on the kept parcel ([pageParcel]).
     */
    fun answerSameParcelOnPage(pageId: UUID, parcel: Parcel, answer: SameParcelRequestAnswer) = workOnPage(pageId) {
        source.answerSameParcel(parcel, answer)
    }

    /**
     * The sync line's refresh on the page with `pageId` (`store.refresh(_:)` in the page's `run`): asks the parcel's
     * carrier again, one change at a time with the bell, the switch and delete; an alert says why it failed. A check
     * still running after 10 s is no failure: TalkBack hears it still checks, as the iPhone app says it, and the parcel
     * shows its check from there and settles as it lands.
     */
    fun refreshOnPage(pageId: UUID, parcel: Parcel) = workOnPage(pageId) {
        val before = source.parcels.value.filter { it.id == parcel.id }
        try {
            source.refresh(parcel)
        } catch (_: DeliveryApiError.RefreshTimeout) {
            announce(text("app.refreshTimeout"))
            return@workOnPage
        }
        val after = source.parcels.value.filter { it.id == parcel.id || it.carrierData?.originalPackageId == parcel.id }
        // What the check found, for a reader who can't see the page change, as the web's status line says.
        announce(text(if (Parcel.trackingChanged(before, after)) "app.refreshComplete" else "app.refreshUnchanged"))
    }

    /**
     * Marks the parcel of the page with `pageId` delivered by its reader's word, or takes the mark back (`marked`), in the
     * page's `run`, one change at a time with the bell and the refresh: the page shows the answer at once, and `saved`
     * follows. Counted as `counter` with how it went (the menu's item, the quiet note's line, the answer's Undo); an alert
     * says it couldn't be saved (`parcel.markFailed`).
     */
    fun markOnPage(pageId: UUID, parcel: Parcel, marked: Boolean, counter: String, saved: () -> Unit = {}) {
        if (navigator.navigation.shown != pageId) return
        source.pageWork.run(pageId, source.scope, ::markFailure) {
            try {
                source.setMarkedDelivered(parcel, marked)
            } catch (error: CancellationException) {
                throw error
            } catch (error: Exception) {
                source.action(counter, DeliveryAnalytics.Outcome.Error)
                throw error
            }
            source.action(counter, DeliveryAnalytics.Outcome.Success)
            saved()
            if (marked) announce(text("parcel.markedByYou"))
        }
    }

    /** What a page's failed delivered mark says: that it couldn't be saved, whatever failed. No rating is asked for today. */
    private fun markFailure(@Suppress("UNUSED_PARAMETER") error: Throwable): String {
        source.reviewPrompt.noteBadMoment(now())
        return text("parcel.markFailed")
    }

    /**
     * The ••• "See the order at Amazon" of the account's own parcel on the page with `pageId` (`openShopPage`): the link
     * of the shop's order page Peek keeps for it, read in the page's `run` and handed to `open`, which opens it as the
     * carrier's pages open and says whether it did. The link shows the buyer's name and address: nothing here keeps it.
     * Counted `shop-page-open` on the parcel, by shop; an alert says when it couldn't be opened (`shopPage.failed`).
     */
    fun openShopPage(pageId: UUID, parcel: Parcel, open: (String) -> Boolean) {
        if (navigator.navigation.shown != pageId) return
        source.pageWork.run(pageId, source.scope, ::shopPageFailure) {
            openShop(ShopShown.PAGE_PARCEL, shopPageReason(parcel.badgeShop), open) { source.parcelShopPage(parcel) }
        }
    }

    /** The order page's ••• "See the order at Amazon", as [openShopPage] opens a parcel's, counted on the order. */
    fun openOrderShopPage(pageId: UUID, open: (String) -> Boolean) {
        if (navigator.navigation.shown != pageId) return
        val order = shownOrder(pageId)?.takeIf { it.shopPage == true } ?: return
        source.pageWork.run(pageId, source.scope, { text("shopPage.failed") }) {
            openShop(ShopShown.PAGE_ORDER, shopPageReason(order.fromShop), open) { source.orderShopPage(order.id) }
        }
    }

    /**
     * Reads the shop's order page with `read` and opens it, a web page's link alone ([shopPageLink]): counted
     * `shop-page-open` at [spot] for [reason], a success once open, else an error, which throws for the page to say.
     */
    private suspend fun openShop(spot: String, reason: String, open: (String) -> Boolean, read: suspend () -> String?) {
        val opened = try {
            shopPageLink(read())?.let(open) == true
        } catch (error: CancellationException) {
            throw error
        } catch (_: Exception) {
            false
        }
        source.action(ShopShown.PAGE_OPEN, if (opened) DeliveryAnalytics.Outcome.Success else DeliveryAnalytics.Outcome.Error, reason, spot)
        if (!opened) throw ShopPageUnopened()
    }

    /** What a parcel page's shop page that couldn't be opened says, whatever failed. No rating is asked for today. */
    private fun shopPageFailure(@Suppress("UNUSED_PARAMETER") error: Throwable): String {
        source.reviewPrompt.noteBadMoment(now())
        return text("shopPage.failed")
    }

    /**
     * The "It has arrived" answer on the page with `pageId` marks its parcel delivered ([ArrivedMark]): at once, with no
     * alert, as the answer was sent whatever comes of the mark; its Undo takes the mark back as the menu does.
     */
    fun arrivedMark(pageId: UUID, parcel: Parcel): ArrivedMark = ArrivedMark(
        mark = { source.setMarkedDelivered(parcel, true) },
        undo = { done -> markOnPage(pageId, parcel, marked = false, counter = "parcel-mark-delivered-undo", saved = done) },
        count = { name, outcome -> source.action(name, outcome) },
    )

    /**
     * The `run` of the page with `pageId`, for a change that leaves the page open: `work` in the app's scope while the
     * page waits ([pageWorking]), nothing while it waits for another, and an alert over it saying why it failed
     * ([pageError]). Only the page shown asks.
     */
    private fun workOnPage(pageId: UUID, work: suspend () -> Unit) {
        if (navigator.navigation.shown != pageId) return
        source.pageWork.run(pageId, source.scope, ::pageFailure, work = work)
    }

    /**
     * The `run` of the page with `pageId` for a change that leaves the page once saved (an archive, a restore, a
     * delete), as [workOnPage] runs one: the window that shows the page by then leaves it ([leavePage]). A failure is
     * said in `fallback`'s words where it gives some and the app has none of its own for it.
     */
    private fun leaveOnPage(pageId: UUID, fallback: String? = null, change: suspend () -> Unit) {
        if (navigator.navigation.shown != pageId) return
        source.pageWork.run(pageId, source.scope, { pageFailure(it, fallback) }, cards = rows, work = change)
    }

    /**
     * What a page's failed change says. What failed in front of the reader keeps a rating from being asked for today,
     * its page gone since or not, as the page's `run` notes it.
     */
    private fun pageFailure(error: Throwable, fallback: String? = null): String {
        source.reviewPrompt.noteBadMoment(now())
        return if (fallback == null) source.errorMessage(error) else changeFailure(error, fallback)
    }

    /**
     * A parcel's alerts open over the window from its page's bell (`showingAlerts`), kept with the window with the switch
     * being saved and whether Done waits for it ([ParcelAlertsHost]).
     */
    var alerts: AlertsRequest?
        get() = prompts.alerts.value?.let { AlertsRequest.from(it) }
        private set(value) {
            prompts.alerts.value = value?.saved
        }

    /** The alerts have closed and their sheet is still on its way down: TalkBack goes back to the bell once it has gone. */
    var alertsClosing: Boolean by mutableStateOf(false)
        private set

    /**
     * The bell of the page with `pageId`, while the account's email is on (`showingAlerts = true`): opens the parcel's
     * alerts, where the account's preferences have come, which the sheet shows. TalkBack goes back to `focus`, the bell,
     * once they have closed.
     */
    fun openAlerts(pageId: UUID, focus: AccessibilityFocus?) {
        if (modal || navigator.navigation.shown != pageId) return
        val parcel = menuParcel(pageId) ?: return
        if (source.deliveryEmail.value?.bellOpensAlerts(parcel) != true || source.notificationPreferences.value == null) return
        returnFocus = focus
        alertsClosing = false
        alerts = AlertsRequest(UUID.randomUUID(), pageId)
    }

    /**
     * A switch of the alerts flipped to `on` (`flip(_:to:)`): the parcel's notifications or its email, saved for this
     * parcel in the app's scope ([PageWork], by the request's id), one at a time; the switch shows `on` until the
     * server has answered, and an alert over the sheet says why it failed.
     */
    fun flipAlert(alert: ParcelAlert, on: Boolean, parcel: Parcel) {
        val request = alerts ?: return
        if (source.pageWork.working(request.id)) return
        alerts = request.copy(saving = AlertSave(alert, on))
        source.pageWork.run(request.id, source.scope, source::errorMessage) {
            when (alert) {
                ParcelAlert.Notifications -> source.setMuted(parcel, muted = !on)
                ParcelAlert.Email -> source.setEmailMuted(parcel, muted = !on)
            }
        }
    }

    /**
     * The switch being saved has been answered (`flip`'s end): saved, the alerts close if Done waited for it; failed,
     * Done waits no more.
     */
    fun alertSaved() {
        val request = alerts?.takeIf { it.saving != null } ?: return
        if (source.pageWork.working(request.id)) return
        val failed = source.pageWork.failure(request.id) != null
        alerts = request.copy(saving = null, closing = false)
        if (request.closing && !failed) closeAlerts()
    }

    /** Done or ✕ (`close()`): the alerts close, once the switch being saved has been answered, so a failure is never missed. */
    fun doneWithAlerts() {
        val request = alerts ?: return
        if (source.pageWork.working(request.id)) alerts = request.copy(closing = true) else closeAlerts()
    }

    /**
     * A tap outside, the back, a drag down, Done, or the bell no longer opening them (`dismiss()`): the alerts close, and
     * forget what they saved. Their sheet keeps the parcel as it goes down ([alertsClosed]).
     */
    fun closeAlerts() {
        val request = alerts ?: return
        source.pageWork.forget(request.id)
        alerts = null
        alertsClosing = true
    }

    /** The alerts' sheet has gone. */
    fun alertsClosed() {
        if (alerts == null) alertsClosing = false
    }

    /**
     * The answer to the delivery email's offer on the page with `pageId` (`answerEmailOffer(_:)`), counted, then saved on
     * the server in the app's scope, one at a time ([PageWork.answerEmailOffer]).
     */
    fun answerEmailOffer(pageId: UUID, accepted: Boolean) {
        if (source.pageWork.emailOffer(pageId) is EmailOfferPhase.Saving) return
        source.action(if (accepted) "email-offer-accept" else "email-offer-decline")
        source.pageWork.answerEmailOffer(pageId, accepted, source.scope) { source.setEmailOnDelivery(accepted) }
    }

    /**
     * A parcel's share sheet open over the window (a page's `showingShare`, the list's `prompts.sharing`), kept with the
     * window: on the parcel of the page that asked, or of a card's menu ([ParcelShareHost]). What it shows and does is
     * the source's for as long as it is open ([ParcelShares]).
     */
    var sharing: ShareRequest?
        get() = prompts.sharing.value?.let { ShareRequest.from(it) }
        private set(value) {
            prompts.sharing.value = value?.saved
        }

    /** The share sheet has closed and is still on its way down: TalkBack goes back once it has gone. */
    var sharingClosing: Boolean by mutableStateOf(false)
        private set

    /**
     * A page's feedback sheet is up in this window, or still on its way down until it has gone. The window keeps it, as
     * it keeps [sharingClosing]: one made again once the question has closed its sheet starts uncovered, whatever the
     * sheet it had was doing ([ParcelFeedbacks.covering] says whether one is open).
     */
    var feedbackSheetShown: Boolean by mutableStateOf(false)

    /** A page's Peek AI sheet is up in this window, or still on its way down until it has gone ([PeekAiPageCard]). */
    var peekAiShown: Boolean by mutableStateOf(false)

    /** The parcel whose page has Peek AI's sheet open, by its id, kept with the window. */
    val peekAiOpened: MutableState<String?> get() = prompts.peekAi

    /**
     * The parcel the share sheet `request` shows, with its `work`: the page's as it is now (`if let parcel`), none once
     * gone, or the one the card's menu found, as it was then, even once it has left the list and through the window made
     * again ([ParcelShareSheetWork.parcel]).
     */
    fun sharedParcel(request: ShareRequest, work: ParcelShareSheetWork, parcels: List<Parcel>): Parcel? {
        val pageId = request.pageId ?: return work.parcel
        return pageParcel(pageId, parcels)
    }

    /**
     * The share button of the page with `pageId`'s pass: a parcel followed through someone else's link hands that link
     * out as it is, through the system's share sheet (`ShareLink(item: ParcelLinkRoute.address(id: readerLink))`),
     * counting nothing, as ShareLink does; one of the reader's own opens its share sheet (`showingShare = true`).
     * TalkBack goes back to `focus`, the button, once the sheet has closed.
     */
    fun shareOnPage(pageId: UUID, focus: AccessibilityFocus?) {
        if (modal || navigator.navigation.shown != pageId) return
        val parcel = menuParcel(pageId) ?: return
        val readerLink = source.viewerLink(parcel)
        if (readerLink != null) {
            handOut(ParcelLinkRoute.address(id = readerLink, baseUrl = source.linkBaseUrl), null)
            return
        }
        if (focus != null) returnFocus = focus
        openShare(ShareRequest(UUID.randomUUID(), parcel.id, pageId), parcel)
    }

    /**
     * Opens the share sheet of `request` on `parcel` (`ParcelShareSheet(parcel:client:demo:)`): its model, which starts
     * reading the parcel's link at once (`.task { await model.load() }`), held by the source while the sheet is open.
     * A parcel from a shop offers to name it, counted `parcel-link-shop-shown` each time, by the shop.
     */
    private fun openShare(request: ShareRequest, parcel: Parcel) {
        sharing?.let { source.shares.forget(it.id) }
        sharingClosing = false
        val shop = parcel.badgeShop
        val model = ParcelShareModel(parcel.id, parcel.label, source.shareClient(parcel), source.shareNotes, source.linkBaseUrl, shop = shop?.name)
        val counted: (String) -> Unit = { name -> source.action(name, reason = shop?.reason) }
        val work = ParcelShareSheetWork(
            model, demo = source.isDemo, scope = source.scope, parcel = parcel.takeIf { request.pageId == null }, preview = source.launchPreviews,
            counted = counted,
        )
        if (model.shop != null) counted(PARCEL_LINK_SHOP_SHOWN)
        source.shares.open(request.id, work)
        sharing = request
    }

    /**
     * ✕, a tap outside, the back, a drag down, or its page gone (`dismiss()`): the share sheet closes. Its reading of
     * the link stops; a switch on its way to the service still gets there, as the iPhone's `Task` does. Its sheet keeps
     * what it showed as it goes down ([shareClosed]).
     */
    fun closeShare() {
        val request = sharing ?: return
        source.shares.forget(request.id)
        sharing = null
        sharingClosing = true
    }

    /** The share sheet has gone. */
    fun shareClosed() {
        if (sharing != null) return
        sharingClosing = false
    }

    /**
     * Hands `address` to the system's share sheet (`UIActivityViewController`), the composition's: whether it could be
     * shown. `chosen` runs once the reader has chosen the app it goes to, even after the window has gone; never where
     * they back out. The app's own "Add to Peek" is offered there, as the iPhone's sheet offers the app's own extension.
     */
    var handOut: (address: String, chosen: (() -> Unit)?) -> Boolean = { _, _ -> false }

    /**
     * The carrier editor open over the window (a page's `carrierEditor`, the list's `prompts.changingCarrier`), kept
     * with the window: on the parcel of the page that asked, or of a card's menu ([CarrierEditorHost]).
     */
    var carrierEditor: CarrierEditorRequest?
        get() = prompts.changingCarrier.value?.let { CarrierEditorRequest.from(it) }
        private set(value) {
            prompts.changingCarrier.value = value?.saved
        }

    /** The carrier editor has closed and its sheet is still on its way down: TalkBack goes back once it has gone. */
    var carrierEditorClosing: Boolean by mutableStateOf(false)
        private set

    /**
     * The editor whose change was saved, by its request's id, while its sheet goes down: it still says it saves, with
     * Cancel off, as `save()` leaves `saving` on once the change is saved and the sheet dismissed.
     */
    var carrierEditorSaved: UUID? by mutableStateOf(null)
        private set

    /**
     * The parcel a card's menu asked to change, as it was then (`prompts.changingCarrier`): the editor works on it, even
     * once it has left the list or taken another id, as ParcelListView's sheet does, until its sheet has gone. A window
     * made again keeps only its id, and holds the parcel it finds by it from then on.
     */
    private var changingParcel: Parcel? = null

    /**
     * The parcel the carrier editor `request` works on: the page's as it is now (`if let parcel`), none once gone, or the
     * one the card's menu found.
     */
    fun carrierEditorParcel(request: CarrierEditorRequest, parcels: List<Parcel>): Parcel? {
        val pageId = request.pageId
        if (pageId != null) return pageParcel(pageId, parcels)
        val parcel = changingParcel?.takeIf { it.id == request.parcelId } ?: parcels.firstOrNull { it.id == request.parcelId }
        if (parcel != null) changingParcel = parcel
        return parcel
    }

    /**
     * Opens the carrier editor on the page with `pageId` (`carrierEditor = CarrierEditorRequest(initialCarrier:)`), on
     * `initialCarrier` where a prompt names one, titled `asked`, the key of what the button that opened it says, where
     * it asks for a detail rather than another carrier. TalkBack goes back to `focus`, the prompt or the mark that
     * asked, once the editor has closed; from the ••• menu, back to the •••.
     */
    fun editCarrier(pageId: UUID, initialCarrier: CarrierId? = null, focus: AccessibilityFocus? = null, asked: String? = null) {
        if (focus != null) returnFocus = focus
        openCarrierEditor(CarrierEditorRequest(UUID.randomUUID(), pageId, pageId, initialCarrier, asked))
    }

    private fun openCarrierEditor(request: CarrierEditorRequest, parcel: Parcel? = null) {
        carrierEditor?.let { source.pageWork.forget(it.id) }
        changingParcel = parcel
        carrierEditorSaved = null
        carrierEditorClosing = false
        carrierEditor = request
    }

    /**
     * The editor's Save (`save()`), for `change`: the carrier, the link, the postcode and the phone digits it needs, the
     * postcode's country and a provider's postcode go to the store, in the app's scope while the editor waits, in one save
     * or two ([CarrierChange.saves]), which a window made again still hears of ([PageWork], by the request's id). Saved, the editor closes ([leavePage]); failed, it says
     * why in its own words, as `localizer.errorMessage(error)` does, for another try. A postcode kept for a carrier that
     * couldn't be asked about it is saved, and the page says that Peek keeps trying, or the list for a card's editor.
     */
    fun saveCarrier(request: CarrierEditorRequest, change: CarrierChange) {
        if (!change.canSave || carrierEditor?.id != request.id) return
        val parcel = change.parcel
        source.pageWork.run(request.id, source.scope, source::errorMessage, cards = emptyList()) {
            var kept = false
            try {
                change.saves(guest = source.isGuest).forEachIndexed { index, provider ->
                    source.changeCarrier(
                        parcel, change.selectedCarrier, change.sentTrackingUrl, change.sentPostcode, change.sentPostcodeCountry,
                        provider, change.sentPhoneDigits, change.sentDeliveryAddress, onPostcodeKept = { kept = true },
                    )
                    if (index == 0 && change.givesHouseNumber) source.action(HOUSE_NUMBER_GIVEN, spot = "change")
                }
                if (change.correctsPhoneDigits) source.action(DIGITS_REFUSED_GIVEN, DeliveryAnalytics.Outcome.Success)
                if (change.givesPickupPostcode) pickupPostcodeGiven(DeliveryAnalytics.Outcome.Success)
            } catch (error: Exception) {
                if (error !is CancellationException) {
                    if (change.correctsPhoneDigits) source.action(DIGITS_REFUSED_GIVEN, DeliveryAnalytics.Outcome.Error)
                    if (change.givesPickupPostcode) pickupPostcodeGiven(DeliveryAnalytics.Outcome.Error)
                }
                throw error
            }
            val carrier = localizer?.let(change::carrierName)
            if (kept && carrier != null) {
                show(text("detail.waitingForCarrier", mapOf("carrier" to carrier)), waiting = true, pageId = request.pageId)
            }
        }
    }

    /** The postcode given for the place where the parcel waits, by its outcome, as [PICKUP_POSTCODE_SHOWN] is counted. */
    private fun pickupPostcodeGiven(outcome: DeliveryAnalytics.Outcome) {
        if (source.isGuest) source.action("parcel-link-postcode", outcome, reason = PICKUP_POSTCODE_ASK)
        else source.action(PICKUP_POSTCODE_GIVEN, outcome)
    }

    /**
     * Cancel, a tap outside, the back, a drag down, or its change saved: the editor closes, and forgets its change. Its
     * sheet keeps the parcel as it goes down ([carrierEditorClosed]).
     */
    fun closeCarrierEditor() {
        val request = carrierEditor ?: return
        source.pageWork.forget(request.id)
        carrierEditor = null
        carrierEditorClosing = true
    }

    /** The editor's sheet has gone, and with it the parcel it showed. */
    fun carrierEditorClosed() {
        if (carrierEditor != null) return
        carrierEditorClosing = false
        carrierEditorSaved = null
        changingParcel = null
    }

    /**
     * The page's switch to the carrier its parcel's number names (`switchCarrier(_:to:)`): one tap moves the parcel to
     * `carrier` (`store.changeCarrier` in the page's `run`), one change at a time, and an alert says why it failed. A
     * carrier that needs the postcode opens the editor on it instead, TalkBack coming back to `focus`, the switch, once
     * the editor has closed.
     */
    fun switchCarrierOnPage(pageId: UUID, parcel: Parcel, carrier: CarrierId, focus: AccessibilityFocus? = null) {
        if (CarrierCatalog.shared.requirements(carrier, parcel.trackingNumber).isNotEmpty()) {
            editCarrier(pageId, carrier, focus)
            return
        }
        workOnPage(pageId) { source.changeCarrier(parcel, carrier) }
    }

    /**
     * The list opened from "Do you know who delivers it?" (`pickingCarrier`), kept with the window, on the page that
     * asked ([CarrierAskPickerHost]).
     */
    var pickingCarrier: CarrierPickRequest?
        get() = prompts.pickingCarrier.value?.let { CarrierPickRequest.from(it) }
        private set(value) {
            prompts.pickingCarrier.value = value?.saved
        }

    /** The list has closed and its sheet is still on its way down: TalkBack goes back once it has gone. */
    var carrierPickerClosing: Boolean by mutableStateOf(false)
        private set

    /** The carrier chosen in the list, asked once the list has gone: its fields may open next (`chosen`). */
    private var pickedCarrier: Pair<CarrierPickRequest, CarrierId>? = null

    /**
     * An answer tapped under "Do you know who delivers it?" on the page with `pageId` (`tap(_:_:_:)`): the one carrier
     * offered there is asked at once; a name several companies share, "Another carrier" and "Choose the carrier" open the
     * list, the companies that share the name first. Each tap is counted, by its place and by what the question had to
     * offer. TalkBack goes back to `focus`, the answer tapped, once what it opened has closed.
     */
    fun tapCarrierAnswer(
        pageId: UUID, parcel: Parcel, reason: String, spot: CarrierAskSpot, choice: CarrierQuestionChoicesItem?, focus: AccessibilityFocus,
    ) {
        if (modal || pageWorking(pageId)) return
        source.action("parcel-carrier-ask-pick", reason = reason, spot = spot.rawValue)
        val carriers = choice?.carriers.orEmpty()
        returnFocus = focus
        carriers.singleOrNull()?.let { return askCarrier(pageId, parcel, it, spot, reason) }
        carrierPickerClosing = false
        pickedCarrier = null
        pickingCarrier = CarrierPickRequest(pageId, reason, CarrierAskPicking(spot, choice?.name, carriers))
    }

    /** A carrier chosen in the list, which closes with it. */
    fun chooseCarrierAnswer(carrier: CarrierId) {
        pickedCarrier = (pickingCarrier ?: return) to carrier
    }

    /** Cancel, a tap outside, the back, a carrier chosen, or its question gone: the list closes. */
    fun closeCarrierPicker() {
        if (pickingCarrier == null) return
        pickingCarrier = null
        carrierPickerClosing = true
    }

    /** The list's sheet has gone: the carrier chosen in it is asked, while the page still asks who delivers the parcel. */
    fun carrierPickerClosed() {
        if (pickingCarrier != null) return
        carrierPickerClosing = false
        val (request, carrier) = pickedCarrier ?: return
        pickedCarrier = null
        val parcel = pageParcel(request.pageId, parcels)?.takeIf { it.carrierAsk != null } ?: return
        askCarrier(request.pageId, parcel, carrier, request.picking.spot, request.reason)
    }

    /**
     * The carrier the reader says delivers the parcel files it, and is asked at once (`askCarrier(_:spot:reason:of:)`);
     * one that needs a postcode, a house number, phone digits or a link, or finds the number only with them, has its
     * fields opened instead. This phone notes it, to count whether that carrier turns out to have the parcel ([CarrierPicks]).
     */
    private fun askCarrier(pageId: UUID, parcel: Parcel, carrier: CarrierId, spot: CarrierAskSpot, reason: String) {
        source.carrierPicks.note(parcel.trackingNumber, carrier, spot, reason)
        val catalog = CarrierCatalog.shared
        val needs = catalog.requirements(carrier, parcel.trackingNumber).any { !it.isOptional } ||
            catalog.addressForm(carrier, parcel.trackingNumber, link = null) != null
        if (needs || parcel.carrierData?.routing?.inputSuggested?.carrier == carrier) {
            editCarrier(pageId, carrier)
            return
        }
        if (navigator.navigation.shown != pageId) return
        source.pageWork.ask(pageId, CarrierAsking(carrier, spot), source.scope, { pageFailure(it, "detail.changeCarrierFailed") }) {
            source.changeCarrier(parcel, carrier)
        }
    }

    /** Where TalkBack goes back to once the filters have closed: their button. */
    val filtersButton = AccessibilityFocus()

    var announcement: Announcement? by mutableStateOf(null)
        private set

    override fun announce(text: String) {
        announcement = Announcement(text, (announcement?.count ?: 0) + 1)
    }

    /** TalkBack has had the news: the same words said again later are news again. */
    fun announced(announcement: Announcement) {
        if (this.announcement == announcement) this.announcement = announcement.copy(text = "")
    }

    /** Copies a tracking number to the clipboard, the composition's. */
    var copy: (text: String) -> Unit = {}

    /** The number a parcel's page last copied, which its row says it copied (`copiedNumber`): null once its time is up. */
    var copiedNumber: CopiedNumber? by mutableStateOf(null)
        private set

    /**
     * Copies one of the numbers of the page with `pageId` (the page's `copy(_:carrier:)`): counted, on the clipboard as
     * its carrier's site takes it with the success tap ([copyNumber]), and said on its row for 2 s from the last copy
     * (B-AN09), of that number or another. The iPhone's task ends the word 2 s after an earlier copy of the same
     * number; this doesn't. TalkBack is told up to Android 12L ([announceCopy]).
     */
    fun copyOnPage(pageId: UUID, entry: ParcelTrackingNumber) {
        copyNumber(entry)
        announceCopy()
        copiedNumber = CopiedNumber(pageId, entry.number)
        copiedClearing?.cancel()
        copiedClearing = scope.launch {
            delay(COPIED_DURATION)
            copiedNumber = null
        }
    }

    private var copiedClearing: Job? = null

    /**
     * A copy on a page is read out (`detail.copied`), as VoiceOver reads it, up to Android 12L: from 13 the system's
     * overlay shows the copy and TalkBack hears it, so the app adds no second one ([Device.confirmsCopies]).
     */
    fun announceCopy() {
        if (!Device.confirmsCopies) announce(text("detail.copied"))
    }

    /**
     * `refreshFromPull()`: holds the pull open until every parcel has been checked, then shows the result on the seal.
     * The check runs in the app's scope: a window made again meanwhile, which has no pull of its own open, says how it
     * went under the list.
     */
    fun refreshFromPull() {
        source.scope.launch {
            pull.begin(text("app.refreshing"))
            val result = coroutineScope {
                // A check that answers at once still shows the arrow turning.
                val turning = launch { delay(PULL_MINIMUM) }
                source.checkAllParcels().also { turning.join() }
            }
            if (!scope.isActive) {
                result?.let(::showResult)
                return@launch
            }
            when {
                result is ParcelStore.RefreshResult.Failed && source.serverDown.value != null -> {
                    // The notice above the list already says the server is down: no warning on top of it.
                    finishPull(succeeded = false, label = text(if (source.serverDown.value?.unanswered == true) "detail.checkFailed" else "maintenance.title"))
                    delay(PULL_RESULT)
                }
                result is ParcelStore.RefreshResult.Failed -> {
                    finishPull(succeeded = false, label = text("detail.checkFailed"))
                    delay(PULL_RESULT)
                    show(result.message, warning = true, announce = false)
                }
                result == ParcelStore.RefreshResult.StillChecking -> {
                    // The checks keep running, so the arrow keeps turning under the message.
                    val label = text("app.refreshTimeout")
                    pull.update(label)
                    announce(label)
                    delay(PULL_RESULT)
                }
                result == null -> Unit
                else -> {
                    finishPull(succeeded = true, label = text(result.messageKey))
                    delay(PULL_SUCCESS)
                }
            }
            pull.settle()
        }
    }

    private fun finishPull(succeeded: Boolean, label: String) {
        pull.finish(succeeded, label)
        announce(label)
    }

    /**
     * `refreshFromButton()`: the button turns while the parcels are checked, then a toast says how it went, in the
     * window made again meanwhile too: the check runs in the app's scope.
     */
    fun refreshFromButton() {
        if (source.refreshing.value) return
        source.scope.launch { source.checkAllParcels()?.let(::showResult) }
    }

    /** How a check went, under the list: only said aloud while the server is down, as the notice above the list shows it. */
    private fun showResult(result: ParcelStore.RefreshResult) {
        val down = source.serverDown.value
        when {
            result is ParcelStore.RefreshResult.Failed && down != null -> localizer?.let { announce(it.maintenanceText(down, readAt = null)) }
            result is ParcelStore.RefreshResult.Failed -> show(result.message, warning = true)
            else -> show(text(result.messageKey))
        }
    }

    /**
     * Archives the parcel once `after` is over (a swiped card's way out, done or cut short), in the app's scope;
     * whether it left the list, so a swiped card only comes back after a failure. Its Undo then has its seven seconds
     * ([saveArchive]).
     */
    fun archive(parcel: Parcel, after: Job? = null): Deferred<Boolean> = source.scope.async {
        after?.join()
        try {
            saveArchive(parcel)
        } catch (error: CancellationException) {
            throw error
        } catch (error: Exception) {
            actionError = source.errorMessage(error)
            return@async false
        }
        true
    }

    /**
     * `store.archive(_:)`, from a card or from its page: TalkBack is told, with the Undo there to find
     * (`app.archivedAnnouncement`), and the Undo has its seven seconds, or more for TalkBack or Switch Access
     * ([UndoClock]).
     */
    private suspend fun saveArchive(parcel: Parcel) {
        source.archive(parcel)
        // One Undo at a time: an order's gives way to the parcel's.
        source.parcelOrders.undoFlow.value?.let(source.parcelOrders::forgetUndo)
        val undo = source.undoParcel.value ?: return
        announce("app.archivedAnnouncement", undo)
        source.undoClock.count(undo, source.undoParcel, source.scope, source::forgetUndo)
    }

    /**
     * Brings a parcel back from the archive, in the app's scope: the card's Restore and the Undo of its toast. Whether
     * it came back, which TalkBack is told (`app.restoredAnnouncement`).
     */
    fun restore(parcel: Parcel): Deferred<Boolean> = source.scope.async {
        try {
            source.restore(parcel)
            announce("app.restoredAnnouncement", parcel)
            true
        } catch (error: CancellationException) {
            throw error
        } catch (error: Exception) {
            actionError = changeFailure(error, "detail.restoreFailed")
            false
        }
    }

    /**
     * Archives the order [id] once `after` is over (its swiped card's way out), in the app's scope; whether it left the
     * list. Its toast then offers the Undo, as a parcel's does ([saveOrderArchive]).
     */
    fun archiveOrder(id: UUID, after: Job? = null): Deferred<Boolean> = source.scope.async {
        after?.join()
        val order = shownOrder(id)?.takeUnless { it.isArchived } ?: return@async false
        try {
            saveOrderArchive(order)
        } catch (error: CancellationException) {
            throw error
        } catch (error: Exception) {
            actionError = changeFailure(error, "order.archiveFailed")
            return@async false
        }
        true
    }

    /**
     * The order leaves the list for the Archived section: TalkBack is told, with the Undo there to find, and the Undo has
     * its seven seconds, as a parcel's ([saveArchive]). A parcel's Undo gives way to it.
     */
    private suspend fun saveOrderArchive(order: ParcelOrder) {
        val owner = source.session.value.ordersOwner ?: return
        source.parcelOrders.archive(owner, order.id)
        val undo = source.parcelOrders.undoFlow.value ?: return
        source.undoParcel.value?.let(source::forgetUndo)
        announce(text("app.archivedAnnouncement", mapOf("name" to undo.label)))
        source.undoClock.count(undo, source.parcelOrders.undoFlow, source.scope, source.parcelOrders::forgetUndo)
    }

    /**
     * Brings an archived order back, in the app's scope: its toast's Undo. Whether it came back, which TalkBack is told;
     * a failure, a full account's among them, is said as a parcel's is.
     */
    fun restoreOrder(order: ParcelOrder): Deferred<Boolean> = source.scope.async {
        try {
            source.parcelOrders.restore(source.session.value.ordersOwner, order.id)
            announce(text("app.restoredAnnouncement", mapOf("name" to order.label)))
            true
        } catch (error: CancellationException) {
            throw error
        } catch (error: Exception) {
            actionError = changeFailure(error, "order.restoreFailed")
            false
        }
    }

    /** What the toast of an archived order says (`app.archivedToast`). */
    fun archivedText(order: ParcelOrder): String = text("app.archivedToast", mapOf("name" to order.label))

    /**
     * Deletes the order a card's swipe or a page asked about, for good, and tells TalkBack (`app.deletedToast`). Its card
     * goes at once and comes back if the server can't forget it, which the list's alert says.
     */
    private fun deleteOrder(order: ParcelOrder) {
        val owner = source.session.value.ordersOwner ?: return
        source.scope.launch {
            try {
                source.parcelOrders.remove(owner, order.id)
                announce(text("app.deletedToast", mapOf("name" to order.label)))
            } catch (error: CancellationException) {
                throw error
            } catch (error: Exception) {
                actionError = changeFailure(error, "order.deleteFailed")
            }
        }
    }

    /**
     * A card swiped all the way left (`id`, a parcel's or an order's): with Settings' "Swipe left on a card" on Archive,
     * archives it once `leaving` is over ([archive]); on Delete, asks first, as the page's "Delete permanently" does,
     * the question pointing at the card, which springs back. Counted either way. Whether the card left the list.
     */
    fun swiped(id: UUID, leaving: Job, archive: (Job) -> Deferred<Boolean>): Deferred<Boolean> {
        val action = source.swipeAction.value
        source.action(action.swipeEvent)
        if (action == SwipeAction.Archive) return archive(leaving)
        if (!modal) {
            returnFocus = cardMenus[id]?.focus ?: orderCards[id]?.focus
            deleting = DeleteRequest(id, null)
        }
        return CompletableDeferred(false)
    }

    /**
     * Deletes the parcel a card's menu asked about, leaves its page where one shows it ([leave]), and tells TalkBack
     * (`app.deletedToast`).
     */
    fun delete(parcel: Parcel) {
        val cards = rows
        source.scope.launch {
            try {
                source.permanentlyDelete(parcel)
                leave(parcel, cards)
                announce("app.deletedToast", parcel)
            } catch (error: CancellationException) {
                throw error
            } catch (error: Exception) {
                actionError = source.errorMessage(error)
            }
        }
    }

    /**
     * The delete question was answered with Delete: the card's parcel goes; or, asked from a page that still shows, the
     * parcel it shows by then, in the page's `run` (`delete(_:)`), which leaves the page once deleted.
     */
    fun confirmDelete(request: DeleteRequest) {
        val pageId = request.pageId
        if (pageId == null) {
            val parcel = source.parcels.value.firstOrNull { it.id == request.parcelId }
            if (parcel != null) delete(parcel) else shownOrder(request.parcelId)?.let(::deleteOrder)
            return
        }
        // An order's page closes at once, its card going with it.
        shownOrder(pageId)?.takeIf { it.id == request.parcelId }?.let { order ->
            deleteOrder(order)
            leaveAwaited(pageId)
            return
        }
        val parcel = menuParcel(pageId) ?: return
        leaveOnPage(pageId) {
            source.permanentlyDelete(parcel)
            countToVerifyActed(parcel)
            announce("app.deletedToast", parcel)
        }
    }

    /** A parcel whose page said no carrier has confirmed its code yet, archived, restored or deleted from that page. */
    private fun countToVerifyActed(parcel: Parcel) {
        if (source.showsToVerify(parcel)) source.action(TO_VERIFY_ACTED)
    }

    /**
     * "Remove from this device" at the foot of the page with `pageId`, for a copy the service forgot (the website's
     * `removeFrozen`): with nothing of it left on the service, it leaves the phone at once, without the delete
     * question, in the page's `run`, which leaves the page once done. Counted as the website counts it, and TalkBack
     * hears that it was removed.
     */
    fun removeFrozenOnPage(pageId: UUID) {
        if (modal) return
        val parcel = menuParcel(pageId)?.takeIf(source::isFrozen) ?: return
        leaveOnPage(pageId) {
            source.permanentlyDelete(parcel)
            source.action("parcel-link-remove", DeliveryAnalytics.Outcome.Success)
            announce(text("link.remove.done"))
        }
    }

    /**
     * Asks for `parcel`'s new name, from its own (`editedTitle = parcel.label`, `prompts.name = parcel.label`): from a
     * card's menu, or from the page with `pageId`, which then saves it.
     */
    private fun rename(parcel: Parcel, pageId: UUID?) {
        renameText = parcel.label
        renamingParcel = parcel
        renaming = RenameRequest(parcel.id, pageId)
    }

    /**
     * A tap on the name on the pass of the page with `pageId`, as its ••• menu's Rename (`chose(.rename, on:)`):
     * TalkBack goes back to `focus` once the alert has closed.
     */
    fun renameOnPage(pageId: UUID, focus: AccessibilityFocus?) {
        if (modal) return
        val parcel = menuParcel(pageId) ?: return
        returnFocus = focus
        rename(parcel, pageId)
    }

    /**
     * The Delete under why the last check of the page with `pageId` failed, as its ••• menu's Delete (`chose(.delete,
     * on:)`): the question stands off the •••, and TalkBack goes back to `focus` once it has closed. Nothing while the
     * page saves a change.
     */
    fun deleteOnPage(pageId: UUID, focus: AccessibilityFocus?) {
        if (modal || pageWorking(pageId)) return
        val parcel = menuParcel(pageId) ?: return
        returnFocus = focus
        deleting = DeleteRequest(parcel.id, pageId)
    }

    /**
     * The rename alert's Save: the name typed, trimmed and cut to 80 characters ([parcelName]), goes to the store
     * (`store.rename(_:label:)`) for the parcel as it is now. Asked from a page, in its `run`: one change at a time, and
     * an alert over the page says why it failed. Asked from a card, in the app's scope, for the parcel the menu found
     * ([renamingParcel]), a failure said in the list's alert (`actionError`): one gone meanwhile is the store's to
     * refuse, as it is ParcelListView's, and is said missing where a window made again has forgotten it.
     */
    fun saveRename() {
        val request = renaming ?: return
        val asked = renamingParcel?.takeIf { it.id == request.parcelId }
        renaming = null
        renamingParcel = null
        val pageId = request.pageId
        val order = shownOrder(pageId)
        if (pageId != null && order != null) {
            // An order's name: 1 to 80 characters, its note kept.
            val name = renameText.trim().take(ORDER_NAME_LENGTH)
            val owner = source.session.value.ordersOwner
            if (name.isEmpty() || name == order.label || owner == null) return
            source.pageWork.run(pageId, source.scope, ::changeFailure) { source.parcelOrders.change(owner, order.id, name, order.note) }
            return
        }
        val label = parcelName(renameText)
        if (pageId != null) {
            val parcel = menuParcel(pageId) ?: return
            workOnPage(pageId) { source.rename(parcel, label) }
            return
        }
        val parcel = asked ?: source.parcels.value.firstOrNull { it.id == request.parcelId }
        source.scope.launch {
            try {
                source.rename(parcel ?: throw DeliveryApiError.ParcelMissing(), label)
            } catch (error: CancellationException) {
                throw error
            } catch (error: Exception) {
                actionError = source.errorMessage(error)
            }
        }
    }

    /** The rename alert's Cancel, or the back gesture: the name stays as it was. */
    fun cancelRename() {
        renaming = null
        renamingParcel = null
    }

    /**
     * Leaves the page showing `parcel`, by its id, the one it had before or one merged into it, if one does (ParcelDetailView's `leave()`):
     * over the list it goes back into its card, as `dismiss()` pops it; beside the list the next of `cards` shows in its
     * place, or the one before at the end, as its `release` does ([DeliveriesNavigation.leave]).
     */
    fun leave(parcel: Parcel, cards: List<UUID>) {
        val page = navigator.navigation.shown ?: return
        if (parcel.answersTo(page)) leaveShown(cards)
    }

    /** Whether a page opened under `id` shows this parcel: its own, the one it had before, or one merged into it. */
    private fun Parcel.answersTo(id: UUID): Boolean =
        this.id == id || carrierData?.originalPackageId == id || carrierData?.mergedPackageId == id

    /**
     * The page with `pageId` saved a change that leaves it ([PageWork.leaving]): it leaves, if it shows in this window.
     * The carrier editor's change, saved by its own id, closes this window's editor instead, saying it saves until its
     * sheet has gone. Another window's is left for it to take, as the process's windows share the work.
     */
    fun leavePage(pageId: UUID, cards: List<UUID>) {
        if (carrierEditor?.id == pageId) {
            source.pageWork.left(pageId)
            carrierEditorSaved = pageId
            closeCarrierEditor()
            return
        }
        if (navigator.navigation.shown != pageId) return
        source.pageWork.left(pageId)
        leaveShown(cards)
    }

    private fun leaveShown(cards: List<UUID>) {
        val navigation = navigator.navigation
        when (arrangement) {
            DeliveriesArrangement.Stacked -> navigator.pop(navigation.path.dropLast(1))
            DeliveriesArrangement.SideBySide -> navigation.shown?.let { navigator.leave(it, cards) }
        }
    }

    /**
     * What the ••• menu of the page with `pageId` asked of its parcel (ParcelDetailView's `chose(_:on:)`). The page is
     * open already. Naming the parcel asks for its new name; changing its carrier opens the carrier editor. Copying puts
     * the first number on the clipboard and says so on its row. Archiving and restoring save the change, then leave the
     * page; deleting asks first. Only one change of the page's is saved at a time, and an alert over it says why one
     * failed. The menu offers no Share, as the iPhone's doesn't (only the iPad's menu bar does): the pass's button shares.
     */
    fun choseOnPage(pageId: UUID, item: ParcelMenuItem, parcel: Parcel) {
        when (item) {
            ParcelMenuItem.Open, ParcelMenuItem.Share -> Unit
            ParcelMenuItem.ChangeCarrier -> editCarrier(pageId)
            ParcelMenuItem.Rename -> rename(parcel, pageId)
            ParcelMenuItem.AddNote, ParcelMenuItem.EditNote -> openNote(parcel, pageId)
            ParcelMenuItem.CopyTrackingNumber -> parcel.trackingNumbers.firstOrNull()?.let { copyOnPage(pageId, it) }
            ParcelMenuItem.Archive -> leaveOnPage(pageId) {
                saveArchive(parcel)
                countToVerifyActed(parcel)
            }
            ParcelMenuItem.Restore -> leaveOnPage(pageId, "detail.restoreFailed") {
                source.restore(parcel)
                countToVerifyActed(parcel)
                announce("app.restoredAnnouncement", parcel)
            }
            ParcelMenuItem.Delete -> deleting = DeleteRequest(parcel.id, pageId)
            ParcelMenuItem.MarkDelivered -> markOnPage(pageId, parcel, marked = true, counter = "parcel-mark-delivered-menu")
            ParcelMenuItem.UnmarkDelivered -> markOnPage(pageId, parcel, marked = false, counter = "parcel-mark-delivered-undo")
            // The menu opens the carrier's help page and the shop's page itself, with the browser at hand, and the page's question.
            ParcelMenuItem.ContactCarrier, ParcelMenuItem.ShopPage, ParcelMenuItem.ReportProblem -> Unit
        }
    }

    /**
     * The note sheet open over the window (a page's `showingNote`, the list's `prompts.noting`), kept with the window:
     * on the parcel of the page that asked, or of a card's menu ([ParcelNoteHost]). What it shows and does is the
     * source's for as long as it is open ([ParcelNoteWork]).
     */
    var noting: NoteRequest?
        get() = prompts.noting.value?.let { NoteRequest.from(it) }
        private set(value) {
            prompts.noting.value = value?.saved
        }

    /** The note sheet has closed and is still on its way down: TalkBack goes back once it has gone. */
    var notingClosing: Boolean by mutableStateOf(false)
        private set

    /**
     * Opens the sheet of the parcel's private note, from its menu: the card's, or the page with `pageId`'s. A deleted
     * note still waiting for its Undo is deleted now, so the sheet starts afresh and what it saves stays.
     */
    fun openNote(parcel: Parcel, pageId: UUID?) {
        noting?.let { source.notes.close(it.id) }
        noteAway = null
        notingClosing = false
        val request = NoteRequest(UUID.randomUUID(), parcel.id, pageId)
        source.notes.open(request, parcel, keepParcel = pageId == null)
        source.notes.commitNow(source)
        noting = request
    }

    /** The note sheet whose person has gone to the camera or a chooser, and what came back ([NoteAway]). */
    var noteAway: NoteAway?
        get() = prompts.noteAway.value
        set(value) {
            prompts.noteAway.value = value
        }

    /**
     * The note sheet [away] left open, made again where the system ended Peek while the camera or a chooser was in
     * front: on its page where that page is shown again, else over the list on its parcel; its words as they were.
     * Null until its parcel is back, and a page's until the page open when the system closed the app is back.
     */
    fun reopenNote(away: NoteAway): NoteSheetWork? {
        if (away.request.pageId != null && navigator.restoring) return null
        val onPage = away.request.pageId?.takeIf { it == navigator.navigation.shown }
        val parcel = onPage?.let { pageParcel(it, parcels) } ?: parcels.firstOrNull { it.id == away.request.parcelId } ?: return null
        val request = away.request.copy(pageId = onPage)
        source.notes.open(request, parcel, keepParcel = onPage == null, away)
        notingClosing = false
        noting = request
        return source.notes.sheet(request.id)
    }

    /** The pen of the note on the page with `pageId`: its sheet, TalkBack going back to `focus` once it has closed. */
    fun noteOnPage(pageId: UUID, focus: AccessibilityFocus? = null) {
        if (modal || navigator.navigation.shown != pageId) return
        val parcel = menuParcel(pageId) ?: return
        if (focus != null) returnFocus = focus
        openNote(parcel, pageId)
    }

    /**
     * The parcel the note sheet `request` shows: the page's as it is now, none once gone; or a card's as the list has
     * it now, else as its menu found it ([NoteSheetWork.parcel]).
     */
    fun notedParcel(request: NoteRequest, work: NoteSheetWork, parcels: List<Parcel>): Parcel? {
        val pageId = request.pageId ?: return parcels.firstOrNull { it.id == request.parcelId } ?: work.parcel
        return pageParcel(pageId, parcels)
    }

    /** ✕, Save done, a tap outside, the back, a drag down, or its page gone: the note sheet closes. */
    fun closeNote() {
        val request = noting ?: return
        source.notes.close(request.id)
        noting = null
        notingClosing = true
    }

    /** The note sheet has gone. */
    fun noteClosed() {
        if (noting != null) return
        notingClosing = false
    }

    /**
     * `TrackingNumberCopy.copy`: counts the copy and puts the number on the clipboard as its carrier's site takes it,
     * with the success tap ([copy]).
     */
    private fun copyNumber(entry: ParcelTrackingNumber) {
        source.action("parcel-copy-tracking")
        copy(TrackingNumberCopy.text(entry.number, entry.carrier))
    }

    /**
     * What a card's menu asked of its parcel. Sharing it opens its share sheet on the parcel as the menu found it
     * (`prompts.sharing = parcel`). Archiving it is the same as swiping it away, Undo and all.
     */
    fun chose(item: ParcelMenuItem, parcel: Parcel) {
        when (item) {
            ParcelMenuItem.Open -> {
                // TalkBack goes on to the parcel's page rather than back to its card.
                returnFocus = null
                navigator.open(parcel.id)
            }
            ParcelMenuItem.Rename -> rename(parcel, pageId = null)
            // The note's sheet opens over the parcel's page, where its card and its Undo are, as on the iPhone.
            ParcelMenuItem.AddNote, ParcelMenuItem.EditNote -> {
                returnFocus = null
                noteAsked = parcel.id
                navigator.open(parcel.id)
            }
            ParcelMenuItem.Share -> openShare(ShareRequest(UUID.randomUUID(), parcel.id, pageId = null), parcel)
            ParcelMenuItem.ChangeCarrier ->
                openCarrierEditor(CarrierEditorRequest(UUID.randomUUID(), parcel.id, pageId = null, initialCarrier = null), parcel)
            ParcelMenuItem.CopyTrackingNumber -> {
                copyNumber(parcel.trackingNumbers.firstOrNull() ?: return)
                // The iPhone's toast and its announcement up to Android 12L; from 13 the system's overlay shows the copy
                // and TalkBack hears it, so the app adds no second one.
                if (!Device.confirmsCopies) show(text("detail.copied"))
            }
            ParcelMenuItem.Archive -> archive(parcel)
            ParcelMenuItem.Restore -> restore(parcel)
            ParcelMenuItem.Delete -> deleting = DeleteRequest(parcel.id, pageId = null)
            // Only the parcel's page offers its carrier's support, its shop's page, its question and its delivered mark.
            ParcelMenuItem.ContactCarrier, ParcelMenuItem.ShopPage, ParcelMenuItem.ReportProblem, ParcelMenuItem.MarkDelivered,
            ParcelMenuItem.UnmarkDelivered,
            -> Unit
        }
    }

    /** Where a card stands in its item of the list (`places.stand(id, at:)`), which its flight and Pip's sight start from. */
    fun stand(parcelId: UUID, frame: Rect) = places.stand(parcelId, frame)

    /** The keys of the list's items, in its order, as last drawn ([cardKey] for a card). */
    var itemKeys: List<Any> = emptyList()

    /** The room above each of the list's items, in pixels, as last drawn: a card's is above it, in its item. */
    var itemTops: List<Float> = emptyList()

    /**
     * The card at the top of the list: the first that shows below the list's top, once a card above it has scrolled
     * away. None while the list shows its first card, which keeps the list at its top as the window turns.
     */
    fun topCard(): UUID? {
        val item = listState.layoutInfo.visibleItemsInfo.firstOrNull { cardId(it.key) != null && it.offset + it.size > 0 } ?: return null
        if (itemKeys.take(item.index).none { cardId(it) != null }) return null
        return cardId(item.key)
    }

    /** The list's item that shows the parcel: its card, or the archive's shelf for an archived one. */
    private fun itemIndex(parcelId: UUID): Int? {
        itemKeys.indexOfFirst { cardId(it) == parcelId }.takeIf { it >= 0 }?.let { return it }
        if (layout.sections.none { it.kind == ParcelSectionKind.Archived && it.parcels.any { parcel -> parcel.id == parcelId } }) return null
        return itemKeys.indexOf(ARCHIVE_KEY).takeIf { it >= 0 }
    }

    suspend fun scrollToTop(reduceMotion: Boolean) {
        dropFlights()
        if (reduceMotion) listState.scrollToItem(0) else listState.animateScrollToItem(0)
    }

    /**
     * The list back at its top for the search ([searchReturning]), and then its field takes the cursor, as it does
     * where a drag cut the scroll short.
     */
    suspend fun returnToSearch(reduceMotion: Boolean) {
        try {
            scrollToTop(reduceMotion)
        } catch (error: CancellationException) {
            currentCoroutineContext().ensureActive()
        } finally {
            searchReturning = false
        }
    }

    /** `proxy.scrollTo(id)`: the card scrolled just far enough to show whole, on a snappy 0.25 s. */
    suspend fun bringIntoView(parcelId: UUID, reduceMotion: Boolean) {
        dropFlights()
        val info = listState.layoutInfo
        val index = itemIndex(parcelId) ?: return
        val item = info.visibleItemsInfo.firstOrNull { it.index == index }
        if (item == null) {
            if (reduceMotion) listState.scrollToItem(index) else listState.animateScrollToItem(index)
            return
        }
        val end = info.viewportEndOffset - info.afterContentPadding
        val delta = when {
            item.offset < 0 -> item.offset
            item.offset + item.size > end -> minOf(item.offset, item.offset + item.size - end)
            else -> return
        }.toFloat()
        if (reduceMotion) listState.scrollBy(delta) else listState.animateScrollBy(delta, Motion.snappy(0.25))
    }

    /**
     * `proxy.scrollTo(id, anchor: .center)` on `smooth(duration: 0.35)`: the list scrolls once, from where it stands,
     * until the parcel's card, not the room above it in its item (`.id` is on the card), is in its middle, as far as
     * the list goes; at once under Reduce Motion. A card the list doesn't lay out yet is aimed at from the items it
     * shows, and the aim put right as the card comes into view, the rest of the scroll stretched or shrunk to it, so
     * that the list never jumps.
     */
    suspend fun reveal(parcelId: UUID, reduceMotion: Boolean) {
        dropFlights()
        val index = itemIndex(parcelId) ?: return
        if (reduceMotion) {
            if (cardOffCentre(index) == null) listState.scrollToItem(index)
            cardOffCentre(index)?.takeIf { abs(it) >= 0.5f }?.let { listState.scrollBy(it) }
            return
        }
        val aim = cardOffCentre(index) ?: estimatedOffCentre(index) ?: return
        if (abs(aim) < 0.5f) return
        listState.scroll {
            // The scroll as planned: `rest` more pixels from `from`, over the spring's way from `at` to its end.
            var from = 0f
            var at = 0f
            var rest = aim
            var scrolled = 0f
            animate(0f, 1f, animationSpec = Motion.smooth(REVEAL_DURATION)) { fraction, _ ->
                scrolled += scrollBy(from + rest * (fraction - at) / (1 - at) - scrolled)
                val left = cardOffCentre(index) ?: return@animate
                if (abs(left - (from + rest - scrolled)) < 0.5f) return@animate
                if (fraction >= 1) {
                    scrolled += scrollBy(left)
                    return@animate
                }
                from = scrolled
                at = fraction
                rest = left
            }
        }
    }

    /**
     * How far the middle of the card at `index` is below the list's, in pixels, as far as the list scrolls where one of
     * its ends shows; null while the list doesn't lay the card out.
     */
    private fun cardOffCentre(index: Int): Float? {
        val info = listState.layoutInfo
        val shown = info.visibleItemsInfo
        val item = shown.firstOrNull { it.index == index } ?: return null
        val middle = item.offset + (itemTops.getOrElse(index) { 0f } + item.size) / 2
        val delta = middle - (info.viewportStartOffset + info.viewportEndOffset) / 2f
        val first = shown.first()
        val last = shown.last()
        val back = if (first.index == 0) minOf(first.offset, 0).toFloat() else Float.NEGATIVE_INFINITY
        val ahead = if (last.index == info.totalItemsCount - 1) {
            maxOf(last.offset + last.size - (info.viewportEndOffset - info.afterContentPadding), 0).toFloat()
        } else {
            Float.POSITIVE_INFINITY
        }
        return delta.coerceIn(back, ahead)
    }

    /**
     * Where the middle of the card at `index`, which the list doesn't lay out, would be below the list's, in pixels:
     * past the items shown, each item between as tall as those shown are on average.
     */
    private fun estimatedOffCentre(index: Int): Float? {
        val info = listState.layoutInfo
        val shown = info.visibleItemsInfo
        if (shown.isEmpty()) return null
        val average = shown.sumOf { it.size }.toFloat() / shown.size
        val start = if (index > shown.last().index) {
            shown.last().offset + shown.last().size + (index - shown.last().index - 1) * average
        } else {
            shown.first().offset - (shown.first().index - index) * average
        }
        return start + (itemTops.getOrElse(index) { 0f } + average) / 2 - (info.viewportStartOffset + info.viewportEndOffset) / 2f
    }

    /** The card the list showed at its top when the window turned, at its top again once the list is laid out anew. */
    suspend fun keepCard(parcelId: UUID) {
        val index = itemIndex(parcelId) ?: return
        dropFlights()
        listState.scrollToItem(index)
    }
}

/**
 * Add, open over the window (`showingAdd`), with the text pasted, dropped or shared that it opens with (`sharedDraft`)
 * and the name shared with it ([label]), or on the camera ([scanning], AddParcelView's `scanning`): each opening another
 * ([id]). Shared while Add is up, the draft and its name are to fill it ([fill], each share another) until it has. Once
 * Add has them, its form alone keeps them ([DeliveriesState.taken]).
 */
@Immutable
internal data class AddRequest(
    val id: UUID,
    val draft: String?,
    val scanning: Boolean = false,
    val label: String = "",
    val fill: UUID? = null,
    /** The account's order Add gives its number to, opened from the order's card: the parcel takes its place. */
    val order: UUID? = null,
    /**
     * Whether the text Add was given last, as it opened or filled in place, came from a link to a number on the site
     * (`/track#<number>`): its save is counted (`track-link-add`).
     */
    val trackLink: Boolean = false,
) {
    /**
     * As a window keeps it: the id, a `+` where it scans, `*` where a link to a number gave its text, `#` and the
     * fill's id where one waits, `@` and the order's id where it gives one its number, `:` and the name's length where
     * there is one, `~` where a name comes without a draft, then, after a space where there is either, the name and the
     * draft.
     */
    val saved: String
        get() = buildString {
            append(id)
            if (scanning) append(SCANNING)
            if (trackLink) append(TRACK_LINK)
            fill?.let { append(FILL).append(it) }
            order?.let { append(ORDER).append(it) }
            if (draft == null && label.isEmpty()) return@buildString
            if (label.isNotEmpty()) append(LABEL).append(label.length)
            if (draft == null) append(NO_DRAFT)
            append(' ').append(label).append(draft.orEmpty())
        }

    companion object {
        private const val SCANNING = "+"
        private const val TRACK_LINK = "*"
        private const val FILL = "#"
        private const val ORDER = "@"
        private const val LABEL = ":"
        private const val NO_DRAFT = "~"

        fun from(saved: String): AddRequest {
            val head = saved.substringBefore(' ')
            val rest = if (' ' in saved) saved.substringAfter(' ') else null
            val withOrder = head.substringBefore(LABEL)
            val ids = withOrder.substringBefore(ORDER)
            val labelLength = head.substringAfter(LABEL, "").removeSuffix(NO_DRAFT).toIntOrNull() ?: 0
            val linked = ids.substringBefore(FILL)
            val opening = linked.removeSuffix(TRACK_LINK)
            val draft = if (head.endsWith(NO_DRAFT)) null else rest?.drop(labelLength)
            return AddRequest(
                UUID.fromString(opening.removeSuffix(SCANNING)), draft, scanning = opening.endsWith(SCANNING),
                label = rest?.take(labelLength).orEmpty(), fill = ids.substringAfter(FILL, "").ifEmpty { null }?.let(UUID::fromString),
                order = withOrder.substringAfter(ORDER, "").ifEmpty { null }?.let(UUID::fromString),
                trackLink = linked.endsWith(TRACK_LINK),
            )
        }
    }
}

/** The number a page with `pageId` copied, which its row says it copied. */
@Immutable
internal data class CopiedNumber(val pageId: UUID, val number: String)

/**
 * The carrier editor asked for on the parcel with `parcelId`, from the page with `pageId` or a card's menu, opening on
 * `initialCarrier` where a prompt names one (`CarrierEditorRequest`), and the key of what the button that opened it says
 * where it asked for a detail, a postcode say ([asked]): each request another ([id]), as each of the iPhone's has its own
 * id.
 */
@Immutable
internal data class CarrierEditorRequest(
    val id: UUID,
    val parcelId: UUID,
    val pageId: UUID?,
    val initialCarrier: CarrierId?,
    val asked: String? = null,
) {
    /** As a window keeps it: the ids, the page's or "-", the carrier or "-", and what was asked or "-", a space between. */
    val saved: String get() = listOf(id, parcelId, pageId ?: "-", initialCarrier?.rawValue ?: "-", asked ?: "-").joinToString(" ")

    companion object {
        fun from(saved: String): CarrierEditorRequest {
            val fields = saved.split(" ")
            val (id, parcelId, pageId, carrier) = fields
            return CarrierEditorRequest(
                UUID.fromString(id), UUID.fromString(parcelId), pageId.takeIf { it != "-" }?.let(UUID::fromString),
                carrier.takeIf { it != "-" }?.let(::CarrierId), fields.getOrNull(4)?.takeIf { it != "-" },
            )
        }
    }
}

/**
 * The list opened from "Do you know who delivers it?" on the page with `pageId`, counted under `reason`
 * ([carrierAskReason]), for the answer tapped ([picking]).
 */
@Immutable
internal data class CarrierPickRequest(val pageId: UUID, val reason: String, val picking: CarrierAskPicking) {
    /** As a window keeps it, a line each: the page, the reason, the answer's place, its name if it has one, then its carriers. */
    val saved: String
        get() = (listOf(pageId, reason, picking.spot.rawValue, picking.name.orEmpty()) + picking.carriers.map { it.rawValue }).joinToString("\n")

    companion object {
        fun from(saved: String): CarrierPickRequest? {
            val lines = saved.split("\n")
            return CarrierPickRequest(
                UUID.fromString(lines[0]), lines[1],
                CarrierAskPicking(
                    CarrierAskSpot.entries.firstOrNull { it.rawValue == lines[2] } ?: return null, lines[3].ifEmpty { null }, lines.drop(4).map(::CarrierId),
                ),
            )
        }
    }
}

/**
 * A card's key in the list: its parcel within the group that draws it (Next up, the flagged, the others on their way,
 * a section). A card that moves to another group is another card, as the iPhone's are in their own `ForEach`: it
 * leaves its place and comes in at the new one rather than sliding there. Strings, which a window keeps.
 */
internal fun cardKey(group: String, parcelId: UUID): String = "$group/$parcelId"

/** The parcel whose card an item of the list is, if it is one. */
internal fun cardId(key: Any?): UUID? {
    val text = key as? String ?: return null
    val slash = text.lastIndexOf('/')
    if (slash < 0) return null
    return runCatching { UUID.fromString(text.substring(slash + 1)) }.getOrNull()
}

/** The archive's shelf's key in the list. */
internal const val ARCHIVE_KEY = "archive"

/** The overview's key in the list: its first item, which holds the search. */
internal const val OVERVIEW_KEY = "overview"

/** A shop's order page that couldn't be read or opened: its page says so in its own words ([DeliveriesState.openShopPage]). */
private class ShopPageUnopened : Exception()

/** Where a link to a number on the site is counted shown and added from (`track-link-shown`, `track-link-add`): Add. */
private const val TRACK_LINK_SPOT = "add"

/** Where the link to donate is counted shown and followed (`donate-view`, `donate-open`): the foot of the deliveries. */
private const val DONATE_SPOT = "deliveries"

/** `revealParcelID`'s scroll, `smooth(duration: 0.35)`. */
private const val REVEAL_DURATION = 0.35

/** How long a page's number says it was copied, in milliseconds. */
private const val COPIED_DURATION = 2_000L

/** A place moved up or down the list by `dy` points. */
private fun DeliveryCardPlace.shifted(dy: Float): DeliveryCardPlace = copy(frame = frame.offsetBy(0.0, dy.toDouble()))

/** `.spring(duration: 0.62, bounce: 0.16)`: the flights' spring. */
private const val FLIGHT_DURATION = 0.62
private const val FLIGHT_BOUNCE = 0.16

/** The list has 4 × 30 ms to lay the new cards out before one still unplaced is taken for one beyond the screen. */
private const val PLACE_ATTEMPTS = 4
private const val PLACE_WAIT = 30L

/** The pull holds its arrow turning this long at least, and its result this long, in milliseconds. */
private const val PULL_MINIMUM = 900L
private const val PULL_RESULT = 1100L
private const val PULL_SUCCESS = 700L
