package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.InstanceResponse
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.runBlocking
import kotlinx.coroutines.test.advanceTimeBy
import kotlinx.coroutines.test.runCurrent
import kotlinx.coroutines.test.runTest
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/** Another server: the address typed, what it answers, the app's configuration there and the choice kept. */
class ServerSettingTests {
    private val answer = """
        {"apiVersion":1,"name":"Parcels","auth":{"supabaseUrl":"https://supabase.parcels.example","publishableKey":"sb_publishable_example",
        "email":false,"google":true,"apple":true,"oidc":{"provider":"custom:company","name":"Company"}},
        "push":{"vapidPublicKey":"BKey","apnsBundleId":null,"fcmProjectId":null}}
    """.trimIndent()

    private val builtIn = AppConfiguration(
        mode = AppConfiguration.Mode.Api, apiBaseUrl = "https://peektracker.com", supabaseUrl = "https://supabase.peek.example",
        supabasePublishableKey = "sb_publishable_peek", googleAuthEnabled = true, appleAuthEnabled = true, emailOtpEnabled = true,
        appGroupIdentifier = "group.example", linkHosts = listOf("delivery.plhery.com"),
    )

    private fun instance(text: String = answer): InstanceResponse =
        (ServerSetting.instance(text.encodeToByteArray(), 200) as ServerAnswer.Offers).instance

    @Test
    fun aTypedAddressNamesAnHttpsOrigin() {
        assertEquals("https://parcels.example.com", ServerSetting.origin(" parcels.example.com "))
        assertEquals("https://parcels.example.com", ServerSetting.origin("https://Parcels.Example.com/app?x=1#top"))
        assertEquals("https://parcels.example.com", ServerSetting.origin("https://parcels.example.com:443"))
        assertEquals("https://parcels.example.com:8443", ServerSetting.origin("parcels.example.com:8443/"))
        for (refused in listOf("", "http://parcels.example.com", "https://user:secret@parcels.example.com", "parcels example", "ftp://parcels.example.com")) {
            assertNull(refused, ServerSetting.origin(refused))
        }
    }

    @Test
    fun theServersAnswerSaysWhetherTheAppCanUseIt() {
        assertEquals("Parcels", instance().name)
        assertEquals(ServerAnswer.Refused(ServerSetting.Failure.Unreachable), ServerSetting.instance(answer.encodeToByteArray(), 503))
        assertEquals(ServerAnswer.Refused(ServerSetting.Failure.Unreachable), ServerSetting.instance(answer.encodeToByteArray(), 429))
        assertEquals(ServerAnswer.Refused(ServerSetting.Failure.NotPeek), ServerSetting.instance("<html>".encodeToByteArray(), 404))
        assertEquals(ServerAnswer.Refused(ServerSetting.Failure.NotPeek), ServerSetting.instance("<html>".encodeToByteArray(), 200))
        val older = answer.replace("\"apiVersion\":1", "\"apiVersion\":0").encodeToByteArray()
        assertEquals(ServerAnswer.Refused(ServerSetting.Failure.TooOld), ServerSetting.instance(older, 200))
        assertEquals("server.tooOld", ServerSetting.Failure.TooOld.messageKey)
    }

    @Test
    fun anotherServerSignsInItsOwnWayButNeverWithApple() {
        val instance = instance()
        val other = ServerSetting.configuration(builtIn, ServerChoice("https://parcels.example", instance))
        assertEquals("https://parcels.example", other.apiBaseUrl)
        assertEquals("https://supabase.parcels.example", other.supabaseUrl)
        assertEquals("sb_publishable_example", other.supabasePublishableKey)
        assertTrue(other.googleAuthEnabled)
        assertFalse(other.appleAuthEnabled)
        assertFalse(other.emailOtpEnabled)
        assertTrue(other.oidcAuthEnabled)
        assertEquals("Company", other.oidcName)
        assertEquals(emptyList<String>(), other.linkHosts)
        assertEquals("group.example", other.appGroupIdentifier)
        assertEquals("-parcels.example", other.storageSuffix)
        assertEquals("-parcels.example:8443", ServerSetting.storageSuffix("https://parcels.example:8443"))
        // A server without sign-in follows parcels without an account; the build's own server needs no choice.
        assertFalse(ServerSetting.configuration(builtIn, ServerChoice("https://parcels.example", instance.copy(auth = null))).authenticationConfigured)
        val own = ServerSetting.configuration(builtIn, ServerChoice("https://peektracker.com", instance))
        assertTrue(own.appleAuthEnabled)
        assertEquals(listOf("delivery.plhery.com"), own.linkHosts)
        assertEquals("", own.storageSuffix)
    }

    /**
     * Peek's own server asks about parcels and reminds guests of accounts as it always did; another does what it says,
     * and one that says nothing, older than the question, does neither.
     */
    @Test
    fun anotherServerAsksAboutParcelsAndRemindsOfAccountsOnlyWhereItSaysSo() {
        assertTrue(builtIn.asksParcelFeedback)
        assertTrue(builtIn.remindsOfAccount)
        val instance = instance()
        assertNull(instance.parcelFeedback)
        val silent = ServerSetting.configuration(builtIn, ServerChoice("https://parcels.example", instance))
        assertFalse(silent.asksParcelFeedback)
        assertFalse(silent.remindsOfAccount)
        val asking = ServerSetting.configuration(builtIn, ServerChoice("https://parcels.example", instance.copy(parcelFeedback = true, accountReminders = false)))
        assertTrue(asking.asksParcelFeedback)
        assertFalse(asking.remindsOfAccount)
        val reminding = ServerSetting.configuration(builtIn, ServerChoice("https://parcels.example", instance.copy(parcelFeedback = false, accountReminders = true)))
        assertFalse(reminding.asksParcelFeedback)
        assertTrue(reminding.remindsOfAccount)
        // The fields as the server sends them.
        val said = instance(answer.replace("\"name\":\"Parcels\",", "\"name\":\"Parcels\",\"parcelFeedback\":true,\"accountReminders\":false,"))
        assertEquals(true, said.parcelFeedback)
        assertEquals(false, said.accountReminders)
        // Peek's own server, even with an answer that says otherwise, keeps what it always did.
        val own = ServerSetting.configuration(builtIn, ServerChoice("https://peektracker.com", instance))
        assertTrue(own.asksParcelFeedback)
        assertTrue(own.remindsOfAccount)
    }

    @Test
    fun onlyAServerHoldingTheAppsFirebaseProjectNotifiesTheApp() {
        val instance = instance()
        assertFalse(ServerSetting.sendsAppNotifications(instance, "peek-project"))
        val own = instance.copy(push = instance.push.copy(fcmProjectId = "peek-project"))
        assertTrue(ServerSetting.sendsAppNotifications(own, "peek-project"))
        assertFalse(ServerSetting.sendsAppNotifications(own, "another-project"))
        assertFalse(ServerSetting.sendsAppNotifications(own, null))
    }

    @Test
    fun theChoiceIsKeptForTheNextLaunchAndPeeksOwnServerKeepsNothing() {
        val defaults = MemoryDefaults()
        assertNull(ServerSetting.storedChoice(defaults, builtIn))
        val choice = ServerChoice("https://parcels.example", instance())
        ServerSetting.save(choice, defaults, builtIn)
        assertEquals(choice, ServerSetting.storedChoice(defaults, builtIn))
        ServerSetting.save(ServerChoice("https://peektracker.com", instance()), defaults, builtIn)
        assertFalse("Peek's own server is no choice", defaults.hasObject(ServerSetting.CHOICE_KEY))
        ServerSetting.save(choice, defaults, builtIn)
        ServerSetting.save(null, defaults, builtIn)
        assertFalse(defaults.hasObject(ServerSetting.CHOICE_KEY))
        defaults.set("{}".encodeToByteArray(), forKey = ServerSetting.CHOICE_KEY)
        assertNull("An unreadable choice falls back to Peek's server", ServerSetting.storedChoice(defaults, builtIn))
    }

    @Test
    fun aLaunchKeepsTheServersNewAnswerAndAnUnreachableServersLast() = runBlocking {
        val choice = ServerChoice("https://server.test", instance())
        val defaults = MemoryDefaults()
        ServerSetting.save(choice, defaults, builtIn)
        val renamed = answer.replace("\"Parcels\"", "\"Renamed\"").encodeToByteArray()
        var handler: (HttpRequest) -> HttpResponse = { HttpResponse(503) }
        val transport = HttpTransport { handler(it) }

        assertFalse(ServerSetting.recheck(transport, defaults, builtIn))
        assertEquals("An unreachable server keeps its last answer", choice, ServerSetting.storedChoice(defaults, builtIn))

        handler = { throw java.io.IOException("offline") }
        assertFalse(ServerSetting.recheck(transport, defaults, builtIn))
        assertEquals(choice, ServerSetting.storedChoice(defaults, builtIn))

        handler = { request ->
            assertEquals("https://server.test/api/public/instance", request.url)
            assertFalse(request.handlesCookies)
            HttpResponse(200, body = renamed)
        }
        assertFalse(ServerSetting.recheck(transport, defaults, builtIn))
        assertEquals("Renamed", ServerSetting.storedChoice(defaults, builtIn)?.instance?.name)

        val older = answer.replace("\"apiVersion\":1", "\"apiVersion\":0").encodeToByteArray()
        handler = { HttpResponse(200, body = older) }
        assertTrue(ServerSetting.recheck(transport, defaults, builtIn))
        assertEquals("Renamed", ServerSetting.storedChoice(defaults, builtIn)?.instance?.name)

        // A switch made while the server answered wins over its answer.
        val switched = ServerChoice("https://elsewhere.example", instance())
        handler = {
            ServerSetting.save(switched, defaults, builtIn)
            HttpResponse(200, body = answer.encodeToByteArray())
        }
        ServerSetting.recheck(transport, defaults, builtIn)
        assertEquals(switched, ServerSetting.storedChoice(defaults, builtIn))
    }

    @Test
    fun crashesFromAnotherServerReachPeekOnlyOnceTheReaderAgrees() {
        val other = ServerSetting.configuration(builtIn, ServerChoice("https://parcels.example", instance()))
        val defaults = MemoryDefaults()
        assertTrue(ServerSetting.reportsCrashes(builtIn, builtIn, defaults))
        assertFalse(ServerSetting.reportsCrashes(other, builtIn, defaults))
        defaults.set(true, forKey = ServerSetting.CRASH_REPORTS_KEY)
        assertTrue(ServerSetting.reportsCrashes(other, builtIn, defaults))
    }

    @OptIn(ExperimentalCoroutinesApi::class)
    @Test
    fun theSheetChecksAnAddressOnceTypingPausesAndOnlyTheLastOne() = runTest {
        val asked = mutableListOf<String>()
        val check = ServerCheck(backgroundScope, pauseMillis = 600) { asked += it; ServerAnswer.Offers(instance()) }
        check.edit("p")
        check.edit("parcels.exa")
        check.edit("parcels.example")
        check.edit(" parcels.example ")
        advanceTimeBy(599)
        runCurrent()
        assertEquals("Nothing is asked while typing", ServerCheck.Phase.Idle, check.phase.value)
        advanceTimeBy(2)
        runCurrent()
        assertEquals(ServerCheck.Phase.Found(ServerChoice("https://parcels.example", instance())), check.phase.value)
        assertEquals("Only the address typing paused on is asked, once", listOf("https://parcels.example"), asked)
        check.edit("")
        assertEquals(ServerCheck.Phase.Idle, check.phase.value)
        assertNull(check.origin)
    }

    @OptIn(ExperimentalCoroutinesApi::class)
    @Test
    fun goChecksAtOnceAndANewerAddressDropsAnOlderAnswer() = runTest {
        val asked = mutableListOf<String>()
        val first = CompletableDeferred<ServerAnswer>()
        val check = ServerCheck(backgroundScope, pauseMillis = 30_000) { origin ->
            asked += origin
            if (origin == "https://first.example") first.await() else ServerAnswer.Refused(ServerSetting.Failure.NotPeek)
        }
        check.edit("first.example")
        check.submit()
        runCurrent()
        assertEquals(ServerCheck.Phase.Checking("https://first.example"), check.phase.value)
        check.submit()
        check.edit("second.example")
        check.submit()
        runCurrent()
        first.complete(ServerAnswer.Offers(instance()))
        runCurrent()
        assertEquals("The first answer came late and is dropped", ServerCheck.Phase.Refused("https://second.example", ServerSetting.Failure.NotPeek), check.phase.value)
        assertEquals("Go asks at once, and once", listOf("https://first.example", "https://second.example"), asked)
    }

    @OptIn(ExperimentalCoroutinesApi::class)
    @Test
    fun eachAnswerOfTheServerShowsAsItsOwnPhaseAndRetryAsksAgain() = runTest {
        for (failure in ServerSetting.Failure.entries) {
            var asks = 0
            val check = ServerCheck(backgroundScope, pauseMillis = 10) { asks++; ServerAnswer.Refused(failure) }
            check.edit("parcels.example")
            advanceTimeBy(11)
            runCurrent()
            assertEquals(ServerCheck.Phase.Refused("https://parcels.example", failure), check.phase.value)
            check.retry()
            runCurrent()
            assertEquals(2, asks)
            assertEquals(ServerCheck.Phase.Refused("https://parcels.example", failure), check.phase.value)
        }
    }
}
