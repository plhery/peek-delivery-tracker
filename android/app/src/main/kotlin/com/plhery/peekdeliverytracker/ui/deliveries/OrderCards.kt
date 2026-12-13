package com.plhery.peekdeliverytracker.ui.deliveries

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.size
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.layout.LayoutCoordinates
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.layout.onPlaced
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.compose.LocalLifecycleOwner
import androidx.lifecycle.repeatOnLifecycle
import com.plhery.peekdeliverytracker.core.AuthenticationState
import com.plhery.peekdeliverytracker.core.CarrierVisualIdentity
import com.plhery.peekdeliverytracker.core.DeliveryApiError
import com.plhery.peekdeliverytracker.core.api.ParcelOrder
import com.plhery.peekdeliverytracker.core.orders
import com.plhery.peekdeliverytracker.core.ordersOwner
import com.plhery.peekdeliverytracker.ui.AccessibilityFocus
import com.plhery.peekdeliverytracker.ui.LocalLocalizer
import com.plhery.peekdeliverytracker.ui.accessibilityFocus
import com.plhery.peekdeliverytracker.ui.draw.AwaitedMark
import com.plhery.peekdeliverytracker.ui.symbols.PeekSymbol
import com.plhery.peekdeliverytracker.ui.theme.IosTextStyle
import com.plhery.peekdeliverytracker.ui.theme.PeekTheme
import com.plhery.peekdeliverytracker.ui.theme.Radii
import com.plhery.peekdeliverytracker.ui.theme.button
import com.plhery.peekdeliverytracker.ui.theme.sfLines
import com.plhery.peekdeliverytracker.ui.zoom.zoomSource
import java.util.UUID
import kotlin.math.roundToInt
import kotlinx.coroutines.flow.drop
import kotlinx.coroutines.flow.filter
import kotlinx.coroutines.launch

// The web's `OrderCards` and `useParcelOrders`: the orders the reader keeps before the shop sends a tracking number, a
// card each after the shop waits, read with the list. An account's, or a guest's kept on this phone.

/** An order's card ([OrderCard]): its name and status, read as one button. */
const val ORDER_CARD = "deliveries.order"

/** An order card's "Add number", which opens its page with the number's field focused. */
const val ORDER_ADD_NUMBER = "deliveries.order.addNumber"

/**
 * The orders the list shows for [session]: a signed-in account's, or a guest's on this phone; none for the demo. They
 * are read as the list opens and comes back to the foreground, and as a check of every parcel starts (a pull, the
 * button).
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

/**
 * Add's "Add without a number": keeps an order named [label] for the account signed in, or on a guest's phone, and
 * answers it; its card joins the list at once.
 */
internal suspend fun DeliveriesSource.keepOrder(label: String): ParcelOrder {
    val owner = session.value.ordersOwner ?: throw DeliveryApiError.AuthenticationExpired()
    return parcelOrders.keep(owner, label)
}

/** Removes the order [id]: its card goes at once, and comes back if the server can't forget it. */
internal fun DeliveriesSource.removeOrder(id: UUID) {
    scope.launch { parcelOrders.remove(session.value.ordersOwner, id) }
}

/**
 * An order without a tracking number yet, drawn as a parcel's card ([PlainPassCard]) in the colours of no carrier: the
 * awaited mark and "Order" where a carrier's mark stands, "+ Add number" in the date's slot, the name with its note's
 * mark, and "Waiting for a tracking number". Pressing the card opens the order's page; "Add number" opens it with the
 * number's field focused. No swipe, no menu. TalkBack reads the name and the status as one button, and "Add tracking
 * number" as a button of its own.
 */
@Composable
internal fun OrderCard(state: DeliveriesState, order: ParcelOrder, modifier: Modifier = Modifier) {
    val localizer = LocalLocalizer.current
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val identity = orderIdentity(localizer.text("order.mark"))
    val brand = colors.resolve(identity.brand)
    val name = order.label
    val status = localizer.text("order.status")
    val focus = remember { AccessibilityFocus() }
    // Where "Add number" is drawn in the card, for its own button over the card's one element.
    var addFrame by remember { mutableStateOf<Rect?>(null) }
    val card = remember { arrayOfNulls<LayoutCoordinates>(1) }
    val addWords = localizer.text("order.addNumber")
    PlainPassCard(
        identity,
        label = cardLabel(name, status),
        name = name,
        status = status,
        onOpen = { state.openAwaited(order.id, focus) },
        modifier = modifier
            .testTag(ORDER_CARD)
            .zoomSource(order.id, state.zoom, Radii.card, focus)
            .accessibilityFocus(focus)
            .onPlaced { card[0] = it },
        noteSymbol = if (order.note.isNullOrBlank()) null else "note.text",
        selected = state.selectedCard == order.id,
        mark = { AwaitedMark(identity, localizer.text("order.mark")) },
        trailing = {
            val style = type.style(IosTextStyle.Caption, FontWeight.Medium).sfLines()
            Row(
                Modifier.onGloballyPositioned { words -> card[0]?.takeIf { it.isAttached }?.let { addFrame = it.localBoundingBoxOf(words) } },
                horizontalArrangement = Arrangement.spacedBy(4.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                PeekSymbol("plus", font = type.style(IosTextStyle.Caption2, FontWeight.Medium), tint = brand)
                Text(localizer.text("order.addShort"), color = brand, style = style)
            }
        },
        over = {
            val frame = addFrame ?: return@PlainPassCard
            val density = LocalDensity.current
            val room = with(density) { ADD_ROOM.toPx() }
            // The words' place, and as far round them as a finger needs, inside the card.
            Box(
                Modifier
                    .offset { IntOffset((frame.left - room).roundToInt(), (frame.top - room).roundToInt()) }
                    .size(with(density) { (frame.width + 2 * room).toDp() }, with(density) { (frame.height + 2 * room).toDp() })
                    .testTag(ORDER_ADD_NUMBER)
                    .button(interactionSource = null, indication = PlainPress, role = Role.Button) { state.openAwaited(order.id, focus, number = true) }
                    .semantics { contentDescription = addWords },
            )
        },
    )
}

/** An order's colours and truck: those of no carrier, under "Order" ([CarrierVisualIdentity.none]). */
internal fun orderIdentity(mark: String): CarrierVisualIdentity = CarrierVisualIdentity.none(mark)

/** How far round "Add number" its button reaches. */
private val ADD_ROOM = 10.dp
