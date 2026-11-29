package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.AppNotice
import java.util.UUID
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

/**
 * The notice the server sets at the top of the parcel list ([AppNotice]), served to the apps that name themselves in
 * `X-Peek-App` ([header]; none for a version the server would not read). The account's parcel list and a link's parcel
 * carry it, and the last of them to answer says which notice shows, or that none does. Its reader hides one by its id,
 * which the phone keeps; the server never changes a notice, so another one has another id and shows.
 */
class AppNotices(private val defaults: UserDefaults, val header: String?) {
    private val lock = Any()
    private var heard: AppNotice? = null
    private val _shown = MutableStateFlow<AppNotice?>(null)

    /** The notice heard last, unless its reader hid it. */
    val shown: StateFlow<AppNotice?> = _shown.asStateFlow()

    /** An answer that carries a notice, or none: no notice takes the one shown away. */
    fun heard(notice: AppNotice?) = synchronized(lock) {
        heard = notice
        _shown.value = notice?.takeUnless { it.id in hidden() }
    }

    /** Hides the notice for good, on this phone. */
    fun hide(id: UUID) = synchronized(lock) {
        val kept = (hidden() - id).takeLast(HIDDEN_KEPT - 1) + id
        defaults.set(kept.joinToString(" ") { it.uuidString }, forKey = KEY)
        _shown.value = heard?.takeUnless { it.id in kept }
    }

    private fun hidden(): List<UUID> =
        defaults.string(forKey = KEY).orEmpty().split(' ').mapNotNull { runCatching { UUID.fromString(it) }.getOrNull() }

    companion object {
        /** The header the app names itself in, only on the requests whose answer carries a notice. */
        const val HEADER_NAME = "X-Peek-App"

        private const val KEY = "sdt.appNoticesHidden.v1"

        /** A notice lasts 30 days at most, and few are ever set: the latest hidden are the only ones that can come back. */
        private const val HIDDEN_KEPT = 20

        /** What the server reads in `X-Peek-App` (contracts/openapi.json). */
        private val HEADER = Regex("android [0-9]{1,4}(\\.[0-9]{1,4}){1,3} [0-9]{1,9}")

        /** `X-Peek-App` for this build, `android <version> <build>`, or null for a version the server would not read. */
        fun header(version: String, build: Int): String? = "android $version $build".takeIf(HEADER::matches)

        /** The notice in [language], else in English; null when it has neither, and so nothing to show. */
        fun text(notice: AppNotice, language: AppLanguage): String? {
            fun text(code: String) = notice.texts.firstOrNull { it.language == code }?.text?.trim()?.takeIf(String::isNotEmpty)
            return text(language.rawValue) ?: text(AppLanguage.En.rawValue)
        }

        /** The notice's button: none for a value the app does not know, or a page without a site to name. */
        fun button(notice: AppNotice): Button? = when (notice.button) {
            "update" -> Button.Update
            "website" -> notice.url?.let { url -> site(url)?.let { Button.Website(url, it) } }
            else -> null
        }

        /** The site the `website` button names ("Open peektracker.com"): the page's host without "www.". */
        private fun site(url: String): String? {
            val host = runCatching { java.net.URI(url).takeIf { it.scheme == "https" || it.scheme == "http" }?.host }.getOrNull()
            return host?.takeIf(String::isNotEmpty)?.removePrefix("www.")
        }
    }

    sealed interface Button {
        /** "appNotice.update": the app's page in its store. */
        data object Update : Button

        /** "appNotice.website" with the [site]'s name: the page at [url]. */
        data class Website(val url: String, val site: String) : Button
    }
}
