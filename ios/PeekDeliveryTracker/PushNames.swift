import Foundation
import UserNotifications

/// The names this device gave the parcels it follows without an account, by link, where the notification service reads
/// them. A link's alert comes without its parcel's name, which the service never learns (`ParcelLinkAlertService` in
/// src/server/push.ts), and the extension leads its line with the name as the service leads an account's: "Birthday
/// gift · one step closer". One list for each server, by its storage suffix, in the App Group's container, as
/// `SealedPush` keeps its keys; `DeviceParcelFiles` writes it with the parcels.
enum PushNames {
    /// The longest name a line leads with, in characters, as the service's (`notificationBody`).
    static let maxLength = 80

    /// The file that holds each server's names in the App Group's container.
    static func file(bundle: Bundle = .main) -> URL? {
        guard let group = bundle.object(forInfoDictionaryKey: "SDTAppGroupIdentifier") as? String, !group.isEmpty else { return nil }
        return FileManager.default.containerURL(forSecurityApplicationGroupIdentifier: group)?.appending(path: "parcel-names.json")
    }

    /// Every server's names, by storage suffix, then by link: none without the file, or when it can't be read.
    static func stored(in file: URL?) -> [String: [String: String]] {
        guard let file, let data = try? Data(contentsOf: file) else { return [:] }
        return (try? JSONDecoder().decode([String: [String: String]].self, from: data)) ?? [:]
    }

    /// Keeps a server's names, the others' as they are: a file that holds them already is left alone, and one left
    /// with none goes.
    static func save(_ names: [String: String], for suffix: String, in file: URL?) {
        guard let file else { return }
        var stored = stored(in: file)
        guard stored[suffix] ?? [:] != names else { return }
        stored[suffix] = names.isEmpty ? nil : names
        if stored.isEmpty {
            try? FileManager.default.removeItem(at: file)
            return
        }
        guard let data = try? JSONEncoder().encode(stored) else { return }
        try? data.write(to: file, options: [.atomic, .completeFileProtectionUntilFirstUserAuthentication])
    }

    /// A link's line led by the name this device gave its parcel. `lowercase` (the push's `after_name`) says the line's
    /// first letter is a capital only because it leads the line. The name is shortened as `notificationText` shortens
    /// one. Without a name, or a line, the line as it came.
    static func named(_ body: String, name: String?, lowercase: Bool) -> String {
        let words = (name ?? "").split(whereSeparator: \.isWhitespace).joined(separator: " ")
        guard !words.isEmpty, !body.isEmpty else { return body }
        let scalars = Array(words.unicodeScalars)
        let shortened = scalars.count <= maxLength ? words
            : String(String.UnicodeScalarView(scalars.prefix(maxLength - 1))).trimmingCharacters(in: .whitespaces) + "…"
        let line = lowercase ? body.prefix(1).lowercased() + body.dropFirst() : body
        return "\(shortened) · \(line)"
    }

    /// Leads a link's notification with its parcel's name, the first any server's names give its link; any other
    /// notification, and a link without a name here, stay as they came.
    static func lead(_ content: UNMutableNotificationContent, names: [String: [String: String]]) {
        guard let link = content.userInfo["link_id"] as? String,
              let name = names.values.lazy.compactMap({ $0[link] }).first else { return }
        content.body = named(content.body, name: name, lowercase: content.userInfo["after_name"] as? String == "lowercase")
    }
}
