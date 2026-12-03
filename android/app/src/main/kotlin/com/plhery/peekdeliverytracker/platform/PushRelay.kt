package com.plhery.peekdeliverytracker.platform

import android.content.Context
import com.plhery.peekdeliverytracker.core.AppLanguage
import com.plhery.peekdeliverytracker.core.DeliveryApiError
import com.plhery.peekdeliverytracker.core.NativePushLocale
import com.plhery.peekdeliverytracker.core.PushInbox
import com.plhery.peekdeliverytracker.core.SealedPush
import com.plhery.peekdeliverytracker.core.ServerSetting
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlinx.coroutines.withContext
import kotlin.coroutines.resume
import kotlin.coroutines.resumeWithException

/**
 * Peek's relay, in Google Play's build on a server that can't send it Firebase's pushes, once the reader turns it on
 * (Settings › Delivery updates or Server), as iOS's PushRelay. That server sends this phone's notices as Web Push to an
 * endpoint Peek's own server made from the phone's FCM token, and Peek passes them on through Firebase unread
 * ([SealedPush]). The server knows the phone as any UnifiedPush device, by the installation token [PushRoute] gives it,
 * so it never gets the FCM token. Each server has its own keys, sealed by the Keystore, kept once the relay is off: a
 * late notice still opens, and turning it on again reuses them.
 */
internal object PushRelay {
    private const val CHOICE_KEY = "sdt.pushRelay"

    /**
     * Whether the relay is offered on the server in use: one with a VAPID key that can't send this build's Firebase
     * pushes itself, in a build whose Firebase project [relays].
     */
    fun offered(context: Context, relays: Boolean = Store.relays): Boolean {
        if (!relays) return false
        val choice = ServerSetting.storedChoice(PreferencesDefaults.standard(context), BuildSettings.builtIn) ?: return false
        return choice.instance.push.vapidPublicKey != null && !ServerSetting.sendsAppNotifications(choice.instance, Store.firebaseProject)
    }

    /** Whether the reader turned the relay on for the server in use. */
    fun chosen(context: Context, relays: Boolean = Store.relays): Boolean =
        offered(context, relays) && PreferencesDefaults.standard(context).bool(CHOICE_KEY + suffix)

    fun choose(context: Context, on: Boolean) {
        val defaults = PreferencesDefaults.standard(context)
        if (on) defaults.set(true, forKey = CHOICE_KEY + suffix) else defaults.removeObject(forKey = CHOICE_KEY + suffix)
    }

    /** The server's keys, made the first time. */
    suspend fun keys(context: Context): SealedPush.Keys = withContext(Dispatchers.IO) {
        val store = store(context)
        store.load()?.let(SealedPush.Keys::decoded) ?: SealedPush.Keys.make().also { store.save(it.encoded) }
    }

    /** The relay's endpoint for this phone's FCM token now, for the server in use and the app's language. */
    suspend fun endpoint(context: Context): String {
        val defaults = PreferencesDefaults.standard(context)
        val serverKey = ServerSetting.storedChoice(defaults, BuildSettings.builtIn)?.instance?.push?.vapidPublicKey
            ?: throw DeliveryApiError.PushTokenUnavailable()
        val language = AppLanguage.current(defaults.string(AppLanguage.storageKey), Device.preferredLanguages())
        return PushInbox.relayEndpoint(BuildSettings.builtIn, PushRoute.transport, token(context), serverKey, NativePushLocale(language).rawValue)
    }

    /** A push's data as the app posts it: a relayed notice opened with this server's keys, or the relay's line. */
    fun opened(context: Context, data: Map<String, String>): Map<String, String> {
        if ("sealed" !in data) return data
        val keys = try {
            store(context).load()?.let(SealedPush.Keys::decoded)
        } catch (_: Exception) {
            null
        }
        return SealedPush.fields(data, keys)
    }

    private val suffix: String get() = BuildSettings.configuration.storageSuffix

    private fun store(context: Context) = KeystoreSecretStore.of(context, "push-relay$suffix")

    private suspend fun token(context: Context): String {
        val tokens = Store.relayTokens(context) ?: throw DeliveryApiError.PushTokenUnavailable()
        return suspendCancellableCoroutine { asked ->
            tokens.token { answer -> answer.fold({ asked.resume(it) }, { asked.resumeWithException(it) }) }
        }
    }
}
