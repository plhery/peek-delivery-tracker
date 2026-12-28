package com.plhery.peekdeliverytracker.ui.settings

import android.app.NotificationChannel
import android.app.NotificationManager
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.net.Uri
import android.provider.Settings
import android.view.KeyEvent
import android.view.View
import androidx.activity.ComponentActivity
import androidx.browser.customtabs.CustomTabsIntent
import androidx.browser.customtabs.CustomTabsService
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.state.ToggleableState
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.SemanticsNodeInteraction
import androidx.compose.ui.test.getUnclippedBoundsInRoot
import androidx.compose.ui.test.hasAnyAncestor
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.test.assert
import androidx.compose.ui.test.assertIsEnabled
import androidx.compose.ui.test.assertIsNotEnabled
import androidx.compose.ui.test.hasTestTag
import androidx.compose.ui.test.onFirst
import androidx.compose.ui.test.hasScrollAction
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.v2.createAndroidComposeRule
import androidx.compose.ui.test.onAllNodesWithTag
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.test.performSemanticsAction
import androidx.compose.ui.test.performTextReplacement
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.test.performScrollToKey
import androidx.compose.ui.test.performScrollToNode
import androidx.compose.ui.test.click
import androidx.compose.ui.test.captureToImage
import androidx.compose.ui.graphics.toPixelMap
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.unit.dp
import androidx.core.content.IntentCompat
import androidx.core.graphics.Insets
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.lifecycle.Lifecycle
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.core.AppLanguage
import com.plhery.peekdeliverytracker.core.AuthUser
import com.plhery.peekdeliverytracker.core.AuthenticationState
import com.plhery.peekdeliverytracker.core.CarrierCatalog
import com.plhery.peekdeliverytracker.core.DeliveryAnalytics
import com.plhery.peekdeliverytracker.core.DeviceOrders
import com.plhery.peekdeliverytracker.core.Localizer
import com.plhery.peekdeliverytracker.core.NotificationAuthorizationStatus
import com.plhery.peekdeliverytracker.core.NotificationPreset
import com.plhery.peekdeliverytracker.core.SwipeAction
import com.plhery.peekdeliverytracker.core.TrackingLocation
import com.plhery.peekdeliverytracker.core.api.DeliveryPostcode
import com.plhery.peekdeliverytracker.core.api.NotificationPreferences
import com.plhery.peekdeliverytracker.core.api.ParcelAlertPreset
import com.plhery.peekdeliverytracker.core.api.ParcelOrder
import com.plhery.peekdeliverytracker.platform.AppNotifications
import com.plhery.peekdeliverytracker.platform.PlayListing
import com.plhery.peekdeliverytracker.platform.Store
import com.plhery.peekdeliverytracker.ui.PHONE
import com.plhery.peekdeliverytracker.ui.RootHost
import com.plhery.peekdeliverytracker.ui.Recreation
import com.plhery.peekdeliverytracker.ui.arrival.UnlockReason
import com.plhery.peekdeliverytracker.ui.deliveries.ACCOUNT_BUTTON
import com.plhery.peekdeliverytracker.ui.deliveries.ANNOUNCEMENT
import com.plhery.peekdeliverytracker.ui.deliveries.DEVICE_ACCOUNT_ROW
import com.plhery.peekdeliverytracker.ui.deliveries.DeliveriesState
import com.plhery.peekdeliverytracker.ui.deliveries.DemoCards
import com.plhery.peekdeliverytracker.ui.deliveries.FakeDeliveries
import com.plhery.peekdeliverytracker.ui.deliveries.LocalDeliveriesState
import com.plhery.peekdeliverytracker.ui.deliveries.PARCEL_LIST
import com.plhery.peekdeliverytracker.ui.deliveries.cardNamed
import com.plhery.peekdeliverytracker.ui.deliveries.waitsForMaps
import com.plhery.peekdeliverytracker.ui.theme.AppAppearance
import com.plhery.peekdeliverytracker.ui.theme.AppearanceStore
import com.plhery.peekdeliverytracker.ui.theme.appearanceSetting
import com.plhery.peekdeliverytracker.ui.theme.SensoryFeedback
import com.plhery.peekdeliverytracker.ui.theme.hapticFeedbackConstant
import java.io.IOException
import java.util.UUID
import kotlinx.coroutines.CompletableDeferred
import org.junit.After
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

/**
 * Settings (C-S35 to C-S45, A-S19): opened from the account button for an account, a guest and the demo, each row's
 * action, the appearance and the language, the data page's actions with their alerts, one at a time and closing as the
 * iPhone's do, the error under the data, Close and the back while it waits, the pages pushed and the back, Delivery
 * updates' presets, switch and email, for an account and for a guest, and the guest's offer of an account in the list.
 */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = PHONE)
class SettingsTest {
    @get:Rule
    val compose = createAndroidComposeRule<ComponentActivity>()

    private lateinit var source: FakeDeliveries
    private lateinit var deliveries: DeliveriesState
    private lateinit var window: View
    private val localizer = Localizer(AppLanguage.En, variant = "android")
    private val reader = AuthenticationState.SignedIn(AuthUser(UUID(0, 7), email = "reader@example.com"))

    @After
    fun forgetAppearance() {
        AppearanceStore.of(compose.activity).set(AppAppearance.DEFAULT)
        PlayListing.listed = Store.rates
        shadowOf(compose.activity.application).checkActivities(false)
    }

    private fun show(
        session: AuthenticationState = reader,
        view: View? = null,
        recreation: Recreation? = null,
        prepare: FakeDeliveries.() -> Unit = {},
    ) {
        source = FakeDeliveries(DemoCards.parcels(), session).apply(prepare)
        compose.waitsForMaps()
        val setContent: (@Composable () -> Unit) -> Unit = recreation?.let { it::setContent } ?: compose::setContent
        setContent {
            window = LocalView.current
            val root: @Composable () -> Unit = {
                CompositionLocalProvider(LocalDeliveriesState provides { deliveries = it }) {
                    // The window's theme follows the setting, as MainActivity's does.
                    RootHost(state = session, dark = appearanceSetting().isDark(systemDark = false), source = source)
                }
            }
            if (view != null) CompositionLocalProvider(LocalView provides view, content = root) else root()
        }
        settle()
    }

    private fun settle() {
        compose.mainClock.advanceTimeBy(1_000)
        compose.waitForIdle()
    }

    private fun text(key: String, variables: Map<String, Any> = emptyMap()) = localizer.text(key, variables)

    private fun node(tag: String): SemanticsNodeInteraction = compose.onNodeWithTag(tag)

    /** What TalkBack was last told, while it is news. */
    private fun announced(): String? = compose.onNodeWithTag(ANNOUNCEMENT).fetchSemanticsNode()
        .config.getOrNull(SemanticsProperties.ContentDescription)?.firstOrNull()?.ifEmpty { null }

    /** Read out by TalkBack as it comes. */
    private val spoken = SemanticsMatcher.expectValue(SemanticsProperties.LiveRegion, LiveRegionMode.Polite)

    private fun exists(tag: String) = compose.onAllNodes(hasTestTag(tag)).fetchSemanticsNodes().isNotEmpty()

    private fun shows(text: String) = compose.onAllNodes(hasText(text)).fetchSemanticsNodes().isNotEmpty()

    private fun tap(tag: String) {
        node(tag).performScrollTo().performClick()
        settle()
    }

    /** A bar's button, which stays where it is as the page scrolls. */
    private fun press(tag: String) {
        node(tag).performClick()
        settle()
    }

    /** The switch at a row's end, as only the switch takes a tap in a Form's toggle row. */
    private fun flip(tag: String) {
        node(tag).performScrollTo().performTouchInput { click(Offset(width - 40.dp.toPx(), height / 2f)) }
        settle()
    }

    private fun open() {
        compose.runOnUiThread { deliveries.account() }
        settle()
    }

    private fun back() {
        compose.runOnUiThread { compose.activity.onBackPressedDispatcher.onBackPressed() }
        settle()
    }

    /** How light Settings' ground is, at its leading margin halfway down. */
    private fun shade(): Float {
        val pixels = node(SETTINGS_SHEET).captureToImage().toPixelMap()
        val color = pixels[3, pixels.height / 2]
        return (color.red + color.green + color.blue) / 3
    }

    /** The keyboard `height` points tall, as the window's insets tell it. */
    private fun keyboard(height: Int) {
        compose.runOnUiThread {
            val px = (height * window.resources.displayMetrics.density).toInt()
            val insets = WindowInsetsCompat.Builder()
                .setInsets(WindowInsetsCompat.Type.ime(), Insets.of(0, 0, 0, px))
                .setVisible(WindowInsetsCompat.Type.ime(), true)
                .build()
            ViewCompat.dispatchApplyWindowInsets(window, insets)
        }
        settle()
    }

    private fun started(): Intent? = shadowOf(compose.activity).nextStartedActivity

    /**
     * A browser installed and the phone's default, as `CustomTabsClient.getPackageName` finds one: it opens web
     * addresses and offers Custom Tabs.
     */
    private fun browser() {
        val packages = shadowOf(compose.activity.packageManager)
        val page = ComponentName(BROWSER, "$BROWSER.Page")
        packages.addActivityIfNotPresent(page)
        packages.addIntentFilterForActivity(
            page,
            IntentFilter(Intent.ACTION_VIEW).apply {
                addCategory(Intent.CATEGORY_DEFAULT)
                addCategory(Intent.CATEGORY_BROWSABLE)
                addDataScheme("http")
                addDataScheme("https")
            },
        )
        val tabs = ComponentName(BROWSER, "$BROWSER.Tabs")
        packages.addServiceIfNotPresent(tabs)
        packages.addIntentFilterForService(tabs, IntentFilter(CustomTabsService.ACTION_CUSTOM_TABS_CONNECTION))
    }

    /** Whether `intent` opens a Custom Tab of the made-up browser rather than leaving for a browser. */
    /** The Play Store app installed: it opens `market://` addresses. */
    private fun store() {
        val packages = shadowOf(compose.activity.packageManager)
        val page = ComponentName(PlayListing.STORE_PACKAGE, "${PlayListing.STORE_PACKAGE}.Page")
        packages.addActivityIfNotPresent(page)
        packages.addIntentFilterForActivity(
            page,
            IntentFilter(Intent.ACTION_VIEW).apply {
                addCategory(Intent.CATEGORY_DEFAULT)
                addDataScheme("market")
            },
        )
    }

    private fun customTab(intent: Intent): Boolean = intent.hasExtra(CustomTabsIntent.EXTRA_SESSION) && intent.`package` == BROWSER

    /** A key pressed and let go on a hardware keyboard, with `meta` held, through the window as the system sends it. */
    private fun press(key: Int, meta: Int) {
        val window = compose.activity.window.decorView.parent
        val deliver = window.javaClass.getMethod("dispatchKeyFromIme", KeyEvent::class.java)
        compose.runOnUiThread {
            deliver.invoke(window, KeyEvent(0, 0, KeyEvent.ACTION_DOWN, key, 0, meta))
            deliver.invoke(window, KeyEvent(0, 0, KeyEvent.ACTION_UP, key, 0, meta))
        }
        settle()
    }

    @Test
    fun theAccountButtonOpensSettingsForTheAccountAndCloseClosesIt() {
        show()
        node(ACCOUNT_BUTTON).performClick()
        settle()
        assertTrue(deliveries.showingAccount)
        assertEquals("account", source.views.last())
        assertTrue(exists(SETTINGS_SHEET))
        assertTrue(shows("reader@example.com"))
        assertTrue(shows(text("account.signedIn")))
        assertFalse(exists(SETTINGS_SIGN_IN))
        // Delivery updates for an account, off while the device has no push.
        assertTrue(shows(text("settings.off")))
        assertTrue(source.accountCalls.containsAll(listOf("refreshNotificationState", "loadNotificationPreferences")))
        assertTrue(shows(text("settings.version", mapOf("version" to "1.0"))))
        // The groups' titles are read as one heading each.
        val group = compose.onNode(hasText(text("settings.preferences").uppercase())).fetchSemanticsNode().config
        assertTrue(SemanticsProperties.Heading in group)
        press(SETTINGS_CLOSE)
        assertFalse(deliveries.showingAccount)
        assertFalse(exists(SETTINGS_SHEET))
        assertEquals("deliveries", source.views.last())
    }

    /**
     * The account button is one button read "native.account" alone, as VoiceOver reads `AccountToolbarButton`'s label:
     * the initial drawn on it is not read with it, and its click still opens Settings.
     */
    @Test
    fun theAccountButtonIsReadByItsNameAloneWithoutTheInitialOnIt() {
        show()
        compose.onNode(hasText("R") and hasAnyAncestor(hasTestTag(ACCOUNT_BUTTON)), useUnmergedTree = true).assertExists()
        val account = node(ACCOUNT_BUTTON).fetchSemanticsNode()
        assertEquals(listOf(text("native.account")), account.config.getOrNull(SemanticsProperties.ContentDescription))
        assertEquals(Role.Button, account.config.getOrNull(SemanticsProperties.Role))
        assertNull("The initial is read with the account button", account.config.getOrNull(SemanticsProperties.Text))
        node(ACCOUNT_BUTTON).performSemanticsAction(SemanticsActions.OnClick)
        settle()
        assertTrue(deliveries.showingAccount)
    }

    @Test
    fun theListsKeysDontReachTheListBehindSettings() {
        val ctrl = KeyEvent.META_CTRL_ON or KeyEvent.META_CTRL_LEFT_ON
        show()
        open()
        // `keyboardFree`: Settings over the list keeps its keys from it.
        press(KeyEvent.KEYCODE_F, ctrl)
        assertFalse(deliveries.showingSearch)
        press(KeyEvent.KEYCODE_N, ctrl)
        assertNull(deliveries.addition)
        assertTrue(deliveries.showingAccount)
        press(SETTINGS_CLOSE)
        press(KeyEvent.KEYCODE_F, ctrl)
        assertTrue(deliveries.showingSearch)
    }

    @Test
    fun aGuestWithParcelsIsOfferedAnAccountInTheListAndInSettings() {
        show(AuthenticationState.Welcome) { isGuest = true }
        node(PARCEL_LIST).performScrollToKey("deviceAccount")
        settle()
        node(DEVICE_ACCOUNT_ROW).assert(hasText(text("link.account.title"))).performClick()
        settle()
        assertEquals("Asked over the list", UnlockReason.Account, source.unlock.reason)
        assertEquals(0, source.signIns)
        compose.runOnUiThread { source.unlock.close() }
        settle()

        open()
        assertTrue(exists(SETTINGS_DELIVERY_UPDATES))
        assertFalse(exists(SETTINGS_ACCOUNT))
        tap(SETTINGS_ACCOUNT_DATA)
        assertTrue(shows(text("peek.onThisDevice")))
        assertTrue(shows(text("native.guest.kept")))
        assertTrue(exists(SETTINGS_FORGET_ALL))
        assertFalse(exists(SETTINGS_SIGN_OUT))
        back()
        tap(SETTINGS_SIGN_IN)
        assertEquals("Asked over Settings, which stays", UnlockReason.Account, source.unlock.reason)
        assertEquals(0, source.signIns)
        assertTrue(deliveries.showingAccount)
    }

    @Test
    fun aGuestWithoutParcelsHasNothingToForgetAndNoOfferInTheList() {
        show(AuthenticationState.Welcome) {
            isGuest = true
            parcels.value = emptyList()
        }
        assertFalse(exists(DEVICE_ACCOUNT_ROW))
        open()
        assertTrue(exists(SETTINGS_SIGN_IN))
        tap(SETTINGS_ACCOUNT_DATA)
        assertFalse(exists(SETTINGS_FORGET_ALL))
        assertTrue(exists(SETTINGS_EXPORT))
    }

    @Test
    fun aGuestWhoseOnlyParcelsAreStillToBeReadAgainCanForgetThemAndHearsHowMany() {
        // Two parcels kept by their key alone, their saved copy lost: listed nowhere, still this phone's to forget.
        show(AuthenticationState.Welcome) {
            isGuest = true
            parcels.value = emptyList()
            unlistedDeviceParcels.value = 2
        }
        open()
        tap(SETTINGS_ACCOUNT_DATA)
        tap(SETTINGS_FORGET_ALL)
        assertTrue(shows(text("door.recents.forget.many", mapOf("count" to 2))))
        tap(SETTINGS_ALERT_ACTION)
        assertTrue("forgetDeviceParcels" in source.accountCalls)
        assertFalse(exists(SETTINGS_FORGET_ALL))
    }

    @Test
    fun aGuestWhoKeepsOnlyOrdersCanForgetThemAndHearsHowMany() {
        // Orders still waiting for a number, and no parcel: this phone's to forget, as the web's list forgets them.
        show(AuthenticationState.Welcome) {
            isGuest = true
            parcels.value = emptyList()
            DeviceOrders(deviceOrderDefaults).save(
                listOf(
                    ParcelOrder(UUID(0, 1), "Rain jacket", createdAt = "2026-12-03T08:00:00Z"),
                    ParcelOrder(UUID(0, 2), "Tent", createdAt = "2026-12-04T08:00:00Z"),
                ),
            )
        }
        open()
        tap(SETTINGS_ACCOUNT_DATA)
        tap(SETTINGS_FORGET_ALL)
        assertTrue(shows(text("door.recents.forget.many", mapOf("count" to 2))))
        tap(SETTINGS_ALERT_ACTION)
        assertTrue("forgetDeviceParcels" in source.accountCalls)
        assertFalse(exists(SETTINGS_FORGET_ALL))
    }

    @Test
    fun forgetAllCountsTheListedParcelsWithThoseStillToBeReadAgain() {
        show(AuthenticationState.Welcome) {
            isGuest = true
            unlistedDeviceParcels.value = 1
        }
        val count = source.parcels.value.size + 1
        open()
        tap(SETTINGS_ACCOUNT_DATA)
        tap(SETTINGS_FORGET_ALL)
        assertTrue(shows(text("door.recents.forget.many", mapOf("count" to count))))
    }

    @Test
    fun forgetAllAsksWithTheCountAndLeavesTheSheetOpen() {
        show(AuthenticationState.Welcome) { isGuest = true }
        val count = source.parcels.value.size
        open()
        tap(SETTINGS_ACCOUNT_DATA)
        tap(SETTINGS_FORGET_ALL)
        assertTrue(shows(text("door.recents.forget.many", mapOf("count" to count))))
        tap(SETTINGS_ALERT_CANCEL)
        assertFalse(exists(SETTINGS_ALERT))
        assertEquals(emptyList<String>(), source.accountCalls.filter { it == "forgetDeviceParcels" })
        tap(SETTINGS_FORGET_ALL)
        tap(SETTINGS_ALERT_ACTION)
        assertTrue("forgetDeviceParcels" in source.accountCalls)
        assertTrue(deliveries.showingAccount)
        assertFalse(exists(SETTINGS_FORGET_ALL))
    }

    @Test
    fun theDemoResetsWithItsAlertAndExitsClosingTheSheet() {
        show(AuthenticationState.Demo)
        open()
        assertTrue(shows(text("app.demo")))
        assertFalse(shows(text("account.signedIn")))
        tap(SETTINGS_ACCOUNT_DATA)
        assertTrue(shows(text("settings.demoData")))
        tap(SETTINGS_RESET_DEMO)
        assertTrue(shows(text("native.resetDemoQuestion")))
        assertTrue(shows(text("native.resetDemoDescription")))
        tap(SETTINGS_ALERT_ACTION)
        assertTrue("resetDemoData" in source.accountCalls)
        assertFalse(deliveries.showingAccount)

        open()
        tap(SETTINGS_ACCOUNT_DATA)
        tap(SETTINGS_EXIT_DEMO)
        assertEquals(1, source.welcomes)
        assertFalse(deliveries.showingAccount)
    }

    /** The switch's state, as TalkBack reads it. */
    private fun toggled(tag: String): ToggleableState? =
        node(tag).fetchSemanticsNode().config.getOrNull(SemanticsProperties.ToggleableState)

    /**
     * The deliveries' group holds the account's updates and no switch for the widget, which a reader removes from the
     * home screen instead: the new-update dot's and Peek AI's are Settings' only switches.
     */
    @Test
    fun theDeliveriesHaveNoWidgetSwitch() {
        show(AuthenticationState.Demo)
        open()
        assertTrue(shows(text("native.deliveries").uppercase()))
        assertTrue(exists(SETTINGS_DELIVERY_UPDATES))
        assertFalse(exists("$SETTINGS_SHEET.widgets"))
        val switches = compose.onAllNodes(SemanticsMatcher.expectValue(SemanticsProperties.Role, Role.Switch)).fetchSemanticsNodes()
        assertEquals(listOf(SETTINGS_MARK_NEW_UPDATES, SETTINGS_PEEK_AI), switches.map { it.config[SemanticsProperties.TestTag] })
    }

    /**
     * A guest's Delivery updates are the phone's: the row says Off until notifications are on, then the preset chosen
     * for every parcel on it. The page has the status, the switch and the three presets, Important until one is saved,
     * with the word that they reach every parcel; Save keeps the choice on the phone. No account is read, no welcome
     * goes out, and there is no delivery email.
     */
    @Test
    fun aGuestsDeliveryUpdatesChooseThePresetOfEveryParcelOnThisPhone() {
        show(AuthenticationState.Welcome) {
            isGuest = true
            welcomeSent = false
        }
        open()
        assertTrue(shows(text("native.deliveries").uppercase()))
        assertTrue(shows(text("settings.off")))
        tap(SETTINGS_DELIVERY_UPDATES)
        assertTrue(shows(text("notifications.state.prompt")))
        assertTrue(exists(SETTINGS_DEVICE_SWITCH))
        assertFalse(exists(SETTINGS_OPEN_SETTINGS))
        for (preset in NotificationPreset.entries) assertTrue(exists(presetTag(preset)))
        assertEquals(true, node(presetTag(NotificationPreset.Important)).fetchSemanticsNode().config.getOrNull(SemanticsProperties.Selected))
        assertTrue(exists(SETTINGS_EVERY_PARCEL))
        assertTrue(shows(text("alerts.all.body")))
        assertTrue(shows(text("notifications.schedule")))
        assertFalse(exists(SETTINGS_DELIVERY_EMAIL))
        // The delivery email, a sign-in away.
        assertTrue(exists(SETTINGS_DELIVERY_EMAIL_SIGN_IN))
        assertTrue(shows(text("alerts.email.title")))
        assertFalse("loadNotificationPreferences" in source.accountCalls)

        tap(presetTag(NotificationPreset.DeliveryDay))
        tap(SETTINGS_SAVE)
        assertEquals(ParcelAlertPreset.Delivery, source.deviceAlertPreset.value)
        assertTrue(source.savedPreferences.isEmpty())
        assertEquals(text("notifications.saved"), node(SETTINGS_NOTICE).fetchSemanticsNode().config.getOrNull(SemanticsProperties.Text)?.joinToString())
        node(SETTINGS_NOTICE).assert(spoken)

        flip(SETTINGS_DEVICE_SWITCH)
        assertTrue("enableNotifications" in source.accountCalls)
        assertTrue(shows(text("notifications.state.enabled")))
        assertFalse(shows(text("notifications.error.welcome")))
        press(SETTINGS_BACK)
        assertTrue(shows(text(NotificationPreset.DeliveryDay.titleKey)))
    }

    /** Without a service to send them, a guest's parcels have no notifications, and Settings no row for them. */
    @Test
    fun aGuestOfABuildWithoutAServerHasNoNotificationsRow() {
        show(AuthenticationState.Welcome) {
            isGuest = true
            tracksWithoutAccount = false
        }
        open()
        assertTrue(exists(SETTINGS_ACCOUNT_DATA))
        assertFalse(exists(SETTINGS_DELIVERY_UPDATES))
    }

    /** Refused for good, a guest's page sends them to Android's settings in place of the switch. */
    @Test
    fun aGuestWhoRefusedNotificationsIsSentToAndroidsSettings() {
        show(AuthenticationState.Welcome) {
            isGuest = true
            notificationStatus.value = NotificationAuthorizationStatus.Denied
        }
        open()
        tap(SETTINGS_DELIVERY_UPDATES)
        assertTrue(shows(text("notifications.state.blocked")))
        assertTrue(exists(SETTINGS_OPEN_SETTINGS))
        assertFalse(exists(SETTINGS_DEVICE_SWITCH))
        for (preset in NotificationPreset.entries) assertTrue(exists(presetTag(preset)))
    }

    /** A guest on a phone without pushes has nothing to set, nor a forwarding address: no deliveries' group at all. */
    @Test
    fun aGuestOnAPhoneWithoutPushHasNoDeliveriesGroup() {
        show(AuthenticationState.Welcome) {
            isGuest = true
            pushAvailable = false
        }
        open()
        assertFalse(shows(text("native.deliveries").uppercase()))
        assertFalse(exists(SETTINGS_DELIVERY_UPDATES))
        assertTrue(shows(text("settings.preferences").uppercase()))
    }

    /**
     * Signed out, a guest has "Dot on updated parcels" (#72) too, here switched on: turned off, a parcel with news loses its dot in
     * the list; turned on again from TalkBack, it has it back.
     */
    @Test
    fun aGuestsMarkNewUpdatesSwitchTakesTheDotsAwayAndBack() {
        val gift = DemoCards.parcel("Birthday gift").id
        show(AuthenticationState.Welcome) {
            isGuest = true
            parcels.value = parcels.value.map {
                if (it.id == gift) it.copy(newsAt = "2026-10-29T05:00:00Z", seenAt = "2026-10-28T05:00:00Z") else it
            }
        }
        val card = cardNamed("Birthday gift") and hasAnyAncestor(hasTestTag(PARCEL_LIST))
        fun marked(): Boolean {
            node(PARCEL_LIST).performScrollToNode(card)
            val said = compose.onNode(card).fetchSemanticsNode().config[SemanticsProperties.ContentDescription].joinToString()
            return said.startsWith("${text("parcel.newUpdate")}. ")
        }
        assertTrue(marked())
        open()
        node(SETTINGS_MARK_NEW_UPDATES).assert(hasText(text("settings.markNewUpdates"))).assert(hasText(text("settings.markNewUpdatesHint")))
        assertEquals(ToggleableState.On, toggled(SETTINGS_MARK_NEW_UPDATES))
        flip(SETTINGS_MARK_NEW_UPDATES)
        assertFalse(source.markNewUpdates.value)
        assertEquals(ToggleableState.Off, toggled(SETTINGS_MARK_NEW_UPDATES))
        press(SETTINGS_CLOSE)
        assertFalse(marked())

        open()
        node(SETTINGS_MARK_NEW_UPDATES).performScrollTo().performSemanticsAction(SemanticsActions.OnClick)
        settle()
        assertTrue(source.markNewUpdates.value)
        assertEquals(ToggleableState.On, toggled(SETTINGS_MARK_NEW_UPDATES))
        press(SETTINGS_CLOSE)
        assertTrue(marked())
    }

    /**
     * A guest's Peek AI switch, under the dot's: on by default, turned off it takes Peek AI's words off Birthday gift's
     * card and counts `peek-ai-off`; turned on again from TalkBack, it has them back and counts `peek-ai-on`.
     */
    @Test
    fun aGuestsPeekAiSwitchTakesItsWordsAwayAndBack() {
        show(AuthenticationState.Welcome) { isGuest = true }
        val card = cardNamed("Birthday gift") and hasAnyAncestor(hasTestTag(PARCEL_LIST))
        fun says(): Boolean {
            node(PARCEL_LIST).performScrollToNode(card)
            val said = compose.onNode(card).fetchSemanticsNode().config[SemanticsProperties.ContentDescription].joinToString()
            return said.contains(text("peekAi.says").substringBefore("{{"))
        }
        assertTrue(says())
        open()
        node(SETTINGS_PEEK_AI).assert(hasText(text("peekAi.name"))).assert(hasText(text("settings.peekAiHint")))
        assertEquals(ToggleableState.On, toggled(SETTINGS_PEEK_AI))
        flip(SETTINGS_PEEK_AI)
        assertFalse(source.showPeekAi.value)
        assertEquals("peek-ai-off", source.actions.last())
        assertEquals(ToggleableState.Off, toggled(SETTINGS_PEEK_AI))
        press(SETTINGS_CLOSE)
        assertFalse(says())

        open()
        node(SETTINGS_PEEK_AI).performScrollTo().performSemanticsAction(SemanticsActions.OnClick)
        settle()
        assertTrue(source.showPeekAi.value)
        assertEquals("peek-ai-on", source.actions.last())
        press(SETTINGS_CLOSE)
        assertTrue(says())
    }

    /** An account's preferences as read, with `postcode` saved in Settings. */
    private fun FakeDeliveries.preferences(postcode: DeliveryPostcode? = null) {
        notificationPreferences.value = NotificationPreferences(
            enabledStages = NotificationPreset.Important.stages, timezone = "Europe/Zurich", deliveryPostcode = postcode,
        )
    }

    private fun fieldText(tag: String): String =
        node(tag).fetchSemanticsNode().config.getOrNull(SemanticsProperties.EditableText)?.text.orEmpty()

    /**
     * An account's Delivery postcode, after Peek AI, counted as it shows: Save shows once a postcode is typed beside a
     * country; one of the wrong shape asks for one like the country's example and is not sent; one with a postcode's
     * shape is saved in capitals, counted and confirmed, and the ✕ that forgets it takes Save's place; it clears it,
     * counted too. A failed save says so, and what was saved stays.
     */
    @Test
    fun anAccountSavesAndForgetsItsDeliveryPostcode() {
        show { preferences() }
        open()
        assertTrue(source.actions.contains("delivery-postcode-shown"))
        node(SETTINGS_DELIVERY_POSTCODE).performScrollTo()
        assertTrue(shows(text("settings.deliveryPostcode")))
        assertTrue(shows(text("settings.deliveryPostcodeHint")))
        assertFalse(exists(SETTINGS_DELIVERY_POSTCODE_FORGET))
        assertFalse(exists(SETTINGS_DELIVERY_POSTCODE_SAVE))

        node(SETTINGS_DELIVERY_POSTCODE_COUNTRY).performScrollTo().performClick()
        settle()
        node(deliveryPostcodeCountryTag("CH")).performScrollTo().performClick()
        settle()
        node(SETTINGS_DELIVERY_POSTCODE_FIELD).performTextReplacement("80")
        settle()
        tap(SETTINGS_DELIVERY_POSTCODE_SAVE)
        assertTrue(shows(text("settings.deliveryPostcodeInvalid", mapOf("example" to CarrierCatalog.postcodeExamples.getValue("CH")))))
        assertTrue(source.savedDeliveryPostcodes.isEmpty())

        node(SETTINGS_DELIVERY_POSTCODE_FIELD).performTextReplacement("8001")
        settle()
        assertFalse(shows(text("settings.deliveryPostcodeInvalid", mapOf("example" to CarrierCatalog.postcodeExamples.getValue("CH")))))
        tap(SETTINGS_DELIVERY_POSTCODE_SAVE)
        assertEquals(listOf(DeliveryPostcode("8001", "CH")), source.savedDeliveryPostcodes)
        assertEquals("delivery-postcode-save", source.actions.last())
        assertEquals(DeliveryPostcode("8001", "CH"), source.notificationPreferences.value?.deliveryPostcode)
        assertTrue(shows(text("settings.deliveryPostcodeSaved")))
        assertEquals("8001", fieldText(SETTINGS_DELIVERY_POSTCODE_FIELD))
        // Nothing new to save.
        assertFalse(exists(SETTINGS_DELIVERY_POSTCODE_SAVE))

        tap(SETTINGS_DELIVERY_POSTCODE_FORGET)
        assertEquals(null, source.savedDeliveryPostcodes.last())
        assertEquals("delivery-postcode-clear", source.actions.last())
        assertNull(source.notificationPreferences.value?.deliveryPostcode)
        assertFalse(exists(SETTINGS_DELIVERY_POSTCODE_FORGET))
        assertEquals("", fieldText(SETTINGS_DELIVERY_POSTCODE_FIELD))

        source.accountFailure = IOException("offline")
        node(SETTINGS_DELIVERY_POSTCODE_FIELD).performTextReplacement("8004")
        settle()
        tap(SETTINGS_DELIVERY_POSTCODE_SAVE)
        assertTrue(shows(text("notifications.error.save")))
        assertNull(source.notificationPreferences.value?.deliveryPostcode)
    }

    /** A saved postcode starts the row on its country and itself, typed in capitals over it; the demo has no row. */
    @Test
    fun theRowStartsOnTheSavedPostcode() {
        show { preferences(DeliveryPostcode("75001", "FR")) }
        open()
        node(SETTINGS_DELIVERY_POSTCODE).performScrollTo()
        assertEquals("75001", fieldText(SETTINGS_DELIVERY_POSTCODE_FIELD))
        val country = node(SETTINGS_DELIVERY_POSTCODE_COUNTRY).fetchSemanticsNode().config.getOrNull(SemanticsProperties.StateDescription)
        assertEquals(TrackingLocation.countryName("FR", AppLanguage.En), country)
        assertFalse(exists(SETTINGS_DELIVERY_POSTCODE_SAVE))
        node(SETTINGS_DELIVERY_POSTCODE_FORGET).assertIsEnabled()
        node(SETTINGS_DELIVERY_POSTCODE_FIELD).performTextReplacement("sw1a 1aa")
        settle()
        assertEquals("SW1A 1AA", fieldText(SETTINGS_DELIVERY_POSTCODE_FIELD))
        node(SETTINGS_DELIVERY_POSTCODE_SAVE).assertIsEnabled()
        assertFalse(exists(SETTINGS_DELIVERY_POSTCODE_FORGET))
    }

    /**
     * A guest's Delivery postcode is the one this phone keeps, never an account's: the row shows it, counted as an
     * account's, and a save and a forget keep it on the phone, counted too.
     */
    @Test
    fun aGuestKeepsItsDeliveryPostcodeOnThePhone() {
        show(AuthenticationState.Welcome) {
            isGuest = true
            preferences(DeliveryPostcode("75001", "FR"))
            devicePostcode = DeliveryPostcode("8001", "CH")
        }
        open()
        assertTrue(source.actions.contains("delivery-postcode-shown"))
        node(SETTINGS_DELIVERY_POSTCODE).performScrollTo()
        assertEquals("8001", fieldText(SETTINGS_DELIVERY_POSTCODE_FIELD))

        node(SETTINGS_DELIVERY_POSTCODE_FIELD).performTextReplacement("8004")
        settle()
        tap(SETTINGS_DELIVERY_POSTCODE_SAVE)
        assertEquals(DeliveryPostcode("8004", "CH"), source.devicePostcode)
        assertEquals("delivery-postcode-save", source.actions.last())
        assertEquals(DeliveryPostcode("75001", "FR"), source.notificationPreferences.value?.deliveryPostcode)

        tap(SETTINGS_DELIVERY_POSTCODE_FORGET)
        assertNull(source.devicePostcode)
        assertEquals("delivery-postcode-clear", source.actions.last())
    }

    @Test
    fun theDemoHasNoDeliveryPostcode() {
        show(AuthenticationState.Demo) { preferences(DeliveryPostcode("75001", "FR")) }
        open()
        assertFalse(exists(SETTINGS_DELIVERY_POSTCODE))
    }

    /** No Usage statistics row, for an account, a guest or the demo: the new-update dot's and Peek AI's are the page's only switches. */
    @Test
    fun anAccountHasNoUsageStatisticsSwitch() {
        show()
        theDotAndPeekAiAreTheOnlySwitches()
    }

    @Test
    fun aGuestHasNoUsageStatisticsSwitch() {
        show(AuthenticationState.Welcome) { isGuest = true }
        theDotAndPeekAiAreTheOnlySwitches()
    }

    @Test
    fun theDemoHasNoUsageStatisticsSwitch() {
        show(AuthenticationState.Demo)
        theDotAndPeekAiAreTheOnlySwitches()
    }

    /** On a server that says it has no model, Peek AI's row is gone and the dot's is the page's only switch. */
    @Test
    fun aServerWithNoModelHasNoPeekAiSwitch() {
        show { offersPeekAi = false }
        open()
        val switches = compose.onAllNodes(SemanticsMatcher.expectValue(SemanticsProperties.Role, Role.Switch)).fetchSemanticsNodes()
        assertEquals(listOf(SETTINGS_MARK_NEW_UPDATES), switches.map { it.config[SemanticsProperties.TestTag] })
        assertFalse(exists(SETTINGS_PEEK_AI))
    }

    private fun theDotAndPeekAiAreTheOnlySwitches() {
        open()
        val switches = compose.onAllNodes(SemanticsMatcher.expectValue(SemanticsProperties.Role, Role.Switch)).fetchSemanticsNodes()
        assertEquals(listOf(SETTINGS_MARK_NEW_UPDATES, SETTINGS_PEEK_AI), switches.map { it.config[SemanticsProperties.TestTag] })
    }

    @Test
    fun signingOutClosesTheSheet() {
        show()
        open()
        tap(SETTINGS_ACCOUNT_DATA)
        assertTrue(shows("reader@example.com"))
        tap(SETTINGS_SIGN_OUT)
        assertEquals(listOf("signOut"), source.accountCalls.filter { it == "signOut" })
        assertFalse(deliveries.showingAccount)
    }

    @Test
    fun deletingWaitsForTheAddressTypedThenClosesTheSheet() {
        show()
        open()
        tap(SETTINGS_ACCOUNT_DATA)
        tap(SETTINGS_DELETE)
        assertTrue(shows(text("account.deleteQuestion")))
        assertTrue(shows(text("account.deleteDescription")))
        node(SETTINGS_ALERT_ACTION).assertIsNotEnabled()
        node(SETTINGS_ALERT_FIELD).performTextReplacement("reader@example")
        settle()
        node(SETTINGS_ALERT_ACTION).assertIsNotEnabled()
        // As `cleaned` compares them: without the spaces around it, whatever its case.
        node(SETTINGS_ALERT_FIELD).performTextReplacement("  Reader@Example.com ")
        settle()
        node(SETTINGS_ALERT_ACTION).assertIsEnabled()
        tap(SETTINGS_ALERT_ACTION)
        assertTrue("deleteAccount:  Reader@Example.com " in source.accountCalls)
        assertFalse(exists(SETTINGS_ALERT))
        assertFalse(deliveries.showingAccount)
    }

    @Test
    fun oneRunAtATimeWithCloseAndTheBackOffThenTheErrorUnderTheData() {
        show { accountWork = CompletableDeferred() }
        open()
        tap(SETTINGS_ACCOUNT_DATA)
        tap(SETTINGS_EXPORT)
        tap(SETTINGS_EXPORT)
        assertEquals(1, source.accountCalls.count { it == "exportAccount" })
        assertTrue(exists(SETTINGS_WORKING))
        node(SETTINGS_BACK).assertIsNotEnabled()
        back()
        assertTrue(exists(SETTINGS_EXPORT))
        assertTrue(deliveries.showingAccount)

        source.accountFailure = IOException("The export failed.")
        compose.runOnUiThread { source.accountWork!!.complete(Unit) }
        settle()
        assertFalse(exists(SETTINGS_WORKING))
        assertEquals("The export failed.", node(SETTINGS_ERROR).fetchSemanticsNode().config.getOrNull(SemanticsProperties.Text)?.joinToString())
        assertNull(started())
        assertTrue(deliveries.showingAccount)
    }

    @Test
    fun theErrorStaysUnderTheDataWhenThePageIsPoppedAndPushedAgain() {
        show {
            accountFailure = IOException("The export failed.")
        }
        open()
        tap(SETTINGS_ACCOUNT_DATA)
        tap(SETTINGS_EXPORT)
        assertTrue(exists(SETTINGS_ERROR))
        node(SETTINGS_ERROR).assert(spoken)
        // AccountView keeps `errorMessage`, not the page pushed over it.
        press(SETTINGS_BACK)
        assertFalse(exists(SETTINGS_ERROR))
        tap(SETTINGS_ACCOUNT_DATA)
        assertEquals("The export failed.", node(SETTINGS_ERROR).fetchSemanticsNode().config.getOrNull(SemanticsProperties.Text)?.joinToString())
        // The next run starts without it.
        source.accountFailure = null
        source.accountWork = CompletableDeferred()
        tap(SETTINGS_EXPORT)
        assertTrue(exists(SETTINGS_WORKING))
        assertFalse(exists(SETTINGS_ERROR))
    }

    @Test
    fun theBackClosesAnAlertAndLeavesTheSheetOpen() {
        show()
        open()
        tap(SETTINGS_ACCOUNT_DATA)
        tap(SETTINGS_DELETE)
        assertTrue(exists(SETTINGS_ALERT))
        back()
        assertFalse(exists(SETTINGS_ALERT))
        assertTrue(deliveries.showingAccount)
        assertTrue(exists(SETTINGS_SIGN_OUT))
        assertEquals(emptyList<String>(), source.accountCalls.filter { it.startsWith("deleteAccount") })
    }

    /** A tablet on its side with the keyboard up, as the device run's: the alert stands in the room above it. */
    @Test
    @Config(qualifiers = "w1280dp-h800dp-land-xhdpi")
    fun onATabletTheDeleteAlertStandsAboveTheKeyboard() {
        show()
        open()
        tap(SETTINGS_ACCOUNT_DATA)
        tap(SETTINGS_DELETE)
        keyboard(376)
        val room = compose.onRoot().getUnclippedBoundsInRoot().bottom - 376.dp
        val cancel = node(SETTINGS_ALERT_CANCEL).getUnclippedBoundsInRoot()
        assertTrue("${cancel.bottom} above $room", cancel.bottom <= room + 0.5.dp)
    }

    @Test
    fun theSheetStaysWhileSigningOutWaitsThenCloses() {
        show { accountWork = CompletableDeferred() }
        open()
        tap(SETTINGS_ACCOUNT_DATA)
        tap(SETTINGS_SIGN_OUT)
        back()
        assertTrue(exists(SETTINGS_WORKING))
        node(SETTINGS_BACK).assertIsNotEnabled()
        assertTrue(deliveries.showingAccount)
        compose.runOnUiThread { source.accountWork!!.complete(Unit) }
        settle()
        assertFalse(deliveries.showingAccount)
    }

    @Test
    fun theExportGoesToTheShareSheetAsAFileTheChosenAppMayRead() {
        show()
        open()
        tap(SETTINGS_ACCOUNT_DATA)
        tap(SETTINGS_EXPORT)
        val chooser = started()
        assertNotNull(chooser)
        assertEquals(Intent.ACTION_CHOOSER, chooser!!.action)
        val send = IntentCompat.getParcelableExtra(chooser, Intent.EXTRA_INTENT, Intent::class.java)!!
        assertEquals(Intent.ACTION_SEND, send.action)
        val uri = IntentCompat.getParcelableExtra(send, Intent.EXTRA_STREAM, Uri::class.java)!!
        assertEquals("content", uri.scheme)
        assertEquals("${compose.activity.packageName}.exports", uri.authority)
        assertTrue(uri.toString().endsWith("peek-export-2026-05-01.json"))
        assertTrue(send.flags and Intent.FLAG_GRANT_READ_URI_PERMISSION != 0)
        // The sheet stays open, as iOS's share sheet stands over it.
        assertTrue(deliveries.showingAccount)
    }

    @Test
    fun theAppearanceIsStoredWithATickAndCounted() {
        val view = FeelingView(compose.activity)
        show(view = view)
        open()
        val dark = node(appearanceTag(AppAppearance.Dark))
        assertEquals(false, dark.fetchSemanticsNode().config.getOrNull(SemanticsProperties.Selected))
        assertEquals(true, node(appearanceTag(AppAppearance.Light)).fetchSemanticsNode().config.getOrNull(SemanticsProperties.Selected))
        val light = shade()
        tap(appearanceTag(AppAppearance.Dark))
        assertTrue("$light then ${shade()}", light > 0.8f && shade() < 0.2f)
        assertEquals(AppAppearance.Dark, AppearanceStore.of(compose.activity).appearance.value)
        assertEquals(true, node(appearanceTag(AppAppearance.Dark)).fetchSemanticsNode().config.getOrNull(SemanticsProperties.Selected))
        assertEquals(listOf(hapticFeedbackConstant(SensoryFeedback.Selection)), view.played)
        assertEquals(listOf("appearance-change"), source.actions.filter { it == "appearance-change" })
    }

    /** A tap on the row's name opens the menu as one on the language it shows does, and a choice there changes the copy. */
    @Test
    fun theLanguageMenuChangesTheCopy() {
        show()
        open()
        assertTrue(shows("Settings"))
        node(SETTINGS_LANGUAGE).performScrollTo().performTouchInput { click(Offset(20.dp.toPx(), height / 2f)) }
        settle()
        tap(settingsLanguageTag(AppLanguage.Fr))
        assertTrue(shows(Localizer(AppLanguage.Fr, variant = "android").text("settings.title")))
        compose.onNodeWithTag(SETTINGS_LANGUAGE_PICKER, useUnmergedTree = true).performClick()
        settle()
        tap(settingsLanguageTag(AppLanguage.De))
        assertTrue(shows(Localizer(AppLanguage.De, variant = "android").text("settings.title")))
        assertTrue(deliveries.showingAccount)
    }

    /**
     * Time format, Distance and Weight start on Automatic, which names what the phone uses, and a choice from their menus
     * takes its place. Closed, each shows its choice in short ("Auto (km)", "mi"); TalkBack and the menu name it in full.
     */
    @Test
    fun theTimeFormatDistanceAndWeightUnitsMenusChooseOverThePhone() {
        show()
        open()
        fun state(tag: String) = node(tag).fetchSemanticsNode().config.getOrNull(SemanticsProperties.StateDescription)
        fun shown(picker: String) = compose.onAllNodes(hasAnyAncestor(hasTestTag(picker)), useUnmergedTree = true).fetchSemanticsNodes()
            .flatMap { it.config.getOrNull(SemanticsProperties.Text).orEmpty() }.joinToString { it.text }
        fun choose(row: String, picker: String, option: String) {
            node(row).performScrollTo()
            compose.onNodeWithTag(picker, useUnmergedTree = true).performClick()
            settle()
            tap(option)
        }
        assertEquals(text("settings.timeFormat"), node(SETTINGS_CLOCK).fetchSemanticsNode().config[SemanticsProperties.ContentDescription].single())
        assertEquals("Automatic (24-hour)", state(SETTINGS_CLOCK))
        assertEquals("Auto (24h)", shown(SETTINGS_CLOCK_PICKER))
        choose(SETTINGS_CLOCK, SETTINGS_CLOCK_PICKER, "$SETTINGS_CLOCK.12")
        assertEquals("12-hour", state(SETTINGS_CLOCK))
        assertEquals("12h", shown(SETTINGS_CLOCK_PICKER))

        assertEquals(text("settings.distanceUnits"), node(SETTINGS_DISTANCE).fetchSemanticsNode().config[SemanticsProperties.ContentDescription].single())
        assertEquals("Automatic (km)", state(SETTINGS_DISTANCE))
        assertEquals("Auto (km)", shown(SETTINGS_DISTANCE_PICKER))
        choose(SETTINGS_DISTANCE, SETTINGS_DISTANCE_PICKER, "$SETTINGS_DISTANCE.mi")
        assertEquals("Miles (mi)", state(SETTINGS_DISTANCE))
        assertEquals("mi", shown(SETTINGS_DISTANCE_PICKER))
        choose(SETTINGS_DISTANCE, SETTINGS_DISTANCE_PICKER, "$SETTINGS_DISTANCE.auto")
        assertEquals("Automatic (km)", state(SETTINGS_DISTANCE))

        assertEquals(text("settings.weightUnits"), node(SETTINGS_WEIGHT).fetchSemanticsNode().config[SemanticsProperties.ContentDescription].single())
        assertEquals("Automatic (kg)", state(SETTINGS_WEIGHT))
        assertEquals("Auto (kg)", shown(SETTINGS_WEIGHT_PICKER))
        choose(SETTINGS_WEIGHT, SETTINGS_WEIGHT_PICKER, "$SETTINGS_WEIGHT.lb")
        assertEquals("Pounds (lb)", state(SETTINGS_WEIGHT))
        assertEquals("lb", shown(SETTINGS_WEIGHT_PICKER))
        assertEquals("Automatic (km)", state(SETTINGS_DISTANCE))
        choose(SETTINGS_WEIGHT, SETTINGS_WEIGHT_PICKER, "$SETTINGS_WEIGHT.auto")
        assertEquals("Automatic (kg)", state(SETTINGS_WEIGHT))
    }

    /**
     * "Swipe left on a card" starts on Archive and is this phone's. Counted as Settings shows it and as a choice changes
     * it; choosing what it already is counts nothing.
     */
    @Test
    fun theSwipeMenuChoosesArchiveOrDeleteOnThisPhoneAndCountsTheChange() {
        show()
        open()
        node(SETTINGS_SWIPE_ACTION).performScrollTo()
        settle()
        assertEquals(1, source.actions.count { it == "swipe-action-shown" })
        assertEquals(text("settings.swipeAction"), node(SETTINGS_SWIPE_ACTION).fetchSemanticsNode().config[SemanticsProperties.ContentDescription].single())
        assertEquals(text("settings.swipeArchive"), node(SETTINGS_SWIPE_ACTION).fetchSemanticsNode().config[SemanticsProperties.StateDescription])

        compose.onNodeWithTag(SETTINGS_SWIPE_ACTION_PICKER, useUnmergedTree = true).performClick()
        settle()
        tap("$SETTINGS_SWIPE_ACTION.delete")
        assertEquals(SwipeAction.Delete, source.swipeAction.value)
        assertEquals(text("settings.swipeDelete"), node(SETTINGS_SWIPE_ACTION).fetchSemanticsNode().config[SemanticsProperties.StateDescription])
        compose.onNodeWithTag(SETTINGS_SWIPE_ACTION_PICKER, useUnmergedTree = true).performClick()
        settle()
        tap("$SETTINGS_SWIPE_ACTION.delete")
        assertEquals(listOf("swipe-action-delete"), source.actions.filter { it.startsWith("swipe-action-") && it != "swipe-action-shown" })
        assertEquals(1, source.actions.count { it == "swipe-action-shown" })
    }

    /** A guest's Settings offer the same menu, counted as an account's is. */
    @Test
    fun aGuestChoosesWhatTheSwipeDoesAsAnAccountDoes() {
        show(AuthenticationState.Welcome) { isGuest = true }
        open()
        node(SETTINGS_SWIPE_ACTION).performScrollTo()
        settle()
        assertEquals(1, source.actions.count { it == "swipe-action-shown" })
        assertEquals(text("settings.swipeArchive"), node(SETTINGS_SWIPE_ACTION).fetchSemanticsNode().config[SemanticsProperties.StateDescription])

        compose.onNodeWithTag(SETTINGS_SWIPE_ACTION_PICKER, useUnmergedTree = true).performClick()
        settle()
        tap("$SETTINGS_SWIPE_ACTION.delete")
        assertEquals(SwipeAction.Delete, source.swipeAction.value)
        assertEquals(listOf("swipe-action-delete"), source.actions.filter { it.startsWith("swipe-action-") && it != "swipe-action-shown" })
    }

    @Test
    fun pagesPushAndTheBackPopsThemBeforeClosingTheSheet() {
        show { signedInWithEmail(choice = false) }
        open()
        tap(SETTINGS_ACCOUNT_DATA)
        assertTrue(exists(SETTINGS_EXPORT))
        // Under the page, Settings is out of TalkBack's reach.
        assertFalse(exists(SETTINGS_DELIVERY_UPDATES))
        back()
        assertFalse(exists(SETTINGS_EXPORT))
        assertTrue(deliveries.showingAccount)
        tap(SETTINGS_DELIVERY_UPDATES)
        assertTrue(exists(presetTag(NotificationPreset.All)))
        assertFalse(exists(SETTINGS_ACCOUNT_DATA))
        press(SETTINGS_BACK)
        assertFalse(exists(presetTag(NotificationPreset.All)))
        back()
        assertFalse(deliveries.showingAccount)
        assertEquals("deliveries", source.views.last())
    }

    @Test
    fun deliveryUpdatesSavesAPresetAndTheDeviceSwitchSaysWhetherTheWelcomeWentOut() {
        show { signedInWithEmail(choice = false, stages = NotificationPreset.Important.stages) }
        open()
        assertTrue(shows(text("settings.off")))
        tap(SETTINGS_DELIVERY_UPDATES)
        assertTrue(shows(text("notifications.state.prompt")))
        assertEquals(true, node(presetTag(NotificationPreset.Important)).fetchSemanticsNode().config.getOrNull(SemanticsProperties.Selected))
        tap(presetTag(NotificationPreset.DeliveryDay))
        tap(SETTINGS_SAVE)
        assertEquals(NotificationPreset.DeliveryDay.stages, source.savedPreferences.single().enabledStages)
        // The email switch saves on its own: the preset carries no email choice.
        assertNull(source.savedPreferences.single().emailOnDelivery)
        assertEquals(text("notifications.saved"), node(SETTINGS_NOTICE).fetchSemanticsNode().config.getOrNull(SemanticsProperties.Text)?.joinToString())
        node(SETTINGS_NOTICE).assert(spoken)

        source.welcomeSent = false
        flip(SETTINGS_DEVICE_SWITCH)
        assertTrue("enableNotifications" in source.accountCalls)
        assertTrue(shows(text("notifications.state.enabled")))
        assertTrue(shows(text("notifications.error.welcome")))
        press(SETTINGS_BACK)
        assertTrue(shows(text(NotificationPreset.DeliveryDay.titleKey)))
    }

    @Test
    fun theDeliveryEmailSwitchSavesAndItsExampleOpens() {
        show { signedInWithEmail(choice = false) }
        open()
        tap(SETTINGS_DELIVERY_UPDATES)
        flip(SETTINGS_DELIVERY_EMAIL)
        assertEquals(listOf(true), source.emailChoices)
        assertEquals(DeliveryAnalytics.Outcome.Success, source.outcomes.last())
        assertEquals("email-delivery-change", source.actions.last())
        tap(SETTINGS_DELIVERY_EMAIL_EXAMPLE)
        assertEquals("email-example-open", source.actions.last())
        assertEquals("https://example.com/email/example?lang=en", started()?.dataString)
        tap(SETTINGS_DELIVERY_EMAIL_PRIVACY)
        assertEquals(source.privacyUrl, started()?.dataString)
    }

    /**
     * X-AD27: the example email opens inside the app, as the iPhone's SafariPage sheet, in a Custom Tab of the phone's
     * browser; the privacy notice beside it leaves for the browser, as its `Link`.
     */
    @Test
    fun theDeliveryEmailsExampleOpensInACustomTabAndItsPrivacyNoticeInTheBrowser() {
        browser()
        show { signedInWithEmail(choice = false) }
        open()
        tap(SETTINGS_DELIVERY_UPDATES)
        tap(SETTINGS_DELIVERY_EMAIL_EXAMPLE)
        val example = started()!!
        assertEquals("https://example.com/email/example?lang=en", example.dataString)
        assertTrue("A Custom Tab", customTab(example))
        tap(SETTINGS_DELIVERY_EMAIL_PRIVACY)
        val privacy = started()!!
        assertEquals(source.privacyUrl, privacy.dataString)
        assertFalse("No Custom Tab", privacy.hasExtra(CustomTabsIntent.EXTRA_SESSION))
    }

    /**
     * Made again with Settings up (a fold, an unfold or a rotation), the window keeps its first frame from the screen
     * until the sheet, which comes back a frame after it, is there, as the iPhone's sheet stays through a resize. The
     * window's frames are told here, one per frame of the composition, as a phone's come.
     */
    @Test
    fun aWindowMadeAgainIsFirstDrawnWithSettingsOverIt() {
        val frames = View(compose.activity)
        val recreation = Recreation(compose)
        show(view = frames, recreation = recreation)
        open()
        recreation.recreate()
        // The window's first frame: Settings shown again but not composed yet, under which nothing is drawn.
        assertTrue(compose.onAllNodesWithTag(SETTINGS_SHEET).fetchSemanticsNodes().isEmpty())
        assertTrue("Kept from the screen", held(frames))
        compose.mainClock.advanceTimeByFrame()
        node(SETTINGS_SHEET).assertExists()
        assertFalse("Drawn with Settings over it", held(frames))
        compose.mainClock.autoAdvance = true
    }

    /** Whether the window's frame now would be kept from the screen. */
    private fun held(frames: View): Boolean {
        var held = false
        compose.runOnUiThread { held = frames.viewTreeObserver.dispatchOnPreDraw() }
        return held
    }

    @Test
    @Config(qualifiers = "w360dp-h640dp-xhdpi")
    fun aWindowMadeAgainKeepsSettingsWhereItWasScrolledAndTheNextOpeningStartsAtTheTop() {
        val recreation = Recreation(compose)
        show(recreation = recreation)
        open()
        fun top() = node(SETTINGS_DELIVERY_UPDATES).fetchSemanticsNode().boundsInRoot.top
        val first = top()
        compose.onAllNodes(hasScrollAction() and hasAnyAncestor(hasTestTag(SETTINGS_SHEET))).onFirst()
            .performSemanticsAction(SemanticsActions.ScrollBy) { it(0f, 100f) }
        settle()
        val scrolled = top()
        assertEquals(first - 100, scrolled, 1f)
        recreation.recreate()
        settle()
        assertEquals("Turned", scrolled, top(), 1f)
        recreation.recreate(inTheBackground = true)
        settle()
        assertEquals("Ended in the background", scrolled, top(), 1f)
        compose.mainClock.autoAdvance = true
        press(SETTINGS_CLOSE)
        open()
        assertEquals("Opened again", first, top(), 1f)
    }

    /** The delete alert's address, as typed, stays through a window made again; the alert opened again starts empty. */
    @Test
    fun theAddressTypedInTheDeleteAlertStaysThroughAWindowMadeAgain() {
        val recreation = Recreation(compose)
        show(recreation = recreation)
        open()
        tap(SETTINGS_ACCOUNT_DATA)
        tap(SETTINGS_DELETE)
        node(SETTINGS_ALERT_FIELD).performTextReplacement("Reader@Example.com")
        settle()
        recreation.recreate(parceled = true)
        settle()
        assertEquals("Reader@Example.com", node(SETTINGS_ALERT_FIELD).fetchSemanticsNode().config[SemanticsProperties.EditableText].text)
        node(SETTINGS_ALERT_ACTION).assertIsEnabled()
        press(SETTINGS_ALERT_CANCEL)
        tap(SETTINGS_DELETE)
        assertEquals("", node(SETTINGS_ALERT_FIELD).fetchSemanticsNode().config[SemanticsProperties.EditableText].text)
        node(SETTINGS_ALERT_ACTION).assertIsNotEnabled()
    }

    @Test
    fun aWindowMadeAgainWhileTheEmailSavesStillHearsItsAnswer() {
        val recreation = Recreation(compose)
        show(recreation = recreation) {
            signedInWithEmail(choice = false)
            choosing = CompletableDeferred()
        }
        open()
        tap(SETTINGS_DELIVERY_UPDATES)
        flip(SETTINGS_DELIVERY_EMAIL)
        node(SETTINGS_DELIVERY_EMAIL).assertIsNotEnabled()
        // Made again from a saved state read back from a Parcel: nothing saved is the object the run still holds.
        recreation.recreate(parceled = true)
        settle()
        // Still waiting for the answer, the switch where it was flipped.
        node(SETTINGS_DELIVERY_EMAIL).assertIsNotEnabled()
        assertEquals(ToggleableState.On, node(SETTINGS_DELIVERY_EMAIL).fetchSemanticsNode().config.getOrNull(SemanticsProperties.ToggleableState))
        compose.runOnUiThread { source.choosing!!.complete(Unit) }
        settle()
        node(SETTINGS_DELIVERY_EMAIL).assertIsEnabled()
        assertEquals(listOf(true), source.emailChoices)
        // The page takes taps again.
        tap(presetTag(NotificationPreset.All))
        assertEquals(true, node(presetTag(NotificationPreset.All)).fetchSemanticsNode().config.getOrNull(SemanticsProperties.Selected))
    }

    @Test
    fun aFailedEmailChoiceSaysSo() {
        show {
            signedInWithEmail(choice = false)
            failure = IOException("offline")
        }
        open()
        tap(SETTINGS_DELIVERY_UPDATES)
        // Scrolled to while the clock runs: a page taller than the window (F-Droid's adds how notifications come) scrolls
        // through frames a stopped clock never draws.
        node(SETTINGS_DELIVERY_EMAIL).performScrollTo()
        // TalkBack is told too (C-AX09), for the second the words are held.
        compose.mainClock.autoAdvance = false
        node(SETTINGS_DELIVERY_EMAIL).performTouchInput { click(Offset(width - 40.dp.toPx(), height / 2f)) }
        compose.mainClock.advanceTimeBy(500)
        assertEquals(text("email.setting.failed"), announced())
        compose.mainClock.autoAdvance = true
        settle()
        assertTrue(exists(SETTINGS_DELIVERY_EMAIL_ERROR))
        assertEquals(DeliveryAnalytics.Outcome.Error, source.outcomes.last())
    }

    @Test
    fun blockedNotificationsOpenAndroidsSettings() {
        show {
            signedInWithEmail(choice = null)
            notificationStatus.value = NotificationAuthorizationStatus.Denied
        }
        open()
        tap(SETTINGS_DELIVERY_UPDATES)
        assertTrue(shows(text("notifications.state.blocked")))
        assertTrue(shows(text("native.openSettings")))
        assertFalse(exists(SETTINGS_DEVICE_SWITCH))
        tap(SETTINGS_OPEN_SETTINGS)
        val opened = started()!!
        assertEquals(Settings.ACTION_APP_NOTIFICATION_SETTINGS, opened.action)
        assertEquals(compose.activity.packageName, opened.getStringExtra(Settings.EXTRA_APP_PACKAGE))
    }

    /** The parcels' channel turned off alone in Android's settings: nothing of a parcel shows, so the way back is there. */
    @Test
    fun theParcelsChannelTurnedOffCountsAsBlocked() {
        val manager = compose.activity.getSystemService(NotificationManager::class.java)
        manager.createNotificationChannel(NotificationChannel(AppNotifications.PARCELS, "Deliveries", NotificationManager.IMPORTANCE_NONE))
        show {
            signedInWithEmail(choice = null)
            notificationStatus.value = NotificationAuthorizationStatus.Authorized
            notificationsEnabledOnDevice.value = true
        }
        open()
        assertTrue(shows(text("settings.off")))
        tap(SETTINGS_DELIVERY_UPDATES)
        assertTrue(shows(text("notifications.state.blocked")))
        assertFalse(exists(SETTINGS_DEVICE_SWITCH))
        assertTrue(exists(SETTINGS_OPEN_SETTINGS))

        // Back from Android's settings with the channel on again.
        manager.deleteNotificationChannel(AppNotifications.PARCELS)
        compose.activityRule.scenario.moveToState(Lifecycle.State.STARTED).moveToState(Lifecycle.State.RESUMED)
        settle()
        assertTrue(shows(text("notifications.state.enabled")))
        assertTrue(exists(SETTINGS_DEVICE_SWITCH))
    }

    /**
     * Android's own, without Firebase's settings: on a phone without pushes Delivery updates keeps the delivery
     * email, and neither the device's switch nor the presets that only tune pushes; the row names no preset.
     */
    @Test
    fun aPhoneWithoutPushKeepsTheDeliveryEmailAlone() {
        show {
            signedInWithEmail(choice = false)
            pushAvailable = false
        }
        open()
        assertFalse(shows(text("settings.off")))
        tap(SETTINGS_DELIVERY_UPDATES)
        assertFalse(exists(SETTINGS_DEVICE_SWITCH))
        assertFalse(shows(text("notifications.state.prompt")))
        assertFalse(shows(text("notifications.preferencesTitle").uppercase()))
        for (preset in NotificationPreset.entries) assertFalse(exists(presetTag(preset)))
        assertFalse(exists(SETTINGS_SAVE))
        assertTrue(shows(text("notifications.schedule")))
        flip(SETTINGS_DELIVERY_EMAIL)
        assertEquals(listOf(true), source.emailChoices)
    }

    /**
     * Without pushes or a delivery email, as in the demo, Delivery updates would hold nothing to set: no row, and
     * without a forwarding address either, no deliveries' group.
     */
    @Test
    fun aPhoneWithoutPushOrADeliveryEmailHasNoDeliveryUpdatesRow() {
        show(AuthenticationState.Demo) { pushAvailable = false }
        open()
        assertFalse(exists(SETTINGS_DELIVERY_UPDATES))
        assertFalse(shows(text("native.deliveries").uppercase()))
    }

    @Test
    fun theSiteRowsOpenTheHomePageTheMailAndThePrivacyNotice() {
        show()
        open()
        assertTrue(shows("example.com"))
        tap(SETTINGS_HOME_PAGE)
        assertEquals(source.homePageUrl, started()?.dataString)
        tap(SETTINGS_FEEDBACK)
        val mail = started()?.dataString.orEmpty()
        assertTrue(mail, mail.startsWith("mailto:hello@peektracker.com") && "1.0" in Uri.decode(mail))
        tap(SETTINGS_ACCOUNT_DATA)
        tap(SETTINGS_PRIVACY)
        assertEquals(source.privacyUrl, started()?.dataString)
    }

    /** Without the row ([PlayListing.listed]), as in F-Droid's build: no "Rate Peek". */
    @Test
    fun theRateRowWaitsForThePlayListing() {
        PlayListing.listed = false
        show()
        open()
        assertTrue(exists(SETTINGS_HOME_PAGE))
        assertFalse(exists(SETTINGS_RATE))
        assertFalse(shows(text("settings.rate")))
    }

    /**
     * Once listed, "Rate Peek" sits between the home page and the mail, as the iPhone's, and opens Peek's page in the
     * Play Store app, counted as the iPhone's tap is.
     */
    @Test
    fun theRateRowOpensPeeksPageInThePlayStore() {
        PlayListing.listed = true
        store()
        show()
        open()
        assertTrue(shows(text("settings.rate")))
        val home = node(SETTINGS_HOME_PAGE).getUnclippedBoundsInRoot()
        val rate = node(SETTINGS_RATE).getUnclippedBoundsInRoot()
        val mail = node(SETTINGS_FEEDBACK).getUnclippedBoundsInRoot()
        assertTrue("Under the home page", rate.top >= home.bottom)
        assertTrue("Over the mail", rate.bottom <= mail.top)
        assertEquals(Role.Button, node(SETTINGS_RATE).fetchSemanticsNode().config.getOrNull(SemanticsProperties.Role))
        tap(SETTINGS_RATE)
        val page = started()!!
        assertEquals(Intent.ACTION_VIEW, page.action)
        assertEquals("market://details?id=${compose.activity.packageName}", page.dataString)
        assertEquals(PlayListing.STORE_PACKAGE, page.`package`)
        assertEquals("review-link-open", source.actions.last())
    }

    /** A phone without the Play Store opens the same page on the web, as the app's other links open. */
    @Test
    fun withoutThePlayStoreTheRateRowOpensTheWebPage() {
        PlayListing.listed = true
        browser()
        shadowOf(compose.activity.application).checkActivities(true)
        show()
        open()
        tap(SETTINGS_RATE)
        val page = started()!!
        assertEquals("https://play.google.com/store/apps/details?id=${compose.activity.packageName}", page.dataString)
        assertEquals("review-link-open", source.actions.last())
    }

    /**
     * X-AD27: the home page opens inside the app, as the iPhone's SafariPage sheet, in a Custom Tab of the phone's
     * browser; the privacy notice leaves for the browser, as its `Link`.
     */
    @Test
    fun theHomePageOpensInACustomTabAndThePrivacyNoticeInTheBrowser() {
        browser()
        show()
        open()
        tap(SETTINGS_HOME_PAGE)
        val home = started()!!
        assertEquals(source.homePageUrl, home.dataString)
        assertTrue("A Custom Tab", customTab(home))
        tap(SETTINGS_ACCOUNT_DATA)
        tap(SETTINGS_PRIVACY)
        val privacy = started()!!
        assertEquals(source.privacyUrl, privacy.dataString)
        assertFalse("No Custom Tab", privacy.hasExtra(CustomTabsIntent.EXTRA_SESSION))
    }
}

/** A made-up browser's package. */
private const val BROWSER = "com.example.browser"

/** A window's view that keeps the ticks it is asked to play. */
private class FeelingView(context: Context) : View(context) {
    val played = mutableListOf<Int>()

    override fun performHapticFeedback(feedbackConstant: Int): Boolean {
        played += feedbackConstant
        return true
    }
}
