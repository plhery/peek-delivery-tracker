package com.plhery.peekdeliverytracker.platform

import android.content.Context
import android.content.SharedPreferences
import android.content.pm.PackageManager
import android.util.Base64
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.platform.LocalContext
import androidx.core.content.ContextCompat
import androidx.core.content.edit
import com.plhery.peekdeliverytracker.AppContainer
import com.plhery.peekdeliverytracker.BuildConfig
import com.plhery.peekdeliverytracker.PeekApplication
import com.plhery.peekdeliverytracker.core.AppConfiguration
import com.plhery.peekdeliverytracker.core.DeliveryApiError
import com.plhery.peekdeliverytracker.core.HttpTransport
import com.plhery.peekdeliverytracker.core.Localizer
import com.plhery.peekdeliverytracker.core.PushAddress
import com.plhery.peekdeliverytracker.core.PushInbox
import com.plhery.peekdeliverytracker.core.api.NativePushTransport
import com.plhery.peekdeliverytracker.core.api.PushSubscriptionKeys
import com.plhery.peekdeliverytracker.core.identifying
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import org.json.JSONObject
import org.unifiedpush.android.connector.FailedReason
import org.unifiedpush.android.connector.PushService
import org.unifiedpush.android.connector.UnifiedPush
import org.unifiedpush.android.connector.data.PushEndpoint
import org.unifiedpush.android.connector.data.PushMessage
import org.unifiedpush.android.connector.data.ResolvedDistributor
import java.security.SecureRandom

/**
 * How the service reaches a phone without Google's services, or Google Play's build on a server that can't send it
 * Firebase's pushes ([PushAddress]): through the UnifiedPush distributor app the reader has (ntfy and the like), or
 * else through the inbox the app reads about every quarter of an hour ([InboxCheck]). The phone is named by an
 * installation token made here, kept with the distributor's endpoint and Web Push keys in preferences of their own.
 *
 * Each ask for the address ([UnifiedPushTokens.token], at every return to the app while notifications are on) answers
 * at once: the endpoint where the distributor gave one, the inbox otherwise. Without an endpoint the app registers with
 * the phone's distributor, its default or else the first, signed with the service's VAPID key, and checks the inbox
 * meanwhile; the endpoint the distributor answers with ([PeekPushService]) goes to the stores as a new address, as a
 * token Firebase makes anew does. A distributor that unregisters, fails or is uninstalled sends the phone back to the
 * inbox the same way.
 */
internal object PushRoute {
    private const val PREFERENCES = "push-route"

    /** Where 1.1.20 and earlier kept the route. */
    private const val LEGACY_PREFERENCES = "unifiedpush"
    private const val INSTALLATION = "installation"
    private const val ENDPOINT = "endpoint"
    private const val P256DH = "p256dh"
    private const val AUTH = "auth"

    /** Peek's relay's endpoint for this phone, with the public halves of the server's keys ([PushRelay]). */
    private const val RELAY_ENDPOINT = "relay-endpoint"
    private const val RELAY_P256DH = "relay-p256dh"
    private const val RELAY_AUTH = "relay-auth"

    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)
    private val random = SecureRandom()

    /** Whether a registration with the distributor is under way: one at a time. */
    @Volatile
    private var registering = false

    /** Whether an ask to Peek's relay is under way, and whether one went through since the process started. */
    @Volatile
    private var askingRelay = false

    @Volatile
    private var relayAsked = false

    private val distributorState = MutableStateFlow<String?>(null)

    /** The package of the distributor the pushes come through; null while they wait in the inbox or go through Peek's relay. */
    val distributor: StateFlow<String?> = distributorState.asStateFlow()

    private val relayingState = MutableStateFlow(false)

    /** Whether the pushes come through Peek's relay ([PushRelay]). */
    val relaying: StateFlow<Boolean> = relayingState.asStateFlow()

    /**
     * The phone's address now, its installation token made the first time: Peek's relay's endpoint where the reader
     * turned it on ([relay]) and it made one, else the distributor's where the service can send to it, else the inbox.
     */
    @Synchronized
    fun address(context: Context, relay: Boolean = PushRelay.chosen(context)): PushAddress {
        val preferences = preferences(context)
        if (!preferences.contains(INSTALLATION)) adoptLegacy(context, preferences)
        val token = preferences.getString(INSTALLATION, null) ?: newToken().also { preferences.edit { putString(INSTALLATION, it) } }
        val relayed = preferences.getString(RELAY_ENDPOINT, null)?.takeIf { relay }
        val relayP256dh = preferences.getString(RELAY_P256DH, null)
        val relayAuth = preferences.getString(RELAY_AUTH, null)
        relayingState.value = relay
        if (relayed != null && relayP256dh != null && relayAuth != null) {
            distributorState.value = null
            return PushAddress(token, NativePushTransport.Unifiedpush, relayed, PushSubscriptionKeys(p256dh = relayP256dh, auth = relayAuth))
        }
        val endpoint = preferences.getString(ENDPOINT, null)?.takeIf(PushAddress::reachable)
        val p256dh = preferences.getString(P256DH, null)
        val auth = preferences.getString(AUTH, null)
        // `getAckDistributor` also tells the service an uninstalled distributor's registration is gone (onUnregistered).
        val distributor = if (endpoint != null) UnifiedPush.getAckDistributor(context) else null
        distributorState.value = distributor
        return if (endpoint != null && p256dh != null && auth != null && distributor != null) {
            PushAddress(token, NativePushTransport.Unifiedpush, endpoint, PushSubscriptionKeys(p256dh = p256dh, auth = auth))
        } else {
            PushAddress(token, NativePushTransport.Inbox)
        }
    }

    /**
     * The address to hand the stores, and the work it needs: the inbox checked, and, where the stores asked for it
     * ([registers]), Peek's relay asked for its endpoint once a launch while the reader has it on, or else the
     * distributor asked for one.
     */
    fun asked(context: Context, registers: Boolean = true): String {
        val relay = PushRelay.chosen(context)
        val address = address(context, relay)
        InboxCheck.schedule(context)
        if (registers && relay) {
            askRelay(context.applicationContext, again = false)
        } else if (registers && address.transport == NativePushTransport.Inbox) {
            register(context.applicationContext)
        }
        return address.text
    }

    /** Firebase made a new token: while the relay is on, it makes a new endpoint, which the stores register. */
    fun relayTokenChanged(context: Context) {
        if (existingAddress(context) != null && PushRelay.chosen(context)) askRelay(context.applicationContext, again = true)
    }

    /**
     * Turns Peek's relay on or off for the server in use, which can't send this build's pushes itself. On, the relay
     * makes this phone's endpoint, and the stores register it in place of the inbox or the distributor's. Off, the server
     * is first told to send this phone's notices the other way; when it can't be, this throws and the relay stays on.
     */
    suspend fun useRelay(context: Context, stores: AppContainer, on: Boolean) {
        val registered = existingAddress(context) != null
        if (on) {
            PushRelay.choose(context, true)
            try {
                updateRelay(context)
            } catch (error: Exception) {
                PushRelay.choose(context, false)
                throw error
            }
        } else {
            val relayed = existingAddress(context)?.takeIf { it.endpoint != null && it.endpoint == preferences(context).getString(RELAY_ENDPOINT, null) }
            if (relayed != null) {
                val other = address(context, relay = false).text
                val language = stores.localizer.language
                if (!stores.parcels.forwardNativePushToken(other, language) || !stores.parcels.registerDeviceAlerts(other, language)) {
                    relayingState.value = true
                    throw DeliveryApiError.ServiceFailed(503)
                }
            }
            PushRelay.choose(context, false)
        }
        if (registered) {
            refreshed(context)
        } else {
            relayingState.value = PushRelay.chosen(context)
        }
    }

    /** Asks the relay for this phone's endpoint and keeps it with the server's keys: whether they changed. */
    private suspend fun updateRelay(context: Context): Boolean {
        val keys = PushRelay.keys(context)
        val endpoint = PushRelay.endpoint(context)
        val preferences = preferences(context)
        val kept = preferences.getString(RELAY_ENDPOINT, null) == endpoint &&
            preferences.getString(RELAY_P256DH, null) == keys.p256dh && preferences.getString(RELAY_AUTH, null) == keys.authString
        if (kept) return false
        preferences.edit {
            putString(RELAY_ENDPOINT, endpoint)
            putString(RELAY_P256DH, keys.p256dh)
            putString(RELAY_AUTH, keys.authString)
        }
        return true
    }

    /** Asks the relay in the background; a new endpoint goes to the stores as a new address. */
    private fun askRelay(context: Context, again: Boolean) {
        if (askingRelay || (relayAsked && !again)) return
        askingRelay = true
        scope.launch {
            try {
                if (updateRelay(context)) refreshed(context)
                relayAsked = true
            } catch (_: Exception) {
                // Peek's server out of reach, or no FCM token: the address before carries on, and the next return to the app asks again.
            } finally {
                askingRelay = false
            }
        }
    }

    fun acknowledged(context: Context, address: PushAddress) =
        preferences(context).getString("acknowledged", null) == address.text

    fun acknowledge(context: Context, route: PushAddress) {
        if (existingAddress(context) == route) preferences(context).edit { putString("acknowledged", route.text) }
    }

    fun existingAddress(context: Context): PushAddress? =
        preferences(context).getString(INSTALLATION, null)?.let { address(context) }

    /**
     * The distributor's new endpoint, which the stores register in place of the inbox or the endpoint before. One the
     * service can't send to is as none.
     */
    fun endpointChanged(context: Context, endpoint: PushEndpoint) {
        val keys = endpoint.pubKeySet?.takeIf { PushAddress.reachable(endpoint.url) } ?: return lost(context)
        preferences(context).edit {
            putString(ENDPOINT, endpoint.url)
            putString(P256DH, keys.pubKey)
            putString(AUTH, keys.auth)
        }
        refreshed(context)
    }

    /** No endpoint any more: the phone goes back to the inbox. */
    fun lost(context: Context) {
        val preferences = preferences(context)
        if (preferences.getString(ENDPOINT, null) == null) return
        preferences.edit {
            remove(ENDPOINT)
            remove(P256DH)
            remove(AUTH)
        }
        refreshed(context)
    }

    /**
     * `deleteToken()`: the distributor's registration goes, and the next address is a new one. An FCM token the relay
     * passed notices on to goes too, so that an endpoint left with a server ends.
     */
    fun delete(context: Context) {
        try {
            UnifiedPush.unregister(context)
        } catch (_: Exception) {
            // A registration the distributor already forgot.
        }
        val preferences = preferences(context)
        if (preferences.contains(RELAY_ENDPOINT)) Store.relayTokens(context)?.delete()
        preferences.edit { clear() }
        relayAsked = false
        distributorState.value = null
        InboxCheck.cancel(context)
    }

    /**
     * Sends the new address to the stores, on the main thread, as `onNewToken`: dropped before they are made. A lost
     * endpoint is asked for again at the next return to the app, not straight after the distributor let it go.
     */
    private fun refreshed(context: Context) {
        val app = context.applicationContext as PeekApplication
        val address = asked(app, registers = false)
        InboxCheck.handover(app)
        ContextCompat.getMainExecutor(app).execute { app.pushTokenRefreshed(address) }
    }

    private fun register(context: Context) {
        if (registering) return
        val distributor = UnifiedPush.getSavedDistributor(context) ?: when (val resolved = UnifiedPush.resolveDefaultDistributor(context)) {
            is ResolvedDistributor.Found -> resolved.packageName
            ResolvedDistributor.ToSelect -> UnifiedPush.getDistributors(context).filter { it != context.packageName }.minOrNull()
            ResolvedDistributor.NoneAvailable -> null
        } ?: return
        registering = true
        scope.launch {
            try {
                val key = PushInbox.vapidKey(BuildSettings.configuration, transport) ?: return@launch
                UnifiedPush.saveDistributor(context, distributor)
                UnifiedPush.register(context, messageForDistributor = "Peek", vapid = key)
            } catch (_: Exception) {
                // No key from the service, or a distributor that refused it: the inbox carries on, and the next ask tries again.
            } finally {
                registering = false
            }
        }
    }

    /** The service's public requests, without the stores: no cookie, the app's user agent. */
    val transport: HttpTransport by lazy {
        OkHttpTransport(PeekHttp.client(MemoryCookieJar())).identifying(PeekHttp.userAgent(BuildConfig.VERSION_CODE))
    }

    /**
     * The route 1.1.20 and earlier kept under another name. An update on this phone carries its installation, endpoint
     * and keys on, so the service's inbox and registrations for them stay this phone's rather than a second address
     * starting beside them. A backup restored with a fresh install brought another phone's, which stay behind.
     */
    private fun adoptLegacy(context: Context, preferences: SharedPreferences) {
        val legacy = context.getSharedPreferences(LEGACY_PREFERENCES, Context.MODE_PRIVATE)
        val token = legacy.getString(INSTALLATION, null) ?: return
        if (updatedInPlace(context)) {
            preferences.edit {
                putString(INSTALLATION, token)
                for (key in listOf(ENDPOINT, P256DH, AUTH)) legacy.getString(key, null)?.let { putString(key, it) }
            }
        }
        legacy.edit { clear() }
    }

    /** 32 random bytes as 43 URL-safe base64 characters, the service's installation token. */
    private fun newToken(): String {
        val bytes = ByteArray(32).also(random::nextBytes)
        return Base64.encodeToString(bytes, Base64.URL_SAFE or Base64.NO_PADDING or Base64.NO_WRAP)
    }

    private fun preferences(context: Context): SharedPreferences = context.getSharedPreferences(PREFERENCES, Context.MODE_PRIVATE)
}

/** [PushTokens] without Firebase: the address [PushRoute] gives, an endpoint or the inbox. */
internal class UnifiedPushTokens(private val context: Context) : PushTokens {
    override fun token(answer: (Result<String>) -> Unit) {
        answer(Result.success(PushRoute.asked(context)))
    }

    override fun delete() {
        PushRoute.delete(context)
    }

    override val saved: String? get() = PushRoute.existingAddress(context)?.text
}

/**
 * The pushes' addresses through [PushRoute], F-Droid's and Google Play's on a server that can't reach Firebase: a
 * UnifiedPush distributor's endpoint, or the inbox. None in a build without the service (`SDT_USE_API = NO`), which
 * has nothing to send them.
 */
internal fun webPushTokens(context: Context): PushTokens? =
    if (BuildSettings.configuration.mode == AppConfiguration.Mode.Api) UnifiedPushTokens(context.applicationContext) else null

/**
 * How the notifications come through [PushRoute], which Delivery updates says: the distributor app by its name, or the
 * inbox; nothing through Peek's relay, whose switch says so.
 */
@Composable
internal fun webPushRoute(localizer: Localizer): String? {
    val context = LocalContext.current
    val distributor by PushRoute.distributor.collectAsState()
    val relaying by PushRoute.relaying.collectAsState()
    if (relaying) return null
    return distributor?.let { localizer.text("notifications.route.unifiedpush", mapOf("app" to label(context, it))) }
        ?: localizer.text("notifications.route.inbox")
}

private fun label(context: Context, packageName: String): String = try {
    val manager = context.packageManager
    manager.getApplicationLabel(manager.getApplicationInfo(packageName, 0)).toString()
} catch (_: PackageManager.NameNotFoundException) {
    packageName
}

/**
 * The distributor's side of the pushes, which Firebase's service takes in Google Play's build on Peek's server: each
 * message's data, the same JSON object FCM carries, goes to the notifications the app posts ([AppNotifications.post]);
 * each endpoint, failure and unregistration to [PushRoute]. Not exported: the connector's receiver hands it the events
 * inside the app.
 */
class PeekPushService : PushService() {
    override fun onNewEndpoint(endpoint: PushEndpoint, instance: String) {
        PushRoute.endpointChanged(this, endpoint)
    }

    override fun onMessage(message: PushMessage, instance: String) {
        if (!message.decrypted) return
        val data = try {
            val json = JSONObject(message.content.decodeToString())
            json.keys().asSequence().associateWith { json.optString(it) }
        } catch (_: Exception) {
            return
        }
        (application as PeekApplication).posted.post(data)
    }

    override fun onRegistrationFailed(reason: FailedReason, instance: String) {
        PushRoute.lost(this)
    }

    override fun onUnregistered(instance: String) {
        PushRoute.lost(this)
    }
}
