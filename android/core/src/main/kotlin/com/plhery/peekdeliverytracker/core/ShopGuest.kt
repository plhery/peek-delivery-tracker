package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.ShopImportResponse
import com.plhery.peekdeliverytracker.core.api.ShopPageSampleRequest
import com.plhery.peekdeliverytracker.core.api.ShopPause
import com.plhery.peekdeliverytracker.core.api.ShopReadResultRequest
import com.plhery.peekdeliverytracker.core.api.ShopReadResultRequestOutcome
import com.plhery.peekdeliverytracker.core.api.ShopReadingRequest
import java.time.Duration
import java.time.Instant
import java.util.UUID
import kotlinx.coroutines.delay

// Import from shops for a guest, as close to an account's as the server lets it be: the same rules, screens and reads,
// kept on this phone under an owner of the install's own ([ShopGuest]) where an account's are under its id, through the
// public routes (`/api/public/shop-import`, a lookup with `addedBy: shop`, a parcel's readings through its link). The
// server opens them while SHOP_IMPORT_GUESTS is on, and answers 404 otherwise, which hides the row.

/**
 * Whom Import from shops reads for on this phone while nobody is signed in: an id of the install's own, kept in the
 * app's preferences, which keys the guest's connected sites, the lines they added and their sites' web data as an
 * account's id keys its own. The server never hears it. Once someone signs in, the guest's sites and lines join the
 * account ([handOver]) and the guest starts again under a new id.
 */
class ShopGuest(private val defaults: UserDefaults, private val suffix: String = "") {
    /** The guest's owner id: made the first time it is asked for. */
    val id: UUID
        get() = defaults.string(forKey = key)?.let(::uuid) ?: UUID.randomUUID().also { defaults.set(it.toString(), forKey = key) }

    /**
     * Someone signed in as [account]: the sites the guest connected join the account's with their web data, so the
     * account goes on reading them without signing in to the shop again, and so do the lines the guest added and was
     * shown, so that a parcel or order they became isn't offered again. Nothing happens when the guest has none. The
     * guest's next id is a new one, whose web data no account shares.
     */
    fun handOver(account: UUID, connections: ShopConnections, imports: ShopImports) {
        val guest = defaults.string(forKey = key)?.let(::uuid) ?: return
        if (guest == account) return
        connections.handOver(guest, account)
        imports.handOver(guest, account)
        defaults.removeObject(forKey = key)
    }

    private val key get() = "sdt.shopImportGuest.v1$suffix"
}

/** Whose Import from shops the app shows: the account signed in, or this phone's guest ([guest]); none in the demo. */
fun AuthenticationState.shopOwner(guest: () -> UUID): UUID? = when (this) {
    is AuthenticationState.SignedIn -> user.id
    AuthenticationState.Welcome -> guest()
    else -> null
}

/** The public route of Import from shops' rules, for a guest. */
internal const val GUEST_SHOP_IMPORT = "api/public/shop-import"

/**
 * Import from shops' requests for a guest, through the public routes, with no sign-in or cookies: the rules, with no
 * page to send (the server takes pages from accounts alone, so a guest's rules take none: [ShopImportRules.samples]
 * left out), and each read reported as its site and outcome alone. A parcel's Track page goes through its link with
 * the owner key ([reading]). The server pauses no guest's parcels: a read signed out or stopped by a check, or a site
 * disconnected, marks them here ([pause], with null where a read reached the orders and clears it), as the server
 * marks an account's.
 */
fun guestShopImportClient(
    configuration: AppConfiguration,
    transport: HttpTransport,
    reading: suspend (parcel: UUID, ShopReadingRequest) -> Unit,
    pause: (site: String, ShopPause?) -> Unit,
): ShopImportClient = object : ShopImportClient {
    override suspend fun read(tag: String?): ShopImportAnswer {
        val headers = linkedMapOf("Accept" to "application/json")
        if (tag != null) headers["If-None-Match"] = tag
        val request = HttpRequest(
            url = configuration.apiBaseUrl.appendingPath(GUEST_SHOP_IMPORT).appendingQueryItems(
                listOf(UrlComponents.QueryItem("schema", SHOP_RULES_SCHEMA.toString())),
            ),
            headers = headers, timeout = 30.0, handlesCookies = false,
        )
        val response = send(transport, request)
        return when (response.statusCode) {
            200 -> {
                val value = try {
                    decodeSwiftKeys(ShopImportResponseReader, response.body)
                } catch (_: Exception) {
                    throw DeliveryApiError.InvalidResponse()
                }
                ShopImportAnswer.Rules(value.withoutSamples(), response.header("ETag"), ShopImportResponseReader.served(response.body))
            }
            304 -> ShopImportAnswer.Unchanged
            404 -> ShopImportAnswer.Closed
            else -> throw Maintenance.serverDown(response) ?: DeliveryApiError.ServiceFailed(response.statusCode)
        }
    }

    override suspend fun reading(parcel: UUID, value: ShopReadingRequest) = reading.invoke(parcel, value)

    override suspend fun result(value: ShopReadResultRequest) {
        when (value.outcome) {
            ShopReadResultRequestOutcome.SignedOut -> pause(value.site, ShopPause.SignedOut)
            ShopReadResultRequestOutcome.Check -> pause(value.site, ShopPause.Check)
            ShopReadResultRequestOutcome.Disconnected -> pause(value.site, ShopPause.Disconnected)
            ShopReadResultRequestOutcome.Read, ShopReadResultRequestOutcome.Nothing -> pause(value.site, null)
            else -> Unit
        }
        // Counted, and nothing more: a guest's reads keep no page's census.
        val body = JsonEncoder.deliveryTracker.encode(ShopReadResultRequest.serializer(), ShopReadResultRequest(value.site, value.outcome))
        val request = HttpRequest(
            url = configuration.apiBaseUrl.appendingPath("$GUEST_SHOP_IMPORT/reads"), method = "POST",
            headers = linkedMapOf("Accept" to "application/json", "Content-Type" to "application/json"),
            body = body, timeout = 30.0, handlesCookies = false,
        )
        val response = send(transport, request)
        if (response.statusCode != 200) throw Maintenance.serverDown(response) ?: DeliveryApiError.ServiceFailed(response.statusCode)
    }

    // A guest's rules take no pages, so nothing offers to send one.
    override suspend fun sample(value: ShopPageSampleRequest): Boolean = false
}

/** [this] with no shop taking pages: what a guest's phone reads, as it sends none. */
internal fun ShopImportResponse.withoutSamples(): ShopImportResponse = copy(shops = shops.map { it.copy(samples = null) })

private suspend fun send(transport: HttpTransport, request: HttpRequest): HttpResponse = try {
    transport.data(request)
} catch (error: Exception) {
    throw Maintenance.failure(error)
}

/**
 * Import from shops' requests for whoever uses the app: the account's ([account]) while someone is signed in, the
 * guest's public ones ([guest]) otherwise ([guestNow]).
 */
class OwnerShopImportClient(
    private val account: ShopImportClient,
    private val guest: ShopImportClient,
    private val guestNow: () -> Boolean,
) : ShopImportClient {
    private val now: ShopImportClient get() = if (guestNow()) guest else account

    override suspend fun read(tag: String?) = now.read(tag)

    override suspend fun reading(parcel: UUID, value: ShopReadingRequest) = now.reading(parcel, value)

    override suspend fun result(value: ShopReadResultRequest) = now.result(value)

    override suspend fun sample(value: ShopPageSampleRequest) = now.sample(value)
}

/**
 * Paces the lookups a guest's pick list adds: the server takes [limit] lookups a minute from a phone without an
 * account, so a longer list waits, between them, until the oldest of the last [limit] is a minute old. The lines
 * already added show as Already in Peek meanwhile, and the Add button counts down what is left.
 */
class ShopAddPace(
    private val limit: Int = GUEST_LOOKUPS_A_MINUTE,
    private val window: Duration = Duration.ofMinutes(1),
    private val now: () -> Instant = AppClock::now,
    private val wait: suspend (Duration) -> Unit = { delay(it.toMillis()) },
) {
    /** When the last [limit] lookups went, oldest first. */
    private val made = ArrayDeque<Instant>()

    /** Waits until one more lookup fits in the minute, then counts it, at the time it was due. */
    suspend fun next() {
        val at = now()
        while (made.isNotEmpty() && !made.first().plus(window).isAfter(at)) made.removeFirst()
        if (made.size < limit) {
            made.addLast(at)
            return
        }
        val due = made.removeFirst().plus(window)
        made.addLast(due)
        wait(Duration.between(at, due))
    }

    /** The server said the minute's lookups are spent ([seconds] to wait): none more until then. */
    suspend fun refused(seconds: Double) {
        made.clear()
        wait(Duration.ofMillis((seconds.coerceIn(1.0, MOST_REFUSED_WAIT) * 1_000).toLong()))
    }

    companion object {
        /** The lookups a guest may make in a minute (`POST /api/public/parcels`). */
        const val GUEST_LOOKUPS_A_MINUTE = 6

        /** The longest a refused lookup waits before it is tried again, in seconds. */
        const val MOST_REFUSED_WAIT = 65.0
    }
}
