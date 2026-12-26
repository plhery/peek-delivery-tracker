package com.plhery.peekdeliverytracker.ui.deliveries

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.isTraversalGroup
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.plhery.peekdeliverytracker.core.CarrierAskSpot
import com.plhery.peekdeliverytracker.core.CarrierAsking
import com.plhery.peekdeliverytracker.core.CarrierCatalog
import com.plhery.peekdeliverytracker.core.CarrierPickerSearch
import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.CarrierQuestion
import com.plhery.peekdeliverytracker.core.api.CarrierQuestionChoicesItem
import com.plhery.peekdeliverytracker.core.api.CarrierQuestionKind
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.carrierAsk
import com.plhery.peekdeliverytracker.core.carrierAskReason
import com.plhery.peekdeliverytracker.core.hasCarrierUpdate
import com.plhery.peekdeliverytracker.core.unfoundForAWeek
import com.plhery.peekdeliverytracker.ui.AccessibilityFocus
import com.plhery.peekdeliverytracker.ui.LocalLanguage
import com.plhery.peekdeliverytracker.ui.LocalLocalizer
import com.plhery.peekdeliverytracker.ui.LocalNow
import com.plhery.peekdeliverytracker.ui.accessibilityFocus
import com.plhery.peekdeliverytracker.ui.draw.CarrierTruck
import com.plhery.peekdeliverytracker.ui.draw.ContinuousRoundedShape
import com.plhery.peekdeliverytracker.ui.sheet.BarCancel
import com.plhery.peekdeliverytracker.ui.sheet.LocalSheetGround
import com.plhery.peekdeliverytracker.ui.sheet.Sheet
import com.plhery.peekdeliverytracker.ui.sheet.SheetDetent
import com.plhery.peekdeliverytracker.ui.symbols.PeekSymbol
import com.plhery.peekdeliverytracker.ui.theme.IosTextStyle
import com.plhery.peekdeliverytracker.ui.theme.LocalCarrierIdentities
import com.plhery.peekdeliverytracker.ui.theme.PeekTheme
import com.plhery.peekdeliverytracker.ui.theme.PressStyle
import com.plhery.peekdeliverytracker.ui.theme.button
import com.plhery.peekdeliverytracker.ui.theme.carrierIdentity
import com.plhery.peekdeliverytracker.ui.theme.sfLines
import java.util.UUID

// CarrierAsk.swift: "Do you know who delivers it?" on the page of a parcel no carrier was found for, and the list of
// carriers behind it. What it remembers of a tap is :core's (CarrierAsk.kt).

/**
 * The question on the page with `pageId` while its parcel, the reader's own, has no carrier found for it ([carrierAsk]),
 * counted once for each parcel and kind; over it, what to do about a number no carrier's fits, or one unfound for a week.
 * And whether the carrier the reader named turned out to have the parcel, counted once its scans are here: a made-up
 * parcel's say nothing of who delivers it.
 */
@Composable
internal fun ParcelCarrierQuestion(state: DeliveriesState, parcel: Parcel, pageId: UUID) {
    val source = state.source
    val sample = state.sample(pageId) != null
    val answered = parcel.carrier.takeIf { !sample && !source.isDemo && parcel.hasCarrierUpdate && it != CarrierId.Unknown }
    LaunchedEffect(parcel.trackingNumber, answered) {
        if (answered != null) source.carrierPicks.settle(parcel.trackingNumber, answered)
    }
    val question = parcel.carrierAsk?.takeIf { !sample && source.viewerLink(parcel) == null && !source.isFrozen(parcel) } ?: return
    val reason = parcel.carrierAskReason(question.kind)
    ShownOnce(parcel.id, reason) { source.action("parcel-carrier-ask-shown", reason = it) }
    val note = when {
        question.kind == CarrierQuestionKind.None -> "link.unknown.noFit"
        parcel.unfoundForAWeek(LocalNow.current()) -> "link.unknown.week"
        else -> null
    }
    CarrierQuestionView(question, note, source.pageWork.asking(pageId), disabled = state.pageWorking(pageId)) { spot, choice, focus ->
        state.tapCarrierAnswer(pageId, parcel, reason, spot, choice, focus)
    }
}

/**
 * `CarrierQuestionView`: the carriers the parcel's number fits, likeliest first, without a word on which one it is, then
 * any other; where none fits, the one button that opens the list. The one tapped reads "Asking Packeta…" while it is
 * asked ([asking]), and all wait while the page saves a change ([disabled]). `note` comes over the question, in footnote.
 */
@Composable
internal fun CarrierQuestionView(
    question: CarrierQuestion,
    note: String?,
    asking: CarrierAsking?,
    disabled: Boolean,
    modifier: Modifier = Modifier,
    onTap: (CarrierAskSpot, CarrierQuestionChoicesItem?, AccessibilityFocus) -> Unit,
) {
    val localizer = LocalLocalizer.current
    val language = LocalLanguage.current
    val identities = LocalCarrierIdentities.current
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    fun name(carrier: CarrierId) = (identities?.catalog ?: CarrierCatalog.shared).info(carrier, language).displayName
    fun checking(spot: CarrierAskSpot): String? =
        asking?.takeIf { it.spot == spot }?.let { localizer.text("link.postcode.checking", mapOf("carrier" to name(it.carrier))) }
    Column(
        modifier.fillMaxWidth().padding(horizontal = 4.dp).testTag(CARRIER_QUESTION).semantics { isTraversalGroup = true },
        verticalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        if (note != null) Text(localizer.text(note), color = colors.secondaryText, style = type.footnote.sfLines())
        Text(
            localizer.text("link.ask.question"),
            Modifier.semantics { heading() },
            color = colors.ink,
            style = type.style(IosTextStyle.Subheadline, FontWeight.SemiBold).sfLines(),
        )
        if (question.kind == CarrierQuestionKind.None) {
            ChooseCarrier(checking(CarrierAskSpot.Other) ?: localizer.text("link.chooseCarrier"), !disabled) { onTap(CarrierAskSpot.Other, null, it) }
        } else {
            FeedbackFlow(across = 8.dp, between = 8.dp) {
                question.choices.take(3).forEachIndexed { index, choice ->
                    val carrier = choice.carriers.firstOrNull() ?: return@forEachIndexed
                    val spot = CarrierAskSpot.place(index)
                    AnswerPill(checking(spot) ?: choice.name ?: name(carrier), spot, !disabled, { onTap(spot, choice, it) }) {
                        carrierIdentity(carrier, language)?.let { CarrierTruck(it) }
                    }
                }
                AnswerPill(
                    checking(CarrierAskSpot.Other) ?: localizer.text("link.ask.other"), CarrierAskSpot.Other, !disabled,
                    { onTap(CarrierAskSpot.Other, null, it) },
                ) {
                    PeekSymbol(
                        "magnifyingglass", Modifier.clearAndSetSemantics {}, font = type.style(IosTextStyle.Footnote, FontWeight.SemiBold), tint = colors.ink,
                    )
                }
            }
        }
    }
}

/** `only`: no carrier's numbers look like this one, so one button on the accent, 44 tall at least, opens the list. */
@Composable
private fun ChooseCarrier(title: String, enabled: Boolean, action: (AccessibilityFocus) -> Unit) {
    val colors = PeekTheme.colors
    val shape = ContinuousRoundedShape(14.dp)
    val focus = remember { AccessibilityFocus() }
    Box(
        Modifier
            .testTag(CARRIER_QUESTION_ANSWER + CarrierAskSpot.Other.rawValue)
            .accessibilityFocus(focus)
            .button(interactionSource = null, indication = PressStyle.tactile(0.97f), enabled = enabled, role = Role.Button, shape = shape) { action(focus) }
            .background(colors.accent, shape)
            .heightIn(min = 44.dp)
            .padding(horizontal = 18.dp, vertical = 11.dp),
        contentAlignment = Alignment.Center,
    ) {
        Text(
            title, color = colors.onAccent, style = PeekTheme.type.style(IosTextStyle.Subheadline, FontWeight.SemiBold).sfLines(), textAlign = TextAlign.Center,
        )
    }
}

/** `pill(_:mark:action:)`: an answer on the paper with a hairline of the separator, 44 tall at least, its mark 7 before it. */
@Composable
private fun AnswerPill(title: String, spot: CarrierAskSpot, enabled: Boolean, action: (AccessibilityFocus) -> Unit, mark: @Composable () -> Unit) {
    val colors = PeekTheme.colors
    val shape = ContinuousRoundedShape(14.dp)
    val focus = remember { AccessibilityFocus() }
    Row(
        Modifier
            .testTag(CARRIER_QUESTION_ANSWER + spot.rawValue)
            .accessibilityFocus(focus)
            .button(interactionSource = null, indication = PressStyle.tactile(0.97f), enabled = enabled, role = Role.Button, shape = shape) { action(focus) }
            .alpha(if (enabled) 1f else 0.55f)
            .background(colors.paper, shape)
            .border(1.dp, colors.separator, shape)
            .heightIn(min = 44.dp)
            .padding(horizontal = 13.dp, vertical = 9.dp),
        horizontalArrangement = Arrangement.spacedBy(7.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        mark()
        Text(title, Modifier.weight(1f, fill = false), color = colors.ink, style = PeekTheme.type.style(IosTextStyle.Footnote, FontWeight.Medium).sfLines())
    }
}

/**
 * The list a tap opens over its page (`.sheet(item: $picking)`): the companies that share the name tapped, or the
 * carriers of the reader's latest parcels, then every carrier. The one chosen is asked once the list has gone. It goes
 * with its page, and with its question: a carrier found meanwhile takes both away.
 */
@Composable
internal fun CarrierAskPickerHost(state: DeliveriesState) {
    val request = state.pickingCarrier
    val gone = request != null &&
        (request.pageId != state.navigator.navigation.shown || state.pageParcel(request.pageId, state.parcels)?.carrierAsk == null)
    val visible = request != null && !gone
    // Whether the sheet has come up, so that a list closed before it did leaves nothing to wait for.
    var up by remember { mutableStateOf(false) }
    if (visible) up = true
    LaunchedEffect(gone) {
        if (!gone) return@LaunchedEffect
        state.closeCarrierPicker()
        if (!up) state.carrierPickerClosed()
    }
    // The request the sheet shows, kept while it goes down.
    var shown by remember { mutableStateOf(request) }
    if (request != null) shown = request
    val picking = shown?.picking
    val localizer = LocalLocalizer.current
    Sheet(
        visible = visible,
        onDismiss = state::closeCarrierPicker,
        paneTitle = localizer.text("add.carrier"), id = "carrierAsk",
        detents = listOf(SheetDetent.Large),
        onClosed = {
            up = false
            state.carrierPickerClosed()
        },
        // A plain `.sheet` with `.formOnPad()`: one detent, so no drag indicator, as Add's picker.
        grabber = false,
    ) {
        if (picking == null) return@Sheet
        val catalog = LocalCarrierIdentities.current?.catalog ?: CarrierCatalog.shared
        val parcels = state.parcels
        val sections = remember(picking, parcels, catalog, localizer) {
            listOf(
                CarrierPickerSection("fits", picking.name ?: localizer.text("picker.section.fits"), picking.carriers),
                CarrierPickerSection(
                    "used", localizer.text("picker.section.used"), if (picking.name == null) CarrierPickerSearch.usedCarriers(parcels, catalog) else emptyList(),
                ),
            )
        }
        Box(Modifier.fillMaxSize().testTag(CARRIER_ASK_PICKER)) {
            LocalSheetGround.current?.invoke(Modifier.fillMaxSize())
            CarrierPicker(
                selection = CarrierId.Unknown,
                sections = sections,
                onSelect = { if (it != null) state.chooseCarrierAnswer(it) },
                onLeave = state::closeCarrierPicker,
                leading = { BarCancel(state::closeCarrierPicker, CARRIER_ASK_PICKER_CANCEL) },
            )
        }
    }
}

/** The test tags of the question, its answers (by their place) and the list behind them. */
const val CARRIER_QUESTION = "parcel.carrierQuestion"
const val CARRIER_QUESTION_ANSWER = "parcel.carrierQuestion."
const val CARRIER_ASK_PICKER = "carrierAsk.picker"
const val CARRIER_ASK_PICKER_CANCEL = "carrierAsk.picker.cancel"
