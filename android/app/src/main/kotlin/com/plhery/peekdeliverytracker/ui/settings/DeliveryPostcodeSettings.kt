package com.plhery.peekdeliverytracker.ui.settings

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.text.input.TextFieldLineLimits
import androidx.compose.foundation.text.input.TextFieldState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.runtime.snapshotFlow
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import com.plhery.peekdeliverytracker.core.CarrierCatalog
import com.plhery.peekdeliverytracker.core.DeliveryPostcodeForm
import com.plhery.peekdeliverytracker.core.DeliveryPostcodeSetting
import com.plhery.peekdeliverytracker.core.api.DeliveryPostcode
import com.plhery.peekdeliverytracker.ui.KeptTyping
import com.plhery.peekdeliverytracker.ui.LocalLocalizer
import com.plhery.peekdeliverytracker.ui.NoSuggestions
import com.plhery.peekdeliverytracker.ui.deliveries.CountryMenu
import com.plhery.peekdeliverytracker.ui.deliveries.DeliveriesSource
import com.plhery.peekdeliverytracker.ui.deliveries.PlainPress
import com.plhery.peekdeliverytracker.ui.deliveries.REGULAR_SPINNER
import com.plhery.peekdeliverytracker.ui.deliveries.localized
import com.plhery.peekdeliverytracker.ui.draw.ActivityIndicator
import com.plhery.peekdeliverytracker.ui.draw.ContinuousRoundedShape
import com.plhery.peekdeliverytracker.ui.draw.stroke
import com.plhery.peekdeliverytracker.ui.symbols.PeekSymbol
import com.plhery.peekdeliverytracker.ui.theme.IosTextStyle
import com.plhery.peekdeliverytracker.ui.theme.PeekTheme
import com.plhery.peekdeliverytracker.ui.theme.button
import com.plhery.peekdeliverytracker.ui.theme.sfLines
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.drop
import kotlinx.coroutines.launch

/** What the row says under its field: the postcode was saved, it has no postcode's shape, or the save failed. */
private enum class PostcodeNote { Saved, Invalid, Failed }

/**
 * Settings' "Delivery postcode", an account's or a guest's kept on this phone, after Peek AI in Preferences: its title
 * and what Peek does with it,
 * then the country beside the postcode's field (the one saved, else this phone's, else none until one is chosen; this
 * phone's first in the menu, then every country by name) and the postcode in capitals, its country's example as the
 * placeholder; at the field's end, Save once what is typed or the country is not what is saved, otherwise a ✕ that forgets
 * the saved one, and a spinner while either is sent.
 * What is typed is checked as the server checks it before it is sent. "Postcode saved" shows for a few seconds after a
 * save; a postcode of the wrong shape or a failed save says so. Each time Settings shows it is counted, and each save and
 * clear that the server, or for a guest the phone, takes.
 */
@Composable
internal fun SettingsDeliveryPostcodeRow(source: DeliveriesSource, saved: DeliveryPostcode?) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val localizer = LocalLocalizer.current
    val region = remember { CarrierCatalog.deviceCountry()?.uppercase()?.takeIf(DeliveryPostcodeSetting::isCountry) }
    // The server's answer starts the form again: what was saved, or nothing once cleared.
    val start = remember(saved) { DeliveryPostcodeForm.start(saved, region) }
    val field = remember(saved) { TextFieldState(start.typed) }
    var country by remember(saved) { mutableStateOf(start.country) }
    val form = DeliveryPostcodeForm(saved, country, field.text.toString())
    var note by remember { mutableStateOf<PostcodeNote?>(null) }
    var working by remember { mutableStateOf(false) }
    LaunchedEffect(Unit) { source.action("delivery-postcode-shown") }
    // Typing again takes back what was said of the postcode typed before.
    LaunchedEffect(field) {
        snapshotFlow { field.text.toString() }.drop(1).collect { if (note != PostcodeNote.Saved) note = null }
    }
    LaunchedEffect(note) {
        if (note == PostcodeNote.Saved) {
            delay(SAVED_NOTE_MILLIS)
            note = null
        }
    }
    val examples = CarrierCatalog.postcodeExamples
    val example = form.country?.let { examples[it] }
    val title = localized("settings.deliveryPostcode")
    val send = { value: DeliveryPostcode? ->
        working = true
        note = null
        // The app's scope: closing Settings meanwhile doesn't cancel the save.
        source.scope.launch {
            try {
                source.saveDeliveryPostcode(value)
                source.action(if (value == null) "delivery-postcode-clear" else "delivery-postcode-save")
                if (value != null) note = PostcodeNote.Saved
            } catch (error: CancellationException) {
                throw error
            } catch (_: Exception) {
                note = PostcodeNote.Failed
            } finally {
                working = false
            }
        }
        Unit
    }
    val save = {
        val request = form.request
        if (form.canSave && !working && request != null) {
            if (form.isValid) send(request) else note = PostcodeNote.Invalid
        }
    }
    Column(
        Modifier.fillMaxWidth().testTag(SETTINGS_DELIVERY_POSTCODE).padding(ROW_PADDING),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        SettingsRow(title, detail = localized("settings.deliveryPostcodeHint"), padded = false)
        val shape = ContinuousRoundedShape(12.dp)
        Row(
            Modifier
                .fillMaxWidth()
                .heightIn(min = 48.dp)
                .background(colors.sheet, shape)
                .stroke(
                    if (note == PostcodeNote.Invalid) 1.5.dp else 0.5.dp,
                    if (note == PostcodeNote.Invalid) colors.warning else colors.sheetLine(0.25f),
                    shape,
                ),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            CountryMenu(
                form.country,
                { language ->
                    val own = listOfNotNull(region)
                    own to CarrierCatalog.countriesByName(language).filter { it !in own }
                },
                Modifier.padding(start = 14.dp, top = 12.dp, bottom = 12.dp, end = 10.dp),
                SETTINGS_DELIVERY_POSTCODE_COUNTRY, ::deliveryPostcodeCountryTag, enabled = !working,
            ) {
                country = it
                note = null
            }
            Box(
                Modifier
                    .height(24.dp)
                    .width(1.dp / LocalDensity.current.density)
                    .background(colors.divider),
            )
            val style = type.body.sfLines()
            NoSuggestions {
                BasicTextField(
                    field,
                    Modifier
                        .weight(1f)
                        .heightIn(min = 44.dp)
                        .padding(horizontal = 12.dp)
                        .testTag(SETTINGS_DELIVERY_POSTCODE_FIELD)
                        .semantics { contentDescription = title },
                    enabled = !working,
                    inputTransformation = remember { KeptTyping { it.uppercase().take(MAX_TYPED) } },
                    textStyle = style.copy(color = colors.label),
                    lineLimits = TextFieldLineLimits.SingleLine,
                    cursorBrush = SolidColor(colors.accent),
                    keyboardOptions = KeyboardOptions(
                        capitalization = KeyboardCapitalization.Characters, autoCorrectEnabled = false,
                        keyboardType = KeyboardType.Ascii, imeAction = ImeAction.Done,
                    ),
                    onKeyboardAction = { save() },
                    decorator = { text ->
                        Box(Modifier.fillMaxWidth().fillMaxHeight(), contentAlignment = Alignment.CenterStart) {
                            if (form.typed.isEmpty() && example != null) {
                                Text(example, color = colors.secondaryText, style = style, maxLines = 1)
                            }
                            text()
                        }
                    },
                )
            }
            when {
                working -> ActivityIndicator(Modifier.padding(end = 14.dp), size = REGULAR_SPINNER)
                form.canSave -> PostcodeSave(localized("settings.deliveryPostcodeSave"), save)
                saved != null -> PostcodeForget(localized("add.forgetPostcode")) { send(null) }
            }
        }
        val words = when (note) {
            PostcodeNote.Saved -> localized("settings.deliveryPostcodeSaved")
            PostcodeNote.Invalid -> localizer.text(
                "settings.deliveryPostcodeInvalid",
                mapOf("example" to (example ?: region?.let { examples[it] } ?: examples[FALLBACK_EXAMPLE_COUNTRY].orEmpty())),
            )
            PostcodeNote.Failed -> localized("notifications.error.save")
            null -> null
        }
        if (words != null) {
            Text(
                words,
                Modifier.testTag(SETTINGS_DELIVERY_POSTCODE_NOTE).semantics { liveRegion = LiveRegionMode.Polite },
                color = if (note == PostcodeNote.Saved) colors.resolve(settingsGreen) else colors.warning,
                style = type.footnote.sfLines(),
            )
        }
    }
}

/**
 * Save at the field's end, on the control's ground: subheadline medium in the ink, on one line, in a touch 44 tall,
 * fading under the finger.
 */
@Composable
private fun PostcodeSave(title: String, onClick: () -> Unit) {
    val colors = PeekTheme.colors
    Box(
        Modifier
            .heightIn(min = 44.dp)
            .testTag(SETTINGS_DELIVERY_POSTCODE_SAVE)
            .button(interactionSource = null, indication = PlainPress, role = Role.Button, onClick = onClick)
            .padding(start = 4.dp, end = 7.dp),
        contentAlignment = Alignment.Center,
    ) {
        Text(
            title,
            Modifier.background(colors.sheetControl, ContinuousRoundedShape(10.dp)).padding(horizontal = 12.dp, vertical = 6.dp),
            color = colors.ink, maxLines = 1,
            style = PeekTheme.type.style(IosTextStyle.Subheadline, FontWeight.Medium).sfLines(),
        )
    }
}

/** The ✕ at the field's end that forgets the saved postcode: a disc in the tertiary grey, in a touch 44 across. */
@Composable
private fun PostcodeForget(label: String, onClick: () -> Unit) {
    val colors = PeekTheme.colors
    Box(
        Modifier
            .size(44.dp)
            .testTag(SETTINGS_DELIVERY_POSTCODE_FORGET)
            .button(interactionSource = null, indication = PlainPress, role = Role.Button, shape = CircleShape, onClick = onClick)
            .semantics { contentDescription = label },
        contentAlignment = Alignment.Center,
    ) {
        Box(Modifier.size(18.dp).background(colors.tertiaryLabel, CircleShape), contentAlignment = Alignment.Center) {
            PeekSymbol("xmark", font = PeekTheme.type.fixed(9f, FontWeight.Bold), tint = colors.sheet)
        }
    }
}

internal fun deliveryPostcodeCountryTag(code: String) = "$SETTINGS_DELIVERY_POSTCODE_COUNTRY.$code"

/** A postcode is 12 characters at most; a few more are let through so the check can say what is wrong. */
private const val MAX_TYPED = 16
private const val SAVED_NOTE_MILLIS = 3_000L

/** The example shown for a postcode of the wrong shape when neither the country nor the phone's has one. */
private const val FALLBACK_EXAMPLE_COUNTRY = "DE"
