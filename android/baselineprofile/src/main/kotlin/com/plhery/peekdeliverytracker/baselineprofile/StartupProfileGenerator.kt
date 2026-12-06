package com.plhery.peekdeliverytracker.baselineprofile

import androidx.benchmark.macro.junit4.BaselineProfileRule
import androidx.test.ext.junit.runners.AndroidJUnit4
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith

/**
 * Collects the app's startup profile from its unshrunk benchmark build: a start on the list, entering the demo first
 * where the welcome asks. Its rules are app/src/main/baselineProfiles/startup-prof.txt, by which R8 puts the code a
 * start runs together at the front of the app's dex (android/README.md).
 */
@RunWith(AndroidJUnit4::class)
class StartupProfileGenerator {
    @get:Rule
    val rule = BaselineProfileRule()

    @Test
    fun generate() = rule.collect(packageName = PACKAGE, includeInStartupProfile = true) {
        pressHome()
        openList()
    }
}
