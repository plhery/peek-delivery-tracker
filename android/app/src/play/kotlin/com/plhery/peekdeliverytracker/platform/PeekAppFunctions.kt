package com.plhery.peekdeliverytracker.platform

import android.app.PendingIntent
import android.content.Context
import android.net.Uri
import androidx.annotation.RequiresApi
import androidx.appfunctions.AppFunctionAppUnknownException
import androidx.appfunctions.AppFunctionDeclaration
import androidx.appfunctions.AppFunctionElementNotFoundException
import androidx.appfunctions.AppFunctionException
import androidx.appfunctions.AppFunctionInvalidArgumentException
import androidx.appfunctions.AppFunctionNotSupportedException
import androidx.appfunctions.AppFunctionSerializable
import androidx.appfunctions.AppFunctionService
import androidx.appfunctions.AppFunctionServiceEntryPoint
import com.plhery.peekdeliverytracker.AppContainer
import com.plhery.peekdeliverytracker.PeekApplication
import com.plhery.peekdeliverytracker.core.AppClock
import com.plhery.peekdeliverytracker.core.AuthenticationState
import com.plhery.peekdeliverytracker.core.CarrierCatalog
import com.plhery.peekdeliverytracker.core.JournalEntry
import com.plhery.peekdeliverytracker.core.Localizer
import com.plhery.peekdeliverytracker.core.ParcelOrganizer
import com.plhery.peekdeliverytracker.core.ParcelSort
import com.plhery.peekdeliverytracker.core.ParcelStatusFilter
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.TrackingEvent
import com.plhery.peekdeliverytracker.core.api.TrackingStage
import com.plhery.peekdeliverytracker.core.alsoTold
import com.plhery.peekdeliverytracker.core.attention
import com.plhery.peekdeliverytracker.core.currentEvent
import com.plhery.peekdeliverytracker.core.displayedCarrier
import com.plhery.peekdeliverytracker.core.hasCarrierUpdate
import com.plhery.peekdeliverytracker.core.isArchived
import com.plhery.peekdeliverytracker.core.isMarked
import com.plhery.peekdeliverytracker.core.isOnDeliveryRound
import com.plhery.peekdeliverytracker.core.journalEntries
import com.plhery.peekdeliverytracker.core.lastDayToCollect
import com.plhery.peekdeliverytracker.core.liveEstimate
import com.plhery.peekdeliverytracker.core.localizationKey
import com.plhery.peekdeliverytracker.core.pickupPlace
import com.plhery.peekdeliverytracker.core.statedTime
import com.plhery.peekdeliverytracker.core.wasSentBack
import java.time.Duration
import java.time.Instant
import java.util.UUID
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.filterNotNull
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.withContext
import kotlinx.coroutines.withTimeoutOrNull

/**
 * The iPhone's App Intents for an assistant on the phone, such as Gemini (Android 16 and later): the reader's parcels as
 * the list holds them, one parcel with its scans, and Add or a parcel's page, which the assistant opens for the reader.
 * None of them adds, changes or removes anything: Add adds a parcel once the reader confirms it there. KSP writes the
 * service the manifest names (`PeekAppFunctionService`) and the functions' schema (`peek_app_functions.xml`) from this
 * class, and res/xml/app_metadata.xml tells the assistant how they go together. They read the stores the window
 * reads, made as a background check makes them, and a list read more than a minute ago is read again first. Each call
 * is counted by its function (`app-function`), and each page opened from one (`app-function-open`, [AppFunctionLinks]).
 */
@RequiresApi(36)
@AppFunctionServiceEntryPoint(serviceName = "PeekAppFunctionService", appFunctionXmlFileName = "peek_app_functions")
abstract class PeekAppFunctions : AppFunctionService() {
    /**
     * Lists the user's parcels in Peek, each with its status, expected delivery day, latest scan and id, in the order
     * Peek lists them.
     *
     * @param status Which parcels: "active" every parcel still on its way, "attention" those that need the user, such
     *   as a failed delivery or one waiting at a pickup point, "today" those expected today, "delivered" those
     *   delivered and not archived, "archived" those put away, "all" every parcel. "active" when empty, or "all" with
     *   a searchText.
     * @param searchText Words a parcel's name, carrier, tracking number or scans hold, such as a shop's name. Every
     *   parcel the status takes when empty.
     * @param limit How many parcels at most, from 1 to 50; 20 when 0.
     * @return The parcels, and how many match.
     */
    @AppFunctionDeclaration(isDescribedByKDoc = true)
    suspend fun listParcels(status: String? = null, searchText: String? = null, limit: Int = 0): ParcelList =
        call(LIST_PARCELS) { stores ->
            val query = searchText?.trim().orEmpty()
            val filter = when {
                status.isNullOrBlank() -> if (query.isEmpty()) ParcelStatusFilter.Active else ParcelStatusFilter.All
                else -> ParcelStatusFilter.entries.firstOrNull { it.rawValue == status.trim() }
                    ?: throw AppFunctionInvalidArgumentException(
                        "status is one of ${ParcelStatusFilter.entries.joinToString { it.rawValue }}.",
                    )
            }
            if (limit !in 0..MOST_LISTED) throw AppFunctionInvalidArgumentException("limit is from 1 to $MOST_LISTED.")
            val now = AppClock.now()
            // The list's own order: the soonest expected first for those on their way, the latest news first for the rest.
            val sort = if (filter in ON_THE_WAY) ParcelSort.Eta else ParcelSort.Updated
            // The list's search, but for the reader's notes, which an assistant gets nothing of.
            val unnoted = parcels(stores).map { it.copy(note = null, files = null) }
            // Today's are those given with today as their expected day, and those on today's round.
            val today = filter == ParcelStatusFilter.Today
            val matching = ParcelOrganizer.visible(unnoted, query, if (today) ParcelStatusFilter.Active else filter, null, sort, now)
                .filter { !today || comesToday(it, now) }
            ParcelList(matching.take(if (limit == 0) LISTED else limit).map { summary(it, stores.localizer, now) }, matching.size)
        }

    /**
     * Gets one of the user's parcels in Peek with its scans, newest first.
     *
     * @param parcelId The parcel's id, as listParcels gives it.
     * @return The parcel and its latest scans, at most 50.
     */
    @AppFunctionDeclaration(isDescribedByKDoc = true)
    suspend fun getParcel(parcelId: String): ParcelDetails = call(GET_PARCEL) { stores ->
        val parcel = parcel(stores, parcelId)
        ParcelDetails(summary(parcel, stores.localizer), scans(parcel, stores.localizer))
    }

    /**
     * Opens one of the user's parcels on its page in Peek.
     *
     * @param parcelId The parcel's id, as listParcels gives it.
     * @return The parcel's page, which opens Peek on it.
     */
    @AppFunctionDeclaration(isDescribedByKDoc = true)
    suspend fun openParcel(parcelId: String): PeekScreen = call(AppFunctionLinks.OPEN_PARCEL) { stores ->
        val parcel = parcel(stores, parcelId)
        val link = Uri.Builder().scheme(LINK_SCHEME).authority("parcel").appendPath(parcel.id.toString()).build()
        screen(this, link, AppFunctionLinks.OPEN_PARCEL)
    }

    /**
     * Opens Peek's Add screen with a tracking number filled in. Peek finds its carrier, and adds the parcel once the
     * user confirms it there; nothing is added before.
     *
     * @param trackingNumber The parcel's tracking number, or its tracking link, as the carrier or shop gave it.
     * @return Add, which opens Peek with the tracking number.
     */
    @AppFunctionDeclaration(isDescribedByKDoc = true)
    suspend fun addParcel(trackingNumber: String): PeekScreen = call(AppFunctionLinks.ADD_PARCEL) {
        val text = trackingNumber.trim()
        if (text.isEmpty() || text.length > LONGEST_INPUT) {
            throw AppFunctionInvalidArgumentException("trackingNumber is a tracking number or link of 1 to $LONGEST_INPUT characters.")
        }
        val link = Uri.Builder().scheme(LINK_SCHEME).authority("add").appendQueryParameter("tracking", text).build()
        screen(this, link, AppFunctionLinks.ADD_PARCEL)
    }

    /**
     * `body` with the app's stores, once the session is read, on the main thread where they live; counted as a call to
     * `function`. A failure the assistant can't act on reaches it as Peek's own, with no detail.
     */
    private suspend fun <T> call(function: String, body: suspend (AppContainer) -> T): T = withContext(Dispatchers.Main) {
        val app = application as PeekApplication
        app.makeContainer()
        val stores = app.container.filterNotNull().first()
        stores.session.stateFlow.first { it != AuthenticationState.Loading }
        try {
            body(stores).also { stores.appFunctionCalled(function) }
        } catch (error: CancellationException) {
            throw error
        } catch (error: AppFunctionException) {
            stores.appFunctionCalled(function, failure(error))
            throw error
        } catch (error: Exception) {
            stores.appFunctionCalled(function, "failed")
            throw AppFunctionAppUnknownException("Peek could not read its parcels.")
        }
    }

    /**
     * The parcels the list holds: read again first when the list was read more than a minute ago, for a few seconds at
     * most, after which the saved list answers. The demo's parcels are no one's.
     */
    private suspend fun parcels(stores: AppContainer): List<Parcel> {
        if (stores.parcels.isDemo) throw AppFunctionNotSupportedException("Peek is showing its demo, which holds none of the user's parcels.")
        val readAt = stores.parcels.listReadAtFlow.value
        if (readAt == null || Duration.between(readAt, AppClock.now()) > FRESH) withTimeoutOrNull(READING) { stores.parcels.load() }
        return stores.parcels.parcelsFlow.value
    }

    /** The parcel `parcelId` names, among the list's. */
    private suspend fun parcel(stores: AppContainer, parcelId: String): Parcel {
        val id = try {
            UUID.fromString(parcelId.trim())
        } catch (_: IllegalArgumentException) {
            throw AppFunctionInvalidArgumentException("parcelId is a parcel's id, as listParcels gives it.")
        }
        return parcels(stores).firstOrNull { it.id == id }
            ?: throw AppFunctionElementNotFoundException("The user has no parcel with this id in Peek.")
    }

    companion object {
        private const val LIST_PARCELS = "list-parcels"
        private const val GET_PARCEL = "get-parcel"
        private const val LINK_SCHEME = "peekdeliverytracker"
        private const val LISTED = 20
        private const val MOST_LISTED = 50
        private const val MOST_SCANS = 50

        /** Longer than any tracking link a reader pastes into Add. */
        private const val LONGEST_INPUT = 2048
        private val ON_THE_WAY = setOf(ParcelStatusFilter.Active, ParcelStatusFilter.Attention, ParcelStatusFilter.Today)
        private val FRESH = Duration.ofMinutes(1)
        private const val READING = 8_000L

        /**
         * `parcel` as a function gives it, with the carrier, days and times its page shows, without its note, its sender or
         * what the reader gave its carrier.
         */
        internal fun summary(parcel: Parcel, localizer: Localizer, now: Instant = AppClock.now()): ParcelSummary {
            val latest = parcel.currentEvent
            // Before its carrier's first scan, the parcel's own line says more than its stage's name.
            val said = if (parcel.hasCarrierUpdate) latest?.let { words(it, localizer) } else latest?.description?.ifEmpty { null } ?: parcel.lastStatusText
            return ParcelSummary(
                id = parcel.id.toString(),
                name = parcel.label.ifBlank { null },
                carrier = CarrierCatalog.shared.info(parcel.displayedCarrier, localizer.language).displayName,
                trackingNumber = parcel.trackingNumber,
                status = (latest?.stage ?: TrackingStage.Pending).rawValue,
                statusText = said?.ifEmpty { null },
                needsAttention = parcel.attention(now)?.rawValue,
                sentBack = parcel.wasSentBack,
                expectedDelivery = parcel.liveEstimate(now)?.first,
                deliveredAt = latest?.takeIf { it.stage == TrackingStage.Delivered }?.statedTime,
                lastUpdateAt = latest?.statedTime,
                lastUpdateLocation = latest?.location,
                pickupPoint = parcel.pickupPlace,
                lastDayToCollect = parcel.lastDayToCollect(now)?.toString(),
                archived = parcel.isArchived,
            )
        }

        /** Whether a parcel on its way comes today: its page expects it today, or it is on today's delivery round. */
        internal fun comesToday(parcel: Parcel, now: Instant): Boolean =
            parcel.isOnDeliveryRound(now) ||
                parcel.liveEstimate(now)?.let { (_, day) -> ParcelOrganizer.dayKey(day) == ParcelOrganizer.dayKey(now) } == true

        /** `parcel`'s scans, newest first, each listed once as its page's journal lists them ([journalEntries]). */
        internal fun scans(parcel: Parcel, localizer: Localizer): List<ParcelScan> =
            parcel.journalEntries.take(MOST_SCANS).map { scan(it, localizer) }

        private fun scan(entry: JournalEntry, localizer: Localizer) = entry.event.let {
            ParcelScan(it.statedTime, it.stage.rawValue, words(it, localizer), it.location, entry.alsoTold)
        }

        /**
         * What a step says, as Peek's assistant tools on the server and the website's page tools word it: its carrier's
         * words, or, for one without any, who marked the delivery or the step's stage.
         */
        private fun words(event: TrackingEvent, localizer: Localizer): String = event.description.ifEmpty {
            if (event.isMarked) "Marked as delivered by the user" else localizer.text(event.stage.localizationKey)
        }

        /** The window opened on `link`, counted as `function`'s page. */
        private fun screen(context: Context, link: Uri, function: String) = PeekScreen(
            PendingIntent.getActivity(
                context, 0, AppFunctionLinks.intent(context, link, function),
                PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT,
            ),
        )

        /** Why a call failed, as its count says it. */
        private fun failure(error: AppFunctionException): String = when (error) {
            is AppFunctionInvalidArgumentException -> "invalid"
            is AppFunctionElementNotFoundException -> "not-found"
            is AppFunctionNotSupportedException -> "demo"
            else -> "failed"
        }
    }
}

/** Parcels Peek lists. */
@AppFunctionSerializable(isDescribedByKDoc = true)
data class ParcelList(
    /** The parcels, in the order Peek lists them. */
    val parcels: List<ParcelSummary>,
    /** How many parcels match, listed or not. */
    val total: Int,
)

/** One of the user's parcels in Peek. */
@AppFunctionSerializable(isDescribedByKDoc = true)
data class ParcelSummary(
    /** The parcel's id, which getParcel and openParcel take. */
    val id: String,
    /** The name the user gave the parcel, if any. */
    val name: String?,
    /** The carrier delivering it. */
    val carrier: String,
    /** Its tracking number. */
    val trackingNumber: String,
    /**
     * Where it stands, from its latest scan: pending, registered, accepted, in_transit, out_for_delivery, delivered,
     * customs, failed_attempt, ready_for_pickup, returned or exception.
     */
    val status: String,
    /** Its latest scan as the carrier words it, or its status's name; "Marked as delivered by the user" when they did. */
    val statusText: String?,
    /**
     * Why it needs the user, if it does: returning (on its way back to its sender), sync_error, failed_attempt,
     * customs_tax_id, customs_duties, customs_documents, address (its carrier has a wrong or incomplete address),
     * ready_for_pickup, customs, exception, generated, stalled or not_announced.
     */
    val needsAttention: String?,
    /**
     * Whether its carrier sent it back and is not known to say when its sender has it: say "sent back" then, not
     * "returned".
     */
    val sentBack: Boolean,
    /** The day it is expected, as the carrier or Peek gives it (ISO 8601), if known and not passed. */
    val expectedDelivery: String?,
    /** When it was delivered (ISO 8601), once it is: the day alone when the carrier gives no time. */
    val deliveredAt: String?,
    /** When its latest scan happened (ISO 8601): the day alone when the carrier gives no time. */
    val lastUpdateAt: String?,
    /** Where its latest scan happened, if the carrier says. */
    val lastUpdateLocation: String?,
    /** The pickup point it waits at, while it waits at one. */
    val pickupPoint: String?,
    /** The last day to collect it there (ISO 8601), if its carrier names one. */
    val lastDayToCollect: String?,
    /** Whether the user put it away in the archive. */
    val archived: Boolean,
)

/** A parcel with its scans. */
@AppFunctionSerializable(isDescribedByKDoc = true)
data class ParcelDetails(
    /** The parcel. */
    val parcel: ParcelSummary,
    /** Its scans, newest first, each listed once. */
    val scans: List<ParcelScan>,
)

/** One scan of a parcel. */
@AppFunctionSerializable(isDescribedByKDoc = true)
data class ParcelScan(
    /** When it happened (ISO 8601): the day alone when the carrier gives no time. */
    val time: String,
    /** Where the parcel stood after it, as ParcelSummary's status words it. */
    val status: String,
    /** The scan as the carrier words it, or its status's name; "Marked as delivered by the user" when they did. */
    val description: String,
    /** Where it happened, if the carrier says. */
    val location: String?,
    /**
     * What else was said of this scan, if anything: another carrier's words for it, or what the carrier added to it, with
     * their day when it is another one.
     */
    val also: List<String>,
)

/** A screen of Peek. */
@AppFunctionSerializable(isDescribedByKDoc = true)
data class PeekScreen(
    /** Opens Peek on the screen. */
    val screen: PendingIntent,
)
