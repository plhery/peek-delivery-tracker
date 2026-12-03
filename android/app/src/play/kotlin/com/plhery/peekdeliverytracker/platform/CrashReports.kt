package com.plhery.peekdeliverytracker.platform

import android.app.Activity
import android.app.Application
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import com.plhery.peekdeliverytracker.BuildConfig
import com.plhery.peekdeliverytracker.core.ServerSetting
import io.sentry.Sentry
import io.sentry.SentryEvent
import io.sentry.android.core.SentryAndroid
import io.sentry.android.core.SentryAndroidOptions
import io.sentry.protocol.App
import io.sentry.protocol.Contexts
import io.sentry.protocol.Device
import io.sentry.protocol.Geo
import io.sentry.protocol.OperatingSystem
import io.sentry.protocol.SentryStackTrace
import io.sentry.protocol.User

/**
 * Reports the app's crashes to Sentry, and nothing else, as the iPhone's CrashReports.swift does: on the launch after
 * a crash, its trace, the device's model and the system's and app's versions. The app never hands Sentry a parcel or an
 * account, and [scrubbed] drops what the SDK gathers beyond those fields (docs/OBSERVABILITY.md). Google Play's build
 * alone: F-Droid's has no Sentry.
 */
internal object CrashReports {
    /**
     * Called first at launch. Without a DSN (a debug build that didn't opt in, a benchmark), under tests, or on another
     * server until its reader agreed ([ServerSetting.reportsCrashes]), it does nothing.
     */
    fun start(application: Application) {
        val dsn = dsn(BuildConfig.SDTCrashReportsDSN, underTests = Build.FINGERPRINT == "robolectric", serverAllows = serverAllows(application))
            ?: return
        SentryAndroid.init(application) { configure(it, dsn, BuildConfig.DEBUG, BuildConfig.SDTCrashReportsMappingID) }
        if (BuildConfig.DEBUG && !crashButton) {
            crashButton = true
            crashWhenAsked(application)
        }
    }

    /** After a switch of servers or a change of the reader's consent: reports start or stop as the server allows. */
    fun follow(application: Application) {
        if (serverAllows(application)) {
            if (!Sentry.isEnabled()) start(application)
        } else if (Sentry.isEnabled()) {
            Sentry.close()
        }
    }

    /** Whether the debug build's crash on request is set up, once for the process. */
    private var crashButton = false

    private fun serverAllows(application: Application): Boolean =
        ServerSetting.reportsCrashes(BuildSettings.configuration, BuildSettings.builtIn, PreferencesDefaults.standard(application))

    /** `serverAllows` is false on another server until its reader agreed ([ServerSetting.reportsCrashes]). */
    fun dsn(value: String, underTests: Boolean, serverAllows: Boolean = true): String? {
        if (underTests || !serverAllows) return null
        return value.trim().takeIf { it.startsWith("https://") && "$(" !in it }
    }

    /**
     * Uncaught exceptions alone: no breadcrumbs, sessions, ANRs, native tombstones, tracing, screenshots, view
     * hierarchies, client reports or installation id, and every event through [scrubbed]. A release names its R8
     * mapping, which scripts/upload-app-symbols.sh sends to Sentry, so frames name the app's classes.
     */
    fun configure(options: SentryAndroidOptions, dsn: String, debugBuild: Boolean, mappingId: String) {
        options.dsn = dsn
        options.environment = if (debugBuild) "development" else "production"
        if (mappingId.isNotEmpty()) options.proguardUuid = mappingId
        options.addInAppInclude("com.plhery.peekdeliverytracker")
        options.isSendDefaultPii = false
        options.setBeforeSend { event, _ -> scrubbed(event) }
        options.setBeforeBreadcrumb { _, _ -> null }
        options.maxBreadcrumbs = 0
        options.isEnableActivityLifecycleBreadcrumbs = false
        options.isEnableAppLifecycleBreadcrumbs = false
        options.isEnableSystemEventBreadcrumbs = false
        options.isEnableSystemEventBreadcrumbsExtras = false
        options.isEnableAppComponentBreadcrumbs = false
        options.isEnableNetworkEventBreadcrumbs = false
        options.isEnableUserInteractionBreadcrumbs = false
        options.isEnableAutoSessionTracking = false
        options.isAnrEnabled = false
        options.isReportHistoricalAnrs = false
        options.isAttachAnrThreadDump = false
        options.isTombstoneEnabled = false
        options.isReportHistoricalTombstones = false
        options.isMemoryLimiterEnabled = false
        options.isReportHistoricalMemoryLimiterExits = false
        options.isEnableNdk = false
        options.isEnableScopeSync = false
        options.isEnableAutoActivityLifecycleTracing = false
        options.isEnableActivityLifecycleTracingAutoFinish = false
        options.isEnableUserInteractionTracing = false
        options.isEnableFramesTracking = false
        options.isEnableScreenTracking = false
        options.isEnableAppStartProfiling = false
        options.isEnableStandaloneAppStartTracing = false
        options.isAttachScreenshot = false
        options.isAttachViewHierarchy = false
        options.isAttachThreads = false
        options.isCollectAdditionalContext = false
        options.isCollectExternalStorageContext = false
        options.isEnableRootCheck = false
        options.isSendClientReports = false
        options.isSendModules = false
        options.logs.isEnabled = false
    }

    /**
     * A crash keeps its exceptions and their frames, the device's maker, model, family and architectures, whether it is
     * an emulator, the system's name, version and build, and the app's version and build. Any other event is dropped.
     */
    fun scrubbed(event: SentryEvent): SentryEvent? {
        if (event.exceptions.orEmpty().none { it.mechanism?.isHandled() == false }) return null
        event.user = placeless()
        event.setTags(null)
        event.setExtras(null)
        event.setBreadcrumbs(null)
        event.request = null
        event.serverName = null
        event.message = null
        event.logger = null
        event.transaction = null
        event.setModules(null)
        event.unknown = null
        keepContext(event.contexts)
        for (exception in event.exceptions.orEmpty()) {
            exception.value = keptExceptionValue(exception.value)
            exception.mechanism?.apply {
                description = null
                data = null
                meta = null
            }
            scrub(exception.stacktrace)
        }
        for (thread in event.threads.orEmpty()) {
            scrub(thread.stacktrace)
        }
        return event
    }

    /**
     * A user with an empty place and nothing else: no installation id. Sentry keeps no IP address, but it places a report
     * by the connection's address unless the report already has a place.
     */
    private fun placeless() = User().apply { geo = Geo() }

    private fun scrub(stacktrace: SentryStackTrace?) {
        stacktrace ?: return
        stacktrace.registers = null
        for (frame in stacktrace.frames.orEmpty()) {
            frame.vars = null
        }
    }

    /** The contexts a report keeps, and their fields, as Sentry names them. */
    val keptContextKeys: Map<String, Set<String>> = mapOf(
        Device.TYPE to setOf("manufacturer", "model", "family", "archs", "simulator"),
        OperatingSystem.TYPE to setOf("name", "version", "build"),
        App.TYPE to setOf("app_version", "app_build"),
    )

    private fun keepContext(contexts: Contexts) {
        val device = contexts.device?.let {
            Device().apply {
                manufacturer = it.manufacturer
                model = it.model
                family = it.family
                archs = it.archs
                isSimulator = it.isSimulator
            }
        }
        val system = contexts.operatingSystem?.let {
            OperatingSystem().apply {
                name = it.name
                version = it.version
                build = it.build
            }
        }
        val app = contexts.app?.let {
            App().apply {
                appVersion = it.appVersion
                appBuild = it.appBuild
            }
        }
        for (key in contexts.keys().toList()) contexts.remove(key)
        device?.let(contexts::setDevice)
        system?.let(contexts::setOperatingSystem)
        app?.let(contexts::setApp)
    }

    /**
     * The runtime's own messages for a crash: ART's null dereferences, Java's and Kotlin's bounds, casts, empty
     * collections and null checks, and a lack of memory or stack. A crash with another message (one written in the app,
     * or one quoting a value, such as a number that didn't parse) keeps only its type: such a message could quote a
     * parcel.
     */
    private val runtimeMessages: List<Regex> = listOf(
        "Attempt to (invoke (virtual|interface|direct|static|super) method|read from field|write to field) '[^']*' on a null object reference",
        "Attempt to (get length of|read from|write to) null array",
        "Index -?\\d+ out of bounds for length \\d+",
        "length=\\d+; index=-?\\d+",
        "Index: -?\\d+, Size: \\d+",
        "String index out of range: -?\\d+",
        "(begin|start) -?\\d+, end -?\\d+, length \\d+",
        "divide by zero",
        "/ by zero",
        "lateinit property \\w+ has not been initialized",
        "[\\w.$\\[;]+ cannot be cast to [\\w.$\\[;]+",
        "(Collection|List|Array|Char sequence) is empty\\.",
        "Required value was null\\.",
        "Check failed\\.",
        "Failed requirement\\.",
        "Parameter specified as non-null is null: method [\\w.$<>]+, parameter \\w+",
        "[\\w.$]+(\\(\\.\\.\\.\\))? must not be null",
        "Failed to allocate a \\d+ byte allocation with \\d+ free bytes and \\d+[KMG]?B until OOM" +
            "(, target footprint \\d+, growth limit \\d+)?" +
            "(; failed due to fragmentation \\(largest possible contiguous allocation \\d+ bytes\\))?",
        "pthread_create \\(\\d+KB stack\\) failed: [A-Za-z ]+",
        "stack size \\d+[KMG]?B",
        "Only the original thread that created a view hierarchy can touch its views\\.( Expected: [\\w-]+ Calling: [\\w-]+)?",
        "Can not perform this action after onSaveInstanceState",
    ).map(::Regex)

    /**
     * The system's message for a component that failed to start, which names the component and then quotes its cause's
     * message: the cause is a report's next exception, so only the component stays.
     */
    private val componentFailure =
        Regex("(Unable to [a-z ]+ (activity|service|application|receiver|provider) (ComponentInfo\\{[\\w.$/]+\\}|[\\w.$]+)): .*", RegexOption.DOT_MATCHES_ALL)

    /** An exception's message, if it is one of the runtime's own; the component alone of a component's failure. */
    fun keptExceptionValue(value: String?): String? {
        value ?: return null
        if (runtimeMessages.any { it.matches(value) }) return value
        return componentFailure.matchEntire(value)?.groupValues?.get(1)
    }

    /**
     * A debug build made with `-Ppeek.crashReports=true` and opened with `--es PeekCrashTest stackOverflow` (or
     * `nullValue`) crashes two seconds later, to check that the next launch reports it.
     */
    private fun crashWhenAsked(application: Application) {
        application.registerActivityLifecycleCallbacks(object : Application.ActivityLifecycleCallbacks {
            override fun onActivityCreated(activity: Activity, savedInstanceState: Bundle?) {
                val test = activity.intent?.getStringExtra("PeekCrashTest") ?: return
                application.unregisterActivityLifecycleCallbacks(this)
                Handler(Looper.getMainLooper()).postDelayed({
                    when (test) {
                        "stackOverflow" -> println(deeper(0))
                        "nullValue" -> println(checkNotNull(activity.intent?.getStringExtra("PeekCrashTestMissingValue")))
                    }
                }, 2_000)
            }

            override fun onActivityStarted(activity: Activity) = Unit
            override fun onActivityResumed(activity: Activity) = Unit
            override fun onActivityPaused(activity: Activity) = Unit
            override fun onActivityStopped(activity: Activity) = Unit
            override fun onActivitySaveInstanceState(activity: Activity, outState: Bundle) = Unit
            override fun onActivityDestroyed(activity: Activity) = Unit
        })
    }

    private fun deeper(depth: Int): Int = if (depth < Int.MAX_VALUE) deeper(depth + 1) + 1 else depth
}
