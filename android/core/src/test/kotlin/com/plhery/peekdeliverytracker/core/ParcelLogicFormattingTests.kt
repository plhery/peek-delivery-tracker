package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.ParcelLogicTestFixtures.event
import com.plhery.peekdeliverytracker.core.ParcelLogicTestFixtures.makeParcel
import com.plhery.peekdeliverytracker.core.api.CarrierData
import com.plhery.peekdeliverytracker.core.api.ImportCharges
import com.plhery.peekdeliverytracker.core.api.PublicPackage
import com.plhery.peekdeliverytracker.core.api.PublicPackageCarrierData
import com.plhery.peekdeliverytracker.core.api.SyncStatus
import com.plhery.peekdeliverytracker.core.api.TrackingEvent
import com.plhery.peekdeliverytracker.core.api.TrackingStage
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId
import java.time.format.DateTimeFormatter
import java.util.Locale
import java.util.UUID
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Test

/** ParcelLogicTests.swift: how the localizer writes a parcel's dates, estimates and charges. */
class ParcelLogicFormattingTests {
    @Test
    fun estimatesKeepOnlyTodaysHoursWhileOutForDeliveryAndHideObsoleteDates() {
        val id = UUID.randomUUID()
        val now = DateParser.date("2026-09-07T12:00:00Z")!!
        val localizer = Localizer(AppLanguage.Fr)
        for (stage in listOf(TrackingStage.Delivered, TrackingStage.Returned, TrackingStage.FailedAttempt, TrackingStage.ReadyForPickup, TrackingStage.Exception)) {
            val parcel = makeParcel(id, events = listOf(event(id, stage, "2026-09-07T10:00:00Z"))).copy(expectedDelivery = "2026-09-07")
            assertNull(localizer.parcelDeliveryEstimate(parcel, now))
        }
        var parcel = makeParcel(id, events = listOf(event(id, TrackingStage.OutForDelivery, "2026-09-07T10:00:00Z")))
        // Out for delivery says today already: a day, or the last day of a window, would only repeat or contradict it.
        for ((from, to) in listOf(null to "2026-09-07", null to "2026-09-08", null to "2026-09-08 09:00–12:00", "2026-09-06" to "2026-09-08")) {
            val shown = parcel.copy(expectedDelivery = to, carrierData = from?.let { CarrierData(expectedDeliveryFrom = it) })
            assertNull(to, localizer.parcelDeliveryEstimate(shown, now))
        }
        parcel = parcel.copy(expectedDelivery = "2026-09-07 14:00–16:00")
        assertEquals("aujourd’hui, 14:00–16:00", localizer.parcelDeliveryEstimate(parcel, now))
        parcel = parcel.copy(expectedDelivery = "2026-09-07T12:30:00Z")
        val formatter = DateTimeFormatter.ofPattern("HH:mm", Locale.ROOT).withZone(ZoneId.systemDefault())
        val time = formatter.format(DateParser.date(parcel.expectedDelivery!!)!!)
        assertEquals("aujourd’hui, $time", localizer.parcelDeliveryEstimate(parcel, now))
        parcel = parcel.copy(expectedDelivery = "2026-09-06")
        assertNull(localizer.parcelDeliveryEstimate(parcel, now))
    }

    @Test
    fun cardsGiveAWindowOfDaysThatHasBegunByItsLastDayAndThePageWhole() {
        val id = UUID.randomUUID()
        val now = DateParser.date("2026-09-07T12:00:00Z")!!
        val localizer = Localizer(AppLanguage.En)
        var parcel = makeParcel(id, events = listOf(event(id, TrackingStage.InTransit, "2026-09-07T10:00:00Z")))
            .copy(expectedDelivery = "2026-09-09", carrierData = CarrierData(expectedDeliveryFrom = "2026-09-07"))
        assertEquals("by Wed 9 Sep", localizer.parcelDeliveryEstimate(parcel, now))
        assertEquals("today – Wed 9 Sep", localizer.parcelDeliveryWindow(parcel, now))
        parcel = parcel.copy(carrierData = CarrierData(expectedDeliveryFrom = "2026-09-08"))
        assertEquals("tomorrow – Wed 9 Sep", localizer.parcelDeliveryEstimate(parcel, now))
        parcel = parcel.copy(expectedDelivery = "2026-09-06")
        assertNull(localizer.parcelDeliveryEstimate(parcel, now))
        assertNull(localizer.parcelDeliveryWindow(parcel, now))
    }

    @Test
    fun thePageSaysWhenAParcelPastItsDayWasExpectedForAWeek() {
        val id = UUID.randomUUID()
        // Noon in Zurich: the same day in any zone from UTC−11 to UTC+12.
        val now = DateParser.date("2026-11-20T11:00:00Z")!!
        val localizer = Localizer(AppLanguage.En)
        val parcel = makeParcel(id, events = listOf(event(id, TrackingStage.InTransit, "2026-11-14T10:00:00Z")))
            .copy(expectedDeliveryPassed = "2026-11-17")
        assertEquals("Was expected Tue 17 Nov", localizer.parcelPassedEstimate(parcel, now))
        assertEquals("Devait arriver le mar 17 nov", Localizer(AppLanguage.Fr).parcelPassedEstimate(parcel, now))
        // A day that hasn't passed on this phone's clock yet, as a server's clock ahead of it could serve.
        assertNull(localizer.parcelPassedEstimate(parcel.copy(expectedDeliveryPassed = "2026-11-20"), now))
        // A week at most, for a copy kept on the phone that no check updates.
        assertEquals("Was expected Fri 13 Nov", localizer.parcelPassedEstimate(parcel.copy(expectedDeliveryPassed = "2026-11-13"), now))
        assertNull(localizer.parcelPassedEstimate(parcel.copy(expectedDeliveryPassed = "2026-11-12"), now))
        // A live estimate of its own shows instead, and an archived parcel says nothing.
        assertNull(localizer.parcelPassedEstimate(parcel.copy(expectedDelivery = "2026-11-22"), now))
        assertNull(localizer.parcelPassedEstimate(parcel.copy(archivedAt = "2026-11-19T10:00:00Z"), now))
        assertNull(localizer.parcelPassedEstimate(parcel.copy(expectedDeliveryPassed = null), now))
        // A link's parcel keeps the day.
        val shared = Parcel(
            shared = PublicPackage(
                id = id, trackingNumber = parcel.trackingNumber, label = "", carrier = parcel.carrier, createdAt = parcel.createdAt,
                syncStatus = SyncStatus.Ok, carrierData = PublicPackageCarrierData(), notificationsMuted = false,
                trackingEvents = parcel.trackingEvents, expectedDeliveryPassed = "2026-11-17",
            ),
        )
        assertEquals("2026-11-17", shared.expectedDeliveryPassed)
        assertEquals("Was expected Tue 17 Nov", localizer.parcelPassedEstimate(shared, now))
    }

    /** As src/lib/parcelStatus.ts `parcelCollectBy`: until when a parcel waiting at its pickup point can be collected. */
    @Test
    fun aParcelAtItsPickupPointSaysUntilWhenItCanBeCollected() {
        // Days are counted on the phone's calendar, from one midnight to the next.
        fun on(day: String, hour: Int = 12): Instant = LocalDate.parse(day).atTime(hour, 0).atZone(ZoneId.systemDefault()).toInstant()
        val localizer = Localizer(AppLanguage.En)
        val german = Localizer(AppLanguage.De)
        val id = UUID.randomUUID()
        val waiting = makeParcel(id, events = listOf(event(id, TrackingStage.ReadyForPickup, "2026-12-21T10:00:00Z"))).copy(pickupDeadline = "2026-12-28")
        assertNull("Its carrier names no last day", localizer.parcelCollectBy(waiting.copy(pickupDeadline = null), on("2026-12-22")))
        assertEquals("collect by Mon 28 Dec", localizer.parcelCollectBy(waiting, on("2026-12-22")))
        assertEquals("collect by Mon 28 Dec", localizer.parcelCollectBy(waiting, on("2026-12-26", hour = 23)))
        assertEquals("collect by tomorrow", localizer.parcelCollectBy(waiting, on("2026-12-27", hour = 0)))
        assertEquals("last day to collect", localizer.parcelCollectBy(waiting, on("2026-12-28", hour = 0)))
        assertEquals("last day to collect", localizer.parcelCollectBy(waiting, on("2026-12-28", hour = 23)))
        assertNull("The day has passed", localizer.parcelCollectBy(waiting, on("2026-12-29", hour = 0)))
        assertEquals("bis Mo 28. Dez abholen", german.parcelCollectBy(waiting, on("2026-12-22")))
        assertEquals("bis morgen abholen", german.parcelCollectBy(waiting, on("2026-12-27")))

        // Collected, archived, or not at its pickup point, it says nothing of it.
        val collected = waiting.copy(trackingEvents = waiting.trackingEvents + event(id, TrackingStage.Delivered, "2026-12-22T09:00:00Z"))
        assertNull(localizer.parcelCollectBy(collected, on("2026-12-22")))
        assertNull(localizer.parcelCollectBy(waiting.copy(archivedAt = "2026-12-22T09:00:00Z"), on("2026-12-22")))
        val moving = waiting.copy(trackingEvents = listOf(event(id, TrackingStage.InTransit, "2026-12-21T10:00:00Z")))
        assertNull(localizer.parcelCollectBy(moving, on("2026-12-22")))

        // Through a link, on a line of its own under the pickup point's name; a gift says no more than when it arrives.
        val shared = Parcel(
            shared = PublicPackage(
                id = id, trackingNumber = waiting.trackingNumber, label = "", carrier = waiting.carrier, createdAt = waiting.createdAt,
                syncStatus = SyncStatus.Ok, carrierData = PublicPackageCarrierData(pickupPoint = "Kiosk"), notificationsMuted = false,
                trackingEvents = waiting.trackingEvents, pickupDeadline = "2026-12-28",
            ),
        )
        assertEquals("2026-12-28", shared.pickupDeadline)
        assertEquals("Kiosk · collect by Mon 28 Dec", localizer.sharedParcelDetail(shared, on("2026-12-22")))
        assertEquals("Collect by Mon 28 Dec", localizer.sharedParcelDetail(waiting, on("2026-12-22")))
        assertNull(localizer.giftDetail(shared, opened = false, now = on("2026-12-22")))
    }

    /** As src/peek/parcel/summary.ts `longWaitLine`: since when a parcel waits at its pickup point, from the scan the server names. */
    @Test
    fun aParcelLongAtItsPickupPointSaysSinceWhenItWaits() {
        val now = Instant.parse("2026-12-26T11:00:00Z")
        val localizer = Localizer(AppLanguage.En)
        val id = UUID.randomUUID()
        val arrived = event(id, TrackingStage.ReadyForPickup, "2026-10-30T11:00:00Z")
        val waiting = makeParcel(id, events = listOf(event(id, TrackingStage.InTransit, "2026-10-29T11:00:00Z"), arrived)).copy(waitingScan = arrived.id)
        assertEquals("Waiting since Fri 30 Oct. It may have gone back to the sender.", localizer.parcelLongWait(waiting, now))
        assertEquals(
            "Wartet seit Fr 30. Okt auf Abholung. Vielleicht ging das Paket schon zurück an den Absender.",
            Localizer(AppLanguage.De).parcelLongWait(waiting, now),
        )

        assertNull("The server names no scan", localizer.parcelLongWait(waiting.copy(waitingScan = null), now))
        assertNull("The scan isn't among its own", localizer.parcelLongWait(waiting.copy(waitingScan = UUID.randomUUID()), now))
        assertNull(localizer.parcelLongWait(waiting.copy(archivedAt = "2026-12-22T09:00:00Z"), now))
        val collected = waiting.copy(trackingEvents = waiting.trackingEvents + event(id, TrackingStage.Delivered, "2026-12-22T09:00:00Z"))
        assertNull(localizer.parcelLongWait(collected, now))

        // Through a link it is a line of its own: the pickup point's stays as it is.
        val shared = Parcel(
            shared = PublicPackage(
                id = id, trackingNumber = waiting.trackingNumber, label = "", carrier = waiting.carrier, createdAt = waiting.createdAt,
                syncStatus = SyncStatus.Ok, carrierData = PublicPackageCarrierData(pickupPoint = "Kiosk"), notificationsMuted = false,
                trackingEvents = waiting.trackingEvents, waitingScan = arrived.id,
            ),
        )
        assertEquals("Waiting since Fri 30 Oct. It may have gone back to the sender.", localizer.parcelLongWait(shared, now))
        assertEquals("Kiosk", localizer.sharedParcelDetail(shared, now))
    }

    @Test
    fun completionDatesUseRelativeLabelsForFinalEvents() {
        val localizer = Localizer(AppLanguage.En)
        val now = DateParser.deliveryDate("2026-09-09")!!
        val id = UUID.randomUUID()
        for (stage in listOf(TrackingStage.Delivered, TrackingStage.Returned)) {
            for ((value, expected) in listOf("2026-09-08" to "yesterday", "2026-09-09" to "today", "2026-09-10" to "tomorrow", "2026-09-12" to "Sat 12 Sep")) {
                val day = DateParser.deliveryDate(value)!!
                val late = day.atZone(ZoneId.systemDefault()).withHour(23).withMinute(55).withSecond(0).toInstant()
                val parcel = makeParcel(id, events = listOf(event(id, stage, DateParser.isoString(late))))
                assertEquals(expected, localizer.parcelCompletionDate(parcel, now))
            }
        }
        assertNull(localizer.parcelCompletionDate(makeParcel(id, events = listOf(event(id, TrackingStage.InTransit, DateParser.isoString(now)))), now))
        assertNull(localizer.parcelCompletionDate(makeParcel(id, events = listOf(event(id, TrackingStage.Delivered, "invalid"))), now))
    }

    @Test
    fun aLinksCardSaysWhenAParcelArrivesAndAGiftNoMoreThanThat() {
        val localizer = Localizer(AppLanguage.En)
        val id = UUID.randomUUID()
        val now = Instant.now()
        // LocalDate.ofInstant is API 34; the device tests run from API 31.
        val today = now.atZone(ZoneId.systemDefault()).toLocalDate().toString()

        // On its way: the estimate is a line of its own, and a gift only says when it arrives.
        var moving = makeParcel(id, events = listOf(event(id, TrackingStage.OutForDelivery, DateParser.isoString(now))))
        assertNull(localizer.sharedParcelDetail(moving))
        assertNull(localizer.giftDetail(moving, opened = false))
        moving = moving.copy(expectedDelivery = "$today 13:00–17:00")
        assertEquals("Expected today, 13:00–17:00", localizer.sharedParcelDetail(moving))
        assertEquals("Arrives today, 13:00–17:00", localizer.giftDetail(moving, opened = false))
        // Out for delivery, a card names no day; a gift's names no stage, so it says what out for delivery means.
        moving = moving.copy(expectedDelivery = today)
        assertNull(localizer.sharedParcelDetail(moving))
        assertEquals("Arrives today", localizer.giftDetail(moving, opened = false))
        // Sent out yesterday, it comes today only where the estimate says so, not where it moved to tomorrow.
        val zone = ZoneId.systemDefault()
        val yesterday = makeParcel(id, events = listOf(event(id, TrackingStage.OutForDelivery, DateParser.isoString(now.atZone(zone).minusDays(1).toInstant()))))
        assertEquals("Arrives today", localizer.giftDetail(yesterday.copy(expectedDelivery = today), opened = false))
        val tomorrow = now.atZone(zone).toLocalDate().plusDays(1).toString()
        assertNull(localizer.giftDetail(yesterday.copy(expectedDelivery = tomorrow), opened = false))

        // Arrived: the day on the usual card, the day and the time for a gift that is opened.
        val arrived = makeParcel(id, events = listOf(event(id, TrackingStage.Delivered, DateParser.isoString(now))))
        assertEquals("Today", localizer.sharedParcelDetail(arrived))
        assertEquals("Delivered today at ${localizer.clockTime(now)}", localizer.giftDetail(arrived, opened = true))
        assertNull(localizer.giftDetail(moving, opened = true))
    }

    @Test
    fun importChargesReadTheirAmountTheLowerOnlinePriceWhileItCanBePaidAndWhetherTheyArePaid() {
        val localizer = Localizer(AppLanguage.En)
        val id = UUID.randomUUID()
        fun line(charges: ImportCharges?, stage: TrackingStage = TrackingStage.InTransit): ImportChargesLine? {
            val parcel = makeParcel(id, events = listOf(event(id, stage, "2026-10-20T10:00:00Z")))
                .copy(carrierData = CarrierData(importCharges = charges))
            return localizer.importCharges(parcel)
        }
        val listed = ImportCharges(currency = "EUR", customs = 23.41, carrierFee = 11.0, carrierFeeOnline = 8.09)
        // Once the online window closes, the carrier lists the price on delivery alone.
        val closed = listed.copy(carrierFeeOnline = null, statusCode = "FINESTRA_PAGAMENTO_CHIUSA")
        val paid = listed.copy(paid = true, statusCode = "PAGATO")

        assertEquals(ImportChargesLine("€34.41 (€31.50 if paid online)", payableOnline = true), line(listed))
        assertEquals(ImportChargesLine("€34.41", payableOnline = false), line(closed))
        // Delivered unpaid: settled at the door or not at all.
        assertEquals(ImportChargesLine("€34.41", payableOnline = false), line(listed, TrackingStage.Delivered))
        assertEquals(ImportChargesLine("Paid (€34.41 on delivery, €31.50 online)", payableOnline = false), line(paid))
        assertEquals("Paid (€34.41 on delivery, €31.50 online)", line(paid, TrackingStage.Delivered)?.text)
        assertEquals("Paid (€23.41)", line(ImportCharges(currency = "EUR", customs = 23.41, paid = true))?.text)
        assertEquals("Paid", line(ImportCharges(currency = "EUR", paid = true))?.text)
        assertNull(line(ImportCharges(currency = "EUR", statusCode = "IN_ATTESA")))
        assertNull(line(null))

        localizer.language = AppLanguage.It
        assertEquals("34,41\u00A0€ (31,50\u00A0€ pagando online)", line(listed)?.text)
    }

    @Test
    fun aScanDatedByItsDayAloneShowsThatDayAndNoClockTime() {
        val localizer = Localizer(AppLanguage.En)
        val id = UUID.randomUUID()
        val today = DateParser.deliveryDate("2026-09-21")!!
        val now = today.plusSeconds(15 * 3_600L)
        // The instant only orders the scan: the start of the day in a zone two hours ahead of UTC,
        // which falls on the day before for a reader west of it.
        fun dayScan(day: String, occurredAt: String): TrackingEvent = event(id, TrackingStage.Delivered, occurredAt).copy(day = day)
        val scan = dayScan("2026-09-21", "2026-09-20T22:00:00Z")
        assertEquals(today, scan.calendarDay)
        assertEquals("today", localizer.relativeTime(of = scan, now = now))
        val arrived = makeParcel(id, events = listOf(scan))
        assertEquals("today", localizer.parcelCompletionDate(arrived, now))
        assertEquals("21.09", arrived.stampDeliveryDate)
        // A gift's card then gives the day as the card's own line does.
        assertEquals("Today", localizer.giftDetail(arrived, opened = true, now = now))
        val earlier = makeParcel(id, events = listOf(dayScan("2026-09-12", "2026-09-11T22:00:00Z")))
        assertEquals("Sat 12 Sep", localizer.giftDetail(earlier, opened = true, now = now))

        // A scan with a clock time keeps it.
        val timed = event(id, TrackingStage.InTransit, DateParser.isoString(now.minusSeconds(2 * 3_600L)))
        assertNull(timed.calendarDay)
        assertEquals("2 h ago", localizer.relativeTime(of = timed, now = now))
    }

    @Test
    fun aStatusSeenAtACheckShowsTheCheckDayAndNoClockTime() {
        val localizer = Localizer(AppLanguage.En)
        val id = UUID.randomUUID()
        val today = DateParser.deliveryDate("2026-09-21")!!
        val now = today.plusSeconds(15 * 3_600L)
        // The carrier gave no time for the status: the row's time is the check's, two hours ago.
        val seen = event(id, TrackingStage.InTransit, DateParser.isoString(now.minusSeconds(2 * 3_600L))).copy(observed = true)
        assertEquals(today, seen.calendarDay)
        assertEquals(today, seen.displayDate)
        assertFalse(seen.showsTime)
        assertEquals("today", localizer.relativeTime(of = seen, now = now))
        // An assistant gets the day alone, as of a scan its carrier dated by its day; a timed one keeps its moment.
        assertEquals("2026-09-21", seen.statedTime)
        assertEquals("2026-09-19", seen.copy(observed = null, day = "2026-09-19").statedTime)
        assertEquals(seen.occurredAt, seen.copy(observed = null).statedTime)
    }

    @Test
    fun dayKeysAndEstimatesAreStableAcrossRepeatedFormatting() {
        val localizer = Localizer(AppLanguage.En)
        val day = DateParser.deliveryDate("2026-09-12")!!
        assertEquals("2026-09-12", ParcelOrganizer.dayKey(day))
        assertNull(DateParser.date("2026-09-12"))
        assertEquals(day, DateParser.deliveryDate("2026-09-12"))
        repeat(3) {
            assertEquals("Sat 12 Sep", localizer.shortDate(day, now = day))
            assertEquals("Sat 12 Sep, 00:00", localizer.dateTime(DateParser.isoString(day), now = day))
        }
    }
}
