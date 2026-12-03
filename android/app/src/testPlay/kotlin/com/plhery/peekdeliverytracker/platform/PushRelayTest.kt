package com.plhery.peekdeliverytracker.platform

import android.content.Context
import androidx.core.content.edit
import androidx.test.core.app.ApplicationProvider
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.plhery.peekdeliverytracker.PeekApplication
import com.plhery.peekdeliverytracker.core.ServerAnswer
import com.plhery.peekdeliverytracker.core.ServerChoice
import com.plhery.peekdeliverytracker.core.ServerSetting
import com.plhery.peekdeliverytracker.core.api.NativePushTransport
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * Peek's relay in Google Play's build: offered on a server with a VAPID key that can't send the build's Firebase
 * pushes, turned on for that server alone, and the address the stores hand it once the relay made an endpoint.
 */
@RunWith(AndroidJUnit4::class)
class PushRelayTest {
    private val app = ApplicationProvider.getApplicationContext<PeekApplication>()
    private val defaults = PreferencesDefaults.standard(app)

    /** Back on Peek's server, with no route kept and the relay off everywhere it was turned on. */
    @After
    fun stop() {
        for (origin in listOf("https://parcels.example", "https://boxes.example")) {
            choose(origin)
            PushRelay.choose(app, false)
        }
        BuildSettings.use(null, defaults)
        app.getSharedPreferences("push-route", Context.MODE_PRIVATE).edit(commit = true) { clear() }
    }

    private fun choose(origin: String, vapidPublicKey: String? = "BKey") {
        val key = vapidPublicKey?.let { "\"$it\"" } ?: "null"
        val answer = """
            {"apiVersion":1,"name":"Parcels","auth":null,"push":{"vapidPublicKey":$key,"apnsBundleId":null,"fcmProjectId":null}}
        """.trimIndent()
        val instance = (ServerSetting.instance(answer.encodeToByteArray(), 200) as ServerAnswer.Offers).instance
        BuildSettings.use(ServerChoice(origin, instance), defaults)
    }

    @Test
    fun theRelayIsOfferedOnAServerWithAKeyThatCantSendFirebasesPushes() {
        assertFalse("Peek's server sends them itself", PushRelay.offered(app, relays = true))
        choose("https://parcels.example")
        assertTrue(PushRelay.offered(app, relays = true))
        assertFalse("A build without Firebase", PushRelay.offered(app, relays = false))
        choose("https://parcels.example", vapidPublicKey = null)
        assertFalse("No key to encrypt to", PushRelay.offered(app, relays = true))
    }

    @Test
    fun itStartsOffAndIsTurnedOnForOneServer() {
        choose("https://parcels.example")
        assertFalse(PushRelay.chosen(app, relays = true))
        PushRelay.choose(app, true)
        assertTrue(PushRelay.chosen(app, relays = true))
        choose("https://boxes.example")
        assertFalse("Another server's", PushRelay.chosen(app, relays = true))
        choose("https://parcels.example")
        assertTrue(PushRelay.chosen(app, relays = true))
        PushRelay.choose(app, false)
        assertFalse(PushRelay.chosen(app, relays = true))
    }

    @Test
    fun theServerGetsTheRelaysEndpointUnderTheInstallationTokenWhileItIsOn() {
        val inbox = PushRoute.address(app, relay = false)
        assertEquals(NativePushTransport.Inbox, inbox.transport)
        // What PushRoute keeps once the relay made this phone's endpoint.
        app.getSharedPreferences("push-route", Context.MODE_PRIVATE).edit(commit = true) {
            putString("relay-endpoint", "https://relay.example/api/public/relay/r1")
            putString("relay-p256dh", "BPublic")
            putString("relay-auth", "Auth")
        }
        val relayed = PushRoute.address(app, relay = true)
        assertEquals(NativePushTransport.Unifiedpush, relayed.transport)
        assertEquals(inbox.token, relayed.token)
        assertEquals("https://relay.example/api/public/relay/r1", relayed.endpoint)
        assertEquals("BPublic", relayed.keys?.p256dh)
        assertTrue(PushRoute.relaying.value)
        assertNull(PushRoute.distributor.value)

        assertEquals("Turned off, the inbox again", inbox, PushRoute.address(app, relay = false))
        assertFalse(PushRoute.relaying.value)
    }

    @Test
    fun aRelayedPushIsPostedWithTheRelaysLineWithoutKeysToOpenIt() {
        choose("https://parcels.example")
        val line = mapOf("title" to "Parcel update", "body" to "Tap to see what’s new")
        assertEquals(line, PushRelay.opened(app, line + ("sealed" to "TjzmHgZw")))
        val push = mapOf("title" to "Books", "parcel_id" to "p1")
        assertEquals(push, PushRelay.opened(app, push))
    }
}
