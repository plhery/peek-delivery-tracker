package com.plhery.peekdeliverytracker.core

import com.plhery.peekdeliverytracker.core.ParcelLogicTestFixtures.event
import com.plhery.peekdeliverytracker.core.ParcelLogicTestFixtures.makeParcel
import com.plhery.peekdeliverytracker.core.api.CarrierData
import com.plhery.peekdeliverytracker.core.api.ImportCharges
import com.plhery.peekdeliverytracker.core.api.LiveActivityUpdateTokenRequest
import com.plhery.peekdeliverytracker.core.api.NativePushEnvironment
import com.plhery.peekdeliverytracker.core.api.NativePushLocale
import com.plhery.peekdeliverytracker.core.api.TrackingStage
import java.time.Instant
import java.time.LocalDateTime
import java.time.ZoneId
import java.util.UUID
import kotlinx.serialization.builtins.ListSerializer
import kotlinx.serialization.builtins.MapSerializer
import kotlinx.serialization.builtins.serializer
import org.junit.Assert.assertEquals
import org.junit.Test

/**
 * Inputs where Foundation and the JVM part ways in Core.swift's logic, with what the iPhone app answers: each
 * expected value is the output of the Swift code run on iOS 27's Foundation.
 */
class CoreParityTests {
    /**
     * With no android.icu on the JVM, `Icu` takes ICU4J, so each test class sees what a phone does, run alone or not.
     * On a device it takes the phone's own, though the device tests (coredevice) carry ICU4J as well.
     */
    @Test
    fun theTestsReadTextWithThePhonesIcuElseIcu4j() {
        val icu = if (System.getProperty("java.vm.vendor").orEmpty().contains("Android")) "android.icu" else "com.ibm.icu"
        assertEquals("$icu.text", (Icu.hostNames as? IcuHostNames)?.packageName)
        assertEquals("$icu.text", (Icu.collators as? IcuCollators)?.packageName)
        assertEquals(icu, (Icu.currencies as? IcuCurrencies)?.packageName)
        assertEquals(icu, (Icu.lengths as? IcuLengths)?.packageName)
    }

    @Test
    fun aLinkHostEndingInALineEndIsLeftOut() {
        assertEquals(emptyList<String>(), AppConfiguration.linkHosts("peektracker.com\nwww.peektracker.com"))
        assertEquals(emptyList<String>(), AppConfiguration.linkHosts("peektracker.com\n"))
        assertEquals(listOf("peektracker.com"), AppConfiguration.linkHosts("PeekTracker.com, www.peektracker.com\r\n"))
    }

    @Test
    fun theLanguageIsTheSavedOneElseTheFirstOfTheDevicesTheAppSpeaks() {
        val expected = listOf(
            Triple(null, listOf("nl-NL", "de-DE"), AppLanguage.De),
            Triple("fr", listOf("de"), AppLanguage.Fr),
            Triple("", listOf("it-IT"), AppLanguage.It),
            Triple("xx", listOf("pt-BR"), AppLanguage.PtBr),
            Triple("DE", listOf("it"), AppLanguage.It),
            Triple(null, listOf("PL-pl"), AppLanguage.Pl),
            Triple(null, listOf("pt_PT"), AppLanguage.Pt),
            Triple(null, listOf("ru-RU"), AppLanguage.Ru),
            // An empty first subtag names no language.
            Triple(null, listOf("-es"), AppLanguage.En),
            Triple(null, listOf("zh-Hans-CN", "nl"), AppLanguage.Zh),
            // Traditional Chinese is no language of Peek's: the phone's next language is.
            Triple(null, listOf("zh-TW", "en"), AppLanguage.En),
            Triple(null, listOf("zh-HK", "de"), AppLanguage.De),
            Triple(null, listOf("zh-Hant"), AppLanguage.En),
            Triple(null, listOf("zh-Hant-CN", "zh-MO", "pt-BR"), AppLanguage.PtBr),
            Triple(null, listOf("zh-Hans-TW"), AppLanguage.Zh),
            Triple(null, listOf(""), AppLanguage.En),
            Triple(null, emptyList<String>(), AppLanguage.En),
        )
        for ((saved, preferred, language) in expected) {
            assertEquals("$saved $preferred", language, AppLanguage.current(saved, preferred))
        }
    }

    @Test
    fun aLanguageTagIsSplitOnCharacters() {
        assertEquals(AppLanguage.It, AppLanguage.current(null, listOf("fr-\u0301CA", "it-IT")))
        assertEquals(AppLanguage.It, AppLanguage.current(null, listOf("zh_\u0301TW", "it-IT")))
        assertEquals(AppLanguage.Zh, AppLanguage.current(null, listOf("zh-T\u0301W", "it-IT")))
        assertEquals(AppLanguage.En, AppLanguage.current(null, listOf("-fr-CA")))
    }

    /**
     * The copy as Localizer reads it on the iPhone: keys found canonically, a count read and a number written as Swift
     * reads and writes them, a server's message searched over its Characters, and NSRegularExpression's `$`.
     */
    @Test
    fun copyIsReadAsTheIphoneReadsIt() {
        val english = Localizer(AppLanguage.En)
        assertEquals("{{carrier}} knows this number.", english.text("add.carrier\u212AnownElsewhere"))
        assertEquals("1e+16 d ago", english.text("time.daysAgo", mapOf("count" to 1e16)))
        assertEquals("100000000.0 przesyłek", Localizer(AppLanguage.Pl).text("passport.parcels.many", mapOf("count" to 1e8)))
        for (count in listOf(" 1", "1d")) {
            assertEquals(count, "link.bring.add", english.text("link.bring.add", mapOf("count" to count)))
        }
        assertEquals("Add 1 parcel", english.text("link.bring.add", mapOf("count" to "0x1p0")))
        assertEquals("Entrega cancelada", Localizer(AppLanguage.Es).eventDescription("Livraison annule\u0301e"))

        val generic = "Something went wrong. Please try again."
        val wait = "Please wait a moment before trying again."
        for ((message, service) in listOf(
            // A joiner or an accent makes another character of the letter before it; `.` never takes a line end.
            "postcode\u200DHTTP 500" to generic,
            "rate\u0301limit" to generic,
            "complete \u000Clink" to generic,
            "\r\ntoken \u000Cexpired" to generic,
            "TOO MANY REQUESTS\u200DRATE_TRACKING LINK" to "Use the complete tracking link from your shipping email.",
            "Rate-Limit exceeded" to wait,
        )) {
            assertEquals(message, service, english.errorMessage(DeliveryApiError.Service(message)))
            val server = if (service == generic) "Couldn\u2019t sign you in. Check the code or request a new one." else service
            assertEquals(message, server, english.errorMessage(AuthenticationError.Server(message)))
        }

        val now = DateParser.deliveryDate("2026-09-09")!!
        for ((value, expected) in listOf(
            "2026-09-10 14:00-16:00\u000B" to "tomorrow, 14:00\u201316:00",
            "2026-09-10 14:00-16:00\u000C" to "tomorrow, 14:00\u201316:00",
            "2026-09-10 14:00-16:00\r\n" to "tomorrow, 14:00\u201316:00",
            "2026-09-10T14:00\u2028" to "tomorrow, 14:00",
            "2026-09-10 14:00-16:00\n\n" to "tomorrow",
            "2026-09-10 14:00-16:00 " to "tomorrow",
        )) {
            assertEquals(value, expected, english.expectedDelivery(value, now))
        }
    }

    @Test
    fun aZeroWidthSpaceIsWhitespaceToFoundation() {
        assertEquals("AB 12", "\u200B\u2000AB 12\u200B\u200B".trimmingWhitespaces())
        assertEquals("AB", "\u200B\nAB\u200B\u2029".trimmingWhitespacesAndNewlines())
        assertEquals("\u180EAB\uFEFF", "\u180EAB\uFEFF".trimmingWhitespacesAndNewlines())
    }

    /** An amount as the import charges line writes it: `formatted(.currency(code:).locale(_:))` on iOS. */
    private fun money(language: AppLanguage, code: String, amount: Double): String? {
        val localizer = Localizer(language)
        val id = UUID.randomUUID()
        val parcel = makeParcel(id, events = listOf(event(id, TrackingStage.InTransit, "2026-10-20T10:00:00Z")))
            .copy(carrierData = CarrierData(importCharges = ImportCharges(currency = code, customs = amount)))
        return localizer.importCharges(parcel)?.text
    }

    @Test
    fun amountsAreWrittenAsFoundationsCurrencyFormatWritesThem() {
        val amounts = listOf(0.5, 34.41, 1234.5, 12345.67)
        val expected = mapOf(
            AppLanguage.En to mapOf(
                "EUR" to listOf("€0.50", "€34.41", "€1,234.50", "€12,345.67"),
                "CHF" to listOf("CHF\u00A00.50", "CHF\u00A034.41", "CHF\u00A01,234.50", "CHF\u00A012,345.67"),
                "GBP" to listOf("£0.50", "£34.41", "£1,234.50", "£12,345.67"),
                "PLN" to listOf("PLN\u00A00.50", "PLN\u00A034.41", "PLN\u00A01,234.50", "PLN\u00A012,345.67"),
                "JPY" to listOf("¥0", "¥34", "¥1,234", "¥12,346"),
                "USD" to listOf("\$0.50", "\$34.41", "\$1,234.50", "\$12,345.67"),
                "XYZ" to listOf("XYZ\u00A00.50", "XYZ\u00A034.41", "XYZ\u00A01,234.50", "XYZ\u00A012,345.67"),
            ),
            AppLanguage.De to mapOf(
                "EUR" to listOf("0,50\u00A0€", "34,41\u00A0€", "1.234,50\u00A0€", "12.345,67\u00A0€"),
                "CHF" to listOf("0,50\u00A0CHF", "34,41\u00A0CHF", "1.234,50\u00A0CHF", "12.345,67\u00A0CHF"),
                "GBP" to listOf("0,50\u00A0£", "34,41\u00A0£", "1.234,50\u00A0£", "12.345,67\u00A0£"),
                "PLN" to listOf("0,50\u00A0PLN", "34,41\u00A0PLN", "1.234,50\u00A0PLN", "12.345,67\u00A0PLN"),
                "JPY" to listOf("0\u00A0¥", "34\u00A0¥", "1.234\u00A0¥", "12.346\u00A0¥"),
                "USD" to listOf("0,50\u00A0\$", "34,41\u00A0\$", "1.234,50\u00A0\$", "12.345,67\u00A0\$"),
                "XYZ" to listOf("0,50\u00A0XYZ", "34,41\u00A0XYZ", "1.234,50\u00A0XYZ", "12.345,67\u00A0XYZ"),
            ),
            AppLanguage.Fr to mapOf(
                "EUR" to listOf("0,50\u00A0€", "34,41\u00A0€", "1\u202F234,50\u00A0€", "12\u202F345,67\u00A0€"),
                "CHF" to listOf("0,50\u00A0CHF", "34,41\u00A0CHF", "1\u202F234,50\u00A0CHF", "12\u202F345,67\u00A0CHF"),
                "GBP" to listOf("0,50\u00A0£GB", "34,41\u00A0£GB", "1\u202F234,50\u00A0£GB", "12\u202F345,67\u00A0£GB"),
                "PLN" to listOf("0,50\u00A0PLN", "34,41\u00A0PLN", "1\u202F234,50\u00A0PLN", "12\u202F345,67\u00A0PLN"),
                "JPY" to listOf("0\u00A0JPY", "34\u00A0JPY", "1\u202F234\u00A0JPY", "12\u202F346\u00A0JPY"),
                "USD" to listOf("0,50\u00A0\$US", "34,41\u00A0\$US", "1\u202F234,50\u00A0\$US", "12\u202F345,67\u00A0\$US"),
                "XYZ" to listOf("0,50\u00A0XYZ", "34,41\u00A0XYZ", "1\u202F234,50\u00A0XYZ", "12\u202F345,67\u00A0XYZ"),
            ),
            AppLanguage.It to mapOf(
                "EUR" to listOf("0,50\u00A0€", "34,41\u00A0€", "1234,50\u00A0€", "12.345,67\u00A0€"),
                "CHF" to listOf("0,50\u00A0CHF", "34,41\u00A0CHF", "1234,50\u00A0CHF", "12.345,67\u00A0CHF"),
                "GBP" to listOf("0,50\u00A0£", "34,41\u00A0£", "1234,50\u00A0£", "12.345,67\u00A0£"),
                "PLN" to listOf("0,50\u00A0PLN", "34,41\u00A0PLN", "1234,50\u00A0PLN", "12.345,67\u00A0PLN"),
                "JPY" to listOf("0\u00A0JPY", "34\u00A0JPY", "1234\u00A0JPY", "12.346\u00A0JPY"),
                "USD" to listOf("0,50\u00A0USD", "34,41\u00A0USD", "1234,50\u00A0USD", "12.345,67\u00A0USD"),
                "XYZ" to listOf("0,50\u00A0XYZ", "34,41\u00A0XYZ", "1234,50\u00A0XYZ", "12.345,67\u00A0XYZ"),
            ),
            AppLanguage.Es to mapOf(
                "EUR" to listOf("0,50\u00A0€", "34,41\u00A0€", "1234,50\u00A0€", "12.345,67\u00A0€"),
                "CHF" to listOf("0,50\u00A0CHF", "34,41\u00A0CHF", "1234,50\u00A0CHF", "12.345,67\u00A0CHF"),
                "GBP" to listOf("0,50\u00A0GBP", "34,41\u00A0GBP", "1234,50\u00A0GBP", "12.345,67\u00A0GBP"),
                "PLN" to listOf("0,50\u00A0PLN", "34,41\u00A0PLN", "1234,50\u00A0PLN", "12.345,67\u00A0PLN"),
                "JPY" to listOf("0\u00A0JPY", "34\u00A0JPY", "1234\u00A0JPY", "12.346\u00A0JPY"),
                "USD" to listOf("0,50\u00A0US\$", "34,41\u00A0US\$", "1234,50\u00A0US\$", "12.345,67\u00A0US\$"),
                "XYZ" to listOf("0,50\u00A0XYZ", "34,41\u00A0XYZ", "1234,50\u00A0XYZ", "12.345,67\u00A0XYZ"),
            ),
            AppLanguage.Pt to mapOf(
                "EUR" to listOf("0,50\u00A0€", "34,41\u00A0€", "1234,50\u00A0€", "12\u00A0345,67\u00A0€"),
                "CHF" to listOf("0,50\u00A0CHF", "34,41\u00A0CHF", "1234,50\u00A0CHF", "12\u00A0345,67\u00A0CHF"),
                "GBP" to listOf("0,50\u00A0£", "34,41\u00A0£", "1234,50\u00A0£", "12\u00A0345,67\u00A0£"),
                "PLN" to listOf("0,50\u00A0PLN", "34,41\u00A0PLN", "1234,50\u00A0PLN", "12\u00A0345,67\u00A0PLN"),
                "JPY" to listOf("0\u00A0JP¥", "34\u00A0JP¥", "1234\u00A0JP¥", "12\u00A0346\u00A0JP¥"),
                "USD" to listOf("0,50\u00A0US\$", "34,41\u00A0US\$", "1234,50\u00A0US\$", "12\u00A0345,67\u00A0US\$"),
                "XYZ" to listOf("0,50\u00A0XYZ", "34,41\u00A0XYZ", "1234,50\u00A0XYZ", "12\u00A0345,67\u00A0XYZ"),
            ),
            AppLanguage.Pl to mapOf(
                "EUR" to listOf("0,50\u00A0€", "34,41\u00A0€", "1234,50\u00A0€", "12\u00A0345,67\u00A0€"),
                "CHF" to listOf("0,50\u00A0CHF", "34,41\u00A0CHF", "1234,50\u00A0CHF", "12\u00A0345,67\u00A0CHF"),
                "GBP" to listOf("0,50\u00A0GBP", "34,41\u00A0GBP", "1234,50\u00A0GBP", "12\u00A0345,67\u00A0GBP"),
                "PLN" to listOf("0,50\u00A0zł", "34,41\u00A0zł", "1234,50\u00A0zł", "12\u00A0345,67\u00A0zł"),
                "JPY" to listOf("0\u00A0JPY", "34\u00A0JPY", "1234\u00A0JPY", "12\u00A0346\u00A0JPY"),
                "USD" to listOf("0,50\u00A0USD", "34,41\u00A0USD", "1234,50\u00A0USD", "12\u00A0345,67\u00A0USD"),
                "XYZ" to listOf("0,50\u00A0XYZ", "34,41\u00A0XYZ", "1234,50\u00A0XYZ", "12\u00A0345,67\u00A0XYZ"),
            ),
        )
        for ((language, codes) in expected) {
            for ((code, texts) in codes) {
                assertEquals("$language $code", texts, amounts.map { money(language, code, it) })
            }
        }
    }

    @Test
    fun aCurrencyCodeIsReadAsFoundationHandsItToICU() {
        assertEquals("HUF\u00A01,234", money(AppLanguage.En, "HUF", 1234.5))
        assertEquals("1.234\u00A0HUF", money(AppLanguage.De, "HUF", 1234.5))
        assertEquals("€34.41", money(AppLanguage.En, "eur", 34.41))
        assertEquals("€34.41", money(AppLanguage.En, "EUR\n", 34.41))
        assertEquals("34.41", money(AppLanguage.En, "EU", 34.41))
        assertEquals("10000000.0", money(AppLanguage.En, "ABCD", 10000000.0))
        assertEquals("1234.5", money(AppLanguage.En, " EUR", 1234.5))
        assertEquals("E1R\u00A034.41", money(AppLanguage.En, "E1R", 34.41))
        assertEquals("34,41\u00A0E1R", money(AppLanguage.De, "E1R", 34.41))
        assertEquals("EU+34.41", money(AppLanguage.En, "EU+", 34.41))
        assertEquals("1.5e-05", money(AppLanguage.En, "", 1.5e-5))
        assertEquals("1\u202F234,50\u00A0\$US", money(AppLanguage.Fr, "USD", 1234.5))
        assertEquals("12\u00A0345,67\u00A0zł", money(AppLanguage.Pl, "PLN", 12345.67))
        assertEquals("¥2", money(AppLanguage.En, "JPY", 2.5))
        assertEquals("€2.34", money(AppLanguage.En, "EUR", 2.345))
        assertEquals("-€3.50", money(AppLanguage.En, "EUR", -3.5))
    }

    @Test
    fun shortDatesAreWrittenAsEachLanguagesDateFormatterWritesThem() {
        val expected = mapOf(
            "2026-09-12T12:00:00Z" to listOf(
                "Sat 12 Sep", "Sa 12. Sept", "sam 12 sept", "sab 12 set", "sáb 12 sept", "sábado 12 set", "sáb 12 set", "sob 12 wrz",
                "Сб 12 сент", "9月12日周六", "сб 12 вер",
            ),
            "2026-05-04T12:00:00Z" to listOf(
                "Mon 4 May", "Mo 4. Mai", "lun 4 mai", "lun 4 mag", "lun 4 may", "segunda 4 mai", "seg 4 mai", "pon 4 maj", "Пн 4 мая",
                "5月4日周一", "пн 4 трав",
            ),
            "2026-03-01T12:00:00Z" to listOf(
                "Sun 1 Mar", "So 1. März", "dim 1 mars", "dom 1 mar", "dom 1 mar", "domingo 1 mar", "dom 1 mar", "niedz 1 mar",
                "Вс 1 марта", "3月1日周日", "нд 1 бер",
            ),
            "2026-06-17T12:00:00Z" to listOf(
                "Wed 17 Jun", "Mi 17. Juni", "mer 17 juin", "mer 17 giu", "mié 17 jun", "quarta 17 jun", "qua 17 jun", "śr 17 cze",
                "Ср 17 июня", "6月17日周三", "ср 17 черв",
            ),
        )
        for ((value, texts) in expected) {
            val date = DateParser.date(value)!!
            assertEquals(value, texts, AppLanguage.entries.map { Localizer(it).shortDate(date, now = date) })
        }
    }

    /**
     * The parcel page's next check: `Date.FormatStyle(date: .abbreviated, time: .shortened)`'s date in each language, in
     * the phone's zone, and its time on the localizer's clock.
     */
    @Test
    fun datesWithTheirTimeAreWrittenAsEachLanguagesFormatStyleWritesThem() {
        fun at(month: Int, day: Int, hour: Int, minute: Int): Instant =
            LocalDateTime.of(2026, month, day, hour, minute).atZone(ZoneId.systemDefault()).toInstant()
        val expected = mapOf(
            at(10, 30, 15, 5) to listOf(
                "Oct 30, 2026 at 15:05", "30. Okt. 2026, 15:05", "30 oct. 2026 à 15:05", "30 ott 2026, 15:05", "30 oct 2026, 15:05",
                "30/10/2026, 15:05", "30 de out. de 2026, 15:05", "30 paź 2026 o 15:05", "30 окт. 2026\u202Fг., 15:05",
                "2026年10月30日 15:05", "30 жовт. 2026\u202Fр., 15:05",
            ),
            at(5, 3, 9, 45) to listOf(
                "May 3, 2026 at 09:45", "3. Mai 2026, 09:45", "3 mai 2026 à 09:45", "3 mag 2026, 09:45", "3 may 2026, 09:45",
                "3/05/2026, 09:45", "3 de mai. de 2026, 09:45", "3 maj 2026 o 09:45", "3 мая 2026\u202Fг., 09:45", "2026年5月3日 09:45", "3 трав. 2026\u202Fр., 09:45",
            ),
            at(9, 1, 0, 0) to listOf(
                "Sep 1, 2026 at 00:00", "1. Sept. 2026, 00:00", "1 sept. 2026 à 00:00", "1 set 2026, 00:00", "1 sept 2026, 00:00",
                "1/09/2026, 00:00", "1 de set. de 2026, 00:00", "1 wrz 2026 o 00:00", "1 сент. 2026\u202Fг., 00:00", "2026年9月1日 00:00", "1 вер. 2026\u202Fр., 00:00",
            ),
            at(3, 1, 12, 30) to listOf(
                "Mar 1, 2026 at 12:30", "1. März 2026, 12:30", "1 mars 2026 à 12:30", "1 mar 2026, 12:30", "1 mar 2026, 12:30",
                "1/03/2026, 12:30", "1 de mar. de 2026, 12:30", "1 mar 2026 o 12:30", "1 марта 2026\u202Fг., 12:30", "2026年3月1日 12:30", "1 бер. 2026\u202Fр., 12:30",
            ),
        )
        for ((date, texts) in expected) {
            assertEquals("$date", texts, AppLanguage.entries.map { Localizer(it, clockPreference = ClockPreference.TwentyFourHour).abbreviatedDateTime(date) })
        }
        // On a 12-hour clock, AM and PM in capitals, as the service writes them in a push.
        val twelve = AppLanguage.entries.associateWith { Localizer(it, clockPreference = ClockPreference.TwelveHour) }
        val english = twelve.getValue(AppLanguage.En)
        assertEquals("Oct 30, 2026 at 3:05 PM", english.abbreviatedDateTime(at(10, 30, 15, 5)))
        assertEquals("30. Okt. 2026, 3:05 PM", twelve.getValue(AppLanguage.De).abbreviatedDateTime(at(10, 30, 15, 5)))
        assertEquals("2026年10月30日 下午3:05", twelve.getValue(AppLanguage.Zh).abbreviatedDateTime(at(10, 30, 15, 5)))
        assertEquals("12:00 AM", english.clockTime(at(9, 1, 0, 0)))
        assertEquals("9:45 AM", english.clockTime(at(5, 3, 9, 45)))
        assertEquals("12:30 PM", english.clockTime(at(3, 1, 12, 30)))
        assertEquals("today, 11:45 AM–12:30 PM", english.expectedDelivery("2026-03-01 11:45–12:30", at(3, 1, 8, 0)))
        assertEquals("today, 12:00 AM", english.expectedDelivery("2026-03-01 24:00", at(3, 1, 8, 0)))
    }

    /** Automatic writes times on the phone's clock, and a clock chosen in Settings wins over it either way. */
    @Test
    fun timesFollowThePhonesClockUntilOneIsChosen() {
        val at = LocalDateTime.of(2026, 10, 30, 15, 5).atZone(ZoneId.systemDefault()).toInstant()
        fun written(preference: ClockPreference, system: Boolean) =
            Localizer(AppLanguage.En, clockPreference = preference, systemUses24HourTime = system).clockTime(at)
        assertEquals("15:05", written(ClockPreference.Automatic, system = true))
        assertEquals("3:05 PM", written(ClockPreference.Automatic, system = false))
        assertEquals("15:05", written(ClockPreference.TwentyFourHour, system = false))
        assertEquals("3:05 PM", written(ClockPreference.TwelveHour, system = true))

        // The phone's clock changing changes Automatic's alone.
        val localizer = Localizer(AppLanguage.En, systemUses24HourTime = true)
        localizer.systemUses24HourTime = false
        assertEquals(false, localizer.use24HourTimeFlow.value)
        assertEquals("3:05 PM", localizer.clockTime(at))
        localizer.clockPreference = ClockPreference.TwentyFourHour
        assertEquals(true, localizer.use24HourTimeFlow.value)
        localizer.systemUses24HourTime = true
        localizer.systemUses24HourTime = false
        assertEquals("15:05", localizer.clockTime(at))
        localizer.clockPreference = ClockPreference.Automatic
        assertEquals("3:05 PM", localizer.clockTime(at))
    }

    /** The clock is saved as `auto`, `24` or `12`; nothing saved, or anything else, is Automatic. */
    @Test
    fun theClockIsSavedByItsCode() {
        assertEquals(listOf("auto", "24", "12"), ClockPreference.entries.map { it.code })
        for (preference in ClockPreference.entries) assertEquals(preference, ClockPreference.from(preference.code))
        assertEquals(ClockPreference.Automatic, ClockPreference.from(null))
        assertEquals(ClockPreference.Automatic, ClockPreference.from("24h"))
        assertEquals("sdt.native.clock", ClockPreference.storageKey)
    }

    /** What android/tools/FormatData.swift took from Foundation, so a table written again from another one shows here. */
    @Test
    fun eachLanguagesTableHoldsWhatFoundationWrites() {
        val tables = AppLanguage.entries.map { FormatData.language(it) }
        fun symbols(code: String) = tables.map { it.currencySymbols[code] ?: code }
        assertEquals(listOf("Sun", "So.", "dim.", "dom", "dom", "domingo", "dom.", "niedz.", "Вс", "周日", "нд"), tables.map { it.weekdays[0] })
        assertEquals(listOf("Sat", "Sa.", "sam.", "sab", "sáb", "sábado", "sáb.", "sob.", "Сб", "周六", "сб"), tables.map { it.weekdays[6] })
        assertEquals(listOf("Mar", "März", "mars", "mar", "mar", "mar.", "mar.", "mar", "марта", "3月", "бер."), tables.map { it.months[2] })
        assertEquals(listOf("Sep", "Sept.", "sept.", "set", "sept", "set.", "set.", "wrz", "сент.", "9月", "вер."), tables.map { it.months[8] })
        assertEquals(listOf("", ".", "", "", "", "", "", "", "", "", ""), tables.map { it.dayPeriod })
        assertEquals(
            listOf(
                "MMM d, y 'at' h:mm\u202Fa", "d. MMM y, H:mm", "d MMM y 'à' H:mm", "d MMM y, H:mm", "d MMM y, H:mm", "d/MM/y, H:mm",
                "d 'de' MMM 'de' y, H:mm", "d MMM y 'o' H:mm", "d MMM y\u202F'г'., H:mm", "y年M月d日 H:mm", "d MMM y\u202F'р'., H:mm",
            ),
            tables.map { it.dateTime },
        )
        assertEquals(listOf("AM", "PM"), tables[0].dayPeriods)
        assertEquals(listOf(".", ",", ",", ",", ",", ",", ",", ",", ",", ".", ","), tables.map { it.money.decimal })
        assertEquals(
            listOf(",", ".", "\u202F", ".", ".", "\u00A0", ".", "\u00A0", "\u00A0", ",", "\u00A0"),
            tables.map { it.money.group },
        )
        assertEquals(listOf(4, 4, 4, 5, 5, 5, 4, 5, 4, 4, 4), tables.map { it.money.groupingFrom })
        assertEquals(List(11) { "-" }, tables.map { it.money.minus })
        assertEquals(List(8) { "NaN" } + listOf("не\u00A0число", "NaN", "NaN"), tables.map { it.money.nan })
        assertEquals(listOf(true, false, false, false, false, false, true, false, false, true, false), tables.map { it.currencyFirst })
        // Brazilian Portuguese keeps every symbol from what follows it, infinity and NaN too ("€ NaN"). Ukrainian writes most codes.
        assertEquals(List(6) { "€" } + listOf("€\u00A0") + List(3) { "€" } + listOf("EUR"), symbols("EUR"))
        assertEquals(
            listOf("\$", "\$", "\$US", "USD", "US\$", "US\$", "US\$\u00A0", "USD", "\$", "US\$", "USD"),
            symbols("USD"),
        )
        assertEquals(listOf("£", "£", "£GB", "£", "GBP", "£", "£\u00A0", "GBP", "£", "£", "GBP"), symbols("GBP"))
        assertEquals(listOf("¥", "¥", "JPY", "JPY", "JPY", "JP¥", "JP¥\u00A0", "JPY", "¥", "JP¥", "¥"), symbols("JPY"))
        assertEquals(listOf("PLN", "PLN", "PLN", "PLN", "PLN", "PLN", "PLN\u00A0", "zł", "PLN", "PLN", "PLN"), symbols("PLN"))
        assertEquals(listOf("RUB", "RUB", "RUB", "RUB", "RUB", "RUB", "RUB\u00A0", "RUB", "₽", "RUB", "RUB"), symbols("RUB"))
        assertEquals(listOf("CN¥", "CN¥", "CNY", "CN¥", "CNY", "CN¥", "CN¥\u00A0", "CNY", "CN¥", "¥", "CNY"), symbols("CNY"))
        assertEquals(
            listOf("\u200E⃁\u00A0") + List(5) { "⃁" } + listOf("⃁\u00A0", "⃁", "⃁", "⃁", "⃁"),
            symbols("SAR"),
        )
        assertEquals(setOf("XAF", "XCG", "XOF", "XPF"), tables[0].spacedSymbols)
        assertEquals(setOf("XAF", "XCG", "XOF", "XPF"), tables[9].spacedSymbols)
        assertEquals(List(11) { "" }, tables.map { it.distances.decimal })
        assertEquals(
            listOf(" km", " km", "\u202Fkm", " km", " km", " km", " km", " km", " км", "公里", " км"),
            tables.map { it.kilometres },
        )
        assertEquals(161, FormatData.currencyCodes.size)
        assertEquals(
            listOf(3, 3, 0, 0, null),
            listOf("BHD", "KWD", "JPY", "HUF", "EUR").map { FormatData.fractionDigits[it] },
        )
    }

    /** Amounts at the edges of rounding, sign, grouping and symbol spacing, each as Foundation writes it. */
    @Test
    fun amountsAreRoundedSignedAndSpacedAsFoundationWritesThem() {
        val negativeNaN = Double.fromBits(Double.NaN.toRawBits() or Long.MIN_VALUE)
        val amounts = listOf(
            0.015 to "EUR", 0.005 to "EUR", 1.125 to "EUR", Math.scalb(1.0, 60) to "EUR", -0.0 to "EUR",
            -0.001 to "EUR", 1.0005 to "BHD", 1234.5 to "HUF", 12345.678 to "KWD", 7.0 to "SAR",
            Double.POSITIVE_INFINITY to "SAR", Double.POSITIVE_INFINITY to "CHF", negativeNaN to "EUR", 7.0 to "XOF",
            1234.5 to "XCG", 99_999.5 to "JPY",
        )
        val expected = mapOf(
            AppLanguage.En to listOf(
                "€0.02", "€0.00", "€1.12", "€1,152,921,504,606,847,000.00", "-€0.00",
                "-€0.00", "BHD 1.000", "HUF 1,234", "KWD 12,345.678", "‎⃁ 7.00",
                "‎⃁ ∞", "CHF∞", "-€NaN", "F CFA 7", "Cg. 1,234.50",
                "¥100,000",
            ),
            AppLanguage.De to listOf(
                "0,02 €", "0,00 €", "1,12 €", "1.152.921.504.606.847.000,00 €",
                "-0,00 €", "-0,00 €", "1,000 BHD", "1.234 HUF", "12.345,678 KWD",
                "7,00 ⃁", "∞ ⃁", "∞ CHF", "-NaN €", "7 F CFA",
                "1.234,50 Cg.", "100.000 ¥",
            ),
            AppLanguage.Fr to listOf(
                "0,02 €", "0,00 €", "1,12 €",
                "1 152 921 504 606 847 000,00 €", "-0,00 €",
                "-0,00 €", "1,000 BHD", "1 234 HUF", "12 345,678 KWD",
                "7,00 ⃁", "∞ ⃁", "∞ CHF", "-NaN €", "7 F CFA",
                "1 234,50 Cg.", "100 000 JPY",
            ),
            AppLanguage.It to listOf(
                "0,02 €", "0,00 €", "1,12 €", "1.152.921.504.606.847.000,00 €",
                "-0,00 €", "-0,00 €", "1,000 BHD", "1234 HUF", "12.345,678 KWD",
                "7,00 ⃁", "∞ ⃁", "∞ CHF", "-NaN €", "7 F CFA",
                "1234,50 Cf", "100.000 JPY",
            ),
            AppLanguage.Es to listOf(
                "0,02 €", "0,00 €", "1,12 €", "1.152.921.504.606.847.000,00 €",
                "-0,00 €", "-0,00 €", "1,000 BHD", "1234 HUF", "12.345,678 KWD",
                "7,00 ⃁", "∞ ⃁", "∞ CHF", "-NaN €", "7 XOF",
                "1234,50 Cg.", "100.000 JPY",
            ),
            AppLanguage.Pt to listOf(
                "0,02 €", "0,00 €", "1,12 €",
                "1 152 921 504 606 847 000,00 €", "-0,00 €",
                "-0,00 €", "1,000 BHD", "1234 HUF", "12 345,678 KWD", "7,00 ⃁",
                "∞ ⃁", "∞ CHF", "-NaN €", "7 F CFA", "1234,50 Cg.",
                "100 000 JP¥",
            ),
            AppLanguage.Pl to listOf(
                "0,02 €", "0,00 €", "1,12 €",
                "1 152 921 504 606 847 000,00 €", "-0,00 €",
                "-0,00 €", "1,000 BHD", "1234 HUF", "12 345,678 KWD", "7,00 ⃁",
                "∞ ⃁", "∞ CHF", "-NaN €", "7 F CFA", "1234,50 XCG",
                "100 000 JPY",
            ),
            AppLanguage.PtBr to listOf(
                "€\u00A00,02", "€\u00A00,00", "€\u00A01,12", "€\u00A01.152.921.504.606.847.000,00", "-€\u00A00,00",
                "-€\u00A00,00", "BHD\u00A01,000", "HUF\u00A01.234", "KWD\u00A012.345,678", "⃁\u00A07,00",
                "⃁\u00A0∞", "CHF\u00A0∞", "-€\u00A0NaN", "F\u202FCFA\u00A07", "Cg.\u00A01.234,50",
                "JP¥\u00A0100.000",
            ),
            AppLanguage.Ru to listOf(
                "0,02\u00A0€", "0,00\u00A0€", "1,12\u00A0€", "1\u00A0152\u00A0921\u00A0504\u00A0606\u00A0847\u00A0000,00\u00A0€",
                "-0,00\u00A0€", "-0,00\u00A0€", "1,000\u00A0BHD", "1\u00A0234\u00A0HUF", "12\u00A0345,678\u00A0KWD",
                "7,00\u00A0⃁", "∞\u00A0⃁", "∞\u00A0CHF", "-не\u00A0число\u00A0€", "7\u00A0F\u202FCFA",
                "1\u00A0234,50\u00A0Cg", "100\u00A0000\u00A0¥",
            ),
            AppLanguage.Zh to listOf(
                "€0.02", "€0.00", "€1.12", "€1,152,921,504,606,847,000.00", "-€0.00",
                "-€0.00", "BHD\u00A01.000", "HUF\u00A01,234", "KWD\u00A012,345.678", "⃁7.00",
                "⃁∞", "CHF∞", "-€NaN", "F\u202FCFA\u00A07", "Cg.\u00A01,234.50",
                "JP¥100,000",
            ),
        )
        for ((language, texts) in expected) {
            val localizer = Localizer(language)
            assertEquals("$language", texts, amounts.map { (value, code) -> localizer.money(value, code) })
        }
    }

    private fun referenceDate(seconds: Double): Instant {
        val whole = Math.floor(seconds)
        return Instant.ofEpochSecond(978_307_200 + whole.toLong(), Math.round((seconds - whole) * 1e9))
    }

    /**
     * Before the Gregorian reform the iPhone's Gregorian calendar is Julian, and past ICU's range it holds the date at
     * the bound, where a clock time on the locale's own calendar is empty.
     */
    @Test
    fun datesBeforeTheReformAndPastICUsRangeAreWrittenAsTheIphoneWritesThem() {
        val dates = listOf(
            DateParser.date("1582-10-04T12:00:00Z")!!, DateParser.date("1582-10-15T12:00:00Z")!!,
            DateParser.date("1000-02-29T12:00:00Z")!!, DateParser.date("0001-01-01T12:00:00Z")!!,
            referenceDate(1e15), referenceDate(-1e15),
        )
        val expected = mapOf(
            AppLanguage.En to listOf("Thu 4 Oct", "Fri 15 Oct", "Thu 29 Feb", "Sat 1 Jan", "Tue 20 Dec", "Sun 20 Sep", "Sun 1 Mar"),
            AppLanguage.De to listOf("Do 4. Okt", "Fr 15. Okt", "Do 29. Feb", "Sa 1. Jan", "Di 20. Dez", "So 20. Sept", "So 1. März"),
            AppLanguage.Fr to listOf("jeu 4 oct", "ven 15 oct", "jeu 29 févr", "sam 1 janv", "mar 20 déc", "dim 20 sept", "dim 1 mars"),
            AppLanguage.It to listOf("gio 4 ott", "ven 15 ott", "gio 29 feb", "sab 1 gen", "mar 20 dic", "dom 20 set", "dom 1 mar"),
            AppLanguage.Es to listOf("jue 4 oct", "vie 15 oct", "jue 29 feb", "sáb 1 ene", "mar 20 dic", "dom 20 sept", "dom 1 mar"),
            AppLanguage.Pt to listOf(
                "quinta 4 out", "sexta 15 out", "quinta 29 fev", "sábado 1 jan", "terça 20 dez", "domingo 20 set",
                "domingo 1 mar",
            ),
            AppLanguage.Pl to listOf("czw 4 paź", "pt 15 paź", "czw 29 lut", "sob 1 sty", "wt 20 gru", "niedz 20 wrz", "niedz 1 mar"),
        )
        val now = referenceDate(8e8)
        for ((language, texts) in expected) {
            val localizer = Localizer(language)
            assertEquals("$language", texts.dropLast(1), dates.map { localizer.shortDate(it, now = it) })
            // Centuries from now, the day names its year.
            assertEquals("$language", "${texts.last()} 1500", localizer.expectedDelivery("1500-03-01", now))
            assertEquals("$language", "${texts.last()} 1500", localizer.expectedDelivery("1500-03-01T12:00:00Z", now).substringBefore(", "))
            assertEquals("$language", "", localizer.clockTime(referenceDate(1e15)))
            assertEquals("$language", "", localizer.clockTime(referenceDate(183_881_190_614_400.25)))
            assertEquals("$language", 5, localizer.clockTime(referenceDate(183_881_190_614_400.0)).length)
        }
    }

    @Test
    fun polishCountsTakeTheirFewAndManyForms() {
        val localizer = Localizer(AppLanguage.Pl)
        val counts = listOf<Any>(0, 1, 2, 4, 5, 12, 14, 21, 22, 25, 102, 112, 122, 2.5, -2, 3.0)
        val expected = mapOf(
            "map.countries" to listOf(
                "0 krajów", "1 kraj", "2 kraje", "4 kraje", "5 krajów", "12 krajów", "14 krajów", "21 krajów", "22 kraje",
                "25 krajów", "102 kraje", "112 krajów", "122 kraje", "map.countries", "map.countries", "3.0 kraje",
            ),
            // No many form: the key itself has it.
            "friends.stampCount" to listOf(
                "0 znaczków", "1 znaczek", "2 znaczki", "4 znaczki", "5 znaczków", "12 znaczków", "14 znaczków", "21 znaczków",
                "22 znaczki", "25 znaczków", "102 znaczki", "112 znaczków", "122 znaczki", "2.5 znaczków", "-2 znaczków", "3.0 znaczki",
            ),
            // No few form: the key itself has it.
            "passport.delivered" to listOf(
                "Dostarczonych", "Dostarczona", "Dostarczone", "Dostarczone", "Dostarczonych", "Dostarczonych", "Dostarczonych",
                "Dostarczonych", "Dostarczone", "Dostarczonych", "Dostarczone", "Dostarczonych", "Dostarczone", "Dostarczone",
                "Dostarczone", "Dostarczone",
            ),
            // A key named in one of its forms finds the others.
            "map.countries.one" to listOf(
                "0 krajów", "1 kraj", "2 kraje", "4 kraje", "5 krajów", "12 krajów", "14 krajów", "21 krajów", "22 kraje",
                "25 krajów", "102 kraje", "112 krajów", "122 kraje", "1 kraj", "1 kraj", "3.0 kraje",
            ),
        )
        for ((key, texts) in expected) {
            assertEquals(key, texts, counts.map { localizer.text(key, mapOf("count" to it)) })
        }
    }

    /** The instant to the millisecond, as the iOS output was printed. */
    private fun Instant.toMillisecond(): Instant = Instant.ofEpochSecond(epochSecond, Math.round(nano / 1e6) * 1_000_000)

    // java.time writes dates in the proleptic Gregorian calendar, so a Julian date before 15 October 1582 shows
    // ten days later, and two days earlier in year 26.

    @Test
    fun aTimestampIsReadAsISO8601DateFormatterReadsIt() {
        val expected = listOf(
            "2026-09-27T10:00:00+0200" to "2026-09-27T08:00:00Z",
            "2026-09-27T10:00:00+02" to "2026-09-27T08:00:00Z",
            "2026-09-27T10:00:00+2:00" to "2026-09-26T14:00:00Z",
            "2026-09-27T10:00:00-02:30" to "2026-09-27T12:30:00Z",
            "2026-09-27T10:00:00GMT+0260" to "2026-09-27T08:00:00Z",
            "2026-09-27T10:00:00UTC+0260" to "2026-09-27T09:34:00Z",
            "2026-09-27T10:00:00GMT+02:00" to "2026-09-27T08:00:00Z",
            "2026-09-27T10:00:00UTC+5" to "2026-09-27T05:00:00Z",
            "2026-09-27T10:00:00GMT-3" to "2026-09-27T13:00:00Z",
            "2026-09-27T10:00:00UTC" to "2026-09-27T10:00:00Z",
            "2026-09-27T10:00:00UT" to "2026-09-27T10:00:00Z",
            "2026-09-27T10:00:00GMT" to "2026-09-27T10:00:00Z",
            "2026-9-7T1:2:3Z" to "2026-09-07T01:02:03Z",
            "2026-09-27T24:00:00Z" to "2026-09-28T00:00:00Z",
            "2026-02-30T10:00:00Z" to "2026-03-02T10:00:00Z",
            "2026-09-27T10:00:00Z[Europe/Paris]" to "2026-09-27T10:00:00Z",
            "2026-09-27T10:00:00+02:00 junk" to "2026-09-27T08:00:00Z",
            "2026/09/27T10:00:00Z" to "2026-09-27T10:00:00Z",
            "2026.09.27T10.00.00Z" to "2026-09-27T10:00:00Z",
            "2026-Sep-27T10:00:00Z" to "2026-09-27T10:00:00Z",
            "2026-SEPTEMBER-27T10:00:00Z" to "2026-09-27T10:00:00Z",
            "２０２６-٠٩-27T10:00:00Z" to "2026-09-27T10:00:00Z",
            "\u200E2026-09-27T10:00:00Z" to "2026-09-27T10:00:00Z",
            "2026-09-27T10:00:00.5Z" to "2026-09-27T10:00:00.500Z",
            "2026-09-27T10:00:00.123456Z" to "2026-09-27T10:00:00.123Z",
            "2026-09-27T1e1:00:00Z" to "2026-09-27T10:00:00Z",
            "NaN-09-27T10:00:00Z" to "0000-09-25T10:00:00Z",
            "1582-10-04T12:00:00Z" to "1582-10-14T12:00:00Z",
            "1582-10-10T12:00:00Z" to "1582-10-20T12:00:00Z",
            "1582-10-15T12:00:00Z" to "1582-10-15T12:00:00Z",
            "26-09-27T10:00:00Z" to "0026-09-25T10:00:00Z",
            "12050-01-01T00:00:00Z" to "1950-01-01T00:00:00Z",
            "2026-09-27T10:00:00" + " ".repeat(1004) + "Z" to "2026-09-27T10:00:00Z",
            "2026-09-27T10:00:00" + " ".repeat(1005) + "Z" to null,
            "2026-09-27 10:00:00Z" to null,
            "2026-09-27t10:00:00z" to null,
            "2026-Sept-27T10:00:00Z" to null,
            "2026-13-01T10:00:00Z" to null,
            "2026-09-27T25:00:00Z" to null,
            "2026-09-27T10:00:60Z" to null,
            "2026-09-27T10:00:00" to null,
            "2026-09-27T10:00:00.Z" to null,
        )
        for ((value, date) in expected) {
            assertEquals(value.take(40), date?.let(Instant::parse), DateParser.date(value)?.toMillisecond())
        }
    }

    /** `deliveryDate` of a day, in the zone given rather than the system's. */
    private fun day(value: String, zone: String): Instant? = FoundationDates.day(value.characterPrefix(10), ZoneId.of(zone))

    @Test
    fun aDayIsReadAsTheDayFormatterReadsIt() {
        val expected = listOf(
            "2026-02-30" to "2026-03-02T00:00:00Z",
            "2026-9-7" to "2026-09-07T00:00:00Z",
            " 2026-9-7" to "2026-09-07T00:00:00Z",
            "2026-9-7\t " to "2026-09-07T00:00:00Z",
            "2026-9-7\u200B" to "2026-09-07T00:00:00Z",
            "2026-9-7\u3000" to "2026-09-07T00:00:00Z",
            "2026-09-27x" to "2026-09-27T00:00:00Z",
            "2026/09/27" to "2026-09-27T00:00:00Z",
            "2026-Sep-7" to "2026-09-07T00:00:00Z",
            "26-09-27" to "0026-09-25T00:00:00Z",
            "1582-10-10" to "1582-10-20T00:00:00Z",
            "12049-12-31" to "2049-12-03T00:00:00Z",
            "2026-9-7 x" to null,
            "2026-9-7\n" to null,
            "2026-9-7T1" to null,
            "2026-09-00" to null,
        )
        for ((value, date) in expected) assertEquals(value, date?.let(Instant::parse), day(value, "UTC"))
        assertEquals(Instant.parse("2026-03-01T23:00:00Z"), day("2026-02-30", "Europe/Paris"))
        // Midnight falls in the gap when the clocks go forward, and the day starts by the offset before it.
        assertEquals(Instant.parse("2026-03-08T05:00:00Z"), day("2026-03-08", "America/Havana"))
        assertEquals(Instant.parse("2026-09-06T04:00:00Z"), day("2026-09-06", "America/Santiago"))
    }

    /** A moment half a millisecond before a midnight before 1970 is still on the day before, as Calendar puts it. */
    @Test
    fun aMomentJustBeforeMidnightBefore1970IsOnTheDayBefore() {
        for ((zone, date) in listOf(
            "UTC" to Instant.ofEpochSecond(-1, 999_500_000),
            "Europe/Zurich" to Instant.ofEpochSecond(-3_601, 999_500_000),
        )) {
            val day = FoundationDates.calendarDate(date, ZoneId.of(zone))!!
            assertEquals(zone, -1L, day.day)
            assertEquals(zone, 12, day.month)
        }
        // 31 December 1968 at 23:59:59.75.
        val day = FoundationDates.calendarDate(Instant.ofEpochSecond(-31_536_001, 750_000_000), ZoneId.of("UTC"))!!
        assertEquals(-366L, day.day)
        assertEquals(12, day.month)
    }

    @Test
    fun requestsAreWrittenAsTheIphoneAppWritesThem() {
        val request = LiveActivityUpdateTokenRequest(
            installationId = UUID.fromString("4600000a-0000-4000-8000-00000000abcd"), activityId = "a/b",
            parcelId = UUID.fromString("46000000-0000-0000-0000-0000000000ef"), token = "a1b2c3d4",
            environment = NativePushEnvironment.Production, locale = NativePushLocale.Fr,
        )
        assertEquals(
            "{\"activityId\":\"a\\/b\",\"environment\":\"production\",\"installationId\":\"4600000A-0000-4000-8000-00000000ABCD\"," +
                "\"locale\":\"fr\",\"parcelId\":\"46000000-0000-0000-0000-0000000000EF\",\"token\":\"a1b2c3d4\"}",
            JsonEncoder.deliveryTracker.encode(LiveActivityUpdateTokenRequest.serializer(), request).decodeToString(),
        )
        val keys = mapOf("\uFFFF" to 0, "\uD800\uDC00" to 1, "Z" to 2, "a" to 3)
        assertEquals(
            "{\"Z\":2,\"a\":3,\"\uFFFF\":0,\"\uD800\uDC00\":1}",
            JsonEncoder.deliveryTracker.encode(MapSerializer(String.serializer(), Int.serializer()), keys).decodeToString(),
        )
        val numbers = listOf(9007199254740992.0, 9007199254740994.0, Double.MIN_VALUE, 1e16, 0.0001, 0.0000999, 100.0, -0.0)
        assertEquals(
            "[9007199254740992,9.007199254740994e+15,5e-324,1e+16,0.0001,9.99e-05,100,-0]",
            JsonEncoder.deliveryTracker.encode(ListSerializer(Double.serializer()), numbers).decodeToString(),
        )
    }

    /**
     * Swift's descriptions on macOS 27, at the edges of the decimals that read back as a Double. 1e23 is the midpoint
     * between the Doubles either side of it: the one below, whose significand is even, takes it.
     */
    @Test
    fun doublesAreDescribedByTheShortestDecimalThatReadsBackAsThem() {
        for ((bits, description) in listOf(
            0x0000000000000001L to "5e-324",
            0x000FFFFFFFFFFFFFL to "2.225073858507201e-308",
            0x0010000000000000L to "2.2250738585072014e-308",
            0x3FB999999999999AL to "0.1",
            0x4340000000000000L to "9007199254740992.0",
            0x4340000000000001L to "9.007199254740994e+15",
            0x44B52D02C7E14AF5L to "9.999999999999997e+22",
            0x44B52D02C7E14AF6L to "1e+23",
            0x44B52D02C7E14AF7L to "1.0000000000000001e+23",
            0x7FEFFFFFFFFFFFFFL to "1.7976931348623157e+308",
        )) {
            assertEquals(description, Double.fromBits(bits).swiftDescription())
            assertEquals("-$description", (-Double.fromBits(bits)).swiftDescription())
        }
    }
}
