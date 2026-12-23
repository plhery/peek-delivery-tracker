package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.CreatePackageRequest
import com.plhery.peekdeliverytracker.core.api.DeliveryAddress
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/** The postcode and house number trans-o-flex needs together, as `addressForm` in src/lib/carriers.test.ts. */
class CarrierAddressFormTests {
    private val catalog = CarrierCatalog(cacheFile = null)

    private fun form(postcode: String? = null, houseNumber: String? = null, number: String = REFERENCE, link: String? = null) =
        catalog.addressForm(CarrierId.TransOFlex, number, link, TypedAddress(postcode, houseNumber))

    @Test
    fun asksForThePostcodeAndTheHouseNumberTogether() {
        val empty = form()!!
        assertEquals(listOf(CarrierRequirement.Field.DpdPostcode, CarrierRequirement.Field.HouseNumber), empty.requirements.map { it.field })
        assertTrue(empty.requirements.all { it.isOptional })
        assertTrue(empty.together)
        assertEquals(listOf("", ""), listOf(empty.postcode, empty.houseNumber))
        assertFalse(empty.given)
        assertNull(empty.deliveryAddress)
        assertNull(empty.trackingUrl)
        // One of the two finds nothing: each is needed as soon as the other is there.
        for (half in listOf(form("10115"), form(null, "12a"))) {
            assertEquals(listOf(false, false), half!!.requirements.map { it.isOptional })
            assertNull(half.deliveryAddress)
        }
        assertEquals(DeliveryAddress(postcode = "10115", houseNumber = "12a"), form(" 10115 ", " 12a ")!!.deliveryAddress)
        assertEquals(DeliveryAddress(postcode = "10115", houseNumber = "12 a"), form("10115", "12  a")!!.deliveryAddress)
        // No address has it: nothing goes with the parcel.
        for (wrong in listOf("Musterweg", "12a, Musterweg", "123456")) {
            val typed = form("10115", wrong)!!
            assertNull(wrong, typed.deliveryAddress)
            assertFalse(wrong, typed.requirements.last().isSatisfied(wrong))
        }
        assertNull(form("101", "12a")!!.deliveryAddress)
    }

    @Test
    fun aNumberThatCarriesItsPostcodeAsksForTheHouseNumberAlone() {
        for (number in listOf(BARCODE, "12345678901-2345674910115", "1234 5678 9012 3456 7491 0115")) {
            val alone = form(null, "7", number)!!
            assertEquals(listOf(CarrierRequirement.Field.HouseNumber), alone.requirements.map { it.field })
            assertFalse(alone.together)
            assertEquals(DeliveryAddress(houseNumber = "7"), alone.deliveryAddress)
        }
        // Any other carrier has no such form.
        for (carrier in catalog.definitions.keys.filter { it != CarrierId.TransOFlex }) {
            assertNull(carrier.rawValue, catalog.addressForm(carrier, REFERENCE, null, TypedAddress()))
        }
    }

    @Test
    fun showsWhatTheParcelsLinkCarriesAndKeepsItUntilSomethingIsTyped() {
        val kept = link("ref=$REFERENCE&type=ref&zip=10115&streetno=12+a")
        val given = form(link = kept)!!
        assertEquals(listOf("10115", "12 a"), listOf(given.postcode, given.houseNumber))
        assertTrue(given.given)
        assertTrue(given.requirements.all { it.isOptional })
        assertNull(given.deliveryAddress)
        assertEquals(kept, given.trackingUrl)
        // Another house number sends the whole address, and no link beside it.
        assertEquals(DeliveryAddress(postcode = "10115", houseNumber = "14"), form(null, "14", link = kept)!!.deliveryAddress)
        assertNull(form(null, "14", link = kept)!!.trackingUrl)
        // Emptied, the parcel keeps no address; with one of the two left, the other is still wanted.
        assertNull(form("", "", link = kept)!!.trackingUrl)
        assertNull(form("", "", link = kept)!!.deliveryAddress)
        assertEquals(listOf(false, false), form(null, "", link = kept)!!.requirements.map { it.isOptional })

        // A shipper's link with the postcode alone still lacks the house number, and stays while the address isn't whole.
        val lacking = link("ref=$REFERENCE&type=ref&zip=10115")
        assertFalse(form(link = lacking)!!.given)
        assertEquals("10115", form(link = lacking)!!.postcode)
        for ((postcode, house) in listOf(null to "", "10115 " to null, "10117" to null)) {
            assertEquals(lacking, form(postcode, house, link = lacking)!!.trackingUrl)
            assertNull(form(postcode, house, link = lacking)!!.deliveryAddress)
        }
        // A field put back as the link has it, or emptied again, changes nothing.
        assertTrue(form("10115 ", "", link = lacking)!!.requirements.all { it.isOptional })
        assertTrue(form(number = BARCODE, link = link("ref=$BARCODE&type=barcode&streetno=7"))!!.given)
        // A link to another parcel's address is not this one's.
        assertEquals("", form(link = link("ref=9000000002&type=ref&zip=10115&streetno=12a"))!!.houseNumber)
    }

    @Test
    fun theDemoWritesTheAddressIntoTheCarriersOwnLink() {
        val address = DeliveryAddress(postcode = "10115", houseNumber = "12a")
        assertEquals(link("ref=$REFERENCE&type=ref&zip=10115&streetno=12a"), catalog.addressLink(CarrierId.TransOFlex, "90000 00001", address))
        assertNull(catalog.addressLink(CarrierId.TransOFlex, REFERENCE, DeliveryAddress(houseNumber = "12a")))
        assertNull(catalog.addressLink(CarrierId.Dhl, REFERENCE, address))
        val demo = DemoRepository(MemoryDefaults(), language = { AppLanguage.En })
        val added = demo.add(CreatePackageRequest(trackingNumber = REFERENCE, label = "", carrier = CarrierId.TransOFlex))
        assertNull(added.trackingUrl)
        val changed = demo.changeCarrier(added.id, CarrierId.TransOFlex, null, null, null, deliveryAddress = address)
        assertEquals(link("ref=$REFERENCE&type=ref&zip=10115&streetno=12a"), changed.trackingUrl)
        assertNull(changed.dpdPostcode)
    }

    /**
     * The one candidate whose barcode carries its postcode, so its house number is all it takes; a reference needs both,
     * which no suggestion asks for.
     */
    @Test
    fun oneCandidateMayShowItsBarcodeWithTheHouseNumberAlone() {
        assertEquals(CarrierId.TransOFlex, catalog.houseNumberCandidate(listOf(CarrierId.TransOFlex, CarrierId.Inpost), BARCODE)?.first)
        assertNull(catalog.houseNumberCandidate(listOf(CarrierId.Ciblex, CarrierId.Inpost), BARCODE))
        assertNull(catalog.houseNumberCandidate(listOf(CarrierId.TransOFlex), REFERENCE))
    }

    /** What was typed of an address stays with its carrier, and apart beside a pasted link that may bring its own. */
    @Test
    fun aTypedAddressStaysWithItsCarrierAndItsLink() {
        val typed = TypedAddress("10115", "12a")
        val input = ParcelAddressInput().with(CarrierId.TransOFlex, null, typed)
        assertEquals(typed, input[CarrierId.TransOFlex, null])
        assertEquals(TypedAddress(), input[CarrierId.TransOFlex, link("ref=$REFERENCE")])
        assertEquals(TypedAddress(), input[CarrierId.Dhl, null])
        // A window made again has them, a field left alone apart from one emptied.
        val more = input.with(CarrierId.TransOFlex, link("ref=$REFERENCE"), TypedAddress(null, ""))
        assertEquals(more, ParcelAddressInput.from(more.kept))
        assertEquals(ParcelAddressInput(), ParcelAddressInput.from(emptyList()))
    }

    /** trans-o-flex shows a parcel only with its postcode and house number: its page asks while the link lacks them. */
    @Test
    fun aParcelsPageAsksForTheHouseNumberWhileItsLinkLacksIt() {
        val unread = ParcelLogicTestFixtures.makeParcel(trackingNumber = REFERENCE).copy(carrier = CarrierId.TransOFlex, lastSyncedAt = null)
        // Not before the carrier was asked.
        assertFalse(unread.asksHouseNumber(catalog))
        val parcel = unread.copy(lastSyncedAt = "2026-12-02T10:00:00Z")
        assertTrue(parcel.asksHouseNumber(catalog))
        // One followed without an account: only once the carrier said it needs more, as its link never says what it has.
        assertFalse(parcel.asksHouseNumber(catalog, linked = true))
        assertTrue(parcel.copy(syncError = "carrier:input_required").asksHouseNumber(catalog, linked = true))
        assertFalse(parcel.copy(trackingUrl = link("ref=$REFERENCE&type=ref&zip=10115&streetno=12a")).asksHouseNumber(catalog))
        assertFalse(parcel.copy(archivedAt = "2026-12-03T10:00:00Z").asksHouseNumber(catalog))
        assertFalse(parcel.copy(carrier = CarrierId.Dhl).asksHouseNumber(catalog))
        assertNotNull(catalog.addressForm(parcel.carrier, parcel.trackingNumber, null, TypedAddress()))
    }

    private companion object {
        // Made-up numbers: a reference, and a barcode that ends in 49 and the postcode it is for.
        const val REFERENCE = "9000000001"
        const val BARCODE = "123456789012345674910115"

        fun link(query: String) = "https://www.trans-o-flex.com/sendungsverfolgung/tracking?$query"
    }
}
