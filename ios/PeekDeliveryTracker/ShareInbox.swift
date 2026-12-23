import Foundation
import UniformTypeIdentifiers

struct SharedParcelDraft: Codable, Identifiable, Equatable {
    let id: UUID
    let label: String
    let trackingInput: String
    let createdAt: Date

    init(id: UUID = UUID(), label: String = "", trackingInput: String, createdAt: Date = Date()) {
        self.id = id
        self.label = label
        self.trackingInput = trackingInput
        self.createdAt = createdAt
    }
}

/// The texts shared into Peek, or named to its Siri action, until the app takes them.
enum ShareInbox {
    private static let key = "sdt.sharedParcelDraft"
    /// How many wait at most, the latest ones: Add opens once for each.
    private static let room = 10
    /// As much text as a share, or a link to a number, brings to Add.
    static let textLimit = 10_000

    static var defaults: UserDefaults? {
        let group = Bundle.main.object(forInfoDictionaryKey: "SDTAppGroupIdentifier") as? String
            ?? "group.com.plhery.PeekDeliveryTracker"
        return UserDefaults(suiteName: group)
    }

    /// Keeps `draft` behind those that wait; a text shared again takes the place of the one before.
    @discardableResult
    static func save(_ draft: SharedParcelDraft, defaults: UserDefaults? = defaults) -> Bool {
        guard let defaults else { return false }
        let waiting = stored(defaults.data(forKey: key)).filter { $0.trackingInput != draft.trackingInput }
        guard let data = try? JSONEncoder().encode(Array((waiting + [draft]).suffix(room))) else { return false }
        defaults.set(data, forKey: key)
        return defaults.data(forKey: key) == data
    }

    /// Takes all that wait, in the order they were shared.
    static func consume(defaults: UserDefaults? = defaults, now: Date = Date()) -> [SharedParcelDraft] {
        guard let defaults, let data = defaults.data(forKey: key) else { return [] }
        // Consume malformed, legacy and expired drafts too; never replay them on another launch.
        defaults.removeObject(forKey: key)
        return usable(data, now: now)
    }

    /// Whether a draft waits that `consume` would give, left where it is: the deliveries come forward for it.
    static func isPending(defaults: UserDefaults? = defaults, now: Date = Date()) -> Bool {
        !usable(defaults?.data(forKey: key), now: now).isEmpty
    }

    private static func stored(_ data: Data?) -> [SharedParcelDraft] {
        data.flatMap { try? JSONDecoder().decode([SharedParcelDraft].self, from: $0) } ?? []
    }

    private static func usable(_ data: Data?, now: Date) -> [SharedParcelDraft] {
        stored(data).filter {
            (0...600).contains(now.timeIntervalSince($0.createdAt))
                && !$0.trackingInput.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty
        }
    }
}
