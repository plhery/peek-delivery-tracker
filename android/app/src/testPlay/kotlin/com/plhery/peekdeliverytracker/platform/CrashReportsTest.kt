package com.plhery.peekdeliverytracker.platform

import androidx.test.ext.junit.runners.AndroidJUnit4
import io.sentry.Breadcrumb
import io.sentry.Hint
import io.sentry.SentryEvent
import io.sentry.android.core.SentryAndroidOptions
import io.sentry.protocol.App
import io.sentry.protocol.Device
import io.sentry.protocol.Mechanism
import io.sentry.protocol.Message
import io.sentry.protocol.OperatingSystem
import io.sentry.protocol.Request
import io.sentry.protocol.SentryException
import io.sentry.protocol.SentryStackFrame
import io.sentry.protocol.SentryStackTrace
import io.sentry.protocol.User
import org.junit.Assert.assertArrayEquals
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/** Google Play's crash reports (CrashReports): when they start, what the SDK may gather, and what a report keeps. */
@RunWith(AndroidJUnit4::class)
class CrashReportsTest {
    private val dsn = "https://public@o0.ingest.sentry.io/0"

    // UPS's published sample number, standing for a parcel a message could quote.
    private val parcel = "1Z999AA10123456784"

    @Test
    fun onlyAnHttpsDsnStartsThemAndNeverUnderTests() {
        assertEquals(dsn, CrashReports.dsn(" $dsn\n", underTests = false))
        assertNull(CrashReports.dsn("", underTests = false))
        assertNull(CrashReports.dsn("$(SDT_CRASH_REPORTS_DSN)", underTests = false))
        assertNull(CrashReports.dsn("http://public@o0.ingest.sentry.io/0", underTests = false))
        assertNull(CrashReports.dsn(dsn, underTests = true))
    }

    @Test
    fun theSdkGathersNothingButCrashes() {
        val options = SentryAndroidOptions()
        CrashReports.configure(options, dsn, debugBuild = false, mappingId = "6f1c2d30-0000-3000-8000-000000000000")
        assertEquals(dsn, options.dsn)
        assertEquals("production", options.environment)
        assertEquals("6f1c2d30-0000-3000-8000-000000000000", options.proguardUuid)
        assertTrue(options.isEnableUncaughtExceptionHandler)
        assertFalse(options.isSendDefaultPii)
        assertEquals(0, options.maxBreadcrumbs)
        assertNull(options.beforeBreadcrumb?.execute(Breadcrumb("tap"), Hint()))
        assertFalse(options.isEnableActivityLifecycleBreadcrumbs)
        assertFalse(options.isEnableAppLifecycleBreadcrumbs)
        assertFalse(options.isEnableSystemEventBreadcrumbs)
        assertFalse(options.isEnableAppComponentBreadcrumbs)
        assertFalse(options.isEnableNetworkEventBreadcrumbs)
        assertFalse(options.isEnableUserInteractionBreadcrumbs)
        assertFalse(options.isEnableAutoSessionTracking)
        assertFalse(options.isAnrEnabled)
        assertFalse(options.isTombstoneEnabled)
        assertFalse(options.isMemoryLimiterEnabled)
        assertFalse(options.isEnableAutoActivityLifecycleTracing)
        assertFalse(options.isEnableUserInteractionTracing)
        assertFalse(options.isEnableFramesTracking)
        assertNull(options.tracesSampleRate)
        assertFalse(options.isAttachScreenshot)
        assertFalse(options.isAttachViewHierarchy)
        assertFalse(options.isAttachThreads)
        assertFalse(options.isCollectAdditionalContext)
        assertFalse(options.isEnableRootCheck)
        assertFalse(options.isSendClientReports)
        assertFalse(options.isSendModules)

        val debug = SentryAndroidOptions()
        CrashReports.configure(debug, dsn, debugBuild = true, mappingId = "")
        assertEquals("development", debug.environment)
        assertNull(debug.proguardUuid)
    }

    @Test
    fun anEventThatIsNoCrashIsDropped() {
        assertNull(CrashReports.scrubbed(SentryEvent().apply { message = Message().apply { formatted = "Opened $parcel" } }))
        assertNull(CrashReports.scrubbed(crash(handled = true)))
    }

    @Test
    fun aCrashKeepsItsFramesTheDeviceAndTheVersionsAlone() {
        val event = crash(handled = false, value = "For input string: \"$parcel\"").apply {
            user = User().apply {
                id = "installation-id"
                ipAddress = "{{auto}}"
            }
            setTag("isSideLoaded", "false")
            setExtra("parcel", parcel)
            addBreadcrumb(Breadcrumb("Opened $parcel"))
            request = Request().apply { url = "https://peektracker.com/p/$parcel" }
            serverName = "phone"
            logger = "PeekApplication"
            transaction = "MainActivity"
            setModule("okhttp", "5")
            contexts.setDevice(
                Device().apply {
                    manufacturer = "Google"
                    model = "Pixel 9"
                    family = "Pixel"
                    archs = arrayOf("arm64-v8a")
                    isSimulator = false
                    id = "installation-id"
                    name = "Someone's phone"
                },
            )
            contexts.setOperatingSystem(
                OperatingSystem().apply {
                    name = "Android"
                    version = "16"
                    build = "BP2A.250605.031"
                    kernelVersion = "6.1.99"
                    isRooted = false
                },
            )
            contexts.setApp(
                App().apply {
                    appVersion = "1.1.32"
                    appBuild = "26"
                    appIdentifier = "com.plhery.peekdeliverytracker"
                    inForeground = true
                    permissions = mapOf("CAMERA" to "granted")
                },
            )
            contexts.put("parcel", mapOf("number" to parcel))
        }

        val report = checkNotNull(CrashReports.scrubbed(event))

        assertNull(report.user?.id)
        assertNull(report.user?.ipAddress)
        assertNotNull(report.user?.geo)
        assertNull(report.tags)
        assertNull(report.extras)
        assertNull(report.breadcrumbs)
        assertNull(report.request)
        assertNull(report.serverName)
        assertNull(report.logger)
        assertNull(report.transaction)
        assertEquals(CrashReports.keptContextKeys.keys, report.contexts.keys().toList().toSet())
        val device = checkNotNull(report.contexts.device)
        assertEquals("Google", device.manufacturer)
        assertEquals("Pixel 9", device.model)
        assertEquals("Pixel", device.family)
        assertArrayEquals(arrayOf("arm64-v8a"), device.archs)
        assertEquals(false, device.isSimulator)
        assertNull(device.id)
        assertNull(device.name)
        val system = checkNotNull(report.contexts.operatingSystem)
        assertEquals("Android", system.name)
        assertEquals("16", system.version)
        assertEquals("BP2A.250605.031", system.build)
        assertNull(system.kernelVersion)
        assertNull(system.isRooted)
        val app = checkNotNull(report.contexts.app)
        assertEquals("1.1.32", app.appVersion)
        assertEquals("26", app.appBuild)
        assertNull(app.appIdentifier)
        assertNull(app.inForeground)
        assertNull(app.permissions)

        val exception = report.exceptions!!.single()
        assertEquals("NumberFormatException", exception.type)
        assertEquals("java.lang", exception.module)
        assertNull(exception.value)
        assertNull(exception.mechanism?.description)
        assertNull(exception.mechanism?.data)
        assertEquals(false, exception.mechanism?.isHandled())
        val frame = exception.stacktrace!!.frames!!.single()
        assertEquals("parse", frame.function)
        assertEquals(42, frame.lineno)
        assertNull(frame.vars)
    }

    @Test
    fun onlyTheRuntimesOwnMessagesStay() {
        for (message in listOf(
            "Attempt to invoke virtual method 'int java.lang.String.length()' on a null object reference",
            "Attempt to read from field 'java.lang.String com.plhery.peekdeliverytracker.core.Parcel.id' on a null object reference",
            "Attempt to get length of null array",
            "Index 3 out of bounds for length 2",
            "length=2; index=3",
            "begin 0, end 12, length 4",
            "lateinit property store has not been initialized",
            "java.lang.String cannot be cast to java.lang.Integer",
            "Collection is empty.",
            "Required value was null.",
            "Parameter specified as non-null is null: method com.plhery.peekdeliverytracker.core.Parcel.<init>, parameter id",
            "getString(...) must not be null",
            "Failed to allocate a 268435468 byte allocation with 25165824 free bytes and 191MB until OOM, " +
                "target footprint 268435456, growth limit 268435456",
            "stack size 8188KB",
        )) {
            assertEquals(message, CrashReports.keptExceptionValue(message))
        }
        assertEquals(
            "Unable to start activity ComponentInfo{com.plhery.peekdeliverytracker/com.plhery.peekdeliverytracker.MainActivity}",
            CrashReports.keptExceptionValue(
                "Unable to start activity ComponentInfo{com.plhery.peekdeliverytracker/com.plhery.peekdeliverytracker.MainActivity}: " +
                    "java.lang.IllegalStateException: No carrier for $parcel",
            ),
        )
        for (message in listOf(
            "For input string: \"$parcel\"",
            "No carrier for $parcel",
            "Index 3 out of bounds for length 2: $parcel",
            "Attempt to invoke virtual method 'int java.lang.String.length()' on a null object reference $parcel",
            "",
            null,
        )) {
            assertNull(message, CrashReports.keptExceptionValue(message))
        }
    }

    /** A crash as the SDK's uncaught exception handler reports it, with a frame. */
    private fun crash(handled: Boolean, value: String = "boom"): SentryEvent = SentryEvent().apply {
        exceptions = listOf(
            SentryException().apply {
                type = "NumberFormatException"
                module = "java.lang"
                this.value = value
                mechanism = Mechanism().apply {
                    type = "UncaughtExceptionHandler"
                    isHandled = handled
                    description = "The app crashed on $parcel"
                    data = mapOf("parcel" to parcel)
                }
                stacktrace = SentryStackTrace(
                    listOf(
                        SentryStackFrame().apply {
                            module = "com.plhery.peekdeliverytracker.core.TrackingNumber"
                            function = "parse"
                            lineno = 42
                            vars = mapOf("number" to parcel)
                        },
                    ),
                )
            },
        )
    }
}
