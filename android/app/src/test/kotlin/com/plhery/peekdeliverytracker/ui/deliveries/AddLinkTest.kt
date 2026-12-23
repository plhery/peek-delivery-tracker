package com.plhery.peekdeliverytracker.ui.deliveries

import android.content.Intent
import android.net.Uri
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.mutableStateOf
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.test.junit4.v2.createEmptyComposeRule
import androidx.compose.ui.test.onAllNodesWithTag
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performTextReplacement
import androidx.core.content.pm.ShortcutManagerCompat
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.AddShortcutActivity
import com.plhery.peekdeliverytracker.core.AuthenticationState
import com.plhery.peekdeliverytracker.core.TrackLink
import com.plhery.peekdeliverytracker.platform.LauncherShortcuts
import com.plhery.peekdeliverytracker.ui.PHONE
import com.plhery.peekdeliverytracker.ui.RootHost
import com.plhery.peekdeliverytracker.ui.arrival.INVITATION_WELCOME
import com.plhery.peekdeliverytracker.ui.tabs.PeekTab
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.Robolectric
import org.robolectric.android.controller.ActivityController
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * A window of the app as far as an add link goes: its own inbox, the links it counted, the shortcuts on the app's icon
 * it was opened on, and the deliveries' screens. Its site is [SITE], with no host before it, for a link to a number.
 */
class AddLinkWindow : ComponentActivity() {
    val views = mutableListOf<String>()
    var opened = 0
    val shortcuts = mutableListOf<String>()
    lateinit var inbox: DeliveriesInbox

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        inbox = DeliveriesInbox.of(
            this, opened = { opened++ }, shortcutUsed = { shortcuts += it }, trackLink = { TrackLink.trackingInput(it, SITE, emptyList()) },
        )
        setContent {
            CompositionLocalProvider(LocalDeliveriesState provides { deliveries = it }) {
                RootHost(state = state.value, source = source, onView = { views += it }, inbox = inbox)
            }
        }
    }

    companion object {
        val state = mutableStateOf<AuthenticationState>(AuthenticationState.Demo)
        lateinit var source: FakeDeliveries
        internal var deliveries: DeliveriesState? = null

        /** The window's site, synthetic. */
        const val SITE = "https://peek.example.test"
    }
}

/**
 * `peekdeliverytracker://add?tracking=<text>` (A-L06, A-L14), `handleURL`'s `.add`: Add opens on the deliveries with the
 * link's text, whether the link starts the window or comes to it from another tab, which brings the deliveries forward;
 * Add already up takes the text in place (`fill(_:)`). It waits through a turn and after Android ended the process
 * while the session is read, and isn't opened again by the window made again or by Recents. Where the window shows no
 * list (nobody signed in, an invitation over everything) it goes, as the iPhone's list isn't there to hear it. Each is
 * counted as a link opened, and not as a share. A link to a number on the site (`/track#<number>`) opens Add the same
 * way, counted shown in Add (`track-link-shown`, spot `add`) as it opens or fills it, and its save counted
 * (`track-link-add`, spot `add`); an add link is neither. On synthetic numbers.
 */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = PHONE)
class AddLinkTest {
    @get:Rule
    val compose = createEmptyComposeRule()

    private val deliveries: DeliveriesState get() = checkNotNull(AddLinkWindow.deliveries)

    @Before
    fun start() {
        AddLinkWindow.state.value = AuthenticationState.Demo
        AddLinkWindow.source = FakeDeliveries(DemoCards.parcels(), AuthenticationState.Demo)
        AddLinkWindow.deliveries = null
    }

    private fun addLink(tracking: String? = "TEST%200001") =
        Intent(Intent.ACTION_VIEW, Uri.parse("peekdeliverytracker://add" + (tracking?.let { "?tracking=$it" } ?: "")))

    /** A link to a number on the window's site, as a browser sends it: `/track#<number>`, or `/track` without one. */
    private fun trackLink(number: String? = "TEST%200001", path: String = "/track") =
        Intent(Intent.ACTION_VIEW, Uri.parse(AddLinkWindow.SITE + path + (number?.let { "#$it" } ?: "")))
            .addCategory(Intent.CATEGORY_BROWSABLE)

    /** The spots each `name` was counted with, in order. */
    private fun counted(name: String): List<String?> =
        AddLinkWindow.source.actions.indices.filter { AddLinkWindow.source.actions[it] == name }.map { AddLinkWindow.source.spots[it] }

    private fun window(intent: Intent? = null): ActivityController<AddLinkWindow> =
        (if (intent == null) Robolectric.buildActivity(AddLinkWindow::class.java) else Robolectric.buildActivity(AddLinkWindow::class.java, intent))
            .setup()
            .also { settle() }

    /**
     * Android ending the process while the window is in the background, and starting it again as it comes back: its
     * first intent, the link included, and what it saved.
     */
    private fun ActivityController<AddLinkWindow>.processEnded(intent: Intent): ActivityController<AddLinkWindow> {
        val saved = Bundle()
        pause().stop().saveInstanceState(saved)
        destroy()
        return Robolectric.buildActivity(AddLinkWindow::class.java, intent).setup(saved).also { settle() }
    }

    private fun settle() {
        compose.mainClock.advanceTimeBy(1_000)
        compose.waitForIdle()
    }

    private fun session(state: AuthenticationState) {
        compose.runOnIdle { AddLinkWindow.state.value = state }
        settle()
    }

    private fun exists(tag: String): Boolean = compose.onAllNodesWithTag(tag, useUnmergedTree = true).fetchSemanticsNodes().isNotEmpty()

    private fun fieldText(tag: String): String? =
        compose.onNodeWithTag(tag).fetchSemanticsNode().config.getOrNull(SemanticsProperties.EditableText)?.text

    private fun choose(tab: String) {
        compose.onNodeWithContentDescription(tab).performClick()
        settle()
    }

    @Test
    fun aLinkThatStartsTheWindowOpensAddWithItsTextCountedAsALinkAlone() {
        val window = window(addLink())
        assertEquals("TEST 0001", fieldText(ADD_TRACKING))
        assertEquals("", fieldText(ADD_NAME))
        assertEquals("add-parcel", window.get().views.last())
        assertNull(window.get().inbox.add.value)
        assertNull("The link forgotten", window.get().intent.data)
        assertEquals(1, window.get().opened)
        assertFalse(AddLinkWindow.source.actions.contains("parcel-share-received"))
    }

    @Test
    fun aLinkWithoutATrackingNumberOpensAddEmpty() {
        window(addLink(tracking = null))
        assertTrue(exists(ADD_PARCEL))
        assertEquals("", fieldText(ADD_TRACKING))
    }

    @Test
    fun aLinkThatComesFromAnotherTabBringsTheDeliveriesForwardWithAdd() {
        val window = window()
        choose("Passport")
        assertTrue(exists(PeekTab.Passport.screen))

        window.newIntent(addLink())
        settle()
        assertFalse(exists(PeekTab.Passport.screen))
        assertEquals("TEST 0001", fieldText(ADD_TRACKING))
        assertEquals(1, window.get().opened)
    }

    /** `showList()` before Add: the page, or Settings, the reader was on closes, so that the parcel added is then seen. */
    @Test
    fun aLinkOpensAddOverTheListWhateverStoodOverIt() {
        val window = window()
        val parcelId = AddLinkWindow.source.parcels.value.first().id
        for ((from, link) in listOf(trackLink() to true, addLink() to false)) {
            compose.runOnIdle { deliveries.show(parcelId) }
            settle()
            assertFalse(deliveries.listShown)
            window.newIntent(from)
            settle()
            assertTrue("A parcel's page stays under Add, link to a number: $link", deliveries.listShown)
            assertEquals("TEST 0001", fieldText(ADD_TRACKING))
            compose.onNodeWithTag(ADD_CLOSE).performClick()
            settle()

            compose.runOnIdle { deliveries.account() }
            settle()
            window.newIntent(from)
            settle()
            assertFalse("Settings stays under Add, link to a number: $link", deliveries.showingAccount)
            assertEquals("TEST 0001", fieldText(ADD_TRACKING))
            compose.onNodeWithTag(ADD_CLOSE).performClick()
            settle()
        }
    }

    /**
     * `.onChange(of: draft) { fill(draft) }`: the link's text in place of what Add holds, its name included; a link
     * without any leaves Add as it is.
     */
    @Test
    fun aLinkWhileAddIsUpFillsItInPlaceAsAnotherParcel() {
        val window = window()
        compose.onNodeWithTag(ADD_BUTTON).performClick()
        settle()
        val opening = deliveries.addition?.id
        compose.onNodeWithTag(ADD_TRACKING).performTextReplacement("TESTTYPED0001")
        compose.onNodeWithTag(ADD_NAME).performTextReplacement("Lamp")
        settle()

        window.newIntent(addLink())
        settle()
        assertEquals("The same Add", opening, deliveries.addition?.id)
        assertEquals("TEST 0001", fieldText(ADD_TRACKING))
        assertEquals("", fieldText(ADD_NAME))

        compose.onNodeWithTag(ADD_NAME).performTextReplacement("Lamp")
        window.newIntent(addLink(tracking = ""))
        settle()
        assertEquals(opening, deliveries.addition?.id)
        assertEquals("TEST 0001", fieldText(ADD_TRACKING))
        assertEquals("Lamp", fieldText(ADD_NAME))
    }

    /**
     * The "Add a parcel" shortcut on the app's icon, which brings no text, while Add is up with a number typed: Add
     * stays as it is, as the window it comes to does ([com.plhery.peekdeliverytracker.AddShortcutActivity]).
     */
    @Test
    fun theShortcutOnTheIconWhileAddIsUpKeepsTheNumberTyped() {
        val window = window()
        compose.onNodeWithTag(ADD_BUTTON).performClick()
        settle()
        val opening = deliveries.addition?.id
        compose.onNodeWithTag(ADD_TRACKING).performTextReplacement("TESTTYPED0001")
        settle()

        val shortcut = Intent().putExtra(ShortcutManagerCompat.EXTRA_SHORTCUT_ID, LauncherShortcuts.ADD)
        window.newIntent(AddShortcutActivity.window(window.get(), shortcut).setClass(window.get(), AddLinkWindow::class.java))
        settle()
        assertEquals("The same Add", opening, deliveries.addition?.id)
        assertEquals("The shortcut empties the number typed in Add", "TESTTYPED0001", fieldText(ADD_TRACKING))
        assertEquals(listOf(LauncherShortcuts.ADD), window.get().shortcuts)

        // Closed, the shortcut opens it empty.
        compose.onNodeWithTag(ADD_CLOSE).performClick()
        settle()
        window.newIntent(AddShortcutActivity.window(window.get(), shortcut).setClass(window.get(), AddLinkWindow::class.java))
        settle()
        assertTrue(exists(ADD_PARCEL))
        assertEquals("", fieldText(ADD_TRACKING))
    }

    @Test
    fun aLinkWaitingWhileTheSessionIsReadIsKeptThroughATurnAndAfterTheProcessEnded() {
        AddLinkWindow.state.value = AuthenticationState.Loading
        val intent = addLink()
        val window = window(intent)
        assertEquals("TEST 0001", window.get().inbox.add.value?.trackingInput)
        assertFalse(exists(ADD_PARCEL))

        window.recreate()
        settle()
        assertEquals("Through a turn", "TEST 0001", window.get().inbox.add.value?.trackingInput)
        assertEquals(0, window.get().opened)

        val restored = window.processEnded(intent)
        assertEquals("After the process ended", "TEST 0001", restored.get().inbox.add.value?.trackingInput)
        assertEquals(0, restored.get().opened)

        session(AuthenticationState.Demo)
        assertEquals("TEST 0001", fieldText(ADD_TRACKING))
        assertNull(restored.get().inbox.add.value)
    }

    @Test
    fun theWindowMadeAgainDoesNotOpenAddAgain() {
        val window = window(addLink())
        compose.onNodeWithTag(ADD_CLOSE).performClick()
        settle()
        assertFalse(exists(ADD_PARCEL))

        window.recreate()
        settle()
        assertFalse(exists(ADD_PARCEL))
        assertEquals(0, window.get().opened)
    }

    /** Recents starting the window again after the phone restarted, with the link that began its task. */
    @Test
    fun recentsAfterARestartDoesNotOpenAddAgain() {
        val window = window(addLink().addFlags(Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY))
        assertFalse(exists(ADD_PARCEL))
        assertNull(window.get().inbox.add.value)
        assertEquals(0, window.get().opened)
    }

    /** The arrival has no list to open Add over: the link waits for someone to be in, and then opens it once. */
    @Test
    fun whileNobodyIsSignedInALinkWaitsAndOpensAddOnceSomeoneIs() {
        AddLinkWindow.state.value = AuthenticationState.Loading
        val window = window(addLink())
        session(AuthenticationState.SignedOut)
        assertFalse(exists(ADD_PARCEL))
        assertEquals(1, window.get().opened)

        session(AuthenticationState.Demo)
        assertEquals("TEST 0001", fieldText(ADD_TRACKING))
        assertNull(window.get().inbox.add.value)
    }

    @Test
    fun overAnInvitationALinkWaitsAndOpensAddOnceItIsClosed() {
        val window = window()
        compose.runOnIdle { AddLinkWindow.source.invitation.open("$INVITATION_BASE/i/Qa3vT8nL5wZ1pR7k") }
        settle()
        assertTrue(exists(INVITATION_WELCOME))

        window.newIntent(addLink())
        settle()
        assertFalse(exists(ADD_PARCEL))

        compose.runOnIdle { AddLinkWindow.source.invitation.dismiss() }
        settle()
        assertEquals("TEST 0001", fieldText(ADD_TRACKING))
        assertNull(window.get().inbox.add.value)
    }

    /** The first open stands over the tabs, the deliveries under it: Add opens over it, as the iPhone's sheet does. */
    @Test
    fun forAGuestWithNothingFollowedALinkOpensAddOverTheFirstOpen() {
        AddLinkWindow.state.value = AuthenticationState.Welcome
        AddLinkWindow.source = FakeDeliveries(emptyList(), AuthenticationState.Welcome)
        window(addLink())
        assertEquals("TEST 0001", fieldText(ADD_TRACKING))
    }

    @Test
    fun aLinkToANumberOpensAddWithItsNumberCountedShownInAddOnce() {
        val window = window(trackLink())
        assertEquals("TEST 0001", fieldText(ADD_TRACKING))
        assertEquals("", fieldText(ADD_NAME))
        assertEquals("add-parcel", window.get().views.last())
        assertNull(window.get().inbox.add.value)
        assertNull("The link forgotten", window.get().intent.data)
        assertEquals(1, window.get().opened)
        assertEquals(listOf<String?>("add"), counted("track-link-shown"))
        assertFalse(AddLinkWindow.source.actions.contains("parcel-share-received"))

        window.recreate()
        settle()
        assertEquals("TEST 0001", fieldText(ADD_TRACKING))
        assertEquals("Not again as the window turns", listOf<String?>("add"), counted("track-link-shown"))
        assertEquals(0, window.get().opened)
    }

    /**
     * `/track/` is the same link; without a number, or with an empty one, Add opens empty and nothing is counted, as on
     * the iPhone: neither shown nor, once Add saves what was typed in it, added.
     */
    @Test
    fun aLinkToANumberWithoutOneOpensAddEmpty() {
        val window = window(trackLink(number = null, path = "/track/"))
        assertTrue(exists(ADD_PARCEL))
        assertEquals("", fieldText(ADD_TRACKING))
        compose.onNodeWithTag(ADD_CLOSE).performClick()
        settle()

        window.newIntent(trackLink(number = ""))
        settle()
        assertTrue(exists(ADD_PARCEL))
        assertEquals("", fieldText(ADD_TRACKING))
        compose.onNodeWithTag(ADD_TRACKING).performTextReplacement("1Z999AA10123456784")
        compose.onNodeWithTag(ADD_SAVE).performClick()
        settle()
        assertEquals(1, AddLinkWindow.source.additions.size)
        assertEquals(emptyList<String?>(), counted("track-link-shown"))
        assertEquals(emptyList<String?>(), counted("track-link-add"))
    }

    /**
     * The number is the `#` part alone: a query beside it isn't read, a query without one is no link to a number, nor
     * is another path. Those open the window and nothing over it.
     */
    @Test
    fun aLinkToANumberReadsNoQueryAndNoOtherPath() {
        val window = window(trackLink(number = null, path = "/track?tracking=TEST0001"))
        assertFalse(exists(ADD_PARCEL))

        window.newIntent(trackLink(number = "TEST0002", path = "/track?tracking=TEST0001"))
        settle()
        assertTrue(exists(ADD_PARCEL))
        assertEquals("TEST0002", fieldText(ADD_TRACKING))
        compose.onNodeWithTag(ADD_CLOSE).performClick()
        settle()

        window.newIntent(trackLink(path = "/tracking"))
        settle()
        assertFalse(exists(ADD_PARCEL))
        assertEquals(listOf<String?>("add"), counted("track-link-shown"))
        assertEquals("Each counted as a link opened", 3, window.get().opened)
    }

    @Test
    fun anAddLinkIsNotCountedAsALinkToANumber() {
        window(addLink())
        assertEquals("TEST 0001", fieldText(ADD_TRACKING))
        assertEquals(emptyList<String?>(), counted("track-link-shown"))
    }

    /** `.onChange(of: draft) { fill(draft) }`: the number in place of what Add holds, its name included, counted shown. */
    @Test
    fun aLinkToANumberWhileAddIsUpFillsItInPlaceCountedShown() {
        val window = window()
        compose.onNodeWithTag(ADD_BUTTON).performClick()
        settle()
        val opening = deliveries.addition?.id
        compose.onNodeWithTag(ADD_TRACKING).performTextReplacement("TESTTYPED0001")
        compose.onNodeWithTag(ADD_NAME).performTextReplacement("Lamp")
        settle()

        window.newIntent(trackLink())
        settle()
        assertEquals("The same Add", opening, deliveries.addition?.id)
        assertEquals("TEST 0001", fieldText(ADD_TRACKING))
        assertEquals("", fieldText(ADD_NAME))
        assertEquals(listOf<String?>("add"), counted("track-link-shown"))
    }

    /** The parcel saved from Add a link to a number opened is counted added, once, from Add; a window turned on the way. */
    @Test
    fun addSavedFromALinkToANumberIsCountedAdded() {
        val window = window(trackLink(number = "1Z999AA10123456784"))
        window.recreate()
        settle()
        assertEquals("1Z999AA10123456784", fieldText(ADD_TRACKING))
        compose.onNodeWithTag(ADD_SAVE).performClick()
        settle()
        assertFalse(exists(ADD_PARCEL))
        assertEquals(listOf("1Z999AA10123456784"), AddLinkWindow.source.additions.map { it.trackingNumber })
        assertEquals(listOf<String?>("add"), counted("track-link-add"))
        assertEquals(listOf<String?>("add"), counted("track-link-shown"))
    }

    /** Add opened from an add link, from the +, or filled since by another add link, saves uncounted. */
    @Test
    fun addSavedOtherwiseIsNotCountedAsFromALinkToANumber() {
        val window = window(addLink(tracking = "1Z999AA10123456784"))
        compose.onNodeWithTag(ADD_SAVE).performClick()
        settle()
        assertEquals(1, AddLinkWindow.source.additions.size)

        window.newIntent(trackLink(number = "TEST0001"))
        settle()
        window.newIntent(addLink(tracking = "1Z999AA10123456793"))
        settle()
        assertEquals("1Z999AA10123456793", fieldText(ADD_TRACKING))
        compose.onNodeWithTag(ADD_SAVE).performClick()
        settle()
        assertEquals(2, AddLinkWindow.source.additions.size)
        assertEquals(emptyList<String?>(), counted("track-link-add"))
    }

    @Test
    fun aLinkToANumberWaitingWhileTheSessionIsReadIsKeptThroughATurnAndAfterTheProcessEnded() {
        AddLinkWindow.state.value = AuthenticationState.Loading
        val intent = trackLink()
        val window = window(intent)
        assertEquals(true, window.get().inbox.add.value?.trackLink)

        window.recreate()
        settle()
        val restored = window.processEnded(intent)
        assertEquals("TEST 0001", restored.get().inbox.add.value?.trackingInput)
        assertEquals("After the process ended", true, restored.get().inbox.add.value?.trackLink)
        assertEquals(emptyList<String?>(), counted("track-link-shown"))

        session(AuthenticationState.Demo)
        assertEquals("TEST 0001", fieldText(ADD_TRACKING))
        assertEquals(listOf<String?>("add"), counted("track-link-shown"))
    }

    /** The link waits for someone to be in, counted shown only as Add then shows its number. */
    @Test
    fun whileNobodyIsSignedInALinkToANumberWaitsUncountedAndOpensAddOnceSomeoneIs() {
        AddLinkWindow.state.value = AuthenticationState.Loading
        val window = window(trackLink())
        session(AuthenticationState.SignedOut)
        assertEquals(1, window.get().opened)
        assertEquals(emptyList<String?>(), counted("track-link-shown"))

        session(AuthenticationState.Demo)
        assertEquals("TEST 0001", fieldText(ADD_TRACKING))
        assertEquals(listOf<String?>("add"), counted("track-link-shown"))
    }
}
