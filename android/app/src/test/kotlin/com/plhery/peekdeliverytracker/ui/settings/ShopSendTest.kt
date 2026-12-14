package com.plhery.peekdeliverytracker.ui.settings

import androidx.activity.ComponentActivity
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.test.SemanticsNodeInteraction
import androidx.compose.ui.test.hasTestTag
import androidx.compose.ui.test.junit4.v2.createAndroidComposeRule
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.core.AppLanguage
import com.plhery.peekdeliverytracker.core.AuthUser
import com.plhery.peekdeliverytracker.core.AuthenticationState
import com.plhery.peekdeliverytracker.core.Localizer
import com.plhery.peekdeliverytracker.core.ShopConnections
import com.plhery.peekdeliverytracker.core.api.ShopPageCensusPage
import com.plhery.peekdeliverytracker.core.api.ShopPageSampleRequestWhy
import com.plhery.peekdeliverytracker.core.api.ShopReadResultRequestOutcome
import com.plhery.peekdeliverytracker.ui.PHONE
import com.plhery.peekdeliverytracker.ui.RootHost
import com.plhery.peekdeliverytracker.ui.deliveries.DeliveriesState
import com.plhery.peekdeliverytracker.ui.deliveries.DemoCards
import com.plhery.peekdeliverytracker.ui.deliveries.FakeDeliveries
import com.plhery.peekdeliverytracker.ui.deliveries.LocalDeliveriesState
import com.plhery.peekdeliverytracker.ui.deliveries.MemoryDefaults
import com.plhery.peekdeliverytracker.ui.deliveries.waitsForMaps
import com.plhery.peekdeliverytracker.ui.settings.FakeShop.ORDERS
import com.plhery.peekdeliverytracker.ui.settings.ShopImportFixtures.amazon
import com.plhery.peekdeliverytracker.ui.settings.ShopImportFixtures.offer
import java.io.IOException
import java.util.Base64
import java.util.UUID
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
 * Sending Peek a page of Amazon's site, against a local fake shop ([FakeShop]): a read that fails tells the server the
 * census of the last page it saw; where the shop's signed rules take pages, the failed screen offers to send the page it
 * ended on, and the pick list to send the orders page loaded again. The reader masks the page, the preview shows its
 * picture, and Send sends it with its census and layout. Each step is counted by site.
 */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = PHONE)
class ShopSendTest {
    @get:Rule
    val compose = createAndroidComposeRule<ComponentActivity>()

    private lateinit var source: FakeDeliveries
    private lateinit var deliveries: DeliveriesState
    private val defaults = MemoryDefaults()
    private val localizer = Localizer(AppLanguage.En, variant = "android")
    private val account = UUID(0, 7)
    private val reader = AuthenticationState.SignedIn(AuthUser(account, email = "reader@example.com"))

    /**
     * Settings with Amazon connected on amazon.fr, its rules taking pages as [samples] says, its pages answering as [shop]
     * says and as [sampled] says where they are masked; then Amazon's Read now.
     */
    private fun read(
        shop: (String) -> String?,
        samples: Boolean? = true,
        sampled: (String) -> String? = { if (it == ORDERS) SAMPLED else null },
        prepare: FakeDeliveries.() -> Unit = {},
    ) {
        ShopConnections(defaults).connected(account, "amazon", "amazon.fr", background = true)
        source = FakeDeliveries(DemoCards.parcels(), reader, shopImportDefaults = defaults).apply {
            shopImportFake.offer = offer(amazon(samples = samples))
            shopImportFake.served = mapOf("amazon" to FakeShop.SERVED)
            shopPages.shop = shop
            shopPages.sampled = sampled
            prepare()
        }
        compose.waitsForMaps()
        compose.setContent {
            CompositionLocalProvider(LocalDeliveriesState provides { deliveries = it }) {
                RootHost(state = reader, dark = false, source = source)
            }
        }
        settle()
        compose.runOnUiThread { deliveries.account() }
        settle()
        tap(SETTINGS_SHOP_IMPORT)
        tap(shopImportShopTag("amazon"))
        tap(SHOP_IMPORT_READ_NOW)
        repeat(10) { settle() }
    }

    private fun read(pages: Map<String, String>, samples: Boolean? = true, prepare: FakeDeliveries.() -> Unit = {}) =
        read({ pages[it] }, samples, prepare = prepare)

    private fun settle() {
        compose.mainClock.advanceTimeBy(1_000)
        compose.waitForIdle()
    }

    /** The 30 seconds a page has to load and be read: an orders page the reader doesn't understand is read again meanwhile. */
    private fun waitOutThePage() = repeat(30) { settle() }

    private fun node(tag: String): SemanticsNodeInteraction = compose.onNodeWithTag(tag)

    private fun exists(tag: String) = compose.onAllNodes(hasTestTag(tag)).fetchSemanticsNodes().isNotEmpty()

    private fun words(tag: String) = node(tag).fetchSemanticsNode().config.getOrNull(SemanticsProperties.Text)?.joinToString()

    private fun tap(tag: String) {
        node(tag).performScrollTo().performClick()
        settle()
    }

    private fun press(tag: String) {
        node(tag).performClick()
        settle()
    }

    /**
     * Taps the offer, under the pick list ([scrolls]) or a failed read's message, and waits for the preview: the page is
     * pictured, and its picture made a JPEG off the main thread.
     */
    private fun preview(scrolls: Boolean = false) {
        if (scrolls) tap(SHOP_READ_SEND_OFFER) else press(SHOP_READ_SEND_OFFER)
        compose.waitUntil(10_000) { exists(SHOP_READ_SEND_PICTURE) }
        settle()
    }

    private fun counted(name: String) = source.actions.indices.filter { source.actions[it] == name }.map { source.reasons[it] }

    private fun string(key: String) = localizer.text(key)

    /** The read's report carries the census of the page it didn't understand, and the rules it read with. */
    @Test
    fun aPageTheReaderDoesntUnderstandIsReportedWithItsCensus() {
        read(mapOf(ORDERS to NOT_UNDERSTOOD), samples = null)
        waitOutThePage()
        assertTrue(exists(SHOP_READ_FAILED))
        val report = source.shopImportFake.reports.single()
        assertEquals(ShopReadResultRequestOutcome.NotUnderstood, report.outcome)
        assertEquals("2026-12-12.1", report.rulesVersion)
        assertEquals(ShopPageCensusPage.Orders, report.census?.page)
        assertEquals("0a1b2c3d", report.census?.fingerprint)
        assertEquals(listOf(".order-card"), report.census?.selectors?.map { it.selector })
    }

    /** Pages that aren't the orders page until the read gives up: its report has the census of the last one the reader saw. */
    @Test
    fun aReadThatGivesUpReportsTheLastPageItSaw() {
        read(mapOf(ORDERS to ELSEWHERE), samples = null)
        waitOutThePage()
        assertTrue(exists(SHOP_READ_FAILED))
        val report = source.shopImportFake.reports.single()
        assertEquals(ShopReadResultRequestOutcome.Failed, report.outcome)
        assertEquals("2026-12-12.1", report.rulesVersion)
        assertEquals(ShopPageCensusPage.Other, report.census?.page)
        assertEquals("/gp/css/homepage.html", report.census?.path)
    }

    /** A read that ends with a list reports how it went, and nothing of its pages. */
    @Test
    fun aReadThatWentWellReportsNoCensus() {
        read(FakeShop.pages(), samples = null)
        val report = source.shopImportFake.reports.single()
        assertEquals(ShopReadResultRequestOutcome.Read, report.outcome)
        assertNull(report.census)
        assertNull(report.rulesVersion)
    }

    /** Where the rules don't take pages, nothing is offered, and the page goes once the read has ended. */
    @Test
    fun nothingIsOfferedWhereTheRulesTakeNoPages() {
        read(mapOf(ORDERS to NOT_UNDERSTOOD), samples = null)
        waitOutThePage()
        assertTrue(exists(SHOP_READ_FAILED))
        assertFalse(exists(SHOP_READ_SEND_OFFER))
        assertEquals(1, source.shopPages.made.single().torn)
        assertTrue(counted("shop-import-send-shown").isEmpty())
    }

    @Test
    fun aListOffersNothingWhereTheRulesTakeNoPages() {
        read(FakeShop.pages(), samples = false)
        assertTrue(exists(SHOP_READ_PICK))
        assertFalse(exists(SHOP_READ_SEND_OFFER))
        assertTrue(counted("shop-import-send-shown").isEmpty())
    }

    /** The page the read didn't understand is masked where it is, previewed and sent; the offer's place says so. */
    @Test
    fun aPageTheReaderDoesntUnderstandIsSent() {
        read(mapOf(ORDERS to NOT_UNDERSTOOD))
        waitOutThePage()
        assertTrue(exists(SHOP_READ_FAILED))
        assertEquals(string("shopImport.send.offer"), words(SHOP_READ_SEND_OFFER))
        assertEquals(listOf<String?>("amazon.fr"), counted("shop-import-send-shown"))
        val page = source.shopPages.made.single()
        assertEquals(0, page.torn)

        preview()
        assertEquals(listOf<String?>("amazon.fr"), counted("shop-import-send-preview"))
        assertEquals(listOf(ORDERS), page.loads)
        assertEquals(1, page.pictures)
        assertEquals(1, page.scripts.count { it.contains("{\"sample\":true}") })
        // Still all masked just before the picture and just after it.
        assertEquals(2, page.maskChecks)
        assertTrue(source.shopImportFake.samples.isEmpty())

        press(SHOP_READ_SEND_SEND)
        repeat(2) { settle() }
        val sample = source.shopImportFake.samples.single()
        assertEquals("amazon.fr", sample.site)
        assertEquals(ShopPageSampleRequestWhy.NotUnderstood, sample.why)
        assertEquals("2026-12-12.1", sample.rulesVersion)
        assertEquals(ShopPageCensusPage.Orders, sample.census.page)
        assertEquals(LAYOUT, sample.layout)
        assertEquals(false, sample.layoutCut)
        val picture = Base64.getDecoder().decode(sample.screenshot)
        assertEquals(listOf(0xFF, 0xD8, 0xFF), picture.take(3).map { it.toInt() and 0xFF })
        assertEquals(listOf<String?>("amazon.fr"), counted("shop-import-send"))
        assertFalse(exists(SHOP_READ_SEND_PICTURE))
        assertEquals(string("shopImport.send.sent"), words(SHOP_READ_SEND_RESULT))
        assertFalse(exists(SHOP_READ_SEND_OFFER))
        assertEquals(listOf<String?>("amazon.fr"), counted("shop-import-send-shown"))
    }

    /** Not now closes the preview with nothing sent, and the offer shows again. */
    @Test
    fun notNowSendsNothing() {
        read(mapOf(ORDERS to NOT_UNDERSTOOD))
        waitOutThePage()
        preview()
        press(SHOP_READ_SEND_NOT_NOW)
        repeat(2) { settle() }
        assertFalse(exists(SHOP_READ_SEND_PICTURE))
        assertTrue(source.shopImportFake.samples.isEmpty())
        assertTrue(exists(SHOP_READ_SEND_OFFER))
        assertTrue(counted("shop-import-send").isEmpty())
    }

    /** Under the list, the orders page is loaded again in a page of its own, masked, and sent as missing something. */
    @Test
    fun aListMissingSomethingSendsTheOrdersPageAgain() {
        read(FakeShop.pages())
        assertTrue(exists(SHOP_READ_PICK))
        assertEquals(string("shopImport.send.missing"), words(SHOP_READ_SEND_OFFER))
        assertEquals(listOf<String?>("amazon.fr"), counted("shop-import-send-shown"))
        val made = source.shopPages.made.size
        preview(scrolls = true)
        assertEquals(made + 1, source.shopPages.made.size)
        assertEquals(listOf(ORDERS), source.shopPages.made.last().loads)
        press(SHOP_READ_SEND_SEND)
        repeat(2) { settle() }
        assertEquals(ShopPageSampleRequestWhy.Missing, source.shopImportFake.samples.single().why)
        assertEquals(string("shopImport.send.sent"), words(SHOP_READ_SEND_RESULT))
        // The page sent is gone with the preview; the list stays.
        assertEquals(1, source.shopPages.made.last().torn)
        assertTrue(exists(SHOP_READ_PICK))
    }

    /** A page the reader won't mask (a sign-in, a password) isn't pictured, and nothing goes. */
    @Test
    fun aPageTheReaderWontMaskIsntSent() {
        read({ mapOf(ORDERS to NOT_UNDERSTOOD)[it] }, sampled = { REFUSED })
        waitOutThePage()
        press(SHOP_READ_SEND_OFFER)
        repeat(3) { settle() }
        assertEquals(0, source.shopPages.made.single().pictures)
        assertTrue(source.shopImportFake.samples.isEmpty())
        assertEquals(string("shopImport.send.failed"), words(SHOP_READ_SEND_RESULT))
    }

    /** A page whose scripts put back what was masked while it was pictured is masked again, and pictured again. */
    @Test
    fun aPageThatPutsBackWhatWasMaskedIsMaskedAgain() {
        read(mapOf(ORDERS to NOT_UNDERSTOOD)) { shopPages.masked = { it != 1 } }
        waitOutThePage()
        preview()
        val page = source.shopPages.made.single()
        assertEquals(2, page.scripts.count { it.contains("{\"sample\":true}") })
        assertEquals(2, page.pictures)
        assertEquals(4, page.maskChecks)
        press(SHOP_READ_SEND_SEND)
        repeat(2) { settle() }
        assertEquals(1, source.shopImportFake.samples.size)
    }

    /** A page that keeps putting back what was masked is never pictured, and nothing goes. */
    @Test
    fun aPageThatKeepsPuttingBackWhatWasMaskedIsntSent() {
        read(mapOf(ORDERS to NOT_UNDERSTOOD)) { shopPages.masked = { false } }
        waitOutThePage()
        press(SHOP_READ_SEND_OFFER)
        repeat(3) { settle() }
        val page = source.shopPages.made.single()
        assertEquals(3, page.scripts.count { it.contains("{\"sample\":true}") })
        assertEquals(0, page.pictures)
        assertTrue(source.shopImportFake.samples.isEmpty())
        assertEquals(string("shopImport.send.failed"), words(SHOP_READ_SEND_RESULT))
    }

    /** A page the server doesn't keep, or that doesn't reach it, says it couldn't be sent. */
    @Test
    fun aPageNotKeptSaysItCouldntBeSent() {
        read(mapOf(ORDERS to NOT_UNDERSTOOD)) { shopImportFake.kept = false }
        waitOutThePage()
        preview()
        press(SHOP_READ_SEND_SEND)
        repeat(2) { settle() }
        assertEquals(1, source.shopImportFake.samples.size)
        assertEquals(string("shopImport.send.failed"), words(SHOP_READ_SEND_RESULT))
    }

    @Test
    fun aPageThatDoesntReachTheServerSaysItCouldntBeSent() {
        read(mapOf(ORDERS to NOT_UNDERSTOOD)) { shopImportFake.sampleFailure = IOException("offline") }
        waitOutThePage()
        preview()
        press(SHOP_READ_SEND_SEND)
        repeat(2) { settle() }
        assertEquals(string("shopImport.send.failed"), words(SHOP_READ_SEND_RESULT))
    }

    private companion object {
        const val CENSUS =
            """{"page":"orders","host":"www.amazon.fr","path":"/your-orders/orders","language":"fr","width":412,"elements":812,""" +
                """"fingerprint":"0a1b2c3d","selectors":[{"rule":"orders.card","selector":".order-card","count":0}],""" +
                """"links":[{"path":"/gp/*/*","params":["ref"],"count":3}]}"""

        /** The orders page as the shop changed it: the reader finds none of its cards. */
        const val NOT_UNDERSTOOD = """{"schema":1,"rules":"2026-12-12.1","page":"orders","understood":false,"orders":[],"census":$CENSUS}"""

        /** A page of the site that isn't the orders page. */
        const val ELSEWHERE =
            """{"schema":1,"rules":"2026-12-12.1","page":"other","understood":true,"census":{"page":"other","host":"www.amazon.fr",""" +
                """"path":"/gp/css/homepage.html","elements":120,"fingerprint":"9f8e7d6c","selectors":[],"links":[]}}"""

        const val LAYOUT = """<body><div class="order-card">Xxxxx xxxxxx 000-0000000-0000000</div></body>"""

        /** The orders page masked. */
        val SAMPLED =
            """{"schema":1,"rules":"2026-12-12.1","page":"orders","understood":false,"orders":[],"census":$CENSUS,""" +
                """"sample":{"layout":${org.json.JSONObject.quote(LAYOUT)},"cut":false}}"""

        /** A page the reader won't mask. */
        const val REFUSED = """{"schema":1,"rules":"2026-12-12.1","page":"orders","understood":false,"census":$CENSUS,"sample":null}"""
    }
}
