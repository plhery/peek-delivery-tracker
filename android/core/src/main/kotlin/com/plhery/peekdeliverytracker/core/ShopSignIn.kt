package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.ApiJson
import com.plhery.peekdeliverytracker.core.api.ShopImportRules
import com.plhery.peekdeliverytracker.core.api.ShopImportSite
import java.net.URI
import java.time.Instant
import java.util.Locale
import java.util.UUID
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.serialization.Serializable
import kotlinx.serialization.builtins.ListSerializer

// Signing in to a shop's site in Peek's frame: the shop's own pages in a web view of the site's own, which tell by their
// address whether the reader is signed in, asked to sign in or asked to answer a check. Peek reads no field of them.

/** What a page of a shop's site is to Peek, by its address and the shop's rules. */
enum class ShopPage {
    /** The shop's sign-in: the reader isn't signed in. */
    SignIn,

    /** A check only the reader answers: a code, a CAPTCHA, a confirmation. */
    Check,

    /** The reader's orders: they are signed in. */
    Orders,

    /** Another page of the site. */
    Other,

    /** Not a page of the site: another host, or one not served over https. */
    Elsewhere,
}

/**
 * What the page at [url] is on [site]: off the site where it isn't https on one of the site's hosts, else by the first
 * of the rules' paths its own starts with, segment by segment (`/ap/signin` takes `/ap/signin/x`, not `/ap/signins`).
 */
fun ShopImportRules.page(site: ShopImportSite, url: String): ShopPage {
    val address = siteAddress(site, url) ?: return ShopPage.Elsewhere
    val paths = paths ?: return ShopPage.Other
    val path = address.rawPath.orEmpty().ifEmpty { "/" }
    return when {
        paths.signIn.any { under(path, it) } -> ShopPage.SignIn
        paths.checks.any { under(path, it) } -> ShopPage.Check
        under(path, paths.orders) -> ShopPage.Orders
        else -> ShopPage.Other
    }
}

/** Whether the frame for [site] may go to [url]: https, on one of the site's hosts. Anything else opens in the browser. */
fun ShopImportRules.keeps(site: ShopImportSite, url: String): Boolean = siteAddress(site, url) != null

/** Where the frame starts: the site's orders, which the shop sends to its sign-in while the reader isn't signed in. */
fun ShopImportRules.ordersUrl(site: ShopImportSite): String? {
    val host = site.hosts.firstOrNull() ?: return null
    val orders = paths?.orders ?: return null
    return "https://$host$orders"
}

/** [url] where it is https on one of [site]'s hosts, at https' own port. */
private fun siteAddress(site: ShopImportSite, url: String): URI? {
    val address = try {
        URI(url)
    } catch (_: Exception) {
        return null
    }
    if (!address.scheme.equals("https", ignoreCase = true)) return null
    if (address.port != -1 && address.port != HTTPS_PORT) return null
    val host = address.host?.lowercase(Locale.ROOT) ?: return null
    return address.takeIf { site.hosts.any { it.lowercase(Locale.ROOT) == host } }
}

private fun under(path: String, prefix: String): Boolean =
    prefix.isNotEmpty() && (path == prefix || path.startsWith(if (prefix.endsWith("/")) prefix else "$prefix/"))

private const val HTTPS_PORT = 443

/**
 * The web view data of [account]'s sign-in to [site]: a WebView profile of its own, so that nothing of it is shared with
 * another site, another account signed in to Peek on this phone, or the app's other pages.
 */
fun shopProfile(account: UUID, site: String): String = "shop-${site.lowercase(Locale.ROOT)}-$account"

/** One of a shop's sites as this phone is connected to it, for an account. */
@Serializable
data class ShopConnection(
    val shop: String,
    val site: String,
    val state: State,
    /** When the reader signed in, in milliseconds since 1970. */
    val since: Long,
    /** Whether the reader allowed Peek to read the site while the app is closed. */
    val background: Boolean = false,
) {
    @Serializable
    enum class State {
        /** Signed in. */
        Connected,

        /** The shop signed the reader out: Peek reads nothing until they sign in again. */
        SignedOut,

        /** The shop asks a check only the reader answers. */
        Check,
    }
}

/**
 * The sites this phone is connected to, for each account signed in to Peek on it: kept on this device alone, never
 * synced. [flow] follows an account's.
 */
class ShopConnections(private val defaults: UserDefaults, private val now: () -> Instant = AppClock::now) {
    private val flows = mutableMapOf<UUID, MutableStateFlow<List<ShopConnection>>>()

    /** [account]'s connections, as they change. */
    fun flow(account: UUID): StateFlow<List<ShopConnection>> = state(account).asStateFlow()

    /** [account]'s connections. */
    fun connections(account: UUID): List<ShopConnection> = state(account).value

    /**
     * The reader signed in to [site] of [shop] for [account]: it is connected from now, read while the app is closed
     * where they allowed it ([background]).
     */
    fun connected(account: UUID, shop: String, site: String, background: Boolean) {
        val kept = connections(account).filterNot { it.site == site }
        save(account, kept + ShopConnection(shop, site, ShopConnection.State.Connected, now().toEpochMilli(), background))
    }

    private fun state(account: UUID): MutableStateFlow<List<ShopConnection>> =
        synchronized(flows) { flows.getOrPut(account) { MutableStateFlow(read(account)) } }

    private fun read(account: UUID): List<ShopConnection> = try {
        defaults.string(forKey = key(account))?.let { ApiJson.decodeFromString(LIST, it) }.orEmpty()
    } catch (_: Exception) {
        emptyList()
    }

    private fun save(account: UUID, connections: List<ShopConnection>) {
        defaults.set(ApiJson.encodeToString(LIST, connections), forKey = key(account))
        state(account).value = connections
    }

    private companion object {
        val LIST = ListSerializer(ShopConnection.serializer())

        fun key(account: UUID) = "sdt.shopConnections.v1.$account"
    }
}
