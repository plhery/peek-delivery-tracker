package com.plhery.peekdeliverytracker.ui.deliveries

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.EnterTransition
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.CustomAccessibilityAction
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.Layout
import androidx.compose.ui.layout.layout
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Constraints
import androidx.compose.ui.unit.dp
import com.plhery.peekdeliverytracker.core.Brand
import com.plhery.peekdeliverytracker.core.GradientColorSpace
import com.plhery.peekdeliverytracker.core.ParcelCheck
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.TrackingStage
import com.plhery.peekdeliverytracker.core.badgeShop
import com.plhery.peekdeliverytracker.core.currentEvent
import com.plhery.peekdeliverytracker.core.currentStage
import com.plhery.peekdeliverytracker.core.deliveringCarrier
import com.plhery.peekdeliverytracker.core.deliveryLineKey
import com.plhery.peekdeliverytracker.core.hasCarrierUpdate
import com.plhery.peekdeliverytracker.core.hasMappedPlace
import com.plhery.peekdeliverytracker.core.isArchived
import com.plhery.peekdeliverytracker.core.isDelivered
import com.plhery.peekdeliverytracker.core.isFinal
import com.plhery.peekdeliverytracker.core.parcelPeekAiDoubt
import com.plhery.peekdeliverytracker.core.parcelPeekAiWords
import com.plhery.peekdeliverytracker.core.pickupPlace
import com.plhery.peekdeliverytracker.core.returnInProgress
import com.plhery.peekdeliverytracker.core.shownCarrierOutage
import com.plhery.peekdeliverytracker.core.updateFailed
import com.plhery.peekdeliverytracker.ui.LocalLanguage
import com.plhery.peekdeliverytracker.ui.LocalLocalizer
import com.plhery.peekdeliverytracker.ui.LocalNow
import com.plhery.peekdeliverytracker.ui.LocalUse24HourTime
import com.plhery.peekdeliverytracker.ui.draw.CarrierFleetMark
import com.plhery.peekdeliverytracker.ui.draw.ContinuousRoundedShape
import com.plhery.peekdeliverytracker.ui.draw.litEdge
import com.plhery.peekdeliverytracker.ui.map.CardRoute
import com.plhery.peekdeliverytracker.ui.map.CardRouteMetrics
import com.plhery.peekdeliverytracker.ui.map.rememberParcelRoute
import com.plhery.peekdeliverytracker.ui.map.rememberWorldAtlas
import com.plhery.peekdeliverytracker.ui.symbols.PeekSymbol
import com.plhery.peekdeliverytracker.ui.theme.IosTextStyle
import com.plhery.peekdeliverytracker.ui.theme.LocalCarrierIdentities
import com.plhery.peekdeliverytracker.ui.theme.Motion
import com.plhery.peekdeliverytracker.ui.theme.PeekKeyframes
import com.plhery.peekdeliverytracker.ui.theme.PeekTheme
import com.plhery.peekdeliverytracker.ui.theme.Radii
import androidx.compose.foundation.layout.BoxScope
import com.plhery.peekdeliverytracker.core.CarrierVisualIdentity
import com.plhery.peekdeliverytracker.ui.theme.keyframeAnimator
import com.plhery.peekdeliverytracker.ui.theme.rememberMapInk
import com.plhery.peekdeliverytracker.ui.theme.sfLines
import com.plhery.peekdeliverytracker.ui.theme.shownCarrierIdentity
import kotlin.math.min
import kotlin.math.roundToInt

/**
 * `ExperimentalParcelPassCard` (A-S35): a parcel's card in the list. Its carrier and date on top (the date under the
 * carrier when both don't fit on one line), its name, and its status or the problem it has (`notice`, the list's
 * attention for the parcel), with a small route at its end when its scans have places and the text is not one of the
 * accessibility sizes. A parcel at its pickup point says until when it can be collected in the date's place
 * ([Localizer.parcelCollectBy]). A past delivery's card is paler.
 *
 * `arrived`, `decorative`, `onName`, `selected`, `onLongClick`, `swipeAction` and `onTap` are as on [NextDeliveryPass];
 * an arrived card swells a little as the news lands. `newUpdate`, a scan the reader hasn't seen (#72), puts a
 * [NewUpdateDot] before the status, and TalkBack says so first. `frozen`, a copy the service forgot, still on its way
 * reads "No longer updated" after its status in place of its date or its problem (`frozenOnTheWay`), as neither may
 * hold any more; delivered, it needs no mark. While `peekAi` is on, Peek AI's words ([PeekAiPhrase]) go under the
 * carrier's date, or in its place, and TalkBack reads them after the status; the card is drawn again where they can
 * change ([peekAiNow]). While `check`, the check its opening brought forward, runs, the status and the date shimmer
 * ([checkSweep]) and TalkBack hears it after the status; once its carrier didn't answer, the status says how old the
 * parcel's last answer is, in the status's ink at 70 %. A card held [still], shown outside the list, is read as one and
 * takes no touch: no swipe, menu or opening. [detail] goes under its name in the secondary ink: the full names of what a
 * shop's order says it holds. Nothing is drawn until the carriers' liveries are read.
 */
@Composable
fun ParcelPassCard(
    parcel: Parcel,
    notice: String?,
    onOpen: () -> Unit,
    modifier: Modifier = Modifier,
    arrived: Boolean = false,
    decorative: Boolean = false,
    onName: ((Float) -> Unit)? = null,
    selected: Boolean = false,
    onLongClick: (() -> Unit)? = null,
    swipeAction: CustomAccessibilityAction? = null,
    onTap: () -> Unit = onOpen,
    newUpdate: Boolean = false,
    frozen: Boolean = false,
    peekAi: Boolean = false,
    check: ParcelCheck = ParcelCheck.None,
    still: Boolean = false,
    detail: String? = null,
) {
    val localizer = LocalLocalizer.current
    val language = LocalLanguage.current
    LocalUse24HourTime.current
    val identity = shownCarrierIdentity(parcel, localizer, language) ?: return
    val identities = LocalCarrierIdentities.current ?: return
    val stage = parcel.currentStage
    val sweeping = check.sweeping
    val unanswered = checkedAgo(localizer, parcel, check, LocalNow.current())
    // A forgotten copy still on its way: its last answer stays, but not its estimate or its problem.
    val stale = frozen && stage?.isFinal != true
    // Drawn again where Peek AI's words can change.
    val now = peekAiNow(parcel, peekAi && !stale)
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val reduceMotion = PeekTheme.reduceMotion

    val date = if (stale) {
        null
    } else {
        localizer.parcelExpectedDay(parcel, now) ?: localizer.parcelCompletionDate(parcel, now) ?: localizer.parcelCollectBy(parcel, now)
    }
    val peekAiWords = if (stale) null else localizer.parcelPeekAiWords(parcel, peekAi, now)
    // Peek AI's doubt on the carrier's date is a "?" after that date, in place of its words.
    val doubt = if (stale) null else localizer.parcelPeekAiDoubt(parcel, peekAi, now)
    // Scans with places are drawn as a small route at the end of the card; at the largest text sizes the words take
    // the whole card, and the route goes.
    val placed = parcel.hasMappedPlace
    val drawsRoute = placed && !PeekTheme.dynamicTypeSize.isAccessibilitySize
    // A past delivery's card is paler, once it stands among the past deliveries.
    val past = !arrived && (stage?.isFinal == true || parcel.isArchived)
    // Customs, a pickup and a return in progress say all they need in the status line; after a missed delivery or a problem,
    // or while customs asks the reader for something, the carrier waits on the reader, but not while it takes the parcel back.
    val actionNeeded = !parcel.returnInProgress && parcel.currentEvent?.waitsOnReader() == true
    val carrierIssue = parcel.returnInProgress || (!actionNeeded && (stage == TrackingStage.Customs || stage == TrackingStage.ReadyForPickup))
    // The carrier's site down tells why no update comes, unless the carrier waits on the reader.
    val outage = parcel.shownCarrierOutage?.takeIf { !actionNeeded }?.let {
        localizer.text("attention.carrier_outage", mapOf("carrier" to identities.displayName(it.carrier, language)))
    }
    val flag = when {
        stale -> null
        notice != null && !carrierIssue && outage == null -> notice
        outage != null -> outage
        parcel.updateFailed -> localizer.text("attention.sync_error")
        else -> null
    }
    val flagSymbol = when {
        notice != null && actionNeeded -> "exclamationmark.triangle"
        parcel.updateFailed || outage != null -> "arrow.clockwise"
        else -> "clock"
    }
    val showsStatus = flag == null || parcel.hasCarrierUpdate

    val name = parcel.label.ifEmpty { localizer.text("common.parcel") }
    // While the reader's own list is searching, the name marks the match, and a match in the note shows its few words.
    val nameMarks = listSearchMarks(parcel.label)
    val noteHit = listNoteMatch(parcel)
    val carrierNotice = automaticCarrierNotice(parcel)
    // The shop it was bought from, in a pill beside the carrier, even where its name says it already ("Amazon order").
    val shop = parcel.badgeShop
    val fromShop = shop?.let { localizer.text("parcel.fromShop", mapOf("shop" to it.name)) }
    // "Updates stopped" under its name where only the phone's reads of its shop moved the parcel on, and they stopped.
    val stopped = localizer.cardStopped(parcel)
    val delivering = parcel.deliveringCarrier?.let {
        localizer.text(parcel.deliveryLineKey, mapOf("carrier" to identities.displayName(it, language)))
    }
    val status = listOfNotNull(
        localizer.parcelStatus(parcel, now), parcel.pickupPlace, localizer.text("link.frozen.label").takeIf { stale },
    ).joinToString(" · ")
    // As the parcel arrives on its card, the status it showed fades out, then the delivered one fades in.
    val line = deliveredLine(arrived, CardStatusLine(status, parcel.isDelivered))
    val ink = colors.resolve(identity.ink)
    // A long status runs over the start of the route's map, where it takes the ink that reads on its countries.
    val mapInk = rememberMapInk(identity)
    val statusInk = if (drawsRoute) mapInk else ink
    val surface = colors.resolve(identity.surface)
    val routeSurface = remember(identity, past) {
        if (past) Brand.paper.mix(identity.surface, 0.35, GradientColorSpace.Device) else identity.surface
    }
    val press by keyframeAnimator(1.0, arrived) { PeekKeyframes.deliveredCompact }
    val atlas = rememberWorldAtlas(wanted = drawsRoute)
    val shape = ContinuousRoundedShape(Radii.card)

    val label = newUpdateLabel(
        localizer.text("parcel.newUpdate").takeIf { newUpdate && showsStatus },
        cardLabel(
            identity.fullName, date, name, noteHeard(parcel, noteHit, localizer), detail, cardShopWords(fromShop, stopped), carrierNotice, delivering,
            status.takeIf { showsStatus }, checkHeard(localizer, parcel, check, identities, language), unanswered?.takeIf { showsStatus },
            peekAiWords?.let { localizer.text("peekAi.says", mapOf("words" to it)) } ?: doubt, flag,
        ),
    )
    Box(
        modifier
            .then(
                if (still) {
                    Modifier.clearAndSetSemantics { contentDescription = label }
                } else {
                    Modifier.cardButton(
                        decorative = decorative,
                        label = label,
                        hint = null,
                        selected = selected,
                        onOpen = onOpen,
                        onLongClick = onLongClick,
                        cornerRadius = Radii.card,
                        shadow = false,
                        actions = listOfNotNull(swipeAction),
                        onTap = onTap,
                        interactionSource = LocalCardInteractions.current,
                    )
                },
            )
            .graphicsLayer {
                val scale = if (reduceMotion) 1f else press.toFloat()
                scaleX = scale
                scaleY = scale
            }
            // `.clipShape(RoundedRectangle(cornerRadius: 16))`, continuous as the card button's cut.
            .clip(shape)
            .background(colors.paper, shape)
            .background(surface.copy(alpha = surface.alpha * if (past) 0.35f else 1f), shape)
            .litEdge(shape)
            .fillMaxWidth(),
    ) {
        if (drawsRoute && atlas != null) {
            Box(Modifier.matchParentSize().layout { measurable, constraints -> trailingRoute(measurable, constraints) }) {
                CardRoute(
                    atlas = atlas, route = rememberParcelRoute(parcel, atlas, language), ink = identity.ink, surface = routeSurface,
                    language = language, entrance = if (reduceMotion) null else Motion.easeOut(0.5),
                )
            }
        }
        Column(
            Modifier
                .fillMaxWidth()
                .heightIn(min = 102.dp)
                .padding(horizontal = 15.dp, vertical = 13.dp),
            verticalArrangement = Arrangement.spacedBy(5.dp, Alignment.CenterVertically),
        ) {
            CardHeader(
                mark = { CarrierFleetMark(identity) },
                dates = listOfNotNull(
                    date?.let { @Composable { PeekAiDoubtedText(it, doubt != null, ink, type.caption.sfLines(), Modifier.checkSweep(sweeping)) } },
                    peekAiWords?.let { @Composable { PeekAiPhrase(it, ink, type.caption) } },
                ),
                modifier = Modifier.padding(bottom = 3.dp),
                badge = shop?.let { { ShopBadge(it.name) } },
            )
            Column(
                Modifier.padding(end = if (drawsRoute) CardRouteMetrics.clearance else 0.dp),
                verticalArrangement = Arrangement.spacedBy(5.dp),
            ) {
                val (marked, markContent) = noteMarked(name, parcel)
                Column(verticalArrangement = Arrangement.spacedBy(1.dp)) {
                    SearchMarkedText(
                        marked,
                        nameMarks,
                        if (onName != null) Modifier.reportsFrameInList { onName(it.center.y) } else Modifier,
                        color = colors.label,
                        style = type.style(IosTextStyle.Headline, FontWeight.SemiBold).sfLines(),
                        inlineContent = markContent,
                    )
                    if (noteHit != null) NoteMatchLine(noteHit)
                    if (detail != null) {
                        Text(detail, Modifier.padding(top = 2.dp), color = colors.secondaryText, style = type.footnote.sfLines(), maxLines = 3, overflow = TextOverflow.Ellipsis)
                    }
                }
                CardShopLine(stopped)
                if (carrierNotice != null) Text(carrierNotice, color = colors.secondaryText, style = type.caption.sfLines())
                if (delivering != null) Text(delivering, color = colors.secondaryText, style = type.caption.sfLines())
                if (showsStatus) {
                    // The flag goes under the status, 5 and its own 4 below it as the lines are spaced, in one column
                    // with it so that a card that lets its flag go as it arrives shrinks by all of that.
                    Column {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            NewUpdateDot(newUpdate, statusInk)
                            Row(
                                Modifier.graphicsLayer { alpha = line.opacity() },
                                horizontalArrangement = Arrangement.spacedBy(5.dp),
                                verticalAlignment = Alignment.CenterVertically,
                            ) {
                                if (line.line.delivered) {
                                    PeekSymbol("checkmark", font = type.style(IosTextStyle.Caption2, FontWeight.Light), tint = statusInk)
                                }
                                Text(
                                    withCheckedAgo(line.line.text, unanswered, statusInk), Modifier.checkSweep(sweeping), color = statusInk,
                                    style = type.caption.sfLines(),
                                )
                            }
                        }
                        LeavingFlag(flag, flagSymbol, calm = flag == outage, leaves = arrived && !reduceMotion)
                    }
                } else {
                    // Without its status, the card shows its flag.
                    ParcelFlag(flag, flagSymbol, Modifier.padding(top = 4.dp), calm = flag == outage)
                }
            }
        }
        SelectedCardRing(selected, Radii.card, Modifier.matchParentSize())
    }
}

/**
 * A parcel's card as the list draws it, held still: no swipe, menu or opening, nor the dot of a new update, and [detail]
 * under its name. Import from shops' list shows the parcels it found in Peek so (ShopReadCover.kt).
 */
@Composable
internal fun StillParcelCard(parcel: Parcel, detail: String?, modifier: Modifier = Modifier) {
    ParcelPassCard(parcel, notice = null, onOpen = {}, modifier = modifier, still = true, detail = detail)
}

/** The line under a parcel card's name that says its shop's updates stopped ("Updates stopped"). */
const val CARD_SHOP_LINE = "deliveries.card.shopLine"

/** What a card's status line says, and whether it takes the delivered tick ([deliveredLine]). */
private data class CardStatusLine(val text: String, val delivered: Boolean)

/**
 * The card's flag under its status line. One that `leaves`, on a card whose parcel has just arrived, fades as the card
 * shrinks, so that the cards under it glide up rather than jump (`unflagged`); another comes and goes at once.
 */
@Composable
private fun LeavingFlag(flag: String?, symbol: String, calm: Boolean, leaves: Boolean) {
    // What it said, while it fades.
    val said = remember { arrayOfNulls<FlagWords>(1) }
    if (flag != null) said[0] = FlagWords(flag, symbol, calm)
    if (!leaves) {
        if (flag != null) ParcelFlag(flag, symbol, Modifier.padding(top = FLAG_GAP), calm = calm)
        return
    }
    AnimatedVisibility(
        visible = flag != null,
        enter = EnterTransition.None,
        exit = fadeOut(Motion.snappy(0.32)) + shrinkVertically(Motion.snappy(0.32), shrinkTowards = Alignment.Top),
    ) {
        said[0]?.let { ParcelFlag(it.text, it.symbol, Modifier.padding(top = FLAG_GAP), calm = it.calm) }
    }
}

private class FlagWords(val text: String, val symbol: String, val calm: Boolean)

/** The flag's room above it under the status line: the 5 between the card's lines and its own 4. */
private val FLAG_GAP = 9.dp

/**
 * A card drawn as a parcel's is, for what has no carrier yet (an order, a shop's wait): the parcel card's shape, colours
 * from [identity], padding and type, [mark] where the carrier stands, [trailing] in the date's slot, the name with the
 * note's mark ([noteSymbol]), and [status]. It opens as a parcel's card does ([onOpen]); it has no menu. In a swipe's
 * row ([SwipeToArchive]) a finger's tap is [onTap], and TalkBack offers the swipe's [swipeAction]. TalkBack reads it as
 * one button, [label]. [over] is drawn over the card, outside its one element: a button of its own.
 */
@Composable
internal fun PlainPassCard(
    identity: CarrierVisualIdentity,
    label: String,
    name: String,
    status: String,
    onOpen: () -> Unit,
    modifier: Modifier = Modifier,
    noteSymbol: String? = null,
    selected: Boolean = false,
    mark: @Composable () -> Unit,
    trailing: (@Composable () -> Unit)? = null,
    swipeAction: CustomAccessibilityAction? = null,
    onTap: () -> Unit = onOpen,
    over: @Composable BoxScope.() -> Unit = {},
) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val shape = ContinuousRoundedShape(Radii.card)
    val surface = colors.resolve(identity.surface)
    val ink = colors.resolve(identity.ink)
    // The caller's modifier (its tag, the zoom's source, TalkBack's return) goes on the card's one element; what goes
    // [over] it stands beside, outside it.
    Box(Modifier.fillMaxWidth()) {
        Box(
            modifier
                .fillMaxWidth()
                .cardButton(
                    decorative = false, label = label, hint = null, selected = selected, onOpen = onOpen, onLongClick = null,
                    cornerRadius = Radii.card, shadow = false, actions = listOfNotNull(swipeAction), onTap = onTap,
                    interactionSource = LocalCardInteractions.current,
                )
                .clip(shape)
                .background(colors.paper, shape)
                .background(surface, shape)
                .litEdge(shape)
                .fillMaxWidth(),
        ) {
            Column(
                Modifier
                    .fillMaxWidth()
                    .heightIn(min = 102.dp)
                    .padding(horizontal = 15.dp, vertical = 13.dp),
                verticalArrangement = Arrangement.spacedBy(5.dp, Alignment.CenterVertically),
            ) {
                CardHeader(mark = mark, dates = listOfNotNull(trailing), modifier = Modifier.padding(bottom = 3.dp))
                Column(verticalArrangement = Arrangement.spacedBy(5.dp)) {
                    val (marked, markContent) = noteMarked(name, noteSymbol)
                    Text(
                        marked,
                        color = colors.label,
                        style = type.style(IosTextStyle.Headline, FontWeight.SemiBold).sfLines(),
                        inlineContent = markContent,
                    )
                    Text(status, color = ink, style = type.caption.sfLines())
                }
            }
            SelectedCardRing(selected, Radii.card, Modifier.matchParentSize())
        }
        over()
    }
}

/** `CardRoute.width(in:)` wide at the card's trailing edge, as tall as the card. */
private fun androidx.compose.ui.layout.MeasureScope.trailingRoute(
    measurable: androidx.compose.ui.layout.Measurable,
    constraints: Constraints,
): androidx.compose.ui.layout.MeasureResult {
    val width = min(constraints.maxWidth.toFloat(), CardRouteMetrics.width(constraints.maxWidth.toDp()).toPx()).roundToInt()
    val placeable = measurable.measure(Constraints.fixed(width, constraints.maxHeight))
    return layout(constraints.maxWidth, constraints.maxHeight) { placeable.place(constraints.maxWidth - width, 0) }
}

/**
 * `ViewThatFits(in: .horizontal)`: the carrier and the dates on one row, the dates at the trailing end, the carrier's
 * over Peek AI's 2 points apart, and all on top, when they fit at their own widths with 12 points either side of the
 * space between; else the dates under the carrier, 6 points down.
 *
 * A [badge], the pill naming the parcel's shop, goes 8 points after the carrier, centred on it, 12 points clear of the
 * dates, where the room the two leave it holds [badgeLeast]: its whole name, or a good part of a long one. The carrier
 * keeps its whole width; the dates wrap onto two lines each, never more, as wide as their longer line, where that
 * leaves the pill its least. With less room still, the pill goes on a line of its own under the carrier, 4 points
 * down, over the dates where they are under it too, as wide as its name and the card allow.
 */
@Composable
internal fun CardHeader(
    mark: @Composable () -> Unit,
    dates: List<@Composable () -> Unit>,
    modifier: Modifier = Modifier,
    badge: (@Composable () -> Unit)? = null,
) {
    val part = shopBadgePart()
    Layout(
        contents = listOf<@Composable () -> Unit>(mark, { dates.forEach { it() } }, badge ?: {}),
        modifier = modifier,
    ) { (marks, dated, badges), constraints ->
        val spacing = 12.dp.roundToPx()
        val between = 2.dp.roundToPx()
        val markIdeal = marks[0].maxIntrinsicWidth(Constraints.Infinity)
        val datesIdeal = dated.map { it.maxIntrinsicWidth(Constraints.Infinity) }
        val row = markIdeal + spacing + (datesIdeal.maxOrNull()?.let { it + spacing } ?: 0)
        val loose = constraints.copy(minWidth = 0, minHeight = 0)
        val inRow = row <= constraints.maxWidth
        val markPlaced = marks[0].measure(if (inRow) loose.copy(maxWidth = markIdeal) else loose)
        // The pill takes what the carrier and, on its row, the dates leave, the dates on two lines where it needs to.
        val badge = badges.firstOrNull()
        val badgeStart = markPlaced.width + SHOP_BADGE_GAP.roundToPx()
        val least = badge?.let { badgeLeast(it, part) }
        val ideal = if (inRow) datesIdeal.maxOrNull()?.let { it + spacing } ?: 0 else 0
        val narrow = if (least == null || !inRow) null else (constraints.maxWidth - badgeStart - least - spacing).takeIf { narrow ->
            constraints.maxWidth - badgeStart - ideal < least && narrow > 0 && dated.all { it.inTwoLines(narrow) }
        }
        val datesPlaced = when {
            narrow != null -> dated.map { it.measure(loose.copy(maxWidth = it.hugged(narrow))) }
            inRow -> dated.mapIndexed { index, it -> it.measure(loose.copy(maxWidth = datesIdeal[index])) }
            else -> dated.map { it.measure(loose) }
        }
        val datesHeight = datesPlaced.sumOf { it.height } + between * (datesPlaced.size - 1).coerceAtLeast(0)
        val datesRoom = if (inRow) datesPlaced.maxOfOrNull { it.width + spacing } ?: 0 else 0
        val badgeRoom = constraints.maxWidth - badgeStart - datesRoom
        val beside = least != null && badgeRoom >= least
        val badgePlaced = badge?.measure(loose.copy(maxWidth = if (beside) badgeRoom else constraints.maxWidth))
        // A pill on a line of its own goes under the carrier's row, or between the carrier and the dates under it.
        val under = SHOP_BADGE_UNDER.roundToPx()
        val badgeLine = if (badgePlaced == null || beside) 0 else badgePlaced.height + under
        val rowHeight = if (inRow) maxOf(markPlaced.height, datesHeight) else markPlaced.height
        val height = if (inRow) {
            rowHeight + badgeLine
        } else {
            rowHeight + badgeLine + (if (datesPlaced.isNotEmpty()) 6.dp.roundToPx() else 0) + datesHeight
        }
        layout(constraints.maxWidth, height) {
            markPlaced.place(0, 0)
            if (badgePlaced != null) {
                if (beside) badgePlaced.place(badgeStart, (markPlaced.height - badgePlaced.height) / 2) else badgePlaced.place(0, rowHeight + under)
            }
            var y = if (inRow) 0 else rowHeight + badgeLine + 6.dp.roundToPx()
            for (placed in datesPlaced) {
                placed.place(if (inRow) constraints.maxWidth - placed.width else 0, y)
                y += placed.height + between
            }
        }
    }
}

/** The narrowest these words take, [width] wide at most, on no more lines: as wide as their longest line. */
private fun androidx.compose.ui.layout.Measurable.hugged(width: Int): Int {
    val height = maxIntrinsicHeight(width)
    var low = minOf(minIntrinsicWidth(Constraints.Infinity), width)
    var high = width
    while (low < high) {
        val middle = (low + high) / 2
        if (maxIntrinsicHeight(middle) <= height) high = middle else low = middle + 1
    }
    return high
}

/**
 * Whether these words, [width] wide at most, take two lines at most, without breaking a word: less than two and a half
 * times the height of their one line, which a second line's leading keeps them over twice.
 */
private fun androidx.compose.ui.layout.Measurable.inTwoLines(width: Int): Boolean =
    minIntrinsicWidth(Constraints.Infinity) <= width && maxIntrinsicHeight(width) * 2 < maxIntrinsicHeight(Constraints.Infinity) * 5

/**
 * `ExperimentalDeliveredParcelCard`: a past delivery's card, which has no notice. It swells as its delivery lands only
 * while it still stands among the parcels on their way, as [ParcelPassCard] with `arrived`.
 */
@Composable
fun DeliveredParcelCard(
    parcel: Parcel,
    onOpen: () -> Unit,
    modifier: Modifier = Modifier,
    onName: ((Float) -> Unit)? = null,
    selected: Boolean = false,
    onLongClick: (() -> Unit)? = null,
    swipeAction: CustomAccessibilityAction? = null,
    onTap: () -> Unit = onOpen,
    newUpdate: Boolean = false,
    peekAi: Boolean = false,
) {
    ParcelPassCard(
        parcel, notice = null, onOpen = onOpen, modifier = modifier, onName = onName, selected = selected, onLongClick = onLongClick,
        swipeAction = swipeAction, onTap = onTap, newUpdate = newUpdate, peekAi = peekAi,
    )
}
