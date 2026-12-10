package com.plhery.peekdeliverytracker.ui.passport

import android.graphics.Canvas
import android.graphics.Paint
import android.graphics.Typeface
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.tween
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.Stable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.GraphicsLayerScope
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.asAndroidPath
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.drawIntoCanvas
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.nativeCanvas
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.graphics.vector.PathParser
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.plhery.peekdeliverytracker.core.Continent
import com.plhery.peekdeliverytracker.core.CountryStamp
import com.plhery.peekdeliverytracker.core.PassportData
import com.plhery.peekdeliverytracker.core.TrackingLocation
import com.plhery.peekdeliverytracker.ui.LocalLanguage
import com.plhery.peekdeliverytracker.ui.LocalLocalizer
import com.plhery.peekdeliverytracker.ui.theme.IosTextStyle
import com.plhery.peekdeliverytracker.ui.theme.PeekTheme
import com.plhery.peekdeliverytracker.ui.theme.sfLines
import com.plhery.peekdeliverytracker.ui.theme.SensoryFeedback
import com.plhery.peekdeliverytracker.ui.theme.SensoryFeedbackEffect
import kotlinx.coroutines.delay

// The web's `CountryInk`: a country's ink stamp, its continent's outline with the inner line, its running number, its
// code and the day a parcel first reached it, in the country's tone and tilt. The Countries page and the year's card
// draw it alike; a new one drops in on the page.

/** A path of passport.json's, as the canvas draws it, parsed once. */
private val canvasPaths = HashMap<String, android.graphics.Path>()

internal fun androidPath(data: String): android.graphics.Path = synchronized(canvasPaths) {
    canvasPaths.getOrPut(data) { PathParser().parsePathString(data).toPath().asAndroidPath() }
}

/**
 * The words in the system face at [weight], their baseline at [y] (or their middle, [middle]), [spacing] apart, squeezed
 * to [maxWidth] as a canvas's `fillText` does.
 */
internal fun Canvas.drawWords(
    text: String,
    x: Float,
    y: Float,
    size: Float,
    weight: Int,
    color: Int,
    spacing: Float = 0f,
    align: Paint.Align = Paint.Align.LEFT,
    maxWidth: Float? = null,
    middle: Boolean = false,
) {
    val paint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        typeface = Typeface.create(Typeface.DEFAULT, weight, false)
        textSize = size
        this.color = color
        textAlign = align
        letterSpacing = spacing / size
    }
    val baseline = if (middle) y - (paint.fontMetrics.ascent + paint.fontMetrics.descent) / 2 else y
    val width = paint.measureText(text)
    save()
    if (maxWidth != null && width > maxWidth) scale(maxWidth / width, 1f, x, baseline)
    drawText(text, x, baseline, paint)
    restore()
}

/**
 * A country's ink stamp in [box], turned by [tilt] degrees about its middle: its continent's outline ([outline] wide in
 * the 124×92 box, 1.7 at rest), the inner line (0.8 at .55, scaled by the layout's `inner` about the middle), "Nº 01",
 * its code and its first [day], all in [color]; the code alone where [number] and [day] are left out, as a friend's are.
 */
internal fun Canvas.inkStamp(
    box: CardBox,
    code: String,
    number: Int?,
    day: String?,
    continent: Continent,
    tilt: Float,
    color: Int,
    outline: Float = INK_LINE,
) {
    val scale = box.w / INK_WIDTH
    val layout = PassportData.layout(continent)
    val path = androidPath(PassportData.outline(continent))
    val line = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        style = Paint.Style.STROKE
        strokeJoin = Paint.Join.ROUND
        strokeWidth = outline
        this.color = color
    }
    save()
    translate(box.x + box.w / 2, box.y + box.h / 2)
    rotate(tilt)
    scale(scale, scale)
    translate(-62f, -46f)
    drawPath(path, line)
    save()
    val inner = layout.inner.toFloat()
    translate(62f, 46f)
    scale(inner, inner)
    translate(-62f, -46f)
    line.strokeWidth = 0.8f / inner
    line.alpha = (0.55f * android.graphics.Color.alpha(color)).toInt()
    drawPath(path, line)
    restore()
    val small = layout.small.toFloat()
    if (number != null) drawWords("Nº ${number.toString().padStart(2, '0')}", 62f, layout.number.toFloat(), small, 600, color, 1.3f, Paint.Align.CENTER)
    drawWords(code, 63f, layout.code.toFloat(), layout.codeSize.toFloat(), 700, color, 2f, Paint.Align.CENTER)
    if (day != null) drawWords(day, 62f, layout.date.toFloat(), small, 600, color, layout.dateSpacing.toFloat(), Paint.Align.CENTER)
    restore()
}

/**
 * A new country's ink dropping in among those landing together ([drop] its place): 180 ms after its page shows, then
 * 120 ms more for each before it, and [grow] ms more where the page grows first ([CountriesRoom]). The first two drop
 * (scale 1.6, tilt −10° and 14 above, in place by [IMPACT], then resting by 520 ms, the outline bleeding from 2.4 back
 * to 1.7); further ones fade in over 200 ms. Its caption rises 80 ms after its own impact and its New pill pops 200 ms
 * after it. [time] is the ms since its own start; past [END] it rests. Under Reduce Motion it is there.
 */
@Stable
internal class InkDrop(val drop: Int?, private val clock: Animatable<Float, *>?, private val grow: Float = 0f) {
    val delay: Float get() = if (drop == null) 0f else start(drop, grow)
    val time: Float get() = clock?.value?.minus(delay) ?: SealPress.REST
    val falls: Boolean get() = drop != null && drop < FALLING

    companion object {
        const val IMPACT = 234f

        /** The drop (520), the caption (impact + 80 + 300) and the pill (impact + 200 + 200), all done. */
        const val END = 634f

        /** How many of those landing together drop; the others appear. */
        const val FALLING = 2

        /** When the [drop]th country landing starts, after the page's [grow]: 180 ms on, 120 ms apart. */
        fun start(drop: Int, grow: Float = 0f): Float = grow + 180f + drop * 120f
    }
}

/**
 * The clock a new country's ink drops in by: none for a country that isn't new, nor under Reduce Motion. It waits [lead]
 * ms first, the page's turn into view, and [grow] ms more where the page grows first. The first one plays one light
 * impact as it lands.
 */
@Composable
internal fun rememberInkDrop(drop: Int?, lead: Int = 0, grow: Float = 0f): InkDrop {
    val reduceMotion = PeekTheme.reduceMotion
    val clock = remember(drop, reduceMotion) { if (drop == null || reduceMotion) null else Animatable(0f) }
    val ink = remember(drop, clock) { InkDrop(drop, clock, grow) }
    var landed by remember { mutableIntStateOf(0) }
    SensoryFeedbackEffect(SensoryFeedback.Impact(SensoryFeedback.Impact.Weight.Light, 0.65), landed)
    if (clock != null) {
        LaunchedEffect(clock) {
            if (lead > 0) delay(lead.toLong())
            val end = ink.delay + InkDrop.END
            if (drop == 0) {
                val impact = ink.delay + InkDrop.IMPACT
                clock.animateTo(impact, tween(impact.toInt(), easing = LinearEasing))
                landed++
                clock.animateTo(end, tween((end - impact).toInt(), easing = LinearEasing))
            } else {
                clock.animateTo(end, tween(end.toInt(), easing = LinearEasing))
            }
        }
    }
    return ink
}

/**
 * How the Countries page makes room for the countries landing together at [places] (in the grid's order, which is their
 * drop order) among [total], [columns] to a row. They usually take the highest Nº and land at its end, but one first
 * reached before others sorts among them. Where they add a row, the page grows to its new height first, from the rows it
 * held without them ([grownFrom]), unless they are its very first; and as each of the first two lands, the stamp before it
 * in its row and the one above it give way ([nudges]), but not a new one.
 */
internal fun countriesRoom(places: List<Int>, total: Int, columns: Int): CountriesRoom {
    if (places.isEmpty() || columns <= 0) return CountriesRoom.NONE
    fun rows(count: Int) = (count + columns - 1) / columns
    val kept = total - places.size
    val grownFrom = rows(kept).takeIf { kept > 0 && rows(total) > it }
    val nudges = places.take(InkDrop.FALLING).flatMapIndexed { drop, index ->
        listOfNotNull(
            CountriesRoom.Nudge(index - 1, drop, -GIVE_WAY, 0f).takeIf { index % columns != 0 },
            CountriesRoom.Nudge(index - columns, drop, 0f, -GIVE_WAY),
        ).filter { it.index >= 0 && it.index !in places }
    }
    return CountriesRoom(grownFrom, nudges)
}

/** [countriesRoom]: the rows the page grows from, if it grows, and the stamps that give way. */
internal data class CountriesRoom(val grownFrom: Int?, val nudges: List<Nudge>) {
    /** The stamp at [index] giving way to the [drop]th country landing: [x] and [y] dp from where it stands. */
    data class Nudge(val index: Int, val drop: Int, val x: Float, val y: Float)

    /** How long the page grows before the drops: 240 ms, or none. */
    val grow: Float get() = if (grownFrom != null) GROW else 0f

    companion object {
        val NONE = CountriesRoom(null, emptyList())
    }
}

/**
 * The Countries page making [room] as its new countries land, by a clock that waits the page's turn: the page grows by
 * the rows they open, 180 ms on, over 240 ms (`move`); at each of the first two impacts the stamps beside and above jump
 * 1.5 away at .985 and ease back over 240 ms (`settle`). No clock under Reduce Motion: the page stands at its height and
 * nothing gives way.
 */
@Stable
internal class MakingRoom(val room: CountriesRoom, private val clock: Animatable<Float, *>?) {
    /** How far the page has grown to its new height, 0 to 1. */
    val grown: Float get() = clock?.let { phase(it.value, ROOM_DELAY, GROW, PassportMove) } ?: 1f

    private fun impact(drop: Int) = InkDrop.start(drop, room.grow) + InkDrop.IMPACT

    /** The stamp at [index] giving way in [layer], to the latest of the drops beside or under it that has landed. */
    fun giveWay(layer: GraphicsLayerScope, index: Int) {
        val time = clock?.value ?: return
        val nudge = room.nudges.lastOrNull { it.index == index && time >= impact(it.drop) } ?: return
        val back = phase(time, impact(nudge.drop), GIVE_BACK, PassportSettle)
        if (back >= 1f) return
        with(layer) {
            translationX = nudge.x.dp.toPx() * (1 - back)
            translationY = nudge.y.dp.toPx() * (1 - back)
            scaleX = GIVEN_SCALE + (1 - GIVEN_SCALE) * back
            scaleY = scaleX
        }
    }

    /** The clock run, [lead] ms on: until the page has grown and the second impact's stamps are back, at the latest. */
    suspend fun play(lead: Int) {
        val clock = clock ?: return
        if (lead > 0) delay(lead.toLong())
        clock.animateTo(END, tween(END.toInt(), easing = LinearEasing))
    }

    private companion object {
        val END = InkDrop.start(InkDrop.FALLING - 1, GROW) + InkDrop.IMPACT + GIVE_BACK
    }
}

/**
 * The clock the Countries page makes [room] by: none where nothing grows or gives way, nor under Reduce Motion. It waits
 * [lead] ms first, the page's turn into view, and plays once for the first country landing ([CountriesRoom] is kept from
 * then: one landing later drops in the room there is).
 */
@Composable
internal fun rememberMakingRoom(room: CountriesRoom, firstNew: Int, lead: Int): MakingRoom {
    val reduceMotion = PeekTheme.reduceMotion
    val moves = !reduceMotion && (room.grownFrom != null || room.nudges.isNotEmpty())
    val making = remember(firstNew, reduceMotion) { MakingRoom(room, if (moves) Animatable(0f) else null) }
    LaunchedEffect(making) { making.play(lead) }
    return making
}

/**
 * `CountryInk`: [code]'s ink stamp, at most 124 wide and 92 high for 124, in its tone's text colour and its tilt, with
 * its running [number] and first [day] where they are given; [drop] drops it in. Hidden from TalkBack: its button says
 * it.
 */
@Composable
internal fun CountryInk(code: String, number: Int?, day: String?, drop: InkDrop?, modifier: Modifier = Modifier) {
    val colors = PeekTheme.colors
    val ink = PassportData.countryInk(code)
    val color = colors.resolve(ink.tone.ink).toArgb()
    val continent = ink.continent
    Box(
        modifier
            .widthIn(max = INK_WIDTH.dp)
            .aspectRatio(INK_WIDTH / INK_HEIGHT)
            .clearAndSetSemantics {}
            .graphicsLayer {
                val time = drop?.time ?: SealPress.REST
                if (time >= SealPress.REST || drop == null) return@graphicsLayer
                if (drop.falls) {
                    val fall = phase(time, 0f, InkDrop.IMPACT, PassportDrop)
                    val settle = phase(time, InkDrop.IMPACT, 520f - InkDrop.IMPACT, PassportSettle)
                    val scale = if (time < InkDrop.IMPACT) 1.6f + (0.95f - 1.6f) * fall else 0.95f + 0.05f * settle
                    scaleX = scale
                    scaleY = scale
                    rotationZ = -10f * (1 - fall)
                    translationY = -14.dp.toPx() * (1 - fall)
                    alpha = phase(time, 0f, 100f)
                } else {
                    alpha = phase(time, 0f, 200f)
                }
            }
            .drawBehind {
                // The outline bleeds at the impact and dries back to its width.
                val time = drop?.time ?: SealPress.REST
                val outline = if (drop?.falls == true && time < SealPress.REST) {
                    INK_BLEED + (INK_LINE - INK_BLEED) * phase(time, InkDrop.IMPACT, 520f - InkDrop.IMPACT, PassportSettle)
                } else {
                    INK_LINE
                }
                drawIntoCanvas {
                    it.nativeCanvas.inkStamp(CardBox(0f, 0f, size.width, size.height), code, number, day, continent, ink.tilt.toFloat(), color, outline)
                }
            },
    )
}

/**
 * The Countries page: one ink stamp per country in the order they were reached, two to a row, three where the page is
 * [wide] (560 or more, or the book lying open), one and two at the accessibility text sizes, rows 22 apart and columns 12. Each is a button whose popover says when a
 * parcel first reached it. The ones new since the passport last opened ([dropping], in order) drop in once the page
 * shows, [lead] ms after it is turned to, the page making room for them first ([countriesRoom]). With no country yet, a
 * dashed ghost of a stamp over what will fill the page.
 */
@Composable
internal fun PassportCountries(state: PassportState, countries: List<CountryStamp>, dropping: List<String>, wide: Boolean, lead: Int) {
    if (countries.isEmpty()) {
        CountriesEmpty()
        return
    }
    val columns = if (PeekTheme.dynamicTypeSize.isAccessibilitySize) (if (wide) 2 else 1) else (if (wide) 3 else 2)
    val places = countries.indices.filter { countries[it].code in dropping }
    val making = rememberMakingRoom(countriesRoom(places, countries.size, columns), places.firstOrNull() ?: -1, lead)
    StampGrid(columns, gap = 12.dp, rowGap = 22.dp, grows = making.room.grownFrom, grown = { making.grown }) {
        countries.forEachIndexed { index, country ->
            androidx.compose.runtime.key(country.code) {
                CountryCell(state, country, dropping.indexOf(country.code).takeIf { it >= 0 }, lead, index, making)
            }
        }
    }
}

/**
 * One country: its ink, then its flag (hidden from TalkBack) and name, then its parcels; read as its name, the day it was
 * first reached and its parcels, and "New" while it is new. [drop] is its place among the inks landing together; its
 * caption rises 80 ms after its own ink lands and its New pill pops 200 ms after. Its ink, the [index]th, gives way as a
 * new one lands beside or under it ([making]).
 */
@Composable
private fun CountryCell(state: PassportState, country: CountryStamp, drop: Int?, lead: Int, index: Int, making: MakingRoom) {
    val localizer = LocalLocalizer.current
    val language = LocalLanguage.current
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val id = PassportSelection.country(country.code)
    val expanded = state.expanded == id
    var anchor by remember { mutableStateOf(Rect.Zero) }
    val name = TrackingLocation.countryName(country.code, language)
    val reached = localizer.text("passport.firstReached", mapOf("date" to stampFullDay(country.firstAt, language)))
    val parcels = localizer.text("passport.parcels.many", mapOf("count" to country.count))
    val label = listOfNotNull(name, reached, parcels, if (drop != null) localizer.text("passport.new") else null).joinToString(", ")
    val details = "$reached · ${country.label.ifEmpty { localizer.text("common.parcel") }}\n$parcels"
    val ink = rememberInkDrop(drop, lead, making.room.grow)
    Box(
        Modifier
            .fillMaxWidth()
            .popoverAnchor { anchor = it }
            .testTag("$PASSPORT_COUNTRY.${country.code}")
            .passportButton(label, expansionValue(expanded, details, localizer), expansionHint(expanded, localizer)) { state.toggle(id) },
        contentAlignment = Alignment.TopCenter,
    ) {
        Column(Modifier.fillMaxWidth().padding(vertical = 4.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(3.dp)) {
            // Not filling the width, which would override the ink's own cap of 124, as on the web and iPhone.
            CountryInk(
                country.code, country.number, inkDay(country.firstAt, language), ink,
                Modifier.testTag("$PASSPORT_COUNTRY_INK.${country.code}").padding(bottom = 6.dp).graphicsLayer { making.giveWay(this, index) },
            )
            Column(
                Modifier.graphicsLayer {
                    if (drop != null && ink.time < SealPress.REST) {
                        val rise = phase(ink.time, InkDrop.IMPACT + 80f, 300f, PassportSettle)
                        translationY = 8.dp.toPx() * (1 - rise)
                        alpha = rise
                    }
                },
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(3.dp),
            ) {
                Text(
                    "${TrackingLocation.flag(country.code)} $name", color = colors.ink,
                    style = type.fixed(type.scaled(12.5f, IosTextStyle.Caption)).sfLines(), textAlign = TextAlign.Center,
                )
                Text(parcels, color = colors.secondaryText, style = type.fixed(type.scaled(11f, IosTextStyle.Caption2)).sfLines(), textAlign = TextAlign.Center)
            }
        }
        if (drop != null) {
            NewPill(ink.time, InkDrop.IMPACT + 200f, Modifier.align(Alignment.TopEnd).offset(x = (-6).dp, y = (-6).dp))
        }
    }
    ExplanationPopover(state, id, anchor, name, details)
}

/** No country yet: a dashed ghost of an ink stamp, 124×92 turned −4°, over `passport.countriesEmpty`. */
@Composable
private fun CountriesEmpty() {
    val localizer = LocalLocalizer.current
    LocalLanguage.current
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val line = colors.separator
    Column(
        Modifier.fillMaxWidth().padding(start = 10.dp, top = 22.dp, end = 10.dp, bottom = 8.dp).testTag(PASSPORT_COUNTRIES_EMPTY),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(18.dp),
    ) {
        Box(
            Modifier
                .size(INK_WIDTH.dp, INK_HEIGHT.dp)
                .rotate(-4f)
                .drawBehind {
                    val width = 1.5.dp.toPx()
                    drawRoundRect(
                        line, Offset(width / 2, width / 2), Size(size.width - width, size.height - width), CornerRadius(12.dp.toPx() - width / 2),
                        style = Stroke(width, pathEffect = PathEffect.dashPathEffect(floatArrayOf(3 * width, 2 * width))),
                    )
                },
        )
        Text(localizer.text("passport.countriesEmpty"), color = colors.secondaryText, style = type.subheadline.sfLines(), textAlign = TextAlign.Center)
    }
}

/** The page's growth to a new row, 180 ms after it shows; the stamps giving way, how far, how small, and back. */
private const val ROOM_DELAY = 180f
private const val GROW = 240f
private const val GIVE_WAY = 1.5f
private const val GIVEN_SCALE = 0.985f
private const val GIVE_BACK = 240f

/** The ink's box, and its outline's width at rest and as it bleeds. */
internal const val INK_WIDTH = 124f
internal const val INK_HEIGHT = 92f
private const val INK_LINE = 1.7f
private const val INK_BLEED = 2.4f

/** The test tags of a country on the Countries page (then its code) and of the page without one. */
const val PASSPORT_COUNTRY = "$PASSPORT.country"
const val PASSPORT_COUNTRY_INK = "$PASSPORT.countryInk"
const val PASSPORT_COUNTRIES_EMPTY = "$PASSPORT.countriesEmpty"
