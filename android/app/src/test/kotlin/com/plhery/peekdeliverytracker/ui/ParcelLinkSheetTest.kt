package com.plhery.peekdeliverytracker.ui

import android.app.Application
import android.content.ClipboardManager
import android.view.View
import androidx.activity.ComponentActivity
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.ViewRootForTest
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.assert
import androidx.compose.ui.test.assertContentDescriptionEquals
import androidx.compose.ui.test.assertIsEnabled
import androidx.compose.ui.test.assertIsNotEnabled
import androidx.compose.ui.test.assertTextEquals
import androidx.compose.ui.test.getBoundsInRoot
import androidx.compose.ui.test.getUnclippedBoundsInRoot
import androidx.compose.ui.test.hasAnyAncestor
import androidx.compose.ui.test.hasAnyDescendant
import androidx.compose.ui.test.hasContentDescription
import androidx.compose.ui.test.hasTestTag
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.isHeading
import androidx.compose.ui.test.isPopup
import androidx.compose.ui.test.junit4.v2.createAndroidComposeRule
import androidx.compose.ui.test.longClick
import androidx.compose.ui.test.onAllNodesWithTag
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.test.swipeDown
import androidx.compose.ui.test.swipeUp
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.dp
import androidx.lifecycle.Lifecycle
import androidx.test.core.app.ApplicationProvider
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.core.AppLanguage
import com.plhery.peekdeliverytracker.core.AuthenticationState
import com.plhery.peekdeliverytracker.core.CarrierCatalog
import com.plhery.peekdeliverytracker.core.CarrierRefusalShown
import com.plhery.peekdeliverytracker.core.CollectByShown
import com.plhery.peekdeliverytracker.core.DateParser
import com.plhery.peekdeliverytracker.core.DeliveryAnalytics
import com.plhery.peekdeliverytracker.core.DeliveryRequestShown
import com.plhery.peekdeliverytracker.core.Localizer
import com.plhery.peekdeliverytracker.core.LongWaitShown
import com.plhery.peekdeliverytracker.core.NotScannedShown
import com.plhery.peekdeliverytracker.core.Parcel
import com.plhery.peekdeliverytracker.core.ParcelLinkClaim
import com.plhery.peekdeliverytracker.core.ParcelLinkRoute
import com.plhery.peekdeliverytracker.core.ParcelLinkStopped
import com.plhery.peekdeliverytracker.core.PeekAiDoubtShown
import com.plhery.peekdeliverytracker.core.PickupHoursShown
import com.plhery.peekdeliverytracker.core.ShopShown
import com.plhery.peekdeliverytracker.core.ToPickupPointShown
import com.plhery.peekdeliverytracker.core.TrackingNumberCopy
import com.plhery.peekdeliverytracker.core.WrittenAheadShown
import com.plhery.peekdeliverytracker.core.WrittenAheadStepShown
import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.CarrierOutage
import com.plhery.peekdeliverytracker.core.api.CarrierRefusal
import com.plhery.peekdeliverytracker.core.api.DeliveryRequest
import com.plhery.peekdeliverytracker.core.api.DeliveryRequestKind
import com.plhery.peekdeliverytracker.core.api.DeliveryRequestWho
import com.plhery.peekdeliverytracker.core.api.GiftWords
import com.plhery.peekdeliverytracker.core.api.ImportCharges
import com.plhery.peekdeliverytracker.core.api.ParcelFeedbackAnswer
import com.plhery.peekdeliverytracker.core.api.ParcelFeedbackReason
import com.plhery.peekdeliverytracker.core.api.ParcelFeedbackRequestAsked
import com.plhery.peekdeliverytracker.core.api.PeekAi
import com.plhery.peekdeliverytracker.core.api.PeekAiSays
import com.plhery.peekdeliverytracker.core.api.PeekAiWhy
import com.plhery.peekdeliverytracker.core.api.PlannedTrackingEvent
import com.plhery.peekdeliverytracker.core.api.PublicParcelResponse
import com.plhery.peekdeliverytracker.core.api.TrackingStage
import com.plhery.peekdeliverytracker.core.masked
import com.plhery.peekdeliverytracker.core.sharedParcelDetail
import com.plhery.peekdeliverytracker.ui.deliveries.ACTION_ERROR
import com.plhery.peekdeliverytracker.ui.deliveries.CAPTURED
import com.plhery.peekdeliverytracker.ui.deliveries.DeliveriesInbox
import com.plhery.peekdeliverytracker.ui.deliveries.DemoCards
import com.plhery.peekdeliverytracker.ui.deliveries.ErrorAlert
import com.plhery.peekdeliverytracker.ui.deliveries.FEEDBACK_ADD_NOTE
import com.plhery.peekdeliverytracker.ui.deliveries.FEEDBACK_BACK_YES
import com.plhery.peekdeliverytracker.ui.deliveries.FEEDBACK_BUBBLE
import com.plhery.peekdeliverytracker.ui.deliveries.FEEDBACK_CONTACT_LINE
import com.plhery.peekdeliverytracker.ui.deliveries.FEEDBACK_CONTACT_REPLY
import com.plhery.peekdeliverytracker.ui.deliveries.FEEDBACK_NOT_QUITE
import com.plhery.peekdeliverytracker.ui.deliveries.FEEDBACK_QUESTION
import com.plhery.peekdeliverytracker.ui.deliveries.FEEDBACK_REASON
import com.plhery.peekdeliverytracker.ui.deliveries.FEEDBACK_REPORT
import com.plhery.peekdeliverytracker.ui.deliveries.FEEDBACK_WORD
import com.plhery.peekdeliverytracker.ui.deliveries.FEEDBACK_WORDS_SHEET
import com.plhery.peekdeliverytracker.ui.deliveries.FEEDBACK_YES
import com.plhery.peekdeliverytracker.ui.deliveries.FakeParcelLinks
import com.plhery.peekdeliverytracker.ui.deliveries.GlassOverlayLayer
import com.plhery.peekdeliverytracker.ui.deliveries.INLINE_TOAST
import com.plhery.peekdeliverytracker.ui.deliveries.JOURNAL_CHECKING
import com.plhery.peekdeliverytracker.ui.deliveries.JOURNAL_PREDICTED
import com.plhery.peekdeliverytracker.ui.deliveries.JOURNAL_PREDICTED_ROW
import com.plhery.peekdeliverytracker.ui.deliveries.JOURNAL_TOGGLE
import com.plhery.peekdeliverytracker.ui.deliveries.LINK_ADD
import com.plhery.peekdeliverytracker.ui.deliveries.LINK_ALREADY
import com.plhery.peekdeliverytracker.ui.deliveries.LINK_ANNOUNCEMENT
import com.plhery.peekdeliverytracker.ui.deliveries.LINK_CARD
import com.plhery.peekdeliverytracker.ui.deliveries.LINK_CARRIER_SAYS
import com.plhery.peekdeliverytracker.ui.deliveries.LINK_CHECK
import com.plhery.peekdeliverytracker.ui.deliveries.LINK_CHECKS_STOPPED
import com.plhery.peekdeliverytracker.ui.deliveries.LINK_CLOSE
import com.plhery.peekdeliverytracker.ui.deliveries.LINK_DETAIL
import com.plhery.peekdeliverytracker.ui.deliveries.LINK_FAILED
import com.plhery.peekdeliverytracker.ui.deliveries.LINK_FLAG
import com.plhery.peekdeliverytracker.ui.deliveries.LINK_FOLLOW
import com.plhery.peekdeliverytracker.ui.deliveries.LINK_GIFT_CARD
import com.plhery.peekdeliverytracker.ui.deliveries.LINK_GIFT_NOTE
import com.plhery.peekdeliverytracker.ui.deliveries.LINK_LOADING
import com.plhery.peekdeliverytracker.ui.deliveries.LINK_LONG_WAIT
import com.plhery.peekdeliverytracker.ui.deliveries.LINK_NOTE
import com.plhery.peekdeliverytracker.ui.deliveries.LINK_NOTHING
import com.plhery.peekdeliverytracker.ui.deliveries.LINK_NOTHING_CLOSE
import com.plhery.peekdeliverytracker.ui.deliveries.LINK_OPEN_EXISTING
import com.plhery.peekdeliverytracker.ui.deliveries.LINK_OUTAGE_PAGE
import com.plhery.peekdeliverytracker.ui.deliveries.LINK_REFRESH
import com.plhery.peekdeliverytracker.ui.deliveries.LINK_REQUEST
import com.plhery.peekdeliverytracker.ui.deliveries.LINK_RETURN_REASON
import com.plhery.peekdeliverytracker.ui.deliveries.LINK_SCROLL
import com.plhery.peekdeliverytracker.ui.deliveries.LINK_SHEET
import com.plhery.peekdeliverytracker.ui.deliveries.LINK_SIGN_IN
import com.plhery.peekdeliverytracker.ui.deliveries.LINK_STATUS
import com.plhery.peekdeliverytracker.ui.deliveries.LINK_SURPRISE
import com.plhery.peekdeliverytracker.ui.deliveries.LINK_TRY_AGAIN
import com.plhery.peekdeliverytracker.ui.deliveries.JourneySteps
import com.plhery.peekdeliverytracker.ui.deliveries.LINK_WRITTEN_AHEAD
import com.plhery.peekdeliverytracker.ui.deliveries.LinkFixtures
import com.plhery.peekdeliverytracker.ui.deliveries.PAGE_CARRIER_LINK
import com.plhery.peekdeliverytracker.ui.deliveries.PAGE_COPY_NUMBER
import com.plhery.peekdeliverytracker.ui.deliveries.PAGE_NUMBER
import com.plhery.peekdeliverytracker.ui.deliveries.PAGE_PICKUP
import com.plhery.peekdeliverytracker.ui.deliveries.PAGE_PICKUP_COPY
import com.plhery.peekdeliverytracker.ui.deliveries.PAGE_PICKUP_DIRECTIONS
import com.plhery.peekdeliverytracker.ui.deliveries.PAGE_PICKUP_POINT
import com.plhery.peekdeliverytracker.ui.deliveries.PAGE_SHOP_BADGE
import com.plhery.peekdeliverytracker.ui.deliveries.PAY_LINK
import com.plhery.peekdeliverytracker.ui.deliveries.PEEK_AI_CARD
import com.plhery.peekdeliverytracker.ui.deliveries.PEEK_AI_DOUBT
import com.plhery.peekdeliverytracker.ui.deliveries.REQUEST_LINK
import com.plhery.peekdeliverytracker.ui.deliveries.ZurichTime
import com.plhery.peekdeliverytracker.ui.deliveries.assertAnnounced
import com.plhery.peekdeliverytracker.ui.sheet.FullScreenCover
import com.plhery.peekdeliverytracker.ui.sheet.Sheet
import com.plhery.peekdeliverytracker.ui.tabs.LocalTabOverlay
import com.plhery.peekdeliverytracker.ui.tabs.PeekTab
import com.plhery.peekdeliverytracker.ui.theme.SensoryFeedback
import com.plhery.peekdeliverytracker.ui.theme.hapticFeedbackConstant
import java.io.IOException
import java.time.Duration
import java.time.Instant
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.awaitCancellation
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
 * A parcel's link in its sheet (B-S41-B-S50, A-S05), over the root's state as the app shows it, on the sheet's stores
 * in memory ([FakeParcelLinks]): each phase; each reader's keeping block and what its action asks of the parcel store;
 * the owner key's hand-over, once a presentation; Close and the back held while keeping; a second link in place of the
 * first; refresh, its ticker and its failure; the gifts; the link resumed after sign-in; the list taking what the sheet
 * closed on; the sheet over another sheet and over a cover; TalkBack; the number, hidden or whole, its copy and its
 * selection, the import charges and the quiet note (B-S46, B-S47, B-S76, B-H03, B-G04); the question under the history,
 * on the sheet and on the way back from the carrier's page, and its note's sheet over the link's. On synthetic links.
 */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = PHONE)
class ParcelLinkSheetTest {
    private val compose = createAndroidComposeRule<ComponentActivity>()

    @get:Rule
    val rules: RuleChain = RuleChain.outerRule(ZurichTime()).around(compose)

    private val localizer = Localizer(AppLanguage.En, variant = "android")
    private lateinit var links: FakeParcelLinks
    private val inbox = DeliveriesInbox()
    private val views = mutableListOf<String>()
    private var now: Instant = CAPTURED

    private val viewerId = LinkFixtures.viewer().link.id
    private val giftId = LinkFixtures.wrappedGift().link.id

    private fun text(key: String, values: Map<String, String> = emptyMap()) = localizer.text(key, values)

    /** The root signed in as `state`, its link sheet on `links`, the list and its parcels the demo's. */
    private fun show(
        links: FakeParcelLinks,
        state: AuthenticationState = links.session.value,
        fontScale: Float = 1f,
        deliveries: (@Composable () -> Unit)? = null,
    ) {
        this.links = links
        links.session.value = state
        compose.setContent {
            val density = LocalDensity.current
            CompositionLocalProvider(LocalDensity provides Density(density.density, fontScale)) {
                RootHost(
                    state = state, links = links, inbox = inbox, onView = { views += it }, now = { now }, deliveries = deliveries,
                )
            }
        }
        compose.waitForIdle()
    }

    private fun open(id: String = viewerId, key: String? = null) {
        compose.runOnUiThread { links.links.open(ParcelLinkRoute(id = id, key = key)) }
        settle()
    }

    private fun settle() {
        compose.mainClock.advanceTimeBy(1_000)
        compose.waitForIdle()
    }

    private fun exists(tag: String): Boolean = compose.onAllNodesWithTag(tag, useUnmergedTree = true).fetchSemanticsNodes().isNotEmpty()

    /** Whether TalkBack reaches the node tagged `tag`. */
    private fun reachable(tag: String): Boolean = compose.onAllNodesWithTag(tag).fetchSemanticsNodes().isNotEmpty()

    private fun shows(text: String): Boolean = compose.onAllNodesWithText(text, substring = true, useUnmergedTree = true).fetchSemanticsNodes().isNotEmpty()

    /** One heading reads `text`. */
    private fun assertHeading(text: String) =
        assertEquals(text, 1, compose.onAllNodes(isHeading() and hasText(text), useUnmergedTree = true).fetchSemanticsNodes().size)

    /** The tab named `name` chosen in the tab bar. */
    private fun choose(name: String) {
        compose.onNodeWithContentDescription(name).performClick()
        settle()
    }

    private fun back() {
        compose.runOnUiThread { compose.activity.onBackPressedDispatcher.onBackPressed() }
        settle()
    }

    // Phases

    @Test
    fun aLinkShowsASpinnerWhileItIsReadThenItsParcel() {
        val answer = CompletableDeferred<PublicParcelResponse?>()
        show(FakeParcelLinks().apply { read = { _, _ -> answer.await() } })
        open()
        assertTrue(exists(LINK_SHEET))
        assertTrue(exists(LINK_LOADING))
        assertEquals(listOf(viewerId to null), links.reads)

        answer.complete(LinkFixtures.viewer())
        settle()
        assertFalse(exists(LINK_LOADING))
        assertTrue(exists(LINK_CARD))
        // Its title, the status as a heading, and its number as the link hides it.
        assertTrue(shows(text("link.shared")))
        assertHeading(localizer.parcelStatus(Parcel(shared = LinkFixtures.viewer().parcel)))
        assertTrue(shows("••• 3456"))
        assertEquals("One read a presentation", 1, links.reads.size)
    }

    /** The sheet left open overnight, its link not read again: the day it is expected is named from the day it has become. */
    @Test
    fun theSheetSaysTheNewDayAsTheAppComesBack() {
        val parcel = Parcel(shared = LinkFixtures.viewer().parcel)
        fun detail() = compose.onNodeWithTag(LINK_DETAIL, useUnmergedTree = true).fetchSemanticsNode()
            .config.getOrNull(SemanticsProperties.Text).orEmpty().joinToString { it.text }
        show(FakeParcelLinks())
        open()
        val evening = localizer.sharedParcelDetail(parcel, now)
        assertEquals(evening, detail())

        compose.activityRule.scenario.moveToState(Lifecycle.State.CREATED)
        now = Instant.parse("2026-10-30T07:00:00Z")
        compose.activityRule.scenario.moveToState(Lifecycle.State.RESUMED)
        settle()
        val morning = localizer.sharedParcelDetail(parcel, now)
        assertFalse(evening == morning)
        assertEquals(morning, detail())
    }

    @Test
    fun closingTheSheetStopsItsRead() {
        var stopped = false
        show(
            FakeParcelLinks().apply {
                read = { _, _ ->
                    try {
                        awaitCancellation()
                    } finally {
                        stopped = true
                    }
                }
            },
        )
        open()
        assertTrue(exists(LINK_LOADING))
        assertFalse(stopped)
        compose.onNodeWithTag(LINK_CLOSE).performClick()
        settle()
        assertTrue("Close stops the read, as `.task` stops with its view", stopped)
    }

    @Test
    fun aLinkGoneOrStoppedShowsNothingWithCloseAndAHeading() {
        show(FakeParcelLinks(answer = null))
        open()
        assertTrue(exists(LINK_NOTHING))
        assertHeading(text("link.gone.title"))
        assertTrue(shows(text("link.gone.body")))
        compose.onNodeWithTag(LINK_NOTHING_CLOSE).performClick()
        settle()
        assertNull(links.links.route)
        assertFalse(exists(LINK_SHEET))

        links.read = { _, _ -> throw ParcelLinkStopped() }
        open()
        assertHeading(text("share.stopped.title"))
        assertTrue(shows(text("share.stopped.body")))
        // A stopped link keeps the sheet to itself: no title.
        assertFalse(shows(text("link.shared")))
    }

    @Test
    fun aReadThatFailsSaysWhyAndTriesAgain() {
        show(FakeParcelLinks().apply { read = { _, _ -> throw IOException("offline") } })
        open()
        assertTrue(exists(LINK_FAILED))
        assertTrue(shows(text("error.connection")))

        links.read = { _, _ -> throw IllegalStateException("broken") }
        compose.onNodeWithTag(LINK_TRY_AGAIN).performClick()
        settle()
        assertEquals(2, links.reads.size)
        assertTrue(shows(text("native.error.serviceFailed")))

        links.read = { _, _ -> LinkFixtures.viewer() }
        compose.onNodeWithTag(LINK_TRY_AGAIN).performClick()
        settle()
        assertTrue(exists(LINK_CARD))
    }

    // The shop

    /** The pill naming a link's shop, and the actions counted about it, each with its shop. */
    private fun pills(): Int = compose.onAllNodesWithTag(PAGE_SHOP_BADGE, useUnmergedTree = true).fetchSemanticsNodes().size

    private fun shopActions(): List<Pair<String, String?>> =
        links.actions.indices.filter { links.actions[it].startsWith("shop-") }.map { links.actions[it] to links.reasons[it] }

    private fun openNamingShop(id: String = viewerId, shop: String = "Amazon") {
        compose.runOnUiThread { links.links.open(ParcelLinkRoute(id = id, shop = shop)) }
        settle()
    }

    @Test
    fun aLinkNamingItsShopWearsItsPillByTheCarrierCountedOnceWhileTheAppRuns() {
        ShopShown.reset()
        show(FakeParcelLinks(answer = LinkFixtures.viewer()))
        openNamingShop()
        assertEquals(1, pills())
        // TalkBack reads where it came from.
        val from = text("parcel.fromShop", mapOf("shop" to "Amazon"))
        assertEquals(1, compose.onAllNodes(hasTestTag(PAGE_SHOP_BADGE) and hasContentDescription(from)).fetchSemanticsNodes().size)
        assertEquals(listOf("shop-badge-page-shown" to "amazon"), shopActions())

        compose.onNodeWithTag(LINK_CLOSE).performClick()
        settle()
        openNamingShop()
        assertEquals(1, pills())
        assertEquals(1, shopActions().size)
    }

    @Test
    fun aLinkWithoutAShopWearsNoPill() {
        ShopShown.reset()
        show(FakeParcelLinks(answer = LinkFixtures.viewer()))
        open()
        check(exists(LINK_CARD))
        assertEquals(0, pills())
        assertEquals(emptyList<Pair<String, String?>>(), shopActions())
    }

    @Test
    fun aGiftKeepsItsShopInsideUntilItIsOpenedAndTheWordsNameIt() {
        ShopShown.reset()
        val opened = "o7Xr6bMh5YaQ"
        val openedGift = LinkFixtures.openedGift().let { it.copy(link = it.link.copy(giftWords = it.link.giftWords?.copy(shop = "Corner Print Shop"))) }
        show(FakeParcelLinks().apply { read = { id, _ -> if (id == opened) openedGift else LinkFixtures.wrappedGift() } })
        openNamingShop(giftId)
        check(exists(LINK_GIFT_CARD))
        assertEquals(0, pills())
        open(opened)
        check(exists(LINK_GIFT_NOTE))
        assertEquals(1, pills())
        assertTrue(shows("Corner Print Shop"))
        assertEquals("Corner Print Shop", links.links.route?.shop)
        assertEquals(listOf("shop-badge-page-shown" to "other"), shopActions())
    }

    @Test
    fun aKeptLinkKeepsItsShop() {
        show(FakeParcelLinks(answer = LinkFixtures.keepable()), FakeParcelLinks.READER)
        openNamingShop()
        compose.onNodeWithTag(LINK_ADD).performClick()
        settle()
        assertEquals(listOf(ParcelLinkRoute(id = viewerId, shop = "Amazon")), links.kept)
    }

    // Signed in

    @Test
    fun someoneSignedInKeepsTheParcelAndTheListShowsItAdded() {
        show(FakeParcelLinks(answer = LinkFixtures.keepable()), FakeParcelLinks.READER)
        open()
        assertTrue(shows(text("link.addHint")))
        assertFalse(exists(LINK_FOLLOW))
        compose.onNodeWithTag(LINK_ADD).performClick()
        settle()
        assertEquals(listOf(ParcelLinkRoute(id = viewerId)), links.kept)
        // Added: the sheet closes, and the list says so.
        assertNull(links.links.route)
        assertFalse(exists(LINK_SHEET))
        assertTrue(exists(INLINE_TOAST))
        assertTrue(shows(text("link.added")))
        assertNull(inbox.linkAdded.value)
    }

    @Test
    fun aFullAccountOrAFailedKeepSaysSoAndKeepsTheSheet() {
        show(FakeParcelLinks(answer = LinkFixtures.keepable()).apply { keeping = { ParcelLinkClaim.Full } }, FakeParcelLinks.READER)
        open()
        compose.onNodeWithTag(LINK_ADD).performClick()
        settle()
        assertTrue(exists(LINK_SHEET))
        assertTrue(shows(text("linkapp.full")))

        links.keeping = { throw IOException("The keep failed") }
        compose.onNodeWithTag(LINK_ADD).performClick()
        settle()
        assertTrue(shows("The keep failed"))
        assertEquals(2, links.kept.size)
    }

    @Test
    fun aParcelTheAccountFollowsAlreadyOpensOnTheList() {
        val kind = DemoCards.parcel("Kind of Blue").id
        show(FakeParcelLinks(answer = LinkFixtures.keepable()).apply { keeping = { ParcelLinkClaim.Already(kind) } }, FakeParcelLinks.READER)
        open()
        compose.onNodeWithTag(LINK_ADD).performClick()
        settle()
        assertTrue(exists(LINK_ALREADY))
        assertTrue(shows(text("link.already.title")))
        compose.onNodeWithTag(LINK_OPEN_EXISTING).performClick()
        settle()
        assertNull(links.links.route)
        assertEquals(0, links.deviceParcelsShown)
        assertTrue(links.actions.contains("parcel-link-open-existing"))
        assertEquals("parcel", views.last())
    }

    @Test
    fun aLinkThatCannotBeKeptHasNoKeepingBlockForSomeoneSignedIn() {
        show(FakeParcelLinks(answer = LinkFixtures.viewer()), FakeParcelLinks.READER)
        open()
        assertTrue(exists(LINK_CARD))
        assertFalse(exists(LINK_ADD))
        assertFalse(exists(LINK_FOLLOW))
        assertFalse(exists(LINK_SIGN_IN))
    }

    // Signed out

    /** Android's own, without Firebase's settings: a phone without pushes follows the parcel without promising them. */
    @Test
    fun aPhoneWithoutPushFollowsTheParcelWithoutPromisingNotifications() {
        show(FakeParcelLinks(answer = LinkFixtures.keepable(), pushAvailable = false))
        open()
        assertTrue(exists(LINK_FOLLOW))
        assertFalse(shows(text("native.follow.hint")))
        compose.onNodeWithTag(LINK_FOLLOW).performClick()
        settle()
        assertEquals(listOf(ParcelLinkRoute(id = viewerId)), links.followed)
    }

    @Test
    fun someoneSignedOutFollowsTheParcelOnThisPhoneOrSignsInToKeepIt() {
        show(FakeParcelLinks(answer = LinkFixtures.keepable()))
        open()
        assertTrue(shows(text("native.follow.hint")))
        assertTrue(exists(LINK_SIGN_IN))
        assertFalse(exists(LINK_ADD))
        compose.onNodeWithTag(LINK_FOLLOW).performClick()
        settle()
        assertEquals(listOf(ParcelLinkRoute(id = viewerId)), links.followed)
        assertTrue(links.actions.contains("parcel-link-alerts"))
        assertNull(links.links.route)
        assertTrue(shows(text("link.added")))
    }

    /**
     * `.onChange(of: links.arrival) { selectedTab = 0 }` (A-L11): the sheet gone on a parcel to open, over another tab,
     * brings the deliveries forward with it.
     */
    @Test
    fun aParcelToOpenFromAnotherTabBringsTheDeliveriesForward() {
        val kind = DemoCards.parcel("Kind of Blue").id
        show(FakeParcelLinks(answer = LinkFixtures.keepable()).apply { here = kind })
        choose("Passport")
        assertTrue(exists(PeekTab.Passport.screen))
        open()
        compose.onNodeWithTag(LINK_OPEN_EXISTING).performClick()
        settle()
        assertFalse(exists(PeekTab.Passport.screen))
        assertEquals("parcel", views.last())
    }

    /**
     * As linkAlertsOver in src/lib/stages.ts: nothing is left to tell once the parcel arrived, so signing in to keep it is
     * all that is offered; a delivery only a tracking service reported still is followed.
     */
    @Test
    fun aParcelThatArrivedIsNoLongerOfferedToFollow() {
        val arrived = LinkFixtures.arrived().parcel
        val unconfirmed = arrived.copy(carrierData = arrived.carrierData.copy(unconfirmedDeliveryUntil = "2026-10-31T09:00:00Z"))
        show(FakeParcelLinks().apply { read = { id, _ -> LinkFixtures.keepable().copy(parcel = if (id == viewerId) arrived else unconfirmed) } })
        open()
        assertFalse(exists(LINK_FOLLOW))
        assertFalse(shows(text("native.follow.hint")))
        assertTrue(exists(LINK_SIGN_IN))
        open("unconfirmed")
        assertTrue(exists(LINK_FOLLOW))
    }

    /** Followed over the friends, the deliveries come forward and say it was added (`Arrival.added`). */
    @Test
    fun aParcelFollowedFromAnotherTabBringsTheDeliveriesForwardSayingSo() {
        show(FakeParcelLinks(answer = LinkFixtures.keepable()))
        choose("Friends")
        assertTrue(exists(PeekTab.Friends.screen))
        open()
        compose.onNodeWithTag(LINK_FOLLOW).performClick()
        settle()
        assertFalse(exists(PeekTab.Friends.screen))
        assertTrue(shows(text("link.added")))
    }

    @Test
    fun aParcelThisPhoneFollowsAlreadyOpensAmongItsOwn() {
        val kind = DemoCards.parcel("Kind of Blue").id
        show(FakeParcelLinks(answer = LinkFixtures.keepable()).apply { here = kind })
        open()
        assertFalse(exists(LINK_FOLLOW))
        compose.onNodeWithTag(LINK_OPEN_EXISTING).performClick()
        settle()
        assertEquals(1, links.deviceParcelsShown)
        assertNull(links.links.route)
        assertEquals("parcel", views.last())
    }

    @Test
    fun withoutAServerSomeoneSignedOutCanOnlySignInAndWithoutSignInNothingAtAll() {
        show(FakeParcelLinks(answer = LinkFixtures.keepable(), tracksWithoutAccount = false))
        open()
        assertFalse(exists(LINK_FOLLOW))
        compose.onNodeWithTag(LINK_SIGN_IN).performClick()
        settle()
        assertEquals("A guest is asked to sign in over the sheet", 1, links.unlocks)
        assertEquals(0, links.signIns)
        assertTrue(links.actions.contains("parcel-link-sign-in"))
        assertEquals("The sheet stays under the sign-in", ParcelLinkRoute(id = viewerId), links.links.route)
        assertTrue(exists(LINK_SHEET))
        assertNotNull(links.links.remembered)
    }

    @Test
    fun withNeitherServerNorSignInThereIsNoKeepingBlock() {
        show(FakeParcelLinks(answer = LinkFixtures.keepable(), tracksWithoutAccount = false, authenticationConfigured = false))
        open()
        assertTrue(exists(LINK_CARD))
        assertFalse(exists(LINK_FOLLOW))
        assertFalse(exists(LINK_SIGN_IN))
    }

    // The owner key

    @Test
    fun aHandedOverLinkIsKeptByItselfOnceAPresentation() {
        show(FakeParcelLinks(answer = LinkFixtures.owner()).apply { keeping = { ParcelLinkClaim.Full } }, FakeParcelLinks.READER)
        open(key = LinkFixtures.KEY)
        assertEquals(listOf(viewerId to LinkFixtures.KEY), links.reads)
        assertEquals(listOf(ParcelLinkRoute(id = viewerId, key = LinkFixtures.KEY)), links.kept)
        // A handed-over parcel is the person's own: no title.
        assertFalse(shows(text("link.shared")))

        compose.onNodeWithTag(LINK_REFRESH).performClick()
        settle()
        assertEquals(2, links.reads.size)
        assertEquals("Not again in the same presentation", 1, links.kept.size)

        open(key = LinkFixtures.KEY)
        assertEquals("Again in a new one", 2, links.kept.size)
    }

    @Test
    fun aHandedOverLinkIsFollowedByItselfOnThisPhoneOnce() {
        show(FakeParcelLinks(answer = LinkFixtures.owner()).apply { following = { _, _ -> ParcelLinkClaim.Already(null) } })
        open(key = LinkFixtures.KEY)
        assertEquals(listOf(ParcelLinkRoute(id = viewerId, key = LinkFixtures.KEY)), links.followed)
        assertTrue(exists(LINK_SHEET))
        compose.onNodeWithTag(LINK_REFRESH).performClick()
        settle()
        assertEquals(1, links.followed.size)
    }

    @Test
    fun aKeyThatIsNotTheOwnersIsNeitherKeptNorFollowedByItself() {
        show(FakeParcelLinks(answer = LinkFixtures.keepable()), FakeParcelLinks.READER)
        open(key = LinkFixtures.KEY)
        assertTrue(exists(LINK_ADD))
        assertEquals(emptyList<ParcelLinkRoute>(), links.kept)
        assertNull("The store drops a key that is no key", links.links.route?.key)
    }

    // Close and the back while keeping

    @Test
    fun whileKeepingCloseIsOffAndTheBackKeepsTheSheet() {
        val claim = CompletableDeferred<ParcelLinkClaim>()
        show(FakeParcelLinks(answer = LinkFixtures.keepable()).apply { keeping = { claim.await() } }, FakeParcelLinks.READER)
        open()
        compose.onNodeWithTag(LINK_CLOSE).assertIsEnabled()
        compose.onNodeWithTag(LINK_ADD).performClick()
        settle()
        compose.onNodeWithTag(LINK_CLOSE).assertIsNotEnabled()
        compose.onNodeWithTag(LINK_ADD).assertIsNotEnabled()
        back()
        assertNotNull(links.links.route)
        assertTrue(exists(LINK_SHEET))

        claim.complete(ParcelLinkClaim.Full)
        settle()
        compose.onNodeWithTag(LINK_CLOSE).assertIsEnabled()
        back()
        assertNull(links.links.route)
        assertFalse(exists(LINK_SHEET))
    }

    // A second link

    @Test
    fun aSecondLinkOpensInTheSheetInPlaceOfTheFirst() {
        show(FakeParcelLinks().apply { read = { id, _ -> if (id == giftId) LinkFixtures.wrappedGift() else LinkFixtures.viewer() } })
        open()
        assertTrue(exists(LINK_CARD))
        open(giftId)
        assertEquals(listOf(viewerId to null, giftId to null), links.reads)
        assertTrue(exists(LINK_GIFT_CARD))
        assertFalse(exists(LINK_CARD))
        assertEquals(1, compose.onAllNodesWithTag(LINK_SHEET).fetchSemanticsNodes().size)
    }

    /** A link opened over another starts at the top, not where the reader had scrolled the first one's history. */
    @Test
    fun aSecondLinkStartsAtTheTopOfItsPage() {
        show(FakeParcelLinks().apply { read = { _, _ -> LinkFixtures.viewer() } }, fontScale = 2f)
        open()
        compose.onNodeWithTag(LINK_SCROLL).performTouchInput { swipeUp() }
        settle()
        assertTrue("The first link scrolled", linkScroll() > 0f)
        open(giftId)
        assertEquals(0f, linkScroll())
    }

    private fun linkScroll(): Float =
        compose.onNodeWithTag(LINK_SCROLL).fetchSemanticsNode().config[SemanticsProperties.VerticalScrollAxisRange].value()

    @Test
    fun aLinkThatComesWhileTheSheetGoesLetsTheListTakeWhatItClosedOnFirst() {
        show(
            FakeParcelLinks().apply { read = { id, _ -> if (id == giftId) LinkFixtures.wrappedGift() else LinkFixtures.keepable() } },
            FakeParcelLinks.READER,
        )
        open()
        compose.mainClock.autoAdvance = false
        compose.onNodeWithTag(LINK_ADD).performClick()
        compose.mainClock.advanceTimeByFrame()
        assertNull("Added: the sheet goes", links.links.route)
        // Another link before it has gone brings it back up, as a new presentation.
        compose.runOnUiThread { links.links.open(ParcelLinkRoute(id = giftId)) }
        repeat(3) { compose.mainClock.advanceTimeByFrame() }
        assertNull("The list took the parcel added", links.links.arrival)
        compose.mainClock.autoAdvance = true
        settle()
        assertTrue(exists(LINK_GIFT_CARD))
        assertTrue(exists(INLINE_TOAST))
        assertTrue(shows(text("link.added")))

        compose.onNodeWithTag(LINK_CLOSE).performClick()
        settle()
        assertNull(links.links.arrival)
        assertNull(inbox.linkAdded.value)
    }

    // Refresh

    @Test
    fun refreshReadsTheLinkAgainAndAFailureStaysUnderTheCard() {
        show(FakeParcelLinks())
        open()
        compose.onNodeWithTag(LINK_REFRESH).performClick()
        settle()
        assertEquals(2, links.reads.size)
        assertFalse(exists(LINK_NOTE))

        links.read = { _, _ -> throw IOException("offline") }
        compose.onNodeWithTag(LINK_SCROLL).performTouchInput { swipeDown() }
        settle()
        assertEquals("A pull reads it again", 3, links.reads.size)
        assertTrue(exists(LINK_CARD))
        assertTrue(exists(LINK_NOTE))
        assertTrue(shows(text("error.connection")))
    }

    @Test
    fun aPullDrawsTheContentDownHoldsAGapOverItWhileTheLinkIsReadAgainThenClosesIt() {
        show(FakeParcelLinks())
        open()
        fun cardTop() = compose.onNodeWithTag(LINK_CARD).getBoundsInRoot().top
        val rest = cardTop()
        val answer = CompletableDeferred<PublicParcelResponse?>()
        links.read = { _, _ -> answer.await() }
        compose.onNodeWithTag(LINK_SCROLL).performTouchInput {
            down(center)
            repeat(28) { moveBy(Offset(0f, 25.dp.toPx())) }
        }
        compose.waitForIdle()
        val pulled = cardTop()
        assertTrue("The content follows the finger: from $rest to $pulled", pulled > rest + 100.dp)
        assertEquals("Pulled far enough, the link is read again under the finger", 2, links.reads.size)

        compose.onNodeWithTag(LINK_SCROLL).performTouchInput { up() }
        settle()
        assertEquals("The gap the refresh control holds open", 60f, (cardTop() - rest).value, 1f)

        answer.complete(LinkFixtures.viewer())
        settle()
        assertEquals(rest.value, cardTop().value, 0.5f)
        assertEquals(2, links.reads.size)
    }

    @Test
    fun theRefreshButtonSaysWhenTheLinkWasUpdatedAndKeepsItCurrent() {
        show(FakeParcelLinks())
        open()
        val synced = LinkFixtures.viewer().parcel.lastSyncedAt!!
        fun updated() = text("parcel.updated", mapOf("date" to localizer.relativeTime(from = synced, now = now)))
        val first = updated()
        // The age it shows, then its name: Voice Access answers to either.
        fun label() = compose.onNodeWithTag(LINK_REFRESH).fetchSemanticsNode().config.getOrNull(SemanticsProperties.ContentDescription)
        assertEquals(listOf("$first, ${text("detail.checkNow")}"), label())

        now = CAPTURED.plus(Duration.ofMinutes(10))
        compose.mainClock.advanceTimeBy(61_000)
        compose.waitForIdle()
        val later = updated()
        assertFalse(first == later)
        assertEquals(listOf("$later, ${text("detail.checkNow")}"), label())
    }

    /** Where the age doesn't fit beside the arrow, the arrow alone, read as its name with the age as its value. */
    @Test
    @Config(qualifiers = "w240dp-h640dp-xhdpi")
    fun whereTheAgeDoesNotFitTheRefreshButtonIsReadAsItsNameWithTheAgeAsItsValue() {
        show(FakeParcelLinks(), fontScale = 2f)
        open()
        val synced = LinkFixtures.viewer().parcel.lastSyncedAt!!
        val updated = text("parcel.updated", mapOf("date" to localizer.relativeTime(from = synced, now = now)))
        compose.onNodeWithTag(LINK_REFRESH)
            .assert(SemanticsMatcher.expectValue(SemanticsProperties.ContentDescription, listOf(text("detail.checkNow"))))
            .assert(SemanticsMatcher.expectValue(SemanticsProperties.StateDescription, updated))
    }

    // Gifts

    // The number, the charges and the quiet note

    /** A parcel's link, every one of its scans moved `days` earlier. */
    private fun PublicParcelResponse.earlier(days: Long) = copy(
        parcel = parcel.copy(
            trackingEvents = parcel.trackingEvents.map {
                it.copy(occurredAt = DateParser.isoString(checkNotNull(DateParser.date(it.occurredAt)).minus(Duration.ofDays(days))))
            },
        ),
    )

    private fun clipboard(): String? =
        compose.activity.getSystemService(ClipboardManager::class.java).primaryClip?.getItemAt(0)?.text?.toString()

    private fun rootView(): View = (compose.onRoot().fetchSemanticsNode().root as ViewRootForTest).view

    @Test
    fun aHiddenNumberIsReadAsOneMaskedWithTheCarriersSearchPageAndNoCopy() {
        show(FakeParcelLinks())
        open()
        val masked = checkNotNull(LinkFixtures.viewer().parcel.numberHint).masked
        compose.onNode(hasText(text("detail.trackingNumber")) and hasText(masked)).performScrollTo()
        assertFalse(exists(PAGE_NUMBER))
        assertFalse(exists(PAGE_COPY_NUMBER))
        compose.onNodeWithTag(PAGE_CARRIER_LINK).performScrollTo().performClick()
        assertEquals(listOf("parcel-carrier-link"), links.actions.filter { it == "parcel-carrier-link" })
    }

    @Test
    fun aCarriersSiteDownIsToldOnTheLinksCardWithTheCarriersPage() {
        val viewer = LinkFixtures.viewer()
        val outage = CarrierOutage(carrier = CarrierId.Dpd, since = "2026-11-19T12:20:41Z", trackingUrl = "https://example.com/track")
        show(FakeParcelLinks().apply { read = { _, _ -> viewer.copy(parcel = viewer.parcel.copy(carrierOutage = outage)) } })
        open()
        val name = CarrierCatalog.shared.info(CarrierId.Dpd, AppLanguage.En).displayName
        assertTrue(shows(text("parcel.carrierOutage", mapOf("carrier" to name))))
        compose.onNodeWithTag(LINK_OUTAGE_PAGE).performScrollTo().performClick()
        assertEquals(listOf("parcel-carrier-link"), links.actions.filter { it == "parcel-carrier-link" })
    }

    @Test
    fun aCarrierThatRefusesEveryCheckIsSaidOnTheLinksCardWithOneLinkToItsPage() {
        CarrierRefusalShown.reset()
        val shown = LinkFixtures.keepable()
        val refusal = CarrierRefusal(carrier = CarrierId.Dpd, since = "2026-11-19T12:20:41Z", trackingUrl = "https://example.com/track")
        show(FakeParcelLinks().apply { read = { _, _ -> shown.copy(parcel = shown.parcel.copy(carrierRefusal = refusal)) } })
        open()
        val dpd = mapOf("carrier" to CarrierCatalog.shared.info(CarrierId.Dpd, AppLanguage.En).displayName)
        assertTrue(shows(text("parcel.carrierRefusal", dpd)))
        assertFalse(shows(text("parcel.carrierOutage", dpd)))
        assertFalse(exists(PAGE_CARRIER_LINK))
        compose.onNodeWithTag(LINK_OUTAGE_PAGE).performScrollTo().performClick()
        assertEquals("refusal", links.reasons[links.actions.indexOf("parcel-carrier-link")])
        assertEquals(1, links.actions.count { it == "carrier-refusal-shown" })
    }

    @Test
    fun aRefusingCarriersPageIsNotLinkedOnALinkThatHidesTheNumber() {
        val viewer = LinkFixtures.viewer()
        val refusal = CarrierRefusal(carrier = CarrierId.Dpd, since = "2026-11-19T12:20:41Z", trackingUrl = null)
        show(FakeParcelLinks().apply { read = { _, _ -> viewer.copy(parcel = viewer.parcel.copy(carrierRefusal = refusal)) } })
        open()
        val dpd = mapOf("carrier" to CarrierCatalog.shared.info(CarrierId.Dpd, AppLanguage.En).displayName)
        assertTrue(shows(text("parcel.carrierRefusal", dpd)))
        assertFalse(exists(LINK_OUTAGE_PAGE))
        // The carrier's search page stays under the masked number.
        assertTrue(exists(PAGE_CARRIER_LINK))
    }

    // As src/peek/ParcelPage.test.tsx: after a missed delivery or a problem, the page quotes the carrier; not on the way, nor of a wrapped gift.
    @Test
    fun aMissedDeliveryOrAProblemQuotesTheCarrierOnALinkThatIsNoSurprise() {
        val viewer = LinkFixtures.viewer()
        val gift = LinkFixtures.wrappedGift()
        val scan = viewer.parcel.trackingEvents.first()
        fun PublicParcelResponse.last(stage: TrackingStage, words: String) =
            copy(parcel = parcel.copy(trackingEvents = listOf(scan.copy(packageId = parcel.id, stage = stage, description = words))))
        var answer = viewer
        show(FakeParcelLinks().apply { read = { id, _ -> if (id == giftId) gift.last(TrackingStage.FailedAttempt, "Nobody was home") else answer } })
        val dpd = mapOf("carrier" to CarrierCatalog.shared.info(CarrierId.Dpd, AppLanguage.En).displayName)
        fun close() {
            compose.onNodeWithTag(LINK_CLOSE).performClick()
            settle()
        }
        open()
        assertFalse(exists(LINK_CARRIER_SAYS))
        assertFalse(exists(LINK_FLAG))
        for ((stage, words) in listOf(TrackingStage.FailedAttempt to "Nobody was home", TrackingStage.Exception to "The address is incomplete")) {
            close()
            answer = viewer.last(stage, words)
            open()
            assertTrue("$stage", exists(LINK_CARRIER_SAYS))
            assertFlag("attention.${stage.rawValue}")
            assertTrue(shows(text("link.carrierSays", dpd)))
            assertTrue(shows("“$words”"))
        }
        close()
        open(giftId)
        assertTrue(exists(LINK_GIFT_CARD))
        assertFalse(exists(LINK_CARRIER_SAYS))
        assertFalse(exists(LINK_FLAG))
        assertFalse(shows("“Nobody was home”"))
    }

    /** The card of the link flags its parcel with the words of `key`. */
    private fun assertFlag(key: String) {
        compose.onNodeWithTag(LINK_FLAG, useUnmergedTree = true).assert(hasAnyDescendant(hasText(text(key))))
    }

    // As src/peek/parcel/parcelCard.ts.
    @Test
    fun aLinksCardFlagsCustomsUnlessItSaysTheCarriersSiteIsDown() {
        val viewer = LinkFixtures.viewer()
        val held = viewer.parcel.copy(trackingEvents = listOf(viewer.parcel.trackingEvents.first().copy(stage = TrackingStage.Customs)))
        val outage = CarrierOutage(carrier = CarrierId.Dpd, since = "2026-11-19T12:20:41Z", trackingUrl = "https://example.com/track")
        show(FakeParcelLinks().apply {
            read = { id, _ -> viewer.copy(link = viewer.link.copy(id = id), parcel = if (id == giftId) held.copy(carrierOutage = outage) else held) }
        })
        open()
        assertFlag("attention.customs")
        assertFalse(exists(LINK_CARRIER_SAYS))
        open(giftId)
        assertTrue(shows(text("parcel.carrierOutage", mapOf("carrier" to CarrierCatalog.shared.info(CarrierId.Dpd, AppLanguage.En).displayName))))
        assertFalse(exists(LINK_FLAG))
    }

    // As src/peek/ParcelPage.test.tsx: whoever has the link reads who can correct the address; its owner alone gets the page.
    @Test
    fun aWrongAddressSaysWhoCanCorrectItWithThePageForItsOwnerAloneAndNothingOnAWrappedGift() {
        DeliveryRequestShown.reset()
        val page = "https://www.laposte.fr/conseils-pratiques/erreur-adresse-incomplete"
        fun asked(response: PublicParcelResponse, url: String? = null): PublicParcelResponse {
            val scan = response.parcel.trackingEvents.first().copy(stage = TrackingStage.Exception, description = "Incorrect address")
            val request = DeliveryRequest(DeliveryRequestKind.Address, scan.id, DeliveryRequestWho.Recipient, CarrierId.LaPoste, url)
            return response.copy(parcel = response.parcel.copy(trackingEvents = listOf(scan), deliveryRequest = request))
        }
        val own = "n5Tp4zKf3VwY"
        show(FakeParcelLinks().apply {
            read = { id, _ ->
                when (id) {
                    giftId -> asked(LinkFixtures.wrappedGift())
                    own -> asked(LinkFixtures.owner(), page).let { it.copy(link = it.link.copy(id = own)) }
                    else -> asked(LinkFixtures.viewer())
                }
            }
        })
        val line = "You can correct it at La Poste / Colissimo. Peek can’t pass an address on."
        open()
        assertTrue(exists(LINK_REQUEST))
        assertFlag("attention.address")
        assertTrue(shows(line))
        assertTrue(shows("“Incorrect address”"))
        assertFalse(exists(REQUEST_LINK))
        open(own)
        assertTrue(shows(line))
        compose.onNodeWithTag(REQUEST_LINK).performScrollTo().performClick()
        val opens = links.actions.withIndex().filter { it.value == "parcel-delivery-request-open" }
        assertEquals(listOf("recipient"), opens.map { links.reasons[it.index] })
        open(giftId)
        assertTrue(exists(LINK_GIFT_CARD))
        assertFalse(exists(LINK_REQUEST))
        DeliveryRequestShown.reset()
    }

    // As src/peek/ParcelPage.test.tsx: a return's card sends its reader to the sender, and the words that started it say why.
    @Test
    fun aLinkOnItsWayBackSaysWhyAndWhoToAskAndOnceBackOnlyWhoToAsk() {
        val viewer = LinkFixtures.viewer()
        val start = viewer.parcel.trackingEvents.first().copy(stage = TrackingStage.Exception, description = "Refused by the recipient")
        val returning = viewer.copy(parcel = viewer.parcel.copy(returnScan = start.id, returnReasonScan = start.id, trackingEvents = listOf(start)))
        val returned = returning.copy(
            link = returning.link.copy(id = giftId),
            parcel = returning.parcel.copy(trackingEvents = listOf(start.copy(stage = TrackingStage.Returned))),
        )
        show(FakeParcelLinks().apply { read = { id, _ -> if (id == giftId) returned else returning } })
        open()
        val dpd = mapOf("carrier" to CarrierCatalog.shared.info(CarrierId.Dpd, AppLanguage.En).displayName)
        assertTrue(shows(text("link.returning", dpd)))
        assertTrue(exists(LINK_CARRIER_SAYS))
        assertTrue(shows(text("link.carrierSays", dpd)))
        assertTrue(shows("“Refused by the recipient”"))
        compose.onNodeWithTag(LINK_RETURN_REASON, useUnmergedTree = true).assert(hasText("· Refused by the recipient", substring = true))
        open(giftId)
        assertTrue(shows(text("link.returned", dpd)))
        assertFalse(shows(text("link.returning", dpd)))
        assertFalse(exists(LINK_CARRIER_SAYS))
    }

    @Test
    fun aWholeNumberIsWrittenAsItsCarrierWritesItWithItsCopyAndItsCarriersPage() {
        show(FakeParcelLinks(LinkFixtures.keepable()))
        open()
        compose.onNodeWithTag(PAGE_NUMBER, useUnmergedTree = true).performScrollTo()
        val numbers = compose.onAllNodesWithTag(PAGE_NUMBER, useUnmergedTree = true).fetchSemanticsNodes()
            .flatMap { it.config.getOrNull(SemanticsProperties.Text).orEmpty().map { text -> text.text } }
        assertEquals(listOf(CarrierCatalog.format("TESTPARCEL983456", CarrierId.Dpd)), numbers)
        compose.onNodeWithTag(PAGE_COPY_NUMBER).assertContentDescriptionEquals(text("detail.copyTracking"))
        compose.onAllNodesWithTag(PAGE_CARRIER_LINK)[0].performScrollTo().performClick()
        assertEquals(listOf("parcel-carrier-link"), links.actions.filter { it == "parcel-carrier-link" })
    }

    @Test
    fun aLongPressSelectsAWholeNumber() {
        show(FakeParcelLinks(LinkFixtures.keepable()))
        open()
        compose.onNodeWithTag(PAGE_NUMBER, useUnmergedTree = true).performScrollTo()
        assertEquals(0, compose.onAllNodes(isPopup()).fetchSemanticsNodes().size)
        compose.onNodeWithTag(PAGE_NUMBER, useUnmergedTree = true).performTouchInput { longClick() }
        compose.waitForIdle()
        // The selection's two handles.
        assertEquals(2, compose.onAllNodes(isPopup()).fetchSemanticsNodes().size)
    }

    @Test
    fun theCopyPutsTheNumberOnTheClipboardWithTheSuccessTapAndSaysCopiedForTwoSeconds() {
        show(FakeParcelLinks(LinkFixtures.keepable()))
        open()
        val copy = compose.onNodeWithTag(PAGE_COPY_NUMBER).performScrollTo()
        compose.mainClock.autoAdvance = false
        copy.performClick()
        compose.mainClock.advanceTimeBy(100)
        assertEquals(TrackingNumberCopy.text("TESTPARCEL983456", CarrierId.Dpd), clipboard())
        assertEquals(hapticFeedbackConstant(SensoryFeedback.Success), shadowOf(rootView()).lastHapticFeedbackPerformed())
        assertEquals(listOf("parcel-copy-tracking"), links.actions.filter { it == "parcel-copy-tracking" })
        copy.assertContentDescriptionEquals(text("detail.copied"))
        // From Android 13 the system's overlay shows the copy and TalkBack reads it: the sheet adds no second one.
        assertTrue(announcement().isNullOrEmpty())
        compose.mainClock.advanceTimeBy(1_800)
        copy.assertContentDescriptionEquals(text("detail.copied"))
        compose.mainClock.advanceTimeBy(200)
        copy.assertContentDescriptionEquals(text("detail.copyTracking"))
        compose.mainClock.autoAdvance = true
    }

    /** Up to Android 12L nothing of the system's says so: TalkBack is told, as VoiceOver is. */
    @Test
    @Config(sdk = [31])
    fun beforeAndroid13TheCopyOfTheNumberIsReadOut() {
        show(FakeParcelLinks(LinkFixtures.keepable()))
        open()
        val copy = compose.onNodeWithTag(PAGE_COPY_NUMBER).performScrollTo()
        compose.assertAnnounced(text("detail.copied"), LINK_ANNOUNCEMENT) { copy.performClick() }
    }

    @Test
    fun importChargesAreReadAsOneAndAHiddenNumberIsAskedForToPayThemOnline() {
        val charges = ImportCharges(
            currency = "CHF", customs = 12.0, carrierFee = 18.0, carrierFeeOnline = 9.0, paymentUrl = "https://www.laposte.fr/frais-douane/TEST00000001",
        )
        val shown = "n5Tp4zKf3VwY"
        fun charged(response: PublicParcelResponse) =
            response.copy(parcel = response.parcel.copy(carrierData = response.parcel.carrierData.copy(importCharges = charges)))
        val links = FakeParcelLinks().apply {
            read = { id, _ ->
                if (id == shown) charged(LinkFixtures.keepable()).let { it.copy(link = it.link.copy(id = shown)) } else charged(LinkFixtures.viewer())
            }
        }
        show(links)
        open()
        val title = text("detail.importCharges")
        val ask = text("detail.importChargesAskNumber")
        compose.onNode(hasText(title) and hasText(ask)).performScrollTo()
        assertFalse(exists(PAY_LINK))

        // A number the link shows is there to pay with, on the carrier's page.
        open(shown)
        compose.onNode(hasText(title)).performScrollTo()
        assertFalse(shows(ask))
        compose.onNodeWithTag(PAY_LINK).performScrollTo().performClick()
        assertEquals(1, links.actions.count { it == "parcel-import-charges-open" })
    }

    @Test
    fun aParcelThatStoppedMovingIsToldWhyUnlessItIsAWrappedGiftOrItsCarrierIsUnknownOrTheSenderStillHasIt() {
        val unknown = "u6Wq5aLg4XzZ"
        val labelled = "p3Kd8vNs5TeY"
        val links = FakeParcelLinks().apply {
            read = { id, _ ->
                when (id) {
                    // A label alone: the sender still has the parcel, so it has not gone quiet on the way.
                    labelled -> LinkFixtures.viewer().let { response ->
                        response.copy(
                            link = response.link.copy(id = labelled),
                            parcel = response.parcel.copy(trackingEvents = response.parcel.trackingEvents.map { it.copy(stage = TrackingStage.Registered) }),
                        )
                    }.earlier(5)
                    // Its scan in transit, from before it was handed out for delivery.
                    giftId -> LinkFixtures.wrappedGift().let { it.copy(parcel = it.parcel.copy(trackingEvents = it.parcel.trackingEvents.drop(1))) }.earlier(5)
                    unknown -> LinkFixtures.viewer().let { it.copy(link = it.link.copy(id = unknown), parcel = it.parcel.copy(carrier = CarrierId.Unknown)) }.earlier(5)
                    else -> LinkFixtures.viewer().earlier(5)
                }
            }
        }
        val quiet = text("link.quiet", mapOf("carrier" to "")).substringBefore(".")
        show(links)
        open()
        assertTrue(shows(quiet))
        open(giftId)
        check(exists(LINK_SURPRISE))
        assertFalse(shows(quiet))
        open(unknown)
        check(exists(LINK_CARD))
        assertFalse(shows(quiet))
        open(labelled)
        check(shows(text("parcel.awaitingHandover", mapOf("carrier" to "")).substringBefore(" to ")))
        assertFalse(shows(quiet))
    }

    // As src/peek/ParcelPage.test.tsx: a parcel only announced says so in its own words, and after three weeks to ask the seller.
    @Test
    fun aLinkToAParcelOnlyAnnouncedSaysWhatIsKnownAndAfterThreeWeeksToAskTheSeller() {
        NotScannedShown.reset()
        val flown = "f7Rk2mXc9BtL"
        fun announced(carrier: CarrierId, days: Long) = LinkFixtures.viewer().let { response ->
            response.copy(
                parcel = response.parcel.copy(
                    carrier = carrier, trackingEvents = response.parcel.trackingEvents.map { it.copy(stage = TrackingStage.Registered) },
                ),
            )
        }.earlier(days)
        val links = FakeParcelLinks().apply {
            read = { id, _ ->
                if (id == flown) announced(CarrierId.Gofo, 5).let { it.copy(link = it.link.copy(id = flown)) } else announced(CarrierId.Dpd, 30)
            }
        }
        val quiet = text("link.quietLong")
        fun name(carrier: CarrierId) = mapOf("carrier" to CarrierCatalog.shared.info(carrier, AppLanguage.En).displayName)
        fun counted() = links.actions.withIndex().filter { it.value == "parcel-not-scanned-shown" }.map { links.reasons[it.index] }.toSet()
        show(links)
        open()
        assertTrue(shows(text("parcel.awaitingHandover", name(CarrierId.Dpd))))
        assertTrue(shows(quiet))
        assertFalse("The carrier never had it", shows(text("link.help", name(CarrierId.Dpd))))
        assertEquals(setOf("sender", "seller"), counted())
        open(flown)
        assertTrue(shows(text("parcel.deliveryAnnounced", name(CarrierId.Gofo))))
        assertFalse(shows(quiet))
        assertEquals(setOf("sender", "seller", "flight"), counted())
        NotScannedShown.reset()
    }

    // The question under the history

    /** The outcomes counted under `action`. */
    private fun counted(action: String): List<DeliveryAnalytics.Outcome?> =
        links.actions.indices.filter { links.actions[it] == action }.map { links.outcomes[it] }

    /** What TalkBack is told in the sheet now. */
    private fun announcement(): String? = compose.onAllNodesWithTag(LINK_ANNOUNCEMENT).fetchSemanticsNodes()
        .singleOrNull()?.config?.getOrNull(SemanticsProperties.ContentDescription)?.singleOrNull()

    /** A tap on the part tagged `tag`, scrolled into view. */
    private fun tap(tag: String) {
        compose.onNodeWithTag(tag).performScrollTo().performClick()
        compose.waitForIdle()
    }

    /** Whether the part tagged `tag`, or one in it, says `text`. */
    private fun says(tag: String, text: String): Boolean =
        compose.onAllNodes(hasText(text, substring = true) and (hasTestTag(tag) or hasAnyAncestor(hasTestTag(tag)))).fetchSemanticsNodes().isNotEmpty()

    @Test
    fun aParcelsLinkAsksUnderItsHistoryAndYesIsThankedSentForTheLinkAndCounted() {
        show(FakeParcelLinks())
        open()
        compose.onNodeWithTag(FEEDBACK_QUESTION).performScrollTo()
        settle()
        compose.mainClock.autoAdvance = false
        compose.onNodeWithTag(FEEDBACK_YES).performClick()
        compose.mainClock.advanceTimeBy(200)
        assertEquals("Good to know, thanks!", announcement())
        compose.mainClock.autoAdvance = true
        settle()
        assertTrue(says(FEEDBACK_BUBBLE, "Good to know, thanks!"))
        val (id, request) = links.feedbackRequests.single()
        assertEquals(viewerId, id)
        assertEquals(ParcelFeedbackAnswer.Right, request.answer)
        assertEquals(ParcelFeedbackRequestAsked.Page, request.asked)
        assertEquals(listOf(DeliveryAnalytics.Outcome.Success), counted("parcel-feedback-right"))
    }

    /**
     * A link has no menu: once answered, whatever the answer, its question leaves a link to report a problem in its
     * place until the parcel's next update, which opens it at what is off.
     */
    @Test
    fun aLinkAnsweredOnLeavesALinkToReportAProblemInTheQuestionsPlace() {
        show(FakeParcelLinks())
        open()
        tap(FEEDBACK_NOT_QUITE)
        settle()
        tap(FEEDBACK_REASON + ParcelFeedbackReason.Steps.name)
        settle()
        assertTrue("The thanks stay on this visit", says(FEEDBACK_BUBBLE, "Thanks! I’ll look into it."))
        assertFalse(exists(FEEDBACK_REPORT))
        back()
        check(!exists(LINK_CARD))
        open()

        compose.onNodeWithTag(FEEDBACK_QUESTION).performScrollTo()
        settle()
        assertFalse(exists(FEEDBACK_BUBBLE))
        assertTrue(says(FEEDBACK_REPORT, "Report a problem"))
        assertEquals(listOf<DeliveryAnalytics.Outcome?>(null), counted("parcel-feedback-held"))
        tap(FEEDBACK_REPORT)
        settle()
        assertTrue(says(FEEDBACK_BUBBLE, "What’s off?"))
        assertFalse(exists(FEEDBACK_REPORT))
        assertEquals(listOf<DeliveryAnalytics.Outcome?>(null), counted("parcel-feedback-reopen"))
        assertEquals("Nothing sent", 1, links.feedbackRequests.size)
    }

    /**
     * After a wrong status, the link opened again says first, quietly, which carrier to contact about a delivery issue,
     * and keeps the link to report a problem under it.
     */
    @Test
    fun aLinkAnsweredWithAWrongStatusPointsToTheCarrierAboveTheLinkToReportAProblem() {
        show(FakeParcelLinks())
        open()
        tap(FEEDBACK_NOT_QUITE)
        settle()
        tap(FEEDBACK_REASON + ParcelFeedbackReason.Status.name)
        settle()
        assertTrue(says(FEEDBACK_CONTACT_REPLY, "about a delivery issue."))
        assertEquals(listOf<DeliveryAnalytics.Outcome?>(null), counted("parcel-feedback-contact-reply-shown"))
        back()
        check(!exists(LINK_CARD))
        open()

        compose.onNodeWithTag(FEEDBACK_QUESTION).performScrollTo()
        settle()
        assertFalse(exists(FEEDBACK_BUBBLE))
        assertTrue(says(FEEDBACK_CONTACT_LINE, "in case of a delivery issue."))
        assertTrue(says(FEEDBACK_REPORT, "Report a problem"))
        val line = compose.onNodeWithTag(FEEDBACK_CONTACT_LINE).getUnclippedBoundsInRoot()
        assertTrue(line.bottom <= compose.onNodeWithTag(FEEDBACK_REPORT).getUnclippedBoundsInRoot().top)
        assertEquals(listOf<DeliveryAnalytics.Outcome?>(null), counted("parcel-feedback-contact-line-shown"))
        tap(FEEDBACK_REPORT)
        settle()
        assertFalse(exists(FEEDBACK_CONTACT_LINE))
        assertTrue(says(FEEDBACK_BUBBLE, "What’s off?"))
    }

    @Test
    fun aGiftAsItsRecipientSeesItAsksNothing() {
        val opened = "o7Xr6bMh5YaQ"
        show(FakeParcelLinks().apply { read = { id, _ -> if (id == opened) LinkFixtures.openedGift() else LinkFixtures.wrappedGift() } })
        open(giftId)
        check(exists(LINK_GIFT_CARD))
        assertFalse(exists(FEEDBACK_QUESTION))
        open(opened)
        check(exists(LINK_GIFT_NOTE))
        assertFalse(exists(FEEDBACK_QUESTION))
    }

    @Test
    fun aServerThatKeepsNoAnswersIsAskedNothing() {
        val links = FakeParcelLinks(asksParcelFeedback = false)
        show(links)
        open()
        check(exists(LINK_CARD))
        assertFalse(exists(FEEDBACK_QUESTION))
    }

    @Test
    fun whatABuildWithoutAServerShowsIsMadeUpAndAsksNothing() {
        show(FakeParcelLinks(tracksWithoutAccount = false))
        open()
        check(exists(LINK_CARD))
        assertFalse(exists(FEEDBACK_QUESTION))
    }

    /**
     * B-L10: under a debug build's `sdt.debug.parcelFeedback` what a build without a server shows is asked about all the
     * same, the question in the value's state.
     */
    @Test
    fun underADebugQuestionPreviewWhatABuildWithoutAServerShowsAsksInThatState() {
        show(FakeParcelLinks(tracksWithoutAccount = false).apply { feedbackPreview = "right" })
        open()
        check(exists(LINK_CARD))
        compose.onNodeWithTag(FEEDBACK_QUESTION).performScrollTo()
        settle()
        assertTrue(says(FEEDBACK_BUBBLE, "Good to know, thanks!"))
        assertEquals(emptyList<Any>(), links.feedbackRequests)
    }

    @Test
    fun backFromTheCarriersPageTheQuestionAsksAtTheSheetsFootAndYesIsSentAsAskedThere() {
        show(FakeParcelLinks())
        open()
        tap(PAGE_CARRIER_LINK)
        assertEquals(listOf("parcel-carrier-link"), links.actions.filter { it == "parcel-carrier-link" })
        compose.activityRule.scenario.moveToState(Lifecycle.State.CREATED)
        links.now = links.now.plusSeconds(2)
        compose.activityRule.scenario.moveToState(Lifecycle.State.RESUMED)
        compose.waitForIdle()
        assertTrue(exists(FEEDBACK_WORD))
        compose.onNodeWithTag(FEEDBACK_BACK_YES).performClick()
        settle()
        val request = links.feedbackRequests.single().second
        assertEquals(ParcelFeedbackAnswer.Right, request.answer)
        assertEquals(ParcelFeedbackRequestAsked.Back, request.asked)
    }

    @Test
    fun aNotesSheetComesOverTheLinksWhichTalkBackLeavesAndTheBackClosesItFirst() {
        show(FakeParcelLinks())
        open()
        tap(FEEDBACK_NOT_QUITE)
        settle()
        tap(FEEDBACK_REASON + ParcelFeedbackReason.Steps.name)
        settle()
        tap(FEEDBACK_ADD_NOTE)
        settle()
        assertTrue(reachable(FEEDBACK_WORDS_SHEET))
        assertFalse(reachable(LINK_CARD))
        assertFalse(reachable(LINK_CLOSE))
        back()
        assertFalse(exists(FEEDBACK_WORDS_SHEET))
        assertTrue(reachable(LINK_CARD))
        assertNotNull(links.links.route)
    }

    @Test
    fun aGiftOnItsWayIsWrappedWithItsSurpriseAndNoNumberNorKeeping() {
        show(FakeParcelLinks(answer = LinkFixtures.wrappedGift()))
        open(giftId)
        assertTrue(exists(LINK_GIFT_CARD))
        assertTrue(exists(LINK_SURPRISE))
        assertHeading(text("share.gift.headline"))
        assertFalse(shows(text("link.shared")))
        assertFalse(shows("6789"))
        assertFalse(exists(LINK_FOLLOW))
        assertFalse(exists(LINK_SIGN_IN))
        assertFalse(exists(LINK_GIFT_NOTE))
        assertFalse("The words wait for the delivery", shows("Happy birthday"))
    }

    /** Its note shown early: the note and who it is from before the delivery, and only what is inside a surprise. */
    @Test
    fun aGiftOnItsWayWhoseNoteShowsEarlyShowsItAndKeepsOnlyWhatIsInsideASurprise() {
        val wrapped = LinkFixtures.wrappedGift()
        val early = wrapped.copy(link = wrapped.link.copy(giftWords = GiftWords(name = "A scarf", note = "Happy birthday, Alex!", from = "Sam", early = true)))
        show(FakeParcelLinks(answer = early))
        open(giftId)
        assertTrue(exists(LINK_GIFT_NOTE))
        assertTrue(shows("Happy birthday, Alex!"))
        assertTrue(shows("— Sam"))
        assertFalse("What is inside waits for the delivery", shows("A scarf"))
        assertTrue(shows(text("share.gift.surpriseInside")))
        assertFalse(shows(text("share.gift.surprise")))
    }

    @Test
    fun aGiftOnItsWaySaysNothingOfTheStepsItsCarrierPredicts() {
        val planned = PlannedTrackingEvent(description = "Out for delivery", stage = TrackingStage.OutForDelivery, occurredAt = "2026-10-30T07:00:00Z")
        val written = PlannedTrackingEvent(description = "Delivered", stage = TrackingStage.Delivered, occurredAt = "2026-10-28T07:00:00Z")
        fun PublicParcelResponse.predicting() = copy(
            parcel = parcel.copy(plannedEvents = listOf(planned), writtenAheadBy = parcel.carrier, writtenAheadEvents = listOf(written)),
        )
        show(FakeParcelLinks().apply { read = { id, _ -> if (id == giftId) LinkFixtures.wrappedGift().predicting() else LinkFixtures.viewer().predicting() } })
        open()
        assertTrue(exists(JOURNAL_PREDICTED))
        open(giftId)
        check(exists(LINK_SURPRISE))
        check(exists(JOURNAL_TOGGLE))
        assertFalse(exists(JOURNAL_PREDICTED))
        assertFalse(shows(text("timeline.predicted.note")))
    }

    @Test
    fun aLinkWaitingAtItsPickupPointSaysUntilWhenCountedOnce() {
        CollectByShown.reset()
        show(
            FakeParcelLinks().apply {
                read = { _, _ ->
                    val response = LinkFixtures.viewer()
                    val parcel = response.parcel
                    val ready = parcel.trackingEvents.first().copy(
                        stage = TrackingStage.ReadyForPickup, description = "Ready for pickup", occurredAt = "2026-10-29T08:00:00Z",
                    )
                    response.copy(parcel = parcel.copy(pickupDeadline = "2026-11-04", trackingEvents = listOf(ready)))
                }
            },
        )
        open()
        assertTrue(shows("ollect by Wed 4 Nov"))
        assertEquals(1, links.actions.count { it == "parcel-collect-by-shown" })
        CollectByShown.reset()
    }

    /** A link's parcel at the stage, of which its carrier names the pickup point and when it is open. */
    private fun PublicParcelResponse.atItsPoint(stage: TrackingStage = TrackingStage.ReadyForPickup) = copy(
        parcel = parcel.copy(
            trackingEvents = listOf(parcel.trackingEvents.first().copy(stage = stage, occurredAt = "2026-10-29T08:00:00Z")),
            carrierData = parcel.carrierData.copy(pickupPoint = "Kiosk im Hauptbahnhof\nBahnhofplatz 15, 8001 Zürich"),
            pickupHours = DemoCards.pickupHours,
        ),
    )

    private fun point() = compose.onNodeWithTag(PAGE_PICKUP_POINT).fetchSemanticsNode().config[SemanticsProperties.Text].map { it.text }

    /** As its own page's card, kept true while the sheet is open; a wrapped gift tells no point. */
    @Test
    fun aLinkGivesThePointItWaitsAtACardWithItsHoursCountedOnceAndNoneOnceCollected() {
        PickupHoursShown.reset()
        now = Instant.parse("2026-10-29T17:58:30Z")
        show(
            FakeParcelLinks().apply {
                read = { id, _ ->
                    when (id) {
                        giftId -> LinkFixtures.wrappedGift().atItsPoint()
                        viewerId -> LinkFixtures.viewer().atItsPoint()
                        else -> LinkFixtures.viewer().atItsPoint(TrackingStage.Delivered)
                    }
                }
            },
        )
        open()
        val place = listOf("Pickup point", "Kiosk im Hauptbahnhof", "Bahnhofplatz 15, 8001 Zürich")
        assertEquals(place + "Open today until 19:00", point())
        now = now.plusSeconds(120)
        compose.mainClock.advanceTimeBy(60_000)
        compose.waitForIdle()
        assertEquals(place + "Closed now, opens tomorrow at 08:00", point())
        open("collected")
        assertFalse(exists(PAGE_PICKUP))
        open(giftId)
        assertFalse(exists(PAGE_PICKUP))
        assertEquals(1, links.actions.count { it == "parcel-pickup-hours-shown" })
        PickupHoursShown.reset()
    }

    @Test
    fun aLinksPointOpensItsDirectionsAndCopiesItsAddressEachCounted() {
        show(FakeParcelLinks(LinkFixtures.viewer().atItsPoint()))
        open()
        compose.onNodeWithTag(PAGE_PICKUP_DIRECTIONS).performScrollTo().performClick()
        compose.waitForIdle()
        assertEquals(
            "https://www.google.com/maps/dir/?api=1&destination=Kiosk%20im%20Hauptbahnhof%2C%20Bahnhofplatz%2015%2C%208001%20Z%C3%BCrich",
            shadowOf(ApplicationProvider.getApplicationContext<Application>()).nextStartedActivity?.dataString,
        )
        val copy = compose.onNodeWithTag(PAGE_PICKUP_COPY).performScrollTo()
        copy.performClick()
        assertEquals("Kiosk im Hauptbahnhof, Bahnhofplatz 15, 8001 Zürich", clipboard())
        assertEquals(hapticFeedbackConstant(SensoryFeedback.Success), shadowOf(rootView()).lastHapticFeedbackPerformed())
        copy.assertContentDescriptionEquals(text("detail.copied"))
        assertEquals(listOf<DeliveryAnalytics.Outcome?>(null), counted("parcel-pickup-directions"))
        assertEquals(listOf<DeliveryAnalytics.Outcome?>(DeliveryAnalytics.Outcome.Success), counted("parcel-pickup-copy"))
    }

    /** Before Android 13 nothing of the system's says so: TalkBack is told, as with the number. */
    @Test
    @Config(sdk = [31])
    fun beforeAndroid13TheCopyOfALinksPointIsReadOut() {
        show(FakeParcelLinks(LinkFixtures.viewer().atItsPoint()))
        open()
        val copy = compose.onNodeWithTag(PAGE_PICKUP_COPY).performScrollTo()
        compose.assertAnnounced(text("detail.copied"), LINK_ANNOUNCEMENT) { copy.performClick() }
    }

    /** A gift says no more than when it arrives: neither line, and nothing counted. */
    @Test
    fun aLinkSaysItsRoundGoesToAPickupPointAndSinceWhenItWaitsEachCountedOnceAndAGiftNeither() {
        ToPickupPointShown.reset()
        LongWaitShown.reset()
        val waitingId = "waiting"
        fun PublicParcelResponse.at(stage: TrackingStage, occurredAt: String) = copy(
            parcel = parcel.trackingEvents.first().copy(stage = stage, occurredAt = occurredAt).let { scan ->
                parcel.copy(
                    trackingEvents = listOf(scan), roundToPickupPoint = true.takeIf { stage == TrackingStage.OutForDelivery },
                    waitingScan = scan.id.takeIf { stage == TrackingStage.ReadyForPickup },
                )
            },
        )
        show(
            FakeParcelLinks().apply {
                read = { id, _ ->
                    when (id) {
                        giftId -> LinkFixtures.wrappedGift().at(TrackingStage.ReadyForPickup, "2026-10-02T09:00:00Z")
                        waitingId -> LinkFixtures.viewer().at(TrackingStage.ReadyForPickup, "2026-10-02T09:00:00Z")
                        else -> LinkFixtures.viewer().at(TrackingStage.OutForDelivery, "2026-10-29T08:00:00Z")
                    }
                }
            },
        )
        open()
        assertTrue(shows("On its way to the pickup point"))
        assertFalse(exists(LINK_LONG_WAIT))
        open(waitingId)
        compose.onNodeWithTag(LINK_LONG_WAIT).assertTextEquals("Waiting since Fri 2 Oct. It may have gone back to the sender.")
        open(giftId)
        assertFalse(exists(LINK_LONG_WAIT))
        assertEquals(1, links.actions.count { it == "parcel-to-point-shown" })
        assertEquals(1, links.actions.count { it == "parcel-long-wait-shown" })
        ToPickupPointShown.reset()
        LongWaitShown.reset()
    }

    // As src/peek/ParcelPage.test.tsx: a carrier that wrote the whole timeline ahead, nothing confirmed past the label.
    @Test
    fun aLinkWhoseCarrierWroteTheWholeTimelineAheadSaysItPostsAScheduleAndShowsItsStepsCountedOnce() {
        WrittenAheadShown.reset()
        WrittenAheadStepShown.reset()
        // Written for after the label's scans, which were this morning, and before now.
        val written = PlannedTrackingEvent(description = "Delivered", stage = TrackingStage.Delivered, occurredAt = "2026-10-29T09:30:00Z")
        fun PublicParcelResponse.preWritten() = copy(
            parcel = parcel.copy(
                trackingEvents = parcel.trackingEvents.map { it.copy(stage = TrackingStage.Registered) },
                writtenAheadBy = CarrierId.Yusuda, writtenAheadEvents = listOf(written),
            ),
        )
        show(FakeParcelLinks().apply { read = { id, _ -> if (id == giftId) LinkFixtures.wrappedGift().preWritten() else LinkFixtures.viewer().preWritten() } })
        open()
        compose.onNodeWithTag(LINK_WRITTEN_AHEAD).assertTextEquals("Yusuda posts a schedule, not real scans. The parcel may not be there yet.")
        assertFalse(exists(LINK_CHECKS_STOPPED))
        // Only who to ask under it, the rail dashed from the label to the written delivery, and the step it wrote shows at first.
        assertTrue(shows("If you have any questions, contact the seller"))
        assertFalse(shows("shows estimates rather than real scans"))
        assertEquals("##~~~~", compose.onNode(SemanticsMatcher.keyIsDefined(JourneySteps)).fetchSemanticsNode().config[JourneySteps])
        assertTrue(exists(JOURNAL_PREDICTED_ROW))
        assertEquals(1, links.actions.count { it == "parcel-written-ahead-step-shown" })
        assertEquals(0, links.actions.count { it == "parcel-written-ahead-shown" })
        // A gift on its way says nothing of it.
        open(giftId)
        check(exists(LINK_SURPRISE))
        assertFalse(exists(LINK_WRITTEN_AHEAD))
        assertFalse(shows("schedule"))
        WrittenAheadShown.reset()
        WrittenAheadStepShown.reset()
    }

    // As src/peek/ParcelPage.test.tsx: once Peek stopped checking the parcel on its own, the link says so under the
    // schedule's line, its card having no flag to say it; a gift on its way says nothing of it.
    @Test
    fun aLinkPeekStoppedCheckingSaysSoUnderTheCarriersSchedule() {
        WrittenAheadStepShown.reset()
        val written = PlannedTrackingEvent(description = "Delivered", stage = TrackingStage.Delivered, occurredAt = "2026-10-29T09:30:00Z")
        fun PublicParcelResponse.stopped() = copy(
            parcel = parcel.copy(
                trackingEvents = parcel.trackingEvents.map { it.copy(stage = TrackingStage.Registered) },
                writtenAheadBy = CarrierId.Yusuda, writtenAheadEvents = listOf(written), checksStoppedAt = "2026-10-29T10:00:00Z",
            ),
        )
        show(FakeParcelLinks().apply { read = { id, _ -> if (id == giftId) LinkFixtures.wrappedGift().stopped() else LinkFixtures.viewer().stopped() } })
        open()
        compose.onNodeWithTag(LINK_WRITTEN_AHEAD).assertTextEquals("Yusuda posts a schedule, not real scans. The parcel may not be there yet.")
        compose.onNodeWithTag(LINK_CHECKS_STOPPED).assertTextEquals("Peek stopped checking: this carrier adds no real scans.")
        open(giftId)
        check(exists(LINK_SURPRISE))
        assertFalse(exists(LINK_CHECKS_STOPPED))
        assertFalse(shows("Peek stopped checking"))
        WrittenAheadStepShown.reset()
    }

    // As src/peek/ParcelPage.checking.test.tsx: a link's parcel checked with its carrier as the link opens shimmers, holds
    // a row in its history for the news, says it is still at it from 10 s and once its carrier didn't answer, and asks
    // nothing until the check is over; TalkBack hears each step from the status. A gift on its way shows none of it.
    @Test
    fun aLinksParcelCheckedWithItsCarrierAsItOpensSaysSoAndAsksOnlyOnceTheCheckIsOver() {
        fun PublicParcelResponse.checking() = copy(parcel = parcel.copy(checkingSince = DateParser.isoString(CAPTURED)))
        val carrier = CarrierCatalog.shared.info(CarrierId.Dpd, AppLanguage.En).displayName
        show(FakeParcelLinks().apply { read = { id, _ -> if (id == giftId) LinkFixtures.wrappedGift().checking() else LinkFixtures.viewer().checking() } })
        open()
        fun heard() = compose.onNodeWithTag(LINK_STATUS, useUnmergedTree = true).fetchSemanticsNode().config.getOrNull(SemanticsProperties.StateDescription)
        fun read(at: Long) {
            links.checkNow = CAPTURED.plusSeconds(at)
            compose.onNodeWithTag(LINK_REFRESH).performClick()
            settle()
        }
        fun checks() = links.actions.filter { it.startsWith("parcel-checking") }
        assertTrue(exists(JOURNAL_CHECKING))
        assertFalse(exists(LINK_CHECK))
        assertFalse(exists(FEEDBACK_QUESTION))
        assertEquals(text("check.with", mapOf("carrier" to carrier)), heard())
        assertEquals(listOf("parcel-checking-shown"), checks())

        // Still at it from 10 s, in the card; TalkBack hears it from the status alone.
        fun spoken() = compose.onNodeWithTag(LINK_CHECK, useUnmergedTree = true).fetchSemanticsNode().config.getOrNull(SemanticsProperties.Text)
        read(11)
        assertTrue(exists(LINK_CHECK))
        assertNull(spoken())
        assertEquals(text("check.still", mapOf("carrier" to carrier)), heard())
        assertFalse(exists(FEEDBACK_QUESTION))

        // Unanswered at 45 s: the card says so, the history drops its row, and the question comes.
        read(46)
        assertTrue(exists(LINK_CHECK))
        assertNull(spoken())
        assertEquals("$carrier didn’t answer just now.", heard())
        assertFalse(exists(JOURNAL_CHECKING))
        compose.onNodeWithTag(FEEDBACK_QUESTION).performScrollTo()
        assertEquals(listOf("parcel-checking-shown", "parcel-checking-no-answer"), checks())

        // A gift on its way says nothing of a check.
        open(giftId)
        check(exists(LINK_SURPRISE))
        assertFalse(exists(JOURNAL_CHECKING))
        assertFalse(exists(LINK_CHECK))
        assertFalse(shows(text("check.still", mapOf("carrier" to "")).substringBefore(" with")))
    }

    @Test
    fun aGiftDeliveredOpensWithItsNoteAndNothingIsLeftToFollow() {
        show(FakeParcelLinks(answer = LinkFixtures.openedGift()))
        open(giftId)
        assertHeading(text("share.gift.here"))
        assertFalse(exists(LINK_SURPRISE))
        // The note reads as one.
        compose.onNodeWithTag(LINK_GIFT_NOTE).assert(hasText("Happy birthday, Alex!", substring = true))
        compose.onNodeWithTag(LINK_GIFT_NOTE).assert(hasText("— Sam", substring = true))
        compose.onNodeWithTag(LINK_GIFT_NOTE).assert(hasText("trail running shoes", substring = true))
        assertFalse(exists(LINK_FOLLOW))
        assertTrue(shows("TESTPARCEL123789"))
    }

    /** As the iPhone's and the web's: Peek AI's estimate while it holds and Peek AI is on, but on a wrapped gift's link. */
    @Test
    fun aLinkShowsPeekAisEstimateWhileItIsOnButAWrappedGiftsDoesNot() {
        val ai = PeekAi(says = PeekAiSays.ByDay, why = PeekAiWhy.NoOutForDelivery, sure = 0.8, day = "2026-10-31")
        fun PublicParcelResponse.estimated() = copy(parcel = parcel.copy(peekAi = ai))
        show(FakeParcelLinks().apply { read = { id, _ -> if (id == giftId) LinkFixtures.wrappedGift().estimated() else LinkFixtures.viewer().estimated() } })
        open()
        assertTrue(exists(PEEK_AI_CARD))
        compose.runOnUiThread { links.setShowPeekAi(false) }
        settle()
        assertFalse(exists(PEEK_AI_CARD))
        compose.runOnUiThread { links.setShowPeekAi(true) }
        open(giftId)
        check(exists(LINK_SURPRISE))
        assertFalse(exists(PEEK_AI_CARD))
    }

    /** As the web's: a day Peek AI doubts takes its "?", read "Peek AI: maybe after that day", counted shown once a day. */
    @Test
    fun aDayPeekAiDoubtsTakesItsMarkCountedShownOnce() {
        PeekAiDoubtShown.reset()
        val ai = PeekAi(says = PeekAiSays.Later, why = PeekAiWhy.Behind, sure = 0.58, carrierDay = "2026-10-30")
        show(FakeParcelLinks(answer = LinkFixtures.viewer().let { it.copy(parcel = it.parcel.copy(peekAi = ai)) }))
        open()
        assertTrue(exists(PEEK_AI_DOUBT))
        val detail = compose.onNodeWithTag(LINK_DETAIL).fetchSemanticsNode().config.getOrNull(SemanticsProperties.ContentDescription)?.joinToString()
        assertTrue(detail.orEmpty(), detail.orEmpty().endsWith(", Peek AI: maybe after that day"))
        assertEquals(1, links.actions.count { it == "peek-ai-doubt-shown" })
        compose.onNodeWithTag(LINK_CLOSE).performClick()
        settle()
        open()
        assertEquals(1, links.actions.count { it == "peek-ai-doubt-shown" })

        compose.runOnUiThread { links.setShowPeekAi(false) }
        settle()
        assertFalse(exists(PEEK_AI_DOUBT))
        PeekAiDoubtShown.reset()
    }

    // Sign-in

    @Test
    fun aGuestSignedInOverTheSheetSeesTheParcelAsSomeoneSignedIn() {
        show(FakeParcelLinks(answer = LinkFixtures.keepable(), tracksWithoutAccount = false))
        open()
        compose.onNodeWithTag(LINK_SIGN_IN).performClick()
        settle()
        assertEquals(1, links.unlocks)

        compose.runOnUiThread { links.session.value = FakeParcelLinks.READER }
        settle()
        assertEquals(ParcelLinkRoute(id = viewerId), links.links.route)
        assertEquals("Read once, the sheet staying", 1, links.reads.size)
        assertTrue(exists(LINK_ADD))
        assertFalse(exists(LINK_SIGN_IN))
        assertEquals(emptyList<ParcelLinkRoute>(), links.kept)
    }

    @Test
    fun aLinkKeptForSignInOpensAgainOnceSomeoneIsSignedInWithoutItsKey() {
        // Signed out, the sheet makes way for the sign-in screen under it.
        show(
            FakeParcelLinks(tracksWithoutAccount = false).apply { read = { _, key -> if (key == null) LinkFixtures.keepable() else LinkFixtures.owner() } },
            AuthenticationState.SignedOut,
        )
        open(key = LinkFixtures.KEY)
        assertEquals(emptyList<ParcelLinkRoute>(), links.followed)
        compose.onNodeWithTag(LINK_SIGN_IN).performClick()
        settle()
        assertEquals(1, links.signIns)
        assertEquals(0, links.unlocks)
        assertFalse(exists(LINK_SHEET))
        assertFalse("The key is never written down", links.defaults.dump().contains(LinkFixtures.KEY))

        compose.runOnUiThread { links.session.value = FakeParcelLinks.READER }
        settle()
        assertEquals(ParcelLinkRoute(id = viewerId), links.links.route)
        assertEquals(viewerId to null, links.reads.last())
        assertTrue(exists(LINK_ADD))
        assertEquals(emptyList<ParcelLinkRoute>(), links.kept)
    }

    // Over what is up

    @Test
    fun theSheetComesOverAnotherSheetAndTakesTheTouchesAndTalkBack() {
        show(FakeParcelLinks()) {
            Sheet(visible = true, onDismiss = {}, paneTitle = "Under", id = "Under") { Box(Modifier.fillMaxSize().testTag(UNDER)) }
        }
        assertTrue(reachable(UNDER))
        open()
        assertFalse(reachable(UNDER))
        compose.onNodeWithTag(LINK_CLOSE).performClick()
        settle()
        assertNull(links.links.route)
        assertTrue(reachable(UNDER))
    }

    @Test
    fun theSheetComesOverACover() {
        show(FakeParcelLinks()) {
            FullScreenCover(visible = true, onDismiss = {}, paneTitle = "Under", id = "Under") { Box(Modifier.fillMaxSize().testTag(UNDER)) }
        }
        assertTrue(reachable(UNDER))
        open()
        assertFalse(reachable(UNDER))
        assertTrue(exists(LINK_CARD))
        compose.onNodeWithTag(LINK_CLOSE).performClick()
        settle()
        assertNull(links.links.route)
        assertTrue(reachable(UNDER))
    }

    @Test
    fun anAlertTheListShowsAfterTheSheetComesOverItAndTheBackClosesItFirst() {
        var failed by mutableStateOf(false)
        show(FakeParcelLinks()) {
            val host = LocalTabOverlay.current!!
            GlassOverlayLayer(host, "failure", if (failed) { { ErrorAlert("The refresh failed") { failed = false } } } else null)
        }
        open()
        compose.runOnUiThread { failed = true }
        settle()
        // On top, it alone reaches TalkBack.
        assertTrue(reachable(ACTION_ERROR))
        assertFalse(reachable(LINK_CARD))
        assertTrue(exists(LINK_CARD))

        back()
        assertFalse(failed)
        assertFalse(exists(ACTION_ERROR))
        assertNotNull("The back closed the alert, not the sheet", links.links.route)
        assertTrue(reachable(LINK_CARD))
        back()
        assertNull(links.links.route)
    }

    @Test
    fun anAlertShownBeforeTheSheetStaysUnderIt() {
        var failed by mutableStateOf(true)
        show(FakeParcelLinks()) {
            val host = LocalTabOverlay.current!!
            GlassOverlayLayer(host, "failure", if (failed) { { ErrorAlert("The refresh failed") { failed = false } } } else null)
        }
        assertTrue(reachable(ACTION_ERROR))
        open()
        assertFalse(reachable(ACTION_ERROR))
        assertTrue(reachable(LINK_CARD))
        back()
        assertNull("The back closed the sheet on top", links.links.route)
        assertTrue(failed)
        assertTrue(reachable(ACTION_ERROR))
    }

    @Test
    fun theSheetComesOverTheLaunchScreenAndTheArrivalToo() {
        show(FakeParcelLinks(), AuthenticationState.SignedOut)
        open()
        assertTrue(exists(LINK_CARD))
        assertFalse(reachable(ARRIVAL))
    }

    private companion object {
        const val UNDER = "under"
    }
}
