package com.plhery.peekdeliverytracker.ui.deliveries

import androidx.activity.ComponentActivity
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.test.SemanticsNodeInteraction
import androidx.compose.ui.test.assertIsEnabled
import androidx.compose.ui.test.assertIsNotEnabled
import androidx.compose.ui.test.hasAnyAncestor
import androidx.compose.ui.test.hasTestTag
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.v2.createAndroidComposeRule
import androidx.compose.ui.test.onAllNodesWithTag
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollToKey
import androidx.compose.ui.test.performTextReplacement
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.core.AppLanguage
import com.plhery.peekdeliverytracker.core.AuthUser
import com.plhery.peekdeliverytracker.core.AuthenticationState
import com.plhery.peekdeliverytracker.core.Localizer
import com.plhery.peekdeliverytracker.core.api.ParcelOrder
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.isDelivered
import com.plhery.peekdeliverytracker.ui.PHONE
import com.plhery.peekdeliverytracker.ui.RootHost
import java.util.UUID
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.rules.RuleChain
import org.junit.runner.RunWith
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * Orders without a tracking number yet (the web's `OrderCards` and its use in `AddParcelSheet`): a calm card each after
 * the cards on their way, read with the list; Edit in place, Remove, and Add tracking number, which gives the order its
 * number through Add. Add keeps an order by its name alone for an account ("Add without a number"), and asks for a
 * number or a name when given neither. Guests and the demo get none of it.
 */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = PHONE)
class OrderCardsTest {
    private val compose = createAndroidComposeRule<ComponentActivity>()

    @get:Rule
    val rules: RuleChain = RuleChain.outerRule(ZurichTime()).around(compose)

    private lateinit var source: FakeDeliveries
    private lateinit var deliveries: DeliveriesState
    private val localizer = Localizer(AppLanguage.En, variant = "android")
    private val reader = AuthenticationState.SignedIn(AuthUser(UUID(0, 11), email = "reader@example.com"))
    private val shoes = ParcelOrderFixtures.shoes
    private val lamp = ParcelOrderFixtures.lamp
    private val client get() = source.parcelOrdersClient

    /** Two parcels on their way and one delivered, from the demo's. */
    private fun parcels(): List<Parcel> {
        val all = DemoCards.parcels().filter { it.archivedAt == null }
        return all.filter { !it.isDelivered }.take(2) + all.first { it.isDelivered }
    }

    private fun show(
        parcels: List<Parcel> = parcels(),
        session: AuthenticationState = reader,
        orders: List<ParcelOrder> = listOf(shoes),
    ) {
        source = FakeDeliveries(parcels, session)
        client.orders = orders
        compose.setContent {
            CompositionLocalProvider(LocalDeliveriesState provides { deliveries = it }) {
                RootHost(state = session, source = source, reduceMotion = true)
            }
        }
        settle()
    }

    private fun settle() {
        compose.mainClock.advanceTimeBy(1_000)
        compose.waitForIdle()
    }

    private fun text(key: String) = localizer.text(key)

    private fun key(order: ParcelOrder) = "order-${order.id}"

    private fun keys(): List<String> = deliveries.itemKeys.map { it.toString() }

    private fun exists(tag: String): Boolean = compose.onAllNodesWithTag(tag, useUnmergedTree = true).fetchSemanticsNodes().isNotEmpty()

    private fun node(tag: String): SemanticsNodeInteraction = compose.onNodeWithTag(tag)

    private fun scrollTo(order: ParcelOrder) {
        node(PARCEL_LIST).performScrollToKey(key(order))
        compose.waitForIdle()
    }

    private fun words(): List<String> = node(ORDER_CARD).fetchSemanticsNode().config[SemanticsProperties.Text].map { it.text }

    private fun buttonReads(words: String): Boolean =
        compose.onAllNodes(hasText(words) and hasAnyAncestor(hasTestTag(ADD_SAVE)), useUnmergedTree = true).fetchSemanticsNodes().isNotEmpty()

    private fun title(): String? = node(ADD_TITLE).fetchSemanticsNode().config.getOrNull(SemanticsProperties.Text)?.joinToString { it.text }

    private fun openAdd() {
        node(ADD_BUTTON).performClick()
        settle()
    }

    // The list

    @Test
    fun theOrderStandsAfterTheCardsOnTheirWayAndReadsAsOne() {
        show()
        val keys = keys()
        val order = keys.indexOf(key(shoes))
        assertTrue(keys.toString(), order > 0)
        val onTheWay = keys.withIndex().filter { (_, key) -> listOf("next/", "attention/", "remaining/").any(key::startsWith) }.map { it.index }
        assertTrue(keys.toString(), onTheWay.isNotEmpty() && onTheWay.all { it < order })
        assertTrue(keys.toString(), keys.indexOf("section-Delivered") > order)

        scrollTo(shoes)
        assertEquals(listOf("Running shoes", "Size 42, blue", "Waiting for a tracking number"), words())
        assertTrue(exists(ORDER_EDIT))
        assertTrue(exists(ORDER_ADD_NUMBER))
        assertEquals(listOf("list"), client.requests)
    }

    @Test
    fun theEmptyListGivesWayToAnOrder() {
        show(parcels = emptyList())
        assertFalse(keys().toString(), "empty" in keys())
        assertTrue(keys().toString(), key(shoes) in keys())
    }

    @Test
    fun everythingArrivedWaitsForTheOrder() {
        show(parcels = DemoCards.parcels().filter { it.archivedAt == null && it.isDelivered })
        assertFalse(keys().toString(), "allArrived" in keys())
        assertTrue(keys().toString(), key(shoes) in keys())
    }

    @Test
    fun aGuestHasNoOrders() {
        show(session = AuthenticationState.Welcome)
        assertFalse(keys().any { it.startsWith("order-") })
        assertEquals(emptyList<String>(), client.requests)
    }

    @Test
    fun theDemoHasNoOrders() {
        show(parcels = DemoCards.parcels(), session = AuthenticationState.Demo)
        assertFalse(keys().any { it.startsWith("order-") })
        assertEquals(emptyList<String>(), client.requests)
    }

    // Edit

    @Test
    fun editRenamesTheOrderAndSetsItsNoteInPlace() {
        show()
        scrollTo(shoes)
        node(ORDER_EDIT).performClick()
        settle()
        node(ORDER_NAME_FIELD).performTextReplacement("  Trail shoes ")
        node(ORDER_NOTE_FIELD).performTextReplacement("")
        node(ORDER_SAVE).assertIsEnabled().performClick()
        settle()

        assertEquals("change ${shoes.id} Trail shoes ", client.requests.last())
        assertFalse(exists(ORDER_NAME_FIELD))
        assertEquals(listOf("Trail shoes", "Waiting for a tracking number"), words())
    }

    @Test
    fun aNameIsNeededAndARefusalStaysOnTheCard() {
        show()
        scrollTo(shoes)
        node(ORDER_EDIT).performClick()
        settle()
        node(ORDER_NAME_FIELD).performTextReplacement("   ")
        node(ORDER_SAVE).assertIsNotEnabled()

        node(ORDER_NAME_FIELD).performTextReplacement("Trail shoes")
        client.changeFailure = IllegalStateException("offline")
        node(ORDER_SAVE).performClick()
        settle()
        assertTrue(exists(ORDER_ERROR))
        compose.onNode(hasText(text("order.failed"))).assertExists()
        assertTrue(exists(ORDER_NAME_FIELD))

        // Cancel leaves the order as it was.
        node(ORDER_CANCEL).performClick()
        settle()
        assertEquals(listOf("Running shoes", "Size 42, blue", "Waiting for a tracking number"), words())
    }

    @Test
    fun removeTakesTheOrderAwayAtOnce() {
        show(orders = listOf(shoes, lamp))
        scrollTo(shoes)
        compose.onAllNodesWithTag(ORDER_EDIT)[0].performClick()
        settle()
        node(ORDER_REMOVE).performClick()
        settle()

        assertFalse(keys().toString(), key(shoes) in keys())
        assertTrue(keys().toString(), key(lamp) in keys())
        assertTrue(client.requests.contains("remove ${shoes.id}"))
    }

    // Add tracking number

    @Test
    fun addTrackingNumberGivesTheOrderItsNumberAndItsCardGoes() {
        show()
        scrollTo(shoes)
        node(ORDER_ADD_NUMBER).performClick()
        settle()

        assertEquals(text("order.addNumber"), title())
        assertEquals("Running shoes", node(ADD_NAME).fetchSemanticsNode().config.getOrNull(SemanticsProperties.EditableText)?.text)
        assertFalse(compose.onAllNodes(hasText(text("order.hint")), useUnmergedTree = true).fetchSemanticsNodes().isNotEmpty())
        node(ADD_TRACKING).performTextReplacement("1Z999AA10123456784")
        settle()
        assertTrue(buttonReads(text("order.addNumber")))
        node(ADD_SAVE).assertIsEnabled().performClick()
        settle()

        val addition = source.additions.single()
        assertEquals(shoes.id, addition.order)
        assertEquals("Running shoes", addition.label)
        assertNull(deliveries.addition)
        assertFalse(keys().toString(), key(shoes) in keys())
    }

    // Add without a number

    @Test
    fun aNameAloneKeepsAnOrderThatTheListShows() {
        show(orders = emptyList())
        openAdd()
        assertEquals(text("add.title"), title())
        compose.onNode(hasText(text("order.hint")), useUnmergedTree = true).assertExists()
        node(ADD_SAVE).assertIsEnabled()

        node(ADD_NAME).performTextReplacement("  Desk lamp ")
        settle()
        assertTrue(buttonReads(text("order.keep")))
        node(ADD_SAVE).performClick()
        settle()

        assertEquals("keep Desk lamp", client.requests.first { it.startsWith("keep") })
        assertNull(deliveries.addition)
        assertTrue(keys().toString(), keys().any { it.startsWith("order-") })
        assertEquals(emptyList<FakeDeliveries.AdditionRequest>(), source.additions)
    }

    @Test
    fun neitherANumberNorANameAsksForOne() {
        show(orders = emptyList())
        openAdd()
        node(ADD_SAVE).performClick()
        settle()
        compose.onNode(hasText(text("order.needsName")), useUnmergedTree = true).assertExists()
        assertTrue(client.requests.none { it.startsWith("keep") })

        // A number typed answers it, and brings Add back as it was.
        node(ADD_TRACKING).performTextReplacement("1Z999AA10123456784")
        settle()
        assertFalse(compose.onAllNodes(hasText(text("order.needsName")), useUnmergedTree = true).fetchSemanticsNodes().isNotEmpty())
        assertFalse(compose.onAllNodes(hasText(text("order.hint")), useUnmergedTree = true).fetchSemanticsNodes().isNotEmpty())
        assertTrue(buttonReads(text("app.addParcel")))
    }

    @Test
    fun aKeepThatFailsSaysWhyAndAddStays() {
        show(orders = emptyList())
        client.keepFailure = IllegalStateException("offline")
        openAdd()
        node(ADD_NAME).performTextReplacement("Desk lamp")
        settle()
        node(ADD_SAVE).performClick()
        settle()
        assertTrue(exists(ADD_ERROR))
        compose.onNode(hasText(text("order.failed")), useUnmergedTree = true).assertExists()
        assertTrue(exists(ADD_PARCEL))
        assertTrue(buttonReads(text("order.keep")))
    }

    @Test
    fun aGuestsAddStillNeedsANumber() {
        show(session = AuthenticationState.Welcome, orders = emptyList())
        openAdd()
        assertFalse(compose.onAllNodes(hasText(text("order.hint")), useUnmergedTree = true).fetchSemanticsNodes().isNotEmpty())
        node(ADD_NAME).performTextReplacement("Desk lamp")
        settle()
        assertFalse(buttonReads(text("order.keep")))
        node(ADD_SAVE).assertIsNotEnabled()
    }
}
