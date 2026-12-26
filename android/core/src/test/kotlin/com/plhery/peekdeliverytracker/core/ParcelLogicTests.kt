package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.ParcelLogicTestFixtures.event
import com.plhery.peekdeliverytracker.core.ParcelLogicTestFixtures.makeParcel
import com.plhery.peekdeliverytracker.core.ParcelLogicTestFixtures.widgetParcel
import com.plhery.peekdeliverytracker.core.api.ApiJson
import com.plhery.peekdeliverytracker.core.api.CarrierData
import com.plhery.peekdeliverytracker.core.api.CarrierDataRouting
import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.CarrierInputNeeded
import com.plhery.peekdeliverytracker.core.api.CarrierInputNeededField
import com.plhery.peekdeliverytracker.core.api.CarrierInputSuggested
import com.plhery.peekdeliverytracker.core.api.CarrierInputSuggestedField
import com.plhery.peekdeliverytracker.core.api.CarrierOutage
import com.plhery.peekdeliverytracker.core.api.CarrierPostcodeRefused
import com.plhery.peekdeliverytracker.core.api.CarrierQuestion
import com.plhery.peekdeliverytracker.core.api.CarrierQuestionChoicesItem
import com.plhery.peekdeliverytracker.core.api.CarrierQuestionKind
import com.plhery.peekdeliverytracker.core.api.CarrierServedElsewhere
import com.plhery.peekdeliverytracker.core.api.ChangePackageCarrierRequest
import com.plhery.peekdeliverytracker.core.api.CreatePackageRequest
import com.plhery.peekdeliverytracker.core.api.ErrorResponse
import com.plhery.peekdeliverytracker.core.api.EventPlace
import com.plhery.peekdeliverytracker.core.api.EventPlacePrecision
import com.plhery.peekdeliverytracker.core.api.FriendStamp
import com.plhery.peekdeliverytracker.core.api.FriendsSnapshot
import com.plhery.peekdeliverytracker.core.api.FromShop
import com.plhery.peekdeliverytracker.core.api.LikelyCarrier
import com.plhery.peekdeliverytracker.core.api.NativePushDeviceRequest
import com.plhery.peekdeliverytracker.core.api.NativePushEnvironment
import com.plhery.peekdeliverytracker.core.api.NativePushLocale
import com.plhery.peekdeliverytracker.core.api.PackageListResponse
import com.plhery.peekdeliverytracker.core.api.NeededDetail
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.ParcelShop
import com.plhery.peekdeliverytracker.core.api.PlannedTrackingEvent
import com.plhery.peekdeliverytracker.core.api.ProviderInputNeeded
import com.plhery.peekdeliverytracker.core.api.ProviderInputNeededField
import com.plhery.peekdeliverytracker.core.api.PublicPackage
import com.plhery.peekdeliverytracker.core.api.PublicPackageCarrierData
import com.plhery.peekdeliverytracker.core.api.RecipientAction
import com.plhery.peekdeliverytracker.core.api.ShopId
import com.plhery.peekdeliverytracker.core.api.ShopReturn
import com.plhery.peekdeliverytracker.core.api.SyncStatus
import com.plhery.peekdeliverytracker.core.api.TrackingEvent
import com.plhery.peekdeliverytracker.core.api.TrackingStage
import java.time.Instant
import java.time.ZoneId
import java.time.ZoneOffset
import java.time.ZonedDateTime
import java.util.Locale
import java.util.UUID
import kotlinx.serialization.builtins.ListSerializer
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.boolean
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/** ParcelLogicTests.swift: a parcel's state, history and attention, and the list's order. */
class ParcelLogicTests {
    @Test
    fun pickupPointSplitsNameFromAddressAndOpensAppleMaps() {
        val shop = PickupPoint(" Corner shop & café \n12 Main Street\n\n1000 Town ")
        assertEquals("Corner shop & café", shop?.name)
        assertEquals("12 Main Street, 1000 Town", shop?.address)
        assertEquals("Corner shop & café, 12 Main Street, 1000 Town", shop?.query)
        assertEquals(
            "https://maps.apple.com/?daddr=Corner%20shop%20%26%20caf%C3%A9,%2012%20Main%20Street,%201000%20Town",
            shop?.mapsUrl,
        )
        val office = PickupPoint("Post office 42")
        assertNull(office?.address)
        assertEquals("https://maps.apple.com/?q=Post%20office%2042", office?.mapsUrl)
        assertNull(PickupPoint(null))
        assertNull(PickupPoint(" \n "))
    }

    @Test
    fun automaticCarrierNoticeExpiresAndDoesNotSurviveManualSelection() {
        val at = DateParser.date("2026-09-10T12:00:00Z")!!
        var parcel = DemoRepository.seed(at)[0].copy(
            carrier = CarrierId.Ups,
            carrierData = CarrierData(autoChangedFrom = CarrierId.Dhl, autoChangedTo = CarrierId.Ups, autoChangedAt = DateParser.isoString(at)),
        )
        assertEquals(CarrierId.Dhl, parcel.automaticallyChangedFrom(at))
        assertEquals(CarrierId.Dhl, parcel.automaticallyChangedFrom(at.plusSeconds(43_199)))
        assertNull(parcel.automaticallyChangedFrom(at.plusSeconds(43_200)))
        assertNull(parcel.automaticallyChangedFrom(at.minusSeconds(1)))
        parcel = parcel.copy(carrier = CarrierId.Fedex)
        assertNull(parcel.automaticallyChangedFrom(at))
    }

    @Test
    fun automaticCarrierNoticeIgnoresParcelsFiledWithoutCarrier() {
        val at = DateParser.date("2026-09-10T12:00:00Z")!!
        var parcel = DemoRepository.seed(at)[0].copy(carrier = CarrierId.Ups)
        for (from in listOf(CarrierId.Unknown, CarrierId.InternationalPost)) {
            parcel = parcel.copy(carrierData = CarrierData(autoChangedFrom = from, autoChangedTo = CarrierId.Ups, autoChangedAt = DateParser.isoString(at)))
            assertNull(parcel.automaticallyChangedFrom(at))
        }
    }

    @Test
    fun sharedDemoCatalogHasVariedHistoriesAndRelativeDates() {
        val now = DateParser.date("2026-09-09T12:00:00Z")!!
        val parcels = DemoRepository.seed(now)
        assertEquals(17, parcels.size)
        assertEquals(17, parcels.map { it.trackingNumber }.toSet().size)
        assertEquals(7, parcels.count { it.isActive })
        assertEquals(10, parcels.count { it.isDelivered })
        assertEquals(5, parcels.count { it.isArchived })
        assertEquals("New trainers 👟", ParcelOrganizer.nextDelivery(parcels, now)?.label)
        assertTrue(parcels.any { it.expectedDelivery != null })
        assertTrue(parcels.any { it.currentStage == TrackingStage.InTransit && it.expectedDelivery == null })
        for (parcel in parcels) {
            assertTrue(CarrierId.entries.contains(parcel.carrier))
            val dates = parcel.trackingEvents.mapNotNull { DateParser.date(it.occurredAt) }
            assertEquals(parcel.trackingEvents.size, dates.size)
            assertEquals(dates.sorted(), dates)
            assertTrue(dates.all { it <= now })
            assertTrue(parcel.trackingEvents.all { it.packageId == parcel.id })
        }
    }

    @Test
    fun demoUpgradePreservesEditsAndOnlyAddsExamplesOnce() {
        val defaults = MemoryDefaults()
        val coffee = DemoRepository.seed().first { it.trackingNumber == "993412345678901234" }
            .copy(label = "My edited coffee", archivedAt = DateParser.isoString(java.time.Instant.now()))
        defaults.set(JsonEncoder.deliveryTracker.encode(ListSerializer(Parcel.serializer()), listOf(coffee)), forKey = "sdt.native.demo.parcels.v1")
        val repo = DemoRepository(defaults, language = { AppLanguage.En })
        val upgraded = repo.list()
        assertEquals(17, upgraded.size)
        assertEquals("My edited coffee", upgraded.first { it.id == coffee.id }.label)
        assertTrue(upgraded.first { it.id == coffee.id }.isArchived)
        val lamp = upgraded.first { it.label == "Moon lamp \uD83C\uDF19" }
        repo.permanentlyDelete(lamp.id)
        // Swift's `DemoRepository(defaults:)` speaks `AppLanguage.current`; the count is the same in every language.
        assertEquals(16, DemoRepository(defaults, language = { AppLanguage.En }).list().size)
        defaults.set(JsonEncoder.deliveryTracker.encode(ListSerializer(Parcel.serializer()), emptyList()), forKey = "sdt.native.demo.parcels.v1")
        defaults.removeObject(forKey = "sdt.native.demo.catalog.v2")
        assertTrue(DemoRepository(defaults, language = { AppLanguage.En }).list().isEmpty())
    }

    @Test
    fun demoCarrierChangeKeepsTheHistory() {
        val repo = DemoRepository(MemoryDefaults(), language = { AppLanguage.En })
        val sneakers = repo.list().first { it.trackingNumber == "1234567899" }
        val changed = repo.changeCarrier(sneakers.id, CarrierId.Ups, trackingUrl = null, dpdPostcode = null, dpdPostcodeCountry = null)
        assertEquals(CarrierId.Ups, changed.carrier)
        assertEquals(SyncStatus.Pending, changed.syncStatus)
        assertEquals(sneakers.trackingEvents, changed.trackingEvents)
    }

    @Test
    fun demoIsWrittenInTheAppLanguageAndKeepsEditedNames() {
        val defaults = MemoryDefaults()
        var language = AppLanguage.En
        val repo = DemoRepository(defaults, language = { language })
        val coffee = repo.list().first { it.label == "Coffee beans \u2615" }
        repo.rename(coffee.id, "My own coffee")

        language = AppLanguage.Fr
        val french = repo.list()
        assertEquals("My own coffee", french.first { it.id == coffee.id }.label)
        val sneakers = french.first { it.trackingNumber == "1234567899" }
        assertEquals("Nouvelles baskets \uD83D\uDC5F", sneakers.label)
        assertEquals("Kiosk im Hauptbahnhof", sneakers.pickupPlace)
        assertTrue(sneakers.trackingEvents.any { it.description == "Personne à la maison. Sans doute en train de courir." })
        assertEquals("T\u2019attend au point de retrait", sneakers.lastStatusText)
        // A refresh adds its scan in the same language.
        val collected = repo.refresh(sneakers.id)
        assertEquals("Livré dans ta boîte aux lettres", collected.currentEvent?.description)
        assertEquals("Domicile", collected.currentEvent?.location)
        assertNull(collected.pickupPlace)

        language = AppLanguage.De
        val german = repo.list()
        assertEquals("Neue Sneaker \uD83D\uDC5F", german.first { it.id == sneakers.id }.label)
        assertEquals("In deinen Briefkasten zugestellt", german.first { it.id == sneakers.id }.currentEvent?.description)
        assertEquals("My own coffee", german.first { it.id == coffee.id }.label)
        // Another launch, and a reset, keep the chosen language.
        val later = DemoRepository(defaults, language = { AppLanguage.De })
        assertEquals("Neue Sneaker \uD83D\uDC5F", later.list().first { it.id == sneakers.id }.label)
        later.reset()
        assertTrue(later.list().any { it.label == "Kaffeebohnen \u2615" })

        language = AppLanguage.En
        assertEquals(DemoRepository.seed().map { it.label }.toSet(), repo.list().map { it.label }.toSet())
    }

    @Test
    fun arrivalTiltFiltersJitterAndBoundsLargeMovements() {
        var tilt = ArrivalTilt().follow(roll = 0.44, pitch = -0.44)
        assertEquals(0.22, tilt.x, 0.0001)
        assertEquals(-0.22, tilt.y, 0.0001)
        repeat(100) { tilt = tilt.follow(roll = 50.0, pitch = -50.0) }
        assertTrue(tilt.x <= 1)
        assertTrue(tilt.y >= -1)
        assertEquals(tilt, tilt.follow(roll = Double.NaN, pitch = Double.POSITIVE_INFINITY))
    }

    @Test
    fun arrivalTiltFollowsScreenOrientationAndSettlesAtRest() {
        val portrait = ArrivalTilt().follow(roll = 0.44, pitch = 0.0)
        var landscape = ArrivalTilt().follow(roll = 0.44, pitch = 0.0, quarterTurns = 1)
        assertEquals(0.0, landscape.x, 0.0001)
        assertEquals(portrait.x, landscape.y, 0.0001)
        repeat(40) { landscape = landscape.follow(roll = 0.0, pitch = 0.0) }
        assertEquals(0.0, landscape.y, 0.0001)
    }

    @Test
    fun arrivalTiltRespondsGentlyToAccelerationAndRejectsInvalidSamples() {
        var tilt = ArrivalTilt().follow(roll = 0.0, pitch = 0.0, accelerationX = 0.35, accelerationY = 0.35)
        assertTrue(tilt.x > 0)
        assertTrue(tilt.y < 0)
        assertTrue(Math.abs(tilt.x) + Math.abs(tilt.y) < 0.1)
        assertEquals(tilt, tilt.follow(roll = 0.0, pitch = 0.0, accelerationX = Double.NaN))
        repeat(60) { tilt = tilt.follow(roll = 0.0, pitch = 0.0) }
        assertEquals(0.0, tilt.x, 0.0001)
        assertEquals(0.0, tilt.y, 0.0001)
    }

    @Test
    fun archiveReleaseKeepsTheFingerPositionUntilTheSettleAnimation() {
        var swipe = ArchiveSwipeState()
        // The first 8 points only pick the direction, so the card starts without a jump.
        swipe = swipe.drag(Size(-60.0, 3.0), width = 360.0)
        assertEquals(52.0, swipe.reveal, 0.001)

        val released = swipe.release(velocity = -300.0, width = 360.0)
        assertEquals(ArchiveSwipeState.Destination.Revealed, released.destination)
        swipe = released.state
        // Releasing used to reset the displayed translation to zero for a frame.
        assertEquals(52.0, swipe.reveal, 0.001)
        assertNull(swipe.cancel().destination)
        swipe = swipe.settle(at = 88.0)

        // Past the action the card resists the finger.
        swipe = swipe.drag(Size(-12.0, 0.0), width = 360.0)
        assertEquals(91.2, swipe.reveal, 0.001)
    }

    @Test
    fun archiveSwipeThatStartsAtZeroFollowsTheFingerOneToOne() {
        // iOS 27 reports a recognized pan at zero before it moves.
        var swipe = ArchiveSwipeState()
        swipe = swipe.drag(Size.Zero, width = 360.0)
        swipe = swipe.drag(Size(-15.5, -2.0), width = 360.0)
        assertEquals(15.5, swipe.reveal, 0.001)
        swipe = swipe.drag(Size(-48.0, -5.0), width = 360.0)
        assertEquals(48.0, swipe.reveal, 0.001)
        val released = swipe.release(velocity = -600.0, width = 360.0)
        assertEquals(ArchiveSwipeState.Destination.Revealed, released.destination)
        swipe = released.state

        swipe = swipe.settle(at = 0.0)
        swipe = swipe.drag(Size.Zero, width = 360.0)
        swipe = swipe.drag(Size(-3.0, -18.0), width = 360.0)
        swipe = swipe.drag(Size(-120.0, -20.0), width = 360.0)
        assertEquals(0.0, swipe.reveal, 0.0)
        assertNull(swipe.release(velocity = -900.0, width = 360.0).destination)
    }

    @Test
    fun shortArchiveSwipeClosesFromTheReleasePosition() {
        val swipe = ArchiveSwipeState().drag(Size(-25.0, 0.0), width = 360.0)
        val released = swipe.release(velocity = 0.0, width = 360.0)
        assertEquals(ArchiveSwipeState.Destination.Closed, released.destination)
        assertEquals(17.0, released.state.reveal, 0.001)
    }

    @Test
    fun reversingAnOpenArchiveSwipeClosesIt() {
        var swipe = ArchiveSwipeState().settle(at = 88.0)
        swipe = swipe.drag(Size(65.0, 2.0), width = 360.0)
        assertEquals(31.0, swipe.reveal, 0.001)
        val released = swipe.release(velocity = 400.0, width = 360.0)
        assertEquals(ArchiveSwipeState.Destination.Closed, released.destination)
        assertEquals(31.0, released.state.reveal, 0.001)
    }

    @Test
    fun archiveNeedsTheCommitPointOrAThrowPastTheAction() {
        var swipe = ArchiveSwipeState().drag(Size(-30.0, 0.0), width = 360.0)
        var released = swipe.release(velocity = -2000.0, width = 360.0)
        assertEquals(ArchiveSwipeState.Destination.Revealed, released.destination)

        swipe = released.state.settle(at = 0.0).drag(Size(-120.0, 1.0), width = 360.0)
        released = swipe.release(velocity = -500.0, width = 360.0)
        assertEquals(ArchiveSwipeState.Destination.Revealed, released.destination)
        swipe = released.state.settle(at = 0.0).drag(Size(-120.0, 1.0), width = 360.0)
        released = swipe.release(velocity = -1500.0, width = 360.0)
        assertEquals(ArchiveSwipeState.Destination.Archive, released.destination)

        swipe = released.state.settle(at = 0.0).drag(Size(-230.0, 1.0), width = 360.0)
        assertTrue(swipe.reveal >= ArchiveSwipeState.commitPoint(width = 360.0))
        assertEquals(ArchiveSwipeState.Destination.Archive, swipe.release(velocity = 0.0, width = 360.0).destination)
    }

    @Test
    fun verticalScrollDoesNotBecomeAnArchiveSwipe() {
        var swipe = ArchiveSwipeState()
        swipe = swipe.drag(Size(-3.0, -18.0), width = 360.0)
        swipe = swipe.drag(Size(-200.0, -25.0), width = 360.0)
        assertEquals(0.0, swipe.reveal, 0.0)
        assertNull(swipe.release(velocity = -900.0, width = 360.0).destination)
    }

    @Test
    fun cancelledSwipeSettlesWithoutArchivingOrResettingItsPosition() {
        val swipe = ArchiveSwipeState().drag(Size(-220.0, 0.0), width = 360.0)
        val reveal = swipe.reveal
        val cancelled = swipe.cancel()
        assertEquals(ArchiveSwipeState.Destination.Revealed, cancelled.destination)
        assertEquals(reveal, cancelled.state.reveal, 0.0)
        assertNull(cancelled.state.cancel().destination)
    }

    @Test
    fun archiveSwipeStaysWithinCardBounds() {
        var swipe = ArchiveSwipeState()
        swipe = swipe.drag(Size(50.0, 0.0), width = 360.0)
        assertTrue(swipe.reveal < 0)
        assertTrue(swipe.reveal > -44)
        swipe = swipe.drag(Size(-500.0, 0.0), width = 360.0)
        assertTrue(swipe.reveal < 360)
    }

    @Test
    fun archiveSwipeTravelIsContinuousAndInvertible() {
        val knee = 88 + (ArchiveSwipeState.commitPoint(width = 360.0) - 88) / 0.8
        for (travel in listOf(-120.0, -1.0, 0.0, 30.0, 88.0, 120.0, knee - 1, knee + 1, 260.0, 400.0)) {
            val reveal = ArchiveSwipeState.reveal(forTravel = travel, width = 360.0)
            assertEquals(travel, ArchiveSwipeState.travel(forReveal = reveal, width = 360.0), 0.0001)
        }
        for (edge in listOf(0.0, 88.0, knee)) {
            val step = ArchiveSwipeState.reveal(forTravel = edge + 0.0001, width = 360.0) -
                ArchiveSwipeState.reveal(forTravel = edge - 0.0001, width = 360.0)
            assertTrue(step < 0.001)
        }
        assertEquals(180.0, ArchiveSwipeState.commitPoint(width = 360.0), 0.0)
        assertEquals(144.0, ArchiveSwipeState.commitPoint(width = 200.0), 0.0)
    }

    @Test
    fun swipeSpringStartsWithItsReleaseSpeedAndSettlesOnTarget() {
        val start = SwipeSpring.fling.state(from = 40.0, to = 88.0, velocity = 600.0, at = 0.0)
        assertEquals(40.0, start.value, 0.0001)
        assertEquals(600.0, start.velocity, 0.0001)
        val rest = SwipeSpring.snap.state(from = 40.0, to = 88.0, velocity = 600.0, at = 1.5)
        assertEquals(88.0, rest.value, 0.01)
        val samples = (0 until 120).map { SwipeSpring.snap.state(from = 0.0, to = 100.0, velocity = 0.0, at = it / 120.0).value }
        assertTrue((samples.maxOrNull() ?: 0.0) <= 100)
        val settle = SwipeSpring.snap.settleTime(from = 0.0, to = 100.0, velocity = 0.0)
        assertTrue(settle > 0.25)
        assertTrue(settle < 0.6)
    }

    @Test
    fun archiveSwipeMotionHandsOverItsPositionAndSpeed() {
        val began = 0.0
        val motion = ArchiveSwipeMotion(
            start = ArchiveSwipePose(reveal = 150.0), target = ArchiveSwipePose(reveal = 360.0, spread = 1.0, land = 1.0),
            velocity = ArchiveSwipePose(reveal = 900.0), spring = SwipeSpring.exit, reduceMotion = false, began = began,
        )
        assertEquals(150.0, motion.pose(at = began).reveal, 0.001)
        assertEquals(900.0, motion.velocity(at = began).reveal, 0.001)
        val midway = began + 0.1
        assertTrue(motion.pose(at = midway).reveal > 150)
        assertTrue(motion.pose(at = midway).land > 0)
        assertEquals(motion.target, motion.pose(at = began + motion.duration + 0.1))
        val leave = motion.time { it.reveal >= 358 && it.land >= 0.92 }
        assertTrue(leave > 0.1)
        assertTrue(leave < motion.duration)

        // A throw from beside the action: the gap to the card only closes on the way out.
        val exit = ArchiveSwipeMotion(
            start = ArchiveSwipePose(reveal = 106.0), target = ArchiveSwipePose(reveal = 370.0, spread = 1.0, land = 1.0),
            velocity = ArchiveSwipePose(reveal = 2000.0), spring = SwipeSpring.exit, reduceMotion = false, glued = true,
            began = began,
        )
        var gap = 18.001
        for (step in 0..60) {
            val pose = exit.pose(at = began + step / 120.0)
            val next = (1 - pose.spread) * maxOf(0.0, minOf(pose.reveal, 370.0) - 88)
            assertTrue(next <= gap + 0.001)
            gap = next
        }

        val still = ArchiveSwipeMotion(
            start = ArchiveSwipePose(reveal = 150.0), target = ArchiveSwipePose(),
            velocity = ArchiveSwipePose(reveal = 900.0), spring = SwipeSpring.fling, reduceMotion = true, began = began,
        )
        assertEquals(ArchiveSwipePose(), still.velocity)
        assertEquals(SwipeSpring.reduced, still.revealSpring)
    }

    @Test
    fun internationalPostWaitsForItsAutomaticLookup() {
        val id = UUID.randomUUID()
        val parcel = makeParcel(id, events = emptyList()).copy(carrier = CarrierId.InternationalPost, syncStatus = SyncStatus.Pending)
        assertEquals("status.syncing", parcel.displayStatus.key)
        assertTrue(parcel.displayStatus.syncing)
    }

    @Test
    fun retryAfterSupportsBothHeaderFormats() {
        val now = DateParser.date("2026-09-06T12:00:00Z")!!
        assertEquals(12.0, DeliveryApiClient.retryAfterSeconds("12", now = now), 0.0)
        assertEquals(12.0, DeliveryApiClient.retryAfterSeconds("Sun, 06 Sep 2026 12:00:12 GMT", now = now), 0.0)
        assertEquals(0.0, DeliveryApiClient.retryAfterSeconds("invalid", now = now), 0.0)
        assertEquals(0.0, DeliveryApiClient.retryAfterSeconds(null, now = now), 0.0)
    }

    @Test
    fun pickupAndDeliveryActionsSurviveSyncErrors() {
        val id = UUID.randomUUID()
        for ((stage, attention) in listOf(
            TrackingStage.ReadyForPickup to ParcelAttention.ReadyForPickup,
            TrackingStage.FailedAttempt to ParcelAttention.FailedAttempt,
            TrackingStage.Customs to ParcelAttention.Customs,
            TrackingStage.Exception to ParcelAttention.Exception,
        )) {
            val parcel = makeParcel(id, events = listOf(event(id, stage, "2026-09-06T10:00:00Z"))).copy(syncStatus = SyncStatus.Error)
            assertEquals(attention, parcel.attention())
            assertEquals(stage, parcel.currentStage)
        }
    }

    @Test
    fun customsRequestToTheRecipientNeedsActionWhileItIsTheNewestScan() {
        val now = DateParser.date("2026-08-09T12:00:00Z")!!
        val id = UUID.randomUUID()
        // As the server serves it (parcelPriority.test.ts).
        val held = ApiJson.decodeFromString(
            TrackingEvent.serializer(),
            """
                {"id":"${UUID.randomUUID()}","package_id":"$id","stage":"customs","description":"Duties or taxes are due on this package",
                 "occurred_at":"2026-08-09T08:00:00Z","recipient_action":"duties"}
            """.trimIndent(),
        )
        assertEquals(RecipientAction.Duties, held.recipientAction)
        var parcel = makeParcel(id = id, events = listOf(event(id, TrackingStage.InTransit, "2026-08-08T10:00:00Z"), held))
        assertEquals(ParcelAttention.CustomsDuties, parcel.attention(now))
        assertEquals("attention.customs_duties", parcel.notice(now)?.localizationKey)
        assertNull(ParcelOrganizer.nextDelivery(listOf(parcel), now))
        parcel = parcel.copy(syncStatus = SyncStatus.Error)
        assertEquals(ParcelAttention.CustomsDuties, parcel.attention(now))
        // Each request reads as the web's label.
        for ((action, attention) in listOf(
            RecipientAction.TaxId to ParcelAttention.CustomsTaxId, RecipientAction.Duties to ParcelAttention.CustomsDuties,
            RecipientAction.Documents to ParcelAttention.CustomsDocuments,
        )) {
            assertEquals(attention, ParcelAttention(action))
            assertEquals("attention.customs_${action.rawValue}", attention.localizationKey)
        }
        // Paid: the carrier moved on.
        val released = makeParcel(id = id, events = listOf(held, event(id, TrackingStage.InTransit, "2026-08-09T10:00:00Z")))
        assertNull(released.attention(now))
    }

    // As the web's page (parcelCard.ts).
    @Test
    fun aSharedLinksCardFlagsCustomsAMissedDeliveryAndAProblem() {
        val now = DateParser.date("2026-08-09T12:00:00Z")!!
        val id = UUID.randomUUID()
        fun parcel(stage: TrackingStage, action: RecipientAction? = null, at: String = "2026-08-09T08:00:00Z") =
            makeParcel(id = id, events = listOf(event(id, stage, at).copy(recipientAction = action)))
        for ((stage, action, flag) in listOf(
            Triple(TrackingStage.Customs, null, ParcelAttention.Customs),
            Triple(TrackingStage.Customs, RecipientAction.TaxId, ParcelAttention.CustomsTaxId),
            Triple(TrackingStage.Customs, RecipientAction.Duties, ParcelAttention.CustomsDuties),
            Triple(TrackingStage.Customs, RecipientAction.Documents, ParcelAttention.CustomsDocuments),
            Triple(TrackingStage.FailedAttempt, null, ParcelAttention.FailedAttempt),
            Triple(TrackingStage.Exception, null, ParcelAttention.Exception),
        )) {
            val held = parcel(stage, action)
            assertEquals(flag, held.sharedFlag(now))
            val failed = held.copy(syncStatus = SyncStatus.Error)
            assertEquals(flag, failed.sharedFlag(now))
            // The carrier's site down is said in place of customs, not of what waits on the reader.
            val down = failed.copy(carrierOutage = CarrierOutage(held.carrier, since = "2026-08-09T06:00:00Z"))
            assertEquals(flag.takeIf { it != ParcelAttention.Customs }, down.sharedFlag(now))
        }
        // The card says each of these in its status or in a line of its own.
        for ((stage, date) in listOf(
            TrackingStage.InTransit to "2026-08-09T08:00:00Z", TrackingStage.InTransit to "2026-08-01T08:00:00Z",
            TrackingStage.ReadyForPickup to "2026-08-09T08:00:00Z", TrackingStage.Delivered to "2026-08-09T08:00:00Z",
        )) {
            assertNull("$stage at $date", parcel(stage, at = date).sharedFlag(now))
        }
        val problem = parcel(TrackingStage.Exception)
        assertNull(problem.copy(returnScan = problem.trackingEvents.first().id).sharedFlag(now))
    }

    @Test
    fun senderMetadataDecodesWithoutRequiringItOnOlderResponses() {
        val sender = ApiJson.decodeFromString(CarrierData.serializer(), """{"sender_name":"Example sender"}""")
        assertEquals("Example sender", sender.senderName)
        val older = ApiJson.decodeFromString(CarrierData.serializer(), "{}")
        assertNull(older.senderName)
    }

    @Test
    fun decodesRoutingInputNeededAndPromptsOnlyWhileAnotherCarrierWaits() {
        val packageId = UUID.randomUUID()
        val json = """
            {
              "packages": [{
                "id": "${packageId.uuidString}",
                "tracking_number": "12345678901",
                "label": "Test parcel",
                "carrier": "gls-de",
                "created_at": "2026-08-01T10:00:00Z",
                "sync_status": "ok",
                "carrier_data": { "routing": { "input_needed": { "carrier": "gls-ch", "field": "dpdPostcode" } } },
                "notifications_muted": false,
                "tracking_events": [{
                  "id": "${UUID.randomUUID().uuidString}",
                  "package_id": "${packageId.uuidString}",
                  "stage": "in_transit",
                  "description": "In transit",
                  "location": null,
                  "occurred_at": "2026-08-09T10:00:00Z"
                }]
              }]
            }
        """.trimIndent()
        val parcel = ApiJson.decodeFromString(PackageListResponse.serializer(), json).packages.first()
        assertEquals(CarrierInputNeeded(CarrierId.GlsCh, CarrierInputNeededField.DpdPostcode), parcel.inputNeeded)
        assertEquals(CarrierId.GlsCh, parcel.inputNeededPrompt?.carrier)

        // Its own carrier asks only while the parcel has no postcode and the sync error isn't already asking.
        val sameCarrier = parcel.copy(carrier = CarrierId.GlsCh)
        assertEquals(CarrierId.GlsCh, sameCarrier.inputNeededPrompt?.carrier)
        val withPostcode = sameCarrier.copy(dpdPostcode = "8000")
        assertNull(withPostcode.inputNeededPrompt)
        val errorAsks = sameCarrier.copy(syncError = "carrier:input_required")
        assertNull(errorAsks.inputNeededPrompt)
        // The postcode its own carrier refused is the owner's to check; another carrier's refusal is not.
        assertNull(withPostcode.refusedPostcode)
        var refused = withPostcode.copy(
            carrierData = withPostcode.carrierData?.copy(
                routing = withPostcode.carrierData.routing?.copy(postcodeRefused = CarrierPostcodeRefused(CarrierId.GlsCh)),
            ),
        )
        assertEquals("8000", refused.refusedPostcode)
        // Before its first scan the list says the postcode wasn't found, not that it waits for the carrier.
        val unscanned = refused.copy(trackingEvents = emptyList(), syncStatus = SyncStatus.Waiting)
        assertEquals("status.postcodeRefused", unscanned.displayStatus.key)
        assertEquals("status.postcodeRefused", unscanned.copy(syncStatus = SyncStatus.Error, syncError = "carrier:input_required").displayStatus.key)
        assertEquals("status.waitingFor", withPostcode.copy(trackingEvents = emptyList(), syncStatus = SyncStatus.Waiting).displayStatus.key)
        assertEquals("stage.in_transit", refused.displayStatus.key)
        refused = refused.copy(carrier = CarrierId.Dpd)
        assertNull(refused.refusedPostcode)
        val archived = parcel.copy(archivedAt = "2026-08-10T10:00:00Z")
        assertNull(archived.inputNeededPrompt)
        for (stage in listOf(TrackingStage.Delivered, TrackingStage.Returned)) {
            val finished = parcel.copy(trackingEvents = parcel.trackingEvents + event(packageId, stage, "2026-08-10T10:00:00Z"))
            assertNull(stage.rawValue, finished.inputNeededPrompt)
        }
        val trackingUrlNeeded = ApiJson.decodeFromString(CarrierInputNeeded.serializer(), """{"carrier":"gls-ch","field":"trackingUrl"}""")
        assertEquals(CarrierInputNeededField.TrackingUrl, trackingUrlNeeded.field)
        val link = parcel.copy(
            carrierData = parcel.carrierData?.copy(routing = parcel.carrierData.routing?.copy(inputNeeded = trackingUrlNeeded)),
        )
        assertNull(link.inputNeededPrompt)

        val older = ApiJson.decodeFromString(CarrierData.serializer(), """{"sender_name":"Example sender"}""")
        assertNull(older.routing)
        val untouched = parcel.copy(carrierData = older)
        assertNull(untouched.inputNeeded)
        assertNull(untouched.inputNeededPrompt)
    }

    @Test
    fun promptsForASuggestedCarrierOnlyWhileNobodyAnsweredForTheNumber() {
        val packageId = UUID.randomUUID()
        val json = """
            {
              "packages": [{
                "id": "${packageId.uuidString}",
                "tracking_number": "12345678",
                "label": "Test parcel",
                "carrier": "unknown",
                "created_at": "2026-08-01T10:00:00Z",
                "sync_status": "waiting",
                "carrier_data": { "routing": { "input_suggested": { "carrier": "mondial-relay", "field": "dpdPostcode" } } },
                "notifications_muted": false,
                "tracking_events": []
              }]
            }
        """.trimIndent()
        val parcel = ApiJson.decodeFromString(PackageListResponse.serializer(), json).packages.first()
        assertEquals(CarrierInputSuggested(CarrierId.MondialRelay, CarrierInputSuggestedField.DpdPostcode), parcel.inputSuggestedPrompt)
        assertNull(parcel.inputNeededPrompt)

        // Filed under a carrier, archived, with a scan, or once a carrier asks for the postcode itself: nothing suggested.
        val filed = parcel.copy(carrier = CarrierId.MondialRelay)
        assertNull(filed.inputSuggestedPrompt)
        val archived = parcel.copy(archivedAt = "2026-08-10T10:00:00Z")
        assertNull(archived.inputSuggestedPrompt)
        val scanned = parcel.copy(trackingEvents = parcel.trackingEvents + event(packageId, TrackingStage.InTransit, "2026-08-10T10:00:00Z"))
        assertNull(scanned.inputSuggestedPrompt)
        val needed = parcel.copy(
            carrierData = parcel.carrierData?.copy(
                routing = parcel.carrierData.routing?.copy(inputNeeded = CarrierInputNeeded(CarrierId.GlsCh, CarrierInputNeededField.DpdPostcode)),
            ),
        )
        assertNull(needed.inputSuggestedPrompt)
        assertEquals(CarrierId.GlsCh, needed.inputNeededPrompt?.carrier)
    }

    /**
     * A JT number nobody answered for, which J&T China shows only with the last 4 digits of a phone: the account's
     * parcel suggests J&T China with them, on the same terms as a postcode, and asks for nothing else meanwhile.
     */
    @Test
    fun promptsForThePhoneDigitsASuggestedCarrierShowsTheNumberWith() {
        val packageId = UUID.randomUUID()
        val json = """
            {
              "packages": [{
                "id": "${packageId.uuidString}",
                "tracking_number": "JT0805136742918",
                "label": "Test parcel",
                "carrier": "unknown",
                "created_at": "2026-08-01T10:00:00Z",
                "last_synced_at": "2026-08-01T10:05:00Z",
                "sync_status": "ok",
                "carrier_data": { "routing": { "input_suggested": { "carrier": "j-and-t-cn", "field": "phoneDigits" } } },
                "notifications_muted": false,
                "tracking_events": []
              }]
            }
        """.trimIndent()
        val parcel = ApiJson.decodeFromString(PackageListResponse.serializer(), json).packages.first()
        assertEquals(CarrierInputSuggested(CarrierId.JAndTCn, CarrierInputSuggestedField.PhoneDigits), parcel.inputSuggestedPrompt)
        val catalog = CarrierCatalog(cacheFile = null)
        assertFalse(parcel.showsMoreWithPhoneDigits(catalog))
        assertFalse(parcel.showsMoreWithPostcode(catalog))
        assertNull(parcel.nonTrackingShape)

        // Filed under a carrier, archived or with a scan: nothing suggested.
        assertNull(parcel.copy(carrier = CarrierId.JAndTCn, phoneDigits = "0123").inputSuggestedPrompt)
        assertNull(parcel.copy(archivedAt = "2026-08-10T10:00:00Z").inputSuggestedPrompt)
        val scanned = parcel.copy(trackingEvents = parcel.trackingEvents + event(packageId, TrackingStage.InTransit, "2026-08-10T10:00:00Z"))
        assertNull(scanned.inputSuggestedPrompt)

        // A shop's order number filed under the shop itself, a synthetic AliExpress one: its owner is told where the
        // tracking number is. Another carrier may still answer for its number.
        val order = parcel.copy(trackingNumber = "3071234567890123", carrier = CarrierId.Aliexpress, carrierData = null)
        assertEquals(NonTrackingShape.Order(shop = "aliexpress"), order.nonTrackingShape)
        assertNull(order.copy(carrier = CarrierId.CanadaPost).nonTrackingShape)
        assertNull(order.copy(trackingNumber = "10293").nonTrackingShape)
    }

    @Test
    fun asksForThePostcodeACheckedParcelsCarrierShowsMoreWith() {
        val catalog = CarrierCatalog(cacheFile = null)
        val json = """
            {
              "packages": [{
                "id": "${UUID.randomUUID().uuidString}",
                "tracking_number": "06080000000002",
                "label": "Test parcel",
                "carrier": "dpd",
                "created_at": "2026-08-01T10:00:00Z",
                "last_synced_at": "2026-08-02T10:00:00Z",
                "sync_status": "ok",
                "notifications_muted": false,
                "tracking_events": []
              }]
            }
        """.trimIndent()
        val parcel = ApiJson.decodeFromString(PackageListResponse.serializer(), json).packages.first()
        assertTrue(parcel.showsMoreWithPostcode(catalog))

        // Not before its first check, which gives it the account's own postcode, nor with one, nor once archived.
        assertFalse(parcel.copy(lastSyncedAt = null).showsMoreWithPostcode(catalog))
        assertFalse(parcel.copy(dpdPostcode = "8000").showsMoreWithPostcode(catalog))
        // Nor for a parcel followed without an account whose lookup had one, which its link never shows.
        assertFalse(parcel.showsMoreWithPostcode(catalog, postcodeGiven = true))
        assertFalse(parcel.copy(archivedAt = "2026-08-10T10:00:00Z").showsMoreWithPostcode(catalog))
        // DHL needs it for some twelve-digit numbers only, and asks for those.
        assertFalse(parcel.copy(carrier = CarrierId.Dhl, trackingNumber = "000000000012").showsMoreWithPostcode(catalog))
    }

    /** The service says when a waiting parcel's place would come with the delivery postcode; its page asks for it then. */
    @Test
    fun asksForThePostcodeThatNamesWhereAParcelWaits() {
        val catalog = CarrierCatalog(CarrierCatalogTestFixtures.pickupInputCatalogData)
        val parcel = makeParcel(trackingNumber = "00340434000000000012").copy(carrier = CarrierId.Dhl, pickupPostcodeAsked = true)
        assertTrue(parcel.asksPickupPostcode(catalog))
        assertFalse(parcel.showsMoreWithPostcode(catalog))
        assertFalse(parcel.copy(dpdPostcode = "10115").asksPickupPostcode(catalog))
        assertFalse(parcel.copy(pickupPostcodeAsked = null).asksPickupPostcode(catalog))
        // A carrier whose field this build doesn't know is not asked about.
        assertFalse(parcel.copy(carrier = CarrierId.Dpd).asksPickupPostcode(catalog))
    }

    @Test
    fun asksForThePhoneDigitsACheckedParcelsCarrierShowsItsScansWith() {
        val catalog = CarrierCatalog(CarrierCatalogTestFixtures.phoneDigitsCatalogData)
        val json = """
            {
              "packages": [{
                "id": "${UUID.randomUUID().uuidString}",
                "tracking_number": "JMX000000000001",
                "label": "Test parcel",
                "carrier": "j-and-t-mx",
                "created_at": "2026-11-01T10:00:00Z",
                "last_synced_at": "2026-11-02T10:00:00Z",
                "sync_status": "ok",
                "phone_digits": null,
                "notifications_muted": false,
                "tracking_events": []
              }]
            }
        """.trimIndent()
        val parcel = ApiJson.decodeFromString(PackageListResponse.serializer(), json).packages.first()
        assertNull(parcel.phoneDigits)
        assertTrue(parcel.showsMoreWithPhoneDigits(catalog))
        assertFalse(parcel.showsMoreWithPostcode(catalog))

        // Not with the digits, nor before its first check, once archived, delivered or returned, nor while the sync
        // error asks for them already.
        val given = ApiJson.decodeFromString(
            PackageListResponse.serializer(), json.replace("\"phone_digits\": null", "\"phone_digits\": \"0472\""),
        ).packages.first()
        assertEquals("0472", given.phoneDigits)
        assertFalse(given.showsMoreWithPhoneDigits(catalog))
        assertFalse(parcel.copy(lastSyncedAt = null).showsMoreWithPhoneDigits(catalog))
        assertFalse(parcel.copy(archivedAt = "2026-11-03T10:00:00Z").showsMoreWithPhoneDigits(catalog))
        for (stage in listOf(TrackingStage.Delivered, TrackingStage.Returned)) {
            val finished = parcel.copy(trackingEvents = listOf(event(parcel.id, stage, "2026-11-03T10:00:00Z")))
            assertFalse(stage.rawValue, finished.showsMoreWithPhoneDigits(catalog))
        }
        val moving = parcel.copy(trackingEvents = listOf(event(parcel.id, TrackingStage.InTransit, "2026-11-03T10:00:00Z")))
        assertTrue(moving.showsMoreWithPhoneDigits(catalog))
        assertFalse(parcel.copy(syncError = "carrier:input_required").showsMoreWithPhoneDigits(catalog))
        // A postcode asked for comes first.
        val postcode = parcel.copy(
            carrierData = CarrierData(routing = CarrierDataRouting(inputNeeded = CarrierInputNeeded(CarrierId.Dpd, CarrierInputNeededField.DpdPostcode))),
        )
        assertNotNull(postcode.inputNeededPrompt)
        assertFalse(postcode.showsMoreWithPhoneDigits(catalog))
        // A carrier that never reads them, and a parcel followed without an account, whose link never says if it has them.
        assertFalse(parcel.copy(carrier = CarrierId.Dpd, trackingNumber = "06080000000002").showsMoreWithPhoneDigits(catalog))
        assertFalse(parcel.showsMoreWithPhoneDigits(catalog, knowsInputs = false))
    }

    /** A parcel whose carrier shows nothing before its owner gives a detail says which one, with no failed update beside it. */
    @Test
    fun saysWhichDetailTheParcelsCarrierNeeds() {
        for ((detail, key) in listOf(NeededDetail.Postcode to "status.inputNeeded", NeededDetail.PhoneDigits to "status.phoneDigitsNeeded")) {
            val failed = makeParcel(UUID.randomUUID(), events = emptyList()).copy(
                carrier = CarrierId.JAndTCn, createdAt = "2026-12-02T10:00:00Z", lastSyncedAt = "2026-12-20T10:00:00Z",
                syncStatus = SyncStatus.Error, syncError = "carrier:input_required",
            )
            assertEquals("status.failed", failed.displayStatus.key)
            assertEquals(ParcelAttention.SyncError, failed.notice())
            assertTrue(failed.updateFailed)

            val needing = failed.copy(needsDetail = detail)
            assertEquals(ParcelDisplayStatus(key, ParcelTone.Warning, syncing = false), needing.displayStatus)
            assertNull(needing.notice())
            assertFalse(needing.updateFailed)
            val waiting = needing.copy(syncStatus = SyncStatus.Waiting, syncError = null)
            assertEquals(key, waiting.displayStatus.key)
            assertNull(waiting.notice())
            // A check under way, a number to check and a scan say more.
            assertEquals("status.syncing", needing.copy(syncStatus = SyncStatus.Syncing).displayStatus.key)
            assertEquals("status.checkNumber", needing.copy(syncError = "carrier:refused_number").displayStatus.key)
            val moving = needing.copy(trackingEvents = listOf(event(needing.id, TrackingStage.InTransit, "2026-12-02T10:00:00Z")))
            assertEquals("stage.in_transit", moving.displayStatus.key)
        }
    }

    /** The phone digits its own carrier refused are the owner's to check, until the next check asks with others. */
    @Test
    fun saysWhichPhoneDigitsTheParcelsCarrierRefused() {
        val given = makeParcel(UUID.randomUUID(), events = emptyList()).copy(
            trackingNumber = "JT0000000000001", carrier = CarrierId.JAndTCn, phoneDigits = "0472", lastSyncedAt = "2026-12-02T10:00:00Z",
            syncStatus = SyncStatus.Error, syncError = "carrier:input_required",
        )
        assertNull(given.refusedPhoneDigits)
        assertEquals("status.failed", given.displayStatus.key)

        val refused = given.copy(
            carrierData = ApiJson.decodeFromString(CarrierData.serializer(), """{"routing":{"phone_digits_refused":{"carrier":"j-and-t-cn"}}}"""),
        )
        assertEquals("0472", refused.refusedPhoneDigits)
        assertEquals("status.phoneDigitsRefused", refused.displayStatus.key)
        assertEquals("status.phoneDigitsRefused", refused.copy(syncStatus = SyncStatus.Waiting, syncError = null).displayStatus.key)
        // Another source's scans say where it is.
        val moving = refused.copy(trackingEvents = listOf(event(refused.id, TrackingStage.InTransit, "2026-12-02T10:00:00Z")))
        assertEquals("0472", moving.refusedPhoneDigits)
        assertEquals("stage.in_transit", moving.displayStatus.key)
        // Changed since, taken away, or given to another carrier.
        assertNull(refused.copy(lastSyncedAt = null).refusedPhoneDigits)
        assertNull(refused.copy(phoneDigits = null).refusedPhoneDigits)
        assertNull(refused.copy(carrier = CarrierId.JAndTMx).refusedPhoneDigits)
    }

    @Test
    fun theDemoKeepsTheDigitsWithItsCarrierAndForgetsThemWithout() {
        val repo = DemoRepository(MemoryDefaults(), language = { AppLanguage.En })
        val added = repo.add(CreatePackageRequest(trackingNumber = "JMX000000000001", label = "", carrier = CarrierId.JAndTMx, phoneDigits = "0472"))
        assertEquals("0472", added.phoneDigits)
        val kept = repo.changeCarrier(
            added.id, CarrierId.JAndTMx, trackingUrl = null, dpdPostcode = null, dpdPostcodeCountry = null, phoneDigits = "0473",
        )
        assertEquals("0473", kept.phoneDigits)
        val cleared = repo.changeCarrier(added.id, CarrierId.JAndTCn, trackingUrl = null, dpdPostcode = null, dpdPostcodeCountry = null)
        assertNull(cleared.phoneDigits)
    }

    /**
     * "Do you know who delivers it?" stands under the card of a parcel nobody answered for, whatever else its number
     * suggests; a postcode asked for goes first.
     */
    @Test
    fun asksWhoDeliversAParcelOnlyWhileNobodyAnsweredForIt() {
        val packageId = UUID.randomUUID()
        val json = """
            {
              "packages": [{
                "id": "${packageId.uuidString}",
                "tracking_number": "12345678",
                "label": "Test parcel",
                "carrier": "unknown",
                "created_at": "2026-08-01T10:00:00Z",
                "sync_status": "waiting",
                "carrier_data": { "routing": {
                  "input_suggested": { "carrier": "mondial-relay", "field": "dpdPostcode" },
                  "carrier_question": { "kind": "several", "choices": [
                    { "name": "DPD", "carriers": ["dpd-fr", "dpd-de"] }, { "carriers": ["mondial-relay"] }
                  ] }
                } },
                "notifications_muted": false,
                "tracking_events": []
              }]
            }
        """.trimIndent()
        val parcel = ApiJson.decodeFromString(PackageListResponse.serializer(), json).packages.first()
        fun routed(change: (CarrierDataRouting) -> CarrierDataRouting): Parcel =
            parcel.copy(carrierData = parcel.carrierData?.copy(routing = parcel.carrierData.routing?.let(change)))
        assertEquals(
            CarrierQuestion(CarrierQuestionKind.Several, listOf(
                CarrierQuestionChoicesItem("DPD", listOf(CarrierId.DpdFr, CarrierId.DpdDe)), CarrierQuestionChoicesItem(carriers = listOf(CarrierId.MondialRelay)),
            )),
            parcel.carrierAsk,
        )
        // The postcode is asked for once that carrier is tapped; without the question, on the card.
        assertNull(parcel.postcodeAsk)
        val suggested = routed { it.copy(carrierQuestion = null) }
        assertNull(suggested.carrierAsk)
        assertEquals("suggested", suggested.postcodeAsk)

        // Filed under a carrier, archived, with a scan, or once a postcode is asked for: nobody is asked who delivers it.
        val filed = parcel.copy(carrier = CarrierId.MondialRelay)
        assertNull(filed.carrierAsk)
        assertNull(parcel.copy(archivedAt = "2026-08-10T10:00:00Z").carrierAsk)
        val scanned = parcel.copy(trackingEvents = parcel.trackingEvents + event(packageId, TrackingStage.InTransit, "2026-08-10T10:00:00Z"))
        assertNull(scanned.carrierAsk)
        assertNull(routed { it.copy(inputNeeded = CarrierInputNeeded(CarrierId.GlsCh, CarrierInputNeededField.DpdPostcode)) }.carrierAsk)
        assertNull(routed { it.copy(providerInputNeeded = ProviderInputNeeded("17TRACK", ProviderInputNeededField.DpdPostcode)) }.carrierAsk)

        // A week after it was added, its reader is asked to check the number.
        val week = DateParser.date(parcel.createdAt)!!.plusSeconds(Parcel.unfoundWeek.toLong())
        assertFalse(parcel.unfoundForAWeek(week.minusSeconds(1)))
        assertTrue(parcel.unfoundForAWeek(week))
        assertFalse(filed.unfoundForAWeek(week))
        assertFalse(scanned.unfoundForAWeek(week))
    }

    /** The carrier its number points to is a guess: neither the status nor the name says it. */
    @Test
    fun namesNoCarrierUntilOneAnswers() {
        val packageId = UUID.randomUUID()
        // A synthetic number in DPD Switzerland's depot range, which no carrier has answered for yet.
        val json = """
            {
              "packages": [{
                "id": "${packageId.uuidString}",
                "tracking_number": "06080000000002",
                "label": "Test parcel",
                "carrier": "unknown",
                "created_at": "2026-10-28T09:00:00Z",
                "sync_status": "waiting",
                "carrier_data": { "routing": { "likely_carrier": { "carrier": "dpd", "since": "2026-10-28T10:00:00Z" } } },
                "notifications_muted": false,
                "tracking_events": []
              }]
            }
        """.trimIndent()
        val parcel = ApiJson.decodeFromString(PackageListResponse.serializer(), json).packages.first()
        assertEquals(CarrierId.Dpd, parcel.carrierData?.routing?.likelyCarrier?.carrier)
        assertEquals("status.noHistory", parcel.displayStatus.key)
        val localizer = Localizer(AppLanguage.En)
        for (language in AppLanguage.entries) {
            localizer.language = language
            assertFalse("$language", localizer.parcelStatus(parcel).contains("DPD"))
            assertEquals("$language", CarrierVisualIdentity.of(CarrierId.Unknown, language = language), CarrierVisualIdentity.shown(parcel, localizer = localizer))
        }
        localizer.language = AppLanguage.En
        // Once a carrier answers for the number, the parcel is filed under it and named after it.
        val filed = parcel.copy(carrier = CarrierId.Seur)
        assertEquals("status.waitingFor", filed.displayStatus.key)
        assertEquals("Waiting for SEUR", localizer.parcelStatus(filed))
        assertEquals("SEUR", CarrierVisualIdentity.shown(filed, localizer = localizer).name)
    }

    @Test
    fun tellsAnOrderNumberOrAShortNumberNoCarrierAnsweredFor() {
        // Synthetic numbers: Amazon's without hyphens, AliExpress's, Temu's as a lookup stores it, a short one.
        assertEquals(NonTrackingShape.Order(shop = "amazon"), CarrierCatalog.nonTrackingShape("30245719832294617"))
        assertEquals(NonTrackingShape.Order(shop = "aliexpress"), CarrierCatalog.nonTrackingShape("3041234567890123"))
        // Mercado Libre's order and pack ids: 16 digits that start 2000, named Mercado Livre in Brazil's Portuguese.
        assertEquals(NonTrackingShape.Order(shop = "mercadolibre"), CarrierCatalog.nonTrackingShape("2000123456789012"))
        assertNull(CarrierCatalog.nonTrackingShape("200012345678901"))
        assertNull(CarrierCatalog.nonTrackingShape("2001123456789012"))
        assertEquals("Mercado Libre", NonTrackingShape.shopName("mercadolibre", AppLanguage.Es))
        assertEquals("Mercado Livre", NonTrackingShape.shopName("mercadolibre", AppLanguage.PtBr))
        assertEquals("Amazon", NonTrackingShape.shopName("amazon", AppLanguage.PtBr))
        // The parcel page tells Mercado Libre's buyers where the number is; other shops' notes name the shop.
        val localizer = Localizer(AppLanguage.En)
        assertEquals(localizer.text("link.notTracking.mercadolibre"), NonTrackingShape.orderNote("mercadolibre", localizer, AppLanguage.En))
        assertTrue(NonTrackingShape.orderNote("mercadolibre", localizer, AppLanguage.En).contains("My purchases"))
        assertEquals(
            localizer.text("link.notTracking.order", mapOf("shop" to "AliExpress")), NonTrackingShape.orderNote("aliexpress", localizer, AppLanguage.En),
        )
        // TikTok Shop's order ids (synthetic): 18 digits that start 576 or 577; its note points to the order in TikTok.
        assertEquals(NonTrackingShape.Order(shop = "tiktok"), CarrierCatalog.nonTrackingShape("576123456789012345"))
        assertEquals(NonTrackingShape.Order(shop = "tiktok"), CarrierCatalog.nonTrackingShape("577000000000000001"))
        assertNull(CarrierCatalog.nonTrackingShape("578123456789012345"))
        assertNull(CarrierCatalog.nonTrackingShape("57612345678901234"))
        assertEquals(localizer.text("link.notTracking.tiktok"), NonTrackingShape.orderNote("tiktok", localizer, AppLanguage.En))
        assertTrue(NonTrackingShape.orderNote("tiktok", localizer, AppLanguage.En).contains("TikTok app"))
        // Douglas's order numbers (synthetic): DGL, a country's two letters and 10 digits, or SWECN and 11 digits.
        assertEquals(NonTrackingShape.Order(shop = "douglas"), CarrierCatalog.nonTrackingShape("DGLDE0123456789"))
        assertEquals(NonTrackingShape.Order(shop = "douglas"), CarrierCatalog.nonTrackingShape("SWECN01234567890"))
        assertNull(CarrierCatalog.nonTrackingShape("SWECN0123456789"))
        assertEquals(
            localizer.text("link.notTracking.order", mapOf("shop" to "Douglas")), NonTrackingShape.orderNote("douglas", localizer, AppLanguage.En),
        )
        assertEquals(NonTrackingShape.Order(shop = "temu"), CarrierCatalog.nonTrackingShape("PO00012345678901234567"))
        // Synthetic Shein package numbers: C2, a date and 8 digits; a month that is no date's isn't one.
        assertEquals(NonTrackingShape.SheinPackage, CarrierCatalog.nonTrackingShape("C25120374019286"))
        assertNull(CarrierCatalog.nonTrackingShape("C25130374019286"))
        assertTrue(localizer.text("link.notTracking.sheinPackage").contains("My orders"))
        // Synthetic order references: 20 digits that start 92 whose last digit is no GS1 check digit. With the check digit
        // USPS's numbers hold, a digit fewer or more, or 93, it isn't one (src/peek/lookup/reading.test.ts).
        assertEquals(NonTrackingShape.OrderReference, CarrierCatalog.nonTrackingShape("92830571946203817468"))
        assertEquals(NonTrackingShape.OrderReference, CarrierCatalog.nonTrackingShape("92164038752910643780"))
        assertNull(CarrierCatalog.nonTrackingShape("92830571946203817465"))
        assertNull(CarrierCatalog.nonTrackingShape("92471850362917405634"))
        assertNull(CarrierCatalog.nonTrackingShape("9283057194620381746"))
        assertNull(CarrierCatalog.nonTrackingShape("928305719462038174680"))
        assertNull(CarrierCatalog.nonTrackingShape("93830571946203817468"))
        assertTrue(CarrierCatalog.gs1CheckDigitHolds("92830571946203817465"))
        assertFalse(CarrierCatalog.gs1CheckDigitHolds("92830571946203817468"))
        assertTrue(localizer.text("link.notTracking.orderReference").contains("shop’s order number"))
        // Shapes only a parcel's own note reads (src/peek/lookup/reading.test.ts has the same numbers): AliExpress's 82
        // without Canada Post's check digit, TikTok Shop's in Brazil, Pinduoduo's date and 15 digits, IKEA and its order
        // number, and the 19 digits of Taobao or Douyin, which name no shop.
        assertEquals(NonTrackingShape.Order(shop = "aliexpress"), CarrierCatalog.unansweredShape("8214567890123456"))
        assertNull(CarrierCatalog.unansweredShape("8214567890123457"))
        assertEquals(NonTrackingShape.Order(shop = "tiktok"), CarrierCatalog.unansweredShape("586075287702374196"))
        assertNull(CarrierCatalog.unansweredShape("596075287702374196"))
        assertEquals(NonTrackingShape.Order(shop = "pinduoduo"), CarrierCatalog.unansweredShape("200425485232476830887"))
        assertNull(CarrierCatalog.unansweredShape("201325485232476830887"))
        assertNull(CarrierCatalog.unansweredShape("200425485232000830887"))
        assertEquals(NonTrackingShape.Order(shop = "ikea"), CarrierCatalog.unansweredShape("IKEA1592863459"))
        assertEquals(NonTrackingShape.Order(shop = "ikea"), CarrierCatalog.unansweredShape("IKEA15928634590010"))
        assertNull(CarrierCatalog.unansweredShape("IKEA159286345900"))
        assertEquals(NonTrackingShape.Order(shop = "ikea"), CarrierCatalog.unansweredShape("1645728391"))
        assertNull(CarrierCatalog.unansweredShape("1645728394"))
        assertNull(CarrierCatalog.unansweredShape("1592863459"))
        assertEquals(NonTrackingShape.OrderReference, CarrierCatalog.unansweredShape("5113812345678906727"))
        assertEquals(NonTrackingShape.OrderReference, CarrierCatalog.unansweredShape("6949590647158888888"))
        assertNull(CarrierCatalog.unansweredShape("6949500007158888888"))
        // Zara, MediaMarkt (MediaWorld in Italy), El Corte Inglés, Cdiscount, Leroy Merlin, Lidl, Apple, and Shopee's with BR.
        val orders = mapOf(
            "54512345678" to "zara",
            "341234567" to "mediamarkt",
            "2692345123456" to "elcorteingles",
            "2633112345678" to "elcorteingles",
            "IKC123456789" to "ikea",
            "26120318471A2B3" to "cdiscount",
            "26331L12345A" to "leroymerlin",
            "2561234565" to "lidl",
            "W1234567890" to "apple",
            "BR261203ABCD1234" to "shopee",
        )
        for ((number, shop) in orders) {
            assertEquals(number, NonTrackingShape.Order(shop = shop), CarrierCatalog.unansweredShape(number))
            assertNull(number, CarrierCatalog.nonTrackingShape(number))
        }
        for (number in listOf(
            "55612345678", "321234567", "2692367123456", "2633112345677", "26331L123451", "261203184712345",
            "26371L12345", "2561234561", "W123456789", "BR261234567890A",
        )) {
            assertNull(number, CarrierCatalog.unansweredShape(number))
        }
        assertEquals("MediaWorld", NonTrackingShape.shopName("mediamarkt", AppLanguage.It))
        assertEquals("MediaMarkt", NonTrackingShape.shopName("mediamarkt", AppLanguage.Es))
        for ((shop, name) in listOf("ikea" to "IKEA", "pinduoduo" to "Pinduoduo")) {
            assertEquals(
                localizer.text("link.notTracking.order", mapOf("shop" to name)), NonTrackingShape.orderNote(shop, localizer, AppLanguage.En),
            )
        }
        assertEquals(NonTrackingShape.Short, CarrierCatalog.nonTrackingShape("10293"))
        assertNull(CarrierCatalog.nonTrackingShape("99945719832294617"))
        assertNull(CarrierCatalog.nonTrackingShape("12345678"))
        // Synthetic shipping container numbers whose ISO 6346 check digit adds up, one through its remainder of 10;
        // one whose check digit doesn't, and four letters and seven digits that aren't a freight container's.
        assertEquals(NonTrackingShape.Container, CarrierCatalog.nonTrackingShape("TEMU1234565"))
        assertEquals(NonTrackingShape.Container, CarrierCatalog.nonTrackingShape("TEMU0000080"))
        assertNull(CarrierCatalog.nonTrackingShape("TEMU1234567"))
        assertNull(CarrierCatalog.nonTrackingShape("ZZZJ0000008"))
        // Synthetic numbers that start like UPS's or J&T Australia's with a character missing or one too many; UPS's
        // own length, a DHL rule of several lengths, two characters short, and one character off two carriers' numbers.
        val missing = NonTrackingShape.Change.Missing
        assertEquals(NonTrackingShape.Mistyped(CarrierId.Ups, missing), CarrierCatalog.nonTrackingShape("1Z999AA1012345678"))
        assertEquals(NonTrackingShape.Mistyped(CarrierId.Ups, NonTrackingShape.Change.Extra), CarrierCatalog.nonTrackingShape("1Z999AA101234567840"))
        assertEquals(NonTrackingShape.Mistyped(CarrierId.JAndTAu, missing), CarrierCatalog.nonTrackingShape("JTAU12345678901"))
        // J&T Germany's rule leaves out the numbers its other rule takes, still twelve digits.
        assertEquals(NonTrackingShape.Mistyped(CarrierId.JAndTDe, NonTrackingShape.Change.Extra), CarrierCatalog.nonTrackingShape("JTDE1234567890123"))
        assertEquals(NonTrackingShape.Mistyped(CarrierId.JAndTDe, missing), CarrierCatalog.nonTrackingShape("JTDE12345678901"))
        // Synthetic J&T Germany numbers whose check digits add up, JTDE580057748205 with its last 0 typed twice and
        // JTDE580057748256 with a 2 typed twice: the reading with one taken out is the one whose check digit adds up.
        // With the last digit wrong too, none does. A 0 of the run after the first two digits typed twice is read as
        // the number itself, so nothing is suggested.
        // J&T Australia's numbers have no check digit. China Post's ZA shape is also AuExpress's, so a ZA number a
        // digit too long names no carrier.
        val extra = NonTrackingShape.Change.Extra
        val doubled = NonTrackingShape.Mistyped(CarrierId.JAndTDe, extra, suggestion = "JTDE580057748256")
        assertEquals(NonTrackingShape.Mistyped(CarrierId.JAndTDe, extra, suggestion = "JTDE580057748205"),
            CarrierCatalog.nonTrackingShape("JTDE5800577482005"))
        assertEquals(doubled, CarrierCatalog.nonTrackingShape("JTDE5800577482256"))
        assertNull(CarrierCatalog.nonTrackingShape("JTDE5800057748256"))
        assertEquals("link.notTracking.extraSuggested", doubled.noteKey)
        assertEquals(NonTrackingShape.Mistyped(CarrierId.JAndTDe, extra), CarrierCatalog.nonTrackingShape("JTDE5800057748257"))
        assertEquals(NonTrackingShape.Mistyped(CarrierId.JAndTAu, extra), CarrierCatalog.nonTrackingShape("JTAU5582047193650"))
        assertNull(CarrierCatalog.nonTrackingShape("ZA714334128174"))
        assertNull(CarrierCatalog.nonTrackingShape("1Z999AA10123456784"))
        assertNull(CarrierCatalog.nonTrackingShape("JJD0000000000000000"))
        assertNull(CarrierCatalog.nonTrackingShape("1Z999AA10123456"))
        assertNull(CarrierCatalog.nonTrackingShape("JTE12345678901"))
        // Synthetic numbers a digit short of the international postal shape and one over it: each reading with the
        // digit put back or taken out whose check digit adds up is India Post's, or Swiss Post's. No post ends in XX.
        val indiaPost = NonTrackingShape.Mistyped(CarrierId.IndiaPost, missing, postal = true)
        assertEquals(indiaPost, CarrierCatalog.nonTrackingShape("CH12345678IN"))
        assertEquals("link.notTracking.digitMissing", indiaPost.noteKey)
        assertEquals(NonTrackingShape.Mistyped(CarrierId.SwissPost, NonTrackingShape.Change.Extra, postal = true), CarrierCatalog.nonTrackingShape("RR1234567850CH"))
        assertNull(CarrierCatalog.nonTrackingShape("CH12345678XX"))
        assertNull(CarrierCatalog.nonTrackingShape("CH123456785IN"))
        assertEquals("link.notTracking.extra", NonTrackingShape.Mistyped(CarrierId.Ups, NonTrackingShape.Change.Extra).noteKey)

        val packageId = UUID.randomUUID()
        val json = """
            {
              "packages": [{
                "id": "${packageId.uuidString}",
                "tracking_number": "30245719832294617",
                "label": "Test parcel",
                "carrier": "unknown",
                "created_at": "2026-08-01T10:00:00Z",
                "sync_status": "waiting",
                "notifications_muted": false,
                "tracking_events": []
              }]
            }
        """.trimIndent()
        val parcel = ApiJson.decodeFromString(PackageListResponse.serializer(), json).packages.first()
        assertEquals(NonTrackingShape.Order(shop = "amazon"), parcel.nonTrackingShape)
        // A shape some carriers' numbers fit too is told only once the first check found no carrier.
        val zara = parcel.copy(trackingNumber = "54512345678")
        assertNull(zara.nonTrackingShape)
        assertEquals(NonTrackingShape.Order(shop = "zara"), zara.copy(lastSyncedAt = "2026-08-01T10:01:00Z").nonTrackingShape)
        // Filed under a carrier, or with a carrier its own format points to: nothing said.
        val filed = parcel.copy(carrier = CarrierId.Ups)
        assertNull(filed.nonTrackingShape)
        val likely = parcel.copy(
            carrierData = CarrierData(routing = CarrierDataRouting(likelyCarrier = LikelyCarrier(CarrierId.Brt, "2026-08-01T10:00:00Z"))),
        )
        assertNull(likely.nonTrackingShape)
        // Nor beside "Do you know who delivers it?".
        val asked = parcel.copy(
            carrierData = CarrierData(routing = CarrierDataRouting(carrierQuestion = CarrierQuestion(CarrierQuestionKind.None, choices = emptyList()))),
        )
        assertNull(asked.nonTrackingShape)
    }

    @Test
    fun journalShowsAnEarlierCarriersCopyUnderTheScanItRepeats() {
        val packageId = UUID.randomUUID()
        val (scan, copy, other, orphan) = List(4) { UUID.randomUUID() }
        fun event(id: UUID, description: String, at: String, relayOf: UUID?): String = """
            {"id": "${id.uuidString}", "package_id": "${packageId.uuidString}", "stage": "in_transit",
             "description": "$description", "location": null, "occurred_at": "$at"${relayOf?.let { ", \"relay_of\": \"${it.uuidString}\"" } ?: ""}}
        """.trimIndent()
        val json = """
            {"packages": [{
              "id": "${packageId.uuidString}", "tracking_number": "RELAYTEST0001", "label": "Relayed", "carrier": "dhl",
              "created_at": "2026-09-01T10:00:00Z", "expected_delivery": null, "last_status_text": null, "last_synced_at": null,
              "sync_status": "ok", "sync_error": null, "tracking_url": null, "dpd_postcode": null, "archived_at": null,
              "notifications_muted": false,
              "tracking_events": [
                ${event(scan, "Arrival in destination country", "2026-09-09T14:16:51Z", null)},
                ${event(copy, "The shipment has arrived in the destination country", "2026-09-09T14:16:00Z", scan)},
                ${event(other, "Sorted for delivery", "2026-09-09T15:42:29Z", null)},
                ${event(orphan, "The shipment is being prepared for delivery", "2026-09-10T04:44:00Z", UUID.randomUUID())}
              ]
            }]}
        """.trimIndent()
        val parcel = ApiJson.decodeFromString(PackageListResponse.serializer(), json).packages.first()
        assertEquals(scan, parcel.trackingEvents.first { it.id == copy }.relayOf)
        // The copy is a line under its scan; one whose scan is not there keeps its row.
        assertEquals(listOf(orphan, other, scan), parcel.journalEntries.map { it.id })
        assertEquals(listOf(copy), parcel.journalEntries.last().relays.map { it.id })
        assertTrue(parcel.journalEntries.dropLast(1).all { it.relays.isEmpty() })
    }

    /** A carrier's run of the very same update is one row, its newest scan, which names the run's first (`first_of_run`). */
    @Test
    fun journalNamesTheFirstScanOfACarriersRunOfTheSameUpdate() {
        val packageId = UUID.randomUUID()
        val (first, again, newest) = List(3) { UUID.randomUUID() }
        fun event(id: UUID, at: String, extra: String): String = """
            {"id": "${id.uuidString}", "package_id": "${packageId.uuidString}", "stage": "in_transit",
             "description": "In transit", "location": "SAMPLE HUB", "occurred_at": "$at"$extra}
        """.trimIndent()
        val json = """
            {"packages": [{
              "id": "${packageId.uuidString}", "tracking_number": "RUNTEST0001", "label": "Sitting", "carrier": "dhl",
              "created_at": "2026-12-01T08:00:00Z", "expected_delivery": null, "last_status_text": null, "last_synced_at": null,
              "sync_status": "ok", "sync_error": null, "tracking_url": null, "dpd_postcode": null, "archived_at": null,
              "notifications_muted": false,
              "tracking_events": [
                ${event(first, "2026-12-01T09:00:00Z", ", \"relay_of\": \"${newest.uuidString}\"")},
                ${event(again, "2026-12-02T09:00:00Z", ", \"relay_of\": \"${newest.uuidString}\"")},
                ${event(newest, "2026-12-03T09:00:00Z", ", \"first_of_run\": \"${first.uuidString}\"")}
              ]
            }]}
        """.trimIndent()
        val parcel = ApiJson.decodeFromString(PackageListResponse.serializer(), json).packages.first()
        assertEquals(listOf(newest), parcel.journalEntries.map { it.id })
        assertEquals(first, parcel.journalEntries.first().runStart?.id)
        assertNull(parcel.journalEntries.first().copy(relays = emptyList()).runStart)
    }

    @Test
    fun currentEventIsTheScanTheJournalShowsNotTheLineUnderIt() {
        val packageId = UUID.randomUUID()
        val scan = event(packageId, TrackingStage.InTransit, "2026-09-09T14:16:00Z")
            .copy(id = UUID.fromString("00000000-0000-4000-8000-000000000001"))
        val line = event(packageId, TrackingStage.InTransit, "2026-09-09T14:16:00Z")
            .copy(id = UUID.fromString("ffffffff-0000-4000-8000-000000000001"), relayOf = scan.id)
        // The line would win the tie on its id, or is a few seconds newer: the scan it sits under is the parcel's step.
        assertEquals(scan.id, makeParcel(id = packageId, events = listOf(scan, line)).currentEvent?.id)
        val newer = line.copy(occurredAt = "2026-09-09T14:16:20Z")
        assertEquals(scan.id, makeParcel(id = packageId, events = listOf(scan, newer)).currentEvent?.id)
    }

    @Test
    fun scansOfOneInstantAndStageReadInTheOrderTheirSourceListedThem() {
        val packageId = UUID.randomUUID()
        val arrived = event(packageId, TrackingStage.InTransit, "2026-09-09T14:16:00Z")
            .copy(id = UUID.fromString("ffffffff-0000-4000-8000-000000000001"), tieOrder = 0)
        val departed = arrived.copy(id = UUID.fromString("00000000-0000-4000-8000-000000000001"), tieOrder = 1)
        val unordered = arrived.copy(id = UUID.fromString("ffffffff-0000-4000-8000-000000000002"), tieOrder = null)
        // The ids would put the arrival first; a scan stored before the order goes after those with one.
        val parcel = makeParcel(id = packageId, events = listOf(unordered, arrived, departed))
        assertEquals(listOf(departed.id, arrived.id, unordered.id), parcel.sortedEvents.map { it.id })
        assertEquals(departed.id, parcel.currentEvent?.id)
    }

    @Test
    fun aClearanceAndAScanInTransitOfOneInstantReadInTheOrderTheirSourceListedThem() {
        val packageId = UUID.randomUUID()
        val at = "2026-11-28T19:55:00Z"
        // AliExpress lists "clearance started" (customs), then "clearance complete" (in transit), in one minute.
        val started = event(packageId, TrackingStage.Customs, at).copy(id = UUID.fromString("ffffffff-0000-4000-8000-000000000001"), tieOrder = 0)
        val complete = event(packageId, TrackingStage.InTransit, at).copy(id = UUID.fromString("00000000-0000-4000-8000-000000000001"), tieOrder = 1)
        assertEquals(TrackingStage.InTransit, makeParcel(id = packageId, events = listOf(started, complete)).currentStage)
        // The leg, then the clearance, keeps the clearance last; without the source's order, the clearance stays last.
        assertEquals(TrackingStage.Customs, makeParcel(id = packageId, events = listOf(started.copy(tieOrder = 1), complete.copy(tieOrder = 0))).currentStage)
        assertEquals(TrackingStage.Customs, makeParcel(id = packageId, events = listOf(started.copy(tieOrder = null), complete.copy(tieOrder = null))).currentStage)
    }

    @Test
    fun otherStagesOfOneInstantGoByProgressOverTheirSourcesListing() {
        val packageId = UUID.randomUUID()
        val at = "2026-11-20T09:00:00Z"
        // FedEx, SXW Express and Spring GDS list an acceptance after the scan in transit; Spring GDS a scan in transit after the round.
        listOf(TrackingStage.Accepted to TrackingStage.InTransit, TrackingStage.InTransit to TrackingStage.OutForDelivery).forEach { (listedLast, moved) ->
            val first = event(packageId, moved, at).copy(id = UUID.fromString("00000000-0000-4000-8000-000000000001"), tieOrder = 0)
            val last = event(packageId, listedLast, at).copy(id = UUID.fromString("ffffffff-0000-4000-8000-000000000001"), tieOrder = 1)
            val parcel = makeParcel(id = packageId, events = listOf(last, first))
            assertEquals(listOf(first.id, last.id), parcel.sortedEvents.map { it.id })
            assertEquals(moved, parcel.currentStage)
        }
    }

    @Test
    fun generatedRequestModelsEncodeApiFieldNamesAndEnumValues() {
        val packageRequest = CreatePackageRequest(
            trackingNumber = "99.34.123456.99999980",
            carrier = CarrierId.SwissPost,
            trackingUrl = "https://service.post.ch/parcel/123",
        )
        val packageJson = encode(ApiJson.encodeToString(CreatePackageRequest.serializer(), packageRequest))

        assertEquals(packageRequest.trackingNumber, packageJson["trackingNumber"]?.jsonPrimitive?.content)
        assertEquals("swiss-post", packageJson["carrier"]?.jsonPrimitive?.content)
        assertEquals(packageRequest.trackingUrl, packageJson["trackingUrl"]?.jsonPrimitive?.content)
        assertNull(packageJson["trackingURL"])

        val carrierRequest = ChangePackageCarrierRequest(carrier = CarrierId.MondialRelay, dpdPostcode = "59650")
        val carrierJson = encode(ApiJson.encodeToString(ChangePackageCarrierRequest.serializer(), carrierRequest))
        assertEquals("mondial-relay", carrierJson["carrier"]?.jsonPrimitive?.content)
        assertEquals("59650", carrierJson["dpdPostcode"]?.jsonPrimitive?.content)

        val installationId = UUID.randomUUID()
        val pushRequest = NativePushDeviceRequest(
            token = "device-token",
            installationId = installationId,
            environment = NativePushEnvironment.Production,
            locale = NativePushLocale.Fr,
            deviceName = "iPhone",
            sendTest = true,
        )
        val pushJson = encode(ApiJson.encodeToString(NativePushDeviceRequest.serializer(), pushRequest))

        assertEquals("production", pushJson["environment"]?.jsonPrimitive?.content)
        assertEquals("fr", pushJson["locale"]?.jsonPrimitive?.content)
        assertEquals(true, pushJson["sendTest"]?.jsonPrimitive?.boolean)
        // The contract writes UUIDs in lower case, where Foundation writes them in upper case.
        assertEquals(installationId.uuidString, pushJson["installationId"]?.jsonPrimitive?.content?.uppercase())
    }

    private fun encode(json: String): JsonObject = ApiJson.parseToJsonElement(json).jsonObject

    @Test
    fun duplicateErrorDecodesItsExistingParcelLink() {
        val packageId = UUID.randomUUID()
        val error = ApiJson.decodeFromString(
            ErrorResponse.serializer(),
            """
            {
              "error": "This tracking number is already in your delivery box",
              "packageId": "${packageId.uuidString}"
            }
            """.trimIndent(),
        )

        assertEquals(packageId, error.packageId)
    }

    @Test
    fun futureCarrierIdentifierDecodesAndEncodesWithoutAnAppRelease() {
        val packageId = UUID.randomUUID()
        val response = ApiJson.decodeFromString(
            PackageListResponse.serializer(),
            """
            {
              "packages": [{
                "id": "${packageId.uuidString}",
                "tracking_number": "FX12345678",
                "label": "Future parcel",
                "carrier": "future-express",
                "created_at": "2026-09-01T09:00:00Z",
                "sync_status": "waiting",
                "notifications_muted": false,
                "tracking_events": []
              }]
            }
            """.trimIndent(),
        )
        val futureCarrier = response.packages.first().carrier
        assertEquals("future-express", futureCarrier.rawValue)
        assertFalse(CarrierId.entries.contains(futureCarrier))

        val request = CreatePackageRequest(trackingNumber = "FX12345678", carrier = futureCarrier)
        val json = encode(ApiJson.encodeToString(CreatePackageRequest.serializer(), request))
        assertEquals("future-express", json["carrier"]?.jsonPrimitive?.content)
    }

    @Test
    fun widgetPrioritizesOutForDeliveryThenKeepsNextUp() {
        val nextUp = widgetParcel(label = "Next up", outForDelivery = false)
        val outForDelivery = widgetParcel(label = "Courier", outForDelivery = true)
        val later = widgetParcel(label = "Later", outForDelivery = false)
        val parcels = DeliveryWidgetSelection.parcels(onTheWay = listOf(nextUp, outForDelivery, later), delivered = emptyList())

        assertEquals(listOf(outForDelivery, nextUp, later), parcels)
    }

    @Test
    fun widgetShowsEveryOutForDeliveryParcelBeforeOtherCandidates() {
        val nextUp = widgetParcel(label = "Next up", outForDelivery = false)
        val first = widgetParcel(label = "Courier one", outForDelivery = true)
        val second = widgetParcel(label = "Courier two", outForDelivery = true)
        val third = widgetParcel(label = "Courier three", outForDelivery = true)
        val parcels = DeliveryWidgetSelection.parcels(onTheWay = listOf(nextUp, first, second, third), delivered = emptyList())

        assertEquals(listOf(first, second, third, nextUp), parcels)
    }

    /** The widgets put a parcel out for delivery first, with the bicycle, only while its round lasts. */
    @Test
    fun theWidgetPutsFirstOnlyAParcelWhoseDeliveryRoundLasts() {
        val localizer = Localizer(AppLanguage.En)
        val out = outForDeliveryOnAugustFifth()
        assertTrue(ParcelStore.nextDeliveries(listOf(out), localizer, Instant.parse("2026-08-06T13:59:59Z")).first().isOutForDelivery)
        assertFalse(ParcelStore.nextDeliveries(listOf(out), localizer, Instant.parse("2026-08-09T09:00:00Z")).first().isOutForDelivery)
    }

    /**
     * A round the server lets last days after its own (China Post's, `delivery_round_over_at` before
     * `delivery_round_ends_at`): the widgets stop putting the parcel first once its day is over, the flag for no update
     * waits for the round's end, and the widget is drawn again at both.
     */
    @Test
    fun aRoundThatLastsDaysStopsLeadingTheWidgetsWhenItsDayEnds() {
        val localizer = Localizer(AppLanguage.En)
        val dayOver = Instant.parse("2026-08-06T14:00:00Z")
        val ends = Instant.parse("2026-08-09T14:00:00Z")
        val out = outForDeliveryOnAugustFifth().copy(
            deliveryRoundEndsAt = "2026-08-10T00:00:00+10:00", deliveryRoundOverAt = "2026-08-07T00:00:00+10:00",
        )
        assertEquals(dayOver, out.deliveryRoundDayEnd)
        assertEquals(ends, out.deliveryRoundEnd)
        assertTrue(out.isOnDeliveryRound(dayOver.minusSeconds(1)))
        assertFalse(out.isOnDeliveryRound(dayOver))
        val published = ParcelStore.nextDeliveries(listOf(out), localizer, dayOver.minusSeconds(60)).first()
        assertTrue(published.isOutForDelivery)
        assertEquals(dayOver, published.roundEndsAt)
        assertFalse(ParcelStore.nextDeliveries(listOf(out), localizer, dayOver).first().isOutForDelivery)
        assertNull(out.attention(dayOver))
        assertNull(out.attention(ends.minusSeconds(1)))
        assertEquals(ParcelAttention.Stalled, out.attention(ends))
        // Without the day's end, an older server's answer: the round's end, as before.
        assertTrue(out.copy(deliveryRoundOverAt = null).isOnDeliveryRound(dayOver))
    }

    /** A parcel on today's round is listed among today's, whichever day the carrier's estimate named. */
    @Test
    fun aParcelOnTodaysRoundIsListedAmongTodays() {
        val dayOver = Instant.parse("2026-08-06T14:00:00Z")
        val out = outForDeliveryOnAugustFifth().copy(
            expectedDelivery = "2026-08-09",
            deliveryRoundEndsAt = "2026-08-10T00:00:00+10:00", deliveryRoundOverAt = "2026-08-07T00:00:00+10:00",
        )
        val kind = { parcel: Parcel, now: Instant -> ParcelOrganizer.sections(listOf(parcel), now).single().kind }
        assertEquals(ParcelSectionKind.Today, kind(out, dayOver.minusSeconds(1)))
        assertEquals(ParcelSectionKind.Active, kind(out, dayOver))
        // Another stage keeps its estimate's day.
        val moved = out.copy(trackingEvents = out.trackingEvents.dropLast(1))
        assertEquals(ParcelSectionKind.Active, kind(moved, dayOver.minusSeconds(1)))
    }

    /**
     * Published during the round, the parcel stops leading the widgets when the round ends, while the app stays closed:
     * the widget is drawn again then.
     */
    @Test
    fun theWidgetLetsAParcelWaitAmongTheOthersOnceItsRoundEnds() {
        val localizer = Localizer(AppLanguage.En)
        val out = outForDeliveryOnAugustFifth()
        val ends = Instant.parse("2026-08-06T14:00:00Z")
        val before = ends.minusSeconds(60)
        val published = ParcelStore.nextDeliveries(listOf(out), localizer, before).first()
        assertEquals(ends, published.roundEndsAt)
        val stillOut = widgetParcel(label = "Still out", outForDelivery = true)
        val coming = widgetParcel(label = "Coming", outForDelivery = false)
        val parcels = DeliveryWidgetSelection.parcels(onTheWay = listOf(published, stillOut, coming), delivered = emptyList(), now = before)
        assertTrue(ends in DeliveryWidgetDays.changes(parcels, after = before))
        assertEquals(listOf(published.id, stillOut.id, coming.id), DeliveryWidgetSelection.listed(parcels, before).map { it.id })
        val listed = DeliveryWidgetSelection.listed(parcels, ends)
        assertEquals(listOf(stillOut.id, published.id, coming.id), listed.map { it.id })
        assertEquals(listOf(true, false, false), listed.map { it.isOutForDelivery })
        // A parcel published after the round ended carries no end.
        assertNull(ParcelStore.nextDeliveries(listOf(out), localizer, ends).first().roundEndsAt)
    }

    /**
     * Once its round's day is over with no scan since, a widget's row and card say the parcel is in transit, not
     * delivering: from that moment while the app stays closed, and as the app publishes it then, until a scan comes.
     */
    @Test
    fun aWidgetRowSaysInTransitOnceTheRoundsDayIsOver() {
        val localizer = Localizer(AppLanguage.En)
        val out = outForDeliveryOnAugustFifth()
        val ends = Instant.parse("2026-08-06T14:00:00Z")
        val published = ParcelStore.nextDeliveries(listOf(out), localizer, ends.minusSeconds(60)).first()
            .copy(card = DeliveryWidgetCard(surface = emptyList(), ink = emptyList(), status = "Out for delivery", pictures = "test", scale = 2.0))
        assertEquals(listOf("Out for delivery", "Delivering", "Out for delivery"), published.stage.let { listOf(it?.status, it?.short, published.detail) })
        val during = published.worded(ends.minusSeconds(1))
        assertEquals(listOf("Out for delivery", "Out for delivery", "Out for delivery"), listOf(during.stage?.status, during.detail, during.card?.status))
        val over = published.worded(ends)
        assertEquals(listOf("In transit", "In transit", "In transit"), listOf(over.stage?.status, over.detail, over.card?.status))
        assertNull(over.stage?.short)
        assertEquals(DeliveryWidgetStage.of(TrackingStage.InTransit, "In transit"), over.stage)
        // Published after the round's day, as the widget would have worded it.
        val after = ParcelStore.nextDeliveries(listOf(out), localizer, ends).first()
        assertEquals(listOf("In transit", "In transit"), listOf(after.stage?.status, after.detail))
        assertNull(after.afterRound)
        // A new round: out for delivery again.
        val again = out.copy(
            trackingEvents = out.trackingEvents + event(out.id, TrackingStage.OutForDelivery, "2026-08-07T21:10:00Z"),
            deliveryRoundEndsAt = "2026-08-09T00:00:00+10:00",
        )
        assertEquals("Out for delivery", ParcelStore.nextDeliveries(listOf(again), localizer, Instant.parse("2026-08-07T22:00:00Z")).first().stage?.status)
    }

    /**
     * The round ends at midnight on the carrier's clock, which may fall between two of the phone's: from that moment, not
     * from the phone's next midnight, the widget takes the parcel out of Next up and Arriving today, as the app does, and
     * not before it.
     */
    @Test
    fun aParcelWhoseRoundEndedStopsLeadingTheWidgetsCards() {
        val localizer = Localizer(AppLanguage.En)
        val zone = ZoneId.systemDefault()
        val thursday = java.time.LocalDate.of(2026, 11, 12)
        val morning = thursday.atTime(9, 0).atZone(zone).toInstant()
        // The carrier's day ends at 18:00 on this phone's clock: its zone is six hours east of the phone's.
        val ends = thursday.atTime(18, 0).atZone(zone).toInstant()
        val evening = ends.plusSeconds(30 * 60)
        val outId = UUID.randomUUID()
        val laterId = UUID.randomUUID()
        val out = makeParcel(outId, events = listOf(
            event(outId, TrackingStage.InTransit, DateParser.isoString(morning.minusSeconds(20 * 3_600))),
            event(outId, TrackingStage.OutForDelivery, DateParser.isoString(morning.minusSeconds(3_600))),
        )).copy(expectedDelivery = "2026-11-12", deliveryRoundEndsAt = DateParser.isoString(ends))
        val coming = makeParcel(laterId, events = listOf(event(laterId, TrackingStage.InTransit, DateParser.isoString(morning.minusSeconds(2 * 3_600)))))
            .copy(expectedDelivery = "2026-11-14")
        val parcels = listOf(out, coming)

        // Published in the morning, during the round: the parcel out for delivery is Next up.
        val published = ParcelStore.widgetDeliveries(parcels, localizer, morning)
        assertEquals(outId, published.firstOrNull { it.nextUp == true }?.id)
        assertEquals(laterId, ParcelOrganizer.nextDelivery(parcels, evening)?.id)

        // The widget, the app closed since the morning: still Next up a minute before the round ends.
        val before = DeliveryWidgetSelection.listed(published, ends.minusSeconds(60))
        assertEquals(outId, before.firstOrNull { it.nextUp == true }?.id)
        assertEquals("today", before.firstOrNull { it.id == outId }?.section)
        // And once it has ended, as the app has it.
        val listed = DeliveryWidgetSelection.listed(published, evening)
        assertEquals(laterId, listed.firstOrNull { it.nextUp == true }?.id)
        assertEquals(laterId, DeliveryWidgetList(evening, "en", listed).cardOrder.firstOrNull()?.id)
        assertEquals("attention", listed.firstOrNull { it.id == outId }?.section)
        assertTrue(ends in DeliveryWidgetDays.changes(published, after = morning))
    }

    /**
     * A round that is over with no scan since names its day in the status line, and its flag says no delivery was
     * recorded, as on the web: "Out for delivery" while it lasts, "Out for delivery yesterday" the next morning, then
     * the day; without the server's end of the round, or once a scan follows, the status alone.
     */
    @Test
    fun aRoundThatIsOverNamesItsDay() {
        val localizer = Localizer(AppLanguage.En)
        val zone = ZoneId.systemDefault()
        val friday = java.time.LocalDate.of(2026, 12, 4)
        val scan = friday.atTime(8, 42).atZone(zone).toInstant()
        val id = UUID.randomUUID()
        val out = makeParcel(id, events = listOf(
            event(id, TrackingStage.InTransit, DateParser.isoString(scan.minusSeconds(10 * 3_600))),
            event(id, TrackingStage.OutForDelivery, DateParser.isoString(scan)),
        )).copy(deliveryRoundEndsAt = DateParser.isoString(friday.plusDays(1).atStartOfDay(zone).toInstant()))

        val afternoon = friday.atTime(15, 0).atZone(zone).toInstant()
        assertEquals("Out for delivery", localizer.parcelStatus(out, afternoon))
        assertFalse(out.roundOver(afternoon))
        assertNull(out.attention(afternoon))

        val saturday = friday.plusDays(1).atTime(9, 0).atZone(zone).toInstant()
        assertTrue(out.roundOver(saturday))
        assertEquals("Out for delivery yesterday", localizer.parcelStatus(out, saturday))
        assertEquals(ParcelAttention.Stalled, out.attention(saturday))
        assertEquals("No delivery recorded yet", out.attention(saturday)?.label(out, localizer, saturday))
        // The widget still words it as on its way, its Next up gone with the round.
        assertEquals("In transit", localizer.widgetStatus(out, saturday))

        val monday = friday.plusDays(3).atTime(9, 0).atZone(zone).toInstant()
        assertEquals("Out for delivery on Fri 4 Dec", localizer.parcelStatus(out, monday))

        val unknown = out.copy(deliveryRoundEndsAt = null)
        assertEquals("Out for delivery", localizer.parcelStatus(unknown, monday))
        assertFalse(unknown.roundOver(monday))

        val delivered = out.copy(trackingEvents = out.trackingEvents + event(id, TrackingStage.Delivered, DateParser.isoString(saturday)))
        assertEquals("Delivered", localizer.parcelStatus(delivered, monday))
        assertNull(delivered.roundOverDay(monday))
    }

    /**
     * As src/lib/parcelStatus.test.ts: a round that goes to a shop or a locker, as its carrier says
     * (`round_to_pickup_point`), is "On its way to the pickup point", and names its day once it is over. A later stage and
     * a return take its place, and a widget's small column its shorter words.
     */
    @Test
    fun aRoundToAPickupPointSaysSoAndNamesItsDayOnceOver() {
        val localizer = Localizer(AppLanguage.En)
        val zone = ZoneId.systemDefault()
        val friday = java.time.LocalDate.of(2026, 12, 4)
        val scan = friday.atTime(8, 42).atZone(zone).toInstant()
        val id = UUID.randomUUID()
        val out = event(id, TrackingStage.OutForDelivery, DateParser.isoString(scan))
        val parcel = makeParcel(id, events = listOf(event(id, TrackingStage.InTransit, DateParser.isoString(scan.minusSeconds(10 * 3_600))), out))
            .copy(roundToPickupPoint = true, deliveryRoundEndsAt = DateParser.isoString(friday.plusDays(1).atStartOfDay(zone).toInstant()))

        val afternoon = friday.atTime(15, 0).atZone(zone).toInstant()
        assertTrue(parcel.goesToPickupPoint)
        assertEquals("On its way to the pickup point", localizer.parcelStatus(parcel, afternoon))
        assertEquals("On its way to the pickup point", localizer.widgetStatus(parcel, afternoon))
        assertEquals("On its way", localizer.widgetShortStatus(TO_PICKUP_POINT_KEY, localizer.widgetStatus(parcel, afternoon)))
        assertEquals("Unterwegs zur Abholstelle", Localizer(AppLanguage.De).parcelStatus(parcel, afternoon))
        // Its look, its place in the list and its widget row stay those of a parcel out for delivery.
        assertEquals(TrackingStage.OutForDelivery, parcel.lookStage)
        assertEquals(TrackingStage.OutForDelivery, parcel.widgetStage(afternoon))
        assertEquals(parcel.copy(roundToPickupPoint = null).displayStatus.tone, parcel.displayStatus.tone)
        assertFalse(parcel.roundOver(afternoon))

        val saturday = friday.plusDays(1).atTime(9, 0).atZone(zone).toInstant()
        assertTrue(parcel.roundOver(saturday))
        assertEquals("Left for the pickup point yesterday", localizer.parcelStatus(parcel, saturday))
        assertEquals("In transit", localizer.widgetStatus(parcel, saturday))
        assertEquals("Left for the pickup point on Fri 4 Dec", localizer.parcelStatus(parcel, friday.plusDays(3).atTime(9, 0).atZone(zone).toInstant()))

        // The widget, published during the round, goes back to "In transit" by itself.
        val published = ParcelStore.nextDeliveries(listOf(parcel), localizer, afternoon).first()
        assertEquals("On its way to the pickup point", published.stage?.status)
        assertEquals("On its way to the pickup point", published.detail)
        assertTrue(published.isOutForDelivery)
        val over = published.worded(saturday)
        assertEquals("In transit", over.stage?.status)
        assertEquals("In transit", over.detail)
        assertFalse(over.isOutForDelivery)

        // Without the server's word the round goes to the door.
        for (door in listOf(null, false)) assertEquals("Out for delivery", localizer.parcelStatus(parcel.copy(roundToPickupPoint = door), afternoon))
        val waiting = parcel.copy(trackingEvents = parcel.trackingEvents + event(id, TrackingStage.ReadyForPickup, DateParser.isoString(saturday)))
        assertFalse(waiting.goesToPickupPoint)
        assertEquals("Ready for pickup", localizer.parcelStatus(waiting, saturday))
        assertEquals("Return in progress", localizer.parcelStatus(parcel.copy(returnScan = out.id), afternoon))

        // A parcel read through a link keeps it.
        val shared = Parcel(
            shared = PublicPackage(
                id = id, trackingNumber = parcel.trackingNumber, label = "", carrier = parcel.carrier, createdAt = parcel.createdAt,
                roundToPickupPoint = true, syncStatus = SyncStatus.Ok, carrierData = PublicPackageCarrierData(), notificationsMuted = false,
                trackingEvents = parcel.trackingEvents,
            ),
        )
        assertEquals("On its way to the pickup point", localizer.parcelStatus(shared, afternoon))
    }

    /** A round to a pickup point and a long wait at one each count once a day for each parcel, by names the usage dashboard knows. */
    @Test
    fun aRoundToAPickupPointAndALongWaitCountOnceADay() {
        val zone = ZoneId.of("Europe/Paris")
        val morning = java.time.LocalDate.of(2026, 12, 27).atTime(9, 0).atZone(zone).toInstant()
        for (counter in listOf(ToPickupPointShown, LongWaitShown)) {
            counter.reset()
            val first = UUID.randomUUID()
            assertTrue(counter.take(first, morning, zone))
            assertFalse(counter.take(first, morning.plusSeconds(10 * 3_600), zone))
            assertTrue(counter.take(UUID.randomUUID(), morning, zone))
            assertTrue(counter.take(first, morning.plusSeconds(86_400), zone))
            counter.reset()
            assertTrue(counter.action in AnalyticsCatalog.bundled!!.actions)
        }
    }

    /** The round-over status counts once a day for each parcel, on the phone's calendar. */
    @Test
    fun aRoundThatIsOverCountsOnceADay() {
        RoundOverShown.reset()
        val zone = ZoneId.of("Europe/Paris")
        val first = UUID.randomUUID()
        val morning = java.time.LocalDate.of(2026, 12, 5).atTime(9, 0).atZone(zone).toInstant()
        assertTrue(RoundOverShown.take(first, morning, zone))
        assertFalse(RoundOverShown.take(first, morning.plusSeconds(10 * 3_600), zone))
        assertTrue(RoundOverShown.take(UUID.randomUUID(), morning, zone))
        assertTrue(RoundOverShown.take(first, morning.plusSeconds(86_400), zone))
        RoundOverShown.reset()
    }

    /** The last day to collect counts once a day for each parcel, by a name the usage dashboard knows. */
    @Test
    fun aLastDayToCollectCountsOnceADay() {
        CollectByShown.reset()
        val zone = ZoneId.of("Europe/Paris")
        val first = UUID.randomUUID()
        val morning = java.time.LocalDate.of(2026, 12, 27).atTime(9, 0).atZone(zone).toInstant()
        assertTrue(CollectByShown.take(first, morning, zone))
        assertFalse(CollectByShown.take(first, morning.plusSeconds(10 * 3_600), zone))
        assertTrue(CollectByShown.take(UUID.randomUUID(), morning, zone))
        assertTrue(CollectByShown.take(first, morning.plusSeconds(86_400), zone))
        CollectByShown.reset()
        assertTrue(CollectByShown.action in AnalyticsCatalog.bundled!!.actions)
    }

    /**
     * As src/lib/stages.test.ts, parcelStatus.test.ts and parcelPriority.test.ts: from the scan that started its return
     * (`return_scan`) until it is back, a parcel says "Return in progress", whatever its newest scan.
     */
    @Test
    fun aParcelOnItsWayBackSaysItsReturnIsInProgress() {
        val localizer = Localizer(AppLanguage.En)
        val id = UUID.randomUUID()
        val start = event(id, TrackingStage.Exception, "2026-12-01T10:00:00Z")
        val moving = event(id, TrackingStage.InTransit, "2026-12-02T08:00:00Z")
        val now = Instant.parse("2026-12-03T12:00:00Z")
        val before = makeParcel(id, events = listOf(event(id, TrackingStage.InTransit, "2026-11-30T10:00:00Z"), start, moving))
            .copy(expectedDelivery = "2026-12-04")
        assertFalse(before.returnInProgress)
        assertNotNull(localizer.parcelDeliveryEstimate(before, now))
        val back = before.copy(returnScan = start.id)

        assertTrue(back.returnInProgress)
        assertTrue(back.isActive)
        assertEquals(start.id, back.returnStart?.id)
        assertEquals(TrackingStage.Returned, back.lookStage)
        assertEquals("Return in progress", localizer.parcelStatus(back, now))
        assertEquals(ParcelTone.Warning, back.displayStatus.tone)
        assertEquals(ParcelAttention.Returning, back.attention(now))
        assertEquals("Return in progress", back.notice(now)?.label(back, localizer, now))
        assertNull("Nothing is expected at its reader's any more", localizer.parcelDeliveryEstimate(back, now))
        assertEquals("On its way back since Tue 1 Dec", localizer.parcelReturningSince(back, now))
        assertEquals("On its way back since Tue 1 Dec", localizer.sharedParcelDetail(back, now))
        assertEquals("Return in progress", localizer.widgetStatus(back, now))
        assertEquals(TrackingStage.Returned, back.widgetStage(now))
        assertNull(ParcelOrganizer.nextDelivery(listOf(back), now))
        assertEquals(listOf(ParcelSectionKind.Attention), ParcelOrganizer.sections(listOf(back), now).filter { it.parcels.isNotEmpty() }.map { it.kind })
        assertEquals("Rücksendung läuft", Localizer(AppLanguage.De).parcelStatus(back, now))

        // A problem on the way back is still the return, and nobody takes the parcel out for delivery.
        val problem = back.copy(trackingEvents = back.trackingEvents + event(id, TrackingStage.FailedAttempt, "2026-12-02T18:00:00Z"))
        assertEquals(ParcelAttention.Returning, problem.attention(now))
        val out = back.copy(trackingEvents = listOf(start, event(id, TrackingStage.OutForDelivery, "2026-12-02T08:00:00Z")))
        assertFalse(out.isOnDeliveryRound(now))
        assertEquals("Return in progress", localizer.widgetStatus(out, now))

        // Without the scan in its history it says the same, but not since when.
        val short = back.copy(returnScan = UUID.randomUUID())
        assertEquals("Return in progress", localizer.parcelStatus(short, now))
        assertNull(short.returnStart)
        assertNull(localizer.parcelReturningSince(short, now))

        // Its shop alone says so: its reader sends it back, so nothing says since when it is on its way.
        assertNull(back.returnShop)
        val sent = back.copy(shop = ParcelShop(site = "amazon.de", returned = ShopReturn.UnderWay), fromShop = FromShop(ShopId.Amazon, "Amazon"))
        assertEquals("Amazon", sent.returnShop)
        assertEquals("Return in progress", localizer.parcelStatus(sent, now))
        assertNull(localizer.parcelReturningSince(sent, now))

        // Only its label so far, by a carrier that writes its route ahead: it waits neither for its sender nor for the
        // written delivery.
        val label = makeParcel(id, events = listOf(event(id, TrackingStage.Registered, "2026-12-01T10:00:00Z"))).copy(
            carrier = CarrierId.Gzyl, writtenAheadBy = CarrierId.Gzyl,
            writtenAheadEvents = listOf(PlannedTrackingEvent(description = "Delivered", stage = TrackingStage.Delivered, occurredAt = "2026-12-02T07:00:00Z")),
        )
        assertTrue(label.awaitingHandover(now))
        assertTrue(label.writtenDelivery)
        val labelBack = label.copy(returnScan = label.trackingEvents.first().id)
        assertFalse(labelBack.awaitingHandover(now))
        assertFalse(labelBack.writtenDelivery)

        // Back with its sender, or delivered after all, it says so.
        for ((stage, status) in listOf(TrackingStage.Returned to "Returned to sender", TrackingStage.Delivered to "Delivered")) {
            val ended = back.copy(trackingEvents = back.trackingEvents + event(id, stage, "2026-12-03T09:00:00Z"))
            assertFalse(ended.returnInProgress)
            assertEquals(status, localizer.parcelStatus(ended, now))
        }

        // A parcel read through a link keeps it.
        val shared = Parcel(
            shared = PublicPackage(
                id = id, trackingNumber = "TESTPARCEL123789", label = "", carrier = CarrierId.Dhl, createdAt = "2026-11-29T08:00:00Z",
                returnScan = start.id, syncStatus = SyncStatus.Ok, carrierData = PublicPackageCarrierData(), notificationsMuted = false,
                trackingEvents = back.trackingEvents,
            ),
        )
        assertTrue(shared.returnInProgress)
    }

    /**
     * As src/lib/parcelStatus.test.ts: a parcel whose carrier is not known to say when its sender has it (`sent_back`) says
     * "Sent back", on its way and at its carrier's last word alike, and stays in the list as it did.
     */
    @Test
    fun aParcelSentBackSaysSoOnItsWayAndAtItsCarriersLastWord() {
        val localizer = Localizer(AppLanguage.En)
        val id = UUID.randomUUID()
        val start = event(id, TrackingStage.Exception, "2026-12-01T10:00:00Z")
        val now = Instant.parse("2026-12-03T12:00:00Z")
        val moving = makeParcel(id, events = listOf(start, event(id, TrackingStage.InTransit, "2026-12-02T08:00:00Z")))
        val under = moving.copy(returnScan = start.id, sentBack = true)
        val told = moving.copy(trackingEvents = moving.trackingEvents + event(id, TrackingStage.Returned, "2026-12-03T09:00:00Z"), sentBack = true)

        for (parcel in listOf(under, told)) {
            assertTrue(parcel.wasSentBack)
            assertEquals("Sent back", localizer.parcelStatus(parcel, now))
            assertEquals("Sent back", localizer.widgetStatus(parcel, now))
            assertEquals(ParcelTone.Warning, parcel.displayStatus.tone)
            assertEquals(TrackingStage.Returned, parcel.lookStage)
            assertEquals("Zurückgeschickt", Localizer(AppLanguage.De).parcelStatus(parcel, now))
        }
        assertTrue(under.isActive)
        assertEquals("Sent back", under.notice(now)?.label(under, localizer, now))
        assertFalse(told.isActive)
        // A widget's small column takes the shorter word where the language has one.
        assertEquals("Renvoyé", Localizer(AppLanguage.Fr).widgetShortStatus("stage.sent_back", "Renvoyé à l’expéditeur"))

        // Called off or delivered after all, the server's word alone says nothing.
        assertFalse(moving.copy(sentBack = true).wasSentBack)
        assertEquals("In transit", localizer.parcelStatus(moving.copy(sentBack = true), now))
        val delivered = told.copy(trackingEvents = told.trackingEvents + event(id, TrackingStage.Delivered, "2026-12-03T10:00:00Z"))
        assertEquals("Delivered", localizer.parcelStatus(delivered, now))

        // A parcel read through a link keeps it.
        val shared = Parcel(
            shared = PublicPackage(
                id = id, trackingNumber = "TESTPARCEL123789", label = "", carrier = CarrierId.Dhl, createdAt = "2026-11-29T08:00:00Z",
                sentBack = true, syncStatus = SyncStatus.Ok, carrierData = PublicPackageCarrierData(), notificationsMuted = false,
                trackingEvents = told.trackingEvents,
            ),
        )
        assertEquals("Sent back", localizer.parcelStatus(shared, now))
    }

    /** As src/peek/ParcelPage.test.tsx: a shared parcel's card sends its reader to the sender, on the way back and once back. */
    @Test
    fun aSharedParcelsCardSaysWhoToAskAboutAReturn() {
        val localizer = Localizer(AppLanguage.En)
        val id = UUID.randomUUID()
        val start = event(id, TrackingStage.Exception, "2026-12-01T10:00:00Z")
        val moving = makeParcel(id, events = listOf(start))
        val returning = localizer.text("link.returning", mapOf("carrier" to "DHL"))
        assertEquals(emptyList<String>(), localizer.sharedReturnLines(moving, "DHL"))
        assertEquals(listOf(returning), localizer.sharedReturnLines(moving.copy(returnScan = start.id), "DHL"))
        val back = moving.copy(returnScan = start.id, trackingEvents = listOf(start, event(id, TrackingStage.Returned, "2026-12-03T10:00:00Z")))
        assertEquals(listOf(localizer.text("link.returned", mapOf("carrier" to "DHL"))), localizer.sharedReturnLines(back, "DHL"))
        assertEquals(
            listOf(localizer.text("parcel.returnUnderWay", mapOf("carrier" to "DHL")), returning),
            localizer.sharedReturnLines(back.copy(carrierData = CarrierData(returnHeld = true)), "DHL"),
        )
        // Its shop alone says so: its reader is the one who sent it back.
        val sent = moving.copy(
            returnScan = start.id, shop = ParcelShop(site = "amazon.de", returned = ShopReturn.UnderWay), fromShop = FromShop(ShopId.Amazon, "Amazon"),
        )
        assertEquals(emptyList<String>(), localizer.sharedReturnLines(sent, "DHL"))
    }

    /** As src/peek/ParcelPage.test.tsx: the scan that tells of a return names the carrier that takes the parcel back. */
    @Test
    fun aReturnIsTakenBackByTheCarrierWhoseScanTellsOfIt() {
        val id = UUID.randomUUID()
        val refused = event(id, TrackingStage.Exception, "2026-12-01T10:00:00Z")
        val since = event(id, TrackingStage.InTransit, "2026-12-02T10:00:00Z")
        val parcel = makeParcel(id, events = listOf(refused, since)).copy(returnScan = refused.id)
        assertEquals(parcel.displayedCarrier, parcel.returningCarrier)
        val named = parcel.copy(trackingEvents = listOf(refused.copy(carrier = CarrierId.HermesDe), since))
        assertEquals(CarrierId.HermesDe, named.returningCarrier)
        val back = event(id, TrackingStage.Returned, "2026-12-03T10:00:00Z").copy(carrier = CarrierId.LaPoste)
        assertEquals(CarrierId.LaPoste, named.copy(trackingEvents = named.trackingEvents + back).returningCarrier)
    }

    /** As src/peek/ParcelPage.test.tsx: a parcel that goes or went back says why, by the scan the server names, with its day. */
    @Test
    fun aParcelThatGoesBackSaysWhy() {
        val localizer = Localizer(AppLanguage.En)
        val id = UUID.randomUUID()
        val now = Instant.parse("2026-12-08T12:00:00Z")
        val missed = event(id, TrackingStage.FailedAttempt, "2026-12-01T10:00:00Z").copy(description = "Nobody was at home")
        val start = event(id, TrackingStage.Exception, "2026-12-03T10:00:00Z")
        val moving = makeParcel(id, events = listOf(event(id, TrackingStage.InTransit, "2026-11-30T10:00:00Z"), missed, start))
            .copy(returnReasonScan = missed.id)
        assertNull("It does not go back", localizer.parcelReturnReason(moving, now))
        val back = moving.copy(returnScan = start.id)
        assertEquals(missed.id, back.returnReason?.id)
        assertEquals("Tue 1 Dec · Nobody was at home", localizer.parcelReturnReason(back, now))
        assertNull("Its history no longer holds the scan", localizer.parcelReturnReason(back.copy(returnReasonScan = UUID.randomUUID()), now))
        assertNull(localizer.parcelReturnReason(back.copy(returnReasonScan = null), now))

        // Back at its sender, it still says why.
        val returned = moving.copy(trackingEvents = moving.trackingEvents + event(id, TrackingStage.Returned, "2026-12-06T10:00:00Z"))
        assertEquals("Tue 1 Dec · Nobody was at home", localizer.parcelReturnReason(returned, now))
        assertTrue(ReturnReasonShown.action in AnalyticsCatalog.bundled!!.actions)
    }

    /** As src/lib/returningShown.ts: a card or a page saying a return is in progress counts once a day for each parcel. */
    @Test
    fun aReturnInProgressCountsOnceADay() {
        ReturningShown.reset()
        val zone = ZoneId.of("Europe/Paris")
        val first = UUID.randomUUID()
        val morning = java.time.LocalDate.of(2026, 12, 5).atTime(9, 0).atZone(zone).toInstant()
        assertTrue(ReturningShown.action in AnalyticsCatalog.bundled!!.actions)
        assertTrue(ReturningShown.take(first, morning, zone))
        assertFalse(ReturningShown.take(first, morning.plusSeconds(10 * 3_600), zone))
        assertTrue(ReturningShown.take(first, morning.plusSeconds(86_400), zone))
        ReturningShown.reset()
        // "Sent back" has a count of its own.
        SentBackShown.reset()
        assertTrue(SentBackShown.action in AnalyticsCatalog.bundled!!.actions)
        assertTrue(SentBackShown.take(first, morning, zone))
        assertFalse(SentBackShown.take(first, morning.plusSeconds(10 * 3_600), zone))
        SentBackShown.reset()
    }

    /** Sent out late on 5 August UTC, its round ending at midnight on the carrier's clock, ten hours east. */
    private fun outForDeliveryOnAugustFifth(): Parcel {
        val id = UUID.randomUUID()
        return makeParcel(id, events = listOf(
            event(id, TrackingStage.InTransit, "2026-08-05T08:00:00Z"),
            event(id, TrackingStage.OutForDelivery, "2026-08-05T21:10:00Z"),
        )).copy(deliveryRoundEndsAt = "2026-08-07T00:00:00+10:00")
    }

    /** The selection half of ParcelRouteTests.testTheWidgetGalleryShowsTheDemosNextDeliveries; its drawings wait for :app. */
    @Test
    fun theWidgetGalleryShowsTwoOfTheDemosNextDeliveriesInEveryLanguage() {
        for (language in AppLanguage.entries) {
            val parcels = DemoRepository(MemoryDefaults(), language = { language }).list()
            val shown = ParcelStore.widgetDeliveries(parcels, Localizer(language)).take(2)
            assertEquals("$language", 2, shown.size)
        }
    }

    /** A delivered parcel comes after those on their way, for a day after it arrived, even when the app has not published since. */
    @Test
    fun widgetKeepsADeliveredParcelForADay() {
        val now = Instant.ofEpochSecond(1_800_000_000)
        val nextUp = widgetParcel(label = "Next up", outForDelivery = false)
        val arrived = widgetParcel(label = "Arrived", outForDelivery = false).copy(deliveredAt = now.minusSeconds(3_600))
        val older = widgetParcel(label = "Older", outForDelivery = false)
            .copy(deliveredAt = now.minusSeconds(DeliveryWidgetSelection.deliveredFor.toLong() + 1))
        val parcels = DeliveryWidgetSelection.parcels(onTheWay = listOf(nextUp), delivered = listOf(arrived, older), now = now)

        assertEquals(listOf(nextUp, arrived), parcels)
        fun listed(at: Instant) = DeliveryWidgetList.make(at, "en", DeliveryWidgetSnapshot(now, "en", parcels)).parcels
        assertEquals(listOf(nextUp, arrived), listed(now))
        assertEquals(listOf(nextUp), listed(now.plusSeconds(DeliveryWidgetSelection.deliveredFor.toLong())))
        val many = (0 until 12).map { widgetParcel(label = "Parcel $it", outForDelivery = false) }
        assertEquals(DeliveryWidgetSelection.limit, DeliveryWidgetSelection.parcels(onTheWay = many, delivered = listOf(arrived), now = now).size)
    }

    /**
     * Android's own: the widget's line for a parcel with no estimate is its status as the list says it, which names no
     * carrier before one has answered.
     */
    @Test
    fun widgetSaysTheStatusOfAParcelNoCarrierWasFoundFor() {
        val packageId = UUID.randomUUID()
        // A synthetic number in DPD Switzerland's depot range, which no carrier has answered for yet.
        val json = """
            {
              "packages": [{
                "id": "${packageId.uuidString}",
                "tracking_number": "06080000000002",
                "label": "Test parcel",
                "carrier": "unknown",
                "created_at": "2026-10-28T09:00:00Z",
                "sync_status": "waiting",
                "carrier_data": { "routing": { "likely_carrier": { "carrier": "dpd", "since": "2026-10-28T10:00:00Z" } } },
                "notifications_muted": false,
                "tracking_events": []
              }]
            }
        """.trimIndent()
        val parcels = ApiJson.decodeFromString(PackageListResponse.serializer(), json).packages
        val localizer = Localizer(AppLanguage.En)
        val now = Instant.parse("2026-10-28T12:00:00Z")
        assertNull(localizer.parcelDeliveryEstimate(parcels.first(), now))

        val next = ParcelStore.nextDeliveries(parcels, localizer, now).single()
        assertEquals("No tracking history yet", next.detail)
        // The widget's fields besides: on its way, the app list's Next up, its carrier still unknown, no steps yet.
        // Two days after it was added it needs attention, which the widget follows from the midnight after.
        val attention = DeliveryWidgetWording(DeliveryWidgetDays.midnights(after = now)[2], next.detail, ParcelSectionKind.Attention.rawValue,
            nextUp = false, sourceZone = java.time.ZoneId.systemDefault().id)
        val published = next.copy(section = ParcelSectionKind.Active.rawValue, nextUp = true, carrierId = "unknown", later = listOf(attention))
        assertEquals(listOf(published), ParcelStore.widgetDeliveries(parcels, localizer, now))
    }

    /**
     * Android's own: the store hands the widget the parcels on their way, then those delivered within the last day, the
     * latest first, each with its arrival and its completion date for a line.
     */
    @Test
    fun widgetDeliveriesFollowTheParcelsOnTheirWayWithThoseDeliveredWithinADay() {
        val now = Instant.parse("2026-10-28T12:00:00Z")
        val localizer = Localizer(AppLanguage.En)
        fun delivered(at: String) = UUID.randomUUID().let { makeParcel(it, events = listOf(event(it, TrackingStage.Delivered, at))) }
        val onTheWay = UUID.randomUUID().let { makeParcel(it, events = listOf(event(it, TrackingStage.InTransit, "2026-10-28T08:00:00Z"))) }
        val earlier = delivered("2026-10-28T09:00:00Z")
        val latest = delivered("2026-10-28T11:00:00Z")
        val yesterday = delivered("2026-10-27T11:00:00Z")

        val shown = ParcelStore.widgetDeliveries(listOf(earlier, yesterday, onTheWay, latest), localizer, now)
        assertEquals(listOf(onTheWay.id, latest.id, earlier.id), shown.map { it.id })
        assertNull(shown[0].deliveredAt)
        assertEquals(Instant.parse("2026-10-28T11:00:00Z"), shown[1].deliveredAt)
        assertEquals(localizer.parcelCompletionDate(latest, now), shown[1].detail)
    }

    @Test
    fun clearingTheWidgetRemovesSharedParcelSnapshot() {
        val store = DeliveryWidgetSharedStore(MemoryDefaults())
        val snapshot = DeliveryWidgetSnapshot(
            generatedAt = java.time.Instant.ofEpochSecond(1_700_000_000),
            languageCode = "fr",
            parcels = listOf(widgetParcel(label = "Private parcel", outForDelivery = true)),
        )

        store.setLanguageCode("fr")
        assertTrue(store.save(snapshot))
        assertEquals(snapshot, store.snapshot)

        store.clearSnapshot()

        assertNull(store.snapshot)
        assertEquals("fr", store.languageCode)
    }

    @Test
    fun pendingEventDoesNotOverrideCarrierProgress() {
        val id = UUID.randomUUID()
        val parcel = makeParcel(
            id,
            events = listOf(
                event(id, TrackingStage.InTransit, "2026-08-08T10:00:00Z"),
                event(id, TrackingStage.Pending, "2026-08-09T10:00:00Z"),
            ),
        )
        assertEquals(TrackingStage.InTransit, parcel.currentStage)
        assertEquals(TrackingStage.InTransit, parcel.currentEvent?.stage)
    }

    @Test
    fun announcementDoesNotStepAMovingParcelBack() {
        val id = UUID.randomUUID()
        val transit = event(id, TrackingStage.InTransit, "2026-08-08T10:00:00Z")
        val accepted = event(id, TrackingStage.Accepted, "2026-08-09T10:00:00Z")
        val notice = event(id, TrackingStage.Registered, "2026-08-10T10:00:00Z")
        assertEquals(transit.id, makeParcel(id, events = listOf(notice, accepted, transit)).currentEvent?.id)
        assertEquals(accepted.id, makeParcel(id, events = listOf(notice, accepted)).currentEvent?.id)
        assertEquals(notice.id, makeParcel(id, events = listOf(notice)).currentEvent?.id)
        for (stage in listOf(TrackingStage.Exception, TrackingStage.Returned, TrackingStage.Delivered)) {
            val before = event(id, stage, "2026-08-09T12:00:00Z")
            assertEquals(notice.id, makeParcel(id, events = listOf(transit, before, notice)).currentEvent?.id)
        }
    }

    @Test
    fun returnHoldsWhileTheLaterScansCarryTheParcelBack() {
        val id = UUID.randomUUID()
        val failed = event(id, TrackingStage.FailedAttempt, "2026-08-04T10:00:00Z")
        val returned = event(id, TrackingStage.Returned, "2026-08-05T10:00:00Z")
        val hub = event(id, TrackingStage.InTransit, "2026-08-06T10:00:00Z")
        val border = event(id, TrackingStage.Customs, "2026-08-07T10:00:00Z")
        assertEquals(returned.id, makeParcel(id, events = listOf(failed, returned, hub)).currentEvent?.id)
        assertEquals(returned.id, makeParcel(id, events = listOf(failed, returned, hub, border)).currentEvent?.id)
        val notice = event(id, TrackingStage.Accepted, "2026-08-08T10:00:00Z")
        assertEquals(returned.id, makeParcel(id, events = listOf(failed, returned, hub, notice)).currentEvent?.id)
        for (stage in listOf(TrackingStage.OutForDelivery, TrackingStage.FailedAttempt, TrackingStage.Exception)) {
            val round = event(id, stage, "2026-08-08T10:00:00Z")
            assertEquals(round.id, makeParcel(id, events = listOf(failed, returned, hub, round)).currentEvent?.id)
            val after = event(id, TrackingStage.InTransit, "2026-08-09T10:00:00Z")
            assertEquals(after.id, makeParcel(id, events = listOf(failed, returned, hub, round, after)).currentEvent?.id)
        }
        val label = event(id, TrackingStage.Registered, "2026-08-08T10:00:00Z")
        val moved = event(id, TrackingStage.InTransit, "2026-08-09T10:00:00Z")
        assertEquals(moved.id, makeParcel(id, events = listOf(returned, hub, label, moved)).currentEvent?.id)
    }

    @Test
    fun eventOrderingUsesInstantsAndStableTieBreakers() {
        val id = UUID.randomUUID()
        val accepted = event(id, TrackingStage.Accepted, "2026-08-08T10:00:00Z")
        val transit = event(id, TrackingStage.InTransit, "2026-08-08T12:00:00.000+02:00")
            .copy(id = UUID.fromString("00000000-0000-0000-0000-000000000001"))
        val tied = transit.copy(id = UUID.fromString("00000000-0000-0000-0000-000000000002"))
        val older = event(id, TrackingStage.Registered, "2026-08-08T09:59:59.999Z")
        val invalid = event(id, TrackingStage.Delivered, "invalid")
        val pending = event(id, TrackingStage.Pending, "2026-08-09T10:00:00Z")
        val events = listOf(older, tied, invalid, pending, accepted, transit)
        val expected = listOf(pending, tied, transit, accepted, older, invalid).map { it.id }
        for (offset in events.indices) {
            val reordered = events.drop(offset) + events.take(offset)
            val parcel = makeParcel(id, events = reordered)
            assertEquals(expected, parcel.sortedEvents.map { it.id })
            assertEquals(tied.id, parcel.currentEvent?.id)
        }
    }

    @Test
    fun currentEventHandlesEmptyPendingAndUpdatedHistories() {
        val id = UUID.randomUUID()
        var parcel = makeParcel(id)
        assertNull(parcel.currentEvent)
        val pending = event(id, TrackingStage.Pending, "2026-08-09T10:00:00Z")
        parcel = parcel.copy(trackingEvents = listOf(pending, event(id, TrackingStage.Pending, "2026-08-08T10:00:00Z")))
        assertEquals(pending.id, parcel.currentEvent?.id)
        val accepted = event(id, TrackingStage.Accepted, "2026-08-07T10:00:00Z")
        parcel = parcel.copy(trackingEvents = parcel.trackingEvents + accepted)
        assertEquals(accepted.id, parcel.currentEvent?.id)
        parcel = parcel.copy(trackingEvents = listOf(event(id, TrackingStage.Delivered, "2026-08-10T10:00:00Z")))
        assertEquals(TrackingStage.Delivered, parcel.currentStage)
    }

    @Test
    fun carrierNoticeInNoStageLeavesTheNewestScanInAStageCurrent() {
        // The server stores a scan no rule gives a stage as pending where in transit would step back.
        val id = UUID.randomUUID()
        val notice = event(id, TrackingStage.Pending, "2026-08-10T15:08:00Z")
        for (stage in listOf(TrackingStage.Delivered, TrackingStage.Exception, TrackingStage.OutForDelivery, TrackingStage.ReadyForPickup)) {
            val scan = event(id, stage, "2026-08-10T14:59:00Z")
            val parcel = makeParcel(id, events = listOf(scan, notice))
            // The notice stays in the timeline, newest first.
            assertEquals(notice.id, parcel.sortedEvents.first().id)
            assertEquals(scan.id, parcel.currentEvent?.id)
            assertEquals(stage, parcel.currentStage)
        }
    }

    @Test
    fun repeatedTimestampParsingPreservesFormatsAndInvalidValues() {
        val expected = DateParser.date("2026-08-08T10:00:00Z")!!
        repeat(3) {
            assertEquals(expected, DateParser.date("2026-08-08T12:00:00.000+02:00"))
            assertEquals(0.123456, DateParser.date("2026-08-08T10:00:00.123456Z")!!.timeIntervalSince(expected), 0.001)
            assertEquals(expected, DateParser.date("2026-08-08T10:00:00Z"))
            assertNull(DateParser.date("invalid"))
            assertNull(DateParser.date(""))
        }
    }

    @Test
    fun parcelStatusLookupPerformance() {
        val parcels = (0 until 30).map { index ->
            val id = UUID.randomUUID()
            makeParcel(
                id,
                events = (0 until 20).map { day ->
                    event(id, TrackingStage.InTransit, String.format(Locale.ROOT, "2026-08-%02dT%02d:00:00.000Z", day + 1, index % 24))
                },
            )
        }
        // XCTest's measure block times this; JUnit runs it once.
        var count = 0
        // List grouping and card rendering repeatedly inspect each parcel's status.
        for (parcel in parcels) {
            repeat(20) {
                if (parcel.currentStage == TrackingStage.InTransit) count += 1
            }
        }
        assertEquals(600, count)
    }

    // As src/App.test.tsx: a parcel gone quiet for a month doesn't read as four days.
    @Test
    fun aStalledFlagNamesTheDayOfTheCurrentScanWithItsYearWhenItIsNotNows() {
        val zone = ZoneId.systemDefault()
        val now = ZonedDateTime.of(2026, 11, 19, 12, 0, 0, 0, zone).toInstant()
        fun at(year: Int, month: Int, day: Int) = DateParser.isoString(ZonedDateTime.of(year, month, day, 9, 30, 0, 0, zone).toInstant())
        val id = UUID.randomUUID()
        val english = Localizer(AppLanguage.En)
        val stalled = makeParcel(id, events = listOf(event(id, TrackingStage.Accepted, at(2026, 10, 5)), event(id, TrackingStage.InTransit, at(2026, 10, 12))))
        assertEquals(ParcelAttention.Stalled, stalled.attention(now))
        assertEquals("No tracking update since Mon 12 Oct", ParcelAttention.Stalled.label(stalled, english, now))
        assertEquals("Aucune mise à jour depuis le lun 12 oct", ParcelAttention.Stalled.label(stalled, Localizer(AppLanguage.Fr), now))
        val lastYear = makeParcel(id, events = listOf(event(id, TrackingStage.InTransit, at(2025, 12, 29))))
        assertEquals("No tracking update since Mon 29 Dec 2025", ParcelAttention.Stalled.label(lastYear, english, now))
        // A scan its carrier dated by its day alone names that day.
        val dayOnly = makeParcel(id, events = listOf(event(id, TrackingStage.InTransit, "2026-10-11T22:00:00Z").copy(day = "2026-10-12")))
        assertEquals("No tracking update since Mon 12 Oct", ParcelAttention.Stalled.label(dayOnly, english, now))
        // A notice its carrier dated after the scan is the latest update; the headline stays the scan's.
        val notice = event(id, TrackingStage.InTransit, at(2026, 11, 14)).copy(relayOf = stalled.trackingEvents[1].id)
        val told = stalled.copy(trackingEvents = stalled.trackingEvents + notice, latestNotice = notice.id)
        assertEquals(ParcelAttention.Stalled, told.attention(now))
        assertEquals("No tracking update since Sat 14 Nov", ParcelAttention.Stalled.label(told, english, now))
        assertNull(told.attention(now.minusSeconds(2 * 86_400)))
        assertEquals(stalled.trackingEvents[1].id, told.currentEvent?.id)
        // Any other flag keeps its words.
        assertEquals(english.text("attention.customs"), ParcelAttention.Customs.label(stalled, english, now))
    }

    // As src/lib/parcelStatus.test.ts: a carrier that wrote the whole timeline ahead, nothing confirmed past the registration.
    @Test
    fun aPreWrittenTimelineIsSaidOnTheFlagWhileNothingPastTheRegistrationIsConfirmed() {
        val zone = ZoneId.systemDefault()
        val now = ZonedDateTime.of(2026, 12, 11, 12, 0, 0, 0, zone).toInstant()
        val id = UUID.randomUUID()
        val english = Localizer(AppLanguage.En)
        val label = makeParcel(id, events = listOf(event(id, TrackingStage.Registered, "2026-11-20T09:30:00Z")))
            .copy(carrier = CarrierId.Yusuda, writtenAheadBy = CarrierId.Yusuda)
        assertTrue(label.writtenAheadOnly)
        assertEquals(ParcelAttention.Stalled, label.attention(now))
        assertEquals("Yusuda posts a schedule, not real scans", ParcelAttention.Stalled.label(label, english, now))
        assertEquals("Yusuda posts a schedule, not real scans", ParcelAttention.NotAnnounced.label(label, english, now))
        assertEquals(WrittenAheadLine.Timeline, label.writtenAheadLine)
        assertEquals(WrittenAheadLine.Timeline, label.writtenAheadFlag(ParcelAttention.Stalled))
        assertEquals(WrittenAheadLine.Timeline, label.writtenAheadFlag(ParcelAttention.NotAnnounced))
        // Waiting without the registration, or with no scan at all, holds too.
        assertTrue(label.copy(trackingEvents = listOf(event(id, TrackingStage.Pending, "2026-11-20T09:30:00Z"))).writtenAheadOnly)
        assertTrue(label.copy(trackingEvents = emptyList()).writtenAheadOnly)
        // Any other flag keeps its words, and the carrier's site down takes the flag's place.
        assertEquals(english.text("attention.customs"), ParcelAttention.Customs.label(label, english, now))
        assertNull(label.writtenAheadFlag(ParcelAttention.Customs))
        assertNull(label.writtenAheadFlag(null))
        assertNull(label.copy(carrierOutage = CarrierOutage(CarrierId.Yusuda, since = "2026-12-11T10:00:00Z")).writtenAheadFlag(ParcelAttention.Stalled))
        // A scan past the registration, an archived parcel, or a carrier that writes nothing ahead: the flag says as before.
        val moving = label.copy(trackingEvents = label.trackingEvents + event(id, TrackingStage.InTransit, "2026-11-25T09:30:00Z"))
        assertFalse(moving.writtenAheadOnly)
        assertTrue(ParcelAttention.Stalled.label(moving, english, now).startsWith("No tracking update since"))
        assertFalse(label.copy(archivedAt = "2026-12-01T12:00:00Z").writtenAheadOnly)
        assertFalse(label.copy(writtenAheadBy = null).writtenAheadOnly)
        assertEquals("No tracking update since Fri 20 Nov", ParcelAttention.Stalled.label(label.copy(writtenAheadBy = null), english, now))
        // Named in the reader's language from the catalog.
        assertEquals("Xinghe Freight posts a schedule, not real scans", english.writtenAheadFlagText(label.copy(writtenAheadBy = CarrierId.XingheFreight)))
    }

    // As src/components/ParcelDetail.writtenAhead.test.tsx: how far a carrier's route written in advance goes past the scans.
    @Test
    fun theWrittenStepIsTheNewestWrittenStepPastTheScansAndNoStepBack() {
        val zone = ZoneId.systemDefault()
        val now = ZonedDateTime.of(2026, 12, 11, 12, 0, 0, 0, zone).toInstant()
        val ago = { days: Long -> now.minusSeconds(days * 86_400).toString() }
        val step = { stage: TrackingStage, at: String -> PlannedTrackingEvent(description = "Step", stage = stage, occurredAt = at) }
        val id = UUID.randomUUID()
        val english = Localizer(AppLanguage.En)
        // Yusuda's order entry 20 days ago, its script written ahead behind it, its "Delivered" passed nine days ago.
        val script = makeParcel(id, events = listOf(event(id, TrackingStage.Registered, ago(20))))
            .copy(carrier = CarrierId.Yusuda, writtenAheadBy = CarrierId.Yusuda, writtenAheadEvents = listOf(
                step(TrackingStage.InTransit, ago(15)), step(TrackingStage.Delivered, ago(9)),
            ))
        assertEquals(TrackingStage.Delivered, script.writtenAheadStep?.stage)
        assertEquals(WrittenAheadLine.Step, script.writtenAheadLine)
        // The page and the card's flag say the carrier posts a schedule; the step and its day stand in the history alone.
        assertEquals("Yusuda posts a schedule, not real scans. The parcel may not be there yet.", english.writtenAheadText(script))
        assertEquals("Yusuda posts a schedule, not real scans", ParcelAttention.Stalled.label(script, english, now))
        assertEquals("Yusuda posts a schedule, not real scans", english.writtenAheadFlagText(script))
        assertNull(english.checksStoppedText(script))
        assertEquals(WrittenAheadLine.Step, script.writtenAheadFlag(ParcelAttention.Stalled))
        assertNull(script.copy(carrierOutage = CarrierOutage(CarrierId.Yusuda, since = ago(1))).writtenAheadFlag(ParcelAttention.Stalled))
        // The stage stays the scans'.
        assertEquals(TrackingStage.Registered, script.currentStage)
        // No written step passed: the same words.
        assertNull(script.copy(writtenAheadEvents = emptyList()).writtenAheadStep)
        assertEquals("Yusuda posts a schedule, not real scans. The parcel may not be there yet.", english.writtenAheadText(script.copy(writtenAheadEvents = emptyList())))
        assertEquals("Yusuda posts a schedule, not real scans", english.writtenAheadFlagText(script.copy(writtenAheadEvents = emptyList())))

        // Meiteshun's collection was scanned; its route, written when the order was made, runs on to the destination. The
        // registration written after the customs is a step back.
        val collected = makeParcel(id, events = listOf(event(id, TrackingStage.Accepted, ago(30))))
            .copy(carrier = CarrierId.Mtscn, writtenAheadBy = CarrierId.Mtscn, writtenAheadEvents = listOf(
                step(TrackingStage.Registered, ago(31)), step(TrackingStage.InTransit, ago(28)),
                step(TrackingStage.Customs, ago(20)), step(TrackingStage.Registered, ago(19)),
            ))
        assertFalse(collected.writtenAheadOnly)
        assertEquals(TrackingStage.Customs, collected.writtenAheadStep?.stage)
        assertEquals("Meiteshun Logistics posts a schedule, not real scans. The parcel may not be there yet.", english.writtenAheadText(collected))
        // Two steps at the same time: the later one in the list.
        val tie = collected.copy(writtenAheadEvents = listOf(step(TrackingStage.InTransit, ago(20)), step(TrackingStage.Customs, ago(20))))
        assertEquals(TrackingStage.Customs, tie.writtenAheadStep?.stage)

        // A scan after the written steps takes the parcel further: nothing to say.
        val scanned = script.copy(trackingEvents = script.trackingEvents + event(id, TrackingStage.InTransit, ago(2)))
        assertNull(scanned.writtenAheadStep)
        assertNull(scanned.writtenAheadLine)
        assertNull(english.writtenAheadText(scanned))
        assertNull(english.writtenAheadFlagText(scanned))
        assertTrue(ParcelAttention.Stalled.label(scanned, english, now).startsWith("No tracking update since"))
        // A status seen at a check, or one still pending, carries no carrier's time.
        val seen = event(id, TrackingStage.Registered, ago(2)).copy(observed = true)
        assertEquals(TrackingStage.Delivered, script.copy(trackingEvents = script.trackingEvents + seen).writtenAheadStep?.stage)
        assertEquals(TrackingStage.Delivered, script.copy(trackingEvents = script.trackingEvents + event(id, TrackingStage.Pending, ago(2))).writtenAheadStep?.stage)
        // Delivered or returned by a scan, archived, or a carrier that writes nothing ahead.
        assertNull(script.copy(trackingEvents = listOf(event(id, TrackingStage.Delivered, ago(25)))).writtenAheadStep)
        assertNull(script.copy(trackingEvents = listOf(event(id, TrackingStage.Returned, ago(25)))).writtenAheadStep)
        assertNull(script.copy(archivedAt = ago(1)).writtenAheadStep)
        assertNull(script.copy(writtenAheadBy = null).writtenAheadStep)
    }

    // As src/components/ParcelDetail.writtenAhead.test.tsx: Peek stopped checking once it did, on the page under the
    // schedule's line and on the card's flag.
    @Test
    fun peekSaysItStoppedCheckingUnderTheCarriersScheduleOnceItDid() {
        val zone = ZoneId.systemDefault()
        val now = ZonedDateTime.of(2026, 12, 11, 12, 0, 0, 0, zone).toInstant()
        val ago = { days: Long -> now.minusSeconds(days * 86_400).toString() }
        val id = UUID.randomUUID()
        val english = Localizer(AppLanguage.En)
        // Yusuda's order entry 45 days ago, its written "Delivered" 31 days ago, and no real scan since.
        val stopped = makeParcel(id, events = listOf(event(id, TrackingStage.Registered, ago(45))))
            .copy(
                carrier = CarrierId.Yusuda, writtenAheadBy = CarrierId.Yusuda, checksStoppedAt = ago(1),
                writtenAheadEvents = listOf(PlannedTrackingEvent(description = "Delivered", stage = TrackingStage.Delivered, occurredAt = ago(31))),
            )
        assertTrue(stopped.checksStopped)
        assertEquals("Yusuda posts a schedule, not real scans. The parcel may not be there yet.", english.writtenAheadText(stopped))
        assertEquals("Peek stopped checking: this carrier adds no real scans.", english.checksStoppedText(stopped))
        assertEquals("Yusuda’s schedule, not real scans · Peek stopped checking", ParcelAttention.Stalled.label(stopped, english, now))
        // Still checked on its own: no such line, and the flag says the carrier posts a schedule.
        val checked = stopped.copy(checksStoppedAt = null)
        assertFalse(checked.checksStopped)
        assertNull(english.checksStoppedText(checked))
        assertEquals("Yusuda posts a schedule, not real scans", ParcelAttention.Stalled.label(checked, english, now))
        // Without a written step, nothing says Peek stopped, neither the page nor the flag.
        val unwritten = stopped.copy(writtenAheadEvents = emptyList())
        assertFalse(unwritten.checksStopped)
        assertNull(english.checksStoppedText(unwritten))
        assertEquals("Yusuda posts a schedule, not real scans", ParcelAttention.Stalled.label(unwritten, english, now))
    }

    /** The written step's line counts apart from the pre-written timeline's, each once a day for each parcel. */
    @Test
    fun theWrittenStepCountsApartFromThePreWrittenTimeline() {
        WrittenAheadShown.reset()
        WrittenAheadStepShown.reset()
        val parcel = UUID.randomUUID()
        val now = Instant.parse("2026-12-11T09:00:00Z")
        assertEquals("parcel-written-ahead-step-shown", WrittenAheadLine.Step.shown.action)
        assertEquals("parcel-written-ahead-shown", WrittenAheadLine.Timeline.shown.action)
        assertTrue(WrittenAheadLine.Step.shown.take(parcel, now))
        assertFalse(WrittenAheadLine.Step.shown.take(parcel, now))
        assertTrue(WrittenAheadLine.Timeline.shown.take(parcel, now))
        WrittenAheadShown.reset()
        WrittenAheadStepShown.reset()
    }

    /** The pre-written timeline's line counts once a day for each parcel, on the phone's calendar. */
    @Test
    fun aPreWrittenTimelineCountsOnceADay() {
        WrittenAheadShown.reset()
        val zone = ZoneId.of("Europe/Paris")
        val first = UUID.randomUUID()
        val morning = java.time.LocalDate.of(2026, 12, 11).atTime(9, 0).atZone(zone).toInstant()
        assertEquals("parcel-written-ahead-shown", WrittenAheadShown.action)
        assertTrue(WrittenAheadShown.take(first, morning, zone))
        assertFalse(WrittenAheadShown.take(first, morning.plusSeconds(10 * 3_600), zone))
        assertTrue(WrittenAheadShown.take(UUID.randomUUID(), morning, zone))
        assertTrue(WrittenAheadShown.take(first, morning.plusSeconds(86_400), zone))
        // Apart from the round-over count.
        RoundOverShown.reset()
        assertTrue(RoundOverShown.take(first, morning, zone))
        RoundOverShown.reset()
        WrittenAheadShown.reset()
    }

    /** Who took a parcel and where it was addressed to count apart, each once a day for each parcel. */
    @Test
    fun whoTookAParcelAndItsAddressCountApartOnceADay() {
        ReceivedByShown.reset()
        DeliveryAddressShown.reset()
        val parcel = UUID.randomUUID()
        val now = Instant.parse("2026-12-11T09:00:00Z")
        assertEquals(listOf("parcel-received-by-shown", "parcel-delivery-address-shown"), listOf(ReceivedByShown.action, DeliveryAddressShown.action))
        assertTrue(ReceivedByShown.take(parcel, now))
        assertFalse(ReceivedByShown.take(parcel, now))
        assertTrue(DeliveryAddressShown.take(parcel, now))
        assertTrue(ReceivedByShown.take(parcel, now.plusSeconds(86_400)))
        ReceivedByShown.reset()
        DeliveryAddressShown.reset()
    }

    // As src/peek/ParcelPage.test.tsx: three weeks after the current scan, the quiet note says to ask the seller.
    @Test
    fun theQuietNoteSaysToAskTheSellerFrom21DaysAfterTheCurrentScan() {
        val now = DateParser.date("2026-11-19T12:00:00Z")!!
        val id = UUID.randomUUID()
        fun quietFor(seconds: Long) =
            makeParcel(id, events = listOf(event(id, TrackingStage.InTransit, DateParser.isoString(now.minusSeconds(seconds))))).quietNoteKey(now)
        assertEquals("link.quiet", quietFor(5 * 86_400L))
        assertEquals("link.quiet", quietFor(21 * 86_400L - 1))
        assertEquals("link.quietLong", quietFor(21 * 86_400L))
        assertEquals("link.quietLong", quietFor(40 * 86_400L))
        assertEquals("link.quiet", makeParcel(id).quietNoteKey(now))
    }

    // As src/peek/ParcelPage.test.tsx: a parcel still on the van past its round gets only its carrier's support.
    @Test
    fun aParcelOutForDeliveryPastItsRoundIsPointedToItsCarriersSupport() {
        val id = UUID.randomUUID()
        val out = listOf(event(id, TrackingStage.InTransit, "2026-10-31T08:00:00Z"), event(id, TrackingStage.OutForDelivery, "2026-10-31T12:00:00Z"))
        assertTrue(makeParcel(id, events = out).quietOnRound)
        assertFalse(makeParcel(id, events = out.take(1)).quietOnRound)
        assertEquals("Questions? Contact DHL support.", Localizer(AppLanguage.En).text("link.quietRound", mapOf("carrier" to "DHL")))
    }

    // As src/lib/parcelPriority.test.ts: a parcel out for delivery is flagged once its round is over on the parcel's
    // clock, which the server serves as delivery_round_ends_at, whatever the device's.
    @Test
    fun aParcelOutForDeliveryIsFlaggedOnceItsRoundIsOverOnTheParcelsClock() {
        val id = UUID.randomUUID()
        fun at(value: String) = DateParser.date(value)!!
        // Out at 07:10 in Sydney on the 6th: the round ends at Sydney's midnight, still the 6th on a European device.
        var out = makeParcel(id, events = listOf(event(id, TrackingStage.InTransit, "2026-08-05T08:00:00Z"), event(id, TrackingStage.OutForDelivery, "2026-08-05T21:10:00Z")))
        assertNull(out.attention(at("2026-08-09T12:00:00Z")))
        out = out.copy(deliveryRoundEndsAt = "2026-08-07T00:00:00+10:00")
        assertNull(out.attention(at("2026-08-06T13:59:59Z")))
        assertEquals(ParcelAttention.Stalled, out.attention(at("2026-08-06T14:00:00Z")))
        assertEquals(ParcelAttention.Stalled, out.notice(at("2026-08-06T14:00:00Z")))
        // Another stage keeps its own rules.
        val pickup = out.copy(trackingEvents = out.trackingEvents + event(id, TrackingStage.ReadyForPickup, "2026-08-06T04:00:00Z"))
        assertEquals(ParcelAttention.ReadyForPickup, pickup.attention(at("2026-08-06T14:00:00Z")))
        val moved = out.copy(trackingEvents = out.trackingEvents + event(id, TrackingStage.InTransit, "2026-08-06T04:00:00Z"))
        assertNull(moved.attention(at("2026-08-06T14:00:00Z")))
        // A parcel read through a link keeps the moment.
        val shared = Parcel(
            shared = PublicPackage(
                id = id, trackingNumber = "TESTPARCEL123789", label = "", carrier = CarrierId.Dhl, createdAt = "2026-08-01T08:00:00Z",
                syncStatus = SyncStatus.Ok, carrierData = PublicPackageCarrierData(), notificationsMuted = false,
                trackingEvents = out.trackingEvents, deliveryRoundEndsAt = "2026-08-07T00:00:00+10:00",
            ),
        )
        assertEquals(ParcelAttention.Stalled, shared.attention(at("2026-08-06T14:00:00Z")))
    }

    @Test
    fun attentionRulesMatchWebApp() {
        val now = DateParser.date("2026-08-09T12:00:00Z")!!
        val id = UUID.randomUUID()
        val stalled = makeParcel(id, events = listOf(event(id, TrackingStage.InTransit, "2026-08-04T10:00:00Z")))
        assertEquals(ParcelAttention.Stalled, stalled.attention(now))

        val failed = stalled.copy(syncStatus = SyncStatus.Error)
        assertEquals(ParcelAttention.SyncError, failed.attention(now))
        assertEquals(ParcelAttention.SyncError, failed.notice(now))
        assertTrue(failed.updateFailed)
        // A number only the owner can correct still sorts first, but its card does not say the update failed.
        for (code in listOf("carrier:refused_number", "carrier:placeholder_number", "carrier:number_unknown", "carrier:tracking_withheld")) {
            val refused = failed.copy(syncError = code)
            assertEquals(ParcelAttention.SyncError, refused.attention(now))
            assertNull(refused.notice(now))
            assertFalse(refused.updateFailed)
        }
        // Marked as delivered by hand, the parcel needs no further update.
        val marked = failed.copy(markedDeliveredAt = "2026-08-08T10:00:00Z")
        assertEquals(TrackingStage.Delivered, marked.currentStage)
        assertFalse(marked.updateFailed)

        // A generated track, however old and whatever the latest check (parcelPriority.test.ts).
        val trackId = UUID.randomUUID()
        val moves = (0 until 4).map { step ->
            TrackingEvent(
                id = UUID.randomUUID(), packageId = trackId, stage = TrackingStage.InTransit, description = "In transit",
                location = "Place $step",
                occurredAt = DateParser.isoString(DateParser.date("2026-07-20T09:00:00Z")!!.plusSeconds(step * 86_111L)),
            )
        }
        var generated = makeParcel(trackId, events = moves)
        assertEquals(ParcelAttention.Generated, generated.attention(now))
        generated = generated.copy(syncStatus = SyncStatus.Error)
        assertEquals(ParcelAttention.Generated, generated.attention(now))
        assertNull("Its reader has the parcel, by their own word", generated.copy(markedDeliveredAt = "2026-08-08T10:00:00Z").attention(now))
        // Two moves at the interval are not yet a track.
        assertEquals(ParcelAttention.Stalled, makeParcel(trackId, events = moves.take(3)).attention(now))
        // Nor are the positions a carrier posts on a timer.
        assertEquals(ParcelAttention.Stalled, makeParcel(trackId, events = moves.map { it.copy(timedPosition = true) }).attention(now))

        val announcedId = UUID.randomUUID()
        val announced = makeParcel(announcedId, events = listOf(event(announcedId, TrackingStage.Pending, "2026-08-01T08:00:00Z")))
        assertNull(announced.attention(now))

        val oldUnannounced = announced.copy(syncStatus = SyncStatus.Waiting)
        assertEquals("status.waitingFor", oldUnannounced.displayStatus.key)
        assertEquals(ParcelAttention.NotAnnounced, oldUnannounced.attention(now))

        val recentUnannounced = oldUnannounced.copy(createdAt = "2026-08-08T12:01:00Z")
        assertNull(recentUnannounced.attention(now))
    }

    /**
     * As parcelStatus.test.ts: a parcel with no scans names the carrier it waits for, which has not listed the number yet
     * or could not be reached, without a failed update.
     */
    @Test
    fun namesTheCarrierAParcelWithNoScansWaitsFor() {
        val now = DateParser.date("2026-08-09T12:00:00Z")!!
        val localizer = Localizer(AppLanguage.En)
        val id = UUID.randomUUID()
        // Added this morning: one its carrier has not listed for two days says so ([ParcelAttention.NotAnnounced]).
        val added = makeParcel(id, events = listOf(event(id, TrackingStage.Pending, "2026-08-09T08:00:00Z"))).copy(createdAt = "2026-08-09T08:00:00Z")
        fun with(status: SyncStatus, error: String? = null) = added.copy(syncStatus = status, syncError = error)
        for (unreached in listOf(with(SyncStatus.Waiting), with(SyncStatus.Error), with(SyncStatus.Error, "carrier:transport"))) {
            assertEquals(CarrierId.Ups, unreached.awaitedCarrier)
            assertEquals("status.waitingFor", unreached.displayStatus.key)
            assertEquals(ParcelTone.Normal, unreached.displayStatus.tone)
            assertEquals("Waiting for UPS", localizer.parcelStatus(unreached))
            // Not a missed update.
            assertNull(unreached.attention(now))
            assertFalse(unreached.updateFailed)
        }
        // Every language names the carrier.
        for (language in AppLanguage.entries) {
            localizer.language = language
            assertTrue("$language", localizer.parcelStatus(with(SyncStatus.Error, "carrier:transport")).contains("UPS"))
        }
        localizer.language = AppLanguage.En

        // What only its owner can fix, or a postal service not named yet, keeps its words.
        val input = with(SyncStatus.Error, "carrier:input_required")
        assertNull(input.awaitedCarrier)
        assertEquals("status.failed", input.displayStatus.key)
        assertEquals(ParcelAttention.SyncError, input.attention(now))
        assertTrue(input.updateFailed)
        val posted = with(SyncStatus.Waiting).copy(carrier = CarrierId.InternationalPost)
        assertNull(posted.awaitedCarrier)
        assertEquals("status.unannounced", posted.displayStatus.key)
        // Its first scan says more.
        val scanned = with(SyncStatus.Error, "carrier:transport").let {
            it.copy(trackingEvents = it.trackingEvents + event(id, TrackingStage.InTransit, "2026-08-09T10:00:00Z"))
        }
        assertNull(scanned.awaitedCarrier)
        assertEquals("stage.in_transit", scanned.displayStatus.key)
        assertEquals(ParcelAttention.SyncError, scanned.attention(now))
    }

    /**
     * Two days on, a parcel whose carrier still doesn't know its number says the carrier doesn't know it yet: a number to
     * check, no failed update, and no carrier waited for.
     */
    @Test
    fun aNumberItsCarrierHasNotKnownForTwoDaysIsOneToCheck() {
        val now = DateParser.date("2026-08-09T12:00:00Z")!!
        val localizer = Localizer(AppLanguage.En)
        val id = UUID.randomUUID()
        val parcel = makeParcel(id, events = listOf(event(id, TrackingStage.Pending, "2026-08-07T08:00:00Z")))
            .copy(syncStatus = SyncStatus.Error, syncError = "carrier:number_unknown")
        assertTrue(parcel.numberToCheck)
        assertNull(parcel.awaitedCarrier)
        assertEquals("status.checkNumber", parcel.displayStatus.key)
        assertEquals(ParcelTone.Warning, parcel.displayStatus.tone)
        assertEquals("Check the tracking number", localizer.parcelStatus(parcel))
        assertNull(parcel.notice(now))
        assertFalse(parcel.updateFailed)
        assertEquals(
            "The carrier doesn’t know this number yet. A parcel from abroad can take days to show up.",
            localizer.trackingFailureMessage("carrier:number_unknown"),
        )
        // A carrier holding the number but showing no tracking for it says so in words of its own, and asks the owner to
        // check it, choose another carrier or delete the parcel.
        val withheld = parcel.copy(syncError = "carrier:tracking_withheld")
        assertTrue(withheld.stoppedWaiting)
        assertTrue(withheld.numberToCheck)
        assertNull(withheld.awaitedCarrier)
        assertEquals("Check the tracking number", localizer.parcelStatus(withheld))
        assertEquals(
            "The carrier doesn’t show tracking for this number. Check it, choose another carrier or delete the parcel.",
            localizer.trackingFailureMessage("carrier:tracking_withheld"),
        )
    }

    @Test
    fun awaitingHandoverMatchesWebApp() {
        val now = DateParser.date("2026-08-09T12:00:00Z")!!
        val id = UUID.randomUUID()
        val labelled = makeParcel(
            id,
            events = listOf(event(id, TrackingStage.Pending, "2026-08-07T08:00:00Z"), event(id, TrackingStage.Registered, "2026-08-08T12:00:00Z")),
        )
        assertTrue(labelled.awaitingHandover(now))
        // A label reprinted since: the first still counts.
        val reprinted = makeParcel(
            id,
            events = listOf(event(id, TrackingStage.Registered, "2026-08-07T12:00:00Z"), event(id, TrackingStage.Registered, "2026-08-09T11:00:00Z")),
        )
        assertTrue(reprinted.awaitingHandover(now))

        assertFalse(makeParcel(id, events = listOf(event(id, TrackingStage.Registered, "2026-08-08T12:00:01Z"))).awaitingHandover(now))
        assertFalse(
            makeParcel(
                id,
                events = listOf(event(id, TrackingStage.Registered, "2026-08-05T12:00:00Z"), event(id, TrackingStage.Accepted, "2026-08-07T12:00:00Z")),
            ).awaitingHandover(now),
        )
        assertFalse(makeParcel(id, events = listOf(event(id, TrackingStage.Pending, "2026-08-05T12:00:00Z"))).awaitingHandover(now))
        assertFalse(makeParcel(id).awaitingHandover(now))
    }

    // As src/lib/notScanned.test.ts.
    @Test
    fun aParcelOnlyAnnouncedSaysWhatIsKnownOfIt() {
        val now = DateParser.date("2026-06-30T10:00:00Z")!!
        val id = UUID.randomUUID()
        fun parcel(vararg scans: Pair<TrackingStage, Double>): Parcel =
            makeParcel(id, events = scans.map { (stage, days) -> event(id, stage, DateParser.isoString(now.minusSeconds((days * 86_400).toLong()))) })
        val registered = TrackingStage.Registered
        assertNull(parcel(registered to .9).notScannedLine(now))
        assertEquals(NotScannedLine.Sender, parcel(registered to 1.0).notScannedLine(now))
        assertEquals(NotScannedLine.Sender, parcel(registered to 30.0).notScannedLine(now))
        for (carrier in listOf(CarrierId.Gofo, CarrierId.CttExpress, CarrierId.PosteItaliane)) {
            for (days in listOf(.0, 1.0, 12.0)) assertEquals(NotScannedLine.Flight, parcel(registered to days).copy(carrier = carrier).notScannedLine(now))
            assertNull(parcel(TrackingStage.Pending to 3.0).copy(carrier = carrier).notScannedLine(now))
        }
        assertNull(parcel(registered to 3.0, TrackingStage.Accepted to 2.0).notScannedLine(now))
        assertNull(parcel(registered to 3.0).copy(writtenAheadBy = CarrierId.Gzyl).notScannedLine(now))

        fun quiet(parcel: Parcel) = listOf(parcel.announcedLong(now), parcel.goneQuiet(now))
        assertEquals(listOf(false, false), quiet(parcel(registered to 20.9)))
        assertEquals(listOf(true, true), quiet(parcel(TrackingStage.Pending to 21.0, registered to 21.0)))
        // A word from the carrier since is news.
        assertEquals(listOf(false, false), quiet(parcel(registered to 30.0, registered to 5.0)))
        assertEquals(listOf(false, false), quiet(parcel(registered to 30.0).copy(writtenAheadBy = CarrierId.Gzyl)))
        assertEquals(listOf(false, true), quiet(parcel(registered to 30.0, TrackingStage.InTransit to 25.0)))

        for (language in AppLanguage.entries) for (line in NotScannedLine.entries) {
            val words = Localizer(language).text(line.localizationKey, mapOf("carrier" to "GOFO"))
            assertFalse("$language $line", words == line.localizationKey || "{" in words)
        }
        assertTrue(NotScannedShown.action in AnalyticsCatalog.bundled!!.actions)
    }

    @Test
    fun aCarrierPickedByHandThatRefusesTheNumberStaysShownWhileAnotherOnesNewsFillsIt() {
        val routing = CarrierDataRouting(servedElsewhere = CarrierServedElsewhere(picked = CarrierId.Inpost, carrier = CarrierId.Aliexpress))
        var parcel = makeParcel(trackingNumber = "LP00123456789012")
            .copy(carrier = CarrierId.Inpost, carrierData = CarrierData(activeTrackingCarrier = CarrierId.Aliexpress, routing = routing))
        assertEquals(CarrierId.Aliexpress, parcel.servedElsewhere)
        // The reader's carrier stays the one shown, with no handover to the one that has news, as on the web.
        assertNull(parcel.trackingSource)
        assertEquals(CarrierId.Inpost, parcel.activeTrackingCarrier)
        assertEquals(CarrierId.Inpost, parcel.displayedCarrier)
        assertNull(parcel.deliveringCarrier)
        // Filed back under the carrier that has news, the note no longer applies.
        parcel = parcel.copy(carrier = CarrierId.Aliexpress)
        assertNull(parcel.servedElsewhere)
        assertEquals(CarrierId.Aliexpress, parcel.activeTrackingCarrier)
        // Without the routing note, the carrier that follows it now is the one shown, as before.
        parcel = parcel.copy(carrier = CarrierId.Inpost, carrierData = parcel.carrierData?.copy(routing = null))
        assertNull(parcel.servedElsewhere)
        assertEquals(CarrierId.Aliexpress, parcel.activeTrackingCarrier)
    }

    // As src/lib/carriers.test.ts.
    @Test
    fun writtenDeliveryMatchesWebApp() {
        val id = UUID.randomUUID()
        val step = { stage: TrackingStage -> PlannedTrackingEvent(description = "", stage = stage, occurredAt = "2026-08-08T12:00:00Z") }
        val label = makeParcel(id, events = listOf(event(id, TrackingStage.Registered, "2026-08-01T12:00:00Z")))
            .copy(carrier = CarrierId.XingheFreight, writtenAheadBy = CarrierId.XingheFreight,
                writtenAheadEvents = listOf(step(TrackingStage.InTransit), step(TrackingStage.Delivered)))
        // The carrier's site shows a delivery it wrote in advance, and no scan says the parcel arrived.
        assertTrue(label.writtenDelivery)
        assertFalse(label.scheduledDelivery)
        // Steps written in advance short of the delivery, or a carrier that writes nothing ahead: nothing to say.
        assertFalse(label.copy(writtenAheadEvents = listOf(step(TrackingStage.InTransit))).writtenDelivery)
        assertFalse(label.copy(writtenAheadBy = null).writtenDelivery)
        // A scan that says the parcel arrived or went back.
        assertFalse(label.copy(trackingEvents = listOf(event(id, TrackingStage.Delivered, "2026-08-09T12:00:00Z"))).writtenDelivery)
        assertFalse(label.copy(trackingEvents = listOf(event(id, TrackingStage.Returned, "2026-08-09T12:00:00Z"))).writtenDelivery)
    }

    @Test
    fun scheduledDeliveryMatchesWebApp() {
        val id = UUID.randomUUID()
        val delivered = makeParcel(id, events = listOf(event(id, TrackingStage.Delivered, "2026-08-08T12:00:00Z")))
        assertFalse(delivered.scheduledDelivery)
        assertTrue(delivered.copy(carrier = CarrierId.Gzyl).scheduledDelivery)
        assertTrue(delivered.copy(carrier = CarrierId.XingheFreight).scheduledDelivery)
        // A carrier it was handed to delivers for real.
        val handed = delivered.copy(
            carrier = CarrierId.Gzyl,
            carrierData = CarrierData(deliveryCarrier = CarrierId.DpdDe, deliveryTrackingNumber = "01234567890123"),
        )
        assertFalse(handed.scheduledDelivery)
        // One that lists it only as announced, without a scan of its own, has not taken it: the delivered step is still
        // the schedule's.
        val announced = handed.copy(carrierData = handed.carrierData?.copy(deliveryAnnounced = true))
        assertTrue(announced.scheduledDelivery)
        // Delivered, it waits for no partner: the line names who delivers, as on the web.
        assertEquals("parcel.deliveryCarrier", announced.deliveryLineKey)
        val returned = makeParcel(id, events = listOf(event(id, TrackingStage.Returned, "2026-08-08T12:00:00Z")))
            .copy(carrier = CarrierId.Gzyl, carrierData = announced.carrierData)
        assertEquals("parcel.deliveryCarrier", returned.deliveryLineKey)
        val moving = makeParcel(id, events = listOf(event(id, TrackingStage.InTransit, "2026-08-08T12:00:00Z")))
        assertFalse(moving.copy(carrier = CarrierId.Gzyl).scheduledDelivery)
        // On its way, it is still only announced there.
        assertEquals("parcel.deliveryAnnounced", moving.copy(carrier = CarrierId.Gzyl, carrierData = announced.carrierData).deliveryLineKey)
    }

    // As src/lib/stages.test.ts: a problem row an earlier check dated after the return scan.
    @Test
    fun aReturnTheServerHoldsStaysOverAProblemRowAndTheTripAfterIt() {
        val id = UUID.randomUUID()
        val failed = event(id, TrackingStage.FailedAttempt, "2026-06-04T08:00:00Z")
        val returned = event(id, TrackingStage.Returned, "2026-06-05T08:00:00Z")
        val problem = event(id, TrackingStage.Exception, "2026-06-05T13:00:00Z")
        val hub = event(id, TrackingStage.InTransit, "2026-06-07T08:00:00Z")
        fun held(vararg events: TrackingEvent) = makeParcel(id, events = events.toList()).copy(carrierData = CarrierData(returnHeld = true))
        assertEquals(returned.id, held(failed, returned, problem).currentEvent?.id)
        assertEquals(returned.id, held(failed, returned, problem, hub).currentEvent?.id)
        assertTrue(held(failed, returned, problem, hub).heldReturn)
        // Without the hold, the problem row ends the return.
        assertEquals(hub.id, makeParcel(id, events = listOf(failed, returned, problem, hub)).currentEvent?.id)
        // A delivery round after the return is news of its own, held or not.
        val round = event(id, TrackingStage.OutForDelivery, "2026-06-08T08:00:00Z")
        assertEquals(round.id, held(failed, returned, problem, hub, round).currentEvent?.id)
        // A hold with no return among the rows reads them as they are.
        assertEquals(hub.id, held(failed, hub).currentEvent?.id)
    }

    // As src/components/CarrierOutage.test.tsx: the carrier's site down, as the API serves it, until the parcel ends.
    @Test
    fun aCarrierOutageIsShownUntilTheParcelIsDeliveredOrReturned() {
        val id = UUID.randomUUID()
        val row = """
        {"id":"$id","tracking_number":"TESTCP00001","label":"","carrier":"colis-prive","created_at":"2026-11-17T12:00:00Z","notifications_muted":false,
         "sync_status":"error","sync_error":"carrier:transport","carrier_outage":{"carrier":"colis-prive","since":"2026-11-19T12:20:41Z",
         "tracking_url":"https://colisprive.com/moncolis/pages/DetailColis.aspx?numColis=TESTCP00001&lang=fr"}}
        """
        var parcel = ApiJson.decodeFromString(Parcel.serializer(), row)
        assertEquals(
            CarrierTrouble(
                CarrierId.ColisPrive, trackingUrl = "https://colisprive.com/moncolis/pages/DetailColis.aspx?numColis=TESTCP00001&lang=fr",
                refused = false,
            ),
            parcel.shownCarrierTrouble,
        )
        parcel = parcel.copy(trackingEvents = listOf(event(id, TrackingStage.InTransit, "2026-11-18T08:00:00Z")))
        assertNotNull(parcel.shownCarrierTrouble)
        for (stage in listOf(TrackingStage.Delivered, TrackingStage.Returned)) {
            val ended = parcel.copy(trackingEvents = parcel.trackingEvents + event(id, stage, "2026-11-19T10:00:00Z"))
            assertNull(stage.rawValue, ended.shownCarrierTrouble)
        }
        // None served: none shown, the failed update stays.
        parcel = parcel.copy(carrierOutage = null)
        assertNull(parcel.shownCarrierTrouble)
        assertTrue(parcel.updateFailed)
    }

    // As src/components/CarrierOutage.test.tsx: a carrier that refuses every check is named where its outage would be.
    @Test
    fun aCarrierThatRefusesEveryCheckIsNamedWhereItsOutageWouldBe() {
        val id = UUID.randomUUID()
        val page = "https://www.speedy.bg/en/track-shipment?shipmentNumber=00000000001"
        val row = """
        {"id":"$id","tracking_number":"00000000001","label":"","carrier":"speedy","created_at":"2026-11-17T12:00:00Z","notifications_muted":false,
         "sync_status":"error","sync_error":"carrier:challenge","carrier_refusal":{"carrier":"speedy","since":"2026-11-19T12:20:41Z",
         "tracking_url":"$page"}}
        """
        val parcel = ApiJson.decodeFromString(Parcel.serializer(), row)
        val trouble = parcel.shownCarrierTrouble!!
        assertEquals(CarrierTrouble(CarrierId.Speedy, trackingUrl = page, refused = true), trouble)
        assertEquals("refusal", trouble.linkReason)
        val localizer = Localizer(AppLanguage.En)
        assertEquals("Can’t check Speedy right now", localizer.troubleFlag(trouble, "Speedy"))
        assertEquals("Speedy isn’t answering Peek right now.", localizer.troubleNote(trouble, "Speedy"))
        assertEquals("carrier-refusal-shown", CarrierRefusalShown.action)
        assertTrue(CarrierRefusalShown.action in AnalyticsCatalog.bundled!!.actions)
        // Its page is linked there, and not under the number too.
        val links = CarrierCatalog.shared.trackingLinks(parcel, AppLanguage.En)
        assertEquals(listOf(CarrierId.Speedy), links.map { it.carrier })
        assertEquals(emptyList<ParcelTrackingLink>(), parcel.linksBesideTrouble(links))
        assertEquals(links, parcel.copy(carrierRefusal = parcel.carrierRefusal?.copy(trackingUrl = null)).linksBesideTrouble(links))
        // A site that is down is said first, and keeps its page under the number.
        val down = parcel.copy(carrierOutage = CarrierOutage(CarrierId.Speedy, since = "2026-11-19T12:20:41Z", trackingUrl = "https://www.speedy.bg"))
        assertEquals(false, down.shownCarrierTrouble?.refused)
        assertNull(down.shownCarrierTrouble?.linkReason)
        assertEquals(links, down.linksBesideTrouble(links))
        assertNull(parcel.copy(trackingEvents = listOf(event(id, TrackingStage.Delivered, "2026-11-19T10:00:00Z"))).shownCarrierTrouble)
    }

    @Test
    fun heldReturnMatchesWebApp() {
        val id = UUID.randomUUID()
        // Returned, then carried back: held while the server says so.
        val returned = makeParcel(
            id,
            events = listOf(event(id, TrackingStage.Returned, "2026-08-08T12:00:00Z"), event(id, TrackingStage.InTransit, "2026-08-09T12:00:00Z")),
        )
        assertEquals(TrackingStage.Returned, returned.currentStage)
        assertFalse(returned.heldReturn)
        assertTrue(returned.copy(carrierData = CarrierData(returnHeld = true)).heldReturn)
        // A delivery round after the return ends it, whatever the flag still says.
        val round = makeParcel(
            id,
            events = listOf(event(id, TrackingStage.Returned, "2026-08-08T12:00:00Z"), event(id, TrackingStage.OutForDelivery, "2026-08-09T12:00:00Z")),
        )
        assertFalse(round.copy(carrierData = CarrierData(returnHeld = true)).heldReturn)
    }

    @Test
    fun filtersSearchCompactTrackingNumbers() {
        val parcel = makeParcel(trackingNumber = "99.34.123456.99999980")
        val result = ParcelOrganizer.visible(
            listOf(parcel),
            query = "9934 123456",
            status = ParcelStatusFilter.All,
            carrier = null,
            sort = ParcelSort.Eta,
        )
        assertEquals(listOf(parcel.id), result.map { it.id })
    }

    @Test
    fun archivedParcelsAreNotActive() {
        val parcel = makeParcel().copy(archivedAt = "2026-08-09T12:00:00Z")
        assertFalse(parcel.isActive)
        assertTrue(ParcelOrganizer.sections(listOf(parcel)).any { it.kind == ParcelSectionKind.Archived })
    }

    @Test
    fun pastDeliveriesSortByCompletionInsteadOfEtaOrCreationOrder() {
        val olderId = UUID.randomUUID()
        val newerId = UUID.randomUUID()
        val older = makeParcel(olderId, events = listOf(event(olderId, TrackingStage.Delivered, "2026-09-06T12:00:00Z")))
            .copy(createdAt = "2026-09-07T12:00:00Z", expectedDelivery = "2026-09-12")
        val newer = makeParcel(newerId, events = listOf(event(newerId, TrackingStage.Delivered, "2026-09-07T12:00:00Z")))
            .copy(createdAt = "2026-09-01T12:00:00Z", expectedDelivery = "2026-09-14")
        val past = ParcelOrganizer.sections(listOf(older, newer)).firstOrNull { it.kind == ParcelSectionKind.Delivered }
        assertEquals(listOf(newerId, olderId), past?.parcels?.map { it.id })
    }

    @Test
    fun archivedParcelsAreOrderedByNewestDisplayedDate() {
        val olderId = UUID.randomUUID()
        val older = makeParcel(olderId, events = listOf(event(olderId, TrackingStage.Delivered, "2026-08-05T12:00:00Z")))
            .copy(archivedAt = "2026-08-10T12:00:00Z")

        val newerId = UUID.randomUUID()
        val newer = makeParcel(newerId, events = listOf(event(newerId, TrackingStage.Delivered, "2026-08-07T12:00:00Z")))
            .copy(archivedAt = "2026-08-09T12:00:00Z")

        val archived = ParcelOrganizer.sections(listOf(older, newer)).firstOrNull { it.kind == ParcelSectionKind.Archived }

        assertEquals(listOf(newerId, olderId), archived?.parcels?.map { it.id })
    }

    @Test
    fun passportNewStampsUseExplicitScansAndLocalCompletionDates() {
        fun shipment(vararg scans: Triple<TrackingStage, String, String?>): Parcel {
            val id = UUID.randomUUID()
            return makeParcel(id, events = scans.map { (stage, date, location) -> event(id, stage, date).copy(location = location) })
        }
        val international = shipment(
            Triple(TrackingStage.Accepted, "2026-10-31T12:00:00Z", "Berlin, Germany"),
            Triple(TrackingStage.ReadyForPickup, "2026-11-30T12:00:00Z", "Zurich, Switzerland"),
            Triple(TrackingStage.Delivered, "2026-12-01T08:00:00Z", "Zurich, Switzerland"),
            Triple(TrackingStage.Delivered, "2026-12-01T08:10:00Z", "Zurich, Switzerland"),
        ).copy(archivedAt = "2026-12-02T12:00:00Z")
        val parcels = listOf(
            international,
            shipment(Triple(TrackingStage.Accepted, "2026-11-29T12:00:00Z", "CH"), Triple(TrackingStage.Delivered, "2026-12-01T09:00:00Z", "CH")),
            shipment(Triple(TrackingStage.Delivered, "2026-11-30T23:30:00Z", null)),
        )
        val stats = PassportStatistics(parcels, timeZone = ZoneId.of("Europe/Zurich"))
        assertEquals(1, stats.crossBorderCount)
        assertEquals(1, stats.domesticDeliveryCount)
        assertEquals(1, stats.longWaitDeliveryCount)
        assertEquals(1, stats.pickupDeliveryCount)
        assertEquals(3, stats.decemberDeliveryCount)
        assertEquals(3, stats.maxDeliveriesInOneDay)
        val utc = PassportStatistics(parcels, timeZone = ZoneOffset.UTC)
        assertEquals(2, utc.decemberDeliveryCount)
        assertEquals(2, utc.maxDeliveriesInOneDay)
    }

    @Test
    fun passportNewStampsRejectUnprovenJourneys() {
        fun shipment(vararg scans: Triple<TrackingStage, String, String?>): Parcel {
            val id = UUID.randomUUID()
            return makeParcel(id, events = scans.map { (stage, date, location) -> event(id, stage, date).copy(location = location) })
        }
        val stats = PassportStatistics(
            listOf(
                shipment(
                    Triple(TrackingStage.Registered, "2026-11-01T00:00:00Z", "DE"), Triple(TrackingStage.Accepted, "2026-11-02T00:00:00Z", null),
                    Triple(TrackingStage.Delivered, "2026-11-03T00:00:00Z", "CH"),
                ),
                shipment(Triple(TrackingStage.Accepted, "2026-11-01T00:00:00Z", "Wilmington, DE"), Triple(TrackingStage.Delivered, "2026-11-03T00:00:00Z", "Geneva, GE")),
                shipment(
                    Triple(TrackingStage.Accepted, "2026-11-01T00:00:00Z", "DE"), Triple(TrackingStage.ReadyForPickup, "2026-11-01T00:00:00Z", "CH"),
                    Triple(TrackingStage.Delivered, "2026-11-01T00:00:00Z", "CH"),
                ),
                shipment(Triple(TrackingStage.Accepted, "2026-11-01T00:00:00Z", "DE"), Triple(TrackingStage.ReadyForPickup, "2026-12-02T00:00:00Z", "CH")),
                shipment(
                    Triple(TrackingStage.Accepted, "2026-11-01T00:00:00Z", "DE"), Triple(TrackingStage.Delivered, "2026-12-02T00:00:00Z", "CH"),
                    Triple(TrackingStage.Returned, "2026-12-03T00:00:00Z", null),
                ),
                // It waited at a pickup point, then went out to the door.
                shipment(
                    Triple(TrackingStage.Accepted, "2026-11-01T00:00:00Z", null), Triple(TrackingStage.ReadyForPickup, "2026-11-02T00:00:00Z", null),
                    Triple(TrackingStage.OutForDelivery, "2026-11-04T08:00:00Z", null), Triple(TrackingStage.Delivered, "2026-11-04T12:00:00Z", null),
                ),
                shipment(Triple(TrackingStage.Accepted, "invalid", "DE"), Triple(TrackingStage.Delivered, "2026-12-02T00:00:00Z", "CH")),
            ),
            timeZone = ZoneOffset.UTC,
        )
        assertEquals(0, stats.crossBorderCount)
        assertEquals(0, stats.domesticDeliveryCount)
        assertEquals(0, stats.longWaitDeliveryCount)
        assertEquals(0, stats.pickupDeliveryCount)
        assertEquals(0, stats.decemberDeliveryCount)
    }

    /** A border is crossed when a scan's country differs from one scanned at an earlier moment, not the same one. */
    @Test
    fun passportCrossesABorderOnlyFromAnEarlierMoment() {
        fun shipment(vararg scans: Triple<TrackingStage, String, String?>): Parcel {
            val id = UUID.randomUUID()
            return makeParcel(id, events = scans.map { (stage, date, location) -> event(id, stage, date).copy(location = location) })
        }
        val start = Instant.parse("2026-11-01T00:00:00Z")
        val long = (0 until 400).map { Triple(TrackingStage.InTransit, start.plusSeconds(60L * it).toString(), "DE") }
        val domestic = shipment(*(long + Triple(TrackingStage.Delivered, "2026-11-02T00:00:00Z", "DE")).toTypedArray())
        // Two countries at the first moment, then one of them: the other was seen earlier.
        val sameMomentThenLater = shipment(
            Triple(TrackingStage.Accepted, "2026-11-01T00:00:00Z", "DE"), Triple(TrackingStage.InTransit, "2026-11-01T00:00:00Z", "CH"),
            Triple(TrackingStage.Delivered, "2026-11-02T00:00:00Z", "CH"),
        )
        // The other country comes after a long run in one, at the same moment as the run's last scan.
        val lateCrossing = shipment(
            *(long + Triple(TrackingStage.InTransit, long.last().second, "AT") + Triple(TrackingStage.Delivered, "2026-11-02T00:00:00Z", "AT"))
                .toTypedArray(),
        )
        assertEquals(0, PassportStatistics(listOf(domestic), timeZone = ZoneOffset.UTC).crossBorderCount)
        assertEquals(1, PassportStatistics(listOf(sameMomentThenLater), timeZone = ZoneOffset.UTC).crossBorderCount)
        assertEquals(1, PassportStatistics(listOf(lateCrossing), timeZone = ZoneOffset.UTC).crossBorderCount)
        assertEquals(2, PassportStatistics(listOf(domestic, sameMomentThenLater, lateCrossing), timeZone = ZoneOffset.UTC).crossBorderCount)
    }

    @Test
    fun passportCountsAStateCodeOnlyInTheCountryTheScanWasPlacedIn() {
        class Scan(val stage: TrackingStage, val date: String, val location: String?, val placed: String?)
        fun shipment(vararg scans: Scan): Parcel {
            val id = UUID.randomUUID()
            return makeParcel(
                id,
                events = scans.map { scan ->
                    event(id, scan.stage, scan.date).copy(
                        location = scan.location,
                        place = scan.placed?.let { EventPlace(latitude = 0.0, longitude = 0.0, precision = EventPlacePrecision.Country, country = it, name = it) },
                    )
                },
            )
        }
        val stats = PassportStatistics(
            listOf(
                shipment(Scan(TrackingStage.Accepted, "2026-08-04T10:00:00Z", "Haiger, DE", "DE"), Scan(TrackingStage.Delivered, "2026-08-05T10:00:00Z", "Koblenz, DE", "DE")),
                shipment(Scan(TrackingStage.Accepted, "2026-08-04T10:00:00Z", "Toronto, CA", "CA"), Scan(TrackingStage.Delivered, "2026-08-06T10:00:00Z", null, null)),
                // Delaware and California, placed in the United States, and a code nobody placed: none of them a country.
                shipment(Scan(TrackingStage.Accepted, "2026-08-04T10:00:00Z", "Wilmington, DE", "US"), Scan(TrackingStage.Delivered, "2026-08-06T10:00:00Z", "Los Angeles, CA", "US")),
                shipment(Scan(TrackingStage.Accepted, "2026-08-04T10:00:00Z", "Hannover, DE", null), Scan(TrackingStage.Delivered, "2026-08-06T10:00:00Z", null, null)),
            ),
        )
        assertEquals(setOf("CA", "DE"), stats.originCountries.map { it.code }.toSet())
        assertEquals(listOf(1, 1), stats.originCountries.map { it.count })
        // Delaware stays in the United States it was placed in, so that parcel never left it.
        assertEquals(2, stats.domesticDeliveryCount)
        assertEquals(0, stats.crossBorderCount)
    }

    @Test
    fun passportWaitingStampRequiresMoreThanThirtyDays() {
        val id = UUID.randomUUID()
        val start = event(id, TrackingStage.Accepted, "2026-11-01T00:00:00Z")
        val exact = makeParcel(id, events = listOf(start, event(id, TrackingStage.Delivered, "2026-12-01T00:00:00Z")))
        val longer = makeParcel(id, events = listOf(start, event(id, TrackingStage.Delivered, "2026-12-01T00:00:00.001Z")))
        assertEquals(0, PassportStatistics(listOf(exact)).longWaitDeliveryCount)
        assertEquals(1, PassportStatistics(listOf(longer)).longWaitDeliveryCount)
    }

    @Test
    fun emptyPassportHasNoInventedRecordsOrCountries() {
        val statistics = PassportStatistics(emptyList())
        assertEquals(0, statistics.trackedCount)
        assertEquals(0, statistics.deliveredCount)
        assertEquals(0, statistics.activeCount)
        assertEquals(0, statistics.durationSampleCount)
        assertNull(statistics.averageDeliveryDuration)
        assertNull(statistics.fastestDelivery)
        assertTrue(statistics.originCountries.isEmpty())
        assertEquals(0, statistics.unknownOriginCount)
        assertEquals(1, statistics.nextMilestoneCount)
        assertEquals(0.0, statistics.milestoneProgress, 0.0)
    }

    @Test
    fun passportUsesCarrierJourneyTimesAndIncludesArchivedDeliveries() {
        val firstId = UUID.randomUUID()
        val first = makeParcel(
            firstId,
            events = listOf(
                event(firstId, TrackingStage.Registered, "2026-08-01T10:00:00Z"),
                event(firstId, TrackingStage.Accepted, "2026-08-06T10:00:00Z"),
                event(firstId, TrackingStage.Delivered, "2026-08-08T10:00:00Z"),
            ),
        ).copy(archivedAt = "2026-08-09T10:00:00Z")
        val secondId = UUID.randomUUID()
        val second = makeParcel(
            secondId,
            events = listOf(
                event(secondId, TrackingStage.InTransit, "2026-08-07T10:00:00Z"),
                event(secondId, TrackingStage.Delivered, "2026-08-08T10:00:00Z"),
                event(secondId, TrackingStage.Pending, "2026-08-09T10:00:00Z"),
            ),
        )
            // A parcel added after delivery still has a valid carrier journey.
            .copy(createdAt = "2026-08-10T10:00:00Z")
        val returnedId = UUID.randomUUID()
        val returned = makeParcel(
            returnedId,
            events = listOf(
                event(returnedId, TrackingStage.Accepted, "2026-08-05T10:00:00Z"),
                event(returnedId, TrackingStage.Delivered, "2026-08-06T10:00:00Z"),
                event(returnedId, TrackingStage.Returned, "2026-08-08T10:00:00Z"),
            ),
        )
        val statistics = PassportStatistics(listOf(first, second, returned, makeParcel()))
        assertEquals(4, statistics.trackedCount)
        assertEquals(2, statistics.deliveredCount)
        assertEquals(1, statistics.activeCount)
        assertEquals(2, statistics.durationSampleCount)
        assertEquals(36.0 * 3_600, statistics.averageDeliveryDuration!!, 0.001)
        assertEquals(secondId, statistics.fastestDelivery?.parcelId)
        assertEquals(24.0 * 3_600, statistics.fastestDelivery!!.duration, 0.0)
        assertEquals(DateParser.date("2026-08-08T10:00:00Z"), statistics.fastestDelivery?.deliveredAt)
    }

    @Test
    fun passportOrdersActualInstantsAcrossTimeZones() {
        val id = UUID.randomUUID()
        val parcel = makeParcel(
            id,
            events = listOf(
                // Lexical order incorrectly puts the accepted scan last.
                event(id, TrackingStage.Accepted, "2026-08-08T12:00:00+03:00"),
                event(id, TrackingStage.Delivered, "2026-08-08T11:00:00Z"),
            ),
        )
        val statistics = PassportStatistics(listOf(parcel))
        assertEquals(1, statistics.deliveredCount)
        assertEquals(0, statistics.activeCount)
        assertEquals(2.0 * 3_600, statistics.averageDeliveryDuration!!, 0.001)
    }

    @Test
    fun passportDoesNotInventDurationsFromPartialOrInvalidHistories() {
        val histories = listOf(
            listOf(TrackingStage.Delivered to "2026-08-08T10:00:00Z"),
            listOf(TrackingStage.Registered to "2026-08-07T10:00:00Z", TrackingStage.Delivered to "2026-08-08T10:00:00Z"),
            listOf(TrackingStage.OutForDelivery to "2026-08-08T09:00:00Z", TrackingStage.Delivered to "2026-08-08T10:00:00Z"),
            listOf(TrackingStage.Accepted to "invalid", TrackingStage.Delivered to "2026-08-08T10:00:00Z"),
            listOf(TrackingStage.Accepted to "2026-08-08T10:00:00Z", TrackingStage.Delivered to "invalid"),
            listOf(TrackingStage.Accepted to "2026-08-09T10:00:00Z", TrackingStage.Delivered to "2026-08-08T10:00:00Z"),
            listOf(TrackingStage.Accepted to "2026-08-08T10:00:00Z", TrackingStage.Delivered to "2026-08-08T10:00:00Z"),
        )
        for (history in histories) {
            val id = UUID.randomUUID()
            val parcel = makeParcel(id, events = history.map { event(id, it.first, it.second) })
            val statistics = PassportStatistics(listOf(parcel))
            assertEquals("Unexpected duration for $history", 0, statistics.durationSampleCount)
            assertNull(statistics.averageDeliveryDuration)
            assertNull(statistics.fastestDelivery)
        }
    }

    @Test
    fun passportCountryRanksRequireExplicitFirstPhysicalScanCountry() {
        fun originParcel(location: String?): Parcel {
            val id = UUID.randomUUID()
            val scan = event(id, TrackingStage.Accepted, "2026-08-06T10:00:00Z").copy(location = location)
            // Neither the international identifier nor UPS's headquarters is evidence.
            return makeParcel(id, trackingNumber = "RR123456785US", events = listOf(scan))
        }
        val statistics = PassportStatistics(
            listOf(
                originParcel("Milano, IT"), originParcel("Roma, Italy"),
                originParcel("Berlin (Germany)"), originParcel("Paris, France"),
                originParcel("Buchs AG"), originParcel(null), originParcel("Europe"),
            ),
        )
        assertEquals(listOf("IT", "DE", "FR"), statistics.originCountries.map { it.code })
        assertEquals(listOf(2, 1, 1), statistics.originCountries.map { it.count })
        assertEquals("🇮🇹", statistics.originCountries.firstOrNull()?.flag)
        assertEquals(4, statistics.knownOriginCount)
        assertEquals(3, statistics.unknownOriginCount)
    }

    @Test
    fun passportNeverPromotesLaterDestinationScanToOrigin() {
        val id = UUID.randomUUID()
        val registered = event(id, TrackingStage.Registered, "2026-08-05T10:00:00Z").copy(location = "London, GB")
        val accepted = event(id, TrackingStage.Accepted, "2026-08-06T10:00:00Z")
        val transit = event(id, TrackingStage.InTransit, "2026-08-07T10:00:00Z").copy(location = "Zürich, CH")
        val unknown = PassportStatistics(listOf(makeParcel(id, events = listOf(registered, accepted, transit))))
        assertTrue(unknown.originCountries.isEmpty())
        assertEquals(1, unknown.unknownOriginCount)

        // Registration's location is ignored; the first physical scan supplies evidence.
        val locatedAccepted = accepted.copy(location = "Paris, Frankreich")
        val known = PassportStatistics(listOf(makeParcel(id, events = listOf(registered, locatedAccepted, transit))))
        assertEquals(listOf("FR"), known.originCountries.map { it.code })

        val customs = event(id, TrackingStage.Customs, "2026-08-06T10:00:00Z").copy(location = "Basel, CH")
        assertTrue(PassportStatistics(listOf(makeParcel(id, events = listOf(customs, transit)))).originCountries.isEmpty())
    }

    @Test
    fun passportDoesNotMistakeStateOrCantonCodesForCountries() {
        for (location in listOf("Los Angeles, CA", "Bern, BE", "Dover, DE", "Fribourg (FR)", "St. John's, NL")) {
            val id = UUID.randomUUID()
            val scan = event(id, TrackingStage.Accepted, "2026-08-06T10:00:00Z").copy(location = location)
            val statistics = PassportStatistics(listOf(makeParcel(id, events = listOf(scan))))
            assertTrue("Ambiguous address: $location", statistics.originCountries.isEmpty())
        }
        for ((location, code) in listOf("Toronto, Canada" to "CA", "Brussels, Belgium" to "BE", "DE" to "DE")) {
            val id = UUID.randomUUID()
            val scan = event(id, TrackingStage.Accepted, "2026-08-06T10:00:00Z").copy(location = location)
            val statistics = PassportStatistics(listOf(makeParcel(id, events = listOf(scan))))
            assertEquals(code, statistics.originCountries.firstOrNull()?.code)
        }
    }

    @Test
    fun passportTiesAndMilestonesAreStableWhenParcelOrderChanges() {
        val parcels = (1..5).map { index ->
            val id = UUID.fromString("00000000-0000-0000-0000-%012d".format(Locale.ROOT, index))
            makeParcel(
                id,
                events = listOf(
                    event(id, TrackingStage.Accepted, "2026-08-06T10:00:00Z"),
                    event(id, TrackingStage.Delivered, "2026-08-07T10:00:00Z"),
                ),
            )
        }
        val forward = PassportStatistics(parcels)
        val reverse = PassportStatistics(parcels.reversed())
        assertEquals(forward.fastestDelivery, reverse.fastestDelivery)
        assertEquals(parcels.firstOrNull()?.id, forward.fastestDelivery?.parcelId)
        assertEquals(10, forward.nextMilestoneCount)
        assertEquals(0.5, forward.milestoneProgress, 0.0)
    }

    @Test
    fun sharedFriendsFixtureDecodesIncludingHiddenStatistics() {
        val snapshot = ApiJson.decodeFromString(FriendsSnapshot.serializer(), SharedResources.text("FriendsDemo.json"))
        assertEquals(3, snapshot.friends.size)
        assertEquals(
            listOf(FriendStamp.First, FriendStamp.Ten, FriendStamp.Connected, FriendStamp.Express),
            snapshot.friends.first().stats?.stamps,
        )
        assertNull(snapshot.friends.last().stats)
        assertNull(snapshot.friends.last().arrivedThisWeek)
        assertEquals(false, snapshot.profile?.shareArrival)
    }

    @Test
    fun nextDeliveryKeepsIssuesSeparateAndPrioritizesPickup() {
        val now = DateParser.date("2026-09-09T12:00:00Z")!!
        fun shipment(stage: TrackingStage): Parcel {
            val id = UUID.randomUUID()
            return makeParcel(id, events = listOf(event(id, stage, "2026-09-09T08:00:00Z")))
        }
        val customs = shipment(TrackingStage.Customs)
        val failed = shipment(TrackingStage.FailedAttempt)
        val delivery = shipment(TrackingStage.OutForDelivery).copy(syncStatus = SyncStatus.Error)
        val pickup = shipment(TrackingStage.ReadyForPickup)
        assertEquals(delivery.id, ParcelOrganizer.nextDelivery(listOf(customs, failed, delivery), now)?.id)
        assertEquals(pickup.id, ParcelOrganizer.nextDelivery(listOf(customs, delivery, pickup), now)?.id)
        assertNull(ParcelOrganizer.nextDelivery(listOf(customs, failed), now))
        assertNull(ParcelOrganizer.nextDelivery(listOf(shipment(TrackingStage.Delivered), shipment(TrackingStage.Returned)), now))
        val archived = delivery.copy(archivedAt = "2026-09-09T10:00:00Z")
        assertNull(ParcelOrganizer.nextDelivery(listOf(archived), now))
    }

    @Test
    fun nextDeliveryPrefersAParcelWhoseRouteCanBeDrawnOnTheSameDay() {
        val now = DateParser.date("2026-09-09T12:00:00Z")!!
        val zurich = EventPlace(latitude = 47.37, longitude = 8.54, precision = EventPlacePrecision.City, country = "CH", name = "Zürich")
        fun shipment(stage: TrackingStage, at: String, place: EventPlace? = null, expected: String? = null): Parcel {
            val id = UUID.randomUUID()
            return makeParcel(
                id,
                events = listOf(
                    TrackingEvent(
                        id = UUID.randomUUID(), packageId = id, stage = stage, description = "Update", location = null,
                        occurredAt = at, place = place,
                    ),
                ),
            ).copy(expectedDelivery = expected)
        }
        // Without a date on either, the newer update used to win; the map now decides first.
        val newer = shipment(TrackingStage.InTransit, at = "2026-09-09T09:00:00Z")
        val placed = shipment(TrackingStage.InTransit, at = "2026-09-09T07:00:00Z", place = zurich)
        assertEquals(placed.id, ParcelOrganizer.nextDelivery(listOf(newer, placed), now)?.id)
        val datedNewer = shipment(TrackingStage.InTransit, at = "2026-09-09T09:00:00Z", expected = "2026-09-10")
        val datedPlaced = shipment(TrackingStage.InTransit, at = "2026-09-09T07:00:00Z", place = zurich, expected = "2026-09-10")
        assertEquals(datedPlaced.id, ParcelOrganizer.nextDelivery(listOf(datedNewer, datedPlaced), now)?.id)
        // An earlier day or a more urgent stage still comes first.
        val sooner = shipment(TrackingStage.InTransit, at = "2026-09-09T06:00:00Z", expected = "2026-09-09")
        assertEquals(sooner.id, ParcelOrganizer.nextDelivery(listOf(sooner, datedPlaced), now)?.id)
        val pickup = shipment(TrackingStage.ReadyForPickup, at = "2026-09-09T06:00:00Z")
        assertEquals(pickup.id, ParcelOrganizer.nextDelivery(listOf(pickup, placed), now)?.id)
    }

    @Test
    fun stampNamesTheFirstPlacedCountryAndIsDatedOnlyOnceDelivered() {
        fun scan(day: Int, stage: TrackingStage, place: EventPlace?): TrackingEvent = TrackingEvent(
            id = UUID.randomUUID(), packageId = UUID.randomUUID(), stage = stage, description = "Update", location = null,
            occurredAt = "2026-09-${day}T12:00:00Z", place = place,
        )
        val kyoto = EventPlace(latitude = 35.01, longitude = 135.77, precision = EventPlacePrecision.City, country = "JP", name = "Kyoto")
        val zurich = EventPlace(latitude = 47.37, longitude = 8.54, precision = EventPlacePrecision.City, country = "CH", name = "Zürich")
        // Scans arrive in no particular order; the origin is the earliest one with a place.
        val scans = listOf(scan(20, TrackingStage.OutForDelivery, zurich), scan(10, TrackingStage.Registered, null), scan(11, TrackingStage.Accepted, kyoto))
        val travelling = makeParcel(events = scans)
        assertEquals("JP", travelling.stampOrigin)
        assertNull(travelling.stampDeliveryDate)

        val arrived = makeParcel(events = scans + scan(21, TrackingStage.Delivered, zurich))
        assertEquals("JP", arrived.stampOrigin)
        assertEquals("21.09", arrived.stampDeliveryDate)

        val unplaced = makeParcel(events = listOf(scan(10, TrackingStage.Registered, null)))
        assertNull(unplaced.stampOrigin)
    }

    @Test
    fun justDeliveredAreTheParcelsShownOnTheirWayThatHaveArrived() {
        val (tea, lamp, book) = List(3) { UUID.randomUUID() }
        val shown = listOf(
            makeParcel(tea, events = listOf(event(tea, TrackingStage.OutForDelivery, "2026-09-02T08:00:00Z"))),
            makeParcel(lamp, events = listOf(event(lamp, TrackingStage.InTransit, "2026-09-02T08:00:00Z"))),
            makeParcel(book, events = listOf(event(book, TrackingStage.Delivered, "2026-09-01T08:00:00Z"))),
        )
        val now = shown.toMutableList()
        now[0] = now[0].copy(trackingEvents = now[0].trackingEvents + event(tea, TrackingStage.Delivered, "2026-09-03T08:00:00Z"))
        now[1] = now[1].copy(trackingEvents = now[1].trackingEvents + event(lamp, TrackingStage.OutForDelivery, "2026-09-03T08:00:00Z"))
        // The parcel comes back as the list showed it: that is the place it keeps.
        assertEquals(listOf(shown[0]), ParcelOrganizer.justDelivered(shown, now))
        // One archived in the meantime, or gone, has no card to move.
        now[0] = now[0].copy(archivedAt = "2026-09-03T09:00:00Z")
        assertTrue(ParcelOrganizer.justDelivered(shown, now).isEmpty())
        assertTrue(ParcelOrganizer.justDelivered(shown, emptyList()).isEmpty())
    }

    @Test
    fun latestEventFollowsAChangedHistory() {
        val now = DateParser.date("2026-09-09T12:00:00Z")!!
        var parcel = DemoRepository.seed(now).first { it.label == "New trainers 👟" }
        val before = parcel.currentStage
        assertEquals(TrackingStage.ReadyForPickup, before)
        parcel = parcel.copy(
            trackingEvents = parcel.trackingEvents + TrackingEvent(
                id = UUID.randomUUID(), packageId = parcel.id, stage = TrackingStage.Delivered,
                description = "Delivered", occurredAt = DateParser.isoString(now),
            ),
        )
        assertEquals(TrackingStage.Delivered, parcel.currentStage)
        parcel = parcel.copy(trackingEvents = parcel.trackingEvents.dropLast(1))
        assertEquals(before, parcel.currentStage)
    }

    /** SessionIsolationTests' parcel, for the two of its tests that need only the parcel logic. */
    private fun sessionParcel(): Parcel = Parcel(
        id = UUID.randomUUID(), trackingNumber = "12345678", label = "Private account A parcel", carrier = CarrierId.Unknown,
        createdAt = "2026-09-08T00:00:00Z", syncStatus = SyncStatus.Ok, notificationsMuted = false,
    )

    @Test
    fun equalTimeEventsPreferDeliveryProgressRegardlessOfUUIDOrTimeZone() {
        var value = sessionParcel()
        value = value.copy(
            trackingEvents = listOf(
                TrackingEvent(
                    id = UUID.fromString("ffffffff-ffff-4fff-8fff-ffffffffffff"), packageId = value.id, stage = TrackingStage.InTransit,
                    description = "Transit", occurredAt = "2026-09-08T12:00:00+02:00",
                ),
                TrackingEvent(
                    id = UUID.fromString("00000000-0000-4000-8000-000000000001"), packageId = value.id, stage = TrackingStage.Delivered,
                    description = "Delivered", occurredAt = "2026-09-08T10:00:00Z",
                ),
            ),
        )
        assertEquals(TrackingStage.Delivered, value.currentStage)
    }

    @Test
    fun refreshReportsNewTrackingOnlyWhenTheTimelineStatusOrADateChanged() {
        val checked = sessionParcel()
        val rechecked = checked.copy(lastSyncedAt = "2026-09-25T10:05:00Z", syncStatus = SyncStatus.Ok)
        assertFalse(Parcel.trackingChanged(from = listOf(checked), to = listOf(rechecked)))

        val status = checked.copy(lastStatusText = "Sorted at the depot")
        assertTrue(Parcel.trackingChanged(from = listOf(checked), to = listOf(status)))
        val delivery = checked.copy(expectedDelivery = "2026-09-27")
        assertTrue(Parcel.trackingChanged(from = listOf(checked), to = listOf(delivery)))
        val scanned = checked.copy(
            trackingEvents = checked.trackingEvents + TrackingEvent(
                id = UUID.randomUUID(), packageId = checked.id, stage = TrackingStage.InTransit,
                description = "Sorted at the depot", occurredAt = "2026-09-25T10:00:00Z",
            ),
        )
        assertTrue(Parcel.trackingChanged(from = listOf(checked), to = listOf(scanned)))

        // A last day to collect or a return can come with no new scan; neither ending is news.
        val collect = checked.copy(pickupDeadline = "2026-09-29")
        assertTrue(Parcel.trackingChanged(from = listOf(checked), to = listOf(collect)))
        assertTrue(Parcel.trackingChanged(from = listOf(collect), to = listOf(checked.copy(pickupDeadline = "2026-09-30"))))
        assertFalse(Parcel.trackingChanged(from = listOf(collect), to = listOf(checked)))
        val returning = checked.copy(returnScan = UUID.randomUUID())
        assertTrue(Parcel.trackingChanged(from = listOf(checked), to = listOf(returning)))
        assertFalse(Parcel.trackingChanged(from = listOf(returning), to = listOf(checked)))

        // A delivery partner's parcel continues the one it replaced.
        val handoff = checked.copy(id = UUID.randomUUID(), carrierData = CarrierData(originalPackageId = checked.id))
        assertFalse(Parcel.trackingChanged(from = listOf(checked), to = listOf(handoff)))
    }
}
