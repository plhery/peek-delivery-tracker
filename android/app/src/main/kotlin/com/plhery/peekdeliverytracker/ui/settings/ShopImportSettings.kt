package com.plhery.peekdeliverytracker.ui.settings

import androidx.activity.compose.PredictiveBackHandler
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.layout.boundsInWindow
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.semantics.contentDescription
import com.plhery.peekdeliverytracker.core.CarrierVisualIdentity
import com.plhery.peekdeliverytracker.core.Localizer
import com.plhery.peekdeliverytracker.core.held
import com.plhery.peekdeliverytracker.core.orderStatus
import com.plhery.peekdeliverytracker.core.orders
import com.plhery.peekdeliverytracker.core.ordersOwner
import com.plhery.peekdeliverytracker.core.peekAiExpectedDay
import com.plhery.peekdeliverytracker.core.shopsListed
import com.plhery.peekdeliverytracker.ui.deliveries.orderIdentity
import com.plhery.peekdeliverytracker.ui.draw.CarrierFleetMark
import com.plhery.peekdeliverytracker.ui.draw.CarrierTruck
import com.plhery.peekdeliverytracker.ui.theme.shownCarrierIdentity
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.text.style.TextOverflow
import com.plhery.peekdeliverytracker.core.ShopConnection
import com.plhery.peekdeliverytracker.core.shopStanding
import com.plhery.peekdeliverytracker.ui.LocalNow
import com.plhery.peekdeliverytracker.ui.sheet.LocalSheetMenus
import com.plhery.peekdeliverytracker.ui.sheet.SheetMenu
import com.plhery.peekdeliverytracker.ui.theme.PressStyle
import java.time.Instant
import androidx.compose.animation.core.Animatable
import androidx.compose.foundation.ScrollState
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Stable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.derivedStateOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.listSaver
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.Layout
import androidx.compose.ui.platform.LocalUriHandler
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.plhery.peekdeliverytracker.core.AppLanguage
import com.plhery.peekdeliverytracker.core.ExperimentalPalette
import com.plhery.peekdeliverytracker.core.api.ShopImportResponse
import com.plhery.peekdeliverytracker.core.api.ShopImportRules
import com.plhery.peekdeliverytracker.core.api.ShopImportSite
import com.plhery.peekdeliverytracker.core.api.ShopReadResultRequest
import com.plhery.peekdeliverytracker.core.api.ShopReadResultRequestOutcome
import com.plhery.peekdeliverytracker.core.likelySite
import com.plhery.peekdeliverytracker.core.offeredSites
import com.plhery.peekdeliverytracker.core.openSites
import com.plhery.peekdeliverytracker.core.paused
import com.plhery.peekdeliverytracker.core.shopReaderScript
import com.plhery.peekdeliverytracker.core.shopSiteCountryName
import com.plhery.peekdeliverytracker.core.shopSitePickOrder
import com.plhery.peekdeliverytracker.ui.AccessibilityFocus
import com.plhery.peekdeliverytracker.ui.LocalLocalizer
import com.plhery.peekdeliverytracker.ui.accessibilityFocus
import com.plhery.peekdeliverytracker.ui.deliveries.PlainPress
import com.plhery.peekdeliverytracker.ui.deliveries.localized
import com.plhery.peekdeliverytracker.ui.draw.CapsuleShape
import com.plhery.peekdeliverytracker.ui.draw.ContinuousRoundedShape
import com.plhery.peekdeliverytracker.ui.draw.SmallPip
import com.plhery.peekdeliverytracker.ui.friends.ProminentButton
import com.plhery.peekdeliverytracker.ui.sheet.MenuOption
import com.plhery.peekdeliverytracker.ui.symbols.PeekSymbol
import com.plhery.peekdeliverytracker.ui.theme.IosTextStyle
import com.plhery.peekdeliverytracker.ui.theme.Motion
import com.plhery.peekdeliverytracker.ui.theme.PeekTheme
import com.plhery.peekdeliverytracker.ui.theme.button
import com.plhery.peekdeliverytracker.ui.theme.rememberHaptics
import com.plhery.peekdeliverytracker.ui.theme.sfLines
import java.util.UUID
import kotlin.coroutines.cancellation.CancellationException
import kotlinx.coroutines.launch

// Settings › Import from shops, which the server opens to some accounts only: the shops Peek reads orders from on this
// phone, a shop's page before the reader signs in to it, and once they have, the shop's own screen of its sites.

/** What Settings is asked to open Import from shops for, from outside it: a site's sign-in ([ShopSiteAsk]) or a shop's page ([ShopOpenAsk]). */
internal sealed interface ShopAsk

/**
 * What a parcel's page asks Import from shops for a site whose reading stopped: to sign in to it again, answer its check
 * ([checking]), or connect it again, as the site's own button in Settings does.
 */
internal data class ShopSiteAsk(val site: String, val checking: Boolean) : ShopAsk

/**
 * What Add asks Import from shops for the [shop] a number belongs to: the shop's page, to connect it, or its screen of
 * sites where one is connected here, as its row in the shops opens it.
 */
internal data class ShopOpenAsk(val shop: String) : ShopAsk

/** The page pushed over the shops: [rules]' screen of its sites once one is connected here ([sites]), else its page to connect. */
private data class ShopPage(val rules: ShopImportRules, val sites: Boolean)

/**
 * Import from shops for [account]: the shops page; over it the page of the shop the reader opens ([SettingsNav.shop]),
 * its screen of sites once one is connected on this device, else its page to connect one; and over that screen the
 * sites to add ([SettingsNav.addSite]), which also open by themselves once the read of a site connected for the first
 * time is over, while another open site isn't connected. Each comes in as a page does over Settings ([PagePush]), and
 * goes back where the server no longer offers the shop (to connect, a site of it). Read now reads the shop's sites one after another, a
 * read that finds nothing to add or added handing over to the next; a sign-in or check one stops at hands the rest back. The web data
 * of sites disconnected in an earlier run is deleted as the pages open.
 */
@Composable
internal fun ShopImportPages(
    state: AccountHost,
    account: UUID,
    nav: SettingsNav,
    shopsScroll: ScrollState,
    shopScroll: ScrollState,
    addSiteScroll: ScrollState,
    onBack: () -> Unit,
) {
    val source = state.source
    val localizer = LocalLocalizer.current
    val stored by source.shopImport.offerFlow.collectAsState()
    val offer = stored?.takeIf { it.account == account }?.value
    val connections by remember(account) { source.shopConnections.flow(account) }.collectAsState()
    LaunchedEffect(Unit) { source.shopConnections.deleted(source.shopPages.sweep(source.shopConnections.forgotten())) }
    val shopId = nav.shop.value
    val page = offer?.shops?.firstOrNull { it.shop == shopId && it.offeredSites.isNotEmpty() }?.let { rules ->
        when {
            connections.any { it.shop == rules.shop } -> ShopPage(rules, sites = true)
            rules.openSites.isNotEmpty() -> ShopPage(rules, sites = false)
            else -> null
        }
    }
    LaunchedEffect(shopId, page) { if (shopId != null && page == null) nav.shop.value = null }
    val adding = page?.takeIf { it.sites && nav.addSite.value }?.rules
    LaunchedEffect(nav.addSite.value, adding) { if (nav.addSite.value && adding == null) nav.addSite.value = false }
    val signIn = rememberSaveable(account, saver = ShopSignIn.Saver) { ShopSignIn() }
    var reading by remember(account) { mutableStateOf<ShopRead?>(null) }
    // The sites Read now reads after the one under way, of the same shop.
    val queue = remember(account) { mutableStateListOf<ShopImportSite>() }
    // [checked]: the reader has just answered the shop's check for it.
    val make = { rules: ShopImportRules, site: ShopImportSite, checked: Boolean ->
        source.shopImport.served(account, rules.shop)?.let { served ->
            ShopRead(rules, site, source.shopConnections.profile(account, site.site), served, source.shopReader, account, source.shopImports, source.shopAddPace, checked = checked)
        }
    }
    val read = { rules: ShopImportRules, sites: List<ShopImportSite>, checked: Boolean ->
        queue.clear()
        queue.addAll(sites.drop(1))
        reading = sites.firstOrNull()?.let { make(rules, it, checked) }
        if (reading == null) queue.clear()
    }
    // A site's row: the list its last read found on this device, shown again against what Peek holds now; a site with
    // none kept, or nothing in it, is read, and so is one whose last read can't offer a parcel deleted since.
    val openSite = { rules: ShopImportRules, site: ShopImportSite ->
        source.action("shop-import-site-open", reason = site.site)
        queue.clear()
        val kept = source.shopImports.kept(account, site.site)
        val misses = kept?.misses(source.shopLinesLeft(account, site.site).gone.keys, rules.name) == true
        val shown = kept?.takeIf { !misses }?.let { make(rules, site, false) }?.also { it.show(kept, source) }
        if (shown == null || shown.state == ShopReadState.Nothing) read(rules, listOf(site), false) else reading = shown
    }
    val next = {
        val going = reading
        reading = if (going != null && queue.isNotEmpty()) make(going.rules, queue.removeAt(0), false) else null
        if (reading == null) queue.clear()
    }
    // Signed in again, a site keeps its background reading as it was; one added takes the shop's.
    val signInTo = { rules: ShopImportRules, site: String, checking: Boolean ->
        val background = connections.any { it.site == site && it.background } ||
            connections.none { it.site == site } && connections.any { it.shop == rules.shop && it.background }
        signIn.open(rules.shop, site, background, checking)
    }
    // A parcel's page asked to sign in to its site again, answer its check or connect it: the shop's screen opens where
    // the site is connected here, and the sign-in begins as the site's own button begins it. Add asked for a shop: its
    // page opens, or its screen where a site of it is connected here, once the offer holds it.
    val asked = state.shopAsk
    LaunchedEffect(asked, offer) {
        when (val ask = asked ?: return@LaunchedEffect) {
            is ShopSiteAsk -> {
                val rules = offer?.shops?.firstOrNull { rules -> rules.sites.any { it.site == ask.site } } ?: return@LaunchedEffect
                state.tookShopAsk()
                val here = connections.firstOrNull { it.site == ask.site }
                if (connections.any { it.shop == rules.shop }) nav.shop.value = rules.shop
                signInTo(rules, ask.site, here?.let { it.state == ShopConnection.State.Check } ?: ask.checking)
            }
            is ShopOpenAsk -> {
                val rules = offer?.shops?.firstOrNull { it.shop == ask.shop && it.offeredSites.isNotEmpty() } ?: return@LaunchedEffect
                state.tookShopAsk()
                nav.shop.value = rules.shop
            }
        }
    }
    // The shop whose site a sign-in just connected for the first time: once its read is over, its other open sites are
    // offered while one isn't connected, so several sites' sign-ins follow one another.
    var offerSites by rememberSaveable(account) { mutableStateOf<String?>(null) }
    val frame = shopFrame(state, account, offer, nav, signIn) { rules, site, added, checked ->
        if (added) offerSites = rules.shop
        read(rules, listOf(site), checked)
    }
    LaunchedEffect(offerSites, reading, signIn.asked, page, connections) {
        val shop = offerSites ?: return@LaunchedEffect
        if (reading != null || signIn.asked != null) return@LaunchedEffect
        offerSites = null
        val shown = page?.takeIf { it.sites && it.rules.shop == shop } ?: return@LaunchedEffect
        if (shown.rules.openSites.any { open -> connections.none { it.site == open.site } }) nav.addSite.value = true
    }
    // Once a site of the shop on its screen has been read, and nothing else is under way, the reader is asked once on
    // this phone whether its sites may be read while the app is closed, counted as it shows ("shop-import-bg-shown", by
    // shop) and as they allow it ("shop-import-bg-allow").
    var askingBackground by remember(account) { mutableStateOf<String?>(null) }
    LaunchedEffect(page, reading, signIn.asked, nav.addSite.value, connections) {
        val shop = page?.takeIf { it.sites }?.rules?.shop ?: return@LaunchedEffect
        val sites = connections.filter { it.shop == shop }
        if (reading != null || signIn.asked != null || nav.addSite.value || askingBackground != null) return@LaunchedEffect
        if (sites.none { it.read != null } || sites.any { it.background } || source.shopConnections.askedBackground(account, shop)) return@LaunchedEffect
        source.shopConnections.askBackground(account, shop)
        source.action("shop-import-bg-shown", reason = shop)
        askingBackground = shop
    }
    val menus = LocalSheetMenus.current
    DisposableEffect(menus, askingBackground) {
        val shop = askingBackground
        if (shop != null) {
            menus?.content = {
                SettingsAlert(
                    title = localizer.text("shopImport.bg.title"),
                    message = localizer.text("shopImport.bg.text"),
                    action = localizer.text("shopImport.bg.allow"),
                    actionTag = SHOP_IMPORT_BACKGROUND_ALLOW,
                    cancel = localizer.text("shopImport.notNow"),
                    onCancel = { askingBackground = null },
                ) {
                    askingBackground = null
                    source.action("shop-import-bg-allow", reason = shop)
                    source.shopConnections.background(account, shop, true)
                }
            }
        }
        onDispose { if (shop != null) menus?.content = null }
    }
    val connectFocus = remember { AccessibilityFocus() }
    val addSiteFocus = remember { AccessibilityFocus() }
    val popShop = {
        nav.shop.value = null
        nav.addSite.value = false
        connectFocus.request()
    }
    val popAddSite = {
        nav.addSite.value = false
        addSiteFocus.request()
    }
    PagePush(
        page, onPop = popShop,
        under = {
            ShopsPage(
                state, offer, connections, shopsScroll, connectFocus, onBack,
                onOpen = { shop ->
                    // A shop connected on this device opens its screen; another its page, to connect it.
                    if (connections.none { it.shop == shop.shop }) source.action("shop-import-connect", reason = shop.shop)
                    nav.shop.value = shop.shop
                },
                onSignIn = { shop, trouble ->
                    source.action("shop-import-sign-in-again", reason = trouble.site)
                    signInTo(shop, trouble.site, trouble.state == ShopConnection.State.Check)
                },
            )
        },
    ) { shown ->
        if (shown.sites) {
            PagePush(
                adding, onPop = popAddSite,
                under = {
                    ShopSitesPage(
                        state, shown.rules, connections.filter { it.shop == shown.rules.shop }, shopScroll, addSiteFocus, onBack = popShop,
                        onOpen = { site -> openSite(shown.rules, site) },
                        onRead = { sites, all ->
                            source.action("shop-import-read-now", reason = if (all) shown.rules.shop else sites.firstOrNull()?.site)
                            read(shown.rules, sites, false)
                        },
                        onSignIn = { trouble ->
                            source.action("shop-import-sign-in-again", reason = trouble.site)
                            signInTo(shown.rules, trouble.site, trouble.state == ShopConnection.State.Check)
                        },
                        onAddSite = { nav.addSite.value = true },
                        onBackground = { on ->
                            source.action(if (on) "shop-import-bg-on" else "shop-import-bg-off", reason = shown.rules.shop)
                            source.shopConnections.background(account, shown.rules.shop, on)
                        },
                        onDisconnect = { sites, all ->
                            for (site in sites) {
                                val profile = source.shopConnections.profile(account, site)
                                source.shopConnections.disconnect(account, site)
                                source.shopImports.forget(account, site)
                                source.shopPages.forget(profile, shown.rules.sites.firstOrNull { it.site == site }?.hosts.orEmpty())
                                // The parcels the phone alone reads from it say their updates stopped, on every device.
                                source.scope.launch {
                                    try {
                                        source.shopImportClient.result(ShopReadResultRequest(site, ShopReadResultRequestOutcome.Disconnected))
                                    } catch (error: CancellationException) {
                                        throw error
                                    } catch (_: Exception) {
                                    }
                                }
                            }
                            source.action("shop-import-disconnect", reason = if (all) shown.rules.shop else sites.firstOrNull())
                            state.announce(localizer.text("shopImport.disconnected"))
                            if (source.shopConnections.connections(account).none { it.shop == shown.rules.shop }) popShop()
                        },
                    )
                },
            ) { rules ->
                ShopAddSitePage(state, rules, connections.filter { it.shop == rules.shop }, addSiteScroll, onBack = popAddSite) { site ->
                    source.action("shop-import-sign-in", reason = site.site)
                    val trouble = connections.firstOrNull { it.site == site.site }
                    signInTo(rules, site.site, trouble?.state == ShopConnection.State.Check)
                }
            }
        } else {
            ShopConnectPage(shown.rules, shopScroll, onBack = popShop) { site ->
                source.action("shop-import-sign-in", reason = site)
                // A shop's first site connects without reading in the background: the reader is asked once it has been read.
                signIn.open(shown.rules.shop, site, background = false)
            }
        }
    }
    ShopSignInCover(frame, source.shopPages, onClose = signIn::close)
    ShopReading(
        state, account, reading, again = { rules, site -> reading = make(rules, site, false) },
        hasNext = { queue.isNotEmpty() },
        signInAgain = { going, checking ->
            queue.clear()
            signInTo(going.rules, going.site.site, checking)
        },
        onNext = next,
        onClose = {
            queue.clear()
            reading = null
        },
    )
}

/**
 * [under], and over it the page [pushed] gives ([over]), coming in from the trailing side as [under] goes a third of
 * the way out to the leading one, and back from its ‹, the system's back (whose gesture it follows) or a drag from the
 * leading edge, each calling [onPop]; under Reduce Motion one fades into the other. The page keeps what it showed on
 * its way out. [under] is hidden from TalkBack while covered.
 */
@Composable
private fun <T : Any> PagePush(pushed: T?, onPop: () -> Unit, under: @Composable () -> Unit, over: @Composable (T) -> Unit) {
    val reduceMotion = PeekTheme.reduceMotion
    val scope = rememberCoroutineScope()
    var drawn by remember { mutableStateOf(pushed) }
    if (pushed != null) drawn = pushed
    val push = remember { Animatable(if (pushed != null) 1f else 0f) }
    val up = pushed != null
    LaunchedEffect(up, reduceMotion) {
        push.animateTo(if (up) 1f else 0f, if (reduceMotion) Motion.easeOut(FADE_DURATION) else Motion.smooth(PUSH_DURATION))
        if (!up) drawn = null
    }
    PredictiveBackHandler(enabled = up) { progress ->
        try {
            progress.collect { if (!reduceMotion) push.snapTo(1f - it.progress) }
            onPop()
        } catch (cancelled: CancellationException) {
            scope.launch { push.animateTo(1f, Motion.smooth(PUSH_DURATION)) }
            throw cancelled
        }
    }
    val shown by remember { derivedStateOf { push.value > 0f } }
    val covered by remember { derivedStateOf { push.value >= 1f } }
    Layout(
        content = {
            Box(
                Modifier
                    .graphicsLayer {
                        if (reduceMotion) alpha = 1f - push.value else translationX = -push.value * size.width * PUSH_PARALLAX
                    }
                    .then(if (covered) Modifier.clearAndSetSemantics {} else Modifier),
            ) { under() }
            val page = drawn
            if (page != null && (up || shown)) {
                Box(
                    Modifier
                        .graphicsLayer { if (reduceMotion) alpha = push.value else translationX = (1f - push.value) * size.width }
                        .edgeSwipeBack(enabled = true, push = push, onBack = onPop),
                ) { over(page) }
            }
        },
        modifier = Modifier.fillMaxSize().clipToBounds(),
    ) { measurables, constraints ->
        val placeables = measurables.map { it.measure(constraints) }
        layout(constraints.maxWidth, constraints.maxHeight) {
            if (!covered) placeables[0].place(0, 0)
            placeables.getOrNull(1)?.place(0, 0)
        }
    }
}

/**
 * The read [read] under way, over the whole window: run as it starts, against what [account] holds, its outcome sent
 * to the server once it ends and kept for the site on this device; a sign-in or check page hands over to the sign-in
 * frame, which reads again once the reader is back in. The delivered packages come into its list after it shows
 * ([ShopRead.rest]), while the reader keeps it open. A list shown again from the site's last read
 * ([ShopRead.fromKept]) runs nothing. The pick list counts each time it shows, a list shown again included
 * ("shop-import-pick-shown", by site), and so does the list of a read that added lines by itself, which stops on it
 * with a success haptic until its Done goes on to the next site Read now reads ([onNext]). Add adds what is ticked
 * ("shop-import-add", by site), and the screen goes on to the next site once all of it is in, or says why a line
 * couldn't be. A read that finds nothing to add, or whose lines were all in Peek already, its delivered packages
 * included, goes on to the next site where there is one ([hasNext]), and says so on the last.
 */
@Composable
private fun ShopReading(
    state: AccountHost,
    account: UUID,
    read: ShopRead?,
    again: (ShopImportRules, ShopImportSite) -> Unit,
    hasNext: () -> Boolean,
    signInAgain: (ShopRead, Boolean) -> Unit,
    onNext: () -> Unit,
    onClose: () -> Unit,
) {
    val source = state.source
    val haptics = rememberHaptics()
    if (read != null) {
        LaunchedEffect(read) {
            if (read.fromKept) return@LaunchedEffect
            source.shopReadEnded(account, read, read.run(source))
            if (read.rest() && read.state is ShopReadState.AllInPeek && read.automatic.isEmpty() && hasNext()) onNext()
        }
        val ended = read.state
        // The list counts once: the delivered packages come into it as their pages are read.
        val listed = ended is ShopReadState.Picking || ended is ShopReadState.AllInPeek && read.automatic.isNotEmpty()
        LaunchedEffect(read, listed) {
            if (!listed) return@LaunchedEffect
            source.action("shop-import-pick-shown", reason = read.site.site)
            if (read.automatic.isNotEmpty()) haptics.success()
        }
        LaunchedEffect(read, ended) {
            if (listed) source.shopFinds.shown(source, account, read)
            when (ended) {
                is ShopReadState.AllInPeek -> if (!listed && !read.hasRest && hasNext()) onNext()
                ShopReadState.Nothing -> if (hasNext()) onNext()
                ShopReadState.SignedOut, ShopReadState.Check -> {
                    onClose()
                    signInAgain(read, ended == ShopReadState.Check)
                }
                else -> Unit
            }
        }
    }
    ShopReadCover(
        read, source,
        onAdd = { going, list ->
            source.action("shop-import-add", reason = going.site.site)
            source.scope.launch {
                val (_, failure) = going.add(source, list)
                if (failure == null) {
                    haptics.success()
                    onNext()
                } else {
                    going.failure = source.errorMessage(failure)
                }
            }
        },
        onAgain = { going -> again(going.rules, going.site) },
        onClose = onClose,
        // A read that added lines goes on to the next site, as one whose lines were all in Peek does at once.
        onDone = { going -> if (going.automatic.isNotEmpty()) onNext() else onClose() },
    )
}

/**
 * The frame of the sign-in [signIn] asks for, made from the rules the server offers, while it offers the site; the
 * sign-in ends where it no longer does. The orders reached connect the site on this device, by account, with whether
 * Peek may read it while the app is closed; it counts once ("shop-import-connected", by site), the frame closes, the
 * sites to add go back to the shop's screen, which the page to connect becomes, TalkBack hears "Connected", and the
 * site is read ([read], with whether the site wasn't connected on this device before, and whether the reader answered its
 * check in the frame).
 */
@Composable
private fun shopFrame(
    state: AccountHost,
    account: UUID,
    offer: ShopImportResponse?,
    nav: SettingsNav,
    signIn: ShopSignIn,
    read: (ShopImportRules, ShopImportSite, added: Boolean, checked: Boolean) -> Unit,
): ShopFrame? {
    val source = state.source
    val localizer = LocalLocalizer.current
    val haptics = rememberHaptics()
    val links = LocalUriHandler.current
    val ask = signIn.asked
    val rules = ask?.let { offer?.shops?.firstOrNull { shop -> shop.shop == it.shop } }
    val site = ask?.let { rules?.openSites?.firstOrNull { open -> open.site == it.site } }
    LaunchedEffect(ask, offer, site) { if (ask != null && offer != null && site == null) signIn.close() }
    val scope = rememberCoroutineScope()
    if (ask == null || rules == null || site == null) return null
    return remember(account, ask) {
        ShopFrame(
            rules, site, source.shopConnections.profile(account, site.site), checking = ask.checking,
            script = source.shopImport.served(account, rules.shop)?.let { shopReaderScript(source.shopReader, it, site.site) },
            scope = scope,
            count = { event, spot -> source.action(event, reason = site.site, spot = spot) },
            open = { links.openUri(it) },
            connected = { checked ->
                val added = source.shopConnections.connections(account).none { it.site == site.site }
                source.shopConnections.connected(account, rules.shop, site.site, ask.background)
                source.action("shop-import-connected", reason = site.site)
                haptics.success()
                state.announce(localizer.text("shopImport.connected"))
                signIn.close()
                nav.addSite.value = false
                read(rules, site, added, checked)
            },
        )
    }
}

/**
 * Which shop's site the reader asked to sign in to, whether Peek may read it while the app is closed, and whether a
 * read ran into a check there ([checking]).
 */
private data class ShopSignInAsk(val shop: String, val site: String, val background: Boolean, val checking: Boolean = false)

/** The sign-in the reader asked for, until it ends: kept through a window made again. */
@Stable
private class ShopSignIn(asked: ShopSignInAsk? = null) {
    var asked by mutableStateOf(asked)
        private set

    fun open(shop: String, site: String, background: Boolean, checking: Boolean = false) {
        asked = ShopSignInAsk(shop, site, background, checking)
    }

    fun close() {
        asked = null
    }

    companion object {
        val Saver = listSaver<ShopSignIn, Any>(
            save = { sign -> sign.asked?.let { listOf(it.shop, it.site, it.background, it.checking) }.orEmpty() },
            restore = { saved ->
                if (saved.size == 4) {
                    ShopSignIn(ShopSignInAsk(saved[0] as String, saved[1] as String, saved[2] as Boolean, saved[3] as Boolean))
                } else {
                    ShopSignIn()
                }
            },
        )
    }
}

/**
 * The shops page: the shops the server offers, each drawn as a parcel card draws it (its truck and name in its colours),
 * those with a site connected on this device first under Connected, each saying how many parcels and orders its screen
 * lists under In Peek and
 * when it was last read ("3 in Peek · read 12 min ago"), or, in orange, the first site that signed the reader out or
 * asks a check, with Sign in or Open, its own button ([onSignIn]); a tap on the row opens the shop's screen ([onOpen]).
 * Then the others under More shops (Shops where none is connected), each with a quiet Connect, or paused while Peek
 * fixes how it reads them. TalkBack reads each shop as one row, its name and what it does.
 */
@Composable
private fun ShopsPage(
    state: AccountHost,
    offer: ShopImportResponse?,
    connections: List<ShopConnection>,
    scroll: ScrollState,
    connectFocus: AccessibilityFocus,
    onBack: () -> Unit,
    onOpen: (ShopImportRules) -> Unit,
    onSignIn: (ShopImportRules, ShopConnection) -> Unit,
) {
    val localizer = LocalLocalizer.current
    val now = LocalNow.current()
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val parcels by state.source.parcels.collectAsState()
    val shownOrders by state.source.parcelOrders.shownFlow.collectAsState()
    val session by state.source.session.collectAsState()
    val orders = shownOrders.orders(session.ordersOwner)
    val listed = shopsListed(offer?.shops.orEmpty().filter { it.offeredSites.isNotEmpty() }, connections)
    PushedPage(localized("shopImport.title"), scroll, backEnabled = true, onBack = onBack) {
        if (listed.connected.isNotEmpty()) {
            SettingsGroup(localized("shopImport.connected")) {
                listed.connected.forEachIndexed { index, shop ->
                    if (index > 0) SettingsDivider()
                    val standing = shopStanding(connections.filter { it.shop == shop.shop }) ?: return@forEachIndexed
                    val trouble = standing.trouble?.takeIf { !shop.paused }
                    val read = standing.read
                    val detail = when {
                        shop.paused -> localized("shopImport.pausedLine")
                        trouble == null && read != null -> localizer.text(
                            "shopImport.rowInPeek",
                            mapOf("count" to shop.held(parcels, orders).let { it.parcels.size + it.orders.size }, "age" to localizer.relativeTime(Instant.ofEpochMilli(read).toString(), now)),
                        )
                        else -> null
                    }
                    Box(Modifier.accessibilityFocus(connectFocus)) {
                        ShopRow(
                            shop, detail = detail, warning = trouble?.let { shopTroubleLine(localizer, it) }, endsInWords = trouble != null,
                            onClick = { onOpen(shop) },
                        ) {
                            if (trouble != null) {
                                TroublePill(trouble, shopImportShopSignInTag(shop.shop)) { onSignIn(shop, trouble) }
                            } else {
                                PeekSymbol("chevron.right", font = type.fixed(10f, FontWeight.Light), tint = colors.secondaryText)
                            }
                        }
                    }
                }
            }
        }
        if (listed.more.isNotEmpty()) {
            SettingsGroup(localized(if (listed.connected.isEmpty()) "shopImport.shops" else "shopImport.moreShops")) {
                listed.more.forEachIndexed { index, shop ->
                    if (index > 0) SettingsDivider()
                    if (shop.paused) {
                        ShopRow(shop, detail = localized("shopImport.pausedLine"), endsInWords = true) {
                            Text(localized("shopImport.paused"), color = colors.secondaryText, style = type.caption.sfLines())
                        }
                    } else {
                        Box(Modifier.accessibilityFocus(connectFocus)) {
                            ShopRow(shop, endsInWords = true, onClick = { onOpen(shop) }) {
                                Pill(localized("shopImport.connect"), fill = colors.sheet, ink = colors.ink)
                            }
                        }
                    }
                }
            }
        }
    }
}

/**
 * A shop's row: its truck in its colours and its name in subheadline semibold in its brand colour, as a parcel card
 * draws the shop ([CarrierVisualIdentity.platform], the neutral truck for a shop the brand doesn't know), the [detail]
 * under it in caption secondary and the [warning] under that in the warning's orange, and [trailing] at the end; 15 in
 * and 54 tall at least. Where it ends in words ([endsInWords]), they stand under the shop's at the accessibility sizes.
 * With [onClick] the whole row is one button, which TalkBack reads as the name and what the trailing words say, but for
 * a button of their own.
 */
@Composable
private fun ShopRow(
    shop: ShopImportRules,
    detail: String? = null,
    warning: String? = null,
    endsInWords: Boolean = false,
    onClick: (() -> Unit)? = null,
    trailing: @Composable () -> Unit,
) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val identity = CarrierVisualIdentity.platform(shop.shop, shop.name)
    val under = endsInWords && PeekTheme.dynamicTypeSize.isAccessibilitySize
    Row(
        Modifier
            .fillMaxWidth()
            .testTag(shopImportShopTag(shop.shop))
            .then(if (onClick != null) Modifier.button(interactionSource = null, indication = PlainPress, role = Role.Button, onClick = onClick) else Modifier)
            .semantics(mergeDescendants = true) {}
            .heightIn(min = ROW_HEIGHT)
            .padding(ROW_PADDING),
        horizontalArrangement = Arrangement.spacedBy(12.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        CarrierTruck(identity)
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
            Text(shop.name, color = colors.resolve(identity.brand), style = type.style(IosTextStyle.Subheadline, FontWeight.SemiBold).sfLines())
            if (detail != null) Text(detail, color = colors.secondaryText, style = type.caption.sfLines())
            if (warning != null) Text(warning, color = colors.resolve(ExperimentalPalette.pickup), style = type.caption.sfLines())
            if (under) Box(Modifier.padding(top = 6.dp)) { trailing() }
        }
        if (!under) trailing()
    }
}

/** Sign in for a site that signed the reader out, Open for one that asks a check: its words in the warning's orange on peach. */
@Composable
private fun TroublePill(trouble: ShopConnection, tag: String, onClick: () -> Unit) {
    val colors = PeekTheme.colors
    Box(
        Modifier
            .testTag(tag)
            .button(interactionSource = null, indication = PressStyle.tactile(0.94f), role = Role.Button, onClick = onClick),
    ) {
        Pill(
            localized(if (trouble.state == ShopConnection.State.Check) "shopImport.open" else "shopImport.signIn"),
            fill = colors.resolve(ExperimentalPalette.pickupSurface), ink = colors.resolve(ExperimentalPalette.pickup),
        )
    }
}

/**
 * The second line of Settings' Import from shops row for [account]: the first site in trouble, in the warning's orange
 * ("amazon.de signed you out"), else when a shop was last read ("Amazon · read 12 min ago"); with whether it is the
 * warning. None before a first read, nor for a shop the server no longer offers.
 */
@Composable
internal fun shopImportLine(state: AccountHost, account: UUID?): Pair<String, Boolean>? {
    if (account == null) return null
    val source = state.source
    val localizer = LocalLocalizer.current
    val now = LocalNow.current()
    val stored by source.shopImport.offerFlow.collectAsState()
    val connections by remember(account) { source.shopConnections.flow(account) }.collectAsState()
    val shops = stored?.takeIf { it.account == account }?.value?.shops.orEmpty().filter { it.offeredSites.isNotEmpty() }
    val standings = shops.mapNotNull { rules -> shopStanding(connections.filter { it.shop == rules.shop })?.let { rules to it } }
    standings.firstNotNullOfOrNull { it.second.trouble }?.let { return shopTroubleLine(localizer, it) to true }
    val (rules, read) = standings.mapNotNull { (rules, standing) -> standing.read?.let { rules to it } }.maxByOrNull { it.second } ?: return null
    return localizer.text("shopImport.rowRead", mapOf("shop" to rules.name, "age" to localizer.relativeTime(Instant.ofEpochMilli(read).toString(), now))) to false
}

/** "amazon.de signed you out", or "amazon.de: confirm it's you". */
internal fun shopTroubleLine(localizer: Localizer, trouble: ShopConnection): String =
    localizer.text(if (trouble.state == ShopConnection.State.Check) "shopImport.confirmSite" else "shopImport.rowSignedOut", mapOf("site" to trouble.site))

/**
 * A row of two texts, [gap] apart and in its middle, that stand under each other at the accessibility sizes, [gapUnder]
 * apart, so none breaks inside a word. [content] gives its first the `room` left.
 */
@Composable
internal fun BesideOrUnder(modifier: Modifier = Modifier, gap: Dp, gapUnder: Dp, content: @Composable (room: Modifier) -> Unit) {
    if (PeekTheme.dynamicTypeSize.isAccessibilitySize) {
        Column(modifier, verticalArrangement = Arrangement.spacedBy(gapUnder)) { content(Modifier.fillMaxWidth()) }
    } else {
        Row(modifier, horizontalArrangement = Arrangement.spacedBy(gap), verticalAlignment = Alignment.CenterVertically) { content(Modifier.weight(1f)) }
    }
}

/** A capsule of words in footnote semibold, after [symbol] where there is one: [ink] on [fill]. */
@Composable
private fun Pill(text: String, fill: Color, ink: Color, symbol: String? = null) {
    val type = PeekTheme.type
    val style = type.style(IosTextStyle.Footnote, FontWeight.SemiBold)
    Row(
        Modifier
            .background(fill, CapsuleShape)
            .padding(horizontal = 14.dp, vertical = 7.dp),
        horizontalArrangement = Arrangement.spacedBy(5.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        if (symbol != null) PeekSymbol(symbol, font = type.fixed(12f, FontWeight.SemiBold), tint = ink)
        Text(text, color = ink, style = style.sfLines(), maxLines = 1)
    }
}

/**
 * A shop's page before the reader signs in, its name in the bar: Pip and "Peek finds your {{shop}} parcels" in title
 * bold; the two promises, each after its symbol (new orders show up by themselves, the password stays with the shop);
 * where the shop has several open sites, the one to sign in to as a menu, each with its country's name ("amazon.de ·
 * Germany"), the reader's country first and the others by name, that of the reader's country picked (else the first,
 * which a shop of one open site signs in to); then "Continue to {{shop}}".
 */
@Composable
private fun ShopConnectPage(rules: ShopImportRules, scroll: ScrollState, onBack: () -> Unit, onContinue: (site: String) -> Unit) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val localizer = LocalLocalizer.current
    val language = localizer.language
    val shop = mapOf("shop" to rules.name)
    val open = remember(rules, language) { shopSitePickOrder(rules.openSites, language) }
    val likely = remember(rules) { rules.likelySite() }
    var chosen by rememberSaveable(rules.shop) { mutableStateOf(likely?.site) }
    val site = open.firstOrNull { it.site == chosen } ?: likely
    PushedPage(rules.name, scroll, backEnabled = true, onBack = onBack, backLabel = localized("shopImport.title")) {
        Row(horizontalArrangement = Arrangement.spacedBy(16.dp), verticalAlignment = Alignment.CenterVertically) {
            SmallPip(Modifier.width(64.dp))
            Text(
                localizer.text("shopImport.shop.title", shop), Modifier.weight(1f).semantics { heading() },
                color = colors.label, style = type.style(IosTextStyle.Title, FontWeight.Bold).sfLines(),
            )
        }
        Column {
            Promise("shippingbox", localized("shopImport.promiseFind"))
            SettingsDivider()
            Promise("lock", localizer.text("shopImport.promisePassword", shop))
        }
        // A shop of one open site has no site to pick.
        if (site != null && open.size > 1) {
            SettingsGroup {
                SettingsPickerRow(
                    localizer.text("shopImport.site", shop), site.site, open.map { MenuOption(shopSiteName(it.site, language)) }, open.indexOf(site),
                    SHOP_IMPORT_SITE, SHOP_IMPORT_SITE_PICKER, spoken = site.site,
                ) { chosen = open[it].site }
            }
        }
        ProminentButton(localizer.text("shopImport.continue", shop), tag = SHOP_IMPORT_CONTINUE, enabled = site != null) {
            site?.let { onContinue(it.site) }
        }
    }
}

/** A promise: its symbol in 17 light in the secondary grey, 20 wide, 14 from its words in subheadline; 12 above and below. */
@Composable
private fun Promise(symbol: String, text: String) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    Row(
        Modifier.fillMaxWidth().padding(vertical = 12.dp).semantics(mergeDescendants = true) {},
        horizontalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        Box(Modifier.width(20.dp), contentAlignment = Alignment.TopCenter) {
            PeekSymbol(symbol, font = type.fixed(17f, FontWeight.Light), tint = colors.secondaryText)
        }
        Text(text, Modifier.weight(1f), color = colors.ink, style = type.subheadline.sfLines())
    }
}

/**
 * A shop's screen once a site of it is connected on this device, counted as it shows ("shop-import-shop-shown", by
 * shop): a card in the shop's colours ([ShopCard]) with Read now, which reads the sites open to reading, those in
 * trouble last ([onRead], all of them); then its parcels in Peek neither delivered nor archived and its orders waiting
 * for it ([held]), each a row that opens its page ("shop-import-shop-parcel-open", by shop), the group hidden while it
 * has none; then its sites, each with when it was last read or its
 * trouble in orange with Sign in or Open ([onSignIn]), and a ··· menu of Read now and Disconnect; a tap on a site not
 * paused opens what it found ([onOpen]); Add another {{shop}} site, while an open one isn't connected ([onAddSite]); and
 * Disconnect {{shop}}. A disconnection asks first
 * ("Disconnect amazon.fr? Parcels you added stay."), then goes to [onDisconnect], with whether it was every site.
 */
@Composable
private fun ShopSitesPage(
    state: AccountHost,
    rules: ShopImportRules,
    connections: List<ShopConnection>,
    scroll: ScrollState,
    addSiteFocus: AccessibilityFocus,
    onBack: () -> Unit,
    onOpen: (ShopImportSite) -> Unit,
    onRead: (sites: List<ShopImportSite>, all: Boolean) -> Unit,
    onSignIn: (ShopConnection) -> Unit,
    onAddSite: () -> Unit,
    onDisconnect: (sites: List<String>, all: Boolean) -> Unit,
    onBackground: (Boolean) -> Unit,
) {
    val source = state.source
    val localizer = LocalLocalizer.current
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val menus = LocalSheetMenus.current
    val now = LocalNow.current()
    LaunchedEffect(Unit) { source.action("shop-import-shop-shown", reason = rules.shop) }
    val parcels by source.parcels.collectAsState()
    val shownOrders by source.parcelOrders.shownFlow.collectAsState()
    val session by source.session.collectAsState()
    val orders = shownOrders.orders(session.ordersOwner)
    val held = remember(rules, parcels, orders) { rules.held(parcels, orders) }
    // A day Peek AI doubts takes its "?", as on the widget.
    val showPeekAi by source.showPeekAi.collectAsState()
    val open = rules.openSites
    val readable = connections.sortedBy { it.troubled }.mapNotNull { connection -> open.firstOrNull { it.site == connection.site } }
    // The site the reader asked to disconnect, or every one ([ALL_SITES]), until they answer.
    var asking by rememberSaveable { mutableStateOf<String?>(null) }
    val sites by rememberUpdatedState(connections.map { it.site })
    val disconnect by rememberUpdatedState(onDisconnect)
    DisposableEffect(menus, asking) {
        val site = asking
        if (site != null) {
            menus?.content = {
                SettingsAlert(
                    title = localizer.text("shopImport.disconnect.ask", mapOf("site" to if (site == ALL_SITES) rules.name else site)),
                    message = localizer.text("shopImport.disconnect.line"),
                    action = localizer.text("shopImport.disconnect"),
                    actionTag = SHOP_IMPORT_DISCONNECT_CONFIRM,
                    destructive = true,
                    onCancel = { asking = null },
                ) {
                    asking = null
                    if (site == ALL_SITES) disconnect(sites, true) else disconnect(listOf(site), false)
                }
            }
        }
        onDispose { if (site != null) menus?.content = null }
    }
    PushedPage(rules.name, scroll, backEnabled = true, onBack = onBack, backLabel = localized("shopImport.title")) {
        ShopCard(rules, connections, now, readable.isNotEmpty()) { onRead(readable, true) }
        if (!held.isEmpty) {
            val openHeld = { id: UUID ->
                source.action("shop-import-shop-parcel-open", reason = rules.shop)
                state.openShopParcel(id)
            }
            Box(Modifier.testTag(SHOP_IMPORT_IN_PEEK)) {
                SettingsGroup(localized("shopImport.inPeekHeader")) {
                    held.parcels.forEachIndexed { index, parcel ->
                        if (index > 0) SettingsDivider()
                        HeldRow(
                            parcel.id, parcel.label.ifEmpty { localizer.text("common.parcel") },
                            shownCarrierIdentity(parcel, localizer, localizer.language) ?: CarrierVisualIdentity.none(""),
                            listOfNotNull(localizer.parcelStatus(parcel, now), localizer.peekAiExpectedDay(parcel, showPeekAi, now)).joinToString(" · "),
                        ) { openHeld(parcel.id) }
                    }
                    held.orders.forEachIndexed { index, order ->
                        if (index > 0 || held.parcels.isNotEmpty()) SettingsDivider()
                        HeldRow(order.id, order.label, orderIdentity(order, localizer.text("order.mark")), localizer.orderStatus(order)) { openHeld(order.id) }
                    }
                }
            }
        }
        SettingsGroup(localized("shopImport.sites")) {
            connections.forEachIndexed { index, connection ->
                if (index > 0) SettingsDivider()
                val site = open.firstOrNull { it.site == connection.site }
                SiteRow(
                    connection, paused = site == null, now = now,
                    onSignIn = { onSignIn(connection) },
                    onOpen = site?.let { { onOpen(it) } },
                    onRead = site?.let { { onRead(listOf(it), false) } },
                    onDisconnect = { asking = connection.site },
                )
            }
            if (open.any { site -> connections.none { it.site == site.site } }) {
                if (connections.isNotEmpty()) SettingsDivider()
                Box(Modifier.accessibilityFocus(addSiteFocus)) {
                    SettingsButtonRow(localizer.text("shopImport.addSite", mapOf("shop" to rules.name)), SHOP_IMPORT_ADD_SITE, onAddSite, symbol = "plus", chevron = true)
                }
            }
        }
        SettingsGroup {
            SettingsToggleRow(
                connections.any { it.background }, onBackground, localized("shopImport.bg.toggle"), SHOP_IMPORT_BACKGROUND,
                detail = localized("shopImport.bg.detail"),
            )
        }
        SettingsGroup {
            Text(
                localizer.text("shopImport.disconnectAll", mapOf("shop" to rules.name)),
                Modifier
                    .fillMaxWidth()
                    .testTag(SHOP_IMPORT_DISCONNECT_ALL)
                    .button(interactionSource = null, indication = PlainPress, role = Role.Button) { asking = ALL_SITES }
                    .heightIn(min = ROW_HEIGHT)
                    .padding(ROW_PADDING),
                color = colors.red, style = type.subheadline.sfLines(),
            )
        }
    }
}

/**
 * The shop's card on its screen, in its colours (those of its truck, [CarrierVisualIdentity.platform]), 16 in: its truck
 * and name, and how it stands in a pill at the end ([shopScreenStanding]: Connected in the success's green; signed out,
 * confirm it's you or paused in the warning's orange); "Each new order is added automatically." in title3 bold; then
 * when a site was last read and Read now, underlined, a button of its own ([onRead]), dimmed while no site is open to
 * reading ([readable]).
 */
@Composable
private fun ShopCard(rules: ShopImportRules, connections: List<ShopConnection>, now: Instant, readable: Boolean, onRead: () -> Unit) {
    val localizer = LocalLocalizer.current
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val identity = CarrierVisualIdentity.platform(rules.shop, rules.name)
    val (standing, warning) = shopScreenStanding(rules, connections)
    val read = connections.mapNotNull { it.read }.maxOrNull()
    val ink = colors.resolve(identity.ink)
    val stacked = PeekTheme.dynamicTypeSize.isAccessibilitySize
    Column(
        Modifier
            .fillMaxWidth()
            .background(colors.resolve(identity.surface), ContinuousRoundedShape(20.dp))
            .padding(start = 16.dp, end = 16.dp, top = 16.dp, bottom = 4.dp),
    ) {
        BesideOrUnder(Modifier.fillMaxWidth().semantics(mergeDescendants = true) {}, gap = 12.dp, gapUnder = 10.dp) { room ->
            Box(room) { CarrierFleetMark(identity) }
            Box(Modifier.testTag(SHOP_IMPORT_STANDING)) {
                Pill(
                    localized(standing),
                    fill = colors.resolve(if (warning) ExperimentalPalette.pickupSurface else ExperimentalPalette.deliveredSurface),
                    ink = colors.resolve(if (warning) ExperimentalPalette.pickup else ExperimentalPalette.delivered),
                    symbol = if (warning) null else "checkmark",
                )
            }
        }
        Text(
            localized("shopImport.promiseFind"), Modifier.padding(top = 10.dp).semantics { heading() },
            color = colors.label, style = type.style(IosTextStyle.Title3, FontWeight.Bold).sfLines(),
        )
        BesideOrUnder(gap = 6.dp, gapUnder = 0.dp) {
            if (read != null) {
                Text(
                    localizer.text("shopImport.read", mapOf("age" to localizer.relativeTime(Instant.ofEpochMilli(read).toString(), now))),
                    Modifier.padding(top = if (stacked) 10.dp else 0.dp), color = ink, style = type.subheadline.sfLines(),
                )
                if (!stacked) Text("·", Modifier.clearAndSetSemantics {}, color = ink, style = type.subheadline.sfLines())
            }
            Box(
                Modifier
                    .testTag(SHOP_IMPORT_READ_NOW)
                    .alpha(if (readable) 1f else 0.5f)
                    .button(interactionSource = null, indication = PlainPress, enabled = readable, role = Role.Button, onClick = onRead)
                    .heightIn(min = 44.dp),
                contentAlignment = Alignment.CenterStart,
            ) {
                Text(
                    localized("shopImport.readNow"), color = colors.label,
                    style = type.subheadline.sfLines().copy(textDecoration = TextDecoration.Underline), maxLines = 1,
                )
            }
        }
    }
}

/**
 * How a shop stands on its screen, the key of its words and whether it is the warning: its first open site in trouble
 * (signed out, or confirm it's you), else paused where none of its sites is open, else connected.
 */
private fun shopScreenStanding(rules: ShopImportRules, connections: List<ShopConnection>): Pair<String, Boolean> {
    val open = rules.openSites.map { it.site }.toSet()
    val reachable = connections.filter { it.site in open }
    val trouble = reachable.firstOrNull { it.troubled }
    return when {
        trouble != null -> (if (trouble.state == ShopConnection.State.Check) "shopImport.confirm" else "shopImport.signedOut") to true
        reachable.isEmpty() -> "shopImport.paused" to true
        else -> "shopImport.connected" to false
    }
}

/**
 * A parcel or order of the shop's screen: its carrier's truck ([identity]), its [name] in subheadline semibold over its
 * [status] in caption, and a chevron; one button ([onOpen]), which TalkBack reads as the name and status.
 */
@Composable
private fun HeldRow(id: UUID, name: String, identity: CarrierVisualIdentity, status: String, onOpen: () -> Unit) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    Row(
        Modifier
            .fillMaxWidth()
            .testTag(shopImportHeldTag(id))
            .button(interactionSource = null, indication = PlainPress, role = Role.Button, onClick = onOpen)
            .semantics(mergeDescendants = true) {}
            .heightIn(min = ROW_HEIGHT)
            .padding(horizontal = ROW_PADDING, vertical = 10.dp),
        horizontalArrangement = Arrangement.spacedBy(12.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        CarrierTruck(identity)
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
            Text(name, color = colors.ink, style = type.style(IosTextStyle.Subheadline, FontWeight.SemiBold).sfLines(), maxLines = 2, overflow = TextOverflow.Ellipsis)
            Text(status, color = colors.secondaryText, style = type.caption.sfLines())
        }
        PeekSymbol("chevron.right", font = type.fixed(10f, FontWeight.Light), tint = colors.secondaryText)
    }
}

/**
 * A site of the shop's screen: its domain in subheadline, and under it in caption when it was last read ("Read 12 min
 * ago"), that it is paused while Peek fixes it ([paused]), or its trouble in the warning's orange ("Signed out",
 * "Confirm it's you") with Sign in or Open ([onSignIn]) beside it; then its ···, which opens the menu of Read now (none
 * while paused) and Disconnect {{site}}, in red. Its domain and line are one button, but while paused, which opens what
 * the site's last read found ([onOpen]). TalkBack reads the row as one, then the buttons.
 */
@Composable
private fun SiteRow(
    connection: ShopConnection,
    paused: Boolean,
    now: Instant,
    onSignIn: () -> Unit,
    onOpen: (() -> Unit)?,
    onRead: (() -> Unit)?,
    onDisconnect: () -> Unit,
) {
    val localizer = LocalLocalizer.current
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val menus = LocalSheetMenus.current
    var button by remember { mutableStateOf(Rect.Zero) }
    val returnFocus = remember { AccessibilityFocus() }
    val read = connection.read
    val (line, trouble) = when {
        paused -> localizer.text("shopImport.pausedLine") to false
        connection.state == ShopConnection.State.SignedOut -> localizer.text("shopImport.signedOut") to true
        connection.state == ShopConnection.State.Check -> localizer.text("shopImport.confirm") to true
        read != null -> localizer.text("shopImport.read", mapOf("age" to localizer.relativeTime(Instant.ofEpochMilli(read).toString(), now))) to false
        else -> localizer.text("shopImport.connected") to false
    }
    val options = listOfNotNull(
        onRead?.let { MenuOption(localizer.text("shopImport.readNow"), SHOP_IMPORT_SITE_READ) },
        MenuOption(localizer.text("shopImport.disconnectSite", mapOf("site" to connection.site)), SHOP_IMPORT_SITE_DISCONNECT, startsSection = true, destructive = true),
    )
    val open = {
        menus?.content = {
            SheetMenu(
                options, selected = -1, row = button, trailing = button.right,
                onClose = {
                    menus.content = null
                    returnFocus.request()
                },
                behind = colors.raised,
            ) { index ->
                if (onRead != null && index == 0) onRead() else onDisconnect()
            }
        }
    }
    Row(
        Modifier
            .fillMaxWidth()
            .testTag(shopImportSiteTag(connection.site))
            .heightIn(min = ROW_HEIGHT)
            .padding(start = ROW_PADDING, top = 8.dp, bottom = 8.dp, end = 4.dp),
        horizontalArrangement = Arrangement.spacedBy(8.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        BesideOrUnder(Modifier.weight(1f), gap = 8.dp, gapUnder = 8.dp) { room ->
            Column(
                room
                    .heightIn(min = 38.dp)
                    .then(
                        if (onOpen != null) {
                            Modifier
                                .testTag(shopImportSiteOpenTag(connection.site))
                                .button(interactionSource = null, indication = PlainPress, role = Role.Button, onClick = onOpen)
                        } else {
                            Modifier
                        },
                    )
                    .semantics(mergeDescendants = true) {},
                verticalArrangement = Arrangement.spacedBy(2.dp, Alignment.CenterVertically),
            ) {
                Text(connection.site, color = colors.ink, style = type.subheadline.sfLines())
                Text(line, color = if (trouble) colors.resolve(ExperimentalPalette.pickup) else colors.secondaryText, style = type.caption.sfLines())
            }
            if (trouble && !paused) TroublePill(connection, shopImportSiteSignInTag(connection.site), onSignIn)
        }
        val label = localizer.text("shopImport.siteMenu", mapOf("site" to connection.site))
        Box(
            Modifier
                .size(44.dp)
                .onGloballyPositioned { button = it.boundsInWindow() }
                .accessibilityFocus(returnFocus)
                .testTag(shopImportSiteMenuTag(connection.site))
                .button(interactionSource = null, indication = PlainPress, role = Role.Button, onClick = open)
                .semantics { contentDescription = label },
            contentAlignment = Alignment.Center,
        ) {
            PeekSymbol("ellipsis", font = type.fixed(17f, FontWeight.SemiBold), tint = colors.secondaryText)
        }
    }
}

/**
 * The shop's sites to add, counted as it shows ("shop-import-sites-shown", by shop): "Each site has its own sign-in."
 * over the sites open to connecting, each over its country's name: the reader's own first (those connected here, then
 * the one of their country), then the others by their country's name. One connected is greyed with Connected, one in
 * trouble has its trouble in orange and a chevron, as one not connected yet has: a tap opens the sign-in frame on it
 * ([onPick]).
 */
@Composable
private fun ShopAddSitePage(
    state: AccountHost,
    rules: ShopImportRules,
    connections: List<ShopConnection>,
    scroll: ScrollState,
    onBack: () -> Unit,
    onPick: (ShopImportSite) -> Unit,
) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val localizer = LocalLocalizer.current
    val language = localizer.language
    val ordered = remember(rules, language) { shopSitePickOrder(rules.openSites, language) }
    val sites = ordered.partition { site -> connections.any { it.site == site.site } }.let { (own, others) -> own + others }
    LaunchedEffect(Unit) { state.source.action("shop-import-sites-shown", reason = rules.shop) }
    PushedPage(localizer.text("shopImport.addSite", mapOf("shop" to rules.name)), scroll, backEnabled = true, onBack = onBack, backLabel = rules.name) {
        Text(localized("shopImport.addSite.line"), Modifier.padding(start = 2.dp), color = colors.secondaryText, style = type.subheadline.sfLines())
        SettingsGroup {
            sites.forEachIndexed { index, site ->
                if (index > 0) SettingsDivider()
                val connection = connections.firstOrNull { it.site == site.site }
                val connected = connection != null && !connection.troubled
                Row(
                    Modifier
                        .fillMaxWidth()
                        .testTag(shopImportAddSiteTag(site.site))
                        .then(
                            if (connected) Modifier else Modifier.button(interactionSource = null, indication = PlainPress, role = Role.Button) { onPick(site) },
                        )
                        .semantics(mergeDescendants = true) {}
                        .heightIn(min = ROW_HEIGHT)
                        .padding(ROW_PADDING),
                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    BesideOrUnder(Modifier.weight(1f), gap = 10.dp, gapUnder = 6.dp) { room ->
                        Column(room, verticalArrangement = Arrangement.spacedBy(2.dp)) {
                            Text(site.site, color = if (connected) colors.secondaryText else colors.ink, style = type.subheadline.sfLines())
                            shopSiteCountryName(site.site, language)?.let { Text(it, color = colors.secondaryText, style = type.caption.sfLines()) }
                        }
                        when {
                            connected -> Pill(
                                localized("shopImport.connected"), symbol = "checkmark",
                                fill = colors.resolve(ExperimentalPalette.deliveredSurface), ink = colors.resolve(ExperimentalPalette.delivered),
                            )
                            connection != null -> Text(
                                localized(if (connection.state == ShopConnection.State.Check) "shopImport.confirm" else "shopImport.signedOut"),
                                color = colors.resolve(ExperimentalPalette.pickup), style = type.caption.sfLines(),
                            )
                        }
                    }
                    if (!connected) PeekSymbol("chevron.right", font = type.fixed(10f, FontWeight.Light), tint = colors.secondaryText)
                }
            }
        }
    }
}

/** A shop's row on the shops page, whether Peek reads it or not yet. */
internal fun shopImportShopTag(shop: String) = "$SHOP_IMPORT_SHOPS.$shop"

/** A connected shop's Sign in or Open on the shops page. */
internal fun shopImportShopSignInTag(shop: String) = "${shopImportShopTag(shop)}.signIn"

/** A site's row on the shop's screen, its Sign in or Open, and its ···. */
internal fun shopImportSiteTag(site: String) = "$SHOP_IMPORT_SITES.$site"
internal fun shopImportSiteSignInTag(site: String) = "${shopImportSiteTag(site)}.signIn"
internal fun shopImportSiteMenuTag(site: String) = "${shopImportSiteTag(site)}.menu"
internal fun shopImportSiteOpenTag(site: String) = "${shopImportSiteTag(site)}.open"

/** A parcel's or order's row under In Peek on the shop's screen. */
internal fun shopImportHeldTag(id: UUID) = "$SHOP_IMPORT_IN_PEEK.$id"

/** A site's row on the page of sites to add. */
internal fun shopImportAddSiteTag(site: String) = "$SHOP_IMPORT_ADD_SITE.$site"

/** "amazon.de · Germany", in [language]. */
private fun shopSiteName(site: String, language: AppLanguage) = shopSiteCountryName(site, language)?.let { "$site · $it" } ?: site

/** What the shop's screen asks to disconnect for every site. */
private const val ALL_SITES = "*"

// Made from Settings' own tag, as its others are (SETTINGS_SHEET).
internal const val SHOP_IMPORT_SHOPS = "$SETTINGS_SHEET.shops"
internal const val SHOP_IMPORT_CONNECT = "$SETTINGS_SHEET.shopConnect"
internal const val SHOP_IMPORT_SITE = "$SHOP_IMPORT_CONNECT.site"
internal const val SHOP_IMPORT_SITE_PICKER = "$SHOP_IMPORT_CONNECT.sitePicker"
internal const val SHOP_IMPORT_CONTINUE = "$SHOP_IMPORT_CONNECT.continue"
internal const val SHOP_IMPORT_SITES = "$SETTINGS_SHEET.shopSites"
internal const val SHOP_IMPORT_READ_NOW = "$SHOP_IMPORT_SITES.readNow"
internal const val SHOP_IMPORT_STANDING = "$SHOP_IMPORT_SITES.standing"
internal const val SHOP_IMPORT_IN_PEEK = "$SHOP_IMPORT_SITES.inPeek"
internal const val SHOP_IMPORT_ADD_SITE = "$SHOP_IMPORT_SITES.add"
internal const val SHOP_IMPORT_DISCONNECT_ALL = "$SHOP_IMPORT_SITES.disconnectAll"
internal const val SHOP_IMPORT_BACKGROUND = "$SHOP_IMPORT_SITES.background"
internal const val SHOP_IMPORT_BACKGROUND_ALLOW = "$SHOP_IMPORT_SITES.background.allow"
internal const val SHOP_IMPORT_DISCONNECT_CONFIRM = "$SHOP_IMPORT_SITES.disconnect"
internal const val SHOP_IMPORT_SITE_READ = "$SHOP_IMPORT_SITES.menu.read"
internal const val SHOP_IMPORT_SITE_DISCONNECT = "$SHOP_IMPORT_SITES.menu.disconnect"
