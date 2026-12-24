package com.plhery.peekdeliverytracker.ui.deliveries

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.EnterTransition
import androidx.compose.animation.ExitTransition
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.snap
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.onClick
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import com.plhery.peekdeliverytracker.core.DateParser
import com.plhery.peekdeliverytracker.core.ExperimentalPalette
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.ParcelOrder
import com.plhery.peekdeliverytracker.core.activeTrackingCarrier
import com.plhery.peekdeliverytracker.core.badgeShop
import com.plhery.peekdeliverytracker.core.currentEvent
import com.plhery.peekdeliverytracker.core.displayDate
import com.plhery.peekdeliverytracker.core.isFinal
import com.plhery.peekdeliverytracker.core.lookStage
import com.plhery.peekdeliverytracker.core.metadata
import com.plhery.peekdeliverytracker.core.orderStatus
import com.plhery.peekdeliverytracker.ui.LocalLanguage
import com.plhery.peekdeliverytracker.ui.LocalLocalizer
import com.plhery.peekdeliverytracker.ui.draw.ContinuousRoundedShape
import com.plhery.peekdeliverytracker.ui.draw.experimentalSurface
import com.plhery.peekdeliverytracker.ui.symbols.PeekSymbol
import com.plhery.peekdeliverytracker.ui.theme.IosTextStyle
import com.plhery.peekdeliverytracker.ui.theme.LocalCarrierIdentities
import com.plhery.peekdeliverytracker.ui.theme.Motion
import com.plhery.peekdeliverytracker.ui.passport.NewStampLine
import com.plhery.peekdeliverytracker.ui.theme.PeekTheme
import com.plhery.peekdeliverytracker.ui.theme.PressStyle
import com.plhery.peekdeliverytracker.ui.theme.SensoryFeedback
import com.plhery.peekdeliverytracker.ui.theme.SensoryFeedbackEffect
import com.plhery.peekdeliverytracker.ui.theme.button
import com.plhery.peekdeliverytracker.ui.theme.monospacedDigit
import com.plhery.peekdeliverytracker.ui.theme.oneLine
import com.plhery.peekdeliverytracker.ui.theme.sfLines
import java.time.Instant
import java.util.UUID

/**
 * `ExperimentalArchiveShelf` (A-S39): the archived parcels under the deliveries, and the archived orders after them,
 * behind a header that names them and counts them, its chevron turned up while they show. A tap shows or hides them
 * with a snappy 0.3 s fade and slide from the top, and a selection tick; at once under Reduce Motion. `selected` is the
 * parcel or order shown beside the list; `onLongClick`, `rowModifier` and `orderModifier` are the list's for each row,
 * as on [ArchivedParcelGroup]. An order's row opens its page as a parcel's does ([onOpen]).
 */
@Composable
fun ArchiveShelf(
    parcels: List<Parcel>,
    expanded: Boolean,
    onExpandedChange: (Boolean) -> Unit,
    onOpen: (UUID) -> Unit,
    modifier: Modifier = Modifier,
    selected: UUID? = null,
    onLongClick: ((Parcel) -> Unit)? = null,
    rowModifier: @Composable (Parcel) -> Modifier = { Modifier },
    orders: List<ParcelOrder> = emptyList(),
    orderModifier: @Composable (ParcelOrder) -> Modifier = { Modifier },
) {
    val localizer = LocalLocalizer.current
    // The localizer is the same in every language: its words are written again as the language changes.
    val language = LocalLanguage.current
    val title = remember(localizer, language) { localizer.text("app.archived") }
    val hint = remember(localizer, language, expanded) { localizer.text(if (expanded) "design.hideArchive" else "design.showArchive") }
    val state = remember(localizer, language, expanded) {
        localizer.text(if (expanded) "passport.expansionState.expanded" else "passport.expansionState.collapsed")
    }
    val reduceMotion = PeekTheme.reduceMotion
    SensoryFeedbackEffect(SensoryFeedback.Selection, expanded)
    Column(modifier, verticalArrangement = Arrangement.spacedBy(8.dp)) {
        ArchiveShelfHeader(
            title = title,
            count = parcels.size + orders.size,
            expanded = expanded,
            label = cardLabel(title, (parcels.size + orders.size).toString()),
            state = state,
            hint = hint,
            onToggle = { onExpandedChange(!expanded) },
        )
        val spring = Motion.snappy<Float>(0.3, extraBounce = 0.02)
        val springSize = Motion.snappy<androidx.compose.ui.unit.IntSize>(0.3, extraBounce = 0.02)
        val springOffset = Motion.snappy<IntOffset>(0.3, extraBounce = 0.02)
        AnimatedVisibility(
            visible = expanded,
            // `.transition(.opacity.combined(with: .move(edge: .top)))`, the rows below making room as it comes.
            enter = if (reduceMotion) EnterTransition.None else
                fadeIn(spring) + slideInVertically(springOffset) { -it } + expandVertically(springSize, Alignment.Top, clip = false),
            exit = if (reduceMotion) ExitTransition.None else
                fadeOut(spring) + slideOutVertically(springOffset) { -it } + shrinkVertically(springSize, Alignment.Top, clip = false),
        ) {
            ArchivedParcelGroup(
                parcels, onOpen, selected = selected, onLongClick = onLongClick, rowModifier = rowModifier, orders = orders,
                orderModifier = orderModifier,
            )
        }
    }
}

/**
 * The shelf's header: the archive box, `title` ("Archived"), the count in brackets and the chevron, all secondary, a
 * lift under the finger. One button, read as "Archived, n" with whether it is open (`state`), as a passport's details
 * are, whose action shows or hides the archive.
 */
@Composable
private fun ArchiveShelfHeader(title: String, count: Int, expanded: Boolean, label: String, state: String, hint: String, onToggle: () -> Unit) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val reduceMotion = PeekTheme.reduceMotion
    val turn by animateFloatAsState(
        if (expanded) 180f else 0f,
        if (reduceMotion) snap() else Motion.snappy(0.3, extraBounce = 0.02),
        label = "chevron",
    )
    Row(
        Modifier
            .clearAndSetSemantics {
                contentDescription = label
                stateDescription = state
                role = Role.Button
                onClick(label = hint) {
                    onToggle()
                    true
                }
            }
            .button(interactionSource = null, indication = PressStyle.ExperimentalLift, onClick = onToggle)
            .fillMaxWidth()
            .heightIn(min = 44.dp)
            .padding(horizontal = 2.dp, vertical = 9.dp),
        horizontalArrangement = Arrangement.spacedBy(9.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Box(Modifier.width(22.dp), contentAlignment = Alignment.Center) {
            PeekSymbol("archivebox", font = type.subheadline, tint = colors.secondaryText)
        }
        Text(title, color = colors.secondaryText, style = type.subheadline.sfLines())
        Spacer(Modifier.weight(1f))
        // `Spacer(minLength: 6)` between the words and the count, and 9 on either side of it.
        Text("($count)", Modifier.padding(start = 6.dp), color = colors.secondaryText, style = type.caption.monospacedDigit().sfLines())
        PeekSymbol(
            "chevron.down",
            Modifier.graphicsLayer { rotationZ = turn },
            font = type.style(IosTextStyle.Caption, FontWeight.Normal),
            tint = colors.secondaryText,
        )
    }
}

/**
 * `ExperimentalArchivedParcelGroup`: archived parcels' rows on one surface (corner 18, no shadow), then archived orders'
 * ([ArchivedOrderRow]), each but the last with a hairline under it from past its symbol. The list uses it for a
 * search's archived results too. For each parcel's row, `onLongClick` is the list's card menu (Swift's `menu: (Parcel)
 * -> CardMenu`) and `rowModifier` what else the list puts on it, such as the zoom into the parcel's page; an order's
 * row has `orderModifier`, and no menu.
 */
@Composable
fun ArchivedParcelGroup(
    parcels: List<Parcel>,
    onOpen: (UUID) -> Unit,
    modifier: Modifier = Modifier,
    selected: UUID? = null,
    onLongClick: ((Parcel) -> Unit)? = null,
    rowModifier: @Composable (Parcel) -> Modifier = { Modifier },
    orders: List<ParcelOrder> = emptyList(),
    orderModifier: @Composable (ParcelOrder) -> Modifier = { Modifier },
) {
    val hairline = with(LocalDensity.current) { 1.toDp() }
    val divider = PeekTheme.colors.divider
    val last = parcels.size + orders.size - 1
    @Composable
    fun Hairline(index: Int) {
        if (index < last) {
            Box(
                Modifier
                    .padding(start = 48.dp)
                    .fillMaxWidth()
                    .height(hairline)
                    .background(divider),
            )
        }
    }
    Column(modifier.experimentalSurface(cornerRadius = 18.dp, shadow = false)) {
        parcels.forEachIndexed { index, parcel ->
            key(parcel.id) {
                ArchivedParcelRow(
                    parcel, onOpen = { onOpen(parcel.id) }, modifier = rowModifier(parcel), selected = parcel.id == selected,
                    onLongClick = onLongClick?.let { { it(parcel) } },
                )
                // The stamps the parcel earned that the passport hasn't shown yet, on a line under its row.
                NewStampLine(parcel.id, PeekTheme.colors.paper, tucked = false)
                Hairline(index)
            }
        }
        orders.forEachIndexed { index, order ->
            key(order.id) {
                ArchivedOrderRow(order, onOpen = { onOpen(order.id) }, modifier = orderModifier(order), selected = order.id == selected)
                Hairline(parcels.size + index)
            }
        }
    }
}

/**
 * An archived order's row, drawn as an archived parcel's ([ArchivedParcelRow]): a shipping box in its shop's ink, or in
 * the ink of no carrier for one that names none ([orderIdentity]), as the iPhone's `ArchivedOrderRow` draws it; its name,
 * its shop (or "Order") and where it stands, and the day it was archived. One button, its texts read together, that
 * opens the order's page; selected while that page shows beside the list. No menu: its page's ••• has Restore and
 * Delete permanently.
 */
@Composable
fun ArchivedOrderRow(order: ParcelOrder, onOpen: () -> Unit, modifier: Modifier = Modifier, selected: Boolean = false) {
    val localizer = LocalLocalizer.current
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val large = PeekTheme.dynamicTypeSize.isAccessibilitySize
    val mark = localizer.text("order.mark")
    val identity = orderIdentity(order, mark)
    val detail = "${order.fromShop?.name ?: mark} · ${localizer.orderStatus(order)}"
    val date = order.archivedAt?.let(DateParser::date)?.let(localizer::shortDate)
    val lines = if (large) Int.MAX_VALUE else 1
    Row(
        modifier
            .testTag(ARCHIVED_ORDER_ROW)
            .cardTouches(
                cardLabel(order.label, detail, date), hint = null, selected = selected, onOpen = onOpen, onLongClick = null,
                indication = ArchivedRowPress,
            )
            .then(if (selected) Modifier.background(colors.ink.copy(alpha = colors.ink.alpha * 0.08f)) else Modifier)
            .fillMaxWidth()
            .heightIn(min = 58.dp)
            .padding(horizontal = 13.dp, vertical = if (large) 10.dp else 0.dp),
        horizontalArrangement = Arrangement.spacedBy(10.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        if (!large) {
            Box(Modifier.width(28.dp).testTag(ARCHIVED_ORDER_SYMBOL), contentAlignment = Alignment.Center) {
                PeekSymbol("shippingbox", font = type.subheadline, tint = colors.resolve(identity.ink))
            }
        }
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(3.dp)) {
            Text(
                order.label, color = colors.label, style = type.style(IosTextStyle.Subheadline, FontWeight.SemiBold).sfLines(),
                maxLines = lines, overflow = TextOverflow.Ellipsis,
            )
            Text(detail, color = colors.secondaryText, style = type.caption.sfLines(), maxLines = lines, overflow = TextOverflow.Ellipsis)
            if (large && date != null) ArchivedDate(date)
        }
        Spacer(Modifier.width(6.dp))
        if (!large && date != null) ArchivedDate(date)
        PeekSymbol("chevron.right", font = type.style(IosTextStyle.Caption2, FontWeight.Bold), tint = colors.tertiaryLabel)
    }
}

/** An archived order's row on the shelf. */
const val ARCHIVED_ORDER_ROW = "deliveries.archivedOrder"

/** The symbol at the start of an archived order's row. */
const val ARCHIVED_ORDER_SYMBOL = "deliveries.archivedOrder.symbol"

/**
 * `ExperimentalArchivedParcelRow` (A-S40): an archived parcel's stage symbol in its tint, its name with its note mark,
 * its carrier and status with the pill naming its shop after them ([ShopBadge]), and the day it was delivered or
 * archived, on one line each; while the list is searching, the
 * name marks the match and a match in the note shows its few words, as on a parcel's card; at the accessibility sizes the symbol goes and the words
 * wrap, with the day under them. One button, its texts read together, selected while the parcel is shown beside the
 * list; tinted with the ink then. A lift under the finger; a long press calls `onLongClick` ([cardTouches]). A pointer
 * over it lights it up, and the keyboard's focus rings it, in its 18-point continuous shape (`cardMenu(menu, shape:)`).
 */
@Composable
fun ArchivedParcelRow(
    parcel: Parcel,
    onOpen: () -> Unit,
    modifier: Modifier = Modifier,
    selected: Boolean = false,
    onLongClick: (() -> Unit)? = null,
) {
    val localizer = LocalLocalizer.current
    val language = LocalLanguage.current
    val identities = LocalCarrierIdentities.current ?: return
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    // At the largest text sizes the row gives its words the width, and the date goes under them.
    val large = PeekTheme.dynamicTypeSize.isAccessibilitySize
    val name = parcel.label.ifEmpty { localizer.text("common.parcel") }
    val detail = "${identities.displayName(parcel.activeTrackingCarrier, language)} · ${localizer.parcelStatus(parcel)}"
    val date = parcel.archivedDisplayDate?.let(localizer::shortDate)
    val lines = if (large) Int.MAX_VALUE else 1
    val nameMarks = listSearchMarks(parcel.label)
    val noteHit = listNoteMatch(parcel)
    val shop = parcel.badgeShop
    val fromShop = shop?.let { localizer.text("parcel.fromShop", mapOf("shop" to it.name)) }

    Row(
        modifier
            .cardTouches(cardLabel(name, noteHeard(parcel, noteHit, localizer), fromShop, detail, date), hint = null, selected = selected, onOpen = onOpen, onLongClick = onLongClick, indication = ArchivedRowPress)
            .then(if (selected) Modifier.background(colors.ink.copy(alpha = colors.ink.alpha * 0.08f)) else Modifier)
            .fillMaxWidth()
            .heightIn(min = 58.dp)
            .padding(horizontal = 13.dp, vertical = if (large) 10.dp else 0.dp),
        horizontalArrangement = Arrangement.spacedBy(10.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        if (!large) {
            Box(Modifier.width(28.dp), contentAlignment = Alignment.Center) {
                PeekSymbol(
                    parcel.lookStage?.metadata?.symbol ?: "shippingbox.fill",
                    font = type.subheadline,
                    tint = colors.resolve(ExperimentalPalette.tint(parcel)),
                )
            }
        }
        // A row with a pill keeps its words 8 points from its edges, for the line the pill takes where it is short of room.
        val apart = if (shop != null && !large) 8.dp else 0.dp
        Column(Modifier.weight(1f).padding(vertical = apart), verticalArrangement = Arrangement.spacedBy(3.dp)) {
            val (marked, markContent) = noteMarked(name, parcel)
            SearchMarkedText(
                marked, nameMarks, Modifier, color = colors.label, style = type.style(IosTextStyle.Subheadline, FontWeight.SemiBold).sfLines(),
                maxLines = lines, inlineContent = markContent,
            )
            if (noteHit != null) NoteMatchLine(noteHit)
            // The carrier keeps its room, and the pill takes what it leaves; at the largest sizes it goes under it.
            val badge: (@Composable () -> Unit)? = shop?.let { { ShopBadge(it.name) } }
            if (large) {
                Text(detail, color = colors.secondaryText, style = type.caption.sfLines(), maxLines = lines, overflow = TextOverflow.Ellipsis)
                badge?.invoke()
            } else {
                WithShopBadge(badge) {
                    Text(detail, color = colors.secondaryText, style = type.caption.sfLines(), maxLines = lines, overflow = TextOverflow.Ellipsis)
                }
            }
            if (large && date != null) ArchivedDate(date)
        }
        // `Spacer(minLength: 6)`: the words take what the date leaves them.
        Spacer(Modifier.width(6.dp))
        if (!large && date != null) ArchivedDate(date)
        PeekSymbol("chevron.right", font = type.style(IosTextStyle.Caption2, FontWeight.Bold), tint = colors.tertiaryLabel)
    }
}

@Composable
private fun ArchivedDate(date: String) {
    val type = PeekTheme.type
    Text(
        date, color = PeekTheme.colors.secondaryText,
        style = type.style(IosTextStyle.Caption, FontWeight.SemiBold).monospacedDigit().sfLines().oneLine(), maxLines = 1,
        overflow = TextOverflow.Ellipsis,
    )
}

/** The day an archived parcel was delivered or returned, else the day it was archived. */
private val Parcel.archivedDisplayDate: Instant?
    get() = currentEvent?.takeIf { it.stage.isFinal }?.displayDate ?: archivedAt?.let(DateParser::date)

/** ExperimentalLiftButtonStyle on an archived row, lit up under a pointer and ringed in the row's shape. */
private val ArchivedRowPress = PressStyle.ExperimentalLift.copy(shape = ContinuousRoundedShape(18.dp), hover = true)
