package com.plhery.peekdeliverytracker.ui.deliveries

import android.app.Application
import android.content.Intent
import android.view.View
import android.view.accessibility.AccessibilityManager
import androidx.activity.ComponentActivity
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.runtime.snapshots.Snapshot
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.ViewRootForTest
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.SemanticsNodeInteraction
import androidx.compose.ui.test.assertContentDescriptionEquals
import androidx.compose.ui.test.assertCountEquals
import androidx.compose.ui.test.assertIsEnabled
import androidx.compose.ui.test.assertIsNotEnabled
import androidx.compose.ui.test.assertIsNotSelected
import androidx.compose.ui.test.assertIsSelected
import androidx.compose.ui.test.assertTextEquals
import androidx.compose.ui.test.click
import androidx.compose.ui.test.getBoundsInRoot
import androidx.compose.ui.test.hasAnyAncestor
import androidx.compose.ui.test.hasClickAction
import androidx.compose.ui.test.hasTestTag
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.v2.createAndroidComposeRule
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.test.performScrollToNode
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.text.TextLayoutResult
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.DpOffset
import androidx.compose.ui.unit.DpRect
import androidx.compose.ui.unit.dp
import androidx.test.core.app.ApplicationProvider
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.window.layout.FoldingFeature.Orientation
import androidx.window.testing.layout.FoldingFeature
import androidx.window.testing.layout.TestWindowLayoutInfo
import androidx.window.testing.layout.WindowLayoutInfoPublisherRule
import com.plhery.peekdeliverytracker.core.AppLanguage
import com.plhery.peekdeliverytracker.core.AuthenticationState
import com.plhery.peekdeliverytracker.core.CollectByShown
import com.plhery.peekdeliverytracker.core.DateParser
import com.plhery.peekdeliverytracker.core.DeliveryAnalytics
import com.plhery.peekdeliverytracker.core.DeliveryEmail
import com.plhery.peekdeliverytracker.core.Localizer
import com.plhery.peekdeliverytracker.core.LongWaitShown
import com.plhery.peekdeliverytracker.core.ParcelAttention
import com.plhery.peekdeliverytracker.core.ParcelRoute
import com.plhery.peekdeliverytracker.core.ReturnReasonShown
import com.plhery.peekdeliverytracker.core.ReturningShown
import com.plhery.peekdeliverytracker.core.SentBackShown
import com.plhery.peekdeliverytracker.core.ToPickupPointShown
import com.plhery.peekdeliverytracker.core.WorldAtlas
import com.plhery.peekdeliverytracker.core.WrittenAheadShown
import com.plhery.peekdeliverytracker.core.WrittenAheadStepShown
import com.plhery.peekdeliverytracker.core.api.CarrierData
import com.plhery.peekdeliverytracker.core.api.CarrierDataRouting
import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.CarrierInputNeeded
import com.plhery.peekdeliverytracker.core.api.CarrierInputNeededField
import com.plhery.peekdeliverytracker.core.api.CarrierPhoneDigitsRefused
import com.plhery.peekdeliverytracker.core.api.FromShop
import com.plhery.peekdeliverytracker.core.api.NotificationPreferences
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.ParcelShop
import com.plhery.peekdeliverytracker.core.api.PlannedTrackingEvent
import com.plhery.peekdeliverytracker.core.api.ProviderInputNeeded
import com.plhery.peekdeliverytracker.core.api.ProviderInputNeededField
import com.plhery.peekdeliverytracker.core.api.ShopId
import com.plhery.peekdeliverytracker.core.api.ShopReturn
import com.plhery.peekdeliverytracker.core.api.TrackingStage
import com.plhery.peekdeliverytracker.core.attention
import com.plhery.peekdeliverytracker.core.currentEvent
import com.plhery.peekdeliverytracker.core.currentStage
import com.plhery.peekdeliverytracker.core.displayedCarrier
import com.plhery.peekdeliverytracker.ui.PHONE
import com.plhery.peekdeliverytracker.ui.Recreation
import com.plhery.peekdeliverytracker.ui.RootHost
import com.plhery.peekdeliverytracker.ui.map.LocalMapSceneWatch
import com.plhery.peekdeliverytracker.ui.map.WorldAtlases
import com.plhery.peekdeliverytracker.ui.theme.CarrierIdentities
import com.plhery.peekdeliverytracker.ui.theme.PeekColors
import com.plhery.peekdeliverytracker.ui.theme.SensoryFeedback
import com.plhery.peekdeliverytracker.ui.theme.hapticFeedbackConstant
import java.time.Duration
import java.util.UUID
import kotlin.math.abs
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.runBlocking
import org.junit.Assert.assertArrayEquals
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
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * The pass at the top of a parcel's page (B-S02): its bell (B-S03, B-W01, B-H01), its buttons and what a tap on them,
 * on the name, the marks or the route does (B-G01–B-G03), what it asks of the parcel's carrier (B-S74), its top
 * row at the largest text, the quiet note under it (B-S75), Reduce Motion, and the map it opens (B-S19, A-S84).
 */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = PHONE)
class LivePassTest {
    val compose = createAndroidComposeRule<ComponentActivity>()
    private val fold = WindowLayoutInfoPublisherRule()

    @get:Rule
    val rules: RuleChain = RuleChain.outerRule(fold).around(compose)

    private lateinit var source: FakeDeliveries
    private lateinit var deliveries: DeliveriesState

    /** The text's size, times the normal. */
    private var fontScale by mutableFloatStateOf(1f)

    private val gift get() = DemoCards.parcel("Birthday gift").id

    /**
     * `parcels` in the demo, or before signing in, as `prepare` sets the stores up, made again by `recreation`, their
     * carriers [identities]'.
     */
    private fun show(
        session: AuthenticationState = AuthenticationState.Demo,
        parcels: List<Parcel> = DemoCards.parcels(),
        reduceMotion: Boolean = false,
        recreation: Recreation? = null,
        identities: CarrierIdentities = DemoCards.identities,
        prepare: FakeDeliveries.() -> Unit = {},
    ) {
        source = FakeDeliveries(parcels, session).apply(prepare)
        compose.waitsForMaps()
        val content: @Composable () -> Unit = {
            val density = LocalDensity.current
            CompositionLocalProvider(
                LocalDensity provides Density(density.density, fontScale),
                LocalDeliveriesState provides { deliveries = it },
            ) {
                RootHost(state = session, source = source, reduceMotion = reduceMotion, identities = identities)
            }
        }
        if (recreation != null) recreation.setContent(content) else compose.setContent(content)
        compose.waitForIdle()
    }

    /** `parcel` on its own in the list's card width, as the page draws its pass, through [LivePassCard]. */
    private fun card(
        parcel: () -> Parcel,
        atlas: () -> WorldAtlas? = { WorldAtlases.loadedOrNull() },
        readerLink: Boolean = false,
        onMap: () -> Unit = {},
        onTrackSuggested: (String) -> Unit = {},
        onPromptShown: (String) -> Unit = {},
        onPostcodeAskShown: (String) -> Unit = {},
        onHouseNumberShown: () -> Unit = {},
        guest: Boolean = false,
        recreation: Recreation? = null,
    ) {
        compose.waitsForMaps()
        val content: @Composable () -> Unit = {
            CardHost(reduceMotion = false) {
                LivePassCard(
                    parcel(), atlas(), sample = false, readerLink = readerLink, bell = null, working = false, onMap = { onMap() },
                    onEditCarrier = { _, _ -> }, onRename = {}, onShare = {}, onTrackSuggested = onTrackSuggested,
                    onPromptShown = onPromptShown, onPostcodeAskShown = onPostcodeAskShown, onHouseNumberShown = onHouseNumberShown, guest = guest,
                )
            }
        }
        if (recreation != null) recreation.setContent(content) else compose.setContent(content)
        compose.waitForIdle()
    }

    private fun open(name: String) {
        compose.openCard(name)
        compose.mainClock.advanceTimeBy(1_000)
        compose.waitForIdle()
    }

    private fun settle() {
        compose.mainClock.advanceTimeBy(1_000)
        compose.waitForIdle()
    }

    private fun exists(tag: String): Boolean = compose.onAllNodes(hasTestTag(tag)).fetchSemanticsNodes().isNotEmpty()

    private fun node(tag: String) = compose.onNodeWithTag(tag)

    private fun bounds(tag: String): DpRect = compose.onNodeWithTag(tag, useUnmergedTree = true).getBoundsInRoot()

    private fun textExists(text: String): Boolean =
        compose.onAllNodes(hasText(text, substring = true), useUnmergedTree = true).fetchSemanticsNodes().isNotEmpty()

    private fun rootView(): View = (compose.onRoot().fetchSemanticsNode().root as ViewRootForTest).view

    private fun clickLabel(node: SemanticsNodeInteraction): String? =
        node.fetchSemanticsNode().config.getOrNull(SemanticsActions.OnClick)?.label

    private fun hasClick(tag: String): Boolean = SemanticsActions.OnClick in node(tag).fetchSemanticsNode().config

    // The bell.

    @Test
    fun theBellTurnsTheParcelsNotificationsOffThenRingsAndTicksAndBackOn() {
        show()
        open("Birthday gift")
        val bell = node(PAGE_BELL)
        bell.assertContentDescriptionEquals("Turn off parcel notifications")
        compose.assertAnnounced("Parcel notifications off") { bell.performClick() }
        settle()
        assertEquals(listOf(gift to true), source.mutes)
        bell.assertContentDescriptionEquals("Turn on parcel notifications")
        assertEquals(hapticFeedbackConstant(SensoryFeedback.Selection), shadowOf(rootView()).lastHapticFeedbackPerformed())

        compose.assertAnnounced("Parcel notifications on") { bell.performClick() }
        settle()
        assertEquals(listOf(gift to true, gift to false), source.mutes)
        bell.assertContentDescriptionEquals("Turn off parcel notifications")
    }

    @Test
    fun whileAMuteIsSavedTheBellWaitsAndAFailedOneSaysWhy() {
        show { muting = CompletableDeferred() }
        open("Birthday gift")
        val bell = node(PAGE_BELL)
        bell.performClick()
        settle()
        bell.assertIsNotEnabled()
        assertEquals(emptyList<Any>(), source.mutes)
        compose.runOnUiThread { source.muting?.complete(Unit) }
        settle()
        bell.assertIsEnabled()
        assertEquals(listOf(gift to true), source.mutes)

        source.muting = null
        source.failure = IllegalStateException("No connection")
        bell.performClick()
        settle()
        node(ACTION_ERROR).assertExists()
        compose.onNode(hasText("No connection")).assertExists()
        node(ACTION_ERROR_CLOSE).performClick()
        settle()
        bell.assertIsEnabled()
        bell.assertContentDescriptionEquals("Turn on parcel notifications")
    }

    @Test
    fun whileTheEmailIsOnTheBellOpensTheParcelsAlertsAndMutesNothingUntilTheParcelArrives() {
        val delivered = DemoCards.parcels().first { it.currentStage == TrackingStage.Delivered && it.archivedAt == null }
        show {
            deliveryEmail.value = DeliveryEmail(
                isDemo = false, address = "reader@example.com",
                preferences = NotificationPreferences(enabledStages = emptyList(), timezone = "Europe/Zurich", emailOnDelivery = true, emailAvailable = true),
            )
        }
        open("Birthday gift")
        val bell = node(PAGE_BELL)
        bell.assertContentDescriptionEquals("Notifications for this parcel")
        bell.performClick()
        settle()
        // The alerts show the account's preferences, which haven't come: nothing opens (ParcelAlertsTest has the sheet).
        assertEquals(emptyList<Any>(), source.mutes)
        assertTrue(exists(PAGE_CONTENT))
        assertFalse(exists(PARCEL_ALERTS))

        compose.runOnUiThread { deliveries.navigator.open(delivered.id) }
        settle()
        bell.assertContentDescriptionEquals("Turn off parcel notifications")
        bell.performClick()
        settle()
        assertEquals(listOf(delivered.id to true), source.mutes)
    }

    @Test
    fun beforeSigningInTheBellTurnsTheParcelsNotificationsOnThisPhoneOffAndBackOn() {
        show(AuthenticationState.Welcome)
        open("Birthday gift")
        val bell = node(PAGE_BELL)
        bell.assertContentDescriptionEquals("Turn off parcel notifications")
        bell.performClick()
        settle()
        bell.assertContentDescriptionEquals("Turn on parcel notifications")
        bell.performClick()
        settle()
        assertEquals(listOf(gift to true, gift to false), source.mutes)
        assertTrue(exists(PAGE_SHARE))
        assertTrue(exists(PAGE_GLOBE))
        assertTrue(hasClick(PAGE_MARKS))
    }

    @Test
    fun beforeSigningInAPhoneWithoutPushesHasNoBell() {
        show(AuthenticationState.Welcome) { pushAvailable = false }
        open("Birthday gift")
        assertFalse(exists(PAGE_BELL))
        assertTrue(exists(PAGE_SHARE))
    }

    @Test
    fun theSampleHasNoBellNoShareAndNothingToChange() {
        show()
        compose.runOnUiThread { deliveries.openSample() }
        settle()
        assertTrue(exists(PAGE_PASS))
        assertFalse(exists(PAGE_BELL))
        assertFalse(exists(PAGE_SHARE))
        assertFalse(hasClick(PAGE_MARKS))
        assertFalse(hasClick(PAGE_NAME))
    }

    @Test
    fun aParcelFollowedThroughItsLinkIsSharedButItsCarrierIsTheirs() {
        show { viewerLinks = mapOf(DemoCards.parcel("Birthday gift").id to "link-0001") }
        open("Birthday gift")
        assertTrue(exists(PAGE_SHARE))
        assertTrue(exists(PAGE_BELL))
        assertFalse(hasClick(PAGE_MARKS))
        // Still the reader's to name.
        assertTrue(hasClick(PAGE_NAME))
    }

    // The buttons, the name and the marks.

    @Test
    fun theMarksTheNameAndTheButtonsSayWhatTheyDoAndTheMarksOpenTheCarrierEditor() {
        show()
        open("Birthday gift")
        // Voice Access answers to the name the mark shows, which the label starts with.
        node(PAGE_MARKS).assertContentDescriptionEquals("Chronopost. Change carrier from Chronopost")
        assertEquals("Edit parcel name", clickLabel(node(PAGE_NAME)))
        node(PAGE_GLOBE).assertContentDescriptionEquals("Open the map")
        node(PAGE_SHARE).assertContentDescriptionEquals("Share this parcel")
        val actions = source.actions.toList()
        // The marks open the carrier editor on the parcel (ChangeCarrierTest's); the share sheet, which opening counts
        // nothing, is ParcelShareTest's, the name's rename RenameTest's.
        node(PAGE_MARKS).performClick()
        settle()
        assertEquals(gift, deliveries.carrierEditor?.parcelId)
        node(CHANGE_CARRIER_CANCEL).performClick()
        settle()
        assertNull(deliveries.carrierEditor)
        node(PAGE_SHARE).performClick()
        settle()
        assertEquals(actions, source.actions)
        assertNull(deliveries.mapCover)
        assertEquals(gift, deliveries.sharing?.parcelId)
    }

    /** The demo with Birthday gift handed over to Swiss Post, which delivers it: two marks on its pass. */
    private fun handedOver(): List<Parcel> = DemoCards.parcels().map { if (it.id == gift) DemoCards.handover() else it }

    /** The middle of the second mark, which hangs 7 under the first, outside the marks' bounds. */
    private fun secondMark(): DpOffset {
        val first = bounds(PAGE_MARKS)
        return DpOffset(first.left + 12.dp, first.bottom + 7.dp + (first.bottom - first.top) / 2)
    }

    @Test
    fun aPressOnTheSecondMarkGivesWithTheFirstAndChangesTheCarrierRatherThanOpeningTheMap() {
        show(parcels = handedOver())
        open("Birthday gift")
        val marks = compose.onNodeWithTag(PAGE_MARKS, useUnmergedTree = true)
        val at = secondMark()
        val rest = compose.drawn(marks)
        compose.mainClock.autoAdvance = false
        compose.onRoot().performTouchInput { down(Offset(at.x.toPx(), at.y.toPx())) }
        compose.mainClock.advanceTimeBy(300)
        val pressed = compose.drawn(marks)
        compose.onRoot().performTouchInput { up() }
        compose.mainClock.autoAdvance = true
        settle()
        // One button, as the iPhone's holds both marks: the carrier editor.
        assertFalse("The first mark didn't give", rest.contentEquals(pressed))
        assertNull(deliveries.mapCover)
        assertEquals(gift, deliveries.carrierEditor?.parcelId)
        assertEquals(0, source.actions.count { it == "parcel-map-open" })
    }

    @Test
    fun handedOverTheMarksAreReadByBothNamesFirst() {
        show(parcels = handedOver())
        open("Birthday gift")
        node(PAGE_MARKS).assertContentDescriptionEquals("Chronopost, Swiss Post. Change carrier from Chronopost. Delivery with Swiss Post")
    }

    @Test
    fun theMarksOfAParcelFollowedThroughItsLinkTakeATapWithoutOpeningTheMap() {
        show(parcels = handedOver()) { viewerLinks = mapOf(gift to "link-0001") }
        open("Birthday gift")
        val at = secondMark()
        compose.onRoot().performTouchInput { click(Offset(at.x.toPx(), at.y.toPx())) }
        node(PAGE_MARKS).performClick()
        settle()
        assertNull(deliveries.mapCover)
        // Beside them the route opens it as ever.
        node(PAGE_ROUTE).performClick()
        settle()
        assertNotNull(deliveries.mapCover)
    }

    @Test
    fun aParcelWithNoPlaceHasNoGlobeNorRoute() {
        show()
        // As a notification opens it: scrolled to, its card would sit under the list's bar.
        compose.runOnUiThread { deliveries.navigator.open(DemoCards.parcel("35mm film rolls").id) }
        settle()
        assertTrue(exists(PAGE_PASS))
        assertFalse(exists(PAGE_GLOBE))
        assertFalse(exists(PAGE_ROUTE))
    }

    @Test
    fun theGlobeWaitsForTheRouteThenOpensTheMap() {
        var atlas by mutableStateOf<WorldAtlas?>(null)
        var opened = 0
        card({ DemoCards.parcel("Birthday gift") }, atlas = { atlas }, onMap = { opened++ })
        node(PAGE_GLOBE).assertIsNotEnabled()
        assertFalse(exists(PAGE_ROUTE))

        atlas = runBlocking { WorldAtlases.load().await() }
        compose.waitForIdle()
        node(PAGE_GLOBE).assertIsEnabled().performClick()
        compose.waitForIdle()
        assertEquals(1, opened)
        assertTrue(exists(PAGE_ROUTE))
    }

    // At the largest text.

    @Test
    fun atTheLargestTextTheButtonsGoUnderTheMarksAndTheMapAsMuchLower() {
        show()
        open("Birthday gift")
        var marks = bounds(PAGE_MARKS)
        var bell = bounds(PAGE_BELL)
        assertTrue("Bell $bell beside the marks $marks", bell.top < marks.bottom && bell.left > marks.right)
        assertEquals(176f, (bounds(PAGE_ROUTE).bottom - bounds(PAGE_ROUTE).top).value, 0.5f)

        fontScale = 2f
        compose.waitForIdle()
        marks = bounds(PAGE_MARKS)
        bell = bounds(PAGE_BELL)
        assertTrue("Bell $bell under the marks $marks", bell.top >= marks.bottom)
        // The marks, then 4, then the buttons' 60: all of it more than the top row's 44 lowers the map.
        val route = bounds(PAGE_ROUTE)
        val markHeight = (marks.bottom - marks.top).value
        assertEquals(176f + markHeight + 4f + 60f - 44f, (route.bottom - route.top).value, 1f)
    }

    /** On a small screen, text a little larger already leaves "DHL Express" no room for its longest word beside the buttons. */
    @Test
    @Config(qualifiers = "w360dp-h640dp-xhdpi")
    fun whereTheButtonsWouldBreakTheCarriersNameTheyGoUnderIt() {
        show()
        open("Birthday gift")
        assertTrue("Bell ${bounds(PAGE_BELL)} beside the marks ${bounds(PAGE_MARKS)}", bounds(PAGE_BELL).left > bounds(PAGE_MARKS).right)

        fontScale = 1.3f
        settle()
        val marks = bounds(PAGE_MARKS)
        val markHeight = (marks.bottom - marks.top).value
        assertTrue("The marks $marks on one line", markHeight < 30)
        val bell = bounds(PAGE_BELL)
        assertTrue("Bell $bell under the marks $marks", bell.top >= marks.bottom)
        // The map as much lower as the marks, the 4 under them and the buttons' line, 4 less than is tapped, add to the
        // top row's 44.
        val route = bounds(PAGE_ROUTE)
        assertEquals(176f + markHeight + 4f + side(PAGE_BELL) - 4f - 44f, (route.bottom - route.top).value, 1f)
    }

    /** Each button is tapped 2 round the square it draws, 44 at the default size, 4 from the next: 48 apart. */
    @Test
    fun theGlobeTheShareAndTheBellGrowWithTheTextAndTheirButtonsWithThem() {
        show()
        open("Birthday gift")
        for (tag in listOf(PAGE_GLOBE, PAGE_SHARE, PAGE_BELL)) assertEquals(tag, 44f + 4f, side(tag), 0.5f)
        assertNear(listOf(48f, 48f), pitches())

        // The body's 17 at the largest text is 33, and the buttons keep 27 around it.
        fontScale = 2f
        compose.waitForIdle()
        for (tag in listOf(PAGE_GLOBE, PAGE_SHARE, PAGE_BELL)) assertEquals(tag, 60f + 4f, side(tag), 0.5f)
        assertNear(listOf(64f, 64f), pitches())
    }

    private fun side(tag: String): Float = bounds(tag).let { (it.right - it.left).value }

    /** How far apart the middles of the globe and the share, and of the share and the bell, are. */
    private fun pitches(): List<Float> =
        listOf(PAGE_GLOBE, PAGE_SHARE, PAGE_BELL).map { bounds(it).let { b -> ((b.left + b.right) / 2).value } }.zipWithNext { a, b -> b - a }

    private fun assertNear(expected: List<Float>, actual: List<Float>) {
        assertEquals("$expected vs $actual", expected.size, actual.size)
        expected.zip(actual).forEach { (e, a) -> assertEquals("$expected vs $actual", e, a, 0.5f) }
    }

    /**
     * Android's 48 to tap each of the globe, the share and the bell, drawn 44 square and 4 apart: a tap up to 2 beside
     * one's square, on any side, is that button's, neither its neighbour's nor the route's drawn behind the card's top,
     * which takes a tap past that room and opens the map.
     */
    @Test
    fun theGlobeTheShareAndTheBellEachHaveAndroids48ToTapTheRouteBehindTakingNoneOfIt() {
        val tapped = mutableListOf<String>()
        compose.waitsForMaps()
        compose.setContent {
            CardHost(reduceMotion = false) {
                LivePassCard(
                    DemoCards.parcel("Birthday gift"), WorldAtlases.loadedOrNull(), sample = false, readerLink = false,
                    bell = remember { PassBell(opensAlerts = false) { _, _ -> tapped += "bell" } }, working = false,
                    onMap = { tapped += "map" }, onEditCarrier = { _, _ -> }, onRename = {}, onShare = { tapped += "share" },
                )
            }
        }
        compose.waitForIdle()
        assertTrue(exists(PAGE_ROUTE))
        fun tap(x: Dp, y: Dp): String {
            tapped.clear()
            compose.onRoot().performTouchInput { click(Offset(x.toPx(), y.toPx())) }
            compose.waitForIdle()
            return tapped.joinToString()
        }
        for ((tag, does) in listOf(PAGE_GLOBE to "map", PAGE_SHARE to "share", PAGE_BELL to "bell")) {
            val area = bounds(tag)
            val x = (area.left + area.right) / 2
            val y = (area.top + area.bottom) / 2
            // 1.5 beside the drawn 44, just inside the 48.
            for ((dx, dy) in listOf(-23.5f to 0f, 23.5f to 0f, 0f to -23.5f, 0f to 23.5f)) {
                assertEquals("$tag at ($dx, $dy)", does, tap(x + dx.dp, y + dy.dp))
            }
        }
        // Past the room above the share, the route opens the map.
        val share = bounds(PAGE_SHARE)
        assertEquals("map", tap((share.left + share.right) / 2, (share.top + share.bottom) / 2 - 27.dp))
    }

    // What the pass asks of the carrier.

    @Test
    fun aNumberShapedLikeAnOrderOrTooShortSaysWhereTheTrackingNumberIs() {
        var parcel by mutableStateOf(DemoCards.unfound().copy(trackingNumber = "111-0000000-0000001", carrierData = null))
        card({ parcel })
        assertTrue(textExists("order number from Amazon"))
        compose.onNode(hasText("Choose the carrier") and hasClickAction()).assertExists()

        parcel = parcel.copy(trackingNumber = "AB123")
        compose.waitForIdle()
        assertTrue(textExists("shorter than most tracking numbers"))
    }

    /** A Shein package number's note, and a shop's order number's by shop, are counted once for each parcel they show on, never with the number. */
    @Test
    fun aSheinPackageNumbersNoteIsCountedOnceAsItShows() {
        // Synthetic numbers: a Shein package number's shape, then a number that isn't one.
        var parcel by mutableStateOf(DemoCards.unfound().copy(trackingNumber = "C25120374019286", carrierData = null))
        val counted = mutableListOf<String>()
        card({ parcel }, onPromptShown = { counted += it })
        assertTrue(textExists("Shein package number"))
        parcel = parcel.copy(label = "Renamed")
        compose.waitForIdle()
        assertEquals(listOf("parcel-shein-package-hint"), counted)

        parcel = parcel.copy(trackingNumber = "AB123")
        compose.waitForIdle()
        assertTrue(textExists("shorter than most tracking numbers"))
        assertEquals(listOf("parcel-shein-package-hint"), counted)

        // A synthetic TikTok Shop order number: its shop's note, counted by shop.
        parcel = parcel.copy(trackingNumber = "576000000000000123")
        compose.waitForIdle()
        assertTrue(textExists("TikTok Shop order number"))
        assertEquals(listOf("parcel-shein-package-hint", "parcel-order-hint-tiktok"), counted)
    }

    /** A shop's order reference of 20 digits from 92 says where the tracking number is, counted once as it shows. */
    @Test
    fun anOrderReferenceFrom92SaysWhereTheTrackingNumberIsCountedOnce() {
        // Synthetic: 20 digits from 92 whose last digit is no GS1 check digit, then one whose last digit is, as USPS's are.
        var parcel by mutableStateOf(DemoCards.unfound().copy(trackingNumber = "92830571946203817468", carrierData = null))
        val counted = mutableListOf<String>()
        card({ parcel }, onPromptShown = { counted += it })
        assertTrue(textExists("This looks like a shop’s order number, not a tracking number."))
        compose.onNode(hasText("Choose the carrier") and hasClickAction()).assertExists()
        parcel = parcel.copy(label = "Renamed")
        compose.waitForIdle()
        assertEquals(listOf("parcel-order-reference-hint"), counted)

        parcel = parcel.copy(trackingNumber = "92830571946203817465")
        compose.waitForIdle()
        assertFalse(textExists("This looks like a shop’s order number, not a tracking number."))
        assertEquals(listOf("parcel-order-reference-hint"), counted)
    }

    /** A note counted as it shows isn't counted again by a window made again. The numbers are synthetic. */
    @Test
    fun whatTheCardAsksIsCountedOnceThroughAWindowMadeAgain() {
        var parcel by mutableStateOf(DemoCards.unfound().copy(trackingNumber = "92830571946203817468", carrierData = null))
        val counted = mutableListOf<String>()
        val recreation = Recreation(compose)
        fun again() {
            recreation.recreate(parceled = true)
            compose.mainClock.autoAdvance = true
            settle()
        }
        card(
            { parcel }, onPromptShown = { counted += it }, onPostcodeAskShown = { counted += it }, onHouseNumberShown = { counted += "house number" },
            guest = true, recreation = recreation,
        )
        again()
        assertEquals(listOf("parcel-order-reference-hint"), counted)

        counted.clear()
        parcel = parcel.copy(
            carrier = CarrierId.TransOFlex, trackingNumber = "9000000001",
            trackingUrl = "https://www.trans-o-flex.com/sendungsverfolgung/tracking?ref=9000000001&type=ref&zip=10115",
            lastSyncedAt = parcel.createdAt, syncError = "carrier:input_required",
        )
        settle()
        assertEquals(listOf("house number"), counted)
        again()
        assertEquals(listOf("house number"), counted)

        counted.clear()
        parcel = parcel.copy(
            carrier = CarrierId.JAndTMx, trackingNumber = "JMX000000000001", trackingUrl = null, phoneDigits = "0472",
            carrierData = CarrierData(routing = CarrierDataRouting(phoneDigitsRefused = CarrierPhoneDigitsRefused(CarrierId.JAndTMx))),
        )
        settle()
        assertEquals(listOf("phone-digits-refused-shown"), counted)
        again()
        assertEquals(listOf("phone-digits-refused-shown"), counted)
    }

    @Test
    fun aDigitTypedTwiceIsNamedWithAWayToTrackTheNumberWithoutIt() {
        // Synthetic: a J&T Germany number with a 0 typed twice, whose check digit adds up without it.
        var parcel by mutableStateOf(DemoCards.unfound().copy(trackingNumber = "JTDE5800577482005", carrierData = null))
        val tracked = mutableListOf<String>()
        card({ parcel }, onTrackSuggested = { tracked += it })
        assertTrue(textExists("One character too many for J&T Express Germany: did you mean JTDE580057748205?"))
        compose.onNode(hasText("Choose the carrier") and hasClickAction()).assertExists()
        compose.onNode(hasText("Track JTDE580057748205") and hasClickAction()).performClick()
        assertEquals(listOf("JTDE580057748205"), tracked)

        // Without a reading whose check digit adds up, the note asks to compare the number, and suggests none.
        parcel = parcel.copy(trackingNumber = "JTDE5800057748257")
        compose.waitForIdle()
        assertTrue(textExists("has one character too many"))
        assertFalse(textExists("Track JTDE"))
    }

    @Test
    fun aCarrierThatNeedsThePostcodeAsksForIt() {
        val birthday = DemoCards.parcel("Birthday gift")
        var parcel by mutableStateOf(
            birthday.copy(carrierData = CarrierData(routing = CarrierDataRouting(inputNeeded = CarrierInputNeeded(CarrierId.Dpd, CarrierInputNeededField.DpdPostcode)))),
        )
        card({ parcel })
        node(PAGE_PROMPT).assertExists()
        assertTrue(textExists("has this parcel. Add the delivery postcode to track it."))
        compose.onNode(hasText("Add postcode") and hasClickAction()).assertExists()

        parcel = birthday.copy(
            carrierData = CarrierData(routing = CarrierDataRouting(providerInputNeeded = ProviderInputNeeded("Example Post", ProviderInputNeededField.DpdPostcode))),
        )
        compose.waitForIdle()
        assertFalse(exists(PAGE_PROMPT))
        assertTrue(textExists("Example Post needs the delivery postcode to look up this parcel."))
        compose.onNode(hasText("Add postcode") and hasClickAction()).assertExists()

        // Asked for one all the same with the parcel's own postcode: the owner is asked to check it.
        val refused = ProviderInputNeeded("Example Post", ProviderInputNeededField.DpdPostcode, refusedPostcode = "1234 AB")
        parcel = birthday.copy(dpdPostcode = "1234 AB", carrierData = CarrierData(routing = CarrierDataRouting(providerInputNeeded = refused)))
        compose.waitForIdle()
        assertTrue(textExists("Example Post didn’t find this parcel with postcode 1234 AB."))
        compose.onNode(hasText("Edit postcode") and hasClickAction()).assertExists()
    }

    @Test
    fun someoneElsesParcelAsksNothingOfItsCarrier() {
        card(
            {
                DemoCards.parcel("Birthday gift").copy(
                    carrierData = CarrierData(
                        routing = CarrierDataRouting(
                            inputNeeded = CarrierInputNeeded(CarrierId.Dpd, CarrierInputNeededField.DpdPostcode),
                            providerInputNeeded = ProviderInputNeeded("Example Post", ProviderInputNeededField.DpdPostcode),
                        ),
                    ),
                )
            },
            readerLink = true,
        )
        assertFalse(exists(PAGE_PROMPT))
        assertFalse(textExists("Add postcode"))
        assertFalse(hasClick(PAGE_MARKS))
    }

    // The day the carrier expects.

    /** An estimate says it is expected, also with its hours and to TalkBack; the day a parcel came stands on its own. */
    @Test
    fun anEstimateSaysItIsExpectedAndTheDayOfADeliveryStandsAlone() {
        val lamp = DemoCards.parcel("Moon lamp").copy(expectedDelivery = "2026-11-04")
        val hours = lamp.copy(
            expectedDelivery = "2026-11-04T13:00:00Z",
            carrierData = (lamp.carrierData ?: CarrierData()).copy(expectedDeliveryFrom = "2026-11-04T09:00:00Z"),
        )
        val beans = DemoCards.parcel("Coffee beans")
        val localizer = Localizer(AppLanguage.En, variant = "android")
        var shown by mutableStateOf(lamp)
        card({ shown })
        node(PAGE_DATE).assertTextEquals("Expected: Wed 4 Nov")

        shown = hours
        settle()
        val window = requireNotNull(localizer.parcelDeliveryWindow(hours, CAPTURED))
        assertTrue(window, window.startsWith("Wed 4 Nov, ") && "–" in window)
        node(PAGE_DATE).assertTextEquals("Expected: $window")

        shown = beans
        settle()
        node(PAGE_DATE).assertTextEquals(requireNotNull(localizer.parcelCompletionDate(beans, CAPTURED)))
    }

    // The day the carrier expected, once passed.

    /** The demo with Moon lamp past the day its carrier expected, three days before the captures, and no estimate since. */
    private fun passedParcels(change: (Parcel) -> Parcel = { it }): List<Parcel> = DemoCards.parcels().map { parcel ->
        if (!parcel.label.startsWith("Moon lamp")) parcel else change(parcel.copy(expectedDelivery = null, expectedDeliveryPassed = "2026-10-26"))
    }

    /** The colour the text with `tag` is drawn in. */
    private fun textColor(tag: String): Color {
        val layouts = mutableListOf<TextLayoutResult>()
        node(tag).fetchSemanticsNode().config[SemanticsActions.GetTextLayoutResult].action!!.invoke(layouts)
        return layouts.first().layoutInput.style.color
    }

    @Test
    fun thePageAloneSaysMutedWhenAParcelPastItsDayWasExpected() {
        show(parcels = passedParcels())
        // Not on the cards nor Next up.
        assertFalse(textExists("Was expected"))

        compose.runOnUiThread { deliveries.navigator.open(DemoCards.parcel("Moon lamp").id) }
        settle()
        node(PAGE_PASSED_ESTIMATE).assertTextEquals("Was expected Mon 26 Oct")
        assertEquals(PeekColors(dark = false).secondaryText, textColor(PAGE_PASSED_ESTIMATE))
    }

    @Test
    fun aParcelPastItsDayOnlySaysSoWhereNoDayOfItsOwnShows() {
        val lamp = passedParcels().first { it.label.startsWith("Moon lamp") }
        // A live estimate again: that day, and no passed one.
        var shown by mutableStateOf(lamp.copy(expectedDelivery = DemoCards.parcel("Moon lamp").expectedDelivery))
        card({ shown })
        assertFalse(exists(PAGE_PASSED_ESTIMATE))
        // Delivered: the day it came.
        shown = DemoCards.parcel("Coffee beans").copy(expectedDeliveryPassed = "2026-10-26")
        compose.waitForIdle()
        assertFalse(exists(PAGE_PASSED_ESTIMATE))
        // On its own, the page says when it was expected.
        shown = lamp
        compose.waitForIdle()
        assertTrue(exists(PAGE_PASSED_ESTIMATE))
    }

    // Until when it can be collected.

    /** The demo with New trainers and Moon lamp at their pickup points, the carriers' last days to collect them given. */
    private fun waitingParcels(trainers: String?, lamp: String?): List<Parcel> {
        val ready = requireNotNull(DemoCards.parcel("New trainers").currentEvent)
        return DemoCards.parcels().map { parcel ->
            when {
                parcel.label.startsWith("New trainers") -> parcel.copy(pickupDeadline = trainers)
                parcel.label.startsWith("Moon lamp") -> parcel.copy(
                    pickupDeadline = lamp, trackingEvents = parcel.trackingEvents + ready.copy(id = UUID(0, 807), packageId = parcel.id),
                )
                else -> parcel
            }
        }
    }

    private fun says(name: String, words: String): Boolean {
        compose.onNodeWithTag(PARCEL_LIST).performScrollToNode(cardNamed(name))
        return words in compose.card(name).fetchSemanticsNode().config[SemanticsProperties.ContentDescription].single()
    }

    @Test
    fun aParcelAtItsPickupPointSaysUntilWhenOnItsCardAndItsPageCountedOnce() {
        CollectByShown.reset()
        show(parcels = waitingParcels(trainers = "2026-11-04", lamp = "2026-10-30"))
        val next = requireNotNull(deliveries.layout.next)
        // Under the status of the card at the list's top, and in the date's place on the others.
        for ((name, words) in listOf("New trainers" to "ollect by Wed 4 Nov", "Moon lamp" to "ollect by tomorrow")) {
            assertTrue(name, says(name, (if (next.label.startsWith(name)) "C" else "c") + words))
        }
        assertTrue(textExists("collect by"))
        compose.mainClock.advanceTimeBy(1_000)
        assertEquals(2, source.actions.count { it == "parcel-collect-by-shown" })

        compose.runOnUiThread { deliveries.navigator.open(DemoCards.parcel("New trainers").id) }
        settle()
        node(PAGE_COLLECT_BY).assertTextEquals("Collect by Wed 4 Nov")
        // Counted once that day for each parcel, its card and its page together.
        assertEquals(2, source.actions.count { it == "parcel-collect-by-shown" })
        CollectByShown.reset()
    }

    @Test
    fun theLastDayToCollectGoesOnceItHasPassedOrTheParcelIsCollected() {
        val trainers = DemoCards.parcel("New trainers")
        var shown by mutableStateOf(trainers.copy(pickupDeadline = "2026-10-29"))
        card({ shown })
        node(PAGE_COLLECT_BY).assertTextEquals("Last day to collect")
        for (parcel in listOf(
            trainers, trainers.copy(pickupDeadline = "2026-10-28"), shown.copy(archivedAt = "2026-10-29T09:00:00Z"),
            DemoCards.parcel("Coffee beans").copy(pickupDeadline = "2026-10-29"),
        )) {
            shown = parcel
            compose.waitForIdle()
            assertFalse(exists(PAGE_COLLECT_BY))
        }
    }

    @Test
    fun aCopyNoLongerUpdatedDoesNotSayUntilWhen() {
        CollectByShown.reset()
        val parcels = waitingParcels(trainers = "2026-11-04", lamp = null)
        val trainers = parcels.first { it.label.startsWith("New trainers") }
        show(session = AuthenticationState.Welcome, parcels = parcels) {
            isGuest = true
            frozen = setOf(trainers.id)
        }
        assertFalse(says("New trainers", "ollect by"))
        compose.runOnUiThread { deliveries.navigator.open(trainers.id) }
        settle()
        assertTrue(exists(PAGE_STATUS))
        assertFalse(exists(PAGE_COLLECT_BY))
        assertEquals(0, source.actions.count { it == "parcel-collect-by-shown" })
        CollectByShown.reset()
    }

    // As src/components/ParcelDetail.toPoint.test.tsx and ParcelDetail.longWait.test.tsx.

    @Test
    fun aRoundToAPickupPointSaysSoOnItsCardAndItsPageCountedOnce() {
        ToPickupPointShown.reset()
        val chocolate = DemoCards.toPickupPoint()
        show(parcels = DemoCards.parcels().map { if (it.label == chocolate.label) chocolate else it })
        assertTrue(says(chocolate.label, "On its way to the pickup point"))
        assertFalse(says(chocolate.label, "Out for delivery"))
        compose.mainClock.advanceTimeBy(1_000)
        compose.runOnUiThread { deliveries.navigator.open(chocolate.id) }
        settle()
        node(PAGE_STATUS).assertTextEquals("On its way to the pickup point")
        // The rail's step says so too, for a reader who hears it.
        val rail = SemanticsMatcher("a journey rail") { it.config.getOrNull(SemanticsProperties.StateDescription).orEmpty().endsWith("On its way to the pickup point") }
        assertTrue(compose.onAllNodes(rail).fetchSemanticsNodes().isNotEmpty())
        compose.mainClock.advanceTimeBy(1_000)
        assertEquals(1, source.actions.count { it == "parcel-to-point-shown" })
        ToPickupPointShown.reset()
    }

    @Test
    fun aParcelLongAtItsPickupPointSaysSinceWhenOnItsPageAloneCountedOnce() {
        LongWaitShown.reset()
        show(parcels = longWaiting())
        assertFalse(says("New trainers", "aiting since"))
        assertEquals(0, source.actions.count { it == "parcel-long-wait-shown" })
        open("New trainers")
        node(PAGE_LONG_WAIT).assertTextEquals("Waiting since Fri 2 Oct. It may have gone back to the sender.")
        compose.mainClock.advanceTimeBy(1_000)
        assertEquals(1, source.actions.count { it == "parcel-long-wait-shown" })
        LongWaitShown.reset()
    }

    @Test
    fun aCopyNoLongerUpdatedDoesNotSaySinceWhenItWaits() {
        LongWaitShown.reset()
        val parcels = longWaiting()
        val trainers = parcels.first { it.label.startsWith("New trainers") }
        show(session = AuthenticationState.Welcome, parcels = parcels) {
            isGuest = true
            frozen = setOf(trainers.id)
        }
        compose.runOnUiThread { deliveries.navigator.open(trainers.id) }
        settle()
        assertTrue(exists(PAGE_STATUS))
        assertFalse(exists(PAGE_LONG_WAIT))
        assertEquals(0, source.actions.count { it == "parcel-long-wait-shown" })
        LongWaitShown.reset()
    }

    /** The demo's parcels, the trainers at their pickup point since 2 October. */
    private fun longWaiting(): List<Parcel> = DemoCards.parcels().map { if (it.label.startsWith("New trainers")) DemoCards.longWaiting() else it }

    // A return in progress.

    /**
     * As ParcelCard.test.tsx and ParcelDetail.test.tsx: from the scan that started its return until it is back, a parcel's
     * card and page say "Return in progress", the page since when and whom to ask, with no estimate, and quote that scan.
     */
    @Test
    fun aReturnInProgressIsNamedOnItsCardAndItsPageCountedOnce() {
        ReturningShown.reset()
        val parcels = DemoCards.parcels().map { parcel ->
            if (!parcel.label.startsWith("Moon lamp")) return@map parcel
            val latest = parcel.trackingEvents.maxBy { DateParser.date(it.occurredAt)!! }
            val start = latest.copy(
                id = UUID.randomUUID(), stage = TrackingStage.Exception, description = "Refused by the recipient",
                occurredAt = DateParser.isoString(DateParser.date(latest.occurredAt)!!.plusSeconds(60)),
            )
            val moving = latest.copy(id = UUID.randomUUID(), stage = TrackingStage.InTransit, occurredAt = DateParser.isoString(DateParser.date(latest.occurredAt)!!.plusSeconds(120)))
            parcel.copy(trackingEvents = parcel.trackingEvents + start + moving, returnScan = start.id, expectedDelivery = "2026-11-04")
        }
        show(parcels = parcels)
        assertEquals(1, compose.onAllNodes(hasText("Return in progress", substring = true), useUnmergedTree = true).fetchSemanticsNodes().size)
        compose.mainClock.advanceTimeBy(1_000)
        assertEquals(1, source.actions.count { it == "parcel-returning-shown" })
        open("Moon lamp")
        val lamp = parcels.first { it.label.startsWith("Moon lamp") }
        node(PAGE_DATE).assertTextEquals(requireNotNull(Localizer(AppLanguage.En, variant = "android").parcelReturningSince(lamp, CAPTURED)))
        assertTrue(textExists("is taking it back to the sender. Contact the sender about a refund or a new delivery."))
        assertTrue(exists(PAGE_CARRIER_SAYS))
        assertTrue(textExists("Refused by the recipient"))
        assertFalse(textExists("Needs attention"))
        assertFalse(textExists("Expected: "))
        compose.mainClock.advanceTimeBy(1_000)
        assertEquals(1, source.actions.count { it == "parcel-returning-shown" })
        ReturningShown.reset()
    }

    // As ParcelPage.test.tsx: a parcel that goes back says why under its status, by the scan the server names.
    @Test
    fun aParcelThatGoesBackSaysWhyOnItsPageCountedOnce() {
        ReturnReasonShown.reset()
        val parcels = DemoCards.parcels().map { parcel ->
            if (!parcel.label.startsWith("Moon lamp")) return@map parcel
            val latest = parcel.trackingEvents.maxBy { DateParser.date(it.occurredAt)!! }
            fun scan(stage: TrackingStage, words: String, seconds: Long) = latest.copy(
                id = UUID.randomUUID(), stage = stage, description = words,
                occurredAt = DateParser.isoString(DateParser.date(latest.occurredAt)!!.plusSeconds(seconds)),
            )
            val missed = scan(TrackingStage.FailedAttempt, "Nobody was at home", 60)
            val start = scan(TrackingStage.Exception, "Return to sender", 120)
            parcel.copy(trackingEvents = parcel.trackingEvents + missed + start, returnScan = start.id, returnReasonScan = missed.id)
        }
        show(parcels = parcels)
        compose.mainClock.advanceTimeBy(1_000)
        assertEquals(0, source.actions.count { it == "parcel-return-reason-shown" })
        open("Moon lamp")
        val lamp = parcels.first { it.label.startsWith("Moon lamp") }
        val line = requireNotNull(Localizer(AppLanguage.En, variant = "android").parcelReturnReason(lamp, CAPTURED))
        assertTrue(line.endsWith(" · Nobody was at home"))
        node(PAGE_RETURN_REASON).assertTextEquals(line)
        compose.mainClock.advanceTimeBy(1_000)
        assertEquals(1, source.actions.count { it == "parcel-return-reason-shown" })
        ReturnReasonShown.reset()
        ReturningShown.reset()
    }

    /**
     * As ParcelDetail.returning.test.tsx: with a carrier that is not known to say when the sender has it, the card and the
     * page say "Sent back" once the return is under way, counted apart from "Return in progress".
     */
    @Test
    fun aParcelSentBackSaysSoOnItsCardAndItsPageCountedOnce() {
        ReturningShown.reset()
        SentBackShown.reset()
        val parcels = DemoCards.parcels().map { parcel ->
            if (!parcel.label.startsWith("Moon lamp")) return@map parcel
            val latest = parcel.trackingEvents.maxBy { DateParser.date(it.occurredAt)!! }
            val start = latest.copy(
                id = UUID.randomUUID(), stage = TrackingStage.Exception, description = "Refused by the recipient",
                occurredAt = DateParser.isoString(DateParser.date(latest.occurredAt)!!.plusSeconds(60)),
            )
            parcel.copy(trackingEvents = parcel.trackingEvents + start, returnScan = start.id, sentBack = true)
        }
        show(parcels = parcels)
        assertEquals(1, compose.onAllNodes(hasText("Sent back", substring = true), useUnmergedTree = true).fetchSemanticsNodes().size)
        compose.mainClock.advanceTimeBy(1_000)
        open("Moon lamp")
        assertTrue(textExists("Sent back"))
        assertFalse(textExists("Return in progress"))
        assertTrue(textExists("is taking it back to the sender. Contact the sender about a refund or a new delivery."))
        compose.mainClock.advanceTimeBy(1_000)
        assertEquals(1, source.actions.count { it == "parcel-sent-back-shown" })
        assertEquals(0, source.actions.count { it == "parcel-returning-shown" })
        SentBackShown.reset()
    }

    /**
     * As ParcelPage.test.tsx: where the shop alone says so, the page quotes the shop, and says neither that a carrier takes
     * the parcel back nor since when.
     */
    @Test
    fun aReturnTheShopTellsOfNamesTheShopAndNoCarrierTakingItBack() {
        val parcels = DemoCards.parcels().map { parcel ->
            if (!parcel.label.startsWith("Moon lamp")) return@map parcel
            val latest = parcel.trackingEvents.maxBy { DateParser.date(it.occurredAt)!! }
            val start = latest.copy(
                id = UUID.randomUUID(), stage = TrackingStage.Exception, description = "Return started",
                occurredAt = DateParser.isoString(DateParser.date(latest.occurredAt)!!.plusSeconds(60)),
            )
            parcel.copy(
                trackingEvents = parcel.trackingEvents + start, returnScan = start.id,
                shop = ParcelShop(site = "amazon.fr", returned = ShopReturn.UnderWay), fromShop = FromShop(ShopId.Amazon, "Amazon"),
            )
        }
        show(parcels = parcels)
        open("Moon lamp")
        assertTrue(textExists("Return in progress"))
        assertFalse(exists(PAGE_DATE))
        assertFalse(textExists("is taking it back to the sender"))
        assertTrue(textExists("What Amazon says"))
        assertTrue(textExists("Return started"))
        ReturningShown.reset()
    }

    // The quiet note.

    /** Cat tree as it was when its scans stopped, a week before the captures: still in transit, and quiet since. */
    private fun quietParcels(): List<Parcel> {
        val cutoff = CAPTURED.minus(Duration.ofHours(170))
        return DemoCards.parcels().map { parcel ->
            if (!parcel.label.startsWith("Cat tree")) return@map parcel
            parcel.copy(trackingEvents = parcel.trackingEvents.filter { DateParser.date(it.occurredAt)!! <= cutoff })
        }
    }

    @Test
    fun aQuietParcelSaysWhyAndItsHelpLinkOpensTheCarriersPageAndIsCounted() {
        val parcels = quietParcels()
        assertEquals(ParcelAttention.Stalled, parcels.first { it.label.startsWith("Cat tree") }.attention(CAPTURED))
        show(parcels = parcels)
        open("Cat tree")
        node(PAGE_QUIET).performScrollTo()
        assertTrue(textExists("Parcels often go quiet"))
        val help = compose.onNode(hasText("Get help from", substring = true) and hasClickAction() and hasAnyAncestor(hasTestTag(PAGE_QUIET)))
        help.performClick()
        compose.waitForIdle()
        assertEquals(1, source.actions.count { it == "parcel-carrier-help" })
        val started = shadowOf(ApplicationProvider.getApplicationContext<Application>()).nextStartedActivity
        assertEquals(Intent.ACTION_VIEW, started.action)
        assertTrue(started.dataString!!.startsWith("https://"))
    }

    /**
     * On the reader's own quiet parcel, the note offers to mark it delivered, counted once as the page opens on it and as
     * it is tapped; the parcel then reads delivered, with no quiet note. Someone else's parcel is offered nothing.
     */
    @Test
    fun aQuietParcelOfTheReadersOwnOffersToMarkItDelivered() {
        show(parcels = quietParcels())
        open("Cat tree")
        node(PAGE_QUIET).performScrollTo()
        assertTrue(textExists("Already have it? Mark as delivered"))
        assertEquals(1, source.actions.count { it == "parcel-mark-delivered-quiet-shown" })
        compose.onNodeWithTag(QUIET_HAVE_IT, useUnmergedTree = true).performClick()
        compose.mainClock.advanceTimeBy(1_000)
        compose.waitForIdle()
        val cat = source.parcels.value.first { it.label.startsWith("Cat tree") }
        assertEquals(listOf(cat.id to true), source.marks)
        val at = source.actions.indexOf("parcel-mark-delivered-quiet")
        assertEquals(DeliveryAnalytics.Outcome.Success, source.outcomes[at])
        assertEquals(TrackingStage.Delivered, cat.currentStage)
        assertFalse(exists(PAGE_QUIET))
        assertEquals(1, source.actions.count { it == "parcel-mark-delivered-quiet-shown" })
    }

    @Test
    fun someoneElsesQuietParcelOffersNoMark() {
        val parcels = quietParcels()
        show(parcels = parcels)
        source.viewerLinks = mapOf(parcels.first { it.label.startsWith("Cat tree") }.id to "22222222222A")
        open("Cat tree")
        node(PAGE_QUIET).performScrollTo()
        assertFalse(textExists("Already have it? Mark as delivered"))
        assertTrue(source.actions.none { it.startsWith("parcel-mark-delivered") })
    }

    @Test
    fun aLabelTheSenderHasKeptForDaysHasNoQuietNote() {
        val parcels = quietParcels().map { parcel ->
            if (!parcel.label.startsWith("Cat tree")) parcel else parcel.copy(trackingEvents = parcel.trackingEvents.map { it.copy(stage = TrackingStage.Registered) })
        }
        assertEquals(ParcelAttention.Stalled, parcels.first { it.label.startsWith("Cat tree") }.attention(CAPTURED))
        show(parcels = parcels)
        open("Cat tree")
        assertTrue(textExists("hasn’t handed it"))
        assertFalse(exists(PAGE_QUIET))
    }

    /**
     * The demo list with Cat tree at its label, its carrier GZYL, which writes the whole timeline ahead, with `written`;
     * Peek stopped checking it at `checksStoppedAt`.
     */
    private fun preWritten(written: List<PlannedTrackingEvent>? = null, checksStoppedAt: String? = null): List<Parcel> = quietParcels().map { parcel ->
        if (!parcel.label.startsWith("Cat tree")) {
            parcel
        } else {
            parcel.copy(
                trackingEvents = parcel.trackingEvents.map { it.copy(stage = TrackingStage.Registered) },
                writtenAheadBy = CarrierId.Gzyl,
                writtenAheadEvents = written,
                checksStoppedAt = checksStoppedAt,
            )
        }
    }

    // As src/components/ParcelCard.test.tsx and ParcelDetail.writtenAhead.test.tsx.
    @Test
    fun aLabelWhoseCarrierWroteTheRestAheadSaysItsCarrierPostsAScheduleOnItsCardAndItsPageCountedOnce() {
        WrittenAheadShown.reset()
        show(parcels = preWritten())
        // The card's flag says it, in place of how long the parcel has been quiet.
        assertEquals(1, compose.onAllNodes(hasText("GZYL posts a schedule, not real scans"), useUnmergedTree = true).fetchSemanticsNodes().size)
        compose.mainClock.advanceTimeBy(1_000)
        assertEquals(1, source.actions.count { it == "parcel-written-ahead-shown" })
        open("Cat tree")
        // Under the status, then the history's line, that the steps are the carrier's schedule.
        node(PAGE_WRITTEN_AHEAD).assertTextEquals("GZYL posts a schedule, not real scans. The parcel may not be there yet.")
        assertTrue(textExists("GZYL’s schedule, not real scans."))
        assertFalse(textExists("Written in advance for"))
        assertFalse(textExists("hasn’t handed it"))
        assertFalse(textExists("ask the seller"))
        assertFalse(textExists("contact the seller"))
        assertFalse(exists(PAGE_QUIET))
        // Counted once that day for the parcel, its card and its page together.
        compose.mainClock.advanceTimeBy(1_000)
        assertEquals(1, source.actions.count { it == "parcel-written-ahead-shown" })
        WrittenAheadShown.reset()
    }

    // As ParcelDetail.writtenAhead.test.tsx: with a step GZYL wrote ahead past the label, the card's flag and the page
    // say it posts a schedule, the rail dashed on to that step's stage, which stands in the history alone.
    @Test
    fun aWrittenStepPastTheScansSaysItsCarrierPostsAScheduleDashedOnTheRailCountedOnce() {
        WrittenAheadShown.reset()
        WrittenAheadStepShown.reset()
        val departed = PlannedTrackingEvent(description = "Departed the origin facility", stage = TrackingStage.InTransit, occurredAt = "2026-10-25T07:00:00Z")
        show(parcels = preWritten(listOf(departed)))
        val flag = "GZYL posts a schedule, not real scans"
        assertEquals(1, compose.onAllNodes(hasText(flag), useUnmergedTree = true).fetchSemanticsNodes().size)
        assertFalse(textExists("25 Oct"))
        compose.mainClock.advanceTimeBy(1_000)
        assertEquals(1, source.actions.count { it == "parcel-written-ahead-step-shown" })
        open("Cat tree")
        node(PAGE_WRITTEN_AHEAD).assertTextEquals("GZYL posts a schedule, not real scans. The parcel may not be there yet.")
        // Still checked on its own: nothing says Peek stopped.
        assertFalse(exists(PAGE_CHECKS_STOPPED))
        // The status stays the scans'; the rail is filled to the label and dashed on to the written transit.
        assertEquals("##~~..", compose.onNode(SemanticsMatcher.keyIsDefined(JourneySteps)).fetchSemanticsNode().config[JourneySteps])
        assertTrue(textExists("Written in advance for"))
        compose.mainClock.advanceTimeBy(1_000)
        assertEquals(1, source.actions.count { it == "parcel-written-ahead-step-shown" })
        assertEquals(0, source.actions.count { it == "parcel-written-ahead-shown" })
        WrittenAheadShown.reset()
        WrittenAheadStepShown.reset()
    }

    // As ParcelDetail.writtenAhead.test.tsx: once Peek stopped checking the parcel on its own, the card's flag and the page
    // say so, the page on a line of its own under the schedule's; counted as that line.
    @Test
    fun aParcelPeekStoppedCheckingSaysSoOnItsCardAndUnderTheScheduleOnItsPage() {
        WrittenAheadShown.reset()
        WrittenAheadStepShown.reset()
        val delivered = PlannedTrackingEvent(description = "Delivered", stage = TrackingStage.Delivered, occurredAt = "2026-10-27T07:00:00Z")
        show(parcels = preWritten(listOf(delivered), checksStoppedAt = "2026-10-28T08:00:00Z"))
        assertEquals(1, compose.onAllNodes(hasText("GZYL’s schedule, not real scans · Peek stopped checking"), useUnmergedTree = true).fetchSemanticsNodes().size)
        open("Cat tree")
        node(PAGE_WRITTEN_AHEAD).assertTextEquals("GZYL posts a schedule, not real scans. The parcel may not be there yet.")
        node(PAGE_CHECKS_STOPPED).assertTextEquals("Peek stopped checking: this carrier adds no real scans.")
        compose.mainClock.advanceTimeBy(1_000)
        assertEquals(1, source.actions.count { it == "parcel-written-ahead-step-shown" })
        WrittenAheadShown.reset()
        WrittenAheadStepShown.reset()
    }

    @Test
    fun aPreWrittenDeliveryUnderTheLineSaysOnlyWhoToAskAndItsStepsShowOpen() {
        val written = PlannedTrackingEvent(description = "Delivered", stage = TrackingStage.Delivered, occurredAt = "2026-10-01T07:00:00Z")
        // GZYL stands for a carrier that writes its route ahead and has no help page, whatever the catalog gives it.
        show(parcels = preWritten(listOf(written)), identities = helpPageIdentities(CarrierId.Gzyl.rawValue to null))
        open("Cat tree")
        node(PAGE_WRITTEN_AHEAD).assertTextEquals("GZYL posts a schedule, not real scans. The parcel may not be there yet.")
        assertTrue(textExists("If you have any questions, contact the seller."))
        assertFalse(textExists("GZYL shows estimates rather than real scans"))
        // The step it wrote shows at first, greyed apart from the scans.
        assertTrue(textExists("Written in advance for"))
    }

    @Test
    fun aDeliveryTheCarrierWroteAheadSaysToAskTheSeller() {
        val written = PlannedTrackingEvent(description = "Delivered", stage = TrackingStage.Delivered, occurredAt = "2026-10-01T07:00:00Z")
        // Past the order's registration: the written steps are estimates, folded in the history.
        val parcels = quietParcels().map { parcel ->
            if (!parcel.label.startsWith("Cat tree")) parcel else parcel.copy(writtenAheadBy = CarrierId.Gzyl, writtenAheadEvents = listOf(written))
        }
        // GZYL stands for a carrier that writes its route ahead and has no help page, whatever the catalog gives it.
        show(parcels = parcels, identities = helpPageIdentities(CarrierId.Gzyl.rawValue to null))
        open("Cat tree")
        assertTrue(textExists("GZYL shows estimates rather than real scans. If you have any questions, contact the seller."))
        assertFalse(exists(PAGE_WRITTEN_AHEAD))
        assertFalse(textExists("posts a schedule"))
        assertFalse(textExists("Written in advance for"))
    }

    @Test
    fun aMovingParcelHasNoQuietNote() {
        show()
        open("Birthday gift")
        assertFalse(exists(PAGE_QUIET))
    }

    /** `parcel`'s quiet note on its own, as the page draws it, `onHelp` called by its link, its carriers [identities]'. */
    private fun quietNote(parcel: Parcel, identities: CarrierIdentities = DemoCards.identities, onHelp: () -> Unit = {}) {
        compose.setContent {
            CardHost(identities = identities) { ParcelQuietNote(parcel, Color.Blue, onHelp, Modifier.testTag(PAGE_QUIET)) }
        }
        compose.waitForIdle()
    }

    private val helpLink get() = compose.onNode(hasText("Get help from", substring = true) and hasClickAction())

    @Test
    fun threeWeeksAfterItsLastScanTheQuietNoteSaysToAskTheSellerItsHelpStill() {
        val quiet = quietParcels().first { it.label.startsWith("Cat tree") }
        val last = DateParser.date(quiet.currentEvent!!.occurredAt)!!
        /** Cat tree with its scans moved back, its last one `ago` before the captures. */
        fun lastScanned(ago: Duration): Parcel {
            val shift = Duration.between(CAPTURED.minus(ago), last)
            return quiet.copy(
                trackingEvents = quiet.trackingEvents.map { it.copy(occurredAt = DateParser.isoString(DateParser.date(it.occurredAt)!!.minus(shift))) },
            )
        }
        var noted by mutableStateOf(lastScanned(Duration.ofDays(21)))
        compose.setContent {
            CardHost { ParcelQuietNote(noted, Color.Blue, {}, Modifier.testTag(PAGE_QUIET)) }
        }
        compose.waitForIdle()
        assertTrue(textExists("Nothing new for over three weeks. If it still hasn’t arrived, ask the seller."))
        assertFalse(textExists("Parcels often go quiet"))
        assertTrue(textExists("Get help from"))
        // A minute short of three weeks, it may still be on its way.
        noted = lastScanned(Duration.ofDays(21).minusMinutes(1))
        compose.waitForIdle()
        assertTrue(textExists("Parcels often go quiet"))
        assertFalse(textExists("three weeks"))
    }

    @Test
    fun aCarrierThatLeavesOutTheJourneyAbroadIsSaidToAndItsHelpIsOffered() {
        val parcel = quietParcels().first { it.label.startsWith("Cat tree") }
            .copy(carrier = CarrierId.SpringGDS, trackingNumber = "100000000000000001", carrierData = null)
        val catalog = DemoCards.identities.catalog
        assertTrue(catalog.hidesDestinationLeg(parcel))
        quietNote(parcel)
        assertTrue(textExists("Parcels often go quiet"))
        assertTrue(textExists("doesn’t track it in the destination country"))
        assertTrue(textExists("Get help from ${catalog.helpLink(parcel, AppLanguage.En)!!.name}"))
    }

    @Test
    fun aCarrierWithoutAHelpPageHasNoLink() {
        quietNote(
            quietParcels().first { it.label.startsWith("Cat tree") }.copy(carrier = CarrierId.Yunexpress, carrierData = null),
            identities = helpPageIdentities(CarrierId.Yunexpress.rawValue to null),
        )
        assertTrue(textExists("Parcels often go quiet"))
        assertFalse(textExists("Get help from"))
        compose.onAllNodes(hasClickAction()).assertCountEquals(0)
    }

    @Test
    fun withoutABrowserTheHelpLinkIsCountedAndOpensNothing() {
        shadowOf(ApplicationProvider.getApplicationContext<Application>()).checkActivities(true)
        var helps = 0
        quietNote(quietParcels().first { it.label.startsWith("Cat tree") }) { helps++ }
        helpLink.performClick()
        compose.waitForIdle()
        assertEquals(1, helps)
    }

    // Reduce Motion.

    /** The bell's pixels a few frames after a tap, and once it has settled. */
    private fun bellFrames(): Pair<IntArray, IntArray> {
        open("Birthday gift")
        val bell = compose.onNodeWithTag(PAGE_BELL, useUnmergedTree = true)
        compose.mainClock.autoAdvance = false
        bell.performClick()
        repeat(4) { compose.mainClock.advanceTimeByFrame() }
        val early = compose.drawn(bell)
        compose.mainClock.advanceTimeBy(1_000)
        val late = compose.drawn(bell)
        compose.mainClock.autoAdvance = true
        return early to late
    }

    @Test
    fun theBellRingsAndDrawsItsLineIn() {
        show()
        val (early, late) = bellFrames()
        assertFalse(early.contentEquals(late))
    }

    @Test
    fun underReduceMotionTheBellStaysStillAndItsLineIsThereAtOnce() {
        show(reduceMotion = true)
        val (early, late) = bellFrames()
        assertArrayEquals(late, early)
        assertEquals(listOf(gift to true), source.mutes)
    }

    /**
     * How far, across, the middle of the bell's lip has moved since `rest`, in pixels, in its left half: the part
     * neither the line that strikes it out nor its sound lines cross. The button is 44 square, the bell 18 in its middle.
     */
    private fun lipMoved(rest: IntArray, now: IntArray, width: Int): Double {
        val unit = compose.density.density
        val inset = (44 - 18) / 2f
        fun middle(pixels: IntArray): Double {
            val paper = pixels[0]
            var sum = 0.0
            var count = 0
            for (y in ((inset + 11.5f) * unit).toInt() until ((inset + 17f) * unit).toInt()) {
                for (x in (inset * unit).toInt() until ((inset + 8.5f) * unit).toInt()) {
                    val pixel = pixels[y * width + x]
                    val far = (0..2).sumOf { abs((pixel shr (it * 8) and 0xFF) - (paper shr (it * 8) and 0xFF)) }
                    if (far > 60) {
                        sum += x
                        count++
                    }
                }
            }
            check(count > 0) { "No lip drawn" }
            return sum / count
        }
        return middle(now) - middle(rest)
    }

    @Test
    fun onceSavedTheBellSwingsTheWayItsNewStateDoes() {
        show()
        open("Birthday gift")
        val bell = compose.onNodeWithTag(PAGE_BELL, useUnmergedTree = true)
        val width = bell.fetchSemanticsNode().boundsInRoot.width.toInt()
        fun swing(): Double {
            val rest = compose.drawn(bell)
            compose.mainClock.autoAdvance = false
            bell.performClick()
            repeat(7) { compose.mainClock.advanceTimeByFrame() }
            val ringing = compose.drawn(bell)
            compose.mainClock.advanceTimeBy(1_000)
            compose.mainClock.autoAdvance = true
            compose.waitForIdle()
            return lipMoved(rest, ringing, width)
        }
        // Muted, it first nods back by 7 degrees, its lip going right; on again, it swings forward by 17, its lip going
        // left.
        val muting = swing()
        assertEquals(listOf(gift to true), source.mutes)
        assertTrue("The lip moved $muting", muting > 0.5)
        val unmuting = swing()
        assertEquals(listOf(gift to true, gift to false), source.mutes)
        assertTrue("The lip moved $unmuting", unmuting < -0.5)
    }

    /**
     * The route's pixels before its picture comes, two frames after the frame that first shows it, and once it has
     * settled, on a card whose scans no map has drawn yet, so its picture is made then, as a page's is the first time.
     */
    private fun routeFrames(reduceMotion: Boolean): Triple<IntArray, IntArray, IntArray> {
        val birthday = DemoCards.parcel("Birthday gift")
        // New scans for each try, so each try's route is a new one whose picture no map has made.
        var attempt by mutableIntStateOf(0)
        fun parcel(attempt: Int) = birthday.copy(
            trackingEvents = birthday.trackingEvents.map {
                it.copy(id = UUID.nameUUIDFromBytes("entrance $reduceMotion $attempt ${it.id}".toByteArray()))
            },
        )
        var pictured = false
        compose.waitsForMaps()
        compose.mainClock.autoAdvance = false
        compose.setContent {
            CompositionLocalProvider(LocalMapSceneWatch provides { _, _ -> pictured = true }) {
                CardHost(reduceMotion = reduceMotion) {
                    key(attempt) {
                        LivePassCard(
                            parcel(attempt), WorldAtlases.loadedOrNull(), sample = false, readerLink = false, bell = null, working = false,
                            onMap = {}, onEditCarrier = { _, _ -> }, onRename = {}, onShare = {},
                        )
                    }
                }
            }
        }
        // The picture is made off the main thread while the frames that first show the route are made: on a busy
        // machine it can come with them, and then the card shows it from its first frame. The card starts again then,
        // with new scans, until a frame shows the route without its picture.
        lateinit var blank: IntArray
        while (true) {
            var frames = 0
            do {
                check(frames++ < 10) { "No route" }
                compose.mainClock.advanceTimeByFrame()
            } while (!exists(PAGE_ROUTE))
            blank = compose.drawn(compose.onNodeWithTag(PAGE_ROUTE))
            if (!pictured) break
            check(attempt < 4) { "The route came with the frame that first showed it each time" }
            attempt++
            pictured = false
            Snapshot.sendApplyNotifications()
        }
        val route = compose.onNodeWithTag(PAGE_ROUTE)
        // Its picture is made off the main thread, which a busy machine slows: the frames wait for the one that first
        // shows it, as the test's clock moves no fade on before then.
        val until = System.nanoTime() + 10_000_000_000
        while (!pictured) {
            check(System.nanoTime() < until) { "No picture of the route" }
            Thread.sleep(5)
            compose.waitForIdle()
            compose.mainClock.advanceTimeByFrame()
        }
        repeat(2) { compose.mainClock.advanceTimeByFrame() }
        val early = compose.drawn(route)
        compose.mainClock.advanceTimeBy(1_000)
        val late = compose.drawn(route)
        compose.mainClock.autoAdvance = true
        return Triple(blank, early, late)
    }

    /** How unlike `a` and `b` are: the sum of their channels' differences. */
    private fun unlike(a: IntArray, b: IntArray): Long =
        a.indices.sumOf { i -> (0..2).sumOf { abs((a[i] shr (it * 8) and 0xFF) - (b[i] shr (it * 8) and 0xFF)) }.toLong() }

    @Test
    fun theRouteFadesInOnceDrawn() {
        val (blank, early, late) = routeFrames(reduceMotion = false)
        val whole = unlike(blank, late)
        assertTrue("The route came before the test saw the card without it", whole > 0)
        assertTrue("${unlike(blank, early)} of $whole", unlike(blank, early) < whole / 2)
    }

    @Test
    fun underReduceMotionTheRouteIsThereAtOnce() {
        val (blank, early, late) = routeFrames(reduceMotion = true)
        val whole = unlike(blank, late)
        assertTrue("The route came before the test saw the card without it", whole > 0)
        assertTrue("${unlike(blank, early)} of $whole", unlike(blank, early) > whole * 0.95)
    }

    // The map.

    @Test
    fun theGlobeOpensTheMapCountedOnceAndItsButtonClosesIt() {
        show()
        open("Birthday gift")
        node(PAGE_GLOBE).assertIsEnabled().performClick()
        settle()
        assertEquals(1, source.actions.count { it == "parcel-map-open" })
        node(MAP_COVER).assertExists()
        val label = node(MAP_COVER_MAP).fetchSemanticsNode().config.getOrNull(SemanticsProperties.ContentDescription)?.single()
        assertTrue("Label $label", label!!.startsWith("Map of the journey from "))
        // Under nothing on the robot's window: the button 14 below its top and 14 in from its side, the summary 12
        // above its foot and in from each side.
        val close = bounds(MAP_CLOSE)
        assertEquals(14f, close.top.value, 0.5f)
        assertEquals(390f - 14f, close.right.value, 0.5f)
        assertEquals(44f, (close.right - close.left).value, 0.5f)
        val bar = bounds(MAP_BAR)
        assertEquals(844f - 12f, bar.bottom.value, 0.5f)
        assertEquals(12f, bar.left.value, 0.5f)
        assertEquals(390f - 12f, bar.right.value, 0.5f)

        node(MAP_CLOSE).performClick()
        settle()
        assertFalse(exists(MAP_COVER))
        assertNull(deliveries.mapCover)
        assertTrue(exists(PAGE_CONTENT))
        assertEquals(1, source.actions.count { it == "parcel-map-open" })
    }

    @Test
    fun aTapOnTheRouteOpensTheMapAndBackClosesIt() {
        show()
        open("Birthday gift")
        node(PAGE_ROUTE).performClick()
        settle()
        assertEquals(1, source.actions.count { it == "parcel-map-open" })
        node(MAP_COVER).assertExists()
        compose.runOnUiThread { compose.activity.onBackPressedDispatcher.onBackPressed() }
        settle()
        assertFalse(exists(MAP_COVER))
        // Back closed the map, not the page.
        assertTrue(exists(PAGE_CONTENT))
    }

    @Test
    fun theMapSwitchesBetweenTheJourneyAndCloseBy() {
        val atlas = runBlocking { WorldAtlases.load().await() }!!
        val parcel = DemoCards.parcels().first { it.archivedAt == null && ParcelRoute(it, atlas, AppLanguage.En).hasNearView }
        show()
        open(parcel.label)
        node(PAGE_GLOBE).performClick()
        settle()
        val journey = compose.onNode(hasText("Journey") and hasClickAction())
        journey.assertContentDescriptionEquals("Map view")
        val nearby = compose.onNode(hasText("Nearby") and hasClickAction())
        nearby.performClick()
        compose.waitForIdle()
        nearby.assertIsSelected()
        journey.assertIsNotSelected()
        journey.performClick()
        compose.waitForIdle()
        journey.assertIsSelected()
        nearby.assertIsNotSelected()
    }

    @Test
    fun theMapGoesWithItsParcel() {
        show()
        open("Birthday gift")
        node(PAGE_GLOBE).performClick()
        settle()
        source.parcels.value = source.parcels.value.filterNot { it.id == gift }
        settle()
        assertFalse(exists(MAP_COVER))
        assertNull(deliveries.mapCover)
    }

    @Test
    fun theMapGoesWithItsPage() {
        show()
        open("Birthday gift")
        node(PAGE_GLOBE).performClick()
        settle()
        // As a notification opens another parcel.
        compose.runOnUiThread { deliveries.navigator.open(DemoCards.parcel("Moon lamp").id) }
        settle()
        assertFalse(exists(MAP_COVER))
        assertNull(deliveries.mapCover)
        assertTrue(textExists("Moon lamp"))
    }

    @Test
    fun theMapStaysUpAsTheWindowIsMadeAgainWithoutComingUpAgain() {
        val recreation = Recreation(compose)
        show(recreation = recreation)
        open("Birthday gift")
        node(PAGE_GLOBE).performClick()
        settle()
        recreation.recreate()
        // Back with the shell's layers, at rest from the frame it shows in.
        var frames = 0
        while (!exists(MAP_COVER)) {
            check(frames++ < 5) { "The map didn't come back" }
            compose.mainClock.advanceTimeByFrame()
        }
        assertEquals(MapCoverRequest(gift), deliveries.mapCover)
        assertEquals(14f, bounds(MAP_CLOSE).top.value, 0.5f)
        compose.mainClock.autoAdvance = true
        node(MAP_CLOSE).performClick()
        settle()
        assertFalse(exists(MAP_COVER))
        assertNull(deliveries.mapCover)
        assertTrue(exists(PAGE_CONTENT))
    }

    /** The open map's pixels, and again 0.7 s on. */
    private fun mapFrames(reduceMotion: Boolean): Pair<IntArray, IntArray> {
        show(reduceMotion = reduceMotion)
        open("Birthday gift")
        // A pulse runs only on a clock the test moves itself: on one that runs by itself, Compose's tests stop it.
        compose.mainClock.autoAdvance = false
        node(PAGE_GLOBE).performClick()
        compose.mainClock.advanceTimeBy(1_000)
        // The map's close-ups, its pack and then its tiles, are drawn off the main thread: let them come in first.
        repeat(4) {
            compose.waitForIdle()
            compose.mainClock.advanceTimeByFrame()
        }
        val map = node(MAP_COVER_MAP)
        val first = compose.drawn(map)
        compose.mainClock.advanceTimeBy(700)
        val later = compose.drawn(map)
        compose.mainClock.autoAdvance = true
        return first to later
    }

    @Test
    fun theMapPulsesAtTheParcelsPlace() {
        val (first, later) = mapFrames(reduceMotion = false)
        assertFalse(first.contentEquals(later))
    }

    @Test
    fun underReduceMotionTheMapComesUpAndStaysStill() {
        val (first, later) = mapFrames(reduceMotion = true)
        assertArrayEquals(first, later)
    }

    /** A foldable in book posture, its hinge 350 in from the window's left. */
    @Test
    @Config(qualifiers = "w700dp-h840dp-xhdpi")
    fun besideAnUprightHingeTheSummaryKeepsToTheSecondHalf() {
        show()
        val hinge = FoldingFeature(
            compose.activity, center = 700, size = 0, state = androidx.window.layout.FoldingFeature.State.HALF_OPENED,
            orientation = Orientation.VERTICAL,
        )
        fold.overrideWindowLayoutInfo(TestWindowLayoutInfo(listOf(hinge)))
        compose.waitForIdle()
        open("Birthday gift")
        node(PAGE_GLOBE).performClick()
        settle()
        val bar = bounds(MAP_BAR)
        assertEquals(350f + 12f, bar.left.value, 0.5f)
        assertEquals(700f - 12f, bar.right.value, 0.5f)
        assertEquals(840f - 12f, bar.bottom.value, 0.5f)
    }

    /** A foldable half open on a table, its hinge 700 down the window's 840. */
    @Test
    @Config(qualifiers = "w700dp-h840dp-xhdpi")
    fun withALevelHingeTheSummaryKeepsUnderIt() {
        fontScale = 2f
        show()
        val hinge = FoldingFeature(
            compose.activity, center = 1400, size = 0, state = androidx.window.layout.FoldingFeature.State.HALF_OPENED,
            orientation = Orientation.HORIZONTAL,
        )
        fold.overrideWindowLayoutInfo(TestWindowLayoutInfo(listOf(hinge)))
        compose.waitForIdle()
        open("Birthday gift")
        node(PAGE_GLOBE).performClick()
        settle()
        // At the largest text it scrolls in the 140 under the hinge less 24, 12 under it and 12 above the foot, and is
        // centred, as without a hinge.
        val bar = bounds(MAP_BAR)
        assertEquals(840f - 12f, bar.bottom.value, 0.5f)
        assertEquals(140f - 24f, (bar.bottom - bar.top).value, 0.5f)
        assertEquals(350f, (bar.left.value + bar.right.value) / 2, 0.5f)
    }

    // TalkBack.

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

    private fun SemanticsNodeInteraction.hasTalkBackFocus(view: View): Boolean {
        val id = fetchSemanticsNode().id
        var focused = false
        compose.runOnUiThread { focused = view.accessibilityNodeProvider.createAccessibilityNodeInfo(id)?.isAccessibilityFocused == true }
        return focused
    }

    @Test
    fun talkBackGoesToTheMapAsItOpensAndBackToTheGlobeAsItCloses() {
        show(AuthenticationState.Welcome)
        val view = talkBack()
        open("Birthday gift")
        node(PAGE_GLOBE).performClick()
        settle()
        assertTrue(node(MAP_COVER_MAP).hasTalkBackFocus(view))
        // Nothing under the map is reached meanwhile.
        assertFalse(exists(PAGE_CONTENT))
        node(MAP_CLOSE).performClick()
        settle()
        assertTrue(node(PAGE_GLOBE).hasTalkBackFocus(view))
    }
}
