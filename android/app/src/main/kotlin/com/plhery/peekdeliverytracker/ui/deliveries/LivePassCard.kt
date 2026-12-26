package com.plhery.peekdeliverytracker.ui.deliveries

import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.indication
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.requiredSize
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.wrapContentHeight
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.Stable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.focus.focusProperties
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.Layout
import androidx.compose.ui.layout.LayoutCoordinates
import androidx.compose.ui.layout.layout
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.isTraversalGroup
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.onClick
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Constraints
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.plhery.peekdeliverytracker.core.AppLanguage
import com.plhery.peekdeliverytracker.core.CarrierVisualIdentity
import com.plhery.peekdeliverytracker.core.Localizer
import com.plhery.peekdeliverytracker.core.NonTrackingShape
import com.plhery.peekdeliverytracker.core.ParcelAttention
import com.plhery.peekdeliverytracker.core.ParcelCheck
import com.plhery.peekdeliverytracker.core.Rect
import com.plhery.peekdeliverytracker.core.WorldAtlas
import com.plhery.peekdeliverytracker.core.activeTrackingCarrier
import com.plhery.peekdeliverytracker.core.allAlertsMuted
import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.CarrierInputSuggestedField
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.TrackingEvent
import com.plhery.peekdeliverytracker.core.askingScan
import com.plhery.peekdeliverytracker.core.attention
import com.plhery.peekdeliverytracker.core.badgeShop
import com.plhery.peekdeliverytracker.core.carrierAsk
import com.plhery.peekdeliverytracker.core.currentEvent
import com.plhery.peekdeliverytracker.core.currentStage
import com.plhery.peekdeliverytracker.core.deliveringCarrier
import com.plhery.peekdeliverytracker.core.deliveryLineKey
import com.plhery.peekdeliverytracker.core.displayedCarrier
import com.plhery.peekdeliverytracker.core.goesToPickupPoint
import com.plhery.peekdeliverytracker.core.hasMappedPlace
import com.plhery.peekdeliverytracker.core.heldReturn
import com.plhery.peekdeliverytracker.core.inputNeededPrompt
import com.plhery.peekdeliverytracker.core.inputSuggestedPrompt
import com.plhery.peekdeliverytracker.core.isActive
import com.plhery.peekdeliverytracker.core.isArchived
import com.plhery.peekdeliverytracker.core.isEmailMuted
import com.plhery.peekdeliverytracker.core.nonTrackingShape
import com.plhery.peekdeliverytracker.core.notScannedLine
import com.plhery.peekdeliverytracker.core.openDeliveryRequest
import com.plhery.peekdeliverytracker.core.openingLine
import com.plhery.peekdeliverytracker.core.postcodeAsk
import com.plhery.peekdeliverytracker.core.providerRefusedPostcode
import com.plhery.peekdeliverytracker.core.providerRequest
import com.plhery.peekdeliverytracker.core.reason
import com.plhery.peekdeliverytracker.core.refusedPhoneDigits
import com.plhery.peekdeliverytracker.core.refusedPostcode
import com.plhery.peekdeliverytracker.core.returnInProgress
import com.plhery.peekdeliverytracker.core.returnShop
import com.plhery.peekdeliverytracker.core.returnStart
import com.plhery.peekdeliverytracker.core.returningCarrier
import com.plhery.peekdeliverytracker.core.roundOver
import com.plhery.peekdeliverytracker.core.scheduledDelivery
import com.plhery.peekdeliverytracker.core.shopPageReason
import com.plhery.peekdeliverytracker.core.shopSays
import com.plhery.peekdeliverytracker.core.asksHouseNumber
import com.plhery.peekdeliverytracker.core.asksPickupPostcode
import com.plhery.peekdeliverytracker.core.showsMoreWithPhoneDigits
import com.plhery.peekdeliverytracker.core.showsMoreWithPostcode
import com.plhery.peekdeliverytracker.core.wasSentBack
import com.plhery.peekdeliverytracker.core.writtenAheadStep
import com.plhery.peekdeliverytracker.core.writtenDelivery
import com.plhery.peekdeliverytracker.ui.AccessibilityFocus
import com.plhery.peekdeliverytracker.ui.LocalLanguage
import com.plhery.peekdeliverytracker.ui.LocalLocalizer
import com.plhery.peekdeliverytracker.ui.LocalNow
import com.plhery.peekdeliverytracker.ui.LocalUse24HourTime
import com.plhery.peekdeliverytracker.ui.accessibilityFocus
import com.plhery.peekdeliverytracker.ui.draw.CarrierFleetMark
import com.plhery.peekdeliverytracker.ui.draw.carrierFleetMarkLeast
import com.plhery.peekdeliverytracker.ui.draw.ContinuousRoundedShape
import com.plhery.peekdeliverytracker.ui.draw.DeliveryPostageStamp
import com.plhery.peekdeliverytracker.ui.draw.UnevenContinuousRoundedShape
import com.plhery.peekdeliverytracker.ui.draw.litEdge
import com.plhery.peekdeliverytracker.ui.map.RouteEngraving
import com.plhery.peekdeliverytracker.ui.map.RouteEngravingMetrics
import com.plhery.peekdeliverytracker.ui.map.rememberParcelRoute
import com.plhery.peekdeliverytracker.ui.symbols.PeekSymbol
import com.plhery.peekdeliverytracker.ui.theme.CarrierIdentities
import com.plhery.peekdeliverytracker.ui.theme.IosTextStyle
import com.plhery.peekdeliverytracker.ui.theme.LocalCarrierIdentities
import com.plhery.peekdeliverytracker.ui.theme.Motion
import com.plhery.peekdeliverytracker.ui.theme.PeekTheme
import com.plhery.peekdeliverytracker.ui.theme.PressStyle
import com.plhery.peekdeliverytracker.ui.theme.button
import com.plhery.peekdeliverytracker.ui.theme.rememberHaptics
import com.plhery.peekdeliverytracker.ui.theme.sfLines
import com.plhery.peekdeliverytracker.ui.theme.shownCarrierIdentity
import kotlin.math.max

/**
 * The page's bell, where the parcel has one: it opens the parcel's alerts while the account's email is on
 * (`opensAlerts`, `bellOpensAlerts`, `open`, TalkBack coming back to the bell), and otherwise switches the parcel's
 * notifications (`mute`), then calls `saved`. Without `pushes`, the email is all its alerts are.
 */
@Stable
internal class PassBell(
    val opensAlerts: Boolean,
    val pushes: Boolean = true,
    val open: (AccessibilityFocus) -> Unit = {},
    val mute: (muted: Boolean, saved: () -> Unit) -> Unit,
)

/**
 * The card of `liveParcelPass` (B-S02), in the carrier's colours with 18-point corners and 18 in, its parts 16 apart:
 *
 * - The carrier the card shows (B-S72), and under it the carrier that delivers where
 *   another does, which a tap offers to change (B-G03) on a parcel that is the reader's to change; the pill naming the
 *   shop the parcel came from ([ShopBadge]) beside the first mark where the room before the buttons allows it, else
 *   under them. At the trailing end,
 *   44 square each at the default text size and 4 apart, so each has Android's 48 to tap ([HeaderButton]), the globe
 *   that opens the map (B-G02, where scans have places, once the route is drawn), the share button and the bell
 *   (B-S03), their symbols growing with the text and their buttons with them ([CardButtons]). At the accessibility
 *   sizes, and in a card too narrow for both, the marks take the line, and the buttons go under them ([PassHeader]).
 * - The route engraved behind the card's top, 176 tall, and 40 more under a second mark and 30 under a pill under the marks, once what it keeps clear of
 *   is laid out; under buttons on a line of their own it goes as much lower as that line adds. It fades in over 0.5 s
 *   once drawn (B-AN03, B-AN04), at once under Reduce Motion, and a tap on it opens the map. Decorative: the globe is
 *   TalkBack's way in.
 * - The carrier the app swapped from, one parcel under two numbers ([SameParcelNotice]) where `sameParcel` asks, and what
 *   the parcel's carrier needs (B-S73, B-S74) where it is the reader's to change. The name, which a tap renames (B-G01), beside the stamp; the sender and who delivers; the postcode the
 *   carrier refused or couldn't check (B-ST09), that the carrier shows more with one, or else with the last 4
 *   digits of a phone, and that it shows the parcel only with the house number of the delivery address; the status, the shop's word on where it stands apart from the carrier's ([shopSays]), and its date;
 *   that the sender still has it; what the carrier waits on; that the scans are made up (B-ST11); the journey's steps.
 *
 * `atlas` is null until it is read, `sample` is the made-up parcel nothing on can change or share, `readerLink`
 * someone else's parcel followed through its link, `frozen` a copy the service forgot, which has no link left to share
 * and no carrier left to change, `guest` a parcel followed without an account, whose link never says whether its lookup
 * had phone digits, `knowsPhoneDigits` false for such a parcel unless this phone noted that its lookup went without
 * any, `postcodeGiven` such a parcel whose lookup had a postcode, which its link never shows, and `working` a change
 * being saved, which the bell waits for.
 * `onMap` opens the map, TalkBack going back to the given element once it closes, `onEditCarrier` the carrier
 * editor, on the carrier a prompt names, TalkBack going back to the mark or the button that opened it, `onAddDetail`
 * the same editor from a button that asks for a postcode, phone digits or a house number, by its words' key, `onRename`
 * the rename alert, TalkBack going back to the name, `onShare` the share sheet, or the reader link's own share,
 * TalkBack going back to the share button, `onTrackSuggested` Add with the number a mistyped one's note suggests,
 * `sameParcel` the answers about one parcel under two numbers, `onPromptShown` counts a note counted as it shows,
 * `onPostcodeAskShown` the postcode a guest's page asks its owner for, by why ([postcodeAsk]), as the website counts it,
 * `onShopShown` the pill naming the parcel's shop by its carrier, by shop ([reason]), and `onShopStageShown` the line with
 * the shop's word, by shop ([shopPageReason]), and `onHouseNumberShown` the house number asked for.
 *
 * `peekAiDoubt`, Peek AI's doubt on the carrier's date as TalkBack hears it ("Peek AI: maybe after that day",
 * `parcelPeekAiDoubt`): its "?" after the date the pass gives, while the reader shows Peek AI.
 *
 * `check`, the check its opening brought forward: while it runs the status and its date shimmer ([checkSweep]), and
 * from 10 s "Still checking with DHL…" goes under the status, in the carrier's ink, which TalkBack skips. TalkBack
 * hears the check, its slowness or the carrier's silence on the status itself, as it changes.
 */
@Composable
internal fun LivePassCard(
    parcel: Parcel,
    atlas: WorldAtlas?,
    sample: Boolean,
    readerLink: Boolean,
    frozen: Boolean = false,
    bell: PassBell?,
    working: Boolean,
    guest: Boolean = false,
    knowsPhoneDigits: Boolean = !guest,
    postcodeGiven: Boolean = false,
    peekAiDoubt: String? = null,
    onMap: (AccessibilityFocus?) -> Unit,
    onEditCarrier: (initialCarrier: CarrierId?, focus: AccessibilityFocus?) -> Unit,
    onAddDetail: (asked: String, initialCarrier: CarrierId?, focus: AccessibilityFocus?) -> Unit =
        { _, carrier, focus -> onEditCarrier(carrier, focus) },
    onRename: (AccessibilityFocus?) -> Unit,
    onShare: (AccessibilityFocus?) -> Unit,
    modifier: Modifier = Modifier,
    onTrackSuggested: ((number: String) -> Unit)? = null,
    sameParcel: SameParcelAnswers? = null,
    onPromptShown: ((action: String) -> Unit)? = null,
    onPostcodeAskShown: ((reason: String) -> Unit)? = null,
    check: ParcelCheck = ParcelCheck.None,
    onShopShown: ((reason: String) -> Unit)? = null,
    onShopStageShown: ((reason: String) -> Unit)? = null,
    onHouseNumberShown: (() -> Unit)? = null,
) {
    val localizer = LocalLocalizer.current
    val language = LocalLanguage.current
    LocalUse24HourTime.current
    val identities = LocalCarrierIdentities.current ?: return
    val branding = shownCarrierIdentity(parcel, localizer, language) ?: return
    val now = LocalNow.current()
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val largeText = PeekTheme.dynamicTypeSize.isAccessibilitySize
    // Whether the top row is too narrow for the buttons beside the carrier's name, which it would break inside a word.
    var tight by remember { mutableStateOf(false) }
    val large = largeText || tight
    val markLeast = carrierFleetMarkLeast(branding)
    val reduceMotion = PeekTheme.reduceMotion
    val density = LocalDensity.current
    val ink = colors.resolve(branding.ink)
    val secondary = colors.secondaryText
    // Handed from one carrier to another, or about to be, the card carries both marks and says who delivers.
    val delivering = parcel.deliveringCarrier
    val delivery = remember(identities, delivering, language) { delivering?.let { identities.of(it, language) } }
    val deliveryLine = delivering?.let {
        localizer.text(parcel.deliveryLineKey, mapOf("carrier" to identities.displayName(it, language)))
    }
    val placed = parcel.hasMappedPlace
    val route = if (placed && atlas != null) rememberParcelRoute(parcel, atlas, language) else null
    // Someone else's parcel, followed through its link: the carrier is theirs to change. A copy the service forgot
    // asks nothing of its carrier, which nobody looks up any more.
    val editable = !sample && !readerLink && !frozen
    val frames = remember { PassFrames() }
    var headerHeight by remember { mutableFloatStateOf(0f) }
    var headerWidth by remember { mutableIntStateOf(0) }
    // The shop it came from, in a pill beside the first mark or under the marks; only under them does it take room.
    val shop = parcel.badgeShop
    val metrics = PassRouteMetrics.of(
        handover = delivery != null, largeText = large, headerHeight = headerHeight.toDouble(), shop = shop != null && !frames.badgeBeside,
    )
    // Where the buttons go under the marks, the pill and the second mark above it take their room.
    val hangs = !(large && shop != null)
    val hang = remember { PassHang() }
    val shopReason = shop?.reason
    if (shopReason != null && onShopShown != null) LaunchedEffect(parcel.id, shopReason) { onShopShown(shopReason) }
    // The shop's word on where it stands, before its carrier's first scan or once cancelled: none on a copy Peek no longer updates.
    val shopSays = if (frozen) null else localizer.shopSays(parcel)
    val shopStageReason = shopPageReason(shop).takeIf { shopSays != null }
    if (shopStageReason != null && onShopStageShown != null) LaunchedEffect(parcel.id, shopStageReason) { onShopStageShown(shopStageReason) }
    val globeFocus = remember { AccessibilityFocus() }
    val nameFocus = remember { AccessibilityFocus() }
    val marksFocus = remember { AccessibilityFocus() }
    val neededFocus = remember { AccessibilityFocus() }
    val shareFocus = remember { AccessibilityFocus() }
    val open by rememberUpdatedState { onMap(globeFocus) }
    val sizes = CardButtons(type.scaled(CardButtons.SYMBOL))

    // A map that keeps clear of the second mark and the buttons waits to know where they stand, rather than moving
    // once it does.
    val buttons = frames.buttons
    val mark = frames.deliveryMark
    val engraved = route?.takeIf {
        buttons != null && (delivery == null || mark != null) && (shop == null || frames.badge != null) && (!large || headerHeight > 0f)
    }

    Box(
        modifier
            .fillMaxWidth()
            .background(colors.resolve(branding.surface), ContinuousRoundedShape(CARD_RADIUS))
            .litEdge(ContinuousRoundedShape(CARD_RADIUS))
            .onGloballyPositioned {
                frames.card = it
                frames.measure(density)
            }
            .testTag(PAGE_PASS),
    ) {
        if (engraved != null && atlas != null) {
            Box(
                Modifier
                    .matchParentSize()
                    .wrapContentHeight(Alignment.Top, unbounded = true)
                    .fillMaxWidth()
                    .height(metrics.height.dp)
                    .clip(UnevenContinuousRoundedShape(topLeading = CARD_RADIUS, topTrailing = CARD_RADIUS))
                    .pointerInput(Unit) { detectTapGestures { open() } }
                    .testTag(PAGE_ROUTE),
            ) {
                // The title is written over the bottom of the map, so Pip stays above it.
                RouteEngraving(
                    atlas = atlas, route = engraved, stage = parcel.currentStage, returning = parcel.returnInProgress, identity = branding, language = language,
                    modifier = Modifier.fillMaxSize(), floor = metrics.floor, covered = frames.covered,
                    buttons = buttons, room = metrics.routeRoom, entrance = if (reduceMotion) null else Motion.easeOut(0.5),
                )
            }
        }
        Column(Modifier.fillMaxWidth().padding(CARD_PADDING), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            val tint = ink.copy(alpha = ink.alpha * 0.75f)
            val marks = @Composable {
                // Voice Access answers to the carrier names the marks show, which come first, as well as to what they do.
                val label = listOfNotNull(
                    listOfNotNull(branding.name, delivery?.name).joinToString(", "),
                    localizer.text("detail.changeCarrierFrom", mapOf("carrier" to branding.fullName)),
                    deliveryLine,
                ).joinToString(". ")
                val change = { onEditCarrier(null, marksFocus) }
                PassMarks(
                    branding, delivery, frames, change.takeIf { editable },
                    Modifier
                        .testTag(PAGE_MARKS)
                        .then(
                            if (!editable) {
                                Modifier
                            } else {
                                Modifier.accessibilityFocus(marksFocus).clearAndSetSemantics {
                                    contentDescription = label
                                    role = Role.Button
                                    onClick {
                                        change()
                                        true
                                    }
                                }
                            },
                        ),
                    shop = shop?.name,
                    spoken = shop?.let { localizer.text("parcel.fromShop", mapOf("shop" to it.name)) },
                    hangs = hangs,
                    hang = hang,
                    line = headerWidth,
                )
            }
            val buttonRow = @Composable {
                Row(
                    Modifier.onGloballyPositioned {
                        frames.buttonsNode = it
                        frames.measure(density)
                    },
                    horizontalArrangement = Arrangement.spacedBy(HEADER_TAP_ROOM * 2),
                ) {
                    if (placed) {
                        HeaderButton(localizer.text("map.open"), PAGE_GLOBE, enabled = route != null, Modifier.accessibilityFocus(globeFocus), open, sizes.button.dp, HEADER_TAP_ROOM) {
                            PeekSymbol("globe", font = type.fixed(sizes.globe), tint = tint)
                        }
                    }
                    if (!frozen && (readerLink || !sample)) {
                        HeaderButton(localizer.text("link.shareAria"), PAGE_SHARE, enabled = true, Modifier.accessibilityFocus(shareFocus), { onShare(shareFocus) }, sizes.button.dp, HEADER_TAP_ROOM) {
                            PeekSymbol("square.and.arrow.up", font = type.fixed(sizes.share), tint = tint)
                        }
                    }
                    if (bell != null) BellButton(parcel, bell, working, tint, localizer, sizes)
                }
            }
            val measured = Modifier.fillMaxWidth().onSizeChanged {
                headerHeight = it.height / density.density
                headerWidth = it.width
            }
            // Without the map under them, what hangs under the marks keeps 7 clear of what follows.
            val clear = if (placed || large) Modifier else Modifier.layout { measurable, constraints ->
                val row = measurable.measure(constraints)
                val reach = (row.height + hang.first) / 2 + hang.reach - row.height
                val extra = (reach + MARKS_SPACING.roundToPx() - 16.dp.roundToPx()).coerceAtLeast(0)
                layout(row.width, row.height + extra) { row.place(0, 0) }
            }
            PassHeader(largeText, markLeast, { if (tight != it) tight = it }, clear.then(measured), marks, buttonRow)
            // Room for the route engraved behind this part of the card.
            if (placed) Spacer(Modifier.height(metrics.spacer.dp))
            AutomaticCarrierNotice(parcel)
            // Counted once for each reason it asks on each parcel, as the website's PostcodeAsked.
            val ask = if (editable && guest) parcel.postcodeAsk else null
            ShownOnce(parcel.id, ask) { onPostcodeAskShown?.invoke(it) }
            if (editable && sameParcel != null) SameParcelNotice(parcel, sameParcel.suggested, ink, working, sameParcel.answer)
            val needed = parcel.carrierData?.routing?.providerInputNeeded
            if (editable && needed != null && !parcel.isArchived) {
                val refused = parcel.providerRefusedPostcode
                val asked = if (refused == null) "detail.inputNeededAction" else "detail.editPostcode"
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text(
                        localizer.providerRequest(needed.provider, refused),
                        color = colors.label,
                        style = type.footnote.sfLines(),
                    )
                    Text(
                        localizer.text(asked),
                        Modifier
                            .accessibilityFocus(neededFocus)
                            .button(interactionSource = null, indication = PlainPress, role = Role.Button) { onAddDetail(asked, null, neededFocus) },
                        color = colors.ink,
                        style = type.footnote.sfLines(),
                    )
                }
            }
            if (editable) {
                carrierPrompt(parcel, localizer, identities, language)?.let { prompt ->
                    // Counted once for each parcel it shows on, as ParcelDetailView's onAppear.
                    ShownOnce(parcel.id, prompt.shown) { onPromptShown?.invoke(it) }
                    CarrierPrompt(prompt, ink, onTrackSuggested) {
                        if (prompt.asked == null) onEditCarrier(prompt.carrier, it) else onAddDetail(prompt.asked, prompt.carrier, it)
                    }
                }
            }
            Row(horizontalArrangement = Arrangement.spacedBy(18.dp), verticalAlignment = Alignment.CenterVertically) {
                Box(Modifier.weight(1f)) {
                    // The name is tapped to change it, as the ••• menu's item does.
                    Text(
                        parcel.label.ifEmpty { localizer.text("common.parcel") },
                        Modifier
                            .testTag(PAGE_NAME)
                            .then(
                                if (sample) {
                                    Modifier
                                } else {
                                    Modifier.accessibilityFocus(nameFocus).button(
                                        interactionSource = null, indication = PlainPress, role = Role.Button,
                                        onClickLabel = localizer.text("detail.editTitle"),
                                    ) { onRename(nameFocus) }
                                },
                            ),
                        color = colors.label,
                        style = type.style(IosTextStyle.Title2, FontWeight.SemiBold).sfLines(),
                    )
                }
                DeliveryPostageStamp(parcel, branding, appeared = true, width = 50.dp)
            }
            val sender = parcel.carrierData?.senderName?.ifEmpty { null }
            if (sender != null || deliveryLine != null) {
                Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                    if (sender != null) {
                        Text(localizer.text("parcel.sender", mapOf("sender" to sender)), color = colors.secondaryText, style = type.caption.sfLines())
                    }
                    if (deliveryLine != null) Text(deliveryLine, color = colors.secondaryText, style = type.caption.sfLines())
                }
            }
            val active = identities.displayName(parcel.activeTrackingCarrier, language)
            // The postcode the parcel's carrier refused, or the DPD postcode it couldn't check.
            val postcode = parcel.refusedPostcode
                ?: if (parcel.carrierData?.dpdPostcodeVerified == false) parcel.dpdPostcode?.ifEmpty { null } else null
            if (postcode != null) {
                PostcodeNote(
                    localizer.text(
                        if (parcel.refusedPostcode == null) "detail.postcodeNotVerified" else "detail.postcodeRefused",
                        mapOf("carrier" to active, "postcode" to postcode),
                    ),
                    localizer.text("detail.editPostcode").takeIf { parcel.archivedAt == null && editable },
                    Modifier.testTag(PAGE_POSTCODE),
                ) { onAddDetail("detail.editPostcode", null, it) }
            }
            if (editable && parcel.asksPickupPostcode(identities.catalog)) {
                // Counted as the website counts it: among a lookup's postcode asks without an account.
                ShownOnce(parcel.id, PICKUP_POSTCODE_SHOWN) {
                    if (guest) onPostcodeAskShown?.invoke(PICKUP_POSTCODE_ASK) else onPromptShown?.invoke(it)
                }
                PostcodeNote(
                    localizer.text("detail.postcodeNamesPickup", mapOf("carrier" to identities.displayName(parcel.carrier, language))),
                    localizer.text("detail.inputNeededAction"),
                    Modifier.testTag(PAGE_POSTCODE_MORE),
                ) { onAddDetail("detail.inputNeededAction", null, it) }
            } else if (editable && parcel.showsMoreWithPostcode(identities.catalog, postcodeGiven)) {
                PostcodeNote(
                    localizer.text("detail.postcodeShowsMore", mapOf("carrier" to identities.displayName(parcel.carrier, language))),
                    localizer.text("detail.inputNeededAction"),
                    Modifier.testTag(PAGE_POSTCODE_MORE),
                ) { onAddDetail("detail.inputNeededAction", null, it) }
            } else if (editable && parcel.showsMoreWithPhoneDigits(identities.catalog, knowsInputs = knowsPhoneDigits, postcodeGiven)) {
                PostcodeNote(
                    localizer.text("detail.phoneDigitsShowsMore", mapOf("carrier" to identities.displayName(parcel.carrier, language))),
                    localizer.text("detail.phoneDigitsAction"),
                    Modifier.testTag(PAGE_PHONE_DIGITS_MORE),
                ) { onAddDetail("detail.phoneDigitsAction", null, it) }
            }
            // The phone digits its carrier refused, for its owner to check.
            val digits = if (editable && parcel.isActive) parcel.refusedPhoneDigits else null
            if (digits != null) {
                ShownOnce(parcel.id, DIGITS_REFUSED_SHOWN) { onPromptShown?.invoke(it) }
                PostcodeNote(
                    localizer.text("detail.phoneDigitsRefused", mapOf("carrier" to identities.displayName(parcel.carrier, language), "digits" to digits)),
                    localizer.text("detail.editPhoneDigits"),
                    Modifier.testTag(PAGE_PHONE_DIGITS_REFUSED),
                ) { onAddDetail("detail.editPhoneDigits", null, it) }
            }
            // Its carrier shows it only with the house number of the delivery address, which its owner can add.
            if (editable && parcel.asksHouseNumber(identities.catalog, linked = guest)) {
                ShownOnce(parcel.id, HOUSE_NUMBER_SHOWN) { onHouseNumberShown?.invoke() }
                PostcodeNote(
                    localizer.text("detail.houseNumberAsked", mapOf("carrier" to identities.displayName(parcel.carrier, language))),
                    localizer.text("detail.houseNumberAction"),
                    Modifier.testTag(PAGE_HOUSE_NUMBER),
                ) { onAddDetail("detail.houseNumberAction", null, it) }
            }
            // A carrier that wrote its route ahead: that it posts a schedule, and once Peek stopped checking the parcel
            // on its own, that too.
            val writtenAhead = if (frozen) null else localizer.writtenAheadText(parcel)
            val checksStopped = if (frozen) null else localizer.checksStoppedText(parcel)
            val writtenStep = if (frozen) null else parcel.writtenAheadStep
            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                val carrier = identities.displayName(parcel.displayedCarrier, language)
                val heard = checkLine(localizer, check, carrier)
                Text(
                    localizer.parcelStatus(parcel, now),
                    Modifier
                        .checkSweep(check.sweeping)
                        .then(
                            if (heard == null) Modifier else Modifier.semantics { liveRegion = LiveRegionMode.Polite; stateDescription = heard },
                        )
                        .testTag(PAGE_STATUS),
                    color = ink,
                    style = type.subheadline.sfLines(),
                )
                // The shop's word, muted under the carrier's: never one of its steps.
                shopSays?.let {
                    Text(it, Modifier.testTag(PAGE_SHOP_STAGE), color = secondary, style = type.caption.sfLines())
                }
                if (check == ParcelCheck.Slow) {
                    Text(
                        localizer.text("check.still", mapOf("carrier" to carrier)),
                        Modifier.testTag(PAGE_STILL_CHECKING).clearAndSetSemantics {},
                        color = ink,
                        style = type.caption.sfLines(),
                    )
                }
                // A round that is over, named in the status: that no delivery was recorded since, muted, instead of a passed day.
                val roundOver = parcel.roundOver(now)
                if (roundOver) {
                    Text(localizer.text("attention.noDeliveryYet"), Modifier.testTag(PAGE_ROUND_OVER), color = secondary, style = type.caption.sfLines())
                }
                // That the carrier posts a schedule, then that Peek stopped checking, muted.
                writtenAhead?.let {
                    Text(it, Modifier.testTag(PAGE_WRITTEN_AHEAD), color = secondary, style = type.caption.sfLines())
                }
                checksStopped?.let {
                    Text(it, Modifier.testTag(PAGE_CHECKS_STOPPED), color = secondary, style = type.caption.sfLines())
                }
                // An estimate says it is expected, as a bare day would read as the day the parcel came. A copy Peek no longer
                // updates says no estimate of its own, nor one that has passed (`parcelPageDate`). A date Peek AI doubts takes
                // its "?".
                val completion = localizer.parcelCompletionDate(parcel, now) ?: localizer.parcelReturningSince(parcel, now)
                val estimate = if (frozen) null else localizer.parcelDeliveryWindow(parcel, now)
                val date = completion ?: estimate?.let { localizer.text("detail.expected", mapOf("date" to it)) }
                if (date != null) {
                    val doubt = peekAiDoubt.takeIf { completion == null }
                    PeekAiDoubtedText(
                        date, doubt != null, ink, type.caption.sfLines(),
                        Modifier
                            .checkSweep(check.sweeping)
                            .testTag(PAGE_DATE)
                            .then(if (doubt == null) Modifier else Modifier.semantics { contentDescription = "$date, $doubt" }),
                    )
                } else if (!roundOver && !frozen) {
                    // A day the carrier expected that has passed: when it was, muted, for a week.
                    localizer.parcelPassedEstimate(parcel, now)?.let {
                        Text(it, Modifier.testTag(PAGE_PASSED_ESTIMATE), color = secondary, style = type.caption.sfLines())
                    }
                }
                // Why it goes or went back, by the scan that says so.
                localizer.parcelReturnReason(parcel, now)?.let {
                    Text(it, Modifier.checkSweep(check.sweeping).testTag(PAGE_RETURN_REASON), color = ink, style = type.caption.sfLines())
                }
                // One that waits at a pickup point: until when, where its carrier says.
                if (!frozen) {
                    localizer.parcelCollectBy(parcel, now)?.let {
                        Text(
                            it.openingLine(language.locale), Modifier.checkSweep(check.sweeping).testTag(PAGE_COLLECT_BY),
                            color = ink, style = type.caption.sfLines(),
                        )
                    }
                    // Or since when, after three weeks without a word from its carrier.
                    localizer.parcelLongWait(parcel, now)?.let {
                        Text(it, Modifier.checkSweep(check.sweeping).testTag(PAGE_LONG_WAIT), color = ink, style = type.caption.sfLines())
                    }
                }
            }
            val displayed = identities.displayName(parcel.displayedCarrier, language)
            // A label a day old or more: the sender still has the parcel, and the carrier can tell nothing until then, or at a
            // carrier that gets its parcels after a flight, it was announced there from the first day; unless the carrier wrote
            // the rest of its timeline ahead, whose line in the history says the rest are predictions.
            parcel.notScannedLine(now)?.takeIf { !parcel.isArchived && !frozen }?.let { line ->
                Text(
                    localizer.text(line.localizationKey, mapOf("carrier" to displayed)),
                    color = secondary,
                    style = type.caption.sfLines(),
                )
            }
            // A delivery its carrier writes on a schedule, or wrote in advance and its site now shows: those are estimates,
            // and the seller or the carrier is who to ask; only who to ask under the line that says the route is pre-written.
            if (parcel.scheduledDelivery) {
                EstimatesNote(parcel.displayedCarrier, color = secondary, style = type.caption.sfLines())
            }
            parcel.writtenAheadBy?.takeIf { !parcel.isArchived && !frozen && parcel.writtenDelivery }?.let { writer ->
                EstimatesNote(writer, color = secondary, style = type.caption.sfLines(), askOnly = writtenAhead != null)
            }
            // A return the carrier still scans on its way back stays returned, and Peek keeps following it. One in progress
            // sends the reader to the sender.
            if (!parcel.isArchived && !frozen && parcel.returnShop == null && (parcel.heldReturn || parcel.returnInProgress)) {
                Text(
                    localizer.text(
                        if (parcel.returnInProgress) "link.returning" else "parcel.returnUnderWay",
                        mapOf("carrier" to identities.displayName(parcel.returningCarrier, language)),
                    ),
                    color = secondary,
                    style = type.caption.sfLines(),
                )
            }
            parcel.waitsOnReaderFor?.takeIf { !parcel.isArchived }?.let {
                ParcelFlag(localizer.text(it.localizationKey), "exclamationmark.triangle")
            }
            if (parcel.attention(now) == ParcelAttention.Generated) {
                ParcelFlag(localizer.text("attention.generated"), "exclamationmark.triangle")
                Text(localizer.text("link.generated", mapOf("carrier" to displayed)), color = secondary, style = type.caption.sfLines())
            }
            JourneyRail(
                parcel.currentStage, ink.copy(alpha = ink.alpha * 0.45f), compact = true, written = writtenStep?.stage,
                returning = parcel.returnInProgress, sentBack = parcel.wasSentBack, toPoint = parcel.goesToPickupPoint,
            )
        }
    }
}

/**
 * The card's top row: the [buttons] sit a tap apart at its trailing end, which leaves a long carrier name its line in
 * the [marks], 8 before them. At the largest text sizes ([largeText]) the marks take the whole line and the buttons go
 * under it, and so they do where the row leaves the marks less than [least], which breaks no word of the name: [tight]
 * is told so as the row is measured.
 */
@Composable
private fun PassHeader(
    largeText: Boolean,
    least: Int,
    tight: (Boolean) -> Unit,
    modifier: Modifier,
    marks: @Composable () -> Unit,
    buttons: @Composable () -> Unit,
) {
    Layout(contents = listOf({ Box { marks() } }, { Box { buttons() } }), modifier) { (names, rows), constraints ->
        val loose = constraints.copy(minWidth = 0, minHeight = 0)
        val row = rows[0].measure(loose)
        val room = (constraints.maxWidth - row.width - 8.dp.roundToPx()).coerceAtLeast(0)
        val short = room < least
        tight(short)
        if (largeText || short) {
            val name = names[0].measure(loose)
            val top = name.height + 4.dp.roundToPx()
            layout(constraints.maxWidth, top + row.height) {
                name.placeRelative(0, 0)
                row.placeRelative(0, top)
            }
        } else {
            val name = names[0].measure(loose.copy(maxWidth = room))
            val height = maxOf(name.height, row.height)
            layout(constraints.maxWidth, height) {
                name.placeRelative(0, (height - name.height) / 2)
                row.placeRelative(constraints.maxWidth - row.width, (height - row.height) / 2)
            }
        }
    }
}

/**
 * The card's carrier mark and, where another carrier delivers, that carrier's under it, 7 apart: the first stays where
 * every card has it, and the second hangs below it at its own width, taking no room of the card's (the route below
 * starts lower instead). A tap on either `change`s the carrier, both dimming while either is pressed, as the iPhone's
 * button holds both; without `change` they take a tap all the same, rather than pass it to the map behind them.
 *
 * The pill naming the parcel's [shop] ([PageShopBadge]) goes 8 after the first mark, centred on it, where the room the
 * marks are given holds [badgeLeast]: its whole name, or a good part of a long one. Else it hangs under the marks, 7
 * apart, as wide as its name and the [line] (the card's width inside its padding, in pixels; 0 for the marks' room)
 * allow. TalkBack hears where the parcel came from ([spoken]). Where nothing may hang ([hangs] false: the buttons go
 * under the marks at the accessibility sizes) the second mark and the pill under them take their room. [hang] says how
 * far they reach below the first mark, and [PassFrames.badgeBeside] whether the pill is beside it.
 */
@Composable
internal fun PassMarks(
    branding: CarrierVisualIdentity,
    delivery: CarrierVisualIdentity?,
    frames: PassFrames,
    change: (() -> Unit)?,
    modifier: Modifier,
    shop: String? = null,
    spoken: String? = null,
    hangs: Boolean = true,
    hang: PassHang = remember { PassHang() },
    line: Int = 0,
) {
    val density = LocalDensity.current
    val press = remember { MutableInteractionSource() }
    val pressed = if (change != null) Modifier.indication(press, PlainPress) else Modifier

    // The second mark hangs past the first's bounds, where the marks' taps don't reach, so it takes its own: one more
    // way to the same button, which TalkBack and the keyboard reach once.
    fun taps(focusable: Boolean): Modifier = if (change != null) {
        Modifier.focusProperties { canFocus = focusable }.button(interactionSource = press, indication = null, onClick = change)
    } else {
        Modifier.pointerInput(Unit) { detectTapGestures { } }
    }
    val marks = @Composable {
        Layout(
            content = {
                CarrierFleetMark(branding, pressed)
                if (delivery != null) {
                    CarrierFleetMark(
                        delivery,
                        Modifier
                            .then(pressed)
                            .then(taps(false))
                            .onGloballyPositioned {
                                frames.markNode = it
                                frames.measure(density)
                            },
                    )
                    DisposableEffect(Unit) {
                        onDispose {
                            frames.markNode = null
                            frames.deliveryMark = null
                        }
                    }
                }
            },
            modifier = modifier.then(taps(true)),
        ) { measurables, constraints ->
            val first = measurables[0].measure(constraints.copy(minWidth = 0, minHeight = 0))
            val second = measurables.getOrNull(1)?.measure(Constraints())
            hang.first = first.height
            hang.firstWidth = first.width
            hang.below = second?.let { MARKS_SPACING.roundToPx() + it.height } ?: 0
            val height = if (hangs) first.height else first.height + hang.below
            layout(if (hangs) first.width else minOf(constraints.maxWidth, maxOf(first.width, second?.width ?: 0)), height) {
                first.place(0, 0)
                second?.place(0, first.height + MARKS_SPACING.roundToPx())
            }
        }
    }
    if (shop == null) {
        marks()
        hang.badge = 0
        return
    }
    val part = shopBadgePart()
    Layout(
        content = {
            marks()
            PageShopBadge(shop, spoken, frames)
        },
    ) { measurables, constraints ->
        val loose = constraints.copy(minWidth = 0, minHeight = 0)
        val placed = measurables[0].measure(loose)
        val start = hang.firstWidth + SHOP_BADGE_GAP.roundToPx()
        val room = constraints.maxWidth - start
        val beside = room >= badgeLeast(measurables[1], part)
        if (frames.badgeBeside != beside) frames.badgeBeside = beside
        if (beside) {
            val badge = measurables[1].measure(loose.copy(maxWidth = room))
            hang.badge = 0
            layout(maxOf(placed.width, start + badge.width), placed.height) {
                placed.place(0, 0)
                badge.place(start, (hang.first - badge.height) / 2)
            }
        } else {
            // Under the second mark where it hangs, else under the first.
            val top = hang.first + hang.below + MARKS_SPACING.roundToPx()
            val badge = measurables[1].measure(loose.copy(maxWidth = maxOf(constraints.maxWidth, line)))
            hang.badge = MARKS_SPACING.roundToPx() + badge.height
            layout(placed.width, if (hangs) placed.height else top + badge.height) {
                placed.place(0, 0)
                badge.place(0, top)
            }
        }
    }
}

/**
 * The pill naming the parcel's [shop] on its page or a link's ([ShopBadge]), which TalkBack hears as [spoken]. It takes
 * a tap rather than pass it to the map behind it, and tells [frames] where it stands, for the map to keep clear of it.
 */
@Composable
internal fun PageShopBadge(shop: String, spoken: String?, frames: PassFrames) {
    val density = LocalDensity.current
    ShopBadge(
        shop,
        Modifier
            .pointerInput(Unit) { detectTapGestures { } }
            .onGloballyPositioned {
                frames.badgeNode = it
                frames.measure(density)
            },
        tag = PAGE_SHOP_BADGE,
        spoken = spoken,
    )
    DisposableEffect(Unit) {
        onDispose {
            frames.badgeNode = null
            frames.badge = null
            frames.badgeBeside = false
        }
    }
}

/**
 * How far below the card's first carrier mark ([first] tall, [firstWidth] wide) what [PassMarks] hangs under it
 * reaches, in pixels: the second mark ([below]) and the pill naming the shop where it goes under them ([badge]), each
 * with the 7 above it. Written as the marks are measured, for the card's top row to keep clear of them in the same pass.
 */
internal class PassHang {
    var first = 0
    var firstWidth = 0
    var below = 0
    var badge = 0

    /** Everything that hangs, below the first mark. */
    val reach: Int get() = below + badge
}

/**
 * A button of the card's top row, drawn `side` square (44 by default), as the iPhone's plain buttons dim while pressed
 * or off. It is tapped `tapRoom` round what it draws: the pass card's buttons leave twice [HEADER_TAP_ROOM] between
 * them, so each has Android's 48 at the default size. The room is laid out: the room Android adds round a small button
 * gives way to the route drawn behind the card's top, which would open the map instead.
 */
@Composable
internal fun HeaderButton(
    label: String,
    tag: String,
    enabled: Boolean,
    modifier: Modifier,
    action: () -> Unit,
    side: Dp = HEADER_BUTTON,
    tapRoom: Dp = 0.dp,
    content: @Composable () -> Unit,
) {
    Box(Modifier.size(side), contentAlignment = Alignment.Center) {
        Box(
            modifier
                .requiredSize(side + tapRoom * 2)
                .testTag(tag)
                .button(interactionSource = null, indication = PlainPress, enabled = enabled, role = Role.Button, onClick = action)
                .plainDisabled(enabled)
                .semantics { contentDescription = label },
            contentAlignment = Alignment.Center,
        ) {
            content()
        }
    }
}

/**
 * The bell (B-S03, B-W01): it switches the parcel's notifications off or back on, then rings and gives the selection
 * tick (B-H01), and waits while a change is saved. While the account's email is on it opens the parcel's alerts
 * instead, struck out while every alert of the parcel is: its email, on a phone without pushes.
 */
@Composable
private fun BellButton(parcel: Parcel, bell: PassBell, working: Boolean, tint: Color, localizer: Localizer, sizes: CardButtons) {
    var rings by remember { mutableIntStateOf(0) }
    val haptics = rememberHaptics()
    val focus = remember { AccessibilityFocus() }
    val label = localizer.text(
        if (bell.opensAlerts) "email.parcel.open" else if (parcel.notificationsMuted) "detail.unmute" else "detail.mute",
    )
    HeaderButton(label, PAGE_BELL, enabled = !working, Modifier.accessibilityFocus(focus), {
        if (bell.opensAlerts) {
            bell.open(focus)
            return@HeaderButton
        }
        bell.mute(!parcel.notificationsMuted) {
            rings++
            haptics.selection()
        }
    }, sizes.button.dp, HEADER_TAP_ROOM) {
        val struck = when {
            !bell.opensAlerts -> parcel.notificationsMuted
            bell.pushes -> parcel.allAlertsMuted
            else -> parcel.isEmailMuted
        }
        ParcelNotificationBell(struck, rings, tint, side = sizes.bell.dp)
    }
}

/**
 * What the page asks of the parcel's carrier, the words of the button that answers it, if it has one, and the carrier
 * the editor that button opens starts on, where it names one.
 */
internal class CarrierPromptCopy(
    val text: String,
    val action: String?,
    val carrier: CarrierId? = null,
    /** The key of [action] where it asks for a detail, a postcode or phone digits, rather than for the carrier. */
    val asked: String? = null,
    /** The number a mistyped one's note suggests, and the button that adds it. */
    val suggestion: Pair<String, String>? = null,
    /** The action counted as the note shows, never with the number: a shop's order number's, by shop, or the Shein package number's. */
    val shown: String? = null,
)

/**
 * The first of what the page asks of the parcel's carrier: the delivery postcode its carrier, or the one its number
 * points to, needs (`inputNeededPrompt`), or the postcode or the last 4 digits of a phone the one its number points to
 * would like (`inputSuggestedPrompt`), the button opening the editor on that carrier with its field, unless the page
 * asks who delivers it ([com.plhery.peekdeliverytracker.core.carrierAsk]); then that the number looks like a shop's order
 * number, may be mistyped or is too short (B-S74). Null when it asks nothing.
 */
internal fun carrierPrompt(
    parcel: Parcel,
    localizer: Localizer,
    identities: CarrierIdentities,
    language: AppLanguage,
): CarrierPromptCopy? {
    fun named(key: String, carrier: CarrierId) =
        localizer.text(key, mapOf("carrier" to identities.displayName(carrier, language)))
    fun asking(key: String, carrier: CarrierId, asked: String = "detail.inputNeededAction") =
        CarrierPromptCopy(named(key, carrier), localizer.text(asked), carrier, asked)
    parcel.inputNeededPrompt?.let {
        return asking(if (it.carrier == parcel.carrier) "detail.carrierInputNeeded" else "detail.inputNeeded", it.carrier)
    }
    parcel.inputSuggestedPrompt?.takeIf { parcel.carrierAsk == null }?.let {
        if (it.field == CarrierInputSuggestedField.PhoneDigits) {
            return asking("detail.phoneDigitsSuggested", it.carrier, "detail.phoneDigitsAction")
        }
        return asking("detail.inputSuggested", it.carrier)
    }
    val shape = parcel.nonTrackingShape ?: return null
    val suggestion = (shape as? NonTrackingShape.Mistyped)?.suggestion
    val text = when (shape) {
        is NonTrackingShape.Order -> NonTrackingShape.orderNote(shape.shop, localizer, language)
        NonTrackingShape.SheinPackage -> localizer.text("link.notTracking.sheinPackage")
        NonTrackingShape.OrderReference -> localizer.text("link.notTracking.orderReference")
        NonTrackingShape.Container -> localizer.text("link.notTracking.container")
        is NonTrackingShape.Mistyped -> localizer.text(
            shape.noteKey,
            mapOf("carrier" to identities.displayName(shape.carrier, language)) + listOfNotNull(suggestion?.let { "number" to it }),
        )
        NonTrackingShape.Short -> localizer.text("link.notTracking.short")
    }
    return CarrierPromptCopy(
        text, localizer.text("link.chooseCarrier"),
        suggestion = suggestion?.let { it to localizer.text("link.notTracking.trackSuggested", mapOf("number" to it)) },
        shown = when (shape) {
            is NonTrackingShape.Order -> "parcel-order-hint-${shape.shop}"
            NonTrackingShape.SheinPackage -> "parcel-shein-package-hint"
            NonTrackingShape.OrderReference -> "parcel-order-reference-hint"
            else -> null
        },
    )
}

/**
 * What the page asks of the parcel's carrier in footnote, in the card's ink, and the button that answers it, semibold
 * and 44 tall, which gives under the finger and opens the carrier editor (`action`), TalkBack coming back to it. A
 * number the note suggests has its own such button before it, which opens Add with it (`trackSuggested`).
 */
@Composable
private fun CarrierPrompt(
    prompt: CarrierPromptCopy,
    tint: Color,
    trackSuggested: ((String) -> Unit)?,
    action: (AccessibilityFocus) -> Unit,
) {
    val type = PeekTheme.type
    val focus = remember { AccessibilityFocus() }
    Column(Modifier.testTag(PAGE_PROMPT).semantics { isTraversalGroup = true }, verticalArrangement = Arrangement.spacedBy(2.dp)) {
        Text(prompt.text, color = tint, style = type.footnote.sfLines())
        val suggestion = prompt.suggestion
        if (suggestion != null && trackSuggested != null) {
            Box(
                Modifier
                    .heightIn(min = HEADER_BUTTON)
                    .button(interactionSource = null, indication = PressStyle.Tactile, role = Role.Button) { trackSuggested(suggestion.first) },
                contentAlignment = Alignment.CenterStart,
            ) {
                Text(suggestion.second, color = tint, style = type.style(IosTextStyle.Footnote, FontWeight.SemiBold).sfLines())
            }
        }
        if (prompt.action != null) {
            Box(
                Modifier
                    .heightIn(min = HEADER_BUTTON)
                    .accessibilityFocus(focus)
                    .button(interactionSource = null, indication = PressStyle.Tactile, role = Role.Button) { action(focus) },
                contentAlignment = Alignment.CenterStart,
            ) {
                Text(prompt.action, color = tint, style = type.style(IosTextStyle.Footnote, FontWeight.SemiBold).sfLines())
            }
        }
    }
}

/**
 * What a postcode note says, in caption secondary, and under it, 4 apart, the button that opens the carrier editor
 * (`action`) in caption semibold, as the iPhone's plain buttons dim while pressed, where it has one, TalkBack coming
 * back to it.
 */
@Composable
private fun PostcodeNote(text: String, button: String?, modifier: Modifier, action: (AccessibilityFocus) -> Unit) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val focus = remember { AccessibilityFocus() }
    Column(modifier, verticalArrangement = Arrangement.spacedBy(4.dp)) {
        Text(text, color = colors.secondaryText, style = type.caption.sfLines())
        if (button != null) {
            Text(
                button,
                Modifier
                    .accessibilityFocus(focus)
                    .button(interactionSource = null, indication = PlainPress, role = Role.Button) { action(focus) },
                color = colors.ink,
                style = type.style(IosTextStyle.Caption, FontWeight.SemiBold).sfLines(),
            )
        }
    }
}

/**
 * The scan whose words the page quotes: on a return in progress, the one that started it, which says why; while the carrier
 * waits for the right address, the one that asks ([askingScan]); else the newest, while the carrier waits on the reader for
 * something else ([waitsOnReaderFor]). None for an archived parcel. Where the parcel has scans of more than one carrier, it
 * names whose words they are ([TrackingEvent.carrier]).
 */
internal fun carrierSays(parcel: Parcel): TrackingEvent? = when {
    parcel.isArchived -> null
    parcel.returnInProgress -> parcel.returnStart
    else -> parcel.openDeliveryRequest()?.let(parcel::askingScan) ?: parcel.currentEvent?.takeIf { parcel.waitsOnReaderFor != null }
}

/**
 * Where the card's buttons and the delivering carrier's mark stand on it, in points from its top leading corner, which
 * its map keeps clear of (`buttonRow`, `deliveryMark`): null until laid out.
 */
@Stable
internal class PassFrames {
    var card: LayoutCoordinates? = null
    var buttonsNode: LayoutCoordinates? = null
    var markNode: LayoutCoordinates? = null
    var badgeNode: LayoutCoordinates? = null
    var buttons: Rect? by mutableStateOf(null)
    var deliveryMark: Rect? by mutableStateOf(null)

    /** The pill naming the parcel's shop, beside the first mark or under the marks ([PassMarks]). */
    var badge: Rect? by mutableStateOf(null)

    /** Whether the pill stands beside the first mark, where it takes none of the map's room. */
    var badgeBeside: Boolean by mutableStateOf(false)

    /** What the map keeps clear of by the marks: the second mark, the pill, or both together. */
    val covered: Rect?
        get() {
            val mark = deliveryMark
            val badge = badge
            if (mark == null || badge == null) return mark ?: badge
            val left = minOf(mark.x, badge.x)
            val top = minOf(mark.y, badge.y)
            return Rect(left, top, maxOf(mark.x + mark.width, badge.x + badge.width) - left, maxOf(mark.y + mark.height, badge.y + badge.height) - top)
        }

    fun measure(density: Density) {
        val card = card?.takeIf { it.isAttached } ?: return
        buttons = buttonsNode?.takeIf { it.isAttached }?.let { frame(card, it, density) }
        deliveryMark = markNode?.takeIf { it.isAttached }?.let { frame(card, it, density) }
        badge = badgeNode?.takeIf { it.isAttached }?.let { frame(card, it, density) }
    }

    private fun frame(card: LayoutCoordinates, node: LayoutCoordinates, density: Density): Rect {
        val box = card.localBoundingBoxOf(node, clipBounds = false)
        val scale = density.density.toDouble()
        return Rect(box.left / scale, box.top / scale, box.width / scale, box.height / scale)
    }
}

/**
 * The card's globe, share and bell, in points (`@ScaledMetric(relativeTo: .body) var cardSymbol = 17`): the globe's
 * symbol [globe] grows with the body's size from 17 at Large, the share's and the bell's drawing keep their 16 and 18 to
 * it, and each button is the globe's symbol and 27 more, so the room around each stays as it grows.
 */
internal data class CardButtons(val globe: Float) {
    val share: Float get() = globe * 16 / SYMBOL
    val bell: Float get() = globe * 18 / SYMBOL
    val button: Float get() = globe + 27

    companion object {
        /** The globe's size at Large. */
        const val SYMBOL = 17f
    }
}

/**
 * The heights of the route behind the card's top, in points. A second carrier's mark adds `room`
 * ([RouteEngravingMetrics.HANDOVER_ROOM]), and so does the pill naming the shop where it goes under the marks
 * (`shop`, [RouteEngravingMetrics.SHOP_ROOM]), which hang under the top row; a pill beside the first mark adds none. At the accessibility sizes the buttons' line under the marks, and the marks' own
 * lines, push the map down by as much as they add to the 44 of the top row (`lower`) in place of `room`: the map is
 * that much taller, Pip's floor that much lower, the space left for the map under the top row grows by `room`, and the
 * route starts `room + lower` lower.
 */
internal data class PassRouteMetrics(val room: Double, val lower: Double) {
    val height: Double get() = 176 + room + lower
    val floor: Double get() = 160 + room + lower
    val spacer: Double get() = 68 + room
    val routeRoom: Double get() = room + lower

    companion object {
        fun of(handover: Boolean, largeText: Boolean, headerHeight: Double, shop: Boolean = false): PassRouteMetrics = PassRouteMetrics(
            room = (if (handover && !(largeText && shop)) RouteEngravingMetrics.HANDOVER_ROOM else 0.0) +
                (if (shop && !largeText) RouteEngravingMetrics.SHOP_ROOM else 0.0),
            lower = if (largeText) max(0.0, headerHeight - 44) else 0.0,
        )
    }
}

private val CARD_RADIUS = 18.dp
private val CARD_PADDING = 18.dp
internal val HEADER_BUTTON = 44.dp

/** What the pass card's buttons are tapped round what they draw: half the room between two, which makes a 44 one 48. */
internal val HEADER_TAP_ROOM = 2.dp
internal val MARKS_SPACING = 7.dp
