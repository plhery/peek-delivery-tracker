package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.InstallSighting
import java.time.Instant
import java.util.IllformedLocaleException
import java.util.Locale
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.launch
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive

// Analytics.swift. The iPhone's AnalyticsLifecycleObserver is a SwiftUI view; its logic is the class of that name
// here, which the app's root calls as its state changes.

/** Why adding a number failed, as one fixed word (docs/ANALYTICS.md): never the service's message, which can hold more. */
enum class AddFailure(val word: String) {
    /** A parcel here has the number already. */
    Duplicate("duplicate"),

    /** Too many requests, the day's lookups or allowance used up, or as many parcels as an account holds. */
    Limit("limit"),

    /** The service takes no such number, link or postcode. */
    Refused("refused"),

    /** The device's or the browser's check didn't pass. */
    Check("check"),
    SignedOut("signed-out"),

    /** No answer came: the device is offline, or the line or the server is down. */
    Offline("offline"),

    /** The service answered that it failed, or something in front of it did. */
    Server("server"),
    Other("other"),
    ;

    companion object {
        /** The actions that carry it: a number added to an account, one looked up without an account, and an order's. */
        val events = setOf("parcel-add", "parcel-lookup", "order-number")

        fun of(error: Throwable): AddFailure = when (error) {
            is DeviceLookupsSpent, is DeliveryApiError.RateLimited, is DeliveryApiError.AllowanceUsed -> Limit
            is NativeVerificationFailed -> Check
            is DeliveryApiError.DuplicateTracking -> Duplicate
            is DeliveryApiError.AuthenticationExpired -> SignedOut
            is DeliveryApiError.InvalidResponse -> Server
            // A 409 that names no parcel is an account with as many as it holds.
            is DeliveryApiError.Service -> if (error.status == 409) Limit else ofStatus(error.status ?: 400)
            is DeliveryApiError.ServiceFailed -> ofStatus(error.status)
            else -> if (error.isUnanswered) Offline else if (error is ServerDown) Server else Other
        }

        private fun ofStatus(status: Int) = if (status >= 500) Server else Refused
    }
}

/** One catalog shared with the web app; only these names can leave the device. */
@Serializable
data class AnalyticsCatalog(
    val screens: List<String>,
    val actions: List<String>,
    val operations: List<Operation>,
    val friendActions: Map<String, String>,
) {
    @Serializable
    data class Operation(val method: String, val path: String, val event: String)

    fun event(path: String, method: String, body: ByteArray?): String? {
        val path = path.characters().takeWhile { it != "?" && it != "#" }.joinToString("")
        if (path == "/api/friends" && method == "POST") {
            val action = body?.let(JsonSerialization::stringsOfObject)?.get("action") ?: return null
            return friendActions[action]
        }
        // A note saved or deleted, or a shop and items a read of a shop wrote, counts as such where it happens, never as a rename.
        if (method == "PATCH" && packagePath.matches(path) && noteAlone(body)) return null
        // An order a guest kept on this phone, brought into the account on signing in, was counted as it was kept.
        if (method == "POST" && path == "/api/orders" && fromDevice(body)) return null
        // The phone's time zone, which the app tells the account by itself, is no choice made in Settings.
        if (method == "PATCH" && path == "/api/push/preferences" && timeZoneAlone(body)) return null
        // The operations hold only ASCII literals and `[^/]`, searched as a Swift string is, over its Characters.
        return operations.firstOrNull { it.method == method && CatalogExpressions.nativeMatches(path, it.path) }?.event
    }

    companion object {
        private val packagePath = Regex("^/api/packages/[^/]+$")

        /** A parcel's change that holds its note or its shop, or removes what its emails said, and not its name. */
        private fun noteAlone(body: ByteArray?): Boolean = try {
            val value = body?.let { Json.parseToJsonElement(it.decodeToString()) } as? kotlinx.serialization.json.JsonObject
            value != null && ("note" in value || "remove_email_note" in value || "shop" in value) && "label" !in value
        } catch (_: Exception) {
            false
        }

        /** An order's keeping that brings one kept on this phone into the account (`from_device: true`). */
        private fun fromDevice(body: ByteArray?): Boolean = try {
            val value = body?.let { Json.parseToJsonElement(it.decodeToString()) } as? kotlinx.serialization.json.JsonObject
            (value?.get("from_device") as? kotlinx.serialization.json.JsonPrimitive)?.content == "true"
        } catch (_: Exception) {
            false
        }

        /** A save of the account's preferences that holds nothing but the phone's time zone. */
        private fun timeZoneAlone(body: ByteArray?): Boolean = try {
            val value = body?.let { Json.parseToJsonElement(it.decodeToString()) } as? kotlinx.serialization.json.JsonObject
            value?.keys == setOf("timezone")
        } catch (_: Exception) {
            false
        }

        val bundled: AnalyticsCatalog? by lazy {
            runCatching {
                Json { ignoreUnknownKeys = true }.decodeFromString(serializer(), SharedResources.text("Analytics.json"))
            }.getOrNull()
        }
    }
}

/**
 * The app's one DeliveryAnalytics (`DeliveryAnalytics.shared`). Call it on the main thread, as the iPhone's main actor
 * does, and give it a `scope` on that thread (`Dispatchers.Main`, not `.immediate`: a Swift `Task` runs after the code
 * that made it), where it sends.
 *
 * What the app gives it:
 * - `transport`: its own, as URLSession's `.ephemeral` is: no cache, cookies in memory only, none shared with the API
 *   client's. A request times out after 5 s (`HttpRequest.timeout`).
 * - `defaults`: the app's preferences, where the switch is saved under `PREFERENCE_KEY` and the counting id under
 *   `InstallCounting.STORAGE_KEY`. Only this class writes them.
 * - `platform`: the device it runs on (see `Platform`), read as each event goes, as the iPhone reads `Platform.current`
 *   for each payload: a foldable opened into a tablet or a Chromebook taken out of tablet mode counts as what it is
 *   then. `version`: the app's version name, as `AppConfiguration.version`, and `build` its version code, as
 *   `AppConfiguration.build`: each event carries both ([versionLabel]). `store`: the store the build is for ([Store]),
 *   sent with each event.
 * - `preferredLanguages`: the device's languages as BCP 47 tags, its first one first
 *   (`Resources.getSystem().configuration.locales`), as `Locale.preferredLanguages`; not the app's own language. The
 *   first is sent as the iPhone's would be (`languageTag`).
 * - `collects`: false on an emulator, which stays out of the counts as the iPhone's simulator and the Mac's Debug build do.
 * - `deviceParcels`: how many parcels this device follows without an account, which the counting id's sighting carries
 *   ([InstallCounting]), read as it goes.
 */
class DeliveryAnalytics(
    private val app: AppConfiguration,
    private val transport: HttpTransport,
    private val defaults: UserDefaults,
    private val scope: CoroutineScope,
    private val platform: () -> Platform,
    private val version: String,
    private val store: Store,
    private val preferredLanguages: () -> List<String>,
    private val collects: Boolean = true,
    private val catalog: AnalyticsCatalog? = AnalyticsCatalog.bundled,
    private val deviceParcels: () -> Int = { 0 },
    private val now: () -> Instant = AppClock::now,
    private val build: String = "",
) {
    /**
     * An install whose reader once turned statistics off keeps them off (`object(forKey:) as? Bool ?? true`). No screen
     * sets it.
     */
    val enabled: Boolean
        get() = defaults.bool(forKey = PREFERENCE_KEY) || !defaults.hasObject(forKey = PREFERENCE_KEY)

    /**
     * What `/api/analytics/config` answers: Umami's collector and the app's property in it. Public ids, no keys. Android
     * reads its own property, `androidWebsite`, where the iPhone reads `iosWebsite`. From a server without one the
     * decoding fails, as the iPhone's does without its own: nothing is sent, and `start` asks again next time.
     */
    data class Configuration(
        /** A URL's string, as `URL(string:)` reads it. */
        val endpoint: String,
        val hostname: String,
        val androidWebsite: String,
    ) {
        /** `valid(for:)`: collected over HTTPS only, with no credentials or query, for the server the app talks to. */
        fun valid(origin: String): Boolean {
            val endpoint = Url.parse(endpoint) ?: return false
            val origin = Url.parse(origin) ?: return false
            return endpoint.scheme == "https" && endpoint.host != null && endpoint.user == null && endpoint.password == null &&
                endpoint.path == "/api/send" && endpoint.query == null && endpoint.fragment == null &&
                origin.scheme == "https" && hostname.equalsCanonically(origin.host) && uuid(androidWebsite) != null
        }

        companion object {
            /**
             * `JSONDecoder().decode(Configuration?.self, from:)`: nil for JSON's null. Throws a `DecodingError` when the
             * body is no such object or its endpoint no URL. Read as Foundation reads JSON, where `decodeJson` is
             * kotlinx's: a key given twice keeps its first value, a comma may end the object, and a bare word is no value.
             * One difference stays: JSONDecoder checks a value it does not read for its shape alone, where this refuses
             * a body with a malformed number or string anywhere (`01`, `1e400`, a raw tab, a lone surrogate escape).
             */
            fun decode(data: ByteArray): Configuration? {
                if (jsonText(data)?.trim { it == ' ' || it == '\t' || it == '\n' || it == '\r' } == "null") return null
                val fields = JsonSerialization.stringsOfObject(data) ?: throw DecodingError()
                val endpoint = fields["endpoint"] ?: throw DecodingError()
                if (Url.parse(endpoint) == null) throw DecodingError()
                return Configuration(endpoint, fields["hostname"] ?: throw DecodingError(), fields["androidWebsite"] ?: throw DecodingError())
            }
        }
    }

    /** How an action went, as the catalog's events say it. [Cancelled]: a sign-in the reader closed, no error. */
    enum class Outcome(val rawValue: String) {
        Success("success"),
        Error("error"),
        Started("started"),
        Accepted("accepted"),
        Cancelled("cancelled"),
    }

    enum class Mode(val rawValue: String) {
        Anonymous("anonymous"),
        Demo("demo"),
        Account("account"),
    }

    /**
     * The device the app runs on, the iPhone's iphone, ipad and mac. The app reads it: a Chromebook first
     * (`PackageManager.hasSystemFeature("org.chromium.arc")`), then a tablet by its smallest width
     * (`Configuration.smallestScreenWidthDp >= 600`), else a phone. `os` is Umami's own name for the system.
     */
    enum class Platform(val rawValue: String, val device: String, val os: String) {
        Android("android", "mobile", "Android OS"),
        AndroidTablet("android-tablet", "tablet", "Android OS"),
        Chromebook("chromebook", "desktop", "Chrome OS"),
    }

    /**
     * The store the build is for, its `store` flavor: Google Play's, or F-Droid's, which Peek's own F-Droid repository
     * and GitHub's releases carry too. The iPhone, iPad and Mac send `appstore`.
     */
    enum class Store(val rawValue: String) {
        Play("play"),
        Fdroid("fdroid"),
    }

    data class Event(
        val screen: String,
        val name: String?,
        val outcome: Outcome?,
        val mode: Mode,
        /** Where it happened, in one fixed word: the kind of notification opened ([PushKind]). */
        val spot: String? = null,
        /** Why it failed, in one fixed word, such as a file that did not join a note ([NoteFileProblem]). */
        val reason: String? = null,
    )

    private var configuration: Configuration? = null
    private var starting = false
    private var disabled = false
    private var started = false
    private var sending = false
    private var counting = false

    /** Where the counting id goes: the server the configuration came from. */
    private var seenUrl: String? = null
    private var cache: String? = null
    private val queue = ArrayDeque<Event>()
    var screen: String = "welcome"
        private set
    private var mode = Mode.Anonymous
    private var lastView = ""

    suspend fun start(configuration: AppConfiguration = app) {
        if (!enabled || starting || started) return
        if (!collects) {
            disabled = true
            queue.clear()
            return
        }
        if (configuration.mode != AppConfiguration.Mode.Api) {
            disabled = true
            queue.clear()
            return
        }
        starting = true
        try {
            val request = HttpRequest(configuration.apiBaseUrl.appendingPath("api/analytics/config"), timeout = 5.0)
            val response = transport.data(request)
            val value = if (response.statusCode == 200) Configuration.decode(response.body) else null
            if (value == null || !value.valid(configuration.apiBaseUrl)) {
                disabled = true
                queue.clear()
                return
            }
            this.configuration = value
            seenUrl = configuration.apiBaseUrl.appendingPath("api/public/seen")
            disabled = false
            started = true
            action("app-open")
            flush()
        } catch (error: Exception) {
            queue.clear() // Try configuration again on next foreground.
            if (error is CancellationException) throw error
        } finally {
            starting = false
        }
    }

    fun view(next: String, mode: Mode? = null) {
        if (catalog?.screens?.any { it.equalsCanonically(next) } != true) return
        screen = next
        if (mode != null) this.mode = mode
        val key = "${this.mode.rawValue}:$next"
        if (key.equalsCanonically(lastView)) return
        lastView = key
        enqueue(Event(screen, null, null, this.mode))
    }

    fun action(name: String, outcome: Outcome? = null, spot: String? = null, reason: String? = null) {
        if (catalog?.actions?.any { it.equalsCanonically(name) } != true) return
        enqueue(Event(screen, name, outcome, mode, spot, reason))
    }

    private fun enqueue(event: Event) {
        if (!enabled || disabled || queue.size >= 30) return
        queue.addLast(event)
        flush()
    }

    private fun flush() {
        if (sending || configuration == null) return
        sending = true
        scope.launch {
            try {
                while (enabled && queue.isNotEmpty()) {
                    val configuration = configuration ?: break
                    val event = queue.removeFirst()
                    // A view knows whether the reader is signed in; the app open queued before it may not.
                    if (event.name == null && event.mode != Mode.Demo) count(signedIn = event.mode == Mode.Account)
                    try {
                        val platform = platform()
                        val body = JsonObject(mapOf("type" to JsonPrimitive("event"), "payload" to payload(event, configuration, platform)))
                        val request = HttpRequest(
                            url = Url.parse(configuration.endpoint)?.absoluteString ?: configuration.endpoint,
                            method = "POST",
                            headers = mapOf("Content-Type" to "application/json", "User-Agent" to userAgent(platform, version)),
                            body = JsonEncoder().encode(JsonElement.serializer(), body),
                            timeout = 5.0,
                        ).setting("x-umami-cache", cache)
                        val response = transport.data(request)
                        if (response.statusCode == 200) {
                            JsonSerialization.stringsOfObject(response.body)?.let { cache = it["cache"] }
                        }
                    } catch (error: Exception) {
                        // Drop failures; never block delivery actions or persist analytics.
                        if (error is CancellationException) throw error
                    }
                }
            } finally {
                sending = false
            }
        }
    }

    /**
     * Counts this install as seen today ([InstallCounting]), on its own request beside the events: once a day, and again
     * once the reader signs in. A request that fails leaves the day uncounted, for the next view.
     */
    private fun count(signedIn: Boolean) {
        val url = seenUrl ?: return
        if (counting) return
        val plan = InstallCounting.plan(InstallCounting.read(defaults, app.storageSuffix), now(), signedIn) ?: return
        counting = true
        // Kept before it goes, so that the next try counts the same install.
        InstallCounting.keep(plan.id, defaults, app.storageSuffix)
        val sighting = InstallCounting.sighting(plan.id, signedIn, deviceParcels())
        scope.launch {
            try {
                val request = HttpRequest(
                    url = url,
                    method = "POST",
                    headers = mapOf("Content-Type" to "application/json"),
                    body = JsonEncoder().encode(InstallSighting.serializer(), sighting),
                    timeout = 5.0,
                    handlesCookies = false,
                )
                if (transport.data(request).statusCode == 204) InstallCounting.keep(plan.counted, defaults, app.storageSuffix)
            } catch (error: Exception) {
                // Counting never affects the app.
                if (error is CancellationException) throw error
            } finally {
                counting = false
            }
        }
    }

    private fun payload(event: Event, configuration: Configuration, platform: Platform): JsonObject =
        payload(event, configuration, platform, preferredLanguages().firstOrNull()?.let(::languageTag) ?: "en", store, versionLabel(version, build))

    companion object {
        const val PREFERENCE_KEY = "sdt.analytics.enabled"

        /**
         * The app's version and build as each event carries them, as the iPhone's do: "1.42 (310)", the version alone
         * without a build, none without a version.
         */
        fun versionLabel(version: String, build: String): String? = when {
            version.isBlank() -> null
            build.isBlank() -> version
            else -> "$version ($build)"
        }

        /** No account IDs, device IDs, tokens, query strings, referrers or user-entered text. */
        fun payload(event: Event, configuration: Configuration, platform: Platform, language: String, store: Store, version: String? = null): JsonObject {
            val properties = linkedMapOf<String, JsonElement>(
                "platform" to JsonPrimitive(platform.rawValue), "store" to JsonPrimitive(store.rawValue), "mode" to JsonPrimitive(event.mode.rawValue),
            )
            version?.let { properties["version"] = JsonPrimitive(it) }
            event.outcome?.let { properties["outcome"] = JsonPrimitive(it.rawValue) }
            event.spot?.let { properties["spot"] = JsonPrimitive(it) }
            event.reason?.let { properties["reason"] = JsonPrimitive(it) }
            val result = linkedMapOf<String, JsonElement>(
                "website" to JsonPrimitive(configuration.androidWebsite), "hostname" to JsonPrimitive(configuration.hostname),
                "url" to JsonPrimitive("/${event.screen}"), "title" to JsonPrimitive(event.screen),
                "language" to JsonPrimitive(language),
                "browser" to JsonPrimitive("Delivery Android"), "os" to JsonPrimitive(platform.os),
                "device" to JsonPrimitive(platform.device), "data" to JsonObject(properties),
            )
            event.name?.let { result["name"] = JsonPrimitive(it) }
            return JsonObject(result)
        }

        /**
         * A device language as the iPhone's `Locale.preferredLanguages` gives it: its language, script and region alone
         * ("en-GB", "zh-Hant-TW", "sr-Latn-RS", "es-419"). Android 14's regional preferences add extensions to the
         * system's first language ("en-GB-u-fw-mon-mu-celsius"), which an iPhone's languages never carry, nor a variant
         * or private use.
         */
        fun languageTag(tag: String): String {
            val locale = Locale.forLanguageTag(tag)
            return try {
                Locale.Builder().setLanguage(locale.language).setScript(locale.script).setRegion(locale.country).build().toLanguageTag()
            } catch (_: IllformedLocaleException) {
                tag
            }
        }

        /**
         * Umami filters bare app user agents as bots. Keep the app suffix on a standard Chrome agent, in the reduced
         * form Chrome sends itself (Android 10 and model K whatever the phone); explicit payload fields identify native.
         */
        fun userAgent(platform: Platform, version: String): String = when (platform) {
            Platform.Android -> "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36"
            Platform.AndroidTablet -> "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36"
            Platform.Chromebook -> "Mozilla/5.0 (X11; CrOS x86_64 14541.0.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36"
        } + " DeliveryTracker/$version"
    }
}

/**
 * AnalyticsLifecycleObserver: keep telemetry observation separate from the app's lifecycle. The app's root calls it as
 * the iPhone's invisible view observes the stores; `scope` is the analytics' own.
 */
class AnalyticsLifecycleObserver(private val analytics: DeliveryAnalytics, private val scope: CoroutineScope) {
    /** The screen a parcel link's sheet covers, to return to when it closes. */
    private var beneathLink: String? = null
    private var shown: String? = null
    private var linkOpen: Boolean? = null

    /** `.task`: once, as the root first shows. */
    fun appeared() {
        scope.launch { analytics.start() }
    }

    /**
     * The two `onChange(…, initial: true)`, in their order: call it as the root first shows and whenever `screen`, `mode`
     * or whether a parcel link is open (`links.route != nil`) changes. Each part acts only on a change of its own.
     */
    fun update(screen: String, mode: DeliveryAnalytics.Mode, linkOpen: Boolean) {
        val key = screen + mode.rawValue
        if (key != shown) {
            shown = key
            if (beneathLink == null) {
                analytics.view(screen, mode)
            } else {
                beneathLink = screen
                analytics.view("parcel-link", mode)
            }
        }
        // A parcel link is one screen, whatever its address, over the screen it was opened on.
        if (linkOpen != this.linkOpen) {
            this.linkOpen = linkOpen
            val beneath = beneathLink
            if (linkOpen) {
                beneathLink = analytics.screen
                analytics.view("parcel-link", mode)
            } else if (beneath != null) {
                beneathLink = null
                analytics.view(beneath, mode)
            }
        }
    }

    /** The app came to the foreground (`scenePhase` became `.active`). */
    fun foreground() {
        analytics.action("app-foreground")
        scope.launch { analytics.start() }
    }

    fun languageChanged() = analytics.action("language-change")

    /** `.onOpenURL`: a link opened the app. */
    fun urlOpened() = analytics.action("deep-link-open")

    /** `.onOpenURL` for a widget's link: `widget-open` by its spot, in place of `deep-link-open` ([WidgetCounting]). */
    fun widgetOpened(spot: String) = analytics.action("widget-open", spot = spot)

    /**
     * `WidgetCounting.count()`, at each open: a `widget-show` for each day in `shownDays`, fourteen at most, then the
     * widgets `placed` now against those at the last count, saved in `defaults` ([WidgetCounting.changes]).
     */
    fun widgetsCounted(placed: Int, shownDays: List<String>, defaults: UserDefaults) {
        repeat(minOf(shownDays.size, 14)) { analytics.action("widget-show") }
        val before = defaults.string(forKey = WidgetCounting.PLACED_KEY)?.toIntOrNull()
        defaults.set(placed.toString(), forKey = WidgetCounting.PLACED_KEY)
        WidgetCounting.changes(placed, before).forEach { analytics.action(it) }
    }

    companion object {
        fun mode(isDemo: Boolean, signedIn: Boolean): DeliveryAnalytics.Mode = when {
            isDemo -> DeliveryAnalytics.Mode.Demo
            signedIn -> DeliveryAnalytics.Mode.Account
            else -> DeliveryAnalytics.Mode.Anonymous
        }

        fun screen(invitationPresenting: Boolean, state: AuthenticationState, hasParcels: Boolean): String {
            if (invitationPresenting) return "invitation"
            return when (state) {
                AuthenticationState.Loading -> "welcome"
                // Nobody is signed in: the first screen, then the deliveries this phone follows itself.
                AuthenticationState.Welcome -> if (hasParcels) "deliveries" else "front-door"
                AuthenticationState.SignedOut, AuthenticationState.Unconfigured -> "sign-in"
                AuthenticationState.Demo, is AuthenticationState.SignedIn -> "deliveries"
            }
        }
    }
}

/**
 * The home screen widget's use, as the iPhone's `WidgetCounting` and the web's Windows widget count it
 * (docs/ANALYTICS.md). A tap on the widget opens a link it marks ([DeliveryWidgetList.marker]), counted as `widget-open`,
 * `spot` `parcel` for a parcel's or `home` for the rest, in place of `deep-link-open`. At each open the app counts the
 * widgets placed and removed since the last (`widget-place`, `widget-remove`) and a `widget-show` for each day a placed
 * widget drew its parcels since then ([DeliveryWidgetSharedStore.noteShown]).
 */
object WidgetCounting {
    /** The widgets placed at the last count, in the app's own defaults. */
    const val PLACED_KEY = "sdt.analytics.widgetsPlaced.v1"

    /** The spot a widget's link counts under, null for a link that isn't a widget's. */
    fun spot(url: String): String? {
        val link = Url.parse(url) ?: return null
        if (link.query?.split('&')?.contains(DeliveryWidgetList.marker) != true) return null
        return if (NativeRoute(url) is NativeRoute.Parcel) "parcel" else "home"
    }

    /**
     * One `widget-place` or `widget-remove` for each widget placed or removed since the last count, five at most; none
     * at the first count, which only learns how many there are.
     */
    fun changes(placed: Int, before: Int?): List<String> {
        if (before == null || placed == before) return emptyList()
        return List(minOf(kotlin.math.abs(placed - before), 5)) { if (placed > before) "widget-place" else "widget-remove" }
    }
}
