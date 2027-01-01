package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.ApiJson
import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.DeliveryAddress
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.CatalogExpressions.capture
import com.plhery.peekdeliverytracker.core.CatalogExpressions.foundationMatches
import com.plhery.peekdeliverytracker.core.CatalogExpressions.foundationReplacing
import com.plhery.peekdeliverytracker.core.CatalogExpressions.hits
import com.plhery.peekdeliverytracker.core.CatalogExpressions.matches
import com.plhery.peekdeliverytracker.core.CatalogExpressions.namedMatch
import com.plhery.peekdeliverytracker.core.CatalogExpressions.matchesIn
import java.io.File
import java.net.URI
import java.text.Normalizer
import java.nio.ByteBuffer
import java.nio.charset.CodingErrorAction
import java.nio.file.Files
import java.nio.file.StandardCopyOption
import java.security.MessageDigest
import java.time.Duration
import java.time.Instant
import java.util.Locale
import java.util.TimeZone
import java.util.concurrent.ConcurrentHashMap
import kotlin.coroutines.cancellation.CancellationException
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.withContext
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonNull
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.booleanOrNull
import kotlinx.serialization.json.jsonObject

/** A carrier's page on the site, as the catalog's `carrierPages` names it (Swift's `CarrierSitePage`). */
@Serializable
data class CarrierSitePage(
    /** The page's id, which the site leads on to its address in each language. */
    val page: String,
    /** The carrier's own page for a claim or complaint about a parcel, which its page cites. */
    val claim: String? = null,
)

/**
 * The carrier catalog: the shared engine's carriers, their tracking-number shapes and links, read from the
 * bundled CarrierCatalog.json and refreshed from /api/carriers. `definitionsFlow` publishes each change, and
 * `guidePagesFlow` whether the server serves its guides and carrier pages.
 */
class CarrierCatalog private constructor(
    initial: Initial,
    private val cacheFile: File?,
    private val loader: Loader?,
) {
    /** The HTTP call behind `refresh`, which the app makes. */
    fun interface Loader {
        suspend fun load(request: Request): Response
    }

    data class Request(val url: String, val headers: Map<String, String>, val timeoutSeconds: Long)

    class Response(val statusCode: Int, val headers: Map<String, String> = emptyMap(), val body: ByteArray) {
        fun header(name: String): String? = headers.entries.firstOrNull { it.key.equals(name, ignoreCase = true) }?.value
    }

    internal class Initial(
        val definitions: Map<CarrierId, CarrierDefinition>,
        val etag: String?,
        val guidePages: Boolean,
        val carrierPages: Map<String, CarrierSitePage> = emptyMap(),
    )

    private class Contract(
        val carriers: Map<String, CarrierDefinition>,
        /** Carriers this build cannot read, such as one asking for an input it does not know. */
        val unreadable: Set<String>,
        /** Whether the server serves its guides and carrier pages: not where it says nothing, as an older server and the
         * bundled catalog don't. */
        val guidePages: Boolean,
        /** The carriers' pages the server serves, by the carrier's id; none from an older server. */
        val carrierPages: Map<String, CarrierSitePage>,
    )

    private class CatalogException : Exception("Invalid carrier catalog")

    /**
     * What a catalog starts from ([stored]): the one a refresh cached in [file], or the bundled one where it holds none.
     * Reading it is the slow part of making a catalog, a few megabytes of JSON, which the app starts before it has the
     * catalog's loader.
     */
    class Stored internal constructor(val file: File?, internal val initial: Initial)

    /** The bundled catalog, which links no guide, or the one cached by a refresh in `cacheFile`. */
    constructor(cacheFile: File? = null, loader: Loader? = null) : this(stored(cacheFile), loader)

    /** The catalog `stored` read, which keeps its refreshes in the same file. */
    constructor(stored: Stored, loader: Loader? = null) : this(stored.initial, stored.file, loader)

    /** A catalog read from `data`, with its `guidePages`; throws when it is not one. */
    constructor(data: ByteArray, cacheFile: File? = null, loader: Loader? = null) :
        this(decodeContract(data).let { Initial(validatedDefinitions(it.carriers), null, it.guidePages, it.carrierPages) }, cacheFile, loader)

    private val state = MutableStateFlow(initial.definitions)

    /** Swift's `@Published definitions`. */
    val definitionsFlow: StateFlow<Map<CarrierId, CarrierDefinition>> = state.asStateFlow()

    val definitions: Map<CarrierId, CarrierDefinition> get() = state.value

    private val guidePagesState = MutableStateFlow(initial.guidePages)

    /**
     * Whether the server serves its guides and carrier pages (`guidePages` in /api/carriers), kept with the cached
     * catalog. Without them those addresses are the site's 404 page, so no screen links one.
     */
    val guidePagesFlow: StateFlow<Boolean> = guidePagesState.asStateFlow()

    val guidePages: Boolean get() = guidePagesState.value

    private val carrierPagesState = MutableStateFlow(initial.carrierPages)

    /** The carriers' pages the site serves, by the carrier's id ([claimLink]), kept with the cached catalog like [guidePages]. */
    val carrierPages: Map<String, CarrierSitePage> get() = carrierPagesState.value

    private fun publish(definitions: Map<CarrierId, CarrierDefinition>) {
        state.value = definitions
        memos = Memos()
    }

    /** Views ask for the same input's result many times per render and keystroke. */
    private class Memo<V> {
        private class Box<V>(val value: V)

        private val values = ConcurrentHashMap<String, Box<V>>()

        fun getOrPut(key: String, compute: () -> V): V {
            values[key]?.let { return it.value }
            val value = compute()
            if (values.size >= MEMO_LIMIT) values.clear()
            values[key] = Box(value)
            return value
        }
    }

    private class Memos {
        val detections = Memo<CarrierMatch>()
        val parsedInputs = Memo<TrackingInputMatch>()
        val readings = Memo<TrackingInputMatch>()
        val orders = Memo<OrderShop?>()
        val numbersRead = Memo<List<NumberInText>>()
        val severalRead = Memo<List<NumberInText>>()
        @Volatile var carriersByName: Map<String, Set<CarrierId>>? = null
    }

    @Volatile private var memos = Memos()
    @Volatile private var cachedETag: String? = initial.etag
    @Volatile private var lastRefreshAttempt: Instant? = null

    suspend fun refresh(
        apiBaseUrl: String,
        force: Boolean = false,
        now: Instant = AppClock.now(),
    ): CarrierCatalogRefreshResult {
        synchronized(this) {
            val lastRefreshAttempt = lastRefreshAttempt
            if (!force && lastRefreshAttempt != null && Duration.between(lastRefreshAttempt, now) < refreshInterval) {
                return CarrierCatalogRefreshResult.Skipped
            }
            this.lastRefreshAttempt = now
        }

        val headers = linkedMapOf("Accept" to "application/json")
        cachedETag?.let { headers["If-None-Match"] = it }
        val request = Request(url = carriersUrl(apiBaseUrl), headers = headers, timeoutSeconds = 15)

        val loader = loader ?: return CarrierCatalogRefreshResult.Failed
        return try {
            val response = loader.load(request)
            if (response.statusCode == 304) return CarrierCatalogRefreshResult.NotModified
            if (response.statusCode != 200 || response.body.size > maximumResponseBytes) {
                return CarrierCatalogRefreshResult.Failed
            }
            val etag = response.header("ETag")
            // The catalog holds thousands of carriers: it is read, checked and saved off the caller's thread, the main
            // one, which would stop drawing for it.
            val held = definitions
            val answer = withContext(Dispatchers.Default) { answer(response.body, held) }
            publish(answer.definitions)
            guidePagesState.value = answer.contract.guidePages
            carrierPagesState.value = answer.contract.carrierPages
            cachedETag = etag
            withContext(Dispatchers.Default) {
                saveCache(answer.carriers, etag, answer.contract.guidePages, answer.contract.carrierPages)
            }
            CarrierCatalogRefreshResult.Updated
        } catch (cancellation: CancellationException) {
            throw cancellation
        } catch (_: Exception) {
            CarrierCatalogRefreshResult.Failed
        }
    }

    /** What a server answered, read and checked: `carriers` as they are kept, and `definitions` as they are used. */
    private class Answer(
        val contract: Contract,
        val carriers: Map<String, CarrierDefinition>,
        val definitions: Map<CarrierId, CarrierDefinition>,
    )

    /** Reads and checks a server's answer over the carriers the app has (`held`). */
    private fun answer(body: ByteArray, held: Map<CarrierId, CarrierDefinition>): Answer {
        val contract = decodeContract(body)
        val carriers = LinkedHashMap(contract.carriers)
        // A carrier this build cannot read keeps the definition it has; the others refresh.
        for (key in contract.unreadable) {
            held[CarrierId(key)]?.let { carriers[key] = it }
        }
        // A server older than the forms, or than the pages' languages, says nothing of them: each carrier keeps those it has.
        if (carriers.values.none { it.trackingUrlForms != null }) {
            carriers.replaceAll { key, definition -> definition.copy(trackingUrlForms = held[CarrierId(key)]?.trackingUrlForms) }
        }
        if (carriers.values.none { it.pageLanguages != null }) {
            carriers.replaceAll { key, definition -> definition.copy(pageLanguages = held[CarrierId(key)]?.pageLanguages) }
        }
        return Answer(contract, carriers, validatedDefinitions(carriers))
    }

    fun info(carrier: CarrierId, language: AppLanguage? = null): CarrierDefinition {
        val definition = definitions[carrier] ?: definitions[CarrierId.Unknown] ?: fallbackDefinitions.getValue(CarrierId.Unknown)
        // In the reader's own language where the catalog has it, as the unknown carrier's name.
        val names = definition.displayNames ?: definition.localNames ?: return definition
        val name = language?.let { names[it.rawValue] ?: names[it.catalogLanguage.rawValue] }
        if (name == null || name == definition.displayName) return definition
        // A name Peek translates is given in English too. Any other is the carrier's own in that language, and the reader
        // may also know the Latin one.
        return definition.copy(displayName = name, latinName = if ("en" in names) null else definition.displayName)
    }

    val selectableCarriers: List<CarrierId>
        get() {
            val comparator = LocalizedComparison.CaseInsensitive.comparator(Locale.getDefault())
            return definitions.filter { it.value.selectable }.keys
                .sortedWith { left, right -> comparator.compare(info(left).displayName, info(right).displayName) }
        }

    fun tracksAutomatically(carrier: CarrierId): Boolean = info(carrier).tracking.mode == "automatic"

    /** The line under an optional postcode (`OPTIONAL_POSTCODE_HELP`). */
    fun optionalPostcodeHelpKey(carrier: CarrierId): String =
        info(carrier).tracking.adapter?.let { OPTIONAL_POSTCODE_HELP[it] } ?: "add.requirement.dpdPostcodeOptionalHelp"

    /**
     * The carriers the detect route asks about an ambiguous number, best first: number evidence, then a
     * passing check digit, then the catalog's recognition rank. A carrier whose recognition names the numbers
     * it answers is asked only about those, and one asked only for its own countries is not asked about a bare
     * run of digits: this build gives no country hint. Mirrors `recognitionAskedCarriers`; the detection golden
     * file keeps them in step.
     */
    fun recognitionCandidates(raw: String, browser: Boolean = false): List<CarrierId> {
        val match = detect(raw)
        val unknownPostalCarrier = match.carrier == CarrierId.InternationalPost
        val definitions = definitions
        // A carrier only universal providers track, or that shows its parcels only on its own site, names its
        // own numbers, but a carrier carrying some of them under that number can still know one: DHLink, on four
        // of Juxi Express's lines, and GOFO France, of Hipobuy's parcels.
        val untrackedIssuer = match.confidence == CarrierMatch.Confidence.High && !unknownPostalCarrier &&
            definitions[match.carrier]?.let { (it.tracking.adapter ?: "universal") == "universal" } == true
        if (match.confidence != CarrierMatch.Confidence.Low && !unknownPostalCarrier && !untrackedIssuer) return emptyList()
        var candidates = match.candidates
        var preferred = match.preferred
        val number = normalize(raw)
        val printed = PlainText.number(raw).trimmingWhitespacesAndNewlines().uppercase()
        if (unknownPostalCarrier || untrackedIssuer) {
            // The generic postal match already checked S10. Recover low rules it hid; each carrier still has
            // to confirm the whole identity. A rule gated by another check, known to this build or not, stays
            // out, as in the shared engine: S10 does not vouch for it. Beside an untracked issuer, only a
            // preferred rule that names the layout without a check digit does.
            val postalMatches = definitions.mapNotNull { (carrier, definition) ->
                if (carrier == match.carrier) return@mapNotNull null
                val rule = definition.detectionRules.firstOrNull { rule ->
                    rule.confidence == "low" &&
                        (if (unknownPostalCarrier) rule.checksum == null || rule.checksum == "s10"
                        else rule.preferred == true && rule.checksum == null) &&
                        matches(number, rule.pattern) &&
                        (rule.rawPattern?.let { matches(printed, it) } ?: true)
                } ?: return@mapNotNull null
                carrier to (rule.preferred == true)
            }
            candidates = postalMatches.map { it.first }
            preferred = postalMatches.filter { it.second }.map { it.first }
        }
        fun rank(carrier: CarrierId): Int? =
            if (browser) definitions[carrier]?.tracking?.browserRecognitionRank else definitions[carrier]?.tracking?.recognitionRank
        // A preferred carrier that cannot be asked about the number keeps its brand's other networks out when they
        // share one lookup: DPD's guest API also answers for DPD France's own parcels, which only DPD France's trace
        // page reads. So does one asked about a layout it issues itself (the numbers its browser lookup is worth),
        // which reads that lookup for its brand: DPD France reads which unit sent the parcel.
        fun groupLookup(carrier: CarrierId) = networkBrand(carrier) in groupLookupBrands
        val leading = preferred.filter { carrier ->
            val tracking = definitions[carrier]?.tracking
            groupLookup(carrier) && rank(carrier) != null &&
                (if (browser) tracking?.browserRecognitionPattern else tracking?.recognitionPattern)
                    ?.let { matches(number, it) } != false &&
                tracking?.browserRecognitionPattern?.let { matches(number, it) } == true
        }.toSet()
        val shadowed = preferred.filter { carrier ->
            rank(carrier) == null || carrier in leading || (groupLookup(carrier) && !browser &&
                definitions[carrier]?.tracking?.recognitionPattern?.let { !matches(number, it) } == true)
        }.mapNotNull { networkBrand(it) }.toSet()
        // Coordinadora's eleven digits are GLS's abroad; Paquetexpress's guías, letters and digits, are its own.
        val bareRun = number.isNotEmpty() && number.all { it in '0'..'9' }
        // A carrier only rules too weak to ask it beside the others offer the number is asked once they have all missed
        // it: TNT France's sixteen digits from 17 or 18 sit among Vinted Go's. One only rules kept to lookups from its
        // countries offer is not asked without a country: myDPD knows other depots' parcels sent to Austria.
        fun offeredOnlyBy(definition: CarrierDefinition, flag: (CarrierDefinition.DetectionRule) -> Boolean?): Boolean {
            val fitting = definition.detectionRules.filter { rule ->
                matches(number, rule.pattern) && (rule.rawPattern?.let { matches(printed, it) } ?: true)
            }
            return fitting.isNotEmpty() && fitting.all { flag(it) == true }
        }
        val eligible = candidates.filter { carrier ->
            val definition = definitions[carrier] ?: return@filter false
            if (rank(carrier) == null || definition.tracking.mode != "automatic" || definition.tracking.adapter == "universal") {
                return@filter false
            }
            val pattern = definition.tracking.recognitionPattern
            if (!browser && pattern != null && !matches(number, pattern)) return@filter false
            if (!browser && bareRun && definition.tracking.recognitionServedCountriesOnly == true) return@filter false
            if (offeredOnlyBy(definition) { it.lastResort }) return@filter false
            if (offeredOnlyBy(definition) { it.servedCountryLookupsOnly }) return@filter false
            if (browser && requirements(carrier, raw).any { it.optional != true }) return@filter false
            carrier in leading || networkBrand(carrier)?.let { it !in shadowed } ?: true
        }
        val checked = eligible.filter { passesCheckDigit(it, number, printed) }.toSet()
        // Ranks are unique, so the order does not depend on the catalog's key order.
        val ordered = eligible.sortedWith { left, right ->
            val leftPreferred = left in preferred
            val leftChecked = left in checked
            when {
                leftPreferred != (right in preferred) -> if (leftPreferred) -1 else 1
                leftChecked != (right in checked) -> if (leftChecked) -1 else 1
                else -> (rank(right) ?: 0).compareTo(rank(left) ?: 0)
            }
        }
        return ordered.take(if (browser) 2 else maximumRecognitions)
    }

    /**
     * Whether the rule that offered a carrier for this number, its first rule that fits as in `detect`, passed
     * a check digit. A check this build cannot run passes nothing.
     */
    private fun passesCheckDigit(carrier: CarrierId, number: String, printed: String): Boolean {
        val rule = definitions[carrier]?.detectionRules?.firstOrNull { rule ->
            matches(number, rule.pattern) &&
                (rule.rawPattern?.let { matches(printed, it) } ?: true) &&
                (rule.checksum?.let { checksumPasses(it, number) != false } ?: true)
        }
        return rule?.checksum?.let { checksumPasses(it, number) } == true
    }

    fun discoveryCandidates(raw: String): List<CarrierId> {
        val http = recognitionCandidates(raw)
        return http + recognitionCandidates(raw, browser = true).filter { it !in http }
    }

    fun isAmazonTrackingNumber(raw: String): Boolean {
        val pattern = definitions[CarrierId.AmazonLogistics]?.detectionRules?.firstOrNull()?.pattern ?: return false
        return matches(normalize(raw), pattern)
    }

    fun requiresAmazonAccount(carrier: CarrierId, trackingNumber: String = ""): Boolean =
        carrier != CarrierId.AmazonShipping && (carrier == CarrierId.AmazonLogistics || isAmazonTrackingNumber(trackingNumber))

    fun trackingHintKey(carrier: CarrierId): String {
        if (requiresAmazonAccount(carrier)) return "add.amazonAccount"
        return if (tracksAutomatically(carrier)) "add.autoSync" else "add.linkSync"
    }

    /**
     * The example in a carrier's field. A national carrier states its own postcode, and a field for another
     * country's postcode that country's, or none (an empty placeholder). One that takes any country's leaves
     * it out and shows the region given, or the carrier's own country when that has no example.
     */
    fun postcodeExample(
        carrier: CarrierId,
        requirement: CarrierRequirement,
        region: String? = deviceCountry(),
    ): String? {
        requirement.placeholder?.let { return it.nonEmpty }
        if (requirement.field != CarrierRequirement.Field.DpdPostcode) return null
        return (listOfNotNull(region?.uppercase()) + (info(carrier).countries ?: emptyList()))
            .firstNotNullOfOrNull { postcodeExamples[it] }
    }

    /** The country a postcode given for the carrier is from unless another is named: its first. */
    fun homeCountry(carrier: CarrierId): String? = info(carrier).countries?.firstOrNull()

    /**
     * The countries a postcode for this field can be named from: any when the carrier takes any country's,
     * otherwise the carrier's own, whose shapes its check reads. Only its home where its lookup reads the
     * postcode alone, so the reader is not asked which.
     */
    fun postcodeCountries(carrier: CarrierId, requirement: CarrierRequirement): List<String> {
        if (requirement.readsCountry != true) return (info(carrier).countries ?: emptyList()).take(1)
        return if (requirement.takesAnyPostcode) countries else info(carrier).countries ?: emptyList()
    }

    /** Swift's `(own:, others:)`. */
    data class PostcodeCountryChoices(val own: List<String>, val others: List<String>)

    /** The same countries as a menu lists them: the carrier's own, home first, then the others by name. */
    fun postcodeCountryChoices(
        carrier: CarrierId,
        requirement: CarrierRequirement,
        language: AppLanguage,
    ): PostcodeCountryChoices {
        val own = info(carrier).countries ?: emptyList()
        if (requirement.readsCountry != true) return PostcodeCountryChoices(own.take(1), emptyList())
        if (!requirement.takesAnyPostcode) return PostcodeCountryChoices(own, emptyList())
        return PostcodeCountryChoices(own, countriesByName(language).filter { it !in own })
    }

    /**
     * The country a postcode field starts on. The parcel's own postcode for the carrier keeps the country
     * stored with it, or the carrier's home when none was; otherwise the first the field takes of the parcel's
     * destination and the device's region, else the carrier's home.
     */
    fun initialPostcodeCountry(
        carrier: CarrierId,
        requirement: CarrierRequirement,
        parcel: Parcel? = null,
        region: String? = deviceCountry(),
    ): String? {
        val home = homeCountry(carrier)
        val postcode = parcel?.dpdPostcode?.nonEmpty
        val known: List<String?> = if (parcel != null && parcel.carrier == carrier && postcode != null) {
            val stored = parcel.carrierData?.postcodeCountry
            listOf(if (stored?.postcode == postcode) stored.country else home)
        } else {
            listOf(parcel?.carrierData?.destinationCountry, region)
        }
        val countries = postcodeCountries(carrier, requirement)
        return known.mapNotNull { it?.uppercase() }.firstOrNull { it in countries } ?: home
    }

    /**
     * The field for a postcode from `country`: the carrier's own for its home country, or when its check reads
     * only its own countries' shapes or its lookup the postcode alone; otherwise any country's shape, with that
     * country's example or none, never the carrier's.
     */
    fun postcodeRequirement(requirement: CarrierRequirement, carrier: CarrierId, country: String?): CarrierRequirement {
        if (requirement.field != CarrierRequirement.Field.DpdPostcode || !requirement.takesAnyPostcode ||
            requirement.readsCountry != true || country == null || country == homeCountry(carrier)
        ) return requirement
        return requirement.copy(
            pattern = CarrierRequirement.anyPostcode,
            maxLength = 12,
            inputMode = "text",
            placeholder = postcodeExamples[country] ?: "",
        )
    }

    /** Whether the carrier's lookup reads the country of a postcode given for any of its numbers. */
    fun readsPostcodeCountry(carrier: CarrierId): Boolean = (info(carrier).tracking.requirements ?: emptyList()).any { it.readsCountry == true }

    /**
     * The country of a postcode given before: the one recorded with it. Otherwise, where the carrier it was given to
     * reads the country, that carrier's home, as only another country is sent ([homeUnrecorded]; false for a postcode
     * this phone remembered before it recorded the home country too, whose country is then not known). Where it reads
     * the postcode alone, its home only when none of its requirements takes any country's postcode: one that does says
     * nothing of the country, so it is not known (null). As on the web and the iPhone.
     */
    fun givenPostcodeCountry(entry: GivenPostcode, homeUnrecorded: Boolean = true): String? {
        entry.country?.nonEmpty?.let { return it.uppercase() }
        val tracking = info(entry.carrier).tracking
        val requirements = tracking.requirements ?: emptyList()
        if (requirements.any { it.readsCountry == true }) return if (homeUnrecorded) homeCountry(entry.carrier) else null
        return if ((requirements + listOfNotNull(tracking.pickupInput)).any { it.field == CarrierRequirement.Field.DpdPostcode && it.takesAnyPostcode }) null
        else homeCountry(entry.carrier)
    }

    /**
     * The postcode given before to suggest for `carrier`'s field (`requirement`, before a country shapes it): the
     * last one given to the same carrier, otherwise the last one given to any carrier that the field takes, as it
     * takes it. Most parcels go to the same address. A field that reads the postcode's country takes one only from
     * a country it lists ([givenPostcodeCountry]), the one `chosen` beside it once one is, in that country's shape,
     * and the postcode brings its country. `given` holds the countries as recorded ([GivenPostcode.candidates]): one
     * given to a carrier that reads the country and kept without it is from a country not known, and fills no such
     * field.
     *
     * The account's delivery postcode saved in Settings ([GivenPostcode.settings]) comes before them all, ahead of the
     * one given the same carrier, wherever it fits: the field takes it as from its country, which, where the lookup reads
     * the country, is one the field lists and the one `chosen`, if any, and, where it reads the postcode alone, any when
     * the field takes any country's postcode, otherwise one of the carrier's own (any, for a carrier that lists none), as
     * the server gives it. Otherwise it is passed over.
     */
    fun rememberedPostcode(
        carrier: CarrierId,
        requirement: CarrierRequirement,
        given: List<GivenPostcode>,
        chosen: String? = null,
    ): GivenPostcode? {
        val readsCountry = requirement.readsCountry == true
        val countries = postcodeCountries(carrier, requirement)
        given.firstOrNull { it.settings }?.let { saved -> settingsPostcode(carrier, requirement, saved, chosen)?.let { return it } }
        val fitting = given.filter { !it.settings }.mapNotNull { entry ->
            val country = if (readsCountry) givenPostcodeCountry(entry, homeUnrecorded = false) else homeCountry(carrier)
            if (readsCountry && (country == null || country !in countries || (chosen != null && chosen != country))) {
                return@mapNotNull null
            }
            postcodeRequirement(requirement, carrier, country).suggestedPostcode(carrier, listOf(entry))
                ?.let { GivenPostcode(entry.carrier, it, if (readsCountry) country else null) }
        }
        return fitting.firstOrNull { it.carrier == carrier } ?: fitting.firstOrNull()
    }

    /** The Settings postcode (`saved`) as `carrier`'s field takes it ([rememberedPostcode]), or null where it does not fit. */
    private fun settingsPostcode(carrier: CarrierId, requirement: CarrierRequirement, saved: GivenPostcode, chosen: String?): GivenPostcode? {
        val country = saved.country?.uppercase() ?: return null
        val readsCountry = requirement.readsCountry == true
        val fits = if (readsCountry) {
            country in postcodeCountries(carrier, requirement) && (chosen == null || chosen == country)
        } else {
            requirement.takesAnyPostcode || info(carrier).countries.let { own -> own.isNullOrEmpty() || country in own }
        }
        if (!fits) return null
        val field = postcodeRequirement(requirement, carrier, if (readsCountry) country else homeCountry(carrier))
        val postcode = field.suggestedPostcode(carrier, listOf(saved)) ?: return null
        return GivenPostcode(carrier, postcode, if (readsCountry) country else null, settings = true)
    }

    /**
     * The country sent with a postcode: none without one, nor for the carrier's home country, so a postcode
     * from there goes as it always has.
     */
    fun sentPostcodeCountry(country: String?, postcode: String?, carrier: CarrierId): String? {
        if (postcode?.trimmingWhitespacesAndNewlines()?.nonEmpty == null || country == homeCountry(carrier)) return null
        return country
    }

    /**
     * What the carrier asks for with this number. `link` is the one pasted for this carrier ([TrackingInputMatch.trackingUrl]):
     * an input it stands for is not asked, as the postcode beside a Mondial Relay link that names the shop.
     */
    fun requirements(carrier: CarrierId, trackingNumber: String, link: String? = null): List<CarrierRequirement> {
        val normalized = normalize(trackingNumber)
        return (info(carrier).tracking.requirements ?: emptyList()).filter { requirement ->
            if (link != null && requirement.replacedByUrl != null) return@filter false
            val pattern = requirement.whenTrackingNumber ?: return@filter true
            matches(normalized, pattern)
        }
    }

    /**
     * The delivery postcode of a carrier that names the place where a parcel waits only to a reader who gives it, and
     * shows nothing more with it before (DHL's branch or Packstation). [requirements] leaves it out: the carrier change
     * asks for it once the parcel waits ([changeRequirements]), Add never. As the web's `pickupPostcodeField`.
     */
    fun pickupPostcodeField(carrier: CarrierId, trackingNumber: String): CarrierRequirement? {
        val field = info(carrier).tracking.pickupInput?.takeIf { it.field == CarrierRequirement.Field.DpdPostcode } ?: return null
        val pattern = field.whenTrackingNumber ?: return field
        return field.takeIf { matches(normalize(trackingNumber), pattern) }
    }

    /**
     * What the carrier change asks for `carrier`: what its catalog entry lists, and a postcode it reads without listing
     * it (DHL's) once it asked for it, from any country as it then takes. Under the parcel's own, also the postcode that
     * names the place where it waits, while the page asks for it or once it was given: a field left out would forget it.
     * As the web's `parcelRequirements`.
     */
    fun changeRequirements(carrier: CarrierId, parcel: Parcel): List<CarrierRequirement> {
        val fields = requirements(carrier, parcel.trackingNumber)
        if (fields.any { it.field == CarrierRequirement.Field.DpdPostcode }) return fields
        val field = pickupPostcodeField(carrier, parcel.trackingNumber) ?: return fields
        val own = carrier == parcel.carrier
        val asked = parcel.wasAskedPostcode(carrier)
        val given = if (own) parcel.dpdPostcode?.nonEmpty else null
        if (!asked && given == null && !(own && parcel.asksPickupPostcode(this))) return fields
        val anyCountry = asked || given?.let(field::accepts) == false
        return fields + if (anyCountry) {
            field.copy(pattern = CarrierRequirement.anyPostcode, maxLength = 12, inputMode = "text", placeholder = "")
        } else {
            field
        }
    }

    /**
     * The line under an optional postcode in the carrier change: that it names the place where the parcel waits, when it
     * is asked for that, otherwise what it gives ([optionalPostcodeHelpKey]).
     */
    fun changePostcodeHelpKey(carrier: CarrierId, parcel: Parcel): String {
        val listed = requirements(carrier, parcel.trackingNumber).any { it.field == CarrierRequirement.Field.DpdPostcode }
        val namesPickup = carrier == parcel.carrier && pickupPostcodeField(carrier, parcel.trackingNumber) != null &&
            (parcel.asksPickupPostcode(this) || (!listed && !parcel.wasAskedPostcode(carrier)))
        return if (namesPickup) "detail.postcodeNamesPickup" else optionalPostcodeHelpKey(carrier)
    }

    /**
     * The pasted link when it stands for an input the carrier would ask for: it then goes with the parcel. Mirrors
     * `standInLink` in `src/lib/carriers.ts`.
     */
    fun standInLink(carrier: CarrierId, trackingNumber: String, link: String?): String? =
        link?.takeIf { requirements(carrier, trackingNumber, it).size < requirements(carrier, trackingNumber).size }

    /**
     * The delivery address's fields for a carrier that shows this number only with them, null for any other
     * ([CarrierAddressForm]). `link` is the parcel's, or the one pasted for this carrier.
     */
    fun addressForm(carrier: CarrierId, trackingNumber: String, link: String?, typed: TypedAddress = TypedAddress()): CarrierAddressForm? =
        CarrierAddressForm.of(addressRequirements(carrier, trackingNumber), trackingNumber, link, typed)

    /**
     * The carrier's own link for a typed delivery address, as the service builds it, for the demo, which has no service;
     * null when the address is not whole.
     */
    fun addressLink(carrier: CarrierId, trackingNumber: String, address: DeliveryAddress): String? {
        if (addressForm(carrier, trackingNumber, null, TypedAddress(address.postcode, address.houseNumber))?.deliveryAddress == null) return null
        val link = UrlComponents.parse("https://www.trans-o-flex.com/sendungsverfolgung/tracking") ?: return null
        link.queryItems = listOfNotNull(
            UrlComponents.QueryItem("ref", normalize(trackingNumber)),
            UrlComponents.QueryItem("type", "ref"),
            address.postcode?.let { UrlComponents.QueryItem("zip", it) },
            UrlComponents.QueryItem("streetno", address.houseNumber),
        )
        return link.url
    }

    private fun addressRequirements(carrier: CarrierId, trackingNumber: String): List<CarrierRequirement> {
        val number = normalize(trackingNumber)
        return info(carrier).tracking.addressRequirements.orEmpty().filter { it.whenTrackingNumber?.let { pattern -> matches(number, pattern) } ?: true }
    }

    /**
     * The one carrier among a number's candidates that shows it only with the delivery address's house number, with that
     * field (trans-o-flex's barcodes, which carry their postcode); none unless exactly one does. Mirrors
     * `houseNumberCandidate` in `src/lib/carriers.ts`.
     */
    fun houseNumberCandidate(candidates: List<CarrierId>, trackingNumber: String): Pair<CarrierId, CarrierRequirement>? =
        candidates.mapNotNull { carrier ->
            addressRequirements(carrier, trackingNumber).singleOrNull()
                ?.takeIf { it.field == CarrierRequirement.Field.HouseNumber }?.let { carrier to it }
        }.singleOrNull()

    /**
     * The one carrier among a number's candidates that shows it with the last 4 digits of a phone and asks for nothing
     * else (J&T China's JT numbers, which its tracker cannot confirm without them); none unless exactly one does.
     */
    fun phoneDigitsCandidate(candidates: List<CarrierId>, trackingNumber: String): CarrierId? =
        candidates.filter { carrier ->
            val requirement = requirements(carrier, trackingNumber).singleOrNull()
            requirement != null && requirement.field == CarrierRequirement.Field.PhoneDigits && requirement.isOptional
        }.singleOrNull()

    /**
     * What a number's shape says. [inText] reads a number out of a text, as the shared engine's
     * `detectCarrierMatch(raw, { inText: true })` does: a standalone rule then names no carrier.
     */
    fun detect(raw: String, inText: Boolean = false): CarrierMatch {
        val number = normalize(raw)
        if (number.isEmpty()) return CarrierMatch(CarrierId.Unknown, CarrierMatch.Confidence.None, emptyList())
        val printed = PlainText.number(raw).trimmingWhitespacesAndNewlines().uppercase()
        return memos.detections.getOrPut(if (inText) "\n$printed" else printed) { detectNormalized(number, printed, inText) }
    }

    /**
     * The one carrier a number's shape and check digit name, when it is not the parcel's own and the reader
     * can choose it; nil when no single carrier claims the number.
     */
    fun claimingCarrier(trackingNumber: String, besides: CarrierId): CarrierId? {
        val match = detect(trackingNumber)
        if (match.confidence != CarrierMatch.Confidence.High || match.carrier == besides ||
            match.carrier == CarrierId.Unknown || match.carrier == CarrierId.InternationalPost ||
            !info(match.carrier).selectable
        ) return null
        return match.carrier
    }

    /**
     * The rule that decided detection's answer for one of its carriers, when that rule checked a check digit: the
     * first of the rules that could have decided, when they all name one checksum (`checksumRule` in
     * src/lib/doubledDigit.ts).
     */
    private fun checksumRule(match: CarrierMatch, carrier: CarrierId, number: String): CarrierDefinition.DetectionRule? {
        val fitting = definitions[carrier]?.detectionRules.orEmpty().filter { rule ->
            matches(number, rule.pattern) && rule.rawPattern.let { it == null || matches(number, it) }
        }
        val deciding = if (match.confidence == CarrierMatch.Confidence.High) fitting.filter { it.confidence == "high" } else fitting
        val first = deciding.firstOrNull() ?: return null
        val checksum = first.checksum ?: return null
        return if (deciding.all { it.checksum == checksum }) first else null
    }

    /** Whether a number's check digit adds up for the one carrier its shape names: hardly any shop's own number passes. */
    private fun checkDigitProves(number: String): Boolean {
        val match = detect(number)
        return match.confidence == CarrierMatch.Confidence.High && checksumRule(match, match.carrier, normalize(number)) != null
    }

    /**
     * The carrier's number with one of two identical neighbouring digits left out, when that is the one such reading
     * whose check digit adds up for it: a digit typed twice. None for a carrier whose numbers have no check digit, nor
     * for S10 numbers (`undoubled` in src/peek/lookup/reading.ts).
     */
    private fun undoubled(normalized: String, carrier: CarrierId): String? {
        val readings = doubledDigitReadings(normalized).filter { reading ->
            val match = detect(reading)
            val rule = if (match.confidence == CarrierMatch.Confidence.High && match.carrier == carrier) {
                checksumRule(match, carrier, reading)
            } else {
                null
            }
            rule != null && rule.confidence == "high" && rule.checksum !in POSTAL_CHECKSUMS
        }
        return readings.singleOrNull()
    }

    /**
     * A number that starts like one carrier's numbers but is one character short of their length or one over it, or
     * is one digit off a post's international shape (`postal`): it may be mistyped. Only when no high-confidence rule
     * takes the number as it is, and the rules it is one character off are one carrier's. One over, it names the
     * number a digit typed twice would have been, when its check digit says so (`mistypedNumber` in
     * src/peek/lookup/reading.ts).
     */
    fun mistypedNumber(normalized: String): NonTrackingShape.Mistyped? {
        if (detect(normalized).confidence == CarrierMatch.Confidence.High) return null
        val found = definitions.flatMap { (carrier, definition) ->
            definition.detectionRules.filter { it.confidence == "high" && it.rawPattern == null }.mapNotNull { rule ->
                val start = spelledStart(rule.pattern) ?: return@mapNotNull null
                oneCharacterOff(normalized, start, rule.pattern)?.let { NonTrackingShape.Mistyped(carrier, it) }
            }
        }
        val first = found.firstOrNull() ?: return postalDigitOff(normalized)
        if (!found.all { it.carrier == first.carrier }) return null
        val suggestion = if (first.change == NonTrackingShape.Change.Extra) undoubled(normalized, first.carrier) else null
        return if (suggestion != null) first.copy(suggestion = suggestion) else first
    }

    /**
     * The post a number is one digit off the international postal shape of: two letters, eight digits and a check
     * digit, two letters. Each reading with a digit put back, or taken out, whose check digit adds up is that one
     * post's (`postalDigitOff` in src/peek/lookup/reading.ts).
     */
    private fun postalDigitOff(normalized: String): NonTrackingShape.Mistyped? {
        if (!matches(normalized, POSTAL_DIGIT_OFF)) return null
        val start = normalized.take(2)
        val end = normalized.takeLast(2)
        val digits = normalized.drop(2).dropLast(2)
        val change = if (digits.length == 8) NonTrackingShape.Change.Missing else NonTrackingShape.Change.Extra
        val readings = (0..digits.length).flatMap { index ->
            val before = digits.substring(0, index)
            val after = digits.substring(index)
            when {
                change == NonTrackingShape.Change.Missing -> ('0'..'9').map { before + it + after }
                after.isNotEmpty() -> listOf(before + after.substring(1))
                else -> emptyList()
            }
        }
        val posts = readings.map { start + it + end }.filter { isValidS10(it) }.map { reading ->
            val match = detect(reading)
            if (match.confidence == CarrierMatch.Confidence.High) match.carrier else CarrierId.Unknown
        }.toSet()
        val post = posts.singleOrNull() ?: return null
        return if (post != CarrierId.Unknown && post != CarrierId.InternationalPost) NonTrackingShape.Mistyped(post, change, postal = true) else null
    }

    private class RuleMatch(
        val carrier: CarrierId,
        val confidence: CarrierMatch.Confidence,
        val preferred: Boolean,
        // The rule takes any run of digits of its length, and only its check digit backs its carrier.
        val checkDigitOnly: Boolean,
    )

    private fun detectNormalized(number: String, printed: String, inText: Boolean): CarrierMatch {
        val found = mutableListOf<RuleMatch>()
        for ((carrier, definition) in definitions) {
            for (rule in definition.detectionRules) {
                if (inText && rule.standalone == true) continue
                if (!matches(number, rule.pattern)) continue
                val rawPattern = rule.rawPattern
                if (rawPattern != null && !matches(printed, rawPattern)) continue
                var confidence = if (rule.confidence == "high") CarrierMatch.Confidence.High else CarrierMatch.Confidence.Low
                var preferred = rule.preferred == true
                val checksum = rule.checksum
                if (checksum != null) {
                    when (checksumPasses(checksum, number)) {
                        true -> Unit
                        false -> continue
                        null -> {
                            // A check this build cannot run proves nothing about a mistyped number: the shape
                            // still suggests the carrier, but never selects it or lists it first.
                            confidence = CarrierMatch.Confidence.Low
                            preferred = false
                        }
                    }
                }
                val checkDigitOnly = checksum != null && matches(rule.pattern, BARE_DIGITS_RULE)
                found += RuleMatch(carrier, confidence, preferred, checkDigitOnly)
                break
            }
        }
        val high = found.filter { it.confidence == CarrierMatch.Confidence.High }
        val ranked = high.ifEmpty { found }
        // Number evidence first, each group in the shared engine's order, which the catalog's keys don't keep. A check
        // digit alone, which one run of digits of its length in ten or so passes, yields to a narrower preferred shape:
        // some of 4PX's twelve-digit waybills of 311 pass FedEx's or SF Express's check digit too.
        val narrower = ranked.any { it.preferred && !it.checkDigitOnly }
        val backed = ranked.filter { it.preferred && !(narrower && it.checkDigitOnly) }
        val preferred = backed.map { it.carrier }.sortedWith(engineOrder)
        val candidates = preferred + ranked.filter { it !in backed }.map { it.carrier }.sortedWith(engineOrder)
        if (high.size == 1) {
            return CarrierMatch(high[0].carrier, CarrierMatch.Confidence.High, candidates, preferred)
        }
        return CarrierMatch(
            carrier = CarrierId.Unknown,
            confidence = if (found.isEmpty()) CarrierMatch.Confidence.None else CarrierMatch.Confidence.Low,
            candidates = candidates,
            preferred = preferred,
        )
    }

    /**
     * What the shared engine's `parseTrackingInput` reads in a text or a link. A long dash parts a number from what
     * follows it, unless a carrier knows only the two together, or knows them better.
     */
    fun parse(raw: String): TrackingInputMatch {
        val read = readDashes(PlainText.text(raw))
        val joined = if (read.confidence == CarrierMatch.Confidence.High) null else PlainText.withoutMarksInNumbers(raw)
        if (joined == null) return read
        val whole = readDashes(PlainText.text(joined))
        return if (whole.confidence == CarrierMatch.Confidence.High || read.trackingNumber.isEmpty()) whole else read
    }

    /** A dash that doesn't stand beside the number is another thing's: hours, days, a price, a phone's number. */
    private fun readDashes(text: String): TrackingInputMatch {
        val readings = PlainText.dashReadings(text) ?: return readPlainText(text, dashesApart = PlainText.holdsDashApart(text))
        val standing = readPlainText(text, dashesApart = true)
        val apart = standing.trackingNumber.isNotEmpty() && !PlainText.besideDash(text, standing.trackingNumber)
        if (apart && standing.confidence == CarrierMatch.Confidence.High) return standing
        val dashed = readBothWays(readings)
        val another = dashed.confidence == CarrierMatch.Confidence.High && normalize(standing.trackingNumber) !in normalize(dashed.trackingNumber)
        return if (apart && !another) standing else dashed
    }

    private fun readBothWays(readings: PlainText.DashReadings): TrackingInputMatch {
        val parted = readPlainText(readings.parted)
        val holdsDash = '\n' in parted.trackingNumber
        if (parted.confidence == CarrierMatch.Confidence.High && !holdsDash) return parted
        val joined = readPlainText(readings.joined)
        val better = joined.confidence == CarrierMatch.Confidence.High ||
            (joined.confidence == CarrierMatch.Confidence.Low && parted.confidence == CarrierMatch.Confidence.None)
        return if (parted.trackingNumber.isEmpty() || holdsDash || better) joined else parted
    }

    /** With [dashesApart], an entry is no number whole that holds a long dash. */
    private fun readPlainText(plain: String, dashesApart: Boolean = false): TrackingInputMatch {
        val trimmed = plain.trimmingWhitespacesAndNewlines()
        val input = CatalogExpressions.replacing(copiedPattern, trimmed, "", caseInsensitive = true) ?: trimmed
        if (input.isEmpty()) return emptyMatch
        return memos.parsedInputs.getOrPut(if (dashesApart) "\n$input" else input) { parseTrimmed(input, dashesApart) }
    }

    /**
     * The number Add reads out of a text, as the front door reads it (`readText` in src/peek/lookup/reading.ts):
     * the parser's, whole where the text prints it in two halves that a carrier claims together, or else the one number a
     * message introduces though its shape proves no carrier.
     */
    fun read(raw: String): TrackingInputMatch = memos.readings.getOrPut(raw) {
        val parsed = parsedBesideOrders(raw)
        if (parsed.trackingNumber.isEmpty()) uncertainNumber(raw) ?: parsed
        else wholeOfHalves(raw, emptyList())?.singleOrNull()?.match ?: parsed
    }

    /**
     * Whether Add takes the input as an ID no carrier's rule recognises (`unrecognizedTrackingNumber` in
     * src/lib/carriers.ts): one token of 6 to 40 letters alone, which the scraper's gate refuses.
     */
    fun unrecognizedTrackingNumber(raw: String): Boolean {
        val token = raw.trimmingWhitespacesAndNewlines()
        return matches(token, "^[A-Za-z]{6,40}$") && !valid(token)
    }

    /**
     * The number Add reads out of what is typed or pasted in its field (`readTrackingInput` in src/lib/carriers.ts):
     * [read]'s, or else an ID no carrier's rule recognises, typed alone, which goes as typed, its case kept, under no
     * carrier, and nobody is asked about it. A text with several numbers still needs a digit in each.
     */
    fun readTrackingInput(raw: String): TrackingInputMatch {
        val read = read(raw)
        if (read.trackingNumber.isNotEmpty() || !unrecognizedTrackingNumber(raw)) return read
        return read.copy(trackingNumber = raw.trimmingWhitespacesAndNewlines(), source = TrackingInputMatch.Source.Number, unrecognized = true)
    }

    /**
     * What the parser reads in a text or a link, a part of a shop's order number set aside for what else it names
     * (`parseBesideOrders` in src/peek/lookup/reading.ts).
     */
    private fun parseBesideOrderParts(text: String): TrackingInputMatch {
        val parsed = parse(text)
        val number = parsed.trackingNumber
        if (number.isEmpty() || number !in text || !isPartOfOrder(number, text)) return parsed
        return parseBesideOrderParts(text.replace(number, ""))
    }

    /**
     * The number the parser reads out of a text, as the front door has it (`parse` in src/peek/lookup/reading.ts). The
     * parser knows no shop's order number, and its labels would take "PO-000" from "Parcel PO-000 12345678901234567", so
     * its rules for prose run again on the text without its order numbers, and the whole text stays its last resort.
     */
    private fun parsedBesideOrders(raw: String): TrackingInputMatch {
        val first = parse(raw)
        val parsed = if (first.source == TrackingInputMatch.Source.Link) parseBesideOrderParts(raw) else first
        if (parsed.source != TrackingInputMatch.Source.Text || orderShop(raw) == null) return parsed
        val prose = withoutOrders(raw)
        recognizedNumber(prose, setAside = mutableSetOf())?.let { return makeMatch(it, TrackingInputMatch.Source.Text) }
        labelledTrackingNumber(prose)?.let { return namedDetection(it.number, it.carriers) }
        val whole = raw.trimmingWhitespacesAndNewlines()
        return if (!whole.contains("://") && valid(whole)) makeMatch(whole, TrackingInputMatch.Source.Number) else emptyMatch
    }

    /**
     * The shop whose order number the input is, read as the front door reads it: a number a carrier claims
     * with certainty wins; otherwise the number read, or the whole text, is tried. A message with a number of
     * its own beside the order number is that number's.
     */
    fun order(raw: String): OrderShop? = memos.orders.getOrPut(raw) {
        val match = read(raw)
        if (match.confidence == CarrierMatch.Confidence.High) null else orderShop(match.trackingNumber.nonEmpty ?: raw)
    }

    private class Candidate(val start: Int, val end: Int, val number: String)

    /**
     * Every number a message names with certainty, in the order written, when it names two or more, as the front
     * door reads them (`numbersInText` in src/peek/lookup/reading.ts); [severalNumbers] is what Add offers. Links count
     * through their own number; each line is read on its own, so numbers on neighbouring lines never run
     * together. A percent escape is no part of a number, in a link read as text or in the rest of one wrapped onto
     * the next line. A number after a tax or company-number label ("VAT: BE0123456789") or inside a bank account's
     * IBAN is a business's, which Amazon's shape also fits, and one after an order's label is the shop's order number
     * unless its check digit proves it the carrier's ("Track your order: 1Z999AA10123456784"). A text that names no two
     * so gives those one of its tracking labels lists (`withListedNumbers`), and two that can be one number's halves come
     * with the whole ([wholeOfHalves]). A number written before its carrier's link takes what the link alone holds, the
     * token of a private page and the delivery postcode.
     */
    fun numbers(raw: String): List<NumberInText> = memos.numbersRead.getOrPut(raw) {
        val found = mutableListOf<NumberInText>()
        fun keep(match: TrackingInputMatch) {
            val normalized = normalize(match.trackingNumber)
            if (normalized.isEmpty()) return
            val at = found.indexOfFirst { it.normalized == normalized }
            if (at < 0) {
                found += NumberInText(normalized, match)
                return
            }
            val first = found[at].match
            if (first.source == TrackingInputMatch.Source.Text && match.source == TrackingInputMatch.Source.Link &&
                match.carrier == first.carrier && (match.trackingUrl != null || match.postcode != null)
            ) {
                found[at] = NumberInText(normalized, first.copy(trackingUrl = match.trackingUrl, postcode = match.postcode))
            }
        }
        for (line in raw.split("\n")) {
            for (link in matchesIn(line, linkPattern, caseInsensitive = true)) {
                val match = parseBesideOrderParts(link)
                val stands = match.source == TrackingInputMatch.Source.Link ||
                    (standsInLink(link, match.trackingNumber) && !hostName.matches(match.trackingNumber))
                if (match.trackingNumber.isNotEmpty() && stands) keep(match)
            }
            val prose = blanking(percentEscape, lineWords(line), caseInsensitive = true)
            val candidates = mutableListOf<Candidate>()
            for (shape in candidatePatterns) {
                for (hit in hits(prose, shape.pattern, shape.caseInsensitive)) {
                    val number = hit.text.trimmingWhitespacesAndNewlines()
                    // A candidate holds a digit: some shapes also fit a word, and a word in a message is not a number.
                    if (!matches(number, "[0-9]")) continue
                    val ordered = followsOrderLabel(prose, hit.start)
                    if (!ordered && followsOtherLabel(prose, hit.start)) continue
                    if (detect(number).confidence != CarrierMatch.Confidence.High || (ordered && !checkDigitProves(number))) continue
                    if (isPartOfOrder(number, prose)) continue
                    // A shape inside another certain one is the same number read twice.
                    val overlaps = candidates.any { hit.start < it.end && hit.end > it.start }
                    if (!overlaps) candidates += Candidate(hit.start, hit.end, number)
                }
            }
            for (candidate in candidates.sortedBy { it.start }) {
                keep(makeMatch(candidate.number, TrackingInputMatch.Source.Text))
            }
        }
        found.removeAll { nonTrackingShape(it.normalized, this) is NonTrackingShape.Order || matches(it.match.trackingNumber, pageNamePattern) }
        if (found.size < 2) raw.split("\n").flatMap(::listedNumbers).forEach(::keep)
        val numbers = found.takeIf { it.size > 1 }.orEmpty()
        (wholeOfHalves(raw, numbers) ?: numbers).takeIf { it.size > 1 }.orEmpty()
    }

    /**
     * The parcels' numbers a text pasted in Add names, when there are several (`severalNumbers` in
     * src/lib/severalNumbers.ts): a list of numbers, or those a message names ([numbers]), or one printed in two halves
     * and those halves. One that Add adds only with more, or never, is left out: Amazon's own, a pickup code, a placeholder
     * or a phone's as it is dialled in [country].
     */
    fun severalNumbers(raw: String, country: String?): List<NumberInText> = memos.severalRead.getOrPut("${country.orEmpty()}\n$raw") {
        val every = everyNumber(raw, country)
        if (every.size > 1) every.take(MOST_NUMBERS) else emptyList()
    }

    /** Every parcel's number a text names, once each, past the most Add offers at once too. */
    private fun everyNumber(raw: String, country: String?): List<NumberInText> {
        val numbers = listOfNumbers(raw) ?: linkedNumbersOnce(numbers(raw))
        return (wholeOfHalves(raw, numbers) ?: numbers).filter { number ->
            !isAmazonTrackingNumber(number.normalized) && !requiresAmazonAccount(number.match.carrier) &&
                !isPickupCode(number.normalized) && !isPlaceholderNumber(number.normalized) && !isPhoneNumber(number.normalized, country)
        }.distinctBy { it.normalized }
    }

    /**
     * What stays in Add's field once the numbers it offered are added (`textPastOffered` in src/lib/severalNumbers.ts):
     * the text past them, as typed, from the line after the last of them, or from right behind it where the next one
     * shares its line. Where that text names one of them again, or loses the label that told the others, the others stay
     * alone, one per line. Empty where the text names no more.
     */
    fun textPastOffered(raw: String, country: String?): String {
        val every = everyNumber(raw, country)
        val offered = every.take(MOST_NUMBERS).map { it.normalized }
        val left = every.drop(MOST_NUMBERS)
        if (left.isEmpty()) return ""
        val past = raw.substring(
            every.take(MOST_NUMBERS).maxOf { (_, match) -> raw.lastIndexOf(match.trackingNumber).let { if (it < 0) 0 else it + match.trackingNumber.length } },
        )
        val separates = { character: Char -> isSpace(character.code) || character == ',' || character == ';' }
        return listOf(past.dropWhile { it != '\r' && it != '\n' }, past.dropWhile { !separates(it) })
            .map { trimmed(it.dropWhile(separates)) }
            .firstOrNull { rest ->
                // One alone is read as if typed.
                val named = everyNumber(rest, country).map { it.normalized }.ifEmpty { listOf(normalize(readTrackingInput(rest).trackingNumber)) }
                named.take(left.size) == left.map { it.normalized } && offered.none { it in named }
            } ?: left.joinToString("\n") { it.match.trackingNumber }
    }

    /** The numbers of a list with nothing else in it, one per line or parted by commas, whatever carrier their shapes fit. */
    private fun listOfNumbers(raw: String): List<NumberInText>? {
        val parts = raw.split('\r', '\n', ',', ';', '\t').map(::trimmed).filter { it.isNotEmpty() }
        val words = parts.singleOrNull()?.let(::words).orEmpty()
        val list = if (words.size > 1 && words.all { it.length >= SHORTEST_BETWEEN_SPACES }) words else parts
        val numbers = list.mapNotNull(::numberAlone)
        return numbers.takeIf { it.size > 1 && it.size == list.size && !brokenOverLines(raw, it) }
    }

    /** One number an email or a narrow label broke over its lines: whole, it names its carrier, and no line of it does. */
    private fun brokenOverLines(raw: String, lines: List<NumberInText>): Boolean =
        !matches(raw, "[,;\\t]") && lines.none { it.match.confidence == CarrierMatch.Confidence.High } &&
            numberAlone(words(raw).joinToString(" "))?.match?.confidence == CarrierMatch.Confidence.High

    /**
     * The number a text is, when it is one tracking number and nothing else, whatever carrier its shape fits or none
     * (`numberAlone` in src/peek/lookup/reading.ts): one word, or groups that each hold a digit, so no sentence; no link,
     * no date, no shop's order number, no shipping container's and none a character off a carrier's.
     */
    private fun numberAlone(raw: String): NumberInText? {
        val whole = trimmed(raw)
        if (whole.isEmpty() || "://" in whole || words(whole).any { !matches(it, "[0-9]") }) return null
        if (matches(whole, PRINTED_DATE) || orderShop(whole) != null || !valid(whole)) return null
        val normalized = normalize(whole)
        if (normalized.isEmpty() || nonTrackingShape(normalized, this) != null) return null
        return NumberInText(normalized, makeMatch(whole, TrackingInputMatch.Source.Number))
    }

    /**
     * A text's numbers with a link's read once when it names a parcel the text prints, by part of the printed number or
     * by a value that holds it (`linkedNumbersOnce` in src/peek/lookup/reading.ts): a DPD link adds the check digit. The
     * printed number stays, with the link's carrier when the text named none.
     */
    private fun linkedNumbersOnce(numbers: List<NumberInText>): List<NumberInText> {
        val (links, printed) = numbers.partition { it.match.source == TrackingInputMatch.Source.Link }
        val surer = mutableMapOf<NumberInText, TrackingInputMatch>()
        val once = links.filter { link ->
            val number = printed.firstOrNull { number ->
                val (shorter, longer) = listOf(number.normalized, link.normalized).sortedBy { it.length }
                shorter.length >= SHORTEST_LINKED_PART && shorter.length < longer.length && shorter in longer
            }
            if (number != null && number.match.carrier == CarrierId.Unknown && link.match.confidence == CarrierMatch.Confidence.High) {
                surer[number] = link.match
            }
            number != null
        }.toSet()
        return (numbers - once).map { number ->
            surer[number]?.let { number.copy(match = it.copy(trackingNumber = number.match.trackingNumber)) } ?: number
        }
    }

    /**
     * Whether the number is a mobile number of [country], the reader's, as it is dialled at home, and none that a carrier
     * serving the country, or one without a country, could have issued (`isPhoneNumber` in the scraper).
     */
    private fun isPhoneNumber(number: String, country: String?): Boolean {
        if (country == null || !matches(number, mobileNumbers[country] ?: return false)) return false
        return definitions.values.none { definition ->
            val countries = definition.countries.orEmpty()
            (countries.isEmpty() || country in countries) && definition.detectionRules.any { rule ->
                matches(number, rule.pattern) && (rule.rawPattern?.let { matches(number, it) } ?: true) &&
                    (rule.checksum?.let { checksumPasses(it, number) == true } ?: true)
            }
        }
    }

    /**
     * The numbers one tracking label lists on a line, when it lists several, as the front door reads them
     * (`listedNumbersInText` in src/peek/lookup/reading.ts): "Tracking number(s): 1234567899, 9987654321". Their shapes
     * prove no carrier, or [numbers] has them; the label says they are all parcels' as it does of one alone. A list's
     * next number is read as the first one is, with its label put right before it. A space alone parts them too.
     */
    private fun listedNumbers(line: String): List<TrackingInputMatch> {
        var prose = withoutOrders(lineWords(line))
        val listed = mutableListOf<TrackingInputMatch>()
        repeat(MOST_LABELS_PER_LINE) {
            var labelled = labelledTrackingNumber(prose) ?: return listed
            val (start, end) = numberSpan(prose, labelled.number) ?: return listed
            val before = prose.substring(0, start)
            var printed = prose.substring(start, end)
            prose = prose.substring(end)
            val list = LinkedHashMap<String, TrackingInputMatch>()
            for (place in 1..MOST_NUMBERS_PER_LABEL) {
                val normalized = normalize(labelled.number)
                val match = namedDetection(labelled.number, labelled.carriers)
                if (match.confidence != CarrierMatch.Confidence.None && nonTrackingShape(normalized, this) == null) list[normalized] = match
                val parted = separatorBeforeNext(printed, prose) ?: break
                labelled = labelledTrackingNumber(before + prose.substring(parted)) ?: break
                val next = prose.substring(parted, parted + printed.length)
                if (normalize(labelled.number) != normalize(next)) break
                prose = prose.substring(parted + printed.length)
                printed = next
            }
            if (list.size > 1) listed += list.values
        }
        return listed
    }

    /** Where a number the label reader read starts and ends in the text: it joins one printed in groups ("1234 5678 9012"). */
    private fun numberSpan(prose: String, number: String): Pair<Int, Int>? {
        for (start in prose.indices) {
            var end = start
            val stands = number.indices.all { index ->
                if (index > 0 && end < prose.length && prose[end].isWhitespace()) end += 1
                end < prose.length && prose[end++] == number[index]
            }
            if (stands) return start to end
        }
        return null
    }

    /**
     * How much of a text parts a label's number from the next one it gives ("1234567899, 9987654321"), or null when none
     * follows. The next is printed exactly as the first is, its digits, letters and groups in the same places, so a
     * count, a price or a phone number after it is none; nor is a number that opens with a 0 where the first does not.
     * A space alone parts two that can only be two ([partedBySpace]).
     */
    private fun separatorBeforeNext(printed: String, rest: String): Int? {
        val alike = printed.withIndex().joinToString("") { (index, char) ->
            when {
                char in '0'..'9' -> if (index > 0) "[0-9]" else if (char == '0') "0" else "[1-9]"
                char.isLetter() -> "\\p{L}"
                char.isWhitespace() -> "\\s"
                else -> "[\\$char]"
            }
        }
        fun parted(by: String) = capture(rest, "^($by)$alike(?![\\p{L}0-9]|[.\\-][0-9])", caseInsensitive = true)?.length
        parted(LIST_SEPARATOR)?.let { return it }
        if (matches(printed, "\\s")) return null
        val space = parted("\\s+") ?: return null
        // Three such groups can be one number of thirty digits or more, whatever the last ones open with.
        val after = capture(rest, "^((?:\\s+[\\p{L}0-9]{1,${printed.length}}(?![\\p{L}0-9])){1,3})", caseInsensitive = true)
        return space.takeIf { partedBySpace(listOf(printed) + after.orEmpty().splitOnWhitespace()) }
    }

    /**
     * Whether a space alone parts a number from the next: each is longer than the groups a number is printed in and fits a
     * carrier, and no carrier claims the first and the groups after it, in the order written, as one with certainty.
     */
    private fun partedBySpace(groups: List<String>): Boolean = groups.take(2).all { each ->
        each.length >= SHORTEST_BETWEEN_SPACES && detect(each, inText = true).confidence != CarrierMatch.Confidence.None
    } && (2..groups.size).all { detect(groups.take(it).joinToString(" ")).confidence != CarrierMatch.Confidence.High }

    /** Whether a rule with a check digit names one of the carriers a number fits. */
    private fun checkDigitHolds(number: String): Boolean {
        val match = detect(number)
        return (listOf(match.carrier) + match.candidates).any { it != CarrierId.Unknown && checksumRule(match, it, normalize(number)) != null }
    }

    /**
     * The numbers of a text that prints one, or two of one length, as two groups side by side ("384756102938
     * 384756102949"), when the groups joined fit a carrier (`wholeOfHalves` in src/peek/lookup/reading.ts): the whole
     * number alone where a carrier claims it with certainty, unless one claims a half so and no check digit settles it;
     * else the whole and the halves in [numbers], for the reader to choose. Check digits tell which reading is the
     * likelier, and the halves come first only where theirs hold and the whole's does not. Null for any other text, for a
     * number pasted twice, and for two certain numbers.
     */
    private fun wholeOfHalves(raw: String, numbers: List<NumberInText>): List<NumberInText>? {
        val printed = matchesIn(raw, HALVES, caseInsensitive = true).map { it to words(it).map(String::uppercase) }
            .filter { (_, halves) -> halves.size == 2 && halves[0].length == halves[1].length && halves[0] != halves[1] }
        if (printed.isEmpty()) return null
        val named = if (numbers.size > 1) numbers else listOf(parsedBesideOrders(raw).let { NumberInText(normalize(it.trackingNumber), it) })
        val (joined, groups) = printed.firstOrNull { (_, halves) -> halves.take(named.size) == named.map { it.normalized } } ?: return null
        val alone = numberAlone(joined)?.takeIf { it.match.confidence != CarrierMatch.Confidence.None } ?: return null
        val certain = groups.count { detect(it).confidence == CarrierMatch.Confidence.High }
        if (certain == 2) return null
        val whole = alone.copy(match = alone.match.copy(source = named[0].match.source))
        val one = checkDigitHolds(whole.normalized)
        if (whole.match.confidence == CarrierMatch.Confidence.High && (one || certain == 0)) return listOf(whole)
        val two = !one && named.size > 1 && named.all { checkDigitHolds(it.normalized) }
        val halves = named.map { it.copy(either = NumberInText.Either(not = listOf(whole.normalized), likely = two)) }
        val both = whole.copy(either = NumberInText.Either(not = named.map { it.normalized }, likely = one))
        return if (two) halves + both else listOf(both) + halves
    }

    private fun parseTrimmed(input: String, dashesApart: Boolean): TrackingInputMatch {
        // Runs a link held in mixed letter cases, and a redirect's own values, which the text read after the links skips too.
        val setAside = mutableSetOf<String>()
        // A link met again reads as it did the first time; the links past the most a paste reads are read as text.
        val pastedLinks = (matchesIn(input, linkPattern, caseInsensitive = true) + bareTrackingLinks(input)).distinct()
            .take(MOST_PASTED_LINKS)
        for (pasted in pastedLinks) {
            linkMatch(trimmedLink(pasted), setAside)?.let { return it }
        }

        // The mail app's marks, and a day its label says is a date, are no part of the text.
        val text = trimmed(withoutLabelledDates(blanking(EDGE_MARKS, input)))
        // No part of a shop's order number is read as a tracking number, nor a link's percent escape: a link whose
        // decoded text named nothing is read here as it was pasted, where "%3D" before nine digits fits WeDo's shape.
        val prose = withoutOrders(blanking(percentEscape, text, caseInsensitive = true))
        recognizedNumber(prose, setAside = setAside)?.let { recognized ->
            return makeMatch(recognized, if (text == recognized) TrackingInputMatch.Source.Number else TrackingInputMatch.Source.Text)
        }

        // A carrier's name typed beside a number no carrier claims names its carrier: "01234567890128DPD".
        numberBesideName(text)?.let { return it }

        // An entry that holds its number whole comes before a label in prose, as in the scraper: "AWB1234567890"
        // stays whole.
        numberEnteredWhole(text)?.let { if (!(dashesApart && PlainText.holdsLongDash(it.trackingNumber))) return it }
        // The labels are read in the text as pasted: "tracking%3D201234567" holds no label.
        labelledTrackingNumber(text)?.let { return namedDetection(it.number, it.carriers) }
        return postalNumberBeforeWord(text)?.let { makeMatch(it, TrackingInputMatch.Source.Text) } ?: emptyMatch
    }

    /**
     * A postal number with the small word behind it as its country, for a text nothing else is read from, as the shared
     * engine reads it (`postalNumberBeforeWord`): "RR 123 456 785 de ist unterwegs".
     */
    private fun postalNumberBeforeWord(text: String): String? = hits(text, POSTAL_NUMBER_BEFORE_WORD).firstOrNull {
        !followsTaxLabel(text, it.start) && detect(it.text).confidence == CarrierMatch.Confidence.High
    }?.text

    /** A pasted link without the spaces, brackets and punctuation around it. */
    private fun trimmedLink(pasted: String): String = pasted.trimmingScalars { isWhitespaceOrNewline(it) || it in linkPunctuation }

    /**
     * The number one link names, by its host's link rules or else by the candidates it holds, as the shared engine reads
     * it (`linkMatch`). A link that carries the address it leads to in a query value, as a click redirect does
     * (`/gp/r.html?…&U=<address>&H=<hash>`), or in its path is read through that address, a redirect's own and one that address carries
     * in turn: its other values are the redirect's own hashes and ids, which no carrier issued, and the text read after
     * the links skips them too. A link whose query or fragment doesn't decode names nothing once a rule reads that part,
     * as the shared engine's `decodeURIComponent` throws.
     */
    private fun linkMatch(cleaned: String, setAside: MutableSet<String>, hops: Int = 0): TrackingInputMatch? = try {
        readLink(cleaned, setAside, hops)
    } catch (_: BrokenEscape) {
        null
    }

    private fun readLink(cleaned: String, setAside: MutableSet<String>, hops: Int): TrackingInputMatch? {
        val components = UrlComponents.parse(cleaned) ?: return null
        val host = components.host?.lowercase() ?: return null
        val printed = PrintedParts(cleaned)
        val hostRules = linkRulesForHost(host)
        // The paths are matched as the link prints them, percent escapes and all.
        val path = components.percentEncodedPath
        fun specificity(rule: CarrierDefinition.LinkRule): Int =
            rule.domains.filter { host == it || host.endsWith(".$it") }.maxOfOrNull { it.length } ?: 0
        // The longer matching domain comes first, then a rule bound to a path on it.
        val rules = hostRules.filter { (_, rule) -> rule.pathPattern?.let { matches(path, it, caseInsensitive = true) } ?: true }
            .sortedWith(compareByDescending<Pair<CarrierId, CarrierDefinition.LinkRule>> { specificity(it.second) }
                .thenByDescending { it.second.pathPattern != null })
        for (firstMatch in rules) {
            val (firstCarrier, firstRule) = firstMatch
            val number = numberFromRule(components, printed, firstCarrier, firstRule) ?: continue
            // A link no carrier owns, an aggregator's or the DPD group site's for a country no network here serves,
            // leaves its number to the number's own detection.
            if (firstCarrier == CarrierId.Unknown) return makeMatch(number, TrackingInputMatch.Source.Link)
            val detected = detect(number)
            // Only a rule that reads this link can name its carrier: GETOnline's page is SkyNet's under one member id
            // and DPEX's under another.
            val suggested = rules.filter {
                it.first in detected.candidates && numberFromRule(components, printed, it.first, it.second) != null
            }
            val suggestedCarriers = suggested.map { it.first }.toSet()
            // A group-wide link leaves a shared number to detection, as when its number prefers another network with
            // links of its own on this host. When that network is the only one of the number's carriers with links here,
            // and has one for this page, the link names it.
            val hostCarriers = hostRules.map { it.first }.filter { it in detected.candidates }.toSet()
            val named = suggestedCarriers.size == 1 && hostCarriers.size == 1
            if (firstRule.detectFromNumber == true && (detected.confidence == CarrierMatch.Confidence.High ||
                    (detected.confidence == CarrierMatch.Confidence.Low && (suggestedCarriers.size > 1 ||
                        (!named && detected.preferred.any { carrier -> carrier != firstCarrier && hostRules.any { it.first == carrier } }))))
            ) {
                return makeMatch(number, TrackingInputMatch.Source.Link)
            }
            val selected = if (detected.confidence == CarrierMatch.Confidence.High) {
                rules.firstOrNull { it.first == detected.carrier } ?: firstMatch
            } else {
                if (suggestedCarriers.size == 1) suggested[0] else firstMatch
            }
            if (selected.second.ownNumbersOnly == true && selected.first !in detected.candidates) {
                return makeMatch(number, TrackingInputMatch.Source.Link)
            }
            // A host that is also the number's carrier's own page, as Royal Mail's is Parcelforce's, names that carrier.
            val carrier = if (detected.confidence == CarrierMatch.Confidence.High &&
                coversTrackingPage(selected.second, detected.carrier)
            ) detected.carrier else selected.first
            return TrackingInputMatch(
                trackingNumber = number,
                carrier = carrier,
                confidence = CarrierMatch.Confidence.High,
                candidates = listOf(carrier),
                trackingUrl = if (selected.second.keepsCapabilityUrl == true || holdsCapability(components, selected.second)) cleaned else null,
                source = TrackingInputMatch.Source.Link,
                postcode = if (carrier == selected.first) postcodeFromRule(components, selected.second) else null,
            )
        }
        val values = components.queryItems.orEmpty().mapNotNull { it.value }
        fun isAddress(value: String) = matches(value, "^https?://\\S+$", caseInsensitive = true)
        // Amazon SES writes the page its click link opens into the link's own path. One that doesn't decode names nothing.
        val page = pathCarriedAddress(path)?.let { it.removingPercentEncoding() ?: return null }
        val carried = (values + listOfNotNull(page)).filter(::isAddress)
        if (carried.isEmpty()) {
            // A link whose escapes don't decode names nothing, and the text read after the links reads it.
            val decoded = cleaned.removingPercentEncoding() ?: return null
            return recognizedNumber(decoded, link = true, setAside = setAside)?.let { makeMatch(it, TrackingInputMatch.Source.Link) }
        }
        if (hops < MOST_CARRIED_HOPS) {
            for (address in carried) linkMatch(trimmedLink(address), setAside, hops + 1)?.let { return it }
        }
        for (item in components.queryItems.orEmpty()) {
            val value = item.value?.takeIf { matches(item.name, NUMBER_PARAM, caseInsensitive = true) } ?: continue
            recognizedNumber(value, link = true, setAside = setAside)?.let { return makeMatch(it, TrackingInputMatch.Source.Link) }
        }
        for (value in values) if (!isAddress(value)) recognizedNumber(value, link = true, setAside = setAside, aside = true)
        // The redirect's path is still read, and its fragment as printed.
        val address = "${components.scheme ?: "https"}://$host${components.portString?.let { ":$it" } ?: ""}" +
            components.percentEncodedPath
        val fragment = printed.fragment ?: return null
        val decoded = (address.removingPercentEncoding() ?: return null) + (if (fragment.isEmpty()) "" else "#$fragment")
        return recognizedNumber(decoded, link = true, setAside = setAside)?.let { makeMatch(it, TrackingInputMatch.Source.Link) }
    }

    /**
     * A link's query and fragment as it prints them, as `url.search` and `url.hash` give them to the shared engine, each
     * decoded as `decodeURIComponent` decodes it: null when an escape doesn't decode (a lone `%`, `%ZZ`, bytes that are
     * not UTF-8). UrlComponents encodes a component with a stray `%` again, so its getters decode what the web can't.
     */
    private class PrintedParts(link: String) {
        val query: String?
        val fragment: String?

        init {
            // The URL parser drops tabs and line breaks.
            val printed = link.filterNot { it == '\t' || it == '\n' || it == '\r' }
            val hash = printed.indexOf('#')
            val beforeHash = if (hash < 0) printed else printed.substring(0, hash)
            val question = beforeHash.indexOf('?')
            query = (if (question < 0) "" else beforeHash.substring(question + 1)).removingPercentEncoding()
            fragment = (if (hash < 0) "" else printed.substring(hash + 1)).removingPercentEncoding()
        }
    }

    /** A query or fragment a rule reads that doesn't decode: the link names nothing, as when `decodeURIComponent` throws. */
    private class BrokenEscape : RuntimeException()

    /**
     * The link rules naming the host or a domain it belongs to, in the shared engine's order (`linkRulesForHost`): the
     * carriers in the order of `linkCarriers` in Reading.json, each with its rules in its own order.
     */
    private fun linkRulesForHost(host: String): List<Pair<CarrierId, CarrierDefinition.LinkRule>> {
        val found = mutableListOf<Pair<CarrierId, CarrierDefinition.LinkRule>>()
        for ((carrier, definition) in definitions) {
            for (rule in definition.linkRules) if (rule.domains.any { host == it || host.endsWith(".$it") }) found += carrier to rule
        }
        return found.sortedBy { linkCarrierOrder[it.first.rawValue] ?: Int.MAX_VALUE }
    }

    /**
     * Links printed without their scheme, as text messages and labels give them ("spx.com.br/track?…"), read as https
     * links, but only on a host a link rule names: any other dotted word with a slash stays text (`bareTrackingLinks`).
     */
    private fun bareTrackingLinks(input: String): List<String> = matchesIn(input, bareLinkPattern).map { "https://$it" }.filter { link ->
        val host = UrlComponents.parse(trimmedLink(link))?.host?.lowercase()
        host != null && linkRulesForHost(host).isNotEmpty()
    }

    /**
     * The number a link rule reads in a link, as the shared engine reads it (`numberFromRule`): a named query value, or
     * what its patterns capture in the query, the path as printed or the fragment. A query or fragment that doesn't
     * decode throws [BrokenEscape] once a pattern reads it, whatever the other parts hold.
     */
    private fun numberFromRule(url: UrlComponents, printed: PrintedParts, carrier: CarrierId, rule: CarrierDefinition.LinkRule): String? {
        val fromQuery = rule.params?.let { names ->
            url.queryItems?.firstOrNull { item ->
                names.any { it.equalsFoldingCase(item.name) } && !item.value?.trimmingWhitespacesAndNewlines().isNullOrEmpty()
            }?.value
        }
        val fromBareQuery = rule.query?.let { capture(printed.query ?: throw BrokenEscape(), it, caseInsensitive = true) }
        val fromPath = rule.path?.let { capture(url.percentEncodedPath, it, caseInsensitive = true) }
        val fromFragment = rule.fragment?.let { capture(printed.fragment ?: throw BrokenEscape(), it, caseInsensitive = true) }
        val candidate = cleanLinkTrackingNumber(fromQuery ?: fromBareQuery ?: fromPath ?: fromFragment ?: "", carrier)
        return candidate.takeIf { valid(it) }
    }

    /** Whether a link holds what its rule keeps it for: the shop's brand, two letters or digits, on Mondial Relay's. */
    private fun holdsCapability(url: UrlComponents, rule: CarrierDefinition.LinkRule): Boolean {
        val names = rule.capabilityParams ?: return false
        val value = url.queryItems?.firstOrNull { item ->
            names.any { it.equalsFoldingCase(item.name) } && !item.value?.trimmingWhitespacesAndNewlines().isNullOrEmpty()
        }?.value?.trimmingWhitespacesAndNewlines() ?: return false
        return matches(value, "^[A-Za-z0-9]{2}")
    }

    /**
     * The delivery postcode a link holds where its rule says, in capitals (`postcodeFromRule`), a `+` in the query read as
     * the space it stands for; none for a value that is no postcode.
     */
    private fun postcodeFromRule(url: UrlComponents, rule: CarrierDefinition.LinkRule): String? {
        val named = rule.postcodeParams?.let { names ->
            url.queryItems?.firstOrNull { item ->
                names.any { it.equalsFoldingCase(item.name) } && !item.value?.trimmingWhitespacesAndNewlines().isNullOrEmpty()
            }?.value?.replace('+', ' ')
        }
        val value = named ?: rule.postcodePath?.let { capture(url.percentEncodedPath, it, caseInsensitive = true) }
            ?.removingPercentEncoding() ?: return null
        val postcode = value.uppercased().splitOnWhitespace().joinToString(" ")
        return postcode.takeIf { matches(it, CarrierRequirement.anyPostcode) }
    }

    /**
     * The first number a link's value holds (`cleanLinkTrackingNumber`). A list joins its codes with commas, bars or
     * spaces (`formattedParcelCodes=<code>%20<code>` on Swiss Post's links). Groups a number prints apart stay one
     * number: a space parts only codes that are each a whole number of eight characters or more.
     */
    private fun cleanLinkTrackingNumber(raw: String, carrier: CarrierId): String {
        val first = raw.split(',', '|').first().trimmingWhitespacesAndNewlines()
        val parts = matchesIn(first, "\\S+")
        if (carrier == CarrierId.SwissPost && parts.size > 1) {
            val joined = matchesIn(first, "[^\\s.]+").joinToString("").uppercase(Locale.ROOT)
            val fits = definitions[carrier]?.detectionRules.orEmpty().any { rule ->
                matches(joined, rule.pattern) && (rule.rawPattern?.let { matches(first, it) } ?: true)
            }
            if (fits) return first
        }
        return if (parts.size > 1 && parts.all { normalize(it).length >= 8 && valid(it) }) parts[0] else first
    }

    /** A number a label introduces, and the carriers the label names: none, a carrier, or a brand's networks. */
    private class LabelledNumber(val number: String, val carriers: List<CarrierId>)

    /**
     * The number a label introduces, as the shared engine reads it (`labelledTrackingNumber`). A text with no tracking
     * label can still use a carrier's name as one, for a number in that carrier's shape: "DPD: 01234567890128", or a
     * line that starts with the name and ends with the number: "FedEx Fulfilled by Example Shop - Standard Shipping:
     * 123456789012".
     */
    private fun labelledTrackingNumber(text: String): LabelledNumber? {
        val raw = withoutDaysBeforeNumbers(withoutLabelledDates(text))
        val labelled = labelledNumberInText(raw)
        if (labelled != null) {
            if (labelled.number.isEmpty()) return null
            if (detect(labelled.number).confidence == CarrierMatch.Confidence.High) return labelled
        }
        return labelledGroups(raw, labelled?.number.orEmpty()) ?: labelled ?: namedNumberInText(raw) ?: namedLineNumberInText(raw)
    }

    /**
     * The number a label introduces in groups of any length, as the shared engine reads it (`labelledGroups`), only when a
     * carrier surely claims the groups together: the most of them that one does. Letters alone are capitals, four at most,
     * as "YT 2512 3456 7890 1234" and "3S ABCD 123456789" print them, and ten digits or more after other digits are another
     * number. None is read where fewer groups can be the number: a carrier may claim the most of them, or the last stands
     * before more words as a count or a postcode does, "JJD 0003 9000 0012 3456 7890 2 boxes". Where such a last group makes
     * the number one carrier's, only its check digit says that it belongs to it: "6A 12345 67890 5 12 boxes". [cut] is the
     * start of the number a first look read, which the groups complete and no later label's replace.
     */
    private fun labelledGroups(raw: String, cut: String): LabelledNumber? {
        var from = 0
        while (true) {
            val match = namedMatch(raw, labelledGroupsPattern, from, listOf("wide", "carrier", "bracketed", "groups"), caseInsensitive = true) ?: return null
            from = match.start + 1
            val groups = match["groups"] ?: return null
            val name = match["carrier"] ?: match["bracketed"]?.takeUnless { matches(it, bracketedLabelPattern, caseInsensitive = true) }
            val printed = groups.split(' ')
            if (match["wide"] != null || (name != null && !isKnownCarrierName(name)) || !matches(printed[0], FIRST_GROUP)) continue
            val other = printed.indices.firstOrNull { index ->
                !matches(printed[index], "[0-9]|^[A-Z]{1,4}$") ||
                    (printed[index].length >= 10 && index > 0 && matches(printed[index - 1], "[0-9]"))
            } ?: printed.size
            for (count in other downTo 2) {
                val number = printed.take(count).joinToString("")
                if (number.length < 10 || !number.startsWith(cut)) continue
                val last = printed[count - 1]
                val countOrPostcode = matches(last, COUNT_OR_POSTCODE)
                val claimed = detect(number)
                if (claimed.confidence == CarrierMatch.Confidence.None) continue
                val sure = claimed.confidence == CarrierMatch.Confidence.High
                if (!sure && countOrPostcode) continue
                if (!sure || !matches(last, "[0-9]")) return null
                val end = match.end - groups.length + printed.take(count).joinToString(" ").length
                if (last.length != printed[count - 2].length && matches(raw.substring(end), "^ [A-Z0-9]", caseInsensitive = true)) {
                    val fewer = detect(number.dropLast(last.length)).confidence
                    if (fewer == CarrierMatch.Confidence.High || (fewer != CarrierMatch.Confidence.None && countOrPostcode &&
                            claimed.carrier != CarrierId.Unknown && !claimsByCheckDigit(claimed.carrier, number.uppercase()))
                    ) return null
                }
                val lineStart = raw.lastIndexOf('\n', match.start - 1) + 1
                val before = if (name != null) namedCarriers(name) else carriersNamedLast(raw.substring(lineStart, match.start))
                return LabelledNumber(number, before.ifEmpty { carriersNamedAfter(raw.substring(end)) })
            }
        }
    }

    /** Whether a rule of the carrier with a check digit claims the normalized number, and the digit is right. */
    private fun claimsByCheckDigit(carrier: CarrierId, number: String): Boolean = definitions[carrier]?.detectionRules.orEmpty().any { rule ->
        rule.checksum?.let { checksumPasses(it, number) } == true && matches(number, rule.pattern) &&
            (rule.rawPattern?.let { matches(number, it) } ?: true)
    }

    /**
     * Whether a day printed with no separator is a date beside the number after it, as the shared engine tells it
     * (`isDayBeforeNumber`): some carrier's shape fits that number, and none asks for the day as the first digits of one
     * longer number, as APC Overnight's waybill does.
     */
    private fun isDayBeforeNumber(day: String, number: String): Boolean {
        if (!isCompactDate(day) || detect(number, inText = true).confidence == CarrierMatch.Confidence.None) return false
        val undated = detect("${day.take(4)}9999$number").candidates
        return detect(day + number).candidates.all { it in undated }
    }

    /**
     * A text without the days printed with no separator that stand before a number ([isDayBeforeNumber]), as the shared
     * engine reads it (`DAY_BEFORE_NUMBER`): "Tracking 20261112 1234567899".
     */
    private fun withoutDaysBeforeNumbers(text: String): String =
        hits(text, DAY_BEFORE_NUMBER, caseInsensitive = true).asReversed().fold(text) { plain, hit ->
            val number = capture(plain.substring(hit.end), "^([A-Z0-9]+)", caseInsensitive = true)
            val dated = number != null && isDayBeforeNumber(hit.text.take(8), number)
            if (dated) plain.removeRange(hit.start, hit.end) else plain
        }

    /**
     * Detection narrowed to the carriers a label names, as the shared engine does (`namedDetection`): the candidates
     * narrow to them, and the one the number fits, or the one its shape prefers, is named. A number whose shape is
     * surely another carrier's keeps that carrier. One that fits none of their rules can fit a shape one of them gives
     * only beside its name, as Airmee's six letters and digits: the name then names that carrier.
     */
    private fun namedDetection(number: String, carriers: List<CarrierId>, inText: Boolean = true): TrackingInputMatch {
        val detected = detect(number, inText = inText)
        fun match(carrier: CarrierId, confidence: CarrierMatch.Confidence, candidates: List<CarrierId>) =
            TrackingInputMatch(number, carrier, confidence, candidates, trackingUrl = null, source = TrackingInputMatch.Source.Text)
        if (detected.confidence == CarrierMatch.Confidence.High || carriers.isEmpty()) {
            return match(detected.carrier, detected.confidence, detected.candidates)
        }
        val fits = detected.candidates.filter { it in carriers }
        if (fits.isEmpty()) {
            val shaped = namedOnlyCarriers(number, carriers)
            return when (shaped.size) {
                0 -> match(detected.carrier, detected.confidence, detected.candidates)
                1 -> match(shaped.single(), CarrierMatch.Confidence.High, shaped)
                else -> match(CarrierId.Unknown, CarrierMatch.Confidence.Low, shaped)
            }
        }
        val named = fits.singleOrNull() ?: detected.preferred.filter { it in fits }.singleOrNull()
            ?: return match(detected.carrier, detected.confidence, fits)
        return match(named, CarrierMatch.Confidence.High, listOf(named) + fits.filter { it != named })
    }

    /**
     * The carrier a shop's [number] is filed under beside the word its page gives for the carrier ([named]): the one its
     * shape surely names, else the one the word names, as beside a number in a text ([namedDetection]). A brand named bare
     * (DHL) is its one network the number fits, and none where it fits several. A word that names no carrier the number
     * fits tells nothing: the one its check digit or a narrower shape backs is taken, or the only one it fits. Unknown
     * otherwise, never the first of several: the checks then find it.
     */
    fun carrierOf(number: String, named: String?): CarrierId {
        val carriers = named?.let(::namedCarriers).orEmpty()
        val read = namedDetection(number, carriers, inText = false)
        if (read.confidence == CarrierMatch.Confidence.High) return read.carrier
        if (read.candidates.any { it in carriers }) return CarrierId.Unknown
        return detect(number).preferred.singleOrNull() ?: read.candidates.singleOrNull() ?: CarrierId.Unknown
    }

    /** The carriers among [carriers] that give a number of this shape only beside their name (`namedOnlyCarriers`). */
    private fun namedOnlyCarriers(raw: String, carriers: List<CarrierId>): List<CarrierId> {
        val number = normalize(raw)
        val printed = PlainText.number(raw).trimmingWhitespacesAndNewlines().uppercase()
        return carriers.filter { carrier ->
            definitions[carrier]?.namedOnlyRules.orEmpty().any { rule ->
                matches(number, rule.pattern) &&
                    (rule.rawPattern?.let { matches(printed, it) } ?: true) &&
                    (rule.checksum?.let { checksumPasses(it, number) == true } ?: true)
            }
        }
    }

    /** Each catalog name's key and the carriers it names, as the shared engine builds them (`CARRIERS_BY_NAME`). */
    private fun carriersByName(): Map<String, Set<CarrierId>> {
        val memo = memos
        memo.carriersByName?.let { return it }
        val named = HashMap<String, MutableSet<CarrierId>>()
        for ((carrier, definition) in definitions) {
            if (carrier == CarrierId.Unknown) continue
            for (name in listOf(definition.displayName) + definition.aliases.orEmpty()) named.getOrPut(nameKey(name)) { mutableSetOf() } += carrier
        }
        memo.carriersByName = named
        return named
    }

    /**
     * The one carrier a name stands for (the shared engine's `carrierIdFromName`). Followed by a country, "Chronopost
     * France", "GLS (FR)", it is the carrier the rest names, or the brand's one network there, when that keeps the
     * country's clock or is based there.
     */
    private fun carrierIdFromName(name: String): CarrierId? {
        catalogCarrier(nameKey(name))?.let { return it }
        val names = carrierNames ?: return null
        val (rest, country) = countryQualified(name) ?: return null
        val base = nameKey(rest)
        val network = names.brands.keys.firstOrNull { base == it || base == "${it}group" }
            ?.let { names.brandNetworks[it]?.get(country) }?.let(::CarrierId)
        val carrier = catalogCarrier(base) ?: network ?: return null
        val zone = names.countryZones[country] ?: return null
        val definition = definitions[carrier] ?: return null
        return carrier.takeIf { definition.timezone == zone || definition.countries?.firstOrNull() == country }
    }

    /** The carrier a name's key stands for on its own: none for a brand of several networks, else its other name's or the one catalog name's. */
    private fun catalogCarrier(key: String): CarrierId? {
        val names = carrierNames ?: return null
        if (key in names.ambiguous) return null
        names.aliases[key]?.let { return CarrierId(it) }
        return carriersByName()[key]?.singleOrNull()
    }

    /**
     * "Chronopost France", "Royal Mail (UK)": the name before its last one to three words when those name a country, by
     * its English name or its code, and that country (the shared engine's `countryQualified`).
     */
    private fun countryQualified(name: String): Pair<String, String>? {
        val names = carrierNames ?: return null
        val words = name.replace(nameSeparators, " ").split(' ').filter { it.isNotEmpty() }
        for (size in minOf(3, words.size - 1) downTo 1) {
            val tail = words.takeLast(size).joinToString(" ")
            val country = names.countries[nameKey(tail)] ?: names.regions[tail]?.takeIf { tail.length == 2 && tail.all { it in 'A'..'Z' } }
            if (country != null) return words.dropLast(size).joinToString(" ") to country
        }
        return null
    }

    /** The networks of a brand named bare or as a group, "DPD", "GLS Group" (the shared engine's `brandCarrierIds`). */
    private fun brandCarrierIds(name: String): List<CarrierId> {
        val key = nameKey(name)
        val brands = carrierNames?.brands ?: return emptyList()
        return brands.entries.firstOrNull { key == it.key || key == "${it.key}group" }?.value?.map(::CarrierId) ?: emptyList()
    }

    /**
     * Whether the catalog knows a name: a carrier's, a brand's or one of its networks', or one of those followed by a
     * country (the shared engine's `isKnownCarrierName`).
     */
    private fun isKnownCarrierName(name: String): Boolean {
        val names = carrierNames ?: return false
        return listOfNotNull(nameKey(name), countryQualified(name)?.let { nameKey(it.first) }).any { key ->
            key in carriersByName() || key in names.aliases || key in names.ambiguous || names.brands.keys.any { key.startsWith(it) }
        }
    }

    /** The carriers a name stands for: its own carrier, and every network of a brand named bare ("DPD", "GLS"). */
    private fun namedCarriers(name: String): List<CarrierId> = (listOfNotNull(carrierIdFromName(name)) + brandCarrierIds(name)).distinct()

    /** The carriers the words that end a text name, the most words that name any first: "DHL Express" before "DHL". */
    private fun carriersNamedLast(text: String): List<CarrierId> {
        val words = capture(text, wordsBeforePattern)?.split(' ', '\t')?.filter { it.isNotEmpty() } ?: return emptyList()
        for (count in words.size downTo 1) {
            val carriers = namedCarriers(words.takeLast(count).joinToString(" "))
            if (carriers.isNotEmpty()) return carriers
        }
        return emptyList()
    }

    /** The carriers the words that start a text name, the most words that name any first: "Royal Mail" before "Royal". */
    private fun carriersNamedFirst(words: List<String>): List<CarrierId> {
        for (count in words.size downTo 1) {
            val carriers = namedCarriers(words.take(count).joinToString(" "))
            if (carriers.isNotEmpty()) return carriers
        }
        return emptyList()
    }

    /** The carriers a joining word names right after a number: DHL in " from DHL and on its way" (`carriersNamedAfter`). */
    private fun carriersNamedAfter(text: String): List<CarrierId> =
        carriersNamedFirst(capture(text, namedAfterPattern, caseInsensitive = true)?.split(' ', '\t')?.filter { it.isNotEmpty() }.orEmpty())

    /**
     * Whether a number's shape fits one of the carriers a name stands for, by its rules or by a shape it gives only
     * beside its name (`fitsNamedCarrier`).
     */
    private fun fitsNamedCarrier(number: String, carriers: List<CarrierId>): Boolean {
        val detected = detect(number, inText = true)
        return (listOf(detected.carrier) + detected.candidates).any { it in carriers } ||
            namedOnlyCarriers(number, carriers).isNotEmpty()
    }

    /** What detection makes of a number beside the carriers a name stands for; null when its shape fits none of them. */
    private fun numberOfNamed(number: String, carriers: List<CarrierId>): TrackingInputMatch? =
        if (carriers.isNotEmpty() && !matches(number, wholePhonePattern) && fitsNamedCarrier(number, carriers) && validInText(number)) {
            namedDetection(number, carriers)
        } else {
            null
        }

    /**
     * The number of an entry that is a carrier's name and that number and holds no number whole, read only when the
     * number's shape fits a carrier the name stands for, as the shared engine reads it (`numberBesideName`):
     * "01234567890128DPD" reads as DPD's 01234567890128.
     */
    private fun numberBesideName(input: String): TrackingInputMatch? {
        if (detect(input).confidence != CarrierMatch.Confidence.None) return null
        return listOf(nameThenNumberPattern, numberThenNamePattern).firstNotNullOfOrNull { pattern ->
            namedMatch(input, pattern, 0, listOf("number", "gluedNumber", "name", "glued"), caseInsensitive = true)?.let { match ->
                numberOfNamed(match["number"] ?: match["gluedNumber"]!!, namedCarriers(match["name"] ?: match["glued"]!!))
            }
        }
    }

    /**
     * A number after a carrier's name used as its label, before a colon or alone on the line above it, read only when the
     * number's shape fits a carrier the name stands for, as the shared engine reads it (`namedNumberInText`).
     */
    private fun namedNumberInText(raw: String): LabelledNumber? {
        var from = 0
        while (true) {
            val match = namedMatch(raw, namedNumberPattern, from, listOf("name", "alone", "number"), caseInsensitive = true) ?: return null
            from = match.start + 1
            val number = match["number"] ?: return null
            val carriers = namedCarriers(match["name"] ?: match["alone"] ?: return null)
            if (carriers.isEmpty() || matches(number, wholePhonePattern)) continue
            if (!fitsNamedCarrier(number, carriers)) continue
            if (matches(raw.substring(match.end), alternativeNumberPattern, caseInsensitive = true)) return null
            return if (validInText(number)) LabelledNumber(number, carriers) else null
        }
    }

    /**
     * A number ending a line that starts with a carrier's name, whatever words stand between, read only when the number's
     * shape fits a carrier the name stands for, as the shared engine reads it (`namedLineNumberInText`).
     */
    private fun namedLineNumberInText(raw: String): LabelledNumber? {
        var from = 0
        while (true) {
            val match = namedMatch(raw, namedLinePattern, from, listOf("head", "between", "number"), caseInsensitive = true) ?: return null
            from = match.start + 1
            val head = match["head"] ?: return null
            val number = match["number"] ?: return null
            val carriers = carriersNamedFirst(head.split(' ', '\t').filter { it.isNotEmpty() })
            if (carriers.isEmpty() || matches(number, wholePhonePattern) ||
                matches("$head ${match["between"] ?: ""}", notTrackingWordsPattern, caseInsensitive = true)
            ) continue
            if (!fitsNamedCarrier(number, carriers)) continue
            return if (validInText(number)) LabelledNumber(number, carriers) else null
        }
    }

    /**
     * The number a tracking label introduces, as the shared engine reads it (`labelledNumberInText`), or null when
     * none does or the first label that introduces a token decides the text holds none. A label that offers two
     * numbers names neither, and a date, a phone number or a host name is no number, though a later label may still
     * introduce one. A number printed in groups is read whole when a carrier claims it, or when its groups are short
     * and make eight characters or more: "0034 0434 1234 5678".
     */
    private fun labelledNumberInText(raw: String): LabelledNumber? {
        val none = LabelledNumber("", emptyList())
        var from = 0
        while (true) {
            val match = namedMatch(raw, labelledNumberPattern, from, listOf("wide", "carrier", "bracketed", "number"), caseInsensitive = true) ?: return null
            from = maxOf(match.end, match.start + 1)
            val number = match["number"] ?: return null
            // Words the catalog names no carrier by are the message's ("Suivi de votre colis :", "Suivi Commande :"): the
            // search goes on from the label's next character.
            val carrier = match["carrier"]
            val bracketed = match["bracketed"]?.takeUnless { matches(it, bracketedLabelPattern, caseInsensitive = true) }
            if (listOfNotNull(carrier, bracketed).any { !isKnownCarrierName(it) }) {
                from = match.start + 1
                continue
            }
            // Each later group holds a digit, but for the two capitals that close an S10 code: "RR 123 456 789 FR".
            val printed = number.splitOnWhitespace()
            val groups = mutableListOf(printed[0])
            for (group in printed.drop(1)) {
                val digits = matches(group, "[0-9]")
                if (!digits && !matches(group, "^[A-Z]{2}$")) break
                groups += group
                if (!digits) break
            }
            val start = match.end - number.length
            // A number sign after a wide label is an order's: "Tracking information #1234567899".
            val wide = match["wide"]
            if (wide != null && ('#' in raw.substring(match.start, start) || !followsWideLabel(wide, raw.substring(start)))) {
                from = match.start + 1
                continue
            }
            if (matches(raw.substring(start + groups.joinToString(" ").length), alternativeNumberPattern, caseInsensitive = true)) {
                return none
            }
            // A sentence can end right after its number.
            val joins = groups.indices.map { count -> foundationReplacing(groups.take(count + 1).joinToString(""), "[.-]+$", "") }
            val claimed = joins.drop(1).asReversed().firstOrNull { detect(it).confidence == CarrierMatch.Confidence.High }
            // A host name is no number, as a link's click domain puts one after its tracking word, nor is a page's name
            // at a link's end ("/help/track-your-parcel-2"), and a later label may still introduce one.
            if (claimed == null && (readsAsHostName(joins[0]) || matches(joins[0], pageNamePattern))) continue
            // A date printed in groups or with slashes, which end the token, or a year a month and day follow is no
            // number either: "2026/11/12发货", "2026年11月".
            val after = raw.substring(start)
            val datePrefix = capture(after, "^([0-9]{4}([./-])[0-9]{1,2}\\2[0-9]{1,2})(?![0-9])") ?: ""
            if (claimed == null && (isDateToken(groups.joinToString(".")) || isDateToken(capture(after, "^(\\S*)") ?: "") ||
                    isDateToken(datePrefix) || matches(after, "^[0-9]{4}\\s*年"))
            ) continue
            // A phone number in the French and Belgian layout, a 0 and two-digit groups printed apart, is no
            // tracking number either.
            if (claimed == null && matches(foundationReplacing(groups.joinToString(" "), "[.-]+$", ""), "^0[0-9](?:[ .-][0-9]{2}){4}$")) continue
            val grouped = joins.last().takeIf { groups.size > 1 && groups.all { group -> group.length <= 6 } && it.length >= 8 }
            val candidate = claimed ?: grouped ?: joins[0]
            if (candidate.length < 4 || isDateToken(candidate) || !validInText(candidate)) return none
            // The label's carrier, between it and the number, or else the words on its line before it: "DPD tracking
            // number:", or the carrier a joining word names after the number.
            val lineStart = raw.lastIndexOf('\n', match.start - 1) + 1
            val name = carrier ?: bracketed
            val before = if (name != null) namedCarriers(name) else carriersNamedLast(raw.substring(lineStart, match.start))
            return LabelledNumber(candidate, before.ifEmpty { carriersNamedAfter(raw.substring(start + groups.joinToString(" ").length)) })
        }
    }

    /**
     * Whether the text from a wide label's number on (`labelledNumberPattern`) starts with one a parcel can have, as the
     * shared engine tells it (`followsWideLabel`): ten digits or more in one run that no letter, further group or
     * decimal continues, in some carrier's shape and no phone number, and after "Identcode" one with DHL's check digit.
     */
    private fun followsWideLabel(label: String, after: String): Boolean {
        val digits = capture(after, "^([0-9]{10,40})(?![\\p{L}0-9]|[.,/-][0-9]|[ \\t]+[0-9])") ?: return false
        if (matches(digits, phoneDigitsPattern)) return false
        return if (label.equals("identcode", ignoreCase = true)) isValidDhlIdentcode(digits)
        else detect(digits, inText = true).confidence != CarrierMatch.Confidence.None
    }

    /** A short entry's number, the words typed after it and the carriers those name. */
    private class NumberAndWords(val number: String, val words: String = "", val carriers: List<CarrierId> = emptyList())

    /**
     * An entry's number and the words typed after it, as the shared engine parts them (`numberAndWords`):
     * "384756102938 from DHL", "… on its way", "… and more". Groups of letters alone can close a number, as Royal Mail's
     * "32-000 000 0000-000 ABC DEF" does, so words are no part of it only when they name a carrier after a word that
     * joins the two, or are in small letters where the number has none. Those that fit a carrier's shape with the
     * number, and are not said of one, stay.
     */
    private fun numberAndWords(entry: String): NumberAndWords {
        val number = capture(entry, postalGroupsPattern) ?: capture(entry, upToLastDigitPattern) ?: return NumberAndWords(entry)
        val words = entry.substring(number.length)
        if (matches(words, wordsAfterPattern) && valid(number)) {
            val carriers = carriersNamedAfter(words)
            if (carriers.isNotEmpty() || (matches(words, "\\p{Ll}") && !matches(number, "\\p{Ll}") &&
                    (matches(words, saidOfNumberPattern) || detect(entry).confidence == CarrierMatch.Confidence.None))
            ) return NumberAndWords(number, words, carriers)
        }
        return NumberAndWords(entry)
    }

    /**
     * The numbers of an entry that white space parts, when it holds several or a date or a phone's number beside one, or
     * null when it can be one number in groups, as the shared engine parts them (`numbersApart`). Those are short: two of
     * ten characters or more are two numbers. Two of eight, or one of ten beside other digits, are parted only where no
     * carrier's shape fits them together. A day printed with no separator is a date before one of ten characters or more
     * ("20261112 1234567899"), and after it by the same rule: SEUR's twenty-one digits end with one.
     */
    private fun numbersApart(entry: String): List<String>? {
        val groups = entry.splitOnWhitespace().filter { matches(it, "[0-9]") }
        if (groups.size < 2) return null
        val confidence = detect(entry).confidence
        if (confidence == CarrierMatch.Confidence.High) return null
        fun isLong(group: String) = matches(group, "^[A-Za-z0-9]{10,}$")
        fun isDay(index: Int): Boolean = isCompactDate(groups[index]) &&
            if (confidence == CarrierMatch.Confidence.None) {
                groups.any { isLong(it) && detect(it).confidence != CarrierMatch.Confidence.None }
            } else {
                groups.getOrNull(index + 1)?.let { isLong(it) && isDayBeforeNumber(groups[index], it) } == true
            }
        val undated = groups.filterIndexed { index, group -> !isDateToken(group) && !isDay(index) }
        if (undated.isNotEmpty() && undated.size < groups.size) {
            val rest = undated.joinToString(" ")
            return numbersApart(rest) ?: listOf(rest)
        }
        val whole = groups.filter { normalize(it).length >= 8 && valid(it) }
        val long = whole.filter(::isLong)
        val fitsNone = confidence == CarrierMatch.Confidence.None
        if (long.size > 1 || (whole.size > 1 && fitsNone)) return whole
        return long.takeIf { it.isNotEmpty() && fitsNone && detect(it.first()).confidence != CarrierMatch.Confidence.None }
    }

    /**
     * The number a short entry holds whole, groups a label prints apart included, as in
     * "1Z 999 AA1 01 2345 6784", as the shared engine reads it (`numberEnteredWhole`). A word offering a
     * second number leaves it unread, and a label word before the digits is no part of it, unless a carrier
     * confidently claims the two together. Nor is any other word: a sentence holds no number whole, nor does a bank
     * account, and short words after the number are left out, "384756102938 from DHL" naming DHL where the number's shape fits.
     */
    private fun numberEnteredWhole(entered: String): TrackingInputMatch? {
        // A carrier has to know the number without its punctuation: "(75 cm)," stays what it was.
        val bare = withoutEdgePunctuation(entered)
        val input = if (bare != entered && detect(bare).confidence == CarrierMatch.Confidence.None) entered else bare
        if (input.contains("://") || readsAsHostName(input) || matches(input, LABELLED_ACCOUNT, caseInsensitive = true)) return null
        val alternatives = mutableListOf("")
        for (word in input.splitOnWhitespace()) {
            if (word.lowercase() in alternativeWords) {
                alternatives += ""
            } else {
                alternatives[alternatives.size - 1] += word
            }
        }
        if (alternatives.count { matches(it, "[0-9]") } > 1) return null
        val parts = numberAndWords(input)
        val claimed = parts.words.isEmpty() && detect(input).confidence == CarrierMatch.Confidence.High
        val entry = capture(input, entryLabelPattern, caseInsensitive = true)
        // A label of an order's or a phone's number names no tracking number, and a date after a label is no number.
        if (entry != null && !claimed && !matches(input.dropLast(entry.length), otherNumberPattern, caseInsensitive = true)) {
            val labelled = numberAndWords(entry)
            if (isDateToken(foundationReplacing(labelled.number, "\\s+", "."))) return null
            numbersApart(labelled.number)?.let { apart ->
                return apart.singleOrNull()?.let { makeMatch(it, TrackingInputMatch.Source.Text) }
            }
            if (valid(labelled.number) && !holdsWord(entry) && !readsAsHostName(labelled.number)) {
                return numberBesideName(entry) ?: numberOfNamed(labelled.number, labelled.carriers)
                    ?: makeMatch(labelled.number, TrackingInputMatch.Source.Text)
            }
        }
        // A tracking word pasted onto a number a carrier confidently claims, before or after it, its space lost: "SuiviJRT…MM".
        if (!claimed) {
            capture(input, gluedTrackingWordPattern, caseInsensitive = true)?.let { glued ->
                if (valid(glued) && detect(glued).confidence == CarrierMatch.Confidence.High) return makeMatch(glued, TrackingInputMatch.Source.Text)
            }
            capture(input, trailingTrackingWordPattern, caseInsensitive = true)?.let { number ->
                if (valid(number) && detect(number).confidence == CarrierMatch.Confidence.High) return makeMatch(number, TrackingInputMatch.Source.Text)
            }
        }
        // A carrier's name vouches for the number before it, whatever the words' length.
        val whole = if (parts.carriers.isEmpty()) input else parts.number
        if (!valid(whole) || (!claimed && holdsWord(whole))) return null
        numbersApart(whole)?.let { apart ->
            return apart.singleOrNull()?.let { makeMatch(it, TrackingInputMatch.Source.Text) }
        }
        return numberOfNamed(parts.number, parts.carriers)
            ?: makeMatch(parts.number, if (parts.words.isEmpty()) TrackingInputMatch.Source.Number else TrackingInputMatch.Source.Text)
    }

    /**
     * A number in prose whose shape fits a carrier without proving one: "Track it with DHL: 1234567899". The
     * parser leaves these alone, since a phone number can look the same; Add takes one when the text holds no
     * other candidate, or when only one stands on a line that speaks of tracking, and the carriers are then
     * asked. A candidate holds a digit: some shapes also fit a word, and a word in a message is not a number. Nor is
     * one after a tax or an order's label, or inside a bank account's IBAN, as [numbers] reads them.
     */
    private fun uncertainNumber(text: String): TrackingInputMatch? {
        val candidates = LinkedHashMap<String, Pair<String, Boolean>>()
        for (line in text.split("\n")) {
            val prose = withoutOrders(lineWords(line))
            val introduced = numberWords?.let { matches(prose, it, caseInsensitive = true) } ?: false
            for (shape in candidatePatterns) {
                for (hit in hits(prose, shape.pattern, shape.caseInsensitive)) {
                    val number = hit.text.trimmingWhitespacesAndNewlines()
                    if (!matches(number, "[0-9]") || matches(number, OPENING_DATE) || followsOtherLabel(prose, hit.start)) continue
                    if (detect(number, inText = true).confidence != CarrierMatch.Confidence.Low) continue
                    val normalized = normalize(number)
                    candidates[normalized] = number to (introduced || candidates[normalized]?.second == true)
                }
            }
        }
        val introduced = candidates.values.filter { it.second }
        val picked = when {
            candidates.size == 1 -> candidates.values.first()
            introduced.size == 1 -> introduced.first()
            else -> return null
        }
        return makeMatch(picked.first, TrackingInputMatch.Source.Text)
    }

    /** The followed carrier's pages first, and then the named delivering carrier's, for its own number. */
    fun trackingLinks(parcel: Parcel, language: AppLanguage): List<ParcelTrackingLink> {
        val links = followedTrackingLinks(parcel, language)
        val named = parcel.namedDelivery ?: return links
        val number = named.number ?: return links
        val delivery = parcel.copy(carrier = named.carrier, trackingNumber = number, trackingUrl = null, carrierData = null)
        // The parcel is not followed there yet.
        return links + followedTrackingLinks(delivery, language).filter { it.carrier == named.carrier }
            .map { it.copy(role = ParcelTrackingLink.Role.Waiting) }
    }

    /** Where a link that hides the number leads: the carrier's page for typing one in, or nowhere. */
    fun searchLink(parcel: Parcel, language: AppLanguage): ParcelTrackingLink? {
        val carrier = parcel.activeTrackingCarrier
        val definition = info(carrier, language)
        val raw = definition.trackingSearchUrl ?: return null
        val url = localizedUrl(raw, carrier, language) ?: return null
        return ParcelTrackingLink(carrier, definition.trackingSiteName ?: definition.displayName, url, ParcelTrackingLink.Role.Active)
    }

    /** Where to ask about a parcel that stopped moving: the help page of the carrier that has it, else of the one it is
     * filed under. None when neither has a page of its own. */
    fun helpLink(parcel: Parcel, language: AppLanguage): ParcelTrackingLink? {
        for (carrier in listOf(parcel.activeTrackingCarrier, parcel.displayedCarrier)) {
            val definition = info(carrier, language)
            val raw = definition.helpUrl ?: continue
            val url = localizedUrl(raw, carrier, language) ?: continue
            return ParcelTrackingLink(carrier, definition.displayName, url, ParcelTrackingLink.Role.Active)
        }
        return null
    }

    /**
     * Where a reader can claim or complain about a parcel shown delivered that never came: the page the carrier that has
     * it, else the one it is filed under, cites for it ([carrierPages]). None when neither has one or the site serves no
     * pages ([guidePages]).
     */
    fun claimLink(parcel: Parcel, language: AppLanguage): ParcelTrackingLink? {
        if (!guidePages) return null
        for (carrier in listOf(parcel.activeTrackingCarrier, parcel.displayedCarrier)) {
            val raw = carrierPages[carrier.rawValue]?.claim ?: continue
            val url = runCatching { URI(raw) }.getOrNull() ?: continue
            if (url.scheme != "https" || url.host.isNullOrEmpty()) continue
            return ParcelTrackingLink(carrier, info(carrier, language).displayName, raw, ParcelTrackingLink.Role.Active)
        }
        return null
    }

    /**
     * Whether the catalog gives the carrier a page to send a reader to: its tracking page, its page for typing a number
     * in, or its help page (`carrierHasWebsite`). Without one, no message tells the reader to check the carrier's website.
     */
    fun hasWebsite(carrier: CarrierId): Boolean =
        info(carrier).let { it.trackingUrlTemplate != null || it.trackingSearchUrl != null || it.helpUrl != null }

    /** The carrier's own help page, in the reader's language. None when it has no page of its own. */
    fun helpUrl(carrier: CarrierId, language: AppLanguage): String? =
        info(carrier, language).helpUrl?.let { localizedUrl(it, carrier, language) }

    /** Whether the carrier that has the parcel leaves out its journey in the destination country. */
    fun hidesDestinationLeg(parcel: Parcel): Boolean {
        val pattern = info(parcel.activeTrackingCarrier).hidesDestinationLeg ?: return false
        val number = normalize(parcel.carrierData?.activeTrackingNumber?.nonEmpty ?: parcel.trackingNumber)
        return number.isNotEmpty() && foundationMatches(number, pattern)
    }

    private fun followedTrackingLinks(parcel: Parcel, language: AppLanguage): List<ParcelTrackingLink> {
        if (requiresAmazonAccount(parcel.carrier, parcel.trackingNumber)) {
            return listOf(
                ParcelTrackingLink(
                    carrier = CarrierId.AmazonLogistics,
                    name = info(CarrierId.AmazonLogistics, language).displayName,
                    url = amazonOrdersUrl(parcel.trackingNumber, parcel.carrierData?.destinationCountry),
                    role = ParcelTrackingLink.Role.Active,
                ),
            )
        }
        val links = carrierTrackingLinks(parcel, language)
        val data = parcel.carrierData
        val lookupNumber = if (data?.originalCarrier != null && parcel.trackingSource != null) {
            data.activeTrackingNumber?.nonEmpty ?: parcel.trackingNumber
        } else {
            parcel.trackingNumber
        }
        val number = urlEncode(lookupNumber)
        // A carrier that answered the same check keeps the link, even when its clock sent the result elsewhere.
        val provider = data?.trackingProvider
        if (provider == null || data.carrierAnswered == true) return links
        val raw = when (provider) {
            "17TRACK" -> "https://t.17track.net/en#nums=$number"
            "Ship24" -> "https://www.ship24.com/tracking?p=$number"
            "UPU" -> "https://globaltracktrace.ptc.post/gtt.web/Search.aspx"
            // Public entry point, without guessing a private/session-specific URL.
            "Postal Ninja" -> "https://postal.ninja/en/track"
            else -> return links
        }
        val url = localizedUrl(raw, CarrierId.Unknown, language) ?: return links
        val primary = ParcelTrackingLink(CarrierId.Unknown, provider, url, ParcelTrackingLink.Role.Active)
        return listOf(primary) + links.filter { it.role != ParcelTrackingLink.Role.Active && it.url != url }
    }

    private fun carrierTrackingLinks(parcel: Parcel, language: AppLanguage): List<ParcelTrackingLink> {
        val data = parcel.carrierData
        val originalCarrier = data?.originalCarrier
        val originalNumber = data?.originalTrackingNumber?.nonEmpty
        if (originalCarrier != null && originalNumber != null) {
            var delivery = parcel.copy(
                carrier = parcel.activeTrackingCarrier,
                trackingNumber = data.activeTrackingNumber?.nonEmpty ?: parcel.trackingNumber,
                carrierData = null,
                dpdPostcode = parcel.linkPostcode,
            )
            if (delivery.carrier != parcel.carrier || delivery.trackingNumber != parcel.trackingNumber) {
                delivery = delivery.copy(trackingUrl = null, dpdPostcode = null)
            }
            val original = delivery.copy(
                carrier = originalCarrier, trackingNumber = originalNumber, trackingUrl = data.originalTrackingUrl, dpdPostcode = null,
            )
            val history = trackingLinks(original, language).map { it.copy(role = ParcelTrackingLink.Role.History) }
            return trackingLinks(delivery, language) + history
        }
        if (!supportsSwissPostHandoff(parcel.trackingNumber)) {
            val carrier = parcel.activeTrackingCarrier
            val number = data?.activeTrackingNumber?.nonEmpty ?: parcel.trackingNumber
            val definition = info(carrier, language)
            // Replace obsolete generated links saved by earlier app versions.
            val savedPostNLUrl = parcel.trackingUrl?.let { UrlComponents.parse(it) }
            // `URL.path` drops the slashes that end the path.
            val obsoletePostNLLink = parcel.carrier == CarrierId.SpringGDS &&
                savedPostNLUrl?.host?.lowercase() == "postnl.post" &&
                savedPostNLUrl.path.trimEnd('/').startsWith("/details/")
            val savedUrl = if (requiresAmazonAccount(carrier, number) || carrier == CarrierId.InternationalPost ||
                obsoletePostNLLink || carrier != parcel.carrier || number != parcel.trackingNumber
            ) null else parcel.trackingUrl
            // The postcode is the parcel's carrier's, for the parcel's own number.
            val postcode = if (carrier == parcel.carrier && number == parcel.trackingNumber) parcel.linkPostcode else null
            val raw = savedUrl
                ?: renderTrackingUrl(definition, carrier, number, postcode)
                ?: return emptyList()
            val url = localizedUrl(raw, carrier, language) ?: return emptyList()
            return listOf(
                ParcelTrackingLink(carrier, definition.trackingSiteName ?: definition.displayName, url, ParcelTrackingLink.Role.Active),
            )
        }

        val active = parcel.activeTrackingCarrier
        val ready = parcel.swissPostReady || active == CarrierId.SwissPost
        return listOf(CarrierId.Aliexpress, CarrierId.SwissPost).mapNotNull { carrier ->
            val definition = info(carrier, language)
            val template = definition.trackingUrlTemplate ?: return@mapNotNull null
            val url = localizedUrl(template.replace("{trackingNumber}", urlEncode(parcel.trackingNumber)), carrier, language)
                ?: return@mapNotNull null
            val role = when {
                carrier == active -> ParcelTrackingLink.Role.Active
                carrier == CarrierId.SwissPost && !ready -> ParcelTrackingLink.Role.Waiting
                else -> ParcelTrackingLink.Role.History
            }
            ParcelTrackingLink(carrier, definition.trackingSiteName ?: definition.displayName, url, role)
        }.sortedBy { if (it.role == ParcelTrackingLink.Role.Active) 0 else 1 }
    }

    /**
     * The first candidate in the text that one carrier claims with certainty, as the scraper's parser reads it
     * (`recognizedNumberInScan`). A candidate holds a digit: some shapes also fit a word, and a word of a message or a
     * link is no number. A tax number is skipped where its label stands (`followsTaxLabel`), and so is Amazon's shape
     * that a hyphen and a digit continue, as a firm's own number in an email's footer: "DE0123456789-1". Read out of a
     * link, a run mixing letter cases is a piece of a longer token, as a shop's click-tracking links hold: it is set
     * aside, and a later reading of the same text skips it too.
     */
    private fun recognizedNumber(text: String, link: Boolean = false, setAside: MutableSet<String>, aside: Boolean = false): String? {
        val whole = text.trimmingWhitespacesAndNewlines()
        for (shape in candidatePatterns) {
            for (hit in hits(text, shape.pattern, shape.caseInsensitive)) {
                val candidate = hit.text
                // A number typed alone is read whole, digits or not.
                if (!matches(candidate, "[0-9]") && candidate.trimmingWhitespacesAndNewlines() != whole) continue
                val number = candidate.trimmingWhitespaces()
                val start = hit.start + candidate.indexOf(number)
                if (followsTaxLabel(text, start)) continue
                val end = start + number.length
                if (text.getOrNull(end) == '-' && text.getOrNull(end + 1) in '0'..'9' && isAmazonTrackingNumber(number)) continue
                val key = number.uppercase()
                if (key in setAside) continue
                if (aside || (link && number.any { it in 'a'..'z' } && number.any { it in 'A'..'Z' })) {
                    setAside += key
                    continue
                }
                if (detect(candidate).confidence == CarrierMatch.Confidence.High) return number
            }
        }
        return null
    }

    /** The rule's link covers the host of the carrier's own tracking page. */
    private fun coversTrackingPage(rule: CarrierDefinition.LinkRule, carrier: CarrierId): Boolean {
        val template = definitions[carrier]?.trackingUrlTemplate ?: return false
        val host = UrlComponents.parse(template.replace("{trackingNumber}", ""))?.host?.lowercase() ?: return false
        return rule.domains.any { host == it || host.endsWith(".$it") }
    }

    private fun makeMatch(number: String, source: TrackingInputMatch.Source): TrackingInputMatch {
        val result = detect(number, inText = source == TrackingInputMatch.Source.Text)
        return TrackingInputMatch(
            trackingNumber = number,
            carrier = result.carrier,
            confidence = result.confidence,
            candidates = result.candidates,
            trackingUrl = null,
            source = source,
        )
    }

    /** The carrier's page in the reader's language where its site has it, by the catalog's `pageLanguages`; a language the
     * site lacks opens its English page if it has one. The rule of the shared engine's `localizedCarrierUrl`. */
    private fun localizedUrl(raw: String, carrier: CarrierId, language: AppLanguage): String? {
        val components = UrlComponents.parse(raw) ?: return null
        val catalogLanguage = language.catalogLanguage
        if (carrier == CarrierId.SwissPost) {
            val siteLanguage = if (catalogLanguage in listOf(AppLanguage.En, AppLanguage.De, AppLanguage.Fr, AppLanguage.It)) catalogLanguage else AppLanguage.En
            components.queryItems = (components.queryItems ?: emptyList()).filter { it.name != "lang" } +
                UrlComponents.QueryItem("lang", siteLanguage.rawValue)
        } else if (components.host == "t.17track.net") {
            components.path = foundationReplacing(components.path, "^/[a-z]{2}(?=/|$)", "/${catalogLanguage.rawValue}")
        } else {
            val link = definitions[carrier]?.pageLanguages.orEmpty().fold(raw) { link, parts ->
                val written = parts.values.firstOrNull { it in link }
                val wanted = parts[catalogLanguage.rawValue] ?: parts["en"]
                if (written != null && wanted != null) link.replaceFirst(written, wanted) else link
            }
            return UrlComponents.parse(link)?.url
        }
        return components.url
    }

    /** A postal number (2 letters, 9 digits, 2 letters) whose check digit doesn't add up, as the front door
     * reads it (`checkDigitTrouble` in src/peek/lookup/reading.ts). A letter standing where a digit belongs has
     * one likely correction; a wrong digit has many, each as likely as the next, so none is offered. Carriers
     * that reuse the shape without the check digit exist, so this is a question, never a refusal. */
    fun checkDigitTrouble(number: String): CheckDigitTrouble? {
        val value = normalize(number)
        if (!matches(value, "^[A-Z0-9]{13}$") || isValidS10(value) || detect(value).confidence == CarrierMatch.Confidence.High) {
            return null
        }
        val postal = StringBuilder()
        for ((index, character) in value.withIndex()) {
            val digit = character in '0'..'9'
            val read = if (index in 2..10) {
                if (digit) character.toString() else digitForLetter[character.toString()]
            } else {
                if (digit) letterForDigit[character.toString()] else character.toString()
            }
            postal.append(read ?: return null)
        }
        if (postal.toString() == value) return CheckDigitTrouble(suggestion = null)
        return if (isValidS10(postal.toString())) CheckDigitTrouble(suggestion = postal.toString()) else null
    }

    /** A number entered whole or carried by a carrier's link. Without a digit it must be six to ten unbroken
     * letters that a carrier's detection rule claims, as GLS issues six-letter Track IDs: a word no carrier
     * uses is not a number. */
    private fun valid(raw: String): Boolean {
        val value = normalize(raw)
        if (!shaped(value)) return false
        if (matches(value, "\\d")) return true
        return matches(raw.trimmingWhitespacesAndNewlines(), "^[A-Za-z]{6,10}$") &&
            detect(value).confidence != CarrierMatch.Confidence.None
    }

    private fun saveCache(carriers: Map<String, CarrierDefinition>, etag: String?, guidePages: Boolean, carrierPages: Map<String, CarrierSitePage>) {
        val cacheFile = cacheFile ?: return
        try {
            val record = buildMap<String, JsonElement> {
                etag?.let { put("etag", JsonPrimitive(it)) }
                val pages = JsonObject(carrierPages.mapValues { ApiJson.encodeToJsonElement(CarrierSitePage.serializer(), it.value) })
                put("contract", JsonObject(mapOf("guidePages" to JsonPrimitive(guidePages), "carrierPages" to pages, "x-carriers" to encodeCarriers(carriers))))
            }
            val directory = cacheFile.absoluteFile.parentFile
            directory.mkdirs()
            val temporary = File.createTempFile(".${cacheFile.name}", ".tmp", directory)
            try {
                temporary.writeText(JsonObject(record).toString())
                Files.move(temporary.toPath(), cacheFile.toPath(), StandardCopyOption.REPLACE_EXISTING, StandardCopyOption.ATOMIC_MOVE)
            } finally {
                temporary.delete()
            }
        } catch (_: Exception) {
            // The catalog in memory is current; the next launch reads the bundled one or an older cache.
        }
    }

    /** Swift's `(shop:, pattern:)`. */
    data class OrderNumber(val shop: OrderShop, val pattern: String)

    /** Swift's `(shop:, pattern:)` for an order number as a lookup stores it. */
    data class StoredOrderNumber(val shop: String, val pattern: String)

    /** Swift's `(pattern:, caseInsensitive:)`. */
    data class CandidatePattern(val pattern: String, val caseInsensitive: Boolean)

    /** How the front door reads a text (`shared/reading.json`), with the shapes of a number in a text that
     * the shared engine tries, in its order. */
    @Serializable
    private class ReadingRules(
        val shops: List<Shop>,
        val storedOrders: List<StoredOrder>,
        val sheinPackage: Pattern? = null,
        val orderReference: OrderReference? = null,
        val unansweredOrders: List<UnansweredOrder> = emptyList(),
        val numberWords: String,
        val lookalikes: Lookalikes,
        val candidates: List<Shape>,
        val carrierNames: CarrierNames? = null,
        val linkCarriers: List<String> = emptyList(),
        val detectionCarriers: List<String> = emptyList(),
    ) {
        @Serializable
        class Shop(val shop: OrderShop, val pattern: String)

        @Serializable
        class StoredOrder(val shop: String, val pattern: String)

        @Serializable
        class Pattern(val pattern: String)

        /** A shop's order reference: `pattern`, unless its last digit is the check digit `unlessCheckDigit` names. */
        @Serializable
        class OrderReference(val pattern: String, val unlessCheckDigit: String? = null)

        /** A shop's order number, or one no shop is named for, that only a parcel's own note tells. */
        @Serializable
        class UnansweredOrder(val shop: String? = null, val pattern: String, val unlessCheckDigit: String? = null)

        @Serializable
        class Shape(val source: String, val flags: String)

        @Serializable
        class Lookalikes(val digitForLetter: Map<String, String>, val letterForDigit: Map<String, String>)

        /** Each brand's networks, the names that stand for no one carrier, and the names whose carrier the catalog's
         * names alone don't give, as the shared engine reads them; each brand's one network in a country; the country
         * each English name, short form and two-capital code stands for; and the clock of each country that keeps one. */
        @Serializable
        class CarrierNames(
            val brands: Map<String, List<String>>,
            val ambiguous: Set<String>,
            val aliases: Map<String, String>,
            val brandNetworks: Map<String, Map<String, String>> = emptyMap(),
            val countries: Map<String, String> = emptyMap(),
            val regions: Map<String, String> = emptyMap(),
            val countryZones: Map<String, String> = emptyMap(),
        )
    }

    companion object {
        private const val MEMO_LIMIT = 4_096

        /** How deep carried addresses are read: a redirect's own, and one that address carries in turn. */
        private const val MOST_CARRIED_HOPS = 2

        /**
         * The address Amazon SES writes, escaped, into a click link's own path, `…awstrack.me/L0/<address>/1/…` or
         * `/CL0/…` on the sender's own host, as Intelcom's, bpost's and Evri's emails link: still escaped, as the path
         * prints it (the scraper's `pathCarriedAddress`).
         */
        internal fun pathCarriedAddress(path: String): String? =
            capture(path, "^/C?L0/(https?(?::|%3A)%2F%2F[^/]+)/", caseInsensitive = true)

        /**
         * Query names that hold a parcel's number whatever else the link carries, as on parcelLab's
         * `/vote-mail/up?courier=…&tno=<number>&redirect=<shop page>`. A mailing tool's own id stands after
         * `tracking_id` (the scraper's `NUMBER_PARAM`).
         */
        private const val NUMBER_PARAM = "^(?:tno|track(?:ing)?[_-]?(?:no|nr|num|numbers?|codes?))$"

        /**
         * The most distinct links one paste reads, in the order written, those with a scheme first (`MOST_PASTED_URLS`).
         * An email prints a few dozen; the rest of a longer list is still read as text.
         */
        private const val MOST_PASTED_LINKS = 200

        /** A detection pattern that is a bare run of digits, perhaps behind lookaheads that only rule out some
         * prefixes, as FedEx's fifteen digits rule out 8880: only its check digit points to its carrier. */
        private const val BARE_DIGITS_RULE = """^\^(?:\(\?![^()]*\))*(?:\\d|\[0-9\])\{\d+\}\$$"""

        /**
         * What an optional postcode gives, by the adapter that asks for it; DPD's line when it only shows more.
         * GLS's own tracker and Asendia's show no scans without it, the others no parcel at all, or PostNL none
         * sent within the Netherlands; DHL needs it only for a number several shipments share, Canpar for some
         * shorter numbers. As the web's `requirementHelpKey`.
         */
        private val OPTIONAL_POSTCODE_HELP = mapOf(
            "gls-de" to "add.requirement.glsPostcodeOptionalHelp",
            "asendia" to "add.requirement.glsPostcodeOptionalHelp",
            "arrow-xl" to "add.requirement.postcodeOnlyOptionalHelp",
            "paack" to "add.requirement.postcodeOnlyOptionalHelp",
            "xdp" to "add.requirement.postcodeOnlyOptionalHelp",
            "dx" to "add.requirement.postcodeOnlyOptionalHelp",
            "relaytech" to "add.requirement.postcodeOnlyOptionalHelp",
            "trunkrs" to "add.requirement.postcodeOnlyOptionalHelp",
            "gebrueder-weiss" to "add.requirement.postcodeOnlyOptionalHelp",
            "a-tu-hora-express" to "add.requirement.postcodeOnlyOptionalHelp",
            "spring-gds" to "add.requirement.postnlPostcodeOptionalHelp",
            "dhl" to "add.requirement.dhlPostcodeOptionalHelp",
            "canpar" to "add.requirement.canparPostcodeOptionalHelp",
        )
        private val refreshInterval: Duration = Duration.ofMinutes(15)

        /** Far above the catalog, which grows with each scraper release: a larger answer is refused and the
         * app keeps the catalog it has. Builds before this one refuse more than 4 MiB, which the server keeps the
         * catalog under while they are in use. */
        const val maximumResponseBytes = 16 * 1_024 * 1_024

        @Volatile private var installed: CarrierCatalog? = null

        /** The app's catalog: the bundled one until the app installs one with its cache and loader. */
        val shared: CarrierCatalog
            get() = installed ?: synchronized(this) { installed ?: CarrierCatalog().also { installed = it } }

        fun install(catalog: CarrierCatalog) {
            installed = catalog
        }

        /** Where the app keeps the refreshed catalog in its caches directory. The cache is re-encoded from the
         * decoded classes, so a file written by a build that did not know a catalog field has lost it. Bump
         * the name when one is added. Each server's catalog is its own: `suffix` is its
         * [AppConfiguration.storageSuffix]. */
        fun cacheFile(cachesDirectory: File, suffix: String = ""): File =
            File(File(cachesDirectory, "delivery-tracker"), "carrier-catalog-v12$suffix.json")

        /** Reads the catalog a refresh cached in `cacheFile`, or the bundled one where it holds none. */
        fun stored(cacheFile: File?): Stored =
            Stored(cacheFile, cachedContract(cacheFile) ?: Initial(bundledDefinitions(), null, guidePages = false))

        /** Carriers the detect route asks at once. */
        const val maximumRecognitions = 5

        /** Brands with several catalog networks ("DPD" is `dpd` and `dpd-fr`), as in Universal Parcel
         * Scraper's catalog networks. */
        private val networkBrands = listOf("dhl", "dpd", "gls", "hermes", "evri", "gofo", "jumppoint")

        /** The brands whose networks one lookup answers for (`GROUP_LOOKUP_BRANDS`). */
        private val groupLookupBrands = setOf("dpd")

        fun networkBrand(carrier: CarrierId): String? =
            networkBrands.firstOrNull { carrier.rawValue == it || carrier.rawValue.startsWith("$it-") }

        // Amazon sends visitors from a European country without a store of its own to amazon.de (Iceland's
        // to amazon.co.uk), so its parcels' orders are there.
        private val amazonStores = mapOf(
            "FR" to "fr", "DE" to "de", "AT" to "de", "BE" to "com.be", "UK" to "co.uk", "GB" to "co.uk",
            "IT" to "it", "ES" to "es", "PT" to "es", "NL" to "nl", "IE" to "ie", "PL" to "pl", "SE" to "se", "TR" to "com.tr",
            "CH" to "de", "LI" to "de", "LU" to "de", "DK" to "de", "NO" to "de", "FI" to "de", "CZ" to "de", "HU" to "de",
            "RO" to "de", "HR" to "de", "SI" to "de", "EE" to "de", "LV" to "de", "LT" to "de", "GR" to "de", "IS" to "co.uk",
        )

        /** The store whose order history holds the parcel. TBR is Amazon Brazil's prefix and TBAU Amazon Australia's.
         * TBA names no country and amazon.ca orders ship under it too, so the delivery country decides there, and
         * when there is no number. */
        fun amazonMarketplace(number: String, country: String? = null): String {
            val normalized = normalize(number)
            val destination = (country ?: "").trimmingWhitespaces().uppercase()
            if (normalized.startsWith("TBC")) return "ca"
            if (normalized.startsWith("TBM")) return "com.mx"
            if (normalized.startsWith("TBR")) return "com.br"
            if (normalized.startsWith("TBAU")) return "com.au"
            if (normalized.startsWith("TBA")) return if (destination == "CA") "ca" else "com"
            if (normalized.isEmpty()) {
                return mapOf("CA" to "ca", "MX" to "com.mx", "AU" to "com.au", "BR" to "com.br")[destination]
                    ?: amazonStores[destination] ?: "com"
            }
            return amazonStores[normalized.characterPrefix(2)] ?: "com"
        }

        fun amazonOrdersUrl(number: String, country: String? = null): String =
            "https://www.amazon.${amazonMarketplace(number, country)}/gp/your-account/order-history"

        /**
         * Peek's guide [id] on the site at [apiBaseUrl], in the language the guides are read in (`catalogLanguage`). The
         * site leads the guide's id to its address in that language; English has no prefix. Only a server whose catalog
         * says `guidePages` serves it.
         */
        fun guideUrl(id: String, apiBaseUrl: String, language: AppLanguage): String {
            val guideLanguage = language.catalogLanguage
            return apiBaseUrl.appendingPath(if (guideLanguage == AppLanguage.En) "guides/$id" else "${guideLanguage.rawValue}/guides/$id")
        }

        /** Peek's guide to where an Amazon order's carrier and tracking number are. */
        fun amazonGuideUrl(apiBaseUrl: String, language: AppLanguage): String = guideUrl("amazon-orders", apiBaseUrl, language)

        fun amazonShippingUrl(number: String): String {
            val normalized = normalize(number)
            val domains = mapOf("IT" to "it", "ES" to "es", "UK" to "co.uk", "GB" to "co.uk", "TB" to "com")
            val domain = domains[normalized.characterPrefix(2)] ?: "fr"
            return "https://track.amazon.$domain/tracking/${urlEncode(normalized)}"
        }

        /** shared/postcode-examples.json: one postcode per country, and the countries that alone keep a clock's time. */
        @Serializable
        private class PostcodeExamplesFile(
            val examples: Map<String, String>,
            val timeZones: Map<String, String>,
        )

        private val postcodeExamplesFile: PostcodeExamplesFile? by lazy {
            runCatching {
                ApiJson.decodeFromString(PostcodeExamplesFile.serializer(), SharedResources.text("PostcodeExamples.json"))
            }.getOrNull()
        }

        /** One postcode per country, shown as the example in a field that takes any country's. */
        val postcodeExamples: Map<String, String> by lazy { postcodeExamplesFile?.examples ?: emptyMap() }

        /**
         * The country this phone is set up for, as the web reads it: its clock's when one country keeps that
         * time, otherwise its region setting.
         */
        fun deviceCountry(
            timeZone: String = TimeZone.getDefault().id,
            region: String? = currentRegion(),
        ): String? = postcodeExamplesFile?.timeZones?.get(timeZone) ?: region

        /** Every country a delivery postcode can be from: ISO 3166-1's, and Kosovo, as the service takes them.
         * Apple's regions also name unions, groupings and reserved codes, which are left out. */
        val countries: List<String> by lazy {
            val others = setOf("AC", "CP", "CQ", "DG", "EA", "EU", "EZ", "IC", "QO", "TA", "UN", "XA", "XB", "ZZ")
            TrackingLocation.regions.filter { code ->
                code.length == 2 && code.all { it in 'A'..'Z' } && code !in others
            }.sorted()
        }

        private val countryOrders = ConcurrentHashMap<AppLanguage, List<String>>()

        /** Every country, by its name in the language. A menu of them is drawn again with each keystroke
         * beside it. */
        fun countriesByName(language: AppLanguage): List<String> = countryOrders.getOrPut(language) {
            val names = countries.associateWith { TrackingLocation.countryName(it, language) }
            val comparator = LocalizedComparison.Plain.comparator(language.locale)
            countries.sortedWith { left, right -> comparator.compare(names[left] ?: left, names[right] ?: right) }
        }

        private fun currentRegion(): String? = Locale.getDefault().country.nonEmpty

        private fun carriersUrl(apiBaseUrl: String): String =
            if (apiBaseUrl.endsWith("/")) "${apiBaseUrl}api/carriers" else "$apiBaseUrl/api/carriers"

        /** The most labels read on one line: a row of a shipping email names a parcel or two. */
        private const val MOST_LABELS_PER_LINE = 4

        /** The most numbers one label gives: "Tracking number(s): A, B, C". */
        private const val MOST_NUMBERS_PER_LABEL = 20

        /** The most numbers Add offers at once, as many as an email adds. */
        private const val MOST_NUMBERS = 10

        /** The shortest number read out of a list its writer parted with spaces alone: a number's own groups are shorter. */
        private const val SHORTEST_BETWEEN_SPACES = 10

        /** The shortest part of a text's number that a link may name its parcel by. */
        private const val SHORTEST_LINKED_PART = 8

        /** One of two groups of one length that can be a number's halves, as long as a parcel's number can be too. */
        private const val HALF = "(?=[A-Z0-9]*[0-9])[A-Z0-9]{10,17}"
        /** Two such groups side by side, and no third. */
        private const val HALVES = "(?<![\\p{L}0-9]|[0-9][.\\-])$HALF[^\\S\\r\\n]+$HALF(?![\\p{L}0-9]|[.\\-][0-9]|[^\\S\\r\\n]+$HALF)"

        /** A date as a carrier prints one: "14.11.2026", "2026-11-14". */
        private const val PRINTED_DATE = "^(?:[0-9]{1,2}([./-])[0-9]{1,2}\\1[0-9]{2,4}|[0-9]{4}([./-])[0-9]{1,2}\\2[0-9]{1,2})$"

        /** White space as JavaScript has it. */
        private fun isSpace(scalar: Int): Boolean = isWhitespaceOrNewline(scalar) || scalar == 0xFEFF

        /** A text without the white space around it. */
        private fun trimmed(text: String): String = text.trimmingScalars(::isSpace)

        /** The words of a text, parted by any white space. */
        private fun words(text: String): List<String> =
            text.split(*text.filter { isSpace(it.code) }.toSet().toCharArray()).filter { it.isNotEmpty() }

        /** What parts the numbers of a list: a comma, a semicolon, a stroke, an ampersand or a word for "and". */
        private const val LIST_SEPARATOR =
            "\\s*(?:[,;/&+](?:\\s*(?:and|und|et|y|e|en|i|и|та)(?=\\s))?|(?<=\\s)(?:and|und|et|y|e|en|i|и|та)(?=\\s))\\s*"

        /** Words that offer a second number: "1234567899 or 9987654321" holds two. */
        private val alternativeWords = setOf("or", "oder", "ou", "o", "of", "lub")

        /** A word naming the code after it, alone or after another word ("Pickup code"), and the rest of the
         * entry. German and Dutch join theirs into one word: Abholcode, Sendungsnummer. French, Spanish,
         * Italian and Portuguese name what the number tracks after a preposition ("N° de suivi", "número de
         * seguimiento", "numero di tracciamento"), Polish after the word ("numer przesyłki"), and the tracking
         * word can stand alone ("Suivi"), as can a courier's word for its waybill ("AWB", "Guía"). An abbreviated
         * "No." can follow the label ("AWB No."). "N°", "Waybill" and "Tracking" can touch their digits; no
         * carrier's number starts with those words. The first word can join it with a hyphen: "Tracking-Code". */
        private val entryLabelPattern: String = run {
            val tracked = trackedWords
            "^(?:\\p{L}+(?:\\s+|-))?(?:(?:\\p{L}*(?:code|nummer)|number|numer|numero|número|numéro|nr|n\\.?[°º]|kod|codice|codigo|código)" +
                "(?:\\s+(?:(?:de|du|del|di|do|da)\\s+(?:$tracked|colis|envío|envio|spedizione)|przesyłki|paczki))?|$tracked)" +
                "(?:\\s+(?:no|nr)\\.)?(?:[.:#\\s]+|(?<=[°º]|waybill|tracking))(?=[0-9])([\\s\\S]*)"
        }

        /** A label of another number: an order's, a customer's, an invoice's, a phone's or a voucher's. */
        private const val otherNumberPattern = "order|bestell|auftrag|commande|pedido|ordine|zam[oó]wieni|kunden|customer|client" +
            "|rechnung|invoice|factur|telefon|phone|gutschein|voucher|coupon|rabatt|promo"

        /** A word that offers a second number after a label's: "tracking 1234567899 or 9987654321". */
        private const val alternativeNumberPattern = "^\\s+(?:or|oder|ou|o|of|lub)\\s+[A-Z0-9.-]*[0-9]"

        /** Whether a labelled token is a date, day or year first, written whole or ending a sentence (`isDateToken`):
         * "12.11.2026", "2026-11-12". A day and month that make no date may be a month and day. */
        private fun isDateToken(token: String): Boolean {
            val value = foundationReplacing(token, "[.,;:]+$", "")
            if (!matches(value, "^(?:[0-9]{1,2}([./-])[0-9]{1,2}\\1[0-9]{2,4}|[0-9]{4}([./-])[0-9]{1,2}\\2[0-9]{1,2})$")) return false
            val parts = value.split('.', '/', '-')
            val yearFirst = parts[0].length == 4
            val year = (if (yearFirst) parts[0] else parts[2]).toInt()
            val month = parts[1].toInt()
            val day = (if (yearFirst) parts[2] else parts[0]).toInt()
            return isCalendarDay(year, month, day) || (!yearFirst && isCalendarDay(year, day, month))
        }

        /**
         * Whether a group is a calendar day printed with no separator (`isCompactDate`): "20261112". A short number can
         * spell one as well, so it is a date only for what stands beside it: a date's label, or a longer number.
         */
        private fun isCompactDate(group: String): Boolean =
            matches(group, "^20[23][0-9]{5}$") &&
                isCalendarDay(group.take(4).toInt(), group.substring(4, 6).toInt(), group.takeLast(2).toInt())

        /**
         * A date's label and the day after it, printed with no separator, as the shared engine reads it
         * (`LABELLED_DATE`): "Date d'envoi : 20261112". The words a parcel is named by, "envoi" or "colis", would
         * introduce it as a number.
         */
        private const val LABELLED_DATE =
            "(?<!\\p{L})(?:(?:date|data|fecha|datum)\\s+(?:d['’]|(?:de|du|di|da|do|del|of)\\s+(?:la\\s+|l['’])?)?\\p{L}{3,20}" +
                "|(?:ship(?:ping|ment)?|dispatch|delivery)\\s+date)\\s*[:：-]?\\s*[0-9]{8}(?![0-9])"

        /** A text without the days its labels say are dates ([LABELLED_DATE]). */
        private fun withoutLabelledDates(text: String): String =
            hits(text, LABELLED_DATE, caseInsensitive = true).asReversed().fold(text) { plain, hit ->
                if (isCompactDate(hit.text.takeLast(8))) plain.replaceRange(hit.start, hit.end, " ") else plain
            }

        /** A day printed with no separator, before a longer number: "Tracking 20261112 1234567899". */
        private const val DAY_BEFORE_NUMBER =
            "(?<![\\p{L}0-9./-])[0-9]{8}[ \\t]+(?=[A-Z]*[0-9][A-Z0-9]{9,39}(?![\\p{L}0-9]|[./-][0-9]))"

        /**
         * Underscores at a word's edge, a mail app's mark of a link's words, as the shared engine sets them apart
         * (`EDGE_MARKS`): "_1ZDEMO202600000001[https://…]". Inside a word, one is the number's own.
         */
        private const val EDGE_MARKS =
            "(?<![^\\s(\\[{\"'*:])_+(?=[\\p{L}0-9])|(?<=[\\p{L}0-9])_+(?![^\\s()\\[\\]{}\"'*,;:])"

        /** A bank account behind its label: "IBAN BE68 5390 0754 7034". */
        private const val LABELLED_ACCOUNT = "^iban[\\s:.]*[A-Z]{2}[0-9]{2}(?=[A-Z0-9\\s])"

        /** Whether a year, month and day make a day of the Gregorian calendar. */
        private fun isCalendarDay(year: Int, month: Int, day: Int): Boolean {
            if (month !in 1..12 || day < 1) return false
            val leap = year % 4 == 0 && (year % 100 != 0 || year % 400 == 0)
            return day <= intArrayOf(31, if (leap) 29 else 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31)[month - 1]
        }

        /** The words that name what a number tracks, or a courier's waybill. */
        private const val trackedWords = "suivi|seguimiento|rastreo|tracciamento|rastreio|rastreamento|tracking|waybill|awb|guía|guia"

        /** A tracking word an entry glues to its number, and the rest of the entry: "SuiviJRT…MM", "tracking:RR…FR". */
        private const val gluedTrackingWordPattern = "^(?:$trackedWords)[.:#_-]*(?=\\p{L})([\\s\\S]*)"

        /** The number before the same word, as a shop's "Tracking" link beside it copies: "YWE…Tracking". */
        private const val trailingTrackingWordPattern = "^([\\s\\S]+?)[.:#_-]*(?:$trackedWords)$"

        /** What a page's copy button says, before or after it is pressed, selected with the number beside it: "01234567890128Copied!". */
        private const val copiedPattern = "(?<=[0-9]\\s?[A-Z]{0,3}|[0-9][A-Z-]{0,15}\\s)\\s*(?:cop(?:y|ied|ier|ié|iar|iado|ia|iato)" +
            "|kopier(?:en|t)|kopi(?:ëren|uj)|gekopieerd|skopiowano|复制|複製|コピー)!?$"

        /** A postal number in capitals, then a small word that is a country's code too, then another word. */
        private const val POSTAL_NUMBER_BEFORE_WORD = "\\b[A-Z]{2}\\s*[0-9](?:[\\s.-]?[0-9]){8}\\s+" +
            "(?:al|am|ao|as|at|au|be|by|de|do|er|es|et|il|in|is|it|je|la|me|my|na|ne|no|nu|pm|se|so|to|va|ve|za)" +
            "(?= +[A-Za-z])"

        /** The first group after a label: not a number of its own ("AB12345678 2 boxes") nor a count ("Parcel 1 2"). */
        private const val FIRST_GROUP = "^(?:[A-Z]{1,4}|(?=[A-Za-z]*[0-9])(?![0-9]{1,3}$)[A-Za-z0-9]{2,7})$"
        private const val COUNT_OR_POSTCODE = "^(?:[0-9]{1,2}|[0-9]{5})$"

        /** Longer than this, a text is a message, whose marks are its sentences'. */
        private const val longestEntry = 200
        private val brackets = mapOf('(' to ')', '[' to ']', '{' to '}', '<' to '>')

        /**
         * An entry without what stands around a number copied out of a sentence, a list or a table: quotes, a bullet, a
         * comma, or a pair of brackets around the whole of it, "(1234567891)". The shared engine takes the same away
         * (`withoutEdgePunctuation`). One without a digit is a word.
         */
        private fun withoutEdgePunctuation(entry: String): String {
            if (entry.length > longestEntry || !matches(entry, "[0-9]")) return entry
            val bare = CatalogExpressions.replacing(edgePunctuation, entry, "", caseInsensitive = true) ?: entry
            if (brackets[bare.first()] != bare.last()) return bare
            val inner = bare.substring(1, bare.length - 1)
            return if (matches(inner, "[()\\[\\]{}<>]")) bare else withoutEdgePunctuation(inner)
        }

        /** A word among the groups of an entry. The letters a number prints apart are fewer, "RR 123 456 789 FR",
         * and GLS's lettered Track IDs stand alone. */
        private fun holdsWord(entry: String): Boolean =
            matches(entry, "\\s") && matches(entry, "(?:^|\\s)\\p{L}{5,}(?=\\s|$)")

        /** The characters a link pasted in prose can carry around it. */
        private val linkPunctuation = "<>'\"()[],;.!?".map { it.code }.toSet()

        /** JavaScript's `\s`, which the shared engine strips. ICU's `\s` misses U+FEFF, which copied text can
         * carry, and adds U+0085. */
        private const val whitespace =
            "\\t\\n\\x{0B}\\f\\r\\x{20}\\x{A0}\\x{1680}\\x{2000}-\\x{200A}\\x{2028}\\x{2029}\\x{202F}\\x{205F}\\x{3000}\\x{FEFF}"
        private const val separatorPattern = "[$whitespace.-]"

        /** A number sign is an order's, so it goes from a number of eight characters or more alone. */
        private const val edgePunctuation =
            "^(?:[\"'“”„‟‘’«»‹›•·*,;:$whitespace]|#(?=[$whitespace]*(?:[A-Z0-9][$whitespace.-]?){8}))+" +
                "|[\"'“”„‟‘’«»‹›•·*,;:!?$whitespace]+$"

        /** Capitals without separators. A label prints its SSCC behind the bracketed GS1 identifier,
         * "(00) 3 7012345 678901234 7", which carriers track as the twenty digits without brackets; other
         * bracketed identifiers stay as typed, since (420), for one, carries a ZIP. An Australia Post label's whole
         * linear barcode reads as its article ID ([australiaPostBarcodeArticleId]), and a Colissimo label's as its
         * parcel number ([colissimoBarcodeParcelNumber]). A NO LIMIT shipment number,
         * P/1234/LABC/2026, reads the same without its slashes, which are dropped. Some typing slips read as the shared
         * engine reads them: five letters, ten digits and QY is a waybill of five letters, ten digits and YQ (JS Express
         * and others) with its last two letters swapped, and five letters, ten digits, Y and another letter one with that letter typed for its Q, unless it opens with
         * the code of a forwarder whose waybills end in letters of their own (FEI, UTECP, WNB, YTTGJ, ZLX), which only an O is read for; JD000030 and eighteen digits is a DHL licence plate typed
         * without the J its label prints before JD; a zero after OMG before thirteen digits is the letter O of an OMGO
         * waybill; a letter O among a Meiteshun AMTS waybill's nine digits is a zero,
         * and the waybill typed without its FS, its A or its S, or with ATMS for AMTS, gets it back; a letter O among a TopYou TYZR waybill's ten
         * digits is a zero, and a letter O before eight digits its two leading zeros; an I or a V for the Y of its TYZRB before
         * those zeros is that Y; a letter O among the ten digits of an AnserX waybill, BTYCN or typed BYTCN, is a zero; 4PX, thirteen digits and C is a 4PX number typed without its last N, which it gets back when its GS1 check digit holds; a waybill whose letters are all one forwarder's own, typed with a slip in them, reads with them right ([withLettersRight]), and one with its code typed twice with it once ([withCodeOnce]); a letter O among a YWE waybill's
         * fourteen digits is a zero, and a letter J a one; YWE and thirteen digits opening with three zeros and a one
         * is a YWE waybill typed with one leading zero fewer, read with the zero when its GS1 check digit holds; a Straightship Canada waybill, STRCA and thirteen digits
         * with a Luhn check digit, typed with a letter S after it reads without the S; a 1 or a 0 typed for the second
         * letter of a Juxi Express waybill's line, JXC, two letters, ten digits and YQ, is the letter I or O; and a 0
         * typed for the second letter of a HuaHan waybill's line, HHW, two letters, ten digits and YQ, is the letter O;
         * JTDE and thirteen digits whose third to fifth are 0 is a J&T Express Germany waybill with a zero of that
         * run typed twice, read with one zero fewer when that holds its check digit; and a Packlink reference's two
         * letters, year and COM or PRO with eleven digits opening with four zeros is such a reference with a zero of
         * that run typed twice, read with one zero fewer. A number of ten characters or
         * more pasted twice, in a row or into itself when its own check digit holds, reads once, unless it repeats one character or a checked shape takes it whole
         * ([hasCheckedShape]). A letter O typed for a zero reads as the zero after a DHL Express piece's JD (JDO1 and
         * sixteen digits), after JRT or GFUS and GFCA, after the C of an Evri UK C00HHA barcode, and among the digits of a JRT or Speedaf number, an Allegro One AD0 number,
         * a JS Express or WanbExpress waybill (JSE or WNB, two letters, ten digits and YQ) and an SPX Brazil BR number;
         * a zero typed for a JS Express waybill's second letter reads as the letter O. A letter O in a UPS 1Z number
         * reads as a zero when the number fails its check digit as typed and holds it with the zero. In the S10 shape,
         * a letter O among the nine digits is a zero, and a zero typed for the second letter, any first letter but P,
         * is the letter O, each when the nine digits then hold their check digit; one of its digits typed twice, or its
         * country's second letter typed as the digit it looks like, reads as the item printed, unless a carrier issues
         * the number as typed ([slipRead]). */
        fun normalize(raw: String): String {
            val value = PlainText.number(raw).uppercase()
            val entered = CatalogExpressions.replacing(separatorPattern, value, "") ?: return value
            // What a page's copy button said beside the number: "01234567890128COPIED".
            val typed = if (matches(entered, "^[A-Z0-9]*[0-9]{6}[A-Z]{0,3}COPIED$")) entered.dropLast(6) else entered
            val read = pastedTwice(typed) ?: typed
            val compact = if (matches(read, "^([A-Z]{5}[0-9O]{10}(QY|YO)|(?!FEI|UTECP|WNB|YTTGJ|ZLX)[A-Z]{5}[0-9O]{10}Y[A-Z])$")) read.dropLast(2) + "YQ" else read
            if (matches(compact, "^\\(00\\)[0-9]{18}$")) return "00" + compact.substring(4)
            australiaPostBarcodeArticleId(compact)?.let { return it }
            colissimoBarcodeParcelNumber(compact)?.let { return it }
            // A label can print a number's last digit in brackets, as PIN AG's registered letters: "000000000000(0)".
            if (matches(compact, "^\\d{12,}\\(\\d\\)$")) return compact.filter { it != '(' && it != ')' }
            if ('/' in compact) noLimitShipmentNumber(compact)?.let { return it }
            // MRW's receipts print a slash after the office's five digits, "01234/A567890".
            if (matches(compact, "^\\d{5}/(?:\\d{7}|[A-Z]\\d{6})$")) return compact.replace("/", "")
            if (matches(compact, "^J?JDO1[0-9]{16}J?$")) {
                val letter = compact.indexOf("JDO") + 2
                return compact.substring(0, letter) + "0" + compact.substring(letter + 1)
            }
            if (matches(compact, "^JD000030[0-9]{18}$")) return "J$compact"
            if (matches(compact, "^JRTO[0-9]{10}MM$")) return "JRT" + compact.substring(4)
            if (matches(compact, "^JRT[0-9O]{10}MM$") && 'O' in compact.substring(3, 13)) {
                return "JRT" + compact.substring(3, 13).replace('O', '0') + "MM"
            }
            if (matches(compact, "^GF(?:US|CA)O[0-9]{13}$")) return compact.substring(0, 4) + "0" + compact.substring(5)
            // A Speedaf number is a country's code and digits, with a letter only at its end: a letter O among them is a zero.
            if (matches(compact, "^[A-Z]{2}(?=[0-9]*O)[0-9O]{9,12}[ERT]?$")) {
                val zeros = compact.take(2) + compact.substring(2).replace('O', '0')
                if (speedafRules.any { matches(zeros, it.pattern) }) return zeros
            }
            // A letter O typed after the C of an Evri UK barcode (C00HHA and ten digits) is one of its zeros.
            if (matches(compact, "^C[0O]{2}HHA[0-9]{10}$") && 'O' in compact.substring(1, 3)) return "C00" + compact.substring(3)
            // Evri's H and T barcodes: a letter O in the second place or among the last ten digits is a zero, and the 1 of 1AA the
            // letter I of the service code IAA, when the check digit fails as typed and holds with the other character.
            if (matches(compact, "^[HT][0-9O][0-9A-Z]{4}[0-9O]{10}$") && !isValidEvriParcelNumber(compact)) {
                val zero = compact.substring(0, 2).replace('O', '0') + compact.substring(2, 6) + compact.substring(6).replace('O', '0')
                if (isValidEvriParcelNumber(zero)) return zero
                if (matches(compact, "^[HT][0-9]{2}1AA[0-9]{10}$")) {
                    val lettered = compact.substring(0, 3) + "I" + compact.substring(4)
                    if (isValidEvriParcelNumber(lettered)) return lettered
                }
            }
            // A letter O typed after CAA in a JiaYou reference (JY or GV, two digits, CAA0, a letter and nine digits) is its zero.
            if (matches(compact, "^(?:JY|GV)[0-9]{2}CAAO[A-Z][0-9]{9}$")) return compact.substring(0, 7) + "0" + compact.substring(8)
            if (matches(compact, "^OMG0[0-9]{13}$")) return "OMGO" + compact.substring(4)
            if (matches(compact, "^AMTS[0-9O]{9}(FS)?$") && (compact.length == 13 || 'O' in compact.substring(4, 13))) {
                return "AMTS" + compact.substring(4, 13).replace('O', '0') + "FS"
            }
            if (matches(compact, "^MTS[0-9O]{9}FS$")) return "AMTS" + compact.substring(3, 12).replace('O', '0') + "FS"
            if (matches(compact, "^AMT[0-9O]{9}FS$")) return "AMTS" + compact.substring(3, 12).replace('O', '0') + "FS"
            if (matches(compact, "^ATMS[0-9O]{9}FS$")) return "AMTS" + compact.substring(4, 13).replace('O', '0') + "FS"
            if (matches(compact, "^TYZR[A-Z][0-9O]{10}YQ$") && 'O' in compact.substring(5, 15)) {
                return compact.substring(0, 5) + compact.substring(5, 15).replace('O', '0') + "YQ"
            }
            if (matches(compact, "^TYZR[A-Z]O[0-9]{8}YQ$")) return compact.substring(0, 5) + "00" + compact.substring(6)
            if (matches(compact, "^T[IV]ZRB00[0-9]{8}YQ$")) return "TYZRB" + compact.substring(5)
            if (matches(compact, "^B(TY|YT)CN[0-9O]{10}YQ$") && 'O' in compact) {
                return "BTYCN" + compact.substring(5, 15).replace('O', '0') + "YQ"
            }
            if (matches(compact, "^4PX[0-9]{13}C$") && hasGs1CheckDigitInDigits(compact)) return compact + "N"
            (withLettersRight(compact) ?: withCodeOnce(compact) ?: slipRead(compact))?.let { return it }
            if (matches(compact, "^YWE[0-9OJ]{14}$") && compact.substring(3).any { it == 'O' || it == 'J' }) {
                return "YWE" + compact.substring(3).replace('O', '0').replace('J', '1')
            }
            if (matches(compact, "^YWE0001[0-9]{9}$") && hasGs1CheckDigitInDigits(compact)) return "YWE0" + compact.substring(3)
            if (matches(compact, "^STRCA[0-9]{13}S$") && hasLuhnCheckDigitInDigits(compact.dropLast(1))) {
                return compact.dropLast(1)
            }
            if (matches(compact, "^AD[0O][0-9B-DF-HJ-NP-TV-XZO]{14}$") && 'O' in compact.substring(2)) {
                return "AD" + compact.substring(2).replace('O', '0')
            }
            if (matches(compact, "^JSE[A-Z][A-Z0][0-9O]{10}YQ$")) {
                val line = compact[4]
                val digits = compact.substring(5, 15)
                if (line == '0' || 'O' in digits) {
                    return compact.substring(0, 4) + (if (line == '0') 'O' else line) + digits.replace('O', '0') + "YQ"
                }
            }
            if (matches(compact, "^WNB[A-Z]{2}[0-9O]{10}YQ$") && 'O' in compact.substring(5, 15)) {
                return compact.substring(0, 5) + compact.substring(5, 15).replace('O', '0') + "YQ"
            }
            if (matches(compact, "^BR[0-9O]{12}[0-9A-Z]$") && 'O' in compact.substring(2, 14)) {
                return "BR" + compact.substring(2, 14).replace('O', '0') + compact.last()
            }
            if (matches(compact, "^JXC[A-Z][01][0-9]{10}YQ$")) {
                return compact.substring(0, 4) + (if (compact[4] == '1') "I" else "O") + compact.substring(5)
            }
            if (matches(compact, "^HHW[A-Z]0[0-9]{10}YQ$")) return compact.substring(0, 4) + "O" + compact.substring(5)
            if (matches(compact, "^JTDE[0-9]{2}000[0-9]{8}$")) {
                val waybill = compact.substring(0, 6) + compact.substring(7)
                if (isValidJAndTGermanyNumber(waybill)) return waybill
            }
            if (matches(compact, "^[A-Z]{2}20[0-9]{2}(COM|PRO)0000[0-9]{7}$")) return compact.substring(0, 9) + compact.substring(10)
            if (matches(compact, "^1Z[0-9A-Z]{16}$") && 'O' in compact && !isValidUpsTrackingNumber(compact)) {
                val zeros = compact.replace('O', '0')
                if (isValidUpsTrackingNumber(zeros)) return zeros
            }
            if (matches(compact, "^[A-OQ-Z]0[0-9]{9}[A-Z]{2}$") && hasS10CheckDigit(compact.substring(2, 11))) {
                return compact.substring(0, 1) + "O" + compact.substring(2)
            }
            // Egypt Post's domestic numbers are ENO, eight digits and EG: their O stays, whatever check digit a zero would hold.
            if (!matches(compact, "^(?!ENO[0-9]{8}EG$)[A-Z]{2}[0-9O]{9}[A-Z]{2}$") || 'O' !in compact.substring(2, 11)) return compact
            val digits = compact.substring(2, 11).replace('O', '0')
            return if (hasS10CheckDigit(digits)) compact.substring(0, 2) + digits + compact.substring(11) else compact
        }

        /** A waybill whose letters are all one forwarder's own: its code, how many letters name the line after it, its
         * digits and its closing letters. The shared engine's letterSlips.ts holds the same list. */
        private class LetterLayout(
            val code: String,
            val digits: Int,
            val tail: String,
            val line: Int = 0,
            /** Only slips in the closing letters are read: DHHL is a letter off DHL, another carrier's name. */
            val tailOnly: Boolean = false,
            /** One wrong letter in the code or in either closing letter is read too, since no other forwarder's waybills
             * come near: AMYS, RX for EX. */
            val ownTail: Boolean = false,
        )

        /** A slip in a waybill's letters: those typed before and after its digits, how many digits stand between them,
         * and the letters under which the carrier's tracker knows the number. */
        private class SeenSlip(val start: String, val end: String, val digits: Int, val code: String, val tail: String)

        private val letterLayouts = listOf(
            LetterLayout("SWECN", 12, "YQ"),
            LetterLayout("GZXH", 10, "YQ"),
            LetterLayout("SYD", 10, "YQ"),
            LetterLayout("JSE", 10, "YQ", line = 2),
            LetterLayout("JXC", 10, "YQ", line = 2),
            LetterLayout("HHW", 10, "YQ", line = 2),
            LetterLayout("TYZR", 10, "YQ", line = 1),
            LetterLayout("JRT", 10, "MM", ownTail = true),
            LetterLayout("AMTS", 9, "FS", ownTail = true),
            LetterLayout("HYYT", 12, "GZ"),
            LetterLayout("DHHL", 8, "CN", tailOnly = true),
            LetterLayout("SXW", 12, ""),
            LetterLayout("JFGJ", 9, "CN"),
            LetterLayout("LHGJ", 8, "CD"),
            LetterLayout("NUDE", 10, "EX", ownTail = true),
            LetterLayout("FXLP", 10, "DH", ownTail = true),
            LetterLayout("DOFR", 13, "HD"),
        )

        /** Slips the layouts above don't read, whole. The shared engine's SEEN_SLIPS holds the same list. */
        private val seenSlips = listOf(
            SeenSlip("ATMS", "SF", 9, "AMTS", "FS"),
            SeenSlip("CN", "YQ", 12, "SWECN", "YQ"),
            SeenSlip("GZXH", "YQWQ", 10, "GZXH", "YQ"),
            SeenSlip("JESELE", "YQ", 10, "JSELE", "YQ"),
            SeenSlip("HWNO", "YQ", 10, "HHWNO", "YQ"),
            SeenSlip("WNBA", "YQ", 10, "WNBAA", "YQ"),
            SeenSlip("JRT", "PP", 10, "JRT", "MM"),
            SeenSlip("HTTY", "GZ", 12, "HYYT", "GZ"),
            SeenSlip("YNC", "CN", 12, "YHC", "CN"),
            SeenSlip("FM", "XN", 10, "FM", "CN"),
            SeenSlip("LHGL", "CD", 8, "LHGJ", "CD"),
            SeenSlip("BYTCN", "YQ", 10, "BTYCN", "YQ"),
        )

        /** Closing letters naming where the parcel leaves from (China, Guangzhou, Chengdu) or its service (HD): another
         * letter can name another. */
        private val placeTails = setOf("CN", "GZ", "CD", "HD")

        /** [typed] is [right] with two neighbouring letters swapped, one left out or one too many. */
        private fun movedLetter(typed: String, right: String): Boolean {
            if (typed.length == right.length) {
                val at = right.indices.firstOrNull { right[it] != typed[it] } ?: return false
                return at + 1 < right.length && right.substring(0, at) + right[at + 1] + right[at] + right.substring(at + 2) == typed
            }
            val (short, long) = if (typed.length < right.length) typed to right else right to typed
            return long.length == short.length + 1 && long.indices.any { long.removeRange(it, it + 1) == short }
        }

        /** [typed] is [right] with one letter typed as another. */
        private fun wrongLetter(typed: String, right: String): Boolean =
            typed.length == right.length && typed.indices.count { typed[it] != right[it] } == 1

        /** A letter moved in the closing letters, or their last one typed as another, or any when they are the carrier's
         * own. An O or an I right after the digits can be one more digit. */
        private fun slippedTail(typed: String, layout: LetterLayout): Boolean {
            val tail = layout.tail
            if (typed.isEmpty() || typed == tail || typed[0] == 'O' || typed[0] == 'I') return false
            return movedLetter(typed, tail) ||
                (tail !in placeTails && wrongLetter(typed, tail) && (layout.ownTail || typed[0] == tail[0]))
        }

        /** A letter moved in the code, or a wrong one where the layout allows it. An O or an I right before the digits can
         * be one more digit. */
        private fun slippedCode(typed: String, layout: LetterLayout): Boolean {
            if (layout.line > 0 || layout.tailOnly || typed.endsWith('O') || typed.endsWith('I')) return false
            return (layout.code.length >= 4 && movedLetter(typed, layout.code)) || (layout.ownTail && wrongLetter(typed, layout.code))
        }

        /** The waybill with its letters put right, when it is a slip of [seenSlips] or one of [letterLayouts] with one
         * slip in its code or in its closing letters. None of its digits is changed. Digits typed in a Shouwu waybill's
         * closing letters or after them, Y4Y or YQ12, are left out: the Y behind the twelfth digit says its own are all there. */
        private fun withLettersRight(number: String): String? {
            if (matches(number, "^SWECN[0-9]{12}Y([0-9]Y|Q[0-9]{1,2})$")) return number.take(18) + "Q"
            val start = number.takeWhile { it !in '0'..'9' }
            val digits = number.drop(start.length).takeWhile { it in '0'..'9' }
            val end = number.drop(start.length + digits.length)
            if (start.length !in 2..6 || end.length > 4 || !(start + end).all { it in 'A'..'Z' }) return null
            seenSlips.firstOrNull { it.start == start && it.end == end && it.digits == digits.length }
                ?.let { return it.code + digits + it.tail }
            for (layout in letterLayouts) {
                if (layout.digits != digits.length) continue
                val whole = start.startsWith(layout.code) && start.length == layout.code.length + layout.line
                if (if (whole) slippedTail(end, layout) else end == layout.tail && slippedCode(start, layout)) {
                    return (if (whole) start else layout.code) + digits + layout.tail
                }
            }
            return null
        }

        /** 4PX's own numbers, whose code holds a digit: only the code typed twice is read here. */
        private val fourPxLayout = LetterLayout("4PX", 13, "CN")

        /** The waybill behind its code typed once more, as when it is pasted after a code already typed: GZXHGZXH, 4PX4PX. */
        private fun withCodeOnce(number: String): String? {
            for (layout in letterLayouts + fourPxLayout) {
                if (!number.startsWith(layout.code + layout.code)) continue
                val waybill = number.substring(layout.code.length)
                if (matches(waybill, "^${layout.code}[A-Z]{${layout.line}}[0-9]{${layout.digits}}${layout.tail}$")) return waybill
            }
            return null
        }

        private val countryCodes: Set<String> by lazy { countries.toSet() }

        /** Mobile numbers as dialled at home, by country: only formats no carrier serving the country issues. */
        private val mobileNumbers = mapOf(
            // Paraguay: the trunk 0, then 9, an operator's range and six digits.
            "PY" to "^09(?:6[13]|7[1-6]|8[1-6]|9[1-5])[0-9]{6}$",
            // Kazakhstan: the trunk 8, then a mobile operator's three digits and seven more.
            "KZ" to "^87(?:0[0-25-8]|47|7[15-8])[0-9]{7}$",
        )

        /** The letters a country's code can end in, by the digit each looks like. */
        private val lookalikeLetters = mapOf('0' to listOf("O"), '1' to listOf("I", "L"))

        /** A postal item's number as printed, when it was typed with one of its digits twice in a row (ten digits), or
         * with its country's second letter typed as the digit it looks like (I1 for IL, N0 for NO): one reading alone
         * holds the S10 check digit and ends in a country's code. The first letters are those the UPU gives postal
         * items; Correios uses the whole alphabet. The shared engine's s10Slips.ts reads the same. */
        private fun withoutSlip(number: String): String? {
            if (!matches(number, "^(?:[ACELRUV][A-Z]|[A-Z]{2}(?=[0-9]+BR$))[0-9]{9,10}[A-Z][A-Z0-9]$")) return null
            val service = number.take(2)
            val digits = number.substring(2, number.length - 2)
            val country = number.takeLast(2)
            val readings = if (digits.length == 10) {
                if (country !in countryCodes) return null
                doubledDigitReadings(digits).filter { hasS10CheckDigit(it) }.map { service + it + country }
            } else {
                val letters = lookalikeLetters[country.last()]
                if (letters == null || !hasS10CheckDigit(digits)) return null
                letters.map { country.take(1) + it }.filter { it in countryCodes }.map { service + digits + it }
            }
            return readings.singleOrNull()
        }

        private val bundledCarriers: Map<CarrierId, CarrierDefinition> by lazy { bundledDefinitions() }

        /** The bundled catalog's rules, as the shared engine reads its own. */
        private val bundledRules: List<CarrierDefinition.DetectionRule> by lazy {
            bundledCarriers.values.flatMap { it.detectionRules }
        }

        private val speedafRules: List<CarrierDefinition.DetectionRule> by lazy {
            bundledCarriers[CarrierId("speedaf")]?.detectionRules.orEmpty()
        }

        /** Whether a carrier's own rule takes the number as typed. A rule that takes it with other first letters too, as
         * E24 Metro's fourteen hexadecimal characters do, doesn't say whose it is. */
        private fun carriersOwn(number: String): Boolean {
            val relettered = (if (number.startsWith("AB")) "BA" else "AB") + number.substring(2)
            fun fits(rule: CarrierDefinition.DetectionRule, number: String) =
                matches(number, rule.pattern) && rule.rawPattern.let { it == null || matches(number, it) }
            return bundledRules.any { rule ->
                fits(rule, number) && rule.checksum.let { it == null || checksumPasses(it, number) == true } && !fits(rule, relettered)
            }
        }

        /** A postal item's number without the slip it was typed with, unless a carrier issues it as typed, as THHY does
         * AT, ten digits and TH. */
        private fun slipRead(number: String): String? = withoutSlip(number)?.takeUnless { carriersOwn(number) }

        /** The number once, when [typed] is a number of ten to forty capitals and digits pasted twice: in a row, or
         * into itself, its start before the whole number and its end after it, when the number once has three different
         * characters or more and is a checked shape whose check digit holds. Not one character repeated, nor what a
         * checked shape takes whole. */
        private fun pastedTwice(typed: String): String? {
            if (typed.length % 2 != 0 || typed.length !in 20..80 || !matches(typed, "^[A-Z0-9]+$")) return null
            val half = typed.length / 2
            for (at in 0 until half) {
                val once = typed.substring(at, at + half)
                if (typed.substring(0, at) + typed.substring(at + half) != once) continue
                if (at > 0 && (once.toSet().size < 3 || !hasCheckedShape(once))) continue
                return if (once.all { it == once[0] } || hasCheckedShape(typed)) null else once
            }
            return null
        }

        /** The catalog's rules with a check digit and a shape of their own, unlike a bare run of digits that only its
         * check digit backs: the bundled catalog's, as the shared engine reads its own. */
        private val checkedShapeRules: List<CarrierDefinition.DetectionRule> by lazy {
            bundledRules.filter { it.checksum != null && !matches(it.pattern, BARE_DIGITS_RULE) }
        }

        private val checkingShape = ThreadLocal.withInitial { false }

        /** A rule with its own shape and a check digit that holds takes [number] whole, as a USPS barcode whose halves
         * repeat. A check that normalizes the number it is given (USPS's, the S10's) reads it whole meanwhile
         * (`hasCheckedShape` in the shared engine). */
        private fun hasCheckedShape(number: String): Boolean {
            if (checkingShape.get()) return true
            checkingShape.set(true)
            try {
                return checkedShapeRules.any { rule ->
                    matches(number, rule.pattern) && rule.rawPattern.let { it == null || matches(number, it) } &&
                        checksumPasses(rule.checksum ?: return@any false, number) == true
                }
            } finally {
                checkingShape.set(false)
            }
        }

        /** CarrierNumbers.json's forwarders: the rest of the file is the tests'. */
        @Serializable
        private class CarrierNumbersFile(val nextSls: List<String> = emptyList())

        /** The forwarders tracked on the NextSLS platform, whose trackers match a client's reference whole, hyphens
         * included: the scraper's `NEXTSLS_CARRIERS`, as CarrierNumbers.json lists them at each adoption. An
         * unreadable file gives none. */
        val nextSlsCarriers: Set<String> by lazy {
            runCatching {
                ApiJson.decodeFromString(CarrierNumbersFile.serializer(), SharedResources.text("CarrierNumbers.json")).nextSls.toSet()
            }.getOrDefault(emptySet())
        }

        /** The number a parcel is saved and looked up under for its carrier: [normalize], except the numbers whose
         * trackers need their hyphens, since the digits alone do not give them back: a Tiui folio, three groups of
         * digits joined by hyphens; a JRS Express reference, an airbill and its branch code; an IQ Fulfillment or ZMC
         * Express reference, letters and digits in parts joined by hyphens; a Pošta bez hranic package number, the
         * client's id, a hyphen and the shipper's reference; and a client's reference on a NextSLS forwarder's tracker.
         * A DPD Germany shipment id reads as the fourteen-digit parcel number it holds. Mirrors `carrierTrackingNumber`
         * in the shared engine, and its tests replay the engine's answers (CarrierNumbers.json). */
        fun carrierTrackingNumber(entered: String, carrier: CarrierId): String {
            val raw = PlainText.number(entered)
            val kept = if (raw.length > 64) null else when (carrier.rawValue) {
                "tiui" -> tiuiFolio(raw)
                "jrs-express" -> jrsReference(raw)
                "iqfulfillment", "zmc-express" -> partedReference(raw)
                "posta-bez-hranic" -> postaBezHranicReference(raw)
                in nextSlsCarriers -> nextSlsReference(raw)
                else -> null
            }
            val number = kept ?: normalize(raw)
            return if (carrier.rawValue == "dpd-de") dpdShipmentParcel(number) ?: number else number
        }

        /** The parcel number in a DPD shipment id: `MPS`, `EXP` or `B2C`, the parcel's fourteen digits and its
         * shipping day as `yyyyMMdd`, as DPD's shipment service returns it. The scraper's `dpdShipmentParcel`. */
        private fun dpdShipmentParcel(number: String): String? {
            if (!matches(number, "^(?:MPS|EXP|B2C)[0-9]{14}20[0-9]{6}$")) return null
            val day = isCalendarDay(number.substring(17, 21).toInt(), number.substring(21, 23).toInt(), number.substring(23, 25).toInt())
            return if (day) number.substring(3, 17) else null
        }

        /** JavaScript's `raw.replace(/\s/g, '')`. */
        private fun withoutSpaces(raw: String): String = CatalogExpressions.replacing("[$whitespace]", raw, "") ?: raw

        private fun tiuiFolio(raw: String): String? =
            withoutSpaces(raw).takeIf { matches(it, "^[0-9]{1,4}-[0-9]{1,3}-[0-9]{1,6}$") }

        /** An airbill and its branch code, neither of them zeros alone. */
        private fun jrsReference(raw: String): String? =
            withoutSpaces(raw).takeIf { matches(it, "^[0-9]{1,10}-[0-9]{1,4}$") && !matches(it, "(^|-)0+(-|$)") }

        /** An IQ Fulfillment or ZMC Express reference that holds a hyphen: capitals and digits, one hyphen between its
         * parts, 5 to 40 characters with a digit. */
        private fun partedReference(raw: String): String? {
            val joined = CatalogExpressions.replacing("-+", withoutSpaces(raw).uppercase(), "-") ?: return null
            val reference = CatalogExpressions.replacing("^-|-$", joined, "") ?: return null
            return reference.takeIf { '-' in it && it.length in 5..40 && matches(it, "^(?=[A-Z-]*[0-9])[A-Z0-9]+(?:-[A-Z0-9]+)*$") }
        }

        /** A Pošta bez hranic package number: 3 to 5 digits, a hyphen and 3 to 15 capitals and digits, at most 20 in all. */
        private fun postaBezHranicReference(raw: String): String? =
            withoutSpaces(raw).uppercase().takeIf { it.length <= 20 && matches(it, "^[0-9]{3,5}-[A-Z0-9]{3,15}$") }

        /** A NextSLS reference that holds a hyphen: 3 to 40 capitals, digits, hyphens and underscores, with a digit. */
        private fun nextSlsReference(raw: String): String? =
            withoutSpaces(raw).uppercase().takeIf { '-' in it && matches(it, "^(?=[A-Z_-]*[0-9])[A-Z0-9_-]{3,40}$") }

        /** The article ID an Australia Post label's linear barcode carries (`australiaPostBarcodeArticleId`): `01`, a
         * GTIN under Australia Post's prefix `99312650`, `91` and the article ID, with both check digits holding. */
        private fun australiaPostBarcodeArticleId(value: String): String? {
            val matcher = CatalogExpressions.expression(
                "^01(99312650[0-9]{6})91((?:[0-9]{2})?[A-Z0-9]{3}[0-9]{9}000[0-9]{6}|99[A-Z0-9]{3}[0-9]{9}00[0-9]{7})$",
            )?.matcher(value)
            if (matcher == null || !matcher.find()) return null
            val article = matcher.group(2)
            return if (hasGs1CheckDigit(matcher.group(1)) && isValidAustraliaPostArticleId(article)) article else null
        }

        /** The parcel number a Colissimo label's barcode carries (`colissimoBarcodeParcelNumber`), with its key: the
         * postcode on seven places, `11`, the number without its key, a service and a country, then the check character
         * the label prints, or `%` in front where only the barcode's own characters were read. */
        private fun colissimoBarcodeParcelNumber(value: String): String? {
            val matcher = CatalogExpressions.expression(
                "^(%?)(00[0-9]{5}11([1-9][A-Z][0-9]{10})[0-9]{6})([0-9A-Z]?)$",
            )?.matcher(value)
            if (matcher == null || !matcher.find()) return null
            val check = matcher.group(4).orEmpty()
            val reads = if (check.isEmpty()) matcher.group(1) == "%" else hasMod3736CheckCharacter(matcher.group(2) + check)
            return if (reads) ('0'..'9').map { matcher.group(3) + it }.first { isValidColissimoParcelNumber(it) } else null
        }

        /** A NO LIMIT shipment number without its slashes (`noLimitShipmentNumber`): P and a serial, L and the
         * branch's three letters, and the year. */
        private fun noLimitShipmentNumber(value: String): String? {
            val matcher = CatalogExpressions.expression("^P/?([0-9]{1,6})/?L([A-Z]{3})/?(20[0-9]{2})$")?.matcher(value)
            if (matcher == null || !matcher.find()) return null
            return "P${matcher.group(1)}L${matcher.group(2)}${matcher.group(3)}"
        }

        /** Six digits and nothing else, normalized: the code that opens a parcel locker or collects a parcel at
         * a pickup point, which no carrier's detection claims. Only a carrier picked by hand takes one as its
         * number. */
        fun isPickupCode(normalized: String): Boolean = matches(normalized, "^[0-9]{6}$")

        /** A placeholder rather than a number a carrier issued, normalized, as the shared engine reads it
         * (`isPlaceholderNumber`): apart from a letter prefix and suffix, six or more digits that repeat one digit
         * or run straight up or down, or a run of nine or more with one digit after it, as a check digit would be.
         * An S10 item is read by its serial without the check digit. So is the word EXAMPLE with digits around it,
         * such as the first screen's demo parcel. Every lookup refuses one. */
        fun isPlaceholderNumber(normalized: String): Boolean {
            if (matches(normalized, "^[0-9]*EXAMPLE[0-9]*$")) return true
            val digits = capture(normalized, "^[A-Z]{2}([0-9]{8})[0-9][A-Z]{2}$")
                ?: capture(normalized, "^[A-Z]*([0-9]{6,})[A-Z]*$") ?: return false
            fun isRun(digits: String) = placeholderRuns.any { it.contains(digits) }
            return digits.toSet().size == 1 || isRun(digits) || (digits.length >= 10 && isRun(digits.dropLast(1)))
        }

        private val placeholderRuns = listOf("0123456789".repeat(5), "9876543210".repeat(5))

        private val readingRules: ReadingRules? by lazy {
            runCatching { ApiJson.decodeFromString(ReadingRules.serializer(), SharedResources.text("Reading.json")) }.getOrNull()
        }

        /** Each shop's order number, tried in turn and read without regard to case: the front door's patterns. */
        val orderNumbers: List<OrderNumber> by lazy {
            readingRules?.shops?.map { OrderNumber(it.shop, it.pattern) } ?: emptyList()
        }

        /** Order numbers as a lookup stores them, without hyphens, which only a parcel no carrier answered for is
         * taken for. */
        val storedOrderNumbers: List<StoredOrderNumber> by lazy {
            readingRules?.storedOrders?.map { StoredOrderNumber(it.shop, it.pattern) } ?: emptyList()
        }

        /** Shein's package number as a lookup stores it, which only a parcel no carrier answered for is taken for:
         * Paack answers some in Spain. */
        val sheinPackagePattern: String? by lazy { readingRules?.sheinPackage?.pattern }

        /** A shop's order reference of 20 digits from 92, which only a parcel no carrier answered for is taken for. */
        private val orderReference: ReadingRules.OrderReference? by lazy { readingRules?.orderReference }

        /** Whether a normalized number has a shop's order reference shape (`isOrderReference` in
         * src/peek/lookup/reading.ts): not one whose last digit is the GS1 check digit of the others, as USPS's are. */
        private fun isOrderReference(normalized: String): Boolean {
            val rule = orderReference ?: return false
            return matches(normalized, rule.pattern) && !(rule.unlessCheckDigit == "gs1" && gs1CheckDigitHolds(normalized))
        }

        /** The order number or reference `unansweredOrders` in `shared/reading.json` finds in a normalized number no
         * carrier answered for. */
        private fun unansweredOrder(normalized: String): NonTrackingShape? {
            val rule = readingRules?.unansweredOrders?.firstOrNull {
                matches(normalized, it.pattern) && !(it.unlessCheckDigit == "gs1" && gs1CheckDigitHolds(normalized)) &&
                    !(it.unlessCheckDigit == "dhl-express" && checksumPasses("dhl-express", normalized) == true)
            } ?: return null
            return rule.shop?.let(NonTrackingShape::Order) ?: NonTrackingShape.OrderReference
        }

        /** Whether the last of `digits` is the GS1 check digit of the others: from the right, weights 3, 1, 3, 1…, and
         * (10 − sum mod 10) mod 10. */
        internal fun gs1CheckDigitHolds(digits: String): Boolean {
            if (digits.length < 2 || digits.any { it !in '0'..'9' }) return false
            val body = digits.dropLast(1)
            val sum = body.reversed().withIndex().sumOf { (index, digit) -> (digit - '0') * if (index % 2 == 0) 3 else 1 }
            return (10 - sum % 10) % 10 == digits.last() - '0'
        }

        /** The shapes of a number in a text, as the shared engine tries them (`TRACKING_CANDIDATE_PATTERNS`). */
        val candidatePatterns: List<CandidatePattern> by lazy {
            readingRules?.candidates?.map { CandidatePattern(it.source, it.flags.contains("i")) } ?: emptyList()
        }

        /** Words that introduce a tracking number in the app's languages. */
        private val numberWords: String? by lazy { readingRules?.numberWords }

        /** The names a label can give a carrier by (`carrierNames` in Reading.json). */
        private val carrierNames: ReadingRules.CarrierNames? by lazy { readingRules?.carrierNames }

        /** Each carrier with link rules and its place in the shared engine's order (`linkCarriers` in Reading.json). */
        private val linkCarrierOrder: Map<String, Int> by lazy {
            readingRules?.linkCarriers.orEmpty().withIndex().associate { (index, carrier) -> carrier to index }
        }

        /** Each carrier with detection rules and its place in the shared engine's order (`detectionCarriers` in Reading.json). */
        private val detectionCarrierOrder: Map<String, Int> by lazy {
            readingRules?.detectionCarriers.orEmpty().withIndex().associate { (index, carrier) -> carrier to index }
        }

        /**
         * The order detection lists the carriers a number fits in, the shared engine's catalog order; a carrier a newer
         * catalog brought comes after the others, by its id.
         */
        private val engineOrder: Comparator<CarrierId> =
            compareBy<CarrierId>({ detectionCarrierOrder[it.rawValue] ?: Int.MAX_VALUE }, { it.rawValue })

        /** A carrier's name as the shared engine looks it up (`key`): accents fold to their letter, and letters of every
         * script and digits stay, but for Latin letters outside a–z. */
        private fun nameKey(name: String): String = Normalizer.normalize(name, Normalizer.Form.NFKD).replace(marks, "")
            .lowercase(Locale.ROOT).replace(notNameCharacters, "").replace(otherLatinLetters, "")

        private val marks = Regex("\\p{M}")
        private val notNameCharacters = Regex("[^\\p{L}0-9]")
        private val otherLatinLetters = Regex("(?![a-z])\\p{sc=Latin}")

        /** What splits a carrier's name into words: spaces and brackets, "Royal Mail (UK)". */
        private val nameSeparators = Regex("[$whitespace()]+")

        /** A word of a carrier's name in a label: "DPD", "Royal", "Colis-Privé". */
        private const val nameWordPattern = "\\p{L}[\\p{L}'’&-]{0,19}"

        /** Up to three words of letters that end a text, as they stand before a label: "Your DPD", "DHL Express". */
        private const val wordsBeforePattern =
            "(?:^|[^\\p{L}'’&-])(\\p{L}[\\p{L}'’&-]{0,19}(?:[ \\t]+\\p{L}[\\p{L}'’&-]{0,19}){0,2})[ \\t]*$"

        /** A carrier's name standing as its number's label, before a colon or alone on the line above it: "DPD:
         * 01234567890128", as a shop's order table prints its carrier's column. The number is one unbroken token, so a
         * phone line printed in groups, "DPD : 0800 …", introduces none. */
        private const val namedNumberPattern =
            "(?:(?<![\\p{L}0-9'’&-])(?<name>$nameWordPattern(?:[ \\t]+$nameWordPattern){0,2}?)[ \\t]*[:：]" +
                "|(?:^|\\n)[ \\t]*(?<alone>$nameWordPattern(?:[ \\t]+$nameWordPattern){0,2})[ \\t]*\\r?\\n(?:[ \\t]*\\r?\\n)?)[ \\t]*" +
                "(?<number>(?=[A-Z]*[0-9])[A-Z0-9]{8,40})(?![\\p{L}0-9_-]|[./][\\p{L}0-9])"

        /** A line that starts with a carrier's name and ends with a number after a colon, whatever words stand between, as
         * a marketplace's shipping email prints its delivery option: "FedEx Fulfilled by Example Shop - Standard
         * Shipping: 123456789012". */
        private const val namedLinePattern =
            "(?:^|\\n)[ \\t]*(?<head>$nameWordPattern(?:[ \\t]+$nameWordPattern){0,2})(?![\\p{L}'’&-])(?<between>[^\\n:：]{0,80}?)" +
                "[ \\t]*[:：][ \\t]*(?<number>(?=[A-Z]*[0-9])[A-Z0-9]{8,40})[ \\t.]*(?=\\r?\\n|$)"

        /** Words that join a number to the carrier named after it (`JOINING_WORDS`): "384756102938 from DHL". */
        private const val joiningWords = "from|with|by|via|von|vom|bei|mit|per|durch|par|chez|avec|por|con|da|de|di|du|van|door|bij|met|od|przez|z"

        /** The name a joining word puts after a number. */
        private const val namedAfterPattern = "^[ \\t]+(?:$joiningWords)[ \\t]+($nameWordPattern(?:[ \\t]+$nameWordPattern){0,2})"

        /** What parts a number from a carrier's name beside it (`BESIDE_NAME`): "DPD: …", "DPD – …", "DPD …". */
        private const val besideNamePattern = "[ \\t]*[:#${PlainText.LONG_DASHES}-][ \\t]*|[ \\t]+"

        /** An entry that is a carrier's name and a number, the name first, apart or glued: "DPD 01234567890128". */
        private const val nameThenNumberPattern =
            "^(?:(?<name>$nameWordPattern(?:[ \\t]+$nameWordPattern){0,2})(?:$besideNamePattern)(?<number>(?=[A-Z]*[0-9])[A-Z0-9]{8,40})" +
                "|(?<glued>\\p{L}{2,20})(?<gluedNumber>[0-9][A-Z0-9]{7,39}))$"

        /** The number first: "01234567890128DPD", "01234567890128 from DPD". A number glued before a name ends on a digit. */
        private const val numberThenNamePattern =
            "^(?:(?<number>(?=[A-Z]*[0-9])[A-Z0-9]{8,40})(?:$besideNamePattern(?:(?:$joiningWords)[ \\t]+)?)(?<name>$nameWordPattern(?:[ \\t]+$nameWordPattern){0,2})" +
                "|(?<gluedNumber>[A-Z0-9]{7,39}[0-9])(?<glued>\\p{L}{2,20}))$"

        /** A postal number printed in groups, which its country's two capitals close: "RR 123 456 785 FR". */
        private const val postalGroupsPattern = "^([A-Z]{2}\\s?(?:[0-9]\\s?){8}[0-9]\\s[A-Z]{2})(?!\\S)"

        /** An entry up to the end of the group that holds its last digit. */
        private const val upToLastDigitPattern = "^([\\s\\S]*[0-9]\\S*)"

        /** Two words or more, or one in small letters. */
        private const val wordsAfterPattern = "^\\s+(?:\\S+\\s+\\S|\\p{Ll}{3,}$)"

        /** Words that start what is said of a number, whatever shape they make with it. */
        private const val saidOfNumberPattern = "^\\s+(?:$joiningWords|and|on|is|has|was|for|to|in|at|now|und|ist|für|et|est|y|es|i|jest)(?!\\S)"

        /** A national phone number written whole: a 0 and eight to ten more digits. */
        private const val wholePhonePattern = "^0[0-9]{8,10}$"

        /** Words that say the number after them is no tracking number: an order's, an invoice's, a customer's or an
         * account's number, a phone number, or a price. */
        private const val notTrackingWordsPattern = "(?<!\\p{L})(?:order|commande|bestell|pedido|ordine|zam[oó]wieni|invoice|" +
            "rechnung|factur|fattura|phone|tel|t[eé]l[eé]phone|telefon|hotline|fax|customer|kunde|client|account|konto|compte|" +
            "iban|vat|tva|tax|steuer|amount|total|price|preis|prix)"

        private const val linkPattern = "https?://[^\\s<>\\\"']+"

        /** A link printed without its scheme: a dotted host, then a slash (`bareTrackingLinks`). */
        private const val bareLinkPattern = "(?<![A-Za-z0-9_@./:%-])(?:[A-Za-z0-9-]+\\.)+[A-Za-z]{2,}/[^\\s<>\"']*"

        /**
         * A percent escape, as a link encoded inside another prints its "=" ("%3D") or "/" ("%2F"). The two characters
         * after the "%" are no part of the number that follows: "%3D" before nine digits reads as WeDo's digit, letter
         * and nine digits (`PERCENT_ESCAPE` in src/peek/lookup/reading.ts).
         */
        private const val percentEscape = "%[0-9A-F]{2}"

        /**
         * Whether a number read out of a link's own text stands in it once its percent escapes are set apart: whole,
         * with no letter or digit either side, and written in one case (`standsInLink` in src/peek/lookup/reading.ts).
         * A run cut out of a mailing tool's encoded value, after a tracking word the encoding happened to spell, mixes
         * cases and runs on from its letters.
         */
        private fun standsInLink(link: String, number: String): Boolean {
            if (number.isEmpty()) return false
            val plain = blanking(percentEscape, link, caseInsensitive = true)
            var at = plain.indexOf(number, ignoreCase = true)
            while (at >= 0) {
                val end = at + number.length
                val written = plain.substring(at, end)
                val whole = plain.getOrNull(at - 1)?.isLetterOrNumber() != true && plain.getOrNull(end)?.isLetterOrNumber() != true
                val mixed = written.any { Character.getType(it) == Character.LOWERCASE_LETTER.toInt() } &&
                    written.any { Character.getType(it) == Character.UPPERCASE_LETTER.toInt() }
                if (whole && !mixed) return true
                at = plain.indexOf(number, at + 1, ignoreCase = true)
            }
            return false
        }

        /**
         * A host name, which a link's words may put after a tracking word ("clicktracking-ab1.email-example.com", a
         * mailing tool's click domain): names joined by dots, the last of letters alone. A carrier's number written with
         * dots ends in digits or in a country after them (`HOST_NAME` in src/peek/lookup/reading.ts).
         */
        private val hostName = Regex("^(?:[a-z0-9-]+\\.)+[a-z]{2,}$", RegexOption.IGNORE_CASE)

        /** A letter or a number of any script, as `[\p{L}\p{N}]` reads it. */
        private fun Char.isLetterOrNumber(): Boolean = isLetter() || Character.getType(this).let {
            it == Character.DECIMAL_DIGIT_NUMBER.toInt() || it == Character.LETTER_NUMBER.toInt() || it == Character.OTHER_NUMBER.toInt()
        }

        /**
         * A tax number's label: "BTW: BE0123456789", "VAT No.", "USt-IdNr.:", "NIP", "DIČ", "IČ DPH", "CUI".
         * Belgium's, Poland's and Slovakia's VAT numbers and some of Czechia's and Romania's are a country's code and
         * ten digits, the shape of Amazon's tracking numbers, and a business prints its own in the signature of every
         * email it sends (the scraper's `TAX_LABEL`).
         */
        private val taxLabelPattern: String = run {
            val words = "vat|btw|tva|ust|mwst|uid|nip|di[cč]|i[cč]\\s*dph|cui|cif|nif|iva|moms|mva|alv|[aá]fa|pvm|pvn|ddv|oib|kmkr|tax|tin"
            "(?<![\\p{L}0-9])(?:$words)(?:[\\s.\\-/]*(?:$TAX_QUALIFIERS)(?!\\p{L}))*[\\s.]*[:#]?\\s*$"
        }
        private const val TAX_QUALIFIERS =
            "id|idnr|nr|no|n[°º]|number|nummer|num[eé]ro|n[uú]mero|reg|registration|intracom(?:munautaire)?|code"

        /**
         * A company register's label, which an email's legal footer prints beside the VAT line: "Handelsregister:",
         * "Company number:", "KvK-nummer", "Org.nr", and a register that names its court or city before the number, "RCS
         * Paris B". A Swedish company number written with its country's code is the shape of Amazon's numbers too
         * (`REGISTER_LABEL`).
         */
        private val registerLabelPattern: String = run {
            val words = listOf(
                "handelsregister(?:nummer)?", "registernummer", "hr[ab]", "companies\\s+house",
                "company(?:\\s+reg(?:istration|istered|\\.)?)?\\s*(?:number|no|nr|n[°º])", "registered(?:\\s+company)?\\s*(?:number|no|nr)",
                "siren", "siret", "kvk", "kamer\\s+van\\s+koophandel", "organisationsnummer", "organisasjonsnummer", "org\\.?\\s*(?:nr|no)",
                "krs", "regon", "rea", "cvr", "y-tunnus",
            ).joinToString("|")
            val placed = "rcs|registre\\s+du\\s+commerce(?:\\s+et\\s+des\\s+soci[eé]t[eé]s)?|registergericht|registro\\s+mercantil"
            "(?<![\\p{L}0-9])(?:$words|(?:$placed)(?:[\\s,:]+\\p{L}[\\p{L}'’-]*){0,3})" +
                "(?:[\\s.\\-/]*(?:$TAX_QUALIFIERS)(?!\\p{L}))*[\\s.,]*[:#]?\\s*$"
        }

        /** An order's words, and those for a number, in the door's languages and a few more. */
        private const val ORDER_WORDS =
            "orders?|ordre|bestellung|bestelling|bestell|bestel|best[äa]llning|bestilling|auftrag|commande|ordine|pedido|orden|" +
                "zam[óo]wieni[ae]|objedn[áa]vk[ay]|tilaus|rendel[ée]s|comand[aă]|заказа?"
        private const val ORDER_NUMBER_WORDS =
            "numbers?|no|nr|nummer|numero|num[ée]ro|n[úu]mero|numer|n[°º]|n\\.?º|id|ref|reference|č|номер|szám"

        /**
         * A shop's order label, in the door's languages and a few more: "Order #", "Bestelling", "Bestellnummer:", "N° de
         * commande :", "número de pedido", "nr zamówienia". A number right after one is the order's, whatever carrier its
         * shape fits, as DTDC's "N" and eight digits. "Encomenda" is left out: it names a parcel in Brazil
         * (`ORDER_LABEL` in src/peek/lookup/reading.ts).
         */
        private const val orderLabelPattern =
            "(?<![\\p{L}0-9])(?:(?:$ORDER_NUMBER_WORDS)[\\s.]*(?:(?:de|du|del|do|da|di|of)\\s+|d['’]\\s*)?)?(?:$ORDER_WORDS)" +
                "(?:s?(?:nummer|nr|numero|szám))?(?:[\\s.\\-/]*(?:$ORDER_NUMBER_WORDS)(?![\\p{L}]))*[\\s.]*[:#]?\\s*$"

        /**
         * A tracking number's label that names the order it is for: "Tracking number for your order:", "Numéro de suivi de
         * votre commande :", "Die Sendungsnummer Ihrer Bestellung lautet". The number after it is the parcel's. The order's
         * own number may follow its word instead ("Tracking number for order 12345: …"), or a second label ("Tracking code
         * and order:"), and both stay as written (`TRACKING_LABEL_OF_ORDER` in src/peek/lookup/reading.ts).
         */
        private val trackingLabelOfOrderPattern: String = run {
            val words = listOf(
                "track(?:ing)?[\\s-]*(?:numbers?|no\\.?|nr\\.?|codes?|id)",
                "(?:sendungs(?:verfolgungs)?|tracking|zendings?|track\\s*(?:&|and|en)\\s*trace)[\\s-]*(?:nummer|nr\\.?|code)",
                "(?:num[ée]ro|n[°º]|code)\\s+de\\s+suivi",
                "(?:n[úu]mero|c[óo]digo|n[°º])\\s+de\\s+(?:seguimiento|rastreo|gu[íi]a|env[íi]o|rastreio|rastreamento|seguimento)",
                "(?:numero|codice)\\s+(?:di\\s+)?(?:tracciamento|tracking|spedizione)",
                "numer\\s+(?:śledzenia|przesyłki)",
                "трек(?:инг)?[\\s-]?(?:номер|код)", "номер\\s+(?:для\\s+)?отслеживания",
            ).joinToString("|")
            "(?<![\\p{L}0-9])($words)" +
                "(?:\\s+(?!(?:and|or|und|oder|et|ou|y|o|e|i|en|lub|и|или|$ORDER_NUMBER_WORDS)(?!\\p{L}))\\p{L}{1,10}){0,3}\\s+(?:\\p{L}{1,4}['’])?" +
                "(?:$ORDER_WORDS)(?=\\s*[:：]|\\s+(?:is|est|es|ist|lautet|è|é|jest)\\s)"
        }

        /** A line whose tracking number's label no longer names its order. */
        private fun withoutLabelsOrder(line: String): String =
            CatalogExpressions.keepingFirstGroup(trackingLabelOfOrderPattern, line, caseInsensitive = true) ?: line

        /** Whether the number starting at `index` of a text follows a tax number's or a company register's label on its line. */
        private fun followsTaxLabel(text: String, index: Int): Boolean {
            val lineStart = text.lastIndexOf('\n', index - 1) + 1
            val before = text.substring(maxOf(lineStart, index - 48), index)
            return matches(before, taxLabelPattern, caseInsensitive = true) || matches(before, registerLabelPattern, caseInsensitive = true)
        }

        /**
         * A phone's label: "Tel.:", "Telefon", "Fon", "Fax", "Mobil", or an address footer's one letter, "T:", "F." or "M:",
         * with a country's code after it if any ("+49 (0)"). A number right after one is the phone's, whatever courier's shape
         * its digits fit, as NACEX's four digits, a slash and eight, which is how Germany writes an area code and a number
         * (`PHONE_LABEL` in src/peek/lookup/reading.ts).
         */
        private const val phoneLabelPattern =
            "(?<![\\p{L}0-9])(?:(?:t[eé]l(?:[eé]fono|[eé]phone|efon[eo]?|efoon)?|phone|fon|fax|hotline|mobile?|handy|whatsapp)\\s*[.:]{0,2}|" +
                "[tfm]\\s*[.:]{1,2})\\s*(?:\\+[0-9\\s()]*)?$"

        /** Whether the number starting at `index` of a line follows an order's label on it. */
        private fun followsOrderLabel(line: String, index: Int): Boolean =
            matches(line.substring(maxOf(0, index - 48), index), orderLabelPattern, caseInsensitive = true)

        /**
         * Whether the number starting at `index` of a line is another number's, by the label before it: a tax number's, an
         * order's or a phone's.
         */
        private fun followsOtherLabel(line: String, index: Int): Boolean =
            followsTaxLabel(line, index) || followsOrderLabel(line, index) ||
                matches(line.substring(maxOf(0, index - 32), index), phoneLabelPattern, caseInsensitive = true)

        /** Each country's IBAN length (ISO 13616), for the countries whose shops and carriers print one. */
        private val ibanLengths = mapOf(
            "AD" to 24, "AT" to 20, "BE" to 16, "BG" to 22, "CH" to 21, "CY" to 28, "CZ" to 24, "DE" to 22, "DK" to 18, "EE" to 20,
            "ES" to 24, "FI" to 18, "FO" to 18, "FR" to 27, "GB" to 22, "GI" to 23, "GL" to 18, "GR" to 27, "HR" to 21, "HU" to 28,
            "IE" to 22, "IS" to 26, "IT" to 27, "LI" to 21, "LT" to 20, "LU" to 20, "LV" to 21, "MC" to 27, "MT" to 31, "NL" to 18,
            "NO" to 15, "PL" to 28, "PT" to 25, "RO" to 24, "SE" to 24, "SI" to 19, "SK" to 24, "SM" to 27,
        )

        /** Where an IBAN may start: a country's two letters and two digits, after no letter, digit or underscore. */
        private val ibanStart = Regex("(?<![A-Za-z0-9_])[A-Z]{2}[0-9]{2}")

        /** An IBAN's check digits hold when, its first four characters moved to its end and its letters read as 10 to 35, 97 leaves 1. */
        private fun ibanChecks(iban: String): Boolean {
            var rest = 0
            for (character in iban.substring(4) + iban.substring(0, 4)) {
                val value = Character.digit(character, 36)
                rest = (if (value > 9) rest * 100 + value else rest * 10 + value) % 97
            }
            return rest == 1
        }

        /**
         * A line without its bank account numbers, each set apart by as many spaces (`withoutBankAccounts` in
         * src/peek/lookup/reading.ts). An IBAN printed in groups of four ("BE68 5390 0754 7034") starts with a country,
         * two digits and ten more, which is the shape of Amazon's numbers, and a shop's footer prints one after its
         * bank's name, which is no label the readers know. Only an IBAN as long as its country's, whose check digits
         * hold, is set apart.
         */
        private fun withoutBankAccounts(line: String): String {
            fun Char.ibanCharacter() = this in 'A'..'Z' || this in '0'..'9'
            var out = line
            for (start in ibanStart.findAll(line)) {
                val length = ibanLengths[start.value.take(2)] ?: continue
                var index = start.range.first
                val taken = StringBuilder()
                while (index < line.length && taken.length < length) {
                    val character = line[index]
                    if (character.ibanCharacter()) {
                        taken.append(character)
                    } else if (character != ' ' || taken.length % 4 != 0 || line.getOrNull(index + 1)?.ibanCharacter() != true) {
                        // Only one space between groups of four.
                        break
                    }
                    index += 1
                }
                val after = line.getOrNull(index)
                val ends = after == null || !(after in 'A'..'Z' || after in 'a'..'z' || after in '0'..'9')
                if (taken.length == length && ends && ibanChecks(taken.toString())) {
                    out = out.substring(0, start.range.first) + " ".repeat(index - start.range.first) + out.substring(index)
                }
            }
            return out
        }

        /** The two-letter codes a US address writes before its ZIP code: the states, DC, the territories and military mail. */
        private const val US_STATES = "AL|AK|AZ|AR|CA|CO|CT|DE|FL|GA|HI|ID|IL|IN|IA|KS|KY|LA|ME|MD|MA|MI|MN|MS|MO|MT|NE|NV|NH|NJ|NM|NY" +
            "|NC|ND|OH|OK|OR|PA|RI|SC|SD|TN|TX|UT|VT|VA|WA|WV|WI|WY|DC|PR|VI|GU|AS|MP|AA|AE|AP"

        /**
         * A US address's state and ZIP+4 ("Springfield, IL 62704-1234 US"): with the country after it, its letters and
         * nine digits read as a UPU number whenever the ninth digit happens to be the check digit (`US_STATE_ZIP` in
         * src/peek/lookup/reading.ts).
         */
        private const val US_STATE_ZIP = "(?<![\\p{L}\\p{N}])(?:$US_STATES)[ \\t]+[0-9]{5}-[0-9]{4}(?![\\p{L}\\p{N}-])"

        /** A line without its bank accounts ([withoutBankAccounts]) and US states with their ZIP+4, no part of a parcel's number. */
        private fun withoutAccounts(line: String): String = blanking(US_STATE_ZIP, withoutBankAccounts(line))

        /**
         * An underscore at a word's edge, as a mail app's plain text marks a link's words ("_1234567890[https://…]") or
         * italics ("_Sendungsnummer:_"): no part of the number it touches. One inside a word ("VIR_TR") stays
         * (`EDGE_UNDERSCORE` in src/peek/lookup/reading.ts).
         */
        private const val EDGE_UNDERSCORE = "(?<![\\p{L}\\p{N}_])_+(?=[\\p{L}\\p{N}])|(?<=[\\p{L}\\p{N}])_+(?![\\p{L}\\p{N}_])"

        /**
         * A shipping date's label and its eight digits: some of its words also introduce a parcel's number
         * (`SHIPPING_DATE` in src/peek/lookup/reading.ts).
         */
        private const val SHIPPING_DATE =
            "\\b(?:date\\s+d['’]envoi|fecha\\s+de\\s+env[ií]o|shipping\\s+date|ship\\s+date)\\s*[:：-]?\\s*[0-9]{8}\\b"

        /**
         * A line's words, as the shared reader reads them: without its links, the underscores that mark its words' edges,
         * the order a tracking number's label names, its accounts ([withoutAccounts]) and its shipping date.
         */
        private fun lineWords(line: String): String {
            val words = blanking(EDGE_UNDERSCORE, blanking(linkPattern, line, caseInsensitive = true))
            return blanking(SHIPPING_DATE, withoutAccounts(withoutLabelsOrder(words)), caseInsensitive = true)
        }

        /**
         * A date that opens a candidate, or is all of it: "2026-09-30 23" of "2026-09-30 23:59" (`OPENING_DATE` in
         * src/peek/lookup/reading.ts).
         */
        private const val OPENING_DATE =
            "^(?:[0-9]{1,2}([./-])[0-9]{1,2}\\1[0-9]{4}|[0-9]{4}([./-])[0-9]{1,2}\\2[0-9]{1,2})(?=\\s|$)"

        /** Letters a scanner or a tired eye reads where a label prints a digit, and the other way around. */
        private val digitForLetter: Map<String, String> by lazy { characters(readingRules?.lookalikes?.digitForLetter) }
        private val letterForDigit: Map<String, String> by lazy { characters(readingRules?.lookalikes?.letterForDigit) }

        private fun characters(map: Map<String, String>?): Map<String, String> = buildMap {
            for ((key, value) in map ?: emptyMap()) {
                val first = key.characters().firstOrNull() ?: continue
                put(first, value.characters().firstOrNull() ?: continue)
            }
        }

        /** The shop whose order number a text holds. */
        fun orderShop(text: String): OrderShop? =
            orderNumbers.firstOrNull { matches(text, it.pattern, caseInsensitive = true) }?.shop

        /** Whether a normalized number no carrier answered for looks like a shop's order number, Shein's package
         * number, a shop's order reference or a shipping container's, starts like one carrier's numbers with one
         * character too few or too many, or a post's with one digit, or is shorter than tracking numbers are: the
         * parcel says so instead of waiting for a carrier. */
        fun nonTrackingShape(normalized: String, catalog: CarrierCatalog = shared): NonTrackingShape? {
            val shop = orderShop(normalized)?.rawValue
                ?: storedOrderNumbers.firstOrNull { matches(normalized, it.pattern) }?.shop
            if (shop != null) return NonTrackingShape.Order(shop)
            if (sheinPackagePattern?.let { matches(normalized, it) } == true) return NonTrackingShape.SheinPackage
            if (isOrderReference(normalized)) return NonTrackingShape.OrderReference
            if (isContainerNumber(normalized)) return NonTrackingShape.Container
            catalog.mistypedNumber(normalized)?.let { return it }
            return if (normalized.characterCount < 8) NonTrackingShape.Short else null
        }

        /** What a parcel's own note says of a number no carrier answered for: `nonTrackingShape`'s, or a shop's order
         * number by a shape that keeps no text's number from being looked up, as some carriers' numbers fit it too
         * (`unansweredShape` in src/peek/lookup/reading.ts). */
        fun unansweredShape(normalized: String, catalog: CarrierCatalog = shared): NonTrackingShape? =
            unansweredOrder(normalized) ?: nonTrackingShape(normalized, catalog)

        /** A character, digit or class of a detection rule, taken once or a set number of times. */
        private const val RULE_PART = """(?:\\d|\[[^\]\\]+\]|[A-Z0-9])(?:\{\d+\})?"""

        /** A high-confidence detection rule of one length, written as such parts (`^1Z[A-Z0-9]{16}$`), and at most
         * leaving out some numbers of that length (`^JTDE(?!\d{2}00)\d{12}$`). A rule of several lengths, with a
         * lookahead that sets the length or with alternatives doesn't say how long its carrier's numbers are. */
        private const val ONE_LENGTH_RULE = """^\^(?:$RULE_PART|\(\?!(?:$RULE_PART)+\))+\$$"""

        /** The characters a rule of one length spells out at its start, at least two and one of them a letter, so
         * that a number starting with them is most likely that carrier's; null for any other rule. */
        private fun spelledStart(pattern: String): String? {
            if (!matches(pattern, ONE_LENGTH_RULE)) return null
            var start = pattern.drop(1).takeWhile { it in 'A'..'Z' || it in '0'..'9' }
            // A character a count follows is not spelled once.
            if (start.isNotEmpty() && pattern.getOrNull(start.length + 1) == '{') start = start.dropLast(1)
            return if (start.length >= 2 && start.any { it in 'A'..'Z' }) start else null
        }

        private const val NUMBER_CHARACTERS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ"

        /** The international postal shape (S10) with a digit too few or too many: two letters, 8 or 10 digits, two
         * letters. */
        private const val POSTAL_DIGIT_OFF = """^[A-Z]{2}(?:\d{8}|\d{10})[A-Z]{2}$"""

        /** Check digits the posts' international numbers (S10) and those starting with their serial carry: the ones
         * looked up with what read as a digit typed twice were right as typed. */
        private val POSTAL_CHECKSUMS = setOf("s10", "s10-serial")

        /** The numbers left by taking out one digit of two identical neighbours, each once: what a digit typed twice
         * was. */
        fun doubledDigitReadings(number: String): List<String> = (0 until number.length - 1)
            .filter { number[it] in '0'..'9' && number[it] == number[it + 1] }
            .map { number.removeRange(it, it + 1) }
            .distinct()

        /** Whether leaving out one character after the rule's start, or adding one, makes the number fit the rule. */
        private fun oneCharacterOff(number: String, start: String, pattern: String): NonTrackingShape.Change? {
            if (!number.startsWith(start) || matches(number, pattern)) return null
            for (index in start.length..number.length) {
                val before = number.substring(0, index)
                val after = number.substring(index)
                if (after.isNotEmpty() && matches(before + after.substring(1), pattern)) return NonTrackingShape.Change.Extra
                if (NUMBER_CHARACTERS.any { matches(before + it + after, pattern) }) return NonTrackingShape.Change.Missing
            }
            return null
        }

        /** ISO 6346's letter values: 10 for A and up from there, leaving out 11, 22 and 33. */
        private val containerLetterValues = (10..38).filter { it % 11 != 0 }

        /** Whether a normalized number is a shipping container's (ISO 6346): its owner's three letters, U for a
         * freight container, six digits and a check digit that adds up. No carrier issues one for a parcel. */
        fun isContainerNumber(normalized: String): Boolean {
            if (!matches(normalized, "^[A-Z]{3}U[0-9]{7}$")) return false
            var sum = 0
            for (index in 0 until 10) {
                val character = normalized[index]
                sum += (if (index < 4) containerLetterValues[character - 'A'] else character - '0') shl index
            }
            return sum % 11 % 10 == normalized[10] - '0'
        }

        /** The text without its order numbers, so that no part of one is read as a tracking number. */
        private fun withoutOrders(text: String): String =
            orderNumbers.fold(text) { rest, order -> blanking(order.pattern, rest, caseInsensitive = true) }

        /** A percent escape however often its link was encoded again inside another one: "%3D", "%253D". */
        private const val nestedEscape = "%(?:25)*[0-9A-F]{2}"
        private val beforeOrder = Regex("^[^A-Za-z0-9]")

        /**
         * Whether a number read out of a text or a link is only a part of a shop's order number there (`partOfOrder` in
         * src/peek/lookup/reading.ts): a carrier's shape claims the 14 digits of some of Amazon's "402-0000000-0000000"
         * and "D01-0000000-0000000" for certain.
         */
        private fun isPartOfOrder(number: String, text: String): Boolean {
            val part = normalize(number)
            val plain = blanking(nestedEscape, text, caseInsensitive = true)
            return orderNumbers.any { order ->
                matchesIn(plain, order.pattern, caseInsensitive = true).any { written ->
                    // A pattern takes the character before the number too, a link's "=" for one.
                    val whole = normalize(written.replace(beforeOrder, ""))
                    whole.length > part.length && part in whole
                }
            }
        }

        /** The text with a space for each match of the pattern. */
        private fun blanking(pattern: String, text: String, caseInsensitive: Boolean = false): String =
            CatalogExpressions.replacing(pattern, text, " ", caseInsensitive) ?: text

        fun format(raw: String, carrier: CarrierId? = null): String {
            val value = normalize(raw)
            if (carrier == CarrierId.Postlogistics) {
                val printed = raw.trimmingWhitespacesAndNewlines()
                if (matches(printed, "^[0-9]{11}$")) return "${printed.take(8)}-${printed.takeLast(3)}"
                return printed
            }
            val characters = value.characters()
            fun slice(from: Int, to: Int = characters.size) = characters.subList(from, to).joinToString("")
            if (matches(value, "^99990\\d{8}$")) return "${slice(0, 3)}.${slice(3, 5)}.${slice(5)}"
            if (matches(value, "^\\d{18}$")) return "${slice(0, 2)}.${slice(2, 4)}.${slice(4, 10)}.${slice(10)}"
            return value
        }

        /** A label, and what can stand between it and its number, as the shared engine reads it (`LABEL`). "No" and "ID" also start
         * numbers, so they belong to the label only when they stand apart from what follows. A tracking label can
         * name its number a code, "Tracking-Code:"; a parcel's code can be a locker's pickup code, so "code" names it
         * only after "tracking". Other languages name the parcel or its tracking, with a word for its number before
         * or after, "numéro de suivi", "Sendung Nr.", "numer przesyłki", or join the two, "Sendungsnummer"; a
         * customer service line is no label: "Service colis : 01 23 45 67 89". Russian: "трек-номер", "номер
         * отправления", "почтовый идентификатор", "ШПИ". Chinese has no space between words, so its label needs none,
         * and never a bare "单号", which ends "订单号", an order number. An email's template can print its separator
         * twice, and Chinese and Japanese text a full-width colon. */
        private val labelPattern: String = run {
            val suffix = "(?:numbers?(?:\\s?\\(s\\))?(?!\\p{L})|no\\.|(?:no|id)(?![\\p{L}0-9.]))"
            val trackingCode = "(?:\\s*|-)codes?(?!\\p{L})"
            val parcelWords = "suivi|colis|envoi|exp[eé]dition|sendung|paket|pakket|zending|seguimiento|rastreo|env[ií]o|paquete" +
                "|gu[ií]a|tracciamento|spedizione|pacco|rastreio|rastreamento|encomenda|przesy[lł]k[ai]|paczk[ai]"
            val numberWords = "num[eé]ro|n[uú]mero|numer|nummer|nr\\.?|n\\.?\\s?[°º]"
            val nameWord = nameWordPattern
            val russian = "(?<!\\p{L})(?:трек(?:инг)?[-\\s]?(?:номер|код)[а-яё]{0,3}" +
                "|номер[а-яё]{0,2}\\s+(?:для\\s+)?(?:отслеживания|отправления|посылки|почтового\\s+отправления)" +
                "|почтов(?:ый|ого|ым)\\s+идентификатор[а-яё]{0,2}|шпи)(?!\\p{L})"
            val chinese = "(?:(?:运|運|快递|快遞|物流|包裹)(?:单|單)(?:号|號|编号|編號)|(?:运|運)(?:单|單)" +
                "|(?<!取)(?:快递|快遞|包裹)(?:号码|號碼|号|號)" +
                "|(?:追踪|追蹤|跟踪|跟蹤)(?:单号|單號|号码|號碼|编号|編號|号|號|码|碼))(?:\\s*(?:是|为|為))?"
            // Words that name the parcel's number only beside a word for it: "Número de expedición", where "Fecha de
            // expedición" dates it, "Consignment No.", "Shipping number", "Sendungs-Nr.", "Pakketnummer".
            val numberLabel = listOf(
                "consignment\\s+$suffix", "shipping\\s+(?:numbers?(?:\\s?\\(s\\))?(?!\\p{L})|no\\.)",
                "(?:sendungs|paket(?:schein)?|(?:sendungs)?verfolgungs|zendings?|pakket|verzend)[\\s-]?(?:nummer|nr\\.?)(?!\\p{L})",
                "(?:(?:$numberWords)\\s*(?:della\\s+|di\\s+)?)?lettera\\s+di\\s+vettura(?!\\p{L})(?:\\s*(?:$numberWords))?",
                "(?:$numberWords)\\s*(?:de\\s+)?expedici[oó]n(?!\\p{L})",
                "(?:$numberWords|c[oó]digo)\\s*(?:de\\s+)?seguimento(?!\\p{L})",
                "(?:$numberWords)\\s*(?:listu\\s+przewozowego|[śs]ledzenia)(?!\\p{L})",
                "номер\\p{L}{0,2}\\s+(?:для\\s+)?(?:відстеження|відправлення|посилки)(?!\\p{L})",
            ).joinToString("|")
            // "Track & Trace", "Track-en-trace".
            val trackAndTrace = "track[\\s-]*(?:&(?:amp;)?|\\+|and|en|und)[\\s-]*trace"
            // Labels a phone number, a shop's own number or a short code follows as well as a parcel's: the service line
            // under "Sendungsverfolgung:", a goods note's "Номер накладной". `followsWideLabel` says which numbers they
            // introduce. "Barcode" and "Localizador" are none of them: a product's, a ticket's and a booking's are digits alike.
            val wideLabel = listOf(
                "(?:tracking\\s+(?:information|details|link)|sendungsverfolgung|ldv|[śs]ledzenie|$trackAndTrace)(?=\\s*[:：])",
                "(?:sendungs-?(?:id|code)|identcode)(?!\\p{L})",
                "(?:$numberWords)\\s*(?:di\\s+tracciabilit[àa]|nadania)(?!\\p{L})",
                "номер\\p{L}{0,2}\\s+(?:накладно[йї]|ттн)(?!\\p{L})",
            ).joinToString("|")
            "(?:(?<!\\p{L})(?<wide>$wideLabel)|(?<!\\p{L})(?:$numberLabel)" +
                "|(?<!\\p{L})$trackAndTrace(?:$trackingCode|[\\s-]*(?:$suffix|(?:nummer|nr\\.?)(?!\\p{L})))" +
                // "Tracking-Nr.", but no "tracking-id": a mailing tool's own id stands after it.
                "|track(?:ing)?(?:\\s*$suffix|[\\s-]*(?:nummer|nr\\.?)(?!\\p{L})|$trackingCode" +
                "|\\s+ref(?:erences?|\\.)?(?!\\p{L})(?:\\s+$suffix)?|(?!\\p{L}))" +
                "|(?:parcel|package|shipment|waybill|awb)(?:\\s+(?:tracking(?!\\p{L})|$suffix)|(?!\\p{L}))" +
                "|(?<!service\\s{1,3})(?:(?:$numberWords)\\s*(?:(?:de|du|di|del|do|da)\\s+|d')?)?(?:$parcelWords)(?!\\p{L})" +
                "(?:\\s*(?:$numberWords))?" +
                "|$russian|$chinese" +
                // A joined word is read from its start: a later start in the same word reads no more.
                "|(?<!\\p{L})sendungsreferenz(?!\\p{L})" +
                "|(?<!\\p{L})\\p{L}*(?:sendungs|paket|tracking|zending)nummer)" +
                // A carrier's name can stand between a label and its number, before the word for the number or the
                // separator: "N° de suivi DPD :", "Sendungsnummer DHL:", read as few words as the label needs.
                "(?:\\s+(?<carrier>$nameWord(?:\\s+$nameWord){0,2}?)(?:\\s*(?:$numberWords))?)??" +
                // A label can add in brackets what else its number is called, or whose it is: "Tracking Number (AWB):".
                "(?:\\s*[(\\[](?<bracketed>$nameWord(?:\\s$nameWord){0,2})[)\\]])?" +
                "(?:\\s+(?:is|est|es|ist|lautet|è|é|jest)(?:\\s+(?:le|el|il|o))?(?![\\p{L}0-9]))?\\s*(?:[:：#-]\\s*){0,2}"
        }

        /** A number a label introduces (`LABELLED_NUMBER`). The token holds a digit, so a label followed by a plain word
         * does not end the search, and groups printed apart may follow it: "1Z 999 AA1 01 2345 6784". */
        private val labelledNumberPattern: String = labelPattern +
            "(?<number>(?=[A-Z0-9.-]{0,39}[0-9])(?:[A-Z0-9][A-Z0-9.-]{3,39}|[A-Z0-9][A-Z0-9.-]{1,2}(?=\\s[A-Z0-9]*[0-9]))" +
            "(?:\\s[A-Z0-9]{2,6}(?![\\p{L}0-9]))*)"

        /** The groups a label's number can be printed in when letters stand apart from it, or its last groups are of one
         * character or of many (`LABELLED_GROUPS`): "Z 123 4567 890", "6A 12345 67890 5". `labelledGroups` says which make
         * a number. */
        private val labelledGroupsPattern: String =
            labelPattern + "(?<groups>[A-Z0-9]{1,14}(?: [A-Z0-9]{1,14}){1,8})(?![\\p{L}0-9]|[.,:/-][0-9])"

        /** A waybill's names, which a label's brackets can add and the search reads past, as it does a carrier's name the
         * catalog knows: "(order)" makes it another number's label. */
        private const val bracketedLabelPattern =
            "^(?:awb|(?:air\\s?)?way\\s?bill|consignment|docket|tracking)(?:\\s(?:no|number|id|code))?$"

        /** A phone number written whole: at home, from abroad ("0049…"), or toll-free in North America and Russia. */
        private const val phoneDigitsPattern = "^(?:0[0-9]{8,12}|00[1-9][0-9]{8,12}|1?8(?:00|33|44|55|66|77|88)[0-9]{7}|8800[0-9]{7})$"

        /** A page's name: words in small letters joined by hyphens, then a short number. No carrier writes its number so. */
        private const val pageNamePattern = "^[a-z]+(?:-[a-z]+)*-[0-9]{1,3}$"

        /** Labels of letters, digits and inner hyphens joined by dots, the last of letters alone: a host name, which is
         * never a tracking number, though a mailing tool's click domain can put one after a tracking word:
         * "clicktracking-ab1.email-example.com" (the scraper's `isHostName`). */
        private fun readsAsHostName(token: String): Boolean =
            matches(token, "^(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\\.)+[A-Za-z]{2,63}$")

        /** Letters and digits, with one underscore inside as Better Trucks writes its BTS_ numbers, or NACEX's agency and
         * shipment joined by a slash. */
        private fun shaped(value: String): Boolean =
            value.characterCount in 4..40 && (matches(value, "^[A-Z0-9]+(?:_[A-Z0-9]+)?$") || matches(value, "^\\d{4}/\\d{8}$"))

        /** A number pulled out of prose always holds a digit: a word there is not a number. */
        private fun validInText(raw: String): Boolean {
            val value = normalize(raw)
            return shaped(value) && matches(value, "\\d")
        }

        private fun urlEncode(value: String): String = value.addingPercentEncoding(UrlComponents.URL_QUERY_ALLOWED)

        /** A postcode as `encodeURIComponent` writes it, so that it stays one value of the link. */
        private val POSTCODE_ALLOWED = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_.!~*'()".toSet()

        /**
         * A Colis Privé recipient postcode as its page takes it after the number (the scraper's `colisPrivePostcode`):
         * France's five digits, or Belgium's or Luxembourg's four, bare or after B or L. A written country prefix
         * (B-1000, LU 1234) becomes that letter. Null for anything else.
         */
        internal fun colisPrivePostcode(value: String): String? {
            val text = value.uppercased().removingWhitespace()
            if (foundationMatches(text, "^(?:0[1-9]|[1-8][0-9]|9[0-5]|97|98)[0-9]{3}$")) return text
            if (!foundationMatches(text, "^(?:(?:BE?|LU?)-?)?[1-9][0-9]{3}$")) return null
            return text.take(1).filter { it.isLetter() } + text.takeLast(4)
        }

        /**
         * The carrier's page for the number, in the form it takes (`trackingUrlForms`); with a postcode, the page that has
         * it filled in, where the carrier has one. Amazon's and Yanwen's links, and Colis Privé's postcode, are not in the
         * data.
         */
        private fun renderTrackingUrl(
            definition: CarrierDefinition,
            carrier: CarrierId,
            trackingNumber: String,
            postcode: String? = null,
        ): String? {
            if (carrier == CarrierId.AmazonLogistics) return amazonOrdersUrl(trackingNumber)
            if (carrier == CarrierId.AmazonShipping) return amazonShippingUrl(trackingNumber)
            val template = definition.trackingUrlTemplate ?: return null
            val normalized = normalize(trackingNumber)
            // Yanwen's page shows a parcel only under the signature its form makes; without it, it is the form with the
            // number in it. The constant is in the page's public script.
            if (carrier == CarrierId.Yanwen) {
                val signature = MessageDigest.getInstance("MD5")
                    .digest("${normalized}00#78a13&ba6c;73LOL".toByteArray(Charsets.UTF_8))
                    .joinToString("") { "%02x".format(it) }
                return "https://track.yw56.com.cn/en/querydel?nums=${urlEncode(normalized)}&cyp=$signature"
            }
            val form = definition.trackingUrlForms?.firstOrNull { matches(normalized, it.pattern) }
            // Colis Privé's page takes the postcode at the end of a 12-character number, without a space or a country's
            // second letter. A longer number carries its own.
            val code = if (carrier == CarrierId.ColisPrive) {
                postcode?.takeIf { foundationMatches(normalized, "^[A-Z0-9]{12}$") }?.let(::colisPrivePostcode)
            } else {
                postcode?.trimmingWhitespacesAndNewlines()?.nonEmpty
            }
            val page = form?.url
                ?: code?.let { definition.postcodeTrackingUrlTemplate?.replace("{postcode}", it.addingPercentEncoding(POSTCODE_ALLOWED)) }
                ?: template
            return page.replace("{trackingNumber}", urlEncode(form?.let { formNumber(it, normalized) } ?: trackingNumber))
        }

        /** The number as the form's page takes it. */
        private fun formNumber(form: CarrierDefinition.TrackingUrlForm, normalized: String): String {
            val number = form.number?.let { foundationReplacing(normalized, form.pattern, it) } ?: normalized
            return if (form.lowercase == true) number.lowercase() else number
        }

        private fun bundledDefinitions(): Map<CarrierId, CarrierDefinition> = try {
            val data = SharedResources.open("CarrierCatalog.json").use { it.readBytes() }
            validatedDefinitions(decodeContract(data).carriers)
        } catch (_: Exception) {
            fallbackDefinitions
        }

        private fun cachedContract(file: File?): Initial? {
            file ?: return null
            return try {
                val record = parseObject(file.readBytes())
                val etag = when (val value = record["etag"]) {
                    null, JsonNull -> null
                    is JsonPrimitive -> if (value.isString) value.content else throw CatalogException()
                    else -> throw CatalogException()
                }
                val contract = contract(record.getValue("contract").jsonObject)
                Initial(validatedDefinitions(contract.carriers), etag, contract.guidePages, contract.carrierPages)
            } catch (_: Exception) {
                null
            }
        }

        /** The bytes as JSON text: a catalog that is not UTF-8 is no catalog. */
        private fun parseObject(data: ByteArray): JsonObject {
            val text = Charsets.UTF_8.newDecoder()
                .onMalformedInput(CodingErrorAction.REPORT)
                .onUnmappableCharacter(CodingErrorAction.REPORT)
                .decode(ByteBuffer.wrap(data)).toString()
            return ApiJson.parseToJsonElement(text).jsonObject
        }

        private fun decodeContract(data: ByteArray): Contract = contract(parseObject(data))

        /** One carrier at a time: a newer catalog may write one in a way this build cannot read. */
        private fun contract(json: JsonObject): Contract {
            val entries = json.getValue("x-carriers").jsonObject
            val carriers = LinkedHashMap<String, CarrierDefinition>()
            val unreadable = LinkedHashSet<String>()
            for ((key, entry) in entries) {
                try {
                    carriers[key] = ApiJson.decodeFromJsonElement(CarrierDefinition.serializer(), entry)
                } catch (_: Exception) {
                    unreadable += key
                }
            }
            // Only `true` itself turns them on.
            val guidePages = (json["guidePages"] as? JsonPrimitive)?.takeIf { !it.isString }?.booleanOrNull == true
            // One page at a time too, and none where the field isn't an object.
            val carrierPages = (json["carrierPages"] as? JsonObject).orEmpty().mapNotNull { (key, entry) ->
                runCatching { key to ApiJson.decodeFromJsonElement(CarrierSitePage.serializer(), entry) }.getOrNull()
            }.toMap()
            return Contract(carriers, unreadable, guidePages, carrierPages)
        }

        private fun encodeCarriers(carriers: Map<String, CarrierDefinition>): JsonObject =
            JsonObject(carriers.mapValues { ApiJson.encodeToJsonElement(CarrierDefinition.serializer(), it.value) })

        private fun validatedDefinitions(carriers: Map<String, CarrierDefinition>): Map<CarrierId, CarrierDefinition> {
            val definitions = LinkedHashMap<CarrierId, CarrierDefinition>()
            for ((key, value) in carriers) {
                if (matches(key, "^[a-z0-9]+(?:-[a-z0-9]+)*$") && key.characterCount <= 64) definitions[CarrierId(key)] = value
            }
            if (definitions[CarrierId.Unknown] == null || definitions.values.none { it.selectable }) throw CatalogException()
            return definitions
        }

        val emptyMatch = TrackingInputMatch(
            trackingNumber = "",
            carrier = CarrierId.Unknown,
            confidence = CarrierMatch.Confidence.None,
            candidates = emptyList(),
            trackingUrl = null,
            source = TrackingInputMatch.Source.None,
        )

        private val fallbackDefinitions: Map<CarrierId, CarrierDefinition> by lazy {
            mapOf(
                CarrierId.Unknown to CarrierDefinition(
                    displayName = "Unknown carrier",
                    displayNames = mapOf(
                        "en" to "Unknown carrier", "de" to "Paketdienst unbekannt",
                        "fr" to "Transporteur inconnu", "it" to "Corriere sconosciuto",
                    ),
                    trackingSiteName = null,
                    color = CarrierVisualIdentity.defaultCarrierColor,
                    selectable = false,
                    timezone = "UTC",
                    tracking = CarrierDefinition.Tracking(mode = "link-only", adapter = null, requirements = null),
                    trackingUrlTemplate = null,
                    linkRules = emptyList(),
                    detectionRules = emptyList(),
                ),
            )
        }
    }
}
