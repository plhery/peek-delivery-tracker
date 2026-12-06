package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.CarrierId

/**
 * Where a reader reads what a carrier's statuses mean, as the web's `carrierStatusesPath`: the status section of the
 * carrier's page on the site in the app's language, for the carriers whose page in it has one. [pages] holds, by
 * language, the carriers' ids in the catalog, with `=<page id>` after one whose page has another id, separated by
 * spaces. The list is the web's own, `src/generated/carrierStatuses.ts`, which generate-guides writes from
 * content/carriers and the build copies in ([shared]). Only a server whose catalog says `guidePages` serves the pages.
 */
class CarrierStatusPages(private val pages: Map<String, String>) {
    /** Whether the list has [language]. */
    fun has(language: AppLanguage): Boolean = pages[language.rawValue] != null

    /**
     * The address of [carrier]'s status section on the site at [baseUrl] for a reader of [language], or null where
     * its page in that language has none. English has no prefix; the page's id leads on to its address there.
     */
    fun url(carrier: CarrierId, baseUrl: String, language: AppLanguage): String? {
        val list = pages[language.rawValue] ?: return null
        for (entry in list.split(' ')) {
            val catalog = entry.substringBefore('=')
            if (catalog.isEmpty() || catalog != carrier.rawValue) continue
            val page = entry.substringAfter('=', catalog)
            val path = if (language == AppLanguage.En) "carriers/$page" else "${language.rawValue}/carriers/$page"
            return baseUrl.appendingPath(path) + "#$ANCHOR"
        }
        return null
    }

    companion object {
        /** The address of a carrier page's status section, beside its heading's own (the web's `STATUS_ANCHOR`). */
        const val ANCHOR = "statuses"

        /** One language's line of the generated module: `"pt-br": "…",`. */
        private val ENTRY = Regex("""^\s*"([a-z]{2}(?:-[a-z]{2})?)": "([^"]*)",?\s*$""", RegexOption.MULTILINE)

        /** The lists of the web's generated module (`CARRIER_STATUS_PAGES`). */
        fun parse(module: String): CarrierStatusPages =
            CarrierStatusPages(ENTRY.findAll(module).associate { it.groupValues[1] to it.groupValues[2] })

        /** The lists this build carries; none where the module is missing, so no page links a status section. */
        val shared: CarrierStatusPages by lazy {
            runCatching { parse(SharedResources.text(RESOURCE)) }.getOrElse { CarrierStatusPages(emptyMap()) }
        }

        internal const val RESOURCE = "carrierStatuses.ts"
    }
}
