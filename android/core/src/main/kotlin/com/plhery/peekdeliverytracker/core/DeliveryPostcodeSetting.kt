package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.DeliveryPostcode
import kotlinx.serialization.json.JsonNull
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.put

/**
 * The delivery postcode saved in Settings, and the country it is from: Peek gives it to the carriers that need a
 * postcode or show more with one, and Add and Change carrier start from it ([GivenPostcode.settings]). An account's is
 * the server's; a guest's stays on the phone ([PostcodeMemory.delivery]), whose lookups carry it. The demo has none.
 */
object DeliveryPostcodeSetting {
    /** A postcode's shape in any country, as the server checks it: 3 to 12 capitals and digits, a digit among them. */
    private val shape = Regex("^(?=.{3,12}$)(?=.*[0-9])[A-Z0-9]+(?:[ -][A-Z0-9]+)*$")

    /** A postcode as carriers print it, and as the server keeps it: trimmed, in capitals, with single spaces. */
    fun printed(raw: String): String = raw.trim().uppercase().split(Regex("\\s+")).filter { it.isNotEmpty() }.joinToString(" ")

    /** Whether the server takes `raw` as a postcode, once printed. */
    fun isValid(raw: String): Boolean = shape.matches(printed(raw))

    /** Whether the server takes `country` as one a postcode is from: an ISO 3166 code. */
    fun isCountry(country: String?): Boolean = country != null && country in CarrierCatalog.countries

    /**
     * The postcode saved in Settings as Add and Change carrier suggest it, first of all, where one is kept (`account`,
     * an account's or a guest's on this phone); none for the demo.
     */
    fun given(saved: DeliveryPostcode?, account: Boolean): GivenPostcode? {
        if (!account || saved == null) return null
        val postcode = printed(saved.postcode).takeIf { it.isNotEmpty() } ?: return null
        return GivenPostcode(CarrierId.Unknown, postcode, saved.country.uppercase(), settings = true)
    }

    /**
     * The body of the save (`PATCH /api/push/preferences`): `deliveryPostcode` as `{ postcode, country }`, or null to
     * clear it, and the phone's time zone (`timezone`), as every save sends it. A save of anything else leaves
     * `deliveryPostcode` out, which keeps it.
     */
    fun patch(postcode: DeliveryPostcode?, timezone: String): JsonObject = buildJsonObject {
        if (postcode == null) {
            put("deliveryPostcode", JsonNull)
        } else {
            put("deliveryPostcode", buildJsonObject {
                put("postcode", JsonPrimitive(printed(postcode.postcode)))
                put("country", JsonPrimitive(postcode.country.uppercase()))
            })
        }
        put("timezone", JsonPrimitive(timezone))
    }
}

/**
 * The Settings row's form: the postcode saved (`saved`), the country chosen beside the field (none until one is) and
 * what is typed. It starts on the saved postcode and its country, otherwise on the phone's country, if any.
 */
data class DeliveryPostcodeForm(val saved: DeliveryPostcode?, val country: String?, val typed: String) {
    /** What is typed, as it would be saved. */
    val printed: String get() = DeliveryPostcodeSetting.printed(typed)

    /** Save is offered once something is typed and it, or the country, is not what is saved. */
    val canSave: Boolean
        get() = country != null && printed.isNotEmpty() && (saved == null || printed != saved.postcode || country != saved.country)

    /** Whether what is typed has a postcode's shape; checked before it is sent. */
    val isValid: Boolean get() = DeliveryPostcodeSetting.isValid(typed)

    /** What Save sends: the printed postcode and the country, once one is chosen. */
    val request: DeliveryPostcode? get() = country?.let { DeliveryPostcode(printed, it) }

    companion object {
        /** The form as the row opens: on the saved postcode, else empty on the phone's country (`region`), else none. */
        fun start(saved: DeliveryPostcode?, region: String?): DeliveryPostcodeForm {
            if (saved != null) return DeliveryPostcodeForm(saved, saved.country, saved.postcode)
            return DeliveryPostcodeForm(null, region?.uppercase()?.takeIf(DeliveryPostcodeSetting::isCountry), "")
        }
    }
}
