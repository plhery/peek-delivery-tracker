package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.ParcelLogicTestFixtures.makeParcel
import com.plhery.peekdeliverytracker.core.api.CarrierData
import com.plhery.peekdeliverytracker.core.api.CarrierDataRouting
import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.CarrierPhoneDigitsRefused
import com.plhery.peekdeliverytracker.core.api.DeliveryAddress
import com.plhery.peekdeliverytracker.core.api.NumberRefusalRequest
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.PostcodeCountry
import com.plhery.peekdeliverytracker.core.api.ProviderInputNeeded
import com.plhery.peekdeliverytracker.core.api.ProviderInputNeededField
import com.plhery.peekdeliverytracker.core.api.SyncStatus
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/** The change-carrier sheet's arithmetic (ParcelDetailView.swift's `ChangeCarrierView`), on synthetic numbers. */
class CarrierChangeTests {
    private val catalog = CarrierCatalog(cacheFile = null)
    private val localizer = Localizer(AppLanguage.En)

    private fun parcel(
        carrier: CarrierId,
        number: String = "TESTPARCEL123",
        trackingUrl: String? = null,
        postcode: String? = null,
        data: CarrierData? = null,
        createdAt: String = "2026-08-01T10:00:00Z",
    ): Parcel = makeParcel(trackingNumber = number).copy(
        carrier = carrier, trackingUrl = trackingUrl, dpdPostcode = postcode, carrierData = data, createdAt = createdAt,
    )

    private fun start(parcel: Parcel, initial: CarrierId? = null, region: String? = "FR") =
        CarrierChange.start(parcel, initial, catalog, region)

    @Test
    fun phoneDigitsStartFromTheParcelOnItsOwnCarrierAndClearForAnother() {
        val saved = parcel(CarrierId.JAndTMx, number = "JMX000000000001").copy(phoneDigits = "0472")
        val own = start(saved)
        assertEquals(CarrierId.JAndTMx, own.chosenCarrier)
        assertEquals("0472", own.phoneDigits)
        assertFalse(own.changed)
        assertEquals("0472", own.sentPhoneDigits)
        // New digits change the parcel; emptying the field sends none, which clears them.
        val typed = own.copy(phoneDigits = " 04 73")
        assertTrue(typed.changed)
        assertTrue(typed.canSave)
        assertEquals("0473", typed.sentPhoneDigits)
        val emptied = own.copy(phoneDigits = "")
        assertTrue(emptied.changed)
        assertTrue(emptied.canSave)
        assertNull(emptied.sentPhoneDigits)
        // Three digits can't be the last four.
        assertFalse(own.copy(phoneDigits = "047").canSave)

        val other = own.choosing(CarrierId.JAndTCn)
        assertEquals("", other.phoneDigits)
        assertNull(other.sentPhoneDigits)
        assertEquals("0472", other.choosing(CarrierId.JAndTMx).phoneDigits)
        // A carrier without the field sends none, whatever was typed.
        assertNull(start(saved, CarrierId.Dhl).copy(phoneDigits = "0472").sentPhoneDigits)
        // A parcel followed without an account has no digits on the phone: its field starts empty.
        assertEquals("", start(saved.copy(phoneDigits = null)).phoneDigits)
    }

    @Test
    fun theFooterExplainsThePhoneDigitsForTheCarrierThatAsks() {
        val change = start(parcel(CarrierId.JAndTMx, number = "JMX000000000001"))
        assertEquals(localizer.text("add.requirement.phoneDigitsHelp", mapOf("carrier" to "J&T Express Mexico")), change.requirementsHelp(localizer))
        assertNull(start(parcel(CarrierId.Ups, number = "1Z999AA10123456784")).requirementsHelp(localizer))
    }

    @Test
    fun anUnfiledParcelOnItsOwnCarrierStartsOnAutomaticDetectionButForAnAmazonNumber() {
        for (carrier in listOf(CarrierId.Unknown, CarrierId.InternationalPost)) {
            val change = start(parcel(carrier))
            assertNull(change.chosenCarrier)
            assertTrue(change.automatic)
            // Filed under none already, automatic detection keeps it there.
            assertEquals(carrier, change.automaticCarrier)
            assertEquals(carrier, change.selectedCarrier)
            assertEquals("Detect automatically", change.carrierName(localizer))
            assertEquals("Peek finds the carrier for you.", change.hint(localizer))
        }
        // An Amazon number is tracked through Amazon Shipping alone: no automatic detection.
        val amazon = start(parcel(CarrierId.Unknown, number = "FR9999999981"))
        assertEquals(CarrierId.Unknown, amazon.chosenCarrier)
        assertNull(amazon.automaticCarrier)
        assertFalse(amazon.automatic)
        // A prompt's carrier is chosen, even for an unfiled parcel.
        assertEquals(CarrierId.Dpd, start(parcel(CarrierId.Unknown), CarrierId.Dpd).chosenCarrier)
    }

    @Test
    fun aFiledParcelStartsOnItsCarrierOrThePromptsAndItsFieldsOnlyOnItsOwn() {
        val filed = parcel(CarrierId.Dpd, postcode = "8000")
        val own = start(filed)
        assertEquals(CarrierId.Dpd, own.chosenCarrier)
        assertEquals("8000", own.deliveryPostcode)
        assertFalse(own.changed)
        assertFalse(own.canSave)
        val linked = start(parcel(CarrierId.Planzer, number = "9999012345678", trackingUrl = "https://example.com/shared/1"))
        assertEquals("https://example.com/shared/1", linked.trackingUrl)
        assertFalse(linked.changed)
        assertEquals("", start(linked.parcel, CarrierId.Dpd).trackingUrl)

        val other = start(filed, CarrierId.GlsCh)
        assertEquals(CarrierId.GlsCh, other.selectedCarrier)
        assertEquals("", other.trackingUrl)
        assertEquals("", other.deliveryPostcode)
        assertTrue(other.changed)
        // GLS Switzerland needs its postcode first.
        assertFalse(other.canSave)
        assertTrue(other.copy(deliveryPostcode = "8000").canSave)
    }

    @Test
    fun automaticDetectionFilesUnderTheCarrierTheNumberNamesElseUnderNone() {
        val ups = start(parcel(CarrierId.Dpd, number = "1Z999AA10123456784")).choosing(null)
        assertEquals(CarrierId.Ups, ups.automaticCarrier)
        assertEquals(CarrierId.Ups, ups.selectedCarrier)
        assertEquals("UPS, from the number", ups.automaticDescription(localizer))
        val unknown = start(parcel(CarrierId.Dpd)).choosing(null)
        assertEquals(CarrierId.Unknown, unknown.selectedCarrier)
        assertEquals("Peek finds the carrier for you.", unknown.automaticDescription(localizer))
        assertTrue(unknown.canSave)
    }

    @Test
    fun anotherCarrierStartsItsFieldsAgainAndTheParcelsOwnGetsThemBack() {
        val filed = parcel(CarrierId.MondialRelay, number = "76434219", postcode = "75001")
        val change = start(filed).copy(chosenPostcodeCountry = "BE", deliveryPostcode = "1000")
        val dpd = change.choosing(CarrierId.Dpd)
        assertEquals("", dpd.deliveryPostcode)
        assertNull(dpd.chosenPostcodeCountry)
        val back = dpd.copy(deliveryPostcode = "8000").choosing(CarrierId.MondialRelay)
        assertEquals("75001", back.deliveryPostcode)
        // The same carrier again, chosen or detected, leaves what is typed.
        assertEquals("1000", change.choosing(CarrierId.MondialRelay).deliveryPostcode)
        assertEquals("BE", change.choosing(CarrierId.MondialRelay).chosenPostcodeCountry)
        val unfiled = start(parcel(CarrierId.Unknown)).copy(deliveryPostcode = "x")
        assertEquals("x", unfiled.choosing(CarrierId.Unknown).deliveryPostcode)
    }

    /**
     * As in Add, an empty postcode field starts from the postcodes given before: a required one is filled with the last
     * that fits, the carrier's own first, and an optional one only offers it. The parcel's own on its own carrier stays.
     */
    @Test
    fun anEmptyPostcodeFieldStartsFromThePostcodesGivenBeforeAsInAdd() {
        val given = listOf(GivenPostcode(CarrierId.Dpd, "1234 AB"), GivenPostcode(CarrierId.GlsCh, "3011"), GivenPostcode(CarrierId.Dpd, "8000"))
        val kettle = parcel(CarrierId.Dpd, postcode = "8001")
        val own = CarrierChange.start(kettle, catalog = catalog, region = "CH", given = given)
        assertEquals("8001", own.deliveryPostcode)
        assertFalse(own.changed)
        // DPD's own is optional: nothing is offered while the field holds the parcel's.
        assertNull(own.offeredPostcode(given))

        // GLS requires one: its own last, filled in, and sent.
        val gls = own.choosing(CarrierId.GlsCh, given)
        assertEquals("3011", gls.deliveryPostcode)
        assertNull(gls.offeredPostcode(given))
        assertTrue(gls.canSave)
        assertEquals("3011", gls.sentPostcode)
        // The parcel's own carrier gets the parcel's back, not one given before.
        assertEquals("8001", gls.choosing(CarrierId.Dpd, given).deliveryPostcode)
        // Emptied by the reader, it stays so; the same carrier again leaves what is typed.
        assertEquals("", gls.copy(deliveryPostcode = "").choosing(CarrierId.GlsCh, given).deliveryPostcode)
        assertEquals("8002", gls.copy(deliveryPostcode = "8002").choosing(CarrierId.GlsCh, given).deliveryPostcode)

        // DPD for another parcel: optional, so only offered, the last given that fits, and not sent.
        val relay = start(parcel(CarrierId.MondialRelay, number = "76434219")).choosing(CarrierId.Dpd, given)
        assertEquals("", relay.deliveryPostcode)
        assertEquals("1234 AB", relay.offeredPostcode(given)?.postcode)
        assertNull(relay.sentPostcode)
        assertNull(relay.copy(deliveryPostcode = "8000").offeredPostcode(given))

        // A parcel without a postcode on its own carrier, which requires one, starts filled; one that fits none, empty.
        val boots = parcel(CarrierId.GlsCh)
        val filled = CarrierChange.start(boots, catalog = catalog, region = "CH", given = given)
        assertEquals("3011", filled.deliveryPostcode)
        assertTrue(filled.canSave)
        assertEquals("", CarrierChange.start(boots, catalog = catalog, region = "CH", given = given.take(1)).deliveryPostcode)
        assertEquals("", CarrierChange.start(boots, catalog = catalog, region = "CH").deliveryPostcode)
    }

    /**
     * A postcode given to a carrier that reads it alone and takes any country's, such as DPD Switzerland or DHL Germany,
     * says nothing of its country: Mondial Relay's and PostNL's fields, which read it, neither start from it nor offer it.
     */
    @Test
    fun aPostcodeGivenToACarrierThatTakesAnyCountrysPostcodeBringsNoCountry() {
        val relay = parcel(CarrierId.Unknown, number = "76434219")
        val postnl = parcel(CarrierId.Unknown, number = "3SABCD826405193")
        for (carrier in listOf(CarrierId.Dpd, CarrierId.Dhl)) {
            val french = listOf(GivenPostcode(carrier, "75001"))
            val change = CarrierChange.start(relay, CarrierId.MondialRelay, catalog, "FR", french)
            assertEquals(carrier.rawValue, "", change.deliveryPostcode)
            assertEquals(carrier.rawValue, "FR", change.postcodeCountry)
            assertNull(carrier.rawValue, start(postnl, CarrierId.SpringGDS).offeredPostcode(french))
        }
        // A DPD parcel's own French postcode, as the store gives it, is left out when its carrier changes to Mondial Relay.
        val dpdParcel = parcel(CarrierId.Dpd, number = "76434219", postcode = "75001")
        val moved = start(dpdParcel).choosing(CarrierId.MondialRelay, GivenPostcode.candidates(listOf(dpdParcel), emptyList()))
        assertEquals("", moved.deliveryPostcode)

        // One given to DPD Germany, which takes German postcodes only, is German.
        val german = CarrierChange.start(relay, CarrierId.MondialRelay, catalog, "FR", listOf(GivenPostcode(CarrierId("dpd-de"), "10115")))
        assertEquals("10115", german.deliveryPostcode)
        assertEquals("DE", german.postcodeCountry)
        assertEquals("DE", german.sentPostcodeCountry)
        // A country recorded with it still wins.
        val recorded = CarrierChange.start(relay, CarrierId.MondialRelay, catalog, "BE", listOf(GivenPostcode(CarrierId.Dpd, "75001", "FR")))
        assertEquals("75001", recorded.deliveryPostcode)
        assertEquals("FR", recorded.postcodeCountry)
    }

    @Test
    fun thePostcodesCountryIsOfferedWhereTheFieldTakesSeveralAndShapesIt() {
        val change = start(parcel(CarrierId.Unknown, number = "76434219"), CarrierId.MondialRelay, region = "FR")
        val source = parcel(CarrierId.Unknown, number = "76434219")
        val known = CarrierChange.start(source, CarrierId.MondialRelay, catalog, "FR",
            listOf(GivenPostcode(CarrierId.MondialRelay, "1000", "BE")))
        assertEquals("1000", known.sentPostcode)
        assertEquals("BE", known.sentPostcodeCountry)
        // One given from its carrier's home, for which none is sent, goes so again.
        val home = CarrierChange.start(source, CarrierId.MondialRelay, catalog, "BE",
            listOf(GivenPostcode(CarrierId.MondialRelay, "1000", "FR")))
        assertEquals("1000", home.sentPostcode)
        assertEquals("FR", home.postcodeCountry)
        assertNull(home.sentPostcodeCountry)
        // One this phone kept without any country, before it kept the home one too, is from a country not known: it
        // fills nothing.
        assertNull(CarrierChange.start(source, CarrierId.MondialRelay, catalog, "BE", listOf(GivenPostcode(CarrierId.MondialRelay, "1000"))).sentPostcode)
        assertNotNull(change.carrierPostcodeRequirement)
        assertEquals("FR", change.initialPostcodeCountry)
        assertEquals("FR", change.offeredPostcodeCountry)
        assertFalse(change.postcodeRequirement!!.isOptional)
        // The home country's postcode goes as it always has.
        assertNull(change.copy(deliveryPostcode = "75001").sentPostcodeCountry)
        assertEquals("75001", change.copy(deliveryPostcode = " 75001 ").sentPostcode)
        assertNull(change.sentPostcode)
        assertNull(change.sentTrackingUrl)
        assertFalse(change.canSave)
        assertTrue(change.copy(deliveryPostcode = "75001").canSave)

        val belgium = change.copy(chosenPostcodeCountry = "BE", deliveryPostcode = "1000")
        assertEquals("BE", belgium.postcodeCountry)
        assertEquals(CarrierRequirement.anyPostcode, belgium.postcodeRequirement!!.pattern)
        assertEquals("BE", belgium.sentPostcodeCountry)
        // Without a postcode, no country goes.
        assertNull(belgium.copy(deliveryPostcode = "").sentPostcodeCountry)
        // A country the field doesn't take is the field's start.
        assertEquals("FR", change.copy(chosenPostcodeCountry = "ZZ").postcodeCountry)

        // DPD reads the postcode alone: no country beside it, and an optional field.
        val dpd = start(parcel(CarrierId.Unknown), CarrierId.Dpd)
        assertNull(dpd.offeredPostcodeCountry)
        assertTrue(dpd.postcodeRequirement!!.isOptional)
        assertTrue(dpd.canSave)
    }

    @Test
    fun aPostcodeSavedWithItsCountryStartsThereAndAnotherCountryIsAChange() {
        val saved = parcel(
            CarrierId.MondialRelay, number = "76434219", postcode = "1000",
            data = CarrierData(postcodeCountry = PostcodeCountry("1000", "BE")),
        )
        val change = start(saved)
        assertEquals("BE", change.initialPostcodeCountry)
        assertFalse(change.changed)
        assertTrue(change.copy(chosenPostcodeCountry = "LU").changed)
    }

    @Test
    fun theKeyboardFollowsTheFieldAndTheCountrysExample() {
        val gls = start(parcel(CarrierId.Unknown), CarrierId.GlsCh)
        assertEquals(CarrierChange.PostcodeKeys.NumberPad, gls.postcodeKeys(gls.postcodeRequirement!!))
        val dpd = start(parcel(CarrierId.Unknown), CarrierId.Dpd, region = "FR")
        assertEquals(CarrierChange.PostcodeKeys.NumbersAndPunctuation, dpd.postcodeKeys(dpd.postcodeRequirement!!))
        val british = start(parcel(CarrierId.Unknown), CarrierId.Dpd, region = "GB")
        assertEquals(CarrierChange.PostcodeKeys.AsciiCapable, british.postcodeKeys(british.postcodeRequirement!!))
        // Mondial Relay reads the country beside the field rather than the phone's.
        val relay = start(parcel(CarrierId.Unknown, number = "76434219"), CarrierId.MondialRelay, region = "GB")
            .copy(chosenPostcodeCountry = "FR")
        assertEquals(CarrierChange.PostcodeKeys.NumbersAndPunctuation, relay.postcodeKeys(relay.postcodeRequirement!!))
    }

    @Test
    fun aTrackingLinkMustBeASecureWebAddress() {
        val planzer = start(parcel(CarrierId.Unknown, number = "9999012345678"), CarrierId.Planzer)
        assertNotNull(planzer.trackingUrlRequirement)
        assertFalse(planzer.canSave)
        assertFalse(planzer.copy(trackingUrl = "http://example.com/shared/1").canSave)
        assertFalse(planzer.copy(trackingUrl = "https://").canSave)
        assertTrue(planzer.copy(trackingUrl = "  https://example.com/shared/1 ").canSave)
        assertEquals("https://example.com/shared/1", planzer.copy(trackingUrl = "  https://example.com/shared/1 ").normalizedTrackingUrl)
    }

    @Test
    fun onlyACarrierThatNeedsALinkHoldsTheChangeWithoutOne() {
        val linked = CarrierLinkFixtures.linked(catalog)
        assertEquals(false, linked[CarrierId.Planzer]?.optional)
        assertEquals(true, linked[CarrierId.PostHaste]?.optional)
        // trans-o-flex asks for its link in two fields of its own (CarrierAddressFormTests).
        for ((carrier, link) in linked.filterKeys { it != CarrierId.TransOFlex }) {
            val (number, optional) = link
            val change = start(parcel(CarrierId.Unknown, number = number), carrier)
            assertEquals(carrier.rawValue, optional, change.canSave)
            assertNull(carrier.rawValue, change.sentTrackingUrl)
            // A link that is typed must still be a secure web address.
            assertFalse(carrier.rawValue, change.copy(trackingUrl = "http://example.com/shared/1").canSave)
            assertFalse(carrier.rawValue, change.copy(trackingUrl = "example").canSave)
            assertTrue(carrier.rawValue, change.copy(trackingUrl = "https://example.com/shared/1").canSave)
            // Both kinds say where the link is, as the web does.
            assertEquals(carrier.rawValue, localizer.text("add.requirement.trackingUrlHelp"), change.requirementsHelp(localizer))
        }
    }

    @Test
    fun aProvidersPostcodeIsAskedWhileTheParcelStaysWithItsCarrier() {
        val asked = CarrierData(
            routing = CarrierDataRouting(providerInputNeeded = ProviderInputNeeded("Example Provider", ProviderInputNeededField.DpdPostcode)),
        )
        // SEUR takes no postcode: the provider's gets a field of its own.
        val change = start(parcel(CarrierId.Seur, data = asked))
        assertTrue(change.providerAsks)
        assertTrue(change.needsProviderPostcode)
        assertNull(change.requirementsHelp(localizer))
        assertEquals("Example Provider", change.inputProvider)
        assertFalse(change.canSave)
        assertNull(change.copy(providerPostcode = "ab").normalizedProviderPostcode)
        assertNull(change.copy(providerPostcode = "ABCDE").normalizedProviderPostcode)
        val typed = change.copy(providerPostcode = " sw1a 1aa ")
        assertEquals("SW1A 1AA", typed.normalizedProviderPostcode)
        assertTrue(typed.changed)
        assertTrue(typed.canSave)
        assertNull(typed.sentPostcode)
        // Another carrier isn't the provider's to ask for.
        val other = typed.choosing(CarrierId.GlsCh)
        assertFalse(other.needsProviderPostcode)
        assertNull(other.normalizedProviderPostcode)
    }

    @Test
    fun aProvidersPostcodeGoesInTheCarriersOwnPostcodeFieldWhenItHasOne() {
        val asked = CarrierData(
            destinationCountry = "NL",
            routing = CarrierDataRouting(providerInputNeeded = ProviderInputNeeded("Example Provider", ProviderInputNeededField.DpdPostcode)),
        )
        // PostNL's optional postcode for a 3S number is the one asked for: every provider receives it.
        val change = start(parcel(CarrierId.SpringGDS, number = "3SABCD826405193", data = asked))
        assertTrue(change.providerAsks)
        assertFalse(change.needsProviderPostcode)
        assertFalse(change.postcodeRequirement!!.isOptional)
        assertEquals("NL", change.postcodeCountry)
        assertEquals(
            localizer.text("detail.providerInputNeeded", mapOf("provider" to "Example Provider")), change.requirementsHelp(localizer),
        )
        assertFalse(change.canSave)
        // The provider's separate postcode counts for nothing here: it is never sent.
        assertFalse(change.copy(providerPostcode = "1234 AB").canSave)
        val typed = change.copy(deliveryPostcode = "1234 ab")
        assertTrue(typed.canSave)
        assertEquals("1234 AB", typed.sentPostcode)
        assertNull(typed.sentPostcodeCountry)
        assertNull(typed.copy(providerPostcode = "1234 AB").normalizedProviderPostcode)

        // Not asked, the field stays optional under PostNL's own line.
        val unasked = start(parcel(CarrierId.SpringGDS, number = "3SABCD826405193", data = CarrierData(destinationCountry = "NL")))
        assertFalse(unasked.providerAsks)
        assertTrue(unasked.postcodeRequirement!!.isOptional)
        assertEquals(
            localizer.text("add.requirement.postnlPostcodeOptionalHelp", mapOf("carrier" to "PostNL")), unasked.requirementsHelp(localizer),
        )
        // Nor for another carrier, whose postcode field keeps its own rule.
        val other = change.choosing(CarrierId.Dpd)
        assertFalse(other.providerAsks)
        assertTrue(other.postcodeRequirement!!.isOptional)
    }

    /** trans-o-flex's postcode and house number: kept in the parcel's link, sent as an address, never as a postcode. */
    @Test
    fun theDeliveryAddressStartsFromTheParcelsLinkAndIsSentWhole() {
        val number = "9000000001"
        val lacking = start(parcel(CarrierId.TransOFlex, number))
        assertTrue(lacking.lacksHouseNumber)
        assertEquals(listOf(CarrierRequirement.Field.DpdPostcode, CarrierRequirement.Field.HouseNumber), lacking.requirements.map { it.field })
        assertEquals(localizer.text("add.requirement.addressHelp", mapOf("carrier" to "trans-o-flex")), lacking.requirementsHelp(localizer))
        assertFalse(lacking.canSave)
        val half = lacking.copy(typedAddress = TypedAddress("10115", ""))
        assertFalse(half.canSave)
        val typed = lacking.copy(typedAddress = TypedAddress("10115", "12a"))
        assertTrue(typed.canSave)
        assertEquals(DeliveryAddress(postcode = "10115", houseNumber = "12a"), typed.sentDeliveryAddress)
        assertNull(typed.sentPostcode)
        assertNull(typed.sentTrackingUrl)
        assertTrue(typed.givesHouseNumber)
        assertEquals(listOf<String?>(null), typed.saves(guest = false))
        // One no address has is said once its field was left.
        val wrong = lacking.copy(typedAddress = TypedAddress("10115", "Musterweg"))
        assertFalse(wrong.canSave)
        assertFalse(wrong.houseNumberWrong(null))
        assertTrue(wrong.houseNumberWrong("Musterweg"))
        assertEquals(localizer.text("error.houseNumber"), wrong.requirementsHelp(localizer, houseNumberWrong = true))

        val link = "https://www.trans-o-flex.com/sendungsverfolgung/tracking?ref=$number&type=ref&zip=10115&streetno=12a"
        val given = start(parcel(CarrierId.TransOFlex, number, trackingUrl = link))
        assertFalse(given.lacksHouseNumber)
        assertEquals("10115", given.fieldPostcode)
        assertEquals("12a", given.houseNumber)
        assertFalse(given.changed)
        assertEquals(link, given.sentTrackingUrl)
        // The fields as the editor fills them from the link are no change; another house number is one, and no first one.
        assertFalse(given.copy(typedAddress = TypedAddress("10115", "12a")).changed)
        val corrected = given.copy(typedAddress = TypedAddress("10115", "14"))
        assertTrue(corrected.canSave)
        assertEquals(DeliveryAddress(postcode = "10115", houseNumber = "14"), corrected.sentDeliveryAddress)
        assertFalse(corrected.givesHouseNumber)
        // Emptied, the parcel keeps no link with it.
        val emptied = given.copy(typedAddress = TypedAddress("", ""))
        assertTrue(emptied.canSave)
        assertNull(emptied.sentTrackingUrl)
        assertNull(emptied.sentDeliveryAddress)

        // Another carrier has nothing of it, and trans-o-flex starts empty for a parcel of another.
        assertNull(typed.choosing(CarrierId.Dhl).sentDeliveryAddress)
        assertEquals("", typed.choosing(CarrierId.Dhl).choosing(CarrierId.TransOFlex).houseNumber)
        assertTrue(start(parcel(CarrierId.Dhl, number, trackingUrl = null)).choosing(CarrierId.TransOFlex).lacksHouseNumber)
    }

    /**
     * The postcode that names where a DHL parcel waits: given for the page's ask, which is counted, sent empty once the
     * parcel's own was taken out, as the service otherwise keeps it, and not sent where there is none.
     */
    @Test
    fun thePostcodeThatNamesWhereAParcelWaitsIsGivenAndTakenOut() {
        val catalog = CarrierCatalog(CarrierCatalogTestFixtures.pickupInputCatalogData)
        val waiting = parcel(CarrierId.Dhl, "00340434000000000012").copy(pickupPostcodeAsked = true)
        val change = CarrierChange.start(waiting, null, catalog, "DE")
        assertNull(change.sentPostcode)
        assertFalse(change.givesPickupPostcode)
        assertEquals(listOf(localizer.text("detail.postcodeNamesPickup", mapOf("carrier" to "DHL"))), listOf(change.requirementsHelp(localizer)))
        val typed = change.copy(deliveryPostcode = "10115")
        assertTrue(typed.canSave)
        assertEquals("10115", typed.sentPostcode)
        assertTrue(typed.givesPickupPostcode)
        assertFalse(typed.choosing(CarrierId.Dpd).copy(deliveryPostcode = "10115").givesPickupPostcode)

        val given = CarrierChange.start(waiting.copy(pickupPostcodeAsked = null, dpdPostcode = "10115"), null, catalog, "DE")
        assertEquals("10115", given.sentPostcode)
        assertFalse(given.changed)
        val emptied = given.copy(deliveryPostcode = "")
        assertTrue(emptied.canSave)
        assertEquals("", emptied.sentPostcode)
        assertNull(emptied.choosing(CarrierId.Dpd).sentPostcode)
    }

    /** Other digits for those the parcel's carrier refused, not the same ones, none, or another carrier's. */
    @Test
    fun otherDigitsForTheRefusedOnesAreACorrection() {
        val refused = CarrierData(routing = CarrierDataRouting(phoneDigitsRefused = CarrierPhoneDigitsRefused(CarrierId.JAndTMx)))
        val held = parcel(CarrierId.JAndTMx, "JMX000000000001", data = refused).copy(phoneDigits = "0472", lastSyncedAt = "2026-12-02T10:00:00Z")
        val change = start(held)
        assertEquals("0472", change.phoneDigits)
        assertFalse(change.correctsPhoneDigits)
        val corrected = change.copy(phoneDigits = "0473")
        assertTrue(corrected.canSave)
        assertTrue(corrected.correctsPhoneDigits)
        assertEquals("0473", corrected.sentPhoneDigits)
        assertFalse(change.copy(phoneDigits = "").correctsPhoneDigits)
        assertFalse(corrected.choosing(CarrierId.JAndTCn).copy(phoneDigits = "0473").correctsPhoneDigits)
        assertFalse(start(held.copy(carrierData = null)).copy(phoneDigits = "0473").correctsPhoneDigits)
    }

    /**
     * A tracking service that asks for the postcode of a parcel whose carrier takes it with a house number: the postcode is
     * required, the house number left to the reader, and the postcode goes to the service apart from the carrier's link.
     */
    @Test
    fun aProvidersPostcodeRequestLeavesTheHouseNumberBesideItOptional() {
        val asked = CarrierData(
            routing = CarrierDataRouting(providerInputNeeded = ProviderInputNeeded("Example Provider", ProviderInputNeededField.DpdPostcode)),
        )
        val change = start(parcel(CarrierId.TransOFlex, "9000000001", data = asked))
        assertFalse(change.needsProviderPostcode)
        assertEquals(listOf(false, true), change.requirements.map { it.isOptional })
        assertFalse(change.canSave)
        val postcode = change.copy(typedAddress = TypedAddress("10115", ""))
        assertTrue(postcode.canSave)
        assertEquals("10115", postcode.normalizedProviderPostcode)
        assertNull(postcode.sentDeliveryAddress)
        assertEquals(listOf<String?>("10115"), postcode.saves(guest = false))
        // With the house number too, the parcel's address is saved before the service's postcode; a link takes one of them.
        val both = change.copy(typedAddress = TypedAddress("10115", "12a"))
        assertEquals(DeliveryAddress(postcode = "10115", houseNumber = "12a"), both.sentDeliveryAddress)
        assertEquals(listOf(null, "10115"), both.saves(guest = false))
        assertEquals(listOf<String?>(null), both.saves(guest = true))
    }

    @Test
    fun aPostcodeAProviderAskedForOneWithAllTheSameIsOfferedInTheCarriersFieldToCorrect() {
        val refused = CarrierData(
            destinationCountry = "NL",
            routing = CarrierDataRouting(
                providerInputNeeded = ProviderInputNeeded("Example Provider", ProviderInputNeededField.DpdPostcode, refusedPostcode = "1234 AB"),
            ),
        )
        val held = parcel(CarrierId.SpringGDS, number = "3SABCD826405193", postcode = "1234 AB", data = refused)
        assertEquals("1234 AB", held.providerRefusedPostcode)
        // The list says the postcode wasn't found rather than asking for one.
        assertEquals("status.postcodeRefused", held.copy(syncStatus = SyncStatus.Waiting).displayStatus.key)
        assertEquals("Not found with your postcode", localizer.text(held.copy(syncStatus = SyncStatus.Waiting).displayStatus.key))
        val change = start(held)
        assertTrue(change.providerAsks)
        assertEquals("1234 AB", change.refusedPostcode)
        assertEquals("1234 AB", change.deliveryPostcode)
        assertEquals(
            localizer.text("detail.postcodeRefused", mapOf("carrier" to "Example Provider", "postcode" to "1234 AB")),
            change.requirementsHelp(localizer),
        )
        // The same postcode again changes nothing; a corrected one is sent.
        assertFalse(change.canSave)
        val corrected = change.copy(deliveryPostcode = "1234 ac")
        assertTrue(corrected.canSave)
        assertEquals("1234 AC", corrected.sentPostcode)

        // Once the parcel's postcode differs from the refused one, the request is an ordinary one again.
        val changed = held.copy(dpdPostcode = "1234 AC")
        assertNull(changed.providerRefusedPostcode)
        assertEquals("status.inputNeeded", changed.copy(syncStatus = SyncStatus.Waiting).displayStatus.key)
        assertNull(start(changed).refusedPostcode)
        assertEquals(
            localizer.text("detail.providerInputNeeded", mapOf("provider" to "Example Provider")), start(changed).requirementsHelp(localizer),
        )
        // Another carrier's field isn't the provider's.
        assertNull(change.choosing(CarrierId.Dpd).refusedPostcode)
    }

    @Test
    fun theRefusalQuestionIsAboutACarrierChosenByHandOutsideTheDemo() {
        val change = start(parcel(CarrierId.Dpd, number = "test parcel 123"))
        assertEquals(NumberRefusalRequest("TESTPARCEL123", CarrierId.Dpd), change.refusalQuestion(demo = false))
        assertNull(change.refusalQuestion(demo = true))
        assertNull(change.choosing(null).refusalQuestion(demo = false))
    }

    @Test
    fun thePickerOpensOnTheParcelsCarrierTheCarriersTheNumberFitsAndThoseUsedBefore() {
        val ups = parcel(CarrierId.Dpd, number = "1Z999AA10123456784")
        val used = listOf(
            parcel(CarrierId.GlsCh, createdAt = "2026-08-03T10:00:00Z"),
            parcel(CarrierId.Ups, createdAt = "2026-08-02T10:00:00Z"),
            parcel(CarrierId.Dpd, createdAt = "2026-08-01T10:00:00Z"),
        )
        val sections = start(ups).pickerSections(used)
        assertEquals(listOf("current", "fits", "used"), sections.map { it.id })
        assertEquals(listOf(CarrierId.Dpd), sections[0].carriers)
        assertEquals("picker.section.detected", sections[1].titleKey)
        assertEquals(listOf(CarrierId.Ups), sections[1].carriers)
        assertEquals(listOf(CarrierId.GlsCh), sections[2].carriers)
        // Filed automatically already, an unfiled parcel's own carrier isn't offered.
        assertEquals(emptyList<CarrierId>(), start(parcel(CarrierId.Unknown)).pickerSections(emptyList())[0].carriers)
        // A number of several shapes lists the carriers it fits.
        assertEquals("picker.section.fits", start(parcel(CarrierId.Unknown, number = "76434219")).pickerSections(emptyList())[1].titleKey)
    }

    @Test
    fun theCarriersANumberFitsListTheReadersCountrysFirst() {
        val change = start(parcel(CarrierId.Unknown, number = "76434219"))
        val heppner = CarrierId("heppner")
        val colisweb = CarrierId("colisweb")
        // Detection's order, which stands in France, where all three are based.
        assertEquals(listOf(CarrierId.MondialRelay, colisweb, heppner), change.pickerSections(emptyList())[1].carriers)
        assertEquals(listOf(CarrierId.MondialRelay, colisweb, heppner), change.pickerSections(emptyList(), country = "FR")[1].carriers)
        // In Belgium, those that also deliver there come first.
        assertEquals(listOf(CarrierId.MondialRelay, heppner, colisweb), change.pickerSections(emptyList(), country = "BE")[1].carriers)
    }
}
