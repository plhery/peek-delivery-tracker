package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.ParcelLogicTestFixtures.event
import com.plhery.peekdeliverytracker.core.ParcelLogicTestFixtures.makeParcel
import com.plhery.peekdeliverytracker.core.api.CarrierData
import com.plhery.peekdeliverytracker.core.api.ImportCharges
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.ScanTemplate
import com.plhery.peekdeliverytracker.core.api.TrackingEvent
import com.plhery.peekdeliverytracker.core.api.TrackingStage
import java.time.LocalDate
import java.time.ZoneId
import java.util.UUID
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * What the parcel's page reads of a parcel (ParcelDetailView.swift): its pickup card, the carrier's words, the
 * shipment's facts, its journal's days and rows, and the name its rename alert saves.
 */
class ParcelDetailViewTests {
    private val id = UUID.randomUUID()

    private fun parcel(stage: TrackingStage, data: CarrierData?): Parcel =
        makeParcel(id, events = listOf(event(id, stage, "2026-09-07T10:00:00Z"))).copy(carrierData = data)

    @Test
    fun aParcelWaitsAtItsPickupPointOnlyWhileItIsReadyForPickupAndThePointHasAName() {
        val point = CarrierData(pickupPoint = "Example Kiosk\nSample Street 1\n0000 Testtown")
        assertEquals(PickupPoint("Example Kiosk", "Sample Street 1, 0000 Testtown"), parcel(TrackingStage.ReadyForPickup, point).waitingAt)
        assertNull(parcel(TrackingStage.InTransit, point).waitingAt)
        assertNull(parcel(TrackingStage.Delivered, point).waitingAt)
        assertNull(parcel(TrackingStage.ReadyForPickup, CarrierData(pickupPoint = " \n ")).waitingAt)
        assertNull(parcel(TrackingStage.ReadyForPickup, null).waitingAt)
    }

    @Test
    fun aNameIsSavedTrimmedAndCutTo80CharactersAsTheyAreSeen() {
        assertEquals("Desk lamp", parcelName("  Desk lamp \n"))
        assertEquals("", parcelName(" \n\t "))
        assertEquals("a".repeat(80), parcelName("a".repeat(81)))
        // A family emoji is one character of several scalars, kept whole.
        val family = "\uD83D\uDC68\u200D\uD83D\uDC69\u200D\uD83D\uDC67"
        assertEquals("a".repeat(79) + family, parcelName("a".repeat(79) + family + "b"))
        // Trimmed before it is cut: the spaces in front don't count.
        assertEquals("b".repeat(80), parcelName("   " + "b".repeat(80) + "c"))
    }

    @Test
    fun theCarriersWordsAreQuotedTrimmedAndNotAtAllWhenBlank() {
        val scan = event(id, TrackingStage.FailedAttempt, "2026-09-07T10:00:00Z")
        assertEquals("Nobody was home.", scan.copy(description = "  Nobody was home.\n").quotedWords)
        assertNull(scan.copy(description = " \n ").quotedWords)
        assertNull(scan.copy(description = "").quotedWords)
    }

    @Test
    fun weightsAreWrittenInTheAppLanguageWithUpToThreeDecimals() {
        assertEquals("1.2", foundationDecimal(1.2, 3, AppLanguage.En))
        assertEquals("2", foundationDecimal(2.0, 3, AppLanguage.En))
        assertEquals("0.346", foundationDecimal(0.3456, 3, AppLanguage.En))
        assertEquals("0.02", foundationDecimal(0.015, 2, AppLanguage.En))
        assertEquals("1,234.5", foundationDecimal(1234.5, 3, AppLanguage.En))
        assertEquals("1,2", foundationDecimal(1.2, 3, AppLanguage.De))
        assertEquals("1.234,5", foundationDecimal(1234.5, 3, AppLanguage.De))
        assertEquals("1 234,5", foundationDecimal(1234.5, 3, AppLanguage.Fr))
        assertEquals("1234,5", foundationDecimal(1234.5, 3, AppLanguage.It))
        assertEquals("12.345,5", foundationDecimal(12345.5, 3, AppLanguage.Es))
        assertEquals("1234,5", foundationDecimal(1234.5, 3, AppLanguage.Pl))
        assertEquals("-0,5", foundationDecimal(-0.5, 3, AppLanguage.Pt))
    }

    @Test
    fun theFactsComeInThePagesOrderTrimmedAndOnlyThoseTheCarrierGave() {
        val localizer = Localizer(AppLanguage.En)
        val charges = ImportCharges(currency = "EUR", customs = 23.41)
        val data = CarrierData(
            pickupPoint = " Example Kiosk\nSample Street 1 ", receiverName = "  A. Reader ", weightKg = 1.25,
            dimensionsText = " 30 × 20 × 10 cm\n", importCharges = charges,
        )
        val inTransit = parcel(TrackingStage.InTransit, data)
        assertEquals(
            listOf(
                ShipmentFact("detail.importCharges", localizer.importCharges(inTransit)!!.text),
                ShipmentFact("detail.pickupPoint", "Example Kiosk\nSample Street 1"),
                ShipmentFact("detail.recipient", "A. Reader"),
                ShipmentFact("detail.weight", "1.25 kg"),
                ShipmentFact("detail.dimensions", "30 × 20 × 10 cm"),
            ),
            localizer.shipmentFacts(inTransit),
        )
        // Once delivered, where it was picked up; while it waits there, its card says so instead.
        assertEquals(ShipmentFact("detail.collectedAt", "Example Kiosk\nSample Street 1"), localizer.shipmentFacts(parcel(TrackingStage.Delivered, data))!![1])
        assertEquals(listOf("detail.importCharges", "detail.recipient", "detail.weight", "detail.dimensions"),
            localizer.shipmentFacts(parcel(TrackingStage.ReadyForPickup, data))!!.map { it.key })
    }

    @Test
    fun aDeliveredParcelSaysWhoTookItAndWhereItWasAddressedTo() {
        val localizer = Localizer(AppLanguage.De)
        val data = CarrierData(receiverName = "A. Reader", receiverAddress = " Sample Street 1\n9999 Sampletown ", signedBy = " N. Example ")
        assertEquals(
            listOf(
                ShipmentFact("detail.receivedBy", "N. Example"),
                ShipmentFact("detail.recipient", "A. Reader"),
                ShipmentFact("detail.deliveryAddress", "Sample Street 1\n9999 Sampletown"),
            ),
            localizer.shipmentFacts(parcel(TrackingStage.Delivered, data)),
        )
        // Neither before it is delivered.
        assertEquals(listOf("detail.recipient"), localizer.shipmentFacts(parcel(TrackingStage.OutForDelivery, data))!!.map { it.key })
        // The recipient, in the reader's language, where the carrier gives no name; nobody, or a blank name, says nothing.
        assertEquals("Empfänger", localizer.receivedBy(parcel(TrackingStage.Delivered, CarrierData(signedByRecipient = true))))
        assertNull(localizer.receivedBy(parcel(TrackingStage.Delivered, CarrierData(signedBy = " "))))
        assertNull(parcel(TrackingStage.Delivered, CarrierData(receiverAddress = "\n")).deliveryAddress)
        assertNull(localizer.receivedBy(parcel(TrackingStage.Delivered, null)))
    }

    @Test
    fun aPhoneThatMeasuresInUSUnitsWeighsInPoundsAndAWeightChosenBeatsIt() {
        val weighed = parcel(TrackingStage.InTransit, CarrierData(weightKg = 1.2, dimensionsText = "40 × 30 × 20 cm"))
        fun facts(localizer: Localizer) = localizer.shipmentFacts(weighed)!!.map { it.value }
        val american = Localizer(AppLanguage.En, systemDistanceUnit = DistanceUnit.Miles, systemWeightUnit = WeightUnit.Pounds)
        assertEquals(listOf("2.6 lb", "15.7 × 11.8 × 7.9 in"), facts(american))
        // The UK writes miles but kilograms.
        assertEquals(listOf("1.2 kg", "40 × 30 × 20 cm"), facts(Localizer(AppLanguage.En, systemDistanceUnit = DistanceUnit.Miles)))
        // Distance units leave weights alone.
        american.distancePreference = DistancePreference.Kilometres
        assertEquals("2.6 lb", facts(american).first())
        american.weightPreference = WeightPreference.Kilograms
        assertEquals(WeightUnit.Kilograms, american.weightUnitFlow.value)
        assertEquals(listOf("1.2 kg", "40 × 30 × 20 cm"), facts(american))
        american.weightPreference = WeightPreference.Automatic
        american.systemWeightUnit = WeightUnit.Kilograms
        assertEquals("1.2 kg", facts(american).first())
        american.distancePreference = DistancePreference.Miles
        assertEquals("1.2 kg", facts(american).first())
        american.weightPreference = WeightPreference.Pounds
        assertEquals(listOf("2.6 lb", "15.7 × 11.8 × 7.9 in"), facts(american))
        // The page passes the unit it shows.
        assertEquals("1.2 kg", american.shipmentFacts(weighed, WeightUnit.Kilograms)!!.first().value)
    }

    @Test
    fun aWeightIsSavedByItsCodeAndCarriedOverFromTheDistanceUnitsChosenBefore() {
        assertEquals(listOf("auto", "kg", "lb"), WeightPreference.entries.map { it.code })
        for (preference in WeightPreference.entries) assertEquals(preference, WeightPreference.from(preference.code))
        assertEquals(WeightPreference.Automatic, WeightPreference.from(null))
        assertEquals(WeightPreference.Automatic, WeightPreference.from("stone"))
        assertEquals("sdt.native.weightUnit", WeightPreference.storageKey)
        assertEquals(
            listOf(WeightPreference.Automatic, WeightPreference.Kilograms, WeightPreference.Pounds),
            DistancePreference.entries.map(WeightPreference::carriedFrom),
        )
    }

    @Test
    fun kilogramsToThreeDecimalsAndPoundsToOneOrThreeUnderATenthOfAPound() {
        assertEquals(listOf("1.2 kg", "0.35 kg", "0.012 kg", "8.6 kg"), listOf(1.2, 0.35, 0.0123, 8.6).map { WeightUnit.Kilograms.format(it, AppLanguage.En) })
        assertEquals(listOf("2.6 lb", "0.8 lb", "0.044 lb", "1 lb", "19 lb", "55.1 lb"),
            listOf(1.2, 0.35, 0.02, 0.4536, 8.6, 25.0).map { WeightUnit.Pounds.format(it, AppLanguage.En) })
        assertEquals("2,6 lb", WeightUnit.Pounds.format(1.2, AppLanguage.De))
        assertEquals(listOf("1,2 кг", "1,2 кг", "1.2 kg"), listOf(AppLanguage.Ru, AppLanguage.Uk, AppLanguage.Zh).map { WeightUnit.Kilograms.format(1.2, it) })
    }

    @Test
    fun aCarriersSidesInCentimetresGoToInchesWithPoundsAndAnyOtherTextStaysAsWritten() {
        assertEquals("15.7 × 11.8 × 7.9 in", WeightUnit.Pounds.dimensions("40 × 30 × 20 cm", AppLanguage.En))
        assertEquals("15.7 × 12 in", WeightUnit.Pounds.dimensions(" 40 x 30.5 cm ", AppLanguage.En))
        assertEquals("10 × 1 × 0,2 in", WeightUnit.Pounds.dimensions("25.4 X 2.54 X 0.5 CM", AppLanguage.De))
        assertEquals("40 × 30 × 20 cm", WeightUnit.Kilograms.dimensions(" 40 × 30 × 20 cm ", AppLanguage.En))
        for (text in listOf("12 × 9 × 4 in", "40 × 30 cm × 20", "40 cm", "Large box", "40 × 30 × 20 × 10 cm")) {
            assertEquals(text, WeightUnit.Pounds.dimensions(text, AppLanguage.En))
        }
        val measured = parcel(TrackingStage.InTransit, CarrierData(dimensionsText = "30 × 20 × 10 cm"))
        val american = Localizer(AppLanguage.En, systemDistanceUnit = DistanceUnit.Miles, systemWeightUnit = WeightUnit.Pounds)
        assertEquals("11.8 × 7.9 × 3.9 in", american.shipmentFacts(measured)!!.single().value)
        assertEquals("30 × 20 × 10 cm", american.shipmentFacts(measured, WeightUnit.Kilograms)!!.single().value)
    }

    @Test
    fun aWeightThatIsNoneAndBlankValuesAreLeftOutAndNoCarrierDataListsNothing() {
        val localizer = Localizer(AppLanguage.De)
        for (weight in listOf(0.0, -1.0, Double.NaN, Double.POSITIVE_INFINITY)) {
            assertEquals(emptyList<ShipmentFact>(), localizer.shipmentFacts(parcel(TrackingStage.InTransit, CarrierData(weightKg = weight))))
        }
        assertEquals(
            listOf(ShipmentFact("detail.weight", "0,9 kg")),
            localizer.shipmentFacts(parcel(TrackingStage.InTransit, CarrierData(receiverName = " ", dimensionsText = "\n", pickupPoint = "", weightKg = 0.9))),
        )
        assertEquals(emptyList<ShipmentFact>(), localizer.shipmentFacts(parcel(TrackingStage.InTransit, CarrierData())))
        assertNull(localizer.shipmentFacts(parcel(TrackingStage.InTransit, null)))
    }

    // The journal, in whatever zone the tests run in.

    private val zone: ZoneId get() = ZoneId.systemDefault()

    /** Thursday 29 October 2026 at noon in the phone's zone. */
    private val now = LocalDate.of(2026, 10, 29).atTime(12, 0).atZone(ZoneId.systemDefault()).toInstant()

    /** `day` at `hour`:`minute` in the phone's zone, as the API writes it. */
    private fun at(day: LocalDate, hour: Int, minute: Int = 0): String = DateParser.isoString(day.atTime(hour, minute).atZone(zone).toInstant())

    private fun scan(occurredAt: String, description: String = "Update", day: String? = null, tieOrder: Int? = null): TrackingEvent =
        event(id, TrackingStage.InTransit, occurredAt).copy(description = description, day = day, tieOrder = tieOrder)

    private fun days(vararg events: TrackingEvent): List<JournalDay> =
        Localizer(AppLanguage.En).journalDays(makeParcel(id, events = events.toList()).journalEntries, now)

    @Test
    fun theJournalsDaysAreTodayYesterdayOrTheirShortDateWithTheYearWhenItIsNotThisOne() {
        val today = LocalDate.of(2026, 10, 29)
        val days = days(
            scan(at(today, 9)), scan(at(today, 0, 5)), scan(at(today.minusDays(1), 23, 55)),
            scan(at(LocalDate.of(2026, 10, 20), 10)), scan(at(LocalDate.of(2025, 12, 31), 23, 30)),
        )
        assertEquals(listOf("today", "yesterday", "Tue 20 Oct", "Wed 31 Dec 2025"), days.map { it.label })
        assertEquals(listOf(2, 1, 1, 1), days.map { it.entries.size })
        assertEquals(today.atStartOfDay(zone).toInstant(), days[0].start)
        assertEquals("Mi 31. Dez 2025", Localizer(AppLanguage.De).journalDays(days[3].entries, now).single().label)
    }

    /** The day the clocks go back in Zurich lasts 25 hours there: its first and last scans still share it. */
    @Test
    fun aDayAsLongAsTheClocksMakeItKeepsItsScans() {
        val changed = LocalDate.of(2026, 10, 25)
        val days = days(scan(at(changed.plusDays(1), 0, 30)), scan(at(changed, 23, 30)), scan(at(changed, 2, 30)), scan(at(changed, 0, 30)))
        assertEquals(listOf("Mon 26 Oct", "Sun 25 Oct"), days.map { it.label })
        assertEquals(listOf(1, 3), days.map { it.entries.size })
        assertEquals(changed.atStartOfDay(zone).toInstant(), days[1].start)
    }

    @Test
    fun aScanDatedByItsDayAloneSitsUnderThatDayEvenWhenItSortsAmongTheDayBefores() {
        val evening = scan(at(LocalDate.of(2026, 10, 26), 20))
        // West of the carrier's zone, the start of its day there is the evening before here.
        val dayOnly = scan(at(LocalDate.of(2026, 10, 26), 18), day = "2026-10-27")
        val days = days(evening, dayOnly)
        assertEquals(listOf("Tue 27 Oct", "Mon 26 Oct"), days.map { it.label })
        assertEquals(listOf(listOf(dayOnly.id), listOf(evening.id)), days.map { day -> day.entries.map { it.id } })
    }

    @Test
    fun scansWithoutAReadableDateGroupUnderWhatTheCarrierWroteAndStayLastInTheRowsOrder() {
        val first = scan("soon", tieOrder = 2)
        val second = scan("not yet", tieOrder = 1)
        val again = scan("soon", tieOrder = 0)
        val dated = scan(at(LocalDate.of(2026, 10, 20), 10))
        val days = days(first, second, again, dated)
        assertEquals(listOf("Tue 20 Oct", "soon", "not yet"), days.map { it.label })
        assertEquals(listOf(first.id, again.id), days[1].entries.map { it.id })
        assertNull(days[1].start)
    }

    @Test
    fun aRowsTimeIsTheClockTimeNoneForADayAloneAndADashForADateThatDoesNotRead() {
        val localizer = Localizer(AppLanguage.En)
        assertEquals("09:05", localizer.journalTime(scan(at(LocalDate.of(2026, 10, 20), 9, 5))))
        assertEquals("", localizer.journalTime(scan(at(LocalDate.of(2026, 10, 20), 0), day = "2026-10-20")))
        assertEquals("—", localizer.journalTime(scan("soon")))
    }

    @Test
    fun aRowSaysTheCarriersWordsElseItsStagesAndItsCopiesWordsOnceEachWhenTheyDiffer() {
        val localizer = Localizer(AppLanguage.En)
        val scan = scan(at(LocalDate.of(2026, 10, 20), 9), description = "Sorted at Zu\u0308rich")
        assertEquals(localizer.text("stage.in_transit"), localizer.journalWording(scan.copy(description = "")))
        val copies = listOf("Sorted at Z\u00fcrich", "Left the hub", "", "Left the hub", "Sorted at Zu\u0308rich").map { scan.copy(id = UUID.randomUUID(), description = it) }
        assertEquals(listOf("Left the hub", localizer.text("stage.in_transit")), localizer.relayedWordings(JournalEntry(scan, copies)))
        assertEquals(emptyList<String>(), localizer.relayedWordings(JournalEntry(scan, emptyList())))
        // The return of a parcel sent back says so, and every other scan its own stage.
        val back = scan.copy(stage = TrackingStage.Returned, description = "")
        assertEquals("Returned to sender", localizer.journalWording(back))
        assertEquals("Sent back", localizer.journalWording(back, sentBack = true))
        assertEquals("Sorted at Zu\u0308rich", localizer.journalWording(scan, sentBack = true))
        assertEquals(listOf("Sent back"), localizer.relayedWordings(JournalEntry(scan, listOf(back)), sentBack = true))
    }

    private val chinese = "\u793a\u4f8b\u5feb\u4ef6\u5df2\u5230\u8fbe\u793a\u4f8b\u4ed3\u5e93"

    /** A scan at `stage` in Chinese words the server names the language of, or in `words` in `language`. */
    private fun foreign(stage: TrackingStage, words: String = chinese, language: String? = "zh", template: ScanTemplate? = null): TrackingEvent =
        event(id, stage, at(LocalDate.of(2026, 10, 20), 9)).copy(description = words, wordingLanguage = language, template = template)

    /** What [stepsAbove] names over each of the scans of one day, in their order. */
    private fun Localizer.steps(vararg events: TrackingEvent, sentBack: Boolean = false): List<String?> =
        stepsAbove(events.toList(), sentBack).let { steps -> events.map { steps[it.id] } }

    // As src/lib/scanWording.test.ts.
    @Test
    fun aScansWordsAreForeignOnlyWhileTheyShowAsTheCarrierWroteThem() {
        val french = Localizer(AppLanguage.Fr)
        assertEquals("zh", french.foreignWording(foreign(TrackingStage.InTransit)))
        assertNull(Localizer(AppLanguage.Zh).foreignWording(foreign(TrackingStage.InTransit)))
        assertNull(Localizer(AppLanguage.PtBr).foreignWording(foreign(TrackingStage.InTransit, "Pacote na sua cidade", "pt")))
        assertNull(french.foreignWording(foreign(TrackingStage.InTransit, "Los Angeles", null)))
        assertNull(french.foreignWording(foreign(TrackingStage.InTransit, "Item has been collected", null, ScanTemplate("picked_up", "en"))))
        assertNull(french.foreignWording(foreign(TrackingStage.Pending, "Tracking added", "en")))
        assertNull(french.foreignWording(foreign(TrackingStage.InTransit, "", "en")))
        assertNull(french.foreignWording(foreign(TrackingStage.Delivered, "Delivered", "en").copy(id = Parcel.markedStepId(id))))
    }

    @Test
    fun aStepIsNamedOnceOverScansOfOneStageInAnotherLanguage() {
        val french = Localizer(AppLanguage.Fr)
        val moving = { foreign(TrackingStage.InTransit) }
        assertEquals(
            listOf("En livraison", "En transit", null, "\u00c0 la douane", "En transit"),
            french.steps(foreign(TrackingStage.OutForDelivery), moving(), moving(), foreign(TrackingStage.Customs), moving()),
        )
        assertEquals(listOf(null, null), Localizer(AppLanguage.Zh).steps(foreign(TrackingStage.OutForDelivery), moving()))
        // Said again under a line of another kind, and not under one that says it.
        val readable = foreign(TrackingStage.InTransit, "Item has been collected", null, ScanTemplate("picked_up", "en"))
        assertEquals(listOf("En transit", null, "En transit"), french.steps(moving(), readable, moving()))
        assertEquals(listOf(null, null), french.steps(foreign(TrackingStage.InTransit, "", null), moving()))
        assertEquals(listOf(null, null), french.steps(foreign(TrackingStage.InTransit, "EN TRANSIT", "es"), moving()))
        // A return is named as the page names it, and a notice in no stage has no step.
        val german = Localizer(AppLanguage.De)
        assertEquals(listOf(german.text("stage.returned")), german.steps(foreign(TrackingStage.Returned)))
        assertEquals(listOf(german.text("stage.sent_back")), german.steps(foreign(TrackingStage.Returned), sentBack = true))
        assertEquals(listOf(null), german.steps(foreign(TrackingStage.Pending)))
        assertTrue(StepNameShown.action in AnalyticsCatalog.bundled!!.actions)
    }

    @Test
    fun aLineToldOnAnotherDayThanItsScanSaysThatDay() {
        val localizer = Localizer(AppLanguage.En)
        val row = { words: String, date: LocalDate, hour: Int, day: String? -> scan(at(date, hour), description = words, day = day) }
        val held = row("Held at customs", LocalDate.of(2026, 10, 20), 9, null)
        val lines = localizer.relayedWordings(
            JournalEntry(
                held,
                listOf(
                    row("New delivery day agreed", LocalDate.of(2026, 10, 25), 11, null),
                    // The same notice told earlier too: the newest telling's day.
                    row("We need more details", LocalDate.of(2026, 10, 23), 10, null),
                    row("We need more details", LocalDate.of(2026, 10, 22), 10, null),
                    // Told at no known time, it has a day all the same.
                    row("Duties paid", LocalDate.of(2026, 10, 21), 0, "2026-10-21"),
                    // On the scan's own day the heading says it.
                    row("Papers checked", LocalDate.of(2026, 10, 20), 19, null),
                    row("Held at customs", LocalDate.of(2026, 10, 19), 9, null),
                ),
            ),
            now = now,
        )
        assertEquals(
            listOf("New delivery day agreed · Sun 25 Oct", "We need more details · Fri 23 Oct", "Duties paid · Wed 21 Oct", "Papers checked"),
            lines,
        )
    }

    /** Under a carrier's run of the very same update, since when: its first scan's time on the row's day, else its day. */
    @Test
    fun aRunOfTheSameUpdateSaysSinceWhenTheParcelSat() {
        val localizer = Localizer(AppLanguage.En)
        val newest = scan(at(LocalDate.of(2026, 10, 27), 18))
        val first = scan(at(LocalDate.of(2026, 10, 27), 9, 5))
        val run = { start: TrackingEvent, copies: List<TrackingEvent> -> JournalEntry(newest.copy(firstOfRun = start.id), copies) }
        assertEquals("Same update since 09:05", localizer.sameSince(run(first, listOf(first)), now))
        val earlier = first.copy(id = UUID.randomUUID(), occurredAt = at(LocalDate.of(2026, 10, 24), 9, 5))
        assertEquals("Same update since Sat 24 Oct", localizer.sameSince(run(earlier, listOf(earlier, first)), now))
        // A first scan dated by its day alone gives its day, and nothing when that is the row's own, which heads it.
        val dayAlone = first.copy(id = UUID.randomUUID(), day = "2026-10-26")
        assertEquals("Same update since Mon 26 Oct", localizer.sameSince(run(dayAlone, listOf(dayAlone)), now))
        val sameDay = first.copy(id = UUID.randomUUID(), day = "2026-10-27")
        assertNull(localizer.sameSince(run(sameDay, listOf(sameDay)), now))
        // No line without a run, or when its first scan isn't among the row's copies.
        assertNull(localizer.sameSince(JournalEntry(newest, listOf(first)), now))
        assertNull(localizer.sameSince(run(earlier, listOf(first)), now))
        assertEquals("Gleiches Update seit Sa 24. Okt", Localizer(AppLanguage.De).sameSince(run(earlier, listOf(earlier)), now))
    }

    @Test
    fun aScansLocationIsTrimmedAndNoneWhenBlank() {
        val scan = scan(at(LocalDate.of(2026, 10, 20), 9))
        assertEquals("Härkingen", scan.copy(location = " Härkingen\n").journalLocation)
        assertNull(scan.copy(location = " \n ").journalLocation)
        assertNull(scan.copy(location = null).journalLocation)
    }
}
