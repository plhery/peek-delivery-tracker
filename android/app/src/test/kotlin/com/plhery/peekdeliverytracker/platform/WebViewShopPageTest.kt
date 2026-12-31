package com.plhery.peekdeliverytracker.platform

import android.content.Context
import android.net.Uri
import android.net.http.SslCertificate
import android.net.http.SslError
import android.os.Handler
import android.os.Looper
import android.view.ViewGroup
import android.webkit.CookieManager
import android.webkit.SslErrorHandler
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.widget.FrameLayout
import androidx.test.core.app.ApplicationProvider
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.core.api.ShopReadFailure
import com.plhery.peekdeliverytracker.core.api.ShopReadFailureReason
import com.plhery.peekdeliverytracker.ui.settings.ShopSignInWindow
import com.plhery.peekdeliverytracker.ui.settings.ShopWebEvents
import com.plhery.peekdeliverytracker.ui.settings.ShopWindows
import java.io.ByteArrayInputStream
import java.util.Date
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.Shadows.shadowOf
import org.robolectric.shadow.api.Shadow

/**
 * A shop's page as [shopPage] sets it up, on Robolectric's WebView and profiles a test stands in for: its profile set
 * before anything else, a browser's defaults, the main frame kept on the shop's site (a link the reader followed off it
 * opening in the browser), what the frame hears, and the teardown. On a made-up shop.
 */
@RunWith(AndroidJUnit4::class)
class WebViewShopPageTest {
    private val context = ApplicationProvider.getApplicationContext<Context>()
    private val heard = mutableListOf<String>()
    private val events = object : ShopWebEvents {
        override fun at(url: String, error: Boolean) {
            heard += if (error) "error at $url" else "at $url"
        }

        override fun progress(percent: Int) {
            heard += "progress $percent"
        }

        override fun failed() {
            heard += "failed"
        }

        override fun elsewhere(url: String) {
            heard += "elsewhere $url"
        }

        override fun waiting(on: Boolean) {
            waits += on
        }

        override fun refused() {
            heard += "refused"
        }

        override val windows get() = held
    }
    private var held: ShopWindows? = null
    private val waits = mutableListOf<Boolean>()
    private val keeps = { url: String -> url.startsWith("https://www.shop.example/") }
    private val profiles = object : ShopProfiles {
        val used = mutableListOf<String>()
        override var apart = true

        override fun use(web: WebView, profile: String): CookieManager {
            // Nothing has touched the WebView yet, as a profile must be set first.
            assertNull(shadowOf(web).webViewClient)
            used += profile
            return CookieManager.getInstance()
        }
    }
    private val web = WebView(context)

    @Test
    fun theWebViewIsInItsProfileWithABrowsersDefaultsAndLoadsOnlyWhenAsked() {
        val page = shopPage(web, "shop-shop.example-synthetic", keeps, events, profiles)
        assertEquals(listOf("shop-shop.example-synthetic"), profiles.used)
        val settings = web.settings
        assertTrue(settings.javaScriptEnabled)
        assertTrue(settings.domStorageEnabled)
        assertFalse(settings.allowFileAccess)
        assertFalse(settings.allowContentAccess)
        assertFalse(settings.javaScriptCanOpenWindowsAutomatically)
        assertFalse(settings.supportMultipleWindows())
        assertTrue(settings.supportZoom())
        assertTrue(settings.builtInZoomControls)
        assertFalse(settings.displayZoomControls)
        assertTrue(CookieManager.getInstance().acceptCookie())
        assertEquals(android.graphics.Color.WHITE, shadowOf(web).backgroundColor)
        assertTrue(shadowOf(web).webViewClient is ShopClient)
        assertNull(shadowOf(web).lastLoadedUrl)
        page.load("https://www.shop.example/orders")
        assertEquals("https://www.shop.example/orders", shadowOf(web).lastLoadedUrl)
    }

    /**
     * A shop whose phone pages can't be read (`computer` in its rules) is told a computer's Chrome of the WebView's
     * version; any other keeps the WebView's own user agent.
     */
    @Test
    fun aShopAskingForAComputersPagesIsToldAComputersChrome() {
        val phone = web.settings.userAgentString
        shopPage(web, "profile", keeps, events, profiles)
        assertEquals(phone, web.settings.userAgentString)
        val computer = WebView(context)
        shopPage(computer, "profile", keeps, events, profiles, computer = true)
        assertEquals(computerUserAgent(phone), computer.settings.userAgentString)
        assertEquals(
            "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36",
            computerUserAgent(
                "Mozilla/5.0 (Linux; Android 16; Pixel 9 Build/BP2A.250605.031; wv) AppleWebKit/537.36 (KHTML, like Gecko) " +
                    "Version/4.0 Chrome/143.0.7499.34 Mobile Safari/537.36",
            ),
        )
    }

    @Test
    fun theMainFrameStaysOnTheSiteAndALinkTheReaderFollowedOffItOpensInTheBrowser() {
        val client = ShopClient(keeps, events)
        assertFalse(client.shouldOverrideUrlLoading(web, link("https://www.shop.example/signin", mainFrame = true)))
        // A frame of the page is the shop's business.
        assertFalse(client.shouldOverrideUrlLoading(web, link("https://captcha.example/frame", mainFrame = false)))
        assertTrue(heard.isEmpty())
        // Off the site: the reader's link opens in the browser; a page the site sent off it is refused; a script's
        // navigation or another scheme goes nowhere.
        assertTrue(client.shouldOverrideUrlLoading(web, link("https://help.example/", mainFrame = true, gesture = true)))
        assertTrue(client.shouldOverrideUrlLoading(web, link("https://ads.example/", mainFrame = true, gesture = true, redirect = true)))
        assertTrue(client.shouldOverrideUrlLoading(web, link("https://ads.example/", mainFrame = true)))
        assertTrue(client.shouldOverrideUrlLoading(web, link("intent://scan#Intent;end", mainFrame = true, gesture = true)))
        assertTrue(client.shouldOverrideUrlLoading(web, link("http://www.shop.example/signin", mainFrame = true, gesture = true)))
        assertTrue(client.shouldOverrideUrlLoading(web, link("intent://scan#Intent;end", mainFrame = true, redirect = true)))
        assertEquals(listOf("elsewhere https://help.example/", "refused", "elsewhere http://www.shop.example/signin"), heard)
    }

    @Test
    fun aFormPostedOffTheSiteGetsAnEmptyAnswerThatKeepsThePage() {
        val client = ShopClient(keeps, events)
        val refused = client.shouldInterceptRequest(web, link("https://collect.example/form", mainFrame = true, method = "POST"))
        assertEquals(204, refused?.statusCode)
        assertEquals(-1, refused?.data?.read())
        assertNull(client.shouldInterceptRequest(web, link("https://www.shop.example/signin", mainFrame = true, method = "POST")))
        assertNull(client.shouldInterceptRequest(web, link("https://images.example/logo.png", mainFrame = false)))
        shadowOf(Looper.getMainLooper()).idle()
        assertEquals(listOf("refused"), heard)
        assertEquals(listOf(true), waits)
    }

    /** The main frame waits for each page it asks the site for until that page starts, and for none once it is torn down. */
    @Test
    fun theFrameHearsThatThePageWaitsForAnother() {
        val client = ShopClient(keeps, events)
        client.shouldInterceptRequest(web, link("https://www.shop.example/signin", mainFrame = true, method = "POST"))
        client.shouldInterceptRequest(web, link("https://www.shop.example/logo.png", mainFrame = false))
        shadowOf(Looper.getMainLooper()).idle()
        assertEquals(listOf(true), waits)
        client.onPageStarted(web, "https://www.shop.example/orders", null)
        assertEquals(listOf(true, false), waits)
        client.shouldInterceptRequest(web, link("https://www.shop.example/signin", mainFrame = true))
        client.ended = true
        shadowOf(Looper.getMainLooper()).idle()
        assertEquals(listOf(true, false), waits)
    }

    @Test
    fun theFrameHearsWhereTheMainFrameIsAndWhatFailsUntilThePageIsTornDown() {
        val page = shopPage(web, "profile", keeps, events, profiles)
        val client = shadowOf(web).webViewClient as ShopClient
        client.onPageStarted(web, "https://www.shop.example/signin", null)
        client.doUpdateVisitedHistory(web, "https://www.shop.example/orders?page=2", false)
        client.onReceivedError(web, link("https://images.example/logo.png", mainFrame = false), null)
        client.onReceivedError(web, link("https://www.shop.example/orders", mainFrame = true), null)
        shadowOf(web).webChromeClient.onProgressChanged(web, 40)
        assertEquals(
            listOf("at https://www.shop.example/signin", "at https://www.shop.example/orders?page=2", "failed", "progress 40"),
            heard,
        )
        val holder = FrameLayout(context).apply { addView(web) }
        page.tearDown()
        assertEquals(0, holder.childCount)
        assertTrue(shadowOf(web).wasDestroyCalled())
        heard.clear()
        client.onPageStarted(web, "https://www.shop.example/orders", null)
        client.onReceivedError(web, link("https://www.shop.example/orders", mainFrame = true), null)
        assertTrue(heard.isEmpty())
    }

    @Test
    fun aPageTheShopAnsweredWithAnErrorOrThatDidntLoadIsAnErrorsUntilAnotherStarts() {
        val client = ShopClient(keeps, events)
        val orders = "https://www.shop.example/orders"
        // The shop's robot page, an HTTP error with content: it commits at the address asked, as does a script's change.
        client.onReceivedHttpError(web, link("https://images.example/logo.png", mainFrame = false), null)
        client.onReceivedHttpError(web, link(orders, mainFrame = true), null)
        client.onPageStarted(web, orders, null)
        client.doUpdateVisitedHistory(web, orders, false)
        client.doUpdateVisitedHistory(web, "$orders?page=2", false)
        // Asked again, it loads.
        client.onPageStarted(web, orders, null)
        // A failed load's own page commits with no page started.
        client.onReceivedError(web, link(orders, mainFrame = true), null)
        client.doUpdateVisitedHistory(web, orders, false)
        // An HTTP error on the way to a page that started elsewhere (a redirect after it) leaves that page alone.
        client.onReceivedHttpError(web, link(orders, mainFrame = true), null)
        client.onPageStarted(web, "https://www.shop.example/signin", null)
        client.doUpdateVisitedHistory(web, "https://www.shop.example/signin", false)
        assertEquals(
            listOf(
                "error at $orders", "error at $orders", "error at $orders?page=2",
                "at $orders",
                "failed", "error at $orders",
                "at https://www.shop.example/signin", "at https://www.shop.example/signin",
            ),
            heard,
        )
    }

    /** Why a page didn't come: a host at most, and nothing once another starts. */
    @Test
    fun thePageSaysWhyItDidntCome() {
        val page = shopPage(web, "profile", keeps, events, profiles)
        val client = shadowOf(web).webViewClient as ShopClient
        val orders = "https://www.shop.example/orders"
        assertNull(page.failure)
        client.onReceivedHttpError(web, link("https://images.example/logo.png", mainFrame = false), answer(404))
        client.onReceivedError(web, link("https://images.example/logo.png", mainFrame = false), null)
        assertNull(page.failure)
        client.onReceivedHttpError(web, link(orders, mainFrame = true), answer(403))
        client.onPageStarted(web, orders, null)
        assertEquals(ShopReadFailure(ShopReadFailureReason.Http, status = 403), page.failure)
        client.onPageStarted(web, orders, null)
        assertNull(page.failure)
        client.onReceivedError(web, link(orders, mainFrame = true), null)
        assertEquals(ShopReadFailure(ShopReadFailureReason.Network), page.failure)
        page.load(orders)
        assertNull(page.failure)
        // The site's redirect, its script's and its form's; another scheme is no site.
        val off = ShopReadFailure(ShopReadFailureReason.OffSite, host = "login.example")
        client.shouldOverrideUrlLoading(web, link("intent://scan#Intent;end", mainFrame = true, redirect = true))
        assertNull(page.failure)
        client.shouldOverrideUrlLoading(web, link("https://Login.example/in?reader=synthetic", mainFrame = true, redirect = true))
        assertEquals(off, page.failure)
        page.load(orders)
        client.shouldOverrideUrlLoading(web, link("https://login.example/in", mainFrame = true))
        assertEquals(off, page.failure)
        page.load(orders)
        client.shouldInterceptRequest(web, link("https://login.example/in", mainFrame = true, method = "POST"))
        shadowOf(Looper.getMainLooper()).idle()
        assertEquals(off, page.failure)
        client.onRenderProcessGone(web, null)
        assertEquals(ShopReadFailure(ShopReadFailureReason.Crashed), page.failure)
    }

    @Test
    fun aRendererGoneTakesThePageOutAndFails() {
        val page = shopPage(web, "profile", keeps, events, profiles)
        val holder = FrameLayout(context).apply { addView(web) }
        val client = shadowOf(web).webViewClient as ShopClient
        assertTrue(client.onRenderProcessGone(web, null))
        assertEquals(0, holder.childCount)
        assertEquals(listOf("failed"), heard)
        assertFalse(page.canGoBack())
        page.tearDown()
        assertTrue(shadowOf(web).wasDestroyCalled())
    }

    /**
     * A window the reader's tap opens is in the page's profile and tells the WebView's own name, also where the page
     * says it is a computer's. It goes where its holder allows, a form it posts too, which hears where it is, a page the
     * server refused, one that didn't load, where it was stopped, and that its page closed it; the page's own trip to a
     * sign-in opens one too. A read's page opens none, nor does one whose web data other sites share.
     */
    @Test
    fun aWindowOpensOverThePageInItsProfileUnderItsOwnName() {
        val windows = mutableListOf<ShopSignInWindow>()
        held = object : ShopWindows {
            override fun keeps(url: String) = url.startsWith("https://sign-in.example/")

            override fun takes(url: String) = keeps(url)

            override fun opened(window: ShopSignInWindow) {
                windows += window
            }

            override fun at(window: ShopSignInWindow, url: String, refused: Boolean) {
                heard += if (refused) "window refused at $url" else "window at $url"
            }

            override fun progress(window: ShopSignInWindow, percent: Int) {
                heard += "window at $percent %"
            }

            override fun elsewhere(window: ShopSignInWindow, url: String, followed: Boolean) {
                heard += if (followed) "window followed $url" else "window stopped at $url"
            }

            override fun nowhere(window: ShopSignInWindow) {
                heard += "window's form stopped"
            }

            override fun closed(window: ShopSignInWindow) {
                heard += "window closed"
            }

            override fun failed(window: ShopSignInWindow) {
                heard += "window failed"
            }
        }
        val own = web.settings.userAgentString
        val page = shopPage(web, "profile", keeps, events, profiles, computer = true)
        assertTrue(web.settings.supportMultipleWindows())
        val chrome = checkNotNull(shadowOf(web).webChromeClient)
        val transport = web.WebViewTransport()
        fun asks(gesture: Boolean) = chrome.onCreateWindow(web, false, gesture, Handler(Looper.getMainLooper()).obtainMessage(0, transport))
        assertFalse(asks(gesture = false))
        assertTrue(asks(gesture = true))
        val opened = checkNotNull(transport.webView)
        assertEquals(listOf("profile", "profile"), profiles.used)
        assertFalse(windows.single().own)
        assertEquals(opened, windows.single().view)
        assertEquals(own, opened.settings.userAgentString)
        assertFalse(opened.settings.supportMultipleWindows())
        assertFalse(opened.settings.allowFileAccess)
        assertEquals(ViewGroup.LayoutParams.MATCH_PARENT, opened.layoutParams.height)

        val client = checkNotNull(shadowOf(opened).webViewClient)
        assertFalse(client.shouldOverrideUrlLoading(opened, link("https://sign-in.example/start", mainFrame = true)))
        assertFalse(client.shouldOverrideUrlLoading(opened, link("https://captcha.example/frame", mainFrame = false)))
        client.onPageStarted(opened, "about:blank", null)
        client.onPageStarted(opened, "https://sign-in.example/start", null)
        client.onReceivedHttpError(opened, link("https://sign-in.example/no", mainFrame = true), answer(403))
        client.onPageStarted(opened, "https://sign-in.example/no", null)
        assertTrue(client.shouldOverrideUrlLoading(opened, link("https://off.example/", mainFrame = true, gesture = true)))
        assertTrue(client.shouldOverrideUrlLoading(opened, link("https://off.example/", mainFrame = true, gesture = true, redirect = true)))
        assertNull(client.shouldInterceptRequest(opened, link("https://sign-in.example/start", mainFrame = true)))
        assertNull(client.shouldInterceptRequest(opened, link("https://off.example/", mainFrame = false)))
        assertEquals(204, client.shouldInterceptRequest(opened, link("https://off.example/", mainFrame = true))?.statusCode)
        shadowOf(Looper.getMainLooper()).idle()
        client.onReceivedError(opened, link("https://sign-in.example/picture", mainFrame = false), null)
        client.onReceivedError(opened, link("https://sign-in.example/start", mainFrame = true), null)
        client.onReceivedSslError(opened, Shadow.newInstanceOf(SslErrorHandler::class.java), untrusted("https://pictures.example/a"))
        client.onReceivedSslError(opened, Shadow.newInstanceOf(SslErrorHandler::class.java), untrusted("https://sign-in.example/start"))
        shadowOf(opened).webChromeClient.onProgressChanged(opened, 40)
        shadowOf(opened).webChromeClient.onCloseWindow(opened)
        assertEquals(
            listOf(
                "window at about:blank", "window at https://sign-in.example/start", "window refused at https://sign-in.example/no",
                "window followed https://off.example/", "window stopped at https://off.example/", "window's form stopped", "window failed",
                "window failed", "window at 40 %", "window closed",
            ),
            heard,
        )
        windows.single().tearDown()
        client.onPageStarted(opened, "https://sign-in.example/late", null)
        shadowOf(Looper.getMainLooper()).idle()
        assertTrue(shadowOf(opened).wasDestroyCalled())
        assertEquals("window closed", heard.last())

        assertTrue(checkNotNull(shadowOf(web).webViewClient).shouldOverrideUrlLoading(web, link("https://sign-in.example/start", mainFrame = true)))
        assertTrue(windows.last().own)
        assertEquals("https://sign-in.example/start", shadowOf(windows.last().view as WebView).lastLoadedUrl)
        page.tearDown()
        assertFalse(asks(gesture = true))

        fun opensAWindow(): Boolean {
            val other = WebView(context)
            shopPage(other, "profile", keeps, events, profiles)
            val message = Handler(Looper.getMainLooper()).obtainMessage(0, other.WebViewTransport())
            val asked = checkNotNull(shadowOf(other).webChromeClient).onCreateWindow(other, false, true, message)
            val before = windows.size
            checkNotNull(shadowOf(other).webViewClient).shouldOverrideUrlLoading(other, link("https://sign-in.example/start", mainFrame = true))
            assertEquals(asked, other.settings.supportMultipleWindows())
            assertEquals(asked, windows.size > before)
            return asked
        }
        assertTrue(opensAWindow())
        profiles.apart = false
        assertFalse(opensAWindow())
        profiles.apart = true
        held = null
        assertFalse(opensAWindow())
    }

    private fun untrusted(url: String) = SslError(SslError.SSL_UNTRUSTED, SslCertificate("shop", "no one", Date(0), Date(0)), url)

    private fun answer(status: Int) =
        WebResourceResponse("text/html", "utf-8", status, "Refused", emptyMap(), ByteArrayInputStream(ByteArray(0)))

    /** A request as the WebView hands its client one. */
    private fun link(
        url: String,
        mainFrame: Boolean,
        gesture: Boolean = false,
        redirect: Boolean = false,
        method: String = "GET",
    ): WebResourceRequest = object : WebResourceRequest {
        override fun getUrl(): Uri = Uri.parse(url)

        override fun isForMainFrame(): Boolean = mainFrame

        override fun isRedirect(): Boolean = redirect

        override fun hasGesture(): Boolean = gesture

        override fun getMethod(): String = method

        override fun getRequestHeaders(): Map<String, String> = emptyMap()
    }
}
