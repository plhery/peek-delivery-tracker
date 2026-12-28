package com.plhery.peekdeliverytracker.ui.deliveries

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.size
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.Stable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.derivedStateOf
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
import androidx.compose.ui.layout.positionInWindow
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.CustomAccessibilityAction
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.toSize
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.compose.LocalLifecycleOwner
import androidx.lifecycle.repeatOnLifecycle
import com.plhery.peekdeliverytracker.core.AuthenticationState
import com.plhery.peekdeliverytracker.core.CarrierVisualIdentity
import com.plhery.peekdeliverytracker.core.DeliveryApiError
import com.plhery.peekdeliverytracker.core.ShopOrder
import com.plhery.peekdeliverytracker.core.ShopShown
import com.plhery.peekdeliverytracker.core.api.ParcelOrder
import com.plhery.peekdeliverytracker.core.identity
import com.plhery.peekdeliverytracker.core.orderStatus
import com.plhery.peekdeliverytracker.core.orderedDay
import com.plhery.peekdeliverytracker.core.orders
import com.plhery.peekdeliverytracker.core.ordersOwner
import com.plhery.peekdeliverytracker.core.reason
import com.plhery.peekdeliverytracker.ui.AccessibilityFocus
import com.plhery.peekdeliverytracker.ui.LocalLocalizer
import com.plhery.peekdeliverytracker.ui.LocalNow
import com.plhery.peekdeliverytracker.ui.accessibilityFocus
import com.plhery.peekdeliverytracker.ui.draw.AwaitedMark
import com.plhery.peekdeliverytracker.ui.draw.CarrierFleetMark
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

/** The day an order was placed, in its card's date slot. */
const val ORDER_ORDERED = "deliveries.order.ordered"

/**
 * The orders the list shows for [session]: a signed-in account's, or a guest's on this phone; none for the demo. They
 * are read as the list opens and comes back to the foreground, as a check of every parcel starts (a pull, the button),
 * and, where that read failed, with the list's next one.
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
            launch { source.listReadAt.drop(1).collect { if (store.missed) store.read(owner) } }
            store.read(owner)
        }
    }
    return shown.orders(owner)
}

/**
 * Add's "Add without a number", or Import from shops' order not shipped yet, from [shop]: keeps an order named [label]
 * for the account signed in, or on a guest's phone, and answers it; its card joins the list at once.
 */
internal suspend fun DeliveriesSource.keepOrder(label: String, shop: ShopOrder? = null): ParcelOrder {
    val owner = session.value.ordersOwner ?: throw DeliveryApiError.AuthenticationExpired()
    return parcelOrders.keep(owner, label, shop)
}

/**
 * An order without a tracking number yet, drawn as a parcel's card ([PlainPassCard]). One that names its shop wears the
 * shop's colours and truck, as a parcel's card wears its carrier's ([orderIdentity]), neutral for a shop Peek doesn't
 * know, with the day it was ordered where a parcel shows its date; one that names none has the awaited mark and "Order"
 * where a carrier's mark stands, and "+ Add number" in the date's slot. Then the name with its note's mark, and where
 * the order stands ([orderStatus]). Pressing the card opens the order's page; "Add number" opens it with the number's
 * field focused. It swipes left as a parcel's card does, to the archive or to the delete question as Settings has it
 * ([DeliveriesState.swiped]); no menu. TalkBack reads the shop, the name, the status and the day as one button, with
 * the swipe's action, and "Add tracking number" as a button of its own. A shop's card is counted shown, once for each
 * order while the app runs, and opened, by shop ([ShopShown]).
 */
@Composable
internal fun OrderCard(state: DeliveriesState, order: ParcelOrder, modifier: Modifier = Modifier) {
    val localizer = LocalLocalizer.current
    val identity = orderIdentity(order, localizer.text("order.mark"))
    val shop = order.fromShop
    val name = order.label
    val status = localizer.orderStatus(order)
    val ordered = localizer.orderedDay(order, LocalNow.current())?.let { localizer.text("order.ordered", mapOf("date" to it)) }
    val place = rememberOrderCardPlace(state, order.id)
    val focus = place.focus
    val reason = shop?.reason
    LaunchedEffect(order.id, reason) {
        if (reason != null && ShopShown.take(ShopShown.ORDER_SHOWN, order.id)) state.source.action(ShopShown.ORDER_SHOWN, reason = reason)
    }
    val open = { number: Boolean ->
        if (reason != null) state.source.action(ShopShown.ORDER_OPEN, reason = reason)
        state.openAwaited(order.id, focus, number = number)
    }
    val addWords = localizer.text("order.addNumber")
    val adds = ordered == null && shop == null
    // Archive, or Delete, as Settings has it.
    val swiping by state.source.swipeAction.collectAsState()
    val title = localizer.text(swiping.titleKey)
    val swipe = rememberArchiveSwipe(state, order.id) { leaving ->
        state.swiped(order.id, leaving) { state.archiveOrder(order.id, after = it) }
    }
    val action = remember(swipe, title) { archiveAction(swipe, title) }
    val tap = remember(swipe, open) { { swipe.tap { open(false) } } }
    val excluded by remember(state, swipe) { derivedStateOf { state.openSwipes.lastOrNull() === swipe } }
    SwipeToArchive(swipe, title, Radii.card, shadow = false, modifier.then(place.modifier), excluded, action = swiping) { moved ->
        // "Add number" stands over the card, outside its element: it moves with it.
        Box(moved) { OrderPass(state, order, identity, cardLabel(shop?.name, name, status, ordered), name, status, ordered, adds, addWords, focus, action, tap, open) }
    }
}

/** The order's card itself, in its swipe's row ([OrderCard]). */
@Composable
private fun OrderPass(
    state: DeliveriesState,
    order: ParcelOrder,
    identity: CarrierVisualIdentity,
    label: String,
    name: String,
    status: String,
    ordered: String?,
    adds: Boolean,
    addWords: String,
    focus: AccessibilityFocus,
    swipeAction: CustomAccessibilityAction,
    tap: () -> Unit,
    open: (number: Boolean) -> Unit,
) {
    val localizer = LocalLocalizer.current
    val type = PeekTheme.type
    // Where "Add number" is drawn in the card, for its own button over the card's one element.
    var addFrame by remember { mutableStateOf<Rect?>(null) }
    val card = remember { arrayOfNulls<LayoutCoordinates>(1) }
    PlainPassCard(
        identity,
        label = label,
        name = name,
        status = status,
        onOpen = { open(false) },
        modifier = Modifier
            .testTag(ORDER_CARD)
            .zoomSource(order.id, state.zoom, Radii.card, focus)
            .accessibilityFocus(focus)
            .onPlaced { card[0] = it },
        swipeAction = swipeAction,
        onTap = tap,
        noteSymbol = if (order.note.isNullOrBlank()) null else "note.text",
        selected = state.selectedCard == order.id,
        mark = { OrderMark(order, identity) },
        trailing = when {
            ordered != null -> {
                @Composable { Text(ordered, Modifier.testTag(ORDER_ORDERED), color = PeekTheme.colors.resolve(identity.ink), style = type.caption.sfLines()) }
            }
            adds -> {
                @Composable {
                    val brand = PeekTheme.colors.resolve(identity.brand)
                    val style = type.style(IosTextStyle.Caption, FontWeight.Medium).sfLines()
                    Row(
                        Modifier.onGloballyPositioned { words -> card[0]?.takeIf { it.isAttached }?.let { addFrame = it.localBoundingBoxOf(words) } },
                        horizontalArrangement = Arrangement.spacedBy(4.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        PeekSymbol("plus", font = type.style(IosTextStyle.Caption2, FontWeight.Medium), tint = brand)
                        Text(localizer.text("order.addShort"), color = brand, style = style)
                    }
                }
            }
            else -> null
        },
        over = {
            if (!adds) return@PlainPassCard
            val frame = addFrame ?: return@PlainPassCard
            val density = LocalDensity.current
            val room = with(density) { ADD_ROOM.toPx() }
            // The words' place, and as far round them as a finger needs, inside the card.
            Box(
                Modifier
                    .offset { IntOffset((frame.left - room).roundToInt(), (frame.top - room).roundToInt()) }
                    .size(with(density) { (frame.width + 2 * room).toDp() }, with(density) { (frame.height + 2 * room).toDp() })
                    .testTag(ORDER_ADD_NUMBER)
                    .button(interactionSource = null, indication = PlainPress, role = Role.Button) { open(true) }
                    .semantics { contentDescription = addWords },
            )
        },
    )
}

/**
 * Where an order's card stands in the window, which a swipe's delete question points at, and the card's TalkBack focus,
 * where it goes back as the question closes. The card stands in [DeliveriesState.orderCards] while it is drawn.
 */
@Stable
internal class OrderCardPlace {
    var bounds: Rect by mutableStateOf(Rect.Zero)
        private set

    val focus = AccessibilityFocus()

    val modifier: Modifier = Modifier.onGloballyPositioned { bounds = Rect(it.positionInWindow(), it.size.toSize()) }
}

@Composable
private fun rememberOrderCardPlace(state: DeliveriesState, id: UUID): OrderCardPlace {
    val place = remember(state, id) { OrderCardPlace() }
    DisposableEffect(state, place) {
        state.orderCards[id] = place
        onDispose {
            if (state.orderCards[id] === place) state.orderCards.remove(id)
            if (state.returnFocus === place.focus) state.returnFocus = null
        }
    }
    return place
}

/**
 * An order's colours and truck: its shop's, as a carrier's card wears its carrier's ([CarrierVisualIdentity.platform]),
 * else those of no carrier, under "Order" ([mark], [CarrierVisualIdentity.none]).
 */
internal fun orderIdentity(order: ParcelOrder, mark: String): CarrierVisualIdentity = order.fromShop?.identity() ?: CarrierVisualIdentity.none(mark)

/** Where a carrier's mark stands on an order's card and page: its shop's truck and name, else a truck still to come. */
@Composable
internal fun OrderMark(order: ParcelOrder, identity: CarrierVisualIdentity) {
    if (order.fromShop != null) CarrierFleetMark(identity) else AwaitedMark(identity, LocalLocalizer.current.text("order.mark"))
}

/** How far round "Add number" its button reaches. */
private val ADD_ROOM = 10.dp
