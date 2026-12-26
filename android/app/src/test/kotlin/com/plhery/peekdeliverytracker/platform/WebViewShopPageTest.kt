package com.plhery.peekdeliverytracker.platform

import android.content.Context
import android.net.Uri
import android.os.Looper
import android.webkit.CookieManager
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.widget.FrameLayout
import androidx.test.core.app.ApplicationProvider
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.core.api.ShopReadFailure
import com.plhery.peekdeliverytracker.core.api.ShopReadFailureReason
import com.plhery.peekdeliverytracker.ui.settings.ShopWebEvents
import java.io.ByteArrayInputStream
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.Shadows.shadowOf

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
    }
    private val waits = mutableListOf<Boolean>()
    private val keeps = { url: String -> url.startsWith("https://www.shop.example/") }
    private val profiles = object : ShopProfiles {
        val used = mutableListOf<String>()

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
