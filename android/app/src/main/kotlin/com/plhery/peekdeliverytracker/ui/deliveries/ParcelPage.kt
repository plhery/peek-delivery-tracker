package com.plhery.peekdeliverytracker.ui.deliveries

import android.view.KeyEvent
import androidx.compose.foundation.ScrollState
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.calculateEndPadding
import androidx.compose.foundation.layout.calculateStartPadding
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.layout.wrapContentWidth
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.SideEffect
import androidx.compose.runtime.Stable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.runtime.snapshotFlow
import androidx.compose.runtime.snapshots.Snapshot
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.dropShadow
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.graphics.TransformOrigin
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.Layout
import androidx.compose.ui.layout.LayoutCoordinates
import androidx.compose.ui.layout.boundsInWindow
import androidx.compose.ui.layout.layout
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.layout.onPlaced
import androidx.compose.ui.layout.positionInWindow
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.platform.LocalUriHandler
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.platform.LocalWindowInfo
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.isTraversalGroup
import androidx.compose.ui.semantics.paneTitle
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Constraints
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.core.view.ViewCompat
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.compose.LocalLifecycleOwner
import androidx.lifecycle.compose.currentStateAsState
import androidx.lifecycle.repeatOnLifecycle
import com.plhery.peekdeliverytracker.core.AuthenticationState
import com.plhery.peekdeliverytracker.core.CarrierCatalog
import com.plhery.peekdeliverytracker.core.DateParser
import com.plhery.peekdeliverytracker.core.DeliveriesArrangement
import com.plhery.peekdeliverytracker.core.DeliveryAddressShown
import com.plhery.peekdeliverytracker.core.DeliveryAnalytics
import com.plhery.peekdeliverytracker.core.NotScannedLine
import com.plhery.peekdeliverytracker.core.ParcelAttention
import com.plhery.peekdeliverytracker.core.ParcelCheck
import com.plhery.peekdeliverytracker.core.ParcelFeedbackModel
import com.plhery.peekdeliverytracker.core.ParcelFeedbackSubject
import com.plhery.peekdeliverytracker.core.ParcelMenuItem
import com.plhery.peekdeliverytracker.core.ParcelPageColumns
import com.plhery.peekdeliverytracker.core.PickupHoursShown
import com.plhery.peekdeliverytracker.core.ReceivedByShown
import com.plhery.peekdeliverytracker.core.ShopShown
import com.plhery.peekdeliverytracker.core.activeTrackingCarrier
import com.plhery.peekdeliverytracker.core.announcedLong
import com.plhery.peekdeliverytracker.core.answeredAt
import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.attention
import com.plhery.peekdeliverytracker.core.badgeShop
import com.plhery.peekdeliverytracker.core.deliveryAddress
import com.plhery.peekdeliverytracker.core.displayedCarrier
import com.plhery.peekdeliverytracker.core.goneQuiet
import com.plhery.peekdeliverytracker.core.hasCarrierUpdate
import com.plhery.peekdeliverytracker.core.hasNewUpdate
import com.plhery.peekdeliverytracker.core.isArchived
import com.plhery.peekdeliverytracker.core.linksBesideTrouble
import com.plhery.peekdeliverytracker.core.marksDelivered
import com.plhery.peekdeliverytracker.core.parcelPeekAiDoubt
import com.plhery.peekdeliverytracker.core.notScannedLine
import com.plhery.peekdeliverytracker.core.paymentLink
import com.plhery.peekdeliverytracker.core.pickupHoursLine
import com.plhery.peekdeliverytracker.core.quotedWords
import com.plhery.peekdeliverytracker.core.receivedBy
import com.plhery.peekdeliverytracker.core.returnInProgress
import com.plhery.peekdeliverytracker.core.returnShop
import com.plhery.peekdeliverytracker.core.shipmentFacts
import com.plhery.peekdeliverytracker.core.shopPageReason
import com.plhery.peekdeliverytracker.core.waitingAt
import com.plhery.peekdeliverytracker.core.writtenAheadLine
import com.plhery.peekdeliverytracker.ui.AccessibilityFocus
import com.plhery.peekdeliverytracker.ui.LocalLanguage
import com.plhery.peekdeliverytracker.ui.LocalLocalizer
import com.plhery.peekdeliverytracker.ui.LocalNow
import com.plhery.peekdeliverytracker.ui.LocalUse24HourTime
import com.plhery.peekdeliverytracker.ui.LocalWeightUnit
import com.plhery.peekdeliverytracker.ui.WindowKey
import com.plhery.peekdeliverytracker.ui.WindowShortcutsEffect
import com.plhery.peekdeliverytracker.ui.accessibilityFocus
import com.plhery.peekdeliverytracker.ui.draw.CapsuleShape
import com.plhery.peekdeliverytracker.ui.draw.ContinuousRoundedShape
import com.plhery.peekdeliverytracker.ui.draw.MaintenanceBanner
import com.plhery.peekdeliverytracker.ui.map.rememberWorldAtlas
import com.plhery.peekdeliverytracker.ui.readFirst
import com.plhery.peekdeliverytracker.ui.symbols.PeekSymbol
import com.plhery.peekdeliverytracker.ui.symbols.SymbolScale
import com.plhery.peekdeliverytracker.ui.tabs.LocalTabOverlay
import com.plhery.peekdeliverytracker.ui.tabs.tabContentPadding
import com.plhery.peekdeliverytracker.ui.theme.GlassSurface
import com.plhery.peekdeliverytracker.ui.theme.LocalCarrierIdentities
import com.plhery.peekdeliverytracker.ui.theme.PeekTheme
import com.plhery.peekdeliverytracker.ui.theme.PressStyle
import com.plhery.peekdeliverytracker.ui.theme.button
import com.plhery.peekdeliverytracker.ui.theme.guidePages
import com.plhery.peekdeliverytracker.ui.theme.materialBackdrop
import com.plhery.peekdeliverytracker.ui.theme.rememberMaterialBackdrop
import com.plhery.peekdeliverytracker.ui.theme.sfLines
import com.plhery.peekdeliverytracker.ui.theme.shownCarrierIdentity
import com.plhery.peekdeliverytracker.ui.zoom.ZoomTransition
import com.plhery.peekdeliverytracker.ui.zoom.pageBarItem
import java.util.UUID
import kotlin.math.max
import kotlin.math.roundToInt
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.filter
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.launch
import kotlinx.coroutines.withTimeoutOrNull

/**
 * Where the page starts, when something other than its own bar stands over its top: the demo's bar, which [DemoPage]
 * puts it under. Null where the page keeps clear of the bar's row itself.
 */
internal val LocalPageTop = compositionLocalOf<Dp?> { null }

/**
 * A stack of pages other than the deliveries': the first open's own (FirstOpenView's `NavigationStack`), which its
 * sample parcel's page zooms out of with [zoom] and goes back to with [back], over the whole window whatever the
 * deliveries' arrangement.
 */
internal class PageStack(val zoom: ZoomTransition, val back: () -> Unit)

/** The stack the page stands in where it isn't the deliveries'; null in theirs. */
internal val LocalPageStack = staticCompositionLocalOf<PageStack?> { null }

/**
 * ParcelDetailView's frame (B-S01): the parcel with `parcelId` on its page, over the list or beside it.
 *
 * The parcel is the sample Pip holds where that is the page's ([DeliveriesState.sample]), else the parcel of the
 * deliveries with that id or that had it before its carrier changed. The page's paper holds the pass and, under it,
 * the history; given room for two columns beside the list it puts the history beside the pass instead
 * ([ParcelPageColumns]), 28 apart, and in one column it keeps the two 20 apart, a line under the pass. The page
 * scrolls, with no scroll bar, its content 26 apart, 16 in from the window's safe sides, 10 under the bar and 36 over
 * the window's foot, and no wider than the two columns at their widest (1080) or 640 in one, centred; the ground fades
 * out under the bar over what scrolls under it (`softTopEdge()`). Under the paper stands the question asked about the
 * page, and over the page's foot what it says on the way back from the carrier's site, with its sheets
 * ([ParcelFeedbackOverlays]); a "Yes" there may be the moment to ask for a rating ([PageReviewing]). No bar names the
 * page; TalkBack hears it as "Parcel details" (`windowTitle`).
 *
 * A parcel the deliveries no longer have (deleted elsewhere, or signed out) shows `ContentUnavailableView` instead:
 * "Parcel", a box, and that it is no longer in the list (B-ST01). One a notification or a link opened before the list
 * had it is asked for first: the list's spinner, then why the list couldn't be read ([Absence]).
 *
 * Esc goes back to the list from a page over it, and the ••• menu's keys act on the parcel while nothing covers it.
 */
@Composable
internal fun ParcelPage(state: DeliveriesState, parcelId: UUID) {
    val menuParcel = state.liveMenuParcel(parcelId)
    val parcel = state.sample(parcelId) ?: menuParcel
    // An order's or a shop wait's page is drawn on the same frame, from the parcel page's parts.
    val awaited = if (parcel == null) rememberAwaited(state, parcelId) else null
    val absence = rememberAbsence(state, parcelId, shown = parcel != null || awaited != null)
    val colors = PeekTheme.colors
    val title = localized(if (awaited is AwaitedPage.Order) "order.details" else "detail.label")
    // Under the demo's bar, or clear of the page's own bar's row.
    val top = LocalPageTop.current ?: (barRowTop() + BAR_HEIGHT)
    val padding = tabContentPadding()
    val edges = LocalColumnEdges.current
    val direction = LocalLayoutDirection.current
    val start = if (edges.start) padding.calculateStartPadding(direction) else 0.dp
    val end = if (edges.end) padding.calculateEndPadding(direction) else 0.dp
    val bottom = padding.calculateBottomPadding()
    val feedback = rememberFeedback(state, parcelId, parcel)
    // The page's scroll, which the word at its foot shows through its glass.
    val backdrop = rememberMaterialBackdrop()
    PageKeys(state, parcelId, menuParcel)
    SeenWhileOpen(state, menuParcel, parcelId)
    // "Add a note" chosen on its card: the sheet opens over the page once it has come in. Asked once, the request goes
    // then, or with the page left before.
    LaunchedEffect(state.noteAsked, menuParcel?.id) {
        val asked = state.noteAsked ?: return@LaunchedEffect
        if (menuParcel == null || (asked != parcelId && asked != menuParcel.id)) return@LaunchedEffect
        try {
            delay(NOTE_ASKED_DELAY_MS)
        } finally {
            state.noteAsked = null
        }
        state.noteOnPage(parcelId)
    }
    Box(
        Modifier
            .fillMaxSize()
            .background(colors.background)
            .testTag(PARCEL_PAGE)
            .semantics { paneTitle = title },
    ) {
        if (parcel != null) {
            Box(Modifier.fillMaxSize().materialBackdrop(backdrop)) {
                PageScroll(state, parcel, parcelId, feedback, PageMargins(start, top, end, bottom))
            }
            if (top > 0.dp) SoftTopEdge(top)
        } else if (awaited != null) {
            AwaitedPageScroll(state, awaited, parcelId, PageMargins(start, top, end, bottom))
            if (top > 0.dp) SoftTopEdge(top)
        } else {
            val middle = Modifier.align(Alignment.Center).padding(start = start + PAGE_SIDE, top = top, end = end + PAGE_SIDE, bottom = bottom)
            when (absence) {
                Absence.Asked -> FirstLoad(middle.testTag(PARCEL_ASKED))
                is Absence.Unread -> ContentUnavailable("shippingbox", localized("common.parcel"), absence.why, middle.testTag(PARCEL_UNREAD))
                Absence.Gone ->
                    ContentUnavailable("shippingbox", localized("common.parcel"), localized("native.parcelMissing"), middle.testTag(PARCEL_MISSING))
            }
        }
        if (feedback != null) {
            ParcelFeedbackOverlays(
                state, feedback, backdrop, Modifier.align(Alignment.BottomCenter).padding(start = start, end = end, bottom = bottom),
            )
        }
        // What the page's note removed, with its Undo; a file removed in the open sheet says so in the sheet.
        val noteToast = state.source.notes.toast?.takeIf {
            it.pageId == parcelId && !(it.kind.ofFile && state.noting?.parcelId == it.parcelId)
        }
        val message = state.toast?.takeIf { it.pageId == parcelId }
        val foot = Modifier
            .align(Alignment.BottomCenter)
            .padding(start = start + NOTE_TOAST_SIDE, end = end + NOTE_TOAST_SIDE, bottom = bottom + NOTE_TOAST_BOTTOM)
            .widthIn(max = NOTE_TOAST_WIDTH)
        if (noteToast != null) {
            NoteUndoToast(state, noteToast, backdrop, foot)
        } else if (message != null) {
            MessageToast(message, backdrop, foot)
        }
    }
    if (feedback != null) PageReviewing(state, feedback, parcel, parcelId)
    // A debug build's `sdt.debug.parcelShare` opens the share sheet as the page comes (`.task { showingShare = true }`).
    if (state.source.launchPreviews.share != null) LaunchedEffect(parcelId) { state.shareOnPage(parcelId, null) }
}

/** What a page says while the deliveries don't have its parcel. */
private sealed interface Absence {
    /** It is asked for: the account's list hasn't been read since the page came. */
    data object Asked : Absence

    /** The list couldn't be read, and [why]. */
    data class Unread(val why: String) : Absence

    /** The list was read without it, or had it and no longer does. */
    data object Gone : Absence
}

/**
 * What the page says while it isn't [shown]. An account's parcel can be newer than the list this phone read last, one
 * added by email or on the web and opened from its notification: the list is read again before the page says it is gone,
 * and reads that come later show it. The demo's parcels and a guest's are all on this phone.
 */
@Composable
private fun rememberAbsence(state: DeliveriesState, parcelId: UUID, shown: Boolean): Absence {
    val source = state.source
    val session by source.session.collectAsState()
    val readAt by source.listReadAt.collectAsState()
    val error by source.errorMessage.collectAsState()
    val down by source.serverDown.collectAsState()
    val readBefore = remember(parcelId) { source.listReadAt.value }
    var known by rememberSaveable(parcelId.toString()) { mutableStateOf(false) }
    val read = readAt != readBefore && source.listIsWhole
    if (shown || read) SideEffect { known = true }
    val asks = !shown && !known && !read && session is AuthenticationState.SignedIn
    var asking by remember(parcelId) { mutableStateOf(true) }
    LaunchedEffect(parcelId, asks) {
        if (!asks) return@LaunchedEffect
        asking = true
        source.reload()
        asking = false
    }
    val notice = down
    return when {
        !asks -> Absence.Gone
        asking -> Absence.Asked
        notice != null -> Absence.Unread(LocalLocalizer.current.maintenanceText(notice, readAt = null))
        else -> error?.let(Absence::Unread) ?: Absence.Asked
    }
}

/**
 * The page's question (`@StateObject feedback`), the source's for the page's id so that it lasts through the window made
 * again, told what the page shows each time that changes (`onChange(of: parcel.flatMap(feedbackPage), initial: true)`).
 * Made as the page is first drawn once it has opened; on its way out the page keeps the one it had, and makes none.
 */
@Composable
private fun rememberFeedback(state: DeliveriesState, pageId: UUID, parcel: Parcel?): ParcelFeedbackWork? {
    val source = state.source
    val page = feedbackPage(state, pageId, parcel)
    val client = parcel?.let(source::feedbackClient)
    val held = remember { arrayOfNulls<ParcelFeedbackWork>(1) }
    val work = source.feedbacks.work(pageId, source.scope) { source.feedbackModel().apply { show(page, client) } } ?: held[0]
    held[0] = work
    LaunchedEffect(work, page) { work?.show(page, client, source.launchPreviews.feedback) }
    // "It has arrived" also marks the reader's own parcel delivered, where the page's menu would.
    val marks = page != null && parcel != null && parcel.marksDelivered(source.ownsParcel(parcel))
    SideEffect { work?.arrivedMark = if (marks && parcel != null) state.arrivedMark(pageId, parcel) else null }
    return work
}

/**
 * `feedbackPage(_:)`: what the question at the end of the page is asked about, or null while it asks nothing. The demo's
 * stories and the sample are made up: nothing is asked of them, but under a debug build's `sdt.debug.parcelFeedback`.
 * Nor is anything asked of a copy the service forgot, which has no lookup left to answer about, nor on a server that
 * keeps no answers (`asksParcelFeedback`).
 */
@Composable
private fun feedbackPage(state: DeliveriesState, pageId: UUID, parcel: Parcel?): ParcelFeedbackModel.Page? {
    val language = LocalLanguage.current
    if (parcel == null || state.source.isFrozen(parcel) || !state.source.asksParcelFeedback) return null
    return ParcelFeedbackModel.Page(
        parcel, ParcelFeedbackSubject.Parcel(parcel.id), showsHistory(parcel), madeUp = (state.source.isDemo || state.sample(pageId) != null) && state.source.launchPreviews.feedback == null,
        carrier = CarrierCatalog.shared.info(parcel.displayedCarrier, language).displayName, language = language,
        now = LocalNow.current(),
    )
}

/** The window's safe sides the page keeps clear of, and its top under the bar. */
internal class PageMargins(val start: Dp, val top: Dp, val end: Dp, val bottom: Dp)

/**
 * The page's place, kept with the window. A window made again (a rotation, a change of theme) lays the page out once
 * before the window's insets reach it, as Compose reads them a frame late: the page stands taller and its foot is
 * shorter, which takes a place near the foot back by as much. The place comes back once the page has its room, as the
 * iPhone's page keeps it, unless the reader has scrolled meanwhile. Under a debug build's `sdt.debug.parcelFeedback`
 * the page starts at its foot, where the question stands, and stays there as it grows until the reader scrolls
 * (`.defaultScrollAnchor(.bottom)`).
 */
@Composable
private fun rememberPageScroll(atFoot: Boolean): ScrollState {
    val scroll = rememberScrollState()
    val restored = remember(scroll) { Snapshot.withoutReadObservation { scroll.value } }
    if (atFoot) {
        LaunchedEffect(scroll) {
            // Where the foot was: a page still standing there follows it.
            var standing = 0
            snapshotFlow { scroll.maxValue }.filter { it != Int.MAX_VALUE }.collect { foot ->
                if (scroll.value >= standing) scroll.scrollTo(foot)
                standing = foot
            }
        }
        return scroll
    }
    LaunchedEffect(scroll) {
        if (restored == 0) return@LaunchedEffect
        withTimeoutOrNull(ROOM_MILLIS) { snapshotFlow { scroll.maxValue }.first { it in restored..<Int.MAX_VALUE } }
        val untouched = !scroll.lastScrolledForward && !scroll.lastScrolledBackward
        if (untouched && scroll.value < restored) scroll.scrollTo(minOf(restored, scroll.maxValue))
    }
    return scroll
}

/**
 * The page's ScrollView: the paper, in one column or two, and the question under it. A copy the service forgot has the
 * note that says so over the paper ([FrozenNote]), and its removal under it ([RemoveFromDevice]).
 */
@Composable
private fun PageScroll(state: DeliveriesState, parcel: Parcel, pageId: UUID, feedback: ParcelFeedbackWork?, margins: PageMargins) {
    val largeText = PeekTheme.dynamicTypeSize.isAccessibilitySize
    val history = showsHistory(parcel)
    val frozen = state.source.isFrozen(parcel)
    // Where the scroll shows what it holds, which the question comes in as it is seen in.
    val viewport = remember { arrayOfNulls<LayoutCoordinates>(1) }
    BoxWithConstraints(Modifier.fillMaxSize().onPlaced { viewport[0] = it }) {
        val columns = ParcelPageColumns.fit(
            maxWidth.value.toDouble(), besideList = LocalPageStack.current == null && state.arrangement == DeliveriesArrangement.SideBySide,
            largeText = largeText, history = history,
        )
        Column(
            Modifier
                .fillMaxSize()
                .verticalScroll(rememberPageScroll(atFoot = state.source.launchPreviews.feedback != null))
                .padding(start = margins.start, top = margins.top + PAGE_TOP, end = margins.end, bottom = margins.bottom + PAGE_BOTTOM)
                .fillMaxWidth()
                .wrapContentWidth()
                .widthIn(max = if (columns) ParcelPageColumns.widest.dp else SINGLE_COLUMN_WIDTH)
                .padding(horizontal = PAGE_SIDE)
                .testTag(PAGE_CONTENT),
            verticalArrangement = Arrangement.spacedBy(PAGE_SPACING),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            // A copy the service forgot says so; a parcel only the phone's reads of its shop moved on, that they stopped.
            if (frozen) FrozenNote(parcel) else ShopStoppedNotice(state, parcel)
            val ground = PeekTheme.colors.paper
            fun paper(tag: String) = Modifier
                .testTag(tag)
                .fillMaxWidth()
                .background(ground, ContinuousRoundedShape(PAPER_RADIUS))
                .padding(PAPER_PADDING)
            // Given the room, the history stands beside the pass rather than under it.
            PassAndHistory(columns, paper(if (columns) PAGE_COLUMNS else PAGE_SINGLE_COLUMN)) {
                LiveParcelPass(state, parcel, pageId, divided = !columns, Modifier.fillMaxWidth())
                PageHistory(state, parcel, pageId, history, Modifier.fillMaxWidth())
            }
            // Below the paper, on the ground it lies on, 8 in from its sides and no wider than 608. It waits while the
            // carrier is checked on opening, for what the check brings.
            if (feedback != null && !state.source.parcelCheck(parcel).sweeping) {
                ParcelFeedbackQuestion(
                    feedback, { viewport[0] }, Modifier.widthIn(max = FEEDBACK_WIDTH).padding(horizontal = FEEDBACK_SIDE), menu = true,
                    onHelp = { state.source.action("parcel-carrier-help") },
                    onClaim = { state.source.action("parcel-carrier-claim") },
                    onClaimShown = { state.source.action("parcel-carrier-claim-shown") },
                )
            }
            if (frozen) RemoveFromDevice(state, pageId)
        }
    }
}

/**
 * Over the paper of a copy the service forgot, the website's banner for one ("link.frozen.banner"): that Peek no longer
 * updates the parcel, and when the update shown was read (its last check, else its lookup), as a notice gives a moment
 * ([com.plhery.peekdeliverytracker.core.Localizer.moment]), in the calm notice the list shows while the server is down
 * ([MaintenanceBanner]): what is shown stays, and there is nothing to press.
 */
@Composable
private fun FrozenNote(parcel: Parcel) {
    val localizer = LocalLocalizer.current
    LocalUse24HourTime.current
    val now = LocalNow.current()
    val time = DateParser.date(parcel.answeredAt ?: parcel.createdAt)?.let { localizer.moment(it, now) }.orEmpty()
    MaintenanceBanner(localizer.text("link.frozen.banner", mapOf("time" to time)), Modifier.testTag(PAGE_FROZEN))
}

/**
 * At the foot of the page of a copy the service forgot, the website's footer for one: "Remove from this device" in
 * footnote in the secondary grey, a plain button 44 tall at least that dims while pressed and while the page saves a
 * change. It removes the parcel from the phone at once, with no question and no promise of when Peek forgets it: the
 * service has forgotten it already ([DeliveriesState.removeFrozenOnPage]).
 */
@Composable
private fun RemoveFromDevice(state: DeliveriesState, pageId: UUID) {
    val working = state.pageWorking(pageId)
    Box(
        Modifier
            .heightIn(min = REMOVE_HEIGHT)
            .testTag(PAGE_REMOVE)
            .button(interactionSource = null, indication = PlainPress, enabled = !working, role = Role.Button) { state.removeFrozenOnPage(pageId) }
            .plainDisabled(!working)
            .padding(horizontal = REMOVE_SIDE),
        contentAlignment = Alignment.Center,
    ) {
        Text(localized("link.remove.now"), color = PeekTheme.colors.secondaryText, style = PeekTheme.type.footnote.sfLines())
    }
}

/** The page shows what the carrier answered: a carrier is being asked, or one has answered (`showsHistory`). */
private fun showsHistory(parcel: Parcel): Boolean =
    CarrierCatalog.shared.tracksAutomatically(parcel.activeTrackingCarrier) || parcel.hasCarrierUpdate

/**
 * `liveParcelPass`: the pass and the offer of the delivery email ([EmailOfferSlot]), then who delivers it, asked while no
 * carrier was found for it ([ParcelCarrierQuestion]), then Peek AI ([PeekAiPageCard]),
 * then what the parcel waits for and what its carrier says, then its numbers, links and details, then what the page says
 * where no carrier is asked or why the last check failed, 12 apart, a line under them where the history stands under the
 * pass (`divided`). TalkBack goes through its parts before it leaves them (`.accessibilityElement(children: .contain)`).
 */
@Composable
private fun LiveParcelPass(state: DeliveriesState, parcel: Parcel, pageId: UUID, divided: Boolean, modifier: Modifier) {
    Column(modifier.semantics { isTraversalGroup = true }, verticalArrangement = Arrangement.spacedBy(PASS_SPACING)) {
        // The offer of the delivery email goes with the card, so that the room under it comes and goes with the offer.
        Column {
            PassHeader(state, parcel, pageId)
            EmailOfferSlot(state, parcel, pageId, Modifier.padding(top = PASS_SPACING))
        }
        // No carrier was found for it yet: its owner may say who delivers it, and that carrier is asked at once.
        ParcelCarrierQuestion(state, parcel, pageId)
        RoundOverCounted(state, parcel)
        CollectByCounted(state, parcel)
        LongWaitCounted(parcel, named = !state.source.isFrozen(parcel), state.source::action)
        ReturningCounted(parcel, state.source::action)
        ReturnReasonCounted(parcel, state.source::action)
        LocalNameCounted(parcel, state.source::action)
        NotScannedCounted(
            parcel.id, parcel.notScannedLine(LocalNow.current()).takeIf { !parcel.isArchived && !state.source.isFrozen(parcel) },
        ) { name, line -> state.source.action(name, reason = line) }
        WrittenAheadCounted(parcel.id, parcel.writtenAheadLine.takeIf { !state.source.isFrozen(parcel) }) { state.source.action(it) }
        // Peek AI's own estimate while it holds; none on a copy no longer updated, as on the iPhone.
        if (!state.source.isFrozen(parcel)) PeekAiPageCard(state, parcel)
        // The copy taps as a success does ([DeliveriesState.copy]), and is read out up to Android 12L ([DeliveriesState.announceCopy]).
        PickupPoint(parcel, { name, outcome -> state.source.action(name, outcome) }) {
            state.copy(it)
            state.announceCopy()
        }
        CarrierNotes(state, parcel, pageId)
        ParcelNoteCard(state, parcel, pageId)
        ShipmentIdentity(state, parcel, pageId)
        ShipmentDetails(state, parcel, pageId)
        if (divided) Box(Modifier.fillMaxWidth().height(1.dp / LocalDensity.current.density).background(PeekTheme.colors.divider))
    }
}

/**
 * The pass at the page's top ([LivePassCard]): the bell where alerts can be had, on a parcel of the deliveries. With an
 * account it opens the parcel's alerts while the account's email is on, the one way it has on a phone without pushes
 * ([DeliveriesSource.pushAvailable]); without one it needs pushes, and turns the parcel's notifications on this phone
 * off or back on. The share and the carrier where the parcel is the reader's own, rather than followed through someone
 * else's link; and the map once the atlas is read. A copy the service forgot has no bell, share or carrier to change:
 * its notifications and its link went with the lookup. An account's parcel answers about one parcel under two numbers
 * ([SameParcelAnswers]), with the open parcel the server takes for the same one.
 */
@Composable
private fun PassHeader(state: DeliveriesState, parcel: Parcel, pageId: UUID) {
    val session by state.source.session.collectAsState()
    val email by state.source.deliveryEmail.collectAsState()
    val sample = state.sample(pageId) != null
    val frozen = state.source.isFrozen(parcel)
    // Peek AI's doubt on the carrier's date: a "?" after it on the pass, and its card under the pass says how often.
    val showPeekAi by state.source.showPeekAi.collectAsState()
    val doubt = if (frozen) null else LocalLocalizer.current.parcelPeekAiDoubt(parcel, showPeekAi, LocalNow.current())
    PeekAiDoubtCounted(parcel.id, doubt != null, state.source::action)
    // A scan has a place, so the card shows the route once the map data has loaded.
    val atlas = rememberWorldAtlas(wanted = parcel.trackingEvents.any { it.place != null })
    val opensAlerts = session != AuthenticationState.Welcome && email?.bellOpensAlerts(parcel) == true
    val pushes = state.source.pushAvailable
    val bell = if (!sample && !frozen && (pushes || opensAlerts)) {
        // The same bell while nothing it acts on changes, so the card isn't composed again for a new one.
        remember(state, pageId, parcel, opensAlerts, pushes) {
            PassBell(opensAlerts, pushes, open = { state.openAlerts(pageId, it) }) { muted, saved -> state.muteOnPage(pageId, parcel, muted, saved) }
        }
    } else {
        null
    }
    // One parcel under two numbers, on an account's parcel: the demo and a guest's phone merge nothing.
    val parcels by state.source.parcels.collectAsState()
    val sameParcel = if (!sample && !frozen && !state.source.isDemo && !state.source.isGuest) {
        val suggested = parcel.carrierData?.sameParcelAs?.let { id -> parcels.firstOrNull { it.id == id && !it.isArchived } }
        remember(state, pageId, parcel, suggested) {
            SameParcelAnswers(suggested) { state.answerSameParcelOnPage(pageId, parcel, it) }
        }
    } else {
        null
    }
    LivePassCard(
        parcel, atlas, sample = sample, readerLink = state.source.viewerLink(parcel) != null, frozen = frozen, bell = bell,
        working = state.pageWorking(pageId), guest = state.source.isGuest, knowsPhoneDigits = state.source.knowsPhoneDigits(parcel),
        postcodeGiven = state.source.postcodeGiven(parcel), peekAiDoubt = doubt,
        onMap = { state.openMap(pageId, it) },
        onEditCarrier = { carrier, focus -> state.editCarrier(pageId, carrier, focus) },
        onAddDetail = { asked, carrier, focus -> state.editCarrier(pageId, carrier, focus, asked) }, onRename = { state.renameOnPage(pageId, it) },
        onShare = { state.shareOnPage(pageId, it) },
        onTrackSuggested = { state.trackSuggested(it, parcel.label) }, sameParcel = sameParcel,
        onPromptShown = { state.source.action(it) },
        onPostcodeAskShown = { state.source.action("parcel-link-postcode-shown", reason = it) },
        onHouseNumberShown = { state.source.action(HOUSE_NUMBER_SHOWN, spot = "page") },
        check = state.source.parcelCheck(parcel),
        // The pill naming its shop, once for each parcel while the app runs.
        onShopShown = { if (ShopShown.take(ShopShown.BADGE_PAGE_SHOWN, parcel.id)) state.source.action(ShopShown.BADGE_PAGE_SHOWN, reason = it) },
        // The shop's word on where it stands, once for each parcel while the app runs.
        onShopStageShown = { if (ShopShown.take(ShopShown.STAGE_SHOWN, parcel.id)) state.source.action(ShopShown.STAGE_SHOWN, reason = it) },
    )
}

/**
 * [PickupPointCard] while the parcel waits at its pickup point ([waitingAt]), on its page and its link's sheet;
 * afterwards the point is one of its facts. Under its address, when it is open ([pickupHours]). Its directions and its
 * copy are counted ([action]), and [copy] puts the point's name and address on the clipboard.
 */
@Composable
internal fun PickupPoint(parcel: Parcel, action: (String, DeliveryAnalytics.Outcome?) -> Unit, copy: (String) -> Unit) {
    val point = parcel.waitingAt ?: return
    val localizer = LocalLocalizer.current
    val identity = shownCarrierIdentity(parcel, localizer, LocalLanguage.current) ?: return
    PickupPointCard(
        point, identity,
        onDirections = { action("parcel-pickup-directions", null) },
        onCopy = {
            action("parcel-pickup-copy", DeliveryAnalytics.Outcome.Success)
            copy(point.query)
        },
        Modifier.testTag(PAGE_PICKUP),
        hours = pickupHours(parcel) { action(it, null) },
    )
}

/**
 * When the pickup point the parcel waits at is open ([pickupHoursLine]): the line follows the clock while it shows, as
 * the app comes back to it and each minute, and is counted once a day ([PickupHoursShown]).
 */
@Composable
private fun pickupHours(parcel: Parcel, action: (String) -> Unit): String? {
    val localizer = LocalLocalizer.current
    LocalUse24HourTime.current
    val now = LocalNow.current
    val lifecycle = LocalLifecycleOwner.current.lifecycle
    val time by produceState(now(), parcel.pickupHours, lifecycle) {
        if (parcel.pickupHours == null) return@produceState
        lifecycle.repeatOnLifecycle(Lifecycle.State.STARTED) {
            while (true) {
                value = now()
                delay(60_000)
            }
        }
    }
    val hours = localizer.pickupHoursLine(parcel.pickupHours, time)
    LaunchedEffect(parcel.id, hours != null) {
        if (hours != null && PickupHoursShown.take(parcel.id, now())) action(PickupHoursShown.action)
    }
    return hours
}

/**
 * Who can give the carrier the right address while it waits for one ([DeliveryRequestNote]); what the carrier says the
 * parcel waits on, or why it goes back ([CarrierSaysNote]), where a scan does ([carrierSays]) and says something; then
 * `ParcelQuietNote` while the parcel goes quiet, with a carrier known: without one, Peek is still
 * finding who has the parcel, as its status says. On the reader's own parcel the note offers to mark it delivered
 * (`link.quietHaveIt`), counted once for each opening of the page it shows on, and as it is tapped.
 */
@Composable
private fun CarrierNotes(state: DeliveriesState, parcel: Parcel, pageId: UUID) {
    val now = LocalNow.current()
    val localizer = LocalLocalizer.current
    val language = LocalLanguage.current
    if (!state.source.isFrozen(parcel)) {
        shownCarrierIdentity(parcel, localizer, language)?.let { identity ->
            DeliveryRequestNote(
                parcel, owner = state.source.viewerLink(parcel) == null, PeekTheme.colors.resolve(identity.ink),
                action = { name, reason -> state.source.action(name, reason = reason) }, Modifier.testTag(PAGE_REQUEST),
            )
        }
    }
    val quoted = carrierSays(parcel)
    val words = quoted?.quotedWords
    if (quoted != null && words != null) {
        val says = parcel.returnShop?.takeIf { parcel.returnInProgress }
            ?: LocalCarrierIdentities.current?.displayName(quoted.carrier ?: parcel.activeTrackingCarrier, language)
        if (says != null) CarrierSaysNote(words, says, Modifier.testTag(PAGE_CARRIER_SAYS))
    }
    // A label waiting for its handover has not gone quiet on the way, as the card says, until three weeks have passed. A
    // copy no longer updated says nothing of going quiet.
    if (parcel.isArchived || state.source.isFrozen(parcel) || parcel.displayedCarrier == CarrierId.Unknown ||
        parcel.attention(now) != ParcelAttention.Stalled || !parcel.goneQuiet(now)
    ) {
        return
    }
    NotScannedCounted(parcel.id, NotScannedLine.Seller.takeIf { parcel.announcedLong(now) }) { name, line -> state.source.action(name, reason = line) }
    val identity = shownCarrierIdentity(parcel, localizer, language) ?: return
    val marks = parcel.marksDelivered(state.source.ownsParcel(parcel))
    if (marks) LaunchedEffect(pageId) { state.source.action("parcel-mark-delivered-quiet-shown") }
    ParcelQuietNote(
        parcel, PeekTheme.colors.resolve(identity.ink), onHelp = { state.source.action("parcel-carrier-help") },
        Modifier.testTag(PAGE_QUIET),
        onHaveIt = if (marks) {
            { state.markOnPage(pageId, parcel, marked = true, counter = "parcel-mark-delivered-quiet") }
        } else {
            null
        },
    )
}

/**
 * The parcel's numbers and its carriers' pages ([ShipmentNumbers]), in its carrier's ink: none for the sample, whose
 * number is made up, nor for a number a link hides. A copy says so on its row ([DeliveriesState.copyOnPage]), and a
 * page opened is counted, and the page's question hears of the visit (`feedback.visited`), to ask on the way back.
 */
@Composable
private fun ShipmentIdentity(state: DeliveriesState, parcel: Parcel, pageId: UUID) {
    val language = LocalLanguage.current
    val identities = LocalCarrierIdentities.current ?: return
    val identity = shownCarrierIdentity(parcel, LocalLocalizer.current, language) ?: return
    val links = if (state.sample(pageId) == null && parcel.trackingNumber.isNotEmpty()) {
        parcel.linksBesideTrouble(identities.catalog.trackingLinks(parcel, language))
    } else {
        emptyList()
    }
    ShipmentNumbers(
        parcel, links, PeekTheme.colors.resolve(identity.ink),
        copied = state.copiedNumber?.takeIf { it.pageId == pageId }?.number,
        onCopy = { state.copyOnPage(pageId, it) },
        onLink = { link ->
            state.source.action("parcel-carrier-link")
            state.source.feedbacks.of(pageId)?.visited(link.name)
        },
        Modifier.testTag(PAGE_IDENTITY),
    )
}

/**
 * After the numbers, the shipment's facts where the parcel has carrier data ([ShipmentFacts]), with the page to pay its
 * import charges while they are owed ([ImportChargesPayLink]), then what the page says
 * where no carrier is asked, or why the last check failed ([TrackingNotes]): its carrier changes open the editor, and
 * its switch moves the parcel to the carrier its number names, where the parcel is the reader's to change rather than
 * the sample, followed through someone else's link or a copy the service forgot. Its Delete asks as the ••• menu's
 * does, wherever the page has one: not on the sample's. The carrier's page it opens while the carrier's site is down
 * or refuses every check is counted, and the page's question hears of the visit, as for the pages under the number.
 * Amazon's guide is linked only where the server serves its guides ([guidePages]).
 */
@Composable
private fun ShipmentDetails(state: DeliveriesState, parcel: Parcel, pageId: UUID) {
    val localizer = LocalLocalizer.current
    val language = LocalLanguage.current
    val identity = shownCarrierIdentity(parcel, localizer, language)
    val payment = LocalCarrierIdentities.current?.catalog?.paymentLink(parcel, language)?.takeIf { !state.source.isFrozen(parcel) }
    localizer.shipmentFacts(parcel, LocalWeightUnit.current)?.let {
        ShipmentFacts(it, Modifier.testTag(PAGE_FACTS)) {
            if (payment != null && identity != null) {
                ImportChargesPayLink(parcel.id, payment, PeekTheme.colors.resolve(identity.ink)) { name -> state.source.action(name) }
            }
        }
    }
    DeliveryFactsCounted(parcel.id, receivedBy = localizer.receivedBy(parcel) != null, address = parcel.deliveryAddress != null) { state.source.action(it) }
    if (identity == null) return
    val sample = state.sample(pageId) != null
    TrackingNotes(
        parcel, editable = !sample && state.source.viewerLink(parcel) == null && !state.source.isFrozen(parcel), working = state.pageWorking(pageId),
        ink = PeekTheme.colors.resolve(identity.ink), onEditCarrier = { state.editCarrier(pageId, focus = it) },
        onUpdateDetails = { state.editCarrier(pageId, focus = it, asked = "detail.updateTrackingDetails") },
        onSwitch = { carrier, focus -> state.switchCarrierOnPage(pageId, parcel, carrier, focus) },
        onDelete = if (sample) null else { focus -> state.deleteOnPage(pageId, focus) },
        onCarrierPage = { trouble, name ->
            state.source.action("parcel-carrier-link", reason = trouble.linkReason)
            state.source.feedbacks.of(pageId)?.visited(name)
        },
        action = state.source::action,
        amazonGuideUrl = if (guidePages()) CarrierCatalog.amazonGuideUrl(state.source.linkBaseUrl, LocalLanguage.current) else null,
        guest = state.source.isGuest,
    )
}

/**
 * Counts a delivered parcel's page naming who took it ([ReceivedByShown]) and where it was addressed to
 * ([DeliveryAddressShown]) while it does, each once a day for each parcel, as the web counts its page.
 */
@Composable
private fun DeliveryFactsCounted(parcelId: UUID, receivedBy: Boolean, address: Boolean, action: (String) -> Unit) {
    val now = LocalNow.current
    LaunchedEffect(parcelId, receivedBy, address) {
        if (receivedBy && ReceivedByShown.take(parcelId, now())) action(ReceivedByShown.action)
        if (address && DeliveryAddressShown.take(parcelId, now())) action(DeliveryAddressShown.action)
    }
}

/**
 * `AnyLayout(columns ? HStackLayout(alignment: .top, spacing: gap) : VStackLayout(alignment: .leading, spacing: 20))`:
 * the pass and the history side by side in equal widths, or the history 20 under the pass. One layout either way, as
 * the iPhone's is, so the pass and the journal keep what they hold (a journal shut, an address just copied) as the
 * page goes from one column to two: a tablet turning beside the list, a window resized, the text size changed.
 */
@Composable
private fun PassAndHistory(columns: Boolean, modifier: Modifier, content: @Composable () -> Unit) {
    Layout(content, modifier) { measurables, constraints ->
        val width = constraints.maxWidth
        if (columns) {
            val gap = ParcelPageColumns.gap.dp.roundToPx()
            val each = ((width - gap) / 2).coerceAtLeast(0)
            val placeables = measurables.map { it.measure(constraints.copy(minWidth = each, maxWidth = each, minHeight = 0)) }
            layout(width, placeables.maxOfOrNull { it.height } ?: 0) {
                placeables.forEachIndexed { index, placeable -> placeable.placeRelative(index * (each + gap), 0) }
            }
        } else {
            val spacing = STACK_SPACING.roundToPx()
            val placeables = measurables.map { it.measure(constraints.copy(minWidth = width, maxWidth = width, minHeight = 0)) }
            val height = placeables.sumOf { it.height } + spacing * (placeables.size - 1).coerceAtLeast(0)
            layout(width, height) {
                var y = 0
                for (placeable in placeables) {
                    placeable.placeRelative(0, y)
                    y += placeable.height + spacing
                }
            }
        }
    }
}

/** The history: the journal where the page shows what the carrier answered, then the sync line, 20 apart. */
@Composable
private fun PageHistory(state: DeliveriesState, parcel: Parcel, pageId: UUID, history: Boolean, modifier: Modifier) {
    Column(modifier, verticalArrangement = Arrangement.spacedBy(STACK_SPACING)) {
        // While the page names how far the carrier's pre-written route goes, or says it posts a pre-written timeline, its
        // steps show at first.
        if (history) {
            Journal(parcel, planOpen = parcel.writtenAheadLine != null && !state.source.isFrozen(parcel), state.source.parcelCheck(parcel).sweeping) {
                state.source.action(it)
            }
        }
        SyncStatus(state, parcel, pageId)
    }
}

/**
 * The tracking history ([ParcelJournal]) in its carrier's ink, its predicted steps shown at first with `planOpen`, and a
 * row for the news while its carrier is `checking` on opening. `action` counts what it shows.
 */
@Composable
private fun Journal(parcel: Parcel, planOpen: Boolean, checking: Boolean, action: (String) -> Unit) {
    val language = LocalLanguage.current
    val identity = shownCarrierIdentity(parcel, LocalLocalizer.current, language) ?: return
    val carrier = if (checking) CarrierCatalog.shared.info(parcel.displayedCarrier, language).displayName else null
    ParcelJournal(parcel, PeekTheme.colors.resolve(identity.ink), Modifier.testTag(PAGE_JOURNAL), planOpen, carrier, action)
}

/**
 * The sync line ([SyncLine]) in its carrier's ink, with its refresh where there is a carrier to ask again: not for the
 * sample, an archived parcel, or one whose carrier Peek doesn't ask. A refresh asks the carrier again while the page
 * waits ([DeliveriesState.refreshOnPage]). None for a copy the service forgot, which is never asked again: the note over
 * the paper says how old it is ([FrozenNote]).
 */
@Composable
private fun SyncStatus(state: DeliveriesState, parcel: Parcel, pageId: UUID) {
    if (state.source.isFrozen(parcel)) return
    val identity = shownCarrierIdentity(parcel, LocalLocalizer.current, LocalLanguage.current) ?: return
    val refreshes = state.sample(pageId) == null && !parcel.isArchived &&
        CarrierCatalog.shared.tracksAutomatically(parcel.activeTrackingCarrier)
    val language = LocalLanguage.current
    val noAnswer = if (state.source.parcelCheck(parcel) != ParcelCheck.Failed) null else LocalLocalizer.current.text(
        "check.noAnswer", mapOf("carrier" to CarrierCatalog.shared.info(parcel.displayedCarrier, language).displayName),
    )
    SyncLine(
        parcel, PeekTheme.colors.resolve(identity.ink), working = state.pageWorking(pageId),
        onRefresh = if (refreshes) ({ state.refreshOnPage(pageId, parcel) }) else null,
        Modifier.testTag(PAGE_SYNC_LINE), noAnswer = noAnswer,
    )
}

/**
 * The page's bar over the list, which [ZoomStack][com.plhery.peekdeliverytracker.ui.zoom.ZoomStack] keeps at the
 * window's top as the page zooms under it: ‹ on its glass at the leading edge, back to the list as the system's back
 * goes, and the parcel's ••• menu on its own at the trailing edge while the page shows a parcel of the deliveries
 * (none for the sample, nor for a parcel gone). No title: the pass names the parcel. In the first open's stack
 * ([LocalPageStack]) ‹ goes back to the first open, and reads as UIKit's back button over a screen with no title.
 * TalkBack reaches the bar before the page that scrolls under it ([readFirst]), as VoiceOver reaches a navigation bar.
 */
@Composable
internal fun ParcelPageBar(state: DeliveriesState, parcelId: UUID) {
    // An order's or a shop wait's page has a ••• menu too.
    val parcel = state.liveMenuParcel(parcelId) ?: rememberAwaited(state, parcelId)
    val padding = tabContentPadding()
    val direction = LocalLayoutDirection.current
    val navigator = state.navigator
    val stack = LocalPageStack.current
    val zoom = stack?.zoom ?: state.zoom
    Box(Modifier.readFirst().fillMaxWidth().padding(top = barRowTop()).height(BAR_ROW).testTag(PAGE_BAR)) {
        GlassSurface(
            CapsuleShape,
            Modifier
                .align(Alignment.CenterStart)
                .offset(x = padding.calculateStartPadding(direction) + BAR_MARGIN)
                .pageBarItem(zoom, leading = true)
                .size(BAR_BUTTON),
        ) {
            // TalkBack reads it as VoiceOver reads UIKit's back button: the title of what it goes back to, the list's or
            // the page's under this one, or Back where that has none.
            val back = localized(
                when {
                    stack != null -> "detail.back"
                    navigator.navigation.path.size > 1 -> "detail.label"
                    else -> "native.deliveries"
                },
            )
            PageBarButton("chevron.left", back, PAGE_BACK, Modifier.align(Alignment.Center)) {
                if (stack != null) stack.back() else navigator.pop(navigator.navigation.path.dropLast(1))
            }
        }
        if (parcel != null) {
            GlassSurface(
                CapsuleShape,
                Modifier
                    .align(Alignment.CenterEnd)
                    .offset(x = -(padding.calculateEndPadding(direction) + BAR_MARGIN))
                    .pageBarItem(zoom, leading = false)
                    .size(BAR_BUTTON),
            ) {
                PageMenuButton(state, parcelId, Modifier.align(Alignment.Center))
            }
        }
    }
}

/** The parcel's ••• (`Menu { ParcelMenuButtons }`) on the page with `pageId`, which opens its menu from where it stands. */
@Composable
internal fun PageMenuButton(state: DeliveriesState, pageId: UUID, modifier: Modifier = Modifier) {
    val focus = remember { AccessibilityFocus() }
    val order = rememberAwaited(state, pageId) is AwaitedPage.Order
    PageBarButton(
        "ellipsis", localized(if (order) "order.actions" else "detail.parcelActions"), PAGE_MENU_BUTTON,
        modifier.onGloballyPositioned { state.pageMenuButton = it.boundsInWindow() }.accessibilityFocus(focus),
    ) {
        if (state.modal) return@PageBarButton
        state.pageMenu = PageMenuRequest(pageId)
        state.returnFocus = focus
    }
}

/**
 * The parcel of the deliveries the page with `parcelId` acts on, as the deliveries change ([DeliveriesState.menuParcel]):
 * none for the sample, nor for a parcel gone.
 */
@Composable
internal fun DeliveriesState.liveMenuParcel(parcelId: UUID?): Parcel? {
    val parcels by source.parcels.collectAsState()
    return menuParcel(parcelId, parcels)
}

/**
 * A button of the page's bar, 44 square: a symbol in the ink, semibold at 17 points and at the large image scale, as
 * the iPhone's bar draws its items (its ‹ 20 points tall, its ••• 4), whatever the text size, as a bar's items keep
 * theirs.
 */
@Composable
internal fun PageBarButton(symbol: String, label: String, tag: String, modifier: Modifier, action: () -> Unit) {
    Box(
        modifier
            .size(BAR_BUTTON)
            .testTag(tag)
            .button(interactionSource = null, indication = PressStyle.tactile(0.94f), onClick = action)
            .semantics {
                contentDescription = label
                role = Role.Button
            },
        contentAlignment = Alignment.Center,
    ) {
        PeekSymbol(symbol, font = PeekTheme.type.fixed(BAR_SYMBOL, FontWeight.SemiBold), scale = SymbolScale.Large, tint = PeekTheme.colors.ink)
    }
}

/**
 * A parcel with news is seen while the reader is looking at its page (#72, ParcelDetailView's `unseenNews`), with "Mark
 * new updates" off too: a parcel someone opened, not the one shown beside the list by itself so that the column isn't
 * empty; nothing over the page or the list; the window resumed and focused, as the iPhone's scene is active and a Mac's
 * window is focused. It is seen again when news comes in while that lasts. The store clears its mark at once and tells
 * the account; the call runs in the app's scope, so the page closing doesn't cancel it.
 */
@Composable
private fun SeenWhileOpen(state: DeliveriesState, parcel: Parcel?, pageId: UUID) {
    val resumed = LocalLifecycleOwner.current.lifecycle.currentStateAsState().value.isAtLeast(Lifecycle.State.RESUMED)
    val focused = LocalWindowInfo.current.isWindowFocused
    val looking = state.navigator.navigation.chosen == pageId && resumed && focused && !state.modal && !state.showingFilters &&
        !state.linkShown
    val news = parcel?.takeIf { looking && it.hasNewUpdate }?.newsAt
    val current by rememberUpdatedState(parcel)
    LaunchedEffect(parcel?.id, news) {
        if (news == null) return@LaunchedEffect
        val seen = current ?: return@LaunchedEffect
        state.source.scope.launch { state.source.markSeen(seen) }
    }
}

/**
 * The page's keys (ParcelDetailView's `keys`), while the keyboard reaches the page, nothing stands over it, a parcel's
 * link's sheet included, and the search field doesn't have it: Esc back to the list from a page over it, and the keys
 * of the ••• menu's items on its parcel, Delete waiting while another change is saved. A page on its way back into its
 * card takes none. The window lists them while they answer, Delete only while it would act, as the iPad's Parcel menu
 * dims it (`busy`).
 */
@Composable
private fun PageKeys(state: DeliveriesState, pageId: UUID, parcel: Parcel?) {
    val stack = LocalPageStack.current
    val handle by rememberUpdatedState { event: KeyEvent -> state.pageKey(event, pageId, parcel, stack) }
    val view = LocalView.current
    DisposableEffect(view) {
        val listener = ViewCompat.OnUnhandledKeyEventListenerCompat { _, event -> handle(event) }
        ViewCompat.addOnUnhandledKeyEventListener(view, listener)
        onDispose { ViewCompat.removeOnUnhandledKeyEventListener(view, listener) }
    }
    WindowShortcutsEffect { state.pageKeys(parcel, stack).filterNot { it == WindowKey.Delete && state.pageWorking(pageId) } }
}

/**
 * The keys the page answers now: none while something stands over it, Esc alone on the first open's sample page, Esc
 * back to the list from a page over it, and its parcel's items'.
 */
private fun DeliveriesState.pageKeys(parcel: Parcel?, stack: PageStack?): List<WindowKey> {
    if (modal || showingFilters || searchFocused || linkShown) return emptyList()
    // The first open's sample page, over the first open: Esc goes back to it.
    if (stack != null) return listOf(WindowKey.Back)
    if (arrangement == DeliveriesArrangement.Stacked && navigator.navigation.chosen == null) return emptyList()
    val back = if (arrangement == DeliveriesArrangement.Stacked) listOf(WindowKey.Back) else emptyList()
    val items = parcel?.let { ParcelMenuItem.menu(it, onCard = false, reader = source.viewerLink(it) != null, frozen = source.isFrozen(it)).flatten() }.orEmpty()
    return back + items.mapNotNull(WindowKey::of)
}

private fun DeliveriesState.pageKey(event: KeyEvent, pageId: UUID, parcel: Parcel?, stack: PageStack?): Boolean {
    val keys = pageKeys(parcel, stack)
    val act = event.action == KeyEvent.ACTION_DOWN && event.repeatCount == 0
    if (WindowKey.Back in keys && event.hasNoModifiers() && event.keyCode == KeyEvent.KEYCODE_ESCAPE) {
        when {
            !act -> Unit
            stack != null -> stack.back()
            else -> navigator.pop(navigator.navigation.path.dropLast(1))
        }
        return true
    }
    if (parcel == null) return false
    val items = ParcelMenuItem.menu(parcel, onCard = false, reader = source.viewerLink(parcel) != null, frozen = source.isFrozen(parcel)).flatten()
        .filter { item -> WindowKey.of(item)?.let { it in keys } == true }
    val item = ParcelMenuItem.forShortcut(event, items) ?: return false
    if (act && !(item == ParcelMenuItem.Delete && pageWorking(pageId))) choseOnPage(pageId, item, parcel)
    return true
}

/**
 * The page's ••• menu open over the window, on the page with `pageId`: it shows and acts on that page's parcel as it is
 * now, and goes with it ([DeliveriesState.menuParcel]).
 */
@Stable
internal class PageMenuRequest(val pageId: UUID)

/**
 * The page's ••• menu, over the whole window where the tab shell is there to draw it ([LocalTabOverlay]), its glass
 * showing the page through it ([GlassOverlayLayer]).
 */
@Composable
internal fun PageMenuHost(state: DeliveriesState) {
    val request = state.pageMenu
    val host = LocalTabOverlay.current
    val content: (@Composable () -> Unit)? = request?.let { { PageMenuOverlay(state, it) } }
    if (host == null) {
        content?.invoke()
        return
    }
    GlassOverlayLayer(host, PAGE_MENU, content)
}

/**
 * The ••• menu (B-S09, `Menu { ParcelMenuButtons }`): the parcel's items on glass in their groups, growing out of the
 * button from its top trailing corner, over nothing dimmed; as tall as the window's safe area allows below the button's
 * top, scrolling past that. The keys that press the items show with a keyboard connected, and Delete waits while
 * another change is saved. A tap outside, the back gesture or a choice closes it; a choice acts once it has closed, on
 * the parcel as it is then. It goes at once with its parcel, deleted elsewhere, as the iPhone's goes with its •••.
 * TalkBack reaches only the menu, from its first item, and goes back to ••• as it closes.
 */
@Composable
private fun PageMenuOverlay(state: DeliveriesState, request: PageMenuRequest) {
    // An order's or a shop wait's page has a menu of its own.
    if (rememberAwaited(state, request.pageId) != null) {
        AwaitedMenuOverlay(state, request)
        return
    }
    val parcel = state.liveMenuParcel(request.pageId)
    val gone = parcel == null || state.navigator.navigation.shown != request.pageId
    LaunchedEffect(gone) { if (gone) state.pageMenu = null }
    if (parcel == null || gone) return
    // The carrier's help page, as the quiet note links it: the menu leads to its support only where there is one.
    val help = LocalCarrierIdentities.current?.catalog?.helpLink(parcel, LocalLanguage.current)
    // The question its reader answered waits for the parcel's next update: here it can be opened again.
    val feedback = state.source.feedbacks.of(request.pageId)
    val report = feedback?.held == true
    val own = state.source.ownsParcel(parcel)
    // The shop's order page Peek keeps for the account's own parcel: not a guest's, the demo's, nor one read through a link.
    val session by state.source.session.collectAsState()
    val shopPage = own && parcel.shopPage == true && state.sample(request.pageId) == null && !state.source.isDemo && !state.source.isGuest &&
        session is AuthenticationState.SignedIn
    val shop = parcel.badgeShop
    val items = remember(parcel, help != null, report, own, shopPage) {
        ParcelMenuItem.menu(
            parcel, onCard = false, reader = state.source.viewerLink(parcel) != null, frozen = state.source.isFrozen(parcel),
            help = help != null, report = report, own = own, shopPage = shopPage,
        )
    }
    // Counted once each time the menu opens offering the mark, and the shop's page by shop.
    val offersMark = items.any { ParcelMenuItem.MarkDelivered in it }
    val offersShopPage = items.any { ParcelMenuItem.ShopPage in it }
    LaunchedEffect(request) {
        if (offersMark) state.source.action("parcel-mark-delivered-menu-shown")
        if (offersShopPage) state.source.action(ShopShown.PAGE_SHOWN, reason = shopPageReason(shop), spot = ShopShown.PAGE_PARCEL)
    }
    val shortcuts = keyboardConnected()
    val title = parcel.label.ifEmpty { localized("common.parcel") }
    val menu = rememberMenuPresence(request) { state.pageMenu = null }
    val uriHandler = LocalUriHandler.current
    val choose = { item: ParcelMenuItem ->
        menu.close {
            if (item == ParcelMenuItem.ContactCarrier) {
                // Opened as the quiet note's link opens it, in the browser.
                help?.let {
                    state.source.action("parcel-carrier-help")
                    try {
                        uriHandler.openUri(it.url)
                    } catch (_: IllegalArgumentException) {
                        // Where no app opens web pages: nothing, as with the iPhone's link.
                    }
                }
            } else if (item == ParcelMenuItem.ReportProblem) {
                feedback?.reopen()
            } else if (item == ParcelMenuItem.ShopPage) {
                // Read once pressed and opened as the carrier's pages open, in the browser; kept nowhere.
                state.menuParcel(request.pageId)?.let { chosen ->
                    state.openShopPage(request.pageId, chosen) { link ->
                        try {
                            uriHandler.openUri(link)
                            true
                        } catch (_: IllegalArgumentException) {
                            false
                        }
                    }
                }
            } else {
                state.menuParcel(request.pageId)?.let { state.choseOnPage(request.pageId, item, it) }
            }
        }
    }
    MenuKeys(shortcuts, items, choose)
    PageMenuGlass(state, request, menu, title, width = { room -> parcelMenuWidth(items, shortcuts, room = room, carrier = help?.name, shop = shop?.name) }) {
        MenuItems(items, shortcuts, busy = state.pageWorking(request.pageId), choose, menu.first, carrier = help?.name, shop = shop?.name)
    }
}

/**
 * The page's ••• menu's glass over the window, growing out of the button from its top trailing corner, over nothing
 * dimmed; as tall as the window's safe area allows below the button's top, scrolling past that, [width] wide for the
 * room it has. A tap outside or the back closes it ([menu]). TalkBack reads it as [title].
 */
@Composable
internal fun PageMenuGlass(
    state: DeliveriesState,
    request: PageMenuRequest,
    menu: MenuPresence,
    title: String,
    width: @Composable (room: Float) -> Float,
    content: @Composable () -> Unit,
) {
    val density = LocalDensity.current
    BoxWithConstraints(
        Modifier
            .fillMaxSize()
            .testTag(PAGE_MENU)
            .pointerInput(request) { detectTapGestures { menu.close() } },
    ) {
        val windowWidth = constraints.maxWidth.toFloat()
        val windowHeight = constraints.maxHeight.toFloat()
        val insets = WindowInsets.safeDrawing
        val direction = LocalLayoutDirection.current
        var origin by remember { mutableStateOf(Offset.Zero) }
        val anchor = state.pageMenuButton.translate(-origin)
        val margin = with(density) { MENU_SIDE.toPx() }
        val leftmost = insets.getLeft(density, direction) + margin
        val rightmost = max(leftmost, windowWidth - insets.getRight(density, direction) - margin)
        val menuWidth = width(rightmost - leftmost)
        val frame = with(density) {
            val left = (anchor.right - menuWidth).coerceIn(leftmost, max(leftmost, rightmost - menuWidth))
            val top = max(anchor.top, insets.getTop(this).toFloat())
            val bottom = max(top, windowHeight - insets.getBottom(this) - MENU_MARGIN.toPx())
            Rect(left, top, left + menuWidth, bottom)
        }
        Box(Modifier.fillMaxSize().onGloballyPositioned { origin = it.positionInWindow() })
        GlassSurface(
            ContinuousRoundedShape(MENU_RADIUS),
            Modifier
                .layout { measurable, _ ->
                    val shown = menuWidth.roundToInt()
                    val placeable = measurable.measure(Constraints(shown, shown, 0, frame.height.roundToInt()))
                    layout(placeable.width, placeable.height) { placeable.place(frame.left.roundToInt(), frame.top.roundToInt()) }
                }
                .growingMenu(menu, TransformOrigin(1f, 0f))
                .pointerInput(Unit) { detectTapGestures { } }
                .semantics { paneTitle = title }
                .dropShadow(ContinuousRoundedShape(MENU_RADIUS), MENU_SHADOW),
        ) {
            Column(Modifier.verticalScroll(rememberScrollState()).padding(vertical = MENU_PADDING)) {
                content()
            }
        }
    }
}

/** How long a page made again waits for its room before it takes its place back. */
private const val ROOM_MILLIS = 500L

/** How long the page of a card's "Add a note" stands before the note's sheet rises over it, as on the iPhone. */
private const val NOTE_ASKED_DELAY_MS = 450L

internal val PAGE_SIDE = 16.dp
internal val PAGE_TOP = 10.dp
internal val PAGE_BOTTOM = 36.dp
internal val PAGE_SPACING = 26.dp
internal val SINGLE_COLUMN_WIDTH = 640.dp
private val STACK_SPACING = 20.dp
internal val PASS_SPACING = 12.dp
internal val PAPER_RADIUS = 26.dp
internal val PAPER_PADDING = 18.dp
private val FEEDBACK_WIDTH = 608.dp
private val FEEDBACK_SIDE = 8.dp
private val BAR_ROW = 44.dp
private val BAR_BUTTON = 44.dp
private val BAR_MARGIN = 20.dp
private val MENU_SIDE = 16.dp
internal val REMOVE_HEIGHT = 44.dp
internal val REMOVE_SIDE = 8.dp
private const val BAR_SYMBOL = 17f

/** The test tags of the page's parts, its bar's buttons and its menu. */
const val PAGE_CONTENT = "parcelPage.content"
const val PAGE_COLUMNS = "parcelPage.columns"
const val PAGE_SINGLE_COLUMN = "parcelPage.singleColumn"
const val PARCEL_MISSING = "parcelPage.missing"
internal const val PARCEL_ASKED = "parcelPage.asked"
internal const val PARCEL_UNREAD = "parcelPage.unread"
const val PAGE_BAR = "parcelPage.bar"
const val PAGE_BACK = "parcelPage.back"
const val PAGE_MENU_BUTTON = "parcelPage.menuButton"
const val PAGE_MENU = "parcelPage.menu"
const val PAGE_PASS = "parcelPage.pass"
const val PAGE_STATUS = "parcelPage.status"
const val PAGE_STILL_CHECKING = "parcelPage.stillChecking"
const val PAGE_SHOP_STAGE = "parcelPage.shopStage"
const val PAGE_MARKS = "parcelPage.marks"
const val PAGE_GLOBE = "parcelPage.globe"
const val PAGE_SHARE = "parcelPage.share"
const val PAGE_BELL = "parcelPage.bell"
const val PAGE_NAME = "parcelPage.name"
const val PAGE_ROUTE = "parcelPage.route"
const val PAGE_PROMPT = "parcelPage.prompt"
const val PAGE_QUIET = "parcelPage.quiet"
const val PAGE_JOURNAL = "parcelPage.journal"

/** The note over the page of a copy the service forgot, and its removal at the page's foot. */
const val PAGE_FROZEN = "parcelPage.frozen"
const val PAGE_REMOVE = "parcelPage.remove"
