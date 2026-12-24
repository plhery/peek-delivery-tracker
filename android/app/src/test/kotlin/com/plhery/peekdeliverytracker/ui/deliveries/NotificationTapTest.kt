package com.plhery.peekdeliverytracker.ui.deliveries

import android.content.Intent
import android.net.Uri
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.hasContentDescription
import androidx.compose.ui.test.hasTestTag
import androidx.compose.ui.test.junit4.v2.createEmptyComposeRule
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.performClick
import androidx.test.core.app.ApplicationProvider
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.core.AuthUser
import com.plhery.peekdeliverytracker.core.AuthenticationState
import com.plhery.peekdeliverytracker.core.ParcelLinkClaim
import com.plhery.peekdeliverytracker.core.ParcelLinkRoute
import com.plhery.peekdeliverytracker.core.PushKind
import com.plhery.peekdeliverytracker.platform.AppNotifications
import com.plhery.peekdeliverytracker.platform.notificationTap
import com.plhery.peekdeliverytracker.ui.PHONE
import com.plhery.peekdeliverytracker.ui.RootHost
import com.plhery.peekdeliverytracker.ui.arrival.UnlockReason
import com.plhery.peekdeliverytracker.ui.passport.PASSPORT_ACCOUNT_BUTTON
import com.plhery.peekdeliverytracker.ui.settings.SETTINGS_SHEET
import java.util.UUID
import kotlinx.coroutines.CompletableDeferred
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

/** A window of the app as far as a notification opened goes: its own inbox, the kinds it counted, and its screens. */
class NotifiedWindow : ComponentActivity() {
    val views = mutableListOf<String>()
    val opened = mutableListOf<PushKind>()
    lateinit var inbox: DeliveriesInbox
    internal lateinit var deliveries: DeliveriesState

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        inbox = DeliveriesInbox.of(this, sharedDraftWaiting = { sharedDraftWaits }, notificationOpened = { opened += it })
        setContent {
            CompositionLocalProvider(LocalDeliveriesState provides { deliveries = it }) {
                RootHost(state = state, onView = { views += it }, source = source, inbox = inbox, links = links)
            }
        }
    }

    companion object {
        var state: AuthenticationState = AuthenticationState.Demo
        var links: FakeParcelLinks? = null
        var source: FakeDeliveries? = null
        var sharedDraftWaits = false
    }
}

/** A sheet, by its tag, and how it comes up over the deliveries. */
private data class LeftOpen(val sheet: String, val cover: DeliveriesState.() -> Unit)

/**
 * A notification opened (C-W15, A-W04, A-L10): the window opens with the push's data, whether it starts the window
 * or comes to it, and follows it once. A parcel's opens on the deliveries; a link's opens its sheet, or the parcel among
 * this phone's parcels when nobody is signed in and this phone follows it, once the session is read; the window made
 * again doesn't follow it again, and its intent forgets the push's data. A friend or a link still waiting is kept
 * through a turn and after Android ended the process. An intent any app could send, with a notification's action and
 * data, is followed by nothing. Each tap is counted once, by its kind, where it arrives ([NotifiedWindow.opened]), and
 * one that names no kind not at all; friends' are revealed in FriendsTest, the app's counts in ParcelLinkActivityTest.
 */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = PHONE)
class NotificationTapTest {
    @get:Rule
    val compose = createEmptyComposeRule()

    private val parcel = DemoCards.parcel("Kind of Blue").id
    private val link = LinkFixtures.viewer().link.id
    private val friend = UUID(0, 303)

    @Before
    fun start() {
        NotifiedWindow.state = AuthenticationState.Demo
        NotifiedWindow.links = null
        NotifiedWindow.source = null
        NotifiedWindow.sharedDraftWaits = false
    }

    /**
     * What opening the notification of the push with data `data` starts, as the app posts it: the test's window takes
     * it as it is, the alias the app's window answers to included.
     */
    private fun tapped(data: Map<String, String>): Intent = notificationTap(data)

    private fun parcelPush(kind: String? = "delivery", id: UUID = parcel) =
        mapOf("title" to "Kind of Blue", "body" to "Out for delivery", "parcel_id" to "$id") + listOfNotNull(kind?.let { "push_kind" to it })

    private fun linkPush() = mapOf("title" to "Books", "body" to "Delivered", "link_id" to link, "push_kind" to "link")

    private fun friendPush() =
        mapOf("title" to "Peek", "body" to "A friend accepted your invitation", "kind" to "friend_accepted", "friend_id" to "$friend", "push_kind" to "friend")

    /** Of the packages a read of a shop's site added while the app was closed, as the phone itself posts it. */
    private fun shopPush() = mapOf("title" to "Amazon", "body" to "2 parcels added", "kind" to "shop_found", "shop_site" to "amazon.fr")

    /**
     * Android ending the process while the window is in the background, and starting it again as it comes back: its
     * first intent, the push's data included, and what it saved.
     */
    private fun ActivityController<NotifiedWindow>.processEnded(intent: Intent): ActivityController<NotifiedWindow> {
        val saved = Bundle()
        pause().stop().saveInstanceState(saved)
        destroy()
        return Robolectric.buildActivity(NotifiedWindow::class.java, intent).setup(saved).also { settle() }
    }

    private fun window(intent: Intent? = null): ActivityController<NotifiedWindow> =
        (if (intent == null) Robolectric.buildActivity(NotifiedWindow::class.java) else Robolectric.buildActivity(NotifiedWindow::class.java, intent))
            .setup()
            .also { settle() }

    private fun settle() {
        compose.mainClock.advanceTimeBy(1_000)
        compose.waitForIdle()
    }

    private fun links(session: AuthenticationState): FakeParcelLinks = FakeParcelLinks(session = session).also { NotifiedWindow.links = it }

    private fun exists(tag: String): Boolean = compose.onAllNodes(hasTestTag(tag)).fetchSemanticsNodes().isNotEmpty()

    private fun tab(label: String) {
        compose.onNode(hasContentDescription(label) and SemanticsMatcher.expectValue(SemanticsProperties.Role, Role.Tab)).performClick()
        settle()
    }

    @Test
    fun aParcelsNotificationThatStartsTheWindowOpensTheParcel() {
        val window = window(tapped(parcelPush()))
        assertEquals(listOf("parcel"), window.get().views)
        assertEquals(listOf(PushKind.Delivery), window.get().opened)
        assertNull(window.get().inbox.parcel.value)
        assertNull("The push's data forgotten", AppNotifications.payload(window.get().intent))
    }

    @Test
    fun aParcelsNotificationThatComesToTheWindowOpensTheParcelThere() {
        val window = window()
        window.newIntent(tapped(parcelPush()))
        settle()
        assertEquals(listOf("parcel"), window.get().views)
        assertEquals(listOf(PushKind.Delivery), window.get().opened)
    }

    /**
     * Made again (a turn), the window gets what it saved and the intent it held last, which Android hands over
     * (`Activity.setIntent`'s survives a relaunch; Robolectric's recreate hands the first intent again): that intent
     * no longer carries the push.
     */
    @Test
    fun theWindowMadeAgainDoesNotFollowItAgain() {
        val first = window(tapped(parcelPush()))
        first.get().onBackPressedDispatcher.onBackPressed()
        settle()
        val saved = Bundle()
        first.pause().stop().saveInstanceState(saved)
        val held = first.get().intent
        first.destroy()
        val again = Robolectric.buildActivity(NotifiedWindow::class.java, held).setup(saved).also { settle() }
        assertNull("The push's data forgotten", AppNotifications.payload(again.get().intent))
        assertEquals(emptyList<String>(), again.get().views)
        assertEquals(emptyList<PushKind>(), again.get().opened)
    }

    /**
     * Recents starting the window again after the phone restarted, with nothing saved: Android hands over the intent
     * that began the task, the push's data still in it, marked as launched from history. It isn't followed again.
     */
    @Test
    fun recentsAfterARestartDoesNotFollowItAgain() {
        val again = window(tapped(parcelPush()).addFlags(Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY))
        assertEquals(emptyList<String>(), again.get().views)
        assertEquals(emptyList<PushKind>(), again.get().opened)
    }

    /** `pendingFriendID` while nobody is signed in: kept through a turn and after Android ended the process, counted once. */
    @Test
    fun aFriendWaitingIsKeptThroughATurnAndAfterTheProcessEnded() {
        NotifiedWindow.state = AuthenticationState.Welcome
        val intent = tapped(friendPush())
        val window = window(intent)
        assertEquals(friend, window.get().inbox.notifiedFriend.value)
        assertEquals(listOf(PushKind.Friend), window.get().opened)

        window.recreate()
        settle()
        assertEquals("Through a turn", friend, window.get().inbox.notifiedFriend.value)
        assertEquals(emptyList<PushKind>(), window.get().opened)

        val restored = window.processEnded(intent)
        assertEquals("After the process ended", friend, restored.get().inbox.notifiedFriend.value)
        assertEquals(emptyList<PushKind>(), restored.get().opened)
    }

    /** `pendingLinkID` while the session is read: kept through a turn and after Android ended the process, then opened. */
    @Test
    fun aLinkWaitingIsKeptThroughATurnAndAfterTheProcessEnded() {
        NotifiedWindow.state = AuthenticationState.Welcome
        val links = links(AuthenticationState.Loading)
        val intent = tapped(linkPush())
        val window = window(intent)
        assertEquals(link, window.get().inbox.notifiedLink.value)
        assertEquals(listOf(PushKind.Link), window.get().opened)

        window.recreate()
        settle()
        assertEquals("Through a turn", link, window.get().inbox.notifiedLink.value)

        val restored = window.processEnded(intent)
        assertEquals("After the process ended", link, restored.get().inbox.notifiedLink.value)
        assertNull(links.links.route)
        compose.runOnIdle { links.session.value = AuthenticationState.Welcome }
        settle()
        assertEquals(ParcelLinkRoute(id = link), links.links.route)
        assertEquals("Counted where the tap arrived, not again", emptyList<String>(), links.actions)
        assertEquals(emptyList<PushKind>(), restored.get().opened)
    }

    /** An intent any app can send the window, with a notification's action and data: nothing opens, nothing is counted. */
    @Test
    fun anIntentWithANotificationsDataFromElsewhereIsNotFollowed() {
        NotifiedWindow.state = AuthenticationState.Welcome
        val links = links(AuthenticationState.Welcome)
        val forged = Intent(tapped(parcelPush())).setClass(ApplicationProvider.getApplicationContext(), NotifiedWindow::class.java)
        val window = window(forged)
        window.newIntent(Intent(tapped(linkPush())).setComponent(forged.component))
        settle()
        assertEquals(emptyList<String>(), window.get().views)
        assertEquals(emptyList<PushKind>(), window.get().opened)
        assertNull(links.links.route)
        assertEquals(emptyList<String>(), links.actions)
    }

    @Test
    fun aLinksNotificationOpensItsSheetCounted() {
        NotifiedWindow.state = AuthenticationState.Welcome
        val links = links(AuthenticationState.Welcome)
        val window = window(tapped(linkPush()))
        assertEquals(ParcelLinkRoute(id = link), links.links.route)
        assertEquals("Counted where the tap arrived, not again", emptyList<String>(), links.actions)
        assertEquals(0, links.deviceParcelsShown)
        assertEquals(listOf(PushKind.Link), window.get().opened)
        assertNull(window.get().inbox.notifiedLink.value)
    }

    @Test
    fun aLinksNotificationForAParcelThisPhoneFollowsOpensItAmongThisPhonesParcels() {
        NotifiedWindow.state = AuthenticationState.Welcome
        val links = links(AuthenticationState.Welcome).apply { followedLinks[link] = parcel }
        val window = window(tapped(linkPush()))
        assertNull(links.links.route)
        assertEquals(1, links.deviceParcelsShown)
        assertEquals("Counted where the tap arrived, not again", emptyList<String>(), links.actions)
        assertEquals(listOf("parcel"), window.get().views)
    }

    @Test
    fun signedInALinksNotificationAlwaysOpensItsSheet() {
        val reader = AuthenticationState.SignedIn(AuthUser(UUID(0, 5), email = "reader@example.com"))
        NotifiedWindow.state = reader
        val links = links(reader).apply { followedLinks[link] = parcel }
        window(tapped(linkPush()))
        assertEquals(ParcelLinkRoute(id = link), links.links.route)
        assertEquals(0, links.deviceParcelsShown)
        assertEquals("Counted where the tap arrived, not again", emptyList<String>(), links.actions)
    }

    @Test
    fun aLinksNotificationWaitsForTheSession() {
        NotifiedWindow.state = AuthenticationState.Welcome
        val links = links(AuthenticationState.Loading)
        val window = window(tapped(linkPush()))
        assertNull(links.links.route)
        assertEquals(link, window.get().inbox.notifiedLink.value)
        compose.runOnIdle { links.session.value = AuthenticationState.Welcome }
        settle()
        assertEquals(ParcelLinkRoute(id = link), links.links.route)
        assertNull(window.get().inbox.notifiedLink.value)
    }

    /** A shared parcel's sheet left open, then a parcel, the list, Add or another app's text asked for: the sheet goes, so what was asked for shows. */
    @Test
    fun whatIsAskedForWhileALinksSheetIsOpenShowsWithoutIt() {
        val links = links(AuthenticationState.Demo)
        val window = window()
        fun app(url: String) = Intent(Intent.ACTION_VIEW, Uri.parse(url))
        val asks = listOf(
            tapped(parcelPush()), tapped(shopPush()), app("peekdeliverytracker://parcel/$parcel"), app("peekdeliverytracker://parcels"),
            app("peekdeliverytracker://add?trackingNumber=TEST0001"),
        )
        for (ask in asks) {
            compose.runOnIdle { links.links.open(ParcelLinkRoute(id = link)) }
            settle()
            window.newIntent(ask)
            settle()
            assertNull("${ask.data ?: "A parcel's notification"}", links.links.route)
        }
        compose.runOnIdle { links.links.open(ParcelLinkRoute(id = link)) }
        settle()
        window.pause()
        NotifiedWindow.sharedDraftWaits = true
        window.resume()
        settle()
        assertNull("Another app's text", links.links.route)
    }

    /** A sheet left open over a parcel's page: that parcel's notification, or another's, shows the page without it. */
    @Test
    fun aParcelsNotificationPutsAwayTheSheetLeftOpenOverAPage() {
        val gift = DemoCards.parcel("Birthday gift")
        val sheets = listOf(
            LeftOpen(PARCEL_SHARE) { shareOnPage(gift.id, focus = null) },
            LeftOpen(CHANGE_CARRIER_SHEET) { editCarrier(gift.id) },
            LeftOpen(PARCEL_NOTE_SHEET) { openNote(gift, pageId = gift.id) },
            LeftOpen(PEEK_AI_SHEET) { peekAiOpened.value = "${gift.id}" },
        )
        val window = window()
        for ((sheet, cover) in sheets) {
            for (notified in listOf(gift.id, parcel)) {
                compose.runOnIdle { window.get().deliveries.show(gift.id) }
                settle()
                compose.runOnIdle { window.get().deliveries.cover() }
                settle()
                assertTrue(sheet, exists(sheet))
                window.newIntent(tapped(parcelPush(id = notified)))
                settle()
                assertFalse("$sheet, by ${if (notified == gift.id) "its own parcel" else "another"}", exists(sheet))
                assertEquals(sheet, notified, window.get().deliveries.navigator.navigation.shown)
            }
        }
    }

    /**
     * A sheet left open over the list: a parcel's notification opens the parcel without it, and a friend's brings Friends
     * forward without it, nor does it come back with the deliveries.
     */
    @Test
    fun aNotificationPutsAwayTheSheetLeftOpenOverTheList() {
        val source = FakeDeliveries(DemoCards.parcels(), AuthenticationState.Demo).also { NotifiedWindow.source = it }
        val gift = DemoCards.parcel("Birthday gift")
        val sheets = listOf(
            LeftOpen(ADD_PARCEL) { add() },
            LeftOpen(SETTINGS_SHEET) { account() },
            LeftOpen(PARCEL_NOTE_SHEET) { openNote(gift, pageId = null) },
        )
        val window = window()
        for ((sheet, cover) in sheets) {
            compose.runOnIdle { window.get().deliveries.cover() }
            settle()
            assertTrue(sheet, exists(sheet))
            window.newIntent(tapped(parcelPush()))
            settle()
            assertFalse("$sheet, by a parcel", exists(sheet))
            assertEquals(sheet, parcel, window.get().deliveries.navigator.navigation.shown)

            compose.runOnIdle { window.get().deliveries.showList() }
            settle()
            compose.runOnIdle { window.get().deliveries.cover() }
            settle()
            assertTrue(sheet, exists(sheet))
            compose.runOnIdle { source.friendsActivity.reveal(friend) }
            settle()
            assertFalse("$sheet, by a friend", exists(sheet))
            assertFalse(sheet, exists(PARCEL_LIST))
            tab("Deliveries")
            assertTrue(sheet, exists(PARCEL_LIST))
            assertFalse("$sheet, back on the deliveries", exists(sheet))
        }
    }

    /** Settings left open over the passport: a parcel's notification puts it away, and it isn't there on the way back. */
    @Test
    fun aParcelsNotificationPutsAwaySettingsLeftOpenOverThePassport() {
        val window = window()
        tab("Passport")
        compose.onNodeWithTag(PASSPORT_ACCOUNT_BUTTON).performClick()
        settle()
        assertTrue(exists(SETTINGS_SHEET))
        window.newIntent(tapped(parcelPush()))
        settle()
        assertFalse(exists(SETTINGS_SHEET))
        assertEquals(parcel, window.get().deliveries.navigator.navigation.shown)
        compose.runOnIdle { window.get().deliveries.showList() }
        settle()
        tab("Passport")
        assertFalse(exists(SETTINGS_SHEET))
    }

    /**
     * What a shop's read found, opened on another tab: the deliveries come forward, whose reads on opening show the
     * shop's list, and it waits for them through a turn and after Android ended the process.
     */
    @Test
    fun aShopsNotificationBringsTheDeliveriesForwardAndItsListWaits() {
        val window = window()
        tab("Passport")
        assertFalse(exists(PARCEL_LIST))
        val intent = tapped(shopPush())
        window.newIntent(intent)
        settle()
        assertTrue(exists(PARCEL_LIST))
        assertEquals("amazon.fr", window.get().inbox.notifiedShopFound.value)
        window.recreate()
        settle()
        assertEquals("Through a turn", "amazon.fr", window.get().inbox.notifiedShopFound.value)
        assertEquals("After the process ended", "amazon.fr", window.processEnded(intent).get().inbox.notifiedShopFound.value)
    }

    /** The sheet that asks a guest to sign in, left open: a parcel's notification puts it away. */
    @Test
    fun aParcelsNotificationPutsTheUnlockSheetAway() {
        val source = FakeDeliveries(DemoCards.parcels(), AuthenticationState.Demo).also { NotifiedWindow.source = it }
        val window = window()
        compose.runOnIdle { source.unlock.ask(UnlockReason.Several) }
        settle()
        window.newIntent(tapped(parcelPush()))
        settle()
        assertNull(source.unlock.reason)
        assertEquals(listOf("parcel"), window.get().views)
    }

    /** A friend's invitation opened over a shared parcel's sheet left open: the sheet goes, so the invitation shows. */
    @Test
    fun aFriendsInvitationShowsWithoutTheLinksSheetLeftOpen() {
        val source = FakeDeliveries(DemoCards.parcels(), AuthenticationState.Demo).also { NotifiedWindow.source = it }
        val links = links(AuthenticationState.Demo)
        window()
        compose.runOnIdle { links.links.open(ParcelLinkRoute(id = link)) }
        settle()
        compose.runOnIdle { assertTrue(source.invitation.open("$INVITATION_BASE/invite#Qa3vT8nL5wZ1pR7k")) }
        settle()
        assertNull(links.links.route)
    }

    /** The sheet adding its parcel can't be closed: it goes on its own, once the parcel is in. */
    @Test
    fun aLinksSheetAddingItsParcelStays() {
        val links = links(AuthenticationState.Demo)
        val window = window()
        val added = CompletableDeferred<ParcelLinkClaim>()
        links.keeping = { added.await() }
        compose.runOnIdle { links.links.open(ParcelLinkRoute(id = link)) }
        settle()
        compose.runOnIdle { links.sheet.add(links) }
        settle()
        window.newIntent(tapped(parcelPush()))
        settle()
        assertEquals(ParcelLinkRoute(id = link), links.links.route)
        added.complete(ParcelLinkClaim.Unavailable)
        settle()
    }

    /**
     * Each kind the server names is counted as itself: a parcel added from an email or by an assistant, or one whose last
     * day to collect is tomorrow, opens as a parcel's.
     */
    @Test
    fun eachKindIsCountedAsItself() {
        for (kind in listOf("delivery", "email-added", "assistant-added", "pickup-reminder")) {
            val window = window(tapped(parcelPush(kind)))
            assertEquals(listOf("parcel"), window.get().views)
            assertEquals(listOfNotNull(PushKind(remoteNotification = mapOf("push_kind" to kind))), window.get().opened)
            window.pause().stop().destroy()
        }
    }

    /** The test notification, or one posted before the server named its kind: followed, and not counted. */
    @Test
    fun aNotificationWithoutAKindOpensUncounted() {
        val window = window(tapped(parcelPush(kind = null)))
        assertEquals(listOf("parcel"), window.get().views)
        assertEquals(emptyList<PushKind>(), window.get().opened)
    }
}
