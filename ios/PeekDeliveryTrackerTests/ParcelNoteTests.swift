import ImageIO
import SwiftUI
import UniformTypeIdentifiers
import XCTest
@testable import PeekDeliveryTracker

/// A parcel's private note: its limit, links, files, the list's search, the demo's note and the counts.
@MainActor
final class ParcelNoteTests: XCTestCase {
    private var roots: [URL] = []

    override func tearDown() {
        for root in roots { try? FileManager.default.removeItem(at: root) }
        roots = []
        super.tearDown()
    }

    /// A file store of its own in a folder the test deletes.
    private func files(_ space: String = "test", freeSpace: (() -> Int64?)? = nil, root: URL? = nil) -> LocalNoteFiles {
        let root = root ?? FileManager.default.temporaryDirectory.appending(path: "NoteFilesTests-\(UUID().uuidString)", directoryHint: .isDirectory)
        roots.append(root)
        return LocalNoteFiles(space: "\(space)-\(root.lastPathComponent)", root: root, freeSpace: freeSpace)
    }

    private func parcel(label: String = "Records", note: String? = nil, files: [PackageFile]? = nil) -> Parcel {
        Parcel(id: UUID(), trackingNumber: "TESTNOTE0001", label: label, note: note, files: files, carrier: .dhl,
               createdAt: "2026-11-01T08:00:00Z", syncStatus: .ok, notificationsMuted: false)
    }

    private func pdf(_ count: Int = 600) -> PreparedNoteFile {
        var data = Data("%PDF-1.4\n".utf8)
        data.append(Data(repeating: 0x20, count: count))
        return PreparedNoteFile(data: data, name: "Receipt.pdf", type: .applicationPdf)
    }

    private func image(width: Int, height: Int, as type: UTType) throws -> Data {
        let context = try XCTUnwrap(CGContext(data: nil, width: width, height: height, bitsPerComponent: 8, bytesPerRow: 0,
                                              space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue))
        context.setFillColor(CGColor(red: 0.8, green: 0.6, blue: 0.3, alpha: 1))
        context.fill(CGRect(x: 0, y: 0, width: width, height: height))
        let picture = try XCTUnwrap(context.makeImage())
        return try XCTUnwrap(NotePreparation.encode(picture, as: type))
    }

    // MARK: - The words

    func testTheLimitCountsUnicodeCodePointsAsTheServerDoes() {
        // "é" written as one code point and as "e" with its accent: one character, one and two code points.
        XCTAssertEqual(ParcelNoteText.length("\u{E9}"), 1)
        XCTAssertEqual(ParcelNoteText.length("e\u{301}"), 2)
        // A thumbs-up with a skin tone is two code points; a family of four, seven.
        XCTAssertEqual(ParcelNoteText.length("👍🏽"), 2)
        XCTAssertEqual(ParcelNoteText.length("👨‍👩‍👧‍👦"), 7)
        XCTAssertEqual(ParcelNoteText.left(String(repeating: "a", count: 960)), 40)

        // Cut to the limit, never through a character: a family that doesn't fit whole goes.
        let full = String(repeating: "a", count: 995) + "👨‍👩‍👧‍👦"
        XCTAssertEqual(ParcelNoteText.clip(full), String(repeating: "a", count: 995))
        XCTAssertEqual(ParcelNoteText.length(ParcelNoteText.clip(String(repeating: "ß", count: 1_200))), 1_000)
        XCTAssertEqual(ParcelNoteText.clip("short"), "short")
    }

    /// As `join_account_order`: an order's note goes below the parcel's own, once, or not at all where the two are too long.
    func testAnOrdersNoteGoesBelowTheParcelsOwn() throws {
        XCTAssertEqual(ParcelNoteText.joined(nil, "Size 42"), "Size 42")
        XCTAssertEqual(ParcelNoteText.joined("", "Size 42"), "Size 42")
        XCTAssertEqual(ParcelNoteText.joined("Gift", "Size 42"), "Gift\n\nSize 42")
        XCTAssertEqual(ParcelNoteText.joined("Gift\n\nSize 42", "Size 42"), "Gift\n\nSize 42")
        XCTAssertEqual(ParcelNoteText.joined("Size 42, not 4", "Size 42"), "Size 42, not 4\n\nSize 42")
        let emoji = String(repeating: "😀", count: 499)
        let longest = try XCTUnwrap(ParcelNoteText.joined(emoji, String(repeating: "x", count: 499)))
        XCTAssertEqual(ParcelNoteText.length(longest), ParcelNoteLimits.maxLength)
        XCTAssertNil(ParcelNoteText.joined(emoji, String(repeating: "x", count: 500)))
    }

    func testWebAndEmailAddressesBecomeLinksAndNothingElse() {
        let pieces = ParcelNoteText.pieces("Order RM-48213. Returns at round-midnight.example/returns, or write to help@shop.example.")
        XCTAssertEqual(pieces.compactMap(\.link?.absoluteString), ["https://round-midnight.example/returns", "mailto:help@shop.example"])
        // The comma and the full stop after an address stay text.
        XCTAssertEqual(pieces.map(\.text).joined(), "Order RM-48213. Returns at round-midnight.example/returns, or write to help@shop.example.")
        XCTAssertEqual(pieces.first { $0.link != nil }?.text, "round-midnight.example/returns")

        XCTAssertEqual(ParcelNoteText.pieces("See https://example.com/a?b=1 (tracking)").compactMap(\.link?.absoluteString), ["https://example.com/a?b=1"])
        XCTAssertEqual(ParcelNoteText.pieces("www.shop.zz").compactMap(\.link?.absoluteString), ["https://www.shop.zz"])
        // A version number, a file's name and a sentence that runs on are no addresses.
        XCTAssertEqual(ParcelNoteText.pieces("Firmware v1.2, photo.jpg, done.Next").compactMap(\.link), [])
        XCTAssertEqual(ParcelNoteText.pieces("plain words").count, 1)
    }

    func testANoteIsWordsOrAFile() {
        XCTAssertFalse(parcel().hasNote)
        XCTAssertFalse(parcel(note: "  \n ").hasNote)
        XCTAssertTrue(parcel(note: "Door code 4521").hasNote)
        let file = PackageFile(id: UUID(), name: "Receipt.pdf", contentType: .applicationPdf, size: 10, createdAt: "2026-11-01T08:00:00Z",
                               url: "/api/files/x", expiresAt: "2026-11-01T09:00:00Z")
        XCTAssertTrue(parcel(files: [file]).hasNote)
        XCTAssertTrue(parcel(files: [file]).files?.first?.isPDF == true)
    }

    func testTheListsSearchFindsTheNotesWordsAndItsFilesNames() {
        let file = PackageFile(id: UUID(), name: "Return label.pdf", contentType: .applicationPdf, size: 10, createdAt: "2026-11-01T08:00:00Z",
                               url: "/api/files/x", expiresAt: "2026-11-01T09:00:00Z")
        let noted = parcel(label: "Records", note: "Door code 4521, leave with the neighbour")
        let filed = parcel(label: "Shoes", files: [file])
        let plain = parcel(label: "Lamp")
        func found(_ query: String) -> [String] {
            ParcelOrganizer.visible([noted, filed, plain], query: query, status: .all, carrier: nil, sort: .newest).map(\.label)
        }
        XCTAssertEqual(found("neighbour"), ["Records"])
        XCTAssertEqual(found("DOOR CODE"), ["Records"])
        XCTAssertEqual(found("return label"), ["Shoes"])
        XCTAssertEqual(found("lamp"), ["Lamp"])
    }

    // MARK: - Where the list's search matched (the web's `searchMatch.test.ts`)

    private func marked(_ snippet: NoteSearch.Snippet?) -> [String]? {
        snippet.map { NoteSearch.pieces($0.text, $0.ranges).filter(\.matched).map(\.text) }
    }

    func testASearchFindsEveryPlaceItStandsInAnyCaseByCharacters() {
        XCTAssertEqual(NoteSearch.ranges(in: "Vinyl, more VINYL and vinyl", query: " vinyl "), [0..<5, 12..<17, 22..<27])
        // An emoji before the match counts as one character, as the row cuts it.
        XCTAssertEqual(NoteSearch.ranges(in: "🎷 Kind of Blue", query: "blue"), [10..<14])
        XCTAssertEqual(NoteSearch.ranges(in: "Kind of Blue", query: ""), [])
        XCTAssertEqual(NoteSearch.ranges(in: "Kind of Blue", query: "green"), [])
        XCTAssertEqual(NoteSearch.pieces("Kind of Blue", NoteSearch.ranges(in: "Kind of Blue", query: "of")), [
            NoteSearch.Piece(text: "Kind ", matched: false), NoteSearch.Piece(text: "of", matched: true),
            NoteSearch.Piece(text: " Blue", matched: false),
        ])
        // "İ" lowers to two code points; the match still begins and ends on whole characters.
        XCTAssertEqual(NoteSearch.ranges(in: "İstanbul, Istanbul", query: "stanbul"), [1..<8, 11..<18])
    }

    func testAShortNoteShowsWholeEveryMatchMarked() {
        let snippet = NoteSearch.snippet(note: "Door code 4812.\nCode for the bike shed: 99", fileNames: [], query: "code")
        XCTAssertEqual(snippet?.text, "Door code 4812. Code for the bike shed: 99")
        XCTAssertEqual(marked(snippet), ["code", "Code"])
    }

    func testALongNoteShowsFromAFewWordsBeforeTheMatchCutBetweenWords() throws {
        let note = String(repeating: "Ordered for the living room after a long wait at the shop. ", count: 3)
            + "Gift receipt is in the drawer, under the blue folder with the warranty papers and the spare keys. Call before noon."
        let snippet = try XCTUnwrap(NoteSearch.snippet(note: note, fileNames: [], query: "receipt"))
        XCTAssertTrue(snippet.text.hasPrefix("…"))
        XCTAssertTrue(snippet.text.hasSuffix("…"))
        XCTAssertNotEqual(snippet.text.dropFirst().first, " ")
        XCTAssertLessThanOrEqual(snippet.text.count, 92)
        // The match stands near the start, where a one-line row still shows it.
        XCTAssertLessThanOrEqual(try XCTUnwrap(snippet.ranges.first).lowerBound, 25)
        XCTAssertEqual(marked(snippet), ["receipt"])
        XCTAssertTrue(note.contains(String(snippet.text.dropFirst().dropLast())))
    }

    func testASnippetMarksOnlyTheMatchesItShows() throws {
        let note = "Box 1 of 2 here. " + String(repeating: "Lorem ipsum dolor sit amet. ", count: 6) + "Box 2 of 2 at the neighbour's."
        let snippet = try XCTUnwrap(NoteSearch.snippet(note: note, fileNames: [], query: "box"))
        XCTAssertTrue(snippet.text.hasPrefix("Box 1 of 2"))
        XCTAssertEqual(marked(snippet), ["Box"])
    }

    func testASnippetFallsBackToAFilesNameAndIsNilWhenNeitherHoldsTheSearch() {
        XCTAssertEqual(NoteSearch.snippet(note: "Door code 4812", fileNames: ["Receipt.pdf", "Box.jpg"], query: "box"),
                       NoteSearch.Snippet(text: "Box.jpg", ranges: [0..<3]))
        XCTAssertNil(NoteSearch.snippet(note: "Door code 4812", fileNames: ["Receipt.pdf"], query: "vinyl"))
        XCTAssertNil(NoteSearch.snippet(note: nil, fileNames: [], query: "vinyl"))
        XCTAssertNil(parcel(note: "Door code 4812").noteMatch("  "), "Nothing searched")
    }

    func testVoiceOverReadsTheNotesWordsASearchFoundWithTheName() {
        let localizer = Localizer()
        let previous = localizer.language
        defer { localizer.language = previous }
        localizer.language = .en
        let noted = parcel(label: "Kind of Blue · vinyl", note: DemoNote.text[.en])
        let snippet = noted.noteMatch("returns")
        XCTAssertEqual(ParcelNoteMark.spokenName(noted.label, noted: true, snippet: snippet, localizer: localizer),
                       "Kind of Blue · vinyl, \(localizer.text("note.title")): …paid 39 €. Free returns until 24 Dec at round-midnight.example/returns")
        XCTAssertEqual(ParcelNoteMark.spokenName(noted.label, noted: true, snippet: nil, localizer: localizer),
                       "Kind of Blue · vinyl, \(localizer.text("note.hasNote"))")
        XCTAssertEqual(ParcelNoteMark.spokenName("Lamp", noted: false, snippet: nil, localizer: localizer), "Lamp")
    }

    // MARK: - What is sent

    func testTheNotesChangeSendsNullToDeleteAndTrimmedWordsOtherwise() throws {
        let deleting = try JSONSerialization.jsonObject(with: JSONEncoder.deliveryTracker.encode(NoteChange(note: nil))) as? [String: Any]
        XCTAssertEqual(deleting?.keys.sorted(), ["note"])
        XCTAssertTrue(deleting?["note"] is NSNull)
        let blank = try JSONSerialization.jsonObject(with: JSONEncoder.deliveryTracker.encode(NoteChange(note: "  \n"))) as? [String: Any]
        XCTAssertTrue(blank?["note"] is NSNull)
        let words = try JSONSerialization.jsonObject(with: JSONEncoder.deliveryTracker.encode(NoteChange(note: " Door code 4521 \n"))) as? [String: Any]
        XCTAssertEqual(words?["note"] as? String, "Door code 4521")
    }

    func testAFilesNameTravelsPercentEncodedAsTheWebEncodesIt() {
        XCTAssertEqual(NoteChange.headerName("Reçu n°1 (copy).pdf"), "Re%C3%A7u%20n%C2%B01%20(copy).pdf")
        XCTAssertEqual(NoteChange.headerName("收据.jpg"), "%E6%94%B6%E6%8D%AE.jpg")
        XCTAssertEqual(NoteChange.headerName("a/b?c=d&e.png"), "a%2Fb%3Fc%3Dd%26e.png")
    }

    func testARefusedUploadSaysWhyByItsCodeOrElseItsStatus() {
        XCTAssertEqual(NoteFileProblem.upload(status: 413, code: .fileTooBig), .tooBig)
        XCTAssertEqual(NoteFileProblem.upload(status: 415, code: .fileType), .type)
        XCTAssertEqual(NoteFileProblem.upload(status: 409, code: .parcelFilesFull), .parcelFull)
        XCTAssertEqual(NoteFileProblem.upload(status: 409, code: .accountFilesFull), .accountFull)
        XCTAssertEqual(NoteFileProblem.upload(status: 413, code: nil), .tooBig)
        XCTAssertEqual(NoteFileProblem.upload(status: 415, code: nil), .type)
        XCTAssertEqual(NoteFileProblem.upload(status: 500, code: nil), .failed)
        XCTAssertTrue(NoteFileProblem.failed.retriable)
        XCTAssertTrue(NoteFileProblem.offline.retriable)
        XCTAssertFalse(NoteFileProblem.tooBig.retriable)
    }

    func testANoteAloneIsNoRenameForTheCountsAndAFileProblemSaysWhy() throws {
        let catalog = try XCTUnwrap(AnalyticsCatalog.bundled)
        let path = "/api/packages/\(UUID().uuidString)"
        XCTAssertNil(catalog.event(path: path, method: "PATCH", body: try JSONEncoder.deliveryTracker.encode(NoteChange(note: "Door code"))))
        XCTAssertEqual(catalog.event(path: path, method: "PATCH", body: Data(#"{"label":"Records"}"#.utf8)), "parcel-rename")
        XCTAssertNil(catalog.event(path: "\(path)/files", method: "POST", body: nil))
        XCTAssertTrue(Set(catalog.actions).isSuperset(of: ["parcel-note-save", "parcel-note-delete", "parcel-file-add", "parcel-file-remove"]))

        let configuration = DeliveryAnalytics.Configuration(endpoint: URL(string: "https://counts.test/api/send")!, hostname: "peek.test",
                                                            iosWebsite: UUID().uuidString)
        let payload = DeliveryAnalytics.payload(DeliveryAnalytics.Event(screen: "parcel", name: "parcel-file-add", outcome: .error,
                                                                        mode: .account, reason: NoteFileProblem.tooBig.rawValue),
                                                configuration: configuration, platform: .iphone)
        let data = try XCTUnwrap(payload["data"] as? [String: String])
        XCTAssertEqual(data["reason"], "too-big")
        XCTAssertEqual(data["outcome"], "error")
    }

    // MARK: - What the shop's email said

    private let emailNote = EmailNote(
        items: [
            EmailNoteItemsItem(name: "Example wool socks", quantity: 2, variant: "Forest Green"),
            EmailNoteItemsItem(name: "Example mug", quantity: 1, variant: ""),
        ],
        order: "EX-1042", pickupCode: "4821", returnDays: 30, returnCode: "RT-77"
    )

    func testTheParcelsRowCarriesWhatTheEmailSaidAndTheSavedListKeepsIt() throws {
        let id = UUID()
        let row = """
        {"id":"\(id.uuidString)","tracking_number":"TESTNOTE0001","label":"Socks","carrier":"dhl","created_at":"2026-11-01T08:00:00Z",
         "sync_status":"ok","notifications_muted":false,
         "email_note":{"items":[{"name":"Example wool socks","quantity":2,"variant":"Forest Green"},{"name":"Example mug","quantity":1}],
                       "order":"EX-1042","pickup_code":"4821","return_days":30,"return_code":"RT-77"}}
        """
        let parcel = try JSONDecoder.deliveryTracker.decode(Parcel.self, from: Data(row.utf8))
        let note = try XCTUnwrap(parcel.emailNote)
        XCTAssertEqual(note.items, [EmailNoteItemsItem(name: "Example wool socks", quantity: 2, variant: "Forest Green"),
                                    EmailNoteItemsItem(name: "Example mug", quantity: 1)])
        XCTAssertEqual(note.order, "EX-1042")
        XCTAssertEqual(note.pickupCode, "4821")
        XCTAssertEqual(note.returnDays, 30)
        XCTAssertEqual(note.returnCode, "RT-77")
        XCTAssertFalse(parcel.hasNote, "What the email said is no note of the reader's")
        let saved = try JSONDecoder.deliveryTracker.decode([Parcel].self, from: JSONEncoder.deliveryTracker.encode([parcel]))
        XCTAssertEqual(saved.first?.emailNote, note)

        let without = #"{"id":"\#(id.uuidString)","tracking_number":"TESTNOTE0001","label":"Socks","carrier":"dhl","created_at":"2026-11-01T08:00:00Z","sync_status":"ok","notifications_muted":false}"#
        XCTAssertNil(try JSONDecoder.deliveryTracker.decode(Parcel.self, from: Data(without.utf8)).emailNote)
    }

    func testTheEmailsLinesReadAsTheWebWordsThem() {
        let localizer = Localizer()
        let previous = localizer.language
        defer { localizer.language = previous }
        localizer.language = .en
        XCTAssertEqual(emailNote.lines(localizer), [
            "2 × Example wool socks, Forest Green", "1 × Example mug", "Order EX-1042", "Pickup code: 4821", "Return within 30 days",
            "Return code: RT-77",
        ])
        XCTAssertEqual(EmailNote(items: [], returnDays: 1).lines(localizer), ["Return within 1 day"])
        XCTAssertEqual(EmailNote(items: [], order: "", returnDays: 0).lines(localizer), [])
        // The days take their language's form: one, few or many.
        localizer.language = .ru
        XCTAssertEqual(EmailNote(items: [], returnDays: 21).lines(localizer), ["Вернуть можно в течение 21 дня"])
        XCTAssertEqual(EmailNote(items: [], returnDays: 5).lines(localizer), ["Вернуть можно в течение 5 дней"])
        localizer.language = .fr
        XCTAssertEqual(EmailNote(items: [], pickupCode: "4821").lines(localizer), ["Code de retrait\u{00A0}: 4821"])
    }

    // As src/lib/parcelNote.test.ts: the day the email expected the parcel, under its items, in the reader's language.
    func testTheDayTheEmailExpectedReadsUnderTheItems() throws {
        let localizer = Localizer()
        let previous = localizer.language
        defer { localizer.language = previous }
        localizer.language = .en
        let now = try XCTUnwrap(DateParser.deliveryDate("2026-12-18"))
        let note = EmailNote(items: [EmailNoteItemsItem(name: "Example wool socks", quantity: 2)], order: "EX-4821", returnDays: 30,
                             expectedDay: "2026-12-20")
        XCTAssertEqual(note.lines(localizer, now: now), ["2 × Example wool socks", "Expected delivery: Sun 20 Dec", "Order EX-4821", "Return within 30 days"])
        XCTAssertEqual(EmailNote(items: [], expectedDay: "soon").lines(localizer, now: now), [])
        XCTAssertNil(EmailNote(items: [], expectedDay: "2026-12-20T10:00:00Z").expectedDate, "A day, not a time")
        localizer.language = .fr
        XCTAssertEqual(EmailNote(items: [], expectedDay: "2026-12-20").lines(localizer, now: now), ["Livraison prévue\u{00A0}: dim 20 déc"])
        XCTAssertTrue(try XCTUnwrap(AnalyticsCatalog.bundled).actions.contains(EmailNote.dayShownEvent))
    }

    func testKeepInMyNotePutsTheLinesUnderTheNotesWordsWithinTheLimit() {
        let localizer = Localizer()
        let previous = localizer.language
        defer { localizer.language = previous }
        localizer.language = .en
        let lines = "2 × Example wool socks, Forest Green\n1 × Example mug\nOrder EX-1042\nPickup code: 4821\nReturn within 30 days\nReturn code: RT-77"
        XCTAssertEqual(emailNote.kept(in: "  Gift for Sam \n\n ", localizer), "  Gift for Sam\n\n\(lines)")
        XCTAssertEqual(emailNote.kept(in: "", localizer), lines)
        XCTAssertEqual(emailNote.kept(in: " \n", localizer), lines)
        let long = String(repeating: "a", count: 990)
        let kept = emailNote.kept(in: long, localizer)
        XCTAssertEqual(ParcelNoteText.length(kept), ParcelNoteLimits.maxLength)
        XCTAssertEqual(kept, long + "\n\n2 × Exam")
    }

    func testRemovingWhatTheEmailSaidLeavesTheNoteUnlessItIsKept() throws {
        let removing = try JSONSerialization.jsonObject(with: JSONEncoder.deliveryTracker.encode(EmailNoteRemoval(note: nil))) as? [String: Any]
        XCTAssertEqual(removing?.keys.sorted(), ["remove_email_note"], "No note key: null would delete the note")
        XCTAssertEqual(removing?["remove_email_note"] as? Bool, true)
        XCTAssertEqual(String(decoding: try JSONEncoder.deliveryTracker.encode(EmailNoteRemoval(note: "Gift for Sam\n\n1 × Example mug")), as: UTF8.self),
                       #"{"note":"Gift for Sam\n\n1 × Example mug","remove_email_note":true}"#)

        // Neither is a rename for the counts: each is counted as kept or removed where it happens.
        let catalog = try XCTUnwrap(AnalyticsCatalog.bundled)
        let path = "/api/packages/\(UUID().uuidString)"
        XCTAssertNil(catalog.event(path: path, method: "PATCH", body: try JSONEncoder.deliveryTracker.encode(EmailNoteRemoval(note: nil))))
        XCTAssertNil(catalog.event(path: path, method: "PATCH", body: try JSONEncoder.deliveryTracker.encode(EmailNoteRemoval(note: "Socks"))))
        XCTAssertTrue(Set(catalog.actions).isSuperset(of: ["parcel-email-note-keep", "parcel-email-note-remove"]))
    }

    // MARK: - A code from an email no carrier has confirmed

    func testTheParcelsRowCarriesTheMarkToVerifyAndThePageShowsTheLineOnlyWhileItLasts() throws {
        let id = UUID()
        let fields = #""id":"\#(id.uuidString)","tracking_number":"TESTNOTE0001","label":"Socks","carrier":"unknown","created_at":"2026-11-01T08:00:00Z","sync_status":"ok","notifications_muted":false"#
        let marked = try JSONDecoder.deliveryTracker.decode(Parcel.self, from: Data("{\(fields),\"to_verify\":true}".utf8))
        XCTAssertEqual(marked.toVerify, true)
        XCTAssertTrue(ParcelToVerify.shows(marked, takesEmailNote: true))
        // A guest's or the demo's page shows nothing of what emails said.
        XCTAssertFalse(ParcelToVerify.shows(marked, takesEmailNote: false))
        XCTAssertFalse(marked.hasNote, "The line is no note of the reader's")
        // The saved list keeps the mark until a read comes without it.
        let saved = try JSONDecoder.deliveryTracker.decode([Parcel].self, from: JSONEncoder.deliveryTracker.encode([marked]))
        XCTAssertEqual(saved.first?.toVerify, true)
        let confirmed = try JSONDecoder.deliveryTracker.decode(Parcel.self, from: Data("{\(fields)}".utf8))
        XCTAssertNil(confirmed.toVerify)
        XCTAssertFalse(ParcelToVerify.shows(confirmed, takesEmailNote: true))
    }

    func testTheLineReadsAsOnTheWeb() {
        let localizer = Localizer()
        let previous = localizer.language
        defer { localizer.language = previous }
        localizer.language = .en
        XCTAssertEqual(localizer.text("note.email.toVerify"),
                       "Peek isn’t sure this code from your email is a tracking number: if no carrier knows it within a week, Peek archives it.")
        localizer.language = .fr
        XCTAssertTrue(localizer.text("note.email.toVerify").contains("numéro de suivi\u{00A0}: si aucun transporteur"))
    }

    func testTheLineIsCountedOnceForEachParcelAndAnActionOnlyWhereItShowed() throws {
        var counted: UUID?
        var events: [String] = []
        let first = parcel(label: "Socks"), second = parcel(label: "Mug")
        ParcelToVerify.countShown(first, counted: &counted) { events.append($0) }
        // Drawn again for the same parcel, as the page changes: not counted again.
        ParcelToVerify.countShown(first, counted: &counted) { events.append($0) }
        XCTAssertEqual(events, ["parcel-to-verify-shown"])
        ParcelToVerify.countShown(second, counted: &counted) { events.append($0) }
        XCTAssertEqual(events, ["parcel-to-verify-shown", "parcel-to-verify-shown"])

        // Archived, restored or deleted from a page that showed the line; one that didn't counts nothing.
        events = []
        ParcelToVerify.countActed(showing: true) { events.append($0) }
        ParcelToVerify.countActed(showing: false) { events.append($0) }
        XCTAssertEqual(events, ["parcel-to-verify-acted"])

        // A name the catalog does not list is never sent.
        let catalog = try XCTUnwrap(AnalyticsCatalog.bundled)
        XCTAssertTrue(Set(catalog.actions).isSuperset(of: [ParcelToVerify.shownEvent, ParcelToVerify.actedEvent]))
    }

    // MARK: - Files

    func testAFilesNameKeepsWithin120CharactersAndFollowsItsType() {
        XCTAssertEqual(NotePreparation.fileName("IMG_0001.HEIC", type: .imageJpeg), "IMG_0001.jpg")
        XCTAssertEqual(NotePreparation.fileName("photo.jpeg", type: .imageJpeg), "photo.jpeg")
        XCTAssertEqual(NotePreparation.fileName("Return label.PDF", type: .applicationPdf), "Return label.pdf")
        XCTAssertEqual(NotePreparation.fileName("a/b\u{0}c.png", type: .imagePng), "a b c.png")
        XCTAssertEqual(NotePreparation.fileName("", type: .applicationPdf), "File.pdf")
        let long = NotePreparation.fileName(String(repeating: "é", count: 200) + ".pdf", type: .applicationPdf)
        XCTAssertEqual(long.unicodeScalars.count, 120)
        XCTAssertTrue(long.hasSuffix(".pdf"))
    }

    func testAPDFGoesAsItIsAndAnythingElseThatIsNoPhotoIsRefused() throws {
        let receipt = pdf()
        XCTAssertEqual(try NotePreparation.prepare(receipt.data, name: "receipt.PDF"), PreparedNoteFile(data: receipt.data, name: "receipt.pdf", type: .applicationPdf))
        XCTAssertThrowsError(try NotePreparation.prepare(Data("just text".utf8), name: "notes.txt")) { error in
            XCTAssertEqual((error as? NoteFileError)?.problem, .type)
        }
        var big = Data("%PDF-1.4\n".utf8)
        big.append(Data(count: ParcelNoteLimits.fileMaxBytes))
        XCTAssertThrowsError(try NotePreparation.prepare(big, name: "big.pdf")) { error in
            XCTAssertEqual(error as? NoteFileError, NoteFileError(problem: .tooBig, size: big.count))
        }
    }

    func testAPhotoShrinksToFit2560PixelsAndAScreenshotStaysPNG() throws {
        let small = try image(width: 800, height: 600, as: .jpeg)
        let kept = try NotePreparation.prepare(small, name: "box.jpg")
        XCTAssertEqual(kept.data, small)
        XCTAssertEqual([kept.width, kept.height], [800, 600])

        let large = try NotePreparation.prepare(try image(width: 4_000, height: 3_000, as: .jpeg), name: "large.jpg")
        XCTAssertEqual(large.type, .imageJpeg)
        XCTAssertEqual([large.width, large.height], [2_560, 1_920])

        let screenshot = try NotePreparation.prepare(try image(width: 3_000, height: 1_000, as: .png), name: "Screenshot.png")
        XCTAssertEqual(screenshot.type, .imagePng)
        XCTAssertEqual(screenshot.name, "Screenshot.png")
        XCTAssertEqual(screenshot.width, 2_560)
    }

    func testAHEICPhotoBecomesAJPEGOnTheDevice() throws {
        let heic: Data
        do { heic = try image(width: 1_200, height: 900, as: .heic) } catch { throw XCTSkip("This simulator writes no HEIC") }
        let prepared = try NotePreparation.prepare(heic, name: "IMG_0042.HEIC")
        XCTAssertEqual(prepared.type, .imageJpeg)
        XCTAssertEqual(prepared.name, "IMG_0042.jpg")
        XCTAssertTrue(prepared.data.starts(with: [0xFF, 0xD8]))
        XCTAssertEqual([prepared.width, prepared.height], [1_200, 900])
    }

    func testTheDevicesFilesKeepTheLimitsOfAnAccount() throws {
        let store = files()
        for index in 0..<5 { try store.add(PreparedNoteFile(data: pdf().data, name: "Receipt \(index).pdf", type: .applicationPdf), to: "link-a") }
        XCTAssertThrowsError(try store.add(pdf(), to: "link-a")) { XCTAssertEqual(($0 as? NoteFileError)?.problem, .parcelFull) }
        // Another parcel has room of its own.
        XCTAssertNoThrow(try store.add(pdf(), to: "link-b"))

        var tooBig = pdf()
        tooBig.data.append(Data(count: ParcelNoteLimits.fileMaxBytes))
        XCTAssertThrowsError(try store.add(tooBig, to: "link-b")) { XCTAssertEqual(($0 as? NoteFileError)?.problem, .tooBig) }

        // A device short of room says so.
        let full = files(freeSpace: { 1_000 })
        XCTAssertThrowsError(try full.add(pdf(), to: "link-a")) { XCTAssertEqual(($0 as? NoteFileError)?.problem, .deviceFull) }
    }

    func testTheDevicesFilesSurviveARelaunchAndForgettingAParcelDeletesThem() throws {
        let root = FileManager.default.temporaryDirectory.appending(path: "NoteFilesTests-\(UUID().uuidString)", directoryHint: .isDirectory)
        let store = files("relaunch", root: root)
        let receipt = try store.add(pdf(), to: "link-a", now: Date(timeIntervalSince1970: 1_000))
        let photo = try store.add(PreparedNoteFile(data: try image(width: 40, height: 40, as: .jpeg), name: "Box.jpg", type: .imageJpeg,
                                                   width: 40, height: 40), to: "link-a", now: Date(timeIntervalSince1970: 2_000))
        try store.add(pdf(), to: "link-b")

        let again = LocalNoteFiles(space: store.space, root: root)
        XCTAssertEqual(again.of("link-a").map(\.id), [receipt.id, photo.id])
        XCTAssertEqual(again.data(of: receipt.id), pdf().data)
        // Each file has an address on this device, which opens wherever the app's container is now.
        let listed = try XCTUnwrap(again.packageFiles(of: "link-a"))
        XCTAssertNil(listed[0].thumbnailURL)
        XCTAssertEqual(listed[1].thumbnailURL, listed[1].url)
        let address = try XCTUnwrap(LocalNoteFiles.resolve(listed[0].url, apiBase: URL(string: "https://peek.test")!))
        XCTAssertEqual(try Data(contentsOf: address), pdf().data)
        XCTAssertEqual(LocalNoteFiles.resolve("/api/files/x?v=thumb", apiBase: URL(string: "https://peek.test")!)?.absoluteString,
                       "https://peek.test/api/files/x?v=thumb")
        XCTAssertNil(LocalNoteFiles.resolve("\(LocalNoteFiles.scheme):\(store.space)/../index.json", apiBase: URL(string: "https://peek.test")!))

        again.forget("link-a")
        XCTAssertEqual(again.of("link-a"), [])
        XCTAssertFalse(FileManager.default.fileExists(atPath: address.path))
        XCTAssertEqual(LocalNoteFiles(space: store.space, root: root).all.map(\.key), ["link-b"])
    }

    func testFilesHandedOverToAnAccountStayUntilTheyArriveEvenWhenTheLinkIsForgotten() throws {
        let store = files()
        try store.add(pdf(), to: "link-a")
        let packageID = UUID()
        XCTAssertEqual(store.handOver("link-a", to: packageID), 1)
        XCTAssertEqual(store.of("link-a"), [])
        XCTAssertEqual(store.kept.map(\.packageID), [packageID])
        store.forget("link-a")
        store.forgetAll()
        XCTAssertEqual(store.kept.count, 1)
        store.remove(Set(store.kept.map(\.id)))
        XCTAssertEqual(store.all, [])
    }

    /// A kept file the service will never take leaves the device; one the account has no room for waits a day, after a
    /// relaunch too; any other failure is tried again at the next start (the web's `sendKeptNoteFiles`).
    func testAKeptFileTheServiceRefusesForGoodLeavesAndOneWithNoRoomWaitsADay() async throws {
        let root = FileManager.default.temporaryDirectory.appending(path: "NoteFilesTests-\(UUID().uuidString)", directoryHint: .isDirectory)
        let store = files("kept", root: root)
        var statuses = ["Gone.pdf": 404, "Big.pdf": 413, "Type.pdf": 415, "Full.pdf": 409, "Down.pdf": 503]
        for name in statuses.keys.sorted() {
            try store.add(PreparedNoteFile(data: pdf().data, name: name, type: .applicationPdf), to: "link-\(name)")
            store.handOver("link-\(name)", to: UUID())
        }
        var offered: [String] = []
        func send(_ packageID: UUID, _ file: PreparedNoteFile) async throws {
            offered.append(file.name)
            if let status = statuses[file.name] { throw NoteFileError(problem: .upload(status: status, code: nil), status: status) }
        }
        let start = Date(timeIntervalSince1970: 1_800_000_000)

        let first = await store.sendKept(account: nil, now: start, send)
        XCTAssertEqual(first, 0)
        XCTAssertEqual(offered.count, 5)
        XCTAssertEqual(store.kept.map(\.name).sorted(), ["Down.pdf", "Full.pdf"])

        // Relaunched an hour later: the one with no room waits, the other is offered again.
        let again = LocalNoteFiles(space: store.space, root: root)
        offered = []
        let soon = await again.sendKept(account: nil, now: start.addingTimeInterval(3_600), send)
        XCTAssertEqual(soon, 0)
        XCTAssertEqual(offered, ["Down.pdf"])

        // A day later both go, and leave the device.
        statuses = [:]
        offered = []
        let later = await again.sendKept(account: nil, now: start.addingTimeInterval(25 * 3_600), send)
        XCTAssertEqual(later, 2)
        XCTAssertEqual(offered.sorted(), ["Down.pdf", "Full.pdf"])
        XCTAssertEqual(LocalNoteFiles(space: store.space, root: root).all, [])
    }

    /// A file the account had no room for waits a day, then two, four, eight and sixteen, after a relaunch too; refused a
    /// sixth time, a month on, it leaves the device instead of ten megabytes going out for good.
    func testAKeptFileWithNoRoomWaitsLongerEachTimeAndLeavesAfterAMonth() async throws {
        let root = FileManager.default.temporaryDirectory.appending(path: "NoteFilesTests-\(UUID().uuidString)", directoryHint: .isDirectory)
        let store = files("full", root: root)
        try store.add(PreparedNoteFile(data: pdf().data, name: "Full.pdf", type: .applicationPdf), to: "link-full")
        store.handOver("link-full", to: UUID())
        var offered = 0
        func send(_ packageID: UUID, _ file: PreparedNoteFile) async throws {
            offered += 1
            throw NoteFileError(problem: .upload(status: 409, code: .accountFilesFull), status: 409)
        }
        var now = Date(timeIntervalSince1970: 1_800_000_000)
        _ = await store.sendKept(account: nil, now: now, send)
        XCTAssertEqual(offered, 1)
        for days in [1.0, 2, 4, 8] {
            // Not before its wait is over, a relaunch or not.
            _ = await LocalNoteFiles(space: store.space, root: root).sendKept(account: nil, now: now.addingTimeInterval(days * 86_400 - 3_600), send)
            XCTAssertEqual(offered, Int(log2(days)) + 1, "offered again before \(days) days")
            now = now.addingTimeInterval(days * 86_400 + 60)
            _ = await LocalNoteFiles(space: store.space, root: root).sendKept(account: nil, now: now, send)
            XCTAssertEqual(offered, Int(log2(days)) + 2)
            XCTAssertEqual(LocalNoteFiles(space: store.space, root: root).kept.count, 1)
        }
        now = now.addingTimeInterval(16 * 86_400 + 60)
        _ = await LocalNoteFiles(space: store.space, root: root).sendKept(account: nil, now: now, send)
        XCTAssertEqual(offered, 6)
        XCTAssertEqual(LocalNoteFiles(space: store.space, root: root).all, [])
    }

    /// A file waits for the account that kept its parcel: another signed in meanwhile neither sends it nor, told that the
    /// parcel is none of its own, deletes it. One handed over by an earlier version, without an account, goes to the next.
    func testAKeptFileWaitsForTheAccountThatKeptItsParcel() async throws {
        let store = files()
        let alex = UUID(), sam = UUID()
        try store.add(PreparedNoteFile(data: pdf().data, name: "Alex.pdf", type: .applicationPdf), to: "link-alex")
        try store.add(PreparedNoteFile(data: pdf().data, name: "Earlier.pdf", type: .applicationPdf), to: "link-earlier")
        store.handOver("link-alex", to: UUID(), account: alex)
        store.handOver("link-earlier", to: UUID())
        var offered: [String] = []
        func gone(_ packageID: UUID, _ file: PreparedNoteFile) async throws {
            offered.append(file.name)
            throw NoteFileError(problem: .upload(status: 404, code: nil), status: 404)
        }
        _ = await store.sendKept(account: sam, gone)
        XCTAssertEqual(offered, ["Earlier.pdf"])
        XCTAssertEqual(store.kept.map(\.name), ["Alex.pdf"])
        offered = []
        let sent = await store.sendKept(account: alex) { _, file in offered.append(file.name) }
        XCTAssertEqual(sent, 1)
        XCTAssertEqual(offered, ["Alex.pdf"])
        XCTAssertEqual(store.kept, [])
    }

    // MARK: - The demo

    func testTheDemosRecordCarriesANoteWithAReceiptAndAPhotoInTheDemosLanguage() throws {
        let suite = "ParcelNoteTests.\(UUID().uuidString)"
        let defaults = try XCTUnwrap(UserDefaults(suiteName: suite))
        defer { defaults.removePersistentDomain(forName: suite) }
        var language = AppLanguage.en
        let demo = DemoRepository(defaults: defaults, language: { language }, noteFiles: files("demo"))

        let noted = try XCTUnwrap(demo.list().first { $0.trackingNumber == DemoNote.parcel })
        XCTAssertEqual(noted.note, DemoNote.text[.en])
        XCTAssertEqual(noted.files?.map(\.name), ["Receipt.pdf", "Photo of the box.jpg"])
        XCTAssertEqual(demo.list().filter(\.hasNote).count, 1)

        language = .fr
        XCTAssertEqual(demo.list().first { $0.id == noted.id }?.note, DemoNote.text[.fr])

        // Changed, it stays as written; a file removed is gone, and the demo's reset brings them all back.
        let changed = try demo.setNote(id: noted.id, note: "  Gift for Sam  ")
        XCTAssertEqual(changed.note, "Gift for Sam")
        let fewer = try demo.removeFile(id: noted.id, fileID: try XCTUnwrap(noted.files?.first?.id))
        XCTAssertEqual(fewer.files?.map(\.name), ["Photo of the box.jpg"])
        let more = try demo.addFile(id: noted.id, pdf())
        XCTAssertEqual(more.files?.count, 2)
        XCTAssertNil(try demo.setNote(id: noted.id, note: " ").note)

        demo.reset()
        language = .en
        let reset = try XCTUnwrap(demo.list().first { $0.trackingNumber == DemoNote.parcel })
        XCTAssertEqual(reset.note, DemoNote.text[.en])
        XCTAssertEqual(reset.files?.map(\.name), ["Receipt.pdf", "Photo of the box.jpg"])
        XCTAssertEqual(demo.noteFiles.all.count, 2)
    }

    func testTheDemosReceiptIsAPDFAndItsPhotoAJPEG() throws {
        let files = DemoNote.files()
        XCTAssertEqual(files.map(\.type), [.applicationPdf, .imageJpeg])
        XCTAssertNoThrow(try NotePreparation.prepare(files[0].data, name: files[0].name))
        let photo = try NotePreparation.prepare(files[1].data, name: files[1].name)
        XCTAssertEqual([photo.width, photo.height], [400, 400])
    }

    // MARK: - Drawn

    func testTheNoteMenuItemSitsRightUnderTheNameAndReadsEditOnceThereIsANote() {
        let plain = parcel(label: "Lamp")
        let noted = parcel(label: "Records", note: "Door code 4521")
        XCTAssertEqual(ParcelMenuItem.menu(for: plain, onCard: false, notes: true)[0].prefix(2), [.rename, .note(edit: false)])
        XCTAssertEqual(ParcelMenuItem.menu(for: noted, onCard: true, notes: true)[1].prefix(2), [.rename, .note(edit: true)])
        XCTAssertEqual(ParcelMenuItem.menu(for: noted, onCard: false, frozen: true, notes: true)[0].prefix(2), [.rename, .note(edit: true)])
        XCTAssertFalse(ParcelMenuItem.menu(for: noted, onCard: false).joined().contains(.note(edit: true)))
        XCTAssertEqual(ParcelMenuItem.note(edit: false).titleKey, "note.add")
        XCTAssertEqual(ParcelMenuItem.note(edit: true).titleKey, "note.edit")
        XCTAssertNil(ParcelMenuItem.note(edit: true).shortcut)
        XCTAssertTrue(ParcelMenu.items(for: noted, reader: false, notes: true).joined().contains(.note(edit: true)))
    }

    func testAFilesProblemsAndSizesReadAsTheWebSaysThem() {
        let localizer = Localizer()
        let previous = localizer.language
        defer { localizer.language = previous }
        localizer.language = .en
        XCTAssertEqual(localizer.noteFileLine(.tooBig, name: "Return label.pdf", size: 24 * 1_048_576),
                       "Return label.pdf is 24 MB. Files can be up to 10 MB.")
        XCTAssertEqual(localizer.megabytes(1_572_864), "1.5 MB")
        XCTAssertEqual(localizer.noteFileLine(.failed, name: "Receipt.jpg", size: nil), "Couldn’t add Receipt.jpg.")
        XCTAssertEqual(localizer.noteFileLine(.parcelFull, name: "", size: nil), "A parcel holds up to 5 photos or files.")
        XCTAssertEqual(NoteFileName.title("Receipt.pdf"), "Receipt")
        XCTAssertEqual(NoteFileName.title(".pdf"), ".pdf")
        let receipt = PackageFile(id: UUID(), name: "Receipt.pdf", contentType: .applicationPdf, size: 10, createdAt: "2026-11-01T08:00:00Z",
                                  url: "/api/files/x", expiresAt: "2026-11-01T09:00:00Z")
        XCTAssertEqual(localizer.noteFileLabel(receipt), "Receipt, PDF")
        XCTAssertEqual(localizer.text("note.left.many", ["count": 1]), "1 character left")
        XCTAssertEqual(localizer.text("note.left.many", ["count": 40]), "40 characters left")
        localizer.language = .fr
        XCTAssertTrue(localizer.megabytes(1_572_864).hasPrefix("1,5"))
    }

    /// The card, a list name with its mark and a whole list card, at a narrow and a wide phone, in light and dark, at the
    /// default and an accessibility text size: they fit their width, the note shows four lines and then More, and the mark is drawn.
    func testTheNoteCardAndAMarkedNameFitInLightAndDarkAtEveryTextSize() throws {
        let localizer = Localizer()
        let previous = localizer.language
        defer { localizer.language = previous }
        localizer.language = .en
        let short = "From Mamie, for Léa’s birthday on Saturday. Hide it in the top cupboard until then."
        let long = Array(repeating: short + " The receipt is at www.example.com/orders.", count: 8).joined(separator: " ")
        let files = [
            PackageFile(id: UUID(), name: "Receipt.pdf", contentType: .applicationPdf, size: 10, createdAt: "2026-11-01T08:00:00Z",
                        url: "/api/files/a", expiresAt: "2026-11-01T09:00:00Z"),
            PackageFile(id: UUID(), name: "Photo.jpg", contentType: .imageJpeg, size: 10, createdAt: "2026-11-01T08:00:00Z",
                        url: "/api/files/b", thumbnailURL: "/api/files/b", expiresAt: "2026-11-01T09:00:00Z"),
        ]
        for scheme in [ColorScheme.light, .dark] {
            for size in [DynamicTypeSize.large, .accessibility3] {
                for width in [CGFloat(288), 358] {
                    let label = "\(Int(width))-\(scheme == .dark ? "dark" : "light")-\(size == .large ? "default" : "ax3")"
                    func card(_ text: String) -> some View {
                        ParcelNoteCard(text: text, files: files, fileURL: { _ in nil }, edit: {}, open: { _ in })
                    }
                    let shortCard = try render(card(short), width: width, scheme: scheme, size: size, localizer: localizer, name: "note-card-\(label)")
                    let longCard = try render(card(long), width: width, scheme: scheme, size: size, localizer: localizer, name: "note-card-long-\(label)")
                    XCTAssertEqual(shortCard.width, Int(width) * 2, label)
                    XCTAssertEqual(longCard.width, Int(width) * 2, label)
                    // Four lines at the reader's size, then More: a long note's card is never much taller than four lines'.
                    let line = Double(try render(Text(verbatim: "Line").font(.body).fixedSize(), width: nil, scheme: scheme, size: size,
                                                 localizer: localizer, name: nil).height) / 2
                    let words = try render(NoteWords(text: long), width: width - 36, scheme: scheme, size: size, localizer: localizer, name: nil)
                    XCTAssertLessThanOrEqual(Double(words.height) / 2, line * 4 + 56, label)
                    XCTAssertGreaterThanOrEqual(Double(words.height) / 2, line * 3.5, label)
                    XCTAssertGreaterThanOrEqual(longCard.height, shortCard.height, label)

                    // What the shop's email said, at the top of the card: with the reader's words, alone, and with Keep
                    // waiting for a deleted note's Undo. As wide as the card, and taller than the words alone.
                    func emailCard(_ text: String, keeps: Bool = true) -> some View {
                        ParcelNoteCard(text: text, files: [], fileURL: { _ in nil }, edit: {}, open: { _ in },
                                       emailNote: emailNote, keepsEmailNote: keeps, changeEmailNote: { _ in })
                    }
                    let emailed = try render(emailCard(short), width: width, scheme: scheme, size: size, localizer: localizer,
                                             name: "note-card-email-\(label)")
                    let emailOnly = try render(emailCard(""), width: width, scheme: scheme, size: size, localizer: localizer,
                                               name: "note-card-email-only-\(label)")
                    let waiting = try render(emailCard(short, keeps: false), width: width, scheme: scheme, size: size, localizer: localizer, name: nil)
                    let wordsOnly = try render(ParcelNoteCard(text: short, files: [], fileURL: { _ in nil }, edit: {}, open: { _ in }),
                                               width: width, scheme: scheme, size: size, localizer: localizer, name: nil)
                    XCTAssertEqual(emailed.width, Int(width) * 2, label)
                    XCTAssertEqual(emailOnly.width, Int(width) * 2, label)
                    XCTAssertGreaterThan(emailed.height, wordsOnly.height, label)
                    XCTAssertGreaterThan(emailed.height, emailOnly.height, label)
                    XCTAssertEqual(waiting.height, emailed.height, label)
                    XCTAssertNotEqual(waiting.pixels, emailed.pixels, "Keep shows it waits: \(label)")

                    // The line on a code from an email no carrier has confirmed, at the top: alone, which makes the card,
                    // and above what the email said and the reader's words. As wide as the card, and taller with it.
                    let verifyOnly = try render(ParcelNoteCard(text: "", files: [], fileURL: { _ in nil }, edit: {}, open: { _ in }, toVerify: true),
                                                width: width, scheme: scheme, size: size, localizer: localizer, name: "note-card-to-verify-\(label)")
                    let verifyEmailed = try render(ParcelNoteCard(text: short, files: [], fileURL: { _ in nil }, edit: {}, open: { _ in },
                                                                  emailNote: emailNote, keepsEmailNote: true, changeEmailNote: { _ in }, toVerify: true),
                                                   width: width, scheme: scheme, size: size, localizer: localizer, name: "note-card-to-verify-email-\(label)")
                    let titleOnly = try render(ParcelNoteCard(text: "", files: [], fileURL: { _ in nil }, edit: {}, open: { _ in }),
                                               width: width, scheme: scheme, size: size, localizer: localizer, name: nil)
                    XCTAssertEqual(verifyOnly.width, Int(width) * 2, label)
                    XCTAssertEqual(verifyEmailed.width, Int(width) * 2, label)
                    XCTAssertGreaterThan(verifyOnly.height, titleOnly.height, label)
                    XCTAssertGreaterThan(verifyEmailed.height, emailed.height, label)

                    // The name of a card in the list: the mark is drawn after it, in the name's font, and the name is never cut.
                    func name(_ noted: Bool) -> some View {
                        ParcelNoteMark.name("Birthday gift for Léa and Sam", noted: noted, tint: .black)
                            .font(.headline.weight(.semibold))
                            .foregroundStyle(.black)
                            .fixedSize(horizontal: false, vertical: true)
                            .frame(maxWidth: .infinity, alignment: .leading)
                    }
                    let marked = try render(name(true), width: width - 30, scheme: scheme, size: size, localizer: localizer,
                                            name: "note-mark-\(label)", ground: .white)
                    let plain = try render(name(false), width: width - 30, scheme: scheme, size: size, localizer: localizer, name: nil, ground: .white)
                    XCTAssertGreaterThanOrEqual(marked.height, plain.height, label)
                    XCTAssertNotEqual(ink(marked), ink(plain), label)

                    // A whole card of the list, with and without its note: as wide as the list, and the noted one carries the mark.
                    let notedCard = try render(ParcelListCardPicture(parcel: parcel(label: "Birthday gift", note: short)), width: width,
                                               scheme: scheme, size: size, localizer: localizer, name: "list-card-\(label)")
                    let plainCard = try render(ParcelListCardPicture(parcel: parcel(label: "Birthday gift")), width: width,
                                               scheme: scheme, size: size, localizer: localizer, name: nil)
                    XCTAssertEqual(notedCard.width, Int(width) * 2, label)
                    XCTAssertGreaterThanOrEqual(notedCard.height, plainCard.height, label)
                    XCTAssertNotEqual(notedCard.pixels, plainCard.pixels, label)

                    // Searched for a word of the note, the card shows the note's few words on one more line, still as
                    // wide as the list.
                    let searchedCard = try render(ParcelListCardPicture(parcel: parcel(label: "Birthday gift", note: long), search: "cupboard"),
                                                  width: width, scheme: scheme, size: size, localizer: localizer, name: "list-card-searched-\(label)")
                    XCTAssertEqual(searchedCard.width, Int(width) * 2, label)
                    XCTAssertGreaterThan(searchedCard.height, notedCard.height, label)
                }
            }
        }
    }

    /// The mark keeps to the name's last word: where the name just fits one line, the word goes onto the next with it.
    func testTheMarkNeverWrapsOntoALineAlone() throws {
        let localizer = Localizer()
        func name(_ noted: Bool) -> some View {
            ParcelNoteMark.name("Birthday gift", noted: noted, tint: .black).font(.headline).foregroundStyle(.black)
        }
        let plain = try render(name(false).fixedSize(), width: nil, scheme: .light, size: .large, localizer: localizer, name: nil, ground: .white)
        let mark = try render(Text(Image(systemName: ParcelNoteMark.symbol)).font(.headline).foregroundStyle(.black).fixedSize(), width: nil,
                              scheme: .light, size: .large, localizer: localizer, name: nil, ground: .white)
        let width = CGFloat(plain.width) / 2 + 1
        let wrapped = try render(name(true).fixedSize(horizontal: false, vertical: true).frame(width: width, alignment: .leading), width: nil,
                                 scheme: .light, size: .large, localizer: localizer, name: "note-mark-wrapped", ground: .white)
        XCTAssertGreaterThan(wrapped.height, plain.height + plain.height / 2, "the marked name takes two lines")
        let secondLine = inkSpan(wrapped, rows: wrapped.height / 2 + wrapped.height / 8..<wrapped.height)
        XCTAssertGreaterThan(secondLine, inkSpan(mark, rows: 0..<mark.height) * 2, "the last word goes along with the mark")

        // A note with files is marked with a paperclip instead.
        let clipped = try render(ParcelNoteMark.name("Birthday gift", noted: true, files: true, tint: .black).font(.headline)
            .foregroundStyle(.black).fixedSize(), width: nil, scheme: .light, size: .large, localizer: localizer, name: "note-mark-files", ground: .white)
        let noted = try render(name(true).fixedSize(), width: nil, scheme: .light, size: .large, localizer: localizer, name: nil, ground: .white)
        XCTAssertNotEqual(clipped.pixels, noted.pixels)
    }

    /// The note, its files and what the shop's email said stay on the parcel's page: the widgets' snapshot, Siri's and
    /// Shortcuts' answers and a shared link carry none of them.
    @MainActor func testTheNoteNeverReachesTheWidgetsSiriOrASharedLink() async throws {
        let localizer = Localizer()
        let previous = localizer.language
        defer { localizer.language = previous }
        localizer.language = .en
        let now = try XCTUnwrap(DateParser.date("2026-11-02T09:00:00Z"))
        let file = PackageFile(id: UUID(), name: "Doorcode-receipt.pdf", contentType: .applicationPdf, size: 10,
                               createdAt: "2026-11-01T08:00:00Z", url: "/api/files/a", expiresAt: "2026-11-02T10:00:00Z")
        var noted = parcel(label: "Records", note: "Door code 4521", files: [file])
        noted.emailNote = EmailNote(items: [EmailNoteItemsItem(name: "Example wool socks", quantity: 2, variant: "Forest Green")],
                                    order: "EX-1042", pickupCode: "4521", returnCode: "RT-77")
        noted.trackingEvents = [TrackingEvent(id: UUID(), packageID: noted.id, stage: .inTransit, description: "In transit",
                                              location: nil, occurredAt: "2026-11-01T18:00:00Z")]
        func carriesNone(_ text: String, _ what: String) {
            XCTAssertFalse(text.contains("4521"), what)
            XCTAssertFalse(text.contains("Doorcode"), what)
            XCTAssertFalse(text.contains("/api/files"), what)
            for said in ["Example wool socks", "Forest Green", "EX-1042", "RT-77"] { XCTAssertFalse(text.contains(said), what) }
        }

        let published = ParcelStore.widgetDeliveries(of: [noted], localizer: localizer, now: now)
        XCTAssertEqual(published.map(\.label), ["Records"])
        let snapshot = DeliveryWidgetSnapshot(generatedAt: now, languageCode: "en", parcels: published)
        carriesNone(String(decoding: try JSONEncoder().encode(snapshot), as: UTF8.self), "widget snapshot")
        let answer = NextDeliveryAnswer.text(snapshot: snapshot, copy: ExtensionLocalizer(languageCode: "en"), now: now)
        XCTAssertTrue(answer.contains("Records"), answer)
        carriesNone(answer, "Siri")

        // A widget's parcel has no place for a note or a file.
        let fields = Mirror(reflecting: published[0]).children.compactMap(\.label)
        XCTAssertFalse(fields.contains { $0.localizedCaseInsensitiveContains("note") || $0.localizedCaseInsensitiveContains("file") },
                       "\(fields)")

        // A shared link and a gift: the address and what goes to the service hold the name and the gift's own words alone.
        var sent: [ParcelShareModel.Settings] = []
        let share = ParcelShareModel(parcelID: noted.id, name: noted.label, client: ParcelShareModel.Client(
            current: { nil },
            share: { settings in
                sent.append(settings)
                return ParcelShare(id: "g8Rn3yJe2SuX", showNumber: settings.showNumber, gift: settings.gift,
                                   createdAt: "2026-11-02T09:00:00.000Z", giftWords: settings.giftWords)
            },
            stop: {}), notes: ParcelShareNotes(defaults: UserDefaults(suiteName: "ParcelNoteTests.\(UUID().uuidString)")!),
            baseURL: URL(string: "https://peektracker.com")!)
        await share.load()
        share.words.name = true
        let handed = await share.addressToHandOut()
        let address = try XCTUnwrap(handed)
        XCTAssertEqual(address.absoluteString, "https://peektracker.com/p/g8Rn3yJe2SuX#n=Records")
        await share.set(.gift, to: true)
        share.words.note = "Happy birthday"
        share.words.early = true
        let handedGift = await share.addressToHandOut()
        let gift = try XCTUnwrap(handedGift)
        carriesNone(gift.absoluteString, "gift address")
        for settings in sent {
            carriesNone(String(decoding: try JSONEncoder().encode(ShareParcelRequest(showNumber: settings.showNumber, gift: settings.gift,
                                                                                     giftWords: settings.giftWords)), as: UTF8.self),
                        "share request")
        }
        XCTAssertEqual(sent.last?.giftWords?.note, "Happy birthday")
    }

    private struct Drawn: Equatable {
        let width: Int
        let height: Int
        let pixels: [UInt8]
    }

    /// Draws a view at twice the scale, keeps the picture with the test's results, and returns its pixels.
    private func render(_ view: some View, width: CGFloat?, scheme: ColorScheme, size: DynamicTypeSize, localizer: Localizer,
                        name: String?, ground: Color = Brand.paper) throws -> Drawn {
        let content = view
            .frame(width: width)
            .background(ground)
            .environmentObject(localizer)
            .environment(\.dynamicTypeSize, size)
            .environment(\.colorScheme, scheme)
        let renderer = ImageRenderer(content: content)
        renderer.scale = 2
        // Drawn once, the note learns whether it runs past four lines; drawn again, it shows More.
        _ = renderer.cgImage
        RunLoop.main.run(until: Date().addingTimeInterval(0.05))
        renderer.proposedSize = ProposedViewSize(width: width, height: nil)
        let image = try XCTUnwrap(renderer.cgImage)
        if let name {
            let attachment = XCTAttachment(image: UIImage(cgImage: image))
            attachment.name = name
            attachment.lifetime = .keepAlways
            add(attachment)
        }
        var pixels = [UInt8](repeating: 0, count: image.width * image.height * 4)
        let context = try XCTUnwrap(CGContext(data: &pixels, width: image.width, height: image.height, bitsPerComponent: 8,
                                              bytesPerRow: image.width * 4, space: CGColorSpaceCreateDeviceRGB(),
                                              bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue))
        context.draw(image, in: CGRect(x: 0, y: 0, width: image.width, height: image.height))
        return Drawn(width: image.width, height: image.height, pixels: pixels)
    }

    /// The dark pixels of a picture drawn in black on white.
    private func ink(_ drawn: Drawn) -> Int {
        stride(from: 0, to: drawn.pixels.count, by: 4).reduce(0) { $0 + (drawn.pixels[$1] < 128 ? 1 : 0) }
    }

    /// How wide the ink runs across the given rows, counted from the top.
    private func inkSpan(_ drawn: Drawn, rows: Range<Int>) -> Int {
        var first = Int.max, last = -1
        for row in rows where row >= 0 && row < drawn.height {
            for column in 0..<drawn.width where drawn.pixels[(row * drawn.width + column) * 4] < 128 {
                first = min(first, column)
                last = max(last, column)
            }
        }
        return last < first ? 0 : last - first
    }
}
