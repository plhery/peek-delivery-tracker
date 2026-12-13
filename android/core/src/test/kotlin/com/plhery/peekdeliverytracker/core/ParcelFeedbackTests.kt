package com.plhery.peekdeliverytracker.core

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
import com.plhery.peekdeliverytracker.core.api.TrackingEvent
import com.plhery.peekdeliverytracker.core.api.TrackingStage
import java.time.Instant
import java.util.Locale
import java.util.UUID
import kotlin.time.Duration.Companion.seconds
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.awaitCancellation
import kotlinx.coroutines.launch
import kotlinx.coroutines.test.StandardTestDispatcher
import kotlinx.coroutines.test.advanceTimeBy
import kotlinx.coroutines.test.advanceUntilIdle
import kotlinx.coroutines.test.runCurrent
import kotlinx.coroutines.test.runTest
import kotlinx.coroutines.withTimeout
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.jsonArray
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Assert.fail
import org.junit.Test

/**
 * ParcelFeedbackTests.swift: the question a parcel's page asks its reader, which one, what the device remembers of it,
 * what an answer carries, and where it is sent. The model's answers say they come from `ios`, as the iPhone's do; those
 * sent to the service say `android`, as this app's do.
 */
class ParcelFeedbackTests {
    private class Clock {
        var now: Instant = Instant.ofEpochSecond(1_790_000_000)
    }

    /** What a page sent, and what it showed while each answer was on its way. */
    private class Sent {
        val requests = mutableListOf<ParcelFeedbackRequest>()
        val moments = mutableListOf<ParcelFeedbackModel.Moment>()
        val counted = mutableListOf<String>()
        var fails = false
        var model: ParcelFeedbackModel? = null

        val client: ParcelFeedbackClient
            get() = ParcelFeedbackClient { request ->
                requests += request
                model?.let { moments += it.moment }
                if (fails) throw DeliveryApiError.ServiceFailed(500)
            }
    }

    private val linkId = "22222222222A"
    private val update = "3:2026-10-02T08:00:00Z|in_transit|"
    private val ios = ParcelFeedbackRequestApp.Ios
    private val android = ParcelFeedbackRequestApp.Android

    /** `AppConfiguration.version` in the iPhone's tests. */
    private val appVersion = "1.1.3"

    private operator fun Instant.plus(seconds: Double): Instant = plusNanos(Math.round(seconds * 1_000_000_000))

    private fun body(request: ParcelFeedbackRequest): String =
        JsonEncoder.deliveryTracker.encode(ParcelFeedbackRequest.serializer(), request).decodeToString()

    private fun parcel(
        carrier: CarrierId = CarrierId.Dhl,
        stage: TrackingStage? = TrackingStage.InTransit,
        sync: SyncStatus = SyncStatus.Ok,
        archived: Boolean = false,
    ): Parcel {
        val id = UUID.randomUUID()
        return Parcel(
            id = id, trackingNumber = "TESTPARCEL123789", label = "", carrier = carrier, createdAt = "2026-10-01T08:00:00Z",
            syncStatus = sync, archivedAt = if (archived) "2026-10-03T08:00:00Z" else null, notificationsMuted = false,
            trackingEvents = stage?.let {
                listOf(TrackingEvent(id = UUID.randomUUID(), packageId = id, stage = it, description = "", occurredAt = "2026-10-02T08:00:00Z"))
            } ?: emptyList(),
        )
    }

    private fun page(
        subject: ParcelFeedbackSubject,
        question: ParcelFeedbackQuestion = ParcelFeedbackQuestion.Found,
        update: String? = null,
    ): ParcelFeedbackModel.Page = ParcelFeedbackModel.Page(subject, question, update ?: this.update, carrier = "DHL", language = AppLanguage.Fr)

    /**
     * A page as one visit holds it: another visit is another model over the same memory. Its answers run in the scope
     * it is visited from, the app's here.
     */
    private fun CoroutineScope.visit(page: ParcelFeedbackModel.Page?, sent: Sent, store: UserDefaults, clock: Clock): ParcelFeedbackModel {
        val model = ParcelFeedbackModel(
            scope = this, memory = ParcelFeedbackMemory(store) { clock.now }, now = { clock.now },
            report = { name, outcome -> sent.counted += listOfNotNull(name, outcome?.rawValue).joinToString(" ") },
            review = ReviewPrompt(store, version = appVersion), app = ios,
        )
        sent.model = model
        model.show(page, through = sent.client)
        return model
    }

    /** The reader opens a carrier's page from this one and comes back after a while. */
    private fun comeBack(model: ParcelFeedbackModel, clock: Clock, from: String = "DHL", after: Double = 30.0, busy: Boolean = false) {
        model.visited(from)
        model.left()
        clock.now += after
        model.returned(busy = busy)
    }

    // Which question

    @Test
    fun aParcelACarrierAnswersForIsAskedWhetherItIsRight() {
        assertEquals(ParcelFeedbackQuestion.Found, ParcelFeedbackQuestion(parcel(), showsHistory = true))
        // Still being asked about, with what an earlier answer said on the page.
        assertEquals(ParcelFeedbackQuestion.Found, ParcelFeedbackQuestion(parcel(sync = SyncStatus.Syncing), showsHistory = true))
        // A carrier answered for a parcel nobody named one for.
        assertEquals(ParcelFeedbackQuestion.Found, ParcelFeedbackQuestion(parcel(carrier = CarrierId.Unknown), showsHistory = true))
        // Announced, not scanned yet: the page shows that much.
        assertEquals(ParcelFeedbackQuestion.Found, ParcelFeedbackQuestion(parcel(stage = TrackingStage.Pending), showsHistory = true))
    }

    @Test
    fun aParcelNoCarrierKnowsIsAskedWhoseItIs() {
        assertEquals(ParcelFeedbackQuestion.Unknown, ParcelFeedbackQuestion(parcel(carrier = CarrierId.Unknown, stage = null), showsHistory = false))
        assertEquals(
            ParcelFeedbackQuestion.Unknown,
            ParcelFeedbackQuestion(parcel(carrier = CarrierId.Unknown, stage = TrackingStage.Pending, sync = SyncStatus.Waiting), showsHistory = true),
        )
    }

    @Test
    fun nothingIsAskedOfAnArchivedParcelOrBeforeItsFirstAnswer() {
        assertNull(ParcelFeedbackQuestion(parcel(archived = true), showsHistory = true))
        assertNull(ParcelFeedbackQuestion(parcel(carrier = CarrierId.Unknown, stage = null, archived = true), showsHistory = false))
        for (waiting in listOf(SyncStatus.Pending, SyncStatus.Syncing)) {
            assertNull(ParcelFeedbackQuestion(parcel(stage = null, sync = waiting), showsHistory = true))
            assertNull(ParcelFeedbackQuestion(parcel(carrier = CarrierId.Unknown, stage = TrackingStage.Pending, sync = waiting), showsHistory = true))
        }
        // A carrier the page shows no history for.
        assertNull(ParcelFeedbackQuestion(parcel(stage = null, sync = SyncStatus.Unsupported), showsHistory = false))
    }

    @Test
    fun theScanIsWhatThePageEndsOn() {
        var parcel = this.parcel(stage = null)
        assertEquals("", parcel.feedbackScan)
        parcel = parcel.copy(
            trackingEvents = listOf(
                TrackingEvent(id = UUID.randomUUID(), packageId = parcel.id, stage = TrackingStage.InTransit, description = "", occurredAt = "2026-10-02T08:00:00Z"),
            ),
        )
        assertEquals("1:2026-10-02T08:00:00Z", parcel.feedbackScan)
        parcel = parcel.copy(
            trackingEvents = parcel.trackingEvents +
                TrackingEvent(id = UUID.randomUUID(), packageId = parcel.id, stage = TrackingStage.Delivered, description = "", occurredAt = "2026-10-03T09:30:00Z"),
        )
        assertEquals("2:2026-10-03T09:30:00Z", parcel.feedbackScan)
    }

    @Test
    fun anUpdateIsTheScanItsStageAndTheDayTheCarrierNames() {
        val parcel = this.parcel()
        assertEquals("1:2026-10-02T08:00:00Z|in_transit|", parcel.feedbackUpdate)
        assertEquals("1:2026-10-02T08:00:00Z|in_transit|2026-10-05", parcel.copy(expectedDelivery = "2026-10-05T14:00:00+02:00").feedbackUpdate)
        assertEquals("1:2026-10-02T08:00:00Z|in_transit|2026-10-05", parcel.copy(expectedDelivery = " 2026-10-05 ").feedbackUpdate)
        assertEquals("Not a day", "1:2026-10-02T08:00:00Z|in_transit|", parcel.copy(expectedDelivery = "2026-10-05x").feedbackUpdate)
        assertEquals("||", this.parcel(stage = null).feedbackUpdate)
    }

    @Test
    fun anUpdateIsANewScanStageOrDayButNotADayDropped() {
        val was = "3:2026-10-02T08:00:00Z|in_transit|2026-10-05"
        assertTrue(sameFeedbackUpdate(was, was))
        assertFalse("A new scan", sameFeedbackUpdate(was, "4:2026-10-03T09:30:00Z|in_transit|2026-10-05"))
        assertFalse("A new stage", sameFeedbackUpdate(was, "3:2026-10-02T08:00:00Z|out_for_delivery|2026-10-05"))
        assertFalse("Another day", sameFeedbackUpdate(was, "3:2026-10-02T08:00:00Z|in_transit|2026-10-06"))
        assertTrue("A day dropped", sameFeedbackUpdate(was, "3:2026-10-02T08:00:00Z|in_transit|"))
        assertFalse("A day named where none was", sameFeedbackUpdate("3:2026-10-02T08:00:00Z|in_transit|", was))
        assertTrue("Remembered as a scan alone", sameFeedbackUpdate("3:2026-10-02T08:00:00Z", was))
        assertFalse(sameFeedbackUpdate("2:2026-10-01T08:00:00Z", was))
        assertFalse("Nothing remembered", sameFeedbackUpdate(null, was))
        assertTrue("Written either way", sameFeedbackUpdate("1:caf\u00E9|in_transit|", "1:cafe\u0301|in_transit|"))
    }

    // What the device remembers

    @Test
    fun anAnswerKeepsTheWayBackQuietAboutItsScanAndForADay() {
        val store = MemoryDefaults()
        val clock = Clock()
        val memory = ParcelFeedbackMemory(store) { clock.now }
        val subject = ParcelFeedbackSubject.Parcel(UUID.randomUUID())
        val next = "4:2026-10-03T09:30:00Z|in_transit|"

        assertTrue(memory.asksOnReturn(subject, update = update))
        memory.rememberAnswer(subject, update = update)

        assertFalse(memory.asksOnReturn(subject, update = update))
        assertTrue("Another parcel was never answered for", memory.asksOnReturn(ParcelFeedbackSubject.Parcel(UUID.randomUUID()), update = update))
        clock.now += 2 * 3_600.0
        assertFalse("A new scan the same day is not asked about", memory.asksOnReturn(subject, update = next))
        clock.now += -2 * 3_600.0 + ParcelFeedbackMemory.quiet - 1
        assertFalse(memory.asksOnReturn(subject, update = next))
        clock.now += 1.0
        assertTrue("A new scan a day later is", memory.asksOnReturn(subject, update = next))
        clock.now += 30 * ParcelFeedbackMemory.quiet
        assertFalse("The scan answered for never is again", memory.asksOnReturn(subject, update = update))
    }

    @Test
    fun aClockSetBackHidesNoNewScan() {
        val store = MemoryDefaults()
        val clock = Clock()
        val memory = ParcelFeedbackMemory(store) { clock.now }
        val subject = ParcelFeedbackSubject.Parcel(UUID.randomUUID())
        memory.rememberAnswer(subject, update = update)

        clock.now += -7 * ParcelFeedbackMemory.quiet

        assertTrue(memory.asksOnReturn(subject, update = "4:2026-10-03T09:30:00Z|in_transit|"))
        assertFalse(memory.asksOnReturn(subject, update = update))
    }

    @Test
    fun theWayBackAsksOncePerScanAndNotAfterAnAnswer() {
        val store = MemoryDefaults()
        val clock = Clock()
        val memory = ParcelFeedbackMemory(store) { clock.now }
        val subject = ParcelFeedbackSubject.Parcel(UUID.randomUUID())

        assertTrue(memory.asksOnReturn(subject, update = update))
        memory.rememberAskedOnReturn(subject, update = update)
        assertFalse(memory.asksOnReturn(subject, update = update))

        val next = "4:2026-10-03T09:30:00Z|in_transit|"
        assertTrue(memory.asksOnReturn(subject, update = next))
        memory.rememberAnswer(subject, update = next)
        assertFalse(memory.asksOnReturn(subject, update = next))
        val third = "5:2026-10-04T07:15:00Z|delivered|"
        assertFalse("Not twice in a day", memory.asksOnReturn(subject, update = third))
        clock.now += ParcelFeedbackMemory.quiet
        assertFalse("Nor ever about the scan answered for", memory.asksOnReturn(subject, update = next))
        assertTrue(memory.asksOnReturn(subject, update = third))
    }

    @Test
    fun anyAnswerHoldsTheQuestionBackUntilTheNextUpdate() {
        val store = MemoryDefaults()
        val clock = Clock()
        val memory = ParcelFeedbackMemory(store) { clock.now }
        val subject = ParcelFeedbackSubject.Parcel(UUID.randomUUID())
        val next = "4:2026-10-03T09:30:00Z|in_transit|"

        assertFalse(memory.heldBack(subject, update = update))
        memory.rememberAnswer(subject, update = update)

        assertTrue(memory.heldBack(subject, update = update))
        assertTrue("A day the carrier stops naming is no update", memory.heldBack(subject, update = "3:2026-10-02T08:00:00Z|in_transit|"))
        assertFalse("Only about that update", memory.heldBack(subject, update = next))
        assertFalse("Only about that parcel", memory.heldBack(ParcelFeedbackSubject.Parcel(UUID.randomUUID()), update = update))
        clock.now += 30 * ParcelFeedbackMemory.quiet
        assertTrue("For as long as the page shows it", memory.heldBack(subject, update = update))

        memory.rememberAnswer(subject, update = next)
        assertTrue(memory.heldBack(subject, update = next))
        // Asked on the way back is no answer.
        val asked = ParcelFeedbackSubject.Parcel(UUID.randomUUID())
        memory.rememberAskedOnReturn(asked, update = update)
        assertFalse(memory.heldBack(asked, update = update))
    }

    @Test
    fun anEntryKeptBeforeUpdatesWereRememberedHoldsTheQuestionBackForItsScan() {
        val store = MemoryDefaults()
        val said = ParcelFeedbackSubject.Parcel(UUID.randomUUID())
        val notQuite = ParcelFeedbackSubject.Parcel(UUID.randomUUID())
        // As an earlier version kept them: when, about which scan, the scan said right after a "Yes", and the scan the
        // way back asked about.
        val scan = "3:2026-10-02T08:00:00Z"
        val entries = """{"${said.memoryKey}":{"answeredAt":800000000,"scan":"$scan","right":"$scan","back":"$scan","savedAt":800000000},""" +
            """"${notQuite.memoryKey}":{"answeredAt":800000000,"scan":"$scan","savedAt":800000000}}"""
        store.set(entries.toByteArray(), forKey = "sdt.parcelFeedback.v1")
        val memory = ParcelFeedbackMemory(store)

        assertTrue(memory.heldBack(said, update = update))
        assertTrue("Any answer holds it", memory.heldBack(notQuite, update = update))
        assertTrue("Whatever the stage and the day", memory.heldBack(notQuite, update = "3:2026-10-02T08:00:00Z|out_for_delivery|2026-10-05"))
        assertFalse("Until the next scan", memory.heldBack(notQuite, update = "4:2026-10-03T09:30:00Z|in_transit|"))
        assertFalse("The rest of it still reads", memory.asksOnReturn(said, update = update))
    }

    @Test
    fun aLinkIsRememberedByItsDigestOnly() {
        val store = MemoryDefaults()
        val memory = ParcelFeedbackMemory(store)
        val key = ParcelFeedbackSubject.Link(linkId).memoryKey

        assertEquals(64, key.characterCount)
        assertEquals(ParcelFeedbackSubject.Link(linkId).memoryKey, key)
        assertNotEquals(ParcelFeedbackSubject.Link("22222222222B").memoryKey, key)

        memory.rememberAnswer(ParcelFeedbackSubject.Link(linkId), update = update)
        memory.rememberAskedOnReturn(ParcelFeedbackSubject.Link(linkId), update = update)
        assertFalse(memory.asksOnReturn(ParcelFeedbackSubject.Link(linkId), update = update))
        val kept = store.values.values.filterIsInstance<ByteArray>().first { it.decodeToString().contains(key) }
        assertFalse("The link's id opens its parcel", kept.decodeToString().contains(linkId))

        val id = UUID.randomUUID()
        assertEquals(id.uuidString, ParcelFeedbackSubject.Parcel(id).memoryKey)
    }

    @Test
    fun onlyTheLatestParcelsAreRemembered() {
        val store = MemoryDefaults()
        val clock = Clock()
        val memory = ParcelFeedbackMemory(store) { clock.now }
        val subjects = (0..ParcelFeedbackMemory.limit).map { ParcelFeedbackSubject.Parcel(UUID.randomUUID()) }

        for (subject in subjects) {
            memory.rememberAnswer(subject, update = update)
            clock.now += 1.0
        }

        assertTrue("The oldest made room", memory.asksOnReturn(subjects[0], update = update))
        assertFalse(memory.asksOnReturn(subjects[1], update = update))
        assertFalse(memory.asksOnReturn(subjects[ParcelFeedbackMemory.limit], update = update))

        memory.forgetAll()
        assertTrue(memory.asksOnReturn(subjects[1], update = update))
    }

    // What an answer carries

    @Test
    fun rightComesAlone() {
        val id = UUID.randomUUID()
        val request = ParcelFeedbackRequest.right(id = id, asked = ParcelFeedbackRequestAsked.Back, language = AppLanguage.De, app = ios)

        assertEquals(
            ParcelFeedbackRequest(id = id, answer = ParcelFeedbackAnswer.Right, asked = ParcelFeedbackRequestAsked.Back, app = ios, locale = NativePushLocale.De),
            request,
        )
        assertEquals("""{"answer":"right","app":"ios","asked":"back","id":"${id.uuidString}","locale":"de"}""", body(request))
    }

    @Test
    fun wrongCarriesItsReasonsInThePagesOrderAndATrimmedNote() {
        val request = ParcelFeedbackRequest.wrong(
            reasons = setOf(ParcelFeedbackReason.Other, ParcelFeedbackReason.Arrived, ParcelFeedbackReason.TimePlace),
            note = "  It came on Monday.\n", asked = ParcelFeedbackRequestAsked.Page, language = AppLanguage.En, app = ios,
        )

        assertEquals(ParcelFeedbackAnswer.Wrong, request.answer)
        assertEquals(listOf(ParcelFeedbackReason.Arrived, ParcelFeedbackReason.TimePlace, ParcelFeedbackReason.Other), request.reasons)
        assertEquals("It came on Monday.", request.note)
        assertNull(request.carrierName)
        assertNull(request.trackingPage)
        val json = Json.parseToJsonElement(body(request)).jsonObject
        assertEquals(listOf("arrived", "time_place", "other"), json.getValue("reasons").jsonArray.map { it.jsonPrimitive.content })

        // Nothing is said with empty words.
        val bare = ParcelFeedbackRequest.wrong(reasons = emptySet(), note = " \n ", asked = ParcelFeedbackRequestAsked.Page, language = AppLanguage.En, app = ios)
        assertNull(bare.reasons)
        assertNull(bare.note)
        val noteOnly = Json.parseToJsonElement(
            body(ParcelFeedbackRequest.wrong(reasons = emptySet(), note = "Two days late", asked = ParcelFeedbackRequestAsked.Back, language = AppLanguage.En, app = ios)),
        ).jsonObject
        assertEquals(setOf("id", "answer", "note", "asked", "app", "locale"), noteOnly.keys)
    }

    @Test
    fun wordsStayWithinWhatAnAnswerMayCarry() {
        val long = "a".repeat(ParcelFeedbackRequest.noteLimit + 20)
        assertEquals(
            ParcelFeedbackRequest.noteLimit,
            ParcelFeedbackRequest.wrong(reasons = emptySet(), note = long, asked = ParcelFeedbackRequestAsked.Page, language = AppLanguage.En, app = ios)
                .note?.characterCount,
        )
        // A flag is two code points: it is kept whole or not at all.
        val flag = "🇨🇭"
        assertEquals("ab", ParcelFeedbackRequest.limited("ab$flag", to = 3))
        assertEquals("ab$flag", ParcelFeedbackRequest.limited("ab$flag", to = 4))
        assertEquals("abc", ParcelFeedbackRequest.limited("abc", to = 3))
        assertNull(ParcelFeedbackRequest.words("  \n", limit = 10))
    }

    // The sheets' fields (ParcelFeedbackViews.swift)

    @Test
    fun aSheetWithNothingButSpaceHasNothingToSend() {
        assertTrue(ParcelFeedbackWordsSheet.empty(emptySet(), note = ""))
        assertTrue(ParcelFeedbackWordsSheet.empty(emptySet(), note = " \n\t\r\n\u00A0\u3000\u2028\u0085"))
        assertFalse(ParcelFeedbackWordsSheet.empty(setOf(ParcelFeedbackReason.Status), note = " "))
        assertFalse(ParcelFeedbackWordsSheet.empty(emptySet(), note = " Lyon "))
        // A zero-width space is space to Foundation; a no-break space too.
        assertTrue(ParcelFeedbackWordsSheet.empty(emptySet(), note = "\u200B\u00A0"))

        assertTrue(ParcelFeedbackCarrierSheet.empty(who = "", page = " \n "))
        assertFalse(ParcelFeedbackCarrierSheet.empty(who = " Example Parcels", page = ""))
        assertFalse(ParcelFeedbackCarrierSheet.empty(who = "", page = "example.com/track"))
    }

    @Test
    fun theNoteSaysHowManyUnicodeScalarsAreLeftNearItsLimit() {
        val english = Localizer(AppLanguage.En)
        assertEquals(ParcelFeedbackRequest.noteLimit, ParcelFeedbackWordsSheet.noteLeft(""))
        assertNull(ParcelFeedbackWordsSheet.noteLeftText("", english))
        // Unicode scalars, as Swift counts `unicodeScalars`, not UTF-16 units nor Characters.
        assertEquals(ParcelFeedbackRequest.noteLimit - 1, ParcelFeedbackWordsSheet.noteLeft("\uD83D\uDC4D"))
        assertEquals(ParcelFeedbackRequest.noteLimit - 5, ParcelFeedbackWordsSheet.noteLeft("\uD83D\uDC68\u200D\uD83D\uDC69\u200D\uD83D\uDC67"))
        assertEquals(ParcelFeedbackRequest.noteLimit - 2, ParcelFeedbackWordsSheet.noteLeft("e\u0301"))
        assertEquals(ParcelFeedbackRequest.noteLimit - 2, ParcelFeedbackWordsSheet.noteLeft("\r\n"))
        assertEquals("A lone surrogate is U+FFFD", ParcelFeedbackRequest.noteLimit - 1, ParcelFeedbackWordsSheet.noteLeft("\uD800"))

        val warning = ParcelFeedbackRequest.noteLimit - ParcelFeedbackRequest.noteWarning
        assertNull(ParcelFeedbackWordsSheet.noteLeftText("a".repeat(warning - 1), english))
        assertEquals("200 characters left", ParcelFeedbackWordsSheet.noteLeftText("a".repeat(warning), english))
        assertEquals("1 character left", ParcelFeedbackWordsSheet.noteLeftText("a".repeat(ParcelFeedbackRequest.noteLimit - 1), english))
        assertEquals("0 characters left", ParcelFeedbackWordsSheet.noteLeftText("\uD83D\uDC4D".repeat(ParcelFeedbackRequest.noteLimit), english))
    }

    @Test
    fun aFieldKeepsWhatIsTypedWithinItsLimitAsItIsTyped() {
        val limit = ParcelFeedbackRequest.noteLimit
        val full = "a".repeat(limit - 1)
        assertEquals("a".repeat(limit), ParcelFeedbackWordsSheet.note("a".repeat(limit + 1)))
        // Whole Characters while their scalars fit: a thumb fits, a flag or an accented e does not.
        assertEquals("$full\uD83D\uDC4D", ParcelFeedbackWordsSheet.note("$full\uD83D\uDC4D"))
        assertEquals(full, ParcelFeedbackWordsSheet.note("$full\uD83C\uDDE8\uD83C\uDDED"))
        assertEquals(full, ParcelFeedbackWordsSheet.note("${full}e\u0301"))
        // Space stays until the answer is sent.
        assertEquals("  Lyon \n", ParcelFeedbackWordsSheet.note("  Lyon \n"))
        assertEquals("a\uFFFDb", ParcelFeedbackWordsSheet.note("a\uD800b"))

        assertEquals("n".repeat(ParcelFeedbackRequest.carrierNameLimit), ParcelFeedbackCarrierSheet.who("n".repeat(ParcelFeedbackRequest.carrierNameLimit + 1)))
        val thumbs = "\uD83D\uDC4D".repeat(ParcelFeedbackRequest.carrierNameLimit)
        assertEquals("Twice as many UTF-16 units, as many scalars", thumbs, ParcelFeedbackCarrierSheet.who(thumbs))
        assertEquals("p".repeat(ParcelFeedbackRequest.trackingPageLimit), ParcelFeedbackCarrierSheet.page("p".repeat(ParcelFeedbackRequest.trackingPageLimit + 9)))
        assertEquals(" example.com ", ParcelFeedbackCarrierSheet.page(" example.com "))
    }

    @Test
    fun foundElsewhereCarriesANameOrItsPageAsTyped() {
        val request = ParcelFeedbackRequest.foundElsewhere(
            carrierName = " Example Parcels ", trackingPage = " example.com/track?id=TEST ", language = AppLanguage.Pl, app = ios,
        )

        assertEquals(ParcelFeedbackAnswer.FoundElsewhere, request.answer)
        assertEquals("Example Parcels", request.carrierName)
        assertEquals("example.com/track?id=TEST", request.trackingPage)
        assertEquals(ParcelFeedbackRequestAsked.Page, request.asked)
        assertEquals(NativePushLocale.Pl, request.locale)
        val json = Json.parseToJsonElement(body(request)).jsonObject
        assertEquals("found_elsewhere", json.getValue("answer").jsonPrimitive.content)
        assertEquals(setOf("id", "answer", "carrierName", "trackingPage", "asked", "app", "locale"), json.keys)

        val named = ParcelFeedbackRequest.foundElsewhere(carrierName = "n".repeat(200), trackingPage = "", language = AppLanguage.En, app = ios)
        assertEquals(ParcelFeedbackRequest.carrierNameLimit, named.carrierName?.characterCount)
        assertNull(named.trackingPage)
        assertEquals(
            ParcelFeedbackRequest.trackingPageLimit,
            ParcelFeedbackRequest.foundElsewhere(carrierName = "", trackingPage = "p".repeat(600), language = AppLanguage.En, app = ios).trackingPage?.characterCount,
        )
    }

    // Pip asks

    @Test
    fun yesIsShownAtOnceSentAndHeldBackOnALaterVisitUntilTheNextUpdate() = runTest {
        val store = MemoryDefaults()
        val clock = Clock()
        val sent = Sent()
        val subject = ParcelFeedbackSubject.Parcel(UUID.randomUUID())
        val model = visit(page(subject), sent, store, clock)
        assertEquals(ParcelFeedbackQuestion.Found, model.standing)
        assertEquals(ParcelFeedbackModel.Moment.Ask, model.moment)

        model.right()

        assertEquals("The thanks do not wait for the service", listOf(ParcelFeedbackModel.Moment.Right), sent.moments)
        assertEquals(listOf(ParcelFeedbackAnswer.Right), sent.requests.map { it.answer })
        assertEquals(ParcelFeedbackRequestAsked.Page, sent.requests.first().asked)
        assertEquals(ParcelFeedbackRequestApp.Ios, sent.requests.first().app)
        assertEquals(NativePushLocale.Fr, sent.requests.first().locale)
        assertEquals(listOf("parcel-feedback-right success"), sent.counted)
        assertEquals(ParcelFeedbackModel.Moment.Right, model.moment)
        assertEquals("On this visit the thanks stay to be read", ParcelFeedbackQuestion.Found, model.standing)
        assertNull(model.word)

        // The next visit to the same update holds the question back, and counts so once.
        clock.now += 2 * 3_600.0
        val counted = Sent()
        val later = visit(page(subject), counted, store, clock)
        assertEquals(ParcelFeedbackQuestion.Found, later.standing)
        assertEquals(ParcelFeedbackModel.Moment.Held, later.moment)
        assertNull(later.moment.thanksKey)
        assertEquals(listOf("parcel-feedback-held"), counted.counted)
        clock.now += 30 * 86_400.0
        assertEquals("Days later too", ParcelFeedbackModel.Moment.Held, visit(page(subject), Sent(), store, clock).moment)

        // Nothing else of the page changes it, nor counts it again.
        later.show(page(subject).copy(carrier = "Swiss Post", untroubled = true), through = counted.client)
        assertEquals(ParcelFeedbackModel.Moment.Held, later.moment)
        assertEquals(listOf("parcel-feedback-held"), counted.counted)

        // A new scan while the page is open brings the question back.
        later.show(page(subject, update = "4:2026-10-03T09:30:00Z|in_transit|"), through = counted.client)
        assertEquals(ParcelFeedbackModel.Moment.Ask, later.moment)
        // As it does on a later visit.
        val next = Sent()
        assertEquals(ParcelFeedbackModel.Moment.Ask, visit(page(subject, update = "4:2026-10-03T09:30:00Z|in_transit|"), next, store, clock).moment)
        assertEquals("Nothing held back, nothing counted", emptyList<String>(), next.counted)
    }

    @Test
    fun aNewStageOrDayBringsTheQuestionBackButADayDroppedDoesNot() = runTest {
        val store = MemoryDefaults()
        val clock = Clock()
        val subject = ParcelFeedbackSubject.Parcel(UUID.randomUUID())
        val named = "3:2026-10-02T08:00:00Z|in_transit|2026-10-05"
        visit(page(subject, update = named), Sent(), store, clock).right()

        val sent = Sent()
        val model = visit(page(subject, update = named), sent, store, clock)
        assertEquals(ParcelFeedbackModel.Moment.Held, model.moment)

        // A check drops the day once it has passed: no update, but what the page shows has changed, and counts again.
        model.show(page(subject, update = "3:2026-10-02T08:00:00Z|in_transit|"), through = sent.client)
        assertEquals(ParcelFeedbackModel.Moment.Held, model.moment)
        assertEquals(listOf("parcel-feedback-held", "parcel-feedback-held"), sent.counted)
        // The carrier names the same day again.
        model.show(page(subject, update = named), through = sent.client)
        assertEquals(ParcelFeedbackModel.Moment.Held, model.moment)

        // Another day.
        model.show(page(subject, update = "3:2026-10-02T08:00:00Z|in_transit|2026-10-06"), through = sent.client)
        assertEquals(ParcelFeedbackModel.Moment.Ask, model.moment)
        // Another stage of the same scan.
        assertEquals(
            ParcelFeedbackModel.Moment.Ask,
            visit(page(subject, update = "3:2026-10-02T08:00:00Z|out_for_delivery|2026-10-05"), Sent(), store, clock).moment,
        )
    }

    @Test
    fun reportingAProblemOpensTheQuestionHeldBackAtWhatIsOff() = runTest {
        val store = MemoryDefaults()
        val clock = Clock()
        val days = ReviewPrompt(store, version = appVersion)
        days.used(at = clock.now.minusSeconds(2 * 86_400))
        days.used(at = clock.now.minusSeconds(86_400))
        val subject = ParcelFeedbackSubject.Parcel(UUID.randomUUID())
        visit(page(subject), Sent(), store, clock).right()
        clock.now += 86_400.0
        val sent = Sent()
        val model = visit(page(subject), sent, store, clock)
        assertEquals(ParcelFeedbackModel.Moment.Held, model.moment)
        assertTrue(ReviewPrompt(store, version = appVersion).isDue(at = clock.now, calm = true))

        model.notQuite()
        assertEquals("Only reported, it opens", ParcelFeedbackModel.Moment.Held, model.moment)
        model.reopen()

        assertEquals(ParcelFeedbackModel.Moment.Reasons, model.moment)
        assertEquals(listOf("parcel-feedback-held", "parcel-feedback-reopen"), sent.counted)
        assertFalse("Something is off: no rating today", ReviewPrompt(store, version = appVersion).isDue(at = clock.now, calm = true))
        assertTrue(sent.requests.isEmpty())
        model.reopen()
        assertEquals("Opened once", listOf("parcel-feedback-held", "parcel-feedback-reopen"), sent.counted)
        assertEquals("Nothing answered yet", ParcelFeedbackModel.Moment.Held, visit(page(subject), Sent(), store, clock).moment)

        // A reason given in place is an answer too: the next visit holds the question back.
        model.pick(ParcelFeedbackReason.Steps)
        assertEquals(ParcelFeedbackModel.Moment.Sent, model.moment)
        assertEquals(listOf(ParcelFeedbackAnswer.Wrong), sent.requests.map { it.answer })
        assertEquals(ParcelFeedbackModel.Moment.Held, visit(page(subject), Sent(), store, clock).moment)
    }

    @Test
    fun everyAnswerTheServiceTookHoldsTheQuestionBack() = runTest {
        val store = MemoryDefaults()
        val clock = Clock()
        fun held(subject: ParcelFeedbackSubject) = assertEquals(ParcelFeedbackModel.Moment.Held, visit(page(subject), Sent(), store, clock).moment)

        // A note in the sheet, after a reason given in place.
        val noted = ParcelFeedbackSubject.Parcel(UUID.randomUUID())
        visit(page(noted), Sent(), store, clock).run {
            notQuite()
            pick(ParcelFeedbackReason.Other)
            addNote()
            assertTrue(sendWords(setOf(ParcelFeedbackReason.Other), note = "The box was empty"))
        }
        held(noted)

        // "No" on the way back.
        val back = ParcelFeedbackSubject.Link(linkId)
        visit(page(back), Sent(), store, clock).run {
            wrongOnReturn()
            assertTrue(sendWords(emptySet(), note = "Their site says it was returned"))
        }
        held(back)

        // The carrier named, while no carrier was found for it.
        val named = ParcelFeedbackSubject.Parcel(UUID.randomUUID())
        visit(page(named, ParcelFeedbackQuestion.Unknown, update = update), Sent(), store, clock).run {
            elsewhere()
            assertTrue(sendCarrier(name = "Example Parcels", page = ""))
        }
        held(named)

        // An answer the service refused remembers nothing.
        val refused = ParcelFeedbackSubject.Parcel(UUID.randomUUID())
        val failing = Sent().apply { fails = true }
        visit(page(refused), failing, store, clock).run {
            notQuite()
            pick(ParcelFeedbackReason.Status)
        }
        assertEquals(1, failing.requests.size)
        assertEquals(ParcelFeedbackModel.Moment.Ask, visit(page(refused), Sent(), store, clock).moment)
    }

    @Test
    fun theRowWhereNoCarrierWasFoundIsNeverHeldBack() = runTest {
        val store = MemoryDefaults()
        val clock = Clock()
        val subject = ParcelFeedbackSubject.Parcel(UUID.randomUUID())
        ParcelFeedbackMemory(store) { clock.now }.rememberAnswer(subject, update = "")

        val model = visit(page(subject, ParcelFeedbackQuestion.Unknown, update = ""), Sent(), store, clock)

        assertEquals(ParcelFeedbackModel.Moment.Ask, model.moment)
    }

    @Test
    fun anAnswerThatCouldNotBeSentIsTakenBack() = runTest {
        val store = MemoryDefaults()
        val clock = Clock()
        val sent = Sent()
        sent.fails = true
        val subject = ParcelFeedbackSubject.Parcel(UUID.randomUUID())
        val model = visit(page(subject), sent, store, clock)

        model.right()

        assertEquals(listOf(ParcelFeedbackModel.Moment.Right), sent.moments)
        assertEquals(ParcelFeedbackModel.Moment.Ask, model.moment)
        assertEquals(ParcelFeedbackModel.Word.Failed, model.word)
        assertEquals(listOf("parcel-feedback-right error"), sent.counted)
        assertEquals("Nothing was answered", ParcelFeedbackQuestion.Found, visit(page(subject), Sent(), store, clock).standing)

        model.notQuite()
        model.pick(ParcelFeedbackReason.Status)

        assertEquals(listOf(ParcelFeedbackModel.Moment.Right, ParcelFeedbackModel.Moment.Sent), sent.moments)
        assertEquals("The reasons are offered again", ParcelFeedbackModel.Moment.Reasons, model.moment)
        assertEquals(ParcelFeedbackModel.Word.Failed, model.word)
        model.addNote()
        assertNull("There is no answer to add a note to", model.words)
    }

    @Test
    fun notQuiteOffersTheReasonsAndOneTapSendsOne() = runTest {
        val store = MemoryDefaults()
        val clock = Clock()
        val sent = Sent()
        val subject = ParcelFeedbackSubject.Parcel(UUID.randomUUID())
        val model = visit(page(subject), sent, store, clock)

        model.notQuite()
        assertEquals(ParcelFeedbackModel.Moment.Reasons, model.moment)
        assertTrue("Nothing is sent before a reason is given", sent.requests.isEmpty())
        assertEquals("Nor is anything answered", ParcelFeedbackQuestion.Found, visit(page(subject), Sent(), store, clock).standing)

        model.pick(ParcelFeedbackReason.Steps)

        assertEquals(listOf(ParcelFeedbackModel.Moment.Sent), sent.moments)
        assertEquals(ParcelFeedbackModel.Moment.Sent, model.moment)
        assertEquals(listOf(ParcelFeedbackAnswer.Wrong), sent.requests.map { it.answer })
        assertEquals(listOf(ParcelFeedbackReason.Steps), sent.requests.first().reasons)
        assertNull(sent.requests.first().note)
        assertEquals(listOf("parcel-feedback-wrong success"), sent.counted)
        assertEquals(ParcelFeedbackQuestion.Found, visit(page(subject), Sent(), store, clock).standing)

        // A note follows under the same id, with the reason given still on.
        model.addNote()
        assertEquals(sent.requests.first().id, model.words?.id)
        assertEquals(setOf(ParcelFeedbackReason.Steps), model.words?.reasons)
        assertEquals(ParcelFeedbackRequestAsked.Page, model.words?.asked)

        val closed = model.sendWords(setOf(ParcelFeedbackReason.Steps, ParcelFeedbackReason.Carrier), note = " It changed hands in Lyon. ")

        assertTrue(closed)
        assertNull(model.words)
        assertEquals("The thanks stay, with nothing more to add", ParcelFeedbackModel.Moment.Noted, model.moment)
        assertEquals(2, sent.requests.size)
        assertEquals(sent.requests[0].id, sent.requests[1].id)
        assertEquals(listOf(ParcelFeedbackReason.Steps, ParcelFeedbackReason.Carrier), sent.requests[1].reasons)
        assertEquals("It changed hands in Lyon.", sent.requests[1].note)
        assertEquals(ParcelFeedbackRequestAsked.Page, sent.requests[1].asked)
        assertEquals("The note is the same answer", listOf("parcel-feedback-wrong success"), sent.counted)
    }

    @Test
    fun aNoteThatCouldNotBeSentKeepsItsSheetOpen() = runTest {
        val store = MemoryDefaults()
        val sent = Sent()
        val model = visit(page(ParcelFeedbackSubject.Parcel(UUID.randomUUID())), sent, store, Clock())
        model.notQuite()
        model.pick(ParcelFeedbackReason.Other)
        model.addNote()
        sent.fails = true

        val closed = model.sendWords(setOf(ParcelFeedbackReason.Other), note = "The box was empty")

        assertFalse(closed)
        assertNotNull(model.words)
        assertEquals(ParcelFeedbackModel.Moment.Sent, model.moment)
        assertFalse(model.sending)
        assertNull("The sheet says it itself", model.word)
        assertEquals(listOf("parcel-feedback-wrong success"), sent.counted)
    }

    /**
     * On iOS an answer runs in its button's `Task`, which nothing cancels. Here it runs in the app's scope: a screen that
     * goes away while an answer is on its way, cancelling its call, leaves the answer to the service.
     */
    @OptIn(ExperimentalCoroutinesApi::class)
    @Test
    fun leavingThePageWhileAnAnswerIsOnItsWayLeavesItToTheService() = runTest {
        val app = CoroutineScope(SupervisorJob() + StandardTestDispatcher(testScheduler))
        val store = MemoryDefaults()
        val clock = Clock()
        val counted = mutableListOf<String>()
        var reply = CompletableDeferred<Unit>()
        val subject = ParcelFeedbackSubject.Parcel(UUID.randomUUID())
        val model = ParcelFeedbackModel(
            scope = app, memory = ParcelFeedbackMemory(store) { clock.now }, now = { clock.now },
            report = { name, outcome -> counted += listOfNotNull(name, outcome?.rawValue).joinToString(" ") }, review = ReviewPrompt(store, version = appVersion), app = ios,
        )
        model.show(page(subject), through = ParcelFeedbackClient { reply.await() })

        val screen = launch { model.right() }
        runCurrent()
        assertEquals(ParcelFeedbackModel.Moment.Right, model.moment)
        screen.cancel()
        runCurrent()
        reply.complete(Unit)
        advanceUntilIdle()
        assertEquals(ParcelFeedbackModel.Moment.Right, model.moment)
        assertNull("Not a failure", model.word)
        assertEquals(listOf("parcel-feedback-right success"), counted)
        assertFalse("The answer is remembered", ParcelFeedbackMemory(store) { clock.now }.asksOnReturn(subject, update = update))

        // A sheet's send too: the sheet goes with its screen, and the model is ready for the next answer.
        model.show(page(ParcelFeedbackSubject.Parcel(UUID.randomUUID())), through = ParcelFeedbackClient { reply.await() })
        model.wrongOnReturn()
        reply = CompletableDeferred()
        val sheet = launch { model.sendWords(setOf(ParcelFeedbackReason.Status), note = "Not here") }
        runCurrent()
        assertTrue(model.sending)
        sheet.cancel()
        runCurrent()
        reply.complete(Unit)
        advanceUntilIdle()
        assertFalse(model.sending)
        assertNull(model.words)
        assertEquals(ParcelFeedbackModel.Word.BackSent, model.word)
        assertEquals(listOf("parcel-feedback-right success", "parcel-feedback-wrong success"), counted)

        // A call that runs out of time is a failure, as `URLError.timedOut` is on iOS, though it throws a cancellation.
        val late = ParcelFeedbackModel(
            scope = app, memory = ParcelFeedbackMemory(store) { clock.now }, now = { clock.now },
            report = { name, outcome -> counted += listOfNotNull(name, outcome?.rawValue).joinToString(" ") }, review = ReviewPrompt(store, version = appVersion), app = ios,
        )
        late.show(page(ParcelFeedbackSubject.Parcel(UUID.randomUUID())), through = ParcelFeedbackClient { withTimeout(10.seconds) { awaitCancellation() } })
        val waiting = launch { late.right() }
        advanceTimeBy(10.seconds)
        advanceUntilIdle()
        assertTrue(waiting.isCompleted)
        assertEquals(ParcelFeedbackModel.Moment.Ask, late.moment)
        assertEquals(ParcelFeedbackModel.Word.Failed, late.word)
        assertEquals("parcel-feedback-right error", counted.last())
    }

    /** Only the send can fail an answer, as on iOS: what the app does once the service has it takes nothing back. */
    @Test
    fun analyticsThatThrowOnceTheServiceHasTheAnswerTakeNothingBack() = runTest {
        val app = CoroutineScope(SupervisorJob() + StandardTestDispatcher(testScheduler))
        val store = MemoryDefaults()
        val clock = Clock()
        val days = ReviewPrompt(store, version = appVersion)
        days.used(at = clock.now.minusSeconds(2 * 86_400))
        days.used(at = clock.now.minusSeconds(86_400))
        val sent = Sent()
        val model = ParcelFeedbackModel(
            scope = app, memory = ParcelFeedbackMemory(store) { clock.now }, now = { clock.now },
            report = { name, outcome ->
                sent.counted += listOfNotNull(name, outcome?.rawValue).joinToString(" ")
                throw IllegalStateException("analytics")
            },
            review = ReviewPrompt(store, version = appVersion), app = ios,
        )
        sent.model = model
        model.show(page(ParcelFeedbackSubject.Parcel(UUID.randomUUID())), through = sent.client)

        val thrown = runCatching { model.right() }.exceptionOrNull()

        assertEquals("analytics", thrown?.message)
        assertEquals(1, sent.requests.size)
        assertEquals(ParcelFeedbackModel.Moment.Right, model.moment)
        assertNull(model.word)
        assertEquals("Not counted as a failure too", listOf("parcel-feedback-right success"), sent.counted)
        assertTrue("Nothing went wrong today", ReviewPrompt(store, version = appVersion).isDue(at = clock.now, calm = true))
    }

    // On the way back

    @Test
    fun theWayBackFromACarriersSiteAsksOncePerScan() = runTest {
        val store = MemoryDefaults()
        val clock = Clock()
        val sent = Sent()
        val subject = ParcelFeedbackSubject.Parcel(UUID.randomUUID())
        val model = visit(page(subject), sent, store, clock)

        // Back without having left for a carrier's page.
        model.left()
        clock.now += 30.0
        model.returned()
        assertNull(model.word)

        comeBack(model, clock, from = "Swiss Post")
        assertEquals(ParcelFeedbackModel.Word.Back(site = "Swiss Post"), model.word)
        assertEquals(12.seconds, ParcelFeedbackModel.Word.Back(site = "Swiss Post").stay)

        // It leaves by itself; that counts as asked.
        model.wordLeft(ParcelFeedbackModel.Word.Failed)
        assertNotNull("Only the word that stayed its time leaves", model.word)
        model.wordLeft(ParcelFeedbackModel.Word.Back(site = "Swiss Post"))
        assertNull(model.word)
        comeBack(model, clock)
        assertNull(model.word)
        assertNull("Nor on a later visit", comeBackOnALaterVisit(subject, store, clock))
        assertEquals("Pip still asks", ParcelFeedbackQuestion.Found, model.standing)

        // A new scan is asked about once more.
        model.show(page(subject, update = "4:2026-10-03T09:30:00Z|in_transit|"), through = sent.client)
        comeBack(model, clock)
        assertEquals(ParcelFeedbackModel.Word.Back(site = "DHL"), model.word)
        assertTrue(sent.requests.isEmpty())
    }

    private fun CoroutineScope.comeBackOnALaterVisit(subject: ParcelFeedbackSubject, store: UserDefaults, clock: Clock): ParcelFeedbackModel.Word? {
        val model = visit(page(subject), Sent(), store, clock)
        comeBack(model, clock)
        return model.word
    }

    @Test
    fun theWayBackAsksNothingWhenThereIsNothingToCompare() = runTest {
        val store = MemoryDefaults()
        val clock = Clock()

        // A glance away is not a look at the carrier's page.
        val glance = visit(page(ParcelFeedbackSubject.Parcel(UUID.randomUUID())), Sent(), store, clock)
        comeBack(glance, clock, after = 1.0)
        assertNull(glance.word)
        comeBack(glance, clock)
        assertNotNull("A real visit is still asked about", glance.word)

        // Something else is said or asked over the page: the question waits for another visit.
        val busy = visit(page(ParcelFeedbackSubject.Parcel(UUID.randomUUID())), Sent(), store, clock)
        comeBack(busy, clock, busy = true)
        assertNull(busy.word)
        busy.returned()
        assertNull("The visit was spent", busy.word)
        comeBack(busy, clock)
        assertNotNull(busy.word)

        // A parcel no carrier knows has no site to compare with.
        val unknown = visit(page(ParcelFeedbackSubject.Parcel(UUID.randomUUID()), ParcelFeedbackQuestion.Unknown, update = ""), Sent(), store, clock)
        comeBack(unknown, clock)
        assertNull(unknown.word)

        // Already answered for this update, on this visit or within the day.
        val subject = ParcelFeedbackSubject.Parcel(UUID.randomUUID())
        val answered = visit(page(subject), Sent(), store, clock)
        answered.right()
        comeBack(answered, clock)
        assertNull(answered.word)
        assertNull(comeBackOnALaterVisit(subject, store, clock))

        // One of the sheets is open.
        val writing = visit(page(ParcelFeedbackSubject.Parcel(UUID.randomUUID())), Sent(), store, clock)
        writing.notQuite()
        writing.pick(ParcelFeedbackReason.Status)
        writing.addNote()
        comeBack(writing, clock)
        assertNull(writing.word)
    }

    @Test
    fun yesOnTheWayBackThanksInBothPlaces() = runTest {
        val store = MemoryDefaults()
        val clock = Clock()
        val sent = Sent()
        val model = visit(page(ParcelFeedbackSubject.Link(linkId)), sent, store, clock)
        comeBack(model, clock)

        model.right(ParcelFeedbackRequestAsked.Back)

        assertEquals(listOf(ParcelFeedbackAnswer.Right), sent.requests.map { it.answer })
        assertEquals(ParcelFeedbackRequestAsked.Back, sent.requests.first().asked)
        assertEquals(ParcelFeedbackModel.Word.BackRight, model.word)
        assertEquals(4.seconds, ParcelFeedbackModel.Word.BackRight.stay)
        assertEquals(ParcelFeedbackModel.Moment.Right, model.moment)
        assertEquals(listOf("parcel-feedback-right success"), sent.counted)
        assertNull("Not asked again on the way back", comeBackOnALaterVisit(ParcelFeedbackSubject.Link(linkId), store, clock))
        val later = visit(page(ParcelFeedbackSubject.Link(linkId)), Sent(), store, clock)
        assertEquals(ParcelFeedbackQuestion.Found, later.standing)
        assertEquals("Pip waits for the next update", ParcelFeedbackModel.Moment.Held, later.moment)
    }

    @Test
    fun noOnTheWayBackOpensTheSheetWithNothingChosen() = runTest {
        val store = MemoryDefaults()
        val clock = Clock()
        val sent = Sent()
        val subject = ParcelFeedbackSubject.Parcel(UUID.randomUUID())
        val model = visit(page(subject), sent, store, clock)
        comeBack(model, clock)

        model.wrongOnReturn()

        assertNull(model.word)
        assertEquals(emptySet<ParcelFeedbackReason>(), model.words?.reasons)
        assertEquals(ParcelFeedbackRequestAsked.Back, model.words?.asked)
        assertTrue(sent.requests.isEmpty())

        // Closed without a word: Pip's question stands as it stood.
        model.words = null
        assertEquals(ParcelFeedbackModel.Moment.Ask, model.moment)
        assertEquals(ParcelFeedbackQuestion.Found, visit(page(subject), Sent(), store, clock).standing)

        model.wrongOnReturn()
        val id = model.words?.id
        val closed = model.sendWords(emptySet(), note = "Their site says it was returned")

        assertTrue(closed)
        assertEquals(1, sent.requests.size)
        assertEquals(id, sent.requests.first().id)
        assertEquals(ParcelFeedbackAnswer.Wrong, sent.requests.first().answer)
        assertNull(sent.requests.first().reasons)
        assertEquals("Their site says it was returned", sent.requests.first().note)
        assertEquals(ParcelFeedbackRequestAsked.Back, sent.requests.first().asked)
        assertEquals(ParcelFeedbackModel.Word.BackSent, model.word)
        assertEquals("Pip thanks too, with nothing to add", ParcelFeedbackModel.Moment.Noted, model.moment)
        assertEquals(listOf("parcel-feedback-wrong success"), sent.counted)
    }

    // A parcel no carrier knows

    @Test
    fun notYetIsAnAnswerThatSendsNothing() = runTest {
        val store = MemoryDefaults()
        val clock = Clock()
        val sent = Sent()
        val subject = ParcelFeedbackSubject.Parcel(UUID.randomUUID())
        val model = visit(page(subject, ParcelFeedbackQuestion.Unknown, update = ""), sent, store, clock)
        assertEquals(ParcelFeedbackQuestion.Unknown, model.standing)

        model.notYet()

        assertEquals(ParcelFeedbackModel.Moment.Early, model.moment)
        assertTrue(sent.requests.isEmpty())
        assertTrue(sent.counted.isEmpty())
        // Tomorrow the carrier's site may show it: the row asks again on the next visit.
        val later = visit(page(subject, ParcelFeedbackQuestion.Unknown, update = ""), Sent(), store, clock)
        assertEquals(ParcelFeedbackQuestion.Unknown, later.standing)
        assertEquals(ParcelFeedbackModel.Moment.Ask, later.moment)
    }

    @Test
    fun namingTheCarrierSendsItAndThanks() = runTest {
        val store = MemoryDefaults()
        val clock = Clock()
        val sent = Sent()
        val subject = ParcelFeedbackSubject.Parcel(UUID.randomUUID())
        val model = visit(page(subject, ParcelFeedbackQuestion.Unknown, update = ""), sent, store, clock)

        model.elsewhere()
        assertTrue(model.namingCarrier)
        // Closed without sending: back to the question.
        model.namingCarrier = false
        assertEquals(ParcelFeedbackModel.Moment.Ask, model.moment)
        assertEquals(ParcelFeedbackQuestion.Unknown, model.standing)
        assertTrue(sent.requests.isEmpty())

        model.elsewhere()
        sent.fails = true
        val refused = model.sendCarrier(name = "Example Parcels", page = "")
        assertFalse(refused)
        assertTrue("What was typed stays to be sent again", model.namingCarrier)
        assertEquals(ParcelFeedbackModel.Moment.Ask, model.moment)
        assertNull(model.word)

        sent.fails = false
        val closed = model.sendCarrier(name = " Example Parcels ", page = "example.com/track")

        assertTrue(closed)
        assertFalse(model.namingCarrier)
        assertEquals(ParcelFeedbackModel.Moment.Named, model.moment)
        assertEquals(ParcelFeedbackAnswer.FoundElsewhere, sent.requests.last().answer)
        assertEquals("Example Parcels", sent.requests.last().carrierName)
        assertEquals("example.com/track", sent.requests.last().trackingPage)
        assertEquals(listOf("parcel-feedback-carrier error", "parcel-feedback-carrier success"), sent.counted)
        // More may be said later: the row stands on the next visit too.
        assertEquals(ParcelFeedbackQuestion.Unknown, visit(page(subject, ParcelFeedbackQuestion.Unknown, update = ""), Sent(), store, clock).standing)
        assertEquals(
            "Once it is found, Pip asks about what he shows",
            ParcelFeedbackQuestion.Found,
            visit(page(subject, ParcelFeedbackQuestion.Found), Sent(), store, clock).standing,
        )
    }

    // The page

    @Test
    fun anotherParcelOrACarrierFoundStartsOver() = runTest {
        val store = MemoryDefaults()
        val clock = Clock()
        val sent = Sent()
        val subject = ParcelFeedbackSubject.Parcel(UUID.randomUUID())
        val model = visit(page(subject, ParcelFeedbackQuestion.Unknown, update = ""), sent, store, clock)
        model.notYet()
        assertEquals(ParcelFeedbackQuestion.Unknown, model.standing)

        // A carrier answers while the page is open: the row's word goes, and Pip asks.
        model.show(page(subject, ParcelFeedbackQuestion.Found), through = sent.client)
        assertEquals(ParcelFeedbackModel.Moment.Ask, model.moment)
        assertEquals(ParcelFeedbackQuestion.Found, model.standing)

        // A new scan leaves an answer given on this visit in place.
        model.right()
        model.show(page(subject, ParcelFeedbackQuestion.Found, update = "5:2026-10-04T07:15:00Z|delivered|"), through = sent.client)
        assertEquals(ParcelFeedbackModel.Moment.Right, model.moment)
        assertEquals(ParcelFeedbackQuestion.Found, model.standing)

        // Another parcel has its own question, and none of the first one's sheets.
        model.words = ParcelFeedbackModel.Words(id = UUID.randomUUID(), reasons = emptySet(), asked = ParcelFeedbackRequestAsked.Back)
        model.show(page(ParcelFeedbackSubject.Link(linkId)), through = sent.client)
        assertEquals(ParcelFeedbackModel.Moment.Ask, model.moment)
        assertNull(model.words)

        model.show(null, through = null)
        assertNull(model.standing)
        model.right()
        assertEquals("A page that shows no parcel sends nothing", 1, sent.requests.size)
    }

    /** Swift compares Strings by canonical equivalence: a link, scan or site written either way is the same one. */
    @Test
    fun wordsWrittenInAnotherNormalizationAreTheSame() = runTest {
        val sent = Sent()
        val clock = Clock()
        val composed = page(ParcelFeedbackSubject.Link("caf\u00E9"), update = "1:caf\u00E9")
        val model = visit(composed, sent, MemoryDefaults(), clock)
        model.notQuite()
        model.show(page(ParcelFeedbackSubject.Link("cafe\u0301"), update = "1:cafe\u0301"), through = sent.client)
        assertEquals(ParcelFeedbackModel.Moment.Reasons, model.moment)
        assertEquals(composed, model.page)
        assertEquals(composed.hashCode(), page(ParcelFeedbackSubject.Link("cafe\u0301"), update = "1:cafe\u0301").hashCode())

        comeBack(model, clock, from = "Caf\u00E9")
        assertEquals(ParcelFeedbackModel.Word.Back(site = "Caf\u00E9"), model.word)
        model.wordLeft(ParcelFeedbackModel.Word.Back(site = "Cafe\u0301"))
        assertNull(model.word)
    }

    // The service

    private val serviceConfiguration = AppConfiguration(
        mode = AppConfiguration.Mode.Api, apiBaseUrl = "https://feedback.test", supabaseUrl = "https://feedback.test",
        supabasePublishableKey = "public", googleAuthEnabled = false, appleAuthEnabled = false, emailOtpEnabled = true,
        appGroupIdentifier = "feedback.test",
    )

    /** The parcels this phone follows, `parcels` with their `keys`, reaching the service through `transport`, or none. */
    private fun CoroutineScope.deviceParcels(
        transport: HttpTransport?,
        parcels: List<DeviceParcel> = emptyList(),
        keys: Map<String, String> = emptyMap(),
    ): DeviceParcels {
        val storage = object : DeviceParcelStorage {
            override fun load() = DeviceParcelStorage.Contents(parcels, keys)

            override fun save(parcels: List<DeviceParcel>, keys: Map<String, String>, pendingForgets: Map<String, String>) {}
        }
        val verification = NativeVerification(
            NativeAttestProvider(supported = { false }, generateKey = { "" }, attest = { _, _ -> ByteArray(0) }, assert = { _, _ -> ByteArray(0) }),
            TurnstilePresenter { throw NativeVerificationFailed() }, emptyMap(), {}, language = { AppLanguage.En },
        )
        val client = transport?.let { DeviceParcelClient.api(serviceConfiguration, it, verification, region = { Locale.UK }) }
        return DeviceParcels(client, storage, PostcodeMemory(MemoryDefaults()), this, region = { Locale.UK }, language = { AppLanguage.En })
    }

    /** What an answer's send came to, as the iPhone's errors name it. */
    private suspend fun outcome(send: suspend () -> Unit): String = try {
        send()
        "sent"
    } catch (error: Exception) {
        when (error) {
            is DeliveryApiError.ParcelMissing -> "parcelMissing"
            is DeliveryApiError.Service -> "service(${error.serviceMessage})"
            is DeliveryApiError.ServiceFailed -> "serviceFailed(${error.status})"
            is DeliveryApiError.RateLimited -> "rateLimited(${error.retryAfter})"
            is DeviceLookupsSpent -> "lookupsSpent"
            else -> "other ${error::class.simpleName}"
        }
    }

    @Test
    fun anAnswerThroughALinkCarriesTheOwnerKeyOnlyWhenThisIPhoneHoldsIt() = runTest {
        var status = 204
        val transport = RecordingTransport { HttpResponse(status, body = if (status == 204) ByteArray(0) else """{"error":"Parcel unavailable"}""".toByteArray()) }
        val followed = UUID.randomUUID()
        val key = "k".repeat(43)
        val device = deviceParcels(
            transport,
            listOf(DeviceParcel(linkId = linkId, label = "", archivedAt = null, parcel = parcel().copy(id = followed), checkedAt = Instant.now().timeIntervalSinceReferenceDate)),
            mapOf(linkId to key),
        )
        val answer = ParcelFeedbackRequest.wrong(
            reasons = setOf(ParcelFeedbackReason.Status), asked = ParcelFeedbackRequestAsked.Page, language = AppLanguage.It, app = android,
        )

        device.sendFeedback(answer, id = followed)

        assertEquals(1, transport.requests.size)
        val request = transport.requests.first()
        assertEquals("POST", request.method)
        assertEquals("/api/public/parcels/$linkId/feedback", request.path)
        assertEquals(key, request.header("X-Parcel-Key"))
        assertNull(request.header("Authorization"))
        assertEquals("application/json", request.header("Content-Type"))
        val sent = Json.parseToJsonElement(request.body?.decodeToString() ?: "").jsonObject
        assertEquals(answer.id.uuidString, sent["id"]?.jsonPrimitive?.content)
        assertEquals("wrong", sent["answer"]?.jsonPrimitive?.content)
        assertEquals(listOf("status"), sent["reasons"]?.jsonArray?.map { it.jsonPrimitive.content })
        assertEquals("android", sent["app"]?.jsonPrimitive?.content)
        assertEquals("it", sent["locale"]?.jsonPrimitive?.content)
        // The bytes the iPhone sends: its keys sorted.
        assertEquals(
            """{"answer":"wrong","app":"android","asked":"page","id":"${answer.id.uuidString}","locale":"it","reasons":["status"]}""",
            request.body?.decodeToString(),
        )

        // Someone else's link: no key to send.
        val right = ParcelFeedbackRequest.right(asked = ParcelFeedbackRequestAsked.Back, language = AppLanguage.En, app = android)
        device.sendFeedback(right, linkId = "33333333333B")
        assertEquals("/api/public/parcels/33333333333B/feedback", transport.requests.last().path)
        assertNull(transport.requests.last().header("X-Parcel-Key"))
        assertEquals("""{"answer":"right","app":"android","asked":"back","id":"${right.id.uuidString}","locale":"en"}""", transport.requests.last().body?.decodeToString())

        // A parcel this phone does not follow has no link to answer through.
        assertEquals("parcelMissing", outcome { device.sendFeedback(answer, id = UUID.randomUUID()) })
        assertEquals(2, transport.requests.size)

        // A link that is gone is a failure like any other.
        for (gone in listOf(404, 410)) {
            status = gone
            assertEquals("serviceFailed($gone)", outcome { device.sendFeedback(answer, linkId = linkId) })
        }
    }

    /**
     * An answer through a link that the service refuses fails as the link's other requests do (`failure`): only its
     * 204 is taken for sent. A build without a server has no client, and sends nothing.
     */
    @Test
    fun anAnswerTheServiceRefusesFailsAsTheLinksOtherRequestsDo() = runTest {
        var answer = jsonResponse(204)
        val transport = RecordingTransport { answer }
        val device = deviceParcels(transport)
        val right = ParcelFeedbackRequest.right(asked = ParcelFeedbackRequestAsked.Page, language = AppLanguage.En, app = android)
        val cases = listOf(
            jsonResponse(204) to "sent",
            jsonResponse(200, """{"ok":true}""") to "serviceFailed(200)",
            jsonResponse(400, """{"error":"Invalid feedback"}""") to "service(Invalid feedback)",
            jsonResponse(400) to "serviceFailed(400)",
            jsonResponse(429, headers = mapOf("Retry-After" to "30")) to "rateLimited(30.0)",
            jsonResponse(429) to "rateLimited(60.0)",
            jsonResponse(429, """{"scope":"daily"}""") to "lookupsSpent",
            jsonResponse(500) to "serviceFailed(500)",
        )
        for ((given, expected) in cases) {
            answer = given
            assertEquals(expected, outcome { device.sendFeedback(right, linkId = linkId) })
        }
        assertEquals(cases.size, transport.requests.size)

        val offline = deviceParcels(transport = null)
        assertEquals("serviceFailed(503)", outcome { offline.sendFeedback(right, linkId = linkId) })
        assertEquals(cases.size, transport.requests.size)
    }

    @Test
    fun theStoreSendsThroughTheAccountAndNothingInABuildWithoutAServer() = runTest {
        val configuration = serviceConfiguration
        val user = AuthUser(id = UUID.randomUUID(), email = "test@example.com", isAnonymous = false)
        val signedIn = JsonEncoder.deliveryTracker.encode(
            AuthSession.serializer(),
            AuthSession(
                accessToken = "access", tokenType = "bearer", expiresIn = 3600, expiresAt = Instant.now().epochSecond + 3600,
                refreshToken = "refresh", user = user,
            ),
        ).decodeToString()
        val parcel = parcel()
        val requests = mutableListOf<HttpRequest>()
        val transport = RecordingTransport { request ->
            val asked = request.path ?: ""
            if (asked == "/auth/v1/verify") return@RecordingTransport jsonResponse(200, signedIn)
            requests += request
            if (asked.endsWith("/feedback")) jsonResponse(204) else jsonResponse(404, """{"error":"Package not found"}""")
        }
        val session = testSessionStore(configuration, backgroundScope, transport = transport)
        val store = testParcelStore(configuration, session, transport, backgroundScope)
        store.setDeliveryLiveActivitiesEnabled(false)
        session.verifyCode(email = "test@example.com", code = "123456")
        val answer = ParcelFeedbackRequest.right(asked = ParcelFeedbackRequestAsked.Page, language = AppLanguage.En, app = android)
        val bytes = """{"answer":"right","app":"android","asked":"page","id":"${answer.id.uuidString}","locale":"en"}"""

        store.feedbackClient(parcel).send(answer)

        val sent = requests.last { it.path?.endsWith("/feedback") == true }
        assertEquals("POST", sent.method)
        assertEquals("/api/packages/${parcel.id.uuidString}/feedback", sent.path)
        assertEquals("Bearer access", sent.header("Authorization"))
        assertEquals("application/json", sent.header("Content-Type"))
        val json = Json.parseToJsonElement(sent.body?.decodeToString() ?: "").jsonObject
        assertEquals(answer.id.uuidString, json["id"]?.jsonPrimitive?.content)
        assertEquals("right", json["answer"]?.jsonPrimitive?.content)
        assertEquals(bytes, sent.body?.decodeToString())

        // A link's parcel is answered for through the link, signed in or not.
        store.feedbackClient(linkId).send(answer)
        assertEquals("/api/public/parcels/$linkId/feedback", requests.last().path)
        assertNull(requests.last().header("Authorization"))
        assertNull(requests.last().header("X-Parcel-Key"))
        assertEquals(bytes, requests.last().body?.decodeToString())

        // The demo's parcels are made up: their answers go nowhere, and succeed.
        val count = requests.size
        val preferences = MemoryDefaults()
        val demo = AppConfiguration(
            mode = AppConfiguration.Mode.Demo, apiBaseUrl = "https://feedback.test", supabaseUrl = null, supabasePublishableKey = "",
            googleAuthEnabled = false, appleAuthEnabled = false, emailOtpEnabled = false, appGroupIdentifier = "feedback.test",
        )
        val demoSession = testSessionStore(demo, backgroundScope, transport = transport, defaults = preferences)
        val demoStore = testParcelStore(demo, demoSession, transport, backgroundScope, preferences)
        demoStore.setDeliveryLiveActivitiesEnabled(false)
        demoSession.enterDemo()
        assertTrue(demoStore.isDemo)
        demoStore.feedbackClient(parcel).send(answer)
        // A build without a server reads no link either.
        demoStore.feedbackClient(linkId).send(answer)
        assertEquals(count, requests.size)

        // Nor do their pages ask: the demo's stories are not something to judge.
        fun page(subject: ParcelFeedbackSubject, madeUp: Boolean) =
            ParcelFeedbackModel.Page(parcel, subject = subject, showsHistory = true, madeUp = madeUp, carrier = "DHL", language = AppLanguage.En)
        assertNull(page(ParcelFeedbackSubject.Parcel(parcel.id), madeUp = demoStore.isDemo))
        assertNull(page(ParcelFeedbackSubject.Link(linkId), madeUp = !demoStore.tracksWithoutAccount))
        assertNotNull(page(ParcelFeedbackSubject.Parcel(parcel.id), madeUp = store.isDemo))
        assertNotNull(page(ParcelFeedbackSubject.Link(linkId), madeUp = !store.tracksWithoutAccount))
    }

    /** A server that keeps no answers is sent none, from the account, a guest's parcel or a link. */
    @Test
    fun aStoreOnAServerThatKeepsNoAnswersSendsNone() = runTest {
        val configuration = serviceConfiguration.copy(asksParcelFeedback = false)
        val transport = RecordingTransport { jsonResponse(204) }
        val session = testSessionStore(configuration, backgroundScope, transport = transport)
        val store = testParcelStore(configuration, session, transport, backgroundScope)
        store.setDeliveryLiveActivitiesEnabled(false)
        val answer = ParcelFeedbackRequest.right(asked = ParcelFeedbackRequestAsked.Page, language = AppLanguage.En, app = android)

        store.feedbackClient(parcel()).send(answer)
        store.feedbackClient(linkId).send(answer)

        assertEquals(emptyList<String>(), transport.requests.mapNotNull { it.path }.filter { it.endsWith("/feedback") })
    }

    /** A guest's parcel is answered for through the link this phone follows it by, with its key; the account's route goes unasked. */
    @Test
    fun aGuestsParcelIsAnsweredForThroughItsLink() = runTest {
        val parcel = parcel()
        val key = "k".repeat(43)
        val transport = RecordingTransport { jsonResponse(204) }
        val session = testSessionStore(serviceConfiguration, backgroundScope, transport = transport)
        val device = backgroundScope.deviceParcels(
            transport,
            listOf(DeviceParcel(linkId = linkId, label = "", archivedAt = null, parcel = parcel, checkedAt = Instant.now().timeIntervalSinceReferenceDate)),
            mapOf(linkId to key),
        )
        val store = testParcelStore(serviceConfiguration, session, transport, backgroundScope, device = device)
        store.setDeliveryLiveActivitiesEnabled(false)
        session.bootstrap()
        assertTrue(store.isGuest)
        val answer = ParcelFeedbackRequest.right(asked = ParcelFeedbackRequestAsked.Page, language = AppLanguage.En, app = android)

        store.feedbackClient(parcel).send(answer)

        val sent = transport.requests.single { it.path?.endsWith("/feedback") == true }
        assertEquals("POST /api/public/parcels/$linkId/feedback", "${sent.method} ${sent.path}")
        assertEquals(key, sent.header("X-Parcel-Key"))
        assertNull(sent.header("Authorization"))
        assertEquals("""{"answer":"right","app":"android","asked":"page","id":"${answer.id.uuidString}","locale":"en"}""", sent.body?.decodeToString())
    }

    @Test
    fun aMadeUpParcelIsAskedNothing() = runTest {
        val store = MemoryDefaults()
        val parcel = this@ParcelFeedbackTests.parcel()
        fun page(parcel: Parcel, madeUp: Boolean, showsHistory: Boolean = true, now: Instant = Instant.parse("2026-10-02T10:00:00Z")): ParcelFeedbackModel.Page? =
            ParcelFeedbackModel.Page(
                parcel, subject = ParcelFeedbackSubject.Parcel(parcel.id), showsHistory = showsHistory, madeUp = madeUp, carrier = "DHL",
                language = AppLanguage.De, now = now,
            )

        assertEquals(
            ParcelFeedbackModel.Page(
                ParcelFeedbackSubject.Parcel(parcel.id), ParcelFeedbackQuestion.Found, update = "1:2026-10-02T08:00:00Z|in_transit|", carrier = "DHL",
                language = AppLanguage.De, missing = ParcelFeedbackMissingStep.of(parcel, carrier = "DHL", language = AppLanguage.De),
            ),
            page(parcel, madeUp = false),
        )
        // Gone quiet for weeks, its page links the carrier's help in its note already.
        assertEquals(true, page(parcel, madeUp = false, now = Instant.parse("2026-12-13T09:00:00Z"))?.helpShown)
        assertEquals(ParcelFeedbackQuestion.Unknown, page(this@ParcelFeedbackTests.parcel(carrier = CarrierId.Unknown, stage = null), madeUp = false, showsHistory = false)?.question)
        assertEquals("||", page(this@ParcelFeedbackTests.parcel(carrier = CarrierId.Unknown, stage = null), madeUp = false, showsHistory = false)?.update)
        assertNull(page(this@ParcelFeedbackTests.parcel(archived = true), madeUp = false))

        // The demo's stories: whatever they show, nothing stands on their pages.
        assertNull(page(parcel, madeUp = true))
        assertNull(page(this@ParcelFeedbackTests.parcel(carrier = CarrierId.Unknown, stage = null), madeUp = true, showsHistory = false))
        val sent = Sent()
        val clock = Clock()
        val model = visit(this@ParcelFeedbackTests.page(ParcelFeedbackSubject.Parcel(parcel.id)), sent, store, clock)
        assertEquals(ParcelFeedbackQuestion.Found, model.standing)
        model.show(page(parcel, madeUp = true), through = sent.client)
        assertNull(model.standing)
        comeBack(model, clock)
        assertNull(model.word)
    }

    @Test
    fun aParcelTheCarrierHasNotScannedOffersNoWrongTimeOrPlace() {
        fun reasons(parcel: Parcel): List<ParcelFeedbackReason>? =
            ParcelFeedbackModel.Page(
                parcel, subject = ParcelFeedbackSubject.Parcel(parcel.id), showsHistory = true, madeUp = false, carrier = "DHL",
                language = AppLanguage.En,
            )?.reasons
        assertEquals(offeredFeedbackReasons, reasons(parcel()))
        // The only row is the app's own "Tracking added".
        assertEquals(
            listOf(
                ParcelFeedbackReason.Arrived, ParcelFeedbackReason.Status, ParcelFeedbackReason.Steps, ParcelFeedbackReason.Carrier,
                ParcelFeedbackReason.Other,
            ),
            reasons(parcel(stage = TrackingStage.Pending)),
        )
    }

    @Test
    fun answersAreCountedWhereTheyAreGiven() {
        val catalog = AnalyticsCatalog.bundled!!
        for (action in listOf("parcel-feedback-right", "parcel-feedback-wrong", "parcel-feedback-carrier")) {
            assertTrue(action, catalog.actions.contains(action))
            assertFalse("$action is counted where it happens", catalog.operations.any { it.event == action })
        }
        // A note added to an answer goes over the same route: the route itself counts nothing.
        assertNull(catalog.event(path = "/api/packages/43000000-0000-0000-0000-000000000006/feedback", method = "POST", body = null))
    }

    /** The words the question's views say (ParcelFeedbackViews.swift), in every language the app speaks. */
    @Test
    fun theViewsWordsAreInEveryLanguage() {
        val keys = offeredFeedbackReasons.map { it.labelKey } + ParcelFeedbackModel.Moment.entries.mapNotNull { it.thanksKey } +
            "feedback.report" + "feedback.reason.notReceived"
        assertEquals(6 + 6 + 2, keys.size)
        for (language in AppLanguage.entries) {
            val localizer = Localizer(language)
            for (key in keys) assertNotEquals("$key in ${language.rawValue}", key, localizer.text(key))
            for (word in listOf(ParcelFeedbackModel.Word.BackRight, ParcelFeedbackModel.Word.BackSent, ParcelFeedbackModel.Word.Failed)) {
                assertFalse("$word in ${language.rawValue}", localizer.text(word).startsWith("feedback."))
            }
            val back = localizer.text(ParcelFeedbackModel.Word.Back(site = "Swiss Post"))
            assertTrue(back, back.contains("Swiss Post") && !back.contains("{{"))
            for (said in ParcelFeedbackPageSaid.entries) {
                val step = localizer.text(ParcelFeedbackMissingStep(said, "Swiss Post", help = null))
                assertTrue("$said in ${language.rawValue}: $step", step.contains("Swiss Post") && !step.contains("{{") && !step.startsWith("feedback."))
            }
        }
    }

    /**
     * B-L10, `ParcelFeedbackPreview.parcel(in:)`: a debug build's question preview opens the parcel the launch names,
     * else the one on its way with a carrier's update and the shortest history; none without a variant.
     */
    @Test
    fun theQuestionPreviewOpensTheNamedParcelElseTheShortestHistoryOnItsWay() {
        fun longer(parcel: Parcel, events: Int): Parcel = parcel.copy(
            trackingEvents = List(events) { parcel.trackingEvents.first().copy(id = UUID.randomUUID()) },
        )
        val delivered = parcel(stage = TrackingStage.Delivered)
        val archived = parcel(archived = true)
        val waiting = parcel(stage = null)
        val three = longer(parcel(), 3)
        val two = longer(parcel(), 2)
        val alsoTwo = longer(parcel(), 2)
        val parcels = listOf(delivered, archived, waiting, three, two, alsoTwo)
        assertNull(ParcelFeedbackPreview.parcel(parcels, variant = null, named = null))
        assertEquals(two, ParcelFeedbackPreview.parcel(parcels, variant = "ask", named = null))
        assertEquals(delivered, ParcelFeedbackPreview.parcel(parcels, variant = "reasons", named = delivered.id.toString()))
        assertNull(ParcelFeedbackPreview.parcel(parcels, variant = "ask", named = UUID.randomUUID().toString()))
        assertNull(ParcelFeedbackPreview.parcel(listOf(delivered, archived, waiting), variant = "ask", named = null))
    }

    // A parcel that hasn't come

    /** A page whose reader may say the parcel hasn't come, which the page says DHL delivered. */
    private fun missingPage(subject: ParcelFeedbackSubject): ParcelFeedbackModel.Page = page(subject).copy(
        missing = ParcelFeedbackMissingStep(
            ParcelFeedbackPageSaid.Delivered, "DHL", ParcelTrackingLink(CarrierId.Dhl, "DHL", "https://example.com/help", ParcelTrackingLink.Role.Active),
        ),
    )

    @Test
    fun aReaderWhoHasNotReceivedTheParcelIsGivenTheNextStepAndMayAddANote() = runTest {
        val sent = Sent()
        val model = visit(missingPage(ParcelFeedbackSubject.Parcel(UUID.randomUUID())), sent, MemoryDefaults(), Clock())
        model.notReceived()
        assertTrue("Offered among the reasons only", sent.requests.isEmpty())

        model.notQuite()
        model.notReceived()

        assertEquals("The next step shows at once", listOf(ParcelFeedbackModel.Moment.Missing), sent.moments)
        assertEquals(ParcelFeedbackModel.Moment.Missing, model.moment)
        val answer = sent.requests.single()
        assertEquals(ParcelFeedbackAnswer.NotReceived, answer.answer)
        assertEquals(ParcelFeedbackPageSaid.Delivered, answer.pageSaid)
        assertNull(answer.reasons)
        assertNull(answer.note)
        assertEquals("delivered", Json.parseToJsonElement(body(answer)).jsonObject["pageSaid"]?.jsonPrimitive?.content)
        assertEquals(listOf("parcel-feedback-not-received success"), sent.counted)

        // A note follows under the same answer, which needs one and isn't counted twice.
        model.addNote()
        assertEquals(answer.id, model.words?.id)
        assertEquals(ParcelFeedbackPageSaid.Delivered, model.words?.pageSaid)
        assertFalse(model.sendWords(emptySet(), "  "))
        assertEquals(1, sent.requests.size)
        assertTrue(model.sendWords(emptySet(), " Nothing at reception "))
        val note = sent.requests.last()
        assertEquals(answer.id, note.id)
        assertEquals(ParcelFeedbackAnswer.NotReceived, note.answer)
        assertEquals(ParcelFeedbackPageSaid.Delivered, note.pageSaid)
        assertEquals("Nothing at reception", note.note)
        assertEquals(1, sent.counted.size)
        assertNull(model.words)
        assertEquals(ParcelFeedbackModel.Moment.MissingNoted, model.moment)
    }

    @Test
    fun aNotReceivedAnswerThatCouldNotBeSentIsTakenBack() = runTest {
        val sent = Sent().apply { fails = true }
        val model = visit(missingPage(ParcelFeedbackSubject.Parcel(UUID.randomUUID())), sent, MemoryDefaults(), Clock())
        model.notQuite()
        model.notReceived()

        assertEquals(listOf(ParcelFeedbackModel.Moment.Missing), sent.moments)
        assertEquals(ParcelFeedbackModel.Moment.Reasons, model.moment)
        assertEquals(ParcelFeedbackModel.Word.Failed, model.word)
        assertEquals(listOf("parcel-feedback-not-received error"), sent.counted)
        model.addNote()
        assertNull(model.words)

        // A page without a next step doesn't offer it.
        val plain = Sent()
        visit(page(ParcelFeedbackSubject.Parcel(UUID.randomUUID())), plain, MemoryDefaults(), Clock()).run {
            notQuite()
            notReceived()
            assertEquals(ParcelFeedbackModel.Moment.Reasons, moment)
        }
        assertTrue(plain.requests.isEmpty())
    }

    @Test
    fun theNextStepSaysWhatThePageSaysAndWhoToAsk() {
        val catalog = CarrierCatalog.shared
        fun step(parcel: Parcel) = ParcelFeedbackMissingStep.of(parcel, carrier = "Named", language = AppLanguage.Fr)

        val delivered = step(parcel(stage = TrackingStage.Delivered))
        assertEquals(ParcelFeedbackPageSaid.Delivered, delivered.pageSaid)
        assertEquals(catalog.helpLink(parcel(stage = TrackingStage.Delivered), AppLanguage.Fr), delivered.help)
        assertEquals(delivered.help?.name ?: "Named", delivered.carrier)
        assertEquals(ParcelFeedbackPageSaid.InTransit, step(parcel()).pageSaid)

        // A route its carrier writes in advance: ask the seller, as that carrier's steps aren't scans.
        val written = step(parcel().copy(writtenAheadBy = CarrierId.Gzyl))
        assertEquals(ParcelFeedbackPageSaid.WrittenAhead, written.pageSaid)
        assertEquals(catalog.info(CarrierId.Gzyl, AppLanguage.Fr).displayName, written.carrier)
        // Delivered by a scan of its own once the parcel came.
        assertEquals(ParcelFeedbackPageSaid.Delivered, step(parcel(stage = TrackingStage.Delivered).copy(writtenAheadBy = CarrierId.Gzyl)).pageSaid)
        // A delivered step written on a schedule.
        assertEquals(ParcelFeedbackPageSaid.WrittenAhead, step(parcel(carrier = CarrierId.Gzyl, stage = TrackingStage.Delivered)).pageSaid)

        // Offered where the page asks whether it is right, not on the row about an unknown carrier.
        val subject = ParcelFeedbackSubject.Parcel(UUID.randomUUID())
        fun page(parcel: Parcel) = ParcelFeedbackModel.Page(parcel, subject, showsHistory = true, madeUp = false, carrier = "DHL", language = AppLanguage.Fr)
        assertEquals(ParcelFeedbackPageSaid.InTransit, page(parcel())?.missing?.pageSaid)
        assertNull(page(parcel(carrier = CarrierId.Unknown, stage = null))?.missing)
    }

    /**
     * A parcel a scan says delivered that never came links its carrier's own page for a claim or complaint, where the
     * site serves the carriers' pages and that carrier's page cites one.
     */
    @Test
    fun aDeliveredParcelLinksItsCarriersClaimPage() {
        fun served(guidePages: Boolean): CarrierCatalog {
            val contract = Json.parseToJsonElement(SharedResources.text("CarrierCatalog.json")).jsonObject
            val pages = Json.parseToJsonElement("""{"dhl": {"page": "dhl", "statuses": ["en"], "claim": "https://claims.example/dhl"}}""")
            return CarrierCatalog(JsonObject(contract + mapOf("guidePages" to JsonPrimitive(guidePages), "carrierPages" to pages)).toString().toByteArray())
        }
        val catalog = served(guidePages = true)
        fun claim(parcel: Parcel, catalog: CarrierCatalog) =
            ParcelFeedbackMissingStep.of(parcel, carrier = "DHL", language = AppLanguage.En, catalog = catalog).claim
        val step = claim(parcel(stage = TrackingStage.Delivered), catalog)
        assertEquals("https://claims.example/dhl", step?.url)
        assertEquals(catalog.info(CarrierId.Dhl, AppLanguage.En).displayName, step?.name)
        assertNull(claim(parcel(stage = TrackingStage.InTransit), catalog))
        assertNull(claim(parcel(carrier = CarrierId.GlsDe, stage = TrackingStage.Delivered), catalog))
        assertNull(claim(parcel(stage = TrackingStage.Delivered), served(guidePages = false)))
    }

    // The carrier to contact after an answer a delivery issue may lie behind

    private val help = ParcelTrackingLink(CarrierId.Dhl, "DHL", "https://example.com/help", ParcelTrackingLink.Role.Active)

    @Test
    fun aWrongStatusOrEstimateNamesTheCarrierToContactBesideTheDetails() = runTest {
        val store = MemoryDefaults()
        val clock = Clock()
        val sent = Sent()
        val model = visit(missingPage(ParcelFeedbackSubject.Parcel(UUID.randomUUID())), sent, store, clock)
        model.notQuite()
        model.pick(ParcelFeedbackReason.Status)

        assertEquals(ParcelFeedbackModel.Moment.Sent, model.moment)
        assertEquals(help, model.contactReply)
        assertEquals(listOf("parcel-feedback-contact-reply-shown", "parcel-feedback-wrong success"), sent.counted)
        model.contacted()
        assertEquals("parcel-feedback-contact-reply", sent.counted.last())

        // The details sent, the reply and its link stay, not counted shown again.
        model.addNote()
        assertTrue(model.sendWords(setOf(ParcelFeedbackReason.Status), note = "Still at the depot"))
        assertEquals(ParcelFeedbackModel.Moment.Noted, model.moment)
        assertEquals(help, model.contactReply)
        assertEquals(1, sent.counted.count { it == "parcel-feedback-contact-reply-shown" })

        // A wrong estimate too, the web's own reason.
        val estimate = Sent()
        val other = visit(missingPage(ParcelFeedbackSubject.Parcel(UUID.randomUUID())), estimate, store, clock)
        other.notQuite()
        other.pick(ParcelFeedbackReason.Estimate)
        assertEquals(help, other.contactReply)
        assertEquals("parcel-feedback-contact-reply-shown", estimate.counted.first())
    }

    @Test
    fun otherReasonsAndACarrierWithoutAHelpPageKeepTheThanks() = runTest {
        val store = MemoryDefaults()
        val clock = Clock()
        val sent = Sent()
        val steps = visit(missingPage(ParcelFeedbackSubject.Parcel(UUID.randomUUID())), sent, store, clock)
        steps.notQuite()
        steps.pick(ParcelFeedbackReason.Steps)
        assertNull(steps.contactReply)
        steps.contacted()
        assertEquals(listOf("parcel-feedback-wrong success"), sent.counted)

        // Without a help page nothing points there, but the answer is remembered as one an issue may lie behind.
        val subject = ParcelFeedbackSubject.Parcel(UUID.randomUUID())
        val bare = Sent()
        val model = visit(page(subject), bare, store, clock)
        model.notQuite()
        model.pick(ParcelFeedbackReason.Status)
        assertNull(model.contactReply)
        assertEquals(listOf("parcel-feedback-wrong success"), bare.counted)
        assertTrue(ParcelFeedbackMemory(store) { clock.now }.contactAfter(subject, update))
        val later = visit(missingPage(subject), Sent(), store, clock)
        assertEquals(help, later.contactLine)
    }

    @Test
    fun heldBackAfterSuchAnAnswerALineInPipsPlacePointsToTheCarrierUntilTheNextUpdate() = runTest {
        val store = MemoryDefaults()
        val clock = Clock()
        val subject = ParcelFeedbackSubject.Parcel(UUID.randomUUID())
        val first = visit(missingPage(subject), Sent(), store, clock)
        first.notQuite()
        first.pick(ParcelFeedbackReason.Status)
        assertNull("Not on the visit it was given", first.contactLine)

        val sent = Sent()
        val model = visit(missingPage(subject), sent, store, clock)
        assertEquals(ParcelFeedbackModel.Moment.Held, model.moment)
        assertEquals(help, model.contactLine)
        assertNull(model.contactReply)
        assertEquals(listOf("parcel-feedback-held", "parcel-feedback-contact-line-shown"), sent.counted)
        // The same page shown again is not counted again.
        model.show(missingPage(subject), through = sent.client)
        assertEquals(2, sent.counted.size)
        model.contacted()
        assertEquals("parcel-feedback-contact-line", sent.counted.last())

        // Opened again by choice, the question takes its place.
        model.reopen()
        assertEquals(ParcelFeedbackModel.Moment.Reasons, model.moment)
        assertNull(model.contactLine)

        // The parcel's next update asks again.
        val next = visit(missingPage(subject).copy(update = "4:2026-10-03T08:00:00Z|in_transit|"), Sent(), store, clock)
        assertEquals(ParcelFeedbackModel.Moment.Ask, next.moment)
        assertNull(next.contactLine)
    }

    @Test
    fun notReceivedLeavesTheLineAndAnyOtherAnswerDropsIt() = runTest {
        val store = MemoryDefaults()
        val clock = Clock()
        val subject = ParcelFeedbackSubject.Parcel(UUID.randomUUID())
        val first = visit(missingPage(subject), Sent(), store, clock)
        first.notQuite()
        first.notReceived()
        assertNull("Its next step names the carrier already", first.contactReply)

        val second = visit(missingPage(subject), Sent(), store, clock)
        assertEquals(help, second.contactLine)
        second.reopen()
        second.pick(ParcelFeedbackReason.Steps)

        val third = visit(missingPage(subject), Sent(), store, clock)
        assertEquals(ParcelFeedbackModel.Moment.Held, third.moment)
        assertNull(third.contactLine)
        assertFalse(ParcelFeedbackMemory(store) { clock.now }.contactAfter(subject, update))
    }

    @Test
    fun noLineWhereThePageLinksTheCarriersHelpAlreadyOrHasNoHelpPage() = runTest {
        val store = MemoryDefaults()
        val clock = Clock()
        val subject = ParcelFeedbackSubject.Parcel(UUID.randomUUID())
        val first = visit(missingPage(subject), Sent(), store, clock)
        first.notQuite()
        first.pick(ParcelFeedbackReason.Status)

        val quiet = Sent()
        val stalled = visit(missingPage(subject).copy(helpShown = true), quiet, store, clock)
        assertEquals(ParcelFeedbackModel.Moment.Held, stalled.moment)
        assertNull(stalled.contactLine)
        assertEquals(listOf("parcel-feedback-held"), quiet.counted)

        val bare = Sent()
        assertNull(visit(page(subject), bare, store, clock).contactLine)
        assertEquals(listOf("parcel-feedback-held"), bare.counted)
    }

    @Test
    fun theContactFlagIsReadBackOnlyWithItsAnswer() {
        val store = MemoryDefaults()
        val subject = ParcelFeedbackSubject.Parcel(UUID.randomUUID())
        val memory = ParcelFeedbackMemory(store)
        memory.rememberAnswer(subject, update, contact = true)
        assertTrue(memory.contactAfter(subject, update))
        assertFalse(memory.contactAfter(subject, "4:2026-10-03T08:00:00Z|in_transit|"))
        memory.rememberAnswer(subject, update)
        assertFalse(memory.contactAfter(subject, update))

        val key = subject.memoryKey
        store.set("{\"$key\":{\"scan\":\"$update\",\"contact\":true,\"savedAt\":1}}".toByteArray(), forKey = "sdt.parcelFeedback.v1")
        assertFalse("Not without its answer", memory.contactAfter(subject, update))
        store.set("{\"$key\":{\"answeredAt\":1,\"scan\":\"$update\",\"contact\":false,\"savedAt\":1}}".toByteArray(), forKey = "sdt.parcelFeedback.v1")
        assertFalse("Anything but true is no flag", memory.contactAfter(subject, update))
        assertTrue(memory.heldBack(subject, update))
    }
}
