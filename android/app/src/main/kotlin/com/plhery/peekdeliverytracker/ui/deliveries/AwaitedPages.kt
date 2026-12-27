package com.plhery.peekdeliverytracker.ui.deliveries

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.layout.wrapContentWidth
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.text.input.InputTransformation
import androidx.compose.foundation.text.input.TextFieldLineLimits
import androidx.compose.foundation.text.input.TextFieldState
import androidx.compose.foundation.text.input.maxLength
import androidx.compose.foundation.text.input.setTextAndPlaceCursorAtEnd
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.lerp
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalUriHandler
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.isTraversalGroup
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.plhery.peekdeliverytracker.core.AuthenticationState
import com.plhery.peekdeliverytracker.core.CarrierCatalog
import com.plhery.peekdeliverytracker.core.DateParser
import com.plhery.peekdeliverytracker.core.ExperimentalPalette
import com.plhery.peekdeliverytracker.core.ParcelAddition
import com.plhery.peekdeliverytracker.core.ParcelLookupCountry
import com.plhery.peekdeliverytracker.core.ShopShown
import com.plhery.peekdeliverytracker.core.ShopWaitsOwner
import com.plhery.peekdeliverytracker.core.api.ParcelOrder
import com.plhery.peekdeliverytracker.core.api.ShopWait
import com.plhery.peekdeliverytracker.core.api.TrackingStage
import com.plhery.peekdeliverytracker.core.isArchived
import com.plhery.peekdeliverytracker.core.isExpired
import com.plhery.peekdeliverytracker.core.orderStatus
import com.plhery.peekdeliverytracker.core.orderedDay
import com.plhery.peekdeliverytracker.core.orders
import com.plhery.peekdeliverytracker.core.ordersOwner
import com.plhery.peekdeliverytracker.core.shopLinkQuery
import com.plhery.peekdeliverytracker.core.shopPageReason
import com.plhery.peekdeliverytracker.core.trackedStage
import com.plhery.peekdeliverytracker.core.waits
import com.plhery.peekdeliverytracker.core.words
import com.plhery.peekdeliverytracker.platform.Device
import com.plhery.peekdeliverytracker.ui.AccessibilityFocus
import com.plhery.peekdeliverytracker.ui.LocalLocalizer
import com.plhery.peekdeliverytracker.ui.LocalNow
import com.plhery.peekdeliverytracker.ui.accessibilityFocus
import com.plhery.peekdeliverytracker.ui.draw.CarrierFleetMark
import com.plhery.peekdeliverytracker.ui.draw.ContinuousRoundedShape
import com.plhery.peekdeliverytracker.ui.draw.litEdge
import com.plhery.peekdeliverytracker.ui.symbols.PeekSymbol
import com.plhery.peekdeliverytracker.ui.theme.FontDesign
import com.plhery.peekdeliverytracker.ui.theme.IosTextStyle
import com.plhery.peekdeliverytracker.ui.theme.LocalCarrierIdentities
import com.plhery.peekdeliverytracker.ui.theme.MinimumScale
import com.plhery.peekdeliverytracker.ui.theme.PeekTheme
import com.plhery.peekdeliverytracker.ui.theme.button
import com.plhery.peekdeliverytracker.ui.theme.oneLine
import com.plhery.peekdeliverytracker.ui.theme.sfLines
import java.util.UUID

/** What a page that is not a parcel's shows: an order without a number yet, or a shop's wait. */
internal sealed interface AwaitedPage {
    val id: UUID

    data class Order(val order: ParcelOrder) : AwaitedPage {
        override val id: UUID get() = order.id
    }

    data class Wait(val wait: ShopWait) : AwaitedPage {
        override val id: UUID get() = wait.id
    }
}

/**
 * The order or the shop wait the page with [id] shows, as the list has it now; none where [id] is a parcel's. Once
 * shown, a page keeps what it last showed while it leaves (removed, or turned into a parcel), rather than flash "Parcel
 * not found" on its way back into the list.
 */
@Composable
internal fun rememberAwaited(state: DeliveriesState, id: UUID?): AwaitedPage? {
    if (id == null) return null
    val orders by state.source.parcelOrders.shownFlow.collectAsState()
    val waits by state.source.shopWaits.shownFlow.collectAsState()
    val session by state.source.session.collectAsState()
    val now = orders.orders(session.ordersOwner).firstOrNull { it.id == id }?.let(AwaitedPage::Order)
        ?: waits.waits(ShopWaitsOwner.of(session)).firstOrNull { it.id == id }?.let(AwaitedPage::Wait)
    val held = remember(id) { arrayOfNulls<AwaitedPage>(1) }
    if (now != null) held[0] = now
    // Only while the page is on its way out: one still shown whose order went elsewhere says it is gone.
    return now ?: held[0]?.takeIf { state.navigator.navigation.shown != id }
}

/** Whether Add on an order's page adds its number at once, or opens the Add sheet with what was typed. */
internal object OrderNumber {
    /**
     * The number [text] holds where the Add sheet would save it as it stands, nothing left to choose or to give: one
     * number, which a rule names its carrier with certainty, whose check digit adds up, that the carrier needs nothing
     * more for, and not an Amazon number, a pickup code, a placeholder or a shop's link. Otherwise none: the sheet opens.
     */
    fun direct(text: String, catalog: CarrierCatalog, demo: Boolean, region: String?, lookupCountry: String?): ParcelAddition? {
        if (text.isBlank()) return null
        val addition = AddForm.start(text, catalog, country = lookupCountry).addition(demo, catalog, region, lookupCountry)
        return addition.takeIf {
            it.canSave && it.several.isEmpty() && it.typo == null && it.shopLinkQuery == null && it.requirements.isEmpty() &&
                it.numberCarrier != null && !it.amazonNumber && it.order == null
        }
    }
}

/** An order's name is 1 to 80 characters, as the web's and the server's. */
internal const val ORDER_NAME_LENGTH = 80

/** An order's note is text alone, up to 1000 characters. */
internal const val ORDER_NOTE_LENGTH = 1000

/**
 * An order's or a shop wait's page, on the parcel page's frame and from its parts: the paper, in one column, holding the
 * hero card, then the order's number field, its note and when it was added, or the wait's Stop waiting.
 */
@Composable
internal fun AwaitedPageScroll(state: DeliveriesState, page: AwaitedPage, pageId: UUID, margins: PageMargins) {
    Box(Modifier.fillMaxSize()) {
        Column(
            Modifier
                .fillMaxSize()
                .verticalScroll(rememberScrollState())
                .padding(start = margins.start, top = margins.top + PAGE_TOP, end = margins.end, bottom = margins.bottom + PAGE_BOTTOM)
                .fillMaxWidth()
                .wrapContentWidth()
                .widthIn(max = SINGLE_COLUMN_WIDTH)
                .padding(horizontal = PAGE_SIDE)
                .testTag(PAGE_CONTENT),
            verticalArrangement = Arrangement.spacedBy(PAGE_SPACING),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            Column(
                Modifier
                    .testTag(PAGE_SINGLE_COLUMN)
                    .fillMaxWidth()
                    .background(PeekTheme.colors.paper, ContinuousRoundedShape(PAPER_RADIUS))
                    .padding(PAPER_PADDING)
                    .semantics { isTraversalGroup = true },
                verticalArrangement = Arrangement.spacedBy(PASS_SPACING),
            ) {
                when (page) {
                    is AwaitedPage.Order -> OrderPageParts(state, page.order, pageId)
                    is AwaitedPage.Wait -> WaitPageParts(state, page.wait, pageId)
                }
            }
        }
    }
}

/**
 * The page's hero card, as a parcel's pass is drawn (18-point corners, 18 in, 16 apart) in [identity]'s colours: the
 * [mark], the [name] in Title2, pressed to rename where [onRename] is given, the [sender], the [status] in the ink with
 * [detail] soft under it, and the progress track up to [stage], every step empty without one. No bell, share, map or
 * refresh.
 */
@Composable
private fun AwaitedHero(
    identity: com.plhery.peekdeliverytracker.core.CarrierVisualIdentity,
    mark: @Composable () -> Unit,
    name: String,
    status: String,
    sender: String? = null,
    detail: String? = null,
    stage: TrackingStage? = null,
    onRename: ((AccessibilityFocus) -> Unit)? = null,
) {
    val localizer = LocalLocalizer.current
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val ink = colors.resolve(identity.ink)
    val nameFocus = remember { AccessibilityFocus() }
    Column(
        Modifier
            .fillMaxWidth()
            .background(colors.resolve(identity.surface), ContinuousRoundedShape(HERO_RADIUS))
            .litEdge(ContinuousRoundedShape(HERO_RADIUS))
            .padding(HERO_PADDING)
            .testTag(PAGE_PASS),
        verticalArrangement = Arrangement.spacedBy(16.dp),
    ) {
        mark()
        Text(
            name,
            Modifier
                .testTag(PAGE_NAME)
                .then(
                    if (onRename == null) {
                        Modifier
                    } else {
                        Modifier.accessibilityFocus(nameFocus).button(
                            interactionSource = null, indication = PlainPress, role = Role.Button,
                            onClickLabel = localizer.text("order.rename"),
                        ) { onRename(nameFocus) }
                    },
                ),
            color = colors.label,
            style = type.style(IosTextStyle.Title2, FontWeight.SemiBold).sfLines(),
        )
        if (sender != null) {
            Text(localizer.text("parcel.sender", mapOf("sender" to sender)), color = colors.secondaryText, style = type.caption.sfLines())
        }
        Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
            Text(status, color = ink, style = type.subheadline.sfLines())
            if (detail != null) Text(detail, color = colors.secondaryText, style = type.caption.sfLines())
        }
        JourneyRail(stage, ink.copy(alpha = ink.alpha * 0.45f), compact = true, empty = stage == null)
    }
}

/**
 * An order's page: its hero card in its card's colours, with its mark and status ([OrderCard]), the name pressed to
 * rename, and the track as far as its shop has it ([trackedStage]), the number's field where a parcel shows its number
 * ([OrderNumberField]), a line, the note ([OrderNoteCard]) and, at the foot, the day it was ordered and when it was
 * added. What is being typed for the number and the note outlasts the page ([OrderDrafts]).
 */
@Composable
private fun OrderPageParts(state: DeliveriesState, order: ParcelOrder, pageId: UUID) {
    val localizer = LocalLocalizer.current
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val identity = orderIdentity(order, localizer.text("order.mark"))
    val draft = remember(pageId) { state.source.orderDrafts.of(pageId) }
    AwaitedHero(
        identity,
        mark = { OrderMark(order, identity) },
        name = order.label.ifEmpty { localizer.text("common.parcel") },
        status = localizer.orderStatus(order),
        stage = order.trackedStage,
        onRename = { focus -> state.renameOrderOnPage(pageId, focus) },
    )
    OrderNumberField(state, draft.number, pageId)
    Box(Modifier.fillMaxWidth().height(1.dp / LocalDensity.current.density).background(colors.divider))
    OrderNoteCard(state, order, draft, pageId)
    val now = LocalNow.current()
    localizer.orderedDay(order, now)?.let { day ->
        Text(
            localizer.text("order.orderedOn", mapOf("date" to day)),
            Modifier.padding(horizontal = 2.dp).testTag(ORDER_PAGE_ORDERED),
            color = colors.secondaryText,
            style = type.style(IosTextStyle.Caption, FontWeight.Medium).sfLines(),
        )
    }
    val added = DateParser.date(order.createdAt)?.let { localizer.shortDate(it, now) }
    if (added != null) {
        Text(
            localizer.text("order.added", mapOf("date" to added)),
            Modifier.padding(horizontal = 2.dp).testTag(ORDER_PAGE_ADDED),
            color = colors.secondaryText,
            style = type.style(IosTextStyle.Caption, FontWeight.Medium).sfLines(),
        )
    }
}

/**
 * "Tracking number" and its field: pale yellow with a soft ochre edge, the placeholder "Paste it when the shop sends it",
 * what is typed in the monospaced face, and at its end one yellow button: Paste while empty, Add once it holds text.
 * Return does what Add does ([DeliveriesState.addOrderNumber]). Opened from the card's "Add number", the field takes the
 * keyboard as the page comes. Why a paste or an Add failed is said under it.
 */
@Composable
private fun OrderNumberField(state: DeliveriesState, field: TextFieldState, pageId: UUID) {
    val localizer = LocalLocalizer.current
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val catalog = LocalCarrierIdentities.current?.catalog ?: CarrierCatalog.shared
    val region = remember { CarrierCatalog.deviceCountry() }
    val lookupCountry = remember { ParcelLookupCountry.hint(Device.region()) }
    var pasteFailed by rememberSaveable(pageId) { mutableStateOf(false) }
    val requester = remember { FocusRequester() }
    val buttonFocus = remember { AccessibilityFocus() }
    val working = state.pageWorking(pageId)
    val empty = field.text.isBlank()
    val ochre = colors.resolve(ExperimentalPalette.ochre)
    val shape = ContinuousRoundedShape(FIELD_RADIUS)
    val placeholder = localizer.text("order.numberPlaceholder")
    val label = localizer.text("detail.trackingNumber")
    val add = {
        val text = field.text.toString()
        if (text.isNotBlank() && !working) {
            pasteFailed = false
            state.source.pageWork.dismiss(pageId)
            state.addOrderNumber(pageId, text, state.source.isDemo, region, lookupCountry, buttonFocus)
        }
    }
    val paste = {
        state.source.pageWork.dismiss(pageId)
        val value = state.readClipboard()?.let(ParcelAddition::pasted)
        if (value == null) {
            pasteFailed = true
        } else {
            pasteFailed = false
            field.setTextAndPlaceCursorAtEnd(value)
        }
    }
    LaunchedEffect(state.focusNumber) {
        if (state.focusNumber == pageId) {
            requester.requestFocus()
            state.numberFocused(pageId)
        }
    }
    Column(Modifier.fillMaxWidth().semantics { isTraversalGroup = true }, verticalArrangement = Arrangement.spacedBy(6.dp)) {
        Text(label, Modifier.padding(horizontal = 2.dp), color = colors.secondaryText, style = type.caption2.sfLines())
        Row(
            Modifier
                .fillMaxWidth()
                .heightIn(min = FIELD_HEIGHT)
                .background(lerp(colors.paper, colors.yellowSoft, 0.42f), shape)
                .border(1.dp, ochre.copy(alpha = ochre.alpha * 0.3f), shape)
                .padding(start = 14.dp, top = 4.dp, end = 5.dp, bottom = 4.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            val font = type.style(IosTextStyle.Subheadline, design = FontDesign.Monospaced)
            BasicTextField(
                field,
                Modifier
                    .weight(1f)
                    .testTag(ORDER_PAGE_NUMBER)
                    .focusRequester(requester)
                    .semantics { contentDescription = if (field.text.isEmpty()) "$label, $placeholder" else label },
                enabled = !working,
                textStyle = font.copy(color = colors.label),
                lineLimits = TextFieldLineLimits.SingleLine,
                cursorBrush = SolidColor(colors.accent),
                keyboardOptions = KeyboardOptions(capitalization = KeyboardCapitalization.Characters, autoCorrectEnabled = false, imeAction = ImeAction.Done),
                onKeyboardAction = { add() },
                decorator = { text ->
                    Box(contentAlignment = Alignment.CenterStart) {
                        if (field.text.isEmpty()) NumberPlaceholder(placeholder)
                        text()
                    }
                },
            )
            val buttonShape = ContinuousRoundedShape(BUTTON_RADIUS)
            Row(
                Modifier
                    .heightIn(min = BUTTON_HEIGHT)
                    .testTag(if (empty) ORDER_PAGE_PASTE else ORDER_PAGE_ADD)
                    .accessibilityFocus(buttonFocus)
                    .button(interactionSource = null, indication = PlainPress, enabled = !working, role = Role.Button, shape = buttonShape) {
                        if (empty) paste() else add()
                    }
                    .background(colors.accent, buttonShape)
                    .padding(start = 11.dp, top = 6.dp, end = 13.dp, bottom = 6.dp),
                horizontalArrangement = Arrangement.spacedBy(6.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                val words = type.style(IosTextStyle.Footnote, FontWeight.SemiBold).sfLines()
                if (empty) PeekSymbol("doc.on.doc", font = type.style(IosTextStyle.Footnote, FontWeight.SemiBold), tint = colors.onAccent)
                Text(localizer.text(if (empty) "add.paste" else "order.add"), color = colors.onAccent, style = words, maxLines = 1)
            }
        }
        val failure = if (pasteFailed) localizer.text("add.pasteFailed") else state.source.pageWork.failure(pageId)
        if (failure != null) {
            Text(
                failure,
                Modifier.padding(horizontal = 2.dp).testTag(ORDER_PAGE_FAILURE).semantics { liveRegion = LiveRegionMode.Polite },
                color = colors.red,
                style = type.caption.sfLines(),
            )
        }
    }
}

/** What the number's empty field says, on one line: a little smaller where it is too long for it, then ending in "…". */
@Composable
internal fun NumberPlaceholder(words: String) {
    val ink = PeekTheme.colors.secondaryText
    val style = PeekTheme.type.subheadline.sfLines().oneLine()
    Text(
        words, color = ink.copy(alpha = ink.alpha * 0.8f), style = style, maxLines = 1, softWrap = false,
        overflow = TextOverflow.Ellipsis, autoSize = MinimumScale(style.fontSize, PLACEHOLDER_MINIMUM_SCALE),
    )
}

/**
 * The order's "Your note", as a parcel's is drawn ([ParcelNoteCard]): its title and its pen, then its words. Text alone,
 * no files. Shown while the order has a note or one is being written ([OrderDraft.note]); written in place, up to 1000
 * characters, with Cancel and Save.
 */
@Composable
private fun OrderNoteCard(state: DeliveriesState, order: ParcelOrder, draft: OrderDraft, pageId: UUID) {
    val writing = draft.note
    val note = order.note?.trim().orEmpty()
    if (writing == null && note.isEmpty()) return
    val localizer = LocalLocalizer.current
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    Column(
        Modifier
            .fillMaxWidth()
            .testTag(PARCEL_NOTE_CARD)
            .border(1.dp, colors.secondaryLabel.copy(alpha = colors.secondaryLabel.alpha * 0.3f), ContinuousRoundedShape(NOTE_CARD_RADIUS))
            .padding(start = 16.dp, top = 6.dp, end = 4.dp, bottom = 14.dp)
            .semantics { isTraversalGroup = true },
        verticalArrangement = Arrangement.spacedBy(6.dp),
    ) {
        Row(Modifier.heightIn(min = 44.dp), verticalAlignment = Alignment.CenterVertically) {
            Text(
                localizer.text("note.title"),
                Modifier.weight(1f).semantics { heading() },
                color = colors.secondaryText,
                style = type.style(IosTextStyle.Footnote, FontWeight.SemiBold).sfLines(),
            )
            if (writing == null) {
                val edit = localizer.text("note.edit")
                Box(
                    Modifier
                        .size(44.dp)
                        .testTag(PARCEL_NOTE_EDIT)
                        .button(interactionSource = null, indication = PlainPress, role = Role.Button, shape = CircleShape) { state.writeOrderNote(pageId) }
                        .semantics { contentDescription = edit },
                    contentAlignment = Alignment.Center,
                ) {
                    PeekSymbol("pencil", font = type.fixed(17f), tint = colors.secondaryText)
                }
            }
        }
        Box(Modifier.padding(end = 12.dp)) {
            if (writing != null) OrderNoteEditor(state, draft, writing, pageId) else NoteText(note, selectable = false)
        }
    }
}

/**
 * The order's note being written: its words in body, up to 1000 characters, then Cancel and Save. It takes the keyboard as
 * it comes, on a page drawn again too, unless something is open over the page or the page opened for its number.
 */
@Composable
private fun OrderNoteEditor(state: DeliveriesState, draft: OrderDraft, field: TextFieldState, pageId: UUID) {
    val localizer = LocalLocalizer.current
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val requester = remember { FocusRequester() }
    val working = state.pageWorking(pageId)
    // The card's "Add number" opened the page: the keyboard is the number's, which clears that as it takes it.
    val numberFirst = remember { state.focusNumber == pageId }
    LaunchedEffect(Unit) { if (!state.modal && !numberFirst) requester.requestFocus() }
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        val placeholder = localizer.text("note.placeholder")
        BasicTextField(
            field,
            Modifier
                .fillMaxWidth()
                .testTag(ORDER_NOTE_FIELD)
                .focusRequester(requester)
                .semantics { contentDescription = localizer.text("note.title") },
            enabled = !working,
            textStyle = type.body.sfLines().copy(color = colors.label),
            inputTransformation = InputTransformation.maxLength(ORDER_NOTE_LENGTH),
            lineLimits = TextFieldLineLimits.MultiLine(2, 8),
            cursorBrush = SolidColor(colors.accent),
            keyboardOptions = KeyboardOptions(capitalization = KeyboardCapitalization.Sentences),
            decorator = { text ->
                Box {
                    if (field.text.isEmpty()) Text(placeholder, color = colors.tertiaryLabel, style = type.body.sfLines())
                    text()
                }
            },
        )
        state.source.pageWork.failure(pageId)?.let {
            Text(it, color = colors.red, style = type.caption.sfLines(), modifier = Modifier.semantics { liveRegion = LiveRegionMode.Polite })
        }
        Row(Modifier.align(Alignment.End), horizontalArrangement = Arrangement.spacedBy(4.dp)) {
            NoteAction(localizer.text("common.cancel"), ORDER_NOTE_CANCEL, colors.secondaryText, enabled = !working) {
                state.source.pageWork.dismiss(pageId)
                draft.cancelNote()
            }
            NoteAction(localizer.text("order.save"), ORDER_NOTE_SAVE, colors.ink, enabled = !working, bold = true) {
                state.saveOrderNote(pageId, field.text.toString())
            }
        }
    }
}

@Composable
private fun NoteAction(title: String, tag: String, ink: Color, enabled: Boolean, bold: Boolean = false, onClick: () -> Unit) {
    val type = PeekTheme.type
    Box(
        Modifier
            .heightIn(min = 44.dp)
            .testTag(tag)
            .button(interactionSource = null, indication = PlainPress, enabled = enabled, role = Role.Button) { onClick() }
            .plainDisabled(enabled)
            .padding(horizontal = 10.dp),
        contentAlignment = Alignment.Center,
    ) {
        Text(title, color = ink, style = type.style(IosTextStyle.Subheadline, if (bold) FontWeight.SemiBold else FontWeight.Normal).sfLines())
    }
}

/**
 * A shop wait's page: its hero card in the platform's colours (its truck and name, the wait's name, "From H&M", the
 * status and until when Peek checks, an empty track), and under it one quiet row, Stop waiting or Remove, which takes
 * the wait off the list and closes the page. No link to the shop's page, no "last checked", no note.
 */
@Composable
private fun WaitPageParts(state: DeliveriesState, wait: ShopWait, pageId: UUID) {
    val localizer = LocalLocalizer.current
    val identity = shopWaitIdentity(wait)
    val words = wait.words(localizer, LocalNow.current())
    AwaitedHero(
        identity,
        mark = { CarrierFleetMark(identity) },
        name = words.title,
        status = words.state,
        sender = wait.shopName?.takeIf { it.isNotEmpty() },
        detail = words.detail,
    )
    Box(
        Modifier
            .heightIn(min = REMOVE_HEIGHT)
            .testTag(SHOP_WAIT_PAGE_STOP)
            .button(interactionSource = null, indication = PlainPress, role = Role.Button) { state.stopWaitingOnPage(pageId) }
            .padding(horizontal = 2.dp),
        contentAlignment = Alignment.CenterStart,
    ) {
        Text(words.action, color = PeekTheme.colors.secondaryText, style = PeekTheme.type.footnote.sfLines())
    }
}

/**
 * The ••• menu of an order's or a shop wait's page, on the parcel menu's glass ([PageMenuGlass]): for an order, Edit
 * name, Add a note or Edit note, the shop's order page Peek keeps for the account's order (`shop_page`), counted each
 * time the menu opens offering it, Archive, or Restore once archived, and Delete, which asks first as a parcel's does;
 * for a wait, Stop waiting, or Remove once it ran out. It goes at once with its page.
 */
@Composable
internal fun AwaitedMenuOverlay(state: DeliveriesState, request: PageMenuRequest) {
    val page = rememberAwaited(state, request.pageId)
    val gone = page == null || state.navigator.navigation.shown != request.pageId
    LaunchedEffect(gone) { if (gone) state.pageMenu = null }
    if (page == null || gone) return
    val localizer = LocalLocalizer.current
    val menu = rememberMenuPresence(request) { state.pageMenu = null }
    val pageId = request.pageId
    val focus = state.returnFocus
    val session by state.source.session.collectAsState()
    val uriHandler = LocalUriHandler.current
    // The shop's order page Peek keeps for the account's order: none for a guest's or the demo's.
    val shopPage = (page as? AwaitedPage.Order)?.order?.takeIf {
        it.shopPage == true && session is AuthenticationState.SignedIn && !state.source.isDemo && !state.source.isGuest
    }
    LaunchedEffect(request) {
        if (shopPage != null) {
            state.source.action(ShopShown.PAGE_SHOWN, reason = shopPageReason(shopPage.fromShop), spot = ShopShown.PAGE_ORDER)
        }
    }
    val rows: List<AwaitedMenuRow> = when (page) {
        is AwaitedPage.Order -> listOfNotNull(
            AwaitedMenuRow(localizer.text("order.rename"), "pencil", ORDER_MENU_RENAME) { state.renameOrderOnPage(pageId, focus) },
            AwaitedMenuRow(
                localizer.text(if (page.order.note.isNullOrBlank()) "note.add" else "note.edit"),
                if (page.order.note.isNullOrBlank()) "note.text.badge.plus" else "note.text", ORDER_MENU_NOTE,
            ) { state.writeOrderNote(pageId) },
            shopPage?.let { order ->
                val shop = order.fromShop?.name?.takeIf { it.isNotBlank() }
                val title = shop?.let { localizer.text("shopPage.open", mapOf("shop" to it)) } ?: localizer.text("shopPage.openPlain")
                AwaitedMenuRow(title, "storefront", ORDER_MENU_SHOP_PAGE) {
                    // Read once pressed and opened as a carrier's page opens, in the browser; kept nowhere.
                    state.openOrderShopPage(pageId) { link ->
                        try {
                            uriHandler.openUri(link)
                            true
                        } catch (_: IllegalArgumentException) {
                            false
                        }
                    }
                }
            },
            if (page.order.isArchived) {
                AwaitedMenuRow(localizer.text("order.restore"), "arrow.uturn.backward", ORDER_MENU_RESTORE) { state.restoreOrderOnPage(pageId) }
            } else {
                AwaitedMenuRow(localizer.text("order.archive"), "archivebox", ORDER_MENU_ARCHIVE) { state.archiveOrderOnPage(pageId) }
            },
            AwaitedMenuRow(localizer.text("detail.delete"), "trash", ORDER_MENU_DELETE) { state.deleteOrderOnPage(pageId, focus) },
        )
        is AwaitedPage.Wait -> listOf(
            AwaitedMenuRow(
                localizer.text(if (page.wait.isExpired) "shopWait.remove" else "shopWait.stop"),
                if (page.wait.isExpired) "trash" else "xmark", SHOP_WAIT_MENU_STOP,
            ) { state.stopWaitingOnPage(pageId) },
        )
    }
    val title = when (page) {
        is AwaitedPage.Order -> page.order.label.ifEmpty { localizer.text("common.parcel") }
        is AwaitedPage.Wait -> page.wait.words(localizer).title
    }
    PageMenuGlass(state, request, menu, title, width = { room -> plainMenuWidth(rows.map { it.title }, room) }) {
        rows.forEachIndexed { index, row ->
            PlainMenuRow(
                row.title, row.symbol, row.tag, onClick = { menu.close(row.action) },
                modifier = if (index == 0) Modifier.accessibilityFocus(menu.first) else Modifier,
            )
        }
    }
}

private class AwaitedMenuRow(val title: String, val symbol: String, val tag: String, val action: () -> Unit)

private val HERO_RADIUS = 18.dp
private val HERO_PADDING = 18.dp
private val FIELD_RADIUS = 15.dp
private val FIELD_HEIGHT = 50.dp
private val BUTTON_RADIUS = 11.dp
private val BUTTON_HEIGHT = 40.dp

/** How far the number's placeholder may shrink, of its style's size. */
private const val PLACEHOLDER_MINIMUM_SCALE = 0.8f

/** The test tags of an order's and a shop wait's page. */
const val ORDER_PAGE_NUMBER = "orderPage.number"
const val ORDER_PAGE_PASTE = "orderPage.paste"
const val ORDER_PAGE_ADD = "orderPage.add"
const val ORDER_PAGE_FAILURE = "orderPage.failure"
const val ORDER_PAGE_ADDED = "orderPage.added"
const val ORDER_PAGE_ORDERED = "orderPage.ordered"
const val ORDER_NOTE_FIELD = "orderPage.noteField"
const val ORDER_NOTE_SAVE = "orderPage.noteSave"
const val ORDER_NOTE_CANCEL = "orderPage.noteCancel"
const val ORDER_MENU_RENAME = "orderPage.menu.rename"
const val ORDER_MENU_NOTE = "orderPage.menu.note"
const val ORDER_MENU_SHOP_PAGE = "orderPage.menu.shopPage"
const val ORDER_MENU_ARCHIVE = "orderPage.menu.archive"
const val ORDER_MENU_RESTORE = "orderPage.menu.restore"
const val ORDER_MENU_DELETE = "orderPage.menu.delete"
const val SHOP_WAIT_PAGE_STOP = "shopWaitPage.stop"
const val SHOP_WAIT_MENU_STOP = "shopWaitPage.menu.stop"
