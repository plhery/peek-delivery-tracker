package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.FromShop
import com.plhery.peekdeliverytracker.core.api.OrderStage
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.ParcelOrder
import com.plhery.peekdeliverytracker.core.api.ShopId
import com.plhery.peekdeliverytracker.core.api.SyncStatus
import com.plhery.peekdeliverytracker.core.api.TrackingStage
import java.time.Instant
import java.time.ZoneId
import java.util.UUID
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * The shop an order or a parcel was bought from, as the web's `OrderCards.tsx` and `ParcelCard.tsx` show it: an order's
 * status, its day and its place in the list, the line under a parcel's name, and the shop's livery.
 */
class ShopOrdersTests {
    private val localizer = Localizer(AppLanguage.En)
    private val amazon = FromShop(ShopId.Amazon, "Amazon")
    private val corner = FromShop(null, "Corner Print Shop")

    private fun order(n: Long, stage: OrderStage? = null, shop: FromShop? = null, orderedOn: String? = null) =
        ParcelOrder(UUID(0, n), "Order $n", createdAt = "2026-10-28T09:00:00Z", fromShop = shop, orderedOn = orderedOn, stage = stage)

    private fun parcel(label: String, shop: FromShop?) = Parcel(
        id = UUID(0, 1), trackingNumber = "1Z999AA10123456784", label = label, carrier = CarrierId.Ups, createdAt = "2026-10-28T09:00:00Z",
        syncStatus = SyncStatus.Ok, notificationsMuted = false, fromShop = shop,
    )

    @After
    fun forget() = ShopShown.reset()

    // An order's status

    @Test
    fun eachStageHasItsOwnWords() {
        assertEquals("Being prepared", localizer.orderStatus(order(1, OrderStage.Preparing, amazon)))
        assertEquals("Shipped, no tracking number yet", localizer.orderStatus(order(1, OrderStage.Shipped, amazon)))
        assertEquals(localizer.text("stage.out_for_delivery"), localizer.orderStatus(order(1, OrderStage.OutForDelivery, amazon)))
        assertEquals(localizer.text("stage.delivered"), localizer.orderStatus(order(1, OrderStage.Delivered, amazon)))
        assertEquals("Cancelled", localizer.orderStatus(order(1, OrderStage.Cancelled, amazon)))
    }

    @Test
    fun anOrderedOneWaitsForItsShopOrForANumber() {
        assertEquals(localizer.text("shopWait.status", mapOf("shop" to "Amazon")), localizer.orderStatus(order(1, OrderStage.Ordered, amazon)))
        assertEquals(localizer.text("shopWait.status", mapOf("shop" to "Corner Print Shop")), localizer.orderStatus(order(1, null, corner)))
        assertEquals(localizer.text("order.status"), localizer.orderStatus(order(1)))
        assertEquals(localizer.text("order.status"), localizer.orderStatus(order(1, OrderStage.Ordered)))
    }

    @Test
    fun theDayOrderedIsTheCalendarsShortDate() {
        val now = Instant.parse("2026-10-29T08:00:00Z")
        val zurich = ZoneId.of("Europe/Zurich")
        assertEquals("Mon 26 Oct", localizer.orderedDay(order(1, orderedOn = "2026-10-26"), now, zurich))
        assertEquals("Mo 26. Okt", Localizer(AppLanguage.De).orderedDay(order(1, orderedOn = "2026-10-26"), now, zurich))
        assertNull(localizer.orderedDay(order(1), now, zurich))
        assertNull(localizer.orderedDay(order(1, orderedOn = "26/10/2026"), now, zurich))
    }

    @Test
    fun theTrackGoesAsFarAsTheShopHasIt() {
        assertNull(order(1, OrderStage.Ordered).trackedStage)
        assertNull(order(1, OrderStage.Preparing).trackedStage)
        assertNull(order(1, OrderStage.Cancelled).trackedStage)
        assertNull(order(1).trackedStage)
        assertEquals(TrackingStage.InTransit, order(1, OrderStage.Shipped).trackedStage)
        assertEquals(TrackingStage.OutForDelivery, order(1, OrderStage.OutForDelivery).trackedStage)
        assertEquals(TrackingStage.Delivered, order(1, OrderStage.Delivered).trackedStage)
    }

    // The list

    @Test
    fun deliveredAndCancelledOrdersComeLastInTheirOrder() {
        val orders = listOf(
            order(1, OrderStage.Delivered), order(2, OrderStage.Shipped), order(3, OrderStage.Cancelled), order(4), order(5, OrderStage.Preparing),
        )
        assertEquals(listOf(2L, 4L, 5L, 1L, 3L), orders.settledLast().map { it.id.leastSignificantBits })
        assertTrue(order(1, OrderStage.Delivered).isSettled)
        assertFalse(order(1, OrderStage.OutForDelivery).isSettled)
    }

    // A parcel's line

    @Test
    fun aParcelNamesItsShopUnlessItsNameSaysItAlready() {
        assertEquals(amazon, parcel("Wireless headphones", amazon).shownShop("Wireless headphones"))
        assertNull(parcel("Amazon order", amazon).shownShop("Amazon order"))
        assertNull(parcel("my AMAZON box", amazon).shownShop("my AMAZON box"))
        assertNull(parcel("Wireless headphones", null).shownShop("Wireless headphones"))
        assertNull(parcel("Wireless headphones", FromShop(null, "  ")).shownShop("Wireless headphones"))
        // A parcel without a name is named "Parcel" on its card, which names no shop.
        assertEquals(corner, parcel("", corner).shownShop(localizer.text("common.parcel")))
    }

    @Test
    fun aShopIsCountedUnderItsIdElseOther() {
        assertEquals("amazon", amazon.reason)
        assertEquals("other", corner.reason)
    }

    @Test
    fun eachCardIsCountedShownOnceAWhileTheAppRuns() {
        assertTrue(ShopShown.take(ShopShown.ORDER_SHOWN, UUID(0, 1)))
        assertFalse(ShopShown.take(ShopShown.ORDER_SHOWN, UUID(0, 1)))
        assertTrue(ShopShown.take(ShopShown.LINE_SHOWN, UUID(0, 1)))
        assertTrue(ShopShown.take(ShopShown.ORDER_SHOWN, UUID(0, 2)))
    }

    // Import from shops

    @Test
    fun anImportedOrdersStageIsTheOneItsPageGives() {
        val list = shopPickList(
            listOf(
                ShopReaderOrder(order = "111-0000001-0000001", placed = "2026-10-26", stage = "preparing"),
                ShopReaderOrder(order = "111-0000001-0000002", placed = "2026-10-27"),
                ShopReaderOrder(order = "111-0000001-0000003", stage = "packing"),
            ),
            emptyMap(), emptySet(), "Temu",
        )
        assertEquals(listOf(OrderStage.Preparing, null, null), list.orders.map { it.stage })
        val answer = ShopReaderAnswer.of("""{"page":"orders","orders":[{"order":"PO-211-00000000000001","stage":"preparing","packages":[]},{"order":"111-0000001-0000002"}]}""")
        assertEquals(listOf(OrderStage.Preparing, null), answer?.orders?.map { it.orderStage })
    }

    // The shop's livery

    @Test
    fun aPlatformsPaletteOverridesItsDerivedColours() {
        val assets = CarrierBrandAssets.shared
        val platform = CarrierBrandAssets.Platform("#ff9900", "amazon", mapOf("truck" to "#232f3e", "accent" to "#ff9900"))
        val custom = assets.copy(platforms = mapOf("shop" to platform))
        val identity = CarrierVisualIdentity.platform("shop", "Shop", custom)
        assets.derivation.forEachIndexed { index, step ->
            val expected = platform.palette!![step.property] ?: CarrierVisualIdentity.derived("#ff9900", step)
            assertEquals(step.property, expected, identity.colors[index])
        }
        assertEquals("#232f3e", identity.colors[assets.derivation.indexOfFirst { it.property == "truck" }])
    }

    @Test
    fun amazonWearsAmazonLogisticsLiveryAndTemuItsOwnOrange() {
        val assets = CarrierBrandAssets.shared
        val logistics = CarrierVisualIdentity.of(CarrierId.AmazonLogistics, language = AppLanguage.En)
        val amazonShop = amazon.identity()
        assertEquals(logistics.colors, amazonShop.colors)
        assertEquals(logistics.decal, amazonShop.decal)
        assertEquals(assets.derivation.map { CarrierVisualIdentity.derived("#fb7701", it) }, FromShop(ShopId.Temu, "Temu").identity().colors)
        assertEquals(CarrierVisualIdentity.none("Corner Print Shop").colors, corner.identity().colors)
    }
}
