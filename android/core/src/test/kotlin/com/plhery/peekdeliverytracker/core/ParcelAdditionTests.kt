package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.CarrierData
import com.plhery.peekdeliverytracker.core.api.CarrierDetectionInputSuggested
import com.plhery.peekdeliverytracker.core.api.CarrierDetectionInputSuggestedField
import com.plhery.peekdeliverytracker.core.api.CarrierDetectionRequest
import com.plhery.peekdeliverytracker.core.api.CarrierDetectionResponse
import com.plhery.peekdeliverytracker.core.api.CarrierDetectionResponseAmazonShippingStatus
import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.CreatePackageRequestCarrierFrom
import com.plhery.peekdeliverytracker.core.api.DeliveryAddress
import com.plhery.peekdeliverytracker.core.api.NumberRefusalRequest
import com.plhery.peekdeliverytracker.core.api.TrackingProviderCheck
import com.plhery.peekdeliverytracker.core.api.TrackingProviderCheckOutcome
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/** The Add sheet's arithmetic (AddParcelView.swift's derived state), on synthetic numbers. */
class ParcelAdditionTests {
    private val catalog = CarrierCatalog(cacheFile = null)
    private val localizer = Localizer(AppLanguage.En)

    private fun addition(input: String, region: String? = "CH") =
        ParcelAddition(trackingInput = input, catalog = catalog, region = region)

    @Test
    fun aNumberANamedCarrierClaimsSaysSoAndCanBeAdded() {
        val ups = addition("1Z999AA10123456784")
        assertEquals("1Z999AA10123456784", ups.normalizedNumber)
        assertEquals(CarrierId.Ups, ups.resolvedCarrier)
        assertEquals(CarrierId.Ups, ups.numberCarrier)
        assertFalse(ups.recognizable)
        assertEquals("UPS", ups.lineName(localizer))
        assertEquals(localizer.text("add.detectedCarrier"), ups.lineDetail(localizer))
        assertEquals(localizer.text("picker.auto.detected", mapOf("carrier" to "UPS")), ups.automaticDescription(localizer))
        // UPS tracks by itself: no hint under the line.
        assertNull(ups.hint(localizer))
        assertTrue(ups.canSave)
        assertEquals(ParcelAddition.Field.Label, ups.nextField)
        assertNull(ups.sentTrackingUrl)
        assertNull(ups.sentPostcode)
    }

    /**
     * An ID of letters alone that no carrier's rule claims (the web's `readTrackingInput`): taken as typed under
     * "Detect automatically", with its note once settled, asked about by nobody, and added without a carrier.
     */
    @Test
    fun anIdNoCarrierRecognizesIsTakenAsTypedAndAskedAboutByNobody() {
        val typed = addition("QvRmTzLpKw")
        assertTrue(typed.parsed.unrecognized)
        assertEquals("QvRmTzLpKw", typed.parsed.trackingNumber)
        assertEquals(CarrierId.Unknown, typed.resolvedCarrier)
        assertEquals(localizer.text("add.detect"), typed.lineName(localizer))
        assertNull(typed.lineDetail(localizer))
        assertFalse(typed.recognizable)
        assertFalse(typed.notFound)
        assertNull(typed.typo)
        assertTrue(typed.canSave)
        assertEquals(CreatePackageRequestCarrierFrom.None, typed.carrierFrom)
        // The note waits for the number to settle, as the notes under the field do.
        assertFalse(typed.unrecognizedNotice)
        val settled = typed.settling("QvRmTzLpKw")
        assertTrue(settled.unrecognizedNotice)
        assertNull(settled.recognitionQuestion)
        assertNull(settled.refusalQuestion)
        assertNull(settled.lookupTrackingNumber)
        // A carrier picked by hand takes it, without the note.
        val picked = settled.copy(carrierOverride = CarrierId.Dhl)
        assertFalse(picked.unrecognizedNotice)
        assertEquals(CreatePackageRequestCarrierFrom.Reader, picked.carrierFrom)
        // Fewer letters, several words, a link that names no number and a sentence name nothing.
        for (input in listOf("QvRmT", "QvRmT zLpKw", "example.com/QvRmTzLpKw", "Thanks for your order")) {
            val refused = addition(input).settling(input)
            assertTrue(input, refused.notFound)
            assertFalse(input, refused.canSave)
            assertFalse(input, refused.unrecognizedNotice)
        }
    }

    @Test
    fun jAndTsNumberShowsAnOptionalPhoneDigitsFieldSentOnlyWhenFilled() {
        val form = addition("JMX000000000001", region = "MX")
        assertEquals(CarrierId.JAndTMx, form.resolvedCarrier)
        assertNotNull(form.phoneDigitsRequirement)
        // Optional: the parcel is added without them.
        assertTrue(form.canSave)
        assertNull(form.sentPhoneDigits)
        assertEquals("0472", form.copy(phoneDigits = " 04 72").sentPhoneDigits)
        assertFalse(form.copy(phoneDigits = "47").canSave)
        assertEquals(ParcelAddition.Field.PhoneDigits, form.copy(phoneDigits = "47").nextField)
        // Another carrier's number has no such field, and nothing typed earlier is sent with it.
        val ups = addition("1Z999AA10123456784").copy(phoneDigits = "0472")
        assertNull(ups.phoneDigitsRequirement)
        assertNull(ups.sentPhoneDigits)
    }

    @Test
    fun theCarriersANumberFitsListTheReadersCountrysFirst() {
        val form = addition("76434219")
        val heppner = CarrierId("heppner")
        val colisweb = CarrierId("colisweb")
        assertEquals(listOf(CarrierId.MondialRelay, colisweb, heppner), form.pickerSections(emptyList()).first { it.id == "fits" }.carriers)
        assertEquals(
            listOf(CarrierId.MondialRelay, heppner, colisweb),
            form.pickerSections(emptyList(), country = "BE").first { it.id == "fits" }.carriers,
        )
    }

    @Test
    fun anEmptyOrUnreadableFieldAddsNothing() {
        val empty = addition("")
        assertFalse(empty.notFound)
        assertFalse(empty.canSave)
        assertEquals(localizer.text("add.detect"), empty.lineName(localizer))
        assertNull(empty.lineDetail(localizer))
        val words = addition("hello there")
        assertTrue(words.notFound)
        assertFalse(words.canSave)
    }

    @Test
    fun anAmbiguousNumberIsCheckedOnceSettledAndTheLineSaysHowItWent() {
        val number = "12345478901"
        var form = addition(number)
        assertTrue(form.recognizable)
        assertEquals(CarrierRecognition.Status.Idle, form.recognitionStatus)
        assertNull(form.recognitionQuestion?.trackingNumber)
        assertEquals(localizer.text("picker.auto.later"), form.automaticDescription(localizer))
        // The check never holds the button.
        assertTrue(form.canSave)

        form = form.settling(number)
        assertEquals(number, form.recognitionQuestion?.trackingNumber)
        assertTrue(form.checking)
        assertEquals(localizer.text("add.checkingServices"), form.lineDetail(localizer))

        val asked = listOf(CarrierId.GlsCh, CarrierId.GlsDe)
        val found = form.copy(recognition = form.recognition.copy(answer = CarrierDetectionResponse(number, carrier = CarrierId.GlsCh, asked = asked)))
        assertEquals(CarrierId.GlsCh, found.resolvedCarrier)
        assertEquals(localizer.text("add.line.found"), found.lineDetail(localizer))
        assertEquals(mapOf(CarrierId.GlsCh to "picker.tag.found"), found.pickerTags)
        // GLS Switzerland asks for the postcode, which it needs.
        assertTrue(found.needsRequiredDetails)
        assertFalse(found.canSave)
        assertEquals(ParcelAddition.Field.DeliveryPostcode, found.nextField)
        assertTrue(found.copy(deliveryPostcode = "8000").canSave)

        val several = form.copy(
            recognition = form.recognition.copy(
                answer = CarrierDetectionResponse(number, carrier = CarrierId.Unknown, recognized = asked, asked = asked),
            ),
        )
        assertTrue(several.choosingCarrier)
        val names = several.carrierNames(asked, localizer)
        assertTrue(names, names.contains(" and "))
        assertEquals(localizer.text("add.line.several", mapOf("carriers" to names)), several.lineDetail(localizer))
        assertEquals(localizer.text("picker.auto.several", mapOf("carriers" to names)), several.automaticDescription(localizer))
        assertEquals(asked, several.pickerSections(emptyList()).first { it.id == "known" }.carriers)
        assertEquals(asked.associateWith { "picker.tag.knows" }, several.pickerTags)

        val none = form.copy(recognition = form.recognition.copy(answer = CarrierDetectionResponse(number, carrier = CarrierId.Unknown, asked = asked)))
        assertEquals(localizer.text("add.line.none"), none.lineDetail(localizer))
        val failed = form.copy(recognition = form.recognition.copy(failedNumber = number))
        assertEquals(localizer.text("add.line.failed"), failed.lineDetail(localizer))
        assertEquals(localizer.text("add.line.failed"), failed.automaticDescription(localizer))
        val unasked = form.copy(recognition = form.recognition.copy(answer = CarrierDetectionResponse(number, carrier = CarrierId.Unknown)))
        assertEquals(localizer.text("add.line.later"), unasked.lineDetail(localizer))

        // What tracking services found, while no carrier knows it.
        val history = form.copy(
            recognition = form.recognition.copy(
                answer = CarrierDetectionResponse(
                    number, carrier = CarrierId.Unknown, trackingFound = true,
                    providers = listOf(TrackingProviderCheck(provider = "service", outcome = TrackingProviderCheckOutcome.NoHistory)),
                ),
            ),
        )
        assertEquals(localizer.text("add.historyFound"), history.lineDetail(localizer))
        assertEquals(localizer.text("add.historyFound"), history.automaticDescription(localizer))
    }

    /** The web's `lineCountry` and `askedFor`: the country the carriers were asked for, while none has the number. */
    @Test
    fun theLineNamesTheCountryTheCarriersWereAskedFor() {
        val number = "12345478901"
        val form = addition(number).copy(deviceLookupCountry = "CH").settling(number)
        assertEquals("CH", form.recognitionQuestion?.lookupCountryHint)
        assertNull(form.pickedLookupCountry)
        val checking = localizer.text("add.checkingServices")
        // While they are asked: the country they are asked for, its name where a tap picks another.
        assertEquals("Switzerland: $checking", form.lineDetail(localizer))
        assertEquals(ParcelAddition.CountrySentence("Switzerland: $checking", 0 until 11), form.lineSentence(localizer))
        assertEquals("Switzerland: $checking", form.automaticDescription(localizer))

        // Answered: the country the server ranked the carriers for.
        val asked = form.recognition.copy(askedCountry = "CH")
        val gls = listOf(CarrierId.GlsCh)
        val none = form.copy(
            recognition = asked.copy(answer = CarrierDetectionResponse(number, carrier = CarrierId.Unknown, asked = gls, lookupCountry = "DE")),
        )
        assertNull(none.recognitionQuestion)
        assertEquals("Germany: ${localizer.text("add.line.none")}", none.lineDetail(localizer))
        val noneDescription = localizer.text("picker.auto.none", mapOf("carriers" to none.carrierNames(gls, localizer)))
        assertEquals("Germany: $noneDescription", none.automaticDescription(localizer))
        // An answer that names none has no country to show.
        val unnamed = form.copy(recognition = asked.copy(answer = CarrierDetectionResponse(number, carrier = CarrierId.Unknown, asked = gls)))
        assertEquals(localizer.text("add.line.none"), unnamed.lineDetail(localizer))
        assertNull(unnamed.lineSentence(localizer))
        assertEquals(noneDescription, unnamed.automaticDescription(localizer))
        // Failed: the country asked for.
        val failed = form.copy(recognition = asked.copy(failedNumber = number))
        assertEquals("Switzerland: ${localizer.text("add.line.failed")}", failed.lineDetail(localizer))
        assertEquals("Switzerland: ${localizer.text("add.line.failed")}", failed.automaticDescription(localizer))

        // Found, known to several, or found by tracking services: the country says nothing more.
        val found = form.copy(recognition = asked.copy(answer = CarrierDetectionResponse(number, carrier = CarrierId.GlsCh, asked = gls, lookupCountry = "CH")))
        assertEquals(localizer.text("add.line.found"), found.lineDetail(localizer))
        assertNull(found.askedFor)
        val several = form.copy(
            recognition = asked.copy(
                answer = CarrierDetectionResponse(number, carrier = CarrierId.Unknown, recognized = listOf(CarrierId.GlsCh, CarrierId.GlsDe), lookupCountry = "CH"),
            ),
        )
        assertNull(several.lineSentence(localizer))
        val history = form.copy(
            recognition = asked.copy(
                answer = CarrierDetectionResponse(
                    number, carrier = CarrierId.Unknown, trackingFound = true, lookupCountry = "CH",
                    providers = listOf(TrackingProviderCheck(provider = "service", outcome = TrackingProviderCheckOutcome.NoHistory)),
                ),
            ),
        )
        assertEquals(localizer.text("add.historyFound"), history.lineDetail(localizer))
        assertEquals(localizer.text("add.historyFound"), history.automaticDescription(localizer))

        // A carrier picked by hand: the line says so, and the picker's automatic row still names the country.
        val chosen = form.copy(carrierOverride = CarrierId.Dpd)
        assertNull(chosen.lineSentence(localizer))
        assertEquals(localizer.text("add.line.chosen"), chosen.lineDetail(localizer))
        assertEquals("Switzerland: $checking", chosen.automaticDescription(localizer))
        // No country known, as a phone whose region names none: nothing named.
        val nowhere = addition(number).settling(number)
        assertNull(nowhere.recognitionQuestion?.lookupCountryHint)
        assertEquals(checking, nowhere.lineDetail(localizer))
        assertEquals(checking, nowhere.automaticDescription(localizer))
    }

    @Test
    fun aPostalNumberNamesTheCountryButAnAmazonOrAShapedOneDoesNot() {
        val postal = "RR123436785FI"
        val form = addition(postal).copy(deviceLookupCountry = "CH").settling(postal)
        assertEquals(CarrierId.InternationalPost, form.lineCarrier)
        assertEquals("Switzerland: ${localizer.text("add.checkingServices")}", form.lineDetail(localizer))
        val amazon = addition("FR4829173650").copy(deviceLookupCountry = "CH").settling("FR4829173650")
        assertNull(amazon.askedFor)
        assertNull(amazon.lineSentence(localizer))
        val ups = addition("1Z999AA10123456784").copy(deviceLookupCountry = "CH").settling("1Z999AA10123456784")
        assertNull(ups.lineSentence(localizer))
        assertEquals(localizer.text("add.detectedCarrier"), ups.lineDetail(localizer))
    }

    @Test
    fun aCountryPickedForTheNumberAsksAgainForItAloneAndGoesWithTheParcel() {
        val number = "12345478901"
        val answered = addition(number).copy(deviceLookupCountry = "CH").settling(number).let {
            it.copy(
                recognition = it.recognition.copy(
                    askedCountry = "CH", answer = CarrierDetectionResponse(number, carrier = CarrierId.Unknown, asked = listOf(CarrierId.GlsCh), lookupCountry = "CH"),
                ),
            )
        }
        assertNull(answered.recognitionQuestion)
        val picked = answered.pickingCountry("FR")
        assertEquals(ParcelAddition.PickedCountry(number, "FR"), picked.pickedCountry)
        assertEquals("FR", picked.pickedLookupCountry)
        assertEquals("FR", picked.sentLookupCountry)
        // The Swiss answer says nothing for France: asked again, and the line waits for it.
        assertEquals(CarrierDetectionRequest(number, lookupCountryHint = "FR"), picked.recognitionQuestion)
        assertTrue(picked.checking)
        assertEquals("France: ${localizer.text("add.checkingServices")}", picked.lineDetail(localizer))
        // Another number goes back to the phone's country, and nothing picked goes with it.
        val other = picked.typing("98765478901")
        assertNull(other.pickedLookupCountry)
        assertEquals("CH", other.sentLookupCountry)
        // The country picked for the device's own is still the one picked.
        assertEquals("CH", answered.pickingCountry("CH").pickedLookupCountry)
        assertNull(answered.pickingCountry("CH").recognitionQuestion)
    }

    @Test
    fun theCountrysNameStandsWhereEachLanguagePutsIt() {
        val number = "12345478901"
        val form = addition(number).copy(deviceLookupCountry = "CH").settling(number)
        for (language in AppLanguage.entries) {
            val localizer = Localizer(language)
            val sentence = form.lineSentence(localizer)
            assertNotNull(language.rawValue, sentence)
            val name = TrackingLocation.countryName("CH", language)
            assertEquals(language.rawValue, name, sentence!!.text.substring(sentence.country.first, sentence.country.last + 1))
            assertEquals(
                language.rawValue,
                localizer.text("add.line.country", mapOf("country" to name, "text" to localizer.text("add.checkingServices"))),
                sentence.text,
            )
        }
    }

    @Test
    fun theCountriesOfferedLeadWithThePhonesThenEveryOtherByName() {
        val choices = ParcelLookupCountry.choices("CH", AppLanguage.En)
        assertEquals("CH", choices.first())
        assertEquals(1, choices.count { it == "CH" })
        assertEquals(CarrierCatalog.countries.toSet(), choices.toSet())
        assertEquals(CarrierCatalog.countriesByName(AppLanguage.En).filter { it != "CH" }, choices.drop(1))
        assertEquals(CarrierCatalog.countriesByName(AppLanguage.Fr), ParcelLookupCountry.choices(null, AppLanguage.Fr))
    }

    @Test
    fun aCarrierPickedByHandIsSaidSoAndAskedAboutOnceSettled() {
        val number = "12345478901"
        val picked = addition(number).settling(number).copy(carrierOverride = CarrierId.Dpd)
        assertEquals(CarrierId.Dpd, picked.resolvedCarrier)
        assertFalse(picked.checking)
        assertEquals(localizer.text("add.line.chosen"), picked.lineDetail(localizer))
        val question = NumberRefusalRequest(trackingNumber = number, carrier = CarrierId.Dpd)
        assertEquals(question, picked.refusalQuestion)
        assertFalse(picked.refused)
        val refused = picked.copy(refusedQuestion = question)
        assertTrue(refused.refused)
        assertEquals(localizer.text("add.line.refused"), refused.lineDetail(localizer))
        // Not settled yet, nothing is asked; nor in the demo.
        assertNull(addition(number).copy(carrierOverride = CarrierId.Dpd).refusalQuestion)
        assertNull(picked.copy(demo = true).refusalQuestion)

        // The carrier the check found stays a hint beside the one picked.
        val found = picked.copy(recognition = picked.recognition.copy(answer = CarrierDetectionResponse(number, carrier = CarrierId.GlsCh)))
        assertEquals(CarrierId.GlsCh, found.knownElsewhere)
        assertNull(found.copy(carrierOverride = CarrierId.GlsCh).knownElsewhere)

        // Typing again drops the carrier picked.
        assertNull(picked.typing("$number ").carrierOverride)
    }

    @Test
    fun severalNumbersInOneTextAreAddedTogetherButThoseLeftOut() {
        val first = "1ZDEMO202600000001"
        val second = "1ZDEMO202600000029"
        val text = "UPS $first\nUPS $second"
        val form = addition(text)
        assertEquals(listOf(first, second), form.several.map { it.normalized })
        assertEquals(form.several, form.picked)
        // More than one of them settles nothing and asks no carrier: each goes with what its own format says.
        assertEquals("", form.normalizedNumber)
        assertNull(form.alone)
        assertNull(form.order)
        assertNull(form.typo)
        assertTrue(form.canSave)
        assertEquals("", ParcelAddition.trackingNumber(text, catalog))

        // The one left alone is read as if it had been pasted alone, and stays so while the text still names both.
        val alone = form.copy(choice = SeveralChoice(mapOf(first to false)))
        assertEquals(second, alone.alone?.normalized)
        assertEquals(second, alone.normalizedNumber)
        assertEquals(CarrierId.Ups, alone.resolvedCarrier)
        assertTrue(alone.canSave)
        assertEquals(second, alone.typing("$text\nthanks").normalizedNumber)
        assertEquals(first, alone.typing("UPS $first").normalizedNumber)

        // None left: Add waits, without saying that nothing was found.
        val none = form.copy(choice = SeveralChoice(mapOf(first to false, second to false)))
        assertEquals(emptyList<NumberInText>(), none.picked)
        assertFalse(none.canSave)
        assertFalse(none.notFound)
        assertEquals("", none.pastNonePicked)
    }

    /** The ten offered followed already or left out: the button goes on with the numbers past them. */
    @Test
    fun theNumbersPastThoseOfferedAreReachedWithNoneOfThesePicked() {
        val many = (1040..1051).map { "0000000000$it" }
        val form = addition(many.joinToString("\n"))
        assertEquals("", form.pastNonePicked)
        for (none in listOf(SeveralChoice(held = many.take(10).toSet()), SeveralChoice(many.take(10).associateWith { false }))) {
            val held = form.copy(choice = none)
            assertEquals(many.drop(10).joinToString("\n"), held.pastNonePicked)
            assertTrue(held.canSave)
        }
        assertEquals("", form.copy(choice = SeveralChoice(held = many.take(9).toSet())).pastNonePicked)
    }

    @Test
    fun aPickupCodeAPlaceholderAndAnOrderNumberAreHeldBack() {
        val pickup = addition("204 617")
        assertTrue(pickup.pickupCode)
        assertFalse(pickup.canSave)
        // A carrier picked by hand takes the six digits as its number.
        assertFalse(pickup.copy(carrierOverride = CarrierId.Dpd).pickupCode)

        val placeholder = addition("RR123456785CH")
        assertTrue(placeholder.placeholderNumber)
        assertFalse(placeholder.canSave)
        assertFalse(placeholder.recognizable)
        // The demo looks nothing up, and takes it.
        assertFalse(placeholder.copy(demo = true).placeholderNumber)

        val order = addition("402-9182736-4554637")
        assertEquals(OrderShop.Amazon, order.order)
        assertEquals("", order.parsed.trackingNumber)
        assertFalse(order.notFound)
        assertFalse(order.canSave)
        assertEquals("", ParcelAddition.trackingNumber("402-9182736-4554637", catalog))
    }

    @Test
    fun aCheckDigitThatDoesNotAddUpIsAskedAboutUntilAddedAsTyped() {
        val form = addition("LX9999999B7DE")
        assertEquals(CheckDigitTrouble(suggestion = "LX999999987DE"), form.typo)
        assertNull(form.copy(asTyped = "LX9999999B7DE").typo)
    }

    @Test
    fun anAmazonNumberWaitsForAmazonsAnswer() {
        val number = "FR4829173650"
        val form = addition(number)
        assertTrue(form.amazonNumber)
        assertFalse(form.recognizable)
        assertEquals(number, form.lookupTrackingNumber)
        assertEquals(CarrierId.AmazonLogistics, form.resolvedCarrier)
        assertTrue(form.accountRequired)
        assertFalse(form.canSave)
        // Until Amazon answers, the account's note waits.
        assertFalse(form.accountNote)
        assertNull(form.hint(localizer))

        val accountOnly = form.copy(verifiedCarrier = CarrierDetectionResponse(number, CarrierDetectionResponseAmazonShippingStatus.NotFound, CarrierId.AmazonLogistics))
        assertTrue(accountOnly.accountNote)
        assertFalse(accountOnly.canSave)
        assertEquals(localizer.text("add.amazonAccountOnly"), accountOnly.hint(localizer))

        val confirmed = form.copy(
            verifiedCarrier = CarrierDetectionResponse(number, CarrierDetectionResponseAmazonShippingStatus.Available, CarrierId.AmazonShipping),
        )
        assertTrue(confirmed.shippingConfirmed)
        assertFalse(confirmed.accountRequired)
        assertEquals(CarrierId.AmazonShipping, confirmed.resolvedCarrier)
        assertTrue(confirmed.canSave)
        assertEquals(localizer.text("add.detectedCarrier"), confirmed.lineDetail(localizer))
        val name = catalog.info(CarrierId.AmazonShipping, AppLanguage.En).displayName
        assertEquals(localizer.text("add.amazonShippingConfirmed", mapOf("carrier" to name)), confirmed.hint(localizer))
        val expired = form.copy(
            verifiedCarrier = CarrierDetectionResponse(number, CarrierDetectionResponseAmazonShippingStatus.Expired, CarrierId.AmazonShipping),
        )
        assertEquals(localizer.text("add.amazonHistoryExpired", mapOf("carrier" to name)), expired.hint(localizer))

        val unavailable = form.copy(
            verifiedCarrier = CarrierDetectionResponse(number, CarrierDetectionResponseAmazonShippingStatus.Unavailable, CarrierId.AmazonLogistics),
        )
        assertTrue(unavailable.amazonCheckUnavailable)
        assertTrue(unavailable.accountRequired)
        assertFalse(unavailable.canSave)
        // A check that couldn't answer says so in place of the account's note.
        assertFalse(unavailable.accountNote)
        assertNull(unavailable.hint(localizer))
        // A placeholder is never asked about, and shows its own note rather than the account's.
        val placeholder = addition("TBA123456789014")
        assertTrue(placeholder.amazonNumber)
        assertTrue(placeholder.placeholderNumber)
        assertNull(placeholder.lookupTrackingNumber)
        assertFalse(placeholder.accountNote)
        assertFalse(placeholder.canSave)
        // Another number's answer is not this one's.
        assertNull(form.copy(verifiedCarrier = confirmed.verifiedCarrier!!.copy(trackingNumber = "DE4829173650")).currentVerification)
        // The demo asks Amazon nothing.
        assertNull(form.copy(demo = true).lookupTrackingNumber)
    }

    /**
     * A number only an Amazon account follows that is in Peek already, as a parcel's own number or the delivery number
     * the server lists for a parcel added by Amazon's share link, on the list or archived: Add says so and opens it.
     */
    @Test
    fun anAmazonNumberOnlyAnAccountFollowsFindsTheParcelItIsAlready() {
        val number = "FR9999999980"
        val form = addition(number)
        val accountOnly = form.copy(verifiedCarrier = CarrierDetectionResponse(number, CarrierDetectionResponseAmazonShippingStatus.NotFound, CarrierId.AmazonLogistics))
        assertTrue(accountOnly.accountNote)
        val other = ParcelLogicTestFixtures.makeParcel()
        val shared = ParcelLogicTestFixtures.makeParcel(trackingNumber = "SYNTHSHARETOKEN0000000000000001").copy(
            carrier = CarrierId.AmazonOrder, carrierData = CarrierData(deliveryCarrier = CarrierId.AmazonLogistics, deliveryTrackingNumber = "fr 9999999980"),
        )
        assertEquals(shared, accountOnly.trackedAlready(listOf(other, shared)))
        val own = ParcelLogicTestFixtures.makeParcel(trackingNumber = "FR-9999999980").copy(carrier = CarrierId.AmazonLogistics)
        assertEquals(own, accountOnly.trackedAlready(listOf(own)))
        // Archived, it is found all the same, after one on the list.
        val archived = own.copy(archivedAt = "2026-12-15T08:00:00Z")
        assertEquals(archived, accountOnly.trackedAlready(listOf(archived)))
        assertEquals(shared, accountOnly.trackedAlready(listOf(archived, shared)))
        assertNull(accountOnly.trackedAlready(listOf(other)))
        // Not while Amazon's answer is awaited, nor for a number Add takes.
        assertNull(form.trackedAlready(listOf(own)))
        val confirmed = form.copy(
            verifiedCarrier = CarrierDetectionResponse(number, CarrierDetectionResponseAmazonShippingStatus.Available, CarrierId.AmazonShipping),
        )
        assertNull(confirmed.trackedAlready(listOf(own)))
        assertNull(addition("1Z999AA10123456784").trackedAlready(listOf(other)))
    }

    @Test
    fun aRequiredLinkIsAskedForUnlessTheTextHadIt() {
        val planzer = addition("9999012345678")
        assertEquals(CarrierId.Planzer, planzer.resolvedCarrier)
        assertTrue(planzer.asksTrackingUrl)
        assertFalse(planzer.canSave)
        assertEquals(ParcelAddition.Field.TrackingUrl, planzer.nextField)
        assertFalse(planzer.copy(trackingUrl = "http://trackandtrace.planzergroup.com/shared/1").canSave)
        val link = "https://trackandtrace.planzergroup.com/shared/abc?accessKey=xyz"
        assertTrue(planzer.trackingUrlRequirement!!.accepts(link))
        val filled = planzer.copy(trackingUrl = link)
        assertTrue(filled.canSave)
        assertEquals(link, filled.sentTrackingUrl)
        assertEquals(ParcelAddition.Field.Label, filled.nextField)
    }

    @Test
    fun onlyACarrierThatNeedsALinkHoldsAddWithoutOne() {
        val linked = CarrierLinkFixtures.linked(catalog)
        assertEquals(false, linked[CarrierId.Planzer]?.optional)
        assertEquals(true, linked[CarrierId.PostHaste]?.optional)
        // trans-o-flex asks for its link in two fields of its own (CarrierAddressFormTests).
        for ((carrier, link) in linked.filterKeys { it != CarrierId.TransOFlex }) {
            val (number, optional) = link
            val form = addition(number).copy(carrierOverride = carrier)
            assertTrue(carrier.rawValue, form.asksTrackingUrl)
            assertEquals(carrier.rawValue, optional, form.canSave)
            assertEquals(carrier.rawValue, optional, form.copy(trackingUrl = " ").canSave)
            // A link that is typed must still be a secure web address.
            assertFalse(carrier.rawValue, form.copy(trackingUrl = "http://example.com/shared/1").canSave)
            assertFalse(carrier.rawValue, form.copy(trackingUrl = "example").canSave)
            assertTrue(carrier.rawValue, form.copy(trackingUrl = "https://example.com/shared/1").canSave)
        }
    }

    @Test
    fun aPostcodeIsAskedForWithItsCountryAndItsLimits() {
        val number = "12345478901"
        val gls = addition(number).copy(carrierOverride = CarrierId.GlsCh)
        val requirement = gls.postcodeRequirement
        assertNotNull(requirement)
        assertFalse(requirement!!.isOptional)
        assertEquals("8000", gls.postcodeExample(requirement))
        assertEquals(CarrierChange.PostcodeKeys.NumberPad, gls.postcodeKeys(requirement))
        assertFalse(gls.copy(deliveryPostcode = "800").canSave)
        assertTrue(gls.copy(deliveryPostcode = "8000").canSave)
        assertFalse(gls.copy(deliveryPostcode = "80000").canSave)
        assertEquals("8000", gls.copy(deliveryPostcode = "8000").sentPostcode)

        // DPD's is optional, and its lookup reads the postcode alone: no country beside it.
        val dpd = addition(number, region = "DE").copy(carrierOverride = CarrierId.Dpd)
        val optional = dpd.postcodeRequirement!!
        assertTrue(optional.isOptional)
        assertTrue(dpd.canSave)
        // Next still goes to it while it is empty, as `submitTracking()` asks the field to accept what it holds.
        assertEquals(ParcelAddition.Field.DeliveryPostcode, dpd.nextField)
        assertEquals(ParcelAddition.Field.Label, dpd.copy(deliveryPostcode = "10115").nextField)
        assertNull(dpd.offeredPostcodeCountry)
        assertEquals("CH", dpd.postcodeCountry)
        // A country the field doesn't take falls back to where it starts.
        assertEquals("CH", dpd.copy(chosenPostcodeCountry = "FR").postcodeCountry)
        assertNull(dpd.copy(deliveryPostcode = "8000").sentPostcodeCountry)

        // Mondial Relay's lookup reads the country too: it stands beside the field, the reader's first.
        val relay = addition("76434219", region = "BE").copy(carrierOverride = CarrierId.MondialRelay)
        assertEquals("BE", relay.offeredPostcodeCountry)
        val dutch = relay.copy(chosenPostcodeCountry = "NL", deliveryPostcode = "1011 AB")
        assertEquals("NL", dutch.postcodeCountry)
        assertTrue(dutch.canSave)
        assertEquals("NL", dutch.sentPostcodeCountry)
        // The carrier's home country goes without saying.
        assertNull(relay.copy(chosenPostcodeCountry = "FR", deliveryPostcode = "75001").sentPostcodeCountry)

        // The last postcode given that fits fills a required field.
        val given = listOf(GivenPostcode(carrier = CarrierId.GlsCh, postcode = "3011"))
        assertEquals("3011", gls.previousPostcode(requirement, given))
    }

    /**
     * Nobody knew an 8-digit number and the check suggests Mondial Relay, which nobody can ask without the delivery
     * postcode: its postcode field shows, optional, with the country beside it, while the line still says nobody knows
     * the number. The parcel goes to Mondial Relay with the postcode and its country once the field takes one, as if it
     * had been picked and its field filled; otherwise it is added on automatic, as before (the web's `lookupInput`).
     */
    @Test
    fun aCarrierTheCheckSuggestsShowsItsPostcodeFieldAndTakesTheParcelOnlyWithAPostcode() {
        val number = "76434219"
        val settled = addition(number, region = "BE").settling(number)
        fun answered(answer: CarrierDetectionResponse) = settled.copy(recognition = settled.recognition.copy(answer = answer))
        val relay = CarrierDetectionInputSuggested(CarrierId.MondialRelay, CarrierDetectionInputSuggestedField.DpdPostcode)
        val form = answered(CarrierDetectionResponse(number, carrier = CarrierId.Unknown, inputSuggested = relay))
        assertEquals(CarrierRecognition.Status.Unasked, form.recognitionStatus)
        assertEquals(CarrierId.MondialRelay, form.suggestedCarrier)
        assertEquals(CarrierId.MondialRelay, form.inputCarrier)
        assertEquals(CarrierId.Unknown, form.resolvedCarrier)
        assertEquals(localizer.text("add.detect"), form.lineName(localizer))
        assertEquals(localizer.text("add.line.later"), form.lineDetail(localizer))
        // Its postcode field alone, optional, with the country beside it, the reader's first.
        assertEquals(listOf(CarrierRequirement.Field.DpdPostcode), form.requirements.map { it.field })
        assertTrue(form.postcodeRequirement!!.isOptional)
        assertTrue(form.needsRequiredDetails)
        assertEquals("BE", form.offeredPostcodeCountry)
        assertEquals(ParcelAddition.Field.DeliveryPostcode, form.nextField)

        // Without a postcode the parcel is added on automatic, with nothing else.
        assertTrue(form.canSave)
        assertEquals(CarrierId.Unknown, form.sentCarrier)
        assertNull(form.sentPostcode)
        assertNull(form.sentPostcodeCountry)
        // With one, Mondial Relay's, with the postcode and its country; the carrier's home country goes without saying.
        val belgian = form.copy(deliveryPostcode = "1000")
        assertTrue(belgian.canSave)
        assertEquals(CarrierId.MondialRelay, belgian.sentCarrier)
        assertEquals("1000", belgian.sentPostcode)
        assertEquals("BE", belgian.sentPostcodeCountry)
        val french = form.copy(chosenPostcodeCountry = "FR", deliveryPostcode = "75001")
        assertEquals(CarrierId.MondialRelay, french.sentCarrier)
        assertNull(french.sentPostcodeCountry)
        // One the field doesn't take holds Add, as any optional field's does, and would never go with the parcel.
        val half = form.copy(deliveryPostcode = "75")
        assertFalse(half.canSave)
        assertEquals(CarrierId.Unknown, half.sentCarrier)
        assertNull(half.sentPostcode)
        assertNull(half.sentPostcodeCountry)

        // A postcode given before is offered, never filled in; one typed for Mondial Relay is its own.
        val given = listOf(GivenPostcode(CarrierId.MondialRelay, "1000", "BE"))
        val (prepared, fills) = form.preparePostcode(CarrierPostcodes(), emptyMap(), given)
        assertFalse(CarrierId.MondialRelay in prepared)
        assertEquals("", form.withPostcode(prepared, fills).deliveryPostcode)
        assertEquals(given.single(), form.offeredPostcode(given))
        assertEquals("1000", form.withPostcode(CarrierPostcodes().with(CarrierId.MondialRelay, "1000")).sentPostcode)
        assertNull(form.withPostcode(CarrierPostcodes().with(CarrierId.Dpd, "1000")).sentPostcode)

        // Nobody knew it, or the check failed: the field shows too.
        val none = answered(CarrierDetectionResponse(number, carrier = CarrierId.Unknown, asked = listOf(CarrierId("colisweb")), inputSuggested = relay))
        assertEquals(CarrierId.MondialRelay, none.suggestedCarrier)
        val unanswered = answered(
            CarrierDetectionResponse(
                number, carrier = CarrierId.Unknown, asked = listOf(CarrierId("colisweb")), unanswered = listOf(CarrierId("colisweb")),
                inputSuggested = relay,
            ),
        )
        assertTrue(unanswered.recognitionStatus is CarrierRecognition.Status.Failed)
        assertEquals(CarrierId.MondialRelay, unanswered.suggestedCarrier)

        // A carrier picked by hand, one found, several, a check still under way, an answer for another number or another
        // spelling: no suggestion, and the fields are the carrier's own.
        val picked = form.copy(carrierOverride = CarrierId("colisweb"))
        assertNull(picked.suggestedCarrier)
        assertEquals(CarrierId("colisweb"), picked.sentCarrier)
        val pickedRelay = form.copy(carrierOverride = CarrierId.MondialRelay)
        assertNull(pickedRelay.suggestedCarrier)
        assertFalse(pickedRelay.postcodeRequirement!!.isOptional)
        assertFalse(pickedRelay.canSave)
        val found = answered(CarrierDetectionResponse(number, carrier = CarrierId("colisweb"), inputSuggested = relay))
        assertNull(found.suggestedCarrier)
        assertEquals(CarrierId("colisweb"), found.sentCarrier)
        val several = answered(
            CarrierDetectionResponse(
                number, carrier = CarrierId.Unknown, recognized = listOf(CarrierId("colisweb"), CarrierId("heppner")), inputSuggested = relay,
            ),
        )
        assertNull(several.suggestedCarrier)
        assertNull(settled.suggestedCarrier)
        assertNull(answered(CarrierDetectionResponse("76434218", carrier = CarrierId.Unknown, inputSuggested = relay)).suggestedCarrier)
        assertNull(form.typing("7643 4219").suggestedCarrier)
        // Without a suggestion, an 8-digit number left on automatic has no field.
        val plain = answered(CarrierDetectionResponse(number, carrier = CarrierId.Unknown))
        assertNull(plain.suggestedCarrier)
        assertNull(plain.postcodeRequirement)
        assertFalse(plain.needsRequiredDetails)
    }

    /**
     * A carrier picked by hand that refuses an 8-digit number nobody knew (InPost) is pointed out, and the carrier the
     * check suggests with the postcode is offered instead; once picked, its own postcode field shows, required for 8
     * digits. A carrier picked by hand that may issue the number is offered nothing.
     */
    @Test
    fun aCarrierTheCheckSuggestsIsOfferedInsteadOfOnePickedByHandThatRefusesTheNumber() {
        val number = "30517294"
        val settled = addition(number, region = "PT").settling(number)
        val relay = CarrierDetectionInputSuggested(CarrierId.MondialRelay, CarrierDetectionInputSuggestedField.DpdPostcode)
        fun answered(answer: CarrierDetectionResponse) = settled.copy(recognition = settled.recognition.copy(answer = answer))
        val form = answered(CarrierDetectionResponse(number, carrier = CarrierId.Unknown, asked = listOf(CarrierId("colisweb")), inputSuggested = relay))
        val inpost = form.copy(carrierOverride = CarrierId.Inpost)
        val question = NumberRefusalRequest(trackingNumber = number, carrier = CarrierId.Inpost)
        assertEquals(question, inpost.refusalQuestion)
        // Until the server says InPost refuses it, nothing is offered.
        assertNull(inpost.offeredInstead)
        val refused = inpost.copy(refusedQuestion = question)
        assertEquals(localizer.text("add.line.refused"), refused.lineDetail(localizer))
        assertEquals(CarrierId.MondialRelay, refused.offeredInstead)
        // InPost's fields, none: Mondial Relay's postcode isn't asked for beside it.
        assertNull(refused.suggestedCarrier)
        assertNull(refused.postcodeRequirement)
        assertEquals(CarrierId.Inpost, refused.sentCarrier)
        // The check failed or asked nobody: offered too.
        val failed = answered(
            CarrierDetectionResponse(
                number, carrier = CarrierId.Unknown, asked = listOf(CarrierId("colisweb")), unanswered = listOf(CarrierId("colisweb")),
                inputSuggested = relay,
            ),
        )
        assertEquals(CarrierId.MondialRelay, failed.copy(carrierOverride = CarrierId.Inpost, refusedQuestion = question).offeredInstead)
        val unasked = answered(CarrierDetectionResponse(number, carrier = CarrierId.Unknown, inputSuggested = relay))
        assertEquals(CarrierId.MondialRelay, unasked.copy(carrierOverride = CarrierId.Inpost, refusedQuestion = question).offeredInstead)

        // Mondial Relay picked: its own postcode, required, and the parcel goes to it with the postcode and its country.
        val picked = refused.copy(carrierOverride = CarrierId.MondialRelay)
        assertNull(picked.offeredInstead)
        assertFalse(picked.postcodeRequirement!!.isOptional)
        assertFalse(picked.canSave)
        val filled = picked.copy(deliveryPostcode = "1000-001")
        assertTrue(filled.canSave)
        assertEquals(CarrierId.MondialRelay, filled.sentCarrier)
        assertEquals("1000-001", filled.sentPostcode)
        assertEquals("PT", filled.sentPostcodeCountry)
        // Mondial Relay itself refusing it is offered nothing.
        val relayRefused = picked.copy(refusedQuestion = NumberRefusalRequest(trackingNumber = number, carrier = CarrierId.MondialRelay))
        assertTrue(relayRefused.refused)
        assertNull(relayRefused.offeredInstead)

        // A carrier picked by hand that may issue the number, one the check found, or an answer that suggests nobody:
        // nothing offered.
        assertNull(form.copy(carrierOverride = CarrierId("colisweb")).offeredInstead)
        val found = answered(CarrierDetectionResponse(number, carrier = CarrierId("colisweb"), inputSuggested = relay))
            .copy(carrierOverride = CarrierId.Inpost, refusedQuestion = question)
        assertEquals(CarrierId("colisweb"), found.knownElsewhere)
        assertNull(found.offeredInstead)
        val several = answered(
            CarrierDetectionResponse(
                number, carrier = CarrierId.Unknown, recognized = listOf(CarrierId("colisweb"), CarrierId("heppner")), inputSuggested = relay,
            ),
        )
        assertNull(several.copy(carrierOverride = CarrierId.Inpost, refusedQuestion = question).offeredInstead)
        assertNull(settled.copy(carrierOverride = CarrierId.Inpost, refusedQuestion = question).offeredInstead)
        val plain = answered(CarrierDetectionResponse(number, carrier = CarrierId.Unknown))
        assertNull(plain.copy(carrierOverride = CarrierId.Inpost, refusedQuestion = question).offeredInstead)
    }

    /**
     * JT and 13 digits fit J&T and J&T China, and J&T China's tracker cannot confirm a number without the last 4 digits
     * of a phone. Once nobody knew the number, J&T China's field shows, optional, with its help naming it; the parcel
     * goes to J&T China with the digits, and on automatic without them, as before. A carrier that knows the number, or
     * one picked by hand, asks for nothing.
     */
    /**
     * Who named the carrier the parcel goes with (`carrierFrom`), kept only to count how often Peek does, as the web's
     * Add (src/components/AddParcelSheet.providers.test.tsx): the check of the carriers, the number's shape, the reader,
     * or none without a carrier.
     */
    @Test
    fun theParcelSaysWhoNamedItsCarrier() {
        fun ParcelAddition.answered(answer: CarrierDetectionResponse) = copy(recognition = recognition.copy(answer = answer))
        val number = "12345478901"
        val settled = addition(number).settling(number)
        val gls = listOf(CarrierId.GlsCh)
        // The check found it; the reader taking the one it found ("Use GLS") leaves it the check's, another is the reader's.
        val found = settled.answered(CarrierDetectionResponse(number, carrier = CarrierId.GlsCh, asked = gls))
        assertEquals(CarrierId.GlsCh, found.sentCarrier)
        assertEquals(CreatePackageRequestCarrierFrom.Recognized, found.carrierFrom)
        assertEquals(CreatePackageRequestCarrierFrom.Recognized, found.copy(carrierOverride = CarrierId.GlsCh).carrierFrom)
        assertEquals(CreatePackageRequestCarrierFrom.Reader, found.copy(carrierOverride = CarrierId.Dpd).carrierFrom)
        // Nobody knew it: it goes without a carrier, unless the reader picks one.
        val unknown = settled.answered(CarrierDetectionResponse(number, carrier = CarrierId.Unknown, asked = gls))
        assertEquals(CarrierId.Unknown, unknown.sentCarrier)
        assertEquals(CreatePackageRequestCarrierFrom.None, unknown.carrierFrom)
        assertEquals(CreatePackageRequestCarrierFrom.Reader, unknown.copy(carrierOverride = CarrierId.Dpd).carrierFrom)

        // The number's shape: a UPS number, which nobody is asked about, and a postal one the check found nobody else for.
        val ups = addition("1Z999AA10123456784").settling("1Z999AA10123456784")
        assertEquals(CarrierId.Ups, ups.sentCarrier)
        assertEquals(CreatePackageRequestCarrierFrom.Format, ups.carrierFrom)
        val postal = "RR123436785FI"
        val posted = addition(postal).settling(postal).answered(CarrierDetectionResponse(postal, carrier = CarrierId.Unknown))
        assertEquals(CarrierId.InternationalPost, posted.sentCarrier)
        assertEquals(CreatePackageRequestCarrierFrom.Format, posted.carrierFrom)

        // A carrier the check suggested for a postcode is its own once the postcode goes with it.
        val relay = CarrierDetectionInputSuggested(CarrierId.MondialRelay, CarrierDetectionInputSuggestedField.DpdPostcode)
        val suggested = addition("76434219", region = "BE").settling("76434219")
            .answered(CarrierDetectionResponse("76434219", carrier = CarrierId.Unknown, inputSuggested = relay))
        assertEquals(CreatePackageRequestCarrierFrom.None, suggested.carrierFrom)
        assertEquals(CarrierId.MondialRelay, suggested.copy(deliveryPostcode = "1000").sentCarrier)
        assertEquals(CreatePackageRequestCarrierFrom.Recognized, suggested.copy(deliveryPostcode = "1000").carrierFrom)

        // J&T China for the phone's digits: the check's when its answer suggested it, the shape's when only the number did.
        val jt = "JT0805136742918"
        val shapedJt = addition(jt).settling(jt).answered(CarrierDetectionResponse(jt, carrier = CarrierId.Unknown, asked = listOf(CarrierId.JAndT)))
            .copy(phoneDigits = "0123")
        assertEquals(CarrierId.JAndTCn, shapedJt.sentCarrier)
        assertEquals(CreatePackageRequestCarrierFrom.Format, shapedJt.carrierFrom)
        val askedJt = shapedJt.answered(
            CarrierDetectionResponse(
                jt, carrier = CarrierId.Unknown, asked = listOf(CarrierId.JAndT),
                inputSuggested = CarrierDetectionInputSuggested(CarrierId.JAndTCn, CarrierDetectionInputSuggestedField.PhoneDigits),
            ),
        )
        assertEquals(CarrierId.JAndTCn, askedJt.sentCarrier)
        assertEquals(CreatePackageRequestCarrierFrom.Recognized, askedJt.carrierFrom)

        // An Amazon number: the check's once it confirmed Amazon Shipping, the shape's otherwise.
        val amazon = "FR4829173650"
        val logistics = addition(amazon).settling(amazon)
        assertEquals(CarrierId.AmazonLogistics, logistics.sentCarrier)
        assertEquals(CreatePackageRequestCarrierFrom.Format, logistics.carrierFrom)
        val shipping = logistics.copy(
            verifiedCarrier = CarrierDetectionResponse(amazon, CarrierDetectionResponseAmazonShippingStatus.Available, CarrierId.AmazonShipping),
        )
        assertEquals(CarrierId.AmazonShipping, shipping.sentCarrier)
        assertEquals(CreatePackageRequestCarrierFrom.Recognized, shipping.carrierFrom)
    }

    @Test
    fun aCarrierThatShowsTheNumberOnlyWithThePhonesDigitsIsSuggestedOnceNobodyKnewIt() {
        val number = "JT0805136742918"
        val settled = addition(number).settling(number)
        fun answered(answer: CarrierDetectionResponse) = settled.copy(recognition = settled.recognition.copy(answer = answer))
        // Not before the check has settled.
        assertTrue(settled.recognitionStatus is CarrierRecognition.Status.Asking)
        assertNull(settled.suggestedCarrier)
        assertNull(settled.phoneDigitsRequirement)

        val form = answered(CarrierDetectionResponse(number, carrier = CarrierId.Unknown, asked = listOf(CarrierId.JAndT)))
        assertTrue(form.recognitionStatus is CarrierRecognition.Status.NotFound)
        assertEquals(CarrierId.JAndTCn, form.suggestedCarrier)
        assertEquals(CarrierId.JAndTCn, form.inputCarrier)
        assertEquals(CarrierId.Unknown, form.resolvedCarrier)
        assertEquals(localizer.text("add.detect"), form.lineName(localizer))
        assertEquals(listOf(CarrierRequirement.Field.PhoneDigits), form.requirements.map { it.field })
        assertTrue(form.phoneDigitsRequirement!!.isOptional)
        assertTrue(form.needsRequiredDetails)
        assertNull(form.postcodeRequirement)

        // Without the digits, on automatic with nothing else.
        assertTrue(form.canSave)
        assertEquals(CarrierId.Unknown, form.sentCarrier)
        assertNull(form.sentPhoneDigits)
        // With them, J&T China's.
        val filled = form.copy(phoneDigits = "0123")
        assertTrue(filled.canSave)
        assertEquals(CarrierId.JAndTCn, filled.sentCarrier)
        assertEquals("0123", filled.sentPhoneDigits)
        assertFalse(form.copy(phoneDigits = "01").canSave)

        // The check failed, or asked nobody: the field shows too.
        val failed = answered(
            CarrierDetectionResponse(number, carrier = CarrierId.Unknown, asked = listOf(CarrierId.JAndT), unanswered = listOf(CarrierId.JAndT)),
        )
        assertTrue(failed.recognitionStatus is CarrierRecognition.Status.Failed)
        assertEquals(CarrierId.JAndTCn, failed.suggestedCarrier)
        assertEquals(CarrierId.JAndTCn, answered(CarrierDetectionResponse(number, carrier = CarrierId.Unknown)).suggestedCarrier)

        // J&T knows it: its own fields, none.
        val known = answered(CarrierDetectionResponse(number, carrier = CarrierId.JAndT, asked = listOf(CarrierId.JAndT)))
        assertNull(known.suggestedCarrier)
        assertNull(known.phoneDigitsRequirement)
        assertEquals(CarrierId.JAndT, known.copy(phoneDigits = "0123").sentCarrier)
        assertNull(known.copy(phoneDigits = "0123").sentPhoneDigits)
        // Picked by hand: J&T's own fields, none; J&T China's, its field as the carrier's own.
        val picked = form.copy(carrierOverride = CarrierId.JAndT, phoneDigits = "0123")
        assertNull(picked.suggestedCarrier)
        assertNull(picked.phoneDigitsRequirement)
        assertEquals(CarrierId.JAndT, picked.sentCarrier)
        val china = form.copy(carrierOverride = CarrierId.JAndTCn)
        assertNull(china.suggestedCarrier)
        assertTrue(china.phoneDigitsRequirement!!.isOptional)
        assertEquals(CarrierId.JAndTCn, china.sentCarrier)
    }

    /** trans-o-flex takes a parcel's postcode and house number together, which go with it in place of a link. */
    @Test
    fun theDeliveryAddressGoesWithTheParcelInPlaceOfALink() {
        val number = "9000000001"
        val form = addition(number).copy(carrierOverride = CarrierId.TransOFlex)
        assertEquals(listOf(CarrierRequirement.Field.DpdPostcode, CarrierRequirement.Field.HouseNumber), form.requirements.map { it.field })
        assertTrue(form.needsRequiredDetails)
        assertEquals(ParcelAddition.Field.DeliveryPostcode, form.nextField)
        // Left empty, the parcel is added without: its page asks again.
        assertTrue(form.canSave)
        assertNull(form.sentDeliveryAddress)
        assertNull(form.sentTrackingUrl)

        val half = form.copy(addressInput = form.typingAddressPostcode("10115"))
        assertEquals("10115", half.fieldPostcode)
        assertFalse(half.canSave)
        assertEquals(ParcelAddition.Field.HouseNumber, half.nextField)
        assertFalse(half.copy(addressInput = half.typingHouseNumber("Musterweg")).canSave)
        val whole = half.copy(addressInput = half.typingHouseNumber("12a"))
        assertTrue(whole.canSave)
        assertEquals(ParcelAddition.Field.Label, whole.nextField)
        assertEquals(DeliveryAddress(postcode = "10115", houseNumber = "12a"), whole.sentDeliveryAddress)
        // The postcode goes with the address alone.
        assertNull(whole.sentPostcode)
        assertNull(whole.sentTrackingUrl)
        assertNull(whole.copy(carrierOverride = CarrierId.Dhl).sentDeliveryAddress)

        // A pasted link that carries the address asks for nothing, one without the house number still does.
        val link = "https://www.trans-o-flex.com/sendungsverfolgung/tracking?ref=$number&type=ref&zip=10115"
        val complete = addition("$link&streetno=12a")
        assertEquals(CarrierId.TransOFlex, complete.sentCarrier)
        assertEquals(emptyList<CarrierRequirement>(), complete.requirements)
        assertEquals("$link&streetno=12a", complete.sentTrackingUrl)
        assertNull(complete.sentDeliveryAddress)
        val lacking = addition(link)
        assertEquals("10115", lacking.fieldPostcode)
        assertEquals(link, lacking.sentTrackingUrl)
        val filled = lacking.copy(addressInput = lacking.typingHouseNumber("12a"))
        assertEquals(DeliveryAddress(postcode = "10115", houseNumber = "12a"), filled.sentDeliveryAddress)
        assertNull(filled.sentTrackingUrl)
    }

    /**
     * trans-o-flex's barcode carries its postcode: while nobody knows the number, Add offers the house number's field, and
     * the parcel goes under trans-o-flex only with one.
     */
    @Test
    fun theHouseNumberOfABarcodeNobodyKnowsIsOfferedAndSentOnlyOnceTyped() {
        val number = "123456789012345674910115"
        val settled = addition(number, region = "DE").settling(number)
        assertNull(settled.houseNumberRequirement)
        val form = settled.copy(
            recognition = settled.recognition.copy(answer = CarrierDetectionResponse(number, carrier = CarrierId.Unknown, asked = listOf(CarrierId.Dhl))),
        )
        assertEquals(CarrierId.TransOFlex, form.suggestedCarrier)
        assertEquals(listOf(CarrierRequirement.Field.HouseNumber), form.requirements.map { it.field })
        assertTrue(form.houseNumberRequirement!!.isOptional)
        // Without one, on automatic with nothing else.
        assertTrue(form.canSave)
        assertEquals(CarrierId.Unknown, form.sentCarrier)
        assertNull(form.sentDeliveryAddress)
        assertFalse(form.copy(addressInput = form.typingHouseNumber("Musterweg")).canSave)
        val filled = form.copy(addressInput = form.typingHouseNumber(" 12a "))
        assertEquals(CarrierId.TransOFlex, filled.sentCarrier)
        assertEquals(DeliveryAddress(houseNumber = "12a"), filled.sentDeliveryAddress)
        assertEquals(CreatePackageRequestCarrierFrom.Format, filled.carrierFrom)
        assertNull(filled.sentTrackingUrl)
    }

    /**
     * The carrier the check suggests with the last 4 digits of a phone (`inputSuggested`) comes before the one the
     * number's shape points to, which stays for a check that suggests none. Synthetic: the check names J&T Mexico, which
     * a JT number's shape doesn't, to tell the two apart. A carrier that knows the number leaves the suggestion unread.
     */
    @Test
    fun theCarrierTheCheckSuggestsWithThePhonesDigitsComesBeforeTheOneTheShapePointsTo() {
        val number = "JT0805136742918"
        val settled = addition(number).settling(number)
        fun answered(answer: CarrierDetectionResponse) = settled.copy(recognition = settled.recognition.copy(answer = answer))
        val mexico = CarrierDetectionInputSuggested(CarrierId.JAndTMx, CarrierDetectionInputSuggestedField.PhoneDigits)

        val form = answered(CarrierDetectionResponse(number, carrier = CarrierId.Unknown, asked = listOf(CarrierId.JAndT), inputSuggested = mexico))
        assertTrue(form.recognitionStatus is CarrierRecognition.Status.NotFound)
        assertEquals(CarrierId.JAndTMx, form.suggestedCarrier)
        assertEquals(CarrierId.JAndTMx, form.inputCarrier)
        assertEquals(listOf(CarrierRequirement.Field.PhoneDigits), form.requirements.map { it.field })
        assertTrue(form.phoneDigitsRequirement!!.isOptional)
        assertEquals(CarrierId.Unknown, form.sentCarrier)
        val filled = form.copy(phoneDigits = "0123")
        assertEquals(CarrierId.JAndTMx, filled.sentCarrier)
        assertEquals("0123", filled.sentPhoneDigits)

        // None suggested: the one the shape points to.
        assertEquals(CarrierId.JAndTCn, answered(CarrierDetectionResponse(number, carrier = CarrierId.Unknown, asked = listOf(CarrierId.JAndT))).suggestedCarrier)
        // J&T knows it.
        val known = answered(CarrierDetectionResponse(number, carrier = CarrierId.JAndT, asked = listOf(CarrierId.JAndT), inputSuggested = mexico))
        assertNull(known.suggestedCarrier)
        assertNull(known.phoneDigitsRequirement)
    }

    /**
     * Each carrier's postcode is its own, as the web's `carrierPostcodes`: a required field starts from the last postcode
     * given, PostNL's optional one for a 3S number is only offered, and one typed for a carrier never shows or goes
     * with another, which shows its own again.
     */
    @Test
    fun eachCarrierKeepsItsOwnPostcodeARequiredOneFilledAnOptionalOneOffered() {
        val given = listOf(GivenPostcode(carrier = CarrierId.Dpd, postcode = "1234 AB"))
        val postnl = addition("3SABCD826405193")
        assertEquals(CarrierId.SpringGDS, postnl.resolvedCarrier)
        assertTrue(postnl.postcodeRequirement!!.isOptional)
        val packs = postnl.copy(carrierOverride = CarrierId("packs"))
        assertFalse(packs.postcodeRequirement!!.isOptional)
        fun ParcelAddition.prepared(postcodes: CarrierPostcodes, fills: Map<CarrierId, PostcodeFill> = emptyMap()) =
            preparePostcode(postcodes, fills, given)

        // A required postcode starts from the last given that fits.
        val (filled, fills) = packs.prepared(CarrierPostcodes())
        assertEquals("1234 AB", packs.withPostcode(filled).deliveryPostcode)
        assertTrue(fills.getValue(CarrierId("packs")).holds("1234 AB"))
        assertEquals("1234 AB", packs.withPostcode(filled).sentPostcode)

        // PostNL's optional one stays empty, that postcode offered, and nothing goes with the parcel.
        val (offered, offeredFills) = postnl.prepared(filled, fills)
        val shown = postnl.withPostcode(offered)
        assertEquals("", shown.deliveryPostcode)
        assertNull("Packs' fill is Packs' own", offeredFills[CarrierId.SpringGDS])
        assertEquals("1234 AB", PostcodeFill().offering(shown.previousPostcode(shown.postcodeRequirement!!, given)))
        assertEquals("", shown.sentPostcode)
        assertTrue(shown.canSave)
        // Accepted, it is PostNL's, and goes with the parcel.
        val accepted = offered.with(CarrierId.SpringGDS, "1234 AB")
        assertEquals("1234 AB", postnl.withPostcode(accepted).sentPostcode)

        // One typed for PostNL is not Packs', which starts from the one given; back on PostNL, it is there again.
        val typed = CarrierPostcodes().with(CarrierId.SpringGDS, "1011 CD")
        val (other, _) = packs.prepared(typed)
        assertEquals("1234 AB", packs.withPostcode(other).deliveryPostcode)
        val (back, _) = postnl.prepared(other.with(CarrierId("packs"), "2000 EF"))
        assertEquals("1011 CD", postnl.withPostcode(back).sentPostcode)
        assertEquals("2000 EF", packs.withPostcode(back).deliveryPostcode)
        // A carrier with no postcode field sends none, whatever another's holds.
        assertNull(addition("1Z999AA10123456784").withPostcode(back).sentPostcode)

        // A field emptied stays so: the postcode given before doesn't fill it again.
        val (emptied, _) = packs.prepared(CarrierPostcodes().with(CarrierId("packs"), ""))
        assertEquals("", packs.withPostcode(emptied).deliveryPostcode)
        assertFalse(packs.withPostcode(emptied).canSave)
        // A carrier's field filled earlier can still forget what it was filled with as its carrier comes back.
        val (own, ownFills) = packs.prepared(filled, fills)
        assertEquals("1234 AB", packs.withPostcode(own).deliveryPostcode)
        assertTrue(ownFills.getValue(CarrierId("packs")).holds("1234 AB"))
        // One typed by hand stays the reader's own, though it is the postcode given before and another field was
        // filled with it.
        val (typedOwn, typedFills) =
            packs.prepared(CarrierPostcodes().with(CarrierId("packs"), "1234 AB"), mapOf(CarrierId.SpringGDS to PostcodeFill("1234 AB")))
        assertEquals("1234 AB", packs.withPostcode(typedOwn).deliveryPostcode)
        assertNull(typedFills[CarrierId("packs")])
    }

    /**
     * The postcode a pasted link of the carrier's own holds fills its field, an optional one too, ahead of the one a
     * required field started from, until the reader types there.
     */
    @Test
    fun aPastedLinksPostcodeFillsTheFieldUntilOneIsTyped() {
        // Made-up numbers and postcodes.
        val given = listOf(GivenPostcode(carrier = CarrierId.Dpd, postcode = "1011 CD"))
        val id = CarrierId("packs")
        val packs = addition("https://www.packs.nl/tracktrace?zendingnr=40283715&postcode=1234AB")
        assertEquals(id, packs.inputCarrier)
        assertEquals("1234AB", packs.linkedPostcode)
        val (started, fills) = packs.preparePostcode(CarrierPostcodes(), emptyMap(), given)
        assertEquals("1234AB", packs.withPostcode(started, fills).sentPostcode)
        assertTrue(packs.withPostcode(started, fills).canSave)

        // Typed over, even with the postcode the field had started from, it is the reader's own.
        val (retyped, own) = packs.typingPostcode("1011 CD", started, fills)
        assertEquals("1011 CD", packs.withPostcode(retyped, own).sentPostcode)
        val (emptied, none) = packs.typingPostcode("", started, fills)
        assertEquals("", packs.withPostcode(emptied, none).deliveryPostcode)

        // An optional field starts from it as well, and offers none given before.
        val trunkrs = addition("https://parcel.trunkrs.nl/400000001/5678EF")
        assertTrue(trunkrs.postcodeRequirement!!.isOptional)
        val shown = trunkrs.withPostcode(CarrierPostcodes())
        assertEquals("5678EF", shown.sentPostcode)
        assertNull(shown.offeredPostcode(given))

        // Another carrier's field takes nothing from the link.
        assertNull(packs.copy(carrierOverride = CarrierId("transmission")).linkedPostcode)
        // Nor does a number with a postcode beside it.
        assertNull(addition("Trunkrs 400000001 5678EF").linkedPostcode)
    }

    /**
     * A postcode given before brings the country it was given from to a field that reads it: a Belgian one fills Mondial
     * Relay's field as a Belgian one on a French phone, while the field holds it, and once the reader names a country,
     * only a postcode given from there fills the field.
     */
    @Test
    fun aPostcodeGivenBeforeBringsTheCountryItWasGivenFrom() {
        val relay = addition("76434219", region = "FR").copy(carrierOverride = CarrierId.MondialRelay)
        val postnl = addition("3SABCD826405193", region = "FR")
        val belgian = listOf(GivenPostcode(CarrierId.SpringGDS, "1000", "BE"))
        val (filled, fills) = relay.preparePostcode(CarrierPostcodes(), emptyMap(), belgian)
        val shown = relay.withPostcode(filled, fills)
        assertEquals("1000", shown.deliveryPostcode)
        assertEquals("BE", shown.postcodeCountry)
        assertEquals("BE", shown.sentPostcodeCountry)
        // Typed over, the field starts where it did again.
        assertEquals("FR", relay.withPostcode(filled.with(CarrierId.MondialRelay, "75001"), fills).postcodeCountry)

        // Offered to an optional field, it brings its country.
        assertEquals(belgian.single(), postnl.withPostcode(CarrierPostcodes()).offeredPostcode(belgian))

        // Once the reader names a country, only a postcode given from it fills the field.
        val chosen = CarrierPostcodes().withCountry(CarrierId.MondialRelay, "LU")
        val (none, _) = relay.withPostcode(chosen).preparePostcode(chosen, emptyMap(), belgian)
        assertFalse(CarrierId.MondialRelay in none)
        val luxembourg = belgian + GivenPostcode(CarrierId.MondialRelay, "1009", "LU")
        val (fromThere, _) = relay.withPostcode(chosen).preparePostcode(chosen, emptyMap(), luxembourg)
        assertEquals("1009", fromThere[CarrierId.MondialRelay])
    }

    /**
     * A postcode given to a carrier that reads it alone and takes any country's, such as DPD Switzerland or DHL Germany,
     * says nothing of its country: a field that reads the country neither starts from it nor offers it. One given to a
     * carrier that takes only its own country's, such as DPD Germany, is from there.
     */
    @Test
    fun aPostcodeGivenToACarrierThatTakesAnyCountrysPostcodeBringsNoCountry() {
        val relay = addition("76434219", region = "FR").copy(carrierOverride = CarrierId.MondialRelay)
        val postnl = addition("3SABCD826405193", region = "FR")
        for (carrier in listOf(CarrierId.Dpd, CarrierId.Dhl)) {
            val french = listOf(GivenPostcode(carrier, "75001"))
            val (filled, fills) = relay.preparePostcode(CarrierPostcodes(), emptyMap(), french)
            val shown = relay.withPostcode(filled, fills)
            assertEquals(carrier.rawValue, "", shown.deliveryPostcode)
            assertEquals(carrier.rawValue, "FR", shown.postcodeCountry)
            assertNull(carrier.rawValue, postnl.withPostcode(CarrierPostcodes()).offeredPostcode(french))
        }

        val german = listOf(GivenPostcode(CarrierId("dpd-de"), "10115"))
        val (filled, fills) = relay.preparePostcode(CarrierPostcodes(), emptyMap(), german)
        val shown = relay.withPostcode(filled, fills)
        assertEquals("10115", shown.deliveryPostcode)
        assertEquals("DE", shown.postcodeCountry)
        assertEquals(GivenPostcode(CarrierId("dpd-de"), "10115", "DE"), postnl.withPostcode(CarrierPostcodes()).offeredPostcode(german))

        // A country recorded with it still wins.
        val recorded = listOf(GivenPostcode(CarrierId.Dpd, "75001", "FR"))
        val (kept, keptFills) = relay.copy(region = "BE").preparePostcode(CarrierPostcodes(), emptyMap(), recorded)
        assertEquals("75001", relay.withPostcode(kept, keptFills).deliveryPostcode)
        assertEquals("FR", relay.copy(region = "BE").withPostcode(kept, keptFills).postcodeCountry)
        // A field that reads the postcode alone takes it as before.
        val gls = addition("999999999916").copy(carrierOverride = CarrierId.GlsCh)
        val (swiss, _) = gls.preparePostcode(CarrierPostcodes(), emptyMap(), listOf(GivenPostcode(CarrierId.Dpd, "8004")))
        assertEquals("8004", gls.withPostcode(swiss).deliveryPostcode)
    }

    @Test
    fun aForgottenPostcodeLeavesEveryCarriersFieldAndThePostcodesAreKeptAsText() {
        val postcodes = CarrierPostcodes()
            .with(CarrierId.SpringGDS, "1234 AB").with(CarrierId("packs"), "1234ab").with(CarrierId.GlsCh, "3011")
        val forgotten = postcodes.without("1234 AB")
        assertEquals(CarrierPostcodes().with(CarrierId.GlsCh, "3011"), forgotten)
        // Gone, not emptied: a required field fills again from what is left when its carrier comes back.
        assertFalse(CarrierId("packs") in forgotten)

        val emptied = postcodes.with(CarrierId.Dpd, "")
        assertEquals(emptied, CarrierPostcodes.from(emptied.kept))
        assertEquals(CarrierPostcodes(), CarrierPostcodes.from(emptyList()))
        // What each carrier's field was filled with is kept as text too.
        val fills = mapOf(
            CarrierId("packs") to PostcodeFill("1234 AB"), CarrierId.SpringGDS to PostcodeFill(forgotten = true),
            CarrierId.MondialRelay to PostcodeFill("1000", country = "BE"),
        )
        assertEquals(fills, PostcodeFill.from(PostcodeFill.kept(fills), PostcodeFill.keptCountries(fills)))
        assertEquals(emptyMap<CarrierId, PostcodeFill>(), PostcodeFill.from(emptyList()))
    }

    /**
     * The country chosen beside a carrier's postcode is that carrier's alone, as the web's `postcodeCountryChoices`:
     * another carrier's field starts where it starts, going back shows the one chosen, and the country sent is the
     * carrier in play's.
     */
    @Test
    fun eachCarrierKeepsTheCountryChosenBesideItsPostcode() {
        val relay = addition("76434219").copy(carrierOverride = CarrierId.MondialRelay)
        val postnl = addition("3SABCD826405193")
        assertEquals(CarrierId.SpringGDS, postnl.resolvedCarrier)
        assertEquals("CH", postnl.withPostcode(CarrierPostcodes()).offeredPostcodeCountry)

        val belgium = CarrierPostcodes().withCountry(CarrierId.MondialRelay, "BE").with(CarrierId.MondialRelay, "1000")
        assertEquals("BE", relay.withPostcode(belgium).offeredPostcodeCountry)
        assertEquals("BE", relay.withPostcode(belgium).sentPostcodeCountry)
        // PostNL's takes Belgium too, but starts on the phone's country: Mondial Relay's choice is not its own.
        assertEquals("CH", postnl.withPostcode(belgium).offeredPostcodeCountry)
        assertEquals("CH", postnl.withPostcode(belgium.with(CarrierId.SpringGDS, "8000")).sentPostcodeCountry)

        val both = belgium.withCountry(CarrierId.SpringGDS, "AT").with(CarrierId.SpringGDS, "1010")
        assertEquals("AT", postnl.withPostcode(both).offeredPostcodeCountry)
        assertEquals("AT", postnl.withPostcode(both).sentPostcodeCountry)
        // Back on Mondial Relay, its own choice; a carrier given none starts where its field does.
        assertEquals("BE", relay.withPostcode(both).sentPostcodeCountry)
        assertEquals("FR", addition("76434219", region = "FR").copy(carrierOverride = CarrierId.MondialRelay)
            .withPostcode(CarrierPostcodes().withCountry(CarrierId.SpringGDS, "BE")).offeredPostcodeCountry)

        // A postcode forgotten leaves the countries chosen; the window keeps them with the postcodes.
        assertEquals(both.countries, both.without("1000").countries)
        assertEquals(both, CarrierPostcodes.from(both.kept, both.keptCountries))
        assertEquals(listOf("mondial-relay", "BE", "spring-gds", "AT"), both.keptCountries)
    }

    @Test
    fun theFieldSettlesOnTheNumberAPasteOrADraftNames() {
        val form = addition("").typing("1Z999AA10123456784").settling("1Z999AA10123456784")
        assertTrue(form.settled)
        assertEquals("1Z999AA10123456784", form.recognition.settledNumber)
        assertFalse(form.typing("1Z999AA1012345678").settled)
    }

    @Test
    fun carrierNamesAreAListInTheAppsLanguage() {
        val carriers = listOf(CarrierId.GlsCh, CarrierId.GlsDe, CarrierId.Dpd)
        val names = carriers.map { catalog.info(it, AppLanguage.En).displayName }
        val form = addition("")
        assertEquals("${names[0]}, ${names[1]}, and ${names[2]}", form.carrierNames(carriers, localizer))
        val german = Localizer(AppLanguage.De)
        val germanNames = carriers.map { catalog.info(it, AppLanguage.De).displayName }
        assertEquals("${germanNames[0]}, ${germanNames[1]} und ${germanNames[2]}", form.carrierNames(carriers, german))
    }

    @Test
    fun theNameTakesEightyCharactersCountedAsTheReaderSeesThem() {
        assertEquals("a".repeat(80), ParcelAddition.label("a".repeat(81)))
        // A flag is one character of two code points: the eightieth whole, nothing after it.
        val flags = "\uD83C\uDDE8\uD83C\uDDED".repeat(81)
        assertEquals("\uD83C\uDDE8\uD83C\uDDED".repeat(80), ParcelAddition.label(flags))
        assertEquals("Shoes", ParcelAddition.label("Shoes"))
    }

    @Test
    fun aPasteOpensAddWithItsTextTrimmedAndCutToWhatAddTakes() {
        assertEquals("1Z999AA10123456784", FirstParcelRequest.Paste(" 1Z999AA10123456784\n").draft)
        assertNull(FirstParcelRequest.Paste(" \n ").draft)
        assertNull(FirstParcelRequest.Paste("").draft)
        assertEquals(FirstParcelRequest.pasteLimit, FirstParcelRequest.Paste("x".repeat(FirstParcelRequest.pasteLimit + 5)).draft?.length)
    }

    @Test
    fun theChecksAnswersAreKeptAsTextAndReadBack() {
        val answer = CarrierDetectionResponse(
            "12345478901", CarrierDetectionResponseAmazonShippingStatus.Unavailable, carrier = CarrierId.GlsCh,
            recognized = listOf(CarrierId.GlsCh, CarrierId.GlsDe), asked = listOf(CarrierId.GlsCh), unanswered = listOf(CarrierId.GlsDe),
        )
        assertEquals(answer, ParcelAddition.answer(ParcelAddition.keptAnswer(answer)))
        val question = NumberRefusalRequest("12345478901", CarrierId.Dpd)
        assertEquals(question, ParcelAddition.question(ParcelAddition.keptQuestion(question)))
        assertNull(ParcelAddition.answer("not an answer"))
        assertNull(ParcelAddition.question("{}"))
    }

    @Test
    fun whatTheFieldTakesIsCutToThePasteLimitCountedAsTheReaderSeesCharacters() {
        assertEquals(" 1Z999AA10123456784\n", FirstParcelRequest.taken(" 1Z999AA10123456784\n"))
        assertEquals("x".repeat(FirstParcelRequest.pasteLimit), FirstParcelRequest.taken("x".repeat(FirstParcelRequest.pasteLimit * 100)))
        // A flag is one character of two code points: the last one whole, nothing after it.
        val flag = "\uD83C\uDDE8\uD83C\uDDED"
        assertEquals(flag.repeat(FirstParcelRequest.pasteLimit), FirstParcelRequest.taken(flag.repeat(FirstParcelRequest.pasteLimit + 1)))
    }

    @Test
    fun theTrackingFieldHoldsAllAShareBringsAndAddsOwnPasteTakesAsMuchTrimmed() {
        val shared = "x".repeat(SharedContent.textLimit)
        assertEquals(shared, ParcelAddition.tracking(shared))
        assertEquals(shared, ParcelAddition.tracking(shared + "y"))
        // A flag is one character of two code points: the last one whole, nothing after it.
        val flag = "\uD83C\uDDE8\uD83C\uDDED"
        assertEquals(flag.repeat(ParcelAddition.TRACKING_LIMIT), ParcelAddition.tracking(flag.repeat(ParcelAddition.TRACKING_LIMIT + 1)))
        // Add's paste, where the first screen's takes FirstParcelRequest.pasteLimit.
        assertEquals("1Z999AA10123456784", ParcelAddition.pasted(" 1Z999AA10123456784\n"))
        assertNull(ParcelAddition.pasted(" \n "))
        assertNull(ParcelAddition.pasted(""))
        assertEquals(ParcelAddition.TRACKING_LIMIT, ParcelAddition.pasted(" " + "x".repeat(ParcelAddition.TRACKING_LIMIT + 5))?.length)
    }

    @Test
    fun aScanDeliversTheFirstBarcodeWithAPayloadTrimmedAndNothingAfterIt() {
        val scan = AddParcelView.FirstScan()
        // A barcode with no text, or only spaces and newlines, delivers nothing and leaves the next one to.
        assertNull(scan.read(emptyList()))
        assertNull(scan.read(listOf(null, " \n\t\u3000")))
        // Of two read at once, the first with a payload.
        assertEquals("TESTSCAN0001", scan.read(listOf("", " TESTSCAN0001\n", "TESTSCAN0002")))
        // Once delivered, nothing more: the same barcode read again, nor another.
        assertNull(scan.read(listOf("TESTSCAN0001")))
        assertNull(scan.read(listOf("TESTSCAN0003")))
        // Each scanner delivers its own first.
        assertEquals("TESTSCAN0003", AddParcelView.FirstScan().read(listOf("TESTSCAN0003")))
    }
}
