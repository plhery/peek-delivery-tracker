package com.plhery.peekdeliverytracker.ui.settings

import android.net.Uri
import android.os.Looper
import android.view.View
import androidx.test.core.app.ApplicationProvider
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.core.AppClock
import com.plhery.peekdeliverytracker.core.AuthUser
import com.plhery.peekdeliverytracker.core.AuthenticationState
import com.plhery.peekdeliverytracker.core.SHOP_PAGE_AGAIN
import com.plhery.peekdeliverytracker.core.SHOP_WHOLE_LIST_AGE
import com.plhery.peekdeliverytracker.core.ShopAddPace
import com.plhery.peekdeliverytracker.core.ShopImports
import com.plhery.peekdeliverytracker.core.ShopPick
import com.plhery.peekdeliverytracker.core.ShopReaderOrder
import com.plhery.peekdeliverytracker.core.ShopReaderPackage
import com.plhery.peekdeliverytracker.core.api.CarrierData
import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.ParcelShop
import com.plhery.peekdeliverytracker.core.api.ShopPageSampleRequestWhy
import com.plhery.peekdeliverytracker.core.api.ShopReadResultRequestOutcome
import com.plhery.peekdeliverytracker.core.api.ShopReturn
import com.plhery.peekdeliverytracker.core.api.SyncStatus
import com.plhery.peekdeliverytracker.core.api.TrackingEvent
import com.plhery.peekdeliverytracker.core.api.TrackingStage
import com.plhery.peekdeliverytracker.core.openSites
import com.plhery.peekdeliverytracker.core.shopPageReads
import com.plhery.peekdeliverytracker.core.shopSettled
import com.plhery.peekdeliverytracker.core.trackPages
import com.plhery.peekdeliverytracker.ui.deliveries.DemoCards
import com.plhery.peekdeliverytracker.ui.deliveries.FakeDeliveries
import com.plhery.peekdeliverytracker.ui.deliveries.MemoryDefaults
import com.plhery.peekdeliverytracker.ui.settings.FakeShop.KETTLE
import com.plhery.peekdeliverytracker.ui.settings.FakeShop.LAMP
import com.plhery.peekdeliverytracker.ui.settings.FakeShop.track
import com.plhery.peekdeliverytracker.ui.settings.ShopImportFixtures.amazon
import java.time.Duration
import java.time.Instant
import java.util.UUID
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Deferred
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.async
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.Shadows.shadowOf

/**
 * What a read of Amazon opens after the site's first one ([com.plhery.peekdeliverytracker.core.trackPlan],
 * [com.plhery.peekdeliverytracker.core.shopOlder]), with made-up accounts, and how it takes a Track page.
 */
@RunWith(AndroidJUnit4::class)
class ShopLaterReadTest {
    private val account = UUID(0, 7)

    private val main = shadowOf(Looper.getMainLooper())

    /** A read by [source] of the page made for it. */
    private fun reading(source: FakeDeliveries, now: () -> Instant = AppClock::now, page: (ShopRead) -> FakeShopWebPage): ShopRead {
        val rules = amazon()
        val read = ShopRead(rules, rules.openSites.first(), "profile", "", "", account, source.shopImports, ShopAddPace(), now)
        read.attach(page(read))
        return read
    }

    /** Lets the main thread go on until [over], and answers how long that took. */
    private fun wait(over: () -> Boolean): Duration {
        var took = Duration.ZERO
        while (true) {
            main.idle()
            if (over()) return took
            main.idleFor(STEP)
            took += STEP
            assertTrue("The read never ends", took < Duration.ofMinutes(10))
        }
    }

    private fun <T> going(work: suspend () -> T): Deferred<T> = CoroutineScope(Dispatchers.Main).async { work() }

    /** Does [work] to its end, and answers what came of it and how long it took. */
    private fun <T> whole(work: suspend () -> T): Pair<T, Duration> {
        val going = going(work)
        val took = wait { going.isCompleted }
        return going.getCompleted() to took
    }

    /** Runs a read of [page] by [source] until its list shows, and answers how it ended and how long it took. */
    private fun run(source: FakeDeliveries, page: (ShopRead) -> FakeShopWebPage): Pair<ShopReadResultRequestOutcome, Duration> {
        val read = reading(source, page = page)
        return whole { read.run(source) }
    }

    private fun page(read: ShopRead, sampled: ((String) -> String?)? = null, answers: (String) -> String?) =
        FakeShopWebPage(View(ApplicationProvider.getApplicationContext()), "profile", { true }, read, answers, sampled)

    /**
     * An Amazon account made up: orders of one package each, the newest first, ten to an orders page, three pages at most,
     * and what Peek and this device hold of them between reads. The orders [open] are on their way, in Peek by their share
     * links; the rest were delivered, not in Peek.
     */
    private inner class Account(count: Int, open: Set<Int>) {
        var orders = (1..count).map { Order(it, if (it in open) TrackingStage.InTransit else TrackingStage.Delivered, if (it in open) UUID.randomUUID() else null) }

        /** What the server has each parcel at, by order, where it isn't the Track page's. */
        val served = mutableMapOf<Int, TrackingStage>()

        /**
         * What the orders page says of the orders that go back to the shop ([ShopReaderPackage.returned]), or that one stays,
         * and what the server knows of it.
         */
        var returned = emptyMap<Int, String>()
        var known = emptyMap<Int, ShopReturn>()

        /** The orders whose Track pages don't load, and those that ask to sign in. */
        var broken = emptySet<Int>()
        var signedOut = emptySet<Int>()
        var now: Instant = Instant.ofEpochSecond(1_797_325_200)
        private val defaults = MemoryDefaults()
        val imports get() = ShopImports(defaults)

        /** The delivered packages the last read left to the next one. */
        val left: List<String>? get() = imports.kept(account, "amazon.fr")?.later

        init {
            for (order in orders) order.parcel?.let { ShopImports(defaults).parcel(account, "amazon.fr", key(order.n), it) }
        }

        private fun number(n: Int) = "402-0000000-%07d".format(n)

        fun key(n: Int) = "${number(n)}/S$n/0"

        private val parcels: List<Parcel>
            get() = orders.mapNotNull { order ->
                val id = order.parcel ?: return@mapNotNull null
                DemoCards.parcels().first().copy(
                    id = id, trackingNumber = "SYNTHSHARETOKEN${order.n}", label = "Article ${order.n}", carrier = CarrierId.AmazonOrder,
                    syncStatus = SyncStatus.Ok, trackingUrl = null, markedDeliveredAt = null, archivedAt = null,
                    shop = ParcelShop(site = "amazon.fr", returned = known[order.n]),
                    carrierData = CarrierData(deliveryCarrier = CarrierId.AmazonLogistics, deliveryTrackingNumber = "TBA%012d".format(order.n)),
                    trackingEvents = listOf(
                        TrackingEvent(
                            id = UUID.randomUUID(), packageId = id, stage = served[order.n] ?: order.stage, description = "", location = null,
                            occurredAt = "2026-12-14T10:00:00Z",
                        ),
                    ),
                )
            }

        private fun answer(url: String): String? {
            val address = Uri.parse(url)
            if (address.path != "/your-orders/orders") {
                val order = orders.firstOrNull { "S${it.n}" == address.getQueryParameter("shipmentId") } ?: return null
                if (order.n in broken) return null
                if (order.n in signedOut) return FakeShop.SIGN_IN
                return """{"schema":1,"page":"track","understood":true,"parcel":{"order":"${number(order.n)}","shipment":"S${order.n}",""" +
                    """"index":"0","stage":"${order.stage.rawValue}","text":"Suivi","number":"TBA%012d","carrier":"Amazon",""".format(order.n) +
                    """"updates":[{"at":"2026-12-13T08:15:00+01:00","text":"Colis en transit","place":"Exempleville"}]}}"""
            }
            val start = address.getQueryParameter("startIndex")?.toInt() ?: 0
            val listed = orders.drop(start).take(10).joinToString(",") { (n, stage) ->
                val delivered = stage == TrackingStage.Delivered
                val back = returned[n]?.let { if (it == "stays") ""","stays":true""" else ""","returned":"$it","returnText":"Retour lancé"""" }.orEmpty()
                """{"order":"${number(n)}","items":["Article $n"],"nothing":false,"packages":[{"order":"${number(n)}","shipment":"S$n",""" +
                    """"index":"0","items":["Article $n"],"track":"${track(number(n), "S$n")}",""" +
                    """"status":"${if (delivered) "Livré le 9 décembre" else "Arrive jeudi"}"${if (delivered) ""","stage":"delivered"""" else ""}$back}]}"""
            }
            val next = if (start + 10 < orders.size) """"https://www.amazon.fr/your-orders/orders?startIndex=${start + 10}"""" else "null"
            return """{"schema":1,"page":"orders","understood":true,"orders":[$listed],"next":$next}"""
        }

        /** The packages whose Track pages each read opened before reads went by the last one's ([trackPages]). */
        val opensBefore: List<Int>
            get() {
                val added = ShopImports(defaults).of(account, "amazon.fr")
                val listed = orders.take(30).map { (n) ->
                    ShopReaderOrder(order = number(n), packages = listOf(ShopReaderPackage(number(n), "S$n", index = "0", track = "https://www.amazon.fr/")))
                }
                return trackPages(listed, shopSettled(added, emptySet()) - shopPageReads(added, parcels).keys).map { it.shipment!!.drop(1).toInt() }
            }

        fun source() = FakeDeliveries(parcels, AuthenticationState.SignedIn(AuthUser(account, email = "reader@example.com")), shopImportDefaults = defaults)

        /** A read of the account's pages by [source]. */
        fun reading(source: FakeDeliveries, sampled: ((String) -> String?)? = null): Pair<ShopRead, FakeShopWebPage> {
            lateinit var page: FakeShopWebPage
            val read = reading(source, { now }) { page(it, sampled, ::answer).also { made -> page = made } }
            return read to page
        }

        /**
         * A read to its end: the orders pages it loaded, the packages whose Track pages it opened, in turn, the parcels the
         * server heard of, what was counted, and the returns the server heard of.
         */
        fun read(): Read {
            val source = source()
            val (read, page) = reading(source)
            whole {
                read.run(source)
                read.rest()
            }
            val tracks = page.tracks()
            fun order(parcel: UUID) = orders.firstOrNull { it.parcel == parcel }?.n
            val (returns, steps) = source.shopImportFake.readings.partition { it.second.returned != null }
            val sent = steps.mapNotNull { (id) -> order(id) }
            assertTrue("A return is told by itself", returns.all { (_, value) -> value.status == null && value.updates == null })
            val told = returns.map { (id, value) -> "${order(id)} ${value.returned!!.state.rawValue} ${value.returned!!.text ?: "-"}" }
            // A package the read added is in Peek from then on.
            val added = imports.of(account, "amazon.fr")
            orders = orders.map { if (it.parcel == null) it.copy(parcel = added[key(it.n)]?.parcelId) else it }
            return Read(page.loads.size - tracks.size, tracks, sent.sorted(), source.readTimes().singleOrNull(), told)
        }
    }

    /** The packages of an [Account] whose Track pages the page opened, in turn. */
    private fun FakeShopWebPage.tracks() = loads.mapNotNull { Uri.parse(it).getQueryParameter("shipmentId")?.drop(1)?.toInt() }

    private fun FakeDeliveries.readTimes() =
        actions.indices.filter { actions[it] == "shop-import-read-time" }.map { "${spots[it]} ${reasons[it]}" }

    /** The delivered lines of the list [this] read shows. */
    private fun ShopRead.delivered(): List<ShopPick> = when (val state = state) {
        is ShopReadState.Picking -> state.list
        is ShopReadState.AllInPeek -> state.list
        else -> throw AssertionError("No list: $state")
    }.delivered.flatMap { it.picks }

    private data class Order(val n: Int, var stage: TrackingStage, val parcel: UUID? = null)

    private data class Read(val lists: Int, val tracks: List<Int>, val sent: List<Int>, val counted: String?, val returns: List<String> = emptyList())

    /**
     * A first read shows its list once the packages still to come are read; the delivered ones come into it one at a time as
     * their pages are. Those left when the screen closes are the next read's.
     */
    @Test
    fun theDeliveredPackagesAreReadOnceTheListShows() {
        val shop = Account(5, setOf(1))
        shop.broken = setOf(4)
        val source = shop.source()
        val (read, page) = shop.reading(source)
        assertEquals(ShopReadResultRequestOutcome.Nothing, whole { read.run(source) }.first)
        assertTrue("Only the parcel in Peek", read.state is ShopReadState.AllInPeek)
        assertTrue("Its page stays on the screen", read.holdsPage)
        assertEquals(listOf(1), page.tracks())
        assertEquals("What the reader waited for", listOf("amazon.fr first 0 1 1 0"), source.readTimes())
        assertEquals((2..5).map(shop::key), shop.left)

        val rest = going { read.rest() }
        wait { page.tracks().last() == 4 }
        assertEquals(listOf(shop.key(2), shop.key(3)), read.delivered().map { it.key })
        assertFalse(read.delivered().any(read::ticked))
        rest.cancel()
        main.idle()
        assertEquals(listOf(shop.key(4), shop.key(5)), shop.left)
        assertFalse(read.holdsPage)
        // Nothing is left to do for this read.
        whole { read.rest() }
        assertEquals(listOf(1, 2, 3, 4), page.tracks())

        shop.broken = emptySet()
        shop.now += Duration.ofMinutes(10)
        assertEquals(Read(1, listOf(4, 5), listOf(1), "amazon.fr later 0 1 0 3"), shop.read())
        assertNull(shop.left)
    }

    /** The next read opens ten pages at most too: the delivered packages past them stay for the one after. */
    @Test
    fun theDeliveredPackagesTheNextReadHasNoRoomForStayForTheOneAfter() {
        val shop = Account(20, emptySet())
        val source = shop.source()
        val (read) = shop.reading(source)
        whole { read.run(source) }
        assertTrue(read.hasRest)
        assertEquals((2..10).map(shop::key), shop.left)

        // Eight are on their way by the time the whole list is read again.
        for (n in 11..18) shop.orders[n - 1].stage = TrackingStage.InTransit
        shop.now += SHOP_WHOLE_LIST_AGE
        assertEquals((11..18) + listOf(2, 3), shop.read().tracks)
        assertEquals((4..10).map(shop::key), shop.left)
    }

    /** Where the list would be empty without them, their pages are read until one has something to list. */
    @Test
    fun aDeliveredPackageIsReadAtOnceWhereTheListHasNothingElse() {
        val shop = Account(3, emptySet())
        val source = shop.source()
        val (read, page) = shop.reading(source)
        assertEquals(ShopReadResultRequestOutcome.Read, whole { read.run(source) }.first)
        assertEquals(1, read.delivered().size)
        assertEquals(listOf(1), page.tracks())
        assertEquals(listOf("amazon.fr first 0 1 1 0"), source.readTimes())
        assertTrue(whole { read.rest() }.first)
        assertEquals(3, read.delivered().size)
        assertTrue("Never added by themselves", source.additions.isEmpty())
    }

    /** A site disconnected while they are read keeps nothing of it. */
    @Test
    fun theDeliveredPackagesOfADisconnectedSiteAreLeft() {
        val shop = Account(4, setOf(1))
        val source = shop.source()
        val (read, page) = shop.reading(source)
        whole { read.run(source) }
        source.shopImports.forget(account, "amazon.fr")
        whole { read.rest() }
        assertEquals(listOf(1, 2), page.tracks())
        assertNull(shop.imports.kept(account, "amazon.fr"))
    }

    /** "Something missing?" takes the page from the delivered packages still being read, which are left to the next read. */
    @Test
    fun somethingMissingStopsTheDeliveredPackagesBeingRead() {
        val shop = Account(4, setOf(1))
        shop.broken = setOf(3)
        val source = shop.source()
        val sampled = """{"schema":1,"page":"orders","understood":true,"orders":[],"census":{"page":"orders","host":"www.amazon.fr",""" +
            """"path":"/your-orders/orders","elements":120,"fingerprint":"9f8e7d6c","selectors":[],"links":[]},""" +
            """"sample":{"layout":"<body></body>","cut":false}}"""
        val (read, page) = shop.reading(source) { sampled }
        whole { read.run(source) }
        val rest = going { read.rest() }
        wait { page.tracks().last() == 3 }
        read.prepare(CoroutineScope(Dispatchers.Main), ShopPageSampleRequestWhy.Missing)
        // The picture is made off the main thread.
        val since = System.nanoTime()
        while (read.send == ShopSendState.Preparing && System.nanoTime() - since < 30_000_000_000) {
            main.idleFor(STEP)
            Thread.sleep(5)
        }
        assertTrue("${read.send}", read.send is ShopSendState.Preview)
        assertFalse(rest.getCompleted())
        assertEquals(listOf(1, 2, 3), page.tracks())
        assertEquals(FakeShop.ORDERS, page.loads.last())
        assertEquals(listOf(shop.key(3), shop.key(4)), shop.left)
    }

    /**
     * What the orders page says of a return reaches the server without a Track page, once: that it has started, that the
     * shop has the parcel back, or that it was called off. An older order's is told once its page is read again.
     */
    @Test
    fun aReadTellsTheServerOfAReturnTheOrdersPageShows() {
        val shop = Account(30, setOf(1, 2, 25))
        for (n in listOf(2, 25)) shop.orders[n - 1].stage = TrackingStage.Delivered
        assertEquals(emptyList<String>(), shop.read().returns)

        shop.now += Duration.ofMinutes(10)
        shop.returned = mapOf(2 to "under_way", 25 to "under_way", 7 to "under_way")
        shop.read().let { assertEquals(Triple(1, emptyList<Int>(), listOf("2 under_way Retour lancé")), Triple(it.lists, it.tracks, it.returns)) }
        shop.known = mapOf(2 to ShopReturn.UnderWay)
        shop.now += Duration.ofMinutes(10)
        assertEquals(emptyList<String>(), shop.read().returns)

        shop.now += SHOP_WHOLE_LIST_AGE
        shop.returned += 2 to "back"
        shop.read().let { assertEquals(3 to listOf("2 back Retour lancé", "25 under_way Retour lancé"), it.lists to it.returns) }
        shop.known = mapOf(2 to ShopReturn.Back, 25 to ShopReturn.UnderWay)
        shop.now += SHOP_WHOLE_LIST_AGE
        shop.returned -= 25
        assertEquals("A page that no longer says it doesn't call it off", emptyList<String>(), shop.read().returns)
        shop.now += SHOP_WHOLE_LIST_AGE
        shop.returned += 25 to "stays"
        assertEquals(listOf("25 called_off -"), shop.read().returns)
    }

    /** A package that goes back to the shop is never added by itself, however its Track page reads. */
    @Test
    fun aPackageThatGoesBackIsNotAddedByItself() {
        val shop = Account(3, setOf(1))
        shop.orders[1].stage = TrackingStage.InTransit
        shop.returned = mapOf(2 to "under_way")
        val source = shop.source()
        val (read, page) = shop.reading(source)
        whole {
            read.run(source)
            read.rest()
        }
        assertEquals(listOf(1, 3), page.tracks())
        assertTrue(source.additions.isEmpty())
        assertTrue(read.automatic.isEmpty())
    }

    /**
     * A typical account, 30 orders of which 3 open in Peek by their share links. A later read opens the first orders page
     * alone; a Track page once the server has a new stage, or three hours after it was last opened; one delivered since is
     * opened a last time, for its delivery, and never again.
     */
    @Test
    fun aLaterReadOfATypicalAccountOpensOnlyWhatHasNews() {
        val shop = Account(30, setOf(1, 2, 12))
        assertEquals((1..10).toList(), shop.opensBefore)
        assertEquals(Read(3, listOf(1, 2, 12, 3, 4, 5, 6, 7, 8, 9), listOf(1, 2, 12), "amazon.fr first 0 3 3 0"), shop.read())

        // Ten minutes later, nothing new: the first orders page alone. The server is sent what the pages said again.
        shop.now += Duration.ofMinutes(10)
        assertEquals(Read(1, emptyList(), listOf(1, 2, 12), "amazon.fr later 0 1 0 30"), shop.read())

        // The server has one out for delivery; another's order says it was delivered.
        shop.now += Duration.ofMinutes(10)
        shop.served[2] = TrackingStage.OutForDelivery
        shop.orders[0].stage = TrackingStage.Delivered
        shop.served[1] = TrackingStage.InTransit
        assertEquals(Read(1, listOf(1, 2), listOf(1, 2, 12), "amazon.fr later 0 1 2 28"), shop.read())
        // Its delivery read, it isn't opened again while the server hears of it, nor once it has.
        shop.now += Duration.ofMinutes(10)
        assertEquals(Read(1, emptyList(), listOf(1, 2, 12), "amazon.fr later 0 1 0 30"), shop.read())
        shop.served[1] = TrackingStage.Delivered
        val settled = shop.read()
        assertEquals(emptyList<Int>() to listOf(2, 12), settled.tracks to settled.sent)

        // Three hours on, the open ones have their steps read again; a day after the last whole list, all the pages.
        shop.now += SHOP_PAGE_AGAIN
        shop.read().let { assertEquals(1 to listOf(12, 2), it.lists to it.tracks) }
        shop.now += SHOP_WHOLE_LIST_AGE
        shop.read().let { assertEquals(3 to listOf(2, 12), it.lists to it.tracks) }
    }

    /**
     * A busy account, 12 of its 30 orders open in Peek; the next day it has 15 more, which push two open parcels off the
     * orders pages a read opens. Those are read by the link kept of their page, and the server hears of them.
     */
    @Test
    fun aLaterReadOfABusyAccountReadsTheOpenParcelsTheOrdersPagesNoLongerList() {
        val shop = Account(30, (1..10).toSet() + setOf(29, 30))
        shop.read().let { assertEquals(3 to (1..10).toList(), it.lists to it.tracks) }
        shop.orders = (101..115).map { Order(it, if (it == 101) TrackingStage.InTransit else TrackingStage.Delivered) } + shop.orders
        shop.now += SHOP_WHOLE_LIST_AGE
        assertEquals("None of the open parcels", (101..110).toList(), shop.opensBefore)
        // The two never read first, then those read the day before; a page stays for the new package on its way.
        val second = shop.read()
        assertEquals(3 to listOf(29, 30, 1, 2, 3, 4, 5, 6, 7, 101), second.lists to second.tracks)
        assertEquals(listOf(1, 2, 3, 4, 5, 6, 7, 29, 30), second.sent)
        // The rest at the next read, then nothing, and three hours on those read first again, the new one now in Peek too.
        shop.now += Duration.ofMinutes(10)
        shop.read().let { assertEquals(1 to listOf(8, 9, 10), it.lists to it.tracks) }
        shop.now += Duration.ofMinutes(10)
        assertEquals(emptyList<Int>(), shop.read().tracks)
        shop.now += SHOP_PAGE_AGAIN - Duration.ofMinutes(20)
        assertEquals(listOf(101, 1, 2, 3, 4, 5, 6, 7, 29, 30), shop.read().tracks)
    }

    /**
     * A Track page that doesn't load is tried again at the next read, and so is the kept link of a parcel the orders
     * pages no longer list where it asks to sign in: the read goes on. A listed one that does ends it.
     */
    @Test
    fun aPageThatDidntLoadIsTriedAgainAtTheNextRead() {
        val shop = Account(30, setOf(1, 30))
        shop.read()
        shop.orders = listOf(Order(101, TrackingStage.Delivered)) + shop.orders
        shop.now += SHOP_WHOLE_LIST_AGE
        shop.broken = setOf(1)
        shop.signedOut = setOf(30)
        shop.read().let { assertEquals(listOf(1, 30, 101) to emptyList<Int>(), it.tracks to it.sent) }
        shop.now += Duration.ofMinutes(10)
        shop.broken = emptySet()
        shop.signedOut = emptySet()
        shop.read().let { assertEquals(listOf(1, 30) to listOf(1, 30), it.tracks to it.sent) }
        shop.now += Duration.ofMinutes(10)
        assertEquals(emptyList<Int>(), shop.read().tracks)
        shop.now += SHOP_PAGE_AGAIN
        shop.signedOut = setOf(1)
        shop.read().let { assertEquals(listOf(1) to null, it.tracks to it.counted) }
    }

    /**
     * The Track page before that of a package whose link names no shipment loads to its end: finishing late, it couldn't
     * be told from that package's own.
     */
    @Test
    fun theTrackPageBeforeOneWithoutAShipmentLoadsToItsEnd() {
        val source = FakeDeliveries(DemoCards.parcels(), AuthenticationState.SignedIn(AuthUser(account, email = "reader@example.com")))
        val whole = track(KETTLE, "S1")
        val bare = "https://www.amazon.fr/progress-tracker/package?orderId=$KETTLE&itemId=I2"
        fun parcel(box: String, number: String) =
            """{"schema":1,"page":"track","understood":true,"parcel":{"order":"$KETTLE",$box,"stage":"in_transit","number":"$number",""" +
                """"carrier":"Amazon","updates":[{"at":"2026-12-13T08:15:00+01:00","text":"In transit"}]}}"""
        val orders = """{"schema":1,"page":"orders","understood":true,"orders":[{"order":"$KETTLE","items":["Kettle","Tea"],"nothing":false,""" +
            """"packages":[{"order":"$KETTLE","shipment":"S1","index":"0","items":["Kettle"],"track":"$whole","status":"Arriving Tuesday"},""" +
            """{"order":"$KETTLE","item":"I2","index":"0","items":["Tea"],"track":"$bare","status":"Arriving Tuesday"}]}]}"""
        run(source, { read ->
            page(read) { url ->
                when (url) {
                    whole -> parcel(""""shipment":"S1","index":"0"""", "TBA000000000001")
                    bare -> parcel(""""index":"0"""", "TBA000000000002")
                    else -> orders
                }
            }.apply { unfinished = setOf(whole) }
        })
        val kept = requireNotNull(source.shopImports.kept(account, "amazon.fr"))
        assertEquals(mapOf("$KETTLE/I2/0" to "TBA000000000002"), kept.readings.mapValues { it.value.number })
        assertEquals(true, kept.pages?.get(FakeShop.key(KETTLE, "S1"))?.failed)
    }

    /**
     * Amazon's Track page is taken while its pictures load, once it says its number and updates; one the reader doesn't
     * understand is given up five seconds after it has loaded, long before the page's time is out; and the page of the
     * package before, which finishes loading as the next is asked for, isn't taken for it.
     */
    @Test
    fun anAmazonTrackPageIsReadBeforeItsPicturesAreIn() {
        val source = FakeDeliveries(DemoCards.parcels(), AuthenticationState.SignedIn(AuthUser(account, email = "reader@example.com")))
        val pages = FakeShop.pages()
        lateinit var page: FakeShopWebPage
        val (outcome, took) = run(source, { read ->
            page = page(read) { if (it == track(LAMP, "S4")) """{"schema":1,"page":"track","understood":false}""" else pages[it] }
            page.unfinished = setOf(track(KETTLE, "S1"))
            page
        })
        assertEquals(ShopReadResultRequestOutcome.Read, outcome)
        assertEquals(listOf(track(KETTLE, "S1"), track(KETTLE, "S2"), track(LAMP, "S4")), page.loads.drop(1))
        assertTrue(page.scripts.any { "document.readyState" in it })
        val kept = requireNotNull(source.shopImports.kept(account, "amazon.fr"))
        assertEquals(setOf("in_transit", "out_for_delivery"), kept.readings.values.map { it.stage }.toSet())
        assertEquals("Delivered 4 December", kept.pages?.get(FakeShop.key(LAMP, "S4"))?.missed)
        assertTrue("$took", took in Duration.ofSeconds(7)..Duration.ofSeconds(9))
    }

    private companion object {
        val STEP: Duration = Duration.ofMillis(250)
    }
}
