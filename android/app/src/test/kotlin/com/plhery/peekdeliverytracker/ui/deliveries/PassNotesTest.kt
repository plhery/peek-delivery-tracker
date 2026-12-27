package com.plhery.peekdeliverytracker.ui.deliveries

import android.app.Application
import android.content.ClipboardManager
import android.content.Intent
import android.view.View
import androidx.activity.ComponentActivity
import androidx.compose.foundation.layout.Column
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.ViewRootForTest
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.semantics.SemanticsNode
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.assertContentDescriptionEquals
import androidx.compose.ui.test.assertIsEnabled
import androidx.compose.ui.test.assertIsNotEnabled
import androidx.compose.ui.test.getBoundsInRoot
import androidx.compose.ui.test.hasAnyAncestor
import androidx.compose.ui.test.hasClickAction
import androidx.compose.ui.test.hasTestTag
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.v2.createAndroidComposeRule
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.DpRect
import androidx.test.core.app.ApplicationProvider
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.core.AppLanguage
import com.plhery.peekdeliverytracker.core.AuthenticationState
import com.plhery.peekdeliverytracker.core.CarrierCatalog
import com.plhery.peekdeliverytracker.core.CarrierRefusalShown
import com.plhery.peekdeliverytracker.core.DateParser
import com.plhery.peekdeliverytracker.core.DeliveryAddressShown
import com.plhery.peekdeliverytracker.core.DeliveryAnalytics
import com.plhery.peekdeliverytracker.core.DeliveryRequestShown
import com.plhery.peekdeliverytracker.core.ImportChargesShown
import com.plhery.peekdeliverytracker.core.Localizer
import com.plhery.peekdeliverytracker.core.ParcelAttention
import com.plhery.peekdeliverytracker.core.PickupHoursShown
import com.plhery.peekdeliverytracker.core.ReceivedByShown
import com.plhery.peekdeliverytracker.core.SharedResources
import com.plhery.peekdeliverytracker.core.api.CarrierData
import com.plhery.peekdeliverytracker.core.api.CarrierDataRouting
import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.CarrierInputNeeded
import com.plhery.peekdeliverytracker.core.api.CarrierInputNeededField
import com.plhery.peekdeliverytracker.core.api.CarrierInputSuggested
import com.plhery.peekdeliverytracker.core.api.CarrierInputSuggestedField
import com.plhery.peekdeliverytracker.core.api.CarrierOutage
import com.plhery.peekdeliverytracker.core.api.CarrierPhoneDigitsRefused
import com.plhery.peekdeliverytracker.core.api.CarrierPostcodeRefused
import com.plhery.peekdeliverytracker.core.api.CarrierRefusal
import com.plhery.peekdeliverytracker.core.api.CarrierServedElsewhere
import com.plhery.peekdeliverytracker.core.api.DeliveryRequest
import com.plhery.peekdeliverytracker.core.api.DeliveryRequestKind
import com.plhery.peekdeliverytracker.core.api.DeliveryRequestWho
import com.plhery.peekdeliverytracker.core.api.ImportCharges
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.PlannedTrackingEvent
import com.plhery.peekdeliverytracker.core.api.ProviderInputNeeded
import com.plhery.peekdeliverytracker.core.api.ProviderInputNeededField
import com.plhery.peekdeliverytracker.core.api.RecipientAction
import com.plhery.peekdeliverytracker.core.api.SyncStatus
import com.plhery.peekdeliverytracker.core.api.TrackingEvent
import com.plhery.peekdeliverytracker.core.api.TrackingStage
import com.plhery.peekdeliverytracker.core.attention
import com.plhery.peekdeliverytracker.core.displayedCarrier
import com.plhery.peekdeliverytracker.core.showsMoreWithPhoneDigits
import com.plhery.peekdeliverytracker.core.showsMoreWithPostcode
import com.plhery.peekdeliverytracker.ui.PHONE
import com.plhery.peekdeliverytracker.ui.RootHost
import com.plhery.peekdeliverytracker.ui.map.WorldAtlases
import com.plhery.peekdeliverytracker.ui.theme.CarrierIdentities
import com.plhery.peekdeliverytracker.ui.theme.LocalCarrierIdentities
import com.plhery.peekdeliverytracker.ui.theme.SensoryFeedback
import com.plhery.peekdeliverytracker.ui.theme.hapticFeedbackConstant
import java.time.Duration
import java.time.Instant
import java.util.UUID
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.runBlocking
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * What the parcel's page says in and under its pass (`liveParcelPass`): the postcode notes (B-ST09), the made-up scans
 * (B-ST11), the pickup card and its buttons (B-S05, B-G16, B-H02, B-L06), what the carrier says (B-S04), the shipment's
 * facts, the hint where no carrier is asked (B-ST06), and why the last check failed with its buttons and its switch
 * (B-ST07, B-ST14), each shown and hidden by its conditions, and the note and the card as TalkBack reads them.
 */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = PHONE)
class PassNotesTest {
    @get:Rule
    val compose = createAndroidComposeRule<ComponentActivity>()

    private lateinit var source: FakeDeliveries
    private lateinit var deliveries: DeliveriesState

    /** The text's size, times the normal. */
    private var fontScale by mutableFloatStateOf(1f)

    /** The app's clock, at the captures' moment until a test moves it. */
    private var now = CAPTURED

    private val localizer = Localizer(AppLanguage.En, variant = "android")
    private val identities get() = DemoCards.identities

    /** When a parcel was archived, two days before the captures. */
    private val archivedTime = DateParser.isoString(CAPTURED.minus(Duration.ofDays(2)))

    private fun id(name: String): UUID = DemoCards.parcel(name).id

    /** The demo, the parcel whose name starts with `name` changed by `change`. */
    private fun demo(name: String, change: (Parcel) -> Parcel): List<Parcel> {
        val id = id(name)
        return DemoCards.parcels().map { if (it.id == id) change(it) else it }
    }

    /** The demo's `parcels` in the app, its carriers [identities]', as `prepare` sets the stores up. */
    private fun show(
        parcels: List<Parcel> = DemoCards.parcels(),
        identities: CarrierIdentities = DemoCards.identities,
        prepare: FakeDeliveries.() -> Unit = {},
    ) {
        source = FakeDeliveries(parcels, AuthenticationState.Demo).apply(prepare)
        compose.waitsForMaps()
        compose.setContent {
            val density = LocalDensity.current
            CompositionLocalProvider(
                LocalDensity provides Density(density.density, fontScale),
                LocalDeliveriesState provides { deliveries = it },
            ) {
                RootHost(state = AuthenticationState.Demo, source = source, reduceMotion = true, identities = identities, now = { now })
            }
        }
        compose.waitForIdle()
    }

    /** Opens the page of the parcel with `id`, as a notification does. */
    private fun open(id: UUID) {
        compose.runOnUiThread { deliveries.navigator.open(id) }
        settle()
    }

    private fun settle() {
        compose.mainClock.advanceTimeBy(1_000)
        compose.waitForIdle()
    }

    private fun exists(tag: String): Boolean = compose.onAllNodes(hasTestTag(tag)).fetchSemanticsNodes().isNotEmpty()

    private fun textExists(text: String): Boolean =
        compose.onAllNodes(hasText(text, substring = true), useUnmergedTree = true).fetchSemanticsNodes().isNotEmpty()

    /** How many buttons say exactly `text`. */
    private fun buttons(text: String): Int = compose.onAllNodes(hasText(text) and hasClickAction()).fetchSemanticsNodes().size

    private fun button(text: String) = compose.onNode(hasText(text) and hasClickAction())

    private fun bounds(tag: String): DpRect = compose.onNodeWithTag(tag, useUnmergedTree = true).getBoundsInRoot()

    private fun node(tag: String): SemanticsNode = compose.onNodeWithTag(tag).fetchSemanticsNode()

    private fun texts(node: SemanticsNode): List<String> = node.config.getOrNull(SemanticsProperties.Text).orEmpty().map { it.text }

    private fun rootView(): View = (compose.onRoot().fetchSemanticsNode().root as ViewRootForTest).view

    private fun clipboard(): String? =
        compose.activity.getSystemService(ClipboardManager::class.java).primaryClip?.getItemAt(0)?.text?.toString()

    private fun opened(): Intent? = shadowOf(ApplicationProvider.getApplicationContext<Application>()).nextStartedActivity

    private fun editor(): Pair<UUID?, CarrierId?>? = deliveries.carrierEditor?.let { it.pageId to it.initialCarrier }

    /** Cancels the carrier editor, whose sheet keeps the page from taps while it shows. */
    private fun cancelEditor() {
        compose.onNodeWithTag(CHANGE_CARRIER_CANCEL).performClick()
        settle()
    }

    // The pass on its own.

    private var passParcel by mutableStateOf<Parcel?>(null)
    private var sample by mutableStateOf(false)
    private var readerLink by mutableStateOf(false)
    private var guest by mutableStateOf(false)
    private var knowsPhoneDigits by mutableStateOf<Boolean?>(null)
    private var postcodeGiven by mutableStateOf(false)

    /** The reasons the pass counted a postcode it asks a guest for. */
    private val asks = mutableListOf<String>()

    /** The carrier editor's requests the pass made, each with the carrier it starts on. */
    private val edits = mutableListOf<CarrierId?>()

    /**
     * `parcel`'s pass on its own in the list's card width, as the page draws it, later changed through the fields above,
     * its carriers [identities]'.
     */
    private fun pass(parcel: Parcel, identities: CarrierIdentities = DemoCards.identities) {
        passParcel = parcel
        compose.waitsForMaps()
        compose.setContent {
            CardHost(reduceMotion = false, identities = identities) {
                LivePassCard(
                    passParcel!!, WorldAtlases.loadedOrNull(), sample = sample, readerLink = readerLink, bell = null,
                    working = false, guest = guest, knowsPhoneDigits = knowsPhoneDigits ?: !guest, postcodeGiven = postcodeGiven, onMap = {},
                    onEditCarrier = { carrier, _ -> edits += carrier }, onRename = {}, onShare = {}, onPostcodeAskShown = { asks += it },
                )
            }
        }
        compose.waitForIdle()
    }

    private val dpd get() = identities.displayName(CarrierId.Dpd, AppLanguage.En)

    /** Trail weekend kit, with DPD, whose delivery postcode it refused. */
    private fun refusedPostcode(): Parcel = DemoCards.parcel("Trail weekend kit").let {
        it.copy(
            dpdPostcode = "0000",
            carrierData = (it.carrierData ?: CarrierData()).copy(routing = CarrierDataRouting(postcodeRefused = CarrierPostcodeRefused(CarrierId.Dpd))),
        )
    }

    @Test
    fun aRefusedPostcodeIsSaidWithItsCarrierAndItsEditOpensTheEditor() {
        pass(refusedPostcode())
        compose.onNodeWithTag(PAGE_POSTCODE).assertExists()
        assertTrue(textExists("$dpd didn’t find this parcel with postcode 0000."))
        button("Edit postcode").performClick()
        compose.waitForIdle()
        assertEquals(listOf<CarrierId?>(null), edits)
    }

    @Test
    fun aDpdPostcodeTheCarrierCouldNotCheckIsSaidOnlyWhileItIsGivenAndUnchecked() {
        val kit = DemoCards.parcel("Trail weekend kit")
        val unchecked = kit.copy(dpdPostcode = "0000", carrierData = (kit.carrierData ?: CarrierData()).copy(dpdPostcodeVerified = false))
        pass(unchecked)
        assertTrue(textExists("$dpd didn’t accept postcode 0000, so it shows fewer details."))
        assertEquals(1, buttons("Edit postcode"))

        passParcel = unchecked.copy(carrierData = unchecked.carrierData!!.copy(dpdPostcodeVerified = true))
        compose.waitForIdle()
        assertFalse(exists(PAGE_POSTCODE))
        passParcel = unchecked.copy(carrierData = unchecked.carrierData!!.copy(dpdPostcodeVerified = null))
        compose.waitForIdle()
        assertFalse(exists(PAGE_POSTCODE))
        passParcel = unchecked.copy(dpdPostcode = "")
        compose.waitForIdle()
        assertFalse(exists(PAGE_POSTCODE))
    }

    @Test
    fun archivedSomeoneElsesOrTheSampleTheRefusedPostcodeIsSaidWithoutItsEdit() {
        val refused = refusedPostcode()
        pass(refused.copy(archivedAt = archivedTime))
        assertTrue(exists(PAGE_POSTCODE))
        assertEquals(0, buttons("Edit postcode"))

        passParcel = refused
        readerLink = true
        compose.waitForIdle()
        assertTrue(exists(PAGE_POSTCODE))
        assertEquals(0, buttons("Edit postcode"))

        readerLink = false
        sample = true
        compose.waitForIdle()
        assertTrue(exists(PAGE_POSTCODE))
        assertEquals(0, buttons("Edit postcode"))
    }

    @Test
    fun theReaderIsToldTheCarrierShowsMoreWithThePostcodeAndAskedForIt() {
        // The demo gives it a postcode.
        val kit = DemoCards.parcel("Trail weekend kit").copy(dpdPostcode = null)
        assertTrue(kit.showsMoreWithPostcode(CarrierCatalog.shared))
        pass(kit)
        assertTrue(textExists("$dpd shows more with the delivery postcode."))
        compose.onNode(hasText("Add postcode") and hasClickAction() and hasAnyAncestor(hasTestTag(PAGE_POSTCODE_MORE))).performClick()
        compose.waitForIdle()
        assertEquals(listOf<CarrierId?>(null), edits)

        readerLink = true
        compose.waitForIdle()
        assertFalse(exists(PAGE_POSTCODE_MORE))
        readerLink = false
        sample = true
        compose.waitForIdle()
        assertFalse(exists(PAGE_POSTCODE_MORE))
        sample = false
        passParcel = kit.copy(archivedAt = archivedTime)
        compose.waitForIdle()
        assertFalse(exists(PAGE_POSTCODE_MORE))
        // Once given, the postcode's note is the one above, if any.
        passParcel = kit.copy(dpdPostcode = "0000")
        compose.waitForIdle()
        assertFalse(exists(PAGE_POSTCODE_MORE))
        // Nor for a parcel followed without an account whose lookup had one, which its link never shows.
        passParcel = kit
        postcodeGiven = true
        compose.waitForIdle()
        assertFalse(exists(PAGE_POSTCODE_MORE))
    }

    /** The page asks a parcel followed without an account for no postcode its lookup had. */
    @Test
    fun aPageAsksForNoPostcodeTheLookupWithoutAnAccountHad() {
        val kit = id("Trail weekend kit")
        show(demo("Trail weekend kit") { it.copy(dpdPostcode = null) }) {
            isGuest = true
            postcodesGiven = setOf(kit)
        }
        open(kit)
        assertTrue(textExists(dpd))
        assertFalse(exists(PAGE_POSTCODE_MORE))
    }

    /** One whose lookup had none is asked for it, as before. */
    @Test
    fun aPageAsksForThePostcodeALookupWithoutAnAccountHadNot() {
        val kit = id("Trail weekend kit")
        show(demo("Trail weekend kit") { it.copy(dpdPostcode = null) }) { isGuest = true }
        open(kit)
        assertTrue(exists(PAGE_POSTCODE_MORE))
    }

    @Test
    fun theReaderIsAskedForTheHouseNumberWhileTheParcelsLinkLacksIt() {
        val kit = DemoCards.parcel("Trail weekend kit").copy(carrier = CarrierId.TransOFlex, trackingNumber = "9000000001", dpdPostcode = null)
        pass(kit)
        assertTrue(textExists(localizer.text("detail.houseNumberAsked", mapOf("carrier" to "trans-o-flex"))))
        val action = localizer.text("detail.houseNumberAction")
        compose.onNode(hasText(action) and hasClickAction() and hasAnyAncestor(hasTestTag(PAGE_HOUSE_NUMBER))).performClick()
        compose.waitForIdle()
        assertEquals(listOf<CarrierId?>(null), edits)

        // Not on another's parcel, nor before a guest's lookup came back without it: its link never says what it has.
        readerLink = true
        compose.waitForIdle()
        assertFalse(exists(PAGE_HOUSE_NUMBER))
        readerLink = false
        guest = true
        compose.waitForIdle()
        assertFalse(exists(PAGE_HOUSE_NUMBER))
        passParcel = kit.copy(syncError = "carrier:input_required")
        compose.waitForIdle()
        assertTrue(exists(PAGE_HOUSE_NUMBER))
        guest = false
        // Nor once given.
        passParcel = kit.copy(trackingUrl = "https://www.trans-o-flex.com/sendungsverfolgung/tracking?ref=9000000001&type=ref&zip=10115&streetno=12a")
        compose.waitForIdle()
        assertFalse(exists(PAGE_HOUSE_NUMBER))
    }

    @Test
    fun refusedPhoneDigitsAreSaidWithTheirCarrierInPlaceOfTheErrorAndTheirEditOpensTheEditor() {
        val kit = DemoCards.parcel("Trail weekend kit")
        val refused = kit.copy(
            carrier = CarrierId.JAndTMx, trackingNumber = "JMX000000000001", dpdPostcode = null, phoneDigits = "0472",
            lastSyncedAt = kit.createdAt, syncStatus = SyncStatus.Error, syncError = "carrier:input_required",
            carrierData = CarrierData(routing = CarrierDataRouting(phoneDigitsRefused = CarrierPhoneDigitsRefused(CarrierId.JAndTMx))),
        )
        pass(refused)
        val name = identities.displayName(CarrierId.JAndTMx, AppLanguage.En)
        assertTrue(textExists("$name didn’t find this parcel with the phone digits 0472."))
        assertFalse(exists(PAGE_SYNC_ERROR))
        compose.onNode(hasText("Edit the digits") and hasClickAction() and hasAnyAncestor(hasTestTag(PAGE_PHONE_DIGITS_REFUSED))).performClick()
        compose.waitForIdle()
        assertEquals(listOf<CarrierId?>(null), edits)

        // Only its owner's to correct, while the parcel is on its way.
        passParcel = refused.copy(archivedAt = archivedTime)
        compose.waitForIdle()
        assertFalse(exists(PAGE_PHONE_DIGITS_REFUSED))
        passParcel = refused
        readerLink = true
        compose.waitForIdle()
        assertFalse(exists(PAGE_PHONE_DIGITS_REFUSED))
    }

    @Test
    fun theReaderIsToldTheCarrierShowsItsScansWithThePhoneDigitsAndAskedForThem() {
        val kit = DemoCards.parcel("Trail weekend kit").copy(
            carrier = CarrierId.JAndTMx, trackingNumber = "JMX000000000001", dpdPostcode = null, phoneDigits = null,
        )
        assertTrue(kit.showsMoreWithPhoneDigits(CarrierCatalog.shared))
        pass(kit)
        val name = identities.displayName(CarrierId.JAndTMx, AppLanguage.En)
        assertTrue(textExists(localizer.text("detail.phoneDigitsShowsMore", mapOf("carrier" to name))))
        val action = localizer.text("detail.phoneDigitsAction")
        compose.onNode(hasText(action) and hasClickAction() and hasAnyAncestor(hasTestTag(PAGE_PHONE_DIGITS_MORE))).performClick()
        compose.waitForIdle()
        assertEquals(listOf<CarrierId?>(null), edits)
        assertFalse(exists(PAGE_POSTCODE_MORE))

        // Not on a parcel followed without an account, whose link never says if it has them, unless this phone noted that
        // its lookup went without any.
        guest = true
        compose.waitForIdle()
        assertFalse(exists(PAGE_PHONE_DIGITS_MORE))
        knowsPhoneDigits = true
        compose.waitForIdle()
        assertTrue(exists(PAGE_PHONE_DIGITS_MORE))
        knowsPhoneDigits = null
        guest = false
        readerLink = true
        compose.waitForIdle()
        assertFalse(exists(PAGE_PHONE_DIGITS_MORE))
        readerLink = false
        passParcel = kit.copy(archivedAt = archivedTime)
        compose.waitForIdle()
        assertFalse(exists(PAGE_PHONE_DIGITS_MORE))
        // Nor once given.
        passParcel = kit.copy(phoneDigits = "0472")
        compose.waitForIdle()
        assertFalse(exists(PAGE_PHONE_DIGITS_MORE))
    }

    /**
     * The postcode a guest's carrier refused shows on its page with the button to give another, and is counted once by
     * why it is asked, as the website counts it; an account's page counts nothing.
     */
    @Test
    fun aGuestsRefusedPostcodeShowsAndIsCounted() {
        val refused = DemoCards.parcel("Trail weekend kit").copy(
            dpdPostcode = "75001",
            carrierData = CarrierData(routing = CarrierDataRouting(postcodeRefused = CarrierPostcodeRefused(DemoCards.parcel("Trail weekend kit").carrier))),
        )
        pass(refused)
        assertTrue(exists(PAGE_POSTCODE))
        assertEquals(emptyList<String>(), asks)
        guest = true
        compose.waitForIdle()
        assertTrue(exists(PAGE_POSTCODE))
        assertEquals(listOf("refused"), asks)
        guest = false
    }

    /**
     * A JT number nobody answered for, which J&T China shows only with the last 4 digits of a phone: the page says so,
     * and its button opens the editor on J&T China, whose phone digits field shows. A postcode's suggestion keeps its
     * own words; a parcel with a scan, filed under a carrier or archived is suggested nothing.
     */
    @Test
    fun theCarrierANumberPointsToThatShowsItWithThePhoneDigitsIsSuggestedWithThem() {
        val suggested = DemoCards.unfound().copy(
            trackingNumber = "JT0805136742918",
            carrierData = CarrierData(routing = CarrierDataRouting(inputSuggested = CarrierInputSuggested(CarrierId.JAndTCn, CarrierInputSuggestedField.PhoneDigits))),
        )
        pass(suggested)
        val name = identities.displayName(CarrierId.JAndTCn, AppLanguage.En)
        assertTrue(textExists(localizer.text("detail.phoneDigitsSuggested", mapOf("carrier" to name))))
        assertFalse(textExists(localizer.text("detail.inputSuggested", mapOf("carrier" to name))))
        assertFalse(exists(PAGE_PHONE_DIGITS_MORE))
        compose.onNode(hasText(localizer.text("detail.phoneDigitsAction")) and hasClickAction() and hasAnyAncestor(hasTestTag(PAGE_PROMPT))).performClick()
        compose.waitForIdle()
        assertEquals(listOf<CarrierId?>(CarrierId.JAndTCn), edits)

        val relay = CarrierInputSuggested(CarrierId.MondialRelay, CarrierInputSuggestedField.DpdPostcode)
        passParcel = suggested.copy(trackingNumber = "99999990", carrierData = CarrierData(routing = CarrierDataRouting(inputSuggested = relay)))
        compose.waitForIdle()
        val relayName = identities.displayName(CarrierId.MondialRelay, AppLanguage.En)
        assertTrue(textExists(localizer.text("detail.inputSuggested", mapOf("carrier" to relayName))))
        compose.onNode(hasText(localizer.text("detail.inputNeededAction")) and hasClickAction() and hasAnyAncestor(hasTestTag(PAGE_PROMPT))).assertExists()

        val scan = TrackingEvent(
            id = UUID.nameUUIDFromBytes("${suggested.id}-scan".toByteArray()), packageId = suggested.id, stage = TrackingStage.InTransit,
            description = "In transit", occurredAt = DateParser.isoString(CAPTURED.minus(Duration.ofHours(2))),
        )
        for (answered in listOf(suggested.copy(trackingEvents = listOf(scan)), suggested.copy(carrier = CarrierId.JAndTCn), suggested.copy(archivedAt = archivedTime))) {
            passParcel = answered
            compose.waitForIdle()
            assertFalse(textExists(localizer.text("detail.phoneDigitsSuggested", mapOf("carrier" to name))))
        }
    }

    /** Moon lamp, its scans made up: each a day and 11 s after the last, each in a new place. */
    private fun generated(): Parcel {
        val lamp = DemoCards.parcel("Moon lamp")
        val start = CAPTURED.minus(Duration.ofDays(4))
        val moves = (0 until 4).map { step ->
            TrackingEvent(
                id = UUID.nameUUIDFromBytes("move-$step".toByteArray()), packageId = lamp.id, stage = TrackingStage.InTransit,
                description = "In transit", location = "Place $step", occurredAt = DateParser.isoString(start.plusSeconds(step * 86_111L)),
            )
        }
        return lamp.copy(trackingEvents = moves)
    }

    @Test
    fun aCarrierWritingItsTimelineAheadAddsOnlyTheSellerLineForADeliveryToThePass() {
        // The history's line says the rest are predictions; the pass, moving, says the same with or without them,
        // until the steps written ahead hold a delivery: then it adds the one line telling the reader to ask the seller.
        val lamp = DemoCards.parcel("Moon lamp").copy(carrier = CarrierId.Gzyl)
        fun words(): List<String> =
            compose.onAllNodes(SemanticsMatcher.keyIsDefined(SemanticsProperties.Text), useUnmergedTree = true).fetchSemanticsNodes().flatMap(::texts)
        // GZYL stands for a carrier that writes its route ahead and has no help page, whatever the catalog gives it.
        pass(lamp, identities = helpPageIdentities(CarrierId.Gzyl.rawValue to null))
        val plain = words()
        assertTrue(plain.isNotEmpty())

        passParcel = lamp.copy(writtenAheadBy = CarrierId.Gzyl)
        compose.waitForIdle()
        assertEquals(plain, words())

        val sorted = PlannedTrackingEvent(description = "Sorted", stage = TrackingStage.InTransit, occurredAt = "2026-10-27T07:00:00Z")
        passParcel = lamp.copy(writtenAheadBy = CarrierId.Gzyl, writtenAheadEvents = listOf(sorted))
        compose.waitForIdle()
        assertEquals(plain, words())

        val delivered = PlannedTrackingEvent(description = "Delivered", stage = TrackingStage.Delivered, occurredAt = "2026-10-28T07:00:00Z")
        passParcel = lamp.copy(writtenAheadBy = CarrierId.Gzyl, writtenAheadEvents = listOf(sorted, delivered))
        compose.waitForIdle()
        assertEquals(plain + "GZYL shows estimates rather than real scans. If you have any questions, contact the seller.", words())
        assertFalse(textExists("predictions"))
    }

    @Test
    fun aReturnTheCarrierStillScansOnItsWayBackIsSaidWhileTheServerHoldsIt() {
        val lamp = DemoCards.parcel("Moon lamp")
        // Returned, then carried back.
        fun scan(name: String, stage: TrackingStage, hoursAgo: Long) = TrackingEvent(
            id = UUID.nameUUIDFromBytes("${lamp.id}-$name".toByteArray()), packageId = lamp.id, stage = stage, description = name,
            occurredAt = DateParser.isoString(CAPTURED.minus(Duration.ofHours(hoursAgo))),
        )
        val back = lamp.copy(trackingEvents = lamp.trackingEvents + scan("Returned", TrackingStage.Returned, 3) + scan("Sorted", TrackingStage.InTransit, 1))
        val held = back.copy(carrierData = (back.carrierData ?: CarrierData()).copy(returnHeld = true))
        val line = "${identities.displayName(lamp.displayedCarrier, AppLanguage.En)} is still scanning it on its way back, so Peek keeps following it."
        pass(held)
        assertTrue(textExists(line))

        passParcel = back
        compose.waitForIdle()
        assertFalse(textExists(line))

        passParcel = held.copy(archivedAt = archivedTime)
        compose.waitForIdle()
        assertFalse(textExists(line))
    }

    @Test
    fun madeUpScansAreFlaggedAndSaidToSayNothingOfWhereTheParcelIs() {
        val parcel = generated()
        assertEquals(ParcelAttention.Generated, parcel.attention(CAPTURED))
        pass(parcel)
        assertTrue(textExists("These updates look generated"))
        assertTrue(textExists("Evenly spaced updates, each in a new place: most likely generated, not real scans."))

        passParcel = DemoCards.parcel("Moon lamp")
        compose.waitForIdle()
        assertFalse(textExists("These updates look generated"))
    }

    @Test
    fun aCustomsRequestIsFlaggedWithWhatItAsksForUntilALaterScanOrTheArchive() {
        val gift = DemoCards.parcel("Birthday gift")
        val asked = gift.scanned(TrackingStage.InTransit, "Duties are due.", RecipientAction.Duties)
        pass(asked)
        assertTrue(textExists("Import duties or taxes to pay"))
        // What customs asks for wins over the missed delivery its scan may also be.
        for ((action, words) in listOf(RecipientAction.TaxId to "Customs needs your tax number", RecipientAction.Documents to "Customs needs documents from you")) {
            passParcel = gift.scanned(TrackingStage.FailedAttempt, "Over to you.", action)
            compose.waitForIdle()
            assertTrue(textExists(words))
            assertFalse(textExists("Check the carrier’s next steps"))
        }

        val moved = TrackingEvent(
            id = UUID.nameUUIDFromBytes("${gift.id}-moved".toByteArray()), packageId = gift.id, stage = TrackingStage.InTransit,
            description = "Released by customs.", occurredAt = DateParser.isoString(CAPTURED.minus(Duration.ofMinutes(30))),
        )
        passParcel = asked.copy(trackingEvents = asked.trackingEvents + moved)
        compose.waitForIdle()
        assertFalse(textExists("Import duties or taxes to pay"))

        passParcel = asked.copy(archivedAt = archivedTime)
        compose.waitForIdle()
        assertFalse(textExists("Import duties or taxes to pay"))
    }

    @Test
    fun theCarriersPromptsAndMarksOpenTheEditorOnTheCarrierTheyName() {
        val gift = DemoCards.parcel("Birthday gift")
        show(
            demo("Birthday gift") {
                it.copy(carrierData = CarrierData(routing = CarrierDataRouting(inputNeeded = CarrierInputNeeded(CarrierId.Dpd, CarrierInputNeededField.DpdPostcode))))
            },
        )
        open(gift.id)
        compose.onNode(hasText("Add postcode") and hasClickAction() and hasAnyAncestor(hasTestTag(PAGE_PROMPT))).performClick()
        settle()
        assertEquals(gift.id to CarrierId.Dpd, editor())
        val first = deliveries.carrierEditor?.id
        cancelEditor()

        compose.onNodeWithTag(PAGE_MARKS).performClick()
        settle()
        assertEquals(gift.id to null, editor())
        // Each a request of its own, as the iPhone's has its own id.
        assertNotEquals(first, deliveries.carrierEditor?.id)
    }

    @Test
    fun theProvidersPromptOpensTheEditor() {
        val gift = DemoCards.parcel("Birthday gift")
        show(
            demo("Birthday gift") {
                it.copy(carrierData = CarrierData(routing = CarrierDataRouting(providerInputNeeded = ProviderInputNeeded("Example Post", ProviderInputNeededField.DpdPostcode))))
            },
        )
        open(gift.id)
        button("Add postcode").performClick()
        settle()
        assertEquals(gift.id to null, editor())
    }

    // The pickup card.

    private val trainers get() = id("New trainers")

    @Test
    fun whileTheParcelWaitsItsPickupPointHasACardWhoseDirectionsOpenGoogleMaps() {
        show()
        open(trainers)
        compose.onNodeWithTag(PAGE_PICKUP).performScrollTo()
        assertEquals(listOf("Pickup point", "Kiosk im Hauptbahnhof", "Bahnhofplatz 15, 8001 Zürich"), texts(node(PAGE_PICKUP_POINT)))
        // A card says where, so the facts don't.
        assertTrue(exists(PAGE_FACTS))
        assertEquals(0, compose.onAllNodes(hasText("Pickup point") and hasAnyAncestor(hasTestTag(PAGE_FACTS)), useUnmergedTree = true).fetchSemanticsNodes().size)
        assertTrue(textExists("0.9 kg"))

        compose.onNodeWithTag(PAGE_PICKUP_DIRECTIONS).performClick()
        compose.waitForIdle()
        assertEquals(listOf("parcel-pickup-directions"), source.actions.filter { it.startsWith("parcel-pickup") })
        val started = opened()
        assertEquals(Intent.ACTION_VIEW, started?.action)
        assertEquals("https://www.google.com/maps/dir/?api=1&destination=Kiosk%20im%20Hauptbahnhof%2C%20Bahnhofplatz%2015%2C%208001%20Z%C3%BCrich", started?.dataString)
    }

    @Test
    fun aPointWithoutAnAddressIsSearchedForAndHasNoCopy() {
        show(demo("New trainers") { it.copy(carrierData = it.carrierData!!.copy(pickupPoint = "  Example Kiosk & Co\n")) })
        open(trainers)
        compose.onNodeWithTag(PAGE_PICKUP).performScrollTo()
        assertEquals(listOf("Pickup point", "Example Kiosk & Co"), texts(node(PAGE_PICKUP_POINT)))
        assertFalse(exists(PAGE_PICKUP_COPY))
        assertEquals(listOf("Show on map"), texts(node(PAGE_PICKUP_DIRECTIONS)))
        compose.onNodeWithTag(PAGE_PICKUP_DIRECTIONS).performClick()
        compose.waitForIdle()
        assertEquals("https://www.google.com/maps/search/?api=1&query=Example%20Kiosk%20%26%20Co", opened()?.dataString)
    }

    @Test
    fun withoutAPointOrOnceCollectedThereIsNoCard() {
        show(demo("New trainers") { it.copy(carrierData = it.carrierData!!.copy(pickupPoint = " \n ")) })
        open(trainers)
        assertFalse(exists(PAGE_PICKUP))

        // Collected, the point is a fact.
        open(id("Art print"))
        assertFalse(exists(PAGE_PICKUP))
        assertTrue(textExists("Picked up at"))
        assertTrue(textExists("Paketshop Stadelhofen\nStadelhoferstrasse 8, 8001 Zürich"))
    }

    /** As PickupPointCard.test.tsx: under the address, kept true while the page is open, and counted once. */
    @Test
    fun thePointsCardSaysWhenItIsOpenAndKeepsItTrueWhileThePageIsOpenCountedOnce() {
        PickupHoursShown.reset()
        now = Instant.parse("2026-10-29T17:58:30Z")
        show(demo("New trainers") { it.copy(pickupHours = DemoCards.pickupHours) })
        open(trainers)
        val place = listOf("Pickup point", "Kiosk im Hauptbahnhof", "Bahnhofplatz 15, 8001 Zürich")
        assertEquals(place + "Open today until 19:00", texts(node(PAGE_PICKUP_POINT)))
        now = now.plusSeconds(120)
        compose.mainClock.advanceTimeBy(60_000)
        compose.waitForIdle()
        assertEquals(place + "Closed now, opens tomorrow at 08:00", texts(node(PAGE_PICKUP_POINT)))
        assertEquals(1, source.actions.count { it == "parcel-pickup-hours-shown" })
        PickupHoursShown.reset()
    }

    @Test
    fun thePointsCardSaysAndCountsNothingWhereTheCarrierTellsNoHours() {
        PickupHoursShown.reset()
        show()
        open(trainers)
        assertEquals(listOf("Pickup point", "Kiosk im Hauptbahnhof", "Bahnhofplatz 15, 8001 Zürich"), texts(node(PAGE_PICKUP_POINT)))
        assertEquals(0, source.actions.count { it == "parcel-pickup-hours-shown" })
    }

    /** Up to Android 12L nothing of the system's says so: TalkBack is told, as VoiceOver is. */
    @Test
    @Config(sdk = [31])
    fun beforeAndroid13TheCopyOfThePointIsReadOut() {
        show()
        open(trainers)
        val copy = compose.onNodeWithTag(PAGE_PICKUP_COPY)
        copy.performScrollTo()
        compose.assertAnnounced("Copied") { copy.performClick() }
    }

    @Test
    fun theCopyPutsThePointOnTheClipboardWithTheSuccessTapAndSaysCopiedForTwoSeconds() {
        show()
        open(trainers)
        val copy = compose.onNodeWithTag(PAGE_PICKUP_COPY)
        copy.performScrollTo()
        copy.assertContentDescriptionEquals("Copy address")
        compose.mainClock.autoAdvance = false
        copy.performClick()
        compose.mainClock.advanceTimeBy(100)
        assertEquals("Kiosk im Hauptbahnhof, Bahnhofplatz 15, 8001 Zürich", clipboard())
        assertEquals(hapticFeedbackConstant(SensoryFeedback.Success), shadowOf(rootView()).lastHapticFeedbackPerformed())
        val counted = source.actions.indexOf("parcel-pickup-copy")
        assertTrue(counted >= 0)
        assertEquals(DeliveryAnalytics.Outcome.Success, source.outcomes[counted])
        copy.assertContentDescriptionEquals("Copied")
        assertTrue(textExists("Copied"))
        // From Android 13 the system's overlay shows the copy and TalkBack hears it: the app says nothing more.
        compose.assertNothingAnnounced()

        compose.mainClock.advanceTimeBy(1_800)
        copy.assertContentDescriptionEquals("Copied")
        compose.mainClock.advanceTimeBy(200)
        copy.assertContentDescriptionEquals("Copy address")
        assertFalse(textExists("Copied"))

        // A second copy says it for 2 s from then, not until the first one's time is up as the iPhone's does.
        copy.performClick()
        compose.mainClock.advanceTimeBy(1_500)
        copy.performClick()
        compose.mainClock.advanceTimeBy(1_900)
        copy.assertContentDescriptionEquals("Copied")
        compose.mainClock.advanceTimeBy(200)
        copy.assertContentDescriptionEquals("Copy address")
        compose.mainClock.autoAdvance = true
        assertEquals(3, source.actions.count { it == "parcel-pickup-copy" })
    }

    @Test
    fun theButtonsShareTheCardsWidthAndAtTheLargestTextStandOneUnderTheOtherWithoutTheStorefront() {
        show()
        open(trainers)
        var card = bounds(PAGE_PICKUP)
        var directions = bounds(PAGE_PICKUP_DIRECTIONS)
        var copy = bounds(PAGE_PICKUP_COPY)
        // The storefront's 40 and 12 beside it.
        assertEquals(16f + 40f + 12f, (bounds(PAGE_PICKUP_POINT).left - card.left).value, 0.5f)
        assertEquals(directions.top.value, copy.top.value, 0.5f)
        assertEquals((directions.right - directions.left).value, (copy.right - copy.left).value, 1f)
        assertEquals(8f, (copy.left - directions.right).value, 1f)
        assertEquals(16f, (directions.left - card.left).value, 0.5f)
        assertEquals(16f, (card.right - copy.right).value, 0.5f)
        assertEquals(44f, (directions.bottom - directions.top).value, 0.5f)

        fontScale = 2f
        compose.waitForIdle()
        // The card's top row grows with the text, and the buttons go under the bottom of the screen.
        compose.onNodeWithTag(PAGE_PICKUP_COPY).performScrollTo()
        card = bounds(PAGE_PICKUP)
        directions = bounds(PAGE_PICKUP_DIRECTIONS)
        copy = bounds(PAGE_PICKUP_COPY)
        assertEquals(16f, (bounds(PAGE_PICKUP_POINT).left - card.left).value, 0.5f)
        assertEquals(8f, (copy.top - directions.bottom).value, 1f)
        for (button in listOf(directions, copy)) {
            assertEquals(16f, (button.left - card.left).value, 0.5f)
            assertEquals(16f, (card.right - button.right).value, 0.5f)
        }
    }

    @Test
    fun talkBackReadsThePointAsOneAndEachButtonByWhatItDoes() {
        show()
        open(trainers)
        val parts = compose.onAllNodes(hasAnyAncestor(hasTestTag(PAGE_PICKUP))).fetchSemanticsNodes()
            .filter { SemanticsProperties.Text in it.config || SemanticsProperties.ContentDescription in it.config }
        assertEquals(
            listOf(
                listOf("Pickup point", "Kiosk im Hauptbahnhof", "Bahnhofplatz 15, 8001 Zürich"),
                listOf("Directions"),
                listOf("Copy address"),
            ),
            parts.map { texts(it).ifEmpty { it.config.getOrNull(SemanticsProperties.ContentDescription).orEmpty() } },
        )
        for (button in parts.drop(1)) {
            assertEquals(Role.Button, button.config.getOrNull(SemanticsProperties.Role))
            assertTrue(SemanticsActions.OnClick in button.config)
        }
        assertFalse(SemanticsActions.OnClick in parts.first().config)
        // The copy's symbol and its hidden words say nothing more.
        assertEquals(listOf("Copy address"), node(PAGE_PICKUP_COPY).config[SemanticsProperties.ContentDescription])
        assertNull(node(PAGE_PICKUP_COPY).config.getOrNull(SemanticsProperties.Text))
    }

    // What the carrier says.

    /** `parcel` with a newer scan of `stage` saying `words`, an hour before the captures. */
    private fun Parcel.scanned(stage: TrackingStage, words: String, action: RecipientAction? = null): Parcel = copy(
        trackingEvents = trackingEvents + TrackingEvent(
            id = UUID.nameUUIDFromBytes("$id-latest".toByteArray()), packageId = id, stage = stage, description = words,
            occurredAt = DateParser.isoString(CAPTURED.minus(Duration.ofHours(1))), recipientAction = action,
        ),
    )

    private val gift get() = id("Birthday gift")

    @Test
    fun whatTheCarrierSaysItWaitsOnIsQuotedUnderItsNameAndReadAsOne() {
        show(demo("Birthday gift") { it.scanned(TrackingStage.FailedAttempt, "  Nobody was home. A notice was left.\n") })
        open(gift)
        assertTrue(textExists("Check the carrier’s next steps"))
        val note = node(PAGE_CARRIER_SAYS)
        assertEquals(listOf("What Chronopost says", "“Nobody was home. A notice was left.”"), texts(note))
        assertNull(note.config.getOrNull(SemanticsProperties.ContentDescription))
        assertFalse(SemanticsActions.OnClick in note.config)
    }

    @Test
    fun theWordsAreQuotedUnderTheCarrierThatToldThem() {
        show(
            demo("Birthday gift") {
                val failed = it.scanned(TrackingStage.FailedAttempt, "Nobody was home.")
                failed.copy(trackingEvents = failed.trackingEvents.dropLast(1) + failed.trackingEvents.last().copy(carrier = CarrierId.LaPoste))
            },
        )
        open(gift)
        assertEquals(listOf("What La Poste / Colissimo says", "“Nobody was home.”"), texts(node(PAGE_CARRIER_SAYS)))
    }

    @Test
    fun theCarrierSaysNothingWhereItsWordsAreBlankItWaitsOnNobodyOrTheParcelIsArchived() {
        var parcels = demo("Birthday gift") { it.scanned(TrackingStage.Exception, " \n ") }
        show(parcels)
        open(gift)
        // The flag still says it waits.
        assertTrue(exists(PAGE_PASS))
        assertFalse(exists(PAGE_CARRIER_SAYS))

        parcels = demo("Birthday gift") { it.scanned(TrackingStage.InTransit, "On its way.") }
        compose.runOnUiThread { source.parcels.value = parcels }
        settle()
        assertFalse(exists(PAGE_CARRIER_SAYS))

        // A scan asking for duties, whatever its stage.
        parcels = demo("Birthday gift") { it.scanned(TrackingStage.InTransit, "Duties are due.", RecipientAction.Duties) }
        compose.runOnUiThread { source.parcels.value = parcels }
        settle()
        assertEquals(listOf("What Chronopost says", "“Duties are due.”"), texts(node(PAGE_CARRIER_SAYS)))

        parcels = demo("Birthday gift") { it.scanned(TrackingStage.FailedAttempt, "Nobody was home.").copy(archivedAt = archivedTime) }
        compose.runOnUiThread { source.parcels.value = parcels }
        settle()
        assertFalse(exists(PAGE_CARRIER_SAYS))
    }

    // Who can give the carrier the right address.

    private val correctionPage = "https://www.laposte.fr/conseils-pratiques/erreur-adresse-incomplete"

    /** Birthday gift, whose carrier has a wrong address since a missed round, with a scan since that leaves it waiting. */
    private fun asked(who: DeliveryRequestWho, url: String? = null, until: String? = null, carrier: CarrierId? = CarrierId.LaPoste, change: (Parcel) -> Parcel = { it }) =
        demo("Birthday gift") {
            val failed = it.scanned(TrackingStage.FailedAttempt, "Incorrect address")
            val request = DeliveryRequest(DeliveryRequestKind.Address, failed.trackingEvents.last().id, who, carrier, url, until)
            val since = TrackingEvent(
                id = UUID.nameUUIDFromBytes("${it.id}-since".toByteArray()), packageId = it.id, stage = TrackingStage.InTransit,
                description = "At the depot", occurredAt = DateParser.isoString(CAPTURED.minus(Duration.ofMinutes(20))),
            )
            change(failed.copy(trackingEvents = failed.trackingEvents + since, deliveryRequest = request))
        }

    private fun put(parcels: List<Parcel>) {
        compose.runOnUiThread { source.parcels.value = parcels }
        settle()
    }

    private fun counts(action: String): List<String?> = source.actions.indices.filter { source.actions[it] == action }.map { source.reasons[it] }

    @Test
    fun aWrongAddressIsFlaggedWithWhoCanCorrectItItsPageAndTheScanThatAsks() {
        DeliveryRequestShown.reset()
        show(asked(DeliveryRequestWho.Recipient, correctionPage, until = DateParser.isoString(CAPTURED.plus(Duration.ofHours(3)))))
        open(gift)
        assertTrue(textExists("The address is wrong or incomplete"))
        assertFalse(textExists("Check the carrier’s next steps"))
        assertTrue(textExists("You can correct it at La Poste / Colissimo until midnight tonight. Peek can’t pass an address on."))
        assertEquals(listOf("What Chronopost says", "“Incorrect address”"), texts(node(PAGE_CARRIER_SAYS)))
        assertTrue(bounds(PAGE_REQUEST).top < bounds(PAGE_CARRIER_SAYS).top)
        assertEquals(listOf<String?>("recipient"), counts("parcel-delivery-request-shown"))

        compose.onNodeWithTag(REQUEST_LINK).performScrollTo().performClick()
        settle()
        assertEquals(correctionPage, opened()?.dataString)
        assertEquals(listOf<String?>("recipient"), counts("parcel-delivery-request-open"))
        assertTrue(textExists("Get help from La Poste / Colissimo"))

        // Past the last moment, the carrier or the shop, with the carrier's help page; a line of its own.
        put(asked(DeliveryRequestWho.Recipient, correctionPage, until = DateParser.isoString(CAPTURED.minus(Duration.ofMinutes(1)))))
        assertTrue(textExists("Contact La Poste / Colissimo or the shop. Peek can’t pass an address on."))
        compose.onNodeWithTag(REQUEST_LINK).performScrollTo().performClick()
        settle()
        assertEquals(identities.catalog.helpUrl(CarrierId.LaPoste, AppLanguage.En), opened()?.dataString)
        assertEquals(listOf<String?>("recipient", "contact"), counts("parcel-delivery-request-shown"))
        assertEquals(listOf<String?>("recipient", "contact"), counts("parcel-delivery-request-open"))

        // Only the sender: nowhere to go on to.
        put(asked(DeliveryRequestWho.Sender))
        assertTrue(textExists("Only the sender can correct it. Tell the shop now."))
        assertFalse(textExists("Peek can’t pass an address on."))
        assertFalse(exists(REQUEST_LINK))
        DeliveryRequestShown.reset()
    }

    @Test
    fun aWrongAddressIsNoLongerSaidOnceDeliveredArchivedOrOnItsWayBack() {
        show(asked(DeliveryRequestWho.Contact, carrier = null))
        open(gift)
        assertTrue(textExists("Contact the carrier or the shop. Peek can’t pass an address on."))
        assertFalse(exists(REQUEST_LINK))
        val changes = listOf<(Parcel) -> Parcel>(
            { it.copy(archivedAt = archivedTime) },
            { it.copy(markedDeliveredAt = DateParser.isoString(CAPTURED)) },
            { it.copy(returnScan = it.deliveryRequest!!.scan) },
        )
        for (change in changes) {
            put(asked(DeliveryRequestWho.Contact, change = change))
            assertTrue(exists(PAGE_PASS))
            assertFalse(exists(PAGE_REQUEST))
            assertFalse(textExists("The address is wrong or incomplete"))
        }
    }

    // The facts.

    @Test
    fun theImportChargesOwedLinkTheCarriersPageToPayThem() {
        ImportChargesShown.reset()
        val page = "https://www.laposte.fr/frais-douane/TEST00000001"
        fun charged(url: String, paid: Boolean? = null) = demo("Moon lamp") {
            it.copy(carrierData = (it.carrierData ?: CarrierData()).copy(importCharges = ImportCharges(currency = "EUR", customs = 23.41, paid = paid, paymentUrl = url)))
        }
        show(charged(page))
        open(id("Moon lamp"))
        compose.onNodeWithTag(PAY_LINK).performScrollTo()
        assertEquals(1, buttons("Pay online at La Poste / Colissimo"))
        compose.onNodeWithTag(PAY_LINK).performClick()
        settle()
        assertEquals(page, opened()?.dataString)
        assertEquals(1, counts("parcel-import-charges-shown").size)
        assertEquals(1, counts("parcel-import-charges-open").size)

        for (parcels in listOf(charged(page, paid = true), charged("https://www.laposte.fr.example.com/pay"))) {
            put(parcels)
            assertTrue(exists(PAGE_FACTS))
            assertFalse(exists(PAY_LINK))
        }
        ImportChargesShown.reset()
    }

    @Test
    fun theFactsAreTheCarriersInThePagesOrder() {
        val charges = ImportCharges(currency = "EUR", customs = 23.41)
        val parcels = demo("Moon lamp") {
            it.copy(
                carrierData = (it.carrierData ?: CarrierData()).copy(
                    importCharges = charges, pickupPoint = "Example Kiosk\nSample Street 1", receiverName = " A. Reader ",
                    weightKg = 1.25, dimensionsText = "30 × 20 × 10 cm",
                ),
            )
        }
        show(parcels)
        val lamp = parcels.first { it.id == id("Moon lamp") }
        open(lamp.id)
        compose.onNodeWithTag(PAGE_FACTS).performScrollTo()
        val values = listOf(localizer.importCharges(lamp)!!.text, "Example Kiosk\nSample Street 1", "A. Reader", "1.25 kg", "30 × 20 × 10 cm")
        val labels = listOf("Import charges", "Pickup point", "Recipient", "Weight", "Dimensions")
        val tops = (labels + values).map { text ->
            compose.onNode(hasText(text) and hasAnyAncestor(hasTestTag(PAGE_FACTS)), useUnmergedTree = true).getBoundsInRoot().top.value
        }
        // Each label above its value, and each fact under the one before.
        for (index in labels.indices) assertTrue("${labels[index]} above its value", tops[index] < tops[labels.size + index])
        assertEquals(tops.take(labels.size), tops.take(labels.size).sorted())
    }

    // As ParcelDetail.shipment.test.tsx: each line counted once that day, however often the page opens.
    @Test
    fun aDeliveredParcelNamesWhoTookItAndWhereItWasAddressedToCountedOnce() {
        ReceivedByShown.reset()
        DeliveryAddressShown.reset()
        fun counts() = listOf("parcel-received-by-shown", "parcel-delivery-address-shown").map { action -> source.actions.count { it == action } }
        show(demo("Moon lamp") {
            it.copy(
                carrierData = CarrierData(receiverAddress = "Sample Street 1\n9999 Sampletown", signedBy = "N. Example"),
                trackingEvents = it.trackingEvents.map { event -> event.copy(stage = TrackingStage.Delivered) },
            )
        })
        open(id("Kind of Blue"))
        assertEquals(listOf(0, 0), counts())
        repeat(2) {
            open(id("Moon lamp"))
            for (text in listOf("Received by", "N. Example", "Delivery address", "Sample Street 1\n9999 Sampletown")) assertTrue(text, textExists(text))
            assertEquals(listOf(1, 1), counts())
            open(id("Kind of Blue"))
        }
        ReceivedByShown.reset()
        DeliveryAddressShown.reset()
    }

    @Test
    fun withoutCarrierDataThereAreNoFactsAndTheSampleHasItsOwn() {
        show(demo("Moon lamp") { it.copy(carrierData = null) })
        open(id("Moon lamp"))
        assertTrue(exists(PAGE_PASS))
        assertFalse(exists(PAGE_FACTS))

        compose.runOnUiThread { deliveries.openSample() }
        settle()
        assertTrue(exists(PAGE_FACTS))
        assertTrue(textExists("Picked up at"))
        assertTrue(textExists("0.9 kg"))
        assertFalse(exists(PAGE_CARRIER_HINT))
        assertFalse(exists(PAGE_SYNC_ERROR))
    }

    // Where no carrier is asked.

    @Test
    fun anAmazonLogisticsParcelSaysWhereItIsTrackedAndOffersNoOtherCarrier() {
        show(demo("Moon lamp") { it.copy(carrier = CarrierId.AmazonLogistics, syncStatus = SyncStatus.Error, syncError = "carrier:not_found") })
        open(id("Moon lamp"))
        compose.onNodeWithTag(PAGE_CARRIER_HINT).performScrollTo()
        assertTrue(textExists("Amazon Logistics deliveries are usually tracked in Your Orders on Amazon."))
        assertEquals(0, buttons("Change carrier"))
        // The hint, rather than why the last check failed.
        assertFalse(exists(PAGE_SYNC_ERROR))
        // The bundled catalog says nothing of the guides: the hint alone.
        assertFalse(exists(PAGE_AMAZON_GUIDE))
    }

    /** Where the server serves its guides, the Amazon guide under the hint. */
    @Test
    fun anAmazonLogisticsParcelLinksTheGuideWhereTheServerServesIt() {
        show(demo("Moon lamp") { it.copy(carrier = CarrierId.AmazonLogistics) }, identities = guideIdentities)
        open(id("Moon lamp"))
        compose.onNodeWithTag(PAGE_CARRIER_HINT).performScrollTo()
        assertTrue(textExists("Amazon Logistics deliveries are usually tracked in Your Orders on Amazon."))
        assertTrue(exists(PAGE_AMAZON_GUIDE))
    }

    @Test
    fun anAmazonShippingParcelWhoseHistoryIsGoneSaysSoAndOffersNoOtherCarrier() {
        show(demo("Moon lamp") { it.copy(carrier = CarrierId.AmazonShipping, syncStatus = SyncStatus.Error, syncError = "amazon_shipping_history_expired") })
        open(id("Moon lamp"))
        compose.onNodeWithTag(PAGE_CARRIER_HINT).performScrollTo()
        assertTrue(textExists("Amazon no longer provides this parcel’s tracking history."))
        assertEquals(0, buttons("Change carrier"))
        assertFalse(exists(PAGE_SYNC_ERROR))
    }

    /** The app's catalog with UPS followed through its site only, which none is but Amazon Logistics. */
    private val linkOnlyUps: CarrierIdentities by lazy {
        val bundled = SharedResources.text("CarrierCatalog.json")
        val ups = Regex("\"ups\":\\s*\\{[^}]*?\"tracking\":\\s*\\{\\s*\"mode\":\\s*\"automatic\"").find(bundled)!!
        val changed = bundled.replaceRange(ups.range, ups.value.replace("\"automatic\"", "\"link-only\""))
        runBlocking { CarrierIdentities.load(CarrierCatalog(changed.encodeToByteArray())) }
    }

    @Test
    fun aCarrierPeekDoesNotAskSaysSoAndOffersTheReaderAnother() {
        assertFalse(linkOnlyUps.catalog.tracksAutomatically(CarrierId.Ups))
        val vinyl = DemoCards.parcel("Kind of Blue")
        var editable by mutableStateOf(true)
        var changes = 0
        compose.setContent {
            CardHost {
                CompositionLocalProvider(LocalCarrierIdentities provides linkOnlyUps) {
                    Column {
                        TrackingNotes(vinyl, editable, working = false, ink = Color.Blue, onEditCarrier = { changes++ }, onSwitch = { _, _ -> })
                    }
                }
            }
        }
        compose.waitForIdle()
        assertTrue(textExists("Automatic updates aren’t available for UPS yet."))
        button("Change carrier").performClick()
        compose.waitForIdle()
        assertEquals(1, changes)

        editable = false
        compose.waitForIdle()
        assertTrue(textExists("Automatic updates aren’t available for UPS yet."))
        assertEquals(0, buttons("Change carrier"))
    }

    // Why the last check failed.

    private fun Parcel.failing(code: String): Parcel = copy(syncStatus = SyncStatus.Error, syncError = code)

    @Test
    fun aCarriersSiteDownIsToldCalmlyOnTheCardAndThePageWithTheCarriersPage() {
        val vinyl = id("Kind of Blue")
        val outage = CarrierOutage(carrier = CarrierId.Ups, since = "2026-11-19T12:20:41Z", trackingUrl = "https://example.com/track?n=1")
        show(demo("Kind of Blue") { it.failing("carrier:transport").copy(carrierOutage = outage) })
        // The card says why no update comes, in place of the failed one.
        assertTrue(textExists("UPS’s tracking is having problems"))
        assertFalse(textExists("Couldn’t get the latest update"))

        open(vinyl)
        compose.onNodeWithTag(PAGE_CARRIER_OUTAGE).performScrollTo()
        assertTrue(textExists("UPS’s tracking is having problems right now. Your tracking will update as soon as it’s back."))
        assertFalse(exists(PAGE_SYNC_ERROR))
        compose.onNodeWithTag(PAGE_CARRIER_OUTAGE_LINK).performScrollTo().performClick()
        compose.waitForIdle()
        assertEquals("https://example.com/track?n=1", opened()?.dataString)
        assertTrue("parcel-carrier-link" in source.actions)
    }

    // As the web and the iPhone say it: Peek can't check this carrier, whose own page for the number is linked once.
    @Test
    fun aCarrierThatRefusesEveryCheckIsSaidOnTheCardAndThePageWithOneLinkToItsPage() {
        CarrierRefusalShown.reset()
        val vinyl = id("Kind of Blue")
        val refusal = CarrierRefusal(carrier = CarrierId.Ups, since = "2026-11-19T12:20:41Z", trackingUrl = "https://example.com/track?n=1")
        show(demo("Kind of Blue") { it.failing("carrier:challenge").copy(carrier = CarrierId.Ups, carrierData = null, carrierRefusal = refusal) })
        assertTrue(textExists("Can’t check UPS right now"))
        assertFalse(textExists("Couldn’t get the latest update"))

        open(vinyl)
        compose.onNodeWithTag(PAGE_CARRIER_OUTAGE).performScrollTo()
        assertTrue(textExists("UPS isn’t answering Peek right now."))
        assertFalse(textExists("UPS’s tracking is having problems"))
        assertFalse(exists(PAGE_SYNC_ERROR))
        // The number has no second link to the same page.
        assertFalse(exists(PAGE_CARRIER_LINK))
        compose.onNodeWithTag(PAGE_CARRIER_OUTAGE_LINK).performScrollTo().performClick()
        compose.waitForIdle()
        assertEquals("https://example.com/track?n=1", opened()?.dataString)
        assertEquals("refusal", source.reasons[source.actions.indexOf("parcel-carrier-link")])
        // Once a day for the parcel, its card and its page together.
        assertEquals(1, source.actions.count { it == "carrier-refusal-shown" })
    }

    @Test
    fun aCarrierPickedByHandThatRefusesTheNumberStaysShownAndThePageSaysWhoHasNews() {
        val vinyl = id("Kind of Blue")
        val routing = CarrierDataRouting(servedElsewhere = CarrierServedElsewhere(picked = CarrierId.Inpost, carrier = CarrierId.Aliexpress))
        show(demo("Kind of Blue") { it.copy(carrier = CarrierId.Inpost, carrierData = CarrierData(activeTrackingCarrier = CarrierId.Aliexpress, routing = routing)) })
        open(vinyl)
        val inpost = identities.displayName(CarrierId.Inpost, AppLanguage.En)
        val aliexpress = identities.displayName(CarrierId.Aliexpress, AppLanguage.En)
        compose.onNodeWithTag(PAGE_PICKED_CARRIER_SILENT).performScrollTo()
        assertTrue(textExists("You picked $inpost, but only $aliexpress has news about this parcel."))
        assertFalse(exists(PAGE_SYNC_ERROR))

        // Filed back under the carrier that has news, the note no longer applies.
        compose.runOnUiThread { source.parcels.value = source.parcels.value.map { if (it.id == vinyl) it.copy(carrier = CarrierId.Aliexpress) else it } }
        compose.waitForIdle()
        assertFalse(exists(PAGE_PICKED_CARRIER_SILENT))
    }

    @Test
    fun aCarrierWaitingOnTheReaderIsToldOnTheCardThoughItsSiteIsDown() {
        val outage = CarrierOutage(carrier = CarrierId.Ups, since = "2026-11-19T12:20:41Z", trackingUrl = "https://example.com/track?n=1")
        show(demo("Birthday gift") { it.scanned(TrackingStage.FailedAttempt, "Nobody was home.").failing("carrier:transport").copy(carrierOutage = outage) })
        assertTrue(textExists("Check the carrier’s next steps"))
        assertFalse(textExists("UPS’s tracking is having problems"))
    }

    @Test
    fun aCarriersSiteDownWithoutAWebPageIsToldWithoutALink() {
        val outage = CarrierOutage(carrier = CarrierId.Ups, since = "2026-11-19T12:20:41Z", trackingUrl = "javascript:alert(1)")
        show(demo("Kind of Blue") { it.failing("carrier:transport").copy(carrierOutage = outage) })
        open(id("Kind of Blue"))
        compose.onNodeWithTag(PAGE_CARRIER_OUTAGE).performScrollTo()
        assertFalse(exists(PAGE_CARRIER_OUTAGE_LINK))
    }

    @Test
    fun aFailedCheckSaysWhyInTheAppsWordsAndOffersNothingWhereNothingHelps() {
        val vinyl = id("Kind of Blue")
        show()
        open(vinyl)
        assertFalse(exists(PAGE_SYNC_ERROR))
        val codes = listOf(
            "carrier:input_required", "carrier:invalid_input", "carrier:several_parcels", "carrier:placeholder_number",
            "carrier:maintenance", "carrier:rate_limited", "carrier:challenge", "carrier:transport", "carrier:budget",
            "carrier:not_found", "carrier:schema", "carrier:indeterminate", "carrier:something_new", "network",
        )
        for (code in codes) {
            compose.runOnUiThread { source.parcels.value = demo("Kind of Blue") { it.failing(code) } }
            settle()
            assertEquals(code, listOf(localizer.trackingFailureMessage(code)), texts(node(PAGE_SYNC_ERROR)))
            // UPS asks for nothing more, and the number is its own.
            for (text in listOf("Update tracking details", "Change carrier")) assertEquals(code, 0, buttons(text))
        }
        assertEquals(
            "The carrier hasn’t found this shipment yet. Check the tracking details or try again later.",
            localizer.trackingFailureMessage("carrier:not_found"),
        )
    }

    /** A carrier with no page, as KTD stands for whatever the catalog gives it: no failure sends the reader to its website. */
    @Test
    fun aFailedCheckOfACarrierWithoutAPageDoesntSendTheReaderToItsWebsite() {
        val ktd = CarrierId("ktd")
        val pageless = pageIdentities(ktd.rawValue to mapOf("trackingUrlTemplate" to null, "trackingSearchUrl" to null, "helpUrl" to null))
        assertFalse(pageless.catalog.hasWebsite(ktd))
        show(demo("Kind of Blue") { it.copy(carrier = ktd, carrierData = null).failing("carrier:challenge") }, identities = pageless)
        open(id("Kind of Blue"))
        compose.onNodeWithTag(PAGE_SYNC_ERROR).performScrollTo()
        assertEquals(listOf("Automatic tracking is temporarily blocked. Peek will try again later."), texts(node(PAGE_SYNC_ERROR)))
        compose.runOnUiThread { source.parcels.value = demo("Kind of Blue") { it.copy(carrier = ktd, carrierData = null).failing("carrier:schema") } }
        settle()
        assertEquals(listOf("The carrier’s latest update is unavailable. Peek will try again automatically."), texts(node(PAGE_SYNC_ERROR)))
    }

    @Test
    fun aParcelWithNoScansWhoseCarrierCouldNotBeReachedSaysPeekKeepsTryingAndOffersNothing() {
        val vinyl = id("Kind of Blue")
        show(demo("Kind of Blue") { it.copy(trackingEvents = emptyList()).failing("carrier:transport") })
        open(vinyl)
        compose.onNodeWithTag(PAGE_SYNC_ERROR).performScrollTo()
        assertEquals(listOf("UPS couldn’t be reached yet. Peek keeps trying."), texts(node(PAGE_SYNC_ERROR)))
        assertTrue(textExists("Waiting for UPS"))
        for (text in listOf("Update tracking details", "Change carrier", "Delete permanently")) assertEquals(text, 0, buttons(text))
    }

    @Test
    fun aNumberItsCarrierHasNotKnownForTwoDaysOffersTheChangeAndTheDelete() {
        show(demo("Birthday gift") { it.failing("carrier:number_unknown") })
        open(gift)
        compose.onNodeWithTag(PAGE_SYNC_ERROR).performScrollTo()
        assertEquals(
            listOf("The carrier doesn’t know this number yet. A parcel from abroad can take days to show up."),
            texts(node(PAGE_SYNC_ERROR)),
        )
        assertEquals(0, buttons("Update tracking details"))
        button("Change carrier").performScrollTo().performClick()
        settle()
        assertEquals(gift to null, editor())
        cancelEditor()

        // Delete asks as the ••• menu's does.
        button("Delete permanently").performScrollTo().performClick()
        settle()
        assertTrue(exists(DELETE_POPOVER))
        assertEquals(gift, deliveries.deleting?.parcelId)
        assertEquals(true, deliveries.deleting?.fromPage)
        compose.onNodeWithTag(DELETE_CONFIRM).performClick()
        settle()
        assertEquals(listOf(gift), source.deleted)
    }

    @Test
    fun aNumberItsCarrierHoldsButShowsNoTrackingForSaysSoWithTheSameOffers() {
        show(demo("Birthday gift") { it.failing("carrier:tracking_withheld") })
        open(gift)
        compose.onNodeWithTag(PAGE_SYNC_ERROR).performScrollTo()
        assertEquals(
            listOf("The carrier doesn’t show tracking for this number. Check it, choose another carrier or delete the parcel."),
            texts(node(PAGE_SYNC_ERROR)),
        )
        assertEquals(0, buttons("Update tracking details"))
        assertEquals(1, buttons("Change carrier"))
        assertEquals(1, buttons("Delete permanently"))
    }

    @Test
    fun someoneElsesNumberItsCarrierHasNotKnownOffersOnlyTheDelete() {
        show(demo("Birthday gift") { it.failing("carrier:number_unknown") }) { viewerLinks = mapOf(gift to "link-0001") }
        open(gift)
        assertTrue(exists(PAGE_SYNC_ERROR))
        assertEquals(0, buttons("Change carrier"))
        assertEquals(1, buttons("Delete permanently"))
    }

    @Test
    fun detailsTheCarrierAskedForAreUpdatedInTheEditorWhereItIsTheCarrierAsked() {
        val kit = id("Trail weekend kit")
        val number = DemoCards.parcel("Trail weekend kit").trackingNumber
        assertTrue(CarrierCatalog.shared.requirements(CarrierId.Dpd, number).isNotEmpty())
        show(demo("Trail weekend kit") { it.failing("carrier:input_required") })
        open(kit)
        compose.onNodeWithTag(PAGE_SYNC_ERROR).performScrollTo()
        assertEquals(
            listOf("More information is needed to check this shipment. Update its tracking details or check the carrier’s website."),
            texts(node(PAGE_SYNC_ERROR)),
        )
        button("Update tracking details").performScrollTo().performClick()
        settle()
        assertEquals(kit to null, editor())
        assertEquals("detail.updateTrackingDetails", deliveries.carrierEditor?.asked)
        cancelEditor()

        compose.runOnUiThread { source.parcels.value = demo("Trail weekend kit") { it.failing("carrier:invalid_input") } }
        settle()
        assertEquals(1, buttons("Update tracking details"))

        // Another carrier follows it now: the details are not this one's to ask for.
        compose.runOnUiThread {
            source.parcels.value = demo("Trail weekend kit") {
                it.failing("carrier:invalid_input").copy(carrierData = (it.carrierData ?: CarrierData()).copy(activeTrackingCarrier = CarrierId.SwissPost))
            }
        }
        settle()
        assertTrue(exists(PAGE_SYNC_ERROR))
        assertEquals(0, buttons("Update tracking details"))
    }

    /** UPS's example number, whose shape and check digit are UPS's alone. */
    private val upsNumber = "1Z999AA10123456784"

    private fun refusedNumber(): List<Parcel> = demo("Birthday gift") { it.copy(trackingNumber = upsNumber).failing("carrier:refused_number") }

    @Test
    fun aRefusedNumberThatLooksLikeAnotherCarriersOffersTheSwitchAndTheChange() {
        assertEquals(CarrierId.Ups, CarrierCatalog.shared.claimingCarrier(upsNumber, besides = CarrierId.Chronopost))
        show(refusedNumber())
        open(gift)
        compose.onNodeWithTag(PAGE_SYNC_ERROR).performScrollTo()
        assertEquals(
            listOf("This carrier doesn’t issue tracking numbers like this one. It looks like one from UPS."),
            texts(node(PAGE_SYNC_ERROR)),
        )
        assertEquals(0, buttons("Update tracking details"))
        button("Change carrier").performScrollTo().performClick()
        settle()
        assertEquals(gift to null, editor())
        cancelEditor()

        button("Switch to UPS").performScrollTo().performClick()
        settle()
        assertEquals(listOf(gift to CarrierId.Ups), source.carrierChanges)
        assertFalse(exists(PAGE_SYNC_ERROR))
        assertFalse(deliveries.pageWorking(gift))
    }

    @Test
    fun aRefusedNumberNoOtherCarrierClaimsOffersOnlyTheChange() {
        val number = DemoCards.parcel("Birthday gift").trackingNumber
        assertNull(CarrierCatalog.shared.claimingCarrier(number, besides = CarrierId.Chronopost))
        show(demo("Birthday gift") { it.failing("carrier:refused_number") })
        open(gift)
        assertEquals(listOf(localizer.trackingFailureMessage("carrier:refused_number")), texts(node(PAGE_SYNC_ERROR)))
        assertEquals(0, compose.onAllNodes(hasText("Switch to", substring = true)).fetchSemanticsNodes().size)
        assertEquals(1, buttons("Change carrier"))
    }

    @Test
    fun theSwitchSavesOneChangeAtATimeWhileThePageWaits() {
        show(refusedNumber()) { changing = CompletableDeferred() }
        open(gift)
        val switch = compose.onNode(hasText("Switch to UPS"))
        switch.performScrollTo().performClick()
        settle()
        assertTrue(deliveries.pageWorking(gift))
        switch.assertIsNotEnabled()
        compose.onNodeWithTag(PAGE_BELL).assertIsNotEnabled()
        // A second one, however it comes, is not asked for: both would wait on the same answer, so once it comes only
        // the first was made.
        compose.runOnUiThread { deliveries.switchCarrierOnPage(gift, source.parcels.value.first { it.id == gift }, CarrierId.Ups) }
        compose.runOnUiThread { source.changing?.complete(Unit) }
        settle()
        assertEquals(listOf(gift to CarrierId.Ups), source.carrierChanges)
        assertFalse(deliveries.pageWorking(gift))
    }

    @Test
    fun aSwitchThatFailedSaysWhyAndCanBeTriedAgain() {
        show(refusedNumber()) { failure = IllegalStateException("No connection") }
        open(gift)
        button("Switch to UPS").performScrollTo().performClick()
        settle()
        compose.onNodeWithTag(ACTION_ERROR).assertExists()
        assertTrue(textExists("No connection"))
        compose.onNodeWithTag(ACTION_ERROR_CLOSE).performClick()
        settle()
        assertEquals(emptyList<Any>(), source.carrierChanges)
        compose.onNode(hasText("Switch to UPS")).assertIsEnabled()
    }

    @Test
    fun aSwitchToACarrierThatNeedsMoreOpensTheEditorOnIt() {
        assertTrue(CarrierCatalog.shared.requirements(CarrierId.Dpd, upsNumber).isNotEmpty())
        show(refusedNumber())
        open(gift)
        compose.runOnUiThread { deliveries.switchCarrierOnPage(gift, source.parcels.value.first { it.id == gift }, CarrierId.Dpd) }
        settle()
        assertEquals(gift to CarrierId.Dpd, editor())
        assertEquals(emptyList<Any>(), source.carrierChanges)
        assertFalse(deliveries.pageWorking(gift))
    }

    @Test
    fun someoneElsesParcelSaysWhyItsCheckFailedButOffersNothingToChange() {
        show(refusedNumber()) { viewerLinks = mapOf(gift to "link-0001") }
        open(gift)
        assertTrue(exists(PAGE_SYNC_ERROR))
        assertEquals(0, compose.onAllNodes(hasText("Switch to", substring = true)).fetchSemanticsNodes().size)
        assertEquals(0, buttons("Change carrier"))
        assertNotNull(source.viewerLink(source.parcels.value.first { it.id == gift }))
    }
}
