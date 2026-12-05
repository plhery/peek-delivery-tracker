package com.plhery.peekdeliverytracker.ui.deliveries

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.text.input.InputTransformation
import androidx.compose.foundation.text.input.TextFieldLineLimits
import androidx.compose.foundation.text.input.TextFieldState
import androidx.compose.foundation.text.input.maxLength
import androidx.compose.foundation.text.input.rememberTextFieldState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.compose.LocalLifecycleOwner
import androidx.lifecycle.repeatOnLifecycle
import com.plhery.peekdeliverytracker.core.AuthenticationState
import com.plhery.peekdeliverytracker.core.DeliveryApiError
import com.plhery.peekdeliverytracker.core.ExperimentalPalette
import com.plhery.peekdeliverytracker.core.api.ParcelOrder
import com.plhery.peekdeliverytracker.core.orders
import com.plhery.peekdeliverytracker.core.ordersOwner
import com.plhery.peekdeliverytracker.ui.LocalLocalizer
import com.plhery.peekdeliverytracker.ui.draw.ContinuousRoundedShape
import com.plhery.peekdeliverytracker.ui.symbols.PeekSymbol
import com.plhery.peekdeliverytracker.ui.theme.IosTextStyle
import com.plhery.peekdeliverytracker.ui.theme.PeekTheme
import com.plhery.peekdeliverytracker.ui.theme.PressStyle
import com.plhery.peekdeliverytracker.ui.theme.Radii
import com.plhery.peekdeliverytracker.ui.theme.button
import com.plhery.peekdeliverytracker.ui.theme.sfLines
import java.util.UUID
import kotlin.coroutines.cancellation.CancellationException
import kotlinx.coroutines.flow.drop
import kotlinx.coroutines.flow.filter
import kotlinx.coroutines.launch

// The web's `OrderCards` and `useParcelOrders`: the orders the reader keeps before the shop sends a tracking number, a
// card each after the shop waits, read with the list. An account's alone.

/** An order's card ([OrderCard]): its words, read as one. */
const val ORDER_CARD = "deliveries.order"

/** An order's Edit. */
const val ORDER_EDIT = "deliveries.order.edit"

/** An order's Add tracking number. */
const val ORDER_ADD_NUMBER = "deliveries.order.addNumber"

/** The name's field while an order is edited. */
const val ORDER_NAME_FIELD = "deliveries.order.name"

/** The note's field while an order is edited. */
const val ORDER_NOTE_FIELD = "deliveries.order.note"

/** Save, while an order is edited. */
const val ORDER_SAVE = "deliveries.order.save"

/** Cancel, while an order is edited. */
const val ORDER_CANCEL = "deliveries.order.cancel"

/** Remove, while an order is edited. */
const val ORDER_REMOVE = "deliveries.order.remove"

/** Why a change wasn't saved, while an order is edited. */
const val ORDER_ERROR = "deliveries.order.error"

/** The longest name the server keeps, as a parcel's. */
private const val NAME_LENGTH = 80

/** The longest note the server keeps, as a parcel's. */
private const val NOTE_LENGTH = 1000

/**
 * The orders the list shows for [session]: a signed-in account's, none for the demo or a guest. They are read as the
 * list opens and comes back to the foreground, and as a check of every parcel starts (a pull, the button).
 */
@Composable
internal fun rememberParcelOrders(source: DeliveriesSource, session: AuthenticationState): List<ParcelOrder> {
    val store = source.parcelOrders
    val shown by store.shownFlow.collectAsState()
    val owner = session.ordersOwner
    val lifecycle = LocalLifecycleOwner.current.lifecycle
    LaunchedEffect(store, owner, lifecycle) {
        store.show(owner)
        if (owner == null) return@LaunchedEffect
        lifecycle.repeatOnLifecycle(Lifecycle.State.STARTED) {
            launch { source.refreshing.drop(1).filter { it }.collect { store.read(owner) } }
            store.read(owner)
        }
    }
    return shown.orders(owner)
}

/** Add's "Add without a number": keeps an order named [label] for the account signed in; its card joins the list at once. */
internal suspend fun DeliveriesSource.keepOrder(label: String) {
    val owner = session.value.ordersOwner ?: throw DeliveryApiError.AuthenticationExpired()
    parcelOrders.keep(owner, label)
}

/** Removes the order [id]: its card goes at once, and comes back if the server can't forget it. */
internal fun DeliveriesSource.removeOrder(id: UUID) {
    scope.launch { parcelOrders.remove(session.value.ordersOwner, id) }
}

/**
 * An order without a tracking number yet, drawn as a shop's wait is: a dashed edge and no fill, a parcel still to
 * come. Its name, its note in soft ink on two lines at most, and "Waiting for a tracking number"; at its end Edit and
 * Add tracking number. Edit turns the card into a small form in place: the name, the note, Remove, Cancel and Save.
 * No carrier, status colour or page. TalkBack reads its words as one and each button on its own.
 */
@Composable
internal fun OrderCard(state: DeliveriesState, order: ParcelOrder, modifier: Modifier = Modifier) {
    var editing by rememberSaveable(order.id) { mutableStateOf(false) }
    Column(
        modifier
            .fillMaxWidth()
            .dashedEdge(PeekTheme.colors.separator, ContinuousRoundedShape(Radii.card - DASHED_EDGE_WIDTH / 2))
            .padding(horizontal = 15.dp, vertical = 13.dp),
        verticalArrangement = Arrangement.spacedBy(5.dp),
    ) {
        if (editing) {
            OrderEditor(state, order, close = { editing = false })
        } else {
            OrderWords(order)
            Row(Modifier.align(Alignment.End), horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                OrderButton(localized("order.edit"), ORDER_EDIT, quiet = true) { editing = true }
                OrderButton(localized("order.addNumber"), ORDER_ADD_NUMBER, quiet = false, end = true) { state.addNumber(order) }
            }
        }
    }
}

@Composable
private fun OrderWords(order: ParcelOrder) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val caption = type.caption.sfLines()
    Column(
        Modifier.fillMaxWidth().testTag(ORDER_CARD).semantics(mergeDescendants = true) {},
        verticalArrangement = Arrangement.spacedBy(5.dp),
    ) {
        Text(order.label, color = colors.ink, style = type.style(IosTextStyle.Headline, FontWeight.SemiBold).sfLines())
        order.note?.takeIf { it.isNotBlank() }?.let { note ->
            Text(note, color = colors.inkSoft, style = type.subheadline.sfLines(), maxLines = 2, overflow = TextOverflow.Ellipsis)
        }
        Row(horizontalArrangement = Arrangement.spacedBy(5.dp)) {
            PeekSymbol("hourglass", Modifier.alignByBaseline(), font = caption, tint = colors.secondaryText)
            Text(localized("order.status"), Modifier.alignByBaseline(), color = colors.ink, style = caption)
        }
    }
}

/**
 * The card's form: the name (required, 80 characters) and the note (optional, 1000), Remove at the start, Cancel and
 * Save at the end. Save is off while the name is empty or it saves; a refusal stays on the card, said.
 */
@Composable
private fun OrderEditor(state: DeliveriesState, order: ParcelOrder, close: () -> Unit) {
    val localizer = LocalLocalizer.current
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val scope = rememberCoroutineScope()
    val name = rememberTextFieldState(order.label)
    val note = rememberTextFieldState(order.note.orEmpty())
    var saving by remember { mutableStateOf(false) }
    var error by rememberSaveable { mutableStateOf<String?>(null) }
    val focus = remember { FocusRequester() }
    LaunchedEffect(Unit) { focus.requestFocus() }
    val canSave = name.text.isNotBlank() && !saving
    fun save() {
        if (!canSave) return
        val owner = state.source.session.value.ordersOwner ?: return
        saving = true
        error = null
        scope.launch {
            try {
                state.source.parcelOrders.change(owner, order.id, name.text.toString().trim(), note.text.toString().trim().ifEmpty { null })
                close()
            } catch (failure: CancellationException) {
                throw failure
            } catch (failure: Exception) {
                error = localizer.errorMessage(failure, "order.failed")
            } finally {
                saving = false
            }
        }
    }
    OrderField(localized("design.parcelTitle"), null, name, ORDER_NAME_FIELD, InputTransformation.maxLength(NAME_LENGTH), Modifier.focusRequester(focus)) {
        KeyboardOptions(KeyboardCapitalization.Sentences, imeAction = ImeAction.Done) to ::save
    }
    Spacer(Modifier.padding(top = 4.dp))
    OrderField(localized("order.note"), localized("add.optional"), note, ORDER_NOTE_FIELD, InputTransformation.maxLength(NOTE_LENGTH), lines = 2) {
        KeyboardOptions(KeyboardCapitalization.Sentences) to null
    }
    error?.let { Text(it, Modifier.testTag(ORDER_ERROR), color = colors.red, style = type.footnote.sfLines()) }
    Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
        OrderButton(localized("order.remove"), ORDER_REMOVE, quiet = true, start = true) {
            close()
            state.source.removeOrder(order.id)
        }
        Spacer(Modifier.weight(1f))
        OrderButton(localized("common.cancel"), ORDER_CANCEL, quiet = true, onClick = close)
        OrderButton(localized("order.save"), ORDER_SAVE, quiet = false, end = true, enabled = canSave, onClick = ::save)
    }
}

/** A field of the card's form, as Add draws its own: its name over it, raised, with a thin line round it. */
@Composable
private fun OrderField(
    title: String,
    optional: String?,
    field: TextFieldState,
    tag: String,
    limit: InputTransformation,
    modifier: Modifier = Modifier,
    lines: Int = 1,
    keyboard: () -> Pair<KeyboardOptions, (() -> Unit)?>,
) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val font = type.body.sfLines()
    val shape = ContinuousRoundedShape(12.dp)
    val (options, submit) = keyboard()
    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            Text(title, Modifier.alignByBaseline(), color = colors.ink, style = type.style(IosTextStyle.Subheadline, FontWeight.Medium).sfLines())
            if (optional != null) Text(optional, Modifier.alignByBaseline(), color = colors.secondaryText, style = type.caption.sfLines())
        }
        BasicTextField(
            field,
            modifier = modifier.fillMaxWidth().testTag(tag).semantics { contentDescription = title },
            textStyle = font.copy(color = colors.ink),
            inputTransformation = limit,
            lineLimits = if (lines == 1) TextFieldLineLimits.SingleLine else TextFieldLineLimits.MultiLine(lines, 6),
            cursorBrush = SolidColor(colors.accent),
            keyboardOptions = options,
            onKeyboardAction = submit?.let { action -> { action() } },
            decorator = { text ->
                Box(
                    Modifier
                        .heightIn(min = 44.dp)
                        .background(colors.raised, shape)
                        .border(0.7.dp, colors.sheetLine(0.3f), shape)
                        .padding(horizontal = 14.dp, vertical = 11.dp),
                    contentAlignment = Alignment.CenterStart,
                ) { text() }
            },
        )
    }
}

/**
 * A card's button: [quiet] in soft ink (Edit, Cancel, Remove), else green and semibold (Add tracking number, Save). Its
 * touch reaches 48 high and past the card's padding at its [start] or [end], where it stands at the card's edge.
 */
@Composable
private fun RowScope.OrderButton(
    title: String,
    tag: String,
    quiet: Boolean,
    start: Boolean = false,
    end: Boolean = false,
    enabled: Boolean = true,
    onClick: () -> Unit,
) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val tint = if (quiet) colors.inkSoft else colors.resolve(ExperimentalPalette.delivered)
    Box(
        Modifier
            .cardButtonOverhang(start = if (start) ORDER_BUTTON_PADDING else 0.dp, end = if (end) ORDER_BUTTON_PADDING else 0.dp, vertical = ORDER_BUTTON_OVERHANG)
            .heightIn(min = ORDER_BUTTON_HEIGHT)
            .testTag(tag)
            .button(interactionSource = null, indication = PressStyle.Tactile, enabled = enabled, role = Role.Button, onClick = onClick)
            .padding(horizontal = ORDER_BUTTON_PADDING),
        contentAlignment = Alignment.Center,
    ) {
        Text(
            title,
            color = if (enabled) tint else tint.copy(alpha = 0.4f),
            style = type.style(IosTextStyle.Footnote, if (quiet) FontWeight.Normal else FontWeight.SemiBold).sfLines(),
        )
    }
}

/** Room on each side of a button's words. */
private val ORDER_BUTTON_PADDING = 10.dp

/** A button's touch height, Android's least. */
private val ORDER_BUTTON_HEIGHT = 48.dp

/** How far a button's room reaches above and below its row. */
private val ORDER_BUTTON_OVERHANG = 10.dp
