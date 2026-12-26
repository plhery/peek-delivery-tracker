package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.ParcelLogicTestFixtures.event
import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.PickupDay
import com.plhery.peekdeliverytracker.core.api.PickupHours
import com.plhery.peekdeliverytracker.core.api.PickupOpening
import com.plhery.peekdeliverytracker.core.api.PublicPackage
import com.plhery.peekdeliverytracker.core.api.PublicPackageCarrierData
import com.plhery.peekdeliverytracker.core.api.SyncStatus
import com.plhery.peekdeliverytracker.core.api.TrackingStage
import java.time.Instant
import java.time.ZoneId
import java.util.UUID
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/** As src/lib/pickupHours.test.ts: when the pickup point is open, on its own clock. */
class PickupHoursLineTests {
    private fun day(date: String, open: String, usual: Boolean? = null) =
        PickupDay(date, open.split(" ").filter { it.isNotEmpty() }.map { PickupOpening(from = it.substringBefore('-'), to = it.substringAfter('-')) }, usual)

    private val week = listOf(day("2026-10-09", "09:00-12:00 14:00-19:00"), day("2026-10-10", "09:00-12:00"), day("2026-10-11", ""), day("2026-10-12", "09:30-19:00"))

    /** What the card says at a time in UTC, two hours behind the point's clock in Paris. */
    private fun line(
        at: String, days: List<PickupDay> = week, language: AppLanguage = AppLanguage.En, clock: ClockPreference = ClockPreference.TwentyFourHour,
        zone: String = "Europe/Paris",
    ): String? = Localizer(language, clockPreference = clock).pickupHoursLine(PickupHours(zone, days), Instant.parse(at))

    @Test
    fun itSaysUntilWhenThePointIsOpenAndTodaysHoursWhenItClosesInBetweenOrOpensLater() {
        assertEquals("Open today 09:00–12:00 and 14:00–19:00", line("2026-10-09T06:00:00Z"))
        assertEquals("Open today 09:00–12:00 and 14:00–19:00", line("2026-10-09T08:00:00Z"))
        assertEquals("Open today 14:00–19:00", line("2026-10-09T10:00:00Z"))
        assertEquals("Open today until 19:00", line("2026-10-09T12:00:00Z"))
        assertEquals("Open today until 19:00", line("2026-10-09T16:59:59Z"))
    }

    @Test
    fun itSaysWhenAClosedPointOpensNextPastTheDaysItStaysClosed() {
        assertEquals("Closed now, opens tomorrow at 09:00", line("2026-10-09T17:00:00Z"))
        assertEquals("Closed now, opens Mon 12 Oct at 09:30", line("2026-10-10T10:00:00Z"))
        assertEquals("Closed now, opens tomorrow at 09:30", line("2026-10-11T08:00:00Z"))
        assertEquals("Closed now", line("2026-10-12T17:00:00Z"))
    }

    @Test
    fun itReadsTheDayAndTheTimeOnThePointsClock() {
        assertEquals("Open today 09:00–12:00 and 14:00–19:00", line("2026-10-08T22:30:00Z"))
        assertEquals("Open today until 04:30", line("2026-10-09T08:00:00Z", listOf(day("2026-10-09", "00:00-04:30")), zone = "America/Martinique"))
        // The night the clocks go back has 25 hours, and the next day is still the next.
        val clocksBack = listOf(day("2026-10-25", ""), day("2026-10-26", "09:00-12:00"))
        assertEquals("Closed now, opens tomorrow at 09:00", line("2026-10-24T22:30:00Z", clocksBack))
    }

    @Test
    fun aHolidaysOrdinaryHoursAreTheUsualOnesNeverOpenAndNeverTheNextOpening() {
        val days = listOf(day("2026-12-31", "08:30-19:00"), day("2027-01-01", "08:30-19:00", usual = true), day("2027-01-02", "08:30-19:00"))
        assertEquals("Closed now", line("2026-12-31T18:30:00Z", days))
        assertEquals("Usual hours, may differ today: 08:30–19:00", line("2027-01-01T09:00:00Z", days))
        assertEquals("Closed now, opens tomorrow at 08:30", line("2027-01-01T18:30:00Z", days))
    }

    @Test
    fun itSaysThatAPointNeverClosesButNotOnAHoliday() {
        assertEquals("Open day and night", line("2026-10-09T08:00:00Z", listOf(day("2026-10-09", "00:00-24:00"))))
        assertNull(line("2026-10-09T08:00:00Z", listOf(day("2026-10-09", "00:00-24:00", usual = true))))
        assertEquals("Open today until 00:00", line("2026-10-09T08:00:00Z", listOf(day("2026-10-09", "06:00-24:00"))))
    }

    @Test
    fun itSaysNothingWithoutHoursOnADayTheyLeaveOutOrOfAZoneThePhoneDoesNotKnow() {
        assertNull(Localizer(AppLanguage.En).pickupHoursLine(null, Instant.parse("2026-10-09T08:00:00Z")))
        assertNull(line("2026-10-13T08:00:00Z"))
        assertNull(line("2026-10-09T08:00:00Z", zone = "Nowhere/Zone"))
        assertNull(line("2026-10-09T08:00:00Z", zone = ""))
    }

    @Test
    fun itWritesTheTimesAsTheReaderReadsThem() {
        assertEquals("Open today until 7:00 PM", line("2026-10-09T12:00:00Z", clock = ClockPreference.TwelveHour))
        assertEquals("Open today until 12:00 AM", line("2026-10-09T08:00:00Z", listOf(day("2026-10-09", "06:00-24:00")), clock = ClockPreference.TwelveHour))
        assertEquals("Ouvert aujourd’hui\u00A0: 09:00–12:00 et 14:00–19:00", line("2026-10-09T06:00:00Z", language = AppLanguage.Fr))
        assertEquals("Gerade geschlossen, öffnet morgen um 09:00", line("2026-10-09T17:00:00Z", language = AppLanguage.De))
        assertEquals("今天营业时间：09:00–12:00 和 14:00–19:00", line("2026-10-09T06:00:00Z", language = AppLanguage.Zh))
    }

    @Test
    fun aParcelReadThroughALinkKeepsItsPointsHours() {
        val id = UUID.randomUUID()
        val hours = PickupHours("Europe/Paris", week)
        val shared = Parcel(
            shared = PublicPackage(
                id = id, trackingNumber = "TESTPARCEL123789", label = "", carrier = CarrierId.Dhl, createdAt = "2026-10-08T08:00:00Z",
                pickupHours = hours, syncStatus = SyncStatus.Ok, carrierData = PublicPackageCarrierData(), notificationsMuted = false,
                trackingEvents = listOf(event(id, TrackingStage.ReadyForPickup, "2026-10-09T07:00:00Z")),
            ),
        )
        assertEquals(hours, shared.pickupHours)
    }

    @Test
    fun itCountsOnceADayByANameTheUsageDashboardKnows() {
        PickupHoursShown.reset()
        val zone = ZoneId.of("Europe/Paris")
        val first = UUID.randomUUID()
        val morning = Instant.parse("2026-10-09T07:00:00Z")
        assertTrue(PickupHoursShown.take(first, morning, zone))
        assertFalse(PickupHoursShown.take(first, morning.plusSeconds(10 * 3_600), zone))
        assertTrue(PickupHoursShown.take(first, morning.plusSeconds(86_400), zone))
        PickupHoursShown.reset()
        assertTrue(PickupHoursShown.action in AnalyticsCatalog.bundled!!.actions)
    }
}
