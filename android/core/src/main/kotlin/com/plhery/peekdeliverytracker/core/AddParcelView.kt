package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.ApiJson
import com.plhery.peekdeliverytracker.core.api.CarrierDetectionInputSuggestedField
import com.plhery.peekdeliverytracker.core.api.CarrierDetectionRequest
import com.plhery.peekdeliverytracker.core.api.CarrierDetectionResponse
import com.plhery.peekdeliverytracker.core.api.CarrierDetectionResponseAmazonShippingStatus
import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.CreatePackageRequestCarrierFrom
import com.plhery.peekdeliverytracker.core.api.DeliveryAddress
import com.plhery.peekdeliverytracker.core.api.NumberRefusalRequest
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.TrackingProviderCheckOutcome

// The logic of AddParcelView.swift's `suggestionLabel`, without SwiftUI's AttributedString: the label's text
// with where the number stands and which of its characters the suggestion changes.

object AddParcelView {
    /**
     * "Did you mean …?": the sentence with the number in it. `number` is where the number stands, set in
     * monospace; `marked` are the runs of characters the suggestion changes, as on the front door. Ranges are
     * UTF-16 offsets into `text`.
     */
    data class SuggestionLabel(val text: String, val number: IntRange, val marked: List<IntRange>)

    fun suggestionLabel(suggestion: String, typed: String, sentence: (String) -> String): SuggestionLabel {
        val parts = sentence("\u0000").split("\u0000")
        val before = parts.firstOrNull() ?: ""
        val typedCharacters = typed.characters()
        val text = StringBuilder(before)
        val marked = mutableListOf<IntRange>()
        for ((index, character) in suggestion.characters().withIndex()) {
            val start = text.length
            text.append(character)
            if (index >= typedCharacters.size || typedCharacters[index] != character) {
                // Neighbouring marked characters make one run, as AttributedString merges them.
                val last = marked.lastOrNull()
                if (last != null && last.last + 1 == start) marked[marked.size - 1] = last.first until text.length
                else marked += start until text.length
            }
        }
        val number = before.length until text.length
        text.append(parts.drop(1).joinToString(""))
        return SuggestionLabel(text.toString(), number, marked)
    }

    /**
     * `TrackingDataScanner.Coordinator`: of what the label scanner reads, the first barcode whose payload, trimmed of
     * whitespace and newlines, isn't empty, delivered once; nothing after it, however many more it reads.
     */
    class FirstScan {
        private var delivered = false

        /**
         * `dataScanner(_:didAdd:allItems:)` for the payloads of the barcodes `read` at once, in order (null for one
         * whose payload isn't text): the one to deliver, trimmed, the first time one has a payload; null otherwise.
         */
        fun read(read: List<String?>): String? {
            if (delivered) return null
            for (payload in read) {
                val value = payload?.trimmingWhitespacesAndNewlines()
                if (value.isNullOrEmpty()) continue
                delivered = true
                return value
            }
            return null
        }
    }
}

/**
 * The postcode a field was filled with from those given before, and the country it was given from where the field
 * reads it. While the field still holds it, it can be forgotten; then no other fills the field until its details are
 * prepared again. A value, as the Swift struct is: each change gives a new one.
 */
data class PostcodeFill(val postcode: String? = null, val forgotten: Boolean = false, val country: String? = null) {
    /** What may fill the field: nothing just after a postcode was forgotten in it. */
    fun <Suggestion> offering(suggestion: Suggestion?): Suggestion? = if (forgotten) null else suggestion

    /** Filled with `suggestion`, which the field takes as it is, given from `country`. */
    fun fill(suggestion: String, country: String? = null): PostcodeFill = copy(postcode = suggestion, country = country)

    fun holds(field: String): Boolean = field.isNotEmpty() && postcode.equalsCanonically(field)

    /** The postcode to forget, when the field still holds it, and the fill once it is forgotten. */
    fun forget(field: String): Pair<String, PostcodeFill>? {
        val postcode = postcode?.takeIf { holds(field) } ?: return null
        return postcode to copy(postcode = null, forgotten = true, country = null)
    }

    /** Its carrier's details again: what was given before may fill the field again. */
    fun prepare(): PostcodeFill = copy(forgotten = false)

    companion object {
        /** Each carrier's fill in turn, as text for a window to keep: its carrier, its postcode, whether it was forgotten. */
        fun kept(fills: Map<CarrierId, PostcodeFill>): List<String> =
            fills.flatMap { (carrier, fill) -> listOf(carrier.rawValue, fill.postcode ?: NONE, if (fill.forgotten) "1" else "") }

        /** Each carrier and the country its field was filled from in turn, for the fills that have one. */
        fun keptCountries(fills: Map<CarrierId, PostcodeFill>): List<String> =
            fills.mapNotNull { (carrier, fill) -> fill.country?.let { listOf(carrier.rawValue, it) } }.flatten()

        /** The fills [kept] kept, with the countries [keptCountries] kept. */
        fun from(kept: List<String>, keptCountries: List<String> = emptyList()): Map<CarrierId, PostcodeFill> {
            val countries = keptCountries.chunked(2).filter { it.size == 2 }.associate { (carrier, country) -> carrier to country }
            return kept.chunked(3).filter { it.size == 3 }.associate { (carrier, postcode, forgotten) ->
                CarrierId(carrier) to PostcodeFill(postcode.takeIf { it != NONE }, forgotten.isNotEmpty(), countries[carrier])
            }
        }

        private const val NONE = "\u0000"
    }
}

/**
 * The postcodes typed, accepted or filled in while Add is up, and the countries chosen beside them, each kept for the
 * carrier it was given for, as the web's `carrierPostcodes` and `postcodeCountryChoices`: a carrier's field shows its
 * own, and one given for a carrier never shows or goes with another. A value, as [PostcodeFill] is.
 */
data class CarrierPostcodes(
    val given: Map<CarrierId, String> = emptyMap(),
    /** The country chosen beside each carrier's postcode; a carrier without one starts where its field does. */
    val countries: Map<CarrierId, String> = emptyMap(),
) {
    /** What `carrier`'s field holds: its own, else nothing. */
    operator fun get(carrier: CarrierId): String = given[carrier].orEmpty()

    /** Whether `carrier`'s field was given something, even one emptied since. */
    operator fun contains(carrier: CarrierId): Boolean = carrier in given

    /** `carrier`'s field holding `postcode`. */
    fun with(carrier: CarrierId, postcode: String): CarrierPostcodes = copy(given = given + (carrier to postcode))

    /** The country chosen beside `carrier`'s postcode, none while the reader has chosen none. */
    fun country(carrier: CarrierId): String? = countries[carrier]

    /** `country` chosen beside `carrier`'s postcode, leaving every other carrier's. */
    fun withCountry(carrier: CarrierId, country: String): CarrierPostcodes = copy(countries = countries + (carrier to country))

    /**
     * `postcode` forgotten: every field holding it, its capitals and spaces aside as this phone forgets it, starts
     * afresh when its carrier's details come up again. The countries chosen stay.
     */
    fun without(postcode: String): CarrierPostcodes =
        copy(given = given.filterValues { !bare(it).equalsCanonically(bare(postcode)) })

    /** Each carrier and its postcode in turn, as text for a window to keep. */
    val kept: List<String> get() = flat(given)

    /** Each carrier and the country chosen beside its postcode in turn, as text for a window to keep. */
    val keptCountries: List<String> get() = flat(countries)

    companion object {
        /** The postcodes [kept] kept, and the countries [keptCountries] kept. */
        fun from(kept: List<String>, keptCountries: List<String> = emptyList()): CarrierPostcodes =
            CarrierPostcodes(pairs(kept), pairs(keptCountries))

        private fun flat(values: Map<CarrierId, String>): List<String> =
            values.flatMap { (carrier, value) -> listOf(carrier.rawValue, value) }

        private fun pairs(kept: List<String>): Map<CarrierId, String> =
            kept.chunked(2).filter { it.size == 2 }.associate { (carrier, value) -> CarrierId(carrier) to value }

        private fun bare(postcode: String): String = postcode.uppercased().removingWhitespace()
    }
}

/**
 * What the Add sheet (`AddParcelView`) holds and works out from it: the field's text, what becomes of each of several
 * numbers in it, the carrier picked by hand, the number added as typed despite its check digit, the carrier check's answers, the
 * Amazon number's verification, the link, the postcode, the house number and the phone digits typed, the postcode's
 * country chosen, and the country picked for the number to be looked up for. The view's own state (focus, saving, the error) is the app's;
 * this is its arithmetic, with [region] the phone's country (`CarrierCatalog.deviceCountry()`) and
 * [deviceLookupCountry] the one its lookups are sent for.
 */
data class ParcelAddition(
    val trackingInput: String = "",
    /** What becomes of each of several numbers in one text. */
    val choice: SeveralChoice = SeveralChoice(),
    val carrierOverride: CarrierId? = null,
    /** The number whose check digit was questioned and then added as typed. */
    val asTyped: String? = null,
    val recognition: CarrierRecognition = CarrierRecognition(),
    /** The refusal question the server said yes to (`refusedQuestion`). */
    val refusedQuestion: NumberRefusalRequest? = null,
    val verifiedCarrier: CarrierDetectionResponse? = null,
    val trackingUrl: String = "",
    val deliveryPostcode: String = "",
    /** The delivery country chosen beside the postcode for the carrier in play ([CarrierPostcodes] keeps each carrier's). */
    val chosenPostcodeCountry: String? = null,
    /** The country the postcode in the field was given from, while it holds the one it was filled with ([PostcodeFill]). */
    val filledPostcodeCountry: String? = null,
    /** The last 4 digits of a phone, for a carrier that shows a parcel only with them; sent only while its field shows. */
    val phoneDigits: String = "",
    val demo: Boolean = false,
    val catalog: CarrierCatalog = CarrierCatalog.shared,
    val region: String? = CarrierCatalog.deviceCountry(),
    /**
     * The country the carriers are asked for unless the reader picks another, which the app gives: the phone's region,
     * as every lookup sends it (`ParcelLookupCountry.hint`). None where the region names none: the server then takes
     * the IP's.
     */
    val deviceLookupCountry: String? = null,
    /** The country picked for a number (the web's `pickedCountry`), for that number alone; never kept as a setting. */
    val pickedCountry: PickedCountry? = null,
    /** The postcode and house number typed for a carrier whose link takes them ([CarrierAddressForm]). */
    val addressInput: ParcelAddressInput = ParcelAddressInput(),
    /** Several numbers are being added, one after the other: the last of them is not one left [alone]. */
    val addingTogether: Boolean = false,
) {
    /** The fields `submitTracking()` moves the focus between (`Field`). */
    enum class Field { Label, Tracking, TrackingUrl, DeliveryPostcode, HouseNumber, PhoneDigits }

    /** A country picked for the carriers to be asked for about [number], a normalized number. */
    data class PickedCountry(val number: String, val country: String)

    /**
     * A sentence of the carrier line with the country the carriers are asked for in it (`add.line.country`): its
     * [text], and where the country's name stands in it ([country], UTF-16 offsets), which picks another.
     */
    data class CountrySentence(val text: String, val country: IntRange)

    val cleanedInput: String get() = trackingInput.trimmingWhitespacesAndNewlines()

    /** The parcels' numbers the field names, when it names two or more: all are added, but those left out. */
    val several: List<NumberInText> get() = catalog.severalNumbers(trackingInput, deviceLookupCountry)

    /** What stays in the field once those offered are added: the numbers past the most Add offers at once. */
    val textPast: String get() = if (several.isEmpty()) "" else catalog.textPastOffered(trackingInput, deviceLookupCountry)

    /** The numbers of several to add. */
    val picked: List<NumberInText> get() = choice.picked(several)

    /** The numbers past those offered, when none of these is left to add: Add's button goes on with them. */
    val pastNonePicked: String get() = if (picked.isEmpty()) textPast else ""

    /** The one left of several, added as if it were typed alone. */
    val alone: NumberInText? get() = if (addingTogether) null else picked.singleOrNull()

    /**
     * The shop whose order number the field holds. No carrier tracks one, so nothing asks about it and it is not saved.
     * A text that names several numbers is about them.
     */
    val order: OrderShop? get() = if (several.isEmpty()) catalog.order(trackingInput) else null

    /**
     * The number in play: the one left alone of several, or none for more of them or an order number; an ID of letters
     * alone that no carrier's rule claims is taken as typed ([CarrierCatalog.readTrackingInput]).
     */
    val parsed: TrackingInputMatch
        get() = when {
            several.isNotEmpty() -> alone?.match ?: CarrierCatalog.emptyMatch
            order == null -> catalog.readTrackingInput(trackingInput)
            else -> CarrierCatalog.emptyMatch
        }

    val normalizedNumber: String get() = CarrierCatalog.normalize(parsed.trackingNumber)

    /** The field holds something, but no number to add (`add.notFound`). */
    val notFound: Boolean get() = parsed.trackingNumber.isEmpty() && several.isEmpty() && cleanedInput.isNotEmpty() && order == null

    /** The number as it stands once settled: what leaving the field settles. */
    val settled: Boolean get() = recognition.settledNumber == normalizedNumber

    /**
     * An ID no carrier's rule recognises, while the carrier is left to automatic detection, once settled (the web's
     * `unrecognizedNotice`): it is added all the same, as typed, and the picker stays one tap away (`add.unrecognized`).
     */
    val unrecognizedNotice: Boolean get() = carrierOverride == null && parsed.unrecognized && settled

    val amazonNumber: Boolean get() = catalog.isAmazonTrackingNumber(parsed.trackingNumber)

    /**
     * A postal number whose check digit doesn't add up, until it is added as typed. Several numbers are never asked
     * about.
     */
    val typo: CheckDigitTrouble?
        get() {
            val number = normalizedNumber
            return if (number.isEmpty() || several.isNotEmpty() || asTyped == number) null else catalog.checkDigitTrouble(number)
        }

    /** Six digits are a pickup code unless a carrier picked by hand takes them as its number. */
    val pickupCode: Boolean get() = carrierOverride == null && CarrierCatalog.isPickupCode(normalizedNumber)

    /**
     * A placeholder, such as the first screen's demo number, is held back in the same way, whichever the carrier: every
     * lookup refuses it. The demo looks nothing up.
     */
    val placeholderNumber: Boolean get() = !demo && !pickupCode && CarrierCatalog.isPlaceholderNumber(normalizedNumber)

    val currentVerification: CarrierDetectionResponse?
        get() = verifiedCarrier?.takeIf { it.trackingNumber == normalizedNumber }

    val recognizable: Boolean get() = CarrierRecognition.applies(parsed, amazonNumber, demo)

    /** The number as typed, when its dashes or spaces spell it otherwise: detection reads them. */
    val typedSpelling: String? get() = typedTrackingNumber(parsed.trackingNumber, normalizedNumber)

    /** The country picked for the number in play (the web's `picked`), which the parcel added from here keeps. */
    val pickedLookupCountry: String? get() = pickedCountry?.takeIf { it.number == normalizedNumber }?.country

    /** The country the carriers are asked for (`sentCountry`): the one picked for the number, else the phone's. */
    val sentLookupCountry: String? get() = pickedLookupCountry ?: deviceLookupCountry

    /** `country` picked for the number in play, the carriers to be asked again for it. */
    fun pickingCountry(country: String): ParcelAddition = copy(pickedCountry = PickedCountry(normalizedNumber, country))

    /**
     * The check to run: the number, its spelling and the country it is asked for, so that the same number typed
     * otherwise, or asked for another country, is asked about again and an earlier answer never lands on it.
     */
    val recognitionQuestion: CarrierDetectionRequest?
        get() {
            val spelling = typedSpelling
            val country = sentLookupCountry
            return recognition.request(normalizedNumber, spelling, recognizable, country)?.let {
                CarrierDetectionRequest(trackingNumber = it, lookupCountryHint = country, typedNumber = spelling)
            }
        }

    val recognitionStatus: CarrierRecognition.Status
        get() = recognition.status(normalizedNumber, typedSpelling, recognizable, sentLookupCountry)

    /** The check's answer for the question as it stands: the number in play, as typed now, for the country asked now. */
    private val currentAnswer: CarrierDetectionResponse?
        get() = recognition.answer?.takeIf {
            recognizable && it.trackingNumber == normalizedNumber && recognition.asked(typedSpelling, sentLookupCountry)
        }

    val checking: Boolean get() = carrierOverride == null && recognitionStatus is CarrierRecognition.Status.Asking

    /** Unrelated carriers all know the number: automatic detection can still save it, but the user should choose. */
    val choosingCarrier: Boolean get() = carrierOverride == null && recognitionStatus is CarrierRecognition.Status.Several

    val lineCarrier: CarrierId? get() = resolvedCarrier.takeIf { it != CarrierId.Unknown }

    /** The carrier a high-confidence rule gives the number, before any check. */
    val numberCarrier: CarrierId?
        get() = parsed.carrier.takeIf {
            parsed.confidence == CarrierMatch.Confidence.High && it != CarrierId.Unknown && it != CarrierId.InternationalPost
        }

    /** What tracking services said about the number in the field while no carrier knows it. */
    fun preflightDetail(localizer: Localizer): String? = preflightKey?.let(localizer::text)

    private val preflightKey: String?
        get() {
            val answer = currentAnswer?.takeIf { it.carrier == CarrierId.Unknown } ?: return null
            if (answer.trackingFound == true) return "add.historyFound"
            if (answer.providers?.any { it.outcome == TrackingProviderCheckOutcome.InputRequired } == true) return "add.providerInputNeeded"
            return null
        }

    /**
     * The country the carriers were asked for, which decides which carriers were asked and so what "not found" means:
     * while they are asked, once none knows the number, or once none could answer, unless tracking services said more.
     * The answer's, else the one asked for while it comes or after a failure; none where neither is known (the web's
     * `askedFor`).
     */
    val askedFor: String?
        get() {
            when (recognitionStatus) {
                is CarrierRecognition.Status.Asking, is CarrierRecognition.Status.NotFound, is CarrierRecognition.Status.Failed -> Unit
                else -> return null
            }
            if (preflightKey != null) return null
            val answer = currentAnswer
            return if (answer != null) answer.lookupCountry else sentLookupCountry
        }

    /**
     * The country the carrier line names before its detail, which picks another for the number: [askedFor], while the
     * carrier is left automatic, for a number that isn't Amazon's and whose line shows no carrier from its shape (the
     * web's `lineCountry`).
     */
    val lineCountry: String?
        get() {
            val carrier = lineCarrier
            if (carrierOverride != null || amazonNumber || (carrier != null && carrier != CarrierId.InternationalPost)) return null
            return askedFor
        }

    /** A carrier picked by hand, once the number is settled. */
    val refusalQuestion: NumberRefusalRequest?
        get() = if (amazonNumber || !settled) null else NumberRefusals.question(carrierOverride, normalizedNumber, demo)

    /** A carrier picked by hand that issues no number of this shape is pointed out before the parcel is added. */
    val refused: Boolean get() = refusalQuestion.let { it != null && refusedQuestion == it }

    /** The carrier line's name: the carrier once one is known, else "add.detect". */
    fun lineName(localizer: Localizer): String =
        lineCarrier?.let { catalog.info(it, localizer.language).displayName } ?: localizer.text("add.detect")

    /**
     * The carrier line's detail: what the carrier check has found so far, or how the carrier was given; after the
     * country the carriers were asked for where the line names it ([lineCountry]).
     */
    fun lineDetail(localizer: Localizer): String? = lineSentence(localizer)?.text ?: statusDetail(localizer)

    /** The carrier line's detail with the country it names, and where the country stands in it; none without one. */
    fun lineSentence(localizer: Localizer): CountrySentence? {
        val country = lineCountry ?: return null
        val detail = statusDetail(localizer) ?: return null
        return countrySentence(detail, country, localizer)
    }

    private fun statusDetail(localizer: Localizer): String? {
        if (carrierOverride != null) return localizer.text(if (refused) "add.line.refused" else "add.line.chosen")
        val status = recognitionStatus
        if (status is CarrierRecognition.Status.Recognized) return localizer.text("add.line.found")
        preflightDetail(localizer)?.let { return it }
        val carrier = lineCarrier
        if (amazonNumber || (carrier != null && carrier != CarrierId.InternationalPost)) return localizer.text("add.detectedCarrier")
        return when (status) {
            is CarrierRecognition.Status.Asking -> localizer.text("add.checkingServices")
            is CarrierRecognition.Status.Several -> localizer.text("add.line.several", mapOf("carriers" to carrierNames(status.carriers, localizer)))
            is CarrierRecognition.Status.NotFound -> localizer.text("add.line.none")
            is CarrierRecognition.Status.Failed -> localizer.text("add.line.failed")
            CarrierRecognition.Status.Unasked -> localizer.text("add.line.later")
            CarrierRecognition.Status.Idle, is CarrierRecognition.Status.Recognized -> null
        }
    }

    /**
     * What automatic detection does, in the picker: what the check found, or the carrier the number names; after the
     * country the carriers were asked for where it is known ([askedFor]).
     */
    fun automaticDescription(localizer: Localizer): String {
        val description = automaticStatus(localizer)
        return askedFor?.let { countrySentence(description, it, localizer).text } ?: description
    }

    private fun automaticStatus(localizer: Localizer): String {
        preflightDetail(localizer)?.let { return it }
        return when (val status = recognitionStatus) {
            is CarrierRecognition.Status.Asking -> localizer.text("add.checkingServices")
            is CarrierRecognition.Status.Recognized ->
                localizer.text("add.recognized", mapOf("carrier" to catalog.info(status.carrier, localizer.language).displayName))
            is CarrierRecognition.Status.Several -> localizer.text("picker.auto.several", mapOf("carriers" to carrierNames(status.carriers, localizer)))
            is CarrierRecognition.Status.NotFound ->
                if (status.services) localizer.text("picker.auto.servicesNone")
                else localizer.text("picker.auto.none", mapOf("carriers" to carrierNames(status.carriers, localizer)))
            is CarrierRecognition.Status.Failed -> when {
                status.services -> localizer.text("picker.auto.servicesFailed")
                status.carriers.isEmpty() -> localizer.text("add.line.failed")
                else -> localizer.text("picker.auto.failed", mapOf("carriers" to carrierNames(status.carriers, localizer)))
            }
            CarrierRecognition.Status.Idle, CarrierRecognition.Status.Unasked -> numberCarrier?.let {
                localizer.text("picker.auto.detected", mapOf("carrier" to catalog.info(it, localizer.language).displayName))
            } ?: localizer.text("picker.auto.later")
        }
    }

    /**
     * The picker leads with the carriers that know the number, then those that fit it (those of [country], the
     * reader's, first), then the ones used before.
     */
    fun pickerSections(parcels: List<Parcel>, country: String? = null): List<CarrierChange.PickerSection> {
        val knowing = (recognitionStatus as? CarrierRecognition.Status.Several)?.carriers ?: emptyList()
        val fitting = CarrierPickerSearch.inReaderCountryFirst(
            (numberCarrier?.let { listOf(it) } ?: parsed.candidates).filter { catalog.info(it).selectable }, country, catalog,
        )
        return listOf(
            CarrierChange.PickerSection("known", "picker.section.known", knowing),
            CarrierChange.PickerSection(
                "fits", if (numberCarrier == null) "picker.section.fits" else "picker.section.detected", fitting.filter { it !in knowing },
            ),
            CarrierChange.PickerSection(
                "used", "picker.section.used",
                CarrierPickerSearch.usedCarriers(parcels, catalog).filter { it !in knowing && it !in fitting },
            ),
        )
    }

    /** The carriers the picker tags, each with its tag's key: the one that found the number, or those that know it. */
    val pickerTags: Map<CarrierId, String>
        get() = when (val status = recognitionStatus) {
            is CarrierRecognition.Status.Recognized -> mapOf(status.carrier to "picker.tag.found")
            is CarrierRecognition.Status.Several -> status.carriers.associateWith { "picker.tag.knows" }
            else -> emptyMap()
        }

    /** The carriers' names as a list in the app's language (`ListFormatter`). */
    fun carrierNames(carriers: List<CarrierId>, localizer: Localizer): String =
        LittleWords.nameList(carriers.map { catalog.info(it, localizer.language).displayName }, localizer.language.locale)

    /** `text` after `country`'s name in the app's language (`add.line.country`), with where the name stands. */
    private fun countrySentence(text: String, country: String, localizer: Localizer): CountrySentence {
        val name = TrackingLocation.countryName(country, localizer.language)
        val parts = localizer.text("add.line.country", mapOf("country" to MARK, "text" to text)).split(MARK)
        val before = parts.first()
        return CountrySentence(before + name + parts.drop(1).joinToString(name), before.length until before.length + name.length)
    }

    val shippingConfirmed: Boolean
        get() {
            val verification = currentVerification ?: return false
            return amazonNumber && verification.carrier == CarrierId.AmazonShipping &&
                (verification.amazonShippingStatus == CarrierDetectionResponseAmazonShippingStatus.Available ||
                    verification.amazonShippingStatus == CarrierDetectionResponseAmazonShippingStatus.Expired)
        }

    val accountRequired: Boolean
        get() = if (amazonNumber) !shippingConfirmed else catalog.requiresAmazonAccount(carrierOverride ?: parsed.carrier)

    val resolvedCarrier: CarrierId
        get() {
            if (amazonNumber) return if (shippingConfirmed) CarrierId.AmazonShipping else CarrierId.AmazonLogistics
            carrierOverride?.let { return it }
            (recognitionStatus as? CarrierRecognition.Status.Recognized)?.let { return it.carrier }
            return parsed.carrier
        }

    /**
     * The line under the carrier: how it tracks, or what Amazon said, where the carrier doesn't track by itself. A number
     * only an Amazon account follows says why Add stays off ([accountNote]), and nothing while that isn't known yet.
     */
    fun hint(localizer: Localizer): String? {
        val confirmed = shippingConfirmed
        if (catalog.tracksAutomatically(resolvedCarrier) && !confirmed) return null
        if (accountRequired && !accountNote) return null
        val key = when {
            accountNote -> "add.amazonAccountOnly"
            !confirmed -> catalog.trackingHintKey(resolvedCarrier)
            currentVerification?.amazonShippingStatus == CarrierDetectionResponseAmazonShippingStatus.Expired -> "add.amazonHistoryExpired"
            else -> "add.amazonShippingConfirmed"
        }
        return localizer.text(key, mapOf("carrier" to catalog.info(resolvedCarrier, localizer.language).displayName))
    }

    /** Amazon's check couldn't answer: it can be asked again. */
    val amazonCheckUnavailable: Boolean
        get() = amazonNumber && currentVerification?.amazonShippingStatus == CarrierDetectionResponseAmazonShippingStatus.Unavailable

    /** Amazon numbers must be verified before they can be added. A placeholder is never asked about: the service refuses it, and its own note says why. */
    val lookupTrackingNumber: String? get() = if (!demo && amazonNumber && !placeholderNumber) normalizedNumber else null

    /**
     * The note for a number only an Amazon account follows: why Add stays off, Amazon's share, Import from Amazon and
     * Amazon's orders. An Amazon number waits for Amazon's answer where it is asked, and a placeholder or a check that
     * couldn't answer says so instead, as on the front door.
     */
    val accountNote: Boolean
        get() {
            if (!accountRequired) return false
            if (!amazonNumber) return true
            val checking = lookupTrackingNumber != null && currentVerification == null
            return !placeholderNumber && !checking && !amazonCheckUnavailable
        }

    /**
     * The parcel of [parcels], on the list or archived, that a number only an Amazon account follows ([accountNote]) is
     * already: by its own number, or by the delivery number the server lists for it (`delivery_tracking_number`, Amazon's
     * own for a parcel added by its share link), compared as capitals, letters and digits only; one on the list before
     * one archived. Add then says the parcel is tracked already and opens it, in place of the account's note and ways.
     * None for any other number.
     */
    fun trackedAlready(parcels: List<Parcel>): Parcel? {
        if (!accountNote) return null
        val number = shopNumber(parsed.trackingNumber).takeIf { it.isNotEmpty() } ?: return null
        return parcels.filter { parcel ->
            shopNumber(parcel.trackingNumber) == number || parcel.carrierData?.deliveryTrackingNumber?.let(::shopNumber) == number
        }.minByOrNull { it.isArchived }
    }

    /**
     * For a carrier picked by hand that the number cannot belong to (a forwarder such as Asendia for a DPD number), the
     * carrier recognition found stays a hint.
     */
    val knownElsewhere: CarrierId?
        get() {
            val override = carrierOverride ?: return null
            val carrier = (recognitionStatus as? CarrierRecognition.Status.Recognized)?.carrier ?: return null
            return carrier.takeIf { it != override }
        }

    /**
     * For a carrier picked by hand that refuses the number, the carrier the check suggests for it with the delivery
     * postcode, while nobody knew it ([postcodeSuggested]): it is offered instead (an 8-digit Mondial Relay number filed
     * under InPost; the web's `offeredInstead`).
     */
    val offeredInstead: CarrierId?
        get() {
            val override = carrierOverride ?: return null
            if (!refused || amazonNumber) return null
            return postcodeSuggested?.takeIf { it != override }
        }

    /** The check has settled without a carrier: nobody knew the number, nothing could be asked, or it failed. */
    private val nobodyKnew: Boolean
        get() = when (recognitionStatus) {
            is CarrierRecognition.Status.NotFound, is CarrierRecognition.Status.Failed, CarrierRecognition.Status.Unasked -> true
            else -> false
        }

    /** The carrier the check's answer for a number nobody knew says may have it with `field` (`inputSuggested`). */
    private fun suggested(field: CarrierDetectionInputSuggestedField): CarrierId? {
        if (!nobodyKnew) return null
        val answer = recognition.answer?.takeIf { it.trackingNumber == normalizedNumber } ?: return null
        return answer.inputSuggested?.takeIf { it.field == field }?.carrier
    }

    /** The carrier the check's answer for the number says may have it with the delivery postcode. */
    private val postcodeSuggested: CarrierId? get() = suggested(CarrierDetectionInputSuggestedField.DpdPostcode)

    /**
     * The carrier suggested for a number nobody knew, while the carrier is left automatic, for a number whose shape
     * names none and that isn't Amazon's, once the check has settled without a carrier ([nobodyKnew]). Either the one
     * the check suggests (`inputSuggested`): one that serves the reader's country and takes the delivery postcode and
     * nothing else for the number, such as Mondial Relay for 8 digits, so nobody could ask it; its postcode field shows,
     * optional. Or else the one that shows the number only with the last 4 digits of a phone, such as J&T China for a
     * JT number: the one the check suggests, or, where it suggests none (not asked, failed, or an older service), the
     * one candidate that does ([CarrierCatalog.phoneDigitsCandidate]); its field shows, optional. Or else the one
     * candidate that shows the number only with the house number of the delivery address, such as trans-o-flex for its
     * barcodes ([CarrierCatalog.houseNumberCandidate]). The parcel goes to it only with its field filled in (the web's
     * `suggested`, `phoneSuggested` and `lookupInput`).
     */
    val suggestedCarrier: CarrierId? get() = suggestion?.first

    /** The suggested carrier and its fields for the number, optional, before a country shapes the postcode's. */
    private val suggestion: Pair<CarrierId, List<CarrierRequirement>>?
        get() {
            if (carrierOverride != null || amazonNumber || parsed.carrier != CarrierId.Unknown || !nobodyKnew) return null
            val number = parsed.trackingNumber
            postcodeSuggested?.let { carrier ->
                val field = catalog.requirements(carrier, number).firstOrNull { it.field == CarrierRequirement.Field.DpdPostcode }
                    ?: return null
                return carrier to listOf(field.copy(optional = true))
            }
            val carrier = suggested(CarrierDetectionInputSuggestedField.PhoneDigits)
                ?: catalog.phoneDigitsCandidate(parsed.candidates, number)
            if (carrier != null) return carrier to catalog.requirements(carrier, number)
            return catalog.houseNumberCandidate(parsed.candidates, number)?.let { (candidate, field) -> candidate to listOf(field.copy(optional = true)) }
        }

    /** The carrier the fields are for: the one suggested ([suggestedCarrier]), otherwise the one in play. */
    val inputCarrier: CarrierId get() = suggestedCarrier ?: resolvedCarrier

    /** The link pasted for the carrier the fields are for, which may bring the delivery address or stand for the postcode. */
    private val addressLink: String? get() = parsed.trackingUrl?.takeIf { parsed.carrier == inputCarrier }

    /** What was typed of the delivery address for the carrier the fields are for. */
    private val typedAddress: TypedAddress get() = addressInput[inputCarrier, addressLink]

    /**
     * The postcode and house number a carrier needs together, which go with the parcel in the carrier's own link; a pasted
     * link that carries them asks for nothing. None beside a suggested carrier, whose one field stands alone.
     */
    val address: CarrierAddressForm?
        get() = if (suggestion != null) null
        else catalog.addressForm(resolvedCarrier, parsed.trackingNumber, addressLink, typedAddress)

    /** The house number in the field: the one typed, otherwise the pasted link's. */
    val houseNumber: String get() = address?.houseNumber ?: typedAddress.houseNumber.orEmpty()

    /** The postcode in the field: beside a house number, the one typed or the pasted link's, otherwise [deliveryPostcode]. */
    val fieldPostcode: String get() = address?.postcode ?: deliveryPostcode

    /** [addressInput] with `value` typed in the house number's field. */
    fun typingHouseNumber(value: String): ParcelAddressInput =
        if (value == houseNumber) addressInput else addressInput.with(inputCarrier, addressLink, typedAddress.copy(houseNumber = value))

    /** [addressInput] with `value` typed in the postcode's field beside a house number ([address]). */
    fun typingAddressPostcode(value: String): ParcelAddressInput =
        if (value == fieldPostcode) addressInput else addressInput.with(inputCarrier, addressLink, typedAddress.copy(postcode = value))

    /** The fields before a country shapes the postcode's: the suggested carrier's, otherwise the carrier's own. */
    private val carrierRequirements: List<CarrierRequirement>
        get() {
            suggestion?.let { return it.second }
            address?.let { return if (it.given) emptyList() else it.requirements }
            return catalog.requirements(resolvedCarrier, parsed.trackingNumber, addressLink)
        }

    /** The carrier's fields, the postcode's shaped for the country beside it. */
    val requirements: List<CarrierRequirement>
        get() {
            val country = postcodeCountry
            return carrierRequirements.map { catalog.postcodeRequirement(it, inputCarrier, country) }
        }

    val trackingUrlRequirement: CarrierRequirement?
        get() = requirements.firstOrNull { it.field == CarrierRequirement.Field.TrackingUrl }

    /** The carrier's postcode field, before the country beside it shapes it. */
    val carrierPostcodeRequirement: CarrierRequirement?
        get() = carrierRequirements.firstOrNull { it.field == CarrierRequirement.Field.DpdPostcode }

    /**
     * The country the postcode is from: the one chosen while this field takes it, otherwise the one the postcode it was
     * filled with was given from while it holds it, otherwise where the field starts.
     */
    val postcodeCountry: String?
        get() {
            val requirement = carrierPostcodeRequirement ?: return null
            val carrier = inputCarrier
            val takes = catalog.postcodeCountries(carrier, requirement)
            return chosenPostcodeCountry?.takeIf { it in takes } ?: filledPostcodeCountry?.takeIf { it in takes }
                ?: catalog.initialPostcodeCountry(carrier, requirement, region = region)
        }

    /** The postcode's country, offered beside the field when it takes more than one. */
    val offeredPostcodeCountry: String?
        get() {
            val requirement = carrierPostcodeRequirement ?: return null
            if (catalog.postcodeCountries(inputCarrier, requirement).size <= 1) return null
            return postcodeCountry
        }

    val postcodeRequirement: CarrierRequirement?
        get() = requirements.firstOrNull { it.field == CarrierRequirement.Field.DpdPostcode }

    /** The phone digits' field: the carrier shows the parcel's scans only with the last 4 digits of a phone. */
    val phoneDigitsRequirement: CarrierRequirement?
        get() = requirements.firstOrNull { it.field == CarrierRequirement.Field.PhoneDigits }

    /** The house number's field: the carrier shows the parcel only with the delivery address ([address]). */
    val houseNumberRequirement: CarrierRequirement?
        get() = requirements.firstOrNull { it.field == CarrierRequirement.Field.HouseNumber }

    /** The link's field shows: the carrier asks for one, and the text had none. */
    val asksTrackingUrl: Boolean get() = trackingUrlRequirement != null && parsed.trackingUrl == null

    val needsRequiredDetails: Boolean
        get() = asksTrackingUrl || postcodeRequirement != null || houseNumberRequirement != null || phoneDigitsRequirement != null

    /** The postcode field's example: the country's beside it where the field names one, else the reader's. */
    fun postcodeExample(requirement: CarrierRequirement): String? =
        catalog.postcodeExample(inputCarrier, requirement, if (requirement.readsCountry == true) postcodeCountry else region)

    /**
     * The number pad for a numeric field, the number keys first where the example is all digits, else the letters
     * (`keyboardType`).
     */
    fun postcodeKeys(requirement: CarrierRequirement): CarrierChange.PostcodeKeys = when {
        requirement.inputMode == "numeric" -> CarrierChange.PostcodeKeys.NumberPad
        requirement.startsWithNumberKeys(postcodeExample(requirement)) -> CarrierChange.PostcodeKeys.NumbersAndPunctuation
        else -> CarrierChange.PostcodeKeys.AsciiCapable
    }

    val canSave: Boolean
        get() {
            if (picked.size > 1 || pastNonePicked.isNotEmpty()) return true
            if (accountRequired || pickupCode || placeholderNumber || parsed.trackingNumber.isEmpty()) return false
            val lookup = lookupTrackingNumber
            if (lookup != null && verifiedCarrier?.trackingNumber != lookup) return false
            for (requirement in requirements) {
                when (requirement.field) {
                    // An optional link or postcode, a suggested carrier's too, holds Add only while what is typed isn't one.
                    CarrierRequirement.Field.TrackingUrl -> if (!requirement.isSatisfiedByLink(parsed.trackingUrl ?: trackingUrl)) return false
                    CarrierRequirement.Field.DpdPostcode -> if (!requirement.isSatisfied(fieldPostcode)) return false
                    CarrierRequirement.Field.HouseNumber -> if (!requirement.isSatisfied(houseNumber)) return false
                    CarrierRequirement.Field.PhoneDigits -> if (!requirement.isSatisfied(phoneDigits)) return false
                }
            }
            return true
        }

    /**
     * Where Next in the tracking field goes: the link, then the postcode, then the house number, then the phone digits,
     * while any still wants something, else the name.
     */
    val nextField: Field
        get() {
            val urlRequirement = trackingUrlRequirement
            val postcode = postcodeRequirement
            val house = houseNumberRequirement
            val digits = phoneDigitsRequirement
            return when {
                urlRequirement != null && parsed.trackingUrl == null && !urlRequirement.accepts(trackingUrl) -> Field.TrackingUrl
                postcode != null && !postcode.accepts(fieldPostcode) -> Field.DeliveryPostcode
                house != null && !house.accepts(houseNumber) -> Field.HouseNumber
                digits != null && !digits.accepts(phoneDigits) -> Field.PhoneDigits
                else -> Field.Label
            }
        }

    /**
     * The link `save()` sends: the text's own, else the one typed, where the carrier asks for one; the pasted one a
     * delivery address may go in place of ([address]).
     */
    val sentTrackingUrl: String?
        get() {
            address?.let { return it.trackingUrl }
            return if (trackingUrlRequirement != null) parsed.trackingUrl ?: trackingUrl
            else catalog.standInLink(resolvedCarrier, parsed.trackingNumber, addressLink)
        }

    /** The delivery address `save()` sends, once it is complete; a suggested carrier's once its field takes the number. */
    val sentDeliveryAddress: DeliveryAddress?
        get() {
            address?.let { return it.deliveryAddress }
            val requirement = houseNumberRequirement?.takeIf { it.accepts(houseNumber) } ?: return null
            return DeliveryAddress(houseNumber = requirement.normalizedValue(houseNumber))
        }

    /**
     * The postcode `save()` sends, as the field takes it; a suggested carrier's only once its field takes it, and none
     * beside a house number: that one goes with the delivery address.
     */
    val sentPostcode: String?
        get() {
            if (address != null) return null
            val requirement = postcodeRequirement ?: return null
            if (suggestedCarrier != null && !requirement.accepts(deliveryPostcode)) return null
            return requirement.normalizedValue(deliveryPostcode)
        }

    /** The country sent with the postcode: none without one, nor for the carrier's home country. */
    val sentPostcodeCountry: String? get() = catalog.sentPostcodeCountry(postcodeCountry, sentPostcode, sentCarrier)

    /**
     * The carrier `save()` sends: the one suggested once its field takes the postcode or the house number, or holds the
     * phone's digits, as if it had been picked and its field filled, otherwise the one in play (the web's `lookupInput`).
     */
    val sentCarrier: CarrierId
        get() = suggestedCarrier?.takeIf { sentPostcode != null || sentPhoneDigits != null || sentDeliveryAddress != null } ?: resolvedCarrier

    /** The phone digits `save()` sends: only while the carrier asks for them, and none when empty. */
    val sentPhoneDigits: String? get() = phoneDigitsRequirement?.normalizedValue(phoneDigits)?.nonEmpty

    /**
     * Who named the carrier `save()` sends ([sentCarrier]), kept only to count how often Peek does, as the web's Add
     * (src/components/AddParcelSheet.tsx): the check of the carriers (`recognized`), the number's shape (`format`) or the
     * reader (`reader`); `none` for a parcel added without a carrier. A carrier the check found that the reader then
     * picked is the check's, a suggested carrier is the check's when its answer suggested it, and an Amazon number is the
     * check's once it confirmed Amazon Shipping.
     */
    val carrierFrom: CreatePackageRequestCarrierFrom
        get() {
            val added = sentCarrier
            if (added == CarrierId.Unknown) return CreatePackageRequestCarrierFrom.None
            if (amazonNumber) return if (shippingConfirmed) CreatePackageRequestCarrierFrom.Recognized else CreatePackageRequestCarrierFrom.Format
            suggestedCarrier?.takeIf { it == added }?.let { carrier ->
                val asked = carrier == postcodeSuggested || carrier == suggested(CarrierDetectionInputSuggestedField.PhoneDigits)
                return if (asked) CreatePackageRequestCarrierFrom.Recognized else CreatePackageRequestCarrierFrom.Format
            }
            val found = (recognitionStatus as? CarrierRecognition.Status.Recognized)?.carrier
            val picked = carrierOverride
                ?: return if (found == null) CreatePackageRequestCarrierFrom.Format else CreatePackageRequestCarrierFrom.Recognized
            return if (found == picked) CreatePackageRequestCarrierFrom.Recognized else CreatePackageRequestCarrierFrom.Reader
        }

    /** The last postcode given that fits the field, this carrier's first (`previousPostcode(for:requirement:)`). */
    fun previousPostcode(requirement: CarrierRequirement, given: List<GivenPostcode>): String? =
        requirement.suggestedPostcode(inputCarrier, given)

    /**
     * The postcode offered under the optional field while it is empty, filled in only at a tap, with the country it was
     * given from where the field reads it; beside a house number also once it is needed.
     */
    fun offeredPostcode(given: List<GivenPostcode>): GivenPostcode? {
        val requirement = carrierPostcodeRequirement?.takeIf { (it.isOptional || address != null) && fieldPostcode.isEmpty() } ?: return null
        return rememberedPostcode(requirement, given)
    }

    /** The postcode given before that fits the field, from the country chosen beside it once one is. */
    private fun rememberedPostcode(requirement: CarrierRequirement, given: List<GivenPostcode>): GivenPostcode? {
        val carrier = inputCarrier
        val chosen = chosenPostcodeCountry?.takeIf { it in catalog.postcodeCountries(carrier, requirement) }
        return catalog.rememberedPostcode(carrier, requirement, given, chosen)
    }

    /**
     * The postcode field holding what `postcodes` keeps for the carrier in play, or the one suggested, beside the
     * country chosen for it, or the one it was filled from while it holds that fill (`fills`), and nothing given for
     * another. The postcode the pasted link holds ([linkedPostcode]) shows until the reader types or accepts one, ahead
     * of one given before that a required field started from (`CarrierPostcodes.shown(_:linked:requirement:)`).
     */
    fun withPostcode(postcodes: CarrierPostcodes, fills: Map<CarrierId, PostcodeFill> = emptyMap()): ParcelAddition {
        val carrier = inputCarrier
        val own = postcodes[carrier]
        val started = carrierPostcodeRequirement?.isOptional == false && fills[carrier]?.holds(own) == true
        val field = linkedPostcode?.takeIf { carrier !in postcodes || started } ?: own
        return copy(
            deliveryPostcode = field,
            chosenPostcodeCountry = postcodes.country(carrier),
            filledPostcodeCountry = fills[carrier]?.takeIf { it.holds(field) }?.country,
        )
    }

    /**
     * The delivery postcode a pasted link of the carrier's own holds, where the carrier's field takes it
     * (`linkedPostcode` in src/lib/postcodeMemory.ts).
     */
    val linkedPostcode: String?
        get() = parsed.postcode?.takeIf { parsed.carrier == inputCarrier && carrierPostcodeRequirement?.accepts(it) == true }

    /**
     * The reader's text in the postcode field (`CarrierPostcodes.type(_:for:shown:)`), kept for the carrier in play. Beside
     * a link that holds a postcode it is the reader's own, even the one the field had started from.
     */
    fun typingPostcode(
        text: String,
        postcodes: CarrierPostcodes,
        fills: Map<CarrierId, PostcodeFill>,
    ): Pair<CarrierPostcodes, Map<CarrierId, PostcodeFill>> {
        val carrier = inputCarrier
        return postcodes.with(carrier, text) to if (linkedPostcode == null) fills else fills - carrier
    }

    /**
     * `CarrierPostcodes.prepare(_:requirement:among:)`, as the carrier's details come up: its field keeps what was
     * given for it earlier in Add; otherwise a required one starts from the last postcode given that fits, with its
     * country, and an optional one stays empty, that postcode only offered. `fills` holds what each carrier's field was
     * filled with (`CarrierPostcodes.fills`): what was given before may fill this one again, and only a field filled
     * from memory, never one typed by hand, can forget it.
     */
    fun preparePostcode(
        postcodes: CarrierPostcodes,
        fills: Map<CarrierId, PostcodeFill>,
        given: List<GivenPostcode>,
    ): Pair<CarrierPostcodes, Map<CarrierId, PostcodeFill>> {
        val carrier = inputCarrier
        val own = fills[carrier]?.prepare()
        val prepared = if (own != null) fills + (carrier to own) else fills
        val requirement = carrierPostcodeRequirement?.takeIf { !it.isOptional && address == null } ?: return postcodes to prepared
        if (carrier in postcodes) return postcodes to prepared
        val start = rememberedPostcode(requirement, given) ?: return postcodes to prepared
        return postcodes.with(carrier, start.postcode) to prepared + (carrier to (own ?: PostcodeFill()).fill(start.postcode, start.country))
    }

    /** The field's text changed (`onChange(of: trackingInput)`): no carrier picked by hand any more. */
    fun typing(text: String): ParcelAddition = copy(trackingInput = text, carrierOverride = null)

    /** The number settled as it stands in `text`, the field's: a paste, a scan, a draft, a suggestion. */
    fun settling(text: String): ParcelAddition =
        copy(recognition = recognition.copy(settledNumber = alone?.normalized ?: trackingNumber(text, catalog, deviceLookupCountry)))

    companion object {
        /** The number a text settles on, normalized: none for an order number, or for several numbers ([country], the phone's). */
        fun trackingNumber(input: String, catalog: CarrierCatalog = CarrierCatalog.shared, country: String? = null): String {
            if (catalog.severalNumbers(input, country).isNotEmpty()) return ""
            return if (catalog.order(input) == null) CarrierCatalog.normalize(catalog.readTrackingInput(input).trackingNumber) else ""
        }

        /** The longest name a parcel takes (`label.prefix(80)`). */
        const val LABEL_LIMIT = 80

        /** The name field as it takes `typed` (`onChange(of: label)`): its first [LABEL_LIMIT] characters. */
        fun label(typed: String): String = typed.characterPrefix(LABEL_LIMIT)

        /**
         * The most the tracking field holds: the longest text a share brings (`SharedContent`'s 10 000), which Add
         * takes whole, as the iPhone's does (`init(draft:)`, `fill(_:)`). The iPhone's field has no limit; the window
         * keeps what this one holds, and can't keep a few hundred thousand characters.
         */
        const val TRACKING_LIMIT = SharedContent.textLimit

        /** The tracking field as it takes `text`, typed, pasted, scanned or shared: its first [TRACKING_LIMIT] characters. */
        fun tracking(text: String): String = text.characterPrefix(TRACKING_LIMIT)

        /**
         * `paste()`'s text: what the clipboard holds, trimmed, as much of it as the field holds ([tracking]), where the
         * iPhone takes it all; none when nothing is left.
         */
        fun pasted(clipboard: String): String? = clipboard.trimmingWhitespacesAndNewlines().nonEmpty?.let(::tracking)

        /** A check's answer as text, for a window to keep through being made again, as the iPhone's `@State` stays. */
        fun keptAnswer(answer: CarrierDetectionResponse): String = ApiJson.encodeToString(CarrierDetectionResponse.serializer(), answer)

        /** The answer [keptAnswer] kept; none where it no longer reads. */
        fun answer(kept: String): CarrierDetectionResponse? =
            runCatching { ApiJson.decodeFromString(CarrierDetectionResponse.serializer(), kept) }.getOrNull()

        /** The question a carrier picked by hand was asked, as text for a window to keep ([keptAnswer]). */
        fun keptQuestion(question: NumberRefusalRequest): String = ApiJson.encodeToString(NumberRefusalRequest.serializer(), question)

        /** The question [keptQuestion] kept; none where it no longer reads. */
        fun question(kept: String): NumberRefusalRequest? =
            runCatching { ApiJson.decodeFromString(NumberRefusalRequest.serializer(), kept) }.getOrNull()

        /** Where a value stands in a sentence before it takes its place. */
        private const val MARK = "\u0000"
    }
}
