package com.plhery.peekdeliverytracker.ui.theme

import android.content.Context
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.test.core.app.ApplicationProvider
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.core.AppLanguage
import com.plhery.peekdeliverytracker.core.CarrierCatalog
import com.plhery.peekdeliverytracker.core.CarrierCatalogRefreshResult
import com.plhery.peekdeliverytracker.core.SharedResources
import com.plhery.peekdeliverytracker.core.api.CarrierId
import kotlinx.coroutines.runBlocking
import org.json.JSONArray
import org.json.JSONObject
import org.json.JSONTokener
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertSame
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith

/** The data the iPhone app bundles, packaged as the app's assets and read through :core. */
@RunWith(AndroidJUnit4::class)
class SharedDataTest {
    private val context = ApplicationProvider.getApplicationContext<Context>()

    @get:Rule
    val compose = createComposeRule()

    @Test
    fun theAppCarriesEverySharedFileAsAnAsset() {
        val assets = context.assets.list("peek")!!.toSet()
        // A debug build's: a release build leaves out ContractFixtures.json, which only the debug previews read.
        val expected = setOf(
            "Analytics.json", "AssistantSetups.json", "Brand.json", "CarrierCatalog.json", "CarrierNumbers.json", "ContractFixtures.json",
            "CountryNames.json", "DeliveryDemo.json", "EmailFilter.json", "FriendsDemo.json", "Localization.json", "Passport.json",
            "PostcodeExamples.json", "Reading.json", "ShopReader.js", "ShopTrust.json", "TrackingMessages.json", "World.json", "WorldDetail.pack", "carrierStatuses.ts",
        )
        assertEquals(expected, assets)
    }

    @Test
    fun theSharedJsonComesWithoutTheSpacesThatLayItOut() {
        // ContractFixtures.json is a debug build's alone, as :core has it.
        val names = context.assets.list("peek")!!.filter { it.endsWith(".json") && it != "ContractFixtures.json" }
        for (name in names) {
            val asset = context.assets.open("peek/$name").use { it.readBytes().decodeToString() }
            val laidOut = javaClass.classLoader!!.getResource("peek/$name")!!.readText()
            assertTrue(name, asset.none { it == '\n' || it == '\r' || it == '\t' })
            assertEquals(name, plain(JSONTokener(laidOut).nextValue()), plain(JSONTokener(asset).nextValue()))
        }
    }

    /** A JSON value as maps, lists and its scalars, which compare by what they hold. */
    private fun plain(value: Any?): Any? = when (value) {
        is JSONObject -> value.keys().asSequence().associateWith { plain(value.get(it)) }
        is JSONArray -> (0 until value.length()).map { plain(value.get(it)) }
        else -> value
    }

    @Test
    fun coreReadsTheAssetsOnceTheApplicationStarts() {
        val asset = context.assets.open("peek/Brand.json").use { it.readBytes().decodeToString() }
        assertEquals(asset, SharedResources.text("Brand.json"))
        val read = mutableListOf<String>()
        SharedResources.install { name ->
            read += name
            context.assets.open("peek/$name")
        }
        SharedResources.text("Reading.json")
        assertEquals(listOf("Reading.json"), read)
    }

    @Test
    fun identitiesLoadOffTheMainThreadAndNameTheirCarrier() {
        val identities = runBlocking { CarrierIdentities.load(CarrierCatalog.shared) }
        val dhl = identities.of(CarrierId.Dhl, AppLanguage.En)
        assertEquals("dhl", dhl.family)
        assertEquals("DHL", dhl.name)
        assertEquals("dhl", dhl.decal)
        assertTrue(identities.of(CarrierId("c3x"), AppLanguage.En).decal == "c3x")
    }

    /**
     * A window made again (a rotation, a change of theme) draws the liveries from its first frame, as the iPhone's views
     * live on through those, rather than without the carriers for a frame.
     */
    @Test
    fun aWindowMadeAgainHasTheLiveriesFromItsFirstFrame() {
        val catalog = CarrierCatalog(SharedResources.text("CarrierCatalog.json").encodeToByteArray())
        val loaded = runBlocking { CarrierIdentities.load(catalog) }
        assertSame(loaded, runBlocking { CarrierIdentities.load(catalog) })
        val frames = mutableListOf<CarrierIdentities?>()
        compose.setContent { frames += rememberCarrierIdentities(catalog) }
        compose.waitForIdle()
        assertSame(loaded, frames.first())
        assertTrue(frames.all { it === loaded })
        // Another catalog's are its own.
        assertNull(CarrierIdentities.loaded(CarrierCatalog(SharedResources.text("CarrierCatalog.json").encodeToByteArray())))
    }

    @Test
    fun theLiveriesFollowTheAppsCatalogAsItRefreshes() {
        val bundled = SharedResources.text("CarrierCatalog.json")
        val renamed = bundled.replace(Regex("\"displayName\":\\s*\"DHL\""), "\"displayName\":\"DHL Renamed\"")
        val catalog = CarrierCatalog(bundled.encodeToByteArray(), loader = { CarrierCatalog.Response(200, body = renamed.encodeToByteArray()) })
        var shown: String? = null
        compose.setContent {
            CompositionLocalProvider(LocalCarrierIdentities provides rememberCarrierIdentities(catalog)) {
                shown = carrierIdentity(CarrierId.Dhl, AppLanguage.En)?.fullName
            }
        }
        compose.waitUntil(10_000) { shown != null }
        assertEquals("DHL", shown)

        assertEquals(CarrierCatalogRefreshResult.Updated, runBlocking { catalog.refresh("https://delivery.example", force = true) })
        compose.waitUntil(10_000) { shown == "DHL Renamed" }
    }
}
