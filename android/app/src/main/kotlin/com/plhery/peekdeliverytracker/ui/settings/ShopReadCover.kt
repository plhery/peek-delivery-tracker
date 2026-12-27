package com.plhery.peekdeliverytracker.ui.settings

import android.annotation.SuppressLint
import android.content.Context
import android.view.MotionEvent
import android.view.ViewGroup.LayoutParams.MATCH_PARENT
import android.widget.FrameLayout
import androidx.activity.compose.BackHandler
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.MutableTransitionState
import androidx.compose.animation.core.tween
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.slideInVertically
import androidx.compose.foundation.layout.width
import androidx.compose.ui.draw.rotate
import com.plhery.peekdeliverytracker.core.ExperimentalPalette
import com.plhery.peekdeliverytracker.core.ShopPickLine
import com.plhery.peekdeliverytracker.core.ShopPickSections
import com.plhery.peekdeliverytracker.core.shopPickSections
import com.plhery.peekdeliverytracker.ui.draw.SmallPip
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.WindowInsetsSides
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.only
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.selection.toggleable
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import com.plhery.peekdeliverytracker.core.AppLanguage
import com.plhery.peekdeliverytracker.core.CarrierVisualIdentity
import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.ParcelOrder
import com.plhery.peekdeliverytracker.core.api.ShopImportRules
import com.plhery.peekdeliverytracker.core.orderStatus
import com.plhery.peekdeliverytracker.core.orderedDay
import com.plhery.peekdeliverytracker.core.orders
import com.plhery.peekdeliverytracker.core.ordersOwner
import com.plhery.peekdeliverytracker.core.shopCarrier
import com.plhery.peekdeliverytracker.core.shopDetail
import com.plhery.peekdeliverytracker.core.shopOrder
import com.plhery.peekdeliverytracker.core.shopParcel
import com.plhery.peekdeliverytracker.core.ShopPick
import com.plhery.peekdeliverytracker.core.ShopPickList
import com.plhery.peekdeliverytracker.core.ShopPickOrder
import com.plhery.peekdeliverytracker.core.api.ShopPageSampleRequestWhy
import com.plhery.peekdeliverytracker.core.api.TrackingStage
import com.plhery.peekdeliverytracker.ui.LocalLanguage
import com.plhery.peekdeliverytracker.ui.LocalLocalizer
import com.plhery.peekdeliverytracker.ui.LocalNow
import com.plhery.peekdeliverytracker.ui.deliveries.CardHeader
import com.plhery.peekdeliverytracker.ui.deliveries.OrderMark
import com.plhery.peekdeliverytracker.ui.deliveries.StillParcelCard
import com.plhery.peekdeliverytracker.ui.deliveries.cardLabel
import com.plhery.peekdeliverytracker.ui.deliveries.orderIdentity
import com.plhery.peekdeliverytracker.ui.deliveries.DeliveriesSource
import com.plhery.peekdeliverytracker.ui.deliveries.PlainPress
import com.plhery.peekdeliverytracker.ui.deliveries.localized
import com.plhery.peekdeliverytracker.ui.draw.ActivityIndicator
import com.plhery.peekdeliverytracker.ui.draw.AwaitedMark
import com.plhery.peekdeliverytracker.ui.draw.CarrierFleetMark
import com.plhery.peekdeliverytracker.ui.draw.CapsuleShape
import com.plhery.peekdeliverytracker.ui.draw.ContinuousRoundedShape
import com.plhery.peekdeliverytracker.ui.draw.litEdge
import com.plhery.peekdeliverytracker.ui.draw.stroke
import com.plhery.peekdeliverytracker.ui.friends.ProminentButton
import com.plhery.peekdeliverytracker.ui.sheet.BAR_ROW
import com.plhery.peekdeliverytracker.ui.sheet.FullScreenCover
import com.plhery.peekdeliverytracker.ui.sheet.Sheet
import com.plhery.peekdeliverytracker.ui.sheet.SheetDetent
import com.plhery.peekdeliverytracker.ui.sheet.sheetBottomInset
import com.plhery.peekdeliverytracker.ui.symbols.PeekSymbol
import com.plhery.peekdeliverytracker.ui.symbols.SymbolScale
import com.plhery.peekdeliverytracker.ui.theme.GlassSurface
import com.plhery.peekdeliverytracker.ui.theme.IosTextStyle
import com.plhery.peekdeliverytracker.ui.theme.PeekTheme
import com.plhery.peekdeliverytracker.ui.theme.PressStyle
import com.plhery.peekdeliverytracker.ui.theme.Radii
import com.plhery.peekdeliverytracker.ui.theme.button
import com.plhery.peekdeliverytracker.ui.theme.rememberHaptics
import com.plhery.peekdeliverytracker.ui.theme.sfLines
import java.time.ZoneId
import kotlinx.coroutines.launch

/**
 * A read of a shop's site over the whole window: "Reading your {{shop}} orders…" with its progress and how many it found
 * while the shop's pages load out of sight, its lines filling in as they are read; then the same list, on their way,
 * not shipped yet and the delivered folded, with what it added by itself among it (all of it greyed where it is in
 * Peek), or that the shop is connected with nothing on its way, or that a page didn't load; a list shown again from the
 * site's last read comes at once, with no page. Where the shop's rules take pages, a page that didn't load or wasn't
 * understood, or a list that misses something, can be sent to Peek masked ([SendOffer]). It holds [read] while there is
 * one and keeps it on its way down. [onAdd] adds what the reader ticked; [onAgain] reads again; [onClose] from ‹, Not
 * now and the system's back, and [onDone] from the list's Done (where nothing is ticked), [onClose] unless given.
 */
@Composable
internal fun ShopReadCover(
    read: ShopRead?,
    source: DeliveriesSource,
    onAdd: (ShopRead, ShopPickList) -> Unit,
    onAgain: (ShopRead) -> Unit,
    onClose: () -> Unit,
    onDone: (ShopRead) -> Unit = { onClose() },
) {
    var shown by remember { mutableStateOf(read) }
    if (read != null) shown = read
    FullScreenCover(
        visible = read != null,
        onDismiss = onClose,
        paneTitle = shown?.rules?.name.orEmpty(),
        id = "shopRead",
        onClosed = { shown = null },
    ) {
        // Each read its own screen, as Read now goes from one site to the next.
        shown?.let { key(it) { ShopReadScreen(it, source, onAdd, onAgain, onClose, onDone) } }
    }
}

@Composable
private fun ShopReadScreen(
    read: ShopRead,
    source: DeliveriesSource,
    onAdd: (ShopRead, ShopPickList) -> Unit,
    onAgain: (ShopRead) -> Unit,
    close: () -> Unit,
    done: (ShopRead) -> Unit,
) {
    val colors = PeekTheme.colors
    val localizer = LocalLocalizer.current
    BackHandler(enabled = !read.adding) { close() }
    Column(
        Modifier
            .fillMaxSize()
            .background(colors.background)
            .windowInsetsPadding(WindowInsets.safeDrawing.only(WindowInsetsSides.Horizontal + WindowInsetsSides.Bottom))
            .testTag(SHOP_READ),
    ) {
        ReadBar(read.rules.name, enabled = !read.adding, close, Modifier.windowInsetsPadding(WindowInsets.safeDrawing.only(WindowInsetsSides.Top)))
        Box(Modifier.fillMaxWidth().weight(1f)) {
            // The shop's page, full size and out of sight under the app's ground, as the read loads it, then while it may
            // be sent: the page the read ended on, or the orders page loaded again.
            if (read.holdsPage) {
                AndroidView(
                    factory = { context -> ShopReadHolder(context, read, source.shopPages, hidden = true) },
                    modifier = Modifier.fillMaxSize().clearAndSetSemantics {},
                    onRelease = { it.release() },
                )
            }
            Box(Modifier.fillMaxSize().background(colors.background)) {
                val state = read.state
                if (state == ShopReadState.Reading || state is ShopReadState.Picking || state is ShopReadState.AllInPeek) {
                    // One screen from the read to its list, which fills in as it reads and stays as it ends.
                    ReadList(read, onAdd, onAgain, source, close, done) { SendOffer(read, source) }
                } else {
                    when (state) {
                        ShopReadState.Nothing -> Message(
                            localizer.text("shopImport.nothing.connected", mapOf("shop" to read.rules.name)),
                            localized("shopImport.nothing.connectedLine"), MessageBadge.Check, SHOP_READ_NOTHING,
                        ) {
                            ProminentButton(localized("shopImport.done"), MESSAGE_BUTTON, tag = SHOP_READ_DONE, wide = false, action = close)
                        }
                        ShopReadState.Failed -> Message(
                            localizer.text("shopImport.failed.title", mapOf("shop" to read.rules.name)),
                            localized("shopImport.failed.line"), MessageBadge.Pip, SHOP_READ_FAILED,
                        ) {
                            ProminentButton(localized("app.tryAgain"), MESSAGE_BUTTON, tag = SHOP_READ_AGAIN, wide = false) { onAgain(read) }
                            TextAction(localized("shopImport.done"), SHOP_READ_DONE, close)
                            SendOffer(read, source)
                        }
                        // The sign-in frame takes over from a sign-in or a check: nothing to show meanwhile.
                        else -> Unit
                    }
                }
            }
        }
    }
    SendSheet(read, source)
}

/**
 * The offer to send Peek the page ([ShopRead.sendWhy]), where the shop's rules take pages: "Send this page to Peek"
 * under a page that didn't load or wasn't understood, "Something missing? Send the page to Peek" under the pick list,
 * in the secondary grey and underlined. Counted once as it shows ("shop-import-send-shown", by site); a tap opens the
 * preview ("shop-import-send-preview") as the page is prepared. Once the page is sent, or couldn't be, it says so in its
 * place, for TalkBack too.
 */
@Composable
private fun SendOffer(read: ShopRead, source: DeliveriesSource) {
    val why = read.sendWhy ?: return
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    LaunchedEffect(read, why) { if (read.send == null) source.action("shop-import-send-shown", reason = read.site.site) }
    val result = when (read.send) {
        ShopSendState.Sent -> localized("shopImport.send.sent")
        ShopSendState.Failed -> localized("shopImport.send.failed")
        else -> null
    }
    if (result != null) {
        Text(
            result,
            Modifier.fillMaxWidth().padding(horizontal = 8.dp, vertical = 12.dp).testTag(SHOP_READ_SEND_RESULT)
                .semantics { liveRegion = LiveRegionMode.Polite },
            color = if (read.send == ShopSendState.Failed) colors.warning else colors.secondaryText,
            style = type.footnote.sfLines(), textAlign = TextAlign.Center,
        )
        return
    }
    Text(
        localized(if (why == ShopPageSampleRequestWhy.Missing) "shopImport.send.missing" else "shopImport.send.offer"),
        Modifier
            .testTag(SHOP_READ_SEND_OFFER)
            .button(interactionSource = null, indication = PlainPress, role = Role.Button) {
                source.action("shop-import-send-preview", reason = read.site.site)
                read.prepare(source.scope, why)
            }
            .padding(horizontal = 8.dp, vertical = 12.dp),
        color = colors.secondaryText,
        style = type.footnote.sfLines().copy(textDecoration = TextDecoration.Underline),
        textAlign = TextAlign.Center,
    )
}

/**
 * The page to send, before it goes: "Send this page?" and what is sent, then the masked page's picture, which scrolls
 * with them, and under them Not now and Send; "Preparing the page…" while the page is masked and pictured. Send sends
 * it ("shop-import-send", by site), and neither Not now nor a drag closes it meanwhile; it goes once the server has
 * answered, and the offer's place says how it went. The whole height on a phone, a form sheet where the window is wide.
 */
@Composable
private fun SendSheet(read: ShopRead, source: DeliveriesSource) {
    val haptics = rememberHaptics()
    val send = read.send
    val open = send == ShopSendState.Preparing || send is ShopSendState.Preview
    // What it showed, kept on its way down.
    var shown by remember { mutableStateOf(send) }
    if (open) shown = send
    val sending = (send as? ShopSendState.Preview)?.sending == true
    val title = localized("shopImport.send.title")
    Sheet(
        visible = open, onDismiss = read::closeSend, paneTitle = title, id = SHOP_READ_SEND,
        detents = listOf(SheetDetent.Large), dismissible = !sending, lit = true,
    ) {
        shown?.let { state ->
            SendPage(state, title, close = read::closeSend) {
                source.action("shop-import-send", reason = read.site.site)
                source.scope.launch {
                    read.sendPage(source.shopImportClient)
                    if (read.send == ShopSendState.Sent) haptics.success()
                }
            }
        }
    }
}

@Composable
private fun SendPage(state: ShopSendState, title: String, close: () -> Unit, send: () -> Unit) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val preview = state as? ShopSendState.Preview
    val sending = preview?.sending == true
    val bottom = sheetBottomInset()
    Column(Modifier.fillMaxSize().testTag(SHOP_READ_SEND)) {
        Column(
            Modifier.fillMaxWidth().weight(1f).verticalScroll(rememberScrollState()).padding(horizontal = 24.dp).padding(top = 28.dp, bottom = 8.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp),
        ) {
            Text(title, Modifier.semantics { heading() }, color = colors.ink, style = type.style(IosTextStyle.Title2, FontWeight.Bold).sfLines())
            Text(localized("shopImport.send.line"), color = colors.secondaryText, style = type.subheadline.sfLines())
            if (preview != null) {
                val picture = remember(preview.picture) { preview.picture.asImageBitmap() }
                val shape = ContinuousRoundedShape(14.dp)
                Image(
                    picture, contentDescription = null,
                    Modifier
                        .padding(top = 6.dp)
                        .fillMaxWidth()
                        .aspectRatio(picture.width.toFloat() / picture.height.coerceAtLeast(1))
                        .clip(shape)
                        .stroke(0.5.dp, colors.sheetLine(0.25f), shape)
                        .testTag(SHOP_READ_SEND_PICTURE),
                )
            } else {
                Column(
                    Modifier.fillMaxWidth().padding(vertical = 48.dp).testTag(SHOP_READ_SEND_PREPARING),
                    verticalArrangement = Arrangement.spacedBy(14.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                ) {
                    ActivityIndicator(Modifier.clearAndSetSemantics {})
                    Text(
                        localized("shopImport.send.preparing"), Modifier.semantics { liveRegion = LiveRegionMode.Polite },
                        color = colors.secondaryText, style = type.subheadline.sfLines(), textAlign = TextAlign.Center,
                    )
                }
            }
        }
        Actions(
            Modifier.padding(horizontal = 24.dp).padding(top = 12.dp, bottom = 12.dp + bottom),
            words = { TextAction(localized("shopImport.notNow"), SHOP_READ_SEND_NOT_NOW, close, enabled = !sending) },
        ) { room ->
            ProminentButton(
                localized("shopImport.send.send"), room, enabled = preview != null, tag = SHOP_READ_SEND_SEND, working = sending,
                action = send,
            )
        }
    }
}

/** The bar: ‹ in a glass circle at its leading end and the shop's name in its middle; 60 tall, 8 in. */
@Composable
private fun ReadBar(name: String, enabled: Boolean, close: () -> Unit, modifier: Modifier) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val backLabel = localized("common.close")
    Box(modifier.fillMaxWidth().heightIn(min = BAR_HEIGHT).padding(horizontal = 8.dp), contentAlignment = Alignment.Center) {
        GlassSurface(
            CapsuleShape,
            Modifier
                .align(Alignment.CenterStart)
                .size(BAR_ROW)
                .testTag(SHOP_READ_CLOSE)
                .button(interactionSource = null, indication = PressStyle.tactile(0.94f), enabled = enabled, role = Role.Button, onClick = close)
                .semantics { contentDescription = backLabel },
            backdrop = null,
            behind = colors.background,
        ) {
            PeekSymbol(
                "chevron.left", Modifier.align(Alignment.Center), font = type.fixed(17f, FontWeight.SemiBold), scale = SymbolScale.Large,
                tint = if (enabled) colors.ink else colors.tertiaryLabel,
            )
        }
        Text(
            name, Modifier.padding(horizontal = BAR_ROW + 8.dp).semantics { heading() },
            color = colors.ink, style = type.style(IosTextStyle.Headline, FontWeight.SemiBold).sfLines(), maxLines = 1,
        )
    }
}

/**
 * A read and the list it ends with, in one screen, so that the list read so far stays as the read ends.
 *
 * While it reads, over its page: Pip and "Reading your Amazon orders…" (the shop named), how many parcels it found so
 * far ("3 parcels found", once it found one), a thin line of how far it is, then the lines read so far
 * ([ShopRead.partial]: those the orders pages give, each updated as its Track page is read), each sliding in as it comes,
 * and a card waiting for the next (three before the first).
 *
 * Once it ends: "3 Amazon parcels added" where the read added lines by itself ([ShopRead.automatic]), else "All in
 * Peek already" and why, or "Pick what to follow"; Select all while a line shown can still be added; the packages on
 * their way, in Peek or not, then the orders not shipped yet ([shopPickSections]), a card for each as the parcel list
 * draws a parcel's; the delivered ones not in Peek folded into one row ("12 delivered orders · not added") that shows
 * them, unticked, for Add ("shop-import-delivered-open", by site); then [under] them. Under it why a line couldn't be
 * added, if one couldn't, then Done ([done]) while nothing is ticked, else Not now and Add n parcels. Where a line
 * shown can be ticked, each card has its tick beside it. A list shown again from the site's last read
 * ([ShopRead.fromKept]) says under its title when that was, with Read again ([onAgain]) in place of why.
 */
@Composable
private fun ReadList(
    read: ShopRead,
    onAdd: (ShopRead, ShopPickList) -> Unit,
    onAgain: (ShopRead) -> Unit,
    source: DeliveriesSource,
    close: () -> Unit,
    done: (ShopRead) -> Unit,
    under: @Composable () -> Unit,
) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val localizer = LocalLocalizer.current
    val reading = read.state == ShopReadState.Reading
    val allInPeek = read.state is ShopReadState.AllInPeek
    val result = read.pickList
    val parcels by source.parcels.collectAsState()
    val sections = (result ?: read.partial)?.let { shopPickSections(it, read.became, parcels) } ?: ShopPickSections()
    var deliveredOpen by remember { mutableStateOf(false) }
    val shown = sections.shown(deliveredOpen = !reading && deliveredOpen)
    val ticks = result != null && shown.any { it.pick.pickable && it.pick.key !in read.done }
    val added = read.automatic.size
    val shownOrders by source.parcelOrders.shownFlow.collectAsState()
    val session by source.session.collectAsState()
    val orders = shownOrders.orders(session.ordersOwner)
    Column(Modifier.fillMaxSize().testTag(if (reading) SHOP_READ_READING else if (allInPeek) SHOP_READ_ALL_IN_PEEK else SHOP_READ_PICK)) {
        Column(
            Modifier.fillMaxWidth().weight(1f).verticalScroll(rememberScrollState()).padding(horizontal = 20.dp, vertical = 8.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            if (reading) {
                ReadingHeader(read, sections.found)
            } else {
                // Select all goes under the title at the accessibility sizes.
                BesideOrUnder(Modifier.fillMaxWidth(), gap = 0.dp, gapUnder = 4.dp) { room ->
                    val title = when {
                        added > 0 -> localizer.text("shopImport.added.many", mapOf("count" to added, "shop" to read.rules.name))
                        allInPeek -> localized("shopImport.allInPeek.title")
                        else -> localized("shopImport.pick.title")
                    }
                    Text(
                        title, room.semantics { heading() },
                        color = colors.ink, style = type.style(IosTextStyle.Title2, FontWeight.Bold).sfLines(),
                    )
                    if (ticks) {
                        Text(
                            localized("shopImport.pick.all"),
                            Modifier
                                .testTag(SHOP_READ_ALL)
                                .button(interactionSource = null, indication = PlainPress, enabled = !read.adding, role = Role.Button) {
                                    read.tickAll(shown.map { it.pick })
                                }
                                .padding(vertical = 8.dp, horizontal = 2.dp),
                            color = colors.ink, style = type.subheadline.sfLines().copy(textDecoration = TextDecoration.Underline),
                        )
                    }
                }
                when {
                    read.fromKept -> KeptLine(read, source, onAgain)
                    allInPeek && added == 0 -> Text(localized("shopImport.allInPeek.line"), color = colors.secondaryText, style = type.subheadline.sfLines())
                }
            }
            if (sections.onTheWay.isNotEmpty()) Section(localized("shopImport.pick.onTheWay"), sections.onTheWay, read, ticks, parcels, orders)
            if (sections.notShipped.isNotEmpty()) Section(localized("shopImport.pick.notShipped"), sections.notShipped, read, ticks, parcels, orders)
            if (reading) {
                repeat(if (sections.found == 0) 3 else 1) { WaitingCard() }
            } else {
                if (sections.delivered.isNotEmpty()) {
                    DeliveredRow(sections.delivered.size, deliveredOpen) {
                        if (!deliveredOpen) source.action("shop-import-delivered-open", reason = read.site.site)
                        deliveredOpen = !deliveredOpen
                    }
                }
                if (deliveredOpen) {
                    for (line in sections.delivered) key(line.pick.key) { Arriving { PickRow(line.pick, line.order, read, ticks, parcels, orders) } }
                }
                Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) { under() }
            }
        }
        if (result != null) {
            val count = read.picked(result).size
            read.failure?.let { failure ->
                Text(
                    failure,
                    Modifier.fillMaxWidth().padding(horizontal = 24.dp).padding(top = 10.dp).testTag(SHOP_READ_ERROR)
                        .semantics { liveRegion = LiveRegionMode.Polite },
                    color = colors.warning, style = type.footnote.sfLines(), textAlign = TextAlign.Center,
                )
            }
            val picking = !allInPeek && (count > 0 || read.adding)
            Actions(
                Modifier.padding(horizontal = 24.dp, vertical = 12.dp),
                words = if (picking) ({ TextAction(localized("shopImport.notNow"), SHOP_READ_NOT_NOW, close, enabled = !read.adding) }) else null,
            ) { room ->
                if (picking) {
                    ProminentButton(
                        localizer.text("shopImport.pick.add.many", mapOf("count" to count)),
                        room, enabled = count > 0, tag = SHOP_READ_ADD, working = read.adding,
                    ) { onAdd(read, result) }
                } else {
                    ProminentButton(localized("shopImport.done"), room, tag = SHOP_READ_DONE) { done(read) }
                }
            }
        }
    }
}

/** Pip and "Reading your Amazon orders…", how many parcels the read found so far, once it found one, and how far it is. */
@Composable
private fun ReadingHeader(read: ShopRead, found: Int) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val localizer = LocalLocalizer.current
    Column(Modifier.fillMaxWidth().padding(top = 8.dp, bottom = 6.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
        Row(horizontalArrangement = Arrangement.spacedBy(16.dp), verticalAlignment = Alignment.CenterVertically) {
            SmallPip(Modifier.width(44.dp))
            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                Text(
                    localizer.text("shopImport.reading", mapOf("shop" to read.rules.name)),
                    Modifier.semantics {
                        heading()
                        liveRegion = LiveRegionMode.Polite
                    },
                    color = colors.ink, style = type.style(IosTextStyle.Title3, FontWeight.Bold).sfLines(),
                )
                if (found > 0) {
                    Text(
                        localizer.text("shopImport.reading.found.many", mapOf("count" to found)),
                        Modifier.testTag(SHOP_READ_FOUND),
                        color = colors.secondaryText, style = type.subheadline.sfLines(),
                    )
                }
            }
        }
        Box(Modifier.fillMaxWidth().height(4.dp).background(colors.divider, CapsuleShape)) {
            Box(
                Modifier
                    .fillMaxWidth(read.progress.coerceIn(0.04f, 1f))
                    .height(4.dp)
                    .background(colors.ink, CapsuleShape)
                    .testTag(SHOP_READ_PROGRESS),
            )
        }
    }
}

/** [content] sliding up into its place as it first shows, as a line the read found comes; not under Reduce Motion. */
@Composable
private fun Arriving(content: @Composable () -> Unit) {
    val shown = remember { MutableTransitionState(false) }
    shown.targetState = true
    AnimatedVisibility(shown, enter = slideInVertically(tween(320)) { it / 3 } + fadeIn(tween(320)) + expandVertically(tween(320))) {
        content()
    }
}

/** A card where a line the read finds will be: three faint lines. */
@Composable
private fun WaitingCard() {
    val colors = PeekTheme.colors
    val shape = ContinuousRoundedShape(Radii.card)
    Column(
        Modifier
            .fillMaxWidth()
            .clearAndSetSemantics {}
            .background(colors.raised.copy(alpha = colors.raised.alpha * 0.5f), shape)
            .padding(horizontal = 16.dp, vertical = 22.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        for ((width, height) in listOf(92.dp to 10.dp, 202.dp to 12.dp, 264.dp to 10.dp)) {
            Box(Modifier.widthIn(max = width).fillMaxWidth().height(height).background(colors.sheetLine(0.08f), CapsuleShape))
        }
    }
}

/**
 * "12 delivered orders · not added" and a chevron, on a quiet ground: a tap shows those lines, or hides them again.
 * TalkBack hears whether they show.
 */
@Composable
private fun DeliveredRow(count: Int, open: Boolean, onClick: () -> Unit) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val localizer = LocalLocalizer.current
    val state = localizer.text(if (open) "passport.expansionState.expanded" else "passport.expansionState.collapsed")
    val shape = ContinuousRoundedShape(16.dp)
    Row(
        Modifier
            .padding(top = 6.dp)
            .fillMaxWidth()
            .heightIn(min = 50.dp)
            .testTag(SHOP_READ_DELIVERED)
            .button(interactionSource = null, indication = PressStyle.tactile(0.98f), role = Role.Button, shape = shape, onClick = onClick)
            .semantics { stateDescription = state }
            .background(colors.sheetLine(0.08f), shape)
            .padding(horizontal = 16.dp, vertical = 12.dp),
        horizontalArrangement = Arrangement.spacedBy(10.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Text(
            localizer.text("shopImport.deliveredRest.many", mapOf("count" to count)), Modifier.weight(1f),
            color = colors.secondaryText, style = type.subheadline.sfLines(),
        )
        PeekSymbol(
            "chevron.right", Modifier.rotate(if (open) 90f else 0f).clearAndSetSemantics {},
            font = type.fixed(13f, FontWeight.SemiBold), tint = colors.secondaryText,
        )
    }
}

/**
 * "Read 2 hours ago · Read again", under the title of a list shown again from the site's last read: Read again is
 * counted as Read now is ("shop-import-read-now", by site) and reads the site afresh ([onAgain]). It stands under the
 * time at the accessibility sizes.
 */
@Composable
private fun KeptLine(read: ShopRead, source: DeliveriesSource, onAgain: (ShopRead) -> Unit) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val localizer = LocalLocalizer.current
    val now = LocalNow.current()
    val stacked = PeekTheme.dynamicTypeSize.isAccessibilitySize
    BesideOrUnder(gap = 6.dp, gapUnder = 0.dp) {
        Text(
            localizer.text("shopImport.read", mapOf("age" to localizer.relativeTime(read.readAt.toString(), now))),
            Modifier.testTag(SHOP_READ_KEPT),
            color = colors.secondaryText, style = type.subheadline.sfLines(),
        )
        if (!stacked) Text("·", Modifier.clearAndSetSemantics {}, color = colors.secondaryText, style = type.subheadline.sfLines())
        Text(
            localized("shopImport.readAgain"),
            Modifier
                .testTag(SHOP_READ_AGAIN_KEPT)
                .button(interactionSource = null, indication = PlainPress, enabled = !read.adding, role = Role.Button) {
                    source.action("shop-import-read-now", reason = read.site.site)
                    onAgain(read)
                }
                .padding(vertical = 12.dp),
            color = colors.ink, style = type.subheadline.sfLines().copy(textDecoration = TextDecoration.Underline),
        )
    }
}

/** A section's title, then its lines, each sliding in as the read finds it. */
@Composable
private fun Section(title: String, lines: List<ShopPickLine>, read: ShopRead, ticks: Boolean, parcels: List<Parcel>, kept: List<ParcelOrder>) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val locale = LocalLanguage.current.locale
    Text(
        title.uppercase(locale), Modifier.padding(top = 10.dp, start = 2.dp).semantics { heading() },
        color = colors.secondaryText, style = type.tracking(type.style(IosTextStyle.Caption, FontWeight.SemiBold), 1.5f).sfLines(),
    )
    for (line in lines) key(line.pick.key) { Arriving { PickRow(line.pick, line.order, read, ticks, parcels, kept) } }
}

/**
 * A line of the pick list, as the parcel list draws a parcel's card ([PickCard]). Where the list has [ticks], its tick
 * beside it: the whole row a checkbox for TalkBack where it can be ticked, a soft check where it is in Peek, which
 * TalkBack hears after the card.
 */
@Composable
private fun PickRow(pick: ShopPick, order: ShopPickOrder, read: ShopRead, ticks: Boolean, parcels: List<Parcel>, kept: List<ParcelOrder>) {
    val added = pick.key in read.done
    val inPeek = pick.kind == ShopPick.Kind.InPeek || added
    val inPeekWords = localized("shopImport.pick.inPeek")
    val tag = shopReadPickTag(pick.key)
    val card = @Composable { modifier: Modifier -> PickCard(pick, order, read, inPeek, parcels, kept, modifier) }
    when {
        ticks && pick.pickable && !added -> {
            val ticked = read.ticked(pick)
            Row(
                Modifier
                    .fillMaxWidth()
                    .testTag(tag)
                    .toggleable(ticked, interactionSource = null, indication = PlainPress, enabled = !read.adding, role = Role.Checkbox) { read.tick(pick, it) },
                horizontalArrangement = Arrangement.spacedBy(12.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Tick(if (ticked) TickState.Ticked else TickState.Open)
                card(Modifier.weight(1f))
            }
        }
        ticks -> Row(
            Modifier.fillMaxWidth().testTag(tag).semantics(mergeDescendants = true) { if (inPeek) stateDescription = inPeekWords },
            horizontalArrangement = Arrangement.spacedBy(12.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Tick(if (inPeek) TickState.InPeek else TickState.None)
            card(Modifier.weight(1f))
        }
        else -> Box(Modifier.fillMaxWidth().testTag(tag).semantics(mergeDescendants = true) { if (inPeek) stateDescription = inPeekWords }) {
            card(Modifier)
        }
    }
}

/**
 * A line's card: the parcel or order in Peek it is, as it stands there, with the full names of its items under its name;
 * else the package as the shop shows it, in its carrier's colours (the shop's where it delivers it itself or hasn't
 * shipped it, or there is nothing to send), its first item for its name and the others under it, "From Amazon", which
 * package of the order it is, and the shop's words for where it is; and in the date's place the day it was ordered.
 */
@Composable
private fun PickCard(
    pick: ShopPick,
    order: ShopPickOrder,
    read: ShopRead,
    inPeek: Boolean,
    parcels: List<Parcel>,
    kept: List<ParcelOrder>,
    modifier: Modifier,
) {
    val localizer = LocalLocalizer.current
    val language = LocalLanguage.current
    val now = LocalNow.current()
    val parcel = if (inPeek) shopParcel(pick, read.became, parcels) else null
    val waiting = if (inPeek && parcel == null) shopOrder(pick, order, read.became, kept) else null
    when {
        parcel != null -> StillParcelCard(parcel, shopDetail(pick.items, parcel.label), modifier)
        waiting != null -> {
            val identity = orderIdentity(waiting, localizer.text("order.mark"))
            ShopPickCard(
                identity, modifier,
                trailing = localizer.orderedDay(waiting, now)?.let { localizer.text("order.ordered", mapOf("date" to it)) },
                name = waiting.label, detail = shopDetail(pick.items, waiting.label), status = localizer.orderStatus(waiting),
            ) { OrderMark(waiting, identity) }
        }
        else -> {
            val identity = pickIdentity(pick, read.rules, language)
            val items = pick.items.mapNotNull { it.trim().ifEmpty { null } }
            val lines = listOfNotNull(
                localizer.text("shopImport.pick.package", mapOf("i" to pick.index, "n" to pick.of)).takeIf { pick.of > 1 },
                localizer.text("shopImport.pick.notShippedLine").takeIf { pick.kind == ShopPick.Kind.NotShipped && !inPeek },
            )
            val status = when (pick.kind) {
                ShopPick.Kind.NotShipped -> localizer.text("shopImport.pick.notShipped")
                ShopPick.Kind.Nothing -> localizer.text("shopImport.pick.nothing")
                else -> pick.status
            }
            ShopPickCard(
                identity, modifier.alpha(if (pick.kind == ShopPick.Kind.Nothing) 0.6f else 1f),
                trailing = order.placed?.let { day ->
                    localizer.text("shopImport.pick.ordered", mapOf("date" to localizer.shortDate(day.atTime(12, 0).atZone(ZoneId.systemDefault()).toInstant(), now)))
                },
                name = items.firstOrNull() ?: read.rules.name,
                detail = items.drop(1).joinToString(" · ").ifEmpty { null },
                shop = localizer.text("parcel.fromShop", mapOf("shop" to read.rules.name)),
                lines = lines, status = status,
                delivered = pick.stage == TrackingStage.Delivered || pick.kind == ShopPick.Kind.Delivered,
            ) {
                if (pick.kind == ShopPick.Kind.NotShipped) AwaitedMark(identity, identity.name) else CarrierFleetMark(identity)
            }
        }
    }
}

/**
 * The colours of the carrier the package is filed under, as Add would file it, else of the carrier the shop names; the
 * shop's where it delivers it itself, hasn't shipped it, or there is nothing to send.
 */
private fun pickIdentity(pick: ShopPick, rules: ShopImportRules, language: AppLanguage): CarrierVisualIdentity {
    val shop = CarrierVisualIdentity.platform(rules.shop, rules.name)
    if (pick.byShop || pick.kind == ShopPick.Kind.NotShipped || pick.kind == ShopPick.Kind.Nothing) return shop
    val carrier = pick.number?.let { shopCarrier(it, pick.carrier) }
    if (carrier != null && carrier != CarrierId.Unknown) return CarrierVisualIdentity.of(carrier, language = language)
    return pick.carrier?.let(CarrierVisualIdentity::none) ?: shop
}

/**
 * A card of the pick list drawn as a parcel's on the parcel list, in its room and on its face: its [mark] and, in the
 * date's place, [trailing]; its name, [detail] under it in the secondary ink, "From Amazon" ([shop]), its [lines], and its
 * status in the card's ink, with a tick once [delivered], on the paler face of a past delivery. Read as one.
 */
@Composable
private fun ShopPickCard(
    identity: CarrierVisualIdentity,
    modifier: Modifier,
    trailing: String?,
    name: String,
    detail: String?,
    status: String?,
    shop: String? = null,
    lines: List<String> = emptyList(),
    delivered: Boolean = false,
    mark: @Composable () -> Unit,
) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val shape = ContinuousRoundedShape(Radii.card)
    val surface = colors.resolve(identity.surface)
    val ink = colors.resolve(identity.ink)
    val label = cardLabel(identity.fullName, trailing, name, detail, shop, *lines.toTypedArray(), status)
    Box(
        modifier
            .fillMaxWidth()
            .clearAndSetSemantics { contentDescription = label }
            .clip(shape)
            .background(colors.paper, shape)
            .background(surface.copy(alpha = surface.alpha * if (delivered) 0.35f else 1f), shape)
            .litEdge(shape),
    ) {
        Column(
            Modifier.fillMaxWidth().heightIn(min = 102.dp).padding(horizontal = 15.dp, vertical = 13.dp),
            verticalArrangement = Arrangement.spacedBy(5.dp, Alignment.CenterVertically),
        ) {
            CardHeader(
                mark = mark,
                dates = listOfNotNull(trailing?.let { @Composable { Text(it, color = ink, style = type.caption.sfLines()) } }),
                modifier = Modifier.padding(bottom = 3.dp),
            )
            Column(verticalArrangement = Arrangement.spacedBy(5.dp)) {
                Column(verticalArrangement = Arrangement.spacedBy(3.dp)) {
                    Text(
                        name, color = colors.label, style = type.style(IosTextStyle.Headline, FontWeight.SemiBold).sfLines(),
                        maxLines = 3, overflow = TextOverflow.Ellipsis,
                    )
                    if (detail != null) {
                        Text(detail, color = colors.secondaryText, style = type.footnote.sfLines(), maxLines = 3, overflow = TextOverflow.Ellipsis)
                    }
                }
                if (shop != null) Text(shop, color = colors.secondaryText, style = type.caption.sfLines())
                for (line in lines) Text(line, color = colors.secondaryText, style = type.caption.sfLines())
                if (status != null) {
                    Row(horizontalArrangement = Arrangement.spacedBy(5.dp), verticalAlignment = Alignment.CenterVertically) {
                        if (delivered) PeekSymbol("checkmark", font = type.style(IosTextStyle.Caption2, FontWeight.Light), tint = ink)
                        Text(status, color = ink, style = type.caption.sfLines())
                    }
                }
            }
        }
    }
}

/** What a line's tick shows. */
private enum class TickState { Ticked, Open, InPeek, None }

/**
 * A tick of 28 beside a card: filled in the ink with a check where ticked, a ring where not, a soft disc with a check in
 * the secondary ink where the line is in Peek already, and room alone where it can't be ticked.
 */
@Composable
private fun Tick(state: TickState) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    Box(
        Modifier
            .size(28.dp)
            .clearAndSetSemantics {}
            .then(
                when (state) {
                    TickState.Ticked -> Modifier.background(colors.ink, CircleShape)
                    TickState.Open -> Modifier.border(1.5.dp, colors.secondaryText, CircleShape)
                    TickState.InPeek -> Modifier.background(colors.sheetLine(0.12f), CircleShape)
                    TickState.None -> Modifier
                },
            ),
        contentAlignment = Alignment.Center,
    ) {
        when (state) {
            TickState.Ticked -> PeekSymbol("checkmark", font = type.fixed(13f, FontWeight.Bold), tint = colors.raised)
            TickState.InPeek -> PeekSymbol("checkmark", font = type.fixed(12f, FontWeight.Bold), tint = colors.secondaryText)
            else -> Unit
        }
    }
}

/** What heads a message: Pip, or a check in the success's green on its soft disc. */
private enum class MessageBadge { Pip, Check }

/** A message in the middle of the screen after its [badge], its [line] under it, then its [actions]. */
@Composable
private fun Message(title: String, line: String, badge: MessageBadge, tag: String, actions: @Composable () -> Unit) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    Column(
        Modifier.fillMaxSize().padding(32.dp).testTag(tag),
        verticalArrangement = Arrangement.spacedBy(14.dp, Alignment.CenterVertically),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        when (badge) {
            MessageBadge.Pip -> SmallPip(Modifier.width(56.dp))
            MessageBadge.Check -> Box(
                Modifier.size(58.dp).background(colors.resolve(ExperimentalPalette.deliveredSurface), CircleShape).clearAndSetSemantics {},
                contentAlignment = Alignment.Center,
            ) {
                PeekSymbol("checkmark", font = type.fixed(22f, FontWeight.SemiBold), tint = colors.resolve(ExperimentalPalette.delivered))
            }
        }
        Text(
            title, Modifier.semantics { liveRegion = LiveRegionMode.Polite },
            color = colors.ink, style = type.style(IosTextStyle.Title2, FontWeight.Bold).sfLines(), textAlign = TextAlign.Center,
        )
        Text(line, color = colors.secondaryText, style = type.body.sfLines(), textAlign = TextAlign.Center)
        Box(Modifier.height(6.dp))
        actions()
    }
}

/**
 * A sheet's two ways on: [words] (Not now), where there are some, and [main], the filled button that takes the room
 * left. At the accessibility sizes [words] stand under it, as a message's actions do.
 */
@Composable
private fun Actions(modifier: Modifier, words: (@Composable () -> Unit)?, main: @Composable (room: Modifier) -> Unit) {
    if (words != null && PeekTheme.dynamicTypeSize.isAccessibilitySize) {
        Column(modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(8.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            main(Modifier.fillMaxWidth())
            words()
        }
    } else {
        Row(modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(16.dp), verticalAlignment = Alignment.CenterVertically) {
            words?.invoke()
            main(Modifier.weight(1f))
        }
    }
}

/** Words that act as a button, in the ink: Not now, Done. */
@Composable
private fun TextAction(text: String, tag: String, action: () -> Unit, enabled: Boolean = true) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    Text(
        text,
        Modifier
            .testTag(tag)
            .button(interactionSource = null, indication = PlainPress, enabled = enabled, role = Role.Button, onClick = action)
            .padding(horizontal = 8.dp, vertical = 12.dp),
        color = if (enabled) colors.ink else colors.tertiaryLabel,
        style = type.style(IosTextStyle.Body, FontWeight.SemiBold).sfLines(),
    )
}

/**
 * The read's page, made in this window and given to the read; torn down as the read's screen moves on. [hidden] where
 * it lies under the app's own screen, a read on opening's: then TalkBack, focus and touches never reach it.
 */
@SuppressLint("ViewConstructor") // Made in code alone.
internal class ShopReadHolder(context: Context, private val read: ShopRead, pages: ShopWebPages, private val hidden: Boolean = false) : FrameLayout(context) {
    private val page: ShopWebPage? = try {
        pages.page(context, read.profile, read.rules.computer == true, read::keeps, read)
    } catch (_: RuntimeException) {
        null
    }

    init {
        if (hidden) {
            importantForAccessibility = IMPORTANT_FOR_ACCESSIBILITY_NO_HIDE_DESCENDANTS
            descendantFocusability = FOCUS_BLOCK_DESCENDANTS
        }
        page?.let { addView(it.view, LayoutParams(MATCH_PARENT, MATCH_PARENT)) }
        read.attach(page)
    }

    @SuppressLint("ClickableViewAccessibility") // Nothing to click: a hidden page takes no touch.
    override fun dispatchTouchEvent(event: MotionEvent): Boolean = if (hidden) false else super.dispatchTouchEvent(event)

    fun release() {
        val page = page ?: return
        read.detach(page)
        removeView(page.view)
        page.tearDown()
    }
}

/** The bar's height, as the sign-in frame's. */
private val BAR_HEIGHT = 60.dp

/** A message's button: wide enough that a short word (Done) doesn't make it a circle. */
private val MESSAGE_BUTTON = Modifier.widthIn(min = 160.dp)

internal fun shopReadPickTag(key: String) = "shopRead.pick.$key"

internal const val SHOP_READ = "shopRead"
internal const val SHOP_READ_CLOSE = "shopRead.close"
internal const val SHOP_READ_READING = "shopRead.reading"
internal const val SHOP_READ_PROGRESS = "shopRead.progress"
internal const val SHOP_READ_FOUND = "shopRead.found"
internal const val SHOP_READ_DELIVERED = "shopRead.delivered"
internal const val SHOP_READ_PICK = "shopRead.pick"
internal const val SHOP_READ_ALL = "shopRead.all"
internal const val SHOP_READ_ADD = "shopRead.add"
internal const val SHOP_READ_NOT_NOW = "shopRead.notNow"
internal const val SHOP_READ_NOTHING = "shopRead.nothing"
internal const val SHOP_READ_ALL_IN_PEEK = "shopRead.allInPeek"
internal const val SHOP_READ_FAILED = "shopRead.failed"
internal const val SHOP_READ_AGAIN = "shopRead.again"
internal const val SHOP_READ_KEPT = "shopRead.kept"
internal const val SHOP_READ_AGAIN_KEPT = "shopRead.readAgain"
internal const val SHOP_READ_DONE = "shopRead.done"
internal const val SHOP_READ_ERROR = "shopRead.error"
internal const val SHOP_READ_SEND_OFFER = "shopRead.send.offer"
internal const val SHOP_READ_SEND_RESULT = "shopRead.send.result"
internal const val SHOP_READ_SEND = "shopRead.send"
internal const val SHOP_READ_SEND_PREPARING = "shopRead.send.preparing"
internal const val SHOP_READ_SEND_PICTURE = "shopRead.send.picture"
internal const val SHOP_READ_SEND_NOT_NOW = "shopRead.send.notNow"
internal const val SHOP_READ_SEND_SEND = "shopRead.send.send"
