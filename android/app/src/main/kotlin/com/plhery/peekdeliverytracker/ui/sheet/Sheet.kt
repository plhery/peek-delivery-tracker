package com.plhery.peekdeliverytracker.ui.sheet

import android.view.RoundedCorner
import androidx.activity.compose.BackHandler
import androidx.activity.compose.PredictiveBackHandler
import androidx.compose.animation.core.AnimationSpec
import androidx.compose.animation.core.animate
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.Orientation
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.gestures.draggable
import androidx.compose.foundation.gestures.rememberDraggableState
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.displayCutout
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.ime
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.layout.systemBars
import androidx.compose.foundation.layout.union
import androidx.compose.material3.R as MaterialR
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.Stable
import androidx.compose.runtime.derivedStateOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.movableContentOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.saveable.LocalSaveableStateRegistry
import androidx.compose.runtime.saveable.SaveableStateRegistry
import androidx.compose.runtime.saveable.Saver
import androidx.compose.runtime.saveable.listSaver
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.runtime.snapshots.Snapshot
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.runtime.withFrameNanos
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.draw.drawWithCache
import androidx.compose.ui.draw.dropShadow
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Outline
import androidx.compose.ui.graphics.RectangleShape
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.graphics.TransformOrigin
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.nestedscroll.NestedScrollConnection
import androidx.compose.ui.input.nestedscroll.NestedScrollSource
import androidx.compose.ui.input.nestedscroll.nestedScroll
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.layout
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.platform.LocalSoftwareKeyboardController
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.platform.LocalViewConfiguration
import androidx.compose.ui.platform.ViewConfiguration
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.onClick
import androidx.compose.ui.semantics.paneTitle
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.traversalIndex
import androidx.compose.ui.unit.Constraints
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.DpSize
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.Velocity
import androidx.compose.ui.unit.dp
import com.plhery.peekdeliverytracker.ui.appLanguageResources
import com.plhery.peekdeliverytracker.ui.deliveries.OverlayLayer
import com.plhery.peekdeliverytracker.ui.draw.ContinuousRoundedShape
import com.plhery.peekdeliverytracker.ui.draw.Lamplight
import com.plhery.peekdeliverytracker.ui.draw.SHEET_EDGE_OPACITY
import com.plhery.peekdeliverytracker.ui.draw.UnevenContinuousRoundedShape
import com.plhery.peekdeliverytracker.ui.draw.sheetEdgePath
import com.plhery.peekdeliverytracker.ui.tabs.EscapeGoesBack
import com.plhery.peekdeliverytracker.ui.tabs.FocusFloor
import com.plhery.peekdeliverytracker.ui.tabs.FocusFloorBox
import com.plhery.peekdeliverytracker.ui.tabs.KeepsEscape
import com.plhery.peekdeliverytracker.ui.tabs.LocalLayersAbove
import com.plhery.peekdeliverytracker.ui.tabs.LocalTabOverlay
import com.plhery.peekdeliverytracker.ui.tabs.focusFloor
import com.plhery.peekdeliverytracker.ui.theme.MaterialBackdrop
import com.plhery.peekdeliverytracker.ui.theme.GlassFace
import com.plhery.peekdeliverytracker.ui.theme.LargeGlassSurface
import com.plhery.peekdeliverytracker.ui.theme.LocalMaterialBackdrop
import com.plhery.peekdeliverytracker.ui.theme.Motion
import com.plhery.peekdeliverytracker.ui.theme.PeekTheme
import com.plhery.peekdeliverytracker.ui.theme.materialBackdropLayer
import com.plhery.peekdeliverytracker.ui.theme.swiftUiShadow
import kotlin.coroutines.cancellation.CancellationException
import kotlin.math.abs
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt
import kotlin.random.Random
import kotlinx.coroutines.Job
import kotlinx.coroutines.launch

/** A height a sheet rests at (`PresentationDetent`). */
@Immutable
sealed interface SheetDetent {
    /** `.medium`: about half the window, floating clear of its edges. */
    data object Medium : SheetDetent

    /** `.large`: the window under the status bar, attached to its sides and bottom. */
    data object Large : SheetDetent

    /** `.height(_:)`: this tall, floating as the medium one does. */
    data class Height(val height: Dp) : SheetDetent

    /** `fittedSheet`'s `.height(h)`: as tall as what the sheet holds needs. */
    data object Fitted : SheetDetent
}

/**
 * How far a sheet is attached to the window's edges and opaque, 0 floating on glass to 1 at the large detent, read as
 * it is drawn: its form's rows take the ground it stands on ([FormSection]).
 */
internal val LocalSheetAttachment = staticCompositionLocalOf<() -> Float> { { 1f } }

/**
 * What a sheet or a popover stands on, its glass or its opaque ground, drawn again in `Modifier`'s bounds under what
 * blurs it: the bar's confirmation stands on the sheet, and takes it on through its glass ([SheetPage]). Null outside one.
 */
internal val LocalSheetGround = staticCompositionLocalOf<(@Composable (Modifier) -> Unit)?> { null }

/**
 * Whether what is drawn stands in one of Peek's own sheets, on the sheet ground (a [lit][Sheet] sheet): there cards
 * stand on the raised level rather than the paper. Views the page shows too ask.
 */
val LocalInSheet = staticCompositionLocalOf { false }

/** Where a menu opened in a sheet or a popover is drawn, over all of it ([MenuRow]); null outside one. */
internal val LocalSheetMenus = staticCompositionLocalOf<SheetMenus?> { null }

/** The menu open over a sheet or a popover, which the layer draws last. */
@Stable
internal class SheetMenus {
    var content: (@Composable () -> Unit)? by mutableStateOf(null)

    /** What the menu stands over ([underMenu]), and the menu, each to a hardware keyboard. */
    internal val under = FocusFloor()
    internal val floor = FocusFloor()

    /** The menu while one is open: a hardware keyboard reaches only it, and Escape closes it. */
    @Composable
    fun Menu() {
        val menu = content ?: return
        EscapeGoesBack { floor }
        KeepsEscape(floor)
        FocusFloorBox(floor, above = { null }, propagateMinConstraints = true) { menu() }
    }
}

/** What a menu of [menus] stands over: a hardware keyboard doesn't reach it under the menu ([focusFloor]). */
@Composable
internal fun Modifier.underMenu(menus: SheetMenus): Modifier = focusFloor(menus.under) { menus.floor.takeIf { menus.content != null } }

/**
 * `.sheet(isPresented:)` as iOS 26 draws it, over the whole window, its tab bar and the system's bars too ([LocalTabOverlay]).
 *
 * - Where the window is compact (narrower than 600 or lower than 480, as a phone is), it comes up from the bottom to the
 *   first of its [detents]. At the medium detent, and at a height of its own, it floats on glass inset 8 from the
 *   window's sides and bottom, its bottom corners concentric with the display's own, what it holds laid out as at the
 *   window's width and made smaller to the panel's; at the large one it stands under
 *   the status bar, attached and opaque, on the grouped ground. Dragged by its grabber, its bar or what it scrolls once
 *   at its top, it follows the finger between them, morphing from one to the other, and settles where the release and
 *   its speed would carry it, as UIKit projects a flick; dragged down past its lowest detent, it goes. A scroll in it
 *   first takes it to the large detent, as a keyboard up for what it holds does. In a window lower than 480 (a phone
 *   on its side) it stands at the large detent whatever its detents, as iOS's does in compact height.
 * - Where the window is regular, it is a form sheet in the window's middle, 580 wide and 660 tall at most, opaque, which
 *   a drag down sends away too; with the keyboard up, it stands in the middle of what the keyboard leaves above it,
 *   following the keyboard as it comes and goes, as iPadOS moves a form sheet. A sheet with the [SheetDetent.Fitted] detent is as tall there as what it holds, as tall
 *   as the window's safe area at most (`fittedSheet`'s form). As a [page] sheet (UIKit's `.pageSheet`) it is the
 *   iPad's larger one, with the form's corners: as wide as the window's shorter side less 52 on each side, centred, its
 *   top 32 down the window or under the status bar where that is taller, 44 lower in a window wider than it is tall,
 *   and its foot 32 over the window's bottom or over the bottom bar where that is taller.
 *
 * The window under it dims, black at 20 % (at 50 % in dark, as the iPhone's system dims it), and a tap there dismisses
 * it, but in the status bar's strip at the window's top, whose taps iOS gives to its status bar; the system's back and
 * its predictive gesture dismiss it too, the sheet following the gesture down. While it isn't [dismissible]
 * (`interactiveDismissDisabled`), none of them does: the back is kept from what is under it, and a drag down past its
 * lowest detent stretches less and less and comes back. It comes and goes on a critically damped spring, and moves
 * between its detents on a snappy one; as it starts to go, what it holds lets go of the focus, and the keyboard goes
 * with it. [detent] is the detent asked for (`presentationDetents(_:selection:)`): the
 * sheet comes up at it and moves to it each time it changes; where a drag, or a keyboard, leaves it at another,
 * [onDetentChange] hears which. TalkBack reaches only the sheet, named [paneTitle], and only its menu while one is open
 * ([FormMenuRow]). Once it has come up, [onShown] runs (`present(_:animated:completion:)`'s completion); once it has
 * gone, [onClosed] runs, where TalkBack's focus goes back to what opened it. The window made again (a rotation) finds it
 * at the detent it had, without coming up again, and [onShown] runs again there; [id] names it among the window's
 * layers, the same in every language, so that what it holds stays through a title in another language, or one that
 * changes as it shows. Without its [grabber] it shows none,
 * as UIKit's page sheet; in a compact window the page sheet is the sheet at its large detent. Nor does it in a window
 * lower than 480, or under another sheet, as UIKit hides the grabber of a sheet in compact height and of one under
 * another.
 *
 * A [lit] sheet, one of Peek's own on its sheet ground ([PeekColors.sheet]) rather than a system list, stands up in dark:
 * a lamp catches its top edge, one dp of warm light that thins away round its corners. Its shadow is the light one's,
 * as the iPhone casts none deeper on its dimmed window. Light draws it as any other.
 */
@Composable
fun Sheet(
    visible: Boolean,
    onDismiss: () -> Unit,
    paneTitle: String,
    id: Any,
    modifier: Modifier = Modifier,
    detents: List<SheetDetent> = listOf(SheetDetent.Medium, SheetDetent.Large),
    onClosed: () -> Unit = {},
    detent: SheetDetent? = null,
    onDetentChange: (SheetDetent) -> Unit = {},
    dismissible: Boolean = true,
    onShown: () -> Unit = {},
    grabber: Boolean = true,
    page: Boolean = false,
    lit: Boolean = false,
    content: @Composable () -> Unit,
) {
    var present by remember { mutableStateOf(visible) }
    if (visible) present = true
    val memory = rememberSaveable(saver = SheetMemory.Saver) { SheetMemory() }
    val host = LocalTabOverlay.current
    // What it holds is saved with its opening, where it is drawn: the window made anew while it showed finds it again,
    // and the sheet opens afresh, not with what an earlier one left in a window made anew without it.
    val opening = rememberOpening(present, { host?.windowRestoring }) { memory.forget() }
    if (!present) memory.forget()
    val dismiss by rememberUpdatedState(onDismiss)
    val closed by rememberUpdatedState(onClosed)
    val detentChanged by rememberUpdatedState(onDetentChange)
    val shown by rememberUpdatedState(onShown)
    val layer: (@Composable () -> Unit)? = if (!present) null else {
        {
            val held = rememberHeld(opening)
            SheetLayer(
                visible, { dismiss() }, paneTitle, detents, host?.backdrop, modifier, memory,
                onGone = {
                    present = false
                    closed()
                },
                detent, { detentChanged(it) }, dismissible, { shown() }, grabber, page, lit, { held.Holding(content) },
            )
        }
    }
    if (host == null) layer?.invoke() else OverlayLayer(host, SheetKey(id), layer)
}

/** A sheet's layer, by its [Sheet]'s `id`: the title would name another in another language, or as it changes. */
private data class SheetKey(val id: Any)

/**
 * Which opening of what shows while [shown] this is, kept with the window. The window made anew while it showed finds
 * the one it was in as it shows again, while it is [restoring]; it is a new one each time it shows afterwards, and
 * where it is first composed showing then, as what it finds saved was left by an earlier one that the window made anew
 * didn't show. Without a window ([restoring] null), what it is first composed with is its own. Each opening is a number
 * of its own, so that no other's is taken for it.
 */
@Composable
internal fun rememberOpening(shown: Boolean, restoring: () -> Boolean?, onNew: () -> Unit = {}): Long {
    val opening = rememberSaveable { mutableLongStateOf(Random.nextLong()) }
    val before = remember { ShownBefore(shown && restoring() != false) }
    if (shown && !before.shown && restoring() != true) {
        opening.longValue = Random.nextLong()
        onNew()
    }
    before.shown = shown
    return Snapshot.withoutReadObservation { opening.longValue }
}

private class ShownBefore(var shown: Boolean)

/**
 * What a sheet, a popover or a cover holds saves, in a registry of its own for [opening], kept where it is drawn: in
 * the window's layers, out of a `SaveableStateHolder` around its place, which saves what it holds again as it goes,
 * after the window's save, so that a field giving its focus up then would be saved so. What an earlier opening saved
 * is dropped.
 */
@Composable
internal fun rememberHeld(opening: Long): HeldState {
    val parent = LocalSaveableStateRegistry.current
    val canBeSaved = remember(parent) { { value: Any -> parent?.canBeSaved(value) ?: true } }
    val saver = remember(canBeSaved) { HeldState.saver(canBeSaved) }
    val held = rememberSaveable(saver = saver) { HeldState(opening, null, canBeSaved) }
    held.open(opening)
    return held
}

internal class HeldState(opening: Long, restored: Map<String, List<Any?>>?, private val canBeSaved: (Any) -> Boolean) {
    var opening = opening
        private set
    var registry by mutableStateOf(SaveableStateRegistry(restored, canBeSaved))
        private set

    fun open(opening: Long) {
        if (opening == this.opening) return
        this.opening = opening
        registry = SaveableStateRegistry(null, canBeSaved)
    }

    /** [content], saving what it holds with this opening. */
    @Composable
    fun Holding(content: @Composable () -> Unit) =
        key(opening) { CompositionLocalProvider(LocalSaveableStateRegistry provides registry, content = content) }

    companion object {
        @Suppress("UNCHECKED_CAST")
        fun saver(canBeSaved: (Any) -> Boolean): Saver<HeldState, Any> = listSaver(
            save = { listOf(it.opening, HashMap(it.registry.performSave())) },
            restore = { HeldState(it[0] as Long, it[1] as Map<String, List<Any?>>, canBeSaved) },
        )
    }
}

/**
 * What a sheet or a popover keeps with the window, so that the window made again finds it as it was: the detent it
 * rests at, of its sheet's, and whether it had come up. Forgotten once it has gone.
 */
internal class SheetMemory(detent: Int = 0, var up: Boolean = false) {
    /** Read as the sheet is composed, so that its grabber says which way a tap on it goes. */
    var detent by mutableIntStateOf(detent)

    fun forget() {
        detent = 0
        up = false
    }

    companion object {
        val Saver: Saver<SheetMemory, Any> = listSaver(
            save = { listOf(it.detent, it.up) },
            restore = { SheetMemory(it[0] as Int, it[1] as Boolean) },
        )
    }
}

/** Where the sheet's top stands and how it moves there: the finger's drag, a settle, its coming and going. */
@Stable
private class SheetMotion(hidden: Float) {
    var top by mutableFloatStateOf(hidden)
    var rests: List<Float> = emptyList()
    var hidden: Float = hidden
    var moved = false

    /** A drag down can send it away; otherwise it stretches past its lowest rest as past its highest. */
    var dismissible = true

    /** It has begun to come up, or was made again already up. */
    var shown = false

    /** Made again already up, it keeps to its rest at once while the window's bars come, for its first frames. */
    var restoring = false

    /** It has come up, and said so, since it was last asked to. */
    var arrived = false
    var job: Job? = null

    /** The speed a drag let go of the sheet at as it dismissed it, which its way out keeps. */
    var releaseVelocity = 0f
    private var raw = hidden

    /**
     * The finger moved the sheet by `delta` pixels, past its highest rest less and less, as UIKit's rubber band, and
     * past its lowest too while it can't be sent away.
     */
    fun dragBy(delta: Float) {
        job?.cancel()
        restoring = false
        if (!moved) raw = top
        moved = true
        raw += delta
        val highest = rests.minOrNull() ?: return
        val lowest = rests.max()
        top = when {
            raw < highest -> highest - band(highest - raw)
            !dismissible && raw > lowest -> lowest + band(raw - lowest)
            else -> raw
        }
    }

    private fun band(past: Float): Float = (1 - 1 / (past * 0.55f / BAND_LENGTH + 1)) * BAND_LENGTH

    /** Where a release at `velocity` pixels a second would carry the sheet: UIScrollView's normal deceleration. */
    fun projected(velocity: Float): Float = top + velocity / 1000f * DECELERATION / (1 - DECELERATION)

    /** The sheet's rest nearest where the release would carry it, or null where it would go. */
    fun target(velocity: Float, dismissible: Boolean): Float? {
        val projected = projected(velocity)
        val lowest = rests.maxOrNull() ?: return null
        val nearest = rests.minBy { abs(it - projected) }
        if (dismissible && abs(hidden - projected) < abs(lowest - projected) && projected > lowest) return null
        return nearest
    }

    /** The rest of the detent `detent`, the only one while the sheet has one (a form sheet, or lifted to large). */
    fun rest(detent: Int): Float = if (rests.size == 1) rests.first() else rests.getOrElse(detent) { rests.first() }

    companion object {
        const val DECELERATION = 0.998f
        const val BAND_LENGTH = 400f
    }
}

/**
 * Where a compact sheet stands in a window `width` × `height` pixels: floating `inset` in from its sides and bottom,
 * its highest rest under the status bar ([largeTop]), its lowest, and the highest it floats at, null where it always or
 * never attaches ([attaches]).
 */
@Immutable
private data class SheetGeometry(
    val width: Float,
    val height: Float,
    val inset: Float,
    val largeTop: Float,
    val lowest: Float,
    val floatingTop: Float?,
    val attaches: Boolean,
) {
    /** How attached the sheet is with its top at `top`, 0 floating to 1 at the large detent. */
    fun attachment(top: Float): Float {
        if (!attaches || floatingTop == null) return if (attaches) 1f else 0f
        return ((floatingTop - min(top, lowest)) / (floatingTop - largeTop)).coerceIn(0f, 1f)
    }

    /** The panel's size with its top at `top` and `attach` attached: it grows down to its lowest rest, then moves. */
    fun panelSize(top: Float, attach: Float): Size {
        val sideInset = inset * (1 - attach)
        return Size(width - 2 * sideInset, height - sideInset - min(top, lowest))
    }
}

@Composable
private fun SheetLayer(
    visible: Boolean,
    onDismiss: () -> Unit,
    paneTitle: String,
    detents: List<SheetDetent>,
    backdrop: MaterialBackdrop?,
    modifier: Modifier,
    memory: SheetMemory,
    onGone: () -> Unit,
    detent: SheetDetent?,
    onDetentChange: (SheetDetent) -> Unit,
    dismissible: Boolean,
    onShown: () -> Unit,
    grabber: Boolean,
    page: Boolean,
    lit: Boolean,
    content: @Composable () -> Unit,
) {
    val density = LocalDensity.current
    val colors = PeekTheme.colors
    // What the sheet holds, composed in one place as a form and in another as a phone's sheet, goes from one to the other
    // as it is, and what it saved is found again in a window made anew: movable content saves under its own root rather
    // than where it is, as when a foldable shuts on a half-filled sheet.
    val holding by rememberUpdatedState(content)
    val held = remember { movableContentOf { holding() } }
    val scope = rememberCoroutineScope()
    val view = LocalView.current
    val menus = remember { SheetMenus() }
    val showing by rememberUpdatedState(visible)
    val dismiss by rememberUpdatedState(onDismiss)
    val canDismiss by rememberUpdatedState(dismissible)
    BoxWithConstraints(Modifier.fillMaxSize()) {
        val width = constraints.maxWidth.toFloat()
        val height = constraints.maxHeight.toFloat()
        val regular = maxWidth >= REGULAR_WIDTH && maxHeight >= REGULAR_HEIGHT
        val insets = SheetInsets.sheet(maxWidth)
        var backProgress by remember { mutableFloatStateOf(0f) }
        var fitted by remember { mutableFloatStateOf(0f) }
        // Whether what the sheet holds has the focus, a field it would type in.
        var focused by remember { mutableStateOf(false) }

        val bars = WindowInsets.systemBars.union(WindowInsets.displayCutout)
        val safeTop = bars.getTop(density).toFloat()
        val inset = with(density) { FLOAT_INSET.toPx() }
        val largeTop = max(safeTop, with(density) { LARGE_MIN_TOP.toPx() })
        val ime = WindowInsets.ime
        val keyboard by remember(ime, density) { derivedStateOf { ime.getBottom(density) > 0 } }
        // The regular window's sheet, the form or the page sheet. The page sheet keeps PAGE_GAP from the window's top and
        // bottom, or the bars' room where it is more, as the iPad's keeps its safe area's top and covers its home
        // indicator, and stands PAGE_WIDE_DROP lower in a window wider than it is tall.
        val pageHighest = with(density) { max(safeTop, PAGE_GAP.toPx()) }
        val pageTop = with(density) { if (width > height) pageHighest + PAGE_WIDE_DROP.toPx() else pageHighest }
        val formWidth = with(density) {
            if (page) min(width, height) - 2 * PAGE_SIDE.toPx() else min(FORM_WIDTH.toPx(), width - 2 * FORM_MARGIN.toPx())
        }
        val formRoom = with(density) { height - safeTop - bars.getBottom(this) - 2 * FORM_MARGIN.toPx() }
        val formHeight = when {
            page -> with(density) { height - pageTop - max(bars.getBottom(this).toFloat(), PAGE_GAP.toPx()) }
            // A fitted sheet's form is as tall as what it holds (`.form.fitted(horizontal: false, vertical: true)`).
            SheetDetent.Fitted in detents && fitted > 0 -> min(fitted, formRoom)
            else -> min(with(density) { FORM_HEIGHT.toPx() }, formRoom)
        }
        // The highest it stands in a regular window, above a keyboard as on its own.
        val formHighest = if (page) pageHighest else safeTop
        // Low as a phone on its side, the sheet stands at its large detent, as iOS's does in compact height; and a
        // keyboard up for what it holds takes it there, as UIKit lifts a sheet clear of it. A keyboard still going
        // down from a field the sheet came over leaves it at its own detent.
        val compactHeight = maxHeight < REGULAR_HEIGHT
        val lifted = !regular && (compactHeight || keyboard && focused && SheetDetent.Large in detents)
        val rests = when {
            regular -> listOf(if (page) pageTop else max(safeTop, (height - formHeight) / 2))
            lifted -> listOf(largeTop)
            else -> detents.map { detent ->
                when (detent) {
                    SheetDetent.Large -> largeTop
                    SheetDetent.Medium -> height * MEDIUM_TOP
                    is SheetDetent.Height -> height - inset - with(density) { detent.height.toPx() }
                    SheetDetent.Fitted -> if (fitted > 0) height - inset - fitted * (width - 2 * inset) / width else height * MEDIUM_TOP
                }.coerceAtLeast(largeTop)
            }
        }
        val motion = remember {
            SheetMotion(height).apply {
                this.rests = rests
                if (memory.up) {
                    top = rest(memory.detent)
                    restoring = true
                }
            }
        }
        motion.hidden = height
        motion.rests = rests
        motion.dismissible = dismissible
        // The detent asked for, which it comes up at, unless the window made again finds it up already.
        val requested = detent?.let { detents.indexOf(it) }?.takeIf { it >= 0 }
        if (requested != null && !motion.shown && !memory.up) memory.detent = requested
        val firstRest = rests.first()
        val lowest = rests.max()
        val floatingTop = rests.filter { it > largeTop + 0.5f }.minOrNull()
        val attaches = !regular && (compactHeight || SheetDetent.Large in detents)
        val geometry = SheetGeometry(width, height, inset, largeTop, lowest, floatingTop, attaches)
        // Read as the sheet is laid out and drawn, so that it moves without being composed again.
        val attachment = remember(geometry, motion) { { geometry.attachment(motion.top) } }
        val presence = remember(motion, height, firstRest) { { ((height - motion.top) / (height - firstRest).coerceAtLeast(1f)).coerceIn(0f, 1f) } }
        // How far the predictive back gesture has taken the panel down, a part of its height.
        val backOffset = { if (regular) backProgress * BACK_TRAVEL * formHeight else backProgress * BACK_TRAVEL * geometry.panelSize(motion.top, attachment()).height }

        val reduceMotion = PeekTheme.reduceMotion
        fun animateTo(target: Float, velocity: Float, spec: AnimationSpec<Float>, then: () -> Unit = {}) {
            motion.job?.cancel()
            motion.job = scope.launch {
                animate(motion.top, target, velocity, spec) { value, _ -> motion.top = value }
                then()
            }
        }
        // Up at a rest: said once each time it comes up, whichever way it got there.
        fun arrive() {
            memory.up = true
            if (showing && !motion.arrived) {
                motion.arrived = true
                onShown()
            }
        }
        fun settle(velocity: Float) {
            if (!motion.moved) return
            motion.moved = false
            val target = motion.target(velocity, dismissible)
            if (target == null) {
                motion.releaseVelocity = velocity
                dismiss()
            } else {
                // The detent the finger chose, unless the sheet stands at its only rest for now.
                val chosen = motion.rests.indexOf(target)
                if (motion.rests.size == detents.size && chosen >= 0) {
                    memory.detent = chosen
                    onDetentChange(detents[chosen])
                }
                memory.up = true
                animateTo(target, velocity, Motion.snappy(DETENT_DURATION)) { arrive() }
            }
        }
        val settling by rememberUpdatedState<(Float) -> Unit> { settle(it) }

        val focus = LocalFocusManager.current
        val keyboardController = LocalSoftwareKeyboardController.current
        // Comes up to its detent once laid out, and goes down past the window's bottom once dismissed, letting go of
        // the focus as it starts to (the keyboard goes with it, as UIKit ends editing as a sheet starts to go). Made
        // again with the window already up, it stays where it is.
        LaunchedEffect(visible) {
            if (visible) {
                if (motion.restoring) {
                    motion.shown = true
                    repeat(RESTORING_FRAMES) { withFrameNanos {} }
                    motion.restoring = false
                    arrive()
                    return@LaunchedEffect
                }
                // Opened again on its way out after the back gesture: from where the gesture left it.
                if (backProgress != 0f) {
                    motion.job?.cancel()
                    motion.top += backOffset()
                    backProgress = 0f
                }
                withFrameNanos {}
                animateTo(motion.rest(memory.detent), 0f, Motion.smooth(PRESENT_DURATION)) { arrive() }
                motion.shown = true
            } else {
                if (focused) {
                    focus.clearFocus(force = true)
                    keyboardController?.hide()
                }
                memory.forget()
                motion.arrived = false
                val velocity = motion.releaseVelocity
                motion.releaseVelocity = 0f
                animateTo(motion.hidden, velocity, Motion.smooth(PRESENT_DURATION)) { onGone() }
            }
        }
        // A keyboard, or a resize, moves the sheet to its detent's rest as it now is.
        LaunchedEffect(rests) {
            if (lifted && !compactHeight) {
                detents.indexOf(SheetDetent.Large).takeIf { it >= 0 && it != memory.detent }?.let {
                    memory.detent = it
                    onDetentChange(SheetDetent.Large)
                }
            }
            if (!visible || !motion.shown || motion.moved) return@LaunchedEffect
            val target = motion.rest(memory.detent)
            if (motion.restoring) {
                motion.top = target
                return@LaunchedEffect
            }
            if (abs(target - motion.top) < 1f) return@LaunchedEffect
            animateTo(target, 0f, if (reduceMotion) Motion.smooth(0.2) else Motion.snappy(DETENT_DURATION)) { arrive() }
        }

        // Asked for another detent, it moves there.
        LaunchedEffect(requested) {
            if (requested == null || requested == memory.detent) return@LaunchedEffect
            memory.detent = requested
            if (!visible || !motion.shown || motion.moved) return@LaunchedEffect
            animateTo(motion.rest(requested), 0f, if (reduceMotion) Motion.smooth(0.2) else Motion.snappy(DETENT_DURATION)) { arrive() }
        }

        // The grabber, but in a window lower than 480, where the sheet stands at its large detent as iOS's does in
        // compact height with none, and under another sheet, as UIKit hides the one under it.
        val layersAbove = LocalLayersAbove.current
        val stacked by remember(layersAbove) { derivedStateOf { layersAbove().any { it is SheetKey } } }
        val showsGrabber = grabber && !compactHeight && !stacked
        // The detent a tap on the grabber goes to, as UIKit's grabber cycles them: the next larger, after the largest
        // the smallest. None while the sheet has one rest, a form or lifted to large.
        val toggle = if (rests.size < 2 || rests.size != detents.size) null else {
            val at = memory.detent.coerceIn(rests.indices)
            val larger = rests.indices.filter { rests[it] < rests[at] - 0.5f }.maxByOrNull { rests[it] }
            val next = larger ?: rests.indices.maxBy { rests[it] }
            if (next == at) null else GrabberToggle(expands = larger != null) {
                if (!visible || !motion.shown || motion.moved) return@GrabberToggle
                memory.detent = next
                onDetentChange(detents[next])
                animateTo(motion.rest(next), 0f, if (reduceMotion) Motion.smooth(0.2) else Motion.snappy(DETENT_DURATION)) { arrive() }
            }
        }

        // While it can't be sent away, the back goes nowhere, rather than to what is under it.
        BackHandler(enabled = visible && !dismissible) {}
        PredictiveBackHandler(enabled = visible && dismissible) { progress ->
            try {
                progress.collect { backProgress = it.progress }
                dismiss()
            } catch (error: CancellationException) {
                backProgress = 0f
                throw error
            }
        }

        val connection = remember(motion) {
            object : NestedScrollConnection {
                override fun onPreScroll(available: Offset, source: NestedScrollSource): Offset {
                    if (source != NestedScrollSource.UserInput || available.y >= 0) return Offset.Zero
                    val highest = motion.rests.minOrNull() ?: return Offset.Zero
                    if (motion.top <= highest + 0.5f) return Offset.Zero
                    val used = max(available.y, highest - motion.top)
                    motion.dragBy(used)
                    return Offset(0f, used)
                }

                override fun onPostScroll(consumed: Offset, available: Offset, source: NestedScrollSource): Offset {
                    if (source != NestedScrollSource.UserInput || available.y <= 0) return Offset.Zero
                    motion.dragBy(available.y)
                    return Offset(0f, available.y)
                }

                override suspend fun onPreFling(available: Velocity): Velocity {
                    if (!motion.moved) return Velocity.Zero
                    settling(available.y)
                    return available
                }
            }
        }
        val drag = rememberDraggableState { motion.dragBy(it) }

        val displayRadius = remember(view) {
            view.rootWindowInsets?.getRoundedCorner(RoundedCorner.POSITION_BOTTOM_LEFT)?.radius?.toFloat() ?: 0f
        }
        // While a menu is open over it, TalkBack reaches only the menu.
        val hidden = if (menus.content != null) Modifier.clearAndSetSemantics {} else Modifier
        val grabberTap by rememberUpdatedState(if (showsGrabber) toggle else null)
        val sheetModifier = Modifier
            .semantics { this.paneTitle = paneTitle }
            .onFocusChanged { focused = it.hasFocus }
            .nestedScroll(connection)
            .draggable(drag, Orientation.Vertical, onDragStopped = { settle(it) })
            .pointerInput(Unit) {
                // A tap on the grabber's target, which the sheet hears so that a drag there is its own as anywhere
                // else: a node of the grabber's, moving with the sheet under the finger, would lose some of the drag.
                detectTapGestures { at ->
                    val half = GRABBER_TARGET_WIDTH.toPx() / 2
                    if (abs(at.x - size.width / 2f) <= half && at.y <= GRABBER_TARGET_HEIGHT.toPx()) grabberTap?.run()
                }
            }
            .then(hidden)
            .underMenu(menus)

        // The dim and the sheet: a layer over the tab, which the glass of an alert over the sheet blurs with the tab.
        val layer = if (backdrop != null) Modifier.materialBackdropLayer(backdrop) else Modifier
        val dim = if (colors.dark) DIM_DARK else DIM_LIGHT
        val standsUp = lit && colors.dark
        val statusBar = WindowInsets.statusBars
        Box(Modifier.fillMaxSize().then(layer)) {
            // The dim, which a tap dismisses the sheet from, but in the status bar's strip: the layer covers the window
            // from its top, so a tap's place in it is its place in the window.
            Box(
                Modifier
                    .fillMaxSize()
                    .graphicsLayer { alpha = presence() }
                    .background(Color.Black.copy(alpha = dim))
                    .pointerInput(statusBar) {
                        detectTapGestures { if (showing && canDismiss && it.y >= statusBar.getTop(this)) dismiss() }
                    }
                    .clearAndSetSemantics {},
            )
            if (regular) {
                val shape = ContinuousRoundedShape(FORM_RADIUS)
                val ground = remember(colors) { @Composable { bounds: Modifier -> Box(bounds.background(colors.groupedBackground)) } }
                // Half the keyboard higher, as high as it goes at most, as the keyboard moves, and back with the sheet on
                // its way down: the form in the middle of the window above the keyboard.
                val raised = { min(ime.getBottom(density) / 2f, firstRest - formHighest).coerceAtLeast(0f) * presence() }
                Box(
                    Modifier
                        .placedAt({ Size(formWidth, formHeight) }) { Offset((width - formWidth) / 2, motion.top + backOffset() - raised()) }
                        .testTag(SHEET_PANEL)
                        .then(modifier)
                        .dropShadow(shape, SHEET_SHADOW)
                        .clip(shape)
                        .background(colors.groupedBackground)
                        .then(sheetModifier),
                ) {
                    CompositionLocalProvider(
                        LocalSheetAttachment provides { 1f }, LocalSheetMenus provides menus,
                        LocalSheetInsets provides SheetInsets.sheet(if (page) with(density) { formWidth.toDp() } else FORM_WIDTH, reachesBottom = false),
                        LocalSheetGround provides ground, LocalInSheet provides lit, LocalSheetFoot provides null,
                    ) {
                        if (SheetDetent.Fitted in detents) Box(Modifier.fillMaxSize().measureFitted { fitted = it }) { held() } else held()
                        // Over what it holds, whose ground would hide them.
                        if (standsUp) LitEdge(shape, Modifier.matchParentSize())
                        if (showsGrabber) Grabber(toggle, Modifier.align(Alignment.TopCenter))
                    }
                }
            } else {
                val floatingRadius = max(displayRadius - inset, with(density) { TOP_RADIUS.toPx() })
                val shape = remember(floatingRadius, attachment) { SheetShape(floatingRadius, attachment) }
                val glassDim = remember(presence, dim) { { dim * presence() } }
                val scale = remember(geometry, attachment) { { (width - 2 * inset * (1 - attachment())) / width } }
                // What it holds, drawn smaller as it floats, is touched in Android's 48 across on the screen, not 46.
                val viewConfiguration = LocalViewConfiguration.current
                val touch = remember(viewConfiguration, geometry) { viewConfiguration.scaledTouch(width / (width - 2 * inset)) }
                // Drawn again in what is scaled, it is scaled back, so that its glass blurs the window where it is.
                val ground = remember(scale, attachment, backdrop, glassDim, colors) {
                    @Composable { bounds: Modifier ->
                        Box(bounds.scaledFrom { 1 / scale() }) {
                            FloatingGlass(RectangleShape, backdrop, attachment, Modifier.fillMaxSize(), glassDim)
                            Box(Modifier.fillMaxSize().drawBehind { drawRect(colors.groupedBackground, alpha = attachment()) })
                        }
                    }
                }
                Box(
                    Modifier
                        .placedAt({ geometry.panelSize(motion.top, attachment()) }) {
                            // Down to its lowest rest it grows; past it, and down with the back gesture, it moves.
                            val attach = attachment()
                            val layoutTop = min(motion.top, lowest)
                            val panelHeight = geometry.panelSize(motion.top, attach).height
                            Offset(inset * (1 - attach), layoutTop + (motion.top - layoutTop + backProgress * BACK_TRAVEL * panelHeight))
                        }
                        .testTag(SHEET_PANEL)
                        .then(modifier)
                        .dropShadow(shape, SHEET_SHADOW)
                        .then(sheetModifier),
                ) {
                    // The glass it floats on, giving way to the opaque ground as it attaches.
                    FloatingGlass(shape, backdrop, attachment, Modifier.matchParentSize(), glassDim)
                    Box(
                        Modifier
                            .matchParentSize()
                            .clip(shape)
                            .drawBehind { drawRect(colors.groupedBackground, alpha = attachment()) },
                    )
                    val foot = remember { SheetFoot() }
                    val bar = WindowInsets.navigationBars
                    Box(Modifier.matchParentSize().clip(shape)) {
                        CompositionLocalProvider(
                            LocalSheetAttachment provides attachment, LocalSheetMenus provides menus, LocalSheetInsets provides insets,
                            LocalSheetGround provides ground, LocalInSheet provides lit, LocalSheetFoot provides foot,
                        ) {
                            // Floating, the sheet is its attached self made smaller to its width, as UIKit draws it: laid
                            // out across the whole window, and scaled into the inset panel. What it holds stands above
                            // the navigation bar, unless it keeps clear of it itself.
                            Box(
                                Modifier
                                    .fillMaxSize()
                                    .scaledFrom(scale)
                                    .then(if (SheetDetent.Fitted in detents) Modifier.measureFitted { fitted = it } else Modifier)
                                    .sheetFootRoom(foot, bar),
                            ) { CompositionLocalProvider(LocalViewConfiguration provides touch) { held() } }
                            if (standsUp) LitEdge(shape, Modifier.matchParentSize())
                            if (showsGrabber) Grabber(toggle, Modifier.align(Alignment.TopCenter))
                        }
                    }
                }
            }
        }
        val above = remember(backdrop) { backdrop?.layered() }
        CompositionLocalProvider(LocalMaterialBackdrop provides above) { menus.Menu() }
    }
}

/**
 * The glass a sheet floats on ([SheetGlass]), fading out as it attaches ([attachment]) and gone once it has, composed
 * again only as it comes or goes.
 */
@Composable
private fun FloatingGlass(shape: Shape, backdrop: MaterialBackdrop?, attachment: () -> Float, modifier: Modifier, dim: () -> Float) {
    val floating by remember(attachment) { derivedStateOf { attachment() < 1f } }
    if (floating) SheetGlass(shape, backdrop, modifier.graphicsLayer { alpha = 1 - attachment() }, dim)
}

/**
 * The compact sheet's outline: its top corners, and its bottom ones concentric with the display's while it floats,
 * `floatingRadius` then, squaring off as it attaches ([attachment], read as it is outlined). Its size follows the
 * attachment, so it is outlined again as that changes.
 */
private class SheetShape(private val floatingRadius: Float, private val attachment: () -> Float) : Shape {
    override fun createOutline(size: Size, layoutDirection: LayoutDirection, density: Density): Outline {
        val bottom = with(density) { (floatingRadius * (1 - attachment())).toDp() }
        return UnevenContinuousRoundedShape(TOP_RADIUS, bottom, bottom, TOP_RADIUS).createOutline(size, layoutDirection, density)
    }
}

/** The panel [size] pixels in the whole window, at the offset [at] gives, both read as it is laid out. */
private fun Modifier.placedAt(size: () -> Size, at: () -> Offset): Modifier =
    this.then(
        Modifier.layout { measurable, constraints ->
            val (width, height) = size()
            val placeable = measurable.measure(Constraints.fixed(width.toInt().coerceAtLeast(0), height.toInt().coerceAtLeast(0)))
            layout(constraints.maxWidth, constraints.maxHeight) {
                val (x, y) = at()
                placeable.place(x.toInt(), y.toInt())
            }
        },
    )

/**
 * This configuration with touch targets [factor] times as large as its own, for what is drawn 1 / [factor] its size,
 * so that Android's 48 stays 48 on the screen.
 */
private fun ViewConfiguration.scaledTouch(factor: Float): ViewConfiguration {
    val touch = minimumTouchTargetSize * factor
    return object : ViewConfiguration by this {
        override val minimumTouchTargetSize: DpSize get() = touch
    }
}

/**
 * Lays the content out larger by 1 / [scale] and draws it scaled by it from its top leading corner, so that it fills
 * the room it is given as if laid out in a larger one.
 */
private fun Modifier.scaledFrom(scale: () -> Float): Modifier = this.then(
    Modifier.layout { measurable, constraints ->
        val factor = scale().coerceIn(0.5f, 2f)
        val placeable = measurable.measure(
            Constraints.fixed((constraints.maxWidth / factor).roundToInt(), (constraints.maxHeight / factor).roundToInt()),
        )
        layout(constraints.maxWidth, constraints.maxHeight) {
            placeable.placeWithLayer(0, 0) {
                scaleX = factor
                scaleY = factor
                transformOrigin = TransformOrigin(0f, 0f)
            }
        }
    },
)

/**
 * Reports the height the content needs, laid out with all the room it could have, for [SheetDetent.Fitted], whose
 * content must answer intrinsic measurements (no lazy list or `BoxWithConstraints` in it).
 */
private fun Modifier.measureFitted(report: (Float) -> Unit): Modifier = this.then(
    Modifier.layout { measurable, constraints ->
        val needed = measurable.maxIntrinsicHeight(constraints.maxWidth)
        report(needed.toFloat())
        val placeable = measurable.measure(constraints)
        layout(placeable.width, placeable.height) { placeable.place(0, 0) }
    },
)

/**
 * The glass a sheet floats on, and a popover stands on: iOS 26's large glass ([LargeGlassSurface]). The iPhone's glass
 * blurs the window dimmed under it, where [backdrop] is the window as it is: in light, the dim is laid over the glass as
 * the glass would show it, its face's own colour for black at the dim's strength, `dim()`. In dark, the iPhone's sheet
 * is lighter than its glass would make of the dimmed window, and comes closest without it.
 */
@Composable
internal fun SheetGlass(shape: Shape, backdrop: MaterialBackdrop?, modifier: Modifier, dim: () -> Float = { 0f }) {
    val colors = PeekTheme.colors
    LargeGlassSurface(shape, modifier, backdrop, behind = colors.groupedBackground)
    if (colors.dark) return
    val black = GlassFace.of(colors.highContrast, PeekTheme.reduceTransparency).recipe(false).over(Color.Black, 400f)
    Box(modifier.clip(shape).drawBehind { drawRect(black, alpha = dim()) })
}

/**
 * A lit sheet's top edge in dark, `SheetGround`'s: one dp of the lamp's light across its top, cut by the [shape]'s
 * corners ([sheetEdgePath]).
 */
@Composable
private fun LitEdge(shape: Shape, modifier: Modifier) {
    // Outlined again as the shape squares off on attaching.
    Box(
        modifier.drawWithCache {
            val edge = sheetEdgePath(shape, size, this)
            onDrawBehind { drawPath(edge, Lamplight.copy(alpha = SHEET_EDGE_OPACITY)) }
        },
    )
}

/** A tap on the grabber, a finger's or TalkBack's: to the next detent, a larger one where it [expands]. */
private class GrabberToggle(val expands: Boolean, val run: () -> Unit)

/**
 * `.presentationDragIndicator(.visible)`: 36 × 5, 5 under the sheet's top, in a target 72 × 20 from the sheet's top
 * that takes a finger and TalkBack's focus, as UIKit's grabber takes more than its pill. Where the sheet has detents to
 * go to, a tap there takes it to the next ([toggle]), as UIKit's grabber cycles them, the sheet hearing it; a drag there
 * drags the sheet. TalkBack reaches it first in the sheet, as VoiceOver does the iPhone's ("Sheet grabber, button"), in
 * the system's words for one (Material's "Drag handle"), in the app's language; with detents to go to, it is a button
 * whose double tap does as a tap, heard as expanding or collapsing the sheet, as VoiceOver's hint says.
 */
@Composable
private fun Grabber(toggle: GrabberToggle?, modifier: Modifier) {
    val words = appLanguageResources()
    val name = words.getString(MaterialR.string.m3c_bottom_sheet_drag_handle_description)
    val action = toggle?.let {
        words.getString(if (it.expands) MaterialR.string.m3c_bottom_sheet_expand_description else MaterialR.string.m3c_bottom_sheet_collapse_description)
    }
    Box(
        modifier
            .size(GRABBER_TARGET_WIDTH, GRABBER_TARGET_HEIGHT)
            .testTag(SHEET_GRABBER)
            .clearAndSetSemantics {
                contentDescription = name
                traversalIndex = -2f
                if (toggle != null) {
                    role = Role.Button
                    onClick(action) {
                        toggle.run()
                        true
                    }
                }
            },
    ) {
        Box(
            Modifier
                .align(Alignment.TopCenter)
                .padding(top = GRABBER_TOP)
                .size(GRABBER_WIDTH, GRABBER_HEIGHT)
                .background(PeekTheme.colors.grabber, ContinuousRoundedShape(GRABBER_HEIGHT / 2)),
        )
    }
}

/** The sheet's drag indicator ([Grabber]). */
const val SHEET_GRABBER = "sheet.grabber"

/** The window is regular this wide and this tall, as the iPhone's size classes would have it. */
internal val REGULAR_WIDTH = 600.dp
internal val REGULAR_HEIGHT = 480.dp

/** The medium detent's top, as a part of the window's height, measured on the iPhone's screenshots. */
private const val MEDIUM_TOP = 0.4714f
private val FLOAT_INSET = 8.dp
private val LARGE_MIN_TOP = 10.dp
private val TOP_RADIUS = 38.dp
/** `.presentationSizing(.form)` on iPadOS 26. */
private val FORM_WIDTH = 580.dp
private val FORM_HEIGHT = 660.dp
private val FORM_MARGIN = 20.dp
private val FORM_RADIUS = 38.dp
/**
 * `.pageSheet` on iPadOS 26: the window's shorter side less PAGE_SIDE on each side, PAGE_GAP from its top and bottom at
 * least, and PAGE_WIDE_DROP lower in a window wider than it is tall, measured on the iPad.
 */
private val PAGE_SIDE = 52.dp
private val PAGE_GAP = 32.dp
private val PAGE_WIDE_DROP = 44.dp
private val GRABBER_TOP = 5.dp
private val GRABBER_WIDTH = 36.dp
private val GRABBER_HEIGHT = 5.dp

/** What takes a finger and TalkBack's focus round the grabber, from the sheet's top. */
private val GRABBER_TARGET_WIDTH = 72.dp
private val GRABBER_TARGET_HEIGHT = 20.dp
private const val DIM_LIGHT = 0.2f
private const val DIM_DARK = 0.5f
private const val PRESENT_DURATION = 0.5
private const val DETENT_DURATION = 0.4
/** How many frames a sheet made again with the window keeps to its rest at once, while the window's bars come. */
private const val RESTORING_FRAMES = 2
/** How far down the predictive back gesture takes the sheet, as a part of its height. */
private const val BACK_TRAVEL = 0.1f
private val SHEET_SHADOW = swiftUiShadow(Color.Black.copy(alpha = 0.12f), radius = 20.dp, y = 0.dp)

/** The sheet's panel, the dim around it aside. */
const val SHEET_PANEL = "sheet.panel"
