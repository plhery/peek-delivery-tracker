package com.plhery.peekdeliverytracker.ui.settings

import android.content.Context
import android.graphics.Bitmap
import android.view.View
import androidx.test.core.app.ApplicationProvider
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.ui.settings.ShopImportFixtures.amazon
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.test.advanceTimeBy
import kotlinx.coroutines.test.runTest
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * The window over a shop's page for a sign-in with Google, Facebook or Apple, as [ShopFrame] holds it: where it goes,
 * what closes it, what the page under it does then, and its counts. The iPhone's are in ShopSignInTests.swift.
 */
@RunWith(AndroidJUnit4::class)
class ShopSignInWindowTest {
    private class FakeWindow(override val own: Boolean = false) : ShopSignInWindow {
        var reloads = 0
        var gone = 0
        override val view = View(ApplicationProvider.getApplicationContext<Context>())

        override fun reload() {
            reloads++
        }

        override fun tearDown() {
            gone++
        }
    }

    /** A page the reader doesn't understand. */
    private class FakePage : ShopWebPage {
        override val view = View(ApplicationProvider.getApplicationContext<Context>())

        override fun load(url: String) = Unit

        override fun reload() = Unit

        override fun canGoBack() = false

        override fun goBack() = Unit

        override fun evaluate(script: String, answer: (String?) -> Unit) = answer(null)

        override fun picture(width: Int, answer: (Bitmap?) -> Unit) = answer(null)

        override fun tearDown() = Unit
    }

    private val counted = mutableListOf<String>()
    private val opened = mutableListOf<String>()
    private var connected = 0

    private fun frame(script: String? = null, scope: CoroutineScope? = null): ShopFrame {
        val rules = amazon()
        return ShopFrame(
            rules, rules.sites.first { it.site == "amazon.fr" }, "profile", checking = false, script = script, scope = scope,
            count = { event, spot -> counted += listOfNotNull(event.removePrefix("shop-import-window-"), spot).joinToString(" ") },
            open = { opened += it },
            connected = { connected++ },
        )
    }

    @Test
    fun aWindowIsForASignInWithGoogleFacebookOrApple() {
        assertEquals(ShopSignInAccount.Google, ShopSignInAccount.at(GOOGLE))
        assertEquals(ShopSignInAccount.Facebook, ShopSignInAccount.at("https://www.facebook.com/v19.0/dialog/oauth?client_id=1"))
        assertEquals(ShopSignInAccount.Facebook, ShopSignInAccount.at("https://m.facebook.com/login.php"))
        assertEquals(ShopSignInAccount.Apple, ShopSignInAccount.at("https://appleid.apple.com/auth/authorize"))
        for (other in listOf(
            "https://www.facebook.com/ashop", "https://www.google.com/maps", "https://www.apple.com/",
            "http://accounts.google.com/", "https://accounts.google.com.off.example/", "not an address",
        )) assertNull(other, ShopSignInAccount.at(other))
    }

    @Test
    fun itGoesToTheirSitesAndTheShopsDomainsAlone() {
        val frame = frame()
        for (kept in listOf(
            GOOGLE, "https://accounts.youtube.com/accounts/SetSID", "https://accounts.google.fr/x", "https://accounts.google.co.uk/x",
            "https://myaccount.google.com/", "https://m.facebook.com/login.php", "https://www.amazon.fr/ap/signin",
            "https://sign-in.amazon.fr/callback", "https://www.amazon.co.uk/ap/signin", "https://www.amazon.fr/callback?state={1|2}",
        )) assertTrue(kept, frame.keeps(kept))
        for (stopped in listOf(
            "https://off.example/", "http://accounts.google.com/", "https://accounts.google.evil/", "https://www.youtube.com/",
            "https://notgoogle.com/", "https://other.fr/", "https://other.co.uk/", "https://notamazon.fr/",
            "https://accounts.google.com:8443/", "https://www.amazon.fr@off.example/", "intent://scan#Intent;end",
        )) assertFalse(stopped, frame.keeps(stopped))
        assertFalse(frame.pageKeeps(GOOGLE))
    }

    /** The page's own trip opens a window for a sign-in alone, theirs or the shop's own step before it. */
    @Test
    fun thePagesOwnTripToASignInTakesAWindow() {
        val frame = frame()
        assertTrue(frame.takes(GOOGLE))
        assertTrue(frame.takes("https://thirdparty.amazon.fr/login.htm"))
        for (page in listOf(
            "https://www.amazon.fr/ap/signin", "https://help.amazon.fr/orders?next=login", "https://www.facebook.com/ashop",
            "https://off.example/login", "https://other.co.uk/login",
        )) assertFalse(page, frame.takes(page))
    }

    @Test
    fun aSignInInAWindowConnectsTheSiteAndEachStepCountsOnce() {
        val frame = frame()
        frame.at("https://www.amazon.fr/ap/signin", error = false)
        val window = FakeWindow()
        frame.opened(window)
        assertTrue(counted.isEmpty())
        frame.at(window, GOOGLE)
        frame.at(window, "https://accounts.google.com/v3/signin/challenge/pwd")
        assertEquals("accounts.google.com", frame.host)
        frame.reload()
        assertEquals(1, window.reloads)
        frame.progress(70)
        frame.progress(window, 30)
        assertEquals(30, frame.shownProgress)
        frame.at(window, "https://www.amazon.fr/third-party")
        frame.closed(window)
        assertNull(frame.window)
        assertEquals(1, window.gone)
        assertEquals("www.amazon.fr", frame.host)
        assertEquals(70, frame.shownProgress)
        // The page under it goes on by itself.
        assertEquals(0, frame.attempt)
        frame.at(FakeShop.ORDERS, error = false)
        assertEquals(1, connected)
        assertEquals(listOf("shown google", "back google", "connected google"), counted)
    }

    /** The orders count for the last window alone: here one the reader gave up. */
    @Test
    fun ordersAfterAWindowTheReaderClosedCountForNone() {
        val frame = frame()
        val google = FakeWindow()
        frame.opened(google)
        frame.at(google, GOOGLE)
        frame.closed(google)
        val facebook = FakeWindow()
        frame.opened(facebook)
        frame.at(facebook, "https://m.facebook.com/login.php")
        frame.closeWindow()
        frame.at(FakeShop.ORDERS, error = false)
        assertEquals(1, connected)
        assertEquals(listOf("shown google", "back google", "shown facebook"), counted)
    }

    /**
     * A window that comes to the orders closes, and so does one the page itself was on its way to: the page starts again
     * at the orders. What a closed window says is heard no more.
     */
    @Test
    fun thePageStartsAgainAfterItsWindow() {
        val frame = frame()
        val orders = FakeWindow()
        frame.opened(orders)
        frame.at(orders, GOOGLE)
        frame.at(orders, FakeShop.ORDERS)
        assertNull(frame.window)
        assertEquals(1, frame.attempt)

        val own = FakeWindow(own = true)
        frame.opened(own)
        frame.at(own, GOOGLE)
        frame.closeWindow()
        assertEquals(2, frame.attempt)
        frame.at(own, GOOGLE, refused = true)
        frame.failed(own)
        assertFalse(frame.failed)
        assertNull(frame.refusedBy)
        assertEquals(listOf("shown google", "back google", "shown google"), counted)

        // It came straight back signed in.
        val straight = FakeWindow(own = true)
        frame.opened(straight)
        frame.at(straight, FakeShop.ORDERS)
        assertEquals(3, frame.attempt)

        // The reader closes one that came back and stayed: they may be signed in.
        val back = FakeWindow()
        frame.opened(back)
        frame.at(back, GOOGLE)
        frame.at(back, "https://www.amazon.fr/")
        frame.closeWindow()
        assertEquals(4, frame.attempt)

        val last = FakeWindow(own = true)
        frame.opened(last)
        frame.left()
        val late = FakeWindow()
        frame.opened(late)
        assertNull(frame.window)
        assertEquals(listOf(1, 1), listOf(last.gone, late.gone))
        assertEquals(4, frame.attempt)
        assertEquals(0, connected)
    }

    /** A window the page writes in itself has the page's own address, and an empty one after a sign-in is the shop's again. */
    @Test
    fun aWindowThePageWritesInIsTheShops() {
        val frame = frame()
        frame.at("https://www.amazon.fr/ap/signin", error = false)
        val window = FakeWindow()
        frame.opened(window)
        frame.at(window, "about:blank")
        frame.at(window, FakeShop.ORDERS)
        assertEquals(window, frame.window)
        assertEquals(0, frame.attempt)
        frame.at(window, GOOGLE)
        assertEquals("accounts.google.com", frame.host)
        frame.at(window, "about:blank#x")
        assertEquals("www.amazon.fr", frame.host)
        frame.elsewhere(window, AWAY, followed = false)
        assertEquals(window, frame.window)
        assertTrue(opened.isEmpty())
    }

    /** The orders page under a window waits for the reader, however long they take in it. */
    @Test
    fun anOrdersPageUnderAWindowWaits() = runTest {
        val frame = frame(script = "reader", scope = backgroundScope)
        frame.page = FakePage()
        frame.at(FakeShop.ORDERS, error = false)
        frame.opened(FakeWindow())
        advanceTimeBy(60_000)
        assertEquals(0, connected)
        frame.closeWindow()
        advanceTimeBy(31_000)
        assertEquals(1, connected)
    }

    /** The page starts again after its window: the orders page it was reading connects nothing, the next one does. */
    @Test
    fun anOrdersPageThatStartsAgainIsReadAfresh() = runTest {
        val frame = frame(script = "reader", scope = backgroundScope)
        frame.page = FakePage()
        frame.at(FakeShop.ORDERS, error = false)
        frame.opened(FakeWindow(own = true))
        frame.closeWindow()
        assertEquals(1, frame.attempt)
        advanceTimeBy(60_000)
        assertEquals(0, connected)
        frame.at(FakeShop.ORDERS, error = false)
        advanceTimeBy(31_000)
        assertEquals(1, connected)
    }

    @Test
    fun aRefusalClosesTheWindowAndIsSaidUntilAnotherOpens() {
        val frame = frame()
        for ((url, refused) in listOf(
            "https://accounts.google.com/v3/signin/rejected?rrk=46" to false,
            "https://accounts.google.com/signin/oauth/error/v2" to false,
            "https://accounts.google.com/v3/signin/identifier" to true,
        )) for (first in listOf(true, false)) {
            counted.clear()
            val window = FakeWindow()
            frame.opened(window)
            assertNull(frame.refusedBy)
            if (!first) frame.at(window, GOOGLE)
            frame.at(window, url, refused)
            assertNull(url, frame.window)
            assertEquals(url, ShopSignInAccount.Google, frame.refusedBy)
            assertEquals(listOf("shown google", "refused google"), counted)
        }
        // The shop's own refusal isn't Facebook's.
        val facebook = FakeWindow()
        frame.opened(facebook)
        frame.at(facebook, "https://m.facebook.com/login.php")
        frame.at(facebook, "https://www.amazon.fr/third-party", refused = true)
        assertNull(frame.refusedBy)
        assertNotNull(frame.window)
    }

    /**
     * A window that turns out to be for another site closes, and that site opens in the browser; so does a link off a
     * sign-in the reader follows, with the window kept. One whose page didn't load closes, and the frame says so.
     */
    @Test
    fun aWindowOffTheSignInOpensInTheBrowser() {
        val frame = frame()
        val empty = FakeWindow()
        frame.opened(empty)
        frame.elsewhere(empty, AWAY, followed = false)
        assertNull(frame.window)
        assertEquals(listOf(AWAY), opened)

        val window = FakeWindow()
        frame.opened(window)
        frame.at(window, GOOGLE)
        frame.elsewhere(window, AWAY, followed = false)
        assertEquals(listOf(AWAY), opened)
        frame.elsewhere(window, AWAY, followed = true)
        frame.elsewhere(window, "intent://scan#Intent;end", followed = true)
        assertEquals(listOf(AWAY, AWAY), opened)
        // A form posted off it goes nowhere, unless it was sent on there: then the window goes too.
        frame.nowhere(window)
        assertNotNull(frame.window)
        frame.at(window, AWAY)
        assertNull(frame.window)

        val posted = FakeWindow()
        frame.opened(posted)
        frame.nowhere(posted)
        assertNull(frame.window)
        assertEquals(listOf(AWAY, AWAY), opened)

        val lost = FakeWindow(own = true)
        frame.opened(lost)
        frame.failed(lost)
        assertNull(frame.window)
        assertTrue(frame.failed)
        assertEquals(0, frame.attempt)
    }

    private companion object {
        const val GOOGLE = "https://accounts.google.com/v3/signin/identifier"
        const val AWAY = "https://off.example/"
    }
}
