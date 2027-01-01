package com.plhery.peekdeliverytracker.ui.deliveries

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.EnterTransition
import androidx.compose.animation.ExitTransition
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleIn
import androidx.compose.animation.scaleOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.calculateEndPadding
import androidx.compose.foundation.layout.calculateStartPadding
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.ime
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.layout.wrapContentSize
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.NonRestartableComposable
import androidx.compose.runtime.SideEffect
import androidx.compose.runtime.State
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.derivedStateOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.referentialEqualityPolicy
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.runtime.snapshotFlow
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.runtime.structuralEqualityPolicy
import androidx.compose.runtime.withFrameNanos
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.compositeOver
import androidx.compose.ui.zIndex
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.TransformOrigin
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.nestedscroll.nestedScroll
import androidx.compose.ui.layout.SubcomposeLayout
import androidx.compose.ui.layout.onPlaced
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.platform.LocalUriHandler
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.CustomAccessibilityAction
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.isTraversalGroup
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.IntSize
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.max
import com.plhery.peekdeliverytracker.core.AppNotices
import com.plhery.peekdeliverytracker.core.AuthenticationState
import com.plhery.peekdeliverytracker.core.CarrierRefusalShown
import com.plhery.peekdeliverytracker.core.CollectByShown
import com.plhery.peekdeliverytracker.core.NotScannedLine
import com.plhery.peekdeliverytracker.core.NotScannedShown
import com.plhery.peekdeliverytracker.core.DeliveriesArrangement
import com.plhery.peekdeliverytracker.core.ExperimentalPalette
import com.plhery.peekdeliverytracker.core.LittleWords
import com.plhery.peekdeliverytracker.core.LocalNameShown
import com.plhery.peekdeliverytracker.core.LongWaitShown
import com.plhery.peekdeliverytracker.core.ReturnReasonShown
import com.plhery.peekdeliverytracker.core.ReturningShown
import com.plhery.peekdeliverytracker.core.SentBackShown
import com.plhery.peekdeliverytracker.core.ToPickupPointShown
import com.plhery.peekdeliverytracker.core.ShopStoppedBanner
import com.plhery.peekdeliverytracker.core.returnInProgress
import com.plhery.peekdeliverytracker.core.returnReason
import com.plhery.peekdeliverytracker.core.shopStoppedBanners
import com.plhery.peekdeliverytracker.core.MaintenanceNotice
import com.plhery.peekdeliverytracker.core.ParcelArrival
import com.plhery.peekdeliverytracker.core.ParcelSectionKind
import com.plhery.peekdeliverytracker.core.PeekAiLikelyShown
import com.plhery.peekdeliverytracker.core.RoundOverShown
import com.plhery.peekdeliverytracker.core.ShopShown
import com.plhery.peekdeliverytracker.core.WrittenAheadLine
import com.plhery.peekdeliverytracker.core.WrittenAheadShown
import com.plhery.peekdeliverytracker.core.WrittenAheadStepShown
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.badgeShop
import com.plhery.peekdeliverytracker.core.displayedCarrier
import com.plhery.peekdeliverytracker.core.goesToPickupPoint
import com.plhery.peekdeliverytracker.core.isArchived
import com.plhery.peekdeliverytracker.core.isDelivered
import com.plhery.peekdeliverytracker.core.marksNewUpdate
import com.plhery.peekdeliverytracker.core.notice
import com.plhery.peekdeliverytracker.core.parcelPeekAiDoubt
import com.plhery.peekdeliverytracker.core.parcelPeekAiLikelyShown
import com.plhery.peekdeliverytracker.core.reason
import com.plhery.peekdeliverytracker.core.shopStopped
import com.plhery.peekdeliverytracker.core.roundOver
import com.plhery.peekdeliverytracker.core.shownCarrierTrouble
import com.plhery.peekdeliverytracker.core.wasSentBack
import com.plhery.peekdeliverytracker.core.writtenAheadFlag
import com.plhery.peekdeliverytracker.ui.AccessibilityFocus
import com.plhery.peekdeliverytracker.ui.LocalLanguage
import com.plhery.peekdeliverytracker.platform.Store
import com.plhery.peekdeliverytracker.ui.LocalLocalizer
import com.plhery.peekdeliverytracker.ui.LocalNow
import com.plhery.peekdeliverytracker.ui.arrival.UnlockReason
import com.plhery.peekdeliverytracker.ui.accessibilityFocus
import com.plhery.peekdeliverytracker.ui.readFirst
import com.plhery.peekdeliverytracker.ui.draw.ActivityIndicator
import com.plhery.peekdeliverytracker.ui.draw.CapsuleShape
import com.plhery.peekdeliverytracker.ui.draw.ContinuousRoundedShape
import com.plhery.peekdeliverytracker.ui.draw.LocalPipSight
import com.plhery.peekdeliverytracker.ui.draw.MaintenanceBanner
import com.plhery.peekdeliverytracker.ui.draw.NoticeBanner
import com.plhery.peekdeliverytracker.ui.draw.symbol
import com.plhery.peekdeliverytracker.ui.symbols.PeekSymbol
import com.plhery.peekdeliverytracker.ui.tabs.tabContentPadding
import com.plhery.peekdeliverytracker.ui.theme.IosTextStyle
import com.plhery.peekdeliverytracker.ui.theme.LocalCarrierIdentities
import com.plhery.peekdeliverytracker.ui.theme.MaterialBackdrop
import com.plhery.peekdeliverytracker.ui.theme.Motion
import com.plhery.peekdeliverytracker.ui.passport.NewStampLine
import com.plhery.peekdeliverytracker.ui.theme.PeekTheme
import com.plhery.peekdeliverytracker.ui.theme.PressStyle
import com.plhery.peekdeliverytracker.ui.theme.Radii
import com.plhery.peekdeliverytracker.ui.theme.button
import com.plhery.peekdeliverytracker.ui.theme.materialBackdrop
import com.plhery.peekdeliverytracker.ui.theme.rememberMaterialBackdrop
import com.plhery.peekdeliverytracker.ui.theme.sfLines
import com.plhery.peekdeliverytracker.ui.zoom.recedingUnderZoom
import com.plhery.peekdeliverytracker.ui.zoom.zoomSource
import java.util.UUID
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.filter
import kotlinx.coroutines.launch

/** Which of the window's sides a column of the deliveries reaches, whose bars and cutout it keeps clear of. */
@Immutable
data class ColumnEdges(val start: Boolean, val end: Boolean)

/** The sides of the window the deliveries' column being drawn reaches: both, unless it stands beside another. */
val LocalColumnEdges = compositionLocalOf { ColumnEdges(start = true, end = true) }

/**
 * The deliveries' list (A-S24): its bar with the mark, adding a parcel, the title and the account (beside a parcel,
 * adding and the account stand over the parcel instead), the demo's bar under it, then the parcels' overview, the
 * search, the empty and all-arrived states, Next up, the cards on their way, the past deliveries, the archive's shelf
 * and the foot. The list scrolls under its bar and the tab bar, edge to edge, its cards in a readable column at most
 * 660 wide. While the parcels first load, it says so in its middle.
 *
 * Its items are what they show ([ListItem]), so a card is drawn again only when its parcel changes, and a card marked
 * as the one beside the list only as that changes.
 *
 * Pulling the list down checks every parcel ([PullToRefresh]); a card swipes to the archive ([SwipeToArchive]) and
 * opens its menu on a long press ([CardMenuHost]), as an archived row does; under the list, over the tab bar, the toast
 * of a parcel just archived offers Undo for seven seconds, and a message says for four what a check found
 * ([BottomControls]).
 *
 * The search's button shows the search field ([SearchControls]), and the filters' button beside it opens the filters,
 * in a sheet or, side by side, a popover off it ([FiltersHost]); a search, a filter or a sort other than the list's own
 * makes it a custom view, which shows their chips ([FilterChips]), no Next up, the archive as a group under its header
 * and, when nothing matches, a word on it ([NoResults]).
 *
 * A parcel delivered as the list is looked at keeps its card a moment, postmarked, and paper comes out of Pip's box
 * ([DeliveriesState.postmark]); then the card flies to its new place over the list ([DeliveredFlights]) as the other
 * cards make room.
 *
 * The card of a parcel just added, once brought to the list's middle, wobbles as little parcels fly out of its stamp
 * ([ArrivalCelebration]).
 *
 * A parcel's page zooms out of its card and back into it ([zoomSource]): the list recedes under the page and the bar's
 * items fade, the bar staying where it is.
 *
 * The invitation to turn notifications on ([NotificationPrompt]) shows under the list while it is due
 * ([DeliveriesState.invitationShown]), and among its cards at the accessibility sizes, where it would cover them.
 *
 * Out of the iPhone's list: what a card's menu asks (a new name, sharing, another carrier), the sheets (Add, the
 * account) and dropping text on the list. The buttons that would open them call [DeliveriesState]'s hooks, which do
 * nothing yet.
 */
@Composable
internal fun DeliveryList(state: DeliveriesState) {
    val source = state.source
    val session by source.session.collectAsState()
    val loading by source.loading.collectAsState()
    val errorMessage by source.errorMessage.collectAsState()
    val authenticationRequired by source.authenticationRequired.collectAsState()
    val cached by source.usingCachedData.collectAsState()
    val serverDown by source.serverDown.collectAsState()
    val listReadAt by source.listReadAt.collectAsState()
    val appNotice by source.appNotices.shown.collectAsState()
    val colors = PeekTheme.colors
    val edges = LocalColumnEdges.current
    val sideBySide = state.arrangement == DeliveriesArrangement.SideBySide
    // The demo's bar, and the cream behind the bar that goes with it, unless left out for the store's screenshots.
    val demo = session == AuthenticationState.Demo && !source.storeScreenshots
    val guest = session == AuthenticationState.Welcome
    val firstLoad = loading && state.parcels.isEmpty()

    // The window's bars and cutout, on the sides this column reaches, and the tab bar's room at its top or bottom.
    val padding = tabContentPadding()
    val direction = LocalLayoutDirection.current
    val start = if (edges.start) padding.calculateStartPadding(direction) else 0.dp
    val end = if (edges.end) padding.calculateEndPadding(direction) else 0.dp
    val rowTop = barRowTop()
    val barBottom = rowTop + BAR_HEIGHT
    // The content's own 28 under the 8 the iPhone keeps above its tab bar, and over the toast while one shows, as its
    // `safeAreaInset` raises the list. Above the keyboard where it stands higher than the tab bar, as the iPhone's list
    // keeps to the keyboard's safe area: with the search typed into, its last result scrolls above the keyboard.
    var controls by remember { mutableIntStateOf(0) }
    val density = LocalDensity.current
    val raised = if (controls > 0) with(density) { controls.toDp() } + CONTROLS_SPACING else 0.dp
    val keyboard = with(density) { WindowInsets.ime.getBottom(this).toDp() }
    val bottom = max(padding.calculateBottomPadding(), keyboard) + BOTTOM_SPACING + BOTTOM_PADDING + raised

    val largeText = PeekTheme.dynamicTypeSize.isAccessibilitySize
    val notice = errorMessage?.let { ListItem.Notice(it, authenticationRequired, cached) }
    val localizer = LocalLocalizer.current
    val maintenance = serverDown?.let { down ->
        if (state.parcels.isEmpty()) {
            ListItem.MaintenanceEmpty(
                localizer.text(if (down.unanswered) "app.trackingBreak" else "maintenance.title"),
                if (down.unanswered || (down.planned && down.backAround != null)) {
                    localizer.maintenanceText(down, readAt = null)
                } else {
                    localizer.text("maintenance.description")
                },
                down.symbol,
            )
        } else {
            ListItem.Maintenance(localizer.maintenanceText(down, readAt = listReadAt), down.symbol)
        }
    }
    val shopWaits = rememberShopWaits(source, session)
    val orders = rememberParcelOrders(source, session)
    val language = LocalLanguage.current
    // Never in the store's screenshots of the demo.
    val serverNotice = appNotice?.takeUnless { source.storeScreenshots }?.let { shown ->
        AppNotices.text(shown, language)?.let { ListItem.AppNotice(shown.id, it, AppNotices.button(shown)) }
    }
    // What Import from shops' reads on opening did, in one line, counted each time the list shows it anew: the packages
    // they added by themselves, named after the shop of the first find that added some, else those they couldn't add.
    val finds = source.shopFinds
    val shopFound = finds.found.firstOrNull { it.added > 0 }?.read?.let { ListItem.ShopFound(it.rules.shop, it.rules.name, finds.added, it.site.site, added = true) }
        ?: finds.found.firstOrNull()?.read?.let { ListItem.ShopFound(it.rules.shop, it.rules.name, finds.fresh, it.site.site, added = false) }
    val foundReads = finds.found.map { it.read }
    LaunchedEffect(foundReads) {
        shopFound?.let { source.action(if (it.added) "shop-import-added-shown" else "shop-import-found-shown", reason = it.shop) }
    }
    // A banner for each site and reason among the parcels whose updates stopped, with its way back where it is offered.
    val stopped = remember(state.parcels) { shopStoppedBanners(state.parcels) }
    val offered = rememberStoppedOffered(source, stopped)
    val entries = listEntries(
        state, sideBySide, guest, loading, notice, serverNotice, maintenance, firstLoad, invitation = state.invitationShown && largeText, shopWaits,
        orders, shopFound, stopped.map { ListItem.ShopStopped(it, offered(it.site)) },
    )
    state.itemKeys = entries.map { it.key }
    state.itemTops = entries.map { with(density) { it.top.toPx() } }
    val keptCard = state.navigator.keptCard
    LaunchedEffect(keptCard) {
        val parcelId = keptCard ?: return@LaunchedEffect
        // Once the list is laid out in its new width.
        withFrameNanos {}
        state.keepCard(parcelId)
        state.navigator.keptCard = null
    }
    val reduceMotion = PeekTheme.reduceMotion
    LaunchedEffect(state, reduceMotion) {
        snapshotFlow { state.searchReturning }.filter { it }.collect { state.returnToSearch(reduceMotion) }
    }

    val backdrop = rememberMaterialBackdrop()
    Box(Modifier.fillMaxSize().background(colors.background)) {
        // While a card's menu, the question it asks or an alert shows over the list, TalkBack reaches only that, as
        // iOS's are modal; the tab shell hides the tab bar the same way.
        Box(Modifier.fillMaxSize().then(if (state.modal) Modifier.clearAndSetSemantics {} else Modifier)) {
            // What the bar's glass shows through: the list, the band behind the bar and the demo's bar. The demo's bar
            // is measured first and the list starts under it, from the first frame at any size of text. TalkBack
            // reaches the demo's bar before the list that goes on under it, as VoiceOver reaches a `safeAreaInset` at
            // the top.
            SubcomposeLayout(Modifier.fillMaxSize().materialBackdrop(backdrop).semantics { isTraversalGroup = true }) { constraints ->
                val loose = constraints.copy(minWidth = 0, minHeight = 0)
                val bar = subcompose(ChromeSlot.DemoBar) {
                    if (demo) {
                        DemoModeBar(
                            onExit = source::showWelcome,
                            modifier = Modifier.readFirst(),
                            sides = PaddingValues(start = start, end = end),
                        )
                    }
                }.map { it.measure(loose) }
                val chromeBottom = barBottom + (bar.maxOfOrNull { it.height } ?: 0).toDp()
                val list = subcompose(ChromeSlot.List) {
                    ListColumn(state, entries, PaddingValues(top = chromeBottom + CONTENT_TOP, bottom = bottom), start, end)
                }.map { it.measure(constraints) }
                // Behind the bar: the demo's cream from the window's top, or the page's ground fading out over the
                // cards, as iOS 26's scroll edge keeps the bar's items clear of what scrolls under them.
                val band = subcompose(ChromeSlot.Band) {
                    if (demo) {
                        Box(Modifier.fillMaxWidth().height(barBottom).background(colors.cream))
                    } else {
                        SoftTopEdge(barBottom)
                    }
                }.map { it.measure(loose) }
                layout(constraints.maxWidth, constraints.maxHeight) {
                    list.forEach { it.place(0, 0) }
                    band.forEach { it.place(0, 0) }
                    bar.forEach { it.place(0, barBottom.roundToPx()) }
                }
            }
            ListToolbar(state, sideBySide, rowTop, start, end, backdrop)
            if (firstLoad) FirstLoad(Modifier.align(Alignment.Center))
            BottomControls(
                state, backdrop, invitation = state.invitationShown && !largeText,
                Modifier
                    .align(Alignment.BottomCenter)
                    .padding(start = start + 16.dp, end = end + 16.dp, bottom = padding.calculateBottomPadding() + CONTROLS_BOTTOM)
                    .onSizeChanged { controls = it.height },
            )
        }
        Announcements(state)
        CardMenuHost(state)
        FiltersHost(state)
    }
}

/**
 * `bottomControls`: the toast of the parcel or order archived last, whose Undo brings it back, or else the latest
 * message, for four seconds from when it came, which the tab counts ([DeliveriesTab]), or else the invitation to turn
 * notifications on ([invitation]), at most 380 wide in the middle and 8 over the bar rather than the toasts' 5. The
 * parcels a full account left on this phone show under the archive's box, on every line their words need.
 */
@Composable
private fun BottomControls(state: DeliveriesState, backdrop: MaterialBackdrop, invitation: Boolean, modifier: Modifier) {
    val undo by state.source.undoParcel.collectAsState()
    val undoOrder by state.source.parcelOrders.undoFlow.collectAsState()
    // What a page says of its own parcel shows here once that page has gone.
    val toast = state.toast?.takeIf { it.pageId == null || it.pageId != state.navigator.navigation.shown }
    val localizer = LocalLocalizer.current
    val colors = PeekTheme.colors
    val parcel = undo
    val order = undoOrder
    // What a card's note removed, with its Undo, or a page's once its page has gone.
    val noteToast = state.source.notes.toast?.takeIf {
        (it.pageId == null || it.pageId != state.navigator.navigation.shown) &&
            !(it.kind.ofFile && state.noting?.parcelId == it.parcelId)
    }
    when {
        parcel != null -> InlineToast(
            text = state.archivedText(parcel), button = localizer.text("app.undo"), symbol = "archivebox.fill",
            tint = colors.resolve(ExperimentalPalette.ochre), action = { state.restore(parcel) }, backdrop = backdrop, modifier = modifier,
        )
        order != null -> InlineToast(
            text = state.archivedText(order), button = localizer.text("app.undo"), symbol = "archivebox.fill",
            tint = colors.resolve(ExperimentalPalette.ochre), action = { state.restoreOrder(order) }, backdrop = backdrop, modifier = modifier,
        )
        noteToast != null -> NoteUndoToast(state, noteToast, backdrop, modifier)
        toast != null -> MessageToast(toast, backdrop, modifier)
        invitation -> Box(modifier.padding(bottom = INVITATION_BOTTOM - CONTROLS_BOTTOM), contentAlignment = Alignment.Center) {
            val user by state.source.session.collectAsState()
            key((user as? AuthenticationState.SignedIn)?.user?.id) {
                NotificationPrompt(state, Modifier.widthIn(max = INVITATION_WIDTH).fillMaxWidth())
            }
        }
        // Nothing shows: the list comes back down.
        else -> Box(modifier)
    }
}

/** A message under the list, or on its parcel's page ([ListToast.pageId]). */
@Composable
internal fun MessageToast(toast: ListToast, backdrop: MaterialBackdrop, modifier: Modifier = Modifier) {
    val colors = PeekTheme.colors
    InlineToast(
        text = toast.text, button = null,
        symbol = when {
            toast.leftOnDevice -> "archivebox.fill"
            toast.waiting -> "info.circle"
            toast.warning -> "exclamationmark.triangle.fill"
            else -> "checkmark.circle.fill"
        },
        tint = when {
            toast.leftOnDevice -> colors.resolve(ExperimentalPalette.ochre)
            toast.waiting -> colors.label
            toast.warning -> colors.warning
            else -> colors.resolve(ExperimentalPalette.delivered)
        },
        action = null, backdrop = backdrop, modifier = modifier,
        maxLines = if (toast.leftOnDevice || toast.waiting) Int.MAX_VALUE else 2,
    )
}

/**
 * News for TalkBack that nothing on screen says as it comes (`AccessibilityNotification.Announcement`): a node that
 * says it, polite, and is emptied once said, so the same words later are news again.
 */
@Composable
private fun Announcements(state: DeliveriesState) = Announcements(state.announcement, ANNOUNCEMENT, state::announced)

/**
 * The same for any screen: [announcement], tagged `tag`, emptied through [announced] once said. Its node stands in the
 * window's [AnnouncementHost] where there is one, so that TalkBack hears it whatever covers the screen that says it.
 */
@Composable
internal fun Announcements(announcement: Announcement?, tag: String, announced: (Announcement) -> Unit) {
    val node = AnnouncementNode(tag, announcement?.text.orEmpty())
    val host = LocalAnnouncementHost.current
    if (host == null) {
        AnnouncementBox(node)
    } else {
        val owner = remember(host) { Any() }
        SideEffect { host.put(owner, node) }
        DisposableEffect(host, owner) { onDispose { host.remove(owner) } }
    }
    val said by rememberUpdatedState(announced)
    LaunchedEffect(announcement) {
        if (announcement == null || announcement.text.isEmpty()) return@LaunchedEffect
        delay(ANNOUNCEMENT_HOLD)
        said(announcement)
    }
}

/** An announcement's node: its tag, and the words it says. */
internal data class AnnouncementNode(val tag: String, val text: String)

/**
 * Where the window's announcements stand: outside all that hides what it covers from TalkBack (a page over the list, a
 * sheet, the first open), which hides the nodes in it too, so that their news would go unheard. VoiceOver hears an
 * announcement whatever covers the screen that posts it.
 */
internal class AnnouncementHost {
    private val nodes = mutableStateMapOf<Any, AnnouncementNode>()

    fun put(owner: Any, node: AnnouncementNode) {
        if (nodes[owner] != node) nodes[owner] = node
    }

    fun remove(owner: Any) {
        nodes.remove(owner)
    }

    /** The nodes, each 1 point at the top start of the window. */
    @Composable
    fun Content() {
        Box(Modifier.wrapContentSize(Alignment.TopStart)) {
            nodes.forEach { (owner, node) -> key(owner) { AnnouncementBox(node) } }
        }
    }
}

/** The window's [AnnouncementHost]: none in a test that draws a screen on its own, whose announcements stand in it. */
internal val LocalAnnouncementHost = staticCompositionLocalOf<AnnouncementHost?> { null }

@Composable
private fun AnnouncementBox(node: AnnouncementNode) {
    Box(
        Modifier
            .size(1.dp)
            .testTag(node.tag)
            .semantics {
                liveRegion = LiveRegionMode.Polite
                // Between two announcements, no words at all: an empty description is still a node TalkBack can stop
                // on that says nothing (the Accessibility Test Framework's SpeakableTextPresentCheck).
                if (node.text.isNotEmpty()) contentDescription = node.text
            },
    )
}

private enum class ChromeSlot { DemoBar, List, Band }

/**
 * `softTopEdge()`, iOS 26's soft scroll edge: the ground, from the top down to `bottom` and fading out past it, over
 * what scrolls under a bar, which keeps the bar's items clear of it.
 */
@Composable
internal fun SoftTopEdge(bottom: Dp, modifier: Modifier = Modifier) {
    val ground = PeekTheme.colors.background
    Box(
        modifier
            .fillMaxWidth()
            .height(bottom + SCROLL_EDGE)
            .background(Brush.verticalGradient(0f to ground, 0.7f to ground.copy(alpha = 0.85f), 1f to ground.copy(alpha = 0f))),
    )
}

/**
 * The list's scrolling column, `padding` clear of the bars at its top and bottom and `start` and `end` of the sides,
 * which pulls down to refresh ([ListPull], the tab's): the pull's seal behind its content, at the top of what the list
 * scrolls, and the cards in flight over it. Its items move as its parcels change, with the release's spring as the
 * held parcels are let go, and take their places at once otherwise ([ListMotion]). The flights end as the list goes or
 * takes another size, as the iPhone's end as it disappears.
 */
@Composable
private fun ListColumn(state: DeliveriesState, entries: List<ListEntry>, padding: PaddingValues, start: Dp, end: Dp) {
    val reduceMotion = PeekTheme.reduceMotion
    val fade = remember(state, reduceMotion) { if (reduceMotion) null else ListMotion<Float> { state.moving } }
    val move = remember(state, reduceMotion) { if (reduceMotion) null else ListMotion<IntOffset> { state.moving } }
    val pull = state.listPull
    val density = LocalDensity.current
    state.places.density = density.density
    // While refreshing, the gap stands over the content, as the system adds it to the list's inset, and at the largest
    // text sizes the room for the seal's words over that.
    val held = with(density) { pull.held.value.toDp() }
    val room = with(density) { pull.room.value.toDp() }
    val listState = state.listState
    DisposableEffect(state) { onDispose(state::dropFlights) }
    // A row put first while the list rests at its top, as the server's notice heard after the list shows, shows there,
    // as on the iPhone: the column would otherwise keep the row that was first in its place, and the new one above the
    // screen. The request is made before the column measures the new rows.
    val firstKey = entries.firstOrNull()?.key
    val shownFirst = remember(listState) { arrayOfNulls<Any>(1) }
    SideEffect {
        val before = shownFirst[0]
        shownFirst[0] = firstKey
        val resting = listState.firstVisibleItemIndex == 0 && listState.firstVisibleItemScrollOffset == 0 && !listState.isScrollInProgress
        if (before != null && before != firstKey && resting) listState.requestScrollToItem(0)
    }
    Box(
        Modifier
            .fillMaxSize()
            .recedingUnderZoom(state.zoom)
            .nestedScroll(pull)
            .onSizeChanged {
                pull.height = it.height
                state.dropFlights()
            }
            .onPlaced { state.places.list = it }
            // Text or a link dropped on the list opens Add with it.
            .parcelDrop(state),
    ) {
        PullIndicator(state.pull, room = room.value.toDouble(), origin = {
            // The top of the content: the list's first item, less the content's own room above it and the room for
            // the seal's words.
            val info = listState.layoutInfo
            info.visibleItemsInfo.firstOrNull { it.index == 0 }?.let {
                it.offset - info.viewportStartOffset - with(density) { CONTENT_TOP.toPx() } - pull.room.value + pull.past
            }
        })
        LazyColumn(
            Modifier.fillMaxSize().graphicsLayer { translationY = pull.past }.testTag(PARCEL_LIST),
            state = listState,
            contentPadding = PaddingValues(top = padding.calculateTopPadding() + held + room, bottom = padding.calculateBottomPadding()),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            items(entries, key = { it.key }, contentType = { it.type }) { entry ->
                Box(
                    Modifier
                        .animateItem(fadeInSpec = fade, placementSpec = move, fadeOutSpec = if (entry.leavesAtOnce) null else fade)
                        .padding(start = start, end = end)
                        .widthIn(max = COLUMN_WIDTH)
                        .fillMaxWidth()
                        .padding(start = 16.dp, top = entry.top, end = 16.dp)
                        .deliveryListItem(),
                ) {
                    // Only the reader's own list marks its search in its cards.
                    CompositionLocalProvider(LocalListSearch provides state.query) { ListItemContent(state, entry.item) }
                }
            }
        }
        DeliveredFlights(state)
    }
}

/**
 * An item of the list: what it shows, under `top` of room from the item before it. A card about to become another
 * ([DeliveriesState.leaving]) goes at once rather than fading.
 */
@Immutable
private data class ListEntry(val key: Any, val type: String, val top: Dp, val leavesAtOnce: Boolean, val item: ListItem)

/** What an item of the list shows: equal from one change of the parcels to the next while it shows the same. */
@Immutable
private sealed interface ListItem {
    @Immutable
    data class Overview(val active: Int, val sideBySide: Boolean, val change: ListChange?) : ListItem

    @Immutable
    data object Empty : ListItem

    @Immutable
    data object AllArrived : ListItem

    /** The chips of a custom view. */
    @Immutable
    data object Chips : ListItem

    /** The server is down for maintenance: the parcels shown stay, and come back up to date by themselves ([MaintenanceBanner]). */
    @Immutable
    data class Maintenance(val text: String, val symbol: String = MaintenanceNotice.Unannounced.symbol) : ListItem

    /** The server is down and nothing is saved to show: when it is back, not an invitation to add a first parcel. */
    @Immutable
    data class MaintenanceEmpty(val title: String, val description: String, val symbol: String = MaintenanceNotice.Unannounced.symbol) : ListItem

    /** What went wrong as the parcels last loaded ([ListNotice]). */
    @Immutable
    data class Notice(val message: String, val authenticationRequired: Boolean, val cached: Boolean) : ListItem

    /** The notice the server sets for this app, in the app's language ([AppNoticeRow]). */
    data class AppNotice(val id: java.util.UUID, val text: String, val button: AppNotices.Button?) : ListItem

    /** Nothing in the parcels matches the custom view. */
    @Immutable
    data object NoResults : ListItem

    /** Next up's card. */
    @Immutable
    data class Next(val parcel: Parcel) : ListItem

    /** A card on its way after Next up: one of those that need attention, which says what, or one of the others. */
    @Immutable
    data class OnTheWay(val parcel: Parcel, val attention: Boolean) : ListItem

    /** The archived parcels, then the archived orders: on the shelf, or in a custom view as a group under its header. */
    @Immutable
    data class Archive(
        val parcels: List<Parcel>,
        val grouped: Boolean,
        val orders: List<com.plhery.peekdeliverytracker.core.api.ParcelOrder> = emptyList(),
    ) : ListItem

    @Immutable
    data class Header(val kind: ParcelSectionKind, val count: Int, val change: ListChange?) : ListItem

    /** A card of a section: a past delivery's, or one on its way among the returned or flagged (Next up's own as Next up's). */
    @Immutable
    data class SectionCard(val kind: ParcelSectionKind, val parcel: Parcel, val next: Boolean) : ListItem

    @Immutable
    data class Foot(val homePageUrl: String, val privacyUrl: String) : ListItem

    /** The offer of an account to someone following parcels without one ([DeviceAccountRow]). */
    @Immutable
    data object DeviceAccount : ListItem

    /** The invitation to turn notifications on, at the accessibility sizes ([NotificationPrompt]). */
    @Immutable
    data object Invitation : ListItem

    /** A wait for a shop that hasn't shipped yet, after the cards on their way ([ShopWaitCard]). */
    @Immutable
    data class ShopWait(val wait: com.plhery.peekdeliverytracker.core.api.ShopWait) : ListItem

    /** An order without a tracking number yet, after the shop waits ([OrderCard]). */
    @Immutable
    data class Order(val order: com.plhery.peekdeliverytracker.core.api.ParcelOrder) : ListItem

    /**
     * The packages Import from shops' reads on opening [added] by themselves ([ShopAddedRow]), else those they couldn't
     * add ([ShopFoundRow]), [count] of them, named after [shop] ([name]) of the find of [site] that the line opens.
     */
    @Immutable
    data class ShopFound(val shop: String, val name: String, val count: Int, val site: String, val added: Boolean) : ListItem

    /** The parcels of a site whose updates stopped for one reason, with its way back where it is [offered] ([ShopStoppedBannerRow]). */
    @Immutable
    data class ShopStopped(val banner: ShopStoppedBanner, val offered: Boolean) : ListItem
}

/**
 * The list's items in its order. The first group (the overview, the states and the cards on their way) keeps 10
 * between its items; the sections, the shelf and the foot keep 24 from what is above them, and a section's cards 10
 * (past deliveries) or 12 from each other.
 */
private fun listEntries(
    state: DeliveriesState,
    sideBySide: Boolean,
    guest: Boolean,
    loading: Boolean,
    notice: ListItem.Notice?,
    appNotice: ListItem.AppNotice?,
    maintenance: ListItem?,
    firstLoad: Boolean,
    invitation: Boolean,
    allWaits: List<com.plhery.peekdeliverytracker.core.api.ShopWait>,
    allOrders: List<com.plhery.peekdeliverytracker.core.api.ParcelOrder>,
    shopFound: ListItem.ShopFound?,
    shopStopped: List<ListItem.ShopStopped>,
): List<ListEntry> {
    val layout = state.layout
    val parcels = state.parcels
    val leaving = state.leaving
    // The counts take the list's change with them, so that a count and the change it comes with reach its pill together.
    val change = state.listChange
    val entries = mutableListOf<ListEntry>()
    fun first(key: Any, type: String, item: ListItem) {
        entries += ListEntry(key, type, if (entries.isEmpty()) 0.dp else GROUP_SPACING, cardId(key) in leaving, item)
    }
    fun section(key: Any, type: String, top: Dp, item: ListItem) {
        entries += ListEntry(key, type, if (entries.isEmpty()) 0.dp else top, false, item)
    }

    val custom = state.hasCustomView
    // The orders and the waits for shops are searched and filtered as the parcels are. An archived order waits with the
    // archived parcels, last archived first, never among the cards.
    val archivedOrders = state.archivedOrders(allOrders)
    val orders = state.listedOrders(allOrders)
    val shopWaits = state.shownWaits(allWaits)
    appNotice?.let { first("appNotice-${it.id}", "appNotice", it) }
    if (parcels.isNotEmpty()) first(OVERVIEW_KEY, "overview", ListItem.Overview(layout.active.size, sideBySide, change))
    if (custom) first("chips", "chips", ListItem.Chips)
    if (maintenance is ListItem.Maintenance) first("maintenance", "maintenance", maintenance)
    notice?.let { first("notice", "notice", it) }
    shopFound?.let { first("shopFound", "shopFound", it) }
    for (banner in shopStopped) first("shopStopped-${banner.banner.key}", "shopStopped", banner)
    if (!loading) {
        if (parcels.isEmpty() && maintenance is ListItem.MaintenanceEmpty) {
            first("maintenanceEmpty", "maintenanceEmpty", maintenance)
        } else if (parcels.isEmpty() && allWaits.isEmpty() && allOrders.all { it.isArchived }) {
            // Not where the list could not be read: the notice says so, and nobody knows yet that it is empty.
            if (notice == null) first("empty", "empty", ListItem.Empty)
        } else if (layout.visible.isEmpty() && shopWaits.isEmpty() && orders.isEmpty() && archivedOrders.isEmpty()) {
            first("noResults", "noResults", ListItem.NoResults)
        } else if (parcels.isNotEmpty() && (!guest || !state.source.accountInvitation.stands) && !custom && notice == null &&
            state.hold.arranged(parcels).all { it.isDelivered } && shopWaits.isEmpty() && orders.isEmpty()
        ) {
            // Someone without an account is not told to track another parcel while the row under the cards speaks to
            // them; once they closed it, they are. A card held where it was on its way, delivered, is still on its way
            // to the list: the words wait for it to leave.
            first("allArrived", "allArrived", ListItem.AllArrived)
        }
    }
    // At the largest text sizes the invitation would cover the list: it scrolls with it instead.
    if (invitation) first("invitation", "invitation", ListItem.Invitation)
    layout.next?.let { first(cardKey("next", it.id), "next", ListItem.Next(it)) }
    for (parcel in layout.attention) first(cardKey("attention", parcel.id), "card", ListItem.OnTheWay(parcel, attention = true))
    for (parcel in layout.remaining) first(cardKey("remaining", parcel.id), "card", ListItem.OnTheWay(parcel, attention = false))
    if (!firstLoad) for (wait in shopWaits) first("shopWait-${wait.id}", "shopWait", ListItem.ShopWait(wait))
    if (!firstLoad) for (order in orders) first("order-${order.id}", "order", ListItem.Order(order))
    // Someone following parcels without an account is offered one under them, once and quietly, outside a custom view,
    // unless they closed it a while ago ([AccountInvitationVisit]): outside the first group too, 24 under it.
    if (guest && parcels.isNotEmpty() && !custom && state.source.accountInvitation.stands) {
        section("deviceAccount", "deviceAccount", SECTION_SPACING, ListItem.DeviceAccount)
    }
    // A custom view shows the archived parcels and orders it finds under their header, counted together, rather than on
    // the shelf.
    fun archive(found: List<Parcel>) {
        if (custom) {
            val header = "section-${ParcelSectionKind.Archived.name}"
            section(header, "header", SECTION_SPACING, ListItem.Header(ParcelSectionKind.Archived, found.size + archivedOrders.size, change))
            section(ARCHIVE_KEY, "archiveGroup", GROUP_SPACING, ListItem.Archive(found, grouped = true, orders = archivedOrders))
        } else {
            section(ARCHIVE_KEY, "archive", SECTION_SPACING, ListItem.Archive(found, grouped = false, orders = archivedOrders))
        }
    }
    var archived = false
    for (section in layout.sections) {
        if (section.kind == ParcelSectionKind.Archived) {
            archive(section.parcels)
            archived = true
            continue
        }
        val group = "section-${section.kind.name}"
        section(group, "header", SECTION_SPACING, ListItem.Header(section.kind, section.parcels.size, change))
        val spacing = if (section.kind == ParcelSectionKind.Delivered) DELIVERED_SPACING else CARD_SPACING
        for (parcel in section.parcels) {
            section(cardKey(group, parcel.id), "card", spacing, ListItem.SectionCard(section.kind, parcel, parcel.id == layout.next?.id))
        }
    }
    // Archived orders and no archived parcel: the archive holds the orders alone.
    if (!archived && !firstLoad && archivedOrders.isNotEmpty()) archive(emptyList())
    // The foot ends the list once there is one: the first load shows its own message.
    if (!firstLoad) section("foot", "foot", SECTION_SPACING, ListItem.Foot(state.source.homePageUrl, state.source.privacyUrl))
    return entries
}

@Composable
private fun ListItemContent(state: DeliveriesState, item: ListItem) {
    when (item) {
        is ListItem.Overview -> Overview(state, item.active, item.sideBySide, item.change)
        ListItem.Empty -> DeliveriesEmptyState(state)
        ListItem.Invitation -> {
            val user by state.source.session.collectAsState()
            key((user as? AuthenticationState.SignedIn)?.user?.id) { NotificationPrompt(state, Modifier.fillMaxWidth()) }
        }
        ListItem.AllArrived -> AllArrived(state)
        ListItem.Chips -> FilterChips(state)
        is ListItem.Maintenance -> MaintenanceBanner(item.text, Modifier.testTag(LIST_MAINTENANCE), item.symbol)
        is ListItem.MaintenanceEmpty -> ContentUnavailable(
            item.symbol,
            item.title,
            item.description,
            Modifier.fillMaxWidth().padding(vertical = 32.dp).testTag(LIST_MAINTENANCE_EMPTY),
        )
        is ListItem.Notice -> ListNotice(state, item)
        is ListItem.AppNotice -> AppNoticeRow(item) { state.source.appNotices.hide(item.id) }
        is ListItem.ShopFound -> if (item.added) {
            ShopAddedRow(
                item,
                onOpen = {
                    state.source.action("shop-import-added-open", reason = item.shop)
                    state.source.shopFinds.review(item.site)
                },
                onClose = {
                    state.source.action("shop-import-added-close", reason = item.shop)
                    state.source.shopFinds.putAway(state.source)
                },
            )
        } else {
            ShopFoundRow(item) {
                state.source.action("shop-import-found-review", reason = item.shop)
                state.source.shopFinds.review()
            }
        }
        is ListItem.ShopStopped -> ShopStoppedBannerRow(state, item.banner, item.offered)
        ListItem.NoResults -> NoResults(state)
        is ListItem.Next -> NextCard(state, item)
        is ListItem.OnTheWay -> OnTheWayCard(state, item)
        is ListItem.Archive -> ArchiveItem(state, item)
        is ListItem.Header -> SectionHeader(item.kind, item.count, item.change)
        is ListItem.SectionCard -> SectionCard(state, item)
        is ListItem.Foot -> DeliveriesFoot(item.homePageUrl, item.privacyUrl, { state.listShown }, state::donateShown, state::donateOpened)
        is ListItem.ShopWait -> ShopWaitCard(state, item.wait)
        is ListItem.Order -> OrderCard(state, item.order)
        ListItem.DeviceAccount -> DeviceAccountRow(
            state.source.accountInvitation,
            onShown = { state.source.action("account-offer-shown") },
            onSignIn = {
                state.source.action("account-offer-open")
                state.source.askToSignIn(UnlockReason.Account)
            },
            onClose = state::closeAccountInvitation,
        )
    }
}

/**
 * The store's error under the chips (`NoticeBanner`): Wi-Fi with its mark in the warning tint, "app.signInNeeded" where
 * the account's sign-in expired, else "app.trackingBreak", over why, with "app.cachedData" after it while the parcels
 * shown are those this phone kept; "app.signInAgain" or "app.tryAgain" asks for the parcels again, the first load's
 * spinner showing while there are none (`store.load(showSpinner: true)`), in the app's scope as the iPhone's `Task`.
 */
@Composable
private fun ListNotice(state: DeliveriesState, notice: ListItem.Notice) {
    val source = state.source
    NoticeBanner(
        symbol = "wifi.exclamationmark",
        title = localized(if (notice.authenticationRequired) "app.signInNeeded" else "app.trackingBreak"),
        message = if (notice.cached) LittleWords.sentences(notice.message, localized("app.cachedData")) else notice.message,
        modifier = Modifier.testTag(LIST_NOTICE),
        tint = PeekTheme.colors.warning,
        actionTitle = localized(if (notice.authenticationRequired) "app.signInAgain" else "app.tryAgain"),
        action = { source.scope.launch { source.reload() } },
    )
}

/**
 * The notice the server sets for this app ([AppNotices]), first in the list, over the overview: on Peek's soft yellow
 * with corners of 14, as the maintenance banner, "info.circle" in semibold subheadline 10 from the text in subheadline
 * in the ink, and its button, if any, 10 under the text in footnote medium on a paper capsule 34 tall: "appNotice.update" opens Peek's
 * page in the store it comes from ([Store.openUpdate]), "appNotice.website" the site's page. An × in caption semibold
 * secondary stands in the top corner, in a target of its own 48 square that the banner leaves room for:
 * "common.close" hides this notice for good.
 */
@Composable
private fun AppNoticeRow(item: ListItem.AppNotice, onHide: () -> Unit) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val context = LocalContext.current
    val uriHandler = LocalUriHandler.current
    val localizer = LocalLocalizer.current
    val language = LocalLanguage.current
    val button = item.button
    val title = remember(button, language) {
        when (button) {
            AppNotices.Button.Update -> localizer.text("appNotice.update")
            is AppNotices.Button.Website -> localizer.text("appNotice.website", mapOf("site" to button.site))
            null -> null
        }
    }
    Box(Modifier.fillMaxWidth().testTag(APP_NOTICE)) {
        Row(
            Modifier
                .fillMaxWidth()
                .background(colors.yellowSoft, ContinuousRoundedShape(Radii.noticeBanner))
                .padding(start = 16.dp, top = 12.dp, end = APP_NOTICE_HIDE_SIZE, bottom = 12.dp),
            horizontalArrangement = Arrangement.spacedBy(10.dp),
            verticalAlignment = Alignment.Top,
        ) {
            PeekSymbol("info.circle", Modifier.clearAndSetSemantics {}, font = type.style(IosTextStyle.Subheadline, FontWeight.SemiBold), tint = colors.ink)
            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text(item.text, color = colors.ink, style = type.style(IosTextStyle.Subheadline).sfLines())
                if (button != null && title != null) {
                    Box(
                        Modifier
                            .testTag(APP_NOTICE_BUTTON)
                            .button(interactionSource = null, indication = PressStyle.Tactile, role = Role.Button) {
                                when (button) {
                                    AppNotices.Button.Update -> Store.openUpdate(context, uriHandler)
                                    is AppNotices.Button.Website -> uriHandler.openUri(button.url)
                                }
                            }
                            .heightIn(min = 34.dp)
                            .background(colors.paper, CapsuleShape)
                            .padding(horizontal = 12.dp),
                        contentAlignment = Alignment.Center,
                    ) {
                        Text(title, color = colors.ink, style = type.style(IosTextStyle.Footnote, FontWeight.Medium).sfLines())
                    }
                }
            }
        }
        val label = localized("common.close")
        Box(
            Modifier
                .align(Alignment.TopEnd)
                .size(APP_NOTICE_HIDE_SIZE)
                .testTag(APP_NOTICE_HIDE)
                .button(interactionSource = null, indication = PlainPress, role = Role.Button, onClick = onHide)
                .semantics { contentDescription = label },
            contentAlignment = Alignment.Center,
        ) {
            PeekSymbol("xmark", font = type.style(IosTextStyle.Caption, FontWeight.SemiBold), tint = colors.secondaryText)
        }
    }
}

/** The notice's ×'s target, which the banner leaves room for at its end. */
private val APP_NOTICE_HIDE_SIZE = 48.dp

/**
 * What Import from shops' reads on opening added by themselves, under the notices: on the success's soft green with
 * corners of 14, a check in semibold subheadline 10 from "Peek added 2 parcels from Amazon" in subheadline, both in the
 * success's green. The whole line is one button, which opens the find's list ([onOpen]); a × in a soft disc at its end,
 * in a target of its own 48 square that the line leaves room for, puts the line away ([onClose]).
 */
@Composable
private fun ShopAddedRow(item: ListItem.ShopFound, onOpen: () -> Unit, onClose: () -> Unit) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val localizer = LocalLocalizer.current
    val ink = colors.resolve(ExperimentalPalette.delivered)
    val text = localizer.text("shopImport.addedLine.many", mapOf("count" to item.count, "shop" to item.name))
    Box(Modifier.fillMaxWidth()) {
        Row(
            Modifier
                .fillMaxWidth()
                .testTag(LIST_SHOP_FOUND)
                .button(interactionSource = null, indication = PressStyle.Tactile, role = Role.Button, onClick = onOpen)
                .semantics(mergeDescendants = true) {}
                .background(colors.resolve(ExperimentalPalette.deliveredSurface), ContinuousRoundedShape(Radii.noticeBanner))
                .padding(start = 16.dp, top = 12.dp, end = APP_NOTICE_HIDE_SIZE, bottom = 12.dp),
            horizontalArrangement = Arrangement.spacedBy(10.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            PeekSymbol("checkmark", Modifier.clearAndSetSemantics {}, font = type.style(IosTextStyle.Subheadline, FontWeight.SemiBold), tint = ink)
            Text(text, Modifier.weight(1f), color = ink, style = type.style(IosTextStyle.Subheadline, FontWeight.Medium).sfLines())
        }
        val label = localized("common.close")
        Box(
            Modifier
                .align(Alignment.CenterEnd)
                .size(APP_NOTICE_HIDE_SIZE)
                .testTag(LIST_SHOP_ADDED_CLOSE)
                .button(interactionSource = null, indication = PlainPress, role = Role.Button, onClick = onClose)
                .semantics { contentDescription = label },
            contentAlignment = Alignment.Center,
        ) {
            Box(Modifier.size(28.dp).background(ink.copy(alpha = 0.12f), CircleShape), contentAlignment = Alignment.Center) {
                PeekSymbol("xmark", font = type.style(IosTextStyle.Caption, FontWeight.SemiBold), tint = ink)
            }
        }
    }
}

/**
 * The packages Import from shops' reads on opening couldn't add, where they added none, under the notices: on Peek's
 * soft yellow with corners of 14, as the server's notice, the box in semibold subheadline 10 from "2 new Amazon
 * packages" in subheadline in the ink, and Review in footnote medium on a paper capsule 34 tall at its end. The whole
 * line is one button, which opens the find's list.
 */
@Composable
private fun ShopFoundRow(item: ListItem.ShopFound, onReview: () -> Unit) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val localizer = LocalLocalizer.current
    val text = localizer.text("shopImport.found.many", mapOf("count" to item.count, "shop" to item.name))
    Row(
        Modifier
            .fillMaxWidth()
            .testTag(LIST_SHOP_FOUND)
            .button(interactionSource = null, indication = PressStyle.Tactile, role = Role.Button, onClick = onReview)
            .semantics(mergeDescendants = true) {}
            .background(colors.yellowSoft, ContinuousRoundedShape(Radii.noticeBanner))
            .padding(start = 16.dp, top = 10.dp, end = 10.dp, bottom = 10.dp),
        horizontalArrangement = Arrangement.spacedBy(10.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        PeekSymbol("shippingbox", Modifier.clearAndSetSemantics {}, font = type.style(IosTextStyle.Subheadline, FontWeight.SemiBold), tint = colors.ink)
        Text(text, Modifier.weight(1f), color = colors.ink, style = type.style(IosTextStyle.Subheadline).sfLines())
        Box(Modifier.heightIn(min = 34.dp).background(colors.paper, CapsuleShape).padding(horizontal = 12.dp), contentAlignment = Alignment.Center) {
            Text(localized("shopImport.review"), color = colors.ink, style = type.style(IosTextStyle.Footnote, FontWeight.Medium).sfLines(), maxLines = 1)
        }
    }
}

/**
 * FirstOpenView's `DeviceAccountRow` (A-S19): "link.account.title" in subheadline medium in the ink over
 * "native.guest.offer" in caption secondary, 2 apart, and 32 at least from "arrival.signInTitle" in footnote medium on a
 * cream capsule 34 tall, 12 in (`HStack(spacing: 12)` round a `Spacer(minLength: 8)`); or the capsule 10 under the
 * words at the accessibility sizes. The row is 15 in, 10 above and below, 66 tall at least, on the paper with 16-point
 * continuous corners and a hairline of 0.75 in the separator at 0.3, and gives under the finger; a tap asks to sign in
 * over the list (`unlock = .account`).
 *
 * From its sixth visit ([AccountInvitationVisit.closable]) an × in caption semibold secondary stands at the row's end,
 * beside the capsule, or in its top corner at the accessibility sizes, in a target of its own 48 square that the row
 * leaves room for: "link.account.hide" closes the invitation for a while, and never signs in. The row is counted as
 * seen as it is drawn ([AccountInvitationVisit.appeared]), and in the analytics as `account-offer-shown`; a tap counts
 * `account-offer-open`.
 */
@Composable
private fun DeviceAccountRow(invitation: AccountInvitationVisit, onShown: () -> Unit, onSignIn: () -> Unit, onClose: () -> Unit) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val shape = ContinuousRoundedShape(16.dp)
    val stacked = PeekTheme.dynamicTypeSize.isAccessibilitySize
    val closable = invitation.closable
    DisposableEffect(invitation) {
        invitation.appeared()
        onShown()
        onDispose(invitation::disappeared)
    }
    val words = @Composable {
        Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
            Text(localized("link.account.title"), color = colors.ink, style = type.style(IosTextStyle.Subheadline, FontWeight.Medium).sfLines())
            Text(localized("native.guest.offer"), color = colors.secondaryText, style = type.caption.sfLines())
        }
    }
    val capsule = @Composable {
        Box(
            Modifier.heightIn(min = 34.dp).background(colors.cream, CapsuleShape).padding(horizontal = 12.dp),
            contentAlignment = Alignment.Center,
        ) {
            Text(localized("arrival.signInTitle"), color = colors.ink, style = type.style(IosTextStyle.Footnote, FontWeight.Medium).sfLines())
        }
    }
    val frame = Modifier
        .fillMaxWidth()
        .testTag(DEVICE_ACCOUNT_ROW)
        .button(interactionSource = null, indication = PressStyle.Tactile, role = Role.Button, onClick = onSignIn)
        .heightIn(min = 66.dp)
        .background(colors.paper, shape)
        .border(0.75.dp, colors.separator.copy(alpha = colors.separator.alpha * 0.3f), shape)
        // The × keeps its own room at the end of the row.
        .padding(start = 15.dp, top = 10.dp, end = if (closable) ACCOUNT_HIDE_SIZE else 15.dp, bottom = 10.dp)
        .semantics(mergeDescendants = true) {}
    Box(Modifier.fillMaxWidth()) {
        if (stacked) {
            Column(frame, verticalArrangement = Arrangement.spacedBy(10.dp)) {
                words()
                capsule()
            }
        } else {
            Row(frame, horizontalArrangement = Arrangement.spacedBy(12.dp), verticalAlignment = Alignment.CenterVertically) {
                Box(Modifier.weight(1f)) { words() }
                Spacer(Modifier.width(8.dp))
                capsule()
            }
        }
        // Over the row, not in it: hiding it never signs in.
        if (closable) {
            val label = localized("link.account.hide")
            Box(
                Modifier
                    .align(if (stacked) Alignment.TopEnd else Alignment.CenterEnd)
                    .size(ACCOUNT_HIDE_SIZE)
                    .testTag(DEVICE_ACCOUNT_HIDE)
                    .button(interactionSource = null, indication = PlainPress, role = Role.Button, onClick = onClose)
                    .semantics { contentDescription = label },
                contentAlignment = Alignment.Center,
            ) {
                PeekSymbol("xmark", font = type.style(IosTextStyle.Caption, FontWeight.SemiBold), tint = colors.secondaryText)
            }
        }
    }
}

/** The invitation's ×'s target, which the row leaves room for at its end. */
private val ACCOUNT_HIDE_SIZE = 48.dp

/**
 * Next up's card. A card on its way tells the list where it stands, its name and, on Next up, where Pip shows, which
 * the paper of its delivery comes out of; it is pictured flying to its new place ([DeliveriesState.letGo]).
 */
@Composable
private fun NextCard(state: DeliveriesState, item: ListItem.Next) {
    val parcel = item.parcel
    // Read here rather than where the card is drawn, inside its swipe: the card is drawn again as a whole.
    val shown = state.shows(parcel).value
    val arrived = state.holds(parcel.id).value
    val selected = state.selects(parcel.id).value
    val place = state.cardPlace(parcel.id)
    val onName = state.names(parcel.id)
    val sight = remember(state, parcel.id) { { pip: () -> Rect? -> state.places.see(pip, parcel.id) } }
    val markNew by state.source.markNewUpdates.collectAsState()
    val peekAi by state.source.showPeekAi.collectAsState()
    CardComposed(parcel.id)
    RoundOverCounted(state, parcel)
    CollectByCounted(state, parcel)
    ReturningCounted(parcel, state.source::action)
    RefusalCounted(parcel, parcel.shownCarrierTrouble?.refused == true, state.source::action)
    PeekAiCounted(state, shown, peekAi)
    ArrivalCelebration(state, parcel.id, place, ParcelArrival.NEXT_STUB_INSET) {
        SwipeableCard(state, shown, Radii.nextUp, shadow = true, pictured = true) { moved, open, tap, menu, archive ->
            CompositionLocalProvider(LocalPipSight provides sight) {
                NextDeliveryPass(
                    shown, onOpen = open, modifier = moved, arrived = arrived, onName = onName, selected = selected, onLongClick = menu,
                    swipeAction = archive, onTap = tap, newUpdate = shown.marksNewUpdate(markNew), peekAi = peekAi,
                    check = state.source.parcelCheck(parcel),
                )
            }
        }
    }
}

/**
 * A card on its way after Next up; one that needs attention says what, and a copy the service forgot that it is no
 * longer updated.
 */
@Composable
private fun OnTheWayCard(state: DeliveriesState, item: ListItem.OnTheWay) {
    val parcel = item.parcel
    val localizer = LocalLocalizer.current
    val language = LocalLanguage.current
    val now = LocalNow.current
    val shown = state.shows(parcel).value
    val arrived = state.holds(parcel.id).value
    val selected = state.selects(parcel.id).value
    val markNew by state.source.markNewUpdates.collectAsState()
    val peekAi by state.source.showPeekAi.collectAsState()
    CardComposed(parcel.id)
    RoundOverCounted(state, parcel)
    CollectByCounted(state, parcel)
    ReturningCounted(parcel, state.source::action)
    RefusalCounted(parcel, parcel.cardTrouble?.refused == true && !state.source.isFrozen(parcel), state.source::action)
    // One just delivered keeps the flag it showed as it was until it lets it go, a moment later, so that the card's new
    // height moves the cards under it rather than jumping them (`unflagged`); under Reduce Motion it goes at once.
    var unflagged by remember(parcel.id) { mutableStateOf(arrived) }
    LaunchedEffect(arrived) { unflagged = arrived }
    val flagging = if (!arrived) shown else parcel.takeUnless { unflagged || PeekTheme.reduceMotion }
    val notice = if (!item.attention || flagging == null) {
        null
    } else {
        remember(flagging, localizer, language, now) { flagging.notice(now())?.label(flagging, localizer, now()) }
    }
    // Counted when the flag says that the carrier posts a schedule, not while a carrier that can't be checked takes its
    // place.
    WrittenAheadCounted(parcel.id, parcel.writtenAheadFlag(parcel.notice(now())).takeIf { item.attention && !state.source.isFrozen(parcel) }) {
        state.source.action(it)
    }
    PeekAiCounted(state, shown, peekAi, frozen = state.source.isFrozen(shown))
    val place = state.cardPlace(parcel.id)
    val onName = state.names(parcel.id)
    ArrivalCelebration(state, parcel.id, place) {
        SwipeableCard(state, shown, Radii.card, shadow = false, pictured = true) { moved, open, tap, menu, archive ->
            ParcelPassCard(
                shown, notice = notice, onOpen = open, modifier = moved, arrived = arrived, onName = onName, selected = selected,
                onLongClick = menu, swipeAction = archive, onTap = tap, newUpdate = shown.marksNewUpdate(markNew),
                frozen = state.source.isFrozen(shown), peekAi = peekAi, check = state.source.parcelCheck(parcel),
            )
        }
    }
}

/** A card of a section: a past delivery's, or one on its way among the returned or flagged. */
@Composable
private fun SectionCard(state: DeliveriesState, item: ListItem.SectionCard) {
    val parcel = item.parcel
    val localizer = LocalLocalizer.current
    val language = LocalLanguage.current
    val now = LocalNow.current
    val selected = state.selects(parcel.id).value
    val markNew by state.source.markNewUpdates.collectAsState()
    val peekAi by state.source.showPeekAi.collectAsState()
    // An archived parcel found here carries no dot, as the archive's rows carry none.
    val newUpdate = !parcel.isArchived && parcel.marksNewUpdate(markNew)
    CardComposed(parcel.id)
    RoundOverCounted(state, parcel)
    CollectByCounted(state, parcel)
    ReturningCounted(parcel, state.source::action)
    when {
        item.kind == ParcelSectionKind.Delivered -> {
            val place = state.cardPlace(parcel.id)
            val onName = state.names(parcel.id)
            // The stamps the parcel earned that the passport hasn't shown yet, on a line tucked under its card.
            Column {
                ArrivalCelebration(state, parcel.id, place) {
                    SwipeableCard(state, parcel, Radii.card, shadow = false, pictured = true) { moved, open, tap, menu, archive ->
                        DeliveredParcelCard(
                            parcel, onOpen = open, modifier = moved, onName = onName, selected = selected, onLongClick = menu, swipeAction = archive,
                            onTap = tap, newUpdate = newUpdate, peekAi = peekAi,
                        )
                    }
                }
                NewStampLine(parcel.id, pastGround(parcel), Modifier.zIndex(-1f))
            }
        }
        item.next -> {
            PeekAiCounted(state, parcel, peekAi)
            RefusalCounted(parcel, parcel.shownCarrierTrouble?.refused == true, state.source::action)
            ArrivalCelebration(state, parcel.id, stubInset = ParcelArrival.SECTION_NEXT_STUB_INSET) {
                SwipeableCard(state, parcel, Radii.nextUp, shadow = true) { moved, open, tap, menu, archive ->
                    NextDeliveryPass(
                        parcel, onOpen = open, modifier = moved, selected = selected, onLongClick = menu, swipeAction = archive, onTap = tap,
                        newUpdate = newUpdate, peekAi = peekAi, check = state.source.parcelCheck(parcel),
                    )
                }
            }
        }
        else -> {
            val notice = if (item.kind != ParcelSectionKind.Attention) null else remember(parcel, localizer, language, now) {
                parcel.notice(now())?.label(parcel, localizer, now())
            }
            val flagged = item.kind == ParcelSectionKind.Attention && !state.source.isFrozen(parcel)
            WrittenAheadCounted(parcel.id, parcel.writtenAheadFlag(parcel.notice(now())).takeIf { flagged }) { state.source.action(it) }
            PeekAiCounted(state, parcel, peekAi, frozen = state.source.isFrozen(parcel))
            RefusalCounted(parcel, parcel.cardTrouble?.refused == true && !state.source.isFrozen(parcel), state.source::action)
            // An archived parcel found here isn't archived again by a swipe; its menu restores it.
            ArrivalCelebration(state, parcel.id) {
                SwipeableCard(state, parcel, Radii.card, shadow = false, swipes = !parcel.isArchived) { moved, open, tap, menu, archive ->
                    ParcelPassCard(
                        parcel, notice = notice, onOpen = open, modifier = moved, selected = selected, onLongClick = menu, swipeAction = archive,
                        onTap = tap, newUpdate = newUpdate, frozen = state.source.isFrozen(parcel), peekAi = peekAi,
                        check = state.source.parcelCheck(parcel),
                    )
                }
            }
        }
    }
}

/** A past delivery's paler ground, as its card has it, for the line under it. */
@Composable
private fun pastGround(parcel: Parcel): Color {
    val colors = PeekTheme.colors
    val surface = colors.resolve(ExperimentalPalette.surface(parcel))
    return surface.copy(alpha = surface.alpha * 0.35f).compositeOver(colors.paper)
}

/**
 * A card that swipes to the archive (`experimentalSwipeToArchive`), or to the delete question where Settings has swipes
 * delete ([DeliveriesState.swiped]), and whose menu opens on a long press (`.cardMenu`), in its corners. `card` draws
 * it with the modifier that moves it, what TalkBack's double tap does (opens the parcel,
 * `.accessibilityAction { onOpen() }`), what a finger's tap does (closes the swipe while it is open, opens the parcel
 * otherwise), the long press and the swipe's action for TalkBack. Without `swipes` the card only has its menu. A
 * `pictured` card's picture, its menu's, is what flies when it takes another place ([DeliveryCardPlaces]). The parcel's
 * page zooms out of the card ([zoomSource]).
 */
@Composable
private fun SwipeableCard(
    state: DeliveriesState,
    parcel: Parcel,
    cornerRadius: Dp,
    shadow: Boolean,
    swipes: Boolean = true,
    pictured: Boolean = false,
    card: @Composable (
        moved: Modifier,
        onOpen: () -> Unit,
        onTap: () -> Unit,
        onLongClick: () -> Unit,
        swipeAction: CustomAccessibilityAction?,
    ) -> Unit,
) {
    val localizer = LocalLocalizer.current
    val menu = rememberCardMenu(state, parcel, cornerRadius)
    if (pictured) {
        DisposableEffect(state, parcel.id, menu) {
            state.places.picture(parcel.id, menu.picture)
            onDispose { state.places.dropPicture(parcel.id, menu.picture) }
        }
    }
    // A card whose pill names the shop its parcel came from is counted shown, once for each parcel while the app runs,
    // and opened, by shop.
    val shop = parcel.badgeShop?.reason
    val shopReason by rememberUpdatedState(shop)
    LaunchedEffect(parcel.id, shop) { if (shop != null) countBadgeShown(state.source, parcel.id, shop) }
    // One whose updates stopped as its shop's site paused says so ("Updates stopped"), counted once for each parcel.
    val stopped = parcel.shopStopped
    LaunchedEffect(parcel.id, stopped) { if (stopped != null) countStoppedShown(state.source, parcel.id, stopped, ShopShown.STOPPED_CARD) }
    val open = remember(state, parcel.id) {
        {
            shopReason?.let { state.source.action(ShopShown.BADGE_OPEN, reason = it) }
            state.navigator.open(parcel.id)
        }
    }
    if (!swipes) {
        card(menu.modifier.then(menu.target).zoomSource(parcel.id, state.zoom, cornerRadius, menu.focus), open, open, menu::open, null)
        return
    }
    // Archive, or Delete, as Settings has it.
    val swiping by state.source.swipeAction.collectAsState()
    val title = localizer.text(swiping.titleKey)
    val swipe = rememberArchiveSwipe(state, parcel.id) { leaving ->
        state.swiped(parcel.id, leaving) { state.archive(menu.parcel, after = it) }
    }
    val action = remember(swipe, title) { archiveAction(swipe, title) }
    val tap = remember(swipe, open) { { swipe.tap(open) } }
    val excluded by remember(state, swipe) { derivedStateOf { state.openSwipes.lastOrNull() === swipe } }
    SwipeToArchive(swipe, title, cornerRadius, shadow, menu.modifier, excluded, action = swiping) { moved ->
        card(moved.then(menu.target).zoomSource(parcel.id, state.zoom, cornerRadius, menu.focus), open, tap, menu::open, action)
    }
}

/**
 * The archive's shelf, or its group in a custom view, its row of the parcel or order beside the list marked. An order's
 * row opens its page, which zooms out of the row.
 */
@Composable
private fun ArchiveItem(state: DeliveriesState, item: ListItem.Archive) {
    val parcels = item.parcels
    val orders = item.orders
    val selected by remember(state, parcels, orders) {
        derivedStateOf(structuralEqualityPolicy()) {
            state.selectedCard?.takeIf { id -> parcels.any { it.id == id } || orders.any { it.id == id } }
        }
    }
    // Each row lifts as its menu opens, on the archive's paper, cut to the surface's corners.
    val menus = remember(state) { mutableMapOf<UUID, CardMenuSource>() }
    val paper = PeekTheme.colors.paper
    val rowModifier: @Composable (Parcel) -> Modifier = { parcel ->
        // A row whose pill names its parcel's shop is counted shown as a card's is.
        val shop = parcel.badgeShop?.reason
        LaunchedEffect(parcel.id, shop) { if (shop != null) countBadgeShown(state.source, parcel.id, shop) }
        val menu = rememberCardMenu(state, parcel, ARCHIVE_RADIUS, fill = paper)
        DisposableEffect(menus, menu) {
            menus[parcel.id] = menu
            onDispose { if (menus[parcel.id] === menu) menus.remove(parcel.id) }
        }
        menu.modifier.then(menu.target).zoomSource(parcel.id, state.zoom, ARCHIVE_RADIUS, menu.focus)
    }
    val focuses = remember(state) { mutableMapOf<UUID, AccessibilityFocus>() }
    val orderModifier: @Composable (com.plhery.peekdeliverytracker.core.api.ParcelOrder) -> Modifier = { order ->
        val focus = remember(order.id) { AccessibilityFocus() }
        DisposableEffect(focuses, focus) {
            focuses[order.id] = focus
            onDispose { if (focuses[order.id] === focus) focuses.remove(order.id) }
        }
        Modifier.zoomSource(order.id, state.zoom, ARCHIVE_RADIUS, focus).accessibilityFocus(focus)
    }
    val open = { id: UUID ->
        if (orders.any { it.id == id }) {
            state.openAwaited(id, focuses[id])
        } else {
            parcels.firstOrNull { it.id == id }?.badgeShop?.let { state.source.action(ShopShown.BADGE_OPEN, reason = it.reason) }
            state.navigator.open(id)
        }
    }
    if (item.grouped) {
        ArchivedParcelGroup(
            parcels, onOpen = open, selected = selected, onLongClick = { menus[it.id]?.open() }, rowModifier = rowModifier,
            orders = orders, orderModifier = orderModifier,
        )
    } else {
        ArchiveShelf(
            parcels, expanded = state.archiveOpen, onExpandedChange = state::openArchive, onOpen = open, selected = selected,
            onLongClick = { menus[it.id]?.open() }, rowModifier = rowModifier, orders = orders, orderModifier = orderModifier,
        )
    }
}

/** Whether the parcel's card is marked as the one shown beside the list: a card is drawn again only as that changes. */
@Composable
private fun DeliveriesState.selects(parcelId: UUID): State<Boolean> =
    remember(this, parcelId) { derivedStateOf(structuralEqualityPolicy()) { selectedCard == parcelId } }

/**
 * `place(of:leaving:)`: the card tells the list where it stands, and stays unseen while its picture flies to its place.
 * A card is drawn again only as its own flight starts and ends.
 */
@Composable
private fun DeliveriesState.cardPlace(parcelId: UUID): Modifier {
    val flying by remember(this, parcelId) { derivedStateOf(structuralEqualityPolicy()) { flies(parcelId) } }
    val stand = remember(this) { this::stand }
    return Modifier.deliveryCardPlace(parcelId, flying, stand).cardInList(parcelId, places)
}

/** `onName: { places.name(parcel.id, at: $0) }`: where the card writes its parcel's name, which its flight keeps level. */
@Composable
private fun DeliveriesState.names(parcelId: UUID): (Float) -> Unit =
    remember(this, parcelId) { { middle: Float -> places.name(parcelId, middle) } }

/** Whether the parcel has just arrived and keeps its place a moment ([DeliveriesState.arrived]). */
@Composable
private fun DeliveriesState.holds(parcelId: UUID): State<Boolean> =
    remember(this, parcelId) { derivedStateOf(structuralEqualityPolicy()) { arrived(parcelId) } }

/** The parcel as it is now, for its card arranged as it was ([DeliveriesState.shown]). */
@Composable
private fun DeliveriesState.shows(parcel: Parcel): State<Parcel> =
    remember(this, parcel) { derivedStateOf(referentialEqualityPolicy()) { shown(parcel) } }

/** Told the parcel each time its card in the list is drawn again: the tests count them. */
internal val LocalCardComposed = staticCompositionLocalOf<((UUID) -> Unit)?> { null }

@Composable
@NonRestartableComposable
private fun CardComposed(parcelId: UUID) {
    val told = LocalCardComposed.current ?: return
    SideEffect { told(parcelId) }
}

/**
 * Counts a card or a parcel's page naming the day of a delivery round that is over, with no delivery recorded since
 * ([roundOver]): once a day for each parcel ([RoundOverShown]), as the web counts its card and its page.
 */
@Composable
internal fun RoundOverCounted(state: DeliveriesState, parcel: Parcel) {
    val now = LocalNow.current
    val roundOver = parcel.roundOver(now())
    LaunchedEffect(parcel.id, roundOver) {
        if (roundOver && RoundOverShown.take(parcel.id, now())) state.source.action(RoundOverShown.action)
    }
}

/** Counts a card or a parcel's page naming the last day to collect it, which a copy no longer updated doesn't. */
@Composable
internal fun CollectByCounted(state: DeliveriesState, parcel: Parcel) =
    CollectByCounted(parcel, named = !state.source.isFrozen(parcel), state.source::action)

/**
 * Counts a parcel's last day to collect it ([Localizer.parcelCollectBy]) where it is [named]: once a day for each parcel
 * ([CollectByShown]), as the web counts its cards and pages.
 */
@Composable
internal fun CollectByCounted(parcel: Parcel, named: Boolean, action: (String) -> Unit) {
    val localizer = LocalLocalizer.current
    val now = LocalNow.current
    val shown = named && localizer.parcelCollectBy(parcel, now()) != null
    LaunchedEffect(parcel.id, shown) {
        if (shown && CollectByShown.take(parcel.id, now())) action(CollectByShown.action)
    }
}

/**
 * Counts a parcel's page saying since when it waits at its pickup point ([Localizer.parcelLongWait]) where it is [named]:
 * once a day for each parcel ([LongWaitShown]), as the web counts its page.
 */
@Composable
internal fun LongWaitCounted(parcel: Parcel, named: Boolean, action: (String) -> Unit) {
    val localizer = LocalLocalizer.current
    val now = LocalNow.current
    val shown = named && localizer.parcelLongWait(parcel, now()) != null
    LaunchedEffect(parcel.id, shown) {
        if (shown && LongWaitShown.take(parcel.id, now())) action(LongWaitShown.action)
    }
}

/**
 * Counts a card or a parcel's page saying that its return is in progress ([returnInProgress]), that it was sent back
 * ([wasSentBack]) or that its round goes to a pickup point ([goesToPickupPoint]): once a day for each parcel
 * ([ReturningShown], [SentBackShown], [ToPickupPointShown]), as the web and the iPhone count theirs.
 */
@Composable
internal fun ReturningCounted(parcel: Parcel, action: (String) -> Unit) {
    val now = LocalNow.current
    val shown = when {
        parcel.wasSentBack -> SentBackShown
        parcel.returnInProgress -> ReturningShown
        parcel.goesToPickupPoint -> ToPickupPointShown
        else -> null
    }
    LaunchedEffect(parcel.id, shown) {
        if (shown != null && shown.take(parcel.id, now())) action(shown.action)
    }
}

/**
 * Counts a parcel's page naming its carrier in the reader's own writing (`CarrierDefinition.latinName`): once a day for
 * each parcel ([LocalNameShown]), as the web and the iPhone count theirs.
 */
@Composable
internal fun LocalNameCounted(parcel: Parcel, action: (String) -> Unit) {
    val now = LocalNow.current
    val shown = LocalCarrierIdentities.current?.catalog?.info(parcel.displayedCarrier, LocalLanguage.current)?.latinName != null
    LaunchedEffect(parcel.id, shown) {
        if (shown && LocalNameShown.take(parcel.id, now())) action(LocalNameShown.action)
    }
}

/**
 * Counts a parcel's page saying why it goes or went back to its sender ([returnReason]): once a day for each parcel
 * ([ReturnReasonShown]), as the web and the iPhone count theirs.
 */
@Composable
internal fun ReturnReasonCounted(parcel: Parcel, action: (String) -> Unit) {
    val now = LocalNow.current
    val shown = parcel.returnReason != null
    LaunchedEffect(parcel.id, shown) {
        if (shown && ReturnReasonShown.take(parcel.id, now())) action(ReturnReasonShown.action)
    }
}

/**
 * Counts a parcel's page saying what is known of one no carrier has scanned, or to ask the seller (`shown`), with the line
 * as the reason: once a day for each parcel and line ([NotScannedShown]), as the web and the iPhone count theirs.
 */
@Composable
internal fun NotScannedCounted(parcelId: UUID, shown: NotScannedLine?, action: (name: String, line: String) -> Unit) {
    val now = LocalNow.current
    LaunchedEffect(parcelId, shown) {
        if (shown != null && NotScannedShown.take(parcelId, now(), line = shown.rawValue)) action(NotScannedShown.action, shown.rawValue)
    }
}

/**
 * Counts a card or a parcel's page saying that its carrier refuses every check (`shown`,
 * [com.plhery.peekdeliverytracker.core.shownCarrierTrouble]): once a day for each parcel ([CarrierRefusalShown]), as the
 * web and the iPhone count theirs.
 */
@Composable
internal fun RefusalCounted(parcel: Parcel, shown: Boolean, action: (String) -> Unit) {
    val now = LocalNow.current
    LaunchedEffect(parcel.id, shown) {
        if (shown && CarrierRefusalShown.take(parcel.id, now())) action(CarrierRefusalShown.action)
    }
}

/**
 * Counts a card adding Peek AI's likeliest day to its words while Peek AI is on (`peekAi`) and the card isn't a copy
 * no longer updated (`frozen`) ([parcelPeekAiLikelyShown]): once a day for each parcel ([PeekAiLikelyShown]), as the web
 * counts its card and its page. And its doubt's "?" after the carrier's date ([parcelPeekAiDoubt], [PeekAiDoubtCounted]).
 */
@Composable
private fun PeekAiCounted(state: DeliveriesState, parcel: Parcel, peekAi: Boolean, frozen: Boolean = false) {
    val localizer = LocalLocalizer.current
    val now = LocalNow.current
    val shown = !frozen && localizer.parcelPeekAiLikelyShown(parcel, peekAi, now())
    LaunchedEffect(parcel.id, shown) {
        if (shown && PeekAiLikelyShown.take(parcel.id, now())) state.source.action(PeekAiLikelyShown.action)
    }
    PeekAiDoubtCounted(parcel.id, !frozen && localizer.parcelPeekAiDoubt(parcel, peekAi, now()) != null, state.source::action)
}

/**
 * Counts a card's flag or a parcel's page that says its carrier posts a schedule while it shows (`shown`,
 * [com.plhery.peekdeliverytracker.core.writtenAheadLine]): one that reaches past the scans ([WrittenAheadStepShown]) or
 * not ([WrittenAheadShown]), each once a day for each parcel, as the web counts its card and its page.
 */
@Composable
internal fun WrittenAheadCounted(parcelId: UUID, shown: WrittenAheadLine?, action: (String) -> Unit) {
    val now = LocalNow.current
    LaunchedEffect(parcelId, shown) {
        if (shown != null && shown.shown.take(parcelId, now())) action(shown.shown.action)
    }
}

/** A section's name and its count, as the overview's, read as one heading. */
@Composable
private fun SectionHeader(kind: ParcelSectionKind, count: Int, change: ListChange?) {
    val localizer = LocalLocalizer.current
    val language = LocalLanguage.current
    val title = remember(kind, localizer, language) { localizer.text(sectionTitleKey(kind)) }
    androidx.compose.foundation.layout.Row(
        Modifier.fillMaxWidth().padding(top = 3.dp).semantics(mergeDescendants = true) { heading() },
        horizontalArrangement = Arrangement.spacedBy(9.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Text(title, color = PeekTheme.colors.label, style = PeekTheme.type.headline)
        CountPill(count, horizontalPadding = 8.dp, change, Modifier.testTag(sectionCount(kind)))
    }
}

private fun sectionTitleKey(kind: ParcelSectionKind): String = when (kind) {
    ParcelSectionKind.Attention -> "app.needsAttention"
    ParcelSectionKind.Today -> "app.arrivingToday"
    ParcelSectionKind.Active -> "app.onTheWaySection"
    ParcelSectionKind.Delivered -> "app.pastDeliveries"
    ParcelSectionKind.Returned -> "app.returned"
    ParcelSectionKind.Archived -> "app.archived"
}

/**
 * The parcels on their way and their count, the filters' and the search's buttons and, beside a parcel or for TalkBack
 * or Switch Access, the refresh button; under them, the search while it shows, with a snappy 0.3 s fade, shrink to
 * 94 % from the top and drop of 10, and none under reduce motion.
 */
@Composable
private fun Overview(state: DeliveriesState, active: Int, sideBySide: Boolean, change: ListChange?) {
    val reduceMotion = PeekTheme.reduceMotion
    Column {
        OverviewRow(state, active, change, refreshes = refreshButtonShown(sideBySide))
        val fade = Motion.snappy<Float>(SEARCH_MOTION)
        val size = Motion.snappy<IntSize>(SEARCH_MOTION)
        val offset = Motion.snappy<IntOffset>(SEARCH_MOTION)
        val top = TransformOrigin(0.5f, 0f)
        val drop = with(LocalDensity.current) { SEARCH_DROP.roundToPx() }
        AnimatedVisibility(
            visible = state.showingSearch,
            enter = if (reduceMotion) EnterTransition.None else fadeIn(fade) + scaleIn(fade, 0.94f, top) +
                slideInVertically(offset) { -drop } + expandVertically(size, Alignment.Top, clip = false),
            exit = if (reduceMotion) ExitTransition.None else fadeOut(fade) + scaleOut(fade, 0.94f, top) +
                slideOutVertically(offset) { -drop } + shrinkVertically(size, Alignment.Top, clip = false),
        ) {
            Column {
                Spacer(Modifier.height(GROUP_SPACING))
                SearchControls(state)
            }
        }
    }
}

/** `ProgressView().controlSize(.large)` over "Opening…", while the parcels first load. */
@Composable
internal fun FirstLoad(modifier: Modifier) {
    val localizer = LocalLocalizer.current
    val language = LocalLanguage.current
    val text = remember(localizer, language) { localizer.text("app.opening") }
    Column(modifier, verticalArrangement = Arrangement.spacedBy(12.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        ActivityIndicator()
        Text(text, color = PeekTheme.colors.secondaryText, style = PeekTheme.type.subheadline)
    }
}

/** The bar's row: 44 tall, in a bar 54 tall. */
internal val BAR_HEIGHT = 54.dp
internal val DEMO_BAR_HEIGHT = 48.dp
private val CONTENT_TOP = 8.dp
private val BOTTOM_SPACING = 8.dp
private val BOTTOM_PADDING = 28.dp
private val SCROLL_EDGE = 12.dp
private val COLUMN_WIDTH = 660.dp
private val GROUP_SPACING = 10.dp
private val SECTION_SPACING = 24.dp
private val DELIVERED_SPACING = 10.dp
private val CARD_SPACING = 12.dp
/** Over the toast, the room it keeps under itself and the list's spacing above it (`safeAreaInset(spacing: 8)`). */
private val CONTROLS_BOTTOM = 5.dp
private val INVITATION_BOTTOM = 8.dp
private val INVITATION_WIDTH = 380.dp
private val CONTROLS_SPACING = CONTROLS_BOTTOM + 8.dp
private val ARCHIVE_RADIUS = 18.dp
/** How long TalkBack's news stays said before it is emptied. */
private const val ANNOUNCEMENT_HOLD = 1_000L
private const val SEARCH_MOTION = 0.3
/** How far above its place the search row comes from and goes to (`.offset(y: -10)`). */
private val SEARCH_DROP = 10.dp

const val ANNOUNCEMENT = "deliveries.announcement"

/** The store's error over the list ([ListNotice]); iOS gives it no id. */
const val LIST_NOTICE = "deliveries.notice"
const val LIST_MAINTENANCE = "deliveries.maintenanceBanner"
const val LIST_MAINTENANCE_EMPTY = "deliveries.maintenance"

/** iOS's ids for the guest's offer of an account (`DeviceAccountRow`) and its ×; the account button has its own. */
const val DEVICE_ACCOUNT_ROW = "deliveries.account"
const val DEVICE_ACCOUNT_HIDE = "deliveries.account.hide"
const val APP_NOTICE = "deliveries.appNotice"
const val LIST_SHOP_FOUND = "deliveries.shopFound"
const val LIST_SHOP_ADDED_CLOSE = "deliveries.shopFound.close"
const val APP_NOTICE_BUTTON = "deliveries.appNotice.button"
const val APP_NOTICE_HIDE = "deliveries.appNotice.hide"
