package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.AssistantConnection
import com.plhery.peekdeliverytracker.core.api.AssistantConnectionKind
import com.plhery.peekdeliverytracker.core.api.AssistantScope
import com.plhery.peekdeliverytracker.core.api.AssistantsResponse
import java.io.IOException
import java.time.Instant
import java.util.Locale
import java.util.UUID
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.async
import kotlinx.coroutines.test.runCurrent
import kotlinx.coroutines.test.runTest
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Settings › Assistants (iOS's AssistantsTests): the setups the app bundles from shared/assistant-setups.json, the
 * client's two requests to `/api/account/assistants`, the answer read leniently, and the store behind the row.
 */
class AssistantsTests {
    private val address = "https://peek.example.test/mcp"

    private val configuration = AppConfiguration(
        mode = AppConfiguration.Mode.Api, apiBaseUrl = "https://peek.example", supabaseUrl = "https://peek.example", supabasePublishableKey = "public",
        googleAuthEnabled = false, appleAuthEnabled = false, emailOtpEnabled = true, appGroupIdentifier = "harness.test",
    )

    private fun client(transport: HttpTransport, session: TestSession = TestSession()) = DeliveryApiClient(
        configuration, session, transport,
        NativeVerification(
            NativeAttestProvider(supported = { false }, generateKey = { "" }, attest = { _, _ -> ByteArray(0) }, assert = { _, _ -> ByteArray(0) }),
            TurnstilePresenter { throw NativeVerificationFailed() }, emptyMap(), {}, language = { AppLanguage.En },
        ),
        deviceName = "Synthetic phone", region = { Locale.GERMANY },
    )

    private fun serving(response: HttpResponse) = RecordingTransport { response }

    private fun setup(name: String) = AssistantSetups.bundled.setups.first { it.name == name }

    // The setups

    /** The self-hosted note, as a setup's `lead` so the languages' test reads it. */
    private fun selfHostedSetup(): AssistantSetup {
        val note = selfHostedNote(Localizer(AppLanguage.En))
        return AssistantSetup("Self-hosted", note, emptyList(), lead = note)
    }

    @Test
    fun everySetupReadsInEveryLanguageWithItsNamesFilledIn() {
        val setups = AssistantSetups.bundled.setups
        assertEquals(listOf("Claude", "ChatGPT", "Gemini", "OpenClaw", "Home Assistant"), setups.map { it.name })
        for (language in AppLanguage.entries) {
            val localizer = Localizer(language)
            // Each setup as peektracker.com and a self-hosted server give it, and the note the latter opens with.
            for (setup in setups + setups.mapNotNull { it.elsewhere } + selfHostedSetup()) {
                assertNotNull(setup.name, setup.lead)
                val lines = listOfNotNull(setup.lead, setup.who) + setup.stepsWithSignIn(localizer) + listOfNotNull(setup.fallback)
                for (line in lines) {
                    val text = line.text(localizer, address)
                    assertFalse("${language.rawValue}: ${line.key}", text.contains("{{"))
                    assertNotEquals("${language.rawValue}: ${line.key}", line.key, text)
                }
            }
        }
    }

    @Test
    fun signingInIsTheStepBeforeTheLast() {
        val localizer = Localizer(AppLanguage.En)
        val steps = setup("Claude").stepsWithSignIn(localizer)
        assertEquals(
            listOf("assistants.setup.claude.open", "assistants.setup.claude.add", "assistants.setup.signIn", "assistants.setup.claude.use"),
            steps.map { it.key },
        )
        assertEquals("Sign in to Peek when it asks, then select Allow.", steps[2].text(localizer, address))
        assertEquals(listOf(SetupPiece.Name("Allow")), steps[2].pieces(localizer, address).filterIsInstance<SetupPiece.Name>())
        // Home Assistant has two steps: signing in comes between them.
        assertEquals(
            listOf("assistants.setup.homeAssistant.open", "assistants.setup.signIn", "assistants.setup.homeAssistant.use"),
            setup("Home Assistant").stepsWithSignIn(localizer).map { it.key },
        )
    }

    @Test
    fun aCommandHoldsPeeksAddressAsCodeAndAMenuIsBold() {
        val localizer = Localizer(AppLanguage.En)
        val code = setup("OpenClaw").steps[0].pieces(localizer, address).filterIsInstance<SetupPiece.Command>().map { it.text }
        assertEquals(
            listOf(
                "openclaw mcp set peek '{\"url\":\"$address\",\"transport\":\"streamable-http\",\"auth\":\"oauth\"}'",
            ),
            code,
        )
        val line = setup("Claude").steps[0].pieces(localizer, address)
        assertTrue(line.contains(SetupPiece.Link("Peek Parcel Tracker", "https://claude.ai/directory/peek-parcel-tracker")))
        assertTrue(line.contains(SetupPiece.Name("Customize › Connectors")))
        assertEquals(
            "Open Peek Parcel Tracker in Claude’s connector directory, or in Claude open Customize › Connectors, select + and search for Peek.",
            setup("Claude").steps[0].text(localizer, address),
        )
    }

    @Test
    fun chatGptsStepsOpenOnItsListingWhichIsCounted() {
        val localizer = Localizer(AppLanguage.En)
        val chatGpt = setup("ChatGPT")
        val listing = "https://chatgpt.com/plugins/plugin_asdk_app_6b019aded04c81918fcf7fbdc5965c31"
        assertTrue(chatGpt.steps[0].pieces(localizer, address).contains(SetupPiece.Link("Peek Parcel Tracker", listing, "chatgpt-listing")))
        assertEquals(
            listOf(
                "Open Peek Parcel Tracker in ChatGPT’s plugin directory, or in ChatGPT open Plugins in the sidebar and search for Peek.",
                "Select Install plugin, then Connect.",
                "Sign in to Peek when it asks, then select Allow.",
                "Then type @ in a new chat and pick Peek.",
            ),
            chatGpt.stepsWithSignIn(localizer).map { it.text(localizer, address) },
        )
        assertEquals(listOf("chatgpt-listing"), chatGpt.listingEvents)
        // Claude's listing isn't counted.
        assertEquals(emptyList<String>(), setup("Claude").listingEvents)
    }

    @Test
    fun aNameTheLineHasNoLabelForStaysAsWritten() {
        val localizer = Localizer(AppLanguage.En)
        assertEquals(listOf(SetupPiece.Plain("Select {{connect}}.")), SetupLine("assistants.setup.claude.add").pieces(localizer, address))
        val other = SetupLine("assistants.setup.claude.add", mapOf("elsewhere" to SetupLabel.Name("Connect")))
        assertEquals("Select {{connect}}.", other.text(localizer, address))
        val named = SetupLine("assistants.setup.claude.add", mapOf("connect" to SetupLabel.Name("Connect")))
        assertEquals(listOf(SetupPiece.Plain("Select "), SetupPiece.Name("Connect"), SetupPiece.Plain(".")), named.pieces(localizer, address))
    }

    @Test
    fun aLineOrALabelOfAKindThisVersionDoesntKnowDropsOut() {
        val setups = AssistantSetups.read(
            """
            {"directoryServer":42,"setups":[
              {"name":"Synthetic","who":["assistants.setup.gemini.who"],"steps":[
                ["assistants.setup.claude.open",{"listing":{"text":"Listing","href":"javascript:alert(1)"},"connectors":{"image":"menu.png"},"plus":"+"}],
                {"key":"assistants.setup.claude.add"},
                ["assistants.setup.claude.use",{"plus":"+","connectors":"Connectors"},"extra"],
                [42]
              ],"fallback":{"key":"assistants.setup.claude.custom"},"future":true},
              {"name":"Without who","steps":[["assistants.setup.gemini.use"]]},
              {"who":["assistants.setup.gemini.who"],"steps":[]},
              "future"
            ],"future":{}}
            """.trimIndent(),
        )
        // Without the listings' address, no server is taken for a self-hosted one.
        assertNull(setups.directoryServer)
        assertFalse(setups.selfHosted(address))
        val setup = setups.setups.single()
        assertEquals("Synthetic", setup.name)
        assertNull(setup.fallback)
        assertNull(setup.lead)
        assertEquals(listOf("assistants.setup.claude.open", "assistants.setup.claude.use"), setup.steps.map { it.key })
        // The link without a web address and the label of another kind drop out, their `{{…}}` staying.
        assertEquals(mapOf("plus" to SetupLabel.Name("+")), setup.steps[0].labels)
        val text = setup.steps[0].text(Localizer(AppLanguage.En), address)
        assertTrue(text, text.contains("{{listing}}") && text.contains("{{connectors}}") && !text.contains("{{plus}}"))
        assertEquals(emptyList<AssistantSetup>(), AssistantSetups.read("[]").setups)
        assertEquals(emptyList<AssistantSetup>(), AssistantSetups.read("""{"setups":{}}""").setups)
    }

    @Test
    fun onPeektrackerComEachSetupIsTheListingsOneAndOnAnotherServerItsOwn() {
        val setups = AssistantSetups.bundled
        val directory = "https://peektracker.com/mcp"
        assertEquals(directory, setups.directoryServer)
        assertFalse(setups.selfHosted(directory))
        assertEquals(setups.setups, setups.forServer(directory))

        assertTrue(setups.selfHosted(address))
        val elsewhere = setups.forServer(address)
        assertEquals(listOf("Claude", "ChatGPT", "Gemini", "OpenClaw", "Home Assistant"), elsewhere.map { it.name })
        // Gemini and OpenClaw connect to the address they are given wherever it is.
        assertEquals(setups.setups.filter { it.name == "Gemini" || it.name == "OpenClaw" }, elsewhere.filter { it.name == "Gemini" || it.name == "OpenClaw" })
        val localizer = Localizer(AppLanguage.En)
        fun named(name: String) = elsewhere.first { it.name == name }
        assertEquals(
            listOf("assistants.setup.claude.server.open", "assistants.setup.claude.server.add", "assistants.setup.signIn", "assistants.setup.claude.use"),
            named("Claude").stepsWithSignIn(localizer).map { it.key },
        )
        assertEquals(
            "Add the address above as a custom connector on claude.ai or in the Claude desktop app.",
            named("Claude").lead?.text(localizer, address),
        )
        // ChatGPT's plugin only connects to peektracker.com: no steps, and so no signing in.
        assertEquals("assistants.setup.chatgpt.server.lead", named("ChatGPT").lead?.key)
        assertEquals(emptyList<SetupLine>(), named("ChatGPT").stepsWithSignIn(localizer))
        assertNull(named("ChatGPT").fallback)
        assertEquals(emptyList<String>(), elsewhere.flatMap { it.listingEvents }.filter { it == "chatgpt-listing" })
        // Home Assistant's integration is first told the server's own address, without "/mcp".
        val homeAssistant = named("Home Assistant").stepsWithSignIn(localizer)
        assertEquals(
            listOf("assistants.setup.homeAssistant.server.config", "assistants.setup.homeAssistant.open", "assistants.setup.signIn", "assistants.setup.homeAssistant.use"),
            homeAssistant.map { it.key },
        )
        assertEquals(
            listOf(SetupPiece.Command("peek: {url: \"https://peek.example.test\"}"), SetupPiece.Name("configuration.yaml")),
            homeAssistant[0].pieces(localizer, address).filter { it !is SetupPiece.Plain },
        )
    }

    @Test
    fun aSelfHostedServerSaysSoAndLinksTheGuideToRunningOne() {
        val note = selfHostedNote(Localizer(AppLanguage.En))
        assertEquals(
            "This is a self-hosted server: the steps below connect assistants to its own address, as the self-hosting guide explains.",
            note.text(Localizer(AppLanguage.En), address),
        )
        assertEquals(
            listOf(SetupPiece.Link("self-hosting guide", "https://github.com/plhery/peek-delivery-tracker/blob/main/docs/DEPLOYMENT.md")),
            note.pieces(Localizer(AppLanguage.En), address).filterIsInstance<SetupPiece.Link>(),
        )
        val french = Localizer(AppLanguage.Fr)
        val text = selfHostedNote(french).text(french, address)
        assertTrue(text, text.startsWith("Ce serveur est auto-hébergé") && text.contains(french.text("assistants.server.guide")))
    }

    @Test
    fun aSetupsElsewhereIsReadAsLenientlyAsTheSetupAndKeepsItsName() {
        val setups = AssistantSetups.read(
            """
            {"directoryServer":"https://directory.example/mcp","setups":[
              {"name":"Listed","lead":["assistants.setup.claude.lead"],"who":["assistants.setup.claude.who"],"steps":[["assistants.setup.claude.add"]],
               "elsewhere":{"lead":["assistants.setup.chatgpt.server.lead"],"who":["assistants.setup.chatgpt.server.who"],"steps":[]}},
              {"name":"Unreadable","who":["assistants.setup.gemini.who"],"steps":[],"elsewhere":{"steps":[["assistants.setup.gemini.use"]]}},
              {"name":"Anywhere","who":["assistants.setup.gemini.who"],"steps":[["assistants.setup.gemini.use"]]}
            ]}
            """.trimIndent(),
        )
        val listed = setups.setups[0]
        assertEquals(AssistantSetup("Listed", SetupLine("assistants.setup.chatgpt.server.who"), emptyList(), lead = SetupLine("assistants.setup.chatgpt.server.lead")), listed.elsewhere)
        // An elsewhere without a `who` line drops out: the setup stands as it is.
        assertNull(setups.setups[1].elsewhere)
        assertEquals(setups.setups, setups.forServer("https://directory.example/mcp"))
        assertEquals(listOf(listed.elsewhere, setups.setups[1], setups.setups[2]), setups.forServer("https://other.example/mcp"))
    }

    // The client

    private fun connection(id: String, kind: String = "oauth", scopes: String = """["parcels:read","parcels:write"]""", lastUsed: String = "null") =
        """{"id":"$id","kind":"$kind","name":"Claude","redirectHost":"claude.ai","scopes":$scopes,""" +
            """"createdAt":"2026-11-01T09:00:00Z","lastUsedAt":$lastUsed}"""

    private val claudeId = "0f6c1d2e-3a4b-4c5d-8e9f-0a1b2c3d4e5f"

    @Test
    fun theAssistantsAreReadWithTheAccountsToken() = runTest {
        val transport = serving(jsonResponse(200, """{"mcpUrl":"$address","connections":[${connection(claudeId, lastUsed = "\"2026-11-18T09:00:00Z\"")}]}"""))
        val offer = client(transport).readAssistants()

        assertEquals(address, offer?.mcpUrl)
        assertEquals(listOf("Claude"), offer?.connections?.map { it.name })
        assertEquals("2026-11-18T09:00:00Z", offer?.connections?.single()?.lastUsedAt)
        val request = transport.requests.single()
        assertEquals("GET https://peek.example/api/account/assistants", "${request.method} ${request.url}")
        assertEquals("Bearer synthetic-access", request.header("Authorization"))
        assertNull(request.body)
    }

    @Test
    fun anAccountAssistantsMayNotConnectToReadsAsNone() = runTest {
        assertNull(client(serving(jsonResponse(404, """{"error":"Not found"}"""))).readAssistants())
        assertNull(client(serving(jsonResponse(404))).readAssistants())
        // Other failures throw, as the account's other requests do.
        val failed = runCatching { client(serving(jsonResponse(500))).readAssistants() }.exceptionOrNull()
        assertTrue(failed is DeliveryApiError.ServiceFailed)
        val invalid = runCatching { client(serving(jsonResponse(200, "<html></html>"))).readAssistants() }.exceptionOrNull()
        assertTrue(invalid is DeliveryApiError.InvalidResponse)
    }

    @Test
    fun aConnectionThisAppCantReadDropsOut() = runTest {
        val future = connection("1f6c1d2e-3a4b-4c5d-8e9f-0a1b2c3d4e5f", kind = "robot", scopes = "[]")
        val unknownScope = connection("2f6c1d2e-3a4b-4c5d-8e9f-0a1b2c3d4e5f", scopes = """["parcels:delete"]""")
        val body = """{"mcpUrl":"$address","connections":[${connection(claudeId)},$future,$unknownScope,{"id":"not a uuid"}],"future":true}"""
        val offer = client(serving(jsonResponse(200, body))).readAssistants()

        assertEquals(address, offer?.mcpUrl)
        assertEquals(listOf(UUID.fromString(claudeId)), offer?.connections?.map { it.id })
        assertEquals("assistants.scope.both", offer?.connections?.single()?.scopeKey)
        // A server from before the notification's choice has it on, as the server starts it.
        assertEquals(true, offer?.notifyAdded)
        assertEquals(false, client(serving(jsonResponse(200, """{"mcpUrl":"$address","connections":[],"notifyAdded":false}"""))).readAssistants()?.notifyAdded)
        // An answer without its address is no answer.
        val missing = runCatching { client(serving(jsonResponse(200, """{"connections":[]}"""))).readAssistants() }.exceptionOrNull()
        assertNotNull(missing)
    }

    @Test
    fun disconnectingSendsTheIdInLowercaseAndAnAssistantAlreadyGoneIsDone() = runTest {
        val transport = serving(jsonResponse(204))
        client(transport).revokeAssistant(UUID.fromString(claudeId.uppercase()))
        val request = transport.requests.single()
        assertEquals("DELETE https://peek.example/api/account/assistants/$claudeId", "${request.method} ${request.url}")
        assertEquals("Bearer synthetic-access", request.header("Authorization"))

        client(serving(jsonResponse(404, """{"error":"Not found"}"""))).revokeAssistant(UUID.fromString(claudeId))
        val failed = runCatching { client(serving(jsonResponse(500))).revokeAssistant(UUID.fromString(claudeId)) }.exceptionOrNull()
        assertTrue(failed is DeliveryApiError.ServiceFailed)
    }

    @Test
    fun theNotificationsSwitchSendsTheChoice() = runTest {
        val transport = serving(jsonResponse(200, """{"mcpUrl":"$address","connections":[${connection(claudeId)}],"notifyAdded":false}"""))
        val offer = client(transport).setAssistantsNotify(false)
        assertEquals(false, offer.notifyAdded)
        val request = transport.requests.single()
        assertEquals("PATCH https://peek.example/api/account/assistants", "${request.method} ${request.url}")
        assertEquals("""{"notifyAdded":false}""", request.body?.decodeToString())
    }

    // What Settings shows of it

    private fun assistant(
        scopes: List<AssistantScope> = listOf(AssistantScope.ParcelsRead),
        redirectHost: String? = "claude.ai",
        lastUsedAt: String? = null,
        kind: AssistantConnectionKind = AssistantConnectionKind.Oauth,
        id: UUID = UUID.randomUUID(),
    ) = AssistantConnection(
        id = id, kind = kind, name = "Claude", redirectHost = redirectHost, scopes = scopes, createdAt = "2026-11-01T09:00:00Z",
        lastUsedAt = lastUsedAt,
    )

    @Test
    fun eachSetOfPermissionsHasItsWords() {
        val read = AssistantScope.ParcelsRead
        val write = AssistantScope.ParcelsWrite
        val edit = AssistantScope.ParcelsEdit
        val cases = listOf(
            listOf(read) to "assistants.scope.read",
            listOf(write) to "assistants.scope.write",
            listOf(edit) to "assistants.scope.edit",
            listOf(write, read) to "assistants.scope.both",
            listOf(read, edit) to "assistants.scope.readEdit",
            listOf(edit, write) to "assistants.scope.writeEdit",
            listOf(edit, read, write) to "assistants.scope.all",
            listOf(read, read) to "assistants.scope.read",
            emptyList<AssistantScope>() to "assistants.scope.read",
        )
        for ((scopes, key) in cases) assertEquals(scopes.toString(), key, assistant(scopes).scopeKey)
        for (language in AppLanguage.entries) {
            val localizer = Localizer(language)
            for ((scopes, key) in cases) assertNotEquals("$language $key", key, localizer.text(assistant(scopes).scopeKey))
        }
    }

    @Test
    fun aConnectedAssistantsLineSaysWhereWhatItMayDoAndWhenItWasUsed() {
        val localizer = Localizer(AppLanguage.En)
        val now = Instant.parse("2026-11-18T10:00:00Z")
        val used = assistant(listOf(AssistantScope.ParcelsRead, AssistantScope.ParcelsWrite), lastUsedAt = "2026-11-18T09:00:00Z")
        assertEquals("claude.ai · Sees and adds parcels · used 1 h ago", used.detail(localizer, now))
        assertEquals("claude.ai · Sees your parcels · not used yet", assistant().detail(localizer, now))
        assertEquals("Sees your parcels · not used yet", assistant(redirectHost = null).detail(localizer, now))
        // Only the assistants connected with OAuth show: a personal token has no screen.
        val token = assistant(kind = AssistantConnectionKind.Personal)
        assertEquals(listOf(used), AssistantsResponse(connections = listOf(used, token), mcpUrl = address, notifyAdded = true).assistants)
    }

    @Test
    fun theGuideIsInTheReadersLanguage() {
        assertEquals("https://peek.example/assistants", assistantsGuideUrl("https://peek.example", AppLanguage.En))
        assertEquals("https://peek.example/assistants", assistantsGuideUrl("https://peek.example/", AppLanguage.En))
        assertEquals("https://peek.example/fr/assistants", assistantsGuideUrl("https://peek.example", AppLanguage.Fr))
        assertEquals("https://peek.example/pt-br/assistants", assistantsGuideUrl("https://peek.example", AppLanguage.PtBr))
    }

    // The store

    private class FakeClient : AssistantsClient {
        var answer: AssistantsResponse? = null
        var failure: Exception? = null

        /** Fails the next read alone. */
        var failNext: Exception? = null
        var revokeFailure: Exception? = null
        var notifyFailure: Exception? = null
        var holding: CompletableDeferred<Unit>? = null
        var revoking: CompletableDeferred<Unit>? = null
        val calls = mutableListOf<String>()

        override suspend fun read(): AssistantsResponse? {
            calls += "read"
            holding?.await()
            failNext?.let {
                failNext = null
                throw it
            }
            failure?.let { throw it }
            return answer
        }

        override suspend fun revoke(id: UUID) {
            calls += "revoke $id"
            revoking?.await()
            revokeFailure?.let { throw it }
        }

        override suspend fun notify(on: Boolean): AssistantsResponse {
            calls += "notify $on"
            notifyFailure?.let { throw it }
            return checkNotNull(answer).copy(notifyAdded = on)
        }
    }

    private val reader = UUID(0, 7)
    private val other = UUID(0, 8)
    private val claude = assistant(id = UUID(1, 1))
    private val chatGpt = assistant(id = UUID(1, 2), redirectHost = "chatgpt.com")
    private val offered = AssistantsResponse(connections = listOf(claude, chatGpt), mcpUrl = "https://peek.example.test/mcp", notifyAdded = true)

    @Test
    fun theOfferIsForTheAccountItWasReadForAlone() = runTest {
        val client = FakeClient().apply { answer = offered }
        val store = AssistantsStore(client)
        assertNull(store.offer(reader))
        store.read(reader)
        assertEquals(offered, store.offer(reader))
        assertEquals(reader, store.offerFlow.value?.account)
        assertNull(store.offer(other))
        assertNull(store.offer(null))
    }

    /** Settings shows the row before any answer: only a 404 for the account, the server not set up for it, hides it. */
    @Test
    fun theRowShowsUntilA404AndAFailedReadLeavesItAsItWas() = runTest {
        val client = FakeClient()
        val store = AssistantsStore(client)
        assertNull(store.unavailableFlow.value)

        // Offline before any answer: the row stays, the page without an offer.
        client.failure = IOException("offline")
        store.read(reader)
        assertNull(store.unavailableFlow.value)
        assertNull(store.offer(reader))

        // The server's 404: the row goes, and a later failure leaves it gone.
        client.failure = null
        store.read(reader)
        assertEquals(reader, store.unavailableFlow.value)
        client.failure = DeliveryApiError.ServiceFailed(500)
        store.read(reader)
        assertEquals(reader, store.unavailableFlow.value)

        // The server set up for it: the row comes back with the offer, which a failure keeps.
        client.failure = null
        client.answer = offered
        store.read(reader)
        assertNull(store.unavailableFlow.value)
        assertEquals(offered, store.offer(reader))
        client.failure = DeliveryApiError.ServiceFailed(500)
        store.read(reader)
        assertNull(store.unavailableFlow.value)
        assertEquals(offered, store.offer(reader))

        // Its 404 again: the row and the offer go.
        client.failure = null
        client.answer = null
        store.read(reader)
        assertEquals(reader, store.unavailableFlow.value)
        assertNull(store.offer(reader))
    }

    /** What was read for one account never applies to another: its 404 neither hides the other's row nor goes with it. */
    @Test
    fun a404ForOneAccountLeavesAnothersRow() = runTest {
        val client = FakeClient()
        val store = AssistantsStore(client)
        store.read(other)
        assertEquals(other, store.unavailableFlow.value)
        assertNull(store.offer(reader))

        client.answer = offered
        store.read(reader)
        assertEquals(offered, store.offer(reader))
        assertEquals(other, store.unavailableFlow.value)
        client.answer = null
        store.read(reader)
        assertEquals(reader, store.unavailableFlow.value)
    }

    /** The page opened without an offer reads one, and none once it has it: another account's offer is not its own. */
    @Test
    fun thePageReadsWhereNoOfferWasRead() = runTest {
        val client = FakeClient().apply { answer = offered }
        val store = AssistantsStore(client)
        store.readIfMissing(reader)
        assertEquals(offered, store.offer(reader))
        store.readIfMissing(reader)
        assertEquals(listOf("read"), client.calls)
        store.readIfMissing(other)
        assertEquals(listOf("read", "read"), client.calls)
    }

    /** The page opened while Settings' read waits: it waits too, and reads again only if that read failed. */
    @Test
    fun thePageWaitsForTheReadUnderWayAndReadsAgainOnlyIfItFailed() = runTest {
        val client = FakeClient().apply { answer = offered }
        val store = AssistantsStore(client)
        client.holding = CompletableDeferred()
        val reading = async { store.read(reader) }
        runCurrent()
        val page = async { store.readIfMissing(reader) }
        runCurrent()
        assertEquals(listOf("read"), client.calls)
        client.holding?.complete(Unit)
        reading.await()
        page.await()
        assertEquals(listOf("read"), client.calls)
        assertEquals(offered, store.offer(reader))

        val again = AssistantsStore(client)
        client.calls.clear()
        client.holding = CompletableDeferred()
        client.failNext = IOException("offline")
        val failing = async { again.read(reader) }
        runCurrent()
        val retry = async { again.readIfMissing(reader) }
        runCurrent()
        client.holding?.complete(Unit)
        failing.await()
        retry.await()
        assertEquals(listOf("read", "read"), client.calls)
        assertEquals(offered, again.offer(reader))
    }

    @Test
    fun disconnectTakesTheAssistantAway() = runTest {
        val client = FakeClient().apply { answer = offered }
        val store = AssistantsStore(client)
        store.read(reader)

        assertTrue(store.revoke(reader, claude.id))
        assertEquals(listOf(chatGpt), store.offer(reader)?.connections)
        assertEquals(listOf("read", "revoke ${claude.id}"), client.calls)
        assertFalse(store.workingFlow.value)
        assertNull(store.failureFlow.value)
    }

    @Test
    fun aFailedDisconnectKeepsTheAssistantAndSaysWhy() = runTest {
        val client = FakeClient().apply { answer = offered }
        val store = AssistantsStore(client)
        store.read(reader)
        client.revokeFailure = DeliveryApiError.ServiceFailed(502)

        assertFalse(store.revoke(reader, claude.id))
        assertEquals(offered, store.offer(reader))
        assertTrue(store.failureFlow.value is DeliveryApiError.ServiceFailed)
        assertFalse(store.workingFlow.value)

        // The next Disconnect starts without it, and no other begins while one waits.
        client.revokeFailure = null
        client.revoking = CompletableDeferred()
        val revoking = async { store.revoke(reader, claude.id) }
        runCurrent()
        assertTrue(store.workingFlow.value)
        assertNull(store.failureFlow.value)
        assertFalse(store.revoke(reader, chatGpt.id))
        client.revoking?.complete(Unit)
        assertTrue(revoking.await())
        assertEquals(listOf("read", "revoke ${claude.id}", "revoke ${claude.id}"), client.calls)

        // Settings closing forgets why one failed.
        client.revokeFailure = IOException("offline")
        assertFalse(store.revoke(reader, chatGpt.id))
        assertNotNull(store.failureFlow.value)
        store.dismiss()
        assertNull(store.failureFlow.value)
    }

    @Test
    fun aReadThatAnswersAfterADisconnectBeganIsSetAside() = runTest {
        val client = FakeClient().apply { answer = offered }
        val store = AssistantsStore(client)
        store.read(reader)
        client.holding = CompletableDeferred()
        val reading = async { store.read(reader) }
        runCurrent()
        assertTrue(store.revoke(reader, claude.id))
        client.holding?.complete(Unit)
        reading.await()
        assertEquals(listOf(chatGpt), store.offer(reader)?.connections)
    }

    @Test
    fun theSwitchSavesTheChoiceAndAFailureKeepsTheOldOne() = runTest {
        val client = FakeClient().apply { answer = offered }
        val store = AssistantsStore(client)
        store.read(reader)
        assertTrue(store.setNotify(reader, false))
        assertEquals(false, store.offer(reader)?.notifyAdded)

        client.notifyFailure = IOException("offline")
        assertFalse(store.setNotify(reader, true))
        assertEquals(false, store.offer(reader)?.notifyAdded)
        assertNotNull(store.failureFlow.value)
        assertEquals(listOf("read", "notify false", "notify true"), client.calls)
    }
}
