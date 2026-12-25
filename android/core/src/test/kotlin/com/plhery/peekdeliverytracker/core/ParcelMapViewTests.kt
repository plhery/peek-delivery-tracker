package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.CarrierData
import com.plhery.peekdeliverytracker.core.api.EventPlace
import com.plhery.peekdeliverytracker.core.api.EventPlacePrecision
import com.plhery.peekdeliverytracker.core.api.TrackingStage
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

/** The route a parcel's cards draw (ParcelMapView.swift's `ParcelRoute(parcel:atlas:language:)`). */
class ParcelMapViewTests {
    private val atlas: WorldAtlas by lazy { WorldAtlas(SharedResources.open("World.json").use { it.readBytes() }) }

    private fun parcel(destination: String?) = ParcelLogicTestFixtures.makeParcel().let { parcel ->
        val scan = ParcelLogicTestFixtures.event(parcel.id, TrackingStage.InTransit, "2026-08-02T10:00:00Z").copy(
            place = EventPlace(latitude = 51.34, longitude = 12.37, precision = EventPlacePrecision.City, country = "DE", name = "Leipzig"),
        )
        parcel.copy(trackingEvents = listOf(scan), carrierData = destination?.let { CarrierData(destinationCountry = it) })
    }

    @Test
    fun routeEndsInTheCountryTheCarrierNames() {
        val route = ParcelRoute(parcel("CH"), atlas, AppLanguage.De)
        assertEquals(listOf("Leipzig"), route.stops.map { it.place.name })
        val destination = route.destination!!
        assertEquals("Schweiz", destination.name)
        assertEquals("CH", destination.country)
        assertEquals(atlas.label("CH"), destination.point)
    }

    @Test
    fun routeHeadsForTheTownTheParcelIsAddressedToBeforeItsCountry() {
        val zurich = EventPlace(latitude = 47.367, longitude = 8.55, precision = EventPlacePrecision.City, country = "CH", name = "Zürich")
        val route = ParcelRoute(parcel("CH").copy(destinationPlace = zurich), atlas, AppLanguage.De)
        val destination = route.destination!!
        assertEquals("Zürich", destination.name)
        assertEquals(8.55, destination.point.longitude, 0.0)
        assertEquals(47.367, destination.point.latitude, 0.0)
        assertEquals(false, destination.isCountry)
    }

    @Test
    fun routeHeadsForTheTownWhereTheAccountsParcelsAreUsuallyDeliveredAsAnEstimate() {
        val bern = EventPlace(latitude = 46.948, longitude = 7.447, precision = EventPlacePrecision.City, country = "CH", name = "Bern")
        val usual = parcel("CH").copy(usualPlace = bern)
        val destination = ParcelRoute(usual, atlas, AppLanguage.En).destination!!
        assertEquals("Bern", destination.name)
        assertEquals("Near Bern", destination.estimate)
        assertEquals(listOf("Near Bern", "Near Bern"), listOf(destination.name(sites = false), destination.name(sites = true)))
        assertEquals("Près de Bern", ParcelRoute(usual, atlas, AppLanguage.Fr).destination!!.estimate)
        val aarau = usual.copy(usualPlace = bern.copy(name = "Aarau"))
        assertEquals("Près d’Aarau", ParcelRoute(aarau, atlas, AppLanguage.Fr).destination!!.estimate)
        // The town it is addressed to comes before it.
        val zurich = EventPlace(latitude = 47.367, longitude = 8.55, precision = EventPlacePrecision.City, country = "CH", name = "Zürich")
        val addressed = ParcelRoute(usual.copy(destinationPlace = zurich), atlas, AppLanguage.En).destination!!
        assertEquals("Zürich", addressed.name)
        assertNull(addressed.estimate)
    }

    @Test
    fun aReturnedParcelNoLongerHeadsForTheCountryItWasSentTo() {
        val sent = parcel("CH")
        assertNull(ParcelRoute(sent.copy(trackingEvents = sent.trackingEvents.map { it.copy(stage = TrackingStage.Returned) }), atlas, AppLanguage.En).destination)
    }

    @Test
    fun routeWithoutADestinationOrAnUnknownCountryEndsAtItsLastScan() {
        assertNull(ParcelRoute(parcel(null), atlas, AppLanguage.En).destination)
        assertNull(ParcelRoute(parcel("XX"), atlas, AppLanguage.En).destination)
    }
}
