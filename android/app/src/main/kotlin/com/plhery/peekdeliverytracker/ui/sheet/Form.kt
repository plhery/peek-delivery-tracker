package com.plhery.peekdeliverytracker.ui.sheet

import androidx.activity.compose.BackHandler
import androidx.compose.animation.core.Animatable
import androidx.compose.foundation.IndicationNodeFactory
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.interaction.InteractionSource
import androidx.compose.foundation.interaction.PressInteraction
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.systemBars
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.draw.dropShadow
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Outline
import androidx.compose.ui.graphics.RectangleShape
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.graphics.TransformOrigin
import androidx.compose.ui.graphics.drawOutline
import androidx.compose.ui.graphics.drawscope.ContentDrawScope
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.Layout
import androidx.compose.ui.layout.boundsInWindow
import androidx.compose.ui.layout.layout
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.layout.positionInWindow
import androidx.compose.ui.node.CompositionLocalConsumerModifierNode
import androidx.compose.ui.node.DelegatableNode
import androidx.compose.ui.node.DrawModifierNode
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.onClick
import androidx.compose.ui.semantics.paneTitle
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Constraints
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.plhery.peekdeliverytracker.core.ExperimentalPalette
import com.plhery.peekdeliverytracker.ui.AccessibilityFocus
import com.plhery.peekdeliverytracker.ui.accessibilityFocus
import com.plhery.peekdeliverytracker.ui.fadesUnderTheButtons
import com.plhery.peekdeliverytracker.ui.readFirst
import com.plhery.peekdeliverytracker.ui.deliveries.localized
import com.plhery.peekdeliverytracker.ui.draw.CapsuleShape
import com.plhery.peekdeliverytracker.ui.draw.ContinuousRoundedShape
import com.plhery.peekdeliverytracker.ui.symbols.PeekSymbol
import com.plhery.peekdeliverytracker.ui.theme.ControlHighlight
import com.plhery.peekdeliverytracker.ui.theme.ControlMarks
import com.plhery.peekdeliverytracker.ui.theme.DynamicTypeSize
import com.plhery.peekdeliverytracker.ui.theme.GlassSurface
import com.plhery.peekdeliverytracker.ui.theme.IosTextStyle
import com.plhery.peekdeliverytracker.ui.theme.MaterialBackdrop
import com.plhery.peekdeliverytracker.ui.theme.Motion
import com.plhery.peekdeliverytracker.ui.theme.PeekColors
import com.plhery.peekdeliverytracker.ui.theme.PeekTheme
import com.plhery.peekdeliverytracker.ui.theme.PressStyle
import com.plhery.peekdeliverytracker.ui.theme.ProvideDynamicTypeSize
import com.plhery.peekdeliverytracker.ui.theme.button
import com.plhery.peekdeliverytracker.ui.theme.drawMarks
import com.plhery.peekdeliverytracker.ui.theme.materialBackdrop
import com.plhery.peekdeliverytracker.ui.theme.oneLine
import com.plhery.peekdeliverytracker.ui.theme.rememberMaterialBackdrop
import com.plhery.peekdeliverytracker.ui.theme.sfLines
import com.plhery.peekdeliverytracker.ui.theme.swiftUiShadow
import kotlin.math.max
import kotlin.math.roundToInt
import kotlinx.coroutines.launch

/**
 * A `NavigationStack` in a sheet or a popover with a `Form` in it: the inline bar, its title in the middle, or as near
 * it as keeps clear of its buttons, the confirmation on a glass capsule at its trailing end
 * (`ToolbarItem(placement: .confirmationAction)`, semibold) and, where there is one, the [cancellation] on another at
 * its leading end (`.cancellationAction`), over the form, which scrolls under the bar and fades out under it once it
 * has. A button that is off ([confirmEnabled], [cancelEnabled]) is greyed and takes no tap. TalkBack reads the title as
 * a heading, and the confirmation as [spokenConfirmation] where its word is short for the title's sake.
 */
@Composable
internal fun SheetPage(
    title: String,
    confirmation: String,
    onConfirm: () -> Unit,
    modifier: Modifier = Modifier,
    confirmTag: String? = null,
    confirmEnabled: Boolean = true,
    spokenConfirmation: String? = null,
    cancellation: String? = null,
    onCancel: () -> Unit = {},
    cancelEnabled: Boolean = true,
    cancelTag: String? = null,
    content: @Composable ColumnScope.() -> Unit,
) {
    val scroll = rememberScrollState()
    val backdrop = rememberMaterialBackdrop()
    val insets = LocalSheetInsets.current
    val bottom = sheetBottomInset()
    val barTop = insets.barTop
    val barHeight = barTop + BAR_ROW
    val ground = LocalSheetGround.current
    Box(modifier.fillMaxSize()) {
        Box(Modifier.fillMaxSize().materialBackdrop(backdrop)) {
            // The sheet, drawn again where the confirmation's glass can take it on, as the iPhone's does: its tint
            // over the glass, or its lighter grey on the grouped ground in dark.
            ground?.invoke(Modifier.fillMaxSize())
            // The field with the focus, in view above the keyboard and clear of the bar, as a Form scrolls its field
            // above the iPhone's.
            KeyboardScrollColumn(
                Modifier.fillMaxSize().fadesUnderTheButtons(),
                scroll,
                top = barHeight,
                bottom = bottom,
                contentModifier = Modifier.padding(top = barHeight, bottom = FORM_BOTTOM + bottom),
                content = content,
            )
        }
        FormScrollEdge(barHeight) { scroll.value.toFloat() }
        // The title in the middle of the bar, or as near it as clears the confirmation, and cut short where even
        // the room before the confirmation is too little. The bar's words stand at the default text size whatever the
        // reader's, as UIKit's inline title and bar buttons do.
        ProvideDynamicTypeSize(DynamicTypeSize.Large) {
            FormBar(
                title, Modifier.fillMaxWidth().padding(top = barTop).height(BAR_ROW),
                confirmation = { BarButton(confirmation, onConfirm, backdrop, FontWeight.SemiBold, confirmEnabled, confirmTag, spokenConfirmation) },
                cancellation = cancellation?.let { { BarButton(it, onCancel, backdrop, FontWeight.Normal, cancelEnabled, cancelTag) } },
            )
        }
    }
}

/**
 * The form's bar: [title] in the middle, or as near it as keeps clear of the [confirmation] at its trailing end and of
 * the [cancellation] at its leading one, cut short where even that room is too little. Where the two buttons are too
 * wide for the bar together, they share it ([barButtonRooms]) and leave the title none.
 */
@Composable
internal fun FormBar(
    title: String,
    modifier: Modifier,
    confirmation: @Composable () -> Unit,
    cancellation: (@Composable () -> Unit)?,
) {
    val insets = LocalSheetInsets.current
    Layout(
        content = {
            Text(
                title,
                Modifier.semantics { heading() },
                color = PeekTheme.colors.label,
                style = PeekTheme.type.headline.oneLine(),
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )
            confirmation()
            cancellation?.invoke()
        },
        // Read before the form that scrolls under it, as the inline bar is and VoiceOver reads a navigation bar.
        modifier = modifier.readFirst(),
    ) { measurables, constraints ->
        val loose = constraints.copy(minWidth = 0, minHeight = 0)
        val width = constraints.maxWidth
        val height = constraints.maxHeight
        val side = insets.barSide.roundToPx()
        val gap = TITLE_GAP.roundToPx()
        val room = width - 2 * side
        val canceller = measurables.getOrNull(2)
        val (buttonRoom, cancelRoom) = when (canceller) {
            null -> room to 0
            else -> barButtonRooms(room - gap, measurables[1].maxIntrinsicWidth(height), canceller.maxIntrinsicWidth(height))
        }
        val button = measurables[1].measure(loose.copy(maxWidth = max(0, buttonRoom)))
        val cancel = canceller?.measure(loose.copy(maxWidth = max(0, cancelRoom)))
        val buttonStart = width - side - button.width
        val titleStart = if (cancel == null) side else side + cancel.width + gap
        val titleEnd = buttonStart - gap
        val heading = measurables[0].measure(loose.copy(maxWidth = max(0, titleEnd - titleStart)))
        layout(width, height) {
            val x = ((width - heading.width) / 2f).roundToInt().coerceAtMost(titleEnd - heading.width).coerceAtLeast(titleStart)
            heading.place(x, ((height - heading.height) / 2f).roundToInt())
            button.place(buttonStart, ((height - button.height) / 2f).roundToInt())
            cancel?.place(side, ((height - cancel.height) / 2f).roundToInt())
        }
    }
}

/**
 * How wide the confirmation and the cancellation may be in a bar `room` wide between them: as wide as their words
 * where both fit, else at least half each, one narrower than its half keeping its width and the other the rest, their
 * words cut short, so neither runs over the other.
 */
internal fun barButtonRooms(room: Int, confirmation: Int, cancellation: Int): Pair<Int, Int> {
    val half = room / 2
    return when {
        confirmation + cancellation <= room -> confirmation to cancellation
        cancellation <= half -> room - cancellation to cancellation
        confirmation <= half -> confirmation to room - confirmation
        else -> room - half to half
    }
}

/**
 * A button of the bar on its glass capsule: the confirmation `.fontWeight(.semibold)`, greyed while it is off, its
 * words cut short where the bar is too narrow for them. TalkBack reads [spoken] where the words say less.
 */
@Composable
internal fun BarButton(
    title: String,
    onClick: () -> Unit,
    backdrop: MaterialBackdrop,
    weight: FontWeight,
    enabled: Boolean,
    tag: String?,
    spoken: String? = null,
) {
    val colors = PeekTheme.colors
    GlassSurface(CapsuleShape, Modifier.heightIn(min = BAR_ROW), backdrop) {
        Box(
            Modifier
                .heightIn(min = BAR_ROW)
                .then(if (tag != null) Modifier.testTag(tag) else Modifier)
                .button(interactionSource = null, indication = RowHighlight.Capsule, enabled = enabled, role = Role.Button, onClick = onClick)
                .then(if (spoken != null) Modifier.semantics { contentDescription = spoken } else Modifier)
                .padding(horizontal = CONFIRM_PADDING),
            contentAlignment = Alignment.Center,
        ) {
            Text(
                title, color = if (enabled) colors.label else colors.tertiaryLabel,
                style = PeekTheme.type.style(IosTextStyle.Body, weight).oneLine(), maxLines = 1, overflow = TextOverflow.Ellipsis,
            )
        }
    }
}

/**
 * The inline bar's row of a stack in a sheet with no confirmation, as the carrier picker's and the browser check's: the
 * title in its middle as a heading, [leading] at its leading end (the stack's ‹, or a [BarCancel]). The title keeps as
 * clear of the trailing end as of a ‹, and moves over where [leading] is wider, as UIKit's does past a Cancel, cut short
 * where even that room is too little. Under a large title, the inline one shows as much as [titleAlpha] says, as it
 * fades in once the large one has scrolled under the bar, and TalkBack reads the large one alone. TalkBack reaches the
 * row before what scrolls under it, as VoiceOver reaches a navigation bar's items first.
 */
@Composable
internal fun InlineBar(title: String, leading: (@Composable () -> Unit)?, modifier: Modifier = Modifier, titleAlpha: (() -> Float)? = null) {
    val insets = LocalSheetInsets.current
    Layout(
        content = {
            // At the default text size whatever the reader's, as UIKit's inline title stands.
            ProvideDynamicTypeSize(DynamicTypeSize.Large) {
                Text(
                    title,
                    if (titleAlpha == null) {
                        Modifier.semantics { heading() }
                    } else {
                        Modifier.graphicsLayer { alpha = titleAlpha() }.clearAndSetSemantics {}
                    },
                    color = PeekTheme.colors.label,
                    style = PeekTheme.type.headline.oneLine(),
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
            }
            if (leading != null) Box { leading() }
        },
        modifier = modifier.readFirst().fillMaxWidth().height(BAR_ROW),
    ) { measurables, constraints ->
        val loose = constraints.copy(minWidth = 0, minHeight = 0)
        val width = constraints.maxWidth
        val height = constraints.maxHeight
        val side = insets.barSide.roundToPx()
        val clear = (insets.barSide + BAR_ROW + TITLE_GAP).roundToPx()
        val start = measurables.getOrNull(1)?.measure(loose)
        val titleStart = max(clear, if (start == null) 0 else side + start.width + TITLE_GAP.roundToPx())
        val titleEnd = width - clear
        val heading = measurables[0].measure(loose.copy(maxWidth = max(0, titleEnd - titleStart)))
        layout(width, height) {
            val x = ((width - heading.width) / 2f).roundToInt().coerceAtMost(titleEnd - heading.width).coerceAtLeast(titleStart)
            heading.place(x, ((height - heading.height) / 2f).roundToInt())
            start?.place(side, ((height - start.height) / 2f).roundToInt())
        }
    }
}

/**
 * Cancel at an [InlineBar]'s leading end, on its glass capsule, as the bar's `.cancellationAction` stands, its glass
 * taking on [behind], what the bar stands on: the sheet's grouped ground unless said otherwise.
 */
@Composable
internal fun BarCancel(cancel: () -> Unit, tag: String, behind: Color = PeekTheme.colors.groupedBackground) {
    val colors = PeekTheme.colors
    ProvideDynamicTypeSize(DynamicTypeSize.Large) {
        GlassSurface(CapsuleShape, Modifier.heightIn(min = BAR_ROW), backdrop = null, behind = behind) {
            Box(
                Modifier
                    .heightIn(min = BAR_ROW)
                    .testTag(tag)
                    .button(interactionSource = null, indication = PressStyle.tactile(CANCEL_PRESSED), role = Role.Button, onClick = cancel)
                    .padding(horizontal = CONFIRM_PADDING),
                contentAlignment = Alignment.Center,
            ) {
                Text(localized("common.cancel"), color = colors.label, style = PeekTheme.type.body, maxLines = 1)
            }
        }
    }
}

/**
 * iOS 26's hard scroll edge on an attached sheet, over the top of a page whose bar is [barHeight] tall: once what is
 * under the bar has scrolled ([scrolled], in pixels), a band the cells' colour, which leaves a ghost of what is under
 * it, down to a hairline EDGE_BELOW under the bar. At the accessibility sizes the band is solid: iOS blurs the ghost,
 * and the words of these sizes would read through it, under the bar's own. On the sheet's glass there is none
 * ([LocalSheetAttachment]).
 */
@Composable
internal fun FormScrollEdge(barHeight: Dp, scrolled: () -> Float) {
    val colors = PeekTheme.colors
    val attachment = LocalSheetAttachment.current
    val opacity = if (PeekTheme.dynamicTypeSize.isAccessibilitySize) 1f else EDGE_OPACITY
    Box(
        Modifier
            .fillMaxWidth()
            .height(barHeight + EDGE_BELOW)
            .drawBehind {
                val shown = (scrolled() / EDGE_BELOW.toPx()).coerceIn(0f, 1f) * attachment()
                if (shown <= 0f) return@drawBehind
                drawRect(colors.secondaryGroupedBackground, alpha = shown * opacity)
                val line = 1.dp.toPx()
                drawRect(colors.separator, Offset(0f, size.height - line), Size(size.width, line), alpha = shown)
            },
    )
}

/**
 * Where a page's bar and form stand in a sheet or a popover: the bar's row `barTop` under its top, clear of a sheet's
 * grabber, its confirmation `barSide` in from the side, and the form's sections and rows `formSide` in, UIKit's layout
 * margins, 16 on a surface narrower than 414 points, as a popover is, and 20 from there. Where the surface reaches the
 * window's bottom ([reachesBottom]), as a sheet from the bottom does, the form ends clear of the navigation bar.
 */
@Immutable
internal data class SheetInsets(val barTop: Dp, val barSide: Dp, val formSide: Dp, val reachesBottom: Boolean) {
    companion object {
        /** A sheet `width` wide, from the window's bottom unless it is a regular window's form or page sheet. */
        fun sheet(width: Dp, reachesBottom: Boolean = true) = SheetInsets(19.dp, 20.dp, margin(width), reachesBottom)

        /** A popover `width` wide. */
        fun popover(width: Dp) = SheetInsets(10.dp, 10.dp, margin(width), reachesBottom = false)

        /** A full-screen cover `width` by `height`: a sheet's, but its bar's items 10 in from a regular window's side. */
        fun cover(width: Dp, height: Dp) =
            if (width >= REGULAR_WIDTH && height >= REGULAR_HEIGHT) sheet(width).copy(barSide = 10.dp) else sheet(width)

        private fun margin(width: Dp) = if (width >= 414.dp) 20.dp else 16.dp
    }
}

internal val LocalSheetInsets = staticCompositionLocalOf { SheetInsets.sheet(440.dp) }

/**
 * `Section(header)` in an inset grouped form: its header, then its rows on one rounded surface, a hairline between
 * each, inset 20 on both sides, then its [footer], footnote in the secondary grey, whose [footerWarning], the line that
 * says what is wrong with what was typed, is in ochre and read out as it comes up. The surface is white (dark grey in
 * dark) on the sheet's opaque ground, and a veil on its glass, where the hairlines are a shade of the rows
 * ([LocalSheetAttachment]). Without a header, the section keeps the room one would take.
 */
@Composable
fun FormSection(
    header: String?, modifier: Modifier = Modifier, footer: String? = null, footerWarning: String? = null, content: @Composable () -> Unit,
) {
    val colors = PeekTheme.colors
    val attachment = LocalSheetAttachment.current
    val side = LocalSheetInsets.current.formSide
    Column(modifier.fillMaxWidth().padding(horizontal = side).padding(bottom = SECTION_BOTTOM)) {
        if (header != null) {
            FormHeader(header, Modifier.padding(horizontal = side))
        } else {
            Spacer(Modifier.height(SECTION_GAP))
        }
        val shape = ContinuousRoundedShape(SECTION_RADIUS)
        val bounds = remember { mutableListOf<Int>() }
        Layout(
            content,
            Modifier
                .fillMaxWidth()
                .drawBehind {
                    val attached = attachment()
                    drawFormRows(shape.createOutline(size, layoutDirection, this), attached, colors)
                    val inset = side.toPx()
                    val line = SEPARATOR.toPx()
                    for (y in bounds) drawFormSeparator(Offset(inset, y - line), Size(size.width - 2 * inset, line), attached, colors)
                },
        ) { measurables, constraints ->
            val placeables = measurables.map { it.measure(constraints.copy(minHeight = 0)) }
            bounds.clear()
            var y = 0
            placeables.dropLast(1).forEach { y += it.height; bounds += y }
            layout(constraints.maxWidth, placeables.sumOf { it.height }) {
                var top = 0
                placeables.forEach { placeable ->
                    placeable.place(0, top)
                    top += placeable.height
                }
            }
        }
        if (footer != null) {
            val ochre = colors.resolve(ExperimentalPalette.ochre)
            Text(
                buildAnnotatedString {
                    append(footer)
                    val start = footerWarning?.let { footer.indexOf(it) } ?: -1
                    if (start >= 0) addStyle(SpanStyle(color = ochre), start, start + footerWarning.orEmpty().length)
                },
                Modifier.padding(horizontal = side).padding(top = FOOTER_TOP)
                    .then(if (footerWarning != null) Modifier.semantics { liveRegion = LiveRegionMode.Polite } else Modifier),
                color = colors.secondaryText,
                style = PeekTheme.type.footnote.sfLines(),
            )
        }
    }
}

/** A section's header over its rows, headline semibold in the secondary grey; TalkBack reads it as a heading. */
@Composable
internal fun FormHeader(title: String, modifier: Modifier = Modifier) {
    Text(
        title,
        Modifier.padding(top = HEADER_TOP, bottom = HEADER_BOTTOM).then(modifier).semantics { heading() },
        color = PeekTheme.colors.secondaryText,
        style = PeekTheme.type.style(IosTextStyle.Headline, FontWeight.SemiBold).sfLines(),
    )
}

/**
 * The ground of a form's rows in [outline]: white (dark grey in dark) on the sheet's opaque ground, a veil on its glass,
 * the one giving way to the other as the sheet attaches ([attached], [LocalSheetAttachment]).
 */
internal fun DrawScope.drawFormRows(outline: Outline, attached: Float, colors: PeekColors) {
    val veil = if (colors.dark) Color.White.copy(alpha = GLASS_ROWS_DARK) else Color.Black.copy(alpha = GLASS_ROWS_LIGHT)
    if (attached < 1f) drawOutline(outline, veil, alpha = 1 - attached)
    if (attached > 0f) drawOutline(outline, colors.secondaryGroupedBackground, alpha = attached)
}

/**
 * A hairline between a form's rows: on glass, the rows' own colour darkened (lightened in dark), as the iPhone's show;
 * on the opaque ground, the separator.
 */
internal fun DrawScope.drawFormSeparator(origin: Offset, size: Size, attached: Float, colors: PeekColors) {
    val glassLine = if (colors.dark) Color.White.copy(alpha = GLASS_SEPARATOR_DARK) else Color.Black.copy(alpha = GLASS_SEPARATOR_LIGHT)
    if (attached < 1f) drawRect(glassLine, origin, size, alpha = 1 - attached)
    if (attached > 0f) drawRect(colors.separator, origin, size, alpha = attached)
}

/** A row's words, as an inline picker's label heads its options. */
@Composable
fun FormLabelRow(title: String) {
    FormRowFrame(Modifier) {
        Text(title, Modifier.weight(1f), color = PeekTheme.colors.label, style = PeekTheme.type.body.sfLines())
    }
}

/**
 * An option of an inline `Picker`: its words, and a checkmark in the ink at its trailing end while it is chosen.
 * TalkBack reads it as a button, selected while it is chosen.
 */
@Composable
fun FormCheckRow(title: String, selected: Boolean, onClick: () -> Unit, modifier: Modifier = Modifier, tag: String? = null) {
    val colors = PeekTheme.colors
    FormRowFrame(
        modifier
            .then(if (tag != null) Modifier.testTag(tag) else Modifier)
            .selectable(selected, interactionSource = null, indication = RowHighlight.Row, role = Role.Button, onClick = onClick),
    ) {
        Text(title, Modifier.weight(1f), color = colors.label, style = PeekTheme.type.body.sfLines())
        if (selected) {
            PeekSymbol("checkmark", Modifier.padding(start = 8.dp), font = PeekTheme.type.style(IosTextStyle.Body, FontWeight.SemiBold), tint = colors.ink)
        }
    }
}

/** `Button(role: .destructive)` in a form: its words in red, at the row's leading edge. */
@Composable
fun FormButtonRow(title: String, destructive: Boolean, onClick: () -> Unit, modifier: Modifier = Modifier, tag: String? = null) {
    val colors = PeekTheme.colors
    FormRowFrame(
        modifier
            .then(if (tag != null) Modifier.testTag(tag) else Modifier)
            .button(interactionSource = null, indication = RowHighlight.Row, role = Role.Button, onClick = onClick),
    ) {
        Text(title, Modifier.weight(1f), color = if (destructive) colors.red else colors.ink, style = PeekTheme.type.body.sfLines())
    }
}

/**
 * An option of a menu picker ([FormMenuRow]); [startsSection] for the first of a section after another (`Section`),
 * [destructive] in red (`role: .destructive`).
 */
data class MenuOption(val title: String, val tag: String? = null, val startsSection: Boolean = false, val destructive: Boolean = false)

/**
 * A `Picker` of the menu style: its label, then the option chosen in the secondary grey and the up and down chevrons.
 * A tap opens iOS's menu of the options over the sheet, the chosen one checked ([SheetMenu]).
 */
@Composable
fun FormMenuRow(
    title: String,
    options: List<MenuOption>,
    selected: Int,
    onSelect: (Int) -> Unit,
    modifier: Modifier = Modifier,
    tag: String? = null,
) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val menus = LocalSheetMenus.current
    var row by remember { mutableStateOf(Rect.Zero) }
    var value by remember { mutableStateOf(Rect.Zero) }
    val returnFocus = remember { AccessibilityFocus() }
    val current = options.getOrNull(selected)?.title.orEmpty()
    val open = {
        menus?.content = {
            SheetMenu(options, selected, row, value.right, onClose = { menus.content = null; returnFocus.request() }, onSelect = { onSelect(it) })
        }
    }
    FormRowFrame(
        modifier
            .then(if (tag != null) Modifier.testTag(tag) else Modifier)
            .onGloballyPositioned { row = it.boundsInWindow() }
            .accessibilityFocus(returnFocus)
            .button(interactionSource = null, indication = RowHighlight.Row, role = Role.Button, onClick = open)
            .clearAndSetSemantics {
                contentDescription = "$title, $current"
                role = Role.Button
                onClick { open(); true }
            },
    ) {
        Text(title, Modifier.weight(1f).padding(end = 8.dp), color = colors.label, style = type.body.sfLines().oneLine(), maxLines = 1, overflow = TextOverflow.Ellipsis)
        Row(Modifier.onGloballyPositioned { value = it.boundsInWindow() }, verticalAlignment = Alignment.CenterVertically) {
            Text(current, color = colors.secondaryText, style = type.body.sfLines().oneLine(), maxLines = 1, overflow = TextOverflow.Ellipsis)
            PeekSymbol(
                "chevron.up.chevron.down",
                Modifier.padding(start = 5.dp),
                font = type.style(IosTextStyle.Footnote, FontWeight.SemiBold),
                tint = colors.secondaryText,
            )
        }
    }
}

/**
 * The menu a picker opens (`UIMenu`): its options on glass 250 wide, each 42 high, a hairline between its sections, the
 * chosen one checked at the leading end, its top at the row's and its trailing edge at the picker's value, or its
 * leading edge at [leading] where a control at a row's leading end opened it, moved up as far as the window needs. It
 * grows from that top corner on a spring; a choice or a tap outside closes it, as the system's back does. TalkBack
 * reaches only the menu, from the chosen option (the first where none is chosen), the sheet or popover under it hidden
 * from it while it is open, and goes back to the row once it has closed. Its top stands [drop] under the row's (a form
 * row's 8; a `Menu`'s own label none). Its glass is solid over [behind], the ground it opens on, as a form's grouped
 * ground shows under it, unless it is given the [backdrop] it stands over, which it blurs: the arrival's parcel and
 * card under the sign-in's menu. A [MenuOption.destructive] option is in red.
 */
@Composable
internal fun SheetMenu(
    options: List<MenuOption>,
    selected: Int,
    row: Rect,
    trailing: Float,
    onClose: () -> Unit,
    leading: Float? = null,
    drop: Dp = MENU_DROP,
    behind: Color = PeekTheme.colors.groupedBackground,
    backdrop: MaterialBackdrop? = null,
    onSelect: (Int) -> Unit,
) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val reduceMotion = PeekTheme.reduceMotion
    val large = PeekTheme.dynamicTypeSize.isAccessibilitySize
    val bars = WindowInsets.systemBars
    val scope = rememberCoroutineScope()
    val shown = remember { Animatable(0f) }
    val firstFocus = remember { AccessibilityFocus() }
    var origin by remember { mutableStateOf(Offset.Zero) }
    var closing by remember { mutableStateOf(false) }
    LaunchedEffect(Unit) { firstFocus.request() }
    LaunchedEffect(Unit) { shown.animateTo(1f, if (reduceMotion) Motion.easeOut(0.2) else Motion.spring(0.3, 0.15)) }
    fun close(then: () -> Unit = {}) {
        if (closing) return
        closing = true
        scope.launch {
            shown.animateTo(0f, if (reduceMotion) Motion.easeOut(0.2) else Motion.spring(0.2))
            then()
            onClose()
        }
    }
    BackHandler { close() }
    val shape = ContinuousRoundedShape(MENU_RADIUS)
    Box(
        Modifier
            .fillMaxSize()
            .onGloballyPositioned { origin = it.positionInWindow() }
            .pointerInput(Unit) { detectTapGestures { close() } },
    ) {
        Box(
            Modifier
                .layout { measurable, constraints ->
                    val margin = MENU_MARGIN.roundToPx()
                    val top = max(margin, bars.getTop(this))
                    val bottom = max(margin, bars.getBottom(this))
                    val width = MENU_WIDTH.roundToPx()
                    val placeable = measurable.measure(Constraints(width, width, 0, max(0, constraints.maxHeight - top - bottom)))
                    layout(constraints.maxWidth, constraints.maxHeight) {
                        val wantedX = if (leading != null) leading - origin.x else trailing - origin.x - width
                        val x = wantedX.roundToInt().coerceIn(margin, max(margin, constraints.maxWidth - width - margin))
                        val wanted = (row.top - origin.y + drop.toPx()).roundToInt()
                        val y = wanted.coerceAtMost(constraints.maxHeight - bottom - placeable.height).coerceAtLeast(top)
                        placeable.place(x, y)
                    }
                }
                .graphicsLayer {
                    val t = shown.value
                    alpha = t.coerceIn(0f, 1f)
                    val scale = if (reduceMotion) 1f else 0.6f + 0.4f * t
                    scaleX = scale
                    scaleY = scale
                    transformOrigin = TransformOrigin(if (leading != null) 0f else 1f, 0f)
                }
                .dropShadow(shape, MENU_SHADOW)
                .pointerInput(Unit) { detectTapGestures { } }
                .semantics { paneTitle = options.getOrNull(selected)?.title.orEmpty() },
        ) {
            // On the glass of a control, its edge lit and shaded, over the sheet's ground or what it is given.
            GlassSurface(shape, Modifier.matchParentSize(), backdrop = backdrop, behind = behind) {}
            Column(Modifier.verticalScroll(rememberScrollState()).padding(vertical = MENU_PADDING)) {
                options.forEachIndexed { index, option ->
                    val chosen = index == selected
                    val first = if (selected in options.indices) chosen else index == 0
                    if (option.startsSection && index > 0) {
                        Box(
                            Modifier
                                .padding(vertical = MENU_SECTION_GAP)
                                .fillMaxWidth()
                                .height(SEPARATOR)
                                .background(colors.separator),
                        )
                    }
                    Row(
                        Modifier
                            .fillMaxWidth()
                            .heightIn(min = MENU_ROW)
                            .then(if (option.tag != null) Modifier.testTag(option.tag) else Modifier)
                            .then(if (first) Modifier.accessibilityFocus(firstFocus) else Modifier)
                            .selectable(chosen, interactionSource = null, indication = RowHighlight.Row, role = Role.Button) {
                                close { onSelect(index) }
                            }
                            .padding(start = MENU_CHECK_START, end = 16.dp, top = 10.dp, bottom = 10.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Box(Modifier.width(MENU_CHECK_WIDTH)) {
                            if (chosen) PeekSymbol("checkmark", font = type.style(IosTextStyle.Subheadline, FontWeight.SemiBold), tint = colors.label)
                        }
                        // At the largest text sizes an option wraps rather than losing its end, as a `UIMenu`'s does.
                        Text(
                            option.title, Modifier.weight(1f), color = if (option.destructive) colors.red else colors.label, style = type.body.sfLines(),
                            maxLines = if (large) Int.MAX_VALUE else 1, overflow = TextOverflow.Ellipsis,
                        )
                    }
                }
            }
        }
    }
}

/** A row of a form: at least 52 high, its content in by the form's margin on either side. */
@Composable
internal fun FormRowFrame(modifier: Modifier, content: @Composable RowScope.() -> Unit) {
    Row(
        modifier.fillMaxWidth().heightIn(min = ROW_HEIGHT).padding(horizontal = LocalSheetInsets.current.formSide, vertical = ROW_VERTICAL),
        verticalAlignment = Alignment.CenterVertically,
        content = content,
    )
}

/**
 * A cell's highlight under the finger: the system's grey over the row, (209, 209, 214) on white, gone as it lifts. On
 * a capsule, a lighter one. With the keyboard's focus, the ring round it ([ControlHighlight]). Both take the row's own
 * shape where it has one ([within]): clipping the row to it before its click would cut the ring off.
 */
@ConsistentCopyVisibility
internal data class RowHighlight private constructor(private val amount: Float, private val shape: Shape? = null) : IndicationNodeFactory {
    override fun create(interactionSource: InteractionSource): DelegatableNode = HighlightNode(interactionSource, amount, shape)

    /** This highlight on a row drawn as [shape]. */
    fun within(shape: Shape): RowHighlight = RowHighlight(amount, shape)

    companion object {
        val Row = RowHighlight(0.18f)
        val Capsule = RowHighlight(0.08f, CapsuleShape)
    }
}

private class HighlightNode(private val interactionSource: InteractionSource, private val amount: Float, private val shape: Shape?) :
    Modifier.Node(), DrawModifierNode, CompositionLocalConsumerModifierNode {
    private var pressed by mutableStateOf(false)
    private val marks = ControlMarks(shape, ring = true, hover = false)

    override fun onAttach() {
        coroutineScope.launch {
            val presses = mutableListOf<PressInteraction.Press>()
            interactionSource.interactions.collect { interaction ->
                when (interaction) {
                    is PressInteraction.Press -> presses += interaction
                    is PressInteraction.Release -> presses -= interaction.press
                    is PressInteraction.Cancel -> presses -= interaction.press
                    else -> marks.take(interaction)
                }
                pressed = presses.isNotEmpty()
            }
        }
    }

    override fun onDetach() = marks.reset()

    override fun ContentDrawScope.draw() {
        drawContent()
        if (pressed) drawOutline((shape ?: RectangleShape).createOutline(size, layoutDirection, this), Color.Black.copy(alpha = amount))
        drawMarks(marks, this@HighlightNode)
    }
}

// A page's bar and an inset grouped form's measures, which the carrier picker's list takes too.
internal val BAR_ROW = 44.dp
internal val TITLE_GAP = 8.dp
private val CONFIRM_PADDING = 16.dp
private const val CANCEL_PRESSED = 0.94f
private val EDGE_BELOW = 11.dp
private const val EDGE_OPACITY = 0.95f
internal val FORM_BOTTOM = 20.dp
internal val ROW_HEIGHT = 52.dp
private val ROW_VERTICAL = 6.dp
private val HEADER_TOP = 21.dp
private val HEADER_BOTTOM = 10.dp
private val FOOTER_TOP = 7.dp
internal val SECTION_GAP = 29.dp
internal val SECTION_BOTTOM = 6.dp
internal val SEPARATOR = 1.dp
internal val SECTION_RADIUS = 26.dp
private const val GLASS_ROWS_LIGHT = 0.07f
private const val GLASS_ROWS_DARK = 0.08f
private const val GLASS_SEPARATOR_LIGHT = 0.11f
private const val GLASS_SEPARATOR_DARK = 0.145f
private val MENU_WIDTH = 250.dp
private val MENU_RADIUS = 34.dp
private val MENU_ROW = 42.dp
private val MENU_PADDING = 8.dp
private val MENU_MARGIN = 16.dp
private val MENU_DROP = 8.dp
private val MENU_CHECK_START = 20.5.dp
private val MENU_CHECK_WIDTH = 23.dp
private val MENU_SECTION_GAP = 6.dp
private val MENU_SHADOW = swiftUiShadow(Color.Black.copy(alpha = 0.12f), radius = 24.dp, y = 8.dp)
