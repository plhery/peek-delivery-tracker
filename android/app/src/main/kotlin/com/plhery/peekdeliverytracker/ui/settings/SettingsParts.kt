package com.plhery.peekdeliverytracker.ui.settings

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.text.BasicText
import androidx.compose.foundation.text.selection.SelectionContainer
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
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.Layout
import androidx.compose.ui.layout.boundsInWindow
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.disabled
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.onClick
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.semantics.toggleableState
import androidx.compose.ui.state.ToggleableState
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Constraints
import androidx.compose.ui.unit.constrainHeight
import androidx.compose.ui.unit.constrainWidth
import androidx.compose.ui.unit.dp
import com.plhery.peekdeliverytracker.core.AppLanguage
import com.plhery.peekdeliverytracker.core.ClockPreference
import com.plhery.peekdeliverytracker.core.DistancePreference
import com.plhery.peekdeliverytracker.core.DistanceUnit
import com.plhery.peekdeliverytracker.core.Brand
import com.plhery.peekdeliverytracker.core.ExperimentalPalette
import com.plhery.peekdeliverytracker.core.SwipeAction
import com.plhery.peekdeliverytracker.core.WeightPreference
import com.plhery.peekdeliverytracker.core.WeightUnit
import com.plhery.peekdeliverytracker.ui.AccessibilityFocus
import com.plhery.peekdeliverytracker.ui.LocalLanguage
import com.plhery.peekdeliverytracker.ui.LocalLocalizer
import com.plhery.peekdeliverytracker.ui.accessibilityFocus
import com.plhery.peekdeliverytracker.ui.deliveries.DeliveriesSource
import com.plhery.peekdeliverytracker.ui.deliveries.FirstParcelPrimaryButton
import com.plhery.peekdeliverytracker.ui.deliveries.PlainPress
import com.plhery.peekdeliverytracker.ui.deliveries.REGULAR_SPINNER
import com.plhery.peekdeliverytracker.ui.deliveries.localized
import com.plhery.peekdeliverytracker.ui.draw.ActivityIndicator
import com.plhery.peekdeliverytracker.ui.draw.ContinuousRoundedShape
import com.plhery.peekdeliverytracker.ui.draw.Toggle
import com.plhery.peekdeliverytracker.ui.draw.stroke
import com.plhery.peekdeliverytracker.ui.sheet.LocalSheetMenus
import com.plhery.peekdeliverytracker.ui.sheet.MenuOption
import com.plhery.peekdeliverytracker.ui.sheet.SheetMenu
import com.plhery.peekdeliverytracker.ui.symbols.PeekSymbol
import com.plhery.peekdeliverytracker.ui.theme.AppAppearance
import com.plhery.peekdeliverytracker.ui.theme.DynamicTypeSize
import com.plhery.peekdeliverytracker.ui.theme.IosTextStyle
import com.plhery.peekdeliverytracker.ui.theme.MinimumScale
import com.plhery.peekdeliverytracker.ui.theme.PeekTheme
import com.plhery.peekdeliverytracker.ui.theme.ProvideDynamicTypeSize
import com.plhery.peekdeliverytracker.ui.theme.button
import com.plhery.peekdeliverytracker.ui.theme.oneLine
import com.plhery.peekdeliverytracker.ui.theme.sfLines

// SettingsViews.swift's building blocks (C-S45): `SettingsGroup`, `SettingsRow`, `settingsDivider`, `settingsGreen`,
// `SettingsLanguageRow` and `SettingsAppearancePicker`, and AccountView's `account` and `signInOffer`.

/** `settingsGreen`: a switch's and a chosen appearance's green. */
internal val settingsGreen = Brand.color(light = "#688363", dark = "#97B084")

/**
 * `SettingsGroup`: its [title], if any, in caption 2 medium, upper case, tracked 1, in the opaque secondary grey, 2 in,
 * with a [badge] beside it (caption 2 bold, upper case, tracked 0.4, ochre on its surface), read by TalkBack as one;
 * then a [note] on the whole group, if any; 9 under each, the rows raised with 16-point corners and a hairline of the
 * sheet's line at a quarter.
 */
@Composable
internal fun SettingsGroup(
    title: String? = null,
    badge: String? = null,
    note: (@Composable () -> Unit)? = null,
    content: @Composable ColumnScope.() -> Unit,
) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val locale = LocalLanguage.current.locale
    Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(9.dp)) {
        if (title != null) {
            Row(
                Modifier.padding(start = 2.dp).semantics(mergeDescendants = true) { heading() },
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Text(
                    title.uppercase(locale), color = colors.secondaryText,
                    style = type.tracking(type.style(IosTextStyle.Caption2, FontWeight.Medium), 1f).sfLines(),
                )
                if (badge != null) SettingsBadge(badge)
            }
        }
        note?.invoke()
        val shape = ContinuousRoundedShape(16.dp)
        Column(
            Modifier
                .fillMaxWidth()
                .background(colors.raised, shape)
                .stroke(0.5.dp, colors.sheetLine(0.25f), shape),
            content = content,
        )
    }
}

/** `SettingsBadge`: a word that marks a group or a row, such as "New" or "Beta": caption 2 bold, upper case, tracked 0.4, ochre on its surface. */
@Composable
internal fun SettingsBadge(text: String, modifier: Modifier = Modifier) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    Text(
        text.uppercase(LocalLanguage.current.locale),
        modifier
            .background(colors.resolve(ExperimentalPalette.ochreSurface), ContinuousRoundedShape(7.dp))
            .padding(horizontal = 7.dp, vertical = 3.dp),
        color = colors.resolve(ExperimentalPalette.ochre),
        style = type.tracking(type.style(IosTextStyle.Caption2, FontWeight.Bold), 0.4f).sfLines(),
        maxLines = 1,
    )
}

/** `settingsDivider`: a hairline of 0.5 in the sheet's line at a quarter, across the group. */
@Composable
internal fun SettingsDivider() {
    Box(Modifier.fillMaxWidth().height(0.5.dp).background(PeekTheme.colors.sheetLine(0.25f)))
}

/**
 * `SettingsRow`: the [symbol] in 15 light in the secondary grey, 17 wide, 11 from the [title] in subheadline in the
 * ink, [leading], if any, 5 before the title on its line, and its [badge], if any, 8 after it, or under it where they
 * don't fit side by side; the [detail] under it in caption secondary, then the [value] in caption at the trailing end
 * and a chevron of 10 light, both in the opaque secondary grey; 15 in and 54 tall at least where [padded]. A [warning]
 * puts the detail in the warning's orange, and its dot of 7 before the chevron. The value goes under the title where a
 * word beside it would break, and always at the accessibility sizes, where the symbol gives its room to the words; a
 * value of one word is made smaller down to half rather than broken, and ends in an ellipsis past that.
 */
@Composable
internal fun SettingsRow(
    title: String,
    modifier: Modifier = Modifier,
    symbol: String? = null,
    badge: String? = null,
    detail: String? = null,
    value: String? = null,
    chevron: Boolean = false,
    padded: Boolean = true,
    warning: Boolean = false,
    leading: (@Composable () -> Unit)? = null,
) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val stacked = PeekTheme.dynamicTypeSize.isAccessibilitySize
    val titleLine = @Composable {
        if (leading != null) {
            Row(horizontalArrangement = Arrangement.spacedBy(5.dp), verticalAlignment = Alignment.CenterVertically) {
                leading()
                Text(title, color = colors.ink, style = type.subheadline.sfLines())
            }
        } else {
            Text(title, color = colors.ink, style = type.subheadline.sfLines())
        }
    }
    Row(
        modifier
            .fillMaxWidth()
            .then(if (padded) Modifier.heightIn(min = ROW_HEIGHT).padding(ROW_PADDING) else Modifier),
        horizontalArrangement = Arrangement.spacedBy(11.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        if (symbol != null && !stacked) {
            Box(Modifier.width(17.dp), contentAlignment = Alignment.Center) {
                PeekSymbol(symbol, font = type.fixed(15f, FontWeight.Light), tint = colors.secondaryText)
            }
        }
        SettingsWords(
            title = {
                if (badge != null) {
                    FlowRow(
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        verticalArrangement = Arrangement.spacedBy(4.dp),
                        itemVerticalAlignment = Alignment.CenterVertically,
                    ) {
                        titleLine()
                        SettingsBadge(badge)
                    }
                } else {
                    titleLine()
                }
            },
            value = {
                if (!value.isNullOrEmpty()) {
                    val style = type.caption.sfLines().copy(color = colors.secondaryText)
                    if (' ' !in value) {
                        BasicText(
                            value, style = style.oneLine().copy(textAlign = if (stacked) TextAlign.Start else TextAlign.End), maxLines = 1, overflow = TextOverflow.Ellipsis,
                            autoSize = MinimumScale(style.fontSize, 0.5f),
                        )
                    } else {
                        Text(value, style = style)
                    }
                }
            },
            detail = {
                if (detail != null) Text(detail, color = if (warning) colors.resolve(ExperimentalPalette.pickup) else colors.secondaryText, style = type.caption.sfLines())
            },
            stacked = stacked,
            modifier = Modifier.weight(1f),
        )
        if (warning) Box(Modifier.size(7.dp).background(colors.resolve(ExperimentalPalette.pickup), CircleShape))
        if (chevron) PeekSymbol("chevron.right", font = type.fixed(10f, FontWeight.Light), tint = colors.secondaryText)
    }
}

/**
 * A [SettingsRow]'s words: the [title] over the [detail], 4 apart, and the [value] at the trailing end, 15 after them at
 * least; or under the title where a word of theirs would break beside it, or where [stacked].
 */
@Composable
private fun SettingsWords(
    title: @Composable () -> Unit,
    value: @Composable () -> Unit,
    detail: @Composable () -> Unit,
    stacked: Boolean,
    modifier: Modifier = Modifier,
) {
    Layout(contents = listOf(title, value, detail), modifier = modifier) { (titles, values, details), constraints ->
        val lines = 4.dp.roundToPx()
        val loose = constraints.copy(minWidth = 0, minHeight = 0)
        val longestWord = (titles + details).maxOfOrNull { it.minIntrinsicWidth(Constraints.Infinity) } ?: 0
        val aside = if (stacked) null else values.firstOrNull()?.maxIntrinsicWidth(Constraints.Infinity)?.plus(15.dp.roundToPx())
        val beside = aside != null && (!constraints.hasBoundedWidth || longestWord + aside <= constraints.maxWidth)
        val end = if (beside) values.map { it.measure(loose) } else emptyList()
        val words = if (beside && constraints.hasBoundedWidth) loose.copy(maxWidth = constraints.maxWidth - aside) else loose
        val column = (if (beside) titles + details else titles + values + details).map { it.measure(words) }
        val columnHeight = column.sumOf { it.height } + lines * (column.size - 1).coerceAtLeast(0)
        val width = constraints.constrainWidth((column.maxOfOrNull { it.width } ?: 0) + if (beside) aside else 0)
        val height = constraints.constrainHeight(maxOf(columnHeight, end.maxOfOrNull { it.height } ?: 0))
        layout(width, height) {
            var y = Alignment.CenterVertically.align(columnHeight, height)
            column.forEach {
                it.placeRelative(0, y)
                y += it.height + lines
            }
            end.forEach { it.placeRelative(width - it.width, Alignment.CenterVertically.align(it.height, height)) }
        }
    }
}

/**
 * A [SettingsRow] that is a plain button (`.buttonStyle(.plain)`): its words fade under the finger, TalkBack reads it as
 * one button, and it carries the iOS id as its [tag].
 */
@Composable
internal fun SettingsButtonRow(
    title: String,
    tag: String?,
    onClick: () -> Unit,
    symbol: String? = null,
    detail: String? = null,
    value: String? = null,
    chevron: Boolean = false,
    badge: String? = null,
    enabled: Boolean = true,
    warning: Boolean = false,
) {
    SettingsRow(
        title,
        Modifier
            .then(if (tag != null) Modifier.testTag(tag) else Modifier)
            .button(interactionSource = null, indication = PlainPress, enabled = enabled, role = Role.Button, onClick = onClick)
            .semantics(mergeDescendants = true) {},
        symbol = symbol, badge = badge, detail = detail, value = value, chevron = chevron, warning = warning,
    )
}

/**
 * A `Toggle` labelled by an unpadded [SettingsRow], 15 in (`rowToggle()`, `.padding(15)`): the switch at the trailing end
 * in [settingsGreen] while on, and [leading], if any, 5 before the title. TalkBack reads the row as one switch, its words
 * and its state.
 */
@Composable
internal fun SettingsToggleRow(
    on: Boolean,
    onChange: (Boolean) -> Unit,
    title: String,
    tag: String?,
    symbol: String? = null,
    detail: String? = null,
    enabled: Boolean = true,
    leading: (@Composable () -> Unit)? = null,
) {
    Row(
        Modifier
            .fillMaxWidth()
            .then(if (tag != null) Modifier.testTag(tag) else Modifier)
            .semantics(mergeDescendants = true) {
                role = Role.Switch
                toggleableState = ToggleableState(on)
                if (enabled) {
                    onClick {
                        onChange(!on)
                        true
                    }
                } else {
                    disabled()
                }
            }
            .padding(ROW_PADDING),
        horizontalArrangement = Arrangement.spacedBy(12.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Box(Modifier.weight(1f)) { SettingsRow(title, symbol = symbol, detail = detail, padded = false, leading = leading) }
        Toggle(on, onChange, Modifier.clearAndSetSemantics {}, enabled = enabled, tint = PeekTheme.colors.resolve(settingsGreen))
    }
}

/**
 * `SettingsLanguageRow`: "language.label" and the app's language by its own name, in a [SettingsPickerRow] of the
 * languages by their own names. A choice sets the app's language (`localizer.language`), which the app saves and passes
 * on.
 */
@Composable
internal fun SettingsLanguageRow() {
    val localizer = LocalLocalizer.current
    val language = LocalLanguage.current
    SettingsPickerRow(
        label = localized("language.label"),
        shown = language.nativeName,
        options = AppLanguage.entries.map { MenuOption(it.nativeName, tag = settingsLanguageTag(it)) },
        selected = AppLanguage.entries.indexOf(language),
        rowTag = SETTINGS_LANGUAGE,
        pickerTag = SETTINGS_LANGUAGE_PICKER,
    ) { localizer.language = AppLanguage.entries[it] }
}

/**
 * "settings.timeFormat" in a [SettingsPickerRow]: Automatic, which names the phone's clock ("Automatic (24-hour)"),
 * 24-hour or 12-hour, shown closed as "Auto (24h)", "24h" or "12h". A choice sets the localizer's clock
 * (`localizer.clockPreference`), which the app saves.
 */
@Composable
internal fun SettingsClockRow() {
    val localizer = LocalLocalizer.current
    val language = LocalLanguage.current
    val chosen by localizer.clockPreferenceFlow.collectAsState()
    val system by localizer.systemUses24HourTimeFlow.collectAsState()
    val options = remember(localizer, language, system) {
        ClockPreference.entries.map {
            val title = when (it) {
                ClockPreference.Automatic ->
                    localizer.text("settings.automatic", mapOf("value" to localizer.text(if (system) "settings.clock24" else "settings.clock12")))
                ClockPreference.TwentyFourHour -> localizer.text("settings.clock24")
                ClockPreference.TwelveHour -> localizer.text("settings.clock12")
            }
            MenuOption(title, tag = "$SETTINGS_CLOCK.${it.code}")
        }
    }
    val shown = when (chosen) {
        ClockPreference.Automatic ->
            localizer.text("settings.automaticShort", mapOf("value" to localizer.text(if (system) "settings.clock24Short" else "settings.clock12Short")))
        ClockPreference.TwentyFourHour -> localizer.text("settings.clock24Short")
        ClockPreference.TwelveHour -> localizer.text("settings.clock12Short")
    }
    SettingsPickerRow(
        label = localized("settings.timeFormat"),
        shown = shown,
        options = options,
        selected = ClockPreference.entries.indexOf(chosen),
        rowTag = SETTINGS_CLOCK,
        pickerTag = SETTINGS_CLOCK_PICKER,
    ) { localizer.clockPreference = ClockPreference.entries[it] }
}

/**
 * "settings.swipeAction" in a [SettingsPickerRow]: what swiping a card left does on this phone, Archive or Delete, which
 * asks first as a page's "Delete permanently" does, as the iPhone's `SettingsSwipeActionRow`. Kept on this phone, not
 * with the account. Counted as Settings shows it (`swipe-action-shown`) and as a choice changes it.
 */
@Composable
internal fun SettingsSwipeActionRow(source: DeliveriesSource) {
    val localizer = LocalLocalizer.current
    val language = LocalLanguage.current
    val chosen by source.swipeAction.collectAsState()
    LaunchedEffect(Unit) { source.action("swipe-action-shown") }
    val options = remember(localizer, language) {
        SwipeAction.entries.map { MenuOption(localizer.text(it.settingKey), tag = "$SETTINGS_SWIPE_ACTION.${it.code}") }
    }
    SettingsPickerRow(
        label = localized("settings.swipeAction"),
        shown = localized(chosen.settingKey),
        options = options,
        selected = SwipeAction.entries.indexOf(chosen),
        rowTag = SETTINGS_SWIPE_ACTION,
        pickerTag = SETTINGS_SWIPE_ACTION_PICKER,
    ) {
        val action = SwipeAction.entries[it]
        if (action != chosen) {
            source.setSwipeAction(action)
            source.action(action.settingEvent)
        }
    }
}

/** The name of a swipe's choice in Settings' menu. */
private val SwipeAction.settingKey: String get() = if (this == SwipeAction.Archive) "settings.swipeArchive" else "settings.swipeDelete"

/**
 * "settings.distanceUnits" in a [SettingsPickerRow]: Automatic, which names the phone's unit ("Automatic (km)"),
 * kilometres or miles, shown closed by the unit's symbol, after "Auto" for Automatic ("Auto (km)", "km", "mi"). A choice
 * sets the localizer's units (`localizer.distancePreference`), which the app saves.
 */
@Composable
internal fun SettingsDistanceRow() {
    val localizer = LocalLocalizer.current
    val language = LocalLanguage.current
    val chosen by localizer.distancePreferenceFlow.collectAsState()
    val system by localizer.systemDistanceUnitFlow.collectAsState()
    val systemUnit = localizer.text(if (system == DistanceUnit.Miles) "settings.milesShort" else "settings.kilometersShort")
    val options = remember(localizer, language, system) {
        DistancePreference.entries.map {
            val title = when (it) {
                DistancePreference.Automatic -> localizer.text("settings.automatic", mapOf("value" to systemUnit))
                DistancePreference.Kilometres -> localizer.text("settings.kilometers")
                DistancePreference.Miles -> localizer.text("settings.miles")
            }
            MenuOption(title, tag = "$SETTINGS_DISTANCE.${it.code}")
        }
    }
    val shown = when (chosen) {
        DistancePreference.Automatic -> localizer.text("settings.automaticShort", mapOf("value" to systemUnit))
        DistancePreference.Kilometres -> localizer.text("settings.kilometersShort")
        DistancePreference.Miles -> localizer.text("settings.milesShort")
    }
    SettingsPickerRow(
        label = localized("settings.distanceUnits"),
        shown = shown,
        options = options,
        selected = DistancePreference.entries.indexOf(chosen),
        rowTag = SETTINGS_DISTANCE,
        pickerTag = SETTINGS_DISTANCE_PICKER,
    ) { localizer.distancePreference = DistancePreference.entries[it] }
}

/**
 * "settings.weightUnits" in a [SettingsPickerRow]: Automatic, which names the phone's unit ("Automatic (kg)"),
 * kilograms or pounds, shown closed by the unit's symbol, after "Auto" for Automatic ("Auto (kg)", "kg", "lb"). A choice
 * sets the localizer's weight unit (`localizer.weightPreference`), which the app saves; the sides of parcels follow it.
 */
@Composable
internal fun SettingsWeightRow() {
    val localizer = LocalLocalizer.current
    val language = LocalLanguage.current
    val chosen by localizer.weightPreferenceFlow.collectAsState()
    val system by localizer.systemWeightUnitFlow.collectAsState()
    val systemUnit = localizer.text(if (system == WeightUnit.Pounds) "settings.poundsShort" else "settings.kilogramsShort")
    val options = remember(localizer, language, system) {
        WeightPreference.entries.map {
            val title = when (it) {
                WeightPreference.Automatic -> localizer.text("settings.automatic", mapOf("value" to systemUnit))
                WeightPreference.Kilograms -> localizer.text("settings.kilograms")
                WeightPreference.Pounds -> localizer.text("settings.pounds")
            }
            MenuOption(title, tag = "$SETTINGS_WEIGHT.${it.code}")
        }
    }
    val shown = when (chosen) {
        WeightPreference.Automatic -> localizer.text("settings.automaticShort", mapOf("value" to systemUnit))
        WeightPreference.Kilograms -> localizer.text("settings.kilogramsShort")
        WeightPreference.Pounds -> localizer.text("settings.poundsShort")
    }
    SettingsPickerRow(
        label = localized("settings.weightUnits"),
        shown = shown,
        options = options,
        selected = WeightPreference.entries.indexOf(chosen),
        rowTag = SETTINGS_WEIGHT,
        pickerTag = SETTINGS_WEIGHT_PICKER,
    ) { localizer.weightPreference = WeightPreference.entries[it] }
}

/**
 * `SettingsPickerRow`: `label` in subheadline, and the choice in a word or two ([shown]) on one line in caption, with the
 * menu's chevrons in caption 2, 4 after it, both in the secondary grey, as other rows show their value, beside it, 54
 * tall at least and 15 in, or under it at the accessibility sizes. A tap anywhere on the row, which fades while
 * pressed as its neighbours do, opens iOS's menu of `options` over the sheet ([SheetMenu]), each named in full, the one
 * selected checked. A choice goes to `onSelect`. TalkBack stops on the row as one, read as its label with the option's
 * full name as its state ([spoken] where it says less).
 */
@Composable
internal fun SettingsPickerRow(
    label: String,
    shown: String,
    options: List<MenuOption>,
    selected: Int,
    rowTag: String,
    pickerTag: String,
    spoken: String? = null,
    onSelect: (Int) -> Unit,
) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val menus = LocalSheetMenus.current
    val selectedName = spoken ?: options[selected].title
    var row by remember { mutableStateOf(Rect.Zero) }
    var value by remember { mutableStateOf(Rect.Zero) }
    val returnFocus = remember { AccessibilityFocus() }
    val behind = colors.raised
    val stacked = PeekTheme.dynamicTypeSize.isAccessibilitySize
    val open = {
        menus?.content = {
            SheetMenu(
                options = options,
                selected = selected,
                row = row,
                trailing = value.right,
                leading = if (stacked) value.left else null,
                onClose = {
                    menus.content = null
                    returnFocus.request()
                },
                behind = behind,
            ) { onSelect(it) }
        }
    }
    val picker = @Composable {
        // The Menu's label, whose trailing end the menu lines up with.
        Row(
            Modifier
                .onGloballyPositioned { value = it.boundsInWindow() }
                .testTag(pickerTag),
            horizontalArrangement = Arrangement.spacedBy(PICKER_GAP),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Text(
                shown, color = colors.secondaryText, style = type.caption.sfLines().oneLine(),
                maxLines = 1, softWrap = false, overflow = TextOverflow.Ellipsis,
            )
            PeekSymbol("chevron.up.chevron.down", font = type.caption2, tint = colors.secondaryText)
        }
    }
    val frame = Modifier
        .fillMaxWidth()
        .testTag(rowTag)
        .onGloballyPositioned { row = it.boundsInWindow() }
        .accessibilityFocus(returnFocus)
        .button(interactionSource = null, indication = PlainPress, role = Role.DropdownList, onClick = open)
        .clearAndSetSemantics {
            contentDescription = label
            stateDescription = selectedName
            role = Role.DropdownList
            onClick {
                open()
                true
            }
        }
    if (stacked) {
        Column(frame.padding(ROW_PADDING), verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Text(label, color = colors.label, style = type.subheadline.sfLines())
            picker()
        }
    } else {
        Row(frame.heightIn(min = ROW_HEIGHT).padding(horizontal = ROW_PADDING), verticalAlignment = Alignment.CenterVertically) {
            Text(label, Modifier.weight(1f).padding(end = 8.dp), color = colors.label, style = type.subheadline.sfLines())
            picker()
        }
    }
}

/**
 * `SettingsAppearancePicker`: "native.appearance.title" in subheadline, 13 over the three appearances side by side, 8
 * apart, each a tile of its miniature (60 × 43) over its name in caption, the ink for the one chosen and the secondary
 * grey for the others, 10 above and below, on the sheet's ground with 12-point corners, outlined in [settingsGreen] at
 * 1.5 when chosen, else a hairline of the sheet's line at a quarter; 15 in. At the accessibility sizes they stand one under
 * the other without their pictures. A tap chooses one ([onChoose]); TalkBack reads each by its name, the chosen one
 * selected.
 */
@Composable
internal fun SettingsAppearancePicker(appearance: AppAppearance, onChoose: (AppAppearance) -> Unit) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val stacked = PeekTheme.dynamicTypeSize.isAccessibilitySize
    Column(Modifier.fillMaxWidth().testTag(SETTINGS_APPEARANCE).padding(ROW_PADDING), verticalArrangement = Arrangement.spacedBy(13.dp)) {
        Text(localized("native.appearance.title"), color = colors.label, style = type.subheadline.sfLines())
        val tiles = @Composable { tile: Modifier ->
            for (option in AppAppearance.entries) {
                val chosen = option == appearance
                val name = localized("native.appearance.${option.rawValue}")
                val shape = ContinuousRoundedShape(12.dp)
                Column(
                    tile
                        .testTag(appearanceTag(option))
                        .button(interactionSource = null, indication = PlainPress, role = Role.Button) { onChoose(option) }
                        .clearAndSetSemantics {
                            contentDescription = name
                            role = Role.Button
                            selected = chosen
                            onClick {
                                onChoose(option)
                                true
                            }
                        }
                        .background(colors.sheet, shape)
                        .stroke(
                            if (chosen) 1.5.dp else 0.5.dp,
                            if (chosen) colors.resolve(settingsGreen) else colors.sheetLine(0.25f),
                            shape,
                        )
                        .padding(vertical = 10.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                ) {
                    if (!stacked) AppearanceMiniature(option)
                    Text(name, color = if (chosen) colors.ink else colors.secondaryText, style = type.caption.sfLines(), textAlign = TextAlign.Center)
                }
            }
        }
        if (stacked) {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) { tiles(Modifier.fillMaxWidth()) }
        } else {
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) { tiles(Modifier.weight(1f)) }
        }
    }
}

/**
 * `miniature(_:)`: a window of 60 × 43 with 5-point corners and a hairline of #69755C at 0.35, light or dark, or split
 * down the middle for the phone's own, two bars of 6 with 2-point corners in it, 4 apart, 7 in. The Dark and System
 * pictures show the kraft palette in either appearance, and the Dark one's hairline is #57524A at 0.35.
 */
@Composable
private fun AppearanceMiniature(option: AppAppearance) {
    val shape = ContinuousRoundedShape(5.dp)
    val edge = if (option == AppAppearance.Dark) MINI_DARK_EDGE else MINI_LIGHT_EDGE
    val leading = if (option == AppAppearance.Dark) MINI_DARK else MINI_LIGHT
    val trailing = if (option == AppAppearance.Light) MINI_LIGHT else MINI_DARK
    val leadingLine = if (option == AppAppearance.Dark) MINI_DARK_LINE else MINI_LIGHT_LINE
    val trailingLine = if (option == AppAppearance.Light) MINI_LIGHT_LINE else MINI_DARK_LINE
    Box(Modifier.size(60.dp, 43.dp).stroke(0.5.dp, edge.copy(alpha = 0.35f), shape).clip(shape)) {
        Row(Modifier.fillMaxWidth().fillMaxHeight()) {
            Box(Modifier.weight(1f).fillMaxHeight().background(leading))
            Box(Modifier.weight(1f).fillMaxHeight().background(trailing))
        }
        Column(Modifier.fillMaxWidth().padding(7.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
            repeat(2) {
                Row(Modifier.fillMaxWidth().height(6.dp).clip(ContinuousRoundedShape(2.dp))) {
                    Box(Modifier.weight(1f).fillMaxHeight().background(leadingLine))
                    Box(Modifier.weight(1f).fillMaxHeight().background(trailingLine))
                }
            }
        }
    }
}

/**
 * AccountView's `account` (C-S40): the account's initial in a tile of 37 with 12-point corners, caption semibold, its
 * letter growing no further than at the first accessibility size and not read by TalkBack; 11 from the address in
 * subheadline medium, which can be selected and copied, or "app.demo", over "account.signedIn" in caption secondary, but
 * in the demo.
 */
@Composable
internal fun AccountRow(email: String?, demo: Boolean) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val initial = (email?.firstOrNull() ?: 'D').uppercase()
    Row(
        Modifier.fillMaxWidth().padding(bottom = 2.dp).testTag(SETTINGS_ACCOUNT),
        horizontalArrangement = Arrangement.spacedBy(11.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Box(
            Modifier.size(37.dp).background(colors.resolve(TILE), ContinuousRoundedShape(12.dp)).clearAndSetSemantics {},
            contentAlignment = Alignment.Center,
        ) {
            ProvideDynamicTypeSize(PeekTheme.dynamicTypeSize.capped(DynamicTypeSize.Accessibility1)) {
                Text(initial, color = colors.resolve(TILE_LETTER), style = PeekTheme.type.style(IosTextStyle.Caption, FontWeight.SemiBold).sfLines())
            }
        }
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
            SelectionContainer {
                Text(email ?: localized("app.demo"), color = colors.label, style = type.style(IosTextStyle.Subheadline, FontWeight.Medium).sfLines())
            }
            if (!demo) Text(localized("account.signedIn"), color = colors.secondaryText, style = type.caption.sfLines())
        }
    }
}

/**
 * AccountView's `signInOffer` (C-S39): "link.account.title" in headline over "link.keep.body" in subheadline secondary,
 * 5 apart, then 14 under them the app's main button, "arrival.signInTitle" (`FirstParcelPrimaryLabel`), which gives
 * under the finger and asks to sign in over Settings (`unlock = .account`); 18 in, raised with 18-point continuous corners and a hairline of 0.75 in the sheet's line at 0.3.
 */
@Composable
internal fun SignInOffer(onSignIn: () -> Unit) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val shape = ContinuousRoundedShape(18.dp)
    val focus = remember { AccessibilityFocus() }
    Column(
        Modifier
            .fillMaxWidth()
            .background(colors.raised, shape)
            .border(0.75.dp, colors.sheetLine(0.3f), shape)
            .padding(18.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        Column(verticalArrangement = Arrangement.spacedBy(5.dp)) {
            Text(localized("link.account.title"), color = colors.label, style = type.headline.sfLines())
            Text(localized("link.keep.body"), color = colors.secondaryText, style = type.subheadline.sfLines())
        }
        FirstParcelPrimaryButton(localized("arrival.signInTitle"), null, false, SETTINGS_SIGN_IN, focus, Modifier.fillMaxWidth(), onSignIn)
    }
}

/**
 * `ProgressView()` where a pushed page's content goes while the server's answer is on its way: the app's spinner at the
 * regular size, in the secondary label, in the middle of a room [PAGE_LOADING] tall.
 */
@Composable
internal fun PageLoading(tag: String) {
    Box(Modifier.fillMaxWidth().heightIn(min = PAGE_LOADING).testTag(tag), contentAlignment = Alignment.Center) {
        ActivityIndicator(size = REGULAR_SPINNER, tint = PeekTheme.colors.secondaryLabel)
    }
}

internal fun appearanceTag(option: AppAppearance) = "$SETTINGS_APPEARANCE.${option.rawValue}"

internal fun settingsLanguageTag(language: AppLanguage) = "$SETTINGS_LANGUAGE.${language.rawValue}"

internal val ROW_PADDING = 15.dp
private val PAGE_LOADING = 120.dp
internal val ROW_HEIGHT = 54.dp
/** The picker's room between its value and its chevrons. */
private val PICKER_GAP = 4.dp
private val TILE = Brand.color(light = "#F7EFC9", dark = "#49452A")
private val TILE_LETTER = Brand.color(light = "#695824", dark = "#E2D08D")
/** The pictures' paper and bars, light and kraft, and their hairlines. */
private val MINI_LIGHT = Color(0xFFF2F4EB)
private val MINI_LIGHT_LINE = Color(0xFFDCE2D1)
private val MINI_LIGHT_EDGE = Color(0xFF69755C)
private val MINI_DARK = Color(0xFF1F1C17)
private val MINI_DARK_LINE = Color(0xFF433F38)
private val MINI_DARK_EDGE = Color(0xFF57524A)

internal const val SETTINGS_ACCOUNT = "$SETTINGS_SHEET.account"
internal const val SETTINGS_SIGN_IN = "$SETTINGS_SHEET.signIn"
internal const val SETTINGS_APPEARANCE = "$SETTINGS_SHEET.appearance"
internal const val SETTINGS_LANGUAGE = "$SETTINGS_SHEET.language"
internal const val SETTINGS_LANGUAGE_PICKER = "$SETTINGS_LANGUAGE.picker"
internal const val SETTINGS_CLOCK = "$SETTINGS_SHEET.clock"
internal const val SETTINGS_CLOCK_PICKER = "$SETTINGS_CLOCK.picker"
internal const val SETTINGS_SWIPE_ACTION = "$SETTINGS_SHEET.swipeAction"
internal const val SETTINGS_SWIPE_ACTION_PICKER = "$SETTINGS_SWIPE_ACTION.picker"
internal const val SETTINGS_DISTANCE = "$SETTINGS_SHEET.distance"
internal const val SETTINGS_DISTANCE_PICKER = "$SETTINGS_DISTANCE.picker"
internal const val SETTINGS_WEIGHT = "$SETTINGS_SHEET.weight"
internal const val SETTINGS_WEIGHT_PICKER = "$SETTINGS_WEIGHT.picker"
