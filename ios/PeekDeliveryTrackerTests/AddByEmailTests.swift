import XCTest
@testable import PeekDeliveryTracker

final class AddByEmailFilterTests: XCTestCase {
    private var filter: EmailFilter { EmailFilter.bundled }

    func testTheLanguagesComeInTheFilesOrder() {
        XCTAssertEqual(filter.languages, ["en", "de", "fr", "it", "es", "pt", "nl", "pl", "ru", "zh", "uk"])
        XCTAssertEqual(Set(filter.languages), Set(filter.words.keys))
        XCTAssertEqual(Set(filter.mainWords.keys), Set(filter.words.keys))
    }

    func testTheOrderIsReadOffTheDocumentWhateverItsSpacing() {
        let data = Data(#"{"other":{"x":1},"words":{"zh":["包裹"],"b\"q":[],"en":["a: b"],"de":[{"k":"v"}]},"mainWords":{"en":[]}}"#.utf8)
        XCTAssertEqual(EmailFilter.keys(ofObject: "words", in: data), ["zh", "b\\\"q", "en", "de"])
        XCTAssertEqual(EmailFilter.keys(ofObject: "mainWords", in: data), ["en"])
    }

    // The web's expectations, from src/lib/emailFilter.test.ts.

    func testSearchesTheSubjectForOneLanguagesWordsQuotingThoseOfSeveralWords() {
        XCTAssertEqual(filter.gmailFilter(["fr"]), #"subject:(expédié OR expédiée OR expédition OR colis OR livraison OR suivi OR acheminement OR distribution OR "en route" OR "en chemin" OR "en transit" OR commande)"#)
    }

    func testLeavesOutTheWordsOnlyADeliveryConfirmationWrites() {
        let every = filter.gmailFilter(filter.languages).lowercased()
        let words = every.components(separatedBy: CharacterSet(charactersIn: " ():\"")).filter { !$0.isEmpty }
        for word in ["delivered", "livré", "livrée", "zugestellt", "geliefert", "consegnato", "entregado", "entregue", "bezorgd", "doręczona", "доставлен", "签收"] {
            XCTAssertFalse(words.contains(word), word)
        }
    }

    func testJoinsTheChosenLanguagesInTheOrderOfferedNamingASharedWordOnce() throws {
        let search = filter.gmailFilter(["pt", "es"])
        XCTAssertTrue(search.hasPrefix("subject:(") && search.hasSuffix(")"))
        let terms = String(search.dropFirst("subject:(".count).dropLast()).components(separatedBy: " OR ")
        XCTAssertEqual(terms.filter { $0 == "enviado" }.count, 1)
        XCTAssertEqual(terms.filter { $0 == "entrega" }.count, 1)
        let paquete = try XCTUnwrap(search.range(of: "paquete")), encomenda = try XCTUnwrap(search.range(of: "encomenda"))
        XCTAssertLessThan(paquete.lowerBound, encomenda.lowerBound)
        XCTAssertEqual(filter.gmailFilter(["es", "pt"]), search)
    }

    func testIsEmptyWithNoLanguage() {
        XCTAssertEqual(filter.gmailFilter([]), "")
    }

    func testStartsWithTheLanguagePeekShowsTheDevicesAndEnglish() {
        XCTAssertEqual(filter.languages(for: ["fr-CH", "de-CH", "de"]), ["en", "de", "fr"])
        XCTAssertEqual(filter.languages(for: ["pt-BR"]), ["en", "pt"])
        XCTAssertEqual(filter.languages(for: ["sv-SE", ""]), ["en"])
        // The app's own language tags, and the device's.
        XCTAssertEqual(filter.languages(for: [AppLanguage.ptBR.rawValue, "zh-Hans-CN"]), ["en", "pt", "zh"])
    }

    func testHoldsOnlyWordsGmailTakesAsWritten() throws {
        let shape = try NSRegularExpression(pattern: #"^[\p{L}\p{M}]+(?: [\p{L}\p{M}]+)*$"#)
        for language in filter.languages {
            let words = try XCTUnwrap(filter.words[language])
            XCTAssertEqual(Set(words.map { $0.lowercased() }).count, words.count, language)
            for word in words {
                XCTAssertNotNil(shape.firstMatch(in: word, range: NSRange(word.startIndex..., in: word)), word)
                XCTAssertFalse(word.components(separatedBy: " ").contains("OR"), word)
            }
        }
    }

    func testStaysWithinWhatGmailsFilterTakesWhenEveryLanguageIsChosen() {
        XCTAssertLessThan(filter.gmailFilter(filter.languages).utf16.count, 1_500)
    }

    func testGivesAOneWordAtATimeRuleEachLanguagesMainWordsEveryFirstWordBeforeAnySecond() throws {
        XCTAssertEqual(filter.subjectWords(["fr"]), ["colis", "livraison", "expédié", "expédition"])
        XCTAssertEqual(Array(filter.subjectWords(["fr", "en"]).prefix(4)), ["shipped", "colis", "shipment", "livraison"])
        // "entrega" is Spanish and Portuguese: named once.
        XCTAssertEqual(filter.subjectWords(["es", "pt"]).filter { $0 == "entrega" }.count, 1)
        XCTAssertEqual(filter.subjectWords([]), [])
        for language in filter.languages {
            let all = try XCTUnwrap(filter.words[language])
            for word in try XCTUnwrap(filter.mainWords[language]) {
                XCTAssertTrue(all.contains(word), word)
                XCTAssertFalse(word.contains(" "), word)
            }
        }
    }

    func testReadsTheMailServiceOffAnAddressAndStartsAnyOtherOnGmail() {
        XCTAssertEqual(MailService.of("someone@gmail.com"), .gmail)
        XCTAssertEqual(MailService.of("someone@googlemail.com"), .gmail)
        XCTAssertEqual(MailService.of("Someone@Hotmail.FR"), .outlook)
        XCTAssertEqual(MailService.of("someone@live.co.uk"), .outlook)
        XCTAssertEqual(MailService.of("someone@icloud.com"), .icloud)
        XCTAssertEqual(MailService.of("someone@me.com"), .icloud)
        XCTAssertEqual(MailService.of("someone@yahoo.co.uk"), .yahoo)
        XCTAssertEqual(MailService.of("someone@me.example.test"), .gmail)
        XCTAssertEqual(MailService.of("someone@example.test"), .gmail)
        XCTAssertEqual(MailService.of("constructor@constructor.test"), .gmail)
        XCTAssertEqual(MailService.of(nil), .gmail)
    }

    func testAStepMarksTheServicesOwnNamesAndTheOptionsButton() {
        XCTAssertEqual(StepText.pieces("Click **Next**, then the [[options]] button (**Show search options**)."), [
            .plain("Click "), .bold("Next"), .plain(", then the "), .options, .plain(" button ("), .bold("Show search options"), .plain(")."),
        ])
        // As the web's `\*\*[^*]+\*\*`: a mark left open is written as it is.
        XCTAssertEqual(StepText.pieces("a ** b **** c*"), [.plain("a "), .bold(" b "), .plain("** c*")])
        XCTAssertEqual(StepText.pieces("***x** 5 * 3 ****"), [.plain("*"), .bold("x"), .plain(" 5 * 3 ****")])
        XCTAssertEqual(StepText.spoken("[[options]] **Create filter**"), "Create filter")
        XCTAssertEqual(StepText.spoken("Click the [[options]] button (**Show search options**)."), "Click the button (Show search options).")
    }

    @MainActor func testEveryStepReadsInEveryLanguageWithItsMarksClosed() {
        let localizer = Localizer()
        let original = localizer.language
        defer { localizer.language = original }
        let keys = [
            "inbox.gmail.settings", "inbox.gmail.noButton", "inbox.gmail.confirm", "inbox.gmail.search", "inbox.gmail.filter",
            "inbox.outlook.rule", "inbox.outlook.work",
            "inbox.outlook.condition", "inbox.outlook.action", "inbox.icloud.rule", "inbox.icloud.noMail", "inbox.icloud.words",
            "inbox.icloud.code", "inbox.icloud.more", "inbox.other.rule",
        ]
        for language in AppLanguage.allCases {
            localizer.language = language
            for key in keys {
                let text = localizer.text(key, ["options": StepText.optionsMark])
                XCTAssertNotEqual(text, key, "\(language).\(key)")
                XCTAssertFalse(StepText.spoken(text).contains("**"), "\(language).\(key)")
                XCTAssertFalse(text.contains("{{"), "\(language).\(key)")
            }
            XCTAssertTrue(StepText.pieces(localizer.text("inbox.gmail.filter", ["options": StepText.optionsMark])).contains(.options), "\(language)")
        }
    }
}

final class AddByEmailDecodingTests: XCTestCase {
    private func offer(_ json: String) throws -> AddByEmailResponse {
        try AddByEmailOffer.decode(Data(json.utf8))
    }

    func testReadsTheAddressWithEveryResultTheAppKnows() throws {
        let value = try offer("""
        {"inbox":{"address":"test-0123456789@in.example.test","createdAt":"2026-11-01T09:00:00.000Z","usedToday":3,
        "lastMailAt":"2026-11-17T08:00:00.000Z","lastResult":"named","lastAdded":0,
        "recent":[{"at":"2026-11-17T08:00:00.000Z","sender":"Moon Lamps","result":"named","added":0},
        {"at":"2026-11-16T08:00:00.000Z","sender":"Garden Shop","result":"delivered","added":0},
        {"at":"2026-11-15T08:00:00.000Z","sender":"Book Shop","result":"added","added":2},
        {"at":"2026-11-14T08:00:00.000Z","sender":"","result":"confirmation","added":0}],
        "confirmation":{"code":"123456789","link":"https://mail-settings.google.com/mail/vf-test","receivedAt":"2026-11-14T08:00:00.000Z"}},
        "dailyLimit":50}
        """)
        let inbox = try XCTUnwrap(value.inbox)
        XCTAssertEqual(value.dailyLimit, 50)
        XCTAssertEqual(inbox.address, "test-0123456789@in.example.test")
        XCTAssertEqual(inbox.lastResult, .named)
        XCTAssertEqual(inbox.recent.map(\.result), [.named, .delivered, .added, .confirmation])
        XCTAssertEqual(inbox.recent[2].added, 2)
        XCTAssertEqual(inbox.confirmation?.code, "123456789")
        XCTAssertEqual(inbox.confirmation?.link, "https://mail-settings.google.com/mail/vf-test")
        XCTAssertEqual(inbox.confirmation?.mailService, .gmail, "A confirmation that doesn't say whose it is is Gmail's")
    }

    func testReadsTheCodeICloudAsksForWithWhatItsEmailSays() throws {
        func confirmation(_ fields: String) throws -> ForwardingConfirmation {
            let value = try offer("""
            {"inbox":{"address":"test@in.example.test","createdAt":"2026-12-29T09:00:00Z","usedToday":0,"lastMailAt":null,"lastResult":null,
            "lastAdded":null,"recent":[],"confirmation":{\(fields),"link":null,"receivedAt":"2026-12-29T09:05:00Z"}},"dailyLimit":50}
            """)
            return try XCTUnwrap(value.inbox?.confirmation)
        }
        let whole = try confirmation(#""service":"icloud","code":"246810","text":"Your code\n246810""#)
        XCTAssertEqual(whole.mailService, .icloud)
        XCTAssertEqual(whole.code, "246810")
        XCTAssertEqual(whole.text, "Your code\n246810")
        let alone = try confirmation(#""service":"icloud","code":null,"text":"Your code is one two three""#)
        XCTAssertNil(alone.code)
        XCTAssertEqual(alone.text, "Your code is one two three")
        // Another mail service, from a newer server, is read rather than dropped.
        XCTAssertEqual(try confirmation(#""service":"elsewhere","code":"246810""#).mailService, .gmail)
    }

    func testAResultFromANewerServerDropsOutRatherThanFailTheWholePage() throws {
        let value = try offer("""
        {"inbox":{"address":"test@in.example.test","createdAt":"2026-11-01T09:00:00Z","usedToday":0,"lastMailAt":"2026-11-17T08:00:00Z",
        "lastResult":"teleported","lastAdded":null,
        "recent":[{"at":"2026-11-17T08:00:00Z","sender":"New","result":"teleported","added":0},
        {"at":"2026-11-16T08:00:00Z","sender":"Old","result":"known","added":0}],
        "confirmation":{"code":"not a code","link":null,"receivedAt":7},"somethingNew":true},"dailyLimit":50,"alsoNew":[1]}
        """)
        let inbox = try XCTUnwrap(value.inbox)
        XCTAssertNil(inbox.lastResult)
        XCTAssertEqual(inbox.recent.map(\.sender), ["Old"])
        XCTAssertNil(inbox.confirmation, "A confirmation the app can't read isn't offered")
    }

    func testNoAddressYetAndAnswersThatAreNoOffer() throws {
        let none = try offer(#"{"inbox":null,"dailyLimit":50}"#)
        XCTAssertNil(none.inbox)
        XCTAssertEqual(none.dailyLimit, 50)
        for broken in ["", "[]", #"{"inbox":null}"#, #"{"inbox":{"address":"x"},"dailyLimit":50}"#] {
            XCTAssertThrowsError(try offer(broken), broken) { error in
                guard case DeliveryAPIError.invalidResponse = error else { return XCTFail("\(error)") }
            }
        }
    }

    func testNotifiesEachParcelAnEmailAddsUnlessSwitchedOff() throws {
        let address = #"{"address":"test@in.example.test","createdAt":"2026-11-01T09:00:00Z","usedToday":0,"lastMailAt":null,"lastResult":null,"lastAdded":null,"recent":[],"confirmation":null"#
        let unsaid = try XCTUnwrap(offer(#"{"inbox":\#(address)},"dailyLimit":50}"#).inbox)
        XCTAssertNil(unsaid.notify)
        XCTAssertTrue(unsaid.notifies, "A server before the switch says nothing: on")
        let off = try XCTUnwrap(offer(#"{"inbox":\#(address),"notify":false},"dailyLimit":50}"#).inbox)
        XCTAssertEqual(off.notify, false)
        XCTAssertFalse(off.notifies)
        XCTAssertTrue(try XCTUnwrap(offer(#"{"inbox":\#(address),"notify":true},"dailyLimit":50}"#).inbox).notifies)
        XCTAssertTrue(try XCTUnwrap(offer(#"{"inbox":\#(address),"notify":"no"},"dailyLimit":50}"#).inbox).notifies,
                      "A value the app can't read leaves the switch on rather than fail the page")
    }

    func testAddsWhatTheEmailSaysToTheParcelsNoteUnlessSwitchedOff() throws {
        let address = #"{"address":"test@in.example.test","createdAt":"2026-11-01T09:00:00Z","usedToday":0,"lastMailAt":null,"lastResult":null,"lastAdded":null,"recent":[],"confirmation":null"#
        let unsaid = try XCTUnwrap(offer(#"{"inbox":\#(address)},"dailyLimit":50}"#).inbox)
        XCTAssertNil(unsaid.emailNotes)
        XCTAssertTrue(unsaid.addsEmailNotes, "A server before the switch says nothing: on")
        let off = try XCTUnwrap(offer(#"{"inbox":\#(address),"emailNotes":false},"dailyLimit":50}"#).inbox)
        XCTAssertEqual(off.emailNotes, false)
        XCTAssertFalse(off.addsEmailNotes)
        XCTAssertTrue(off.notifies, "Each switch is its own")
        XCTAssertTrue(try XCTUnwrap(offer(#"{"inbox":\#(address),"emailNotes":true},"dailyLimit":50}"#).inbox).addsEmailNotes)
        XCTAssertTrue(try XCTUnwrap(offer(#"{"inbox":\#(address),"emailNotes":"no"},"dailyLimit":50}"#).inbox).addsEmailNotes,
                      "A value the app can't read leaves the switch on rather than fail the page")
    }

    func testListsTheLastFiveEmailsOrTheOneLastEmailOfAnOlderMailbox() {
        let entries = (0..<7).map { AddByEmailEntry(at: "2026-11-1\($0)T08:00:00Z", sender: "Shop \($0)", result: .known, added: 0) }
        var inbox = AddByEmail(address: "test@in.example.test", createdAt: "2026-11-01T09:00:00Z", usedToday: 0, recent: entries)
        XCTAssertEqual(inbox.recentEmails.map(\.sender), ["Shop 0", "Shop 1", "Shop 2", "Shop 3", "Shop 4"])
        inbox.recent = []
        XCTAssertEqual(inbox.recentEmails, [])
        inbox.lastMailAt = "2026-11-17T08:00:00Z"
        inbox.lastResult = .added
        inbox.lastAdded = 1
        XCTAssertEqual(inbox.recentEmails, [AddByEmailEntry(at: "2026-11-17T08:00:00Z", sender: "", result: .added, added: 1)])
    }

    func testSaysTodaysUsageOnceHalfTheAllowanceIsUsed() {
        var inbox = AddByEmail(address: "test@in.example.test", createdAt: "2026-11-01T09:00:00Z", usedToday: 24, recent: [])
        XCTAssertFalse(AddByEmailResponse(inbox: inbox, dailyLimit: 50).showsUsage)
        inbox.usedToday = 25
        XCTAssertTrue(AddByEmailResponse(inbox: inbox, dailyLimit: 50).showsUsage)
        XCTAssertFalse(AddByEmailResponse(inbox: nil, dailyLimit: 0).showsUsage)
    }

    @MainActor func testEveryResultSaysWhatTheEmailDidInEveryLanguage() {
        let localizer = Localizer()
        let original = localizer.language
        defer { localizer.language = original }
        localizer.language = .en
        func entry(_ result: AddByEmailResult, _ added: Int = 0) -> AddByEmailEntry {
            AddByEmailEntry(at: "2026-11-17T08:00:00Z", sender: "Shop", result: result, added: added)
        }
        XCTAssertEqual(entry(.added, 1).resultText(localizer), "1 parcel added")
        XCTAssertEqual(entry(.added, 3).resultText(localizer), "3 parcels added")
        XCTAssertEqual(entry(.named).resultText(localizer), "Already in your deliveries: shop name added")
        XCTAssertEqual(entry(.delivered).resultText(localizer), "Already delivered: not added")
        // A shop that shows its numbers only in the reader's account with it is named where the number is.
        let amazon = AddByEmailEntry(at: "2026-11-17T08:00:00Z", sender: "Amazon.it", result: .none, added: 0, account: "Amazon")
        XCTAssertEqual(amazon.resultText(localizer), "The tracking number shows only in your Amazon account")
        XCTAssertEqual(entry(.none).resultText(localizer), "No tracking number in it")
        XCTAssertFalse(amazon.heldNoNumberUnexplained)
        XCTAssertTrue(entry(.none).heldNoNumberUnexplained)
        XCTAssertFalse(entry(.added, 1).heldNoNumberUnexplained)
        // An email whose shop link named no parcel yet says Peek waits for the shop, and needs no note.
        let waiting = AddByEmailEntry(at: "2026-11-17T08:00:00Z", sender: "H&M", result: .none, added: 0, waiting: true)
        XCTAssertEqual(waiting.resultText(localizer), "Waiting for the shop to ship")
        XCTAssertFalse(waiting.heldNoNumberUnexplained)
        // An email that named only parcels the reader had deleted for good says they were not added again.
        let deleted = AddByEmailEntry(at: "2026-11-17T08:00:00Z", sender: "Example Shop", result: .none, added: 0, deleted: true)
        XCTAssertEqual(deleted.resultText(localizer), "Not added again: you deleted this parcel")
        XCTAssertTrue(deleted.namedOnlyDeletedParcels)
        XCTAssertFalse(deleted.heldNoNumberUnexplained)
        XCTAssertFalse(entry(.none).namedOnlyDeletedParcels)
        // A mail service's notice that it now forwards says so, and any other ignored email that it was not read.
        let forwarding = AddByEmailEntry(at: "2026-11-17T08:00:00Z", sender: "iCloud", result: .ignored, added: 0, forwarding: true)
        XCTAssertEqual(forwarding.resultText(localizer), "Forwarding is set up")
        XCTAssertEqual(entry(.ignored).resultText(localizer), "Not a shipping email: not read")
        XCTAssertFalse(forwarding.heldNoNumberUnexplained)
        for language in AppLanguage.allCases {
            localizer.language = language
            XCTAssertFalse(deleted.resultText(localizer).hasPrefix("inbox."), "\(language)")
        }
        localizer.language = .en
        for language in AppLanguage.allCases {
            localizer.language = language
            let text = amazon.resultText(localizer)
            XCTAssertTrue(text.contains("Amazon"), "\(language)")
            XCTAssertFalse(text.contains("{{"), "\(language)")
        }
        for language in AppLanguage.allCases {
            localizer.language = language
            for result in AddByEmailResult.allCases {
                let text = entry(result, 2).resultText(localizer)
                XCTAssertFalse(text.hasPrefix("inbox."), "\(language).\(result)")
                XCTAssertFalse(text.contains("{{"), "\(language).\(result)")
            }
        }
    }
}

@MainActor
final class AddByEmailModelTests: XCTestCase {
    private let none = AddByEmailResponse(inbox: nil, dailyLimit: 50)
    private let on = AddByEmailResponse(
        inbox: AddByEmail(address: "test@in.example.test", createdAt: "2026-11-01T09:00:00Z", usedToday: 0, recent: []),
        dailyLimit: 50
    )

    private func client(read: @escaping @MainActor () async throws -> AddByEmailResponse?,
                        open: @escaping @MainActor (Bool) async throws -> AddByEmailResponse = { _ in throw DeliveryAPIError.invalidResponse },
                        close: @escaping @MainActor () async throws -> Void = {},
                        notify: @escaping @MainActor (Bool) async throws -> AddByEmailResponse = { _ in throw DeliveryAPIError.invalidResponse },
                        emailNotes: @escaping @MainActor (Bool) async throws -> AddByEmailResponse = { _ in throw DeliveryAPIError.invalidResponse })
        -> AddByEmailModel.Client {
        AddByEmailModel.Client(read: read, open: open, close: close, notify: notify, emailNotes: emailNotes)
    }

    func testTheRowShowsBeforeAnyAnswerAndOnlyA404TakesItAway() async {
        // No account: the demo and a guest have no client, and Settings no row (`ParcelStore.offersAccountPages`).
        let model = AddByEmailModel()
        await model.load()
        XCTAssertNil(model.offer)
        XCTAssertFalse(model.unavailable)

        // An account: the row shows before any answer, and its page waits for one.
        model.configure(client(read: { throw DeliveryAPIError.serviceFailed(502) }))
        XCTAssertFalse(model.unavailable)
        XCTAssertNil(model.offer)

        // A failed read leaves the row.
        await model.load()
        XCTAssertFalse(model.unavailable)
        XCTAssertNil(model.offer)

        // Offered, with or without an address yet.
        model.configure(client(read: { [none] in none }))
        await model.load()
        XCTAssertEqual(model.offer, none)
        XCTAssertFalse(model.unavailable)

        // A moment offline afterwards leaves the row and what its page shows.
        model.configure(client(read: { throw URLError(.notConnectedToInternet) }))
        await model.load()
        XCTAssertEqual(model.offer, none)
        XCTAssertFalse(model.unavailable)

        // 404: the server isn't set up for adding parcels by email, and the row goes.
        model.configure(client(read: { nil }))
        await model.load()
        XCTAssertNil(model.offer)
        XCTAssertTrue(model.unavailable)

        // Another account starts with the row again, until its own server answers.
        model.configure(client(read: { [none] in none }))
        XCTAssertFalse(model.unavailable)
        await model.load()
        XCTAssertEqual(model.offer, none)

        // Signed out: the 404 goes with the account.
        model.configure(client(read: { nil }))
        await model.load()
        XCTAssertTrue(model.unavailable)
        model.configure(nil)
        XCTAssertNil(model.offer)
        XCTAssertFalse(model.unavailable)
    }

    func testThePageReadsTheOfferWhenNoneCameAndTriesAgainAfterAFailedRead() async {
        nonisolated(unsafe) var reads = 0
        nonisolated(unsafe) var online = false
        let model = AddByEmailModel(client: client(read: { [none] in
            reads += 1
            guard online else { throw URLError(.notConnectedToInternet) }
            return none
        }))
        // Settings' read, offline: the row stays, and the page waits.
        await model.load()
        XCTAssertNil(model.offer)
        XCTAssertFalse(model.unavailable)

        // Opening the page tries again.
        online = true
        await model.loadIfMissing()
        XCTAssertEqual(reads, 2)
        XCTAssertEqual(model.offer, none)

        // With the offer there, opening it again reads nothing.
        await model.loadIfMissing()
        XCTAssertEqual(reads, 2)

        // A page opened before the answer of a server not set up for it finds the 404 itself, and goes with the row.
        let elsewhere = AddByEmailModel(client: client(read: { nil }))
        await elsewhere.loadIfMissing()
        XCTAssertTrue(elsewhere.unavailable)
    }

    func testThePageAddOpensGetsItsAnswerThoughSettingsReadIsCancelledWithThePush() async {
        // Add's Emails chip opens the page as Settings opens: Settings' own read goes with the push, after the page
        // asked, and the page's read still answers (`AddWays`). The chip waits until Settings gave the model its account.
        nonisolated(unsafe) var release: CheckedContinuation<Void, Never>?
        nonisolated(unsafe) var reads = 0
        let model = AddByEmailModel()
        XCTAssertFalse(model.configured)
        model.configure(client(read: { [none] in
            reads += 1
            guard reads == 1 else { throw CancellationError() }
            await withCheckedContinuation { release = $0 }
            return none
        }))
        XCTAssertTrue(model.configured)
        let page = Task { await model.loadIfMissing() }
        while release == nil { await Task.yield() }
        await model.load()
        release?.resume()
        await page.value
        XCTAssertEqual(model.offer, none)
        model.configure(nil)
        XCTAssertFalse(model.configured)
    }

    func testAnOlderReadAnsweringLastLeavesTheNewerAnswer() async {
        nonisolated(unsafe) var release: CheckedContinuation<Void, Never>?
        nonisolated(unsafe) var reads = 0
        let model = AddByEmailModel(client: client(read: { [none, on] in
            reads += 1
            guard reads == 1 else { return on }
            await withCheckedContinuation { release = $0 }
            return none
        }))
        let older = Task { await model.load() }
        while release == nil { await Task.yield() }
        await model.load()
        release?.resume()
        await older.value
        XCTAssertEqual(model.offer, on)
    }

    func testTurningOnRenewingAndOffKeepTheRowAndSayWhyAChangeFailed() async {
        nonisolated(unsafe) var opened: [Bool] = []
        nonisolated(unsafe) var closed = 0
        nonisolated(unsafe) var fail = false
        let on = on
        let model = AddByEmailModel(client: client(
            read: { [none] in none },
            open: { renew in
                if fail { throw DeliveryAPIError.serviceFailed(502) }
                opened.append(renew)
                return on
            },
            close: { closed += 1 }
        ))
        await model.load()
        let turnedOn = await model.turnOn()
        XCTAssertTrue(turnedOn)
        XCTAssertEqual(model.offer?.inbox?.address, "test@in.example.test")
        let renewed = await model.renew()
        XCTAssertTrue(renewed)
        XCTAssertEqual(opened, [false, true])

        fail = true
        let failed = await model.renew()
        XCTAssertFalse(failed)
        XCTAssertNotNil(model.failure)
        XCTAssertEqual(model.offer, on, "A failed change leaves the address")
        XCTAssertEqual(Localizer().errorMessage(model.failure!, fallback: "inbox.failed"), Localizer().text("inbox.failed"))

        let off = await model.turnOff()
        XCTAssertTrue(off)
        XCTAssertNil(model.failure)
        XCTAssertEqual(closed, 1)
        XCTAssertEqual(model.offer, none, "Off, the row stays to turn it on again")
        XCTAssertFalse(model.working)
    }

    func testSwitchingTheNotificationShowsTheAnswerAndAFailureLeavesIt() async throws {
        nonisolated(unsafe) var asked: [Bool] = []
        nonisolated(unsafe) var fail = false
        let on = on
        let model = AddByEmailModel(client: client(
            read: { on },
            notify: { value in
                if fail { throw DeliveryAPIError.serviceFailed(502) }
                asked.append(value)
                var next = on
                next.inbox?.notify = value
                return next
            }
        ))
        await model.load()
        XCTAssertEqual(model.offer?.inbox?.notifies, true)

        let switchedOff = await model.setNotify(false)
        XCTAssertTrue(switchedOff)
        XCTAssertEqual(asked, [false])
        XCTAssertEqual(model.offer?.inbox?.notify, false, "The server's answer replaces the address")
        XCTAssertNil(model.failure)

        fail = true
        let failed = await model.setNotify(true)
        XCTAssertFalse(failed)
        XCTAssertNotNil(model.failure)
        XCTAssertEqual(model.offer?.inbox?.notify, false, "A failed change leaves the switch as it was")
        XCTAssertEqual(Localizer().errorMessage(try XCTUnwrap(model.failure), fallback: "inbox.failed"), Localizer().text("inbox.failed"))
        XCTAssertFalse(model.working)

        fail = false
        let switchedOn = await model.setNotify(true)
        XCTAssertTrue(switchedOn)
        XCTAssertNil(model.failure, "The next change clears the last failure")
        XCTAssertEqual(model.offer?.inbox?.notifies, true)
    }

    func testAReadThatBeganBeforeAChangeDoesNotUndoIt() async {
        nonisolated(unsafe) var release: CheckedContinuation<Void, Never>?
        let on = on
        let model = AddByEmailModel(client: client(
            read: { [none] in
                await withCheckedContinuation { release = $0 }
                return none
            },
            open: { _ in on }
        ))
        let reading = Task { await model.load() }
        while release == nil { await Task.yield() }
        await model.turnOn()
        release?.resume()
        await reading.value
        XCTAssertEqual(model.offer, on)
    }

    func testReadDuringRenewalCannotRestoreThePreviousOffer() async {
        var finishRead: CheckedContinuation<Void, Never>?
        var finishRenew: CheckedContinuation<Void, Never>?
        let model = AddByEmailModel(client: client(read: { [none] in
            await withCheckedContinuation { finishRead = $0 }
            return none
        }, open: { [on] _ in
            await withCheckedContinuation { finishRenew = $0 }
            return on
        }))
        let renewal = Task { await model.renew() }
        while finishRenew == nil { await Task.yield() }
        let read = Task { await model.load() }
        while finishRead == nil { await Task.yield() }
        finishRenew?.resume()
        _ = await renewal.value
        finishRead?.resume()
        await read.value
        XCTAssertEqual(model.offer, on)
    }

    func testComingBackReadsAgainButNotTwiceForTheSameReturn() async {
        nonisolated(unsafe) var reads = 0
        let model = AddByEmailModel(client: client(read: { [none] in reads += 1; return none }))
        let start = Date(timeIntervalSince1970: 1_800_000_000)
        await model.reloadOnReturn(now: start)
        XCTAssertEqual(reads, 0, "Nothing to read again before the first read")
        await model.load(now: start)
        await model.reloadOnReturn(now: start.addingTimeInterval(1))
        XCTAssertEqual(reads, 1)
        await model.reloadOnReturn(now: start.addingTimeInterval(AddByEmailModel.rereadAfter))
        XCTAssertEqual(reads, 2)
    }

    func testSwitchingTheEmailNotesShowsTheAnswerAndAFailureLeavesIt() async throws {
        nonisolated(unsafe) var asked: [Bool] = []
        nonisolated(unsafe) var fail = false
        let on = on
        let model = AddByEmailModel(client: client(
            read: { on },
            emailNotes: { value in
                if fail { throw DeliveryAPIError.serviceFailed(502) }
                asked.append(value)
                var next = on
                next.inbox?.emailNotes = value
                return next
            }
        ))
        await model.load()
        XCTAssertEqual(model.offer?.inbox?.addsEmailNotes, true)

        let switchedOff = await model.setEmailNotes(false)
        XCTAssertTrue(switchedOff)
        XCTAssertEqual(asked, [false])
        XCTAssertEqual(model.offer?.inbox?.addsEmailNotes, false, "The server's answer replaces the address")
        XCTAssertEqual(model.offer?.inbox?.notifies, true)
        XCTAssertNil(model.failure)

        fail = true
        let failed = await model.setEmailNotes(true)
        XCTAssertFalse(failed)
        XCTAssertNotNil(model.failure)
        XCTAssertEqual(model.offer?.inbox?.addsEmailNotes, false, "A failed change leaves the switch as it was")
        XCTAssertEqual(Localizer().errorMessage(try XCTUnwrap(model.failure), fallback: "inbox.failed"), Localizer().text("inbox.failed"))
        XCTAssertFalse(model.working)

        fail = false
        let switchedOn = await model.setEmailNotes(true)
        XCTAssertTrue(switchedOn)
        XCTAssertNil(model.failure, "A change that works clears the last failure")
        XCTAssertEqual(model.offer?.inbox?.addsEmailNotes, true)
    }

    // MARK: - Through the account

    func testTheStoreReadsTheAddressThroughTheAccountAndHidesItOn404() async throws {
        let transport = InboxTestURLProtocol.transport()
        defer { transport.invalidateAndCancel() }
        let configuration = InboxTestURLProtocol.configuration
        let user = AuthUser(id: UUID(), email: "test@example.test", isAnonymous: false)
        let signedIn = try JSONEncoder.deliveryTracker.encode(AuthSession(
            accessToken: "access", tokenType: "bearer", expiresIn: 3600,
            expiresAt: Int(Date().timeIntervalSince1970) + 3600, refreshToken: "refresh", user: user
        ))
        let address = #"{"inbox":{"address":"test@in.example.test","createdAt":"2026-11-01T09:00:00Z","usedToday":0,"lastMailAt":null,"lastResult":null,"lastAdded":null,"recent":[],"confirmation":null},"dailyLimit":50}"#
        nonisolated(unsafe) var offered = false
        nonisolated(unsafe) var requests: [(method: String, body: String, authorization: String?)] = []
        InboxTestURLProtocol.handler = { request in
            let path = request.url?.path ?? ""
            if path == "/auth/v1/verify" { return (200, signedIn) }
            guard path == "/api/account/inbox" else { return (404, Data(#"{"error":"Not found"}"#.utf8)) }
            let method = request.httpMethod ?? ""
            requests.append((method, String(decoding: InboxTestURLProtocol.body(of: request), as: UTF8.self),
                             request.value(forHTTPHeaderField: "Authorization")))
            guard offered else { return (404, Data(#"{"error":"Not found"}"#.utf8)) }
            switch method {
            case "GET": return (200, Data(#"{"inbox":null,"dailyLimit":50}"#.utf8))
            case "POST": return (201, Data(address.utf8))
            case "PATCH":
                let body = String(decoding: InboxTestURLProtocol.body(of: request), as: UTF8.self)
                let field = body.contains("emailNotes") ? #""emailNotes":false"# : #""notify":false"#
                return (200, Data(address.replacingOccurrences(of: #""confirmation":null}"#, with: #""confirmation":null,\#(field)}"#).utf8))
            case "DELETE": return (204, Data())
            default: return (405, Data())
            }
        }
        let session = SessionStore(configuration: configuration, persistence: InboxTestSessionPersistence(), transport: transport)
        defer { session.forceSignOut() }
        let store = ParcelStore(configuration: configuration, session: session, localizer: Localizer(), transport: transport,
                                device: DeviceParcels(client: .api(configuration: configuration, transport: transport), storage: InboxTestStorage()),
                                deviceNotifications: Self.quietNotifications)
        XCTAssertNil(store.addByEmailClient(), "Signed out, there is no address to ask for")
        XCTAssertFalse(store.offersAccountPages, "Signed out, Settings has no row")
        let asked = requests.count

        try await session.verifyCode(email: "test@example.test", code: "123456")
        XCTAssertEqual(requests.count, asked)
        XCTAssertTrue(store.offersAccountPages, "Signed in, the row shows before any answer")
        let model = AddByEmailModel()
        model.configure(store.addByEmailClient())
        XCTAssertFalse(model.unavailable)
        await model.load()
        XCTAssertNil(model.offer)
        XCTAssertTrue(model.unavailable, "404: the server isn't set up for it, and the row goes")
        XCTAssertEqual(requests.last?.method, "GET")
        XCTAssertEqual(requests.last?.authorization, "Bearer access")
        XCTAssertTrue(session.isAuthenticated, "A 404 signs nobody out")
        let account = try XCTUnwrap(session.user?.id)
        XCTAssertEqual(AddWays.shared.shown(shops: false, account: account, guest: false), [.chatgpt], "Add's Emails chip goes with the row")
        let assistants = AssistantsModel()
        assistants.configure(store.assistantsClient())
        await assistants.load()
        XCTAssertTrue(assistants.unavailable)
        XCTAssertEqual(AddWays.shared.shown(shops: false, account: account, guest: false), [], "And its ChatGPT chip with Assistants' row")

        offered = true
        await model.load()
        XCTAssertFalse(model.unavailable)
        XCTAssertEqual(model.offer?.dailyLimit, 50)
        XCTAssertNil(model.offer?.inbox)
        XCTAssertEqual(AddWays.shared.shown(shops: false, account: account, guest: false), [.emails], "An offer brings it back")

        await model.turnOn()
        XCTAssertEqual(requests.last?.method, "POST")
        XCTAssertEqual(requests.last?.body, "{}")
        XCTAssertEqual(model.offer?.inbox?.address, "test@in.example.test")
        await model.renew()
        XCTAssertEqual(requests.last?.body, #"{"renew":true}"#)
        XCTAssertEqual(model.offer?.inbox?.notifies, true)
        let switchedOff = await model.setNotify(false)
        XCTAssertTrue(switchedOff)
        XCTAssertEqual(requests.last?.method, "PATCH")
        XCTAssertEqual(requests.last?.body, #"{"notify":false}"#)
        XCTAssertEqual(requests.last?.authorization, "Bearer access")
        XCTAssertEqual(model.offer?.inbox?.notify, false)
        let notesOff = await model.setEmailNotes(false)
        XCTAssertTrue(notesOff)
        XCTAssertEqual(requests.last?.method, "PATCH")
        XCTAssertEqual(requests.last?.body, #"{"emailNotes":false}"#)
        XCTAssertEqual(requests.last?.authorization, "Bearer access")
        XCTAssertEqual(model.offer?.inbox?.addsEmailNotes, false)
        await model.turnOff()
        XCTAssertEqual(requests.last?.method, "DELETE")
        XCTAssertNil(model.offer?.inbox)
        XCTAssertNil(model.failure)

        // The demo's account is made up: it has no address, and asks nothing.
        let count = requests.count
        let suite = "AddByEmailTests.\(UUID().uuidString)"
        let preferences = try XCTUnwrap(UserDefaults(suiteName: suite))
        defer { preferences.removePersistentDomain(forName: suite) }
        let demo = AppConfiguration(mode: .demo, apiBaseURL: URL(string: "https://inbox.test")!, supabaseURL: nil, supabasePublishableKey: "",
                                    googleAuthEnabled: false, appleAuthEnabled: false, emailOTPEnabled: false, appGroupIdentifier: "inbox.test")
        let demoSession = SessionStore(configuration: demo, defaults: preferences, persistence: InboxTestSessionPersistence(), transport: transport)
        let demoStore = ParcelStore(configuration: demo, session: demoSession, localizer: Localizer(), transport: transport,
                                    device: DeviceParcels(client: nil, storage: InboxTestStorage()), deviceNotifications: Self.quietNotifications)
        demoSession.enterDemo()
        XCTAssertNil(demoStore.addByEmailClient())
        XCTAssertFalse(demoStore.offersAccountPages, "The demo has no row")
        model.configure(demoStore.addByEmailClient())
        XCTAssertNil(model.offer)
        XCTAssertEqual(requests.count, count)
    }

    private static let quietNotifications = DeviceNotificationAccess(status: { .denied }, request: {}, register: {}, token: { nil })
}

private final class InboxTestStorage: DeviceParcelStorage {
    var parcels: [DeviceParcel] = []
    var keys: [String: String] = [:]
    func load() -> (parcels: [DeviceParcel], keys: [String: String]) { (parcels, keys) }
    func save(_ parcels: [DeviceParcel], keys: [String: String]) { self.parcels = parcels; self.keys = keys }
}

private final class InboxTestSessionPersistence: SessionPersistence {
    var data: Data?
    func save<T: Encodable>(_ value: T) throws { data = try JSONEncoder.deliveryTracker.encode(value) }
    func load<T: Decodable>() -> T? { data.flatMap { try? JSONDecoder.deliveryTracker.decode(T.self, from: $0) } }
    func delete() { data = nil }
}

private final class InboxTestURLProtocol: URLProtocol {
    nonisolated(unsafe) static var handler: ((URLRequest) -> (Int, Data))?

    @MainActor static var configuration: AppConfiguration {
        AppConfiguration(mode: .api, apiBaseURL: URL(string: "https://inbox.test")!, supabaseURL: URL(string: "https://inbox.test")!,
                         supabasePublishableKey: "public", googleAuthEnabled: false, appleAuthEnabled: false, emailOTPEnabled: true,
                         appGroupIdentifier: "inbox.test")
    }

    static func transport() -> URLSession {
        let configuration = URLSessionConfiguration.ephemeral
        configuration.protocolClasses = [InboxTestURLProtocol.self]
        return URLSession(configuration: configuration)
    }

    /// A request's body reaches a URL protocol as a stream.
    static func body(of request: URLRequest) -> Data {
        var data = request.httpBody ?? Data()
        guard let stream = request.httpBodyStream else { return data }
        stream.open()
        defer { stream.close() }
        var bytes = [UInt8](repeating: 0, count: 1024)
        while stream.hasBytesAvailable {
            let count = stream.read(&bytes, maxLength: bytes.count)
            if count <= 0 { break }
            data.append(contentsOf: bytes.prefix(count))
        }
        return data
    }

    override class func canInit(with request: URLRequest) -> Bool { request.url?.host == "inbox.test" }
    override class func canonicalRequest(for request: URLRequest) -> URLRequest { request }
    override func startLoading() {
        let (status, data) = Self.handler?(request) ?? (500, Data())
        client?.urlProtocol(self, didReceive: HTTPURLResponse(url: request.url!, statusCode: status, httpVersion: nil,
                                                              headerFields: ["Content-Type": "application/json"])!, cacheStoragePolicy: .notAllowed)
        client?.urlProtocol(self, didLoad: data)
        client?.urlProtocolDidFinishLoading(self)
    }
    override func stopLoading() {}
}

/// Settings › Assistants: the setups the app bundles from shared/assistant-setups.json, the lenient answer and the
/// model behind the row.
@MainActor
final class AssistantsTests: XCTestCase {
    private let address = "https://peek.example.test/mcp"

    func testEverySetupReadsInEveryLanguageWithItsNamesFilledIn() {
        let setups = AssistantSetup.bundled
        XCTAssertEqual(setups.map(\.name), ["Claude", "ChatGPT", "Gemini", "OpenClaw", "Home Assistant"])
        let localizer = Localizer()
        let original = localizer.language
        defer { localizer.language = original }
        for language in AppLanguage.allCases {
            localizer.language = language
            for setup in setups {
                XCTAssertNotNil(setup.lead, setup.name)
                let lines = (setup.lead.map { [$0] } ?? []) + [setup.who] + setup.stepsWithSignIn(localizer) + (setup.fallback.map { [$0] } ?? [])
                for line in lines {
                    let text = String(line.text(localizer, address: address).characters)
                    XCTAssertFalse(text.contains("{{"), "\(language.rawValue): \(line.key)")
                    XCTAssertNotEqual(text, line.key, "\(language.rawValue): \(line.key)")
                }
            }
        }
    }

    func testSigningInIsTheStepBeforeTheLast() {
        let claude = try! XCTUnwrap(AssistantSetup.bundled.first { $0.name == "Claude" })
        let steps = claude.stepsWithSignIn(Localizer())
        XCTAssertEqual(steps.map(\.key), ["assistants.setup.claude.open", "assistants.setup.claude.add", "assistants.setup.signIn", "assistants.setup.claude.use"])
    }

    func testACommandHoldsPeeksAddressAsCodeAndAMenuIsBold() throws {
        let localizer = Localizer()
        let original = localizer.language
        defer { localizer.language = original }
        localizer.language = .en
        let openClaw = try XCTUnwrap(AssistantSetup.bundled.first { $0.name == "OpenClaw" })
        let text = openClaw.steps[0].text(localizer, address: address)
        let code = text.runs.filter { $0.inlinePresentationIntent == .code }.map { String(text[$0.range].characters) }
        XCTAssertEqual(code, [
            "openclaw mcp set peek '{\"url\":\"\(address)\",\"transport\":\"streamable-http\",\"auth\":\"oauth\"}'",
        ])
        let claude = try XCTUnwrap(AssistantSetup.bundled.first { $0.name == "Claude" })
        let line = claude.steps[0].text(localizer, address: address)
        XCTAssertTrue(line.runs.contains { $0.link == URL(string: "https://claude.ai/directory/peek-parcel-tracker") })
        XCTAssertTrue(line.runs.contains { $0.inlinePresentationIntent == .stronglyEmphasized && String(line[$0.range].characters) == "Customize › Connectors" })
    }

    func testChatGPTsStepsOpenOnItsListingWhichIsCounted() throws {
        let localizer = Localizer()
        let original = localizer.language
        defer { localizer.language = original }
        localizer.language = .en
        let chatGPT = try XCTUnwrap(AssistantSetup.bundled.first { $0.name == "ChatGPT" })
        let listing = try XCTUnwrap(URL(string: "https://chatgpt.com/plugins/plugin_asdk_app_6b019aded04c81918fcf7fbdc5965c31"))
        XCTAssertTrue(chatGPT.steps[0].text(localizer, address: address).runs.contains { $0.link == listing })
        XCTAssertEqual(chatGPT.stepsWithSignIn(localizer).map { String($0.text(localizer, address: address).characters) }, [
            "Open Peek Parcel Tracker in ChatGPT’s plugin directory, or in ChatGPT open Plugins in the sidebar and search for Peek.",
            "Select Install plugin, then Connect.",
            "Sign in to Peek when it asks, then select Allow.",
            "Then type @ in a new chat and pick Peek.",
        ])
        XCTAssertEqual(chatGPT.listingEvents, ["chatgpt-listing"])
        XCTAssertEqual(chatGPT.listingEvent(for: listing), "chatgpt-listing")
        XCTAssertNil(chatGPT.listingEvent(for: try XCTUnwrap(URL(string: "https://chatgpt.com/plugins"))))
        // Claude's listing isn't counted.
        let claude = try XCTUnwrap(AssistantSetup.bundled.first { $0.name == "Claude" })
        XCTAssertEqual(claude.listingEvents, [])
    }

    /// Every key a setup shows, in order, to compare setups.
    private func keys(_ setup: AssistantSetup) -> [String] {
        ([setup.lead].compactMap { $0 } + [setup.who] + setup.steps + [setup.fallback].compactMap { $0 }).map(\.key)
    }

    func testPeeksOwnServerShowsEverySetupAsBefore() {
        XCTAssertEqual(AssistantSetup.directoryServer, "https://peektracker.com/mcp")
        XCTAssertFalse(AssistantSetup.selfHosted("https://peektracker.com/mcp"))
        let own = AssistantSetup.setups(for: "https://peektracker.com/mcp")
        XCTAssertEqual(own.map(\.name), AssistantSetup.bundled.map(\.name))
        XCTAssertEqual(own.map(keys), AssistantSetup.bundled.map(keys))
        XCTAssertEqual(own.flatMap(\.listingEvents), AssistantSetup.bundled.flatMap(\.listingEvents))
    }

    func testASelfHostedServerGivesEachSetupItsOwnLines() throws {
        XCTAssertTrue(AssistantSetup.selfHosted(address))
        let setups = AssistantSetup.setups(for: address)
        let localizer = Localizer()
        let original = localizer.language
        defer { localizer.language = original }
        localizer.language = .en
        XCTAssertEqual(setups.map(\.name), ["Claude", "ChatGPT", "Gemini", "OpenClaw", "Home Assistant"])
        let named = Dictionary(uniqueKeysWithValues: setups.map { ($0.name, $0) })
        let claude = try XCTUnwrap(named["Claude"])
        XCTAssertEqual(claude.lead?.key, "assistants.setup.claude.server.lead")
        XCTAssertEqual(claude.stepsWithSignIn(localizer).map(\.key), [
            "assistants.setup.claude.server.open", "assistants.setup.claude.server.add", "assistants.setup.signIn", "assistants.setup.claude.use",
        ])
        // ChatGPT's plugin only reaches peektracker.com: no steps, and no sign-in step.
        let chatGPT = try XCTUnwrap(named["ChatGPT"])
        XCTAssertEqual(chatGPT.lead?.key, "assistants.setup.chatgpt.server.lead")
        XCTAssertEqual(chatGPT.stepsWithSignIn(localizer).map(\.key), [])
        // Gemini and OpenClaw take the address anywhere.
        for name in ["Gemini", "OpenClaw"] {
            XCTAssertEqual(keys(try XCTUnwrap(named[name])), keys(try XCTUnwrap(AssistantSetup.bundled.first { $0.name == name })), name)
        }
        // Home Assistant's integration is told the server's own address.
        let homeAssistant = try XCTUnwrap(named["Home Assistant"])
        let config = homeAssistant.steps[0].text(localizer, address: address)
        let code = config.runs.filter { $0.inlinePresentationIntent == .code }.map { String(config[$0.range].characters) }
        XCTAssertEqual(code, [#"peek: {url: "https://peek.example.test"}"#])
        // Nothing there is a listing Peek counts.
        XCTAssertEqual(setups.flatMap(\.listingEvents), [])

        for language in AppLanguage.allCases {
            localizer.language = language
            for setup in setups {
                let lines = (setup.lead.map { [$0] } ?? []) + [setup.who] + setup.stepsWithSignIn(localizer) + (setup.fallback.map { [$0] } ?? [])
                for line in lines {
                    let text = String(line.text(localizer, address: address).characters)
                    XCTAssertFalse(text.contains("{{"), "\(language.rawValue): \(line.key)")
                    XCTAssertNotEqual(text, line.key, "\(language.rawValue): \(line.key)")
                }
            }
            let server = AssistantSetup.Line(key: "assistants.server", labels: [
                "guide": .link(text: localizer.text("assistants.server.guide"), url: AssistantSetup.selfHostingGuide, event: nil),
            ]).text(localizer, address: address)
            XCTAssertFalse(String(server.characters).contains("{{"), language.rawValue)
            XCTAssertTrue(server.runs.contains { $0.link == AssistantSetup.selfHostingGuide }, language.rawValue)
        }
        XCTAssertEqual(AssistantSetup.selfHostingGuide.absoluteString, "https://github.com/plhery/peek-delivery-tracker/blob/main/docs/DEPLOYMENT.md")
    }

    func testAConnectionThisAppCantReadDropsOut() throws {
        let data = Data("""
        {"mcpUrl":"\(address)","connections":[
          {"id":"0f6c1d2e-3a4b-4c5d-8e9f-0a1b2c3d4e5f","kind":"oauth","name":"Claude","redirectHost":"claude.ai",
           "scopes":["parcels:read","parcels:write"],"createdAt":"2026-11-01T09:00:00Z","lastUsedAt":"2026-11-18T09:00:00Z"},
          {"id":"1f6c1d2e-3a4b-4c5d-8e9f-0a1b2c3d4e5f","kind":"robot","name":"Future","scopes":[],"createdAt":"2026-11-01T09:00:00Z"}
        ]}
        """.utf8)
        let offer = try AssistantsOffer.decode(data)
        XCTAssertEqual(offer.mcpURL, address)
        XCTAssertEqual(offer.connections.map(\.name), ["Claude"])
        XCTAssertEqual(offer.connections[0].scopeKey, "assistants.scope.both")
        // A server from before the notification's choice has it on, as the server starts it.
        XCTAssertTrue(offer.notifyAdded)
        XCTAssertFalse(try AssistantsOffer.decode(Data(#"{"mcpUrl":"\#(address)","connections":[],"notifyAdded":false}"#.utf8)).notifyAdded)
    }

    func testTheSwitchSavesTheChoiceAndAFailureKeepsTheOldOne() async {
        let connection = AssistantConnection(id: UUID(), kind: .oauth, name: "Claude", scopes: [.parcelsWrite], createdAt: "2026-11-01T09:00:00Z")
        let address = address
        let offer = AssistantsResponse(connections: [connection], mcpURL: address, notifyAdded: true)
        nonisolated(unsafe) var choices: [Bool] = []
        let model = AssistantsModel(client: AssistantsModel.Client(read: { offer }, revoke: { _ in }, notify: { on in
            choices.append(on)
            return AssistantsResponse(connections: [connection], mcpURL: address, notifyAdded: on)
        }))
        await model.load()
        let saved = await model.setNotify(false)
        XCTAssertTrue(saved)
        XCTAssertEqual(choices, [false])
        XCTAssertEqual(model.offer?.notifyAdded, false)

        model.configure(AssistantsModel.Client(read: { offer }, revoke: { _ in }, notify: { _ in throw DeliveryAPIError.serviceFailed(502) }))
        await model.load()
        let failed = await model.setNotify(false)
        XCTAssertFalse(failed)
        XCTAssertNotNil(model.failure)
        XCTAssertEqual(model.offer?.notifyAdded, true)
    }

    func testTheRowShowsBeforeAnyAnswerOnlyA404TakesItAwayAndDisconnectTakesTheAssistantAway() async {
        let connection = AssistantConnection(id: UUID(), kind: .oauth, name: "Claude", scopes: [.parcelsRead], createdAt: "2026-11-01T09:00:00Z")
        let token = AssistantConnection(id: UUID(), kind: .personal, name: "Script", scopes: [.parcelsRead], createdAt: "2026-11-01T09:00:00Z")
        let offer = AssistantsResponse(connections: [connection, token], mcpURL: address, notifyAdded: true)
        nonisolated(unsafe) var revoked: [UUID] = []
        // No account: the demo and a guest have no client, and Settings no row (`ParcelStore.offersAccountPages`).
        let model = AssistantsModel()
        await model.load()
        XCTAssertNil(model.offer)
        XCTAssertFalse(model.unavailable)

        // An account: the row shows before any answer, and a failed read leaves it.
        model.configure(AssistantsModel.Client(read: { throw URLError(.notConnectedToInternet) }, revoke: { _ in }))
        XCTAssertFalse(model.unavailable)
        await model.load()
        XCTAssertNil(model.offer)
        XCTAssertFalse(model.unavailable)

        // 404: the server isn't set up for assistants, and the row goes until the account changes.
        model.configure(AssistantsModel.Client(read: { nil }, revoke: { _ in }))
        await model.load()
        XCTAssertNil(model.offer)
        XCTAssertTrue(model.unavailable)

        model.configure(AssistantsModel.Client(read: { offer }, revoke: { revoked.append($0) }))
        XCTAssertFalse(model.unavailable)
        await model.load()
        XCTAssertEqual(model.assistants, [connection])

        let disconnected = await model.revoke(connection.id)
        XCTAssertTrue(disconnected)
        XCTAssertEqual(revoked, [connection.id])
        XCTAssertEqual(model.assistants, [])

        model.configure(AssistantsModel.Client(read: { offer }, revoke: { _ in throw DeliveryAPIError.serviceFailed(502) }))
        await model.load()
        let failed = await model.revoke(connection.id)
        XCTAssertFalse(failed)
        XCTAssertNotNil(model.failure)
        XCTAssertEqual(model.assistants, [connection])

        // A moment offline leaves the row and what its page shows.
        model.configure(AssistantsModel.Client(read: { throw URLError(.notConnectedToInternet) }, revoke: { _ in }))
        await model.load()
        XCTAssertEqual(model.assistants, [connection])
        XCTAssertFalse(model.unavailable)

        model.configure(AssistantsModel.Client(read: { nil }, revoke: { _ in }))
        await model.load()
        XCTAssertTrue(model.unavailable)
        model.configure(nil)
        XCTAssertNil(model.offer)
        XCTAssertFalse(model.unavailable, "Signed out: the 404 goes with the account")
    }

    func testThePageAddOpensGetsItsAnswerThoughSettingsReadIsCancelledWithThePush() async {
        let offer = AssistantsResponse(connections: [], mcpURL: address, notifyAdded: true)
        nonisolated(unsafe) var release: CheckedContinuation<Void, Never>?
        nonisolated(unsafe) var reads = 0
        let model = AssistantsModel()
        XCTAssertFalse(model.configured)
        model.configure(AssistantsModel.Client(read: {
            reads += 1
            guard reads == 1 else { throw CancellationError() }
            await withCheckedContinuation { release = $0 }
            return offer
        }, revoke: { _ in }))
        XCTAssertTrue(model.configured)
        let page = Task { await model.loadIfMissing() }
        while release == nil { await Task.yield() }
        await model.load()
        release?.resume()
        await page.value
        XCTAssertEqual(model.offer, offer)
    }

    func testThePageReadsTheOfferWhenNoneCameAndTriesAgainAfterAFailedRead() async {
        let offer = AssistantsResponse(connections: [], mcpURL: address, notifyAdded: true)
        nonisolated(unsafe) var reads = 0
        nonisolated(unsafe) var online = false
        let model = AssistantsModel(client: AssistantsModel.Client(read: {
            reads += 1
            guard online else { throw URLError(.notConnectedToInternet) }
            return offer
        }, revoke: { _ in }))
        // Settings' read, offline: the row stays, and the page waits.
        await model.load()
        XCTAssertNil(model.offer)
        XCTAssertFalse(model.unavailable)

        // Opening the page tries again.
        online = true
        await model.loadIfMissing()
        XCTAssertEqual(reads, 2)
        XCTAssertEqual(model.offer, offer)

        // With the offer there, opening it again reads nothing.
        await model.loadIfMissing()
        XCTAssertEqual(reads, 2)

        // A page opened before the answer of a server not set up for assistants finds the 404 itself, and goes with
        // the row.
        let elsewhere = AssistantsModel(client: AssistantsModel.Client(read: { nil }, revoke: { _ in }))
        await elsewhere.loadIfMissing()
        XCTAssertTrue(elsewhere.unavailable)
    }
}
