package com.plhery.peekdeliverytracker.ui.deliveries

import com.plhery.peekdeliverytracker.core.AppLanguage
import com.plhery.peekdeliverytracker.core.CarrierBrandAssets
import com.plhery.peekdeliverytracker.core.CarrierCatalog
import com.plhery.peekdeliverytracker.core.CarrierVisualIdentity
import com.plhery.peekdeliverytracker.core.api.CarrierId
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

/**
 * Which mark and colours an order's and a shop wait's card take, and when an order's page adds its number at once
 * rather than opening Add with it ([OrderNumber.direct]).
 */
class AwaitedCardsTest {
    private val catalog = CarrierCatalog.shared

    private fun direct(text: String, demo: Boolean = false) = OrderNumber.direct(text, catalog, demo, region = "CH", lookupCountry = "CH")

    @Test
    fun anOrderTakesNoCarriersColoursAndThePlainTruck() {
        val order = orderIdentity(ParcelOrderFixtures.shoes, "Order")
        assertEquals("Order", order.name)
        assertEquals("default", order.decal)
        assertEquals(CarrierVisualIdentity.none("Order").colors, order.colors)
        assertEquals(CarrierBrandAssets.shared.derivation.size, order.colors.size)
    }

    @Test
    fun aShopWaitTakesItsPlatformsColoursAndDecal() {
        val wait = shopWaitIdentity(ShopWaitFixtures.coat)
        assertEquals("parcelLab", wait.name)
        assertEquals("parcellab", wait.decal)
        assertEquals(CarrierVisualIdentity.platform("parcellab", "parcelLab").colors, wait.colors)
        // Not the neutral colours an order has.
        assert(wait.colors != orderIdentity(ParcelOrderFixtures.shoes, "Order").colors)
    }

    @Test
    fun anAmazonOrderIsDrawnAsAnAmazonLogisticsParcel() {
        val order = orderIdentity(ParcelOrderFixtures.headphones, "Order")
        val logistics = CarrierVisualIdentity.of(CarrierId.AmazonLogistics, catalog, AppLanguage.En)
        assertEquals("Amazon", order.name)
        assertEquals(logistics.decal, order.decal)
        assertEquals(logistics.colors, order.colors)
    }

    @Test
    fun anOrderFromAShopPeekDoesNotKnowIsNeutralUnderTheShopsName() {
        val order = orderIdentity(ParcelOrderFixtures.poster, "Order")
        assertEquals("Corner Print Shop", order.name)
        assertEquals("default", order.decal)
        assertEquals(CarrierVisualIdentity.none("Order").colors, order.colors)
    }

    @Test
    fun aNumberAddWouldSaveAsItStandsGoesStraightToTheOrder() {
        val addition = assertNotNull(direct("1Z999AA10123456784"))
        assertEquals(CarrierId.Ups, addition.numberCarrier)
        assertEquals("1Z999AA10123456784", addition.parsed.trackingNumber)
        // The same, pasted with spaces around it.
        assertNotNull(direct("  1Z999AA10123456784\n"))
    }

    @Test
    fun anythingAddWouldAskAboutOpensAdd() {
        // Nothing, or no number in the words.
        assertNull(direct(""))
        assertNull(direct("   "))
        assertNull(direct("parcel soon"))
        // A pickup code, an Amazon number, a shop's link.
        assertNull(direct("482913"))
        assertNull(direct("TBA999999999980"))
        assertNull(direct("https://hm.delivery-status.com/de/de/?s=synthetic-key"))
        // A number no rule names a carrier for with certainty: the carriers are asked first.
        assertNull(direct("12345478901"))
    }

    private fun <T> assertNotNull(value: T?): T {
        org.junit.Assert.assertNotNull(value)
        return value!!
    }
}
