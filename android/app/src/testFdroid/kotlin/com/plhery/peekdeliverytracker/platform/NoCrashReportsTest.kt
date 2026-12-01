package com.plhery.peekdeliverytracker.platform

import org.junit.Assert.assertThrows
import org.junit.Test

/** F-Droid's build reports no crashes: Sentry, which Google Play's reports them with, isn't among its libraries. */
class NoCrashReportsTest {
    @Test
    fun sentryIsNotInTheBuild() {
        for (name in listOf("io.sentry.Sentry", "io.sentry.android.core.SentryAndroid")) {
            assertThrows(name, ClassNotFoundException::class.java) { Class.forName(name) }
        }
    }
}
