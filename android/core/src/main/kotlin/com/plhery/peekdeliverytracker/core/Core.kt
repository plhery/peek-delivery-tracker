package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.ApiJson
import com.plhery.peekdeliverytracker.core.api.CarrierId
import com.plhery.peekdeliverytracker.core.api.Parcel
import com.plhery.peekdeliverytracker.core.api.PlannedTrackingEvent
import com.plhery.peekdeliverytracker.core.api.ScanTemplate
import com.plhery.peekdeliverytracker.core.api.TrackingEvent
import com.plhery.peekdeliverytracker.core.api.TrackingStage
import com.plhery.peekdeliverytracker.core.api.UuidSerializer
import java.io.IOException
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId
import java.time.ZoneOffset
import java.time.format.DateTimeFormatter
import java.util.Locale
import java.util.UUID
import java.util.concurrent.ConcurrentHashMap
import java.util.regex.Pattern
import kotlin.math.abs
import kotlin.math.floor
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.serialization.DeserializationStrategy
import kotlinx.serialization.Serializable
import kotlinx.serialization.SerializationException
import kotlinx.serialization.SerializationStrategy
import kotlinx.serialization.builtins.MapSerializer
import kotlinx.serialization.builtins.serializer
import kotlinx.serialization.descriptors.PrimitiveKind
import kotlinx.serialization.descriptors.SerialDescriptor
import kotlinx.serialization.descriptors.StructureKind
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonNull
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive

// Core.swift without what is the platform's: DeviceIdiom, Clipboard and Haptics are the app's. The JSONDecoder settings
// are ApiJson; `JsonEncoder` writes the bytes Swift's JSONEncoder does.

data class AppConfiguration(
    val mode: Mode,
    val apiBaseUrl: String,
    val supabaseUrl: String?,
    val supabasePublishableKey: String,
    val googleAuthEnabled: Boolean,
    val appleAuthEnabled: Boolean,
    val emailOtpEnabled: Boolean,
    val appGroupIdentifier: String,
    /** Hosts the site answered on before. Their links still open here; nothing is sent to them. */
    val linkHosts: List<String> = emptyList(),
    val oidcProvider: String = "",
    val oidcName: String = "",
    /**
     * Ends the names of what the app keeps for one server, so another server's parcels, ids and caches stay apart
     * ([ServerSetting.storageSuffix]): empty on the build's own server, where nothing moves.
     */
    val storageSuffix: String = "",
    /** Whether a parcel's page asks if it got the parcel right: on Peek's own server, and on another that says it keeps the answers. */
    val asksParcelFeedback: Boolean = true,
    /**
     * Whether a guest's invitation to an account holds for its first visits and comes back a month after it is closed: on
     * Peek's own server, and on another that says so. Elsewhere it closes at once, for good.
     */
    val remindsOfAccount: Boolean = true,
    /**
     * Whether Peek AI's switches show, in Settings and in its sheet: on Peek's own server, and on another unless it says
     * it has no model (`peekAi`), as a self-hosted server does; one older than the answer keeps them.
     */
    val offersPeekAi: Boolean = true,
) {
    enum class Mode { Demo, Api }

    val authenticationConfigured: Boolean
        get() = supabaseUrl != null && supabasePublishableKey.isNotEmpty() && oidcConfigurationValid

    val oidcConfigurationValid: Boolean
        get() {
            if (oidcProvider.isEmpty() && oidcName.isEmpty()) return true
            return OAuthFlow.validCustomProvider(oidcProvider) && oidcName.trimmingWhitespacesAndNewlines().isNotEmpty()
        }

    val oidcAuthEnabled: Boolean get() = oidcConfigurationValid && oidcProvider.isNotEmpty()

    val privacyUrl: String get() = apiBaseUrl.appendingPath("privacy.html")

    /** The site's landing at its own address, which shows it to someone signed in there too. */
    val homePageUrl: String get() = apiBaseUrl.appendingPath("home")

    companion object {
        /** Where Peek's code is published. */
        const val sourceUrl = "https://github.com/plhery/peek-delivery-tracker"

        /**
         * Swift's `current`: the configuration from the build's settings, under the iPhone app's Info.plist keys
         * (`SDTUseAPI`, `SDTAPIBaseURL`…), which the app supplies. A setting the build left unset (`$(…)`) is empty.
         */
        fun from(setting: (String) -> String?): AppConfiguration {
            fun value(key: String): String {
                val trimmed = setting(key)?.trimmingWhitespacesAndNewlines() ?: return ""
                return if (trimmed.contains("$(")) "" else trimmed
            }
            // `URL(string:)`: nothing for an empty value, invalid characters encoded.
            fun url(key: String): String? = value(key).nonEmpty?.let { UrlComponents.parse(it)?.url }
            val baseUrl = url("SDTAPIBaseURL")
            val supabase = url("SDTSupabaseURL")
            return AppConfiguration(
                mode = if (value("SDTUseAPI").uppercase() == "YES") Mode.Api else Mode.Demo,
                apiBaseUrl = baseUrl ?: "https://peektracker.com",
                supabaseUrl = supabase,
                supabasePublishableKey = value("SDTSupabasePublishableKey"),
                googleAuthEnabled = value("SDTGoogleAuthEnabled").uppercase() == "YES",
                appleAuthEnabled = value("SDTAppleAuthEnabled").uppercase() == "YES",
                emailOtpEnabled = value("SDTEmailOTPEnabled").uppercase() != "NO",
                appGroupIdentifier = value("SDTAppGroupIdentifier").nonEmpty ?: "group.com.plhery.PeekDeliveryTracker",
                linkHosts = linkHosts(value("SDTLinkHosts")),
                oidcProvider = value("SDTOIDCProvider"),
                oidcName = value("SDTOIDCName"),
            )
        }

        // As `range(of:options: .regularExpression)` reads it: `$` is the end of the input.
        private val hostName = Regex("^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+\\z")

        /** Host names separated by spaces or commas. Anything that is not a plain host name is left out. */
        fun linkHosts(list: String): List<String> =
            list.lowercase().split(' ', ',').filter { it.isNotEmpty() && hostName.containsMatchIn(it) }

        /** A mail to Peek. Its subject names the version it is about, and nothing else goes with it. */
        fun feedbackUrl(version: String): String {
            val mail = UrlComponents.parse("mailto:hello@peektracker.com")!!
            mail.queryItems = listOf(UrlComponents.QueryItem("subject", "Peek $version feedback"))
            return mail.url!!
        }
    }
}

internal val String.nonEmpty: String? get() = ifEmpty { null }

/** Foundation's `uuidString`: upper case, which orders as the lower case form does. */
internal val UUID.uuidString: String get() = toString().uppercase()

private val uuidFormat = Regex("[0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{12}")

/**
 * Foundation's `UUID(uuidString:)`: 8-4-4-4-12 hex digits in either case, nothing else. It reads the string as C
 * does, so a NUL ends it.
 */
internal fun uuid(uuidString: String): UUID? {
    val text = uuidString.substringBefore('\u0000')
    return if (uuidFormat.matches(text)) UUID.fromString(text) else null
}

/** `pt` is European Portuguese and `zh` Simplified Chinese, as on the web. */
enum class AppLanguage(val rawValue: String) {
    En("en"), De("de"), Fr("fr"), It("it"), Es("es"), Pt("pt"), PtBr("pt-br"), Pl("pl"), Ru("ru"), Zh("zh"), Uk("uk");

    val id: String get() = rawValue
    val locale: Locale get() = ExtensionLocalizer.locale(rawValue)

    /**
     * The language carriers' names and pages are read in, as the web's `catalogLanguage`: Brazilian Portuguese reads
     * the catalog's Portuguese, and a language the catalog doesn't have its English.
     */
    val catalogLanguage: AppLanguage
        get() = when (this) {
            PtBr -> Pt
            Ru, Zh, Uk -> En
            else -> this
        }

    val nativeName: String
        get() = when (this) {
            En -> "English"
            De -> "Deutsch"
            Fr -> "Français"
            It -> "Italiano"
            Es -> "Español"
            Pt -> "Português"
            PtBr -> "Português (Brasil)"
            Pl -> "Polski"
            Ru -> "Русский"
            Zh -> "简体中文"
            Uk -> "Українська"
        }

    companion object {
        const val storageKey = "deliveryTrackerLocale"

        fun fromRawValue(rawValue: String): AppLanguage? = entries.firstOrNull { it.rawValue == rawValue }

        /** `init?(tag:)`: the language a device's language tag names, when Peek speaks it (`ExtensionLocalizer.language`). */
        fun fromTag(tag: String): AppLanguage? = ExtensionLocalizer.language(tag)?.let(::fromRawValue)

        /**
         * The chosen language, the value saved under `storageKey`, else the first of the device's languages the app
         * speaks ([fromTag]), else English. The device's languages are BCP 47 tags in the order it prefers them, all
         * of `LocaleList.getDefault()` as `Locale.preferredLanguages` gives them on iOS: a phone set to Dutch, then
         * German, gets German, and one set to Traditional Chinese, then English, gets English. A tag is split on
         * Characters, as Swift splits it: a hyphen carrying a combining mark splits nothing.
         */
        fun current(saved: String?, preferredLanguages: List<String>): AppLanguage {
            val preferred = preferredLanguages.firstNotNullOfOrNull(::fromTag)
            return saved?.let(::fromRawValue) ?: preferred ?: En
        }
    }
}

/**
 * The clock chosen in Settings, saved as its code under [storageKey]: Automatic, the phone's (`auto`), or a 24-hour
 * (`24`) or 12-hour (`12`) one.
 */
enum class ClockPreference(val code: String, private val chosen24HourTime: Boolean?) {
    Automatic("auto", null),
    TwentyFourHour("24", true),
    TwelveHour("12", false),
    ;

    /** Whether times are written on a 24-hour clock: the one chosen, else the phone's, `system`. */
    fun uses24HourTime(system: Boolean): Boolean = chosen24HourTime ?: system

    companion object {
        const val storageKey = "sdt.native.clock"

        /** The choice saved; nothing, or what no choice reads as, is Automatic. */
        fun from(saved: String?): ClockPreference = entries.firstOrNull { it.code == saved } ?: Automatic
    }
}

/**
 * What swiping a parcel's or an order's card left does, chosen in Settings: archive it, or ask, as the page's "Delete
 * permanently" asks, to delete it. Kept on this device only, as the time format is (the iPhone's `SwipeAction`).
 */
enum class SwipeAction(val code: String) {
    Archive("archive"),
    Delete("delete"),
    ;

    /** The card's tray: its word and its symbol. */
    val titleKey: String get() = if (this == Archive) "parcel.archive" else "parcel.delete"
    val symbol: String get() = if (this == Archive) "archivebox.fill" else "trash.fill"

    /** What a card swiped this way counts (`card-swipe-archive`, `card-swipe-delete`), and the setting chosen. */
    val swipeEvent: String get() = "card-swipe-$code"
    val settingEvent: String get() = "swipe-action-$code"

    companion object {
        const val storageKey = "sdt.swipeAction.v1"

        /** The choice saved; nothing, or what no choice reads as, is Archive. */
        fun from(saved: String?): SwipeAction = entries.firstOrNull { it.code == saved } ?: Archive
    }
}

/**
 * The app's copy in its languages (Localization.json) and its date, time and money formats. Where Core.swift's
 * Localizer starts from `AppLanguage.current` and saves each language chosen (UserDefaults, and the widget's app
 * group), the app passes `AppLanguage.current` of its saved choice and the device's languages, and saves the
 * language from `languageFlow`.
 */
class Localizer(
    language: AppLanguage,
    /** Where the copy names the device, a variant such as `ipad` replaces the key when it has one. */
    private val variant: String? = null,
    /** The clock chosen in Settings, and whether the phone's runs to 24 hours, which Automatic follows. */
    clockPreference: ClockPreference = ClockPreference.Automatic,
    systemUses24HourTime: Boolean = true,
    /** The distance units chosen in Settings, and the phone's, which Automatic follows. */
    distancePreference: DistancePreference = DistancePreference.Automatic,
    systemDistanceUnit: DistanceUnit = DistanceUnit.Kilometres,
    /** The weight unit chosen in Settings, and the phone's, which Automatic follows: pounds where it measures in US units. */
    weightPreference: WeightPreference = WeightPreference.Automatic,
    systemWeightUnit: WeightUnit = WeightUnit.Kilograms,
) {
    private val clockPreferenceState = MutableStateFlow(clockPreference)
    private val systemClockState = MutableStateFlow(systemUses24HourTime)
    private val clockState = MutableStateFlow(clockPreference.uses24HourTime(systemUses24HourTime))

    /** The clock chosen as it changes, for Settings and for saving it. */
    val clockPreferenceFlow: StateFlow<ClockPreference> = clockPreferenceState.asStateFlow()

    /** The phone's clock as it changes, which Settings names beside Automatic. */
    val systemUses24HourTimeFlow: StateFlow<Boolean> = systemClockState.asStateFlow()

    /** Whether times are written on a 24-hour clock ([use24HourTime]) as it changes, so they are written again. */
    val use24HourTimeFlow: StateFlow<Boolean> = clockState.asStateFlow()

    var clockPreference: ClockPreference
        get() = clockPreferenceState.value
        set(value) {
            clockPreferenceState.value = value
            clockState.value = value.uses24HourTime(systemUses24HourTime)
        }

    /** Whether the phone's clock runs to 24 hours: the app sets it again when the phone's changes. */
    var systemUses24HourTime: Boolean
        get() = systemClockState.value
        set(value) {
            systemClockState.value = value
            clockState.value = clockPreference.uses24HourTime(value)
        }

    /** Whether times are written "15:05" rather than "3:05 PM": the clock chosen, else the phone's. */
    val use24HourTime: Boolean get() = clockState.value

    private val distancePreferenceState = MutableStateFlow(distancePreference)
    private val systemDistanceState = MutableStateFlow(systemDistanceUnit)
    private val distanceState = MutableStateFlow(distancePreference.resolved(systemDistanceUnit))
    private val weightPreferenceState = MutableStateFlow(weightPreference)
    private val systemWeightState = MutableStateFlow(systemWeightUnit)
    private val weightState = MutableStateFlow(weightPreference.resolved(systemWeightUnit))

    /** The distance units chosen as they change, for Settings and for saving them. */
    val distancePreferenceFlow: StateFlow<DistancePreference> = distancePreferenceState.asStateFlow()

    /** The phone's distance unit as it changes, which Settings names beside Automatic. */
    val systemDistanceUnitFlow: StateFlow<DistanceUnit> = systemDistanceState.asStateFlow()

    /** The unit distances are written in ([distanceUnit]) as it changes, so they are written again. */
    val distanceUnitFlow: StateFlow<DistanceUnit> = distanceState.asStateFlow()

    /** The weight unit chosen as it changes, for Settings and for saving it. */
    val weightPreferenceFlow: StateFlow<WeightPreference> = weightPreferenceState.asStateFlow()

    /** The phone's weight unit as it changes, which Settings names beside Automatic. */
    val systemWeightUnitFlow: StateFlow<WeightUnit> = systemWeightState.asStateFlow()

    /** The unit weights are written in ([weightUnit]) as it changes, so they are written again. */
    val weightUnitFlow: StateFlow<WeightUnit> = weightState.asStateFlow()

    var distancePreference: DistancePreference
        get() = distancePreferenceState.value
        set(value) {
            distancePreferenceState.value = value
            distanceState.value = value.resolved(systemDistanceUnit)
        }

    /** The unit the phone's region measures roads in: the app sets it again when the phone's changes. */
    var systemDistanceUnit: DistanceUnit
        get() = systemDistanceState.value
        set(value) {
            systemDistanceState.value = value
            distanceState.value = distancePreference.resolved(value)
        }

    /** The unit distances are written in: the one chosen, else the phone's. */
    val distanceUnit: DistanceUnit get() = distanceState.value

    var weightPreference: WeightPreference
        get() = weightPreferenceState.value
        set(value) {
            weightPreferenceState.value = value
            weightState.value = value.resolved(systemWeightUnit)
        }

    /** The phone's weight unit: the app sets it again when the phone's region changes. */
    var systemWeightUnit: WeightUnit
        get() = systemWeightState.value
        set(value) {
            systemWeightState.value = value
            weightState.value = weightPreference.resolved(value)
        }

    /** The unit weights, and the sides of parcels, are written in: the one chosen, else the phone's. */
    val weightUnit: WeightUnit get() = weightState.value

    private val languageState = MutableStateFlow(language)

    /** The language as it changes, for the screens and for saving it. */
    val languageFlow: StateFlow<AppLanguage> = languageState.asStateFlow()

    var language: AppLanguage
        get() = languageState.value
        set(value) {
            languageState.value = value
        }

    /**
     * The key's device variant, then its plural form for a `count`, then English, then the key itself. Keys are found
     * as a Swift Dictionary finds them, canonically, and a value is written and a count read as Swift describes and
     * reads it (`Double(count.description)`): "1d" or " 1" is no count.
     */
    fun text(key: String, variables: Map<String, Any> = emptyMap()): String {
        val messages = dictionaries[language.rawValue] ?: dictionaries["en"] ?: emptyMap()
        val variantKey = variant?.let { if (messages[canonical("$key.$it")] != null) "$key.$it" else null } ?: key
        val count = variables["count"]?.let { swiftDouble(description(it)) }
        val category = count?.let { countForm(it, language) } ?: "other"
        val baseKey = listOf("one", "few", "many").firstOrNull { variantKey.endsWith(".$it") }
            ?.let { variantKey.dropLast(it.length + 1) } ?: variantKey
        val pluralKey = "$baseKey.$category"
        val selectedKey = if (category != "other" && messages[canonical(pluralKey)] != null) pluralKey else variantKey
        val message = messages[canonical(selectedKey)] ?: dictionaries["en"]?.get(canonical(selectedKey)) ?: variantKey
        return LittleWords.filled(message, variables.mapValues { description(it.value) }, language.rawValue)
    }

    /** `CustomStringConvertible.description`: a Double as Swift writes it ("1e+16", "100000000.0"). */
    private fun description(value: Any): String = if (value is Double) value.swiftDescription() else value.toString()

    /**
     * What to tell someone about an error. A connection failure is an `IOException`, as OkHttp throws it. [fallback]:
     * what a failure the app has no guidance for says, in place of the generic message, such as what the action that
     * failed was.
     */
    fun errorMessage(error: Throwable, fallback: String? = null): String {
        if (error is NativeVerificationFailed) return text("door.verification.body")
        if (error is DeliveryApiError) {
            return when (error) {
                is DeliveryApiError.AuthenticationExpired -> text("native.error.authenticationExpired")
                is DeliveryApiError.DuplicateTracking -> text("native.error.duplicateTracking")
                is DeliveryApiError.InvalidResponse -> text(fallback ?: "native.error.invalidResponse")
                is DeliveryApiError.LabelTooLong -> text("native.error.labelTooLong")
                is DeliveryApiError.NotificationsDenied -> text("native.notificationsDenied")
                is DeliveryApiError.ParcelMissing -> text("native.parcelMissing")
                is DeliveryApiError.PushTokenUnavailable -> text("native.apnsTokenError")
                is DeliveryApiError.RefreshFailed -> text("native.error.refreshFailed")
                is DeliveryApiError.RefreshTimeout -> text("app.refreshTimeout")
                is DeliveryApiError.RateLimited -> text("native.error.rateLimited")
                is DeliveryApiError.AllowanceUsed -> text("error.allowanceUsed")
                is DeliveryApiError.Service -> serviceErrorMessage(error.serviceMessage, fallback ?: "error.generic")
                is DeliveryApiError.ServiceFailed -> fallback?.let { text(it) } ?: text("native.error.serviceFailed", mapOf("status" to error.status))
            }
        }
        if (error is DeviceLookupsSpent) return text("peek.dailyLimit")
        if (error is DevicePostcodeRefusal) {
            val carrier = mapOf("carrier" to CarrierCatalog.shared.info(error.carrier, language).displayName)
            return when (error) {
                is DevicePostcodeRefusal.Refused -> text("link.postcode.refused", carrier)
                is DevicePostcodeRefusal.Tries -> text("link.postcode.tries", mapOf("time" to clockTime(error.until)))
                is DevicePostcodeRefusal.Unreachable -> text("link.postcode.unreachable", carrier)
            }
        }
        if (error is ServerDown) return maintenanceText(error.told, readAt = null)
        if (error is AuthenticationError) {
            return when (error) {
                is AuthenticationError.NotConfigured -> text("native.auth.notConfigured")
                is AuthenticationError.InvalidResponse -> text("native.auth.invalidResponse")
                is AuthenticationError.MissingSession -> text("native.auth.missingSession")
                is AuthenticationError.OauthCancelled -> text("native.auth.cancelled")
                is AuthenticationError.RequestFailed -> text("native.auth.requestFailed", mapOf("status" to error.status))
                is AuthenticationError.SecureRequestFailed -> text("native.auth.secureRequest")
                is AuthenticationError.SessionSaveFailed -> text("native.auth.saveSession")
                is AuthenticationError.OtherAppleAccount -> text("native.auth.otherAppleAccount")
                is AuthenticationError.Server -> serviceErrorMessage(error.serverMessage, fallback = "auth.verifyFailed")
            }
        }
        if (error is IOException) return text("error.connection")
        return text(fallback ?: "error.generic")
    }

    /**
     * What a failed Apple or Google sign-in says: what to do when the failure says something the reader can act on (no
     * connection, maintenance, another Apple Account, a server refusal with its own words), otherwise to try again or
     * sign in with email. That covers a sign-in the server took but the app then dropped, and a keychain refusal.
     */
    fun providerSignInErrorMessage(error: Throwable): String = when (error) {
        is IOException, is ServerDown, is AuthenticationError.OtherAppleAccount, is AuthenticationError.NotConfigured ->
            errorMessage(error)
        is AuthenticationError.Server -> {
            val said = serviceErrorMessage(error.serverMessage, fallback = "auth.providerFailed")
            // A code is what email sends: Apple and Google have none to request again.
            if (said == text("error.invalidCode")) text("auth.providerFailed") else said
        }
        else -> text("auth.providerFailed")
    }

    private fun serviceErrorMessage(message: String, fallback: String = "error.generic"): String {
        val value = message.lowercased()
        for ((pattern, key) in serviceErrorRules) {
            // A restore has nothing to "add".
            if (CatalogExpressions.nativeMatches(value, pattern)) {
                return text(if (key == "linkapp.full" && fallback in RESTORE_FAILURES) "detail.restoreFull" else key)
            }
        }
        return text(fallback)
    }

    fun eventDescription(description: String): String {
        val event = trackingMessages.events[canonical(description)] ?: return description
        return text(event.key, event.variables)
    }

    /**
     * A scan's words for the reader. A common scan the carrier worded in another language than the reader's names its
     * template, whose words in the reader's language it reads in; the rest read as [eventDescription] reads them.
     */
    fun eventDescription(description: String, template: ScanTemplate?): String {
        val base = { value: String -> value.substringBefore('-') }
        if (template != null && base(template.language) != base(language.rawValue)) {
            val texts = trackingMessages.templates[template.id]
            (texts?.get(language.rawValue) ?: texts?.get("en"))?.let { return it }
        }
        return eventDescription(description)
    }

    /**
     * Why a parcel's check failed, from the service's stable code alone: diagnostics never reach the reader. [website] is
     * false for a carrier the catalog gives no page ([CarrierCatalog.hasWebsite]): no message then sends the reader to
     * its website.
     */
    fun trackingFailureMessage(error: String, website: Boolean = true): String {
        val kind = if (error.hasCharacterPrefix("carrier:")) error.removePrefix("carrier:") else ""
        val key = trackingMessages.failures[canonical(kind)] ?: "detail.trackingUnavailable"
        return text(if (website) key else NO_WEBSITE_FAILURES[key] ?: key)
    }

    /**
     * A window between two days, or within one day, which it names once: "Tue 5 Mar, 10:00–14:00". Once its first day
     * has passed, both ends are dated, each with the time the carrier gave it: "Wed 4 Nov – Fri 6 Nov".
     */
    fun deliveryWindow(from: String?, to: String, now: Instant = AppClock.now()): String {
        val end = expectedDelivery(to, now)
        if (from == null) return end
        val startDate = DateParser.deliveryDate(from) ?: return end
        val endDate = DateParser.deliveryDate(to) ?: return end
        if (startDate >= endDate) return end
        if (from.contains("T") && to.contains("T")) {
            val start = DateParser.date(from)
            val finish = DateParser.date(to)
            if (start != null && finish != null && localDay(start) == localDay(finish)) {
                return dayAndTime(expectedDelivery(localDay(start), now), "${clockTime(start)}–${clockTime(finish)}")
            }
        }
        val days = windowDays(from, to)
        if (days != null && days.first < today(now)) {
            fun dated(value: String, day: LocalDate) =
                if (value.contains("T") && DateParser.date(value) != null) dateTime(value, now) else shortDate(dayStart(day), now)
            return "${dated(from, days.first)} – ${dated(to, days.second)}"
        }
        return "${expectedDelivery(from, now)} – $end"
    }

    private fun today(now: Instant): LocalDate = now.atZone(ZoneId.systemDefault()).toLocalDate()

    private fun dayStart(day: LocalDate): Instant = day.atStartOfDay(ZoneId.systemDefault()).toInstant()

    /** The first and last day of a window that spans more than one. */
    private fun windowDays(from: String?, to: String): Pair<LocalDate, LocalDate>? {
        val zone = ZoneId.systemDefault()
        val first = from?.let(DateParser::deliveryDate)?.atZone(zone)?.toLocalDate() ?: return null
        val last = DateParser.deliveryDate(to)?.atZone(zone)?.toLocalDate() ?: return null
        return if (first < last) first to last else null
    }

    /**
     * An estimate as short as a card writes it. A window of several days reads whole until it begins, then by the day
     * it ends, since the parcel may come any day until then: "by Fri 6 Nov". The parcel's page gives the whole window.
     */
    fun deliveryEstimate(from: String?, to: String, now: Instant = AppClock.now()): String {
        val today = today(now)
        val days = windowDays(from, to)
        return if (days == null || days.first > today || days.second < today) deliveryWindow(from, to, now) else byDay(days.second, now)
    }

    /**
     * The estimate by its day alone, for a line with no room for its hours or both ends of its window: "tomorrow", "by
     * Fri 6 Nov".
     */
    fun deliveryEstimateDay(from: String?, to: String, now: Instant = AppClock.now()): String {
        windowDays(from, to)?.let { return byDay(it.second, now) }
        return DateParser.deliveryDate(to)?.let { deliveryDate(it, now) } ?: to
    }

    /** The day a window ends: "today", "by tomorrow", "by Fri 6 Nov". */
    private fun byDay(last: LocalDate, now: Instant): String = when (last) {
        today(now) -> text("time.today")
        today(now).plusDays(1) -> text("parcel.byTomorrow")
        else -> text("parcel.byDate", mapOf("date" to shortDate(dayStart(last), now)))
    }

    fun relativeTime(from: String, now: Instant = AppClock.now()): String {
        val date = DateParser.date(from) ?: return ""
        val seconds = now.timeIntervalSince(date)
        if (seconds < 60) return text("time.justNow")
        if (seconds < 3_600) return text("time.minutesAgo", mapOf("count" to maxOf(1, (seconds / 60).toInt())))
        if (seconds < 86_400) return text("time.hoursAgo", mapOf("count" to maxOf(1, (seconds / 3_600).toInt())))
        if (seconds < 604_800) return text("time.daysAgo", mapOf("count" to maxOf(1, (seconds / 86_400).toInt())))
        return shortDate(date, now)
    }

    /** How long ago a scan happened, or its day when the carrier gave no clock time. */
    fun relativeTime(of: TrackingEvent, now: Instant = AppClock.now()): String {
        of.calendarDay?.let { return deliveryDate(it, now) }
        return relativeTime(from = of.occurredAt, now = now)
    }

    /**
     * A date's fields in the current zone as the iPhone's formatters write them: a Gregorian calendar, Julian before
     * October 1582, where java.time's is Gregorian all the way back.
     */
    private fun fields(date: Instant): FoundationDates.DateFields = FoundationDates.dateFields(date, ZoneId.systemDefault())

    /**
     * Hours and minutes in the app language and `timeZone`, as event rows show them, in ASCII digits in every language:
     * "HH:mm" on a 24-hour clock ([use24HourTime]), else the hour and the language's day period, the iPhone's
     * (FormatData.kt): "3:05 PM", "下午3:05". The formatter keeps the language's own calendar, which writes nothing for a
     * date ICU's calendar does not hold.
     */
    fun clockTime(date: Instant, timeZone: ZoneId = ZoneId.systemDefault()): String {
        if (!FoundationDates.calendarHolds(date)) return ""
        val fields = FoundationDates.dateFields(date, timeZone)
        return clockTime(fields.hour, fields.minute)
    }

    private fun clockTime(hour: Int, minute: Int): String {
        if (use24HourTime) return "${twoDigits(hour)}:${twoDigits(minute)}"
        val time = "${(hour + 11) % 12 + 1}:${twoDigits(minute)}"
        val period = FormatData.language(language).dayPeriods[if (hour < 12) 0 else 1]
        return if (language == AppLanguage.Zh) "$period$time" else "$time $period"
    }

    internal fun deliveryWallClock(value: String): String {
        if (use24HourTime) return value
        // A time the server left out is shown as it came: nothing.
        val hour = value.take(2).toIntOrNull() ?: return value
        val minute = value.takeLast(2).toIntOrNull() ?: return value
        if (hour == 24 && minute == 0) return clockTime(0, 0)
        return if (hour < 24 && minute < 60) clockTime(hour, minute) else value
    }

    /**
     * The zone times are shown in, the device's unless `zone` names another, as the app language names it all year
     * round ("Central European Time"), not by its summer or winter name; the zone's id where the language has none.
     */
    fun timeZoneName(zone: ZoneId = ZoneId.systemDefault(), now: Instant = AppClock.now()): String =
        Icu.zoneNames.genericName(zone.id, language.locale, now.toEpochMilli()) ?: zone.id.replace('_', ' ')

    /** A timestamp's day here, as "yyyy-MM-dd" in en_US_POSIX writes it: the year of the era, of four digits at least. */
    private fun localDay(timestamp: Instant): String =
        fields(timestamp).let { "${it.yearOfEra.toString().padStart(4, '0')}-${twoDigits(it.month)}-${twoDigits(it.dayOfMonth)}" }

    fun expectedDelivery(value: String, now: Instant = AppClock.now()): String {
        val match = deliveryWindowPattern?.matcher(value)
        if (match != null && match.find()) {
            val day = expectedDelivery(match.group(1), now)
            var window = deliveryWallClock(match.group(2))
            match.group(3)?.let { window += "–${deliveryWallClock(it)}" }
            return dayAndTime(day, window)
        }

        val date = DateParser.deliveryDate(value) ?: return value
        if (value.contains("T")) {
            DateParser.date(value)?.let { timestamp ->
                return dayAndTime(expectedDelivery(localDay(timestamp), now), clockTime(timestamp))
            }
        }
        return deliveryDate(date, now)
    }

    fun deliveryDate(date: Instant, now: Instant = AppClock.now()): String {
        val zone = ZoneId.systemDefault()
        val day = date.atZone(zone).toLocalDate()
        val today = now.atZone(zone).toLocalDate()
        if (day == today) return text("time.today")
        if (day == today.minusDays(1)) return text("time.yesterday")
        if (day == today.plusDays(1)) return text("time.tomorrow")
        return shortDate(date, now)
    }

    /**
     * Compact dates with explicit weekdays and months: "Sat 12 Sep", "Sa 12. Sept", "sam 12 sept", with the year after
     * them when the date is in another year and more than a month from `now` ([showsYear]): "Sat 12 Sep 2025". Names
     * keep the language's own case, since the date often sits mid-sentence, and the day keeps the period German writes
     * after it. The names and the period are the iPhone's ([shortWeekday], "MMM" and "dMMM", FormatData.kt), not the
     * phone's CLDR. Chinese writes its own order, as the web's `localizedCalendarDate` and the iPhone do: "9月12日周六",
     * "2025年9月12日周六". Without the `weekday`, as a carrier's plan names its day: "12 Sep", "12. Sept",
     * "9月12日".
     */
    fun shortDate(date: Instant, now: Instant = AppClock.now(), weekday: Boolean = true): String {
        val fields = fields(date)
        val format = FormatData.language(language)
        val name = if (weekday) shortWeekday(fields.weekday - 1) else ""
        val month = format.months[fields.month - 1].replace(".", "")
        val withYear = showsYear(date, now)
        if (language == AppLanguage.Zh) return (if (withYear) "${fields.yearOfEra}年" else "") + "$month${fields.dayOfMonth}日$name"
        val day = LittleWords.firstOfMonth("${fields.dayOfMonth}${format.dayPeriod} $month", language.rawValue)
        return (if (weekday) "$name " else "") + day + if (withYear) " ${fields.yearOfEra}" else ""
    }

    /**
     * A weekday's short name without its period, Sunday being 0: "Thu", "jeu", "Do". Russian writes it small, as the web
     * and the iPhone do, where Foundation gives "Чт".
     */
    fun shortWeekday(index: Int): String {
        val name = FormatData.language(language).weekdays[index].replace(".", "")
        return if (language == AppLanguage.Ru) name.lowercase(language.locale) else name
    }

    /**
     * A tracking step's time as the widget writes it: its `clock`, else the time, alone on `now`'s day, else after
     * the short weekday ("Thu 21:40"). A step dated by its day alone has an empty clock: nothing on its day, then the
     * weekday alone ("Thu").
     */
    fun stepTime(date: Instant, now: Instant = AppClock.now(), clock: String? = null): String {
        val time = clock ?: clockTime(date)
        if (localDay(date) == localDay(now)) return time
        val weekday = shortWeekday(fields(date).weekday - 1)
        return if (time.isEmpty()) weekday else "$weekday $time"
    }

    /**
     * A date and its time as `Date.FormatStyle(date: .abbreviated, time: .shortened)` writes them in the app language,
     * in the phone's zone, in the iPhone's pattern and names (FormatData.kt), not the phone's CLDR, with the time as
     * [clockTime] writes it: "Oct 30, 2026 at 3:05 PM", "30. Okt. 2026, 15:05", "30 oct. 2026 à 15:05".
     */
    fun abbreviatedDateTime(date: Instant): String {
        val format = FormatData.language(language)
        val datePattern = format.dateTime.substringBeforeLast(if (language == AppLanguage.En) "h:mm" else "H:mm")
        return LittleWords.firstOfMonth(foundationPattern(datePattern, fields(date), format), language.rawValue) + clockTime(date)
    }

    fun dateTime(value: String, now: Instant = AppClock.now()): String {
        val date = DateParser.date(value) ?: return value
        return dayAndTime(shortDate(date, now), clockTime(date))
    }

    /**
     * When the carrier planned a step, in the phone's zone: "today", "tomorrow", "yesterday" or the journal's short
     * date ([shortDate], [journalDays]), then its clock time unless the carrier dated it by its day alone: "Fri 6 Nov,
     * 07:54". Nothing for a date that doesn't read.
     */
    fun plannedDate(step: PlannedTrackingEvent, now: Instant = AppClock.now()): String {
        val date = step.displayDate ?: return ""
        val zone = ZoneId.systemDefault()
        val today = now.atZone(zone).toLocalDate()
        val day = when (date.atZone(zone).toLocalDate()) {
            today -> text("time.today")
            today.plusDays(1) -> text("time.tomorrow")
            today.minusDays(1) -> text("time.yesterday")
            else -> shortDate(date, now)
        }
        return if (step.calendarDay == null) dayAndTime(day, clockTime(date)) else day
    }

    /** A moment as a notice gives it: its clock time today, else its day and time ("yesterday, 14:02"). */
    fun moment(date: Instant, now: Instant = AppClock.now()): String {
        val zone = ZoneId.systemDefault()
        val today = date.atZone(zone).toLocalDate() == now.atZone(zone).toLocalDate()
        return if (today) clockTime(date) else dayAndTime(deliveryDate(date, now), clockTime(date))
    }

    /**
     * What the list says while the server is down for maintenance: that Peek is down for a few minutes, or until when an
     * announced maintenance runs, and how old the parcels below are. Without a time for them, only the first part.
     * Where no answer came at all it speaks of the connection, as it does offline.
     */
    fun maintenanceText(notice: MaintenanceNotice, readAt: Instant?, now: Instant = AppClock.now()): String {
        if (notice.unanswered) {
            if (readAt == null) return text("error.connection")
            return LittleWords.sentences(text("app.trackingBreak"), text("detail.lastChecked", mapOf("date" to moment(readAt, now))))
        }
        val back = if (notice.planned) notice.backAround?.let { moment(it, now) } else null
        if (readAt == null) return back?.let { text("maintenance.shortPlanned", mapOf("back" to it)) } ?: text("maintenance.short")
        val time = moment(readAt, now)
        return back?.let { text("maintenance.listPlanned", mapOf("back" to it, "time" to time)) } ?: text("maintenance.list", mapOf("time" to time))
    }

    /**
     * A day and a time on it, as the web's `dayAndTime` joins them: "tomorrow, 09:00–12:00", and in Chinese with a
     * space, "明天 09:00–12:00". The iPhone joins them with a comma in every language.
     */
    private fun dayAndTime(day: String, time: String): String = if (language == AppLanguage.Zh) "$day $time" else "$day, $time"

    /**
     * The status line, which names the carrier a parcel waits for, and the day of a delivery round that is over with no
     * scan since ([roundOverDay]): "Out for delivery yesterday", "Out for delivery on Fri 4 Dec".
     */
    fun parcelStatus(parcel: Parcel, now: Instant = AppClock.now()): String {
        val key = parcel.displayStatus.key
        val roundDay = if (key == TrackingStage.OutForDelivery.localizationKey) parcel.roundOverDay(now) else null
        if (roundDay != null) return text("status.outForDeliveryOn", mapOf("when" to datePhrase(deliveryDate(roundDay, now))))
        val named = parcel.awaitedCarrier.takeIf { key == "status.waitingFor" } ?: return text(key)
        return text(key, mapOf("carrier" to CarrierCatalog.shared.info(named, language).displayName))
    }

    /** A day as a sentence takes it (`localizedDatePhrase`): "yesterday", "today" and "tomorrow" alone, else "on Fri 4 Dec". */
    private fun datePhrase(day: String): String =
        if (day in listOf(text("time.yesterday"), text("time.today"), text("time.tomorrow"))) day else text("parcel.onDate", mapOf("date" to day))

    /**
     * A status's shorter words for a widget's line too narrow for `status`, the status `key`'s: `widget.<key>`, as the
     * stages have them; none where the language's are the same or there are none.
     */
    fun widgetShortStatus(key: String, status: String): String? {
        val shortKey = "widget.$key"
        return text(shortKey).takeIf { it != shortKey && it != status }
    }

    /**
     * The status a widget's row gives the parcel at `now`: in transit again once the day of its round is over with no
     * scan since ([widgetStage]), else the list's, a return in progress among them.
     */
    fun widgetStatus(parcel: Parcel, now: Instant = AppClock.now()): String =
        if (parcel.returnInProgress || parcel.widgetStage(now) == parcel.currentStage) parcelStatus(parcel, now) else text(TrackingStage.InTransit.localizationKey)

    /** "Yusuda posts a pre-written timeline, not real scans", naming `carrier`, which wrote it ([writtenAheadOnly]). */
    fun writtenAheadLine(carrier: CarrierId): String =
        text("attention.writtenAhead", mapOf("carrier" to CarrierCatalog.shared.info(carrier, language).displayName))

    /**
     * The card's flag for the written step of `parcel` ([writtenAheadStep]), its stage and day: "Carrier’s plan: Delivered
     * 1 Dec (not a scan)", or, once Peek stopped checking the parcel ([checksStopped]), "Carrier’s plan: Delivered 1 Dec ·
     * Peek stopped checking".
     */
    fun writtenAheadPlanFlag(parcel: Parcel, step: PlannedTrackingEvent, now: Instant = AppClock.now()): String = text(
        if (parcel.checksStopped) "attention.writtenAheadPlanStopped" else "attention.writtenAheadPlan",
        mapOf("stage" to text(step.stage.localizationKey), "date" to writtenStepDay(step, now)),
    )

    /**
     * The page's line for the written step ([writtenAheadStep]), naming `carrier`, which wrote it: "Xinghe Freight’s plan:
     * Delivered on 1 Dec. Written when the order was made, not a scan."
     */
    fun writtenAheadPlanLine(carrier: CarrierId, step: PlannedTrackingEvent, now: Instant = AppClock.now()): String = text(
        "detail.writtenAheadPlan",
        mapOf(
            "carrier" to CarrierCatalog.shared.info(carrier, language).displayName,
            "stage" to text(step.stage.localizationKey),
            "date" to writtenStepDay(step, now),
        ),
    )

    /** The day a written step is planned for, on the phone's calendar, without its weekday: "1 Dec". */
    private fun writtenStepDay(step: PlannedTrackingEvent, now: Instant): String =
        step.displayDate?.let { shortDate(it, now, weekday = false) }.orEmpty()

    /**
     * What a card's flag says of a carrier that writes `parcel`'s route ahead ([Parcel.writtenAheadLine]): its plan, as
     * no scan ([writtenAheadPlanFlag]), else that the timeline is pre-written ([writtenAheadLine]); null when neither holds.
     */
    fun writtenAheadFlagText(parcel: Parcel, now: Instant = AppClock.now()): String? {
        val writer = parcel.writtenAheadBy ?: return null
        parcel.writtenAheadStep?.let { return writtenAheadPlanFlag(parcel, it, now) }
        return if (parcel.writtenAheadOnly) writtenAheadLine(writer) else null
    }

    /**
     * What a parcel's page says under its status of a carrier that writes its route ahead: its plan, as no scan
     * ([writtenAheadPlanLine]), else that the timeline is pre-written ([writtenAheadLine]); null when neither holds.
     */
    fun writtenAheadText(parcel: Parcel, now: Instant = AppClock.now()): String? {
        val writer = parcel.writtenAheadBy ?: return null
        parcel.writtenAheadStep?.let { return writtenAheadPlanLine(writer, it, now) }
        return if (parcel.writtenAheadOnly) writtenAheadLine(writer) else null
    }

    /**
     * The page's second line under a carrier's plan once Peek stopped checking `parcel` on its schedule ([checksStopped]):
     * "Peek stopped checking: this carrier adds no real scans."; null otherwise.
     */
    fun checksStoppedText(parcel: Parcel): String? =
        text("detail.checksStopped").takeIf { parcel.checksStopped && parcel.writtenAheadStep != null }

    /** The estimate a card, a widget or a shared line gives: a window of days that has begun, by the day it ends. */
    fun parcelDeliveryEstimate(parcel: Parcel, now: Instant = AppClock.now()): String? {
        val value = shownEstimate(parcel, now) ?: return null
        return deliveryEstimate(parcel.carrierData?.expectedDeliveryFrom, value, now)
    }

    /**
     * The estimate as a list's line or a widget gives it, which says it is expected: "expected today". A bare day would
     * read as the day the parcel came, as a delivered one's does.
     */
    fun parcelExpectedDay(parcel: Parcel, now: Instant = AppClock.now()): String? {
        val date = parcelDeliveryEstimate(parcel, now) ?: return null
        return text("parcel.expectedDay", mapOf("date" to date))
    }

    /**
     * [parcelExpectedDay] by its day alone ([deliveryEstimateDay]), for a widget's line too narrow for it: "expected
     * tomorrow". None where that says the same.
     */
    fun parcelExpectedDayAlone(parcel: Parcel, now: Instant = AppClock.now()): String? {
        val value = shownEstimate(parcel, now) ?: return null
        val day = deliveryEstimateDay(parcel.carrierData?.expectedDeliveryFrom, value, now)
        return if (day == parcelDeliveryEstimate(parcel, now)) null else text("parcel.expectedDay", mapOf("date" to day))
    }

    /** The estimate the parcel's page gives, with a window of days whole. */
    fun parcelDeliveryWindow(parcel: Parcel, now: Instant = AppClock.now()): String? {
        val value = shownEstimate(parcel, now) ?: return null
        return deliveryWindow(parcel.carrierData?.expectedDeliveryFrom, value, now)
    }

    /**
     * The day the carrier last expected the parcel, once it has passed, for the parcel's page alone to say so, muted: "Was
     * expected Tue 17 Nov". The server keeps the rule (`expectedDeliveryPassed`); the page shows it where it shows no
     * estimate of its own, once the day has passed on this phone's clock too, for the week the server gives it (a copy
     * kept on the phone, which no check updates, keeps it no longer), and not once the parcel is archived, as the web's
     * `parcelPassedEstimate` does. Cards, widgets, share lines and the sort by delivery date leave it out.
     */
    fun parcelPassedEstimate(parcel: Parcel, now: Instant = AppClock.now()): String? {
        val value = parcel.expectedDeliveryPassed ?: return null
        if (parcel.isArchived || shownEstimate(parcel, now) != null) return null
        val zone = ZoneId.systemDefault()
        val day = DateParser.deliveryDate(value)?.atZone(zone)?.toLocalDate() ?: return null
        val today = now.atZone(zone).toLocalDate()
        if (day >= today || day < today.minusDays(PASSED_ESTIMATE_DAYS)) return null
        return text("parcel.wasExpected", mapOf("date" to shortDate(day.atStartOfDay(zone).toInstant(), now)))
    }

    /**
     * Until when a parcel waiting at its pickup point can be collected, where its carrier says ([Parcel.pickupDeadline]):
     * "collect by Mon 28 Dec", "collect by tomorrow", "last day to collect", and nothing once that day has passed.
     */
    fun parcelCollectBy(parcel: Parcel, now: Instant = AppClock.now()): String? {
        val day = parcel.lastDayToCollect(now) ?: return null
        val zone = ZoneId.systemDefault()
        val today = now.atZone(zone).toLocalDate()
        return when {
            day == today -> text("parcel.collectToday")
            day == today.plusDays(1) -> text("parcel.collectTomorrow")
            else -> text("parcel.collectBy", mapOf("date" to shortDate(day.atStartOfDay(zone).toInstant(), now)))
        }
    }

    /**
     * The carrier's estimate while it still explains what happens next: the parcel is on its way and its last day has not
     * passed. Out for delivery already says the parcel comes today, so only the hours a carrier gives for today are kept,
     * not a day, nor the last day of a window.
     */
    internal fun shownEstimate(parcel: Parcel, now: Instant): String? {
        val (value, date) = parcel.liveEstimate(now) ?: return null
        if (parcel.currentStage == TrackingStage.OutForDelivery) {
            val zone = ZoneId.systemDefault()
            val (day, today) = date.atZone(zone).toLocalDate() to now.atZone(zone).toLocalDate()
            val hours = Regex("""^\S+[ T]\d{2}:\d{2}""").containsMatchIn(value.trim())
            val first = parcel.carrierData?.expectedDeliveryFrom?.let(DateParser::deliveryDate)?.atZone(zone)?.toLocalDate()
            if (day != today || !hours || (first != null && first < today)) return null
        }
        return value
    }

    /**
     * Whether a parcel out for delivery with an estimate comes today: it was sent out today, whichever day the estimate
     * named, or the estimate names today. Sent out on an earlier day and due on a later one, it doesn't.
     */
    fun parcelArrivesToday(parcel: Parcel, now: Instant = AppClock.now()): Boolean {
        if (parcel.currentStage != TrackingStage.OutForDelivery) return false
        val (_, date) = parcel.liveEstimate(now) ?: return false
        val zone = ZoneId.systemDefault()
        val today = now.atZone(zone).toLocalDate()
        return date.atZone(zone).toLocalDate() == today || parcel.currentEvent?.displayDate?.atZone(zone)?.toLocalDate() == today
    }

    /**
     * "On its way back since Mon 21 Dec", for a parcel whose return is in progress, by the scan that started it. Null for
     * one its shop alone says is being returned ([returnShop]).
     */
    fun parcelReturningSince(parcel: Parcel, now: Instant = AppClock.now()): String? {
        if (parcel.returnShop != null) return null
        val day = parcel.returnStart?.displayDate ?: return null
        return text("link.returningSince", mapOf("date" to deliveryDate(day, now)))
    }

    fun parcelCompletionDate(parcel: Parcel, now: Instant = AppClock.now()): String? {
        val event = parcel.currentEvent ?: return null
        if (!event.stage.isFinal) return null
        val date = event.displayDate ?: return null
        return deliveryDate(date, now)
    }

    /**
     * What importing the parcel costs: customs with the carrier's fee on delivery, and its lower online price while
     * it can still be paid that way. Paid charges say so and keep their prices. None when the carrier lists neither
     * an amount nor a payment.
     */
    fun importCharges(parcel: Parcel): ImportChargesLine? {
        val charges = parcel.carrierData?.importCharges ?: return null
        val paid = charges.paid == true
        val customs = charges.customs ?: 0.0
        val amount = if (charges.customs == null && charges.carrierFee == null) null else customs + (charges.carrierFee ?: 0.0)
        val lower = charges.carrierFeeOnline?.let { customs + it }
        // Once delivered, unpaid charges were settled at the door or not at all: the online price no longer applies.
        val online = if (amount != null && lower != null && lower < amount && (paid || parcel.currentStage != TrackingStage.Delivered)) {
            lower
        } else {
            null
        }
        val money = { value: Double -> money(value, charges.currency) }
        if (paid) {
            if (amount == null) return ImportChargesLine(text("detail.importChargesPaid"), payableOnline = false)
            if (online == null) {
                return ImportChargesLine(text("detail.importChargesPaidAmount", mapOf("amount" to money(amount))), payableOnline = false)
            }
            return ImportChargesLine(
                text("detail.importChargesPaidAmounts", mapOf("amount" to money(amount), "online" to money(online))),
                payableOnline = false,
            )
        }
        if (amount == null) return null
        if (online == null) return ImportChargesLine(money(amount), payableOnline = false)
        return ImportChargesLine(
            text("detail.importChargesOnline", mapOf("amount" to money(amount), "online" to money(online))),
            payableOnline = true,
        )
    }

    /**
     * `value.formatted(.currency(code:).locale(_:))`: ICU's currency format in the app language. Foundation hands
     * ICU the code inside a number skeleton, where it is three of ICU's invariant characters in either case, up
     * to the white space that ends the option; anything else is no currency, and the number is written as Swift
     * describes it. A currency in use is written from Foundation's own tables (`foundationCurrency`); the phone's
     * ICU, whose CLDR may be older, writes only one they do not hold, a former currency or a code nobody has.
     */
    internal fun money(value: Double, code: String): String {
        val match = currencyCode.matcher(code)
        if (!match.matches()) return value.swiftDescription()
        val token = match.group(1).uppercase(Locale.ROOT)
        foundationCurrency(value, token, language)?.let { return it }
        if (token.all { it in 'A'..'Z' }) return Icu.currencies.format(value, token, language.locale, null)
        // ICU's Currency takes letters alone; any other code is one ICU has no data for, written as it is given,
        // which ICU keeps apart from the digits unless it ends in a symbol ("EU+34.41").
        val text = Icu.currencies.format(value, unknownCurrency, language.locale, null).replace(unknownCurrency, token)
        return if (Character.getType(token.last()) == Character.MATH_SYMBOL.toInt()) text.replace("$token\u00A0", token) else text
    }

    @Serializable
    private data class TrackingMessages(
        val events: Map<String, Event>,
        val failures: Map<String, String>,
        /** The common scans' words in every language, by template (the scraper's data/scan-templates.json). */
        val templates: Map<String, Map<String, String>> = emptyMap(),
    ) {
        @Serializable
        data class Event(val key: String, val variables: Map<String, String>)
    }

    companion object {
        /** How many days after its expected day the parcel's page still says when the parcel was expected. */
        private const val PASSED_ESTIMATE_DAYS = 7L

        /**
         * `countForm(_:in:)`: the form a count takes, as the web picks it (`translateMessage`): a whole count in Polish,
         * Russian or Ukrainian takes CLDR's `one`, `few` or `many`, any other count `one` for exactly 1 and `other`
         * otherwise. Russian's and Ukrainian's `one` also counts 21, 31 and 101, so their copy writes the number.
         */
        internal fun countForm(count: Double, language: AppLanguage): String {
            if (count == 1.0) return "one"
            val whole = count.isFinite() && count >= 0 && kotlin.math.truncate(count) == count
            if ((language != AppLanguage.Pl && language != AppLanguage.Ru && language != AppLanguage.Uk) || !whole) return "other"
            // 2–4 take the few form, except 12–14; in Russian and Ukrainian 1 takes the one form, except 11.
            val last = count % 10
            val lastTwo = count % 100
            if ((language == AppLanguage.Ru || language == AppLanguage.Uk) && last == 1.0 && lastTwo != 11.0) return "one"
            return if (last in 2.0..4.0 && lastTwo !in 12.0..14.0) "few" else "many"
        }

        private val currencyCode: Pattern =
            Pattern.compile("([\"%&'()*+,\\-.0-9:;<=>?A-Z_a-z]{3})[\\t\\n\\x{0B}\\f\\r \\x{85}\\x{200E}\\x{200F}\\x{2028}\\x{2029}]*")

        // A code no currency has, which ICU writes as it is.
        private const val unknownCurrency = "QQQ"

        /** A key as a Swift Dictionary holds it: canonically, here in NFC, which ASCII already is. */
        private fun canonical(key: String): String = if (key.all { it.code < 0x80 }) key else key.nfc()

        /** The bundled copy, its keys canonical: read once in a process, for [ExtensionLocalizer] too. */
        internal val dictionaries: Map<String, Map<String, String>> by lazy {
            runCatching {
                Json.decodeFromString(
                    MapSerializer(String.serializer(), MapSerializer(String.serializer(), String.serializer())),
                    SharedResources.text("Localization.json"),
                ).mapValues { (_, messages) -> messages.mapKeys { canonical(it.key) } }
            }.getOrElse { mapOf("en" to emptyMap()) }
        }

        private val trackingMessages: TrackingMessages by lazy {
            runCatching {
                val messages = Json { ignoreUnknownKeys = true }
                    .decodeFromString(TrackingMessages.serializer(), SharedResources.text("TrackingMessages.json"))
                // Carriers' own words, accents included, found as Swift finds them: canonically, so a decomposed é finds é.
                TrackingMessages(
                    messages.events.mapKeys { canonical(it.key) }, messages.failures.mapKeys { canonical(it.key) }, messages.templates,
                )
            }.getOrElse { TrackingMessages(emptyMap(), emptyMap()) }
        }

        // String's `.regularExpression` search, which iOS 27 runs as a Swift Regex over Characters (`nativeMatches`).
        private val serviceErrorRules: List<Pair<String, String>> = listOf(
            // The day's allowance lasts until tomorrow, not a moment.
            "allowance is used up" to "error.allowanceUsed",
            "rate.?limit|too many requests" to "error.rateLimited",
            // Auth could not send its email, such as when the mail service's allowance is used up: not the address.
            "error sending .*email" to "auth.sendUnavailable",
            "otp_expired|invalid.*(code|token)|(code|token).*expired" to "error.invalidCode",
            "email.*(invalid|valid)|invalid.*email" to "error.invalidEmail",
            "amazon shipping could not be checked" to "add.amazonCheckUnavailable",
            "amazon logistics.*amazon account" to "add.amazonAccount",
            "postcode|postal code" to "error.postcode",
            "tracking.*(url|link)|complete.*link" to "error.trackingLink",
            // An account with all the open parcels it can hold.
            "reached its parcel limit" to "linkapp.full",
            "not a real tracking number" to "tracking.failure.placeholderNumber",
            "tracking (number|input)|parcel number" to "error.trackingNumber",
            "80 characters|label.*long" to "error.nameTooLong",
            "package not found|parcel.*no longer" to "native.parcelMissing",
        )

        private val RESTORE_FAILURES = setOf("detail.restoreFailed", "order.restoreFailed")

        // NSRegularExpression's, whose `\d` is any script's digit and whose `$` also matches before a final line end
        // of any kind, a vertical tab or form feed included.
        private val deliveryWindowPattern: Pattern? =
            CatalogExpressions.icuExpression("^(\\d{4}-\\d{2}-\\d{2})[ T]+(\\d{2}:\\d{2})(?:[–-](\\d{2}:\\d{2}))?$")

        private fun twoDigits(value: Int): String = value.toString().padStart(2, '0')
    }
}

/**
 * Whether a short date names its year ([Localizer.shortDate]), the same rule on the web and the iPhone: when it falls in
 * another calendar year than `now` and more than 31 calendar days from `now`'s day, before or after, in `zone`. "Sun 28
 * Dec" seen on 3 January stays short, as does an estimate for 2 January seen on 28 December; a scan from last November
 * reads "Sat 15 Nov 2025".
 */
fun showsYear(date: Instant, now: Instant, zone: ZoneId = ZoneId.systemDefault()): Boolean {
    if (FoundationDates.dateFields(date, zone).yearOfEra == FoundationDates.dateFields(now, zone).yearOfEra) return false
    val day = FoundationDates.calendarDate(date, zone)?.day ?: return true
    val today = FoundationDates.calendarDate(now, zone)?.day ?: return true
    return abs(day - today) > 31
}

/** The line a parcel's import charges read as, and whether they can still be paid online. */
data class ImportChargesLine(val text: String, val payableOnline: Boolean)

/**
 * The carrier that follows the parcel now, when it isn't the parcel's own: none while a carrier picked by hand refuses the
 * number and another one's news fills it ([servedElsewhere]), so the parcel stays shown as the pick, as on the web.
 */
val Parcel.trackingSource: CarrierId? get() = if (servedElsewhere == null) carrierData?.activeTrackingCarrier else null
val Parcel.swissPostReady: Boolean get() = carrierData?.swissPostReady == true

/**
 * The day of a scan the carrier dated by its day alone, as a local calendar day. Its `occurredAt` then only places
 * it in order, from the start of that day in the carrier's zone. A status Peek saw at a check with no time from the
 * carrier (`observed`) is the check's day: its `occurredAt` is the check's time, not the carrier's.
 */
val TrackingEvent.calendarDay: Instant?
    get() = day?.let(DateParser::deliveryDate) ?: if (observed == true) {
        DateParser.date(occurredAt)?.let { seen ->
            val zone = ZoneId.systemDefault()
            seen.atZone(zone).toLocalDate().atStartOfDay(zone).toInstant()
        }
    } else null

/** The date to show for the scan: its day when it has no clock time, else its moment. */
val TrackingEvent.displayDate: Instant? get() = calendarDay ?: DateParser.date(occurredAt)

/** When the scan was, for an assistant (ISO 8601): its moment, or its day alone where the carrier gave no time ([calendarDay]). */
val TrackingEvent.statedTime: String
    get() = calendarDay?.atZone(ZoneId.systemDefault())?.toLocalDate()?.toString() ?: occurredAt

/** Whether the scan shows a time of day, which is the device's. */
val TrackingEvent.showsTime: Boolean get() = calendarDay == null && DateParser.date(occurredAt) != null

/**
 * The carrier's estimate, as it gives it and as a date, while the parcel is on its way and the estimate's last day has not
 * passed, as the web's `liveEstimate`.
 */
fun Parcel.liveEstimate(now: Instant = AppClock.now()): Pair<String, Instant>? {
    val value = expectedDelivery ?: return null
    val stage = currentStage
    if (stage?.isFinal == true || stage == TrackingStage.ReadyForPickup || stage == TrackingStage.FailedAttempt ||
        stage == TrackingStage.Exception || returnInProgress || openDeliveryRequest(now) != null
    ) return null
    val date = DateParser.deliveryDate(value) ?: return null
    val zone = ZoneId.systemDefault()
    if (date.atZone(zone).toLocalDate() < now.atZone(zone).toLocalDate()) return null
    return value to date
}

/**
 * The last day to collect a parcel waiting at its pickup point, where its carrier names one ([Parcel.pickupDeadline]) and
 * it has not passed, as the web's `lastDayToCollect`.
 */
fun Parcel.lastDayToCollect(now: Instant = AppClock.now()): LocalDate? {
    val value = pickupDeadline ?: return null
    if (isArchived || currentStage != TrackingStage.ReadyForPickup) return null
    val zone = ZoneId.systemDefault()
    val day = DateParser.deliveryDate(value)?.atZone(zone)?.toLocalDate() ?: return null
    return day.takeIf { it >= now.atZone(zone).toLocalDate() }
}

/** The day of a step the carrier dated by its day alone, as a local calendar day. */
val PlannedTrackingEvent.calendarDay: Instant? get() = day?.let(DateParser::deliveryDate)

/** The date to show for the step: its day when it has no clock time, else its moment. */
val PlannedTrackingEvent.displayDate: Instant? get() = calendarDay ?: DateParser.date(occurredAt)

/** Whether the step shows a time of day, which is the device's. */
val PlannedTrackingEvent.showsTime: Boolean get() = calendarDay == null && DateParser.date(occurredAt) != null

/** Foundation's `timeIntervalSince`: the seconds from `other` to this instant. */
internal fun Instant.timeIntervalSince(other: Instant): Double =
    (epochSecond - other.epochSecond) + (nano - other.nano) / 1_000_000_000.0

/**
 * A date's `fields` written in a pattern of FormatData.kt, as android/tools/FormatData.swift checked it against
 * Foundation: a run of one ASCII letter is a field, text between apostrophes is written as it is, and two apostrophes
 * are one. Its fields are those the tables' patterns use: the day, the month's two digits or its name, the year, the
 * hour of the day or of its half, the minutes and the day period.
 */
private fun foundationPattern(pattern: String, fields: FoundationDates.DateFields, format: FormatData.Language): String {
    val written = StringBuilder()
    var quoted = false
    var index = 0
    while (index < pattern.length) {
        val character = pattern[index]
        if (character == '\'') {
            if (pattern.getOrNull(index + 1) == '\'') {
                written.append('\'')
                index += 2
            } else {
                quoted = !quoted
                index++
            }
            continue
        }
        if (quoted || character !in 'a'..'z' && character !in 'A'..'Z') {
            written.append(character)
            index++
            continue
        }
        var end = index
        while (end < pattern.length && pattern[end] == character) end++
        val hour = fields.hour
        written.append(
            when (pattern.substring(index, end)) {
                "d" -> fields.dayOfMonth.toString()
                "M" -> fields.month.toString()
                "MM" -> fields.month.toString().padStart(2, '0')
                "MMM" -> format.months[fields.month - 1]
                "y" -> fields.yearOfEra.toString()
                "H" -> hour.toString()
                "h" -> (if (hour % 12 == 0) 12 else hour % 12).toString()
                "mm" -> fields.minute.toString().padStart(2, '0')
                "a" -> format.dayPeriods[if (hour < 12) 0 else 1]
                else -> error("No field ${pattern.substring(index, end)} in $pattern")
            },
        )
        index = end
    }
    return written.toString()
}

/** Foundation's `timeIntervalSinceReferenceDate`: the seconds since 2001-01-01, as a `Date` holds them and JSON writes them. */
internal val Instant.timeIntervalSinceReferenceDate: Double
    get() = (epochSecond - 978_307_200) + nano / 1_000_000_000.0

object DateParser {
    private val unparsed = Instant.MIN

    // Rendering asks for the same event timestamps repeatedly. Day-only estimates such as "2026-09-27" never parse
    // as timestamps, and are remembered as such.
    private val parsedDates = ConcurrentHashMap<String, Instant>()

    fun date(value: String): Instant? {
        parsedDates[value]?.let { return if (it == unparsed) null else it }
        val date = FoundationDates.internetDateTime(value, fractionalSeconds = true)
            ?: FoundationDates.internetDateTime(value, fractionalSeconds = false)
        if (parsedDates.size >= 4_096) parsedDates.clear()
        parsedDates[value] = date ?: unparsed
        return date
    }

    /** A timestamp, or the start of the local day a date names in its first ten characters. */
    fun deliveryDate(value: String): Instant? =
        // Days are local, so follow a time zone change while the app runs.
        date(value) ?: FoundationDates.day(value.characterPrefix(10), ZoneId.systemDefault())

    private val isoFormatter = DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm:ss'Z'", Locale.US).withZone(ZoneOffset.UTC)

    /**
     * ISO8601DateFormatter's default: whole seconds, in UTC. The formatter first takes the date to its nearest
     * millisecond, a half going up, so 0.9995 s past a second writes the next one.
     */
    fun isoString(date: Instant): String {
        val milliseconds = floor((date.timeIntervalSinceReferenceDate + 978_307_200.0) * 1000.0 + 0.5).toLong()
        return isoFormatter.format(Instant.ofEpochMilli(milliseconds))
    }
}

/**
 * Swift's `JSONEncoder`: the bytes the iPhone app writes for a value. Nil properties are left out (but for the types
 * in `typesEncodingNil`, whose own `encode(to:)` writes them as null), a UUID is its `uuidString` in capitals, `/` is
 * written `\/`, control characters are escaped and the rest written as it is (a lone surrogate, which a Swift String
 * cannot hold, as U+FFFD), and numbers as Swift prints a Double.
 * The keys follow the declaration unless sorted, by their Unicode scalars: Swift's own unsorted order is a hash order no
 * two runs share. With `swiftKeys` they are the Swift models' own names, which the iPhone app writes to its files: the
 * contract's snake_case names `convertFromSnakeCase` (`tracking_url` is `trackingUrl`), where the serial names are the
 * server's.
 */
class JsonEncoder(private val sortedKeys: Boolean = false, private val swiftKeys: Boolean = false) {
    fun <T> encode(serializer: SerializationStrategy<T>, value: T): ByteArray = encode(element(serializer, value))

    /** The tree [encode] writes for a value, for a file that adds keys of its own to it. */
    fun <T> element(serializer: SerializationStrategy<T>, value: T): JsonElement =
        tree.encodeToJsonElement(serializer, value).asSwiftWrites(serializer.descriptor)

    /** Writes a tree as it stands: its keys sorted if this encoder sorts them, but not renamed. */
    fun encode(element: JsonElement): ByteArray = StringBuilder().also { it.write(element) }.toString().toByteArray(Charsets.UTF_8)

    private fun JsonElement.asSwiftWrites(descriptor: SerialDescriptor): JsonElement = when {
        this is JsonObject && descriptor.kind == StructureKind.CLASS -> {
            val nil = descriptor.serialName.removeSuffix("?") in typesEncodingNil
            val fields = LinkedHashMap<String, JsonElement>()
            for (index in 0 until descriptor.elementsCount) {
                val name = descriptor.getElementName(index)
                val field = this[name]
                val key = if (swiftKeys) convertFromSnakeCase(name) else name
                if (field != null) fields[key] = field.asSwiftWrites(descriptor.getElementDescriptor(index)) else if (nil) fields[key] = JsonNull
            }
            JsonObject(fields)
        }
        this is JsonObject && descriptor.kind == StructureKind.MAP ->
            JsonObject(mapValues { it.value.asSwiftWrites(descriptor.getElementDescriptor(1)) })
        this is JsonArray && descriptor.kind == StructureKind.LIST -> JsonArray(map { it.asSwiftWrites(descriptor.getElementDescriptor(0)) })
        this is JsonPrimitive && isString && descriptor.serialName.removeSuffix("?") == UuidSerializer.descriptor.serialName ->
            JsonPrimitive(content.uppercase(Locale.ROOT))
        else -> this
    }

    private fun StringBuilder.write(element: JsonElement) {
        when (element) {
            is JsonObject -> {
                append('{')
                val keys = if (sortedKeys) element.keys.sortedWith(byScalars) else element.keys
                for ((index, key) in keys.withIndex()) {
                    if (index > 0) append(',')
                    quote(key)
                    append(':')
                    write(element.getValue(key))
                }
                append('}')
            }
            is JsonArray -> {
                append('[')
                for ((index, item) in element.withIndex()) {
                    if (index > 0) append(',')
                    write(item)
                }
                append(']')
            }
            is JsonPrimitive -> when {
                element.isString -> quote(element.content)
                element is JsonNull || element.content == "true" || element.content == "false" -> append(element.content)
                // Swift writes a Double's description, less a whole number's ".0".
                element.content.any { it == '.' || it == 'e' || it == 'E' } -> append(element.content.toDouble().swiftDescription().removeSuffix(".0"))
                else -> append(element.content)
            }
        }
    }

    private fun StringBuilder.quote(text: String) {
        append('"')
        for (char in text.wellFormed()) {
            when (char) {
                '"' -> append("\\\"")
                '\\' -> append("\\\\")
                '/' -> append("\\/")
                '\n' -> append("\\n")
                '\r' -> append("\\r")
                '\t' -> append("\\t")
                '\b' -> append("\\b")
                '\u000C' -> append("\\f")
                else -> if (char < ' ') append("\\u00").append(String.format(Locale.ROOT, "%02x", char.code)) else append(char)
            }
        }
        append('"')
    }

    companion object {
        /** `JSONEncoder.deliveryTracker`: keys sorted, as the API's requests go. */
        val deliveryTracker = JsonEncoder(sortedKeys = true)

        /** UTF-16 order puts the scalars above U+FFFF before U+E000 to U+FFFF; Swift does not. */
        private val byScalars = Comparator<String> { left, right ->
            var i = 0
            var j = 0
            while (i < left.length && j < right.length) {
                val a = left.scalarAt(i)
                val b = right.scalarAt(j)
                if (a != b) return@Comparator a.compareTo(b)
                i += Character.charCount(a)
                j += Character.charCount(b)
            }
            (left.length - i).compareTo(right.length - j)
        }

        private val tree = Json {
            encodeDefaults = true
            explicitNulls = false
        }
    }
}

/**
 * Foundation's `convertFromSnakeCase` on a key: "tracking_url" is "trackingUrl". The underscores at either end stay, a
 * key with none between its words is left as it is, the first word is lowercased and each word after it capitalized.
 */
internal fun convertFromSnakeCase(key: String): String {
    if ('_' !in key) return key
    val characters = key.characters()
    val first = characters.indexOfFirst { it != "_" }
    if (first < 0) return key
    var last = characters.size - 1
    while (last > first && characters[last] == "_") last--
    val words = mutableListOf<String>()
    val word = StringBuilder()
    for (character in characters.subList(first, last + 1)) {
        if (character != "_") {
            word.append(character)
        } else if (word.isNotEmpty()) {
            words += word.toString()
            word.setLength(0)
        }
    }
    if (word.isNotEmpty()) words += word.toString()
    if (words.size == 1) return key
    val joined = words[0].lowercased() + words.drop(1).joinToString("") { it.capitalizedWord() }
    return characters.subList(0, first).joinToString("") + joined + characters.subList(last + 1, characters.size).joinToString("")
}

/**
 * Foundation's `capitalized` on one word of a key: each run of letters starts with its capital and goes on in lower
 * case, so a digit or a dot starts another ("b2c" is "B2C"). Keys outside ASCII follow the JVM's case mappings.
 */
private fun String.capitalizedWord(): String {
    val result = StringBuilder(length)
    var inWord = false
    var index = 0
    while (index < length) {
        val scalar = codePointAt(index)
        val text = String(Character.toChars(scalar))
        result.append(
            when {
                inWord -> text.lowercase(Locale.ROOT)
                scalar == 0xDF -> "Ss"
                else -> String(Character.toChars(Character.toTitleCase(scalar)))
            },
        )
        val type = Character.getType(scalar).toByte()
        inWord = Character.isLetter(scalar) || (inWord && (type == Character.NON_SPACING_MARK || type == Character.COMBINING_SPACING_MARK))
        index += Character.charCount(scalar)
    }
    return result.toString()
}

/**
 * Swift's `DecodingError`, which says what could not be read without quoting it. kotlinx's own messages quote the
 * JSON they read, where a token, a proof or a name may be: none of it reaches a log or a crash report through this.
 */
class DecodingError : SerializationException("The data couldn’t be read because it isn’t in the correct format.")

/**
 * `JSONDecoder.deliveryTracker`: each key, `convertFromSnakeCase`, finds the property whose serial name converts to the
 * same, so the server's answers and what the iPhone app writes with its models' keys (`JsonEncoder`'s `swiftKeys`) read
 * alike. A key of no property is skipped, as the decoder skips it, and of two keys that convert alike the first is
 * read; the values are then read as ApiJson reads them. The keys of a map stay as they are, as the decoder leaves a
 * dictionary's. Data it cannot read throws a `DecodingError`.
 */
internal fun <T> decodeSwiftKeys(deserializer: DeserializationStrategy<T>, data: ByteArray): T =
    decoding(deserializer, data, ::convertFromSnakeCase)

/**
 * A JSON list read as `decodeSwiftKeys` reads it, each element on its own: nil for an element it cannot read, so one
 * that a model since changed (a field it now needs, a value it does not know) loses itself alone. Nil when the data is
 * no JSON list at all.
 */
internal fun <T : Any> decodeSwiftKeysEach(deserializer: DeserializationStrategy<T>, data: ByteArray): List<T?>? {
    val text = jsonText(data) ?: return null
    val document = try {
        ApiJson.parseToJsonElement(text)
    } catch (_: Exception) {
        return null
    }
    if (document !is JsonArray || !document.isJson) return null
    return document.map { element ->
        try {
            ApiJson.decodeFromJsonElement(deserializer, element.withSerialNames(deserializer.descriptor, ::convertFromSnakeCase))
        } catch (_: Exception) {
            null
        }
    }
}

/** `JSONDecoder()`: as `decodeSwiftKeys`, but each key must be the property's own serial name. */
internal fun <T> decodeJson(deserializer: DeserializationStrategy<T>, data: ByteArray): T = decoding(deserializer, data) { it }

private fun <T> decoding(deserializer: DeserializationStrategy<T>, data: ByteArray, key: (String) -> String): T {
    val text = jsonText(data) ?: throw DecodingError()
    return try {
        val document = ApiJson.parseToJsonElement(text)
        if (!document.isJson) throw DecodingError()
        ApiJson.decodeFromJsonElement(deserializer, document.withSerialNames(deserializer.descriptor, key))
    } catch (_: Exception) {
        throw DecodingError()
    }
}

// The tree takes any bare word, where the decoder refuses the whole document. Its scanner takes a number's characters
// without checking them, as a value nothing reads stays unread, and nothing else unquoted but true, false and null.
private val jsonNumber = Regex("[-0-9][0-9.eE+-]*")

private val JsonElement.isJson: Boolean
    get() = when (this) {
        is JsonObject -> values.all { it.isJson }
        is JsonArray -> all { it.isJson }
        is JsonPrimitive -> isString || this is JsonNull || content == "true" || content == "false" || jsonNumber.matches(content)
    }

private fun JsonElement.withSerialNames(descriptor: SerialDescriptor, key: (String) -> String): JsonElement = when {
    this is JsonObject && descriptor.kind == StructureKind.CLASS -> {
        val names = HashMap<String, Int>()
        for (index in 0 until descriptor.elementsCount) names[key(descriptor.getElementName(index))] = index
        val fields = LinkedHashMap<String, JsonElement>()
        for ((field, value) in this) {
            val index = names[key(field)] ?: continue
            val name = descriptor.getElementName(index)
            if (name !in fields) fields[name] = value.withSerialNames(descriptor.getElementDescriptor(index), key)
        }
        JsonObject(fields)
    }
    this is JsonObject && descriptor.kind == StructureKind.MAP ->
        JsonObject(mapValues { it.value.withSerialNames(descriptor.getElementDescriptor(1), key) })
    this is JsonArray && descriptor.kind == StructureKind.LIST -> JsonArray(map { it.withSerialNames(descriptor.getElementDescriptor(0), key) })
    // A number or a Bool in quotes is a string to JSONDecoder, where ApiJson would read what the quotes hold.
    this is JsonPrimitive && isString && descriptor.kind is PrimitiveKind && descriptor.kind != PrimitiveKind.STRING ->
        throw SerializationException("Expected ${descriptor.serialName}, found a string.")
    else -> this
}

/** The failures' copy for a carrier the catalog gives no page (`NO_WEBSITE_FAILURES`): none sends the reader to its website. */
private val NO_WEBSITE_FAILURES = mapOf(
    "detail.trackingUnavailable" to "detail.trackingUnavailableNoWebsite",
    "tracking.failure.challenge" to "tracking.failure.challengeNoWebsite",
    "tracking.failure.input" to "tracking.failure.inputNoWebsite",
)
