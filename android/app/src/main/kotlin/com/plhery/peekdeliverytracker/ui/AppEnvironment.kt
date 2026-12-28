package com.plhery.peekdeliverytracker.ui

import android.content.res.Configuration
import android.content.res.Resources
import android.icu.util.ULocale
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalResources
import androidx.compose.ui.platform.LocalUriHandler
import androidx.compose.ui.platform.UriHandler
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.compose.LocalLifecycleOwner
import androidx.lifecycle.repeatOnLifecycle
import com.plhery.peekdeliverytracker.core.AppClock
import com.plhery.peekdeliverytracker.core.AppLanguage
import com.plhery.peekdeliverytracker.core.DistanceUnit
import com.plhery.peekdeliverytracker.core.Localizer
import com.plhery.peekdeliverytracker.core.WeightUnit
import com.plhery.peekdeliverytracker.ui.theme.PeekTheme
import com.plhery.peekdeliverytracker.ui.theme.PeekTypography
import com.plhery.peekdeliverytracker.ui.theme.ProvideDynamicTypeSize
import java.time.Duration
import java.time.Instant
import java.time.ZoneId
import kotlinx.coroutines.delay

/**
 * The app's copy, the iPhone's `@EnvironmentObject var localizer`: AppContainer's localizer, with the `android`
 * variant, for everything inside [ProvideLocalizer].
 */
val LocalLocalizer = staticCompositionLocalOf<Localizer> { error("No Localizer: wrap the content in ProvideLocalizer") }

/** The localizer's language as it changes, so what is written in it is written again. */
val LocalLanguage = compositionLocalOf { AppLanguage.En }

/**
 * Whether the localizer writes times on a 24-hour clock, as it changes: what writes a time with the localizer reads it,
 * so the time is written again.
 */
val LocalUse24HourTime = compositionLocalOf { true }

/** The unit the localizer writes distances in, as it changes, so the distances are written again. */
val LocalDistanceUnit = compositionLocalOf { DistanceUnit.Kilometres }

/** The unit the localizer writes weights in, as it changes, so the weights are written again. */
val LocalWeightUnit = compositionLocalOf { WeightUnit.Kilograms }

/**
 * `localizer`, its language, its clock and its distance and weight units for `content`, with the fonts spaced for the language
 * ([PeekTypography]).
 */
@Composable
fun ProvideLocalizer(localizer: Localizer, content: @Composable () -> Unit) {
    val language by localizer.languageFlow.collectAsState()
    val use24HourTime by localizer.use24HourTimeFlow.collectAsState()
    val distanceUnit by localizer.distanceUnitFlow.collectAsState()
    val weightUnit by localizer.weightUnitFlow.collectAsState()
    CompositionLocalProvider(
        LocalLocalizer provides localizer,
        LocalLanguage provides language,
        LocalUse24HourTime provides use24HourTime,
        LocalDistanceUnit provides distanceUnit,
        LocalWeightUnit provides weightUnit,
    ) {
        ProvideDynamicTypeSize(PeekTheme.dynamicTypeSize, language, content)
    }
}

/**
 * The platform's resources in the app's language rather than the phone's, for the words the app takes from Material:
 * on a phone set to a language Peek doesn't speak, or with another language picked in Settings, they would otherwise
 * be in the phone's language beside the app's words.
 */
@Composable
fun appLanguageResources(): Resources {
    val context = LocalContext.current
    val resources = LocalResources.current
    val configuration = LocalConfiguration.current
    val language = LocalLanguage.current
    return remember(context, resources, configuration, language) {
        val phone = configuration.locales[0]
        if (phone != null && AppLanguage.fromTag(phone.toLanguageTag()) == language) {
            resources
        } else {
            // With its likely region: a language alone takes Material's pseudo-locale (en-XC) before its own words.
            val locale = ULocale.addLikelySubtags(ULocale.forLocale(language.locale)).toLocale()
            context.createConfigurationContext(Configuration(configuration).apply { setLocale(locale) }).resources
        }
    }
}

/**
 * The links of everything inside, opened as the iPhone's `openURL` opens them: by the app the phone opens them with,
 * and nothing where no app does (no browser, or none enabled), where Compose's own handler throws and the app closes.
 */
@Composable
fun ProvideLinks(content: @Composable () -> Unit) {
    val links = LocalUriHandler.current
    CompositionLocalProvider(LocalUriHandler provides remember(links) { QuietUriHandler(links) }, content = content)
}

private class QuietUriHandler(private val links: UriHandler) : UriHandler {
    override fun openUri(uri: String) {
        try {
            links.openUri(uri)
        } catch (_: IllegalArgumentException) {
            // No app on the phone opens it.
        }
    }
}

/**
 * The time a screen reads for what it says about now ("today", an automatic carrier change still shown): `Date()` on
 * the iPhone. Tests give a fixed one.
 */
val LocalNow = staticCompositionLocalOf<() -> Instant> { AppClock::now }

/**
 * [LocalNow] as another function once the day or the time zone is another, for the whole window to provide in its place:
 * what says "today", a date or an hour is drawn again then, though nothing else about it changed. The day is looked at as
 * the app comes back, and at each midnight while it shows.
 */
@Composable
internal fun rememberDayClock(): () -> Instant {
    val now = LocalNow.current
    fun today() = ZoneId.systemDefault().let { now().atZone(it).toLocalDate() to it }
    var day by remember(now) { mutableStateOf(today()) }
    val lifecycle = LocalLifecycleOwner.current.lifecycle
    LaunchedEffect(now, lifecycle) {
        lifecycle.repeatOnLifecycle(Lifecycle.State.STARTED) {
            while (true) {
                day = today()
                val (date, zone) = day
                // To the next midnight there, or the day's first moment where the clocks skip it, and just past it.
                delay(Duration.between(now(), date.plusDays(1).atStartOfDay(zone).toInstant()).toMillis().coerceAtLeast(0) + 20)
            }
        }
    }
    return remember(now, day) { { now() } }
}
