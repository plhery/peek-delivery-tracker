package com.plhery.peekdeliverytracker.ui.deliveries

import android.content.ClipboardManager
import android.content.ComponentName
import android.content.Intent
import android.content.IntentSender
import android.os.Looper
import android.service.chooser.ChooserResult
import android.view.accessibility.AccessibilityManager
import androidx.activity.ComponentActivity
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.luminance
import androidx.compose.ui.graphics.toPixelMap
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.ViewRootForTest
import androidx.compose.ui.semantics.ProgressBarRangeInfo
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.state.ToggleableState
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.SemanticsNodeInteraction
import androidx.compose.ui.test.assertContentDescriptionEquals
import androidx.compose.ui.test.assertIsEnabled
import androidx.compose.ui.test.assertIsFocused
import androidx.compose.ui.test.assertIsNotEnabled
import androidx.compose.ui.test.assertIsNotFocused
import androidx.compose.ui.test.captureToImage
import androidx.compose.ui.test.click
import androidx.compose.ui.test.getUnclippedBoundsInRoot
import androidx.compose.ui.test.hasAnyAncestor
import androidx.compose.ui.test.hasAnyDescendant
import androidx.compose.ui.test.hasProgressBarRangeInfo
import androidx.compose.ui.test.hasScrollAction
import androidx.compose.ui.test.hasTestTag
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.v2.createAndroidComposeRule
import androidx.compose.ui.test.longClick
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performImeAction
import androidx.compose.ui.test.performScrollToNode
import androidx.compose.ui.test.performSemanticsAction
import androidx.compose.ui.test.performTextReplacement
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.text.TextLayoutResult
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.height
import androidx.compose.ui.unit.width
import androidx.core.content.IntentCompat
import androidx.core.graphics.Insets
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.lifecycle.Lifecycle
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.core.AuthUser
import com.plhery.peekdeliverytracker.core.AuthenticationState
import com.plhery.peekdeliverytracker.core.DeliveryAnalytics
import com.plhery.peekdeliverytracker.core.JsonEncoder
import com.plhery.peekdeliverytracker.core.ParcelMenuItem
import com.plhery.peekdeliverytracker.core.ParcelSharePreview
import com.plhery.peekdeliverytracker.core.ParcelShareWords
import com.plhery.peekdeliverytracker.core.api.FromShop
import com.plhery.peekdeliverytracker.core.api.GiftWords
import com.plhery.peekdeliverytracker.core.api.ParcelShare
import com.plhery.peekdeliverytracker.core.api.ShareParcelRequest
import com.plhery.peekdeliverytracker.core.api.ShopId
import com.plhery.peekdeliverytracker.ui.PHONE
import com.plhery.peekdeliverytracker.ui.Recreation
import com.plhery.peekdeliverytracker.ui.RootHost
import com.plhery.peekdeliverytracker.ui.awaitFrame
import com.plhery.peekdeliverytracker.ui.sheet.SHEET_PANEL
import com.plhery.peekdeliverytracker.ui.theme.SensoryFeedback
import com.plhery.peekdeliverytracker.ui.theme.hapticFeedbackConstant
import java.io.IOException
import java.time.Duration
import java.util.UUID
import kotlin.math.abs
import kotlin.math.roundToInt
import kotlin.math.sign
import kotlinx.coroutines.CompletableDeferred
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import org.robolectric.util.ReflectionHelpers
import org.robolectric.util.ReflectionHelpers.ClassParameter

/**
 * A parcel's share sheet (B-S51–B-S57, B-ST32, B-SE01–B-SE03, B-H07, B-L08): opened from its pass's share button and
 * its card's menu, a reader link's page sharing its address at once; the link read, made, changed and stopped; the
 * switches shown at once and put back when the service refuses, and a switch's lens whole under the finger; the gift's
 * words within their limits; the address copied and handed to the system's share sheet, once at a time, counted once
 * an app is chosen; the keyboard and the navigation bar; the detents, the form on a tablet, the window made again, and
 * what TalkBack reads.
 */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = PHONE)
class ParcelShareTest {
    @get:Rule
    val compose = createAndroidComposeRule<ComponentActivity>()

    private lateinit var source: FakeDeliveries
    private lateinit var deliveries: DeliveriesState

    private val gift get() = DemoCards.parcel("Birthday gift").id

    /** The account the tests sign in with; the demo makes its links up. */
    private val reader = AuthenticationState.SignedIn(AuthUser(UUID(0, 7), email = "reader@example.com"))

    /** The gift's link, as the service would have it, showing nothing more than the journey. */
    private val giftLink = ParcelShare(id = "TestLink2345", showNumber = false, gift = false, createdAt = "2026-05-01T09:00:00Z")

    /** The demo's parcels in an account, or in the demo, made again by `recreation`. */
    private fun show(
        session: AuthenticationState = reader,
        fontScale: Float = 1f,
        recreation: Recreation? = null,
        prepare: FakeDeliveries.() -> Unit = {},
    ) {
        source = FakeDeliveries(DemoCards.parcels(), session).apply(prepare)
        compose.waitsForMaps()
        val content: @Composable () -> Unit = {
            val density = LocalDensity.current
            CompositionLocalProvider(LocalDensity provides Density(density.density, fontScale), LocalDeliveriesState provides { deliveries = it }) {
                RootHost(state = session, source = source, reduceMotion = false)
            }
        }
        if (recreation != null) recreation.setContent(content) else compose.setContent(content)
        compose.waitForIdle()
    }

    private fun settle() {
        compose.mainClock.advanceTimeBy(1_000)
        compose.waitForIdle()
    }

    /** The gift's page, then its pass's share button. */
    private fun openShare() {
        compose.openCard("Birthday gift")
        settle()
        node(PAGE_SHARE).performClick()
        settle()
    }

    private fun exists(tag: String): Boolean = compose.onAllNodes(hasTestTag(tag)).fetchSemanticsNodes().isNotEmpty()

    private fun node(tag: String): SemanticsNodeInteraction = compose.onNodeWithTag(tag)

    private fun state(tag: String): ToggleableState? = node(tag).fetchSemanticsNode().config.getOrNull(SemanticsProperties.ToggleableState)

    /** Whether the part tagged `tag`, or something in it, shows `text`. */
    private fun shows(tag: String, text: String): Boolean =
        compose.onAllNodes(hasText(text, substring = true) and (hasTestTag(tag) or hasAnyAncestor(hasTestTag(tag)))).fetchSemanticsNodes().isNotEmpty()

    /** A tap on the row's switch, at its trailing end. */
    private fun flip(tag: String) {
        node(tag).performTouchInput { click(Offset(width - 45.dp.toPx(), height / 2f)) }
        compose.waitForIdle()
    }

    private fun back() {
        compose.runOnUiThread { compose.activity.onBackPressedDispatcher.onBackPressed() }
        settle()
    }

    /** Whether the part tagged `tag`, or something in it, is in progress. */
    private fun spins(tag: String): Boolean = compose.onAllNodes(
        hasProgressBarRangeInfo(ProgressBarRangeInfo.Indeterminate) and (hasTestTag(tag) or hasAnyAncestor(hasTestTag(tag))),
        useUnmergedTree = true,
    ).fetchSemanticsNodes().isNotEmpty()

    /** The sheet's work, which the source keeps while it is open. */
    private fun work(): ParcelShareSheetWork = source.shares.sheet(deliveries.sharing!!.id)!!

    /** The system's share sheet the window last opened, or null. */
    private fun chooser(): Intent? = shadowOf(compose.activity).nextStartedActivity?.also { assertEquals(Intent.ACTION_CHOOSER, it.action) }

    /** The address the system's share sheet `chooser` was given. */
    private fun address(chooser: Intent): String? {
        val send = IntentCompat.getParcelableExtra(chooser, Intent.EXTRA_INTENT, Intent::class.java)!!
        assertEquals(Intent.ACTION_SEND, send.action)
        assertEquals("text/plain", send.type)
        return send.getStringExtra(Intent.EXTRA_TEXT)
    }

    /** What the window last handed to the system's share sheet: the address, or null. */
    private fun handedOut(): String? = chooser()?.let(::address)

    /** What the system's share sheet `chooser` sends where it went: from Android 15 under the chooser result's key. */
    private fun sender(chooser: Intent): IntentSender? =
        IntentCompat.getParcelableExtra(chooser, Intent.EXTRA_CHOOSER_RESULT_INTENT_SENDER, IntentSender::class.java)
            ?: IntentCompat.getParcelableExtra(chooser, Intent.EXTRA_CHOSEN_COMPONENT_INTENT_SENDER, IntentSender::class.java)

    /** The system's share sheet `chooser` says where it went, as it does through its sender: an app, or `went`. */
    private fun choose(chooser: Intent, went: Intent = Intent().putExtra(Intent.EXTRA_CHOSEN_COMPONENT, ComponentName("com.example.mail", "com.example.mail.Compose"))) {
        val sender = sender(chooser)!!
        compose.runOnUiThread { sender.sendIntent(compose.activity, 0, went, null, null) }
        shadowOf(Looper.getMainLooper()).idle()
        compose.waitForIdle()
    }

    private fun shareActions(): List<Any?> = source.actions.indices.filter { source.actions[it] == "parcel-link-share" }.map { source.outcomes[it] }

    // Opening it.

    @Test
    fun thePassShareButtonOpensTheSheetOnTheParcelWithItsName() {
        show()
        openShare()
        assertTrue(exists(PARCEL_SHARE))
        assertTrue(shows(PARCEL_SHARE_TITLE, "Share “Birthday gift"))
        assertEquals(gift, deliveries.sharing?.parcelId)
        assertEquals(gift, deliveries.sharing?.pageId)
        assertTrue(deliveries.modal)
        // Opening it reads the link and counts nothing.
        assertEquals(emptyList<Any>(), shareActions())
        assertEquals(emptyList<Any>(), source.shareRequests)
        node(PARCEL_SHARE_CLOSE).performClick()
        settle()
        assertFalse(exists(PARCEL_SHARE))
        assertNull(deliveries.sharing)
        assertFalse(deliveries.modal)
    }

    /**
     * B-L10: a debug build's `sdt.debug.parcelShare` opens, at launch, the page of the demo's DHL parcel on its way and
     * its share sheet, the link and this phone's words put in the value's state before the sheet reads them.
     */
    @Test
    fun aDebugSharePreviewOpensTheSheetOnItsParcelInThatState() {
        val parcel = ParcelSharePreview.parcel(DemoCards.parcels(), variant = "gift")!!
        val prepared = mutableListOf<Pair<UUID, String>>()
        show(session = AuthenticationState.Demo) {
            launchPreviews = LaunchPreviews(share = "gift") { id, variant ->
                prepared += id to variant
                shareLinks[id] = giftLink.copy(gift = true)
                shareNotes.remember(ParcelShareWords(name = true, note = "Happy birthday", from = "Sam"), id)
            }
        }
        settle()
        assertEquals(parcel.id, deliveries.navigator.navigation.shown)
        assertEquals(parcel.id, deliveries.sharing?.parcelId)
        assertEquals(parcel.id, deliveries.sharing?.pageId)
        assertEquals(listOf(parcel.id to "gift"), prepared)
        assertTrue(exists(PARCEL_SHARE))
        assertEquals(ToggleableState.On, state(PARCEL_SHARE_GIFT))
        assertEquals("Happy birthday", editable(PARCEL_SHARE_NOTE))
    }

    /** B-L10: under `stopped` the sheet stops the link once it has read it, and says so. */
    @Test
    fun aDebugSharePreviewStoppedStopsTheLinkOnceItIsRead() {
        val parcel = ParcelSharePreview.parcel(DemoCards.parcels(), variant = "stopped")!!
        show(session = AuthenticationState.Demo) {
            launchPreviews = LaunchPreviews(share = "stopped") { id, _ -> shareLinks[id] = giftLink.copy(showNumber = true) }
        }
        settle()
        assertEquals(listOf(parcel.id), source.shareStops)
        assertTrue(shows(PARCEL_SHARE_STOPPED, "Sharing is stopped. Sharing again makes a new link."))
    }

    @Test
    fun aCardsMenuOpensTheSheetOnItsParcel() {
        show()
        compose.onNodeWithTag(PARCEL_LIST).performScrollToNode(cardNamed("Birthday gift"))
        compose.card("Birthday gift").performTouchInput { longClick() }
        compose.waitForIdle()
        node(menuItemTag(ParcelMenuItem.Share)).performClick()
        settle()
        assertTrue(exists(PARCEL_SHARE))
        assertTrue(shows(PARCEL_SHARE_TITLE, "Birthday gift"))
        assertEquals(gift, deliveries.sharing?.parcelId)
        assertNull(deliveries.sharing?.pageId)
        assertNull(deliveries.navigator.navigation.shown)
        back()
        assertFalse(exists(PARCEL_SHARE))
    }

    @Test
    fun aParcelFollowedThroughItsLinkSharesThatLinkAtOnce() {
        show { viewerLinks = mapOf(gift to "TestLink6789") }
        openShare()
        assertFalse(exists(PARCEL_SHARE))
        assertNull(deliveries.sharing)
        val chooser = chooser()!!
        assertEquals("https://example.com/p/TestLink6789", address(chooser))
        // As ShareLink, which counts nothing: whatever app is chosen, the window doesn't hear of it.
        assertNull(sender(chooser))
        assertEquals(emptyList<Any>(), shareActions())
    }

    // Reading the link.

    @Test
    fun whileTheLinkIsReadASpinnerStandsForItAndTheSwitchesWait() {
        show {
            shareLinks[gift] = giftLink
            shareLoading = CompletableDeferred()
        }
        openShare()
        assertTrue(spins(PARCEL_SHARE_LINK))
        assertFalse(exists(PARCEL_SHARE_ADDRESS))
        for (tag in listOf(PARCEL_SHARE_NUMBER, PARCEL_SHARE_NAME, PARCEL_SHARE_GIFT, PARCEL_SHARE_COPY, PARCEL_SHARE_ACTION)) node(tag).assertIsNotEnabled()
        assertFalse(exists(PARCEL_SHARE_STOP))
        source.shareLoading?.complete(Unit)
        settle()
        assertFalse(spins(PARCEL_SHARE_LINK))
        assertTrue(shows(PARCEL_SHARE_ADDRESS, "example.com/p/TestLink2345"))
        assertFalse(shows(PARCEL_SHARE_ADDRESS, "https://"))
        for (tag in listOf(PARCEL_SHARE_NUMBER, PARCEL_SHARE_NAME, PARCEL_SHARE_GIFT, PARCEL_SHARE_COPY, PARCEL_SHARE_ACTION)) node(tag).assertIsEnabled()
        assertTrue(exists(PARCEL_SHARE_STOP))
        assertFalse(exists(PARCEL_SHARE_PENDING))
    }

    @Test
    fun withoutALinkTheRowSaysOneIsMadeOnSharingAndTheSwitchesStayOnThisPhone() {
        show()
        openShare()
        assertTrue(exists(PARCEL_SHARE_PENDING))
        assertFalse(exists(PARCEL_SHARE_STOP))
        flip(PARCEL_SHARE_NUMBER)
        settle()
        assertEquals(ToggleableState.On, state(PARCEL_SHARE_NUMBER))
        assertEquals(emptyList<Any>(), source.shareRequests)
        // Sharing makes the link with what the switches say, and hands it out.
        node(PARCEL_SHARE_ACTION).performClick()
        settle()
        assertEquals(1, source.shareRequests.size)
        assertEquals(gift, source.shareRequests.single().first)
        assertTrue(source.shareRequests.single().second.showNumber)
        assertEquals("https://example.com/p/TestLink0001", handedOut())
        assertTrue(shows(PARCEL_SHARE_ADDRESS, "example.com/p/TestLink0001"))
        assertTrue(exists(PARCEL_SHARE_STOP))
        // Nothing counted as the system's share sheet opens.
        assertEquals(emptyList<Any>(), shareActions())
    }

    @Test
    fun theShareCountsASuccessOnceAnAppIsChosenEvenAfterTheSheetHasClosedAndNothingWhenBackedOutOf() {
        show { shareLinks[gift] = giftLink }
        openShare()
        node(PARCEL_SHARE_ACTION).performClick()
        settle()
        val first = chooser()!!
        assertEquals("https://example.com/p/TestLink2345", address(first))
        // Backed out of: the share sheet sends nothing, and nothing is counted.
        settle()
        assertEquals(emptyList<Any>(), shareActions())
        node(PARCEL_SHARE_ACTION).performClick()
        settle()
        val second = chooser()!!
        // The sheet closes before the app is chosen: the success still counts.
        node(PARCEL_SHARE_CLOSE).performClick()
        settle()
        assertFalse(exists(PARCEL_SHARE))
        choose(second)
        assertEquals(listOf(DeliveryAnalytics.Outcome.Success), shareActions())
    }

    @Test
    fun theShareSheetsOwnCopyCountsASuccessAndAResultWithoutATargetNothing() {
        show { shareLinks[gift] = giftLink }
        openShare()
        fun result(type: Int): Intent = Intent().putExtra(
            Intent.EXTRA_CHOOSER_RESULT,
            ReflectionHelpers.callConstructor(
                ChooserResult::class.java,
                ClassParameter.from(Int::class.javaPrimitiveType, type),
                ClassParameter.from(ComponentName::class.java, null),
                ClassParameter.from(Boolean::class.javaPrimitiveType, false),
            ),
        )
        node(PARCEL_SHARE_ACTION).performClick()
        settle()
        choose(chooser()!!, result(ChooserResult.CHOOSER_RESULT_UNKNOWN))
        assertEquals(emptyList<Any>(), shareActions())
        settle()
        node(PARCEL_SHARE_ACTION).performClick()
        settle()
        choose(chooser()!!, result(ChooserResult.CHOOSER_RESULT_COPY))
        assertEquals(listOf(DeliveryAnalytics.Outcome.Success), shareActions())
    }

    @Test
    fun aSecondTapOnShareWhileTheShareSheetComesUpOpensNoOther() {
        show { shareLinks[gift] = giftLink }
        openShare()
        node(PARCEL_SHARE_ACTION).performClick()
        node(PARCEL_SHARE_ACTION).performClick()
        compose.waitForIdle()
        assertEquals("https://example.com/p/TestLink2345", handedOut())
        assertNull(handedOut())
        // The window hasn't gone to it yet: another tap goes nowhere.
        node(PARCEL_SHARE_ACTION).performClick()
        compose.waitForIdle()
        assertNull(handedOut())
        // The window goes to the share sheet and stays there past the guard: Share waits for it to come back.
        compose.activityRule.scenario.moveToState(Lifecycle.State.STARTED)
        compose.mainClock.advanceTimeBy(1_500)
        assertTrue(work().choosing)
        compose.activityRule.scenario.moveToState(Lifecycle.State.RESUMED)
        compose.waitForIdle()
        assertFalse(work().choosing)
        node(PARCEL_SHARE_ACTION).performClick()
        compose.waitForIdle()
        assertEquals("https://example.com/p/TestLink2345", handedOut())
        // A window that never goes to it hands it out again after a moment.
        compose.mainClock.advanceTimeBy(1_500)
        compose.waitForIdle()
        node(PARCEL_SHARE_ACTION).performClick()
        compose.waitForIdle()
        assertEquals("https://example.com/p/TestLink2345", handedOut())
    }

    @Test
    fun aLinkThatCouldNotBeReadLeavesSharingToMakeOneAndAFailedShareSaysWhy() {
        show { shareLoadFailure = IOException("offline") }
        openShare()
        // As the iPhone: nothing to say yet, sharing finds or makes the link.
        assertTrue(exists(PARCEL_SHARE_PENDING))
        assertFalse(exists(PARCEL_SHARE_FAILURE))
        node(PARCEL_SHARE_NUMBER).assertIsEnabled()
        source.shareFailure = IOException("offline")
        node(PARCEL_SHARE_ACTION).performClick()
        settle()
        assertTrue(shows(PARCEL_SHARE_FAILURE, "Check your internet connection"))
        assertNull(handedOut())
        assertEquals(emptyList<Any>(), shareActions())
    }

    @Test
    fun aShareSheetThatCannotBeShownSaysSoAndCountsAnError() {
        show { shareLinks[gift] = giftLink }
        openShare()
        shadowOf(compose.activity.application).checkActivities(true)
        node(PARCEL_SHARE_ACTION).performClick()
        settle()
        assertTrue(shows(PARCEL_SHARE_FAILURE, "Couldn’t copy the link"))
        assertEquals(listOf(DeliveryAnalytics.Outcome.Error), shareActions())
    }

    @Test
    fun stoppingShowsSharingStoppedAndSharingAgainMakesANewLink() {
        show { shareLinks[gift] = giftLink }
        openShare()
        node(PARCEL_SHARE_STOP).performClick()
        settle()
        assertEquals(listOf(gift), source.shareStops)
        assertTrue(shows(PARCEL_SHARE_STOPPED, "Sharing is stopped. Sharing again makes a new link."))
        assertFalse(exists(PARCEL_SHARE_PREVIEW))
        assertFalse(exists(PARCEL_SHARE_LINK))
        assertFalse(exists(PARCEL_SHARE_DEMO))
        node(PARCEL_SHARE_AGAIN).performClick()
        settle()
        assertEquals(1, source.shareRequests.size)
        assertFalse(exists(PARCEL_SHARE_STOPPED))
        assertTrue(shows(PARCEL_SHARE_ADDRESS, "example.com/p/TestLink0001"))
        // Sharing again hands nothing out by itself.
        assertNull(handedOut())
    }

    @Test
    fun theDemoSaysNothingIsSent() {
        show(session = AuthenticationState.Demo)
        openShare()
        assertTrue(shows(PARCEL_SHARE_DEMO, "This is the demo: nothing is sent."))
        node(PARCEL_SHARE_STOP).assertDoesNotExist()
        node(PARCEL_SHARE_ACTION).performClick()
        settle()
        assertTrue(exists(PARCEL_SHARE_STOP))
        node(PARCEL_SHARE_STOP).performClick()
        settle()
        assertTrue(shows(PARCEL_SHARE_DEMO, "This is the demo: nothing is sent."))
        assertTrue(exists(PARCEL_SHARE_AGAIN))
    }

    @Test
    fun anAccountsSheetHasNoDemoLine() {
        show()
        openShare()
        assertFalse(exists(PARCEL_SHARE_DEMO))
    }

    // The switches.

    @Test
    fun aSwitchShowsAtOnceIsSavedWithTheLinkAndCopyAndShareWaitForIt() {
        show {
            shareLinks[gift] = giftLink
            shareSaving = CompletableDeferred()
        }
        openShare()
        flip(PARCEL_SHARE_NUMBER)
        assertEquals(ToggleableState.On, state(PARCEL_SHARE_NUMBER))
        node(PARCEL_SHARE_COPY).assertIsNotEnabled()
        node(PARCEL_SHARE_ACTION).assertIsNotEnabled()
        // The switches themselves wait only for the link, as the iPhone's: the gift saves beside it.
        node(PARCEL_SHARE_GIFT).assertIsEnabled()
        source.shareSaving?.complete(Unit)
        settle()
        assertEquals(ToggleableState.On, state(PARCEL_SHARE_NUMBER))
        assertEquals(listOf(true), source.shareRequests.map { it.second.showNumber })
        assertTrue(source.shareLinks[gift]!!.showNumber)
        node(PARCEL_SHARE_COPY).assertIsEnabled()
        node(PARCEL_SHARE_ACTION).assertIsEnabled()
    }

    @Test
    fun aSwitchTheServiceRefusesGoesBackAndTheSheetSaysWhy() {
        show { shareLinks[gift] = giftLink }
        openShare()
        source.shareSaving = CompletableDeferred()
        source.shareFailure = IllegalStateException("refused")
        flip(PARCEL_SHARE_GIFT)
        assertEquals(ToggleableState.On, state(PARCEL_SHARE_GIFT))
        source.shareSaving?.complete(Unit)
        settle()
        assertEquals(ToggleableState.Off, state(PARCEL_SHARE_GIFT))
        assertTrue(shows(PARCEL_SHARE_FAILURE, "Couldn’t save that."))
        assertFalse(source.shareLinks[gift]!!.gift)
        assertFalse(exists(PARCEL_SHARE_NOTE))
    }

    @Test
    fun aSwitchsLensUnderTheFingerShowsWholeOverTheOptions() {
        show()
        openShare()
        // The row as drawn, in the window's pixels, a point of it fewer of them as the floating sheet is scaled down a
        // little; the switch in it, 63 × 28 at its trailing end 14 in, is off, its knob's centre 20.5 from its leading
        // end.
        val row = node(PARCEL_SHARE_NUMBER).fetchSemanticsNode()
        val point = row.boundsInRoot.width / row.size.width * compose.density.density
        val start = row.boundsInRoot.right - 77 * point
        val middle = row.boundsInRoot.center.y
        node(PARCEL_SHARE_NUMBER).performTouchInput { down(Offset(width - 45.dp.toPx(), height / 2f)) }
        settle()
        compose.awaitFrame()
        val pixels = compose.onRoot().captureToImage().toPixelMap()
        fun shade(x: Float, y: Float) = pixels[x.roundToInt(), y.roundToInt()].let { 255 * (0.299f * it.red + 0.587f * it.green + 0.114f * it.blue) }
        val paper = shade(row.boundsInRoot.right - 4 * point, middle)
        // The lens's rim, from outside in: before the track's leading end, and above and below the knob.
        fun rim(x: Float, y: Float) = shade(x, y) < paper - 25
        fun along(from: Float, to: Float) = (0..abs(to - from).roundToInt()).map { from + it * sign(to - from) }
        val knob = start + 20.5f * point
        val leading = along(start - 12 * point, start).firstOrNull { rim(it, middle) }
        val top = along(middle - 26 * point, middle - 14 * point).firstOrNull { rim(knob, it) }
        val bottom = along(middle + 26 * point, middle + 14 * point).firstOrNull { rim(knob, it) }
        assertTrue("the lens reaches 9 before the track: $leading, the track at $start", leading != null && leading <= start - 8 * point)
        assertTrue("and 6 above it: $top, the track at ${middle - 14 * point}", top != null && top <= middle - 19 * point)
        assertTrue("and below it: $bottom, the track at ${middle + 14 * point}", bottom != null && bottom >= middle + 19 * point)
    }

    @Test
    fun theNameSwitchPutsTheNameInTheAddressAndIsKeptForTheParcel() {
        show { shareLinks[gift] = giftLink }
        openShare()
        assertFalse(shows(PARCEL_SHARE_ADDRESS, "#n="))
        assertTrue(compose.onAllNodes(hasTestTag(PARCEL_SHARE_NAME) and hasText("Birthday gift", substring = true)).fetchSemanticsNodes().isNotEmpty())
        flip(PARCEL_SHARE_NAME)
        settle()
        assertEquals(ToggleableState.On, state(PARCEL_SHARE_NAME))
        assertTrue(shows(PARCEL_SHARE_ADDRESS, "example.com/p/TestLink2345#n=Birthday"))
        // The name goes in the address only: nothing is sent.
        assertEquals(emptyList<Any>(), source.shareRequests)
        assertEquals(true, source.shareNotes.words(gift)?.name)
        node(PARCEL_SHARE_CLOSE).performClick()
        settle()
        node(PAGE_SHARE).performClick()
        settle()
        assertEquals(ToggleableState.On, state(PARCEL_SHARE_NAME))
        assertTrue(shows(PARCEL_SHARE_ADDRESS, "#n=Birthday"))
        // Another parcel's link doesn't carry it.
        assertNull(source.shareNotes.words(DemoCards.parcel("Moon lamp").id))
    }

    /** The gift bought from Amazon, in the list [show] shows. */
    private fun FakeDeliveries.fromAmazon() {
        parcels.value = parcels.value.map { if (it.id == gift) it.copy(fromShop = FromShop(ShopId.Amazon, "Amazon")) else it }
    }

    /** The actions about the shop's switch counted, each with its shop. */
    private fun shopActions(): List<Pair<String, String?>> =
        source.actions.indices.filter { source.actions[it].startsWith("parcel-link-shop") }.map { source.actions[it] to source.reasons[it] }

    @Test
    fun aParcelWithoutAShopHasNoShopSwitch() {
        show { shareLinks[gift] = giftLink }
        openShare()
        assertFalse(exists(PARCEL_SHARE_SHOP))
        assertEquals(emptyList<Any>(), shopActions())
    }

    @Test
    fun theShopSwitchStartsOffPutsTheShopInTheAddressAndThePreviewAndIsKeptForTheLink() {
        show {
            shareLinks[gift] = giftLink
            fromAmazon()
        }
        openShare()
        // Under the name's switch, naming the shop, off until turned on.
        assertEquals(ToggleableState.Off, state(PARCEL_SHARE_SHOP))
        assertTrue(compose.onAllNodes(hasTestTag(PARCEL_SHARE_SHOP) and hasText("Amazon", substring = true)).fetchSemanticsNodes().isNotEmpty())
        assertTrue(node(PARCEL_SHARE_SHOP).fetchSemanticsNode().boundsInRoot.top > node(PARCEL_SHARE_NAME).fetchSemanticsNode().boundsInRoot.top)
        assertFalse(shows(PARCEL_SHARE_ADDRESS, "s="))
        assertFalse(compose.onAllNodes(hasTestTag(PARCEL_SHARE_SHOP_BADGE), useUnmergedTree = true).fetchSemanticsNodes().isNotEmpty())
        assertEquals(listOf("parcel-link-shop-shown" to "amazon"), shopActions())

        flip(PARCEL_SHARE_SHOP)
        settle()
        assertEquals(ToggleableState.On, state(PARCEL_SHARE_SHOP))
        assertTrue(shows(PARCEL_SHARE_ADDRESS, "example.com/p/TestLink2345#s=Amazon"))
        assertTrue(compose.onAllNodes(hasTestTag(PARCEL_SHARE_SHOP_BADGE), useUnmergedTree = true).fetchSemanticsNodes().isNotEmpty())
        // The shop goes in the address only: nothing is sent.
        assertEquals(emptyList<Any>(), source.shareRequests)
        assertEquals(true, source.shareNotes.words(gift)?.shop)
        assertEquals(listOf("parcel-link-shop-shown" to "amazon", "parcel-link-shop-on" to "amazon"), shopActions())

        // After the name, with it.
        flip(PARCEL_SHARE_NAME)
        settle()
        val address = work().model.address.orEmpty()
        assertTrue(address, address.contains("#n=Birthday") && address.endsWith("&s=Amazon"))

        // Turned off, it is not counted; opened again, kept as it was, and counted shown again.
        flip(PARCEL_SHARE_SHOP)
        settle()
        assertFalse(shows(PARCEL_SHARE_ADDRESS, "s=Amazon"))
        flip(PARCEL_SHARE_SHOP)
        settle()
        node(PARCEL_SHARE_CLOSE).performClick()
        settle()
        node(PAGE_SHARE).performClick()
        settle()
        assertEquals(ToggleableState.On, state(PARCEL_SHARE_SHOP))
        assertEquals(
            listOf("shown", "on", "on", "shown").map { "parcel-link-shop-$it" to "amazon" },
            shopActions(),
        )
    }

    @Test
    fun aGiftCarriesItsShopInItsWordsOnlyWhileItsSwitchIsOnAndItsPreviewKeepsItInside() {
        show { fromAmazon() }
        openShare()
        flip(PARCEL_SHARE_GIFT)
        settle()
        flip(PARCEL_SHARE_SHOP)
        settle()
        // Wrapped until delivery, the preview shows no shop.
        assertFalse(compose.onAllNodes(hasTestTag(PARCEL_SHARE_SHOP_BADGE), useUnmergedTree = true).fetchSemanticsNodes().isNotEmpty())
        node(PARCEL_SHARE_ACTION).performClick()
        settle()
        val sent = source.shareRequests.single().second
        assertEquals("Amazon", sent.giftWords?.shop)
        // A gift's address carries nothing of it.
        assertEquals("https://example.com/p/TestLink0001", handedOut())
    }

    @Test
    fun aGiftWithTheShopSwitchOffSendsNoShop() {
        show { fromAmazon() }
        openShare()
        flip(PARCEL_SHARE_GIFT)
        settle()
        node(PARCEL_SHARE_ACTION).performClick()
        settle()
        val sent = source.shareRequests.single().second
        assertNull(sent.giftWords?.shop)
        val body = JsonEncoder().encode(ShareParcelRequest.serializer(), sent.request).decodeToString()
        assertTrue(body, body.contains("\"shop\":null"))
    }

    @Test
    fun theGiftsWordsKeepWithinTheirLimitsAndGoWithTheLinkEmptyOnesAsNull() {
        show()
        openShare()
        assertFalse(exists(PARCEL_SHARE_NOTE))
        flip(PARCEL_SHARE_GIFT)
        settle()
        assertTrue(exists(PARCEL_SHARE_NOTE))
        assertTrue(compose.onAllNodes(hasText("Stored securely by Peek; shared only after delivery.")).fetchSemanticsNodes().isNotEmpty())
        node(PARCEL_SHARE_NOTE).performTextReplacement("n".repeat(300))
        node(PARCEL_SHARE_FROM).performTextReplacement("f".repeat(70))
        compose.waitForIdle()
        assertEquals("n".repeat(280), editable(PARCEL_SHARE_NOTE))
        assertEquals("f".repeat(60), editable(PARCEL_SHARE_FROM))
        // Whole characters while their scalars fit: a skin-toned thumb (two scalars) and an accented e (two) are kept
        // whole at the limit and left out whole past it, never split.
        val thumb = "\uD83D\uDC4D\uD83C\uDFFD"
        val accented = "e\u0301"
        node(PARCEL_SHARE_NOTE).performTextReplacement("n".repeat(278) + thumb)
        node(PARCEL_SHARE_FROM).performTextReplacement("f".repeat(58) + accented)
        compose.waitForIdle()
        assertEquals("n".repeat(278) + thumb, editable(PARCEL_SHARE_NOTE))
        assertEquals("f".repeat(58) + accented, editable(PARCEL_SHARE_FROM))
        node(PARCEL_SHARE_NOTE).performTextReplacement("n".repeat(279) + thumb)
        node(PARCEL_SHARE_FROM).performTextReplacement("f".repeat(59) + accented)
        compose.waitForIdle()
        assertEquals("n".repeat(279), editable(PARCEL_SHARE_NOTE))
        assertEquals("f".repeat(59), editable(PARCEL_SHARE_FROM))
        node(PARCEL_SHARE_NOTE).performTextReplacement("n".repeat(280))
        node(PARCEL_SHARE_FROM).performTextReplacement("")
        compose.waitForIdle()
        node(PARCEL_SHARE_ACTION).performClick()
        settle()
        val sent = source.shareRequests.single().second
        assertTrue(sent.gift)
        assertEquals(GiftWords(name = null, note = "n".repeat(280), from = null), sent.giftWords)
        val body = JsonEncoder().encode(ShareParcelRequest.serializer(), sent.request).decodeToString()
        assertTrue(body, body.contains("\"name\":null"))
        assertTrue(body, body.contains("\"from\":null"))
        // A gift's address carries nothing of it.
        assertEquals("https://example.com/p/TestLink0001", handedOut())
    }

    private fun editable(tag: String): String? = node(tag).fetchSemanticsNode().config.getOrNull(SemanticsProperties.EditableText)?.text

    // Copying.

    @Test
    fun copyPutsTheAddressOnTheClipboardWithTheSuccessTapAndSaysCopiedForTwoSeconds() {
        show { shareLinks[gift] = giftLink }
        openShare()
        compose.mainClock.autoAdvance = false
        node(PARCEL_SHARE_COPY).performClick()
        compose.mainClock.advanceTimeBy(100)
        val clipboard = compose.activity.getSystemService(ClipboardManager::class.java)
        assertEquals("https://example.com/p/TestLink2345", clipboard.primaryClip?.getItemAt(0)?.text?.toString())
        val view = (compose.onRoot().fetchSemanticsNode().root as ViewRootForTest).view
        assertEquals(hapticFeedbackConstant(SensoryFeedback.Success), shadowOf(view).lastHapticFeedbackPerformed())
        assertTrue(shows(PARCEL_SHARE_COPY, "Copied"))
        // From Android 13 TalkBack hears the system's overlay, and nothing of the app's beside it.
        compose.assertNothingAnnounced()
        assertEquals(listOf(DeliveryAnalytics.Outcome.Success), shareActions())
        compose.mainClock.advanceTimeBy(1_800)
        assertTrue(shows(PARCEL_SHARE_COPY, "Copied"))
        compose.mainClock.advanceTimeBy(200)
        assertTrue(shows(PARCEL_SHARE_COPY, "Copy"))
        assertFalse(shows(PARCEL_SHARE_COPY, "Copied"))
        // A second copy says it for 2 s from then, not until the first one's time is up as the iPhone's does.
        node(PARCEL_SHARE_COPY).performClick()
        compose.mainClock.advanceTimeBy(1_500)
        node(PARCEL_SHARE_COPY).performClick()
        compose.mainClock.advanceTimeBy(1_900)
        assertTrue(shows(PARCEL_SHARE_COPY, "Copied"))
        compose.mainClock.advanceTimeBy(200)
        assertFalse(shows(PARCEL_SHARE_COPY, "Copied"))
        // Nothing went to the system's share sheet.
        assertNull(handedOut())
    }

    /** Up to Android 12L nothing of the system's says so: TalkBack hears the iPhone's announcement, and the button too. */
    @Test
    @Config(sdk = [31])
    fun beforeAndroid13TheCopyIsAnnounced() {
        show { shareLinks[gift] = giftLink }
        openShare()
        compose.mainClock.autoAdvance = false
        node(PARCEL_SHARE_COPY).performClick()
        compose.mainClock.advanceTimeBy(100)
        val clipboard = compose.activity.getSystemService(ClipboardManager::class.java)
        assertEquals("https://example.com/p/TestLink2345", clipboard.primaryClip?.getItemAt(0)?.text?.toString())
        assertTrue(shows(PARCEL_SHARE_COPY, "Copied"))
        compose.onNodeWithTag(ANNOUNCEMENT).assertContentDescriptionEquals("Link copied")
    }

    // The sheet.

    /**
     * How much smaller the floating sheet draws what it holds: laid out across the window, and drawn scaled into the
     * panel, whose bounds give positions as drawn and sizes as laid out.
     */
    private fun sheetScale(): Float = node(SHEET_PANEL).getUnclippedBoundsInRoot().width / compose.onRoot().getUnclippedBoundsInRoot().width

    @Test
    fun onAPhoneTheSheetIsAsTallAsWhatItShowsThenOpensFullyForTheGiftsWords() {
        show()
        openShare()
        val panel = node(SHEET_PANEL).getUnclippedBoundsInRoot()
        val content = node(PARCEL_SHARE).getUnclippedBoundsInRoot()
        assertEquals(content.top.value, panel.top.value, 1f)
        assertEquals(panel.height.value, content.height.value * sheetScale(), 1f)
        assertTrue("$panel", panel.top > 150.dp)
        flip(PARCEL_SHARE_GIFT)
        settle()
        assertFalse(work().large)
        node(PARCEL_SHARE_NOTE).performClick()
        settle()
        assertTrue(work().large)
        val large = node(SHEET_PANEL).getUnclippedBoundsInRoot()
        assertTrue("$large", large.top < 80.dp)
        assertEquals(1f, sheetScale(), 0.01f)
    }

    @Test
    @Config(qualifiers = "w1032dp-h1376dp-xhdpi")
    fun onATabletTheFormIsAsTallAsWhatItShows() {
        show()
        openShare()
        val panel = node(SHEET_PANEL).getUnclippedBoundsInRoot()
        val content = node(PARCEL_SHARE).getUnclippedBoundsInRoot()
        assertEquals(content.bottom.value, panel.bottom.value, 1f)
        assertEquals(content.top.value, panel.top.value, 1f)
        assertTrue("${panel.bottom - panel.top}", panel.bottom - panel.top < 660.dp)
    }

    /** A parcel added from its link arrives on the list; the page beside it keeps its sheet. */
    @Test
    @Config(qualifiers = "w1376dp-h1032dp-land-xhdpi")
    fun besideTheListAParcelAddedFromItsLinkLeavesThePagesSheet() {
        show()
        compose.runOnUiThread { deliveries.show(gift) }
        settle()
        compose.runOnUiThread { deliveries.shareOnPage(gift, focus = null) }
        settle()
        assertTrue(exists(PARCEL_SHARE))
        compose.runOnUiThread { deliveries.linkAdded(null) }
        settle()
        assertTrue(exists(PARCEL_SHARE))
        assertEquals(gift, deliveries.navigator.navigation.shown)
        compose.runOnUiThread { deliveries.showList() }
        settle()
        assertFalse(exists(PARCEL_SHARE))
    }

    @Test
    fun whileSharingIsUnderWayNothingSendsTheSheetAway() {
        show { shareSaving = CompletableDeferred() }
        openShare()
        node(PARCEL_SHARE_ACTION).performClick()
        settle()
        assertTrue(spins(PARCEL_SHARE_ACTION))
        node(PARCEL_SHARE_CLOSE).assertIsNotEnabled()
        back()
        assertTrue(exists(PARCEL_SHARE))
        source.shareSaving?.complete(Unit)
        settle()
        assertFalse(spins(PARCEL_SHARE_ACTION))
        assertEquals("https://example.com/p/TestLink0001", handedOut())
        node(PARCEL_SHARE_CLOSE).assertIsEnabled()
        back()
        assertFalse(exists(PARCEL_SHARE))
        assertTrue(exists(PAGE_CONTENT))
    }

    @Test
    fun whileStoppingCloseAndStopWaitAtHalfStrength() {
        show {
            shareLinks[gift] = giftLink
            shareStopping = CompletableDeferred()
        }
        openShare()
        // The darkest of a button's ink, what it is drawn on included.
        fun ink(tag: String): Float {
            val pixels = node(tag).captureToImage().toPixelMap()
            var darkest = 1f
            for (x in 0 until pixels.width) for (y in 0 until pixels.height) darkest = minOf(darkest, pixels[x, y].luminance())
            return darkest
        }
        val close = ink(PARCEL_SHARE_CLOSE)
        val stop = ink(PARCEL_SHARE_STOP)
        node(PARCEL_SHARE_STOP).performClick()
        settle()
        node(PARCEL_SHARE_STOP).assertIsNotEnabled()
        assertTrue("Close at ${ink(PARCEL_SHARE_CLOSE)}, was $close", ink(PARCEL_SHARE_CLOSE) > close + 0.15f)
        assertTrue("Stop at ${ink(PARCEL_SHARE_STOP)}, was $stop", ink(PARCEL_SHARE_STOP) > stop + 0.1f)
        source.shareStopping?.complete(Unit)
        settle()
        assertFalse(exists(PARCEL_SHARE_STOP))
        assertEquals(close, ink(PARCEL_SHARE_CLOSE), 0.02f)
    }

    @Test
    fun theSheetItsWordsAndItsDetentStayThroughTheWindowMadeAgain() {
        val recreation = Recreation(compose)
        show(recreation = recreation)
        openShare()
        flip(PARCEL_SHARE_GIFT)
        settle()
        node(PARCEL_SHARE_NOTE).performClick()
        node(PARCEL_SHARE_NOTE).performTextReplacement("Happy birthday")
        settle()
        recreation.recreate()
        settle()
        assertTrue(exists(PARCEL_SHARE))
        assertEquals(ToggleableState.On, state(PARCEL_SHARE_GIFT))
        assertEquals("Happy birthday", editable(PARCEL_SHARE_NOTE))
        assertTrue(node(SHEET_PANEL).getUnclippedBoundsInRoot().top < 80.dp)
    }

    @Test
    fun aGiftFieldWithTheKeyboardKeepsItThroughTheWindowMadeAgainAndOneWithoutLeavesItAway() {
        val recreation = Recreation(compose)
        show(recreation = recreation)
        openShare()
        flip(PARCEL_SHARE_GIFT)
        settle()
        node(PARCEL_SHARE_FROM).performClick()
        node(PARCEL_SHARE_FROM).performTextReplacement("Alex")
        settle()
        recreation.recreate()
        settle()
        node(PARCEL_SHARE_FROM).assertIsFocused()
        node(PARCEL_SHARE_NOTE).assertIsNotFocused()
        assertEquals("Alex", editable(PARCEL_SHARE_FROM))
        // Done puts the keyboard away, and the next window leaves it away.
        node(PARCEL_SHARE_FROM).performImeAction()
        settle()
        node(PARCEL_SHARE_FROM).assertIsNotFocused()
        recreation.recreate()
        settle()
        node(PARCEL_SHARE_FROM).assertIsNotFocused()
        node(PARCEL_SHARE_NOTE).assertIsNotFocused()
    }

    @Test
    fun aShareUnderWayStaysThroughTheWindowMadeAgainAndTheNewWindowHandsItOut() {
        val recreation = Recreation(compose)
        show(recreation = recreation) { shareSaving = CompletableDeferred() }
        openShare()
        node(PARCEL_SHARE_ACTION).performClick()
        compose.waitForIdle()
        recreation.recreate()
        settle()
        assertTrue(exists(PARCEL_SHARE))
        assertTrue(spins(PARCEL_SHARE_ACTION))
        source.shareSaving?.complete(Unit)
        settle()
        assertEquals("https://example.com/p/TestLink0001", handedOut())
        assertEquals(1, source.shareRequests.size)
    }

    @Test
    fun aSwitchOnItsWayStaysThroughTheWindowMadeAgain() {
        val recreation = Recreation(compose)
        show(recreation = recreation) {
            shareLinks[gift] = giftLink
            shareSaving = CompletableDeferred()
        }
        openShare()
        flip(PARCEL_SHARE_NUMBER)
        recreation.recreate()
        settle()
        assertEquals(ToggleableState.On, state(PARCEL_SHARE_NUMBER))
        node(PARCEL_SHARE_COPY).assertIsNotEnabled()
        source.shareSaving?.complete(Unit)
        settle()
        assertEquals(ToggleableState.On, state(PARCEL_SHARE_NUMBER))
        assertTrue(source.shareLinks[gift]!!.showNumber)
        node(PARCEL_SHARE_COPY).assertIsEnabled()
    }

    // TalkBack.

    @Test
    fun talkBackReadsTheHeadingTheSwitchesAndTheLinkWithItsWholeAddress() {
        show { shareLinks[gift] = giftLink }
        openShare()
        assertTrue(SemanticsProperties.Heading in node(PARCEL_SHARE_TITLE).fetchSemanticsNode().config)
        assertEquals(listOf("Close"), node(PARCEL_SHARE_CLOSE).fetchSemanticsNode().config.getOrNull(SemanticsProperties.ContentDescription))
        for ((tag, title) in listOf(
            PARCEL_SHARE_NUMBER to "Show the full number",
            PARCEL_SHARE_NAME to "Show its name",
            PARCEL_SHARE_GIFT to "Wrap as a gift",
        )) {
            val config = node(tag).fetchSemanticsNode().config
            assertEquals(Role.Switch, config.getOrNull(SemanticsProperties.Role))
            assertEquals(ToggleableState.Off, config.getOrNull(SemanticsProperties.ToggleableState))
            assertTrue(config.getOrNull(SemanticsProperties.Text).orEmpty().any { it.text == title })
            assertTrue(SemanticsActions.OnClick in config)
        }
        // With the number's, what it tells anyone who has it.
        assertTrue(
            node(PARCEL_SHARE_NUMBER).fetchSemanticsNode().config.getOrNull(SemanticsProperties.Text).orEmpty()
                .any { it.text == "With it, people may find the recipient’s name or address." },
        )
        node(PARCEL_SHARE_NUMBER).performSemanticsAction(SemanticsActions.OnClick)
        settle()
        assertEquals(ToggleableState.On, state(PARCEL_SHARE_NUMBER))
        // The switch itself is no other stop.
        assertEquals(
            3,
            compose.onAllNodes(hasAnyAncestor(hasTestTag(PARCEL_SHARE)) and SemanticsMatcher.expectValue(SemanticsProperties.Role, Role.Switch))
                .fetchSemanticsNodes().size,
        )
        val address = node(PARCEL_SHARE_ADDRESS).fetchSemanticsNode().config
        assertEquals(listOf("Parcel link"), address.getOrNull(SemanticsProperties.ContentDescription))
        assertEquals("https://example.com/p/TestLink2345", address.getOrNull(SemanticsProperties.StateDescription))
    }

    @Test
    fun talkBackGoesBackToTheShareButtonOnceTheSheetCloses() {
        show()
        val root = compose.onRoot().fetchSemanticsNode().root as ViewRootForTest
        val manager = shadowOf(compose.activity.getSystemService(AccessibilityManager::class.java))
        compose.runOnUiThread {
            manager.setEnabled(true)
            manager.setTouchExplorationEnabled(true)
            root.forceAccessibilityForTesting(true)
        }
        openShare()
        node(PARCEL_SHARE_CLOSE).performClick()
        settle()
        assertFalse(exists(PARCEL_SHARE))
        val share = node(PAGE_SHARE).fetchSemanticsNode().id
        var focused = false
        compose.runOnUiThread { focused = root.view.accessibilityNodeProvider.createAccessibilityNodeInfo(share)?.isAccessibilityFocused == true }
        assertTrue(focused)
    }

    @Test
    fun aClosedSheetStopsReadingItsLinkAndOpensAfreshNextTime() {
        show {
            shareLinks[gift] = giftLink
            shareLoading = CompletableDeferred()
        }
        openShare()
        val first = deliveries.sharing!!.id
        val closed = work()
        node(PARCEL_SHARE_CLOSE).performClick()
        settle()
        assertNull(source.shares.sheet(first))
        // The service answers once the sheet has closed: its model doesn't take the link.
        source.shareLoading?.complete(Unit)
        settle()
        assertNull(closed.model.linkFlow.value)
        assertTrue(closed.model.loadingFlow.value)
        source.shareLinks.remove(gift)
        source.shareLoading = null
        node(PAGE_SHARE).performClick()
        settle()
        assertNotNull(deliveries.sharing)
        assertTrue(first != deliveries.sharing!!.id)
        assertFalse(spins(PARCEL_SHARE_LINK))
        assertTrue(exists(PARCEL_SHARE_PENDING))
    }

    @Test
    fun aPageThatGoesAwayTakesItsSheetWithItForGood() {
        show { shareLinks[gift] = giftLink }
        openShare()
        val first = deliveries.sharing!!.id
        // Another parcel's page takes its place, as a link to it would.
        compose.runOnUiThread { deliveries.navigator.open(DemoCards.parcel("Moon lamp").id) }
        settle()
        assertFalse(exists(PARCEL_SHARE))
        assertNull(deliveries.sharing)
        assertNull(source.shares.sheet(first))
        compose.runOnUiThread { deliveries.navigator.open(gift) }
        settle()
        assertTrue(exists(PAGE_SHARE))
        assertFalse(exists(PARCEL_SHARE))
        assertNull(deliveries.sharing)
    }

    @Test
    fun aCardsSheetKeepsItsParcelOnceItHasLeftTheListAndThroughTheWindowMadeAgain() {
        val recreation = Recreation(compose)
        show(recreation = recreation) { shareLinks[gift] = giftLink }
        compose.onNodeWithTag(PARCEL_LIST).performScrollToNode(cardNamed("Birthday gift"))
        compose.card("Birthday gift").performTouchInput { longClick() }
        compose.waitForIdle()
        node(menuItemTag(ParcelMenuItem.Share)).performClick()
        settle()
        // Deleted on another device.
        compose.runOnUiThread { source.parcels.value = source.parcels.value.filter { it.id != gift } }
        settle()
        assertTrue(shows(PARCEL_SHARE_TITLE, "Birthday gift"))
        assertTrue(exists(PARCEL_SHARE_PREVIEW))
        recreation.recreate()
        settle()
        assertTrue(shows(PARCEL_SHARE_TITLE, "Birthday gift"))
        assertTrue(exists(PARCEL_SHARE_PREVIEW))
        assertTrue(shows(PARCEL_SHARE_ADDRESS, "example.com/p/TestLink2345"))
    }

    @Test
    fun aStopTheServiceRefusesSaysWhyAndKeepsTheLink() {
        show { shareLinks[gift] = giftLink }
        openShare()
        source.shareFailure = IOException("offline")
        node(PARCEL_SHARE_STOP).performClick()
        settle()
        assertTrue(shows(PARCEL_SHARE_FAILURE, "Check your internet connection"))
        assertFalse(exists(PARCEL_SHARE_STOPPED))
        assertTrue(shows(PARCEL_SHARE_ADDRESS, "example.com/p/TestLink2345"))
        assertTrue(exists(PARCEL_SHARE_STOP))
        assertEquals(giftLink, source.shareLinks[gift])
        assertEquals(emptyList<Any>(), source.shareStops)
    }

    // The keyboard and the navigation bar.

    /** A keyboard `height` tall over the window, or none. */
    private fun keyboard(height: Int) {
        val view = (compose.onRoot().fetchSemanticsNode().root as ViewRootForTest).view
        compose.runOnUiThread {
            val px = (height * view.resources.displayMetrics.density).roundToInt()
            val insets = WindowInsetsCompat.Builder()
                .setInsets(WindowInsetsCompat.Type.ime(), Insets.of(0, 0, 0, px))
                .setVisible(WindowInsetsCompat.Type.ime(), px > 0)
                .build()
            ViewCompat.dispatchApplyWindowInsets(view, insets)
        }
        compose.waitForIdle()
    }

    /** A navigation bar `height` tall at the window's foot, as three-button navigation has. */
    private fun navigationBar(height: Int) {
        val view = (compose.onRoot().fetchSemanticsNode().root as ViewRootForTest).view
        compose.runOnUiThread {
            val px = (height * view.resources.displayMetrics.density).roundToInt()
            val insets = WindowInsetsCompat.Builder()
                .setInsets(WindowInsetsCompat.Type.navigationBars(), Insets.of(0, 0, 0, px))
                .setVisible(WindowInsetsCompat.Type.navigationBars(), true)
                .build()
            ViewCompat.dispatchApplyWindowInsets(view, insets)
        }
        compose.waitForIdle()
    }

    /** Scrolls the sheet as far down as it goes. */
    private fun scrollToEnd() {
        compose.onNode(hasScrollAction() and hasAnyDescendant(hasTestTag(PARCEL_SHARE))).performSemanticsAction(SemanticsActions.ScrollBy) { it(0f, 10_000f) }
        settle()
    }

    private fun windowBottom(): Float = compose.onRoot().getUnclippedBoundsInRoot().bottom.value

    @Test
    fun theFocusedFieldAndTheButtonsComeAboveTheKeyboard() {
        show { shareLinks[gift] = giftLink }
        openShare()
        flip(PARCEL_SHARE_GIFT)
        settle()
        node(PARCEL_SHARE_FROM).performClick()
        settle()
        keyboard(KEYBOARD)
        settle()
        val above = windowBottom() - KEYBOARD
        val field = node(PARCEL_SHARE_FROM).getUnclippedBoundsInRoot()
        assertTrue("From at ${field.top}..${field.bottom}, keyboard from $above", field.bottom.value <= above + 0.5f)
        assertTrue("From at ${field.top}", field.top.value >= node(SHEET_PANEL).getUnclippedBoundsInRoot().top.value)
        // The rest scrolls up above it.
        scrollToEnd()
        val stop = node(PARCEL_SHARE_STOP).getUnclippedBoundsInRoot()
        assertTrue("Stop at ${stop.top}..${stop.bottom}, keyboard from $above", stop.bottom.value <= above + 0.5f)
    }

    @Test
    fun theSheetEndsClearOfTheNavigationBar() {
        show(fontScale = 1.3f) { shareLinks[gift] = giftLink }
        navigationBar(NAVIGATION_BAR)
        openShare()
        val clear = windowBottom() - NAVIGATION_BAR
        val fitted = node(PARCEL_SHARE_STOP).getUnclippedBoundsInRoot()
        assertTrue("Stop at ${fitted.bottom}, the bar from $clear", fitted.bottom.value <= clear)
        // At the large detent, with more than it holds, scrolled to its end.
        flip(PARCEL_SHARE_GIFT)
        settle()
        compose.runOnUiThread { work().large = true }
        settle()
        scrollToEnd()
        assertTrue(node(SHEET_PANEL).getUnclippedBoundsInRoot().top < 80.dp)
        val large = node(PARCEL_SHARE_STOP).getUnclippedBoundsInRoot()
        assertTrue("Stop at ${large.bottom}, the bar from $clear", large.bottom.value <= clear)
    }

    @Test
    fun theCaretIsInk() {
        show()
        openShare()
        flip(PARCEL_SHARE_GIFT)
        settle()
        // A few frames into the focus, while the caret is lit, the window drawn on its looper's clock.
        compose.mainClock.autoAdvance = false
        node(PARCEL_SHARE_NOTE).performClick()
        repeat(3) { compose.mainClock.advanceTimeByFrame() }
        shadowOf(Looper.getMainLooper()).idleFor(Duration.ofMillis(17))
        val pixels = node(PARCEL_SHARE_NOTE).captureToImage().toPixelMap()
        fun count(color: Color): Int {
            var found = 0
            for (x in 0 until pixels.width) for (y in 0 until pixels.height) {
                val pixel = pixels[x, y]
                if (abs(pixel.red - color.red) < 0.05f && abs(pixel.green - color.green) < 0.05f && abs(pixel.blue - color.blue) < 0.05f) found++
            }
            return found
        }
        assertTrue(count(Color(0xFF20251E)) > 0)
        assertEquals(0, count(Color(0xFFF3CF48)))
    }

    // The name row.

    @Test
    fun aLongNameStillShowsCutShortBesideItsTitleAtTheLargestSideBySideText() = longName(fontScale = 1.3f, lines = 1)

    @Test
    fun aLongNameStillShowsCutShortUnderItsTitleAtTheLargestText() = longName(fontScale = 2f, lines = 2)

    private fun longName(fontScale: Float, lines: Int) {
        val name = "Grandmother's hand-knitted winter blanket with its matching cushions"
        show(fontScale = fontScale) {
            parcels.value = parcels.value.map { if (it.id == gift) it.copy(label = name) else it }
            shareLinks[gift] = giftLink
        }
        compose.runOnUiThread { deliveries.navigator.open(gift) }
        settle()
        node(PAGE_SHARE).performClick()
        settle()
        val value = compose.onNode(hasText(name) and hasAnyAncestor(hasTestTag(PARCEL_SHARE_NAME)), useUnmergedTree = true)
        val bounds = value.getUnclippedBoundsInRoot()
        assertTrue("${bounds.width}", bounds.width > 40.dp)
        val layouts = mutableListOf<TextLayoutResult>()
        value.fetchSemanticsNode().config[SemanticsActions.GetTextLayoutResult].action!!.invoke(layouts)
        val layout = layouts.single()
        assertEquals(lines, layout.lineCount)
        assertTrue(layout.isLineEllipsized(lines - 1))
    }
}

private const val KEYBOARD = 336
private const val NAVIGATION_BAR = 48
