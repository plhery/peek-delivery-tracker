package com.plhery.peekdeliverytracker.ui.draw

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.rememberTextMeasurer
import androidx.compose.ui.unit.dp
import com.plhery.peekdeliverytracker.core.CarrierVisualIdentity
import com.plhery.peekdeliverytracker.ui.theme.IosTextStyle
import com.plhery.peekdeliverytracker.ui.theme.PeekTheme
import com.plhery.peekdeliverytracker.ui.theme.italic
import com.plhery.peekdeliverytracker.ui.theme.sfLines
import kotlin.math.ceil

/**
 * `CarrierFleetMark` (A-S75): the carrier's truck and its name in caption bold, in the carrier's colour: DHL's in
 * italics as its own mark is, GLS's with its full stop. It reads as the carrier's full name.
 */
@Composable
fun CarrierFleetMark(identity: CarrierVisualIdentity, modifier: Modifier = Modifier) {
    val brand = PeekTheme.colors.resolve(identity.brand)
    Row(
        modifier.clearAndSetSemantics { contentDescription = identity.fullName },
        horizontalArrangement = Arrangement.spacedBy(MARK_SPACING),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        CarrierTruck(identity)
        Text(identity.writtenName, color = brand, style = identity.nameStyle())
    }
}

/** The narrowest a [CarrierFleetMark] gets without breaking a word of its carrier's name, in pixels. */
@Composable
fun carrierFleetMarkLeast(identity: CarrierVisualIdentity): Int {
    val measurer = rememberTextMeasurer()
    val style = identity.nameStyle()
    val density = LocalDensity.current
    return remember(measurer, identity.writtenName, style, density) {
        val word = measurer.measure(identity.writtenName, style).multiParagraph.intrinsics.minIntrinsicWidth
        with(density) { TRUCK_WIDTH.roundToPx() + MARK_SPACING.roundToPx() } + ceil(word).toInt()
    }
}

private val CarrierVisualIdentity.writtenName: String get() = name + if (family == "gls") "." else ""

@Composable
private fun CarrierVisualIdentity.nameStyle(): TextStyle {
    val style = PeekTheme.type.style(IosTextStyle.Caption, FontWeight.Bold).sfLines()
    return if (family == "dhl") style.italic() else style
}

private val MARK_SPACING = 7.dp
