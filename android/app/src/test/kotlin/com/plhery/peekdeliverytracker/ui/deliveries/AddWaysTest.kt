package com.plhery.peekdeliverytracker.ui.deliveries

import androidx.activity.ComponentActivity
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.test.SemanticsNodeInteraction
import androidx.compose.ui.test.assertIsEnabled
import androidx.compose.ui.test.getUnclippedBoundsInRoot
import androidx.compose.ui.test.hasAnyAncestor
import androidx.compose.ui.test.hasTestTag
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.v2.createAndroidComposeRule
import androidx.compose.ui.test.onAllNodesWithTag
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performTextReplacement
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.height
import androidx.compose.ui.unit.width
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.core.AppLanguage
import com.plhery.peekdeliverytracker.core.AuthUser
import com.plhery.peekdeliverytracker.core.AuthenticationState
import com.plhery.peekdeliverytracker.core.DateParser
import com.plhery.peekdeliverytracker.core.Localizer
import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.ShopLinkFailure
import com.plhery.peekdeliverytracker.core.api.ShopLinkResponse
import com.plhery.peekdeliverytracker.core.api.ShopPlatform
import com.plhery.peekdeliverytracker.core.api.SyncStatus
import com.plhery.peekdeliverytracker.core.api.UnresolvedShopLink
import com.plhery.peekdeliverytracker.ui.PHONE
import com.plhery.peekdeliverytracker.ui.Recreation
import com.plhery.peekdeliverytracker.ui.RootHost
import com.plhery.peekdeliverytracker.ui.arrival.UNLOCK_LATER
import com.plhery.peekdeliverytracker.ui.arrival.UnlockReason
import com.plhery.peekdeliverytracker.ui.settings.ADD_BY_EMAIL_START
import com.plhery.peekdeliverytracker.ui.settings.ASSISTANTS_ADDRESS
import com.plhery.peekdeliverytracker.ui.settings.AddByEmailFixtures
import com.plhery.peekdeliverytracker.ui.settings.AssistantsFixtures
import com.plhery.peekdeliverytracker.ui.settings.SETTINGS_BACK
import com.plhery.peekdeliverytracker.ui.settings.ShopImportFixtures
import com.plhery.peekdeliverytracker.ui.settings.shopImportShopTag
import java.time.Duration
import java.util.UUID
import kotlin.math.abs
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
 * Add's other ways ([AddWaysRow]): under Add's button, "or let Peek add them" and a chip for each way Settings shows a
 * row for (Import from shops, Add by email, Assistants), none in the demo, none where Add gives an order its number or
 * waits for a shop; each closes Add and opens its page in Settings, a guest's Emails and ChatGPT the sign-in first.
 * Counted once an opening as they show, and as each is pressed. On synthetic offers; the sign-in that then opens the
 * page is [com.plhery.peekdeliverytracker.ui.arrival.UnlockSheetTest]'s.
 */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = PHONE)
class AddWaysTest {
    private val compose = createAndroidComposeRule<ComponentActivity>()

    @get:Rule
    val rules: RuleChain = RuleChain.outerRule(ZurichTime()).around(compose)

    private lateinit var source: FakeDeliveries
    private lateinit var deliveries: DeliveriesState
    private val localizer = Localizer(AppLanguage.En, variant = "android")
    private val reader = AuthenticationState.SignedIn(AuthUser(UUID(0, 11), email = "reader@example.com"))

    /** Who is signed in, as [show] starts and as a test then changes it. */
    private var session by mutableStateOf<AuthenticationState>(reader)

    private val lamp = Parcel(
        id = UUID.fromString("00000000-0000-4000-8000-000000000701"), trackingNumber = "TESTLAMP0001", label = "Desk lamp",
        carrier = CarrierId.Unknown, createdAt = DateParser.isoString(CAPTURED.minus(Duration.ofHours(1))),
        syncStatus = SyncStatus.Ok, notificationsMuted = false,
    )

    private val link = "https://hm.delivery-status.com/de/de/?s=synthetic-key"

    private val chips = listOf(ADD_WAYS_SHOPS, ADD_WAYS_EMAILS, ADD_WAYS_CHATGPT)

    /** The list under [session], where the server offers Import from shops, Add by email and Assistants unless not [offered]. */
    private fun show(
        session: AuthenticationState = reader,
        offered: Boolean = true,
        recreation: Recreation? = null,
        prepare: FakeDeliveries.() -> Unit = {},
    ) {
        this.session = session
        source = FakeDeliveries(listOf(lamp), session).apply {
            isGuest = session == AuthenticationState.Welcome
            if (offered) {
                shopImportFake.offer = ShopImportFixtures.offer()
                addByEmailClient.offer = AddByEmailFixtures.offer(inbox = null)
                assistantsClient.offer = AssistantsFixtures.offer()
            }
            prepare()
        }
        val content: @Composable () -> Unit = {
            CompositionLocalProvider(LocalDeliveriesState provides { deliveries = it }) {
                RootHost(state = this.session, source = source, reduceMotion = true)
            }
        }
        if (recreation != null) recreation.setContent(content) else compose.setContent(content)
        settle()
    }

    private fun settle() {
        compose.mainClock.advanceTimeBy(1_000)
        compose.waitForIdle()
    }

    private fun text(key: String) = localizer.text(key)

    private fun exists(tag: String): Boolean = compose.onAllNodesWithTag(tag, useUnmergedTree = true).fetchSemanticsNodes().isNotEmpty()

    private fun node(tag: String): SemanticsNodeInteraction = compose.onNodeWithTag(tag)

    private fun bounds(tag: String) = compose.onNodeWithTag(tag, useUnmergedTree = true).getUnclippedBoundsInRoot()

    /** The chips Add shows, in their order. */
    private fun shown(): List<String> = chips.filter(::exists).sortedBy { bounds(it).left.value }

    /** The ways' counts, each with its way and what it did. */
    private fun counted(): List<Triple<String, String?, String?>> =
        source.actions.indices.filter { source.actions[it].startsWith("add-ways") }.map { Triple(source.actions[it], source.reasons[it], source.spots[it]) }

    private fun open() {
        node(ADD_BUTTON).performClick()
        settle()
    }

    private fun press(tag: String) {
        node(tag).performClick()
        settle()
    }

    @Test
    fun underAddsButtonTheLineAndAChipForEachWayCentred() {
        show()
        open()
        assertEquals(chips, shown())
        assertEquals(text("add.ways.title"), node(ADD_WAYS_TITLE).fetchSemanticsNode().config.getOrNull(SemanticsProperties.Text)?.joinToString())
        // Each a button read as its word.
        for ((tag, key) in chips.zip(listOf("add.ways.shops", "add.ways.emails", "add.ways.chatgpt"))) {
            val chip = node(tag).assertIsEnabled().fetchSemanticsNode().config
            assertEquals(Role.Button, chip.getOrNull(SemanticsProperties.Role))
            assertEquals(listOf(text(key)), chip.getOrNull(SemanticsProperties.Text)?.map { it.text })
            assertTrue(bounds(tag).height >= 44.dp)
        }
        // Under the button, the line over the chips, on one line and centred.
        assertTrue(bounds(ADD_SAVE).bottom <= bounds(ADD_WAYS_TITLE).top)
        assertTrue(bounds(ADD_WAYS_TITLE).bottom <= bounds(ADD_WAYS_SHOPS).top)
        assertEquals(1, chips.map { bounds(it).top }.distinct().size)
        val width = compose.onRoot().getUnclippedBoundsInRoot().width
        val middle = (bounds(ADD_WAYS_SHOPS).left + bounds(ADD_WAYS_CHATGPT).right) / 2
        assertTrue("$middle", abs((middle - width / 2).value) < 1f)
        assertEquals(listOf(Triple("add-ways-shown", null, null)), counted())
    }

    @Test
    fun shownIsCountedOnceAnOpening() {
        show()
        open()
        node(ADD_TRACKING).performTextReplacement("TESTLAMP0002")
        settle()
        node(ADD_NAME).performTextReplacement("Kettle")
        settle()
        assertEquals(1, counted().size)
        compose.runOnIdle { deliveries.closeAdd() }
        settle()
        open()
        assertEquals(listOf(Triple("add-ways-shown", null, null), Triple("add-ways-shown", null, null)), counted())
    }

    @Test
    fun shownIsCountedOnceThroughAWindowMadeAgain() {
        val recreation = Recreation(compose)
        show(recreation = recreation)
        open()
        recreation.recreate(parceled = true)
        compose.mainClock.autoAdvance = true
        settle()
        assertEquals(chips, shown())
        assertEquals(1, counted().size)
    }

    /** A server set up for none of them (404 for adding by email and assistants, no shop offered): no line, no row. */
    @Test
    fun noWayOfferedHasNoLineAndNoRow() {
        show(offered = false)
        open()
        assertTrue(exists(ADD_SAVE))
        assertFalse(exists(ADD_WAYS))
        assertFalse(exists(ADD_WAYS_TITLE))
        assertEquals(emptyList<Triple<String, String?, String?>>(), counted())
    }

    /** Each chip where Settings shows its row: assistants on, adding by email off, a shop with no site offered. */
    @Test
    fun eachChipFollowsItsSettingsRow() {
        show(offered = false) {
            assistantsClient.offer = AssistantsFixtures.offer()
            shopImportFake.offer = ShopImportFixtures.offer(ShopImportFixtures.amazon(open = emptyList()))
        }
        open()
        assertEquals(listOf(ADD_WAYS_CHATGPT), shown())
        assertTrue(exists(ADD_WAYS_TITLE))
        // The reads Settings makes as it opens, once.
        assertEquals(listOf("read"), source.addByEmailClient.requests)
        assertEquals(listOf("read"), source.assistantsClient.requests)
    }

    /** A paused shop is still offered, as Settings' row offers it. */
    @Test
    fun aShopWhoseSitesArePausedStillHasShops() {
        show(offered = false) { shopImportFake.offer = ShopImportFixtures.offer(ShopImportFixtures.amazon(open = emptyList(), paused = listOf("amazon.fr"))) }
        open()
        assertEquals(listOf(ADD_WAYS_SHOPS), shown())
    }

    /** A guest's server says nothing of adding by email or assistants, which need an account: both show, unread. */
    @Test
    fun aGuestHasShopsWhereOfferedAndEmailsAndChatGpt() {
        show(session = AuthenticationState.Welcome, offered = false) { shopImportFake.offer = ShopImportFixtures.offer() }
        open()
        assertEquals(chips, shown())
        assertEquals(emptyList<String>(), source.addByEmailClient.requests)
        assertEquals(emptyList<String>(), source.assistantsClient.requests)
    }

    @Test
    fun aGuestWithNoShopOfferedHasEmailsAndChatGpt() {
        show(session = AuthenticationState.Welcome, offered = false)
        open()
        assertEquals(listOf(ADD_WAYS_EMAILS, ADD_WAYS_CHATGPT), shown())
    }

    @Test
    fun theDemoHasNone() {
        show(session = AuthenticationState.Demo)
        open()
        assertTrue(exists(ADD_SAVE))
        assertFalse(exists(ADD_WAYS))
        assertEquals(emptyList<Triple<String, String?, String?>>(), counted())
    }

    @Test
    fun notWhereAddGivesAnOrderItsNumber() {
        show()
        compose.runOnIdle { deliveries.addNumber(ParcelOrderFixtures.shoes) }
        settle()
        assertTrue(exists(ADD_SAVE))
        assertFalse(exists(ADD_WAYS))
        assertEquals(emptyList<Triple<String, String?, String?>>(), counted())
    }

    @Test
    fun notWhileAddOffersToWaitForAShop() {
        show {
            shopLinkAnswer = ShopLinkResponse(
                links = 1, parcels = emptyList(),
                unresolved = listOf(
                    UnresolvedShopLink(
                        platform = ShopPlatform.Parcellab, platformName = "parcelLab", shopName = "H&M",
                        reason = ShopLinkFailure.NoTrackingYet, waitable = true,
                    ),
                ),
            )
        }
        open()
        assertTrue(exists(ADD_WAYS))
        node(ADD_TRACKING).performTextReplacement(link)
        compose.waitForIdle()
        settle()
        assertTrue(compose.onAllNodes(hasText(localizer.text("shopLink.wait", mapOf("shop" to "H&M"))) and hasAnyAncestor(hasTestTag(ADD_SAVE)), useUnmergedTree = true).fetchSemanticsNodes().isNotEmpty())
        assertFalse(exists(ADD_WAYS))
        // And back as the link goes.
        node(ADD_TRACKING).performTextReplacement("")
        settle()
        assertTrue(exists(ADD_WAYS))
        assertEquals(1, counted().size)
    }

    @Test
    fun shopsClosesAddAndOpensImportFromShops() {
        show()
        open()
        press(ADD_WAYS_SHOPS)
        assertNull(deliveries.addition)
        assertTrue(deliveries.showingAccount)
        assertNull(deliveries.pageAsk)
        assertTrue(exists(SETTINGS_BACK))
        assertTrue(exists(shopImportShopTag("amazon")))
        assertEquals(Triple("add-ways-open", "shops", "page"), counted().last())
        assertEquals(listOf("account", "shop-import"), source.views.takeLast(2))
    }

    @Test
    fun emailsClosesAddAndOpensAddByEmail() {
        show()
        open()
        press(ADD_WAYS_EMAILS)
        assertNull(deliveries.addition)
        assertTrue(deliveries.showingAccount)
        assertNull(deliveries.pageAsk)
        assertTrue(exists(ADD_BY_EMAIL_START))
        assertEquals(Triple("add-ways-open", "emails", "page"), counted().last())
    }

    @Test
    fun chatGptClosesAddAndOpensAssistants() {
        show()
        open()
        press(ADD_WAYS_CHATGPT)
        assertNull(deliveries.addition)
        assertTrue(deliveries.showingAccount)
        assertNull(deliveries.pageAsk)
        assertTrue(exists(ASSISTANTS_ADDRESS))
        assertEquals(Triple("add-ways-open", "chatgpt", "page"), counted().last())
        // Back goes to Settings, which closes with nothing asked of it.
        press(SETTINGS_BACK)
        assertFalse(exists(ASSISTANTS_ADDRESS))
        compose.runOnIdle { deliveries.closeAccount() }
        settle()
        compose.runOnIdle { deliveries.account() }
        settle()
        assertFalse(exists(SETTINGS_BACK))
    }

    /** A guest's Shops opens Import from shops as Settings offers it to a guest. */
    @Test
    fun aGuestsShopsOpensImportFromShops() {
        show(session = AuthenticationState.Welcome)
        open()
        press(ADD_WAYS_SHOPS)
        assertNull(source.unlock.reason)
        assertTrue(deliveries.showingAccount)
        assertTrue(exists(shopImportShopTag("amazon")))
        assertEquals(Triple("add-ways-open", "shops", "page"), counted().last())
    }

    /** A guest's Emails and ChatGPT close Add and ask to sign in, over the list; "Not now" leaves the list. */
    @Test
    fun aGuestsEmailsAndChatGptAskToSignInFirst() {
        show(session = AuthenticationState.Welcome)
        open()
        press(ADD_WAYS_EMAILS)
        assertNull(deliveries.addition)
        assertEquals(UnlockReason.Account, source.unlock.reason)
        assertEquals("sign-in", source.views.last())
        assertFalse(deliveries.showingAccount)
        assertEquals(Triple("add-ways-open", "emails", "sign-in"), counted().last())
        press(UNLOCK_LATER)
        assertNull(source.unlock.reason)
        assertFalse(deliveries.showingAccount)

        open()
        press(ADD_WAYS_CHATGPT)
        assertEquals(UnlockReason.Account, source.unlock.reason)
        assertEquals(Triple("add-ways-open", "chatgpt", "sign-in"), counted().last())
    }

    /** The phone turned while a guest signs in for Emails: its page still opens once signed in. */
    @Test
    fun aWindowMadeAgainDuringTheSignInStillOpensThePage() {
        val recreation = Recreation(compose)
        show(session = AuthenticationState.Welcome, recreation = recreation)
        open()
        press(ADD_WAYS_EMAILS)
        assertEquals(UnlockReason.Account, source.unlock.reason)
        recreation.recreate(parceled = true)
        compose.mainClock.autoAdvance = true
        settle()
        assertFalse(deliveries.showingAccount)
        compose.runOnIdle { this.session = reader }
        settle()
        assertTrue(deliveries.showingAccount)
        assertTrue(exists(ADD_BY_EMAIL_START))
    }

    /** Signed in while the window was away: its page opens with the window. */
    @Test
    fun signedInWhileTheWindowIsMadeAgainOpensThePage() {
        val recreation = Recreation(compose)
        show(session = AuthenticationState.Welcome, recreation = recreation)
        open()
        press(ADD_WAYS_EMAILS)
        recreation.recreate(parceled = true) {
            this.session = reader
            source.unlock.close()
        }
        compose.mainClock.autoAdvance = true
        settle()
        assertTrue(deliveries.showingAccount)
        assertTrue(exists(ADD_BY_EMAIL_START))
    }
}
