package com.plhery.peekdeliverytracker.ui.deliveries

import androidx.activity.ComponentActivity
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.test.SemanticsNodeInteraction
import androidx.compose.ui.test.assertIsEnabled
import androidx.compose.ui.test.assertIsNotEnabled
import androidx.compose.ui.test.assertTextEquals
import androidx.compose.ui.test.hasAnyAncestor
import androidx.compose.ui.test.hasTestTag
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.isHeading
import androidx.compose.ui.test.junit4.v2.createAndroidComposeRule
import androidx.compose.ui.test.onAllNodesWithTag
import androidx.compose.ui.test.onFirst
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.core.AuthUser
import com.plhery.peekdeliverytracker.core.AuthenticationState
import com.plhery.peekdeliverytracker.core.CarrierAskPicking
import com.plhery.peekdeliverytracker.core.CarrierAskSpot
import com.plhery.peekdeliverytracker.core.DateParser
import com.plhery.peekdeliverytracker.core.api.CarrierData
import com.plhery.peekdeliverytracker.core.api.CarrierDataRouting
import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.CarrierInputSuggested
import com.plhery.peekdeliverytracker.core.api.CarrierInputSuggestedField
import com.plhery.peekdeliverytracker.core.api.CarrierQuestion
import com.plhery.peekdeliverytracker.core.api.CarrierQuestionChoicesItem
import com.plhery.peekdeliverytracker.core.api.CarrierQuestionKind
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.TrackingEvent
import com.plhery.peekdeliverytracker.core.api.TrackingStage
import com.plhery.peekdeliverytracker.ui.PHONE
import com.plhery.peekdeliverytracker.ui.Recreation
import com.plhery.peekdeliverytracker.ui.RootHost
import java.io.IOException
import java.time.Duration
import java.util.UUID
import kotlinx.coroutines.CompletableDeferred
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * "Do you know who delivers it?" on the page of a parcel no carrier was found for (CarrierAsk.swift): the carriers it
 * offers, the one tapped asked at once and named meanwhile; the list behind a shared name, "Another carrier" and
 * "Choose the carrier", whose choice is asked once it has gone; the fields of a carrier that needs more; where it isn't
 * asked; what is counted; and the list through a window made again. On synthetic parcels.
 */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = PHONE)
class CarrierAskTest {
    @get:Rule
    val compose = createAndroidComposeRule<ComponentActivity>()

    private lateinit var source: FakeDeliveries
    private lateinit var deliveries: DeliveriesState

    private val reader = AuthenticationState.SignedIn(AuthUser(UUID(0, 10), email = "reader@example.com"))
    private val gift: Parcel get() = DemoCards.parcel("Birthday gift")
    private val lamp: Parcel get() = asking(DemoCards.threeCarriers)

    /** The page of `parcel`, the reader's own unless `session` or `prepare` says otherwise. */
    private fun show(
        parcel: Parcel = lamp,
        session: AuthenticationState = reader,
        recreation: Recreation? = null,
        prepare: FakeDeliveries.() -> Unit = {},
    ) {
        source = FakeDeliveries(listOf(gift, parcel), session).apply(prepare)
        compose.waitsForMaps()
        val content: @Composable () -> Unit = {
            CompositionLocalProvider(LocalDeliveriesState provides { deliveries = it }) {
                RootHost(state = session, source = source, identities = pinnedIdentities)
            }
        }
        if (recreation != null) recreation.setContent(content) else compose.setContent(content)
        compose.waitForIdle()
        open(parcel.id)
    }

    private fun open(id: UUID) {
        compose.runOnUiThread { deliveries.navigator.open(id) }
        settle()
    }

    private fun settle() {
        compose.mainClock.advanceTimeBy(1_000)
        compose.waitForIdle()
    }

    private fun exists(tag: String): Boolean = compose.onAllNodesWithTag(tag, useUnmergedTree = true).fetchSemanticsNodes().isNotEmpty()

    private fun answer(spot: CarrierAskSpot): SemanticsNodeInteraction = compose.onNodeWithTag(CARRIER_QUESTION_ANSWER + spot.rawValue)

    private fun tap(spot: CarrierAskSpot) {
        answer(spot).performScrollTo().performClick()
        settle()
    }

    /** `carrier`'s first row in the list, the one of the section on top where it has one. */
    private fun choose(carrier: CarrierId) {
        compose.onAllNodesWithTag(carrierPickerRowTag(carrier)).onFirst().performClick()
        settle()
    }

    private fun back() {
        compose.runOnUiThread { compose.activity.onBackPressedDispatcher.onBackPressed() }
        settle()
    }

    private fun says(text: String): Boolean =
        compose.onAllNodes(hasText(text) and hasAnyAncestor(hasTestTag(CARRIER_QUESTION)), useUnmergedTree = true).fetchSemanticsNodes().isNotEmpty()

    private fun current(id: UUID = lamp.id): Parcel = source.parcels.value.first { it.id == id }

    private fun update(id: UUID = lamp.id, change: (Parcel) -> Parcel) {
        compose.runOnUiThread { source.parcels.value = source.parcels.value.map { if (it.id == id) change(it) else it } }
        settle()
    }

    /** The action counted as `name`, each as "outcome reason spot", what it has of them. */
    private fun counted(name: String): List<String> = source.actions.indices.filter { source.actions[it] == name }
        .map { listOfNotNull(source.outcomes[it]?.rawValue, source.reasons[it], source.spots[it]).joinToString(" ") }

    private fun Parcel.scannedBy(carrier: CarrierId): Parcel = copy(
        carrier = carrier,
        trackingEvents = listOf(
            TrackingEvent(
                id = UUID(0, 77), packageId = id, stage = TrackingStage.InTransit, description = "Sorted at the depot",
                occurredAt = DateParser.isoString(CAPTURED.minus(Duration.ofHours(1))),
            ),
        ),
    )

    /** The parcel once its first check has ended with no carrier found. */
    private fun asking(question: CarrierQuestion): Parcel =
        DemoCards.unfound(question = question).copy(lastSyncedAt = DateParser.isoString(CAPTURED.minus(Duration.ofHours(1))))

    @Test
    fun theCarriersItsNumberFitsAreOfferedThenAnotherWithoutAWordOnWhichItIs() {
        show()
        compose.onNode(isHeading() and hasText("Do you know who delivers it?")).assertExists()
        answer(CarrierAskSpot.First).assertTextEquals("DPD Switzerland").assertIsEnabled()
        answer(CarrierAskSpot.Second).assertTextEquals("GLS")
        answer(CarrierAskSpot.Third).assertTextEquals("Mondial Relay")
        val other = answer(CarrierAskSpot.Other).assertTextEquals("Another carrier").fetchSemanticsNode()
        assertEquals(Role.Button, other.config.getOrNull(SemanticsProperties.Role))
        // The truck and the magnifying glass are drawn beside the names, and TalkBack hears the names alone.
        assertNull(other.config.getOrNull(SemanticsProperties.ContentDescription))
        assertFalse(exists(PAGE_PROMPT))
        assertFalse(exists(FEEDBACK_QUESTION))
        assertEquals(listOf("several"), counted("parcel-carrier-ask-shown"))
    }

    @Test
    fun theOneTappedIsAskedAtOnceAndNamedMeanwhile() {
        show { changing = CompletableDeferred() }
        tap(CarrierAskSpot.Third)
        answer(CarrierAskSpot.Third).assertTextEquals("Asking Mondial Relay…").assertIsNotEnabled()
        answer(CarrierAskSpot.First).assertTextEquals("DPD Switzerland").assertIsNotEnabled()
        answer(CarrierAskSpot.Other).assertIsNotEnabled()
        assertFalse(exists(CARRIER_ASK_PICKER))
        // A second tap meanwhile does nothing.
        tap(CarrierAskSpot.First)
        assertEquals(listOf("several third"), counted("parcel-carrier-ask-pick"))

        source.changing?.complete(Unit)
        settle()
        assertEquals(listOf(lamp.id to CarrierId.MondialRelay), source.carrierChanges)
        assertFalse("Its carrier is known: nothing is asked", exists(CARRIER_QUESTION))
        assertNull(source.pageWork.asking(lamp.id))
    }

    @Test
    fun aChangeThatFailsSaysSoAndTheQuestionStays() {
        show { failure = IOException("offline") }
        tap(CarrierAskSpot.First)
        assertTrue(exists(ACTION_ERROR))
        assertTrue(source.carrierChanges.isEmpty())
        assertNull(source.pageWork.asking(lamp.id))
        back()
        assertFalse(exists(ACTION_ERROR))
        answer(CarrierAskSpot.First).assertTextEquals("DPD Switzerland").assertIsEnabled()
    }

    @Test
    fun aNameSeveralCompaniesShareOpensTheListWithThemFirst() {
        show(asking(DemoCards.oneGuess))
        answer(CarrierAskSpot.First).assertTextEquals("Swiss Post")
        answer(CarrierAskSpot.Second).assertTextEquals("GLS")
        assertFalse(exists(CARRIER_QUESTION_ANSWER + CarrierAskSpot.Third.rawValue))
        tap(CarrierAskSpot.Second)
        assertTrue(exists(CARRIER_ASK_PICKER))
        compose.onNodeWithTag(carrierPickerHeaderTag("section:fits")).assertTextEquals("GLS")
        assertFalse("Only who shares the name is put first", exists(carrierPickerHeaderTag("section:used")))
        assertTrue(source.carrierChanges.isEmpty())

        choose(CarrierId.GlsFr)
        assertFalse(exists(CARRIER_ASK_PICKER))
        assertEquals(listOf(lamp.id to CarrierId.GlsFr), source.carrierChanges)
        assertEquals(listOf("guess"), counted("parcel-carrier-ask-shown"))
        assertEquals(listOf("guess second"), counted("parcel-carrier-ask-pick"))
    }

    @Test
    fun anotherCarrierIsChosenInTheListAndAskedOnceItHasGone() {
        show { changing = CompletableDeferred() }
        tap(CarrierAskSpot.Other)
        assertTrue(exists(CARRIER_ASK_PICKER))
        // The carriers of the reader's other parcels first.
        compose.onNodeWithTag(carrierPickerHeaderTag("section:used")).assertExists()
        choose(gift.carrier)
        assertFalse(exists(CARRIER_ASK_PICKER))
        answer(CarrierAskSpot.Other).assertTextEquals("Asking Chronopost…").assertIsNotEnabled()
        answer(CarrierAskSpot.First).assertTextEquals("DPD Switzerland")
        source.changing?.complete(Unit)
        settle()
        assertEquals(listOf(lamp.id to gift.carrier), source.carrierChanges)
        assertEquals(listOf("several other"), counted("parcel-carrier-ask-pick"))
    }

    @Test
    fun cancelLeavesTheListWithNothingAsked() {
        show()
        tap(CarrierAskSpot.Other)
        compose.onNodeWithTag(CARRIER_ASK_PICKER_CANCEL).performClick()
        settle()
        assertFalse(exists(CARRIER_ASK_PICKER))
        assertNull(deliveries.pickingCarrier)
        assertFalse(deliveries.modal)
        assertTrue(source.carrierChanges.isEmpty())
        answer(CarrierAskSpot.First).assertIsEnabled()
    }

    @Test
    fun whereNoCarrierFitsOneButtonOpensTheList() {
        show(asking(DemoCards.noCarrier))
        assertTrue(says("Peek doesn’t recognize this number: check it against the shipping email."))
        answer(CarrierAskSpot.Other).assertTextEquals("Choose the carrier")
        assertFalse(exists(CARRIER_QUESTION_ANSWER + CarrierAskSpot.First.rawValue))
        tap(CarrierAskSpot.Other)
        assertTrue(exists(CARRIER_ASK_PICKER))
        assertEquals(listOf("none"), counted("parcel-carrier-ask-shown"))
        assertEquals(listOf("none other"), counted("parcel-carrier-ask-pick"))
    }

    @Test
    fun afterAWeekThePageAsksToCheckTheNumberToo() {
        show(lamp.copy(createdAt = DateParser.isoString(CAPTURED.minus(Duration.ofDays(6)))))
        val week = "Still not found after a week: check the number with the sender."
        assertFalse(says(week))
        update { it.copy(createdAt = DateParser.isoString(CAPTURED.minus(Duration.ofDays(8)))) }
        assertTrue(says(week))
        assertTrue(says("Do you know who delivers it?"))
    }

    @Test
    fun aCarrierThatNeedsAPostcodeHasItsFieldsOpenedInstead() {
        show()
        tap(CarrierAskSpot.Second)
        assertTrue(source.carrierChanges.isEmpty())
        assertNull(source.pageWork.asking(lamp.id))
        assertTrue(exists(CHANGE_CARRIER_SHEET))
        assertEquals(CarrierId.GlsDe, deliveries.carrierEditor?.initialCarrier)
        assertTrue(exists(CHANGE_CARRIER_POSTCODE))
    }

    /** trans-o-flex shows a parcel only with its postcode and house number, which its link takes. The number is made up. */
    @Test
    fun aCarrierThatNeedsAHouseNumberHasItsFieldsOpenedInstead() {
        val question = CarrierQuestion(CarrierQuestionKind.Several, listOf(CarrierQuestionChoicesItem(carriers = listOf(CarrierId.TransOFlex))))
        show(asking(question).copy(trackingNumber = "9000000001"))
        tap(CarrierAskSpot.First)
        assertTrue(source.carrierChanges.isEmpty())
        assertTrue(exists(CHANGE_CARRIER_SHEET))
        assertEquals(CarrierId.TransOFlex, deliveries.carrierEditor?.initialCarrier)
    }

    @Test
    fun aCarrierChosenInTheListThatNeedsAPostcodeHasItsFieldsOpenedOnceTheListHasGone() {
        show(asking(DemoCards.oneGuess))
        tap(CarrierAskSpot.Second)
        choose(CarrierId.GlsDe)
        assertFalse(exists(CARRIER_ASK_PICKER))
        assertTrue(exists(CHANGE_CARRIER_SHEET))
        assertEquals(CarrierId.GlsDe, deliveries.carrierEditor?.initialCarrier)
        assertTrue(source.carrierChanges.isEmpty())
    }

    /** The carrier that would find the number with a postcode is offered with the others, and asks for it once tapped. */
    @Test
    fun aCarrierThatMayFindItWithAPostcodeAsksForItOnceTapped() {
        val routing = CarrierDataRouting(
            carrierQuestion = DemoCards.threeCarriers, inputSuggested = CarrierInputSuggested(CarrierId.Dpd, CarrierInputSuggestedField.DpdPostcode),
        )
        show(DemoCards.unfound().copy(carrierData = CarrierData(routing = routing)))
        assertFalse("The question stands in the prompt's place", exists(PAGE_PROMPT))
        tap(CarrierAskSpot.First)
        assertTrue(exists(CHANGE_CARRIER_SHEET))
        assertEquals(CarrierId.Dpd, deliveries.carrierEditor?.initialCarrier)
        assertTrue(source.carrierChanges.isEmpty())
    }

    @Test
    fun nothingIsAskedOfAParcelThatIsntTheReadersOrHasItsCarrier() {
        show { viewerLinks = mapOf(lamp.id to "https://example.com/viewer") }
        assertFalse("Another reader's link", exists(CARRIER_QUESTION))
        update { it.copy(archivedAt = DateParser.isoString(CAPTURED)) }
        assertFalse(exists(CARRIER_QUESTION))
        assertTrue(counted("parcel-carrier-ask-shown").isEmpty())
    }

    @Test
    fun nothingIsAskedOfAnArchivedParcel() {
        show()
        assertTrue(exists(CARRIER_QUESTION))
        update { it.copy(archivedAt = DateParser.isoString(CAPTURED)) }
        assertFalse(exists(CARRIER_QUESTION))
    }

    @Test
    fun theQuestionIsCountedOnceForAParcelAndKind() {
        show()
        update { it.copy(label = "Reading lamp") }
        assertEquals("A change of the parcel is no new question", listOf("several"), counted("parcel-carrier-ask-shown"))
        update { it.copy(carrierData = CarrierData(routing = CarrierDataRouting(carrierQuestion = DemoCards.noCarrier))) }
        assertEquals(listOf("several", "none"), counted("parcel-carrier-ask-shown"))
    }

    @Test
    fun aQuestionAskedWhileTheFirstCheckRunsIsCountedApart() {
        show(lamp.copy(lastSyncedAt = null))
        tap(CarrierAskSpot.Other)
        assertEquals(listOf("early-several"), counted("parcel-carrier-ask-shown"))
        assertEquals(listOf("early-several other"), counted("parcel-carrier-ask-pick"))
    }

    @Test
    fun whetherTheCarrierTappedHadTheParcelIsCountedOnceItsScansAreHere() {
        show()
        tap(CarrierAskSpot.First)
        assertTrue("Asked, and nothing heard yet", counted("parcel-carrier-ask-answered").isEmpty())
        update { it.scannedBy(CarrierId.Dpd) }
        assertEquals(listOf("success several first"), counted("parcel-carrier-ask-answered"))
        update { it.copy(label = "Reading lamp") }
        open(gift.id)
        open(lamp.id)
        assertEquals(1, counted("parcel-carrier-ask-answered").size)
    }

    @Test
    fun aParcelAnotherCarrierHadIsCountedAsAMiss() {
        show()
        tap(CarrierAskSpot.First)
        update { it.scannedBy(CarrierId.GlsDe) }
        assertEquals(listOf("error several first"), counted("parcel-carrier-ask-answered"))
    }

    /** The demo's scans are made up. */
    @Test
    fun theDemosScansCountNothing() {
        show(session = AuthenticationState.Demo)
        tap(CarrierAskSpot.First)
        update { it.scannedBy(CarrierId.Dpd) }
        assertTrue(counted("parcel-carrier-ask-answered").isEmpty())
    }

    /** A carrier found while the reader looks through the list takes the question and the list away. */
    @Test
    fun aCarrierFoundMeanwhileTakesTheListAway() {
        show()
        tap(CarrierAskSpot.Other)
        assertTrue(exists(CARRIER_ASK_PICKER))
        update { it.scannedBy(CarrierId.MondialRelay) }
        assertFalse(exists(CARRIER_ASK_PICKER))
        assertFalse(exists(CARRIER_QUESTION))
        assertNull(deliveries.pickingCarrier)
        assertFalse(deliveries.modal)
        assertTrue(source.carrierChanges.isEmpty())
    }

    @Test
    fun theListStaysThroughAWindowMadeAgainAndItsChoiceIsAsked() {
        val recreation = Recreation(compose)
        show(asking(DemoCards.oneGuess), recreation = recreation)
        tap(CarrierAskSpot.Second)
        recreation.recreate(parceled = true)
        compose.mainClock.autoAdvance = true
        settle()
        assertTrue(exists(CARRIER_ASK_PICKER))
        compose.onNodeWithTag(carrierPickerHeaderTag("section:fits")).assertTextEquals("GLS")
        choose(CarrierId.GlsFr)
        assertEquals(listOf(lamp.id to CarrierId.GlsFr), source.carrierChanges)
    }

    @Test
    fun theQuestionIsCountedOnceThroughAWindowMadeAgain() {
        val recreation = Recreation(compose)
        show(recreation = recreation)
        assertEquals(listOf("several"), counted("parcel-carrier-ask-shown"))
        recreation.recreate(parceled = true)
        compose.mainClock.autoAdvance = true
        settle()
        assertTrue(exists(CARRIER_QUESTION))
        assertEquals(listOf("several"), counted("parcel-carrier-ask-shown"))
    }

    @Test
    fun aWindowMadeAgainWhileACarrierIsAskedStillNamesIt() {
        val recreation = Recreation(compose)
        show(recreation = recreation) { changing = CompletableDeferred() }
        tap(CarrierAskSpot.Third)
        recreation.recreate()
        compose.mainClock.autoAdvance = true
        settle()
        answer(CarrierAskSpot.Third).assertTextEquals("Asking Mondial Relay…").assertIsNotEnabled()
        source.changing?.complete(Unit)
        settle()
        assertEquals(CarrierId.MondialRelay, current().carrier)
    }

    @Test
    fun whatAWindowKeepsOfTheListReadsBack() {
        val page = UUID(0, 5)
        listOf(
            CarrierPickRequest(page, "none", CarrierAskPicking(CarrierAskSpot.Other)),
            CarrierPickRequest(page, "early-guess", CarrierAskPicking(CarrierAskSpot.Second, "DHL", listOf(CarrierId.Dhl, CarrierId.DhlExpress))),
        ).forEach { assertEquals(it, CarrierPickRequest.from(it.saved)) }
        assertNull(CarrierPickRequest.from("$page\nnone\nfourth\n"))
    }
}
