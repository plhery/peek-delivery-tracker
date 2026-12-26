package com.plhery.peekdeliverytracker.ui.deliveries

import android.content.ClipData
import android.content.ClipDescription
import android.view.KeyEvent
import androidx.activity.compose.LocalActivity
import androidx.activity.compose.LocalOnBackPressedDispatcherOwner
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.AnimatedVisibilityScope
import androidx.compose.animation.EnterExitState
import androidx.compose.animation.EnterTransition
import androidx.compose.animation.ExitTransition
import androidx.compose.animation.animateContentSize
import androidx.compose.animation.core.MutableTransitionState
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.rememberTransition
import androidx.compose.animation.core.snap
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.draganddrop.dragAndDropTarget
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.IntrinsicSize
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.WindowInsetsSides
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.ime
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.only
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.union
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.layout.wrapContentHeight
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.text.input.InputTransformation
import androidx.compose.foundation.text.input.TextFieldBuffer
import androidx.compose.foundation.text.input.TextFieldLineLimits
import androidx.compose.foundation.text.input.TextFieldState
import androidx.compose.foundation.text.input.then
import androidx.compose.foundation.text.selection.SelectionContainer
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.SideEffect
import androidx.compose.runtime.Stable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.derivedStateOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.saveable.listSaver
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.runtime.snapshotFlow
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.autofill.ContentType
import androidx.compose.ui.draganddrop.DragAndDropEvent
import androidx.compose.ui.draganddrop.DragAndDropTarget
import androidx.compose.ui.draganddrop.mimeTypes
import androidx.compose.ui.draganddrop.toAndroidDragEvent
import androidx.compose.ui.focus.FocusDirection
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.key.Key
import androidx.compose.ui.input.key.KeyEventType
import androidx.compose.ui.input.key.isAltPressed
import androidx.compose.ui.input.key.isCtrlPressed
import androidx.compose.ui.input.key.isMetaPressed
import androidx.compose.ui.input.key.isShiftPressed
import androidx.compose.ui.input.key.key
import androidx.compose.ui.input.key.onPreviewKeyEvent
import androidx.compose.ui.input.key.type
import androidx.compose.ui.layout.LayoutCoordinates
import androidx.compose.ui.layout.boundsInWindow
import androidx.compose.ui.layout.findRootCoordinates
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.layout.positionInWindow
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.platform.LocalUriHandler
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.CustomAccessibilityAction
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.contentType
import androidx.compose.ui.semantics.customActions
import androidx.compose.ui.semantics.disabled
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.onClick
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.semantics.toggleableState
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.LinkAnnotation
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.TextLayoutResult
import androidx.compose.ui.text.TextLinkStyles
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.state.ToggleableState
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.IntSize
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.view.ViewCompat
import com.plhery.peekdeliverytracker.core.AddParcelView as AddParcelLogic
import com.plhery.peekdeliverytracker.core.AuthenticationState
import com.plhery.peekdeliverytracker.core.CarrierCatalog
import com.plhery.peekdeliverytracker.core.CarrierMatch
import com.plhery.peekdeliverytracker.core.CarrierPostcodes
import com.plhery.peekdeliverytracker.core.CarrierRecognition
import com.plhery.peekdeliverytracker.core.CarrierRequirement
import com.plhery.peekdeliverytracker.core.ExperimentalPalette
import com.plhery.peekdeliverytracker.core.Localizer
import com.plhery.peekdeliverytracker.core.NumberInText
import com.plhery.peekdeliverytracker.core.NumberRefusals
import com.plhery.peekdeliverytracker.core.OrderShop
import com.plhery.peekdeliverytracker.core.ParcelAddition
import com.plhery.peekdeliverytracker.core.ParcelAddressInput
import com.plhery.peekdeliverytracker.core.ParcelLookupCountry
import com.plhery.peekdeliverytracker.core.PostcodeFill
import com.plhery.peekdeliverytracker.core.SeveralChoice
import com.plhery.peekdeliverytracker.core.ShopLinkNotice
import com.plhery.peekdeliverytracker.core.ShopLinkReading
import com.plhery.peekdeliverytracker.core.ShopTrackingLinks
import com.plhery.peekdeliverytracker.core.notice
import com.plhery.peekdeliverytracker.core.openSites
import com.plhery.peekdeliverytracker.core.ordersOwner
import com.plhery.peekdeliverytracker.core.shopLinkQuery
import com.plhery.peekdeliverytracker.core.shopOwner
import com.plhery.peekdeliverytracker.core.waitWords
import com.plhery.peekdeliverytracker.core.TrackingInputMatch
import com.plhery.peekdeliverytracker.core.TrackingLocation
import com.plhery.peekdeliverytracker.core.api.CarrierDetectionResponse
import com.plhery.peekdeliverytracker.core.api.CarrierDetectionResponseAmazonShippingStatus
import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.DeliveryApiError
import com.plhery.peekdeliverytracker.core.GivenPostcode
import com.plhery.peekdeliverytracker.core.api.NumberRefusalRequest
import com.plhery.peekdeliverytracker.platform.Device
import com.plhery.peekdeliverytracker.ui.AccessibilityFocus
import com.plhery.peekdeliverytracker.ui.KeptTyping
import com.plhery.peekdeliverytracker.ui.LocalLanguage
import com.plhery.peekdeliverytracker.ui.LocalLocalizer
import com.plhery.peekdeliverytracker.ui.NoSuggestions
import com.plhery.peekdeliverytracker.ui.accessibilityFocus
import com.plhery.peekdeliverytracker.ui.arrival.UnlockReason
import com.plhery.peekdeliverytracker.ui.draw.ActivityIndicator
import com.plhery.peekdeliverytracker.ui.draw.CarrierTruck
import com.plhery.peekdeliverytracker.ui.draw.ContinuousRoundedShape
import com.plhery.peekdeliverytracker.ui.draw.experimentalSurface
import com.plhery.peekdeliverytracker.ui.escapeBeforeKeyboard
import com.plhery.peekdeliverytracker.ui.keptFocus
import com.plhery.peekdeliverytracker.ui.setTextIfChanged
import com.plhery.peekdeliverytracker.ui.settings.SettingsButtonRow
import com.plhery.peekdeliverytracker.ui.settings.SettingsGroup
import com.plhery.peekdeliverytracker.ui.sheet.BarCancel
import com.plhery.peekdeliverytracker.ui.sheet.FullScreenCover
import com.plhery.peekdeliverytracker.ui.sheet.KeyboardScrollColumn
import com.plhery.peekdeliverytracker.ui.sheet.LocalSheetGround
import com.plhery.peekdeliverytracker.ui.sheet.LocalSheetMenus
import com.plhery.peekdeliverytracker.ui.sheet.MenuOption
import com.plhery.peekdeliverytracker.ui.sheet.Sheet
import com.plhery.peekdeliverytracker.ui.sheet.SheetDetent
import com.plhery.peekdeliverytracker.ui.sheet.SheetMenu
import com.plhery.peekdeliverytracker.ui.sheet.sheetBottomInset
import com.plhery.peekdeliverytracker.ui.symbols.PeekSymbol
import com.plhery.peekdeliverytracker.ui.tabs.LocalLayersAbove
import com.plhery.peekdeliverytracker.ui.theme.FontDesign
import com.plhery.peekdeliverytracker.ui.theme.IosTextStyle
import com.plhery.peekdeliverytracker.ui.theme.LocalCarrierIdentities
import com.plhery.peekdeliverytracker.ui.theme.MinimumScale
import com.plhery.peekdeliverytracker.ui.theme.Motion
import com.plhery.peekdeliverytracker.ui.theme.PeekTheme
import com.plhery.peekdeliverytracker.ui.theme.PressStyle
import com.plhery.peekdeliverytracker.ui.theme.SensoryFeedback
import com.plhery.peekdeliverytracker.ui.theme.SensoryFeedbackEffect
import com.plhery.peekdeliverytracker.ui.theme.button
import com.plhery.peekdeliverytracker.ui.theme.carrierIdentity
import com.plhery.peekdeliverytracker.ui.theme.guidePages
import com.plhery.peekdeliverytracker.ui.theme.sfLines
import kotlin.math.roundToInt
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.delay
import kotlinx.coroutines.ensureActive
import kotlinx.coroutines.flow.collectLatest
import kotlinx.coroutines.flow.drop
import kotlinx.coroutines.flow.mapNotNull
import kotlinx.coroutines.flow.merge
import kotlinx.coroutines.launch
import kotlinx.coroutines.withTimeoutOrNull

/**
 * Add (`showingAdd`, ParcelListView's `addShown(asForm:)`): wherever the list isn't side by side, a full-screen cover
 * over the whole window (`.fullScreenCover`), which only its ✕, Escape and the back close; side by side, the app's sheet
 * as a form in the window's middle (`.sheet` with `.presentationSizing(.form)`), which a tap beside it closes too. None
 * closes it while it saves (`interactiveDismissDisabled(saving)`), and once saved it goes down still saying so. Once it
 * has gone the list shows the card it added (`addClosed`). What was typed, the carrier chosen and the picker or the
 * scanner open stay through a window made again, the field with the focus keeping it and the keyboard.
 */
@Composable
internal fun AddParcelHost(state: DeliveriesState) {
    val request = state.addition
    // The request Add shows, kept while it goes down.
    var shown by remember { mutableStateOf(request) }
    if (request != null) shown = request
    val adding = shown
    val catalog = LocalCarrierIdentities.current?.catalog ?: CarrierCatalog.shared
    val form = rememberSaveable(adding?.id, saver = AddForm.Saver) {
        AddForm.start(adding?.draft, catalog, adding?.label.orEmpty(), ParcelLookupCountry.hint(Device.region()))
    }
    val work = state.source.pageWork
    val saving = adding != null && work.saving(adding.id)
    val title = localized(if (adding?.let(state::order) != null) "order.addNumber" else "add.title")
    val cover = !state.sheetsAsForms
    val content: @Composable () -> Unit = {
        if (adding != null) {
            // Under the picker or the scanner, TalkBack reaches only them.
            val hidden = if (form.showingPicker || form.showingScanner) Modifier.clearAndSetSemantics {} else Modifier
            // Another parcel's number starts Add afresh, in the same sheet ([DeliveriesState.answerArriving]).
            key(adding.id) { AddParcelView(state, adding, form, cover, hidden.testTag(ADD_PARCEL)) }
        }
    }
    if (cover) {
        FullScreenCover(
            visible = request != null, onDismiss = state::closeAdd, paneTitle = title, id = "add",
            onClosed = { state.addClosed(adding) }, dismissible = !saving, content = content,
        )
    } else {
        // The iPad's form shows no drag indicator: `presentationSizing(.form)` alone. Over the whole screen on a phone,
        // Add has no top edge to light.
        Sheet(
            visible = request != null, onDismiss = state::closeAdd, paneTitle = title, id = "add", detents = listOf(SheetDetent.Large),
            onClosed = { state.addClosed(adding) }, dismissible = !saving, grabber = false, lit = true, content = content,
        )
    }
}

/**
 * What Add holds (`AddParcelView`'s `@State`): the name and the text typed, those of several numbers left out, the
 * carrier chosen, the number to add as typed, recognition and the answers of the checks, the link and the phone digits
 * typed, each carrier's postcode and the country chosen beside it, the postcode filled in from those given before,
 * Amazon's check asked again, the country picked to look the number up for,
 * the picker or the scanner open, the keyboard or the scanner opened once, a paste that found nothing, and what a
 * shop's link in the field named. All of it stays through a window made again, as the iPhone's `@State` does, so no
 * check is asked again for what it answered.
 */
@Stable
internal class AddForm(
    label: String,
    trackingInput: String,
    choices: Map<String, Boolean>,
    carrierOverride: CarrierId?,
    asTyped: String?,
    recognition: CarrierRecognition,
    refusedQuestion: NumberRefusalRequest?,
    verifiedCarrier: CarrierDetectionResponse?,
    lookedUp: String?,
    trackingUrl: String,
    postcodes: CarrierPostcodes,
    postcodeFills: Map<CarrierId, PostcodeFill>,
    lookupAttempt: Int,
    showingPicker: Boolean,
    didFocus: Boolean,
    pasteFailed: Boolean,
    preparedFor: CarrierId?,
    showingScanner: Boolean,
    phoneDigits: String,
    digitsNumber: String?,
    pickedCountry: ParcelAddition.PickedCountry? = null,
    shopLink: ShopLinkRead? = null,
    unrecognizedShown: String? = null,
    shopImportShown: String? = null,
    waysShown: Boolean = false,
    existingShown: String? = null,
    addressInput: ParcelAddressInput = ParcelAddressInput(),
    severalShown: Boolean = false,
) {
    var label by mutableStateOf(label)
    var trackingInput by mutableStateOf(trackingInput)

    /** Those of several numbers the reader picked and left out, normalized ([SeveralChoice.choices]). */
    var choices by mutableStateOf(choices)
    var carrierOverride by mutableStateOf(carrierOverride)
    var asTyped by mutableStateOf(asTyped)
    var recognition by mutableStateOf(recognition)
    var refusedQuestion by mutableStateOf(refusedQuestion)
    var verifiedCarrier by mutableStateOf(verifiedCarrier)

    /** Amazon's check this opening last ran to its end, the number and its attempt (the `.task(id:)` it ran for). */
    var lookedUp = lookedUp
    var trackingUrl by mutableStateOf(trackingUrl)

    /** The postcode given for each carrier and the country chosen beside it: the field shows the carrier in play's. */
    var postcodes by mutableStateOf(postcodes)

    /** What each carrier's field was filled with from the postcodes given before (`CarrierPostcodes.fills`). */
    var postcodeFills by mutableStateOf(postcodeFills)

    /** The last 4 digits of a phone, for a carrier that shows a parcel only with them; sent only while its field shows. */
    var phoneDigits by mutableStateOf(phoneDigits)

    /** The postcode and house number typed for a carrier whose link takes them, each kept for its carrier. */
    var addressInput by mutableStateOf(addressInput)

    /** The number the phone digits go with: another one starts them empty (`ParcelPhoneInput`). */
    var digitsNumber = digitsNumber

    /** The country picked for the carriers to be asked for, for one number: never kept beyond this Add. */
    var pickedCountry by mutableStateOf(pickedCountry)
    var lookupAttempt by mutableIntStateOf(lookupAttempt)
    var showingPicker by mutableStateOf(showingPicker)
    var showingScanner by mutableStateOf(showingScanner)
    var didFocus = didFocus
    var pasteFailed by mutableStateOf(pasteFailed)

    /** How many pastes in a row found nothing to paste, so that each is read out, though the message stays the same. */
    var pasteFailures by mutableIntStateOf(0)

    /** What the shop links the field holds named, once read: kept for those links alone. */
    var shopLink by mutableStateOf(shopLink)

    /** The ID no carrier recognises whose note was last counted as it showed (`add-unrecognized-shown`). */
    var unrecognizedShown = unrecognizedShown

    /** The spot and number whose offer of Import from shops was last counted as it showed (`shop-import-offer-shown`). */
    var shopImportShown = shopImportShown

    /** Whether Add's other ways were counted as they showed in this opening (`add-ways-shown`). */
    var waysShown = waysShown

    /** The number whose parcel in Peek already was last counted as Add showed it (`add-existing-shown`). */
    var existingShown = existingShown

    /** Whether the list of several numbers was counted as it showed in this opening (`add-several-shown`). */
    var severalShown = severalShown

    /**
     * The field's text as a paste, a scan, a share or a fill put it there, whose shop links are read at once; typed,
     * they are read once typing pauses.
     */
    var shopLinkAtOnce: String? = null

    /**
     * The carrier whose details were last prepared (`onChange(of: resolvedCarrier, initial: true)`), or the one the
     * check suggests ([ParcelAddition.inputCarrier]).
     */
    var preparedFor = preparedFor

    /**
     * `lookupCountry`: the country the carriers are asked for unless one is picked, the phone's (`ParcelLookupCountry.hint`).
     * [choice]: which of several numbers are added or followed already, and [addingTogether], whether Add adds them now.
     */
    fun addition(
        demo: Boolean, catalog: CarrierCatalog, region: String?, lookupCountry: String?,
        choice: SeveralChoice = SeveralChoice(), addingTogether: Boolean = false,
    ) = ParcelAddition(
        trackingInput, choice.copy(choices = choices), carrierOverride, asTyped, recognition, refusedQuestion, verifiedCarrier, trackingUrl,
        phoneDigits = phoneDigits, demo = demo, catalog = catalog, region = region, deviceLookupCountry = lookupCountry,
        pickedCountry = pickedCountry, addressInput = addressInput, addingTogether = addingTogether,
    ).withPostcode(postcodes, postcodeFills)

    /** Takes the text, the carrier chosen and recognition from `addition`. */
    fun take(addition: ParcelAddition) {
        trackingInput = addition.trackingInput
        carrierOverride = addition.carrierOverride
        recognition = addition.recognition
    }

    companion object {
        /** Add as it opens, with `draft` in its field, settled at once, and the name shared with it (`init(draft:)`). */
        fun start(draft: String?, catalog: CarrierCatalog, label: String = "", country: String? = null) = AddForm(
            label = label, trackingInput = draft.orEmpty(), choices = emptyMap(), carrierOverride = null, asTyped = null,
            recognition = CarrierRecognition(draft?.let { ParcelAddition.trackingNumber(it, catalog, country) }), refusedQuestion = null,
            verifiedCarrier = null, lookedUp = null, trackingUrl = "", postcodes = CarrierPostcodes(),
            postcodeFills = emptyMap(), lookupAttempt = 0, showingPicker = false,
            didFocus = false, pasteFailed = false, preparedFor = null, showingScanner = false, phoneDigits = "",
            digitsNumber = null,
        ).apply { shopLinkAtOnce = draft }

        val Saver = listSaver<AddForm, Any>(
            save = {
                val recognition = it.recognition
                listOf(
                    it.label, it.trackingInput, it.choices.map { (number, picked) -> if (picked) "+$number" else number }, it.carrierOverride?.rawValue.orEmpty(), it.asTyped.orEmpty(),
                    recognition.settledNumber ?: NONE, it.trackingUrl, it.postcodes.kept, it.postcodes.keptCountries,
                    PostcodeFill.kept(it.postcodeFills), it.lookupAttempt, it.showingPicker, it.didFocus,
                    it.pasteFailed, it.preparedFor?.rawValue ?: NONE, recognition.failedNumber ?: NONE,
                    recognition.answer?.let(ParcelAddition::keptAnswer) ?: NONE, it.verifiedCarrier?.let(ParcelAddition::keptAnswer) ?: NONE,
                    it.refusedQuestion?.let(ParcelAddition::keptQuestion) ?: NONE, it.lookedUp ?: NONE, it.showingScanner,
                    it.phoneDigits, it.digitsNumber ?: NONE, PostcodeFill.keptCountries(it.postcodeFills),
                    recognition.askedSpelling ?: NONE, recognition.askedCountry ?: NONE, it.pickedCountry?.number ?: NONE,
                    it.pickedCountry?.country ?: NONE,
                    it.shopLink?.takeIf { read -> read.query == ShopTrackingLinks.query(it.trackingInput) }?.let { read -> ShopLinkReading.kept(read.reading) } ?: NONE,
                    it.unrecognizedShown ?: NONE,
                    it.shopImportShown ?: NONE,
                    it.waysShown,
                    it.existingShown ?: NONE,
                    it.addressInput.kept,
                    it.severalShown,
                )
            },
            restore = {
                fun text(index: Int) = (it[index] as String).ifEmpty { null }
                fun kept(index: Int) = (it[index] as String).takeIf { value -> value != NONE }
                fun texts(index: Int) = (it[index] as? List<*>).orEmpty().map { value -> value as String }
                AddForm(
                    it[0] as String, it[1] as String, texts(2).associate { number -> number.removePrefix("+") to number.startsWith("+") }, text(3)?.let(::CarrierId), text(4),
                    CarrierRecognition(
                        kept(5), kept(16)?.let(ParcelAddition::answer), kept(15), if (it.size > 24) kept(24) else null,
                        if (it.size > 25) kept(25) else null,
                    ),
                    kept(18)?.let(ParcelAddition::question), kept(17)?.let(ParcelAddition::answer), kept(19),
                    it[6] as String, CarrierPostcodes.from(texts(7), texts(8)),
                    PostcodeFill.from(texts(9), if (it.size > 23) texts(23) else emptyList()), it[10] as Int,
                    it[11] as Boolean, it[12] as Boolean, it[13] as Boolean, kept(14)?.let(::CarrierId), it[20] as Boolean,
                    it[21] as String, kept(22),
                    if (it.size > 27) kept(26)?.let { number -> kept(27)?.let { country -> ParcelAddition.PickedCountry(number, country) } } else null,
                    if (it.size > 28) {
                        kept(28)?.let(ShopLinkReading::restored)?.let { reading -> ShopTrackingLinks.query(it[1] as String)?.let { query -> ShopLinkRead(query, reading) } }
                    } else {
                        null
                    },
                    if (it.size > 29) kept(29) else null,
                    if (it.size > 30) kept(30) else null,
                    it.size > 31 && it[31] as Boolean,
                    if (it.size > 32) kept(32) else null,
                    if (it.size > 33) ParcelAddressInput.from(texts(33)) else ParcelAddressInput(),
                    it.size > 34 && it[34] as Boolean,
                )
            },
        )

        /** Kept for a value that is none, where an empty one means something else. */
        private const val NONE = "\u0000"
    }
}

/** What the shop links [query] (the field's, as Add sends them) named: a link unresolved, or no answer. */
internal data class ShopLinkRead(val query: String, val reading: ShopLinkReading)

/** The fields Add moves the focus between (`focusedField`), and the one that has it. */
@Stable
private class AddFocus {
    val requesters = ParcelAddition.Field.entries.associateWith { FocusRequester() }
    var focused by mutableStateOf<ParcelAddition.Field?>(null)

    var composing: ParcelAddition.Field? = null

    fun request(field: ParcelAddition.Field) {
        runCatching { requesters.getValue(field).requestFocus() }
    }
}

/**
 * `AddParcelView`: the title and its ✕ over the form, with it at the accessibility sizes and where the window is too low
 * for the title, Add and the number's field together (a phone on its side, its keyboard up); the tracking field with what
 * it found under it, the details the carrier needs, the name, and why it failed; Add pinned at the foot, above the
 * keyboard. A number settles as the field is left, pasted, filled in or chosen, and then the carriers are asked about
 * it, Amazon checked, and a carrier picked by hand that refuses it pointed out; 300 ms after Add has come up the
 * keyboard opens on the field, or the scanner where Add was asked to scan and the device can. A carrier found plays a
 * tick (B-H05).
 */
@Composable
private fun AddParcelView(state: DeliveriesState, request: AddRequest, form: AddForm, cover: Boolean, modifier: Modifier) {
    val source = state.source
    val localizer = LocalLocalizer.current
    val colors = PeekTheme.colors
    val reduceMotion = PeekTheme.reduceMotion
    val large = PeekTheme.dynamicTypeSize.isAccessibilitySize
    val catalog = LocalCarrierIdentities.current?.catalog ?: CarrierCatalog.shared
    val region = remember { CarrierCatalog.deviceCountry() }
    val lookupCountry = remember { ParcelLookupCountry.hint(Device.region()) }
    val demo = source.isDemo
    val work = source.pageWork
    // Those of several numbers a parcel in Peek holds as the text names them, which one just added doesn't join.
    val named = catalog.severalNumbers(form.trackingInput, lookupCountry)
    val followed = remember(named) { SeveralChoice.followed(named, source.parcels.value) }
    val read = { form.addition(demo, catalog, region, lookupCountry, work.several(request.id).holding(followed), work.addingTogether(request.id)) }
    val addition = read()
    val current by rememberUpdatedState(read)
    // The order Add gives its number to: none once it took the first of several numbers and a later one failed.
    val order = state.order(request)
    // Read here rather than handed down through the overlay that hosts Add, a frame late: the save's end and its failure
    // come in the same update, as `saving = false` and `errorMessage` do.
    val saving = work.saving(request.id)
    val focusManager = LocalFocusManager.current
    val focus = remember { AddFocus() }
    val motion = remember { AddMotion() }
    val scannerAvailable = LocalLabelScanner.current.available()
    val canScan by rememberUpdatedState(scannerAvailable)

    // Of several numbers, a later one failed: Add stays, and once it closes the list shows the first of those added.
    val began = work.beganWith(request.id)
    LaunchedEffect(began) { if (began != null) state.added(request, began) }
    // The one left alone of several is settled at once, as if it had been pasted; more of them settle nothing.
    val several = addition.several
    val alone = addition.alone?.normalized
    LaunchedEffect(several.isNotEmpty(), alone) {
        if (several.isNotEmpty()) form.recognition = form.recognition.copy(settledNumber = alone.orEmpty())
    }
    LaunchedEffect(several.isNotEmpty()) {
        if (several.isEmpty() || form.severalShown) return@LaunchedEffect
        form.severalShown = true
        source.action("add-several-shown")
    }
    // Once Add has come up, the camera for a scan where the device has one, else the keyboard on the field; neither once
    // Add is going down, as the iPhone presents nothing from a view on its way out. It counts as opened once it opens: a
    // window made again in the wait waits again.
    LaunchedEffect(request.id) {
        if (form.didFocus) return@LaunchedEffect
        delay(FOCUS_DELAY)
        if (state.addition?.id != request.id) return@LaunchedEffect
        form.didFocus = true
        if (request.scanning && canScan) form.showingScanner = true else focus.request(ParcelAddition.Field.Tracking)
    }
    // TalkBack starts at the title, as it does on its own over a phone's whole screen: in a form nothing else takes its
    // focus, and with the keyboard coming up it goes back to the key it was last on.
    val titleFocus = remember { AccessibilityFocus() }
    LaunchedEffect(request.id) { titleFocus.request() }
    // A carrier's postcode field, the one in play's or the one the check suggests, shows what was given for it in Add;
    // else a required one starts from the last one given that fits, and an optional one is only offered. The phone
    // digits typed for one carrier don't go to the next, nor those typed for one number.
    val resolved = addition.resolvedCarrier
    val detailsCarrier = addition.inputCarrier
    LaunchedEffect(detailsCarrier) {
        if (form.preparedFor == detailsCarrier) return@LaunchedEffect
        form.preparedFor = detailsCarrier
        form.phoneDigits = ""
        prepareRequiredDetails(form, current(), source.givenPostcodes)
    }
    val number = addition.normalizedNumber
    LaunchedEffect(number) {
        if (form.digitsNumber == number) return@LaunchedEffect
        form.digitsNumber = number
        form.phoneDigits = ""
    }
    SensoryFeedbackEffect(SensoryFeedback.Selection, resolved) { old, new -> old != new && new != CarrierId.Unknown }
    // The note that Peek doesn't recognize an ID counts once for each ID as it shows, as the web's does.
    val unrecognizedNotice = addition.unrecognizedNotice
    LaunchedEffect(unrecognizedNotice, number) {
        if (!unrecognizedNotice || form.unrecognizedShown == number) return@LaunchedEffect
        form.unrecognizedShown = number
        source.action("add-unrecognized-shown")
    }
    // A number only Amazon's account follows that is a parcel in Peek already says so in place of Amazon's ways, counted
    // once for each number as it shows.
    val listed by source.parcels.collectAsState()
    val existing = addition.trackedAlready(listed)?.id
    LaunchedEffect(existing, number) {
        if (existing == null || form.existingShown == number) return@LaunchedEffect
        form.existingShown = number
        source.action("add-existing-shown")
    }
    // Amazon numbers are verified before they can be added, a moment after the number stops changing, given as typed
    // when it is asked, as the carriers' question is; once, through a window made again.
    val lookup = addition.lookupTrackingNumber
    LaunchedEffect(lookup, form.lookupAttempt) {
        val key = lookup?.let { "$it:${form.lookupAttempt}" }
        if (key != null && key == form.lookedUp) return@LaunchedEffect
        form.lookedUp = null
        val number = lookup ?: return@LaunchedEffect
        try {
            delay(LOOKUP_DELAY)
            val result = source.detectCarrier(number, current().parsed.trackingNumber)
            ensureActive()
            if (result.trackingNumber != number) throw DeliveryApiError.InvalidResponse()
            form.verifiedCarrier = result
        } catch (error: CancellationException) {
            throw error
        } catch (_: Exception) {
            form.verifiedCarrier = CarrierDetectionResponse(
                trackingNumber = number, amazonShippingStatus = CarrierDetectionResponseAmazonShippingStatus.Unavailable,
                carrier = CarrierId.AmazonLogistics,
            )
        }
        form.lookedUp = key
    }
    // The carriers asked about the settled number, given as typed too: its dashes and spaces tell some carriers'
    // numbers apart. Asked once per number, spelling and country, as the iPhone's `.task(id: recognitionQuestion)`: the
    // same number typed otherwise, or asked for another country, is asked about again, and an earlier answer never
    // lands on it. The country is the one picked for the number, else the phone's, which the answer is kept for.
    // Adding the parcel ends the question: without an account one request waits for the other, and the reader for both.
    // Nor is it asked as Add goes down.
    val recognitionQuestion = addition.recognitionQuestion.takeIf { !saving && state.addition?.id == request.id }
    LaunchedEffect(recognitionQuestion) {
        val question = recognitionQuestion ?: return@LaunchedEffect
        val number = question.trackingNumber
        form.recognition = form.recognition.copy(
            failedNumber = null, answer = null, askedSpelling = question.typedNumber, askedCountry = question.lookupCountryHint,
        )
        try {
            val result = source.detectCarrier(number, question.typedNumber, question.lookupCountryHint)
            ensureActive()
            if (result.trackingNumber != number) throw DeliveryApiError.InvalidResponse()
            form.recognition = form.recognition.copy(answer = result)
        } catch (error: CancellationException) {
            throw error
        } catch (_: Exception) {
            form.recognition = form.recognition.copy(failedNumber = number)
        }
    }
    // Asked again, the last question's answer is dropped.
    val question = addition.refusalQuestion
    LaunchedEffect(question) {
        val asked = question ?: return@LaunchedEffect
        val refuses = NumberRefusals.refuses(asked) { source.numberRefusal(it) }
        ensureActive()
        form.refusedQuestion = if (refuses) asked else null
    }
    // Escape closes Add, or the picker or the scanner over it (their Cancel, `.cancellationAction`), or a menu open on it
    // or a sheet over it (as the back closes them), which then leaves Add up.
    val menus = LocalSheetMenus.current
    val back = LocalOnBackPressedDispatcherOwner.current?.onBackPressedDispatcher
    val above = LocalLayersAbove.current
    val escape = rememberAddEscape(enabled = !saving, composing = { focus.focused != null && focus.focused == focus.composing }) {
        when {
            menus?.content != null && back != null -> back.onBackPressed()
            form.showingScanner -> form.showingScanner = false
            form.showingPicker -> form.showingPicker = false
            above().isNotEmpty() && back != null -> back.onBackPressed()
            else -> state.closeAdd()
        }
    }

    val actions = remember(form, focus, motion) { AddActions(state, form, focus, motion, focusManager) }
    actions.request = request
    actions.current = { current() }
    actions.reduceMotion = reduceMotion
    actions.saving = saving
    // Saved: the list hears of the parcel, and Add goes down, or stays with the numbers past the most it offers at once.
    val added = work.added(request.id)
    val allHeld = work.allHeld(request.id)
    LaunchedEffect(added, allHeld) {
        if (added != null) state.added(request, added) else if (!allHeld) return@LaunchedEffect
        val past = current().textPast
        if (past.isNotEmpty()) actions.goOn(past) else if (added != null) state.closeAdd()
    }
    // A change's spring covers that change only, as `withAnimation` does: what comes later moves on the form's own.
    SideEffect { motion.duration = null }
    // What another app shared while Add was up takes the field's place, as a paste does (`onChange(of: draft)`), once;
    // then what Add opened or was filled with is kept in its form alone. Shared while Add saves, it waits: it fills the
    // form where the save fails, and opens an Add of its own once this one has gone ([DeliveriesState.addClosed]).
    LaunchedEffect(request.fill, saving) {
        if (request.fill != null && saving) return@LaunchedEffect
        if (request.fill != null) actions.fill(request.label, request.draft.orEmpty())
        state.taken(request)
    }

    val error = when {
        form.pasteFailed -> localizer.text("add.pasteFailed")
        else -> work.failure(request.id)
    }
    val duplicate = work.duplicate(request.id)
    val session by state.source.session.collectAsState()
    val guest = session == AuthenticationState.Welcome
    val spent = !form.pasteFailed && work.lookupsSpent(request.id)
    // Signed in from the unlock sheet, the day's limit no longer stands: Add keeps the number for another try.
    LaunchedEffect(spent, guest) {
        if (spent && !guest) work.dismiss(request.id)
    }
    // A shop's tracking-page link and no number (`useShopLinkReading`): Peek asks what its links name, once typing
    // pauses, at once where a paste, a scan, a share or a fill put it there; once per links, through a window made
    // again. A parcel fills the number in, with its carrier; else Add says why, and offers to wait signed in.
    val signedIn = session is AuthenticationState.SignedIn
    // With no number at all, an account, or a guest on this phone while it has room, keeps the order by its name until
    // the shop sends one (the web's `keepingOrder`); not where Add gives an order its number.
    // Both fields are then optional, and Add is off only while both are empty.
    val ordersHere by source.parcelOrders.deviceFlow.collectAsState()
    val optionalNumber = !demo && order == null &&
        source.parcelOrders.keepsOrders(session.ordersOwner, parcels = listed.size, orders = ordersHere.size)
    val keepingOrder = optionalNumber && form.trackingInput.isBlank()
    actions.keepingOrder = keepingOrder
    val shopLinkQuery = addition.shopLinkQuery
    LaunchedEffect(shopLinkQuery) {
        val query = shopLinkQuery
        if (query == null) {
            form.shopLink = null
            return@LaunchedEffect
        }
        if (form.shopLink?.query == query) return@LaunchedEffect
        if (form.trackingInput != form.shopLinkAtOnce) delay(TYPING_PAUSE)
        val reading = try {
            ShopLinkReading.answer(source.readShopLink(query), catalog)
        } catch (error: CancellationException) {
            throw error
        } catch (_: Exception) {
            ShopLinkReading.Failed
        }
        ensureActive()
        if (reading is ShopLinkReading.Found) actions.found(reading.filling, reading.carrier) else form.shopLink = ShopLinkRead(query, reading)
    }
    val shopLink = shopLinkQuery?.let { query -> form.shopLink?.takeIf { it.query == query }?.reading ?: ShopLinkReading.Reading }
    val shopNotice = shopLink?.notice(localizer, signedIn)
    val waitWords = shopLink.waitWords(localizer, signedIn)
    actions.shopWait = shopLinkQuery?.takeIf { waitWords != null }
    // Add's other ways, under its button in a plain Add: not where it gives an order its number or waits for a shop.
    // Counted once an opening as they show, through a window made again.
    val ways = addWays(source, session).takeIf { order == null && waitWords == null }.orEmpty()
    val waysShowing = ways.isNotEmpty()
    LaunchedEffect(waysShowing) {
        if (!waysShowing || form.waysShown) return@LaunchedEffect
        form.waysShown = true
        source.action("add-ways-shown")
    }
    AddAnnouncements(
        error, form.pasteFailures, spokenNotice(addition, localizer, shopNotice), spokenCarrierLine(addition, localizer),
        held = if (allHeld) localizer.text("add.several.held") else null,
    )

    // What the title and Add leave the form, which the number's field needs.
    var viewHeight by remember { mutableIntStateOf(0) }
    var headingHeight by remember { mutableIntStateOf(0) }
    var buttonHeight by remember { mutableIntStateOf(0) }
    val density = LocalDensity.current
    val low by remember(density) {
        derivedStateOf { viewHeight > 0 && viewHeight - headingHeight - buttonHeight < with(density) { FIELD_ROOM.roundToPx() } }
    }
    val headingScrolls = large || low
    val heading = Modifier.onSizeChanged { headingHeight = it.height }

    // Under a long list, or a form taller than its room, what stopped it is out of view.
    val scroll = rememberScrollState()
    LaunchedEffect(error) {
        if (error == null) return@LaunchedEffect
        withTimeoutOrNull((STATE_MOTION * 2_000).toLong()) {
            snapshotFlow { scroll.maxValue }.collectLatest { if (reduceMotion) scroll.scrollTo(it) else scroll.animateScrollTo(it) }
        }
    }

    Column(
        modifier
            .fillMaxSize()
            .escapeBeforeKeyboard(escape)
            .background(colors.sheet)
            .then(if (cover) Modifier.windowInsetsPadding(WindowInsets.safeDrawing.only(WindowInsetsSides.Horizontal + WindowInsetsSides.Top)) else Modifier)
            .onSizeChanged { viewHeight = it.height },
    ) {
        val title = localized(if (order != null) "order.addNumber" else "add.title")
        if (!headingScrolls) AddHeading(title, saving, state::closeAdd, titleFocus, heading)
        KeyboardScrollColumn(
            Modifier.weight(1f).fillMaxWidth(),
            scroll,
            dismissesKeyboard = true,
            contentModifier = Modifier.fillMaxWidth(),
        ) {
            if (headingScrolls) AddHeading(title, saving, state::closeAdd, titleFocus, heading)
            // While it saves, the form's controls are off and dim as they do (`.disabled(saving)`); TalkBack still
            // reads them, as off.
            CompositionLocalProvider(LocalFormEnabled provides !saving) {
                Column(
                    Modifier
                        .align(Alignment.CenterHorizontally)
                        .widthIn(max = CONTENT_WIDTH)
                        .fillMaxWidth()
                        .padding(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 24.dp),
                    verticalArrangement = Arrangement.spacedBy(20.dp),
                ) {
                    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        TrackingSection(state, addition, form, focus, actions, scannerAvailable, shopNotice, optional = optionalNumber)
                        val shownSeveral = remember { Kept(addition) }
                        if (several.isNotEmpty()) shownSeveral.value = addition
                        AddRows(several.isNotEmpty(), motion.duration ?: FEEDBACK_MOTION, reduceMotion) {
                            NumberChoice(state, shownSeveral.value, actions)
                        }
                        val found = addition.parsed.trackingNumber.isNotEmpty()
                        val shownFeedback = remember { Kept(addition) }
                        if (found) shownFeedback.value = addition
                        AddRows(found, motion.duration ?: FEEDBACK_MOTION, reduceMotion, Modifier.testTag(ADD_FEEDBACK)) {
                            CarrierFeedback(state, shownFeedback.value, form, actions)
                        }
                    }
                    val details = addition.needsRequiredDetails
                    val shownDetails = remember { Kept(addition) }
                    if (details) shownDetails.value = addition
                    AddRows(details, motion.duration ?: STATE_MOTION, reduceMotion, Modifier.testTag(ADD_DETAILS)) {
                        RequiredDetails(state, shownDetails.value, form, focus, actions)
                    }
                    NameField(form, focus, actions, addition)
                    val shownError = remember { Kept(Triple(error, duplicate, spent && guest)) }
                    if (error != null) shownError.value = Triple(error, duplicate, spent && guest)
                    AddRows(error != null, STATE_MOTION, reduceMotion, fadeOnly = true) {
                        val (message, existing, signIn) = shownError.value
                        if (message != null) {
                            ErrorBanner(
                                message, existing, open = { id -> state.openExisting(id) },
                                signIn = if (signIn) ({ state.source.askToSignIn(UnlockReason.Daily) }) else null,
                            )
                        }
                    }
                }
            }
        }
        // A name typed with no number keeps the order by it, under the same "Add parcel".
        AddButton(
            addition, saving, error, cover,
            when {
                waitWords != null -> actions::waitForShop
                keepingOrder -> actions::keepOrder
                else -> actions::save
            },
            Modifier.onSizeChanged { buttonHeight = it.height }, wait = waitWords, open = keepingOrder && form.label.isNotBlank(),
            title = if (order != null) localizer.text("order.addNumber") else null,
            ways = ways, openWay = state::openWay,
        )
    }
    AddPicker(state, addition, form, actions, escape)
    ArrivingNumberHost(state, form, order, saving)
    // The scanner goes down with Add, closed under it (a notification, a link), as the iPhone's goes with its presenter.
    val open = state.addition?.id == request.id
    TrackingScannerCover(form.showingScanner && open, onScan = actions::scanned, onCancel = { form.showingScanner = false }, onClosed = actions.scanFocus::request)
}

/** Whether Add with `id` saves, or has saved and says so until it has gone, as `save()` leaves `saving` on. */
private fun PageWork.saving(id: java.util.UUID): Boolean = working(id) || added(id) != null

/** Whether the form's controls are on (`.disabled(saving)`'s `isEnabled`). */
private val LocalFormEnabled = compositionLocalOf { true }

/** A value kept as it was last shown, for what goes out with a transition. */
private class Kept<T>(var value: T)

/** The spring a change asked for (`withAnimation`): a value filled in, a number chosen. */
@Stable
private class AddMotion {
    var duration: Double? = null
}

/**
 * What Add does, as its buttons and fields ask: Add's own (`paste`, `fill`, `selectCarrier`, `toggle`, `use`,
 * `submitTracking`, `save`, `addTogether`, and the scanner's), on the latest of what it holds ([current]).
 */
private class AddActions(
    private val state: DeliveriesState,
    private val form: AddForm,
    private val focus: AddFocus,
    private val motion: AddMotion,
    private val focusManager: androidx.compose.ui.focus.FocusManager,
) {
    lateinit var request: AddRequest
    var current: () -> ParcelAddition = { error("Unset") }
    var reduceMotion = false
    var saving = false

    /** Where TalkBack goes back to once the picker has gone: the carrier line that opened it. */
    val lineFocus = AccessibilityFocus()

    /** Where TalkBack goes back to once the scanner has gone: the scan button. */
    val scanFocus = AccessibilityFocus()

    /** The shop links Add waits for where it offers to ([waitForShop]); null where it adds a parcel. */
    var shopWait: String? = null

    /** Whether Add keeps an order by its name, the number field empty, for an account ([keepOrder]). */
    var keepingOrder = false

    /**
     * The field's text changed (`onChange(of: trackingInput)`): no duplicate, no error, no carrier picked by hand. As
     * much of it as the field holds ([ParcelAddition.tracking]), which the window can keep.
     */
    fun type(text: String) {
        motion.duration = null
        setInput(ParcelAddition.tracking(text))
    }

    private fun setInput(text: String) {
        clearErrors()
        form.take(current().typing(text))
    }

    private fun clearErrors() {
        form.pasteFailed = false
        state.source.pageWork.dismiss(request.id)
    }

    /**
     * `paste()`: what the clipboard holds as text in the field, trimmed and settled, the keyboard on it; else why
     * nothing came. As much of it as the field holds ([ParcelAddition.pasted]), where the iPhone takes it all.
     */
    fun paste() {
        state.source.action("parcel-paste")
        val value = state.readClipboard()?.let(ParcelAddition::pasted)
        if (value == null) {
            state.source.pageWork.dismiss(request.id)
            form.pasteFailed = true
            form.pasteFailures++
            return
        }
        motion.duration = if (reduceMotion) null else FILL_MOTION
        setInput(value)
        form.shopLinkAtOnce = form.trackingInput
        focus.request(ParcelAddition.Field.Tracking)
        form.take(current().settling(value))
    }

    /**
     * `fill(_:)`: what another app shared, in the field on the snappy spring, at once under Reduce Motion, with its name,
     * no error, and the number settled. It is another parcel: nothing typed or chosen for the one before, its name, link,
     * postcode, house number, phone digits or carrier, goes with it. An order given its number keeps its name.
     */
    fun fill(label: String, text: String) {
        motion.duration = if (reduceMotion) null else FILL_MOTION
        clearErrors()
        if (state.order(request) == null || label.isNotEmpty()) form.label = label
        form.choices = emptyMap()
        state.source.pageWork.startSeveral(request.id)
        form.asTyped = null
        form.pickedCountry = null
        form.trackingUrl = ""
        form.postcodes = CarrierPostcodes()
        form.postcodeFills = emptyMap()
        form.phoneDigits = ""
        form.addressInput = ParcelAddressInput()
        form.shopLink = null
        form.take(current().typing(text).settling(text))
        form.shopLinkAtOnce = form.trackingInput
        prepareRequiredDetails(form, current(), state.source.givenPostcodes)
    }

    /**
     * `goOn(with:added:)`: once those offered are added, the numbers past them stay in the field under the same name, for
     * Add's next press.
     */
    fun goOn(text: String) {
        state.source.pageWork.goOn(request.id)
        fill(form.label, text)
    }

    /** The scan button: the scanner opens over Add, the keyboard gone. */
    fun scan() {
        state.source.action("parcel-scan")
        focusManager.clearFocus()
        form.showingScanner = true
    }

    /**
     * The scanner's result: the barcode's text in the field on the snappy spring, at once under Reduce Motion, the
     * scanner going down, no field focused, and the number settled. As much of it as the field holds
     * ([ParcelAddition.tracking]), where the iPhone takes it all.
     */
    fun scanned(value: String) {
        motion.duration = if (reduceMotion) null else FILL_MOTION
        val text = ParcelAddition.tracking(value)
        setInput(text)
        form.shopLinkAtOnce = form.trackingInput
        form.showingScanner = false
        focusManager.clearFocus()
        form.take(current().settling(text))
    }

    /** `selectCarrier(_:)`, from the picker. */
    fun selectCarrier(carrier: CarrierId?) {
        form.carrierOverride = carrier
        focusManager.clearFocus()
        clearErrors()
    }

    /** `toggle(_:)`: one of several numbers left out, or taken back, the keyboard leaving the list and the button in view. */
    fun toggle(number: NumberInText) {
        motion.duration = if (reduceMotion) null else CHOOSE_MOTION
        form.choices = SeveralChoice(form.choices).toggling(number).choices
        focusManager.clearFocus()
        form.carrierOverride = null
        clearErrors()
        form.recognition = form.recognition.copy(settledNumber = current().normalizedNumber)
    }

    /** `use(_:)`: the number the check digit suggests in the field, as a paste would put it. */
    fun use(suggestion: String) {
        motion.duration = if (reduceMotion) null else FILL_MOTION
        setInput(suggestion)
        form.take(current().settling(suggestion))
    }

    /**
     * `submitTracking()`: Next goes to the link, then the postcode, then the phone digits, while any still wants
     * something, else the name.
     */
    fun submitTracking() {
        focus.request(current().nextField)
    }

    /**
     * Return in the delivery postcode or the phone's last digits, which ask for no label on the key (no
     * `.submitLabel`): the field gives up the focus and the keyboard goes, as a SwiftUI field's return does.
     */
    fun endEditing() {
        focusManager.clearFocus()
    }

    /** The house number's Next: the name. */
    fun submitHouseNumber() {
        focus.request(ParcelAddition.Field.Label)
    }

    /** The name's Done: Add, or the wait for the shop it offers, where it can, else back to the number. */
    fun submitName() {
        when {
            shopWait != null -> waitForShop()
            keepingOrder && form.label.isNotBlank() -> keepOrder()
            current().canSave -> save()
            else -> focus.request(ParcelAddition.Field.Tracking)
        }
    }

    /** The field the focus left (`onChange(of: focusedField)`): leaving the tracking field settles its number. */
    fun left(field: ParcelAddition.Field) {
        if (field != ParcelAddition.Field.Tracking || saving) return
        val addition = current()
        form.recognition = form.recognition.copy(settledNumber = addition.normalizedNumber)
    }

    /** "Track it as typed": the number added as it stands. */
    fun asTyped() {
        form.asTyped = current().normalizedNumber
        save()
    }

    /**
     * `save()`, or `addTogether()` where several numbers are picked: saving from before the field gives up the focus, as
     * `saving = true` goes with `focusedField = nil`. With none left to add of those offered, the field goes on to the
     * numbers past them.
     */
    fun save() {
        val addition = current()
        if (!addition.canSave || saving) return
        if (addition.pastNonePicked.isNotEmpty()) return goOn(addition.pastNonePicked)
        // The field left to save settles nothing ([left]); what Add then shows follows the save.
        saving = true
        focusManager.clearFocus()
        clearErrors()
        if (addition.picked.size > 1) state.addTogether(request, addition, form.label) else state.saveAddition(request, addition, form.label)
    }

    /**
     * The parcel a shop's link named (`onFound`): its number, or the link its carrier tracks it by, in the field on the
     * snappy spring, at once under Reduce Motion, settled, and its carrier chosen where the catalog knows it.
     */
    fun found(numberOrLink: String, carrier: CarrierId?) {
        motion.duration = if (reduceMotion) null else FILL_MOTION
        val text = ParcelAddition.tracking(numberOrLink)
        setInput(text)
        form.take(current().settling(text))
        if (carrier != null) form.carrierOverride = carrier
    }

    /**
     * "Wait for H&M" (`waitForShop`): the account waits for the shop links, named as the name field says, while Add
     * waits as for a save; once kept, Add closes, and the list shows its card.
     */
    fun waitForShop() {
        val links = shopWait ?: return
        if (saving) return
        saving = true
        focusManager.clearFocus()
        clearErrors()
        state.waitForShop(request, links, form.label)
    }

    /**
     * "Add without a number" (the web's `onKeepOrder`): the account keeps an order named as the name field says, while
     * Add waits as for a save; once kept, Add closes, and the list shows its card. With no name either, Add is off and
     * nothing happens.
     */
    fun keepOrder() {
        if (saving || form.label.isBlank()) return
        saving = true
        focusManager.clearFocus()
        clearErrors()
        state.keepOrder(request, form.label)
    }

    fun openPicker() {
        // Leaving the field settles the number, so the check starts as the picker opens.
        focusManager.clearFocus()
        form.showingPicker = true
    }

    /** A country picked from the carrier line's: the carriers asked again for it, for this number alone. */
    fun pickCountry(country: String) {
        if (saving) return
        form.pickedCountry = current().pickingCountry(country).pickedCountry
    }
}

/** `prepareRequiredDetails(for:)`. */
private fun prepareRequiredDetails(form: AddForm, addition: ParcelAddition, given: List<GivenPostcode>) {
    val (postcodes, fills) = addition.preparePostcode(form.postcodes, form.postcodeFills, given)
    form.postcodes = postcodes
    form.postcodeFills = fills
}

/**
 * Rows of the form coming and going (B-AN11, B-AN12): risen 6 and faded in on the snappy spring while the form makes
 * room, or faded only ([fadeOnly]); at once under Reduce Motion. On their way out they take no tap and TalkBack
 * doesn't reach them.
 */
@Composable
private fun ColumnScope.AddRows(
    visible: Boolean,
    duration: Double,
    reduceMotion: Boolean,
    modifier: Modifier = Modifier,
    fadeOnly: Boolean = false,
    content: @Composable () -> Unit,
) {
    val rise = with(LocalDensity.current) { ROW_RISE.roundToPx() }
    val fade = Motion.snappy<Float>(duration)
    val size = Motion.snappy<IntSize>(duration)
    val offset = Motion.snappy<IntOffset>(duration)
    AnimatedVisibility(
        visible = visible,
        modifier = modifier,
        enter = when {
            reduceMotion -> EnterTransition.None
            fadeOnly -> fadeIn(fade) + expandVertically(size, Alignment.Top, clip = false)
            else -> fadeIn(fade) + slideInVertically(offset) { rise } + expandVertically(size, Alignment.Top, clip = false)
        },
        exit = when {
            reduceMotion -> ExitTransition.None
            fadeOnly -> fadeOut(fade) + shrinkVertically(size, Alignment.Top, clip = false)
            else -> fadeOut(fade) + slideOutVertically(offset) { rise } + shrinkVertically(size, Alignment.Top, clip = false)
        },
    ) { Going { content() } }
}

/** What is going takes no tap, and TalkBack doesn't reach it. */
@Composable
private fun AnimatedVisibilityScope.Going(content: @Composable () -> Unit) {
    val leaving = transition.targetState == EnterExitState.PostExit
    Box(if (leaving) Modifier.clearAndSetSemantics {}.then(Untouched) else Modifier, propagateMinConstraints = true) { content() }
}

/**
 * `heading`: "Add a parcel" in title2 semibold, a heading TalkBack starts at ([titleFocus]), and the ✕ on a circle of
 * the sheet's control 36 across in a 44 square, read "Close", off while Add saves.
 */
@Composable
private fun AddHeading(title: String, saving: Boolean, close: () -> Unit, titleFocus: AccessibilityFocus, modifier: Modifier = Modifier) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val closeLabel = localized("common.close")
    Box(modifier.fillMaxWidth(), contentAlignment = Alignment.TopCenter) {
        Row(
            Modifier
                .widthIn(max = CONTENT_WIDTH)
                .fillMaxWidth()
                .padding(start = 20.dp, end = 20.dp, top = 8.dp, bottom = 18.dp),
            horizontalArrangement = Arrangement.spacedBy(12.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Text(
                title,
                Modifier.weight(1f).testTag(ADD_TITLE).semantics { heading() }.accessibilityFocus(titleFocus),
                color = colors.ink,
                style = type.style(IosTextStyle.Title2, FontWeight.SemiBold).copy(letterSpacing = (-0.5).sp).sfLines(),
            )
            Box(
                Modifier
                    .size(44.dp)
                    .testTag(ADD_CLOSE)
                    .button(interactionSource = null, indication = PlainPress, enabled = !saving, role = Role.Button, onClick = close)
                    .semantics { contentDescription = closeLabel },
                contentAlignment = Alignment.Center,
            ) {
                Box(Modifier.size(36.dp).background(colors.sheetControl, CircleShape), contentAlignment = Alignment.Center) {
                    PeekSymbol("xmark", font = type.style(IosTextStyle.Body, FontWeight.Medium), tint = colors.ink.copy(alpha = if (saving) 0.4f else 1f))
                }
            }
        }
    }
}

/**
 * `trackingField`: its label with Paste and, where the device scans ([scanner]), the scan button beside it, under it
 * where they don't fit on one line; the field, two to four lines; and, once the number has settled, why it can't be
 * added as it stands: no number found, a pickup code, a placeholder, a shop's order number (with Import from shops for
 * the shop where it is offered, and Amazon's with its orders and Peek's guide), or a check digit that doesn't add up,
 * with the number it may be and the way to add it as typed; a shop's link, what Add reads of it ([shopNotice]).
 */
@Composable
private fun TrackingSection(
    state: DeliveriesState,
    addition: ParcelAddition,
    form: AddForm,
    focus: AddFocus,
    actions: AddActions,
    scanner: Boolean,
    shopNotice: ShopLinkNotice?,
    optional: Boolean = false,
) {
    val localizer = LocalLocalizer.current
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        FlowRow(
            Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            itemVerticalAlignment = Alignment.CenterVertically,
        ) {
            // Where a name alone keeps an order, the number is optional too, tagged as the name is.
            FieldLabel(localized("add.tracking"), FontWeight.Medium, optional, Modifier.padding(end = 4.dp), ADD_TRACKING_OPTIONAL)
            // `captureActions`, 12 apart.
            Row(horizontalArrangement = Arrangement.spacedBy(12.dp), verticalAlignment = Alignment.CenterVertically) {
                PasteButton(actions::paste)
                if (scanner) ScanButton(actions::scan, actions.scanFocus)
            }
        }
        AddTextField(
            value = form.trackingInput,
            onValueChange = actions::type,
            kept = TrackingKept,
            placeholder = localized("add.trackingPlaceholder"),
            label = localized("add.tracking"),
            tag = ADD_TRACKING,
            field = ParcelAddition.Field.Tracking,
            focus = focus,
            actions = actions,
            keyboard = KeyboardOptions(KeyboardCapitalization.None, autoCorrectEnabled = false, imeAction = ImeAction.Next),
            onSubmit = actions::submitTracking,
            minLines = 2,
            maxLines = 4,
            suggestions = false,
            inked = true,
        )
        val settled = addition.settled
        // While a shop's link is read or answered, its notice says what Add can do instead.
        if (addition.notFound && shopNotice == null) Note(localized("add.notFound"), ADD_NOT_FOUND)
        if (shopNotice != null) ShopLinkNote(shopNotice)
        if (addition.pickupCode && settled) HeldBackNote(localized("add.pickupCode.title"), localized("add.pickupCode.body"), ADD_PICKUP_CODE)
        if (addition.placeholderNumber && settled) Note(localized("tracking.failure.placeholderNumber"), ADD_PLACEHOLDER)
        val order = addition.order
        if (order != null && settled) {
            HeldBackNote(localizer.text("door.order.${order.rawValue}.title"), localizer.text("door.order.${order.rawValue}.body"), ADD_ORDER)
            ShopImportOffer(state, form, order.rawValue, addition.normalizedNumber, SHOP_IMPORT_OFFER_ORDER)
            if (order == OrderShop.Amazon) {
                AmazonOrdersLink("")
                AmazonGuideLink(state.source.linkBaseUrl)
            }
        }
        val typo = addition.typo
        if (typo != null && settled) {
            HeldBackNote(
                localized("door.typo.check"), localized(if (typo.suggestion == null) "door.typo.compare" else "door.typo.letter"), ADD_TYPO,
            )
            val suggestion = typo.suggestion
            if (suggestion != null) {
                val label = AddParcelLogic.suggestionLabel(suggestion, addition.normalizedNumber) {
                    localizer.text("door.typo.suggest", mapOf("number" to it))
                }
                val mono = type.style(IosTextStyle.Subheadline, design = FontDesign.Monospaced)
                val ochreSurface = colors.resolve(ExperimentalPalette.ochreSurface)
                val text = AnnotatedString.Builder(label.text).apply {
                    addStyle(SpanStyle(fontFamily = mono.fontFamily, fontFeatureSettings = mono.fontFeatureSettings), label.number.first, label.number.last + 1)
                    label.marked.forEach { addStyle(SpanStyle(background = ochreSurface), it.first, it.last + 1) }
                }.toAnnotatedString()
                TintedButton(
                    text, { actions.use(suggestion) }, ADD_SUGGESTION,
                    label = localizer.text("door.typo.suggest", mapOf("number" to suggestion)),
                )
            }
            TintedButton(AnnotatedString(localized("door.typo.asTyped")), actions::asTyped, ADD_AS_TYPED)
        }
    }
}

/**
 * Paste (`captureActions`): the clipboard symbol and "Paste" in caption, in the secondary grey, 44 tall; a plain button,
 * at half strength while off.
 */
@Composable
private fun PasteButton(paste: () -> Unit) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val enabled = LocalFormEnabled.current
    Row(
        Modifier
            .heightIn(min = 44.dp)
            .testTag(ADD_PASTE)
            .button(interactionSource = null, indication = PlainPress, enabled = enabled, role = Role.Button, onClick = paste)
            .plainDisabled(enabled),
        horizontalArrangement = Arrangement.spacedBy(4.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        PeekSymbol("doc.on.clipboard", Modifier.clearAndSetSemantics {}, font = type.caption, tint = colors.secondaryText)
        Text(localized("add.paste"), color = colors.secondaryText, style = type.caption, maxLines = 1)
    }
}

/**
 * The scan button (`captureActions`): the barcode in its viewfinder in body, in the secondary grey, in a 44 square,
 * read "Scan barcode"; a plain button, at half strength while off.
 */
@Composable
private fun ScanButton(scan: () -> Unit, returnFocus: AccessibilityFocus) {
    val enabled = LocalFormEnabled.current
    val label = localized("add.scan")
    Box(
        Modifier
            .size(44.dp)
            .testTag(ADD_SCAN)
            .accessibilityFocus(returnFocus)
            .button(interactionSource = null, indication = PlainPress, enabled = enabled, role = Role.Button, onClick = scan)
            .plainDisabled(enabled)
            .semantics { contentDescription = label },
        contentAlignment = Alignment.Center,
    ) {
        PeekSymbol("barcode.viewfinder", font = PeekTheme.type.body, tint = PeekTheme.colors.secondaryText)
    }
}

/**
 * What went wrong, each failed paste again, what Add read with the note under the field, and then the carrier line, read
 * out as they appear (`onChange(of: errorMessage)`, `onChange(of: spokenNotice)`, `onChange(of: spokenCarrierLine)`): of
 * the notice and the line, only what changed, the notice first. Those Add opens with are read once it is up, unless they
 * have changed by then and were read then; never again as the window is made again with them. So is [held], that the
 * numbers just picked are all followed already.
 */
@Composable
private fun AddAnnouncements(error: String?, pasteFailures: Int, notice: String?, line: String?, held: String?) {
    var announcement by remember { mutableStateOf<Announcement?>(null) }
    var openingSaid by rememberSaveable { mutableStateOf(false) }
    val shownError by rememberUpdatedState(error)
    val failures by rememberUpdatedState(pasteFailures)
    val shownNotice by rememberUpdatedState(notice)
    val shownLine by rememberUpdatedState(line)
    val shownHeld by rememberUpdatedState(held)
    LaunchedEffect(Unit) {
        fun say(words: List<String>) {
            if (words.isNotEmpty()) announcement = Announcement(words.joinToString("\n"), (announcement?.count ?: 0) + 1)
        }
        if (!openingSaid) {
            openingSaid = true
            val opening = shownNotice to shownLine
            launch {
                delay(OPENING_ANNOUNCEMENT_DELAY)
                say(listOfNotNull(opening.first?.takeIf { it == shownNotice }, opening.second?.takeIf { it == shownLine }))
            }
        }
        var before: Pair<String?, String?>? = null
        val read = snapshotFlow { shownNotice to shownLine }.mapNotNull { now ->
            val was = before
            before = now
            if (was == null) null else listOfNotNull(now.first.takeIf { it != was.first }, now.second.takeIf { it != was.second })
        }
        // A paste that again finds nothing says so again.
        merge(
            snapshotFlow { shownError to failures }.drop(1).mapNotNull { it.first?.let(::listOf) },
            snapshotFlow { shownHeld }.drop(1).mapNotNull { it?.let(::listOf) },
            read,
        ).collect(::say)
    }
    Announcements(announcement, ADD_ANNOUNCEMENT) { if (announcement == it) announcement = it.copy(text = "") }
}

/** How long Add waits, once up, to read what it opened with: as long as the iPhone's cover takes to come up. */
private const val OPENING_ANNOUNCEMENT_DELAY = 300L

/**
 * What Add read once the number has settled, then the note under the field, as TalkBack reads them out (`spokenNotice`):
 * several numbers, or the one found in a link or among other words; then none found, held back, or questioned, a note's
 * title and its words one after the other, as two lines. A shop's link's notice ([shopLink]) is read as it changes,
 * settled or not.
 */
internal fun spokenNotice(addition: ParcelAddition, localizer: Localizer, shopLink: ShopLinkNotice? = null): String? {
    if (shopLink != null) return shopLink.spoken
    if (addition.several.isNotEmpty()) return spokenReading(addition, localizer)
    if (!addition.settled) return null
    return listOfNotNull(spokenReading(addition, localizer), settledNote(addition, localizer)).joinToString("\n").ifEmpty { null }
}

/**
 * Several numbers in the text, or the one found in a link or among other words, as the field shows them (`spokenReading`).
 * The number is spaced by its own rule, so the words stay the same when the check names its carrier.
 */
private fun spokenReading(addition: ParcelAddition, localizer: Localizer): String? {
    val several = addition.several
    if (several.isNotEmpty()) return localizer.text("door.several.title.many", mapOf("count" to several.size))
    val parsed = addition.parsed
    val link = parsed.source == TrackingInputMatch.Source.Link
    if (!link && parsed.source != TrackingInputMatch.Source.Text) return null
    return localizer.text(if (link) "add.foundLink" else "add.foundText", mapOf("number" to CarrierCatalog.format(parsed.trackingNumber, parsed.carrier)))
}

/** The note under the settled number (`settledNote`): none found, held back, or questioned. */
private fun settledNote(addition: ParcelAddition, localizer: Localizer): String? {
    fun note(title: String, body: String) = "${localizer.text(title)}\n${localizer.text(body)}"
    val order = addition.order
    val typo = addition.typo
    return when {
        addition.notFound -> localizer.text("add.notFound")
        addition.pickupCode -> note("add.pickupCode.title", "add.pickupCode.body")
        addition.placeholderNumber -> localizer.text("tracking.failure.placeholderNumber")
        order != null -> note("door.order.${order.rawValue}.title", "door.order.${order.rawValue}.body")
        typo != null -> note("door.typo.check", if (typo.suggestion == null) "door.typo.compare" else "door.typo.letter")
        addition.unrecognizedNotice -> localizer.text("add.unrecognized")
        else -> null
    }
}

/**
 * The carrier line once the number has settled and the check has answered, as TalkBack reads it out after any note
 * (`spokenCarrierLine`): what was found, or what was not. A carrier picked by hand is read out only when it issues no
 * number like this one.
 */
internal fun spokenCarrierLine(addition: ParcelAddition, localizer: Localizer): String? {
    if (addition.normalizedNumber.isEmpty() || !addition.settled || addition.checking) return null
    if (addition.carrierOverride != null && !addition.refused) return null
    val detail = addition.lineDetail(localizer) ?: return null
    return "${addition.lineName(localizer)}, $detail"
}

/** A line under the field in caption, in the warning colour. */
@Composable
private fun Note(text: String, tag: String) {
    Text(text, Modifier.testTag(tag), color = PeekTheme.colors.warning, style = PeekTheme.type.caption.sfLines())
}

/**
 * What Add reads of a shop's link (`ShopLinkNotice`), in caption, read as one: a shop that hasn't shipped, or the
 * reading, in the sheet's quiet ink, its title in semibold ink over the secondary grey, as a shop that hasn't shipped is
 * no fault; a page Peek can't read or that doesn't answer in the warning colour.
 */
@Composable
private fun ShopLinkNote(notice: ShopLinkNotice) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    Column(
        Modifier.testTag(ADD_SHOP_LINK).semantics(mergeDescendants = true) {},
        verticalArrangement = Arrangement.spacedBy(2.dp),
    ) {
        notice.title?.let { Text(it, color = colors.ink, style = type.style(IosTextStyle.Caption, FontWeight.SemiBold).sfLines()) }
        Text(notice.body, color = if (notice.calm) colors.secondaryText else colors.warning, style = type.caption.sfLines())
    }
}

/** `heldBackNote`: why the field holds no number to add, its title in semibold over what to paste instead, read as one. */
@Composable
private fun HeldBackNote(title: String, body: String, tag: String) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    Column(
        Modifier.testTag(tag).semantics(mergeDescendants = true) {},
        verticalArrangement = Arrangement.spacedBy(2.dp),
    ) {
        Text(title, color = colors.warning, style = type.style(IosTextStyle.Caption, FontWeight.SemiBold).sfLines())
        Text(body, color = colors.warning, style = type.caption.sfLines())
    }
}

/**
 * Import from shops offered for the [shop] a number belongs to, where Add can't follow it: an Amazon number only the
 * account tracks ([SHOP_IMPORT_OFFER_ACCOUNT]) or a shop's order number ([SHOP_IMPORT_OFFER_ORDER]). A row as Settings'
 * Import from shops row is, "Import from Amazon" over what it does, read by TalkBack as one button, which closes Add
 * and opens Settings on the shop's page ([DeliveriesState.importFrom]). It shows where Import from shops offers a site
 * of the shop to connect to whoever uses the app, an account or this phone's guest, which Add asks the server as
 * Settings does; never in the demo. Counted shown once for each number and spot while Add shows it, and opened.
 */
@Composable
private fun ShopImportOffer(state: DeliveriesState, form: AddForm, shop: String, number: String, spot: String) {
    val source = state.source
    if (source.isDemo) return
    val localizer = LocalLocalizer.current
    val session by source.session.collectAsState()
    val owner = remember(session) { session.shopOwner { source.shopGuest } }
    val stored by source.shopImport.offerFlow.collectAsState()
    // Settings reads the offer as it opens; Add opened first asks too (with the rules kept, so mostly a 304).
    LaunchedEffect(owner) { owner?.let { source.shopImport.read(it) } }
    val offer = stored?.takeIf { owner != null && it.account == owner }?.value
    val rules = offer?.shops?.firstOrNull { it.shop == shop && it.openSites.isNotEmpty() } ?: return
    val shown = "$spot:$number"
    LaunchedEffect(shown) {
        if (form.shopImportShown == shown) return@LaunchedEffect
        form.shopImportShown = shown
        source.action("shop-import-offer-shown", reason = shop, spot = spot)
    }
    SettingsGroup {
        SettingsButtonRow(
            localizer.text("add.shopImport.title", mapOf("shop" to rules.name)), ADD_SHOP_IMPORT,
            {
                source.action("shop-import-offer-open", reason = shop, spot = spot)
                state.importFrom(shop)
            },
            symbol = "storefront", detail = localized("add.shopImport.line"), chevron = true, enabled = LocalFormEnabled.current,
        )
    }
}

/** "Open my Amazon orders", a link to the orders page of the store that sent the number. */
@Composable
private fun AmazonOrdersLink(number: String) {
    val uriHandler = LocalUriHandler.current
    TintedButton(AnnotatedString(localized("add.openAmazonOrders")), { uriHandler.openUri(CarrierCatalog.amazonOrdersUrl(number)) }, ADD_AMAZON_ORDERS)
}

/**
 * "Amazon parcels can be tracked: here's how to find the number", a link to the guide on the site at [linkBaseUrl] that
 * shows where an Amazon order's carrier and tracking number are, opened as Amazon's orders are. Nothing where the server
 * serves no guides ([guidePages]).
 */
@Composable
private fun AmazonGuideLink(linkBaseUrl: String) {
    if (!guidePages()) return
    val uriHandler = LocalUriHandler.current
    val language = LocalLanguage.current
    TintedButton(AnnotatedString(localized("add.amazonGuide")), { uriHandler.openUri(CarrierCatalog.amazonGuideUrl(linkBaseUrl, language)) }, ADD_AMAZON_GUIDE)
}

/** "Use {{postcode}}" under an optional postcode field that is empty, in Add and in Change carrier: a tap fills it in. */
@Composable
internal fun UsePostcodeButton(postcode: String, tag: String, onUse: () -> Unit) {
    TintedButton(AnnotatedString(LocalLocalizer.current.text("add.usePostcode", mapOf("postcode" to postcode))), onUse, tag)
}

/**
 * A button as SwiftUI draws one by default: its words in subheadline, in the tint, fading under the finger; grey while
 * off. Add opens from the tabs, which the iPhone tints in ink (ParcelListView's `.tint(Brand.ink)`).
 */
@Composable
private fun TintedButton(text: AnnotatedString, onClick: () -> Unit, tag: String, label: String? = null) {
    val colors = PeekTheme.colors
    val enabled = LocalFormEnabled.current
    Text(
        text,
        Modifier
            .heightIn(min = 22.dp)
            .testTag(tag)
            .button(interactionSource = null, indication = PlainPress, enabled = enabled, role = Role.Button, onClick = onClick)
            .then(if (label != null) Modifier.semantics { contentDescription = label } else Modifier),
        color = if (enabled) colors.ink else colors.tertiaryLabel,
        style = PeekTheme.type.subheadline.sfLines(),
    )
}

/**
 * `carrierFeedback`: the carrier line, and the number found in a link or a text, which the list of several shows;
 * how the carrier tracks, or what Amazon said; a carrier that knows the number better than the one picked by hand, or
 * that may have it with the postcode when the one picked refuses it; Amazon's check to ask again; and, where only an
 * account follows the parcel, Amazon's share, Import from Amazon where it is offered and Amazon's orders, or, where the
 * parcel is in Peek already ([ParcelAddition.trackedAlready]), that it is, and a button that opens it.
 */
@Composable
private fun CarrierFeedback(state: DeliveriesState, addition: ParcelAddition, form: AddForm, actions: AddActions) {
    val localizer = LocalLocalizer.current
    val language = LocalLanguage.current
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val reduceMotion = PeekTheme.reduceMotion
    val catalog = addition.catalog
    Column(
        Modifier
            .fillMaxWidth()
            .then(if (reduceMotion) Modifier else Modifier.animateContentSize(Motion.snappy(STATE_MOTION))),
        verticalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        CarrierLine(addition, actions::openPicker, actions::pickCountry, actions.lineFocus)
        val parsed = addition.parsed
        if (addition.several.isEmpty() && (parsed.source == TrackingInputMatch.Source.Link || parsed.source == TrackingInputMatch.Source.Text)) {
            val number = CarrierCatalog.format(parsed.trackingNumber, addition.resolvedCarrier)
            val read = localizer.text(if (parsed.source == TrackingInputMatch.Source.Link) "add.foundLink" else "add.foundText", mapOf("number" to number))
            Row(
                Modifier.testTag(ADD_FOUND).clearAndSetSemantics { contentDescription = read },
                horizontalArrangement = Arrangement.spacedBy(6.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                PeekSymbol("barcode", font = type.caption, tint = colors.ink)
                // `.textSelection(.enabled)`: a long press selects the number, to copy it.
                SelectionContainer {
                    Text(number, color = colors.ink, style = type.style(IosTextStyle.Caption, design = FontDesign.Monospaced).sfLines())
                }
            }
        }
        // A number only Amazon's account follows that is a parcel in Peek already: that parcel, opened as a number in the
        // box already is, in place of the account's note and ways.
        val parcels by state.source.parcels.collectAsState()
        val existing = addition.trackedAlready(parcels)
        if (existing != null) {
            Text(localized("add.alreadyExists"), Modifier.testTag(ADD_EXISTING), color = colors.secondaryText, style = type.caption.sfLines())
            TintedButton(
                AnnotatedString(localized("add.openExisting")),
                {
                    state.source.action("add-existing-open")
                    state.openExisting(existing.id)
                },
                ADD_EXISTING_OPEN,
            )
        } else {
            addition.hint(localizer)?.let { Text(it, Modifier.testTag(ADD_HINT), color = colors.secondaryText, style = type.caption.sfLines()) }
        }
        // Amazon's app shares a parcel it delivers itself as a link Peek follows without the account.
        val accountWays = addition.accountNote && existing == null
        if (accountWays) {
            Text(localized("add.amazonShare"), Modifier.testTag(ADD_AMAZON_SHARE), color = colors.secondaryText, style = type.caption.sfLines())
            ShopImportOffer(state, form, OrderShop.Amazon.rawValue, addition.parsed.trackingNumber, SHOP_IMPORT_OFFER_ACCOUNT)
        }
        // An ID no carrier's rule recognises is added all the same: under automatic detection the line says so once the
        // number settles, and the picker stays one tap away. TalkBack reads it with the notes under the field.
        if (addition.unrecognizedNotice) {
            Text(localized("add.unrecognized"), Modifier.testTag(ADD_UNRECOGNIZED), color = colors.secondaryText, style = type.caption.sfLines())
        }
        addition.knownElsewhere?.let { known ->
            val name = catalog.info(known, language).displayName
            Text(localizer.text("add.carrierKnownElsewhere", mapOf("carrier" to name)), color = colors.secondaryText, style = type.caption.sfLines())
            TintedButton(AnnotatedString(localizer.text("add.useCarrier", mapOf("carrier" to name))), { form.carrierOverride = known }, ADD_USE_CARRIER)
        }
        // A carrier picked by hand that refuses the number: the one the check suggests with the postcode is offered instead.
        addition.offeredInstead?.let { offered ->
            val name = catalog.info(offered, language).displayName
            Text(localizer.text("detail.inputSuggested", mapOf("carrier" to name)), color = colors.secondaryText, style = type.caption.sfLines())
            TintedButton(AnnotatedString(localizer.text("add.useCarrier", mapOf("carrier" to name))), { form.carrierOverride = offered }, ADD_USE_SUGGESTED)
        }
        // Amazon's check couldn't answer: it says so in place of the account's note, and can be asked again.
        if (addition.amazonCheckUnavailable) {
            Text(localized("add.amazonCheckUnavailable"), Modifier.testTag(ADD_AMAZON_UNAVAILABLE), color = colors.secondaryText, style = type.caption.sfLines())
            TintedButton(
                AnnotatedString(localized("add.amazonRetry")),
                {
                    form.verifiedCarrier = null
                    form.lookupAttempt++
                },
                ADD_AMAZON_RETRY,
            )
        }
        if (accountWays || addition.amazonCheckUnavailable) AmazonOrdersLink(addition.parsed.trackingNumber)
    }
}

/**
 * `carrierLine`: one quiet line under the number, which opens the picker: the carrier's truck once one is known, a
 * spinner while the carriers are asked, else the wand; its name and what the check found, beside each other where they
 * fit, else one over the other, and "Change" or "Choose" underlined at its end, or under them at the accessibility
 * sizes. TalkBack reads the name, the finding and the action word, and what a tap does. An Amazon number keeps its
 * carrier. Where the finding names the country the carriers were asked for ([ParcelAddition.lineSentence]), the
 * country's name is underlined and a tap on it opens the menu of countries, the phone's first, which asks again for
 * the one picked, for this number alone ([LookupCountryMenu]); TalkBack offers the same as an action of the line.
 */
@Composable
private fun CarrierLine(addition: ParcelAddition, open: () -> Unit, pickCountry: (String) -> Unit, returnFocus: AccessibilityFocus) {
    val localizer = LocalLocalizer.current
    val language = LocalLanguage.current
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val large = PeekTheme.dynamicTypeSize.isAccessibilitySize
    val ochre = colors.resolve(ExperimentalPalette.ochre)
    val carrier = addition.lineCarrier
    val name = addition.lineName(localizer)
    val sentence = addition.lineSentence(localizer)
    val detail = addition.lineDetail(localizer)
    val actionKey = if (addition.choosingCarrier) "add.line.choose" else "add.line.change"
    val action = localized(actionKey)
    val formEnabled = LocalFormEnabled.current
    val enabled = !addition.amazonNumber && formEnabled
    // Voice Access answers to the words on the line, "Change" or "Choose" with them.
    val description = listOfNotNull(name, detail, action.takeUnless { addition.amazonNumber }).joinToString(", ")
    val nameStyle = type.style(IosTextStyle.Subheadline, FontWeight.Medium).sfLines()
    val detailColor = if (addition.choosingCarrier || addition.refused) ochre else colors.secondaryText
    val countries = remember(returnFocus) { LookupCountryMenu(returnFocus) }
    val countryLabel = localized("add.lookupCountry")
    val countryEnabled = sentence != null && formEnabled
    val menus = LocalSheetMenus.current
    val openCountries = {
        val home = addition.deviceLookupCountry
        val codes = ParcelLookupCountry.choices(home, language)
        val options = codes.mapIndexed { index, code ->
            MenuOption(
                "${TrackingLocation.flag(code)} ${TrackingLocation.countryName(code, language)}",
                tag = lookupCountryTag(code),
                startsSection = index == 1 && home != null,
            )
        }
        val chosen = codes.indexOf(addition.lineCountry)
        val bounds = countries.bounds(sentence?.country)
        menus?.content = {
            SheetMenu(
                options, chosen, bounds, bounds.right,
                onClose = {
                    menus.content = null
                    countries.returnFocus.request()
                },
                leading = bounds.left,
                drop = 0.dp,
                onSelect = { pickCountry(codes[it]) },
            )
        }
    }
    val detailText = if (sentence == null) null else buildAnnotatedString {
        append(sentence.text)
        val start = sentence.country.first
        val end = sentence.country.last + 1
        if (countryEnabled) {
            val styles = TextLinkStyles(SpanStyle(textDecoration = TextDecoration.Underline), pressedStyle = SpanStyle(color = colors.ink))
            addLink(LinkAnnotation.Clickable(ADD_LOOKUP_COUNTRY, styles) { openCountries() }, start, end)
        } else {
            addStyle(SpanStyle(textDecoration = TextDecoration.Underline), start, end)
        }
    }
    val lineDetail = @Composable { modifier: Modifier ->
        if (detailText != null) {
            Text(
                detailText,
                modifier.testTag(ADD_LINE_DETAIL).onGloballyPositioned { countries.coordinates = it },
                color = detailColor,
                style = type.caption.sfLines(),
                onTextLayout = { countries.layout = it },
            )
        } else if (detail != null) {
            Text(detail, modifier.testTag(ADD_LINE_DETAIL), color = detailColor, style = type.caption.sfLines())
        }
    }
    val lineAction = @Composable {
        if (!addition.amazonNumber) {
            Text(action, color = colors.secondaryText, style = type.caption.copy(textDecoration = TextDecoration.Underline).sfLines())
        }
    }
    Row(
        Modifier
            .fillMaxWidth()
            .heightIn(min = 44.dp)
            .testTag(ADD_CARRIER)
            .accessibilityFocus(countries.returnFocus)
            .button(interactionSource = null, indication = PressStyle.Tactile, enabled = enabled, role = Role.Button, onClick = open)
            .clearAndSetSemantics {
                // The way to change it said once, as what a tap does (`accessibilityHint`).
                contentDescription = description
                role = Role.Button
                if (enabled) {
                    onClick(label = action) {
                        open()
                        true
                    }
                }
                if (countryEnabled) {
                    customActions = listOf(
                        CustomAccessibilityAction(countryLabel) {
                            openCountries()
                            true
                        },
                    )
                }
            },
        horizontalArrangement = Arrangement.spacedBy(8.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Box(Modifier.width(MARK_WIDTH).testTag(ADD_CARRIER_MARK), contentAlignment = Alignment.Center) {
            val identity = carrier?.let { carrierIdentity(it, language) }
            when {
                carrier != null && identity != null -> CarrierTruck(identity)
                carrier != null -> Unit
                addition.checking -> ActivityIndicator(Modifier.testTag(ADD_CHECKING), size = MINI_SPINNER, tint = colors.secondaryLabel)
                else -> PeekSymbol("wand.and.sparkles", font = type.caption, tint = ochre)
            }
        }
        if (large) {
            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                Text(name, color = colors.ink, style = nameStyle)
                lineDetail(Modifier)
                lineAction()
            }
        } else {
            // On their first baselines where they fit beside each other.
            FlowRow(
                Modifier.weight(1f),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalArrangement = Arrangement.spacedBy(2.dp),
            ) {
                Text(name, Modifier.alignByBaseline().testTag(ADD_LINE_NAME), color = colors.ink, style = nameStyle)
                lineDetail(Modifier.alignByBaseline())
            }
            lineAction()
        }
    }
}

/**
 * Where the carrier line's country stands, for the menu of countries to open on it, as a `Menu`'s label: the detail's
 * text as last laid out and placed, and the line TalkBack goes back to once the menu has closed ([returnFocus], where
 * it goes back once the picker has gone too).
 */
private class LookupCountryMenu(val returnFocus: AccessibilityFocus) {
    var layout: TextLayoutResult? = null
    var coordinates: LayoutCoordinates? = null

    /** The window's rectangle around the characters of `range` in the detail; the whole detail where none is laid out. */
    fun bounds(range: IntRange?): Rect {
        val coordinates = coordinates?.takeIf { it.isAttached } ?: return Rect.Zero
        val layout = layout
        if (range == null || layout == null || range.last >= layout.layoutInput.text.length) return coordinates.boundsInWindow()
        val box = layout.getPathForRange(range.first, range.last + 1).getBounds()
        return box.translate(coordinates.positionInWindow())
    }
}

/**
 * `SeveralNumbersList`: several numbers in one text, in the order written, all added but those left out; for a guest,
 * the question of following them all, and signing in to keep them together, which opens the unlock sheet over Add
 * ([UnlockReason.Several]): Add and its text stay under it, for after the sign-in or "Not now".
 */
@Composable
private fun NumberChoice(state: DeliveriesState, addition: ParcelAddition, actions: AddActions) {
    val localizer = LocalLocalizer.current
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val several = addition.several
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Text(
            localizer.text("door.several.title.many", mapOf("count" to several.size)),
            Modifier.testTag(ADD_SEVERAL).semantics { heading() },
            color = colors.ink,
            style = type.style(IosTextStyle.Subheadline, FontWeight.SemiBold).sfLines(),
        )
        for (number in several) NumberRow(addition.catalog, number, addition.choice.standing(number)) { actions.toggle(number) }
        // Someone signed in keeps them together already.
        if (state.source.isGuest) {
            FlowRow(horizontalArrangement = Arrangement.spacedBy(4.dp), itemVerticalAlignment = Alignment.CenterVertically) {
                Text(localized("door.several.question"), color = colors.secondaryText, style = type.caption.sfLines())
                val enabled = LocalFormEnabled.current
                Text(
                    localized("door.several.signIn"),
                    Modifier
                        .heightIn(min = 44.dp)
                        .wrapContentHeight(Alignment.CenterVertically)
                        .testTag(ADD_SIGN_IN)
                        .button(interactionSource = null, indication = PlainPress, enabled = enabled, role = Role.Button) {
                            state.source.askToSignIn(UnlockReason.Several)
                        },
                    // In the tabs' ink, as TintedButton's words.
                    color = if (enabled) colors.ink else colors.tertiaryLabel,
                    style = type.style(IosTextStyle.Caption, FontWeight.Medium).copy(textDecoration = TextDecoration.Underline).sfLines(),
                )
            }
        }
    }
}

/**
 * `SeveralNumberRow`: the carrier's truck, its name over the number as printed, and a tick, filled in ochre on the
 * ochre surface for a number to add; the wand and "Detect automatically" where the format names no carrier for certain.
 * TalkBack reads its carrier and the number, a checkbox. One followed already, or that Add has just added, says so and
 * can't be ticked.
 */
@Composable
private fun NumberRow(catalog: CarrierCatalog, number: NumberInText, standing: SeveralChoice.Standing, toggle: () -> Unit) {
    val language = LocalLanguage.current
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val carrier = number.match.carrier.takeIf { it != CarrierId.Unknown && number.match.confidence != CarrierMatch.Confidence.Low }
    val name = if (carrier != null) catalog.info(carrier, language).displayName else localized("add.detect")
    val printed = CarrierCatalog.format(number.match.trackingNumber, number.match.carrier)
    // Why the number can't be ticked.
    val settled = when (standing) {
        SeveralChoice.Standing.Picked, SeveralChoice.Standing.LeftOut -> null
        SeveralChoice.Standing.Held -> localized("add.alreadyExists")
        SeveralChoice.Standing.Added -> localized("add.several.added")
    }
    val picked = standing == SeveralChoice.Standing.Picked
    val ochre = colors.resolve(ExperimentalPalette.ochre)
    val shape = ContinuousRoundedShape(14.dp)
    val enabled = LocalFormEnabled.current
    Row(
        Modifier
            .fillMaxWidth()
            .heightIn(min = 56.dp)
            .testTag(numberRowTag(number.normalized))
            .then(
                if (settled != null) Modifier else Modifier.button(
                    interactionSource = null, indication = PressStyle.tactile(0.98f), enabled = enabled, role = Role.Checkbox, shape = shape, onClick = toggle,
                ),
            )
            .clearAndSetSemantics {
                contentDescription = "$name, $printed"
                if (settled != null) {
                    stateDescription = settled
                } else {
                    toggleableState = ToggleableState(picked)
                    role = Role.Checkbox
                    if (enabled) {
                        onClick {
                            toggle()
                            true
                        }
                    } else {
                        disabled()
                    }
                }
            }
            .background(if (picked) colors.resolve(ExperimentalPalette.ochreSurface) else colors.raised, shape)
            .border(if (picked) 1.5.dp else 1.dp, if (picked) ochre else colors.sheetLine(0.3f), shape)
            .padding(horizontal = 14.dp, vertical = 10.dp),
        horizontalArrangement = Arrangement.spacedBy(12.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        val identity = carrier?.let { carrierIdentity(it, language) }
        Box(Modifier.width(MARK_WIDTH), contentAlignment = Alignment.Center) {
            when {
                identity != null -> CarrierTruck(identity)
                carrier == null -> PeekSymbol("wand.and.sparkles", font = type.caption, tint = ochre)
            }
        }
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(1.dp)) {
            Text(name, color = colors.ink, style = type.style(IosTextStyle.Subheadline, FontWeight.SemiBold).sfLines())
            Text(printed, color = colors.inkSoft, style = type.style(IosTextStyle.Caption, FontWeight.Medium, FontDesign.Monospaced).sfLines())
            if (settled != null) Text(settled, color = colors.secondaryText, style = type.caption.sfLines())
        }
        PeekSymbol(
            if (standing == SeveralChoice.Standing.LeftOut) "circle" else "checkmark.circle.fill", Modifier.padding(start = 8.dp),
            font = type.style(IosTextStyle.Title3), tint = if (picked) ochre else if (settled == null) colors.separator else colors.secondaryText,
        )
    }
}

/**
 * `requiredDetails`: the complete link where the carrier asks for one and the text had none, and the delivery postcode
 * with its country beside it where it reads several, or, optional, that of the carrier the check suggests while nobody
 * knows the number; an optional postcode offered from those given before, and, for a guest, the one filled in to
 * forget; the last 4 digits of a phone where the carrier shows the parcel with them, or, optional, where the one
 * candidate that does is suggested while nobody knows the number, and, for a guest, that its link never shows them.
 */
@Composable
private fun RequiredDetails(state: DeliveriesState, addition: ParcelAddition, form: AddForm, focus: AddFocus, actions: AddActions) {
    val localizer = LocalLocalizer.current
    val language = LocalLanguage.current
    val catalog = addition.catalog
    Column(verticalArrangement = Arrangement.spacedBy(20.dp)) {
        val urlRequirement = addition.trackingUrlRequirement
        if (urlRequirement != null && addition.asksTrackingUrl) {
            RequirementField(
                localized("add.requirement.trackingUrl"), localized("add.requirement.trackingUrlHelp"),
                optional = urlRequirement.isOptional,
            ) {
                AddTextField(
                    value = form.trackingUrl,
                    onValueChange = { form.trackingUrl = urlRequirement.normalizedValue(it) },
                    kept = remember(urlRequirement) { KeptTyping(urlRequirement::normalizedValue) },
                    placeholder = urlRequirement.placeholder ?: "https://…",
                    label = localized("add.requirement.trackingUrl"),
                    tag = ADD_TRACKING_URL,
                    field = ParcelAddition.Field.TrackingUrl,
                    focus = focus,
                    actions = actions,
                    keyboard = KeyboardOptions(KeyboardCapitalization.None, autoCorrectEnabled = false, keyboardType = KeyboardType.Uri, imeAction = ImeAction.Next),
                    onSubmit = actions::submitTracking,
                    framed = false,
                    suggestions = false,
                    modifier = Modifier.weight(1f),
                )
            }
        }
        val requirement = addition.postcodeRequirement
        if (requirement != null) {
            val carrier = addition.inputCarrier
            val carrierName = catalog.info(carrier, language).displayName
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                RequirementField(
                    localized("add.requirement.dpdPostcode"),
                    when {
                        // The line under a house number asked for with the postcode speaks for both.
                        addition.address?.together == true -> null
                        // The carrier the check suggests may have the parcel: its postcode is what it takes to ask it.
                        addition.suggestedCarrier != null -> localizer.text("detail.inputSuggested", mapOf("carrier" to carrierName))
                        requirement.isOptional -> localizer.text(catalog.optionalPostcodeHelpKey(carrier), mapOf("carrier" to carrierName))
                        else -> localized("add.requirement.dpdPostcodeHelp")
                    },
                    optional = requirement.isOptional,
                ) {
                    val country = addition.offeredPostcodeCountry
                    val carrierRequirement = addition.carrierPostcodeRequirement
                    if (country != null && carrierRequirement != null) {
                        PostcodeCountryMenu(
                            carrier, carrierRequirement, country, catalog,
                            Modifier.padding(start = 14.dp, top = 14.dp, bottom = 14.dp, end = 10.dp), ADD_COUNTRY,
                            enabled = LocalFormEnabled.current,
                        ) { form.postcodes = form.postcodes.withCountry(carrier, it) }
                        // `Divider().padding(.vertical, 12)`: the row's height, less 12 at each end.
                        Box(
                            Modifier
                                .fillMaxHeight()
                                .padding(vertical = 12.dp)
                                .width(1.dp / LocalDensity.current.density)
                                .testTag(ADD_COUNTRY_DIVIDER)
                                .background(PeekTheme.colors.divider),
                        )
                    }
                    AddTextField(
                        value = addition.fieldPostcode,
                        onValueChange = {
                            val typed = requirement.typedValue(it)
                            if (addition.address != null) {
                                form.addressInput = addition.typingAddressPostcode(typed)
                            } else {
                                val (postcodes, fills) = addition.typingPostcode(typed, form.postcodes, form.postcodeFills)
                                form.postcodes = postcodes
                                form.postcodeFills = fills
                            }
                        },
                        kept = remember(requirement) { KeptTyping(requirement::typedValue) },
                        placeholder = addition.postcodeExample(requirement).orEmpty(),
                        label = localized("add.requirement.dpdPostcode"),
                        tag = ADD_POSTCODE,
                        field = ParcelAddition.Field.DeliveryPostcode,
                        focus = focus,
                        actions = actions,
                        keyboard = KeyboardOptions(
                            KeyboardCapitalization.Characters, autoCorrectEnabled = false,
                            keyboardType = postcodeKeyboard(addition.postcodeKeys(requirement)), imeAction = ImeAction.None,
                        ),
                        onSubmit = actions::endEditing,
                        framed = false,
                        suggestions = false,
                        postalCode = true,
                        monospacedDigits = true,
                        modifier = Modifier.weight(1f),
                    )
                }
                // An optional postcode is offered, never filled in for the reader.
                val fill = form.postcodeFills[carrier] ?: PostcodeFill()
                val suggestion = fill.offering(addition.offeredPostcode(state.source.givenPostcodes))
                if (suggestion != null) {
                    // It brings the country it was given from, chosen beside it as the reader took it.
                    UsePostcodeButton(suggestion.postcode, ADD_USE_POSTCODE) {
                        if (addition.address != null) {
                            form.addressInput = addition.typingAddressPostcode(suggestion.postcode)
                            return@UsePostcodeButton
                        }
                        form.postcodeFills += carrier to fill.fill(suggestion.postcode, suggestion.country)
                        val postcodes = form.postcodes.with(carrier, suggestion.postcode)
                        form.postcodes = suggestion.country?.let { postcodes.withCountry(carrier, it) } ?: postcodes
                    }
                }
                // Without an account every suggestion is this phone's own, so it can forget one this field was filled
                // with. Every field holding it, typed or filled, this one too, empties and starts afresh when its
                // carrier's details come up again; until then nothing fills this one or is offered in it.
                if (state.source.isGuest && addition.address == null && fill.holds(addition.deliveryPostcode)) {
                    TintedButton(
                        AnnotatedString(localized("add.forgetPostcode")),
                        {
                            fill.forget(addition.deliveryPostcode)?.let { (postcode, forgotten) ->
                                state.source.forgetPostcode(postcode)
                                val left = form.postcodes.without(postcode)
                                form.postcodeFills = form.postcodeFills.filterKeys { it in left } + (carrier to forgotten)
                                form.postcodes = left
                            }
                        },
                        ADD_FORGET_POSTCODE,
                    )
                }
            }
        }
        val house = addition.houseNumberRequirement
        if (house != null) HouseNumberField(state, addition, form, house, focus, actions)
        val digits = addition.phoneDigitsRequirement
        if (digits != null) {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                RequirementField(
                    localized("add.requirement.phoneDigits"),
                    localizer.text(
                        "add.requirement.phoneDigitsHelp",
                        mapOf("carrier" to catalog.info(addition.inputCarrier, language).displayName),
                    ),
                    optional = digits.isOptional,
                ) {
                    // Number keys, and no autofill hint: nothing on the phone fills in these digits.
                    AddTextField(
                        value = form.phoneDigits,
                        onValueChange = { form.phoneDigits = digits.normalizedValue(it) },
                        kept = remember(digits) { KeptTyping(digits::normalizedValue) },
                        placeholder = digits.placeholder.orEmpty(),
                        label = localized("add.requirement.phoneDigits"),
                        tag = ADD_PHONE_DIGITS,
                        field = ParcelAddition.Field.PhoneDigits,
                        focus = focus,
                        actions = actions,
                        keyboard = KeyboardOptions(
                            KeyboardCapitalization.None, autoCorrectEnabled = false,
                            keyboardType = if (digits.inputMode == "numeric") KeyboardType.Number else KeyboardType.Ascii,
                            imeAction = ImeAction.None,
                        ),
                        onSubmit = actions::endEditing,
                        framed = false,
                        suggestions = false,
                        monospacedDigits = true,
                        modifier = Modifier.weight(1f),
                    )
                }
                // Without an account the parcel has a link, which never shows the digits.
                if (state.source.isGuest) PhoneDigitsPrivate()
            }
        }
    }
}

/**
 * The house number of the delivery address, for a carrier that shows a parcel only with it. One no address has says what
 * to type instead once its field was left. The ask is counted once as it shows.
 */
@Composable
private fun HouseNumberField(
    state: DeliveriesState,
    addition: ParcelAddition,
    form: AddForm,
    requirement: CarrierRequirement,
    focus: AddFocus,
    actions: AddActions,
) {
    val localizer = LocalLocalizer.current
    val carrier = addition.catalog.info(addition.inputCarrier, LocalLanguage.current).displayName
    val inside = focus.focused == ParcelAddition.Field.HouseNumber
    var left by remember { mutableStateOf<String?>(null) }
    LaunchedEffect(inside) { if (!inside) left = addition.houseNumber }
    var counted by rememberSaveable { mutableStateOf(false) }
    LaunchedEffect(Unit) {
        if (!counted) state.source.action(HOUSE_NUMBER_SHOWN, spot = "add")
        counted = true
    }
    val wrong = !inside && left == addition.houseNumber && !requirement.isSatisfied(addition.houseNumber) && addition.houseNumber.isNotEmpty()
    RequirementField(
        localized("add.requirement.houseNumber"),
        when {
            wrong -> localized("error.houseNumber")
            addition.address?.together == true -> localizer.text("add.requirement.addressHelp", mapOf("carrier" to carrier))
            else -> localizer.text("add.requirement.houseNumberHelp", mapOf("carrier" to carrier))
        },
        optional = requirement.isOptional,
        warning = wrong,
    ) {
        AddTextField(
            value = addition.houseNumber,
            onValueChange = { form.addressInput = addition.typingHouseNumber(requirement.typedValue(it)) },
            kept = remember(requirement) { KeptTyping(requirement::typedValue) },
            placeholder = requirement.placeholder.orEmpty(),
            label = localized("add.requirement.houseNumber"),
            tag = ADD_HOUSE_NUMBER,
            field = ParcelAddition.Field.HouseNumber,
            focus = focus,
            actions = actions,
            keyboard = KeyboardOptions(KeyboardCapitalization.None, autoCorrectEnabled = false, keyboardType = KeyboardType.Ascii, imeAction = ImeAction.Next),
            onSubmit = actions::submitHouseNumber,
            framed = false,
            suggestions = false,
            monospacedDigits = true,
            modifier = Modifier.weight(1f),
        )
    }
}

/** The lock and `door.phoneDigits.private` in caption, in the secondary grey, read as one line. */
@Composable
private fun PhoneDigitsPrivate() {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    Row(
        Modifier
            .testTag(ADD_PHONE_DIGITS_PRIVATE)
            .semantics(mergeDescendants = true) {},
        horizontalArrangement = Arrangement.spacedBy(7.dp),
        verticalAlignment = Alignment.Top,
    ) {
        PeekSymbol("lock", Modifier.padding(top = 2.dp), font = type.caption2, tint = colors.secondaryText)
        Text(localized("door.phoneDigits.private"), color = colors.secondaryText, style = type.caption.sfLines())
    }
}

/** A field's name, and "Optional" beside it, or under it where the line has no room for the word. */
@Composable
private fun FieldLabel(title: String, weight: FontWeight, optional: Boolean, modifier: Modifier = Modifier, optionalTag: String? = null) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    FlowRow(modifier, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
        Text(title, Modifier.alignByBaseline(), color = colors.ink, style = type.style(IosTextStyle.Subheadline, weight).sfLines())
        if (optional) {
            Text(
                localized("add.optional"),
                Modifier.alignByBaseline().then(if (optionalTag == null) Modifier else Modifier.testTag(optionalTag)),
                color = colors.secondaryText,
                style = type.caption.sfLines(),
            )
        }
    }
}

/**
 * `requirementField`: its title in subheadline semibold, "Optional" beside it where it is, the field raised with
 * 12-point corners and a hairline, and what it is for under it, none where another field's line speaks for both;
 * [warning], the line in ochre says what is wrong with what was typed.
 */
@Composable
private fun RequirementField(
    title: String,
    help: String?,
    optional: Boolean = false,
    warning: Boolean = false,
    field: @Composable androidx.compose.foundation.layout.RowScope.() -> Unit,
) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val shape = ContinuousRoundedShape(12.dp)
    Column(verticalArrangement = Arrangement.spacedBy(7.dp)) {
        FieldLabel(title, FontWeight.SemiBold, optional)
        Row(
            Modifier
                .fillMaxWidth()
                .height(IntrinsicSize.Min)
                .background(colors.raised, shape)
                .border(0.7.dp, colors.sheetLine(0.3f), shape),
            verticalAlignment = Alignment.CenterVertically,
            content = field,
        )
        if (help != null) {
            Text(
                help,
                // Read out as it comes up: the focus has moved on by then.
                if (warning) Modifier.semantics { liveRegion = LiveRegionMode.Polite } else Modifier,
                color = if (warning) colors.resolve(ExperimentalPalette.ochre) else colors.secondaryText, style = type.caption.sfLines(),
            )
        }
    }
}

/**
 * `nameField`: "Parcel name" with "Optional" beside it, and the field, which takes 80 characters; Done adds the parcel
 * where it can, else goes back to the number.
 */
@Composable
private fun NameField(form: AddForm, focus: AddFocus, actions: AddActions, addition: ParcelAddition) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        FieldLabel(localized("design.parcelTitle"), FontWeight.Medium, optional = true)
        AddTextField(
            value = form.label,
            onValueChange = { form.label = ParcelAddition.label(it) },
            kept = LabelKept,
            placeholder = localized("add.contentsPlaceholder"),
            label = localized("design.parcelTitle"),
            tag = ADD_NAME,
            field = ParcelAddition.Field.Label,
            focus = focus,
            actions = actions,
            keyboard = KeyboardOptions(KeyboardCapitalization.Sentences, imeAction = ImeAction.Done),
            onSubmit = actions::submitName,
            inked = true,
        )
    }
}

/**
 * A field of Add as `drawnField()` draws one: its placeholder in the tertiary grey while it is empty, the cursor in the
 * accent, its text grey while off; [framed], 14 in, raised, with 14-point corners, outlined in ochre while it has
 * the focus. TalkBack reads [label] as its name and, while it is empty, the placeholder after it, as VoiceOver reads a
 * field's placeholder. The placeholder keeps to one line, cut short, as a field's own does; a field of more lines draws
 * it on two at the accessibility sizes. Its submit key acts ([onSubmit]), as a hardware Return does. It keeps
 * the focus and the keyboard through a window made again. The keyboard offers no suggestions where the field is
 * `.autocorrectionDisabled()`. An [inked] field's text is the ink, as the number's and the name's are under the iPhone's
 * `.foregroundStyle(Brand.ink)`; another's the label.
 */
@Composable
private fun AddTextField(
    value: String,
    onValueChange: (String) -> Unit,
    kept: InputTransformation,
    placeholder: String,
    label: String,
    tag: String,
    field: ParcelAddition.Field,
    focus: AddFocus,
    actions: AddActions,
    keyboard: KeyboardOptions,
    modifier: Modifier = Modifier,
    onSubmit: (() -> Unit)? = null,
    minLines: Int = 1,
    maxLines: Int = 1,
    framed: Boolean = true,
    suggestions: Boolean = true,
    postalCode: Boolean = false,
    monospacedDigits: Boolean = false,
    inked: Boolean = false,
) {
    val colors = PeekTheme.colors
    val base = PeekTheme.type.body.sfLines()
    val font = if (monospacedDigits) base.copy(fontFeatureSettings = "tnum") else base
    val enabled = LocalFormEnabled.current
    val focused = focus.focused == field
    val ochre = colors.resolve(ExperimentalPalette.ochre)
    val shape = ContinuousRoundedShape(14.dp)
    val extra = if (maxLines == 1) FIELD_LEADING else 0.dp
    val leading = with(LocalDensity.current) { extra.roundToPx().let { (it / 2).toDp() to (it - it / 2).toDp() } }
    val submit by rememberUpdatedState(onSubmit)
    val focusManager = LocalFocusManager.current
    val placeholderLines = if (maxLines > 1 && PeekTheme.dynamicTypeSize.isAccessibilitySize) 2 else 1
    // What is typed goes to [onValueChange] as it is typed, kept as it will keep it, so what follows from it (rows,
    // their motion) comes with the keystroke; an undo, which no transformation sees, a frame later. What [value]
    // becomes otherwise (a paste, a scan, a suggestion, another carrier's postcode, the window made again) comes into
    // the field, the cursor at its end.
    val state = remember { TextFieldState(value) }
    val handed = remember { HandedText(value) }
    SideEffect {
        if (value != handed.text) {
            handed.text = value
            state.setTextIfChanged(value)
        }
    }
    val change by rememberUpdatedState(onValueChange)
    val typing = remember(kept, handed) { kept.then(HandOver(handed) { change(it) }) }
    LaunchedEffect(state) {
        snapshotFlow { state.text.toString() }.collect { handed.hand(it) { typed -> change(typed) } }
    }
    LaunchedEffect(state, field) {
        snapshotFlow { state.composition != null }.collect { composing ->
            if (composing) focus.composing = field else if (focus.composing == field) focus.composing = null
        }
    }
    val textField = @Composable {
        BasicTextField(
            state,
            modifier
                .fillMaxWidth()
                .then(
                    if (framed) {
                        Modifier
                            .background(colors.raised, shape)
                            .border(1.dp, if (focused) ochre else colors.sheetLine(0.3f), shape)
                    } else Modifier,
                )
                .padding(14.dp)
                .testTag(tag)
                .focusRequester(focus.requesters.getValue(field))
                .onFocusChanged { state ->
                    if (state.isFocused) {
                        focus.focused = field
                    } else if (focus.focused == field) {
                        if (focus.composing == field) focus.composing = null
                        focus.focused = null
                        actions.left(field)
                    }
                }
                .keptFocus(tag)
                .onPreviewKeyEvent { event ->
                    // Tab and Shift+Tab leave a field of several lines as they leave one of a single line, rather than
                    // typing a tab in it.
                    if (maxLines != 1 && event.key == Key.Tab && !event.isAltPressed && !event.isCtrlPressed && !event.isMetaPressed) {
                        if (event.type == KeyEventType.KeyDown) focusManager.moveFocus(if (event.isShiftPressed) FocusDirection.Previous else FocusDirection.Next)
                        return@onPreviewKeyEvent true
                    }
                    val action = submit ?: return@onPreviewKeyEvent false
                    val enter = event.key == Key.Enter || event.key == Key.NumPadEnter
                    if (!enter || event.isShiftPressed || event.isAltPressed || event.isCtrlPressed || event.isMetaPressed) return@onPreviewKeyEvent false
                    if (event.type == KeyEventType.KeyDown) action()
                    true
                }
                .semantics {
                    contentDescription = if (state.text.isEmpty() && placeholder.isNotEmpty()) "$label, $placeholder" else label
                    if (postalCode) contentType = ContentType.PostalCode
                },
            textStyle = font.copy(color = if (!enabled) colors.tertiaryLabel else if (inked) colors.ink else colors.label),
            enabled = enabled,
            inputTransformation = typing,
            lineLimits = if (maxLines == 1) TextFieldLineLimits.SingleLine else TextFieldLineLimits.MultiLine(minLines, maxLines),
            cursorBrush = SolidColor(colors.accent),
            keyboardOptions = keyboard,
            onKeyboardAction = { performDefault -> submit?.invoke() ?: performDefault() },
            decorator = { text ->
                Box(Modifier.padding(top = leading.first, bottom = leading.second), contentAlignment = Alignment.TopStart) {
                    if (state.text.isEmpty()) {
                        Text(placeholder, Modifier.clearAndSetSemantics {}, color = colors.secondaryText, style = font, maxLines = placeholderLines, overflow = TextOverflow.Ellipsis)
                    }
                    text()
                }
            },
        )
    }
    if (suggestions) textField() else NoSuggestions(textField)
}

/** What a field of Add last handed its holder, or took from it: what comes back from it is no news. */
private class HandedText(var text: String) {
    fun hand(typed: String, change: (String) -> Unit) {
        if (typed == text) return
        text = typed
        change(typed)
    }
}

/** The words as they are kept, handed to the field's holder with the keystroke ([HandedText]). */
private class HandOver(private val handed: HandedText, private val change: (String) -> Unit) : InputTransformation {
    override fun TextFieldBuffer.transformInput() = handed.hand(asCharSequence().toString(), change)
}

/** The number's field and the name's, each kept within its limit as it is typed ([ParcelAddition.tracking], [ParcelAddition.label]). */
private val TrackingKept = KeptTyping(ParcelAddition::tracking)
private val LabelKept = KeptTyping(ParcelAddition::label)

/**
 * `errorBanner`: the red triangle and why it failed in subheadline medium, on the rose surface with 20-point corners;
 * where the number is in the box already, "Open the existing parcel" underlined, which closes Add and opens it; where a
 * guest's lookups for today are spent, "Sign in" underlined ([signIn]), which opens the unlock sheet over Add
 * ([UnlockReason.Daily]), the website's daily note's button.
 */
@Composable
private fun ErrorBanner(message: String, existing: java.util.UUID?, open: (java.util.UUID) -> Unit, signIn: (() -> Unit)? = null) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    Column(
        Modifier
            .fillMaxWidth()
            .testTag(ADD_ERROR)
            .experimentalSurface(fill = colors.resolve(ExperimentalPalette.roseSurface), cornerRadius = 20.dp, shadow = false)
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            PeekSymbol("exclamationmark.triangle.fill", font = type.subheadline, tint = colors.red)
            Text(message, Modifier.weight(1f), color = colors.ink, style = type.style(IosTextStyle.Subheadline, FontWeight.Medium).sfLines())
        }
        if (existing != null) {
            Text(
                localized("add.openExisting"),
                Modifier
                    .testTag(ADD_OPEN_EXISTING)
                    .button(interactionSource = null, indication = PlainPress, role = Role.Button) { open(existing) },
                color = colors.ink,
                style = type.style(IosTextStyle.Subheadline, FontWeight.SemiBold).copy(textDecoration = TextDecoration.Underline).sfLines(),
            )
        }
        if (signIn != null) {
            Text(
                localized("arrival.signInTitle"),
                Modifier
                    .testTag(ADD_ERROR_SIGN_IN)
                    .button(interactionSource = null, indication = PlainPress, role = Role.Button, onClick = signIn),
                color = colors.ink,
                style = type.style(IosTextStyle.Subheadline, FontWeight.SemiBold).copy(textDecoration = TextDecoration.Underline).sfLines(),
            )
        }
    }
}

/**
 * `primaryAction`: Add across the foot, above the keyboard (`safeAreaInset(edge: .bottom)`), on the app's background: on
 * a cover above the keyboard and the navigation bar, in the form sheet above the part of the keyboard over its foot,
 * as the sheet stays where it is, and above the navigation bar where the sheet reaches the window's bottom. "Add parcel", or "Add 3 parcels" for several picked, in headline on the accent, 50 tall
 * at least with 14-point corners, at 45 % while it can't add (easing out over 0.2 s); while it saves, a spinner 10
 * before "Adding…". The words swap at once on the tap, as `saving = true` rides no animation (`.animation` is on
 * `canSave` alone); they cross over the form's snappy 0.3 s only where [error] appears or clears in the same update (a
 * try again after a failure, a failure coming back), as the form animates on `errorMessage` (`.contentTransition
 * (.opacity)`); at once under Reduce Motion. Its words are centred; at the accessibility sizes they keep to two lines,
 * and only a longer title than those hold is made smaller, down to 70 %. Where Add offers to wait for a shop ([wait]),
 * it says so ("Wait for H&M"), still while that saves beside the spinner, and is off only then. Under it, Add's other
 * [ways] ([AddWaysRow]), fading in and out with the form's snappy 0.3 s and making room as they go.
 */
@Composable
private fun AddButton(
    addition: ParcelAddition,
    saving: Boolean,
    error: String?,
    cover: Boolean,
    save: () -> Unit,
    modifier: Modifier = Modifier,
    wait: String? = null,
    open: Boolean = false,
    title: String? = null,
    ways: List<AddWay> = emptyList(),
    openWay: (AddWay) -> Unit = {},
) {
    val colors = PeekTheme.colors
    val reduceMotion = PeekTheme.reduceMotion
    val large = PeekTheme.dynamicTypeSize.isAccessibilitySize
    // Offering to wait for a shop, or to keep an order with no number ([open]), it is off only while that saves.
    val canSave = wait != null || open || addition.canSave
    val opacity by animateFloatAsState(if (canSave || saving) 1f else DISABLED_OPACITY, if (reduceMotion) snap() else Motion.easeOut(BUTTON_MOTION), label = "add button")
    val picked = addition.picked.size
    val words = wait ?: if (picked > 1) LocalLocalizer.current.text("link.bring.add.many", mapOf("count" to picked)) else title ?: localized("app.addParcel")
    val adding = wait ?: localized("add.adding")
    val density = LocalDensity.current
    // What the last frame showed, and the words crossing from it where the error changed with them.
    val shown = remember { Kept(saving to error) }
    val crossing = remember(saving) {
        val (before, errorBefore) = shown.value
        if (reduceMotion || before == saving || errorBefore == error) null else MutableTransitionState(before).apply { targetState = saving }
    }
    SideEffect { shown.value = saving to error }
    // The window's pixels under the sheet's foot, which a keyboard covers first.
    var below by remember { mutableIntStateOf(0) }
    val keyboard = if (cover) Modifier.windowInsetsPadding(WindowInsets.ime.union(WindowInsets.navigationBars).only(WindowInsetsSides.Bottom)) else {
        val lift = with(density) { (WindowInsets.ime.getBottom(this) - below).coerceAtLeast(0).toDp() }
        Modifier
            .onGloballyPositioned { foot ->
                val root = foot.findRootCoordinates()
                below = (root.size.height - root.localPositionOf(foot, Offset(0f, foot.size.height.toFloat())).y).roundToInt().coerceAtLeast(0)
            }
            .padding(bottom = maxOf(lift, sheetBottomInset()))
    }
    // The ways it last offered, which fade out with the row.
    val shownWays = remember { Kept(ways) }
    if (ways.isNotEmpty()) shownWays.value = ways
    Column(
        modifier
            .fillMaxWidth()
            .background(colors.sheet)
            .then(keyboard),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Box(
            Modifier
                .widthIn(max = CONTENT_WIDTH)
                .fillMaxWidth()
                .padding(horizontal = 20.dp, vertical = 16.dp)
                .testTag(ADD_SAVE)
                .graphicsLayer { alpha = opacity }
                .button(interactionSource = null, indication = PressStyle.Tactile, enabled = canSave && !saving, role = Role.Button, onClick = save)
                .semantics { contentDescription = if (saving) adding else words }
                .heightIn(min = 50.dp)
                .background(colors.accent, ContinuousRoundedShape(14.dp))
                .padding(horizontal = 16.dp),
            contentAlignment = Alignment.Center,
        ) {
            val style = PeekTheme.type.headline.sfLines()
            val label = @Composable { busy: Boolean ->
                Row(horizontalArrangement = Arrangement.spacedBy(10.dp), verticalAlignment = Alignment.CenterVertically) {
                    if (busy) ActivityIndicator(size = REGULAR_SPINNER, tint = colors.onAccent)
                    ShrinkingText(if (busy) adding else words, style, colors.onAccent, twoLines = large)
                }
            }
            if (crossing == null) {
                Box(Modifier.clearAndSetSemantics {}) { label(saving) }
            } else {
                val transition = rememberTransition(crossing, label = "add label")
                val now by transition.animateFloat({ Motion.snappy(STATE_MOTION) }, label = "add words") { if (it == saving) 1f else 0f }
                Box(Modifier.clearAndSetSemantics {}, contentAlignment = Alignment.Center) {
                    if (transition.currentState != transition.targetState) Box(Modifier.graphicsLayer { alpha = 1f - now }) { label(!saving) }
                    Box(Modifier.graphicsLayer { alpha = now }) { label(saving) }
                }
            }
        }
        AddRows(ways.isNotEmpty(), STATE_MOTION, reduceMotion, fadeOnly = true) {
            AddWaysRow(shownWays.value, enabled = !saving, open = openWay, Modifier.widthIn(max = CONTENT_WIDTH).padding(bottom = 8.dp))
        }
    }
}

/**
 * Words centred on the lines they need, or on two at most where [twoLines], only a longer title than those hold made
 * smaller, down to 70 %, then ending in an ellipsis (`lineLimit(2)`, `minimumScaleFactor(0.7)`).
 */
@Composable
internal fun ShrinkingText(text: String, style: TextStyle, color: Color, twoLines: Boolean) {
    if (!twoLines) {
        Text(text, color = color, style = style, textAlign = androidx.compose.ui.text.style.TextAlign.Center)
        return
    }
    androidx.compose.foundation.text.BasicText(
        text,
        style = style.copy(color = color, textAlign = androidx.compose.ui.text.style.TextAlign.Center),
        maxLines = 2, overflow = TextOverflow.Ellipsis,
        autoSize = MinimumScale(style.fontSize, MINIMUM_SCALE),
    )
}

/**
 * The carrier picker over Add (`.sheet(isPresented: $showingCarrierPicker)`): automatic detection first, with what the
 * check found, then the carriers that know the number, those it fits and those used before, tagged as the check found
 * them; Cancel at the bar's leading end. A form over a form side by side. Its search gives Add's [escape] before an
 * on-screen keyboard takes the key, as Add's own fields do.
 */
@Composable
private fun AddPicker(state: DeliveriesState, addition: ParcelAddition, form: AddForm, actions: AddActions, escape: (KeyEvent) -> Boolean) {
    val localizer = LocalLocalizer.current
    val parcels = state.parcels
    val close = { form.showingPicker = false }
    Sheet(
        visible = form.showingPicker,
        onDismiss = close,
        paneTitle = localized("add.carrier"), id = "addCarrier",
        detents = listOf(SheetDetent.Large),
        onClosed = actions.lineFocus::request,
        // A plain `.sheet` with `.formOnPad()`: one detent, so no drag indicator, on the iPhone as on the iPad.
        grabber = false,
    ) {
        // The sections it opened with stay as they were (CarrierPicker keeps them); the tags and the automatic row
        // follow the check.
        val sections = remember(addition.normalizedNumber, addition.recognitionStatus, parcels, localizer) {
            addition.pickerSections(parcels, ParcelLookupCountry.hint(Device.region())).map {
                CarrierPickerSection(it.id, localizer.text(it.titleKey), it.carriers)
            }
        }
        val tags = addition.pickerTags.mapValues { (_, key) -> CarrierPickerTag(localizer.text(key), found = true) }
        val automatic = CarrierPickerAutomatic(addition.automaticDescription(localizer), recommended = !addition.choosingCarrier, busy = addition.checking)
        Box(Modifier.fillMaxSize().escapeBeforeKeyboard(escape).testTag(ADD_PICKER)) {
            LocalSheetGround.current?.invoke(Modifier.fillMaxSize())
            CarrierPicker(
                selection = form.carrierOverride,
                sections = sections,
                onSelect = actions::selectCarrier,
                onLeave = close,
                automatic = automatic,
                tags = tags,
                leading = { BarCancel(close, ADD_PICKER_CANCEL) },
            )
        }
    }
}

/**
 * Escape, from a hardware keyboard, while [enabled]: what nothing in the window used. Returns the same answer for Add's
 * fields to give before an on-screen keyboard takes the key ([escapeBeforeKeyboard]).
 */
@Composable
private fun rememberAddEscape(enabled: Boolean, composing: () -> Boolean, close: () -> Unit): (KeyEvent) -> Boolean {
    val act by rememberUpdatedState(close)
    val on by rememberUpdatedState(enabled)
    val inComposition by rememberUpdatedState(composing)
    val answer = remember {
        { event: KeyEvent ->
            if (on && !inComposition() && event.keyCode == KeyEvent.KEYCODE_ESCAPE && event.hasNoModifiers()) {
                if (event.action == KeyEvent.ACTION_DOWN && event.repeatCount == 0) act()
                true
            } else {
                false
            }
        }
    }
    val view = LocalView.current
    DisposableEffect(view) {
        // While a field composes, the key is its keyboard's, and closes nothing.
        val listener = ViewCompat.OnUnhandledKeyEventListenerCompat { _, event ->
            answer(event) || event.keyCode == KeyEvent.KEYCODE_ESCAPE && inComposition()
        }
        ViewCompat.addOnUnhandledKeyEventListener(view, listener)
        onDispose { ViewCompat.removeOnUnhandledKeyEventListener(view, listener) }
    }
    return answer
}

/**
 * Takes text or a link dragged from another app (`.dropDestination(for: DroppedText.self)`), on the list and on the +:
 * Add opens with it, as a paste would. What holds no number is turned away.
 */
@OptIn(ExperimentalFoundationApi::class)
@Composable
internal fun Modifier.parcelDrop(state: DeliveriesState): Modifier {
    val activity = LocalActivity.current
    val target = remember(state, activity) {
        object : DragAndDropTarget {
            override fun onDrop(event: DragAndDropEvent): Boolean {
                val drag = event.toAndroidDragEvent()
                val permissions = activity?.requestDragAndDropPermissions(drag)
                try {
                    return state.addDropped(droppedTexts(drag.clipData ?: return false))
                } finally {
                    permissions?.release()
                }
            }
        }
    }
    return dragAndDropTarget(shouldStartDragAndDrop = { event -> takesDrop(event.mimeTypes()) }, target = target)
}

/** Whether a drag of `mimeTypes` can drop here (`DroppedText`'s representations): text of any kind, or links. */
internal fun takesDrop(mimeTypes: Set<String>): Boolean =
    mimeTypes.any { it.startsWith("text/") || it == ClipDescription.MIMETYPE_TEXT_URILIST }

/**
 * What a drop holds (`DroppedText`), in the order its representations are tried: each item's link as its whole
 * address whatever its scheme (`url.absoluteString`), else its text.
 */
internal fun droppedTexts(clip: ClipData): List<String> = (0 until clip.itemCount).mapNotNull { index ->
    val item = clip.getItemAt(index)
    item.uri?.toString() ?: item.text?.toString()
}

internal fun numberRowTag(normalized: String) = "$ADD_NUMBER.$normalized"

internal const val ADD_PARCEL = "addParcel"
internal const val ADD_TITLE = "addParcel.title"
internal const val ADD_CLOSE = "addParcel.close"
internal const val ADD_TRACKING = "addParcel.tracking"
internal const val ADD_NAME = "addParcel.name"
internal const val ADD_PASTE = "addParcel.paste"
internal const val ADD_SCAN = "addParcel.scan"
internal const val ADD_CARRIER = "addParcel.carrier"
internal const val ADD_CARRIER_MARK = "addParcel.carrier.mark"
internal const val ADD_CHECKING = "addParcel.carrier.checking"
internal const val ADD_LINE_NAME = "addParcel.carrier.name"
internal const val ADD_LINE_DETAIL = "addParcel.carrier.detail"
internal const val ADD_LOOKUP_COUNTRY = "addParcel.carrier.country"
internal const val ADD_SAVE = "addParcel.save"
internal const val ADD_NUMBER = "addParcel.number"
internal const val ADD_SEVERAL = "addParcel.several"
internal const val ADD_ERROR_SIGN_IN = "addParcel.error.signIn"
internal const val ADD_SIGN_IN = "addParcel.signIn"
internal const val ADD_FOUND = "addParcel.found"
internal const val ADD_FEEDBACK = "addParcel.feedback"
internal const val ADD_DETAILS = "addParcel.details"
internal const val ADD_HINT = "addParcel.hint"
internal const val ADD_UNRECOGNIZED = "addParcel.unrecognized"
internal const val ADD_TRACKING_OPTIONAL = "addParcel.trackingOptional"
internal const val ADD_NOT_FOUND = "addParcel.notFound"
internal const val ADD_SHOP_LINK = "addParcel.shopLink"
internal const val ADD_ANNOUNCEMENT = "addParcel.announcement"
internal const val ADD_PICKUP_CODE = "addParcel.pickupCode"
internal const val ADD_PLACEHOLDER = "addParcel.placeholder"
internal const val ADD_ORDER = "addParcel.order"
internal const val ADD_TYPO = "addParcel.typo"
internal const val ADD_SUGGESTION = "addParcel.suggestion"
internal const val ADD_AS_TYPED = "addParcel.asTyped"
internal const val ADD_AMAZON_ORDERS = "addParcel.amazonOrders"
internal const val ADD_AMAZON_GUIDE = "addParcel.amazonGuide"
internal const val ADD_AMAZON_SHARE = "addParcel.amazonShare"
internal const val ADD_SHOP_IMPORT = "addParcel.shopImport"

/** Where Add offers Import from shops: under an Amazon number only the account tracks, or a shop's order number. */
internal const val SHOP_IMPORT_OFFER_ACCOUNT = "account"
internal const val SHOP_IMPORT_OFFER_ORDER = "order"
internal const val ADD_AMAZON_UNAVAILABLE = "addParcel.amazonUnavailable"
internal const val ADD_AMAZON_RETRY = "addParcel.amazonRetry"
internal const val ADD_USE_CARRIER = "addParcel.useCarrier"
internal const val ADD_USE_SUGGESTED = "addParcel.useSuggested"
internal const val ADD_TRACKING_URL = "addParcel.trackingUrl"
internal const val ADD_POSTCODE = "addParcel.postcode"
internal const val ADD_COUNTRY = "addParcel.country"
internal const val ADD_COUNTRY_DIVIDER = "addParcel.country.divider"
internal const val ADD_USE_POSTCODE = "addParcel.usePostcode"
internal const val ADD_FORGET_POSTCODE = "addParcel.forgetPostcode"
internal const val ADD_HOUSE_NUMBER = "addParcel.houseNumber"
internal const val ADD_PHONE_DIGITS = "addParcel.phoneDigits"
internal const val ADD_PHONE_DIGITS_PRIVATE = "addParcel.phoneDigitsPrivate"
internal const val ADD_ERROR = "addParcel.error"
internal const val ADD_OPEN_EXISTING = "addParcel.openExisting"
internal const val ADD_EXISTING = "addParcel.existing"
internal const val ADD_EXISTING_OPEN = "addParcel.existingOpen"
internal const val ADD_PICKER = "addParcel.picker"
internal const val ADD_PICKER_CANCEL = "addParcel.picker.cancel"

/** How long after Add has come up the keyboard opens (`Task.sleep(for: .milliseconds(300))`). */
private const val FOCUS_DELAY = 300L

/** How long typing pauses before a shop's link typed in is read (the web's `TYPING_PAUSE_MS`). */
private const val TYPING_PAUSE = 800L

/** How long an Amazon number stands before Amazon is asked (`Task.sleep(for: .milliseconds(350))`). */
private const val LOOKUP_DELAY = 350L

/** `.snappy(duration: 0.28)` on whether a number was found. */
private const val FEEDBACK_MOTION = 0.28

/** `.snappy(duration: 0.3)` on the requirements, the error and the check. */
private const val STATE_MOTION = 0.3

/** `withAnimation(.snappy(duration: 0.34))`: a paste, a draft, a suggestion. */
private const val FILL_MOTION = 0.34

/** `withAnimation(.snappy(duration: 0.2))`: a number chosen. */
private const val CHOOSE_MOTION = 0.2

/** `.easeOut(duration: 0.2)` on whether Add can add. */
private const val BUTTON_MOTION = 0.2
private const val DISABLED_OPACITY = 0.45f
private const val MINIMUM_SCALE = 0.7f
private val CONTENT_WIDTH = 560.dp
/** The number's label and its field, two lines tall, which the title gives way to in a window too low for both. */
private val FIELD_ROOM = 96.dp
/**
 * What UIKit's one-line field adds to its line, half above and half below in whole pixels: the name's line of body is
 * 22 tall there, where SF's line makes 20.29. The number's field, two to four lines, adds none: its lines stand the
 * body's leading apart, two 42.33 tall (20.29 and 22).
 */
private val FIELD_LEADING = 1.72.dp
private val MARK_WIDTH = 27.dp
private val ROW_RISE = 6.dp

/** `ProgressView().controlSize(.mini)`. */
private val MINI_SPINNER: Dp = 12.dp

/** The menu option for `code` among the countries to look the number up for. */
internal fun lookupCountryTag(code: String) = "$ADD_LOOKUP_COUNTRY.$code"
