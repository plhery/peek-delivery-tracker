package com.plhery.peekdeliverytracker.ui.deliveries

import androidx.activity.ComponentActivity
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.requiredSize
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.test.SemanticsNodeInteraction
import androidx.compose.ui.test.assertIsFocused
import androidx.compose.ui.test.hasTestTag
import androidx.compose.ui.test.junit4.v2.createAndroidComposeRule
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.test.performTextReplacement
import androidx.compose.ui.unit.DpSize
import androidx.compose.ui.unit.dp
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.core.AppLanguage
import com.plhery.peekdeliverytracker.core.AuthUser
import com.plhery.peekdeliverytracker.core.AuthenticationState
import com.plhery.peekdeliverytracker.core.DeliveriesArrangement
import com.plhery.peekdeliverytracker.core.DeliveryApiError
import com.plhery.peekdeliverytracker.core.Localizer
import com.plhery.peekdeliverytracker.core.api.ParcelOrder
import com.plhery.peekdeliverytracker.core.ordersOwner
import com.plhery.peekdeliverytracker.ui.Recreation
import com.plhery.peekdeliverytracker.ui.RootHost
import java.util.UUID
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.launch
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.rules.RuleChain
import org.junit.runner.RunWith
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * What is being typed on an order's page, its number and its note ([OrderDrafts]): kept as the phone turns, as a foldable
 * opens and shuts, whether the window is made again or only resized, and as the page closes; gone once saved, cancelled or
 * added, and with the order, wherever it was removed; never on another order's page.
 */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = "w900dp-h960dp-xhdpi")
class OrderDraftsTest {
    private val compose = createAndroidComposeRule<ComponentActivity>()

    @get:Rule
    val rules: RuleChain = RuleChain.outerRule(ZurichTime()).around(compose)

    private lateinit var source: FakeDeliveries
    private lateinit var deliveries: DeliveriesState
    private val recreation = Recreation(compose)
    private val reader = AuthenticationState.SignedIn(AuthUser(UUID(0, 11), email = "reader@example.com"))
    private val shoes = ParcelOrderFixtures.shoes
    private val lamp = ParcelOrderFixtures.lamp
    private val client get() = source.parcelOrdersClient
    private var size by mutableStateOf(PHONE_ROOM)

    private fun show(orders: List<ParcelOrder> = listOf(shoes, lamp)) {
        source = FakeDeliveries(DemoCards.parcels().filter { it.archivedAt == null }.take(2), reader)
        client.orders = orders
        recreation.setContent {
            Box(Modifier.requiredSize(size)) {
                CompositionLocalProvider(LocalDeliveriesState provides { deliveries = it }) {
                    RootHost(state = reader, source = source, reduceMotion = true)
                }
            }
        }
        settle()
    }

    private fun settle() {
        compose.mainClock.advanceTimeBy(1_000)
        compose.waitForIdle()
    }

    /** The window made again at [to]'s size, as a phone turned or a foldable opened or shut has it. */
    private fun remade(to: DpSize) {
        recreation.recreate { size = to }
        compose.mainClock.autoAdvance = true
        settle()
    }

    /** The same window at [to]'s size, as one dragged wider or narrower. */
    private fun resized(to: DpSize) {
        size = to
        settle()
    }

    private fun open(order: ParcelOrder = shoes) {
        compose.runOnUiThread { deliveries.navigator.open(order.id) }
        settle()
    }

    private fun close() {
        compose.runOnUiThread { deliveries.navigator.pop(emptyList()) }
        settle()
    }

    private fun exists(tag: String): Boolean = compose.onAllNodes(hasTestTag(tag)).fetchSemanticsNodes().isNotEmpty()

    private fun node(tag: String): SemanticsNodeInteraction = compose.onNodeWithTag(tag)

    private fun typed(tag: String): String? = node(tag).fetchSemanticsNode().config.getOrNull(SemanticsProperties.EditableText)?.text

    private fun tap(tag: String) {
        node(tag).performScrollTo().performClick()
        settle()
    }

    private fun typeNumber(text: String = NUMBER) {
        node(ORDER_PAGE_NUMBER).performScrollTo().performTextReplacement(text)
        settle()
    }

    /** The note's pen, then [text] in place of the note. */
    private fun typeNote(text: String = NOTE) {
        tap(PARCEL_NOTE_EDIT)
        node(ORDER_NOTE_FIELD).performTextReplacement(text)
        settle()
    }

    private fun assertBothKept() {
        assertEquals(NUMBER, typed(ORDER_PAGE_NUMBER))
        assertEquals(NOTE, typed(ORDER_NOTE_FIELD))
    }

    private fun assertNothingTyped() {
        assertEquals("", typed(ORDER_PAGE_NUMBER))
        assertFalse(exists(ORDER_NOTE_FIELD))
    }

    @Test
    fun theNumberAndTheNoteStayAsThePhoneTurns() {
        show()
        open()
        typeNumber()
        typeNote()
        remade(PHONE_ROOM.let { DpSize(it.height, it.width) })
        assertBothKept()
        remade(PHONE_ROOM)
        assertBothKept()
        // The note goes on being written: its field has the keyboard again.
        node(ORDER_NOTE_FIELD).assertIsFocused()
    }

    @Test
    fun theNumberAndTheNoteStayAsAFoldableOpensAndShuts() {
        show()
        open()
        typeNumber()
        typeNote()
        remade(UNFOLDED)
        assertEquals(DeliveriesArrangement.SideBySide, deliveries.arrangement)
        assertBothKept()
        remade(PHONE_ROOM)
        assertEquals(DeliveriesArrangement.Stacked, deliveries.arrangement)
        assertBothKept()
    }

    @Test
    fun theNumberAndTheNoteStayAsTheWindowIsResizedBetweenOnePaneAndTwo() {
        show()
        open()
        typeNumber()
        typeNote()
        resized(UNFOLDED)
        assertEquals(DeliveriesArrangement.SideBySide, deliveries.arrangement)
        assertBothKept()
        // Typed on beside the list, and back over it.
        node(ORDER_NOTE_FIELD).performTextReplacement("$NOTE, gift")
        resized(PHONE_ROOM)
        assertEquals(DeliveriesArrangement.Stacked, deliveries.arrangement)
        assertEquals("$NOTE, gift", typed(ORDER_NOTE_FIELD))
        assertEquals(NUMBER, typed(ORDER_PAGE_NUMBER))
    }

    @Test
    fun whatIsTypedIsItsOrdersAloneAndStaysForThePageOpenedAgain() {
        show()
        open()
        typeNumber()
        typeNote()
        close()
        open(lamp)
        assertNothingTyped()
        close()
        open()
        assertBothKept()
    }

    @Test
    fun cancelLeavesTheNoteAsItWasAndTheNumberAsTyped() {
        show()
        open()
        typeNumber()
        typeNote()
        remade(UNFOLDED)
        tap(ORDER_NOTE_CANCEL)
        assertFalse(exists(ORDER_NOTE_FIELD))
        assertEquals(NUMBER, typed(ORDER_PAGE_NUMBER))
        // The pen starts from the note the order has.
        tap(PARCEL_NOTE_EDIT)
        assertEquals(shoes.note, typed(ORDER_NOTE_FIELD))
        assertTrue(client.requests.none { it.startsWith("change") })
    }

    /** The card's "Add number" asks for the number, though the page comes back with its note still being written. */
    @Test
    fun addNumberTakesTheKeyboardFromANoteStillBeingWritten() {
        show()
        open()
        typeNote()
        close()
        compose.runOnUiThread { deliveries.openAwaited(shoes.id, number = true) }
        settle()
        assertEquals(NOTE, typed(ORDER_NOTE_FIELD))
        node(ORDER_PAGE_NUMBER).assertIsFocused()
    }

    /** Asked for in one window and done in the next: the editor shuts there, or keeps the words and says why not. */
    @Test
    fun aNoteSavedWhileThePhoneTurnsIsDoneInTheNewWindow() {
        show()
        open()
        typeNote()
        client.changeHolding = CompletableDeferred()
        tap(ORDER_NOTE_SAVE)
        remade(UNFOLDED)
        assertEquals(NOTE, typed(ORDER_NOTE_FIELD))
        client.changeFailure = DeliveryApiError.ServiceFailed(500)
        client.changeHolding?.complete(Unit)
        settle()
        node(ACTION_ERROR_CLOSE).performClick()
        settle()
        assertEquals(NOTE, typed(ORDER_NOTE_FIELD))

        client.changeFailure = null
        client.changeHolding = CompletableDeferred()
        tap(ORDER_NOTE_SAVE)
        remade(PHONE_ROOM)
        client.changeHolding?.complete(Unit)
        settle()
        assertFalse(exists(ORDER_NOTE_FIELD))
        assertEquals(NOTE, source.parcelOrders.orders(reader.ordersOwner).first { it.id == shoes.id }.note)
        tap(PARCEL_NOTE_EDIT)
        assertEquals(NOTE, typed(ORDER_NOTE_FIELD))
    }

    /** Removed on another device while its page waits in the hand: what was typed goes with it. */
    @Test
    fun anOrderRemovedMeanwhileTakesWhatWasTyped() {
        show()
        open()
        typeNumber()
        typeNote()
        fun read(orders: List<ParcelOrder>) {
            client.orders = orders
            source.scope.launch { source.parcelOrders.read(reader.ordersOwner) }
            settle()
        }
        read(listOf(lamp))
        assertFalse(exists(ORDER_PAGE_NUMBER))
        remade(UNFOLDED)
        open(lamp)
        assertNothingTyped()
        // Even were it to come back.
        read(listOf(shoes, lamp))
        open()
        assertNothingTyped()
    }

    @Test
    fun anOrderDeletedFromItsPageTakesWhatWasTyped() {
        show()
        open()
        typeNumber()
        typeNote()
        // The server refuses: the order is back, without what was typed.
        client.removeFailure = DeliveryApiError.ServiceFailed(500)
        node(PAGE_MENU_BUTTON).performClick()
        settle()
        node(ORDER_MENU_DELETE).performClick()
        settle()
        node(DELETE_CONFIRM).performClick()
        settle()
        compose.runOnUiThread { deliveries.actionError = null }
        settle()
        open()
        assertNothingTyped()
    }

    @Test
    fun aNumberAddedIsNoLongerBeingTyped() {
        show()
        open()
        typeNumber("1Z999AA10123456784")
        tap(ORDER_PAGE_ADD)
        assertTrue(source.additions.isNotEmpty())
        assertEquals("", source.orderDrafts.of(shoes.id).number.text.toString())
    }

    /** Signed out, the account's orders are nobody's on this phone: what was typed for them goes. */
    @Test
    fun signingOutForgetsWhatWasTyped() {
        show()
        open()
        typeNumber()
        source.parcelOrders.show(AuthenticationState.Welcome.ordersOwner)
        settle()
        assertEquals("", source.orderDrafts.of(shoes.id).number.text.toString())
    }

    /** Words typed since, on the page opened again while the first ones were being saved, are still being written. */
    @Test
    fun aNoteSavedLeavesTheWordsTypedSince() {
        val draft = OrderDraft()
        draft.writeNote("Size 42")
        val note = draft.note!!
        draft.writeNote("Size 43")
        assertEquals("Size 42", note.text.toString())
        draft.noteSaved("Size 4")
        assertEquals(note, draft.note)
        draft.noteSaved("Size 42")
        assertEquals(null, draft.note)
    }

    private companion object {
        const val NUMBER = "1Z999AA1012345"
        const val NOTE = "Size 42, blue, for the marathon"

        /** A phone's window, over which a page stands, and an unfolded foldable's, beside whose list it does. */
        val PHONE_ROOM = DpSize(411.dp, 900.dp)
        val UNFOLDED = DpSize(852.dp, 883.dp)
    }
}
