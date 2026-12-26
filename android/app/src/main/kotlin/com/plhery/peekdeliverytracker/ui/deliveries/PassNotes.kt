package com.plhery.peekdeliverytracker.ui.deliveries

import android.net.Uri
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.wrapContentSize
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.Layout
import androidx.compose.ui.platform.LocalUriHandler
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.isTraversalGroup
import androidx.compose.ui.semantics.onClick
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Constraints
import androidx.compose.ui.unit.dp
import com.plhery.peekdeliverytracker.core.CarrierTrouble
import com.plhery.peekdeliverytracker.core.CarrierVisualIdentity
import com.plhery.peekdeliverytracker.core.DeliveryRequestShown
import com.plhery.peekdeliverytracker.core.ImportChargesShown
import com.plhery.peekdeliverytracker.core.ParcelTrackingLink
import com.plhery.peekdeliverytracker.core.PickupPoint
import com.plhery.peekdeliverytracker.core.ShipmentFact
import com.plhery.peekdeliverytracker.core.activeTrackingCarrier
import com.plhery.peekdeliverytracker.core.amazonShippingHistoryExpired
import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.asksHouseNumber
import com.plhery.peekdeliverytracker.core.awaitedCarrier
import com.plhery.peekdeliverytracker.core.deliveryRequestLine
import com.plhery.peekdeliverytracker.core.isActive
import com.plhery.peekdeliverytracker.core.openDeliveryRequest
import com.plhery.peekdeliverytracker.core.refusedPhoneDigits
import com.plhery.peekdeliverytracker.core.requestLink
import com.plhery.peekdeliverytracker.core.servedElsewhere
import com.plhery.peekdeliverytracker.core.shownCarrierTrouble
import com.plhery.peekdeliverytracker.core.troubleNote
import com.plhery.peekdeliverytracker.ui.AccessibilityFocus
import com.plhery.peekdeliverytracker.ui.LocalLanguage
import com.plhery.peekdeliverytracker.ui.LocalLocalizer
import com.plhery.peekdeliverytracker.ui.LocalNow
import com.plhery.peekdeliverytracker.ui.accessibilityFocus
import com.plhery.peekdeliverytracker.ui.draw.ContinuousRoundedShape
import com.plhery.peekdeliverytracker.ui.symbols.PeekSymbol
import com.plhery.peekdeliverytracker.ui.theme.IosTextStyle
import com.plhery.peekdeliverytracker.ui.theme.LocalCarrierIdentities
import com.plhery.peekdeliverytracker.ui.theme.PeekTheme
import com.plhery.peekdeliverytracker.ui.theme.PressStyle
import com.plhery.peekdeliverytracker.ui.theme.button
import com.plhery.peekdeliverytracker.ui.theme.sfLines
import java.util.UUID
import kotlin.math.roundToInt
import kotlinx.coroutines.delay

// What `liveParcelPass` shows under the card: the pickup point's card, what the carrier says, the shipment's facts,
// and what the page says where no carrier is asked or the last check failed.

/**
 * `pickupPointCard` (B-S05): where the parcel waits for collection, with a way to get there, 16 in from a stroke in
 * the carrier's ink at 18 % with 16-point corners, its parts 14 apart. The storefront in the ink on the carrier's
 * surface, 40 square with 12-point corners (none at the accessibility sizes), 12 beside "Pickup point" in caption
 * secondary, the point's name in semibold callout, its address in footnote and when it is open (`hours`), where its
 * carrier says ([com.plhery.peekdeliverytracker.core.pickupHoursLine]), which TalkBack reads as one.
 *
 * Under them the directions, in the surface on the ink, and the address's copy, in a stroke of the secondary grey at
 * 30 %, 12-point corners and 44 tall each, their symbol and words in subheadline, giving under the finger: side by side
 * in equal halves while each reads on one line in its half, otherwise one under the other ([PickupButtons]).
 * Directions (B-G16, B-L06) calls `onDirections` and opens [directionsUrl], "Show on map" with a search where the
 * carrier gives no address, which has no copy. The copy calls `onCopy`, which puts the address on the clipboard, and
 * says "Copied" for 2 s from the last tap in the room of its own words (B-H02, B-AN09).
 */
@Composable
internal fun PickupPointCard(
    point: PickupPoint,
    identity: CarrierVisualIdentity,
    onDirections: () -> Unit,
    onCopy: () -> Unit,
    modifier: Modifier = Modifier,
    hours: String? = null,
) {
    val localizer = LocalLocalizer.current
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val large = PeekTheme.dynamicTypeSize.isAccessibilitySize
    val ink = colors.resolve(identity.ink)
    val surface = colors.resolve(identity.surface)
    val secondary = colors.secondaryText
    val uriHandler = LocalUriHandler.current
    var copied by remember { mutableStateOf(false) }
    // How many times it copied: each copy says it for 2 s from then, where the iPhone's earlier task clears a later
    // copy's word.
    var copies by remember { mutableIntStateOf(0) }
    LaunchedEffect(copies) {
        if (copies == 0) return@LaunchedEffect
        delay(COPIED_DURATION)
        copied = false
    }
    val address = point.address
    Column(
        modifier
            .fillMaxWidth()
            .border(1.dp, ink.copy(alpha = ink.alpha * 0.18f), ContinuousRoundedShape(CARD_RADIUS))
            .padding(16.dp)
            .semantics { isTraversalGroup = true },
        verticalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        Row(horizontalArrangement = Arrangement.spacedBy(12.dp), verticalAlignment = Alignment.Top) {
            if (!large) {
                Box(Modifier.size(40.dp).background(surface, ContinuousRoundedShape(BUTTON_RADIUS)), contentAlignment = Alignment.Center) {
                    PeekSymbol("storefront", font = type.fixed(17f), tint = ink)
                }
            }
            Column(
                Modifier.weight(1f, fill = false).semantics(mergeDescendants = true) {}.testTag(PAGE_PICKUP_POINT),
                verticalArrangement = Arrangement.spacedBy(2.dp),
            ) {
                Text(localizer.text("detail.pickupPoint"), color = secondary, style = type.caption.sfLines())
                Text(point.name, color = colors.label, style = type.style(IosTextStyle.Callout, FontWeight.SemiBold).sfLines())
                if (address != null) Text(address, color = colors.label, style = type.footnote.sfLines())
                if (hours != null) Text(hours, color = colors.label, style = type.footnote.sfLines())
            }
        }
        PickupButtons(stacked = large) {
            val directions = type.style(IosTextStyle.Subheadline, FontWeight.SemiBold)
            Row(
                Modifier
                    .testTag(PAGE_PICKUP_DIRECTIONS)
                    .button(interactionSource = null, indication = PressStyle.Tactile, role = Role.Button, shape = ContinuousRoundedShape(BUTTON_RADIUS)) {
                        onDirections()
                        try {
                            uriHandler.openUri(point.directionsUrl)
                        } catch (_: IllegalArgumentException) {
                            // Where nothing opens it, as Compose's handler says: nothing, as with the iPhone's openURL.
                        }
                    }
                    .background(ink, ContinuousRoundedShape(BUTTON_RADIUS))
                    .heightIn(min = BUTTON_HEIGHT)
                    .padding(horizontal = 10.dp),
                horizontalArrangement = Arrangement.spacedBy(LABEL_SPACING, Alignment.CenterHorizontally),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                PeekSymbol(if (address == null) "magnifyingglass" else "location.fill", font = directions, tint = surface)
                Text(
                    localizer.text(if (address == null) "detail.pickupShowOnMap" else "detail.pickupDirections"),
                    Modifier.weight(1f, fill = false),
                    color = surface,
                    style = directions.sfLines(),
                )
            }
            if (address != null) {
                val copy = {
                    onCopy()
                    copied = true
                    copies++
                    Unit
                }
                val label = localizer.text(if (copied) "detail.copied" else "detail.pickupCopyAddress")
                Box(
                    Modifier
                        .testTag(PAGE_PICKUP_COPY)
                        .clearAndSetSemantics {
                            contentDescription = label
                            role = Role.Button
                            onClick {
                                copy()
                                true
                            }
                        }
                        .button(interactionSource = null, indication = PressStyle.Tactile, shape = ContinuousRoundedShape(BUTTON_RADIUS), onClick = copy)
                        .border(1.dp, colors.secondaryLabel.copy(alpha = colors.secondaryLabel.alpha * 0.3f), ContinuousRoundedShape(BUTTON_RADIUS))
                        .heightIn(min = BUTTON_HEIGHT)
                        .padding(horizontal = 10.dp),
                    contentAlignment = Alignment.Center,
                ) {
                    // It keeps the size of its own words while it says it copied them, so the buttons stay where they are.
                    PickupLabel("doc.on.doc", localizer.text("detail.pickupCopyAddress"), Modifier.alpha(if (copied) 0f else 1f))
                    if (copied) PickupLabel("checkmark", localizer.text("detail.copied"), Modifier.matchParentSize().wrapContentSize(unbounded = true))
                }
            }
        }
    }
}

/**
 * The copy button's symbol and words in subheadline, `Label`'s 6 apart (estimated, as the map's view buttons are): the
 * words wrap in what room the symbol leaves them, or keep to one line where the room is unbounded (`fixedSize`).
 */
@Composable
private fun PickupLabel(symbol: String, text: String, modifier: Modifier) {
    val style = PeekTheme.type.subheadline
    val tint = PeekTheme.colors.label
    Row(modifier, horizontalArrangement = Arrangement.spacedBy(LABEL_SPACING), verticalAlignment = Alignment.CenterVertically) {
        PeekSymbol(symbol, font = style, tint = tint)
        Text(text, color = tint, style = style.sfLines())
    }
}

/**
 * `ViewThatFits { EqualWidthRow(spacing: 8); VStack(spacing: 8) }`: the buttons side by side in equal widths, 8 apart,
 * while the widest of them on one line fits in its share, as `EqualWidthRow` asks for no less; otherwise, and always
 * when `stacked` (the accessibility sizes), one under the other, 8 apart, each across the card. Side by side they stand
 * at the top of the row, as `EqualWidthRow` places them.
 */
@Composable
private fun PickupButtons(stacked: Boolean, content: @Composable () -> Unit) {
    Layout(content, Modifier.fillMaxWidth()) { measurables, constraints ->
        val gap = BUTTON_SPACING.toPx()
        val width = constraints.maxWidth
        val count = measurables.size
        val gaps = gap * (count - 1).coerceAtLeast(0)
        val widest = measurables.maxOfOrNull { it.maxIntrinsicWidth(Constraints.Infinity) } ?: 0
        if (!stacked && count > 0 && constraints.hasBoundedWidth && widest * count + gaps <= width) {
            val column = (width - gaps) / count
            val edges = (0..count).map { (it * (column + gap)).roundToInt() }
            val placeables = measurables.mapIndexed { index, measurable ->
                measurable.measure(Constraints.fixedWidth(((index + 1) * column + index * gap).roundToInt() - edges[index]))
            }
            layout(width, placeables.maxOf { it.height }) {
                placeables.forEachIndexed { index, placeable -> placeable.place(edges[index], 0) }
            }
        } else {
            val across = if (constraints.hasBoundedWidth) width else measurables.maxOfOrNull { it.maxIntrinsicWidth(Constraints.Infinity) } ?: 0
            val placeables = measurables.map { it.measure(Constraints.fixedWidth(across)) }
            val spacing = gap.roundToInt()
            val height = placeables.sumOf { it.height } + spacing * (count - 1).coerceAtLeast(0)
            layout(across, height) {
                var y = 0
                for (placeable in placeables) {
                    placeable.place(0, y)
                    y += placeable.height + spacing
                }
            }
        }
    }
}

/**
 * Where the directions go (`mapsURL`): Google Maps' directions to the point's name and address, or its search for the
 * point's name where the carrier gives no address. Unlike a `geo:` URI, either opens in a maps app or else in the
 * browser.
 */
internal val PickupPoint.directionsUrl: String
    get() = if (address == null) {
        "https://www.google.com/maps/search/?api=1&query=${Uri.encode(query)}"
    } else {
        "https://www.google.com/maps/dir/?api=1&destination=${Uri.encode(query)}"
    }

/**
 * `carrierSaysNote` (B-S04): what the carrier says the parcel waits on, quoted under "What {carrier} says", 16 in from
 * the sides and 14 from the top and bottom of a stroke in the secondary grey at 30 % with 16-point corners. The info
 * symbol 17 points in the secondary grey, 12 beside the words: the title in semibold footnote, 3 above the quote in
 * footnote secondary. TalkBack reads it as one.
 */
@Composable
internal fun CarrierSaysNote(words: String, carrier: String, modifier: Modifier = Modifier) {
    val localizer = LocalLocalizer.current
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val secondary = colors.secondaryText
    Row(
        modifier
            .fillMaxWidth()
            .border(1.dp, colors.secondaryLabel.copy(alpha = colors.secondaryLabel.alpha * 0.3f), ContinuousRoundedShape(CARD_RADIUS))
            .padding(horizontal = 16.dp, vertical = 14.dp)
            .semantics(mergeDescendants = true) {},
        horizontalArrangement = Arrangement.spacedBy(12.dp),
        verticalAlignment = Alignment.Top,
    ) {
        PeekSymbol("info.circle", font = type.fixed(17f), tint = secondary)
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(3.dp)) {
            Text(
                localizer.text("link.carrierSays", mapOf("carrier" to carrier)),
                color = colors.label,
                style = type.style(IosTextStyle.Footnote, FontWeight.SemiBold).sfLines(),
            )
            Text("“$words”", color = secondary, style = type.footnote.sfLines())
        }
    }
}

/**
 * Who can give the parcel's carrier the right address ([deliveryRequestLine]), under what the card's flag says it waits for,
 * in the outline of [CarrierSaysNote]: the warning symbol beside the line in footnote and, on the reader's own parcel
 * ([owner]), the carrier's page to go on to in [tint] ([requestLink]). Counted once a day for each parcel and line as it
 * shows ([DeliveryRequestShown]), and as the page is opened, with who can answer as the reason.
 */
@Composable
internal fun DeliveryRequestNote(parcel: Parcel, owner: Boolean, tint: Color, action: (String, String?) -> Unit, modifier: Modifier = Modifier) {
    val now = LocalNow.current
    val request = parcel.openDeliveryRequest(now()) ?: return
    val localizer = LocalLocalizer.current
    val catalog = LocalCarrierIdentities.current?.catalog ?: return
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val who = request.who.rawValue
    LaunchedEffect(parcel.id, who) {
        if (DeliveryRequestShown.take(parcel.id, now(), line = who)) action(DeliveryRequestShown.action, who)
    }
    val link = if (owner) catalog.requestLink(request, LocalLanguage.current)?.takeIf { isWebAddress(it.url) } else null
    Row(
        modifier
            .fillMaxWidth()
            .border(1.dp, colors.secondaryLabel.copy(alpha = colors.secondaryLabel.alpha * 0.3f), ContinuousRoundedShape(CARD_RADIUS))
            // The link's own height leaves room below it.
            .padding(start = 16.dp, top = 14.dp, end = 16.dp, bottom = if (link == null) 14.dp else 4.dp),
        horizontalArrangement = Arrangement.spacedBy(12.dp),
        verticalAlignment = Alignment.Top,
    ) {
        PeekSymbol("exclamationmark.triangle", font = type.fixed(17f), tint = colors.secondaryText)
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Text(localizer.deliveryRequestLine(request, catalog), color = colors.label, style = type.footnote.sfLines())
            if (link != null) {
                QuietHelpLink(
                    localizer.text("link.help", mapOf("carrier" to link.name)), link.url, tint,
                    onHelp = { action("parcel-delivery-request-open", who) }, Modifier.testTag(REQUEST_LINK),
                )
            }
        }
    }
}

/**
 * The carrier's page to pay the parcel's import charges on ([paymentLink]), in [tint] under their line: counted once a day
 * for each parcel as it shows ([ImportChargesShown]), and as it is opened.
 */
@Composable
internal fun ImportChargesPayLink(parcelId: UUID, link: ParcelTrackingLink, tint: Color, action: (String) -> Unit) {
    val now = LocalNow.current
    LaunchedEffect(parcelId) {
        if (ImportChargesShown.take(parcelId, now())) action(ImportChargesShown.action)
    }
    QuietHelpLink(
        LocalLocalizer.current.text("detail.importChargesPay", mapOf("carrier" to link.name)), link.url, tint,
        onHelp = { action("parcel-import-charges-open") }, Modifier.testTag(PAY_LINK),
    )
}

/**
 * The shipment's facts (`shipmentFact`), 10 apart: each its label in caption2 secondary, 3 above its value in footnote,
 * and under the import charges the page to pay them ([payment]). An empty list still takes its place among the page's
 * parts, as the iPhone's empty stack does.
 */
@Composable
internal fun ShipmentFacts(facts: List<ShipmentFact>, modifier: Modifier = Modifier, payment: @Composable () -> Unit = {}) {
    val localizer = LocalLocalizer.current
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    Column(modifier, verticalArrangement = Arrangement.spacedBy(10.dp)) {
        for (fact in facts) {
            Column(verticalArrangement = Arrangement.spacedBy(3.dp)) {
                Text(localizer.text(fact.key), color = colors.secondaryText, style = type.caption2.sfLines())
                Text(fact.value, color = colors.label, style = type.footnote.sfLines())
                if (fact.key == "detail.importCharges") payment()
            }
        }
    }
}

/**
 * What the page says of the parcel's carrier after its facts, in footnote:
 *
 * - Where no carrier is asked, or Amazon no longer gives the history (B-ST06): why, in secondary ("add.autoSync",
 *   "add.linkSync", "add.amazonAccount", `trackingHintKey`, or "add.amazonHistoryExpired"), and 10 under it, in
 *   `ink`, a way to change the carrier where the parcel is the reader's to change (`editable`), unless Amazon wants
 *   an account or no longer has the history. Where Amazon wants an account, the guide to the number its carrier
 *   tracks instead (`amazonGuideUrl`), 44 tall at least, in `ink` with its arrow.
 * - Where the carrier picked by hand refuses the number and another one's news fills it (`servedElsewhere`): that only
 *   that one has news about it, in secondary, before anything else.
 * - While the site of its carrier is down for every parcel, or the carrier refuses every check of Peek's
 *   (`shownCarrierTrouble`): that, in secondary, and 44 tall at least, the carrier's page for the number in `ink` with
 *   its arrow, which `onCarrierPage` hears of, by the carrier's name. Nothing of the failed check then: it is no fault of
 *   the parcel's. A refusal is counted as shown ([RefusalCounted], `action`).
 * - Otherwise why the last check failed (B-ST07), in the warning colour: that the number looks like one of the carrier
 *   it names, where the parcel's carrier refused it and one other claims it, that Peek keeps trying the carrier a
 *   parcel with no scans waits for (`awaitedCarrier`), or else `trackingFailureMessage`. Then, each a part of the
 *   page's own, in `ink` where the parcel is the reader's: a way to update the details its carrier asked for and still
 *   needs, the switch to the carrier that claims the number (semibold, `onSwitch`, waiting while a change is saved,
 *   `working`), and the carrier's change for a refused number or one its carrier has not known for two days. For that
 *   one, Delete too where the page offers it (`onDelete`), waiting while a change is saved.
 *
 * Nothing for a check that lacked the house number the page asks for above ([asksHouseNumber], [guest] a parcel followed
 * without an account), nor for one whose phone digits the page says the carrier refused ([refusedPhoneDigits]).
 *
 * The carrier's changes open the editor (`onEditCarrier`), as "Update tracking details" does (`onUpdateDetails`), the
 * switch moves the parcel or opens it, and Delete asks first, as the ••• menu's does, TalkBack coming back to the button
 * that did.
 */
@Composable
internal fun TrackingNotes(
    parcel: Parcel,
    editable: Boolean,
    working: Boolean,
    ink: Color,
    onEditCarrier: (AccessibilityFocus) -> Unit,
    onSwitch: (CarrierId, AccessibilityFocus) -> Unit,
    onUpdateDetails: (AccessibilityFocus) -> Unit = onEditCarrier,
    onDelete: ((AccessibilityFocus) -> Unit)? = null,
    onCarrierPage: (CarrierTrouble, String) -> Unit = { _, _ -> },
    action: (String) -> Unit = {},
    amazonGuideUrl: String? = null,
    guest: Boolean = false,
) {
    val localizer = LocalLocalizer.current
    val language = LocalLanguage.current
    val identities = LocalCarrierIdentities.current ?: return
    val catalog = identities.catalog
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val active = parcel.activeTrackingCarrier
    val expired = parcel.amazonShippingHistoryExpired
    if (!catalog.tracksAutomatically(active) || expired) {
        Column(Modifier.testTag(PAGE_CARRIER_HINT), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Text(
                localizer.text(
                    if (expired) "add.amazonHistoryExpired" else catalog.trackingHintKey(active),
                    mapOf("carrier" to identities.displayName(active, language)),
                ),
                color = colors.secondaryText,
                style = type.footnote.sfLines(),
            )
            if (editable && !catalog.requiresAmazonAccount(active) && !expired) {
                NoteButton(localizer.text("detail.changeCarrier"), ink, action = onEditCarrier)
            }
            if (amazonGuideUrl != null && catalog.requiresAmazonAccount(active) && !expired) {
                OutageLink(localizer.text("add.amazonGuide"), amazonGuideUrl, ink, tag = PAGE_AMAZON_GUIDE) {}
            }
        }
        return
    }
    parcel.servedElsewhere?.let { served ->
        // The carrier picked by hand refuses the number; the one that tracked it before still has news of it.
        Text(
            localizer.text(
                "detail.pickedCarrierSilent",
                mapOf("picked" to identities.displayName(parcel.carrier, language), "carrier" to identities.displayName(served, language)),
            ),
            Modifier.testTag(PAGE_PICKED_CARRIER_SILENT),
            color = colors.secondaryText,
            style = type.footnote.sfLines(),
        )
    }
    parcel.shownCarrierTrouble?.let { trouble ->
        // The carrier's own site is down for every parcel, not this one's fault: its page shows the reader so. One that
        // refuses Peek's checks answers the reader there.
        val name = identities.displayName(trouble.carrier, language)
        RefusalCounted(parcel, trouble.refused, action)
        Text(
            localizer.troubleNote(trouble, name),
            Modifier.testTag(PAGE_CARRIER_OUTAGE),
            color = colors.secondaryText,
            style = type.footnote.sfLines(),
        )
        trouble.trackingUrl?.takeIf(::isWebAddress)?.let { url ->
            OutageLink(localizer.text("parcel.carrierOutageLink", mapOf("carrier" to name)), url, ink) { onCarrierPage(trouble, name) }
        }
        return
    }
    val error = parcel.syncError ?: return
    if (error == "carrier:input_required" && editable &&
        (parcel.asksHouseNumber(catalog, linked = guest) || (parcel.isActive && parcel.refusedPhoneDigits != null))
    ) return
    // A number the parcel's carrier refuses, whose shape and check digit name one other carrier: the warning names it.
    val claiming = if (error == "carrier:refused_number") catalog.claimingCarrier(parcel.trackingNumber, besides = parcel.carrier) else null
    // A carrier that could not be reached yet for a parcel with no scans: Peek keeps trying.
    val awaited = parcel.awaitedCarrier
    Text(
        claiming?.let { localizer.text("detail.refusedNumberLooksLike", mapOf("carrier" to identities.displayName(it, language))) }
            ?: awaited?.let { localizer.text("detail.waitingForCarrier", mapOf("carrier" to identities.displayName(it, language))) }
            ?: localizer.trackingFailureMessage(error, website = catalog.hasWebsite(active)),
        Modifier.testTag(PAGE_SYNC_ERROR),
        color = colors.warning,
        style = type.footnote.sfLines(),
    )
    if (editable && error in INPUT_ERRORS && active == parcel.carrier && catalog.requirements(parcel.carrier, parcel.trackingNumber).isNotEmpty()) {
        NoteButton(localizer.text("detail.updateTrackingDetails"), ink, action = onUpdateDetails)
    }
    if (editable && claiming != null) {
        NoteButton(
            localizer.text("detail.switchCarrier", mapOf("carrier" to identities.displayName(claiming, language))), ink,
            FontWeight.SemiBold, enabled = !working,
        ) { onSwitch(claiming, it) }
    }
    if (editable && error in CARRIER_ERRORS) NoteButton(localizer.text("detail.changeCarrier"), ink, action = onEditCarrier)
    if (onDelete != null && error in STOPPED_WAITING) {
        NoteButton(localizer.text("detail.delete"), ink, enabled = !working, action = onDelete)
    }
}

/**
 * A plain button of the page's notes: its words in footnote, in `tint`, as the iPhone's plain buttons dim while pressed.
 * Its `action` hears where TalkBack comes back to, the button itself.
 */
@Composable
private fun NoteButton(
    text: String,
    tint: Color,
    weight: FontWeight = FontWeight.Normal,
    enabled: Boolean = true,
    action: (AccessibilityFocus) -> Unit,
) {
    val focus = remember { AccessibilityFocus() }
    Text(
        text,
        Modifier
            .accessibilityFocus(focus)
            .button(interactionSource = null, indication = PlainPress, enabled = enabled, role = Role.Button) { action(focus) },
        color = tint,
        style = PeekTheme.type.style(IosTextStyle.Footnote, weight).sfLines(),
    )
}

/**
 * The carrier's page for the number while its site is down, as the iPhone's `Link`: its words in footnote and a small
 * arrow, in `tint`, 44 tall at least, a button to TalkBack as the carriers' pages under the number are.
 */
@Composable
private fun OutageLink(text: String, url: String, tint: Color, tag: String = PAGE_CARRIER_OUTAGE_LINK, onOpen: () -> Unit) {
    val uriHandler = LocalUriHandler.current
    val type = PeekTheme.type
    Row(
        Modifier
            .heightIn(min = BUTTON_HEIGHT)
            .testTag(tag)
            .button(interactionSource = null, indication = PlainPress, role = Role.Button) {
                onOpen()
                try {
                    uriHandler.openUri(url)
                } catch (_: IllegalArgumentException) {
                    // Where no app opens web pages, as Compose's handler says: nothing, as with the iPhone's link.
                }
            },
        horizontalArrangement = Arrangement.spacedBy(LABEL_SPACING),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Text(text, color = tint, style = type.footnote.sfLines())
        OutwardArrow(tint)
    }
}

/** A carrier's page the app may open: on the web, as the iPhone checks `url.scheme` before its `Link`. */
internal fun isWebAddress(url: String): Boolean = url.startsWith("https://") || url.startsWith("http://")

/** The errors whose details the parcel's carrier asked for. */
private val INPUT_ERRORS = listOf("carrier:input_required", "carrier:invalid_input")

/** Peek stopped waiting for the parcel's carrier to know its number, or to show it. */
private val STOPPED_WAITING = listOf("carrier:number_unknown", "carrier:tracking_withheld")

/** The numbers another carrier may know: one its carrier does not issue, or has not known or shown for two days. */
private val CARRIER_ERRORS = listOf("carrier:refused_number") + STOPPED_WAITING

private val CARD_RADIUS = 16.dp
private val BUTTON_RADIUS = 12.dp
private val BUTTON_HEIGHT = 44.dp
private val BUTTON_SPACING = 8.dp
private val LABEL_SPACING = 6.dp
private const val COPIED_DURATION = 2_000L

/**
 * The house number a carrier shows a parcel only with, asked for and given: counted by where (`add`, the parcel's `page`,
 * the carrier's `change`), never with the number itself.
 */
internal const val HOUSE_NUMBER_SHOWN = "house-number-shown"
internal const val HOUSE_NUMBER_GIVEN = "house-number-given"

/** The phone digits a parcel's carrier refused, as its page says so, and others given for them: counted, never the digits. */
internal const val DIGITS_REFUSED_SHOWN = "phone-digits-refused-shown"
internal const val DIGITS_REFUSED_GIVEN = "phone-digits-refused-given"

/**
 * The postcode with which DHL names where a parcel waits, asked for on its page and given, never the postcode itself.
 * Without an account they count among a lookup's postcode asks, by [PICKUP_POSTCODE_ASK].
 */
internal const val PICKUP_POSTCODE_SHOWN = "pickup-postcode-shown"
internal const val PICKUP_POSTCODE_GIVEN = "pickup-postcode-given"
internal const val PICKUP_POSTCODE_ASK = "pickup"

/**
 * Runs [count] as [what] shows for the parcel with [parcelId]: once for each, the window made again included, and for
 * another it shows after it.
 */
@Composable
internal fun ShownOnce(parcelId: UUID, what: String?, count: (String) -> Unit) {
    var counted by rememberSaveable(parcelId) { mutableStateOf<String?>(null) }
    LaunchedEffect(parcelId, what) {
        if (what != null && counted != what) {
            counted = what
            count(what)
        }
    }
}

/** The test tags of the page's notes, its pickup card and its buttons. */
const val PAGE_POSTCODE = "parcelPage.postcode"
const val PAGE_POSTCODE_MORE = "parcelPage.postcodeMore"
const val PAGE_PHONE_DIGITS_MORE = "parcelPage.phoneDigitsMore"
const val PAGE_PHONE_DIGITS_REFUSED = "parcelPage.phoneDigitsRefused"
const val PAGE_HOUSE_NUMBER = "parcelPage.houseNumber"
const val PAGE_PICKUP = "parcelPage.pickup"
const val PAGE_PICKUP_POINT = "parcelPage.pickupPoint"
const val PAGE_PICKUP_DIRECTIONS = "parcelPage.pickupDirections"
const val PAGE_PICKUP_COPY = "parcelPage.pickupCopy"
const val PAGE_CARRIER_SAYS = "parcelPage.carrierSays"
const val PAGE_REQUEST = "parcelPage.request"
const val REQUEST_LINK = "parcelRequest.link"
const val PAY_LINK = "importCharges.pay"
const val PAGE_FACTS = "parcelPage.facts"
const val PAGE_CARRIER_HINT = "parcelPage.carrierHint"
const val PAGE_SYNC_ERROR = "parcelPage.syncError"
const val PAGE_CARRIER_OUTAGE = "parcelPage.carrierOutage"
const val PAGE_PICKED_CARRIER_SILENT = "parcelPage.pickedCarrierSilent"
const val PAGE_DATE = "parcelPage.date"
const val PAGE_PASSED_ESTIMATE = "parcelPage.passedEstimate"
const val PAGE_COLLECT_BY = "parcelPage.collectBy"
const val PAGE_LONG_WAIT = "parcelPage.longWait"
const val PAGE_RETURN_REASON = "parcelPage.returnReason"
const val PAGE_ROUND_OVER = "parcelPage.roundOver"
const val PAGE_WRITTEN_AHEAD = "parcelPage.writtenAhead"
const val PAGE_CHECKS_STOPPED = "parcelPage.checksStopped"
const val PAGE_CARRIER_OUTAGE_LINK = "parcelPage.carrierOutageLink"
const val PAGE_AMAZON_GUIDE = "parcelPage.amazonGuide"
