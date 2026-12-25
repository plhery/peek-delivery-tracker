import com.android.build.api.variant.BuildConfigField
import java.io.FilterReader
import java.io.Reader
import java.net.URI
import java.util.Properties
import java.util.UUID

plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.compose)
    alias(libs.plugins.roborazzi)
    // Writes the app functions' service and schema (src/play/…/platform/PeekAppFunctions.kt).
    alias(libs.plugins.ksp)
}

/** The settings of the xcconfig at `path` (from android/, or absolute), by name; null where it can't be read. */
fun xcconfigSettings(path: String): Map<String, String>? =
    providers.fileContents(rootProject.layout.projectDirectory.file(path)).asText.orNull?.lines()
        ?.map { it.trim() }
        ?.filter { '=' in it && !it.startsWith("//") && !it.startsWith("#") }
        // `$()` is empty, which keeps `//` in a URL from starting a comment.
        ?.associate { it.substringBefore('=').trim() to it.substringAfter('=').substringBefore("//").trim().replace("$()", "") }

/** `value` as a Java string literal, for a BuildConfig field. */
fun javaString(value: String): String = "\"${value.replace("\\", "\\\\").replace("\"", "\\\"")}\""

// The iPhone build's configuration: ios/Configuration/Shared.xcconfig, then a developer's own Local.xcconfig (git
// ignores it), so both apps talk to the same server with the same switches. Only public client settings live there.
val xcconfig: Map<String, String> = listOf("Shared.xcconfig", "Local.xcconfig")
    .map { xcconfigSettings("../ios/Configuration/$it").orEmpty() }
    .reduce { shared, local -> shared + local }

// A release's server settings, from the xcconfig the Gradle property `peek.releaseXcconfig` names: Google Play's, with
// its Firebase keys, outside the repository, and F-Droid's, fdroid/release.xcconfig. They override the release build
// type's alone, over the iPhone build's. A fresh checkout has no Local.xcconfig, and a release built from it without
// them would ship the demo.
val releaseXcconfig: String? = providers.gradleProperty("peek.releaseXcconfig").orNull
val releaseRead: Map<String, String>? = releaseXcconfig?.let { xcconfigSettings(it) }
val releaseOverrides: Map<String, String> = releaseRead.orEmpty()
val releaseSettings: Map<String, String> = xcconfig + releaseOverrides

/** Whether `value` is an http(s) address with a host, which AppConfiguration takes as the sign-in service's. */
fun serviceUrl(value: String?): Boolean =
    runCatching { URI(value.orEmpty()) }.getOrNull()?.let { it.scheme in setOf("https", "http") && !it.host.isNullOrEmpty() } == true

/**
 * Why a release would not reach the server or let anyone sign in, as scripts/upload-ios-app.sh refuses an iPhone build:
 * its settings need `SDT_USE_API = YES`, a Supabase URL and its publishable key, which the app signs in with
 * (`AppConfiguration.authenticationConfigured`). Empty when they have all three.
 */
val releaseRefusal: String = when {
    releaseXcconfig != null && releaseRead == null -> "peek.releaseXcconfig names $releaseXcconfig, which can't be read"
    releaseSettings["SDT_USE_API"] != "YES" || !serviceUrl(releaseSettings["SDT_SUPABASE_URL"]) ||
        releaseSettings["SDT_SUPABASE_PUBLISHABLE_KEY"].isNullOrEmpty() ->
        "A release must connect the app to the server: name an xcconfig with SDT_USE_API = YES, SDT_SUPABASE_URL and " +
            "SDT_SUPABASE_PUBLISHABLE_KEY in -Ppeek.releaseXcconfig=<path> (android/README.md)"
    else -> ""
}

/**
 * Google Play's upload key, from the properties file the Gradle property `peek.uploadProperties` names, outside the
 * repository: `storeFile` (absolute, or from the properties file's folder), `storePassword`, `keyAlias` and
 * `keyPassword`. Null without it, and the release stays unsigned. Its values are never shown.
 */
class UploadKey(val storeFile: File, val storePassword: String, val keyAlias: String, val keyPassword: String)

val uploadKey: UploadKey? = providers.gradleProperty("peek.uploadProperties").orNull?.let { path ->
    val file = rootProject.layout.projectDirectory.file(path)
    val text = providers.fileContents(file).asText.orNull ?: throw GradleException("peek.uploadProperties names $path, which can't be read")
    val properties = Properties().apply { load(text.reader()) }
    fun value(key: String): String =
        properties.getProperty(key)?.takeIf { it.isNotEmpty() } ?: throw GradleException("peek.uploadProperties' file has no $key")
    UploadKey(file.asFile.parentFile.resolve(value("storeFile")), value("storePassword"), value("keyAlias"), value("keyPassword"))
}

/** The settings AppConfiguration reads, by their Info.plist keys (ios/PeekDeliveryTracker/Info.plist). */
val iosSettings = mapOf(
    "SDTUseAPI" to "SDT_USE_API",
    "SDTAPIBaseURL" to "SDT_API_BASE_URL",
    "SDTSupabaseURL" to "SDT_SUPABASE_URL",
    "SDTSupabasePublishableKey" to "SDT_SUPABASE_PUBLISHABLE_KEY",
    "SDTGoogleAuthEnabled" to "SDT_GOOGLE_AUTH_ENABLED",
    "SDTAppleAuthEnabled" to "SDT_APPLE_AUTH_ENABLED",
    "SDTEmailOTPEnabled" to "SDT_EMAIL_OTP_ENABLED",
    "SDTAppGroupIdentifier" to "SDT_APP_GROUP_IDENTIFIER",
    "SDTLinkHosts" to "SDT_LINK_HOSTS",
    "SDTOIDCProvider" to "SDT_OIDC_PROVIDER",
    "SDTOIDCName" to "SDT_OIDC_NAME",
)

/**
 * Firebase Cloud Messaging's settings, which Google Play's build starts Firebase with (src/play/…/platform/
 * FirebasePush.kt), by their BuildConfig names: Android's alone, from the same xcconfigs, and empty in Shared.xcconfig.
 * A build without all four has no pushes. The Firebase project's Android app gives them (android/README.md); no google-services.json is read.
 */
val firebaseSettings = mapOf(
    "SDTFirebaseProjectID" to "SDT_FIREBASE_PROJECT_ID",
    "SDTFirebaseAppID" to "SDT_FIREBASE_APP_ID",
    "SDTFirebaseAPIKey" to "SDT_FIREBASE_API_KEY",
    "SDTFirebaseSenderID" to "SDT_FIREBASE_SENDER_ID",
)

/**
 * The languages the app speaks, Localization.json's, as the iPhone's .lproj folders name them, each with the resource
 * folder its words go in (systemStrings), English the default one.
 */
val appLanguages = mapOf(
    "en" to "", "de" to "de", "fr" to "fr", "it" to "it", "es" to "es", "pt" to "pt", "pt-br" to "pt-rBR",
    "pl" to "pl", "ru" to "ru", "zh" to "b+zh+Hans", "uk" to "uk",
)

android {
    namespace = "com.plhery.peekdeliverytracker"
    compileSdk = 37
    compileSdkMinor = 1

    defaultConfig {
        applicationId = "com.plhery.peekdeliverytracker"
        minSdk = 31
        targetSdk = 37
        versionCode = 47
        // Android numbers its versions on its own, apart from the iPhone's MARKETING_VERSION; versionCode goes up by one
        // with each build sent to Google Play.
        versionName = "1.1.53"
        // What only a device can show (src/androidTest): the WebView's own engine behind the browser check.
        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
        // The iPhone build's settings, under the names its Info.plist gives them (AppConfiguration.from), and Firebase's.
        for ((key, setting) in iosSettings + firebaseSettings) {
            buildConfigField("String", key, javaString(xcconfig[setting].orEmpty()))
        }
        // The hosts whose /p/ links open the parcel's sheet, as the iPhone's associated domains name them.
        manifestPlaceholders["linkHost"] = xcconfig["SDT_ASSOCIATED_DOMAIN"].orEmpty().removePrefix("applinks:")
        manifestPlaceholders["linkHostLegacy"] = xcconfig["SDT_ASSOCIATED_DOMAIN_LEGACY"].orEmpty().removePrefix("applinks:")
    }

    // Google Play's build, with Google's libraries (Firebase Cloud Messaging, Play In-App Review, ML Kit's barcode
    // model), and F-Droid's, with none (src/play, src/fdroid): the same app on the same version, whose notifications
    // come through UnifiedPush or the inbox it reads (android/README.md).
    flavorDimensions += "store"
    productFlavors {
        create("play") {
            dimension = "store"
            isDefault = true
            // Which store the statistics' events say the app came from (Device.store).
            buildConfigField("String", "STORE", "\"play\"")
        }
        create("fdroid") {
            dimension = "store"
            buildConfigField("String", "STORE", "\"fdroid\"")
        }
    }

    // No dependency report in an APK, which F-Droid can't read and which would keep its build from matching ours; Google
    // Play reads the bundle's.
    dependenciesInfo {
        includeInApk = false
    }

    // Every language in each install from Google Play: the words the app takes from Material come in the app's language
    // (ui/AppEnvironment.kt), which needn't be one of the phone's, whose words alone Play would otherwise install.
    bundle {
        language {
            enableSplit = false
        }
    }

    signingConfigs {
        uploadKey?.let { key ->
            create("upload") {
                storeFile = key.storeFile
                storePassword = key.storePassword
                keyAlias = key.keyAlias
                keyPassword = key.keyPassword
            }
        }
    }

    buildTypes {
        // What goes on Google Play: shrunk, signed with the upload key where one is named (Play App Signing signs it
        // again with the app's own key, which Google holds), and talking to the server the release settings name.
        getByName("release") {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
            signingConfig = signingConfigs.findByName("upload")
            for ((key, setting) in iosSettings + firebaseSettings) {
                releaseOverrides[setting]?.let { buildConfigField("String", key, javaString(it)) }
            }
            // Its links' hosts from the same settings as the server and the earlier hosts it opens links from.
            manifestPlaceholders["linkHost"] = releaseSettings["SDT_ASSOCIATED_DOMAIN"].orEmpty().removePrefix("applinks:")
            manifestPlaceholders["linkHostLegacy"] = releaseSettings["SDT_ASSOCIATED_DOMAIN_LEGACY"].orEmpty().removePrefix("applinks:")
        }
        // What :baselineprofile's macrobenchmarks measure: the release as it is shrunk, signed with the debug key so
        // an emulator takes it, and profileable (src/benchmark).
        create("benchmark") {
            initWith(getByName("release"))
            signingConfig = signingConfigs.getByName("debug")
            matchingFallbacks += "release"
        }
        // The same unshrunk, which the baseline profile is collected from: its rules name the classes as written, and
        // R8 rewrites them as it shrinks a release.
        create("nonMinifiedBenchmark") {
            initWith(getByName("benchmark"))
            isMinifyEnabled = false
            isShrinkResources = false
        }
    }

    buildFeatures {
        compose = true
        buildConfig = true
    }

    androidResources {
        // The map's detail pack is mapped into memory as it is (WorldDetailPacks), which a compressed asset can't be.
        noCompress += "pack"
        // Libraries' words only in the languages the app speaks rather than in some eighty, all of which every install
        // from Google Play carries (bundle above): a phone set to another language gets the app in one of these
        // (AppLanguage), and the libraries' words now come in it too. A bare language keeps its script's folder
        // (b+zh+Hans) but none of its regions', so those the app and its libraries have are named.
        localeFilters += appLanguages.keys.map { it.substringBefore('-') }.distinct() + listOf(
            "en-rAU", "en-rCA", "en-rGB", "en-rIN", "es-rUS", "fr-rCA", "pt-rBR", "pt-rPT", "zh-rCN", "zh-rHK", "zh-rTW",
        )
    }

    packaging {
        resources {
            // :core's copy of the shared data; the app reads the assets below instead.
            excludes += "peek/**"
            // Libraries' files nothing in the app opens: protobuf's schema sources, which its runtime never reads, the
            // built-ins only kotlin-reflect reads, and the probes only the coroutines debug agent reads.
            excludes += listOf("**/*.proto", "**/*.kotlin_builtins", "DebugProbesKt.bin")
        }
    }

    sourceSets {
        // The stores in memory, the demo's parcels and the root host the JVM tests draw on, which the device tests
        // draw the same screens with (src/sharedTest).
        for (tests in listOf("test", "androidTest")) {
            named(tests) { kotlin.directories += "src/sharedTest/kotlin" }
        }
        named("nonMinifiedBenchmark") { manifest.srcFile("src/benchmark/AndroidManifest.xml") }
    }

    testOptions {
        // Robolectric reads the app's manifest, resources and assets.
        unitTests.isIncludeAndroidResources = true
        unitTests.all {
            // Robolectric's newest Android sets up its shared memory through FileDescriptor's internals.
            it.jvmArgs("--add-exports=java.base/jdk.internal.access=ALL-UNNAMED", "--add-opens=java.base/java.io=ALL-UNNAMED")
            // Screenshots draw through Android's own renderer (Roborazzi).
            it.systemProperty("robolectric.pixelCopyRenderMode", "hardware")
            // In Zurich's time, as the screenshots were taken, whatever the computer's zone; TestPeekApplication stops the
            // clock.
            it.systemProperty("user.timezone", "Europe/Zurich")
            // Every test runs in one JVM, and an iPad-sized screenshot compares images of 20 MB and more: Gradle's
            // default 512 MB runs out.
            it.maxHeapSize = "2g"
            // Robolectric unpacks a folder for each test and deletes them only as the JVM exits, 10 seconds at most: a full
            // run left thousands in the computer's temporary folder. Each run has a folder of its own, emptied before it
            // and after it.
            val unpacked = it.temporaryDir.resolve("unpacked")
            it.jvmArgumentProviders.add(TemporaryFolder(unpacked))
            it.doFirst { unpacked.deleteRecursively(); unpacked.mkdirs() }
            it.doLast { unpacked.deleteRecursively() }
            // A failed test's message shows in the build's log, CI's included, not only in its report.
            it.testLogging.exceptionFormat = org.gradle.api.tasks.testing.logging.TestExceptionFormat.FULL
        }
    }
}

/** The JVM's temporary folder, whose path is no input of the tests: the build cache serves every checkout. */
class TemporaryFolder(@get:Internal val folder: File) : CommandLineArgumentProvider {
    override fun asArguments() = listOf("-Djava.io.tmpdir=${folder.path}")
}

kotlin {
    jvmToolchain(21)
}

roborazzi {
    // The baselines, recorded with recordRoborazziDebug and checked with verifyRoborazziDebug.
    outputDir.set(file("src/test/snapshots"))
}

// The data the iPhone app bundles, as assets under peek/: the files :core syncs from ios/PeekDeliveryTracker/Resources
// (see core/build.gradle.kts) and its committed country names. SharedResources reads them through the AssetManager.
val coreSharedResources by configurations.creating {
    isCanBeConsumed = false
    isCanBeResolved = true
}

val sharedAssets = tasks.register<Sync>("sharedAssets") {
    from(coreSharedResources) {
        exclude("peek/ContractFixtures.json")
    }
    from(rootDir.resolve("core/src/main/resources")) {
        include("peek/CountryNames.json")
    }
    // Without the spaces that lay the files out for people to read, some 3 MB of them.
    filesMatching("**/*.json") { filter(CompactJson::class.java) }
    filteringCharset = "UTF-8"
    // Gradle sees the files a Sync copies, not its filters: the filter's code, so a change to it copies them again.
    val filter = CompactJson::class.java
    val filterCode = filter.getResource("${filter.name.substringAfterLast('.')}.class")!!.readBytes()
    inputs.property("filter", filterCode.contentHashCode())
}

/**
 * JSON without the whitespace between its tokens: strings, the one place where it counts, pass through as they are, and
 * JSON keeps line breaks out of them.
 */
class CompactJson(input: Reader) : FilterReader(input) {
    private var inString = false
    private var escaped = false

    override fun read(): Int {
        while (true) {
            val char = super.read()
            when {
                char == -1 -> return -1
                inString -> {
                    when {
                        escaped -> escaped = false
                        char == '\\'.code -> escaped = true
                        char == '"'.code -> inString = false
                    }
                    return char
                }
                char == ' '.code || char == '\n'.code || char == '\r'.code || char == '\t'.code -> continue
                else -> {
                    if (char == '"'.code) inString = true
                    return char
                }
            }
        }
    }

    override fun read(buffer: CharArray, offset: Int, length: Int): Int {
        var count = 0
        while (count < length) {
            val char = read()
            if (char == -1) return if (count == 0) -1 else count
            buffer[offset + count++] = char.toChar()
        }
        return count
    }
}

// The contract fixtures feed only the debug previews (ParcelLinkStore.debugPreview), so only debug builds carry them.
val debugSharedAssets = tasks.register<Sync>("debugSharedAssets") {
    from(coreSharedResources) {
        include("peek/ContractFixtures.json")
    }
}

/**
 * The words Android shows for the app outside it, as resources written at build time from the shared copy
 * (Localization.json) in each language the app speaks, so that a change of copy reaches them as it reaches the
 * iPhone's InfoPlist.strings: [strings] names each resource and its key, [qualifiers] each language's resource folder,
 * English the default one, and the task fails for a language of the copy without one. Nothing of it is committed.
 */
open class SystemStrings @Inject constructor(objects: ObjectFactory) : DefaultTask() {
    @get:InputFiles
    @get:PathSensitive(PathSensitivity.RELATIVE)
    val sharedResources: ConfigurableFileCollection = objects.fileCollection()

    @get:Input
    val strings: MapProperty<String, String> = objects.mapProperty(String::class.java, String::class.java)

    @get:Input
    val qualifiers: MapProperty<String, String> = objects.mapProperty(String::class.java, String::class.java)

    @get:OutputDirectory
    val outputDirectory: DirectoryProperty = objects.directoryProperty()

    @TaskAction
    fun write() {
        val file = sharedResources.asFileTree.matching { include("peek/Localization.json") }.singleFile
        @Suppress("UNCHECKED_CAST")
        val copy = groovy.json.JsonSlurper().parse(file, "UTF-8") as Map<String, Map<String, String>>
        // A language the copy gains needs its folder here, or the app would name itself in English in it.
        val unplaced = copy.keys - qualifiers.get().keys
        if (unplaced.isNotEmpty()) throw GradleException("systemStrings has no resource folder for ${unplaced.joinToString()} in Localization.json")
        val output = outputDirectory.get().asFile
        output.deleteRecursively()
        for ((language, qualifier) in qualifiers.get()) {
            val values = copy[language] ?: throw GradleException("Localization.json has no $language")
            val folder = output.resolve(if (qualifier.isEmpty()) "values" else "values-$qualifier").apply { mkdirs() }
            val lines = strings.get().map { (name, key) ->
                val text = values[key] ?: copy.getValue("en")[key] ?: throw GradleException("Localization.json has no $key")
                "    <string name=\"$name\">${resourceText(text)}</string>"
            }
            folder.resolve("system_strings.xml").writeText(
                "<?xml version=\"1.0\" encoding=\"utf-8\"?>\n<resources>\n${lines.joinToString("\n")}\n</resources>\n",
            )
        }
    }

    /** `text` as a string resource holds it: aapt's escapes, then XML's. */
    private fun resourceText(text: String): String {
        val escaped = text.replace("\\", "\\\\").replace("'", "\\'").replace("\"", "\\\"").replace("\n", "\\n")
            .let { if (it.startsWith("@") || it.startsWith("?")) "\\$it" else it }
        return escaped.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
    }
}

val systemStrings = tasks.register<SystemStrings>("systemStrings") {
    sharedResources.from(coreSharedResources)
    // The share target's name, `CFBundleDisplayName` of the iPhone's ShareExtension.
    strings.put("share_title", "shareExtension.title")
    // The widget's name and description in the widget gallery, the iPhone's ParcelListWidget's (`configurationDisplayName`,
    // `description`).
    strings.put("widget_gallery_name", "widget.listGalleryName")
    strings.put("widget_gallery_description", "widget.listGalleryDescription")
    // The "Add a parcel" shortcut on the app's icon (res/xml/shortcuts.xml), the iPhone's AddParcelIntent's title.
    strings.put("shortcut_add_parcel", "appIntents.addParcel")
    // What the system says an assistant can do with the app's functions (src/play/res/xml/app_metadata.xml).
    strings.put("app_functions_description", "appFunctions.description")
    qualifiers.putAll(appLanguages)
    outputDirectory.set(layout.buildDirectory.dir("generated/systemStrings"))
}

/**
 * The iPhone widget's sample, which its tests draw into its widget's folder (WidgetSample): the demo's next deliveries
 * in each language and their cards' pictures, which the widget's screenshots set beside this app's. The tests read it
 * from their resources; the app doesn't ship it.
 */
val widgetSample: Directory = rootProject.layout.projectDirectory.dir("../ios/DeliveryWidgetExtension/WidgetSample")

val widgetSampleAssets = tasks.register<Sync>("widgetSampleAssets") {
    from(widgetSample) {
        into("WidgetSample")
    }
}

/**
 * Stops a bundle or APK for Google Play that would ship the demo ([releaseRefusal]) before any of it is built. The
 * release variant's other tasks, such as its lint, don't wait for it.
 */
open class ReleaseSettingsCheck @Inject constructor(objects: ObjectFactory) : DefaultTask() {
    /** Why the release settings would not reach the server; empty when they would. */
    @get:Input
    val refusal: Property<String> = objects.property(String::class.java)

    @TaskAction
    fun check() {
        refusal.get().takeIf { it.isNotEmpty() }?.let { throw GradleException(it) }
    }
}

val releaseSettingsCheck = tasks.register<ReleaseSettingsCheck>("checkReleaseSettings") {
    refusal.set(releaseRefusal)
}
tasks.named { Regex("(bundle|assemble)(Play|Fdroid)?Release").matches(it) }.configureEach { dependsOn(releaseSettingsCheck) }
// Each release variant's first task, which all its building waits for.
tasks.named { Regex("pre(Play|Fdroid)ReleaseBuild").matches(it) }.configureEach { mustRunAfter(releaseSettingsCheck) }

// The tasks CI and the docs name from before the two builds: Google Play's unit tests and screenshots, which F-Droid's
// share but for its own (testFdroidDebugUnitTest), and both builds' lint.
for ((alias, task) in listOf("test" to "UnitTest", "verifyRoborazzi" to "", "recordRoborazzi" to "", "compareRoborazzi" to "")) {
    tasks.register("${alias}Debug$task") { dependsOn("${alias}PlayDebug$task") }
}
tasks.register("lintDebug") { dependsOn("lintPlayDebug", "lintFdroidDebug") }

// Google Play's release APK also where it was before the two builds, which CI's release check opens
// (scripts/release-smoke.sh).
val playReleaseApk = tasks.register<Copy>("playReleaseApk") {
    from(layout.buildDirectory.dir("outputs/apk/play/release")) {
        include("app-play-release.apk", "app-play-release-unsigned.apk")
        rename { "app-release.apk" }
    }
    into(layout.buildDirectory.dir("outputs/apk/release"))
}
tasks.named { it == "assemblePlayRelease" }.configureEach { finalizedBy(playReleaseApk) }

/**
 * Google Play's crash reports (src/play/…/platform/CrashReports.kt) go to the Sentry project whose DSN
 * `SDT_CRASH_REPORTS_DSN` names, as the iPhone's do: a release's from its settings, a debug build's only with
 * `-Ppeek.crashReports=true`, so a crash while developing opens no issue, and the benchmarks' never.
 */
val debugCrashReports: Boolean = providers.gradleProperty("peek.crashReports").orNull == "true"

fun crashReportsDsn(buildType: String?): String = when (buildType) {
    "release" -> releaseSettings["SDT_CRASH_REPORTS_DSN"]
    "debug" -> xcconfig["SDT_CRASH_REPORTS_DSN"]?.takeIf { debugCrashReports }
    else -> null
}.orEmpty()

/**
 * The ID a release's R8 mapping goes to Sentry under (scripts/upload-app-symbols.sh), which its reports name: one for
 * each version, as Google Play takes each versionCode once.
 */
val crashReportsMappingId: String =
    UUID.nameUUIDFromBytes("${android.defaultConfig.applicationId}@${android.defaultConfig.versionName}+${android.defaultConfig.versionCode}".toByteArray())
        .toString()

// Beside the release's mapping, for scripts/upload-app-symbols.sh.
val crashReportsMappingIdFile = tasks.register("crashReportsMappingId") {
    val id = crashReportsMappingId
    val file = layout.buildDirectory.file("outputs/mapping/playRelease/mapping-id")
    inputs.property("id", id)
    outputs.file(file)
    doLast { file.get().asFile.writeText("$id\n") }
}
tasks.named { it == "bundlePlayRelease" || it == "assemblePlayRelease" }.configureEach { finalizedBy(crashReportsMappingIdFile) }

androidComponents {
    onVariants { variant ->
        if (variant.flavorName == "play") {
            variant.buildConfigFields?.put("SDTCrashReportsDSN", BuildConfigField("String", javaString(crashReportsDsn(variant.buildType)), null))
            val mappingId = if (variant.buildType == "release") crashReportsMappingId else ""
            variant.buildConfigFields?.put("SDTCrashReportsMappingID", BuildConfigField("String", javaString(mappingId), null))
        }
        variant.sources.res?.addGeneratedSourceDirectory(systemStrings) { it.outputDirectory }
        variant.hostTests.values.forEach { it.sources.resources?.addGeneratedSourceDirectory(widgetSampleAssets) { task -> task.destinationDirectory } }
        variant.sources.assets?.addGeneratedSourceDirectory(sharedAssets) { it.destinationDirectory }
        if (variant.buildType == "debug") {
            variant.sources.assets?.addGeneratedSourceDirectory(debugSharedAssets) { it.destinationDirectory }
        }
    }
}

dependencies {
    implementation(project(":core"))
    coreSharedResources(project(path = ":core", configuration = "sharedResources"))
    implementation(libs.kotlinx.coroutines.core)
    implementation(platform(libs.compose.bom))
    implementation(libs.compose.ui)
    implementation(libs.compose.foundation)
    implementation(libs.compose.material3)
    implementation(libs.compose.ui.tooling.preview)
    implementation(libs.activity.compose)
    implementation(libs.core.splashscreen)
    implementation(libs.lifecycle.runtime.compose)
    // The iPhone's materials: a blur of what lies behind (Materials.kt).
    implementation(libs.haze)
    implementation(libs.haze.blur)
    // URLSession's stand-in: the API, sign-in, catalog and link requests (platform/OkHttpTransport.kt).
    implementation(libs.okhttp)
    // The deliveries' stack, the list and a parcel's page beside it or over it, drawn from their navigation
    // (DeliveriesTab.kt).
    implementation(libs.navigation3.runtime)
    implementation(libs.navigation3.ui)
    // A foldable's hinge, which the tab bar keeps clear of in book posture (FoldingFeature).
    implementation(libs.window)
    // StoreKit's `requestReview`: the rating prompt, through Play In-App Review (src/play/…/platform/PlayReviews.kt).
    "playImplementation"(libs.play.review.ktx)
    // Play Integrity's standard token with the attested key's registration (src/play/…/platform/GooglePlayIntegrity.kt).
    "playImplementation"(libs.play.integrity)
    // WKWebView's script message handler for the browser check: WebViewCompat's message listener and document-start
    // script (ui/TurnstileSheet.kt, platform/WebViewTurnstilePages.kt).
    implementation(libs.webkit)
    // ASWebAuthenticationSession's stand-in: web sign-in in a Custom Tab, which comes back through the app's own
    // address (platform/CustomTabSignIn.kt).
    implementation(libs.browser)
    // DataScannerViewController's stand-in for the label scanner: CameraX's preview, analysis and zoom, and ML Kit's
    // barcode model bundled in the app, read on the device with no account, key or download (src/play/…/platform/
    // CameraLabelScanner.kt): Google Play's build alone, as ML Kit is Google's.
    "playImplementation"(libs.camera.camera2)
    "playImplementation"(libs.camera.lifecycle)
    "playImplementation"(libs.camera.view)
    "playImplementation"(libs.camera.mlkit.vision)
    "playImplementation"(libs.mlkit.barcode.scanning)
    // WidgetKit's stand-in: the home screen widget, its RemoteViews written from Compose-like code (widget/).
    implementation(libs.glance.appwidget)
    // Glance runs its widget sessions on WorkManager. Its own minimum (2.7.1) brings Room 2.2.5, whose keep rule leaves
    // R8 free to drop WorkDatabase_Impl's constructor, which Room makes by reflection: a release then fails at launch.
    implementation(libs.work.runtime)
    // APNs' stand-in: Firebase Cloud Messaging's token and pushes (src/play/…/platform/FirebasePush.kt), started from
    // the build's settings rather than by the google-services plugin.
    "playImplementation"(platform(libs.firebase.bom))
    "playImplementation"(libs.firebase.messaging)
    // The iPhone's crash reports: Sentry's Android SDK, its crashes alone (src/play/…/platform/CrashReports.kt). Google
    // Play's build alone; F-Droid's reports nothing.
    "playImplementation"(libs.sentry.android.core)
    // The notifications through the UnifiedPush distributor the reader chose (platform/UnifiedPush.kt): F-Droid's, and
    // Google Play's on a server that can't send them through Firebase.
    implementation(libs.unifiedpush.connector)
    // The iPhone's App Intents for an assistant on the phone: Android's app functions, which Gemini calls (src/play/…/
    // platform/PeekAppFunctions.kt). Google Play's build alone, as Gemini is Google's.
    "playImplementation"(libs.appfunctions)
    "kspPlay"(libs.appfunctions.compiler)
    debugImplementation(libs.compose.ui.tooling)
    debugImplementation(libs.compose.ui.test.manifest)

    testImplementation(libs.junit)
    testImplementation(libs.robolectric)
    testImplementation(libs.androidx.test.core)
    testImplementation(libs.androidx.test.ext.junit)
    testImplementation(libs.kotlinx.coroutines.test)
    testImplementation(platform(libs.compose.bom))
    testImplementation(libs.compose.ui.test.junit4)
    // Compose's test rule idles through Espresso; the one it brings looks for an InputManager newer Androids lack.
    testImplementation(libs.espresso.core)
    testImplementation(libs.roborazzi)
    testImplementation(libs.roborazzi.compose)
    testImplementation(libs.roborazzi.junit.rule)
    testImplementation(libs.mockwebserver)
    testImplementation(libs.window.testing)
    // The widget's content as Glance composes it, without a launcher (runGlanceAppWidgetUnitTest).
    testImplementation(libs.glance.appwidget.testing)
    // The inbox's check and Google Play's token handover scheduled without running them.
    testImplementation(libs.work.testing)

    androidTestImplementation(libs.androidx.test.runner)
    androidTestImplementation(libs.androidx.test.core)
    androidTestImplementation(libs.androidx.test.ext.junit)
    // The label scanner's cover over this device's camera, found and tapped by its semantics.
    androidTestImplementation(platform(libs.compose.bom))
    androidTestImplementation(libs.compose.ui.test.junit4)
    // The Accessibility Test Framework's checks on the main screens (AccessibilityChecksDeviceTest); Robolectric skips
    // them. Google Play's build only: the framework needs Guava, and F-Droid's device tests take the versions of
    // F-Droid's app, which leaves Guava out.
    "androidTestPlayImplementation"(libs.compose.ui.test.junit4.accessibility)
    // Compose's test rule idles through Espresso, whose own 3.5 no longer finds Android 17's input manager.
    androidTestImplementation(libs.espresso.core)
}
