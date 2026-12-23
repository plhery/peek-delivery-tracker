package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.ApiJson
import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.CarrierQuestionKind
import java.security.MessageDigest
import java.time.Instant
import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable
import kotlinx.serialization.builtins.MapSerializer
import kotlinx.serialization.builtins.serializer

// CarrierAsk.swift: what stands behind "Do you know who delivers it?". The question's view is the app's.

/**
 * Where a carrier was tapped under "Do you know who delivers it?", as the website counts it: its place among the
 * carriers offered, or `other` for "Another carrier" and "Choose the carrier".
 */
@Serializable
enum class CarrierAskSpot(val rawValue: String) {
    @SerialName("first") First("first"),
    @SerialName("second") Second("second"),
    @SerialName("third") Third("third"),
    @SerialName("other") Other("other"),
    ;

    companion object {
        /** The place of the carrier offered at `index`. */
        fun place(index: Int): CarrierAskSpot = listOf(First, Second, Third)[index.coerceIn(0, 2)]
    }
}

/** The carrier being asked about the parcel, shown in place of the one tapped. */
data class CarrierAsking(val carrier: CarrierId, val spot: CarrierAskSpot)

/** The list a tap opens: every carrier, the ones that share the name tapped first. */
data class CarrierAskPicking(val spot: CarrierAskSpot, val name: String? = null, val carriers: List<CarrierId> = emptyList())

/**
 * Which carrier this device's reader tapped for a parcel, until a carrier's scans arrive: how often the tapped one turns
 * out to have the parcel is counted then, once a parcel (`parcel-carrier-ask-answered`). Mirrors `src/lib/carrierAsk.ts`.
 * A parcel is kept by its number's digest, as moving it to a carrier can give it another id. Nothing of it leaves the
 * device but that count.
 */
class CarrierPicks(
    private val defaults: UserDefaults,
    private val now: () -> Instant = AppClock::now,
    private val report: (DeliveryAnalytics.Outcome, CarrierAskSpot, CarrierQuestionKind) -> Unit,
) {
    /** `at` is Swift's `Date` in JSON: seconds since 2001. */
    @Serializable
    private data class Pick(val carrier: CarrierId, val spot: CarrierAskSpot, val reason: CarrierQuestionKind, val at: Double)

    /** Notes the carrier a parcel's reader tapped, or chose in the list behind the tap. */
    fun note(trackingNumber: String, carrier: CarrierId, spot: CarrierAskSpot, reason: CarrierQuestionKind) {
        write(read() + (digest(trackingNumber) to Pick(carrier, spot, reason, now().timeIntervalSinceReferenceDate)))
    }

    /** Counts, once, whether the carrier whose scans arrived is the one tapped for the parcel. */
    fun settle(trackingNumber: String, answered: CarrierId) {
        val picks = read()
        val digest = digest(trackingNumber)
        val pick = picks[digest] ?: return
        write(picks - digest)
        report(if (pick.carrier == answered) DeliveryAnalytics.Outcome.Success else DeliveryAnalytics.Outcome.Error, pick.spot, pick.reason)
    }

    private fun digest(trackingNumber: String): String =
        MessageDigest.getInstance("SHA-256").digest(CarrierCatalog.normalize(trackingNumber).toByteArray(Charsets.UTF_8))
            .joinToString("") { "%02x".format(it.toInt() and 0xFF) }

    private fun read(): Map<String, Pick> {
        val data = defaults.data(forKey = key) ?: return emptyMap()
        val picks = runCatching { ApiJson.decodeFromString(format, data.decodeToString()) }.getOrNull() ?: return emptyMap()
        val now = now().timeIntervalSinceReferenceDate
        return picks.filterValues { now - it.at >= 0 && now - it.at < kept }
    }

    private fun write(picks: Map<String, Pick>) {
        if (picks.isEmpty()) return defaults.removeObject(forKey = key)
        val latest = picks.entries.sortedByDescending { it.value.at }.take(limit)
        defaults.set(JsonEncoder().encode(format, latest.associate { it.key to it.value }), forKey = key)
    }

    companion object {
        const val key = "sdt.carrierAsk.v1" // gitleaks:allow -- a preference's name

        /** Peek asks the carriers about a number for a month, in seconds: a later answer no longer comes of the tap. */
        const val kept: Double = 30 * 24 * 60 * 60.0
        const val limit = 40

        private val format = MapSerializer(String.serializer(), Pick.serializer())
    }
}
