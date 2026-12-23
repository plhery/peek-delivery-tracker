package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.CarrierQuestionKind
import java.time.Instant
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Test

/** What the device keeps of a tap under "Do you know who delivers it?". */
class CarrierAskTests {
    private val store = MemoryDefaults()
    private var now = Instant.ofEpochSecond(1_796_000_000)
    private val counted = mutableListOf<String>()
    private val picks = CarrierPicks(store, { now }) { outcome, spot, reason -> counted += "${outcome.rawValue} ${spot.rawValue} ${reason.rawValue}" }

    @Test
    fun countsOnceWhetherTheCarrierTappedHadTheParcel() {
        picks.settle("12345678", answered = CarrierId.Packeta)
        assertEquals("Nothing was tapped", emptyList<String>(), counted)

        picks.note("1234 5678", CarrierId.Packeta, CarrierAskSpot.Second, CarrierQuestionKind.Several)
        picks.note("87654321", CarrierId.Dhl, CarrierAskSpot.Other, CarrierQuestionKind.None)
        assertFalse("Kept by its digest", store.data(CarrierPicks.key)!!.decodeToString().contains("5678"))
        picks.settle("12345678", answered = CarrierId.Packeta)
        picks.settle("12345678", answered = CarrierId.Packeta)
        assertEquals(listOf("success second several"), counted)
        picks.settle("87654321", answered = CarrierId.GlsDe)
        assertEquals(listOf("success second several", "error other none"), counted)
        assertNull(store.data(CarrierPicks.key))
    }

    @Test
    fun theLastTapCountsForAMonth() {
        picks.note("12345678", CarrierId.Packeta, CarrierAskSpot.First, CarrierQuestionKind.Guess)
        picks.note("12345678", CarrierId.Dhl, CarrierAskSpot.Third, CarrierQuestionKind.Guess)
        now = now.plusSeconds(CarrierPicks.kept.toLong() - 1)
        picks.settle("12345678", answered = CarrierId.Dhl)
        assertEquals(listOf("success third guess"), counted)

        picks.note("12345678", CarrierId.Dhl, CarrierAskSpot.First, CarrierQuestionKind.Guess)
        now = now.plusSeconds(CarrierPicks.kept.toLong())
        picks.settle("12345678", answered = CarrierId.Dhl)
        assertEquals(1, counted.size)
    }

    @Test
    fun onlyTheLatestParcelsAreKept() {
        for (parcel in 0..CarrierPicks.limit) {
            picks.note("1234567${100 + parcel}", CarrierId.Dhl, CarrierAskSpot.First, CarrierQuestionKind.Several)
            now = now.plusSeconds(1)
        }
        picks.settle("1234567100", answered = CarrierId.Dhl)
        assertEquals("The oldest went", emptyList<String>(), counted)
        picks.settle("1234567101", answered = CarrierId.Dhl)
        assertEquals(1, counted.size)
    }

    @Test
    fun whatCannotBeReadIsNothingTapped() {
        store.set("[]".toByteArray(), forKey = CarrierPicks.key)
        picks.settle("12345678", answered = CarrierId.Dhl)
        picks.note("12345678", CarrierId.Dhl, CarrierAskSpot.First, CarrierQuestionKind.Several)
        assertNotNull(store.data(CarrierPicks.key))
        picks.settle("12345678", answered = CarrierId.Dhl)
        assertEquals(listOf("success first several"), counted)
    }

    @Test
    fun aCarriersPlaceIsAmongTheThreeOffered() {
        assertEquals(listOf(CarrierAskSpot.First, CarrierAskSpot.Second, CarrierAskSpot.Third, CarrierAskSpot.Third), (0..3).map(CarrierAskSpot::place))
    }
}
