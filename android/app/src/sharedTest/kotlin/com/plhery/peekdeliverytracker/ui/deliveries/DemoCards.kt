package com.plhery.peekdeliverytracker.ui.deliveries

import android.content.Context
import androidx.compose.ui.test.IdlingResource
import androidx.compose.ui.test.junit4.ComposeTestRule
import androidx.test.core.app.ApplicationProvider
import com.plhery.peekdeliverytracker.core.AppLanguage
import com.plhery.peekdeliverytracker.core.CarrierCatalog
import com.plhery.peekdeliverytracker.core.DateParser
import com.plhery.peekdeliverytracker.core.DemoRepository
import com.plhery.peekdeliverytracker.core.Localizer
import com.plhery.peekdeliverytracker.core.ParcelRoute
import com.plhery.peekdeliverytracker.core.api.CarrierData
import com.plhery.peekdeliverytracker.core.api.CarrierDataRouting
import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.CarrierQuestion
import com.plhery.peekdeliverytracker.core.api.CarrierQuestionChoicesItem
import com.plhery.peekdeliverytracker.core.api.CarrierQuestionKind
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.PeekAi
import com.plhery.peekdeliverytracker.core.api.PeekAiSays
import com.plhery.peekdeliverytracker.core.api.PeekAiWhy
import com.plhery.peekdeliverytracker.core.api.PickupDay
import com.plhery.peekdeliverytracker.core.api.PickupHours
import com.plhery.peekdeliverytracker.core.api.PickupOpening
import com.plhery.peekdeliverytracker.core.api.SyncStatus
import com.plhery.peekdeliverytracker.core.api.TrackingStage
import com.plhery.peekdeliverytracker.core.currentStage
import com.plhery.peekdeliverytracker.core.notice
import com.plhery.peekdeliverytracker.platform.PreferencesDefaults
import com.plhery.peekdeliverytracker.ui.map.MapScenes
import com.plhery.peekdeliverytracker.ui.map.WorldAtlases
import com.plhery.peekdeliverytracker.ui.map.WorldDetails
import com.plhery.peekdeliverytracker.ui.theme.CarrierIdentities
import java.time.Duration
import java.time.Instant
import java.util.TimeZone
import java.util.UUID
import kotlinx.coroutines.runBlocking
import org.junit.rules.ExternalResource

/**
 * The moment the captures show: Thursday 29 October 2026, 11:11 in Zurich. The demo dates its scans back from now, so
 * the chocolate's round leaves at 09:11, and the other days' deliveries come in at that hour.
 */
val CAPTURED: Instant = Instant.parse("2026-10-29T10:11:00Z")

/** The demo's parcels as the captures show them, seen from Zurich at [CAPTURED]. */
object DemoCards {
    val identities: CarrierIdentities by lazy { runBlocking { CarrierIdentities.load(CarrierCatalog.shared) } }

    /** The demo's parcels in `language`, newest first. */
    fun parcels(language: AppLanguage = AppLanguage.En): List<Parcel> {
        val context = ApplicationProvider.getApplicationContext<Context>()
        val preferences = context.getSharedPreferences("cards-demo-${language.rawValue}", Context.MODE_PRIVATE)
        return DemoRepository(PreferencesDefaults(preferences), { language }, { CAPTURED }).list()
    }

    /** The demo parcel whose English name starts with `name`, in `language`. */
    fun parcel(name: String, language: AppLanguage = AppLanguage.En): Parcel {
        val number = parcels().first { it.label.startsWith(name) }.trackingNumber
        return parcels(language).first { it.trackingNumber == number }
    }

    /** The demo's first parcel whose journey has a close-up of its own, so that its opened map has both views. */
    fun withBothViews(): Parcel {
        val atlas = runBlocking { WorldAtlases.load().await() }!!
        return parcels().first { it.archivedAt == null && ParcelRoute(it, atlas, AppLanguage.En).hasNearView }
    }

    /** The archived demo parcels, the most recently archived first, as the shelf lists them. */
    fun archived(language: AppLanguage = AppLanguage.En): List<Parcel> =
        parcels(language).filter { it.archivedAt != null }.sortedByDescending { it.archivedAt }

    /** What the list's attention section says `parcel` needs. */
    fun notice(parcel: Parcel, language: AppLanguage = AppLanguage.En): String? =
        parcel.notice(CAPTURED)?.label(parcel, Localizer(language, variant = "android"), CAPTURED)

    /** Birthday gift handed over by its carrier to Swiss Post, which delivers it: its pass carries both marks. */
    fun handover(): Parcel {
        val gift = parcel("Birthday gift")
        return gift.copy(carrierData = (gift.carrierData ?: CarrierData()).copy(activeTrackingCarrier = CarrierId.SwissPost, originalCarrier = gift.carrier))
    }

    /**
     * The film rolls at their label, with Peek AI's doubt on An Post's day: parcels with only their label came after
     * the carrier's day 62 times in 100.
     */
    fun doubted(language: AppLanguage = AppLanguage.En): Parcel = parcel("35mm film rolls", language).let { rolls ->
        rolls.copy(peekAi = PeekAi(says = PeekAiSays.Later, why = PeekAiWhy.Label, sure = 0.62, carrierDay = rolls.expectedDelivery?.take(10)))
    }

    /** The demo's parcel out for delivery, whose carrier says its round goes to a shop or a locker. */
    fun toPickupPoint(language: AppLanguage = AppLanguage.En): Parcel =
        parcels(language).first { it.currentStage == TrackingStage.OutForDelivery && it.archivedAt == null }.copy(roundToPickupPoint = true)

    /** When the trainers' pickup point is open: 08:00 to 19:00 at [CAPTURED], and again the day after. */
    val pickupHours = PickupHours("Europe/Zurich", listOf("2026-10-29", "2026-10-30").map { PickupDay(it, listOf(PickupOpening("08:00", "19:00"))) })

    /** The trainers at their pickup point since 2 October, with no word from their carrier after it. */
    fun longWaiting(language: AppLanguage = AppLanguage.En): Parcel {
        val trainers = parcel("New trainers", language)
        val arrived = trainers.trackingEvents.maxBy { DateParser.date(it.occurredAt)!! }
        val earlier = Duration.between(Instant.parse("2026-10-02T09:00:00Z"), DateParser.date(arrived.occurredAt)!!)
        return trainers.copy(
            waitingScan = arrived.id,
            trackingEvents = trainers.trackingEvents.map { it.copy(occurredAt = DateParser.isoString(DateParser.date(it.occurredAt)!!.minus(earlier))) },
        )
    }

    /**
     * A parcel no carrier was found for (A-S103): its page asks who delivers it, with what `question` offers, here three
     * carriers its number fits.
     */
    fun unfound(language: AppLanguage = AppLanguage.En, question: CarrierQuestion? = threeCarriers): Parcel {
        val created = DateParser.isoString(CAPTURED.minus(Duration.ofHours(20)))
        return Parcel(
            id = UUID.fromString("00000000-0000-4000-8000-000000000103"), trackingNumber = "DEMOUNFOUND0001",
            label = if (language == AppLanguage.De) "Schreibtischlampe 💡" else "Desk lamp 💡", carrier = CarrierId.Unknown,
            createdAt = created, syncStatus = SyncStatus.Ok, notificationsMuted = false,
            carrierData = CarrierData(routing = CarrierDataRouting(carrierQuestion = question)),
        )
    }

    /** "Do you know who delivers it?" with three carriers to tap. */
    val threeCarriers = CarrierQuestion(
        CarrierQuestionKind.Several,
        listOf(CarrierId.Dpd, CarrierId.GlsDe, CarrierId.MondialRelay).map { CarrierQuestionChoicesItem(carriers = listOf(it)) },
    )

    /** The same with one clear guess, then a name several companies share. */
    val oneGuess = CarrierQuestion(
        CarrierQuestionKind.Guess,
        listOf(
            CarrierQuestionChoicesItem(carriers = listOf(CarrierId.SwissPost)),
            CarrierQuestionChoicesItem(name = "GLS", carriers = listOf(CarrierId.GlsFr, CarrierId.GlsDe)),
        ),
    )

    /** The same where no carrier's numbers look like it. */
    val noCarrier = CarrierQuestion(CarrierQuestionKind.None, emptyList())
}

/** Each test of the cards in Zurich's time, as the captures were taken, and the zone it found put back after. */
class ZurichTime : ExternalResource() {
    private var before: TimeZone? = null

    override fun before() {
        before = TimeZone.getDefault()
        TimeZone.setDefault(TimeZone.getTimeZone("Europe/Zurich"))
    }

    override fun after() {
        TimeZone.setDefault(before)
    }
}

/**
 * The maps' pictures are made on other threads, and an opened map's detail tiles read on them: the test waits until
 * each is drawn, and each tile a map asked for is in.
 */
fun ComposeTestRule.waitsForMaps() {
    runBlocking { WorldAtlases.load().await() }
    registerIdlingResource(object : IdlingResource {
        override val isIdleNow: Boolean get() = mapsAreIdle
    })
}

/** Whether no map's picture, atlas or tile is being made or is on its way to a map. */
val mapsAreIdle: Boolean get() = MapScenes.isIdle && WorldAtlases.isIdle && WorldDetails.isIdle

/**
 * The paused clock moved on `milliseconds` a frame at a time, a frame waiting only for a map's picture, atlas or tile
 * being made: it comes the frame after it was asked for, as on a phone, however fast this machine makes it. Rounded up
 * to whole frames, as `advanceTimeBy` rounds.
 */
fun ComposeTestRule.advanceWithMaps(milliseconds: Long) {
    repeat(((milliseconds + MAP_FRAME - 1) / MAP_FRAME).toInt()) {
        mainClock.advanceTimeByFrame()
        if (!mapsAreIdle) waitForIdle()
    }
}

/** The test clock's frame, in milliseconds. */
private const val MAP_FRAME = 16L
