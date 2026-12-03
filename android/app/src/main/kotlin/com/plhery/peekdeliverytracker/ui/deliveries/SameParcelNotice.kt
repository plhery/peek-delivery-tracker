package com.plhery.peekdeliverytracker.ui.deliveries

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.heightIn
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.produceState
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.isTraversalGroup
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.plhery.peekdeliverytracker.core.CarrierCatalog
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.SameParcelRequestAnswer
import com.plhery.peekdeliverytracker.core.isArchived
import com.plhery.peekdeliverytracker.core.showsMergedLine
import com.plhery.peekdeliverytracker.ui.LocalLocalizer
import com.plhery.peekdeliverytracker.ui.LocalNow
import com.plhery.peekdeliverytracker.ui.theme.IosTextStyle
import com.plhery.peekdeliverytracker.ui.theme.PeekTheme
import com.plhery.peekdeliverytracker.ui.theme.PressStyle
import com.plhery.peekdeliverytracker.ui.theme.button
import com.plhery.peekdeliverytracker.ui.theme.sfLines
import kotlinx.coroutines.delay

/**
 * What the pass asks about one parcel under two numbers, on a parcel of an account's: the open parcel the server takes
 * for the same one (`same_parcel_as`), and where the answer goes, as the page's `run`.
 */
internal class SameParcelAnswers(val suggested: Parcel?, val answer: (SameParcelRequestAnswer) -> Unit)

/**
 * `SameParcelNotice`: one parcel under two numbers. "Merged with …" with Undo and Hide for a week after a merge, unless
 * closed first, or, for a parcel whose scans match another open one's, Merge or Keep both. The other parcel is named by
 * its label, else its number as its carrier writes it. Only a merge keeps a clock, read again each minute.
 */
@Composable
internal fun SameParcelNotice(parcel: Parcel, suggested: Parcel?, tint: Color, working: Boolean, answer: (SameParcelRequestAnswer) -> Unit) {
    val localizer = LocalLocalizer.current
    val data = parcel.carrierData
    if (data?.mergedPackageId != null) {
        val now = LocalNow.current
        val time by produceState(now(), parcel) {
            // Each minute while the line shows, as `TimelineView(.periodic(from: .now, by: 60))`.
            while (parcel.showsMergedLine(value)) {
                delay(60_000)
                value = now()
            }
        }
        if (!parcel.showsMergedLine(time)) return
        val name = data.mergedLabel?.ifEmpty { null } ?: CarrierCatalog.format(data.mergedTrackingNumber.orEmpty(), parcel.carrier)
        SameParcelPrompt(
            localizer.text("parcel.mergedWith", mapOf("name" to name)),
            listOf("app.undo" to SameParcelRequestAnswer.Undo, "parcel.mergedDismiss" to SameParcelRequestAnswer.Dismiss),
            tint, working, answer,
        )
    } else if (suggested != null && !parcel.isArchived) {
        val name = suggested.label.ifEmpty { null } ?: CarrierCatalog.format(suggested.trackingNumber, suggested.carrier)
        SameParcelPrompt(
            localizer.text("parcel.sameParcelAs", mapOf("name" to name)),
            listOf("parcel.sameParcelMerge" to SameParcelRequestAnswer.Merge, "parcel.sameParcelKeepBoth" to SameParcelRequestAnswer.KeepBoth),
            tint, working, answer,
        )
    }
}

/**
 * The notice's words in footnote, in the card's ink, and under them its answers 20 apart, semibold and 44 tall, which
 * give under the finger; at half strength and still while the page works, as the iPhone's disabled buttons.
 */
@Composable
private fun SameParcelPrompt(
    text: String,
    actions: List<Pair<String, SameParcelRequestAnswer>>,
    tint: Color,
    working: Boolean,
    answer: (SameParcelRequestAnswer) -> Unit,
) {
    val localizer = LocalLocalizer.current
    val type = PeekTheme.type
    Column(Modifier.testTag(PAGE_SAME_PARCEL).semantics { isTraversalGroup = true }, verticalArrangement = Arrangement.spacedBy(2.dp)) {
        Text(text, color = tint, style = type.footnote.sfLines())
        Row(horizontalArrangement = Arrangement.spacedBy(20.dp)) {
            for ((key, choice) in actions) {
                Box(
                    Modifier
                        .heightIn(min = HEADER_BUTTON)
                        .button(interactionSource = null, indication = PressStyle.Tactile, enabled = !working, role = Role.Button) { answer(choice) }
                        .plainDisabled(!working),
                    contentAlignment = Alignment.CenterStart,
                ) {
                    Text(localizer.text(key), color = tint, style = type.style(IosTextStyle.Footnote, FontWeight.SemiBold).sfLines())
                }
            }
        }
    }
}

const val PAGE_SAME_PARCEL = "parcelPage.sameParcel"
