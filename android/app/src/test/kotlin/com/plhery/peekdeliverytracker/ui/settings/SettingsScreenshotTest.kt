package com.plhery.peekdeliverytracker.ui.settings

import android.view.View
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.test.hasAnyAncestor
import androidx.compose.ui.test.hasScrollAction
import androidx.compose.ui.test.hasTestTag
import androidx.compose.ui.test.onFirst
import androidx.compose.ui.test.performSemanticsAction
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.test.performTextInput
import androidx.compose.ui.unit.Density
import androidx.core.graphics.Insets
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.core.AppClock
import com.plhery.peekdeliverytracker.core.AppLanguage
import com.plhery.peekdeliverytracker.core.AuthUser
import com.plhery.peekdeliverytracker.core.AuthenticationState
import com.plhery.peekdeliverytracker.core.NotificationPreset
import com.plhery.peekdeliverytracker.core.ServerAnswer
import com.plhery.peekdeliverytracker.core.ServerChoice
import com.plhery.peekdeliverytracker.core.ServerSetting
import com.plhery.peekdeliverytracker.core.ShopConnections
import com.plhery.peekdeliverytracker.core.isDelivered
import com.plhery.peekdeliverytracker.core.api.AddByEmailEntry
import com.plhery.peekdeliverytracker.core.api.AddByEmailResult
import com.plhery.peekdeliverytracker.core.api.FromShop
import com.plhery.peekdeliverytracker.core.api.InstanceResponse
import com.plhery.peekdeliverytracker.core.api.InstanceResponsePush
import com.plhery.peekdeliverytracker.core.api.NotificationPreferences
import com.plhery.peekdeliverytracker.core.api.ParcelOrder
import com.plhery.peekdeliverytracker.core.api.ParcelShop
import com.plhery.peekdeliverytracker.core.api.ShopId
import com.plhery.peekdeliverytracker.core.api.ShopReadResultRequestOutcome
import com.plhery.peekdeliverytracker.ui.RootHost
import com.plhery.peekdeliverytracker.ui.SHOT
import com.plhery.peekdeliverytracker.ui.deliveries.CARD_PHONE
import com.plhery.peekdeliverytracker.ui.deliveries.DeliveriesState
import com.plhery.peekdeliverytracker.ui.deliveries.DemoCards
import com.plhery.peekdeliverytracker.ui.deliveries.FakeDeliveries
import com.plhery.peekdeliverytracker.ui.deliveries.LocalDeliveriesState
import com.plhery.peekdeliverytracker.ui.deliveries.ZurichTime
import com.plhery.peekdeliverytracker.ui.deliveries.guideIdentities
import com.plhery.peekdeliverytracker.ui.deliveries.waitsForMaps
import com.plhery.peekdeliverytracker.ui.screenshot
import androidx.test.core.app.ApplicationProvider
import com.plhery.peekdeliverytracker.ui.theme.AppAppearance
import com.plhery.peekdeliverytracker.ui.theme.AppearanceStore
import android.os.Looper
import java.time.Duration
import java.util.UUID
import kotlinx.coroutines.CompletableDeferred
import org.junit.After
import org.junit.Rule
import org.junit.Test
import org.junit.rules.RuleChain
import org.junit.runner.RunWith
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import org.robolectric.Shadows.shadowOf

/**
 * Settings on the iPhone the captures were taken on (440 × 956 points at three pixels to the point), with its safe area
 * as a phone's bars, in light and dark: an account's, a guest's with parcels, the demo's, the data page an account's
 * and the demo's, also on a tablet, and Delivery updates an account's and the demo's; an account's at the largest text
 * and the demo's scrolled to its foot there; the iPad's form on a tablet both ways and the page sheet on an unfolded
 * foldable; the delete alert with the address typed and the demo's reset alert; Add parcels by email's and Assistants'
 * rows before the server answers and their pages waiting for the offer; Add parcels by email's row, its page in light
 * and dark, and Gmail's steps open on its confirmation; Server's sheet on Peek's server, with a server found, one that
 * couldn't be reached, and on another server, in light and dark; a read of a shop's orders, the packages to
 * pick from in light and dark, what a read added by itself in light and dark, a read with nothing to pick and one that
 * failed in light and dark, and the shops page and a shop's screen with what of it is in Peek in light and dark.
 */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = CARD_PHONE)
class SettingsScreenshotTest {
    private val compose = createComposeRule()

    @get:Rule
    val rules: RuleChain = RuleChain.outerRule(ZurichTime()).around(compose)

    private lateinit var view: View
    private lateinit var deliveries: DeliveriesState
    private lateinit var source: FakeDeliveries
    private val reader = AuthenticationState.SignedIn(AuthUser(UUID(0, 7), email = "reader@example.com"))

    /** The window's bars in points: the status bar at the top, the gesture bar at the bottom. */
    private class Bars(val top: Int = 62, val bottom: Int = 24)

    /** Settings from a server that serves its guides ([guideIdentities]), as Peek's does. */
    private fun show(
        session: AuthenticationState = reader,
        dark: Boolean = false,
        fontScale: Float = 1f,
        language: AppLanguage = AppLanguage.En,
        bars: Bars = Bars(),
        chooser: ServerChooser? = null,
        prepare: FakeDeliveries.() -> Unit = {},
    ) {
        // The picker shows the setting the window's theme comes from.
        AppearanceStore.of(ApplicationProvider.getApplicationContext()).set(if (dark) AppAppearance.Dark else AppAppearance.Light)
        val source = FakeDeliveries(DemoCards.parcels(), session).apply(prepare)
        this.source = source
        compose.waitsForMaps()
        compose.setContent {
            view = LocalView.current
            val density = LocalDensity.current
            CompositionLocalProvider(
                LocalDensity provides Density(density.density, fontScale),
                LocalDeliveriesState provides { deliveries = it },
                LocalServerChooser provides chooser,
            ) {
                Box(Modifier.fillMaxSize().testTag(SHOT)) {
                    RootHost(state = session, language = language, dark = dark, source = source, identities = guideIdentities)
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
                .setVisible(WindowInsetsCompat.Type.statusBars() or WindowInsetsCompat.Type.navigationBars(), true)
                .build()
            ViewCompat.dispatchApplyWindowInsets(view, insets)
            deliveries.account()
        }
        settle()
    }

    @After
    fun forgetAppearance() {
        AppearanceStore.of(ApplicationProvider.getApplicationContext()).set(AppAppearance.DEFAULT)
    }

    private fun settle() {
        compose.mainClock.advanceTimeBy(1_000)
        compose.waitForIdle()
    }

    private fun tap(tag: String) {
        compose.onNodeWithTag(tag).performScrollTo().performClick()
        settle()
    }

    /** As AccountView for an account: the address, Delivery updates off, the preferences, the data and the site. */
    @Test
    fun anAccount() {
        show()
        compose.screenshot("settings_phone_light")
    }

    @Test
    fun anAccountInDark() {
        show(dark = true)
        compose.screenshot("settings_phone_dark")
    }

    /** A guest with parcels: the offer of an account in place of the address, and the phone's Delivery updates. */
    @Test
    fun aGuest() {
        show(AuthenticationState.Welcome) { isGuest = true }
        compose.screenshot("settings_guest_light")
    }

    @Test
    fun aGuestInDark() {
        show(AuthenticationState.Welcome, dark = true) { isGuest = true }
        compose.screenshot("settings_guest_dark")
    }

    @Test
    fun theDemo() {
        show(AuthenticationState.Demo)
        compose.screenshot("settings_demo_light")
    }

    @Test
    fun theDemoInDark() {
        show(AuthenticationState.Demo, dark = true)
        compose.screenshot("settings_demo_dark")
    }

    /** AccountDataView for an account: export and privacy, sign out and the deletion under it. */
    @Test
    fun theDataPage() {
        show()
        tap(SETTINGS_ACCOUNT_DATA)
        compose.screenshot("settings_data_light")
    }

    @Test
    fun theDataPageInDark() {
        show(dark = true)
        tap(SETTINGS_ACCOUNT_DATA)
        compose.screenshot("settings_data_dark")
    }

    /** The demo's data page (iphone-02, iphone-06): export and privacy, then the demo's reset and its exit. */
    @Test
    fun theDemosDataPage() {
        show(AuthenticationState.Demo)
        tap(SETTINGS_ACCOUNT_DATA)
        compose.screenshot("settings_data_demo_light")
    }

    @Test
    fun theDemosDataPageInDark() {
        show(AuthenticationState.Demo, dark = true)
        tap(SETTINGS_ACCOUNT_DATA)
        compose.screenshot("settings_data_demo_dark")
    }

    /** The demo's data page in the iPad's form (ipad-02). */
    @Test
    @Config(qualifiers = "w1032dp-h1376dp-xhdpi")
    fun theDemosDataPageOnATablet() {
        show(AuthenticationState.Demo, bars = Bars(top = 24, bottom = 24))
        tap(SETTINGS_ACCOUNT_DATA)
        compose.screenshot("settings_data_demo_tablet")
    }

    /** The demo's reset alert (iphone-03): its question and message leading, Reset demo data over Cancel. */
    @Test
    fun theResetAlert() {
        show(AuthenticationState.Demo)
        tap(SETTINGS_ACCOUNT_DATA)
        tap(SETTINGS_RESET_DEMO)
        compose.screenshot("settings_reset_alert")
    }

    /** NotificationSettingsView in the demo (iphone-04): notifications to turn on and the presets, without the email. */
    @Test
    fun deliveryUpdatesInTheDemo() {
        show(AuthenticationState.Demo) {
            // The demo's own preferences, which the store loads for the page (`demo.notificationPreferences`): every stage.
            notificationPreferences.value = NotificationPreferences(enabledStages = NotificationPreset.All.stages, timezone = "Europe/Zurich")
        }
        tap(SETTINGS_DELIVERY_UPDATES)
        compose.screenshot("settings_updates_demo_light")
    }

    /** NotificationSettingsView with the delivery email: notifications to turn on, the presets, Save and the email. */
    @Test
    fun deliveryUpdates() {
        show { signedInWithEmail(choice = false) }
        tap(SETTINGS_DELIVERY_UPDATES)
        compose.screenshot("settings_updates_light")
    }

    @Test
    fun deliveryUpdatesInDark() {
        show(dark = true) { signedInWithEmail(choice = false) }
        tap(SETTINGS_DELIVERY_UPDATES)
        compose.screenshot("settings_updates_dark")
    }

    /** An account assistants may connect to: Assistants in the deliveries' group. */
    @Test
    fun anAccountAssistantsMayConnectTo() {
        show { assistantsClient.offer = AssistantsFixtures.offer() }
        compose.screenshot("settings_assistants_row_light")
    }

    /** The Assistants page: the intro and the guide, Peek's address with Copy, then Claude's steps open, then ChatGPT's. */
    @Test
    fun assistants() {
        show { assistantsClient.offer = AssistantsFixtures.offer() }
        tap(SETTINGS_ASSISTANTS)
        compose.screenshot("settings_assistants_light")
        tap("$ASSISTANTS_SETUP.Claude")
        compose.screenshot("settings_assistants_claude_light")
        tap("$ASSISTANTS_SETUP.ChatGPT")
        compose.screenshot("settings_assistants_chatgpt_light")
    }

    /**
     * The Assistants page of a self-hosted server: the note on it under the title, each assistant's one thing to do
     * there, then Claude's steps to a custom connector and Home Assistant's, which start in configuration.yaml.
     */
    @Test
    fun assistantsOnASelfHostedServer() {
        show { assistantsClient.offer = AssistantsFixtures.offer(address = AssistantsFixtures.SELF_HOSTED) }
        tap(SETTINGS_ASSISTANTS)
        compose.onNodeWithTag("$ASSISTANTS_SETUP.Home Assistant").performScrollTo()
        settle()
        compose.screenshot("settings_assistants_selfhosted_light")
        tap("$ASSISTANTS_SETUP.Claude")
        compose.screenshot("settings_assistants_selfhosted_claude_light")
        tap("$ASSISTANTS_SETUP.Home Assistant")
        compose.onNodeWithTag("$ASSISTANTS_STEPS.Home Assistant").performScrollTo()
        settle()
        compose.screenshot("settings_assistants_selfhosted_homeassistant_light")
    }

    /**
     * The same in dark, then the foot: the two assistants connected with OAuth, each with Disconnect, and the switch for
     * the notification of each parcel they add.
     */
    @Test
    fun assistantsInDark() {
        show(dark = true) { assistantsClient.offer = AssistantsFixtures.offer() }
        tap(SETTINGS_ASSISTANTS)
        tap("$ASSISTANTS_SETUP.OpenClaw")
        compose.screenshot("settings_assistants_openclaw_dark")
        compose.onNodeWithTag(ASSISTANTS_NOTIFY).performScrollTo()
        settle()
        compose.screenshot("settings_assistants_connected_dark")
    }

    /** An account the server opens Import from shops to: its row in the deliveries' group, marked Beta. */
    @Test
    fun anAccountThatMayImportFromShops() {
        show { shopImportFake.offer = ShopImportFixtures.offer() }
        compose.screenshot("settings_shop_import_row_light")
    }

    /** A guest the server opens Import from shops to: the same row, in the guest's Settings. */
    @Test
    fun aGuestThatMayImportFromShops() {
        show(AuthenticationState.Welcome) {
            isGuest = true
            shopImportFake.offer = ShopImportFixtures.offer()
        }
        compose.onNodeWithTag(SETTINGS_SHOP_IMPORT).performScrollTo()
        settle()
        compose.screenshot("settings_guest_shop_import_row_light")
    }

    /** The shops page: when Peek reads the orders, Amazon to connect; then Amazon's page before the sign-in. */
    @Test
    fun importFromShops() {
        show { shopImportFake.offer = ShopImportFixtures.offer() }
        tap(SETTINGS_SHOP_IMPORT)
        compose.screenshot("settings_shop_import_light")
        tap(shopImportShopTag("amazon"))
        compose.screenshot("settings_shop_import_amazon_light")
    }

    /** The same in dark, with two of Amazon's sites open, the reader's country's in the menu. */
    @Test
    fun importFromShopsInDark() {
        show(dark = true) { shopImportFake.offer = ShopImportFixtures.offer(ShopImportFixtures.amazon(open = listOf("amazon.fr", "amazon.de"))) }
        tap(SETTINGS_SHOP_IMPORT)
        compose.screenshot("settings_shop_import_dark")
        tap(shopImportShopTag("amazon"))
        compose.screenshot("settings_shop_import_amazon_dark")
    }

    /**
     * Amazon's sign-in in Peek's frame, its page loading (a blank page stands in for Amazon's); then, the orders reached,
     * Amazon's screen with amazon.fr connected, once the read it starts is closed.
     */
    @Test
    fun signingInToAShop() {
        show {
            shopImportFake.offer = ShopImportFixtures.offer()
            shopImportFake.served = mapOf("amazon" to FakeShop.SERVED)
        }
        tap(SETTINGS_SHOP_IMPORT)
        tap(shopImportShopTag("amazon"))
        tap(SHOP_IMPORT_CONTINUE)
        val page = source.shopPages.made.last()
        compose.runOnUiThread {
            page.events.at("https://www.amazon.fr/ap/signin?openid.mode=checkid_setup", error = false)
            page.events.progress(40)
        }
        settle()
        compose.screenshot("settings_shop_sign_in_light")
        compose.runOnUiThread { page.events.at("https://www.amazon.fr/your-orders/orders", error = false) }
        settle()
        // The read's ‹, in its bar, which doesn't scroll.
        compose.onNodeWithTag(SHOP_READ_CLOSE).performClick()
        settle()
        compose.screenshot("settings_shop_import_connected_light")
    }

    /** The frame in dark, its page not loaded. */
    @Test
    fun aShopsPageThatDidntLoad() {
        show(dark = true) { shopImportFake.offer = ShopImportFixtures.offer() }
        tap(SETTINGS_SHOP_IMPORT)
        tap(shopImportShopTag("amazon"))
        tap(SHOP_IMPORT_CONTINUE)
        compose.runOnUiThread { source.shopPages.made.last().events.failed() }
        settle()
        compose.screenshot("settings_shop_sign_in_failed_dark")
    }

    /**
     * Amazon connected on amazon.fr, Read now on its screen: a read of the local fake shop's [pages]. Unless [fresh],
     * the reader was shown its lines before, so the read adds none of them by itself; where [samples], Amazon's rules
     * take pages.
     */
    private fun readShop(
        dark: Boolean = false,
        pages: Map<String, String> = FakeShop.pages(),
        fresh: Boolean = false,
        samples: Boolean? = null,
        fontScale: Float = 1f,
        language: AppLanguage = AppLanguage.En,
    ) {
        show(dark = dark, fontScale = fontScale, language = language) {
            shopImportFake.offer = ShopImportFixtures.offer(ShopImportFixtures.amazon(samples = samples))
            shopImportFake.served = mapOf("amazon" to FakeShop.SERVED)
            shopConnections.connected(UUID(0, 7), "amazon", "amazon.fr", background = true)
            shopPages.shop = { pages[it] }
            if (!fresh) shopImports.saw(UUID(0, 7), "amazon.fr", shownBefore)
        }
        tap(SETTINGS_SHOP_IMPORT)
        tap(shopImportShopTag("amazon"))
        tap(SHOP_IMPORT_READ_NOW)
        repeat(10) { settle() }
    }

    /** The fake shop's lines, as an earlier list showed them. */
    private val shownBefore = with(FakeShop) { setOf(key(KETTLE, "S1"), key(KETTLE, "S2"), "$NOTEBOOK/", key(LAMP, "S4")) }

    /**
     * Amazon's screen with three sites open: amazon.fr connected, amazon.de signing the reader out, Sign in beside it,
     * and Add another Amazon site for amazon.it; then that page, amazon.fr greyed as connected.
     */
    @Test
    fun aShopsSites() {
        showSites()
        compose.screenshot("settings_shop_import_sites_light")
        tap(SHOP_IMPORT_ADD_SITE)
        compose.screenshot("settings_shop_import_add_site_light")
    }

    /** Both at the largest text, in German: how a site stands, and Sign in, go under its name. */
    @Test
    fun aShopsSitesAtTheLargestText() {
        showSites(fontScale = 2f, language = AppLanguage.De)
        compose.onNodeWithTag(SHOP_IMPORT_ADD_SITE).performScrollTo()
        settle()
        compose.screenshot("settings_shop_import_sites_largest_text")
        tap(SHOP_IMPORT_ADD_SITE)
        compose.screenshot("settings_shop_import_add_site_largest_text")
    }

    private fun showSites(fontScale: Float = 1f, language: AppLanguage = AppLanguage.En) {
        show(fontScale = fontScale, language = language) {
            shopImportFake.offer = ShopImportFixtures.offer(ShopImportFixtures.amazon(open = listOf("amazon.fr", "amazon.de", "amazon.it")))
            shopConnections.connected(UUID(0, 7), "amazon", "amazon.fr", background = false)
            shopConnections.connected(UUID(0, 7), "amazon", "amazon.de", background = false)
            shopConnections.ended(UUID(0, 7), "amazon.de", ShopReadResultRequestOutcome.SignedOut)
        }
        tap(SETTINGS_SHOP_IMPORT)
        tap(shopImportShopTag("amazon"))
    }

    /** The orders read, the first Track page loading. */
    @Test
    fun readingAShop() {
        readShop(pages = FakeShop.pages().filterKeys { it == FakeShop.ORDERS })
        compose.screenshot("settings_shop_reading_light")
    }

    /** The packages to pick: on their way, ticked, then delivered, not; the gift card has nothing to track. */
    @Test
    fun pickingFromAShop() {
        readShop()
        compose.screenshot("settings_shop_pick_light")
    }

    @Test
    fun pickingFromAShopInDark() {
        readShop(dark = true)
        compose.screenshot("settings_shop_pick_dark")
    }

    /** At the largest text, in German: Select all under the title, and Not now under Add. */
    @Test
    fun pickingFromAShopAtTheLargestText() {
        readShop(fontScale = 2f, language = AppLanguage.De)
        compose.screenshot("settings_shop_pick_largest_text")
    }

    /**
     * A first read: the packages on their way and the order not shipped yet added by themselves, in Peek, under the
     * title that counts them; the delivered lamp to tick, Done while it isn't.
     */
    @Test
    fun aShopReadThatAddedByItself() {
        readShop(fresh = true)
        compose.screenshot("settings_shop_added_light")
    }

    @Test
    fun aShopReadThatAddedByItselfInDark() {
        readShop(dark = true, fresh = true)
        compose.screenshot("settings_shop_added_dark")
    }

    /** A read with nothing to pick. */
    @Test
    fun nothingToPickFromAShop() {
        readShop(pages = FakeShop.nothing())
        compose.screenshot("settings_shop_nothing_light")
    }

    @Test
    fun nothingToPickFromAShopInDark() {
        readShop(dark = true, pages = FakeShop.nothing())
        compose.screenshot("settings_shop_nothing_dark")
    }

    /** A read whose orders page the reader didn't understand, once its time is up: Try again, and the offer to send it. */
    @Test
    fun aShopReadThatFailed() {
        readShop(pages = mapOf(FakeShop.ORDERS to FakeShop.NOT_UNDERSTOOD), samples = true)
        repeat(30) { settle() }
        compose.screenshot("settings_shop_failed_light")
    }

    @Test
    fun aShopReadThatFailedInDark() {
        readShop(dark = true, pages = mapOf(FakeShop.ORDERS to FakeShop.NOT_UNDERSTOOD), samples = true)
        repeat(30) { settle() }
        compose.screenshot("settings_shop_failed_dark")
    }

    /**
     * Amazon connected on amazon.fr, read an hour ago, with two of the demo's parcels on their way and an order waiting
     * in Peek: the shops page, Amazon under Connected with its count and AliExpress under More shops; then Amazon's
     * screen, its card, and its parcels and order under In Peek.
     */
    @Test
    fun aShopWithParcelsInPeek() {
        showShopInPeek()
        tap(SETTINGS_SHOP_IMPORT)
        compose.screenshot("settings_shops_connected_light")
        tap(shopImportShopTag("amazon"))
        compose.screenshot("settings_shop_in_peek_light")
    }

    @Test
    fun aShopWithParcelsInPeekInDark() {
        showShopInPeek(dark = true)
        tap(SETTINGS_SHOP_IMPORT)
        compose.screenshot("settings_shops_connected_dark")
        tap(shopImportShopTag("amazon"))
        compose.screenshot("settings_shop_in_peek_dark")
    }

    /** The same at the largest text, in German: Connect under the shop's name, and Read now under when it was read. */
    @Test
    fun aShopWithParcelsInPeekAtTheLargestText() {
        showShopInPeek(fontScale = 2f, language = AppLanguage.De)
        tap(SETTINGS_SHOP_IMPORT)
        compose.screenshot("settings_shops_connected_largest_text")
        tap(shopImportShopTag("amazon"))
        compose.screenshot("settings_shop_in_peek_largest_text")
    }

    private fun showShopInPeek(dark: Boolean = false, fontScale: Float = 1f, language: AppLanguage = AppLanguage.En) {
        val amazon = FromShop(ShopId.Amazon, "Amazon")
        val site = ParcelShop("amazon.fr", readAt = "2026-12-10T08:00:00Z")
        val held = DemoCards.parcels().filter { it.archivedAt == null && !it.isDelivered }.take(2).map { it.id }.toSet()
        show(dark = dark, fontScale = fontScale, language = language) {
            shopImportFake.offer = ShopImportFixtures.offer(ShopImportFixtures.amazon(), ShopImportFixtures.aliExpress())
            // Read in the background already, so the screen doesn't ask.
            ShopConnections(shopImportDefaults) { AppClock.now().minus(Duration.ofHours(1)) }.run {
                connected(UUID(0, 7), "amazon", "amazon.fr", background = true)
                ended(UUID(0, 7), "amazon.fr", ShopReadResultRequestOutcome.Read)
            }
            parcels.value = parcels.value.map { if (it.id in held) it.copy(shop = site, fromShop = amazon) else it }
            parcelOrdersClient.orders = listOf(ParcelOrder(UUID(1, 1), "Paperback notebook", createdAt = "2026-12-09T10:00:00Z", fromShop = amazon))
        }
    }

    /** Amazon paused on its one open site while Peek fixes how it reads it: no Connect. */
    @Test
    fun importFromShopsPaused() {
        show { shopImportFake.offer = ShopImportFixtures.offer(ShopImportFixtures.amazon(open = emptyList(), paused = listOf("amazon.fr"))) }
        tap(SETTINGS_SHOP_IMPORT)
        compose.screenshot("settings_shop_import_paused_light")
    }

    /** At the largest text the rows stack their values under their titles and the appearances lose their miniatures. */
    @Test
    fun anAccountAtTheLargestText() {
        show(fontScale = 2f)
        compose.screenshot("settings_phone_largest_text")
    }

    /** The demo's at the largest text scrolled to its foot (iphone-08): the data, the site and the version. */
    @Test
    fun theDemoAtTheLargestTextScrolledToItsFoot() {
        show(AuthenticationState.Demo, fontScale = 2f)
        compose.onAllNodes(hasScrollAction() and hasAnyAncestor(hasTestTag(SETTINGS_SHEET))).onFirst()
            .performSemanticsAction(SemanticsActions.ScrollBy) { it(0f, 100_000f) }
        settle()
        compose.screenshot("settings_demo_largest_text_bottom")
    }

    /** The delete alert, the address typed, its action on. */
    @Test
    fun theDeleteAlert() {
        show()
        tap(SETTINGS_ACCOUNT_DATA)
        tap(SETTINGS_DELETE)
        compose.onNodeWithTag(SETTINGS_ALERT_FIELD).performTextInput("reader@example.com")
        settle()
        compose.screenshot("settings_delete_alert")
    }

    /** `FormSizing(applies: sheetsAsForms)`: the iPad's form in the middle of the window, beside the list. */
    @Test
    @Config(qualifiers = "w1032dp-h1376dp-xhdpi")
    fun aTabletUpright() {
        show(bars = Bars(top = 24, bottom = 24))
        compose.screenshot("settings_tablet_portrait")
    }

    @Test
    @Config(qualifiers = "w1376dp-h1032dp-land-xhdpi")
    fun aTabletOnItsSide() {
        show(bars = Bars(top = 24, bottom = 24))
        compose.screenshot("settings_tablet_landscape")
    }

    /** An account before the server answers: Add parcels by email and Assistants under Delivery updates at once. */
    @Test
    fun anAccountBeforeTheServerAnswers() {
        show {
            addByEmailClient.reading = CompletableDeferred()
            assistantsClient.reading = CompletableDeferred()
        }
        compose.screenshot("settings_inbox_assistants_rows_light")
    }

    /** AddByEmailPage opened before the offer came: the intro and the guide, then the spinner where the address goes. */
    @Test
    fun addByEmailBeforeItsOfferCame() {
        show { addByEmailClient.reading = CompletableDeferred() }
        tap(SETTINGS_ADD_BY_EMAIL)
        compose.screenshot("settings_inbox_loading_light")
    }

    /** The Assistants page opened before the offer came, in dark: the spinner in the secondary label. */
    @Test
    fun assistantsBeforeTheirOfferCameInDark() {
        show(dark = true) { assistantsClient.reading = CompletableDeferred() }
        tap(SETTINGS_ASSISTANTS)
        compose.screenshot("settings_assistants_loading_dark")
    }

    /** An account the server offers a forwarding address: Add parcels by email under Delivery updates. */
    @Test
    fun anAccountOfferedAddingByEmail() {
        show { addByEmailClient.offer = AddByEmailFixtures.offer(inbox = null) }
        compose.screenshot("settings_inbox_row_light")
    }

    /**
     * AddByEmailPage with its address: the intro, the address to copy or share, the last emails with the note on shops
     * without a number and the day's emails, the steps folded, then the new address and turning off.
     */
    @Test
    fun addByEmail() {
        show { addByEmailClient.offer = inboxOffer() }
        tap(SETTINGS_ADD_BY_EMAIL)
        compose.screenshot("settings_inbox_light")
    }

    @Test
    fun addByEmailInDark() {
        show(dark = true) { addByEmailClient.offer = inboxOffer() }
        tap(SETTINGS_ADD_BY_EMAIL)
        compose.screenshot("settings_inbox_dark")
    }

    /** An Amazon email that held no number: how to share the parcel from Amazon's app, then the Amazon guide. */
    @Test
    fun addByEmailAmazonsEmail() {
        val amazon = AddByEmailEntry(at = "2026-10-29T09:58:00.000Z", sender = "Amazon.fr", result = AddByEmailResult.None, added = 0, account = "Amazon")
        show { addByEmailClient.offer = AddByEmailFixtures.offer(AddByEmailFixtures.mailbox(recent = listOf(amazon) + AddByEmailFixtures.recent.take(1))) }
        tap(SETTINGS_ADD_BY_EMAIL)
        compose.onNodeWithTag(ADD_BY_EMAIL_AMAZON_GUIDE).performScrollTo()
        settle()
        compose.screenshot("settings_inbox_amazon_light")
    }

    /** An email that named only parcels the reader had deleted for good: its row says they were not added again. */
    @Test
    fun addByEmailDeletedParcelsEmail() {
        val deleted = AddByEmailEntry(at = "2026-10-29T09:58:00.000Z", sender = "Example Shop", result = AddByEmailResult.None, added = 0, deleted = true)
        show { addByEmailClient.offer = AddByEmailFixtures.offer(AddByEmailFixtures.mailbox(recent = listOf(deleted) + AddByEmailFixtures.recent.drop(1))) }
        tap(SETTINGS_ADD_BY_EMAIL)
        compose.screenshot("settings_inbox_deleted_light")
    }

    /** Gmail's confirmation come in: the steps open on Gmail, scrolled down to its link and code, then the filter. */
    @Test
    fun addByEmailGmailsConfirmation() {
        show {
            addByEmailClient.offer = AddByEmailFixtures.offer(
                AddByEmailFixtures.mailbox(recent = AddByEmailFixtures.recent.take(1), confirmation = AddByEmailFixtures.confirmation),
            )
        }
        tap(SETTINGS_ADD_BY_EMAIL)
        compose.onNodeWithTag(ADD_BY_EMAIL_FILTER).performScrollTo()
        settle()
        compose.screenshot("settings_inbox_gmail_light")
    }

    /** iCloud's code come in: the steps open on iCloud, scrolled down to the code and what Apple's email says. */
    @Test
    fun addByEmailICloudsCode() {
        show {
            addByEmailClient.offer = AddByEmailFixtures.offer(
                AddByEmailFixtures.mailbox(recent = AddByEmailFixtures.recent.take(1), confirmation = AddByEmailFixtures.icloudCode),
            )
        }
        tap(SETTINGS_ADD_BY_EMAIL)
        compose.onNodeWithText(AddByEmailFixtures.icloudCode.text!!).performScrollTo()
        settle()
        compose.screenshot("settings_inbox_icloud_light")
    }

    /** Server's sheet, half the height, on Peek's server: its card, and the address's field with the intro under it. */
    @Test
    fun serverOnPeeks() {
        show(chooser = ShotChooser())
        openServer()
        compose.screenshot("settings_server_peek_light")
    }

    @Test
    fun serverOnPeeksInDark() {
        show(dark = true, chooser = ShotChooser())
        openServer()
        compose.screenshot("settings_server_peek_dark")
    }

    /** An address that answered as a server that can't notify the app: its row, how the notifications come, Switch. */
    @Test
    fun serverFound() {
        show(chooser = ShotChooser(ServerAnswer.Offers(ShotChooser.parcels)))
        openServer()
        typeAddress()
        compose.screenshot("settings_server_found_light")
    }

    @Test
    fun serverFoundInDark() {
        show(dark = true, chooser = ShotChooser(ServerAnswer.Offers(ShotChooser.parcels)))
        openServer()
        typeAddress()
        compose.screenshot("settings_server_found_dark")
    }

    /** An address that couldn't be reached: the field outlined, why, and Try again. */
    @Test
    fun serverUnreachable() {
        show(chooser = ShotChooser())
        openServer()
        typeAddress()
        compose.screenshot("settings_server_unreachable_light")
    }

    /** A server on the reader's network that they kept Android from letting the app reach: what to allow, and where. */
    @Test
    fun serverOnTheLocalNetworkRefused() {
        show(chooser = ShotChooser(ServerAnswer.Refused(ServerSetting.Failure.LocalNetwork)))
        openServer()
        typeAddress()
        compose.screenshot("settings_server_local_network_light")
    }

    /** The server in use held back by Android: no Connected on its card, and what to allow under it. */
    @Test
    fun serverHeldBackInDark() {
        show(dark = true, chooser = ShotChooser(origin = "https://parcels.example", chosenName = "Parcels", held = true))
        openServer()
        compose.screenshot("settings_server_held_back_dark")
    }

    /** On another server: Connected, Peek's relay, crash reports, Use another server and Use Peek's server. */
    @Test
    fun serverAnother() {
        show(chooser = ShotChooser(origin = "https://parcels.example", chosenName = "Parcels"))
        openServer()
        compose.screenshot("settings_server_another_light")
    }

    @Test
    fun serverAnotherInDark() {
        show(dark = true, chooser = ShotChooser(origin = "https://parcels.example", chosenName = "Parcels"))
        openServer()
        compose.screenshot("settings_server_another_dark")
    }

    /** Server's sheet at the largest text, at its full height: the card's pill under the name. */
    @Test
    fun serverAtTheLargestText() {
        show(fontScale = 2f, chooser = ShotChooser(origin = "https://parcels.example", chosenName = "Parcels"))
        openServer()
        compose.screenshot("settings_server_largest")
    }

    private fun openServer() {
        tap(SETTINGS_ACCOUNT_DATA)
        tap(SETTINGS_SERVER)
    }

    private fun typeAddress() {
        compose.onNodeWithTag(SERVER_ADDRESS).performTextInput("parcels.example")
        settle()
        // The check waits for the pause on the main looper's clock, which the frames' doesn't move.
        shadowOf(Looper.getMainLooper()).idleFor(Duration.ofMillis(700))
        settle()
    }

    /** Server's app for the shots: on Peek's server unless told otherwise, each address answering [answer]. */
    private class ShotChooser(
        private val answer: ServerAnswer = ServerAnswer.Refused(ServerSetting.Failure.Unreachable),
        override val origin: String = "https://api.peektracker.com",
        override val chosenName: String? = null,
        private val held: Boolean = false,
    ) : ServerChooser {
        override val onPeek = chosenName == null
        override val switching = false
        override val crashReports: Boolean? = if (onPeek) null else true
        override val relay: Boolean? = if (onPeek) null else false

        override suspend fun ask(origin: String) = answer

        override suspend fun heldBack() = held

        override suspend fun switchTo(choice: ServerChoice?) = Unit

        override fun isPeek(origin: String) = origin == "https://api.peektracker.com"

        override fun notifies(instance: InstanceResponse) = false

        override fun reportCrashes(on: Boolean) = Unit

        companion object {
            val parcels = InstanceResponse(apiVersion = 1, name = "Parcels", push = InstanceResponsePush())
        }
    }

    private fun inboxOffer() = AddByEmailFixtures.offer(AddByEmailFixtures.mailbox(recent = AddByEmailFixtures.recent, usedToday = 31))

    /** Not side by side there, so not a form: the iPad's page sheet. */
    @Test
    @Config(qualifiers = "w673dp-h841dp-xxhdpi")
    fun anUnfoldedFoldable() {
        show(bars = Bars(top = 24, bottom = 24))
        compose.screenshot("settings_foldable")
    }
}
