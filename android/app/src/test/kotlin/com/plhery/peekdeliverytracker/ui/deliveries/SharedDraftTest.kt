package com.plhery.peekdeliverytracker.ui.deliveries

import androidx.activity.ComponentActivity
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.assertIsNotEnabled
import androidx.compose.ui.test.assertTextEquals
import androidx.compose.ui.test.hasContentDescription
import androidx.compose.ui.test.junit4.v2.createAndroidComposeRule
import androidx.compose.ui.test.onAllNodesWithTag
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performTextReplacement
import androidx.lifecycle.Lifecycle
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.core.AppClock
import com.plhery.peekdeliverytracker.core.AppLanguage
import com.plhery.peekdeliverytracker.core.AuthUser
import com.plhery.peekdeliverytracker.core.AuthenticationState
import com.plhery.peekdeliverytracker.core.CarrierCatalog
import com.plhery.peekdeliverytracker.core.Localizer
import com.plhery.peekdeliverytracker.core.ShareInbox
import com.plhery.peekdeliverytracker.core.SharedParcelDraft
import com.plhery.peekdeliverytracker.core.api.CarrierDetectionResponse
import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.ParcelOrder
import com.plhery.peekdeliverytracker.ui.PHONE
import com.plhery.peekdeliverytracker.ui.Recreation
import com.plhery.peekdeliverytracker.ui.RootHost
import com.plhery.peekdeliverytracker.ui.tabs.PeekTab
import java.io.IOException
import java.util.UUID
import kotlinx.coroutines.CompletableDeferred
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.rules.RuleChain
import org.junit.runner.RunWith
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * What another app shared, taken by the window (A-L08, A-SE09, B-D42): as the list appears and each time the window
 * comes back to the front, a fresh draft opens Add with its text and its name, counted ("parcel-share-received"), and
 * fills Add in place where it is up already (`fill(_:)`); the deliveries come forward for it from Passport or Friends,
 * and what stood over their list closes; an expired one or one already taken opens nothing, and the window made again
 * takes none twice. On synthetic numbers, the drafts in memory.
 */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = PHONE)
class SharedDraftTest {
    private val compose = createAndroidComposeRule<ComponentActivity>()

    @get:Rule
    val rules: RuleChain = RuleChain.outerRule(ZurichTime()).around(compose)

    private lateinit var source: FakeDeliveries
    private lateinit var deliveries: DeliveriesState
    private val defaults = MemoryDefaults()
    private val inbox = DeliveriesInbox(sharedDrafts = { ShareInbox.consume(defaults) }, sharedDraftWaiting = { ShareInbox.isPending(defaults) })
    private val localizer = Localizer(AppLanguage.En, variant = "android")
    private val shoes = ParcelOrderFixtures.shoes
    private val ups = "1Z999AA10123456784"
    private val second = "1Z999AA10123456793"
    private val third = "1Z999AA10123456800"
    private val reader = AuthenticationState.SignedIn(AuthUser(UUID(0, 11), email = "reader@example.com"))

    private fun show(recreation: Recreation? = null, withParcels: Boolean = false, orders: List<ParcelOrder> = emptyList()) {
        source = FakeDeliveries(if (withParcels) DemoCards.parcels() else emptyList(), reader)
        source.parcelOrdersClient.orders = orders
        val content: @Composable () -> Unit = {
            CompositionLocalProvider(LocalDeliveriesState provides { deliveries = it }) {
                RootHost(state = reader, source = source, inbox = inbox)
            }
        }
        if (recreation != null) recreation.setContent(content) else compose.setContent(content)
        settle()
    }

    private fun settle() {
        compose.mainClock.advanceTimeBy(1_000)
        compose.waitForIdle()
    }

    /** A draft saved by the share card, `age` seconds ago. */
    private fun share(text: String, label: String = "", age: Long = 0) {
        assertTrue(ShareInbox.save(SharedParcelDraft(label = label, trackingInput = text, createdAt = AppClock.now().minusSeconds(age)), defaults))
    }

    /** The window leaves the front and comes back to it. */
    private fun comeBack() {
        compose.activityRule.scenario.moveToState(Lifecycle.State.STARTED)
        compose.activityRule.scenario.moveToState(Lifecycle.State.RESUMED)
        settle()
    }

    private fun exists(tag: String): Boolean = compose.onAllNodesWithTag(tag, useUnmergedTree = true).fetchSemanticsNodes().isNotEmpty()

    /** The text a field holds, [under] the question too, where TalkBack doesn't reach it. */
    private fun fieldText(tag: String, under: Boolean = false): String? =
        compose.onNodeWithTag(tag, useUnmergedTree = under).fetchSemanticsNode().config.getOrNull(SemanticsProperties.EditableText)?.text

    private fun carrier(): String? =
        compose.onNodeWithTag(ADD_CARRIER).fetchSemanticsNode().config.getOrNull(SemanticsProperties.ContentDescription)?.joinToString()

    private fun received(): Int = source.actions.count { it == "parcel-share-received" }

    @Test
    fun aDraftWaitingAsTheListAppearsOpensAddWithItsTextAndNameSettledAndCounted() {
        share("Your parcel 1Z999AA10123456784 is on its way", label = "Desk lamp")
        show()
        assertTrue(exists(ADD_PARCEL))
        assertEquals("Your parcel 1Z999AA10123456784 is on its way", fieldText(ADD_TRACKING))
        assertEquals("Desk lamp", fieldText(ADD_NAME))
        assertEquals("UPS, ${localizer.text("add.detectedCarrier")}, ${localizer.text("add.line.change")}", carrier())
        assertEquals(1, received())
        assertEquals("add-parcel", source.views.last())
        assertFalse("Taken away", defaults.hasObject(forKey = ShareInbox.key))
    }

    @Test
    fun aLongDraftFillsAddWholeAndTheNumberNearItsEndIsFoundAndKeptOnce() {
        val end = " Your parcel 1Z999AA10123456784 is on its way."
        val text = "The parcel left the warehouse today. ".repeat(250).take(9_000 - end.length) + end
        assertEquals(9_000, text.length)
        share(text, label = "Desk lamp")
        show()
        assertEquals(text, fieldText(ADD_TRACKING))
        assertEquals("UPS, ${localizer.text("add.detectedCarrier")}, ${localizer.text("add.line.change")}", carrier())
        assertNull("The window keeps the text in Add's form alone", deliveries.addition?.draft)

        // Typed on, the field keeps it all.
        compose.onNodeWithTag(ADD_TRACKING).performTextReplacement("$text!")
        settle()
        assertEquals("$text!", fieldText(ADD_TRACKING))
    }

    @Test
    fun aDraftSavedWhileTheAppWasAwayOpensAddAsTheWindowComesBack() {
        show()
        assertNull(deliveries.addition)
        share("1Z999AA10123456784")
        comeBack()
        assertEquals("1Z999AA10123456784", fieldText(ADD_TRACKING))
        assertEquals("", fieldText(ADD_NAME))
        assertEquals(1, received())
    }

    /** ParcelListView's `ShareInbox.isPending()`: the deliveries come forward for the draft, as the window comes back. */
    @Test
    fun aDraftSavedWhilePassportOrFriendsIsUpBringsTheDeliveriesForwardWithAdd() {
        show()
        for ((tab, number) in listOf(PeekTab.Passport to "1Z999AA10123456784", PeekTab.Friends to "1Z999AA10123456793")) {
            compose.onNodeWithContentDescription(localizer.text(tab.copyKey)).performClick()
            settle()
            assertTrue(exists(tab.screen))
            share(number)
            comeBack()
            assertFalse(exists(tab.screen))
            assertEquals(number, fieldText(ADD_TRACKING))
            assertFalse("Taken away", defaults.hasObject(forKey = ShareInbox.key))
            compose.onNodeWithTag(ADD_CLOSE).performClick()
            settle()
        }
        assertEquals(2, received())
    }

    /** `showList()` first: a parcel's page left open goes, and Add opens over the list. */
    @Test
    fun aDraftSharedWhileAParcelIsOpenOpensAddOverTheList() {
        show(withParcels = true)
        compose.card("New trainers").performClick()
        settle()
        assertTrue(exists(PARCEL_PAGE))
        share("1Z999AA10123456784")
        comeBack()
        assertFalse("The parcel's page closed", exists(PARCEL_PAGE))
        assertTrue(exists(PARCEL_LIST))
        assertEquals("1Z999AA10123456784", fieldText(ADD_TRACKING))
        assertEquals(1, received())
    }

    /** Nothing waiting, the window coming back leaves the tab where it is. */
    @Test
    fun withNothingSharedTheTabStays() {
        show()
        compose.onNodeWithContentDescription(localizer.text(PeekTab.Passport.copyKey)).performClick()
        settle()
        share("1Z999AA10123456784", age = 601)
        comeBack()
        assertTrue(exists(PeekTab.Passport.screen))
        assertEquals(0, received())
    }

    @Test
    fun aDraftSharedWhileAddIsUpTakesTheFieldsPlaceAndItsNameWhereItHasOne() {
        show()
        compose.onNodeWithTag(ADD_BUTTON).performClick()
        settle()
        val opening = deliveries.addition?.id
        compose.onNodeWithTag(ADD_TRACKING).performTextReplacement("TESTLAMP0001")
        compose.onNodeWithTag(ADD_NAME).performTextReplacement("Lamp")
        settle()

        share("UPS 1Z999AA10123456784", label = "Running shoes")
        comeBack()
        assertEquals("The same Add", opening, deliveries.addition?.id)
        assertEquals("UPS 1Z999AA10123456784", fieldText(ADD_TRACKING))
        assertEquals("Running shoes", fieldText(ADD_NAME))
        assertEquals("UPS, ${localizer.text("add.detectedCarrier")}, ${localizer.text("add.line.change")}", carrier())

        share("1Z999AA10123456793")
        comeBack()
        assertEquals("1Z999AA10123456793", fieldText(ADD_TRACKING))
        assertEquals("Another parcel, without the name of the one before", "", fieldText(ADD_NAME))
        assertEquals(2, received())
    }

    /** `fill(_:)`: what was typed or chosen for the number before doesn't go with the one shared. */
    @Test
    fun aDraftSharedWhileAddIsUpTakesNothingTypedForTheNumberBefore() {
        val number = "12345478901"
        val next = "12345478902"
        show()
        for (each in listOf(number, next)) source.detections[each] = CarrierDetectionResponse(each, carrier = CarrierId.GlsCh)
        compose.onNodeWithTag(ADD_BUTTON).performClick()
        settle()
        compose.onNodeWithTag(ADD_TRACKING).performTextReplacement(number)
        compose.onNodeWithTag(ADD_NAME).performClick()
        settle()
        compose.onNodeWithTag(ADD_POSTCODE).performTextReplacement("8000")
        compose.onNodeWithTag(ADD_NAME).performTextReplacement("Lamp")
        settle()

        share(next)
        comeBack()
        assertEquals(next, fieldText(ADD_TRACKING))
        assertEquals("", fieldText(ADD_NAME))
        assertEquals("", fieldText(ADD_POSTCODE))
        compose.onNodeWithTag(ADD_SAVE).assertIsNotEnabled()
    }

    /** Add from the +, with `number` typed and saving until the test lets the save go. */
    private fun saveHeld(number: String): CompletableDeferred<Unit> {
        val held = CompletableDeferred<Unit>()
        source.adding = held
        compose.onNodeWithTag(ADD_BUTTON).performClick()
        settle()
        compose.onNodeWithTag(ADD_TRACKING).performTextReplacement(number)
        settle()
        compose.onNodeWithTag(ADD_SAVE).performClick()
        settle()
        return held
    }

    @Test
    fun aDraftSharedWhileAddSavesWaitsForItAndOpensAnAddOfItsOwnOnceItHasGone() {
        show()
        val held = saveHeld("1Z999AA10123456784")
        val saving = deliveries.addition?.id
        share("1Z999AA10123456793", label = "Running shoes")
        comeBack()
        assertEquals("The number saving stays", "1Z999AA10123456784", fieldText(ADD_TRACKING))

        held.complete(Unit)
        settle()
        assertEquals(listOf("1Z999AA10123456784"), source.additions.map { it.trackingNumber })
        assertNotNull(deliveries.addition)
        assertNotEquals(saving, deliveries.addition?.id)
        assertEquals("1Z999AA10123456793", fieldText(ADD_TRACKING))
        assertEquals("Running shoes", fieldText(ADD_NAME))
        assertEquals(1, received())
    }

    /** Each opens an Add of its own, one after the other, a text shared twice once. */
    @Test
    fun draftsSharedWhileAddSavesEachOpenAnAddOfTheirOwn() {
        show()
        val held = saveHeld(ups)
        share(second, label = "Running shoes")
        comeBack()
        share(third)
        share(second)
        comeBack()
        held.complete(Unit)
        settle()
        assertEquals(second, fieldText(ADD_TRACKING))
        assertEquals("Running shoes", fieldText(ADD_NAME))
        tap(ADD_SAVE)
        assertEquals(listOf(ups, second), source.additions.map { it.trackingNumber })
        assertEquals(third, fieldText(ADD_TRACKING))
        assertEquals("", fieldText(ADD_NAME))
        tap(ADD_CLOSE)
        assertNull(deliveries.addition)
        assertEquals(3, received())
    }

    /** One shared while Add saves and one as Add, saved, goes down: each has an Add of its own, in that order. */
    @Test
    fun aDraftSharedAsAddGoesDownWaitsBehindTheOneSharedWhileItSaved() {
        show()
        val held = saveHeld(ups)
        share(second, label = "Running shoes")
        comeBack()
        held.complete(Unit)
        compose.runOnUiThread {
            deliveries.closeAdd()
            assertTrue("On its way down", deliveries.additionClosing)
            deliveries.receiveSharedDrafts(listOf(SharedParcelDraft(trackingInput = third)))
        }
        settle()
        assertEquals(second, fieldText(ADD_TRACKING))
        assertEquals("Running shoes", fieldText(ADD_NAME))
        tap(ADD_CLOSE)
        assertEquals(third, fieldText(ADD_TRACKING))
        assertEquals("", fieldText(ADD_NAME))
        tap(ADD_SAVE)
        assertEquals(listOf(ups, third), source.additions.map { it.trackingNumber })
        assertNull(deliveries.addition)
    }

    /** Alone, it opens an Add of its own, which saves, once the one before has gone. */
    @Test
    fun aDraftSharedAsAddGoesDownOpensAnAddOfItsOwn() {
        show()
        val held = saveHeld(ups)
        val saving = deliveries.addition?.id
        held.complete(Unit)
        compose.runOnUiThread {
            deliveries.closeAdd()
            deliveries.receiveSharedDrafts(listOf(SharedParcelDraft(trackingInput = second)))
        }
        settle()
        assertNotEquals(saving, deliveries.addition?.id)
        assertEquals(second, fieldText(ADD_TRACKING))
        tap(ADD_SAVE)
        assertEquals(listOf(ups, second), source.additions.map { it.trackingNumber })
        assertNull(deliveries.addition)
    }

    @Test
    fun draftsSharedBeforeTheAppOpensComeOneAfterTheOther() {
        share(ups, label = "Desk lamp")
        share(second)
        show()
        assertEquals(ups, fieldText(ADD_TRACKING))
        assertEquals("Desk lamp", fieldText(ADD_NAME))
        tap(ADD_CLOSE)
        assertEquals(second, fieldText(ADD_TRACKING))
        assertEquals("", fieldText(ADD_NAME))
        tap(ADD_CLOSE)
        assertNull(deliveries.addition)
        assertEquals(2, received())
    }

    @Test
    fun aDraftSharedWhileAddSavesFillsItWhereTheSaveFails() {
        show()
        val held = saveHeld("1Z999AA10123456784")
        val saving = deliveries.addition?.id
        share("1Z999AA10123456793", label = "Running shoes")
        comeBack()
        source.failure = IOException("offline")
        held.complete(Unit)
        settle()
        assertEquals(saving, deliveries.addition?.id)
        assertEquals("1Z999AA10123456793", fieldText(ADD_TRACKING))
        assertEquals("Running shoes", fieldText(ADD_NAME))
    }

    /** Add up for an order's number, as another app shares `text`. */
    private fun shareWhileAnOrderWaits(text: String, label: String = "", recreation: Recreation? = null) {
        show(recreation, orders = listOf(shoes))
        compose.runOnIdle { deliveries.addNumber(shoes) }
        settle()
        share(text, label = label)
        comeBack()
    }

    private fun tap(tag: String) {
        compose.onNodeWithTag(tag).performClick()
        settle()
    }

    /** The answers counted, by their reason. */
    private fun answers(): List<String?> = source.actions.indices.filter { source.actions[it] == "add-order-ask-answer" }.map(source.reasons::get)

    /** Add up for an order's number: Add asks whether the text shared is that number, and the order keeps its name. */
    @Test
    fun aDraftSharedWhileAnOrderWaitsForItsNumberIsTheOrdersWhereTheReaderSaysSo() {
        shareWhileAnOrderWaits("Your parcel $ups is on its way")
        assertEquals("Nothing taken before the answer", "", fieldText(ADD_TRACKING, under = true))
        compose.onNodeWithText(localizer.text("add.arriving.title")).assertExists()
        compose.onNodeWithText(CarrierCatalog.format(ups, CarrierId.Ups)).assertExists()
        compose.onNodeWithTag(ADD_ARRIVING_ORDER).assertTextEquals(shoes.label)
        compose.onNodeWithTag(ADD_ARRIVING_OTHER).assertTextEquals(localizer.text("add.arriving.other"))
        tap(ADD_ARRIVING_ORDER)
        assertFalse(exists(ADD_ARRIVING))
        assertEquals("Your parcel $ups is on its way", fieldText(ADD_TRACKING))
        assertEquals(shoes.label, fieldText(ADD_NAME))
        assertEquals(shoes.id, deliveries.addition?.order)
        tap(ADD_SAVE)
        assertEquals(listOf(ups to shoes.id), source.additions.map { it.trackingNumber to it.order })
        assertEquals(1, source.actions.count { it == "add-order-ask-shown" })
        assertEquals(listOf("order"), answers())
    }

    @Test
    fun aDraftSharedWhileAnOrderWaitsForItsNumberIsAnotherParcelWhereTheReaderSaysSo() {
        shareWhileAnOrderWaits(ups, label = "Desk lamp")
        compose.onNodeWithTag(ADD_TITLE, useUnmergedTree = true).assertTextEquals(localizer.text("order.addNumber"))
        tap(ADD_ARRIVING_OTHER)
        compose.onNodeWithTag(ADD_TITLE).assertTextEquals(localizer.text("add.title"))
        assertEquals(ups, fieldText(ADD_TRACKING))
        assertEquals("Desk lamp", fieldText(ADD_NAME))
        assertEquals("UPS, ${localizer.text("add.detectedCarrier")}, ${localizer.text("add.line.change")}", carrier())
        tap(ADD_SAVE)
        assertEquals(listOf(Triple(ups, null, "Desk lamp")), source.additions.map { Triple(it.trackingNumber, it.order, it.label) })
        assertNotNull("The order still waits", deliveries.shownOrder(shoes.id))
        assertEquals(listOf("parcel"), answers())
    }

    /** Only an answer closes the question, which a window made again asks still, counted once. */
    @Test
    fun theQuestionStaysUntilAnswered() {
        val recreation = Recreation(compose)
        shareWhileAnOrderWaits(ups, recreation = recreation)
        compose.runOnUiThread { compose.activity.onBackPressedDispatcher.onBackPressed() }
        settle()
        assertTrue(exists(ADD_ARRIVING))
        recreation.recreate()
        settle()
        assertTrue(exists(ADD_ARRIVING))
        assertEquals(1, source.actions.count { it == "add-order-ask-shown" })
        // Another waits for its answer, and opens an Add of its own after this one.
        share(second)
        comeBack()
        compose.onNodeWithText(CarrierCatalog.format(ups, CarrierId.Ups)).assertExists()
        tap(ADD_ARRIVING_ORDER)
        assertEquals(ups, fieldText(ADD_TRACKING))
        tap(ADD_CLOSE)
        assertFalse(exists(ADD_ARRIVING))
        assertEquals(second, fieldText(ADD_TRACKING))
        assertNull(deliveries.addition?.order)
        assertEquals(1, source.actions.count { it == "add-order-ask-shown" })
    }

    /** A friend's notification puts Add and its question away: back on the deliveries, Add opens for the order afresh. */
    @Test
    fun theQuestionLeftForFriendsIsNotAskedAgain() {
        shareWhileAnOrderWaits(ups)
        assertTrue(exists(ADD_ARRIVING))
        compose.runOnIdle { source.friendsActivity.reveal(UUID(0, 303)) }
        settle()
        assertTrue(exists(PeekTab.Friends.screen))
        assertFalse(exists(ADD_ARRIVING))
        val tab = SemanticsMatcher.expectValue(SemanticsProperties.Role, Role.Tab)
        compose.onNode(hasContentDescription(localizer.text(PeekTab.Deliveries.copyKey)) and tab).performClick()
        settle()
        assertFalse(exists(ADD_PARCEL))
        compose.runOnIdle { deliveries.addNumber(shoes) }
        settle()
        assertTrue(exists(ADD_PARCEL))
        assertFalse(exists(ADD_ARRIVING))
        assertEquals("", fieldText(ADD_TRACKING))
    }

    /** Several numbers or none are asked about without one to show; both answers take the whole text. */
    @Test
    fun aTextWithSeveralNumbersIsAskedAboutWithoutOne() {
        shareWhileAnOrderWaits("UPS $ups\nUPS $second")
        compose.onNodeWithText(CarrierCatalog.format(ups, CarrierId.Ups)).assertDoesNotExist()
        tap(ADD_ARRIVING_ORDER)
        assertTrue(exists(numberRowTag(ups)))
        assertTrue(exists(numberRowTag(second)))
    }

    /** What stood over Add gives way to the question. */
    @Test
    fun theCarrierPickerGivesWayToTheQuestion() {
        show(orders = listOf(shoes))
        compose.runOnIdle { deliveries.addNumber(shoes) }
        settle()
        compose.onNodeWithTag(ADD_TRACKING).performTextReplacement(second)
        settle()
        tap(ADD_CARRIER)
        assertTrue(exists(ADD_PICKER))
        share(ups)
        comeBack()
        assertFalse(exists(ADD_PICKER))
        assertTrue(exists(ADD_ARRIVING))
        assertEquals("What was typed stays until the answer", second, fieldText(ADD_TRACKING, under = true))
    }

    /** The order's number saving as another arrives: nothing left to ask, and Add opens again with that one. */
    @Test
    fun aDraftSharedWhileTheOrdersNumberSavesOpensAnAddOfItsOwn() {
        show(orders = listOf(shoes))
        val held = CompletableDeferred<Unit>()
        source.adding = held
        compose.runOnIdle { deliveries.addNumber(shoes) }
        settle()
        compose.onNodeWithTag(ADD_TRACKING).performTextReplacement(ups)
        settle()
        tap(ADD_SAVE)
        share(second, label = "Desk lamp")
        comeBack()
        assertFalse("Not while it saves", exists(ADD_ARRIVING))
        held.complete(Unit)
        settle()
        assertEquals(listOf(ups to shoes.id), source.additions.map { it.trackingNumber to it.order })
        assertFalse(exists(ADD_ARRIVING))
        assertEquals(second, fieldText(ADD_TRACKING))
        assertEquals("Desk lamp", fieldText(ADD_NAME))
        assertNull(deliveries.addition?.order)
        assertEquals(0, source.actions.count { it == "add-order-ask-shown" })
    }

    @Test
    fun anExpiredDraftOrOneAlreadyTakenOpensNothing() {
        share("1Z999AA10123456784", age = 601)
        show()
        assertNull(deliveries.addition)
        assertEquals(0, received())
        assertFalse("Taken away all the same", defaults.hasObject(forKey = ShareInbox.key))

        share("1Z999AA10123456784")
        comeBack()
        assertNotNull(deliveries.addition)
        compose.onNodeWithTag(ADD_CLOSE).performClick()
        settle()
        assertNull(deliveries.addition)
        comeBack()
        assertNull(deliveries.addition)
        assertEquals(1, received())
    }

    @Test
    fun theWindowMadeAgainTakesNoDraftTwiceNorFillsAddAgain() {
        val recreation = Recreation(compose)
        share("1Z999AA10123456784", label = "Desk lamp")
        show(recreation)
        val opening = deliveries.addition?.id
        recreation.recreate()
        settle()
        assertEquals(opening, deliveries.addition?.id)
        assertEquals("1Z999AA10123456784", fieldText(ADD_TRACKING))
        assertEquals(1, received())

        share("UPS 1Z999AA10123456793", label = "Running shoes")
        comeBack()
        compose.onNodeWithTag(ADD_TRACKING).performTextReplacement("TESTLAMP0001")
        settle()
        recreation.recreate()
        settle()
        assertEquals("What was typed after the fill stays", "TESTLAMP0001", fieldText(ADD_TRACKING))
        assertEquals("Running shoes", fieldText(ADD_NAME))
        assertEquals(2, received())
    }
}
