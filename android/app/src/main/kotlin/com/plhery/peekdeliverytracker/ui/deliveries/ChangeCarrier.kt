package com.plhery.peekdeliverytracker.ui.deliveries

import androidx.activity.compose.BackHandler
import androidx.compose.animation.core.Animatable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.relocation.BringIntoViewRequester
import androidx.compose.foundation.relocation.bringIntoViewRequester
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.text.input.InputTransformation
import androidx.compose.foundation.text.input.TextFieldLineLimits
import androidx.compose.foundation.text.input.TextFieldState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.Stable
import androidx.compose.runtime.derivedStateOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.listSaver
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.autofill.ContentType
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.Layout
import androidx.compose.ui.layout.boundsInWindow
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.contentType
import androidx.compose.ui.semantics.disabled
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.onClick
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import com.plhery.peekdeliverytracker.core.AppLanguage
import com.plhery.peekdeliverytracker.core.CarrierCatalog
import com.plhery.peekdeliverytracker.core.CarrierChange
import com.plhery.peekdeliverytracker.core.CarrierRequirement
import com.plhery.peekdeliverytracker.core.ExperimentalPalette
import com.plhery.peekdeliverytracker.core.GivenPostcode
import com.plhery.peekdeliverytracker.core.NumberRefusals
import com.plhery.peekdeliverytracker.core.ParcelLookupCountry
import com.plhery.peekdeliverytracker.core.TrackingLocation
import com.plhery.peekdeliverytracker.core.TypedAddress
import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.NumberRefusalRequest
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.platform.Device
import com.plhery.peekdeliverytracker.ui.AccessibilityFocus
import com.plhery.peekdeliverytracker.ui.KeptTyping
import com.plhery.peekdeliverytracker.ui.LocalLanguage
import com.plhery.peekdeliverytracker.ui.LocalLocalizer
import com.plhery.peekdeliverytracker.ui.NoSuggestions
import com.plhery.peekdeliverytracker.ui.accessibilityFocus
import com.plhery.peekdeliverytracker.ui.keptFocus
import com.plhery.peekdeliverytracker.ui.draw.CapsuleShape
import com.plhery.peekdeliverytracker.ui.draw.CarrierTruck
import com.plhery.peekdeliverytracker.ui.setTextIfChanged
import com.plhery.peekdeliverytracker.ui.sheet.FormRowFrame
import com.plhery.peekdeliverytracker.ui.sheet.FormSection
import com.plhery.peekdeliverytracker.ui.sheet.LocalSheetGround
import com.plhery.peekdeliverytracker.ui.sheet.LocalSheetMenus
import com.plhery.peekdeliverytracker.ui.sheet.MenuOption
import com.plhery.peekdeliverytracker.ui.sheet.RowHighlight
import com.plhery.peekdeliverytracker.ui.sheet.Sheet
import com.plhery.peekdeliverytracker.ui.sheet.SheetDetent
import com.plhery.peekdeliverytracker.ui.sheet.SheetMenu
import com.plhery.peekdeliverytracker.ui.sheet.SheetPage
import com.plhery.peekdeliverytracker.ui.sheet.rememberOpening
import com.plhery.peekdeliverytracker.ui.symbols.PeekSymbol
import com.plhery.peekdeliverytracker.ui.symbols.SymbolScale
import com.plhery.peekdeliverytracker.ui.tabs.LocalTabOverlay
import com.plhery.peekdeliverytracker.ui.theme.ControlHighlight
import com.plhery.peekdeliverytracker.ui.theme.FontDesign
import com.plhery.peekdeliverytracker.ui.theme.GlassSurface
import com.plhery.peekdeliverytracker.ui.theme.IosTextStyle
import com.plhery.peekdeliverytracker.ui.theme.LocalCarrierIdentities
import com.plhery.peekdeliverytracker.ui.theme.Motion
import com.plhery.peekdeliverytracker.ui.theme.PeekTheme
import com.plhery.peekdeliverytracker.ui.theme.PressStyle
import com.plhery.peekdeliverytracker.ui.theme.button
import com.plhery.peekdeliverytracker.ui.theme.carrierIdentity
import com.plhery.peekdeliverytracker.ui.theme.sfLines

/**
 * The carrier editor (`.sheet(item: $carrierEditor)` on a parcel's page, `.sheet(item: $prompts.changingCarrier)` on
 * the list), over the whole window: `ChangeCarrierView` on the sheet's medium and large detents, a form sheet in a
 * regular window (`formOnPad(phoneDetents: [.medium, .large], selection:)`). It opens at the large detent where the
 * carrier asks for something, and goes there for the picker. The page's goes with its page, and draws nothing once its
 * parcel has gone, as the iPhone's `if let parcel` does; the list's works on the parcel as the card's menu found it,
 * until it has gone down. While its change is saved, nothing but the change dismisses it
 * (`interactiveDismissDisabled(saving)`), and once saved it goes down still saying so. Its fields, the carrier chosen,
 * its detent and the picker pushed stay through a window made again.
 */
@Composable
internal fun CarrierEditorHost(state: DeliveriesState) {
    val request = state.carrierEditor
    val unshown = request?.pageId != null && request.pageId != state.navigator.navigation.shown
    val visible = request != null && !unshown
    // Whether the sheet has come up, so that an editor closed before it did leaves nothing to wait for.
    var up by remember { mutableStateOf(false) }
    if (visible) up = true
    LaunchedEffect(unshown) {
        if (!unshown) return@LaunchedEffect
        state.closeCarrierEditor()
        if (!up) state.carrierEditorClosed()
    }
    // The request the sheet shows, kept while it goes down.
    var shown by remember { mutableStateOf(request) }
    if (request != null) shown = request
    val editing = shown
    val catalog = LocalCarrierIdentities.current?.catalog ?: CarrierCatalog.shared
    val region = remember { CarrierCatalog.deviceCountry() }
    val parcel = editing?.let { state.carrierEditorParcel(it, state.parcels) }
    // Saved under its opening, so that one opened afresh, for this parcel or another, doesn't take an earlier one's.
    val overlay = LocalTabOverlay.current
    val opening = rememberOpening(visible, { overlay?.windowRestoring })
    val form = key(opening) {
        rememberSaveable(editing?.id, saver = CarrierEditorForm.Saver) {
            CarrierEditorForm.start(editing, parcel, catalog, region, state.source.givenPostcodes)
        }
    }
    val change = parcel?.let { form.change(it, catalog, region) }
    // Inputs and their help sit below the half-height sheet: open fully for them, each time they come
    // (`.onChange(of: requirements.isEmpty, initial: true)`), and not again for the window made again.
    val needsRoom = change?.requirements?.isNotEmpty() == true
    LaunchedEffect(editing?.id, needsRoom) {
        if (needsRoom && !form.roomy) form.large = true
        form.roomy = needsRoom
    }
    val work = state.source.pageWork
    // Saved, it says so until it has gone, as `save()` leaves `saving` on.
    val saving = editing != null && (work.working(editing.id) || editing.id in work.leaving || state.carrierEditorSaved == editing.id)
    Sheet(
        visible = visible,
        onDismiss = { state.closeCarrierEditor() },
        paneTitle = localized(editing.titleKey(change)), id = "changeCarrier",
        detents = listOf(SheetDetent.Medium, SheetDetent.Large),
        onClosed = {
            up = false
            state.carrierEditorClosed()
        },
        detent = if (form.large) SheetDetent.Large else SheetDetent.Medium,
        onDetentChange = { form.large = it == SheetDetent.Large },
        dismissible = !saving,
    ) {
        if (editing != null && change != null) {
            ChangeCarrierView(state, editing, form, change, saving, Modifier.testTag(CHANGE_CARRIER_SHEET))
        }
    }
}

/**
 * What the carrier editor holds (`ChangeCarrierView`'s `@State`): the carrier chosen, null for automatic detection, the
 * link, the postcodes, the house number and the phone digits typed, the postcode's country chosen, whether the picker is pushed, the detent asked for, and
 * whether the carrier asked for something when last seen ([roomy]), which took the sheet to the large detent.
 */
@Stable
internal class CarrierEditorForm(
    chosenCarrier: CarrierId?,
    trackingUrl: String,
    deliveryPostcode: String,
    chosenPostcodeCountry: String?,
    providerPostcode: String,
    pushed: Boolean,
    large: Boolean,
    roomy: Boolean = large,
    phoneDigits: String = "",
    houseNumber: String = "",
) {
    var chosenCarrier by mutableStateOf(chosenCarrier)
    val trackingUrlField = TextFieldState(trackingUrl)
    var trackingUrl: String
        get() = trackingUrlField.text.toString()
        set(value) = trackingUrlField.setTextIfChanged(value)
    val deliveryPostcodeField = TextFieldState(deliveryPostcode)
    var deliveryPostcode: String
        get() = deliveryPostcodeField.text.toString()
        set(value) = deliveryPostcodeField.setTextIfChanged(value)
    var chosenPostcodeCountry by mutableStateOf(chosenPostcodeCountry)
    val providerPostcodeField = TextFieldState(providerPostcode)
    var providerPostcode: String
        get() = providerPostcodeField.text.toString()
        set(value) = providerPostcodeField.setTextIfChanged(value)
    val phoneDigitsField = TextFieldState(phoneDigits)
    var phoneDigits: String
        get() = phoneDigitsField.text.toString()
        set(value) = phoneDigitsField.setTextIfChanged(value)
    val houseNumberField = TextFieldState(houseNumber)
    var houseNumber: String
        get() = houseNumberField.text.toString()
        set(value) = houseNumberField.setTextIfChanged(value)
    var pushed by mutableStateOf(pushed)
    var large by mutableStateOf(large)
    var roomy = roomy

    fun change(parcel: Parcel, catalog: CarrierCatalog, region: String?) = CarrierChange(
        parcel, chosenCarrier, trackingUrl, deliveryPostcode, chosenPostcodeCountry, phoneDigits, providerPostcode, catalog, region,
        // The fields start from the link's own address, so what they hold is what is typed.
        TypedAddress(deliveryPostcode, houseNumber),
    )

    /** Takes what `change` holds, as another carrier chosen leaves it ([CarrierChange.choosing]). */
    fun take(change: CarrierChange) {
        chosenCarrier = change.chosenCarrier
        trackingUrl = change.trackingUrl
        deliveryPostcode = change.fieldPostcode
        houseNumber = change.houseNumber
        chosenPostcodeCountry = change.chosenPostcodeCountry
        providerPostcode = change.providerPostcode
        phoneDigits = change.phoneDigits
    }

    companion object {
        /**
         * The editor as `request` opens it on `parcel` (`init(parcel:initialCarrier:)`), an empty required postcode
         * filled from those `given` before: empty without one.
         */
        fun start(
            request: CarrierEditorRequest?,
            parcel: Parcel?,
            catalog: CarrierCatalog,
            region: String?,
            given: List<GivenPostcode> = emptyList(),
        ): CarrierEditorForm {
            if (request == null || parcel == null) return CarrierEditorForm(null, "", "", null, "", pushed = false, large = false)
            val change = CarrierChange.start(parcel, request.initialCarrier, catalog, region, given)
            return CarrierEditorForm(
                change.chosenCarrier, change.trackingUrl, change.fieldPostcode, change.chosenPostcodeCountry, "",
                pushed = false, large = change.requirements.isNotEmpty(), phoneDigits = change.phoneDigits, houseNumber = change.houseNumber,
            )
        }

        val Saver = listSaver<CarrierEditorForm, Any>(
            save = {
                listOf(
                    it.chosenCarrier?.rawValue.orEmpty(), it.trackingUrl, it.deliveryPostcode, it.chosenPostcodeCountry.orEmpty(),
                    it.providerPostcode, it.pushed, it.large, it.roomy, it.phoneDigits,
                    it.houseNumber,
                )
            },
            restore = {
                CarrierEditorForm(
                    (it[0] as String).ifEmpty { null }?.let(::CarrierId), it[1] as String, it[2] as String,
                    (it[3] as String).ifEmpty { null }, it[4] as String, it[5] as Boolean, it[6] as Boolean,
                    it[7] as Boolean, it[8] as String, if (it.size > 9) it[9] as String else "",
                )
            },
        )
    }
}

/**
 * The key of the editor's title: what the button that opened it says ("Add postcode"), as long as the carrier it opened
 * on stays chosen, otherwise "Change carrier".
 */
private fun CarrierEditorRequest?.titleKey(change: CarrierChange?): String =
    this?.asked?.takeIf { change != null && change.selectedCarrier == (initialCarrier ?: change.parcel.carrier) } ?: CHANGE_CARRIER

/**
 * `ChangeCarrierView`'s `NavigationStack`: the form, and the carrier picker pushed over it from the carrier's row, the
 * form going out to the left and the picker coming in from the right as the system pushes, at once under Reduce Motion.
 * The bar's ‹ and the system's back take the picker away, as a choice in it does once it has set the carrier.
 */
@Composable
private fun ChangeCarrierView(
    state: DeliveriesState,
    request: CarrierEditorRequest,
    form: CarrierEditorForm,
    change: CarrierChange,
    saving: Boolean,
    modifier: Modifier,
) {
    val reduceMotion = PeekTheme.reduceMotion
    val focusManager = LocalFocusManager.current
    val work = state.source.pageWork
    val push = remember { Animatable(if (form.pushed) 1f else 0f) }
    LaunchedEffect(form.pushed, reduceMotion) {
        val target = if (form.pushed) 1f else 0f
        if (reduceMotion) push.snapTo(target) else push.animateTo(target, Motion.smooth(PUSH_DURATION))
    }
    val carrierRow = remember { AccessibilityFocus() }
    val pop = {
        form.pushed = false
        carrierRow.request()
    }
    // Before the picker's own, which ends its search first.
    BackHandler(enabled = form.pushed) { pop() }
    val pickerShown by remember { derivedStateOf { push.value > 0f } }
    val covered by remember { derivedStateOf { push.value >= 1f } }
    Layout(
        content = {
            Box(
                Modifier
                    .graphicsLayer { translationX = -push.value * size.width * PUSH_PARALLAX }
                    .then(if (covered) Modifier.clearAndSetSemantics {} else Modifier),
            ) {
                ChangeCarrierForm(
                    state, request, form, change, saving, carrierRow,
                    onPush = {
                        focusManager.clearFocus()
                        form.pushed = true
                        // The full list, and room for its letter rail.
                        form.large = true
                    },
                )
            }
            if (form.pushed || pickerShown) {
                Box(Modifier.graphicsLayer { translationX = (1 - push.value) * size.width }) {
                    PushedPicker(
                        state, change, localized(request.titleKey(change)),
                        onChoose = { carrier ->
                            val next = change.choosing(carrier, state.source.givenPostcodes)
                            if (next.selectedCarrier != change.selectedCarrier) work.dismiss(request.id)
                            form.take(next)
                        },
                        onBack = pop,
                    )
                }
            }
        },
        modifier = modifier.fillMaxSize().clipToBounds(),
    ) { measurables, constraints ->
        val placeables = measurables.map { it.measure(constraints) }
        layout(constraints.maxWidth, constraints.maxHeight) {
            // Under the picker once it is in, the form is kept as it was, out of sight, and its semantics are cleared
            // above: Compose still hands TalkBack an unplaced layout's nodes.
            if (!covered) placeables[0].place(0, 0)
            placeables.getOrNull(1)?.place(0, 0)
        }
    }
}

/**
 * `ChangeCarrierView`'s `Form`, titled by what opened it ([titleKey]): the number, and what changing its carrier does
 * unless it was opened for a detail; the carrier, whose row pushes the picker, and how it tracks; the fields the carrier
 * asks for, an optional postcode offered from those given before as in Add;
 * the postcode a provider asks for, in the carrier's own field when it has one ([CarrierChange.needsProviderPostcode]);
 * and why the change failed, brought into view where it stands under what a small phone shows, and read by TalkBack.
 * Cancel and Save in the bar, Save on only once the change is complete, and both off while it is saved. TalkBack starts
 * at the title.
 */
@Composable
private fun ChangeCarrierForm(
    state: DeliveriesState,
    request: CarrierEditorRequest,
    form: CarrierEditorForm,
    change: CarrierChange,
    saving: Boolean,
    carrierRow: AccessibilityFocus,
    onPush: () -> Unit,
) {
    val localizer = LocalLocalizer.current
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val parcel = change.parcel
    val catalog = change.catalog
    val error = state.source.pageWork.failure(request.id)
    // `.task(id: refusalQuestion)`: asked again, the last question's answer is dropped.
    val question = change.refusalQuestion(state.source.isDemo)
    var refusedQuestion by remember { mutableStateOf<NumberRefusalRequest?>(null) }
    LaunchedEffect(question) {
        val asked = question ?: return@LaunchedEffect
        refusedQuestion = if (NumberRefusals.refuses(asked) { state.source.numberRefusal(it) }) asked else null
    }
    val refused = question != null && refusedQuestion == question
    val title = request.titleKey(change)
    val changes = title == CHANGE_CARRIER
    SheetPage(
        title = localized(title),
        // "Save" alone leaves the title beside it whole on a narrow phone; TalkBack says what it saves.
        confirmation = localized(if (saving) "detail.changingCarrier" else "friends.save"),
        spokenConfirmation = if (saving || !changes) null else localized("detail.saveCarrier"),
        onConfirm = { state.saveCarrier(request, change) },
        confirmTag = CHANGE_CARRIER_SAVE,
        confirmEnabled = change.canSave && !saving,
        cancellation = localized("common.cancel"),
        onCancel = { state.closeCarrierEditor() },
        cancelEnabled = !saving,
        cancelTag = CHANGE_CARRIER_CANCEL,
    ) {
        val number = CarrierCatalog.format(parcel.trackingNumber, parcel.carrier)
        FormSection(null) {
            FormRowFrame(Modifier) {
                Text(
                    number, Modifier.testTag(CHANGE_CARRIER_NUMBER), color = colors.label,
                    style = type.style(IosTextStyle.Body, FontWeight.SemiBold, FontDesign.Monospaced).sfLines(),
                )
            }
            if (changes) {
                FormRowFrame(Modifier) {
                    Text(
                        localizer.text("detail.changeCarrierDescription", mapOf("number" to number)),
                        color = colors.secondaryText, style = type.footnote.sfLines(),
                    )
                }
            }
        }
        FormSection(localized("add.carrier")) {
            CarrierRow(change, refused, carrierRow, onPush)
            FormRowFrame(Modifier) {
                Text(change.hint(localizer), Modifier.testTag(CHANGE_CARRIER_HINT), color = colors.secondaryText, style = type.footnote.sfLines())
            }
        }
        // The house number is asked for while the parcel's link lacks it, counted once as it shows; one no address has is
        // pointed out once its field was left.
        var asked by rememberSaveable { mutableStateOf(false) }
        LaunchedEffect(change.lacksHouseNumber) {
            if (change.lacksHouseNumber && !asked) state.source.action(HOUSE_NUMBER_SHOWN, spot = "change")
            asked = change.lacksHouseNumber
        }
        var leftHouseNumber by remember { mutableStateOf<String?>(null) }
        val requirements = change.requirements
        if (requirements.isNotEmpty()) {
            val wrong = change.houseNumberWrong(leftHouseNumber)
            FormSection(
                null, footer = change.requirementsHelp(localizer, wrong),
                footerWarning = if (wrong) localizer.text("error.houseNumber") else null,
            ) {
                for (requirement in requirements) {
                    when (requirement.field) {
                        CarrierRequirement.Field.TrackingUrl -> FieldRow(requirement.isOptional) {
                            CarrierField(
                                form.trackingUrlField, localized("add.requirement.trackingUrl"), CHANGE_CARRIER_URL,
                                KeyboardOptions(KeyboardCapitalization.None, autoCorrectEnabled = false, keyboardType = KeyboardType.Uri),
                                singleLine = false,
                            )
                        }
                        CarrierRequirement.Field.DpdPostcode -> {
                            FieldRow(requirement.isOptional) {
                                val country = change.offeredPostcodeCountry
                                val carrierRequirement = change.carrierPostcodeRequirement
                                if (country != null && carrierRequirement != null) {
                                    PostcodeCountryMenu(change.selectedCarrier, carrierRequirement, country, catalog) { form.chosenPostcodeCountry = it }
                                    Spacer(Modifier.width(6.dp))
                                }
                                CarrierField(
                                    form.deliveryPostcodeField, localized("add.requirement.dpdPostcode"), CHANGE_CARRIER_POSTCODE,
                                    KeyboardOptions(
                                        KeyboardCapitalization.Characters, autoCorrectEnabled = false,
                                        keyboardType = postcodeKeyboard(change.postcodeKeys(requirement)),
                                    ),
                                    postalCode = true,
                                    filter = remember(requirement) { KeptTyping(requirement::typedValue) },
                                )
                            }
                            // An optional postcode is offered from those given before, as in Add, never filled in for
                            // the reader.
                            val offered = change.offeredPostcode(state.source.givenPostcodes)
                            if (offered != null) {
                                FormRowFrame(Modifier) {
                                    UsePostcodeButton(offered.postcode, CHANGE_CARRIER_USE_POSTCODE) {
                                        form.deliveryPostcode = offered.postcode
                                        offered.country?.let { form.chosenPostcodeCountry = it }
                                    }
                                }
                            }
                        }
                        CarrierRequirement.Field.HouseNumber -> FieldRow(requirement.isOptional) {
                            CarrierField(
                                form.houseNumberField, localized("add.requirement.houseNumber"), CHANGE_CARRIER_HOUSE_NUMBER,
                                KeyboardOptions(KeyboardCapitalization.None, autoCorrectEnabled = false, keyboardType = KeyboardType.Ascii),
                                monospacedDigits = true,
                                filter = remember(requirement) { KeptTyping(requirement::typedValue) },
                                onFocus = { inside -> leftHouseNumber = if (inside) null else form.houseNumber },
                            )
                        }
                        // Number keys, and no autofill hint: nothing on the phone fills in these digits.
                        CarrierRequirement.Field.PhoneDigits -> FieldRow(requirement.isOptional) {
                            CarrierField(
                                form.phoneDigitsField, localized("add.requirement.phoneDigits"), CHANGE_CARRIER_PHONE_DIGITS,
                                KeyboardOptions(
                                    KeyboardCapitalization.None, autoCorrectEnabled = false,
                                    keyboardType = if (requirement.inputMode == "numeric") KeyboardType.Number else KeyboardType.Ascii,
                                ),
                                monospacedDigits = true,
                                filter = remember(requirement) { KeptTyping(requirement::normalizedValue) },
                            )
                        }
                    }
                }
            }
        }
        if (change.needsProviderPostcode) {
            FormSection(null, footer = localizer.text("detail.providerInputNeeded", mapOf("provider" to change.inputProvider.orEmpty()))) {
                FieldRow(change.providerOptional) {
                    CarrierField(
                        form.providerPostcodeField, localized("add.requirement.dpdPostcode"), CHANGE_CARRIER_PROVIDER_POSTCODE,
                        KeyboardOptions(KeyboardCapitalization.Characters, autoCorrectEnabled = false),
                        postalCode = true,
                    )
                }
            }
        }
        if (error != null) {
            val inView = remember { BringIntoViewRequester() }
            LaunchedEffect(error) { inView.bringIntoView() }
            FormSection(null) {
                FormRowFrame(Modifier.bringIntoViewRequester(inView).testTag(CHANGE_CARRIER_ERROR)) {
                    PeekSymbol("exclamationmark.triangle.fill", font = type.body, tint = colors.red)
                    Spacer(Modifier.width(ERROR_GAP))
                    Text(
                        error, Modifier.weight(1f).semantics { liveRegion = LiveRegionMode.Polite },
                        color = colors.red, style = type.body.sfLines(),
                    )
                }
            }
        }
    }
}

/**
 * The carrier's row, a `NavigationLink` to the picker: the wand in ochre while automatic detection is chosen, else the
 * carrier's truck; its name, and under it in ochre that the carrier refuses the number; the chevron at its end.
 * TalkBack reads "Carrier", the name and the refusal as its value, and a button.
 */
@Composable
private fun CarrierRow(change: CarrierChange, refused: Boolean, focus: AccessibilityFocus, onPush: () -> Unit) {
    val localizer = LocalLocalizer.current
    val language = LocalLanguage.current
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val ochre = colors.resolve(ExperimentalPalette.ochre)
    val name = change.carrierName(localizer)
    val refusal = localized("add.line.refused")
    val label = localized("add.carrier")
    FormRowFrame(
        Modifier
            .testTag(CHANGE_CARRIER_ROW)
            .accessibilityFocus(focus)
            .button(interactionSource = null, indication = RowHighlight.Row, role = Role.Button, onClick = onPush)
            .clearAndSetSemantics {
                contentDescription = label
                stateDescription = listOfNotNull(name, refusal.takeIf { refused }).joinToString(", ")
                role = Role.Button
                onClick {
                    onPush()
                    true
                }
            },
    ) {
        if (change.automatic) {
            Box(Modifier.width(MARK_WIDTH), contentAlignment = Alignment.Center) {
                PeekSymbol("wand.and.sparkles", font = type.body, tint = ochre)
            }
        } else {
            val identity = carrierIdentity(change.selectedCarrier, language)
            if (identity != null) CarrierTruck(identity) else Spacer(Modifier.width(MARK_WIDTH))
        }
        Spacer(Modifier.width(MARK_GAP))
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
            Text(name, color = colors.label, style = type.body.sfLines())
            if (refused) Text(refusal, Modifier.testTag(CHANGE_CARRIER_REFUSED), color = ochre, style = type.caption.sfLines())
        }
        PeekSymbol(
            "chevron.right", Modifier.padding(start = 8.dp),
            font = type.style(IosTextStyle.Footnote, FontWeight.SemiBold), tint = colors.tertiaryLabel,
        )
    }
}

/** A field's row, with "Optional" after it, or under it at the largest text sizes, where one line leaves the field too little. */
@Composable
private fun FieldRow(optional: Boolean, field: @Composable RowScope.() -> Unit) {
    val word: @Composable (Modifier) -> Unit = {
        Text(localized("add.optional"), it, color = PeekTheme.colors.secondaryText, style = PeekTheme.type.caption.sfLines())
    }
    FormRowFrame(Modifier) {
        if (optional && PeekTheme.dynamicTypeSize.isAccessibilitySize) {
            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically, content = field)
                word(Modifier)
            }
        } else {
            field()
            if (optional) word(Modifier.padding(start = 6.dp))
        }
    }
}

/**
 * A field of the form as iOS draws one, its placeholder in the tertiary grey while it is empty, the cursor in the
 * accent. TalkBack reads the placeholder as its name. A postcode's ([postalCode]) offers the postcodes autofill knows.
 * The keyboard offers no suggestions, as each of the form's fields is `.autocorrectionDisabled()` ([NoSuggestions]).
 * It keeps the focus and the keyboard through the window made again.
 */
@Composable
private fun RowScope.CarrierField(
    state: TextFieldState,
    placeholder: String,
    tag: String,
    keyboard: KeyboardOptions,
    singleLine: Boolean = true,
    postalCode: Boolean = false,
    monospacedDigits: Boolean = false,
    filter: InputTransformation? = null,
    onFocus: ((Boolean) -> Unit)? = null,
) {
    val colors = PeekTheme.colors
    val base = PeekTheme.type.body.sfLines()
    val font = if (monospacedDigits) base.copy(fontFeatureSettings = "tnum") else base
    NoSuggestions {
        BasicTextField(
            state,
            Modifier
                .weight(1f)
                .testTag(tag)
                .then(if (onFocus == null) Modifier else Modifier.onFocusChanged { onFocus(it.isFocused) })
                .keptFocus(tag)
                .semantics {
                    contentDescription = placeholder
                    if (postalCode) contentType = ContentType.PostalCode
                },
            inputTransformation = filter,
            textStyle = font.copy(color = colors.label),
            lineLimits = if (singleLine) TextFieldLineLimits.SingleLine else TextFieldLineLimits.MultiLine(),
            cursorBrush = SolidColor(colors.accent),
            keyboardOptions = keyboard,
            decorator = { text ->
                Box(contentAlignment = Alignment.CenterStart) {
                    if (state.text.isEmpty()) Text(placeholder, Modifier.clearAndSetSemantics {}, color = colors.secondaryText, style = font)
                    text()
                }
            },
        )
    }
}

/** The keyboard a postcode field opens with: Android has no letters that open on their numbers, so the letters. */
internal fun postcodeKeyboard(keys: CarrierChange.PostcodeKeys): KeyboardType = when (keys) {
    CarrierChange.PostcodeKeys.NumberPad -> KeyboardType.Number
    CarrierChange.PostcodeKeys.NumbersAndPunctuation, CarrierChange.PostcodeKeys.AsciiCapable -> KeyboardType.Ascii
}

/**
 * `PostcodeCountryMenu`: the postcode's country beside its field, its flag, its code and the up and down chevrons in
 * the ink, which opens the menu of the countries the field takes, the carrier's own first and the others after a
 * hairline, each with its flag and name. TalkBack reads "Delivery country", the country's name and a drop-down list,
 * as the iPhone's pop-up button. [modifier] is its room around what it shows, which a tap anywhere in opens it too
 * (`inset`). Off while not [enabled], looking the same, as a menu in its own colours does.
 */
@Composable
internal fun PostcodeCountryMenu(
    carrier: CarrierId,
    requirement: CarrierRequirement,
    country: String,
    catalog: CarrierCatalog,
    modifier: Modifier = Modifier,
    tag: String = CHANGE_CARRIER_COUNTRY,
    enabled: Boolean = true,
    choose: (String) -> Unit,
) {
    CountryMenu(
        country,
        { language -> catalog.postcodeCountryChoices(carrier, requirement, language).let { it.own to it.others } },
        modifier, tag, ::postcodeCountryTag, enabled, choose,
    )
}

/**
 * [PostcodeCountryMenu] for any list of countries (`choices`: those that come first, then the others after a hairline),
 * each option tagged by [optionTag]. With no [country] chosen yet, it shows "Delivery country" in the secondary grey
 * before the chevrons.
 */
@Composable
internal fun CountryMenu(
    country: String?,
    choices: (AppLanguage) -> Pair<List<String>, List<String>>,
    modifier: Modifier = Modifier,
    tag: String,
    optionTag: (String) -> String,
    enabled: Boolean = true,
    choose: (String) -> Unit,
) {
    val language = LocalLanguage.current
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val menus = LocalSheetMenus.current
    var bounds by remember { mutableStateOf(Rect.Zero) }
    val returnFocus = remember { AccessibilityFocus() }
    val label = localized("add.requirement.postcodeCountry")
    val name = country?.let { TrackingLocation.countryName(it, language) }
    val open = {
        val (own, others) = choices(language)
        val codes = own + others
        val options = codes.mapIndexed { index, code ->
            MenuOption(
                "${TrackingLocation.flag(code)} ${TrackingLocation.countryName(code, language)}",
                tag = optionTag(code),
                startsSection = index == own.size && index > 0,
            )
        }
        menus?.content = {
            SheetMenu(
                options, codes.indexOf(country), bounds, bounds.right,
                onClose = {
                    menus.content = null
                    returnFocus.request()
                },
                leading = bounds.left,
                onSelect = { choose(codes[it]) },
            )
        }
    }
    Row(
        Modifier
            .testTag(tag)
            .onGloballyPositioned { bounds = it.boundsInWindow() }
            .accessibilityFocus(returnFocus)
            .button(interactionSource = null, indication = ControlHighlight.Default, enabled = enabled, role = Role.DropdownList, onClick = open)
            .clearAndSetSemantics {
                contentDescription = label
                if (name != null) stateDescription = name
                role = Role.DropdownList
                if (enabled) {
                    onClick {
                        open()
                        true
                    }
                } else {
                    disabled()
                }
            }
            .then(modifier),
        horizontalArrangement = Arrangement.spacedBy(4.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        if (country != null) {
            Text(TrackingLocation.flag(country), style = type.body)
            Text(country, color = colors.ink, style = type.style(IosTextStyle.Body, FontWeight.Medium))
        } else {
            Text(label, color = colors.secondaryText, style = type.body)
        }
        PeekSymbol("chevron.up.chevron.down", font = type.style(IosTextStyle.Caption2, FontWeight.SemiBold), tint = colors.secondaryText)
    }
}

/**
 * The picker pushed in the editor (`NavigationLink { CarrierPickerView(...) }`), on the sheet's ground: automatic
 * detection first where the number has an automatic carrier, then the parcel's own carrier, those its number fits and
 * those used before (`pickerSections`), without tags; the stack's ‹ at the bar's leading end, read by the form's
 * `title`.
 */
@Composable
private fun PushedPicker(
    state: DeliveriesState,
    change: CarrierChange,
    title: String,
    onChoose: (CarrierId?) -> Unit,
    onBack: () -> Unit,
) {
    val localizer = LocalLocalizer.current
    val parcels = state.parcels
    val sections = remember(change.parcel, change.catalog, parcels, localizer) {
        change.pickerSections(parcels, ParcelLookupCountry.hint(Device.region())).map {
            CarrierPickerSection(it.id, localizer.text(it.titleKey), it.carriers)
        }
    }
    val automatic = if (change.automaticCarrier == null) null else {
        CarrierPickerAutomatic(change.automaticDescription(localizer), recommended = false, busy = false)
    }
    Box(Modifier.fillMaxSize()) {
        LocalSheetGround.current?.invoke(Modifier.fillMaxSize())
        CarrierPicker(
            selection = change.chosenCarrier,
            sections = sections,
            onSelect = onChoose,
            onLeave = onBack,
            automatic = automatic,
            leading = { PickerBack(title, onBack) },
        )
    }
}

/**
 * The stack's ‹ on its glass circle. TalkBack reads it by the form's title ([label]), as VoiceOver reads UIKit's back
 * button, and goes there as the picker comes in.
 */
@Composable
private fun PickerBack(label: String, onBack: () -> Unit) {
    val colors = PeekTheme.colors
    val focus = remember { AccessibilityFocus() }
    LaunchedEffect(Unit) { focus.request() }
    GlassSurface(CapsuleShape, Modifier.size(BACK_SIZE), backdrop = null, behind = colors.groupedBackground) {
        Box(
            Modifier
                .size(BACK_SIZE)
                .testTag(CHANGE_CARRIER_BACK)
                .accessibilityFocus(focus)
                .button(interactionSource = null, indication = PressStyle.tactile(0.94f), onClick = onBack)
                .semantics {
                    contentDescription = label
                    role = Role.Button
                },
            contentAlignment = Alignment.Center,
        ) {
            PeekSymbol("chevron.left", font = PeekTheme.type.fixed(BACK_SYMBOL, FontWeight.SemiBold), scale = SymbolScale.Large, tint = colors.ink)
        }
    }
}

internal fun postcodeCountryTag(code: String) = "$CHANGE_CARRIER_COUNTRY.$code"

internal const val CHANGE_CARRIER_SHEET = "changeCarrier"
internal const val CHANGE_CARRIER_SAVE = "changeCarrier.save"
internal const val CHANGE_CARRIER_CANCEL = "changeCarrier.cancel"
internal const val CHANGE_CARRIER_NUMBER = "changeCarrier.number"
internal const val CHANGE_CARRIER_ROW = "changeCarrier.carrier"
internal const val CHANGE_CARRIER_REFUSED = "changeCarrier.refused"
internal const val CHANGE_CARRIER_HINT = "changeCarrier.hint"
internal const val CHANGE_CARRIER_URL = "changeCarrier.trackingUrl"
internal const val CHANGE_CARRIER_POSTCODE = "changeCarrier.postcode"
internal const val CHANGE_CARRIER_USE_POSTCODE = "changeCarrier.usePostcode"
internal const val CHANGE_CARRIER_HOUSE_NUMBER = "changeCarrier.houseNumber"
internal const val CHANGE_CARRIER_PHONE_DIGITS = "changeCarrier.phoneDigits"
internal const val CHANGE_CARRIER_COUNTRY = "changeCarrier.country"
internal const val CHANGE_CARRIER_PROVIDER_POSTCODE = "changeCarrier.providerPostcode"
internal const val CHANGE_CARRIER_ERROR = "changeCarrier.error"
internal const val CHANGE_CARRIER_BACK = "changeCarrier.back"

private const val CHANGE_CARRIER = "detail.changeCarrier"
private const val PUSH_DURATION = 0.5
/** How far the form goes left as the picker comes in, of its width, as UIKit's push moves the page under. */
private const val PUSH_PARALLAX = 0.3f
private val MARK_WIDTH = 27.dp
private val MARK_GAP = 10.dp
private val ERROR_GAP = 12.dp
private val BACK_SIZE = 44.dp
private const val BACK_SYMBOL = 17f
