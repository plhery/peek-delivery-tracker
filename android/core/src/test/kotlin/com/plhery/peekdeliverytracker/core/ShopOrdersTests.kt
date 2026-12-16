package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.FromShop
import com.plhery.peekdeliverytracker.core.api.OrderStage
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.ParcelOrder
import com.plhery.peekdeliverytracker.core.api.ParcelShop
import com.plhery.peekdeliverytracker.core.api.ShopId
import com.plhery.peekdeliverytracker.core.api.ShopPause
import com.plhery.peekdeliverytracker.core.api.SyncStatus
import com.plhery.peekdeliverytracker.core.api.TrackingEvent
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

    // A parcel whose updates stopped

    /** An account's parcel Amazon delivers itself, imported from amazon.fr, which only the phone's reads move on. */
    private fun phoneFollowed(paused: ShopPause? = ShopPause.SignedOut) = Parcel(
        id = UUID(0, 2), trackingNumber = "TBA312345678901", label = "Kettle", carrier = CarrierId.AmazonLogistics,
        createdAt = "2026-12-01T09:00:00Z", syncStatus = SyncStatus.Unsupported, notificationsMuted = false,
        shop = ParcelShop("amazon.fr", readAt = "2026-12-10T08:00:00Z", paused = paused), fromShop = amazon,
    )

    @Test
    fun aParcelOnlyThePhoneFollowsSaysItsUpdatesStoppedWhileItsSiteIsPaused() {
        for (paused in ShopPause.entries) assertEquals(paused, phoneFollowed(paused).shopStopped)
        // An Amazon number filed under another carrier is still Amazon's own delivery.
        assertEquals(ShopPause.Check, phoneFollowed(ShopPause.Check).copy(carrier = CarrierId.Unknown).shopStopped)
        assertNull(phoneFollowed(paused = null).shopStopped)
        assertNull(phoneFollowed().copy(shop = null).shopStopped)
    }

    @Test
    fun aParcelThatKeepsMovingOrIsOverSaysNothingOfItsSite() {
        val delivered = TrackingEvent(UUID(0, 9), UUID(0, 2), TrackingStage.Delivered, "Delivered", null, "2026-12-11T10:00:00Z")
        assertNull(phoneFollowed().copy(trackingEvents = listOf(delivered)).shopStopped)
        assertNull(phoneFollowed().copy(archivedAt = "2026-12-12T10:00:00Z").shopStopped)
        // Its carrier follows it, or the server follows the Amazon order's link: its updates go on.
        assertNull(phoneFollowed().copy(trackingNumber = "1Z999AA10123456784", carrier = CarrierId.Ups).shopStopped)
        assertNull(phoneFollowed().copy(trackingNumber = "402-1234567-1234567", carrier = CarrierId.AmazonOrder).shopStopped)
    }

    @Test
    fun aStoppedParcelsNoticeNamesItsShopSaysWhyAndOffersTheWayBack() {
        assertEquals("Amazon", phoneFollowed().stoppedShopName)
        assertEquals("amazon.fr", phoneFollowed().copy(fromShop = null).stoppedShopName)
        assertEquals("Updates from Amazon stopped", localizer.text("parcel.shopStopped.title", mapOf("shop" to phoneFollowed().stoppedShopName)))
        val site = mapOf("site" to "amazon.fr")
        assertEquals("amazon.fr signed you out. Sign in again to keep following this parcel.", localizer.text(ShopPause.SignedOut.stoppedKey, site))
        assertEquals("amazon.fr wants to confirm it’s you. Confirm it to keep following this parcel.", localizer.text(ShopPause.Check.stoppedKey, site))
        assertEquals("You disconnected amazon.fr. Connect it again to keep following this parcel.", localizer.text(ShopPause.Disconnected.stoppedKey, site))
        assertEquals(listOf("Sign in", "Confirm it’s you", "Connect"), listOf(ShopPause.SignedOut, ShopPause.Check, ShopPause.Disconnected).map { localizer.text(it.buttonKey) })
    }

    @Test
    fun theListsBannersAreOneForEachSiteAndWhyCountingTheirParcels() {
        val stopped = listOf(
            phoneFollowed().copy(id = UUID(0, 11)),
            phoneFollowed(ShopPause.Check).copy(id = UUID(0, 12)),
            phoneFollowed().copy(id = UUID(0, 13)),
            phoneFollowed().copy(id = UUID(0, 14), shop = ParcelShop("amazon.de", readAt = "2026-12-10T08:00:00Z", paused = ShopPause.SignedOut)),
            // Still moving: no banner.
            phoneFollowed(paused = null).copy(id = UUID(0, 15)),
            phoneFollowed().copy(id = UUID(0, 16), archivedAt = "2026-12-12T10:00:00Z"),
        )
        val banners = shopStoppedBanners(stopped)
        assertEquals(
            listOf(
                ShopStoppedBanner("amazon.fr", ShopPause.SignedOut, 2),
                ShopStoppedBanner("amazon.fr", ShopPause.Check, 1),
                ShopStoppedBanner("amazon.de", ShopPause.SignedOut, 1),
            ),
            banners,
        )
        assertEquals(emptyList<ShopStoppedBanner>(), shopStoppedBanners(listOf(phoneFollowed(paused = null))))
        val first = banners.first()
        assertEquals(
            "amazon.fr signed you out. 2 parcels stopped updating.",
            localizer.text(first.titleKey, mapOf("site" to first.site)) + " " + localizer.text(ShopStoppedBanner.COUNT_KEY, mapOf("count" to first.count)),
        )
        assertEquals("amazon.fr wants to confirm it’s you.", localizer.text(banners[1].titleKey, mapOf("site" to "amazon.fr")))
        assertEquals("You disconnected amazon.fr.", localizer.text(ShopStoppedBanner("amazon.fr", ShopPause.Disconnected, 1).titleKey, mapOf("site" to "amazon.fr")))
        assertEquals("1 parcel stopped updating.", localizer.text(ShopStoppedBanner.COUNT_KEY, mapOf("count" to 1)))
        // The page's buttons, but Open for the check.
        assertEquals(listOf("Sign in", "Open", "Connect"), ShopPause.entries.map { localizer.text(ShopStoppedBanner("amazon.fr", it, 1).buttonKey) })
        // Counted once for each site and why while the app runs.
        assertTrue(ShopShown.takeBanner(first))
        assertFalse(ShopShown.takeBanner(first.copy(count = 3)))
        assertTrue(ShopShown.takeBanner(banners[1]))
        assertTrue(ShopShown.takeBanner(banners[2]))
    }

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

    // A parcel's pill

    @Test
    fun everyParcelWithAShopWearsItsPillEvenWhenItsNameSaysItAlready() {
        assertEquals(amazon, parcel("Wireless headphones", amazon).badgeShop)
        assertEquals(amazon, parcel("Amazon order", amazon).badgeShop)
        assertEquals(amazon, parcel("my AMAZON box", amazon).badgeShop)
        assertEquals(corner, parcel("", corner).badgeShop)
        assertNull(parcel("Wireless headphones", null).badgeShop)
        assertNull(parcel("Wireless headphones", FromShop(null, "  ")).badgeShop)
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
        assertTrue(ShopShown.take(ShopShown.BADGE_SHOWN, UUID(0, 1)))
        assertTrue(ShopShown.take(ShopShown.BADGE_PAGE_SHOWN, UUID(0, 1)))
        assertFalse(ShopShown.take(ShopShown.BADGE_PAGE_SHOWN, UUID(0, 1)))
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
