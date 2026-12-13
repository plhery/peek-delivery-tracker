package com.plhery.peekdeliverytracker.ui.settings

import androidx.activity.compose.PredictiveBackHandler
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
import androidx.compose.ui.semantics.toggleableState
import androidx.compose.ui.state.ToggleableState
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.plhery.peekdeliverytracker.core.ExperimentalPalette
import com.plhery.peekdeliverytracker.core.ShopImportWishes
import com.plhery.peekdeliverytracker.core.api.ShopImportResponse
import com.plhery.peekdeliverytracker.core.api.ShopImportRules
import com.plhery.peekdeliverytracker.core.api.ShopImportSite
import com.plhery.peekdeliverytracker.core.likelySite
import com.plhery.peekdeliverytracker.core.offeredSites
import com.plhery.peekdeliverytracker.core.openSites
import com.plhery.peekdeliverytracker.core.paused
import com.plhery.peekdeliverytracker.core.shopNumber
import com.plhery.peekdeliverytracker.core.shopProfile
import com.plhery.peekdeliverytracker.ui.AccessibilityFocus
import com.plhery.peekdeliverytracker.ui.LocalLocalizer
import com.plhery.peekdeliverytracker.ui.accessibilityFocus
import com.plhery.peekdeliverytracker.ui.deliveries.PlainPress
import com.plhery.peekdeliverytracker.ui.deliveries.localized
import com.plhery.peekdeliverytracker.ui.draw.CapsuleShape
import com.plhery.peekdeliverytracker.ui.draw.ContinuousRoundedShape
import com.plhery.peekdeliverytracker.ui.draw.SmallPip
import com.plhery.peekdeliverytracker.ui.draw.stroke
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
// phone, and a shop's page before the reader signs in to it.

/**
 * Import from shops for [account]: the shops page, and the page of the shop the reader connects ([SettingsNav.shop])
 * pushed over it as a page is over Settings, coming in from the trailing side, and back from its ‹, the system's back
 * (whose gesture it follows) or a drag from the leading edge; under Reduce Motion one fades into the other. The shop's
 * page goes back where the server no longer offers a site of it to connect.
 */
@Composable
internal fun ShopImportPages(
    state: AccountHost,
    account: UUID,
    nav: SettingsNav,
    shopsScroll: ScrollState,
    shopScroll: ScrollState,
    onBack: () -> Unit,
) {
    val source = state.source
    val stored by source.shopImport.offerFlow.collectAsState()
    val offer = stored?.takeIf { it.account == account }?.value
    val shopId = nav.shop.value
    val connecting = offer?.shops?.firstOrNull { it.shop == shopId && it.openSites.isNotEmpty() }
    LaunchedEffect(shopId, connecting) { if (shopId != null && connecting == null) nav.shop.value = null }
    val connections by remember(account) { source.shopConnections.flow(account) }.collectAsState()
    val signIn = rememberSaveable(account, saver = ShopSignIn.Saver) { ShopSignIn() }
    var reading by remember(account) { mutableStateOf<ShopRead?>(null) }
    val read = { rules: ShopImportRules, site: ShopImportSite ->
        val served = source.shopImport.served(account, rules.shop)
        if (served != null) reading = ShopRead(rules, site, shopProfile(account, site.site), served, source.shopReader)
    }
    val frame = shopFrame(state, account, offer, nav, signIn, read)
    val reduceMotion = PeekTheme.reduceMotion
    val scope = rememberCoroutineScope()
    var drawn by remember { mutableStateOf(connecting) }
    if (connecting != null) drawn = connecting
    val push = remember { Animatable(if (connecting != null) 1f else 0f) }
    val pushed = connecting != null
    LaunchedEffect(pushed, reduceMotion) {
        push.animateTo(if (pushed) 1f else 0f, if (reduceMotion) Motion.easeOut(FADE_DURATION) else Motion.smooth(PUSH_DURATION))
        if (!pushed) drawn = null
    }
    val connectFocus = remember { AccessibilityFocus() }
    val pop = {
        nav.shop.value = null
        connectFocus.request()
    }
    PredictiveBackHandler(enabled = pushed) { progress ->
        try {
            progress.collect { if (!reduceMotion) push.snapTo(1f - it.progress) }
            pop()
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
            ) {
                ShopsPage(state, offer, connections.map { it.shop }.toSet(), shopsScroll, connectFocus, onBack) { shop ->
                    // A shop connected on this device reads its site again; another pushes its page, to connect it.
                    val connected = connections.firstNotNullOfOrNull { connection ->
                        shop.openSites.firstOrNull { it.site == connection.site && connection.shop == shop.shop }
                    }
                    if (connected != null) {
                        read(shop, connected)
                    } else {
                        source.action("shop-import-connect", reason = shop.shop)
                        nav.shop.value = shop.shop
                    }
                }
            }
            val page = drawn
            if (page != null && (pushed || shown)) {
                Box(
                    Modifier
                        .graphicsLayer { if (reduceMotion) alpha = push.value else translationX = (1f - push.value) * size.width }
                        .edgeSwipeBack(enabled = true, push = push, onBack = pop),
                ) {
                    ShopConnectPage(page, shopScroll, onBack = pop) { site, background ->
                        source.action("shop-import-sign-in", reason = site)
                        signIn.open(page.shop, site, background)
                    }
                }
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
    ShopSignInCover(frame, source.shopPages, onClose = signIn::close)
    ShopReading(
        state, reading, read,
        signInAgain = { going, checking ->
            // Signed in again, the connection keeps its background reading as it was.
            val background = connections.any { it.shop == going.rules.shop && it.site == going.site.site && it.background }
            signIn.open(going.rules.shop, going.site.site, background, checking)
        },
        onClose = { reading = null },
    )
}

/**
 * The read [read] under way, over the whole window: run as it starts, with the numbers in Peek already, its outcome
 * sent to the server once it ends; a sign-in or check page hands over to the sign-in frame, which reads again once the
 * reader is back in. The pick list shows once a read ("shop-import-pick-shown", by site); Add adds what is ticked
 * ("shop-import-add", by site), and the screen closes once all of it is in, or says why a line couldn't be.
 */
@Composable
private fun ShopReading(
    state: AccountHost,
    read: ShopRead?,
    again: (ShopImportRules, ShopImportSite) -> Unit,
    signInAgain: (ShopRead, Boolean) -> Unit,
    onClose: () -> Unit,
) {
    val source = state.source
    val haptics = rememberHaptics()
    if (read != null) {
        LaunchedEffect(read) {
            val inPeek = source.parcels.value.map { shopNumber(it.trackingNumber) }.toSet()
            val outcome = read.run(inPeek)
            source.scope.launch {
                try {
                    source.shopImportClient.result(read.site.site, outcome)
                } catch (error: CancellationException) {
                    throw error
                } catch (_: Exception) {
                }
            }
        }
        val ended = read.state
        LaunchedEffect(read, ended) {
            when (ended) {
                is ShopReadState.Picking -> source.action("shop-import-pick-shown", reason = read.site.site)
                ShopReadState.SignedOut, ShopReadState.Check -> {
                    onClose()
                    signInAgain(read, ended == ShopReadState.Check)
                }
                else -> Unit
            }
        }
    }
    ShopReadCover(
        read, source.shopPages,
        onAdd = { going, list ->
            source.action("shop-import-add", reason = going.site.site)
            source.scope.launch {
                val (_, failure) = going.add(source, list)
                if (failure == null) {
                    haptics.success()
                    onClose()
                } else {
                    going.failure = source.errorMessage(failure)
                }
            }
        },
        onAgain = { going ->
            onClose()
            again(going.rules, going.site)
        },
        onClose = onClose,
    )
}

/**
 * The frame of the sign-in [signIn] asks for, made from the rules the server offers, while it offers the site; the
 * sign-in ends where it no longer does. The orders reached connect the site on this device, by account, with whether
 * Peek may read it while the app is closed; it counts once ("shop-import-connected", by site), the frame closes and the
 * shop's page goes back to the shops, where TalkBack hears "Connected".
 */
@Composable
private fun shopFrame(
    state: AccountHost,
    account: UUID,
    offer: ShopImportResponse?,
    nav: SettingsNav,
    signIn: ShopSignIn,
    read: (ShopImportRules, ShopImportSite) -> Unit,
): ShopFrame? {
    val source = state.source
    val localizer = LocalLocalizer.current
    val haptics = rememberHaptics()
    val links = LocalUriHandler.current
    val ask = signIn.asked
    val rules = ask?.let { offer?.shops?.firstOrNull { shop -> shop.shop == it.shop } }
    val site = ask?.let { rules?.openSites?.firstOrNull { open -> open.site == it.site } }
    LaunchedEffect(ask, offer, site) { if (ask != null && offer != null && site == null) signIn.close() }
    if (ask == null || rules == null || site == null) return null
    return remember(account, ask) {
        ShopFrame(
            rules, site, shopProfile(account, site.site), checking = ask.checking,
            count = { source.action(it, reason = site.site) },
            open = { links.openUri(it) },
            connected = {
                source.shopConnections.connected(account, rules.shop, site.site, ask.background)
                source.action("shop-import-connected", reason = site.site)
                haptics.success()
                state.announce(localizer.text("shopImport.connected"))
                signIn.close()
                nav.shop.value = null
                read(rules, site)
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
 * The shops page: when Peek reads the orders, on the ochre surface; the shops the server offers, each with Connect, or
 * paused while Peek fixes how it reads them; then the shops Peek can't read yet, dimmed, each with "I'd use this",
 * which this device keeps and counts once ("shop-import-wish"), then says "Noted"; and that they have no date. TalkBack
 * reads each shop as one row, its name and what it does.
 */
@Composable
private fun ShopsPage(
    state: AccountHost,
    offer: ShopImportResponse?,
    connected: Set<String>,
    scroll: ScrollState,
    connectFocus: AccessibilityFocus,
    onBack: () -> Unit,
    onConnect: (ShopImportRules) -> Unit,
) {
    val source = state.source
    val wishes = source.shopImportWishes
    val localizer = LocalLocalizer.current
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val haptics = rememberHaptics()
    var wished by remember { mutableStateOf(wishes.wished()) }
    PushedPage(localized("shopImport.title"), scroll, backEnabled = true, onBack = onBack) {
        Row(
            Modifier
                .fillMaxWidth()
                .background(colors.yellowSoft, ContinuousRoundedShape(16.dp))
                .padding(horizontal = 16.dp, vertical = 14.dp)
                .semantics(mergeDescendants = true) {},
            horizontalArrangement = Arrangement.spacedBy(12.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            PeekSymbol("clock", font = type.fixed(17f, FontWeight.Medium), tint = colors.resolve(ExperimentalPalette.ochre))
            Text(localized("shopImport.whenOpen"), color = colors.ink, style = type.subheadline.sfLines())
        }
        val shops = offer?.shops.orEmpty().filter { it.offeredSites.isNotEmpty() }
        if (shops.isNotEmpty()) {
            SettingsGroup(localized("shopImport.shops")) {
                shops.forEachIndexed { index, shop ->
                    if (index > 0) SettingsDivider()
                    if (shop.paused) {
                        ShopRow(shop.name, shopImportShopTag(shop.shop), detail = localized("shopImport.pausedLine")) {
                            Text(localized("shopImport.paused"), color = colors.secondaryText, style = type.caption.sfLines())
                        }
                    } else {
                        Box(Modifier.accessibilityFocus(connectFocus)) {
                            ShopRow(shop.name, shopImportShopTag(shop.shop), onClick = { onConnect(shop) }) {
                                if (shop.shop in connected) {
                                    Pill(
                                        localized("shopImport.connected"), symbol = "checkmark",
                                        fill = colors.resolve(ExperimentalPalette.deliveredSurface), ink = colors.resolve(ExperimentalPalette.delivered),
                                    )
                                } else {
                                    Pill(localized("shopImport.connect"), fill = colors.accent, ink = colors.onAccent)
                                }
                            }
                        }
                    }
                }
            }
        }
        Column(verticalArrangement = Arrangement.spacedBy(9.dp)) {
            SettingsGroup(localized("shopImport.notYet")) {
                ShopImportWishes.upcoming.forEachIndexed { index, (shop, name) ->
                    if (index > 0) SettingsDivider()
                    val noted = shop in wished
                    ShopRow(
                        name, shopImportShopTag(shop), dimmed = true,
                        onClick = if (noted) null else {
                            {
                                if (wishes.wish(shop)) source.action("shop-import-wish", reason = shop)
                                wished = wishes.wished()
                                haptics.success()
                                state.announce(localizer.text("shopImport.wished"))
                            }
                        },
                    ) {
                        if (noted) {
                            Pill(
                                localized("shopImport.wished"), symbol = "checkmark",
                                fill = colors.resolve(ExperimentalPalette.deliveredSurface), ink = colors.resolve(ExperimentalPalette.delivered),
                            )
                        } else {
                            Pill(localized("shopImport.wish"), fill = colors.raised, ink = colors.ink, outlined = true)
                        }
                    }
                }
            }
            Text(localized("shopImport.noDates"), Modifier.padding(start = 2.dp), color = colors.secondaryText, style = type.caption.sfLines())
        }
    }
}

/**
 * A shop's row: its initial on a tile, its [name] in subheadline (both at half where [dimmed]), the [detail] under it
 * in caption secondary, and [trailing] at the end; 15 in and 54 tall at least. With [onClick] the whole row is one
 * button, which TalkBack reads as the name and what the trailing words say.
 */
@Composable
private fun ShopRow(
    name: String,
    tag: String,
    detail: String? = null,
    dimmed: Boolean = false,
    onClick: (() -> Unit)? = null,
    trailing: @Composable () -> Unit,
) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    Row(
        Modifier
            .fillMaxWidth()
            .testTag(tag)
            .then(if (onClick != null) Modifier.button(interactionSource = null, indication = PlainPress, role = Role.Button, onClick = onClick) else Modifier)
            .semantics(mergeDescendants = true) {}
            .heightIn(min = ROW_HEIGHT)
            .padding(ROW_PADDING),
        horizontalArrangement = Arrangement.spacedBy(12.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        val fade = if (dimmed) Modifier.alpha(0.5f) else Modifier
        Box(
            fade
                .size(36.dp)
                .background(colors.sheet, ContinuousRoundedShape(9.dp))
                .stroke(0.5.dp, colors.sheetLine(0.5f), ContinuousRoundedShape(9.dp))
                .clearAndSetSemantics {},
            contentAlignment = Alignment.Center,
        ) {
            Text(name.take(1), color = colors.ink, style = type.style(IosTextStyle.Headline, FontWeight.SemiBold).sfLines())
        }
        Column(fade.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
            Text(name, color = colors.ink, style = type.subheadline.sfLines())
            if (detail != null) Text(detail, color = colors.secondaryText, style = type.caption.sfLines())
        }
        trailing()
    }
}

/** A capsule of words in footnote semibold, after [symbol] where there is one: [ink] on [fill], with a hairline where [outlined]. */
@Composable
private fun Pill(text: String, fill: Color, ink: Color, symbol: String? = null, outlined: Boolean = false) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val style = type.style(IosTextStyle.Footnote, FontWeight.SemiBold)
    Row(
        Modifier
            .background(fill, CapsuleShape)
            .then(if (outlined) Modifier.stroke(1.dp, colors.sheetLine(0.6f), CapsuleShape) else Modifier)
            .padding(horizontal = 14.dp, vertical = 7.dp),
        horizontalArrangement = Arrangement.spacedBy(5.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        if (symbol != null) PeekSymbol(symbol, font = type.fixed(12f, FontWeight.SemiBold), tint = ink)
        Text(text, color = ink, style = style.sfLines(), maxLines = 1)
    }
}

/**
 * A shop's page before the reader signs in, its name in the bar: Pip and "Import your Amazon orders" in title bold;
 * the two promises, each after its symbol (the password stays with the shop, the sign-in on this device); the site to
 * sign in to, the open one of the reader's country first, as a menu where there are several; whether Peek may also
 * read the orders while the app is closed, off until the reader ticks it; then "Continue to Amazon".
 */
@Composable
private fun ShopConnectPage(rules: ShopImportRules, scroll: ScrollState, onBack: () -> Unit, onContinue: (site: String, background: Boolean) -> Unit) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val open = rules.openSites
    val likely = remember(rules) { rules.likelySite() }
    var chosen by rememberSaveable(rules.shop) { mutableStateOf(likely?.site) }
    val site = open.firstOrNull { it.site == chosen } ?: likely
    var background by rememberSaveable(rules.shop) { mutableStateOf(false) }
    PushedPage(rules.name, scroll, backEnabled = true, onBack = onBack, backLabel = localized("shopImport.title")) {
        Row(horizontalArrangement = Arrangement.spacedBy(16.dp), verticalAlignment = Alignment.CenterVertically) {
            SmallPip(Modifier.width(64.dp))
            Text(
                localized("shopImport.amazon.title"), Modifier.weight(1f).semantics { heading() },
                color = colors.label, style = type.style(IosTextStyle.Title, FontWeight.Bold).sfLines(),
            )
        }
        Column {
            Promise("lock", localized("shopImport.promisePassword"))
            SettingsDivider()
            Promise("iphone", localized("shopImport.promisePhone"))
        }
        if (site != null) {
            SettingsGroup {
                if (open.size > 1) {
                    SettingsPickerRow(
                        localized("shopImport.site"), site.site, open.map { MenuOption(it.site) }, open.indexOf(site),
                        SHOP_IMPORT_SITE, SHOP_IMPORT_SITE_PICKER,
                    ) { chosen = open[it].site }
                } else {
                    SettingsRow(localized("shopImport.site"), Modifier.testTag(SHOP_IMPORT_SITE).semantics(mergeDescendants = true) {}, value = site.site)
                }
            }
        }
        BackgroundConsent(background) { background = it }
        ProminentButton(localized("shopImport.continue"), tag = SHOP_IMPORT_CONTINUE, enabled = site != null) {
            site?.let { onContinue(it.site, background) }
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
 * Whether Peek may read the orders while the app is closed: a card with a hairline, "Read in the background?" after
 * the clock in headline, what it means in footnote secondary, then a divider and the box to tick. TalkBack reads the
 * box's row as one checkbox.
 */
@Composable
private fun BackgroundConsent(on: Boolean, onChange: (Boolean) -> Unit) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val shape = ContinuousRoundedShape(16.dp)
    Column(
        Modifier
            .fillMaxWidth()
            .stroke(1.dp, colors.sheetLine(0.5f), shape)
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        Row(
            Modifier.semantics(mergeDescendants = true) { heading() },
            horizontalArrangement = Arrangement.spacedBy(10.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            PeekSymbol("clock", font = type.fixed(17f, FontWeight.Medium), tint = colors.ink)
            Text(localized("shopImport.bg.title"), color = colors.ink, style = type.headline.sfLines())
        }
        Text(localized("shopImport.bg.text"), color = colors.secondaryText, style = type.footnote.sfLines())
        SettingsDivider()
        Row(
            Modifier
                .fillMaxWidth()
                .testTag(SHOP_IMPORT_BACKGROUND)
                .button(interactionSource = null, indication = PlainPress, role = Role.Checkbox) { onChange(!on) }
                .semantics(mergeDescendants = true) {
                    role = Role.Checkbox
                    toggleableState = ToggleableState(on)
                }
                .padding(vertical = 4.dp),
            horizontalArrangement = Arrangement.spacedBy(12.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            PeekSymbol(
                if (on) "checkmark.square.fill" else "square", font = type.fixed(22f, FontWeight.Normal),
                tint = if (on) colors.resolve(settingsGreen) else colors.secondaryText,
            )
            Text(localized("shopImport.bg.allow"), color = colors.ink, style = type.style(IosTextStyle.Subheadline, FontWeight.SemiBold).sfLines())
        }
    }
}

/** A shop's row on the shops page, whether Peek reads it or not yet. */
internal fun shopImportShopTag(shop: String) = "$SHOP_IMPORT_SHOPS.$shop"

// Made from Settings' own tag, as its others are (SETTINGS_SHEET).
internal const val SHOP_IMPORT_SHOPS = "$SETTINGS_SHEET.shops"
internal const val SHOP_IMPORT_CONNECT = "$SETTINGS_SHEET.shopConnect"
internal const val SHOP_IMPORT_SITE = "$SHOP_IMPORT_CONNECT.site"
internal const val SHOP_IMPORT_SITE_PICKER = "$SHOP_IMPORT_CONNECT.sitePicker"
internal const val SHOP_IMPORT_BACKGROUND = "$SHOP_IMPORT_CONNECT.background"
internal const val SHOP_IMPORT_CONTINUE = "$SHOP_IMPORT_CONNECT.continue"
