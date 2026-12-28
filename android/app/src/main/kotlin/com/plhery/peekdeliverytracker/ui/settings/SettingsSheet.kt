package com.plhery.peekdeliverytracker.ui.settings

import android.content.ActivityNotFoundException
import android.content.ClipData
import android.content.Context
import android.content.Intent
import androidx.activity.compose.PredictiveBackHandler
import androidx.compose.animation.core.Animatable
import androidx.compose.foundation.ScrollState
import androidx.compose.foundation.gestures.detectHorizontalDragGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.text.input.TextFieldState
import androidx.compose.foundation.text.input.clearText
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.MutableState
import androidx.compose.runtime.derivedStateOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.input.pointer.util.VelocityTracker
import androidx.compose.ui.layout.Layout
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalUriHandler
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.disabled
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.compose.LifecycleEventEffect
import com.plhery.peekdeliverytracker.core.AppConfiguration
import com.plhery.peekdeliverytracker.core.AuthenticationState
import com.plhery.peekdeliverytracker.core.NotificationPreset
import com.plhery.peekdeliverytracker.core.offeredSites
import com.plhery.peekdeliverytracker.core.shopOwner
import com.plhery.peekdeliverytracker.platform.CacheExportFiles
import com.plhery.peekdeliverytracker.platform.PlayListing
import com.plhery.peekdeliverytracker.platform.SitePage
import com.plhery.peekdeliverytracker.ui.AccessibilityFocus
import com.plhery.peekdeliverytracker.ui.LocalLocalizer
import com.plhery.peekdeliverytracker.ui.accessibilityFocus
import com.plhery.peekdeliverytracker.ui.arrival.UnlockReason
import com.plhery.peekdeliverytracker.ui.arrival.unlockable
import com.plhery.peekdeliverytracker.ui.deliveries.DeliveriesSource
import com.plhery.peekdeliverytracker.ui.deliveries.PeekAiSparkle
import com.plhery.peekdeliverytracker.ui.deliveries.PlainPress
import com.plhery.peekdeliverytracker.ui.deliveries.REGULAR_SPINNER
import com.plhery.peekdeliverytracker.ui.deliveries.localized
import com.plhery.peekdeliverytracker.ui.deliveries.rememberForLaunch
import com.plhery.peekdeliverytracker.ui.deliveries.rememberTextFieldStateForLaunch
import com.plhery.peekdeliverytracker.ui.draw.ActivityIndicator
import com.plhery.peekdeliverytracker.ui.draw.CapsuleShape
import com.plhery.peekdeliverytracker.ui.ground
import com.plhery.peekdeliverytracker.ui.sheet.BAR_ROW
import com.plhery.peekdeliverytracker.ui.sheet.BarButton
import com.plhery.peekdeliverytracker.ui.sheet.FormScrollEdge
import com.plhery.peekdeliverytracker.ui.sheet.InlineBar
import com.plhery.peekdeliverytracker.ui.sheet.LocalSheetInsets
import com.plhery.peekdeliverytracker.ui.sheet.LocalSheetMenus
import com.plhery.peekdeliverytracker.ui.sheet.Sheet
import com.plhery.peekdeliverytracker.ui.sheet.SheetDetent
import com.plhery.peekdeliverytracker.ui.sheet.sheetBottomInset
import com.plhery.peekdeliverytracker.ui.symbols.PeekSymbol
import com.plhery.peekdeliverytracker.ui.symbols.SymbolScale
import com.plhery.peekdeliverytracker.ui.theme.AppearanceStore
import com.plhery.peekdeliverytracker.ui.theme.DynamicTypeSize
import com.plhery.peekdeliverytracker.ui.theme.GlassSurface
import com.plhery.peekdeliverytracker.ui.theme.IosTextStyle
import com.plhery.peekdeliverytracker.ui.theme.MaterialBackdrop
import com.plhery.peekdeliverytracker.ui.theme.Motion
import com.plhery.peekdeliverytracker.ui.theme.PeekTheme
import com.plhery.peekdeliverytracker.ui.theme.PressStyle
import com.plhery.peekdeliverytracker.ui.theme.ProvideDynamicTypeSize
import com.plhery.peekdeliverytracker.ui.theme.appearanceSetting
import com.plhery.peekdeliverytracker.ui.theme.button
import com.plhery.peekdeliverytracker.ui.theme.materialBackdrop
import com.plhery.peekdeliverytracker.ui.theme.rememberHaptics
import com.plhery.peekdeliverytracker.ui.theme.rememberMaterialBackdrop
import com.plhery.peekdeliverytracker.ui.theme.sfLines
import java.io.File
import java.util.UUID
import kotlin.coroutines.cancellation.CancellationException
import kotlinx.coroutines.launch

// SettingsViews.swift's `AccountView` as a phone shows it (C-S38 to C-S44): Settings in a sheet from the account
// button, its data page and Delivery updates pushed in it, and the data page's alerts.

/**
 * What Settings asks of the tab whose account button opened it: iOS gives the deliveries and the passport each its own
 * `showingAccount` and sheet ([com.plhery.peekdeliverytracker.ui.deliveries.DeliveriesState],
 * [com.plhery.peekdeliverytracker.ui.passport.PassportState]).
 */
internal interface AccountHost {
    val source: DeliveriesSource

    /** The sheet is open over the tab. */
    val showingAccount: Boolean

    /** The sheet shows as the iPad's form, as the tab settled it when it opened. */
    val sheetsAsForms: Boolean

    fun closeAccount()

    /** Words for TalkBack to say, where Settings says what it did. */
    fun announce(text: String)

    /**
     * A site of Import from shops a parcel's page asked to sign in to again, answer the check of, or connect, which
     * Import from shops opens for and begins, or a shop Add asked for, whose page it opens ([tookShopAsk]).
     */
    val shopAsk: ShopAsk? get() = null

    /** Import from shops began what [shopAsk] asked, or Settings closed first. */
    fun tookShopAsk() {}

    /**
     * A page of Settings' rows Add asked for, Import from shops ([PAGE_SHOP_IMPORT]), Add by email ([PAGE_INBOX]) or
     * Assistants ([PAGE_ASSISTANTS]), which Settings opens once its row shows ([tookPageAsk]).
     */
    val pageAsk: String? get() = null

    /** Settings opened the page [pageAsk] asked for, or closed first. */
    fun tookPageAsk() {}

    /** A row of a shop's screen asks for its parcel's or order's page ([id]): Settings closes, and the page opens. */
    fun openShopParcel(id: UUID)
}

/**
 * `.sheet(isPresented: $showingAccount) { AccountView() }`: Settings over the deliveries at the large detent with its
 * drag indicator; a form in the middle of the window where the list stands beside the parcel's page
 * (`FormSizing(applies: sheetsAsForms)`), its bar 10 from the top and the side as the iPad's form has it (ipad-01), and
 * the iPad's page sheet in any other regular window, an unfolded foldable's or a tablet's at the accessibility text
 * sizes, as `.presentationSizing` is left alone there. Close, a drag down, a tap outside and the system's back close
 * it, none of them while the data page waits for what it asked (`interactiveDismissDisabled(working)`); the back pops
 * a pushed page first. What it asked runs in the app's scope ([com.plhery.peekdeliverytracker.ui.deliveries.PageWork]),
 * so a window made again still waits for it, and the pushed page, the alert open, the address typed and where each
 * page was scrolled stay too; it opens afresh each time.
 */
@Composable
internal fun AccountSheetHost(state: AccountHost) {
    val work = state.source.pageWork
    val launch = state.source.launch
    val assistantsWorking by state.source.assistants.workingFlow.collectAsState()
    val nav = SettingsNav(
        pushed = rememberForLaunch<String?>(launch, null),
        shop = rememberForLaunch<String?>(launch, null),
        addSite = rememberForLaunch(launch, false),
        alert = rememberForLaunch<String?>(launch, null),
        confirmation = rememberTextFieldStateForLaunch(launch),
        server = rememberForLaunch(launch, false),
        serverFocus = remember { AccessibilityFocus() },
    )
    // Each opening scrolls from the top, as a new AccountView does; a change of language and a window made again keep
    // the place.
    var openings by remember { mutableIntStateOf(0) }
    val root = rememberSaveable(openings, saver = ScrollState.Saver) { ScrollState(0) }
    val data = rememberSaveable(openings, saver = ScrollState.Saver) { ScrollState(0) }
    val updates = rememberSaveable(openings, saver = ScrollState.Saver) { ScrollState(0) }
    val inbox = rememberSaveable(openings, saver = ScrollState.Saver) { ScrollState(0) }
    val assistants = rememberSaveable(openings, saver = ScrollState.Saver) { ScrollState(0) }
    val shops = rememberSaveable(openings, saver = ScrollState.Saver) { ScrollState(0) }
    val shop = rememberSaveable(openings, saver = ScrollState.Saver) { ScrollState(0) }
    val addSite = rememberSaveable(openings, saver = ScrollState.Saver) { ScrollState(0) }
    val scrolls = remember(root, data, updates, inbox, assistants, shops, shop, addSite) {
        SettingsScrolls(root, data, updates, inbox, assistants, shops, shop, addSite)
    }
    val chooser = LocalServerChooser.current
    val switching = chooser?.switching == true
    Sheet(
        visible = state.showingAccount,
        onDismiss = state::closeAccount,
        paneTitle = localized("settings.title"), id = "settings",
        detents = listOf(SheetDetent.Large),
        onClosed = {
            state.tookShopAsk()
            state.tookPageAsk()
            nav.pushed.value = null
            nav.shop.value = null
            nav.addSite.value = false
            nav.server.value = false
            nav.alert.value = null
            nav.confirmation.clearText()
            work.forget(SETTINGS_PAGE)
            work.forget(DELIVERY_UPDATES_PAGE)
            work.forget(ADD_BY_EMAIL_PAGE)
            state.source.assistants.dismiss()
            openings++
        },
        dismissible = !work.working(SETTINGS_PAGE) && !work.working(ADD_BY_EMAIL_PAGE) && !assistantsWorking && !switching,
        page = !state.sheetsAsForms,
        lit = true,
    ) {
        val insets = LocalSheetInsets.current
        val form = if (!state.sheetsAsForms) insets else insets.copy(barTop = FORM_BAR_TOP, barSide = FORM_BAR_SIDE, formSide = FORM_TITLE_SIDE)
        CompositionLocalProvider(LocalSheetInsets provides form) { AccountView(state, nav, scrolls) }
    }
    // Server's own sheet, over Settings, from the data page's Server row; TalkBack goes back to the row as it closes.
    if (chooser != null && !state.source.isDemo) {
        ServerSheet(chooser, visible = state.showingAccount && nav.server.value, onClose = { nav.server.value = false }) {
            nav.serverFocus.request()
        }
    }
}

/**
 * What AccountView keeps through a window made again: the page pushed, the shop whose page stands over Import from
 * shops, the alert open and the address typed in it, and whether Server's sheet stands over it; and where TalkBack goes
 * back to as Server's sheet closes.
 */
internal class SettingsNav(
    val pushed: MutableState<String?>,
    val shop: MutableState<String?>,
    val addSite: MutableState<Boolean>,
    val alert: MutableState<String?>,
    val confirmation: TextFieldState,
    val server: MutableState<Boolean>,
    val serverFocus: AccessibilityFocus,
)

private class SettingsScrolls(
    val root: ScrollState,
    val data: ScrollState,
    val updates: ScrollState,
    val inbox: ScrollState,
    val assistants: ScrollState,
    val shops: ScrollState,
    val shop: ScrollState,
    val addSite: ScrollState,
)

/**
 * AccountView's `NavigationStack`: Settings, and the data page, Delivery updates, Add parcels by email, Assistants or
 * Import from shops pushed over it,
 * coming in from the trailing side as Settings goes a third of the way out to the leading one, and back the same way
 * from the bar's ‹, the system's back (whose gesture it follows) or a drag from the leading edge; under Reduce Motion
 * one fades into the other. What it asked going well closes the sheet (`finish()`), and the export, once written, goes
 * to the share sheet. For an account, it reads the forwarding address the server offers it as it opens, and again as
 * the reader comes back to the app (`.onChange(of: scenePhase)`), and Peek's address for assistants alongside as it
 * opens, as it reads which shops it may import from; a page goes back where its row went.
 */
@Composable
private fun AccountView(state: AccountHost, nav: SettingsNav, scrolls: SettingsScrolls) {
    val source = state.source
    val work = source.pageWork
    val working = work.working(SETTINGS_PAGE)
    val inboxWorking = work.working(ADD_BY_EMAIL_PAGE)
    val assistantsWorking by source.assistants.workingFlow.collectAsState()
    val chooser = LocalServerChooser.current
    val busy = working || inboxWorking || assistantsWorking || chooser?.switching == true
    val reduceMotion = PeekTheme.reduceMotion
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val session by source.session.collectAsState()
    val account = (session as? AuthenticationState.SignedIn)?.user?.id
    // Add parcels by email and Assistants show for every account at once: only the server's 404 for the account, where
    // it isn't set up for one of them, takes its row away.
    val inboxUnavailable by source.addByEmail.unavailableFlow.collectAsState()
    val inboxShown = account != null && inboxUnavailable != account
    val assistantsUnavailable by source.assistants.unavailableFlow.collectAsState()
    val assistantsShown = account != null && assistantsUnavailable != account
    // Import from shops is the account's, or the guest's on this phone.
    val shopOwner = remember(session) { session.shopOwner { source.shopGuest } }
    val shopImportOffer by source.shopImport.offerFlow.collectAsState()
    val shopImportOffered = shopOwner != null && shopImportOffer?.takeIf { it.account == shopOwner }?.value?.shops.orEmpty().any { it.offeredSites.isNotEmpty() }
    // A shop's page stands over Import from shops, which takes the back while it is there.
    val shopPushed = nav.shop.value != null
    // Read first, then the return's read again, which the read just begun makes wait. The assistants and the shops are
    // read alongside, as Settings opens only.
    LaunchedEffect(shopOwner) { shopOwner?.let { source.shopImport.read(it) } }
    LaunchedEffect(account) {
        if (account == null) return@LaunchedEffect
        launch { source.assistants.read(account) }
        source.addByEmail.read(account)
    }
    LifecycleEventEffect(Lifecycle.Event.ON_RESUME) { account?.let { scope.launch { source.addByEmail.readAgain(it) } } }
    val pushed = nav.pushed.value
    var drawn by remember { mutableStateOf(pushed) }
    if (pushed != null) drawn = pushed
    val push = remember { Animatable(if (pushed != null) 1f else 0f) }
    LaunchedEffect(pushed, reduceMotion) {
        push.animateTo(if (pushed != null) 1f else 0f, if (reduceMotion) Motion.easeOut(FADE_DURATION) else Motion.smooth(PUSH_DURATION))
        if (pushed == null) drawn = null
    }
    LaunchedEffect(Unit) {
        source.refreshNotificationState()
        // A guest's preset is the phone's own: there are no account preferences to read.
        if (!source.isGuest) source.loadNotificationPreferences()
    }
    val leaving = work.leaving[SETTINGS_PAGE]
    LaunchedEffect(leaving) {
        if (leaving == null) return@LaunchedEffect
        work.left(SETTINGS_PAGE)
        state.closeAccount()
    }
    val exported = work.exported(SETTINGS_PAGE)
    LaunchedEffect(exported) {
        if (exported == null) return@LaunchedEffect
        work.shared(SETTINGS_PAGE)
        shareExport(context, exported)
    }
    val rowFocus = remember { AccessibilityFocus() }
    val inboxFocus = remember { AccessibilityFocus() }
    val assistantsFocus = remember { AccessibilityFocus() }
    val shopImportFocus = remember { AccessibilityFocus() }
    val pop = {
        val from = nav.pushed.value
        nav.pushed.value = null
        nav.shop.value = null
        when (from) {
            PAGE_INBOX -> inboxFocus.request()
            PAGE_ASSISTANTS -> assistantsFocus.request()
            PAGE_SHOP_IMPORT -> {
                shopImportFocus.request()
                source.view("account")
            }
            else -> rowFocus.request()
        }
    }
    // A page goes with its row: Add parcels by email's and Assistants' as the account signs out or the server answers 404
    // for it, Import from shops' as its offer goes.
    LaunchedEffect(pushed, inboxShown) { if (pushed == PAGE_INBOX && !inboxShown) nav.pushed.value = null }
    LaunchedEffect(pushed, assistantsShown) { if (pushed == PAGE_ASSISTANTS && !assistantsShown) nav.pushed.value = null }
    LaunchedEffect(pushed, shopImportOffered) {
        if (pushed == PAGE_SHOP_IMPORT && !shopImportOffered) {
            nav.pushed.value = null
            nav.shop.value = null
        }
    }
    // A parcel's page asked to sign in to a site again, or Add for a shop: Import from shops opens, and begins it.
    val shopAsk = state.shopAsk
    LaunchedEffect(shopAsk, shopImportOffered) {
        if (shopAsk == null || !shopImportOffered || nav.pushed.value == PAGE_SHOP_IMPORT) return@LaunchedEffect
        source.view("shop-import")
        nav.pushed.value = PAGE_SHOP_IMPORT
    }
    // Add asked for the page of one of these rows: it opens as the row opens it, once the row shows, as for an account
    // just signed in. Where the server then answers 404, it goes with its row.
    val pageAsk = state.pageAsk
    LaunchedEffect(pageAsk, inboxShown, assistantsShown, shopImportOffered) {
        val page = pageAsk ?: return@LaunchedEffect
        val shown = when (page) {
            PAGE_INBOX -> inboxShown
            PAGE_ASSISTANTS -> assistantsShown
            PAGE_SHOP_IMPORT -> shopImportOffered
            else -> false
        }
        if (!shown) return@LaunchedEffect
        state.tookPageAsk()
        if (nav.pushed.value == page) return@LaunchedEffect
        if (page == PAGE_SHOP_IMPORT) source.view("shop-import")
        nav.shop.value = null
        nav.pushed.value = page
    }
    PredictiveBackHandler(enabled = pushed != null && !busy && !shopPushed) { progress ->
        try {
            progress.collect { if (!reduceMotion) push.snapTo(1f - it.progress) }
            pop()
        } catch (cancelled: CancellationException) {
            scope.launch { push.animateTo(1f, Motion.smooth(PUSH_DURATION)) }
            throw cancelled
        }
    }
    val shownPage by remember { derivedStateOf { push.value > 0f } }
    val covered by remember { derivedStateOf { push.value >= 1f } }
    Layout(
        content = {
            Box(
                Modifier
                    .graphicsLayer {
                        if (reduceMotion) alpha = 1f - push.value else translationX = -push.value * size.width * PUSH_PARALLAX
                    }
                    .then(if (covered) Modifier.clearAndSetSemantics {} else Modifier),
            ) {
                SettingsRootPage(
                    state, scrolls.root, working, rowFocus, inboxFocus, inboxShown, assistantsFocus, assistantsShown,
                    shopImportFocus, shopImportOffered,
                ) {
                    if (it == PAGE_SHOP_IMPORT) source.view("shop-import")
                    nav.pushed.value = it
                }
            }
            val page = drawn
            if (page != null && (pushed != null || shownPage)) {
                Box(
                    Modifier
                        .graphicsLayer { if (reduceMotion) alpha = push.value else translationX = (1f - push.value) * size.width }
                        .edgeSwipeBack(enabled = !busy && !shopPushed, push = push, onBack = pop),
                ) {
                    when (page) {
                        PAGE_DATA -> AccountDataPage(state, nav, scrolls.data, working, nav.serverFocus, onBack = pop)
                        PAGE_INBOX -> if (account != null) AddByEmailPage(state, account, scrolls.inbox, onBack = pop)
                        PAGE_ASSISTANTS -> if (account != null) AssistantsPage(state, account, scrolls.assistants, onBack = pop)
                        PAGE_SHOP_IMPORT -> if (shopOwner != null) ShopImportPages(state, shopOwner, nav, scrolls.shops, scrolls.shop, scrolls.addSite, onBack = pop)
                        else -> DeliveryUpdatesPage(state, scrolls.updates, onBack = pop)
                    }
                }
            }
        },
        modifier = Modifier.fillMaxSize().testTag(SETTINGS_SHEET).clipToBounds(),
    ) { measurables, constraints ->
        val placeables = measurables.map { it.measure(constraints) }
        layout(constraints.maxWidth, constraints.maxHeight) {
            // Under the page pushed once it is in, Settings is kept as it was, out of sight, and its semantics are
            // cleared above: Compose still hands TalkBack an unplaced layout's nodes.
            if (!covered) placeables[0].place(0, 0)
            placeables.getOrNull(1)?.place(0, 0)
        }
    }
    SettingsAlerts(state, nav)
}

/**
 * UIKit's interactive pop: a drag from the page's leading 20 takes it back toward the trailing side with the finger,
 * and it goes ([onBack]) where the release leaves it past half way or flicks it on, else it comes back.
 */
internal fun Modifier.edgeSwipeBack(enabled: Boolean, push: Animatable<Float, *>, onBack: () -> Unit): Modifier =
    if (!enabled) this else pointerInput(push) {
        val edge = EDGE_WIDTH.toPx()
        kotlinx.coroutines.coroutineScope {
            var tracking = false
            val tracker = VelocityTracker()
            detectHorizontalDragGestures(
                onDragStart = {
                    tracking = it.x <= edge
                    tracker.resetTracking()
                },
                onDragEnd = {
                    if (!tracking) return@detectHorizontalDragGestures
                    tracking = false
                    val speed = tracker.calculateVelocity().x
                    val gone = push.value < 0.5f || speed > FLICK.toPx()
                    launch {
                        if (gone) {
                            onBack()
                        } else {
                            push.animateTo(1f, Motion.smooth(PUSH_DURATION))
                        }
                    }
                },
                onDragCancel = {
                    if (!tracking) return@detectHorizontalDragGestures
                    tracking = false
                    launch { push.animateTo(1f, Motion.smooth(PUSH_DURATION)) }
                },
            ) { change, amount ->
                if (!tracking) return@detectHorizontalDragGestures
                change.consume()
                tracker.addPosition(change.uptimeMillis, change.position)
                launch { push.snapTo((push.value - amount / size.width).coerceIn(0f, 1f)) }
            }
        }
    }

/**
 * AccountView's `page`: "settings.title" as a large title under the bar, which goes under it as the page scrolls and
 * comes back as the bar's inline title, Close at the bar's leading end, off while the data page waits; then the
 * profile (the account, or the way to one), the deliveries' updates (without an account, only on a phone with pushes),
 * Add parcels by email ([inboxShown]) and Assistants ([assistantsShown]) for an account from the first frame, unless
 * the server answered 404 for it, and Import from shops where the server offers it a shop to read
 * ([shopImportOffered]), counted once as it shows, a group shown only with one of them, the
 * appearance, the language, the time format, the distance and weight units, the new-update dot, Peek AI and an
 * account's delivery postcode ([SettingsDeliveryPostcodeRow]), and the data's row over the site's, 24 apart and 24 in, 520 wide at most, on the app's ground. It loads the
 * notifications' state as it opens (`.task`).
 */
@Composable
private fun SettingsRootPage(
    state: AccountHost,
    scroll: ScrollState,
    working: Boolean,
    rowFocus: AccessibilityFocus,
    inboxFocus: AccessibilityFocus,
    inboxShown: Boolean,
    assistantsFocus: AccessibilityFocus,
    assistantsShown: Boolean,
    shopImportFocus: AccessibilityFocus,
    shopImportOffered: Boolean,
    onPush: (String) -> Unit,
) {
    val source = state.source
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val insets = LocalSheetInsets.current
    val density = LocalDensity.current
    val context = LocalContext.current
    val uriHandler = LocalUriHandler.current
    val haptics = rememberHaptics()
    val session by source.session.collectAsState()
    val registered by source.notificationsEnabledOnDevice.collectAsState()
    val enabledOnDevice = registered && (source.isDemo || !parcelsTurnedOff())
    val preferences by source.notificationPreferences.collectAsState()
    val deliveryEmail by source.deliveryEmail.collectAsState()
    val devicePreset by source.deviceAlertPreset.collectAsState()
    val markNewUpdates by source.markNewUpdates.collectAsState()
    val showPeekAi by source.showPeekAi.collectAsState()
    val appearance = appearanceSetting()
    val demo = source.isDemo
    val guest = source.isGuest
    val email = (session as? AuthenticationState.SignedIn)?.user?.email
    val shopImportLine = shopImportLine(state, session.shopOwner { source.shopGuest })
    val backdrop = rememberMaterialBackdrop()
    val barTop = insets.barTop + NAV_BAR_DROP
    val barHeight = barTop + BAR_ROW
    val large = with(density) { LARGE_TITLE.toPx() }
    val fade = with(density) { TITLE_FADE.toPx() }
    val title = localized("settings.title")
    val summary = when {
        // What the summary says is the pushes' preset, which a phone without them has none of.
        !source.pushAvailable -> null
        !enabledOnDevice -> localized("settings.off")
        // Without an account, the one chosen for every parcel on this phone.
        guest -> localized(NotificationPreset.withoutAccount(devicePreset).titleKey)
        else -> preferences?.let { localized(NotificationPreset.matching(it.enabledStages).titleKey) } ?: ""
    }
    Box(Modifier.fillMaxSize()) {
        Box(Modifier.fillMaxSize().materialBackdrop(backdrop).ground(colors.sheet)) {
            Column(Modifier.fillMaxSize().verticalScroll(scroll).padding(top = barHeight + NAV_BAR_FOOT, bottom = sheetBottomInset())) {
                Box(Modifier.fillMaxWidth().heightIn(min = LARGE_TITLE).padding(horizontal = insets.formSide), contentAlignment = Alignment.BottomStart) {
                    Text(
                        title, Modifier.padding(bottom = 8.dp).semantics { heading() },
                        color = colors.label, style = type.style(IosTextStyle.LargeTitle, FontWeight.Bold).sfLines(),
                    )
                }
                SettingsColumn {
                    if (session is AuthenticationState.SignedIn || demo) {
                        AccountRow(email, demo)
                    } else {
                        // Signing in happens over Settings, which a guest's parcels stay under.
                        SignInOffer {
                            if (session.unlockable) {
                                source.askToSignIn(UnlockReason.Account)
                            } else {
                                source.showSignIn()
                                state.closeAccount()
                            }
                        }
                    }
                    // Alerts are kept up to date by pushes, the F-Droid build's included; a phone without pushes keeps
                    // the row for the account's delivery email alone, where it has one. Without an account, the row
                    // needs pushes and a service to send them to the parcels followed here. Android has no Live
                    // Activities, the iPhone's row after them. The group shows only with a row in it.
                    val updates = (source.pushAvailable && (!guest || source.tracksWithoutAccount)) || (!guest && deliveryEmail != null)
                    if (updates || inboxShown || assistantsShown || shopImportOffered) {
                        SettingsGroup(localized("native.deliveries")) {
                            if (updates) {
                                SettingsButtonRow(
                                    localized("settings.deliveryUpdates"), SETTINGS_DELIVERY_UPDATES, { onPush(PAGE_UPDATES) },
                                    symbol = "bell", value = summary, chevron = true,
                                )
                            }
                            // From the first frame, before the read answers: the page waits for the address.
                            if (inboxShown) {
                                if (updates) SettingsDivider()
                                Box(Modifier.accessibilityFocus(inboxFocus)) {
                                    SettingsButtonRow(
                                        localized("inbox.row"), SETTINGS_ADD_BY_EMAIL, { onPush(PAGE_INBOX) },
                                        symbol = "envelope", chevron = true,
                                    )
                                }
                            }
                            // The same for Assistants, whose page waits for Peek's address for assistants.
                            if (assistantsShown) {
                                if (updates || inboxShown) SettingsDivider()
                                Box(Modifier.accessibilityFocus(assistantsFocus)) {
                                    SettingsButtonRow(
                                        localized("assistants.row"), SETTINGS_ASSISTANTS, { onPush(PAGE_ASSISTANTS) },
                                        symbol = "globe", chevron = true,
                                    )
                                }
                            }
                            // Only for an account, or a guest, the server lets import from a shop, which it may still call Beta.
                            if (shopImportOffered) {
                                LaunchedEffect(Unit) { source.action("shop-import-row-shown") }
                                if (updates || inboxShown || assistantsShown) SettingsDivider()
                                Box(Modifier.accessibilityFocus(shopImportFocus)) {
                                    SettingsButtonRow(
                                        localized("shopImport.title"), SETTINGS_SHOP_IMPORT, { onPush(PAGE_SHOP_IMPORT) },
                                        symbol = "storefront", detail = shopImportLine?.first, chevron = true,
                                        badge = localized("inbox.experimental"), warning = shopImportLine?.second == true,
                                    )
                                }
                            }
                        }
                    }
                    SettingsGroup(localized("settings.preferences")) {
                        SettingsAppearancePicker(appearance) { option ->
                            if (option != appearance) {
                                AppearanceStore.of(context).set(option)
                                haptics.selection()
                            }
                            source.action("appearance-change")
                        }
                        SettingsDivider()
                        SettingsLanguageRow()
                        SettingsDivider()
                        SettingsClockRow()
                        SettingsDivider()
                        SettingsDistanceRow()
                        SettingsDivider()
                        SettingsWeightRow()
                        // What swiping a card left does, on this phone: cards swipe everywhere on Android.
                        SettingsDivider()
                        SettingsSwipeActionRow(source)
                        SettingsDivider()
                        // The web's "Dot on updated parcels" (#72): the account's, kept with its notification preferences,
                        // or this phone's for a guest.
                        SettingsToggleRow(
                            markNewUpdates,
                            {
                                source.setMarkNewUpdates(it)
                                source.action(if (it) "new-updates-on" else "new-updates-off")
                            },
                            localized("settings.markNewUpdates"), SETTINGS_MARK_NEW_UPDATES,
                            detail = localized("settings.markNewUpdatesHint"),
                        )
                        // Peek AI's own estimates on cards, pages and widgets, kept the same way as the dot, its name after
                        // its sparkle in the ink, 12 grown with subheadline, as the iPhone's `SettingsPeekAiRow`; not on a
                        // server with no model, where it would switch nothing.
                        if (source.offersPeekAi) {
                            SettingsDivider()
                            SettingsToggleRow(
                                showPeekAi,
                                {
                                    source.setShowPeekAi(it)
                                    source.action(if (it) "peek-ai-on" else "peek-ai-off")
                                },
                                localized("peekAi.name"), SETTINGS_PEEK_AI,
                                detail = localized("settings.peekAiHint"),
                                leading = { PeekAiSparkle(colors.ink, type.scaled(12f, IosTextStyle.Subheadline).dp) },
                            )
                        }
                        // The postcode Peek gives carriers that need one: an account's once its preferences are read, and
                        // a guest's, which this phone keeps.
                        val signedIn = session is AuthenticationState.SignedIn && !demo && !guest
                        preferences?.takeIf { signedIn }?.let { loaded ->
                            SettingsDivider()
                            SettingsDeliveryPostcodeRow(source, loaded.deliveryPostcode)
                        }
                        if (guest && !demo) {
                            SettingsDivider()
                            SettingsDeliveryPostcodeRow(source, source.devicePostcode)
                        }
                    }
                    SettingsGroup {
                        Box(Modifier.accessibilityFocus(rowFocus)) {
                            SettingsButtonRow(accountTitle(source.isDemo, source.isGuest), SETTINGS_ACCOUNT_DATA, { onPush(PAGE_DATA) }, chevron = true)
                        }
                        SettingsDivider()
                        // The site's landing, which the app itself never shows, inside the app as the iPhone's
                        // SafariPage sheet ([SitePage]), the store's page for a review once Peek is listed there
                        // ([PlayListing]), and a mail to Peek under the version it would be about.
                        SettingsButtonRow(
                            localized("app.homePage"), SETTINGS_HOME_PAGE, { SitePage.open(context, source.homePageUrl, uriHandler) },
                            value = hostOf(source.homePageUrl), chevron = true,
                        )
                        SettingsDivider()
                        if (PlayListing.listed) {
                            SettingsButtonRow(
                                localized("settings.rate"), SETTINGS_RATE,
                                {
                                    source.action("review-link-open")
                                    PlayListing.open(context, uriHandler)
                                },
                                chevron = true,
                            )
                            SettingsDivider()
                        }
                        SettingsButtonRow(
                            localized("settings.sendFeedback"), SETTINGS_FEEDBACK,
                            { uriHandler.openUri(AppConfiguration.feedbackUrl(source.version)) },
                            detail = LocalLocalizer.current.text("settings.version", mapOf("version" to source.version)), chevron = true,
                        )
                    }
                }
            }
        }
        FormScrollEdge(barHeight) { scroll.value - large }
        ProvideDynamicTypeSize(DynamicTypeSize.Large) {
            InlineBar(
                title,
                leading = { BarButton(localized("common.close"), state::closeAccount, backdrop, FontWeight.Normal, !working, SETTINGS_CLOSE) },
                modifier = Modifier.padding(top = barTop),
                titleAlpha = { ((scroll.value - (large - fade)) / fade).coerceIn(0f, 1f) },
            )
        }
    }
}

/**
 * AccountView's `accountPage` (C-S41): who it is about, the guest's "native.guest.kept", the address or "app.demo", in
 * subheadline secondary, over `accountData`: the export and the privacy notice; the demo's reset, which asks first,
 * and its way out; a guest's forget all, which asks first; an account's sign out, then its delete, which asks for the
 * address first; and why what it asked failed, in subheadline red. Under it all but in the demo, Advanced › Server, with
 * the server in use, where the build offers another ([LocalServerChooser]). Its title is inline, a spinner at the bar's
 * trailing end while it waits, when nothing on it can be pressed.
 */
@Composable
private fun AccountDataPage(
    state: AccountHost,
    nav: SettingsNav,
    scroll: ScrollState,
    working: Boolean,
    serverFocus: AccessibilityFocus,
    onBack: () -> Unit,
) {
    val source = state.source
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val uriHandler = LocalUriHandler.current
    val work = source.pageWork
    val session by source.session.collectAsState()
    val parcels by source.parcels.collectAsState()
    val unlisted by source.unlistedDeviceParcels.collectAsState()
    val ordersHere by source.parcelOrders.deviceFlow.collectAsState()
    val demo = source.isDemo
    val guest = source.isGuest
    val email = (session as? AuthenticationState.SignedIn)?.user?.email
    val failure = work.failure(SETTINGS_PAGE)
    val run = { leaves: Boolean, job: suspend () -> Unit ->
        work.run(SETTINGS_PAGE, source.scope, source::errorMessage, if (leaves) emptyList() else null, job)
    }
    val ask = { alert: String ->
        if (alert == ALERT_DELETE) nav.confirmation.clearText()
        nav.alert.value = alert
    }
    PushedPage(
        accountTitle(demo, guest), scroll, backEnabled = !working, onBack = onBack,
        trailing = if (!working) null else {
            { GlassSurface(CapsuleShape, Modifier.size(BAR_ROW), backdrop = null, behind = colors.sheet) {
                ActivityIndicator(Modifier.align(Alignment.Center).testTag(SETTINGS_WORKING), size = REGULAR_SPINNER)
            } }
        },
        enabled = !working,
    ) {
        Text(
            if (guest) localized("native.guest.kept") else email ?: localized("app.demo"),
            color = colors.secondaryText, style = type.subheadline.sfLines(),
        )
        SettingsGroup(localized("settings.yourData")) {
            SettingsButtonRow(
                localized("account.export"), SETTINGS_EXPORT,
                { run(false) { work.export(SETTINGS_PAGE, source.exportAccount()) } },
                symbol = "square.and.arrow.up",
            )
            SettingsDivider()
            SettingsButtonRow(localized("account.privacy"), SETTINGS_PRIVACY, { uriHandler.openUri(source.privacyUrl) }, symbol = "hand.raised", chevron = true)
        }
        if (demo) {
            SettingsGroup(localized("app.demo")) {
                SettingsButtonRow(localized("native.resetDemo"), SETTINGS_RESET_DEMO, { ask(ALERT_RESET) }, chevron = true)
                SettingsDivider()
                SettingsButtonRow(localized("native.exitDemo"), SETTINGS_EXIT_DEMO, {
                    source.showWelcome()
                    state.closeAccount()
                })
            }
        } else if (guest) {
            // Parcels whose saved copy is lost and still to be read again are this phone's too, as are the orders kept
            // here: Forget all forgets them, as the web's does.
            if (parcels.isNotEmpty() || unlisted > 0 || ordersHere.isNotEmpty()) {
                SettingsGroup {
                    SettingsButtonRow(localized("door.recents.forgetAll"), SETTINGS_FORGET_ALL, { ask(ALERT_FORGET) })
                }
            }
        } else {
            SettingsGroup {
                SettingsButtonRow(localized("account.signOut"), SETTINGS_SIGN_OUT, { run(true) { source.signOut() } })
            }
            Text(
                localized("account.delete"),
                Modifier
                    .heightIn(min = 44.dp)
                    .testTag(SETTINGS_DELETE)
                    .button(interactionSource = null, indication = PlainPress, role = Role.Button) { ask(ALERT_DELETE) }
                    .padding(vertical = 13.dp),
                color = colors.warning, style = type.caption.sfLines(),
            )
        }
        if (failure != null) {
            Text(
                failure, Modifier.testTag(SETTINGS_ERROR).semantics { liveRegion = LiveRegionMode.Polite },
                color = colors.red, style = type.subheadline.sfLines(),
            )
        }
        // `serverGroup`: signed in, as a guest and signed out, but not in the demo.
        val chooser = LocalServerChooser.current
        if (!demo && chooser != null) {
            SettingsGroup(localized("server.advanced")) {
                Box(Modifier.accessibilityFocus(serverFocus)) {
                    SettingsButtonRow(
                        localized("server.title"), SETTINGS_SERVER, { nav.server.value = true },
                        value = chooser.name(), chevron = true,
                    )
                }
            }
        }
    }
}

/**
 * A page pushed in Settings' stack: [title] inline in the bar with the stack's ‹ at its leading end, read by TalkBack as
 * the page it goes back to, "Settings" or [backLabel], and [trailing], if any, at its trailing end; what it holds
 * scrolls under the bar as Settings' does, 24 apart and [padding] in (24 on every side unless given), 520 wide at most,
 * on the app's ground. While it isn't [enabled] (`.disabled(working)`) nothing on it takes a tap. A page that stands
 * alone in its sheet ([closes]) has the ✕ ([SettingsClose]) in the ‹'s place, as `.cancellationAction`.
 */
@Composable
internal fun PushedPage(
    title: String,
    scroll: ScrollState,
    backEnabled: Boolean,
    onBack: () -> Unit,
    trailing: (@Composable () -> Unit)? = null,
    enabled: Boolean = true,
    backLabel: String? = null,
    closes: Boolean = false,
    padding: PaddingValues = PaddingValues(24.dp),
    content: @Composable ColumnScope.() -> Unit,
) {
    val colors = PeekTheme.colors
    val insets = LocalSheetInsets.current
    val barTop = insets.barTop + NAV_BAR_DROP
    val barHeight = barTop + BAR_ROW
    val backdrop = rememberMaterialBackdrop()
    Box(Modifier.fillMaxSize()) {
        Box(Modifier.fillMaxSize().then(if (closes) Modifier.materialBackdrop(backdrop) else Modifier).ground(colors.sheet)) {
            Column(
                Modifier
                    .fillMaxSize()
                    .verticalScroll(scroll)
                    .padding(top = barHeight + NAV_BAR_FOOT, bottom = sheetBottomInset())
                    .then(if (enabled) Modifier else Modifier.semantics { disabled() }.pointerInput(Unit) { swallowTaps() }),
            ) {
                SettingsColumn(padding, content)
            }
        }
        FormScrollEdge(barHeight) { scroll.value.toFloat() }
        Box(Modifier.padding(top = barTop).fillMaxWidth().height(BAR_ROW)) {
            ProvideDynamicTypeSize(DynamicTypeSize.Large) {
                InlineBar(
                    title,
                    leading = {
                        if (closes) {
                            SettingsClose(backEnabled, onBack, localized("common.close"), backdrop)
                        } else {
                            SettingsBack(backEnabled, onBack, backLabel ?: localized("settings.title"))
                        }
                    },
                )
            }
            if (trailing != null) Box(Modifier.align(Alignment.CenterEnd).padding(end = insets.barSide)) { trailing() }
        }
    }
}

/** Takes every press on what it covers before what is under it can, as SwiftUI's `.disabled` keeps taps from it. */
private suspend fun androidx.compose.ui.input.pointer.PointerInputScope.swallowTaps() {
    awaitPointerEventScope {
        while (true) {
            val event = awaitPointerEvent(androidx.compose.ui.input.pointer.PointerEventPass.Initial)
            event.changes.forEach { it.consume() }
        }
    }
}

/**
 * The stack's ‹ on its glass circle. TalkBack reads it by the page it goes back to ([label]), as VoiceOver reads
 * UIKit's back button, and goes there as the page comes in. Off while the data page waits, as the back is: a
 * deliberate difference from the iPhone, whose back button still pops the page while AccountView's run goes on
 * (`.disabled(working)` covers the page, not the bar).
 */
@Composable
private fun SettingsBack(enabled: Boolean, onBack: () -> Unit, label: String) {
    val colors = PeekTheme.colors
    val focus = remember { AccessibilityFocus() }
    LaunchedEffect(Unit) { focus.request() }
    GlassSurface(CapsuleShape, Modifier.size(BAR_ROW), backdrop = null, behind = colors.sheet) {
        Box(
            Modifier
                .size(BAR_ROW)
                .testTag(SETTINGS_BACK)
                .accessibilityFocus(focus)
                .button(interactionSource = null, indication = PressStyle.tactile(0.94f), enabled = enabled, onClick = onBack)
                .semantics {
                    contentDescription = label
                    role = Role.Button
                },
            contentAlignment = Alignment.Center,
        ) {
            PeekSymbol(
                "chevron.left", font = PeekTheme.type.fixed(17f, FontWeight.SemiBold), scale = SymbolScale.Large,
                tint = if (enabled) colors.ink else colors.tertiaryLabel,
            )
        }
    }
}

/**
 * The ✕ of a page that stands alone in its sheet, as the iPhone's toolbar `Label("common.close", systemImage: "xmark")`
 * draws it: the xmark in the ink on a glass circle, as the stack's ‹ ([SettingsBack]), at the weight of the carrier
 * picker's ✕. TalkBack reads it as [label]. Off, in the tertiary grey, while the page works (`.disabled(switching)`).
 */
@Composable
private fun SettingsClose(enabled: Boolean, onClose: () -> Unit, label: String, backdrop: MaterialBackdrop) {
    val colors = PeekTheme.colors
    GlassSurface(CapsuleShape, Modifier.size(BAR_ROW), backdrop = backdrop, behind = colors.sheet) {
        Box(
            Modifier
                .size(BAR_ROW)
                .testTag(SERVER_CLOSE)
                .button(interactionSource = null, indication = PressStyle.tactile(0.94f), enabled = enabled, onClick = onClose)
                .semantics {
                    contentDescription = label
                    role = Role.Button
                },
            contentAlignment = Alignment.Center,
        ) {
            PeekSymbol(
                "xmark", font = PeekTheme.type.fixed(17f, FontWeight.Normal), scale = SymbolScale.Large,
                tint = if (enabled) colors.ink else colors.tertiaryLabel,
            )
        }
    }
}

/**
 * A page's ScrollView: what it holds 24 apart and [padding] in (24 unless given), 520 wide at most, in the middle
 * (`.frame(maxWidth: 520)`).
 */
@Composable
private fun SettingsColumn(padding: PaddingValues = PaddingValues(24.dp), content: @Composable ColumnScope.() -> Unit) {
    Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.TopCenter) {
        Column(
            Modifier.widthIn(max = 520.dp).fillMaxWidth().padding(padding),
            verticalArrangement = Arrangement.spacedBy(24.dp),
            content = content,
        )
    }
}

/**
 * AccountView's alerts over the sheet (C-S42): forget all, the demo's reset and the account's delete, the last with the
 * address to type, which Permanently delete waits for, as `cleaned` compares them, but in the demo, which asks for
 * none. Cancel and the back close them; their action runs as the data page's does, and the reset and the delete close
 * the sheet once done.
 */
@Composable
private fun SettingsAlerts(state: AccountHost, nav: SettingsNav) {
    val source = state.source
    val work = source.pageWork
    val localizer = LocalLocalizer.current
    val menus = LocalSheetMenus.current
    val kind = nav.alert.value
    val close = { nav.alert.value = null }
    val run = { leaves: Boolean, job: suspend () -> Unit ->
        close()
        work.run(SETTINGS_PAGE, source.scope, source::errorMessage, if (leaves) emptyList() else null, job)
    }
    DisposableEffect(menus, kind) {
        if (kind != null) {
            menus?.content = {
                when (kind) {
                    ALERT_FORGET -> SettingsAlert(
                        title = localizer.text(
                            "door.recents.forget.many",
                            mapOf(
                                "count" to source.parcels.value.size + source.unlistedDeviceParcels.value +
                                    source.parcelOrders.deviceFlow.value.size,
                            ),
                        ),
                        message = null,
                        action = localizer.text("door.recents.forget.yes"),
                        actionTag = SETTINGS_ALERT_ACTION,
                        destructive = true,
                        onCancel = close,
                    ) { run(false) { source.forgetDeviceParcels() } }
                    ALERT_RESET -> SettingsAlert(
                        title = localizer.text("native.resetDemoQuestion"),
                        message = localizer.text("native.resetDemoDescription"),
                        action = localizer.text("native.resetDemo"),
                        actionTag = SETTINGS_ALERT_ACTION,
                        onCancel = close,
                    ) { run(true) { source.resetDemoData() } }
                    else -> {
                        val demo = source.isDemo
                        val email = (source.session.value as? AuthenticationState.SignedIn)?.user?.email ?: ""
                        val typed = nav.confirmation.text.toString()
                        SettingsAlert(
                            title = localizer.text("account.deleteQuestion"),
                            message = localizer.text("account.deleteDescription"),
                            action = localizer.text("account.deletePermanent"),
                            actionTag = SETTINGS_ALERT_ACTION,
                            destructive = true,
                            actionEnabled = demo || typed.cleaned() == email.cleaned(),
                            field = if (demo) null else AlertField(localizer.text("account.typeToConfirm", mapOf("email" to email)), nav.confirmation),
                            onCancel = close,
                        ) { run(true) { source.deleteAccount(typed) } }
                    }
                }
            }
        }
        onDispose { if (kind != null) menus?.content = null }
    }
}

/** AccountView's `cleaned`: without the spaces and line ends around it, in lower case. */
private fun String.cleaned() = trim().lowercase()

/** The data page's title (`accountTitle`): the demo's, the phone's own parcels' or the account's. */
@Composable
private fun accountTitle(demo: Boolean, guest: Boolean) =
    localized(if (demo) "settings.demoData" else if (guest) "peek.onThisDevice" else "settings.accountData")

/** `homePageURL.host()`: the home page's host, as the row shows it. */
internal fun hostOf(url: String): String? = runCatching { java.net.URI(url).host }.getOrNull()

/**
 * `ActivityShareSheet(items: [exportURL])`: the export through the system's share sheet, read through the app's
 * FileProvider, which the chosen app may read. The file stays in the cache's exports, as iOS leaves its own in the
 * temporary folder, and the next export of the day takes its place.
 */
private fun shareExport(context: Context, file: File) {
    val uri = CacheExportFiles.uri(context, file)
    val send = Intent(Intent.ACTION_SEND)
        .setType("application/json")
        .putExtra(Intent.EXTRA_STREAM, uri)
        .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
    send.clipData = ClipData.newRawUri(file.name, uri)
    try {
        context.startActivity(Intent.createChooser(send, null).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION))
    } catch (_: ActivityNotFoundException) {
        // No app to take it: nothing opens, as an empty share sheet would offer nothing.
    }
}

/** The page AccountView's own run (`working`, `errorMessage`) is held for in the app's scope. */
internal val SETTINGS_PAGE: UUID = UUID.fromString("5e771465-0000-4000-8000-000000000001")

/** The page Delivery updates' own run is held for. */
internal val DELIVERY_UPDATES_PAGE: UUID = UUID.fromString("5e771465-0000-4000-8000-000000000002")

internal const val PAGE_DATA = "data"
internal const val PAGE_UPDATES = "deliveryUpdates"
internal const val PAGE_INBOX = "addByEmail"
internal const val PAGE_ASSISTANTS = "assistants"
internal const val PAGE_SHOP_IMPORT = "shopImport"
private const val ALERT_FORGET = "forget"
private const val ALERT_RESET = "reset"
private const val ALERT_DELETE = "delete"

internal const val PUSH_DURATION = 0.5
internal const val FADE_DURATION = 0.35
/** How far Settings goes out as a page comes in, of its width, as UIKit's push moves the page under. */
internal const val PUSH_PARALLAX = 0.3f
/**
 * A NavigationStack's bar in a sheet stands a point lower than a sheet's own bar row (`SheetInsets.barTop`), and what
 * scrolls under it starts 10 under the bar, as UIKit's navigation bar insets its scroll view.
 */
internal val NAV_BAR_DROP = 1.dp
internal val NAV_BAR_FOOT = 10.dp
/**
 * The iPad's form holds the stack's bar nearer its corner than a page sheet does (ipad-01): its row 10 from the top, its
 * items 10 from the side, the large title 16 in, and so what scrolls under it 10 higher.
 */
internal val FORM_BAR_TOP = 9.dp
internal val FORM_BAR_SIDE = 10.dp
internal val FORM_TITLE_SIDE = 16.dp
/** UIKit's large title's room under the bar, its words 8 over its foot. */
private val LARGE_TITLE = 52.dp
/** How far the scroll goes, once the large title is under the bar, while the inline title fades in. */
private val TITLE_FADE = 12.dp
private val EDGE_WIDTH = 20.dp
private val FLICK = 500.dp

/**
 * Settings' test tags, iOS's accessibility identifiers where it has them. Each is made from this one, so that the
 * search for copy keys in the sources (DeviceWordsTest) doesn't take them for copy, as iOS's generator skips
 * `.accessibilityIdentifier`.
 */
internal const val SETTINGS_SHEET = "settings"
internal const val SETTINGS_CLOSE = "$SETTINGS_SHEET.close"
internal const val SETTINGS_BACK = "$SETTINGS_SHEET.back"
internal const val SETTINGS_WORKING = "$SETTINGS_SHEET.working"
internal const val SETTINGS_DELIVERY_UPDATES = "$SETTINGS_SHEET.deliveryUpdates"
internal const val SETTINGS_ADD_BY_EMAIL = "$SETTINGS_SHEET.addByEmail"
internal const val SETTINGS_ASSISTANTS = "$SETTINGS_SHEET.assistants"
internal const val SETTINGS_SHOP_IMPORT = "$SETTINGS_SHEET.shopImport"
internal const val SETTINGS_MARK_NEW_UPDATES = "$SETTINGS_SHEET.markNewUpdates"
internal const val SETTINGS_PEEK_AI = "$SETTINGS_SHEET.peekAi"
internal const val SETTINGS_DELIVERY_POSTCODE = "$SETTINGS_SHEET.deliveryPostcode"
internal const val SETTINGS_DELIVERY_POSTCODE_COUNTRY = "$SETTINGS_DELIVERY_POSTCODE.country"
internal const val SETTINGS_DELIVERY_POSTCODE_FIELD = "$SETTINGS_DELIVERY_POSTCODE.field"
internal const val SETTINGS_DELIVERY_POSTCODE_SAVE = "$SETTINGS_DELIVERY_POSTCODE.save"
internal const val SETTINGS_DELIVERY_POSTCODE_FORGET = "$SETTINGS_DELIVERY_POSTCODE.forget"
internal const val SETTINGS_DELIVERY_POSTCODE_NOTE = "$SETTINGS_DELIVERY_POSTCODE.note"
internal const val SETTINGS_ACCOUNT_DATA = "$SETTINGS_SHEET.accountData"
internal const val SETTINGS_SERVER = "$SETTINGS_SHEET.server"
internal const val SETTINGS_HOME_PAGE = "$SETTINGS_SHEET.homePage"
internal const val SETTINGS_RATE = "$SETTINGS_SHEET.rate"
internal const val SETTINGS_FEEDBACK = "$SETTINGS_SHEET.feedback"
internal const val SETTINGS_EXPORT = "$SETTINGS_SHEET.export"
internal const val SETTINGS_PRIVACY = "$SETTINGS_SHEET.privacy"
internal const val SETTINGS_RESET_DEMO = "$SETTINGS_SHEET.resetDemo"
internal const val SETTINGS_EXIT_DEMO = "$SETTINGS_SHEET.exitDemo"
internal const val SETTINGS_FORGET_ALL = "$SETTINGS_SHEET.forgetAll"
internal const val SETTINGS_SIGN_OUT = "$SETTINGS_SHEET.signOut"
internal const val SETTINGS_DELETE = "$SETTINGS_SHEET.delete"
internal const val SETTINGS_ERROR = "$SETTINGS_SHEET.error"
internal const val SETTINGS_ALERT_ACTION = "$SETTINGS_SHEET.alert.action"
