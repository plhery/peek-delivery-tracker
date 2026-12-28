package com.plhery.peekdeliverytracker.platform

import android.Manifest
import android.content.Context
import android.content.pm.PackageManager
import android.net.ConnectivityManager
import android.net.Network
import android.net.NetworkCapabilities
import android.net.RouteInfo
import android.os.Build
import androidx.activity.ComponentActivity
import androidx.activity.result.ActivityResultLauncher
import androidx.activity.result.contract.ActivityResultContracts
import androidx.core.content.ContextCompat
import androidx.lifecycle.DefaultLifecycleObserver
import androidx.lifecycle.LifecycleOwner
import com.plhery.peekdeliverytracker.core.HttpTransport
import com.plhery.peekdeliverytracker.core.LocalNetwork
import java.io.File
import java.io.IOException
import java.net.InetAddress
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import okhttp3.Dns
import okhttp3.HttpUrl.Companion.toHttpUrlOrNull

/**
 * ACCESS_LOCAL_NETWORK, without which Android 17 keeps the app from a server on the reader's own network
 * ([LocalNetwork]): asked only for a server the reader chose, or their own build's, when its name leads there now, just
 * before a request to it and from the window on screen. Never for Peek's own server, nor by work in the background, which
 * has no window. Settings › Server asks whenever an address is checked; the stores' requests ask once, and a refusal is
 * kept ([askOnce]). A build whose manifest leaves the permission out asks and says nothing: such a server is out of its
 * reach. On the main thread, but for the lookups.
 */
class LocalNetworkPermission(
    private val context: Context,
    /** Whether this Android holds the app back until the reader allows it: from Android 17, where the build can ask. */
    enforced: () -> Boolean = { Build.VERSION.SDK_INT >= Build.VERSION_CODES.CINNAMON_BUN && isDeclared(context) },
    private val networks: () -> LocalNetwork.Networks = { networks(context) },
    private val addresses: (String) -> List<InetAddress> = TimedDns(Dns.SYSTEM, LOOKUP_MILLIS)::lookup,
) {
    private class Window(val activity: ComponentActivity, val launcher: ActivityResultLauncher<Array<String>>) {
        /** Stopped, and not yet back: a window being made counts as on screen, whose first requests go before it starts. */
        var away = false
    }

    /** Read at the first request to a server of the reader's: Peek's own never needs it. */
    private val enforced by lazy(enforced)
    private val windows = mutableListOf<Window>()
    private val marker by lazy { File(context.noBackupFilesDir, MARKER) }

    /** Whether the reader refused, as last read from [marker] or written; null until then. */
    @Volatile
    private var refused: Boolean? = null
    private var answer: CompletableDeferred<Boolean>? = null

    /** The window that asked, or the next one made after it while it is made again; null while none waits for it. */
    private var asker: ComponentActivity? = null

    /** The window `activity` can ask; in its `onCreate`, before it starts, as Android registers each question. */
    fun attach(activity: ComponentActivity) {
        // The contract for several, though it is one: it tells a question Android took away, no answer at all, from a no.
        val launcher = activity.registerForActivityResult(ActivityResultContracts.RequestMultiplePermissions()) {
            answered(it[Manifest.permission.ACCESS_LOCAL_NETWORK])
        }
        val window = Window(activity, launcher)
        windows += window
        // The window that asked made again (a turn): the answer comes to this one.
        if (answer != null && asker == null) asker = activity
        activity.lifecycle.addObserver(object : DefaultLifecycleObserver {
            override fun onStart(owner: LifecycleOwner) {
                window.away = false
            }

            override fun onStop(owner: LifecycleOwner) {
                window.away = true
            }

            override fun onDestroy(owner: LifecycleOwner) {
                windows -= window
                if (asker !== activity) return
                asker = null
                // Closed for good, the window will hear no answer.
                if (!activity.isChangingConfigurations) end(false)
            }
        })
    }

    /** Whether the app may reach the local network. */
    val granted: Boolean
        get() = !enforced ||
            ContextCompat.checkSelfPermission(context, Manifest.permission.ACCESS_LOCAL_NETWORK) == PackageManager.PERMISSION_GRANTED

    /** Whether Android holds back a request to `host` now, its name looked up each time: it may lead elsewhere since. */
    suspend fun holdsBack(host: String): Boolean {
        if (granted) return false
        return withContext(Dispatchers.IO) {
            val networks = networks()
            when {
                networks.lan == null -> false
                // Android keeps the lookup itself back.
                host.endsWith(".local") -> true
                else -> try {
                    addresses(host).any { LocalNetwork.covers(it, networks) }
                } catch (_: IOException) {
                    false
                } catch (_: SecurityException) { // How Java tells a look-up the system refused.
                    false
                }
            }
        }
    }

    /** Has the reader asked where Android holds `host` back, and says whether it still does. */
    suspend fun ask(host: String): Boolean = holdsBack(host) && !withContext(Dispatchers.Main.immediate) { request() }

    /**
     * Before a request to the reader's own server: asks as [ask] does, unless they refused before, even while the name was
     * looked up, or no window is on screen. Allowed since, a refusal is forgotten: Android may take the permission back.
     */
    suspend fun askOnce(host: String) {
        if (!enforced) return
        if (granted) {
            if (refused != false) withContext(Dispatchers.IO) { marker.delete() }.also { refused = false }
            return
        }
        val before = refused ?: withContext(Dispatchers.IO) { marker.exists() }.also { refused = it }
        if (before || !withContext(Dispatchers.Main.immediate) { front() != null } || !holdsBack(host)) return
        withContext(Dispatchers.Main.immediate) { if (refused != true) request() }
    }

    /** One question at a time, each caller waiting for the same answer; false where no window can ask. */
    private suspend fun request(): Boolean {
        val pending = answer ?: run {
            val window = front() ?: return false
            CompletableDeferred<Boolean>().also {
                answer = it
                asker = window.activity
                try {
                    window.launcher.launch(arrayOf(Manifest.permission.ACCESS_LOCAL_NETWORK))
                } catch (_: RuntimeException) {
                    end(false)
                }
            }
        }
        return pending.await()
    }

    private fun front(): Window? = windows.lastOrNull { !it.away }

    /** The reader's answer; null for a question that got none, asked again another time. */
    private fun answered(granted: Boolean?) {
        if (granted != null) {
            runCatching { if (granted) marker.delete() else marker.createNewFile() }
            refused = !granted
        }
        end(granted == true)
    }

    /** The question over, `granted` or not, for everyone waiting for it. */
    private fun end(granted: Boolean) {
        val pending = answer
        answer = null
        asker = null
        pending?.complete(granted)
    }

    companion object {
        private const val MARKER = "local-network-permission-refused"
        private const val LOOKUP_MILLIS = 5_000L

        /** Whether the build's manifest has the permission, without which Android shows no question. */
        internal fun isDeclared(context: Context): Boolean = Manifest.permission.ACCESS_LOCAL_NETWORK in
            context.packageManager.getPackageInfo(context.packageName, PackageManager.GET_PERMISSIONS).requestedPermissions.orEmpty()

        /** The networks the app's requests go through now. */
        private fun networks(context: Context): LocalNetwork.Networks {
            val connectivity = context.getSystemService(ConnectivityManager::class.java) ?: return LocalNetwork.Networks()
            fun capabilities(network: Network) = connectivity.getNetworkCapabilities(network)
            fun routes(network: Network) = connectivity.getLinkProperties(network)?.routes.orEmpty().map(::route)
            return try {
                val active = connectivity.activeNetwork ?: return LocalNetwork.Networks()
                if (capabilities(active)?.hasTransport(NetworkCapabilities.TRANSPORT_VPN) != true) {
                    return LocalNetwork.Networks(lan = if (isLan(capabilities(active))) routes(active) else null)
                }
                @Suppress("DEPRECATION") // Its replacement hears of networks as they come, which a single look can't wait for.
                val under = connectivity.allNetworks.firstOrNull { isLan(capabilities(it)) }
                LocalNetwork.Networks(vpn = routes(active), lan = under?.let(::routes))
            } catch (_: SecurityException) {
                LocalNetwork.Networks()
            }
        }

        /** A Wi-Fi or a wired network, not one still behind its sign-in page, where any name may lead to that page. */
        private fun isLan(capabilities: NetworkCapabilities?): Boolean = capabilities != null &&
            (capabilities.hasTransport(NetworkCapabilities.TRANSPORT_WIFI) || capabilities.hasTransport(NetworkCapabilities.TRANSPORT_ETHERNET)) &&
            !capabilities.hasTransport(NetworkCapabilities.TRANSPORT_VPN) &&
            !capabilities.hasCapability(NetworkCapabilities.NET_CAPABILITY_CAPTIVE_PORTAL)

        private fun route(route: RouteInfo) = LocalNetwork.Route(
            route.destination.address, route.destination.prefixLength,
            when {
                Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU && route.type != RouteInfo.RTN_UNICAST -> LocalNetwork.Leads.Nowhere
                route.hasGateway() -> LocalNetwork.Leads.Onward
                else -> LocalNetwork.Leads.Straight
            },
        )
    }
}

/** The transport that asks for the local network, once, before a request to the hosts of `urls`, the reader's own server's. */
internal fun HttpTransport.askingForLocalNetwork(permission: LocalNetworkPermission, urls: List<String>): HttpTransport {
    val hosts = urls.mapNotNull { it.toHttpUrlOrNull()?.host }.toSet()
    return HttpTransport { request ->
        request.url.toHttpUrlOrNull()?.host?.takeIf { it in hosts }?.let { permission.askOnce(it) }
        data(request)
    }
}
