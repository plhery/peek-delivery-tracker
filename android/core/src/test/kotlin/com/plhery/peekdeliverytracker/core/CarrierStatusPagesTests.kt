package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.CarrierId
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/** Where a parcel's page leads to read what its carrier's statuses mean (the web's `statuses.test.ts`). */
class CarrierStatusPagesTests {
    private val module = """
        // Generated from content/carriers by scripts/generate-guides.mjs. Do not edit.
        export const CARRIER_STATUS_PAGES: Record<Locale, string> = {
          "en": "quickpac planzer aliexpress=cainiao",
          "de": "quickpac planzer",
          "fr": "aliexpress=cainiao",
          "pt-br": "",
        };
    """.trimIndent()

    private val pages = CarrierStatusPages.parse(module)

    @Test
    fun aCarrierWithAStatusSectionLeadsToItInTheReadersLanguage() {
        assertEquals("https://peek.example/carriers/planzer#statuses", pages.url(CarrierId("planzer"), "https://peek.example", AppLanguage.En))
        assertEquals("https://peek.example/de/carriers/planzer#statuses", pages.url(CarrierId("planzer"), "https://peek.example/", AppLanguage.De))
    }

    @Test
    fun aCarrierWhosePageHasAnotherIdLeadsToThatPage() {
        assertEquals("https://peek.example/fr/carriers/cainiao#statuses", pages.url(CarrierId("aliexpress"), "https://peek.example", AppLanguage.Fr))
    }

    @Test
    fun aCarrierWithoutOneInThatLanguageLeadsNowhere() {
        assertNull(pages.url(CarrierId("dhl"), "https://peek.example", AppLanguage.En))
        assertNull(pages.url(CarrierId("planzer"), "https://peek.example", AppLanguage.Fr))
        assertNull(pages.url(CarrierId("planzer"), "https://peek.example", AppLanguage.PtBr))
        assertNull(pages.url(CarrierId("planzer"), "https://peek.example", AppLanguage.Ru))
        assertNull(pages.url(CarrierId(""), "https://peek.example", AppLanguage.PtBr))
    }

    @Test
    fun theBuildCarriesTheWebsListInEveryLanguage() {
        val shared = CarrierStatusPages.shared
        for (language in AppLanguage.entries) assertTrue(language.rawValue, shared.has(language))
        val module = SharedResources.text(CarrierStatusPages.RESOURCE)
        val english = Regex("""^\s*"en": "([^"]*)"""", RegexOption.MULTILINE).find(module)!!.groupValues[1].split(' ')
        assertTrue("English lists carriers", english.size > 10)
        val first = english.first()
        assertEquals(
            "https://peek.example/carriers/${first.substringAfter('=', first)}#statuses",
            shared.url(CarrierId(first.substringBefore('=')), "https://peek.example", AppLanguage.En),
        )
    }
}
