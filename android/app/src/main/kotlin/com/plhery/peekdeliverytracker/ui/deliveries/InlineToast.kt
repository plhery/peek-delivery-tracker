package com.plhery.peekdeliverytracker.ui.deliveries

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.dropShadow
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.AlignmentLine
import androidx.compose.ui.layout.FirstBaseline
import androidx.compose.ui.layout.Layout
import androidx.compose.ui.layout.Placeable
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.isTraversalGroup
import androidx.compose.ui.semantics.onClick
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Constraints
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.plhery.peekdeliverytracker.ui.draw.ContinuousRoundedShape
import com.plhery.peekdeliverytracker.ui.symbols.PeekSymbol
import com.plhery.peekdeliverytracker.ui.theme.GlassSurface
import com.plhery.peekdeliverytracker.ui.theme.IosTextStyle
import com.plhery.peekdeliverytracker.ui.theme.MaterialBackdrop
import com.plhery.peekdeliverytracker.ui.theme.PeekTheme
import com.plhery.peekdeliverytracker.ui.theme.PressStyle
import com.plhery.peekdeliverytracker.ui.theme.button
import com.plhery.peekdeliverytracker.ui.theme.sfLines
import com.plhery.peekdeliverytracker.ui.theme.swiftUiShadow

/**
 * DesignSystem.swift's `InlineToast` (A-S68), with one button or none: `symbol` in `tint`, the text on up to [maxLines]
 * lines (two unless told) in subheadline medium, and `button` in subheadline bold and the tint at its end, on glass cut
 * to 16 with a shadow. At the accessibility sizes, and where the row would break a word of the text, the button goes
 * under the text. The asking form, with answers, is the next one.
 *
 * It is read as one, its button the toast's own action. The list tells TalkBack its news as it appears
 * ([DeliveriesState.announce]), as the iPhone list posts it.
 */
@Composable
internal fun InlineToast(
    text: String,
    button: String?,
    symbol: String,
    tint: Color,
    action: (() -> Unit)?,
    backdrop: MaterialBackdrop?,
    modifier: Modifier = Modifier,
    maxLines: Int = 2,
) {
    val type = PeekTheme.type
    val colors = PeekTheme.colors
    val shape = ContinuousRoundedShape(TOAST_RADIUS)
    val large = PeekTheme.dynamicTypeSize.isAccessibilitySize
    val textStyle = type.style(IosTextStyle.Subheadline, FontWeight.Medium).sfLines()
    val label = cardLabel(text, button)
    GlassSurface(
        shape,
        modifier
            .dropShadow(shape, TOAST_SHADOW)
            .testTag(INLINE_TOAST)
            .clearAndSetSemantics {
                contentDescription = label
                if (button != null && action != null) {
                    role = Role.Button
                    onClick(label = button) {
                        action()
                        true
                    }
                }
            },
        backdrop,
    ) {
        ToastLayout(
            stacks = large,
            spacing = 14.dp,
            lead = { PeekSymbol(symbol, font = type.body, tint = tint) },
            words = {
                Text(
                    text, color = colors.label, style = textStyle,
                    maxLines = if (large) Int.MAX_VALUE else maxLines, overflow = TextOverflow.Ellipsis,
                )
            },
            end = if (button == null || action == null) {
                null
            } else {
                {
                    Text(
                        button,
                        Modifier.button(interactionSource = null, indication = PlainPress, onClick = action),
                        color = tint,
                        style = type.style(IosTextStyle.Subheadline, FontWeight.Bold).sfLines(),
                    )
                }
            },
            byBaseline = true,
            modifier = Modifier.padding(start = 17.dp, end = 17.dp),
        )
    }
}

/** One of the answers an asking toast offers (`InlineToast.Answer`). */
internal class ToastAnswer(val title: String, val tag: String? = null, val action: () -> Unit)

/**
 * `InlineToast(text:answers:asker:)`: a toast that asks. `asker` stands where the symbol would, 10 before the text in
 * subheadline medium on up to three lines, then the answers 6 apart at its end, each in subheadline semibold 14 in on
 * the ink at 8 % with 12-point continuous corners, 36 tall in a touch 44 tall, giving under the finger at 0.96. 11 in
 * at the leading side and 9 at the trailing one, on glass cut to 16 with a shadow. At the accessibility sizes, and
 * where three lines aren't enough, the text takes every line it needs beside the asker, its top at his, and the answers
 * go under them. TalkBack reaches the text and each answer one by one (`.contain`).
 */
@Composable
internal fun InlineToast(
    text: String,
    answers: List<ToastAnswer>,
    backdrop: MaterialBackdrop?,
    modifier: Modifier = Modifier,
    asker: @Composable () -> Unit,
) {
    val type = PeekTheme.type
    val colors = PeekTheme.colors
    val shape = ContinuousRoundedShape(TOAST_RADIUS)
    val large = PeekTheme.dynamicTypeSize.isAccessibilitySize
    val textStyle = type.style(IosTextStyle.Subheadline, FontWeight.Medium).sfLines()
    GlassSurface(
        shape,
        modifier
            .dropShadow(shape, TOAST_SHADOW)
            .testTag(INLINE_TOAST)
            .semantics { isTraversalGroup = true },
        backdrop,
    ) {
        ToastLayout(
            stacks = large,
            spacing = 10.dp,
            lead = asker,
            words = { Text(text, color = colors.label, style = textStyle) },
            end = {
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
                    for (answer in answers) ToastAnswerButton(answer)
                }
            },
            maxLines = 3,
            modifier = Modifier.padding(start = 11.dp, end = 9.dp),
        )
    }
}

/**
 * A toast's [lead], its [words] and what stands at its [end], [spacing] apart: in a row at least [TOAST_HEIGHT] tall,
 * each in its middle, `Spacer(minLength: 4)` before the end. The end goes under the words, which then have the rest of
 * the lead's row, where the toast [stacks], as at the accessibility sizes, or where the row would break one of the
 * words or take more than [maxLines] lines for them: a small phone with larger text. The lead stands there on the
 * words' first line ([byBaseline]) or at their top.
 */
@Composable
private fun ToastLayout(
    stacks: Boolean,
    spacing: Dp,
    lead: @Composable () -> Unit,
    words: @Composable () -> Unit,
    end: (@Composable () -> Unit)?,
    modifier: Modifier,
    maxLines: Int = Int.MAX_VALUE,
    byBaseline: Boolean = false,
) {
    Layout(
        content = {
            Box { lead() }
            Box(propagateMinConstraints = true) { words() }
            if (end != null) Box { end() }
        },
        modifier = modifier,
    ) { measurables, constraints ->
        val width = constraints.maxWidth
        val gap = spacing.roundToPx()
        val leading = measurables[0].measure(Constraints(maxWidth = width))
        val ending = measurables.getOrNull(2)?.measure(Constraints(maxWidth = width))
        val said = measurables[1]
        val across = (width - leading.width - gap).coerceAtLeast(0)
        val beside = (across - (ending?.let { it.width + gap * 2 + 4.dp.roundToPx() } ?: 0)).coerceAtLeast(0)
        val under = stacks || ending != null && (
            said.minIntrinsicWidth(Constraints.Infinity) > beside ||
                maxLines != Int.MAX_VALUE && said.maxIntrinsicHeight(beside) > (maxLines + 0.5f) * said.maxIntrinsicHeight(Constraints.Infinity)
            )
        val text = said.measure(Constraints.fixedWidth(if (under) across else beside))
        val least = TOAST_HEIGHT.roundToPx()
        if (under) {
            val edge = 12.dp.roundToPx()
            fun line(placeable: Placeable): Int = placeable[FirstBaseline].takeIf { byBaseline && it != AlignmentLine.Unspecified } ?: 0
            val drop = maxOf(line(leading), line(text))
            val leadingTop = edge + drop - line(leading)
            val textTop = edge + drop - line(text)
            val foot = maxOf(leadingTop + leading.height, textTop + text.height)
            val endingTop = foot + 10.dp.roundToPx()
            layout(width, maxOf(least, (if (ending == null) foot else endingTop + ending.height) + edge)) {
                leading.placeRelative(0, leadingTop)
                text.placeRelative(leading.width + gap, textTop)
                ending?.placeRelative(0, endingTop)
            }
        } else {
            val height = maxOf(least, leading.height, text.height, ending?.height ?: 0)
            fun middle(placeable: Placeable): Int = Alignment.CenterVertically.align(placeable.height, height)
            layout(width, height) {
                leading.placeRelative(0, middle(leading))
                text.placeRelative(leading.width + gap, middle(text))
                ending?.placeRelative(width - ending.width, middle(ending))
            }
        }
    }
}

/** An answer of an asking toast: its title on the ink at 8 %, 36 tall in a touch 44 tall. */
@Composable
private fun ToastAnswerButton(answer: ToastAnswer) {
    val colors = PeekTheme.colors
    Box(
        Modifier
            .then(if (answer.tag != null) Modifier.testTag(answer.tag) else Modifier)
            .button(interactionSource = null, indication = PressStyle.tactile(0.96f), role = Role.Button, onClick = answer.action)
            .heightIn(min = 44.dp),
        contentAlignment = Alignment.Center,
    ) {
        Box(
            Modifier
                .background(colors.ink.copy(alpha = colors.ink.alpha * 0.08f), ContinuousRoundedShape(12.dp))
                .heightIn(min = 36.dp)
                .padding(horizontal = 14.dp),
            contentAlignment = Alignment.Center,
        ) {
            Text(answer.title, color = colors.label, style = PeekTheme.type.style(IosTextStyle.Subheadline, FontWeight.SemiBold).sfLines())
        }
    }
}

private val TOAST_RADIUS = 16.dp
private val TOAST_HEIGHT = 54.dp
private val TOAST_SHADOW = swiftUiShadow(Color.Black.copy(alpha = 0.13f), radius = 8.dp, y = 4.dp)

const val INLINE_TOAST = "deliveries.toast"
