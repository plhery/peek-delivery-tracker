package com.plhery.peekdeliverytracker.platform

import android.annotation.SuppressLint
import android.os.Looper
import androidx.test.core.app.ApplicationProvider
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.work.WorkManager
import androidx.work.impl.WorkManagerImpl
import androidx.work.testing.WorkManagerTestInitHelper
import com.plhery.peekdeliverytracker.PeekApplication
import com.plhery.peekdeliverytracker.core.ServerAnswer
import com.plhery.peekdeliverytracker.core.ServerChoice
import com.plhery.peekdeliverytracker.core.ServerSetting
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.Robolectric
import org.robolectric.Shadows.shadowOf

/**
 * Google Play's notifications on another server: through Firebase where it holds the build's Firebase project, as on
 * Peek's, and F-Droid's way, a UnifiedPush distributor or the inbox, everywhere else.
 */
@RunWith(AndroidJUnit4::class)
class ServerPushesTest {
    private val app = ApplicationProvider.getApplicationContext<PeekApplication>()
    private val defaults = PreferencesDefaults.standard(app)

    @Before
    fun start() {
        WorkManagerTestInitHelper.initializeTestWorkManager(app)
    }

    /** Back on Peek's server, and the test driver gone with its database. */
    @After
    @SuppressLint("RestrictedApi")
    fun stop() {
        PushRoute.delete(app)
        BuildSettings.use(null, defaults)
        WorkManagerTestInitHelper.closeWorkDatabase()
        WorkManagerImpl.setDelegate(null)
    }

    private fun choose(fcmProjectId: String?) {
        val project = fcmProjectId?.let { "\"$it\"" } ?: "null"
        val answer = """
            {"apiVersion":1,"name":"Parcels","auth":null,"push":{"vapidPublicKey":"BKey","apnsBundleId":null,"fcmProjectId":$project}}
        """.trimIndent()
        val instance = (ServerSetting.instance(answer.encodeToByteArray(), 200) as ServerAnswer.Offers).instance
        BuildSettings.use(ServerChoice("https://parcels.example", instance), defaults)
    }

    @Test
    fun firebaseCarriesThemOnPeeksServerAndOnAnotherHoldingTheBuildsProject() {
        assertTrue(Store.firebaseHere(app, "peek-project"))
        choose(fcmProjectId = "peek-project")
        assertTrue(Store.firebaseHere(app, "peek-project"))
        assertFalse(Store.firebaseHere(app, "another-project"))
        assertFalse("A build without Firebase", Store.firebaseHere(app, null))
    }

    @Test
    fun anotherServerReachesThePhoneThroughUnifiedPushOrTheInbox() {
        choose(fcmProjectId = null)
        assertFalse(Store.firebaseHere(app))
        assertTrue(Store.pushTokens(app) is UnifiedPushTokens)
    }

    @Test
    fun aTokenFirebaseMakesOnAnotherServerStaysOutOfTheStores() {
        choose(fcmProjectId = null)
        Robolectric.buildService(PeekMessagingService::class.java).create().get().onNewToken("token-a")
        shadowOf(Looper.getMainLooper()).idle()
        assertEquals(emptyList<Any>(), WorkManager.getInstance(app).getWorkInfosForUniqueWork(PushTokenHandover.NAME).get())
    }
}
