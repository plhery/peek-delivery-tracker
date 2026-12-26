package com.plhery.peekdeliverytracker.ui.deliveries

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.AnimationSpec
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.snap
import androidx.compose.foundation.Indication
import androidx.compose.foundation.background
import androidx.compose.foundation.combinedClickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.SideEffect
import androidx.compose.runtime.Stable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.draw.drawWithCache
import androidx.compose.ui.draw.dropShadow
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawOutline
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.translate
import androidx.compose.ui.input.pointer.PointerEventPass
import androidx.compose.ui.input.pointer.PointerEventType
import androidx.compose.ui.input.pointer.isSecondaryPressed
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.LayoutCoordinates
import androidx.compose.ui.layout.layout
import androidx.compose.ui.layout.positionInRoot
import androidx.compose.ui.node.CompositionLocalConsumerModifierNode
import androidx.compose.ui.node.GlobalPositionAwareModifierNode
import androidx.compose.ui.node.ModifierNodeElement
import androidx.compose.ui.node.TraversableNode
import androidx.compose.ui.node.currentValueOf
import androidx.compose.ui.node.findNearestAncestor
import androidx.compose.ui.node.requireLayoutCoordinates
import androidx.compose.ui.platform.InspectorInfo
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalUriHandler
import androidx.compose.ui.semantics.CustomAccessibilityAction
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.SemanticsPropertyKey
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.customActions
import androidx.compose.ui.semantics.onClick
import androidx.compose.ui.semantics.onLongClick
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.LinkAnnotation
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.TextLinkStyles
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.text.withLink
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.plhery.peekdeliverytracker.core.CarrierTrouble
import com.plhery.peekdeliverytracker.core.DateParser
import com.plhery.peekdeliverytracker.core.ParcelAttention
import com.plhery.peekdeliverytracker.core.SENT_BACK_KEY
import com.plhery.peekdeliverytracker.core.TO_PICKUP_POINT_KEY
import com.plhery.peekdeliverytracker.core.activeTrackingCarrier
import com.plhery.peekdeliverytracker.core.announcedLong
import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.TrackingStage
import com.plhery.peekdeliverytracker.core.automaticallyChangedFrom
import com.plhery.peekdeliverytracker.core.core
import com.plhery.peekdeliverytracker.core.currentEvent
import com.plhery.peekdeliverytracker.core.currentStage
import com.plhery.peekdeliverytracker.core.displayedCarrier
import com.plhery.peekdeliverytracker.core.localizationKey
import com.plhery.peekdeliverytracker.core.metadata
import com.plhery.peekdeliverytracker.core.openDeliveryRequest
import com.plhery.peekdeliverytracker.core.quietNoteKey
import com.plhery.peekdeliverytracker.core.quietOnRound
import com.plhery.peekdeliverytracker.core.returnInProgress
import com.plhery.peekdeliverytracker.core.shownCarrierTrouble
import com.plhery.peekdeliverytracker.ui.LocalLanguage
import com.plhery.peekdeliverytracker.ui.LocalLocalizer
import com.plhery.peekdeliverytracker.ui.LocalNow
import com.plhery.peekdeliverytracker.ui.draw.CapsuleShape
import com.plhery.peekdeliverytracker.ui.draw.ContinuousRoundedShape
import com.plhery.peekdeliverytracker.ui.draw.ExperimentalSurfaceShadow
import com.plhery.peekdeliverytracker.ui.symbols.PeekSymbol
import com.plhery.peekdeliverytracker.ui.theme.ControlHighlight
import com.plhery.peekdeliverytracker.ui.theme.IosTextStyle
import com.plhery.peekdeliverytracker.ui.theme.LocalCarrierIdentities
import com.plhery.peekdeliverytracker.ui.theme.Motion
import com.plhery.peekdeliverytracker.ui.theme.PeekTheme
import com.plhery.peekdeliverytracker.ui.theme.PressStyle
import com.plhery.peekdeliverytracker.ui.theme.Radii
import com.plhery.peekdeliverytracker.ui.theme.button
import com.plhery.peekdeliverytracker.ui.theme.sfLines
import java.time.Instant
import java.util.UUID
import kotlin.math.roundToInt
import kotlinx.coroutines.delay

/**
 * How a card of the list is one thing to touch and to hear (A-AX06, A-AX07): [cardTouches], cut to its continuous
 * corners with the surfaces' shadow under it when `shadow`. A decorative card, drawn for its look alone over the list,
 * says nothing and takes no touches.
 *
 * The swipe to archive and the zoom into the parcel's page belong to the list, which puts them on the card through its
 * `modifier` and its `actions` for TalkBack; its menu comes up on `onLongClick`. A finger's tap calls `onTap` (the
 * swipe's, which closes the card while it is open), TalkBack's `onOpen`. The card gives under the finger in the swipe's
 * row, its shadow with it ([SwipeToArchive]); one that doesn't swipe doesn't give, as the iPhone's plain tap.
 *
 * A pointer over it lights it up in its shape (`.hoverEffect(.highlight)` in `contentShape(.hoverEffect, shape)`), and
 * the keyboard's focus rings it ([ControlHighlight]): the swipe's row does both where the card tells it its
 * `interactionSource` ([LocalCardInteractions]), as the iPhone's highlight is the row's and the ring would be lost
 * outside the row's cut; a card outside a row does them itself.
 */
internal fun Modifier.cardButton(
    decorative: Boolean,
    label: String,
    hint: String?,
    selected: Boolean,
    onOpen: () -> Unit,
    onLongClick: (() -> Unit)?,
    cornerRadius: Dp,
    shadow: Boolean,
    actions: List<CustomAccessibilityAction> = emptyList(),
    onTap: () -> Unit = onOpen,
    interactionSource: MutableInteractionSource? = null,
): Modifier {
    if (decorative) return clearAndSetSemantics {}
    val shape = ContinuousRoundedShape(cornerRadius)
    val highlight = if (interactionSource == null) ControlHighlight(shape, hover = true) else null
    return cardTouches(label, hint, selected, onOpen, onLongClick, actions, onTap, indication = highlight, interactionSource = interactionSource)
        .then(if (shadow) Modifier.dropShadow(shape, ExperimentalSurfaceShadow) else Modifier)
        .clip(shape)
}

/**
 * A card or an archived row as one element: read as `label`, a button whose action opens the parcel (`hint` its name
 * where the iPhone gives one), selected while the parcel is shown beside the list, and giving under the finger with
 * `indication`, ExperimentalLiftButtonStyle's lift on an archived row. A finger's tap calls `onTap`, TalkBack's double
 * tap `onOpen` (`.accessibilityAction { onOpen() }`). A long press calls `onLongClick`, the list's card menu as the
 * iPhone's `.contextMenu` opens it, with the phone's long-press feel as the iPhone's menu comes with its own; the
 * finger lifting then opens nothing. A secondary click opens the menu where the card's menu takes it, at the pointer
 * ([CardMenuSource.modifier]). TalkBack offers it as the element's long-press action, and `actions` (the swipe's
 * Archive) beside it.
 */
internal fun Modifier.cardTouches(
    label: String,
    hint: String?,
    selected: Boolean,
    onOpen: () -> Unit,
    onLongClick: (() -> Unit)?,
    actions: List<CustomAccessibilityAction> = emptyList(),
    onTap: () -> Unit = onOpen,
    indication: Indication? = PressStyle.ExperimentalLift,
    interactionSource: MutableInteractionSource? = null,
): Modifier = this
    .clearAndSetSemantics {
        contentDescription = label
        role = Role.Button
        // The selected trait only while shown beside the list: a card not chosen says nothing of it, not "Not selected".
        if (selected) this.selected = true
        onClick(label = hint) {
            onOpen()
            true
        }
        if (onLongClick != null) {
            this.onLongClick {
                onLongClick()
                true
            }
        }
        if (actions.isNotEmpty()) customActions = actions
    }
    .combinedClickable(interactionSource = interactionSource, indication = indication, onLongClick = onLongClick, onClick = onTap)

/**
 * A secondary click, a mouse's right button or a touchpad's two-finger click, calls `action` as it goes down with
 * where it went down in what it is on, as a context menu opens on the iPad. The press is taken before what it is on
 * hears it, so it neither clicks nor long presses nor gives under the pointer.
 */
internal fun Modifier.secondaryClick(action: (Offset) -> Unit): Modifier = pointerInput(action) {
    awaitPointerEventScope {
        while (true) {
            val event = awaitPointerEvent(PointerEventPass.Initial)
            if (event.type != PointerEventType.Press || !event.buttons.isSecondaryPressed) continue
            event.changes.forEach { it.consume() }
            action(event.changes.first().position)
        }
    }
}

/** The texts a card writes, in the order VoiceOver reads them once combined, as one label. */
internal fun cardLabel(vararg parts: String?): String = parts.filterNot { it.isNullOrEmpty() }.joinToString(", ")

/** A card's label with "New update" read first, and a full stop after it, while its dot shows (#72). */
internal fun newUpdateLabel(newUpdate: String?, label: String): String = if (newUpdate == null) label else "$newUpdate. $label"

/**
 * The mark of a scan the reader hasn't seen (#72), first on a card's status line: a dot 5 wide in the line's ink at 80 %,
 * 5 before the words, as on the web. As it clears it fades and the words slide back over its place in 0.3 s; with
 * Reduce Motion it goes at once. TalkBack hears it in the card's label ([newUpdateLabel]), not here.
 */
@Composable
internal fun NewUpdateDot(shown: Boolean, ink: Color) {
    val reduceMotion = PeekTheme.reduceMotion
    val progress by animateFloatAsState(if (shown) 1f else 0f, if (reduceMotion) snap() else Motion.easeOut(0.3), label = "newUpdate")
    if (progress == 0f) return
    Box(
        Modifier
            .clearAndSetSemantics {}
            .layout { measurable, constraints ->
                val dot = measurable.measure(constraints)
                val width = ((dot.width + 5.dp.toPx()) * progress).roundToInt()
                layout(width, dot.height) { dot.placeWithLayer(0, 0) { alpha = progress } }
            }
            .size(5.dp)
            .background(ink.copy(alpha = ink.alpha * 0.8f), CircleShape),
    )
}

/**
 * `SelectedCardRing` (A-S36): a 2-point ring in the ink inside the continuous edge of a card of `cornerRadius`, shown
 * with a snappy 0.2 s fade while the parcel is shown beside the list. Decorative.
 */
@Composable
fun SelectedCardRing(shown: Boolean, cornerRadius: Dp, modifier: Modifier = Modifier) {
    val reduceMotion = PeekTheme.reduceMotion
    val ink = PeekTheme.colors.ink
    val opacity by animateFloatAsState(if (shown) 1f else 0f, if (reduceMotion) snap() else Motion.snappy(0.2), label = "ring")
    Spacer(
        modifier.clearAndSetSemantics {}.drawWithCache {
            // `strokeBorder`: the ring inside the shape, on the shape inset by half its width; made once for each size.
            val line = 2.dp.toPx()
            val outline = ContinuousRoundedShape(cornerRadius - 1.dp).createOutline(Size(size.width - line, size.height - line), layoutDirection, this)
            val stroke = Stroke(line)
            onDrawBehind {
                if (opacity > 0f) translate(line / 2, line / 2) { drawOutline(outline, ink, alpha = opacity, style = stroke) }
            }
        },
    )
}

/**
 * `ParcelFlag` (A-S37): a problem kept on the parcel's own card instead of replacing it, its symbol and words in the
 * warning colour on paper at 72 %. A `calm` one is no fault of the parcel's, its carrier's site being down: in the
 * secondary grey.
 */
@Composable
fun ParcelFlag(text: String, symbol: String, modifier: Modifier = Modifier, calm: Boolean = false) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val tint = if (calm) colors.secondaryText else colors.warning
    Row(
        modifier
            .background(colors.paper.copy(alpha = colors.paper.alpha * 0.72f), ContinuousRoundedShape(Radii.parcelFlag))
            .padding(start = 8.dp, top = 4.dp, end = 10.dp, bottom = 4.dp),
        horizontalArrangement = Arrangement.spacedBy(6.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        PeekSymbol(symbol, font = type.style(IosTextStyle.Caption2, FontWeight.SemiBold), tint = tint)
        Text(text, color = tint, style = type.style(IosTextStyle.Caption, FontWeight.Medium).sfLines())
    }
}

/**
 * `deliveredLine(_:)`: a card's status line as its parcel arrives on it. The line as it was fades out, then the
 * delivered line fades in, 0.1 s each, so that the two never show over each other; as the card leaves the hold, or under
 * Reduce Motion, the line simply changes. Gives what the line shows of `line`, what it shows now, and its opacity, read
 * as it is drawn.
 */
@Composable
internal fun <T> deliveredLine(arrived: Boolean, line: T): ShownLine<T> {
    val reduceMotion = PeekTheme.reduceMotion
    val fade = remember { DeliveredLineFade(line, arrived) }
    // Read in every pass, so that the card is drawn again with its new line once the old one has faded out.
    val fadingOut = fade.fadingOut
    // The pass its parcel arrives in still shows the line as it was, which fades out first.
    val arriving = arrived && !fade.arrived && !reduceMotion
    val shown = if (arrived && (arriving || fadingOut)) fade.was else line
    SideEffect {
        if (arriving) fade.fadingOut = true
        if (!fade.fadingOut) fade.was = line
        fade.arrived = arrived
    }
    // Told at the pass it arrives in whether the line fades, rather than asked after it, which may come first.
    LaunchedEffect(fade, arrived) {
        if (!arriving) {
            fade.fadingOut = false
            fade.opacity.snapTo(1f)
            return@LaunchedEffect
        }
        fade.fadingOut = true
        fade.opacity.animateTo(0f, Motion.easeIn(0.1))
        fade.fadingOut = false
        fade.opacity.animateTo(1f, Motion.easeOut(0.1))
    }
    return ShownLine(shown) { if (arrived) fade.opacity.value else 1f }
}

/** What a card's status line shows, and its opacity as it is drawn ([deliveredLine]). */
internal class ShownLine<T>(val line: T, val opacity: () -> Float)

/** A status line's fade as its parcel arrives: the line it showed, whether that still fades out, and the opacity. */
@Stable
private class DeliveredLineFade<T>(var was: T, var arrived: Boolean) {
    var fadingOut by mutableStateOf(false)
    val opacity = Animatable(1f)
}

/**
 * `AutomaticCarrierNotice`: for 12 hours after the app swapped the parcel's carrier by itself, the carrier it was
 * swapped from, in caption secondary. Only a parcel with such a change keeps a clock, read again each minute.
 */
@Composable
fun AutomaticCarrierNotice(parcel: Parcel, modifier: Modifier = Modifier) {
    if (parcel.carrierData?.autoChangedFrom == null) return
    val text = automaticCarrierNotice(parcel) ?: return
    Text(text, modifier, color = PeekTheme.colors.secondaryText, style = PeekTheme.type.caption.sfLines())
}

/** What [AutomaticCarrierNotice] says now, for the card's label too; null when it says nothing. */
@Composable
internal fun automaticCarrierNotice(parcel: Parcel): String? {
    if (parcel.carrierData?.autoChangedFrom == null) return null
    val localizer = LocalLocalizer.current
    val language = LocalLanguage.current
    val identities = LocalCarrierIdentities.current ?: return null
    val now = LocalNow.current
    val time by produceState(now(), parcel) {
        // Each minute while the notice may still show, as `TimelineView(.periodic(from: .now, by: 60))`.
        while (parcel.automaticallyChangedFrom(value) != null || stillAhead(parcel, value)) {
            delay(60_000)
            value = now()
        }
    }
    val from = parcel.automaticallyChangedFrom(time) ?: return null
    return localizer.text("parcel.autoChangedCarrier", mapOf("carrier" to identities.displayName(from, language)))
}

/** Whether the parcel's automatic change is still to come at `time`, as a clock set behind the server's can find it. */
private fun stillAhead(parcel: Parcel, time: Instant): Boolean {
    val changed = parcel.carrierData?.autoChangedAt?.let(DateParser::date) ?: return false
    return time.isBefore(changed)
}

/**
 * `ExperimentalJourneyRail` (A-S74): the six steps of a journey as capsules 3 tall, 4 apart when `compact` and 5
 * otherwise, those up to `stage`'s in `tint` and the rest in the secondary grey at 15 %, eased over 0.24 s as the
 * parcel moves on (at once under Reduce Motion). Only a new step eases (`.animation(_:value: current)`): a new tint
 * alone, or the appearance changing, shows at once. The steps past `stage`'s up to `written`'s, the stage a carrier's
 * route written in advance reaches ([com.plhery.peekdeliverytracker.core.writtenAheadStep]), are dashed in `tint` at
 * 45 %, 4 on and 3 off, never filled: no real scan. TalkBack reads it as one element: "Delivery progress", and the step.
 * Of a parcel on its way back to its sender (`returning`) the rail stops where the parcel was, and says so, or that it was
 * sent back (`sentBack`); of one whose round goes to a pickup point (`toPoint`), it says that.
 */
@Composable
fun JourneyRail(
    stage: TrackingStage?,
    tint: Color,
    modifier: Modifier = Modifier,
    compact: Boolean = false,
    empty: Boolean = false,
    written: TrackingStage? = null,
    returning: Boolean = false,
    sentBack: Boolean = false,
    toPoint: Boolean = false,
) {
    val localizer = LocalLocalizer.current
    val colors = PeekTheme.colors
    val reduceMotion = PeekTheme.reduceMotion
    val steps = TrackingStage.core.size
    val current = (stage?.metadata?.progress ?: 0).coerceIn(0, steps - 1)
    val reach = if (empty) -1 else written?.metadata?.progress ?: -1
    val label = localizer.text("native.deliveryProgress")
    val word = when {
        sentBack -> SENT_BACK_KEY
        returning -> "stage.returning"
        toPoint -> TO_PICKUP_POINT_KEY
        else -> stage?.localizationKey ?: "status.pending"
    }
    val step = localizer.text("progress.step", mapOf("step" to current + 1, "total" to steps, "stage" to localizer.text(word)))
    val rest = colors.secondaryLabel.copy(alpha = colors.secondaryLabel.alpha * 0.15f)
    val drawn = remember { RailStep(current) }
    val fills: AnimationSpec<Color> = if (reduceMotion || drawn.current == current) snap() else Motion.easeOut(0.24)
    SideEffect { drawn.current = current }
    Row(
        modifier
            .fillMaxWidth()
            .height(3.dp)
            .clearAndSetSemantics {
                contentDescription = label
                stateDescription = step
                this[JourneySteps] = List(steps) { if (!empty && it <= current) '#' else if (it in (current + 1)..reach) '~' else '.' }.joinToString("")
            },
        horizontalArrangement = Arrangement.spacedBy(if (compact) 4.dp else 5.dp),
    ) {
        repeat(steps) { index ->
            val dashed = index in (current + 1)..reach
            val fill by animateColorAsState(
                if (!empty && index <= current) tint else if (dashed) Color.Transparent else rest, fills, label = "journey step",
            )
            Box(
                Modifier
                    .weight(1f)
                    .fillMaxHeight()
                    .background(fill, CapsuleShape)
                    .then(if (dashed) Modifier.clip(CapsuleShape).drawBehind { writtenDashes(tint.copy(alpha = tint.alpha * 0.45f)) } else Modifier),
            )
        }
    }
}

/** A [JourneyRail]'s steps as filled (#), dashed (~) or empty (.), for the tests, as the web's tests read its track. */
internal val JourneySteps = SemanticsPropertyKey<String>("JourneySteps")

/** A written step's dashes along a [JourneyRail] capsule: 4 on, 3 off, from its start. */
private fun DrawScope.writtenDashes(color: Color) {
    val dash = 4.dp.toPx()
    val step = dash + 3.dp.toPx()
    var x = 0f
    while (x < size.width) {
        drawRect(color, Offset(x, 0f), Size(minOf(dash, size.width - x), size.height))
        x += step
    }
}

/** The step a [JourneyRail] was last drawn at. */
private class RailStep(var current: Int)

/**
 * Under the status of a parcel whose carrier shows steps it never scanned (`scheduledDelivery`, `writtenDelivery`): they
 * are estimates, and the seller or the carrier is who to ask, its name a link to its own help page when it has one. With
 * `askOnly`, only who to ask, when a line above already says the steps are no real scans ([Localizer.writtenAheadLine]).
 */
@Composable
fun EstimatesNote(carrier: CarrierId, color: Color, style: TextStyle, textAlign: TextAlign? = null, askOnly: Boolean = false) {
    val localizer = LocalLocalizer.current
    val language = LocalLanguage.current
    val identities = LocalCarrierIdentities.current ?: return
    val name = identities.displayName(carrier, language)
    val url = identities.catalog.helpUrl(carrier, language)
    val text = if (url == null) {
        AnnotatedString(localizer.text(if (askOnly) "parcel.estimatesAsk" else "parcel.estimates", mapOf("carrier" to name)))
    } else {
        buildAnnotatedString {
            localizer.text(if (askOnly) "parcel.estimatesAskHelp" else "parcel.estimatesHelp", mapOf("carrier" to name)).split("{{help}}").forEachIndexed { index, part ->
                if (index > 0) {
                    withLink(LinkAnnotation.Url(url, TextLinkStyles(SpanStyle(color = color, textDecoration = TextDecoration.Underline)))) {
                        append(name)
                    }
                }
                append(part)
            }
        }
    }
    Text(text, color = color, style = style, textAlign = textAlign)
}

/**
 * `ParcelQuietNote` (B-S75): what a parcel that stopped moving is told, on the secondary grey at 8 % in 16-point
 * corners: why parcels go quiet, or, three weeks after its current scan, to ask the seller if it still hasn't arrived
 * ([quietNoteKey]); that its carrier leaves out its journey in the destination country where it does
 * (`hidesDestinationLeg`), and where to ask the carrier (`helpLink`) in `tint`, which opens in the browser after
 * `onHelp`. No link where neither the carrier that has it nor the one it is filed under has a help page. A parcel still
 * out for delivery past its round ([quietOnRound]) is told only where to ask, and nothing without a help page. One only
 * announced for three weeks ([announcedLong]) is told only to ask the seller: the carrier never had it.
 */
@Composable
fun ParcelQuietNote(parcel: Parcel, tint: Color, onHelp: () -> Unit, modifier: Modifier = Modifier, onHaveIt: (() -> Unit)? = null) {
    val localizer = LocalLocalizer.current
    val language = LocalLanguage.current
    val identities = LocalCarrierIdentities.current ?: return
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val now = LocalNow.current
    val announced = parcel.announcedLong(now())
    val help = if (announced) null else identities.catalog.helpLink(parcel, language)
    val secondary = colors.secondaryText
    val background = colors.secondaryLabel.copy(alpha = colors.secondaryLabel.alpha * 0.08f)
    if (parcel.quietOnRound) {
        if (help == null && onHaveIt == null) return
        Row(
            modifier
                .fillMaxWidth()
                .background(background, ContinuousRoundedShape(16.dp))
                .padding(horizontal = 16.dp, vertical = 2.dp),
            horizontalArrangement = Arrangement.spacedBy(12.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            PeekSymbol("info.circle", font = type.fixed(17f), tint = secondary)
            Column(Modifier.weight(1f)) {
                if (help != null) QuietHelpLink(localizer.text("link.quietRound", mapOf("carrier" to help.name)), help.url, tint, onHelp)
                if (onHaveIt != null) QuietHaveIt(tint, onHaveIt)
            }
        }
        return
    }
    val carrier = identities.displayName(parcel.displayedCarrier, language)
    val active = identities.displayName(parcel.activeTrackingCarrier, language)
    val abroad = if (!announced && identities.catalog.hidesDestinationLeg(parcel)) {
        " " + localizer.text("link.quietAbroad", mapOf("carrier" to active))
    } else {
        ""
    }
    Row(
        modifier
            .fillMaxWidth()
            .background(background, ContinuousRoundedShape(16.dp))
            // The link's own height leaves room below it.
            .padding(start = 16.dp, top = 14.dp, end = 16.dp, bottom = if (help == null && onHaveIt == null) 14.dp else 4.dp),
        horizontalArrangement = Arrangement.spacedBy(12.dp),
        verticalAlignment = Alignment.Top,
    ) {
        PeekSymbol("hourglass", font = type.fixed(17f), tint = secondary)
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Text(localizer.text(parcel.quietNoteKey(now()), mapOf("carrier" to carrier)) + abroad, color = secondary, style = type.footnote.sfLines())
            if (help != null) QuietHelpLink(localizer.text("link.help", mapOf("carrier" to help.name)), help.url, tint, onHelp)
            if (onHaveIt != null) QuietHaveIt(tint, onHaveIt)
        }
    }
}

/**
 * Under the quiet note on its reader's own parcel, "Already have it? Mark as delivered" in `tint`, as the help link
 * stands, 44 tall to the touch: a button that marks the parcel delivered ([onHaveIt]).
 */
@Composable
private fun QuietHaveIt(tint: Color, onHaveIt: () -> Unit) {
    val type = PeekTheme.type
    Box(
        Modifier
            .heightIn(min = 44.dp)
            .testTag(QUIET_HAVE_IT)
            .button(interactionSource = null, indication = PlainPress, role = Role.Button, onClick = onHaveIt),
        contentAlignment = Alignment.CenterStart,
    ) {
        Text(LocalLocalizer.current.text("link.quietHaveIt"), color = tint, style = type.style(IosTextStyle.Footnote, FontWeight.SemiBold).sfLines())
    }
}

/** The quiet note's line that marks the reader's own parcel delivered. */
const val QUIET_HAVE_IT = "parcelQuiet.haveIt"

/** The quiet note's way to the carrier's help page, in `tint` with its arrow, opened in the browser after `onHelp`. */
@Composable
internal fun QuietHelpLink(label: String, url: String, tint: Color, onHelp: () -> Unit, modifier: Modifier = Modifier) {
    val type = PeekTheme.type
    val uriHandler = LocalUriHandler.current
    Row(
        modifier
            .heightIn(min = 44.dp)
            // A button to TalkBack: Compose has no link role but a link inside a text, which would take
            // only its words and not the arrow and the row's height.
            .button(interactionSource = null, indication = PlainPress, role = Role.Button) {
                onHelp()
                try {
                    uriHandler.openUri(url)
                } catch (_: IllegalArgumentException) {
                    // Where no app opens web pages, as Compose's handler says: nothing, as with the iPhone's link.
                }
            },
        horizontalArrangement = Arrangement.spacedBy(6.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Text(label, color = tint, style = type.style(IosTextStyle.Footnote, FontWeight.SemiBold).sfLines(), modifier = Modifier.weight(1f, fill = false))
        OutwardArrow(tint)
    }
}

/** The small arrow after the words of a link that leaves Peek, growing with them. */
@Composable
internal fun OutwardArrow(tint: Color, modifier: Modifier = Modifier, size: Float = 10f) {
    val type = PeekTheme.type
    PeekSymbol("arrow.up.right", modifier, font = type.fixed(type.scaled(size, IosTextStyle.Footnote)), tint = tint)
}

/**
 * What the parcel's carrier waits on the reader for, but not while it takes the parcel back: customs asking for something,
 * the right address ([openDeliveryRequest]), or the next step after a missed delivery or a problem. The card flags it with a
 * warning, and the page says what it is.
 */
internal val Parcel.waitsOnReaderFor: ParcelAttention?
    get() {
        if (returnInProgress) return null
        currentEvent?.recipientAction?.let { return ParcelAttention(it) }
        if (openDeliveryRequest() != null) return ParcelAttention.Address
        return when (currentStage) {
            TrackingStage.FailedAttempt -> ParcelAttention.FailedAttempt
            TrackingStage.Exception -> ParcelAttention.Exception
            else -> null
        }
    }

/** What keeps the parcel's carrier from telling anything, as its card says it: nothing while the carrier waits on the reader. */
internal val Parcel.cardTrouble: CarrierTrouble?
    get() = shownCarrierTrouble?.takeIf { waitsOnReaderFor == null }

/**
 * `.coordinateSpace(name: DeliveryListSpace.name)` as a lazy list can have it: the list puts this on each of its items,
 * and its cards say where they stand and where their names are written from the top of their item
 * ([reportsFrameInList]). The iPhone measures them in the scroll content's space, which scrolling doesn't move; a
 * lazy list has none, so they are measured in their item, which scrolling doesn't move either, and the list adds the
 * item's own place (`LazyListLayoutInfo.visibleItemsInfo`, its `offset` from the top of the list) where it needs one.
 */
fun Modifier.deliveryListItem(): Modifier = this then DeliveryListItemElement

private data object DeliveryListItemElement : ModifierNodeElement<DeliveryListItemNode>() {
    override fun create() = DeliveryListItemNode()

    override fun update(node: DeliveryListItemNode) = Unit

    override fun InspectorInfo.inspectableProperties() {
        name = "deliveryListItem"
    }
}

private class DeliveryListItemNode : Modifier.Node(), TraversableNode {
    override val traverseKey: Any get() = DeliveryListItemKey
}

private object DeliveryListItemKey

/**
 * `.onGeometryChange(for:) { $0.frame(in: .named(DeliveryListSpace.name)) }`: the content's frame in its item of the
 * list ([deliveryListItem]), in points (dp), each time it changes, which scrolling doesn't, and as the list draws another
 * card in the item; in the window's when there is no list, as SwiftUI falls back to the global space.
 */
internal fun Modifier.reportsFrameInList(onFrame: (Rect) -> Unit): Modifier = this then ListFrameElement(onFrame)

private data class ListFrameElement(val onFrame: (Rect) -> Unit) : ModifierNodeElement<ListFrameNode>() {
    override fun create() = ListFrameNode(onFrame)

    override fun update(node: ListFrameNode) {
        node.update(onFrame)
    }

    override fun InspectorInfo.inspectableProperties() {
        name = "reportsFrameInList"
    }
}

private class ListFrameNode(private var onFrame: (Rect) -> Unit) :
    Modifier.Node(), GlobalPositionAwareModifierNode, CompositionLocalConsumerModifierNode {
    /** The frame `onFrame` was last told. */
    private var last: Rect? = null

    /**
     * Another one to tell, as when the list gives this item to another card: told at once where the content stands,
     * which it may not leave again for a long while.
     */
    fun update(onFrame: (Rect) -> Unit) {
        if (onFrame == this.onFrame) return
        this.onFrame = onFrame
        last = null
        if (isAttached) requireLayoutCoordinates().takeIf { it.isAttached }?.let(::report)
    }

    /** An item the list kept aside to show again: whoever it tells next hasn't been told. */
    override fun onReset() {
        last = null
    }

    /** Each time the content moves on screen, a scroll too: told only when its frame in the item has changed. */
    override fun onGloballyPositioned(coordinates: LayoutCoordinates) = report(coordinates)

    private fun report(coordinates: LayoutCoordinates) {
        val density = currentValueOf(LocalDensity).density
        val item = findNearestAncestor(DeliveryListItemKey)?.requireLayoutCoordinates()?.takeIf { it.isAttached }
        val origin = item?.localPositionOf(coordinates, Offset.Zero) ?: coordinates.positionInRoot()
        val frame = Rect(origin / density, Size(coordinates.size.width / density, coordinates.size.height / density))
        if (frame == last) return
        last = frame
        onFrame(frame)
    }
}

/**
 * `DeliveryCardPlace`: a card tells the list where it stands (`stand`, its frame in its item), and stays
 * unseen while its picture flies to another place. A card about to become another leaves without fading: the list's
 * own item animation, which the list chooses. Made again for the same card and `stand`, it is the same modifier, so
 * the card isn't drawn again for it.
 */
fun Modifier.deliveryCardPlace(id: UUID, flying: Boolean, stand: (id: UUID, frame: Rect) -> Unit): Modifier =
    reportsFrameInList(CardStand(id, stand)).alpha(if (flying) 0f else 1f)

/** Tells `stand` where the card of `id` stands; equal for the same card and `stand`. */
private data class CardStand(val id: UUID, val stand: (id: UUID, frame: Rect) -> Unit) : (Rect) -> Unit {
    override fun invoke(frame: Rect) = stand(id, frame)
}
