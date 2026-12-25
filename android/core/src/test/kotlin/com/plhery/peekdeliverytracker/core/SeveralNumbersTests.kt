package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.CreatePackageRequestCarrierFrom
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

/** Which of several numbers Add adds, and what each is sent with (SeveralNumbersTests.swift), on fictional numbers. */
class SeveralNumbersTests {
    private val catalog = CarrierCatalog(cacheFile = null)
    private val message = "Two parcels are on their way: $UPS and $POST."

    @Test
    fun eachNumberIsPickedUntilLeftOutHeldOrAdded() {
        val numbers = catalog.severalNumbers(message, null)
        assertEquals(listOf(UPS, POST), numbers.map { it.normalized })
        val (ups, post) = numbers
        var choice = SeveralChoice()
        assertEquals(numbers, choice.picked(numbers))
        choice = choice.toggling(ups)
        assertEquals(SeveralChoice.Standing.LeftOut, choice.standing(ups))
        assertEquals(listOf(POST), choice.picked(numbers).map { it.normalized })
        choice = choice.toggling(ups)
        assertEquals(numbers, choice.picked(numbers))
        choice = choice.holding(listOf(UPS))
        assertEquals(SeveralChoice.Standing.Held, choice.standing(ups))
        choice = choice.adding(POST)
        assertEquals(SeveralChoice.Standing.Added, choice.standing(post))
        assertEquals(emptyList<NumberInText>(), choice.picked(numbers))
        // Those of a text read before don't count for this one.
        assertEquals(1, choice.adding(PLAIN).addedCount(numbers))
    }

    @Test
    fun aNumberPrintedInTwoHalvesGoesWholeOrAsItsHalves() {
        val numbers = catalog.severalNumbers("384756102938 384756102949", null)
        assertEquals(listOf("384756102938384756102949", "384756102938", "384756102949"), numbers.map { it.normalized })
        val (whole, first, second) = numbers
        assertEquals(emptyList<NumberInText>(), SeveralChoice().picked(numbers))
        val halves = SeveralChoice().toggling(first).toggling(second)
        assertEquals(listOf(first, second), halves.picked(numbers))
        assertEquals(listOf(whole), halves.toggling(whole).picked(numbers))
        assertEquals(listOf(second), halves.toggling(whole).toggling(second).picked(numbers))
        assertEquals(emptyList<NumberInText>(), halves.toggling(whole).toggling(whole).picked(numbers))
    }

    @Test
    fun oneRefusedStaysPickedAndGoesLast() {
        val numbers = catalog.severalNumbers(message, null)
        val choice = SeveralChoice().refusing(UPS)
        assertEquals(SeveralChoice.Standing.Picked, choice.standing(numbers[0]))
        assertEquals(listOf(POST, UPS), choice.picked(numbers).map { it.normalized })
        assertTrue(DeliveryApiError.Service("This is a placeholder, not a real tracking number").refusesNumber)
        for (error in listOf(
            DeliveryApiError.Service("This account has reached its parcel limit"), DeliveryApiError.Service("Parcel name must be 80 characters or fewer"),
            DeliveryApiError.AllowanceUsed(), DeliveryApiError.ServiceFailed(502), DeliveryApiError.InvalidResponse(),
        )) {
            assertFalse("$error", error.refusesNumber)
        }
    }

    @Test
    fun theOnesPeekFollowsAlreadyAreFoundByEveryNumberTheirParcelsHave() {
        val numbers = catalog.severalNumbers(message, null)
        val parcel = ParcelLogicTestFixtures.makeParcel(trackingNumber = POST)
        assertEquals(setOf(POST), SeveralChoice.followed(numbers, listOf(parcel)))
        assertEquals(emptySet<String>(), SeveralChoice.followed(numbers, emptyList()))
        assertEquals(emptySet<String>(), SeveralChoice.followed(emptyList(), listOf(parcel)))
    }

    /** `oneOfSeveral` in src/lib/severalNumbers.ts. */
    @Test
    fun aNumberNamesItsCarrierOnlyWhereItNeedsNothingMore() {
        fun number(trackingNumber: String, carrier: CarrierId, confidence: CarrierMatch.Confidence = CarrierMatch.Confidence.High) =
            NumberInText(trackingNumber, TrackingInputMatch(trackingNumber, carrier, confidence, emptyList(), null, TrackingInputMatch.Source.Text))
        // Each goes with the postcode its own link holds, ahead of one given before.
        val links = catalog.severalNumbers("https://parcel.trunkrs.nl/400000001/1234AB\nhttps://parcel.trunkrs.nl/400000002/5678CD", "NL")
        val given = listOf(GivenPostcode(CarrierId.Trunkrs, "1011 EF"))
        assertEquals(
            listOf(
                OneOfSeveral("400000001", CarrierId.Trunkrs, postcode = "1234AB", carrierFrom = CreatePackageRequestCarrierFrom.Format),
                OneOfSeveral("400000002", CarrierId.Trunkrs, postcode = "5678CD", carrierFrom = CreatePackageRequestCarrierFrom.Format),
            ),
            links.map { catalog.oneOfSeveral(it, given, "NL") },
        )
        assertEquals(
            OneOfSeveral(UPS, CarrierId.Ups, carrierFrom = CreatePackageRequestCarrierFrom.Format),
            catalog.oneOfSeveral(number(UPS, CarrierId.Ups), emptyList(), "CH"),
        )
        val gls = number("01234567890", CarrierId.GlsDe)
        for (unnamed in listOf(number(UPS, CarrierId.Ups, CarrierMatch.Confidence.Low), number(PLAIN, CarrierId.Unknown), gls)) {
            assertEquals(OneOfSeveral(unnamed.normalized), catalog.oneOfSeveral(unnamed, emptyList(), "DE"))
        }
        assertEquals(
            OneOfSeveral("01234567890", CarrierId.GlsDe, postcode = "10115", carrierFrom = CreatePackageRequestCarrierFrom.Format),
            catalog.oneOfSeveral(gls, listOf(GivenPostcode(CarrierId.GlsDe, "10115", country = "DE")), "DE"),
        )
    }

    /** Planzer's private page (src/server/carrierLink.test.ts), its number printed before or after its link; synthetic. */
    @Test
    fun aNumberPrintedBeforeItsLinkIsSentWithTheLink() {
        val planzer = "91346097000049361725"
        val link = "https://tracking.app.planzer.ch/delivery/info?deliveryNumber=$planzer&system=1&t=synthetic-token-0"
        for (text in listOf("$link\n$planzer\nUPS $UPS", "Sendungsnummer: $planzer\n$link\nUPS $UPS")) {
            val numbers = catalog.severalNumbers(text, "CH")
            assertEquals(text, listOf(planzer, UPS), numbers.map { it.normalized })
            val sent = catalog.oneOfSeveral(numbers.first(), emptyList(), "CH")
            assertEquals(text, CarrierId.Planzer, sent.carrier)
            assertTrue(text, sent.trackingUrl.orEmpty().contains("synthetic-token-0"))
        }
    }

    private companion object {
        const val UPS = "1ZDEMO202600000001"
        const val POST = "LF123436785DE"
        const val PLAIN = "00000000000001"
    }
}
