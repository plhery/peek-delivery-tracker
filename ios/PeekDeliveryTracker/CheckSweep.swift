import SwiftUI

extension View {
    /// The words of a parcel checked with its carrier on opening shimmer while `on` (`ParcelCheck.sweeping`): a brighter
    /// band crosses them from left to right every 1.8 s, the rest at 45 %, as the web's `.check-sweep` draws it (a
    /// gradient 2.5 times their width, full at its middle, dim from 15 % either side). Every sweep takes its phase from
    /// the same clock, so all the cards and lines on screen sweep as one. With Reduce Motion nothing loops: the words hold
    /// still at 60 %.
    func checkSweep(_ on: Bool) -> some View {
        modifier(CheckSweep(on: on))
    }

    /// VoiceOver reads `words` after this view's own while its parcel's check runs: "checking with DHL".
    func checkSaid(_ words: String?) -> some View {
        accessibilityLabel { label in
            label
            if let words { Text(words) }
        }
    }

    /// The page's status line holds what the check says now, for VoiceOver to find, and VoiceOver says each as it comes,
    /// once it has finished what it is reading: checking, still checking, or the carrier didn't answer.
    func checkHeard(_ words: String?) -> some View {
        accessibilityValue(words ?? "")
            .onChange(of: words) { _, words in
                if let words { AccessibilityNotification.Announcement.queued(words).post() }
            }
    }
}

private struct CheckSweep: ViewModifier {
    /// One sweep, as the web's runs.
    private static let period: TimeInterval = 1.8
    private static let dim = Color.black.opacity(0.45)

    let on: Bool
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    @ViewBuilder func body(content: Content) -> some View {
        if !on {
            content
        } else if reduceMotion {
            content.opacity(0.6)
        } else {
            TimelineView(.animation) { context in
                // From the web's background-position 150 % to -50 % of a background 250 % wide: the band's middle
                // crosses from a width before the words to two widths after their start.
                let phase = context.date.timeIntervalSinceReferenceDate.truncatingRemainder(dividingBy: Self.period) / Self.period
                let start = -2.25 + 3 * phase
                content.mask {
                    LinearGradient(
                        stops: [.init(color: Self.dim, location: 0.35), .init(color: .black, location: 0.5),
                                .init(color: Self.dim, location: 0.65)],
                        startPoint: UnitPoint(x: start, y: 0.5), endPoint: UnitPoint(x: start + 2.5, y: 0.5)
                    )
                }
            }
        }
    }
}

private struct ParcelChecksKey: EnvironmentKey {
    static let defaultValue: [UUID: ParcelCheck] = [:]
}

extension EnvironmentValues {
    /// What the list's parcels show while the checks their opening brought forward run (`ParcelStore.parcelChecks`).
    var parcelChecks: [UUID: ParcelCheck] {
        get { self[ParcelChecksKey.self] }
        set { self[ParcelChecksKey.self] = newValue }
    }
}

extension Localizer {
    /// What a card adds to its status once the carrier didn't answer the check (`ParcelCheck.failed`): "checked 2 hours
    /// ago", the age of the parcel's last answer.
    func checkedAgo(_ parcel: Parcel, check: ParcelCheck?, now: Date = Date()) -> String? {
        guard check == .failed, let answered = parcel.answeredAt else { return nil }
        return text("check.checkedAgo", ["age": relativeTime(from: answered, now: now)])
    }

    /// When a source last answered for the parcel, under its history: "Last checked: 5 h ago". A check nobody
    /// answered moves it no more than on the site.
    func lastChecked(_ parcel: Parcel, now: Date = Date()) -> String? {
        parcel.answeredAt.map { text("detail.lastChecked", ["date": relativeTime(from: $0, now: now)]) }
    }

    /// The same moment on a link's refresh button: "Updated: 5 h ago".
    func updated(_ parcel: Parcel, now: Date = Date()) -> String? {
        parcel.answeredAt.map { text("parcel.updated", ["date": relativeTime(from: $0, now: now)]) }
    }

    /// What a card's status says to VoiceOver while its check runs: "checking with DHL".
    func checkHeard(_ check: ParcelCheck?, carrier: String) -> String? {
        check?.sweeping == true ? text("check.aria", ["carrier": carrier]) : nil
    }

    /// The check's state in words, by its carrier: "Checking with DHL…", "Still checking with DHL…", or "DHL didn't
    /// answer just now."
    func checkLine(_ check: ParcelCheck, carrier: String) -> String {
        switch check {
        case .checking: text("check.with", ["carrier": carrier])
        case .slow: text("check.still", ["carrier": carrier])
        case .failed: text("check.noAnswer", ["carrier": carrier])
        }
    }
}
