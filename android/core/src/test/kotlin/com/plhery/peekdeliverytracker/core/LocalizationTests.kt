package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.api.ErrorResponse
import com.plhery.peekdeliverytracker.core.api.ErrorResponseScope
import com.plhery.peekdeliverytracker.core.api.EventPlace
import com.plhery.peekdeliverytracker.core.api.EventPlacePrecision
import com.plhery.peekdeliverytracker.core.api.PlannedTrackingEvent
import com.plhery.peekdeliverytracker.core.api.ScanTemplate
import com.plhery.peekdeliverytracker.core.api.TrackingEvent
import com.plhery.peekdeliverytracker.core.api.TrackingStage
import com.plhery.peekdeliverytracker.core.api.WrittenPlace
import kotlinx.serialization.builtins.MapSerializer
import kotlinx.serialization.builtins.serializer
import kotlinx.serialization.json.Json
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import java.time.Instant
import java.time.LocalDateTime
import java.time.ZoneId
import java.util.UUID

/** LocalizationTests.swift: the app's copy in its ten languages, its dates, counts and places. */
class LocalizationTests {
    @Test
    fun frenchDropsTheEOfDeAndQueBeforeAVowel() {
        val french = Localizer(AppLanguage.Fr)
        assertEquals("En attente d’Amazon", french.text("status.waitingFor", mapOf("carrier" to "Amazon")))
        assertEquals("En attente d’Évri", french.text("status.waitingFor", mapOf("carrier" to "Évri")))
        for (carrier in listOf("La Poste", "Yodel", "Hermes", "4PX")) {
            assertEquals("En attente de $carrier", french.text("status.waitingFor", mapOf("carrier" to carrier)))
        }
        assertEquals("D’UPS, ce qu’InPost dit", LittleWords.filled("De {{a}}, ce que {{b}} dit", mapOf("a" to "UPS", "b" to "InPost"), "fr"))
        assertEquals("Le monde Amazon", LittleWords.filled("Le monde {{a}}", mapOf("a" to "Amazon"), "fr"))
        assertEquals("Waiting for Amazon", Localizer(AppLanguage.En).text("status.waitingFor", mapOf("carrier" to "Amazon")))
    }

    @Test
    fun noValueIsReadAsAPlaceholder() {
        val values = mapOf("name" to "Gift {{carrier}} $1 {{name}}", "carrier" to "DHL {{detail}}", "detail" to "{{count}}", "count" to "2")
        assertEquals(
            "Gift {{carrier}} $1 {{name}} from DHL {{detail}}: {{count}}, 2.",
            LittleWords.filled("{{name}} from {{carrier}}: {{detail}}, {{count}}.", values, "en"),
        )
        assertEquals("Lamp at {{time}}", LittleWords.filled("{{name}} at {{time}}", mapOf("name" to "Lamp"), "en"))
        assertEquals("日.", LittleWords.filled("{{a}}{{b}}", mapOf("a" to "日", "b" to "."), "zh"))
        assertEquals("1:10 p. m. b", LittleWords.filled("{{time}}. {{b}}", mapOf("time" to "1:10 p. m.", "b" to "b"), "es"))
    }

    @Test
    fun theWordsAroundAValueDrawnOnItsOwnSuitIt() {
        fun around(message: String, value: String, language: String) = LittleWords.around(message, "name", value, language)
        assertEquals("你的好友" to "给你发来了邀请", around("你的好友 {{name}} 给你发来了邀请", "小明", "zh"))
        assertEquals("你的好友 " to " 给你发来了邀请", around("你的好友 {{name}} 给你发来了邀请", "Anna", "zh"))
        assertEquals("Le colis d’" to "", around("Le colis de {{name}}", "Anna", "fr"))
    }

    /** The cases of src/i18n.test.tsx, "the little words before a value". */
    @Test
    fun theLittleWordsSuitTheValueAfterThem() {
        fun written(language: String, message: String, value: String) = LittleWords.filled(message, mapOf("value" to value), language)
        assertEquals("Annunciato ad Amazon", written("it", "Annunciato a {{value}}", "Amazon"))
        assertEquals("Annunciato a Evri", written("it", "Annunciato a {{value}}", "Evri"))
        assertEquals("Vista Amazon", written("it", "Vista {{value}}", "Amazon"))
        assertEquals("Доставлено об 11:05", written("uk", "Доставлено о {{value}}", "11:05"))
        assertEquals("Доставлено о 10:05", written("uk", "Доставлено о {{value}}", "10:05"))
        assertEquals("Доставлено о 1:05 пп", written("uk", "Доставлено о {{value}}", "1:05 пп"))
        assertEquals("Entregado a la 1:10 p. m.", written("es", "Entregado a las {{value}}", "1:10 p. m."))
        assertEquals("Entregado a las 13:10", written("es", "Entregado a las {{value}}", "13:10"))
        assertEquals("después de la 01:10", written("es", "después de las {{value}}", "01:10"))
        assertEquals("Entregue à 01:10", written("pt", "Entregue às {{value}}", "01:10"))
        assertEquals("desde a 1:10 PM, depois da 1:10 PM", written("pt-br", "desde as {{value}}, depois das {{value}}", "1:10 PM"))
        assertEquals("Mostrar as 12 atualizações", written("pt", "Mostrar as {{value}} atualizações", "12"))
        assertEquals("Consegnato all’1:10 PM", written("it", "Consegnato alle {{value}}", "1:10 PM"))
        assertEquals("entro l’1:10 PM, dall’1:10 PM", written("it", "entro le {{value}}, dalle {{value}}", "1:10 PM"))
        assertEquals("Consegnato alle 01:10", written("it", "Consegnato alle {{value}}", "01:10"))
        // Chinese spaces a sentence by what stands in it.
        assertEquals("预计今天 07:00 送达", written("zh", "预计{{value}}送达", "今天 07:00"))
        assertEquals("预计12月27日周日送达", written("zh", "预计{{value}}送达", "12月27日周日"))
        assertEquals("已于 14:09 签收", written("zh", "已于 {{value}} 签收", "14:09"))
        assertEquals("已于下午2:09 签收", written("zh", "已于 {{value}} 签收", "下午2:09"))
        assertEquals("由 DHL 派送", written("zh", "由 {{value}} 派送", "DHL"))
        assertEquals("由顺丰速运派送", written("zh", "由 {{value}} 派送", "顺丰速运"))
        // A value with a full stop of its own ends the sentence with it.
        assertEquals("Se entregó ayer a las 2:10 p. m.", written("es", "Se entregó ayer a las {{value}}.", "2:10 p. m."))
        assertEquals("Se entregó ayer a las 14:10.", written("es", "Se entregó ayer a las {{value}}.", "14:10"))
        assertEquals("Vicino ad Aosta", Localizer(AppLanguage.It).text("map.usualPlace", mapOf("place" to "Aosta")))
        assertEquals("Vicino ad Aosta", ExtensionLocalizer("it").text("map.usualPlace", mapOf("place" to "Aosta")))
    }

    /** As src/lib/format.test.ts. */
    @Test
    fun theFirstOfAMonthIsWrittenAsTheLanguageSaysIt() {
        assertEquals("1er janvier 2027", LittleWords.firstOfMonth("1 janvier 2027", "fr"))
        assertEquals("vendredi 1er janvier 2027", LittleWords.firstOfMonth("vendredi 1 janvier 2027", "fr"))
        assertEquals("21 janvier 2027", LittleWords.firstOfMonth("21 janvier 2027", "fr"))
        assertEquals("1º de janeiro de 2027", LittleWords.firstOfMonth("1 de janeiro de 2027", "pt-br"))
        assertEquals("1 de janeiro de 2027", LittleWords.firstOfMonth("1 de janeiro de 2027", "pt"))
        val first = LocalDateTime.of(2027, 1, 1, 14, 5).atZone(ZoneId.systemDefault()).toInstant()
        assertEquals("ven 1er janv", Localizer(AppLanguage.Fr).shortDate(first, now = first))
        assertEquals("sex 1º jan", Localizer(AppLanguage.PtBr).shortDate(first, now = first))
        assertEquals("ven 1 gen", Localizer(AppLanguage.It).shortDate(first, now = first))
        assertEquals("Fr 1. Jan", Localizer(AppLanguage.De).shortDate(first, now = first))
    }

    /** As src/lib/format.test.ts. */
    @Test
    fun sentencesAndNamesInARow() {
        assertEquals("Ask DHL or the shop. Peek can’t pass an address on.", LittleWords.sentences("Ask DHL or the shop.", "Peek can’t pass an address on."))
        assertEquals("请联系 DHL 或商家。Peek 无法转交地址。", LittleWords.sentences("请联系 DHL 或商家。", "Peek 无法转交地址。"))
        assertEquals("Peek can’t pass an address on.", LittleWords.sentences(null, "Peek can’t pass an address on."))
        assertEquals("Today, 13:00–17:00.", LittleWords.ended("Today, 13:00–17:00", "en"))
        assertEquals("No date yet…", LittleWords.ended("No date yet…", "en"))
        assertEquals("今天 13:00–17:00。", LittleWords.ended("今天 13:00–17:00", "zh"))
        assertEquals("还没有日期。", LittleWords.ended("还没有日期。", "zh"))
        val chinese = AppLanguage.Zh.locale
        assertEquals("DHL、UPS 和 DPD", LittleWords.nameList(listOf("DHL", "UPS", "DPD"), chinese))
        assertEquals("DHL 和顺丰速运", LittleWords.nameList(listOf("DHL", "顺丰速运"), chinese))
        assertEquals("DHL und Evri", LittleWords.nameList(listOf("DHL", "Evri"), AppLanguage.De.locale))
        assertEquals("DHL", LittleWords.nameList(listOf("DHL"), chinese))
    }

    @Test
    fun oidcSignInCopyUsesTheConfiguredProviderInEveryLanguage() {
        val localizer = Localizer(AppLanguage.En)
        for (language in AppLanguage.entries) {
            localizer.language = language
            for (key in listOf("auth.oidc", "auth.oidcOpening", "auth.oidcFailed")) {
                val text = localizer.text(key, mapOf("provider" to "Authentik"))
                assertTrue("$language.$key", text.contains("Authentik"))
                assertFalse("$language.$key", text.contains("{{provider}}"))
            }
        }
    }

    @Test
    fun sharedTrackingMessagesPreserveOriginalNotesAndHideDiagnostics() {
        val localizer = Localizer(AppLanguage.En)
        for (language in AppLanguage.entries) {
            localizer.language = language
            assertEquals(localizer.text("event.carrier.exception"), localizer.eventDescription("Shipment exception"))
            assertEquals(
                localizer.text("event.carrier.facilityArrival", mapOf("carrier" to "Dachser")),
                localizer.eventDescription("Shipment arrived at a Dachser facility"),
            )
            assertEquals("Scanned by Sophie at dock 12", localizer.eventDescription("Scanned by Sophie at dock 12"))
            assertEquals(localizer.text("tracking.failure.input"), localizer.trackingFailureMessage("carrier:input_required"))
            assertEquals(localizer.text("tracking.failure.severalParcels"), localizer.trackingFailureMessage("carrier:several_parcels"))
            assertEquals(localizer.text("detail.trackingUnavailable"), localizer.trackingFailureMessage("HTTP 403 private diagnostic"))
            assertEquals(localizer.text("detail.trackingUnavailable"), localizer.trackingFailureMessage("carrier:new_kind"))
        }
    }

    @Test
    fun noFailureSendsTheReaderToTheWebsiteOfACarrierWithoutAPage() {
        val localizer = Localizer(AppLanguage.En)
        val twins = mapOf(
            "carrier:schema" to "detail.trackingUnavailableNoWebsite",
            "HTTP 403 private diagnostic" to "detail.trackingUnavailableNoWebsite",
            "carrier:challenge" to "tracking.failure.challengeNoWebsite",
            "carrier:input_required" to "tracking.failure.inputNoWebsite",
            "carrier:invalid_input" to "tracking.failure.inputNoWebsite",
        )
        for (language in AppLanguage.entries) {
            localizer.language = language
            for ((code, key) in twins) {
                assertEquals("$language $code", localizer.text(key), localizer.trackingFailureMessage(code, website = false))
                assertNotEquals("$language $code", localizer.trackingFailureMessage(code), localizer.trackingFailureMessage(code, website = false))
            }
            // The others never mention the website, and stay as they are.
            for (code in listOf("carrier:several_parcels", "carrier:not_found", "carrier:rate_limited")) {
                assertEquals("$language $code", localizer.trackingFailureMessage(code), localizer.trackingFailureMessage(code, website = false))
            }
        }
        localizer.language = AppLanguage.En
        assertEquals(
            "More information is needed to check this shipment. Update its tracking details.",
            localizer.trackingFailureMessage("carrier:input_required", website = false),
        )
        assertFalse(localizer.trackingFailureMessage("carrier:challenge", website = false).contains("website"))
    }

    @Test
    fun deliveryWindowRejectsInvalidOrReversedStarts() {
        val localizer = Localizer(AppLanguage.En)
        val now = assertNotNull(DateParser.deliveryDate("2026-09-09"))
        assertEquals("tomorrow – Fri 11 Sep", localizer.deliveryWindow(from = "2026-09-10", to = "2026-09-11", now = now))
        for (from in listOf(null, "invalid", "2026-09-12", "2026-09-11")) {
            assertEquals("Fri 11 Sep", localizer.deliveryWindow(from = from, to = "2026-09-11", now = now))
        }
    }

    @Test
    fun deliveryEstimateGivesAWindowOfDaysByItsLastDayOnceItBegins() {
        val localizer = Localizer(AppLanguage.En)
        val now = settingTime(assertNotNull(DateParser.deliveryDate("2026-11-04")), hour = 20, minute = 45)
        // Not begun: both ends, as the carrier gives them.
        assertEquals("tomorrow – Fri 6 Nov", localizer.deliveryEstimate("2026-11-05", "2026-11-06", now))
        // Begun today or before: it may still come any day until its last.
        assertEquals("by Fri 6 Nov", localizer.deliveryEstimate("2026-11-04", "2026-11-06", now))
        assertEquals("by Fri 6 Nov", localizer.deliveryEstimate("2026-10-23", "2026-11-06", now))
        assertEquals("by tomorrow", localizer.deliveryEstimate("2026-11-03", "2026-11-05", now))
        assertEquals("today", localizer.deliveryEstimate("2026-11-02", "2026-11-04", now))
        assertEquals("today", localizer.deliveryEstimate(null, "2026-11-04", now))
        // The parcel's page gives the window whole, dating both ends once its first day has passed.
        assertEquals("today – Fri 6 Nov", localizer.deliveryWindow("2026-11-04", "2026-11-06", now))
        assertEquals("Tue 3 Nov – Fri 6 Nov", localizer.deliveryWindow("2026-11-03", "2026-11-06", now))
        // Where a line has room for one day, its last.
        assertEquals("by Fri 6 Nov", localizer.deliveryEstimateDay("2026-11-05", "2026-11-06", now))
        assertEquals("by tomorrow", localizer.deliveryEstimateDay("2026-11-04", "2026-11-05", now))
        assertEquals("Fri 6 Nov", localizer.deliveryEstimateDay(null, "2026-11-06", now))
        val by = listOf(
            Triple(AppLanguage.De, "bis Fr 6. Nov", "bis morgen"), Triple(AppLanguage.Fr, "d’ici ven 6 nov", "d’ici demain"),
            Triple(AppLanguage.Es, "a más tardar el vie 6 nov", "a más tardar mañana"), Triple(AppLanguage.Pl, "do pt 6 lis", "do jutra"),
            Triple(AppLanguage.Zh, "最晚11月6日周五", "最晚明天"),
        )
        for ((language, date, tomorrow) in by) {
            val words = Localizer(language)
            assertEquals(date, words.deliveryEstimate("2026-11-04", "2026-11-06", now))
            assertEquals(tomorrow, words.deliveryEstimate("2026-11-04", "2026-11-05", now))
        }
    }

    @Test
    fun deliveryWindowNamesTheDayOfAWindowWithinOneDayOnce() {
        val localizer = Localizer(AppLanguage.En)
        val now = assertNotNull(DateParser.deliveryDate("2026-09-09"))
        fun at(day: String, hour: Int) = DateParser.isoString(settingTime(assertNotNull(DateParser.deliveryDate(day)), hour = hour, minute = 0))
        assertEquals("Fri 11 Sep, 10:00–14:00", localizer.deliveryWindow(at("2026-09-11", 10), at("2026-09-11", 14), now = now))
        assertEquals("tomorrow, 08:00–18:00", localizer.deliveryWindow(at("2026-09-10", 8), at("2026-09-10", 18), now = now))
        // Across midnight, or from a day to a time, both ends keep their day.
        assertEquals("tomorrow, 22:00 – Fri 11 Sep, 02:00", localizer.deliveryWindow(at("2026-09-10", 22), at("2026-09-11", 2), now = now))
        assertEquals("Fri 11 Sep – Fri 11 Sep, 14:00", localizer.deliveryWindow("2026-09-11", at("2026-09-11", 14), now = now))
        // Once its first day has passed, each end keeps the time the carrier gave it.
        val thursday = assertNotNull(DateParser.deliveryDate("2026-09-10"))
        assertEquals("Wed 9 Sep, 16:00 – Fri 11 Sep, 10:00", localizer.deliveryWindow(at("2026-09-09", 16), at("2026-09-11", 10), now = thursday))
        assertEquals("Wed 9 Sep – Fri 11 Sep, 10:00", localizer.deliveryWindow("2026-09-09", at("2026-09-11", 10), now = thursday))
    }

    /** The iPad's variant, as `Localizer(onPad: true)` reads it. */
    @Test
    fun anIPadReadsItsOwnNameWhereTheCopyNamesTheIPhone() {
        val dictionaries = localizationDictionaries()
        val variants = dictionaries.getValue("en").keys.filter { it.endsWith(".ipad") }
        assertTrue(variants.contains("native.follow.action.ipad"))
        val pad = Localizer(AppLanguage.En, variant = "ipad")
        val phone = Localizer(AppLanguage.En)
        for (language in AppLanguage.entries) {
            pad.language = language
            phone.language = language
            val messages = dictionaries.getValue(language.rawValue)
            for (variant in variants) {
                val key = variant.dropLast(".ipad".length)
                assertEquals("$language.$key", messages[variant], pad.text(key))
                // "iPhon", not "iPhone": Polish declines it ("na tym iPhonie").
                assertFalse("$language.$key", pad.text(key).contains("iPhon"))
                assertEquals("$language.$key", messages[key], phone.text(key))
            }
        }
        pad.language = AppLanguage.En
        assertEquals("Follow on this iPad", pad.text("native.follow.action"))
        assertEquals("Account", pad.text("native.account"))
    }

    /** Android's variant, which the app reads on every phone, foldable and tablet: "this device", Android's settings. */
    @Test
    fun androidReadsItsOwnWordsWhereTheCopyNamesTheIPhone() {
        val dictionaries = localizationDictionaries()
        val variants = dictionaries.getValue("en").keys.filter { it.endsWith(".android") }
        assertTrue(variants.contains("native.follow.action.android"))
        val android = Localizer(AppLanguage.En, variant = "android")
        for (language in AppLanguage.entries) {
            android.language = language
            val messages = dictionaries.getValue(language.rawValue)
            for (variant in variants) {
                val key = variant.dropLast(".android".length)
                assertEquals("$language.$key", messages[variant], android.text(key))
                assertFalse("$language.$key", Regex("iPhon|iPad|Home Screen|Home-Bildschirm").containsMatchIn(android.text(key)))
            }
        }
        android.language = AppLanguage.En
        assertEquals("Follow on this device", android.text("native.follow.action"))
        assertEquals("Open Android settings", android.text("native.openSettings"))
        assertEquals("Account", android.text("native.account"))
    }

    @Test
    fun everyLanguageHasTheSameKeysAsEnglish() {
        val dictionaries = localizationDictionaries()
        val englishKeys = dictionaries.getValue("en").keys

        assertEquals(AppLanguage.entries.map { it.rawValue }.toSet(), dictionaries.keys)
        for (language in AppLanguage.entries.map { it.rawValue }.filter { it != "en" }) {
            assertEquals(language, englishKeys, dictionaries.getValue(language).keys)
        }
    }

    @Test
    fun translationsPreserveInterpolationVariables() {
        val dictionaries = localizationDictionaries()
        val english = dictionaries.getValue("en")

        for (language in AppLanguage.entries.map { it.rawValue }.filter { it != "en" }) {
            val translated = dictionaries.getValue(language)
            for ((key, englishValue) in english) {
                // Russian counts 21 and 101 as one too, so a count's one form may write the number where English writes 1.
                val value = translated[key] ?: ""
                val counted = key.endsWith(".one") && variables(value.replace("{{count}}", "")) == variables(englishValue)
                assertEquals("$language.$key", variables(englishValue), if (counted) variables(englishValue) else variables(value))
            }
        }
    }

    @Test
    fun notificationPresetCopyExistsInEveryLanguage() {
        val dictionaries = localizationDictionaries()
        val keys = NotificationPreset.entries.flatMap { listOf(it.titleKey, it.descriptionKey) }

        for ((language, values) in dictionaries) {
            for (key in keys) {
                assertFalse("$language.$key", (values[key] ?: "").isEmpty())
            }
        }
    }

    @Test
    fun notificationPresetsAreNamedAsOnTheWebsite() {
        val website = mapOf(
            AppLanguage.En to listOf("Every scan", "Important steps", "Delivery only"),
            AppLanguage.De to listOf("Jeden Scan", "Wichtige Schritte", "Nur die Zustellung"),
            AppLanguage.Fr to listOf("Chaque scan", "Étapes importantes", "Livraison seulement"),
            AppLanguage.It to listOf("Ogni scansione", "Passaggi importanti", "Solo la consegna"),
            AppLanguage.Es to listOf("Cada escaneo", "Pasos importantes", "Solo la entrega"),
            AppLanguage.Pt to listOf("Todos os registos", "Passos importantes", "Só a entrega"),
            AppLanguage.PtBr to listOf("Cada movimentação", "Etapas importantes", "Só a entrega"),
            AppLanguage.Pl to listOf("Każdy skan", "Ważne etapy", "Tylko doręczenie"),
            AppLanguage.Ru to listOf("Каждая отметка", "Важные этапы", "Только доставка"),
            AppLanguage.Zh to listOf("每次扫描", "重要环节", "仅派送当天"),
            AppLanguage.Uk to listOf("Кожна відмітка", "Важливі етапи", "Лише доставка"),
        )
        assertEquals(AppLanguage.entries.toSet(), website.keys)
        val localizer = Localizer(AppLanguage.En)
        for ((language, names) in website) {
            localizer.language = language
            assertEquals(language.rawValue, names, NotificationPreset.entries.map { localizer.text(it.titleKey) })
        }
    }

    @Test
    fun deliveryEmailCopyFillsItsVariablesInEveryLanguage() {
        val localizer = Localizer(AppLanguage.En)
        val address = "alex@example.com"
        for (language in AppLanguage.entries) {
            localizer.language = language
            val place = localizer.deliveryUpdatesPlace
            assertEquals("${localizer.text("settings.title")} › ${localizer.text("settings.deliveryUpdates")}", place)
            val preset = localizer.text(NotificationPreset.Important.titleKey)
            val filled = listOf(
                localizer.text("email.setting.body", mapOf("email" to address)) to address,
                localizer.text("email.parcel.title", mapOf("name" to "New sneakers")) to "New sneakers",
                localizer.text("email.parcel.notificationsBody", mapOf("preset" to preset)) to preset,
                localizer.text("email.parcel.emailBody", mapOf("email" to address)) to address,
                localizer.text("email.parcel.note", mapOf("place" to place)) to place,
                localizer.text("email.offer.body", mapOf("email" to address)) to address,
                localizer.text("email.offer.on", mapOf("place" to place)) to place,
            )
            for ((text, value) in filled) {
                assertTrue("${language.rawValue}: $text", text.contains(value))
                assertFalse("${language.rawValue}: $text", text.contains("{{"))
            }
            for (key in listOf(
                "email.section", "email.new", "email.setting.title", "email.setting.example", "email.setting.failed",
                "email.parcel.open", "email.parcel.notifications", "email.parcel.email", "email.offer.title",
                "auth.privacyLink", "alerts.turnOn", "onboarding.notifications.notNow", "native.done",
            )) {
                val text = localizer.text(key)
                assertFalse("${language.rawValue}.$key", text.isEmpty() || text == key || text.contains("{{"))
            }
        }
    }

    @Test
    fun nativeErrorAndSettingsCopyExistsInEveryLanguage() {
        val dictionaries = localizationDictionaries()
        val keys = listOf(
            "add.requirement.dpdPostcodeHelp",
            "add.requirement.dpdPostcodeOptionalHelp",
            "add.requirement.glsPostcodeOptionalHelp",
            "add.requirement.dhlPostcodeOptionalHelp",
            "add.requirement.canparPostcodeOptionalHelp",
            "add.requirement.postcodeOnlyOptionalHelp",
            "add.requirement.postnlPostcodeOptionalHelp",
            "add.requirement.trackingUrlHelp",
            "auth.emailOption",
            "native.configurationHelp",
            "native.appearance.title",
            "native.appearance.system",
            "native.appearance.light",
            "native.appearance.dark",
            "native.error.authenticationExpired",
            "native.auth.invalidResponse",
            "settings.sendFeedback",
            "settings.version",
            "widget.galleryName",
            "widget.galleryDescription",
        )

        for ((language, values) in dictionaries) {
            for (key in keys) {
                val value = values[key] ?: ""
                assertFalse("$language.$key", value.isEmpty())
                assertNotEquals("$language.$key", key, value)
            }
        }
    }

    @Test
    fun knownNativeErrorsUseTheSelectedLanguage() {
        val localizer = Localizer(AppLanguage.De)

        assertEquals(
            "Deine Anmeldung ist abgelaufen. Bitte melde dich erneut an.",
            localizer.errorMessage(DeliveryApiError.AuthenticationExpired()),
        )
        assertEquals("Die Anmeldung wurde abgebrochen.", localizer.errorMessage(AuthenticationError.OauthCancelled()))
    }

    /** C-ST30: checks still running after two minutes say so in the app's words, as an error and as a refresh's end. */
    @Test
    fun checksStillRunningSayTheRefreshTimeout() {
        val localizer = Localizer(AppLanguage.De)
        assertEquals(localizer.text("app.refreshTimeout"), localizer.errorMessage(DeliveryApiError.RefreshTimeout()))
        assertEquals("app.refreshTimeout", ParcelStore.RefreshResult.StillChecking.messageKey)
    }

    @Test
    fun commonScansReadInTheirTemplatesWordsForAReaderOfAnotherLanguage() {
        val pickedUp = ScanTemplate(id = "picked_up", language = "en")
        val german = Localizer(AppLanguage.De)
        assertEquals("Vom Paketdienst abgeholt", german.eventDescription("Item has been collected", pickedUp))
        assertEquals("Item has been collected", german.eventDescription("Item has been collected", null))
        assertEquals(
            "Item has been collected",
            german.eventDescription("Item has been collected", ScanTemplate(id = "not_a_template", language = "en")),
        )
        assertEquals("Coletada pela transportadora", Localizer(AppLanguage.PtBr).eventDescription("Item has been collected", pickedUp))
        assertEquals("Item has been collected", Localizer(AppLanguage.En).eventDescription("Item has been collected", pickedUp))
    }

    @Test
    fun serverErrorsAndAppEventsFollowTheSelectedLanguage() {
        val localizer = Localizer(AppLanguage.Fr)
        assertEquals("Ajouté à tes colis.", localizer.eventDescription("Tracking added"))
        assertEquals("Original carrier scan", localizer.eventDescription("Original carrier scan"))
        assertEquals(localizer.text("error.generic"), localizer.errorMessage(DeliveryApiError.Service("private SQL details")))
        assertEquals(
            localizer.text("error.invalidCode"),
            localizer.errorMessage(AuthenticationError.Server("Token has expired or is invalid")),
        )
    }

    /** As the iPhone: a failed Apple or Google sign-in points to email unless the failure says something specific. */
    @Test
    fun aFailedAppleOrGoogleSignInPointsToEmailUnlessItSaysSomethingSpecific() {
        val localizer = Localizer(AppLanguage.En, variant = "android")
        val email = "That didn’t work. Try again, or sign in with email."
        assertEquals(email, localizer.text("auth.providerFailed"))
        for (failure in listOf(
            kotlinx.coroutines.CancellationException("The signed-in account changed."),
            AuthenticationError.SessionSaveFailed(),
            AuthenticationError.RequestFailed(500),
            AuthenticationError.InvalidResponse(),
            AuthenticationError.MissingSession(),
            AuthenticationError.Server("Something unexpected"),
            AuthenticationError.Server("Bad ID token"),
            AuthenticationError.Server("Token has expired or is invalid"),
            IllegalStateException("synthetic"),
        )) {
            assertEquals(failure.toString(), email, localizer.providerSignInErrorMessage(failure))
        }
        assertEquals(localizer.text("error.connection"), localizer.providerSignInErrorMessage(java.io.IOException("offline")))
        assertEquals(
            localizer.text("native.auth.otherAppleAccount"),
            localizer.providerSignInErrorMessage(AuthenticationError.OtherAppleAccount()),
        )
        assertEquals(
            localizer.text("error.rateLimited"),
            localizer.providerSignInErrorMessage(AuthenticationError.Server("Request rate limit reached")),
        )
        assertEquals(localizer.errorMessage(ServerDown()), localizer.providerSignInErrorMessage(ServerDown()))
        assertEquals(
            "Das hat nicht geklappt. Versuche es erneut oder melde dich mit E-Mail an.",
            Localizer(AppLanguage.De).providerSignInErrorMessage(AuthenticationError.SessionSaveFailed()),
        )
    }

    /** As userMessages.test.tsx: a full account is told so where it adds a parcel, and otherwise where it restores one. */
    @Test
    fun aFullAccountIsToldSoAndARestoreIsNotToldToAdd() {
        val localizer = Localizer(AppLanguage.En)
        val full = DeliveryApiError.Service("Your delivery box has reached its parcel limit")
        val add = "Your list is full. Archive or delete a few parcels, then add this one."
        assertEquals(add, localizer.errorMessage(full))
        assertEquals(add, localizer.errorMessage(full, "order.failed"))
        for (restore in listOf("detail.restoreFailed", "order.restoreFailed")) {
            assertEquals("Your list is full. Archive or delete a few parcels, then try again.", localizer.errorMessage(full, restore))
        }
        assertEquals(
            "Couldn’t restore this parcel. Try again.",
            localizer.errorMessage(DeliveryApiError.Service("private SQL details"), "detail.restoreFailed"),
        )
    }

    /** As userMessages.test.tsx: the day's allowance lasts until tomorrow, not a moment. */
    @Test
    fun aUsedUpAllowanceSaysTomorrowAndOtherLimitsAMoment() {
        val localizer = Localizer(AppLanguage.En)
        val tomorrow = "Today’s tracking allowance is used up. Try again tomorrow."
        assertEquals(tomorrow, localizer.errorMessage(DeliveryApiError.AllowanceUsed()))
        assertEquals(tomorrow, localizer.errorMessage(DeliveryApiError.Service("Today’s tracking allowance is used up. Try again tomorrow.")))
        assertEquals("Please wait a moment before trying again.", localizer.errorMessage(DeliveryApiError.RateLimited(30.0)))
        assertTrue(DeliveryApiClient.allowanceUsed(ErrorResponse(error = "private diagnostics", scope = ErrorResponseScope.Daily)))
        assertTrue(DeliveryApiClient.allowanceUsed(ErrorResponse(error = "Today’s device allowance is used up. Try again tomorrow.")))
        assertFalse(DeliveryApiClient.allowanceUsed(ErrorResponse(error = "Too many requests")))
        localizer.language = AppLanguage.Fr
        assertEquals("La limite de suivi du jour est atteinte. Réessaie demain.", localizer.errorMessage(DeliveryApiError.AllowanceUsed()))
    }

    @Test
    fun polishPluralForms() {
        val localizer = Localizer(AppLanguage.Pl)
        for (count in listOf(0, 1, 2, 4, 5, 12, 14, 21, 22, 25, 101, 102, 112)) {
            val few = count in listOf(2, 4, 22, 102)
            val stamp = if (count == 1) "znaczek" else if (few) "znaczki" else "znaczków"
            val parcel = if (count == 1) "przesyłka" else if (few) "przesyłki" else "przesyłek"
            assertEquals("$count $stamp", localizer.text("friends.stampCount", mapOf("count" to count)))
            assertEquals(
                "$count $parcel",
                localizer.text(if (count == 1) "passport.parcels.one" else "passport.parcels.many", mapOf("count" to count)),
            )
        }
        assertEquals("1 dzień temu", localizer.text("time.daysAgo", mapOf("count" to 1)))
    }

    @Test
    fun theHistoryNamesTheZoneItsTimesAreInByItsNameForTheWholeYear() {
        val localizer = Localizer(AppLanguage.En)
        val paris = ZoneId.of("Europe/Paris")
        assertEquals("Central European Time", localizer.timeZoneName(paris))
        assertEquals(
            "Times are in your time zone: Central European Time.",
            localizer.text("timeline.timeZone", mapOf("zone" to localizer.timeZoneName(paris))),
        )
        localizer.language = AppLanguage.De
        assertEquals("Mitteleuropäische Zeit", localizer.timeZoneName(paris))
        for (language in AppLanguage.entries) {
            localizer.language = language
            val zone = localizer.timeZoneName(paris)
            val line = localizer.text("timeline.timeZone", mapOf("zone" to zone))
            assertTrue("$language", zone.isNotEmpty())
            assertTrue("$language", line.contains(zone))
            assertFalse("$language", line.contains("{{"))
        }
        // A scan the carrier dated by its day alone shows no time to name a zone for.
        val timed = TrackingEvent(
            id = UUID.randomUUID(), packageId = UUID.randomUUID(), stage = TrackingStage.InTransit, description = "Update",
            occurredAt = "2026-09-12T08:42:00Z",
        )
        assertTrue(timed.showsTime)
        assertFalse(timed.copy(day = "2026-09-12").showsTime)
        assertTrue(PlannedTrackingEvent(description = "Delivered", stage = TrackingStage.Delivered, occurredAt = "2026-09-12T15:00:00Z").showsTime)
        assertFalse(
            PlannedTrackingEvent(
                description = "Delivered", stage = TrackingStage.Delivered, occurredAt = "2026-09-11T22:00:00Z", day = "2026-09-12",
            ).showsTime,
        )
    }

    /** Polish, Russian and Ukrainian whole counts take CLDR's forms; Russian's and Ukrainian's `one` also counts 21, 31 and 101. */
    @Test
    fun countFormsInPolishRussianAndUkrainian() {
        val russian = mapOf(
            0.0 to "many", 1.0 to "one", 2.0 to "few", 4.0 to "few", 5.0 to "many", 11.0 to "many", 12.0 to "many",
            14.0 to "many", 21.0 to "one", 22.0 to "few", 25.0 to "many", 101.0 to "one", 111.0 to "many", 1.5 to "other",
        )
        for ((count, form) in russian) {
            assertEquals("ru $count", form, Localizer.countForm(count, AppLanguage.Ru))
            assertEquals("uk $count", form, Localizer.countForm(count, AppLanguage.Uk))
        }
        val polish = mapOf(
            1.0 to "one", 2.0 to "few", 5.0 to "many", 12.0 to "many", 21.0 to "many", 22.0 to "few", 0.0 to "many", 1.5 to "other",
        )
        for ((count, form) in polish) {
            assertEquals("pl $count", form, Localizer.countForm(count, AppLanguage.Pl))
        }
        for (language in AppLanguage.entries.filter { it != AppLanguage.Pl && it != AppLanguage.Ru && it != AppLanguage.Uk }) {
            assertEquals(language.rawValue, "one", Localizer.countForm(1.0, language))
            for (count in listOf(0.0, 2.0, 5.0, 21.0, 22.0, 1.5)) {
                assertEquals("${language.rawValue} $count", "other", Localizer.countForm(count, language))
            }
        }
    }

    /** A Russian count reads the copy's form for it, whatever words the copy has. */
    @Test
    fun russianCountsReadTheirForms() {
        val russian = localizationDictionaries().getValue("ru")
        val localizer = Localizer(AppLanguage.Ru)
        for ((count, key) in listOf(
            1 to "friends.stampCount.one", 21 to "friends.stampCount.one", 22 to "friends.stampCount.few",
            5 to "friends.stampCount", 11 to "friends.stampCount", 111 to "friends.stampCount",
        )) {
            val expected = russian.getValue(key).replace("{{count}}", "$count")
            assertEquals("$count", expected, localizer.text("friends.stampCount", mapOf("count" to count)))
        }
        assertEquals("21 марка", localizer.text("friends.stampCount", mapOf("count" to 21)))
        assertEquals("1.5 марок", localizer.text("friends.stampCount", mapOf("count" to 1.5)))
    }

    /** Device languages read as the web reads them, and a language Peek doesn't speak is none of its own. */
    @Test
    fun deviceLanguagesReadAsPeeksLanguages() {
        val tags = mapOf(
            "pt-BR" to AppLanguage.PtBr, "pt-PT" to AppLanguage.Pt, "pt" to AppLanguage.Pt, "ru-RU" to AppLanguage.Ru,
            "en-US" to AppLanguage.En, "zh-Hans-CN" to AppLanguage.Zh, "zh-Hans" to AppLanguage.Zh, "zh-CN" to AppLanguage.Zh,
            "zh" to AppLanguage.Zh, "zh-Hant-TW" to null, "zh-TW" to null, "zh-HK" to null, "nl-NL" to null,
        )
        for ((tag, language) in tags) {
            assertEquals(tag, language, AppLanguage.fromTag(tag))
        }
    }

    /** Every language is one the API names, with the locale its dates and numbers take and the catalog it reads. */
    @Test
    fun everyLanguageIsOneTheServiceNames() {
        for (language in AppLanguage.entries) {
            assertEquals(language.rawValue, NativePushLocale(language).rawValue)
        }
        assertEquals("pt-PT", AppLanguage.Pt.locale.toLanguageTag())
        assertEquals("pt-BR", AppLanguage.PtBr.locale.toLanguageTag())
        assertEquals("zh-Hans", AppLanguage.Zh.locale.toLanguageTag())
        assertEquals("ru", AppLanguage.Ru.locale.toLanguageTag())
        assertEquals(
            listOf("en", "de", "fr", "it", "es", "pt", "pt", "pl", "en", "en", "en"),
            AppLanguage.entries.map { it.catalogLanguage.rawValue },
        )
    }

    @Test
    fun newLanguageNamesAndCopy() {
        val localizer = Localizer(AppLanguage.En)
        for ((language, name, title) in listOf(
            Triple(AppLanguage.Es, "Español", "Entregas"),
            Triple(AppLanguage.Pt, "Português", "Entregas"),
            Triple(AppLanguage.Pl, "Polski", "Dostawy"),
            Triple(AppLanguage.PtBr, "Português (Brasil)", "Entregas"),
            Triple(AppLanguage.Ru, "Русский", "Доставки"),
            Triple(AppLanguage.Zh, "简体中文", "包裹"),
        )) {
            localizer.language = language
            assertEquals(name, language.nativeName)
            assertEquals(title, localizer.text("native.deliveries"))
        }
    }

    @Test
    fun readableCalendarDatesInEveryLanguage() {
        val localizer = Localizer(AppLanguage.En)
        val date = assertNotNull(DateParser.deliveryDate("2026-09-12"))
        val cases = listOf(
            AppLanguage.En to "Sat 12 Sep", AppLanguage.De to "Sa 12. Sept",
            AppLanguage.Fr to "sam 12 sept", AppLanguage.It to "sab 12 set",
            AppLanguage.Es to "sáb 12 sept", AppLanguage.Pt to "sábado 12 set",
            AppLanguage.PtBr to "sáb 12 set", AppLanguage.Pl to "sob 12 wrz",
            AppLanguage.Ru to "сб 12 сент", AppLanguage.Zh to "9月12日周六",
        )
        for ((language, expected) in cases) {
            localizer.language = language
            assertEquals(expected, localizer.shortDate(date, now = date))
            assertEquals(expected, localizer.expectedDelivery("2026-09-12", now = date.minusSeconds(3 * 86_400)))
        }
    }

    // As src/lib/format.test.ts: a carrier's plan names its day without the weekday, and the year only as the short date does.
    @Test
    fun aDayWithoutItsWeekdayInEveryLanguage() {
        val localizer = Localizer(AppLanguage.En)
        val date = assertNotNull(DateParser.deliveryDate("2026-09-12"))
        val cases = listOf(
            AppLanguage.En to "12 Sep", AppLanguage.De to "12. Sept", AppLanguage.Fr to "12 sept", AppLanguage.Ru to "12 сент",
            AppLanguage.Zh to "9月12日",
        )
        for ((language, expected) in cases) {
            localizer.language = language
            assertEquals(expected, localizer.shortDate(date, now = date, weekday = false))
        }
        val nextYear = assertNotNull(DateParser.deliveryDate("2027-09-12"))
        localizer.language = AppLanguage.En
        assertEquals("12 Sep 2026", localizer.shortDate(date, now = nextYear, weekday = false))
        localizer.language = AppLanguage.Zh
        assertEquals("2026年9月12日", localizer.shortDate(date, now = nextYear, weekday = false))
    }

    @Test
    fun singularCountsInEveryLanguage() {
        val localizer = Localizer(AppLanguage.En)
        val cases = listOf(
            listOf(AppLanguage.En, "stamp", "stamps", "Cancel 1 previous link"),
            listOf(AppLanguage.Fr, "timbre", "timbres", "Annuler 1 lien précédent"),
            listOf(AppLanguage.De, "Briefmarke", "Briefmarken", "1 früheren Link deaktivieren"),
            listOf(AppLanguage.It, "francobollo", "francobolli", "Annulla 1 link precedente"),
        )
        for ((language, singular, plural, link) in cases) {
            localizer.language = language as AppLanguage
            assertEquals("1 $singular", localizer.text("friends.stampCount", mapOf("count" to 1)))
            for (count in listOf(0, 2, 10)) {
                assertEquals("$count $plural", localizer.text("friends.stampCount", mapOf("count" to count)))
            }
            assertEquals(link, localizer.text("friends.cancelPrevious", mapOf("count" to 1)))
            assertEquals(localizer.text("friends.day"), localizer.text("friends.day", mapOf("count" to 1)))
        }
    }

    @Test
    fun relativeDeliveryDatesInEveryLanguage() {
        val localizer = Localizer(AppLanguage.En)
        val now = assertNotNull(DateParser.deliveryDate("2026-09-09"))
        val cases = listOf(
            AppLanguage.En to listOf("yesterday", "today", "tomorrow"),
            AppLanguage.De to listOf("gestern", "heute", "morgen"),
            AppLanguage.Fr to listOf("hier", "aujourd’hui", "demain"),
            AppLanguage.It to listOf("ieri", "oggi", "domani"),
            AppLanguage.Es to listOf("ayer", "hoy", "mañana"),
            AppLanguage.Pt to listOf("ontem", "hoje", "amanhã"),
            AppLanguage.PtBr to listOf("ontem", "hoje", "amanhã"),
            AppLanguage.Pl to listOf("wczoraj", "dziś", "jutro"),
            AppLanguage.Ru to listOf("вчера", "сегодня", "завтра"),
            AppLanguage.Zh to listOf("昨天", "今天", "明天"),
        )
        for ((language, labels) in cases) {
            localizer.language = language
            // Chinese runs a day and its time together with a space, as the web does.
            val separator = if (language == AppLanguage.Zh) " " else ", "
            for ((index, value) in listOf("2026-09-08", "2026-09-09", "2026-09-10").withIndex()) {
                val day = assertNotNull(DateParser.deliveryDate(value))
                val timestamp = settingTime(day, hour = 14, minute = 5)
                assertEquals(labels[index], localizer.expectedDelivery(value, now = now))
                assertEquals("${labels[index]}${separator}14:00–16:00", localizer.expectedDelivery("$value 14:00-16:00", now = now))
                assertEquals("${labels[index]}${separator}14:05", localizer.expectedDelivery(DateParser.isoString(timestamp), now = now))
            }
            assertEquals("Awaiting estimate", localizer.expectedDelivery("Awaiting estimate", now = now))
        }
    }

    @Test
    fun relativeDeliveryDatesUseCalendarDaysAtBoundaries() {
        val localizer = Localizer(AppLanguage.En)
        val cases = listOf(
            Triple("2026-01-01", "2025-12-31", "yesterday"),
            Triple("2026-12-31", "2027-01-01", "tomorrow"),
            Triple("2026-03-30", "2026-03-29", "yesterday"),
            Triple("2026-10-25", "2026-10-26", "tomorrow"),
        )
        for ((today, value, expected) in cases) {
            val now = assertNotNull(DateParser.deliveryDate(today))
            assertEquals(expected, localizer.expectedDelivery(value, now = now))
        }
        val day = assertNotNull(DateParser.deliveryDate("2026-09-09"))
        val late = settingTime(day, hour = 23, minute = 55)
        assertEquals("today", localizer.deliveryDate(day, now = late))
        assertEquals("Fri 11 Sep", localizer.expectedDelivery("2026-09-11", now = late))
    }

    /**
     * Chinese dates as the web's `localizedCalendarDate` and `dayAndTime` write them: month, day and weekday run
     * together, after the year when there is one, and a time follows a day after a space.
     */
    @Test
    fun chineseDatesReadAsChineseWritesThem() {
        val localizer = Localizer(AppLanguage.Zh)
        val day = assertNotNull(DateParser.deliveryDate("2026-09-12"))
        val now = assertNotNull(DateParser.deliveryDate("2026-09-08"))
        val nextYear = assertNotNull(DateParser.deliveryDate("2027-03-01"))
        assertEquals("9月12日周六", localizer.shortDate(day, now))
        assertEquals("2026年9月12日周六", localizer.shortDate(day, nextYear))
        assertEquals("9月12日周六 14:00–16:00", localizer.expectedDelivery("2026-09-12 14:00-16:00", now = now))
        assertEquals("明天 14:00–16:00", localizer.expectedDelivery("2026-09-09 14:00-16:00", now = now))
        assertEquals("明天 14:00–16:00 – 9月12日周六", localizer.deliveryWindow("2026-09-09 14:00-16:00", "2026-09-12", now = now))
        assertEquals("9月12日周六 14:05", localizer.dateTime(DateParser.isoString(settingTime(day, hour = 14, minute = 5)), now))
        assertEquals("сб 12 сент 2026", Localizer(AppLanguage.Ru).shortDate(day, nextYear))
        assertEquals("сб 12 сент, 14:05", Localizer(AppLanguage.Ru).dateTime(DateParser.isoString(settingTime(day, hour = 14, minute = 5)), now))
        assertEquals("sáb 12 set 2026", Localizer(AppLanguage.PtBr).shortDate(day, nextYear))
    }

    /**
     * As on the web and the iPhone, a short date names its year only when it is in another year than now and more than
     * 31 calendar days from today, before or after: late December seen in early January stays short.
     */
    @Test
    fun shortDatesNameTheirYearOnlyInAnotherYearAndMoreThanAMonthAway() {
        val english = Localizer(AppLanguage.En)
        fun day(value: String) = assertNotNull(DateParser.deliveryDate(value))
        fun short(value: String, today: String, localizer: Localizer = english) = localizer.shortDate(day(value), now = day(today))
        // 31 days away stays short, 32 days in another year names it, before and after.
        assertEquals("Tue 1 Dec", short("2026-12-01", "2027-01-01"))
        assertEquals("Mon 30 Nov 2026", short("2026-11-30", "2027-01-01"))
        assertEquals("Fri 1 Jan", short("2027-01-01", "2026-12-01"))
        assertEquals("Sat 2 Jan 2027", short("2027-01-02", "2026-12-01"))
        // New Year, both ways.
        assertEquals("Mon 28 Dec", short("2026-12-28", "2027-01-03"))
        assertEquals("Sat 2 Jan", short("2027-01-02", "2026-12-28"))
        // Far in the past and in the future.
        assertEquals("Sat 15 Nov 2025", short("2025-11-15", "2026-11-25"))
        assertEquals("Wed 1 Mar 2028", short("2028-03-01", "2026-11-25"))
        // The same year, however far, stays short.
        assertEquals("Mon 5 Jan", short("2026-01-05", "2026-12-20"))
        assertEquals("Sun 20 Dec", short("2026-12-20", "2026-01-05"))
        // Each language keeps its own order, the year after the date, or first in Chinese.
        assertEquals("Mo 30. Nov 2026", short("2026-11-30", "2027-01-01", Localizer(AppLanguage.De)))
        assertEquals("Di 1. Dez", short("2026-12-01", "2027-01-01", Localizer(AppLanguage.De)))
        assertEquals("2026年11月30日周一", short("2026-11-30", "2027-01-01", Localizer(AppLanguage.Zh)))
        assertEquals("12月28日周一", short("2026-12-28", "2027-01-03", Localizer(AppLanguage.Zh)))
        // The rule reaches the days the app writes relative to now.
        assertEquals("Mon 28 Dec", english.expectedDelivery("2026-12-28", now = day("2027-01-03")))
        assertEquals("Sat 15 Nov 2025", english.expectedDelivery("2025-11-15", now = day("2026-11-25")))
        assertEquals("Sat 15 Nov 2025, 14:05", english.dateTime(DateParser.isoString(settingTime(day("2025-11-15"), hour = 14, minute = 5)), day("2026-11-25")))
    }

    /** The days are counted on the calendar of the zone: the same two moments are 31 days apart in one and 32 in another. */
    @Test
    fun theYearRuleCountsCalendarDaysInTheZone() {
        val now = Instant.parse("2027-01-01T10:00:00Z")
        val date = Instant.parse("2026-11-30T11:30:00Z")
        // 1 December 00:30 and 1 January 23:00 in Auckland; 30 November 03:30 and 1 January 02:00 in Los Angeles.
        assertFalse(showsYear(date, now, ZoneId.of("Pacific/Auckland")))
        assertTrue(showsYear(date, now, ZoneId.of("America/Los_Angeles")))
        assertFalse(showsYear(now, now, ZoneId.of("Europe/Zurich")))
    }

    @Test
    fun trackingPlacesTakeOnlyExplicitCountries() {
        val places = mapOf(
            "Zürich, Schweiz" to TrackingLocation.Place(country = "CH", name = "Zürich"),
            "Bâle (Suisse)" to TrackingLocation.Place(country = "CH", name = "Bâle"),
            "Milano, Italia" to TrackingLocation.Place(country = "IT", name = "Milano"),
            "Paris; France" to TrackingLocation.Place(country = "FR", name = "Paris"),
            "London, UK" to TrackingLocation.Place(country = "GB", name = "London"),
            "ZUERICH, CH" to TrackingLocation.Place(country = "CH", name = "ZUERICH"),
            "Zürich (Mülligen), CH" to TrackingLocation.Place(country = "CH", name = "Zürich (Mülligen)"),
            "Hebron, KY, US, US" to TrackingLocation.Place(country = "US", name = "Hebron, KY"),
            "Switzerland Haerkingen" to TrackingLocation.Place(country = "CH", name = "Haerkingen"),
            "United Kingdom Coventry" to TrackingLocation.Place(country = "GB", name = "Coventry"),
            "Shenzhen-Futian, China" to TrackingLocation.Place(country = "CN", name = "Shenzhen-Futian"),
            "Canton, Chine" to TrackingLocation.Place(country = "CN", name = "Canton"),
            "France" to TrackingLocation.Place(country = "FR", name = ""),
            "DE" to TrackingLocation.Place(country = "DE", name = ""),
            "CH " to TrackingLocation.Place(country = "CH", name = ""),
            "THE NETHERLANDS" to TrackingLocation.Place(country = "NL", name = ""),
            "Czech Republic" to TrackingLocation.Place(country = "CZ", name = ""),
            "Hong Kong" to TrackingLocation.Place(country = "HK", name = ""),
        )
        for ((location, place) in places) {
            assertEquals(location, place, TrackingLocation.place(location))
        }
        for (location in listOf(
            "", "Warehouse", "Paris", "Buchs AG", "Basel, BS", "Wilmington, DE", "France distribution center",
            "Zürich Briefzentrum", "Mexico City", "Andorra la Vella",
        )) {
            assertEquals(location, TrackingLocation.Place(country = null, name = location), TrackingLocation.place(location))
        }
        // The country after the last dash, as DHL Express ends its locations, and a country's code before a dot, as
        // CNE names its facilities; Georgia after a dash is the state, and ST. and PT. are Saint and Port.
        val written = mapOf(
            "BENIN CITY - NIGERIA" to TrackingLocation.Place(country = "NG", name = "BENIN CITY"),
            "AMSTERDAM - NETHERLANDS, THE" to TrackingLocation.Place(country = "NL", name = "AMSTERDAM"),
            "HONG KONG - HONG KONG SAR, CHINA" to TrackingLocation.Place(country = "HK", name = "HONG KONG"),
            "STERLING - Virginia - USA" to TrackingLocation.Place(country = "US", name = "STERLING - Virginia"),
            "ATLANTA - GEORGIA - USA" to TrackingLocation.Place(country = "US", name = "ATLANTA - GEORGIA"),
            "SCARBOROUGH - ON - CANADA" to TrackingLocation.Place(country = "CA", name = "SCARBOROUGH - ON"),
            "EXAMPLE CITY - KOREA, REPUBLIC OF (SOUTH K.)" to TrackingLocation.Place(country = "KR", name = "EXAMPLE CITY"),
            "EXAMPLE CITY - THE PEOPLE'S REPUBLIC OF CHINA" to TrackingLocation.Place(country = "CN", name = "EXAMPLE CITY"),
            "EXAMPLE CITY - IRELAND, REPUBLIC OF" to TrackingLocation.Place(country = "IE", name = "EXAMPLE CITY"),
            "CN.CNE East China Sort Facility" to TrackingLocation.Place(country = "CN", name = "CNE East China Sort Facility"),
            "CN.Shenzhen" to TrackingLocation.Place(country = "CN", name = "Shenzhen"),
        )
        for ((location, place) in written) {
            assertEquals(location, place, TrackingLocation.place(location))
        }
        for (location in listOf("TBILISI - GEORGIA", "CURITIBA - PR", "ST.LOUIS", "PT.ELIZABETH", "CA.TORONTO", "Shenzhen - Futian")) {
            assertEquals(location, TrackingLocation.Place(country = null, name = location), TrackingLocation.place(location))
        }
        // Display only: Passport evidence stays a final field that names a region.
        assertNull(TrackingLocation.countryCode("CN.CNE East China Sort Facility"))
        assertNull(TrackingLocation.countryCode("SCARBOROUGH - ON - CANADA"))
        // A code that is also a state or canton names the country the scan was placed in, and only that one.
        assertEquals(TrackingLocation.Place(country = "DE", name = "Haiger"), TrackingLocation.place("Haiger, DE", placedIn = "DE"))
        assertEquals(TrackingLocation.Place(country = "DE", name = "Haiger"), TrackingLocation.place("Haiger (DE)", placedIn = "DE"))
        assertEquals(
            TrackingLocation.Place(country = null, name = "Wilmington, DE"),
            TrackingLocation.place("Wilmington, DE", placedIn = "US"),
        )
        assertEquals(TrackingLocation.Place(country = null, name = "Hannover, DE"), TrackingLocation.place("Hannover, DE", placedIn = null))
        assertEquals(TrackingLocation.Place(country = null, name = "Austin, TX"), TrackingLocation.place("Austin, TX", placedIn = "US"))
        assertEquals(
            TrackingLocation.Place(country = null, name = "Los Angeles, CA"),
            TrackingLocation.place("Los Angeles, CA", placedIn = "US"),
        )
        assertEquals(TrackingLocation.Place(country = "CA", name = "Toronto"), TrackingLocation.place("Toronto, CA", placedIn = "CA"))
        // A place written in a script other than Latin and the reader's own is named by the town it was placed in, as on
        // the web.
        fun placed(country: String, name: String, precision: EventPlacePrecision = EventPlacePrecision.City) =
            EventPlace(latitude = 0.0, longitude = 0.0, precision = precision, country = country, name = name)
        val shenzhen = placed("CN", "Shenzhen")
        assertEquals(TrackingLocation.Place(country = "CN", name = "Shenzhen"), TrackingLocation.place("深圳市", shenzhen, AppLanguage.De))
        assertEquals(TrackingLocation.Place(country = "CN", name = "Shanghai"), TrackingLocation.place("上海市, CN", placed("CN", "Shanghai"), AppLanguage.En))
        assertEquals(
            TrackingLocation.Place(country = "CN", name = ""),
            TrackingLocation.place("中国 广东省", placed("CN", "China", EventPlacePrecision.Country), AppLanguage.En),
        )
        assertEquals(TrackingLocation.Place(country = "JP", name = "Tokyo"), TrackingLocation.place("とうきょう", placed("JP", "Tokyo"), AppLanguage.Zh))
        assertEquals(TrackingLocation.Place(country = null, name = "台北"), TrackingLocation.place("台北", null, AppLanguage.En))
        assertEquals(TrackingLocation.Place(country = null, name = "深圳市"), TrackingLocation.place("深圳市", shenzhen, AppLanguage.Zh))
        assertEquals(TrackingLocation.Place(country = "DE", name = "Haiger"), TrackingLocation.place("Haiger, DE", placed("DE", "Haiger"), AppLanguage.En))
        assertEquals(TrackingLocation.Place(country = null, name = "Shenzhen"), TrackingLocation.place("Shenzhen", shenzhen, AppLanguage.En))
        val moscow = placed("RU", "Moscow")
        assertEquals(TrackingLocation.Place(country = "RU", name = "Moscow"), TrackingLocation.place("Москва", moscow, AppLanguage.En))
        assertEquals(TrackingLocation.Place(country = null, name = "Москва"), TrackingLocation.place("Москва", moscow, AppLanguage.Ru))
        assertEquals(TrackingLocation.Place(country = "CN", name = "Shenzhen"), TrackingLocation.place("深圳市", shenzhen, AppLanguage.Ru))
        assertEquals(TrackingLocation.Place(country = "TH", name = "Bangkok"), TrackingLocation.place("กรุงเทพมหานคร", placed("TH", "Bangkok"), AppLanguage.Fr))
        assertEquals(false, TrackingLocation.romanises("Hà Nội, VN", AppLanguage.En))
        // CTT's site code ahead of the place: the town it was placed in.
        assertEquals(
            TrackingLocation.Place(country = "PT", name = "Coimbra"),
            TrackingLocation.place("1234567 - (CDP) 3045 - Coimbra 3045", placed("PT", "Coimbra"), AppLanguage.En),
        )
        assertEquals(false, TrackingLocation.romanises("3045 Coimbra, PT", AppLanguage.En))
        assertEquals("🇨🇭", TrackingLocation.flag("CH"))
        // Passport evidence stays a final field that names a region.
        assertEquals("CH", TrackingLocation.countryCode("Zürich, CH"))
        assertNull(TrackingLocation.countryCode("Switzerland Haerkingen"))
        assertNull(TrackingLocation.countryCode("Czech Republic"))
        assertEquals("DE", TrackingLocation.countryCode("Haiger, DE", placedIn = "DE"))
        assertNull(TrackingLocation.countryCode("Wilmington, DE", placedIn = "US"))
        assertNull(TrackingLocation.countryCode("Basel", placedIn = "CH"))
        // Apple's own name for CN is "China mainland"; carriers, the web and Friends say "China".
        assertEquals("CN", TrackingLocation.countryCode("Shenzhen, China"))
        assertEquals("China", TrackingLocation.countryName("CN", language = AppLanguage.En))
        assertEquals("Chine", TrackingLocation.countryName("CN", language = AppLanguage.Fr))
        assertEquals("Китай", TrackingLocation.countryName("CN", language = AppLanguage.Ru))
        assertEquals("中国", TrackingLocation.countryName("CN", language = AppLanguage.Zh))
        assertEquals("China", TrackingLocation.countryName("CN", language = AppLanguage.PtBr))
        assertEquals(TrackingLocation.Place(country = "CN", name = "深圳"), TrackingLocation.place("深圳, 中国"))
        assertEquals(TrackingLocation.Place(country = "RU", name = "Москва"), TrackingLocation.place("Москва, Россия"))
        assertEquals(TrackingLocation.Place(country = "HK", name = ""), TrackingLocation.place("香港"))
        assertEquals("Россия", TrackingLocation.countryName("RU", language = AppLanguage.Ru))
        assertEquals("Suíça", TrackingLocation.countryName("CH", language = AppLanguage.PtBr))
        assertEquals("Schweiz", TrackingLocation.countryName("CH", language = AppLanguage.De))
    }

    /**
     * A location the server read is shown and stamped as it read the words, against the scan's place and the parcel's
     * countries: an Italian province in brackets is not Bolivia. A script the reader may not read is still named by its
     * town, and a row the server did not read is read here.
     */
    @Test
    fun trackingLocationTakesTheServersReading() {
        val bologna = Json.decodeFromString(WrittenPlace.serializer(), "{\"country\":\"IT\",\"name\":\"BENTIVOGLIO (BO)\",\"passport_country\":\"IT\"}")
        assertEquals(WrittenPlace(country = "IT", name = "BENTIVOGLIO (BO)", passportCountry = "IT"), bologna)
        assertEquals(TrackingLocation.Place(country = "IT", name = "BENTIVOGLIO (BO)"), TrackingLocation.place("BENTIVOGLIO (BO)", null, AppLanguage.En, bologna))
        assertEquals(
            TrackingLocation.Place(country = null, name = "Example Depot"),
            TrackingLocation.place("Example Depot", null, AppLanguage.En, WrittenPlace(name = "Example Depot")),
        )
        val shenzhen = EventPlace(latitude = 22.55, longitude = 114.07, precision = EventPlacePrecision.City, country = "CN", name = "Shenzhen")
        assertEquals(TrackingLocation.Place(country = "CN", name = "Shenzhen"), TrackingLocation.place("深圳市", shenzhen, AppLanguage.En, WrittenPlace(name = "深圳市")))
        assertEquals("BENTIVOGLIO (BO), Italy", TrackingLocation.spoken("BENTIVOGLIO (BO)", null, AppLanguage.En, bologna))
        assertEquals("IT", TrackingLocation.countryCode("BENTIVOGLIO (BO)", "IT", bologna))
        assertNull(TrackingLocation.countryCode("Haiger, DE", "DE", WrittenPlace(name = "Haiger, DE")))
        assertEquals("DE", TrackingLocation.countryCode("Haiger, DE", "DE", null))
    }

    private fun <T : Any> assertNotNull(value: T?): T {
        assertTrue(value != null)
        return value!!
    }

    /** `Calendar.current.date(bySettingHour:minute:second:of:)`: the time on the same local day. */
    private fun settingTime(day: Instant, hour: Int, minute: Int): Instant {
        val zone = ZoneId.systemDefault()
        return day.atZone(zone).toLocalDate().atTime(hour, minute).atZone(zone).toInstant()
    }

    private fun localizationDictionaries(): Map<String, Map<String, String>> = Json.decodeFromString(
        MapSerializer(String.serializer(), MapSerializer(String.serializer(), String.serializer())),
        SharedResources.text("Localization.json"),
    )

    private fun variables(value: String): Set<String> =
        Regex("\\{\\{([A-Za-z0-9_.-]+)\\}\\}").findAll(value).map { it.groupValues[1] }.toSet()
}
