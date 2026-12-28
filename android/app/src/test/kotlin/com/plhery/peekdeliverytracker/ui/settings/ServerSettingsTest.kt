package com.plhery.peekdeliverytracker.ui.settings

import androidx.activity.ComponentActivity
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.SemanticsNodeInteraction
import androidx.compose.ui.test.assert
import androidx.compose.ui.test.assertIsEnabled
import androidx.compose.ui.test.assertIsNotEnabled
import androidx.compose.ui.test.click
import androidx.compose.ui.test.hasTestTag
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.v2.createAndroidComposeRule
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performImeAction
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.test.performTextReplacement
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.unit.dp
import androidx.lifecycle.Lifecycle
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.core.AppLanguage
import com.plhery.peekdeliverytracker.core.AuthUser
import com.plhery.peekdeliverytracker.core.AuthenticationState
import com.plhery.peekdeliverytracker.core.Localizer
import com.plhery.peekdeliverytracker.core.ServerAnswer
import com.plhery.peekdeliverytracker.core.ServerChoice
import com.plhery.peekdeliverytracker.core.ServerSetting
import com.plhery.peekdeliverytracker.core.api.InstanceResponse
import com.plhery.peekdeliverytracker.core.api.InstanceResponsePush
import com.plhery.peekdeliverytracker.ui.PHONE
import com.plhery.peekdeliverytracker.ui.RootHost
import com.plhery.peekdeliverytracker.ui.arrival.AUTH_SERVER
import com.plhery.peekdeliverytracker.ui.arrival.signInSession
import com.plhery.peekdeliverytracker.ui.deliveries.DeliveriesState
import com.plhery.peekdeliverytracker.ui.deliveries.DemoCards
import com.plhery.peekdeliverytracker.ui.deliveries.FakeDeliveries
import com.plhery.peekdeliverytracker.ui.deliveries.LocalDeliveriesState
import com.plhery.peekdeliverytracker.ui.deliveries.waitsForMaps
import java.io.IOException
import android.os.Looper
import java.time.Duration
import java.util.UUID
import kotlinx.coroutines.CompletableDeferred
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import org.robolectric.Shadows.shadowOf

/**
 * Settings › Account & data › Advanced › Server (`ServerSettingsView`, a sheet over Settings) and the sign-in's server:
 * the row and its value, the server in use, the address checked once typing pauses or on Go and what the server
 * answered, Try again, Switch and Use Peek's server through their question, the spinner and the error of a switch,
 * crash reports and Use another server on another server, and where the row isn't offered.
 */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = PHONE)
class ServerSettingsTest {
    @get:Rule
    val compose = createAndroidComposeRule<ComponentActivity>()

    private lateinit var deliveries: DeliveriesState
    private val localizer = Localizer(AppLanguage.En, variant = "android")
    private val reader = AuthenticationState.SignedIn(AuthUser(UUID(0, 7), email = "reader@example.com"))
    private val parcels = InstanceResponse(apiVersion = 1, name = "Parcels", push = InstanceResponsePush())

    /** The app's side of the page, on Peek's server unless told otherwise. */
    private class Chooser(
        override val origin: String = "https://peek.example.test",
        override val chosenName: String? = null,
        reports: Boolean? = null,
        relay: Boolean? = null,
    ) : ServerChooser {
        override val onPeek = chosenName == null
        override var switching by mutableStateOf(false)
        var answer: ServerAnswer = ServerAnswer.Refused(ServerSetting.Failure.Unreachable)
        val asked = mutableListOf<String>()
        val switched = mutableListOf<ServerChoice?>()
        var leaving: CompletableDeferred<Unit>? = null
        var reported = mutableListOf<Boolean>()

        override suspend fun ask(origin: String): ServerAnswer {
            asked += origin
            return answer
        }

        override suspend fun switchTo(choice: ServerChoice?) {
            switched += choice
            switching = true
            try {
                leaving?.await()
            } finally {
                switching = false
            }
        }

        override fun isPeek(origin: String) = origin == "https://peek.example.test"

        override fun notifies(instance: InstanceResponse) = false

        override var crashReports: Boolean? = reports

        override fun reportCrashes(on: Boolean) {
            reported += on
            crashReports = on
        }

        override var relay by mutableStateOf(relay)
        override var relaying by mutableStateOf(false)
        override var relayError: String? by mutableStateOf(null)
        val relayed = mutableListOf<Boolean>()

        /** Why the server refuses to turn the relay off, if it does. */
        var refusal: String? = null

        override fun useRelay(on: Boolean) {
            relayed += on
            refusal?.let { relayError = it } ?: run { relay = on }
        }

        /** Whether Android keeps the app from this server. */
        var held = false
        override var localNetworkAllowed = false
        var settingsOpened = 0

        override suspend fun heldBack() = held

        override fun openSettings() {
            settingsOpened++
        }
    }

    private fun show(chooser: ServerChooser?, session: AuthenticationState = reader) {
        val source = FakeDeliveries(DemoCards.parcels(), session)
        compose.waitsForMaps()
        compose.setContent {
            CompositionLocalProvider(LocalDeliveriesState provides { deliveries = it }, LocalServerChooser provides chooser) {
                RootHost(state = session, source = source)
            }
        }
        settle()
    }

    private fun settle() {
        compose.mainClock.advanceTimeBy(1_000)
        compose.waitForIdle()
    }

    private fun text(key: String, variables: Map<String, Any> = emptyMap()) = localizer.text(key, variables)

    private fun node(tag: String): SemanticsNodeInteraction = compose.onNodeWithTag(tag)

    private fun exists(tag: String) = compose.onAllNodes(hasTestTag(tag)).fetchSemanticsNodes().isNotEmpty()

    private fun shows(text: String) = compose.onAllNodes(hasText(text)).fetchSemanticsNodes().isNotEmpty()

    /** A group's title and a badge, which show in capitals. */
    private fun badge(key: String) = hasText(text(key), ignoreCase = true)

    private fun tap(tag: String) {
        node(tag).performScrollTo().performClick()
        settle()
    }

    /** A tap on a row's switch, at its trailing end. */
    private fun flip(tag: String) {
        node(tag).performScrollTo().performTouchInput { click(Offset(width - 40.dp.toPx(), height / 2f)) }
        settle()
    }

    /** Typing, without the pause that checks it. */
    private fun typeQuickly(address: String) {
        node(SERVER_ADDRESS).performTextReplacement(address)
        compose.mainClock.advanceTimeBy(100)
        compose.waitForIdle()
    }

    private fun back() {
        compose.runOnUiThread { compose.activity.onBackPressedDispatcher.onBackPressed() }
        settle()
    }

    /** Away to Android's settings and back. */
    private fun returnToTheWindow() {
        compose.activityRule.scenario.moveToState(Lifecycle.State.STARTED)
        compose.activityRule.scenario.moveToState(Lifecycle.State.RESUMED)
        settle()
    }

    /** Settings › Account & data › Server. */
    private fun openServer() {
        compose.runOnUiThread { deliveries.account() }
        settle()
        tap(SETTINGS_ACCOUNT_DATA)
        tap(SETTINGS_SERVER)
    }

    /** Typing, then the pause that checks it: the check waits on the main looper's clock, which the frames' doesn't move. */
    private fun type(address: String) {
        node(SERVER_ADDRESS).performTextReplacement(address)
        settle()
        shadowOf(Looper.getMainLooper()).idleFor(Duration.ofMillis(700))
        settle()
    }

    @Test
    fun theDataPageNamesTheServerAndItsPageConnectsAndSwitches() {
        val chooser = Chooser().apply { answer = ServerAnswer.Offers(parcels) }
        show(chooser)
        compose.runOnUiThread { deliveries.account() }
        settle()
        tap(SETTINGS_ACCOUNT_DATA)
        assertTrue(compose.onAllNodes(badge("server.advanced")).fetchSemanticsNodes().isNotEmpty())
        node(SETTINGS_SERVER).assert(hasText(text("server.peek")))
        tap(SETTINGS_SERVER)

        assertTrue(shows(text("server.intro")))
        node(SERVER_IN_USE).assert(hasText(text("server.peek"))).assert(hasText(text("server.inUse"))).assert(hasText("peek.example.test"))
        assertFalse("Already on Peek's", exists(SERVER_USE_PEEK))
        assertFalse("No crash reports to ask about on Peek's", exists(SERVER_CRASH_REPORTS))
        type("http://parcels.example")
        assertTrue("An address that names no server isn't asked", chooser.asked.isEmpty())

        type(" Parcels.example/app ")
        assertEquals("Asked once typing pauses", listOf("https://parcels.example"), chooser.asked)
        node(SERVER_FOUND).assert(hasText("Parcels")).assert(hasText("parcels.example"))
        assertTrue("A server that can't notify the app says how the notifications come", exists(SERVER_NO_ALERTS))
        assertTrue(shows(text("server.noAlerts.android")))

        tap(SERVER_SWITCH)
        assertTrue(shows(text("server.switchTitle", mapOf("name" to "Parcels"))))
        assertTrue(shows(text("server.switchBody")))
        assertTrue("Nothing switches before the answer", chooser.switched.isEmpty())
        tap(SERVER_SWITCH_ACTION)
        assertEquals(listOf<ServerChoice?>(ServerChoice("https://parcels.example", parcels)), chooser.switched)
    }

    @Test
    fun anAddressThatIsntPeekSaysWhyAndAnotherForgetsIt() {
        val chooser = Chooser().apply { answer = ServerAnswer.Refused(ServerSetting.Failure.NotPeek) }
        show(chooser)
        openServer()
        type("example.org")
        node(SERVER_FAILURE).assert(hasText(text("server.notPeek")))
        assertFalse("Only a server that couldn't be reached is tried again", exists(SERVER_RETRY))
        assertFalse(exists(SERVER_FOUND))
        typeQuickly("example.net")
        assertFalse(exists(SERVER_FAILURE))
    }

    @Test
    fun aLocalServerTheReaderRefusedSaysWhatToAllowAndIsAskedAgainOnceAllowed() {
        val chooser = Chooser().apply { answer = ServerAnswer.Refused(ServerSetting.Failure.LocalNetwork) }
        show(chooser)
        openServer()
        type("home.example")
        node(SERVER_FAILURE).assert(hasText(text("server.localNetwork.android")))
        assertFalse("Trying again changes nothing", exists(SERVER_RETRY))
        tap("$SERVER_FAILURE.$SERVER_OPEN_SETTINGS")
        assertEquals(1, chooser.settingsOpened)

        // Back without allowing it, then having allowed it.
        returnToTheWindow()
        assertEquals(listOf("https://home.example"), chooser.asked)
        chooser.localNetworkAllowed = true
        chooser.answer = ServerAnswer.Offers(parcels)
        returnToTheWindow()
        assertEquals(listOf("https://home.example", "https://home.example"), chooser.asked)
        node(SERVER_FOUND).assert(hasText("Parcels"))
        assertFalse(exists(SERVER_FAILURE))
    }

    @Test
    fun aServerInUseThatAndroidHoldsBackIsNotSaidConnected() {
        val chooser = Chooser(origin = "https://home.example", chosenName = "Home").apply { held = true }
        show(chooser)
        openServer()
        val connected = hasText(text("server.connected"))
        node(SERVER_IN_USE).assert(hasText("Home")).assert(!connected)
        node(SERVER_HELD_BACK).assert(hasText(text("server.localNetwork.android")))
        tap("$SERVER_HELD_BACK.$SERVER_OPEN_SETTINGS")
        assertEquals(1, chooser.settingsOpened)

        chooser.held = false
        returnToTheWindow()
        assertFalse(exists(SERVER_HELD_BACK))
        node(SERVER_IN_USE).assert(connected)
    }

    @Test
    fun theServerInUseAnswersWithoutSwitch() {
        val chooser = Chooser().apply { answer = ServerAnswer.Offers(parcels.copy(name = "Peek")) }
        show(chooser)
        openServer()
        type("peek.example.test")
        node(SERVER_FOUND).assert(badge("server.inUse"))
        assertFalse(exists(SERVER_SWITCH))
        assertFalse(exists(SERVER_NO_ALERTS))
    }

    @Test
    fun goAsksAtOnceAndTryAgainAsksAgain() {
        val chooser = Chooser()
        show(chooser)
        openServer()
        typeQuickly("parcels.example")
        assertTrue("Not before typing pauses", chooser.asked.isEmpty())
        node(SERVER_ADDRESS).performImeAction()
        settle()
        assertEquals(listOf("https://parcels.example"), chooser.asked)
        node(SERVER_FAILURE).assert(hasText(text("server.unreachable")))

        chooser.answer = ServerAnswer.Offers(parcels)
        tap(SERVER_RETRY)
        assertEquals(listOf("https://parcels.example", "https://parcels.example"), chooser.asked)
        assertTrue(exists(SERVER_FOUND))
        assertFalse(exists(SERVER_FAILURE))
    }

    @Test
    fun anOlderServerIsMarkedAndOffersNoSwitch() {
        val chooser = Chooser().apply { answer = ServerAnswer.Refused(ServerSetting.Failure.TooOld) }
        show(chooser)
        openServer()
        type("old.example")
        node(SERVER_FAILURE).assert(hasText(text("server.tooOld")))
        assertTrue(compose.onAllNodes(badge("server.olderBadge")).fetchSemanticsNodes().isNotEmpty())
        assertFalse(exists(SERVER_SWITCH))
        assertFalse(exists(SERVER_RETRY))
    }

    @Test
    fun anotherServerOffersPeeksBackAndAsksAboutCrashReports() {
        val chooser = Chooser(origin = "https://parcels.example", chosenName = "Parcels", reports = false)
        show(chooser)
        compose.runOnUiThread { deliveries.account() }
        settle()
        tap(SETTINGS_ACCOUNT_DATA)
        node(SETTINGS_SERVER).assert(hasText("Parcels"))
        tap(SETTINGS_SERVER)
        node(SERVER_IN_USE).assert(hasText("Parcels")).assert(hasText("parcels.example")).assert(hasText(text("server.connected")))
        assertFalse("The address waits for Use another server", exists(SERVER_ADDRESS))

        flip(SERVER_CRASH_REPORTS)
        assertEquals(listOf(true), chooser.reported)

        tap(SERVER_USE_PEEK)
        assertTrue(shows(text("server.switchTitle", mapOf("name" to text("server.peek")))))
        tap(SERVER_SWITCH_ACTION)
        assertEquals(listOf<ServerChoice?>(null), chooser.switched)

        tap(SERVER_USE_ANOTHER)
        assertTrue(exists(SERVER_ADDRESS))
        assertTrue(shows(text("server.intro")))
    }

    @Test
    fun aServerThatCantNotifyOffersPeeksRelayInItsPageAndInDeliveryUpdates() {
        val chooser = Chooser(origin = "https://parcels.example", chosenName = "Parcels", relay = false)
        show(chooser)
        openServer()
        node(SERVER_RELAY).assert(hasText(text("server.relay"))).assert(hasText(text("server.relayHint")))
        flip(SERVER_RELAY)
        assertEquals(listOf(true), chooser.relayed)
        back()
        back()
        assertFalse(exists(SERVER_IN_USE))

        tap(SETTINGS_DELIVERY_UPDATES)
        chooser.refusal = "The server can’t be reached."
        flip(SERVER_RELAY)
        assertEquals("Still on, and why", listOf(true, false), chooser.relayed)
        assertEquals(true, chooser.relay)
        node(SERVER_RELAY_ERROR).assert(hasText("The server can’t be reached.") and SemanticsMatcher.expectValue(SemanticsProperties.LiveRegion, LiveRegionMode.Polite))
        compose.runOnUiThread { chooser.relaying = true }
        settle()
        node(SERVER_RELAY).assertIsNotEnabled()
    }

    @Test
    fun peeksServerAndOneThatNotifiesTheAppOfferNoRelay() {
        show(Chooser())
        openServer()
        assertFalse(exists(SERVER_RELAY))
    }

    @Test
    fun aSwitchHoldsThePageAndSaysWhyItFailed() {
        val leaving = CompletableDeferred<Unit>()
        val chooser = Chooser(origin = "https://parcels.example", chosenName = "Parcels").apply { this.leaving = leaving }
        show(chooser)
        openServer()
        tap(SERVER_USE_PEEK)
        tap(SERVER_SWITCH_ACTION)
        assertTrue(exists(SERVER_WORKING))
        node(SERVER_CLOSE).assertIsNotEnabled()
        back()
        assertTrue("The back waits for the switch", exists(SERVER_IN_USE))

        compose.runOnUiThread { leaving.completeExceptionally(IOException("offline")) }
        settle()
        assertFalse(exists(SERVER_WORKING))
        assertTrue(exists(SERVER_ERROR))
        node(SERVER_CLOSE).assertIsEnabled()
    }

    @Test
    fun theBackClosesTheSheetToTheDataPageThenGoesToSettings() {
        show(Chooser())
        openServer()
        assertTrue(exists(SERVER_CLOSE))
        back()
        assertFalse(exists(SERVER_ADDRESS))
        assertTrue(exists(SETTINGS_EXPORT))
        tap(SETTINGS_SERVER)
        node(SERVER_CLOSE).performClick()
        settle()
        assertFalse(exists(SERVER_ADDRESS))
        back()
        assertTrue(exists(SETTINGS_ACCOUNT_DATA))
        assertFalse(exists(SETTINGS_EXPORT))
    }

    @Test
    fun theDemoAndABuildWithoutAnotherServerOfferNone() {
        show(Chooser(), session = AuthenticationState.Demo)
        compose.runOnUiThread { deliveries.account() }
        settle()
        tap(SETTINGS_ACCOUNT_DATA)
        assertTrue(exists(SETTINGS_EXPORT))
        assertFalse(exists(SETTINGS_SERVER))
    }

    @Test
    fun aBuildWithoutAnotherServerOffersNone() {
        show(null)
        compose.runOnUiThread { deliveries.account() }
        settle()
        tap(SETTINGS_ACCOUNT_DATA)
        assertTrue(exists(SETTINGS_EXPORT))
        assertFalse(exists(SETTINGS_SERVER))
    }

    @Test
    fun theSignInNamesTheServerAndOpensItsPageInASheet() {
        val chooser = Chooser(origin = "https://parcels.example", chosenName = "Parcels")
        val guest = FakeDeliveries(emptyList(), AuthenticationState.Welcome)
        compose.waitsForMaps()
        compose.setContent {
            val scope = rememberCoroutineScope()
            val session = remember { signInSession(scope).also { it.showSignIn() } }
            CompositionLocalProvider(LocalServerChooser provides chooser) { RootHost(session = session, source = guest) }
        }
        settle()
        // Another server by its address, which its name may not tell from Peek.
        val label = node(AUTH_SERVER).fetchSemanticsNode().config[SemanticsProperties.ContentDescription].single()
        assertEquals("${text("server.title")}, parcels.example", label)
        tap(AUTH_SERVER)
        node(SERVER_IN_USE).assert(hasText("Parcels"))
        tap(SERVER_USE_ANOTHER)
        assertTrue(shows(text("server.intro")))
        assertTrue(exists(SERVER_CLOSE))
        assertFalse(exists(SETTINGS_BACK))
        node(SERVER_CLOSE).performClick()
        settle()
        assertFalse(exists(SERVER_IN_USE))
        assertTrue(exists(AUTH_SERVER))
    }

    @Test
    fun aSignInWithoutAnotherServerShowsNone() {
        val guest = FakeDeliveries(emptyList(), AuthenticationState.Welcome)
        compose.waitsForMaps()
        compose.setContent {
            val scope = rememberCoroutineScope()
            val session = remember { signInSession(scope).also { it.showSignIn() } }
            RootHost(session = session, source = guest)
        }
        settle()
        assertFalse(exists(AUTH_SERVER))
    }
}
