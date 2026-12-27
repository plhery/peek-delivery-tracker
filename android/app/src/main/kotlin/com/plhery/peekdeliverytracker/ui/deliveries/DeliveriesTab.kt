package com.plhery.peekdeliverytracker.ui.deliveries

import android.content.ActivityNotFoundException
import android.content.ClipData
import android.content.ClipboardManager
import android.content.ContentResolver
import android.content.Intent
import android.view.KeyEvent
import androidx.activity.compose.BackHandler
import androidx.activity.compose.LocalActivity
import androidx.compose.animation.ContentTransform
import androidx.compose.animation.EnterTransition
import androidx.compose.animation.ExitTransition
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.background
import androidx.compose.foundation.interaction.DragInteraction
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.WindowInsetsSides
import androidx.compose.foundation.layout.calculateEndPadding
import androidx.compose.foundation.layout.calculateStartPadding
import androidx.compose.foundation.layout.consumeWindowInsets
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.only
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.SideEffect
import androidx.compose.runtime.MutableState
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.runtime.saveable.Saver
import androidx.compose.runtime.saveable.listSaver
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.snapshotFlow
import androidx.compose.runtime.snapshots.Snapshot
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.runtime.withFrameNanos
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.focus.focusTarget
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.semantics.SemanticsPropertyKey
import androidx.compose.ui.semantics.SemanticsPropertyReceiver
import androidx.compose.ui.semantics.isTraversalGroup
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.input.key.onKeyEvent
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalGraphicsContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.max
import androidx.compose.ui.unit.min
import androidx.core.view.ViewCompat
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.compose.LifecycleEventEffect
import androidx.lifecycle.compose.LocalLifecycleOwner
import androidx.lifecycle.compose.currentStateAsState
import androidx.navigation3.runtime.NavEntry
import androidx.navigation3.runtime.NavKey
import androidx.navigation3.scene.Scene
import androidx.navigation3.scene.SceneStrategy
import androidx.navigation3.scene.SceneStrategyScope
import androidx.navigation3.ui.NavDisplay
import com.plhery.peekdeliverytracker.core.AuthenticationState
import com.plhery.peekdeliverytracker.core.DeliveriesArrangement
import com.plhery.peekdeliverytracker.core.DeliveriesKey
import com.plhery.peekdeliverytracker.core.ReviewPrompt
import com.plhery.peekdeliverytracker.core.SharedParcelDraft
import com.plhery.peekdeliverytracker.platform.Device
import com.plhery.peekdeliverytracker.platform.ShareTargetChosen
import com.plhery.peekdeliverytracker.ui.LocalLanguage
import com.plhery.peekdeliverytracker.ui.LocalLocalizer
import com.plhery.peekdeliverytracker.ui.LocalNow
import com.plhery.peekdeliverytracker.ui.WindowKey
import com.plhery.peekdeliverytracker.ui.WindowShortcutsEffect
import com.plhery.peekdeliverytracker.ui.escapeBeforeKeyboard
import com.plhery.peekdeliverytracker.ui.settings.AccountSheetHost
import com.plhery.peekdeliverytracker.ui.settings.ShopOpeningReads
import com.plhery.peekdeliverytracker.ui.tabs.LocalWindowHinge
import com.plhery.peekdeliverytracker.ui.tabs.PutAwayWithTab
import com.plhery.peekdeliverytracker.ui.tabs.TabReselectionEffect
import com.plhery.peekdeliverytracker.ui.tabs.tabContentPadding
import com.plhery.peekdeliverytracker.ui.theme.LocalCarrierIdentities
import com.plhery.peekdeliverytracker.ui.theme.PeekTheme
import com.plhery.peekdeliverytracker.ui.theme.SensoryFeedback
import com.plhery.peekdeliverytracker.ui.theme.SensoryFeedbackEffect
import com.plhery.peekdeliverytracker.ui.theme.materialBackdrop
import com.plhery.peekdeliverytracker.ui.theme.rememberHaptics
import com.plhery.peekdeliverytracker.ui.theme.rememberMaterialBackdrop
import com.plhery.peekdeliverytracker.ui.zoom.ZoomStack
import java.time.Instant
import java.util.Objects
import java.util.UUID
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.collectLatest
import kotlinx.coroutines.flow.distinctUntilChanged
import kotlinx.coroutines.flow.drop
import kotlinx.coroutines.flow.filter
import kotlinx.coroutines.flow.filterNotNull
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.launch

/** What the deliveries' stack holds: the list at its root and, over it or beside it, a parcel's page. */
sealed interface DeliveriesEntry : NavKey {
    /** The list, the stack's root. */
    data object ParcelList : DeliveriesEntry

    /** A parcel's page. */
    data class ParcelPage(val id: UUID) : DeliveriesEntry
}

/**
 * ParcelListView's DeliveryListView: the list and a parcel opened over it or beside it, as the window has room for.
 *
 * - Stacked, the page zooms out of its card over the list and back into it ([ZoomStack]): the system's back, the
 *   predictive back gesture and a drag down from the page's top send it back. A parcel shown by itself beside the list
 *   goes back into it as the window turns.
 * - Side by side (a window wide and tall enough, or a foldable in book posture, a half each), the page stands beside
 *   the list, the first card's parcel when nobody chose one, its card ringed, and ↑, ↓ and Return step through them.
 *
 * The stack is drawn from the navigation, as the iPhone's NavigationStack is, and the navigation is kept with the
 * window: the parcel open comes back after a rotation, a fold or a resize, and after the system closed the app, once
 * the parcels are back. Tapping the tab again scrolls the list to its top: over a parcel's page the tab bar has gone.
 * A parcel a link asks for ([inbox]) opens on the list. Android's back at the list's root closes the search if it is
 * open, and otherwise leaves the app.
 */
@Composable
fun DeliveriesTab(
    source: DeliveriesSource,
    modifier: Modifier = Modifier,
    inbox: DeliveriesInbox? = null,
) {
    // Under the tabs, the first open is the shell's, which asks this tab for the first parcel; on its own, it has none.
    val firstOpen = LocalFirstOpen.current ?: rememberFirstOpen(source.launch)
    val state = rememberDeliveriesState(source, firstOpen, firstOpen.adding)
    PutAwayWithTab(state::putAway)
    val navigator = state.navigator
    val now = LocalNow.current
    val scope = state.scope
    LocalDeliveriesState.current?.invoke(state)
    // A message under the list counts its four seconds, or eight, in the app's scope ([ListMessages]), and an archive's
    // Undo its seven, held while TalkBack or Switch Access is on ([UndoClock]): a window made again gives them no more.
    val holdsUndo = holdsUndo()
    SideEffect { source.undoClock.held.value = holdsUndo }
    LaunchedEffect(state) { source.leftOnDevice.filterNotNull().collect(state::tellLeftOnDevice) }
    // Signed in over the deliveries ([UnlockSheet]): a page open on this device's parcel would have none to show once
    // the account takes it along. What Add or Settings show stays open, as signed in. A window made again starts from
    // whoever is signed in by then.
    LaunchedEffect(state) {
        source.session.map { (it as? AuthenticationState.SignedIn)?.user?.id }.distinctUntilChanged().drop(1).collect { user ->
            if (user != null) state.signedIn()
        }
    }
    // The demo or an account left, from here or from another tab: a page open on one of its parcels goes with it.
    val reader = rememberForLaunch(source.launch, remember { source.session.value.identity })
    LaunchedEffect(state) {
        source.session.collect { now ->
            // None while the session is read, as after the process ended: the list is still the same reader's.
            val identity = now.identity ?: return@collect
            if (identity == reader.value) return@collect
            val changed = reader.value != null
            reader.value = identity
            if (changed) state.readerChanged()
            if (now == AuthenticationState.Welcome) state.leftByReader()
        }
    }
    // The sign-in one of Add's other ways asked for, closed by a guest who didn't sign in ([DeliveriesState.openWay]).
    LaunchedEffect(state) {
        snapshotFlow { source.unlock.reason }.collect { if (it == null) state.unlockClosed() }
    }
    ListPullEffects(state)
    val reduceMotion = PeekTheme.reduceMotion
    val largeText = PeekTheme.dynamicTypeSize.isAccessibilitySize
    val hinge = LocalWindowHinge.current
    val windowArrangement = LocalWindowArrangement.current

    // Esc closes the search while its field types, before an on-screen keyboard shown with a hardware one takes it.
    BoxWithConstraints(modifier.fillMaxSize().escapeBeforeKeyboard { state.key(it, scope, reduceMotion, refreshable = false) }) {
        val regularWidth = maxWidth >= REGULAR_WIDTH
        val regularHeight = maxHeight >= REGULAR_HEIGHT
        // A foldable in book posture shows the two halves side by side, whatever its width.
        val arrangement = if (hinge != null && regularWidth && regularHeight) {
            DeliveriesArrangement.SideBySide
        } else {
            DeliveriesArrangement.resolve(
                maxWidth.value.toDouble(), regularWidth, regularHeight, largeText, navigator.arrangement ?: DeliveriesArrangement.Stacked,
            )
        }
        // Read by the list as it is drawn, after this, and by the passport's Settings while it shows instead.
        state.arrangement = arrangement
        windowArrangement?.last = arrangement
        state.settleSheets()
        val rows = state.rows
        // Here rather than once drawn, so that the page beside the list shows from the window's first frame. The card
        // at the list's top is read as it was before the turn, and not followed as the list scrolls.
        navigator.turn(arrangement) { Snapshot.withoutReadObservation { state.topCard() } }
        navigator.settle(arrangement, rows)

        LaunchedEffect(state) { source.parcels.collect(state::receive) }
        // An order that went, here or on another device, or with its account, takes what was being typed for it.
        LaunchedEffect(state) {
            source.parcelOrders.shownFlow.collect { shown ->
                if (shown == null || shown.whole) source.orderDrafts.keepOnly(shown?.orders.orEmpty().map { it.id })
            }
        }
        // A page whose change was saved leaves, from the window that shows it by then, made again since or not.
        LaunchedEffect(state) {
            snapshotFlow { source.pageWork.leaving.toMap() }.collect { leaving ->
                leaving.forEach { (pageId, cards) -> state.leavePage(pageId, cards) }
            }
        }
        SearchCounted(state)
        ShownSaid(state)
        val lifecycle = LocalLifecycleOwner.current.lifecycle
        val resumed = lifecycle.currentStateAsState().value.isAtLeast(Lifecycle.State.RESUMED)
        state.inFront = resumed
        // The app in use again may begin a visit: whether the guest's invitation to an account stands is decided afresh.
        LifecycleEventEffect(Lifecycle.Event.ON_START) { source.accountInvitation.resume() }
        LifecycleEventEffect(Lifecycle.Event.ON_RESUME) { state.lookAtDay() }
        state.linkShown = LocalParcelLinkOpen.current
        val invited by source.shouldInviteNotifications.collectAsState()
        val enabling by source.notificationEnableInProgress.collectAsState()
        val refreshing by source.refreshing.collectAsState()
        // The phone's question pauses the window: the invitation stays while it asks.
        state.invitationShown = state.inviting(resumed || enabling, refreshing, invited)
        // `looking`: the list is looked at, whole and in its own order, with nothing over it, a parcel link's sheet
        // included. Another tab chosen leaves the composition, and the list is drawn anew as it is chosen again.
        val looking = resumed && state.listShown && state.addition == null && !state.showingAccount && !state.showingFilters &&
            !state.linkShown && !state.promptsCover && !state.hasCustomView
        // `watching`: the list is looked at, and may show a card moving.
        val watching = looking && !reduceMotion
        HoldingDelivered(state, resumed, looking, watching)
        Reviewing(state, resumed, looking, now)
        Consuming(state, inbox)
        LaunchPreviewing(state)
        // The first open's field, scan and paste (`firstParcel`), which chose this tab first: Add opens here for them.
        LaunchedEffect(state) {
            snapshotFlow { firstOpen.asked }.filterNotNull().collect { firstOpen.take()?.let { state.add(it.request, it.focus) } }
        }
        // The first open's gear, which chose this tab first: Settings open here, and the first open knows while they do.
        LaunchedEffect(state) {
            launch {
                try {
                    snapshotFlow { state.showingAccount }.collect { firstOpen.settingsOpen = it }
                } finally {
                    firstOpen.settingsOpen = false
                }
            }
            snapshotFlow { firstOpen.settingsAsked }.filter { it }.collect { if (firstOpen.takeSettings()) state.account() }
        }
        // One of Add's other ways on the first open, which chose this tab first: its page opens in these Settings, or
        // the sign-in first.
        LaunchedEffect(state) {
            snapshotFlow { firstOpen.wayAsked }.filterNotNull().collect { firstOpen.takeWay()?.let { state.openWay(it, "welcome-ways-open") } }
        }
        DeliveriesKeys(state, scope, reduceMotion)
        // Android's back with the search open closes it, as the toggle and Esc do, where Esc does: the list in view (no
        // page over it, or beside a parcel, which takes no back) with nothing over it. Before the stack, whose page's
        // back handler comes after.
        BackHandler(enabled = state.showingSearch && state.listShown && state.keyboardFree) { state.closeSearch() }
        // Over a parcel's page the tab bar has gone, so the tab is tapped again only with the list in view.
        TabReselectionEffect { state.scrollToTop(reduceMotion) }

        val backStack = buildList {
            add(DeliveriesEntry.ParcelList)
            val navigation = navigator.navigation
            when (arrangement) {
                DeliveriesArrangement.Stacked -> state.pageOverList?.let { add(DeliveriesEntry.ParcelPage(it)) }
                DeliveriesArrangement.SideBySide -> navigation.shown?.let { add(DeliveriesEntry.ParcelPage(it)) }
            }
        }
        val panes = remember(arrangement, largeText, hinge) {
            PanesStrategy { list, shown ->
                when (arrangement) {
                    DeliveriesArrangement.SideBySide -> SideBySideColumns(state, largeText, list, shown)
                    DeliveriesArrangement.Stacked -> ZoomStack(
                        transition = state.zoom,
                        top = navigator.navigation.chosen,
                        onBack = { navigator.pop(navigator.navigation.path.dropLast(1)) },
                        root = list,
                        page = shown,
                        bar = { state.pageOverList?.let { ParcelPageBar(state, it) } },
                    )
                }
            }
        }
        // Each arrangement draws its own stack, as the iPhone swaps its NavigationStack and NavigationSplitView: a turn
        // is no navigation, and the entries start again. The list keeps its place, its pull and its messages, held
        // above; cards left open shut, and a card's menu closes with its card, as the iPhone's do. One NavDisplay
        // across turns kept the side-by-side scene on its books, as it tidies them only once it has seen a transition
        // run and never sees a still one run; that scene could then claim the list's entry from the list a back went
        // to, and neither drew it.
        // Import from shops' read on opening, its page under the list; and the pick list of what it found.
        ShopOpeningReads(source, inbox)
        key(arrangement) {
            NavDisplay(
                backStack = backStack,
                modifier = Modifier.fillMaxSize(),
                onBack = { navigator.pop(navigator.navigation.path.dropLast(1)) },
                sceneStrategies = listOf(panes),
                transitionSpec = { still() },
                popTransitionSpec = { still() },
                predictivePopTransitionSpec = { still() },
                entryProvider = { key ->
                    when (key) {
                        DeliveriesEntry.ParcelList -> NavEntry<DeliveriesEntry>(key, metadata = mapOf(PANE to LIST_PANE)) {
                            CompositionLocalProvider(LocalNow provides state.clock) { DeliveryList(state) }
                        }
                        is DeliveriesEntry.ParcelPage -> NavEntry<DeliveriesEntry>(key, metadata = mapOf(PANE to PAGE_PANE)) {
                            CompositionLocalProvider(LocalNow provides state.clock) { DemoPage(state) { ParcelPage(state, key.id) } }
                        }
                    }
                },
            )
        }
        // The page's ••• menu, over the whole window where the tab shell draws it.
        PageMenuHost(state)
        // The menu of a file of the page's note, over the whole window where the tab shell draws it.
        NoteFileMenuHost(state)
        // The carrier editor, a page's or a card's, over the whole window where the tab shell draws it.
        CarrierEditorHost(state)
        // The carriers behind "Do you know who delivers it?" on a page, over the whole window where the tab shell draws it.
        CarrierAskPickerHost(state)
        // A parcel's alerts, over the whole window where the tab shell draws them.
        ParcelAlertsHost(state)
        // A parcel's share sheet, a page's or a card's, over the whole window where the tab shell draws it.
        ParcelShareHost(state)
        // A parcel's note sheet, a page's or a card's, and the photo viewer, over the whole window.
        ParcelNoteHost(state)
        // Add, over the whole window where the tab shell draws it, and the card it added once it has gone.
        AddParcelHost(state)
        // Settings, from the account button, over the whole window where the tab shell draws it.
        AccountSheetHost(state)
        Revealing(state, reduceMotion, resumed)
        // The page's map, over the whole window where the tab shell draws it.
        ParcelMapHost(state)
        // The paper of a delivery, over the list and the parcel beside it, as the iPhone's is over the whole screen.
        DeliveredPaper(state)
    }
}

/**
 * DeliveryListView's state for [source], kept with the window and through the process's death for the launch: its
 * navigation, its list's scroll, what its menus wait on and what it draws with, as the composition last gave them;
 * [firstOpen] is the first open over the tabs, and [adding] Add open over the window ([PromptStates.adding]).
 */
@Composable
internal fun rememberDeliveriesState(source: DeliveriesSource, firstOpen: FirstOpen, adding: MutableState<String?>): DeliveriesState {
    val launch = source.launch
    val navigator = rememberSaveable(launch, saver = DeliveriesNavigator.saver(launch)) { DeliveriesNavigator() }
    val prompts = rememberPromptStates(launch, adding)
    navigator.left = { pageId ->
        source.pageWork.forget(pageId)
        source.feedbacks.forget(pageId)
        // What the page's note left waiting for its Undo goes now.
        source.notes.pageLeft(source, pageId)
        prompts.peekAi.value = null
    }
    navigator.opened = source.feedbacks::open
    val listState = rememberLazyListState()
    val archiveOpen = rememberForLaunch(launch, false)
    val reviewDue = rememberForLaunch(launch, false)
    val sampleShown = rememberForLaunch(launch, false)
    val mapCover = rememberForLaunch<String?>(launch, null)
    val views = rememberListViewStates(launch)
    val now = LocalNow.current
    val scope = rememberCoroutineScope()
    val state = remember(source, navigator, listState) {
        DeliveriesState(source, navigator, listState, archiveOpen, reviewDue, sampleShown, firstOpen, mapCover, views, prompts, now, scope)
    }
    // A screen the navigation shows also ends the arrival of a card just added.
    navigator.view = { screen ->
        source.view(state.countedScreen(screen))
        state.endArrival()
    }
    state.localizer = LocalLocalizer.current
    // What the paper and the flights are drawn with, as the list was last drawn.
    state.identities = LocalCarrierIdentities.current
    state.language = LocalLanguage.current
    state.graphics = LocalGraphicsContext.current
    state.density = LocalDensity.current
    state.layoutDirection = LocalLayoutDirection.current
    LocalPaperSeeds.current?.let { state.seeds = it }
    val context = LocalContext.current
    val haptics = rememberHaptics()
    state.copy = { text ->
        context.getSystemService(ClipboardManager::class.java)?.setPrimaryClip(ClipData.newPlainText(text, text))
        haptics.success()
    }
    // What the clipboard holds as text, read once the reader asks for it (`Clipboard.string`): its first item's text, or
    // a link's address; nothing for an image or a file.
    state.readClipboard = {
        context.getSystemService(ClipboardManager::class.java)?.primaryClip?.takeIf { it.itemCount > 0 }?.getItemAt(0)?.let { item ->
            item.text?.toString() ?: item.uri?.takeIf { it.scheme !in LOCAL_SCHEMES }?.toString()
        }
    }
    // A parcel's link through the system's share sheet (`ShareLink`, `LinkActivitySheet`), which tells `chosen` of the
    // app it went to, if any (ShareTargetChosen); false where it couldn't be shown. The app's own "Add to Peek" is among
    // the apps, as the iPhone's share sheet offers the app's own extension, whose activation rule names no type it
    // turns away.
    state.handOut = { address, chosen ->
        val send = Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, address)
        val sender = chosen?.let { ShareTargetChosen.sender(context, it) }
        try {
            context.startActivity(Intent.createChooser(send, null, sender))
            true
        } catch (_: ActivityNotFoundException) {
            false
        }
    }
    return state
}

/**
 * The page drawn over the list, and its bar: the one on top, or the one that left, which stays on the stack until it
 * has gone back into its card.
 */
private val DeliveriesState.pageOverList: UUID? get() = navigator.navigation.chosen ?: zoom.covered as UUID?

/**
 * The arrangement the deliveries last had in the window, kept over the tabs while another shows: the deliveries write
 * it as they lay out, and the passport, whose Settings is a form where the deliveries would stand side by side, turns
 * from it as they would, slack included. Only the deliveries change it, so it is what they turn from once shown again.
 * Taken as the window lays out, so nothing is drawn again for it; kept with the window in the same launch, as theirs is.
 */
internal class WindowArrangement(var last: DeliveriesArrangement? = null) {
    companion object {
        fun saver(launch: UUID): Saver<WindowArrangement, Any> = listSaver(
            save = { listOf(launch.toString(), it.last?.name) },
            restore = { saved ->
                WindowArrangement(saved[1]?.takeIf { saved[0] == launch.toString() }?.let(DeliveriesArrangement::valueOf))
            },
        )
    }
}

/** The window's [WindowArrangement], under the tabs; null without them. */
internal val LocalWindowArrangement = staticCompositionLocalOf<WindowArrangement?> { null }

/** A window this wide and this tall in dp counts as regular, as the iPhone's size classes would. */
private val REGULAR_WIDTH = 600.dp
private val REGULAR_HEIGHT = 480.dp

/**
 * `holdingDelivered`: the parcels just delivered keep their place a moment (DeliveredHold). The postmark lands with a
 * tap of success and paper out of Pip's open box ([DeliveriesState.postmark]), the card is read, then it flies to its
 * new place ([DeliveriesState.letGo]). Nobody looking, or under Reduce Motion, they take their new places at once,
 * unseen, as nothing is held then. The window's frames stop while it is away: the cards in flight are at their places
 * as it comes back, as the iPhone's flights have landed meanwhile. As the list comes into view (back from a page, the
 * app back in front, the tab chosen again), the parcels delivered while it was out of it arrive on it
 * ([DeliveriesState.see]), the postmark landing once its cards have come to rest.
 */
@Composable
private fun HoldingDelivered(state: DeliveriesState, resumed: Boolean, looking: Boolean, watching: Boolean) {
    val cameIntoView = looking && !state.looking
    state.looking = looking
    state.watching = watching
    // `.onChange(of: looking, initial: true)`, here rather than in an effect, so that the list's first frame in view
    // already holds what arrived meanwhile, before its cards are laid out where they have gone since.
    if (cameIntoView) Snapshot.withoutReadObservation { state.see(state.parcels) }
    SensoryFeedbackEffect(SensoryFeedback.Success, state.postmarks)
    LaunchedEffect(watching) { if (!watching) state.release() }
    LaunchedEffect(resumed) { if (!resumed) state.dropFlights() }
    LaunchedEffect(state.hold.ids) {
        if (state.hold.isEmpty) return@LaunchedEffect
        delay(if (state.hold.late) LATE_POSTMARK_MILLIS else POSTMARK_MILLIS)
        state.postmark()
        delay(READ_MILLIS)
        state.letGo()
    }
}

/**
 * `reviewing`: a parcel seen arriving asks for a rating a moment after its card has landed ([DeliveriesState.reviewDue]),
 * while the list is still looked at with nothing over it or at its foot. The days the list is in use count towards the
 * first ask; a failure shown on it keeps any ask away for the day. Play's prompt is shown over the window's activity.
 * A card's open menu stands over the list too, as the questions it asks do on the iPhone.
 *
 * What stands over the list is the iPhone's (`listCovered`, `pageCovered`): Add, the account, the filters, a page of the
 * site, what a card's menu asks, an alert, and anything over the parcel beside it. The notifications' invitation keeps
 * it away while it shows.
 */
@Composable
private fun Reviewing(state: DeliveriesState, resumed: Boolean, looking: Boolean, now: () -> Instant) {
    val source = state.source
    val prompt = source.reviewPrompt
    val settled by source.reviewSettled.collectAsState()
    val errorMessage by source.errorMessage.collectAsState()
    val undo by source.undoParcel.collectAsState()
    val undoOrder by source.parcelOrders.undoFlow.collectAsState()
    val refreshing by source.refreshing.collectAsState()
    val inUse = resumed && settled
    LaunchedEffect(inUse) { if (inUse) prompt.used(now()) }
    // Something failed in front of the reader: the list's notice, a check, or an action. Noted as it comes into view
    // (`.onChange(of: failureShown)`), not as the list first shows with it.
    val failureShown = resumed &&
        (errorMessage != null || state.toast?.warning == true || state.actionError != null || state.pageError != null)
    val failure by rememberUpdatedState(failureShown)
    LaunchedEffect(prompt) {
        snapshotFlow { failure }.drop(1).collect { shown -> if (shown) prompt.noteBadMoment(now()) }
    }
    val covered = state.showingFilters || state.modal
    val ready = looking && !covered && state.hold.isEmpty && state.flights.isEmpty() && state.toast == null &&
        undo == null && undoOrder == null && !state.invitationShown && !refreshing && !state.showingSearch && settled
    val activity = LocalActivity.current
    val requester = remember(source, activity) { activity?.let(source::reviews) }
    LaunchedEffect(state.reviewDue, ready, requester) {
        if (requester == null) return@LaunchedEffect
        ReviewPrompt.ask(
            due = state.reviewDue, ready = ready,
            take = {
                if (!state.reviewDue) {
                    false
                } else {
                    state.reviewDue = false
                    prompt.take(now(), calm = true)
                }
            },
            requester = requester, report = source::action,
        )
    }
}

/**
 * A search counts once its query has stayed the same 800 ms, and isn't empty (`.task(id: query)`). Only a change counts:
 * the list drawn again, after a rotation or back from a parcel, doesn't count the query it last counted again
 * ([DeliveriesState.countedQuery]), and counts one typed just before once it has stayed.
 */
@Composable
private fun SearchCounted(state: DeliveriesState) {
    LaunchedEffect(state) {
        snapshotFlow { state.query }.collectLatest { query ->
            if (query == state.countedQuery) return@collectLatest
            state.countedQuery = null
            if (query.isBlank()) return@collectLatest
            delay(SEARCH_SETTLE_MILLIS)
            state.countedQuery = query
            state.source.action("search")
        }
    }
}

private const val SEARCH_SETTLE_MILLIS = 800L

/**
 * How many parcels the list shows, which TalkBack hears once a change to its search, status, carrier or order has stayed
 * 700 ms ([DeliveriesState.shownWords]), for a reader who can't see the list change. Only a change: the list drawn
 * again after a rotation says nothing, nor does a parcel leaving or one just added shown, whose own news is said.
 */
@Composable
private fun ShownSaid(state: DeliveriesState) {
    LaunchedEffect(state) {
        snapshotFlow { listOf(state.query, state.statusFilter, state.carrierFilter, state.sort) }.drop(1).collectLatest {
            if (state.quietNarrowing) {
                state.quietNarrowing = false
                return@collectLatest
            }
            delay(SHOWN_SETTLE_MILLIS)
            state.announce(state.shownWords)
        }
    }
}

private const val SHOWN_SETTLE_MILLIS = 700L

/** How long a parcel kept from its link waits to be revealed where the list was covered (`.milliseconds(500)`). */
private const val LINK_REVEAL_WAIT = 500L

/**
 * How long a hold waits for its buzz and paper: until the postmark has landed (`DeliveryPostageStamp`'s, done at
 * 0.48 s).
 */
private const val POSTMARK_MILLIS = 500L

/** How long a hold that began as the list came into view waits for its postmark (`delivered.late`). */
private const val LATE_POSTMARK_MILLIS = 700L

private const val READ_MILLIS = 650L

/** The schemes of what the phone holds itself, a file or an image, rather than a link. */
private val LOCAL_SCHEMES = setOf(ContentResolver.SCHEME_CONTENT, ContentResolver.SCHEME_FILE, ContentResolver.SCHEME_ANDROID_RESOURCE)

/**
 * What waits for the list in this window (A-D26, A-L14, C-W15): a parcel a link or a notification asked for, at once
 * and whenever another comes, one opened before the list was there as it appears; the list itself, which the list
 * widget asks for, likewise; a parcel a parcel's link added,
 * likewise; Add with a link's text (`handleURL`'s `.add`), opened or filled as what another app shared is, likewise;
 * and what another app shared, as it appears and each time the app comes back to the front.
 */
@Composable
private fun Consuming(state: DeliveriesState, inbox: DeliveriesInbox?) {
    if (inbox == null) return
    // With nothing left over the deliveries (`show(_:)`).
    LaunchedEffect(inbox) {
        inbox.parcel.filterNotNull().collect { parcelId ->
            state.show(parcelId)
            inbox.consume(parcelId)
        }
    }
    // `showList()`.
    LaunchedEffect(inbox) {
        inbox.list.filter { it }.collect {
            state.showList()
            inbox.consumeList()
        }
    }
    LaunchedEffect(inbox) {
        inbox.linkAdded.filterNotNull().collect { added ->
            state.linkAdded(added.parcelId)
            inbox.consume(added)
        }
    }
    // `consumeTrackLink()`.
    LaunchedEffect(inbox) {
        inbox.add.filterNotNull().collect { add ->
            state.receiveAdd(add)
            inbox.consume(add)
        }
    }
    LifecycleEventEffect(Lifecycle.Event.ON_RESUME) {
        val drafts = inbox.consumeSharedDrafts()
        repeat(drafts.size) { state.source.action("parcel-share-received") }
        state.receiveSharedDrafts(drafts)
    }
    // Settings opened from Add: what waits for Add opens it once they have closed.
    LaunchedEffect(state, state.showingAccount) { state.addWaiting() }
}

/**
 * A debug build's launch preview (ParcelListView's `#if DEBUG` `.task`): once a launch, with the first parcels, the page
 * of the parcel [LaunchPreviews.parcel] chooses opens. A release build opens none.
 */
@Composable
private fun LaunchPreviewing(state: DeliveriesState) {
    val previews = state.source.launchPreviews
    if (!previews.opensPage) return
    var opened by rememberForLaunch(state.source.launch, false)
    if (opened) return
    LaunchedEffect(state) {
        val parcels = state.source.parcels.first { it.isNotEmpty() }
        opened = true
        previews.parcel(parcels)?.let { state.show(it.id) }
    }
}

/**
 * The card Add added, brought to the list's middle once Add has gone (`revealParcelID`): a frame later, once the list
 * holds it, or 500 ms later for a parcel kept from its link while something stood over the list
 * ([DeliveriesState.revealWaits]), on the smooth spring, at once under Reduce Motion. Then its arrival plays
 * (`parcelBurstID`), even where the card needed no scroll, with one tap of success, none as it ends. A drag of the list
 * ends both, the reveal's scroll on the way (`.onScrollPhaseChange`, `.interacting`), as the window leaving the front
 * does, which also forgets the card Add added while it goes down.
 */
@Composable
private fun Revealing(state: DeliveriesState, reduceMotion: Boolean, resumed: Boolean) {
    val parcelId = state.revealParcel
    LaunchedEffect(parcelId) {
        if (parcelId == null) return@LaunchedEffect
        try {
            if (state.revealWaits) {
                state.revealWaits = false
                delay(LINK_REVEAL_WAIT)
            }
            withFrameNanos {}
            state.reveal(parcelId, reduceMotion)
            state.revealed(parcelId)
        } finally {
            if (state.revealParcel == parcelId) state.revealParcel = null
        }
    }
    SensoryFeedbackEffect(SensoryFeedback.Success, state.parcelBurst) { _, next -> next != null }
    LaunchedEffect(state) {
        state.listState.interactionSource.interactions.collect { if (it is DragInteraction.Start) state.endArrival() }
    }
    LaunchedEffect(resumed) { if (!resumed) state.leftFront() }
}

/**
 * The deliveries' keys, which do what their buttons do (A-S99, A-G10): ↑ and ↓ show the card before or after the
 * parcel beside the list and bring it into view, Return opens the one shown by itself, Ctrl or Meta with F opens the
 * search and focuses its field and Escape closes it, Ctrl or Meta with N adds. The parcel's own are on its page. None
 * while the filters, a card's menu, the delete it asks about, an alert or a parcel's link's sheet are open
 * ([DeliveriesState.keyboardFree]); while the search field has the focus, only adding, finding and closing the search.
 * Ctrl or Meta with R refreshes where ⌘R does ([refreshable]). The window lists them while they answer
 * ([WindowShortcutsEffect]).
 *
 * As the iPhone's, they are the window's: once nothing in it has used a key, the window gives it over here. Beside a
 * parcel the list's column also takes them, and the focus, so that ↑ and ↓ step through the cards rather than move
 * the focus ([listKeys]).
 */
@Composable
private fun DeliveriesKeys(state: DeliveriesState, scope: CoroutineScope, reduceMotion: Boolean) {
    val refreshable = state.refreshKey()
    val handle by rememberUpdatedState { event: KeyEvent -> state.key(event, scope, reduceMotion, refreshable()) }
    val view = LocalView.current
    DisposableEffect(view) {
        val listener = ViewCompat.OnUnhandledKeyEventListenerCompat { _, event -> handle(event) }
        ViewCompat.addOnUnhandledKeyEventListener(view, listener)
        onDispose { ViewCompat.removeOnUnhandledKeyEventListener(view, listener) }
    }
    WindowShortcutsEffect {
        state.keys().map(WindowKey::of) + if (refreshable()) listOf(WindowKey.Refresh) else emptyList()
    }
}

/**
 * The list's column beside a parcel takes the focus and the deliveries' keys, after what has the focus in it: a card
 * or a button reached with the keyboard opens or presses on Return itself. TalkBack doesn't take the column for one
 * of its stops, which would read the column's headings and count as one: the focus is the keyboard's alone, and the
 * column tells it as [KeysFocused].
 */
@Composable
private fun Modifier.listKeys(state: DeliveriesState): Modifier {
    val scope = rememberCoroutineScope()
    val reduceMotion = PeekTheme.reduceMotion
    val focus = remember { FocusRequester() }
    var focused by remember { mutableStateOf(false) }
    LaunchedEffect(focus) { focus.requestFocus() }
    val refreshable = state.refreshKey()
    return focusRequester(focus)
        .onKeyEvent { state.key(it.nativeKeyEvent, scope, reduceMotion, refreshable()) }
        .semantics { keysFocused = focused }
        .onFocusChanged { focused = it.isFocused }
        .focusTarget()
}

/** Whether the list's column has the focus for the deliveries' keys ([listKeys]), which accessibility doesn't see. */
internal val KeysFocused = SemanticsPropertyKey<Boolean>("KeysFocused")
private var SemanticsPropertyReceiver.keysFocused by KeysFocused

/** The keys the deliveries answer now ([DeliveriesKey.available]). */
private fun DeliveriesState.keys(): Set<DeliveriesKey> = DeliveriesKey.available(
    free = keyboardFree, searching = showingSearch, typing = searchFocused, arrangement = arrangement,
    navigation = navigator.navigation,
    cards = rows, hasParcels = parcels.isNotEmpty(), canUndo = source.undoParcel.value != null || source.parcelOrders.undoFlow.value != null,
)

/**
 * Whether Ctrl or Meta with R refreshes now, as ⌘R does on the iPad and the iPhone: through the View menu's Refresh,
 * which only the iPad's menu bar has (`MenuBar.shown`: [pad], a tablet or a Chromebook), while the list shows
 * (`DeliveriesMenu.refresh`); through the refresh button, wherever the list has it ([button], [refreshButtonShown]),
 * a parcel opened over the list too, as SwiftUI keeps the key of a button under the page. Either only while the
 * deliveries have the keys, with parcels in the list, and no refresh running. On a phone with the parcel opened over
 * the list and TalkBack off, neither: the key does nothing and the window doesn't list it.
 */
private fun DeliveriesState.refreshable(pad: Boolean, button: Boolean): Boolean =
    keyboardFree && parcels.isNotEmpty() && !source.refreshing.value && (pad && listShown || button)

/** [refreshable] on this device and with the list as it is now, read as a key comes. */
@Composable
private fun DeliveriesState.refreshKey(): () -> Boolean {
    val pad = Device.isPad(LocalContext.current, LocalConfiguration.current)
    val button = refreshButtonShown(arrangement == DeliveriesArrangement.SideBySide)
    return { refreshable(pad, button) }
}

/**
 * Acts on a key the deliveries answer, as [DeliveriesKey.available] has them, and Ctrl or Meta with R where
 * `refreshable`; true once it has used it.
 */
private fun DeliveriesState.key(event: KeyEvent, scope: CoroutineScope, reduceMotion: Boolean, refreshable: Boolean): Boolean {
    val command = event.hasModifiers(KeyEvent.META_CTRL_ON) || event.hasModifiers(KeyEvent.META_META_ON)
    if (command && event.keyCode == KeyEvent.KEYCODE_R) {
        if (!refreshable) return false
        if (event.action == KeyEvent.ACTION_DOWN && event.repeatCount == 0) refreshFromButton()
        return true
    }
    val keys = keys()
    val bare = event.hasNoModifiers()
    val key = when {
        command && event.keyCode == KeyEvent.KEYCODE_N -> DeliveriesKey.Add
        command && event.keyCode == KeyEvent.KEYCODE_F -> DeliveriesKey.Find
        command && event.keyCode == KeyEvent.KEYCODE_Z -> DeliveriesKey.Undo
        bare && event.keyCode == KeyEvent.KEYCODE_ESCAPE -> DeliveriesKey.CloseSearch
        bare && event.keyCode == KeyEvent.KEYCODE_DPAD_UP -> DeliveriesKey.Previous
        bare && event.keyCode == KeyEvent.KEYCODE_DPAD_DOWN -> DeliveriesKey.Next
        bare && (event.keyCode == KeyEvent.KEYCODE_ENTER || event.keyCode == KeyEvent.KEYCODE_NUMPAD_ENTER) -> DeliveriesKey.Open
        else -> return false
    }
    if (key !in keys) return false
    // A key held down repeats ↑ and ↓ as a keyboard does, and nothing else.
    if (event.action != KeyEvent.ACTION_DOWN) return true
    if (event.repeatCount > 0 && key != DeliveriesKey.Previous && key != DeliveriesKey.Next) return true
    when (key) {
        DeliveriesKey.Add -> add()
        DeliveriesKey.Find -> openSearch()
        DeliveriesKey.CloseSearch -> closeSearch()
        DeliveriesKey.Undo -> source.undoParcel.value?.let { restore(it) } ?: source.parcelOrders.undoFlow.value?.let { restoreOrder(it) }
        DeliveriesKey.Previous, DeliveriesKey.Next -> {
            val card = navigator.step(if (key == DeliveriesKey.Next) 1 else -1, rows)
            if (card != null) scope.launch { bringIntoView(card, reduceMotion) }
        }
        DeliveriesKey.Open -> navigator.navigation.shown?.let(navigator::open)
    }
    return true
}

/**
 * The list and the parcel's page as one scene, whichever parcel shows: `panes` draws them, side by side or the page
 * over the list. NavDisplay sees no transition, and nothing before the scene, so it leaves the system's back to the
 * page over the list ([ZoomStack]); with none, back leaves the app.
 */
private class PanesStrategy(
    private val panes: @Composable (list: @Composable () -> Unit, page: (@Composable () -> Unit)?) -> Unit,
) : SceneStrategy<DeliveriesEntry> {
    override fun SceneStrategyScope<DeliveriesEntry>.calculateScene(entries: List<NavEntry<DeliveriesEntry>>): Scene<DeliveriesEntry>? {
        val list = entries.firstOrNull { it.metadata[PANE] == LIST_PANE } ?: return null
        val page = entries.lastOrNull { it.metadata[PANE] == PAGE_PANE }
        return PanesScene(entries, list, page, panes)
    }
}

/** The list and the page, side by side or one over the other: a new page takes the old one's place in the same scene. */
private class PanesScene(
    override val entries: List<NavEntry<DeliveriesEntry>>,
    private val list: NavEntry<DeliveriesEntry>,
    private val page: NavEntry<DeliveriesEntry>?,
    private val panes: @Composable (list: @Composable () -> Unit, page: (@Composable () -> Unit)?) -> Unit,
) : Scene<DeliveriesEntry> {
    override val key: Any = PanesScene::class
    override val previousEntries: List<NavEntry<DeliveriesEntry>> = emptyList()
    override val content: @Composable () -> Unit = {
        panes({ list.Content() }, page?.let { entry -> { entry.Content() } })
    }

    override fun equals(other: Any?): Boolean =
        other is PanesScene && entries == other.entries && list == other.list && page == other.page

    override fun hashCode(): Int = Objects.hash(entries, list, page)
}

/** NavDisplay's own transitions: none, as the zoom is drawn by the scene. */
private fun still(): ContentTransform = EnterTransition.None togetherWith ExitTransition.None

/**
 * NavigationSplitView's columns: the list `listWidth` wide, about 380 (480 at the accessibility text sizes) and no
 * wider than leaves the parcel its width, and the page beside it, or the page's ground while none shows. Adding a
 * parcel and the account stand at the window's trailing edge, over the page. A hinge splits them at the fold instead.
 * TalkBack reads each column as one, the list's before the page's, as VoiceOver reads a split view's columns.
 */
@Composable
private fun SideBySideColumns(
    state: DeliveriesState,
    largeText: Boolean,
    list: @Composable () -> Unit,
    page: (@Composable () -> Unit)?,
) {
    val hinge = LocalWindowHinge.current
    val density = LocalDensity.current
    BoxWithConstraints(Modifier.fillMaxSize().background(PeekTheme.colors.background)) {
        val listWidth: Dp
        val pageStart: Dp
        if (hinge != null) {
            listWidth = with(density) { hinge.start.toDp() }
            pageStart = with(density) { hinge.end.toDp() }
        } else {
            val smallest = DeliveriesArrangement.listWidth(largeText).dp
            val ideal = if (largeText) 480.dp else 380.dp
            val largest = if (largeText) 560.dp else 480.dp
            listWidth = min(largest, max(smallest, min(ideal, maxWidth - DeliveriesArrangement.parcelWidth(largeText).dp)))
            pageStart = listWidth
        }
        CompositionLocalProvider(LocalColumnEdges provides ColumnEdges(start = true, end = false)) {
            Box(Modifier.width(listWidth).fillMaxHeight().testTag(LIST_COLUMN).semantics { isTraversalGroup = true }.listKeys(state)) { list() }
        }
        CompositionLocalProvider(LocalColumnEdges provides ColumnEdges(start = false, end = true)) {
            // The toolbar's glass shows the page under it.
            val backdrop = rememberMaterialBackdrop()
            Box(Modifier.offset(x = pageStart).width(maxWidth - pageStart).fillMaxHeight().testTag(PAGE_COLUMN).semantics { isTraversalGroup = true }) {
                Box(Modifier.fillMaxSize().materialBackdrop(backdrop)) {
                    if (page != null) page() else Box(Modifier.fillMaxSize().background(PeekTheme.colors.background))
                }
                PageToolbar(state, backdrop)
            }
        }
    }
}

/**
 * A parcel's page over the list in the demo, under the demo's bar as the list is (`safeAreaInset(edge: .top)`), which
 * stands under the page's own bar, on the cream from the window's top: the page keeps clear of the bar as it would of
 * the window's. Beside the list the bar stays over the list alone. None where the store's screenshots leave it out
 * ([DeliveriesSource.storeScreenshots]).
 */
@Composable
private fun DemoPage(state: DeliveriesState, content: @Composable () -> Unit) {
    val source = state.source
    val session by source.session.collectAsState()
    val bar = state.arrangement == DeliveriesArrangement.Stacked && session == AuthenticationState.Demo && !source.storeScreenshots
    Column(Modifier.fillMaxSize()) {
        if (bar) {
            val padding = tabContentPadding()
            val direction = LocalLayoutDirection.current
            DemoModeBar(
                onExit = source::showWelcome,
                modifier = Modifier.background(PeekTheme.colors.cream).padding(top = barRowTop() + BAR_HEIGHT),
                sides = PaddingValues(start = padding.calculateStartPadding(direction), end = padding.calculateEndPadding(direction)),
            )
        }
        val topTaken = if (bar) Modifier.consumeWindowInsets(WindowInsets.safeDrawing.only(WindowInsetsSides.Top)) else Modifier
        Box(Modifier.weight(1f).fillMaxWidth().then(topTaken)) {
            CompositionLocalProvider(LocalPageTop provides if (bar) 0.dp else null) { content() }
        }
    }
}

/** Which pane of the deliveries an entry is, in its metadata. */
private const val PANE = "deliveries.pane"
private const val LIST_PANE = "list"
private const val PAGE_PANE = "page"

/** The test tags of the list, of a parcel's page, and of the list's column and the page's beside a parcel. */
const val PARCEL_LIST = "parcelList"
const val PARCEL_PAGE = "parcelPage"
const val LIST_COLUMN = "listColumn"
const val PAGE_COLUMN = "pageColumn"
