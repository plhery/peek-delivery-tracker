package com.plhery.peekdeliverytracker.ui.deliveries

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.platform.testTag
import com.plhery.peekdeliverytracker.core.CarrierCatalog
import com.plhery.peekdeliverytracker.core.ParcelLookupCountry
import com.plhery.peekdeliverytracker.platform.Device
import com.plhery.peekdeliverytracker.ui.AccessibilityFocus
import com.plhery.peekdeliverytracker.ui.LocalLocalizer
import com.plhery.peekdeliverytracker.ui.sheet.LocalSheetMenus
import com.plhery.peekdeliverytracker.ui.theme.LocalCarrierIdentities
import java.util.UUID

/**
 * A number shared or linked while Add is open for [order] ([DeliveriesState.arriving]): Add asks which parcel it is for
 * before it takes it ([ArrivingNumberQuestion]), over all it holds, its picker or its scanner gone. While Add saves the
 * number waits. Where the order no longer waits for its number, it fills Add as another parcel's.
 */
@Composable
internal fun ArrivingNumberHost(state: DeliveriesState, form: AddForm, order: UUID?, saving: Boolean) {
    val arrived = state.arriving?.takeIf { !saving }
    val menus = LocalSheetMenus.current
    val catalog = LocalCarrierIdentities.current?.catalog ?: CarrierCatalog.shared
    val focusManager = LocalFocusManager.current
    // Counted once for each number, through a window made again.
    var counted by rememberSaveable(arrived?.id?.toString()) { mutableStateOf(false) }
    DisposableEffect(menus, arrived?.id, order) {
        val name = state.shownOrder(order)?.label
        when {
            arrived == null -> Unit
            name == null -> state.answerArriving(forOrder = false)
            else -> {
                form.showingPicker = false
                form.showingScanner = false
                focusManager.clearFocus()
                if (!counted) state.source.action("add-order-ask-shown")
                counted = true
                menus?.content = {
                    ArrivingNumberQuestion(arrivingNumber(arrived.draft.orEmpty(), catalog), name) { forOrder ->
                        state.source.action("add-order-ask-answer", reason = if (forOrder) "order" else "parcel")
                        state.answerArriving(forOrder)
                    }
                }
            }
        }
        onDispose { if (arrived != null) menus?.content = null }
    }
}

/** The number that arrived, as the question shows it; none for several numbers, or a text that names none. */
internal fun arrivingNumber(text: String, catalog: CarrierCatalog, country: String? = ParcelLookupCountry.hint(Device.region())): String? {
    if (catalog.severalNumbers(text, country).isNotEmpty()) return null
    val read = catalog.readTrackingInput(text)
    return CarrierCatalog.format(read.trackingNumber, read.carrier).ifEmpty { null }
}

/**
 * "Which parcel is this number for?" (`ArrivingNumberQuestion`), as iOS 26 draws an alert ([AlertCard]): the [number]
 * under the question, then the [order]'s name and "Another parcel", one under the other as a name is often long. Only an
 * answer closes it, as on the iPhone: closing it would lose the number. TalkBack starts at the question.
 */
@Composable
internal fun ArrivingNumberQuestion(number: String?, order: String, answer: (forOrder: Boolean) -> Unit) {
    val localizer = LocalLocalizer.current
    val title = localizer.text("add.arriving.title")
    val question = remember { AccessibilityFocus() }
    LaunchedEffect(Unit) { question.request() }
    BackHandler {}
    Box(
        Modifier
            .fillMaxSize()
            .testTag(ADD_ARRIVING)
            .background(DIM)
            .pointerInput(Unit) { detectTapGestures { } }
            .windowInsetsPadding(WindowInsets.safeDrawing),
        contentAlignment = Alignment.Center,
    ) {
        AlertCard(title) {
            val side = Modifier.padding(horizontal = ALERT_BUTTON_SIDE - ALERT_SIDE)
            Box(side) { AlertWords(title, number, question) }
            Spacer(Modifier.height(ALERT_WORDS_GAP))
            Column(side.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(ALERT_BUTTON_GAP)) {
                AlertButton(order, ADD_ARRIVING_ORDER, Modifier.fillMaxWidth(), { answer(true) })
                AlertButton(localizer.text("add.arriving.other"), ADD_ARRIVING_OTHER, Modifier.fillMaxWidth(), { answer(false) })
            }
        }
    }
}

internal const val ADD_ARRIVING = "addParcel.arriving"
internal const val ADD_ARRIVING_ORDER = "addParcel.arriving.order"
internal const val ADD_ARRIVING_OTHER = "addParcel.arriving.other"
