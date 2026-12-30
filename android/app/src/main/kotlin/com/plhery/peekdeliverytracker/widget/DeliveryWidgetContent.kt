package com.plhery.peekdeliverytracker.widget

import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.Color as AndroidColor
import android.graphics.LinearGradient
import android.graphics.PorterDuff
import android.graphics.PorterDuffXfermode
import android.graphics.Shader
import android.graphics.drawable.Icon
import android.widget.RemoteViews
import androidx.annotation.LayoutRes
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Canvas
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.ImageBitmapConfig
import androidx.compose.ui.graphics.asAndroidBitmap
import androidx.compose.ui.graphics.drawscope.CanvasDrawScope
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.scale
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.DpSize
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.core.net.toUri
import androidx.glance.GlanceModifier
import androidx.glance.LocalContext
import androidx.glance.action.Action
import androidx.glance.action.clickable
import androidx.glance.appwidget.AndroidRemoteViews
import androidx.glance.appwidget.action.actionStartActivity
import androidx.glance.appwidget.appWidgetBackground
import androidx.glance.appwidget.cornerRadius
import androidx.glance.background
import androidx.glance.color.ColorProvider
import androidx.glance.layout.Alignment
import androidx.glance.layout.Box
import androidx.glance.layout.Column
import androidx.glance.layout.Row
import androidx.glance.layout.Spacer
import androidx.glance.layout.fillMaxHeight
import androidx.glance.layout.fillMaxSize
import androidx.glance.layout.fillMaxWidth
import androidx.glance.layout.height
import androidx.glance.layout.padding
import androidx.glance.layout.size
import androidx.glance.layout.width
import androidx.glance.semantics.contentDescription
import androidx.glance.semantics.semantics
import androidx.glance.text.FontWeight
import androidx.glance.text.Text
import androidx.glance.text.TextStyle
import androidx.glance.unit.ColorProvider
import com.plhery.peekdeliverytracker.MainActivity
import com.plhery.peekdeliverytracker.R
import com.plhery.peekdeliverytracker.core.DeliveryWidgetCard
import com.plhery.peekdeliverytracker.core.DeliveryWidgetParcel
import com.plhery.peekdeliverytracker.core.DeliveryWidgetPicture
import com.plhery.peekdeliverytracker.core.DeliveryWidgetPictures
import com.plhery.peekdeliverytracker.core.ExtensionLocalizer
import com.plhery.peekdeliverytracker.core.isBetweenDays
import com.plhery.peekdeliverytracker.core.listDayAlone
import com.plhery.peekdeliverytracker.core.listLine
import com.plhery.peekdeliverytracker.core.listShortStatus
import com.plhery.peekdeliverytracker.core.listStatus
import com.plhery.peekdeliverytracker.core.onThreeLines
import com.plhery.peekdeliverytracker.core.onTwoLines
import com.plhery.peekdeliverytracker.core.openingLine
import com.plhery.peekdeliverytracker.ui.symbols.drawSymbol
import com.plhery.peekdeliverytracker.ui.theme.DynamicTypeSize
import com.plhery.peekdeliverytracker.ui.theme.IosTextStyle
import java.util.Locale
import kotlin.math.roundToInt
import kotlin.math.sqrt

// DeliveryWidgetCards.swift: the widget's cards, in Glance's RemoteViews, at the size the launcher gives it. Text is
// iOS's text styles at the phone's text size within WidgetKit's range, shrunk to fit where the iPhone's shrinks
// ([WidgetText]); Glance has three weights (semibold is Medium, heavy Bold) and no tracking. Glance's layouts don't give
// up a line where room runs out, as SwiftUI's do, so each layout works out from the measured text which lines it keeps.

/** `DeliveryWidgetCardColors`: the light and the dark one of a card's pair of hex colours, as the launcher's mode picks. */
internal object WidgetCardColors {
    fun color(hex: String): Color {
        val value = hex.removePrefix("#").toLongOrNull(16) ?: 0
        return Color((value shr 16 and 255).toInt(), (value shr 8 and 255).toInt(), (value and 255).toInt())
    }

    fun pair(pair: List<String>, alpha: Float = 1f): ColorProvider {
        val light = color(pair.firstOrNull() ?: "#000000").copy(alpha = alpha)
        return ColorProvider(day = light, night = pair.getOrNull(1)?.let { color(it).copy(alpha = alpha) } ?: light)
    }

    /** The page the app's list of cards stands on. */
    val page: ColorProvider = pair(listOf("#F4F5F1", "#13110E"))

    /** `Color.primary`: the label's colour on a card. */
    val primary: ColorProvider = ColorProvider(day = Color.Black, night = Color.White)
}

/** The narrowest widget that shows two cards side by side, two cards on their side on a phone. */
private val MEDIUM_WIDTH = 250.dp

/**
 * How much wider than tall a widget is from which it is medium: midway, in proportion, between the iPhone's small widget
 * (170 × 170) and its medium one (364 × 170).
 */
private val MEDIUM_SHAPE = sqrt(364f / 170f)

/**
 * Whether a widget `size` big shows its cards as the iPhone's medium widget does, wide enough and wide for its height:
 * two side by side, or one across. A two-by-two widget on a phone is small upright and medium on its side.
 */
fun isMedium(size: DpSize): Boolean = size.width >= MEDIUM_WIDTH && size.width.value >= size.height.value * MEDIUM_SHAPE

/** A card's pictures as the widget reads them: its mark, and its route as the widget's shape shows it, light and dark. */
class WidgetCardArt(val mark: Pair<Bitmap, Bitmap>, val route: Pair<Bitmap, Bitmap>?)

/**
 * `ParcelCards`' one or two cards in a small or medium widget, each a parcel with its card and its pictures: one fills
 * the widget, in the iPhone's systemMedium shape where the widget is wide for its height ([isMedium]); two stand side by
 * side. A card opens its parcel, and the page between two cards opens `page`.
 */
@Composable
internal fun OneOrTwoCards(
    languageCode: String,
    cards: List<Triple<DeliveryWidgetParcel, DeliveryWidgetCard, WidgetCardArt>>,
    size: DpSize,
    type: WidgetText,
    page: Intent,
) {
    val context = LocalContext.current
    val only = cards.singleOrNull()
    if (only != null) {
        val shape = if (isMedium(size)) DeliveryWidgetPicture.Wide else DeliveryWidgetPicture.Small
        val (parcel, card, art) = only
        val words = CardWords(parcel, card, shape, room = size.inside(MARGIN), type, languageCode, hasRoute = art.route != null)
        Box(root().background(WidgetCardColors.pair(card.surface)).clickable(openParcel(context, parcel))) {
            CardBackground(art, shape, size)
            Box(GlanceModifier.fillMaxSize().padding(MARGIN)) { CardView(parcel, card, art, words) }
        }
    } else {
        val half = DpSize((size.width - MARGIN * 2 - CARD_SPACING) / 2, size.height - MARGIN * 2)
        // The page between the cards opens the list, as WidgetKit's does, but isn't an item of its own for TalkBack, as
        // the iPhone's page isn't one for VoiceOver: its cards are.
        Box(root().background(WidgetCardColors.page)) {
            PageTap(page)
            Row(GlanceModifier.fillMaxSize().padding(MARGIN)) {
                cards.forEachIndexed { index, (parcel, card, art) ->
                    if (index > 0) Spacer(GlanceModifier.width(CARD_SPACING))
                    HalfCard(parcel, card, art, half, type, languageCode, GlanceModifier.defaultWeight().fillMaxHeight())
                }
            }
        }
    }
}

/** A card `size` big, about half a medium widget wide: one of two side by side, or of two or three down a narrow large widget. */
@Composable
internal fun HalfCard(
    parcel: DeliveryWidgetParcel,
    card: DeliveryWidgetCard,
    art: WidgetCardArt,
    size: DpSize,
    type: WidgetText,
    languageCode: String,
    modifier: GlanceModifier,
) {
    val context = LocalContext.current
    Box(modifier.cornerRadius(14.dp).background(WidgetCardColors.pair(card.surface)).clickable(openParcel(context, parcel))) {
        CardBackground(art, DeliveryWidgetPicture.Half, size)
        Box(GlanceModifier.fillMaxSize().padding(CARD_PADDING)) { CardView(parcel, card, art, halfCardWords(parcel, card, art, size, type, languageCode)) }
    }
}

/** The words of a [HalfCard] `size` big. */
internal fun halfCardWords(parcel: DeliveryWidgetParcel, card: DeliveryWidgetCard, art: WidgetCardArt, size: DpSize, type: WidgetText, languageCode: String) =
    CardWords(parcel, card, DeliveryWidgetPicture.Half, room = size.inside(CARD_PADDING), type, languageCode, hasRoute = art.route != null)

/**
 * A card's words as they fit `room`, the card inside its padding: the name on two lines where the card is tall enough
 * for them, else one, shrunk to 0.82 of its style to fit them; under it the status and the day on one line, past the
 * new-update dot where the parcel has one ([newUpdate]), else each on a line of its own, the day whole ([line]); and
 * Peek AI's phrase ([peekAi]) where the card holds it with the name on one line at least. A card with no room for all
 * that keeps the day alone of a parcel whose day may stand for its stage ([DeliveryWidgetParcel.dayAlone]).
 */
internal class CardWords(
    parcel: DeliveryWidgetParcel,
    card: DeliveryWidgetCard,
    val shape: DeliveryWidgetPicture,
    private val room: DpSize,
    val type: WidgetText,
    languageCode: String,
    hasRoute: Boolean = true,
) {
    private val half = shape == DeliveryWidgetPicture.Half
    private val margin = if (half) CARD_PADDING else MARGIN
    private val locale = ExtensionLocalizer.locale(languageCode)
    val markHeight = markHeight(shape)
    private val day = parcel.detail.takeIf { it != card.status }

    /** The status and the day on one line. */
    val status = day?.let { "${card.status} · $it" } ?: card.status

    /** Whether the status starts with the new-update dot (#72). */
    val newUpdate = parcel.newUpdate == true
    val spacing = if (half) 2.dp else 3.dp
    private val statusStyle = if (half) IosTextStyle.Caption2 else IosTextStyle.Caption

    /** What TalkBack reads for the mark, the card's first words: "New update." before the carrier while the dot shows. */
    val markDescription: String = newUpdateSpoken(parcel, languageCode)?.takeIf { newUpdate }?.let { "$it ${parcel.carrier}" } ?: parcel.carrier

    /** `Face`: what the card shows of the parcel. */
    private class Face(val label: FittedLine, val status: List<FittedLine>, val peekAi: PeekAiFit? = null)

    private val face: Face = run {
        val dotted = room.width - parcel.dotRoom
        val short = parcel.listShortStatus

        /** The day whole, its last day alone where it takes that, and without its hours on a card short of room (`wrapsSmaller`). */
        fun days(width: Dp, wrapsSmaller: Boolean, largest: Float = type.points(statusStyle)): FittedLine? = day?.let {
            val last = parcel.day.takeIf { parcel.isBetweenDays || wrapsSmaller } ?: it
            type.line((listOf(it, last) + last.onTwoLines).map { words -> words.openingLine(locale) }, statusStyle, width, wrapsSmaller, largest)
        }

        fun status(wrapsSmaller: Boolean = false): List<FittedLine> {
            val largest = if (wrapsSmaller) minOf(type.points(statusStyle), statusStyle.pointSize(DynamicTypeSize.Large)) else type.points(statusStyle)
            val day = days(room.width, wrapsSmaller, largest)
                ?: return listOf(type.line(listOf(card.status) + card.status.onTwoLines + short + short?.onTwoLines.orEmpty(), statusStyle, dotted, wrapsSmaller))
            if (type.lines(status, largest * LINE_FLOOR, FontWeight.Normal, dotted) <= 1) return listOf(type.line(listOf(status), statusStyle, dotted, largest = largest))
            return listOf(type.line(listOf(card.status, short) + card.status.onTwoLines, statusStyle, dotted, largest = largest), day)
        }

        val (two, one) = listOf(2, 1).map { lines ->
            FittedLine.of(
                parcel.label, type.points(if (half) IosTextStyle.Subheadline else if (shape == DeliveryWidgetPicture.Wide) IosTextStyle.Title3 else IosTextStyle.Headline),
                FontWeight.Medium, room.width, lines, 0.82f, type,
            )
        }
        val whole = status()
        fun dayAlone(wrapsSmaller: Boolean = false) = days(dotted, wrapsSmaller)?.takeIf { parcel.dayAlone == true }?.let(::listOf)
        val called = type.peekAiFit(parcel, languageCode, type.points(statusStyle), room.width)
            ?.let { listOfNotNull(Face(two, whole, it), Face(one, whole, it), dayAlone()?.let { day -> Face(one, day, it) }) }.orEmpty()
        val least = Face(one, dayAlone(wrapsSmaller = true) ?: status(wrapsSmaller = true))
        val faces = called + listOfNotNull(Face(two, whole), Face(one, whole), dayAlone()?.let { Face(one, it) }, least)
        val route = if (hasRoute && shape != DeliveryWidgetPicture.Wide) underPip(margin * 2 + room.height) else MARK_GAP
        faces.firstOrNull { markHeight + route + height(it) <= room.height } ?: least
    }
    val label: FittedLine = face.label

    /** How tall `face`'s words stand, from the name down. */
    private fun height(face: Face): Dp =
        face.label.height + spacing + face.status.fold(0.dp) { height, line -> height + line.height } + (face.peekAi?.let { spacing + it.height } ?: 0.dp)

    /**
     * How far under the mark the words start on a card `height` tall, for the parcel's name to keep off Pip, who stands on
     * the route down to its `floor`: the name's line has a little room of its own over the letters. A wide card's words
     * stand beside him, but where the card grows for them ([heightUnderPip]).
     */
    private fun underPip(height: Dp): Dp {
        val floor = DeliveryWidgetPictures.frame(shape).floor * routeScale(shape, DpSize(margin * 2 + room.width, height))
        return maxOf(floor.dp - margin - markHeight - OVER_LETTERS, MARK_GAP)
    }

    /** How tall a card is whose words, these ones, start under Pip on a route as wide as the card. */
    val heightUnderPip: Dp = margin * 2 + markHeight + (if (hasRoute) underPip(Dp.Infinity) else MARK_GAP) + height(face)

    /** The status, and the day where it takes a line of its own; the day alone where the card has no room for both. */
    val lines: List<FittedLine> = face.status

    /** What TalkBack reads for [lines] where they leave the status out. */
    val spoken: String? = status.takeIf { lines.size == 1 && day != null && lines.single().text != status }

    /** Peek AI's phrase under the status, where the card holds it. */
    val peekAi: PeekAiFit? = face.peekAi

    /** The width the top row leaves the mark, which shrinks to it as `scaledToFit` shrinks the iPhone's. */
    val markRoom = room.width
}

/** Text at the size it fits its room, on `lines` lines, and how tall it stands. */
internal class FittedLine(val text: String, val points: Float, val lines: Int, val height: Dp) {
    companion object {
        fun of(text: String, points: Float, weight: FontWeight, width: Dp, lines: Int, minimumScale: Float, type: WidgetText): FittedLine {
            val fitting = type.fit(text, points, weight, width, lines, minimumScale)
            return FittedLine(text, fitting, lines, type.height(text, fitting, weight, width, lines))
        }
    }
}

/**
 * `DeliveryWidgetCardBackground`: the card's route across its top, centred, fitting the card's width and height
 * (`scaledToFit`), never larger than it was drawn, which would blur it. On a card wider than that, as Android's widgets
 * can be, its sides fade into the card rather than end in edges.
 */
@Composable
internal fun CardBackground(art: WidgetCardArt, shape: DeliveryWidgetPicture, card: DpSize) {
    val drawn = art.route ?: return
    val frame = DeliveryWidgetPictures.frame(shape)
    val scale = routeScale(shape, card)
    val width = (frame.size.width * scale).dp
    val narrower = width < card.width - 1.dp
    val route = if (narrower) remember(drawn) { fadedSides(drawn.first, frame.size.width) to fadedSides(drawn.second, frame.size.width) } else drawn
    Box(GlanceModifier.fillMaxSize(), contentAlignment = Alignment.TopCenter) {
        DayNightPicture(route, R.layout.widget_route, GlanceModifier.width(width).height((frame.size.height * scale).dp), description = null)
    }
}

/** How large a card's route shows, of the size it was drawn at. */
private fun routeScale(shape: DeliveryWidgetPicture, card: DpSize): Double {
    val drawn = DeliveryWidgetPictures.frame(shape).size
    return minOf(1.0, card.width.value / drawn.width, card.height.value / drawn.height)
}

/**
 * Whether a card's route keeps off its mark: it fades in from the mark's foot at the size it was drawn at, behind the
 * mark on a narrower card, where it is to be still half faded at the foot.
 */
internal fun routeKeepsOffMark(shape: DeliveryWidgetPicture, card: DpSize): Boolean {
    val foot = (if (shape == DeliveryWidgetPicture.Half) CARD_PADDING else MARGIN) + markHeight(shape)
    val fade = DeliveryWidgetPictures.frame(shape).fade
    return (fade.start + fade.endInclusive) / 2 * routeScale(shape, card) >= foot.value
}

/** A copy of `picture`, drawn `points` wide, fading out over its outer [SIDE_FADE] on each side. */
internal fun fadedSides(picture: Bitmap, points: Double): Bitmap {
    val faded = picture.copy(Bitmap.Config.ARGB_8888, true)
    val width = faded.width.toFloat()
    val fade = (SIDE_FADE.value / points).toFloat().coerceAtMost(0.5f)
    val paint = android.graphics.Paint().apply {
        xfermode = PorterDuffXfermode(PorterDuff.Mode.DST_IN)
        shader = LinearGradient(
            0f, 0f, width, 0f, intArrayOf(AndroidColor.TRANSPARENT, AndroidColor.BLACK, AndroidColor.BLACK, AndroidColor.TRANSPARENT),
            floatArrayOf(0f, fade, 1 - fade, 1f), Shader.TileMode.CLAMP,
        )
    }
    android.graphics.Canvas(faded).drawRect(0f, 0f, width, faded.height.toFloat(), paint)
    return faded
}

/**
 * `DeliveryWidgetCardView`: a parcel's card as the app's list shows it, in its carrier's colours: the mark at the top,
 * over the route, and the parcel's name and status at the bottom, then Peek AI's phrase where the card holds it.
 */
@Composable
internal fun CardView(parcel: DeliveryWidgetParcel, card: DeliveryWidgetCard, art: WidgetCardArt, words: CardWords) {
    val type = words.type
    Column(GlanceModifier.fillMaxSize()) {
        Row(GlanceModifier.fillMaxWidth()) {
            val natural = words.markHeight * (art.mark.first.width.toFloat() / art.mark.first.height)
            val mark = GlanceModifier.height(words.markHeight).let { if (natural > words.markRoom) it.width(words.markRoom) else it }
            DayNightPicture(art.mark, R.layout.widget_mark, mark, description = words.markDescription)
            Spacer(GlanceModifier.defaultWeight())
        }
        Spacer(GlanceModifier.height(4.dp))
        Spacer(GlanceModifier.defaultWeight())
        Text(
            words.label.text, maxLines = words.label.lines,
            style = TextStyle(color = WidgetCardColors.primary, fontWeight = FontWeight.Medium, fontSize = type.sp(words.label.points)),
        )
        Spacer(GlanceModifier.height(words.spacing))
        words.lines.forEachIndexed { index, line ->
            val dot = if (index == 0 && words.newUpdate) WidgetCardColors.pair(card.ink, NEW_UPDATE_OPACITY) else null
            MarkedLine(line, WidgetCardColors.pair(card.ink), dot, type, spoken = words.spoken)
        }
        words.peekAi?.let {
            Spacer(GlanceModifier.height(words.spacing))
            PeekAiLine(it, WidgetCardColors.pair(card.ink), WidgetCardColors.pair(card.ink, PEEK_AI_PILL), type)
        }
    }
}

/**
 * The mark of a scan the reader hasn't seen (#72), first on a parcel's status line, as the app's cards draw it
 * (`NewUpdateDot`): a dot [NEW_UPDATE_DOT] wide in the line's colour at 80 % ([NEW_UPDATE_OPACITY]), [NEW_UPDATE_GAP]
 * before the words. TalkBack hears "New update." first in the parcel's words ([newUpdateSpoken]), not here.
 */
@Composable
internal fun NewUpdateDot(color: ColorProvider) {
    Box(GlanceModifier.size(NEW_UPDATE_DOT).cornerRadius(NEW_UPDATE_DOT / 2).background(color)) {}
    Spacer(GlanceModifier.width(NEW_UPDATE_GAP))
}

/**
 * `line` in `color`, after the new-update dot where the parcel has one (`dot`, its colour), which stands beside its first
 * line; Peek AI's phrase follows it where `peekAi` gives one. TalkBack reads `spoken` for it where given.
 */
@Composable
internal fun MarkedLine(
    line: FittedLine,
    color: ColorProvider,
    dot: ColorProvider?,
    type: WidgetText,
    spoken: String? = null,
    peekAi: (@Composable () -> Unit)? = null,
) {
    val wraps = line.lines > 1
    val said = if (spoken == null) GlanceModifier else GlanceModifier.semantics { contentDescription = spoken }
    Row(GlanceModifier.fillMaxWidth(), verticalAlignment = if (wraps) Alignment.Top else Alignment.CenterVertically) {
        if (dot != null && wraps) {
            Column {
                Spacer(GlanceModifier.height((line.height / line.lines - NEW_UPDATE_DOT) / 2))
                Row { NewUpdateDot(dot) }
            }
        } else if (dot != null) {
            NewUpdateDot(dot)
        }
        Text(line.text, if (peekAi == null) said.defaultWeight() else said, maxLines = line.lines, style = TextStyle(color = color, fontSize = type.sp(line.points)))
        if (peekAi != null) {
            Spacer(GlanceModifier.width(PEEK_AI_GAP))
            peekAi()
        }
    }
}

/** The room the new-update dot takes before the parcel's status line: none without one. */
internal val DeliveryWidgetParcel.dotRoom: Dp
    get() = if (newUpdate == true) NEW_UPDATE_DOT + NEW_UPDATE_GAP else 0.dp

/**
 * `WidgetLine`: the first of `words` that shows whole in a line `room` wide, as much smaller as it takes, down to
 * [LINE_FLOOR] of `largest`, the style's size; where none does at a larger text size, the first that does at the usual
 * one. Words may be on two lines ([onTwoLines]), which `wrapsSmaller` keeps no larger than at the usual text size, for
 * a widget short of height, or on three, never larger ([onThreeLines]). Where none shows whole, the last is cut short.
 */
internal fun WidgetText.line(
    words: List<String?>,
    style: IosTextStyle,
    room: Dp,
    wrapsSmaller: Boolean = false,
    largest: Float = points(style),
    weight: FontWeight = FontWeight.Normal,
): FittedLine {
    val wordings = words.filterNotNull().distinct()
    val usual = style.pointSize(DynamicTypeSize.Large)
    val sizes = if (largest > usual) listOf(largest, usual) else listOf(largest)
    fun lines(wording: String) = 1 + wording.count { it == '\n' }
    val (wording, points) = sizes.flatMap { size -> wordings.map { it to size } }
        .filter { (wording, size) -> size <= usual || lines(wording) <= if (wrapsSmaller) 1 else 2 }
        .firstOrNull { (wording, size) -> lines(wording, size * LINE_FLOOR, weight, room) <= lines(wording) }
        ?: (wordings.last() to sizes.last())
    return FittedLine.of(wording, points, weight, room, lines(wording), LINE_FLOOR, this)
}

/**
 * `ParcelListStatus`'s `ViewThatFits`: a row's or a pass's line, `room` wide: the stage and the day where both fit; else
 * the day it is expected alone, for a parcel the carrier has that needs nothing of the reader ([listDayAlone]), never a
 * bare day, without its hours where it takes that, then on two lines or three where the line `wraps`; else the stage
 * likewise, in the widget's shorter words where the app's don't fit ([listShortStatus]). With `smallDay` a day on two
 * lines is no larger than at the usual text size, and a stage stays on one. What opens the line takes a capital,
 * "Expected tomorrow" ([openingLine]).
 */
internal fun WidgetText.statusLine(
    parcel: DeliveryWidgetParcel,
    locale: Locale,
    style: IosTextStyle,
    room: Dp,
    wraps: Boolean = true,
    smallDay: Boolean = false,
): FittedLine {
    val whole = parcel.listLine.openingLine(locale)
    if (width(whole, points(style), FontWeight.Normal) <= room) return FittedLine.of(whole, points(style), FontWeight.Normal, room, 1, 1f, this)
    val expected = parcel.listDayAlone
    val words = if (expected != null) {
        val alone = parcel.day ?: expected
        listOf(expected, alone) + if (wraps) alone.onTwoLines + alone.onThreeLines else emptyList()
    } else {
        listOf(parcel.listStatus, parcel.listShortStatus) + if (wraps && !smallDay) parcel.listStatus.onTwoLines else emptyList()
    }
    return line(words.map { it?.openingLine(locale) }, style, room, wrapsSmaller = smallDay)
}

/** "New update." as TalkBack reads it first on a parcel with the dot (#72), as the app's cards say it; none without. */
internal fun newUpdateSpoken(parcel: DeliveryWidgetParcel, languageCode: String): String? =
    if (parcel.newUpdate == true) "${ExtensionLocalizer(languageCode).text("parcel.newUpdate")}." else null

/** The least of its size a parcel's line takes before it is cut short ([line]). */
internal const val LINE_FLOOR = 0.8f

/** The smallest a parcel's line in `style` is written: [LINE_FLOOR] of its size at the usual text. */
internal fun leastPoints(style: IosTextStyle): Float = style.pointSize(DynamicTypeSize.Large) * LINE_FLOOR

internal val NEW_UPDATE_DOT = 5.dp
internal val NEW_UPDATE_GAP = 5.dp
internal const val NEW_UPDATE_OPACITY = 0.8f

/**
 * A picture in its light and dark forms, which the launcher swaps as the phone's mode changes, with no word from the
 * app: an image view of `layout` (widget_route, widget_mark) given both.
 */
@Composable
internal fun DayNightPicture(picture: Pair<Bitmap, Bitmap>, @LayoutRes layout: Int, modifier: GlanceModifier, description: String?) {
    val context = LocalContext.current
    val views = RemoteViews(context.packageName, layout).apply {
        // Shared, as Android 13 does by itself: Android 12 writes small pictures into the message, which a full list's outgrow.
        setIcon(R.id.widget_picture, "setImageIcon", Icon.createWithBitmap(picture.first.asShared()), Icon.createWithBitmap(picture.second.asShared()))
        setContentDescription(R.id.widget_picture, description)
    }
    AndroidRemoteViews(views, modifier)
}

/**
 * A tap on the widget's page, behind what it shows, opening `intent` (widget_tap): a view TalkBack passes over, as
 * VoiceOver passes over a widget's background.
 */
@Composable
internal fun PageTap(intent: Intent) {
    val context = LocalContext.current
    val views = RemoteViews(context.packageName, R.layout.widget_tap).apply {
        setOnClickPendingIntent(R.id.widget_tap, PendingIntent.getActivity(context, 0, intent, PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT))
    }
    AndroidRemoteViews(views, GlanceModifier.fillMaxSize())
}

/** `widgetURL` and `Link`: the parcel on the deliveries, through the app's routing (NativeRoute), in the app's window. */
internal fun openParcel(context: Context, parcel: DeliveryWidgetParcel): Action =
    actionStartActivity(Intent(Intent.ACTION_VIEW, parcel.widgetLink.toUri(), context, MainActivity::class.java))

/** The widget's whole surface, its corners the launcher's, as a widget's background is. */
internal fun root(): GlanceModifier =
    GlanceModifier.fillMaxSize().appWidgetBackground().cornerRadius(android.R.dimen.system_app_widget_background_radius)

internal fun markHeight(shape: DeliveryWidgetPicture): Dp = if (shape == DeliveryWidgetPicture.Half) 13.dp else 15.dp

private fun DpSize.inside(padding: Dp) = DpSize(width - padding * 2, height - padding * 2)

/** A transparent picture `width` × `height` dp at the screen's density, drawn one unit to the dp but for [drawSymbol]'s own density. */
internal fun bitmap(context: Context, width: Float, height: Float, draw: DrawScope.() -> Unit): Bitmap {
    val density = context.resources.displayMetrics.density
    val pixelsWide = (width * density).roundToInt().coerceAtLeast(1)
    val pixelsHigh = (height * density).roundToInt().coerceAtLeast(1)
    val image = ImageBitmap(pixelsWide, pixelsHigh, ImageBitmapConfig.Argb8888)
    CanvasDrawScope().draw(Density(1f), LayoutDirection.Ltr, Canvas(image), androidx.compose.ui.geometry.Size(pixelsWide.toFloat(), pixelsHigh.toFloat())) {
        scale(density, density, pivot = Offset.Zero) { draw() }
    }
    return image.asAndroidBitmap()
}

private val MARGIN = 16.dp
private val CARD_SPACING = 8.dp
private val CARD_PADDING = 10.dp
private val SIDE_FADE = 16.dp

/** The least room between a card's mark and its name. */
private val MARK_GAP = 4.dp

/** The room a line has over its letters. */
private val OVER_LETTERS = 3.dp
