package com.plhery.peekdeliverytracker.ui.draw

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.layout.layout
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.rememberTextMeasurer
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.plhery.peekdeliverytracker.ui.deliveries.localized
import com.plhery.peekdeliverytracker.ui.theme.CappedDynamicTypeSize
import com.plhery.peekdeliverytracker.ui.theme.DynamicTypeSize
import com.plhery.peekdeliverytracker.ui.theme.IosTextStyle
import com.plhery.peekdeliverytracker.ui.theme.MinimumScale
import com.plhery.peekdeliverytracker.ui.theme.oneLine
import com.plhery.peekdeliverytracker.ui.theme.PeekTheme

/**
 * `PeekLockup` (SignInView.swift): the mark, 28 wide, 9 from the app's name in bold 16 points over the tagline in 10,
 * both growing with the text size as subheadline and caption 2 do (`@ScaledMetric`) up to accessibility 1's, the name
 * in the ink, tightened 0.4, and the tagline in the soft ink, each on one line. The name shrinks to 70 % before it ends
 * in "…"; the tagline is written smaller, down to 80 %, then left out rather than cut (`ViewThatFits`). TalkBack reads
 * it as one element, the name then the tagline.
 */
@Composable
fun PeekLockup(modifier: Modifier = Modifier) {
    CappedDynamicTypeSize(DynamicTypeSize.Accessibility1) {
        val colors = PeekTheme.colors
        val type = PeekTheme.type
        Row(
            modifier.semantics(mergeDescendants = true) {},
            horizontalArrangement = Arrangement.spacedBy(9.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            PeekMark(28.dp)
            Column {
                val name = type.tracking(type.fixed(type.scaled(16f, IosTextStyle.Subheadline), FontWeight.Bold), -0.4f)
                Text(
                    localized("app.title"), style = name.copy(color = colors.ink).oneLine(), maxLines = 1, softWrap = false,
                    overflow = TextOverflow.Ellipsis, autoSize = MinimumScale(name.fontSize, NAME_MINIMUM_SCALE),
                )
                val tagline = type.fixed(type.scaled(10f, IosTextStyle.Caption2))
                Tagline(localized("native.tagline"), tagline.copy(color = colors.inkSoft).oneLine())
            }
        }
    }
}

/** The tagline, whole: smaller where it has less room, and not drawn, nor any room kept for it, where 80 % is too wide. */
@Composable
private fun Tagline(text: String, style: TextStyle) {
    val measurer = rememberTextMeasurer()
    val narrowest = remember(measurer, text, style) {
        measurer.measure(text, style.copy(fontSize = style.fontSize * TAGLINE_MINIMUM_SCALE), softWrap = false, maxLines = 1).size.width
    }
    Text(
        text, Modifier.layout { measurable, constraints ->
            if (constraints.maxWidth < narrowest) return@layout layout(constraints.minWidth, constraints.minHeight) {}
            val line = measurable.measure(constraints)
            layout(line.width, line.height) { line.placeRelative(0, 0) }
        },
        style = style, maxLines = 1, softWrap = false, autoSize = MinimumScale(style.fontSize, TAGLINE_MINIMUM_SCALE),
    )
}

private const val NAME_MINIMUM_SCALE = 0.7f
private const val TAGLINE_MINIMUM_SCALE = 0.8f
