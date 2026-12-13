package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.ApiJson
import com.plhery.peekdeliverytracker.core.api.ShopImportResponse
import com.plhery.peekdeliverytracker.core.api.ShopImportRules
import com.plhery.peekdeliverytracker.core.api.ShopImportSite
import com.plhery.peekdeliverytracker.core.api.ShopReadResultRequestOutcome
import com.plhery.peekdeliverytracker.core.api.ShopReadingRequest
import com.plhery.peekdeliverytracker.core.api.TrackingStage
import java.security.KeyFactory
import java.security.PublicKey
import java.security.Signature
import java.security.spec.X509EncodedKeySpec
import java.util.Base64
import java.util.Locale
import java.util.UUID
import kotlin.coroutines.cancellation.CancellationException
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.JsonTransformingSerializer
import kotlinx.serialization.json.booleanOrNull
import kotlinx.serialization.json.intOrNull
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive

// Settings › Import from shops: the shops whose orders Peek reads on this phone, signed in to each of the shop's sites
// in a web view of its own. The server opens it to some accounts only, and serves the rules the app reads the pages with.

internal const val SHOP_IMPORT = "/api/account/shop-import"

/** The format of the rules this version reads: the server serves no shop to an app that asks for another. */
const val SHOP_RULES_SCHEMA = 1

/** What the server answered when asked for the rules. */
sealed interface ShopImportAnswer {
    /** 404: Import from shops isn't open to the account. */
    data object Closed : ShopImportAnswer

    /** 304: the rules are the ones the tag sent was given with. */
    data object Unchanged : ShopImportAnswer

    /**
     * The rules, and the tag that names them ([tag]), sent back next time; [served] holds each shop's signed rules (JSON),
     * by shop, for the shop reader, which reads the parts [value] leaves out.
     */
    data class Rules(
        val value: ShopImportResponse,
        val tag: String?,
        val served: Map<String, String> = emptyMap(),
    ) : ShopImportAnswer
}

/** Import from shops' requests of `DeliveryApiClient`, for the account signed in: the app's client, or a test's fake. */
interface ShopImportClient {
    /** The shops and their rules; [tag], the last answer's, makes an unchanged one [ShopImportAnswer.Unchanged]. */
    suspend fun read(tag: String?): ShopImportAnswer

    /** What the phone read on the Track page of [parcel], one it follows from the reader's shop account. */
    suspend fun reading(parcel: UUID, value: ShopReadingRequest)

    /** How a read of [site] went. */
    suspend fun result(site: String, outcome: ShopReadResultRequestOutcome)
}

/** Import from shops' requests through the app's API client. */
fun DeliveryApiClient.shopImportClient(): ShopImportClient = object : ShopImportClient {
    override suspend fun read(tag: String?) = readShopImport(tag)

    override suspend fun reading(parcel: UUID, value: ShopReadingRequest) = sendShopReading(parcel, value)

    override suspend fun result(site: String, outcome: ShopReadResultRequestOutcome) = sendShopRead(site, outcome)
}

/**
 * The keys the shops' rules must be signed with, and the domains each shop's sites may use: shared/shop-import/trust.json,
 * bundled as ShopTrust.json. The server serves each shop's rules as committed and signed (`signed`) with a key it never
 * holds, so neither it nor a bad commit can make the app open a page outside a shop's own domains; the fields served
 * beside them only narrow them. A key or a shop's domain changes with an app release.
 */
class ShopTrust(val keys: List<PublicKey>, val hosts: Map<String, List<String>>) {
    /** Whether [signature] (DER in base64) signs the UTF-8 of [rules] with one of the keys. */
    fun verifies(rules: String, signature: String): Boolean {
        val der = try {
            Base64.getDecoder().decode(signature)
        } catch (_: IllegalArgumentException) {
            return false
        }
        val bytes = rules.encodeToByteArray()
        return keys.any { key ->
            try {
                Signature.getInstance("SHA256withECDSA").run {
                    initVerify(key)
                    update(bytes)
                    verify(der)
                }
            } catch (_: Exception) {
                false
            }
        }
    }

    /** Whether [host] is one of [shop]'s domains: one of them, or under one. */
    fun allows(host: String, shop: String): Boolean {
        val name = host.lowercase(Locale.ROOT)
        return hosts[shop].orEmpty().any { name == it || name.endsWith(".$it") }
    }

    /**
     * The shop as the app reads it from [served], one shop of the answer: its signed rules, once they verify, with the
     * shop and each site enabled only where the served copy says so too (the served reason wins when that copy turns one
     * off), a site the served copy doesn't list dropped, and each site's hosts outside the shop's domains, then a site
     * left with none. Null without a valid signature. The second is the signed rules, for the shop reader.
     */
    fun shop(served: JsonObject): Pair<JsonObject, String>? {
        val signed = served["signed"] as? JsonObject ?: return null
        val text = signed.string("rules") ?: return null
        val signature = signed.string("signature") ?: return null
        if (!verifies(text, signature)) return null
        val rules = try {
            ApiJson.parseToJsonElement(text) as? JsonObject
        } catch (_: Exception) {
            null
        } ?: return null
        val shop = rules.string("shop") ?: return null
        if (shop != served.string("shop")) return null
        val servedSites = (served["sites"] as? JsonArray).orEmpty().filterIsInstance<JsonObject>()
        val sites = (rules["sites"] as? JsonArray).orEmpty().filterIsInstance<JsonObject>().mapNotNull { site ->
            val name = site.string("site") ?: return@mapNotNull null
            val other = servedSites.firstOrNull { it.string("site") == name } ?: return@mapNotNull null
            val hosts = (site["hosts"] as? JsonArray).orEmpty()
                .mapNotNull { (it as? JsonPrimitive)?.takeIf { host -> host.isString }?.content }
                .filter { allows(it, shop) }
            if (hosts.isEmpty()) null else JsonObject(narrow(site, other) + ("hosts" to JsonArray(hosts.map(::JsonPrimitive))))
        }
        return JsonObject(narrow(rules, served) + ("sites" to JsonArray(sites))) to text
    }

    companion object {
        /** The app's own. */
        val bundled: ShopTrust by lazy {
            try {
                parse(SharedResources.text("ShopTrust.json"))
            } catch (_: Exception) {
                ShopTrust(emptyList(), emptyMap())
            }
        }

        /** trust.json: `keys`, SPKI DER in base64, and `hosts`, each shop's domains. */
        fun parse(json: String): ShopTrust {
            val trust = ApiJson.parseToJsonElement(json).jsonObject
            val keys = (trust["keys"] as? JsonArray).orEmpty().mapNotNull { key ->
                try {
                    KeyFactory.getInstance("EC").generatePublic(X509EncodedKeySpec(Base64.getDecoder().decode(key.jsonPrimitive.content)))
                } catch (_: Exception) {
                    null
                }
            }
            val hosts = (trust["hosts"] as? JsonObject).orEmpty().mapValues { (_, domains) ->
                (domains as? JsonArray).orEmpty().mapNotNull { (it as? JsonPrimitive)?.takeIf { domain -> domain.isString }?.content }
            }
            return ShopTrust(keys, hosts)
        }

        /** [value] enabled only if [served] is too, with [served]'s reason when it is off. */
        private fun narrow(value: JsonObject, served: JsonObject): Map<String, JsonElement> {
            val on = served.flag("enabled")
            val reason = served.string("reason")?.takeUnless { on }
            return value + ("enabled" to JsonPrimitive(value.flag("enabled") && on)) +
                (reason?.let { mapOf("reason" to JsonPrimitive(it)) }.orEmpty())
        }

        private fun JsonObject.string(key: String): String? = (this[key] as? JsonPrimitive)?.takeIf { it.isString }?.content

        /** A JSON `true`, and not a string or a number. */
        private fun JsonObject.flag(key: String): Boolean = (this[key] as? JsonPrimitive)?.takeUnless { it.isString }?.booleanOrNull == true
    }
}

/**
 * [ShopImportResponse] read leniently: a shop whose rules aren't signed with a key [trust] holds drops out (the app reads
 * a shop from its signed rules alone, [ShopTrust.shop]), and so does a shop in another format, or one this version can't
 * read, instead of failing the whole answer, and so does a site it can't read, or a page code whose stage a newer server
 * adds.
 */
open class ShopImportReader(private val trust: () -> ShopTrust) :
    JsonTransformingSerializer<ShopImportResponse>(ShopImportResponse.serializer()) {
    override fun transformDeserialize(element: JsonElement): JsonElement {
        val response = element as? JsonObject ?: return element
        val shops = response["shops"] as? JsonArray ?: return element
        val trust = trust()
        val trusted = shops.mapNotNull { (it as? JsonObject)?.let(trust::shop)?.first }
        return JsonObject(response + ("shops" to JsonArray(trusted.mapNotNull(::shop))))
    }

    private fun shop(shop: JsonObject): JsonElement? {
        if ((shop["schema"] as? JsonPrimitive)?.intOrNull != SHOP_RULES_SCHEMA) return null
        val codes = (shop["codes"] as? JsonObject)?.filterValues { stage ->
            (stage as? JsonPrimitive)?.takeIf { it.isString }?.content?.let(TrackingStage::fromRawValue) != null
        }
        val sites = (shop["sites"] as? JsonArray)?.filter { readable(ShopImportSite.serializer(), it) }
        val kept = JsonObject(shop + ("codes" to JsonObject(codes.orEmpty())) + ("sites" to JsonArray(sites.orEmpty())))
        return kept.takeIf { readable(ShopImportRules.serializer(), it) }
    }

    /** Each shop's signed rules in [body] (JSON), by shop, once they verify: none where it isn't JSON. */
    fun served(body: ByteArray): Map<String, String> = try {
        val shops = (ApiJson.parseToJsonElement(body.decodeToString()) as? JsonObject)?.get("shops") as? JsonArray
        val trust = trust()
        shops.orEmpty().mapNotNull { it as? JsonObject }.mapNotNull(trust::shop)
            .mapNotNull { (rules, text) -> (rules["shop"] as? JsonPrimitive)?.content?.let { it to text } }
            .toMap()
    } catch (_: Exception) {
        emptyMap()
    }

    private fun <T> readable(serializer: kotlinx.serialization.KSerializer<T>, element: JsonElement): Boolean =
        try {
            ApiJson.decodeFromJsonElement(serializer, element)
            true
        } catch (_: Exception) {
            false
        }
}

/** The app's reader of the answer, with the app's own keys and domains ([ShopTrust.bundled]). */
object ShopImportResponseReader : ShopImportReader({ ShopTrust.bundled })

/** How the app offers one of a shop's sites. */
enum class ShopSiteState {
    /** The reader may connect it, and Peek reads it. */
    Open,

    /** Peek stopped reading it while it fixes how: the server's kill switch, for the site or the whole shop. */
    Paused,

    /** Not offered: Peek hasn't checked it yet, or the server says why in words this version doesn't know. */
    Hidden,
}

/** How the app offers [site]: a shop that is off pauses each site it would offer. */
fun ShopImportRules.state(site: ShopImportSite): ShopSiteState = when {
    !site.enabled && site.reason != PAUSED -> ShopSiteState.Hidden
    enabled && site.enabled -> ShopSiteState.Open
    else -> ShopSiteState.Paused
}

/** The sites offered, open or paused, in the order the rules list them. */
val ShopImportRules.offeredSites: List<ShopImportSite>
    get() = sites.filter { state(it) != ShopSiteState.Hidden }

/** The sites the reader may connect now. */
val ShopImportRules.openSites: List<ShopImportSite>
    get() = sites.filter { state(it) == ShopSiteState.Open }

/** Whether the shop offers sites, every one of them paused: its row says so, and connects none. */
val ShopImportRules.paused: Boolean
    get() = offeredSites.isNotEmpty() && openSites.isEmpty()

/**
 * The open site the reader most likely shops on: the one whose domain ends with the country of [locale] (amazon.fr in
 * France, amazon.co.uk in the United Kingdom, amazon.com in the United States), else the first open one.
 */
fun ShopImportRules.likelySite(locale: Locale = Locale.getDefault()): ShopImportSite? {
    val country = locale.country.lowercase(Locale.ROOT)
    return openSites.firstOrNull { siteCountry(it.site) == country } ?: openSites.firstOrNull()
}

/**
 * [sites] in the order the reader picks from them: the one of [locale]'s country first, then the others by the name of
 * their country in [language] (amazon.de as "Allemagne" in French), so that a list of twenty reads in order.
 */
fun shopSitePickOrder(sites: List<ShopImportSite>, language: AppLanguage, locale: Locale = Locale.getDefault()): List<ShopImportSite> {
    val country = locale.country.lowercase(Locale.ROOT)
    val (own, others) = sites.partition { siteCountry(it.site) == country }
    val names = LocalizedComparison.Loose.comparator(language.locale)
    return own + others.sortedWith(compareBy(names) { shopSiteCountryName(it.site, language) ?: it.site })
}

/** The name of the country [site] is for, in [language]: "Germany" for amazon.de in English, "United States" for amazon.com. */
fun shopSiteCountryName(site: String, language: AppLanguage): String? {
    val code = siteCountry(site).uppercase(Locale.ROOT)
    return TrackingLocation.countryName(code, language).takeIf { it != code }
}

/** The country a shop's domain is for, as ISO 3166 writes it in lowercase: "com" is the United States', "uk" "gb". */
internal fun siteCountry(site: String): String = when (val end = site.substringAfterLast('.')) {
    "com" -> "us"
    "uk" -> "gb"
    else -> end
}

private const val PAUSED = "paused"

/**
 * What the server offers the account [account]: the shops and their rules, the tag they came with, and each shop's rules
 * as served ([ShopImportAnswer.Rules.served]).
 */
data class ShopImportOffer(
    val account: UUID,
    val value: ShopImportResponse,
    val tag: String?,
    val served: Map<String, String> = emptyMap(),
)

/**
 * Import from shops for the account signed in: whether the server opens it to the account, and the rules it reads
 * each shop with, asked as Settings opens.
 *
 * [offerFlow] is null until a read finds it open: the server answers 404 to every account it isn't open to, and Settings
 * then shows no row. After a 404 the account isn't asked again until the app starts again. A read sends the tag of the
 * rules kept, and a 304 keeps them. A read that fails leaves what was read before, and what was read for one account
 * never shows for another; a read that answers after a newer one began is set aside. Used from the main thread.
 */
class ShopImportStore(private val client: ShopImportClient) {
    private val offerState = MutableStateFlow<ShopImportOffer?>(null)

    /** What was last read, for the account it was read for. */
    val offerFlow: StateFlow<ShopImportOffer?> = offerState.asStateFlow()

    /** The shops the server offers [account], or null: Settings' row and pages show only for it. */
    fun offer(account: UUID?): ShopImportResponse? = offerState.value?.takeIf { it.account == account }?.value

    /** [shop]'s signed rules served to [account] (JSON), which the shop reader reads pages with. */
    fun served(account: UUID?, shop: String): String? = offerState.value?.takeIf { it.account == account }?.served?.get(shop)

    /** The accounts the server answered 404 for since the app started. */
    private val closed = mutableSetOf<UUID>()

    /** Bumped as each read begins: a read that answers after a newer one began is set aside. */
    private var reads = 0

    /** Asks the server what it offers [account], unless it answered 404 for it since the app started. */
    suspend fun read(account: UUID) {
        if (account in closed) return
        val read = ++reads
        val kept = offerState.value?.takeIf { it.account == account }
        val answer = try {
            client.read(kept?.tag)
        } catch (error: CancellationException) {
            throw error
        } catch (_: Exception) {
            return
        }
        if (read != reads) return
        when (answer) {
            ShopImportAnswer.Closed -> {
                closed += account
                offerState.value = null
            }
            ShopImportAnswer.Unchanged -> if (kept != null) offerState.value = kept
            is ShopImportAnswer.Rules -> offerState.value = ShopImportOffer(account, answer.value, answer.tag, answer.served)
        }
    }
}

/**
 * The shops Peek can't read yet, as the shops page lists them, and those the reader said they'd use on this device
 * ("I'd use this"), kept so the page says "Noted" next time.
 */
class ShopImportWishes(private val defaults: UserDefaults) {
    /** The shops the reader said they'd use. */
    fun wished(): Set<String> = defaults.string(forKey = KEY)?.split(',')?.filter { it.isNotEmpty() }?.toSet().orEmpty()

    /** Keeps [shop] among the wished; false when it already was. */
    fun wish(shop: String): Boolean {
        val wished = wished()
        if (shop in wished) return false
        defaults.set((wished + shop).sorted().joinToString(","), forKey = KEY)
        return true
    }

    companion object {
        private const val KEY = "sdt.shopImportWishes.v1"

        /**
         * The shops to come, by how often their orders come to Peek: their ids, and names as the shops write them. One
         * the server offers shows among the shops instead.
         */
        val upcoming = listOf("vinted" to "Vinted", "aliexpress" to "AliExpress", "temu" to "Temu", "ebay" to "eBay", "shein" to "Shein")
    }
}
