package com.plhery.peekdeliverytracker.ui.settings

import android.annotation.SuppressLint
import android.content.Context
import android.graphics.Bitmap
import android.view.View
import android.view.ViewGroup.LayoutParams.MATCH_PARENT
import android.widget.FrameLayout
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.WindowInsetsSides
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.only
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.Stable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.isTraversalGroup
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.traversalIndex
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import com.plhery.peekdeliverytracker.core.ShopPage
import com.plhery.peekdeliverytracker.core.ShopReaderAnswer
import com.plhery.peekdeliverytracker.core.ShopTrust
import com.plhery.peekdeliverytracker.core.api.ShopImportRules
import com.plhery.peekdeliverytracker.core.api.ShopImportSite
import com.plhery.peekdeliverytracker.core.api.ShopReadFailure
import com.plhery.peekdeliverytracker.core.httpsAddress
import com.plhery.peekdeliverytracker.core.isRefusal
import com.plhery.peekdeliverytracker.core.keeps
import com.plhery.peekdeliverytracker.core.ordersUrl
import com.plhery.peekdeliverytracker.core.page
import com.plhery.peekdeliverytracker.ui.LocalLocalizer
import com.plhery.peekdeliverytracker.ui.deliveries.PlainPress
import com.plhery.peekdeliverytracker.ui.deliveries.localized
import com.plhery.peekdeliverytracker.ui.draw.CapsuleShape
import com.plhery.peekdeliverytracker.ui.friends.ProminentButton
import com.plhery.peekdeliverytracker.ui.sheet.BAR_ROW
import com.plhery.peekdeliverytracker.ui.sheet.FullScreenCover
import com.plhery.peekdeliverytracker.ui.symbols.PeekSymbol
import com.plhery.peekdeliverytracker.ui.theme.GlassSurface
import com.plhery.peekdeliverytracker.ui.theme.IosTextStyle
import com.plhery.peekdeliverytracker.ui.theme.PeekTheme
import com.plhery.peekdeliverytracker.ui.theme.PressStyle
import com.plhery.peekdeliverytracker.ui.theme.button
import com.plhery.peekdeliverytracker.ui.theme.sfLines
import kotlin.coroutines.resume
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.suspendCancellableCoroutine

/** What a shop's page tells its frame. Each comes on the main thread. */
interface ShopWebEvents {
    /**
     * The main frame is at [url]: a page started there, or its script changed the address. [error] where its page is
     * the shop's answer of an HTTP error or the WebView's of a failed load, which shows something else than [url]'s.
     */
    fun at(url: String, error: Boolean)

    /** How far the page has loaded, 0 to 100. */
    fun progress(percent: Int)

    /** The main frame's load failed, its certificate was refused or its renderer went. */
    fun failed()

    /** The reader followed a link off the shop's site, to [url]: it opens in their browser. */
    fun elsewhere(url: String)

    /** The main frame's page at [url] has loaded: a read runs the shop reader on it. */
    fun finished(url: String) = Unit

    /** The main frame asked for a page, which hasn't come yet ([on]), or has it. */
    fun waiting(on: Boolean) = Unit

    /** The page the main frame asked for turned out to be off the shop's site, where it doesn't go: none comes. */
    fun refused() = Unit

    /** Who holds the windows the page opens for the reader: null where it opens none, as in a read. */
    val windows: ShopWindows? get() = null
}

/** A shop's page as the frame holds it: a WebView (platform/WebViewShopPages.kt), a fake one in tests. */
interface ShopWebPage {
    /** What the frame shows. */
    val view: View

    fun load(url: String)

    fun reload()

    /** Whether the page has one of its own to go back to. */
    fun canGoBack(): Boolean

    fun goBack()

    /** Runs [script] on the page, and gives its answer as JSON to [answer]: null where the page has gone. */
    fun evaluate(script: String, answer: (String?) -> Unit)

    /**
     * A picture of what the page shows, once what its scripts have changed so far is drawn, at most [width] pixels
     * wide, given to [answer]: null where the page has gone or has no size.
     */
    fun picture(width: Int, answer: (Bitmap?) -> Unit)

    /**
     * Why the page loaded last didn't come, or is an HTTP error's, or where off the site its script tried to go: null
     * where nothing went wrong. A host at most, never an address.
     */
    val failure: ShopReadFailure? get() = null

    /** Stops loading, keeps the cookies and destroys it, once it has left the frame: once. */
    fun tearDown()
}

/** Where the frame's pages come from. */
interface ShopWebPages {
    /**
     * A page in [context] with the web data of [profile] alone, whose main frame stays where [keeps] allows, telling
     * [events] what it hears; [computer] where the shop's rules ask for a computer's pages (`computer`), which it tells
     * the shop it is. Throws where no WebView can be made.
     */
    fun page(context: Context, profile: String, computer: Boolean, keeps: (String) -> Boolean, events: ShopWebEvents): ShopWebPage

    /**
     * Forgets the sign-in in [profile] now, on a site disconnected: its cookies and storage, or, where the WebView has
     * no profiles, those of the site's [hosts]. The profile itself goes in a later run ([sweep]).
     */
    fun forget(profile: String, hosts: List<String>)

    /** Deletes the [profiles] forgotten that nothing in this run has loaded; answers those gone. */
    fun sweep(profiles: Set<String>): Set<String>
}

/**
 * One sign-in to [site] of a shop: its page in [profile], starting at the site's orders, which the shop sends to its
 * sign-in while the reader isn't signed in. The frame follows where the page is by the shop's rules: a check, or a page
 * the shop refuses (403, its check at the page's own address), counts once ([count] "shop-import-check-shown"), and the
 * orders reached mean the reader is signed in ([connected], once, with whether they answered a check here), unless the
 * shop answered them with an error (its robot page among them) or they didn't load.
 * [checking] where it opened for a check a read ran into, which its line says.
 *
 * Some shops (Temu, AliExpress) serve their orders page to a reader who isn't signed in, and only then do its scripts
 * send them to the sign-in: the orders' address alone isn't a sign-in. So the shop reader ([script]) reads the orders
 * page every half second while the frame is at it, in [scope], and the site connects once it understands them, as the
 * read will. It reads the orders page alone, never the sign-in. An orders page it still doesn't understand after
 * [patience] there, and that shows no sign-in, connects all the same: the read then says it couldn't, and reports how
 * the page is built. Without a script, the orders' address connects.
 *
 * A shop's button may spin until the next page comes. One that hasn't come after [patience], or that is off the site,
 * is said not to have loaded, like one that failed; one that comes later still shows.
 *
 * A sign-in with an account of Google's, Facebook's or Apple's ([ShopSignInAccount]) shows in a window over the page
 * ([window]), whether the page opened one or was on its way there itself. The window goes to theirs and to the shop's
 * domains alone, and closes as its page asks, as it comes to the orders, as the reader closes it, or where they won't
 * sign the reader in there, which the line then says ([refusedBy]). Each counts by the account: shown, come back to the
 * shop, refused, and the site connected after one came back ("shop-import-window-shown", "-back", "-refused",
 * "-connected").
 */
@Stable
internal class ShopFrame(
    val rules: ShopImportRules,
    val site: ShopImportSite,
    val profile: String,
    val checking: Boolean,
    private val count: (event: String, spot: String?) -> Unit,
    private val open: (String) -> Unit,
    private val connected: (checked: Boolean) -> Unit,
    private val script: String? = null,
    private val scope: CoroutineScope? = null,
    private val patience: Long = ShopRead.PAGE_TIMEOUT,
) : ShopWebEvents, ShopWindows {
    /** Where the frame starts. */
    val start: String = rules.ordersUrl(site).orEmpty()

    /** Where the page is. */
    var url by mutableStateOf(start)
        private set

    /** How far the page has loaded, 0 to 100. */
    var progress by mutableIntStateOf(0)
        private set

    /** The page didn't load: Try again makes it afresh. */
    var failed by mutableStateOf(false)
        private set

    /** The page has one of its own to go back to, which the system's back goes to before it closes the frame. */
    var canGoBack by mutableStateOf(false)
        private set

    /** Each page made afresh after a failure. */
    var attempt by mutableIntStateOf(0)
        private set

    /** The page the frame shows, while it shows one. */
    internal var page: ShopWebPage? = null

    /** The shop asked its check in the frame. */
    private var metCheck = false
    private var signedIn = false

    /** The orders page being read until the reader understands it, while the frame is at it. */
    private var watch: Job? = null

    /** The page the main frame asked for, until it comes or [patience] has passed. */
    private var coming: Job? = null

    /** The page is said not to have loaded only because it took longer than [patience]. */
    private var late = false

    /** The frame has gone: nothing connects any more. */
    private var gone = false

    override val windows: ShopWindows get() = this

    /** The window the page opened, over it. */
    var window by mutableStateOf<ShopSignInWindow?>(null)
        private set

    /** Where the window is: empty while it shows no page of its own. */
    private var windowUrl by mutableStateOf("")

    /** The window has shown a page. */
    private var windowCame = false

    /** How far the window's page has loaded. */
    private var windowProgress by mutableIntStateOf(0)

    /** Whose sign-in the window came to. */
    private var account: ShopSignInAccount? = null

    /** The window came back from it to the shop. */
    private var cameBack = false

    /** Who said in the window opened last that they don't sign the reader in here. */
    var refusedBy by mutableStateOf<ShopSignInAccount?>(null)
        private set

    /** Whose account the reader signed in with here last, by a window that came back. */
    private var through: ShopSignInAccount? = null

    /** The host the bar shows: the site's the page is at, or the window's over it. */
    val host: String get() = httpsAddress(windowUrl.ifEmpty { url })?.host ?: site.hosts.firstOrNull().orEmpty()

    /** How far what the frame shows has loaded, 0 to 100: the window, or the page. */
    val shownProgress: Int get() = if (window == null) progress else windowProgress

    /** Whether the page itself may go to [url]. */
    fun pageKeeps(url: String): Boolean = rules.keeps(site, url)

    /** Whether [url] is on the shop: one of the site's hosts, or another on the shop's domains (its sign-ins' own). */
    private fun onShop(url: String): Boolean =
        pageKeeps(url) || httpsAddress(url)?.host?.let { ShopTrust.bundled.allows(it, rules.shop) } == true

    override fun keeps(url: String): Boolean = ShopSignInAccount.keeps(url) || onShop(url)

    // The shop's own page may stand between, on a host of its sign-ins (AliExpress's thirdparty.aliexpress.com/login.htm).
    override fun takes(url: String): Boolean =
        ShopSignInAccount.at(url) != null || !pageKeeps(url) && onShop(url) && SIGN_IN_PATH.containsMatchIn(url.substringBefore('?'))

    override fun opened(window: ShopSignInWindow) {
        if (gone) return window.tearDown()
        drop(restart = false)
        refusedBy = null
        through = null
        this.window = window
    }

    override fun progress(window: ShopSignInWindow, percent: Int) {
        if (this.window === window) windowProgress = percent
    }

    override fun at(window: ShopSignInWindow, url: String, refused: Boolean) {
        if (this.window !== window) return
        // Whoever opened it may write there: the bar names the shop again.
        if (isBlankPage(url)) {
            windowUrl = ""
            return
        }
        // A form posted may be sent on to where none goes.
        if (!keeps(url)) return drop(restart = window.own)
        val first = !windowCame
        windowUrl = url
        windowCame = true
        val from = account ?: ShopSignInAccount.at(url)?.also {
            account = it
            count("shop-import-window-shown", it.spot)
        }
        if (from != null && onShop(url)) {
            back(from)
        } else if (from != null && from.refuses(url, refused)) {
            refusedBy = from
            count("shop-import-window-refused", from.spot)
            return drop(restart = window.own)
        }
        // A window the page only opened to write in has the page's own address.
        if (rules.page(site, url) == ShopPage.Orders && (window.own || !first)) drop(restart = true)
    }

    /** The window came back from [account]'s sign-in, by its own page's doing: once. */
    private fun back(account: ShopSignInAccount) {
        if (cameBack) return
        cameBack = true
        through = account
        count("shop-import-window-back", account.spot)
    }

    override fun elsewhere(window: ShopSignInWindow, url: String, followed: Boolean) {
        if (this.window !== window) return
        val empty = !windowCame
        if (empty) drop(restart = window.own)
        if ((empty || followed) && (url.startsWith("https://") || url.startsWith("http://"))) open(url)
    }

    override fun nowhere(window: ShopSignInWindow) {
        if (this.window === window && !windowCame) drop(restart = window.own)
    }

    override fun closed(window: ShopSignInWindow) {
        if (this.window !== window) return
        account?.let(::back)
        drop(restart = window.own)
    }

    override fun failed(window: ShopSignInWindow) {
        if (this.window !== window) return
        drop(restart = false)
        failed()
    }

    /** The reader closes the window, if there is one. One that had come back may have signed them in: the page starts again. */
    fun closeWindow() {
        window?.let { drop(restart = it.own || cameBack) }
    }

    /** The window goes, if there is one, and the page starts again where [restart]. */
    private fun drop(restart: Boolean) {
        val open = window ?: return
        window = null
        windowUrl = ""
        windowCame = false
        windowProgress = 0
        account = null
        cameBack = false
        open.tearDown()
        if (restart && !gone) again()
    }

    override fun at(url: String, error: Boolean) {
        this.url = url
        canGoBack = page?.canGoBack() == true
        val here = rules.page(site, url)
        if ((here == ShopPage.Check || error && here != ShopPage.SignIn && page?.failure?.isRefusal == true) && !metCheck) {
            metCheck = true
            count("shop-import-check-shown", null)
        }
        if (here == ShopPage.Orders && !error) watchOrders() else stopWatching()
    }

    /** The frame is at the orders: they connect the site once the reader understands them ([script]), at once without one. */
    private fun watchOrders() {
        if (signedIn || gone || watch != null) return
        val script = script
        val scope = scope
        if (script == null || scope == null) return connect()
        watch = scope.launch {
            var waited = 0L
            while (true) {
                delay(ShopRead.REREAD)
                waited += ShopRead.REREAD
                val answer = read(script)
                when {
                    answer?.page == ShopRead.ORDERS && answer.understood == true -> return@launch connect()
                    // The shop asks on the orders' own address (a password field on them), or a window over them does: the
                    // reader is answering it.
                    window != null || answer?.page == ShopRead.SIGN_IN || answer?.page == ShopRead.CHECK -> waited = 0L
                    waited >= patience -> return@launch connect()
                }
            }
        }
    }

    private suspend fun read(script: String): ShopReaderAnswer? = suspendCancellableCoroutine { going ->
        val page = page ?: return@suspendCancellableCoroutine going.resume(null)
        page.evaluate(script) { json -> if (going.isActive) going.resume(ShopReaderAnswer.of(json)) }
    }

    private fun stopWatching() {
        watch?.cancel()
        watch = null
    }

    private fun connect() {
        stopWatching()
        if (signedIn || gone) return
        signedIn = true
        through?.let { count("shop-import-window-connected", it.spot) }
        connected(checking || metCheck)
    }

    /** The frame has gone, closed: an orders page it was reading connects nothing. */
    fun left() {
        gone = true
        closeWindow()
        stopWatching()
        stopWaiting()
    }

    override fun progress(percent: Int) {
        progress = percent
    }

    override fun failed() {
        stopWaiting()
        failed = true
    }

    override fun waiting(on: Boolean) {
        if (late) failed = false
        stopWaiting()
        if (!on || signedIn || gone) return
        coming = scope?.launch {
            delay(patience)
            // A page all loaded waits for none: it only had one fetched ahead.
            if (progress == FULL) return@launch
            late = true
            failed = true
        }
    }

    override fun refused() = failed()

    private fun stopWaiting() {
        coming?.cancel()
        coming = null
        late = false
    }

    override fun elsewhere(url: String) = open(url)

    /** Reload: the window's page, where one is over the shop's. */
    fun reload() {
        window?.let { return it.reload() }
        stopWaiting()
        failed = false
        page?.reload()
    }

    fun back() {
        page?.goBack()
    }

    /** The page made afresh at the start, after a failure or its window: an orders page being read waits afresh too. */
    fun again() {
        stopWatching()
        stopWaiting()
        failed = false
        progress = 0
        url = start
        canGoBack = false
        attempt++
    }
}

/**
 * The sign-in frame (Android's design: full screen with ✕ and the system's back) over the whole window: the shop's own
 * page under Peek's bar and its line. It holds [frame] while there is one and keeps it on its way down; [onClose] from
 * ✕, and from the back once the page has none of its own to go back to.
 */
@Composable
internal fun ShopSignInCover(frame: ShopFrame?, pages: ShopWebPages, onClose: () -> Unit) {
    var shown by remember { mutableStateOf(frame) }
    if (frame != null) shown = frame
    DisposableEffect(frame) { onDispose { frame?.left() } }
    FullScreenCover(
        visible = frame != null,
        onDismiss = onClose,
        paneTitle = shown?.rules?.name.orEmpty(),
        id = "shopSignIn",
        onClosed = { shown = null },
    ) {
        shown?.let { ShopSignInFrame(it, pages, onClose) }
    }
}

/**
 * Peek's bar on the app's background: ✕ in a glass circle at its leading end, the page's host after a green lock in
 * its middle, and reload at its trailing end; under it Peek's line, on yellow that Peek never sees the password and
 * passkeys don't work here, on orange where the frame opened for a check that only the reader answers, or where Google,
 * Facebook or Apple won't sign the reader in here; then the shop's page, always light, with a thin line of its progress
 * while it loads, down to the keyboard or the screen's foot. A page that didn't load says so over it with Try again. A
 * window the page opened covers it, and ✕ and the back close that first. TalkBack reads the bar first.
 */
@Composable
private fun ShopSignInFrame(frame: ShopFrame, pages: ShopWebPages, close: () -> Unit) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val localizer = LocalLocalizer.current
    val shop = mapOf("shop" to frame.rules.name)
    BackHandler(enabled = frame.canGoBack && !frame.failed) { frame.back() }
    BackHandler(enabled = frame.window != null) { frame.closeWindow() }
    Column(
        Modifier
            .fillMaxSize()
            .background(colors.background)
            .windowInsetsPadding(WindowInsets.safeDrawing.only(WindowInsetsSides.Horizontal + WindowInsetsSides.Bottom))
            .testTag(SHOP_SIGN_IN)
            .semantics { isTraversalGroup = true },
    ) {
        ShopBar(
            frame, close = { if (frame.window != null) frame.closeWindow() else close() },
            Modifier.semantics { traversalIndex = -1f }.windowInsetsPadding(WindowInsets.safeDrawing.only(WindowInsetsSides.Top)),
        )
        val refusedBy = frame.refusedBy
        Text(
            when {
                refusedBy != null -> localizer.text("shopImport.accountRefused", shop + ("account" to refusedBy.label))
                frame.checking -> localizer.text("shopImport.checkLine", shop)
                else -> localized("shopImport.frameLine")
            },
            Modifier
                .fillMaxWidth()
                .background(if (refusedBy != null || frame.checking) colors.warningSoft else colors.yellowSoft)
                .then(if (refusedBy != null) Modifier.semantics { liveRegion = LiveRegionMode.Polite } else Modifier)
                .padding(horizontal = 8.dp, vertical = 9.dp)
                .testTag(SHOP_SIGN_IN_LINE),
            color = colors.ink,
            style = type.style(IosTextStyle.Footnote, FontWeight.SemiBold).sfLines(),
            textAlign = TextAlign.Center,
        )
        Box(Modifier.fillMaxWidth().weight(1f).background(Color.White)) {
            key(frame, frame.attempt) {
                val covered = frame.failed || frame.window != null
                AndroidView(
                    factory = { context -> ShopPageHolder(context, frame, pages) },
                    modifier = Modifier.fillMaxSize().testTag(SHOP_SIGN_IN_PAGE),
                    onRelease = { it.release() },
                    // TalkBack doesn't read the page under what is over it.
                    update = {
                        it.importantForAccessibility =
                            if (covered) View.IMPORTANT_FOR_ACCESSIBILITY_NO_HIDE_DESCENDANTS else View.IMPORTANT_FOR_ACCESSIBILITY_AUTO
                    },
                )
            }
            frame.window?.let { window ->
                key(window) {
                    AndroidView(factory = { window.view }, modifier = Modifier.fillMaxSize().clipToBounds().testTag(SHOP_SIGN_IN_WINDOW))
                }
            }
            val loaded = frame.shownProgress
            if ((frame.window != null || !frame.failed) && loaded in 1..<FULL) {
                Box(
                    Modifier
                        .fillMaxWidth(loaded / FULL.toFloat())
                        .height(2.dp)
                        .background(colors.accent)
                        .testTag(SHOP_SIGN_IN_PROGRESS),
                )
            }
            if (frame.failed && frame.window == null) {
                Column(
                    Modifier.fillMaxSize().background(colors.background).padding(24.dp).testTag(SHOP_SIGN_IN_FAILED),
                    verticalArrangement = Arrangement.spacedBy(16.dp, Alignment.CenterVertically),
                    horizontalAlignment = Alignment.CenterHorizontally,
                ) {
                    Text(
                        localizer.text("shopImport.loadFailed", shop),
                        Modifier.semantics { liveRegion = LiveRegionMode.Polite },
                        color = colors.ink, style = type.body.sfLines(), textAlign = TextAlign.Center,
                    )
                    ProminentButton(localized("app.tryAgain"), tag = SHOP_SIGN_IN_AGAIN, wide = false) { frame.again() }
                }
            }
        }
    }
}

/** The bar: ✕, the host after its lock, reload; 60 tall, 8 in from the window's sides. */
@Composable
private fun ShopBar(frame: ShopFrame, close: () -> Unit, modifier: Modifier) {
    val colors = PeekTheme.colors
    val type = PeekTheme.type
    val closeLabel = localized("common.close")
    val reloadLabel = localized("shopImport.reload")
    Row(
        modifier.fillMaxWidth().heightIn(min = BAR_HEIGHT).padding(horizontal = 8.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        GlassSurface(
            CapsuleShape,
            Modifier
                .size(BAR_ROW)
                .testTag(SHOP_SIGN_IN_CLOSE)
                .button(interactionSource = null, indication = PressStyle.tactile(0.94f), role = Role.Button, onClick = close)
                .semantics { contentDescription = closeLabel },
            backdrop = null,
            behind = colors.background,
        ) {
            PeekSymbol("xmark", Modifier.align(Alignment.Center), font = type.fixed(17f, FontWeight.Normal), tint = colors.ink)
        }
        Row(
            Modifier.weight(1f).padding(horizontal = 8.dp).semantics(mergeDescendants = true) {}.testTag(SHOP_SIGN_IN_HOST),
            horizontalArrangement = Arrangement.spacedBy(4.dp, Alignment.CenterHorizontally),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            PeekSymbol("lock", font = type.fixed(13f, FontWeight.SemiBold), tint = colors.green)
            Text(
                frame.host, color = colors.ink, style = type.style(IosTextStyle.Subheadline, FontWeight.SemiBold).sfLines(),
                maxLines = 1, overflow = TextOverflow.Ellipsis,
            )
        }
        Box(
            Modifier
                .size(BAR_ROW)
                .testTag(SHOP_SIGN_IN_RELOAD)
                .button(interactionSource = null, indication = PlainPress, role = Role.Button) { frame.reload() }
                .semantics { contentDescription = reloadLabel },
            contentAlignment = Alignment.Center,
        ) {
            PeekSymbol("arrow.clockwise", font = type.fixed(19f, FontWeight.Normal), tint = colors.secondaryText)
        }
    }
}

/**
 * The frame's page made in this window and loaded at the start; torn down as it leaves. A page that can't be made fails
 * the frame, whose Try again makes it afresh.
 */
@SuppressLint("ViewConstructor") // Made in code alone.
private class ShopPageHolder(context: Context, private val frame: ShopFrame, pages: ShopWebPages) : FrameLayout(context) {
    private val page: ShopWebPage? = try {
        pages.page(context, frame.profile, frame.rules.computer == true, frame::pageKeeps, frame)
    } catch (_: RuntimeException) {
        frame.failed()
        null
    }

    init {
        setBackgroundColor(android.graphics.Color.WHITE)
        page?.let {
            addView(it.view, LayoutParams(MATCH_PARENT, MATCH_PARENT))
            frame.page = it
            it.load(frame.start)
        }
    }

    fun release() {
        val page = page ?: return
        if (frame.page === page) frame.page = null
        removeView(page.view)
        page.tearDown()
    }
}

/** The path of a page that signs a reader in, on a host of the shop's own. */
private val SIGN_IN_PATH = Regex("log-?in|sign-?in|oauth", RegexOption.IGNORE_CASE)

/** A page fully loaded. */
private const val FULL = 100

/** The bar's height, as the design's Android frame. */
private val BAR_HEIGHT = 60.dp

internal const val SHOP_SIGN_IN = "shopSignIn"
internal const val SHOP_SIGN_IN_CLOSE = "shopSignIn.close"
internal const val SHOP_SIGN_IN_RELOAD = "shopSignIn.reload"
internal const val SHOP_SIGN_IN_HOST = "shopSignIn.host"
internal const val SHOP_SIGN_IN_LINE = "shopSignIn.line"
internal const val SHOP_SIGN_IN_PAGE = "shopSignIn.page"
internal const val SHOP_SIGN_IN_WINDOW = "shopSignIn.window"
internal const val SHOP_SIGN_IN_PROGRESS = "shopSignIn.progress"
internal const val SHOP_SIGN_IN_FAILED = "shopSignIn.failed"
internal const val SHOP_SIGN_IN_AGAIN = "shopSignIn.again"
