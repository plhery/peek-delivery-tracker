package com.plhery.peekdeliverytracker.ui.deliveries

import android.app.Activity
import android.view.KeyEvent
import android.view.View
import androidx.activity.compose.LocalActivity
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.test.SemanticsNodeInteraction
import androidx.compose.ui.test.getBoundsInRoot
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollToKey
import androidx.compose.ui.test.performSemanticsAction
import androidx.compose.ui.unit.Density
import androidx.core.graphics.Insets
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.window.layout.FoldingFeature.Orientation
import androidx.window.layout.FoldingFeature.State
import androidx.window.testing.layout.FoldingFeature
import androidx.window.testing.layout.TestWindowLayoutInfo
import androidx.window.testing.layout.WindowLayoutInfoPublisherRule
import com.plhery.peekdeliverytracker.core.AccountInvitationMemory
import com.plhery.peekdeliverytracker.core.AppClock
import com.plhery.peekdeliverytracker.core.AppLanguage
import com.plhery.peekdeliverytracker.core.AuthUser
import com.plhery.peekdeliverytracker.core.AuthenticationState
import com.plhery.peekdeliverytracker.core.DeliveryListLayout
import com.plhery.peekdeliverytracker.core.Localizer
import com.plhery.peekdeliverytracker.core.ParcelCheck
import com.plhery.peekdeliverytracker.core.ParcelOrganizer
import com.plhery.peekdeliverytracker.core.ParcelSectionKind
import com.plhery.peekdeliverytracker.core.PassportBook
import com.plhery.peekdeliverytracker.core.PassportSeenRecord
import com.plhery.peekdeliverytracker.core.ParcelSort
import com.plhery.peekdeliverytracker.core.ParcelStatusFilter
import com.plhery.peekdeliverytracker.core.ShopConnections
import com.plhery.peekdeliverytracker.core.api.AppNotice
import com.plhery.peekdeliverytracker.core.api.AppNoticeText
import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.FromShop
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.ParcelShop
import com.plhery.peekdeliverytracker.core.api.ShopId
import com.plhery.peekdeliverytracker.core.api.ShopPause
import com.plhery.peekdeliverytracker.core.isDelivered
import com.plhery.peekdeliverytracker.ui.LocalStatusBarHidden
import com.plhery.peekdeliverytracker.ui.RootHost
import com.plhery.peekdeliverytracker.ui.SHOT
import com.plhery.peekdeliverytracker.ui.screenshot
import com.plhery.peekdeliverytracker.ui.settings.FakeShop
import com.plhery.peekdeliverytracker.ui.settings.ShopImportFixtures
import java.io.IOException
import java.time.Duration
import java.util.UUID
import org.junit.Assert.assertEquals
import org.junit.Rule
import org.junit.Test
import org.junit.rules.RuleChain
import org.junit.runner.RunWith
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * The deliveries' list on the iPhone the captures were taken on (440 × 956 points at three pixels to the point), in
 * the demo at the captures' moment, with the iPhone's safe area as a phone's bars: the status bar 62 tall and the
 * gesture bar under the tabs. Then on a tablet, an unfolded foldable and a phone turned sideways.
 */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = CARD_PHONE)
class DeliveryListScreenshotTest {
    private val compose = createComposeRule()
    private val fold = WindowLayoutInfoPublisherRule()

    @get:Rule
    val rules: RuleChain = RuleChain.outerRule(ZurichTime()).around(fold).around(compose)

    private lateinit var view: View
    private lateinit var activity: Activity

    /** The window's bars in points: the status bar at the top, the gesture bar at the bottom, a cutout at the start. */
    private class Bars(val top: Int = 62, val bottom: Int = 24, val cutout: Int = 0)

    /**
     * The demo's list as the captures show it, or `parcels` in `session`, its stores as `prepare` leaves them;
     * `statusBarHidden` as the window hides it in a phone's landscape. Under Reduce Motion unless `reduceMotion` is off.
     */
    private fun show(
        language: AppLanguage = AppLanguage.En,
        dark: Boolean = false,
        fontScale: Float = 1f,
        parcels: List<Parcel> = DemoCards.parcels(language),
        session: AuthenticationState = AuthenticationState.Demo,
        bars: Bars = Bars(),
        statusBarHidden: Boolean = false,
        reduceMotion: Boolean = true,
        prepare: FakeDeliveries.() -> Unit = {},
    ) {
        val source = FakeDeliveries(parcels, session).apply(prepare)
        compose.waitsForMaps()
        compose.setContent {
            view = LocalView.current
            activity = requireNotNull(LocalActivity.current)
            val density = LocalDensity.current
            CompositionLocalProvider(LocalDensity provides Density(density.density, fontScale), LocalStatusBarHidden provides statusBarHidden) {
                Box(Modifier.fillMaxSize().testTag(SHOT)) {
                    RootHost(state = session, language = language, dark = dark, reduceMotion = reduceMotion, source = source)
                }
            }
        }
        compose.waitForIdle()
        compose.runOnUiThread {
            val scale = view.resources.displayMetrics.density
            fun px(points: Int) = (points * scale).toInt()
            val insets = WindowInsetsCompat.Builder()
                .setInsets(WindowInsetsCompat.Type.statusBars(), Insets.of(0, px(bars.top), 0, 0))
                .setInsets(WindowInsetsCompat.Type.navigationBars(), Insets.of(0, 0, 0, px(bars.bottom)))
                .setInsets(WindowInsetsCompat.Type.displayCutout(), Insets.of(px(bars.cutout), 0, 0, 0))
                .setVisible(WindowInsetsCompat.Type.statusBars() or WindowInsetsCompat.Type.navigationBars(), true)
                .build()
            ViewCompat.dispatchApplyWindowInsets(view, insets)
        }
        compose.waitForIdle()
    }

    private val list: SemanticsNodeInteraction get() = compose.onNodeWithTag(PARCEL_LIST)

    /** Scrolls the list to its end. */
    private fun scrollToEnd() {
        list.performScrollToKey("foot")
        list.performSemanticsAction(SemanticsActions.ScrollBy) { it(0f, 100_000f) }
        compose.waitForIdle()
    }

    /** Scrolls to the item keyed `key`, then until `node` begins `top` points down the window, as the capture has it. */
    private fun scrollTo(key: String, node: () -> SemanticsNodeInteraction, top: Float) {
        list.performScrollToKey(key)
        compose.waitForIdle()
        val now = node().getBoundsInRoot().top.value
        val scale = view.resources.displayMetrics.density
        list.performSemanticsAction(SemanticsActions.ScrollBy) { it(0f, (now - top) * scale) }
        compose.waitForIdle()
    }

    private fun scrollToThePast(top: Float) = scrollTo("section-Delivered", { compose.onNodeWithText("Past deliveries", useUnmergedTree = true) }, top)

    private fun openTheArchive() {
        scrollToEnd()
        compose.onNodeWithContentDescription("Archived", substring = true).performClick()
        compose.waitForIdle()
    }

    @Test
    fun theTopOfTheList() {
        show()
        compose.screenshot("list_top_light")
    }

    @Test
    fun theTopOfTheListInDark() {
        show(dark = true)
        compose.screenshot("list_top_dark")
    }

    @Test
    fun theTopOfTheListInGerman() {
        show(AppLanguage.De)
        compose.screenshot("list_top_de")
    }

    @Test
    fun theTopOfTheListInRussian() {
        show(AppLanguage.Ru)
        compose.screenshot("list_top_ru")
    }

    @Test
    fun theTopOfTheListInChinese() {
        show(AppLanguage.Zh)
        compose.screenshot("list_top_zh")
    }

    /** Chinese at the largest text size, Accessibility 5. */
    @Test
    fun theTopOfTheListInChineseAtTheLargestText() {
        show(AppLanguage.Zh, fontScale = 3f)
        compose.screenshot("list_top_zh_text5")
    }

    @Test
    fun theTopOfTheListInTwiceTheText() {
        show(fontScale = 2f)
        compose.screenshot("list_top_text2")
    }

    /**
     * The top of the list as its opening asks the carriers again, the band of their shimmer halfway: Next up and Birthday
     * gift checking, Belgian chocolate still at it, and Trail weekend kit's carrier didn't answer, the age of its last
     * answer after its status.
     */
    @Test
    fun theTopOfTheListCheckingWithTheCarriers() {
        show(reduceMotion = false) {
            checks = mapOf(
                DemoCards.parcel("New trainers").id to ParcelCheck.Checking,
                DemoCards.parcel("Birthday gift").id to ParcelCheck.Checking,
                DemoCards.parcel("Belgian chocolate").id to ParcelCheck.Slow,
                DemoCards.parcel("Trail weekend kit").id to ParcelCheck.Failed,
            )
        }
        compose.screenshot("list_checking_light")
    }

    @Test
    fun scrolledToThePastDeliveries() {
        show()
        scrollToThePast(PAST_HEADER_TOP)
        compose.screenshot("list_past_light")
    }

    /**
     * A past delivery whose parcel earned stamps the passport hasn't shown yet: the line under its card that names them,
     * and the Passport tab's dot.
     */
    @Test
    fun aPastDeliveryWithANewStamp() {
        val parcels = DemoCards.parcels()
        val book = PassportBook(parcels)
        val past = ParcelOrganizer.sections(parcels, CAPTURED).first { it.kind == ParcelSectionKind.Delivered }.parcels
        val parcel = past.first { candidate -> book.stamps.any { it.earned && it.parcelId == candidate.id } }
        val earned = book.stamps.filter { it.earned }
        val news = earned.filter { it.parcelId == parcel.id }.map { it.seenKey }.toSet()
        show(prepare = { passportSeen.store(PassportSeenRecord.scope(AuthenticationState.Demo), earned.map { it.seenKey } - news) })
        scrollToThePast(PAST_HEADER_TOP)
        compose.screenshot("list_past_new_stamp")
    }

    @Test
    fun scrolledToThePastDeliveriesInDark() {
        show(dark = true)
        scrollToThePast(PAST_HEADER_TOP_DARK)
        compose.screenshot("list_past_dark")
    }

    /** A guest's offer of an account on its sixth visit, its × beside the button, 400 down the window. */
    private fun showTheClosableOffer(dark: Boolean = false, fontScale: Float = 1f) {
        show(dark = dark, fontScale = fontScale, session = AuthenticationState.Welcome) {
            repeat(5) { visit ->
                val at = now.minusSeconds(7_200L * (5 - visit))
                AccountInvitationMemory(accountInvitationDefaults) { at }.seen()
            }
        }
        scrollTo("deviceAccount", { compose.onNodeWithTag(DEVICE_ACCOUNT_ROW) }, OFFER_TOP)
    }

    @Test
    fun aGuestsOfferOfAnAccountWithItsCross() {
        showTheClosableOffer()
        compose.screenshot("list_guest_offer_closable_light")
    }

    @Test
    fun aGuestsOfferOfAnAccountWithItsCrossInDark() {
        showTheClosableOffer(dark = true)
        compose.screenshot("list_guest_offer_closable_dark")
    }

    /** At twice the text the button goes under the words, and the × to the row's top corner. */
    @Test
    fun aGuestsOfferOfAnAccountWithItsCrossInTwiceTheText() {
        showTheClosableOffer(fontScale = 2f)
        compose.screenshot("list_guest_offer_closable_text2")
    }

    /**
     * A guest's parcel that Peek forgot while it was still on its way, the demo's Next up: no longer featured, its card
     * reads "No longer updated" after its status, with no date, 300 down the window.
     */
    @Test
    fun aGuestsParcelPeekForgotInDark() {
        val lead = checkNotNull(
            DeliveryListLayout(
                DemoCards.parcels(), query = "", status = ParcelStatusFilter.All, carrier = null, sort = ParcelSort.Updated,
                featuresNext = true, now = CAPTURED,
            ).next,
        )
        show(dark = true, session = AuthenticationState.Welcome) {
            isGuest = true
            frozen = setOf(lead.id)
        }
        scrollTo(cardKey("remaining", lead.id), { compose.card(lead.label) }, FROZEN_TOP)
        compose.screenshot("list_frozen_dark")
    }

    @Test
    fun theBottomWithTheArchiveClosed() {
        show()
        scrollToEnd()
        compose.screenshot("list_bottom_light")
    }

    @Test
    fun theBottomWithTheArchiveClosedInDark() {
        show(dark = true)
        scrollToEnd()
        compose.screenshot("list_bottom_dark")
    }

    @Test
    fun theArchiveJustOpened() {
        show()
        // Opened at the end of the list, which stays where it was as the archive comes under the shelf.
        openTheArchive()
        compose.screenshot("list_archive_open_light")
    }

    @Test
    fun theBottomWithTheArchiveOpen() {
        show()
        openTheArchive()
        scrollToEnd()
        compose.screenshot("list_archive_bottom_light")
    }

    @Test
    fun theSearchShown() {
        show()
        compose.onNodeWithTag(SEARCH_BUTTON).performClick()
        compose.waitForIdle()
        compose.screenshot("list_search_light")
    }

    /** A key pressed and let go on a hardware keyboard, through the window as the system sends it. */
    private fun press(key: Int) {
        val window = view.rootView.parent
        val deliver = window.javaClass.getMethod("dispatchKeyFromIme", KeyEvent::class.java)
        compose.runOnUiThread {
            deliver.invoke(window, KeyEvent(0, 0, KeyEvent.ACTION_DOWN, key, 0, 0))
            deliver.invoke(window, KeyEvent(0, 0, KeyEvent.ACTION_UP, key, 0, 0))
        }
        compose.waitForIdle()
    }

    /** Tab pressed until the control tagged `tag` has the keyboard's focus. */
    private fun tabTo(tag: String) {
        repeat(8) {
            if (compose.onNodeWithTag(tag).fetchSemanticsNode().config.getOrNull(SemanticsProperties.Focused) == true) return
            press(KeyEvent.KEYCODE_TAB)
        }
        error("Tab never reached $tag")
    }

    /** Full Keyboard Access's ring round Add, the first control Tab reaches. */
    @Test
    fun theKeyboardsFocusOnAButton() {
        show()
        tabTo(ADD_BUTTON)
        compose.screenshot("list_focus_button_light")
    }

    @Test
    fun theKeyboardsFocusOnAButtonInDark() {
        show(dark = true)
        tabTo(ADD_BUTTON)
        compose.screenshot("list_focus_button_dark")
    }

    /** The ring round the first card, the next control Tab reaches past the search button. */
    @Test
    fun theKeyboardsFocusOnACard() {
        show()
        tabTo(SEARCH_BUTTON)
        press(KeyEvent.KEYCODE_TAB)
        compose.screenshot("list_focus_card_light")
    }

    @Test
    fun theKeyboardsFocusOnACardInDark() {
        show(dark = true)
        tabTo(SEARCH_BUTTON)
        press(KeyEvent.KEYCODE_TAB)
        compose.screenshot("list_focus_card_dark")
    }

    /** Signed in with nothing followed: a guest sees the first open instead. */
    @Test
    fun nothingFollowedYet() {
        show(parcels = emptyList(), session = AuthenticationState.SignedIn(AuthUser(UUID(0, 11))))
        compose.screenshot("list_empty_light")
    }

    @Test
    fun everyParcelArrived() {
        show(parcels = DemoCards.parcels().filter { it.isDelivered })
        compose.screenshot("list_all_arrived_light")
    }

    private val reader = AuthenticationState.SignedIn(AuthUser(UUID(0, 11)))

    /** The store's error over the list, `cached` with the parcels this phone kept, or the sign-in run out (A-ST11). */
    private fun showError(
        cached: Boolean = false,
        expired: Boolean = false,
        dark: Boolean = false,
        fontScale: Float = 1f,
    ) {
        val localizer = Localizer(AppLanguage.En, variant = "android")
        show(dark = dark, fontScale = fontScale, session = reader) {
            errorMessage.value = localizer.text(if (expired) "native.error.authenticationExpired" else "error.connection")
            authenticationRequired.value = expired
            usingCachedData.value = cached
        }
    }

    @Test
    fun theServiceOutOfReach() {
        showError()
        compose.screenshot("list_error_light")
    }

    @Test
    fun theServiceOutOfReachWithTheParcelsKept() {
        showError(cached = true)
        compose.screenshot("list_error_cached_light")
    }

    @Test
    fun theSignInRunOut() {
        showError(expired = true, cached = true)
        compose.screenshot("list_sign_in_needed_light")
    }

    @Test
    fun theServiceOutOfReachInDark() {
        showError(cached = true, dark = true)
        compose.screenshot("list_error_cached_dark")
    }

    /** At the largest text size, Accessibility 5. */
    @Test
    fun theServiceOutOfReachAtTheLargestText() {
        showError(cached = true, fontScale = 3f)
        compose.screenshot("list_error_cached_text5")
    }

    /** The server's notice for this app, with its Update button and its ×, over the cards. */
    private fun showAppNotice(dark: Boolean = false, fontScale: Float = 1f) {
        show(dark = dark, fontScale = fontScale, session = reader) {
            val texts = listOf(AppNoticeText("en", "Peek 1.1.30 can stop when you go back. A fix is on its way."))
            appNotices.heard(AppNotice(java.util.UUID.fromString("51000000-0000-4000-8000-000000000001"), texts, button = "update"))
        }
    }

    @Test
    fun theServersNotice() {
        showAppNotice()
        compose.screenshot("list_app_notice_light")
    }

    @Test
    fun theServersNoticeInDark() {
        showAppNotice(dark = true)
        compose.screenshot("list_app_notice_dark")
    }

    /** At the largest text size, Accessibility 5. */
    @Test
    fun theServersNoticeAtTheLargestText() {
        showAppNotice(fontScale = 3f)
        compose.screenshot("list_app_notice_text5")
    }

    /**
     * A read of amazon.fr as Peek opened, from the local fake shop: what it added by itself, the packages on their way
     * and the order not shipped yet, in one line at the top of the list, with Review.
     */
    @Test
    fun shopPackagesAddedByARead() {
        readShopOnOpening()
        compose.screenshot("list_shop_added_light")
    }

    @Test
    fun shopPackagesAddedByAReadInDark() {
        readShopOnOpening(dark = true)
        compose.screenshot("list_shop_added_dark")
    }

    /** The same read where nothing could be added, the reader offline: the line counts the new packages waiting. */
    @Test
    fun newShopPackages() {
        readShopOnOpening {
            failure = IOException("Offline")
            parcelOrdersClient.keepFailure = IOException("Offline")
        }
        compose.screenshot("list_shop_found_light")
    }

    /** Two parcels only the phone follows, from amazon.fr, which signed the reader out: the banner at the list's top. */
    @Test
    fun shopUpdatesStopped() {
        showShopStopped()
        compose.screenshot("list_shop_stopped_light")
    }

    @Test
    fun shopUpdatesStoppedInDark() {
        showShopStopped(dark = true)
        compose.screenshot("list_shop_stopped_dark")
    }

    /** The demo's first two parcels on their way as Amazon's own, from amazon.fr, signed out. */
    private fun showShopStopped(dark: Boolean = false) {
        val site = ParcelShop("amazon.fr", readAt = "2026-12-10T08:00:00Z", paused = ShopPause.SignedOut)
        val all = DemoCards.parcels()
        val stopped = all.filter { it.archivedAt == null && !it.isDelivered }.take(2).map { it.id }
        val parcels = all.map { parcel ->
            val index = stopped.indexOf(parcel.id)
            if (index < 0) parcel else parcel.copy(
                carrier = CarrierId.AmazonLogistics, trackingNumber = "TBA31234567890${index + 1}", shop = site,
                fromShop = FromShop(ShopId.Amazon, "Amazon"),
            )
        }
        show(dark = dark, parcels = parcels, session = reader) {
            shopImportFake.offer = ShopImportFixtures.offer()
            shopImportFake.served = mapOf("amazon" to FakeShop.SERVED)
        }
        compose.mainClock.advanceTimeBy(1_000)
        compose.waitForIdle()
    }

    /** The reader's list as a read of amazon.fr, due as Peek opens, leaves it; the stores as [prepare] leaves them. */
    private fun readShopOnOpening(dark: Boolean = false, prepare: FakeDeliveries.() -> Unit = {}) {
        show(dark = dark, session = reader) {
            ShopConnections(shopImportDefaults) { AppClock.now().minus(Duration.ofHours(1)) }.connected(reader.user.id, "amazon", "amazon.fr", background = false)
            shopImportFake.offer = ShopImportFixtures.offer()
            shopImportFake.served = mapOf("amazon" to FakeShop.SERVED)
            val pages = FakeShop.pages()
            shopPages.shop = { pages[it] }
            prepare()
        }
        // Each page loads and is read on the main thread's next turns.
        repeat(10) {
            compose.mainClock.advanceTimeBy(1_000)
            compose.waitForIdle()
        }
    }

    /** An iPad's 1032 × 1376: the list beside the first card's parcel, its card ringed. */
    @Test
    @Config(qualifiers = "w1032dp-h1376dp-xhdpi")
    fun aTabletShowsTheFirstParcelBesideTheList() {
        show(bars = Bars(top = 24, bottom = 24))
        compose.screenshot("list_tablet_light")
    }

    /** An unfolded foldable's inner screen in book posture: the list in one half, the parcel in the other. */
    @Test
    @Config(qualifiers = "w673dp-h841dp-xxhdpi")
    fun anUnfoldedFoldableInBookPostureShowsAHalfEach() {
        show(bars = Bars(top = 32, bottom = 24))
        val hinge = FoldingFeature(activity, center = view.width / 2, size = 0, state = State.HALF_OPENED, orientation = Orientation.VERTICAL)
        fold.overrideWindowLayoutInfo(TestWindowLayoutInfo(listOf(hinge)))
        compose.waitForIdle()
        compose.screenshot("list_foldable_light")
    }

    /** The demo's parcels, three on their way bought from a shop: Next up's a short name, two more a long one and a short one. */
    private fun fromShops(): List<Parcel> {
        val shops = mapOf("New trainers" to FromShop(ShopId.Amazon, "Amazon"), "Birthday gift" to LONG_SHOP, "Belgian chocolate" to FromShop(null, "Corner Print Shop"))
        return DemoCards.parcels().map { parcel ->
            shops.entries.firstOrNull { parcel.label.startsWith(it.key) }?.let { parcel.copy(fromShop = it.value) } ?: parcel
        }
    }

    /** A tablet's list beside the first parcel's page, each bought from a shop: on the wide page the pill stands beside the carrier. */
    @Test
    @Config(qualifiers = "w1032dp-h1376dp-xhdpi")
    fun aTabletShowsAShopsParcelBesideTheList() {
        show(parcels = fromShops(), bars = Bars(top = 24, bottom = 24))
        compose.screenshot("list_shop_tablet_light")
    }

    /** An unfolded foldable in book posture with shops' parcels: each pill beside its carrier where the half leaves it room, else under. */
    @Test
    @Config(qualifiers = "w673dp-h841dp-xxhdpi")
    fun anUnfoldedFoldableShowsShopsParcels() {
        show(parcels = fromShops(), bars = Bars(top = 32, bottom = 24))
        val hinge = FoldingFeature(activity, center = view.width / 2, size = 0, state = State.HALF_OPENED, orientation = Orientation.VERTICAL)
        fold.overrideWindowLayoutInfo(TestWindowLayoutInfo(listOf(hinge)))
        compose.waitForIdle()
        compose.screenshot("list_shop_foldable_light")
    }

    /** A phone turned sideways, its camera's cutout at the start, its status bar hidden: the bar's row stands 10 down. */
    @Test
    @Config(qualifiers = "w956dp-h440dp-land-xxhdpi")
    fun aPhoneTurnedSideways() {
        show(bars = Bars(top = 0, bottom = 21, cutout = 62), statusBarHidden = true)
        assertEquals(10f, compose.onNodeWithTag(ADD_BUTTON).getBoundsInRoot().top.value, 0.01f)
        compose.screenshot("list_landscape_light")
    }

    /** A small phone turned sideways in German at twice the text size, its status bar hidden as an iPhone's is. */
    @Test
    @Config(qualifiers = "w640dp-h360dp-land-xhdpi")
    fun aSmallPhoneTurnedSidewaysAtTwiceTheTextSize() {
        show(AppLanguage.De, fontScale = 2f, bars = Bars(top = 0, bottom = 0), statusBarHidden = true)
        compose.screenshot("list_landscape_small_de_text2")
    }
}

/** Where the captures show the past deliveries' heading, from the window's top: the dark one is scrolled less far. */
private const val PAST_HEADER_TOP = 579.5f
private const val PAST_HEADER_TOP_DARK = 657.2f
private const val OFFER_TOP = 400f
private const val FROZEN_TOP = 300f
