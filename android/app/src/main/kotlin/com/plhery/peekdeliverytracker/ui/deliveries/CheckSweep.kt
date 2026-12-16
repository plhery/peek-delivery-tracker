package com.plhery.peekdeliverytracker.ui.deliveries

import androidx.compose.animation.core.withInfiniteAnimationFrameNanos
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.graphics.BlendMode
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.CompositingStrategy
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.withStyle
import com.plhery.peekdeliverytracker.core.AppLanguage
import com.plhery.peekdeliverytracker.core.Localizer
import com.plhery.peekdeliverytracker.core.ParcelCheck
import com.plhery.peekdeliverytracker.core.answeredAt
import com.plhery.peekdeliverytracker.core.displayedCarrier
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.ui.theme.CarrierIdentities
import com.plhery.peekdeliverytracker.ui.theme.PeekTheme
import java.time.Instant

/** One sweep of a checking parcel's words, as the web's `.check-sweep` runs it. */
private const val SWEEP_NANOS = 1_800_000_000L

/**
 * The words of a parcel checked with its carrier on opening shimmer while `on` ([ParcelCheck.sweeping]): a brighter
 * band crosses them from left to right every 1.8 s, the rest at 45 %, as the web's `.check-sweep` draws it (a gradient
 * 2.5 times their width, full at its middle, dim from 15 % either side). Every sweep takes its phase from the frame's
 * time, so all the cards and lines on screen sweep as one. With Reduce Motion nothing loops: the words hold still at
 * 60 %. Until its first frame, and in a test that runs no infinite animation, the band stands in the middle.
 */
@Composable
internal fun Modifier.checkSweep(on: Boolean): Modifier {
    if (!on) return this
    if (PeekTheme.reduceMotion) return graphicsLayer { alpha = 0.6f }
    val phase = remember { mutableFloatStateOf(0.5f) }
    LaunchedEffect(Unit) {
        while (true) withInfiniteAnimationFrameNanos { phase.floatValue = (it % SWEEP_NANOS).toFloat() / SWEEP_NANOS }
    }
    return graphicsLayer(compositingStrategy = CompositingStrategy.Offscreen).drawWithContent {
        drawContent()
        val width = size.width
        // From the web's background-position 150 % to -50 % of a background 250 % wide: the band's middle crosses
        // from a width before the words to two widths after their start.
        val start = -2.25f * width + 3f * width * phase.floatValue
        drawRect(
            Brush.horizontalGradient(
                0f to SWEEP_DIM, 0.35f to SWEEP_DIM, 0.5f to Color.Black, 0.65f to SWEEP_DIM, 1f to SWEEP_DIM,
                startX = start, endX = start + 2.5f * width,
            ),
            blendMode = BlendMode.DstIn,
        )
    }
}

private val SWEEP_DIM = Color.Black.copy(alpha = 0.45f)

/**
 * What a card and its page add once the carrier didn't answer the check ([ParcelCheck.Failed]): "checked 2 hours ago",
 * the age of the parcel's last answer.
 */
internal fun checkedAgo(localizer: Localizer, parcel: Parcel, check: ParcelCheck, now: Instant): String? =
    parcel.answeredAt?.takeIf { check == ParcelCheck.Failed }
        ?.let { localizer.text("check.checkedAgo", mapOf("age" to localizer.relativeTime(it, now))) }

/** A status line with [checkedAgo] after it, " · " between, in its ink at 70 %. */
internal fun withCheckedAgo(status: String, unanswered: String?, ink: Color): AnnotatedString =
    withCheckedAgo(AnnotatedString(status), unanswered, ink)

/** [withCheckedAgo] after a status with marks of its own (Peek AI's doubt, [peekAiDoubted]). */
internal fun withCheckedAgo(status: AnnotatedString, unanswered: String?, ink: Color): AnnotatedString = buildAnnotatedString {
    append(status)
    if (unanswered != null) withStyle(SpanStyle(color = ink.copy(alpha = ink.alpha * 0.7f))) { append(" · $unanswered") }
}

/** What TalkBack hears after a card's status while its check runs: "checking with DHL". */
internal fun checkHeard(localizer: Localizer, parcel: Parcel, check: ParcelCheck, identities: CarrierIdentities, language: AppLanguage): String? =
    if (!check.sweeping) null else localizer.text("check.aria", mapOf("carrier" to identities.displayName(parcel.displayedCarrier, language)))

/**
 * What a parcel's check says, as TalkBack hears it on the status and the link's card writes it from 10 s: "Checking
 * with DHL…", "Still checking with DHL…", "DHL didn’t answer just now."; nothing without one.
 */
internal fun checkLine(localizer: Localizer, check: ParcelCheck, carrier: String): String? = when (check) {
    ParcelCheck.None -> null
    ParcelCheck.Checking -> "check.with"
    ParcelCheck.Slow -> "check.still"
    ParcelCheck.Failed -> "check.noAnswer"
}?.let { localizer.text(it, mapOf("carrier" to carrier)) }
