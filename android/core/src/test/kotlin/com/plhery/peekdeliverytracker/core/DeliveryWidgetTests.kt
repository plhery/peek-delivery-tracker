package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.ParcelLogicTestFixtures.widgetParcel
import com.plhery.peekdeliverytracker.core.api.CarrierData
import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.EventPlace
import com.plhery.peekdeliverytracker.core.api.EventPlacePrecision
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.TrackingEvent
import com.plhery.peekdeliverytracker.core.api.TrackingStage
import java.io.File
import java.nio.file.Files
import java.time.Instant
import java.time.LocalDate
import java.time.LocalDateTime
import java.time.ZoneId
import java.util.Locale
import java.util.TimeZone
import java.util.UUID
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.test.runCurrent
import kotlinx.coroutines.test.runTest
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/** ParcelListWidget.swift's provider and DeliveryWidgetPictures.swift's naming, and the store drawing the cards (ParcelRouteTests). */
@OptIn(ExperimentalCoroutinesApi::class)
class DeliveryWidgetTests {
    private val now = Instant.parse("2026-10-28T12:00:00Z")

    private fun card(name: String) = DeliveryWidgetCard(
        surface = listOf("#e6deef", "#292235"), ink = listOf("#23093f", "#c1add7"), status = "In transit", pictures = name, scale = 2.0,
    )

    /** The timeline reads the store again 20 minutes on, or where a parcel's day changes (WidgetDayRolloverTest). */
    @Test
    fun widgetTimelineComesBackTwentyMinutesOn() {
        assertEquals(now.plusSeconds(1_200), DeliveryWidgetTimeline.next(now))
        assertEquals(now.plusSeconds(1_200), DeliveryWidgetTimeline.next(now, listOf(widgetParcel(label = "Parcel", outForDelivery = false))))
    }

    /** The parcel opens on the deliveries through the app's routing, as the iPhone widget's links do. */
    @Test
    fun widgetParcelOpensThroughTheAppsRouting() {
        val parcel = widgetParcel(label = "Parcel", outForDelivery = false)
        assertEquals("peekdeliverytracker://parcel/${parcel.id.toString().uppercase()}", parcel.deepLink)
        assertEquals(NativeRoute.Parcel(parcel.id), NativeRoute(parcel.deepLink))
        assertEquals(NativeRoute.Parcel(parcel.id), NativeRoute(parcel.widgetLink))
        assertEquals("parcel", WidgetCounting.spot(parcel.widgetLink))
    }

    /** `testTheWidgetsCardsAreDrawnOnceForTheWidgetToRead`, its naming half: the drawings wait for :app. */
    @Test
    fun widgetCardsAreNamedAfterWhatTheyShow() {
        val folder = Files.createTempDirectory("widget-cards").toFile()
        try {
            val localizer = Localizer(AppLanguage.En)
            val parcels = DemoRepository(MemoryDefaults(), language = { AppLanguage.En }).list()
            val placed = parcels.first { it.label.startsWith("Moon lamp") }
            val unplaced = parcels.first { parcel -> parcel.trackingEvents.all { it.place == null } }

            val card = DeliveryWidgetPictures.card(placed, localizer, scale = 2.0)
            assertEquals(card, DeliveryWidgetPictures.card(placed, localizer, scale = 2.0))
            assertEquals("In transit", card.status)
            assertTrue(card.pictures.startsWith(placed.id.toString().lowercase() + "-"))
            assertNotEquals(card.pictures, DeliveryWidgetPictures.card(placed, localizer, scale = 3.0).pictures)
            assertNotEquals(card.pictures, DeliveryWidgetPictures.card(placed, Localizer(AppLanguage.Fr), scale = 2.0).pictures)
            // Handed over, a parcel keeps the colours of the carrier it came with, as its card in the list does.
            val origin = if (placed.carrier == CarrierId.Dhl) CarrierId.GlsDe else CarrierId.Dhl
            val handedOver = placed.copy(carrierData = CarrierData(originalCarrier = origin, originalTrackingNumber = "ORIGIN1234"))
            val listed = CarrierVisualIdentity.of(handedOver.displayedCarrier, language = AppLanguage.En).colors
            assertEquals(listed.subList(0, 2), DeliveryWidgetPictures.card(handedOver, localizer, 2.0).surface)
            assertEquals(listed.subList(2, 4), DeliveryWidgetPictures.card(handedOver, localizer, 2.0).ink)
            assertNotEquals(listed, CarrierVisualIdentity.of(placed.carrier, language = AppLanguage.En).colors)

            // The mark is drawn last: a card is drawn once both of its marks are there.
            assertFalse(DeliveryWidgetPictures.isDrawn(card, folder))
            draw(card, folder, mark = false)
            assertFalse(DeliveryWidgetPictures.isDrawn(card, folder))
            draw(card, folder)
            assertTrue(DeliveryWidgetPictures.isDrawn(card, folder))
            val plain = DeliveryWidgetPictures.card(unplaced, localizer, 2.0)
            draw(plain, folder)

            // A new scan names new pictures; the old ones go with the next publication.
            val moved = placed.copy(
                trackingEvents = placed.trackingEvents + TrackingEvent(
                    id = UUID.randomUUID(), packageId = placed.id, stage = TrackingStage.InTransit, description = "Arrived",
                    location = null, occurredAt = "2026-10-27T08:00:00Z",
                    place = EventPlace(latitude = 49.2, longitude = 9.6, precision = EventPlacePrecision.City, country = "DE", name = "Öhringen"),
                ),
            )
            val next = DeliveryWidgetPictures.card(moved, localizer, 2.0)
            assertNotEquals(card.pictures, next.pictures)
            assertFalse(DeliveryWidgetPictures.isDrawn(next, folder))
            DeliveryWidgetPictures.sweep(keeping = listOf(plain), folder)
            assertFalse(DeliveryWidgetPictures.isDrawn(card, folder))
            assertTrue(DeliveryWidgetPictures.isDrawn(plain, folder))
            assertEquals(2 + DeliveryWidgetPicture.routes.size * 2, folder.listFiles().orEmpty().size)
            DeliveryWidgetPictures.sweep(keeping = emptyList(), folder)
            assertEquals(0, folder.listFiles().orEmpty().size)
        } finally {
            folder.deleteRecursively()
        }
    }

    /**
     * `testTheWidgetsCardsAreDrawnOnceForTheWidgetToRead`, its last mile: a widget's map is too short for the chip
     * pointing to where the parcel came from, which would cover the parcel's dot. In each frame the demo's parcel out for
     * delivery shows no chip, only its town's name, and Pip.
     */
    @Test
    fun aWidgetsLastMileHasNoChipOnlyItsTownAndPip() {
        val parcels = DemoRepository(MemoryDefaults(), language = { AppLanguage.En }).list()
        val chocolate = parcels.first { it.currentStage == TrackingStage.OutForDelivery }
        val world = ParcelRouteTests.atlas
        val lastMile = ParcelRoute(chocolate, world, AppLanguage.En)
        for (shape in DeliveryWidgetPicture.routes) {
            val frame = DeliveryWidgetPictures.frame(shape)
            val mode = lastMile.defaultMode(chocolate.currentStage)
            val draw = { camera: GlobeCamera ->
                MapOverlay(
                    route = lastMile, camera = camera, size = frame.size, insets = frame.insets, labels = MapLabels.Ends, mode = mode,
                    context = false, atlas = world, locale = Locale.forLanguageTag("en"), countryName = { it },
                    pip = PipRequest(PipMood.Eager, ceiling = frame.ceiling, floor = frame.floor), measurer = RecordedTextMeasurer.recorded,
                )
            }
            val overlay = draw(GlobeCamera.framing(lastMile, mode, frame.size, frame.insets, shown = { camera, _ -> draw(camera).shown }, pip = true))
            assertEquals("$shape", emptyList<String>(), overlay.pointers.map { it.name })
            assertEquals("$shape", listOf("Zürich"), overlay.labels.map { it.text })
            assertNotNull("$shape", overlay.pip)
        }
    }

    /** The frames iOS draws a route in for each size of widget, no bigger than the smallest widget it goes in. */
    @Test
    fun widgetRoutesAreDrawnForEachSizeOfWidget() {
        assertEquals(Size(170.0, 104.0), DeliveryWidgetPictures.frame(DeliveryWidgetPicture.Small).size)
        assertEquals(Size(162.0, 76.0), DeliveryWidgetPictures.frame(DeliveryWidgetPicture.Half).size)
        assertEquals(Size(364.0, 104.0), DeliveryWidgetPictures.frame(DeliveryWidgetPicture.Wide).size)
        for (shape in DeliveryWidgetPicture.routes) {
            val frame = DeliveryWidgetPictures.frame(shape)
            assertTrue("$shape", frame.ceiling < frame.floor && frame.floor <= frame.size.height)
            assertTrue("$shape", frame.fade.start < frame.ceiling + 8 && frame.fade.endInclusive <= frame.insets.top + 4)
            // A line from far away ends under the card's mark: its margin, then the mark's height.
            assertTrue("$shape", frame.fade.start >= if (shape == DeliveryWidgetPicture.Half) 10.0 + 13.0 else 16.0 + 15.0)
        }
        val card = card("named")
        assertEquals("named-half-dark.png", DeliveryWidgetPicture.Half.file(card, dark = true, File("x")).name)
        assertEquals("named-mark-light.png", DeliveryWidgetPicture.Mark.file(card, dark = false, File("x")).name)
    }

    /**
     * `testTheWidgetGalleryShowsTheDemosNextDeliveries`: the gallery's sample is the demo's next deliveries, with the words
     * the app publishes for them in each language. The iPhone's tests redraw it (PEEK_WIDGET_SAMPLE) when they change.
     * Read at midday: in the two hours after midnight, the demo's courier, out since two hours before, set out the day
     * before, a round that is over.
     */
    @Test
    fun theWidgetGalleryShowsTheDemosNextDeliveries() {
        val savedClock = AppClock.source
        val midday = LocalDate.now().atTime(12, 0).atZone(ZoneId.systemDefault()).toInstant()
        AppClock.source = { midday }
        try {
            galleryShowsTheDemosNextDeliveries()
        } finally {
            AppClock.source = savedClock
        }
    }

    private fun galleryShowsTheDemosNextDeliveries() {
        val bytes = requireNotNull(javaClass.getResourceAsStream("/peek/${DeliveryWidgetSample.folderName}/${DeliveryWidgetSample.snapshotsFile}"))
            .use { it.readBytes() }
        fun words(parcels: List<DeliveryWidgetParcel>?) = parcels?.map {
            listOf(it.label, it.carrier, it.trackingNumber, it.detail, "${it.isOutForDelivery}", it.card?.status ?: "",
                it.card?.surface?.joinToString(" ") ?: "", it.card?.ink?.joinToString(" ") ?: "")
        }
        for (language in AppLanguage.entries) {
            val localizer = Localizer(language)
            val parcels = DemoRepository(MemoryDefaults(), language = { language }).list()
            val shown = ParcelStore.widgetDeliveries(parcels, localizer).take(2)
            val published = shown.map { item ->
                item.copy(
                    // FedEx by its Chinese name, also with a bundled catalog that does not have it yet.
                    carrier = if (language == AppLanguage.Zh && item.carrier == "FedEx") "联邦快递" else item.carrier,
                    card = DeliveryWidgetPictures.card(parcels.first { it.id == item.id }, localizer, scale = 3.0),
                )
            }
            val sample = DeliveryWidgetSample.snapshot(language.rawValue, bytes)
            assertEquals(language.rawValue, sample?.languageCode)
            assertEquals("The demo's next deliveries changed in $language", words(published), words(sample?.parcels))
            assertEquals(listOf("sample-0", "sample-1"), sample?.parcels?.map { it.card?.pictures })
        }
        assertEquals("en", DeliveryWidgetSample.snapshot("xx", bytes)?.languageCode)
        assertNull(DeliveryWidgetSample.snapshot("en", "{".toByteArray()))
        assertEquals(listOf(DeliveryWidgetPicture.Small, DeliveryWidgetPicture.Half), DeliveryWidgetSample.pictures(of = 0))
        assertEquals(listOf(DeliveryWidgetPicture.Half), DeliveryWidgetSample.pictures(of = 1))
    }

    /**
     * ParcelStore's `carded`: the widget shows words until the app has drawn every card, then one publication brings them
     * all; a card that could not be drawn is not tried again, and the pictures of cards no longer shown go.
     */
    @Test
    fun theStoreDrawsTheWidgetsCardsOnceAndPublishesThemTogether() = runTest {
        val folder = Files.createTempDirectory("widget-store").toFile()
        try {
            val artist = FakeArtist(folder)
            val reloads = mutableListOf<String>()
            val defaults = MemoryDefaults()
            val demo = AppConfiguration(
                mode = AppConfiguration.Mode.Demo, apiBaseUrl = "https://widget.test", supabaseUrl = null, supabasePublishableKey = "",
                googleAuthEnabled = false, appleAuthEnabled = false, emailOtpEnabled = false, appGroupIdentifier = "widget.test",
            )
            val transport = RecordingTransport()
            val session = testSessionStore(demo, backgroundScope, transport = transport, defaults = defaults)
            val store = testParcelStore(
                demo, session, transport, backgroundScope, defaults, widgetCenter = { reloads += it }, widgetPictures = artist,
            )
            val shared = DeliveryWidgetSharedStore(defaults)
            assertEquals(emptyList<String>(), reloads)
            // Into the demo: what the widget showed goes, a reload.
            session.enterDemo()
            assertTrue(store.isDemo)
            assertEquals(listOf(DeliveryWidgetSharedStore.kind), reloads)
            // Drawing: nothing is published, nor the widget reloaded again, until it ends.
            assertNull(shared.snapshot)
            runCurrent()
            val published = requireNotNull(shared.snapshot).parcels
            assertTrue(published.isNotEmpty())
            assertTrue(published.all { it.card != null })
            // The widget's words: each parcel's stage and whether it is named, for every parcel in the order.
            assertEquals(ParcelStore.widgetOrder(store.parcels, Localizer(AppLanguage.En)).map { it.id }, published.map { it.id })
            assertTrue(published.all { it.stage != null && it.named != null })
            assertEquals(published.map { it.id }.toSet(), artist.drawn.map { it.first }.toSet())
            assertEquals(published.size, artist.drawn.size)
            // One publication, one reload.
            assertEquals(2, reloads.size)

            // Drawn already: another publication draws nothing, and the widget, shown nothing new, isn't reloaded.
            store.refreshDeliverySurfaces()
            runCurrent()
            assertEquals(published.size, artist.drawn.size)
            assertEquals(2, reloads.size)

            // A card the artist could not draw stays words, and is not tried again.
            val failed = published.first()
            folder.listFiles().orEmpty().filter { it.name.startsWith(failed.card!!.pictures) }.forEach { it.delete() }
            artist.refusing = true
            store.refreshDeliverySurfaces()
            runCurrent()
            val again = requireNotNull(shared.snapshot).parcels
            assertNull(again.first { it.id == failed.id }.card)
            assertEquals(published.size - 1, again.count { it.card != null })
            assertEquals(3, reloads.size)
            val attempts = artist.attempts
            store.refreshDeliverySurfaces()
            runCurrent()
            assertEquals(attempts, artist.attempts)

            // Cleared, as when the account changes, the widget keeps no pictures.
            store.clearDeliverySurfaces()
            assertNull(shared.snapshot)
            assertEquals(0, folder.listFiles().orEmpty().size)
        } finally {
            folder.deleteRecursively()
        }
    }

    /** After a flight to another time zone, the widgets' days change at the new zone's midnights, not the old one's. */
    @Test
    fun aNewTimeZoneWordsTheWidgetsForItsMidnights() = runTest {
        val saved = TimeZone.getDefault()
        val home = ZoneId.of("Europe/Zurich")
        // Half an hour off every whole-hour zone, so no midnight of one is a midnight of the other.
        val away = ZoneId.of("Asia/Kolkata")
        try {
            TimeZone.setDefault(TimeZone.getTimeZone(home))
            val reloads = mutableListOf<String>()
            val defaults = MemoryDefaults()
            val demo = AppConfiguration(
                mode = AppConfiguration.Mode.Demo, apiBaseUrl = "https://widget.test", supabaseUrl = null, supabasePublishableKey = "",
                googleAuthEnabled = false, appleAuthEnabled = false, emailOtpEnabled = false, appGroupIdentifier = "widget.test",
            )
            val transport = RecordingTransport()
            val session = testSessionStore(demo, backgroundScope, transport = transport, defaults = defaults)
            val store = testParcelStore(demo, session, transport, backgroundScope, defaults, widgetCenter = { reloads += it })
            val shared = DeliveryWidgetSharedStore(defaults)
            session.enterDemo()
            store.load()
            runCurrent()
            fun startsADay(at: Instant, zone: ZoneId) = at.atZone(zone).toLocalDate().atStartOfDay(zone).toInstant() == at
            fun worded() = requireNotNull(shared.snapshot).parcels.flatMap { it.later.orEmpty() }.map { it.from }
            val before = worded()
            assertTrue(before.isNotEmpty())
            assertTrue(before.all { startsADay(it, home) })
            val reloaded = reloads.size

            TimeZone.setDefault(TimeZone.getTimeZone(away))
            store.timeZoneChanged()
            runCurrent()

            val after = worded()
            assertTrue(after.isNotEmpty())
            assertTrue(after.all { startsADay(it, away) })
            assertFalse(after.any { startsADay(it, home) })
            assertEquals(reloaded + 1, reloads.size)
        } finally {
            TimeZone.setDefault(saved)
        }
    }

    /**
     * The store publishes every parcel in the widget's order, as the iPhone does, so the list's count follows a parcel
     * leaving past the fifteenth row as it follows one among them.
     */
    /**
     * Published at 22:30 on Thursday in Paris; the reader lands in New York and looks at 20:00 on Thursday there. It is
     * still Thursday where the phone is, so the widget words each parcel's day as the app itself does in New York: a
     * parcel due on Friday is "tomorrow", not the "today" Paris's midnight (18:00 in New York) would have made it.
     */
    @Test
    fun aWidgetCarriedToAnotherZoneSaysWhatTheAppSaysThere() = runTest {
        val savedZone = TimeZone.getDefault()
        val savedClock = AppClock.source
        try {
            TimeZone.setDefault(TimeZone.getTimeZone("Europe/Paris"))
            var clock = Instant.parse("2026-11-12T21:30:00Z") // Thu 22:30 Paris
            AppClock.source = { clock }
            val defaults = MemoryDefaults()
            val demo = AppConfiguration(
                mode = AppConfiguration.Mode.Demo, apiBaseUrl = "https://widget.test", supabaseUrl = null, supabasePublishableKey = "",
                googleAuthEnabled = false, appleAuthEnabled = false, emailOtpEnabled = false, appGroupIdentifier = "widget.test",
            )
            val transport = RecordingTransport()
            val localizer = Localizer(AppLanguage.En)
            val session = testSessionStore(demo, backgroundScope, transport = transport, defaults = defaults)
            val store = testParcelStore(demo, session, transport, backgroundScope, defaults, localizer = localizer, now = { clock })
            val shared = DeliveryWidgetSharedStore(defaults)
            session.enterDemo()
            store.load()
            runCurrent()

            TimeZone.setDefault(TimeZone.getTimeZone("America/New_York"))
            clock = Instant.parse("2026-11-12T22:00:00Z") // Thu 17:00 New York, as the phone lands
            val evening = Instant.parse("2026-11-13T01:00:00Z") // Thu 20:00 New York
            fun app() = ParcelStore.widgetOrder(store.parcels, localizer, evening).map { it.id to it.listDay }
            fun widget() = DeliveryWidgetList.make(evening, languageCode = "en", snapshot = shared.snapshot).parcels
                .map { it.id to it.listDay }
            assertTrue("A parcel of the demo is due on Friday", app().any { it.second == "expected tomorrow" })
            assertEquals("Even before the app returns, the widget follows New York's midnights", app(), widget())

            store.timeZoneChanged()
            runCurrent()
            assertEquals(app(), widget())
        } finally {
            AppClock.source = savedClock
            TimeZone.setDefault(savedZone)
        }
    }

    @Test
    fun theStorePublishesEveryParcelSoTheCountFollowsThoseBeyondTheRows() = runTest {
        val reloads = mutableListOf<String>()
        val defaults = MemoryDefaults()
        val demo = AppConfiguration(
            mode = AppConfiguration.Mode.Demo, apiBaseUrl = "https://widget.test", supabaseUrl = null, supabasePublishableKey = "",
            googleAuthEnabled = false, appleAuthEnabled = false, emailOtpEnabled = false, appGroupIdentifier = "widget.test",
        )
        val transport = RecordingTransport()
        val localizer = Localizer(AppLanguage.En)
        val session = testSessionStore(demo, backgroundScope, transport = transport, defaults = defaults)
        val store = testParcelStore(demo, session, transport, backgroundScope, defaults, localizer = localizer, widgetCenter = { reloads += it })
        val shared = DeliveryWidgetSharedStore(defaults)
        session.enterDemo()
        runCurrent()
        fun order() = ParcelStore.widgetOrder(store.parcels, localizer).map { it.id }
        var added = 0
        while (order().size < DeliveryWidgetSelection.listLimit + 3) {
            added += 1
            store.add(trackingNumber = "TESTPARCEL9%03d".format(added), label = "Parcel $added", carrier = CarrierId.Dhl, trackingUrl = null, dpdPostcode = null)
            runCurrent()
        }
        assertEquals(order(), shared.snapshot?.parcels?.map { it.id })

        // The first parcel archived, then the last, past the fifteenth: each time the widget reloads with the order left.
        for (gone in listOf(order().first(), order().last())) {
            val before = reloads.size
            store.archive(store.parcels.first { it.id == gone })
            runCurrent()
            assertFalse(gone in order())
            assertEquals(order(), shared.snapshot?.parcels?.map { it.id })
            assertTrue(reloads.size > before)
        }
        assertTrue(order().size > DeliveryWidgetSelection.listLimit)
    }

    private fun listed(count: Int, delivered: List<DeliveryWidgetParcel> = emptyList()) = DeliveryWidgetSnapshot(
        now, "en", (1..count).map { widgetParcel(label = "Parcel $it", outForDelivery = it == 1) } + delivered,
    )

    /**
     * The widget's parcels, in their order: a delivered parcel goes from them a day after it arrived, the app silent
     * since.
     */
    @Test
    fun theListKeepsADeliveredParcelForADay() {
        fun list(snapshot: DeliveryWidgetSnapshot?, at: Instant = now) = DeliveryWidgetList.make(at, "en", snapshot)

        assertEquals(emptyList<DeliveryWidgetParcel>(), list(null).parcels)

        val arrived = widgetParcel(label = "Arrived", outForDelivery = false).copy(deliveredAt = now.minusSeconds(3_600))
        val withArrived = listed(2, delivered = listOf(arrived))
        assertEquals(listOf("Parcel 1", "Parcel 2", "Arrived"), list(withArrived).parcels.map { it.label })
        val later = list(withArrived, now.plusSeconds(DeliveryWidgetSelection.deliveredFor.toLong()))
        assertEquals(listOf("Parcel 1", "Parcel 2"), later.parcels.map { it.label })
        // Ten on their way and eight delivered within the hour: a day later, the ten alone.
        val delivered = (1..8).map { widgetParcel(label = "Delivered $it", outForDelivery = false).copy(deliveredAt = now.minusSeconds(3_600L + it)) }
        val dayLater = list(listed(10, delivered = delivered), now.plusSeconds(DeliveryWidgetSelection.deliveredFor.toLong()))
        assertEquals((1..10).map { "Parcel $it" }, dayLater.parcels.map { it.label })
    }

    /**
     * The snapshot holds every parcel, with each one's stage and status line; the first 8 are those the app draws cards
     * for. A snapshot written before reads back without them, and one written with the count the list once kept beside
     * its first fifteen still reads.
     */
    @Test
    fun theSnapshotHoldsEveryParcel() {
        val many = (1..20).map { widgetParcel(label = "Parcel $it", outForDelivery = false) }
        val ordered = DeliveryWidgetSelection.ordered(many, emptyList(), now)
        assertEquals(many, ordered)
        assertEquals(DeliveryWidgetSelection.limit, DeliveryWidgetSelection.parcels(many, emptyList(), now).size)

        val defaults = MemoryDefaults()
        val shared = DeliveryWidgetSharedStore(defaults)
        val parcels = ordered.mapIndexed { index, parcel ->
            if (index == 0) parcel.copy(stage = DeliveryWidgetStage.of(TrackingStage.InTransit, "In transit"), named = true) else parcel
        }
        assertTrue(shared.save(DeliveryWidgetSnapshot(now, "en", parcels)))
        val read = requireNotNull(shared.snapshot)
        assertEquals(parcels.map { it.id }, read.parcels.map { it.id })
        assertEquals(DeliveryWidgetStage("In transit", TrackingStage.InTransit.metadata.symbol, listOf("#22588A", "#9BCBFF")), read.parcels[0].stage)
        assertEquals(true, read.parcels[0].named)
        assertNull(read.parcels[1].stage)
        assertNull(read.parcels[1].named)


        val key = "sdt.deliveryWidget.snapshot.v1"
        val stored = String(requireNotNull(defaults.data(forKey = key)))
        assertTrue(stored.startsWith("{"))
        defaults.set("{\"total\":20,${stored.removePrefix("{")}".toByteArray(), forKey = key)
        assertEquals(parcels.map { it.id }, shared.snapshot?.parcels?.map { it.id })
    }

    /** The store's first parcels for the widget are the first 8 of its order. */
    @Test
    fun theWidgetsFirstParcelsBeginItsOrder() {
        val localizer = Localizer(AppLanguage.En)
        val parcels = DemoRepository(MemoryDefaults(), language = { AppLanguage.En }).list()
        val order = ParcelStore.widgetOrder(parcels, localizer, now)
        assertTrue(order.isNotEmpty())
        assertEquals(ParcelStore.widgetDeliveries(parcels, localizer, now), order.take(DeliveryWidgetSelection.limit))
    }

    /** Parcels delivered more than a day ago, however many, leave the widget's words as they are without them. */
    @Test
    fun longDeliveredParcelsChangeNothingInTheWidget() {
        val localizer = Localizer(AppLanguage.En)
        val parcels = DemoRepository(MemoryDefaults(), language = { AppLanguage.En }).list()
        val order = ParcelStore.widgetOrder(parcels, localizer, now)
        val old = parcels.first { it.isDelivered }.let { delivered ->
            List(20) { index ->
                val id = UUID.randomUUID()
                val scan = TrackingEvent(UUID.randomUUID(), id, TrackingStage.Delivered, "Delivered", occurredAt = DateParser.isoString(now.minusSeconds(86_400L * (index + 1))))
                delivered.copy(id = id, trackingEvents = listOf(scan))
            }
        }
        assertEquals(order, ParcelStore.widgetOrder(old + parcels, localizer, now))
    }

    /**
     * The list's design by how many parcels it shows (for-iphone.md, the same on the iPhone): up to one card a small
     * widget, two a medium one, three a large one; passes up to twice as many; rows under the sections beyond.
     */
    @Test
    fun theListPicksItsDesignByHowManyParcelsItShows() {
        fun designs(size: DeliveryWidgetList.Size) = (1..8).map { count ->
            DeliveryWidgetList.make(now, "en", listed(count)).design(size).name.first()
        }.joinToString("")
        assertEquals("CPSSSSSS", designs(DeliveryWidgetList.Size.Small))
        assertEquals("CCPPSSSS", designs(DeliveryWidgetList.Size.Medium))
        assertEquals("CCCPPPSS", designs(DeliveryWidgetList.Size.Large))
        // A parcel delivered within the day counts; a day after it arrived, it no longer does.
        val arrived = widgetParcel(label = "Arrived", outForDelivery = false).copy(deliveredAt = now.minusSeconds(3_600))
        val withArrived = listed(1, delivered = listOf(arrived))
        assertEquals(DeliveryWidgetList.Design.Passes, DeliveryWidgetList.make(now, "en", withArrived).design(DeliveryWidgetList.Size.Small))
        val later = now.plusSeconds(DeliveryWidgetSelection.deliveredFor.toLong())
        assertEquals(DeliveryWidgetList.Design.Cards, DeliveryWidgetList.make(later, "en", withArrived).design(DeliveryWidgetList.Size.Small))
    }

    /**
     * Its sections are the app list's, in its order, each with its Next up first; its cards put the Next up first. From
     * an app that published no sections, the parcels stay together in the widget's order.
     */
    @Test
    fun theListsSectionsAreTheAppListsWithItsNextUpFirst() {
        fun parcel(label: String, section: ParcelSectionKind?, nextUp: Boolean = false) =
            widgetParcel(label = label, outForDelivery = false).copy(section = section?.rawValue, nextUp = nextUp)
        val parcels = listOf(
            parcel("Tomorrow", ParcelSectionKind.Active),
            parcel("Customs", ParcelSectionKind.Attention),
            parcel("Today", ParcelSectionKind.Today),
            parcel("Pickup", ParcelSectionKind.Attention, nextUp = true),
            parcel("Arrived", ParcelSectionKind.Delivered),
        )
        val list = DeliveryWidgetList(now, "en", parcels)
        assertEquals(
            listOf(
                ParcelSectionKind.Attention to listOf("Pickup", "Customs"),
                ParcelSectionKind.Today to listOf("Today"),
                ParcelSectionKind.Active to listOf("Tomorrow"),
                ParcelSectionKind.Delivered to listOf("Arrived"),
            ),
            list.sections.map { section -> section.kind to section.parcels.map { it.label } },
        )
        assertEquals(listOf("Pickup", "Tomorrow", "Customs", "Today", "Arrived"), list.cardOrder.map { it.label })

        val unsorted = list.copy(parcels = parcels + parcel("Older app", null))
        assertEquals(listOf(DeliveryWidgetList.Section(null, unsorted.parcels)), unsorted.sections)
        assertEquals(emptyList<DeliveryWidgetList.Section>(), list.copy(parcels = emptyList()).sections)
    }

    /**
     * `testParcelsWidgetCountsTheParcelsLeftOutUnderTheColumnTheyWouldFollow`: the line that counts the parcels left out
     * follows the last row shown, as they would: in a medium widget, at the foot of the second column, whichever section
     * they are in. A heading never ends the first column.
     */
    @Test
    fun theParcelsWidgetCountsTheParcelsLeftOutUnderTheColumnTheyWouldFollow() {
        fun parcel(label: String, section: ParcelSectionKind) = widgetParcel(label = label, outForDelivery = false).copy(section = section.rawValue)
        val stuck = parcel("Stuck", ParcelSectionKind.Attention)
        val held = parcel("Held", ParcelSectionKind.Attention)
        val today = parcel("Today", ParcelSectionKind.Today)
        val coming = (1..4).map { parcel("Coming $it", ParcelSectionKind.Active) }
        val quiet = DeliveryWidgetList(now, "en", listOf(stuck, today) + coming).sections
        val busy = DeliveryWidgetList(now, "en", listOf(stuck, held, today) + coming).sections
        fun heading(kind: ParcelSectionKind, count: Int) = DeliveryWidgetList.Line.Heading(kind, count)
        fun row(parcel: DeliveryWidgetParcel) = DeliveryWidgetList.Line.Row(parcel)
        fun more(count: Int) = DeliveryWidgetList.Line.More(count)
        val attention = ParcelSectionKind.Attention
        val active = ParcelSectionKind.Active

        // Six parcels, four shown: the two left out are on their way, under the second column's last rows.
        val six = DeliveryWidgetList.lines(quiet, rows = 4, headings = true)
        assertEquals(
            listOf(heading(attention, 1), row(stuck), heading(ParcelSectionKind.Today, 1), row(today), heading(active, 4), row(coming[0]), row(coming[1]), more(2)),
            six,
        )
        assertEquals(
            listOf(
                listOf(heading(attention, 1), row(stuck), heading(ParcelSectionKind.Today, 1), row(today)),
                listOf(heading(active, 4), row(coming[0]), row(coming[1]), more(2)),
            ),
            DeliveryWidgetList.columns(six),
        )
        // Seven: the first column ends on a row, not on the heading that would lead the second.
        assertEquals(
            listOf(
                listOf(heading(attention, 2), row(stuck), row(held)),
                listOf(heading(ParcelSectionKind.Today, 1), row(today), heading(active, 4), row(coming[0]), more(3)),
            ),
            DeliveryWidgetList.columns(DeliveryWidgetList.lines(busy, rows = 4, headings = true)),
        )
        // Left out from a section none of whose rows shows: still after the last row shown.
        assertEquals(
            listOf(listOf(heading(attention, 1), row(stuck)), listOf(heading(ParcelSectionKind.Today, 1), row(today), more(4))),
            DeliveryWidgetList.columns(DeliveryWidgetList.lines(quiet, rows = 2, headings = true)),
        )
        // Every parcel shown: no line for others. A small widget has no headings.
        assertEquals(row(coming[3]), DeliveryWidgetList.lines(quiet, rows = 6, headings = true).last())
        assertEquals(emptyList<DeliveryWidgetList.Line>(), DeliveryWidgetList.lines(quiet, rows = 8, headings = true).filterIsInstance<DeliveryWidgetList.Line.More>())
        assertEquals(listOf(row(stuck), row(held), row(today), more(4)), DeliveryWidgetList.lines(busy, rows = 3, headings = false))
        // A single row, at the largest text, takes one column with its heading and the line for the others.
        assertEquals(
            listOf(listOf(heading(attention, 2), row(stuck), more(6))),
            DeliveryWidgetList.columns(DeliveryWidgetList.lines(busy, rows = 1, headings = true)),
        )
    }

    /**
     * What the store publishes for the list besides: each parcel's section and carrier as the app's list has them, its
     * one Next up, and the last steps, latest first, of the first 8.
     */
    @Test
    fun theStorePublishesEachParcelsSectionNextUpAndLastSteps() {
        val localizer = Localizer(AppLanguage.En)
        val parcels = DemoRepository(MemoryDefaults(), language = { AppLanguage.En }).list()
        val order = ParcelStore.widgetOrder(parcels, localizer, now)
        val byId = parcels.associateBy { it.id }
        val sections = ParcelOrganizer.sections(parcels, now).flatMap { section -> section.parcels.map { it.id to section.kind.rawValue } }.toMap()
        assertTrue(order.size > DeliveryWidgetSelection.limit)
        for ((index, item) in order.withIndex()) {
            val parcel = requireNotNull(byId[item.id])
            assertEquals(item.label, sections[item.id], item.section)
            assertEquals(item.label, parcel.displayedCarrier.rawValue, item.carrierId)
            val steps = item.steps
            if (index >= DeliveryWidgetSelection.limit) {
                assertNull(item.label, steps)
                continue
            }
            if (parcel.trackingEvents.isEmpty()) {
                assertNull(item.label, steps)
                continue
            }
            requireNotNull(steps)
            assertEquals(item.label, minOf(parcel.trackingEvents.size, DeliveryWidgetSelection.steps), steps.size)
            assertEquals(item.label, steps.sortedByDescending { it.at }, steps)
            assertTrue(item.label, steps.all { it.text.isNotEmpty() })
        }
        assertEquals(listOf(ParcelOrganizer.nextDelivery(parcels, now)?.id), order.filter { it.nextUp == true }.map { it.id })
    }

    /** A step's time in the list: the time alone on the day, else after the short weekday, in the app's language. */
    @Test
    fun aStepsTimeNamesItsWeekdayFromAnotherDay() {
        val zone = ZoneId.systemDefault()
        val today = LocalDateTime.of(2026, 11, 14, 12, 0).atZone(zone).toInstant()
        val earlier = LocalDateTime.of(2026, 11, 14, 8, 5).atZone(zone).toInstant()
        val thursday = LocalDateTime.of(2026, 11, 12, 21, 40).atZone(zone).toInstant()
        assertEquals("08:05", Localizer(AppLanguage.En).stepTime(earlier, today))
        assertEquals("Thu 21:40", Localizer(AppLanguage.En).stepTime(thursday, today))
        assertEquals("jeu 21:40", Localizer(AppLanguage.Fr).stepTime(thursday, today))
        assertEquals("Do 21:40", Localizer(AppLanguage.De).stepTime(thursday, today))
        assertEquals("чт 21:40", Localizer(AppLanguage.Ru).stepTime(thursday, today))
    }

    /**
     * A row's words: the parcel's name, the carrier's where the reader gave it none; the stage and the day, once where
     * they are the same words; from an app that published no stage, the detail alone, under the name it published.
     */
    @Test
    fun aListRowNamesTheCarrierOfAnUnnamedParcel() {
        val transit = DeliveryWidgetStage.of(TrackingStage.InTransit, "In transit")
        val parcel = widgetParcel(label = "Parcel", outForDelivery = false).copy(detail = "Tomorrow", stage = transit, named = false)
        assertEquals("Swiss Post", parcel.listName)
        assertEquals("Wool blanket", parcel.copy(label = "Wool blanket", named = true).listName)
        assertEquals("Parcel", parcel.copy(named = null).listName)
        assertEquals("In transit · Tomorrow", parcel.listLine)
        assertEquals("Tomorrow", parcel.listDay)
        val waiting = parcel.copy(detail = "Waiting for the carrier", stage = DeliveryWidgetStage.of(null, "Waiting for the carrier"))
        assertEquals("Waiting for the carrier", waiting.listLine)
        assertNull(waiting.listDay)
        assertEquals("Tomorrow", parcel.copy(stage = null).listLine)
        assertNull(parcel.copy(stage = null).listDay)
        assertEquals(DeliveryWidgetStage("Waiting for the carrier", "shippingbox.fill", listOf("#654299", "#D1B5FF")), waiting.stage)
    }

    /**
     * A stage's shorter words for the widget's narrow lines, published beside the app's own and kept through the
     * snapshot: none where a language's are the same, nor for a status that names no stage.
     */
    @Test
    fun aStagePublishesTheWidgetsShorterWords() {
        val portuguese = Localizer(AppLanguage.Pt)
        val pickup = portuguese.text(TrackingStage.ReadyForPickup.localizationKey)
        assertEquals("Pronta para levantamento", pickup)
        assertEquals("Por levantar", portuguese.widgetShortStatus(TrackingStage.ReadyForPickup.localizationKey, pickup))
        val chinese = Localizer(AppLanguage.Zh)
        assertNull(chinese.widgetShortStatus(TrackingStage.ReadyForPickup.localizationKey, chinese.text(TrackingStage.ReadyForPickup.localizationKey)))
        val english = Localizer(AppLanguage.En)
        assertNull(english.widgetShortStatus(TrackingStage.Delivered.localizationKey, english.text(TrackingStage.Delivered.localizationKey)))
        assertNull(english.widgetShortStatus("status.unannounced", english.text("status.unannounced")))
        val stage = DeliveryWidgetStage.of(TrackingStage.ReadyForPickup, pickup, "Por levantar")
        val parcel = widgetParcel(label = "Parcel", outForDelivery = false).copy(detail = pickup, stage = stage)
        assertEquals("Por levantar", parcel.listShortStatus)
        assertEquals(pickup, parcel.listStatus)
        assertNull(parcel.copy(stage = DeliveryWidgetStage.of(TrackingStage.Delivered, "Delivered")).listShortStatus)
        val shared = DeliveryWidgetSharedStore(MemoryDefaults())
        assertTrue(shared.save(DeliveryWidgetSnapshot(Instant.EPOCH, "pt", listOf(parcel))))
        assertEquals(stage, requireNotNull(shared.snapshot).parcels.single().stage)
    }

    /** A day the app writes to follow a status takes a capital where it opens a line, in each language's own way. */
    @Test
    fun aDayOpeningAWidgetLineTakesACapital() {
        assertEquals("Tomorrow", "tomorrow".openingLine(Locale.forLanguageTag("en")))
        assertEquals("Today, 14:00–16:00", "today, 14:00–16:00".openingLine(Locale.forLanguageTag("en")))
        assertEquals("Aujourd’hui", "aujourd’hui".openingLine(Locale.forLanguageTag("fr")))
        assertEquals("Sam 12 sept", "sam 12 sept".openingLine(Locale.forLanguageTag("fr")))
        assertEquals("Завтра", "завтра".openingLine(Locale.forLanguageTag("ru")))
        assertEquals("İyi", "iyi".openingLine(Locale.forLanguageTag("tr")))
        assertEquals("明天", "明天".openingLine(Locale.forLanguageTag("zh-Hans")))
        assertEquals("In transit", "In transit".openingLine(Locale.forLanguageTag("en")))
        assertEquals("", "".openingLine(Locale.forLanguageTag("en")))
    }

    /**
     * Words too long for a widget's line take two: the hours their own, else as even as the spaces allow. In the
     * narrowest rows a day takes three.
     */
    @Test
    fun aWidgetsLongWordsBreakIntoTwoLines() {
        for ((words, lines) in listOf(
            "Expected Wed 30 Dec, 14:00–16:00" to listOf("Expected Wed 30 Dec,\n14:00–16:00", "Expected Wed 30\nDec, 14:00–16:00"),
            "Recebida pela transportadora" to listOf("Recebida pela\ntransportadora"),
            "Expected by tomorrow" to listOf("Expected\nby tomorrow"),
            "预计今天 14:00–16:00送达" to listOf("预计今天\n14:00–16:00送达"),
            "预计10月10日周六送达" to listOf("预计10月10日\n周六送达"),
            "Angekündigt" to emptyList(), "请检查运单号" to emptyList(), "" to emptyList(),
        )) {
            assertEquals(lines, words.onTwoLines)
        }
        assertEquals(listOf("Ожидается\nдо завтра\nвключительно"), "Ожидается до завтра включительно".onThreeLines)
        assertEquals(emptyList<String>(), "Expected tomorrow".onThreeLines)
    }

    /**
     * For a widget's line too narrow for all of it, the app also publishes the day without its hours or a window's first
     * day, at each midnight, and the stage in its shorter words, where they differ.
     */
    @Test
    fun theAppPublishesAWidgetsShorterWords() {
        val saved = TimeZone.getDefault()
        TimeZone.setDefault(TimeZone.getTimeZone("Europe/Zurich"))
        try {
            val localizer = Localizer(AppLanguage.En)
            val thursday = Instant.parse("2026-11-12T08:00:00Z")
            val friday = Instant.parse("2026-11-12T23:00:00Z") // midnight in Zurich
            fun published(stage: TrackingStage, from: String?, to: String?): DeliveryWidgetParcel {
                val id = UUID.randomUUID()
                val parcel = ParcelLogicTestFixtures.makeParcel(id = id, events = listOf(ParcelLogicTestFixtures.event(id, stage, "2026-11-12T07:00:00Z")))
                    .copy(expectedDelivery = to, carrierData = CarrierData(expectedDeliveryFrom = from))
                return ParcelStore.widgetOrder(listOf(parcel), localizer, thursday).single()
            }

            val hours = published(TrackingStage.Accepted, from = "2026-11-13T14:00:00+01:00", to = "2026-11-13T16:00:00+01:00")
            assertEquals("expected tomorrow, 14:00–16:00", hours.detail)
            assertEquals("expected tomorrow", hours.day)
            assertFalse(hours.isBetweenDays)
            assertEquals("Received by carrier", hours.stage?.status)
            assertEquals("With carrier", hours.stage?.short)
            assertEquals("expected today, 14:00–16:00", hours.worded(friday).detail)
            assertEquals("expected today", hours.worded(friday).day)

            val window = published(TrackingStage.InTransit, from = "2026-11-13", to = "2026-11-16")
            assertEquals("expected tomorrow – Mon 16 Nov", window.detail)
            assertEquals("expected by Mon 16 Nov", window.day)
            assertTrue(window.isBetweenDays)
            assertNull("The same words", window.stage?.short)
            // Once the window has begun, the day says all there is.
            assertEquals("expected by Mon 16 Nov", window.worded(friday).detail)
            assertNull(window.worded(friday).day)

            val day = published(TrackingStage.Accepted, from = null, to = "2026-11-13")
            assertEquals("expected tomorrow", day.detail)
            assertNull(day.day)
            assertNull(published(TrackingStage.Accepted, from = null, to = null).day)
        } finally {
            TimeZone.setDefault(saved)
        }
    }

    /**
     * The Parcels widget shows as many rows as fit, trying the most first: four parcels in a small widget are four rows
     * where they fit, in smaller type if they must, the days that take two lines last, before three and a line for the
     * fourth. A large widget's rows keep the usual type.
     */
    @Test
    fun theParcelsWidgetShowsAsManyRowsAsFitBeforeCountingTheOthers() {
        fun rows(layouts: Iterable<DeliveryWidgetList.Layout>) = layouts.map { "${it.rows}${if (it.compact) " smaller" else ""}${if (it.smallDays) ", days too" else ""}" }

        assertEquals(
            listOf("2", "2 smaller", "2 smaller, days too", "1", "1 smaller", "1 smaller, days too"),
            rows(DeliveryWidgetList.layouts(2, DeliveryWidgetList.Size.Small)),
        )
        assertEquals(listOf("9", "9 smaller", "9 smaller, days too", "8"), rows(DeliveryWidgetList.layouts(9, DeliveryWidgetList.Size.Medium).take(4)))
        val large = DeliveryWidgetList.layouts(18, DeliveryWidgetList.Size.Large)
        assertEquals((18 downTo 1).toList(), large.map { it.rows })
        assertFalse(large.any { it.compact || it.smallDays })
        // However many parcels are listed, the widget measures a bounded number of layouts.
        for (size in DeliveryWidgetList.Size.entries) {
            assertEquals(DeliveryWidgetList.Layout(size.mostRows, compact = false), DeliveryWidgetList.layouts(1_000, size).first())
        }
    }

    /**
     * Passes show every parcel or none: where they don't all fit, the widget tries rows, the most first, as the sections'
     * design does, rather than fewer passes and a line for the others; in a medium widget, every parcel down one column
     * before one is left out. The cards' and the sections' designs try no pass and no single column.
     */
    @Test
    fun theParcelsWidgetTurnsPassesThatDontAllFitIntoRows() {
        fun fits(design: DeliveryWidgetList.Design, count: Int, size: DeliveryWidgetList.Size) =
            DeliveryWidgetList.fits(design, count, size).map { fit ->
                when (fit) {
                    DeliveryWidgetList.Fit.Passes -> "passes"
                    is DeliveryWidgetList.Fit.Rows ->
                        "${fit.layout.rows}${if (fit.layout.compact) " smaller" else ""}${if (fit.layout.smallDays) ", days too" else ""}" +
                            if (fit.layout.oneColumn) " in one column" else ""
                }
            }
        val passes = DeliveryWidgetList.Design.Passes
        assertEquals(
            listOf("passes", "2", "2 smaller", "2 smaller, days too", "1", "1 smaller", "1 smaller, days too"),
            fits(passes, 2, DeliveryWidgetList.Size.Small),
        )
        assertEquals(
            listOf(
                "passes", "3", "3 smaller", "3 smaller, days too", "3 smaller in one column",
                "2", "2 smaller", "2 smaller, days too", "1", "1 smaller", "1 smaller, days too",
            ),
            fits(passes, 3, DeliveryWidgetList.Size.Medium),
        )
        assertEquals(listOf("passes", "6", "5", "4", "3", "2", "1"), fits(passes, 6, DeliveryWidgetList.Size.Large))
        for (size in DeliveryWidgetList.Size.entries) {
            for (count in 1..8) {
                val design = DeliveryWidgetList.make(now, "en", listed(count)).design(size)
                val tried = DeliveryWidgetList.fits(design, count, size)
                assertEquals("$size $count", design == passes, tried.first() == DeliveryWidgetList.Fit.Passes)
                assertEquals("$size $count", if (design == passes) 1 else 0, tried.count { it == DeliveryWidgetList.Fit.Passes })
                // One column is only a medium widget's passes' last try at every parcel; the rest are the rows' layouts.
                val oneColumn = tried.filter { it is DeliveryWidgetList.Fit.Rows && it.layout.oneColumn }
                assertEquals(
                    "$size $count",
                    if (design == passes && size == DeliveryWidgetList.Size.Medium) {
                        listOf(DeliveryWidgetList.Fit.Rows(DeliveryWidgetList.Layout(count, compact = true, oneColumn = true)))
                    } else {
                        emptyList()
                    },
                    oneColumn,
                )
                assertEquals(
                    "$size $count",
                    DeliveryWidgetList.layouts(count, size).map { DeliveryWidgetList.Fit.Rows(it) },
                    tried.drop(if (design == passes) 1 else 0).filter { it !in oneColumn },
                )
            }
        }
    }

    /** A row's tint is the one the app's cards mark the stage with, light then dark as hex. */
    @Test
    fun aRowsTintIsTheStagesInTheApp() {
        for (stage in TrackingStage.entries + listOf(null)) {
            val events = stage?.let { listOf(ParcelLogicTestFixtures.event(UUID.randomUUID(), it, "2026-08-02T10:00:00Z")) }.orEmpty()
            val parcel = ParcelLogicTestFixtures.makeParcel(events = events)
            val hex = DeliveryWidgetStage.of(parcel.currentStage, "").tint
            assertEquals("$stage", Brand.color(light = hex[0], dark = hex[1]), ExperimentalPalette.tint(parcel))
        }
    }

    /**
     * The list's sample, which its gallery picture and screenshots show (SAMPLE.md, the same on the iPhone): fifteen
     * invented parcels in the widget's order, one of each stage at least, in the app's words in every language.
     */
    @Test
    fun theListsSampleIsFifteenInventedParcelsInTheWidgetsOrder() {
        for (language in AppLanguage.entries) {
            val localizer = Localizer(language)
            val sample = DeliveryWidgetListSample.snapshot(localizer, now)
            val parcels = sample.parcels
            assertEquals(15, parcels.size)
            assertEquals(language.rawValue, sample.languageCode)
            assertEquals(15, parcels.map { it.id }.toSet().size)
            assertTrue(parcels.all { it.trackingNumber.startsWith("DEMOLIST") })
            val onTheWay = parcels.filter { it.deliveredAt == null }
            assertEquals(parcels, DeliveryWidgetSelection.ordered(onTheWay, parcels.filter { it.deliveredAt != null }, now))
            assertEquals(2, parcels.count { it.isOutForDelivery })
            assertEquals(2, parcels.count { it.deliveredAt != null })
            for (parcel in parcels) {
                assertFalse("$language ${parcel.label}", listOf(parcel.detail, parcel.listStatus).any { it.startsWith("stage.") || it.startsWith("status.") })
            }
            assertEquals("Royal Mail", parcels[8].listName)
            assertEquals(listOf(8), parcels.indices.filter { parcels[it].named == false })
            // On its way with a day: the stage, then the day.
            assertEquals(parcels[2].detail, parcels[2].listDay)
            assertEquals("${parcels[2].stage?.status} · ${parcels[2].detail}", parcels[2].listLine)
        }
    }

    /** Writes a card's pictures as the app's artist does, the mark last. */
    private fun draw(card: DeliveryWidgetCard, folder: File, mark: Boolean = true) {
        folder.mkdirs()
        val pictures = DeliveryWidgetPicture.routes + if (mark) listOf(DeliveryWidgetPicture.Mark) else emptyList()
        for (picture in pictures) for (dark in listOf(false, true)) picture.file(card, dark, folder).writeBytes(byteArrayOf(1))
    }

    private inner class FakeArtist(override val folder: File) : DeliveryWidgetArtist {
        override val scale = 2.0
        val drawn = mutableListOf<Pair<UUID, AppLanguage>>()
        var attempts = 0
        var refusing = false

        override suspend fun draw(parcel: Parcel, card: DeliveryWidgetCard, language: AppLanguage, distanceUnit: DistanceUnit): Boolean {
            attempts += 1
            if (refusing) return false
            draw(card, folder)
            drawn += parcel.id to language
            return true
        }
    }
}
