package com.plhery.peekdeliverytracker.ui.tabs

import android.view.KeyEvent
import android.view.View
import androidx.activity.OnBackPressedCallback
import androidx.activity.compose.LocalOnBackPressedDispatcherOwner
import androidx.compose.foundation.focusGroup
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Spacer
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.Stable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.snapshots.Snapshot
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.FocusDirection
import androidx.compose.ui.focus.FocusManager
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusProperties
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.focus.focusTarget
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.input.InputMode
import androidx.compose.ui.input.key.onKeyEvent
import androidx.compose.ui.input.key.onPreviewKeyEvent
import androidx.compose.ui.node.RootForTest
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.platform.LocalInputModeManager
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.semantics.SemanticsNode
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.semantics.getOrNull
import androidx.core.view.ViewCompat
import androidx.lifecycle.compose.LifecycleStartEffect
import com.plhery.peekdeliverytracker.ui.all
import com.plhery.peekdeliverytracker.ui.read
import com.plhery.peekdeliverytracker.ui.readAgain

/**
 * One of the window's floors to a hardware keyboard: the screen, a layer over it, or a menu over that. All are drawn in
 * one window, so nothing but [focusFloor] keeps the keyboard's focus to the one on top.
 */
@Stable
internal class FocusFloor {
    val requester = FocusRequester()

    /** Before and after all that stands on it, which only [around] stops at. */
    val start = Edge()
    val end = Edge()

    /** What had the focus here when something came to stand over it, for it to come back to. */
    var left: SemanticsNode? = null

    /** What had TalkBack's here then, for it to come back to as well. */
    var read: SemanticsNode? = null

    /** Takes the back Escape asks for where the layer itself no longer does, on its way out ([KeepsEscape]). */
    val stop = object : OnBackPressedCallback(false) {
        override fun handleOnBackPressed() = Unit
    }

    /** Moves the focus into this floor, as `direction` would come into it: Tab at its top, Shift-Tab at its foot. */
    fun enter(direction: FocusDirection): Boolean = requester.requestFocus(
        when (direction) {
            FocusDirection.Next -> FocusDirection.Down
            FocusDirection.Previous -> FocusDirection.Up
            else -> direction
        },
    )

    /**
     * Moves the focus on from where it is in this floor, `forward` as Tab does or back as Shift-Tab: past the last of
     * what stands on it comes the first, whose order is the one they are placed in, a sheet's bar after what scrolls
     * under it.
     */
    fun around(forward: Boolean, manager: FocusManager) {
        val direction = if (forward) FocusDirection.Next else FocusDirection.Previous
        val (first, last) = if (forward) start to end else end to start
        start.open = true
        end.open = true
        manager.moveFocus(direction)
        if (last.reached) {
            first.requester.requestFocus()
            manager.moveFocus(direction)
        }
        start.open = false
        end.open = false
    }

    /** An end of a floor, which takes the focus only while it is [open]. */
    class Edge {
        val requester = FocusRequester()
        var open = false
        var reached = false
    }
}

/** What stands on `floor`, over the rest of the window ([focusFloor]). Tab goes round it, from its last to its first. */
@Composable
internal fun FocusFloorBox(
    floor: FocusFloor,
    above: () -> FocusFloor?,
    modifier: Modifier = Modifier,
    propagateMinConstraints: Boolean = false,
    content: @Composable () -> Unit,
) {
    val manager = LocalFocusManager.current
    Box(
        modifier.focusFloor(floor, above).onKeyEvent { event ->
            val direction = event.nativeKeyEvent.focusDirection()
            val tab = direction == FocusDirection.Next || direction == FocusDirection.Previous
            if (tab && event.nativeKeyEvent.action == KeyEvent.ACTION_DOWN) floor.around(direction == FocusDirection.Next, manager)
            tab
        },
        propagateMinConstraints = propagateMinConstraints,
    ) {
        FloorEdge(floor.start)
        content()
        FloorEdge(floor.end)
    }
}

@Composable
private fun FloorEdge(edge: FocusFloor.Edge) = Spacer(
    Modifier
        .focusRequester(edge.requester)
        .focusProperties { canFocus = edge.open }
        .onFocusChanged { edge.reached = it.isFocused }
        .focusTarget(),
)

/**
 * Makes this `floor`. While another stands over it ([above], read as a key comes), a hardware keyboard reaches only that
 * one, as UIKit keeps to a modal's: Tab and the arrows go into it, whether the focus was here, nowhere or at its end,
 * and Return and Space press nothing here. Once it has gone, the focus comes back to what had it here, and TalkBack's
 * too, as VoiceOver's does. What asks for the focus itself (a field, with the on-screen keyboard) has it, and a finger
 * changes nothing.
 */
@Composable
internal fun Modifier.focusFloor(floor: FocusFloor, above: () -> FocusFloor?): Modifier {
    val over by rememberUpdatedState(above)
    val mode = LocalInputModeManager.current
    val view = LocalView.current
    val under = above() != null
    // Found as what stands over it is composed: from then on what is under it is out of the semantics ([focused]).
    val focused = remember(floor, under) { if (under && mode.inputMode == InputMode.Keyboard) view.focused() else null }
    val reading = remember(floor, under) { if (under) view.read() else null }
    LaunchedEffect(floor, under) {
        val left = floor.left?.takeIf { it.layoutInfo.isAttached }
        val read = floor.read
        floor.left = focused
        floor.read = reading
        if (!under && mode.inputMode == InputMode.Keyboard) left?.config?.getOrNull(SemanticsActions.RequestFocus)?.action?.invoke()
        if (!under && read != null) view.readAgain(read)
    }
    return focusRequester(floor.requester)
        .focusProperties {
            onEnter = {
                val top = over()
                if (top != null && requestedFocusDirection in KEYBOARD_MOVES && !top.enter(requestedFocusDirection)) cancelFocusChange()
            }
        }
        .onPreviewKeyEvent { event ->
            val top = over() ?: return@onPreviewKeyEvent false
            val key = event.nativeKeyEvent
            val direction = key.focusDirection()
            if (direction != null && key.action == KeyEvent.ACTION_DOWN) top.enter(direction)
            direction != null || key.presses()
        }
        .focusGroup()
}

/** What has the focus in the window; null for nothing. */
private fun View.focused(): SemanticsNode? = Snapshot.withoutReadObservation {
    (this as? RootForTest)?.semanticsOwner?.unmergedRootSemanticsNode?.all()
        ?.firstOrNull { it.config.getOrNull(SemanticsProperties.Focused) == true }
}

/**
 * Escape from a hardware keyboard, once nothing in the window used it, is the back for the floor on [top] of the screen,
 * as it is in the system's own dialogs: a menu, an alert or a sheet closes, unless it can't be. It never reaches what is
 * under it ([KeepsEscape]). Composed before what stands there, whose own answers to the key come first.
 */
@Composable
internal fun EscapeGoesBack(top: () -> FocusFloor?) {
    val view = LocalView.current
    val back = LocalOnBackPressedDispatcherOwner.current?.onBackPressedDispatcher ?: return
    val over by rememberUpdatedState(top)
    DisposableEffect(view, back) {
        val listener = ViewCompat.OnUnhandledKeyEventListenerCompat { _, event ->
            if (event.keyCode != KeyEvent.KEYCODE_ESCAPE || !event.hasNoModifiers()) return@OnUnhandledKeyEventListenerCompat false
            val floor = over() ?: return@OnUnhandledKeyEventListenerCompat false
            if (event.action == KeyEvent.ACTION_DOWN && event.repeatCount == 0) {
                floor.stop.isEnabled = true
                back.onBackPressed()
                floor.stop.isEnabled = false
            }
            true
        }
        ViewCompat.addOnUnhandledKeyEventListener(view, listener)
        onDispose { ViewCompat.removeOnUnhandledKeyEventListener(view, listener) }
    }
}

/** Under what the layer on `floor` does with the back, and over what is under the layer: composed before the layer. */
@Composable
internal fun KeepsEscape(floor: FocusFloor) {
    val back = LocalOnBackPressedDispatcherOwner.current?.onBackPressedDispatcher ?: return
    LifecycleStartEffect(floor, back) {
        back.addCallback(floor.stop)
        onStopOrDispose { floor.stop.remove() }
    }
}

private val KEYBOARD_MOVES = setOf(
    FocusDirection.Next, FocusDirection.Previous, FocusDirection.Up, FocusDirection.Down, FocusDirection.Left, FocusDirection.Right,
)

/** Where Tab, Shift-Tab or an arrow moves the focus; null for any other key. */
private fun KeyEvent.focusDirection(): FocusDirection? = when {
    keyCode == KeyEvent.KEYCODE_TAB && hasNoModifiers() -> FocusDirection.Next
    keyCode == KeyEvent.KEYCODE_TAB && hasModifiers(KeyEvent.META_SHIFT_ON) -> FocusDirection.Previous
    !hasNoModifiers() -> null
    keyCode == KeyEvent.KEYCODE_DPAD_UP -> FocusDirection.Up
    keyCode == KeyEvent.KEYCODE_DPAD_DOWN -> FocusDirection.Down
    keyCode == KeyEvent.KEYCODE_DPAD_LEFT -> FocusDirection.Left
    keyCode == KeyEvent.KEYCODE_DPAD_RIGHT -> FocusDirection.Right
    else -> null
}

/** Whether the key presses what has the focus. */
private fun KeyEvent.presses(): Boolean = hasNoModifiers() && keyCode in setOf(
    KeyEvent.KEYCODE_ENTER, KeyEvent.KEYCODE_NUMPAD_ENTER, KeyEvent.KEYCODE_DPAD_CENTER, KeyEvent.KEYCODE_SPACE,
)
