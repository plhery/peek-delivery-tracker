package com.plhery.peekdeliverytracker.ui.settings

import android.annotation.SuppressLint
import android.content.Context
import android.view.MotionEvent
import android.view.ViewGroup.LayoutParams.MATCH_PARENT
import android.widget.FrameLayout
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.WindowInsetsSides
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
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import com.plhery.peekdeliverytracker.core.ExperimentalPalette
import com.plhery.peekdeliverytracker.core.ShopPick
import com.plhery.peekdeliverytracker.core.ShopPickList
import com.plhery.peekdeliverytracker.core.ShopPickOrder
import com.plhery.peekdeliverytracker.core.api.TrackingStage
import com.plhery.peekdeliverytracker.ui.LocalLanguage
import com.plhery.peekdeliverytracker.ui.LocalLocalizer
import com.plhery.peekdeliverytracker.ui.deliveries.PlainPress
import com.plhery.peekdeliverytracker.ui.deliveries.localized
import com.plhery.peekdeliverytracker.ui.draw.CapsuleShape
import com.plhery.peekdeliverytracker.ui.draw.ContinuousRoundedShape
import com.plhery.peekdeliverytracker.ui.draw.stroke
import com.plhery.peekdeliverytracker.ui.friends.ProminentButton
import com.plhery.peekdeliverytracker.ui.sheet.BAR_ROW
import com.plhery.peekdeliverytracker.ui.sheet.FullScreenCover
import com.plhery.peekdeliverytracker.ui.symbols.PeekSymbol
import com.plhery.peekdeliverytracker.ui.symbols.SymbolScale
import com.plhery.peekdeliverytracker.ui.theme.GlassSurface
import com.plhery.peekdeliverytracker.ui.theme.IosTextStyle
import com.plhery.peekdeliverytracker.ui.theme.PeekTheme
import com.plhery.peekdeliverytracker.ui.theme.PressStyle
import com.plhery.peekdeliverytracker.ui.theme.button
import com.plhery.peekdeliverytracker.ui.theme.sfLines
import java.time.ZoneId

/**
 * A read of a shop's site over the whole window: "Reading your {{shop}} orders…" with its progress while the shop's pages
 * load out of sight, then the pick list, or that there was nothing to add, or that a page didn't load. It holds [read]
 * while there is one and keeps it on its way down. [onAdd] adds what the reader ticked; [onAgain] reads again;
 * [onClose] from ‹, Not now, Done and the system's back.
 */
@Composable
internal fun ShopReadCover(
    read: ShopRead?,
    pages: ShopWebPages,
    onAdd: (ShopRead, ShopPickList) -> Unit,
    onAgain: (ShopRead) -> Unit,
    onClose: () -> Unit,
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
        shown?.let { key(it) { ShopReadScreen(it, pages, onAdd, onAgain, onClose) } }
    }
}

@Composable
private fun ShopReadScreen(
    read: ShopRead,
    pages: ShopWebPages,
    onAdd: (ShopRead, ShopPickList) -> Unit,
    onAgain: (ShopRead) -> Unit,
    close: () -> Unit,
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
            when (val state = read.state) {
                ShopReadState.Reading -> Reading(read, pages)
                is ShopReadState.Picking -> PickList(read, state.list, onAdd, close)
                ShopReadState.Nothing -> Message(localized("shopImport.nothing.title"), localized("shopImport.nothing.line"), SHOP_READ_NOTHING) {
                    ProminentButton(localized("shopImport.done"), MESSAGE_BUTTON, tag = SHOP_READ_DONE, wide = false, action = close)
                }
                // The sign-in frame takes over from a sign-in or a check: nothing to show meanwhile.
                ShopReadState.SignedOut, ShopReadState.Check -> Unit
                ShopReadState.Failed -> Message(localizer.text("shopImport.loadFailed", mapOf("shop" to read.rules.name)), null, SHOP_READ_FAILED) {
                    ProminentButton(localized("app.tryAgain"), MESSAGE_BUTTON, tag = SHOP_READ_AGAIN, wide = false) { onAgain(read) }
                    TextAction(localized("shopImport.done"), SHOP_READ_DONE, close)
                }
            }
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
 * The read under way: the shop's page, full size and out of sight under the app's ground, as the read loads it, and
 * over it "Reading your {{shop}} orders…" with a thin line of how far it is.
 */
@Composable
private fun Reading(read: ShopRead, pages: ShopWebPages) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val localizer = LocalLocalizer.current
    Box(Modifier.fillMaxSize()) {
        AndroidView(
            factory = { context -> ShopReadHolder(context, read, pages) },
            modifier = Modifier.fillMaxSize(),
            onRelease = { it.release() },
        )
        Column(
            Modifier.fillMaxSize().background(colors.background).padding(32.dp).testTag(SHOP_READ_READING),
            verticalArrangement = Arrangement.spacedBy(18.dp, Alignment.CenterVertically),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            Text(
                localizer.text("shopImport.reading", mapOf("shop" to read.rules.name)),
                Modifier.semantics { liveRegion = LiveRegionMode.Polite },
                color = colors.ink, style = type.headline.sfLines(), textAlign = TextAlign.Center,
            )
            Box(Modifier.widthIn(max = 220.dp).fillMaxWidth().height(4.dp).background(colors.divider, CapsuleShape)) {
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
}

/**
 * The pick list (the design's P1): "Pick what to follow" with Select all, the orders with something still to come,
 * then those delivered, newest first, each a card with its day, its first item and how many more, and a line for each
 * package with its tick; under it Not now and Add n parcels. Counted once as it shows ("shop-import-pick-shown").
 */
@Composable
private fun PickList(read: ShopRead, list: ShopPickList, onAdd: (ShopRead, ShopPickList) -> Unit, close: () -> Unit) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val localizer = LocalLocalizer.current
    val count = read.picked(list).size
    Column(Modifier.fillMaxSize().testTag(SHOP_READ_PICK)) {
        Column(
            Modifier.fillMaxWidth().weight(1f).verticalScroll(rememberScrollState()).padding(horizontal = 24.dp, vertical = 8.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp),
        ) {
            Row(Modifier.fillMaxWidth().padding(bottom = 6.dp), verticalAlignment = Alignment.CenterVertically) {
                Text(
                    localized("shopImport.pick.title"), Modifier.weight(1f).semantics { heading() },
                    color = colors.ink, style = type.style(IosTextStyle.Title2, FontWeight.Bold).sfLines(),
                )
                Text(
                    localized("shopImport.pick.all"),
                    Modifier
                        .testTag(SHOP_READ_ALL)
                        .button(interactionSource = null, indication = PlainPress, enabled = !read.adding, role = Role.Button) { read.tickAll(list) }
                        .padding(vertical = 8.dp, horizontal = 2.dp),
                    color = colors.ink, style = type.subheadline.sfLines().copy(textDecoration = TextDecoration.Underline),
                )
            }
            if (list.onTheWay.isNotEmpty()) Section(localized("shopImport.pick.onTheWay"), list.onTheWay, read)
            if (list.delivered.isNotEmpty()) Section(localized("shopImport.pick.delivered"), list.delivered, read)
        }
        read.failure?.let { failure ->
            Text(
                failure,
                Modifier.fillMaxWidth().padding(horizontal = 24.dp).padding(top = 10.dp).testTag(SHOP_READ_ERROR)
                    .semantics { liveRegion = LiveRegionMode.Polite },
                color = colors.warning, style = type.footnote.sfLines(), textAlign = TextAlign.Center,
            )
        }
        Row(
            Modifier.fillMaxWidth().padding(horizontal = 24.dp, vertical = 12.dp),
            horizontalArrangement = Arrangement.spacedBy(16.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            TextAction(localized("shopImport.notNow"), SHOP_READ_NOT_NOW, close, enabled = !read.adding)
            ProminentButton(
                localizer.text("shopImport.pick.add.many", mapOf("count" to count)),
                Modifier.weight(1f), enabled = count > 0, tag = SHOP_READ_ADD, working = read.adding,
            ) { onAdd(read, list) }
        }
    }
}

@Composable
private fun Section(title: String, orders: List<ShopPickOrder>, read: ShopRead) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val locale = LocalLanguage.current.locale
    Text(
        title.uppercase(locale), Modifier.padding(top = 8.dp, start = 2.dp).semantics { heading() },
        color = colors.secondaryText, style = type.tracking(type.style(IosTextStyle.Caption, FontWeight.SemiBold), 1.5f).sfLines(),
    )
    orders.forEach { OrderCard(it, read) }
}

/** An order: the day it was ordered, its first item and how many more, then a line for each of its packages. */
@Composable
private fun OrderCard(order: ShopPickOrder, read: ShopRead) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val localizer = LocalLocalizer.current
    val locale = LocalLanguage.current.locale
    val shape = ContinuousRoundedShape(20.dp)
    Column(
        Modifier
            .fillMaxWidth()
            .background(colors.raised, shape)
            .stroke(0.5.dp, colors.sheetLine(0.25f), shape)
            .padding(horizontal = 18.dp, vertical = 16.dp)
            .testTag(shopReadOrderTag(order.order.orEmpty())),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Column(Modifier.semantics(mergeDescendants = true) { heading() }, verticalArrangement = Arrangement.spacedBy(4.dp)) {
            order.placed?.let { day ->
                val date = localizer.shortDate(day.atTime(12, 0).atZone(ZoneId.systemDefault()).toInstant())
                Text(
                    localizer.text("shopImport.pick.ordered", mapOf("date" to date)).uppercase(locale),
                    color = colors.secondaryText, style = type.tracking(type.style(IosTextStyle.Caption, FontWeight.Medium), 1.2f).sfLines(),
                )
            }
            val first = order.items.firstOrNull()
            if (first != null) {
                val more = order.items.size - 1
                Text(
                    if (more > 0) localizer.text("shopImport.pick.more", mapOf("item" to first, "n" to more)) else first,
                    color = colors.ink, style = type.headline.sfLines(), maxLines = 2,
                )
            }
        }
        order.picks.forEach { PickLine(it, order, read) }
    }
}

/**
 * A package's line: its tick (filled where ticked, a ring where not, dashed where it can't be), what carries it ("Package
 * 1 of 2 · DHL", "{{shop}} delivers", or not shipped yet), the shop's words for where it is, and what is in it where its
 * order has several packages. TalkBack reads it as one checkbox.
 */
@Composable
private fun PickLine(pick: ShopPick, order: ShopPickOrder, read: ShopRead) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val localizer = LocalLocalizer.current
    val added = pick.key in read.done
    val inPeek = pick.kind == ShopPick.Kind.InPeek || added
    val pickable = pick.pickable && !added
    val ticked = read.ticked(pick)
    val carrier = when {
        pick.kind == ShopPick.Kind.NotShipped -> localized("shopImport.pick.notShipped")
        pick.kind == ShopPick.Kind.Nothing -> localized("shopImport.pick.nothing")
        pick.byShop -> localizer.text("shopImport.pick.shopDelivers", mapOf("shop" to read.rules.name))
        else -> pick.carrier
    }
    val title = listOfNotNull(
        if (pick.of > 1) localizer.text("shopImport.pick.package", mapOf("i" to pick.index, "n" to pick.of)) else null,
        carrier,
    ).joinToString(" · ")
    val line = when (pick.kind) {
        ShopPick.Kind.NotShipped -> localized("shopImport.pick.notShippedLine")
        ShopPick.Kind.Nothing -> null
        else -> pick.status
    }
    val stateWords = when {
        inPeek -> localizer.text("shopImport.pick.inPeek")
        else -> null
    }
    Row(
        Modifier
            .fillMaxWidth()
            .alpha(if (pickable) 1f else 0.55f)
            .testTag(shopReadPickTag(pick.key))
            .then(
                if (pickable) {
                    Modifier.toggleable(ticked, interactionSource = null, indication = PlainPress, enabled = !read.adding, role = Role.Checkbox) {
                        read.tick(pick, it)
                    }
                } else {
                    Modifier
                },
            )
            .semantics(mergeDescendants = true) {},
        horizontalArrangement = Arrangement.spacedBy(14.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Tick(ticked, pickable)
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                if (title.isNotEmpty()) {
                    Text(title, Modifier.weight(1f, fill = false), color = colors.ink, style = type.style(IosTextStyle.Subheadline, FontWeight.SemiBold).sfLines())
                }
                if (stateWords != null) {
                    Row(
                        Modifier.background(colors.divider, CapsuleShape).padding(horizontal = 9.dp, vertical = 3.dp),
                        horizontalArrangement = Arrangement.spacedBy(4.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        PeekSymbol("checkmark", font = type.style(IosTextStyle.Caption2, FontWeight.Bold), tint = colors.secondaryText)
                        Text(stateWords, color = colors.secondaryText, style = type.caption.sfLines(), maxLines = 1)
                    }
                }
            }
            if (line != null) {
                Text(
                    line,
                    color = when {
                        pick.kind == ShopPick.Kind.NotShipped -> colors.secondaryText
                        pick.stage == TrackingStage.Delivered -> colors.secondaryText
                        pick.stage == TrackingStage.OutForDelivery -> colors.resolve(ExperimentalPalette.delivered)
                        else -> colors.resolve(ExperimentalPalette.transit)
                    },
                    style = type.subheadline.sfLines(),
                )
            }
            if (order.picks.size > 1 && pick.items.isNotEmpty()) {
                Text(pick.items.joinToString(", "), color = colors.secondaryText, style = type.footnote.sfLines(), maxLines = 2)
            }
        }
    }
}

/** A tick of 28: filled in the ink with a check where ticked, a ring where not, a faint ring where it can't be. */
@Composable
private fun Tick(ticked: Boolean, pickable: Boolean) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    Box(
        Modifier
            .size(28.dp)
            .then(
                when {
                    ticked -> Modifier.background(colors.ink, CircleShape)
                    pickable -> Modifier.border(1.5.dp, colors.secondaryText, CircleShape)
                    else -> Modifier.border(1.5.dp, colors.divider, CircleShape)
                },
            ),
        contentAlignment = Alignment.Center,
    ) {
        if (ticked) PeekSymbol("checkmark", font = type.fixed(13f, FontWeight.Bold), tint = colors.background)
    }
}

/** A message in the middle of the screen, its [line] under it, then its [actions]. */
@Composable
private fun Message(title: String, line: String?, tag: String, actions: @Composable () -> Unit) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    Column(
        Modifier.fillMaxSize().padding(32.dp).testTag(tag),
        verticalArrangement = Arrangement.spacedBy(14.dp, Alignment.CenterVertically),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Text(
            title, Modifier.semantics { liveRegion = LiveRegionMode.Polite },
            color = colors.ink, style = type.style(IosTextStyle.Title3, FontWeight.SemiBold).sfLines(), textAlign = TextAlign.Center,
        )
        if (line != null) Text(line, color = colors.secondaryText, style = type.body.sfLines(), textAlign = TextAlign.Center)
        Box(Modifier.height(6.dp))
        actions()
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
internal class ShopReadHolder(context: Context, read: ShopRead, pages: ShopWebPages, private val hidden: Boolean = false) : FrameLayout(context) {
    private val page: ShopWebPage? = try {
        pages.page(context, read.profile, read::keeps, read)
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
        removeView(page.view)
        page.tearDown()
    }
}

/** The bar's height, as the sign-in frame's. */
private val BAR_HEIGHT = 60.dp

/** A message's button: wide enough that a short word (Done) doesn't make it a circle. */
private val MESSAGE_BUTTON = Modifier.widthIn(min = 160.dp)

internal fun shopReadOrderTag(order: String) = "shopRead.order.$order"
internal fun shopReadPickTag(key: String) = "shopRead.pick.$key"

internal const val SHOP_READ = "shopRead"
internal const val SHOP_READ_CLOSE = "shopRead.close"
internal const val SHOP_READ_READING = "shopRead.reading"
internal const val SHOP_READ_PROGRESS = "shopRead.progress"
internal const val SHOP_READ_PICK = "shopRead.pick"
internal const val SHOP_READ_ALL = "shopRead.all"
internal const val SHOP_READ_ADD = "shopRead.add"
internal const val SHOP_READ_NOT_NOW = "shopRead.notNow"
internal const val SHOP_READ_NOTHING = "shopRead.nothing"
internal const val SHOP_READ_FAILED = "shopRead.failed"
internal const val SHOP_READ_AGAIN = "shopRead.again"
internal const val SHOP_READ_DONE = "shopRead.done"
internal const val SHOP_READ_ERROR = "shopRead.error"
