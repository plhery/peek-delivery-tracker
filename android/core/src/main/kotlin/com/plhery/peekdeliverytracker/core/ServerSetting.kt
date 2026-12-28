package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.ApiJson
import com.plhery.peekdeliverytracker.core.api.InstanceResponse
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Job
import kotlinx.coroutines.currentCoroutineContext
import kotlinx.coroutines.delay
import kotlinx.coroutines.ensureActive
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch
import kotlinx.serialization.Serializable

/** Another server that runs Peek's code, with what it said it offers at `/api/public/instance`. */
@Serializable
data class ServerChoice(val origin: String, val instance: InstanceResponse)

/** What a server answered at `/api/public/instance`: what it offers, or why the app can't use it. */
sealed interface ServerAnswer {
    data class Offers(val instance: InstanceResponse) : ServerAnswer

    data class Refused(val failure: ServerSetting.Failure) : ServerAnswer
}

/**
 * Which server the app works with: the build's own, Peek's, or another one the reader chose (Settings › Account & data
 * › Advanced › Server). The choice is kept in the app's defaults with the server's last answer, and the stores made
 * after it work with that server.
 */
object ServerSetting {
    /** The oldest API the app accepts from another server; raised when the app relies on something older servers lack. */
    const val MINIMUM_API_VERSION = 1

    /** The chosen server, with its last answer. Nothing is kept for the build's own server. */
    const val CHOICE_KEY = "sdt.server.v1"

    /** Whether crashes on another server reach Peek's Sentry. It stays off until the reader turns it on. */
    const val CRASH_REPORTS_KEY = "sdt.server.crashReports"

    /** The last answer of the server a build is made for, kept when that server isn't Peek's ([ownConfiguration]). */
    const val OWN_ANSWER_KEY = "sdt.server.own.v1"

    /** Peek's own site, whose app asks about parcels and reminds guests of accounts as its pages do. */
    const val PEEK_HOST = "peektracker.com"

    enum class Failure(val messageKey: String) {
        Unreachable("server.unreachable"),
        NotPeek("server.notPeek"),
        TooOld("server.tooOld"),

        /** The server is on the reader's local network, which Android doesn't let the app reach until they allow it. */
        LocalNetwork("server.localNetwork"),
    }

    /**
     * The origin an address someone typed names, over HTTPS alone: `https://` when no scheme is given, and no path,
     * query, fragment or credentials.
     */
    fun origin(text: String): String? {
        var value = text.trimmingWhitespacesAndNewlines()
        if (value.isEmpty() || value.any { it.isWhitespace() }) return null
        if (!value.contains("://")) value = "https://$value"
        val typed = Url.parse(value) ?: return null
        if (typed.scheme?.lowercase() != "https" || typed.user != null || typed.password != null) return null
        val host = typed.host?.lowercase()?.ifEmpty { null } ?: return null
        val port = typed.port?.takeIf { it != 443L }
        val named = if (host.contains(':')) "[$host]" else host
        return "https://$named" + (port?.let { ":$it" } ?: "")
    }

    /**
     * What a server's answer to `/api/public/instance` means. A site that refuses the address, such as with a 404, is
     * there but not Peek; one that fails, is too busy or timed out may be Peek, down for now.
     */
    fun instance(body: ByteArray, status: Int): ServerAnswer {
        if (status !in 200..299) {
            return ServerAnswer.Refused(if (status in 400..499 && status != 408 && status != 429) Failure.NotPeek else Failure.Unreachable)
        }
        val instance = try {
            ApiJson.decodeFromString(InstanceResponse.serializer(), body.decodeToString())
        } catch (_: Exception) {
            return ServerAnswer.Refused(Failure.NotPeek)
        }
        return if (instance.apiVersion >= MINIMUM_API_VERSION) ServerAnswer.Offers(instance) else ServerAnswer.Refused(Failure.TooOld)
    }

    /**
     * Asks a server what it offers, with no cookie. One whose address Android holds back ([heldBack]) may still answer
     * at another, so it is asked too, but not for long: Android lets the request wait for nothing.
     */
    suspend fun ask(origin: String, transport: HttpTransport, heldBack: Boolean = false): ServerAnswer {
        val request = HttpRequest(
            origin.appendingPath("api/public/instance"), "GET", linkedMapOf("Accept" to "application/json"),
            timeout = if (heldBack) 4.0 else 15.0, handlesCookies = false,
        )
        val response = try {
            transport.data(request)
        } catch (error: CancellationException) {
            throw error
        } catch (_: Exception) {
            return ServerAnswer.Refused(if (heldBack) Failure.LocalNetwork else Failure.Unreachable)
        }
        return instance(response.body, response.statusCode)
    }

    /** Whether an origin is the build's own server, which needs no choice. */
    fun isBuiltIn(origin: String, builtIn: AppConfiguration): Boolean {
        val chosen = Url.parse(origin) ?: return false
        val own = Url.parse(builtIn.apiBaseUrl) ?: return false
        return chosen.host?.lowercase() == own.host?.lowercase() && chosen.port == own.port
    }

    /** What tells another server's data on this device from Peek's: `-host`, with `:port` when the origin names one. */
    fun storageSuffix(origin: String): String {
        val url = Url.parse(origin)
        return "-" + (url?.host?.lowercase().orEmpty()) + (url?.port?.let { ":$it" } ?: "")
    }

    /**
     * The app's configuration on the chosen server. Another server signs in with its own Supabase and the methods its
     * page offers, never with Apple: deleting an account revokes Apple's tokens with the key of the app's own team. Its
     * links are its own alone.
     */
    fun configuration(builtIn: AppConfiguration, choice: ServerChoice?): AppConfiguration {
        if (choice == null || isBuiltIn(choice.origin, builtIn)) return builtIn
        val auth = choice.instance.auth
        return AppConfiguration(
            mode = AppConfiguration.Mode.Api,
            apiBaseUrl = choice.origin,
            supabaseUrl = auth?.supabaseUrl?.let { UrlComponents.parse(it)?.url },
            supabasePublishableKey = auth?.publishableKey.orEmpty(),
            googleAuthEnabled = auth?.google ?: false,
            appleAuthEnabled = false,
            emailOtpEnabled = auth?.email ?: false,
            appGroupIdentifier = builtIn.appGroupIdentifier,
            oidcProvider = auth?.oidc?.provider.orEmpty(),
            oidcName = auth?.oidc?.name.orEmpty(),
            storageSuffix = storageSuffix(choice.origin),
            // A server that leaves them out, older than them, asks nothing and reminds no one.
            asksParcelFeedback = choice.instance.parcelFeedback ?: false,
            remindsOfAccount = choice.instance.accountReminders ?: false,
            // Only a server that says it has no model hides Peek AI's switches.
            offersPeekAi = choice.instance.peekAi ?: true,
        )
    }

    /** The server chosen on this device, unless it is the build's own or unreadable. */
    fun storedChoice(defaults: UserDefaults, builtIn: AppConfiguration): ServerChoice? {
        val data = defaults.data(CHOICE_KEY) ?: return null
        val choice = try {
            ApiJson.decodeFromString(ServerChoice.serializer(), data.decodeToString())
        } catch (_: Exception) {
            return null
        }
        return choice.takeUnless { isBuiltIn(it.origin, builtIn) }
    }

    /** Keeps a choice for the next launch; null, or the build's own server, removes it. */
    fun save(choice: ServerChoice?, defaults: UserDefaults, builtIn: AppConfiguration) {
        if (choice == null || isBuiltIn(choice.origin, builtIn)) {
            defaults.removeObject(CHOICE_KEY)
            return
        }
        defaults.set(ApiJson.encodeToString(ServerChoice.serializer(), choice).encodeToByteArray(), forKey = CHOICE_KEY)
    }

    /**
     * A server's answer at launch: a new answer replaces the kept one; an unreachable server keeps it. The flag says the
     * server now runs a version this app can't use.
     */
    fun refreshed(choice: ServerChoice, answer: ServerAnswer): Pair<ServerChoice, Boolean> = when (answer) {
        is ServerAnswer.Offers -> ServerChoice(choice.origin, answer.instance) to false
        is ServerAnswer.Refused -> choice to (answer.failure == Failure.TooOld)
    }

    /**
     * At launch on another server, asks it again what it offers and keeps the answer for the next launch, so the stores
     * of this one don't change under the reader. Returns whether the server is now too old for the app.
     */
    suspend fun recheck(transport: HttpTransport, defaults: UserDefaults, builtIn: AppConfiguration): Boolean {
        val choice = storedChoice(defaults, builtIn) ?: return false
        val (fresh, tooOld) = refreshed(choice, ask(choice.origin, transport))
        // A switch made while the server answered wins.
        if (fresh != choice && storedChoice(defaults, builtIn) == choice) save(fresh, defaults, builtIn)
        return tooOld
    }

    /** Whether the build is made for Peek's own server, as the stores' builds are, or for none (the demo). */
    fun isPeeks(builtIn: AppConfiguration): Boolean =
        builtIn.mode == AppConfiguration.Mode.Demo || Url.parse(builtIn.apiBaseUrl)?.host?.lowercase() == PEEK_HOST

    /**
     * The build's own server as the app works with it. A build made for another server, such as a self-hoster's, asks
     * about parcels and reminds guests of accounts as that server last said ([recheckOwn]), as the app does on a server
     * chosen in Settings, and does neither until it has answered; it shows Peek AI's switches until that server says it
     * has no model. Peek's own build keeps what it always did.
     */
    fun ownConfiguration(builtIn: AppConfiguration, defaults: UserDefaults): AppConfiguration {
        if (isPeeks(builtIn)) return builtIn
        val instance = ownAnswer(defaults, builtIn)
        return builtIn.copy(
            asksParcelFeedback = instance?.parcelFeedback ?: false,
            remindsOfAccount = instance?.accountReminders ?: false,
            offersPeekAi = instance?.peekAi ?: true,
        )
    }

    /** What the build's own server last answered, unless the answer came from the server of an earlier build. */
    private fun ownAnswer(defaults: UserDefaults, builtIn: AppConfiguration): InstanceResponse? {
        val data = defaults.data(OWN_ANSWER_KEY) ?: return null
        val kept = try {
            ApiJson.decodeFromString(ServerChoice.serializer(), data.decodeToString())
        } catch (_: Exception) {
            return null
        }
        return kept.instance.takeIf { isBuiltIn(kept.origin, builtIn) }
    }

    /**
     * At launch on a build made for another server than Peek's, asks that server what it offers and keeps the answer
     * for the next launch ([ownConfiguration]); an unreachable server keeps the last one. Peek's own build asks nothing.
     */
    suspend fun recheckOwn(transport: HttpTransport, defaults: UserDefaults, builtIn: AppConfiguration) {
        if (isPeeks(builtIn)) return
        val answer = ask(builtIn.apiBaseUrl, transport) as? ServerAnswer.Offers ?: return
        val kept = ServerChoice(builtIn.apiBaseUrl, answer.instance)
        defaults.set(ApiJson.encodeToString(ServerChoice.serializer(), kept).encodeToByteArray(), forKey = OWN_ANSWER_KEY)
    }

    /** Whether crashes reach Peek's Sentry: always on the build's own server, on another once the reader agreed. */
    fun reportsCrashes(configuration: AppConfiguration, builtIn: AppConfiguration, defaults: UserDefaults): Boolean =
        isBuiltIn(configuration.apiBaseUrl, builtIn) || defaults.bool(CRASH_REPORTS_KEY)

    /**
     * Whether the server sends this app's Firebase Cloud Messaging pushes, which only a server holding the app's own
     * Firebase project does; `project` is the build's (`SDT_FIREBASE_PROJECT_ID`), null without Firebase.
     */
    fun sendsAppNotifications(instance: InstanceResponse, project: String?): Boolean =
        project != null && instance.push.fcmProjectId == project
}

/**
 * What the address typed in Server's sheet answered (`ServerCheck` on iOS): nothing yet, a check under way, a server,
 * or why not. A check starts once typing pauses ([pauseMillis]), or at once on Go; a newer address cancels an older
 * check, whose answer is dropped.
 */
class ServerCheck(
    private val scope: CoroutineScope,
    private val pauseMillis: Long = 600,
    private val ask: suspend (String) -> ServerAnswer,
) {
    sealed interface Phase {
        data object Idle : Phase

        data class Checking(val origin: String) : Phase

        data class Found(val choice: ServerChoice) : Phase

        data class Refused(val origin: String, val failure: ServerSetting.Failure) : Phase
    }

    private val state = MutableStateFlow<Phase>(Phase.Idle)
    val phase: StateFlow<Phase> = state

    /** The origin the address names, null while it names none. */
    var origin: String? = null
        private set

    private var job: Job? = null

    /** Another address: forgets the last answer and checks the new one once typing pauses. */
    fun edit(text: String) {
        val next = ServerSetting.origin(text)
        if (next == origin && (state.value != Phase.Idle || job?.isActive == true)) return
        origin = next
        job?.cancel()
        job = null
        state.value = Phase.Idle
        if (next == null) return
        job = scope.launch {
            delay(pauseMillis)
            run(next)
        }
    }

    /** Go: checks the address now, unless it is being checked or has answered. */
    fun submit() {
        val asked = origin ?: return
        when (val now = state.value) {
            is Phase.Checking -> if (now.origin == asked) return
            is Phase.Found -> if (now.choice.origin == asked) return
            else -> Unit
        }
        job?.cancel()
        job = scope.launch { run(asked) }
    }

    /** Try again: the same address, now. */
    fun retry() {
        if (state.value is Phase.Refused) state.value = Phase.Idle
        submit()
    }

    private suspend fun run(asked: String) {
        if (asked != origin) return
        state.value = Phase.Checking(asked)
        val answer = ask(asked)
        currentCoroutineContext().ensureActive()
        if (asked != origin) return
        state.value = when (answer) {
            is ServerAnswer.Offers -> Phase.Found(ServerChoice(asked, answer.instance))
            is ServerAnswer.Refused -> Phase.Refused(asked, answer.failure)
        }
    }
}
