package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.UuidSerializer
import java.security.MessageDigest
import java.security.SecureRandom
import java.time.Instant
import java.util.Base64
import java.util.UUID
import java.util.concurrent.CopyOnWriteArrayList
import kotlin.coroutines.ContinuationInterceptor
import kotlin.coroutines.CoroutineContext
import kotlin.coroutines.cancellation.CancellationException
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.CoroutineStart
import kotlinx.coroutines.Deferred
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.NonCancellable
import kotlinx.coroutines.async
import kotlinx.coroutines.currentCoroutineContext
import kotlinx.coroutines.ensureActive
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.withContext
import kotlinx.serialization.DeserializationStrategy
import kotlinx.serialization.KSerializer
import kotlinx.serialization.Serializable
import kotlinx.serialization.SerializationException
import kotlinx.serialization.descriptors.SerialDescriptor
import kotlinx.serialization.descriptors.buildClassSerialDescriptor
import kotlinx.serialization.encoding.Decoder
import kotlinx.serialization.encoding.Encoder
import kotlinx.serialization.json.JsonDecoder
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.put
import kotlinx.serialization.json.putJsonObject

// Authentication.swift. The platform's parts are the app's: the Keychain is a `SessionPersistence`,
// ASWebAuthenticationSession a `WebAuthenticating` (Auth Tabs, Custom Tabs) and ASAuthorizationController an
// `AppleSignInAuthorizing`, which Android doesn't have: it signs in with Apple on the web
// (`SessionStore.signInWithApple`); URLSession is the `HttpTransport` every client shares.

@Serializable
data class AuthUser(
    @Serializable(with = UuidSerializer::class) val id: UUID,
    val email: String? = null,
    val isAnonymous: Boolean? = null,
    /** The ways the account signs in. Sessions saved before this was kept have none until they refresh. */
    val identities: List<Identity>? = null,
) {
    @Serializable
    data class Identity(val provider: String, val identityData: IdentityData? = null)

    @Serializable
    data class IdentityData(val sub: String? = null) {
        /** The Apple user ID never goes in a log. */
        override fun toString(): String = "IdentityData(sub=${sub?.let { "<redacted>" }})"
    }

    /** The Apple user IDs the account signs in with. */
    val appleSubjects: List<String>
        get() = (identities ?: emptyList()).filter { it.provider == "apple" }.mapNotNull { it.identityData?.sub }

    /** The email and the Apple user IDs never go in a log, nor do the session and the state that print the user. */
    override fun toString(): String =
        "AuthUser(id=$id, email=${email?.let { "<redacted>" }}, isAnonymous=$isAnonymous, identities=$identities)"
}

/**
 * A session as the auth service answers it (read with `decodeSwiftKeys`, its snake_case keys or the Swift names) and
 * as the Keychain keeps it: the bytes JsonEncoder.deliveryTracker writes, under the Swift model's names, so a session
 * reads alike on either side.
 */
@Serializable
data class AuthSession(
    val accessToken: String,
    val tokenType: String,
    val expiresIn: Long,
    val expiresAt: Long? = null,
    val refreshToken: String,
    val user: AuthUser,
) {
    /**
     * `expirationDate.timeIntervalSinceNow`: the seconds left before it expires, in a Date's arithmetic (seconds since
     * 2001 as a Double), which the 60 seconds SessionStore refreshes ahead are compared with.
     */
    fun secondsUntilExpiration(now: Instant): Double {
        // Legacy sessions without an absolute expiry must refresh.
        val expiration = expiresAt?.let { it.toDouble() - SECONDS_FROM_1970_TO_2001 } ?: DISTANT_PAST
        return expiration - now.timeIntervalSinceReferenceDate
    }

    /** The tokens are credentials: they never go in a log. */
    override fun toString(): String =
        "AuthSession(accessToken=<redacted>, tokenType=$tokenType, expiresIn=$expiresIn, expiresAt=$expiresAt, " +
            "refreshToken=<redacted>, user=$user)"
}

/** A sign-in in the browser under way, as it is kept while its page is open ([SessionStore.finishSignIn]). */
@Serializable
private data class WebSignIn(
    /** The event its end is counted as. */
    val event: String,
    /** The PKCE verifier its code is traded with. */
    val verifier: String,
    /** When its page opened, in seconds since 1970. */
    val startedAt: Long,
) {
    /** The verifier never goes in a log. */
    override fun toString(): String = "WebSignIn(event=$event, verifier=<redacted>, startedAt=$startedAt)"
}

/** How long after its page opened a sign-in in the browser can still be finished: the auth service keeps its side for less. */
private const val WEB_SIGN_IN_SECONDS = 600L

private const val SECONDS_FROM_1970_TO_2001 = 978_307_200.0

/** `Date.distantPast.timeIntervalSinceReferenceDate`: the year 1. */
private const val DISTANT_PAST = -63_114_076_800.0

sealed class AuthenticationState {
    data object Loading : AuthenticationState()

    data object Welcome : AuthenticationState()

    data object Demo : AuthenticationState()

    data object Unconfigured : AuthenticationState()

    data object SignedOut : AuthenticationState()

    data class SignedIn(val user: AuthUser) : AuthenticationState()

    val identity: String?
        get() = when (this) {
            is SignedIn -> user.id.uuidString
            Demo -> "demo"
            // Nobody is signed in: the parcels this phone follows itself.
            Welcome -> "device"
            else -> null
        }
}

/**
 * Where a secret is kept on this device: the Keychain on the iPhone (KeychainStore), the app's encrypted storage on
 * Android. The value is held as the bytes JsonEncoder.deliveryTracker writes, and read back with ApiJson.
 *
 * KeychainStore keeps each value as one generic password, under the store's service and the account "session",
 * readable once the phone was first unlocked after a restart and never leaving it
 * (`kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly`). On Android: the bytes encrypted with an AES-GCM key of the
 * Android Keystore, in the app's own credential-encrypted storage, one entry per service, left out of backups and
 * device transfers (`dataExtractionRules`), as a value tied to this device's key would be unreadable elsewhere. The
 * session store's service is "com.plhery.PeekDeliveryTracker.auth".
 *
 * `save` and `delete` are done once they return, as the Keychain's are: SharedPreferences' `commit()` or a file
 * written and synced, never `apply()` or an asynchronous DataStore write. Otherwise a sign-out followed by the app
 * being killed reopens the account at the next launch, and a refreshed session lost that way leaves the refresh token
 * already used, which the auth service then refuses.
 */
interface SessionPersistence {
    /** Throws when the value could not be saved; written to storage once it returns. */
    fun save(data: ByteArray)

    /** Nil when nothing is saved, or when it cannot be read (a Keystore key lost, say): it never throws for that. */
    fun load(): ByteArray?

    /**
     * Whether the last [load] came back with nothing because the store failed, where a later one may read what is
     * saved. A store that can't tell says no.
     */
    val failed: Boolean get() = false

    /** Never throws: nothing left to delete is no failure. Gone from storage once it returns. */
    fun delete()
}

sealed class AuthenticationError(message: String) : Exception(message) {
    class NotConfigured : AuthenticationError("Authentication is not configured.")
    class InvalidResponse : AuthenticationError("The authentication service returned an invalid response.")
    class MissingSession : AuthenticationError("The sign-in code did not create a session.")
    class OauthCancelled : AuthenticationError("Sign-in was cancelled.")
    class RequestFailed(val status: Int) : AuthenticationError("Sign-in failed ($status).")
    class SecureRequestFailed : AuthenticationError("A secure sign-in request could not be created.")
    class SessionSaveFailed : AuthenticationError("The secure session could not be saved.")
    class OtherAppleAccount : AuthenticationError("This Apple Account doesn't sign in to this Peek account.")
    class Server(val serverMessage: String) : AuthenticationError(serverMessage)
}

/**
 * Combine's `PassthroughSubject<Void, Never>` as SessionStore uses it: `send` calls every sink at once, in the order
 * they were added, on the thread that sends, so a sink sees the store as the change left it. Closing what `sink`
 * returns stops it, as cancelling an AnyCancellable does; nothing stops it otherwise.
 */
class PassthroughSignal {
    private val sinks = CopyOnWriteArrayList<Sink>()

    private class Sink(val receive: () -> Unit)

    fun sink(receive: () -> Unit): AutoCloseable {
        val sink = Sink(receive)
        sinks += sink
        return AutoCloseable { sinks -= sink }
    }

    internal fun send() {
        for (sink in sinks) sink.receive()
    }
}

/**
 * The browser sign-in, ASWebAuthenticationSession on the iPhone: opens `url` and gives back the address the sign-in
 * ends on, the first one in `callbackScheme` (`OAuthFlow.callbackUrl` with its query). The browser shares its cookies
 * with the app's sign-in, as the iPhone's does (`prefersEphemeralWebBrowserSession = false`): someone signed in to
 * Google there is not asked again.
 *
 * On Android the default browser's Auth Tab (androidx.browser's `AuthTabIntent`), which catches the address itself and
 * returns it as the result of the activity that opened it, where the browser has one; elsewhere a Custom Tab
 * (`CustomTabsIntent`), or the browser itself when no browser offers Custom Tabs, from which the address comes back
 * as an intent: an activity whose intent filter takes `callbackScheme` with the host
 * `OAuthFlow.callbackHost` (BROWSABLE and DEFAULT, `singleTop` or a transparent one that finishes at once) hands its
 * `intent.data` to the call under way, which returns it as a string. That host is this call's alone: NativeRoute and
 * the invitation links leave it alone, and the app's other `peekdeliverytracker://` intent filters each name their
 * host, as one with the scheme alone also takes `auth-callback` and Android would offer both activities in a chooser.
 * A custom scheme is no app's own on Android, where another app may claim it too; PKCE makes that harmless here, as
 * the code is worth nothing without the verifier SessionStore keeps.
 * - Closed without the address (the tab dismissed, Back, or the app brought forward from elsewhere while the call is
 *   under way and no address came): throw `AuthenticationError.OauthCancelled`, as Swift maps `.canceledLogin`, which
 *   the sign-in screen shows as no error.
 * - No browser to open it in (`ActivityNotFoundException`): throw `AuthenticationError.InvalidResponse`, as Swift
 *   does when the session cannot start.
 * - One call at a time: a second one is dropped. An address arriving with no call under way ends one the app's process
 *   ended under, which `SessionStore.finishSignIn` finishes; else it is dropped too.
 * - A call whose coroutine is cancelled ends in a CancellationException; the tab may stay open, as the iPhone's
 *   session outlives its task.
 */
fun interface WebAuthenticating {
    suspend fun authenticate(url: String, callbackScheme: String): String
}

object AppleSignInNonce {
    /** The SHA-256 of the nonce, in lowercase hexadecimal: what Apple puts in the identity token. */
    fun digest(nonce: String): String =
        MessageDigest.getInstance("SHA-256").digest(nonce.wellFormed().toByteArray(Charsets.UTF_8))
            .joinToString("") { (it.toInt() and 0xFF).toString(16).padStart(2, '0') }
}

class AppleSignInCredential(
    val identityToken: String,
    /** Single use and valid for five minutes: the server trades it for tokens it can revoke. */
    val authorizationCode: String?,
    /** The Apple user ID, the `sub` of the identity token. */
    val user: String,
) {
    /** The token and the code are credentials: they never go in a log. */
    override fun toString(): String =
        "AppleSignInCredential(identityToken=<redacted>, authorizationCode=${authorizationCode?.let { "<redacted>" }}, user=$user)"
}

/**
 * Sign in with Apple, which ASAuthorizationController asks on the iPhone for the email scope alone (Friends uses a
 * chosen nickname) with `nonce`, the SHA-256 digest `AppleSignInNonce.digest` makes of the nonce SessionStore sends
 * the auth service. It gives the identity token, the authorization code and the Apple user ID; throws
 * `AuthenticationError.OauthCancelled` when the person cancels, `AuthenticationError.InvalidResponse` for an answer
 * without an identity token or while another request is under way, and Apple's own error otherwise.
 *
 * Android has no such sheet: an `AppleSignInAuthorizing` that isn't [available] signs in through the auth service's web
 * sign-in instead (`SessionStore.signInWithApple`).
 */
fun interface AppleSignInAuthorizing {
    suspend fun credential(nonce: String): AppleSignInCredential

    /**
     * Whether this phone has Apple's sheet: not Android's stand-in. Without it, sign-in goes through the web, and an
     * account that uses Apple is deleted without Apple's code, whose revocation the server then skips, as on the
     * website.
     */
    val available: Boolean get() = true
}

/**
 * The account's session, and whether the app opens on the welcome, the demo or an account. The UI calls it from the
 * main thread, as the iPhone's store is `@MainActor`; `stateFlow` publishes `state` as it changes. `scope` is the
 * app's own, on the main thread, which nothing cancels while the app runs: the one `MainScope()` the application keeps
 * and gives every store (`Dispatchers.Main`, never `Main.immediate`: a Swift `Task` starts once the code that made it
 * has returned, never inside it). A refresh of the session is shared by every request that needs one and runs there, as the iPhone's `Task` does on the
 * main actor.
 *
 * The API client may run on any thread (a push token's renewal, a background job), where Swift's compiler holds every
 * caller to the main actor: what it asks of the store (`accessToken`, `endRefusedSession`) moves to the dispatcher of
 * `scope` first, so the store's state only ever changes on that one thread. `state` and `generation` read from any.
 *
 * The app makes one, as the iPhone's app makes its `SessionStore`, and gives it to every client: the session is
 * `persistence` under the service "com.plhery.PeekDeliveryTracker.auth"; `defaults` the standard UserDefaults stand-in,
 * which keeps how the app last opened (`sdt.native.experience.v1`) and the language each account's sign-in emails
 * are written in (`sdt.native.email-language.v1.<user ID>`); `analytics` counts the catalog's actions
 * (`DeliveryAnalytics.shared.action`).
 */
class SessionStore(
    val configuration: AppConfiguration,
    private val defaults: UserDefaults,
    persistence: SessionPersistence,
    private val transport: HttpTransport,
    private val appleSignIn: AppleSignInAuthorizing,
    private val webAuthentication: WebAuthenticating,
    private val scope: CoroutineScope,
    private val analytics: (event: String, outcome: DeliveryAnalytics.Outcome?) -> Unit = { _, _ -> },
    private val now: () -> Instant = AppClock::now,
    /** `SecRandomCopyBytes`: that many random bytes, for the PKCE verifier and the Apple nonce. */
    private val random: (count: Int) -> ByteArray = ::secureRandomBytes,
    /** Where a sign-in in the browser is kept while its page is open, for [finishSignIn]; null keeps none. */
    private val webSignIns: SessionPersistence? = null,
) : DeliveryApiClient.Session {
    private val keychain = persistence

    /** The one thread the store's state changes on: the dispatcher of `scope`. */
    private val storeContext: CoroutineContext =
        requireNotNull(scope.coroutineContext[ContinuationInterceptor]) { "SessionStore's scope needs a dispatcher." }

    private val stateValue = MutableStateFlow<AuthenticationState>(AuthenticationState.Loading)

    /** `$state`. */
    val stateFlow: StateFlow<AuthenticationState> = stateValue.asStateFlow()

    var state: AuthenticationState
        get() = stateValue.value
        private set(value) {
            val oldValue = stateValue.value
            if (value != AuthenticationState.SignedOut && value != AuthenticationState.Unconfigured) signInOverDeviceList = false
            stateValue.value = value
            if (oldValue.identity != value.identity) {
                generation = UUID.randomUUID()
                identityChanges.send()
            }
        }

    @Volatile
    override var generation: UUID = UUID.randomUUID()
        private set

    /** Sent once the state, and the generation, are the new identity's. */
    val identityChanges = PassthroughSignal()

    /**
     * True only while `identityChanges` announces the account saved on this device being reopened at launch, as
     * opposed to a sign-in or an account switch.
     */
    var reopeningSavedAccount = false
        private set

    /**
     * The sign-in shown over the parcels this phone follows on its own ([showSignIn]): until someone signs in they stay
     * the list, the widget's and its shortcut's, and a relaunch comes back to them rather than to the sign-in.
     */
    var signInOverDeviceList = false
        private set

    private val experienceKey = "sdt.native.experience.v1"
    private val emailLanguageKey = "sdt.native.email-language.v1"
    private var session: AuthSession? = null

    /** The refresh under way, which gives what it failed with (nil when it succeeded), and the generation it began in. */
    private var refreshTask: RefreshTask? = null

    private class RefreshTask(val task: Deferred<Exception?>, val generation: UUID)

    val user: AuthUser?
        get() = (state as? AuthenticationState.SignedIn)?.user

    val isAuthenticated: Boolean
        get() = state is AuthenticationState.SignedIn || state == AuthenticationState.Demo

    val isDemo: Boolean
        get() = state == AuthenticationState.Demo

    /** Nobody is signed in, and the app shows the parcels this phone follows without an account. */
    val isGuest: Boolean
        get() = state == AuthenticationState.Welcome

    override val signedIn: Boolean
        get() = user != null

    /**
     * The server refused the session saved here, and nobody has gone on from the sign-in screen since: it says why it
     * shows, also once the app opens again.
     */
    val signInExpired: Boolean
        get() = quietly { defaults.string(forKey = experienceKey) } == "expired"

    suspend fun bootstrap() {
        val stored = if (configuration.authenticationConfigured) loadSession() else null
        if (stored != null) {
            if (stored.user.isAnonymous == true) {
                clearLocalSession()
                return
            }
            session = stored
            rememberExperience("account")
            // Sent before the state shows the saved list: drawing it holds the main thread, and every request of the
            // account waits for the new token.
            val renewal = if (stored.secondsUntilExpiration(now()) < 60) sendRenewal(stored.refreshToken) else null
            reopeningSavedAccount = true
            try {
                state = AuthenticationState.SignedIn(stored.user)
            } finally {
                reopeningSavedAccount = false
            }
            if (renewal != null) {
                // A network outage does not invalidate the saved account or its offline parcels.
                // refreshSession clears credentials only for a definitive refresh rejection.
                tryQuietly { refreshSession(renewal) }
            }
            return
        }

        state = when (quietly { defaults.string(forKey = experienceKey) }) {
            "demo" -> AuthenticationState.Demo
            "account", "expired" -> if (configuration.authenticationConfigured) AuthenticationState.SignedOut else AuthenticationState.Unconfigured
            else -> AuthenticationState.Welcome
        }
    }

    fun enterDemo() {
        analytics("demo-start", null)
        rememberExperience("demo")
        state = AuthenticationState.Demo
    }

    /** The sign-in; [overDeviceList] from a guest's list, which it leaves in place ([signInOverDeviceList]). */
    fun showSignIn(overDeviceList: Boolean = false) {
        val over = overDeviceList && state == AuthenticationState.Welcome
        if (!over) rememberExperience("account")
        signInOverDeviceList = over
        state = if (configuration.authenticationConfigured) AuthenticationState.SignedOut else AuthenticationState.Unconfigured
    }

    fun showWelcome() {
        if (isDemo) analytics("demo-exit", null)
        quietly { defaults.removeObject(forKey = experienceKey) }
        state = AuthenticationState.Welcome
    }

    suspend fun sendCode(to: String, language: AppLanguage) {
        var analyticsSucceeded = false
        analytics("sign-in-code-send", DeliveryAnalytics.Outcome.Started)
        try {
            val body = buildJsonObject {
                put("email", to)
                put("create_user", true)
                putJsonObject("data") { put("locale", language.rawValue) }
            }
            authRequest(path = "otp", method = "POST", jsonObject = body, response = EmptyAuthResponse.serializer())
            analyticsSucceeded = true
        } finally {
            analytics("sign-in-code-send", if (analyticsSucceeded) DeliveryAnalytics.Outcome.Success else DeliveryAnalytics.Outcome.Error)
        }
    }

    suspend fun verifyCode(email: String, code: String) {
        var analyticsSucceeded = false
        analytics("sign-in-code-verify", DeliveryAnalytics.Outcome.Started)
        try {
            val generation = generation
            val result = authRequest(
                path = "verify",
                method = "POST",
                jsonObject = buildJsonObject {
                    put("email", email)
                    put("token", code)
                    put("type", "email")
                },
                response = AuthSession.serializer(),
            )
            checkGeneration(generation)
            accept(result)
            analytics("sign-in-complete", DeliveryAnalytics.Outcome.Success)
            analyticsSucceeded = true
        } finally {
            analytics("sign-in-code-verify", if (analyticsSucceeded) DeliveryAnalytics.Outcome.Success else DeliveryAnalytics.Outcome.Error)
        }
    }

    suspend fun signInWithGoogle() {
        analytics("sign-in-google", DeliveryAnalytics.Outcome.Started)
        countingTheEnd("sign-in-google") { signInWithOAuth(provider = "google", event = "sign-in-google") }
    }

    suspend fun signInWithOidc() {
        if (!configuration.authenticationConfigured || !configuration.oidcAuthEnabled) throw AuthenticationError.NotConfigured()
        analytics("sign-in-oidc", DeliveryAnalytics.Outcome.Started)
        countingTheEnd("sign-in-oidc") { signInWithOAuth(provider = configuration.oidcProvider, event = "sign-in-oidc") }
    }

    private suspend fun signInWithOAuth(provider: String, event: String) {
        val generation = generation
        val base = configuration.supabaseUrl ?: throw AuthenticationError.NotConfigured()
        val verifier = randomVerifier()
        val challenge = codeChallenge(verifier)
        val authorizationUrl = OAuthFlow.authorizationUrl(baseUrl = base, provider = provider, codeChallenge = challenge)
            ?: throw AuthenticationError.InvalidResponse()
        webSignIns?.let { quietly { it.save(JsonEncoder.deliveryTracker.encode(WebSignIn.serializer(), WebSignIn(event, verifier, now().epochSecond))) } }
        val callback = try {
            webAuthentication.authenticate(authorizationUrl, OAuthFlow.callbackScheme)
        } finally {
            webSignIns?.let { quietly { it.delete() } }
        }
        openSession(callback, verifier, generation)
    }

    /**
     * Ends the sign-in whose page sent the browser to [address] after the app's process had ended under it, and the call
     * that waited with it: a phone short of memory ends the app while the browser is in front. The code opens the session
     * with the verifier kept while the page was open, once, and counts as the call would have. An address with no sign-in
     * kept, or one kept past [WEB_SIGN_IN_SECONDS], ends nothing; one another app made up opens nothing, as its code isn't
     * the verifier's. Nothing waits for its error: the sign-in is on screen again, to try once more.
     */
    suspend fun finishSignIn(address: String) {
        val kept = webSignIns ?: return
        val pending = withContext(Dispatchers.IO) { quietly { kept.load() }.also { quietly { kept.delete() } } }?.let {
            quietly { decodeSwiftKeys(WebSignIn.serializer(), it) }
        } ?: return
        stateFlow.first { it != AuthenticationState.Loading }
        if (user != null || now().epochSecond - pending.startedAt !in 0..WEB_SIGN_IN_SECONDS) return
        tryQuietly { countingTheEnd(pending.event) { openSession(address, pending.verifier, generation) } }
    }

    /** The session for the code the sign-in page's way back [callback] carries, traded with the verifier it was asked with. */
    private suspend fun openSession(callback: String, verifier: String, generation: UUID) {
        if (OAuthFlow.declined(from = callback)) throw AuthenticationError.OauthCancelled()
        val code = OAuthFlow.authorizationCode(from = callback) ?: throw AuthenticationError.InvalidResponse()
        val result = authRequest(
            path = "token?grant_type=pkce",
            method = "POST",
            jsonObject = buildJsonObject {
                put("auth_code", code)
                put("code_verifier", verifier)
            },
            response = AuthSession.serializer(),
        )
        checkGeneration(generation)
        accept(result)
        analytics("sign-in-complete", DeliveryAnalytics.Outcome.Success)
    }

    suspend fun signInWithApple() {
        if (!configuration.authenticationConfigured || !configuration.appleAuthEnabled) throw AuthenticationError.NotConfigured()
        if (!appleSignIn.available) return signInWithAppleOnTheWeb()
        val generation = generation
        val nonce = randomVerifier()
        analytics("sign-in-apple", DeliveryAnalytics.Outcome.Started)
        try {
            val credential = appleSignIn.credential(nonce = AppleSignInNonce.digest(nonce))
            checkGeneration(generation)
            val result = appleSession(credential, nonce = nonce)
            checkGeneration(generation)
            accept(result)
            analytics("sign-in-apple", DeliveryAnalytics.Outcome.Success)
            analytics("sign-in-complete", DeliveryAnalytics.Outcome.Success)
        } catch (cancelled: AuthenticationError.OauthCancelled) {
            analytics("sign-in-apple", DeliveryAnalytics.Outcome.Cancelled)
            throw cancelled
        } catch (error: Exception) {
            analytics("sign-in-apple", DeliveryAnalytics.Outcome.Error)
            throw error
        }
    }

    /**
     * Sign in with Apple without Apple's sheet, Android's way: the auth service's web sign-in in a Custom Tab, as the
     * website signs in ([signInWithOAuth]). The auth service asks Apple as the website's Services ID, of the same team
     * as the iPhone app, so an Apple Account opens the same Peek account on Android, the iPhone and the web. A cancel
     * counts cancelled, as the sheet's.
     */
    private suspend fun signInWithAppleOnTheWeb() {
        analytics("sign-in-apple", DeliveryAnalytics.Outcome.Started)
        countingTheEnd("sign-in-apple") { signInWithOAuth(provider = "apple", event = "sign-in-apple") }
    }

    /**
     * Counts how a sign-in in the browser ended: success, cancelled when the reader closed it
     * ([AuthenticationError.OauthCancelled]), else error.
     */
    private suspend fun countingTheEnd(event: String, signIn: suspend () -> Unit) {
        try {
            signIn()
        } catch (cancelled: AuthenticationError.OauthCancelled) {
            analytics(event, DeliveryAnalytics.Outcome.Cancelled)
            throw cancelled
        } catch (error: Throwable) {
            analytics(event, DeliveryAnalytics.Outcome.Error)
            throw error
        }
        analytics(event, DeliveryAnalytics.Outcome.Success)
    }

    /**
     * Before an account that signs in with Apple is deleted, Apple asks for its tokens to be revoked. Signing in with
     * Apple again gives the server a code to revoke them with, and counts as the recent sign-in the deletion needs.
     * Returns nil for an account without Apple, and on a phone that cannot sign in with Apple
     * ([AppleSignInAuthorizing.available]), which deletes the account without the code, as the server allows.
     */
    suspend fun reauthenticateWithAppleBeforeDeletion(): String? {
        val current = user
        if (configuration.mode != AppConfiguration.Mode.Api || !configuration.appleAuthEnabled || !appleSignIn.available || current == null) return null
        if (current.identities == null) accessToken(forceRefresh = true)
        val subjects = user?.appleSubjects
        if (subjects == null || subjects.isEmpty() || user?.id != current.id) return null
        val generation = generation
        val nonce = randomVerifier()
        val credential = appleSignIn.credential(nonce = AppleSignInNonce.digest(nonce))
        checkGeneration(generation)
        // Signing in with another Apple Account would open, or create, a different Peek account.
        if (credential.user !in subjects) throw AuthenticationError.OtherAppleAccount()
        val result = appleSession(credential, nonce = nonce)
        checkGeneration(generation)
        if (result.user.id != current.id) throw AuthenticationError.OtherAppleAccount()
        accept(result)
        val code = credential.authorizationCode
        if (code == null || code.isEmpty()) throw AuthenticationError.InvalidResponse()
        return code
    }

    private suspend fun appleSession(credential: AppleSignInCredential, nonce: String): AuthSession {
        if (credential.identityToken.isEmpty()) throw AuthenticationError.InvalidResponse()
        return authRequest(
            path = "token?grant_type=id_token",
            method = "POST",
            jsonObject = buildJsonObject {
                put("provider", "apple")
                put("id_token", credential.identityToken)
                put("nonce", nonce)
            },
            response = AuthSession.serializer(),
        )
    }

    /** The sign-in email template reads the account language from user metadata. */
    suspend fun saveEmailLanguage(language: AppLanguage) {
        val userId = user?.id
        if (configuration.mode != AppConfiguration.Mode.Api || userId == null) return
        val key = "$emailLanguageKey.${userId.uuidString}"
        if (quietly { defaults.string(forKey = key) } == language.rawValue) return
        // A later launch or language change retries.
        tryQuietly {
            val token = accessToken()
            if (token == null || user?.id != userId) return
            authRequest(
                path = "user",
                method = "PUT",
                jsonObject = buildJsonObject { putJsonObject("data") { put("locale", language.rawValue) } },
                response = EmptyAuthResponse.serializer(),
                bearer = token,
            )
            quietly { defaults.set(language.rawValue, forKey = key) }
        }
    }

    /** On the store's thread, whichever thread asks. */
    override suspend fun accessToken(forceRefresh: Boolean): String? = withContext(storeContext) {
        if (configuration.mode != AppConfiguration.Mode.Api) return@withContext null
        val session = session
        if (user == null || session == null) return@withContext null
        val generation = generation
        if (forceRefresh || session.secondsUntilExpiration(now()) < 60) {
            refreshSession()
        }
        checkGeneration(generation)
        this@SessionStore.session?.accessToken
    }

    suspend fun signOut() {
        analytics("sign-out", null)
        val ending = session
        clearLocalSession()
        showWelcome()
        if (ending == null) return
        // The server ends a session only for an access token it still accepts.
        var token = ending.accessToken
        if (ending.secondsUntilExpiration(now()) < 60) {
            tryQuietly {
                token = authRequest(
                    path = "token?grant_type=refresh_token",
                    method = "POST",
                    jsonObject = buildJsonObject { put("refresh_token", ending.refreshToken) },
                    response = AuthSession.serializer(),
                ).accessToken
            }
        }
        tryQuietly {
            authRequest(
                path = "logout?scope=local",
                method = "POST",
                jsonObject = JsonObject(emptyMap()),
                response = EmptyAuthResponse.serializer(),
                bearer = token,
            )
        }
    }

    /** On the store's thread, whichever thread asks, and done before it returns: even for a caller cancelled meanwhile. */
    suspend fun forceSignOut() {
        withContext(storeContext + NonCancellable) { clearLocalSession() }
    }

    /**
     * The server refused the session: the sign-in screen that follows says so ([signInExpired]). Being offline, or the
     * server down, never ends it. On the store's thread and done before it returns, as [forceSignOut].
     */
    override suspend fun endRefusedSession() {
        withContext(storeContext + NonCancellable) { clearRefusedSession() }
    }

    /** Asks for a new token, for [refreshSession] to read the answer: on its way before this returns. */
    private fun sendRenewal(refreshToken: String): Deferred<Result<HttpResponse>> =
        scope.async(start = CoroutineStart.UNDISPATCHED) {
            runCatching {
                transport.data(httpRequest(renewalPath, "POST", buildJsonObject { put("refresh_token", refreshToken) }))
            }
        }

    /** `sent`: this session's renewal, when it is on its way already. */
    private suspend fun refreshSession(sent: Deferred<Result<HttpResponse>>? = null) {
        val generation = generation
        // A refresh begun before the account changed is not this account's to wait for.
        refreshTask?.takeIf { it.generation == generation }?.let { refresh ->
            refresh.task.await()?.let { throw it }
            return
        }
        val refreshToken = session?.refreshToken ?: throw AuthenticationError.MissingSession()
        val task = scope.async {
            try {
                val renewal = sent ?: sendRenewal(refreshToken)
                val refreshed = authAnswer(renewalPath, AuthSession.serializer()) {
                    try {
                        renewal.await().getOrThrow()
                    } catch (cancellation: CancellationException) {
                        renewal.cancel()
                        throw cancellation
                    }
                }
                checkGeneration(generation)
                if (refreshed.user.id != session?.user?.id) throw AuthenticationError.MissingSession()
                accept(refreshed)
                null
            } catch (cancellation: CancellationException) {
                throw cancellation
            } catch (error: Exception) {
                error
            }
        }
        refreshTask = RefreshTask(task, generation)
        try {
            // Swift's `task.value` waits for the refresh even once the caller is cancelled, so what it found is
            // always seen to here.
            withContext(NonCancellable) { task.await() }?.let { throw it }
        } catch (error: Exception) {
            if (this.generation == generation && error is AuthenticationError.MissingSession) {
                clearRefusedSession()
            }
            throw error
        } finally {
            if (refreshTask?.task === task) refreshTask = null
        }
    }

    private fun accept(next: AuthSession) {
        if (next.user.isAnonymous == true) throw AuthenticationError.MissingSession()
        // An expiry a Long can't hold would overflow: it stays at the end of the range instead, as Swift's does at Int's.
        val expiresAt = next.expiresAt ?: try {
            Math.addExact((now().timeIntervalSinceReferenceDate + SECONDS_FROM_1970_TO_2001).toLong(), next.expiresIn)
        } catch (_: ArithmeticException) {
            if (next.expiresIn < 0) Long.MIN_VALUE else Long.MAX_VALUE
        }
        val saved = next.copy(expiresAt = expiresAt)
        try {
            keychain.save(JsonEncoder.deliveryTracker.encode(AuthSession.serializer(), saved))
        } catch (error: Exception) {
            throw error as? AuthenticationError ?: AuthenticationError.SessionSaveFailed()
        }
        session = saved
        rememberExperience("account")
        state = AuthenticationState.SignedIn(next.user)
    }

    private fun clearRefusedSession() {
        rememberExperience("expired")
        clearLocalSession()
    }

    private fun clearLocalSession() {
        refreshTask?.task?.cancel()
        refreshTask = null
        session = null
        quietly { keychain.delete() }
        state = if (configuration.authenticationConfigured) AuthenticationState.SignedOut else AuthenticationState.Unconfigured
    }

    private fun rememberExperience(value: String) {
        quietly { defaults.set(value, forKey = experienceKey) }
    }

    /** As KeychainStore's `load`: a session that cannot be read or decoded reads as none. */
    private fun loadSession(): AuthSession? {
        val data = quietly { keychain.load() } ?: return null
        return try {
            decodeSwiftKeys(AuthSession.serializer(), data)
        } catch (_: Exception) {
            null
        }
    }

    private suspend fun <T> authRequest(
        path: String,
        method: String,
        jsonObject: JsonObject,
        response: DeserializationStrategy<T>,
        bearer: String? = null,
    ): T {
        val request = httpRequest(path, method, jsonObject, bearer)
        return authAnswer(path, response) { transport.data(request) }
    }

    private fun httpRequest(path: String, method: String, jsonObject: JsonObject, bearer: String? = null): HttpRequest {
        val base = configuration.supabaseUrl ?: throw AuthenticationError.NotConfigured()
        val url = base.resolving("auth/v1/$path") ?: throw AuthenticationError.InvalidResponse()
        val headers = linkedMapOf("Content-Type" to "application/json", "apikey" to configuration.supabasePublishableKey)
        // Without it Supabase Auth answers errors in its older shape, with the HTTP status as `code`.
        headers["X-Supabase-Api-Version"] = "2024-01-01"
        if (bearer != null) headers["Authorization"] = "Bearer $bearer"
        // JSONSerialization's bytes, the members in the order given where Swift's follow its dictionary's hash order.
        return HttpRequest(url, method, headers, JsonEncoder().encode(JsonObject.serializer(), jsonObject), timeout = 30.0)
    }

    private suspend fun <T> authAnswer(path: String, response: DeserializationStrategy<T>, send: suspend () -> HttpResponse): T {
        // A sign-in server that is down, or gives no answer, says nothing of the session: it stays, and is asked again.
        val http = try {
            send()
        } catch (error: Exception) {
            throw Maintenance.failure(error)
        }
        if (http.statusCode !in 200 until 300) {
            Maintenance.serverDown(http)?.let { throw it }
            val payload = try {
                decodeSwiftKeys(AuthErrorPayload.Reader, http.body)
            } catch (_: Exception) {
                null
            }
            val renewal = path == renewalPath
            if (renewal && invalidRefresh(http.statusCode, payload?.code ?: payload?.error)) throw AuthenticationError.MissingSession()
            // The words of a refused renewal would have a reader who typed nothing check their code; a limit's say to wait.
            if (!renewal || http.statusCode == 429) {
                (payload?.errorDescription ?: payload?.message ?: payload?.msg)?.let { throw AuthenticationError.Server(it) }
            }
            throw AuthenticationError.RequestFailed(http.statusCode)
        }
        if (response === EmptyAuthResponse.serializer() && http.body.isEmpty()) {
            @Suppress("UNCHECKED_CAST")
            return EmptyAuthResponse() as T
        }
        return decodeSwiftKeys(response, http.body)
    }

    private fun randomVerifier(): String {
        val bytes = try {
            random(48)
        } catch (_: Exception) {
            throw AuthenticationError.SecureRequestFailed()
        }
        return verifier(bytes)
    }

    internal companion object {
        private const val renewalPath = "token?grant_type=refresh_token"

        /**
         * Whether Supabase Auth refused the refresh token itself, by one of its codes. Without one, a 401 is the gateway's
         * in front of it, refusing the app's public key, and a 403 a firewall's page: neither says a word of the session.
         */
        private fun invalidRefresh(status: Int, code: String?): Boolean =
            status in listOf(400, 401, 403) && (code ?: "") in listOf(
                "invalid_grant", "refresh_token_not_found", "refresh_token_already_used",
                "session_not_found", "session_expired", "user_not_found", "user_banned",
            )

        /** The PKCE verifier, or the Apple nonce, that random bytes make. */
        fun verifier(bytes: ByteArray): String = bytes.base64UrlEncodedString()

        fun codeChallenge(verifier: String): String =
            MessageDigest.getInstance("SHA-256").digest(verifier.toByteArray(Charsets.UTF_8)).base64UrlEncodedString()

        private fun ByteArray.base64UrlEncodedString(): String = Base64.getUrlEncoder().withoutPadding().encodeToString(this)
    }
}

private fun secureRandomBytes(count: Int): ByteArray = ByteArray(count).also { SecureRandom().nextBytes(it) }

/**
 * Swift's `try?` (or an empty `catch`) on the caller's path. The caller's own cancellation goes on, as every catch on
 * its path lets it; any other CancellationException is the account changing under the call (`checkGeneration`, here
 * or in a refresh it shares), which ends here as the Swift ends it.
 */
private suspend inline fun tryQuietly(block: () -> Unit) {
    try {
        block()
    } catch (_: CancellationException) {
        currentCoroutineContext().ensureActive()
    } catch (_: Exception) {
    }
}

/** Swift's `try?` on a platform store, which never stops the caller. */
private inline fun <T> quietly(block: () -> T): T? = try {
    block()
} catch (_: Exception) {
    null
}

/** Read from any JSON document, as Swift's synthesized `init(from:)` of a type without properties never looks inside. */
@Serializable(with = EmptyAuthResponse.Serializer::class)
private class EmptyAuthResponse {
    object Serializer : KSerializer<EmptyAuthResponse> {
        // JsonElement's kind: decodeSwiftKeys hands the document over whole, as it would leave out a class's unknown keys.
        override val descriptor: SerialDescriptor = SerialDescriptor("EmptyAuthResponse", JsonElement.serializer().descriptor)

        override fun deserialize(decoder: Decoder): EmptyAuthResponse {
            (decoder as JsonDecoder).decodeJsonElement()
            return EmptyAuthResponse()
        }

        override fun serialize(encoder: Encoder, value: EmptyAuthResponse) {
            encoder.encodeSerializableValue(JsonObject.serializer(), JsonObject(emptyMap()))
        }
    }
}

/**
 * An error as the auth service answers it: `{"code":"…","message":"…"}` in the 2024-01-01 shape, which
 * `X-Supabase-Api-Version` asks for, and `{"code":400,"error_code":"…","msg":"…"}` in the older one. Each field is read
 * on its own, as Swift's `try?` reads it: a value that is not a string reads as none and leaves the others readable.
 */
private class AuthErrorPayload(
    /** The error code: `code` in the 2024-01-01 shape, `error_code` in the older one, whose `code` is the HTTP status. */
    val code: String?,
    val error: String?,
    val message: String?,
    val msg: String?,
    val errorDescription: String?,
) {
    /** Swift's `init(from:)`. The payload is only ever read. */
    object Reader : DeserializationStrategy<AuthErrorPayload> {
        // A class's kind, so that decodeSwiftKeys finds each key's property, and JsonElement's for each value, which it
        // then hands over as it is.
        override val descriptor: SerialDescriptor = buildClassSerialDescriptor("AuthErrorPayload") {
            for (key in listOf("code", "errorCode", "error", "message", "msg", "errorDescription")) {
                element(key, JsonElement.serializer().descriptor, isOptional = true)
            }
        }

        override fun deserialize(decoder: Decoder): AuthErrorPayload {
            val container = (decoder as JsonDecoder).decodeJsonElement() as? JsonObject
                ?: throw SerializationException("Expected an object.")

            // `try? container.decodeIfPresent(String.self, forKey: key)`, which also reads a string holding half a
            // surrogate pair as none.
            fun string(key: String): String? =
                (container[key] as? JsonPrimitive)?.takeIf { it.isString }?.content?.takeIf { it.wellFormed() == it }

            return AuthErrorPayload(
                code = string("errorCode") ?: string("code"),
                error = string("error"),
                message = string("message"),
                msg = string("msg"),
                errorDescription = string("errorDescription"),
            )
        }
    }
}
