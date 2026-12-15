package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.ApiJson
import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.NativePushLocale
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.ParcelFeedbackAnswer
import com.plhery.peekdeliverytracker.core.api.ParcelFeedbackPageSaid
import com.plhery.peekdeliverytracker.core.api.ParcelFeedbackReason
import com.plhery.peekdeliverytracker.core.api.ParcelFeedbackRequest
import com.plhery.peekdeliverytracker.core.api.ParcelFeedbackRequestApp
import com.plhery.peekdeliverytracker.core.api.ParcelFeedbackRequestAsked
import com.plhery.peekdeliverytracker.core.api.SyncStatus
import com.plhery.peekdeliverytracker.core.api.TrackingStage
import java.security.MessageDigest
import java.time.Instant
import java.util.UUID
import kotlin.time.Duration
import kotlin.time.Duration.Companion.seconds
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.CoroutineStart
import kotlinx.coroutines.async
import kotlinx.coroutines.currentCoroutineContext
import kotlinx.coroutines.ensureActive
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.serialization.Serializable
import kotlinx.serialization.builtins.MapSerializer
import kotlinx.serialization.builtins.serializer

// ParcelFeedback.swift. A page sends its answers through `ParcelFeedbackClient`, which the app makes of its API client,
// the device's parcels or the demo (`ParcelStore.feedbackClient(for:)` on iOS). An answer names the app it comes from,
// which the app supplies (`ParcelFeedbackModel.app`): the iPhone's say `ios`.

/**
 * What a parcel's page asks its reader. For a parcel a carrier answers for, Pip asks where the history ends whether he
 * got it right, and the page asks once more on the way back from the carrier's own site. For a parcel no carrier was
 * found for, a row asks whether the carrier's site shows it.
 */
enum class ParcelFeedbackQuestion {
    Found, Unknown;

    companion object {
        /**
         * Swift's failable `init?(parcel:showsHistory:)`. Nil asks nothing: the parcel is archived, still waits for its
         * first answer, or has a carrier whose history the page does not show.
         */
        operator fun invoke(parcel: Parcel, showsHistory: Boolean): ParcelFeedbackQuestion? {
            if (parcel.isArchived) return null
            if (!parcel.hasCarrierUpdate) {
                // Asked about for the first time: there is nothing to judge yet.
                if (parcel.syncStatus == SyncStatus.Pending || parcel.syncStatus == SyncStatus.Syncing) return null
                if (parcel.carrier == CarrierId.Unknown) return Unknown
            }
            if (!showsHistory) return null
            return Found
        }
    }
}

/**
 * What the page ends on: its newest scan, and how many it has. Empty before the first one. Its owner's delivered mark
 * is no scan ([carrierEvent]).
 */
val Parcel.feedbackScan: String get() = carrierEvent?.let { "${trackingEvents.size}:${it.occurredAt}" } ?: ""

/**
 * What the parcel's page tells its reader (`updateIdentity` on the web), for the question to know when something is
 * new: the scan it ends on ([feedbackScan]), that scan's stage, and the day its carrier expects it (`scan|stage|day`).
 * Peek AI's estimate is left out, as it moves with the clock rather than with the carrier.
 */
val Parcel.feedbackUpdate: String
    get() = listOf(feedbackScan, carrierEvent?.stage?.rawValue.orEmpty(), expectedDayPattern.find(expectedDelivery?.trim().orEmpty())?.groupValues?.get(1).orEmpty())
        .joinToString("|")

/** The `YYYY-MM-DD` a carrier's expected delivery starts with (`expectedDeliveryDay`). */
private val expectedDayPattern = Regex("""^(\d{4}-\d{2}-\d{2})(?:$|[ T])""")

/**
 * Whether the page still shows the update remembered (`sameUpdate`): the same scan and stage, and no other day named. A
 * day the carrier stops naming, as a check drops a passed one, is no update; one remembered as a scan alone, from
 * before stages and days were remembered, is matched on its scan. The words compare as Swift's Strings do.
 */
fun sameFeedbackUpdate(remembered: String?, update: String): Boolean {
    if (remembered == null) return false
    val now = update.split('|')
    if ('|' !in remembered) return remembered.equalsCanonically(now[0])
    val was = remembered.split('|')
    val day = now.getOrNull(2).orEmpty()
    return was[0].equalsCanonically(now[0]) && was.getOrNull(1).orEmpty().equalsCanonically(now.getOrNull(1).orEmpty()) &&
        (day.isEmpty() || day.equalsCanonically(was.getOrNull(2).orEmpty()))
}

/**
 * The next step for a reader who hasn't received the parcel (`missingStep` on the web): what the page says of it, sent
 * with the answer, the carrier the step names, the help page of the carrier that has the parcel, else of the one it is
 * filed under ([CarrierCatalog.helpLink]), and for a parcel a scan says delivered, the carrier's own page for a claim
 * or complaint ([CarrierCatalog.claimLink]).
 */
data class ParcelFeedbackMissingStep(
    val pageSaid: ParcelFeedbackPageSaid,
    val carrier: String,
    val help: ParcelTrackingLink?,
    val claim: ParcelTrackingLink? = null,
) {
    override fun equals(other: Any?): Boolean =
        other is ParcelFeedbackMissingStep && pageSaid == other.pageSaid && carrier.equalsCanonically(other.carrier) &&
            help == other.help && claim == other.claim

    override fun hashCode(): Int = listOf(pageSaid, carrier.canonicalHashCode(), help, claim).hashCode()

    companion object {
        /**
         * What the page says of the parcel: delivered by its carrier's scan; delivered or on its way by steps its carrier
         * writes in advance (a delivery on a schedule, or a route written ahead); or not delivered yet. The step names
         * the carrier that writes the steps, else the one whose help page it links, else the one the page names.
         */
        fun of(parcel: Parcel, carrier: String, language: AppLanguage, catalog: CarrierCatalog = CarrierCatalog.shared): ParcelFeedbackMissingStep {
            val help = catalog.helpLink(parcel, language)
            val stage = parcel.currentStage
            val written = parcel.scheduledDelivery || parcel.writtenDelivery || (stage != TrackingStage.Delivered && parcel.writtenAheadBy != null)
            val writer = parcel.writtenAheadBy?.takeIf { written }?.let { catalog.info(it, language).displayName }
            val said = when {
                written -> ParcelFeedbackPageSaid.WrittenAhead
                stage == TrackingStage.Delivered -> ParcelFeedbackPageSaid.Delivered
                else -> ParcelFeedbackPageSaid.InTransit
            }
            val claim = if (said == ParcelFeedbackPageSaid.Delivered) catalog.claimLink(parcel, language) else null
            return ParcelFeedbackMissingStep(said, writer ?: help?.name ?: carrier, help, claim)
        }
    }
}

/** The parcel a question is about, as this phone remembers it. */
sealed class ParcelFeedbackSubject {
    /** One of the account's parcels, or one this phone follows itself. */
    data class Parcel(val id: UUID) : ParcelFeedbackSubject()

    /** A parcel opened through someone's link. Ids compare as Swift's Strings do: canonically equivalent ones are one. */
    data class Link(val id: String) : ParcelFeedbackSubject() {
        override fun equals(other: Any?): Boolean = other is Link && id.equalsCanonically(other.id)
        override fun hashCode(): Int = id.canonicalHashCode()
    }

    /** A link's id opens its parcel, so only its digest is kept: SHA-256 of its UTF-8, in lower-case hex. */
    val memoryKey: String
        get() = when (this) {
            is Parcel -> id.uuidString
            is Link -> MessageDigest.getInstance("SHA-256").digest(id.toByteArray(Charsets.UTF_8)).toHex()
        }

    private companion object {
        const val hexDigits = "0123456789abcdef"

        fun ByteArray.toHex(): String {
            val hex = StringBuilder(size * 2)
            for (byte in this) {
                val value = byte.toInt() and 0xFF
                hex.append(hexDigits[value shr 4]).append(hexDigits[value and 0x0F])
            }
            return hex.toString()
        }
    }
}

/**
 * What this phone remembers of the question, one entry per parcel: when its reader last answered and what the page
 * showed then ([feedbackUpdate]), whether a delivery issue may lie behind that answer, and what it showed when the way
 * back from a carrier's site last asked. The question on the page stands on every visit until its reader answers it,
 * whatever the answer, then waits for the parcel's next update; the way back asks about an update once, and about a
 * parcel at most once a day. Nothing of it leaves the device.
 */
class ParcelFeedbackMemory(private val defaults: UserDefaults, private val now: () -> Instant = AppClock::now) {
    /** `answeredAt` and `savedAt` are Swift's `Date` in JSON: seconds since 2001. */
    @Serializable
    private data class Entry(
        val answeredAt: Double? = null,
        /**
         * What the page showed when its reader answered ([feedbackUpdate]); an older entry holds the scan alone. The
         * `right` an older version wrote beside it is no longer read: any answer holds the question back.
         */
        val scan: String? = null,
        /**
         * The answer was one a delivery issue may lie behind ("I haven't received it", a wrong status or estimate): until
         * the next update, the question's place points to the carrier instead (`contact` on the web).
         */
        val contact: Boolean? = null,
        /** What the page showed when the question was asked on the way back. */
        val back: String? = null,
        val savedAt: Double,
    )

    /**
     * Whether the way back may ask about this update ([sameFeedbackUpdate]): once, not about one its reader answered
     * for, and not within a day of an answer. Only another update and a day together bring it back.
     */
    fun asksOnReturn(subject: ParcelFeedbackSubject, update: String): Boolean {
        val entry = read()[subject.memoryKey] ?: return true
        if (sameFeedbackUpdate(entry.back, update)) return false
        val answeredAt = entry.answeredAt ?: return true
        if (sameFeedbackUpdate(entry.scan, update)) return false
        // A clock set back must not keep a new update from being asked about.
        val age = now().timeIntervalSinceReferenceDate - answeredAt
        return age < 0 || age >= quiet
    }

    /** Its reader answered about the update the page shows (`heldBack`): the question waits for the next one. */
    fun heldBack(subject: ParcelFeedbackSubject, update: String): Boolean {
        val entry = read()[subject.memoryKey] ?: return false
        return entry.answeredAt != null && sameFeedbackUpdate(entry.scan, update)
    }

    /**
     * Held back ([heldBack]) after an answer a delivery issue may lie behind: the question's place points to the carrier
     * until the next update.
     */
    fun contactAfter(subject: ParcelFeedbackSubject, update: String): Boolean {
        val entry = read()[subject.memoryKey] ?: return false
        return entry.answeredAt != null && entry.contact == true && sameFeedbackUpdate(entry.scan, update)
    }

    /**
     * An answer about what the page shows, whatever it says, and whether a delivery issue may lie behind it ([contact]);
     * any other answer, a "Yes" included, drops what the last one said of that.
     */
    fun rememberAnswer(subject: ParcelFeedbackSubject, update: String, contact: Boolean = false) {
        change(subject) { it.copy(answeredAt = now().timeIntervalSinceReferenceDate, scan = update, contact = if (contact) true else null) }
    }

    fun rememberAskedOnReturn(subject: ParcelFeedbackSubject, update: String) {
        change(subject) { it.copy(back = update) }
    }

    fun forgetAll() {
        defaults.removeObject(forKey = key)
    }

    private fun change(subject: ParcelFeedbackSubject, edit: (Entry) -> Entry) {
        val entries = read().toMutableMap()
        val entry = edit(entries[subject.memoryKey] ?: Entry(savedAt = now().timeIntervalSinceReferenceDate))
        entries[subject.memoryKey] = entry.copy(savedAt = now().timeIntervalSinceReferenceDate)
        val kept = entries.entries.sortedByDescending { it.value.savedAt }.take(limit)
        defaults.set(JsonEncoder().encode(format, kept.associate { it.key to it.value }), forKey = key)
    }

    private fun read(): Map<String, Entry> {
        val data = defaults.data(forKey = key) ?: return emptyMap()
        return runCatching { ApiJson.decodeFromString(format, data.decodeToString()) }.getOrNull() ?: emptyMap()
    }

    companion object {
        private const val key = "sdt.parcelFeedback.v1"

        /** Only the latest parcels can still matter. */
        const val limit = 200

        /** How long an answer keeps the question on the way back away, in seconds. */
        const val quiet: Double = 24 * 60 * 60.0

        private val format = MapSerializer(String.serializer(), Entry.serializer())
    }
}

val ParcelFeedbackRequest.Companion.noteLimit: Int get() = 4_000

/** A note this close to its limit shows how many characters are left, so nothing is cut off unseen. */
val ParcelFeedbackRequest.Companion.noteWarning: Int get() = 200
val ParcelFeedbackRequest.Companion.carrierNameLimit: Int get() = 120
val ParcelFeedbackRequest.Companion.trackingPageLimit: Int get() = 500

/** What is shown is right. It comes alone. */
fun ParcelFeedbackRequest.Companion.right(
    id: UUID = UUID.randomUUID(),
    asked: ParcelFeedbackRequestAsked,
    language: AppLanguage,
    app: ParcelFeedbackRequestApp,
): ParcelFeedbackRequest =
    ParcelFeedbackRequest(id = id, answer = ParcelFeedbackAnswer.Right, asked = asked, app = app, locale = locale(language))

/** What is off: reasons in the order the page offers them, a note, or both. */
fun ParcelFeedbackRequest.Companion.wrong(
    id: UUID = UUID.randomUUID(),
    reasons: Set<ParcelFeedbackReason>,
    note: String = "",
    asked: ParcelFeedbackRequestAsked,
    language: AppLanguage,
    app: ParcelFeedbackRequestApp,
): ParcelFeedbackRequest {
    val ordered = ParcelFeedbackReason.entries.filter { it in reasons }
    return ParcelFeedbackRequest(
        id = id, answer = ParcelFeedbackAnswer.Wrong, reasons = ordered.ifEmpty { null }, note = words(note, limit = noteLimit),
        asked = asked, app = app, locale = locale(language),
    )
}

/** The parcel hasn't come: what the page said of it, and maybe a note. */
fun ParcelFeedbackRequest.Companion.notReceived(
    id: UUID = UUID.randomUUID(),
    pageSaid: ParcelFeedbackPageSaid,
    note: String = "",
    language: AppLanguage,
    app: ParcelFeedbackRequestApp,
): ParcelFeedbackRequest = ParcelFeedbackRequest(
    id = id, answer = ParcelFeedbackAnswer.NotReceived, note = words(note, limit = noteLimit), pageSaid = pageSaid,
    asked = ParcelFeedbackRequestAsked.Page, app = app, locale = locale(language),
)

/** Who carries a parcel no carrier was found for: a name, its tracking page as typed, or both. */
fun ParcelFeedbackRequest.Companion.foundElsewhere(
    id: UUID = UUID.randomUUID(),
    carrierName: String,
    trackingPage: String,
    language: AppLanguage,
    app: ParcelFeedbackRequestApp,
): ParcelFeedbackRequest = ParcelFeedbackRequest(
    id = id, answer = ParcelFeedbackAnswer.FoundElsewhere, carrierName = words(carrierName, limit = carrierNameLimit),
    trackingPage = words(trackingPage, limit = trackingPageLimit), asked = ParcelFeedbackRequestAsked.Page, app = app,
    locale = locale(language),
)

/** Typed words as an answer carries them: without the space around them, within their limit, nil when nothing is left. */
fun ParcelFeedbackRequest.Companion.words(text: String, limit: Int): String? =
    limited(text.trimmingWhitespacesAndNewlines(), to = limit).nonEmpty

/** What is being typed, kept within what an answer may carry: whole Characters while their Unicode scalars fit. */
fun ParcelFeedbackRequest.Companion.limited(text: String, to: Int): String {
    if (text.codePointCount(0, text.length) <= to) return text
    val kept = StringBuilder()
    var used = 0
    for (character in text.characters()) {
        used += character.codePointCount(0, character.length)
        if (used > to) break
        kept.append(character)
    }
    return kept.toString()
}

private fun locale(language: AppLanguage): NativePushLocale = NativePushLocale.fromRawValue(language.rawValue) ?: NativePushLocale.En

/**
 * How a page sends an answer: to the service as the account, through the parcel's link, or nowhere in the demo. It
 * throws when the answer could not be sent: a network failure, a timeout (an `IOException`, or the
 * `TimeoutCancellationException` of a `withTimeout`) or the service's refusal, each a failure as on iOS.
 */
class ParcelFeedbackClient(val send: suspend (ParcelFeedbackRequest) -> Unit)

/**
 * The question on one page: what stands where it is asked, the sheets that take the words, and the word said at the
 * bottom of the page. An answer shows at once, and is taken back if it could not be sent.
 *
 * Used from the main thread, as the iPhone's model is `@MainActor`. An answer runs in `scope`, as on iOS in a button's
 * `Task`, which nothing cancels: leaving the page, which cancels the screen's call, neither cuts it short nor makes it
 * a failure.
 */
class ParcelFeedbackModel(
    /**
     * The app's own scope, which outlives every screen, on the main thread and with a `SupervisorJob`, so that one
     * answer's failure leaves the others alone: `ProcessLifecycleOwner`'s `lifecycleScope`, or a `MainScope()` the
     * application keeps.
     */
    private val scope: CoroutineScope,
    private val memory: ParcelFeedbackMemory,
    private val now: () -> Instant = AppClock::now,
    /**
     * `DeliveryAnalytics.action`: an answer counted under its name, with how it went; the question held back or opened
     * again, with no outcome.
     */
    private val report: (String, DeliveryAnalytics.Outcome?) -> Unit,
    private val review: ReviewPrompt,
    /**
     * The app an answer says it comes from, as the service counts it. The iPhone's say `ios` and the website's `web`,
     * the only two the contract accepts so far. Android's must say `android` once the contract accepts it (a planned
     * change to the service), and never `ios` or `web`.
     */
    private val app: ParcelFeedbackRequestApp,
) {
    /** What stands where the question is asked. */
    enum class Moment {
        Ask,

        /**
         * Its reader answered about what the page shows, on an earlier visit: the question waits for the parcel's next
         * update ([ParcelFeedbackMemory.heldBack]), and opens again only by choice ([reopen]).
         */
        Held,

        /** "Not quite": the reasons are offered, nothing is sent yet. */
        Reasons,
        Right,

        /** A reason was given in place; a note may follow it. */
        Sent,

        /** The words were sent: there is nothing to add. */
        Noted,

        /** "I haven't received it": the next step is shown ([Page.missing]); a note may follow it. */
        Missing,

        /** The note about a parcel that hasn't come was sent. */
        MissingNoted,

        /** "Not yet": the carrier's own site does not show the parcel either. */
        Early,

        /** The reader named the carrier. */
        Named,
    }

    /** What a page shows of its parcel, as far as the question goes. Its words compare as Swift's Strings do. */
    data class Page(
        val subject: ParcelFeedbackSubject,
        val question: ParcelFeedbackQuestion,
        /** What the page shows of the parcel (`Parcel.feedbackUpdate`): an answer holds the question back until it changes. */
        val update: String,
        /** The carrier's name, for the line that says what an answer carries. */
        val carrier: String,
        /** The language the page speaks, which an answer says too. */
        val language: AppLanguage,
        /** Nothing about the parcel is wrong (`Parcel.untroubled`): a "Yes" may be the moment to ask for a rating. */
        val untroubled: Boolean = false,
        /**
         * The carrier has scanned the parcel (`Parcel.hasCarrierUpdate`). Before that the page's only row is the app's
         * own, with no time or place of the carrier's to be wrong.
         */
        val scanned: Boolean = true,
        /**
         * For a reader who hasn't received the parcel: what the page says and who to ask. Without it, that isn't offered.
         * Its carrier's help page ([ParcelFeedbackMissingStep.help]), the one the page's menu opens as "Contact … support",
         * is where an answer a delivery issue may lie behind points to ([ParcelFeedbackModel.contactReply],
         * [ParcelFeedbackModel.contactLine]).
         */
        val missing: ParcelFeedbackMissingStep? = null,
        /**
         * The page already links the carrier's help, in the note on a parcel gone quiet (`ParcelQuietNote`): the line in
         * the question's place is left out, so the page never offers the contact twice.
         */
        val helpShown: Boolean = false,
    ) {
        /** What a reader may say is off. */
        val reasons: List<ParcelFeedbackReason>
            get() = offeredFeedbackReasons.filter { scanned || it != ParcelFeedbackReason.TimePlace }

        override fun equals(other: Any?): Boolean =
            other is Page && subject == other.subject && question == other.question && update.equalsCanonically(other.update) &&
                carrier.equalsCanonically(other.carrier) && language == other.language && untroubled == other.untroubled &&
                scanned == other.scanned && missing == other.missing && helpShown == other.helpShown

        override fun hashCode(): Int =
            listOf(subject, question, update.canonicalHashCode(), carrier.canonicalHashCode(), language, untroubled, scanned, missing, helpShown).hashCode()

        companion object {
            /**
             * Swift's failable `init?(parcel:subject:showsHistory:madeUp:carrier:language:)`: what a parcel's page asks
             * about, or nil while it asks nothing. A made-up parcel, as the demo tells its stories with, is not
             * something to judge. A parcel gone quiet at [now], with a carrier known and not waiting for its handover,
             * has the note that links its carrier's help ([helpShown]).
             */
            operator fun invoke(
                parcel: Parcel,
                subject: ParcelFeedbackSubject,
                showsHistory: Boolean,
                madeUp: Boolean,
                carrier: String,
                language: AppLanguage,
                now: Instant = AppClock.now(),
            ): Page? {
                if (madeUp) return null
                val question = ParcelFeedbackQuestion(parcel, showsHistory) ?: return null
                return Page(
                    subject, question, parcel.feedbackUpdate, carrier, language,
                    untroubled = parcel.untroubled(), scanned = parcel.carrierEvent?.let { it.stage != TrackingStage.Pending } ?: false,
                    missing = if (question == ParcelFeedbackQuestion.Found) ParcelFeedbackMissingStep.of(parcel, carrier, language) else null,
                    helpShown = parcel.displayedCarrier != CarrierId.Unknown && parcel.attention(now) == ParcelAttention.Stalled &&
                        !parcel.awaitingHandover(now),
                )
            }
        }
    }

    /** The sheet that takes what is off, or the note about a parcel that hasn't come ([pageSaid]). */
    data class Words(
        /** The answer's id: a note added to an answer already sent goes under the same one. */
        val id: UUID,
        val reasons: Set<ParcelFeedbackReason>,
        val asked: ParcelFeedbackRequestAsked,
        /** What the page said of a parcel its reader hasn't received: the sheet takes a note alone, and needs one. */
        val pageSaid: ParcelFeedbackPageSaid? = null,
    )

    /** A word at the bottom of the page. */
    sealed class Word {
        /** Asked on the way back from a carrier's own site, named as its link names it. */
        data class Back(val site: String) : Word() {
            override fun equals(other: Any?): Boolean = other is Back && site.equalsCanonically(other.site)
            override fun hashCode(): Int = site.canonicalHashCode()
        }

        data object BackRight : Word()

        data object BackSent : Word()

        data object Failed : Word()

        /** The question waits this long for an answer; a word of thanks stays this long. */
        val stay: Duration get() = if (this is Back) 12.seconds else 4.seconds
    }

    /** The reader's leave for a carrier's own page, and when the app left the screen for it. */
    private data class Visit(val site: String, val left: Instant?)

    private val pageState = MutableStateFlow<Page?>(null)
    private val momentState = MutableStateFlow(Moment.Ask)
    private val wordsState = MutableStateFlow<Words?>(null)
    private val namingCarrierState = MutableStateFlow(false)
    private val wordState = MutableStateFlow<Word?>(null)
    private val sendingState = MutableStateFlow(false)
    private val reviewDueState = MutableStateFlow(false)
    private val replyState = MutableStateFlow(false)
    private val issueState = MutableStateFlow(false)

    val pageFlow: StateFlow<Page?> = pageState.asStateFlow()
    val momentFlow: StateFlow<Moment> = momentState.asStateFlow()
    val wordsFlow: StateFlow<Words?> = wordsState.asStateFlow()
    val namingCarrierFlow: StateFlow<Boolean> = namingCarrierState.asStateFlow()
    val wordFlow: StateFlow<Word?> = wordState.asStateFlow()
    val sendingFlow: StateFlow<Boolean> = sendingState.asStateFlow()
    val reviewDueFlow: StateFlow<Boolean> = reviewDueState.asStateFlow()

    /** Whether Pip's reply names the carrier ([contactReply]), and whether the line in his place may show ([contactLine]). */
    val replyFlow: StateFlow<Boolean> = replyState.asStateFlow()
    val issueFlow: StateFlow<Boolean> = issueState.asStateFlow()

    var page: Page?
        get() = pageState.value
        private set(value) {
            pageState.value = value
        }

    var moment: Moment
        get() = momentState.value
        private set(value) {
            momentState.value = value
        }

    /** The open sheet that takes what is off; the sheet sets it to nil as it closes. */
    var words: Words?
        get() = wordsState.value
        set(value) {
            wordsState.value = value
        }

    /** The sheet that asks who carries the parcel is open. */
    var namingCarrier: Boolean
        get() = namingCarrierState.value
        set(value) {
            namingCarrierState.value = value
        }

    var word: Word?
        get() = wordState.value
        private set(value) {
            wordState.value = value
        }

    var sending: Boolean
        get() = sendingState.value
        private set(value) {
            sendingState.value = value
        }

    /** A "Yes" the service took was the moment to ask for a rating (`ReviewPrompt`), and the page has not asked yet. */
    var reviewDue: Boolean
        get() = reviewDueState.value
        private set(value) {
            reviewDueState.value = value
        }

    private var client: ParcelFeedbackClient? = null

    /** The answer given in place, a reason or "I haven't received it", for the note that may follow it. */
    private var given: Words? = null
    private var visit: Visit? = null

    /** The update the page last showed the question held back on, counted once. */
    private var heldCounted: String? = null

    /** The update the page last showed the line to the carrier on, counted once. */
    private var lineCounted: String? = null

    /** The reason given in place was a wrong status or estimate, with a carrier to contact: Pip's reply names it. */
    private var reply: Boolean
        get() = replyState.value
        set(value) {
            replyState.value = value
        }

    /** Held back after an answer a delivery issue may lie behind ([ParcelFeedbackMemory.contactAfter]). */
    private var issue: Boolean
        get() = issueState.value
        set(value) {
            issueState.value = value
        }

    /**
     * Pip's reply to a wrong status or estimate given in place, while it stands with its thanks ([Moment.Sent],
     * [Moment.Noted]): the carrier's help page, to contact the carrier about a delivery issue beside the details.
     */
    val contactReply: ParcelTrackingLink?
        get() = page?.missing?.help?.takeIf { reply && (moment == Moment.Sent || moment == Moment.Noted) }

    /**
     * Held back after an answer a delivery issue may lie behind: the carrier's help page, said quietly in Pip's place, but
     * where the page links it already ([Page.helpShown]).
     */
    val contactLine: ParcelTrackingLink?
        get() = page?.takeIf { moment == Moment.Held && issue && !it.helpShown }?.missing?.help

    /**
     * The question standing on the page, or nil while there is none to ask. It stands on every visit, for what its
     * reader tells only later; Pip asks it until they answer, whatever the answer, then it waits for the parcel's next
     * update ([Moment.Held]).
     */
    val standing: ParcelFeedbackQuestion? get() = page?.question

    /**
     * Takes what the page shows now. Another parcel, or a carrier found while the page was open, starts over; a new
     * update brings back a question held back. A page that opens on it held back counts so, once for each update.
     */
    fun show(page: Page?, through: ParcelFeedbackClient?) {
        client = through
        if (page == this.page) return
        val before = this.page
        this.page = page
        if (before?.subject != page?.subject) {
            words = null
            namingCarrier = false
            word = null
            visit = null
            reviewDue = false
            heldCounted = null
            lineCounted = null
        }
        if (before?.subject != page?.subject || before?.question != page?.question) {
            moment = start(page)
            given = null
            reply = false
            issue = moment == Moment.Held && page != null && memory.contactAfter(page.subject, update = page.update)
        } else if (moment == Moment.Held && page != null && !memory.heldBack(page.subject, update = page.update)) {
            moment = Moment.Ask
            issue = false
        }
        if (moment == Moment.Held && page != null && heldCounted?.equalsCanonically(page.update) != true) {
            heldCounted = page.update
            report("parcel-feedback-held", null)
        }
        // Counted as it shows, once for each update, as its tap counts as followed.
        if (contactLine != null && page != null && lineCounted?.equalsCanonically(page.update) != true) {
            lineCounted = page.update
            report("parcel-feedback-contact-line-shown", null)
        }
    }

    /** Where the question starts: held back by an answer about what the page shows. */
    private fun start(page: Page?): Moment {
        if (page == null || page.question != ParcelFeedbackQuestion.Found || !memory.heldBack(page.subject, update = page.update)) return Moment.Ask
        return Moment.Held
    }

    // On the way back

    /** The reader opens a carrier's own page, named as its link names it. */
    fun visited(site: String) {
        if (page?.question != ParcelFeedbackQuestion.Found) return
        visit = Visit(site, null)
    }

    /** The app leaves the screen. */
    fun left() {
        val visit = visit ?: return
        if (visit.left != null) return
        this.visit = Visit(visit.site, now())
    }

    /**
     * The app is back: the reader has just seen what the carrier's own site says. While something else is said or
     * asked over the page, the question waits for another visit.
     */
    fun returned(busy: Boolean = false) {
        val visit = visit ?: return
        val left = visit.left ?: return
        this.visit = null
        val page = page ?: return
        if (page.question != ParcelFeedbackQuestion.Found || busy || words != null || namingCarrier ||
            !(moment == Moment.Ask || moment == Moment.Held || moment == Moment.Reasons) ||
            now().timeIntervalSince(left) < away ||
            !memory.asksOnReturn(page.subject, update = page.update)
        ) {
            return
        }
        // Asked once about an update, answered or not.
        memory.rememberAskedOnReturn(page.subject, update = page.update)
        word = Word.Back(site = visit.site)
    }

    /** A word leaves by itself once it has stayed its time. */
    fun wordLeft(word: Word) {
        if (this.word == word) this.word = null
    }

    // Answers

    /** What is shown is right: said in place, or on the way back. */
    suspend fun right(asked: ParcelFeedbackRequestAsked = ParcelFeedbackRequestAsked.Page) {
        val page = page ?: return
        if (page.question != ParcelFeedbackQuestion.Found) return
        answering {
            val before = moment
            moment = Moment.Right
            word = if (asked == ParcelFeedbackRequestAsked.Back) Word.BackRight else null
            if (!deliver(ParcelFeedbackRequest.right(asked = asked, language = page.language, app = app), page) &&
                this.page?.subject == page.subject
            ) {
                moment = before
                word = Word.Failed
            }
        }
    }

    /** "Not quite". */
    fun notQuite() {
        if (moment != Moment.Ask) return
        // Something is off: no rating is asked for today.
        review.noteBadMoment(at = now())
        moment = Moment.Reasons
    }

    /**
     * "Report a problem", from the page's menu or the link left in the question's place: its reader opens the question
     * held back by an answer, by choice, at what is off.
     */
    fun reopen() {
        if (moment != Moment.Held) return
        report("parcel-feedback-reopen", null)
        review.noteBadMoment(at = now())
        moment = Moment.Reasons
    }

    /**
     * One reason, given in place. A wrong status or estimate may hide a delivery issue: where the carrier has a help page,
     * Pip's reply names the carrier to contact ([contactReply]), counted as it shows.
     */
    suspend fun pick(reason: ParcelFeedbackReason) {
        val page = page ?: return
        if (moment != Moment.Reasons) return
        answering {
            val answer = Words(id = UUID.randomUUID(), reasons = setOf(reason), asked = ParcelFeedbackRequestAsked.Page)
            given = answer
            reply = reason in issueReasons && page.missing?.help != null
            if (reply) report("parcel-feedback-contact-reply-shown", null)
            moment = Moment.Sent
            val feedback = ParcelFeedbackRequest.wrong(
                id = answer.id, reasons = answer.reasons, asked = ParcelFeedbackRequestAsked.Page, language = page.language, app = app,
            )
            if (!deliver(feedback, page) && this.page?.subject == page.subject) {
                given = null
                moment = Moment.Reasons
                word = Word.Failed
            }
        }
    }

    /** "I haven't received it", given in place: the next step shows at once ([Page.missing]). */
    suspend fun notReceived() {
        val page = page ?: return
        val missing = page.missing ?: return
        if (moment != Moment.Reasons) return
        answering {
            val answer = Words(id = UUID.randomUUID(), reasons = emptySet(), asked = ParcelFeedbackRequestAsked.Page, pageSaid = missing.pageSaid)
            given = answer
            moment = Moment.Missing
            val feedback = ParcelFeedbackRequest.notReceived(id = answer.id, pageSaid = missing.pageSaid, language = page.language, app = app)
            if (!deliver(feedback, page) && this.page?.subject == page.subject) {
                given = null
                moment = Moment.Reasons
                word = Word.Failed
            }
        }
    }

    /** More to say about the answer just given in place. */
    fun addNote() {
        if (moment != Moment.Sent && moment != Moment.Missing) return
        val given = given ?: return
        words = given
    }

    /** The carrier's own site says something else. */
    fun wrongOnReturn() {
        review.noteBadMoment(at = now())
        word = null
        reply = false
        words = Words(id = UUID.randomUUID(), reasons = emptySet(), asked = ParcelFeedbackRequestAsked.Back)
    }

    /** The carrier's own site shows the parcel: the reader says whose it is. */
    fun elsewhere() {
        review.noteBadMoment(at = now())
        namingCarrier = true
    }

    /**
     * The carrier's help page is opened from Pip's reply or the line in his place, whichever stands: counted as followed.
     */
    fun contacted() {
        when {
            contactLine != null -> report("parcel-feedback-contact-line", null)
            contactReply != null -> report("parcel-feedback-contact-reply", null)
        }
    }

    /** Nothing to send: tomorrow the carrier's site may show it, and the row asks again. */
    fun notYet() {
        if (page?.question != ParcelFeedbackQuestion.Unknown) return
        moment = Moment.Early
    }

    /** Sends what the open sheet holds. False keeps the sheet open with what was typed. */
    suspend fun sendWords(reasons: Set<ParcelFeedbackReason>, note: String): Boolean {
        val page = page ?: return false
        val words = words ?: return false
        if (sending) return false
        return answering {
            sending = true
            try {
                // A note added to the answer given in place is the same answer: it is not counted twice.
                val missing = words.pageSaid
                if (missing != null && ParcelFeedbackRequest.words(note, limit = ParcelFeedbackRequest.noteLimit) == null) return@answering false
                val feedback = if (missing != null) {
                    ParcelFeedbackRequest.notReceived(id = words.id, pageSaid = missing, note = note, language = page.language, app = app)
                } else {
                    ParcelFeedbackRequest.wrong(id = words.id, reasons = reasons, note = note, asked = words.asked, language = page.language, app = app)
                }
                val sent = deliver(feedback, page, counted = words.asked == ParcelFeedbackRequestAsked.Back)
                if (sent && this.page?.subject == page.subject) {
                    this.words = null
                    if (this.page?.question == ParcelFeedbackQuestion.Found) moment = if (missing != null) Moment.MissingNoted else Moment.Noted
                    if (words.asked == ParcelFeedbackRequestAsked.Back) word = Word.BackSent
                }
                sent
            } finally {
                sending = false
            }
        }
    }

    /** Sends who carries the parcel. False keeps the sheet open with what was typed. */
    suspend fun sendCarrier(name: String, page: String): Boolean {
        val address = page
        val shown = this.page ?: return false
        if (sending) return false
        return answering {
            sending = true
            try {
                val feedback = ParcelFeedbackRequest.foundElsewhere(carrierName = name, trackingPage = address, language = shown.language, app = app)
                val sent = deliver(feedback, shown)
                if (sent && this.page?.subject == shown.subject) {
                    namingCarrier = false
                    if (this.page?.question == ParcelFeedbackQuestion.Unknown) moment = Moment.Named
                }
                sent
            } finally {
                sending = false
            }
        }
    }

    /**
     * Runs an answer in the app's scope, at once and on the caller's thread until it first waits, so what it shows at
     * once is shown before the call returns. A caller cancelled meanwhile stops waiting; the answer goes on.
     */
    private suspend fun <T> answering(answer: suspend () -> T): T = scope.async(start = CoroutineStart.UNDISPATCHED) { answer() }.await()

    /**
     * Sends an answer, and remembers it once the service has it. A send that fails counts as a failure, as on iOS: the
     * answer is taken back and the day asks for no rating. Only the send can fail so; the app's scope cancelled, as
     * the app goes away, ends the answer there.
     */
    private suspend fun deliver(feedback: ParcelFeedbackRequest, page: Page, counted: Boolean = true): Boolean {
        val action = when (feedback.answer) {
            ParcelFeedbackAnswer.Right -> "parcel-feedback-right"
            ParcelFeedbackAnswer.Wrong -> "parcel-feedback-wrong"
            ParcelFeedbackAnswer.FoundElsewhere -> "parcel-feedback-carrier"
            ParcelFeedbackAnswer.NotReceived -> "parcel-feedback-not-received"
        }
        try {
            val client = client ?: throw DeliveryApiError.ParcelMissing()
            client.send(feedback)
        } catch (error: Exception) {
            currentCoroutineContext().ensureActive()
            if (counted) report(action, DeliveryAnalytics.Outcome.Error)
            review.noteBadMoment(at = now())
            return false
        }
        if (counted) report(action, DeliveryAnalytics.Outcome.Success)
        memory.rememberAnswer(page.subject, update = page.update, contact = feedback.mayHideIssue)
        // The reader found the page right: on a parcel with nothing wrong, the moment to ask for a rating.
        if (feedback.answer == ParcelFeedbackAnswer.Right && review.isDue(at = now(), calm = page.untroubled)) reviewDue = true
        return true
    }

    /**
     * The page asks for a rating now, a moment after the "Yes" that made it due: true once, with nothing said at its
     * foot and the rule still holding for what it shows. The page says when nothing else is over it.
     */
    fun takeReviewMoment(): Boolean {
        if (!reviewDue) return false
        reviewDue = false
        val page = page ?: return false
        if (word != null) return false
        return review.take(at = now(), calm = page.untroubled)
    }

    /**
     * Puts the question in the state `ParcelFeedbackPreview` names, whatever was answered before (the iPhone's
     * `-sdt.debug.parcelFeedback`): `held` (or `quiet`), `contact` (held with the line to the carrier), `reasons`,
     * `right`, `sent`, `noted`, `contactSent`, `contactNoted` (Pip's reply naming the carrier), `missing`,
     * `missingNoted`, `early`, `named`, `back`, `backSent`, `failed`, `words`, `missingWords` or `carrier`; anything
     * else asks. Debug builds only.
     */
    fun preview(variant: String) {
        val page = page ?: return
        val given = Words(id = UUID.randomUUID(), reasons = setOf(ParcelFeedbackReason.Steps), asked = ParcelFeedbackRequestAsked.Page)
        this.given = given
        reply = variant == "contactSent" || variant == "contactNoted"
        issue = variant == "contact"
        when (variant) {
            "held", "quiet", "contact" -> moment = Moment.Held
            "reasons" -> moment = Moment.Reasons
            "right" -> moment = Moment.Right
            "sent", "contactSent" -> moment = Moment.Sent
            "noted", "contactNoted" -> moment = Moment.Noted
            "missing", "missingNoted", "missingWords" -> {
                val missing = page.missing ?: return
                val answer = Words(id = given.id, reasons = emptySet(), asked = ParcelFeedbackRequestAsked.Page, pageSaid = missing.pageSaid)
                this.given = answer
                moment = if (variant == "missingNoted") Moment.MissingNoted else Moment.Missing
                if (variant == "missingWords") words = answer
            }
            "early" -> moment = Moment.Early
            "named" -> moment = Moment.Named
            "back" -> word = Word.Back(site = page.carrier)
            "backSent" -> {
                moment = Moment.Noted
                word = Word.BackSent
            }
            "failed" -> word = Word.Failed
            "words" -> words = given
            "carrier" -> namingCarrier = true
            else -> moment = Moment.Ask
        }
    }

    companion object {
        /** A page left for less than this many seconds was not compared with the carrier's. */
        const val away: Double = 1.5

        /** What is off, said, may be a delivery issue rather than Peek's reading. */
        private val issueReasons = setOf(ParcelFeedbackReason.Status, ParcelFeedbackReason.Estimate)

        /**
         * An answer a delivery issue may lie behind: "I haven't received it", or a wrong status or estimate, the reasons
         * re-picked in the sheet included.
         */
        private val ParcelFeedbackRequest.mayHideIssue: Boolean
            get() = answer == ParcelFeedbackAnswer.NotReceived ||
                (answer == ParcelFeedbackAnswer.Wrong && reasons.orEmpty().any { it in issueReasons })
    }
}

/**
 * The demo parcel whose page opens at launch with its question in the state `variant` names
 * ([ParcelFeedbackModel.preview]), to look at it in a debug build: the iPhone's `ParcelFeedbackPreview`, under
 * `-sdt.debug.parcelFeedback` (`#if DEBUG`). Debug builds only.
 */
object ParcelFeedbackPreview {
    /**
     * The parcel named by `named` (`-sdt.debug.parcelFeedback.parcel`), else the one on its way with a carrier's update
     * and the shortest history, whose question shows without a scroll; none without a variant.
     */
    fun parcel(parcels: List<Parcel>, variant: String?, named: String?): Parcel? {
        if (variant == null) return null
        named?.let(::uuid)?.let { id -> return parcels.firstOrNull { it.id == id } }
        return parcels.filter { it.isActive && it.hasCarrierUpdate }.minByOrNull { it.trackingEvents.size }
    }
}
