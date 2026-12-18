package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.ApiJson
import com.plhery.peekdeliverytracker.core.api.ShopImportRules
import com.plhery.peekdeliverytracker.core.api.ShopReadResultRequestOutcome
import java.io.File
import java.time.Instant
import java.util.UUID
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/** Signing in to a shop's site: what each page is by the repository's rules, where the frame starts, and the connections kept. */
class ShopSignInTests {
    /** The rules the repository serves (shared/shop-import/amazon.json). */
    private val amazon: ShopImportRules by lazy {
        ApiJson.decodeFromString(ShopImportRules.serializer(), File("../../shared/shop-import/amazon.json").readText())
    }
    private val fr by lazy { amazon.sites.first { it.site == "amazon.fr" } }
    private val de by lazy { amazon.sites.first { it.site == "amazon.de" } }

    @Test
    fun eachPageIsKnownByItsAddress() {
        assertEquals(ShopPage.SignIn, amazon.page(fr, "https://www.amazon.fr/ap/signin?openid.return_to=x"))
        assertEquals(ShopPage.SignIn, amazon.page(fr, "https://amazon.fr/ap/signin"))
        assertEquals(ShopPage.Check, amazon.page(fr, "https://www.amazon.fr/ap/cvf/request?arb=x"))
        assertEquals(ShopPage.Check, amazon.page(fr, "https://www.amazon.fr/ap/mfa?ie=UTF8"))
        assertEquals(ShopPage.Check, amazon.page(fr, "https://www.amazon.fr/errors/validateCaptcha"))
        assertEquals(ShopPage.Orders, amazon.page(fr, "https://www.amazon.fr/your-orders/orders?ref_=nav"))
        assertEquals(ShopPage.Orders, amazon.page(fr, "https://WWW.AMAZON.FR:443/your-orders/orders/"))
        assertEquals(ShopPage.Other, amazon.page(fr, "https://www.amazon.fr/"))
        assertEquals(ShopPage.Other, amazon.page(fr, "https://www.amazon.fr"))
        // A path that only begins like a rule's is another page.
        assertEquals(ShopPage.Other, amazon.page(fr, "https://www.amazon.fr/ap/signinx"))
    }

    @Test
    fun aPageInAnotherLanguageThanTheSitesIsKnownWithoutItsLanguage() {
        // A reader who picked English on amazon.de lands on /-/en/your-orders/orders once signed in: that is Connected.
        assertEquals(ShopPage.Orders, amazon.page(de, "https://www.amazon.de/-/en/your-orders/orders?ref_=nav_orders_first"))
        assertEquals(ShopPage.SignIn, amazon.page(de, "https://www.amazon.de/-/en/ap/signin?openid.return_to=x"))
        assertEquals(ShopPage.Check, amazon.page(de, "https://www.amazon.de/-/en_GB/ap/mfa"))
        assertEquals(ShopPage.Other, amazon.page(de, "https://www.amazon.de/-/en/"))
        // Only a language segment first in the path is taken off.
        assertEquals(ShopPage.Other, amazon.page(de, "https://www.amazon.de/-/english/your-orders/orders"))
        assertEquals(ShopPage.Other, amazon.page(de, "https://www.amazon.de/gp/-/en/your-orders/orders"))
        // Rules without a pattern, or with one that isn't a pattern, match the whole path.
        val none = amazon.copy(paths = amazon.paths?.copy(language = null))
        assertEquals(ShopPage.Other, none.page(de, "https://www.amazon.de/-/en/your-orders/orders"))
        val bad = amazon.copy(paths = amazon.paths?.copy(language = "("))
        assertEquals(ShopPage.Other, bad.page(de, "https://www.amazon.de/-/en/your-orders/orders"))
        assertEquals(ShopPage.Orders, bad.page(de, "https://www.amazon.de/your-orders/orders"))
    }

    @Test
    fun aPageOffTheSiteIsElsewhere() {
        assertEquals(ShopPage.Elsewhere, amazon.page(fr, "http://www.amazon.fr/your-orders/orders"))
        assertEquals(ShopPage.Elsewhere, amazon.page(fr, "https://www.amazon.de/your-orders/orders"))
        assertEquals(ShopPage.Elsewhere, amazon.page(de, "https://www.amazon.fr/ap/signin"))
        assertEquals(ShopPage.Elsewhere, amazon.page(fr, "https://www.amazon.fr:8443/your-orders/orders"))
        assertEquals(ShopPage.Elsewhere, amazon.page(fr, "https://www.amazon.fr.example/your-orders/orders"))
        assertEquals(ShopPage.Elsewhere, amazon.page(fr, "https://evil.example/?u=https://www.amazon.fr/"))
        assertEquals(ShopPage.Elsewhere, amazon.page(fr, "intent://www.amazon.fr/#Intent;end"))
        assertEquals(ShopPage.Elsewhere, amazon.page(fr, "about:blank"))
        assertEquals(ShopPage.Elsewhere, amazon.page(fr, "not a url"))
        assertTrue(amazon.keeps(fr, "https://amazon.fr/ap/signin"))
        assertFalse(amazon.keeps(fr, "https://www.amazon.com/ap/signin"))
    }

    @Test
    fun aliExpressOrdersAreKnownWhereAPhoneOrAComputerGetsThem() {
        val aliexpress = ApiJson.decodeFromString(ShopImportRules.serializer(), File("../../shared/shop-import/aliexpress.json").readText())
        val site = aliexpress.sites.first { it.site == "aliexpress.com" }
        // A phone is sent from the orders' address to the page AliExpress's script builds; a computer stays there.
        assertEquals(ShopPage.Orders, aliexpress.page(site, "https://www.aliexpress.com/s/order/index"))
        assertEquals(ShopPage.Orders, aliexpress.page(site, "https://www.aliexpress.com/p/order/index.html"))
        assertEquals(ShopPage.Other, aliexpress.page(site, "https://www.aliexpress.com/s/order/detail?orderId=8100000000000001"))
        assertEquals("https://www.aliexpress.com/p/order/index.html", aliexpress.ordersUrl(site))
        // Rules without other orders paths know the orders at theirs alone.
        val one = aliexpress.copy(paths = aliexpress.paths?.copy(ordersAlso = null))
        assertEquals(ShopPage.Other, one.page(site, "https://www.aliexpress.com/s/order/index"))
    }

    @Test
    fun theFrameStartsAtTheSitesOrders() {
        assertEquals("https://www.amazon.fr/your-orders/orders", amazon.ordersUrl(fr))
        assertNull(amazon.copy(paths = null).ordersUrl(fr))
        assertNull(amazon.ordersUrl(fr.copy(hosts = emptyList())))
        // Rules without paths know no page but the site's.
        assertEquals(ShopPage.Other, amazon.copy(paths = null).page(fr, "https://www.amazon.fr/ap/signin"))
    }

    @Test
    fun eachAccountAndSiteHasAProfileOfItsOwn() {
        val one = UUID.fromString("00000000-0000-4000-8000-000000000001")
        val two = UUID.fromString("00000000-0000-4000-8000-000000000002")
        assertEquals("shop-amazon.fr-$one", shopProfile(one, "amazon.fr"))
        assertNotEquals(shopProfile(one, "amazon.fr"), shopProfile(two, "amazon.fr"))
        assertNotEquals(shopProfile(one, "amazon.fr"), shopProfile(one, "amazon.de"))
    }

    @Test
    fun aConnectionIsKeptForItsAccountOnThisDevice() {
        val defaults = MemoryDefaults()
        val one = UUID.fromString("00000000-0000-4000-8000-000000000001")
        val two = UUID.fromString("00000000-0000-4000-8000-000000000002")
        var now = Instant.parse("2026-12-13T09:00:00Z")
        val connections = ShopConnections(defaults) { now }
        val flow = connections.flow(one)
        connections.connected(one, "amazon", "amazon.fr", background = true)
        val first = ShopConnection("amazon", "amazon.fr", ShopConnection.State.Connected, now.toEpochMilli(), background = true)
        assertEquals(listOf(first), flow.value)
        assertEquals(emptyList<ShopConnection>(), connections.connections(two))
        // Signing in again to the same site keeps one connection, from then.
        now = now.plusSeconds(60)
        connections.connected(one, "amazon", "amazon.fr", background = false)
        connections.connected(one, "amazon", "amazon.de", background = true)
        assertEquals(
            listOf(Triple("amazon.fr", now.toEpochMilli(), false), Triple("amazon.de", now.toEpochMilli(), true)),
            flow.value.map { Triple(it.site, it.since, it.background) },
        )
        // Kept: a store made afresh reads them back.
        assertEquals(flow.value, ShopConnections(defaults).connections(one))
    }

    @Test
    fun connectionsThatCantBeReadAreNone() {
        val defaults = MemoryDefaults()
        val one = UUID.fromString("00000000-0000-4000-8000-000000000001")
        defaults.set("[{\"shop\":\"amazon\"", forKey = "sdt.shopConnections.v1.$one")
        assertEquals(emptyList<ShopConnection>(), ShopConnections(defaults).connections(one))
    }

    @Test
    fun aReadSaysHowTheSiteStandsAndKeepsWhenItReachedTheOrders() {
        val defaults = MemoryDefaults()
        val one = UUID.fromString("00000000-0000-4000-8000-000000000001")
        var now = Instant.parse("2026-12-13T09:00:00Z")
        val connections = ShopConnections(defaults) { now }
        connections.connected(one, "amazon", "amazon.fr", background = false)
        connections.connected(one, "amazon", "amazon.de", background = false)
        now = now.plusSeconds(600)
        connections.ended(one, "amazon.fr", ShopReadResultRequestOutcome.Read)
        val read = now.toEpochMilli()
        assertEquals(read, connections.connections(one).first().read)
        assertNull(connections.connections(one)[1].read)

        // Signed out, the site keeps when it was last read, and a failed read changes nothing.
        now = now.plusSeconds(600)
        connections.ended(one, "amazon.fr", ShopReadResultRequestOutcome.SignedOut)
        connections.ended(one, "amazon.de", ShopReadResultRequestOutcome.Check)
        connections.ended(one, "amazon.de", ShopReadResultRequestOutcome.Failed)
        connections.ended(one, "amazon.it", ShopReadResultRequestOutcome.Read)
        assertEquals(
            listOf(Triple("amazon.fr", ShopConnection.State.SignedOut, read), Triple("amazon.de", ShopConnection.State.Check, null)),
            connections.connections(one).map { Triple(it.site, it.state, it.read) },
        )
        assertTrue(connections.connections(one).all { it.troubled })

        // Signing in again makes it connected and keeps its last read.
        connections.connected(one, "amazon", "amazon.fr", background = false)
        assertEquals(ShopConnection.State.Connected to read, connections.connections(one).first().let { it.state to it.read })
        assertEquals(connections.connections(one), ShopConnections(defaults).connections(one))
    }

    @Test
    fun aSiteDisconnectedLeavesItsProfileToDeleteUntilItIsDeletedOrSignedInAgain() {
        val defaults = MemoryDefaults()
        val one = UUID.fromString("00000000-0000-4000-8000-000000000001")
        val connections = ShopConnections(defaults)
        connections.connected(one, "amazon", "amazon.fr", background = false)
        connections.connected(one, "amazon", "amazon.de", background = false)
        connections.disconnect(one, "amazon.fr")
        connections.disconnect(one, "amazon.de")
        connections.disconnect(one, "amazon.it")
        assertEquals(emptyList<ShopConnection>(), connections.connections(one))
        val fr = shopProfile(one, "amazon.fr")
        val de = shopProfile(one, "amazon.de")
        assertEquals(setOf(fr, de), ShopConnections(defaults).forgotten())

        // Signed in again, its profile is kept; deleted, it is no longer to delete.
        connections.connected(one, "amazon", "amazon.de", background = false)
        assertEquals(setOf(fr), connections.forgotten())
        connections.deleted(emptySet())
        assertEquals(setOf(fr), connections.forgotten())
        connections.deleted(setOf(fr))
        assertEquals(emptySet<String>(), connections.forgotten())
    }

    @Test
    fun aShopStandsByItsSitesLatestReadAndFirstTrouble() {
        assertNull(shopStanding(emptyList()))
        val fr = ShopConnection("amazon", "amazon.fr", ShopConnection.State.Connected, 1, read = 20)
        val de = ShopConnection("amazon", "amazon.de", ShopConnection.State.Check, 2, read = 30)
        val italy = ShopConnection("amazon", "amazon.it", ShopConnection.State.SignedOut, 3)
        assertEquals(ShopStanding(3, 30, de), shopStanding(listOf(fr, de, italy)))
        assertEquals(ShopStanding(1, null, null), shopStanding(listOf(fr.copy(read = null))))
    }

    /** A site connected is read on opening once its last read, or its sign-in before the first, is 30 minutes old. */
    @Test
    fun aConnectedSiteIsReadOnOpeningEveryThirtyMinutesAtMost() {
        val gap = ShopConnection.OPENING_READ_GAP
        val read = ShopConnection("amazon", "amazon.fr", ShopConnection.State.Connected, since = 1_000, read = 10_000)
        assertFalse(read.dueOnOpening(10_000 + gap - 1))
        assertTrue(read.dueOnOpening(10_000 + gap))
        val new = read.copy(read = null)
        assertFalse(new.dueOnOpening(1_000 + gap - 1))
        assertTrue(new.dueOnOpening(1_000 + gap))
        // A site that signed the reader out or asks a check waits for them.
        assertFalse(read.copy(state = ShopConnection.State.SignedOut).dueOnOpening(10_000 + gap))
        assertFalse(read.copy(state = ShopConnection.State.Check).dueOnOpening(10_000 + gap))
    }

    /**
     * A site allowed to is read while the app is closed every 6 hours while something of it waits on this phone, else
     * once a day, an hour early for the checks' leeway.
     */
    @Test
    fun aSiteAllowedToIsReadInTheBackgroundEverySixHoursWhileSomethingWaitsElseDaily() {
        val hour = 60 * 60 * 1000L
        val read = ShopConnection("amazon", "amazon.fr", ShopConnection.State.Connected, since = 1_000, background = true, read = 10_000)
        assertFalse(read.dueInBackground(10_000 + 5 * hour - 1, waits = true))
        assertTrue(read.dueInBackground(10_000 + 5 * hour, waits = true))
        assertFalse(read.dueInBackground(10_000 + 23 * hour - 1, waits = false))
        assertTrue(read.dueInBackground(10_000 + 23 * hour, waits = false))
        // Never read, it counts from its sign-in.
        assertTrue(read.copy(read = null).dueInBackground(1_000 + 5 * hour, waits = true))
        // Not allowed to, or waiting for the reader, it isn't read.
        assertFalse(read.copy(background = false).dueInBackground(10_000 + 30 * hour, waits = true))
        assertFalse(read.copy(state = ShopConnection.State.SignedOut).dueInBackground(10_000 + 30 * hour, waits = true))
        assertFalse(read.copy(state = ShopConnection.State.Check).dueInBackground(10_000 + 30 * hour, waits = true))
    }

    /** A parcel's news has its site read while the app is closed once the last read is 30 minutes old. */
    @Test
    fun aParcelsNewsHasItsSiteReadInTheBackgroundHalfAnHourAfterTheLastRead() {
        val read = ShopConnection("amazon", "amazon.fr", ShopConnection.State.Connected, since = 1_000, background = true, read = 10_000)
        assertFalse(read.dueOnNews(10_000 + ShopConnection.OPENING_READ_GAP - 1))
        assertTrue(read.dueOnNews(10_000 + ShopConnection.OPENING_READ_GAP))
        assertTrue(read.copy(read = null).dueOnNews(1_000 + ShopConnection.OPENING_READ_GAP))
        assertFalse(read.copy(background = false).dueOnNews(10_000 + ShopConnection.OPENING_READ_GAP))
        assertFalse(read.copy(state = ShopConnection.State.SignedOut).dueOnNews(10_000 + ShopConnection.OPENING_READ_GAP))
    }

    @Test
    fun readingInTheBackgroundIsAllowedForAShopsSitesAlikeAndAskedOnce() {
        val defaults = MemoryDefaults()
        val one = UUID.fromString("00000000-0000-4000-8000-000000000001")
        val two = UUID.fromString("00000000-0000-4000-8000-000000000002")
        val connections = ShopConnections(defaults)
        connections.connected(one, "amazon", "amazon.fr", background = false)
        connections.connected(one, "amazon", "amazon.de", background = false)
        connections.connected(one, "temu", "temu.com", background = false)
        assertFalse(connections.anyBackground(one))

        connections.background(one, "amazon", true)
        assertEquals(listOf(true, true, false), connections.connections(one).map { it.background })
        assertTrue(ShopConnections(defaults).anyBackground(one))
        connections.background(one, "amazon", false)
        assertFalse(connections.anyBackground(one))

        assertFalse(connections.askedBackground(one, "amazon"))
        connections.askBackground(one, "amazon")
        connections.askBackground(one, "amazon")
        assertTrue(ShopConnections(defaults).askedBackground(one, "amazon"))
        assertFalse(connections.askedBackground(one, "temu"))
        assertFalse(connections.askedBackground(two, "amazon"))
    }
}
