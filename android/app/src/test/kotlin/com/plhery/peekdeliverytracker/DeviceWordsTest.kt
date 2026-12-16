package com.plhery.peekdeliverytracker

import com.plhery.peekdeliverytracker.core.ExtensionLocalizer
import java.io.File
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * scripts/native-localization.mjs's rule for the iPad and the Mac, for Android: copy the app shows that names the
 * iPhone, an Apple app or Apple's names for the home screen needs a `.android` variant in every language, which the
 * app's Localizer reads instead. "Continue with Apple" stays: it is Apple's sign-in on Android too.
 */
class DeviceWordsTest {
    private val catalogs = ExtensionLocalizer.bundledDictionaries
    private val apple = Regex("""iPhon|iPad|\bMac(?:u|a)?\b|App Store|Safari|iCloud|Home Screen|Lock Screen|Dynamic Island|Live Activit""")

    // Copy the store keeps for what only an iPhone has, which Android never shows: Settings shows Live Activities'
    // message only where it offers them (`ParcelStore.offersLiveActivities`), and Android has none.
    private val iPhoneOnlyKeys = setOf("liveActivity.systemDisabled")

    // Copy about iCloud Mail, the mail service, which an Android reader may use too: its link opens it on the web, and
    // the setting it lacks there is in iCloud's settings on an Apple device, whichever phone reads the steps.
    private val mailServiceKeys = setOf("inbox.icloud.link", "inbox.icloud.noMail")

    // iOS's accessibility identifiers, which the app's test tags carry: hooks for tests, not copy. The iOS generator
    // skips `.accessibilityIdentifier` for the same reason.
    private val identifiers = setOf(
        "welcome.field", "welcome.paste", "welcome.signIn", "welcome.settings", "welcome.openParcel", "auth.card", "auth.demo",
        "auth.server", "friends.signIn", "friends.demoSignIn",
        "friends.invitationURL", "notifications.prompt", "notifications.prompt.error", "notifications.prompt.enable",
        "notifications.prompt.dismiss", "detail.emailOffer", "detail.emailOffer.on", "detail.emailOffer.error",
        "detail.emailOffer.turnOn", "detail.emailOffer.notNow",
    )

    // SF Symbols' names that start as a key does: pictures, not copy.
    private val symbols = setOf("note.text", "note.text.badge.plus", "server.rack")

    /** The keys the Kotlin sources of the app and its core name, found as the iOS generator finds them in Swift. */
    private fun referencedKeys(): Set<String> {
        val module = File(System.getProperty("user.dir"))
        val sources = listOf(module.resolve("src/main/kotlin"), module.resolve("../core/src/main/kotlin"))
            .flatMap { directory -> directory.walk().filter { it.extension == "kt" }.toList() }
        assertTrue("No Kotlin sources under $module", sources.size > 10)
        val prefixes = catalogs.getValue("en").keys.map { it.substringBefore('.') }.toSet()
        val key = Regex(""""([a-z][A-Za-z0-9_-]*(?:\.[A-Za-z0-9_-]+)+)"""")
        return sources.flatMap { file -> key.findAll(file.readText()).map { it.groupValues[1] } }
            .filter { it.substringBefore('.') in prefixes && it !in identifiers && it !in symbols }
            .toSet()
    }

    @Test
    fun everyKeyTheAppNamesIsInTheCatalog() {
        val missing = referencedKeys().filter { it !in catalogs.getValue("en") }
        assertEquals("Keys missing from Localization.json", emptyList<String>(), missing.sorted())
    }

    @Test
    fun copyNamingTheIPhoneHasAnAndroidVariantInEveryLanguage() {
        val keys = referencedKeys().filter { !it.endsWith(".android") && it !in iPhoneOnlyKeys && it !in mailServiceKeys }
        assertTrue(keys.contains("native.notificationsDenied"))
        val withoutVariant = keys
            .filter { key -> catalogs.values.any { catalog -> catalog[key]?.let(apple::containsMatchIn) == true } }
            .filter { key -> !catalogs.values.all { catalog -> catalog["$key.android"] != null } }
        assertEquals("Give these keys an .android variant", emptyList<String>(), withoutVariant.sorted())
    }

    @Test
    fun theAndroidVariantsNameNoAppleDevice() {
        for ((language, catalog) in catalogs) {
            for ((key, text) in catalog.filterKeys { it.endsWith(".android") }) {
                assertTrue("$language.$key: $text", !apple.containsMatchIn(text))
            }
        }
    }
}
