package com.plhery.peekdeliverytracker.platform

import android.annotation.SuppressLint
import android.content.Context
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.net.http.SslError
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.os.Message
import android.view.ContextThemeWrapper
import android.view.View
import android.view.ViewGroup
import android.view.ViewGroup.LayoutParams.MATCH_PARENT
import android.webkit.CookieManager
import android.webkit.RenderProcessGoneDetail
import android.webkit.SslErrorHandler
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebStorage
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.webkit.ProfileStore
import androidx.webkit.WebSettingsCompat
import androidx.webkit.WebViewCompat
import androidx.webkit.WebViewFeature
import com.plhery.peekdeliverytracker.core.api.ShopReadFailure
import com.plhery.peekdeliverytracker.core.api.ShopReadFailureReason
import com.plhery.peekdeliverytracker.ui.settings.ShopSignInWindow
import com.plhery.peekdeliverytracker.ui.settings.ShopWebEvents
import com.plhery.peekdeliverytracker.ui.settings.ShopWebPage
import com.plhery.peekdeliverytracker.ui.settings.ShopWebPages
import com.plhery.peekdeliverytracker.ui.settings.ShopWindows
import com.plhery.peekdeliverytracker.ui.settings.isBlankPage
import java.io.ByteArrayInputStream
import kotlin.math.roundToInt

/**
 * A shop's pages in a WebView of their own for each account and site (TECH.md): a WebView profile named for them where
 * the WebView has profiles, so that its cookies and storage are shared with no other site, account or page of the app;
 * else the WebView's default profile. The page is always light, as the shop draws it for a light browser.
 */
object WebViewShopPages : ShopWebPages {
    override fun page(context: Context, profile: String, computer: Boolean, keeps: (String) -> Boolean, events: ShopWebEvents): ShopWebPage {
        val web = WebView(ContextThemeWrapper(context, android.R.style.Theme_Material_Light_NoActionBar))
        return shopPage(web, profile, keeps, events, WebViewShopProfiles, computer)
    }

    /**
     * The profile's cookies and storage cleared now (loading it, which keeps it from being deleted in this run); without
     * profiles, the cookies of the site's hosts expired in the default one, on the host and the domains above it, and
     * their storage deleted.
     */
    @SuppressLint("RequiresFeature")
    override fun forget(profile: String, hosts: List<String>) {
        if (WebViewFeature.isFeatureSupported(WebViewFeature.MULTI_PROFILE)) {
            val kept = ProfileStore.getInstance().getProfile(profile) ?: return
            kept.cookieManager.removeAllCookies(null)
            kept.cookieManager.flush()
            kept.webStorage.deleteAllData()
            return
        }
        val cookies = CookieManager.getInstance()
        val storage = WebStorage.getInstance()
        for (host in hosts) {
            val url = "https://$host"
            val names = cookies.getCookie(url)?.split(';')?.map { it.substringBefore('=').trim() }?.filter { it.isNotEmpty() }.orEmpty()
            val domains = host.split('.').let { labels -> (0..labels.size - 2).map { labels.drop(it).joinToString(".") } }
            for (name in names) {
                cookies.setCookie(url, "$name=; Max-Age=0; Path=/")
                domains.forEach { cookies.setCookie(url, "$name=; Max-Age=0; Path=/; Domain=$it") }
            }
            storage.deleteOrigin(url)
        }
        cookies.flush()
    }

    /** Profiles a page or [forget] loaded in this run can't be deleted until the next; without profiles, none is left. */
    @SuppressLint("RequiresFeature")
    override fun sweep(profiles: Set<String>): Set<String> {
        if (profiles.isEmpty() || !WebViewFeature.isFeatureSupported(WebViewFeature.MULTI_PROFILE)) return profiles
        val store = ProfileStore.getInstance()
        return profiles.filterTo(mutableSetOf()) { name ->
            try {
                store.deleteProfile(name)
                true
            } catch (_: IllegalStateException) {
                false
            }
        }
    }
}

/** Puts a WebView in its profile, which a test stands in for (Robolectric's WebView has none). */
internal interface ShopProfiles {
    /** Puts [web], made and untouched, in [profile]; the profile's cookies. */
    fun use(web: WebView, profile: String): CookieManager

    /** Whether each profile's web data is apart from the others'. */
    val apart: Boolean
}

private object WebViewShopProfiles : ShopProfiles {
    // Only where the WebView has profiles; else its default one, whose cookies are the app's.
    @SuppressLint("RequiresFeature")
    override fun use(web: WebView, profile: String): CookieManager =
        if (WebViewFeature.isFeatureSupported(WebViewFeature.MULTI_PROFILE)) {
            WebViewCompat.setProfile(web, profile)
            WebViewCompat.getProfile(web).cookieManager
        } else {
            CookieManager.getInstance()
        }

    override val apart: Boolean get() = WebViewFeature.isFeatureSupported(WebViewFeature.MULTI_PROFILE)
}

/**
 * What a computer's Chrome of the WebView's version says it is, for a shop whose phone pages can't be read: the
 * WebView's own user agent, [phone], names its Chrome.
 */
internal fun computerUserAgent(phone: String): String {
    val chrome = Regex("Chrome/(\\d+)").find(phone)?.groupValues?.get(1) ?: "131"
    return "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/$chrome.0.0.0 Safari/537.36"
}

/**
 * [web] in [profile] (before anything else touches it, as a profile must be set), with a browser's defaults where they
 * matter to a shop's sign-in: JavaScript, DOM storage and cookies on, pinch to zoom; no file or content access. Never
 * darkened. A window the reader's tap asks for opens over the page ([ShopWindow]) where [events] hold windows and the
 * WebView has profiles, without which a sign-in with Google would outlive the site disconnected ([ShopWebPages.forget]);
 * else a link that would open one opens in the frame, where its client decides. With [computer], it tells the shop it is a
 * computer's Chrome ([computerUserAgent]), still at the phone's width. Where anything here throws, [web] is destroyed,
 * rather than left holding the window, and the error thrown.
 */
internal fun shopPage(
    web: WebView,
    profile: String,
    keeps: (String) -> Boolean,
    events: ShopWebEvents,
    profiles: ShopProfiles,
    computer: Boolean = false,
): ShopWebPage {
    val windows = events.windows?.takeIf { profiles.apart }
    val client = ShopClient(keeps, events)
    try {
        val cookies = profiles.use(web, profile)
        web.asBrowser()
        web.settings.setSupportMultipleWindows(windows != null)
        if (computer) web.settings.userAgentString = computerUserAgent(web.settings.userAgentString)
        cookies.setAcceptCookie(true)
        web.webViewClient = client
        fun window(own: Boolean) = windows?.let { ShopWindow(WebView(web.context), profile, it, profiles, own) }
        web.webChromeClient = ShopChrome(client, events) { window(own = false) }
        if (windows != null) client.window = { url -> window(own = true)?.load(url) }
        return WebViewShopPage(web, client, cookies)
    } catch (error: RuntimeException) {
        client.ended = true
        web.destroy()
        throw error
    }
}

/** A browser's defaults, as [shopPage] says. */
@SuppressLint("SetJavaScriptEnabled")
private fun WebView.asBrowser() {
    settings.apply {
        javaScriptEnabled = true
        domStorageEnabled = true
        allowFileAccess = false
        allowContentAccess = false
        javaScriptCanOpenWindowsAutomatically = false
        setSupportMultipleWindows(false)
        setSupportZoom(true)
        builtInZoomControls = true
        displayZoomControls = false
    }
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
        settings.isAlgorithmicDarkeningAllowed = false
    } else if (WebViewFeature.isFeatureSupported(WebViewFeature.ALGORITHMIC_DARKENING)) {
        WebSettingsCompat.setAlgorithmicDarkeningAllowed(settings, false)
    } else {
        @Suppress("DEPRECATION")
        settings.forceDark = WebSettings.FORCE_DARK_OFF
    }
    setBackgroundColor(Color.WHITE)
}

/** The page in its WebView, made by [shopPage]. */
internal class WebViewShopPage(
    private val web: WebView,
    private val client: ShopClient,
    private val cookies: CookieManager,
) : ShopWebPage {
    override val view: View get() = web

    override fun load(url: String) {
        client.failure = null
        web.loadUrl(url)
    }

    override val failure: ShopReadFailure? get() = client.failure

    override fun reload() {
        if (!client.gone) web.reload()
    }

    override fun canGoBack(): Boolean = !client.gone && web.canGoBack()

    override fun goBack() {
        if (canGoBack()) web.goBack()
    }

    override fun evaluate(script: String, answer: (String?) -> Unit) {
        if (client.gone || client.ended) answer(null) else web.evaluateJavascript(script) { answer(it) }
    }

    /** Each picture's request to the WebView, which names its visual state callback. */
    private var pictures = 0L

    /**
     * The WebView's visual state callback comes once what the page's scripts changed before it is ready to draw; a
     * frame later, the WebView draws what it shows into a bitmap of its size, made smaller to [width]. No callback,
     * no picture: one taken before would show the page as it was.
     */
    override fun picture(width: Int, answer: (Bitmap?) -> Unit) {
        if (client.gone || client.ended || web.width <= 0 || web.height <= 0) return answer(null)
        web.postVisualStateCallback(
            ++pictures,
            object : WebView.VisualStateCallback() {
                override fun onComplete(requestId: Long) {
                    web.postOnAnimation { answer(drawn(width)) }
                }
            },
        )
    }

    private fun drawn(width: Int): Bitmap? {
        if (client.gone || client.ended || web.width <= 0 || web.height <= 0) return null
        val scale = minOf(1f, width.toFloat() / web.width)
        val bitmap = Bitmap.createBitmap(
            (web.width * scale).roundToInt().coerceAtLeast(1), (web.height * scale).roundToInt().coerceAtLeast(1), Bitmap.Config.ARGB_8888,
        )
        // As its parent draws it: what the WebView shows, wherever the page has scrolled.
        Canvas(bitmap).run {
            scale(scale, scale)
            translate(-web.scrollX.toFloat(), -web.scrollY.toFloat())
            web.draw(this)
        }
        return bitmap
    }

    /** The load stopped, out of the frame and destroyed, its cookies written first so the sign-in outlives it. */
    override fun tearDown() {
        client.ended = true
        if (!client.gone) web.stopLoading()
        (web.parent as? ViewGroup)?.removeView(web)
        cookies.flush()
        web.destroy()
    }
}

/**
 * Where the page may go and what the frame hears of it. The main frame stays on the shop's site ([keeps]): a link off
 * it that the reader followed opens in their browser ([ShopWebEvents.elsewhere]), anything else off it goes nowhere, a
 * form posted off it included (answered with an empty 204, which keeps the page). Frames and what pages load are the
 * shop's own business. The frame hears each address the main frame is at, as a page starts and as a script changes it,
 * with whether that page is an error's (an HTTP error, which still shows the shop's page, or a failed load), and that a
 * load failed: the main frame's, a certificate refused, or the renderer gone. Nothing reaches it once the page is torn
 * down ([ended]). The WebView tells the page that starts as it commits, at its address after any redirect, after the
 * error its answer was, if any, and that the main frame's page has loaded ([ShopWebEvents.finished]). The frame also
 * hears that the main frame waits for a page it asked the site for ([ShopWebEvents.waiting]), and that none comes, as the
 * site sent it off the site or a form was posted off it ([ShopWebEvents.refused]). Why a page didn't come stays in
 * [failure].
 */
// It handles its renderer gone.
@SuppressLint("MissingOnRenderProcessGone")
internal class ShopClient(private val keeps: (String) -> Boolean, private val events: ShopWebEvents) : WebViewClient() {
    /** The page has been torn down. */
    @Volatile var ended = false

    /** The page's renderer has gone. */
    var gone = false
        private set

    /** Requests are heard of on a thread of the WebView's own. */
    private val main = Handler(Looper.getMainLooper())

    /** The main frame's address whose load last ended in an error, until a page starts. */
    private var failedAt: String? = null

    /** The page the main frame shows is an error's. */
    private var errorPage = false

    /** Why the main frame's page didn't come or is an error's, or where off the site it tried to go, until another starts. */
    var failure: ShopReadFailure? = null

    /** Opens a window at an address, for a sign-in the page heads for itself ([com.plhery.peekdeliverytracker.ui.settings.ShopWindows.takes]). */
    var window: ((String) -> Unit)? = null

    override fun shouldOverrideUrlLoading(view: WebView?, request: WebResourceRequest): Boolean {
        if (!request.isForMainFrame) return false
        val url = request.url.toString()
        if (keeps(url)) return false
        val window = window
        if (!ended && window != null && events.windows?.takes(url) == true) {
            window(url)
            return true
        }
        val web = request.url.scheme.equals("https", ignoreCase = true) || request.url.scheme.equals("http", ignoreCase = true)
        if (web) failure = offSite(request)
        if (!ended && web) {
            if (request.isRedirect) events.refused() else if (request.hasGesture()) events.elsewhere(url)
        }
        return true
    }

    override fun shouldInterceptRequest(view: WebView?, request: WebResourceRequest): WebResourceResponse? {
        if (!request.isForMainFrame) return null
        if (!keeps(request.url.toString())) {
            main.post {
                failure = offSite(request)
                if (!ended) events.refused()
            }
            return noContent()
        }
        main.post { if (!ended) events.waiting(true) }
        return null
    }

    override fun onPageStarted(view: WebView?, url: String?, favicon: Bitmap?) {
        errorPage = url != null && url == failedAt
        failedAt = null
        if (!errorPage) failure = null
        if (!ended) events.waiting(false)
        at(url)
    }

    // A failed load's own page commits with no page started; a script's address keeps its page's.
    override fun doUpdateVisitedHistory(view: WebView?, url: String?, isReload: Boolean) {
        if (url != null && url == failedAt) {
            errorPage = true
            failedAt = null
        }
        at(url)
    }

    private fun at(url: String?) {
        if (!ended && url != null) events.at(url, errorPage)
    }

    override fun onPageFinished(view: WebView?, url: String?) {
        if (!ended && !gone && url != null) events.finished(url)
    }

    override fun onReceivedHttpError(view: WebView?, request: WebResourceRequest, errorResponse: WebResourceResponse?) {
        if (!request.isForMainFrame) return
        failedAt = request.url.toString()
        failure = ShopReadFailure(ShopReadFailureReason.Http, status = errorResponse?.statusCode)
    }

    override fun onReceivedError(view: WebView?, request: WebResourceRequest, error: WebResourceError?) {
        if (!request.isForMainFrame) return
        failedAt = request.url.toString()
        failure = ShopReadFailure(ShopReadFailureReason.Network, code = error?.errorCode)
        fail()
    }

    override fun onReceivedSslError(view: WebView?, handler: SslErrorHandler, error: SslError) {
        handler.cancel()
        if (!keeps(error.url)) return
        failedAt = error.url
        failure = ShopReadFailure(ShopReadFailureReason.Network, code = ERROR_FAILED_SSL_HANDSHAKE)
        fail()
    }

    override fun onRenderProcessGone(view: WebView?, detail: RenderProcessGoneDetail?): Boolean {
        gone = true
        failure = ShopReadFailure(ShopReadFailureReason.Crashed)
        (view?.parent as? ViewGroup)?.removeView(view)
        fail()
        return true
    }

    private fun fail() {
        if (!ended) events.failed()
    }

    private fun offSite(request: WebResourceRequest) = ShopReadFailure(ShopReadFailureReason.OffSite, host = request.url.host?.lowercase())
}

/** An empty 204, which leaves the page as it is. */
private fun noContent() = WebResourceResponse("text/plain", "utf-8", NO_CONTENT, "No Content", emptyMap(), ByteArrayInputStream(ByteArray(0)))

private const val NO_CONTENT = 204

/** How far the page has loaded, for the frame's progress line, and the windows the reader's taps open ([window]). */
private class ShopChrome(
    private val client: ShopClient,
    private val events: ShopWebEvents,
    private val window: () -> ShopWindow?,
) : WebChromeClient() {
    override fun onProgressChanged(view: WebView?, newProgress: Int) {
        if (!client.ended) events.progress(newProgress)
    }

    override fun onCreateWindow(view: WebView?, isDialog: Boolean, isUserGesture: Boolean, resultMsg: Message): Boolean {
        if (client.ended || !isUserGesture) return false
        val opened = window() ?: return false
        (resultMsg.obj as WebView.WebViewTransport).webView = opened.web
        resultMsg.sendToTarget()
        return true
    }
}

/**
 * A window of its own a shop's page opens for the reader, as its "Continue with Google" does: it shares the page's
 * [profile], shows over it and goes where [windows] allows. It gives the WebView's own name everywhere, also where the
 * shop's page says it is a computer's browser, and none of Peek's scripts goes into it. A form it posts where it may
 * not go is answered with an empty 204, as the page's ([ShopClient]). It closes as its page asks, or as the reader
 * closes it.
 */
private class ShopWindow(
    val web: WebView,
    profile: String,
    private val windows: ShopWindows,
    profiles: ShopProfiles,
    override val own: Boolean,
) : ShopSignInWindow {
    private val main = Handler(Looper.getMainLooper())
    private var closed = false

    /** The address whose answer was a refusal (HTTP 403), until its page comes. */
    private var refusedAt: String? = null

    init {
        profiles.use(web, profile).setAcceptCookie(true)
        web.asBrowser()
        web.layoutParams = ViewGroup.LayoutParams(MATCH_PARENT, MATCH_PARENT)
        web.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(view: WebView?, request: WebResourceRequest): Boolean {
                val url = request.url.toString()
                if (goes(request)) return false
                windows.elsewhere(this@ShopWindow, url, followed = request.hasGesture() && !request.isRedirect)
                return true
            }

            // Only a form posted comes here for a page the window doesn't go to.
            override fun shouldInterceptRequest(view: WebView?, request: WebResourceRequest): WebResourceResponse? {
                if (goes(request)) return null
                main.post { windows.nowhere(this@ShopWindow) }
                return noContent()
            }

            override fun onPageStarted(view: WebView?, url: String?, favicon: Bitmap?) = at(url)

            // A script's address, as Google's steps after the first.
            override fun doUpdateVisitedHistory(view: WebView?, url: String?, isReload: Boolean) = at(url)

            override fun onReceivedHttpError(view: WebView?, request: WebResourceRequest, errorResponse: WebResourceResponse?) {
                if (request.isForMainFrame && errorResponse?.statusCode == REFUSED) refusedAt = request.url.toString()
            }

            override fun onReceivedError(view: WebView?, request: WebResourceRequest, error: WebResourceError?) {
                if (request.isForMainFrame) windows.failed(this@ShopWindow)
            }

            override fun onReceivedSslError(view: WebView?, handler: SslErrorHandler, error: SslError) {
                handler.cancel()
                if (windows.keeps(error.url)) windows.failed(this@ShopWindow)
            }

            override fun onRenderProcessGone(view: WebView?, detail: RenderProcessGoneDetail?): Boolean {
                windows.failed(this@ShopWindow)
                return true
            }
        }
        web.webChromeClient = object : WebChromeClient() {
            override fun onProgressChanged(view: WebView?, newProgress: Int) = windows.progress(this@ShopWindow, newProgress)

            override fun onCloseWindow(window: WebView?) = windows.closed(this@ShopWindow)
        }
        windows.opened(this)
    }

    override val view: View get() = web

    fun load(url: String) = web.loadUrl(url)

    override fun reload() = web.reload()

    /** Whether the window goes where [request] asks: a frame inside its page is the page's own business. */
    private fun goes(request: WebResourceRequest): Boolean {
        val url = request.url.toString()
        return !request.isForMainFrame || isBlankPage(url) || windows.keeps(url)
    }

    private fun at(url: String?) {
        if (!closed && url != null) windows.at(this, url, refused = url == refusedAt)
    }

    override fun tearDown() {
        if (closed) return
        closed = true
        (web.parent as? ViewGroup)?.removeView(web)
        // Its own page may have asked for it, whose call isn't over.
        main.post { web.destroy() }
    }

    private companion object {
        const val REFUSED = 403
    }
}
