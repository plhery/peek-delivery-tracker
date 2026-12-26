package com.plhery.peekdeliverytracker.ui.deliveries

import android.content.ClipData
import android.content.ClipDescription
import android.content.ClipboardManager
import android.content.Context
import android.net.Uri
import android.text.InputType
import android.view.DragEvent
import android.view.KeyEvent
import android.view.View
import android.view.accessibility.AccessibilityManager
import android.view.inputmethod.EditorInfo
import android.view.inputmethod.InputMethodManager
import androidx.activity.ComponentActivity
import androidx.compose.animation.core.AnimationVector1D
import androidx.compose.animation.core.VectorConverter
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.toPixelMap
import androidx.compose.ui.layout.FirstBaseline
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.platform.ViewRootForTest
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.SemanticsNodeInteraction
import androidx.compose.ui.test.assert
import androidx.compose.ui.test.assertCountEquals
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.assertIsEnabled
import androidx.compose.ui.test.assertIsFocused
import androidx.compose.ui.test.assertIsNotEnabled
import androidx.compose.ui.test.assertIsNotFocused
import androidx.compose.ui.test.assertIsOff
import androidx.compose.ui.test.assertIsOn
import androidx.compose.ui.test.assertTextEquals
import androidx.compose.ui.test.captureToImage
import androidx.compose.ui.test.click
import androidx.compose.ui.test.getAlignmentLinePosition
import androidx.compose.ui.test.getUnclippedBoundsInRoot
import androidx.compose.ui.test.hasAnyAncestor
import androidx.compose.ui.test.hasScrollAction
import androidx.compose.ui.test.hasTestTag
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.isHeading
import androidx.compose.ui.test.isPopup
import androidx.compose.ui.test.junit4.v2.createAndroidComposeRule
import androidx.compose.ui.test.longClick
import androidx.compose.ui.test.onAllNodesWithTag
import androidx.compose.ui.test.onFirst
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.test.percentOffset
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.test.performScrollToNode
import androidx.compose.ui.test.performSemanticsAction
import androidx.compose.ui.test.performTextClearance
import androidx.compose.ui.test.performTextInput
import androidx.compose.ui.test.performTextReplacement
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.text.TextLayoutResult
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.height
import androidx.compose.ui.unit.width
import androidx.core.graphics.Insets
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.core.AppLanguage
import com.plhery.peekdeliverytracker.core.AuthUser
import com.plhery.peekdeliverytracker.core.AuthenticationState
import com.plhery.peekdeliverytracker.core.CarrierCatalog
import com.plhery.peekdeliverytracker.core.DateParser
import com.plhery.peekdeliverytracker.core.DeliveriesArrangement
import com.plhery.peekdeliverytracker.core.DeliveryAnalytics
import com.plhery.peekdeliverytracker.core.DeliveryApiError
import com.plhery.peekdeliverytracker.core.DeviceLookupsSpent
import com.plhery.peekdeliverytracker.core.FirstParcelRequest
import com.plhery.peekdeliverytracker.core.GivenPostcode
import com.plhery.peekdeliverytracker.core.Localizer
import com.plhery.peekdeliverytracker.core.ParcelLookupCountry
import com.plhery.peekdeliverytracker.core.SharedParcelDraft
import com.plhery.peekdeliverytracker.core.TrackingLocation
import com.plhery.peekdeliverytracker.core.api.CarrierData
import com.plhery.peekdeliverytracker.core.api.CarrierDetectionInputSuggested
import com.plhery.peekdeliverytracker.core.api.CarrierDetectionInputSuggestedField
import com.plhery.peekdeliverytracker.core.api.CarrierDetectionResponse
import com.plhery.peekdeliverytracker.core.api.DeliveryAddress
import com.plhery.peekdeliverytracker.core.api.ShopImportResponse
import com.plhery.peekdeliverytracker.core.api.CarrierDetectionResponseAmazonShippingStatus
import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.CreatePackageRequestCarrierFrom
import com.plhery.peekdeliverytracker.core.api.NumberRefusalRequest
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.SyncStatus
import com.plhery.peekdeliverytracker.platform.Device
import com.plhery.peekdeliverytracker.ui.PHONE
import com.plhery.peekdeliverytracker.ui.Recreation
import com.plhery.peekdeliverytracker.ui.RootHost
import com.plhery.peekdeliverytracker.ui.arrival.UNLOCK_LATER
import com.plhery.peekdeliverytracker.ui.arrival.UNLOCK_SHEET
import com.plhery.peekdeliverytracker.ui.arrival.UNLOCK_WHAT
import com.plhery.peekdeliverytracker.ui.arrival.UnlockReason
import com.plhery.peekdeliverytracker.ui.settings.FakeShop
import com.plhery.peekdeliverytracker.ui.settings.SHOP_IMPORT_CONTINUE
import com.plhery.peekdeliverytracker.ui.settings.ShopImportFixtures
import com.plhery.peekdeliverytracker.ui.sheet.COVER_PANEL
import com.plhery.peekdeliverytracker.ui.sheet.SHEET_GRABBER
import com.plhery.peekdeliverytracker.ui.sheet.SHEET_PANEL
import com.plhery.peekdeliverytracker.ui.theme.CarrierIdentities
import com.plhery.peekdeliverytracker.ui.theme.Motion
import com.plhery.peekdeliverytracker.ui.theme.SensoryFeedback
import com.plhery.peekdeliverytracker.ui.theme.hapticFeedbackConstant
import java.time.Duration
import java.util.UUID
import kotlin.math.PI
import kotlin.math.exp
import kotlinx.coroutines.CompletableDeferred
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.rules.RuleChain
import org.junit.runner.RunWith
import org.robolectric.Shadows.shadowOf
import org.robolectric.shadows.DragEventBuilder
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * Adding a parcel (B-S20-30, B-ST17-25, B-D18, AddParcelView): Add from the +, the empty list's Paste and Add, Ctrl+N
 * and a drop; a cover over the whole window on a phone and a form side by side; the field as it is typed, pasted and
 * left, and the carrier line, the check, Amazon's, several numbers, the numbers held back, the details a carrier needs
 * and the name; saving, its error and a duplicate; the card shown once Add has gone; Add through a window made again;
 * its keys, its motion and its tick; a label scanned (B-S32), from Add and from the empty list, behind a scanner whose
 * barcodes the test gives ([FakeLabelScanner]). On synthetic numbers, signed in where the demo would look nothing up.
 */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = PHONE)
class AddParcelTest {
    private val compose = createAndroidComposeRule<ComponentActivity>()

    // In Zurich, where the phone's country is Switzerland.
    @get:Rule
    val rules: RuleChain = RuleChain.outerRule(ZurichTime()).around(compose)

    private lateinit var source: FakeDeliveries
    private lateinit var deliveries: DeliveriesState
    private lateinit var view: View
    private val localizer = Localizer(AppLanguage.En, variant = "android")
    private val reader = AuthenticationState.SignedIn(AuthUser(UUID(0, 11), email = "reader@example.com"))

    private val lamp = Parcel(
        id = UUID.fromString("00000000-0000-4000-8000-000000000701"), trackingNumber = "TESTLAMP0001", label = "Desk lamp",
        carrier = CarrierId.Unknown, createdAt = DateParser.isoString(CAPTURED.minus(Duration.ofHours(1))),
        syncStatus = SyncStatus.Ok, notificationsMuted = false,
    )

    private val added = UUID.fromString("00000000-0000-4000-8000-000000000799")

    private fun show(
        list: List<Parcel> = listOf(lamp),
        session: AuthenticationState = reader,
        recreation: Recreation? = null,
        fontScale: Float = 1f,
        reduceMotion: Boolean = true,
        ticking: View? = null,
        inbox: DeliveriesInbox? = null,
        scanner: LabelScanner = NoLabelScanner,
        identities: CarrierIdentities = DemoCards.identities,
        prepare: FakeDeliveries.() -> Unit = {},
    ) {
        source = FakeDeliveries(list, session).apply {
            addedId = added
            prepare()
        }
        val content: @Composable () -> Unit = {
            view = LocalView.current
            val density = LocalDensity.current
            val root = @Composable {
                CompositionLocalProvider(LocalDensity provides Density(density.density, fontScale), LocalDeliveriesState provides { deliveries = it }) {
                    RootHost(state = session, source = source, reduceMotion = reduceMotion, inbox = inbox, scanner = scanner, identities = identities)
                }
            }
            if (ticking != null) CompositionLocalProvider(LocalView provides ticking, content = root) else root()
        }
        if (recreation != null) recreation.setContent(content) else compose.setContent(content)
        compose.waitForIdle()
    }

    private fun settle() {
        compose.mainClock.advanceTimeBy(1_000)
        compose.waitForIdle()
    }

    private fun text(key: String, variables: Map<String, Any> = emptyMap()) = localizer.text(key, variables)

    /** The phone's country, which the carriers are asked for unless another is picked; none where its region names none. */
    private val deviceCountry: String? get() = ParcelLookupCountry.hint(Device.region())

    /** `detail` after `country`'s name, as the carrier line says what the carriers asked for it found. */
    private fun asked(detail: String, country: String? = deviceCountry): String =
        country?.let { text("add.line.country", mapOf("country" to TrackingLocation.countryName(it, AppLanguage.En), "text" to detail)) } ?: detail

    private fun exists(tag: String): Boolean = compose.onAllNodesWithTag(tag, useUnmergedTree = true).fetchSemanticsNodes().isNotEmpty()

    private fun node(tag: String): SemanticsNodeInteraction = compose.onNodeWithTag(tag)

    private fun fieldText(tag: String): String? = node(tag).fetchSemanticsNode().config.getOrNull(SemanticsProperties.EditableText)?.text

    private fun description(tag: String, unmerged: Boolean = false): String? = compose.onNodeWithTag(tag, useUnmergedTree = unmerged).fetchSemanticsNode().config.getOrNull(SemanticsProperties.ContentDescription)?.joinToString()

    private fun value(tag: String): String? = node(tag).fetchSemanticsNode().config.getOrNull(SemanticsProperties.StateDescription)

    /** What TalkBack says a tap on `tag` does. */
    private fun clickLabel(tag: String): String? = node(tag).fetchSemanticsNode().config.getOrNull(SemanticsActions.OnClick)?.label

    private fun bounds(tag: String) = compose.onNodeWithTag(tag, useUnmergedTree = true).getUnclippedBoundsInRoot()

    /** Add from the list's +, up and with the keyboard on its field. */
    private fun open() {
        node(ADD_BUTTON).performClick()
        settle()
    }

    /** `text` typed in the tracking field. */
    private fun type(text: String) {
        node(ADD_TRACKING).performTextReplacement(text)
        compose.waitForIdle()
    }

    /** The tracking field left for the name, which settles its number. */
    private fun leave() {
        node(ADD_NAME).performClick()
        settle()
    }

    private fun clipboard(text: String?) = clip(text?.let { ClipData.newPlainText("", it) })

    private fun clip(clip: ClipData?) {
        val manager = compose.activity.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
        compose.runOnUiThread {
            if (clip == null) manager.clearPrimaryClip() else manager.setPrimaryClip(clip)
        }
    }

    /** `carrier` chosen in the picker, from the carrier line, where `search` finds it. */
    private fun pick(carrier: CarrierId, search: String) {
        node(ADD_CARRIER).performClick()
        settle()
        node(CARRIER_PICKER_SEARCH).performTextInput(search)
        compose.waitForIdle()
        compose.onAllNodesWithTag(carrierPickerRowTag(carrier)).onFirst().performClick()
        settle()
    }

    /** TalkBack on, its focus followed by the window's view, which it returns. */
    private fun talkBack(): View {
        val root = compose.onRoot().fetchSemanticsNode().root as ViewRootForTest
        val manager = shadowOf(compose.activity.getSystemService(AccessibilityManager::class.java))
        compose.runOnUiThread {
            manager.setEnabled(true)
            manager.setTouchExplorationEnabled(true)
            root.forceAccessibilityForTesting(true)
        }
        return root.view
    }

    /** Whether TalkBack's focus is on `node`. */
    private fun SemanticsNodeInteraction.hasTalkBackFocus(view: View): Boolean {
        val id = fetchSemanticsNode().id
        var focused = false
        compose.runOnUiThread { focused = view.accessibilityNodeProvider.createAccessibilityNodeInfo(id)?.isAccessibilityFocused == true }
        return focused
    }

    /** The keyboard up, `height` tall, as the system tells the window. */
    private fun keyboard(height: Int) {
        compose.runOnUiThread {
            val px = (height * view.resources.displayMetrics.density).toInt()
            val insets = WindowInsetsCompat.Builder()
                .setInsets(WindowInsetsCompat.Type.ime(), Insets.of(0, 0, 0, px))
                .setVisible(WindowInsetsCompat.Type.ime(), true)
                .build()
            ViewCompat.dispatchApplyWindowInsets(view, insets)
        }
        settle()
    }

    /**
     * The heights of the row tagged `tag` a frame apart, from the frame after `change` until its spring has long
     * settled; null while it isn't there.
     */
    private fun heights(tag: String, change: () -> Unit): List<Float?> {
        compose.mainClock.autoAdvance = false
        change()
        val heights = (0 until 60).map {
            compose.mainClock.advanceTimeByFrame()
            if (exists(tag)) bounds(tag).height.value else null
        }
        compose.mainClock.autoAdvance = true
        return heights
    }

    /**
     * Asserts that `heights` open on `.snappy(duration:)` to their end: nothing the frame the row comes in, nor the
     * next, where its spring starts, then a frame's time of the spring each frame.
     */
    private fun assertOpensOnSnappy(duration: Double, heights: List<Float?>) {
        val full = heights.last()!!
        val spring = Motion.snappy<Float>(duration).vectorize(Float.VectorConverter)
        val path = heights.dropWhile { it == null }.map { it!! / full }
        assertEquals(heights.toString(), 0f, path.first(), 0f)
        path.drop(1).forEachIndexed { frame, fraction ->
            val nanos = frame * 16_000_000L
            val expected = spring.getValueFromNanos(nanos, AnimationVector1D(0f), AnimationVector1D(1f), AnimationVector1D(0f)).value
            assertEquals("$duration s, frame $frame of $path", expected, fraction, 0.02f)
        }
        // And still at its end.
        assertEquals(full, heights[heights.size - 2]!!, 0.01f)
    }

    private fun back() {
        compose.runOnUiThread { compose.activity.onBackPressedDispatcher.onBackPressed() }
        settle()
    }

    /** A key pressed and let go on a hardware keyboard, with `meta` held, through the window as the system sends it. */
    private fun press(key: Int, meta: Int = 0) {
        send(key, meta)
        settle()
    }

    /** A key pressed and let go as [press] does, without waiting for what it does. */
    private fun send(key: Int, meta: Int = 0) {
        val window = view.rootView.parent
        val deliver = window.javaClass.getMethod("dispatchKeyFromIme", KeyEvent::class.java)
        compose.runOnUiThread {
            deliver.invoke(window, KeyEvent(0, 0, KeyEvent.ACTION_DOWN, key, 0, meta))
            deliver.invoke(window, KeyEvent(0, 0, KeyEvent.ACTION_UP, key, 0, meta))
        }
    }

    private fun assertClosed() {
        assertNull(deliveries.addition)
        assertFalse(exists(ADD_PARCEL))
        assertFalse(exists(COVER_PANEL))
    }

    @Test
    fun thePlusOpensACoverOverTheWholeWindowWithTheKeyboardOnItsFieldAndItsCloseButtonClosesIt() {
        show()
        open()
        assertNotNull(deliveries.addition)
        assertEquals("add-parcel", source.views.last())
        // The whole window, over the tab bar.
        val window = compose.onRoot().getUnclippedBoundsInRoot()
        assertEquals(window, node(COVER_PANEL).getUnclippedBoundsInRoot())
        compose.onNode(hasTestTag(ADD_TITLE) and isHeading()).assertTextEquals("Add a parcel")
        // Above the form, which scrolls under it.
        compose.onNode(hasTestTag(ADD_TITLE) and hasAnyAncestor(hasScrollAction())).assertDoesNotExist()
        node(ADD_TRACKING).assertIsFocused()
        // An account's Add keeps an order by its name alone, but its button is off while both fields are empty.
        node(ADD_SAVE).assertIsNotEnabled()
        assertEquals(text("app.addParcel"), description(ADD_SAVE))
        assertTrue(deliveries.modal)
        node(ADD_CLOSE).performClick()
        settle()
        assertClosed()
        assertEquals("deliveries", source.views.last())
        assertFalse(deliveries.modal)
    }

    /** How far the cover is from up, 0 up to 1 at the window's foot, a frame apart from the frame after `change`. */
    private fun coverTravel(change: () -> Unit): List<Float> {
        val window = compose.onRoot().getUnclippedBoundsInRoot().height.value
        compose.mainClock.autoAdvance = false
        change()
        val travel = (0 until 40).map {
            compose.mainClock.advanceTimeByFrame()
            if (exists(COVER_PANEL)) bounds(COVER_PANEL).top.value / window else 1f
        }
        compose.mainClock.autoAdvance = true
        return travel
    }

    @Test
    fun theCoverComesUpAndGoesDownOnUIKitsCoverSpring() {
        show()
        // UIKit's cover, as recorded: critically damped, its response 0.34 s, over the window's height.
        val omega = 2 * PI / 0.34
        fun left(seconds: Double) = if (seconds <= 0) 1.0 else (1 + omega * seconds) * exp(-omega * seconds)
        // Each frame from the first that moves, a frame into the spring, stands within a frame of its place on it.
        fun assertSpring(remaining: List<Float>) {
            val start = remaining.indexOfFirst { it < 0.999f }
            assertTrue(start >= 0)
            val frame = 0.016
            for (k in start until start + 16) {
                val played = (k - start + 1) * frame
                val range = left(played + frame) - 0.01..left(played - frame) + 0.01
                assertTrue("frame ${k - start}: ${remaining[k]}", remaining[k] in range)
            }
            assertEquals(0f, remaining.last(), 0.002f)
        }
        val up = coverTravel { node(ADD_BUTTON).performClick() }
        assertSpring(up)
        settle()
        val down = coverTravel { node(ADD_CLOSE).performClick() }
        assertSpring(down.map { 1 - it })
        settle()
        assertClosed()
    }

    @Test
    fun aNumberAClaimingCarrierKnowsIsAddedWithItsNameAndItsCardShownOnceAddHasGone() {
        // Enough lamps that the card added, first on the list, is out of sight above where the list stands.
        val lamps = (1..14).map { index ->
            lamp.copy(
                id = UUID(0, 900L + index), trackingNumber = "TESTLAMP%04d".format(index), label = "Lamp $index",
                createdAt = DateParser.isoString(CAPTURED.minus(Duration.ofHours(index.toLong()))),
            )
        }
        show(list = lamps)
        compose.onNodeWithTag(PARCEL_LIST).performScrollToNode(cardNamed("Lamp 14"))
        settle()
        open()
        type("1Z999AA10123456784")
        assertEquals("UPS, ${text("add.detectedCarrier")}, ${text("add.line.change")}", description(ADD_CARRIER))
        // The way to change it, said once.
        assertEquals(text("add.line.change"), clickLabel(ADD_CARRIER))
        assertNull(value(ADD_CARRIER))
        // UPS needs no check: nothing is asked.
        leave()
        assertEquals(emptyList<String>(), source.detected)
        node(ADD_NAME).performTextInput("Running shoes")
        node(ADD_SAVE).assertIsEnabled().performClick()
        settle()
        assertClosed()
        assertEquals(listOf(FakeDeliveries.AdditionRequest("1Z999AA10123456784", "Running shoes", CarrierId.Ups, null, null, null)), source.additions)
        compose.card("Running shoes").assertIsDisplayed()
        assertNull(deliveries.revealParcel)
    }

    /**
     * An ID of letters alone that no carrier's rule claims: Add takes it under "Detect automatically", says once it
     * settles that Peek doesn't recognize it, counting that once for the ID, asks nobody about it, and adds it as typed
     * without a carrier, counted.
     */
    @Test
    fun anIdNoCarrierRecognizesIsAddedAsTypedWithItsNote() {
        show()
        open()
        type("QvRmTzLpKw")
        assertFalse(exists(ADD_NOT_FOUND))
        // Still being typed: no note yet, and Add takes it.
        assertFalse(exists(ADD_UNRECOGNIZED))
        node(ADD_SAVE).assertIsEnabled()
        assertEquals("${text("add.detect")}, ${text("add.line.change")}", description(ADD_CARRIER))
        leave()
        assertTrue(exists(ADD_UNRECOGNIZED))
        node(ADD_TRACKING).performClick()
        type("QvRmTzLpKw ")
        leave()
        assertEquals(listOf("add-unrecognized-shown"), source.actions.filter { it == "add-unrecognized-shown" })
        assertEquals(emptyList<String>(), source.detected)
        node(ADD_NAME).performTextInput("Gift")
        node(ADD_SAVE).performClick()
        settle()
        assertClosed()
        assertEquals(
            listOf(FakeDeliveries.AdditionRequest("QvRmTzLpKw", "Gift", CarrierId.Unknown, null, null, null, asTyped = true)),
            source.additions,
        )
        assertEquals(listOf(CreatePackageRequestCarrierFrom.None), source.carriersFrom)
        assertEquals(listOf("parcel-add-unrecognized"), source.actions.filter { it == "parcel-add-unrecognized" })
    }

    @Test
    fun theCardAddedIsShownEvenWhereTheSearchWouldHideIt() {
        show()
        compose.runOnUiThread { deliveries.query = "lamp" }
        settle()
        open()
        type("1Z999AA10123456784")
        node(ADD_NAME).performTextInput("Running shoes")
        node(ADD_SAVE).performClick()
        settle()
        assertFalse(deliveries.hasCustomView)
        compose.onNode(hasText("Running shoes"), useUnmergedTree = true).assertExists()
    }

    @Test
    fun aSearchThatShowsTheCardAddedStays() {
        show()
        compose.runOnUiThread { deliveries.query = "shoes" }
        settle()
        open()
        type("1Z999AA10123456784")
        node(ADD_NAME).performTextInput("Running shoes")
        node(ADD_SAVE).performClick()
        settle()
        assertEquals("shoes", deliveries.query)
        compose.card("Running shoes").assertIsDisplayed()
    }

    @Test
    fun anAmbiguousNumberIsAskedAboutOnceTheFieldIsLeftAndTheLineSaysWhatTheCarriersFound() {
        val number = "12345478901"
        val asked = listOf(CarrierId.GlsCh, CarrierId.GlsDe)
        val ticking = FeelingView(compose.activity)
        show(ticking = ticking) {
            detections[number] = CarrierDetectionResponse(number, carrier = CarrierId.GlsCh, asked = asked)
            detecting = CompletableDeferred()
        }
        open()
        type(number)
        // Not while it is typed.
        assertEquals(emptyList<String>(), source.detected)
        assertEquals("${text("add.detect")}, ${text("add.line.change")}", description(ADD_CARRIER))
        leave()
        assertEquals(listOf(number), source.detected)
        assertTrue(exists(ADD_CHECKING))
        assertEquals("${text("add.detect")}, ${asked(text("add.checkingServices"))}, ${text("add.line.change")}", description(ADD_CARRIER))
        // The check never holds Add.
        node(ADD_SAVE).assertIsEnabled()
        assertEquals(emptyList<Int>(), ticking.played)

        source.detecting?.complete(Unit)
        settle()
        assertEquals("GLS Switzerland, ${text("add.line.found")}, ${text("add.line.change")}", description(ADD_CARRIER))
        assertEquals(listOf(hapticFeedbackConstant(SensoryFeedback.Selection)), ticking.played)
        // GLS needs the delivery postcode: Add waits for it.
        assertTrue(exists(ADD_POSTCODE))
        node(ADD_SAVE).assertIsNotEnabled()
        node(ADD_POSTCODE).performTextInput("8000")
        compose.waitForIdle()
        node(ADD_SAVE).assertIsEnabled().performClick()
        settle()
        assertEquals(listOf(FakeDeliveries.AdditionRequest(number, "", CarrierId.GlsCh, null, "8000", null)), source.additions)
    }

    /** Without an account a number's check and its adding take turns, and a slow line holds the check: adding ends it. */
    @Test
    fun addingTheParcelEndsTheCheckOfItsNumber() {
        val number = "12345478901"
        show {
            detections[number] = CarrierDetectionResponse(number, carrier = CarrierId.GlsCh, asked = listOf(CarrierId.GlsCh, CarrierId.GlsDe))
            detecting = CompletableDeferred()
            adding = CompletableDeferred()
        }
        open()
        type(number)
        leave()
        assertEquals(listOf(number), source.detected)
        assertEquals(emptyList<String>(), source.undetected)
        node(ADD_SAVE).performClick()
        settle()
        assertEquals(listOf(number), source.undetected)
        source.adding?.complete(Unit)
        settle()
        assertEquals(listOf(number), source.additions.map { it.trackingNumber })
        assertEquals(listOf(number), source.detected)
    }

    /**
     * The country the carriers were asked for, named on the line, picked as TalkBack does, from the line's actions: the
     * carriers are asked again for it, for this number alone, it stays through the window made again with nothing asked
     * twice, and the parcel added keeps it.
     */
    @Test
    fun aCountryPickedOnTheLineAsksTheCarriersAgainForItAndGoesWithTheParcel() {
        val number = "12345478901"
        val recreation = Recreation(compose)
        show(recreation = recreation) {
            detections[number] = CarrierDetectionResponse(number, carrier = CarrierId.Unknown, asked = listOf(CarrierId.GlsCh), lookupCountry = "CH")
        }
        open()
        type(number)
        leave()
        assertEquals(listOf(deviceCountry), source.detectedCountries)
        assertEquals("${text("add.detect")}, ${asked(text("add.line.none"), "CH")}, ${text("add.line.change")}", description(ADD_CARRIER))
        val action = node(ADD_CARRIER).fetchSemanticsNode().config[SemanticsActions.CustomActions].single()
        assertEquals(text("add.lookupCountry"), action.label)
        compose.runOnUiThread { action.action() }
        settle()
        // The phone's country leads the menu.
        deviceCountry?.let { assertTrue(exists(lookupCountryTag(it))) }
        node(lookupCountryTag("DE")).performScrollTo().performClick()
        settle()
        assertFalse(exists(ADD_PICKER))
        assertEquals(listOf(deviceCountry, "DE"), source.detectedCountries)

        recreation.recreate(parceled = true)
        compose.mainClock.autoAdvance = true
        settle()
        assertEquals(listOf(deviceCountry, "DE"), source.detectedCountries)
        node(ADD_SAVE).performClick()
        settle()
        assertEquals(
            listOf(FakeDeliveries.AdditionRequest(number, "", CarrierId.Unknown, null, null, null, lookupCountry = "DE")),
            source.additions,
        )
    }

    /** A tap on the country's name opens its menu; the rest of the line still opens the picker. */
    @Test
    fun aTapOnTheCountrysNameOpensItsMenuAndTheRestOfTheLineThePicker() {
        val number = "12345478901"
        show {
            detections[number] = CarrierDetectionResponse(number, carrier = CarrierId.Unknown, asked = listOf(CarrierId.GlsCh), lookupCountry = "CH")
        }
        open()
        type(number)
        leave()
        compose.onNodeWithTag(ADD_LINE_DETAIL, useUnmergedTree = true).performTouchInput { click(Offset(2f, height / 2f)) }
        settle()
        assertTrue(exists(lookupCountryTag("CH")))
        assertFalse(exists(ADD_PICKER))
        node(lookupCountryTag("FR")).performScrollTo().performClick()
        settle()
        assertEquals(listOf(deviceCountry, "FR"), source.detectedCountries)
        assertFalse(exists(lookupCountryTag("CH")))

        node(ADD_CARRIER).performClick()
        settle()
        assertTrue(exists(ADD_PICKER))
    }

    /** Nothing is picked for a number the line names no country for: the parcel goes with the phone's, as before. */
    @Test
    fun aParcelAddedWithNoCountryPickedSendsNone() {
        show()
        open()
        type("1Z999AA10123456784")
        assertFalse(exists(lookupCountryTag("CH")))
        node(ADD_SAVE).performClick()
        settle()
        assertEquals(null, source.additions.single().lookupCountry)
    }

    /** As the web's sheet asks: the number as typed goes too, its dash telling an R+L PRO number apart. */
    @Test
    fun theNumberIsAskedAboutAsTypedToo() {
        show()
        open()
        type("31415926-5")
        leave()
        assertEquals(listOf("314159265"), source.detected)
        assertEquals(listOf<String?>("31415926-5"), source.detectedAsTyped)
    }

    /**
     * B-ST17: as the iPhone's, the carriers are asked once per number and spelling: a new spacing while they answer asks
     * again, as it is now typed, and its answer is the one shown.
     */
    @Test
    fun aNewSpacingWhileTheCarriersAnswerAsksAgainAsTyped() {
        val number = "12345478901"
        show {
            detections[number] = CarrierDetectionResponse(number, carrier = CarrierId.GlsDe, asked = listOf(CarrierId.GlsDe))
            detectionsAsTyped["1234 5478 901"] = CarrierDetectionResponse(number, carrier = CarrierId.Unknown, asked = listOf(CarrierId.GlsDe))
            detecting = CompletableDeferred()
        }
        open()
        type("1234547890-1")
        leave()
        type("1234 5478 901")
        settle()
        assertEquals(listOf(number, number), source.detected)
        assertEquals(listOf<String?>("1234547890-1", "1234 5478 901"), source.detectedAsTyped)
        source.detecting?.complete(Unit)
        settle()
        assertEquals("${text("add.detect")}, ${text("add.line.none")}, ${text("add.line.change")}", description(ADD_CARRIER))
    }

    /**
     * The same digits pasted again with a dash before the check digit, which detection reads (an R+L PRO number's), are
     * asked about again, and Add shows that answer rather than the bare digits' "unknown". The numbers are synthetic.
     */
    @Test
    fun theSameNumberPastedWithItsDashIsAskedAboutAgain() {
        val number = "12345478901"
        show {
            detections[number] = CarrierDetectionResponse(number, carrier = CarrierId.Unknown, asked = listOf(CarrierId.GlsDe))
            detectionsAsTyped["1234547890-1"] = CarrierDetectionResponse(number, carrier = CarrierId.RlCarriers, asked = listOf(CarrierId.RlCarriers))
        }
        open()
        type(number)
        leave()
        assertEquals("${text("add.detect")}, ${text("add.line.none")}, ${text("add.line.change")}", description(ADD_CARRIER))
        clipboard("1234547890-1")
        node(ADD_PASTE).performClick()
        settle()
        assertEquals("1234547890-1", fieldText(ADD_TRACKING))
        assertEquals(listOf(number, number), source.detected)
        assertEquals(listOf(null, "1234547890-1"), source.detectedAsTyped)
        val name = CarrierCatalog.shared.info(CarrierId.RlCarriers, AppLanguage.En).displayName
        assertEquals("$name, ${text("add.line.found")}, ${text("add.line.change")}", description(ADD_CARRIER))
    }

    @Test
    fun anOptionalPostcodeSaysWhatItGivesThatCarrier() {
        val number = "12345478901"
        val carrier = CarrierId("gls-at")
        show { detections[number] = CarrierDetectionResponse(number, carrier = carrier, asked = listOf(carrier)) }
        open()
        type(number)
        leave()
        // GLS's own tracker shows no scans without it (`optionalPostcodeHelpKey`), and Add still saves without it.
        assertTrue(exists(ADD_POSTCODE))
        node(ADD_SAVE).assertIsEnabled()
        val name = CarrierCatalog.shared.info(carrier, AppLanguage.En).displayName
        compose.onNode(hasText(text("add.requirement.glsPostcodeOptionalHelp", mapOf("carrier" to name)))).assertExists()
    }

    /** B-ST22: an optional postcode is offered from those given before, filled at a tap, and sent with the parcel. */
    @Test
    fun anOptionalPostcodeOfferedIsFilledAtATapAndSent() {
        val number = "12345478901"
        val carrier = CarrierId("gls-at")
        show {
            isGuest = true
            detections[number] = CarrierDetectionResponse(number, carrier = carrier, asked = listOf(carrier))
            givenPostcodes = listOf(GivenPostcode(carrier = carrier, postcode = "1010"))
        }
        open()
        type(number)
        leave()
        // Offered, never filled in for the reader.
        assertEquals("", fieldText(ADD_POSTCODE))
        assertFalse(exists(ADD_FORGET_POSTCODE))
        node(ADD_USE_POSTCODE).assert(hasText(text("add.usePostcode", mapOf("postcode" to "1010")))).performClick()
        settle()
        assertEquals("1010", fieldText(ADD_POSTCODE))
        assertFalse(exists(ADD_USE_POSTCODE))
        // This phone's own suggestion, which a guest may forget.
        assertTrue(exists(ADD_FORGET_POSTCODE))
        node(ADD_SAVE).assertIsEnabled().performClick()
        settle()
        assertEquals(listOf(FakeDeliveries.AdditionRequest(number, "", carrier, null, "1010", null)), source.additions)
    }

    /** The check's answer for `number`: nobody knew it, and Mondial Relay may have it with the delivery postcode. */
    private fun FakeDeliveries.suggestingMondialRelay(carrier: CarrierId = CarrierId.Unknown, number: String = RELAY_NUMBER) {
        detections[number] = CarrierDetectionResponse(
            number, carrier = carrier,
            inputSuggested = CarrierDetectionInputSuggested(CarrierId.MondialRelay, CarrierDetectionInputSuggestedField.DpdPostcode),
        )
    }

    /**
     * Nobody knew an 8-digit number, and the check suggests Mondial Relay, which nobody can ask without the delivery
     * postcode: once it settles, Mondial Relay's postcode field shows, optional, with its country beside it and the line
     * the parcel's page would show; a postcode given before is offered, not filled in. Filled, the parcel goes to Mondial
     * Relay with the postcode and its country, as if it had been picked.
     */
    @Test
    fun aCarrierTheCheckSuggestsAsksForItsPostcodeAndTakesTheParcelWithIt() {
        show {
            suggestingMondialRelay()
            givenPostcodes = listOf(GivenPostcode(CarrierId.MondialRelay, "1000", "BE"))
        }
        open()
        type(RELAY_NUMBER)
        assertFalse(exists(ADD_POSTCODE))
        leave()
        assertEquals("${text("add.detect")}, ${text("add.line.later")}, ${text("add.line.change")}", description(ADD_CARRIER))
        assertTrue(exists(ADD_POSTCODE))
        assertEquals("", fieldText(ADD_POSTCODE))
        assertTrue(exists(ADD_COUNTRY))
        val name = CarrierCatalog.shared.info(CarrierId.MondialRelay, AppLanguage.En).displayName
        compose.onNode(hasText(text("detail.inputSuggested", mapOf("carrier" to name)))).assertExists()
        // "Optional" beside it, as beside the name and, for an account, the number.
        compose.onAllNodes(hasText(text("add.optional"))).assertCountEquals(3)
        // It never holds Add.
        node(ADD_SAVE).assertIsEnabled()
        node(ADD_USE_POSTCODE).assert(hasText(text("add.usePostcode", mapOf("postcode" to "1000")))).performClick()
        settle()
        assertEquals("1000", fieldText(ADD_POSTCODE))
        assertEquals("Belgium", value(ADD_COUNTRY))
        node(ADD_SAVE).assertIsEnabled().performClick()
        settle()
        assertEquals(listOf(FakeDeliveries.AdditionRequest(RELAY_NUMBER, "", CarrierId.MondialRelay, null, "1000", "BE")), source.additions)
    }

    /** One its field doesn't take holds Add; without a postcode the suggested carrier's number is added on automatic. */
    @Test
    fun withoutAPostcodeTheNumberASuggestedCarrierMayHaveIsAddedOnAutomatic() {
        show { suggestingMondialRelay() }
        open()
        type(RELAY_NUMBER)
        leave()
        assertTrue(exists(ADD_POSTCODE))
        node(ADD_POSTCODE).performTextInput("75")
        compose.waitForIdle()
        node(ADD_SAVE).assertIsNotEnabled()
        node(ADD_POSTCODE).performTextClearance()
        compose.waitForIdle()
        node(ADD_SAVE).assertIsEnabled().performClick()
        settle()
        assertEquals(listOf(FakeDeliveries.AdditionRequest(RELAY_NUMBER, "", CarrierId.Unknown, null, null, null)), source.additions)
    }

    /**
     * A carrier picked by hand shows its own fields, whatever the check suggested: none for Colisweb, Mondial Relay's
     * required postcode with its own help when it is picked.
     */
    @Test
    fun aCarrierPickedByHandShowsItsOwnFieldsRatherThanTheSuggestedOnes() {
        show { suggestingMondialRelay() }
        open()
        type(RELAY_NUMBER)
        leave()
        assertTrue(exists(ADD_POSTCODE))
        pick(CarrierId("colisweb"), "Colisweb")
        assertFalse(exists(ADD_POSTCODE))
        pick(CarrierId.MondialRelay, "Mondial")
        assertTrue(exists(ADD_POSTCODE))
        compose.onNode(hasText(text("add.requirement.dpdPostcodeHelp"))).assertExists()
        node(ADD_SAVE).assertIsNotEnabled()
    }

    /** A carrier the check found takes the parcel with its own fields: no suggested carrier's postcode. */
    @Test
    fun aCarrierTheCheckFoundShowsNoSuggestedPostcode() {
        show { suggestingMondialRelay(carrier = CarrierId("colisweb")) }
        open()
        type(RELAY_NUMBER)
        leave()
        assertEquals("Colisweb, ${text("add.line.found")}, ${text("add.line.change")}", description(ADD_CARRIER))
        assertFalse(exists(ADD_POSTCODE))
        node(ADD_SAVE).assertIsEnabled().performClick()
        settle()
        assertEquals(listOf(FakeDeliveries.AdditionRequest(RELAY_NUMBER, "", CarrierId("colisweb"), null, null, null)), source.additions)
    }

    /**
     * InPost picked by hand for an 8-digit number nobody knew refuses it: Mondial Relay, which the check suggests with
     * the postcode, is offered instead under the line, and once used its own postcode field shows, required.
     */
    @Test
    fun aCarrierTheCheckSuggestsIsOfferedInsteadOfOnePickedByHandThatRefusesTheNumber() {
        show {
            suggestingMondialRelay(number = EIGHT_DIGITS)
            refusals = setOf(NumberRefusalRequest(EIGHT_DIGITS, CarrierId.Inpost))
        }
        open()
        type(EIGHT_DIGITS)
        leave()
        assertTrue(exists(ADD_POSTCODE))
        pick(CarrierId.Inpost, "InPost")
        val line = description(ADD_CARRIER)
        assertTrue("$line", line!!.endsWith("${text("add.line.refused")}, ${text("add.line.change")}"))
        val name = CarrierCatalog.shared.info(CarrierId.MondialRelay, AppLanguage.En).displayName
        val offered = text("detail.inputSuggested", mapOf("carrier" to name))
        compose.onNode(hasText(offered)).assertExists()
        assertFalse(exists(ADD_POSTCODE))
        node(ADD_USE_SUGGESTED).assert(hasText(text("add.useCarrier", mapOf("carrier" to name)))).performClick()
        settle()
        // Mondial Relay picked: its postcode is required for this number.
        assertEquals("$name, ${text("add.line.chosen")}, ${text("add.line.change")}", description(ADD_CARRIER))
        assertTrue(exists(ADD_POSTCODE))
        compose.onNode(hasText(text("add.requirement.dpdPostcodeHelp"))).assertExists()
        compose.onNode(hasText(offered)).assertDoesNotExist()
        assertFalse(exists(ADD_USE_SUGGESTED))
        node(ADD_SAVE).assertIsNotEnabled()
        chooseCountry("PT")
        node(ADD_POSTCODE).performTextInput("1000-001")
        compose.waitForIdle()
        node(ADD_SAVE).assertIsEnabled().performClick()
        settle()
        assertEquals(listOf(FakeDeliveries.AdditionRequest(EIGHT_DIGITS, "", CarrierId.MondialRelay, null, "1000-001", "PT")), source.additions)
    }

    /** A carrier picked by hand that may issue the number is offered nothing instead. */
    @Test
    fun aCarrierPickedByHandThatMayIssueTheNumberIsOfferedNothingInstead() {
        show { suggestingMondialRelay(number = EIGHT_DIGITS) }
        open()
        type(EIGHT_DIGITS)
        leave()
        pick(CarrierId("colisweb"), "Colisweb")
        assertEquals(listOf(NumberRefusalRequest(EIGHT_DIGITS, CarrierId("colisweb"))), source.refusalQuestions)
        assertEquals("Colisweb, ${text("add.line.chosen")}, ${text("add.line.change")}", description(ADD_CARRIER))
        val name = CarrierCatalog.shared.info(CarrierId.MondialRelay, AppLanguage.En).displayName
        compose.onNode(hasText(text("detail.inputSuggested", mapOf("carrier" to name)))).assertDoesNotExist()
        assertFalse(exists(ADD_USE_SUGGESTED))
    }

    /** The check's answer for [JT_NUMBER]: J&T was asked, and `carrier` knows it, or nobody. */
    private fun FakeDeliveries.answeringJAndT(carrier: CarrierId = CarrierId.Unknown) {
        detections[JT_NUMBER] = CarrierDetectionResponse(JT_NUMBER, carrier = carrier, asked = listOf(CarrierId.JAndT))
    }

    /**
     * JT and 13 digits fit J&T and J&T China, whose tracker cannot confirm a number without the last 4 digits of a
     * phone: once nobody knew the number, J&T China's field shows, optional, its help naming it, and the parcel goes to
     * J&T China with the digits.
     */
    @Test
    fun aNumberNobodyKnewOffersThePhoneDigitsOfTheCarrierThatShowsItWithThemAndGoesToItWithThem() {
        show { answeringJAndT() }
        open()
        type(JT_NUMBER)
        assertFalse(exists(ADD_PHONE_DIGITS))
        leave()
        assertTrue(exists(ADD_PHONE_DIGITS))
        assertEquals("", fieldText(ADD_PHONE_DIGITS))
        val name = CarrierCatalog.shared.info(CarrierId.JAndTCn, AppLanguage.En).displayName
        compose.onNode(hasText(text("add.requirement.phoneDigitsHelp", mapOf("carrier" to name)))).assertExists()
        // The line still says nobody knows the number.
        assertTrue(description(ADD_CARRIER)!!.startsWith("${text("add.detect")}, "))
        node(ADD_SAVE).assertIsEnabled()
        node(ADD_PHONE_DIGITS).performTextInput("0123")
        compose.waitForIdle()
        node(ADD_SAVE).assertIsEnabled().performClick()
        settle()
        assertEquals(
            listOf(FakeDeliveries.AdditionRequest(JT_NUMBER, "", CarrierId.JAndTCn, null, null, null, phoneDigits = "0123")),
            source.additions,
        )
        // The check suggested no carrier: the number's shape named J&T China.
        assertEquals(listOf(CreatePackageRequestCarrierFrom.Format), source.carriersFrom)
    }

    /**
     * The carrier the check suggests with the phone digits comes before the one the number's shape points to: the
     * field's help names it, and the parcel goes to it with the digits. Synthetic: J&T Mexico, which a JT number's shape
     * doesn't point to, to tell the two apart.
     */
    @Test
    fun theCarrierTheCheckSuggestsWithThePhoneDigitsTakesTheParcelWithThem() {
        show {
            detections[JT_NUMBER] = CarrierDetectionResponse(
                JT_NUMBER, carrier = CarrierId.Unknown, asked = listOf(CarrierId.JAndT),
                inputSuggested = CarrierDetectionInputSuggested(CarrierId.JAndTMx, CarrierDetectionInputSuggestedField.PhoneDigits),
            )
        }
        open()
        type(JT_NUMBER)
        leave()
        assertTrue(exists(ADD_PHONE_DIGITS))
        val name = CarrierCatalog.shared.info(CarrierId.JAndTMx, AppLanguage.En).displayName
        compose.onNode(hasText(text("add.requirement.phoneDigitsHelp", mapOf("carrier" to name)))).assertExists()
        node(ADD_PHONE_DIGITS).performTextInput("0123")
        compose.waitForIdle()
        node(ADD_SAVE).assertIsEnabled().performClick()
        settle()
        assertEquals(
            listOf(FakeDeliveries.AdditionRequest(JT_NUMBER, "", CarrierId.JAndTMx, null, null, null, phoneDigits = "0123")),
            source.additions,
        )
    }

    /** Without the digits the number is added on automatic, as before. */
    @Test
    fun withoutThePhoneDigitsANumberNobodyKnewIsAddedOnAutomatic() {
        show { answeringJAndT() }
        open()
        type(JT_NUMBER)
        leave()
        assertTrue(exists(ADD_PHONE_DIGITS))
        node(ADD_SAVE).assertIsEnabled().performClick()
        settle()
        assertEquals(listOf(FakeDeliveries.AdditionRequest(JT_NUMBER, "", CarrierId.Unknown, null, null, null)), source.additions)
    }

    /** A carrier that knows the number asks for no phone digits. */
    @Test
    fun aCarrierThatKnowsTheNumberAsksForNoPhoneDigits() {
        show { answeringJAndT(CarrierId.JAndT) }
        open()
        type(JT_NUMBER)
        leave()
        val name = CarrierCatalog.shared.info(CarrierId.JAndT, AppLanguage.En).displayName
        assertEquals("$name, ${text("add.line.found")}, ${text("add.line.change")}", description(ADD_CARRIER))
        assertFalse(exists(ADD_PHONE_DIGITS))
    }

    /** Nor does a carrier picked by hand that doesn't ask for them. */
    @Test
    fun aCarrierPickedByHandAsksForNoOtherCarriersPhoneDigits() {
        show { answeringJAndT() }
        open()
        type(JT_NUMBER)
        leave()
        node(ADD_PHONE_DIGITS).performTextInput("0123")
        compose.waitForIdle()
        pick(CarrierId.JAndT, "J&T")
        assertFalse(exists(ADD_PHONE_DIGITS))
        node(ADD_SAVE).assertIsEnabled().performClick()
        settle()
        assertEquals(listOf(FakeDeliveries.AdditionRequest(JT_NUMBER, "", CarrierId.JAndT, null, null, null)), source.additions)
    }

    /** J&T Express Mexico shows its scans with the last 4 digits of a phone: an optional field, sent with the parcel. */
    @Test
    fun jAndTsNumberTakesTheLastFourDigitsOfAPhoneAndSendsThem() {
        val number = "JMX000000000001"
        show()
        open()
        type(number)
        leave()
        assertTrue(exists(ADD_PHONE_DIGITS))
        // An account keeps them with the parcel: no lock line.
        assertFalse(exists(ADD_PHONE_DIGITS_PRIVATE))
        val name = CarrierCatalog.shared.info(CarrierId.JAndTMx, AppLanguage.En).displayName
        compose.onNode(hasText(text("add.requirement.phoneDigitsHelp", mapOf("carrier" to name)))).assertExists()
        // Optional: Add saves without them, but not with three digits.
        node(ADD_SAVE).assertIsEnabled()
        node(ADD_PHONE_DIGITS).performTextInput("047")
        compose.waitForIdle()
        node(ADD_SAVE).assertIsNotEnabled()
        // Digits only, four at most.
        node(ADD_PHONE_DIGITS).performTextReplacement("04-729")
        compose.waitForIdle()
        assertEquals("0472", fieldText(ADD_PHONE_DIGITS))
        node(ADD_SAVE).assertIsEnabled().performClick()
        settle()
        assertEquals(
            listOf(FakeDeliveries.AdditionRequest(number, "", CarrierId.JAndTMx, null, null, null, phoneDigits = "0472")),
            source.additions,
        )
    }

    /** The digits typed for one J&T go with it alone: another carrier chosen starts its field empty. */
    @Test
    fun thePhoneDigitsClearWhenTheCarrierChanges() {
        show()
        open()
        type("JMX000000000001")
        leave()
        node(ADD_PHONE_DIGITS).performTextInput("0472")
        compose.waitForIdle()
        assertEquals("0472", fieldText(ADD_PHONE_DIGITS))
        pick(CarrierId.JAndTCn, "J&T Express China")
        assertTrue(exists(ADD_PHONE_DIGITS))
        assertEquals("J&T Express Mexico's phone digits are carried over to J&T Express China", "", fieldText(ADD_PHONE_DIGITS))
    }

    /** Nor to another number with the same carrier, the next recipient's; through the window made again they stay. */
    @Test
    fun thePhoneDigitsClearWhenTheNumberChanges() {
        val recreation = Recreation(compose)
        show(recreation = recreation)
        open()
        type("JMX000000000001")
        leave()
        node(ADD_PHONE_DIGITS).performTextInput("0472")
        compose.waitForIdle()

        recreation.recreate(parceled = true)
        compose.mainClock.autoAdvance = true
        settle()
        assertEquals("0472", fieldText(ADD_PHONE_DIGITS))
        type("JMX000000000002")
        leave()
        assertTrue(exists(ADD_PHONE_DIGITS))
        assertEquals("The first parcel's phone digits are carried over to the next", "", fieldText(ADD_PHONE_DIGITS))
    }

    /**
     * trans-o-flex shows a parcel only with its postcode and house number: both fields, which one line explains, sent with
     * the parcel as its delivery address. The number is made up.
     */
    @Test
    fun thePostcodeAndHouseNumberGoWithTheParcelAsItsDeliveryAddress() {
        val recreation = Recreation(compose)
        show(recreation = recreation)
        open()
        type("9000000001")
        leave()
        assertFalse(exists(ADD_HOUSE_NUMBER))
        pick(CarrierId.TransOFlex, "trans-o-flex")
        assertTrue(exists(ADD_POSTCODE))
        assertTrue(exists(ADD_HOUSE_NUMBER))
        compose.onNode(hasText(text("add.requirement.addressHelp", mapOf("carrier" to "trans-o-flex")))).assertExists()
        assertEquals(1, source.actions.count { it == "house-number-shown" })
        // Optional together: Add saves without them, but not with one of the two.
        node(ADD_SAVE).assertIsEnabled()
        node(ADD_POSTCODE).performTextInput("10115")
        compose.waitForIdle()
        node(ADD_SAVE).assertIsNotEnabled()
        node(ADD_HOUSE_NUMBER).performTextInput("Musterweg")
        compose.waitForIdle()
        node(ADD_SAVE).assertIsNotEnabled()
        // One no address has is said once the field is left.
        compose.onNode(hasText(text("error.houseNumber"))).assertDoesNotExist()
        node(ADD_POSTCODE).performClick()
        compose.waitForIdle()
        // Read out as it shows, as the web's alert is.
        compose.onNode(hasText(text("error.houseNumber"))).assert(SemanticsMatcher.expectValue(SemanticsProperties.LiveRegion, LiveRegionMode.Polite))
        node(ADD_HOUSE_NUMBER).performTextReplacement("12a")
        compose.waitForIdle()

        // Through the window made again they stay.
        recreation.recreate(parceled = true)
        compose.mainClock.autoAdvance = true
        settle()
        assertEquals("10115", fieldText(ADD_POSTCODE))
        assertEquals("12a", fieldText(ADD_HOUSE_NUMBER))
        assertEquals(1, source.actions.count { it == "house-number-shown" })
        node(ADD_SAVE).assertIsEnabled().performClick()
        settle()
        assertEquals(
            listOf(
                FakeDeliveries.AdditionRequest(
                    "9000000001", "", CarrierId.TransOFlex, null, null, null,
                    deliveryAddress = DeliveryAddress(postcode = "10115", houseNumber = "12a"),
                ),
            ),
            source.additions,
        )
        assertEquals(1, source.actions.count { it == "house-number-given" })
    }

    /** A parcel followed without an account: the digits go with its lookup alone, which the lock line says. */
    @Test
    fun aGuestIsToldTheDigitsStayPrivate() {
        show { isGuest = true }
        open()
        type("JMX000000000001")
        leave()
        assertTrue(exists(ADD_PHONE_DIGITS))
        assertTrue(exists(ADD_PHONE_DIGITS_PRIVATE))
        node(ADD_PHONE_DIGITS_PRIVATE).assert(hasText(text("door.phoneDigits.private")))
        // Another carrier's number has no field.
        type("1Z999AA10123456784")
        leave()
        assertFalse(exists(ADD_PHONE_DIGITS))
        assertFalse(exists(ADD_PHONE_DIGITS_PRIVATE))
    }

    @Test
    fun aCheckWithoutAnAnswerSaysItFailedAndIsNotAskedAgainForTheSameNumber() {
        val number = "12345478901"
        show()
        open()
        type(number)
        leave()
        assertEquals("${text("add.detect")}, ${asked(text("add.line.failed"))}, ${text("add.line.change")}", description(ADD_CARRIER))
        assertEquals(text("add.line.change"), clickLabel(ADD_CARRIER))
        node(ADD_SAVE).assertIsEnabled()
        type("$number ")
        node(ADD_TRACKING).performClick()
        leave()
        assertEquals(listOf(number), source.detected)
    }

    @Test
    fun severalCarriersFoundAreNamedOnTheLineAndOneIsChosenInThePicker() {
        val number = "12345478901"
        val asked = listOf(CarrierId.GlsCh, CarrierId.GlsDe)
        show { detections[number] = CarrierDetectionResponse(number, carrier = CarrierId.Unknown, recognized = asked, asked = asked) }
        open()
        type(number)
        leave()
        assertEquals(text("add.line.choose"), clickLabel(ADD_CARRIER))
        val detail = node(ADD_CARRIER).fetchSemanticsNode().config.getOrNull(SemanticsProperties.ContentDescription)!!.single()
        assertTrue(detail, detail.contains("GLS Switzerland") && detail.contains(" and "))
        node(ADD_CARRIER).performClick()
        settle()
        node(ADD_PICKER).assertExists()
        // Under the picker, TalkBack reaches only the picker.
        compose.onNodeWithTag(ADD_TITLE).assertDoesNotExist()
        node(carrierPickerRowTag(CarrierId.GlsDe)).assertExists()
        compose.onAllNodesWithTag(carrierPickerRowTag(CarrierId.GlsDe)).onFirst().performClick()
        settle()
        assertFalse(exists(ADD_PICKER))
        assertEquals("GLS, ${text("add.line.chosen")}, ${text("add.line.change")}", description(ADD_CARRIER))
    }

    @Test
    fun escapeAndThePickersCancelCloseItAndLeaveAddUnderIt() {
        show()
        open()
        type("1Z999AA10123456784")
        node(ADD_CARRIER).performClick()
        settle()
        node(ADD_PICKER).assertExists()
        press(KeyEvent.KEYCODE_ESCAPE)
        assertFalse(exists(ADD_PICKER))
        assertNotNull(deliveries.addition)
        assertTrue(exists(ADD_TITLE))
        node(ADD_CARRIER).performClick()
        settle()
        node(ADD_PICKER_CANCEL).assertTextEquals(text("common.cancel")).performClick()
        settle()
        assertFalse(exists(ADD_PICKER))
        assertTrue(exists(ADD_TITLE))
        assertEquals("UPS, ${text("add.detectedCarrier")}, ${text("add.line.change")}", description(ADD_CARRIER))
        // Escape closes Add once the picker has gone.
        press(KeyEvent.KEYCODE_ESCAPE)
        assertClosed()
    }

    private val ups = "1Z999AA10123456784"
    private val second = "1Z999AA10123456793"
    private val plain = "00000000000001"

    /** Taps `number`'s row in the list of several. */
    private fun tick(number: String) {
        node(numberRowTag(number)).performScrollTo().performClick()
        settle()
    }

    private fun save() {
        node(ADD_SAVE).performClick()
        settle()
    }

    /** The reasons and outcomes several numbers were added with, as counted. */
    private fun countedTogether(): List<Pair<String?, DeliveryAnalytics.Outcome?>> =
        source.actions.indices.filter { source.actions[it] == "add-several-add" }.map { source.reasons[it] to source.outcomes[it] }

    @Test
    fun severalNumbersAreListedAndOneTapAddsThemAllUnderTheNameGiven() {
        show { addedId = null }
        open()
        type("UPS $ups\nUPS $second")
        node(ADD_NAME).performTextReplacement("Shoes")
        settle()
        node(ADD_SEVERAL).assertTextEquals(text("door.several.title.many", mapOf("count" to 2)))
        // Each a checkbox read by its carrier and number, ticked.
        for (number in listOf(ups, second)) {
            val row = node(numberRowTag(number)).assertIsOn().fetchSemanticsNode().config
            assertEquals(Role.Checkbox, row.getOrNull(SemanticsProperties.Role))
            assertEquals("UPS, ${CarrierCatalog.format(number, CarrierId.Ups)}", description(numberRowTag(number)))
            assertNull(row.getOrNull(SemanticsProperties.StateDescription))
        }
        assertFalse("No one carrier to speak of", exists(ADD_CARRIER))
        assertEquals(text("link.bring.add.many", mapOf("count" to 2)), description(ADD_SAVE))
        // Signed in, they are kept together already.
        assertFalse(exists(ADD_SIGN_IN))
        save()
        assertClosed()
        assertEquals(listOf(ups, second), source.additions.map { it.trackingNumber })
        assertEquals(listOf("Shoes", "Shoes"), source.additions.map { it.label })
        assertEquals(listOf(CarrierId.Ups, CarrierId.Ups), source.additions.map { it.carrier })
        assertEquals(1, source.actions.count { it == "add-several-shown" })
        assertEquals(listOf("all" to DeliveryAnalytics.Outcome.Success), countedTogether())
    }

    @Test
    fun numbersPastTheMostOfferedStayInTheFieldForAnotherTap() {
        val many = listOf(ups) + (1..11).map { "0000000000${1040 + it}" }
        show { addedId = null }
        open()
        type(many.joinToString("\n"))
        node(ADD_NAME).performTextReplacement("Shoes")
        settle()
        assertEquals(text("link.bring.add.many", mapOf("count" to 10)), description(ADD_SAVE))
        save()
        assertEquals(many.take(10), source.additions.map { it.trackingNumber })
        assertFalse("A number just added is offered no more", exists(numberRowTag(ups)))
        assertEquals(text("link.bring.add.many", mapOf("count" to 2)), description(ADD_SAVE))
        save()
        assertClosed()
        assertEquals(many, source.additions.map { it.trackingNumber })
        assertEquals(setOf("Shoes"), source.additions.map { it.label }.toSet())
        assertEquals(listOf("more" to DeliveryAnalytics.Outcome.Success, "all" to DeliveryAnalytics.Outcome.Success), countedTogether())
    }

    /** The ten offered followed already, as those of a list pasted once more: the button goes on with the numbers past them. */
    @Test
    fun theNumbersPastTheMostOfferedAreReachedWhereTheTenAreFollowed() {
        val many = listOf(ups) + (1..11).map { "0000000000${1040 + it}" }
        show(list = many.take(10).map { lamp.copy(id = UUID.randomUUID(), trackingNumber = it) })
        open()
        type(many.joinToString("\n"))
        assertEquals(text("app.addParcel"), description(ADD_SAVE))
        save()
        assertEquals(emptyList<String>(), source.additions.map { it.trackingNumber })
        assertEquals(text("link.bring.add.many", mapOf("count" to 2)), description(ADD_SAVE))
        save()
        assertClosed()
        assertEquals(many.drop(10), source.additions.map { it.trackingNumber })
    }

    @Test
    fun aNumberLeftOutIsNotAddedAndTheOneLeftGoesAsIfTypedAlone() {
        show()
        open()
        type("UPS $ups\nUPS $second")
        tick(ups)
        node(numberRowTag(ups)).assertIsOff()
        node(numberRowTag(second)).assertIsOn()
        assertEquals("UPS, ${text("add.detectedCarrier")}, ${text("add.line.change")}", description(ADD_CARRIER))
        assertFalse("The list shows the number", exists(ADD_FOUND))
        assertEquals(text("app.addParcel"), description(ADD_SAVE))

        // With none left Add waits, and takes them again.
        tick(second)
        node(ADD_SAVE).assertIsNotEnabled()
        assertFalse(exists(ADD_CARRIER))
        assertFalse(exists(ADD_NOT_FOUND))
        tick(second)
        node(ADD_SAVE).assertIsEnabled()
        save()
        assertClosed()
        assertEquals(second, source.additions.single().trackingNumber)
        assertEquals(listOf("one" to DeliveryAnalytics.Outcome.Success), countedTogether())
    }

    @Test
    fun aNumberFollowedAlreadySaysSoAndIsPassedOver() {
        show(list = listOf(lamp.copy(trackingNumber = second)))
        open()
        type("UPS $ups\nUPS $second")
        val row = node(numberRowTag(second)).fetchSemanticsNode().config
        assertEquals(text("add.alreadyExists"), row.getOrNull(SemanticsProperties.StateDescription))
        assertNull(row.getOrNull(SemanticsProperties.ToggleableState))
        assertNull(row.getOrNull(SemanticsActions.OnClick))
        assertEquals(text("app.addParcel"), description(ADD_SAVE))
        save()
        assertClosed()
        assertEquals(ups, source.additions.single().trackingNumber)
    }

    /** One the server alone knows of: the others are added, and Add closes. */
    @Test
    fun aNumberTheServerHoldsAlreadyDoesNotStopTheOthers() {
        show { additionFailures = mapOf(ups to DeliveryApiError.DuplicateTracking(lamp.id)) }
        open()
        type("UPS $ups\nUPS $second")
        save()
        assertClosed()
        assertEquals(second, source.additions.single().trackingNumber)
    }

    @Test
    fun theDaysLimitSaysHowManyWereAddedAndWhichAndKeepsTheRest() {
        show {
            addedId = null
            additionFailures = mapOf(second to DeliveryApiError.AllowanceUsed())
        }
        open()
        type("$ups\n$second\n$plain")
        assertEquals(text("add.detect"), description(numberRowTag(plain))?.substringBefore(","))
        save()
        val limit = localizer.errorMessage(DeliveryApiError.AllowanceUsed())
        val told = text("add.several.stopped", mapOf("count" to 1, "total" to 3, "message" to limit))
        assertTrue(told, compose.onAllNodes(hasText(told, substring = true)).fetchSemanticsNodes().isNotEmpty())
        assertEquals("Nothing is asked for past the limit", listOf(ups), source.additions.map { it.trackingNumber })
        assertEquals(text("add.several.added"), value(numberRowTag(ups)))
        node(numberRowTag(second)).assertIsOn()
        node(numberRowTag(plain)).assertIsOn()
        assertEquals(text("link.bring.add.many", mapOf("count" to 2)), description(ADD_SAVE))

        // Tried again, no parcel is added twice.
        source.additionFailures = emptyMap()
        save()
        assertClosed()
        assertEquals(listOf(ups, second, plain), source.additions.map { it.trackingNumber })
        assertEquals(listOf("all" to DeliveryAnalytics.Outcome.Error, "some" to DeliveryAnalytics.Outcome.Success), countedTogether())
    }

    /** One number is refused: Add says which, it stays ticked, and a new try goes on with the others before it. */
    @Test
    fun aNumberRefusedIsNamedAndTriedLastTheNextTime() {
        val refusal = DeliveryApiError.Service("This is a placeholder, not a real tracking number")
        show {
            addedId = null
            errorLocalizer = localizer
            additionFailures = mapOf(ups to refusal)
        }
        open()
        type("UPS $ups\nUPS $second")
        save()
        val told = text(
            "add.several.refused", mapOf("number" to CarrierCatalog.format(ups, CarrierId.Ups), "message" to localizer.errorMessage(refusal)),
        )
        assertTrue(told, compose.onAllNodes(hasText(told, substring = true)).fetchSemanticsNodes().isNotEmpty())
        assertEquals(emptyList<String>(), source.additions.map { it.trackingNumber })
        node(numberRowTag(ups)).assertIsOn()

        save()
        val stopped = text("add.several.stopped", mapOf("count" to 1, "total" to 2, "message" to told))
        assertTrue(stopped, compose.onAllNodes(hasText(stopped, substring = true)).fetchSemanticsNodes().isNotEmpty())
        assertEquals(listOf(second), source.additions.map { it.trackingNumber })
        node(numberRowTag(ups)).assertIsOn()
    }

    /** The server alone knew them: Add stays, and TalkBack hears why nothing was added. */
    @Test
    fun talkBackHearsThatTheNumbersPickedAreAllFollowedAlready() {
        show { additionFailures = listOf(ups, second).associateWith { DeliveryApiError.DuplicateTracking(lamp.id) } }
        open()
        type("UPS $ups\nUPS $second")
        compose.assertAnnounced(text("add.several.held"), ADD_ANNOUNCEMENT) { node(ADD_SAVE).performClick() }
        settle()
        assertNotNull(deliveries.addition)
        node(ADD_SAVE).assertIsNotEnabled()
        for (number in listOf(ups, second)) assertEquals(text("add.alreadyExists"), value(numberRowTag(number)))
    }

    /** The order becomes the first parcel; the others stand beside it under its name, tried again as parcels of their own. */
    @Test
    fun anOrderTakesTheFirstOfSeveralNumbers() {
        val order = ParcelOrderFixtures.shoes
        show {
            addedId = null
            parcelOrdersClient.orders = listOf(order)
            additionFailures = mapOf(second to DeliveryApiError.InvalidResponse())
        }
        compose.runOnIdle { deliveries.addNumber(order) }
        settle()
        type("UPS $ups\nUPS $second")
        node(ADD_TITLE).assertTextEquals(text("order.addNumber"))
        save()
        node(ADD_TITLE).assertTextEquals(text("add.title"))
        source.additionFailures = emptyMap()
        save()
        assertClosed()
        assertEquals(listOf(ups to order.id, second to null), source.additions.map { it.trackingNumber to it.order })
        assertEquals(listOf(order.label, order.label), source.additions.map { it.label })
    }

    @Test
    fun theNumbersLeftOutStaySoThroughAWindowMadeAgain() {
        val recreation = Recreation(compose)
        show(recreation = recreation)
        open()
        type("UPS $ups\nUPS $second")
        tick(ups)
        recreation.recreate()
        settle()
        node(numberRowTag(ups)).assertIsOff()
        node(numberRowTag(second)).assertIsOn()
        assertEquals(1, source.actions.count { it == "add-several-shown" })
    }

    /** Whole or as its halves, never both, also through a window made again. */
    @Test
    fun aNumberPrintedInTwoHalvesIsAddedAsTheReaderSaysItIs() {
        val recreation = Recreation(compose)
        show(recreation = recreation) { addedId = null }
        open()
        val halves = listOf("384756102938", "384756102949")
        val whole = halves.joinToString("")
        type("Tracking number: ${halves.joinToString(" ")}")
        for (number in halves + whole) node(numberRowTag(number)).assertIsOff()
        node(ADD_SAVE).assertIsNotEnabled()
        halves.forEach(::tick)
        assertEquals(text("link.bring.add.many", mapOf("count" to 2)), description(ADD_SAVE))
        tick(whole)
        recreation.recreate()
        settle()
        node(numberRowTag(whole)).assertIsOn()
        for (number in halves) node(numberRowTag(number)).assertIsOff()
        save()
        assertEquals(listOf(whole), source.additions.map { CarrierCatalog.normalize(it.trackingNumber) })
    }

    /** The unlock sheet comes over Add, which keeps the numbers for after; "Not now" and Escape go back to them. */
    @Test
    fun aGuestWithSeveralNumbersIsOfferedToSignInOverAdd() {
        show(session = AuthenticationState.Welcome) { isGuest = true }
        open()
        type("UPS 1Z999AA10123456784\nUPS 1Z999AA10123456793")
        node(ADD_SIGN_IN).performClick()
        settle()
        assertEquals(UnlockReason.Several, source.unlock.reason)
        node(UNLOCK_WHAT).assertTextEquals("${text("unlock.several")} ${text("unlock.comes")}")
        assertNotNull(deliveries.addition)
        assertEquals(0, source.signIns)
        node(UNLOCK_LATER).performClick()
        settle()
        assertNull(source.unlock.reason)
        assertFalse(exists(UNLOCK_SHEET))
        assertTrue(exists(numberRowTag("1Z999AA10123456793")))
        assertEquals("UPS 1Z999AA10123456784\nUPS 1Z999AA10123456793", fieldText(ADD_TRACKING))
        // Escape closes the sheet over Add, and then Add.
        node(ADD_SIGN_IN).performClick()
        settle()
        press(KeyEvent.KEYCODE_ESCAPE)
        assertFalse(exists(UNLOCK_SHEET))
        assertNotNull(deliveries.addition)
        press(KeyEvent.KEYCODE_ESCAPE)
        assertClosed()
    }

    /** A guest's lookups spent for today: the error offers the unlock sheet, which says why; Add keeps the number. */
    @Test
    fun aGuestOutOfLookupsForTodayIsOfferedToSignIn() {
        show(session = AuthenticationState.Welcome) {
            isGuest = true
            failure = DeviceLookupsSpent()
        }
        open()
        type("1Z999AA10123456784")
        node(ADD_SAVE).performClick()
        settle()
        assertTrue(exists(ADD_ERROR))
        node(ADD_ERROR_SIGN_IN).assertTextEquals(text("arrival.signInTitle")).performClick()
        settle()
        assertEquals(UnlockReason.Daily, source.unlock.reason)
        node(UNLOCK_WHAT).assertTextEquals("${text("unlock.daily")} ${text("unlock.comes")}")
        assertNotNull(deliveries.addition)
        node(UNLOCK_LATER).performClick()
        settle()
        assertEquals("1Z999AA10123456784", fieldText(ADD_TRACKING))
        assertTrue(exists(ADD_ERROR_SIGN_IN))
    }

    @Test
    fun aGuestsOtherErrorsOfferNoSignIn() {
        show(session = AuthenticationState.Welcome) {
            isGuest = true
            failure = IllegalStateException("No connection")
        }
        open()
        type("1Z999AA10123456784")
        node(ADD_SAVE).performClick()
        settle()
        assertTrue(exists(ADD_ERROR))
        assertFalse(exists(ADD_ERROR_SIGN_IN))
    }

    @Test
    fun numbersHeldBackSayWhyOnceSettledAndAddWaits() {
        show(identities = guideIdentities)
        open()
        type("hello there")
        assertTrue(exists(ADD_NOT_FOUND))
        node(ADD_SAVE).assertIsNotEnabled()

        type("204 617")
        assertFalse(exists(ADD_PICKUP_CODE))
        leave()
        assertTrue(exists(ADD_PICKUP_CODE))
        node(ADD_SAVE).assertIsNotEnabled()

        type("RR123456785CH")
        leave()
        assertTrue(exists(ADD_PLACEHOLDER))
        node(ADD_SAVE).assertIsNotEnabled()

        type("402-9182736-4554637")
        leave()
        assertTrue(exists(ADD_ORDER))
        assertTrue(exists(ADD_AMAZON_ORDERS))
        assertTrue(exists(ADD_AMAZON_GUIDE))
        node(ADD_SAVE).assertIsNotEnabled()
    }

    /** As `onChange(of: spokenNotice)`: once the number settles, the note under the field is read out, title then words. */
    @Test
    fun theNoteUnderTheFieldIsReadOutOnceTheNumberSettles() {
        show()
        open()
        type("204 617")
        compose.assertAnnounced("${text("add.pickupCode.title")}\n${text("add.pickupCode.body")}", ADD_ANNOUNCEMENT) {
            node(ADD_NAME).performClick()
        }
        type("hello there")
        compose.assertAnnounced(text("add.notFound"), ADD_ANNOUNCEMENT) { node(ADD_NAME).performClick() }
        type("LX9999999B7DE")
        compose.assertAnnounced("${text("door.typo.check")}\n${text("door.typo.letter")}", ADD_ANNOUNCEMENT) {
            node(ADD_NAME).performClick()
        }
    }

    @Test
    fun aNoteIsNotReadOutBeforeTheNumberSettles() {
        show()
        open()
        type("204 617")
        settle()
        compose.assertNothingAnnounced(ADD_ANNOUNCEMENT)
    }

    /** As `onChange(of: errorMessage)`: what went wrong is read out as it appears. */
    @Test
    fun whatWentWrongIsReadOut() {
        show { failure = IllegalStateException("No connection") }
        open()
        type("1Z999AA10123456784")
        compose.assertAnnounced("No connection", ADD_ANNOUNCEMENT) { node(ADD_SAVE).performClick() }
        clipboard(null)
        compose.assertAnnounced(text("add.pasteFailed"), ADD_ANNOUNCEMENT) { node(ADD_PASTE).performClick() }
        settle()
        // Again: the same words, read out again.
        compose.assertAnnounced(text("add.pasteFailed"), ADD_ANNOUNCEMENT) { node(ADD_PASTE).performClick() }
    }

    /** As `onChange(of: spokenCarrierLine)`: once the check has answered, the carrier line is read out, without its action. */
    @Test
    fun theCarrierLineIsReadOutOnceTheCheckHasAnswered() {
        val number = "12345478901"
        show {
            detections[number] = CarrierDetectionResponse(number, carrier = CarrierId.Unknown, asked = listOf(CarrierId.GlsCh), lookupCountry = "CH")
        }
        open()
        type(number)
        compose.assertAnnounced("${text("add.detect")}, ${asked(text("add.line.none"), "CH")}", ADD_ANNOUNCEMENT) {
            node(ADD_NAME).performClick()
        }
    }

    /** What Add read is read out as the number settles, before its carrier: the number found in a text, or how many. */
    @Test
    fun whatAddReadIsReadOutBeforeTheCarrierLine() {
        show()
        open()
        type("Your parcel 1Z999AA10123456784 is on its way")
        val found = text("add.foundText", mapOf("number" to CarrierCatalog.format("1Z999AA10123456784", CarrierId.Ups)))
        compose.assertAnnounced("$found\nUPS, ${text("add.detectedCarrier")}", ADD_ANNOUNCEMENT) { node(ADD_NAME).performClick() }
        type("UPS 1Z999AA10123456784\nUPS 1Z999AA10123456793")
        compose.assertAnnounced(text("door.several.title.many", mapOf("count" to 2)), ADD_ANNOUNCEMENT) { node(ADD_NAME).performClick() }
    }

    /** What a shared text that opens Add brings is read out once Add is up, as VoiceOver reads it after the cover. */
    @Test
    fun whatASharedTextBringsIsReadOutOnceAddIsUp() {
        show()
        val found = text("add.foundText", mapOf("number" to CarrierCatalog.format("1Z999AA10123456784", CarrierId.Ups)))
        compose.mainClock.autoAdvance = false
        compose.runOnUiThread {
            deliveries.addSharedDrafts(listOf(SharedParcelDraft(trackingInput = "Your parcel 1Z999AA10123456784 is on its way")))
        }
        // Add up, it says nothing yet.
        repeat(30) { if (!exists(ADD_ANNOUNCEMENT)) compose.mainClock.advanceTimeByFrame() }
        compose.assertNothingAnnounced(ADD_ANNOUNCEMENT)
        compose.assertAnnounced("$found\nUPS, ${text("add.detectedCarrier")}", ADD_ANNOUNCEMENT)
        compose.mainClock.autoAdvance = true
    }

    /** Once Add has gone, TalkBack hears that the parcel was added, as the card comes into view without a word. */
    @Test
    fun talkBackHearsThatTheParcelWasAddedOnceAddHasGone() {
        show()
        open()
        type("1Z999AA10123456784")
        leave()
        compose.assertAnnounced(text("link.added")) { node(ADD_SAVE).performClick() }
        assertClosed()
    }

    /** Once the picker or the scanner has gone, TalkBack is back on what opened it: the carrier line, the scan button. */
    @Test
    fun talkBackGoesBackToWhatOpenedThePickerOrTheScanner() {
        val scanner = FakeLabelScanner()
        show(scanner = scanner)
        val view = talkBack()
        open()
        type("1Z999AA10123456784")
        node(ADD_CARRIER).performClick()
        settle()
        assertTrue(exists(ADD_PICKER))
        node(ADD_PICKER_CANCEL).performClick()
        settle()
        assertTrue(node(ADD_CARRIER).hasTalkBackFocus(view))
        scan()
        node(SCANNER_CANCEL).performClick()
        settle()
        assertFalse(exists(SCANNER))
        assertTrue(node(ADD_SCAN).hasTalkBackFocus(view))
    }

    /** Escape with the country's menu open closes the menu, as the back does, and leaves Add up. */
    @Test
    fun escapeWithAMenuOpenClosesTheMenuAndLeavesAddUp() {
        val number = "12345478901"
        show {
            detections[number] = CarrierDetectionResponse(number, carrier = CarrierId.Unknown, asked = listOf(CarrierId.GlsCh), lookupCountry = "CH")
        }
        open()
        type(number)
        leave()
        val action = node(ADD_CARRIER).fetchSemanticsNode().config[SemanticsActions.CustomActions].single()
        compose.runOnUiThread { action.action() }
        settle()
        assertTrue(exists(lookupCountryTag("CH")))
        press(KeyEvent.KEYCODE_ESCAPE)
        assertFalse(exists(lookupCountryTag("CH")))
        assertNotNull(deliveries.addition)
        assertTrue(exists(ADD_PARCEL))
        assertEquals(listOf(deviceCountry), source.detectedCountries)
    }

    /** Tab leaves the number's field of several lines for what follows, and Shift+Tab comes back to it, typing no tab. */
    @Test
    fun tabAndShiftTabLeaveTheNumbersFieldWithoutTypingATab() {
        show()
        open()
        type("1Z999AA10123456784")
        node(ADD_TRACKING).assertIsFocused()
        press(KeyEvent.KEYCODE_TAB)
        node(ADD_TRACKING).assertIsNotFocused()
        assertEquals("1Z999AA10123456784", fieldText(ADD_TRACKING))
        press(KeyEvent.KEYCODE_TAB, KeyEvent.META_SHIFT_ON or KeyEvent.META_SHIFT_LEFT_ON)
        node(ADD_TRACKING).assertIsFocused()
        assertEquals("1Z999AA10123456784", fieldText(ADD_TRACKING))
    }

    @Test
    fun aCheckDigitThatDoesNotAddUpOffersTheNumberItMayBeOrAddsItAsTyped() {
        show()
        open()
        type("LX9999999B7DE")
        leave()
        assertTrue(exists(ADD_TYPO))
        assertEquals(text("door.typo.suggest", mapOf("number" to "LX999999987DE")), description(ADD_SUGGESTION))
        node(ADD_SUGGESTION).performClick()
        settle()
        assertEquals("LX999999987DE", fieldText(ADD_TRACKING))
        assertFalse(exists(ADD_TYPO))

        type("LX9999999B7DE")
        leave()
        node(ADD_AS_TYPED).performClick()
        settle()
        assertClosed()
        assertEquals("LX9999999B7DE", source.additions.single().trackingNumber)
    }

    @Test
    fun anAmazonNumberWaitsForAmazonAndCanBeCheckedAgain() {
        val number = "FR4829173650"
        show()
        open()
        type(number)
        leave()
        // Amazon couldn't answer: ask again, with Amazon's orders and none of the account's note.
        assertTrue(exists(ADD_AMAZON_UNAVAILABLE))
        assertTrue(exists(ADD_AMAZON_ORDERS))
        assertFalse(exists(ADD_AMAZON_SHARE))
        node(ADD_SAVE).assertIsNotEnabled()
        // An Amazon number keeps its carrier.
        assertTrue(node(ADD_CARRIER).fetchSemanticsNode().config.getOrNull(SemanticsProperties.Disabled) != null)
        source.detections[number] = CarrierDetectionResponse(
            number, CarrierDetectionResponseAmazonShippingStatus.Available, carrier = CarrierId.AmazonShipping,
        )
        node(ADD_AMAZON_RETRY).performClick()
        settle()
        assertFalse(exists(ADD_AMAZON_UNAVAILABLE))
        node(ADD_HINT).assertTextEquals(text("add.amazonShippingConfirmed"))
        node(ADD_SAVE).assertIsEnabled()
    }

    /** B-ST20: Amazon's check gives the number as typed too, as the carriers' question does. */
    @Test
    fun anAmazonNumberIsCheckedAsTypedToo() {
        val number = "FR4829173650"
        show {
            detections[number] = CarrierDetectionResponse(number, CarrierDetectionResponseAmazonShippingStatus.Available, carrier = CarrierId.AmazonShipping)
        }
        open()
        type("FR 4829 173650")
        settle()
        assertEquals(number, source.detected.first())
        assertEquals("FR 4829 173650", source.detectedAsTyped.first())
        node(ADD_HINT).assertTextEquals(text("add.amazonShippingConfirmed"))
    }

    /** Why Add stays off, how to share the parcel from Amazon's app and Amazon's orders; no guide, whose ways these are, and no Add. */
    @Test
    fun anAmazonNumberOnlyAnAccountFollowsOffersItsOrdersAndNoAdd() {
        val number = "FR4829173650"
        show(identities = guideIdentities) { detections[number] = CarrierDetectionResponse(number, carrier = CarrierId.AmazonLogistics) }
        open()
        type(number)
        settle()
        node(ADD_HINT).assertTextEquals(text("add.amazonAccountOnly"))
        assertTrue(exists(ADD_AMAZON_ORDERS))
        node(ADD_AMAZON_SHARE).assertTextEquals(text("add.amazonShare"))
        assertFalse(exists(ADD_AMAZON_GUIDE))
        assertFalse(exists(ADD_AMAZON_UNAVAILABLE))
        node(ADD_SAVE).assertIsNotEnabled()
    }

    /** A placeholder shaped as Amazon's own is never asked about: its note says it isn't a real number, and Amazon's notes stay away. */
    @Test
    fun anAmazonPlaceholderIsNotAskedAbout() {
        show()
        open()
        type("TBA123456789014")
        leave()
        assertEquals(emptyList<String>(), source.detected)
        assertTrue(exists(ADD_PLACEHOLDER))
        assertFalse(exists(ADD_AMAZON_UNAVAILABLE))
        assertFalse(exists(ADD_AMAZON_SHARE))
        assertFalse(exists(ADD_AMAZON_ORDERS))
        node(ADD_SAVE).assertIsNotEnabled()
    }

    /** A server that serves no guides, as the bundled catalog says nothing of them: Amazon's orders alone. */
    @Test
    fun withoutTheServersGuidesAmazonsOrdersStandAlone() {
        val number = "FR4829173650"
        show { detections[number] = CarrierDetectionResponse(number, carrier = CarrierId.AmazonLogistics) }
        open()
        type("402-9182736-4554637")
        leave()
        assertTrue(exists(ADD_ORDER))
        assertTrue(exists(ADD_AMAZON_ORDERS))
        assertFalse(exists(ADD_AMAZON_GUIDE))
        assertFalse("An order number isn't a parcel Amazon's app shares", exists(ADD_AMAZON_SHARE))

        type(number)
        settle()
        assertTrue(exists(ADD_AMAZON_ORDERS))
        assertTrue(exists(ADD_AMAZON_SHARE))
        assertFalse(exists(ADD_AMAZON_GUIDE))
        node(ADD_SAVE).assertIsNotEnabled()
    }

    /**
     * A number only an Amazon account follows that a parcel in Peek holds already, here as the delivery number the server
     * lists for a parcel added by Amazon's share link, since archived: Add says the parcel is tracked already in place of
     * the account's note and ways, counted once for the number however often Add draws it again, and stays off; its
     * button opens that parcel, counted.
     */
    @Test
    fun anAmazonNumberAlreadyInPeekSaysSoAndOpensItsParcel() {
        val number = "FR9999999980"
        val shared = lamp.copy(
            id = UUID.fromString("00000000-0000-4000-8000-000000000702"), trackingNumber = "SYNTHSHARETOKEN0000000000000001",
            label = "Loose-leaf tea", carrier = CarrierId.AmazonOrder, archivedAt = DateParser.isoString(CAPTURED.minus(Duration.ofMinutes(30))),
            carrierData = CarrierData(deliveryCarrier = CarrierId.AmazonLogistics, deliveryTrackingNumber = number),
        )
        show(list = listOf(lamp, shared)) {
            shopImportFake.offer = ShopImportFixtures.offer()
            shopImportFake.served = mapOf("amazon" to FakeShop.SERVED)
            detections[number] = CarrierDetectionResponse(number, carrier = CarrierId.AmazonLogistics)
        }
        open()
        type(number)
        settle()
        node(ADD_EXISTING).assertTextEquals(text("add.alreadyExists"))
        node(ADD_EXISTING_OPEN).assertTextEquals(text("add.openExisting"))
        assertFalse(exists(ADD_HINT))
        assertFalse(exists(ADD_AMAZON_SHARE))
        assertFalse(exists(ADD_SHOP_IMPORT))
        assertFalse(exists(ADD_AMAZON_ORDERS))
        node(ADD_SAVE).assertIsNotEnabled()
        // Counted once for the number, however often Add draws it again.
        type("$number ")
        settle()
        assertEquals(listOf("add-existing-shown"), source.actions.filter { it == "add-existing-shown" })
        assertTrue(source.actions.none { it == "add-existing-open" || it == "shop-import-offer-shown" })

        node(ADD_EXISTING_OPEN).performClick()
        settle()
        assertClosed()
        assertEquals(shared.id, deliveries.navigator.navigation.shown)
        assertEquals(listOf("add-existing-open"), source.actions.filter { it == "add-existing-open" })
    }

    // Import from shops, offered for the shop a number belongs to

    /** The offer's counts, each with its shop and spot. */
    private fun offerCounted(): List<Triple<String, String?, String?>> =
        source.actions.indices.filter { source.actions[it].startsWith("shop-import-offer") }.map { Triple(source.actions[it], source.reasons[it], source.spots[it]) }

    /** Signed in where Import from shops offers [offer], Amazon's own [number] answered as one only the account tracks. */
    private fun showOffering(offer: ShopImportResponse? = ShopImportFixtures.offer(), session: AuthenticationState = reader, number: String = AMAZON_OWN) =
        show(session = session) {
            isGuest = session == AuthenticationState.Welcome
            shopImportFake.offer = offer
            shopImportFake.served = mapOf("amazon" to FakeShop.SERVED)
            detections[number] = CarrierDetectionResponse(number, carrier = CarrierId.AmazonLogistics)
        }

    @Test
    fun anAmazonNumberOnlyAnAccountFollowsOffersImportFromAmazonAsOneButton() {
        showOffering()
        open()
        type(AMAZON_OWN)
        settle()
        assertTrue(exists(ADD_SHOP_IMPORT))
        val row = node(ADD_SHOP_IMPORT).fetchSemanticsNode().config
        assertEquals(Role.Button, row.getOrNull(SemanticsProperties.Role))
        assertEquals(
            listOf(text("add.shopImport.title", mapOf("shop" to "Amazon")), text("add.shopImport.line")),
            row.getOrNull(SemanticsProperties.Text)?.map { it.text },
        )
        // After the share line, before Amazon's orders.
        assertTrue(bounds(ADD_AMAZON_SHARE).bottom <= bounds(ADD_SHOP_IMPORT).top)
        assertTrue(bounds(ADD_SHOP_IMPORT).bottom <= bounds(ADD_AMAZON_ORDERS).top)
        // Counted once for the number, however often Add draws it again.
        type("$AMAZON_OWN ")
        settle()
        assertEquals(listOf(Triple("shop-import-offer-shown", "amazon", "account")), offerCounted())
    }

    @Test
    fun theOfferClosesAddAndOpensTheShopsPageInSettings() {
        showOffering()
        open()
        type(AMAZON_OWN)
        settle()
        node(ADD_SHOP_IMPORT).performScrollTo().performClick()
        settle()
        assertEquals(Triple("shop-import-offer-open", "amazon", "account"), offerCounted().last())
        assertNull(deliveries.addition)
        assertTrue(deliveries.showingAccount)
        assertNull(deliveries.shopAsk)
        assertTrue(exists(SHOP_IMPORT_CONTINUE))
    }

    @Test
    fun anOrderNumberOffersImportFromItsShop() {
        showOffering(session = AuthenticationState.Welcome)
        open()
        type("402-9182736-4554637")
        leave()
        assertTrue(exists(ADD_ORDER))
        assertTrue(bounds(ADD_ORDER).bottom <= bounds(ADD_SHOP_IMPORT).top)
        assertTrue(bounds(ADD_SHOP_IMPORT).bottom <= bounds(ADD_AMAZON_ORDERS).top)
        assertEquals(listOf(Triple("shop-import-offer-shown", "amazon", "order")), offerCounted())
        node(ADD_SHOP_IMPORT).performScrollTo().performClick()
        settle()
        assertEquals(Triple("shop-import-offer-open", "amazon", "order"), offerCounted().last())
        assertTrue(exists(SHOP_IMPORT_CONTINUE))
    }

    @Test
    fun aShopImportFromShopsDoesntOfferHasNoOffer() {
        // Import from shops closed to the account.
        showOffering(offer = null)
        open()
        type(AMAZON_OWN)
        settle()
        assertTrue(exists(ADD_AMAZON_SHARE))
        assertFalse(exists(ADD_SHOP_IMPORT))
        type("402-9182736-4554637")
        leave()
        assertTrue(exists(ADD_ORDER))
        assertFalse(exists(ADD_SHOP_IMPORT))
        assertEquals(emptyList<Triple<String, String?, String?>>(), offerCounted())
    }

    @Test
    fun aShopWithNoSiteOpenOrAnotherShopHasNoOffer() {
        // Amazon's sites all paused, AliExpress open: neither is the shop asked for.
        showOffering(offer = ShopImportFixtures.offer(ShopImportFixtures.amazon(open = emptyList(), paused = listOf("amazon.fr")), ShopImportFixtures.aliExpress()))
        open()
        type(AMAZON_OWN)
        settle()
        assertTrue(exists(ADD_AMAZON_SHARE))
        assertFalse(exists(ADD_SHOP_IMPORT))
        type("402-9182736-4554637")
        leave()
        assertFalse(exists(ADD_SHOP_IMPORT))
        assertEquals(emptyList<Triple<String, String?, String?>>(), offerCounted())
    }

    @Test
    fun theDemoHasNoOffer() {
        showOffering(session = AuthenticationState.Demo)
        open()
        type("402-9182736-4554637")
        leave()
        assertTrue(exists(ADD_ORDER))
        assertFalse(exists(ADD_SHOP_IMPORT))
    }

    @Test
    fun aCarrierThatFollowsALinkAsksForASecureOne() {
        show()
        open()
        type("9999012345678")
        assertTrue(exists(ADD_TRACKING_URL))
        node(ADD_SAVE).assertIsNotEnabled()
        node(ADD_TRACKING_URL).performTextInput("http://trackandtrace.planzergroup.com/shared/abc")
        compose.waitForIdle()
        // Only a secure link.
        node(ADD_SAVE).assertIsNotEnabled()
        node(ADD_TRACKING_URL).performTextReplacement("https://trackandtrace.planzergroup.com/shared/abc?accessKey=xyz")
        compose.waitForIdle()
        node(ADD_SAVE).assertIsEnabled().performClick()
        settle()
        assertEquals(
            listOf(FakeDeliveries.AdditionRequest("9999012345678", "", CarrierId.Planzer, "https://trackandtrace.planzergroup.com/shared/abc?accessKey=xyz", null, null)),
            source.additions,
        )
    }

    /**
     * A required postcode starts from the last given, which a guest can forget: the field empties, and fills again from
     * what is left only once its carrier's details come up again.
     */
    @Test
    fun aRequiredPostcodeStartsFromTheLastGivenWhichAGuestCanForget() {
        val number = "12345478901"
        show {
            isGuest = true
            detections[number] = CarrierDetectionResponse(number, carrier = CarrierId.GlsCh)
            givenPostcodes = listOf(GivenPostcode(carrier = CarrierId.GlsCh, postcode = "3011"), GivenPostcode(carrier = CarrierId.GlsCh, postcode = "8000"))
        }
        open()
        type(number)
        leave()
        assertEquals("3011", fieldText(ADD_POSTCODE))
        node(ADD_FORGET_POSTCODE).performClick()
        settle()
        assertEquals("", fieldText(ADD_POSTCODE))
        assertEquals(listOf("3011"), source.forgottenPostcodes)
        assertFalse(exists(ADD_FORGET_POSTCODE))
        node(ADD_SAVE).assertIsNotEnabled()

        pick(PACKS, "Packs")
        node(ADD_CARRIER).performClick()
        settle()
        node(CARRIER_PICKER_AUTOMATIC).performClick()
        settle()
        assertEquals("8000", fieldText(ADD_POSTCODE))
        assertTrue(exists(ADD_FORGET_POSTCODE))
    }

    /** Add on [POSTNL], PostNL's by its shape, its postcode optional, with `given` the postcodes given before. */
    private fun showPostNL(guest: Boolean = false, given: List<GivenPostcode> = listOf(GivenPostcode(CarrierId.SpringGDS, "1234 AB", "NL"))) {
        show {
            isGuest = guest
            givenPostcodes = given
        }
        open()
        type(POSTNL)
        leave()
    }

    /** Automatic detection chosen again in the picker: PostNL, by the number's shape. */
    private fun backToPostNL() {
        node(ADD_CARRIER).performClick()
        settle()
        node(CARRIER_PICKER_AUTOMATIC).performClick()
        settle()
        assertEquals("PostNL, ${text("add.detectedCarrier")}, ${text("add.line.change")}", description(ADD_CARRIER))
    }

    /** As the web's sheet: the postcode filled in Packs' required field is only offered in PostNL's optional one. */
    @Test
    fun aPostcodeFilledForOneCarrierIsOnlyOfferedForAnothersOptionalFieldAndSentOnceUsed() {
        showPostNL()
        assertEquals("", fieldText(ADD_POSTCODE))
        pick(PACKS, "Packs")
        assertEquals("1234 AB", fieldText(ADD_POSTCODE))
        assertFalse(exists(ADD_USE_POSTCODE))

        backToPostNL()
        assertEquals("", fieldText(ADD_POSTCODE))
        node(ADD_USE_POSTCODE).assert(hasText(text("add.usePostcode", mapOf("postcode" to "1234 AB")))).performClick()
        settle()
        assertEquals("1234 AB", fieldText(ADD_POSTCODE))
        assertFalse(exists(ADD_USE_POSTCODE))
        node(ADD_SAVE).assertIsEnabled().performClick()
        settle()
        assertEquals(listOf(FakeDeliveries.AdditionRequest(POSTNL, "", CarrierId.SpringGDS, null, "1234 AB", null)), source.additions)
    }

    @Test
    fun aPostcodeOnlyOfferedIsNotSent() {
        showPostNL()
        pick(PACKS, "Packs")
        backToPostNL()
        assertTrue(exists(ADD_USE_POSTCODE))
        node(ADD_SAVE).assertIsEnabled().performClick()
        settle()
        assertEquals(listOf(FakeDeliveries.AdditionRequest(POSTNL, "", CarrierId.SpringGDS, null, "", null)), source.additions)
    }

    /** One typed for PostNL is neither shown nor sent for Packs, whose field starts from the one given; back, it is. */
    @Test
    fun aPostcodeTypedForOneCarrierIsNeitherShownNorSentForAnotherAndShowsAgainOnItsOwn() {
        showPostNL()
        node(ADD_POSTCODE).performTextInput("1011 CD")
        compose.waitForIdle()
        pick(PACKS, "Packs")
        assertEquals("1234 AB", fieldText(ADD_POSTCODE))
        node(ADD_POSTCODE).performTextReplacement("2000 EF")
        compose.waitForIdle()

        backToPostNL()
        assertEquals("1011 CD", fieldText(ADD_POSTCODE))
        assertFalse(exists(ADD_USE_POSTCODE))
        pick(PACKS, "Packs")
        assertEquals("2000 EF", fieldText(ADD_POSTCODE))
        node(ADD_SAVE).assertIsEnabled().performClick()
        settle()
        assertEquals(listOf(FakeDeliveries.AdditionRequest(POSTNL, "", PACKS, null, "2000 EF", null)), source.additions)
    }

    /** A guest's postcode forgotten in one carrier's field leaves the others' that held it, which start afresh. */
    @Test
    fun aPostcodeForgottenForOneCarrierLeavesEveryOther() {
        showPostNL(guest = true, given = listOf(GivenPostcode(CarrierId.SpringGDS, "1234 AB", "NL"), GivenPostcode(CarrierId.SpringGDS, "5678 CD", "NL")))
        pick(PACKS, "Packs")
        assertEquals("1234 AB", fieldText(ADD_POSTCODE))
        backToPostNL()
        node(ADD_USE_POSTCODE).performClick()
        settle()
        node(ADD_FORGET_POSTCODE).performClick()
        settle()
        assertEquals(listOf("1234 AB"), source.forgottenPostcodes)
        assertEquals("", fieldText(ADD_POSTCODE))
        assertFalse(exists(ADD_USE_POSTCODE))

        pick(PACKS, "Packs")
        assertEquals("5678 CD", fieldText(ADD_POSTCODE))
        assertTrue(exists(ADD_FORGET_POSTCODE))
    }

    /**
     * A guest's postcode forgotten empties every other field holding it, whether filled with it or typed with other
     * capitals and spaces, and each fills again from what is left as its carrier comes up. The field it was forgotten
     * in offers nothing until its carrier comes up again.
     */
    @Test
    fun aForgottenPostcodeEmptiesEveryFieldHoldingItFilledOrTypedWhichFillAgainFromWhatIsLeft() {
        showPostNL(guest = true, given = listOf(GivenPostcode(CarrierId.SpringGDS, "1234 AB", "NL"), GivenPostcode(CarrierId.SpringGDS, "5678 CD", "NL")))
        pick(PACKS, "Packs")
        assertEquals("1234 AB", fieldText(ADD_POSTCODE))
        pick(TRANSMISSION, "TransMission")
        node(ADD_POSTCODE).performTextReplacement("1234ab")
        compose.waitForIdle()
        assertEquals("1234AB", fieldText(ADD_POSTCODE))
        backToPostNL()
        node(ADD_USE_POSTCODE).performClick()
        settle()
        node(ADD_FORGET_POSTCODE).performClick()
        settle()
        assertEquals(listOf("1234 AB"), source.forgottenPostcodes)
        assertEquals("", fieldText(ADD_POSTCODE))
        assertFalse(exists(ADD_USE_POSTCODE))
        assertFalse(exists(ADD_FORGET_POSTCODE))

        pick(TRANSMISSION, "TransMission")
        assertEquals("5678 CD", fieldText(ADD_POSTCODE))
        pick(PACKS, "Packs")
        assertEquals("5678 CD", fieldText(ADD_POSTCODE))
        backToPostNL()
        assertEquals("", fieldText(ADD_POSTCODE))
        node(ADD_USE_POSTCODE).assert(hasText(text("add.usePostcode", mapOf("postcode" to "5678 CD"))))
    }

    /** `code` chosen in the menu beside the postcode field. */
    private fun chooseCountry(code: String) {
        node(ADD_COUNTRY).performClick()
        settle()
        node(postcodeCountryTag(code)).performScrollTo().performClick()
        settle()
    }

    /**
     * As the web's sheet: the country chosen beside one carrier's postcode is that carrier's, another's field starts on
     * its own, and each carrier's stays through the window made again, the process gone meanwhile, and goes with its
     * postcode.
     */
    @Test
    fun eachCarriersPostcodeCountryIsItsOwnAndStaysThroughTheWindowMadeAgain() {
        val recreation = Recreation(compose)
        show(recreation = recreation)
        open()
        type("76434219")
        pick(CarrierId.MondialRelay, "Mondial")
        chooseCountry("BE")
        assertEquals("Belgium", value(ADD_COUNTRY))
        // PostNL's field, for a 3S number, takes Belgium too, but starts on the phone's country.
        type(POSTNL)
        leave()
        assertEquals("Switzerland", value(ADD_COUNTRY))
        chooseCountry("AT")
        assertEquals("Austria", value(ADD_COUNTRY))

        recreation.recreate(parceled = true)
        compose.mainClock.autoAdvance = true
        settle()
        assertEquals("Austria", value(ADD_COUNTRY))
        type("76434219")
        pick(CarrierId.MondialRelay, "Mondial")
        assertEquals("Belgium", value(ADD_COUNTRY))
        node(ADD_POSTCODE).performTextInput("1000")
        compose.waitForIdle()
        node(ADD_SAVE).assertIsEnabled().performClick()
        settle()
        assertEquals(listOf(FakeDeliveries.AdditionRequest("76434219", "", CarrierId.MondialRelay, null, "1000", "BE")), source.additions)
    }

    /** Each carrier's postcode stays through the window made again, the process gone meanwhile. */
    @Test
    fun eachCarriersPostcodeStaysThroughTheWindowMadeAgain() {
        val recreation = Recreation(compose)
        show(recreation = recreation)
        open()
        type(POSTNL)
        leave()
        node(ADD_POSTCODE).performTextInput("1011 CD")
        compose.waitForIdle()
        pick(PACKS, "Packs")
        node(ADD_POSTCODE).performTextInput("2000 EF")
        compose.waitForIdle()

        recreation.recreate(parceled = true)
        compose.mainClock.autoAdvance = true
        settle()
        assertEquals("2000 EF", fieldText(ADD_POSTCODE))
        backToPostNL()
        assertEquals("1011 CD", fieldText(ADD_POSTCODE))
    }

    @Test
    fun aPostcodeFromAnotherCountryIsSentWithIt() {
        show()
        open()
        type("76434219")
        node(ADD_CARRIER).performClick()
        settle()
        // A plain sheet with one detent, with no drag indicator on a phone either (B-G13).
        assertTrue(compose.onAllNodesWithTag(SHEET_GRABBER, useUnmergedTree = true).fetchSemanticsNodes().isEmpty())
        node(CARRIER_PICKER_SEARCH).performTextInput("Mondial")
        compose.waitForIdle()
        compose.onAllNodesWithTag(carrierPickerRowTag(CarrierId.MondialRelay)).onFirst().performClick()
        settle()
        assertEquals("Switzerland", value(ADD_COUNTRY))
        // A drop-down list, as the iPhone's pop-up button (B-AX10).
        assertEquals(Role.DropdownList, node(ADD_COUNTRY).fetchSemanticsNode().config.getOrNull(SemanticsProperties.Role))
        node(ADD_COUNTRY).performClick()
        settle()
        node(postcodeCountryTag("BE")).performClick()
        settle()
        assertEquals("Belgium", value(ADD_COUNTRY))
        node(ADD_POSTCODE).performTextInput("1000")
        compose.waitForIdle()
        node(ADD_SAVE).assertIsEnabled().performClick()
        settle()
        assertEquals(listOf(FakeDeliveries.AdditionRequest("76434219", "", CarrierId.MondialRelay, null, "1000", "BE")), source.additions)
    }

    @Test
    fun theNameTakesEightyCharacters() {
        show()
        open()
        node(ADD_NAME).performTextInput("a".repeat(90))
        compose.waitForIdle()
        assertEquals("a".repeat(80), fieldText(ADD_NAME))
    }

    @Test
    fun whileItSavesNothingClosesAddAndOnceSavedItGoesDownSayingSo() {
        val adding = CompletableDeferred<Unit>()
        show { this.adding = adding }
        open()
        type("1Z999AA10123456784")
        node(ADD_SAVE).performClick()
        settle()
        assertEquals(text("add.adding"), description(ADD_SAVE))
        node(ADD_SAVE).assertIsNotEnabled()
        node(ADD_CLOSE).assertIsNotEnabled()
        back()
        press(KeyEvent.KEYCODE_ESCAPE)
        assertNotNull(deliveries.addition)

        compose.mainClock.autoAdvance = false
        adding.complete(Unit)
        var frames = 0
        while (deliveries.addition != null && frames++ < 60) compose.mainClock.advanceTimeBy(16)
        assertNull(deliveries.addition)
        compose.mainClock.advanceTimeBy(100)
        // On its way down, it still says so.
        assertEquals(text("add.adding"), description(ADD_SAVE, unmerged = true))
        compose.mainClock.autoAdvance = true
        settle()
        assertClosed()
    }

    @Test
    fun aFailedSaveSaysWhyUntilTheNumberChanges() {
        show { failure = IllegalStateException("No connection") }
        open()
        type("1Z999AA10123456784")
        node(ADD_SAVE).performClick()
        settle()
        assertTrue(exists(ADD_ERROR))
        compose.onNode(hasText("No connection")).assertExists()
        assertFalse(exists(ADD_OPEN_EXISTING))
        node(ADD_SAVE).assertIsEnabled()
        type("1Z999AA1012345678")
        settle()
        assertFalse(exists(ADD_ERROR))
    }

    /** On a small phone the form is taller than its room: it scrolls to what stopped the save, whole above the button. */
    @Test
    @Config(qualifiers = "w320dp-h568dp-xhdpi")
    fun onASmallPhoneWhatStoppedTheSaveComesIntoView() {
        show(fontScale = 1.3f, reduceMotion = false) {
            failure = IllegalStateException("Peek can't reach the tracking service. Check your internet connection and try again.")
        }
        open()
        type("1Z999AA10123456784")
        node(ADD_SAVE).performClick()
        settle()
        val (told, button) = bounds(ADD_ERROR) to bounds(ADD_SAVE)
        assertTrue("$told under $button", told.bottom <= button.top)
    }

    @Test
    fun theButtonsWordsSwapAtOnceOnTheTapAndCrossOnlyWhereAnErrorComesOrGoesWithThem() {
        show(reduceMotion = false) {
            adding = CompletableDeferred()
            failure = IllegalStateException("No connection")
        }
        open()
        type("1Z999AA10123456784")
        val words = text("app.addParcel")
        val adding = text("add.adding")
        fun shows(text: String) = compose.onAllNodes(hasText(text) and hasAnyAncestor(hasTestTag(ADD_SAVE)), useUnmergedTree = true).fetchSemanticsNodes().isNotEmpty()

        // The tap, with no error before: "Adding…" in the next frame, nothing of "Add parcel" left fading.
        compose.mainClock.autoAdvance = false
        node(ADD_SAVE).performClick()
        compose.mainClock.advanceTimeBy(32)
        assertTrue(shows(adding))
        assertFalse(shows(words))

        // The failure comes with the words back: they cross over the snappy 0.3 s.
        source.adding?.complete(Unit)
        compose.mainClock.advanceTimeBy(100)
        assertTrue(exists(ADD_ERROR))
        assertTrue(shows(words))
        assertTrue(shows(adding))
        compose.mainClock.advanceTimeBy(1_000)
        assertFalse(shows(adding))

        // Trying again clears the error with them: they cross again.
        source.adding = CompletableDeferred()
        node(ADD_SAVE).performClick()
        compose.mainClock.advanceTimeBy(100)
        assertTrue(shows(words))
        assertTrue(shows(adding))
        compose.mainClock.advanceTimeBy(1_000)
        assertFalse(shows(words))
        compose.mainClock.autoAdvance = true
    }

    @Test
    fun aNumberInTheBoxAlreadyOpensTheExistingParcel() {
        show { failure = DeliveryApiError.DuplicateTracking(lamp.id) }
        open()
        type("1Z999AA10123456784")
        node(ADD_SAVE).performClick()
        settle()
        node(ADD_OPEN_EXISTING).performClick()
        settle()
        assertClosed()
        assertEquals(lamp.id, deliveries.navigator.navigation.shown)
    }

    @Test
    fun pasteFillsTheFieldFromTheClipboardOrSaysNothingCame() {
        show()
        open()
        clipboard(null)
        node(ADD_PASTE).performClick()
        settle()
        compose.onNode(hasText(text("add.pasteFailed"))).assertExists()
        clipboard("  Your parcel 1Z999AA10123456784 is on its way\n")
        node(ADD_PASTE).performClick()
        settle()
        assertFalse(exists(ADD_ERROR))
        assertEquals("Your parcel 1Z999AA10123456784 is on its way", fieldText(ADD_TRACKING))
        assertTrue(exists(ADD_FOUND))
        node(ADD_TRACKING).assertIsFocused()
        assertEquals(listOf("parcel-paste", "parcel-paste"), source.actions.filter { it == "parcel-paste" })
    }

    @Test
    fun aLongPressSelectsTheFoundNumberWhichTalkBackStillReadsAsFound() {
        show()
        open()
        type("Your parcel 1Z999AA10123456784 is on its way")
        settle()
        assertEquals(text("add.foundText", mapOf("number" to "1Z999AA10123456784")), description(ADD_FOUND))
        val popups = compose.onAllNodes(isPopup()).fetchSemanticsNodes().size
        // Over the number, right of its barcode.
        node(ADD_FOUND).performTouchInput { longClick(percentOffset(0.75f, 0.5f)) }
        compose.waitForIdle()
        // The selection's two handles.
        assertEquals(popups + 2, compose.onAllNodes(isPopup()).fetchSemanticsNodes().size)
        assertEquals(text("add.foundText", mapOf("number" to "1Z999AA10123456784")), description(ADD_FOUND))
    }

    @Test
    fun theEmptyListsPasteOpensAddWithTheClipboardUncountedAndItsAddOpensItEmpty() {
        show(list = emptyList())
        clipboard("1Z999AA10123456784")
        node(EMPTY_PASTE).performClick()
        settle()
        assertEquals("1Z999AA10123456784", fieldText(ADD_TRACKING))
        assertEquals("UPS, ${text("add.detectedCarrier")}, ${text("add.line.change")}", description(ADD_CARRIER))
        // Only Add's own Paste and the welcome's count.
        assertEquals(emptyList<String>(), source.actions.filter { it == "parcel-paste" })
        node(ADD_CLOSE).performClick()
        settle()
        node(EMPTY_ADD).performClick()
        settle()
        assertEquals("", fieldText(ADD_TRACKING))
    }

    @Test
    fun textDroppedOnTheListOpensAddWithItAndTextWithoutANumberIsTurnedAway() {
        show()
        var taken = true
        compose.runOnUiThread { taken = deliveries.addDropped(listOf("hello there")) }
        assertFalse(taken)
        assertNull(deliveries.addition)
        compose.runOnUiThread { taken = deliveries.addDropped(listOf("UPS 1Z999AA10123456784", "UPS 1Z999AA10123456784")) }
        settle()
        assertTrue(taken)
        assertEquals("UPS 1Z999AA10123456784", fieldText(ADD_TRACKING))
        // While Add is up, the list under it takes no drop.
        compose.runOnUiThread { taken = deliveries.addDropped(listOf("UPS 1Z999AA10123456793")) }
        settle()
        assertFalse(taken)
        assertEquals("UPS 1Z999AA10123456784", fieldText(ADD_TRACKING))
    }

    /** `DroppedText` tries a URL first, then a string: an item's link before its text, whatever the link's scheme. */
    @Test
    fun aDropTakesEachItemsLinkBeforeItsTextWhateverItsScheme() {
        val clip = ClipData.newPlainText("", "UPS 1Z999AA10123456784")
        clip.addItem(ClipData.Item(Uri.parse("ftp://example.com/1Z999AA10123456793")))
        clip.addItem(ClipData.Item("Track your parcel", null, Uri.parse("https://example.com/track/1Z999AA10123456784")))
        assertEquals(
            listOf("UPS 1Z999AA10123456784", "ftp://example.com/1Z999AA10123456793", "https://example.com/track/1Z999AA10123456784"),
            droppedTexts(clip),
        )
    }

    /** What `DroppedText` imports: text of any kind, and links; an image or a document isn't taken. */
    @Test
    fun onlyTextAndLinksAreTakenWhereADragStarts() {
        assertTrue(takesDrop(setOf(ClipDescription.MIMETYPE_TEXT_PLAIN)))
        assertTrue(takesDrop(setOf(ClipDescription.MIMETYPE_TEXT_HTML)))
        assertTrue(takesDrop(setOf(ClipDescription.MIMETYPE_TEXT_URILIST)))
        assertTrue(takesDrop(setOf("image/png", ClipDescription.MIMETYPE_TEXT_PLAIN)))
        assertFalse(takesDrop(setOf("image/png")))
        assertFalse(takesDrop(setOf("application/pdf")))
        assertFalse(takesDrop(emptySet()))
    }

    /**
     * A drag from another app dropped on the node tagged `tag`, as the window's drag events bring it: it starts, moves
     * over the node's middle, drops there and ends.
     */
    private fun drop(tag: String, clip: ClipData) {
        val center = node(tag).fetchSemanticsNode().boundsInRoot.center
        val root = (compose.onRoot().fetchSemanticsNode().root as ViewRootForTest).view
        fun event(action: Int) = DragEventBuilder.newBuilder().setAction(action).setX(center.x).setY(center.y)
            .setClipDescription(clip.description).setClipData(if (action == DragEvent.ACTION_DROP) clip else null).build()
        compose.runOnUiThread {
            for (action in listOf(DragEvent.ACTION_DRAG_STARTED, DragEvent.ACTION_DRAG_LOCATION, DragEvent.ACTION_DROP, DragEvent.ACTION_DRAG_ENDED)) {
                root.dispatchDragEvent(event(action))
            }
        }
        settle()
    }

    /**
     * The two `.dropDestination`s, the list (its empty state included) and the + button: a link dropped on either opens
     * Add with its address; an image never starts there.
     */
    @Test
    fun aLinkDroppedOnTheEmptyListOrOnThePlusOpensAddWithItsAddress() {
        show(list = emptyList())
        val link = ClipData(
            "", arrayOf(ClipDescription.MIMETYPE_TEXT_URILIST, ClipDescription.MIMETYPE_TEXT_PLAIN),
            ClipData.Item("Track your parcel", null, Uri.parse("https://example.com/track/1Z999AA10123456784")),
        )
        drop(EMPTY_ADD, link)
        assertEquals("https://example.com/track/1Z999AA10123456784", fieldText(ADD_TRACKING))
        node(ADD_CLOSE).performClick()
        settle()
        assertNull(deliveries.addition)

        drop(ADD_BUTTON, link)
        assertEquals("https://example.com/track/1Z999AA10123456784", fieldText(ADD_TRACKING))
        node(ADD_CLOSE).performClick()
        settle()

        drop(ADD_BUTTON, ClipData("", arrayOf("image/png"), ClipData.Item(Uri.parse("content://example.provider/1Z999AA10123456784"))))
        assertNull(deliveries.addition)
    }

    @Test
    fun escapeLeavesAnActiveCompositionToTheKeyboard() {
        show()
        open()
        node(ADD_NAME).performClick()
        val view = (node(ADD_NAME).fetchSemanticsNode().root as ViewRootForTest).view
        compose.runOnIdle { checkNotNull(view.onCreateInputConnection(EditorInfo())).setComposingText("かな", 1) }
        settle()
        press(KeyEvent.KEYCODE_ESCAPE)
        assertNotNull(deliveries.addition)
    }

    @Test
    fun ctrlNOpensAddAndEscapeClosesIt() {
        show()
        press(KeyEvent.KEYCODE_N, KeyEvent.META_CTRL_ON or KeyEvent.META_CTRL_LEFT_ON)
        assertNotNull(deliveries.addition)
        press(KeyEvent.KEYCODE_ESCAPE)
        assertClosed()
        open()
        back()
        assertClosed()
    }

    @Test
    fun theFieldsOpenTheirKeyboardsAndNextAndDoneMoveOn() {
        show()
        open()
        assertTextWithoutSuggestions(compose.editorInfo(), EditorInfo.IME_ACTION_NEXT, InputType.TYPE_TEXT_VARIATION_NORMAL)
        type("1Z999AA10123456784")
        press(KeyEvent.KEYCODE_ENTER)
        node(ADD_NAME).assertIsFocused()
        assertEquals(EditorInfo.IME_ACTION_DONE, compose.editorInfo().imeOptions and EditorInfo.IME_MASK_ACTION)
        assertTrue(compose.editorInfo().inputType and InputType.TYPE_TEXT_FLAG_CAP_SENTENCES != 0)
        press(KeyEvent.KEYCODE_ENTER)
        assertClosed()
        assertEquals(1, source.additions.size)
    }

    @Test
    fun theFocusStaysThroughAWindowMadeAgainOnceStopped() {
        // A foldable closed shuts its inner screen, which stops the window, before making it again on the outer one.
        val recreation = Recreation(compose)
        show(recreation = recreation)
        open()
        type("1Z999AA1012345")
        settle()
        recreation.recreate(inTheBackground = true)
        settle()
        node(ADD_TRACKING).assertIsFocused()
        assertEquals("1Z999AA1012345", fieldText(ADD_TRACKING))
    }

    @Test
    fun whatWasTypedTheFocusAndThePickerStayThroughTheWindowMadeAgain() {
        val recreation = Recreation(compose)
        show(recreation = recreation)
        open()
        type("1Z999AA1012345")
        settle()
        recreation.recreate()
        settle()
        node(ADD_TRACKING).assertIsFocused()
        assertEquals("1Z999AA1012345", fieldText(ADD_TRACKING))
        node(ADD_TRACKING).performTextInput("6784")
        node(ADD_CARRIER).performClick()
        settle()
        recreation.recreate()
        settle()
        node(ADD_PICKER).assertExists()
        node(ADD_PICKER_CANCEL).performClick()
        settle()
        assertEquals("1Z999AA10123456784", fieldText(ADD_TRACKING))
        assertEquals("UPS, ${text("add.detectedCarrier")}, ${text("add.line.change")}", description(ADD_CARRIER))
    }

    @Test
    fun theChecksAnswerAndAForgottenSuggestionStayThroughTheWindowMadeAgainWithNothingAskedTwice() {
        val number = "12345478901"
        val recreation = Recreation(compose)
        val ticking = FeelingView(compose.activity)
        show(recreation = recreation, ticking = ticking) {
            isGuest = true
            detections[number] = CarrierDetectionResponse(number, carrier = CarrierId.GlsCh, asked = listOf(CarrierId.GlsCh, CarrierId.GlsDe))
            givenPostcodes = listOf(GivenPostcode(carrier = CarrierId.GlsCh, postcode = "3011"))
        }
        open()
        type(number)
        leave()
        assertEquals("GLS Switzerland, ${text("add.line.found")}, ${text("add.line.change")}", description(ADD_CARRIER))
        node(ADD_FORGET_POSTCODE).performClick()
        settle()
        assertEquals(listOf(hapticFeedbackConstant(SensoryFeedback.Selection)), ticking.played)

        recreation.recreate()
        compose.mainClock.autoAdvance = true
        settle()
        assertEquals(listOf(number), source.detected)
        assertEquals("GLS Switzerland, ${text("add.line.found")}, ${text("add.line.change")}", description(ADD_CARRIER))
        // The suggestion forgotten stays so: not filled in again.
        assertEquals("", fieldText(ADD_POSTCODE))
        assertFalse(exists(ADD_FORGET_POSTCODE))
        assertEquals(listOf("3011"), source.forgottenPostcodes)
        // No second tick.
        assertEquals(listOf(hapticFeedbackConstant(SensoryFeedback.Selection)), ticking.played)
    }

    @Test
    fun anAmazonCheckStaysThroughTheWindowMadeAgainWithNothingAskedTwice() {
        val number = "FR4829173650"
        val recreation = Recreation(compose)
        show(recreation = recreation) {
            detections[number] = CarrierDetectionResponse(number, CarrierDetectionResponseAmazonShippingStatus.Available, carrier = CarrierId.AmazonShipping)
        }
        open()
        type(number)
        leave()
        node(ADD_HINT).assertTextEquals(text("add.amazonShippingConfirmed"))
        val asked = source.detected.toList()
        // Offline now: a second check would find Amazon unavailable.
        source.detections.remove(number)
        recreation.recreate()
        compose.mainClock.autoAdvance = true
        settle()
        assertEquals(asked, source.detected)
        node(ADD_HINT).assertTextEquals(text("add.amazonShippingConfirmed"))
        node(ADD_SAVE).assertIsEnabled()
    }

    /**
     * As VoiceOver reads a field's placeholder after its name: TalkBack reads the empty tracking and name fields by their
     * names and placeholders, and by their names alone once they have words.
     */
    @Test
    fun anEmptyFieldIsReadByItsNameThenItsPlaceholder() {
        show()
        open()
        assertEquals("${text("add.tracking")}, ${text("add.trackingPlaceholder")}", description(ADD_TRACKING))
        assertEquals("${text("design.parcelTitle")}, ${text("add.contentsPlaceholder")}", description(ADD_NAME))
        type("1Z999AA10123456784")
        assertEquals(text("add.tracking"), description(ADD_TRACKING))
        node(ADD_NAME).performTextReplacement("Lamp")
        compose.waitForIdle()
        assertEquals(text("design.parcelTitle"), description(ADD_NAME))
    }

    /**
     * At the accessibility sizes the empty tracking field draws its placeholder on two lines at most, cut short, as the
     * iPhone draws it in the field's place: in a narrow window, where it would take four, the field stays as tall as
     * with two lines typed.
     */
    @Test
    @Config(qualifiers = "w240dp-h640dp-xhdpi")
    fun atTheAccessibilitySizesThePlaceholderTakesTwoLinesAtMost() {
        show(fontScale = 2f)
        open()
        val empty = node(ADD_TRACKING).getUnclippedBoundsInRoot().height
        type("A\nB")
        val two = node(ADD_TRACKING).getUnclippedBoundsInRoot().height
        type("A\nB\nC")
        val three = node(ADD_TRACKING).getUnclippedBoundsInRoot().height
        assertTrue("A third line makes it taller: $two, then $three", three > two)
        assertEquals(two.value, empty.value, 1f)
    }

    @Test
    @Config(qualifiers = "w320dp-h568dp-xhdpi")
    fun atTheAccessibilitySizesOptionalStandsUnderTheTrackingLabelOnOneLine() {
        show(fontScale = 2f)
        open()
        val results = mutableListOf<TextLayoutResult>()
        compose.onNodeWithTag(ADD_TRACKING_OPTIONAL, useUnmergedTree = true).performSemanticsAction(SemanticsActions.GetTextLayoutResult) { it(results) }
        assertEquals(1, results.single().lineCount)
    }

    @Test
    fun atTheAccessibilitySizesTheTitleScrollsWithTheForm() {
        show(fontScale = 2f)
        open()
        compose.onNode(hasTestTag(ADD_TITLE) and hasAnyAncestor(hasScrollAction())).assertExists()
        // The carrier line's words have it to themselves, the way to change them under.
        type("1Z999AA10123456784")
        val line = node(ADD_CARRIER).getUnclippedBoundsInRoot()
        assertTrue("${line.height}", line.height.value > 60f)
    }

    /**
     * As `addButton`: at the largest text its words take two lines rather than one made smaller, and the button grows
     * around them (headline at accessibility 2's 33 points).
     */
    @Test
    @Config(qualifiers = "w240dp-h640dp-xhdpi")
    fun atTheAccessibilitySizesAddsWordsTakeTwoLines() {
        show(fontScale = 2f)
        open()
        type("UPS 1Z999AA10123456784\nUPS 1Z999AA10123456793")
        assertEquals(text("link.bring.add.many", mapOf("count" to 2)), description(ADD_SAVE))
        val button = node(ADD_SAVE).getUnclippedBoundsInRoot()
        assertTrue("${button.height}", button.height > 33.dp * 2)
    }

    @Test
    fun underReduceMotionRowsAndValuesComeAtOnce() {
        show(reduceMotion = true)
        open()
        val before = node(ADD_NAME).getUnclippedBoundsInRoot().top
        compose.mainClock.autoAdvance = false
        node(ADD_TRACKING).performTextReplacement("1Z999AA10123456784")
        // The edit's news reaches Add before the clock moves, as it does before the phone's next frame.
        compose.waitForIdle()
        compose.mainClock.advanceTimeBy(32)
        val now = node(ADD_NAME).getUnclippedBoundsInRoot().top
        compose.mainClock.advanceTimeBy(1_000)
        val after = node(ADD_NAME).getUnclippedBoundsInRoot().top
        assertTrue("$before $after", after > before)
        assertEquals(after.value, now.value, 0.5f)
        compose.mainClock.autoAdvance = true
    }

    @Test
    fun theFeedbackRisesOnTheSnappySpringAndTheButtonEasesIn() {
        // A guest's button waits for a number: an account's is on from the start, to keep an order by its name.
        show(reduceMotion = false, session = AuthenticationState.Welcome)
        open()
        val before = node(ADD_NAME).getUnclippedBoundsInRoot().top
        val dim = buttonShade()
        compose.mainClock.autoAdvance = false
        node(ADD_TRACKING).performTextReplacement("1Z999AA10123456784")
        // The edit's news reaches Add before the clock moves, as it does before the phone's next frame.
        compose.waitForIdle()
        compose.mainClock.advanceTimeBy(80)
        val moving = node(ADD_NAME).getUnclippedBoundsInRoot().top
        val easing = buttonShade()
        compose.mainClock.advanceTimeBy(1_000)
        val after = node(ADD_NAME).getUnclippedBoundsInRoot().top
        val full = buttonShade()
        compose.mainClock.autoAdvance = true
        assertTrue("$before $moving $after", moving > before && moving < after)
        // The accent fills in: darker as Add can add.
        assertTrue("$dim $easing $full", easing < dim && easing > full)
        assertEquals(full, buttonShade(), 0.01f)

        // The line comes on `.snappy(duration: 0.28)`, the details a carrier needs on `.snappy(duration: 0.3)`.
        type("")
        settle()
        assertOpensOnSnappy(0.28, heights(ADD_FEEDBACK) { node(ADD_TRACKING).performTextReplacement("9999012345678") })
        type("")
        settle()
        assertOpensOnSnappy(0.3, heights(ADD_DETAILS) { node(ADD_TRACKING).performTextReplacement("9999012345678") })
    }

    @Test
    fun whatAPasteBringsMovesOnItsSpringAndWhatComesAfterOnTheFormsOwn() {
        val number = "12345478901"
        show(reduceMotion = false) {
            detections[number] = CarrierDetectionResponse(number, carrier = CarrierId.GlsCh, asked = listOf(CarrierId.GlsCh, CarrierId.GlsDe))
            detecting = CompletableDeferred()
        }
        open()
        clipboard(number)
        // A paste: `withAnimation(.snappy(duration: 0.34))`.
        assertOpensOnSnappy(0.34, heights(ADD_FEEDBACK) { node(ADD_PASTE).performClick() })
        assertTrue(exists(ADD_CHECKING))
        // The check's answer, later: the requirements' own `.snappy(duration: 0.3)`.
        assertOpensOnSnappy(0.3, heights(ADD_DETAILS) { source.detecting?.complete(Unit) })
    }

    /** How light Add's button is in its middle, 0 black to 3 white. */
    private fun buttonShade(): Float {
        compose.waitForIdle()
        val image = node(ADD_SAVE).captureToImage().toPixelMap()
        val pixel = image[image.width / 6, image.height / 2]
        return pixel.red + pixel.green + pixel.blue
    }

    /**
     * TalkBack starts at the title, the keyboard on the field: in a form nothing else takes TalkBack's focus, and with the
     * keyboard coming up it went back to the key it was last on.
     */
    @Test
    @Config(qualifiers = "w1032dp-h1376dp-xhdpi")
    fun talkBackStartsAtTheTitleOfTheForm() {
        show()
        val view = talkBack()
        open()
        assertTrue(deliveries.sheetsAsForms)
        assertTrue(node(ADD_TITLE).hasTalkBackFocus(view))
        node(ADD_TRACKING).assertIsFocused()
    }

    @Test
    fun talkBackStartsAtTheTitleOverTheWholeScreen() {
        show()
        val view = talkBack()
        open()
        assertTrue(node(ADD_TITLE).hasTalkBackFocus(view))
        node(ADD_TRACKING).assertIsFocused()
    }

    @Test
    @Config(qualifiers = "w1032dp-h1376dp-xhdpi")
    fun sideBySideAddIsAFormInTheWindowsMiddle() {
        show()
        assertTrue(deliveries.sheetsAsForms)
        open()
        assertFalse(exists(COVER_PANEL))
        val panel = node(SHEET_PANEL).getUnclippedBoundsInRoot()
        assertEquals(580f, panel.width.value, 1f)
        node(ADD_TRACKING).assertIsFocused()
        // The window stacking meanwhile, Add stays a form, while it is up and on its way down.
        fun stack(): Boolean {
            var forms = false
            compose.runOnUiThread {
                deliveries.arrangement = DeliveriesArrangement.Stacked
                deliveries.settleSheets()
                forms = deliveries.sheetsAsForms
            }
            return forms
        }
        assertTrue(stack())
        compose.mainClock.autoAdvance = false
        node(ADD_CLOSE).performClick()
        compose.mainClock.advanceTimeBy(100)
        assertNull(deliveries.addition)
        assertTrue(exists(SHEET_PANEL))
        assertTrue(stack())
        compose.mainClock.autoAdvance = true
        settle()
        assertClosed()
    }

    @Test
    fun savingLeavesTheNumberAsItStandsWithNothingCheckedUnderTheSpinner() {
        val number = "12345478901"
        show {
            detections[number] = CarrierDetectionResponse(number, carrier = CarrierId.GlsCh, asked = listOf(CarrierId.GlsCh, CarrierId.GlsDe))
            adding = CompletableDeferred()
        }
        open()
        type(number)
        node(ADD_TRACKING).assertIsFocused()
        node(ADD_SAVE).assertIsEnabled().performClick()
        settle()
        assertEquals(text("add.adding"), description(ADD_SAVE))
        // The field left to save settles nothing: no check, no "Checking…".
        assertEquals(emptyList<String>(), source.detected)
        assertFalse(exists(ADD_CHECKING))
        assertEquals("${text("add.detect")}, ${text("add.line.change")}", description(ADD_CARRIER))
    }

    @Test
    fun whileItSavesTheFormIsStillReadItsControlsOff() {
        show { adding = CompletableDeferred() }
        open()
        type("1Z999AA10123456784")
        node(ADD_SAVE).performClick()
        settle()
        node(ADD_TRACKING).assertIsNotEnabled()
        node(ADD_NAME).assertIsNotEnabled()
        node(ADD_PASTE).assertIsNotEnabled()
        node(ADD_CARRIER).assertIsNotEnabled()
        assertEquals("UPS, ${text("add.detectedCarrier")}, ${text("add.line.change")}", description(ADD_CARRIER))
        assertEquals("1Z999AA10123456784", fieldText(ADD_TRACKING))
    }

    @Test
    @Config(qualifiers = "w1032dp-h1376dp-xhdpi")
    fun inTheFormSheetAddRisesToTheMiddleOfWhatTheKeyboardLeavesAndStandsAboveItWhereItCant() {
        show()
        open()
        val window = compose.onRoot().getUnclippedBoundsInRoot().bottom.value
        val panel = node(SHEET_PANEL).getUnclippedBoundsInRoot()
        assertEquals(660f, (panel.bottom - panel.top).value, 1f)
        assertEquals((window - 660f) / 2, panel.top.value, 1f)
        val resting = bounds(ADD_SAVE).bottom.value
        // A keyboard over the sheet's foot: the sheet rises to the middle of what it leaves, Add with it.
        val keyboard = (window - panel.bottom.value + 160).toInt()
        keyboard(keyboard)
        val risen = (window - keyboard - 660f) / 2
        assertEquals(risen, node(SHEET_PANEL).getUnclippedBoundsInRoot().top.value, 1f)
        assertEquals(resting - (panel.top.value - risen), bounds(ADD_SAVE).bottom.value, 1f)
        // A keyboard leaving less than the sheet: the sheet at the window's top, Add above the keyboard, and the form
        // scrolling above Add.
        keyboard(900)
        assertEquals(0f, node(SHEET_PANEL).getUnclippedBoundsInRoot().top.value, 1f)
        assertEquals(window - 900 - 16, bounds(ADD_SAVE).bottom.value, 1f)
        node(ADD_NAME).performScrollTo()
        assertTrue(bounds(ADD_NAME).bottom.value <= bounds(ADD_SAVE).top.value - 16)
    }

    @Test
    @Config(qualifiers = "w732dp-h412dp-xhdpi")
    fun onAPhoneOnItsSideWithItsKeyboardUpTheTitleScrollsWithTheFormAndAddStaysWhole() {
        show()
        open()
        // Room for the title over the form while the keyboard is down.
        compose.onNode(hasTestTag(ADD_TITLE) and hasAnyAncestor(hasScrollAction())).assertDoesNotExist()
        keyboard(270)
        val window = compose.onRoot().getUnclippedBoundsInRoot()
        val button = bounds(ADD_SAVE)
        // Add whole, above the keyboard.
        assertEquals(50f, button.height.value, 0.5f)
        assertEquals(window.bottom.value - 270 - 16, button.bottom.value, 1f)
        // The title gives way to the form, and the number's field, with the focus, stays in sight above Add.
        compose.onNode(hasTestTag(ADD_TITLE) and hasAnyAncestor(hasScrollAction())).assertExists()
        node(ADD_TRACKING).assertIsFocused()
        val field = bounds(ADD_TRACKING)
        assertTrue("$field over $button", field.top.value >= 0f && field.bottom.value <= button.top.value - 16 + 0.5f)
    }

    @Test
    fun aParcelALinkAsksForOpensWithAddClosedFirst() {
        val inbox = DeliveriesInbox()
        show(inbox = inbox)
        open()
        type("1Z999AA10123456784")
        compose.runOnUiThread { inbox.open(lamp.id) }
        settle()
        assertClosed()
        assertEquals(lamp.id, deliveries.navigator.navigation.shown)
    }

    @Test
    fun pasteTakesTextOrALinkButNotAnImageOrAFile() {
        show()
        open()
        clip(ClipData.newRawUri("", Uri.parse("content://com.example.photos/media/12345478901")))
        node(ADD_PASTE).performClick()
        settle()
        compose.onNode(hasText(text("add.pasteFailed"))).assertExists()
        assertEquals("", fieldText(ADD_TRACKING))
        clip(ClipData.newRawUri("", Uri.parse("https://example.com/track?number=1Z999AA10123456784")))
        node(ADD_PASTE).performClick()
        settle()
        assertFalse(exists(ADD_ERROR))
        assertEquals("https://example.com/track?number=1Z999AA10123456784", fieldText(ADD_TRACKING))
    }

    @Test
    fun theFieldTakesTenThousandCharactersPastedOrTypedAsMuchAsAShareBrings() {
        show()
        open()
        clipboard("1Z999AA10123456784 " + "a".repeat(20_000))
        node(ADD_PASTE).performClick()
        settle()
        assertEquals("1Z999AA10123456784 " + "a".repeat(10_000 - 19), fieldText(ADD_TRACKING))
        type("b".repeat(12_500))
        assertEquals("b".repeat(10_000), fieldText(ADD_TRACKING))
    }

    @Test
    fun anAnswerToACarrierNoLongerChosenIsDropped() {
        val number = "1Z999AA10123456784"
        val first = NumberRefusalRequest(number, CarrierId.Dpd)
        val second = NumberRefusalRequest(number, CarrierId.Dhl)
        val held = CompletableDeferred<Unit>()
        show {
            refusals = setOf(second)
            refusingRegardless[first] = held
        }
        open()
        type(number)
        pick(CarrierId.Dpd, "DPD Switzerland")
        assertEquals(listOf(first), source.refusalQuestions)
        pick(CarrierId.Dhl, "DHL")
        val refused = description(ADD_CARRIER)
        assertTrue("$refused", refused!!.endsWith("${text("add.line.refused")}, ${text("add.line.change")}"))
        // DPD's answer, come after DHL was chosen.
        held.complete(Unit)
        settle()
        assertEquals(refused, description(ADD_CARRIER))
    }

    @Test
    fun talkBackGoesBackToWhatOpenedAddOnceItHasGone() {
        show(list = emptyList())
        val root = talkBack()
        clipboard("1Z999AA10123456784")
        node(EMPTY_PASTE).performClick()
        settle()
        node(ADD_CLOSE).performClick()
        settle()
        assertTrue(node(EMPTY_PASTE).hasTalkBackFocus(root))
        node(ADD_BUTTON).performClick()
        settle()
        node(ADD_CLOSE).performClick()
        settle()
        assertTrue(node(ADD_BUTTON).hasTalkBackFocus(root))
    }

    @Test
    fun thePostcodesDividerFillsItsRowLessTwelveAtEachEnd() {
        show()
        open()
        type("76434219")
        pick(CarrierId.MondialRelay, "Mondial")
        val divider = bounds(ADD_COUNTRY_DIVIDER)
        val menu = bounds(ADD_COUNTRY)
        // The field's words, 14 in from its edges.
        val field = bounds(ADD_POSTCODE)
        val top = minOf(menu.top.value, field.top.value - 14)
        val bottom = maxOf(menu.bottom.value, field.bottom.value + 14)
        assertEquals(top + 12, divider.top.value, 0.5f)
        assertEquals(bottom - 12, divider.bottom.value, 0.5f)
    }

    @Test
    fun theCarrierLinesNameAndWhatItSaysStandOnOneBaseline() {
        show()
        open()
        type("1Z999AA10123456784")
        fun baseline(tag: String): Float {
            val text = compose.onNodeWithTag(tag, useUnmergedTree = true)
            return text.getUnclippedBoundsInRoot().top.value + text.getAlignmentLinePosition(FirstBaseline).value
        }
        assertEquals(baseline(ADD_LINE_NAME), baseline(ADD_LINE_DETAIL), 0.25f)
    }

    /**
     * The iPhone 17 Pro Max's frames with the UPS sample typed: the number's text 42.33 tall, two lines in its field
     * 14 in, and the name's 22; the carrier line 6 under the number's field, the name's label 19.96 under the line and
     * its field 8.04 under the label.
     */
    @Test
    @Config(qualifiers = "w440dp-h956dp-xhdpi")
    fun theFieldsAndTheRowsBetweenThemStandAsOnTheIPhone() {
        show()
        open()
        type("1Z999AA10123456784")
        val label = compose.onNode(hasText(text("add.tracking")), useUnmergedTree = true).getUnclippedBoundsInRoot()
        val tracking = bounds(ADD_TRACKING)
        val carrier = bounds(ADD_CARRIER)
        val nameLabel = compose.onNode(hasText(text("design.parcelTitle")), useUnmergedTree = true).getUnclippedBoundsInRoot()
        val name = bounds(ADD_NAME)
        assertEquals(42.33f, tracking.height.value, 0.25f)
        assertEquals(22f, name.height.value, 0.25f)
        assertEquals(53f, (tracking.top - label.top).value, 0.5f)
        assertEquals(6f, (carrier.top - tracking.bottom).value - 14f, 0.5f)
        assertEquals(19.96f, (nameLabel.top - carrier.bottom).value, 0.5f)
        assertEquals(8.04f, (name.top - nameLabel.bottom).value - 14f, 0.5f)
    }

    /** The scan button tapped, and the scanner up over Add. */
    private fun scan() {
        node(ADD_SCAN).performClick()
        settle()
    }

    @Test
    fun theScanButtonOpensTheScannerOverTheWholeWindowWithTheKeyboardGoneAndItsCancelLeavesTheFieldAsItWas() {
        val scanner = FakeLabelScanner()
        show(scanner = scanner)
        open()
        type("1Z999AA1012345")
        assertEquals(text("add.scan"), description(ADD_SCAN))
        assertEquals(0, scanner.running)
        scan()
        assertEquals("parcel-scan", source.actions.last())
        assertEquals(1, scanner.running)
        val window = compose.onRoot().getUnclippedBoundsInRoot()
        assertEquals(window, bounds(SCANNER))
        compose.onNode(hasText(text("add.scanTitle")) and isHeading()).assertExists()
        // The camera under the bar, across the window and down to its foot.
        val camera = bounds(SCANNER_CAMERA)
        assertEquals(window.width, camera.width)
        assertEquals(window.bottom, camera.bottom)
        assertTrue(camera.top >= compose.onNode(hasText(text("add.scanTitle")), useUnmergedTree = true).getUnclippedBoundsInRoot().bottom)
        // Add, under it, out of TalkBack's reach.
        assertTrue(compose.onAllNodesWithTag(ADD_TRACKING).fetchSemanticsNodes().isEmpty())
        node(SCANNER_CANCEL).assertTextEquals(text("common.cancel")).performClick()
        settle()
        assertFalse(exists(SCANNER))
        assertEquals(0, scanner.running)
        assertNotNull(deliveries.addition)
        assertEquals("1Z999AA1012345", fieldText(ADD_TRACKING))
        node(ADD_TRACKING).assertIsNotFocused()
        assertEquals(listOf("parcel-scan"), source.actions.filter { it == "parcel-scan" })
    }

    @Test
    @Config(qualifiers = "w1032dp-h1376dp-xhdpi")
    fun inARegularWindowTheScannerCoversTheWholeWindowAddsFormIncludedAndTheBackLeavesTheFormUp() {
        show(scanner = FakeLabelScanner())
        open()
        val panel = node(SHEET_PANEL).getUnclippedBoundsInRoot()
        scan()
        val window = compose.onRoot().getUnclippedBoundsInRoot()
        assertTrue("$panel $window", panel.width < window.width)
        assertEquals(window, bounds(SCANNER))
        assertEquals(window.bottom, bounds(SCANNER_CAMERA).bottom)
        back()
        assertFalse(exists(SCANNER))
        assertNotNull(deliveries.addition)
        assertEquals(panel, node(SHEET_PANEL).getUnclippedBoundsInRoot())
    }

    @Test
    fun theFirstBarcodeWithTextFillsTheFieldOnceWithTheScannerGoneNoFieldFocusedAndTheNumberSettled() {
        val number = "12345478901"
        val scanner = FakeLabelScanner()
        show(scanner = scanner) {
            detections[number] = CarrierDetectionResponse(number, carrier = CarrierId.GlsCh, asked = listOf(CarrierId.GlsCh, CarrierId.GlsDe))
        }
        open()
        type("TESTDRAFT")
        scan()
        // A barcode with no text, or only spaces, is passed over.
        compose.runOnUiThread { scanner.read(null, " \n") }
        settle()
        assertTrue(exists(SCANNER))
        // The first with text, trimmed, and nothing after it, in the same frame or the next.
        compose.runOnUiThread {
            scanner.read(null, "  $number\n", "1Z999AA10123456784")
            scanner.read("1Z999AA10123456793")
        }
        settle()
        assertFalse(exists(SCANNER))
        assertEquals(0, scanner.running)
        assertEquals(number, fieldText(ADD_TRACKING))
        node(ADD_TRACKING).assertIsNotFocused()
        // Settled at once (`settledNumber`), as a field left: its carriers asked about, the one found said.
        assertEquals(listOf(number), source.detected)
        assertEquals("GLS Switzerland, ${text("add.line.found")}, ${text("add.line.change")}", description(ADD_CARRIER))
        assertEquals(listOf("parcel-scan"), source.actions.filter { it == "parcel-scan" })
    }

    @Test
    fun aScannedNumberComesOnTheSnappySpring() {
        val number = "12345478901"
        val scanner = FakeLabelScanner()
        show(reduceMotion = false, scanner = scanner) {
            detections[number] = CarrierDetectionResponse(number, carrier = CarrierId.GlsCh, asked = listOf(CarrierId.GlsCh, CarrierId.GlsDe))
            detecting = CompletableDeferred()
        }
        open()
        scan()
        // `withAnimation(.snappy(duration: 0.34))`, as a paste.
        assertOpensOnSnappy(0.34, heights(ADD_FEEDBACK) { compose.runOnUiThread { scanner.read(number) } })
        assertTrue(exists(ADD_CHECKING))
    }

    @Test
    fun underReduceMotionAScannedNumberComesAtOnce() {
        val number = "12345478901"
        val scanner = FakeLabelScanner()
        show(scanner = scanner) {
            detections[number] = CarrierDetectionResponse(number, carrier = CarrierId.GlsCh, asked = listOf(CarrierId.GlsCh, CarrierId.GlsDe))
            detecting = CompletableDeferred()
        }
        open()
        scan()
        val heights = heights(ADD_FEEDBACK) { compose.runOnUiThread { scanner.read(number) } }.filterNotNull()
        assertEquals(heights.toString(), heights.last(), heights.first(), 0.01f)
    }

    @Test
    fun theEmptyListsScanOpensAddAndItsScannerOnceAddIsUp() {
        val scanner = FakeLabelScanner()
        show(list = emptyList(), scanner = scanner)
        node(EMPTY_SCAN).assert(hasText(text("add.scan")))
        compose.mainClock.autoAdvance = false
        node(EMPTY_SCAN).performClick()
        compose.mainClock.advanceTimeBy(250)
        assertNotNull(deliveries.addition)
        assertFalse(exists(SCANNER))
        // 300 ms after Add came up.
        compose.mainClock.advanceTimeBy(100)
        assertTrue(exists(SCANNER))
        compose.mainClock.autoAdvance = true
        settle()
        assertEquals(1, scanner.running)
        // The list's `onAdd(.scan)` counts nothing.
        assertEquals(emptyList<String>(), source.actions.filter { it == "parcel-scan" })
        compose.runOnUiThread { scanner.read("1Z999AA10123456784") }
        settle()
        assertFalse(exists(SCANNER))
        assertEquals("1Z999AA10123456784", fieldText(ADD_TRACKING))
        assertEquals("UPS, ${text("add.detectedCarrier")}, ${text("add.line.change")}", description(ADD_CARRIER))
        node(ADD_TRACKING).assertIsNotFocused()
    }

    @Test
    fun aWindowMadeAgainBeforeTheScannerComesUpStillBringsIt() {
        val recreation = Recreation(compose)
        show(list = emptyList(), scanner = FakeLabelScanner(), recreation = recreation)
        compose.mainClock.autoAdvance = false
        node(EMPTY_SCAN).performClick()
        compose.mainClock.advanceTimeBy(250)
        assertNotNull(deliveries.addition)
        assertFalse(exists(SCANNER))
        recreation.recreate()
        compose.mainClock.autoAdvance = true
        settle()
        assertTrue(exists(SCANNER))
    }

    @Test
    fun whereTheDeviceCannotScanTheScanButtonsAreHiddenAndAScanOpensAddOnTheKeyboardUntilItCan() {
        val scanner = FakeLabelScanner(usable = false)
        show(list = emptyList(), scanner = scanner)
        assertFalse(exists(EMPTY_SCAN))
        assertTrue(exists(EMPTY_ADD))
        // A scan asked for as the camera was refused: the keyboard, as for Add.
        compose.runOnUiThread { deliveries.add(FirstParcelRequest.Scan) }
        settle()
        assertFalse(exists(SCANNER))
        node(ADD_TRACKING).assertIsFocused()
        assertTrue(exists(ADD_PASTE))
        assertFalse(exists(ADD_SCAN))
        // The camera allowed in the settings meanwhile: the scan buttons come back.
        compose.runOnUiThread { scanner.usable = true }
        settle()
        assertTrue(exists(ADD_SCAN))
        node(ADD_CLOSE).performClick()
        settle()
        assertTrue(exists(EMPTY_SCAN))
        assertEquals(0, scanner.running)
    }

    @Test
    fun theBackAndEscapeCloseTheScannerAndLeaveAddUnderIt() {
        val scanner = FakeLabelScanner()
        show(scanner = scanner)
        open()
        type("1Z999AA1012345")
        scan()
        back()
        assertFalse(exists(SCANNER))
        assertNotNull(deliveries.addition)
        assertEquals("1Z999AA1012345", fieldText(ADD_TRACKING))
        scan()
        press(KeyEvent.KEYCODE_ESCAPE)
        assertFalse(exists(SCANNER))
        assertNotNull(deliveries.addition)
        assertTrue(exists(ADD_TITLE))
        assertEquals(0, scanner.running)
        // Escape closes Add once the scanner has gone.
        press(KeyEvent.KEYCODE_ESCAPE)
        assertClosed()
    }

    @Test
    fun theScannerStaysUpThroughTheWindowMadeAgainAndStillReadsOnce() {
        val scanner = FakeLabelScanner()
        val recreation = Recreation(compose)
        show(recreation = recreation, scanner = scanner)
        open()
        type("1Z999AA1012345")
        scan()
        recreation.recreate()
        compose.mainClock.autoAdvance = true
        settle()
        assertTrue(exists(SCANNER))
        assertEquals(1, scanner.running)
        compose.runOnUiThread {
            scanner.read("1Z999AA10123456784")
            scanner.read("1Z999AA10123456793")
        }
        settle()
        assertFalse(exists(SCANNER))
        assertEquals("1Z999AA10123456784", fieldText(ADD_TRACKING))
    }

    @Test
    fun talkBackReachesTheScannersBarFirstWithCancelNamedInAPaneNamedForItsTitle() {
        show(scanner = FakeLabelScanner())
        open()
        scan()
        val title = text("add.scanTitle")
        val panes = compose.onAllNodesWithTag(COVER_PANEL, useUnmergedTree = true).fetchSemanticsNodes()
            .mapNotNull { it.config.getOrNull(SemanticsProperties.PaneTitle) }
        assertTrue(panes.toString(), title in panes)
        val cancel = node(SCANNER_CANCEL).fetchSemanticsNode().config
        assertEquals(Role.Button, cancel.getOrNull(SemanticsProperties.Role))
        assertEquals(listOf(text("common.cancel")), cancel.getOrNull(SemanticsProperties.Text)?.map { it.text })
        // Add, under it, out of TalkBack's reach.
        assertTrue(compose.onAllNodesWithTag(ADD_SAVE).fetchSemanticsNodes().isEmpty())
        // The bar goes before the camera.
        val bar = compose.onNode(hasText(title) and isHeading(), useUnmergedTree = true).fetchSemanticsNode()
        assertEquals(-1f, generateSequence(bar) { it.parent }.firstNotNullOfOrNull { it.config.getOrNull(SemanticsProperties.TraversalIndex) })
    }

    /** The top of the full-screen cover named `title`, where it is in its rise or fall. */
    private fun coverTop(title: String): Float =
        compose.onAllNodesWithTag(COVER_PANEL, useUnmergedTree = true).fetchSemanticsNodes()
            .single { it.config.getOrNull(SemanticsProperties.PaneTitle) == title }.boundsInRoot.top

    @Test
    fun theScannerOpenedAgainOnItsWayDownReadsAgainAsANewPresentation() {
        val scanner = FakeLabelScanner()
        show(scanner = scanner)
        open()
        scan()
        compose.mainClock.autoAdvance = false
        compose.runOnUiThread { scanner.read("1Z999AA10123456784") }
        compose.waitForIdle()
        // On its way down, its panel past Add's scan button, which is tapped again.
        compose.mainClock.advanceTimeBy(150)
        assertEquals(1, scanner.running)
        node(ADD_SCAN).performClick()
        compose.mainClock.autoAdvance = true
        settle()
        assertTrue(exists(SCANNER))
        assertEquals(1, scanner.running)
        // `makeCoordinator`'s reader for this presentation, which hasn't delivered yet.
        compose.runOnUiThread { scanner.read("1Z999AA10123456793") }
        settle()
        assertFalse(exists(SCANNER))
        assertEquals(0, scanner.running)
        assertEquals("1Z999AA10123456793", fieldText(ADD_TRACKING))
    }

    @Test
    fun aBarcodeReadOnTheScannersWayDownAfterCancelTheBackOrEscapeLeavesTheFieldAsItWas() {
        val scanner = FakeLabelScanner()
        show(scanner = scanner)
        open()
        type("1Z999AA1012345")
        val closes = listOf(
            "Cancel" to { node(SCANNER_CANCEL).performClick() },
            "the back" to { compose.runOnUiThread { compose.activity.onBackPressedDispatcher.onBackPressed() } },
            "Escape" to { send(KeyEvent.KEYCODE_ESCAPE) },
        )
        for ((name, close) in closes) {
            scan()
            compose.mainClock.autoAdvance = false
            close()
            compose.waitForIdle()
            compose.mainClock.advanceTimeBy(100)
            // Still drawn, the camera reading, on its way down.
            assertEquals(name, 1, scanner.running)
            compose.runOnUiThread { scanner.read("1Z999AA10123456784") }
            compose.mainClock.autoAdvance = true
            settle()
            assertFalse(name, exists(SCANNER))
            assertEquals(name, 0, scanner.running)
            assertNotNull(name, deliveries.addition)
            assertEquals(name, "1Z999AA1012345", fieldText(ADD_TRACKING))
        }
        assertEquals(emptyList<String>(), source.detected)
    }

    @Test
    fun addClosedBeforeItsScannerOrItsKeyboardOpensOpensNeither() {
        val scanner = FakeLabelScanner()
        show(list = emptyList(), scanner = scanner)
        val keyboard = shadowOf(compose.activity.getSystemService(InputMethodManager::class.java))
        for (opening in listOf(EMPTY_SCAN, EMPTY_ADD)) {
            compose.mainClock.autoAdvance = false
            node(opening).performClick()
            compose.mainClock.advanceTimeBy(100)
            node(ADD_CLOSE).performClick()
            // Past the 300 ms after which an open Add would open the scanner or the keyboard.
            compose.mainClock.advanceTimeBy(300)
            compose.waitForIdle()
            assertNull(opening, deliveries.addition)
            assertEquals(opening, 0, scanner.running)
            assertFalse(opening, keyboard.isSoftInputVisible)
            compose.mainClock.autoAdvance = true
            settle()
            assertClosed()
            assertEquals(opening, 0, scanner.running)
            assertFalse(opening, keyboard.isSoftInputVisible)
        }
    }

    @Test
    fun addClosedUnderTheOpenScannerTakesTheScannerDownWithIt() {
        val scanner = FakeLabelScanner()
        show(scanner = scanner)
        open()
        scan()
        compose.mainClock.autoAdvance = false
        // As a notification or a link opening a parcel does (`show(_:)`).
        compose.runOnUiThread { deliveries.closeAdd() }
        compose.waitForIdle()
        compose.mainClock.advanceTimeBy(100)
        val top = coverTop(text("add.scanTitle"))
        assertTrue("$top", top > 0f)
        assertEquals(coverTop(text("add.title")), top, 1f)
        // It hears nothing more on its way down.
        compose.runOnUiThread { scanner.read("1Z999AA10123456784") }
        compose.mainClock.autoAdvance = true
        settle()
        assertEquals(0, scanner.running)
        assertClosed()
        assertEquals(emptyList<String>(), source.detected)
    }

    @Test
    fun anOpeningOnTheCameraIsKeptWithTheWindowAsItsDraftIs() {
        val id = UUID.fromString("00000000-0000-4000-8000-000000000705")
        val requests = listOf(
            AddRequest(id, null), AddRequest(id, null, scanning = true), AddRequest(id, "UPS 1Z999AA10123456784"),
            AddRequest(id, " + two  words", scanning = true), AddRequest(id, ""),
            // Shared, with its name, and shared again while Add was up.
            AddRequest(id, "TESTLAMP0001 on its way", label = "Desk lamp: the big one"),
            AddRequest(id, "UPS 1Z999AA10123456784", scanning = true, label = "Running shoes", fill = UUID(0, 706)),
            AddRequest(id, "", label = "#7 :2"), AddRequest(id, null, fill = UUID(0, 707)),
            // An order's number, its name in the field and none yet in the number's.
            AddRequest(id, null, label = "Running shoes", order = UUID(0, 708)),
            AddRequest(id, "1Z999AA10123456784", label = "~2 @ shoes~", order = UUID(0, 708)),
            // A link to a number gave its text, as it opened or filled in place.
            AddRequest(id, "TEST 0001", trackLink = true), AddRequest(id, "", trackLink = true),
            AddRequest(id, "TEST0001", label = "*1 #", fill = UUID(0, 709), trackLink = true),
            AddRequest(id, null, scanning = true, label = "Lamp", order = UUID(0, 708), trackLink = true),
        )
        for (request in requests) assertEquals(request, AddRequest.from(request.saved))
    }
}

/** A window's view that keeps each haptic feedback asked of it. */
private class FeelingView(context: Context) : View(context) {
    val played = mutableListOf<Int>()

    override fun performHapticFeedback(feedbackConstant: Int): Boolean {
        played += feedbackConstant
        return true
    }
}

/** A synthetic 3S number: PostNL's, its postcode optional. */
/** A synthetic Amazon number Amazon delivers itself, which only the account tracks. */
private const val AMAZON_OWN = "FR4829173650"

private const val POSTNL = "3SABCD826405193"

/** A synthetic 8-digit number, the shape Mondial Relay can be asked about only with the delivery postcode. */
private const val RELAY_NUMBER = "76434219"

/** Another synthetic 8-digit number, which InPost refuses as one it doesn't issue. */
private const val EIGHT_DIGITS = "30517294"

/** A synthetic JT number with 13 digits: J&T's shape, and J&T China's, which shows it only with the phone's digits. */
private const val JT_NUMBER = "JT0805136742918"

/** Packs, whose lookup needs the postcode. */
private val PACKS = CarrierId("packs")

/** TransMission, whose lookup needs the postcode too. */
private val TRANSMISSION = CarrierId("transmission")
