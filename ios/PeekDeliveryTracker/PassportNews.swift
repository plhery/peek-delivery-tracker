import SwiftUI

/// What the passport has that this device has not shown yet: the stamps and countries earned since the reader last
/// opened it. The seen ones are kept on this device, one list per account, one for a guest and one for the demo; the
/// first time a passport is read here, everything it already holds counts as seen, so only what arrives after that is
/// new. The web's `usePassportNews`. Beside the list it keeps the numbers as this device last showed them, so one that
/// changed since moves once.
@MainActor
final class PassportNews: ObservableObject {
    /// A country or an earned stamp, by the key the seen list keeps it by.
    struct Item: Identifiable, Equatable {
        let seen: String
        let parcelID: UUID?
        var stamp: PassportBook.StampProgress?
        var country: PassportBook.CountryStamp?
        var id: String { seen }

        init(stamp: PassportBook.StampProgress) {
            (seen, parcelID, self.stamp) = (stamp.seenKey, stamp.parcelID, stamp)
        }

        init(country: PassportBook.CountryStamp) {
            (seen, parcelID, self.country) = (country.seenKey, country.parcelID, country)
        }
    }

    static let prefix = "peek-passport-seen:"
    /// The numbers as this device last showed them, beside the seen list and with the same scopes.
    static let numbersPrefix = "peek-passport-numbers:"
    /// In a list once countries count as news. A list kept before then takes every country it can see now as seen.
    static let countriesOn = "countries:on"

    @Published private(set) var book = PassportBook(parcels: [])
    /// Earned and not shown yet: the countries, then the stamps, in the passport's order.
    @Published private(set) var unseen: [Item] = []
    /// Whose passport is known and its parcels have loaded: only then is anything noted as seen or shown.
    @Published private(set) var loaded = false
    private var seen: Set<String>?
    private var scope: String?
    private var parcels: [Parcel]?
    private let defaults: UserDefaults
    private let timeZone: () -> TimeZone
    /// The lines on cards that have opened already, so a card scrolled back into view does not open its line again.
    private(set) var openedLines: Set<String> = []

    init(defaults: UserDefaults = .standard, timeZone: @escaping () -> TimeZone = { .current }) {
        self.defaults = defaults
        self.timeZone = timeZone
    }

    /// The unseen ones each delivered parcel brought.
    var byParcel: [UUID: [Item]] {
        unseen.reduce(into: [:]) { result, item in if let parcel = item.parcelID { result[parcel, default: []].append(item) } }
    }

    /// The seen list's scope: an account's id, the guest's or the demo's. Nil while nobody is known yet.
    static func scope(_ state: AuthenticationState) -> String? {
        switch state {
        case .signedIn(let user): user.id.uuidString.lowercased()
        case .welcome: "guest"
        case .demo: "demo"
        default: nil
        }
    }

    /// Whether the parcels have loaded: not loading, without an error, and for an account showing none, once its list was
    /// read (`listReadAt`); parcels shown come from a read, or a saved one. A first read that failed without an error, the
    /// server down or the read set aside for a change made meanwhile, notes nothing seen or shown.
    static func loaded(loading: Bool, error: String?, account: Bool, parcels: [Parcel], listReadAt: Date?) -> Bool {
        !loading && error == nil && (!account || !parcels.isEmpty || listReadAt != nil)
    }

    /// The parcels, whose they are, and whether their list has loaded: what was earned is new only against a list read
    /// for this scope.
    func update(parcels: [Parcel], scope: String?, loaded: Bool) {
        if parcels != self.parcels {
            self.parcels = parcels
            book = PassportBook(parcels: parcels, timeZone: timeZone())
        }
        if scope != self.scope {
            self.scope = scope
            seen = scope.flatMap(read)
        }
        if self.loaded != (loaded && scope != nil) { self.loaded = loaded && scope != nil }
        if self.loaded, let seen, !seen.contains(Self.countriesOn) {
            // A list kept before countries counted takes the countries the passport holds now as seen.
            write(seen.union(book.countries.map(\.seenKey)).union([Self.countriesOn]))
        }
        // A passport read here for the first time starts with everything it holds already seen.
        if self.loaded, seen == nil { markSeen() }
        refresh()
    }

    /// Everything earned now counts as seen.
    func markSeen() {
        guard loaded else { return }
        write(Set(earned.map(\.seen)).union([Self.countriesOn]))
        refresh()
    }

    func noteLineOpened(_ key: String) { openedLines.insert(key) }

    /// Notes `values` as shown now, beside the seen list; returns those that changed since this device last showed
    /// them, each with the value it had then. A value shown for the first time, or unchanged, is not among them, so it
    /// moves once at most. Nothing is noted while nobody is known or the list has not loaded. The web's
    /// `useChangedNumbers`.
    func show(_ values: PassportShownNumbers) -> PassportShownNumbers {
        guard loaded, let scope else { return [:] }
        let key = Self.numbersPrefix + scope
        let before = defaults.string(forKey: key).flatMap { $0.data(using: .utf8) }
            .flatMap { try? JSONDecoder().decode(PassportShownNumbers.self, from: $0) } ?? [:]
        let after = before.merging(values) { $1 }
        let encoder = JSONEncoder()
        encoder.outputFormatting = .sortedKeys
        if after != before, let data = try? encoder.encode(after), let text = String(data: data, encoding: .utf8) {
            defaults.set(text, forKey: key)
        }
        return values.reduce(into: [:]) { moved, entry in
            if let old = before[entry.key], old != entry.value { moved[entry.key] = old }
        }
    }

    /// Every country, then the earned stamps.
    private var earned: [Item] { book.countries.map(Item.init(country:)) + book.stamps.filter(\.earned).map(Item.init(stamp:)) }

    private func read(_ scope: String) -> Set<String>? {
        guard let text = defaults.string(forKey: Self.prefix + scope), let data = text.data(using: .utf8),
              let keys = try? JSONDecoder().decode([String].self, from: data) else { return nil }
        return Set(keys)
    }

    private func write(_ keys: Set<String>) {
        guard let scope, seen != keys else { return }
        if let data = try? JSONEncoder().encode(keys.sorted()), let text = String(data: data, encoding: .utf8) {
            defaults.set(text, forKey: Self.prefix + scope)
        }
        seen = keys
    }

    private func refresh() {
        // Until a list kept before countries counted takes them, none of them is new.
        let before = seen.map { !$0.contains(Self.countriesOn) } ?? false
        let next = seen.map { seen in earned.filter { !seen.contains($0.seen) && !(before && $0.country != nil) } } ?? []
        if next != unseen { unseen = next }
    }
}

/// The passport's numbers as shown, by name: a count or a time, or the words a row is made of ("2026-11 15", "3 dhl"),
/// empty while there is none.
typealias PassportShownNumbers = [String: PassportShownNumber]

enum PassportShownNumber: Hashable, Codable {
    case number(Double)
    case text(String)

    var number: Double? { if case .number(let number) = self { number } else { nil } }
    /// The words, nil when empty.
    var text: String? { if case .text(let text) = self, !text.isEmpty { text } else { nil } }

    init(from decoder: Decoder) throws {
        let container = try decoder.singleValueContainer()
        if let number = try? container.decode(Double.self) { self = .number(number) } else { self = .text(try container.decode(String.self)) }
    }

    func encode(to encoder: Encoder) throws {
        var container = encoder.singleValueContainer()
        switch self {
        case .number(let number): try container.encode(number)
        case .text(let text): try container.encode(text)
        }
    }
}

extension PassportBook {
    /// What the cover shows: the deliveries' count.
    var coverNumbers: PassportShownNumbers { ["cover": .number(Double(stats.deliveredCount))] }

    /// What the Numbers page shows: the two counts, the two times, the busiest month ("2026-11 15") and the carriers
    /// ("3 dhl").
    var pageNumbers: PassportShownNumbers {
        [
            "delivered": .number(Double(stats.deliveredCount)),
            "countries": .number(Double(countries.count)),
            "average": stats.averageDeliveryDuration.map(PassportShownNumber.number) ?? .text(""),
            "best": stats.fastestDelivery.map { .number($0.duration) } ?? .text(""),
            "month": .text(numbers.busiestMonth.map { "\($0.month) \($0.count)" } ?? ""),
            "carriers": .text(numbers.topCarrier.map { "\(numbers.carrierCount) \($0.carrier.rawValue)" } ?? ""),
        ]
    }
}

private struct OpenPassportKey: EnvironmentKey {
    static let defaultValue: () -> Void = {}
}

extension EnvironmentValues {
    /// Brings the Passport tab forward, as a "New stamp" line asks.
    var openPassport: () -> Void {
        get { self[OpenPassportKey.self] }
        set { self[OpenPassportKey.self] = newValue }
    }
}

// MARK: - Words

/// Each stamp's name and what earns it, the day it was earned and how far an unearned one has come, each country's words
/// and the numbers' rows, as the web writes them.
@MainActor
struct PassportStampCopy {
    let localizer: Localizer

    private static let keys: [String: (title: String, explanation: String)] = [
        "first": ("passport.firstArrival", "passport.firstExplanation"),
        "rightNextDoor": ("passport.rightNextDoor", "passport.domesticExplanation"),
        "express": ("passport.expressArrival", "passport.expressExplanation"),
        "familiarFace": ("passport.familiarFace", "passport.familiarExplanation"),
        "pickedUp": ("passport.pickedUp", "passport.pickupExplanation"),
        "acrossBorders": ("passport.acrossBorders", "passport.acrossExplanation"),
        "connected": ("passport.wellConnected", "passport.carrierExplanation"),
        "secondTry": ("passport.secondTry", "passport.secondTryExplanation"),
        "worthTheWait": ("passport.worthTheWait", "passport.waitExplanation"),
        "aroundWorld": ("passport.aroundWorld", "passport.aroundExplanation"),
        "newHorizons": ("passport.newHorizons", "passport.horizonsExplanation"),
        "ten": ("passport.doubleDigits", "passport.tenExplanation"),
        "fourSeasons": ("passport.fourSeasons", "passport.seasonsExplanation"),
        "theRegular": ("passport.theRegular", "passport.regularExplanation"),
        "busyDoorstep": ("passport.busyDoorstep", "passport.busyExplanation"),
        "homeForHolidays": ("passport.homeForHolidays", "passport.holidayExplanation"),
        "tenCountries": ("passport.tenCountries", "passport.tenCountriesExplanation"),
        "firstAnniversary": ("passport.firstAnniversary", "passport.anniversaryExplanation"),
        "fifty": ("passport.fifty", "passport.fiftyExplanation"),
    ]

    static func hasCopy(_ key: String) -> Bool { keys[key] != nil }

    func title(_ key: String) -> String { localizer.text(Self.keys[key]?.title ?? "passport.stamps") }
    func explanation(_ key: String) -> String { localizer.text(Self.keys[key]?.explanation ?? "passport.notEarned") }

    /// How far an unearned stamp has come: "3 of 5", or "Not yet" for one a single parcel earns.
    func progress(_ stamp: PassportBook.StampProgress) -> String {
        stamp.total > 1
            ? localizer.text("passport.progress", ["count": min(stamp.count, stamp.total), "total": stamp.total])
            : localizer.text("passport.notYet")
    }

    /// "Earned on 8 November 2026", or nil for an earned stamp whose deliveries are not all dated.
    func earnedOn(_ stamp: PassportBook.StampProgress) -> String? {
        stamp.earnedAt.map { localizer.text("passport.earnedOn", ["date": PassportDates.fullDay($0, language: localizer.language)]) }
    }

    /// What is written under a seal: the day it was earned, or its progress.
    func under(_ stamp: PassportBook.StampProgress, now: Date = Date()) -> String? {
        stamp.earned ? stamp.earnedAt.map { PassportDates.day($0, language: localizer.language, now: now) } : progress(stamp)
    }

    /// A stamp's details: what earns it, then the day and the parcel that earned it, or its progress.
    func details(_ stamp: PassportBook.StampProgress) -> String {
        let explanation = explanation(stamp.key)
        if stamp.earned {
            guard let earnedOn = earnedOn(stamp) else { return explanation }
            return "\(explanation)\n\(earnedOn) · \(stamp.label?.nonEmpty ?? localizer.text("common.parcel"))"
        }
        return "\(explanation)\n\(progress(stamp))"
    }

    /// What a screen reader says of a seal: "Well connected, Earned on 5 September 2026, New".
    func accessibilityLabel(_ stamp: PassportBook.StampProgress, fresh: Bool) -> String {
        [title(stamp.key), stamp.earned ? earnedOn(stamp) : progress(stamp), fresh ? localizer.text("passport.new") : nil]
            .compactMap { $0 }.joined(separator: ", ")
    }

    /// "New stamp", or "3 new stamps".
    func newsHeading(_ count: Int) -> String {
        count == 1 ? localizer.text("passport.newStamp") : localizer.text("passport.newStamps", ["count": count])
    }

    /// What the line on a card calls a new stamp or country.
    func name(_ item: PassportNews.Item) -> String {
        if let country = item.country { return countryName(country.code) }
        return title(item.stamp?.key ?? "")
    }

    // MARK: Countries

    func countryName(_ code: String) -> String { TrackingLocation.countryName(code, language: localizer.language) }

    /// "First reached on 5 October 2026".
    func firstReached(_ country: PassportBook.CountryStamp) -> String {
        localizer.text("passport.firstReached", ["date": PassportDates.fullDay(country.firstAt, language: localizer.language)])
    }

    /// "2 parcels", "1 parcel".
    func parcels(_ count: Int) -> String { localizer.text("passport.parcels.many", ["count": count]) }

    /// A country's details: the day a parcel first reached it and that parcel, then how many went through it.
    func details(_ country: PassportBook.CountryStamp) -> String {
        "\(firstReached(country)) · \(country.label.nonEmpty ?? localizer.text("common.parcel"))\n\(parcels(country.count))"
    }

    /// What a screen reader says of a country: "Japan, First reached on 8 September 2026, 1 parcel, New".
    func accessibilityLabel(_ country: PassportBook.CountryStamp, fresh: Bool) -> String {
        [countryName(country.code), firstReached(country), parcels(country.count), fresh ? localizer.text("passport.new") : nil]
            .compactMap { $0 }.joined(separator: ", ")
    }

    // MARK: Numbers

    /// "November 2026 · 15 parcels", or nil before any month has two parcels.
    func busiestMonth(_ numbers: PassportNumbers) -> String? {
        numbers.busiestMonth.flatMap { busiestMonth($0.month, count: $0.count) }
    }

    /// "11 · most often DHL", or the one carrier's name; nil before any real carrier.
    func carriers(_ numbers: PassportNumbers) -> String? {
        numbers.topCarrier.map { carriers(numbers.carrierCount, top: $0.carrier) }
    }

    /// The busiest month's row as it was shown, from the words noted then ("2026-11 15").
    func busiestMonth(shown words: String) -> String? {
        let parts = words.split(separator: " ", maxSplits: 1)
        guard parts.count == 2, let count = Int(parts[1]) else { return nil }
        return busiestMonth(String(parts[0]), count: count)
    }

    /// The carriers' row as it was shown, from the words noted then ("3 dhl").
    func carriers(shown words: String) -> String? {
        let parts = words.split(separator: " ", maxSplits: 1)
        guard parts.count == 2, let count = Int(parts[0]) else { return nil }
        return carriers(count, top: CarrierID(rawValue: String(parts[1])))
    }

    private func busiestMonth(_ month: String, count: Int) -> String? {
        PassportDates.month(month, language: localizer.language).map { "\($0) · \(parcels(count))" }
    }

    private func carriers(_ count: Int, top: CarrierID) -> String {
        let name = CarrierCatalog.shared.info(for: top, language: localizer.language).displayName
        return count > 1 ? localizer.text("passport.carriersTop", ["count": count, "carrier": name]) : name
    }
}

/// The passport's dates, in the language's own words as the web writes them with its language tags (`en-CH`, `de-CH`…).
enum PassportDates {
    private static var formatters: [String: DateFormatter] = [:]
    private static let lock = NSLock()

    /// The locale the web writes the passport's days and times in: Swiss English, German, French and Italian.
    static func locale(_ language: AppLanguage) -> Locale {
        switch language {
        case .en: Locale(identifier: "en_CH")
        case .de: Locale(identifier: "de_CH")
        case .fr: Locale(identifier: "fr_CH")
        case .it: Locale(identifier: "it_CH")
        default: language.locale
        }
    }

    private static func formatter(_ template: String, ink: Bool = false, language: AppLanguage, timeZone: TimeZone) -> DateFormatter {
        lock.lock(); defer { lock.unlock() }
        let key = "\(language.rawValue)|\(timeZone.identifier)|\(template)|\(ink)"
        if let formatter = formatters[key] { return formatter }
        let formatter = DateFormatter()
        formatter.locale = locale(language)
        formatter.calendar = Calendar(identifier: .gregorian)
        formatter.timeZone = timeZone
        formatter.setLocalizedDateFormatFromTemplate(template)
        if ink { formatter.dateFormat = inkPattern(formatter.dateFormat) }
        formatters[key] = formatter
        return formatter
    }

    /// A date pattern as ink writes it, with the day, the month and the year alone: what the language puts between them
    /// with a space (", ", " 'de' ", the " 'г'." after a year) is one space, "年" and "/" stay.
    static func inkPattern(_ pattern: String) -> String {
        pattern.replacing(#/(?:'(?:[^']|'')*'|[^A-Za-z'])+/#) { $0.output.contains(where: \.isWhitespace) ? " " : String($0.output) }
            .trimmingCharacters(in: .whitespaces)
    }

    /// The day a stamp was earned, as it is written under it: "12 Aug", with the year when the app's dates want it.
    static func day(_ date: Date, language: AppLanguage, now: Date = Date(), timeZone: TimeZone = .current) -> String {
        let written = formatter(Localizer.showsYear(date, now: now) ? "dMMMy" : "dMMM", language: language, timeZone: timeZone).string(from: date)
        return LittleWords.firstOfMonth(written, languageCode: language.rawValue)
    }

    /// The day in full, for the stamp's details and a screen reader: "12 August 2026".
    static func fullDay(_ date: Date, language: AppLanguage, timeZone: TimeZone = .current) -> String {
        LittleWords.firstOfMonth(
            formatter("dMMMMy", language: language, timeZone: timeZone).string(from: date), languageCode: language.rawValue)
    }

    /// A calendar month ("2026-11") in full, as the language names it standing alone: "November 2026", "ноябрь 2026 г.".
    static func month(_ month: String, language: AppLanguage) -> String? {
        let parts = month.split(separator: "-").compactMap { Int($0) }
        guard parts.count == 2, let utc = TimeZone(identifier: "UTC"),
              let date = DateComponents(calendar: Calendar(identifier: .gregorian), timeZone: utc, year: parts[0], month: parts[1], day: 15).date
        else { return nil }
        return formatter("MMMMy", language: language, timeZone: utc).string(from: date)
    }

    /// A country stamp's day, as its ink carries it: "12 AUG 2026", "14 OUT 2026" where the language says "14 de out. de 2026".
    static func inkDay(_ date: Date, language: AppLanguage, timeZone: TimeZone = .current) -> String {
        formatter("dMMMy", ink: true, language: language, timeZone: timeZone).string(from: date)
            .replacingOccurrences(of: ".", with: "").uppercased(with: locale(language))
    }
}

// MARK: - The line on a delivered card

/// The one line a delivered parcel shows under its card while what it earned is not seen yet; it opens the passport.
/// `tucked`: it sits under a card, its top behind the card's lower edge; an archived row has it on its own.
struct NewStampLine: View {
    let parcelID: UUID
    let items: [PassportNews.Item]
    var tucked = true

    @EnvironmentObject private var localizer: Localizer
    @EnvironmentObject private var news: PassportNews
    @Environment(\.openPassport) private var openPassport
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var open = false
    @State private var risen = false
    @State private var popped = false
    @State private var shown = true
    @State private var natural: CGFloat = 52

    private var tuck: CGFloat { tucked ? 18 : 0 }

    var body: some View {
        let copy = PassportStampCopy(localizer: localizer)
        let heading = copy.newsHeading(items.count)
        let names = items.map(copy.name)
        let tone = items.first.map { $0.country.map { PassportData.shared.ink($0.code).tone } ?? $0.stamp?.stamp.tone ?? .green } ?? .green
        Button(action: openPassport) {
            HStack(spacing: 10) {
                Group {
                    if let country = items.first?.country {
                        // A country: its code in a ring of its tone.
                        Text(country.code)
                            .font(.system(size: 10, weight: .bold))
                            .tracking(0.3)
                            .foregroundStyle(tone.ink)
                            .frame(width: 30, height: 30)
                            .overlay(Circle().strokeBorder(tone.ink, lineWidth: 1.4))
                            .accessibilityHidden(true)
                    } else if let stamp = items.first?.stamp {
                        PassportSeal(stamp: stamp.stamp, size: .mini)
                    }
                }
                .scaleEffect(popped ? 1 : 0.6)
                .opacity(popped ? 1 : 0)
                .padding(.leading, 8)
                VStack(alignment: .leading, spacing: 1) {
                    Text(heading).font(.footnote.weight(.semibold)).foregroundStyle(Brand.ink)
                    Text(names.joined(separator: " · "))
                        .font(.caption)
                        .foregroundStyle(Brand.secondaryText)
                        .lineLimit(1)
                        .truncationMode(.tail)
                }
                .padding(.vertical, 7)
                .offset(y: risen ? 0 : 8)
                .opacity(risen ? 1 : 0)
                .frame(maxWidth: .infinity, alignment: .leading)
                Image(systemName: "chevron.right")
                    .font(.caption.weight(.semibold))
                    .foregroundStyle(Brand.secondaryText)
                    .padding(.trailing, 10)
                    .accessibilityHidden(true)
            }
            .frame(minHeight: 44)
            .background(Brand.paper, in: RoundedRectangle(cornerRadius: 12))
            .padding(.top, tuck + 8)
            .padding([.horizontal, .bottom], 8)
            .fixedSize(horizontal: false, vertical: true)
            .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { natural = $0 }
            .frame(height: open ? natural : tuck, alignment: .top)
            .clipped()
            .background(tone.paper, in: UnevenRoundedRectangle(topLeadingRadius: tucked ? 0 : 12, bottomLeadingRadius: tucked ? 18 : 12,
                                                               bottomTrailingRadius: tucked ? 18 : 12, topTrailingRadius: tucked ? 0 : 12))
            .contentShape(Rectangle())
            .opacity(shown ? 1 : 0)
        }
        .buttonStyle(PassportPressStyle())
        .accessibilityLabel("\(heading): \(names.joined(separator: ", "))")
        .onAppear(perform: appear)
    }

    /// Opens 150 ms after the card has settled: the row in 260 ms, its words rising 80 ms later, the mini seal popping
    /// 120 ms after that. With Reduce Motion it fades in at its full height.
    private func appear() {
        let key = "\(parcelID)|\(items.map(\.seen).joined(separator: ","))"
        if news.openedLines.contains(key) {
            open = true; risen = true; popped = true
            return
        }
        news.noteLineOpened(key)
        if reduceMotion {
            open = true; risen = true; popped = true; shown = false
            withAnimation(.linear(duration: 0.2)) { shown = true }
            return
        }
        withAnimation(PassportMotion.move.animation(260, delay: 150)) { open = true }
        withAnimation(PassportMotion.settle.animation(300, delay: 230)) { risen = true }
        withAnimation(PassportMotion.settle.animation(220, delay: 350)) { popped = true }
    }
}

extension View {
    /// A delivered or archived parcel's card with its "New stamp" line under it, while it has one.
    func passportNews(_ items: [PassportNews.Item]?, parcelID: UUID, tucked: Bool = true) -> some View {
        VStack(spacing: tucked ? -18 : 4) {
            self.zIndex(1)
            if let items, !items.isEmpty {
                NewStampLine(parcelID: parcelID, items: items, tucked: tucked)
                    .transition(.opacity)
            }
        }
    }
}
