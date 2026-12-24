package com.plhery.peekdeliverytracker.ui

import android.view.View
import android.view.accessibility.AccessibilityManager
import android.view.accessibility.AccessibilityNodeInfo
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.Stable
import androidx.compose.runtime.remember
import androidx.compose.runtime.snapshots.Snapshot
import androidx.compose.runtime.withFrameNanos
import androidx.compose.ui.Modifier
import androidx.compose.ui.node.CompositionLocalConsumerModifierNode
import androidx.compose.ui.node.ModifierNodeElement
import androidx.compose.ui.node.RootForTest
import androidx.compose.ui.node.SemanticsModifierNode
import androidx.compose.ui.node.currentValueOf
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.semantics.SemanticsNode
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.semantics.SemanticsPropertyKey
import androidx.compose.ui.semantics.SemanticsPropertyReceiver
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.semantics.paneTitle
import androidx.compose.ui.semantics.semantics
import kotlinx.coroutines.Job
import kotlinx.coroutines.launch

/**
 * Where TalkBack's focus can be sent ([request]): the element [accessibilityFocus] is on, which TalkBack reads as one
 * (or the first such in it, or its [title]), as VoiceOver moves to a menu or an alert as it opens and back to its card
 * as it closes.
 */
@Stable
internal class AccessibilityFocus(internal val title: Boolean = false) {
    internal var node: AccessibilityFocusNode? = null

    /** Moves TalkBack's focus there once it is laid out and TalkBack can reach it; nothing while TalkBack is off. */
    fun request() {
        node?.request()
    }
}

internal fun Modifier.accessibilityFocus(focus: AccessibilityFocus): Modifier = this then AccessibilityFocusElement(focus)

/**
 * A sheet, a cover or a popover to TalkBack, a pane named [title]: its focus goes to the pane's title as it opens, as
 * VoiceOver's does. On its own it would stop at whatever stands where it was in the window.
 */
@Composable
internal fun Modifier.pane(title: String): Modifier {
    val focus = remember { AccessibilityFocus(title = true) }
    LaunchedEffect(focus) { focus.request() }
    return semantics { paneTitle = title }.accessibilityFocus(focus)
}

private data class AccessibilityFocusElement(val focus: AccessibilityFocus) : ModifierNodeElement<AccessibilityFocusNode>() {
    override fun create() = AccessibilityFocusNode(focus)

    override fun update(node: AccessibilityFocusNode) {
        node.focus = focus
    }
}

internal class AccessibilityFocusNode(focus: AccessibilityFocus) :
    Modifier.Node(), SemanticsModifierNode, CompositionLocalConsumerModifierNode {
    var focus: AccessibilityFocus = focus
        set(value) {
            if (field.node === this) field.node = null
            field = value
            if (isAttached) value.node = this
        }

    private var pending: Job? = null

    override fun onAttach() {
        focus.node = this
    }

    override fun onDetach() {
        if (focus.node === this) focus.node = null
    }

    // Marks the element, without adding one, so that it can be found among the window's.
    override fun SemanticsPropertyReceiver.applySemantics() {
        this[FocusMark] = this@AccessibilityFocusNode
    }

    fun request() {
        val view = currentValueOf(LocalView)
        if (!view.touchExplored) return
        pending?.cancel()
        pending = coroutineScope.launch {
            // Once laid out, and once what covered it from TalkBack has gone: within a few frames.
            repeat(FOCUS_FRAMES) {
                withFrameNanos {}
                val id = target(view)?.id ?: return@repeat
                val provider = view.accessibilityNodeProvider ?: return@launch
                if (provider.createAccessibilityNodeInfo(id)?.isAccessibilityFocused == true) return@launch
                if (provider.performAction(id, AccessibilityNodeInfo.ACTION_ACCESSIBILITY_FOCUS, null)) return@launch
            }
        }
    }

    /**
     * What TalkBack stops on, while it can reach it: the element it reads the marked one in (the marked one itself, or
     * the one it is merged into) when that says something, else the first in it that does, in the order TalkBack reads
     * them: depth first, so that a short part further down doesn't come before the first one's deep elements. The
     * window's elements are found through its merged semantics, the elements TalkBack reads.
     */
    private fun target(view: View): SemanticsNode? {
        val root = (view as? RootForTest)?.semanticsOwner?.rootSemanticsNode ?: return null
        val marked = find(root) { it.config.getOrNull(FocusMark) === this } ?: return null
        return (if (focus.title) title(marked) else null) ?: firstRead(marked)
    }

    /**
     * The first words down a pane that are no button's or field's: its title, over what it holds or in its bar, which
     * comes after what scrolls under it.
     */
    private fun title(pane: SemanticsNode): SemanticsNode? = pane.all()
        .filter { SemanticsProperties.Text in it.config && SemanticsActions.OnClick !in it.config && SemanticsActions.SetText !in it.config }
        .minWithOrNull(compareBy({ it.positionInRoot.y }, { it.positionInRoot.x }))

    private fun firstRead(from: SemanticsNode): SemanticsNode? {
        if (from.speaks()) return from
        for (child in from.children) firstRead(child)?.let { return it }
        return null
    }

    /** Whether TalkBack stops on the element: one it reads as one, but one hidden from it with nothing said instead. */
    private fun SemanticsNode.speaks(): Boolean = config.isMergingSemanticsOfDescendants ||
        config.isClearingSemantics && config.any { it.key != FocusMark } ||
        SemanticsProperties.ContentDescription in config || SemanticsProperties.Text in config

    private fun find(from: SemanticsNode, matches: (SemanticsNode) -> Boolean): SemanticsNode? = from.all().firstOrNull(matches)
}

/** The node and all in it, the nearest first. */
internal fun SemanticsNode.all(): Sequence<SemanticsNode> = sequence {
    val queue = ArrayDeque(listOf(this@all))
    while (queue.isNotEmpty()) {
        val node = queue.removeFirst()
        yield(node)
        queue.addAll(node.children)
    }
}

/** Whether TalkBack, or another reader moving a focus of its own, reads the window. */
private val View.touchExplored: Boolean
    get() = context.getSystemService(AccessibilityManager::class.java)?.let { it.isEnabled && it.isTouchExplorationEnabled } == true

/** What has TalkBack's focus in the window; null for nothing, or without TalkBack. */
internal fun View.read(): SemanticsNode? = Snapshot.withoutReadObservation {
    if (!touchExplored) return@withoutReadObservation null
    val provider = accessibilityNodeProvider ?: return@withoutReadObservation null
    if (provider.findFocus(AccessibilityNodeInfo.FOCUS_ACCESSIBILITY) == null) return@withoutReadObservation null
    (this as? RootForTest)?.semanticsOwner?.rootSemanticsNode?.all()
        ?.firstOrNull { provider.createAccessibilityNodeInfo(it.id)?.isAccessibilityFocused == true }
}

/**
 * Moves TalkBack's focus back to `node`, which had it before something stood over it, once TalkBack can reach it: within
 * a few frames, unless it has gone, or something sent the focus elsewhere itself ([AccessibilityFocus.request]).
 */
internal suspend fun View.readAgain(node: SemanticsNode) {
    withFrameNanos {}
    repeat(FOCUS_FRAMES) {
        withFrameNanos {}
        val provider = accessibilityNodeProvider ?: return
        if (!node.layoutInfo.isAttached || provider.findFocus(AccessibilityNodeInfo.FOCUS_ACCESSIBILITY) != null) return
        if (provider.performAction(node.id, AccessibilityNodeInfo.ACTION_ACCESSIBILITY_FOCUS, null)) return
    }
}

private val FocusMark = SemanticsPropertyKey<AccessibilityFocusNode>("AccessibilityFocus", mergePolicy = { parent, child -> parent ?: child })

private const val FOCUS_FRAMES = 10
