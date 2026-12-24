package com.plhery.peekdeliverytracker

import android.content.ComponentName
import android.content.Intent
import android.os.Bundle
import android.os.Looper
import android.os.Parcel
import android.os.Parcelable
import android.provider.Settings
import android.view.View
import android.view.ViewGroup
import androidx.compose.ui.platform.ViewRootForTest
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.semantics.SemanticsNode
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.semantics.getOrNull
import androidx.test.core.app.ApplicationProvider
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.core.AppConfiguration
import com.plhery.peekdeliverytracker.core.CarrierCatalog
import com.plhery.peekdeliverytracker.platform.BuildSettings
import com.plhery.peekdeliverytracker.platform.PreferencesDefaults
import com.plhery.peekdeliverytracker.ui.PHONE
import com.plhery.peekdeliverytracker.ui.deliveries.ACCOUNT_BUTTON
import com.plhery.peekdeliverytracker.ui.deliveries.ADD_BUTTON
import com.plhery.peekdeliverytracker.ui.deliveries.ADD_TRACKING
import com.plhery.peekdeliverytracker.ui.deliveries.MemoryDefaults
import com.plhery.peekdeliverytracker.ui.deliveries.PARCEL_PAGE
import com.plhery.peekdeliverytracker.ui.settings.SETTINGS_SHEET
import java.io.IOException
import java.util.concurrent.TimeUnit
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.cancel
import kotlinx.coroutines.withContext
import okhttp3.OkHttpClient
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Assert.fail
import org.junit.Before
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.Robolectric
import org.robolectric.Shadows.shadowOf
import org.robolectric.android.controller.ActivityController
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import org.robolectric.shadows.ShadowChoreographer

/**
 * Android ends the app in the background, and the reader comes back to what they left: the whole window, from
 * MainActivity, with stores of its own in each process, on the demo and with no network. A screen's test makes the
 * window again within one process, where what a screen saves is found again even under a name only that process knows.
 */
@RunWith(AndroidJUnit4::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = PHONE)
class ProcessEndTest {
    private val app = ApplicationProvider.getApplicationContext<PeekApplication>()
    private val catalog = CarrierCatalog.shared
    private val made = mutableListOf<AppContainer>()
    private var window: ActivityController<MainActivity>? = null

    @Before
    fun offline() {
        Settings.Global.putFloat(app.contentResolver, Settings.Global.ANIMATOR_DURATION_SCALE, 0f)
        app.shareDefaults = { MemoryDefaults() }
        val configuration = BuildSettings.configuration.copy(
            mode = AppConfiguration.Mode.Api, apiBaseUrl = "https://peek.invalid", supabaseUrl = null, supabasePublishableKey = "",
        )
        val http = OkHttpClient.Builder().addInterceptor { throw IOException("No network in this test") }.build()
        app.makeStores = { application -> withContext(Dispatchers.IO) { AppContainer(application, configuration, http = http) }.also { made += it } }
        // The demo, chosen on an earlier launch.
        PreferencesDefaults.standard(app).set("demo", "sdt.native.experience.v1")
        // A frame at each of the test's steps: asked for at once instead, an animation with no end would hold it.
        ShadowChoreographer.setPaused(true)
    }

    @After
    fun stop() {
        window?.close()
        shadowOf(Looper.getMainLooper()).idle()
        ShadowChoreographer.setPaused(false)
        made.forEach { it.scope.cancel() }
        CarrierCatalog.install(catalog)
        Settings.Global.putFloat(app.contentResolver, Settings.Global.ANIMATOR_DURATION_SCALE, 1f)
    }

    /** Frames until `done`, a while apart for the background threads to answer. */
    private fun idleUntil(what: String, done: () -> Boolean) {
        val deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(30)
        while (true) {
            shadowOf(Looper.getMainLooper()).idleFor(ShadowChoreographer.getFrameDelay())
            if (done()) return
            if (System.nanoTime() > deadline) fail("Timed out waiting for $what in ${nodes().mapNotNull { it.words() }}")
            Thread.sleep(5)
        }
    }

    /** The window opened by the reader, or by Android on what it [saved], and what it shows once its list has come. */
    private fun start(saved: Bundle? = null, shows: () -> Boolean = { card("Birthday gift") != null }) {
        window = Robolectric.buildActivity(MainActivity::class.java, Intent.makeMainActivity(ComponentName(app, MainActivity::class.java)))
            .run { if (saved == null) setup() else setup(saved) }
        idleUntil("the window", shows)
    }

    /** Android ends the app in the background: what the window saved, as the next process reads it. */
    private fun end(): Bundle {
        val saved = Bundle()
        checkNotNull(window).pause().stop().saveInstanceState(saved).destroy()
        window = null
        app.makeStoresAgain()
        val parcel = Parcel.obtain()
        try {
            parcel.writeBundle(saved)
            parcel.setDataPosition(0)
            return checkNotNull(parcel.readBundle(MainActivity::class.java.classLoader))
        } finally {
            parcel.recycle()
        }
    }

    private fun nodes(): List<SemanticsNode> {
        fun roots(view: View): List<ViewRootForTest> = when (view) {
            is ViewRootForTest -> listOf(view)
            is ViewGroup -> (0 until view.childCount).flatMap { roots(view.getChildAt(it)) }
            else -> emptyList()
        }
        fun all(node: SemanticsNode): List<SemanticsNode> = listOf(node) + node.children.flatMap(::all)
        return window?.get()?.window?.decorView?.let(::roots).orEmpty().flatMap { all(it.semanticsOwner.rootSemanticsNode) }
    }

    private fun SemanticsNode.words(): String? =
        (config.getOrNull(SemanticsProperties.ContentDescription).orEmpty() + config.getOrNull(SemanticsProperties.Text).orEmpty().map { it.text })
            .joinToString(" ").ifEmpty { null }

    private fun card(label: String) = nodes().firstOrNull { label in it.words().orEmpty() && SemanticsActions.OnClick in it.config }

    private fun tagged(tag: String) = nodes().firstOrNull { it.config.getOrNull(SemanticsProperties.TestTag) == tag }

    private fun tap(node: SemanticsNode?) {
        checkNotNull(checkNotNull(node) { "Not in ${nodes().mapNotNull { it.words() }}" }.config[SemanticsActions.OnClick].action).invoke()
    }

    /**
     * Where the reader leaves the app, what shows there, and whether they come back to it, as on the iPhone: a sheet
     * over the tab is kept for the launch alone.
     */
    private enum class Place(val shown: String, val kept: Boolean) {
        Page(PARCEL_PAGE, true),
        Add(ADD_TRACKING, false),
        Settings(SETTINGS_SHEET, false),
        Passport("passport", true),
        Friends("friends", true),
    }

    private fun go(place: Place) {
        tap(
            when (place) {
                Place.Page -> card("Birthday gift")
                Place.Add -> tagged(ADD_BUTTON)
                Place.Settings -> tagged(ACCOUNT_BUTTON)
                Place.Passport, Place.Friends -> card(place.name)
            },
        )
        idleUntil(place.name) { tagged(place.shown) != null }
    }

    /** The window Android makes again on what it [saved], where the reader comes back to. */
    private fun again(place: Place, saved: Bundle) = start(saved) { if (place.kept) tagged(place.shown) != null else card("Birthday gift") != null }

    /** The parcel's page or the tab left open is there again; a sheet isn't. */
    @Test
    fun thePlaceLeftIsThereAgain() {
        for (place in Place.entries) {
            start()
            go(place)
            again(place, end())
            assertEquals(place.name, place.kept, tagged(place.shown) != null)
            end()
        }
    }

    /**
     * A window that comes back to the same place saves under the same names each time: a name only one process knows,
     * such as one made from an object's own hash, loses what stands under it.
     */
    @Test
    fun whatTheWindowSavesHasTheSameNamesInEveryProcess() {
        for (place in Place.entries) {
            start()
            go(place)
            again(place, end())
            val saved = end()
            // Read before the next window, which takes them out as it finds them.
            val names = names(saved)
            assertTrue("$place saves something: $names", names.any { it.startsWith("Compose/") })
            again(place, saved)
            assertEquals("Only one process knows these, left at $place", emptySet<String>(), names(end()) - names)
        }
    }

    /** Every name in what was [saved], under those it stands under; what Compose saves stands in a holder of its own. */
    private fun names(saved: Any?, under: String = ""): Set<String> = when (saved) {
        is Bundle -> saved.keySet().flatMap { @Suppress("DEPRECATION") (names(saved.get(it), "$under/$it") + "$under/$it") }.toSet()
        is Map<*, *> -> saved.entries.flatMap { (name, value) -> names(value, "$under/$name") + "$under/$name" }.toSet()
        is List<*> -> saved.flatMap { names(it, under) }.toSet()
        is Parcelable -> saved.javaClass.declaredFields.filter { Map::class.java.isAssignableFrom(it.type) }
            .flatMap { field -> names(field.apply { isAccessible = true }.get(saved), "Compose") }.toSet()
        else -> emptySet()
    }
}
