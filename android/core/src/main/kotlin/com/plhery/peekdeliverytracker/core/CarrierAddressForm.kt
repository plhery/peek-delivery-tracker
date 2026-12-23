package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.DeliveryAddress

/** What a form holds of a delivery address: what the reader typed, null for a field they left alone. */
data class TypedAddress(val postcode: String? = null, val houseNumber: String? = null)

/**
 * What was typed of the delivery address a carrier's link takes ([CarrierAddressForm]): kept for the carrier it is for,
 * and apart beside a pasted link that may bring an address, which nothing typed before it, perhaps for another parcel, may
 * replace. A value, as [CarrierPostcodes] is.
 */
data class ParcelAddressInput(private val typed: Map<String, TypedAddress> = emptyMap()) {
    operator fun get(carrier: CarrierId, link: String?): TypedAddress = typed[key(carrier, link)] ?: TypedAddress()

    /** The fields of `carrier`, beside `link`, holding `address`. */
    fun with(carrier: CarrierId, link: String?, address: TypedAddress): ParcelAddressInput =
        copy(typed = typed + (key(carrier, link) to address))

    /** Each carrier and link with its postcode and house number in turn, as text for a window to keep. */
    val kept: List<String> get() = typed.flatMap { (key, address) -> listOf(key, address.postcode ?: NONE, address.houseNumber ?: NONE) }

    companion object {
        /** The addresses [kept] kept. */
        fun from(kept: List<String>): ParcelAddressInput = ParcelAddressInput(
            kept.chunked(3).filter { it.size == 3 }.associate { (key, postcode, houseNumber) ->
                key to TypedAddress(postcode.takeIf { it != NONE }, houseNumber.takeIf { it != NONE })
            },
        )

        private fun key(carrier: CarrierId, link: String?): String = "${carrier.rawValue} ${link.orEmpty()}"

        private const val NONE = "\u0000"
    }
}

/**
 * The delivery postcode and house number, for a carrier that shows a parcel only with both (trans-o-flex). Peek keeps no
 * house number of its own: the service writes the two into the carrier's tracking link, as its shippers send it, which
 * the parcel keeps for that carrier's lookup alone and never shows on a shared link. Mirrors `addressForm` in
 * `src/lib/carriers.ts`.
 */
class CarrierAddressForm private constructor(
    /** Both fields, or the house number alone for a number that carries its postcode: optional, until one is filled. */
    val requirements: List<CarrierRequirement>,
    /** What the fields show: what was typed, otherwise the link's. */
    val postcode: String,
    val houseNumber: String,
    /** Whether the parcel's link already carries the address, so an add need not ask for it. */
    val given: Boolean,
    private val link: String?,
    private val linkHouseNumber: String?,
    private val changed: Boolean,
) {
    /** The postcode and the house number are asked for together: the carrier finds nothing with one of the two. */
    val together: Boolean get() = requirements.size > 1

    /** The typed address, once it is complete: what goes with the parcel in place of a link. */
    val deliveryAddress: DeliveryAddress?
        get() {
            if (!changed || !requirements.all { it.accepts(if (it.field == CarrierRequirement.Field.HouseNumber) houseNumber else postcode) }) return null
            fun value(field: CarrierRequirement.Field, typed: String) = requirements.firstOrNull { it.field == field }?.normalizedValue(typed)
            return DeliveryAddress(
                postcode = value(CarrierRequirement.Field.DpdPostcode, postcode),
                houseNumber = value(CarrierRequirement.Field.HouseNumber, houseNumber).orEmpty(),
            )
        }

    /**
     * The link that goes with the parcel: the one it has while the address stays, none once its house number was taken
     * out, or an address goes in its place.
     */
    val trackingUrl: String? get() = if (deliveryAddress != null || (changed && linkHouseNumber != null)) null else link

    companion object {
        /**
         * The form for `fields`, the carrier's for the number (`CarrierDefinition.Tracking.addressRequirements`); null for
         * a carrier without them.
         */
        fun of(fields: List<CarrierRequirement>, trackingNumber: String, link: String?, typed: TypedAddress): CarrierAddressForm? {
            val houseField = fields.firstOrNull { it.field == CarrierRequirement.Field.HouseNumber } ?: return null
            val postcodeField = fields.firstOrNull { it.field == CarrierRequirement.Field.DpdPostcode }
            val carried = link?.let { carried(it, trackingNumber) }
            val linkPostcode = carried?.postcode?.takeIf { postcodeField?.accepts(it) == true }
            val linkHouse = carried?.houseNumber?.takeIf { houseField.accepts(it) }
            val shownPostcode = typed.postcode ?: linkPostcode.orEmpty()
            val shownHouse = typed.houseNumber ?: linkHouse.orEmpty()
            fun bare(value: String?) = value.orEmpty().trimmingWhitespacesAndNewlines()
            // A field emptied again, or put back as the link has it, changes nothing.
            val changed = (postcodeField != null && bare(shownPostcode) != bare(linkPostcode)) || bare(shownHouse) != bare(linkHouse)
            val started = changed && ((postcodeField != null && bare(shownPostcode).isNotEmpty()) || bare(shownHouse).isNotEmpty())
            return CarrierAddressForm(
                requirements = fields.map { it.copy(optional = !started) },
                postcode = shownPostcode,
                houseNumber = shownHouse,
                given = linkHouse != null && (linkPostcode != null || postcodeField == null),
                link = link,
                linkHouseNumber = linkHouse,
                changed = changed,
            )
        }

        /** The address in a link to the carrier's tracker for this number (`zip`, `streetno`), as shippers send it. */
        private fun carried(link: String, trackingNumber: String): TypedAddress? {
            // A form writes a space as "+", which `UrlComponents` leaves as it is.
            val items = UrlComponents.parse(link.replace("+", "%20"))?.queryItems ?: return null
            fun one(name: String): String? = items.filter { it.name == name }.singleOrNull()?.value?.trimmingWhitespacesAndNewlines()?.nonEmpty
            val number = one("ref") ?: return null
            if (CarrierCatalog.normalize(number) != CarrierCatalog.normalize(trackingNumber)) return null
            return TypedAddress(one("zip"), one("streetno"))
        }
    }
}
