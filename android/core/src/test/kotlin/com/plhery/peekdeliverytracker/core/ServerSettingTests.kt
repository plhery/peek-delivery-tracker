package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.ApiJson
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

    /** Peek AI's switches show on any server but one that says it has no model; an older server, which says nothing, keeps them. */
    @Test
    fun onlyAServerWithNoModelHidesPeekAisSwitches() {
        assertTrue(builtIn.offersPeekAi)
        val instance = instance()
        assertNull(instance.peekAi)
        assertTrue(ServerSetting.configuration(builtIn, ServerChoice("https://parcels.example", instance)).offersPeekAi)
        val none = instance(answer.replace("\"name\":\"Parcels\",", "\"name\":\"Parcels\",\"peekAi\":false,"))
        assertEquals(false, none.peekAi)
        assertFalse(ServerSetting.configuration(builtIn, ServerChoice("https://parcels.example", none)).offersPeekAi)
        assertTrue(ServerSetting.configuration(builtIn, ServerChoice("https://parcels.example", instance.copy(peekAi = true))).offersPeekAi)
        // Peek's own server keeps them, whatever its answer says.
        assertTrue(ServerSetting.configuration(builtIn, ServerChoice("https://peektracker.com", none)).offersPeekAi)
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

    /** Held back by Android, a server gets a short try, as it may have another address; any answer counts over it. */
    @Test
    fun aServerHeldBackSaysSoOnlyWhereNothingAnswers() = runBlocking {
        val waits = mutableListOf<Double>()
        var handler: () -> HttpResponse = { throw java.io.IOException("timed out") }
        val transport = HttpTransport { waits += it.timeout; handler() }
        assertEquals(ServerAnswer.Refused(ServerSetting.Failure.LocalNetwork), ServerSetting.ask("https://parcels.example", transport, heldBack = true))
        assertEquals(ServerAnswer.Refused(ServerSetting.Failure.Unreachable), ServerSetting.ask("https://parcels.example", transport))
        assertEquals(listOf(4.0, 15.0), waits)
        handler = { HttpResponse(502) }
        assertEquals(ServerAnswer.Refused(ServerSetting.Failure.Unreachable), ServerSetting.ask("https://parcels.example", transport, heldBack = true))
        handler = { HttpResponse(200, body = answer.encodeToByteArray()) }
        assertEquals(ServerAnswer.Offers(instance()), ServerSetting.ask("https://parcels.example", transport, heldBack = true))
    }

    @Test
    fun peeksOwnBuildAsksAndRemindsAsAlwaysAndAsksTheServerNothing() = runBlocking {
        val defaults = MemoryDefaults()
        val transport = HttpTransport { throw AssertionError("Peek's own build asks nothing at launch: ${it.url}") }
        ServerSetting.recheckOwn(transport, defaults, builtIn)
        assertFalse(defaults.hasObject(ServerSetting.OWN_ANSWER_KEY))
        assertTrue(ServerSetting.isPeeks(builtIn))
        // Even with an answer kept that says otherwise.
        val silent = ServerChoice("https://peektracker.com", instance().copy(parcelFeedback = false, accountReminders = false, peekAi = false))
        defaults.set(ApiJson.encodeToString(ServerChoice.serializer(), silent).encodeToByteArray(), forKey = ServerSetting.OWN_ANSWER_KEY)
        assertEquals(builtIn, ServerSetting.ownConfiguration(builtIn, defaults))
        // The demo, which has no server, keeps them too.
        val demo = builtIn.copy(mode = AppConfiguration.Mode.Demo, apiBaseUrl = "https://parcels.example")
        assertEquals(demo, ServerSetting.ownConfiguration(demo, MemoryDefaults()))
        ServerSetting.recheckOwn(transport, defaults, demo)
    }

    @Test
    fun aBuildMadeForAnotherServerFollowsWhatThatServerLastSaid() = runBlocking {
        val selfBuilt = builtIn.copy(apiBaseUrl = "https://parcels.example", linkHosts = emptyList())
        val defaults = MemoryDefaults()
        assertFalse(ServerSetting.isPeeks(selfBuilt))
        val before = ServerSetting.ownConfiguration(selfBuilt, defaults)
        assertFalse("Nothing is asked until the server has answered", before.asksParcelFeedback)
        assertFalse(before.remindsOfAccount)
        assertTrue("Peek AI's switches show until it has", before.offersPeekAi)
        assertEquals("Only those two change", selfBuilt, before.copy(asksParcelFeedback = true, remindsOfAccount = true))

        val saying = answer.replace("\"name\":\"Parcels\",", "\"name\":\"Parcels\",\"parcelFeedback\":true,\"accountReminders\":true,").encodeToByteArray()
        var handler: (HttpRequest) -> HttpResponse = { request ->
            assertEquals("https://parcels.example/api/public/instance", request.url)
            assertFalse(request.handlesCookies)
            HttpResponse(200, body = saying)
        }
        val transport = HttpTransport { handler(it) }
        ServerSetting.recheckOwn(transport, defaults, selfBuilt)
        val asking = ServerSetting.ownConfiguration(selfBuilt, defaults)
        assertTrue(asking.asksParcelFeedback)
        assertTrue(asking.remindsOfAccount)
        assertEquals("The build's own server keeps its data where it was", "", asking.storageSuffix)

        handler = { HttpResponse(503) }
        ServerSetting.recheckOwn(transport, defaults, selfBuilt)
        assertTrue("An unreachable server keeps its last answer", ServerSetting.ownConfiguration(selfBuilt, defaults).asksParcelFeedback)
        handler = { throw java.io.IOException("offline") }
        ServerSetting.recheckOwn(transport, defaults, selfBuilt)
        assertTrue(ServerSetting.ownConfiguration(selfBuilt, defaults).remindsOfAccount)

        handler = { HttpResponse(200, body = answer.encodeToByteArray()) }
        ServerSetting.recheckOwn(transport, defaults, selfBuilt)
        val silent = ServerSetting.ownConfiguration(selfBuilt, defaults)
        assertFalse("A server that leaves them out asks nothing", silent.asksParcelFeedback)
        assertFalse(silent.remindsOfAccount)
        assertTrue("and still shows Peek AI's switches", silent.offersPeekAi)
        handler = { HttpResponse(200, body = answer.replace("\"name\":\"Parcels\",", "\"name\":\"Parcels\",\"peekAi\":false,").encodeToByteArray()) }
        ServerSetting.recheckOwn(transport, defaults, selfBuilt)
        assertFalse("A server with no model hides them", ServerSetting.ownConfiguration(selfBuilt, defaults).offersPeekAi)

        // An answer kept by a build made for another server doesn't count for this one.
        handler = { HttpResponse(200, body = saying) }
        ServerSetting.recheckOwn(transport, defaults, selfBuilt)
        val rebuilt = selfBuilt.copy(apiBaseUrl = "https://elsewhere.example")
        assertFalse(ServerSetting.ownConfiguration(rebuilt, defaults).asksParcelFeedback)
        defaults.set("{}".encodeToByteArray(), forKey = ServerSetting.OWN_ANSWER_KEY)
        assertFalse("An unreadable answer is none", ServerSetting.ownConfiguration(selfBuilt, defaults).asksParcelFeedback)

        // A server chosen in Settings still goes by its own answer.
        val chosen = ServerSetting.configuration(asking, ServerChoice("https://other.example", instance()))
        assertFalse(chosen.asksParcelFeedback)
        assertEquals(asking, ServerSetting.configuration(asking, null))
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
