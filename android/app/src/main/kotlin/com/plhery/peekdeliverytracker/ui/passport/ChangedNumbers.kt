package com.plhery.peekdeliverytracker.ui.passport

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.tween
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.SideEffect
import androidx.compose.runtime.Stable
import androidx.compose.runtime.derivedStateOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.unit.dp
import com.plhery.peekdeliverytracker.core.PassportNumbersRecord
import com.plhery.peekdeliverytracker.ui.theme.PeekTheme
import kotlin.math.abs
import kotlin.math.min
import kotlin.math.roundToInt

// The web's `numbers.tsx`: the passport's numbers as this device last showed them, and a number that changed since
// moving to its new value once: the cover's count rolls, the Numbers page's counts count, its times and rows cross-fade.

/** What a group of numbers keeps between its showings: the values on screen, and the ones that last moved. */
private class ShownNumbers {
    var onScreen: Map<String, String>? = null
    var moved: Map<String, String> = emptyMap()
}

/**
 * `useChangedNumbers`: while [shown], the [values] that changed since they were last shown in [scope], each with the
 * value it had then, compared with what shows already, else with what [record] kept. Worked out as they are composed, so
 * a changed number never draws its new value first; each showing then keeps the values. A number shown for the first
 * time, or unchanged, is not among them; nor one that moved, on the next showing, unless it changed again.
 */
@Composable
internal fun rememberChangedNumbers(record: PassportNumbersRecord, scope: String, values: Map<String, String>, shown: Boolean): Map<String, String> {
    val group = remember(record, scope) { ShownNumbers() }
    val moved = remember(group, values, shown) {
        if (shown) record.changed(scope, values, group.onScreen).takeIf { it.isNotEmpty() }?.let { group.moved = it }
        group.moved
    }
    SideEffect {
        if (shown && group.onScreen != values) {
            group.onScreen = values
            record.store(scope, values)
        }
    }
    return moved
}

/** A changed number's motion, [time] ms since it was composed changed, [moving] until [end]. */
@Stable
internal class NumberChange(private val clock: Animatable<Float, *>, private val end: Float) {
    val time: Float get() = clock.value
    val moving: Boolean by derivedStateOf { clock.value < end }

    suspend fun run() {
        clock.animateTo(end, tween(end.toInt(), easing = LinearEasing))
    }
}

/**
 * The motion of a number shown as [to] that was [from] when last shown, over [end] ms from now; none where it didn't
 * change, once it rests, or under Reduce Motion, where the new value shows at once. Both values key it: a new change
 * starts it again.
 */
@Composable
internal fun rememberNumberChange(from: Any?, to: Any, end: Float): NumberChange? {
    val reduceMotion = PeekTheme.reduceMotion
    val change = remember(from, to, reduceMotion) { if (from == null || from == to || reduceMotion) null else NumberChange(Animatable(0f), end) }
    if (change != null) LaunchedEffect(change) { change.run() }
    return change?.takeIf { it.moving }
}

/**
 * The cover's count, [text], rolling in over [from] where it changed since it was last shown: [COVER_DELAY] ms after the
 * passport opens, the old one rises 10 and fades out as the new one comes up from 10 under it and fades in, 280 ms,
 * `settle`. [content] draws a count with the modifier it is given.
 */
@Composable
internal fun RollingCount(text: String, from: String?, content: @Composable (text: String, modifier: Modifier) -> Unit) {
    val change = rememberNumberChange(from, text, COVER_DELAY + ROLL)
    if (change == null || from == null) {
        content(text, Modifier)
        return
    }
    Box {
        content(
            from,
            Modifier.graphicsLayer {
                val roll = phase(change.time, COVER_DELAY, ROLL, PassportSettle)
                translationY = -ROLL_RISE.toPx() * roll
                alpha = 1f - roll
            },
        )
        content(
            text,
            Modifier.graphicsLayer {
                val roll = phase(change.time, COVER_DELAY, ROLL, PassportSettle)
                translationY = ROLL_RISE.toPx() * (1f - roll)
                alpha = roll
            },
        )
    }
}

/**
 * The count shown of one that changed from [from] to [to] since it was last shown: [delay] ms on, it counts over 500 ms
 * (`settle`) in whole numbers, at most twelve steps ([countStep]); else [to].
 */
@Composable
internal fun rememberCount(from: Int?, to: Int, delay: Float): Int {
    val change = rememberNumberChange(from, to, delay + COUNT) ?: return to
    val start = from ?: return to
    val shown by remember(change, start, to, delay) { derivedStateOf { countStep(start, to, phase(change.time, delay, COUNT, PassportSettle)) } }
    return shown
}

/** The count [progress] of the way from [from] to [to], the way quantized to at most twelve steps, as a whole number. */
internal fun countStep(from: Int, to: Int, progress: Float): Int {
    val steps = min(COUNT_STEPS, abs(to - from))
    if (steps == 0) return to
    return (from + (to - from) * ((progress * steps).roundToInt() / steps.toFloat())).roundToInt()
}

/**
 * [text], cross-fading over [from] where it reads differently since it was last shown: [delay] ms on, 200 ms linear.
 * [content] draws a text with the modifier it is given; [modifier] places the two while they fade, else the one.
 */
@Composable
internal fun FadingText(
    text: String,
    from: String?,
    delay: Float,
    modifier: Modifier = Modifier,
    content: @Composable (text: String, modifier: Modifier) -> Unit,
) {
    val change = rememberNumberChange(from, text, delay + FADE)
    if (change == null || from == null) {
        content(text, modifier)
        return
    }
    Box(modifier) {
        content(from, Modifier.fillMaxWidth().graphicsLayer { alpha = 1f - phase(change.time, delay, FADE) })
        content(text, Modifier.fillMaxWidth().graphicsLayer { alpha = phase(change.time, delay, FADE) })
    }
}

/** The cover's roll waits 180 ms after the passport opens; the Numbers page's numbers 150 ms after it is turned to. */
internal const val COVER_DELAY = 180f
internal const val NUMBERS_PAUSE = 150f
private const val ROLL = 280f
private val ROLL_RISE = 10.dp
private const val COUNT = 500f
private const val COUNT_STEPS = 12
private const val FADE = 200f
