package com.plhery.peekdeliverytracker.ui.deliveries

import androidx.activity.compose.BackHandler
import androidx.compose.animation.core.Animatable
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.semantics.clearAndSetSemantics
import com.plhery.peekdeliverytracker.core.currentStage
import com.plhery.peekdeliverytracker.core.returnInProgress
import com.plhery.peekdeliverytracker.ui.AccessibilityFocus
import com.plhery.peekdeliverytracker.ui.LocalLanguage
import com.plhery.peekdeliverytracker.ui.LocalLocalizer
import com.plhery.peekdeliverytracker.ui.map.rememberParcelRoute
import com.plhery.peekdeliverytracker.ui.map.rememberWorldAtlas
import com.plhery.peekdeliverytracker.ui.tabs.LocalTabOverlay
import com.plhery.peekdeliverytracker.ui.tabs.LocalWindowHinge
import com.plhery.peekdeliverytracker.ui.tabs.LocalWindowLevelHinge
import com.plhery.peekdeliverytracker.ui.tabs.WindowHinge
import com.plhery.peekdeliverytracker.ui.tabs.WindowLevelHinge
import com.plhery.peekdeliverytracker.ui.theme.Motion
import com.plhery.peekdeliverytracker.ui.theme.shownCarrierIdentity
import java.util.UUID
import kotlinx.coroutines.launch

/** The map of the page with `pageId`, open over the window (`showingMap`): it shows that page's parcel as it is now. */
@Immutable
internal data class MapCoverRequest(val pageId: UUID)

/**
 * The page's map (B-S19), over the whole window, its tab bar and the system's bars too, where the tab shell is there to
 * draw it ([LocalTabOverlay]) as its layer `key`, over the page otherwise. Nothing while it is closed. It goes once
 * [pageShown] no longer holds for its page: the page the navigation shows, or the page of a stack of its own, as the
 * first open's sample has.
 */
@Composable
internal fun ParcelMapHost(
    state: DeliveriesState,
    key: Any = MAP_COVER,
    pageShown: (UUID) -> Boolean = { state.navigator.navigation.shown == it },
) {
    val request = state.mapCover
    val host = LocalTabOverlay.current
    // The shell draws its layers outside the tab, where the hinges aren't known: they are read here.
    val hinge = LocalWindowHinge.current
    val levelHinge = LocalWindowLevelHinge.current
    val content: (@Composable () -> Unit)? = request?.let { { ParcelMapCover(state, it, hinge, levelHinge, pageShown) } }
    if (host == null) {
        content?.invoke()
        return
    }
    OverlayLayer(host, key, content)
}

/**
 * `.fullScreenCover { ParcelMapScreen(…) }`: the map comes up from the window's foot over 0.5 s and goes back down as
 * its button or the back gesture closes it, and goes at once with its page or its parcel. A window made again (a
 * rotation, a fold) finds it up, as it was. TalkBack reaches only the map, from the map itself, and goes back to the
 * globe as it closes. On its way down it takes no touch: a view button tapped as it goes flies nothing.
 */
@Composable
private fun ParcelMapCover(
    state: DeliveriesState,
    request: MapCoverRequest,
    hinge: WindowHinge?,
    levelHinge: WindowLevelHinge?,
    pageShown: (UUID) -> Boolean,
) {
    val localizer = LocalLocalizer.current
    val language = LocalLanguage.current
    val live = state.liveMenuParcel(request.pageId)
    val parcel = state.sample(request.pageId) ?: live
    val gone = parcel == null || !pageShown(request.pageId)
    LaunchedEffect(gone) { if (gone) state.mapCover = null }
    val atlas = rememberWorldAtlas()
    val identity = parcel?.let { shownCarrierIdentity(it, localizer, language) }
    // Once up, it doesn't come up again in the window made again.
    var presented by rememberSaveable { mutableStateOf(false) }
    val shown = remember { Animatable(if (presented) 1f else 0f) }
    var closing by remember { mutableStateOf(false) }
    val scope = rememberCoroutineScope()
    val mapFocus = remember { AccessibilityFocus() }
    LaunchedEffect(Unit) {
        mapFocus.request()
        shown.animateTo(1f, Motion.smooth(PRESENT_DURATION))
        presented = true
    }
    val close = {
        if (!closing) {
            closing = true
            scope.launch {
                shown.animateTo(0f, Motion.smooth(PRESENT_DURATION))
                state.mapCover = null
            }
        }
    }
    BackHandler(enabled = !closing) { close() }
    if (parcel == null || gone || atlas == null || identity == null) return

    Box(
        Modifier
            .fillMaxSize()
            .graphicsLayer { translationY = (1 - shown.value) * size.height }
            // What lies under the map takes no touches while it is open.
            .pointerInput(Unit) { detectTapGestures { } }
            // On its way down it takes no touch, and TalkBack no longer reaches it, as UIKit's cover going down.
            .then(if (closing) Modifier.clearAndSetSemantics {}.then(Untouched) else Modifier),
    ) {
        ParcelMapScreen(
            atlas = atlas, route = rememberParcelRoute(parcel, atlas, language), stage = parcel.currentStage,
            returning = parcel.returnInProgress, accent = identity.ink, hinge = hinge, levelHinge = levelHinge, onClose = { close() }, mapFocus = mapFocus,
        )
    }
}

private const val PRESENT_DURATION = 0.5
