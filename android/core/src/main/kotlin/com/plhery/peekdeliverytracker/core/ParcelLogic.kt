package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.ApiJson
import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.CarrierInputNeeded
import com.plhery.peekdeliverytracker.core.api.CarrierInputNeededField
import com.plhery.peekdeliverytracker.core.api.CarrierInputSuggested
import com.plhery.peekdeliverytracker.core.api.CarrierQuestion
import com.plhery.peekdeliverytracker.core.api.CarrierQuestionKind
import com.plhery.peekdeliverytracker.core.api.NeededDetail
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.PlannedTrackingEvent
import com.plhery.peekdeliverytracker.core.api.RecipientAction
import com.plhery.peekdeliverytracker.core.api.SyncStatus
import com.plhery.peekdeliverytracker.core.api.TrackingEvent
import com.plhery.peekdeliverytracker.core.api.TrackingStage
import java.time.Duration
import java.time.Instant
import java.time.ZoneId
import java.util.Locale
import java.util.UUID
import java.util.concurrent.ConcurrentHashMap
import java.util.regex.Pattern
import kotlin.math.abs
import kotlin.math.roundToLong
import kotlinx.serialization.builtins.ListSerializer
import kotlinx.serialization.builtins.serializer

// ParcelLogic.swift. A tone's colour (`ParcelTone.color`) and a menu item's keyboard shortcut
// (`ParcelMenuItem.shortcut`) are SwiftUI's, and the app's.

enum class ParcelTone { Normal, Warning, Complete }

/** A carrier's pickup point: the first line names it, any further lines give its address. */
data class PickupPoint(val name: String, val address: String?) {
    /** Name and address on one line, for a maps search or the clipboard. */
    val query: String get() = listOfNotNull(name, address).joinToString(", ")

    /**
     * Directions when the carrier gives an address; a search when it only names the place, so the person can check
     * which one it is.
     */
    val mapsUrl: String?
        get() {
            val value = query.addingPercentEncoding(mapsAllowed)
            return "https://maps.apple.com/?${if (address == null) "q" else "daddr"}=$value"
        }

    companion object {
        private val newlines = Regex("[\n\u000B\u000C\r\u0085\u2028\u2029]")
        private val mapsAllowed = UrlComponents.URL_QUERY_ALLOWED - setOf('&', '=', '+', '?', '#')

        /** Swift's failable `init?(_ text:)`: none without a line that names the place. */
        operator fun invoke(text: String?): PickupPoint? {
            val lines = (text ?: "").split(newlines).map { it.trimmingWhitespaces() }.filter { it.isNotEmpty() }
            val first = lines.firstOrNull() ?: return null
            return PickupPoint(first, if (lines.size > 1) lines.drop(1).joinToString(", ") else null)
        }
    }
}

data class StageMetadata(val symbol: String, val tone: ParcelTone, val progress: Int)

val TrackingStage.Companion.core: List<TrackingStage>
    get() = listOf(
        TrackingStage.Pending, TrackingStage.Registered, TrackingStage.Accepted, TrackingStage.InTransit,
        TrackingStage.OutForDelivery, TrackingStage.Delivered,
    )

val TrackingStage.metadata: StageMetadata
    get() = when (this) {
        TrackingStage.Pending -> StageMetadata("magnifyingglass", ParcelTone.Normal, 0)
        TrackingStage.Registered -> StageMetadata("doc.text", ParcelTone.Normal, 1)
        TrackingStage.Accepted -> StageMetadata("shippingbox", ParcelTone.Normal, 2)
        TrackingStage.InTransit -> StageMetadata("truck.box", ParcelTone.Normal, 3)
        TrackingStage.Customs -> StageMetadata("building.columns", ParcelTone.Warning, 3)
        TrackingStage.Exception -> StageMetadata("exclamationmark.circle", ParcelTone.Warning, 3)
        TrackingStage.OutForDelivery -> StageMetadata("bicycle", ParcelTone.Normal, 4)
        TrackingStage.FailedAttempt -> StageMetadata("exclamationmark.triangle", ParcelTone.Warning, 4)
        TrackingStage.ReadyForPickup -> StageMetadata("storefront", ParcelTone.Warning, 4)
        TrackingStage.Delivered -> StageMetadata("checkmark.circle.fill", ParcelTone.Complete, 5)
        TrackingStage.Returned -> StageMetadata("arrow.uturn.backward.circle", ParcelTone.Warning, 5)
    }

val TrackingStage.eventOrder: Int
    get() = when (this) {
        TrackingStage.Pending -> 0
        TrackingStage.Registered -> 1
        TrackingStage.Accepted -> 2
        TrackingStage.InTransit -> 3
        TrackingStage.Customs -> 4
        TrackingStage.Exception -> 5
        TrackingStage.OutForDelivery -> 6
        TrackingStage.FailedAttempt -> 7
        TrackingStage.ReadyForPickup -> 8
        TrackingStage.Delivered -> 9
        TrackingStage.Returned -> 10
    }

val TrackingStage.localizationKey: String get() = "stage.$rawValue"
val TrackingStage.isFinal: Boolean get() = this == TrackingStage.Delivered || this == TrackingStage.Returned

/** Swift's `Dictionary(_:uniquingKeysWith: { first, _ in first })` keyed by id. */
private fun <T> List<T>.firstById(id: (T) -> UUID): Map<UUID, T> {
    val map = HashMap<UUID, T>(size)
    for (element in this) map.putIfAbsent(id(element), element)
    return map
}

/** The carrier an automatic correction replaced, for 12 hours. A parcel filed without a carrier only found one: nothing was swapped. */
fun Parcel.automaticallyChangedFrom(at: Instant = AppClock.now()): CarrierId? {
    val from = carrierData?.autoChangedFrom ?: return null
    if (from == carrier || from == CarrierId.Unknown || from == CarrierId.InternationalPost) return null
    if (carrierData.autoChangedTo != carrier) return null
    val changed = carrierData.autoChangedAt?.let(DateParser::date) ?: return null
    if (at < changed || at.timeIntervalSince(changed) >= 12 * 60 * 60) return null
    return from
}

/** A carrier that knows the number but needs this input before it can track the parcel. */
val Parcel.inputNeeded: CarrierInputNeeded? get() = carrierData?.routing?.inputNeeded

/**
 * Recognition found another carrier that needs the delivery postcode, or the parcel's own carrier needs it to find
 * the parcel, which other sources track meanwhile, while it is still on its way. With nothing tracking it, the sync
 * error asks instead.
 */
val Parcel.inputNeededPrompt: CarrierInputNeeded?
    get() {
        val inputNeeded = inputNeeded ?: return null
        if (inputNeeded.field != CarrierInputNeededField.DpdPostcode || !isActive) return null
        if (inputNeeded.carrier == carrier && (dpdPostcode?.nonEmpty != null || syncError == "carrier:input_required")) return null
        return inputNeeded
    }

/**
 * The stored postcode the parcel's own carrier refused on its last answer (PostNL finding no parcel with it), which
 * its owner is asked to check.
 */
val Parcel.refusedPostcode: String?
    get() {
        if (carrierData?.routing?.postcodeRefused?.carrier != carrier) return null
        return dpdPostcode?.nonEmpty
    }

/**
 * The phone digits the parcel's own carrier refused on its last answer (J&T Express Mexico and China), which its owner is
 * asked to check. Digits changed since are asked with at the next check: the refusal was of the old ones.
 */
val Parcel.refusedPhoneDigits: String?
    get() {
        if (carrierData?.routing?.phoneDigitsRefused?.carrier != carrier || lastSyncedAt == null) return null
        return phoneDigits?.nonEmpty
    }

/** The postcode a link to the parcel's carrier fills in, where its page reads one: none once the carrier refused it. */
val Parcel.linkPostcode: String?
    get() {
        if (carrierData?.dpdPostcodeVerified == false || refusedPostcode != null) return null
        return dpdPostcode?.trimmingWhitespacesAndNewlines()?.nonEmpty
    }

/**
 * The parcel's own postcode a tracking provider was sent and asked for one all the same (17TRACK's request), which
 * its owner is asked to check; null once they have changed it, until the next check answers.
 */
val Parcel.providerRefusedPostcode: String?
    get() {
        val refused = carrierData?.routing?.providerInputNeeded?.refusedPostcode?.trimmingWhitespacesAndNewlines()?.nonEmpty ?: return null
        return refused.takeIf { it == dpdPostcode?.trimmingWhitespacesAndNewlines() }
    }

/**
 * Nobody has answered for the number yet, and its shape points to a carrier that needs the delivery postcode before it
 * can be asked about it (`dpdPostcode`), or that shows it only with the last 4 digits of the recipient's or sender's
 * phone (`phoneDigits`, J&T China's JT numbers).
 */
val Parcel.inputSuggestedPrompt: CarrierInputSuggested?
    get() {
        if (inputNeededPrompt != null) return null
        val suggested = carrierData?.routing?.inputSuggested ?: return null
        if (carrier != CarrierId.Unknown || isArchived || currentEvent != null) return null
        return suggested
    }

/**
 * Whether the parcel's carrier shows more with the delivery postcode it was saved without. An account's own postcode
 * is given at the next check, so this asks those who gave none, once the parcel has been checked. `postcodeGiven` is
 * true for a parcel followed without an account whose lookup had a postcode: the service never shows it through the
 * link, so the parcel itself has none.
 */
fun Parcel.showsMoreWithPostcode(catalog: CarrierCatalog, postcodeGiven: Boolean = false): Boolean {
    if (postcodeGiven || inputNeededPrompt != null || inputSuggestedPrompt != null || dpdPostcode?.nonEmpty != null ||
        !isActive || lastSyncedAt == null
    ) return false
    return catalog.requirements(carrier, trackingNumber)
        .any { it.field == CarrierRequirement.Field.DpdPostcode && it.showsMore == true }
}

/**
 * Whether the parcel's page asks for the delivery postcode, with which its carrier names the place where the parcel waits
 * (DHL). The service says so while the place is unknown and it can ask for it. As the web's `waitsForPickupPostcode`.
 */
fun Parcel.asksPickupPostcode(catalog: CarrierCatalog): Boolean =
    pickupPostcodeAsked == true && dpdPostcode?.nonEmpty == null && catalog.pickupPostcodeField(carrier, trackingNumber) != null

/** Whether `carrier` asked for the delivery postcode to show the parcel, or refused the one it was given. */
fun Parcel.wasAskedPostcode(carrier: CarrierId): Boolean =
    inputNeeded?.let { it.carrier == carrier && it.field == CarrierInputNeededField.DpdPostcode } == true ||
        (carrier == this.carrier && (syncError == "carrier:input_required" || syncError == "carrier:invalid_input"))

/**
 * Whether the parcel's carrier shows its own scans only with the last 4 digits of a phone it was saved without (J&T
 * Express Mexico and China), once the parcel has been checked, unless the sync error already asks for them or the
 * postcode is asked for instead. As the web's `phoneDigitsShowsMore`. `knowsInputs` is false for a parcel followed
 * without an account unless this phone noted that its lookup went without digits ([DeviceParcel.phoneDigitsGiven]): the
 * service shows no lookup's digits through its link. `postcodeGiven` is as for `showsMoreWithPostcode`.
 */
fun Parcel.showsMoreWithPhoneDigits(catalog: CarrierCatalog, knowsInputs: Boolean = true, postcodeGiven: Boolean = false): Boolean {
    if (!knowsInputs || inputNeededPrompt != null || inputSuggestedPrompt != null ||
        showsMoreWithPostcode(catalog, postcodeGiven) || phoneDigits?.nonEmpty != null || !isActive || lastSyncedAt == null ||
        syncError == "carrier:input_required"
    ) return false
    return catalog.requirements(carrier, trackingNumber).any { it.field == CarrierRequirement.Field.PhoneDigits }
}

/**
 * Whether the parcel's carrier shows it only with the house number of the delivery address, which its link lacks
 * (trans-o-flex), once the parcel has been checked and while it is on its way. As the web's `houseNumberAsked`. A parcel
 * followed without an account (`linked`) never shows its link: it is asked for only when the check was.
 */
fun Parcel.asksHouseNumber(catalog: CarrierCatalog, linked: Boolean = false): Boolean {
    if (!isActive || lastSyncedAt == null || (linked && syncError != "carrier:input_required")) return false
    return catalog.addressForm(carrier, trackingNumber, trackingUrl)?.given == false
}

/** How long a number may go without a carrier before its reader is asked to check it, in seconds: nine in ten found later are by then. */
val Parcel.Companion.unfoundWeek: Double get() = 7 * 24 * 60 * 60.0

/**
 * No carrier was found for the number yet: the carriers its owner may say deliver it, asked under its card as the web's
 * `question` on the parcel's page. A postcode asked for goes first.
 */
val Parcel.carrierAsk: CarrierQuestion?
    get() {
        if (inputNeededPrompt != null || carrierData?.routing?.providerInputNeeded != null) return null
        if (carrier != CarrierId.Unknown || isArchived || hasCarrierUpdate) return null
        return carrierData?.routing?.carrierQuestion
    }

/** Why the question is shown, as it is counted: what it had to offer, `early-` before it while the first check runs. */
fun Parcel.carrierAskReason(kind: CarrierQuestionKind): String = if (lastSyncedAt == null) "early-${kind.rawValue}" else kind.rawValue

/** Whether no carrier has been found for the parcel a week after it was added: its reader is asked to check the number. */
fun Parcel.unfoundForAWeek(now: Instant = AppClock.now()): Boolean {
    if (carrier != CarrierId.Unknown || hasCarrierUpdate) return false
    val created = DateParser.date(createdAt) ?: return false
    return now.timeIntervalSince(created) >= Parcel.unfoundWeek
}

/**
 * Nobody has answered for the number, its format points to no carrier of its own, and it looks like a shop's order
 * number or a shipping container's, one carrier's with a character missing or one too many, or is shorter than
 * tracking numbers are: its owner is told where the tracking number is, or that it may be mistyped, and may choose
 * the carrier. So is the owner of a shop's order number filed under the shop itself, which is a carrier too: AliExpress's.
 * While the first check of a number under no carrier runs, only the shapes no carrier uses are told: the others fit
 * some carriers' numbers too (`unansweredParcelShape` in src/peek/lookup/reading.ts).
 */
val Parcel.nonTrackingShape: NonTrackingShape?
    get() {
        if (inputNeededPrompt != null || inputSuggestedPrompt != null || carrierData?.routing?.likelyCarrier != null ||
            carrierData?.routing?.carrierQuestion != null
        ) return null
        if (carrier != CarrierId.Unknown && carrier != CarrierId.Aliexpress) return null
        if (isArchived || hasCarrierUpdate || syncError == "carrier:placeholder_number") return null
        val number = CarrierCatalog.normalize(trackingNumber)
        val shape = if (lastSyncedAt != null || carrier != CarrierId.Unknown) CarrierCatalog.unansweredShape(number) else CarrierCatalog.nonTrackingShape(number)
        return shape.takeIf { carrier == CarrierId.Unknown || it == NonTrackingShape.Order(shop = carrier.rawValue) }
    }

/** `Parcel.eventPrecedes` as a comparator, newest first. */
internal val eventOrderComparator: Comparator<TrackingEvent> = Comparator { lhs, rhs ->
    when {
        Parcel.eventPrecedes(lhs, rhs) -> -1
        Parcel.eventPrecedes(rhs, lhs) -> 1
        else -> 0
    }
}

/** The parcel's steps newest first: its scans and its owner's delivered mark ([steps]). */
val Parcel.sortedEvents: List<TrackingEvent> get() = steps.sortedWith(eventOrderComparator)

/**
 * The journal's rows, newest first. A scan of a relay pair (`relayOf`) is a line under the scan it names, and keeps
 * a row of its own when that scan is not there.
 */
val Parcel.journalEntries: List<JournalEntry>
    get() {
        val relays = relayLines(trackingEvents)
        val folded = relays.values.flatten().mapTo(HashSet()) { it.id }
        return sortedEvents.filter { it.id !in folded }
            .map { JournalEntry(it, (relays[it.id] ?: emptyList()).sortedWith(eventOrderComparator)) }
    }

/** The scans of relay pairs the journal shows as a line under another, by the scan they name. */
internal fun relayLines(events: List<TrackingEvent>): Map<UUID, List<TrackingEvent>> {
    val byId = events.firstById { it.id }
    val relays = HashMap<UUID, MutableList<TrackingEvent>>()
    for (event in events) {
        val scanId = event.relayOf ?: continue
        if (scanId == event.id) continue
        val scan = byId[scanId] ?: continue
        if (scan.relayOf != null) continue
        relays.getOrPut(scanId) { mutableListOf() }.add(event)
    }
    return relays
}

/** The country code of the first place the parcel was scanned, which is where it was posted. */
val Parcel.stampOrigin: String? get() = sortedEvents.lastOrNull { it.place != null }?.place?.country

/** The day and month the parcel was delivered, as a postmark shows it: 28.09. */
val Parcel.stampDeliveryDate: String?
    get() {
        if (!isDelivered) return null
        val date = currentEvent?.displayDate ?: return null
        val day = date.atZone(ZoneId.systemDefault())
        return String.format(Locale.ROOT, "%02d.%02d", day.dayOfMonth, day.monthValue)
    }

/**
 * Whether refreshed parcels bring new tracking: a changed timeline, status line or delivery date, or a last day to
 * collect or a return, which can come with no new scan (neither ending is news). A parcel that replaced another is
 * compared with it.
 */
fun Parcel.Companion.trackingChanged(from: List<Parcel>, to: List<Parcel>): Boolean {
    val earlier = from.firstById { it.id }
    return to.any { parcel ->
        val previous = earlier[parcel.id] ?: parcel.carrierData?.originalPackageId?.let { earlier[it] } ?: return@any true
        parcel.trackingEvents != previous.trackingEvents ||
            parcel.lastStatusText != previous.lastStatusText ||
            parcel.expectedDelivery != previous.expectedDelivery ||
            (parcel.pickupDeadline != null && parcel.pickupDeadline != previous.pickupDeadline) ||
            (parcel.returnScan != null && parcel.returnScan != previous.returnScan)
    }
}

/**
 * Newest first; scans of one instant by delivery progress, then in the order their source listed
 * them (`tieOrder`, a scan without one after those with one), then by id. Customs and in transit
 * go by the source's order before their progress: a source that lists a clearance and the leg
 * after it in one second says which came last (the web's `laterAtOneInstant`).
 */
fun Parcel.Companion.eventPrecedes(lhs: TrackingEvent, rhs: TrackingEvent): Boolean {
    val left = DateParser.date(lhs.occurredAt) ?: Instant.EPOCH
    val right = DateParser.date(rhs.occurredAt) ?: Instant.EPOCH
    if (left == right) {
        val rank = { stage: TrackingStage -> (if (stage == TrackingStage.Customs) TrackingStage.InTransit else stage).eventOrder }
        if (rank(lhs.stage) != rank(rhs.stage)) return rank(lhs.stage) > rank(rhs.stage)
        val (leftTie, rightTie) = (lhs.tieOrder ?: -1).coerceAtLeast(-1) to (rhs.tieOrder ?: -1).coerceAtLeast(-1)
        if (leftTie != rightTie) return leftTie > rightTie
        if (lhs.stage != rhs.stage) return lhs.stage.eventOrder > rhs.stage.eventOrder
        return lhs.id.uuidString > rhs.id.uuidString
    }
    return left > right
}

/** The step the parcel stands at: its owner's delivered mark while it holds ([markedStep]), else its carrier's ([carrierEvent]). */
val Parcel.currentEvent: TrackingEvent? get() = markedStep ?: carrierEvent

/** The carrier's own step the parcel stands at, its owner's delivered mark aside: what is about the carrier's scans reads it. */
val Parcel.carrierEvent: TrackingEvent? get() = LatestEventCache.latest(this)

/**
 * The row the days without an update count from: the current scan, or the newest its carrier dated after it, such as a
 * notice that a flight is late ([Parcel.latestNotice]), which leaves the headline on the scan.
 */
val Parcel.latestUpdate: TrackingEvent?
    get() {
        val current = currentEvent ?: return null
        val notice = latestNotice?.let { id -> trackingEvents.firstOrNull { it.id == id } } ?: return current
        val told = DateParser.date(notice.occurredAt) ?: return current
        val scanned = DateParser.date(current.occurredAt) ?: return current
        return if (told > scanned) notice else current
    }

val Parcel.currentStage: TrackingStage? get() = currentEvent?.stage

/** Where a parcel waiting for collection waits, for its status line. */
val Parcel.pickupPlace: String?
    get() = if (currentStage == TrackingStage.ReadyForPickup) PickupPoint(carrierData?.pickupPoint)?.name else null

/** Where a delivered parcel was collected, as its page says "Picked up at". */
val Parcel.collectedPlace: String?
    get() = if (currentStage == TrackingStage.Delivered) PickupPoint(carrierData?.pickupPoint)?.name else null

val Parcel.hasCarrierUpdate: Boolean get() = currentEvent?.let { it.stage != TrackingStage.Pending } ?: false
val Parcel.isUnannounced: Boolean get() = !hasCarrierUpdate && syncStatus == SyncStatus.Waiting
val Parcel.isArchived: Boolean get() = archivedAt != null

/**
 * When the carrier last answered (`checked_at`), else its last check (`last_synced_at`) from a server that doesn't say:
 * what "Last checked", "Updated" and a forgotten copy's banner date the parcel by, as the web's sync line.
 */
val Parcel.answeredAt: String? get() = checkedAt ?: lastSyncedAt
val Parcel.isDelivered: Boolean get() = currentStage == TrackingStage.Delivered
val Parcel.isReturned: Boolean get() = currentStage == TrackingStage.Returned
val Parcel.isActive: Boolean get() = !isArchived && !(currentStage?.isFinal ?: false)

/** One of a parcel's numbers: Swift's `ParcelNumber`. */
data class ParcelTrackingNumber(val carrier: CarrierId, val number: String, val tracksAs: Boolean, val merged: Boolean = false)

/** The carrier the followed one names as delivering, and the number it gave. */
data class NamedDelivery(val carrier: CarrierId, val number: String?)

/** The number the parcel is followed by, and the one it was added under when it was handed over since. */
private val Parcel.followedNumbers: List<ParcelTrackingNumber>
    get() {
        val delivery = ParcelTrackingNumber(activeTrackingCarrier, carrierData?.activeTrackingNumber?.nonEmpty ?: trackingNumber, false)
        val original = ParcelTrackingNumber(
            carrierData?.originalCarrier ?: carrier, carrierData?.originalTrackingNumber?.nonEmpty ?: trackingNumber, false,
        )
        return if (delivery.number == original.number) listOf(delivery) else listOf(delivery, original)
    }

/**
 * Distinct numbers, the followed one first, then the named delivering carrier's own, and last the number the
 * followed carrier tracks the parcel by when it is none of them. That one is `tracksAs`: a reference the
 * carrier's search resolved to a parcel, or a number typed with more or less than the carrier's own, shown so
 * the reader can tell which parcel the carrier answered for. A number merged into the parcel as the same parcel
 * comes after them, as `merged`.
 */
val Parcel.trackingNumbers: List<ParcelTrackingNumber>
    get() {
        val numbers = followedNumbers.toMutableList()
        val delivery = numbers.first()
        val named = namedDelivery
        if (named?.number != null) numbers += ParcelTrackingNumber(named.carrier, named.number, false)
        fun listed(number: String) = numbers.any { CarrierCatalog.normalize(it.number) == CarrierCatalog.normalize(number) }
        val canonical = carrierData?.canonicalTrackingNumber?.nonEmpty
        if (canonical != null && !listed(canonical)) numbers += ParcelTrackingNumber(delivery.carrier, canonical, true)
        val merged = carrierData?.mergedTrackingNumber?.nonEmpty
        if (merged != null && !listed(merged)) numbers += ParcelTrackingNumber(delivery.carrier, merged, tracksAs = false, merged = true)
        return numbers
    }

/**
 * What a number is called beside it: the carrier's name once there are several, what the carrier tracks the
 * parcel as for the number it resolved the typed one to, and the other number for one merged in. The carrier's Latin
 * name stands beside it where the page says another, as the carrier's own site and its staff abroad may know it by that
 * one alone.
 */
fun Parcel.trackingNumberLabel(entry: ParcelTrackingNumber, localizer: Localizer): String {
    if (entry.merged) return localizer.text("detail.mergedNumber")
    val carrier = CarrierCatalog.shared.info(entry.carrier, localizer.language)
    if (entry.tracksAs) return localizer.text("detail.tracksAs", mapOf("carrier" to carrier.displayName))
    return carrier.numberLabel(several = trackingNumbers.count { !it.tracksAs && !it.merged } > 1, localizer)
}

/** What a number of the carrier's is called beside it ([trackingNumberLabel]), alone or as one of `several`. */
fun CarrierDefinition.numberLabel(several: Boolean, localizer: Localizer): String =
    listOfNotNull(if (several) displayName else localizer.text("detail.trackingNumber"), latinName).joinToString(" · ")

/** How long the line of a parcel merged into another as the same parcel stays, with its Undo: a week. */
const val MERGED_LINE_MILLIS = 7 * 24 * 60 * 60 * 1000L

/** A parcel merged into this one as the same parcel: its line, with Undo, stays a week unless closed first. */
fun Parcel.showsMergedLine(now: Instant): Boolean {
    val data = carrierData ?: return false
    if (data.mergedPackageId == null || data.mergedDismissedAt != null || isArchived) return false
    val at = data.mergedAt?.let(DateParser::date) ?: return false
    return Duration.between(at, now).toMillis() < MERGED_LINE_MILLIS
}

val Parcel.displayedCarrier: CarrierId get() = carrierData?.originalCarrier ?: activeTrackingCarrier

/**
 * The carrier whose news fills a parcel the reader filed under one that refuses its number. The parcel stays filed and
 * shown under the reader's carrier, and its page says only this one has news of it (`detail.pickedCarrierSilent`).
 */
val Parcel.servedElsewhere: CarrierId?
    get() = carrierData?.routing?.servedElsewhere?.takeIf { it.picked == carrier }?.carrier

/**
 * The carrier the followed one names as delivering, while the parcel is not followed there yet, and the number it
 * gave: the carrier shown, or the one it was handed to, which can hand it on in turn (DHL eCommerce Spain gives CTT
 * Express the last mile). Once it is followed there, `trackingSource` says so.
 */
val Parcel.namedDelivery: NamedDelivery?
    get() {
        val data = carrierData ?: return null
        val carrier = data.deliveryCarrier ?: return null
        if (carrier == displayedCarrier || carrier == activeTrackingCarrier ||
            CarrierCatalog.shared.definitions[carrier] == null
        ) return null
        val number = data.deliveryTrackingNumber?.nonEmpty
        return NamedDelivery(carrier, number?.takeUnless { given -> followedNumbers.any { it.number == given } })
    }

/**
 * Who delivers when it isn't the carrier shown: the one the followed carrier names, else the one the parcel was
 * handed to. One that only sends the parcel off ([sendsAbroad]) is nobody the reader waits for.
 */
val Parcel.deliveringCarrier: CarrierId?
    get() = listOfNotNull(namedDelivery?.carrier, activeTrackingCarrier).firstOrNull { it != displayedCarrier && !sendsAbroad(it) }

/** A carrier at home in China alone, on a parcel that goes elsewhere: it sends the parcel off, and another delivers it. */
private fun Parcel.sendsAbroad(carrier: CarrierId): Boolean {
    val destination = carrierData?.destinationCountry?.nonEmpty
    return destination != null && destination != "CN" && CarrierCatalog.shared.definitions[carrier]?.countries == listOf("CN")
}

/**
 * The words of the card's line on who delivers ([deliveringCarrier]): announced there and not received yet while the
 * carrier its carrier names lists the parcel without a scan of its own, else who delivers, as on the web. A parcel
 * delivered or returned waits for no partner: a carrier that writes its delivered step on a schedule (GZYL) keeps the
 * flag after delivery only to say so ([scheduledDelivery]).
 */
val Parcel.deliveryLineKey: String
    get() = if (deliveryOnlyAnnounced && currentStage != TrackingStage.Delivered && currentStage != TrackingStage.Returned) {
        "parcel.deliveryAnnounced"
    } else {
        "parcel.deliveryCarrier"
    }

/**
 * The carrier its carrier names as delivering lists the parcel without a scan of its own: announced there, and not
 * received yet.
 */
val Parcel.deliveryOnlyAnnounced: Boolean
    get() {
        val named = namedDelivery?.carrier
        return carrierData?.deliveryAnnounced == true && named != null && named == deliveringCarrier
    }

/**
 * What a carrier's page is to the parcel, said beside its link: not ready yet, or an earlier journey. Under its own
 * number ([own]) a link needs no more words, unless its carrier does not know the number yet (`deliveryUnlisted`): its
 * page then opens on nothing, or on the carrier's home page (Colis Privé).
 */
fun Parcel.trackingLinkNote(link: ParcelTrackingLink, own: Boolean): String? = when (link.role) {
    ParcelTrackingLink.Role.Active -> null
    ParcelTrackingLink.Role.Waiting -> if (!own || carrierData?.deliveryUnlisted == true) "detail.sourceWaiting" else null
    ParcelTrackingLink.Role.History -> if (own) null else "detail.sourceHistory"
}

val Parcel.amazonShippingHistoryExpired: Boolean
    get() = carrier == CarrierId.AmazonShipping && syncError == "amazon_shipping_history_expired"

val Parcel.activeTrackingCarrier: CarrierId
    get() {
        if (CarrierCatalog.shared.requiresAmazonAccount(carrier, trackingNumber)) return CarrierId.AmazonLogistics
        trackingSource?.let { return it }
        return if (CarrierCatalog.supportsSwissPostHandoff(trackingNumber)) CarrierId.Aliexpress else carrier
    }

/**
 * Whether Peek stopped waiting for the parcel's carrier to know its number (`carrier:number_unknown`), or to show it
 * (`carrier:tracking_withheld`: the carrier holds the number but shows no tracking for it).
 */
val Parcel.stoppedWaiting: Boolean
    get() = syncError == "carrier:number_unknown" || syncError == "carrier:tracking_withheld"

/**
 * Whether only the owner can make the number trackable: a placeholder, one its carrier does not issue, or one its
 * carrier has not known, or shown, for two days.
 */
val Parcel.numberToCheck: Boolean
    get() = syncError == "carrier:placeholder_number" || syncError == "carrier:refused_number" || stoppedWaiting

/** Failures only the owner's details can fix. Any other failure of a parcel with no scans is its carrier's. */
private val ownerFailures = setOf("carrier:input_required", "carrier:invalid_input", "carrier:several_parcels")

/**
 * The carrier a parcel with no scans waits for while nothing is asked of its owner: its own, which has not listed the
 * number yet or could not be reached. Null under no carrier, or a postal service not named yet.
 */
val Parcel.awaitedCarrier: CarrierId?
    get() {
        if (hasCarrierUpdate || carrier == CarrierId.Unknown || carrier == CarrierId.InternationalPost ||
            !CarrierCatalog.shared.tracksAutomatically(activeTrackingCarrier)
        ) return null
        val waits = when (syncStatus) {
            SyncStatus.Waiting -> carrierData?.routing?.providerInputNeeded == null
            SyncStatus.Error -> !numberToCheck && syncError !in ownerFailures
            else -> false
        }
        return if (waits) carrier else null
    }

/**
 * What the parcel's carrier needs from its owner before the parcel can show a first scan ([Parcel.needsDetail]), which its
 * status says in place of waiting for the carrier or of a failed update. Null while a check runs, for a number to check,
 * and once a scan says more.
 */
val Parcel.awaitedDetail: NeededDetail?
    get() {
        if (hasCarrierUpdate || (syncStatus != SyncStatus.Waiting && syncStatus != SyncStatus.Error) || numberToCheck ||
            refusedPostcode != null || refusedPhoneDigits != null
        ) return null
        return needsDetail
    }

/**
 * Whether the parcel is on its way back to its sender ([Parcel.returnScan]): its carrier announced the return and has not
 * brought it back yet. The app says "Return in progress" in place of its stage, and it stays among the active parcels, as
 * on the web and the iPhone.
 */
val Parcel.returnInProgress: Boolean get() = returnScan != null && currentStage?.isFinal == false

/**
 * Whether the parcel reads "Sent back" ([Parcel.sentBack]): on its way back with a carrier that is not known to say when
 * its sender has it, so neither "Return in progress", which would never end, nor "Returned", as on the web and the iPhone.
 */
val Parcel.wasSentBack: Boolean get() = sentBack == true && (returnInProgress || currentStage == TrackingStage.Returned)

/** The scan that started the return the parcel is on, where its history holds it. */
val Parcel.returnStart: TrackingEvent?
    get() = if (returnInProgress) trackingEvents.firstOrNull { it.id == returnScan } else null

/** The scan that says why the parcel goes or went back to its sender ([Parcel.returnReasonScan]), where its history holds it. */
val Parcel.returnReason: TrackingEvent?
    get() = returnReasonScan?.takeIf { returnInProgress || currentStage == TrackingStage.Returned }
        ?.let { scan -> trackingEvents.firstOrNull { it.id == scan } }

/**
 * The carrier that takes the parcel back: the one whose scan tells of its return, which started it while it is in progress
 * and heads the parcel after, where that scan names it ([TrackingEvent.carrier]), else the one the card shows.
 */
val Parcel.returningCarrier: CarrierId
    get() = (if (returnInProgress) returnStart else currentEvent)?.carrier ?: displayedCarrier

/** The stage a parcel takes its colours, its symbol and Pip's mood from: a return's from the day it starts. */
val Parcel.lookStage: TrackingStage? get() = if (returnInProgress) TrackingStage.Returned else currentStage

/** The words of a parcel sent back ([Parcel.wasSentBack]), whose stage is on its way back or `returned`. */
const val SENT_BACK_KEY = "stage.sent_back"

/**
 * Whether the round the parcel is out on goes to a shop or a locker, as its carrier says ([Parcel.roundToPickupPoint]): the
 * app says "On its way to the pickup point" in place of "Out for delivery", as on the web. Its stage stays out for delivery.
 */
val Parcel.goesToPickupPoint: Boolean
    get() = roundToPickupPoint == true && currentStage == TrackingStage.OutForDelivery && !returnInProgress

/** The words of a parcel whose round goes to a pickup point ([Parcel.goesToPickupPoint]). */
const val TO_PICKUP_POINT_KEY = "stage.to_pickup_point"

/** What the status line says of a round once it is over ([Parcel.roundOver]), by what it says while the round lasts: to the door, or to a pickup point. */
internal val ROUND_OVER_KEYS = mapOf(
    TrackingStage.OutForDelivery.localizationKey to "status.outForDeliveryOn", TO_PICKUP_POINT_KEY to "status.toPickupPointOn",
)

val Parcel.displayStatus: ParcelDisplayStatus
    get() {
        if (!hasCarrierUpdate && syncStatus == SyncStatus.Error && numberToCheck) {
            return ParcelDisplayStatus("status.checkNumber", ParcelTone.Warning, syncing = false)
        }
        if (!hasCarrierUpdate && !CarrierCatalog.shared.tracksAutomatically(activeTrackingCarrier)) {
            return ParcelDisplayStatus("status.unsupported", ParcelTone.Warning, syncing = false)
        }
        if (!hasCarrierUpdate && (syncStatus == SyncStatus.Pending || syncStatus == SyncStatus.Syncing)) {
            return ParcelDisplayStatus("status.syncing", ParcelTone.Normal, syncing = true)
        }
        // Its own carrier refused the postcode its owner gave: the owner should check that one, not wait for the carrier.
        if (!hasCarrierUpdate && refusedPostcode != null) return ParcelDisplayStatus("status.postcodeRefused", ParcelTone.Normal, syncing = false)
        // Or the phone digits.
        if (!hasCarrierUpdate && refusedPhoneDigits != null) return ParcelDisplayStatus("status.phoneDigitsRefused", ParcelTone.Normal, syncing = false)
        // Its carrier shows nothing before its owner gives a detail: neither waiting nor a failed update.
        awaitedDetail?.let {
            val key = if (it == NeededDetail.Postcode) "status.inputNeeded" else "status.phoneDigitsNeeded"
            return ParcelDisplayStatus(key, ParcelTone.Warning, syncing = false)
        }
        // Its carrier has not listed the number yet, or could not be reached: Peek keeps asking.
        if (awaitedCarrier != null) return ParcelDisplayStatus("status.waitingFor", ParcelTone.Normal, syncing = false)
        if (!hasCarrierUpdate && syncStatus == SyncStatus.Error) {
            return ParcelDisplayStatus("status.failed", ParcelTone.Warning, syncing = false)
        }
        if (!hasCarrierUpdate && syncStatus == SyncStatus.Unsupported) {
            return ParcelDisplayStatus("status.unsupported", ParcelTone.Warning, syncing = false)
        }
        if (isUnannounced) {
            val key = when {
                // A provider that refused the parcel's own postcode asks for it all the same: the owner should check that one.
                providerRefusedPostcode != null -> "status.postcodeRefused"
                carrierData?.routing?.providerInputNeeded != null -> "status.inputNeeded"
                carrier != CarrierId.Unknown -> "status.unannounced"
                else -> "status.noHistory"
            }
            return ParcelDisplayStatus(key, ParcelTone.Normal, syncing = false)
        }
        val currentStage = currentStage ?: return ParcelDisplayStatus("status.unannounced", ParcelTone.Normal, syncing = false)
        if (wasSentBack) return ParcelDisplayStatus(SENT_BACK_KEY, ParcelTone.Warning, syncing = false)
        if (returnInProgress) return ParcelDisplayStatus("stage.returning", ParcelTone.Warning, syncing = false)
        if (goesToPickupPoint) return ParcelDisplayStatus(TO_PICKUP_POINT_KEY, currentStage.metadata.tone, syncing = false)
        return ParcelDisplayStatus(currentStage.localizationKey, currentStage.metadata.tone, syncing = false)
    }

/**
 * What a card says the parcel needs: no failed update for a number only the owner can correct, nor that or days without
 * news for a parcel whose carrier needs a detail from them, which its status says.
 */
fun Parcel.notice(now: Instant = AppClock.now()): ParcelAttention? {
    val reason = attention(now)
    if (reason == ParcelAttention.SyncError && numberToCheck) return null
    return reason.takeUnless { (it == ParcelAttention.SyncError || it == ParcelAttention.NotAnnounced) && awaitedDetail != null }
}

/**
 * Whether a card says the latest update failed: not for a delivered parcel, one its owner marked as delivered among them,
 * nor for a number only the owner can correct, nor for a parcel with no scans whose carrier needs a detail from them or
 * could not be reached yet, whose status says so.
 */
val Parcel.updateFailed: Boolean
    get() = syncStatus == SyncStatus.Error && currentStage != TrackingStage.Delivered && !numberToCheck && awaitedDetail == null && awaitedCarrier == null

fun Parcel.attention(now: Instant = AppClock.now()): ParcelAttention? {
    // Its reader has the parcel, by their own word.
    if (isMarkedDelivered) return null
    // On its way back to its sender, whatever its newest scan says.
    if (returnInProgress) return ParcelAttention.Returning
    // The carrier waits on the recipient until a later scan says it moved on.
    currentEvent?.recipientAction?.let { return ParcelAttention(it) }
    // Or for the right address, over the scans that leave it waiting.
    if (openDeliveryRequest(now) != null) return ParcelAttention.Address
    when (currentStage) {
        TrackingStage.FailedAttempt -> return ParcelAttention.FailedAttempt
        TrackingStage.ReadyForPickup -> return ParcelAttention.ReadyForPickup
        TrackingStage.Exception -> return ParcelAttention.Exception
        TrackingStage.Customs -> return ParcelAttention.Customs
        else -> {}
    }
    // Made-up moves say nothing of where the parcel is, whether the latest check failed or how old they are.
    if (GeneratedTrack.scans(trackingEvents).isNotEmpty()) return ParcelAttention.Generated
    // A parcel with no scans whose carrier could not be reached says it waits for that carrier.
    if (syncStatus == SyncStatus.Error && awaitedCarrier == null) return ParcelAttention.SyncError
    val event = currentEvent
    if (event != null && event.stage in listOf(TrackingStage.Registered, TrackingStage.Accepted, TrackingStage.InTransit)) {
        val update = latestUpdate?.let { DateParser.date(it.occurredAt) }
        if (update != null && now.timeIntervalSince(update) >= 4 * 86_400) return ParcelAttention.Stalled
    }
    // Out for delivery on a day that has ended on the parcel's clock, with no scan since: that round is over.
    if (event?.stage == TrackingStage.OutForDelivery) {
        val ends = deliveryRoundEndsAt?.let { DateParser.date(it) }
        if (ends != null && now.timeIntervalSince(ends) >= 0) return ParcelAttention.Stalled
    }
    if (isUnannounced) {
        val created = DateParser.date(createdAt)
        if (created != null && now.timeIntervalSince(created) >= 2 * 86_400) return ParcelAttention.NotAnnounced
    }
    return null
}

/**
 * What the card of a shared link flags (`sharedFlag`), as the web's page does: what customs or the carrier waits for, a
 * missed delivery, a problem, or customs, unless the carrier's site is down or refuses every check, which the card says in
 * its place. Every other thing to say of the parcel has its own line there.
 */
fun Parcel.sharedFlag(now: Instant = AppClock.now()): ParcelAttention? {
    if (numberToCheck) return null
    val reason = attention(now) ?: return null
    return when (reason) {
        ParcelAttention.CustomsTaxId, ParcelAttention.CustomsDuties, ParcelAttention.CustomsDocuments, ParcelAttention.Address,
        ParcelAttention.FailedAttempt, ParcelAttention.Exception,
        -> reason
        ParcelAttention.Customs -> reason.takeIf { shownCarrierTrouble == null }
        ParcelAttention.Returning, ParcelAttention.SyncError, ParcelAttention.ReadyForPickup, ParcelAttention.Generated,
        ParcelAttention.Stalled, ParcelAttention.NotAnnounced,
        -> null
    }
}

/**
 * When the parcel's delivery round ends: the end of its out-for-delivery scan's day on the carrier's clock, as the server
 * gives it ([Parcel.deliveryRoundEndsAt]). Without it, the end of that scan's day: a scan dated by its day alone starts
 * that day at `occurredAt` in the carrier's zone, a timed one is read on the phone's calendar.
 */
val Parcel.deliveryRoundEnd: Instant?
    get() {
        val event = currentEvent?.takeIf { it.stage == TrackingStage.OutForDelivery } ?: return null
        deliveryRoundEndsAt?.let(DateParser::date)?.let { return it }
        val at = DateParser.date(event.occurredAt) ?: return null
        if (event.day != null) return at.plusSeconds(86_400)
        val zone = ZoneId.systemDefault()
        return at.atZone(zone).toLocalDate().plusDays(1).atStartOfDay(zone).toInstant()
    }

/**
 * The day of the parcel's out-for-delivery scan once that round is over on the parcel's clock ([Parcel.deliveryRoundEndsAt])
 * with no scan since, as the list's stalled flag reads it (`roundOverDay`); none while the round lasts, nor without the
 * server's end of it, as on the web.
 */
fun Parcel.roundOverDay(now: Instant = AppClock.now()): Instant? {
    val event = currentEvent?.takeIf { it.stage == TrackingStage.OutForDelivery } ?: return null
    val ends = deliveryRoundEndsAt?.let(DateParser::date) ?: return null
    return if (now >= ends) event.displayDate else null
}

/**
 * Whether the status line names the day of a delivery round that is over ([roundOverDay]): "Out for delivery on Fri 4 Dec",
 * "Left for the pickup point on Fri 4 Dec".
 */
fun Parcel.roundOver(now: Instant = AppClock.now()): Boolean = displayStatus.key in ROUND_OVER_KEYS && roundOverDay(now) != null

/**
 * Counts `parcel-round-over-shown` as a card or a parcel's page names the day of a delivery round that is over with no
 * delivery recorded ([Parcel.roundOver]): at most once a day for each parcel while the app runs, as the web counts it
 * on a page load (`useRoundOverShown`).
 */
object RoundOverShown : ShownOnceADay("parcel-round-over-shown")

/**
 * Counts `parcel-collect-by-shown` as a card or a parcel's page names the last day to collect it
 * ([Localizer.parcelCollectBy]): at most once a day for each parcel while the app runs, as the web counts it on a page
 * load.
 */
object CollectByShown : ShownOnceADay("parcel-collect-by-shown")

/**
 * Counts `parcel-returning-shown` as a card or a parcel's page says its return is in progress ([Parcel.returnInProgress]):
 * at most once a day for each parcel while the app runs, as the web counts it on a page load.
 */
object ReturningShown : ShownOnceADay("parcel-returning-shown")

/** Counts `parcel-return-reason-shown` as a parcel's page says why it goes or went back to its sender ([returnReason]), as often. */
object ReturnReasonShown : ShownOnceADay("parcel-return-reason-shown")

/**
 * Counts `parcel-sent-back-shown` as a card or a parcel's page says "Sent back" ([Parcel.wasSentBack]): at most once a day
 * for each parcel while the app runs, as the web counts it on a page load.
 */
object SentBackShown : ShownOnceADay("parcel-sent-back-shown")

/**
 * Counts `parcel-to-point-shown` as a card or a parcel's page says its round goes to a pickup point
 * ([Parcel.goesToPickupPoint]): at most once a day for each parcel while the app runs, as the web counts it on a page load.
 */
object ToPickupPointShown : ShownOnceADay("parcel-to-point-shown")

/**
 * Counts `parcel-long-wait-shown` as a parcel's page says since when it waits at its pickup point
 * ([Localizer.parcelLongWait]): at most once a day for each parcel while the app runs, as the web counts it on a page load.
 */
object LongWaitShown : ShownOnceADay("parcel-long-wait-shown")

/**
 * Counts `parcel-step-name-shown` as a parcel's history names the step over a scan in another language than the reader's
 * ([Localizer.stepsAbove]): at most once a day for each parcel while the app runs, as the web counts it on a page load.
 */
object StepNameShown : ShownOnceADay("parcel-step-name-shown")

/**
 * Counts `parcel-local-name-shown` as a parcel's page names its carrier in the reader's own writing
 * ([CarrierDefinition.latinName]): at most once a day for each parcel while the app runs, as the web counts it on a page
 * load.
 */
object LocalNameShown : ShownOnceADay("parcel-local-name-shown")

/**
 * Counts `carrier-refusal-shown` as a card or a parcel's page says its carrier can't be checked, which refuses every
 * check ([shownCarrierTrouble]): at most once a day for each parcel while the app runs, as the web counts it on a page
 * load.
 */
object CarrierRefusalShown : ShownOnceADay("carrier-refusal-shown")

/**
 * Counts `parcel-written-ahead-shown` as a card's flag or a parcel's page says the carrier posts a schedule, not real
 * scans, with no planned step past the scans ([writtenAheadOnly]): at most once a day for each parcel while the app
 * runs, as the web counts it on a page load (`useWrittenAheadShown`).
 */
object WrittenAheadShown : ShownOnceADay("parcel-written-ahead-shown")

/**
 * Counts `parcel-written-ahead-step-shown` as they say so of a schedule that reaches past the scans
 * ([writtenAheadStep]): at most once a day for each parcel while the app runs, as the web
 * counts it on a page load (`useWrittenAheadShown`).
 */
object WrittenAheadStepShown : ShownOnceADay("parcel-written-ahead-step-shown")

/**
 * Counts `peek-ai-likely-shown` as a card or a parcel's page adds Peek AI's likeliest day to its words ("by end of next
 * week, most likely Thu 3 Dec", [peekAiLikely]): at most once a day for each parcel while the app runs, as the web counts
 * it on a page load (`usePeekAiLikelyShown`).
 */
object PeekAiLikelyShown : ShownOnceADay("peek-ai-likely-shown")

/**
 * Counts `parcel-received-by-shown` as a delivered parcel's page names who took it ([receivedBy]): at most once a day
 * for each parcel while the app runs, as the web counts it on a page load (`useDeliveryFactsShown`).
 */
object ReceivedByShown : ShownOnceADay("parcel-received-by-shown")

/** Counts `parcel-delivery-address-shown` as that page says where the parcel was addressed to ([deliveryAddress]), as [ReceivedByShown]. */
object DeliveryAddressShown : ShownOnceADay("parcel-delivery-address-shown")

/** A line counted as shown (`action`) at most once a day for each parcel while the app runs. */
open class ShownOnceADay(val action: String) {
    private val counted = mutableSetOf<String>()

    /**
     * Whether the parcel's line counts as shown at `now`: once each day on the phone's calendar, and once for each `line`
     * where there are several.
     */
    @Synchronized
    fun take(parcelId: UUID, now: Instant = AppClock.now(), zone: ZoneId = ZoneId.systemDefault(), line: String? = null): Boolean =
        counted.add("$parcelId:${line.orEmpty()}:${now.atZone(zone).toLocalDate()}")

    /** Forgets what was counted, for tests. */
    @Synchronized
    fun reset() = counted.clear()
}

/**
 * When the day of the parcel's delivery round ends, as the server gives it ([Parcel.deliveryRoundOverAt]): the round's
 * end but for a carrier whose round the server lets last days longer (China Post), whose day still ends that night.
 * Without it, the round's end ([deliveryRoundEnd]).
 */
val Parcel.deliveryRoundDayEnd: Instant?
    get() {
        currentEvent?.takeIf { it.stage == TrackingStage.OutForDelivery } ?: return null
        return deliveryRoundOverAt?.let(DateParser::date) ?: deliveryRoundEnd
    }

/**
 * Whether the parcel is out for delivery on a round whose day has not ended ([deliveryRoundDayEnd]): the widgets put only
 * such a parcel first. One out for delivery on a day gone by, with no scan since, is not on its way any more, though it is
 * flagged for no update only once its round has ended.
 */
fun Parcel.isOnDeliveryRound(now: Instant = AppClock.now()): Boolean {
    if (currentStage != TrackingStage.OutForDelivery || returnInProgress) return false
    val ends = deliveryRoundDayEnd ?: return true
    return now < ends
}

/**
 * The stage a widget's row marks the parcel with at `now`: in transit again once the day of its round is over with no
 * scan since ([isOnDeliveryRound]), where the list's status is that of being out for delivery, and a return's from the day
 * it starts ([lookStage]).
 */
fun Parcel.widgetStage(now: Instant = AppClock.now()): TrackingStage? =
    if (currentStage == TrackingStage.OutForDelivery && !isOnDeliveryRound(now) && displayStatus.key in ROUND_OVER_KEYS) {
        TrackingStage.InTransit
    } else {
        lookStage
    }

/** Whether the map has a place to draw: a generated track's are left out. */
val Parcel.hasMappedPlace: Boolean get() = GeneratedTrack.without(trackingEvents).any { it.place != null }

/** The scans of a parcel its carrier has only ever announced: its label, and nothing else. None for any other, and for one on its way back. */
private val Parcel.announcements: List<TrackingEvent>
    get() = trackingEvents.filter { it.stage != TrackingStage.Pending }
        .takeIf { events -> !returnInProgress && events.all { it.stage == TrackingStage.Registered } }.orEmpty()

/**
 * Whether the carrier has only ever announced the parcel, its first label at least a day ago: the sender made the
 * label and still has the parcel. The carrier has nothing more to say until they hand it over. None on its way back.
 */
fun Parcel.awaitingHandover(now: Instant = AppClock.now()): Boolean {
    val first = announcements.mapNotNull { DateParser.date(it.occurredAt) }.minOrNull() ?: return false
    return now.timeIntervalSince(first) >= 86_400
}

/**
 * Carriers that get a parcel after a flight another company made, as the web's `RECEIVES_AFTER_FLIGHT`: their label is
 * made where the parcel starts, and the sender has often handed it over long before their first scan.
 */
private val RECEIVES_AFTER_FLIGHT = setOf(
    CarrierId.Gofo, CarrierId.GofoFr, CarrierId.GofoIt, CarrierId.GofoCa, CarrierId.GofoNl, CarrierId.Ywe,
    CarrierId.CttExpress, CarrierId.Imile, CarrierId.PosteItaliane, CarrierId.JAndTMiddleEast,
)

/**
 * What a parcel's page says of one no carrier has scanned ([notScannedLine]), or that its reader is to ask the seller
 * ([announcedLong]): its words, and the name it is counted under. The seller's words are the quiet note's ([quietNoteKey]).
 */
enum class NotScannedLine(val rawValue: String, val localizationKey: String) {
    Sender("sender", "parcel.awaitingHandover"),
    Flight("flight", "parcel.deliveryAnnounced"),
    Seller("seller", "link.quietLong"),
}

/**
 * What the parcel's page says of one its carrier has only announced: that it was announced there, from the first day, to
 * a carrier that gets it after a flight; else, a day after its label, that the sender still has it. Null where the carrier
 * writes its timeline ahead, which has its own line. As the web's `notScannedLine`.
 */
fun Parcel.notScannedLine(now: Instant = AppClock.now()): NotScannedLine? = when {
    writtenAheadBy != null || announcements.isEmpty() -> null
    displayedCarrier in RECEIVES_AFTER_FLIGHT -> NotScannedLine.Flight
    awaitingHandover(now) -> NotScannedLine.Sender
    else -> null
}

/**
 * Whether the parcel has only ever been announced and got nothing new for three weeks: its reader is told to ask the
 * seller, as the carrier never had it.
 */
fun Parcel.announcedLong(now: Instant = AppClock.now()): Boolean {
    if (writtenAheadBy != null || !awaitingHandover(now)) return false
    val latest = carrierEvent?.let { DateParser.date(it.occurredAt) } ?: return false
    return now.timeIntervalSince(latest) >= LONG_QUIET_SECONDS
}

/**
 * Whether a parcel flagged as quiet gets the quiet note too. One only announced waits for its sender, or for a flight,
 * which its card says, until three weeks have passed ([announcedLong]).
 */
fun Parcel.goneQuiet(now: Instant = AppClock.now()): Boolean = !awaitingHandover(now) || announcedLong(now)

/**
 * Counts `parcel-not-scanned-shown` as a parcel's page says one of the [NotScannedLine]s, with the line as its reason: each
 * at most once a day for each parcel while the app runs, as the web counts them on a page load.
 */
object NotScannedShown : ShownOnceADay("parcel-not-scanned-shown")

/**
 * Carriers whose tracker writes the delivered step on a fixed schedule, with no signature or delivering carrier behind
 * it: GZYL, and Xinghe Freight, whose parcels GZYL's tracker writes in its own words.
 */
private val SCHEDULED_DELIVERIES = setOf(CarrierId.Gzyl, CarrierId.XingheFreight)

/**
 * Whether the parcel's delivered status is such a scheduled step: the reader is told so, and to ask the seller if
 * nothing came. A carrier it was handed to delivers for real, but not one that has it only as announced.
 */
val Parcel.scheduledDelivery: Boolean
    get() = currentStage == TrackingStage.Delivered && displayedCarrier in SCHEDULED_DELIVERIES &&
        (deliveringCarrier == null || deliveryOnlyAnnounced)

/**
 * Whether the carrier that writes the parcel's route ahead (`writtenAheadBy`) shows on its site a delivery it wrote in
 * advance whose time has come (`writtenAheadEvents`), while no scan says the parcel arrived or goes back: the reader is
 * told it is no real scan, and to ask the seller if nothing came, as for a scheduled delivery.
 */
val Parcel.writtenDelivery: Boolean
    get() = writtenAheadBy != null && currentStage != TrackingStage.Delivered && currentStage != TrackingStage.Returned &&
        !returnInProgress && writtenAheadEvents.orEmpty().any { it.stage == TrackingStage.Delivered }

/**
 * Whether the carrier writes the parcel's whole timeline in advance (`writtenAheadBy`) and nothing past the order's
 * registration is confirmed (`writtenAheadOnly`): the stage stays registered, or waiting without the registration, and
 * one line says why, on the card in place of the stalled or not-announced flag's words ([Localizer.writtenAheadFlagText])
 * and on the page under the status ([Localizer.writtenAheadText]), where the history shows the carrier's pre-written
 * steps open. Open parcels only.
 */
val Parcel.writtenAheadOnly: Boolean
    get() = writtenAheadBy != null && !isArchived &&
        currentStage.let { it == null || it == TrackingStage.Pending || it == TrackingStage.Registered }

/**
 * Peek's schedule no longer checks the parcel (`checks_stopped_at`): the server sets it 30 days after a "Delivered" its
 * carrier wrote in advance while no real scan came since, and a real scan clears it. A refresh or a link opened still
 * checks it. Said only while a step the carrier wrote reaches past the scans ([writtenAheadStep]), as on the web.
 */
val Parcel.checksStopped: Boolean get() = !checksStoppedAt.isNullOrEmpty() && writtenAheadStep != null

/**
 * How far the route the carrier wrote in advance (`writtenAheadBy`) takes the parcel past its scans: the newest of the
 * written steps whose time has passed (`writtenAheadEvents`), dated after every scan the carrier made and no step back
 * from the parcel's stage, as the web's `writtenAheadStep`. Readers expect to see the parcel move, so the journey rail
 * runs on dashed to it and the history shows the written steps open, while the card's flag and the page say that the
 * carrier posts a schedule ([Localizer.writtenAheadFlagText], [Localizer.writtenAheadText]). The stage stays the
 * scans'. Open parcels only, and none on its way back. Two steps at the same time: the later one in the list.
 */
val Parcel.writtenAheadStep: PlannedTrackingEvent?
    get() {
        val written = writtenAheadEvents.orEmpty()
        if (writtenAheadBy == null || isArchived || returnInProgress || written.isEmpty()) return null
        val stage = currentStage
        if (stage == TrackingStage.Delivered || stage == TrackingStage.Returned) return null
        // A status seen at a check carries the check's time, not the carrier's.
        val scanned = trackingEvents.filter { it.stage != TrackingStage.Pending && it.observed != true }.mapNotNull { it.displayDate }.maxOrNull()
        val reached = stage?.metadata?.progress ?: -1
        var furthest: PlannedTrackingEvent? = null
        var furthestAt: Instant? = null
        for (step in written) {
            val at = step.displayDate ?: continue
            if ((scanned != null && at <= scanned) || step.stage.metadata.progress < reached) continue
            if (furthestAt == null || at >= furthestAt) {
                furthest = step
                furthestAt = at
            }
        }
        return furthest
    }

/** What a carrier's schedule holds where a card's flag or a parcel's page says it posts one, each counted on its own. */
enum class WrittenAheadLine(val shown: ShownOnceADay) {
    /** No planned step past the scans, and nothing confirmed past the order's registration ([writtenAheadOnly]). */
    Timeline(WrittenAheadShown),

    /** A planned step past the scans whose time has come ([writtenAheadStep]). */
    Step(WrittenAheadStepShown),
}

/**
 * Whether the parcel's page says that its carrier posts a schedule, and what that holds: a step past the scans
 * ([writtenAheadStep]), else nothing confirmed past the order's registration ([writtenAheadOnly]); null for any other
 * parcel.
 */
val Parcel.writtenAheadLine: WrittenAheadLine?
    get() = when {
        writtenAheadStep != null -> WrittenAheadLine.Step
        writtenAheadOnly -> WrittenAheadLine.Timeline
        else -> null
    }

/**
 * Whether a card's flag `flag` says that its carrier posts a schedule, as [writtenAheadLine]: flagged stalled or not
 * announced, while its carrier can be checked, whose trouble's chip takes its place ([shownCarrierTrouble]); null when
 * the flag keeps its words.
 */
fun Parcel.writtenAheadFlag(flag: ParcelAttention?): WrittenAheadLine? =
    writtenAheadLine.takeIf { (flag == ParcelAttention.Stalled || flag == ParcelAttention.NotAnnounced) && shownCarrierTrouble == null }

/** A parcel this long without a scan may be lost: its quiet note says to ask the seller. */
private const val LONG_QUIET_SECONDS = 21 * 86_400

/**
 * The words of the note a parcel that went quiet is told (`quietNote`): why parcels go quiet, or, 21 days or more after
 * its current scan, to ask the seller if it still hasn't arrived.
 */
fun Parcel.quietNoteKey(now: Instant = AppClock.now()): String {
    val latest = carrierEvent?.let { DateParser.date(it.occurredAt) }
    return if (latest != null && now.timeIntervalSince(latest) >= LONG_QUIET_SECONDS) "link.quietLong" else "link.quiet"
}

/**
 * A parcel still out for delivery once its round is over is on the van, not on a long flight: its quiet note gives no
 * reasons, only the way to its carrier's support, and none without a help page.
 */
val Parcel.quietOnRound: Boolean
    get() = currentStage == TrackingStage.OutForDelivery

/**
 * Whether the parcel, shown as returned, is a held return (`return_held`): the carrier is still scanning it on its way
 * back, and the server keeps checking it. Its views say so under the return.
 */
val Parcel.heldReturn: Boolean
    get() = currentStage == TrackingStage.Returned && carrierData?.returnHeld == true

/**
 * Whether the parcel, shown as returned, is still followed (`returnFollowedUntil`): the server checks it hourly for
 * three days after the return was first read, and keeps alerting on it, in case the carrier calls the return off.
 */
fun Parcel.followedReturn(at: Instant = AppClock.now()): Boolean {
    if (currentStage != TrackingStage.Returned) return false
    val until = carrierData?.returnFollowedUntil?.let(DateParser::date) ?: return false
    return at < until
}

/**
 * Whether the parcel, shown as delivered, was delivered by a tracking service's word alone, which its carrier has not
 * shown (`unconfirmedDeliveryUntil`): the server checks it daily for three days, and keeps alerting on it, in case the
 * carrier disputes the delivery.
 */
fun Parcel.unconfirmedDelivery(at: Instant = AppClock.now()): Boolean {
    if (currentStage != TrackingStage.Delivered) return false
    val until = carrierData?.unconfirmedDeliveryUntil?.let(DateParser::date) ?: return false
    return at < until
}

/**
 * What keeps a parcel's carrier from telling Peek anything: its own site down, or its refusing every check (`refused`).
 * `trackingUrl` is the carrier's own page for the number.
 */
data class CarrierTrouble(val carrier: CarrierId, val trackingUrl: String?, val refused: Boolean) {
    /** The reason `parcel-carrier-link` counts its link to the carrier's page with: none for a site that is down. */
    val linkReason: String? get() = if (refused) "refusal" else null
}

/** The words of a card for a carrier's trouble, naming the carrier `name`. */
fun Localizer.troubleFlag(trouble: CarrierTrouble, name: String): String =
    text(if (trouble.refused) "attention.carrier_refusal" else "attention.carrier_outage", mapOf("carrier" to name))

/** The words of a parcel's page for a carrier's trouble, naming the carrier `name`. */
fun Localizer.troubleNote(trouble: CarrierTrouble, name: String): String =
    text(if (trouble.refused) "parcel.carrierRefusal" else "parcel.carrierOutage", mapOf("carrier" to name))

/**
 * The site of the carrier tracking the parcel is down for every parcel (`carrierOutage`), or it refuses every check of
 * Peek's (`carrierRefusal`), each served while it lasts: the parcel's views say so calmly, in place of a failed update,
 * with the carrier's page for the number. None once the parcel is delivered or returned.
 */
val Parcel.shownCarrierTrouble: CarrierTrouble?
    get() = if (currentStage == TrackingStage.Delivered || currentStage == TrackingStage.Returned) {
        null
    } else {
        carrierOutage?.let { CarrierTrouble(it.carrier, it.trackingUrl, refused = false) }
            ?: carrierRefusal?.let { CarrierTrouble(it.carrier, it.trackingUrl, refused = true) }
    }

/**
 * The carriers' pages the parcel's page lists under its number, without the one its words for a carrier that refuses
 * every check link already ([shownCarrierTrouble]). One whose site is down keeps both.
 */
fun Parcel.linksBesideTrouble(links: List<ParcelTrackingLink>): List<ParcelTrackingLink> {
    val trouble = shownCarrierTrouble?.takeIf { it.refused && it.trackingUrl != null } ?: return links
    return links.filter { it.role != ParcelTrackingLink.Role.Active || it.carrier != trouble.carrier }
}

/**
 * Whether the parcel has nothing more to tell: delivered, or returned with no scans to come. A held return is still on
 * its way back, a return read lately is still followed, and so is a delivery only a tracking service reported: all keep
 * their link's alerts.
 */
fun Parcel.isOver(at: Instant = AppClock.now()): Boolean =
    currentStage?.isFinal == true && !heldReturn && !followedReturn(at) && !unconfirmedDelivery(at)

/** The words the list's search matches: the name, number and status, the history, and the note with its files' names. */
val Parcel.searchText: String
    get() = (
        listOf(label, trackingNumber, lastStatusText ?: "") + trackingEvents.flatMap { listOf(it.description, it.location ?: "") } +
            ParcelNotes.searchText(note, files.orEmpty().map { it.name })
        )
        .joinToString(" ")
        .lowercase()

/**
 * The scans, newest first, without those logged after the delivery they leave current (`deliveryKept`): they are the
 * round's next stop or a shelf, nowhere the parcel went on to.
 */
fun withoutScansPastDelivery(newestFirst: List<TrackingEvent>): List<TrackingEvent> {
    val current = LatestEventCache.current(newestFirst.filter { it.stage != TrackingStage.Pending })
    if (current?.stage != TrackingStage.Delivered) return newestFirst
    return newestFirst.subList(newestFirst.indexOf(current), newestFirst.size)
}

/**
 * Filters, sorts and every card ask for a parcel's latest event several times per render. Keep each answer until
 * the parcel's history changes: copies of a parcel share their event list, so a hit compares the list, not events.
 */
private object LatestEventCache {
    private class Entry(val events: List<TrackingEvent>, val held: Boolean, val latest: TrackingEvent?)

    private val entries = ConcurrentHashMap<UUID, Entry>()

    fun latest(parcel: Parcel): TrackingEvent? {
        val events = parcel.trackingEvents
        val held = parcel.carrierData?.returnHeld == true
        entries[parcel.id]?.let { if (it.events == events && it.held == held) return it.latest }
        // A line under another scan in the journal is part of that scan's step, whichever is newer.
        val lines = relayLines(events).values.flatten().mapTo(HashSet()) { it.id }
        val carrier = events.filter { it.stage != TrackingStage.Pending && it.id !in lines }.sortedWith(eventOrderComparator)
        val current = current(carrier) ?: newest(events)
        // While the server holds the return (`return_held`), it stays the parcel's event over a trip scan, customs or a
        // problem, as the server stores it: a row an earlier check dated at the check can sit after it (`src/lib/stages.ts`).
        val latest = if (held && current != null && current.stage in returnHolding) {
            carrier.firstOrNull { it.stage == TrackingStage.Returned } ?: current
        } else current
        entries[parcel.id] = Entry(events, held, latest)
        return latest
    }

    /** Swift's `min(by: Parcel.eventPrecedes)`: the first of the newest. */
    private fun newest(events: List<TrackingEvent>): TrackingEvent? {
        var newest = events.firstOrNull() ?: return null
        for (event in events.drop(1)) if (Parcel.eventPrecedes(event, newest)) newest = event
        return newest
    }

    /** Carrier stages before the parcel moves, in order. */
    private val early = listOf(TrackingStage.Registered, TrackingStage.Accepted)

    /** Stages of a parcel on its way, short of a final one. */
    private val moving = setOf(
        TrackingStage.InTransit, TrackingStage.Customs, TrackingStage.OutForDelivery, TrackingStage.FailedAttempt,
        TrackingStage.ReadyForPickup,
    )

    /**
     * An announcement or acceptance after the parcel has moved on is a notice or a reworded scan, not a step back:
     * the scan before it still says where the parcel is. After a problem, a return or a delivery, a new label starts
     * over. A delivery holds over the scans on the way the carrier logs within the hour after it ([deliveryKept]).
     */
    fun current(newestFirst: List<TrackingEvent>): TrackingEvent? {
        var current = newestFirst.firstOrNull() ?: return null
        for (event in newestFirst.drop(1)) {
            val rank = early.indexOf(current.stage)
            if (rank < 0) break
            if (event.stage in moving) {
                current = event
                break
            }
            val earlier = early.indexOf(event.stage)
            if (earlier < 0) break
            if (earlier > rank) current = event
        }
        val fromCurrent = newestFirst.subList(newestFirst.indexOf(current), newestFirst.size)
        return returnUnderWay(fromCurrent) ?: deliveryKept(fromCurrent) ?: current
    }

    /**
     * How long after its delivery a scan of the parcel on its way is the round's own bookkeeping rather than news: the
     * carrier's next stop, or the shelf it was collected from (`MOVED_AFTER_DELIVERY_MS`, `src/lib/stages.ts`).
     */
    private val movedAfterDelivery: Duration = Duration.ofHours(1)

    /**
     * The delivery that the scans on the way after it, newest first, leave current: the newest of them came within
     * [movedAfterDelivery] of it, and the server keeps such a parcel delivered (`src/lib/stages.ts`). None when that
     * newest scan has the parcel ready for pickup and nothing had it wait there before the delivery: the carrier told
     * the drop-off at the point as a delivery, and the parcel waits for its reader.
     */
    private fun deliveryKept(newestFirst: List<TrackingEvent>): TrackingEvent? {
        val newest = newestFirst.firstOrNull()?.takeIf { it.stage in moving } ?: return null
        val fromDelivery = newestFirst.dropWhile { it.stage in moving }
        val before = fromDelivery.firstOrNull()?.takeIf { it.stage == TrackingStage.Delivered } ?: return null
        if (newest.stage == TrackingStage.ReadyForPickup && fromDelivery.none { it.stage == TrackingStage.ReadyForPickup }) return null
        val newestAt = DateParser.date(newest.occurredAt) ?: return null
        val deliveredAt = DateParser.date(before.occurredAt) ?: return null
        return before.takeIf { Duration.between(deliveredAt, newestAt) < movedAfterDelivery }
    }

    /** Stages of the scans that carry a parcel back to its sender once its return started. */
    private val returnTrip = setOf(TrackingStage.InTransit, TrackingStage.Customs)

    /** What the server holds a return over (`return_held`): the trip back, customs, or a problem. */
    private val returnHolding = setOf(TrackingStage.InTransit, TrackingStage.Customs, TrackingStage.Exception)

    /**
     * The scan that returned the parcel to its sender, while the scans after it only carry the parcel back (in transit,
     * through customs): none of them brings a delivery. A delivery round, a problem or a new label after the return
     * ends it (`src/lib/stages.ts`).
     */
    private fun returnUnderWay(newestFirst: List<TrackingEvent>): TrackingEvent? {
        if (newestFirst.firstOrNull()?.stage !in returnTrip) return null
        return newestFirst.firstOrNull { it.stage !in returnTrip }?.takeIf { it.stage == TrackingStage.Returned }
    }
}

/** A row of the journal: a scan, and the earlier carrier's copies of it. */
data class JournalEntry(val event: TrackingEvent, val relays: List<TrackingEvent>) {
    val id: UUID get() = event.id

    /** The first scan of the carrier's run of this very update, shown under it (`firstOfRun`): the parcel sat since then. */
    val runStart: TrackingEvent? get() = event.firstOfRun?.let { first -> relays.firstOrNull { it.id == first } }
}

data class ParcelDisplayStatus(val key: String, val tone: ParcelTone, val syncing: Boolean)

/**
 * The scans of a generated track, as the web app tells them (`src/lib/generatedTrack.ts`). The parcel's newest scans
 * each moved it on in transit to a new place, each instant at one place, one hour to two days after the scan before
 * and not in whole minutes, and three of those gaps are one interval to within 2 s. The track runs from the oldest
 * move at a repeated interval to the newest scan. No network moves a parcel on at one interval to the second; a
 * carrier that rounds its clock gives whole minutes, and the positions a carrier posts on a timer (`timedPosition`) are
 * left out, their rhythm being the timer's. None unless the newest scan is such a move.
 */
object GeneratedTrack {
    private class Moment {
        val scans = mutableListOf<TrackingEvent>()
        val places = HashSet<String>()
        var transit = true
    }

    private class Move(val gap: Long, val scans: List<TrackingEvent>)

    fun scans(events: List<TrackingEvent>): List<TrackingEvent> {
        // Peek's own rows and notices are not the carrier moving the parcel.
        val instants = HashMap<Instant, Moment>()
        for (event in events) {
            if (event.stage == TrackingStage.Pending || event.timedPosition == true) continue
            val at = DateParser.date(event.occurredAt) ?: continue
            val instant = instants.getOrPut(at) { Moment() }
            instant.scans.add(event)
            val place = event.location?.trimmingWhitespacesAndNewlines()?.lowercase()
            if (!place.isNullOrEmpty()) instant.places.add(place)
            instant.transit = instant.transit && event.stage == TrackingStage.InTransit
        }
        val newestFirst = instants.entries.sortedByDescending { it.key }
        val moves = mutableListOf<Move>()
        for (index in 1 until newestFirst.size) {
            val scan = newestFirst[index - 1]
            val previous = newestFirst[index]
            val gap = scan.key.timeIntervalSince(previous.key).roundToLong()
            val moved = scan.value.transit && previous.value.transit && scan.value.places.size == 1 &&
                previous.value.places.size == 1 && scan.value.places != previous.value.places
            if (!moved || gap !in 3_600L..172_800L || gap % 60 == 0L) break
            moves.add(Move(gap, scan.value.scans))
        }
        val repeated = { gap: Long -> moves.count { abs(it.gap - gap) <= 2 } >= 3 }
        // Moves before the first repeated one may be the carrier's own.
        val first = moves.indexOfLast { repeated(it.gap) }
        if (first < 0) return emptyList()
        return moves.subList(0, first + 1).flatMap { it.scans }
    }

    /** The scans with a generated track's left out: where the parcel really was last. */
    fun without(events: List<TrackingEvent>): List<TrackingEvent> {
        val generated = scans(events).map { it.id }.toSet()
        return if (generated.isEmpty()) events else events.filter { it.id !in generated }
    }
}

enum class ParcelAttention(val rawValue: String) {
    /** On its way back to its sender, which the status line says already. */
    Returning("returning"),
    SyncError("sync_error"),
    FailedAttempt("failed_attempt"),
    CustomsTaxId("customs_tax_id"),
    CustomsDuties("customs_duties"),
    CustomsDocuments("customs_documents"),
    /** The carrier has a wrong address ([Parcel.deliveryRequest]). */
    Address("address"),
    ReadyForPickup("ready_for_pickup"),
    Customs("customs"),
    Exception("exception"),
    Generated("generated"),
    Stalled("stalled"),
    NotAnnounced("not_announced");

    val localizationKey: String get() = if (this == Returning) "stage.returning" else "attention.$rawValue"

    /**
     * What `parcel`'s flag says (`attentionLabel`). One that went quiet names the day of its latest update ([latestUpdate]) as a short
     * date ([Localizer.shortDate]): "No tracking update since Mon 12 Oct", so a parcel silent for a month doesn't read
     * as four days; one out for delivery on a round that is over, that no delivery was recorded yet; one whose carrier
     * wrote its route ahead, that it posts a schedule ([Localizer.writtenAheadFlagText]).
     */
    fun label(parcel: Parcel, localizer: Localizer, now: Instant = AppClock.now()): String {
        if (this == Stalled || this == NotAnnounced) localizer.writtenAheadFlagText(parcel)?.let { return it }
        // A round that is over names its day in the status line: the flag says only what is missing.
        if (this == Stalled && parcel.currentEvent?.stage == TrackingStage.OutForDelivery) return localizer.text("attention.noDeliveryYet")
        val latest = if (this == Stalled) parcel.latestUpdate?.displayDate else null
        if (latest == null) return localizer.text(if (this == Returning && parcel.wasSentBack) SENT_BACK_KEY else localizationKey)
        return localizer.text("attention.stalledSince", mapOf("date" to localizer.shortDate(latest, now)))
    }

    companion object {
        /** What customs asks the recipient for before it lets the parcel go. */
        operator fun invoke(action: RecipientAction): ParcelAttention = when (action) {
            RecipientAction.TaxId -> CustomsTaxId
            RecipientAction.Duties -> CustomsDuties
            RecipientAction.Documents -> CustomsDocuments
        }
    }
}

enum class ParcelStatusFilter(val rawValue: String) {
    All("all"), Active("active"), Attention("attention"), Today("today"), Delivered("delivered"), Archived("archived");

    val id: String get() = rawValue
    val localizationKey: String get() = "view.filter.$rawValue"
}

/**
 * The list's orders, the web's (`ParcelSort`). [Eta], Delivery date, is the list's own: the soonest expected day first,
 * parcels with no day last, and of those due the same day the one that moved last first.
 */
enum class ParcelSort(val rawValue: String) {
    Updated("updated"), Newest("newest"), Eta("eta"), Carrier("carrier");

    val id: String get() = rawValue
    val localizationKey: String get() = "view.sort.$rawValue"
}

enum class ParcelSectionKind(val rawValue: String) {
    Attention("attention"), Today("today"), Active("active"), Delivered("delivered"), Returned("returned"), Archived("archived");

    val id: String get() = rawValue
}

data class ParcelSection(val kind: ParcelSectionKind, val parcels: List<Parcel>) {
    val id: String get() = kind.id
}

object ParcelOrganizer {
    private val separators = Pattern.compile("[\\s.-]", unicodeCharacterClass).toRegex()

    fun visible(
        parcels: List<Parcel>,
        query: String,
        status: ParcelStatusFilter,
        carrier: CarrierId?,
        sort: ParcelSort,
        now: Instant = AppClock.now(),
        catalog: CarrierCatalog = CarrierCatalog.shared,
        language: AppLanguage? = null,
    ): List<Parcel> {
        val trimmed = query.trimmingWhitespacesAndNewlines().lowercase()
        val compact = trimmed.replace(separators, "")
        val matching = parcels
            .filter { parcel ->
                if (trimmed.isEmpty()) return@filter true
                val named = catalog.info(parcel.carrier, language)
                val compactTracking = parcel.trackingNumber.lowercase().replace(separators, "")
                parcel.searchText.contains(trimmed) ||
                    named.displayName.lowercase().contains(trimmed) ||
                    named.latinName?.lowercase()?.contains(trimmed) == true ||
                    (compact.isNotEmpty() && compactTracking.contains(compact))
            }
            .filter { parcel ->
                when (status) {
                    ParcelStatusFilter.All -> true
                    ParcelStatusFilter.Active -> parcel.isActive
                    ParcelStatusFilter.Attention -> parcel.isActive && parcel.attention(now) != null
                    ParcelStatusFilter.Today -> parcel.isActive && comesToday(parcel, now)
                    ParcelStatusFilter.Delivered -> !parcel.isArchived && parcel.isDelivered
                    ParcelStatusFilter.Archived -> parcel.isArchived
                }
            }
            .filter { carrier == null || it.carrier == carrier }
        return sorted(matching, sort, now, catalog, language)
    }

    /** The day a parcel's card expects it ([liveEstimate]), where the reader is. Null once that day has passed. */
    private fun expectedDay(parcel: Parcel, now: Instant): String? = parcel.liveEstimate(now)?.let { (_, date) -> dayKey(date) }

    /** Whether a parcel comes today: its card expects it today, or it is on today's round, whichever day its estimate named. */
    private fun comesToday(parcel: Parcel, now: Instant): Boolean =
        parcel.isOnDeliveryRound(now) || expectedDay(parcel, now) == dayKey(now)

    /** Reads each parcel's sort fields once, instead of twice per comparison. */
    fun sorted(
        parcels: List<Parcel>, by: ParcelSort, now: Instant = AppClock.now(), catalog: CarrierCatalog = CarrierCatalog.shared,
        language: AppLanguage? = null,
    ): List<Parcel> {
        val collator = caseInsensitiveCollator()
        val names = language?.let(::carrierNameOrder) ?: collator
        return parcels.map { SortKey(it, by, now, catalog, collator, language, names) }
            .sortedWith { left, right -> if (left.precedes(right)) -1 else if (right.precedes(left)) 1 else 0 }
            .map { it.parcel }
    }

    /** Feature an arrival or pickup. Issues are shown separately as compact notices. */
    fun nextDelivery(from: List<Parcel>, now: Instant = AppClock.now()): Parcel? {
        val today = dayKey(now)
        val candidates = from.filter { parcel ->
            if (!parcel.isActive) return@filter false
            val reason = parcel.attention(now)
            reason == null || reason == ParcelAttention.ReadyForPickup ||
                (reason == ParcelAttention.SyncError && parcel.currentStage == TrackingStage.OutForDelivery)
        }

        fun urgency(parcel: Parcel): Int {
            if (parcel.currentStage == TrackingStage.ReadyForPickup) return 0
            return if (parcel.currentStage == TrackingStage.OutForDelivery || expectedDay(parcel, now) == today) 1 else 2
        }

        class Candidate(val urgency: Int, val placed: Boolean, val key: SortKey)

        val collator = caseInsensitiveCollator()
        fun less(left: Candidate, right: Candidate): Boolean {
            if (left.urgency != right.urgency) return left.urgency < right.urgency
            // Next up draws the parcel's route: of two due the same day, the one with places to draw goes first.
            if (left.key.expected == right.key.expected && left.placed != right.placed) return left.placed
            return left.key.precedes(right.key)
        }
        // Swift's `min(by:)`: the first of the least.
        var next: Candidate? = null
        for (parcel in candidates) {
            val candidate = Candidate(
                urgency(parcel), parcel.trackingEvents.any { it.place != null },
                SortKey(parcel, ParcelSort.Eta, now, CarrierCatalog.shared, collator),
            )
            if (next == null || less(candidate, next)) next = candidate
        }
        return next?.key?.parcel
    }

    fun sections(from: List<Parcel>, now: Instant = AppClock.now()): List<ParcelSection> {
        val active = from.filter { it.isActive }.map { it to it.attention(now) }
        val attention = active.filter { it.second != null }.map { it.first }
        val arrivingToday = active.filter { it.second == null && comesToday(it.first, now) }.map { it.first }
        val onTheWay = active.filter { it.second == null && !comesToday(it.first, now) }.map { it.first }
        val archived = sortPastParcels(from.filter { it.isArchived })
        val values = listOf(
            ParcelSectionKind.Attention to attention,
            ParcelSectionKind.Today to arrivingToday,
            ParcelSectionKind.Active to onTheWay,
            ParcelSectionKind.Delivered to sortPastParcels(from.filter { !it.isArchived && it.isDelivered }),
            ParcelSectionKind.Returned to sortPastParcels(from.filter { !it.isArchived && it.isReturned }),
            ParcelSectionKind.Archived to archived,
        )
        return values.mapNotNull { if (it.second.isEmpty()) null else ParcelSection(it.first, it.second) }
    }

    /** `localizedCaseInsensitiveCompare`: the current locale's order, case aside. */
    private fun caseInsensitiveCollator(): Comparator<String> =
        LocalizedComparison.CaseInsensitive.comparator(Locale.getDefault())

    /** The order of carriers' names: that of Peek's language, which they are in. */
    fun carrierNameOrder(language: AppLanguage): Comparator<String> = LocalizedComparison.CaseInsensitive.comparator(language.locale)

    private class SortKey(
        val parcel: Parcel,
        val sort: ParcelSort,
        now: Instant,
        catalog: CarrierCatalog,
        private val collator: Comparator<String>,
        language: AppLanguage? = null,
        private val names: Comparator<String> = collator,
    ) {
        /** The day the parcel is expected ([expectedDay]). None comes last, and so does one that has passed. */
        val expected: String = if (sort == ParcelSort.Eta) expectedDay(parcel, now) ?: "9999-99-99" else ""
        val updated: String =
            if (sort == ParcelSort.Eta || sort == ParcelSort.Updated) parcel.currentEvent?.occurredAt ?: parcel.createdAt else ""
        val carrierName: String = if (sort == ParcelSort.Carrier) catalog.info(parcel.carrier, language).displayName else ""

        fun precedes(other: SortKey): Boolean {
            val comparison = when (sort) {
                ParcelSort.Updated -> other.updated.compareTo(updated)
                ParcelSort.Newest -> other.parcel.createdAt.compareTo(parcel.createdAt)
                ParcelSort.Eta ->
                    if (expected.compareTo(other.expected) == 0) other.updated.compareTo(updated) else expected.compareTo(other.expected)
                ParcelSort.Carrier -> names.compare(carrierName, other.carrierName)
            }
            if (comparison != 0) return comparison < 0
            val label = collator.compare(parcel.label, other.parcel.label)
            return if (label == 0) parcel.id.uuidString < other.parcel.id.uuidString else label < 0
        }
    }

    private fun sortPastParcels(parcels: List<Parcel>): List<Parcel> =
        parcels.map { it to completionSortDate(it) }
            .sortedWith { left, right ->
                if (left.second == right.second) {
                    left.first.id.uuidString.compareTo(right.first.id.uuidString)
                } else {
                    right.second.compareTo(left.second)
                }
            }
            .map { it.first }

    private fun completionSortDate(parcel: Parcel): Instant {
        val event = parcel.currentEvent
        if (event != null && event.stage.isFinal) DateParser.date(event.occurredAt)?.let { return it }
        parcel.archivedAt?.let(DateParser::date)?.let { return it }
        event?.let { DateParser.date(it.occurredAt) }?.let { return it }
        return DateParser.date(parcel.createdAt) ?: distantPast
    }

    /** Foundation's `Date.distantPast`: the first day of year 1. */
    private val distantPast: Instant = Instant.parse("0001-01-01T00:00:00Z")

    /**
     * The parcels the list last showed on their way that have since been delivered, as the list showed them: each
     * keeps that place until its card leaves for the past deliveries.
     */
    fun justDelivered(shown: List<Parcel>, now: List<Parcel>): List<Parcel> {
        val current = now.firstById { it.id }
        return shown.filter { was ->
            if (!was.isActive) return@filter false
            val parcel = current[was.id] ?: return@filter false
            !parcel.isArchived && parcel.isDelivered
        }
    }

    /** The local calendar day as `yyyy-MM-dd`, without building a formatter per call. */
    fun dayKey(date: Instant): String {
        val day = date.atZone(ZoneId.systemDefault())
        return String.format(Locale.ROOT, "%04d-%02d-%02d", day.year, day.monthValue, day.dayOfMonth)
    }
}

/**
 * A parcel delivered since the list was last shown does not jump to the past deliveries: its card first says so
 * where it stands, then travels there. Until then the list keeps the arrangement it had, whatever else the same news
 * changed. A value, as the Swift struct is: each change gives a new one, and the list need only update when it isn't
 * equal to the one it has.
 */
class DeliveredHold private constructor(
    /** The parcels that have just arrived. */
    val ids: Set<UUID>,
    /** Every parcel as the list showed it before they did. */
    private val shown: Map<UUID, Parcel>,
    /**
     * The hold began as the list came into view, its parcels having arrived while it was out of it: the list may still
     * be on its way in.
     */
    val late: Boolean,
    /** The held parcels whose postmark has landed: the list has shown them delivered. */
    val stamped: Set<UUID>,
) {
    constructor() : this(emptySet(), emptyMap(), late = false, stamped = emptySet())

    val isEmpty: Boolean get() = ids.isEmpty()
    fun holds(id: UUID): Boolean = id in ids

    /** The held parcels the list has yet to show delivered: a hold cut short before then still has them to show. */
    val unstamped: Set<UUID> get() = ids - stamped

    /**
     * The hold's first postmarks have landed, with their buzz and paper: a parcel that arrives while they still fly has
     * its own postmark and leaves with the others, without a second buzz or burst cutting the first.
     */
    val celebrated: Boolean get() = stamped.isNotEmpty()

    /** The postmark lands on every held card. */
    fun stamp(): DeliveredHold = if (stamped == ids) this else DeliveredHold(ids, shown, late, ids)

    /** The list is about to show `next` where it showed `shown`. A list that nobody is looking at holds nothing, and changes at once. */
    fun receive(shown: List<Parcel>, next: List<Parcel>, watching: Boolean): DeliveredHold {
        if (!watching) return release()
        val current = next.firstById { it.id }
        // A held parcel stays in its place for as long as it is still a delivery to show.
        val holding = ids.filterTo(LinkedHashSet()) { id -> current[id]?.let { !it.isArchived && it.isDelivered } ?: false }
        val arrivals = ParcelOrganizer.justDelivered(shown, next)
        val before = if (holding.isEmpty() && arrivals.isNotEmpty()) {
            shown.firstById { it.id }
        } else {
            // One caught up with holds only itself where it stood: the others need theirs.
            val unplaced = arrivals.filter { it.id !in this.shown }
            if (unplaced.isEmpty()) this.shown else unplaced.firstById { it.id } + this.shown
        }
        holding.addAll(arrivals.map { it.id })
        return if (holding.isEmpty()) release() else DeliveredHold(holding, before, late, stamped)
    }

    /**
     * Parcels the list last showed on their way arrived while it was out of view, and arrive on it now that it is in
     * view: each is held where its journey before the delivery places it ([onItsWay]), the other cards as they are.
     */
    fun catchUp(arrivals: List<Parcel>): DeliveredHold {
        val missed = arrivals.filter { it.id !in ids && !it.isArchived && it.isDelivered }
        if (missed.isEmpty()) return this
        return DeliveredHold(ids + missed.map { it.id }, shown + missed.associate { it.id to it.onItsWay }, late || ids.isEmpty(), stamped)
    }

    fun release(): DeliveredHold = DeliveredHold()

    /** The parcels as the list arranges them: as they were shown, but for one archived or brought back since. */
    fun arranged(parcels: List<Parcel>): List<Parcel> {
        if (ids.isEmpty()) return parcels
        return parcels.map { parcel ->
            val was = shown[parcel.id]
            if (was == null || was.isArchived != parcel.isArchived) parcel else was
        }
    }

    override fun equals(other: Any?): Boolean =
        other is DeliveredHold && ids == other.ids && shown == other.shown && late == other.late && stamped == other.stamped

    override fun hashCode(): Int = ((31 * ids.hashCode() + shown.hashCode()) * 31 + late.hashCode()) * 31 + stamped.hashCode()
    override fun toString(): String = "DeliveredHold(ids=$ids, late=$late, stamped=$stamped)"
}

/** The parcel as it stood on its way, before its delivery: its journal without the final scans, nor its owner's mark. */
val Parcel.onItsWay: Parcel get() = copy(trackingEvents = trackingEvents.filter { !it.stage.isFinal }, markedDeliveredAt = null)

/**
 * The parcels the deliveries list last showed on their way, kept on this device across launches and never sent. One
 * that arrives while the list is out of view (its page open, another tab, the app in the background or closed) arrives
 * on the list the next time it is in view, if its delivery is at most a week old: once, as the list then counts it
 * delivered. An archived or deleted parcel never does. `defaults` is the app's standard UserDefaults stand-in, which
 * has no `stringArray`: the ids are kept there as a JSON array of the iPhone's sorted strings. `now` is the clock a
 * delivery's age is told by.
 */
class OnTheWayRecord(private val defaults: UserDefaults, private val now: () -> Instant = AppClock::now) {
    /** The parcels the list showed on their way when it was last in view. */
    val ids: Set<UUID> get() = stored().orEmpty().mapNotNullTo(LinkedHashSet(), ::uuid)

    /**
     * Of `parcels`, those the list last showed on their way that have been delivered since, at most a week before
     * `at`, and aren't archived.
     */
    fun arrivals(parcels: List<Parcel>, at: Instant = now()): List<Parcel> {
        val ids = ids
        if (ids.isEmpty()) return emptyList()
        return parcels.filter { parcel ->
            if (parcel.id !in ids || parcel.isArchived || !parcel.isDelivered) return@filter false
            val delivered = parcel.currentEvent?.let { DateParser.date(it.occurredAt) } ?: return@filter false
            Duration.between(delivered, at) < recent
        }
    }

    /**
     * The list is in view, showing `parcels`: those on their way are the ones it last showed so, with the ones in
     * `holding`, delivered and held where they stood but not yet stamped. A list with no parcel, as one still loading
     * is, changes nothing.
     */
    fun seen(parcels: List<Parcel>, holding: Set<UUID> = emptySet()) {
        if (parcels.isEmpty()) return
        store(parcels.filter { it.isActive }.mapTo(HashSet()) { it.id } + holding)
    }

    /** These parcels have been shown delivered: the list counts them so. */
    fun forget(arrived: Set<UUID>) {
        val ids = ids
        if (ids.none { it in arrived }) return
        store(ids - arrived)
    }

    /** `stringArray(forKey:)`: the strings kept, nil when nothing, or something else, is. */
    private fun stored(): List<String>? {
        val data = defaults.data(forKey = key) ?: return null
        return runCatching { ApiJson.decodeFromString(format, data.decodeToString()) }.getOrNull()
    }

    private fun store(ids: Set<UUID>) {
        val next = ids.map { it.uuidString }.sorted()
        if (stored() != next) defaults.set(JsonEncoder().encode(format, next), forKey = key)
    }

    companion object {
        /** A delivery older than this is no news by the time the list is seen again. */
        val recent: Duration = Duration.ofDays(7)

        private const val key = "sdt.deliveries.onTheWay.v1"
        private val format = ListSerializer(String.serializer())
    }
}

/**
 * How the deliveries stand in their window: a list that opens a parcel over itself, as on a phone, or the list
 * beside the parcel, where both fit side by side. Widths are in density-independent pixels, as SwiftUI's points.
 */
enum class DeliveriesArrangement {
    Stacked,
    SideBySide;

    companion object {
        /**
         * About an iPhone's width for the list, and for the parcel beside it. At the accessibility text sizes each
         * needs more, or a parcel's name breaks in the middle of its words.
         */
        fun listWidth(largeText: Boolean): Double = if (largeText) 440.0 else 320.0
        fun parcelWidth(largeText: Boolean): Double = if (largeText) 480.0 else 390.0

        /** How far a window resized across the line goes before the arrangement turns, so that it doesn't turn back and forth while the window is being dragged. */
        const val slack: Double = 20.0

        /**
         * Side by side needs a window that is wide and tall in its own right, as an iPad's or an open iPhone Duo's,
         * and room for both columns. A phone on its side is wide but short, and keeps its list.
         */
        fun resolve(
            width: Double,
            regularWidth: Boolean,
            regularHeight: Boolean,
            largeText: Boolean,
            current: DeliveriesArrangement,
        ): DeliveriesArrangement {
            if (!regularWidth || !regularHeight) return Stacked
            val both = listWidth(largeText) + parcelWidth(largeText)
            return if (width >= (if (current == SideBySide) both - slack else both + slack)) SideBySide else Stacked
        }
    }
}

/**
 * A parcel's page beside the list, given room for two columns as wide as a phone's, puts its history beside its
 * card, as the web's parcel page does on a wide screen. Over the list, as on a phone, it keeps one column.
 */
object ParcelPageColumns {
    /** A column's least width: about a phone's page, more at the accessibility text sizes. */
    fun column(largeText: Boolean): Double = if (largeText) 420.0 else 340.0
    const val gap: Double = 28.0

    /** The page's margins and the paper's padding, on both sides. */
    const val sides: Double = 2.0 * (16 + 18)

    /** Past this, the columns stop growing and the page stands centred. */
    const val widest: Double = 1080.0

    /** Without a history the second column would only say when the carrier was last asked, and the page keeps one. */
    fun fit(width: Double, besideList: Boolean, largeText: Boolean, history: Boolean): Boolean =
        besideList && history && width >= 2 * column(largeText) + gap + sides
}

/**
 * The passport lies open on two pages, as it does at an iPhone Duo's fold, in a window wide and tall in its own
 * right with room for two pages as wide as a phone's. A phone, even on its side, keeps one page.
 */
object PassportSpread {
    /** The pages' margins, on both sides of each. */
    const val margins: Double = 2.0 * 20

    /** As wide as the single page grows. */
    const val widest: Double = 480.0

    fun fits(width: Double, regularWidth: Boolean, regularHeight: Boolean, largeText: Boolean): Boolean =
        regularWidth && regularHeight && width >= 2 * (ParcelPageColumns.column(largeText) + margins)
}

/**
 * The parcel the deliveries show, over the list or beside it, and whether someone chose it. Every way a parcel
 * opens comes through here: its card, a notification, a link, the widget, Add finding it followed already. A value,
 * as the Swift struct is: each change gives a new one, and the screen need only update when it isn't equal to the
 * one it has.
 */
class DeliveriesNavigation private constructor(
    /** The parcels open over the list, the last on top. Beside the list, the last is the one shown. */
    val path: List<UUID>,
    /** The parcel shown beside the list that nobody chose, so that the column isn't empty. */
    val automaticPick: UUID?,
) {
    constructor(path: List<UUID> = emptyList()) : this(path, null)

    val shown: UUID? get() = path.lastOrNull()
    val shownAutomatically: Boolean get() = automaticPick != null && automaticPick == path.lastOrNull()

    /** The parcel someone opened, if the one shown is theirs. */
    val chosen: UUID? get() = if (shownAutomatically) null else shown

    /** The navigation once the system has moved along `path` itself, as going back does. */
    fun copy(path: List<UUID> = this.path): DeliveriesNavigation = DeliveriesNavigation(path, automaticPick)

    /** Opens the parcel someone asked for: over the list, or beside it in place of the one shown there. */
    fun open(parcelId: UUID): DeliveriesNavigation = DeliveriesNavigation(listOf(parcelId), null)

    /**
     * Takes the window's arrangement and the list's `cards`, in order, with the archive's rows after them while they
     * show. Beside the list, a parcel always shows: the one chosen, else the first card or row, and none only when
     * the list shows neither. A parcel shown by itself gives way to the first card once it leaves the cards. Over the
     * list, nothing opens by itself, and a parcel shown by itself goes back into the list: one chosen stays open over it.
     */
    fun settle(arrangement: DeliveriesArrangement, cards: List<UUID>): DeliveriesNavigation = when (arrangement) {
        DeliveriesArrangement.Stacked -> DeliveriesNavigation(if (shownAutomatically) emptyList() else path, null)
        DeliveriesArrangement.SideBySide -> {
            val shown = shown
            if (shown != null && (!shownAutomatically || shown in cards)) this else pick(cards.firstOrNull())
        }
    }

    /**
     * Opens the parcel that was open when the system last closed the app, once the parcels are back. The navigation
     * once that's settled: the parcel is open, it's gone, or someone opened another first. Null while there are none
     * yet, and nothing changes.
     */
    fun restore(parcelId: UUID, among: List<UUID>): DeliveriesNavigation? {
        if (chosen != null) return this
        if (among.isEmpty()) return null
        return if (parcelId in among) open(parcelId) else this
    }

    /**
     * The parcel shown beside the list has left it, archived, brought back or deleted from its own page or deleted
     * from its card, and the card after it shows instead: the one before it for the last, the first for one that had
     * none. `cards` is the list as it was before the parcel left.
     */
    fun leave(parcelId: UUID, cards: List<UUID>): DeliveriesNavigation {
        if (shown != parcelId) return this
        val index = cards.indexOf(parcelId).takeIf { it >= 0 }
        val after = index?.let { cards.getOrNull(it + 1) }
        val before = index?.let { cards.getOrNull(it - 1) }
        return pick(after ?: before ?: cards.firstOrNull { it != parcelId })
    }

    /**
     * Opens beside the list the card `offset` cards on from the parcel shown, in the list's `cards`, as ↑ and ↓ do,
     * and as a tap on that card would: from a parcel with no card, or none, the first card going down and the last
     * going up. The navigation with that card shown, or null past either end, where the parcel shown stays.
     */
    fun step(offset: Int, through: List<UUID>): DeliveriesNavigation? {
        val shown = shown
        val index = if (shown != null) through.indexOf(shown) else -1
        val card = if (index >= 0) through.getOrNull(index + offset) else if (offset > 0) through.firstOrNull() else through.lastOrNull()
        return card?.let(::open)
    }

    /**
     * The screen to count once the navigation has turned from `after` to this: a parcel someone opened, or the list
     * they went back to. A parcel shown by itself is nobody's view, and beside the list, the list was there all along.
     */
    fun screen(after: DeliveriesNavigation): String? {
        val chosen = chosen
        if (chosen != null) return if (chosen == after.chosen) null else "parcel"
        return if (shown == null && after.chosen != null) "deliveries" else null
    }

    private fun pick(parcelId: UUID?): DeliveriesNavigation = DeliveriesNavigation(listOfNotNull(parcelId), parcelId)

    override fun equals(other: Any?): Boolean =
        other is DeliveriesNavigation && path == other.path && automaticPick == other.automaticPick

    override fun hashCode(): Int = 31 * path.hashCode() + (automaticPick?.hashCode() ?: 0)
    override fun toString(): String = "DeliveriesNavigation(path=$path, automaticPick=$automaticPick)"
}

/**
 * A key the deliveries answer, besides the parcel's own and the refresh button's ⌘R: ⌘N adds, ⌘F finds, Escape
 * closes the search, ⌘Z undoes an archive while its toast shows, and beside a parcel, ↑ and ↓ open the card before
 * or after it and Return opens the one shown by itself.
 */
enum class DeliveriesKey {
    Add, Find, CloseSearch, Undo, Previous, Next, Open;

    companion object {
        /**
         * The keys that act on what is in front. There are none unless the deliveries are `free`: in front, with
         * nothing open over the list or its parcel. While someone types in the search, the field keeps the keys it
         * edits with, and Escape closes the search, which the field doesn't hear.
         */
        fun available(
            free: Boolean,
            searching: Boolean,
            typing: Boolean,
            arrangement: DeliveriesArrangement,
            navigation: DeliveriesNavigation,
            cards: List<UUID>,
            hasParcels: Boolean,
            canUndo: Boolean,
        ): Set<DeliveriesKey> {
            if (!free) return emptySet()
            val listShown = arrangement == DeliveriesArrangement.SideBySide || navigation.chosen == null
            val keys = linkedSetOf(Add)
            if (listShown && hasParcels) keys.add(Find)
            if (listShown && searching) keys.add(CloseSearch)
            if (typing) return keys
            if (listShown && canUndo) keys.add(Undo)
            if (arrangement == DeliveriesArrangement.SideBySide && cards.isNotEmpty()) keys.addAll(listOf(Previous, Next))
            if (arrangement == DeliveriesArrangement.SideBySide && navigation.shownAutomatically) keys.add(Open)
            return keys
        }
    }
}

/** What a parcel's menu offers: its page's •••, and its card's under a long press or a secondary click. */
enum class ParcelMenuItem {
    Open, Rename,

    /** The parcel's private note, right under its name: "Add a note", and "Edit note" once it has one. */
    AddNote, EditNote,

    Share, CopyTrackingNumber, ChangeCarrier,

    /** The owner's word that their parcel arrived, which its carrier never said, and taking that word back ([deliveredMarkItem]). */
    MarkDelivered, UnmarkDelivered,

    Archive, Restore, Delete,

    /** The help page of the parcel's carrier, as its quiet note links it; its title names the carrier. */
    ContactCarrier,

    /** The shop's order page Peek keeps for its owner's parcel, read when pressed; its title names the shop where it has one. */
    ShopPage,

    /** "Report a problem": the question under the page's history, held back by its reader's answer, opened again. */
    ReportProblem;

    val titleKey: String
        get() = when (this) {
            Open -> "detail.open"
            Rename -> "detail.editTitle"
            AddNote -> "note.add"
            EditNote -> "note.edit"
            Share -> "share.action"
            CopyTrackingNumber -> "detail.copyTracking"
            ChangeCarrier -> "detail.changeCarrier"
            MarkDelivered -> "parcel.markDelivered"
            UnmarkDelivered -> "parcel.unmarkDelivered"
            Archive -> "detail.archive"
            Restore -> "detail.restore"
            Delete -> "detail.delete"
            ContactCarrier -> "detail.contactCarrier"
            ShopPage -> "shopPage.open"
            ReportProblem -> "feedback.report"
        }

    /** Its title's key where the parcel names its `shop` or none: the shop's page says "the shop" without one. */
    fun titleKey(shop: String?): String = if (this == ShopPage && shop == null) "shopPage.openPlain" else titleKey

    /** The values its title fills in: the name of the `carrier` whose support it leads to, or of the `shop` whose page it opens. */
    fun titleValues(carrier: String?, shop: String? = null): Map<String, String> = when {
        this == ContactCarrier && carrier != null -> mapOf("carrier" to carrier)
        this == ShopPage && shop != null -> mapOf("shop" to shop)
        else -> emptyMap()
    }

    val symbol: String
        get() = when (this) {
            Open -> "shippingbox"
            Rename -> "pencil"
            AddNote -> "note.text.badge.plus"
            EditNote -> "note.text"
            Share -> "square.and.arrow.up"
            CopyTrackingNumber -> "doc.on.doc"
            ChangeCarrier -> "truck.box"
            MarkDelivered -> "checkmark.circle"
            UnmarkDelivered -> "arrow.uturn.backward.circle"
            Archive -> "archivebox"
            Restore -> "arrow.uturn.backward"
            Delete -> "trash"
            ContactCarrier -> "envelope"
            ShopPage -> "storefront"
            ReportProblem -> "exclamationmark.circle"
        }

    companion object {
        /**
         * The items in groups that a line sets apart. A card's menu also opens the parcel, and shares it as the
         * page's own button does. Every parcel in the list can be changed, in the demo and without an account as
         * well: an archived one is brought back rather than archived. A `reader` follows someone else's parcel
         * through its link: its page shares the link as it is, its carrier is not the reader's to change, and a
         * number the link hides cannot be copied. A `frozen` copy, which the service forgot, has no link left to
         * share and no carrier to change: only what this phone keeps of it changes. The page's menu also leads to
         * the support of a carrier with a help page (`help`), and opens again the question its reader answered while
         * it waits for the parcel's next update (`report`). The parcel's own note follows its name, on every parcel
         * but one read through someone else's link that the service still keeps. The page marks its reader's `own`
         * parcel as delivered, or takes the mark back ([deliveredMarkItem]), beside its archive. It opens the shop's
         * order page Peek keeps for the account's own parcel (`shopPage`) after its carrier's support.
         */
        fun menu(
            parcel: Parcel,
            onCard: Boolean,
            reader: Boolean = false,
            frozen: Boolean = false,
            help: Boolean = false,
            report: Boolean = false,
            own: Boolean = false,
            shopPage: Boolean = false,
        ): List<List<ParcelMenuItem>> {
            val named = listOf(Rename) + (if (reader && !frozen) emptyList() else listOf(if (parcel.hasNote) EditNote else AddNote))
            val changes = if (reader || frozen) {
                named + (if (parcel.trackingNumber.isEmpty()) emptyList() else listOf(CopyTrackingNumber))
            } else {
                named + (if (onCard) listOf(Share) else emptyList()) + listOf(CopyTrackingNumber, ChangeCarrier)
            }
            return (if (onCard) listOf(listOf(Open)) else emptyList()) +
                listOf(
                    changes + listOfNotNull(
                        ContactCarrier.takeIf { help },
                        ShopPage.takeIf { shopPage && !onCard && !reader && !frozen },
                        ReportProblem.takeIf { report },
                    ),
                    listOfNotNull(parcel.deliveredMarkItem(own && !onCard && !reader && !frozen), if (parcel.isArchived) Restore else Archive),
                    listOf(Delete),
                )
        }
    }
}

/** The card a parcel is shown on in the deliveries. */
enum class DeliveryCardKind { Next, Attention, OnTheWay, Past }

/**
 * Everything the Deliveries list shows, derived in one pass per render. The `frozen` parcels are copies the service
 * forgot, whose last answer may no longer hold: they stay among the others, but never lead the list as Next up nor
 * ask for attention.
 */
class DeliveryListLayout(
    parcels: List<Parcel>,
    query: String,
    status: ParcelStatusFilter,
    carrier: CarrierId?,
    sort: ParcelSort,
    featuresNext: Boolean,
    now: Instant = AppClock.now(),
    catalog: CarrierCatalog = CarrierCatalog.shared,
    frozen: Set<UUID> = emptySet(),
    language: AppLanguage? = null,
) {
    val visible: List<Parcel> = ParcelOrganizer.visible(parcels, query, status, carrier, sort, now, catalog, language)
    val active: List<Parcel> = visible.filter { it.isActive }
    val next: Parcel? = if (featuresNext) ParcelOrganizer.nextDelivery(active.filter { it.id !in frozen }, now) else null
    val attention: List<Parcel>
    val remaining: List<Parcel>
    val sections: List<ParcelSection>

    init {
        val others = active.filter { it.id != next?.id }.map { it to if (it.id in frozen) null else it.attention(now) }
        attention = others.filter { it.second != null }.map { it.first }
        remaining = others.filter { it.second == null }.map { it.first }
        sections = ParcelOrganizer.sections(visible, now).filter {
            it.kind == ParcelSectionKind.Delivered || it.kind == ParcelSectionKind.Returned || it.kind == ParcelSectionKind.Archived
        }
    }

    /** A parcel's card before and after the list changes. */
    data class Change(val was: DeliveryCardKind, val becomes: DeliveryCardKind)

    /** The parcels on cards, in the list's order, the archive left out. */
    val cards: List<UUID>
        get() {
            val past = sections.filter { it.kind != ParcelSectionKind.Archived }.flatMap { it.parcels }
            return (listOfNotNull(next) + attention + remaining + past).map { it.id }
        }

    /**
     * The parcels the list shows, in its order: the cards, then the archive's rows while they show, under a filter or
     * in the opened shelf. Beside the list, the parcel shown by itself is one of these.
     */
    fun rows(archiveOpen: Boolean): List<UUID> {
        val archive = sections.lastOrNull { it.kind == ParcelSectionKind.Archived }
        if (!archiveOpen || archive == null) return cards
        return cards + archive.parcels.map { it.id }
    }

    /** The card this parcel is shown on, outside the archive. */
    fun kind(of: UUID): DeliveryCardKind? {
        if (next?.id == of) return DeliveryCardKind.Next
        if (attention.any { it.id == of }) return DeliveryCardKind.Attention
        if (remaining.any { it.id == of }) return DeliveryCardKind.OnTheWay
        val past = sections.any { section -> section.kind != ParcelSectionKind.Archived && section.parcels.any { it.id == of } }
        return if (past) DeliveryCardKind.Past else null
    }

    /** The parcels whose card is another once the list becomes `into`: those take their new place in front of the reader. */
    fun changing(into: DeliveryListLayout): Map<UUID, Change> {
        val changes = LinkedHashMap<UUID, Change>()
        for (parcel in visible) {
            val was = kind(parcel.id) ?: continue
            val becomes = into.kind(parcel.id) ?: continue
            if (was == becomes) continue
            changes[parcel.id] = Change(was, becomes)
        }
        return changes
    }
}

/**
 * Counts `peek-ai-doubt-shown` as a card or a parcel's page marks the carrier's date with Peek AI's "?" ("maybe after that day",
 * [parcelPeekAiDoubt]): at most once a day for each parcel while the app runs, as the web counts it on a page load
 * (`usePeekAiDoubtShown`).
 */
object PeekAiDoubtShown : ShownOnceADay("peek-ai-doubt-shown")
