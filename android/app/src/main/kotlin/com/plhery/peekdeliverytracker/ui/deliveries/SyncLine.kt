package com.plhery.peekdeliverytracker.ui.deliveries

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.currentRecomposeScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.isTraversalGroup
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.compose.LocalLifecycleOwner
import androidx.lifecycle.repeatOnLifecycle
import com.plhery.peekdeliverytracker.core.DateParser
import com.plhery.peekdeliverytracker.core.answeredAt
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.TrackingStage
import com.plhery.peekdeliverytracker.core.carrierEvent
import com.plhery.peekdeliverytracker.core.isArchived
import com.plhery.peekdeliverytracker.ui.LocalLocalizer
import com.plhery.peekdeliverytracker.ui.LocalNow
import com.plhery.peekdeliverytracker.ui.LocalUse24HourTime
import com.plhery.peekdeliverytracker.ui.symbols.PeekSymbol
import com.plhery.peekdeliverytracker.ui.theme.IosTextStyle
import com.plhery.peekdeliverytracker.ui.theme.PeekTheme
import com.plhery.peekdeliverytracker.ui.theme.button
import com.plhery.peekdeliverytracker.ui.theme.sfLines
import kotlinx.coroutines.delay

/**
 * `syncStatus` (B-S08): when the carrier was last asked and last said something, as the web says them, 3 apart, in
 * caption medium in the opaque secondary grey: when the next check comes, in caption regular, as the iPhone's format
 * style writes a date with its time ([com.plhery.peekdeliverytracker.core.Localizer.abbreviatedDateTime]) on the app's
 * clock, while the parcel isn't archived; how long ago the carrier was last asked; and how long ago its latest scan
 * was, but a pending one. The ages follow the clock while the page shows: drawn again as the app comes back, and each
 * minute. Then, 7 after them and centred on them, the refresh where `onRefresh` is given ([RefreshButton]), waiting
 * while `working`. The refresh keeps its 26 and the lines wrap in what is left, as SwiftUI sizes the fixed button
 * first, at the largest text or in a narrow column. Nothing where there is nothing to say, so the page leaves no gap
 * for it. TalkBack reads the lines before the refresh, as VoiceOver reads them in the order they are written.
 * `noAnswer`, that the carrier didn't answer the check on opening
 * ([com.plhery.peekdeliverytracker.core.ParcelCheck.Failed]), comes first, in the warning orange.
 */
@Composable
internal fun SyncLine(
    parcel: Parcel, tint: Color, working: Boolean, onRefresh: (() -> Unit)?, modifier: Modifier = Modifier, noAnswer: String? = null,
) {
    val localizer = LocalLocalizer.current
    LocalUse24HourTime.current
    val now = LocalNow.current()
    val redraw = currentRecomposeScope
    val lifecycle = LocalLifecycleOwner.current.lifecycle
    LaunchedEffect(lifecycle) {
        lifecycle.repeatOnLifecycle(Lifecycle.State.STARTED) {
            while (true) {
                redraw.invalidate()
                delay(60_000)
            }
        }
    }
    val next = parcel.carrierData?.routing?.nextCheckAt?.let(DateParser::date)?.takeUnless { parcel.isArchived }
    val checked = parcel.answeredAt
    // How long since the carrier's latest scan: its owner's delivered mark is none ([carrierEvent]).
    val update = parcel.carrierEvent?.takeIf { it.stage != TrackingStage.Pending }
    if (noAnswer == null && next == null && checked == null && update == null && onRefresh == null) return
    val type = PeekTheme.type
    val secondary = PeekTheme.colors.secondaryText
    val medium = type.style(IosTextStyle.Caption, FontWeight.Medium).sfLines()
    Row(modifier, horizontalArrangement = Arrangement.spacedBy(7.dp), verticalAlignment = Alignment.CenterVertically) {
        Column(Modifier.weight(1f, fill = false).semantics { isTraversalGroup = true }, verticalArrangement = Arrangement.spacedBy(3.dp)) {
            if (noAnswer != null) Text(noAnswer, Modifier.testTag(SYNC_NO_ANSWER), color = PeekTheme.colors.warning, style = medium)
            if (next != null) {
                Text(
                    localizer.text("detail.nextCheckAfter", mapOf("date" to localizer.abbreviatedDateTime(next))),
                    color = secondary,
                    style = type.caption.sfLines(),
                )
            }
            if (checked != null) {
                Text(localizer.text("detail.lastChecked", mapOf("date" to localizer.relativeTime(checked, now))), color = secondary, style = medium)
            }
            if (update != null) {
                Text(localizer.text("detail.lastUpdate", mapOf("date" to localizer.relativeTime(update, now))), color = secondary, style = medium)
            }
        }
        if (onRefresh != null) RefreshButton(tint, working, onRefresh)
    }
}

/**
 * The sync line's refresh: an arrow in caption in `tint`, in 26 square, which TalkBack hears as "Check now", and as
 * "Checking for updates…" while it checks; once the check has answered, TalkBack hears what it found. It waits
 * at half strength while `working`, its arrow turning a turn a second, or pulsing under Reduce Motion, as the list's
 * does ([refreshing]). Within its square it takes a finger in its circle alone (`.contentShape(Circle())`): one in a
 * corner of the square, outside the circle, starts nothing. Compose still takes touches outside the square up to 48
 * square around so small a button, as Android asks, and leaves the line as the iPhone lays it.
 */
@Composable
private fun RefreshButton(tint: Color, working: Boolean, onRefresh: () -> Unit) {
    val label = LocalLocalizer.current.text(if (working) "app.refreshing" else "detail.checkNow")
    Box(
        Modifier
            .size(REFRESH_SIDE)
            .testTag(PAGE_REFRESH)
            .button(interactionSource = null, indication = PlainPress, enabled = !working, role = Role.Button, shape = CircleShape, onClick = onRefresh)
            .plainDisabled(!working)
            .semantics { contentDescription = label },
        contentAlignment = Alignment.Center,
    ) {
        PeekSymbol(
            "arrow.clockwise",
            if (working) Modifier.refreshing(PeekTheme.reduceMotion) else Modifier,
            font = PeekTheme.type.caption,
            tint = tint,
        )
    }
}

private val REFRESH_SIDE = 26.dp

/** The test tags of the page's sync line and its refresh. */
const val PAGE_SYNC_LINE = "parcelPage.syncLine"
const val PAGE_REFRESH = "parcelPage.refresh"
const val SYNC_NO_ANSWER = "parcelPage.noAnswer"
