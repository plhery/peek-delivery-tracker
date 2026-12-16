package com.plhery.peekdeliverytracker.ui.deliveries

import androidx.activity.ComponentActivity
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.test.hasAnyAncestor
import androidx.compose.ui.test.hasTestTag
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.v2.createAndroidComposeRule
import androidx.compose.ui.test.onAllNodesWithTag
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.core.AppLanguage
import com.plhery.peekdeliverytracker.core.AuthUser
import com.plhery.peekdeliverytracker.core.AuthenticationState
import com.plhery.peekdeliverytracker.core.Localizer
import com.plhery.peekdeliverytracker.core.ShopShown
import com.plhery.peekdeliverytracker.core.ShopStoppedBanner
import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.FromShop
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.ParcelShop
import com.plhery.peekdeliverytracker.core.api.ShopId
import com.plhery.peekdeliverytracker.core.api.ShopPause
import com.plhery.peekdeliverytracker.core.isDelivered
import com.plhery.peekdeliverytracker.core.shopProfile
import com.plhery.peekdeliverytracker.ui.PHONE
import com.plhery.peekdeliverytracker.ui.RootHost
import com.plhery.peekdeliverytracker.ui.settings.FakeShop
import com.plhery.peekdeliverytracker.ui.settings.SHOP_IMPORT_CONTINUE
import com.plhery.peekdeliverytracker.ui.settings.SHOP_IMPORT_READ_NOW
import com.plhery.peekdeliverytracker.ui.settings.SHOP_SIGN_IN
import com.plhery.peekdeliverytracker.ui.settings.ShopImportFixtures.amazon
import com.plhery.peekdeliverytracker.ui.settings.ShopImportFixtures.offer
import com.plhery.peekdeliverytracker.ui.settings.ShopSiteAsk
import java.util.UUID
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Rule
import org.junit.Test
import org.junit.rules.RuleChain
import org.junit.runner.RunWith
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/**
 * A parcel only the phone follows from its shop, whose site the phone stopped reading: "Updates stopped" after its card's
 * shop line, and on its page why, with Import from shops' way back for the site, which opens Settings and begins it
 * there. Nothing for a parcel delivered, one its carrier follows, or one not paused. Counted shown, by place and why,
 * and the button pressed; for an account and a guest alike.
 */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = PHONE)
class ShopStoppedTest {
    private val compose = createAndroidComposeRule<ComponentActivity>()

    @get:Rule
    val rules: RuleChain = RuleChain.outerRule(ZurichTime()).around(compose)

    private lateinit var source: FakeDeliveries
    private lateinit var deliveries: DeliveriesState
    private val localizer = Localizer(AppLanguage.En, variant = "android")
    private val account = UUID(0, 11)
    private val reader = AuthenticationState.SignedIn(AuthUser(account, email = "reader@example.com"))
    private val amazon = FromShop(ShopId.Amazon, "Amazon")

    @Before
    fun forget() = ShopShown.reset()

    /**
     * Two parcels on their way and one delivered, from the demo's, imported from amazon.fr while [paused]: the first
     * Amazon delivers itself, which only the phone follows, the second its carrier follows, and the delivered one too
     * Amazon's own.
     */
    private fun parcels(paused: ShopPause? = ShopPause.SignedOut, shop: FromShop? = amazon): List<Parcel> {
        val all = DemoCards.parcels().filter { it.archivedAt == null }
        val (phone, carrier) = all.filter { !it.isDelivered }.take(2)
        val site = ParcelShop("amazon.fr", readAt = "2026-12-10T08:00:00Z", paused = paused)
        fun amazonsOwn(parcel: Parcel) = parcel.copy(carrier = CarrierId.AmazonLogistics, trackingNumber = "TBA312345678901", shop = site, fromShop = shop)
        return listOf(amazonsOwn(phone), carrier.copy(shop = site, fromShop = shop), amazonsOwn(all.first { it.isDelivered }))
    }

    private fun show(parcels: List<Parcel> = parcels(), session: AuthenticationState = reader, offered: Boolean = true) {
        source = FakeDeliveries(parcels, session).apply {
            isGuest = session == AuthenticationState.Welcome
            if (offered) {
                shopImportFake.offer = offer(amazon())
                shopImportFake.served = mapOf("amazon" to FakeShop.SERVED)
            }
        }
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

    private fun text(key: String, variables: Map<String, Any> = emptyMap()) = localizer.text(key, variables)

    private fun exists(tag: String): Boolean = compose.onAllNodesWithTag(tag, useUnmergedTree = true).fetchSemanticsNodes().isNotEmpty()

    private fun says(words: String): Boolean = compose.onAllNodes(hasText(words), useUnmergedTree = true).fetchSemanticsNodes().isNotEmpty()

    /** How many cards' shop lines read [words]. */
    private fun lines(words: String): Int =
        compose.onAllNodes(hasTestTag(CARD_SHOP_LINE) and hasText(words), useUnmergedTree = true).fetchSemanticsNodes().size

    /** The stopped parcels' actions counted, each with why and where. */
    private fun counted(): List<Triple<String, String?, String?>> =
        source.actions.indices.filter { source.actions[it].startsWith("shop-stopped") }.map { Triple(source.actions[it], source.reasons[it], source.spots[it]) }

    private fun openPage(parcel: Parcel) {
        compose.runOnUiThread { deliveries.navigator.open(parcel.id) }
        settle()
    }

    /** Presses the notice's button reading [words]. */
    private fun press(words: String) {
        compose.onNode(hasText(words) and hasAnyAncestor(hasTestTag(PAGE_SHOP_STOPPED)), useUnmergedTree = true).performScrollTo().performClick()
        settle()
    }

    /** The line under a card's name, now that the shop has its pill by the carrier's mark. */
    private val stoppedLine get() = text("parcel.shopStopped")

    /** How many cards wear their shop's pill. */
    private fun badges(): Int = compose.onAllNodesWithTag(CARD_SHOP_BADGE, useUnmergedTree = true).fetchSemanticsNodes().size

    // The card

    @Test
    fun onlyTheParcelThePhoneFollowsSaysItsUpdatesStoppedAndIsCountedOnce() {
        show()
        assertEquals(1, lines(stoppedLine))
        // Its carrier follows the other, and the third is delivered: they have no line, and all three wear the shop's pill.
        assertEquals(1, compose.onAllNodesWithTag(CARD_SHOP_LINE, useUnmergedTree = true).fetchSemanticsNodes().size)
        assertEquals(3, badges())
        assertEquals(listOf(Triple("shop-stopped-shown", "signed_out", "card")), counted().filter { it.third == "card" })
    }

    @Test
    fun aCardWithoutAShopSaysItAlone() {
        show(parcels(shop = null))
        assertEquals(1, lines(stoppedLine))
        assertEquals(0, badges())
        assertEquals(listOf(Triple("shop-stopped-shown", "signed_out", "card")), counted().filter { it.third == "card" })
    }

    @Test
    fun aSiteStillReadSaysNothing() {
        show(parcels(paused = null))
        assertEquals(0, lines(stoppedLine))
        assertFalse(says(text("parcel.shopStopped")))
        assertFalse(exists(listShopStoppedTag(ShopStoppedBanner("amazon.fr", ShopPause.SignedOut, 1))))
        assertEquals(emptyList<Triple<String, String?, String?>>(), counted())
    }

    // The list's banner

    /** "amazon.fr signed you out. 1 parcel stopped updating.", counted once, and its Sign in begins the site's sign-in. */
    @Test
    fun theListsBannerSaysWhichSiteStoppedHowManyAndSignsIn() {
        show()
        val banner = ShopStoppedBanner("amazon.fr", ShopPause.SignedOut, 1)
        assertTrue(exists(listShopStoppedTag(banner)))
        val words = text("shopImport.stopped.signedOut", mapOf("site" to "amazon.fr")) + " " + text("shopImport.stopped.count.many", mapOf("count" to 1))
        assertTrue(words, says(words))
        assertTrue(says(text("shopImport.signIn")))
        assertEquals(listOf(Triple("shop-stopped-shown", "signed_out", "banner")), counted().filter { it.third == "banner" })

        compose.onNodeWithTag(LIST_SHOP_STOPPED_BUTTON, useUnmergedTree = true).performClick()
        settle()
        assertEquals(Triple("shop-stopped-open", "signed_out", "banner"), counted().last())
        assertTrue(deliveries.showingAccount)
        assertTrue(exists(SHOP_SIGN_IN))
        assertEquals(shopProfile(account, "amazon.fr"), source.shopPages.made.last().profile)
    }

    /** One banner for each site and reason, counting its parcels, each counted shown once with why. */
    @Test
    fun eachSiteAndReasonHasItsBanner() {
        val all = DemoCards.parcels().filter { it.archivedAt == null && !it.isDelivered }
        fun own(parcel: Parcel, site: String, paused: ShopPause, number: String) =
            parcel.copy(carrier = CarrierId.AmazonLogistics, trackingNumber = number, shop = ParcelShop(site, paused = paused), fromShop = amazon)
        show(
            listOf(
                own(all[0], "amazon.fr", ShopPause.SignedOut, "TBA312345678901"),
                own(all[1], "amazon.fr", ShopPause.SignedOut, "TBA312345678902"),
                own(all[2], "amazon.de", ShopPause.Check, "TBA312345678903"),
            ),
        )
        assertTrue(exists(listShopStoppedTag(ShopStoppedBanner("amazon.fr", ShopPause.SignedOut, 2))))
        assertTrue(exists(listShopStoppedTag(ShopStoppedBanner("amazon.de", ShopPause.Check, 1))))
        assertTrue(says(text("shopImport.stopped.signedOut", mapOf("site" to "amazon.fr")) + " " + text("shopImport.stopped.count.many", mapOf("count" to 2))))
        assertTrue(says(text("shopImport.stopped.check", mapOf("site" to "amazon.de")) + " " + text("shopImport.stopped.count.many", mapOf("count" to 1))))
        assertEquals(
            setOf(Triple("shop-stopped-shown", "signed_out", "banner"), Triple("shop-stopped-shown", "check", "banner")),
            counted().filter { it.third == "banner" }.toSet(),
        )
        assertEquals(2, counted().count { it.third == "banner" })
    }

    // The page

    @Test
    fun thePageSaysWhyAndSignInBeginsTheSitesSignInInSettings() {
        val parcels = parcels()
        show(parcels)
        openPage(parcels[0])
        assertTrue(exists(PAGE_SHOP_STOPPED))
        assertTrue(says(text("parcel.shopStopped.title", mapOf("shop" to "Amazon"))))
        assertTrue(says(text("parcel.shopStopped.signedOut", mapOf("site" to "amazon.fr"))))
        assertEquals(Triple("shop-stopped-shown", "signed_out", "page"), counted().last())

        press(text("shopImport.signIn"))
        assertEquals(Triple("shop-stopped-open", "signed_out", "page"), counted().last())
        // Settings' Import from shops begins the sign-in to amazon.fr, as its own button does.
        assertTrue(deliveries.showingAccount)
        assertNull(deliveries.shopAsk)
        assertTrue(exists(SHOP_SIGN_IN))
        assertEquals(shopProfile(account, "amazon.fr"), source.shopPages.made.last().profile)
        assertEquals(listOf("https://www.amazon.fr/your-orders/orders"), source.shopPages.made.last().loads)
    }

    /** The page of a parcel paused for [paused] says [why] and offers [button], which begins the site's sign-in. */
    private fun saysWhyAndNames(paused: ShopPause, why: String, button: String) {
        val parcels = parcels(paused)
        show(parcels)
        openPage(parcels[0])
        assertTrue(says(text(why, mapOf("site" to "amazon.fr"))))
        press(text(button))
        assertEquals(Triple("shop-stopped-open", paused.rawValue, "page"), counted().last())
        assertTrue(exists(SHOP_SIGN_IN))
    }

    @Test
    fun aCheckAsksToConfirmItsYou() = saysWhyAndNames(ShopPause.Check, "parcel.shopStopped.check", "shopImport.confirm")

    @Test
    fun aDisconnectedSiteAsksToConnect() = saysWhyAndNames(ShopPause.Disconnected, "parcel.shopStopped.disconnected", "shopImport.connect")

    @Test
    fun theButtonAsksSettingsForTheSitesCheck() {
        val parcels = parcels(ShopPause.Check)
        show(parcels, offered = false)
        openPage(parcels[0])
        // Import from shops isn't offered: the notice says why, with nothing to press, and so does the list's banner.
        assertTrue(exists(PAGE_SHOP_STOPPED))
        assertFalse(says(text("shopImport.confirm")))
        assertTrue(exists(listShopStoppedTag(ShopStoppedBanner("amazon.fr", ShopPause.Check, 1))))
        assertFalse(exists(LIST_SHOP_STOPPED_BUTTON))
        compose.runOnUiThread { deliveries.shopSignIn("amazon.fr", checking = true) }
        assertEquals(ShopSiteAsk("amazon.fr", checking = true), deliveries.shopAsk)
    }

    @Test
    fun aParcelItsCarrierFollowsOrDeliveredHasNoNotice() {
        val parcels = parcels()
        show(parcels)
        openPage(parcels[1])
        assertFalse(exists(PAGE_SHOP_STOPPED))
        openPage(parcels[2])
        assertFalse(exists(PAGE_SHOP_STOPPED))
        assertTrue(counted().none { it.third == "page" })
    }

    @Test
    fun aGoodReadTakesTheNoticeAway() {
        val parcels = parcels()
        show(parcels)
        openPage(parcels[0])
        assertTrue(exists(PAGE_SHOP_STOPPED))
        source.parcels.value = parcels.map { it.copy(shop = it.shop?.copy(paused = null)) }
        settle()
        assertFalse(exists(PAGE_SHOP_STOPPED))
    }

    // Add's offer of Import from shops

    @Test
    fun addsAskOpensTheShopsPageToConnect() {
        show(parcels(paused = null))
        compose.runOnUiThread { deliveries.importFrom("amazon") }
        settle()
        assertTrue(deliveries.showingAccount)
        assertNull(deliveries.shopAsk)
        assertTrue(exists(SHOP_IMPORT_CONTINUE))
        assertFalse(exists(SHOP_SIGN_IN))
    }

    @Test
    fun addsAskOpensTheShopsSitesWhereOneIsConnectedHere() {
        show(parcels(paused = null))
        source.shopConnections.connected(account, "amazon", "amazon.fr", background = false)
        compose.runOnUiThread { deliveries.importFrom("amazon") }
        settle()
        assertNull(deliveries.shopAsk)
        assertTrue(exists(SHOP_IMPORT_READ_NOW))
        assertFalse(exists(SHOP_SIGN_IN))
    }

    @Test
    fun addsAskForAShopNotOfferedOpensNoPage() {
        show(parcels(paused = null))
        compose.runOnUiThread { deliveries.importFrom("temu") }
        settle()
        assertTrue(deliveries.showingAccount)
        assertFalse(exists(SHOP_IMPORT_CONTINUE))
        assertFalse(exists(SHOP_IMPORT_READ_NOW))
    }

    // A guest

    @Test
    fun aGuestsParcelSaysItAndSignsInUnderThePhonesGuest() {
        val parcels = parcels()
        show(parcels, session = AuthenticationState.Welcome)
        assertEquals(1, lines(stoppedLine))
        openPage(parcels[0])
        assertTrue(exists(PAGE_SHOP_STOPPED))
        press(text("shopImport.signIn"))
        assertEquals(
            listOf(
                Triple("shop-stopped-shown", "signed_out", "card"),
                Triple("shop-stopped-shown", "signed_out", "page"),
                Triple("shop-stopped-open", "signed_out", "page"),
            ),
            counted().filter { it.third != "banner" },
        )
        assertTrue(exists(SHOP_SIGN_IN))
        assertEquals(shopProfile(GUEST_SHOP_OWNER, "amazon.fr"), source.shopPages.made.last().profile)
    }
}
