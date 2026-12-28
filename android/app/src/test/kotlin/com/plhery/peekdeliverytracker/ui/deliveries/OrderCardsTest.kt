package com.plhery.peekdeliverytracker.ui.deliveries

import androidx.activity.ComponentActivity
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.test.SemanticsNodeInteraction
import androidx.compose.ui.test.assertIsEnabled
import androidx.compose.ui.test.assertIsFocused
import androidx.compose.ui.test.assertIsNotEnabled
import androidx.compose.ui.test.assertContentDescriptionEquals
import androidx.compose.ui.test.assertTextEquals
import androidx.compose.ui.test.hasAnyAncestor
import androidx.compose.ui.test.hasContentDescription
import androidx.compose.ui.test.hasTestTag
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.v2.createAndroidComposeRule
import androidx.compose.ui.test.onAllNodesWithTag
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollToKey
import androidx.compose.ui.test.performSemanticsAction
import androidx.compose.ui.test.performTextReplacement
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.core.AppLanguage
import com.plhery.peekdeliverytracker.core.AuthUser
import com.plhery.peekdeliverytracker.core.AuthenticationState
import com.plhery.peekdeliverytracker.core.DeliveryAnalytics
import com.plhery.peekdeliverytracker.core.DeliveryApiError
import com.plhery.peekdeliverytracker.core.DeviceOrders
import com.plhery.peekdeliverytracker.core.Localizer
import com.plhery.peekdeliverytracker.core.ParcelSectionKind
import com.plhery.peekdeliverytracker.core.ParcelStatusFilter
import com.plhery.peekdeliverytracker.core.SwipeAction
import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.CreatePackageRequestCarrierFrom
import com.plhery.peekdeliverytracker.core.api.ParcelOrder
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.isDelivered
import com.plhery.peekdeliverytracker.ui.PHONE
import com.plhery.peekdeliverytracker.ui.RootHost
import java.io.IOException
import java.time.Instant
import java.util.UUID
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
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
 * Orders without a tracking number yet: a parcel's card each, in no carrier's colours, after the cards on their way;
 * pressed, the order's page, whose number field adds the number at once where Add would save it as it stands and opens
 * Add with it otherwise; its ••• renames, writes the note, archives or restores and deletes, as its card's swipe archives or deletes. Add keeps an order by its name alone for an
 * account, both fields optional and the button "Add parcel". A search or filters show the archived orders they find
 * under the Archived header. A guest's orders, kept on this phone, swipe as an account's; the demo has none.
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
        onPhone: List<ParcelOrder> = emptyList(),
    ) {
        source = FakeDeliveries(parcels, session)
        client.orders = orders
        DeviceOrders(source.deviceOrderDefaults).save(onPhone)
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

    private fun reads(tag: String = ORDER_CARD): String? =
        compose.onAllNodesWithTag(tag)[0].fetchSemanticsNode().config.getOrNull(SemanticsProperties.ContentDescription)?.joinToString()

    private fun shown(): UUID? = deliveries.navigator.navigation.shown

    private fun openPage(order: ParcelOrder = shoes) {
        scrollTo(order)
        compose.onAllNodesWithTag(ORDER_CARD)[0].performClick()
        settle()
    }

    private fun menu(item: String) {
        node(PAGE_MENU_BUTTON).performClick()
        settle()
        node(item).performClick()
        settle()
    }

    private fun undoShown(name: String) =
        compose.onNode(hasTestTag(INLINE_TOAST) and hasContentDescription(name, substring = true) and hasContentDescription("Undo", substring = true))

    /** TalkBack's action on the order's card, which does what a swipe all the way left does. */
    private fun cardAction(label: String) {
        val action = compose.onAllNodesWithTag(ORDER_CARD)[0].fetchSemanticsNode().config[SemanticsActions.CustomActions].single { it.label == label }
        compose.runOnUiThread { action.action() }
        settle()
    }

    private fun says(words: String): Boolean = compose.onAllNodes(hasText(words), useUnmergedTree = true).fetchSemanticsNodes().isNotEmpty()

    private fun buttonReads(words: String): Boolean =
        compose.onAllNodes(hasText(words) and hasAnyAncestor(hasTestTag(ADD_SAVE)), useUnmergedTree = true).fetchSemanticsNodes().isNotEmpty()

    private fun title(): String? = node(ADD_TITLE).fetchSemanticsNode().config.getOrNull(SemanticsProperties.Text)?.joinToString { it.text }

    private fun openAdd() {
        node(ADD_BUTTON).performClick()
        settle()
    }

    /** The list's search holds `words`, as typed in its field. */
    private fun search(words: String) {
        compose.runOnUiThread { deliveries.query = words }
        settle()
    }

    private fun filter(status: ParcelStatusFilter = ParcelStatusFilter.All, carrier: CarrierId? = null) {
        compose.runOnUiThread {
            deliveries.statusFilter = status
            deliveries.carrierFilter = carrier
        }
        settle()
    }

    private val archiveHeader = "section-${ParcelSectionKind.Archived.name}"

    /** The Archived header's count, in a custom view. */
    private fun archivedCount(): String? = compose.onNodeWithTag(sectionCount(ParcelSectionKind.Archived), useUnmergedTree = true)
        .fetchSemanticsNode().config.getOrNull(SemanticsProperties.Text)?.joinToString { it.text }

    private fun phoneOrders(): List<ParcelOrder> = DeviceOrders(source.deviceOrderDefaults).load()

    // The list

    @Test
    fun theOrderStandsAfterTheCardsOnTheirWayAndReadsItsNameThenItsStatus() {
        show()
        val keys = keys()
        val order = keys.indexOf(key(shoes))
        assertTrue(keys.toString(), order > 0)
        val onTheWay = keys.withIndex().filter { (_, key) -> listOf("next/", "attention/", "remaining/").any(key::startsWith) }.map { it.index }
        assertTrue(keys.toString(), onTheWay.isNotEmpty() && onTheWay.all { it < order })
        assertTrue(keys.toString(), keys.indexOf("section-Delivered") > order)

        scrollTo(shoes)
        assertEquals("Running shoes, Waiting for a tracking number", reads())
        assertEquals(text("order.addNumber"), reads(ORDER_ADD_NUMBER))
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
    fun aGuestsOrdersAreTheOnesKeptOnThisPhone() {
        show(session = AuthenticationState.Welcome, onPhone = listOf(lamp))
        assertEquals(listOf(key(lamp)), keys().filter { it.startsWith("order-") })
        assertEquals(emptyList<String>(), client.requests)
    }

    @Test
    fun theDemoHasNoOrders() {
        show(parcels = DemoCards.parcels(), session = AuthenticationState.Demo)
        assertFalse(keys().any { it.startsWith("order-") })
        assertEquals(emptyList<String>(), client.requests)
    }

    // The order's page

    @Test
    fun theCardOpensTheOrdersPage() {
        show()
        openPage()
        assertEquals(shoes.id, shown())
        // Its page is a screen of its own, apart from a parcel's.
        assertEquals("order", source.views.last())
        compose.onNode(hasText("Running shoes") and hasTestTag(PAGE_NAME), useUnmergedTree = true).assertExists()
        assertTrue(says(text("order.status")))
        assertTrue(says(text("detail.trackingNumber")))
        assertTrue(says("Size 42, blue"))
        assertTrue(says(localizer.text("order.added", mapOf("date" to "Wed 28 Oct"))))
        assertTrue(exists(ORDER_PAGE_PASTE))
        assertFalse(exists(PAGE_BELL))
        assertFalse(exists(PAGE_SHARE))
        assertFalse(exists(PAGE_GLOBE))
        assertEquals(text("order.actions"), reads(PAGE_MENU_BUTTON))
    }

    @Test
    fun addNumberOpensThePageWithTheFieldFocused() {
        show()
        scrollTo(shoes)
        node(ORDER_ADD_NUMBER).performClick()
        settle()
        assertEquals(shoes.id, shown())
        node(ORDER_PAGE_NUMBER).assertIsFocused()
    }

    @Test
    fun aNumberAddSavesAsItStandsGoesStraightToTheOrder() {
        show()
        openPage()
        node(ORDER_PAGE_NUMBER).performTextReplacement("1Z999AA10123456784")
        settle()
        node(ORDER_PAGE_ADD).performClick()
        settle()

        val addition = source.additions.single()
        assertEquals(shoes.id, addition.order)
        assertEquals("Running shoes", addition.label)
        // Added as it stands: the number's shape named the carrier.
        assertEquals(listOf(CreatePackageRequestCarrierFrom.Format), source.carriersFrom)
        assertNull(deliveries.addition)
        assertTrue(shown() != shoes.id)
        assertFalse(keys().toString(), key(shoes) in keys())
        // The number was given on the order's page, then the list is counted again.
        assertEquals(listOf("order", "deliveries"), source.views.takeLast(2))
    }

    @Test
    fun textAddCannotSaveAsItStandsOpensAddForTheOrder() {
        show()
        openPage()
        node(ORDER_PAGE_NUMBER).performTextReplacement("parcel soon")
        settle()
        node(ORDER_PAGE_ADD).performClick()
        settle()

        assertEquals(emptyList<FakeDeliveries.AdditionRequest>(), source.additions)
        assertEquals(shoes.id, deliveries.addition?.order)
        assertEquals(listOf("order", "add-parcel"), source.views.takeLast(2))
        assertEquals(text("order.addNumber"), title())
        assertEquals("parcel soon", node(ADD_TRACKING).fetchSemanticsNode().config.getOrNull(SemanticsProperties.EditableText)?.text)
        assertEquals("Running shoes", node(ADD_NAME).fetchSemanticsNode().config.getOrNull(SemanticsProperties.EditableText)?.text)
        assertFalse(exists(ADD_TRACKING_OPTIONAL))

        node(ADD_TRACKING).performTextReplacement("1Z999AA10123456784")
        settle()
        assertTrue(buttonReads(text("order.addNumber")))
        node(ADD_SAVE).assertIsEnabled().performClick()
        settle()
        assertEquals(shoes.id, source.additions.single().order)
        assertNull(deliveries.addition)
        assertFalse(keys().toString(), key(shoes) in keys())
    }

    @Test
    fun aRefusalIsSaidUnderTheFieldAndTheOrderStays() {
        show()
        openPage()
        source.failure = DeliveryApiError.DuplicateTracking(UUID(0, 9))
        node(ORDER_PAGE_NUMBER).performTextReplacement("1Z999AA10123456784")
        node(ORDER_PAGE_ADD).performClick()
        settle()
        assertEquals(shoes.id, shown())
        assertTrue(exists(ORDER_PAGE_FAILURE))
        assertTrue(says(text("add.alreadyExists")))
        assertTrue(key(shoes) in keys())
    }

    @Test
    fun pasteFillsTheFieldAndAFailedOneSaysSo() {
        show()
        openPage()
        deliveries.readClipboard = { null }
        node(ORDER_PAGE_PASTE).performClick()
        settle()
        assertTrue(says(text("add.pasteFailed")))

        deliveries.readClipboard = { " 1Z999AA10123456784 " }
        node(ORDER_PAGE_PASTE).performClick()
        settle()
        assertFalse(says(text("add.pasteFailed")))
        assertEquals("1Z999AA10123456784", node(ORDER_PAGE_NUMBER).fetchSemanticsNode().config.getOrNull(SemanticsProperties.EditableText)?.text)
        assertTrue(exists(ORDER_PAGE_ADD))
    }

    @Test
    fun theMenuRenamesTheOrder() {
        show()
        openPage()
        menu(ORDER_MENU_RENAME)
        assertTrue(says(text("order.rename")))
        node(RENAME_FIELD).performTextReplacement("  Trail shoes ")
        node(RENAME_SAVE).performClick()
        settle()
        assertEquals("change ${shoes.id} Trail shoes Size 42, blue", client.requests.last())
        compose.onNode(hasText("Trail shoes") and hasTestTag(PAGE_NAME), useUnmergedTree = true).assertExists()
    }

    @Test
    fun theMenuWritesTheNote() {
        show(orders = listOf(lamp))
        openPage(lamp)
        assertFalse(exists(PARCEL_NOTE_CARD))
        node(PAGE_MENU_BUTTON).performClick()
        settle()
        assertTrue(says(text("note.add")))
        node(ORDER_MENU_NOTE).performClick()
        settle()
        node(ORDER_NOTE_FIELD).performTextReplacement("Order 4471, size M")
        node(ORDER_NOTE_SAVE).performClick()
        settle()
        assertEquals("change ${lamp.id} Desk lamp Order 4471, size M", client.requests.last())
        assertFalse(exists(ORDER_NOTE_FIELD))
        assertTrue(says("Order 4471, size M"))
    }

    @Test
    fun deleteAsksAsAParcelsDoesThenTakesTheOrderAwayAndClosesThePage() {
        show(orders = listOf(shoes, lamp))
        openPage()
        node(PAGE_MENU_BUTTON).performClick()
        settle()
        node(ORDER_MENU_DELETE).assertContentDescriptionEquals(text("detail.delete"))
        node(ORDER_MENU_DELETE).performClick()
        settle()
        assertTrue(says(text("order.deleteQuestion")))
        assertTrue(says(text("order.deleteDescription")))
        assertFalse(client.requests.toString(), client.requests.any { it.startsWith("remove") })
        node(DELETE_CONFIRM).assertTextEquals(text("detail.delete")).performClick()
        settle()
        assertTrue(shown() != shoes.id)
        assertFalse(keys().toString(), key(shoes) in keys())
        assertTrue(keys().toString(), key(lamp) in keys())
        assertTrue(client.requests.contains("remove ${shoes.id}"))
    }

    @Test
    fun aDeleteTheServerRefusesBringsTheOrderBackAndSaysSo() {
        show(orders = listOf(shoes, lamp))
        client.removeFailure = DeliveryApiError.ServiceFailed(500)
        openPage()
        menu(ORDER_MENU_DELETE)
        node(DELETE_CONFIRM).performClick()
        settle()
        assertTrue(keys().toString(), key(shoes) in keys())
        assertTrue(exists(ACTION_ERROR))
    }

    // Archive and Restore

    @Test
    fun archiveLeavesThePageForTheArchiveAndItsUndoBringsTheOrderBack() {
        show(orders = listOf(shoes, lamp))
        openPage()
        menu(ORDER_MENU_ARCHIVE)
        assertTrue(shown() != shoes.id)
        assertTrue(client.requests.contains("archive ${shoes.id}"))
        assertFalse(keys().toString(), key(shoes) in keys())
        assertTrue(keys().toString(), ARCHIVE_KEY in keys())

        undoShown(shoes.label).performSemanticsAction(SemanticsActions.OnClick)
        settle()
        assertTrue(client.requests.contains("restore ${shoes.id}"))
        assertTrue(keys().toString(), key(shoes) in keys())
        assertFalse(exists(INLINE_TOAST))
    }

    @Test
    fun theCardsSwipeArchivesTheOrderWithItsUndoAndIsCounted() {
        show(orders = listOf(shoes, lamp))
        scrollTo(shoes)
        cardAction(text("parcel.archive"))
        assertTrue(client.requests.contains("archive ${shoes.id}"))
        assertFalse(keys().toString(), key(shoes) in keys())
        undoShown(shoes.label).assertExists()
        assertEquals(listOf("card-swipe-archive"), source.actions.filter { it.startsWith("card-swipe-") })
    }

    @Test
    fun withSwipesOnDeleteTheCardAsksInTheOrdersWordsBeforeDeleting() {
        show(orders = listOf(shoes, lamp))
        source.swipeAction.value = SwipeAction.Delete
        settle()
        scrollTo(shoes)
        cardAction(text("parcel.delete"))
        assertEquals(listOf("card-swipe-delete"), source.actions.filter { it.startsWith("card-swipe-") })
        assertTrue(says(text("order.deleteQuestion")))
        assertTrue(says(text("order.deleteDescription")))
        // The card springs back while it asks.
        assertTrue(keys().toString(), key(shoes) in keys())
        assertFalse(client.requests.toString(), client.requests.any { it.startsWith("remove") || it.startsWith("archive") })
        node(DELETE_CONFIRM).performClick()
        settle()
        assertTrue(client.requests.contains("remove ${shoes.id}"))
        assertFalse(keys().toString(), key(shoes) in keys())
        assertFalse(exists(INLINE_TOAST))
    }

    @Test
    fun anArchivedOrderStandsOnTheShelfAndItsPageRestoresIt() {
        show(orders = listOf(shoes.copy(archivedAt = ParcelOrderFixtures.ARCHIVED_AT), lamp))
        assertFalse(keys().toString(), key(shoes) in keys())
        compose.runOnUiThread { deliveries.openArchive(true) }
        settle()
        node(PARCEL_LIST).performScrollToKey(ARCHIVE_KEY)
        settle()
        node(ARCHIVED_ORDER_ROW).performClick()
        settle()
        assertEquals(shoes.id, shown())
        node(PAGE_MENU_BUTTON).performClick()
        settle()
        assertFalse(exists(ORDER_MENU_ARCHIVE))
        assertTrue(exists(ORDER_MENU_DELETE))
        node(ORDER_MENU_RESTORE).performClick()
        settle()
        assertTrue(client.requests.contains("restore ${shoes.id}"))
        assertTrue(shown() != shoes.id)
        assertTrue(keys().toString(), key(shoes) in keys())
    }

    @Test
    fun aFullAccountKeepsTheOrderArchivedAndSaysItIsFull() {
        show(orders = listOf(shoes.copy(archivedAt = ParcelOrderFixtures.ARCHIVED_AT)))
        val full = DeliveryApiError.Service("Your delivery box has reached its parcel limit")
        client.restoreFailure = full
        compose.runOnUiThread { deliveries.openAwaited(shoes.id) }
        settle()
        menu(ORDER_MENU_RESTORE)
        assertEquals(shoes.id, shown())
        assertFalse(keys().toString(), key(shoes) in keys())
        // In the page's alert, as a parcel's restore at the limit is.
        assertTrue(says("Your list is full. Archive or delete a few parcels, then try again."))
    }

    // A search and filters leave the orders as they leave the parcels, the archived ones under the Archived header (the
    // iPhone's `ParcelOrders.sorted` and `archived`)

    @Test
    fun aSearchLeavesTheOrdersItFindsAndCountsThem() {
        show(orders = listOf(shoes, lamp))
        search("lamp")
        assertEquals(listOf(key(lamp)), keys().filter { it == key(shoes) || it == key(lamp) })
        assertFalse(keys().toString(), "noResults" in keys())
        assertEquals("1 shown", deliveries.shownWords)
        search("bicycle")
        assertFalse(keys().toString(), key(shoes) in keys() || key(lamp) in keys())
        assertTrue(keys().toString(), "noResults" in keys())
        assertEquals("0 shown", deliveries.shownWords)
        search("")
        assertTrue(keys().toString(), key(shoes) in keys() && key(lamp) in keys())
        // Still to come, they are on their way, and an order has no carrier.
        filter(ParcelStatusFilter.Active)
        assertTrue(keys().toString(), key(shoes) in keys() && key(lamp) in keys())
        filter(ParcelStatusFilter.Delivered)
        assertFalse(keys().toString(), key(shoes) in keys() || key(lamp) in keys())
    }

    @Test
    fun aSearchShowsTheArchivedOrderItFindsUnderTheArchivedHeaderCountedThere() {
        show(orders = listOf(shoes.copy(archivedAt = ParcelOrderFixtures.ARCHIVED_AT), lamp))
        // By its note's words; no archived parcel matches, the order stands under the header alone.
        search("Blue")
        assertTrue(keys().toString(), archiveHeader in keys())
        node(PARCEL_LIST).performScrollToKey(ARCHIVE_KEY)
        settle()
        assertEquals("1", archivedCount())
        assertTrue(exists(ARCHIVED_ORDER_ROW))
        // The open order doesn't hold the words.
        assertFalse(keys().toString(), key(lamp) in keys())
        node(ARCHIVED_ORDER_ROW).performClick()
        settle()
        assertEquals(shoes.id, shown())
    }

    @Test
    fun aSearchThatDoesntFindTheArchivedOrderLeavesItOut() {
        show(orders = listOf(shoes.copy(archivedAt = ParcelOrderFixtures.ARCHIVED_AT), lamp))
        search("lamp")
        assertFalse(keys().toString(), ARCHIVE_KEY in keys() || archiveHeader in keys())
        assertTrue(keys().toString(), key(lamp) in keys())
        // Cleared, the order waits on the shelf again.
        search("")
        assertTrue(keys().toString(), ARCHIVE_KEY in keys())
        assertFalse(keys().toString(), archiveHeader in keys())
    }

    @Test
    fun theArchivedFilterCountsTheArchivedOrdersWithTheArchivedParcelsAndOtherFiltersLeaveThemOut() {
        val archived = DemoCards.archived()
        show(parcels = parcels() + archived, orders = listOf(shoes.copy(archivedAt = ParcelOrderFixtures.ARCHIVED_AT), lamp))
        filter(ParcelStatusFilter.Archived)
        node(PARCEL_LIST).performScrollToKey(ARCHIVE_KEY)
        settle()
        assertEquals("${archived.size + 1}", archivedCount())
        assertTrue(exists(ARCHIVED_ORDER_ROW))

        // Under the Active status, or a carrier chosen, no archived order: an order has neither. The carrier's archived
        // parcels still stand under the header.
        filter(ParcelStatusFilter.Active)
        assertFalse(keys().toString(), ARCHIVE_KEY in keys())
        filter(carrier = archived.first().carrier)
        node(PARCEL_LIST).performScrollToKey(ARCHIVE_KEY)
        settle()
        assertTrue(keys().toString(), archiveHeader in keys())
        assertFalse(exists(ARCHIVED_ORDER_ROW))
    }

    // A guest's cards swipe as an account's

    @Test
    fun aGuestsOrderCardSwipesToTheArchiveOnThisPhoneCountedAsAnAccountsIs() {
        show(session = AuthenticationState.Welcome, onPhone = listOf(shoes, lamp))
        scrollTo(shoes)
        cardAction(text("parcel.archive"))
        assertNotNull(phoneOrders().single { it.id == shoes.id }.archivedAt)
        assertFalse(keys().toString(), key(shoes) in keys())
        undoShown(shoes.label).assertExists()
        assertEquals(listOf("card-swipe-archive"), source.actions.filter { it.startsWith("card-swipe-") })
        assertEquals(1, source.actions.count { it == "order-archive" })
        assertEquals(emptyList<String>(), client.requests)
    }

    @Test
    fun withSwipesOnDeleteAGuestsOrderCardAsksBeforeDeletingItFromThisPhone() {
        show(session = AuthenticationState.Welcome, onPhone = listOf(shoes, lamp))
        source.swipeAction.value = SwipeAction.Delete
        settle()
        scrollTo(shoes)
        cardAction(text("parcel.delete"))
        assertEquals(listOf("card-swipe-delete"), source.actions.filter { it.startsWith("card-swipe-") })
        assertTrue(says(text("order.deleteQuestion")))
        assertTrue(keys().toString(), key(shoes) in keys())
        assertEquals(listOf(shoes.id, lamp.id), phoneOrders().map { it.id })
        node(DELETE_CONFIRM).performClick()
        settle()
        assertEquals(listOf(lamp.id), phoneOrders().map { it.id })
        assertFalse(keys().toString(), key(shoes) in keys())
        assertEquals(1, source.actions.count { it == "order-remove" })
        assertEquals(emptyList<String>(), client.requests)
    }

    // Add: both fields optional

    @Test
    fun aNameAloneKeepsAnOrderUnderAddParcel() {
        show(orders = emptyList())
        openAdd()
        assertEquals(text("add.title"), title())
        assertTrue(exists(ADD_TRACKING_OPTIONAL))
        assertFalse(says(text("order.hint")))
        node(ADD_SAVE).assertIsNotEnabled()
        assertTrue(buttonReads(text("app.addParcel")))

        node(ADD_NAME).performTextReplacement("  Desk lamp ")
        settle()
        node(ADD_SAVE).assertIsEnabled()
        assertTrue(buttonReads(text("app.addParcel")))
        assertFalse(buttonReads(text("order.keep")))
        node(ADD_SAVE).performClick()
        settle()

        assertEquals("keep Desk lamp", client.requests.first { it.startsWith("keep") })
        assertNull(deliveries.addition)
        assertTrue(keys().toString(), keys().any { it.startsWith("order-") })
        assertEquals(emptyList<FakeDeliveries.AdditionRequest>(), source.additions)
    }

    @Test
    fun anOrderJustKeptShowsWhateverTheListWasSearchedFor() {
        show(orders = listOf(shoes))
        fun keep(name: String) {
            openAdd()
            node(ADD_NAME).performTextReplacement(name)
            settle()
            node(ADD_SAVE).performClick()
            settle()
            assertNull(deliveries.addition)
        }
        search("lamp")
        // One the search finds leaves it as it is.
        keep("Lamp shade")
        assertEquals("lamp", deliveries.query)
        keep("Kettle")
        assertEquals("", deliveries.query)
        assertEquals(keys().toString(), 3, keys().count { it.startsWith("order-") })
    }

    @Test
    fun neitherANumberNorANameLeavesAddOffAndSilent() {
        show(orders = emptyList())
        openAdd()
        node(ADD_SAVE).assertIsNotEnabled().performClick()
        settle()
        assertFalse(exists(ADD_ERROR))
        assertTrue(client.requests.none { it.startsWith("keep") })

        node(ADD_TRACKING).performTextReplacement("1Z999AA10123456784")
        settle()
        node(ADD_SAVE).assertIsEnabled()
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
        assertTrue(says(text("order.failed")))
        assertTrue(exists(ADD_PARCEL))
        assertTrue(buttonReads(text("app.addParcel")))
    }

    // A guest's orders, on this phone

    @Test
    fun aGuestKeepsAnOrderOnThisPhoneWithANameAlone() {
        show(session = AuthenticationState.Welcome)
        openAdd()
        assertTrue(exists(ADD_TRACKING_OPTIONAL))
        node(ADD_NAME).performTextReplacement("  Desk lamp ")
        settle()
        node(ADD_SAVE).assertIsEnabled().performClick()
        settle()

        assertNull(deliveries.addition)
        val kept = DeviceOrders(source.deviceOrderDefaults).load().single()
        assertEquals("Desk lamp", kept.label)
        assertTrue(keys().toString(), key(kept) in keys())
        assertEquals(DeliveryAnalytics.Outcome.Success, source.outcomes[source.actions.lastIndexOf("order-add")])
        assertEquals(emptyList<String>(), client.requests)
    }

    @Test
    fun aGuestsOrderGoesAsItsNumberComes() {
        show(session = AuthenticationState.Welcome, onPhone = listOf(shoes))
        openPage()
        node(ORDER_PAGE_NUMBER).performTextReplacement("1Z999AA10123456784")
        settle()
        node(ORDER_PAGE_ADD).performClick()
        settle()

        assertEquals(shoes.id, source.additions.single().order)
        assertFalse(keys().toString(), key(shoes) in keys())
        assertEquals(emptyList<ParcelOrder>(), DeviceOrders(source.deviceOrderDefaults).load())
        assertEquals(1, source.actions.count { it == "order-number" })
    }

    @Test
    fun ordersAReadMissedComeWithTheListsNextOne() {
        source = FakeDeliveries(parcels(), reader)
        client.orders = listOf(shoes)
        client.failure = IOException("offline")
        compose.setContent {
            CompositionLocalProvider(LocalDeliveriesState provides { deliveries = it }) {
                RootHost(state = reader, source = source, reduceMotion = true)
            }
        }
        settle()
        assertFalse(keys().toString(), key(shoes) in keys())
        // The line is back: the list is read again by itself, and its orders with it.
        client.failure = null
        compose.runOnUiThread { source.listReadAt.value = Instant.now() }
        settle()
        assertTrue(keys().toString(), key(shoes) in keys())
    }

    @Test
    fun aGuestsAddNeedsANumberOnceThePhoneHasNoRoom() {
        val parcels = parcels()
        val full = List(DeviceOrders.ROOM - parcels.size) { ParcelOrder(UUID(1, it.toLong()), "Order $it", createdAt = ParcelOrderFixtures.CREATED_AT) }
        show(parcels = parcels, session = AuthenticationState.Welcome, onPhone = full)
        openAdd()
        assertFalse(exists(ADD_TRACKING_OPTIONAL))
        node(ADD_NAME).performTextReplacement("Desk lamp")
        settle()
        node(ADD_SAVE).assertIsNotEnabled()
    }
}
