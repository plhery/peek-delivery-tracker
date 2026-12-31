package com.plhery.peekdeliverytracker.ui.settings

import android.view.View
import com.plhery.peekdeliverytracker.core.httpsAddress
import java.net.URI

/** A window a shop's page opened for the reader, over it. */
interface ShopSignInWindow {
    val view: View

    /** The page itself was on its way there, and waits: once the window closes, it starts again at the orders. */
    val own: Boolean

    fun reload()

    /** Destroys it, once. */
    fun tearDown()
}

/** Who holds a page's windows. */
interface ShopWindows {
    /** Whether a window may go to [url]. */
    fun keeps(url: String): Boolean

    /** Whether the page's own trip to [url] opens a window there, as it signs the reader in. */
    fun takes(url: String): Boolean

    fun opened(window: ShopSignInWindow)

    /** How far [window]'s page has loaded, 0 to 100. */
    fun progress(window: ShopSignInWindow, percent: Int) = Unit

    /** [window] is at [url] ([isBlankPage] where it shows no page), whose server refused it (403) where [refused]. */
    fun at(window: ShopSignInWindow, url: String, refused: Boolean = false)

    /** [window] was sent to [url], where none goes; [followed] where the reader's tap sent it. */
    fun elsewhere(window: ShopSignInWindow, url: String, followed: Boolean)

    /** A form was posted in [window] to where none goes: nothing comes of it. */
    fun nowhere(window: ShopSignInWindow)

    /** [window]'s own page closed it. */
    fun closed(window: ShopSignInWindow)

    /** [window]'s page didn't load, or its renderer went. */
    fun failed(window: ShopSignInWindow)
}

/** Whether [url] is a window's before its first page, which whoever opened it may write in. */
internal fun isBlankPage(url: String) = url.substringBefore('#') == "about:blank"

/** Whose account a reader may sign in to a shop with, where it isn't the shop's own; [spot] in the counts. */
internal enum class ShopSignInAccount(val label: String, val spot: String, private val domain: String) {
    Google("Google", "google", "google.com"),
    Facebook("Facebook", "facebook", "facebook.com"),
    Apple("Apple", "apple", "apple.com");

    /** Whether [url] is where a shop sends the reader to sign in, and not another page of theirs. */
    private fun signsIn(url: URI): Boolean {
        val host = url.host.orEmpty().lowercase()
        val path = url.path.orEmpty()
        return when (this) {
            Google -> host == "accounts.google.com"
            Facebook -> under(host, domain) && ("/dialog/oauth" in path || path.startsWith("/login"))
            Apple -> host == "appleid.apple.com"
        }
    }

    /**
     * Whether [url] is where they say that they don't sign the reader in here: Google's own pages for it, or a page
     * the server [refused].
     */
    fun refuses(url: String, refused: Boolean): Boolean {
        val at = httpsAddress(url) ?: return false
        if (!under(at.host.orEmpty().lowercase(), domain)) return false
        val path = at.path.orEmpty()
        return refused || this == Google && (path.endsWith("/signin/rejected") || path.startsWith("/signin/oauth/error"))
    }

    companion object {
        /** Whose sign-in [url] is, if anyone's. */
        fun at(url: String): ShopSignInAccount? = httpsAddress(url)?.let { at -> entries.firstOrNull { it.signsIn(at) } }

        /**
         * Whether a sign-in with one of these accounts may go to [url]: their own sites, and the two Google signs the
         * reader in to on its way back, YouTube's and its own of the reader's country.
         */
        fun keeps(url: String): Boolean {
            val host = httpsAddress(url)?.host?.lowercase() ?: return false
            return entries.any { under(host, it.domain) } || host == "accounts.youtube.com" || GOOGLE_COUNTRY.matches(host)
        }

        private val GOOGLE_COUNTRY = Regex("""accounts\.google\.(?:com?\.)?[a-z]{2}""")
    }
}

/** Whether [host] is [domain] or on it. */
private fun under(host: String, domain: String) = host == domain || host.endsWith(".$domain")
