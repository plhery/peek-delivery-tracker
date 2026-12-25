package com.plhery.peekdeliverytracker.ui.passport

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.Layout
import androidx.compose.ui.layout.layout
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.layout.positionInWindow
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.onClick
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Constraints
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.plhery.peekdeliverytracker.core.AppLanguage
import com.plhery.peekdeliverytracker.core.CarrierCatalog
import com.plhery.peekdeliverytracker.core.FoundationDurations
import com.plhery.peekdeliverytracker.core.LittleWords
import com.plhery.peekdeliverytracker.core.Localizer
import com.plhery.peekdeliverytracker.core.PassportBook
import com.plhery.peekdeliverytracker.core.PassportNumbersRecord
import com.plhery.peekdeliverytracker.core.PassportStatistics
import com.plhery.peekdeliverytracker.core.StampProgress
import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.ui.LocalLanguage
import com.plhery.peekdeliverytracker.ui.LocalLocalizer
import com.plhery.peekdeliverytracker.ui.LocalNow
import com.plhery.peekdeliverytracker.ui.draw.ContinuousRoundedShape
import com.plhery.peekdeliverytracker.ui.sheet.Popover
import com.plhery.peekdeliverytracker.ui.sheet.PopoverSize
import com.plhery.peekdeliverytracker.ui.theme.DynamicTypeSize
import com.plhery.peekdeliverytracker.ui.theme.IosTextStyle
import com.plhery.peekdeliverytracker.ui.theme.MinimumScale
import com.plhery.peekdeliverytracker.ui.theme.PeekTheme
import com.plhery.peekdeliverytracker.ui.theme.LocalCarrierIdentities
import com.plhery.peekdeliverytracker.ui.theme.PressStyle
import com.plhery.peekdeliverytracker.ui.theme.button
import com.plhery.peekdeliverytracker.ui.theme.monospacedDigit
import com.plhery.peekdeliverytracker.ui.theme.oneLine
import com.plhery.peekdeliverytracker.ui.theme.sfLines
import java.text.NumberFormat
import java.time.LocalDate
import java.time.ZoneId
import kotlin.math.max
import kotlin.math.roundToInt

/**
 * `formattedDuration(_:full:)`: under a minute the passport's own words, else Foundation's days and hours or hours and
 * minutes ([FoundationDurations]), spelled out where [full].
 */
internal fun passportDuration(seconds: Double, localizer: Localizer, full: Boolean = false): String =
    if (seconds < 60) {
        localizer.text(if (full) "passport.lessThanOneMinute" else "passport.underOneMinute")
    } else {
        FoundationDurations.string(seconds, localizer.language, full)
    }

/** `expansionValue(_:explanation:)`: collapsed, or expanded and what the popover says. */
internal fun expansionValue(expanded: Boolean, explanation: String, localizer: Localizer): String {
    val state = expansionState(expanded, localizer)
    return if (expanded) LittleWords.sentences(LittleWords.ended(state, localizer.language.rawValue), explanation) else state
}

private fun expansionState(expanded: Boolean, localizer: Localizer): String =
    localizer.text(if (expanded) "passport.expansionState.expanded" else "passport.expansionState.collapsed")

/** `PassportCopy.expansionHint(expanded:)`. */
internal fun expansionHint(expanded: Boolean, localizer: Localizer): String =
    localizer.text(if (expanded) "passport.expansionHint" else "passport.detailsHint")

/** `Text(_:format: .number)`: a count in the app language's digits and grouping. */
private fun number(count: Int, localizer: Localizer): String = NumberFormat.getIntegerInstance(localizer.language.locale).format(count)

/**
 * A button of the passport's that explains itself: `PassportPressStyle` under the finger, [toggle] on a tap, and read
 * as its [label] alone, with the popover's state as its value and what a tap does as its hint, as
 * iOS's `.accessibilityLabel`, `.accessibilityValue` and `.accessibilityHint` give them.
 */
internal fun Modifier.passportButton(label: String, value: String, hint: String, toggle: () -> Unit): Modifier =
    clickable(interactionSource = null, indication = PressStyle.Passport, onClick = toggle)
        .clearAndSetSemantics {
            contentDescription = label
            stateDescription = value
            role = Role.Button
            onClick(label = hint) {
                toggle()
                true
            }
        }

/** Where a view stands in the window, unclipped by the scroll, for the popover's arrow to point at. */
internal fun Modifier.popoverAnchor(onAnchor: (Rect) -> Unit): Modifier = onGloballyPositioned { coordinates ->
    val position = coordinates.positionInWindow()
    onAnchor(Rect(position, Size(coordinates.size.width.toFloat(), coordinates.size.height.toFloat())))
}

/**
 * `.popover(isPresented: presentation(id)) { explanationBubble(...) }` with `.presentationCompactAdaptation(.popover)`:
 * a popover on the paper, over its item with the arrow down at its middle, on a phone too. A tap outside it or the
 * back closes it without the impact.
 */
@Composable
internal fun ExplanationPopover(state: PassportState, id: String, anchor: Rect, title: String, explanation: String) =
    ExplanationPopover(state.expanded == id, anchor, { state.dismiss(id) }, title, explanation, PASSPORT_POPOVER)

/**
 * The passport's popover for whoever explains with it, a friend's stamps too: [title] and [explanation] on the paper,
 * over [anchor] with the arrow down at its middle, while [visible]; [onDismiss] as a tap outside it or the back closes
 * it. What it holds is tagged [tag].
 */
@Composable
internal fun ExplanationPopover(visible: Boolean, anchor: Rect, onDismiss: () -> Unit, title: String, explanation: String, tag: String) {
    Popover(
        visible = visible,
        anchor = anchor,
        onDismiss = onDismiss,
        paneTitle = title, id = tag,
        size = BUBBLE_SIZE,
        above = true,
        radius = BUBBLE_RADIUS,
        // One step up from the page's paper, as a sheet's rows are.
        ground = PeekTheme.colors.raised,
    ) {
        ExplanationBubble(title, explanation, tag)
    }
}

/**
 * `explanationBubble(title:explanation:)`: the title as a heading and what it means under it in the ink's secondary,
 * 260 wide and as tall as they are, in by 20; they scroll where the window has no room for them.
 */
@Composable
private fun ExplanationBubble(title: String, explanation: String, tag: String) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    Column(Modifier.testTag(tag).fillMaxWidth().verticalScroll(rememberScrollState()).padding(BUBBLE_PADDING), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Text(title, Modifier.semantics { heading() }, color = colors.ink, style = type.headline.sfLines())
        Text(explanation, color = colors.secondaryText, style = type.subheadline.sfLines())
    }
}

/**
 * `passport(_:)`, the cover: the parcels delivered, large, over "Delivered", and the parcel seal tilted at its side (none
 * at the accessibility sizes), on the accent; one button whose popover says what counts. A count that changed since the
 * cover was last shown, from [from], rolls in once ([RollingCount]); TalkBack reads the new one.
 */
@Composable
internal fun PassportCover(state: PassportState, stats: PassportStatistics, from: Int? = null) {
    val localizer = LocalLocalizer.current
    val language = LocalLanguage.current
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val count = stats.deliveredCount
    val delivered = remember(count, localizer, language) { localizer.text("passport.delivered", mapOf("count" to count)) }
    val explanation = remember(localizer, language) { localizer.text("passport.deliveredExplanation") }
    val expanded = state.expanded == PassportSelection.COVER
    var anchor by remember { mutableStateOf(Rect.Zero) }
    val toggle = { state.toggle(PassportSelection.COVER) }
    Box(
        Modifier
            .fillMaxWidth()
            .background(colors.accent, ContinuousRoundedShape(COVER_RADIUS))
            .padding(vertical = 26.dp, horizontal = 24.dp),
    ) {
        Row(
            Modifier
                .fillMaxWidth()
                .heightIn(min = 118.dp)
                .popoverAnchor { anchor = it }
                .testTag(PASSPORT_COVER)
                .passportButton(
                    "$count $delivered", expansionValue(expanded, explanation, localizer), expansionHint(expanded, localizer), toggle,
                ),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(9.dp)) {
                val size = type.scaled(COUNT_SIZE, IosTextStyle.LargeTitle)
                val style = type.tracking(type.fixed(size, FontWeight.SemiBold), -2f).monospacedDigit().sfLines()
                RollingCount(number(count, localizer), from?.let { number(it, localizer) }) { text, modifier ->
                    Text(text, modifier, color = colors.onAccent, style = style)
                }
                Text(delivered, color = colors.onAccent.copy(alpha = 0.7f), style = type.subheadline.sfLines())
            }
            if (!PeekTheme.dynamicTypeSize.isAccessibilitySize) {
                Spacer(Modifier.width(20.dp))
                StampSeal("parcel", null, COVER_SEAL_TINT, Color.White, earned = true, Modifier.rotate(-7f), SealSize.Cover)
            }
        }
    }
    ExplanationPopover(state, PassportSelection.COVER, anchor, delivered, explanation)
}

/**
 * The Stamps page, `stamps(_:)`: the grid of the stamps earned, in the passport's order, and the next three to reach, or
 * all of them once shown; four to a row, three from the xxLarge text size, two at the accessibility sizes. Each is a
 * button whose popover says how it is earned and when, or how far along it is. The ones new since the passport last
 * opened ([pressing], in page order) are pressed in once the page shows, [lead] ms after it is turned to, and carry a New
 * pill. "All stamps" / "Show less" under the grid while more than three are ahead.
 */
@Composable
internal fun PassportStamps(state: PassportState, book: PassportBook, pressing: List<String>, lead: Int) {
    val localizer = LocalLocalizer.current
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val size = PeekTheme.dynamicTypeSize
    val earned = book.stamps.filter { it.earned }
    val ahead = book.stamps.filter { !it.earned }
    val visible = if (state.showAllStamps) earned + ahead else earned + ahead.take(3)
    val columns = when {
        size.isAccessibilitySize -> 2
        size >= DynamicTypeSize.XXLarge -> 3
        else -> 4
    }
    Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
        StampGrid(columns) {
            for (stamp in visible) {
                androidx.compose.runtime.key(stamp.key) { Stamp(state, stamp, pressing.indexOf(stamp.key).takeIf { it >= 0 }, lead) }
            }
        }
        if (ahead.size > 3) {
            Text(
                localizer.text(if (state.showAllStamps) "passport.showLess" else "passport.showAll"),
                Modifier
                    .outset(8.dp)
                    .testTag(PASSPORT_SHOW_ALL)
                    .button(interactionSource = null, indication = PressStyle.Passport, role = Role.Button) {
                        state.showAllStamps = !state.showAllStamps
                    }
                    .heightIn(min = 44.dp)
                    .wrapContentHeightCentred(),
                color = colors.secondaryText,
                style = type.caption.sfLines(),
            )
        }
    }
}

/**
 * One stamp: its seal over its name, then the day it was earned ("12 Aug") or how far along it is ("2 of 3", "Not
 * yet"). Read as its name and when it was earned (or its progress), and "New" while it is new; [press] is its place
 * among the seals pressed in. Its details open with `stamp-open` counted, never as they close.
 */
@Composable
private fun Stamp(state: PassportState, stamp: StampProgress, press: Int?, lead: Int) {
    val localizer = LocalLocalizer.current
    val language = LocalLanguage.current
    val now = LocalNow.current
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val id = PassportSelection.milestone(stamp.key)
    val expanded = state.expanded == id
    var anchor by remember { mutableStateOf(Rect.Zero) }
    val title = stampTitle(stamp.key, localizer)
    val earnedLine = stampEarnedLine(stamp, localizer, language)
    val progress = stampProgress(stamp, localizer)
    val under = if (stamp.earned) stamp.earnedAt?.let { stampDay(it, language, now()) } else progress
    val label = listOfNotNull(title, if (stamp.earned) earnedLine else progress, if (press != null) localizer.text("passport.new") else null).joinToString(", ")
    val explanation = stampExplanation(stamp.key, localizer)
    val details = listOfNotNull(
        explanation,
        if (stamp.earned) earnedLine?.let { "$it · ${stamp.label?.ifEmpty { null } ?: localizer.text("common.parcel")}" } else progress,
    ).joinToString("\n")
    val seal = rememberSealPress(press, lead)
    Box(
        Modifier
            .fillMaxWidth()
            .heightIn(min = 96.dp)
            .popoverAnchor { anchor = it }
            .testTag("$PASSPORT_STAMP.${stamp.key}")
            .passportButton(label, expansionValue(expanded, explanation, localizer), expansionHint(expanded, localizer)) {
                if (!expanded) state.source.action("stamp-open")
                state.toggle(id)
            },
        contentAlignment = Alignment.TopCenter,
    ) {
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            StampSeal(stamp.definition, stamp.earned, press = seal)
            Spacer(Modifier.height(10.dp))
            Text(title, color = if (stamp.earned) colors.ink else colors.secondaryText, style = type.caption2.sfLines(), textAlign = TextAlign.Center)
            if (under != null) {
                Spacer(Modifier.height(2.dp))
                Text(under, color = colors.secondaryText, style = type.caption2.monospacedDigit().sfLines(), textAlign = TextAlign.Center)
            }
        }
        if (press != null) {
            NewPill(
                seal.time, 416f,
                Modifier.align(Alignment.TopStart).layout { measurable, constraints ->
                    // Its trailing edge 38 past the stamp's middle, 6 over the seal's top.
                    val pill = measurable.measure(constraints.copy(minWidth = 0, minHeight = 0))
                    layout(constraints.maxWidth, pill.height) {
                        pill.place(constraints.maxWidth / 2 + NEW_PILL_REACH.roundToPx() - pill.width, (-6).dp.roundToPx())
                    }
                },
            )
        }
    }
    ExplanationPopover(state, id, anchor, title, details)
}

/**
 * The New pill over a fresh stamp's corner, on the accent, popping in [start] ms into its motion ([time]): as a seal is
 * postmarked (416 ms into its press), or 200 ms after a country's ink lands.
 */
@Composable
internal fun NewPill(time: Float, start: Float, modifier: Modifier) {
    val localizer = LocalLocalizer.current
    val colors = PeekTheme.colors
    Text(
        localizer.text("passport.new"),
        modifier
            .graphicsLayer {
                val pop = phase(time, start, 200f, PassportSettle)
                scaleX = 0.6f + 0.4f * pop
                scaleY = scaleX
                alpha = pop
            }
            .clearAndSetSemantics {}
            .background(colors.accent, RoundedCornerShape(8.dp))
            .padding(horizontal = 6.dp, vertical = 1.dp),
        color = colors.onAccent,
        style = PeekTheme.type.fixed(9f, FontWeight.SemiBold).sfLines(),
    )
}

/**
 * `LazyVGrid` of `columns` flexible columns [gap] apart, rows [rowGap] apart, each item at the top of its row: every
 * column as wide as the others. Growing into its rows from [grows] on, it stands as tall as the rows before them and
 * [grown] of the way to its full height, what is under its foot still drawn.
 */
@Composable
internal fun StampGrid(
    columns: Int,
    gap: Dp = 8.dp,
    rowGap: Dp = 16.dp,
    grows: Int? = null,
    grown: () -> Float = { 1f },
    content: @Composable () -> Unit,
) {
    Layout(content) { measurables, constraints ->
        val gap = gap.roundToPx()
        val rowGap = rowGap.roundToPx()
        val width = constraints.maxWidth
        val column = max(0, (width - gap * (columns - 1)) / columns)
        val placeables = measurables.map { it.measure(Constraints(minWidth = column, maxWidth = column)) }
        val rows = placeables.chunked(columns)
        val heights = rows.map { row -> row.maxOf { it.height } }
        val full = heights.sum() + rowGap * max(0, rows.size - 1)
        val height = if (grows != null && grows in 1 until rows.size) {
            val before = heights.take(grows).sum() + rowGap * (grows - 1)
            before + ((full - before) * grown().coerceIn(0f, 1f)).roundToInt()
        } else {
            full
        }
        layout(width, height) {
            var y = 0
            rows.forEachIndexed { index, row ->
                row.forEachIndexed { at, placeable -> placeable.place(at * (column + gap), y) }
                y += heights[index] + rowGap
            }
        }
    }
}

/**
 * The Numbers page: the parcels delivered and the countries reached, then the average delivery time and the fastest,
 * two to a row (one at the accessibility sizes), each time a button whose popover says how it is counted; "Waiting for
 * a complete journey" in place of the times until a delivered parcel has both its first scan and its delivery. Then,
 * between lines, the busiest month (when one month holds two parcels or more) and the carriers used, then the year's card.
 *
 * The numbers that changed since the page was last shown ([moved], each with its value then, as [PassportNumbersRecord]
 * names them) move once, [delay] ms on: the counts count, a time or a row that reads differently cross-fades. TalkBack
 * reads the new values.
 */
@Composable
internal fun PassportNumbers(state: PassportState, book: PassportBook, moved: Map<String, String> = emptyMap(), delay: Float = 0f) {
    val localizer = LocalLocalizer.current
    val language = LocalLanguage.current
    val colors = PeekTheme.colors
    val stats = book.stats
    val average = stats.averageDeliveryDuration
    val fastest = stats.fastestDelivery
    val largeText = PeekTheme.dynamicTypeSize.isAccessibilitySize
    val catalog = LocalCarrierIdentities.current?.catalog ?: CarrierCatalog.shared
    Column {
        StampGrid(if (largeText) 1 else 2, gap = 18.dp, rowGap = 20.dp) {
            val delivered = stats.deliveredCount
            val counts = localizer.text("passport.delivered", mapOf("count" to delivered))
            NumberCell(delivered, moved[PassportNumbersRecord.DELIVERED]?.toIntOrNull(), delay, counts, PASSPORT_DELIVERED_COUNT)
            val countries = book.countries.size
            val reached = localizer.text("passport.countriesLabel", mapOf("count" to countries))
            NumberCell(countries, moved[PassportNumbersRecord.COUNTRIES]?.toIntOrNull(), delay, reached, PASSPORT_COUNTRIES_COUNT)
            if (average != null && fastest != null) {
                val timing = localizer.text("passport.timingExplanation")
                val count = stats.durationSampleCount
                val journeys = localizer.text(if (count == 1) "passport.timedJourneys.one" else "passport.timedJourneys.many", mapOf("count" to count))
                TimeCard(
                    state, PassportSelection.AVERAGE, PASSPORT_AVERAGE, localizer.text("passport.average"), average,
                    LittleWords.sentences(LittleWords.ended(journeys, localizer.language.rawValue), timing),
                    moved[PassportNumbersRecord.AVERAGE]?.toDoubleOrNull(), delay,
                )
                val title = fastest.label.ifEmpty { localizer.text("common.parcel") }
                TimeCard(
                    state, PassportSelection.PERSONAL_BEST, PASSPORT_PERSONAL_BEST, localizer.text("passport.personalBest"), fastest.duration,
                    "$title · ${localizer.shortDate(fastest.deliveredAt)}\n\n$timing", moved[PassportNumbersRecord.BEST]?.toDoubleOrNull(), delay,
                )
            }
        }
        if (average == null || fastest == null) {
            Text(localizer.text("passport.waitingForTimes"), Modifier.padding(top = 16.dp), color = colors.secondaryText, style = PeekTheme.type.footnote.sfLines())
        }
        val month = book.numbers.busiestMonth
        val carrier = book.numbers.topCarrier
        // A row as it read when last shown, from what was kept ("2026-11 4", "3 dhl"); none from an empty one.
        fun before(name: String, read: (first: String, rest: String) -> String?): String? =
            moved[name]?.split(' ', limit = 2)?.takeIf { it.size == 2 }?.let { (first, rest) -> runCatching { read(first, rest) }.getOrNull() }
        fun monthText(month: String, count: Int) = "${busiestMonth(month, language)} · ${localizer.text("passport.parcels.many", mapOf("count" to count))}"
        fun carriersText(count: Int, carrier: String): String {
            val name = catalog.info(CarrierId(carrier), language).displayName
            return if (count > 1) localizer.text("passport.carriersTop", mapOf("count" to count, "carrier" to name)) else name
        }
        if (month != null || carrier != null) {
            Column(Modifier.padding(top = 20.dp)) {
                Hairline(colors.separator)
                if (month != null) {
                    NumberRow(
                        localizer.text("passport.busiestMonth"), monthText(month.month, month.count), PASSPORT_BUSIEST_MONTH,
                        before(PassportNumbersRecord.MONTH) { at, count -> count.toIntOrNull()?.let { monthText(at, it) } }, delay,
                    )
                }
                if (carrier != null) {
                    NumberRow(
                        localizer.text("passport.carriersUsed"), carriersText(book.numbers.carrierCount, carrier.carrier), PASSPORT_CARRIERS,
                        before(PassportNumbersRecord.CARRIERS) { count, id -> count.toIntOrNull()?.let { carriersText(it, id) } }, delay,
                    )
                }
            }
        }
        PassportYearCard(book, Modifier.padding(top = 16.dp))
    }
}

/** The busiest month ("2026-11") as its name and year in the app's language, "November 2026", read at its 15th in UTC. */
internal fun busiestMonth(month: String, language: AppLanguage): String =
    formatted(LocalDate.parse("$month-15").atStartOfDay(UTC).toInstant(), "yMMMM", language, UTC)

private val UTC = ZoneId.of("UTC")

/**
 * A number of the Numbers page's: the [count], large, over what it counts; read as both. One that was [from] when last
 * shown counts to it, [delay] ms on ([rememberCount]), read as the new count throughout.
 */
@Composable
private fun NumberCell(count: Int, from: Int?, delay: Float, label: String, tag: String) {
    val localizer = LocalLocalizer.current
    val colors = PeekTheme.colors
    val value = number(count, localizer)
    val shown = rememberCount(from, count, delay)
    Column(Modifier.testTag(tag).clearAndSetSemantics { contentDescription = "$value $label" }, verticalArrangement = Arrangement.spacedBy(4.dp)) {
        Text(if (shown == count) value else number(shown, localizer), color = colors.ink, style = numberStyle())
        Text(label, color = colors.secondaryText, style = PeekTheme.type.caption.sfLines())
    }
}

/** A number's figure: 24, medium, a little tight, with even digits. */
@Composable
private fun numberStyle() = PeekTheme.type.let { type ->
    type.tracking(type.fixed(type.scaled(NUMBER_SIZE, IosTextStyle.Title2), FontWeight.Medium), -0.5f).monospacedDigit().sfLines()
}

/**
 * A row of the Numbers page over its line, at least 46 tall: what it counts, and its value at the trailing edge; the
 * value under it at the accessibility sizes. Read as both. A value that read [from] when last shown cross-fades from it,
 * [delay] ms on.
 */
@Composable
private fun NumberRow(label: String, value: String, tag: String, from: String? = null, delay: Float = 0f) {
    val colors = PeekTheme.colors
    val style = PeekTheme.type.footnote
    val modifier = Modifier.fillMaxWidth().heightIn(min = 46.dp).testTag(tag).clearAndSetSemantics { contentDescription = "$label, $value" }
    if (PeekTheme.dynamicTypeSize.isAccessibilitySize) {
        Column(modifier.padding(vertical = 8.dp), verticalArrangement = Arrangement.spacedBy(2.dp, Alignment.CenterVertically)) {
            Text(label, color = colors.ink, style = style.sfLines())
            FadingText(value, from, delay) { text, modifier -> Text(text, modifier, color = colors.secondaryText, style = style.monospacedDigit().sfLines()) }
        }
    } else {
        Row(modifier.padding(vertical = 6.dp), verticalAlignment = Alignment.CenterVertically) {
            Text(label, color = colors.ink, style = style.sfLines())
            Spacer(Modifier.width(12.dp))
            FadingText(value, from, delay, Modifier.weight(1f)) { text, modifier ->
                Text(text, modifier, color = colors.secondaryText, style = style.monospacedDigit().sfLines(), textAlign = TextAlign.End)
            }
        }
    }
    Hairline(colors.separator)
}

/**
 * `timeCard(id:title:duration:explanation:)`: the time as a number of the page's, shrinking to three quarters rather
 * than wrap (but at the accessibility sizes, where it wraps), over what it is, read as both with the time spelled out.
 * A time that read differently when last shown, [from] seconds, cross-fades from it, [delay] ms on; it never counts.
 */
@Composable
private fun TimeCard(
    state: PassportState,
    id: String,
    tag: String,
    title: String,
    duration: Double,
    explanation: String,
    from: Double? = null,
    delay: Float = 0f,
) {
    val localizer = LocalLocalizer.current
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val expanded = state.expanded == id
    val largeText = PeekTheme.dynamicTypeSize.isAccessibilitySize
    var anchor by remember { mutableStateOf(Rect.Zero) }
    Box(
        Modifier
            .fillMaxWidth()
            .heightIn(min = 48.dp)
            .popoverAnchor { anchor = it }
            .testTag(tag)
            .passportButton(
                "$title, ${passportDuration(duration, localizer, full = true)}", expansionValue(expanded, explanation, localizer),
                expansionHint(expanded, localizer),
            ) { state.toggle(id) },
        contentAlignment = Alignment.CenterStart,
    ) {
        Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
            val style = numberStyle()
            FadingText(passportDuration(duration, localizer), from?.let { passportDuration(it, localizer) }, delay) { text, modifier ->
                if (largeText) {
                    Text(text, modifier, color = colors.ink, style = style)
                } else {
                    Text(
                        text, modifier, color = colors.ink, style = style.oneLine(), maxLines = 1, softWrap = false,
                        overflow = TextOverflow.Ellipsis,
                        autoSize = MinimumScale(style.fontSize, MINIMUM_SCALE),
                    )
                }
            }
            Text(title, color = colors.secondaryText, style = type.caption.sfLines())
        }
    }
    ExplanationPopover(state, id, anchor, title, explanation)
}

/** A pixel's line across, in [color]. */
@Composable
private fun Hairline(color: Color) {
    val hairline = with(LocalDensity.current) { 1.toDp() }
    Box(Modifier.fillMaxWidth().height(hairline).background(color))
}

/**
 * `.padding(.vertical, -outset)`: the view takes `outset` less room above and below than it has, standing over its
 * neighbours by as much, as the passport's 44-point buttons do round their words.
 */
private fun Modifier.outset(outset: Dp): Modifier = layout { measurable, constraints ->
    val inset = outset.roundToPx()
    val placeable = measurable.measure(constraints.copy(minHeight = 0, maxHeight = Constraints.Infinity))
    val height = max(0, placeable.height - 2 * inset)
    layout(placeable.width, height) { placeable.place(0, -inset) }
}

/** `.frame(minHeight: 44, alignment: .leading)` round words: the words in the middle of the height. */
private fun Modifier.wrapContentHeightCentred(): Modifier = layout { measurable, constraints ->
    val placeable = measurable.measure(constraints.copy(minHeight = 0))
    val height = max(placeable.height, constraints.minHeight)
    layout(placeable.width, height) { placeable.place(0, (height - placeable.height) / 2) }
}

/** The cover seal's ochre, the same in dark, on white paper. */
private val COVER_SEAL_TINT = Color(0xFF745300)
/** How far the New pill's trailing edge stands past the stamp's middle. */
private val NEW_PILL_REACH = 38.dp
private val COVER_RADIUS = 20.dp
private const val COUNT_SIZE = 54f
private const val NUMBER_SIZE = 24f
/** `minimumScaleFactor(0.75)` of a time on one line. */
private const val MINIMUM_SCALE = 0.75f
private val BUBBLE_WIDTH = 260.dp
private val BUBBLE_PADDING = 20.dp
private val BUBBLE_RADIUS = 26.dp
private val BUBBLE_SIZE = PopoverSize(minWidth = 200.dp, idealWidth = BUBBLE_WIDTH + BUBBLE_PADDING * 2, minHeight = 60.dp, idealHeight = Dp.Unspecified)

/** The passport's screen tag, which its items' tags start with: hooks for tests, not copy keys. */
internal const val PASSPORT = "passport"

/** The test tags of the passport's items and its popovers. */
const val PASSPORT_COVER = "$PASSPORT.cover"
const val PASSPORT_STAMP = "$PASSPORT.stamp"
const val PASSPORT_SHOW_ALL = "$PASSPORT.showAll"
const val PASSPORT_AVERAGE = "$PASSPORT.average"
const val PASSPORT_PERSONAL_BEST = "$PASSPORT.personalBest"
const val PASSPORT_DELIVERED_COUNT = "$PASSPORT.deliveredCount"
const val PASSPORT_COUNTRIES_COUNT = "$PASSPORT.countriesCount"
const val PASSPORT_BUSIEST_MONTH = "$PASSPORT.busiestMonth"
const val PASSPORT_CARRIERS = "$PASSPORT.carriers"
const val PASSPORT_POPOVER = "$PASSPORT.popover"
