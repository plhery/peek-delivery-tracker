import Foundation

/// The answer of `/api/account/inbox`, read leniently: an email whose result this app doesn't know yet, which a newer
/// server may send, drops out of the list instead of failing the whole page, and so does a confirmation it can't read.
struct AddByEmailOffer: Decodable {
    let value: AddByEmailResponse

    static func decode(_ data: Data) throws -> AddByEmailResponse {
        do { return try JSONDecoder.deliveryTracker.decode(Self.self, from: data).value }
        catch { throw DeliveryAPIError.invalidResponse }
    }

    private enum Keys: String, CodingKey { case inbox, dailyLimit }

    init(from decoder: any Decoder) throws {
        let container = try decoder.container(keyedBy: Keys.self)
        value = AddByEmailResponse(
            inbox: try container.decodeIfPresent(Inbox.self, forKey: .inbox)?.value,
            dailyLimit: try container.decode(Int.self, forKey: .dailyLimit)
        )
    }

    private struct Inbox: Decodable {
        let value: AddByEmail

        private enum Keys: String, CodingKey {
            case address, createdAt, usedToday, lastMailAt, lastResult, lastAdded, recent, confirmation, notify, emailNotes
        }

        init(from decoder: any Decoder) throws {
            let container = try decoder.container(keyedBy: Keys.self)
            value = AddByEmail(
                address: try container.decode(String.self, forKey: .address),
                createdAt: try container.decode(String.self, forKey: .createdAt),
                usedToday: try container.decode(Int.self, forKey: .usedToday),
                lastMailAt: try container.decodeIfPresent(String.self, forKey: .lastMailAt),
                lastResult: try? container.decodeIfPresent(AddByEmailResult.self, forKey: .lastResult),
                lastAdded: try container.decodeIfPresent(Int.self, forKey: .lastAdded),
                recent: (try container.decodeIfPresent([Known<AddByEmailEntry>].self, forKey: .recent) ?? []).compactMap(\.value),
                confirmation: try? container.decodeIfPresent(ForwardingConfirmation.self, forKey: .confirmation),
                notify: try? container.decodeIfPresent(Bool.self, forKey: .notify),
                emailNotes: try? container.decodeIfPresent(Bool.self, forKey: .emailNotes)
            )
        }
    }

    /// A value of a list that may be one this app can't read: nil, where the list would otherwise fail.
    private struct Known<Value: Decodable>: Decodable {
        let value: Value?
        init(from decoder: any Decoder) throws { value = try? Value(from: decoder) }
    }
}

extension ForwardingConfirmation {
    /// The mail service that sent it, whose steps are the ones to finish. A server from before it said so sent Gmail's.
    var mailService: MailService { service == MailService.icloud.rawValue ? .icloud : .gmail }
}

extension AddByEmail {
    /// How many of the last emails the page lists.
    static let emailsShown = 5

    /// The last emails, newest first. A mailbox from before they were kept shows its one last email.
    var recentEmails: [AddByEmailEntry] {
        if !recent.isEmpty { return Array(recent.prefix(Self.emailsShown)) }
        guard let lastMailAt, let lastResult else { return [] }
        return [AddByEmailEntry(at: lastMailAt, sender: "", result: lastResult, added: lastAdded ?? 0)]
    }

    /// Whether each parcel an email adds is notified: on unless switched off, which a server before the switch doesn't
    /// say.
    var notifies: Bool { notify ?? true }

    /// Whether what an email says goes on its parcel's note: on unless switched off, which a server before the switch
    /// doesn't say.
    var addsEmailNotes: Bool { emailNotes ?? true }
}

extension AddByEmailEntry {
    /// What the email did, in a few words. One that held no number from a shop that shows it only in the reader's
    /// account with it (`account`) says where it is; one whose shop link named no parcel yet says Peek waits for the
    /// shop (`waiting`); one that named only parcels the reader had deleted for good says they were not added again
    /// (`deleted`); a mail service's notice that it now forwards says that (`forwarding`).
    @MainActor func resultText(_ localizer: Localizer) -> String {
        if result == AddByEmailResult.none, waiting == true { return localizer.text("shopWait.status.unnamed") }
        if namedOnlyDeletedParcels { return localizer.text("inbox.result.deleted") }
        if result == .ignored, forwarding == true { return localizer.text("inbox.result.forwarding") }
        if result == AddByEmailResult.none, let account { return localizer.text("inbox.result.account", ["shop": account]) }
        return result == .added
            ? localizer.text("inbox.result.added.many", ["count": added])
            : localizer.text("inbox.result.\(result.rawValue)")
    }

    /// Whether the email held no number and its row doesn't say where it is, which Settings' note then explains.
    var heldNoNumberUnexplained: Bool {
        result == AddByEmailResult.none && account == nil && waiting != true && deleted != true
    }

    /// Whether every parcel the email named was one the reader had deleted for good, so Peek added none of them again.
    var namedOnlyDeletedParcels: Bool { result == AddByEmailResult.none && deleted == true }

    /// Whether the email held no number because Amazon shows it only in the reader's account, which Settings' link to
    /// the Amazon guide then explains where the site serves it.
    var heldNumberInAmazonAccount: Bool { result == AddByEmailResult.none && account == "Amazon" }
}

extension AddByEmailResponse {
    /// Whether the page says how many emails were read today: once half the day's allowance is used.
    var showsUsage: Bool {
        guard let inbox else { return false }
        return inbox.usedToday * 2 >= dailyLimit
    }
}

/// The account's forwarding address, and the changes made to it from Settings. Settings has the row for every account
/// from its first frame (`ParcelStore.offersAccountPages`); only a 404, from a server not set up for adding parcels by
/// email, takes it away.
@MainActor
final class AddByEmailModel: ObservableObject {
    /// How the model reaches the account's address: `ParcelStore.addByEmailClient()`.
    struct Client {
        /// The offer, or nil when the server answers 404: it isn't set up for adding parcels by email.
        var read: @MainActor () async throws -> AddByEmailResponse?
        /// Makes the address, or a new one in its place.
        var open: @MainActor (_ renew: Bool) async throws -> AddByEmailResponse
        /// Turns it off.
        var close: @MainActor () async throws -> Void
        /// Switches the notification of each parcel an email adds on or off.
        var notify: @MainActor (_ on: Bool) async throws -> AddByEmailResponse
        /// Switches on or off what an email says going on its parcel's note.
        var emailNotes: @MainActor (_ on: Bool) async throws -> AddByEmailResponse
    }

    /// The address, or none yet, as the server last answered: nil until it answers, while the page waits for it.
    @Published private(set) var offer: AddByEmailResponse?
    /// The server answered 404: it isn't set up for adding parcels by email, and the row goes until the account changes.
    @Published private(set) var unavailable = false
    /// Whether Settings gave the model an account to read: Add's chip waits for it before it opens the page, which would
    /// otherwise ask before Settings' read and show its spinner (`AddWays`).
    @Published private(set) var configured = false
    @Published private(set) var working = false
    /// Why the last change failed, until the next one.
    @Published private(set) var failure: (any Error)?

    /// How soon a return to Peek reads the offer again: coming back to the app and its window tell of the same return.
    static let rereadAfter: TimeInterval = 2

    private var client: Client?
    private var readAt: Date?
    /// Counts the changes made here: a read that began before one would bring back what it replaced.
    private var changes = 0
    private var reads = 0
    /// The newest read whose answer the model took: an older one answering later is out of date. One cancelled with
    /// the view that asked never answers, so a read begun before it still counts.
    private var applied = 0

    init(client: Client? = nil) { self.client = client }

    /// The account to read, or none. A new account starts with the row, whatever the last one's server answered.
    func configure(_ client: Client?) {
        self.client = client
        configured = client != nil
        changes += 1
        unavailable = false
        if client == nil { offer = nil; failure = nil; readAt = nil }
    }

    /// Reads the offer. A 404 takes the row away; a failure leaves the row and what its page shows.
    func load(now: Date = .now) async {
        guard let client else { offer = nil; return }
        readAt = now
        reads += 1
        let read = reads
        let change = changes
        do {
            let next = try await client.read()
            guard change == changes, read > applied else { return }
            applied = read
            offer = next
            unavailable = next == nil
        } catch {
            // A moment offline doesn't take the row away.
        }
    }

    /// Reads the offer if none has come: the page, opened before it, asks for it again after a read that failed.
    func loadIfMissing(now: Date = .now) async {
        guard offer == nil else { return }
        await load(now: now)
    }

    /// Back in Peek: a mail service's confirmation, sent while the reader was there, shows without opening Settings again.
    func reloadOnReturn(now: Date = .now) async {
        guard let readAt, now.timeIntervalSince(readAt) >= Self.rereadAfter else { return }
        await load(now: now)
    }

    /// Gives the account its address.
    @discardableResult func turnOn() async -> Bool {
        await change { try await $0.open(false) }
    }

    /// A new address in place of the current one, which stops working at once.
    @discardableResult func renew() async -> Bool {
        await change { try await $0.open(true) }
    }

    /// Notifies each parcel an email adds, or stops.
    @discardableResult func setNotify(_ on: Bool) async -> Bool {
        await change { try await $0.notify(on) }
    }

    /// Adds what an email says to its parcel's note, or stops.
    @discardableResult func setEmailNotes(_ on: Bool) async -> Bool {
        await change { try await $0.emailNotes(on) }
    }

    @discardableResult func turnOff() async -> Bool {
        await change { [offer] client in
            try await client.close()
            return offer.map { AddByEmailResponse(inbox: nil, dailyLimit: $0.dailyLimit) }
        }
    }

    private func change(_ operation: (Client) async throws -> AddByEmailResponse?) async -> Bool {
        guard let client, !working else { return false }
        working = true
        failure = nil
        changes += 1
        defer { working = false }
        do {
            let generation = changes
            let next = try await operation(client)
            guard generation == changes else { return false }
            changes += 1
            if let next { offer = next }
            return true
        } catch is CancellationError {
            return false
        } catch {
            failure = error
            return false
        }
    }
}

/// The words a shipping email's subject uses, by the language it is written in, from `shared/email-filter.json`, which
/// the web and Android read too: Settings builds the mail filter of the forwarding steps from them, as the web does
/// (`src/lib/emailFilter.ts`).
struct EmailFilter: Sendable {
    /// The languages a filter can take, in the order they are offered: the file's.
    let languages: [String]
    let words: [String: [String]]
    /// The few words of each language that most shipping subjects hold, the most telling first, for a mail service
    /// whose rule takes its words one at a time.
    let mainWords: [String: [String]]

    static let bundled = Bundle.main.url(forResource: "EmailFilter", withExtension: "json")
        .flatMap { try? Data(contentsOf: $0) }
        .flatMap(EmailFilter.init(data:))
        ?? EmailFilter(languages: [], words: [:], mainWords: [:])

    init(languages: [String], words: [String: [String]], mainWords: [String: [String]]) {
        self.languages = languages
        self.words = words
        self.mainWords = mainWords
    }

    init?(data: Data) {
        struct File: Decodable { let words: [String: [String]]; let mainWords: [String: [String]] }
        guard let file = try? JSONDecoder().decode(File.self, from: data) else { return nil }
        var ordered: [String] = []
        for language in Self.keys(ofObject: "words", in: data) where file.words[language] != nil && !ordered.contains(language) {
            ordered.append(language)
        }
        // A key the reading missed still comes, after the others.
        ordered += file.words.keys.filter { !ordered.contains($0) }.sorted()
        self.init(languages: ordered, words: file.words, mainWords: file.mainWords)
    }

    /// The languages a reader's filter starts with: the one Peek shows, those the device prefers, and English, which
    /// shops and carriers abroad write in. A language tag counts by its language alone, `pt-BR` as `pt`.
    func languages(for tags: [String]) -> [String] {
        var chosen = Set<String>()
        for tag in tags + ["en"] {
            let language = tag.lowercased().split(separator: "-", omittingEmptySubsequences: false).first.map(String.init) ?? ""
            if words[language] != nil { chosen.insert(language) }
        }
        return languages.filter(chosen.contains)
    }

    /// The search Gmail's filter takes for emails written in these languages: one of their words in the subject. A
    /// word two languages share is named once. Empty when no language is chosen.
    func gmailFilter(_ chosen: [String]) -> String {
        var seen = Set<String>()
        var terms: [String] = []
        for language in languages where chosen.contains(language) {
            for word in words[language] ?? [] where seen.insert(word.lowercased()).inserted {
                terms.append(word.contains(" ") ? "\"\(word)\"" : word)
            }
        }
        return terms.isEmpty ? "" : "subject:(\(terms.joined(separator: " OR ")))"
    }

    /// The main words of these languages, for a rule that asks "subject includes". Each language's first word comes
    /// before any second one, so that a reader who stops early has covered every language.
    func subjectWords(_ chosen: [String]) -> [String] {
        let lists = languages.filter(chosen.contains).map { mainWords[$0] ?? [] }
        var seen = Set<String>()
        var result: [String] = []
        var rank = 0
        while lists.contains(where: { rank < $0.count }) {
            for list in lists where rank < list.count {
                let word = list[rank]
                if !word.isEmpty, seen.insert(word.lowercased()).inserted { result.append(word) }
            }
            rank += 1
        }
        return result
    }

    /// The keys of the object `name` at the top of a JSON document, in the order written, which a dictionary doesn't
    /// keep. Only an object's keys are followed by a colon.
    static func keys(ofObject name: String, in data: Data) -> [String] {
        var keys: [String] = []
        var depth = 0
        var inString = false, escaped = false
        var string: [UInt8] = []
        var last: String?, top: String?
        for byte in data {
            if inString {
                if escaped { escaped = false }
                else if byte == UInt8(ascii: "\\") { escaped = true }
                else if byte == UInt8(ascii: "\"") { inString = false; last = String(decoding: string, as: UTF8.self); continue }
                string.append(byte)
                continue
            }
            switch byte {
            case UInt8(ascii: "\""): inString = true; string = []
            case UInt8(ascii: "{"), UInt8(ascii: "["): depth += 1
            case UInt8(ascii: "}"), UInt8(ascii: "]"): depth -= 1
            case UInt8(ascii: ":"):
                if depth == 1 { top = last } else if depth == 2, top == name, let last { keys.append(last) }
            default: break
            }
        }
        return keys
    }
}

/// The mail services Settings has forwarding steps for. `other` is any service whose rules can forward.
enum MailService: String, CaseIterable, Identifiable {
    case gmail, outlook, icloud, yahoo, other

    var id: String { rawValue }

    /// The service's own name, which no language translates; nil for `other`.
    var name: String? {
        switch self {
        case .gmail: "Gmail"
        case .outlook: "Outlook"
        case .icloud: "iCloud"
        case .yahoo: "Yahoo"
        case .other: nil
        }
    }

    /// The services' domains by their name, whatever the country ending: "hotmail.fr", "yahoo.co.uk".
    private static let domainNames: [String: MailService] = [
        "gmail": .gmail, "googlemail": .gmail,
        "outlook": .outlook, "hotmail": .outlook, "live": .outlook, "msn": .outlook,
        "icloud": .icloud,
        "yahoo": .yahoo, "ymail": .yahoo, "rocketmail": .yahoo,
    ]
    private static let iCloudDomains: Set<String> = ["me.com", "mac.com"]

    /// The service an address is most likely read in, by its domain. An address of another domain starts on Gmail,
    /// which carries most of them.
    static func of(_ email: String?) -> MailService {
        let parts = (email ?? "").trimmingCharacters(in: .whitespacesAndNewlines).lowercased()
            .split(separator: "@", omittingEmptySubsequences: false)
        let domain = parts.count > 1 ? String(parts[1]) : ""
        if iCloudDomains.contains(domain) { return .icloud }
        let name = domain.split(separator: ".", omittingEmptySubsequences: false).first.map(String.init) ?? ""
        return domainNames[name] ?? .gmail
    }

    /// Gmail's settings (Settings › See all settings), from which the reader opens Forwarding and POP/IMAP. A link
    /// straight to that tab, or a reload of it, can show the tab without its "Add a forwarding address" button.
    static let gmailSettings = URL(string: "https://mail.google.com/mail/#settings/general")!
    /// Where Outlook.com lists its rules, and iCloud's mail on the web.
    static let outlookRules = URL(string: "https://outlook.live.com/mail/0/options/mail/rules")!
    static let iCloudMail = URL(string: "https://www.icloud.com/mail")!
}
