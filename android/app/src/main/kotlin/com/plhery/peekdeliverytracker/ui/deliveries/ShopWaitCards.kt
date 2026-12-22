package com.plhery.peekdeliverytracker.ui.deliveries

import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.compose.LocalLifecycleOwner
import androidx.lifecycle.repeatOnLifecycle
import com.plhery.peekdeliverytracker.core.AuthenticationState
import com.plhery.peekdeliverytracker.core.CarrierVisualIdentity
import com.plhery.peekdeliverytracker.core.DeliveryApiError
import com.plhery.peekdeliverytracker.core.OrdersOwner
import com.plhery.peekdeliverytracker.core.ShopWaitsOwner
import com.plhery.peekdeliverytracker.core.api.ShopWait
import com.plhery.peekdeliverytracker.core.waits
import com.plhery.peekdeliverytracker.core.words
import com.plhery.peekdeliverytracker.ui.AccessibilityFocus
import com.plhery.peekdeliverytracker.ui.LocalLocalizer
import com.plhery.peekdeliverytracker.ui.LocalNow
import com.plhery.peekdeliverytracker.ui.accessibilityFocus
import com.plhery.peekdeliverytracker.ui.draw.CarrierFleetMark
import com.plhery.peekdeliverytracker.ui.theme.Radii
import com.plhery.peekdeliverytracker.ui.theme.button
import com.plhery.peekdeliverytracker.ui.zoom.zoomSource
import java.util.UUID
import kotlin.time.Duration.Companion.minutes
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.drop
import kotlinx.coroutines.flow.filter
import kotlinx.coroutines.launch

// The web's `ShopWaitCards` and `useShopWaits`: the parcels the reader waits for a shop to ship, a card each under the
// cards on their way, read with the list.

/** A wait's card ([ShopWaitCard]): its words, read as one. */
const val SHOP_WAIT_CARD = "deliveries.shopWait"


/** How often the list reads its waits while it shows: the server asks the shops every few hours. */
private val READ_EVERY = 10.minutes

/**
 * The waits the list shows for [session]: the demo's one, an account's as last read, none for a guest. An account's
 * are read as the list opens and comes back to the foreground, as a check of every parcel starts (a pull, the
 * button) and every [READ_EVERY] while the list shows. A wait that went without the reader became parcels: the list
 * reads them again.
 */
@Composable
internal fun rememberShopWaits(source: DeliveriesSource, session: AuthenticationState): List<ShopWait> {
    val store = source.shopWaits
    val shown by store.shownFlow.collectAsState()
    val owner = ShopWaitsOwner.of(session)
    val lifecycle = LocalLifecycleOwner.current.lifecycle
    LaunchedEffect(store, owner, lifecycle) {
        store.show(owner)
        if (owner !is ShopWaitsOwner.Account) return@LaunchedEffect
        suspend fun read() {
            if (store.read(owner)) source.scope.launch { source.reload() }
        }
        // From the lifecycle rather than a state the list reads: the window's frames stop with it, and a return to
        // the foreground would never be seen to change it.
        lifecycle.repeatOnLifecycle(Lifecycle.State.STARTED) {
            launch { source.refreshing.drop(1).filter { it }.collect { read() } }
            while (true) {
                read()
                delay(READ_EVERY)
            }
        }
    }
    return shown.waits(owner)
}

/**
 * Add's "Wait for H&M": waits for the shop links in [text], named [label], for the account signed in. Its card joins the
 * list at once, or that of the order its link gave; the list reads its parcels again if a wait went meanwhile. Answers
 * the waits and the orders that stand for the links. Throws where it can't, as signed out.
 */
internal suspend fun DeliveriesSource.waitForShop(text: String, label: String): Set<UUID> {
    val owner = ShopWaitsOwner.of(session.value) as? ShopWaitsOwner.Account ?: throw DeliveryApiError.AuthenticationExpired()
    var kept = emptySet<UUID>()
    val gone = shopWaits.keep(owner, text, label) { answer ->
        val orders = answer.orders.orEmpty()
        parcelOrders.kept(OrdersOwner.Account(owner.id), orders)
        kept = answer.shopWaits.mapTo(HashSet()) { it.orderId ?: it.id } + orders.map { it.id }
    }
    if (gone) scope.launch { reload() }
    return kept
}

/** Stops waiting for [id]: its card goes at once; the list reads its parcels again if a wait went meanwhile. */
internal fun DeliveriesSource.stopWaiting(id: UUID) {
    scope.launch {
        if (shopWaits.remove(ShopWaitsOwner.of(session.value), id)) reload()
    }
}

/**
 * A parcel a shop hasn't shipped yet, drawn as a parcel's card ([PlainPassCard]) in its shop platform's colours: the
 * platform's truck and name where a carrier's stand, the name the parcel will take, and whom it waits for. Pressing it
 * opens the wait's page, which says until when Peek asks and stops the wait. TalkBack reads it as one button.
 */
@Composable
internal fun ShopWaitCard(state: DeliveriesState, wait: ShopWait, modifier: Modifier = Modifier) {
    val words = wait.words(LocalLocalizer.current, LocalNow.current())
    val identity = shopWaitIdentity(wait)
    val focus = remember { AccessibilityFocus() }
    PlainPassCard(
        identity,
        label = cardLabel(wait.platformName, words.title, words.state),
        name = words.title,
        status = words.state,
        onOpen = { state.openAwaited(wait.id, focus) },
        modifier = modifier.testTag(SHOP_WAIT_CARD).zoomSource(wait.id, state.zoom, Radii.card, focus).accessibilityFocus(focus),
        selected = state.selectedCard == wait.id,
        mark = { CarrierFleetMark(identity) },
    )
}

/** A wait's colours and truck: its platform's, as a carrier's are derived ([CarrierVisualIdentity.platform]). */
internal fun shopWaitIdentity(wait: ShopWait): CarrierVisualIdentity = CarrierVisualIdentity.platform(wait.platform.rawValue, wait.platformName)
