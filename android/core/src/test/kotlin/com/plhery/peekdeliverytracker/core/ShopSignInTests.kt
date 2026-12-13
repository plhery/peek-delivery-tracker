package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.ApiJson
import com.plhery.peekdeliverytracker.core.api.ShopImportRules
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
}
