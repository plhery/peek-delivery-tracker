package com.plhery.peekdeliverytracker.platform

import android.Manifest
import android.app.Activity
import android.content.pm.PackageManager
import android.net.ConnectivityManager
import android.net.Network
import android.net.NetworkCapabilities
import android.os.Bundle
import android.os.Looper
import androidx.activity.ComponentActivity
import androidx.test.core.app.ApplicationProvider
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.AppContainer
import com.plhery.peekdeliverytracker.PeekApplication
import com.plhery.peekdeliverytracker.core.AppConfiguration
import com.plhery.peekdeliverytracker.core.HttpRequest
import com.plhery.peekdeliverytracker.core.HttpResponse
import com.plhery.peekdeliverytracker.core.HttpTransport
import com.plhery.peekdeliverytracker.core.LocalNetwork
import com.plhery.peekdeliverytracker.core.ServerAnswer
import com.plhery.peekdeliverytracker.core.ServerSetting
import com.plhery.peekdeliverytracker.ui.settings.ContainerServerChooser
import java.io.IOException
import java.net.InetAddress
import java.net.UnknownHostException
import java.util.concurrent.CountDownLatch
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Deferred
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.MainScope
import kotlinx.coroutines.async
import kotlinx.coroutines.cancel
import okhttp3.Protocol
import okhttp3.Response
import okhttp3.ResponseBody.Companion.toResponseBody
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.Robolectric
import org.robolectric.Shadows.shadowOf
import org.robolectric.android.controller.ActivityController
import org.robolectric.annotation.Config
import org.robolectric.shadows.ShadowActivity.PermissionsRequest
import org.robolectric.shadows.ShadowNetworkCapabilities
import org.robolectric.util.ReflectionHelpers

/**
 * Android 17's local network: the reader is asked only before a request to a server of theirs whose name leads to their
 * own network now, from a window on screen, and once; a no is kept, and the Server page asks again. On made-up names,
 * networks and answers: Robolectric records the question, and nothing is looked up. On Android 13's code, as Android 17's
 * own takes Robolectric's empty permission service for a yes and answers at once.
 */
@RunWith(AndroidJUnit4::class)
@Config(sdk = [33])
@OptIn(ExperimentalCoroutinesApi::class)
class LocalNetworkPermissionTest {
    private val app = ApplicationProvider.getApplicationContext<PeekApplication>()
    private val scope: CoroutineScope = MainScope()
    private val wifi = LocalNetwork.Networks(lan = emptyList())
    private var networks = wifi
    private val names = mutableMapOf("home.example" to "192.168.1.20", "sign-in.example" to "192.168.1.21", "peek.example" to "93.184.216.34")
    private val lookedUp = mutableListOf<String>()
    private var permission = permission()

    /** Holds the sign-in host's lookup back until a test lets it go. */
    private var slow = CountDownLatch(0)

    private fun permission(enforced: Boolean = true) = LocalNetworkPermission(app, { enforced }, { networks }, ::lookUp)

    private fun lookUp(host: String): List<InetAddress> {
        synchronized(lookedUp) { lookedUp += host }
        if (host == "sign-in.example") slow.await()
        if (host == "forbidden.example") throw SecurityException("Permission denied")
        return listOf(InetAddress.getByName(names[host] ?: throw UnknownHostException(host)))
    }

    @After
    fun stop() {
        scope.cancel()
    }

    /** A window as the app's: it gives itself to the permission as it is made, and made again. */
    class Window : ComponentActivity() {
        override fun onCreate(savedInstanceState: Bundle?) {
            super.onCreate(savedInstanceState)
            attach(this)
        }

        companion object {
            var attach: (ComponentActivity) -> Unit = {}
        }
    }

    private fun window(): ActivityController<Window> {
        Window.attach = { permission.attach(it) }
        return Robolectric.buildActivity(Window::class.java).setup()
    }

    private fun idle() = shadowOf(Looper.getMainLooper()).idle()

    /** The main looper run until `done`: the lookups are on another thread. */
    private fun waitUntil(done: () -> Boolean) {
        val end = System.nanoTime() + 10_000_000_000
        while (!done()) {
            check(System.nanoTime() < end) { "It never came" }
            idle()
            Thread.sleep(2)
        }
    }

    private fun <T> later(work: suspend () -> T): Deferred<T> = scope.async { work() }

    private fun <T> now(work: suspend () -> T): T {
        val job = later(work)
        waitUntil { job.isCompleted }
        return job.getCompleted()
    }

    /** The last question answered or seen, from any window. */
    private var seen: PermissionsRequest? = null

    private fun ActivityController<Window>.asked(): Boolean {
        val last = shadowOf(get()).lastRequestedPermission
        return last != null && last !== seen
    }

    /** Waits for the window's question, and answers it: allowed, refused, or null for one Android took away. */
    private fun ActivityController<Window>.answer(allowed: Boolean?) {
        waitUntil { asked() }
        val question = shadowOf(get()).lastRequestedPermission
        seen = question
        assertEquals(listOf(Manifest.permission.ACCESS_LOCAL_NETWORK), question.requestedPermissions.toList())
        reply(question.requestCode, allowed)
    }

    private fun ActivityController<Window>.reply(code: Int, allowed: Boolean?) {
        if (allowed == true) shadowOf(app).grantPermissions(Manifest.permission.ACCESS_LOCAL_NETWORK)
        val answers = allowed?.let { if (it) PackageManager.PERMISSION_GRANTED else PackageManager.PERMISSION_DENIED }
        // The window counts its question as answered as it hands Android's answer on; left out here, it would ask no other.
        ReflectionHelpers.setField(Activity::class.java, get(), "mHasCurrentPermissionsRequest", false)
        @Suppress("DEPRECATION") // What Android calls; the library takes it from there.
        get().onRequestPermissionsResult(
            code, listOfNotNull(Manifest.permission.ACCESS_LOCAL_NETWORK.takeIf { answers != null }).toTypedArray(), listOfNotNull(answers).toIntArray(),
        )
    }

    @Test
    fun theQuestionComesBeforeTheFirstRequestToTheReadersServer() {
        val sent = mutableListOf<String>()
        val transport = HttpTransport { request -> HttpResponse(200).also { sent += request.url } }
            .askingForLocalNetwork(permission, listOf("https://home.example:8443", "https://sign-in.example"))
        val window = window()
        val requests = listOf("packages", "carriers").map { later { transport.data(HttpRequest("https://home.example:8443/api/$it")) } }
        waitUntil { window.asked() }
        assertTrue("Not before the answer", sent.isEmpty())
        window.answer(true)
        waitUntil { requests.all { it.isCompleted } }
        assertEquals(2, sent.size)
        assertFalse("One question for them all", window.asked())

        // Allowed, no name is looked up any more.
        lookedUp.clear()
        now { transport.data(HttpRequest("https://home.example:8443/api/packages")) }
        assertTrue(lookedUp.isEmpty())
    }

    @Test
    fun aRequestToAnotherHostAsksNothing() {
        val transport = HttpTransport { HttpResponse(200) }.askingForLocalNetwork(permission, listOf("https://other.example"))
        val window = window()
        now { transport.data(HttpRequest("https://home.example/api/packages")) }
        assertFalse(window.asked())
        assertTrue(lookedUp.isEmpty())
    }

    @Test
    fun onlyANameThatLeadsToTheReadersNetworkNowIsAskedFor() {
        val window = window()
        now { permission.askOnce("peek.example") }
        now { permission.askOnce("nowhere.example") }
        now { permission.askOnce("forbidden.example") }
        assertFalse(window.asked())

        networks = LocalNetwork.Networks()
        now { permission.askOnce("home.example") }
        assertFalse("Away from home", window.asked())

        // The name moves to the reader's network later.
        networks = wifi
        names["peek.example"] = "10.0.0.5"
        val request = later { permission.askOnce("peek.example") }
        window.answer(true)
        waitUntil { request.isCompleted }
    }

    @Test
    fun aLocalNameNeedsNoLookup() {
        assertTrue(now { permission.holdsBack("server.local") })
        assertTrue(lookedUp.isEmpty())
        networks = LocalNetwork.Networks()
        assertFalse(now { permission.holdsBack("server.local") })
    }

    @Test
    fun aRefusalIsKeptAndTheServerPageAsksAgain() {
        val window = window()
        val first = later { permission.askOnce("home.example") }
        window.answer(false)
        waitUntil { first.isCompleted }
        now { permission.askOnce("home.example") }
        permission = permission()
        val reopened = window()
        now { permission.askOnce("home.example") }
        assertFalse("Not in the app opened again", reopened.asked())

        val checked = later { permission.ask("home.example") }
        reopened.answer(false)
        waitUntil { checked.isCompleted }
        assertTrue("Still held back", checked.getCompleted())
        val again = later { permission.ask("home.example") }
        reopened.answer(true)
        waitUntil { again.isCompleted }
        assertFalse(again.getCompleted())
    }

    @Test
    fun aQuestionAndroidTookAwayIsNoRefusal() {
        val window = window()
        val first = later { permission.askOnce("home.example") }
        window.answer(null)
        waitUntil { first.isCompleted }
        val second = later { permission.askOnce("home.example") }
        window.answer(false)
        waitUntil { second.isCompleted }
        now { permission.askOnce("home.example") }
        assertFalse(window.asked())
    }

    @Test
    fun aRefusalWhileAnotherNameIsLookedUpHoldsForThatRequestToo() {
        val window = window()
        val first = later { permission.askOnce("home.example") }
        waitUntil { window.asked() }
        slow = CountDownLatch(1)
        val second = later { permission.askOnce("sign-in.example") }
        waitUntil { "sign-in.example" in synchronized(lookedUp) { lookedUp.toList() } }
        window.answer(false)
        waitUntil { first.isCompleted }
        slow.countDown()
        waitUntil { second.isCompleted }
        assertFalse(window.asked())
    }

    @Test
    fun allowedInAndroidsSettingsARefusalIsForgotten() {
        val window = window()
        val first = later { permission.askOnce("home.example") }
        window.answer(false)
        waitUntil { first.isCompleted }
        shadowOf(app).grantPermissions(Manifest.permission.ACCESS_LOCAL_NETWORK)
        now { permission.askOnce("home.example") }
        // Taken back by Android, as from an app left unused.
        shadowOf(app).denyPermissions(Manifest.permission.ACCESS_LOCAL_NETWORK)
        permission = permission()
        val reopened = window()
        val request = later { permission.askOnce("home.example") }
        reopened.answer(false)
        waitUntil { request.isCompleted }
    }

    @Test
    fun workInTheBackgroundAsksNothing() {
        now { permission.askOnce("home.example") }
        assertTrue("Without a window, not even the name is looked up", lookedUp.isEmpty())
        val window = window()
        window.pause().stop()
        now { permission.askOnce("home.example") }
        assertFalse(window.asked())

        window.start().resume()
        val request = later { permission.askOnce("home.example") }
        window.answer(false)
        waitUntil { request.isCompleted }
    }

    @Test
    fun aWindowMadeAgainTakesTheAnswer() {
        val window = window()
        val request = later { permission.ask("home.example") }
        waitUntil { window.asked() }
        val code = shadowOf(window.get()).lastRequestedPermission.requestCode
        window.recreate()
        idle()
        assertFalse(request.isCompleted)
        window.reply(code, true)
        waitUntil { request.isCompleted }
        assertFalse(request.getCompleted())
    }

    @Test
    fun aWindowClosedLetsItsRequestsGo() {
        val window = window()
        val request = later { permission.ask("home.example") }
        waitUntil { window.asked() }
        window.get().finish()
        window.pause().stop().destroy()
        waitUntil { request.isCompleted }
        assertTrue("Still held back", request.getCompleted())
        // Nobody answered: the next window asks.
        val next = window()
        val later = later { permission.askOnce("home.example") }
        next.answer(false)
        waitUntil { later.isCompleted }
    }

    /** Android's own word on the network in use: a Wi-Fi's private addresses, not a phone's network or a sign-in page's. */
    @Test
    fun theNetworkInUseDecides() {
        val connectivity = app.getSystemService(ConnectivityManager::class.java)
        permission = LocalNetworkPermission(app, { true }, addresses = ::lookUp)
        fun set(network: Network, transport: Int, signInPage: Boolean = false) {
            val capabilities = ShadowNetworkCapabilities.newInstance()
            shadowOf(capabilities).addTransportType(transport)
            if (signInPage) shadowOf(capabilities).addCapability(NetworkCapabilities.NET_CAPABILITY_CAPTIVE_PORTAL)
            shadowOf(connectivity).setNetworkCapabilities(network, capabilities)
        }
        val active = connectivity.activeNetwork!!
        @Suppress("DEPRECATION")
        val others = connectivity.allNetworks.filter { it != active }
        assertTrue(others.isNotEmpty())
        fun heldBack(transport: Int, under: Int = NetworkCapabilities.TRANSPORT_CELLULAR, signInPage: Boolean = false): Boolean {
            set(active, transport, signInPage)
            others.forEach { set(it, under) }
            return now { permission.holdsBack("home.example") }
        }
        assertTrue(heldBack(NetworkCapabilities.TRANSPORT_WIFI))
        assertTrue(heldBack(NetworkCapabilities.TRANSPORT_ETHERNET))
        assertFalse(heldBack(NetworkCapabilities.TRANSPORT_CELLULAR))
        assertFalse(heldBack(NetworkCapabilities.TRANSPORT_WIFI, signInPage = true))
        assertFalse("A VPN over the phone's network", heldBack(NetworkCapabilities.TRANSPORT_VPN))
        assertTrue("A VPN that leaves these addresses to the Wi-Fi", heldBack(NetworkCapabilities.TRANSPORT_VPN, under = NetworkCapabilities.TRANSPORT_WIFI))
    }

    /** The app on a server at `url`, whose every request finds [answer], or no answer. */
    private fun container(url: String): AppContainer {
        val http = PeekHttp.client(MemoryCookieJar()).newBuilder().addInterceptor { chain ->
            val body = answer ?: throw IOException("Held back")
            Response.Builder().request(chain.request()).protocol(Protocol.HTTP_1_1).code(200).message("OK").body(body.toResponseBody()).build()
        }.build()
        val configuration = AppConfiguration(
            mode = AppConfiguration.Mode.Api, apiBaseUrl = url, supabaseUrl = null, supabasePublishableKey = "",
            googleAuthEnabled = false, appleAuthEnabled = false, emailOtpEnabled = true, appGroupIdentifier = "group.test.peek",
        )
        return AppContainer(app, configuration, http, scope = scope, localNetwork = permission)
    }

    private var answer: String? = null

    @Test
    fun onPeeksServerNothingIsLookedUpOrAsked() {
        names["peektracker.com"] = "192.168.1.20"
        val window = window()
        answer = "{}"
        val container = container("https://peektracker.com")
        now { container.transport.data(HttpRequest("https://peektracker.com/api/packages")) }
        assertFalse(now { container.serverHeldBack() })
        assertFalse(window.asked())
        assertTrue(lookedUp.isEmpty())
    }

    @Test
    fun aServerIsHeldBackOnlyWhileItAnswersNowhere() {
        val window = window()
        val container = container("https://home.example")
        val chooser = ContainerServerChooser(app, container)
        val first = later { container.serverHeldBack() }
        window.answer(false)
        waitUntil { first.isCompleted }
        assertTrue(first.getCompleted())

        // The same address typed: asked again, refused again.
        val typed = later { chooser.ask("https://home.example") }
        window.answer(false)
        waitUntil { typed.isCompleted }
        assertEquals(ServerAnswer.Refused(ServerSetting.Failure.LocalNetwork), typed.getCompleted())

        // It has another address, one the phone reaches through the internet.
        answer = "Not Peek's"
        assertFalse(now { container.serverHeldBack() })
        val elsewhere = later { chooser.ask("https://home.example") }
        window.answer(false)
        waitUntil { elsewhere.isCompleted }
        assertEquals(ServerAnswer.Refused(ServerSetting.Failure.NotPeek), elsewhere.getCompleted())
    }

    /** One build may leave the permission out of its manifest: Android would refuse without a question. */
    @Test
    fun aBuildWithoutThePermissionHasNothingToAsk() {
        val permissions = shadowOf(app.packageManager).getInternalMutablePackageInfo(app.packageName)
        permissions.requestedPermissions = arrayOf(Manifest.permission.INTERNET, Manifest.permission.ACCESS_LOCAL_NETWORK)
        assertTrue(LocalNetworkPermission.isDeclared(app))
        permissions.requestedPermissions = arrayOf(Manifest.permission.INTERNET)
        assertFalse(LocalNetworkPermission.isDeclared(app))
        permissions.requestedPermissions = null
        assertFalse(LocalNetworkPermission.isDeclared(app))
    }

    @Test
    fun beforeAndroid17NothingIsHeldBack() {
        permission = permission(enforced = false)
        val window = window()
        assertTrue(permission.granted)
        assertFalse(now { permission.holdsBack("home.example") })
        assertFalse(now { permission.ask("home.example") })
        assertFalse(window.asked())
    }
}
