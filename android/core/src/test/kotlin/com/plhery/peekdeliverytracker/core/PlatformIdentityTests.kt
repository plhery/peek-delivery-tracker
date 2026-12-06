package com.plhery.peekdeliverytracker.core

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotEquals
import org.junit.Assert.assertNotNull
import org.junit.Test

/** The colours and the truck a card takes where no carrier has the parcel yet: a shop platform's, or none. */
class PlatformIdentityTests {
    private val assets = CarrierBrandAssets.shared

    @Test
    fun brandDataNamesParcelLabsColourAndTruck() {
        assertEquals(CarrierBrandAssets.Platform("#000c41", "parcellab"), assets.platforms["parcellab"])
        assertNotNull(assets.truck.decals["parcellab"])
    }

    @Test
    fun aKnownPlatformIsDerivedFromItsColourAsACarrierIs() {
        val identity = CarrierVisualIdentity.platform("parcellab", "parcelLab")
        assertEquals("parcellab", identity.decal)
        assertEquals("parcelLab", identity.name)
        assertEquals(assets.derivation.map { CarrierVisualIdentity.derived("#000c41", it) }, identity.colors)
    }

    @Test
    fun anUnknownPlatformIsNeutralWithThePlainTruck() {
        val identity = CarrierVisualIdentity.platform("someplatform", "Some platform")
        assertEquals("default", identity.decal)
        assertEquals("Some platform", identity.name)
        assertEquals(CarrierVisualIdentity.none("Some platform").colors, identity.colors)
        assertNotEquals(CarrierVisualIdentity.platform("parcellab", "parcelLab").colors, identity.colors)
    }

    @Test
    fun noCarrierTakesTheBrandsDefaultColour() {
        val identity = CarrierVisualIdentity.none("Order")
        assertEquals("default", identity.decal)
        assertEquals(assets.derivation.map { CarrierVisualIdentity.derived(assets.defaultColor, it) }, identity.colors)
    }
}
