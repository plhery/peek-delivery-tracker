package com.plhery.peekdeliverytracker.ui.draw

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.size
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.RoundRect
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.Fill
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.scale
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.plhery.peekdeliverytracker.core.CarrierTruckGeometry
import com.plhery.peekdeliverytracker.core.CarrierVisualIdentity
import com.plhery.peekdeliverytracker.ui.theme.IosTextStyle
import com.plhery.peekdeliverytracker.ui.theme.PeekTheme
import com.plhery.peekdeliverytracker.ui.theme.sfLines

/**
 * The mark of an order no carrier has yet, where a carrier's mark stands: the truck's outline alone, dashed in the
 * card's brand colour as something still to come, its wheels rings on the card's surface, then [name] ("Order") set as
 * a carrier's name is. It reads as [name].
 */
@Composable
fun AwaitedMark(identity: CarrierVisualIdentity, name: String, modifier: Modifier = Modifier) {
    val type = PeekTheme.type
    val brand = PeekTheme.colors.resolve(identity.brand)
    Row(
        modifier.clearAndSetSemantics { contentDescription = name },
        horizontalArrangement = Arrangement.spacedBy(7.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        AwaitedTruck(identity)
        Text(name, color = brand, style = type.style(IosTextStyle.Caption, FontWeight.Bold).sfLines())
    }
}

/** The truck's outline, 27 × 18 as [CarrierTruck] is: body and cab dashed (2.1 on, 1.5 off, in its 32 × 21 units). */
@Composable
fun AwaitedTruck(identity: CarrierVisualIdentity, modifier: Modifier = Modifier) {
    val colors = PeekTheme.colors
    val brand = colors.resolve(identity.brand)
    val surface = colors.resolve(identity.surface)
    Canvas(modifier.size(27.dp, 18.dp).clearAndSetSemantics {}) {
        val viewBox = CarrierTruckGeometry.viewBox
        scale((size.width / viewBox.width).toFloat(), (size.height / viewBox.height).toFloat(), pivot = Offset.Zero) {
            val dashed = Stroke(
                width = AWAITED_STROKE, cap = StrokeCap.Round, join = StrokeJoin.Round,
                pathEffect = PathEffect.dashPathEffect(floatArrayOf(2.1f, 1.5f)),
            )
            val body = CarrierTruckGeometry.body
            val radius = CarrierTruckGeometry.bodyCornerRadius.toFloat()
            val bodyPath = Path().apply {
                addRoundRect(RoundRect(body.x.toFloat(), body.y.toFloat(), (body.x + body.width).toFloat(), (body.y + body.height).toFloat(), CornerRadius(radius)))
            }
            drawPath(bodyPath, brand, style = dashed)
            val cab = Path().apply {
                CarrierTruckGeometry.cab.forEachIndexed { index, point ->
                    if (index == 0) moveTo(point.x.toFloat(), point.y.toFloat()) else lineTo(point.x.toFloat(), point.y.toFloat())
                }
                close()
            }
            drawPath(cab, brand, style = dashed)
            for (center in CarrierTruckGeometry.wheelCenters) {
                val at = Offset(center.x.toFloat(), center.y.toFloat())
                val tire = CarrierTruckGeometry.tireRadius.toFloat()
                drawCircle(surface, tire, at, style = Fill)
                drawCircle(brand, tire, at, style = Stroke(AWAITED_STROKE))
            }
        }
    }
}

/** The outline's width, in the truck's own units, as the web's 1. */
private const val AWAITED_STROKE = 1f
