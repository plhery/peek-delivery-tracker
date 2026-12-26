import XCTest
@testable import PeekDeliveryTracker

@MainActor
final class LocalizationTests: XCTestCase {
    func testFrenchDropsTheEOfDeAndQueBeforeAVowel() {
        let localizer = Localizer()
        let originalLanguage = localizer.language
        defer { localizer.language = originalLanguage }
        localizer.language = .fr
        XCTAssertEqual(localizer.text("status.waitingFor", ["carrier": "Amazon"]), "En attente d’Amazon")
        XCTAssertEqual(localizer.text("status.waitingFor", ["carrier": "Évri"]), "En attente d’Évri")
        for carrier in ["La Poste", "Yodel", "Hermes", "4PX"] {
            XCTAssertEqual(localizer.text("status.waitingFor", ["carrier": carrier]), "En attente de \(carrier)")
        }
        XCTAssertEqual(LittleWords.filled("De {{a}}, ce que {{b}} dit", ["a": "UPS", "b": "InPost"], languageCode: "fr"), "D’UPS, ce qu’InPost dit")
        XCTAssertEqual(LittleWords.filled("Le monde {{a}}", ["a": "Amazon"], languageCode: "fr"), "Le monde Amazon")
        localizer.language = .en
        XCTAssertEqual(localizer.text("status.waitingFor", ["carrier": "Amazon"]), "Waiting for Amazon")
    }

    func testNoValueIsReadAsAPlaceholder() {
        // A dictionary has no order of its own: several names, so that one filled value after another would show.
        let values = ["name": "Gift {{carrier}} $1 {{name}}", "carrier": "DHL {{detail}}", "detail": "{{count}}", "count": "2"]
        XCTAssertEqual(LittleWords.filled("{{name}} from {{carrier}}: {{detail}}, {{count}}.", values, languageCode: "en"),
                       "Gift {{carrier}} $1 {{name}} from DHL {{detail}}: {{count}}, 2.")
        XCTAssertEqual(LittleWords.filled("{{name}} at {{time}}", ["name": "Lamp"], languageCode: "en"), "Lamp at {{time}}")
        XCTAssertEqual(LittleWords.filled("{{a}}{{b}}", ["a": "日", "b": "."], languageCode: "zh"), "日.")
        XCTAssertEqual(LittleWords.filled("{{time}}. {{b}}", ["time": "1:10 p. m.", "b": "b"], languageCode: "es"), "1:10 p. m. b")
    }

    func testTheWordsAroundAValueDrawnOnItsOwnSuitIt() {
        for (value, before, after) in [("小明", "你的好友", "给你发来了邀请"), ("Anna", "你的好友 ", " 给你发来了邀请")] {
            let around = LittleWords.around("你的好友 {{name}} 给你发来了邀请", "name", value: value, languageCode: "zh")
            XCTAssertEqual([around.before, around.after], [before, after])
        }
        let around = LittleWords.around("Le colis de {{name}}", "name", value: "Anna", languageCode: "fr")
        XCTAssertEqual([around.before, around.after], ["Le colis d’", ""])
    }

    // The cases of src/i18n.test.tsx, "the little words before a value".
    func testTheLittleWordsSuitTheValueAfterThem() {
        let cases: [(String, String, String, String)] = [
            ("it", "Annunciato a {{value}}", "Amazon", "Annunciato ad Amazon"),
            ("it", "Annunciato a {{value}}", "Evri", "Annunciato a Evri"),
            ("it", "Vista {{value}}", "Amazon", "Vista Amazon"),
            ("uk", "Доставлено о {{value}}", "11:05", "Доставлено об 11:05"),
            ("uk", "Доставлено о {{value}}", "10:05", "Доставлено о 10:05"),
            ("uk", "Доставлено о {{value}}", "1:05 пп", "Доставлено о 1:05 пп"),
            ("es", "Entregado a las {{value}}", "1:10 p. m.", "Entregado a la 1:10 p. m."),
            ("es", "Entregado a las {{value}}", "13:10", "Entregado a las 13:10"),
            ("es", "después de las {{value}}", "01:10", "después de la 01:10"),
            ("pt", "Entregue às {{value}}", "01:10", "Entregue à 01:10"),
            ("pt-br", "desde as {{value}}, depois das {{value}}", "1:10 PM", "desde a 1:10 PM, depois da 1:10 PM"),
            ("pt", "Mostrar as {{value}} atualizações", "12", "Mostrar as 12 atualizações"),
            ("it", "Consegnato alle {{value}}", "1:10 PM", "Consegnato all’1:10 PM"),
            ("it", "entro le {{value}}, dalle {{value}}", "1:10 PM", "entro l’1:10 PM, dall’1:10 PM"),
            ("it", "Consegnato alle {{value}}", "01:10", "Consegnato alle 01:10"),
            // Chinese spaces a sentence by what stands in it.
            ("zh", "预计{{value}}送达", "今天 07:00", "预计今天 07:00 送达"),
            ("zh", "预计{{value}}送达", "12月27日周日", "预计12月27日周日送达"),
            ("zh", "已于 {{value}} 签收", "14:09", "已于 14:09 签收"),
            ("zh", "已于 {{value}} 签收", "下午2:09", "已于下午2:09 签收"),
            ("zh", "由 {{value}} 派送", "DHL", "由 DHL 派送"),
            ("zh", "由 {{value}} 派送", "顺丰速运", "由顺丰速运派送"),
            // A value with a full stop of its own ends the sentence with it.
            ("es", "Se entregó ayer a las {{value}}.", "2:10 p. m.", "Se entregó ayer a las 2:10 p. m."),
            ("es", "Se entregó ayer a las {{value}}.", "14:10", "Se entregó ayer a las 14:10."),
        ]
        for (language, message, value, expected) in cases {
            XCTAssertEqual(LittleWords.filled(message, ["value": value], languageCode: language), expected)
        }
        let localizer = Localizer()
        let originalLanguage = localizer.language
        defer { localizer.language = originalLanguage }
        localizer.language = .it
        XCTAssertEqual(localizer.text("map.usualPlace", ["place": "Aosta"]), "Vicino ad Aosta")
        XCTAssertEqual(ExtensionLocalizer(languageCode: "it").text("map.usualPlace", ["place": "Aosta"]), "Vicino ad Aosta")
    }

    // As src/lib/format.test.ts, for the app's dates and the passport's.
    func testTheFirstOfAMonthIsWrittenAsTheLanguageSaysIt() throws {
        let localizer = Localizer(systemUses24HourTime: { true })
        let originalLanguage = localizer.language
        defer { localizer.language = originalLanguage }
        let first = try XCTUnwrap(Localizer.dateCalendar.date(from: DateComponents(year: 2027, month: 1, day: 1, hour: 14, minute: 5)))
        let eleventh = try XCTUnwrap(Localizer.dateCalendar.date(from: DateComponents(year: 2027, month: 1, day: 11, hour: 14, minute: 5)))
        let cases: [(AppLanguage, String)] = [
            (.fr, "ven 1er janv"), (.ptBR, "sex 1º jan"), (.pt, "sexta 1 jan"), (.it, "ven 1 gen"), (.de, "Fr 1. Jan"),
        ]
        for (language, expected) in cases {
            localizer.language = language
            XCTAssertEqual(localizer.shortDate(first, now: first), expected)
        }
        localizer.language = .fr
        XCTAssertEqual(localizer.shortDate(eleventh, now: first), "lun 11 janv")
        XCTAssertEqual(localizer.fullDate(first), "vendredi 1er janvier 2027")
        XCTAssertEqual(localizer.abbreviatedDateTime(first), "1er janv. 2027, 14:05")
        XCTAssertEqual(PassportDates.day(first, language: .fr, now: first), "1er janv.")
        XCTAssertEqual(PassportDates.fullDay(first, language: .fr), "1er janvier 2027")
        XCTAssertEqual(PassportDates.fullDay(eleventh, language: .fr), "11 janvier 2027")
        XCTAssertEqual(PassportDates.fullDay(first, language: .ptBR), "1º de janeiro de 2027")
    }

    // As src/lib/format.test.ts.
    func testSentencesAndNamesInARow() {
        XCTAssertEqual(LittleWords.sentences("Ask DHL or the shop.", "Peek can’t pass an address on."), "Ask DHL or the shop. Peek can’t pass an address on.")
        XCTAssertEqual(LittleWords.sentences("请联系 DHL 或商家。", "Peek 无法转交地址。"), "请联系 DHL 或商家。Peek 无法转交地址。")
        XCTAssertEqual(LittleWords.sentences(nil, "Peek can’t pass an address on."), "Peek can’t pass an address on.")
        XCTAssertEqual(LittleWords.ended("Today, 13:00–17:00", languageCode: "en"), "Today, 13:00–17:00.")
        XCTAssertEqual(LittleWords.ended("No date yet…", languageCode: "en"), "No date yet…")
        XCTAssertEqual(LittleWords.ended("今天 13:00–17:00", languageCode: "zh"), "今天 13:00–17:00。")
        XCTAssertEqual(LittleWords.ended("还没有日期。", languageCode: "zh"), "还没有日期。")
        let chinese = AppLanguage.zh.locale
        XCTAssertEqual(LittleWords.nameList(["DHL", "UPS", "DPD"], locale: chinese), "DHL、UPS 和 DPD")
        XCTAssertEqual(LittleWords.nameList(["DHL", "顺丰速运"], locale: chinese), "DHL 和顺丰速运")
        XCTAssertEqual(LittleWords.nameList(["DHL", "Evri"], locale: AppLanguage.de.locale), "DHL und Evri")
        XCTAssertEqual(LittleWords.nameList(["DHL"], locale: chinese), "DHL")
    }

    func testOIDCSignInCopyUsesTheConfiguredProviderInEveryLanguage() {
        let localizer = Localizer()
        let originalLanguage = localizer.language
        defer { localizer.language = originalLanguage }
        for language in AppLanguage.allCases {
            localizer.language = language
            for key in ["auth.oidc", "auth.oidcOpening", "auth.oidcFailed"] {
                let text = localizer.text(key, ["provider": "Authentik"])
                XCTAssertTrue(text.contains("Authentik"), "\(language).\(key)")
                XCTAssertFalse(text.contains("{{provider}}"), "\(language).\(key)")
            }
        }
    }

    func testSharedTrackingMessagesPreserveOriginalNotesAndHideDiagnostics() {
        let localizer = Localizer()
        for language in AppLanguage.allCases {
            localizer.language = language
            XCTAssertEqual(localizer.eventDescription("Shipment exception"), localizer.text("event.carrier.exception"))
            XCTAssertEqual(localizer.eventDescription("Shipment arrived at a Dachser facility"), localizer.text("event.carrier.facilityArrival", ["carrier": "Dachser"]))
            XCTAssertEqual(localizer.eventDescription("Scanned by Sophie at dock 12"), "Scanned by Sophie at dock 12")
            XCTAssertEqual(localizer.trackingFailureMessage("carrier:input_required"), localizer.text("tracking.failure.input"))
            XCTAssertEqual(localizer.trackingFailureMessage("carrier:several_parcels"), localizer.text("tracking.failure.severalParcels"))
            XCTAssertEqual(localizer.trackingFailureMessage("HTTP 403 private diagnostic"), localizer.text("detail.trackingUnavailable"))
            XCTAssertEqual(localizer.trackingFailureMessage("carrier:new_kind"), localizer.text("detail.trackingUnavailable"))
        }
    }

    func testNoFailureSendsTheReaderToTheWebsiteOfACarrierWithoutAPage() {
        let localizer = Localizer()
        let originalLanguage = localizer.language
        defer { localizer.language = originalLanguage }
        let twins = [
            "carrier:schema": "detail.trackingUnavailableNoWebsite",
            "HTTP 403 private diagnostic": "detail.trackingUnavailableNoWebsite",
            "carrier:challenge": "tracking.failure.challengeNoWebsite",
            "carrier:input_required": "tracking.failure.inputNoWebsite",
            "carrier:invalid_input": "tracking.failure.inputNoWebsite",
        ]
        for language in AppLanguage.allCases {
            localizer.language = language
            for (code, key) in twins {
                XCTAssertEqual(localizer.trackingFailureMessage(code, website: false), localizer.text(key), "\(language) \(code)")
                XCTAssertNotEqual(localizer.trackingFailureMessage(code), localizer.trackingFailureMessage(code, website: false), "\(language) \(code)")
            }
            // The others never mention the website, and stay as they are.
            for code in ["carrier:several_parcels", "carrier:not_found", "carrier:rate_limited"] {
                XCTAssertEqual(localizer.trackingFailureMessage(code), localizer.trackingFailureMessage(code, website: false), "\(language) \(code)")
            }
        }
        localizer.language = .en
        XCTAssertEqual(localizer.trackingFailureMessage("carrier:input_required", website: false),
                       "More information is needed to check this shipment. Update its tracking details.")
        XCTAssertFalse(localizer.trackingFailureMessage("carrier:challenge", website: false).contains("website"))
    }

    func testDeliveryWindowRejectsInvalidOrReversedStarts() throws {
        let localizer = Localizer()
        localizer.language = .en
        let now = try XCTUnwrap(DateParser.deliveryDate("2026-09-09"))
        XCTAssertEqual(localizer.deliveryWindow(from: "2026-09-10", to: "2026-09-11", now: now), "tomorrow – Fri 11 Sep")
        for from in [nil, "invalid", "2026-09-12", "2026-09-11"] as [String?] {
            XCTAssertEqual(localizer.deliveryWindow(from: from, to: "2026-09-11", now: now), "Fri 11 Sep")
        }
    }

    func testDeliveryEstimateGivesAWindowOfDaysByItsLastDayOnceItBegins() throws {
        let localizer = Localizer()
        localizer.language = .en
        let now = try XCTUnwrap(Calendar.current.date(from: DateComponents(year: 2026, month: 11, day: 4, hour: 20, minute: 45)))
        // Not begun: both ends, as the carrier gives them.
        XCTAssertEqual(localizer.deliveryEstimate(from: "2026-11-05", to: "2026-11-06", now: now), "tomorrow – Fri 6 Nov")
        // Begun today or before: it may still come any day until its last.
        XCTAssertEqual(localizer.deliveryEstimate(from: "2026-11-04", to: "2026-11-06", now: now), "by Fri 6 Nov")
        XCTAssertEqual(localizer.deliveryEstimate(from: "2026-10-23", to: "2026-11-06", now: now), "by Fri 6 Nov")
        XCTAssertEqual(localizer.deliveryEstimate(from: "2026-11-03", to: "2026-11-05", now: now), "by tomorrow")
        XCTAssertEqual(localizer.deliveryEstimate(from: "2026-11-02", to: "2026-11-04", now: now), "today")
        XCTAssertEqual(localizer.deliveryEstimate(from: nil, to: "2026-11-04", now: now), "today")
        // Where a line has room for one day, its last.
        XCTAssertEqual(localizer.deliveryEstimateDay(from: "2026-11-05", to: "2026-11-06", now: now), "by Fri 6 Nov")
        XCTAssertEqual(localizer.deliveryEstimateDay(from: "2026-11-04", to: "2026-11-05", now: now), "by tomorrow")
        XCTAssertEqual(localizer.deliveryEstimateDay(from: nil, to: "2026-11-06", now: now), "Fri 6 Nov")
        // The parcel's page gives the window whole, dating both ends once its first day has passed.
        XCTAssertEqual(localizer.deliveryWindow(from: "2026-11-04", to: "2026-11-06", now: now), "today – Fri 6 Nov")
        XCTAssertEqual(localizer.deliveryWindow(from: "2026-11-03", to: "2026-11-06", now: now), "Tue 3 Nov – Fri 6 Nov")
        let by: [(AppLanguage, String, String)] = [
            (.de, "bis Fr 6. Nov", "bis morgen"), (.fr, "d’ici ven 6 nov", "d’ici demain"), (.es, "a más tardar el vie 6 nov", "a más tardar mañana"),
            (.pl, "do pt 6 lis", "do jutra"), (.zh, "最晚11月6日周五", "最晚明天"),
        ]
        for (language, date, tomorrow) in by {
            localizer.language = language
            XCTAssertEqual(localizer.deliveryEstimate(from: "2026-11-04", to: "2026-11-06", now: now), date)
            XCTAssertEqual(localizer.deliveryEstimate(from: "2026-11-04", to: "2026-11-05", now: now), tomorrow)
        }
    }

    func testDeliveryWindowNamesTheDayOfAWindowWithinOneDayOnce() throws {
        let localizer = Localizer(systemUses24HourTime: { true })
        localizer.language = .en
        let now = try XCTUnwrap(DateParser.deliveryDate("2026-09-09"))
        func at(_ day: Int, _ hour: Int) throws -> String {
            DateParser.isoString(try XCTUnwrap(Calendar.current.date(from: DateComponents(year: 2026, month: 9, day: day, hour: hour))))
        }
        XCTAssertEqual(localizer.deliveryWindow(from: try at(11, 10), to: try at(11, 14), now: now), "Fri 11 Sep, 10:00–14:00")
        XCTAssertEqual(localizer.deliveryWindow(from: try at(10, 8), to: try at(10, 18), now: now), "tomorrow, 08:00–18:00")
        // Across midnight, or from a day to a time, both ends keep their day.
        XCTAssertEqual(localizer.deliveryWindow(from: try at(10, 22), to: try at(11, 2), now: now), "tomorrow, 22:00 – Fri 11 Sep, 02:00")
        XCTAssertEqual(localizer.deliveryWindow(from: "2026-09-11", to: try at(11, 14), now: now), "Fri 11 Sep – Fri 11 Sep, 14:00")
        // Once its first day has passed, each end keeps the hour the carrier gave it.
        let thursday = try XCTUnwrap(DateParser.deliveryDate("2026-09-10"))
        XCTAssertEqual(localizer.deliveryWindow(from: try at(9, 16), to: try at(11, 10), now: thursday), "Wed 9 Sep, 16:00 – Fri 11 Sep, 10:00")
        XCTAssertEqual(localizer.deliveryWindow(from: "2026-09-09", to: try at(11, 10), now: thursday), "Wed 9 Sep – Fri 11 Sep, 10:00")
        // Chinese writes a day and its time without a comma, as on the web and Android.
        localizer.language = .zh
        XCTAssertEqual(localizer.expectedDelivery("2026-09-10 14:00-16:00", now: now), "明天 14:00–16:00")
        XCTAssertEqual(localizer.deliveryWindow(from: try at(11, 10), to: try at(11, 14), now: now), "9月11日周五 10:00–14:00")
        XCTAssertEqual(localizer.dateTime(try at(11, 10), now: now), "9月11日周五 10:00")
    }

    func testAnIPadReadsItsOwnNameWhereTheCopyNamesTheIPhone() throws {
        let dictionaries = try localizationDictionaries()
        let variants = try XCTUnwrap(dictionaries["en"]).keys.filter { $0.hasSuffix(".ipad") }
        XCTAssertTrue(variants.contains("native.follow.action.ipad"))
        let pad = Localizer(onPad: true)
        let phone = Localizer(onPad: false)
        let originalLanguage = pad.language
        defer { pad.language = originalLanguage }
        for language in AppLanguage.allCases {
            pad.language = language
            phone.language = language
            let messages = try XCTUnwrap(dictionaries[language.rawValue])
            for variant in variants {
                let key = String(variant.dropLast(".ipad".count))
                XCTAssertEqual(pad.text(key), messages[variant], "\(language).\(key)")
                XCTAssertFalse(pad.text(key).contains("iPhone"), "\(language).\(key)")
                XCTAssertEqual(phone.text(key), messages[key], "\(language).\(key)")
            }
        }
        pad.language = .en
        XCTAssertEqual(pad.text("native.follow.action"), "Follow on this iPad")
        XCTAssertEqual(pad.text("native.account"), "Account")
    }

    func testEveryLanguageHasTheSameKeysAsEnglish() throws {
        let dictionaries = try localizationDictionaries()
        let englishKeys = Set(try XCTUnwrap(dictionaries["en"]).keys)

        XCTAssertEqual(Set(dictionaries.keys), Set(AppLanguage.allCases.map(\.rawValue)))
        for language in AppLanguage.allCases.map(\.rawValue) where language != "en" {
            XCTAssertEqual(Set(try XCTUnwrap(dictionaries[language]).keys), englishKeys, language)
        }
    }

    func testTranslationsPreserveInterpolationVariables() throws {
        let dictionaries = try localizationDictionaries()
        let english = try XCTUnwrap(dictionaries["en"])

        for language in AppLanguage.allCases.map(\.rawValue) where language != "en" {
            let translated = try XCTUnwrap(dictionaries[language])
            for (key, englishValue) in english {
                // Russian counts 21 and 101 as one too, so a count's one form may write the number where English writes 1.
                let value = translated[key] ?? ""
                let counted = key.hasSuffix(".one") && variables(in: value.replacingOccurrences(of: "{{count}}", with: "")) == variables(in: englishValue)
                XCTAssertEqual(
                    counted ? variables(in: englishValue) : variables(in: value),
                    variables(in: englishValue),
                    "\(language).\(key)"
                )
            }
        }
    }

    func testNotificationPresetCopyExistsInEveryLanguage() throws {
        let dictionaries = try localizationDictionaries()
        let keys = NotificationPreset.allCases.flatMap { [$0.titleKey, $0.descriptionKey] }

        for (language, values) in dictionaries {
            for key in keys {
                XCTAssertFalse(values[key, default: ""].isEmpty, "\(language).\(key)")
            }
        }
    }

    func testDeliveryEmailCopyFillsItsVariablesInEveryLanguage() {
        let localizer = Localizer()
        let previousLanguage = localizer.language
        defer { localizer.language = previousLanguage }
        let address = "alex@example.com"
        for language in AppLanguage.allCases {
            localizer.language = language
            let place = localizer.deliveryUpdatesPlace
            XCTAssertEqual(place, "\(localizer.text("settings.title")) › \(localizer.text("settings.deliveryUpdates"))")
            let preset = localizer.text(NotificationPreset.important.titleKey)
            let filled: [(text: String, value: String)] = [
                (localizer.text("email.setting.body", ["email": address]), address),
                (localizer.text("email.parcel.title", ["name": "New sneakers"]), "New sneakers"),
                (localizer.text("email.parcel.notificationsBody", ["preset": preset]), preset),
                (localizer.text("email.parcel.emailBody", ["email": address]), address),
                (localizer.text("email.parcel.note", ["place": place]), place),
                (localizer.text("email.offer.body", ["email": address]), address),
                (localizer.text("email.offer.on", ["place": place]), place),
            ]
            for (text, value) in filled {
                XCTAssertTrue(text.contains(value), "\(language.rawValue): \(text)")
                XCTAssertFalse(text.contains("{{"), "\(language.rawValue): \(text)")
            }
            for key in ["email.section", "email.new", "email.setting.title", "email.setting.example", "email.setting.failed",
                        "email.parcel.open", "email.parcel.notifications", "email.parcel.email", "email.offer.title",
                        "auth.privacyLink", "alerts.turnOn", "onboarding.notifications.notNow", "native.done"] {
                let text = localizer.text(key)
                XCTAssertFalse(text.isEmpty || text == key || text.contains("{{"), "\(language.rawValue).\(key)")
            }
        }
    }

    func testNativeErrorAndSettingsCopyExistsInEveryLanguage() throws {
        let dictionaries = try localizationDictionaries()
        let keys = [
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
            "widget.listGalleryName",
            "widget.listGalleryDescription",
        ]

        for (language, values) in dictionaries {
            for key in keys {
                let value = values[key, default: ""]
                XCTAssertFalse(value.isEmpty, "\(language).\(key)")
                XCTAssertNotEqual(value, key, "\(language).\(key)")
            }
        }
    }

    func testKnownNativeErrorsUseTheSelectedLanguage() {
        let localizer = Localizer()
        localizer.language = .de

        XCTAssertEqual(
            localizer.errorMessage(DeliveryAPIError.authenticationExpired),
            "Deine Anmeldung ist abgelaufen. Bitte melde dich erneut an."
        )
        XCTAssertEqual(
            localizer.errorMessage(AuthenticationError.oauthCancelled),
            "Die Anmeldung wurde abgebrochen."
        )
    }

    func testCommonScansReadInTheirTemplatesWordsForAReaderOfAnotherLanguage() {
        let localizer = Localizer()
        let pickedUp = ScanTemplate(id: "picked_up", language: "en")
        localizer.language = .de
        XCTAssertEqual(localizer.eventDescription("Item has been collected", template: pickedUp), "Vom Paketdienst abgeholt")
        XCTAssertEqual(localizer.eventDescription("Item has been collected", template: nil), "Item has been collected")
        XCTAssertEqual(
            localizer.eventDescription("Item has been collected", template: ScanTemplate(id: "not_a_template", language: "en")),
            "Item has been collected"
        )
        localizer.language = .ptBR
        XCTAssertEqual(localizer.eventDescription("Item has been collected", template: pickedUp), "Coletada pela transportadora")
        localizer.language = .en
        XCTAssertEqual(localizer.eventDescription("Item has been collected", template: pickedUp), "Item has been collected")
        // A step the carrier planned reads as its scan would.
        let planned = PlannedTrackingEvent(description: "派送中", stage: .outForDelivery, occurredAt: "2026-12-02T07:00:00Z",
                                           template: ScanTemplate(id: "out_for_delivery", language: "zh"))
        localizer.language = .de
        XCTAssertEqual(localizer.plannedWording(planned), "In Zustellung")
        localizer.language = .zh
        XCTAssertEqual(localizer.plannedWording(planned), "派送中")
    }

    func testServerErrorsAndAppEventsFollowTheSelectedLanguage() {
        let localizer = Localizer()
        localizer.language = .fr
        XCTAssertEqual(localizer.eventDescription("Tracking added"), "Ajouté à tes colis.")
        XCTAssertEqual(localizer.eventDescription("Original carrier scan"), "Original carrier scan")
        XCTAssertEqual(localizer.errorMessage(DeliveryAPIError.service("private SQL details")), localizer.text("error.generic"))
        XCTAssertEqual(localizer.errorMessage(AuthenticationError.server("Token has expired or is invalid")), localizer.text("error.invalidCode"))
        // Auth's mail service refused the code: the address is not at fault.
        XCTAssertEqual(localizer.errorMessage(AuthenticationError.server("Error sending magic link email")), localizer.text("auth.sendUnavailable"))
        XCTAssertEqual(localizer.errorMessage(AuthenticationError.server("Error sending confirmation email")), localizer.text("auth.sendUnavailable"))
    }

    /// A failed Apple or Google sign-in points to email unless the failure says something the reader can act on.
    func testAFailedAppleOrGoogleSignInPointsToEmailUnlessItSaysSomethingSpecific() {
        let localizer = Localizer()
        let originalLanguage = localizer.language
        defer { localizer.language = originalLanguage }
        localizer.language = .en
        let email = "That didn’t work. Try again, or sign in with email."
        XCTAssertEqual(localizer.text("auth.providerFailed"), email)
        for failure: Error in [
            CancellationError(),
            AuthenticationError.sessionSaveFailed,
            AuthenticationError.requestFailed(500),
            AuthenticationError.invalidResponse,
            AuthenticationError.missingSession,
            AuthenticationError.server("Something unexpected", status: 500),
            AuthenticationError.server("Bad ID token", status: 400),
            AuthenticationError.server("Token has expired or is invalid", status: 403),
            DecodingError.dataCorrupted(.init(codingPath: [], debugDescription: "")),
        ] {
            XCTAssertEqual(localizer.providerSignInErrorMessage(failure), email, "\(failure)")
        }
        XCTAssertEqual(localizer.providerSignInErrorMessage(URLError(.notConnectedToInternet)), localizer.text("error.connection"))
        XCTAssertEqual(localizer.providerSignInErrorMessage(AuthenticationError.otherAppleAccount), localizer.text("native.auth.otherAppleAccount"))
        XCTAssertEqual(
            localizer.providerSignInErrorMessage(AuthenticationError.server("Request rate limit reached", status: 429)),
            localizer.text("error.rateLimited")
        )
        XCTAssertEqual(localizer.providerSignInErrorMessage(ServerDown()), localizer.errorMessage(ServerDown()))
        localizer.language = .de
        XCTAssertEqual(
            localizer.providerSignInErrorMessage(CancellationError()),
            "Das hat nicht geklappt. Versuche es erneut oder melde dich mit E-Mail an."
        )
    }

    /// As userMessages.test.tsx: the day's allowance lasts until tomorrow, not a moment.
    func testUsedUpAllowanceSaysTomorrowAndOtherLimitsAMoment() {
        let localizer = Localizer()
        let originalLanguage = localizer.language
        defer { localizer.language = originalLanguage }
        localizer.language = .en
        let tomorrow = "Today’s tracking allowance is used up. Try again tomorrow."
        XCTAssertEqual(localizer.errorMessage(DeliveryAPIError.allowanceUsed), tomorrow)
        XCTAssertEqual(localizer.errorMessage(DeliveryAPIError.service("Today’s tracking allowance is used up. Try again tomorrow.")), tomorrow)
        XCTAssertEqual(localizer.errorMessage(DeliveryAPIError.rateLimited(30)), "Please wait a moment before trying again.")
        XCTAssertTrue(DeliveryAPIClient.allowanceUsed(ErrorResponse(error: "private diagnostics", scope: .daily)))
        XCTAssertTrue(DeliveryAPIClient.allowanceUsed(ErrorResponse(error: "Today’s device allowance is used up. Try again tomorrow.")))
        XCTAssertFalse(DeliveryAPIClient.allowanceUsed(ErrorResponse(error: "Too many requests")))
        localizer.language = .fr
        XCTAssertEqual(localizer.errorMessage(DeliveryAPIError.allowanceUsed), "La limite de suivi du jour est atteinte. Réessaie demain.")
    }

    /// As userMessages.test.tsx: a full account is told so where it adds a parcel, and otherwise where it restores one.
    func testFullAccountIsToldSoAndARestoreIsNotToldToAdd() {
        let localizer = Localizer()
        let originalLanguage = localizer.language
        defer { localizer.language = originalLanguage }
        localizer.language = .en
        let full = DeliveryAPIError.service("Your delivery box has reached its parcel limit")
        let add = "Your list is full. Archive or delete a few parcels, then add this one."
        XCTAssertEqual(localizer.errorMessage(full), add)
        XCTAssertEqual(localizer.errorMessage(full, fallback: "order.failed"), add)
        for restore in ["detail.restoreFailed", "order.restoreFailed"] {
            XCTAssertEqual(localizer.errorMessage(full, fallback: restore), "Your list is full. Archive or delete a few parcels, then try again.")
        }
        XCTAssertEqual(localizer.errorMessage(DeliveryAPIError.service("private SQL details"), fallback: "detail.restoreFailed"),
                       "Couldn’t restore this parcel. Try again.")
    }

    func testPolishPluralForms() {
        let localizer = Localizer()
        localizer.language = .pl
        for count in [0, 1, 2, 4, 5, 12, 14, 21, 22, 25, 101, 102, 112] {
            let few = [2, 4, 22, 102].contains(count)
            let stamp = count == 1 ? "znaczek" : few ? "znaczki" : "znaczków"
            let parcel = count == 1 ? "przesyłka" : few ? "przesyłki" : "przesyłek"
            XCTAssertEqual(localizer.text("friends.stampCount", ["count": count]), "\(count) \(stamp)")
            XCTAssertEqual(localizer.text(count == 1 ? "passport.parcels.one" : "passport.parcels.many", ["count": count]), "\(count) \(parcel)")
        }
        XCTAssertEqual(localizer.text("time.daysAgo", ["count": 1]), "1 dzień temu")
    }

    /// Polish, Russian and Ukrainian whole counts take CLDR's forms; Russian's and Ukrainian's `one` also counts 21, 31 and 101.
    func testCountFormsInPolishRussianAndUkrainian() {
        let russian: [Double: String] = [1: "one", 2: "few", 4: "few", 5: "many", 11: "many", 12: "many", 21: "one", 22: "few",
                                         0: "many", 101: "one", 111: "many", 1.5: "other"]
        for language in [AppLanguage.ru, .uk] {
            for (count, form) in russian {
                XCTAssertEqual(Localizer.countForm(count, in: language), form, "\(language.rawValue) \(count)")
            }
        }
        let polish: [Double: String] = [1: "one", 2: "few", 5: "many", 12: "many", 21: "many", 22: "few", 0: "many", 1.5: "other"]
        for (count, form) in polish {
            XCTAssertEqual(Localizer.countForm(count, in: .pl), form, "pl \(count)")
        }
        for language in AppLanguage.allCases where ![.pl, .ru, .uk].contains(language) {
            XCTAssertEqual(Localizer.countForm(1, in: language), "one", language.rawValue)
            for count in [0, 2, 5, 21, 22, 1.5] {
                XCTAssertEqual(Localizer.countForm(count, in: language), "other", "\(language.rawValue) \(count)")
            }
        }
    }

    /// A Russian count reads the copy's form for it, whatever words the copy has.
    func testRussianCountsReadTheirForms() throws {
        let russian = try XCTUnwrap(try localizationDictionaries()["ru"])
        let localizer = Localizer()
        let originalLanguage = localizer.language
        defer { localizer.language = originalLanguage }
        localizer.language = .ru
        for (count, key) in [(1, "friends.stampCount.one"), (21, "friends.stampCount.one"), (22, "friends.stampCount.few"),
                             (5, "friends.stampCount"), (11, "friends.stampCount"), (111, "friends.stampCount")] {
            let expected = try XCTUnwrap(russian[key]).replacingOccurrences(of: "{{count}}", with: "\(count)")
            XCTAssertEqual(localizer.text("friends.stampCount", ["count": count]), expected, "\(count)")
        }
    }

    /// Device languages read as the web reads them, and a language Peek doesn't speak is none of its own.
    func testDeviceLanguagesReadAsPeeksLanguages() {
        let tags: [String: AppLanguage?] = [
            "pt-BR": .ptBR, "pt-PT": .pt, "pt": .pt, "ru-RU": .ru, "en-US": .en,
            "zh-Hans-CN": .zh, "zh-Hans": .zh, "zh-CN": .zh, "zh": .zh,
            "zh-Hant-TW": nil, "zh-TW": nil, "zh-HK": nil, "nl-NL": nil,
        ]
        for (tag, language) in tags {
            XCTAssertEqual(AppLanguage(tag: tag), language, tag)
        }
    }

    /// Every language is one the API names, with the locale its dates and numbers take.
    func testEveryLanguageIsOneTheServiceNames() {
        for language in AppLanguage.allCases {
            XCTAssertEqual(NativePushLocale(language).rawValue, language.rawValue)
        }
        XCTAssertEqual(AppLanguage.pt.locale.identifier, "pt-PT")
        XCTAssertEqual(AppLanguage.ptBR.locale.identifier, "pt-BR")
        XCTAssertEqual(AppLanguage.zh.locale.identifier, "zh-Hans")
        XCTAssertEqual(AppLanguage.ru.locale.identifier, "ru")
    }

    func testNewLanguageNamesAndCopy() {
        let localizer = Localizer()
        for (language, name, title) in [(AppLanguage.es, "Español", "Entregas"), (.pt, "Português", "Entregas"), (.pl, "Polski", "Dostawy")] {
            localizer.language = language
            XCTAssertEqual(language.nativeName, name)
            XCTAssertEqual(localizer.text("native.deliveries"), title)
        }
        for (language, name) in [(AppLanguage.ptBR, "Português (Brasil)"), (.ru, "Русский"), (.zh, "简体中文")] {
            XCTAssertEqual(language.nativeName, name)
        }
    }

    func testReadableCalendarDatesInEveryLanguage() throws {
        let localizer = Localizer()
        let date = try XCTUnwrap(DateParser.deliveryDate("2026-09-12"))
        let cases: [(AppLanguage, String)] = [
            (.en, "Sat 12 Sep"), (.de, "Sa 12. Sept"),
            (.fr, "sam 12 sept"), (.it, "sab 12 set"),
            (.es, "sáb 12 sept"), (.pt, "sábado 12 set"),
            (.ptBR, "sáb 12 set"), (.pl, "sob 12 wrz"),
            (.zh, "9月12日周六"), (.ru, "сб 12 сент"), (.uk, "сб 12 вер"),
        ]
        for (language, expected) in cases {
            localizer.language = language
            XCTAssertEqual(localizer.shortDate(date, now: date), expected)
            XCTAssertEqual(localizer.expectedDelivery("2026-09-12", now: date.addingTimeInterval(-3 * 86400)), expected)
        }
    }

    // As src/lib/format.test.ts: a short date gets its year only in another year and more than 31 days from today.
    func testAShortDateNamesItsYearOnlyInAnotherYearAndMoreThanAMonthAway() throws {
        let localizer = Localizer(systemUses24HourTime: { true })
        let originalLanguage = localizer.language
        defer { localizer.language = originalLanguage }
        localizer.language = .en
        func at(_ year: Int, _ month: Int, _ day: Int, hour: Int = 12) throws -> Date {
            try XCTUnwrap(Localizer.dateCalendar.date(from: DateComponents(year: year, month: month, day: day, hour: hour)))
        }
        // Across New Year, both ways, a date a few days off stays short.
        XCTAssertEqual(localizer.shortDate(try at(2025, 12, 28), now: try at(2026, 1, 3)), "Sun 28 Dec")
        XCTAssertEqual(localizer.shortDate(try at(2027, 1, 2), now: try at(2026, 12, 28)), "Sat 2 Jan")
        XCTAssertEqual(localizer.expectedDelivery("2027-01-02", now: try at(2026, 12, 28)), "Sat 2 Jan")
        // 31 calendar days away stays short, 32 names the year, past or future, whatever the hours.
        XCTAssertEqual(localizer.shortDate(try at(2025, 12, 1, hour: 1), now: try at(2026, 1, 1, hour: 23)), "Mon 1 Dec")
        XCTAssertEqual(localizer.shortDate(try at(2025, 11, 30, hour: 23), now: try at(2026, 1, 1, hour: 1)), "Sun 30 Nov 2025")
        XCTAssertEqual(localizer.shortDate(try at(2027, 1, 31), now: try at(2026, 12, 31)), "Sun 31 Jan")
        XCTAssertEqual(localizer.shortDate(try at(2027, 2, 1), now: try at(2026, 12, 31)), "Mon 1 Feb 2027")
        XCTAssertFalse(Localizer.showsYear(try at(2025, 12, 1), now: try at(2026, 1, 1)))
        XCTAssertTrue(Localizer.showsYear(try at(2025, 11, 30), now: try at(2026, 1, 1)))
        // Far off in another year it has its year, before or after; far off in the same year it has none.
        XCTAssertEqual(localizer.shortDate(try at(2025, 11, 15), now: try at(2026, 11, 25)), "Sat 15 Nov 2025")
        XCTAssertEqual(localizer.shortDate(try at(2027, 3, 1), now: try at(2026, 11, 25)), "Mon 1 Mar 2027")
        XCTAssertEqual(localizer.shortDate(try at(2026, 1, 2), now: try at(2026, 12, 30)), "Fri 2 Jan")
        XCTAssertEqual(localizer.expectedDelivery("2027-03-01", now: try at(2026, 11, 25)), "Mon 1 Mar 2027")
        XCTAssertEqual(localizer.dateTime(DateParser.isoString(try at(2025, 11, 15, hour: 9)), now: try at(2026, 11, 25)),
                       "Sat 15 Nov 2025, 09:00")
        // German keeps its period after the day, then the year; Chinese writes the year first.
        localizer.language = .de
        XCTAssertEqual(localizer.shortDate(try at(2024, 11, 28), now: try at(2026, 11, 25)), "Do 28. Nov 2024")
        XCTAssertEqual(localizer.shortDate(try at(2026, 11, 28), now: try at(2026, 11, 25)), "Sa 28. Nov")
        localizer.language = .zh
        XCTAssertEqual(localizer.shortDate(try at(2024, 11, 28), now: try at(2026, 11, 25)), "2024年11月28日周四")
        XCTAssertEqual(localizer.shortDate(try at(2026, 11, 28), now: try at(2026, 11, 25)), "11月28日周六")
        XCTAssertEqual(localizer.shortDate(try at(2025, 12, 28), now: try at(2026, 1, 3)), "12月28日周日")
    }

    // As src/lib/format.test.ts: a short date leaves out the weekday when asked, as a carrier's plan names its day, and keeps
    // the year's rule.
    func testAShortDateLeavesOutTheWeekdayWhenAsked() throws {
        let localizer = Localizer()
        let originalLanguage = localizer.language
        defer { localizer.language = originalLanguage }
        let date = try XCTUnwrap(DateParser.deliveryDate("2026-09-12"))
        let nextYear = try XCTUnwrap(DateParser.deliveryDate("2027-09-12"))
        let cases: [(AppLanguage, String, String)] = [
            (.en, "12 Sep", "12 Sep 2026"), (.de, "12. Sept", "12. Sept 2026"), (.fr, "12 sept", "12 sept 2026"),
            (.zh, "9月12日", "2026年9月12日"),
        ]
        for (language, short, withYear) in cases {
            localizer.language = language
            XCTAssertEqual(localizer.shortDate(date, now: date, weekday: false), short, "\(language)")
            XCTAssertEqual(localizer.shortDate(date, now: nextYear, weekday: false), withYear, "\(language)")
        }
    }

    // As src/lib/format.test.ts: a Mac's tooltip gives a short date in full, with its time when it has one.
    func testAFullDateNamesItsWeekdayMonthAndYearInTheAppLanguage() throws {
        let localizer = Localizer(systemUses24HourTime: { true })
        let originalLanguage = localizer.language
        defer { localizer.language = originalLanguage }
        let date = try XCTUnwrap(Localizer.dateCalendar.date(from: DateComponents(year: 2024, month: 11, day: 28, hour: 14, minute: 32)))
        let cases: [(AppLanguage, String, String)] = [
            (.en, "Thursday, November 28, 2024", "Thursday, November 28, 2024, 14:32"),
            (.de, "Donnerstag, 28. November 2024", "Donnerstag, 28. November 2024, 14:32"),
            (.fr, "jeudi 28 novembre 2024", "jeudi 28 novembre 2024, 14:32"),
            (.zh, "2024年11月28日 星期四", "2024年11月28日 星期四 14:32"),
        ]
        for (language, day, moment) in cases {
            localizer.language = language
            XCTAssertEqual(localizer.fullDate(date), day)
            XCTAssertEqual(localizer.fullDate(date, time: true), moment)
        }
        // On a 12-hour clock.
        let suite = "full-date-tests-\(UUID().uuidString)"
        let defaults = try XCTUnwrap(UserDefaults(suiteName: suite))
        defer { defaults.removePersistentDomain(forName: suite) }
        let twelveHour = Localizer(defaults: defaults, systemUses24HourTime: { false })
        twelveHour.language = .en
        let moment = twelveHour.fullDate(date, time: true)
        XCTAssertNotNil(moment.range(of: #"^Thursday, November 28, 2024, 2:32\sPM$"#, options: .regularExpression), moment)
    }

    func testTheHistoryNamesTheZoneItsTimesAreInByItsNameForTheWholeYear() throws {
        let localizer = Localizer()
        let originalLanguage = localizer.language
        defer { localizer.language = originalLanguage }
        let paris = try XCTUnwrap(TimeZone(identifier: "Europe/Paris"))
        localizer.language = .en
        XCTAssertEqual(localizer.timeZoneName(paris), "Central European Time")
        XCTAssertEqual(localizer.text("timeline.timeZone", ["zone": localizer.timeZoneName(paris)]),
                       "Times are in your time zone: Central European Time.")
        localizer.language = .de
        XCTAssertEqual(localizer.timeZoneName(paris), "Mitteleuropäische Zeit")
        for language in AppLanguage.allCases {
            localizer.language = language
            let zone = localizer.timeZoneName(paris)
            let line = localizer.text("timeline.timeZone", ["zone": zone])
            XCTAssertFalse(zone.isEmpty, "\(language)")
            XCTAssertTrue(line.contains(zone), "\(language)")
            XCTAssertFalse(line.contains("{{"), "\(language)")
        }
        // A scan the carrier dated by its day alone shows no time to name a zone for.
        let timed = TrackingEvent(id: UUID(), packageID: UUID(), stage: .inTransit, description: "Update", location: nil,
                                  occurredAt: "2026-09-12T08:42:00Z")
        XCTAssertTrue(timed.showsTime)
        var dayAlone = timed
        dayAlone.day = "2026-09-12"
        XCTAssertFalse(dayAlone.showsTime)
        XCTAssertTrue(PlannedTrackingEvent(description: "Delivered", stage: .delivered, occurredAt: "2026-09-12T15:00:00Z").showsTime)
        XCTAssertFalse(PlannedTrackingEvent(description: "Delivered", stage: .delivered, occurredAt: "2026-09-11T22:00:00Z",
                                            day: "2026-09-12").showsTime)
    }

    func testSingularCountsInEveryLanguage() {
        let localizer = Localizer()
        let cases: [(AppLanguage, String, String, String)] = [
            (.en, "stamp", "stamps", "Cancel 1 previous link"),
            (.fr, "timbre", "timbres", "Annuler 1 lien précédent"),
            (.de, "Briefmarke", "Briefmarken", "1 früheren Link deaktivieren"),
            (.it, "francobollo", "francobolli", "Annulla 1 link precedente"),
        ]
        for (language, singular, plural, link) in cases {
            localizer.language = language
            XCTAssertEqual(localizer.text("friends.stampCount", ["count": 1]), "1 \(singular)")
            for count in [0, 2, 10] {
                XCTAssertEqual(localizer.text("friends.stampCount", ["count": count]), "\(count) \(plural)")
            }
            XCTAssertEqual(localizer.text("friends.cancelPrevious", ["count": 1]), link)
            XCTAssertEqual(localizer.text("friends.day", ["count": 1]), localizer.text("friends.day"))
        }
    }

    func testRelativeDeliveryDatesInEveryLanguage() throws {
        let localizer = Localizer(systemUses24HourTime: { true })
        let now = try XCTUnwrap(DateParser.deliveryDate("2026-09-09"))
        let cases: [(AppLanguage, [String])] = [
            (.en, ["yesterday", "today", "tomorrow"]),
            (.de, ["gestern", "heute", "morgen"]),
            (.fr, ["hier", "aujourd’hui", "demain"]),
            (.it, ["ieri", "oggi", "domani"]),
            (.es, ["ayer", "hoy", "mañana"]),
            (.pt, ["ontem", "hoje", "amanhã"]),
            (.pl, ["wczoraj", "dziś", "jutro"]),
        ]
        for (language, labels) in cases {
            localizer.language = language
            for (index, value) in ["2026-09-08", "2026-09-09", "2026-09-10"].enumerated() {
                let day = try XCTUnwrap(DateParser.deliveryDate(value))
                let timestamp = try XCTUnwrap(Calendar.current.date(bySettingHour: 14, minute: 5, second: 0, of: day))
                XCTAssertEqual(localizer.expectedDelivery(value, now: now), labels[index])
                XCTAssertEqual(localizer.expectedDelivery("\(value) 14:00-16:00", now: now), "\(labels[index]), 14:00–16:00")
                XCTAssertEqual(localizer.expectedDelivery(DateParser.isoString(timestamp), now: now), "\(labels[index]), 14:05")
            }
            XCTAssertEqual(localizer.expectedDelivery("Awaiting estimate", now: now), "Awaiting estimate")
        }
    }

    func testRelativeDeliveryDatesUseCalendarDaysAtBoundaries() throws {
        let localizer = Localizer()
        localizer.language = .en
        let cases = [
            ("2026-01-01", "2025-12-31", "yesterday"),
            ("2026-12-31", "2027-01-01", "tomorrow"),
            ("2026-03-30", "2026-03-29", "yesterday"),
            ("2026-10-25", "2026-10-26", "tomorrow"),
        ]
        for (today, value, expected) in cases {
            let now = try XCTUnwrap(DateParser.deliveryDate(today))
            XCTAssertEqual(localizer.expectedDelivery(value, now: now), expected)
        }
        let day = try XCTUnwrap(DateParser.deliveryDate("2026-09-09"))
        let late = try XCTUnwrap(Calendar.current.date(bySettingHour: 23, minute: 55, second: 0, of: day))
        XCTAssertEqual(localizer.deliveryDate(day, now: late), "today")
        XCTAssertEqual(localizer.expectedDelivery("2026-09-11", now: late), "Fri 11 Sep")
    }

    func testTrackingPlacesTakeOnlyExplicitCountries() {
        let places: [String: TrackingLocation.Place] = [
            "Zürich, Schweiz": .init(country: "CH", name: "Zürich"), "Bâle (Suisse)": .init(country: "CH", name: "Bâle"),
            "Milano, Italia": .init(country: "IT", name: "Milano"), "Paris; France": .init(country: "FR", name: "Paris"),
            "London, UK": .init(country: "GB", name: "London"), "ZUERICH, CH": .init(country: "CH", name: "ZUERICH"),
            "Zürich (Mülligen), CH": .init(country: "CH", name: "Zürich (Mülligen)"),
            "Hebron, KY, US, US": .init(country: "US", name: "Hebron, KY"),
            "Switzerland Haerkingen": .init(country: "CH", name: "Haerkingen"),
            "United Kingdom Coventry": .init(country: "GB", name: "Coventry"),
            "Shenzhen-Futian, China": .init(country: "CN", name: "Shenzhen-Futian"), "Canton, Chine": .init(country: "CN", name: "Canton"),
            "France": .init(country: "FR", name: ""), "DE": .init(country: "DE", name: ""), "CH ": .init(country: "CH", name: ""),
            "THE NETHERLANDS": .init(country: "NL", name: ""), "Czech Republic": .init(country: "CZ", name: ""),
            "Hong Kong": .init(country: "HK", name: ""),
            // A code before a dot, as CNE names its facilities.
            "CN.CNE East China Sort Facility": .init(country: "CN", name: "CNE East China Sort Facility"),
            "CN.Shenzhen": .init(country: "CN", name: "Shenzhen"),
            // The country after the last dash, as DHL Express ends its locations.
            "BENIN CITY - NIGERIA": .init(country: "NG", name: "BENIN CITY"),
            "AMSTERDAM - NETHERLANDS, THE": .init(country: "NL", name: "AMSTERDAM"),
            "HONG KONG - HONG KONG SAR, CHINA": .init(country: "HK", name: "HONG KONG"),
            "STERLING - Virginia - USA": .init(country: "US", name: "STERLING - Virginia"),
            "ATLANTA - GEORGIA - USA": .init(country: "US", name: "ATLANTA - GEORGIA"),
            "SCARBOROUGH - ON - CANADA": .init(country: "CA", name: "SCARBOROUGH - ON"),
            "EXAMPLE CITY - KOREA, REPUBLIC OF (SOUTH K.)": .init(country: "KR", name: "EXAMPLE CITY"),
            "EXAMPLE CITY - THE PEOPLE'S REPUBLIC OF CHINA": .init(country: "CN", name: "EXAMPLE CITY"),
            "EXAMPLE CITY - IRELAND, REPUBLIC OF": .init(country: "IE", name: "EXAMPLE CITY"),
        ]
        for (location, place) in places {
            XCTAssertEqual(TrackingLocation.place(location), place, location)
        }
        // Georgia after a dash is the state; ST. and PT. are Saint and Port.
        for location in ["", "Warehouse", "Paris", "Buchs AG", "Basel, BS", "Wilmington, DE", "France distribution center",
                         "Zürich Briefzentrum", "Mexico City", "Andorra la Vella", "ST.LOUIS", "PT.ELIZABETH", "CA.Toronto",
                         "TBILISI - GEORGIA", "CURITIBA - PR", "Shenzhen - Futian"] {
            XCTAssertEqual(TrackingLocation.place(location), .init(country: nil, name: location), location)
        }
        // Display only: Passport evidence stays a final field that names a region.
        XCTAssertNil(TrackingLocation.countryCode(in: "SCARBOROUGH - ON - CANADA"))
        // A code that is also a state or canton names the country the scan was placed in, and only that one.
        XCTAssertEqual(TrackingLocation.place("Haiger, DE", placedIn: "DE"), .init(country: "DE", name: "Haiger"))
        XCTAssertEqual(TrackingLocation.place("Haiger (DE)", placedIn: "DE"), .init(country: "DE", name: "Haiger"))
        XCTAssertEqual(TrackingLocation.place("Wilmington, DE", placedIn: "US"), .init(country: nil, name: "Wilmington, DE"))
        XCTAssertEqual(TrackingLocation.place("Hannover, DE", placedIn: nil), .init(country: nil, name: "Hannover, DE"))
        XCTAssertEqual(TrackingLocation.place("Austin, TX", placedIn: "US"), .init(country: nil, name: "Austin, TX"))
        XCTAssertEqual(TrackingLocation.place("Los Angeles, CA", placedIn: "US"), .init(country: nil, name: "Los Angeles, CA"))
        XCTAssertEqual(TrackingLocation.place("Toronto, CA", placedIn: "CA"), .init(country: "CA", name: "Toronto"))
        // A place written in a script other than Latin and the reader's own is named by the town it was placed in, as on
        // the web.
        let shenzhen = EventPlace(latitude: 22.55, longitude: 114.07, precision: .city, country: "CN", name: "Shenzhen")
        XCTAssertEqual(TrackingLocation.place("深圳市", placed: shenzhen, language: .de), .init(country: "CN", name: "Shenzhen"))
        XCTAssertEqual(TrackingLocation.place("上海市, CN", placed: EventPlace(latitude: 31.22, longitude: 121.46, precision: .city, country: "CN", name: "Shanghai"),
                                              language: .en), .init(country: "CN", name: "Shanghai"))
        XCTAssertEqual(TrackingLocation.place("中国 广东省", placed: EventPlace(latitude: 32.5, longitude: 106.34, precision: .country, country: "CN", name: "China"),
                                              language: .en), .init(country: "CN", name: ""))
        XCTAssertEqual(TrackingLocation.place("台北", placed: nil, language: .en), .init(country: nil, name: "台北"))
        XCTAssertEqual(TrackingLocation.place("深圳市", placed: shenzhen, language: .zh), .init(country: nil, name: "深圳市"))
        XCTAssertEqual(TrackingLocation.place("서울", placed: EventPlace(latitude: 37.57, longitude: 126.98, precision: .city, country: "KR", name: "Seoul"),
                                              language: .zh), .init(country: "KR", name: "Seoul"))
        let moscow = EventPlace(latitude: 55.75, longitude: 37.62, precision: .city, country: "RU", name: "Moscow")
        XCTAssertEqual(TrackingLocation.place("Москва", placed: moscow, language: .en), .init(country: "RU", name: "Moscow"))
        XCTAssertEqual(TrackingLocation.place("Москва", placed: moscow, language: .ru), .init(country: nil, name: "Москва"))
        XCTAssertEqual(TrackingLocation.place("深圳市", placed: shenzhen, language: .ru), .init(country: "CN", name: "Shenzhen"))
        XCTAssertEqual(TrackingLocation.place("กรุงเทพมหานคร", placed: EventPlace(latitude: 13.75, longitude: 100.5, precision: .city, country: "TH", name: "Bangkok"),
                                              language: .fr), .init(country: "TH", name: "Bangkok"))
        XCTAssertFalse(TrackingLocation.romanises("Hà Nội, VN", language: .en))
        XCTAssertTrue(TrackingLocation.romanises("とうきょう", language: .zh))
        // CTT's site code ahead of the place: the town it was placed in.
        XCTAssertEqual(TrackingLocation.place("1234567 - (CDP) 3045 - Coimbra 3045", placed: EventPlace(latitude: 40.21, longitude: -8.43, precision: .city, country: "PT", name: "Coimbra"),
                                              language: .en), .init(country: "PT", name: "Coimbra"))
        XCTAssertFalse(TrackingLocation.romanises("3045 Coimbra, PT", language: .en))
        XCTAssertEqual(TrackingLocation.place("Haiger, DE", placed: EventPlace(latitude: 50.74, longitude: 8.2, precision: .city, country: "DE", name: "Haiger"),
                                              language: .en), .init(country: "DE", name: "Haiger"))
        XCTAssertEqual(TrackingLocation.flag("CH"), "🇨🇭")
        // Passport evidence stays a final field that names a region.
        XCTAssertEqual(TrackingLocation.countryCode(in: "Zürich, CH"), "CH")
        XCTAssertNil(TrackingLocation.countryCode(in: "Switzerland Haerkingen"))
        XCTAssertNil(TrackingLocation.countryCode(in: "Czech Republic"))
        XCTAssertEqual(TrackingLocation.countryCode(in: "Haiger, DE", placedIn: "DE"), "DE")
        XCTAssertNil(TrackingLocation.countryCode(in: "Wilmington, DE", placedIn: "US"))
        XCTAssertNil(TrackingLocation.countryCode(in: "Basel", placedIn: "CH"))
        // Apple's own name for CN is "China mainland"; carriers, the web and Friends say "China".
        XCTAssertEqual(TrackingLocation.countryCode(in: "Shenzhen, China"), "CN")
        XCTAssertEqual(TrackingLocation.countryName("CN", language: .en), "China")
        XCTAssertEqual(TrackingLocation.countryName("CN", language: .fr), "Chine")
        XCTAssertEqual(TrackingLocation.countryName("CN", language: .ru), "Китай")
        XCTAssertEqual(TrackingLocation.countryName("CN", language: .zh), "中国")
        XCTAssertEqual(TrackingLocation.place("深圳, 中国"), .init(country: "CN", name: "深圳"))
        XCTAssertEqual(TrackingLocation.place("Москва, Россия"), .init(country: "RU", name: "Москва"))
        XCTAssertEqual(TrackingLocation.countryName("CH", language: .de), "Schweiz")
    }

    /// A location the server read is shown and stamped as it read the words, against the scan's place and the parcel's
    /// countries: an Italian province in brackets is not Bolivia. A script the reader may not read is still named by its
    /// town, and a row the server did not read is read here.
    func testTrackingLocationTakesTheServersReading() {
        let bologna = WrittenPlace(country: "IT", name: "BENTIVOGLIO (BO)", passportCountry: "IT")
        XCTAssertEqual(TrackingLocation.place("BENTIVOGLIO (BO)", placed: nil, written: bologna, language: .en), .init(country: "IT", name: "BENTIVOGLIO (BO)"))
        XCTAssertEqual(TrackingLocation.place("Example Depot", placed: nil, written: WrittenPlace(name: "Example Depot"), language: .en),
                       .init(country: nil, name: "Example Depot"))
        let shenzhen = EventPlace(latitude: 22.55, longitude: 114.07, precision: .city, country: "CN", name: "Shenzhen")
        XCTAssertEqual(TrackingLocation.place("深圳市", placed: shenzhen, written: WrittenPlace(name: "深圳市"), language: .en), .init(country: "CN", name: "Shenzhen"))
        XCTAssertEqual(TrackingLocation.countryCode(in: "BENTIVOGLIO (BO)", placedIn: "IT", written: bologna), "IT")
        XCTAssertNil(TrackingLocation.countryCode(in: "Haiger, DE", placedIn: "DE", written: WrittenPlace(name: "Haiger, DE")))
        XCTAssertEqual(TrackingLocation.countryCode(in: "Haiger, DE", placedIn: "DE", written: nil), "DE")
        var scan = TrackingEvent(id: UUID(), packageID: UUID(), stage: .accepted, description: "", location: "BENTIVOGLIO (BO)", occurredAt: "2026-08-04T10:00:00Z")
        scan.place = EventPlace(latitude: 44.63, longitude: 11.42, precision: .city, country: "IT", name: "Bentivoglio")
        scan.writtenPlace = bologna
        XCTAssertEqual(PassportStatistics.passportCountry(scan), "IT")
        // Words the server found no country in count where the scan was placed.
        scan.writtenPlace = WrittenPlace(name: "BENTIVOGLIO (BO)")
        XCTAssertEqual(PassportStatistics.passportCountry(scan), "IT")
    }

    private func localizationDictionaries() throws -> [String: [String: String]] {
        let url = try XCTUnwrap(Bundle.main.url(forResource: "Localization", withExtension: "json"))
        return try JSONDecoder().decode([String: [String: String]].self, from: Data(contentsOf: url))
    }

    private func variables(in value: String) -> Set<String> {
        let expression = try! NSRegularExpression(pattern: "\\{\\{([A-Za-z0-9_.-]+)\\}\\}")
        let range = NSRange(value.startIndex..., in: value)
        return Set(expression.matches(in: value, range: range).compactMap { match in
            guard let range = Range(match.range(at: 1), in: value) else { return nil }
            return String(value[range])
        })
    }
}
