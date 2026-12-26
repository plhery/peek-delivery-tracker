package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.DeliveryAddress
import com.plhery.peekdeliverytracker.core.api.NumberRefusalRequest
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.PlannedTrackingEvent
import com.plhery.peekdeliverytracker.core.api.TrackingEvent
import com.plhery.peekdeliverytracker.core.api.TrackingStage
import java.time.Instant
import java.time.ZoneId
import java.util.UUID

// From ParcelDetailView.swift, what isn't the view. Copying to the clipboard is the app's.

/** Copies a tracking number as its carrier's site takes it. */
object TrackingNumberCopy {
    fun text(number: String, carrier: CarrierId): String =
        if (carrier == CarrierId.Postlogistics) CarrierCatalog.format(number, carrier) else number
}

/**
 * The name `parcelRenameAlert` saves: the one typed, trimmed of whitespace and newlines, cut to its first 80
 * characters as a reader sees them (Swift's `prefix(80)`).
 */
fun parcelName(typed: String): String = typed.trimmingWhitespacesAndNewlines().characterPrefix(80)

/**
 * Where the parcel waits for collection (`waitingAt`): its pickup point while it is ready for pickup, which the page
 * gives a card; afterwards the point is a plain fact ([shipmentFacts]).
 */
val Parcel.waitingAt: PickupPoint?
    get() = if (currentStage == TrackingStage.ReadyForPickup) PickupPoint(carrierData?.pickupPoint) else null

/** The scan's words as the page quotes them, after "What {carrier} says": trimmed, and none when nothing is left. */
val TrackingEvent.quotedWords: String?
    get() = description.trimmingWhitespacesAndNewlines().nonEmpty

/** A fact of the shipment the parcel's page lists (`shipmentFact`): the key of its label, and its value. */
data class ShipmentFact(val key: String, val value: String)

/**
 * The weight unit chosen in Settings, which the sides of parcels follow, saved as its code under [storageKey]:
 * Automatic, the phone's (`auto`), or one unit (`kg`, `lb`).
 */
enum class WeightPreference(val code: String, private val unit: WeightUnit?) {
    Automatic("auto", null),
    Kilograms("kg", WeightUnit.Kilograms),
    Pounds("lb", WeightUnit.Pounds),
    ;

    /** The unit weights are written in: the one chosen, else the phone's, `system`. */
    fun resolved(system: WeightUnit): WeightUnit = unit ?: system

    companion object {
        const val storageKey = "sdt.native.weightUnit"

        /** The choice saved; nothing, or what no choice reads as, is Automatic. */
        fun from(saved: String?): WeightPreference = entries.firstOrNull { it.code == saved } ?: Automatic

        /**
         * The weight unit of a reader who chose none yet: the one their distance units brought before weights had a
         * choice of their own, kilograms with kilometres and pounds with miles.
         */
        fun carriedFrom(distance: DistancePreference): WeightPreference = when (distance) {
            DistancePreference.Automatic -> Automatic
            DistancePreference.Kilometres -> Kilograms
            DistancePreference.Miles -> Pounds
        }
    }
}

/** The unit a weight is written in: kilograms, or pounds where the phone measures in US units (`WeightUnit`). */
enum class WeightUnit(val code: String) {
    Kilograms("kg"),
    Pounds("lb"),
    ;

    /**
     * A weight Peek read as a number of kilograms, in this unit and the language's digits: kilograms to three decimals,
     * pounds to one, or to three under a tenth of a pound, and kilograms "кг" in Russian and Ukrainian, as the iPhone
     * and web apps write it.
     */
    fun format(kilograms: Double, language: AppLanguage): String = when (this) {
        Kilograms -> foundationDecimal(kilograms, 3, language) + if (language == AppLanguage.Ru || language == AppLanguage.Uk) " кг" else " kg"
        Pounds -> (kilograms / KILOGRAMS_PER_POUND).let { pounds -> foundationDecimal(pounds, if (pounds < 0.1) 3 else 1, language) + " lb" }
    }

    /**
     * A parcel's dimensions as its carrier wrote them, in inches where weights are written in pounds: two or three sides
     * in centimetres, each to one decimal in the language's digits. Any other text is shown as written, as the iPhone
     * and web apps show it.
     */
    fun dimensions(text: String, language: AppLanguage): String {
        val written = text.trimmingWhitespacesAndNewlines()
        val sides = if (this == Pounds) SIDES_IN_CENTIMETRES.matchEntire(written) else null
        return sides?.groupValues?.drop(1)?.filter { it.isNotEmpty() }
            ?.joinToString(" × ", postfix = " in") { foundationDecimal(it.toDouble() / CENTIMETRES_PER_INCH, 1, language) }
            ?: written
    }

    private companion object {
        const val KILOGRAMS_PER_POUND = 0.45359237
        const val CENTIMETRES_PER_INCH = 2.54

        /** Two or three sides in centimetres, as the carriers' adapters write them: "40 × 30 × 20 cm", "40 x 30.5 cm". */
        val SIDES_IN_CENTIMETRES = Regex("""(\d+(?:\.\d+)?)\s*[x×]\s*(\d+(?:\.\d+)?)(?:\s*[x×]\s*(\d+(?:\.\d+)?))?\s*cm""", RegexOption.IGNORE_CASE)
    }
}

/**
 * The facts of the shipment the parcel's page lists under its numbers, in `liveParcelPass`'s order: what importing it
 * costs (`importCharges`); its pickup point, or where it was picked up once delivered, unless a card shows it
 * ([waitingAt]); once delivered, who the carrier says took it ([receivedBy]); who receives it; once delivered, where it was
 * addressed to ([deliveryAddress]); its weight in [weightUnit] ([WeightUnit.format]); and its dimensions, in inches with
 * pounds ([WeightUnit.dimensions]), each trimmed and left out when empty. Null without carrier data, where the page lists nothing.
 */
fun Localizer.shipmentFacts(parcel: Parcel, weightUnit: WeightUnit = this.weightUnit): List<ShipmentFact>? {
    val details = parcel.carrierData ?: return null
    fun trimmed(value: String?) = value?.trimmingWhitespacesAndNewlines()?.nonEmpty
    val facts = mutableListOf<ShipmentFact>()
    importCharges(parcel)?.let { facts += ShipmentFact("detail.importCharges", it.text) }
    val pickup = trimmed(details.pickupPoint)
    if (parcel.waitingAt == null && pickup != null) {
        facts += ShipmentFact(if (parcel.currentStage == TrackingStage.Delivered) "detail.collectedAt" else "detail.pickupPoint", pickup)
    }
    receivedBy(parcel)?.let { facts += ShipmentFact("detail.receivedBy", it) }
    trimmed(details.receiverName)?.let { facts += ShipmentFact("detail.recipient", it) }
    parcel.deliveryAddress?.let { facts += ShipmentFact("detail.deliveryAddress", it) }
    val weight = details.weightKg
    if (weight != null && weight.isFinite() && weight > 0) {
        facts += ShipmentFact("detail.weight", weightUnit.format(weight, language))
    }
    trimmed(details.dimensionsText)?.let { facts += ShipmentFact("detail.dimensions", weightUnit.dimensions(it, language)) }
    return facts
}

/**
 * Who the carrier says took a delivered parcel: the name or place as it writes it, or "Recipient" where it says only
 * that the recipient did (`signed_by_recipient`). Null before delivery and where the carrier names nobody.
 */
fun Localizer.receivedBy(parcel: Parcel): String? {
    val details = parcel.carrierData?.takeIf { parcel.currentStage == TrackingStage.Delivered } ?: return null
    return details.signedBy?.trimmingWhitespacesAndNewlines()?.nonEmpty
        ?: if (details.signedByRecipient == true) text("detail.recipient") else null
}

/** Where a delivered parcel was addressed to, as its carrier gives it: often a town or a postcode alone. */
val Parcel.deliveryAddress: String?
    get() = carrierData?.receiverAddress?.takeIf { currentStage == TrackingStage.Delivered }?.trimmingWhitespacesAndNewlines()?.nonEmpty

/** A day of the parcel's journal (`JournalDay`): what heads it, when it starts, and its rows. */
data class JournalDay(
    val id: String,
    val label: String,
    /** The start of the day; null for scans without a readable date, which stay last. */
    val start: Instant?,
    val entries: List<JournalEntry>,
)

/**
 * The journal's rows by day (`journalDays`), in the phone's zone: each day headed "today", "yesterday" or its short
 * date ([Localizer.shortDate]). A scan dated by its day alone sits under that day, wherever the reader is; scans
 * without a readable date group under their raw `occurredAt` and stay last. Days newest first, and days that start
 * together in the rows' order: a scan dated by its day alone can sort among the day before's scans, west of the
 * carrier's zone.
 */
fun Localizer.journalDays(entries: List<JournalEntry>, now: Instant = AppClock.now()): List<JournalDay> {
    val zone = ZoneId.systemDefault()
    val today = now.atZone(zone).toLocalDate()
    val days = mutableListOf<JournalDay>()
    for (entry in entries) {
        val event = entry.event
        val date = event.displayDate
        val start = date?.atZone(zone)?.toLocalDate()?.atStartOfDay(zone)?.toInstant()
        val key = start?.let { it.epochSecond.toDouble().swiftDescription() } ?: event.occurredAt
        val index = days.indexOfFirst { it.id.equalsCanonically(key) }
        if (index >= 0) {
            days[index] = days[index].copy(entries = days[index].entries + entry)
            continue
        }
        val label = if (date == null) {
            event.occurredAt
        } else {
            when (date.atZone(zone).toLocalDate()) {
                today -> text("time.today")
                today.minusDays(1) -> text("time.yesterday")
                else -> shortDate(date, now)
            }
        }
        days += JournalDay(key, label, start, listOf(entry))
    }
    // A stable sort: days that start together keep the rows' order.
    return days.sortedByDescending { it.start ?: distantPast }
}

/**
 * Foundation's `Date.distantPast`, where the journal's days without a date sort: the first day of year 1 in the Julian
 * calendar, two days before the proleptic Gregorian one.
 */
private val distantPast: Instant = Instant.ofEpochSecond(-62_135_769_600)

/**
 * The clock time of a journal row (`JournalEventRow.time`): none for a scan the carrier dated by its day alone, whose
 * day heads the group, and "—" for a date that doesn't read.
 */
fun Localizer.journalTime(event: TrackingEvent): String {
    if (event.calendarDay != null) return ""
    val date = DateParser.date(event.occurredAt) ?: return "—"
    return clockTime(date)
}

/**
 * A scan's words in the journal (`wording`): the carrier's, or its template's in the app language when the carrier's are
 * in another, else its stage's, "Sent back" for the return of a parcel that is (`sentBack`, [Parcel.wasSentBack]). Its
 * owner's delivered mark reads "Marked as delivered by you".
 */
fun Localizer.journalWording(event: TrackingEvent, sentBack: Boolean = false): String =
    if (event.isMarked) {
        text("parcel.markedByYou")
    } else {
        val stage = if (sentBack && event.stage == TrackingStage.Returned) SENT_BACK_KEY else event.stage.localizationKey
        eventDescription(event.description.nonEmpty ?: text(stage), event.template)
    }

/** The language a scan's words are in when they show as the carrier wrote them, in another than the reader's (`foreignWording`). */
fun Localizer.foreignWording(event: TrackingEvent): String? {
    val written = event.template?.language ?: event.wordingLanguage ?: return null
    val words = event.description.nonEmpty
    return written.takeIf {
        !event.isMarked && words != null && it.substringBefore('-') != language.rawValue.substringBefore('-') &&
            eventDescription(words, event.template) == words
    }
}

/**
 * The step to name over a scan's words in another language than the reader's (`stepsAbove`), by the scan's id, for one
 * day's scans as the history lists them. A step the line right above already says, or is itself under, isn't said again,
 * and a notice in no stage has none.
 */
fun Localizer.stepsAbove(events: List<TrackingEvent>, sentBack: Boolean = false): Map<UUID, String> {
    fun said(words: String) = words.nfc().lowercase(language.locale)
    val steps = mutableMapOf<UUID, String>()
    var above = emptyList<String>()
    for (event in events) {
        val words = said(journalWording(event, sentBack))
        val step = if (event.stage == TrackingStage.Pending || foreignWording(event) == null) null else {
            text(if (sentBack && event.stage == TrackingStage.Returned) SENT_BACK_KEY else event.stage.localizationKey)
        }
        if (step != null && said(step) != words && said(step) !in above) steps[event.id] = step
        above = listOfNotNull(words, step?.let(::said))
    }
    return steps
}

/**
 * The words of the rows under a scan (`relayedWordings`), once each, and only those that differ from the scan's. One told on
 * another day than the scan, in the phone's zone, says that day ([Localizer.shortDate]): a carrier's notices stand under
 * the scan the parcel was left at, and the newest of them can be days younger.
 */
fun Localizer.relayedWordings(entry: JournalEntry, sentBack: Boolean = false, now: Instant = AppClock.now()): List<String> {
    // A Swift Set of strings: canonically equivalent words are the same words.
    val seen = hashSetOf(journalWording(entry.event, sentBack).nfc())
    val zone = ZoneId.systemDefault()
    val day = entry.event.displayDate?.atZone(zone)?.toLocalDate()
    return entry.relays.mapNotNull { row ->
        val words = journalWording(row, sentBack)
        val told = row.displayDate
        when {
            !seen.add(words.nfc()) -> null
            told == null || told.atZone(zone).toLocalDate() == day -> words
            else -> "$words · ${shortDate(told, now)}"
        }
    }
}

/**
 * What a row's copies say in other words than its scan, once each, for an assistant: in the carrier's own words, with the
 * day they were told where that is another one, as the newest notice under a scan can be days younger. The web's `relayWords`.
 */
val JournalEntry.alsoTold: List<String>
    get() {
        fun words(row: TrackingEvent) = row.description.nfc().trimmingWhitespacesAndNewlines()
        fun day(row: TrackingEvent) =
            row.displayDate?.atZone(ZoneId.systemDefault())?.toLocalDate()?.toString() ?: row.occurredAt.take(DAY_LENGTH)
        val seen = hashSetOf("", words(event))
        return relays.filter { seen.add(words(it)) }.map { if (day(it) == day(event)) words(it) else "${words(it)} (${day(it)})" }
    }

/** The length of a day as `2026-12-28`, which a scan's moment starts with. */
private const val DAY_LENGTH = 10

/**
 * Under a carrier's run of the very same update (`JournalEventRow.sameSince`), since when the parcel sat: the run's
 * first scan's time when that was on this scan's day in the phone's zone, else its short date, as the days' headings
 * write it. None when the row is no such run, its first scan isn't among its copies, or is dated by this scan's day
 * alone, which heads the row already.
 */
fun Localizer.sameSince(entry: JournalEntry, now: Instant = AppClock.now()): String? {
    val start = entry.runStart ?: return null
    val began = start.displayDate ?: return null
    val zone = ZoneId.systemDefault()
    val end = entry.event.displayDate
    if (end == null || began.atZone(zone).toLocalDate() != end.atZone(zone).toLocalDate()) {
        return text("timeline.sameSince.day", mapOf("day" to shortDate(began, now)))
    }
    return if (start.showsTime) text("timeline.sameSince.time", mapOf("time" to clockTime(began))) else null
}

/** Where the journal says a scan was: its location trimmed, and none when nothing is left. */
val TrackingEvent.journalLocation: String?
    get() = location?.trimmingWhitespacesAndNewlines()?.nonEmpty

/**
 * The steps the carrier planned or wrote in advance as the journal lists them (`PredictedSteps`), newest first; steps
 * without a readable date last, and steps of the same moment in their order.
 */
fun plannedNewestFirst(steps: List<PlannedTrackingEvent>): List<PlannedTrackingEvent> =
    steps.sortedByDescending { it.displayDate ?: distantPast }

/**
 * Whether a planned step's time is still ahead, as the server serves it: a step dated by its day alone stands through
 * that day, which starts at `occurredAt` in the carrier's zone. So a carrier's pre-written "Delivered" never shows as
 * planned for a time gone by.
 */
fun PlannedTrackingEvent.isAhead(now: Instant): Boolean = aheadUntil?.let { it > now } ?: false

/**
 * The moment the step stops being ahead, when an open journal drops it: for a step dated by its day alone, the next
 * midnight in the carrier's zone as the server gives it (`expiresAt`, 23 or 25 hours on as the clocks change), or a day
 * on from its start.
 */
val PlannedTrackingEvent.aheadUntil: Instant?
    get() {
        expiresAt?.let(DateParser::date)?.let { return it }
        val at = DateParser.date(occurredAt) ?: return null
        return if (day == null) at else at.plusSeconds(24 * 60 * 60)
    }

/** A planned step's words, as a scan's ([journalWording]): the carrier's, else its stage's, in the app language. */
fun Localizer.plannedWording(step: PlannedTrackingEvent): String =
    eventDescription(step.description.nonEmpty ?: text(step.stage.localizationKey), step.template)

/** Where the journal says a planned step will be: its location trimmed, and none when nothing is left. */
val PlannedTrackingEvent.journalLocation: String?
    get() = location?.trimmingWhitespacesAndNewlines()?.nonEmpty

/**
 * The day a step the carrier's site shows was predicted for, as its row says it: "Predicted for" and its day
 * ([Localizer.plannedDate]), "Predicted for Mon 16 Nov, 09:00"; once that time has passed, what it was written in
 * advance for, "Written in advance for Mon 16 Nov, 09:00". Nothing for a date that doesn't read.
 */
fun Localizer.predictedDate(step: PlannedTrackingEvent, now: Instant = AppClock.now()): String {
    val day = plannedDate(step, now)
    val key = if (step.isAhead(now)) "timeline.predicted.when" else "timeline.writtenAhead.when"
    return if (day.isEmpty()) "" else text(key, mapOf("when" to day))
}

/**
 * What TalkBack reads of a predicted step's row: its words, the day it was predicted for ([Localizer.predictedDate])
 * and where it will be as the location row reads it (the town its place names, for one written in another script),
 * without the flag, joined by ", ".
 */
fun Localizer.predictedStepLabel(step: PlannedTrackingEvent, now: Instant = AppClock.now()): String {
    val place = step.journalLocation?.let { location ->
        val place = TrackingLocation.place(location, step.place, language, step.writtenPlace)
        val country = place.country
        when {
            country == null -> place.name
            place.name.isEmpty() -> TrackingLocation.countryName(country, language)
            else -> "${place.name}, ${TrackingLocation.countryName(country, language)}"
        }
    }
    return listOfNotNull(plannedWording(step), predictedDate(step, now), place).filter { it.isNotEmpty() }.joinToString(", ")
}

/**
 * A tracking provider's postcode request as the parcel page and the carrier editor word it: the provider needs the
 * delivery postcode, or found no parcel with the parcel's own ([refused]), which its owner is asked to check.
 */
fun Localizer.providerRequest(provider: String, refused: String?): String =
    if (refused == null) text("detail.providerInputNeeded", mapOf("provider" to provider))
    else text("detail.postcodeRefused", mapOf("carrier" to provider, "postcode" to refused))

/**
 * What the change-carrier sheet (`ChangeCarrierView`) holds and works out for [parcel]: the carrier chosen, null while
 * automatic detection is, the fields typed, and the delivery country chosen beside the postcode until another carrier
 * is chosen. The view's own state is the app's; this is its arithmetic, with [region] the phone's country
 * (`CarrierCatalog.deviceCountry()`).
 */
data class CarrierChange(
    val parcel: Parcel,
    val chosenCarrier: CarrierId?,
    val trackingUrl: String,
    val deliveryPostcode: String,
    val chosenPostcodeCountry: String? = null,
    /** The parcel's own digits while its carrier stays; none for another. Cleared, none are sent, which removes them. */
    val phoneDigits: String = "",
    val providerPostcode: String = "",
    val catalog: CarrierCatalog = CarrierCatalog.shared,
    val region: String? = CarrierCatalog.deviceCountry(),
    /** What was typed of the address a carrier needs in its link; until then the fields show the link's own. */
    val typedAddress: TypedAddress = TypedAddress(),
) {
    /** Filed under none: no carrier, or the international post. */
    val unfiled: Boolean get() = parcel.carrier == CarrierId.Unknown || parcel.carrier == CarrierId.InternationalPost

    /**
     * Automatic detection files the parcel as adding it would: under the carrier its number's shape names, else under
     * none, and Peek looks for it. A parcel filed under none already is. An Amazon number is tracked through Amazon
     * Shipping alone: none.
     */
    val automaticCarrier: CarrierId?
        get() {
            if (catalog.isAmazonTrackingNumber(parcel.trackingNumber)) return null
            if (unfiled) return parcel.carrier
            val match = catalog.detect(parcel.trackingNumber)
            return if (match.confidence == CarrierMatch.Confidence.High) match.carrier else CarrierId.Unknown
        }

    val automatic: Boolean get() = chosenCarrier == null

    /** The carrier the change files the parcel under. */
    val selectedCarrier: CarrierId get() = chosenCarrier ?: automaticCarrier ?: parcel.carrier

    /** The carrier's row: "add.detect" while automatic, else the carrier's name. */
    fun carrierName(localizer: Localizer): String =
        if (automatic) localizer.text("add.detect") else catalog.info(selectedCarrier, localizer.language).displayName

    /** What automatic detection does: names the carrier the number names, or says Peek finds one. */
    fun automaticDescription(localizer: Localizer): String {
        val carrier = automaticCarrier
        if (carrier == null || carrier == CarrierId.Unknown || carrier == CarrierId.InternationalPost) {
            return localizer.text("picker.auto.change")
        }
        return localizer.text("picker.auto.detected", mapOf("carrier" to catalog.info(carrier, localizer.language).displayName))
    }

    /** The line under the carrier's row: the automatic description, or how the carrier tracks. */
    fun hint(localizer: Localizer): String =
        if (automatic) automaticDescription(localizer)
        else localizer.text(catalog.trackingHintKey(selectedCarrier), mapOf("carrier" to catalog.info(selectedCarrier, localizer.language).displayName))

    /** The postcode and house number a carrier needs together, read from the parcel's link and kept in it. */
    val address: CarrierAddressForm?
        get() = catalog.addressForm(
            selectedCarrier, parcel.trackingNumber, parcel.trackingUrl.takeIf { selectedCarrier == parcel.carrier }, typedAddress,
        )

    /** The house number is asked for while the parcel's link lacks it; after that its field is there to correct. */
    val lacksHouseNumber: Boolean get() = address?.given == false

    /** The carrier's fields, before the postcode's country or a provider's request changes any. */
    private val carrierFields: List<CarrierRequirement>
        get() = address?.requirements ?: catalog.changeRequirements(selectedCarrier, parcel)

    /**
     * The carrier's fields, the postcode's shaped for the country beside it, and required while a provider asks for it
     * ([providerAsks]), which leaves a house number beside it to the reader.
     */
    val requirements: List<CarrierRequirement>
        get() {
            val country = postcodeCountry
            val asked = providerAsks && carrierPostcodeRequirement != null
            return carrierFields.map {
                val requirement = catalog.postcodeRequirement(it, selectedCarrier, country)
                when {
                    asked && requirement.field == CarrierRequirement.Field.DpdPostcode -> requirement.copy(optional = false)
                    asked && requirement.field == CarrierRequirement.Field.HouseNumber -> requirement.copy(optional = true)
                    else -> requirement
                }
            }
        }

    /** The pair the refusal check asks the server about: a carrier chosen by hand and the number, outside the demo. */
    fun refusalQuestion(demo: Boolean): NumberRefusalRequest? =
        NumberRefusals.question(if (automatic) null else selectedCarrier, CarrierCatalog.normalize(parcel.trackingNumber), demo)

    /** A section the picker opens with: its id, its title's key and its carriers. */
    data class PickerSection(val id: String, val titleKey: String, val carriers: List<CarrierId>)

    /**
     * After automatic detection, the parcel's own carrier unless it is filed automatically or among the carriers its
     * number fits, which come next (those of [country], the reader's, first), then the ones used before (of
     * [parcels]). So the carrier it has is in view without scrolling, and one no longer offered is there at all.
     */
    fun pickerSections(parcels: List<Parcel>, country: String? = null): List<PickerSection> {
        val match = catalog.detect(parcel.trackingNumber)
        val high = match.confidence == CarrierMatch.Confidence.High
        val fitting = CarrierPickerSearch.inReaderCountryFirst(
            (if (high) listOf(match.carrier) else match.candidates).filter { catalog.info(it).selectable }, country, catalog,
        )
        val own = if ((automaticCarrier != null && unfiled) || parcel.carrier in fitting) emptyList() else listOf(parcel.carrier)
        return listOf(
            PickerSection("current", "picker.section.current", own),
            PickerSection("fits", if (high) "picker.section.detected" else "picker.section.fits", fitting),
            PickerSection(
                "used", "picker.section.used",
                CarrierPickerSearch.usedCarriers(parcels, catalog).filter { it !in fitting && it !in own },
            ),
        )
    }

    val trackingUrlRequirement: CarrierRequirement?
        get() = requirements.firstOrNull { it.field == CarrierRequirement.Field.TrackingUrl }

    /** The carrier's postcode field, before the country beside it shapes it. */
    val carrierPostcodeRequirement: CarrierRequirement?
        get() = carrierFields.firstOrNull { it.field == CarrierRequirement.Field.DpdPostcode }

    /** The postcode in the field: beside a house number, the one typed or the link's, otherwise [deliveryPostcode]. */
    val fieldPostcode: String get() = address?.postcode ?: deliveryPostcode

    /** The house number in the field: the one typed, otherwise the link's. */
    val houseNumber: String get() = address?.houseNumber.orEmpty()

    /** Where the postcode's country starts: the one saved with the parcel's postcode, or the field's own start. */
    val initialPostcodeCountry: String?
        get() = carrierPostcodeRequirement?.let { catalog.initialPostcodeCountry(selectedCarrier, it, parcel, region) }

    /** The country the postcode is from: the one chosen while this field takes it, otherwise where it starts. */
    val postcodeCountry: String?
        get() {
            val requirement = carrierPostcodeRequirement ?: return null
            val chosen = chosenPostcodeCountry
            if (chosen != null && chosen in catalog.postcodeCountries(selectedCarrier, requirement)) return chosen
            return initialPostcodeCountry
        }

    /** The postcode's country, offered beside the field when it takes more than one. */
    val offeredPostcodeCountry: String?
        get() {
            val requirement = carrierPostcodeRequirement ?: return null
            if (catalog.postcodeCountries(selectedCarrier, requirement).size <= 1) return null
            return postcodeCountry
        }

    val postcodeRequirement: CarrierRequirement?
        get() = requirements.firstOrNull { it.field == CarrierRequirement.Field.DpdPostcode }

    val phoneDigitsRequirement: CarrierRequirement?
        get() = requirements.firstOrNull { it.field == CarrierRequirement.Field.PhoneDigits }

    val houseNumberRequirement: CarrierRequirement?
        get() = requirements.firstOrNull { it.field == CarrierRequirement.Field.HouseNumber }

    /** The house number typed is one no address has, once its field was left with it ([left]). */
    fun houseNumberWrong(left: String?): Boolean =
        left == houseNumber && houseNumber.isNotEmpty() && houseNumberRequirement?.isSatisfied(houseNumber) == false

    /**
     * Under the fields (`requirementsHelp`): where the tracking link is, that the provider needs the postcode while it
     * asks for it, else what an optional postcode gives, and why a house number or phone digits are asked and where they
     * go, one under the other; none without any. The house number's line speaks for a postcode beside it, or says what to
     * type instead of one no address has ([houseNumberWrong]).
     */
    fun requirementsHelp(localizer: Localizer, houseNumberWrong: Boolean = false): String? {
        val carrier = mapOf("carrier" to catalog.info(selectedCarrier, localizer.language).displayName)
        val postcode = postcodeRequirement
        return listOfNotNull(
            if (trackingUrlRequirement != null) localizer.text("add.requirement.trackingUrlHelp") else null,
            when {
                postcode == null -> null
                providerAsks -> localizer.providerRequest(inputProvider.orEmpty(), refusedPostcode)
                address == null && postcode.isOptional -> localizer.text(catalog.changePostcodeHelpKey(selectedCarrier, parcel), carrier)
                else -> null
            },
            address?.let {
                when {
                    houseNumberWrong -> localizer.text("error.houseNumber")
                    it.together && !providerAsks -> localizer.text("add.requirement.addressHelp", carrier)
                    else -> localizer.text("add.requirement.houseNumberHelp", carrier)
                }
            },
            if (phoneDigitsRequirement != null) localizer.text("add.requirement.phoneDigitsHelp", carrier) else null,
        ).joinToString("\n").nonEmpty
    }

    /** The keyboard a postcode field opens with (`keyboardType`). */
    enum class PostcodeKeys { NumberPad, NumbersAndPunctuation, AsciiCapable }

    /**
     * The number pad for a numeric field, the number keys first where the example of the country it reads (or the
     * phone's) is all digits, else the letters.
     */
    fun postcodeKeys(requirement: CarrierRequirement): PostcodeKeys {
        if (requirement.inputMode == "numeric") return PostcodeKeys.NumberPad
        val example = catalog.postcodeExample(selectedCarrier, requirement, if (requirement.readsCountry == true) postcodeCountry else region)
        return if (requirement.startsWithNumberKeys(example)) PostcodeKeys.NumbersAndPunctuation else PostcodeKeys.AsciiCapable
    }

    /** The lookup's provider asks for the delivery postcode, while the parcel stays with its carrier. */
    val providerAsks: Boolean
        get() = selectedCarrier == parcel.carrier && parcel.carrierData?.routing?.providerInputNeeded != null

    /**
     * The provider's postcode gets a field of its own: the carrier has no postcode field. One that has (PostNL's for a
     * 3S number) takes the request, since every provider receives the parcel's postcode.
     */
    val needsProviderPostcode: Boolean
        get() = providerAsks && carrierPostcodeRequirement == null

    /** The provider that asks for it ([providerAsks]). */
    val inputProvider: String? get() = parcel.carrierData?.routing?.providerInputNeeded?.provider

    /**
     * The parcel's postcode, in the carrier's field, that the provider was sent and asked for one with all the same
     * ([providerAsks]): the owner is asked to check it.
     */
    val refusedPostcode: String?
        get() = if (providerAsks && carrierPostcodeRequirement != null) parcel.providerRefusedPostcode else null

    /**
     * The provider's postcode as sent: trimmed, in capitals, and none unless it has the shape of a postcode. Its own
     * field's, or the carrier's when that postcode goes into a link ([address]); none while the carrier's field answers
     * the provider, whose postcode goes with the parcel.
     */
    val normalizedProviderPostcode: String?
        get() {
            if (!needsProviderPostcode && !(providerAsks && address != null)) return null
            val value = (if (needsProviderPostcode) providerPostcode else fieldPostcode).trimmingWhitespacesAndNewlines().uppercase()
            return if (CatalogExpressions.foundationMatches(value, PROVIDER_POSTCODE)) value else null
        }

    /** A parcel given its carrier's address no longer needs the provider's postcode. */
    val providerOptional: Boolean get() = address != null && detailsChanged

    val normalizedTrackingUrl: String
        get() {
            address?.let { return it.trackingUrl.orEmpty() }
            return trackingUrlRequirement?.normalizedValue(trackingUrl) ?: ""
        }

    /** None beside a house number: that postcode goes into the carrier's link. */
    val normalizedPostcode: String get() = if (address != null) "" else postcodeRequirement?.normalizedValue(deliveryPostcode) ?: ""

    /** The digits sent: only while the carrier asks for them. */
    val normalizedPhoneDigits: String get() = phoneDigitsRequirement?.normalizedValue(phoneDigits) ?: ""

    /** Something differs from the parcel: its carrier, a field, the postcode's country, or a provider's postcode given. */
    val changed: Boolean get() = normalizedProviderPostcode != null || detailsChanged

    private val detailsChanged: Boolean
        get() = selectedCarrier != parcel.carrier || address?.deliveryAddress != null ||
            normalizedTrackingUrl != (parcel.trackingUrl ?: "") ||
            normalizedPostcode != (parcel.dpdPostcode ?: "") ||
            normalizedPhoneDigits != (parcel.phoneDigits ?: "") ||
            (normalizedPostcode.isNotEmpty() && postcodeCountry != initialPostcodeCountry)

    /** A change with every field it needs, the tracking link a secure web address. */
    val canSave: Boolean
        get() {
            if (needsProviderPostcode && normalizedProviderPostcode == null &&
                !(providerOptional && providerPostcode.trimmingWhitespacesAndNewlines().isEmpty())
            ) return false
            if (!changed) return false
            for (requirement in requirements) {
                when (requirement.field) {
                    CarrierRequirement.Field.TrackingUrl -> if (!requirement.isSatisfiedByLink(trackingUrl)) return false
                    CarrierRequirement.Field.DpdPostcode -> if (!requirement.isSatisfied(fieldPostcode)) return false
                    CarrierRequirement.Field.HouseNumber -> if (!requirement.isSatisfied(houseNumber)) return false
                    CarrierRequirement.Field.PhoneDigits -> if (!requirement.isSatisfied(phoneDigits)) return false
                }
            }
            return true
        }

    /**
     * The link, the postcode and the phone digits as `save()` sends them: none when empty. A field emptied of the parcel's
     * own postcode says so: the service keeps the postcode of a carrier that lists none (DHL) when a change leaves it out.
     */
    val sentTrackingUrl: String? get() = normalizedTrackingUrl.nonEmpty
    val sentPostcode: String?
        get() {
            val removed = address == null && postcodeRequirement != null && selectedCarrier == parcel.carrier && parcel.dpdPostcode?.nonEmpty != null
            return normalizedPostcode.nonEmpty ?: if (removed) "" else null
        }
    val sentPhoneDigits: String? get() = normalizedPhoneDigits.nonEmpty

    /** The delivery address `save()` sends in place of a link, once it is complete ([address]). */
    val sentDeliveryAddress: DeliveryAddress? get() = address?.deliveryAddress

    /**
     * The provider's postcodes of the saves the change takes, one after the other: one save, but for a parcel given its
     * carrier's address, whose details are saved first. The service takes a tracking service's postcode only for a parcel
     * saved with them; the link of a parcel followed without an account ([guest]) takes one of the two.
     */
    fun saves(guest: Boolean): List<String?> {
        val provider = normalizedProviderPostcode
        return when {
            address == null || !detailsChanged -> listOf(provider)
            provider == null || guest -> listOf(null)
            else -> listOf(null, provider)
        }
    }

    /** The save gives a parcel the house number its link lacked, which is counted. */
    val givesHouseNumber: Boolean get() = lacksHouseNumber && detailsChanged && !typedAddress.houseNumber.isNullOrEmpty()

    /** The save gives other digits for those the parcel's carrier refused, which is counted. */
    val correctsPhoneDigits: Boolean
        get() = parcel.refusedPhoneDigits != null && selectedCarrier == parcel.carrier &&
            normalizedPhoneDigits.isNotEmpty() && normalizedPhoneDigits != parcel.phoneDigits

    /** The save gives the postcode that names where the parcel waits, which its page asked for: counted. */
    val givesPickupPostcode: Boolean
        get() = selectedCarrier == parcel.carrier && normalizedPostcode.isNotEmpty() && parcel.asksPickupPostcode(catalog)

    /** The country sent with the postcode: none without one, nor for the carrier's home country. */
    val sentPostcodeCountry: String? get() = catalog.sentPostcodeCountry(postcodeCountry, normalizedPostcode, selectedCarrier)

    /**
     * The postcode offered under the optional field while it is empty, as in Add, filled in only at a tap, with the
     * country it was given from where the field reads it.
     */
    fun offeredPostcode(given: List<GivenPostcode>): GivenPostcode? {
        val requirement = carrierPostcodeRequirement?.takeIf { (it.isOptional || address != null) && fieldPostcode.isEmpty() } ?: return null
        return rememberedPostcode(requirement, given)
    }

    /** The postcode given before that fits the field, from the country chosen beside it once one is. */
    private fun rememberedPostcode(requirement: CarrierRequirement, given: List<GivenPostcode>): GivenPostcode? {
        val chosen = chosenPostcodeCountry?.takeIf { it in catalog.postcodeCountries(selectedCarrier, requirement) }
        return catalog.rememberedPostcode(selectedCarrier, requirement, given, chosen)
    }

    /** An empty required postcode field starting, as in Add, from the last postcode given that fits, with its country. */
    private fun prefilled(given: List<GivenPostcode>): CarrierChange {
        val requirement = carrierPostcodeRequirement?.takeIf { !it.isOptional && address == null } ?: return this
        if (deliveryPostcode.isNotEmpty()) return this
        val start = rememberedPostcode(requirement, given) ?: return this
        return copy(deliveryPostcode = start.postcode, chosenPostcodeCountry = start.country ?: chosenPostcodeCountry)
    }

    /**
     * The change with `carrier` chosen (null for automatic detection). Another carrier to file under starts its fields
     * from the parcel's own on its own carrier, else empty, an empty required postcode from those `given` before, and
     * the country from the field's start (`onChange(of: selectedCarrier)`).
     */
    fun choosing(carrier: CarrierId?, given: List<GivenPostcode> = emptyList()): CarrierChange {
        val next = copy(chosenCarrier = carrier)
        if (next.selectedCarrier == selectedCarrier) return next
        val own = next.selectedCarrier == parcel.carrier
        return next.copy(
            trackingUrl = if (own) parcel.trackingUrl ?: "" else "",
            deliveryPostcode = if (own) parcel.dpdPostcode ?: "" else "",
            phoneDigits = if (own) parcel.phoneDigits ?: "" else "",
            chosenPostcodeCountry = null,
            typedAddress = TypedAddress(),
        ).prefilled(given)
    }

    companion object {
        /**
         * The sheet as it opens on [parcel] (`init(parcel:initialCarrier:)`), on [initialCarrier] where a prompt names
         * one: an unfiled parcel on its own carrier starts on automatic detection, but for an Amazon number; the link,
         * the postcode and the phone digits start from the parcel's on its own carrier, and an empty required postcode
         * from those [given] before. A parcel followed without an account has no digits: its link never shows them, so
         * its field starts empty.
         */
        fun start(
            parcel: Parcel,
            initialCarrier: CarrierId? = null,
            catalog: CarrierCatalog = CarrierCatalog.shared,
            region: String? = CarrierCatalog.deviceCountry(),
            given: List<GivenPostcode> = emptyList(),
        ): CarrierChange {
            val carrier = initialCarrier ?: parcel.carrier
            val unfiled = parcel.carrier == CarrierId.Unknown || parcel.carrier == CarrierId.InternationalPost
            val own = carrier == parcel.carrier
            return CarrierChange(
                parcel = parcel,
                chosenCarrier = if (unfiled && own && !catalog.isAmazonTrackingNumber(parcel.trackingNumber)) null else carrier,
                trackingUrl = if (own) parcel.trackingUrl ?: "" else "",
                deliveryPostcode = if (own) parcel.dpdPostcode ?: "" else "",
                phoneDigits = if (own) parcel.phoneDigits ?: "" else "",
                catalog = catalog,
                region = region,
            ).prefilled(given)
        }

        /** A postcode as a provider takes it, in capitals. */
        private const val PROVIDER_POSTCODE = "^(?=.{3,12}$)(?=.*[0-9])[A-Z0-9]+(?:[ -][A-Z0-9]+)*$"
    }
}
