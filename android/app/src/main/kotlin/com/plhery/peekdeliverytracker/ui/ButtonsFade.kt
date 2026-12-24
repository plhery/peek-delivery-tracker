package com.plhery.peekdeliverytracker.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.tappableElement
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawWithCache
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.BlendMode
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.CompositingStrategy
import androidx.compose.ui.graphics.graphicsLayer
import com.plhery.peekdeliverytracker.ui.sheet.LocalSheetInsets

/** The ground of a page or a sheet in [color], which what scrolls on it fades into behind the navigation buttons ([fadesUnderTheButtons]). */
@Composable
internal fun Modifier.ground(color: Color): Modifier = background(color).fadesUnderTheButtons(color)

/**
 * What this draws fades out behind the navigation buttons of a phone that has them, so that neither reads through the
 * other: from their strip's top, over a [FADE]th of it, to nothing. It fades into its opaque [ground], painted over it;
 * without one, over a sheet's glass, in a layer of its own that leaves the glass as it is. Nothing fades over the
 * gesture bar, which is as thin as the iPhone's home indicator, or in a sheet that ends above the window's bottom.
 */
@Composable
internal fun Modifier.fadesUnderTheButtons(ground: Color? = null): Modifier {
    if (!LocalSheetInsets.current.reachesBottom) return this
    val buttons = WindowInsets.tappableElement
    val layer = if (ground != null) this else graphicsLayer {
        compositingStrategy = if (buttons.getBottom(this) > 0) CompositingStrategy.Offscreen else CompositingStrategy.Auto
    }
    return layer.drawWithCache {
        val strip = buttons.getBottom(this).toFloat().coerceAtMost(size.height)
        val top = size.height - strip
        val from = ground?.copy(alpha = 0f) ?: Color.Black
        val to = ground ?: Color.Transparent
        val fade = Brush.verticalGradient(0f to from, 1f / FADE to to, 1f to to, startY = top, endY = size.height)
        onDrawWithContent {
            drawContent()
            if (strip > 0f) {
                drawRect(fade, Offset(0f, top), Size(size.width, strip), blendMode = if (ground != null) BlendMode.SrcOver else BlendMode.DstIn)
            }
        }
    }
}

/** The fade takes a quarter of the strip, 12 of its 48: the buttons' own symbols start there. */
private const val FADE = 4
