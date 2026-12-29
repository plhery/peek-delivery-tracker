import CryptoKit
import Foundation
import SwiftUI

/// The web addresses whose links open in the app: the site itself, and the hosts it answered on
/// before, so links shared from there keep working. Those hosts are only ever read from an
/// incoming link. The app calls the API and builds the links it shares on the site's own host.
enum SiteLink {
    static func belongs(
        _ url: URL,
        baseURL: URL = AppConfiguration.current.apiBaseURL,
        linkHosts: [String] = AppConfiguration.current.linkHosts
    ) -> Bool {
        guard url.user == nil, url.password == nil, let host = url.host?.lowercased() else { return false }
        if url.scheme == baseURL.scheme, host == baseURL.host?.lowercased(), url.port == baseURL.port { return true }
        return url.scheme == "https" && url.port == nil && linkHosts.contains(host)
    }
}

/// A tapped web link can reach the app twice, as a URL to open and as a browsing activity to
/// continue. It opens once.
struct LinkDeliveries {
    private var last: (url: URL, at: Date)?

    mutating func isRepeat(_ url: URL, now: Date = .now) -> Bool {
        defer { last = (url, now) }
        guard let last else { return false }
        return last.url == url && now.timeIntervalSince(last.at) >= 0 && now.timeIntervalSince(last.at) < 1
    }
}

enum FriendInvitationLink {
    static func isInvitation(
        _ url: URL,
        baseURL: URL = AppConfiguration.current.apiBaseURL,
        linkHosts: [String] = AppConfiguration.current.linkHosts
    ) -> Bool {
        guard url.user == nil, url.password == nil else { return false }
        if url.scheme?.lowercased() == OAuthFlow.callbackScheme { return url.host?.lowercased() == "invite" && url.path.isEmpty }
        return SiteLink.belongs(url, baseURL: baseURL, linkHosts: linkHosts) && (url.path == "/invite" || url.path.hasPrefix("/i/"))
    }

    static func code(
        from text: String,
        baseURL: URL = AppConfiguration.current.apiBaseURL,
        linkHosts: [String] = AppConfiguration.current.linkHosts
    ) -> String? {
        guard let url = URL(string: text.trimmingCharacters(in: .whitespacesAndNewlines)),
              isInvitation(url, baseURL: baseURL, linkHosts: linkHosts) else { return nil }
        if url.path.hasPrefix("/i/") {
            let key = String(url.path.dropFirst(3))
            return validPreviewID(key) ? key : nil
        }
        guard let code = url.fragment, validCode(code) else { return nil }
        if url.query != nil {
            let items = URLComponents(url: url, resolvingAgainstBaseURL: false)?.queryItems ?? []
            guard items.count == 1, items[0].name == "preview", items[0].value == previewHash(code) else { return nil }
        }
        return code
    }

    static func validCode(_ value: String) -> Bool {
        validPreviewID(value) || value.range(of: "^[a-f0-9]{32}$", options: .regularExpression) != nil
    }

    private static func validPreviewID(_ value: String) -> Bool {
        value.range(of: "^[A-Za-z0-9_-]{16}$", options: .regularExpression) != nil
    }

    private static func previewHash(_ code: String) -> String {
        SHA256.hash(data: Data(code.utf8)).map { String(format: "%02x", $0) }.joined()
    }

    static func url(code: String, previewId: String? = nil, baseURL: URL = AppConfiguration.current.apiBaseURL) -> URL {
        if let previewId, validPreviewID(previewId) {
            var components = URLComponents(url: baseURL.appending(path: "i").appending(path: previewId), resolvingAgainstBaseURL: false)!
            components.query = nil
            components.fragment = nil
            return components.url!
        }
        // Compatibility with servers that have not started returning short IDs.
        var components = URLComponents(url: baseURL.appending(path: "invite"), resolvingAgainstBaseURL: false)!
        // Fragments never travel in HTTP requests or Referer headers.
        components.queryItems = [URLQueryItem(name: "preview", value: previewHash(code))]
        components.fragment = code
        return components.url!
    }
}

/// A link's public name, the shop its parcel came from, and gift message. A plain link carries the name and the shop
/// in its fragment, as older gift links carry their message; new gift links read them from the service after delivery.
struct ParcelLinkWords: Equatable, Sendable {
    var name: String? = nil
    /// The shop it was bought from, as a shop's name is stored (`FromShop.storedName`).
    var shop: String? = nil
    var note: String? = nil
    var from: String? = nil

    /// The longest note and signature a link carries, in Unicode scalars as the site counts them.
    static let noteLimit = 280
    static let fromLimit = 60
    /// A parcel's name holds 80 UTF-16 units, the length its account accepts.
    static let nameLimit = 80

    init(name: String? = nil, shop: String? = nil, note: String? = nil, from: String? = nil) {
        self.name = name
        self.shop = shop
        self.note = note
        self.from = from
    }

    /// Reads `n=<name>&s=<shop>&g=<note>&f=<from>`, each percent-encoded and cleaned to what it may hold: the shop as a
    /// shop's name is stored, a known shop's own spelling ("amazon" is "Amazon"), else one line of at most 40 characters.
    init(fragment: String?) {
        let parts = fragment?.split(separator: "&") ?? []
        func value(_ key: String) -> String? {
            parts.first { $0.hasPrefix(key + "=") }.flatMap { String($0.dropFirst(key.count + 1)).removingPercentEncoding }
        }
        name = value("n").flatMap(Self.cleanName)
        shop = value("s").flatMap(Self.cleanShop)
        note = value("g").flatMap { Self.clean($0, limit: Self.noteLimit) }
        from = value("f").flatMap { Self.clean($0, limit: Self.fromLimit) }
    }

    /// The same words as the `#` part of an address, encoded as the site encodes them. Nil when there are none.
    var fragment: String? {
        let parts = [("n", name.flatMap(Self.cleanName)),
                     ("s", shop.flatMap(Self.cleanShop)),
                     ("g", note.flatMap { Self.clean($0, limit: Self.noteLimit) }),
                     ("f", from.flatMap { Self.clean($0, limit: Self.fromLimit) })]
            .compactMap { key, value in
                value.flatMap { $0.addingPercentEncoding(withAllowedCharacters: Self.unescaped) }.map { "\(key)=\($0)" }
            }
        return parts.isEmpty ? nil : parts.joined(separator: "&")
    }

    static func cleanName(_ value: String) -> String? {
        clean(value, limit: nameLimit) { $0.utf16.count }
    }

    /// A shop's name as a link may carry it: one line without control characters, as the service stores it.
    static func cleanShop(_ value: String) -> String? {
        clean(value, limit: .max).flatMap(FromShop.storedName)
    }

    /// One line without control characters, at most `limit` long. Whole characters only, so a
    /// cut never leaves half an emoji.
    static func clean(_ value: String, limit: Int, length: (Character) -> Int = { $0.unicodeScalars.count }) -> String? {
        var line = String.UnicodeScalarView()
        var gap = false
        for scalar in value.unicodeScalars {
            let category = scalar.properties.generalCategory
            if scalar.properties.isWhitespace || category == .control || category == .format {
                gap = !line.isEmpty
            } else {
                if gap { line.append(" ") }
                gap = false
                line.append(scalar)
            }
        }
        var text = ""
        var used = 0
        for character in String(line) {
            used += length(character)
            guard used <= limit else { break }
            text.append(character)
        }
        return text.trimmingCharacters(in: .whitespaces).nonEmpty
    }

    /// What JavaScript's `encodeURIComponent` leaves as it is.
    private static let unescaped = CharacterSet(charactersIn: "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_.!~*'()")
}

/// A parcel link, `/p/<id>`. The id is the capability. A name someone gave the parcel, the shop it came from, and a
/// gift's note and signature, can be read from fragments or from the service after delivery.
struct ParcelLinkRoute: Equatable, Sendable, CustomStringConvertible, CustomDebugStringConvertible {
    let id: String
    var name: String? = nil
    /// The shop it was bought from, when its owner chose to show it ("Show the shop").
    var shop: String? = nil
    /// A gift's note and who it is from. Shown only once the parcel is delivered.
    var note: String? = nil
    var from: String? = nil
    /// The link's owner key, when the site hands a parcel it followed over to this iPhone with
    /// `#k=<key>`. A credential: it goes to the keychain and never into an address or a log.
    var key: String? = nil

    var description: String { "ParcelLinkRoute(\(id))" }
    var debugDescription: String { description }

    private static let alphabet = Array("23456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz")
    private static let symbols = Set(alphabet)

    static func validID(_ value: String) -> Bool {
        value.count == 12 && value.allSatisfy(symbols.contains)
    }

    /// An id in the format the service gives a link, for a demo that has no service.
    static func madeUpID(using generator: inout some RandomNumberGenerator) -> String {
        String((0..<12).map { _ in alphabet.randomElement(using: &generator)! })
    }

    init(id: String, name: String? = nil, shop: String? = nil, note: String? = nil, from: String? = nil, key: String? = nil) {
        self.id = id
        self.name = name
        self.shop = shop
        self.note = note
        self.from = from
        self.key = key.flatMap { Self.validKey($0) ? $0 : nil }
    }

    /// An owner key as the service makes them: 32 random bytes in base64url, 43 characters.
    static func validKey(_ value: String) -> Bool {
        value.utf8.count == 43 && value.utf8.allSatisfy { byte in
            (byte >= 0x30 && byte <= 0x39) || (byte >= 0x41 && byte <= 0x5A) || (byte >= 0x61 && byte <= 0x7A) || byte == 0x2D || byte == 0x5F
        }
    }

    /// `k=<owner key>` in an address's `#` part; nil when it is missing or not a key.
    static func key(inFragment fragment: String?) -> String? {
        guard let part = fragment?.split(separator: "&").first(where: { $0.hasPrefix("k=") }) else { return nil }
        let value = String(part.dropFirst(2))
        return validKey(value) ? value : nil
    }

    /// The link's address on the site, with an optional public name and shop. Gift messages never go in URLs.
    static func address(
        id: String,
        words: ParcelLinkWords = ParcelLinkWords(),
        baseURL: URL = AppConfiguration.current.apiBaseURL
    ) -> URL {
        var components = URLComponents(url: baseURL.appending(path: "p").appending(path: id), resolvingAgainstBaseURL: false)!
        components.query = nil
        components.percentEncodedFragment = ParcelLinkWords(name: words.name, shop: words.shop).fragment
        return components.url!
    }

    init?(
        url: URL,
        baseURL: URL = AppConfiguration.current.apiBaseURL,
        linkHosts: [String] = AppConfiguration.current.linkHosts
    ) {
        guard url.user == nil, url.password == nil else { return nil }
        let id: String
        if url.scheme?.lowercased() == OAuthFlow.callbackScheme {
            guard url.host?.lowercased() == "p", url.path.hasPrefix("/") else { return nil }
            id = String(url.path.dropFirst())
        } else {
            guard SiteLink.belongs(url, baseURL: baseURL, linkHosts: linkHosts), url.path.hasPrefix("/p/") else { return nil }
            id = String(url.path.dropFirst(3))
        }
        guard Self.validID(id) else { return nil }
        self.id = id
        let fragment = URLComponents(url: url, resolvingAgainstBaseURL: false)?.percentEncodedFragment
        let words = ParcelLinkWords(fragment: fragment)
        name = words.name
        shop = words.shop
        note = words.note
        from = words.from
        key = Self.key(inFragment: fragment)
    }

    /// `n=<percent-encoded name>`, cleaned to what a parcel's name may hold.
    static func name(inFragment fragment: String?) -> String? {
        ParcelLinkWords(fragment: fragment).name
    }
}

/// A link to a number, `/track#<number>` on the site, the number percent-encoded after the `#`. Add opens filled with
/// it, and adds nothing until the person does; without a number it opens empty. The number is read from the `#` part
/// only: an address that carries a query and no `#` is not this link.
struct TrackLinkRoute: Equatable {
    /// What Add opens with: the number decoded and trimmed, as long as a share's text at most; empty when the link
    /// names none. A `%` that starts no escape is part of the text.
    let trackingInput: String
    /// Whether Add counts it (`TrackLinkAdd`): the site's link, not the app's own (`peekdeliverytracker://add`), which the
    /// site counts as it is followed.
    let counted: Bool

    init(trackingInput: String, counted: Bool = true) {
        self.trackingInput = trackingInput
        self.counted = counted
    }

    init?(
        url: URL,
        baseURL: URL = AppConfiguration.current.apiBaseURL,
        linkHosts: [String] = AppConfiguration.current.linkHosts
    ) {
        guard SiteLink.belongs(url, baseURL: baseURL, linkHosts: linkHosts),
              let components = URLComponents(url: url, resolvingAgainstBaseURL: false),
              components.percentEncodedPath == "/track" || components.percentEncodedPath == "/track/" else { return nil }
        let fragment = components.percentEncodedFragment
        guard fragment != nil || components.percentEncodedQuery == nil else { return nil }
        let text = fragment.map { $0.removingPercentEncoding ?? $0 } ?? ""
        self.init(trackingInput: String(text.trimmingCharacters(in: .whitespacesAndNewlines).prefix(ShareInbox.textLimit)))
    }
}

extension Notification.Name {
    static let didOpenTrackLink = Notification.Name("SDTDidOpenTrackLink")
}

/// A link to a number, kept until the deliveries take it: on a launch, or from another tab, they may not be there yet.
@MainActor
enum TrackLinks {
    private static var pending: TrackLinkRoute?

    static var isPending: Bool { pending != nil }

    static func send(_ link: TrackLinkRoute) {
        pending = link
        NotificationCenter.default.post(name: .didOpenTrackLink, object: nil)
    }

    static func consume() -> TrackLinkRoute? {
        defer { pending = nil }
        return pending
    }
}

/// Add filled from a link to a number, counted at the `add` spot as it shows the number (`track-link-shown`) and as it
/// adds that parcel (`track-link-add`). Add opened empty or another way, or filled since with something else, counts
/// nothing.
struct TrackLinkAdd {
    static let spot = "add"
    /// The draft the link filled Add with, until Add adds its parcel.
    private var draft: UUID?

    /// Add shows `draft`, the link's number.
    @MainActor mutating func shown(_ draft: SharedParcelDraft, send: ((_ name: String, _ spot: String) -> Void)? = nil) {
        self.draft = draft.id
        (send ?? { DeliveryAnalytics.shared.action($0, spot: $1) })("track-link-shown", Self.spot)
    }

    /// Add added a parcel, filled last with `draft`: counted once when that was the link's number.
    @MainActor mutating func added(from draft: SharedParcelDraft?, send: ((_ name: String, _ spot: String) -> Void)? = nil) {
        guard let id = draft?.id, id == self.draft else { return }
        self.draft = nil
        (send ?? { DeliveryAnalytics.shared.action($0, spot: $1) })("track-link-add", Self.spot)
    }
}

/// A number shared, linked or pasted from the menu bar while Add was open for an order: Add asks which parcel it is for
/// before it takes it (`ArrivingNumberQuestion`).
struct ArrivingNumber: Equatable {
    let draft: SharedParcelDraft
    /// Whether it came from a link Add counts (`TrackLinkAdd`).
    var counted = false

    /// The number, as the question shows it; none for several numbers, or a text that names none.
    @MainActor var number: String? {
        let catalog = CarrierCatalog.shared
        guard catalog.severalNumbers(in: draft.trackingInput).isEmpty else { return nil }
        let read = catalog.readTrackingInput(draft.trackingInput)
        return CarrierCatalog.format(read.trackingNumber, carrier: read.carrier).nonEmpty
    }
}

/// Over Add open for an order, asks whether a number that arrived is the order's or another parcel's. Counted as it asks
/// (`add-order-ask-shown`) and with the answer (`add-order-ask-answer`). Where Add is open for no order, or for one that no
/// longer waits for its number, it is another parcel's.
struct ArrivingNumberQuestion: ViewModifier {
    let arriving: ArrivingNumber?
    let order: ParcelOrder?
    /// Clears what stands over Add, which would keep the question from showing.
    var asking: () -> Void = {}
    let answer: (_ forOrder: Bool) -> Void

    @EnvironmentObject private var localizer: Localizer

    func body(content: Content) -> some View {
        content
            .alert(localizer.text("add.arriving.title"), isPresented: Binding(get: { arriving != nil && order != nil }, set: { _ in }),
                   presenting: arriving) { _ in
                Button(order?.label ?? "") { reply(forOrder: true) }
                Button(localizer.text("add.arriving.other")) { reply(forOrder: false) }
            } message: { arrived in
                if let number = arrived.number { Text(verbatim: number) }
            }
            .onChange(of: arriving?.draft.id, initial: true) { _, id in
                guard id != nil else { return }
                guard order != nil else { return answer(false) }
                asking()
                DeliveryAnalytics.shared.action("add-order-ask-shown")
            }
    }

    private func reply(forOrder: Bool) {
        DeliveryAnalytics.shared.action("add-order-ask-answer", reason: forOrder ? "order" : "parcel")
        answer(forOrder)
    }
}

enum NativeRoute: Equatable {
    case parcel(UUID)
    /// The deliveries, as the widget opens them.
    case parcels
    case friend(UUID)
    case add(trackingInput: String)
    /// A notification about a parcel followed through its link on this iPhone, without an account.
    case link(String)

    init?(url: URL) {
        guard url.scheme?.lowercased() == OAuthFlow.callbackScheme else { return nil }
        switch url.host?.lowercased() {
        case "friend":
            guard let raw = url.pathComponents.last, let friendID = UUID(uuidString: raw) else { return nil }
            self = .friend(friendID)
        case "parcel":
            guard let raw = url.pathComponents.last,
                  let parcelID = UUID(uuidString: raw) else { return nil }
            self = .parcel(parcelID)
        case "parcels":
            self = .parcels
        case "add":
            let components = URLComponents(url: url, resolvingAgainstBaseURL: false)
            let tracking = components?.queryItems?.first(where: { $0.name == "tracking" })?.value ?? ""
            self = .add(trackingInput: tracking)
        default:
            return nil
        }
    }

    init?(remoteNotification payload: [AnyHashable: Any]) {
        if payload["kind"] as? String == "friend_accepted", let raw = payload["friend_id"] as? String,
           let friendID = UUID(uuidString: raw) { self = .friend(friendID); return }
        if let linkID = payload["link_id"] as? String {
            guard ParcelLinkRoute.validID(linkID) else { return nil }
            self = .link(linkID)
            return
        }
        guard let raw = payload["parcel_id"] as? String,
              let parcelID = UUID(uuidString: raw) else { return nil }
        self = .parcel(parcelID)
    }

    /// Whether a notification is the account's, which signing out or deleting the account takes off the device: its
    /// parcels', its friends', and the service's welcome, which names nothing and only an account gets. One about a
    /// parcel followed through its link is the device's own, told by its thread where the service named no link, as it
    /// does to a build that can't open one (`withoutParcel`, src/server/appBugNotices.ts); one from Peek's relay that
    /// nothing here could open (`SealedPush`) may be either. Both stay.
    static func isAccounts(remoteNotification payload: [AnyHashable: Any]) -> Bool {
        let thread = (payload["aps"] as? [AnyHashable: Any])?["thread-id"] as? String
        return payload["link_id"] == nil && payload["sealed"] == nil && thread?.hasPrefix("link-") != true
    }
}

/// What a notification was about, as the server names it (`push_kind`, src/lib/pushKinds.ts): a parcel's news to its
/// account, a parcel link's alert, the last day to collect a parcel, a parcel added from an email or by an assistant, or
/// a friend's. A tap on it counts `notification-open` with the kind as its spot; the test notification has none and
/// counts nothing.
enum PushKind: String {
    case delivery, link, friend
    case pickupReminder = "pickup-reminder"
    case emailAdded = "email-added"
    case assistantAdded = "assistant-added"

    init?(remoteNotification payload: [AnyHashable: Any]) {
        guard let raw = payload["push_kind"] as? String else { return nil }
        self.init(rawValue: raw)
    }
}

enum OAuthFlow {
    static let callbackScheme = "peekdeliverytracker"
    static let callbackHost = "auth-callback"

    static var callbackURL: URL {
        URL(string: "\(callbackScheme)://\(callbackHost)")!
    }

    static func validCustomProvider(_ identifier: String) -> Bool {
        identifier.count <= 50
            && identifier.range(of: #"\Acustom:[a-z0-9:-]+\z"#, options: .regularExpression) != nil
    }

    static func authorizationURL(
        baseURL: URL,
        provider: String,
        codeChallenge: String
    ) -> URL? {
        guard provider == "google" || validCustomProvider(provider) else { return nil }
        guard var components = URLComponents(
            url: baseURL.appending(path: "auth/v1/authorize"),
            resolvingAgainstBaseURL: false
        ) else { return nil }
        components.queryItems = [
            URLQueryItem(name: "provider", value: provider),
            URLQueryItem(name: "redirect_to", value: callbackURL.absoluteString),
            URLQueryItem(name: "code_challenge", value: codeChallenge),
            URLQueryItem(name: "code_challenge_method", value: "s256"),
        ]
        return components.url
    }

    static func authorizationCode(from callback: URL) -> String? {
        guard callback.scheme?.lowercased() == callbackScheme,
              callback.host?.lowercased() == callbackHost,
              let components = URLComponents(url: callback, resolvingAgainstBaseURL: false),
              let code = components.queryItems?.first(where: { $0.name == "code" })?.value,
              !code.isEmpty else { return nil }
        return code
    }

    /// Whether the reader pressed Cancel on Google's own page. The auth service passes that answer on as it is; a
    /// refusal of its own says `access_denied` too, with an `error_code`.
    static func declined(from callback: URL) -> Bool {
        guard callback.scheme?.lowercased() == callbackScheme,
              callback.host?.lowercased() == callbackHost,
              let items = URLComponents(url: callback, resolvingAgainstBaseURL: false)?.queryItems else { return false }
        return items.first { $0.name == "error" }?.value == "access_denied" && !items.contains { $0.name == "error_code" }
    }
}
