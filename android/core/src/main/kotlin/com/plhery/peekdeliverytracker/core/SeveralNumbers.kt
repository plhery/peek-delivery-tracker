package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.CreatePackageRequestCarrierFrom
import com.plhery.peekdeliverytracker.core.api.Parcel

// From SeveralNumbers.swift, what isn't the view.

/**
 * What becomes of each number of a text that names several parcels, by its normalized number: it is added, unless the
 * reader left it out ([leftOut]), Peek follows it already ([held]), or this Add added it before a later one failed
 * ([added]). One that was refused ([refused]) stays picked, and a new try leaves it for last.
 */
data class SeveralChoice(
    val leftOut: Set<String> = emptySet(),
    val held: Set<String> = emptySet(),
    val added: Set<String> = emptySet(),
    val refused: Set<String> = emptySet(),
) {
    enum class Standing { Picked, LeftOut, Held, Added }

    fun standing(number: String): Standing = when (number) {
        in added -> Standing.Added
        in held -> Standing.Held
        in leftOut -> Standing.LeftOut
        else -> Standing.Picked
    }

    /** The numbers the button adds, in the order written, one refused before after the others. */
    fun picked(numbers: List<NumberInText>): List<NumberInText> =
        numbers.filter { standing(it.normalized) == Standing.Picked }.sortedBy { it.normalized in refused }

    /** How many of [numbers] this Add added. */
    fun addedCount(numbers: List<NumberInText>): Int = numbers.count { it.normalized in added }

    fun toggling(number: String): SeveralChoice = copy(leftOut = if (number in leftOut) leftOut - number else leftOut + number)

    fun holding(numbers: Collection<String>): SeveralChoice = if (numbers.isEmpty()) this else copy(held = held + numbers)

    fun adding(number: String): SeveralChoice = copy(added = added + number)

    fun refusing(number: String): SeveralChoice = copy(refused = refused + number)

    companion object {
        /** Those of [numbers] a parcel in Peek holds already, by a number of its own or the one its carrier delivers it under. */
        fun followed(numbers: List<NumberInText>, parcels: List<Parcel>): Set<String> {
            if (numbers.isEmpty()) return emptySet()
            val named = numbers.map { it.normalized }.toSet()
            return parcels.flatMap { parcel -> parcel.trackingNumbers.map { it.number } + listOfNotNull(parcel.carrierData?.deliveryTrackingNumber) }
                .map(CarrierCatalog::normalize).filterTo(mutableSetOf()) { it in named }
        }
    }
}

/** One of several numbers as Add sends it. */
data class OneOfSeveral(
    val trackingNumber: String,
    val carrier: CarrierId = CarrierId.Unknown,
    val trackingUrl: String? = null,
    val postcode: String? = null,
    val postcodeCountry: String? = null,
    val carrierFrom: CreatePackageRequestCarrierFrom = CreatePackageRequestCarrierFrom.None,
)

/**
 * One of several numbers as Add sends it (`oneOfSeveral` in src/lib/severalNumbers.ts): with the carrier its format
 * names, and the postcode its own link holds where that carrier takes one, or the one given before where it needs one.
 * Without what its carrier needs it goes under none, and the parcel's page asks.
 */
fun CarrierCatalog.oneOfSeveral(number: NumberInText, given: List<GivenPostcode>, region: String?): OneOfSeveral {
    val match = number.match
    val carrier = match.carrier
    val trackingNumber = match.trackingNumber.trimmingWhitespacesAndNewlines()
    val unnamed = OneOfSeveral(trackingNumber)
    if (carrier == CarrierId.Unknown || match.confidence == CarrierMatch.Confidence.Low) return unnamed
    var one = OneOfSeveral(
        trackingNumber, carrier, trackingUrl = standInLink(carrier, number.normalized, match.trackingUrl),
        carrierFrom = CreatePackageRequestCarrierFrom.Format,
    )
    for (field in requirements(carrier, number.normalized, match.trackingUrl)) {
        when (field.field) {
            CarrierRequirement.Field.TrackingUrl -> {
                if (!field.isSatisfiedByLink(match.trackingUrl.orEmpty())) return unnamed
                one = one.copy(trackingUrl = match.trackingUrl)
            }
            CarrierRequirement.Field.DpdPostcode -> {
                val linked = match.postcode?.takeIf(field::accepts)
                val remembered = if (linked == null && !field.isOptional) rememberedPostcode(carrier, field, given) else null
                val country = remembered?.country ?: initialPostcodeCountry(carrier, field, region = region)
                val shaped = postcodeRequirement(field, carrier, country)
                val postcode = linked ?: remembered?.postcode.orEmpty()
                if (!shaped.isSatisfied(postcode)) return unnamed
                val sent = shaped.normalizedValue(postcode).nonEmpty
                one = one.copy(postcode = sent, postcodeCountry = sentPostcodeCountry(country, sent, carrier))
            }
            CarrierRequirement.Field.HouseNumber, CarrierRequirement.Field.PhoneDigits -> if (!field.isSatisfied("")) return unnamed
        }
    }
    return one
}
