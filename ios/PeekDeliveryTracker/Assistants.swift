import Foundation
import SwiftUI

/// The answer of `/api/account/assistants`, read leniently: a connection this app can't read, such as a kind or a
/// permission a newer server adds, drops out of the list instead of failing the whole page, and an answer without the
/// notification's choice has it on, as the server starts it.
struct AssistantsOffer: Decodable {
    let value: AssistantsResponse

    static func decode(_ data: Data) throws -> AssistantsResponse {
        do { return try JSONDecoder.deliveryTracker.decode(Self.self, from: data).value }
        catch { throw DeliveryAPIError.invalidResponse }
    }

    private enum Keys: String, CodingKey { case connections, mcpUrl, notifyAdded }

    init(from decoder: any Decoder) throws {
        let container = try decoder.container(keyedBy: Keys.self)
        value = AssistantsResponse(
            connections: (try container.decode([Known].self, forKey: .connections)).compactMap(\.value),
            mcpURL: try container.decode(String.self, forKey: .mcpUrl),
            notifyAdded: try container.decodeIfPresent(Bool.self, forKey: .notifyAdded) ?? true
        )
    }

    private struct Known: Decodable {
        let value: AssistantConnection?
        init(from decoder: any Decoder) throws { value = try? AssistantConnection(from: decoder) }
    }
}

extension AssistantConnection {
    /// What the connection may do, as Settings words it: whether it sees, adds, and edits and archives parcels.
    var scopeKey: String {
        let kinds = [(AssistantScope.parcelsRead, "read"), (.parcelsWrite, "write"), (.parcelsEdit, "edit")]
            .filter { scopes.contains($0.0) }.map(\.1).joined(separator: " ")
        return [
            "read": "assistants.scope.read",
            "write": "assistants.scope.write",
            "edit": "assistants.scope.edit",
            "read write": "assistants.scope.both",
            "read edit": "assistants.scope.readEdit",
            "write edit": "assistants.scope.writeEdit",
            "read write edit": "assistants.scope.all",
        ][kinds] ?? "assistants.scope.read"
    }
}

/// How to add Peek to each assistant, from `shared/assistant-setups.json`, which the website and Android read too: each
/// line is a copy key and the assistant's own names its `{{…}}` stand for, in English as its help pages give them. A
/// setup that connects to peektracker.com, through Peek's listing in the assistant's directory or its Home Assistant
/// integration, says what to do instead on a self-hosted server (`elsewhere`); one without steps there says it can't
/// connect.
struct AssistantSetup: Decodable, Identifiable, Sendable {
    let name: String
    /// The one thing to do, shown under the name.
    let lead: Line?
    /// Which plans and places can.
    let who: Line
    let steps: [Line]
    /// What to do where the steps don't apply.
    let fallback: Line?
    /// The lines in their place on a self-hosted server.
    var elsewhere: Lines? = nil

    var id: String { name }

    /// What a setup says on a self-hosted server.
    struct Lines: Decodable, Sendable {
        let lead: Line?
        let who: Line
        let steps: [Line]
        let fallback: Line?
    }

    /// The steps with signing in to Peek as the one before the last: the assistant asks for it when the connector is
    /// added or first used. A setup without steps has none.
    @MainActor func stepsWithSignIn(_ localizer: Localizer) -> [Line] {
        if steps.isEmpty { return [] }
        let signIn = Line(key: "assistants.setup.signIn", labels: ["allow": .name(localizer.text("assistants.consent.allow"))])
        return steps.dropLast() + [signIn] + steps.suffix(1)
    }

    /// A line's copy key, and what each of its `{{…}}` stands for.
    struct Line: Decodable, Sendable {
        let key: String
        let labels: [String: Label]

        init(key: String, labels: [String: Label] = [:]) {
            self.key = key
            self.labels = labels
        }

        /// Written as `[key]` or `[key, {labels}]`.
        init(from decoder: any Decoder) throws {
            var container = try decoder.unkeyedContainer()
            key = try container.decode(String.self)
            labels = container.isAtEnd ? [:] : try container.decode([String: Label].self)
        }

        /// The line in the reader's language, with the assistant's menus and buttons in bold, its own pages as links
        /// and commands as code, `{{address}}` in them being Peek's address for assistants and `{{origin}}` the
        /// server's own.
        @MainActor func text(_ localizer: Localizer, address: String) -> AttributedString {
            let source = localizer.text(key)
            var result = AttributedString()
            var rest = Substring(source)
            while let open = rest.range(of: "{{"), let close = rest[open.upperBound...].range(of: "}}") {
                result += AttributedString(String(rest[..<open.lowerBound]))
                let name = String(rest[open.upperBound..<close.lowerBound])
                if let label = labels[name] {
                    result += label.text(address: address)
                } else {
                    result += AttributedString(String(rest[open.lowerBound..<close.upperBound]))
                }
                rest = rest[close.upperBound...]
            }
            result += AttributedString(String(rest))
            return result
        }
    }

    /// The events of the pages the setup links to that Peek counts, once each, as `<event>-shown` and `<event>-open`.
    var listingEvents: [String] {
        var events: [String] = []
        for case .link(_, _, let event?) in lines.flatMap(\.labels.values) where !events.contains(event) { events.append(event) }
        return events
    }

    /// The event of the counted page at `url`, if the setup links to one there.
    func listingEvent(for url: URL) -> String? {
        for case .link(_, url, let event?) in lines.flatMap(\.labels.values) { return event }
        return nil
    }

    private var lines: [Line] { [lead, who].compactMap { $0 } + steps + [fallback].compactMap { $0 } }

    /// The name of an assistant's menu or button, a page of its own, or a command to type. A page with an event is
    /// counted as `<event>-shown` and `<event>-open`.
    enum Label: Decodable, Sendable {
        case name(String)
        case link(text: String, url: URL, event: String?)
        case command(String)

        private enum Keys: String, CodingKey { case text, href, event, command }

        init(from decoder: any Decoder) throws {
            if let name = try? decoder.singleValueContainer().decode(String.self) {
                self = .name(name)
                return
            }
            let container = try decoder.container(keyedBy: Keys.self)
            if let command = try container.decodeIfPresent(String.self, forKey: .command) {
                self = .command(command)
            } else if let url = URL(string: try container.decode(String.self, forKey: .href)) {
                self = .link(
                    text: try container.decode(String.self, forKey: .text), url: url,
                    event: try container.decodeIfPresent(String.self, forKey: .event)
                )
            } else {
                throw DecodingError.dataCorruptedError(forKey: .href, in: container, debugDescription: "Invalid link")
            }
        }

        func text(address: String) -> AttributedString {
            switch self {
            case .name(let name):
                var text = AttributedString(name)
                text.inlinePresentationIntent = .stronglyEmphasized
                return text
            case .link(let words, let url, _):
                var text = AttributedString(words)
                text.link = url
                text.underlineStyle = .single
                return text
            case .command(let command):
                var text = AttributedString(command.replacingOccurrences(of: "{{address}}", with: address)
                    .replacingOccurrences(of: "{{origin}}", with: AssistantSetup.serverOrigin(address)))
                text.inlinePresentationIntent = .code
                return text
            }
        }
    }

    private struct File: Decodable {
        let directoryServer: String?
        let setups: [AssistantSetup]
    }

    private static let file: File? = {
        guard let url = Bundle.main.url(forResource: "AssistantSetups", withExtension: "json"),
              let data = try? Data(contentsOf: url) else { return nil }
        return try? JSONDecoder().decode(File.self, from: data)
    }()

    /// The setups the app bundles, or none if the file can't be read.
    static let bundled: [AssistantSetup] = file?.setups ?? []

    /// The address Peek's listings in the assistants' directories and its Home Assistant integration connect to.
    static let directoryServer = file?.directoryServer ?? "https://peektracker.com/mcp"

    /// Whether assistants connect to `address` some other way than through Peek's listings: a self-hosted server's.
    static func selfHosted(_ address: String, directoryServer: String = directoryServer) -> Bool {
        address != directoryServer
    }

    /// The setups as they apply to the server at `address`: on a self-hosted one, each setup's `elsewhere`.
    static func setups(for address: String, from setups: [AssistantSetup] = bundled,
                       directoryServer: String = directoryServer) -> [AssistantSetup] {
        guard selfHosted(address, directoryServer: directoryServer) else { return setups }
        return setups.map { setup in
            guard let lines = setup.elsewhere else { return setup }
            return AssistantSetup(name: setup.name, lead: lines.lead, who: lines.who, steps: lines.steps, fallback: lines.fallback)
        }
    }

    /// The server's own address, which `address`, its address for assistants, is on.
    static func serverOrigin(_ address: String) -> String {
        address.hasSuffix("/mcp") ? String(address.dropLast(4)) : address
    }

    /// The page on running Peek on a server of one's own, assistants included.
    static let selfHostingGuide = AppConfiguration.sourceURL.appending(path: "blob/main/docs/DEPLOYMENT.md")
}

/// The account's assistants, and Disconnect. Settings has the row for every account from its first frame
/// (`ParcelStore.offersAccountPages`); only a 404, from a server not set up for assistants, takes it away.
@MainActor
final class AssistantsModel: ObservableObject {
    /// How the model reaches the account's assistants: `ParcelStore.assistantsClient()`.
    struct Client {
        /// The offer, or nil when the server answers 404: it isn't set up for assistants.
        var read: @MainActor () async throws -> AssistantsResponse?
        /// Disconnects an assistant; one already gone counts as done.
        var revoke: @MainActor (_ id: UUID) async throws -> Void
        /// Switches the notification of each parcel an assistant adds, and answers the offer again.
        var notify: @MainActor (_ on: Bool) async throws -> AssistantsResponse? = { _ in nil }
    }

    /// The address for assistants and the ones connected, as the server last answered: nil until it answers, while the
    /// page waits for it.
    @Published private(set) var offer: AssistantsResponse?
    /// The server answered 404: it isn't set up for assistants, and the row goes until the account changes.
    @Published private(set) var unavailable = false
    /// Whether Settings gave the model an account to read: Add's chip waits for it before it opens the page, which would
    /// otherwise ask before Settings' read and show its spinner (`AddWays`).
    @Published private(set) var configured = false
    @Published private(set) var working = false
    /// Why the last change failed, until the next one.
    @Published private(set) var failure: (any Error)?

    private var client: Client?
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
        if client == nil { offer = nil; failure = nil }
    }

    /// Reads the offer. A 404 takes the row away; a failure leaves the row and what its page shows.
    func load() async {
        guard let client else { offer = nil; return }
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
    func loadIfMissing() async {
        guard offer == nil else { return }
        await load()
    }

    /// The assistants connected with OAuth: personal tokens have no screen.
    var assistants: [AssistantConnection] {
        offer?.connections.filter { $0.kind == .oauth } ?? []
    }

    /// Disconnects one: it loses access to the account at once.
    @discardableResult func revoke(_ id: UUID) async -> Bool {
        guard let client, !working else { return false }
        working = true
        failure = nil
        changes += 1
        defer { working = false }
        do {
            try await client.revoke(id)
            changes += 1
            if let offer {
                self.offer = AssistantsResponse(
                    connections: offer.connections.filter { $0.id != id }, mcpURL: offer.mcpURL, notifyAdded: offer.notifyAdded
                )
            }
            return true
        } catch is CancellationError {
            return false
        } catch {
            failure = error
            return false
        }
    }
    /// Switches the notification of each parcel the connected assistants add. A failure leaves the choice as it was.
    @discardableResult func setNotify(_ on: Bool) async -> Bool {
        guard let client, !working else { return false }
        working = true
        failure = nil
        changes += 1
        defer { working = false }
        do {
            let generation = changes
            let next = try await client.notify(on)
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
