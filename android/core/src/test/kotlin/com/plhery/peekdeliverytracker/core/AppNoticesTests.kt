package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.AppNotice
import com.plhery.peekdeliverytracker.core.api.AppNoticeText
import java.util.Locale
import java.util.UUID
import kotlinx.coroutines.test.runTest
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.jsonArray
import kotlinx.serialization.json.jsonObject
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

/** The server's notice at the top of the parcel list: who asks for one, which shows, in which language, and hiding it. */
class AppNoticesTests {
    private val configuration = AppConfiguration(
        mode = AppConfiguration.Mode.Api, apiBaseUrl = "https://peek.example", supabaseUrl = "https://peek.example", supabasePublishableKey = "public",
        googleAuthEnabled = false, appleAuthEnabled = false, emailOtpEnabled = true, appGroupIdentifier = "harness.test",
    )
    private val first = UUID.fromString("51000000-0000-4000-8000-000000000001")
    private val second = UUID.fromString("51000000-0000-4000-8000-000000000002")
    private val noticeJson = """{"id":"$first","texts":[{"language":"en","text":"An update is on its way."},""" +
        """{"language":"fr","text":"Une mise à jour arrive."}],"button":"update"}"""

    private val fixtures by lazy { Json.parseToJsonElement(SharedResources.text("ContractFixtures.json")).jsonObject }
    private val parcel by lazy { fixtures["packageList"]!!.jsonObject["packages"]!!.jsonArray[0].toString() }
    private val publicParcel by lazy { fixtures["publicParcel"]!!.toString() }

    private fun notice(id: UUID = first, texts: List<Pair<String, String>> = listOf("en" to "Update Peek."), button: String? = null, url: String? = null) =
        AppNotice(id, texts.map { AppNoticeText(it.first, it.second) }, button, url)

    private fun verification() = NativeVerification(
        NativeAttestProvider(supported = { false }, generateKey = { "" }, attest = { _, _ -> ByteArray(0) }, assert = { _, _ -> ByteArray(0) }),
        TurnstilePresenter { throw NativeVerificationFailed() }, emptyMap(), {}, language = { AppLanguage.En },
    )

    private fun account(transport: HttpTransport, notices: AppNotices?) = DeliveryApiClient(
        configuration, TestSession(), transport, verification(), deviceName = "Synthetic phone", region = { Locale.UK }, notices = notices,
    )

    @Test
    fun theAppNamesItselfAsTheServerReadsIt() {
        assertEquals("android 1.1.30 24", AppNotices.header("1.1.30", 24))
        assertEquals("android 2.0 1", AppNotices.header("2.0", 1))
        // A version the server would not read: it would serve no notice, so none is asked for.
        assertNull(AppNotices.header("1.1.30-debug", 24))
        assertNull(AppNotices.header("1", 24))
        assertNull(AppNotices.header("1.1.30", -1))
    }

    @Test
    fun theNoticeIsReadInTheAppsLanguageElseInEnglish() {
        val notice = notice(texts = listOf("en" to "Update Peek.", "fr" to "Mettez Peek à jour.", "pt-br" to "Atualize o Peek.", "de" to "  "))
        assertEquals("Mettez Peek à jour.", AppNotices.text(notice, AppLanguage.Fr))
        assertEquals("Atualize o Peek.", AppNotices.text(notice, AppLanguage.PtBr))
        assertEquals("Update Peek.", AppNotices.text(notice, AppLanguage.Pt))
        assertEquals("Update Peek.", AppNotices.text(notice, AppLanguage.De))
        assertNull(AppNotices.text(notice(texts = listOf("fr" to "Seulement en français.")), AppLanguage.It))
    }

    @Test
    fun aButtonShowsOnlyForAValueTheAppKnows() {
        assertEquals(AppNotices.Button.Update, AppNotices.button(notice(button = "update")))
        assertEquals(
            AppNotices.Button.Website("https://www.peek.example/help", "peek.example"),
            AppNotices.button(notice(button = "website", url = "https://www.peek.example/help")),
        )
        assertNull(AppNotices.button(notice(button = "website")))
        assertNull(AppNotices.button(notice(button = "website", url = "javascript:alert(1)")))
        assertNull(AppNotices.button(notice(button = "survey", url = "https://peek.example/")))
        assertNull(AppNotices.button(notice()))
    }

    @Test
    fun aHiddenNoticeStaysHiddenAndAnotherShows() {
        val defaults = MemoryDefaults()
        val notices = AppNotices(defaults, "android 1.1.30 24")
        notices.heard(notice(first))
        assertEquals(first, notices.shown.value?.id)

        notices.hide(first)
        assertNull(notices.shown.value)
        notices.heard(notice(first))
        assertNull(notices.shown.value)
        // The phone keeps it hidden from one launch to the next.
        val next = AppNotices(defaults, "android 1.1.30 24")
        next.heard(notice(first))
        assertNull(next.shown.value)

        next.heard(notice(second))
        assertEquals(second, next.shown.value?.id)
        // An answer without one takes it away.
        next.heard(null)
        assertNull(next.shown.value)
    }

    @Test
    fun theLatestHiddenAreKept() {
        val defaults = MemoryDefaults()
        val notices = AppNotices(defaults, "android 1.1.30 24")
        val ids = (1..25).map { UUID.fromString("52000000-0000-4000-8000-%012d".format(Locale.ROOT, it)) }
        ids.forEach(notices::hide)
        notices.heard(notice(ids.first()))
        assertEquals(ids.first(), notices.shown.value?.id)
        notices.heard(notice(ids.last()))
        assertNull(notices.shown.value)
        notices.heard(notice(ids[5]))
        assertNull(notices.shown.value)
    }

    @Test
    fun theAccountsListAsksForTheNoticeAndShowsIt() = runTest {
        val transport = RecordingTransport { jsonResponse(200, """{"packages":[$parcel],"notice":$noticeJson}""") }
        val notices = AppNotices(MemoryDefaults(), "android 1.1.30 24")

        assertEquals(1, account(transport, notices).listPackages().size)

        assertEquals("android 1.1.30 24", transport.requests.single().header("X-Peek-App"))
        assertEquals(first, notices.shown.value?.id)
        assertEquals("Une mise à jour arrive.", AppNotices.text(notices.shown.value!!, AppLanguage.Fr))

        // The next list without one ends it.
        transport.handler = { jsonResponse(200, """{"packages":[$parcel]}""") }
        account(transport, notices).listPackages()
        assertNull(notices.shown.value)
    }

    @Test
    fun aNoticeTheAppCantReadNeverStopsTheList() = runTest {
        val transport = RecordingTransport { jsonResponse(200, """{"packages":[$parcel],"notice":{"id":"not-an-id","texts":"?"}}""") }
        val notices = AppNotices(MemoryDefaults(), "android 1.1.30 24")
        notices.heard(notice(second))

        assertEquals(1, account(transport, notices).listPackages().size)
        assertNull(notices.shown.value)
    }

    @Test
    fun withoutAVersionTheServerReadsNoNoticeIsAskedFor() = runTest {
        val transport = RecordingTransport { jsonResponse(200, """{"packages":[$parcel],"notice":$noticeJson}""") }
        val notices = AppNotices(MemoryDefaults(), header = null)

        account(transport, notices).listPackages()
        account(transport, null).listPackages()

        assertEquals(listOf<String?>(null, null), transport.requests.map { it.header("X-Peek-App") })
        assertNull(notices.shown.value)
    }

    @Test
    fun aLinksParcelCarriesTheNoticeToo() = runTest {
        val served = publicParcel.removeSuffix("}") + ""","notice":$noticeJson}"""
        val transport = RecordingTransport { jsonResponse(200, served) }
        val notices = AppNotices(MemoryDefaults(), "android 1.1.30 24")
        val client = DeviceParcelClient.api(configuration, transport, verification(), region = { Locale.UK }, notices = notices)

        client.read("k7Qm2xHd9RtW", null)
        assertEquals(first, notices.shown.value?.id)
        transport.handler = { jsonResponse(200, publicParcel) }
        client.check!!("k7Qm2xHd9RtW", "K".repeat(43))
        assertNull(notices.shown.value)

        assertEquals(listOf("android 1.1.30 24", "android 1.1.30 24"), transport.requests.map { it.header("X-Peek-App") })
    }
}
