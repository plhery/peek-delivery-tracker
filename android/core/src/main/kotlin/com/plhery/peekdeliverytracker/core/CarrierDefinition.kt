package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.Parcel
import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable
import kotlinx.serialization.Transient

@Serializable
data class CarrierRequirement(
    val field: Field,
    val validator: String? = null,
    val whenTrackingNumber: String? = null,
    val optional: Boolean? = null,
    /** An optional input the carrier shows more of the parcel with, worth asking for when the parcel has none. */
    val showsMore: Boolean? = null,
    /** The carrier's lookup reads the country the postcode is from, so the field names it; others read the postcode alone. */
    val readsCountry: Boolean? = null,
    /**
     * The carrier's own link that stands for this input, kept by its link rule's `capabilityParams`: Mondial Relay's with
     * the shop's brand, for the postcode.
     */
    val replacedByUrl: String? = null,
    val label: String,
    val type: String,
    val placeholder: String? = null,
    val help: String? = null,
    val pattern: String? = null,
    val maxLength: Int? = null,
    val inputMode: String? = null,
    val autoComplete: String? = null,
) {
    @Serializable
    enum class Field(val rawValue: String) {
        @SerialName("trackingUrl") TrackingUrl("trackingUrl"),
        @SerialName("dpdPostcode") DpdPostcode("dpdPostcode"),

        /** The last 4 digits of the recipient's or sender's phone, which J&T Express Mexico and China show a parcel with. */
        @SerialName("phoneDigits") PhoneDigits("phoneDigits"),

        /** The house number of the delivery address, which trans-o-flex shows a parcel with beside the postcode. */
        @SerialName("houseNumber") HouseNumber("houseNumber");

        companion object {
            fun fromRawValue(rawValue: String): Field? = entries.firstOrNull { it.rawValue == rawValue }
        }
    }

    fun normalizedValue(rawValue: String): String {
        var value = rawValue.trimmingWhitespacesAndNewlines()
        if (inputMode == "numeric") {
            value = value.filteringNumbers()
        } else if (validator == "paackPostcode") {
            value = value.uppercase().removingWhitespace()
        } else if (takesAnyPostcode) {
            // As the country writes it: capitals, one space between groups.
            value = value.uppercase().splitOnWhitespace().joinToString(" ")
        } else if (field == Field.HouseNumber) {
            // "12  a" is "12 a"; its letters stay as typed.
            value = value.splitOnWhitespace().joinToString(" ")
        }
        if (maxLength != null && field != Field.HouseNumber) {
            value = value.characterPrefix(maxLength)
        }
        return value
    }

    /** The carrier delivers abroad too and takes any country's postcode. */
    val takesAnyPostcode: Boolean get() = validator == "internationalPostcode"

    /**
     * The value a field keeps while it is typed: `normalizedValue`, with the space a postcode in two groups
     * ("SW1A 1AA") needs before its second group. A house number stays as typed ("12 a"), as long as its field holds.
     */
    fun typedValue(rawValue: String): String {
        if (field == Field.HouseNumber) return if (maxLength != null) rawValue.characterPrefix(maxLength) else rawValue
        val value = normalizedValue(rawValue)
        if (!takesAnyPostcode || rawValue.lastCharacter()?.isWhitespaceCharacter != true ||
            value.isEmpty() || value.characterCount >= (maxLength ?: Int.MAX_VALUE)
        ) return value
        return "$value "
    }

    /** Number keys first where the example is all digits; letters stay one tap away. */
    fun startsWithNumberKeys(example: String?): Boolean =
        takesAnyPostcode && example?.characters()?.any { it.isLetterCharacter } != true

    /** The parcel can be saved without it; a value that is typed is still checked. */
    val isOptional: Boolean get() = optional == true

    fun accepts(rawValue: String): Boolean {
        var value = rawValue.trimmingWhitespacesAndNewlines()
        if (inputMode == "numeric") {
            value = value.filteringNumbers()
        } else if (field == Field.HouseNumber) {
            value = normalizedValue(value)
        }
        if (value.isEmpty()) return false
        if (maxLength != null && value.characterCount > maxLength) return false
        if (pattern.isNullOrEmpty()) return true
        return CatalogExpressions.foundationMatches(value, pattern)
    }

    fun isSatisfied(rawValue: String): Boolean {
        if (isOptional && rawValue.trimmingWhitespacesAndNewlines().isEmpty()) return true
        return accepts(rawValue)
    }

    /** `isSatisfied` for the tracking link's field: a link that is typed must be a secure web address. */
    fun isSatisfiedByLink(rawValue: String): Boolean {
        val value = normalizedValue(rawValue)
        if (isOptional && value.isEmpty()) return true
        val url = Url.parse(value)
        return accepts(value) && url?.scheme == "https" && url.host != null
    }

    /**
     * The postcode this field suggests for `carrier`, from the postcodes given before in the order they come:
     * the first given to that carrier that fits, otherwise the first given to any carrier that fits, since
     * most parcels go to the same address. Returned as the field takes it.
     */
    fun suggestedPostcode(carrier: CarrierId, given: List<GivenPostcode>): String? {
        val fitting = given.mapNotNull { entry -> fitted(entry.postcode)?.let { entry.carrier to it } }
        return (fitting.firstOrNull { it.first == carrier } ?: fitting.firstOrNull())?.second
    }

    /**
     * A postcode as this field takes it, or nil when it does not fit as written: "1012 AB" is not "1012" in a
     * four-digit field. Like the web, the pattern is tried on the postcode in capitals with single spaces.
     */
    private fun fitted(postcode: String): String? {
        val value = postcode.uppercase().splitOnWhitespace().joinToString(" ")
        if (value.isEmpty()) return null
        val pattern = pattern?.nonEmpty
        if (pattern != null && !CatalogExpressions.foundationMatches(value, pattern)) return null
        return normalizedValue(value)
    }

    companion object {
        /** Any country's postcode, as the service checks one from another country than the carrier's own. */
        const val anyPostcode = "^(?=.{3,12}$)(?=.*[0-9])[A-Za-z0-9]+(?:[ -][A-Za-z0-9]+)*$"
    }
}

/**
 * A postcode given to a carrier for an earlier parcel, or, where [settings], the delivery postcode the account saved in
 * Settings, given to no carrier ([CarrierId.Unknown]) and always with its country ([DeliveryPostcodeSetting.given]).
 */
@Serializable
data class GivenPostcode(
    val carrier: CarrierId,
    val postcode: String,
    val country: String? = null,
    /** The account's Settings postcode, which comes first wherever it fits; never kept on the phone. */
    @Transient val settings: Boolean = false,
) {
    companion object {
        /**
         * What the add sheet suggests from: the delivery postcode saved in Settings (`saved`, an account's only), then
         * the postcodes of the account's parcels, newest parcel first, then the ones this phone remembers, in their
         * order. A parcel's postcode stored without its country is from its carrier's home where its lookup reads the
         * country, as only another country is stored.
         */
        fun candidates(
            parcels: List<Parcel>,
            remembered: List<GivenPostcode>,
            catalog: CarrierCatalog = CarrierCatalog.shared,
            saved: GivenPostcode? = null,
        ): List<GivenPostcode> =
            listOfNotNull(saved) + parcels.sortedWith { left, right -> right.createdAt.compareTo(left.createdAt) }
                .mapNotNull { parcel -> parcel.dpdPostcode?.let { postcode ->
                    val home = if (catalog.readsPostcodeCountry(parcel.carrier)) catalog.homeCountry(parcel.carrier) else null
                    val country = parcel.carrierData?.postcodeCountry?.takeIf { it.postcode == postcode }?.country ?: home
                    GivenPostcode(parcel.carrier, postcode, country)
                } } + remembered
    }
}

@Serializable
data class CarrierDefinition(
    val displayName: String,
    val displayNames: Map<String, String>? = null,
    /** Its names in its readers' own writing (中通快递 for ZTO Express), which the server gives apart (`servedCarriers`). */
    val localNames: Map<String, String>? = null,
    /** Its Latin name, where [displayName] is one of those ([CarrierCatalog.info]). Never in the catalog itself. */
    @Transient val latinName: String? = null,
    /** Other names the carrier is known by, searched by the carrier picker. */
    val aliases: List<String>? = null,
    /** Where it delivers under its own name, home country first. */
    val countries: List<String>? = null,
    val trackingSiteName: String? = null,
    val color: String,
    val selectable: Boolean,
    val timezone: String,
    val tracking: Tracking,
    val trackingUrlTemplate: String? = null,
    /** `trackingUrlTemplate` with the delivery postcode filled in as well, at `{postcode}`, where the page reads it. */
    val postcodeTrackingUrlTemplate: String? = null,
    /** Which numbers a page takes in another form, or another page opens; the first form that fits is used. */
    val trackingUrlForms: List<TrackingUrlForm>? = null,
    /** The carrier's page for typing a number in, linked when a parcel link hides the number. */
    val trackingSearchUrl: String? = null,
    /** The carrier's own help and contact page for someone receiving a parcel, linked once it stops moving. */
    val helpUrl: String? = null,
    /** The parts of the carrier's links that name the page's language, by language, for a site that has it in several. */
    val pageLanguages: List<Map<String, String>>? = null,
    /** The numbers whose journey in the destination country the carrier's tracking leaves out. */
    val hidesDestinationLeg: String? = null,
    val linkRules: List<LinkRule>,
    val detectionRules: List<DetectionRule>,
    /** Short codes valid only where a text names the carrier beside them: detection never reads them. */
    val namedOnlyRules: List<DetectionRule>? = null,
) {
    /** How the carrier's page takes the numbers of one layout that `trackingUrlTemplate` does not open as they are kept. */
    @Serializable
    data class TrackingUrlForm(
        /** The whole normalized number. */
        val pattern: String,
        /** The number as the page takes it, with the pattern's groups at `$1` to `$9`. Null: as it is kept. */
        val number: String? = null,
        /** The page takes the number in lower case only. */
        val lowercase: Boolean? = null,
        /** The page that knows these numbers, in place of both templates. Without `{trackingNumber}` it opens on its form. */
        val url: String? = null,
    )

    @Serializable
    data class Tracking(
        val mode: String,
        val adapter: String? = null,
        val requirements: List<CarrierRequirement>? = null,
        /** The delivery postcode and house number of a carrier whose link the service builds from them ([CarrierAddressForm]). */
        val addressRequirements: List<CarrierRequirement>? = null,
        /** What makes the carrier name the place where a parcel waits ([CarrierCatalog.pickupPostcodeField]). */
        val pickupInput: CarrierRequirement? = null,
        /** Present when the carrier can recognize a number; no two carriers share a rank. */
        val recognitionRank: Int? = null,
        /** The numbers that recognition can answer; the carrier's rules only suggest it for others. */
        val recognitionPattern: String? = null,
        /** Recognition asks the carrier about a bare run of digits only for a country hint among its countries. */
        val recognitionServedCountriesOnly: Boolean? = null,
        val browserRecognitionRank: Int? = null,
        /** The numbers browser recognition asks about; the carrier's rules only suggest it for others. */
        val browserRecognitionPattern: String? = null,
    )

    @Serializable
    data class LinkRule(
        val domains: List<String>,
        val params: List<String>? = null,
        /** Captures the number from the whole query, for portals without named parameters. */
        val query: String? = null,
        val path: String? = null,
        val pathPattern: String? = null,
        val fragment: String? = null,
        val detectFromNumber: Boolean? = null,
        /** Names the carrier only for a number its own rules offer; another number is detected on its own. */
        val ownNumbersOnly: Boolean? = null,
        val keepsCapabilityUrl: Boolean? = null,
        /** Query parameters that make a link worth keeping, as one of them stands for an input (`replacedByUrl`). */
        val capabilityParams: List<String>? = null,
        /** Query parameters that hold the delivery postcode beside the number, as the carrier's own page writes them. */
        val postcodeParams: List<String>? = null,
        /** Captures the delivery postcode from the path. */
        val postcodePath: String? = null,
    )

    @Serializable
    data class DetectionRule(
        val pattern: String,
        val rawPattern: String? = null,
        val confidence: String,
        val checksum: String? = null,
        /** Low-confidence number evidence: the carrier is listed first among suggestions. */
        val preferred: Boolean? = null,
        /** A low-confidence shape that names its carrier only for a number given on its own, never one read out of a text. */
        val standalone: Boolean? = null,
        /** A low-confidence shape too weak to ask its carrier beside the others: it is asked once they have all missed it. */
        val lastResort: Boolean? = null,
        /** A shape whose carrier is asked only for a lookup from its countries, or when a provider names it. */
        val servedCountryLookupsOnly: Boolean? = null,
    )
}

data class CarrierMatch(
    val carrier: CarrierId,
    val confidence: Confidence,
    val candidates: List<CarrierId>,
    /** Candidates a `preferred` rule backs with number evidence, listed first. */
    val preferred: List<CarrierId> = emptyList(),
) {
    enum class Confidence(val rawValue: String) {
        High("high"), Low("low"), None("none");

        companion object {
            fun fromRawValue(rawValue: String): Confidence? = entries.firstOrNull { it.rawValue == rawValue }
        }
    }
}

data class TrackingInputMatch(
    val trackingNumber: String,
    val carrier: CarrierId,
    val confidence: CarrierMatch.Confidence,
    val candidates: List<CarrierId>,
    val trackingUrl: String?,
    val source: Source,
    /** An ID of letters alone that no carrier's rule claims, which Add takes as typed (`readTrackingInput`). */
    val unrecognized: Boolean = false,
    /** The delivery postcode the carrier's own link holds beside the number, in capitals: private, as the number is. */
    val postcode: String? = null,
) {
    enum class Source(val rawValue: String) {
        Number("number"), Link("link"), Text("text"), None("none");

        companion object {
            fun fromRawValue(rawValue: String): Source? = entries.firstOrNull { it.rawValue == rawValue }
        }
    }
}

/** A shop whose order numbers Add tells from tracking numbers, as the front door does (`shared/reading.json`). */
@Serializable
enum class OrderShop(val rawValue: String) {
    @SerialName("amazon") Amazon("amazon"),
    @SerialName("mercadolibre") MercadoLibre("mercadolibre"),
    @SerialName("shein") Shein("shein"),
    @SerialName("shopee") Shopee("shopee"),
    @SerialName("temu") Temu("temu");

    companion object {
        fun fromRawValue(rawValue: String): OrderShop? = entries.firstOrNull { it.rawValue == rawValue }
    }
}

/**
 * What a looked-up number no carrier answered for looks like instead of a tracking number: a shop's order number,
 * Shein's package number, a shop's order reference, a shipping container's, one carrier's with a character missing or
 * one too many, or one shorter than tracking numbers are (`nonTrackingShape` and `unansweredShape` in
 * src/peek/lookup/reading.ts).
 */
sealed interface NonTrackingShape {
    /** A character missing from a number, or one too many. */
    enum class Change { Missing, Extra }

    /** The shop by its id in `shared/reading.json`, such as amazon. */
    data class Order(val shop: String) : NonTrackingShape

    /** Shein's package number: the carrier's tracking number is on the order in Shein's app. */
    data object SheinPackage : NonTrackingShape

    /** A shop's order reference no shop is named for (`shared/reading.json`), not a tracking number. */
    data object OrderReference : NonTrackingShape

    data object Container : NonTrackingShape

    /** The number starts like the carrier's numbers and is one character short of their length, or one over it;
     * or, [postal], it is a digit off the international postal shape the post's numbers have. One over, the
     * [suggestion] is the carrier's number a digit typed twice would have been. */
    data class Mistyped(
        val carrier: CarrierId,
        val change: Change,
        val postal: Boolean = false,
        val suggestion: String? = null,
    ) : NonTrackingShape {
        /** What the parcel says of it, naming its carrier, and the number it suggests (`nonTrackingNote` in
         * src/peek/lookup/reading.ts). */
        val noteKey: String
            get() = if (suggestion != null) "link.notTracking.extraSuggested" else when (change) {
                Change.Missing -> if (postal) "link.notTracking.digitMissing" else "link.notTracking.missing"
                Change.Extra -> if (postal) "link.notTracking.digitExtra" else "link.notTracking.extra"
            }
    }

    data object Short : NonTrackingShape

    companion object {
        /** The shop by the name the app writes. */
        val shopNames = mapOf(
            "amazon" to "Amazon", "aliexpress" to "AliExpress", "mercadolibre" to "Mercado Libre", "shein" to "Shein",
            "shopee" to "Shopee", "temu" to "Temu", "tiktok" to "TikTok Shop", "douglas" to "Douglas",
            "pinduoduo" to "Pinduoduo", "ikea" to "IKEA", "zara" to "Zara", "mediamarkt" to "MediaMarkt",
            "elcorteingles" to "El Corte Inglés", "cdiscount" to "Cdiscount", "leroymerlin" to "Leroy Merlin",
            "lidl" to "Lidl", "apple" to "Apple",
        )

        /** The names a shop goes by in one language: Mercado Libre is Mercado Livre in Brazil, MediaMarkt MediaWorld in Italy. */
        private val localShopNames = mapOf(
            AppLanguage.PtBr to mapOf("mercadolibre" to "Mercado Livre"), AppLanguage.It to mapOf("mediamarkt" to "MediaWorld"),
        )

        /** A shop by the name the app writes in this language (`shopName` in src/peek/lookup/reading.ts). */
        fun shopName(shop: String, language: AppLanguage): String = localShopNames[language]?.get(shop) ?: shopNames[shop] ?: shop

        /**
         * Where the tracking number of a shop's order is: Mercado Libre's buyers find it in the purchase's shipping
         * section, and TikTok Shop's in the order in the TikTok app (`nonTrackingNote` in src/peek/lookup/reading.ts).
         */
        fun orderNote(shop: String, localizer: Localizer, language: AppLanguage): String = when (shop) {
            OrderShop.MercadoLibre.rawValue -> localizer.text("link.notTracking.mercadolibre")
            "tiktok" -> localizer.text("link.notTracking.tiktok")
            else -> localizer.text("link.notTracking.order", mapOf("shop" to shopName(shop, language)))
        }
    }
}

/** One tracking number a text names, with what its shape says about the carrier. */
data class NumberInText(
    /** The number without spaces, dots or dashes: what makes two spellings the same number. */
    val normalized: String,
    val match: TrackingInputMatch,
    /** Set on a number printed in two halves and on each half, where the text can mean one parcel or two (`wholeOfHalves`). */
    val either: Either? = null,
) {
    data class Either(
        /** The numbers it can't be added with: the halves of the whole one, or the whole of a half. */
        val not: List<String>,
        /** Whether check digits make it the likelier reading. */
        val likely: Boolean,
    )
}

/** A postal number whose check digit doesn't add up, which Add asks about as the front door does. */
data class CheckDigitTrouble(
    /** The number with a lookalike letter read as its digit, or back, when that one adds up. */
    val suggestion: String?,
)

/** Swift's `CarrierCatalogRefreshResult`. */
enum class CarrierCatalogRefreshResult {
    Updated, NotModified, Skipped, Failed,
}
