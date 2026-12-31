package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.ApiJson
import com.plhery.peekdeliverytracker.core.api.ShopImportRules
import com.plhery.peekdeliverytracker.core.api.ShopImportSite
import com.plhery.peekdeliverytracker.core.api.ShopReadFailure
import com.plhery.peekdeliverytracker.core.api.ShopReadFailureReason
import com.plhery.peekdeliverytracker.core.api.ShopReadResultRequestOutcome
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
 * The path is matched without the language segment the rules' `language` pattern finds (Amazon's `/-/en/`), as the
 * reader matches it.
 */
fun ShopImportRules.page(site: ShopImportSite, url: String): ShopPage {
    val address = siteAddress(site, url) ?: return ShopPage.Elsewhere
    val paths = paths ?: return ShopPage.Other
    val path = withoutLanguage(address.rawPath.orEmpty(), paths.language).ifEmpty { "/" }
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

/**
 * Whether the shop refused the page (HTTP 403): the reader's orders answered so are the shop's own check, at the orders'
 * address and not at one the rules know as a check (Shein), which only the reader passes, on the shop's own page.
 */
val ShopReadFailure.isRefusal: Boolean get() = reason == ShopReadFailureReason.Http && status == HTTP_FORBIDDEN

/** [url] where it is https on one of [site]'s hosts, at https' own port. */
private fun siteAddress(site: ShopImportSite, url: String): URI? {
    val address = httpsAddress(url) ?: return null
    return address.takeIf { site.hosts.any { it.equals(address.host, ignoreCase = true) } }
}

/** [url] up to its query, where it is https on a host, at https' own port. A browser's query may hold what [URI] refuses. */
fun httpsAddress(url: String): URI? {
    val address = try {
        URI(url.substringBefore('?').substringBefore('#'))
    } catch (_: Exception) {
        return null
    }
    if (!address.scheme.equals("https", ignoreCase = true) || address.host.isNullOrEmpty()) return null
    return address.takeIf { it.port == -1 || it.port == HTTPS_PORT }
}

/** [path] with the first match of the rules' [language] pattern taken off; as it is where the pattern is absent or bad. */
private fun withoutLanguage(path: String, language: String?): String {
    if (language.isNullOrEmpty()) return path
    return try {
        Regex(language).replaceFirst(path, "")
    } catch (_: IllegalArgumentException) {
        path
    }
}

private fun under(path: String, prefix: String): Boolean =
    prefix.isNotEmpty() && (path == prefix || path.startsWith(if (prefix.endsWith("/")) prefix else "$prefix/"))

private const val HTTPS_PORT = 443
private const val HTTP_FORBIDDEN = 403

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
    /** When a read last reached the site's orders, in milliseconds since 1970; null before the first. */
    val read: Long? = null,
    /**
     * The web data profile of its sign-in where it isn't the owner's own ([shopProfile]): a guest's, which the account
     * signed in to took over with the site ([ShopConnections.handOver]).
     */
    val profile: String? = null,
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

    /** Whether the reader has to do something before Peek reads the site again. */
    val troubled: Boolean get() = state != State.Connected

    /**
     * Whether Peek reads the site as it comes to the front at [now] (milliseconds since 1970): connected, and last read,
     * or signed in where it hasn't been read yet, [OPENING_READ_GAP] or longer ago (TECH.md, "What a read costs Amazon").
     */
    fun dueOnOpening(now: Long): Boolean = state == State.Connected && now - (read ?: since) >= OPENING_READ_GAP

    /**
     * Whether Peek reads the site while the app is closed at [now] (milliseconds since 1970): connected, allowed to
     * ([background]), and last read [BACKGROUND_WAITING_GAP] ago while something of it [waits] on this phone (an order
     * kept for its number, a parcel only the phone follows), else [BACKGROUND_GAP] ago, for new orders. The checks come
     * every [BACKGROUND_WAITING_GAP] give or take the system's leeway, so a site is due [BACKGROUND_EARLY] early.
     */
    fun dueInBackground(now: Long, waits: Boolean): Boolean =
        state == State.Connected && background && now - (read ?: since) >= (if (waits) BACKGROUND_WAITING_GAP else BACKGROUND_GAP) - BACKGROUND_EARLY

    /**
     * Whether news of a parcel of the site that waits for its carrier's number ([waitsForShopNumber]), as a push brings
     * it, has Peek read the site while the app is closed at [now]: connected, allowed to ([background]), and last read
     * [OPENING_READ_GAP] or longer ago.
     */
    fun dueOnNews(now: Long): Boolean = state == State.Connected && background && now - (read ?: since) >= OPENING_READ_GAP

    companion object {
        /** The shortest time between two reads of a site on opening: 30 minutes, in milliseconds. */
        const val OPENING_READ_GAP = 30 * 60 * 1000L

        /** How often a site with something waiting on this phone is read while the app is closed: 6 hours, in milliseconds. */
        const val BACKGROUND_WAITING_GAP = 6 * 60 * 60 * 1000L

        /** How often any other site is read while the app is closed, for new orders: a day, in milliseconds. */
        const val BACKGROUND_GAP = 24 * 60 * 60 * 1000L

        /** How much earlier than its gap a site is read in the background, for the checks' leeway: an hour, in milliseconds. */
        const val BACKGROUND_EARLY = 60 * 60 * 1000L
    }
}

/**
 * What a shop's rows say of its sites on this device: how many are connected, when the latest read was ([read],
 * milliseconds since 1970, or none yet), and the first site that signed the reader out or asks a check ([trouble]).
 */
data class ShopStanding(val sites: Int, val read: Long?, val trouble: ShopConnection?)

/** How [connections], one shop's, stand together: null for none. */
fun shopStanding(connections: List<ShopConnection>): ShopStanding? =
    if (connections.isEmpty()) null else ShopStanding(connections.size, connections.mapNotNull { it.read }.maxOrNull(), connections.firstOrNull { it.troubled })

/**
 * The shops page's groups: those of [shops] with a site connected on this device ([connections]) under Connected, then
 * the others; each in the order the server lists them.
 */
data class ShopsListed(val connected: List<ShopImportRules>, val more: List<ShopImportRules>)

/** [shops] as the shops page lists them ([ShopsListed]). */
fun shopsListed(shops: List<ShopImportRules>, connections: List<ShopConnection>): ShopsListed {
    val (connected, more) = shops.partition { rules -> connections.any { it.shop == rules.shop } }
    return ShopsListed(connected, more)
}

/**
 * The sites this phone is connected to, for each account signed in to Peek on it: kept on this device alone, never
 * synced. [flow] follows an account's. A site disconnected leaves its web data's profile to be deleted ([forgotten]), as a
 * WebView profile can't be while this run of the app has loaded it; signing in to the site again keeps it.
 */
class ShopConnections(private val defaults: UserDefaults, private val now: () -> Instant = AppClock::now) {
    private val flows = mutableMapOf<UUID, MutableStateFlow<List<ShopConnection>>>()

    /** [account]'s connections, as they change. */
    fun flow(account: UUID): StateFlow<List<ShopConnection>> = state(account).asStateFlow()

    /** [account]'s connections. */
    fun connections(account: UUID): List<ShopConnection> = state(account).value

    /** The web data profile of [account]'s sign-in to [site]: the one its connection took over, else the account's own. */
    fun profile(account: UUID, site: String): String =
        connections(account).firstOrNull { it.site == site }?.profile ?: shopProfile(account, site)

    /**
     * The reader signed in to [site] of [shop] for [account]: it is connected from now, read while the app is closed
     * where they allowed it ([background]). Signed in again, it keeps its place and when it was last read.
     */
    fun connected(account: UUID, shop: String, site: String, background: Boolean) {
        val kept = connections(account)
        val before = kept.firstOrNull { it.site == site }
        val made = ShopConnection(shop, site, ShopConnection.State.Connected, now().toEpochMilli(), background, before?.read, before?.profile)
        save(account, if (before != null) kept.map { if (it.site == site) made else it } else kept + made)
        setForgotten(forgotten() - (made.profile ?: shopProfile(account, site)))
    }

    /** [account] allowed, or stopped, reading [shop]'s sites while the app is closed ([on]): each of them alike. */
    fun background(account: UUID, shop: String, on: Boolean) {
        val kept = connections(account)
        if (kept.none { it.shop == shop && it.background != on }) return
        save(account, kept.map { if (it.shop == shop) it.copy(background = on) else it })
    }

    /** Whether [account] was asked on this phone if [shop] may be read while the app is closed. */
    fun askedBackground(account: UUID, shop: String): Boolean = shop in asked(account)

    /** [account] was asked whether [shop] may be read while the app is closed: they aren't asked again. */
    fun askBackground(account: UUID, shop: String) {
        val kept = asked(account)
        if (shop !in kept) defaults.set((kept + shop).sorted().joinToString(","), forKey = askedKey(account))
    }

    private fun asked(account: UUID): Set<String> = defaults.string(forKey = askedKey(account))?.split(',')?.filter { it.isNotEmpty() }?.toSet().orEmpty()

    /** Whether any of [account]'s sites is read while the app is closed. */
    fun anyBackground(account: UUID): Boolean = connections(account).any { it.background }

    /**
     * How a read of [site] ended for [account]: one that reached the orders makes it connected, read now; one stopped by
     * the shop's sign-in or a check says so. A read that failed changes nothing.
     */
    fun ended(account: UUID, site: String, outcome: ShopReadResultRequestOutcome) {
        val state = when (outcome) {
            ShopReadResultRequestOutcome.Read, ShopReadResultRequestOutcome.Nothing -> ShopConnection.State.Connected
            ShopReadResultRequestOutcome.SignedOut -> ShopConnection.State.SignedOut
            ShopReadResultRequestOutcome.Check -> ShopConnection.State.Check
            else -> return
        }
        val kept = connections(account)
        if (kept.none { it.site == site }) return
        save(account, kept.map { if (it.site == site) it.copy(state = state, read = if (state == ShopConnection.State.Connected) now().toEpochMilli() else it.read) else it })
    }

    /** Disconnects [site] for [account]: its web data's profile is to be deleted ([forgotten]). */
    fun disconnect(account: UUID, site: String) {
        val kept = connections(account)
        if (kept.none { it.site == site }) return
        val profile = profile(account, site)
        save(account, kept.filterNot { it.site == site })
        setForgotten(forgotten() + profile)
    }

    /**
     * [from]'s connections join [to]'s, each with the web data it signed in with, so that [to] reads the sites without
     * signing in to them again: a guest's, as someone signs in. A site [to] is connected to already keeps its own, and
     * [from]'s web data for it is to be deleted ([forgotten]). [from] is left with none, and [to] isn't asked again about
     * reading a shop in the background [from] was asked about.
     */
    fun handOver(from: UUID, to: UUID) {
        val askedBefore = asked(from)
        if (askedBefore.isNotEmpty()) {
            defaults.set((asked(to) + askedBefore).sorted().joinToString(","), forKey = askedKey(to))
            defaults.removeObject(forKey = askedKey(from))
        }
        val moving = connections(from)
        if (moving.isEmpty()) return
        val kept = connections(to)
        val (twins, joining) = moving.partition { site -> kept.any { it.site == site.site } }
        save(to, kept + joining.map { it.copy(profile = it.profile ?: shopProfile(from, it.site)) })
        save(from, emptyList())
        defaults.removeObject(forKey = key(from))
        if (twins.isNotEmpty()) setForgotten(forgotten() + twins.map { it.profile ?: shopProfile(from, it.site) })
    }

    /** The web data profiles of the sites disconnected, to delete once nothing in the app has loaded them. */
    fun forgotten(): Set<String> = defaults.string(forKey = FORGOTTEN)?.split(',')?.filter { it.isNotEmpty() }?.toSet().orEmpty()

    /** [profiles] are deleted: they are no longer [forgotten]. */
    fun deleted(profiles: Set<String>) {
        if (profiles.isNotEmpty()) setForgotten(forgotten() - profiles)
    }

    private fun setForgotten(profiles: Set<String>) {
        if (profiles.isEmpty()) defaults.removeObject(forKey = FORGOTTEN) else defaults.set(profiles.sorted().joinToString(","), forKey = FORGOTTEN)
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
        const val FORGOTTEN = "sdt.shopProfilesForgotten.v1"

        fun key(account: UUID) = "sdt.shopConnections.v1.$account"

        fun askedKey(account: UUID) = "sdt.shopBackgroundAsked.v1.$account"
    }
}
