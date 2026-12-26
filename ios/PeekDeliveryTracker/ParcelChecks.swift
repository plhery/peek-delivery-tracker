import Foundation

/// What a parcel shows while the check an opening of the apps brought forward, or a refresh by hand, runs (the list's
/// `checking_since`, docs/ROUTING.md): its words shimmer (`checking`), the page says it is still at it from 10 s (`slow`), and a carrier
/// that didn't answer leaves the check's age said (`failed`). It has 45 s to, from when it is asked: a check waiting its
/// turn in Peek's queue (`checking_queued`) asked nobody, and one still there after 3 minutes shows nothing more. A parcel
/// with no check under way has none, and shows as it always has.
enum ParcelCheck: Equatable, Sendable {
    case checking, slow, failed

    /// Its words shimmer.
    var sweeping: Bool { self != .failed }
}

/// The checks the account's list reads name, or the reads of the parcels followed without an account, as the web follows
/// them (`parcelCheck.ts`): each shows at once on the first read that has it, or `showAfter` later when the parcel was
/// already on screen without it, stays at least `minShown`, turns `slow` after `slowAfter`, and gives up as unanswered
/// `giveUp` after its carrier was asked, or, with nobody blamed, once it waited in the queue for `queuedFor`. When the list's read no longer marks it, the parcel's `checked_at` says whether a source answered:
/// news when its `news_at` moved. A carrier that didn't answer stays said until a later read has another `checked_at`.
///
/// `count` hears each check once as it shows (`parcel-checking-shown`) and once as it ends: `parcel-checking-news`,
/// `-no-news` (one that never left the queue included) or `-no-answer`, each with what started the check as the read that first marked it said
/// (`checking_reason`: an opening or a refresh), or none when it said nothing. A check that ends before it shows counts
/// nothing. Every moment is given, never read off a
/// clock, so the same reads at the same moments always show the same.
struct ParcelChecks {
    /// A check that starts while the reader looks shows only after this, so a quick one never flashes.
    static let showAfter: TimeInterval = 0.3
    /// Once shown, the mark stays at least this long, so it never blinks.
    static let minShown: TimeInterval = 0.8
    /// From then the page says it is still checking. A refresh by hand waits this long for its checks too, then leaves
    /// them to their parcels' marks.
    static let slowAfter: TimeInterval = 10
    /// The app gives the carrier this long to answer, from when it is asked, then says it didn't.
    static let giveUp: TimeInterval = 45
    /// A check still waiting its turn in Peek's queue by then leaves the parcel as it was: nobody was asked, so nobody is
    /// blamed.
    static let queuedFor: TimeInterval = 180
    /// How often the store asks after the checks it follows.
    static let poll: TimeInterval = 2
    /// How long the store follows a refresh by hand's checks, which take turns: the follow of an opening's gives up
    /// with its marks.
    static let followRefresh: TimeInterval = 120
    /// A mark older than the server keeps one is a stale copy: nothing shows for it.
    private static let stale: TimeInterval = 10 * 60

    private enum Outcome {
        case news, noNews, noAnswer
        /// The check still waited its turn when the app stopped waiting for it.
        case notAsked

        var event: String {
            switch self {
            case .news: "parcel-checking-news"
            case .noNews, .notAsked: "parcel-checking-no-news"
            case .noAnswer: "parcel-checking-no-answer"
            }
        }
    }

    private struct Watch {
        /// The server's `checking_since`.
        let since: String
        /// What started the check, as the read that first marked it said.
        let reason: CheckingReason?
        let start: Date
        /// When the mark shows.
        let show: Date
        /// From when its carrier has had time to answer: once a read says the check left the queue, nil before.
        var asked: Date?
        /// What the parcel said when the check started, to tell news from none once it ends.
        let checkedAt: String?
        let newsAt: String?
        var ended: Date?
        var outcome: Outcome?
        var shownCounted = false
        var endCounted = false

        /// When the app stops waiting for it, and what it then takes it for.
        var givenUp: (at: Date, outcome: Outcome) {
            asked.map { ($0.addingTimeInterval(ParcelChecks.giveUp), .noAnswer) } ?? (show.addingTimeInterval(ParcelChecks.queuedFor), .notAsked)
        }
    }

    private let count: (_ event: String, _ reason: CheckingReason?) -> Void
    private var watches: [UUID: Watch] = [:]
    /// Parcels read without a check under way: a check that starts later starts while the reader looks.
    private var known = Set<UUID>()

    /// Each parcel's mark, for those that show one, as of the last `observe` or `tick`.
    private(set) var states: [UUID: ParcelCheck] = [:]

    init(count: @escaping (_ event: String, _ reason: CheckingReason?) -> Void = { _, _ in }) {
        self.count = count
    }

    /// Takes in what a read of the account's list says, then `tick`s: the next moment a mark changes, or nil. Only the
    /// list, and the device's copies as their last reads left them, carry `checking_since`: a parcel read on its own, or
    /// a saved list, says nothing of a check.
    mutating func observe(_ parcels: [Parcel], now: Date) -> Date? {
        for parcel in parcels { observe(parcel, now: now) }
        return tick(now: now)
    }

    private mutating func observe(_ parcel: Parcel, now: Date) {
        let started = parcel.checkingSince.flatMap { since in
            DateParser.date(since).flatMap { now.timeIntervalSince($0) < Self.stale ? (since: since, at: $0) : nil }
        }
        let watch = watches[parcel.id]
        if let started, watch?.since != started.since {
            let show = known.contains(parcel.id) ? now.addingTimeInterval(Self.showAfter) : now
            watches[parcel.id] = Watch(
                since: started.since, reason: parcel.checkingReason, start: started.at,
                show: show, asked: parcel.checkingQueued == true ? nil : show,
                checkedAt: parcel.checkedAt, newsAt: parcel.newsAt
            )
        } else if started != nil, var watch, watch.asked == nil, watch.ended == nil, parcel.checkingQueued != true {
            // Its turn came: the carrier is being asked now.
            watch.asked = max(now, watch.show)
            watches[parcel.id] = watch
        } else if started == nil, var watch, watch.ended == nil {
            // Cleared: a source answered once checked_at reaches the check, none did when only last_synced_at does. A
            // check the server dropped, the parcel being fresh by then, moved neither.
            watch.ended = now
            watch.outcome = Self.reaches(parcel.checkedAt, watch.start) ? (parcel.newsAt != watch.newsAt ? .news : .noNews)
                : Self.reaches(parcel.lastSyncedAt, watch.start) ? .noAnswer : .noNews
            watches[parcel.id] = watch
        } else if started == nil, let watch, watch.outcome == .notAsked || (watch.outcome == .noAnswer && parcel.checkedAt != watch.checkedAt) {
            // The check the app no longer waited for ended, or a later one heard from the carrier: the parcel reads as
            // before.
            watches[parcel.id] = nil
        }
        if started == nil { known.insert(parcel.id) }
    }

    private static func reaches(_ value: String?, _ start: Date) -> Bool {
        value.flatMap(DateParser.date).map { $0 >= start } ?? false
    }

    /// The parcel's mark at `now`, or nil while it shows none: a pure reading of what `observe` took in.
    func state(_ id: UUID, now: Date) -> ParcelCheck? {
        guard let watch = watches[id], now >= watch.show else { return nil }
        let givenUp = watch.givenUp
        let ended = watch.ended ?? (now >= givenUp.at ? givenUp.at : nil)
        let outcome = watch.outcome ?? (ended == nil ? nil : givenUp.outcome)
        let failed: ParcelCheck? = outcome == .noAnswer ? .failed : nil
        // Moments, not intervals, as `tick` sets them: a tick at a moment always reads the mark that moment brings.
        guard let ended else { return now >= watch.show.addingTimeInterval(Self.slowAfter) ? .slow : .checking }
        // Ended before it showed: nothing showed, unless nobody answered.
        if ended < watch.show { return failed }
        if now < watch.show.addingTimeInterval(Self.minShown) { return .checking }
        return failed
    }

    /// Gives up on the checks that had their time (`givenUp`), counts what showed and ended, forgets the checks that have nothing
    /// left to show, and sets `states`. Returns the next moment a mark changes, for the next tick, or nil.
    mutating func tick(now: Date) -> Date? {
        var next: Date?
        for (id, var watch) in watches {
            let givenUp = watch.givenUp
            if watch.ended == nil, now >= givenUp.at {
                watch.ended = givenUp.at
                watch.outcome = givenUp.outcome
            }
            let showed = now >= watch.show && watch.ended.map { $0 >= watch.show } ?? true
            if showed, !watch.shownCounted {
                watch.shownCounted = true
                count("parcel-checking-shown", watch.reason)
            }
            if watch.ended != nil, let outcome = watch.outcome, watch.shownCounted, !watch.endCounted {
                watch.endCounted = true
                count(outcome.event, watch.reason)
            }
            // A check that ended with an answer, or never showed, leaves nothing behind once its last moment has passed.
            // One the app gave up on is remembered, so that the reads that still mark it show nothing new.
            if watch.ended != nil, watch.outcome != .noAnswer, watch.outcome != .notAsked, now >= watch.show.addingTimeInterval(Self.minShown) {
                watches[id] = nil
                continue
            }
            watches[id] = watch
            let moments = [watch.show, watch.show.addingTimeInterval(Self.minShown), watch.show.addingTimeInterval(Self.slowAfter), givenUp.at]
            for moment in moments where moment > now && next.map({ moment < $0 }) ?? true { next = moment }
        }
        states = watches.keys.reduce(into: [:]) { states, id in states[id] = state(id, now: now) }
        return next
    }

    /// Forgets every check, as the account changes.
    mutating func forget() {
        watches = [:]
        known = []
        states = [:]
    }
}

/// The clock the checks an opening brought forward are timed by: the device's, or one a test moves by hand.
struct ParcelCheckClock: Sendable {
    var now: @MainActor @Sendable () -> Date = { Date() }
    /// Waits until the moment; throws once its task is cancelled.
    var sleep: @MainActor @Sendable (Date) async throws -> Void = {
        try await Task.sleep(for: .seconds(max(0, $0.timeIntervalSinceNow)))
    }
}

extension Parcel {
    /// When a source last answered for the parcel, else when it was last checked: the age its page, its link and a check
    /// its carrier didn't answer say (`lastChecked`, `updated`, `checkedAgo`).
    var answeredAt: String? { checkedAt ?? lastSyncedAt }

    /// The parcel without the check under way as it was read, nor what started it: a saved list shows none
    /// (`ParcelChecks`).
    var withoutCheck: Parcel {
        guard checkingSince != nil || checkingReason != nil || checkingQueued != nil else { return self }
        var parcel = self
        parcel.checkingSince = nil
        parcel.checkingReason = nil
        parcel.checkingQueued = nil
        return parcel
    }
}

#if DEBUG
/// `-sdt.debug.parcelCheck YES` has the demo's first parcel out for delivery, else on its way, checked with its carrier
/// from launch, and the carrier never answers: its words shimmer, its page says it is still at it from 10 s, and that the
/// carrier didn't answer from 45 s.
enum ParcelCheckPreview {
    private static let since = DateParser.isoString(Date())

    static func checking(_ parcels: [Parcel]) -> [Parcel] {
        guard UserDefaults.standard.bool(forKey: "sdt.debug.parcelCheck"),
              let index = parcels.firstIndex(where: { $0.currentStage == .outForDelivery }) ?? parcels.firstIndex(where: \.isActive)
        else { return parcels }
        var parcels = parcels
        parcels[index].checkingSince = since
        return parcels
    }
}
#endif
