import Foundation

struct DeliveryWidgetParcel: Codable, Equatable, Hashable, Identifiable, Sendable {
    let id: UUID
    let label: String
    let carrier: String
    let trackingNumber: String
    /// When it is expected ("expected today") or arrived ("today"), as the app words it when it publishes; else its status.
    var detail: String
    /// The day `detail` names without its hours or a window's first day ("expected by Sun 27 Dec"), for a line too narrow
    /// for them. None where it says the same, or from an app that didn't publish it.
    var day: String? = nil
    /// Whether it is out for delivery on a round that has not ended (`isOnDeliveryRound`): the widgets put it first, with
    /// the bicycle.
    var isOutForDelivery: Bool
    /// When that round's day ends (`deliveryRoundDayEnd`): from then on the parcel waits among the others while the app
    /// stays closed. None from an app that didn't publish it.
    var roundEndsAt: Date? = nil
    /// How the rows mark the parcel from then on, with no scan since: in transit again (`Parcel.widgetStage`). None when
    /// they mark it as before, or from an app that didn't publish it.
    var afterRound: DeliveryWidgetStage? = nil
    /// When a delivered parcel arrived: the widget keeps it for a day after.
    var deliveredAt: Date? = nil
    /// The parcel's card, once the app has drawn its pictures: the widget then shows the card rather than words alone.
    var card: DeliveryWidgetCard? = nil
    /// The parcel's stage as the app's list marks it, which the widget shows; none from an app that didn't publish it.
    var stage: DeliveryWidgetStage? = nil
    /// Whether the reader named the parcel: the widget calls one without a name by its carrier.
    var named: Bool? = nil
    /// The detail, section and Next up from each of the next midnights where one changes, which the app writes ahead:
    /// "tomorrow" becomes "today", under Arriving today, while the app stays closed. None from an app that didn't write
    /// them.
    var later: [DeliveryWidgetWording]? = nil
    /// The section of the app's list the parcel is in (`ParcelSectionKind`), which the Parcels widget's sections follow.
    var section: String? = nil
    /// Whether it is the app list's Next up, which leads the Parcels widget's cards and its section there.
    var nextUp: Bool? = nil
    /// The carrier shown, whose truck marks the parcel's row in the Parcels widget's sections.
    var carrierId: String? = nil
    /// Its last tracking steps, latest first, which the Parcels widget shows of a parcel alone in a large widget. Only
    /// the first `DeliveryWidgetSelection.limit` parcels carry them.
    var steps: [DeliveryWidgetStep]? = nil
    /// Whether the app's list marks it with the dot for updates since it was last opened (`showsNewUpdate`), which the
    /// Parcels widget shows too. None while Settings has the mark off, or from an app that didn't publish it.
    var newUpdate: Bool? = nil
    /// Peek AI's words as the app's cards give them ("by 16:00"), and when they stop holding, which the widgets show
    /// after the carrier's date. None while Settings has Peek AI off, or from an app that didn't publish them.
    var peekAi: String? = nil
    var peekAiUntil: Date? = nil
    /// Peek AI's words where they stand apart from the carrier's date, when they differ: "not today" for "unlikely".
    var peekAiAlone: String? = nil
    /// Whether the day may stand for the stage where a line holds one or the other: the day it is expected, which says
    /// so, of a parcel the carrier has. None for the day it arrived, a bare day, a parcel not handed over yet, or one that
    /// needs the reader, whose stage says why.
    var dayAlone: Bool? = nil

    var deepLink: URL {
        URL(string: "peekdeliverytracker://parcel/\(id.uuidString)")!
    }

    /// `deepLink` marked as the widget's (`DeliveryWidgetList.marker`), which the app counts as `widget-open`.
    var widgetLink: URL {
        URL(string: "peekdeliverytracker://parcel/\(id.uuidString)?\(DeliveryWidgetList.marker)")!
    }
}

/// A parcel's detail from a moment on, and its section and whether it is Next up, where the app published them.
struct DeliveryWidgetWording: Codable, Equatable, Hashable, Sendable {
    let from: Date
    let detail: String
    var day: String? = nil
    var section: String? = nil
    var nextUp: Bool? = nil

    var sourceZone: String? = nil

    /// The moment it holds from in `zone`: a midnight where the app wrote it is that day's midnight in `zone`; another
    /// moment, such as the end of a delivery round, is the same instant everywhere.
    func midnight(in zone: TimeZone = .current) -> Date {
        guard let sourceZone, let source = TimeZone(identifier: sourceZone) else { return from }
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = source
        guard calendar.startOfDay(for: from) == from else { return from }
        let day = calendar.dateComponents([.year, .month, .day], from: from)
        calendar.timeZone = zone
        return calendar.date(from: day) ?? from
    }

    /// Whether it words the parcel as `other` does, from whichever moment.
    func says(as other: DeliveryWidgetWording) -> Bool {
        detail == other.detail && day == other.day && section == other.section && nextUp == other.nextUp
    }
}

/// A step of a parcel's tracking: when, the carrier's words as the app's history writes them, where, and its time as
/// the app writes a time.
struct DeliveryWidgetStep: Codable, Equatable, Hashable, Sendable {
    let at: Date
    let text: String
    var place: String? = nil
    /// Empty for a step the carrier dated by its day alone.
    var clock: String? = nil

    /// Its time as the Parcels widget writes it: the time alone on `now`'s day, else after the short weekday
    /// ("Thu 21:40", "jeu 21:40", "Do 21:40").
    func time(now: Date, locale: Locale, calendar: Calendar = .current) -> String {
        let clock = clock ?? at.formatted(Date.FormatStyle(date: .omitted, time: .shortened, timeZone: calendar.timeZone).locale(locale))
        guard !calendar.isDate(at, inSameDayAs: now) else { return clock }
        let formatter = DateFormatter()
        formatter.locale = locale
        formatter.calendar = calendar
        formatter.timeZone = calendar.timeZone
        formatter.dateFormat = "EEE"
        let weekday = weekdayWord(formatter.string(from: at), in: locale)
        return clock.isEmpty ? weekday : "\(weekday) \(clock)"
    }
}

/// A weekday's short name from the system, without its period. Russian writes it small, as the web does, where the
/// system gives "Вт".
func weekdayWord(_ name: String, in locale: Locale) -> String {
    let name = name.replacingOccurrences(of: ".", with: "")
    return locale.language.languageCode?.identifier == "ru" ? name.lowercased(with: locale) : name
}

/// The days the widgets' words follow while the app stays closed: "today", "tomorrow" and "yesterday" change at
/// midnight, and an estimate that has passed gives way to the status. The app list's sections and its Next up change
/// with them: a parcel due today is under Arriving today.
enum DeliveryWidgetDays {
    /// How many midnights ahead the app words the parcels.
    static let ahead = 7

    /// The local midnights after `now`.
    static func midnights(after now: Date, count: Int = ahead, calendar: Calendar = .current) -> [Date] {
        let today = calendar.startOfDay(for: now)
        return (1...max(count, 1)).compactMap { calendar.date(byAdding: .day, value: $0, to: today).map(calendar.startOfDay(for:)) }
    }

    /// The parcel's wording at each of `midnights` where it changes from the one before.
    static func later(
        than first: DeliveryWidgetWording, at midnights: [Date], _ wording: (Date) -> DeliveryWidgetWording
    ) -> [DeliveryWidgetWording]? {
        var last = first
        let changes = midnights.compactMap { midnight -> DeliveryWidgetWording? in
            var next = wording(midnight)
            next.sourceZone = TimeZone.current.identifier
            guard !next.says(as: last) else { return nil }
            last = next
            return next
        }
        return changes.isEmpty ? nil : changes
    }

    /// When the parcels' words change after `now`, the midnight after each of their steps, from which a step's time
    /// names its weekday, and the end of each delivery round: a widget's timeline has an entry at each.
    static func changes(in parcels: [DeliveryWidgetParcel], after now: Date, calendar: Calendar = .current) -> [Date] {
        let worded = parcels.flatMap { $0.later ?? [] }.map { $0.midnight(in: calendar.timeZone) }
        let stepped = parcels.flatMap { $0.steps ?? [] }.compactMap { midnights(after: $0.at, count: 1, calendar: calendar).first }
        let guessed = parcels.compactMap(\.peekAiUntil)
        let rounds = parcels.filter(\.isOutForDelivery).compactMap(\.roundEndsAt)
        return Set((worded + stepped + guessed + rounds).filter { $0 > now }).sorted()
    }
}

/// A parcel's stage as a row of the app's list shows it: the status in the app's words, and the symbol and colour that
/// mark it, the colour light then dark as hex.
struct DeliveryWidgetStage: Codable, Equatable, Hashable, Sendable {
    let status: String
    let symbol: String
    let tint: [String]
    /// The status in shorter words, for a line too narrow for it ("With carrier"). None where they are the same, the
    /// status has none, or from an app that didn't publish them.
    var short: String? = nil
}

/// A parcel's card as the widget shows it. A widget has too little memory to draw the map, so the app draws the card's
/// pictures into the shared container and the widget writes the words over them.
struct DeliveryWidgetCard: Codable, Equatable, Hashable, Sendable {
    /// The card's colour and its words', light then dark, as hex.
    let surface: [String]
    let ink: [String]
    /// The parcel's status, which the card writes before its date.
    let status: String
    /// What the pictures' file names start with. It changes whenever they do.
    let pictures: String
    /// The pictures' pixels per point.
    let scale: Double
}

/// The pictures of a card: its carrier's mark, and its route as a small widget, half a medium one or a whole medium one
/// shows it, across the top of the card.
enum DeliveryWidgetPicture: String, CaseIterable, Sendable {
    case mark, small, half, wide

    static let routes: [DeliveryWidgetPicture] = [.small, .half, .wide]

    /// How far down a card Pip may stand on its route, as a share of the card's width: the card's words start under him,
    /// but on a whole medium widget's, where they stand beside him.
    var pipFloor: Double? {
        switch self {
        case .small: 84.0 / 170
        case .half: 70.0 / 162
        case .wide: 96.0 / 364
        case .mark: nil
        }
    }

    static func folder(appGroupIdentifier: String) -> URL? {
        FileManager.default.containerURL(forSecurityApplicationGroupIdentifier: appGroupIdentifier)?
            .appending(path: "Library/Caches/WidgetCards", directoryHint: .isDirectory)
    }

    func file(of card: DeliveryWidgetCard, dark: Bool, in folder: URL) -> URL {
        folder.appending(path: "\(card.pictures)-\(rawValue)-\(dark ? "dark" : "light").png")
    }
}

/// A carrier's truck, which marks its parcels' rows in the Parcels widget. A widget has too little memory for the
/// carriers' liveries, so the app draws the truck of each carrier the widget lists into the shared container.
enum DeliveryWidgetTruck {
    /// The truck's size in points, as the app's cards draw it, and its pictures' pixels per point.
    static let size = CGSize(width: 27, height: 18)
    static let scale: CGFloat = 3

    static func folder(appGroupIdentifier: String) -> URL? {
        FileManager.default.containerURL(forSecurityApplicationGroupIdentifier: appGroupIdentifier)?
            .appending(path: "Library/Caches/WidgetTrucks", directoryHint: .isDirectory)
    }

    static func file(of carrier: String, dark: Bool, in folder: URL) -> URL {
        folder.appending(path: "\(carrier)-\(dark ? "dark" : "light").png")
    }
}

struct DeliveryWidgetSnapshot: Codable, Equatable, Sendable {
    let generatedAt: Date
    let languageCode: String
    let parcels: [DeliveryWidgetParcel]
}

/// What the widget gallery shows until the app has drawn the reader's own cards: the demo's next deliveries as the app
/// publishes them in each language, with the pictures the app draws for them. The widget bundles them in this folder;
/// the app's tests check them against the demo, and redraw them into the folder `PEEK_WIDGET_SAMPLE` names.
enum DeliveryWidgetSample {
    static let folderName = "WidgetSample"
    static let snapshotsFile = "snapshots.json"
    /// The picture of each shape a sample card shows in: the first card alone in a small widget, both in a medium one,
    /// and both across a large one.
    static func pictures(of index: Int) -> [DeliveryWidgetPicture] { index == 0 ? [.small, .half, .wide] : [.half, .wide] }

    static func snapshot(languageCode: String, in folder: URL) -> DeliveryWidgetSnapshot? {
        guard let data = try? Data(contentsOf: folder.appending(path: snapshotsFile)),
              let snapshots = try? JSONDecoder().decode([String: DeliveryWidgetSnapshot].self, from: data) else { return nil }
        return snapshots[languageCode] ?? snapshots["en"]
    }

    /// Peek AI beside the first sample, which is out for delivery, worked out as the gallery shows it, since it names an
    /// hour: "by 16:00", or two hours on later in the day; none from 20:00, when no courier is still expected.
    static func peekAi(at now: Date, copy: ExtensionLocalizer, uses24HourTime: Bool) -> String? {
        let calendar = Calendar.current
        let hour = calendar.component(.hour, from: now)
        guard hour < 20, let by = calendar.date(bySettingHour: max(16, hour + 2), minute: 0, second: 0, of: now) else { return nil }
        // As the app writes times (`Localizer.clockTime`).
        let formatter = DateFormatter()
        formatter.locale = ExtensionLocalizer.locale(for: copy.languageCode)
        formatter.dateFormat = uses24HourTime ? "HH:mm" : (copy.languageCode == "zh" ? "ah:mm" : "h:mm a")
        if copy.languageCode == "en" { (formatter.amSymbol, formatter.pmSymbol) = ("AM", "PM") }
        return copy.text("peekAi.card.byTime").replacingOccurrences(of: "{{time}}", with: formatter.string(from: by))
    }
}

enum DeliveryWidgetSelection {
    /// How many of the first parcels the app draws cards for and gives their last steps: more than any widget shows as
    /// cards or passes.
    static let limit = 8
    /// How long a delivered parcel stays in the widget.
    static let deliveredFor: TimeInterval = 24 * 60 * 60
    /// How many of a parcel's last steps the Parcels widget shows of it alone, which the first `limit` parcels carry.
    static let steps = 4

    /// The parcels the widget shows, in their order: those out for delivery, then the others on their way as `onTheWay`
    /// orders them, then those delivered within the last day, as `delivered` orders them. The app publishes them all, so
    /// that the widget can count those it has no room for.
    static func parcels(
        onTheWay: [DeliveryWidgetParcel],
        delivered: [DeliveryWidgetParcel],
        now: Date = Date()
    ) -> [DeliveryWidgetParcel] {
        let recent = delivered.filter { isShown($0, now: now) && $0.deliveredAt != nil }
        return onTheWay.filter(\.isOutForDelivery) + onTheWay.filter { !$0.isOutForDelivery } + recent
    }

    /// The parcels the widget shows, in their order, worded for `now`: one whose round has ended since the app published
    /// follows those still out for delivery.
    static func listed(_ parcels: [DeliveryWidgetParcel], now: Date = Date()) -> [DeliveryWidgetParcel] {
        let worded = parcels.filter { isShown($0, now: now) }.map { $0.worded(at: now) }
        return worded.filter(\.isOutForDelivery) + worded.filter { !$0.isOutForDelivery }
    }

    /// A delivered parcel leaves the widget a day after it arrived, whenever the app last published it.
    private static func isShown(_ parcel: DeliveryWidgetParcel, now: Date) -> Bool {
        parcel.deliveredAt.map { isShown(deliveredAt: $0, now: now) } ?? true
    }

    static func isShown(deliveredAt arrived: Date, now: Date) -> Bool { now.timeIntervalSince(arrived) < deliveredFor }
}

/// The Parcels widget: the widgets' parcels as cards, passes, or rows under the app list's sections, by how many there
/// are, and a last line that counts those left out.
enum DeliveryWidgetList {
    /// What marks the widget's links, which the app counts as `widget-open` (`WidgetCounting`) and its routes leave aside.
    static let marker = "from=widget"

    /// Opens the deliveries.
    static let link = URL(string: "peekdeliverytracker://parcels?\(marker)")!

    /// Whether the demo's parcels stand in for the reader's: in the gallery, until there are some. On a placed widget
    /// they would pass for the reader's own.
    static func showsSample(inGallery: Bool, parcels: Int) -> Bool { inGallery && parcels == 0 }

    /// The most a row's mark grows with the text: Home Screen widgets hold their type back at the largest sizes, and a
    /// mark that kept growing would cut the names beside it.
    static func markWidth(_ scaled: CGFloat, from width: CGFloat) -> CGFloat { min(scaled, (width * 1.2).rounded()) }

    enum Size: CaseIterable, Sendable {
        case small, medium, large

        /// More rows than each size could hold in its smallest type, which bounds the layouts the widget measures.
        var mostRows: Int {
            switch self {
            case .small: 6
            case .medium: 12
            case .large: 24
            }
        }

        /// The cards each size holds whole: one; two side by side; three one above another.
        var cards: Int {
            switch self {
            case .small: 1
            case .medium: 2
            case .large: 3
            }
        }
    }

    /// How the widget shows its parcels.
    enum Design: Equatable, Sendable {
        /// Cards, the app list's Next up first.
        case cards
        /// A pass for each parcel, in its carrier's colours.
        case passes
        /// Rows under the app list's sections, each marked with its carrier's truck.
        case sections
    }

    /// The design for `count` parcels: up to `size.cards` of them as cards, up to twice as many as passes, more as rows
    /// under the sections. Each shows every parcel whole up to there: a large widget holds three cards and six passes,
    /// one above another.
    static func design(of count: Int, size: Size) -> Design {
        count <= size.cards ? .cards : count <= size.cards * 2 ? .passes : .sections
    }

    /// The parcels as the cards show them: the app list's Next up first, then the widgets' order.
    static func cardOrder(_ parcels: [DeliveryWidgetParcel]) -> [DeliveryWidgetParcel] {
        parcels.filter { $0.nextUp == true } + parcels.filter { $0.nextUp != true }
    }

    /// The app list's sections, in its order (`ParcelSectionKind`).
    static let sectionKinds = ["attention", "today", "active", "delivered", "returned", "archived"]

    /// A section of the app's list and the parcels under it; of none where the app didn't publish the sections.
    struct Section: Equatable, Sendable {
        let kind: String?
        let parcels: [DeliveryWidgetParcel]
    }

    /// The parcels under the app list's sections, in its order, each with its Next up first, then the widgets' order;
    /// under none, in the widgets' order, where one has no section, as from an app that didn't publish them.
    static func sections(_ parcels: [DeliveryWidgetParcel]) -> [Section] {
        guard !parcels.isEmpty else { return [] }
        guard parcels.allSatisfy({ $0.section.map(sectionKinds.contains) ?? false }) else { return [Section(kind: nil, parcels: parcels)] }
        return sectionKinds.compactMap { kind in
            let under = parcels.filter { $0.section == kind }
            return under.isEmpty ? nil : Section(kind: kind, parcels: cardOrder(under))
        }
    }

    /// A line of the sections' design.
    enum Line: Hashable, Sendable {
        /// A section's kind and how many parcels it has.
        case heading(String, count: Int)
        case row(DeliveryWidgetParcel)
        /// How many parcels are left out.
        case more(Int)

        /// About how tall the line is, against a row's.
        var weight: Double {
            switch self {
            case .heading: 0.6
            case .row: 1
            case .more: 0.5
            }
        }
    }

    /// How many rows the sections' design shows, and in which type.
    struct Layout: Hashable, Sendable {
        let rows: Int
        /// In smaller type.
        let compact: Bool
        /// In a medium widget, down one column with each row on one line, as in a large widget, and without the headings,
        /// as in a small one, rather than in two columns.
        var oneColumn = false
        /// A day on two lines is no larger than at the usual text size, and a stage stays on one.
        var smallDays = false
    }

    /// The layouts a widget tries for `count` parcels, the first that fits being the one it shows: the most rows first,
    /// each in the usual type, then in a small or medium widget in smaller type, and with the days that take two lines
    /// smaller still, as more rows win over larger type. The rows then show every parcel, or the room under the last is
    /// shorter than another row.
    static func layouts(count: Int, size: Size) -> [Layout] {
        stride(from: min(size.mostRows, count), through: 1, by: -1).flatMap { rows in
            [Layout(rows: rows, compact: false)] + (size == .large ? [] : [
                Layout(rows: rows, compact: true), Layout(rows: rows, compact: true, smallDays: true),
            ])
        }
    }

    /// What the widget shows its parcels as.
    enum Fit: Hashable, Sendable {
        /// Every parcel's pass.
        case passes
        case rows(Layout)
    }

    /// What a widget of `design` tries for `count` parcels, the first that fits being the one it shows: every parcel's
    /// pass, for the passes' design, then the most rows that fit (`layouts`). Passes show every parcel or none: where two
    /// cannot stand one above the other, in the shorter widgets of most iPhones or at larger text, the parcels are rows.
    /// In a medium widget, where every parcel's row doesn't fit in two columns either, they try one column in smaller
    /// type before leaving one out.
    static func fits(_ design: Design, count: Int, size: Size) -> [Fit] {
        let rows = layouts(count: count, size: size)
        guard design == .passes else { return rows.map(Fit.rows) }
        let every = rows.prefix { $0.rows == count }
        let oneColumn = size == .medium && !every.isEmpty ? [Layout(rows: count, compact: true, oneColumn: true)] : []
        return [.passes] + (every + oneColumn + rows.dropFirst(every.count)).map(Fit.rows)
    }

    /// The first `rows` parcels under their sections' headings, if the widget has room for them, then a line that counts
    /// the others.
    static func lines(_ sections: [Section], rows: Int, headings: Bool) -> [Line] {
        var lines: [Line] = []
        var left = rows
        for section in sections where left > 0 {
            if headings, let kind = section.kind { lines.append(.heading(kind, count: section.parcels.count)) }
            lines += section.parcels.prefix(left).map(Line.row)
            left -= min(left, section.parcels.count)
        }
        let more = sections.reduce(0) { $0 + $1.parcels.count } - (rows - left)
        return more > 0 ? lines + [.more(more)] : lines
    }

    /// A medium widget's two columns, about as tall as each other, read down the first then the second. A heading never
    /// ends the first; the line that counts the parcels left out always ends the second, as they would follow its last
    /// row. A single row and its heading take one column.
    static func columns(_ lines: [Line]) -> [[Line]] {
        let total = lines.reduce(0) { $0 + $1.weight }
        var split = 0
        var height = 0.0
        while split < lines.count - 1, height + lines[split].weight / 2 < total / 2 {
            height += lines[split].weight
            split += 1
        }
        if split > 0, case .heading = lines[split - 1] { split -= 1 }
        return split == 0 ? [lines] : [Array(lines.prefix(split)), Array(lines.dropFirst(split))]
    }
}

extension String {
    /// The words as they open a line: a day the app writes to follow a status, "tomorrow", takes a capital there.
    func openingLine(in locale: Locale) -> String {
        prefix(1).uppercased(with: locale) + dropFirst()
    }

    /// The words on two lines, the hours on the second ("Expected Wed 30 Dec," over "14:00–16:00"), then as even as the
    /// spaces allow ("Received" over "by carrier"). A date Chinese writes without a space breaks before its weekday
    /// ("预计10月10日" over "周六送达"). None for a single word.
    var onTwoLines: [String] {
        if !contains(" ") {
            return range(of: "日周").map { [replacingCharacters(in: $0, with: "日\n周")] } ?? []
        }
        let spaces = indices.filter { self[$0] == " " }
        func longer(_ space: Index) -> Int { Swift.max(distance(from: startIndex, to: space), distance(from: space, to: endIndex) - 1) }
        let hours = spaces.last { $0 > startIndex && self[index(before: $0)] == "," }
        let even = spaces.min { longer($0) < longer($1) }
        return [hours, even].compactMap(\.self).map { self[..<$0] + "\n" + self[index(after: $0)...] }
    }

    /// The words on three lines as even as the spaces allow, for the narrowest rows ("Ожидается" over "до завтра" over
    /// "включительно"). None for fewer than three words.
    var onThreeLines: [String] {
        let words = split(separator: " ")
        let ways = words.indices.dropFirst().flatMap { second in
            words.indices.dropFirst(second + 1).map { third in
                [words[..<second], words[second..<third], words[third...]].map { $0.joined(separator: " ") }
            }
        }
        func widest(_ lines: [String]) -> Int { lines.map(\.count).max() ?? 0 }
        return ways.min { widest($0) < widest($1) }.map { [$0.joined(separator: "\n")] } ?? []
    }
}

extension DeliveryWidgetParcel {
    /// The parcel as the widgets word it at `date`: as the app wrote it for the last midnight before it, without Peek
    /// AI's words once they no longer hold, and in transit again once its round's day is over.
    func worded(at date: Date) -> DeliveryWidgetParcel {
        var parcel = self
        if let until = peekAiUntil, until <= date { (parcel.peekAi, parcel.peekAiAlone) = (nil, nil) }
        let roundOver = roundEndsAt.map { $0 <= date } ?? false
        if roundOver { parcel.isOutForDelivery = false }
        if let wording = later?.last(where: { $0.midnight() <= date }) {
            (parcel.detail, parcel.day) = (wording.detail, wording.day)
            parcel.section = wording.section ?? section
            parcel.nextUp = wording.nextUp ?? nextUp
        }
        if roundOver, let after = afterRound, let stage {
            if parcel.detail == stage.status { parcel.detail = after.status }
            parcel.card = card.map {
                $0.status == stage.status
                    ? DeliveryWidgetCard(surface: $0.surface, ink: $0.ink, status: after.status, pictures: $0.pictures, scale: $0.scale) : $0
            }
            parcel.stage = after
        }
        return parcel
    }

    /// The name the widget gives the parcel: its own, else its carrier's.
    var listName: String { named == false ? carrier : label }

    /// Whether `detail` names both ends of a window between days, as the app writes one: "expected tomorrow – Wed 30 Dec".
    var isBetweenDays: Bool { detail.contains(" – ") }

    /// The parcel's stage, and the day it is expected or arrived when the app knows one. Published by an app that
    /// didn't publish the stage, the parcel reads as its detail.
    var listLine: (status: String, day: String?) {
        guard let stage else { return (detail, nil) }
        return (stage.status, detail == stage.status ? nil : detail)
    }
}

struct DeliveryWidgetSharedStore {
    /// The Parcels widget's kind. It keeps the name of the Next delivery widget it replaced: the widgets readers placed
    /// carry it.
    static let kind = "NextDeliveryWidget"
    /// The kind the Parcels widget had while it stood beside Next delivery, which the widgets readers placed then carry:
    /// on the iPhone and iPad the widget answers to it too, out of the gallery (`EarlierParcelListWidget`).
    static let earlierKind = "ParcelListWidget"
    /// The kinds the app reloads when the parcels change.
    static let kinds = [kind, earlierKind]
    static let defaultAppGroupIdentifier = "group.com.plhery.PeekDeliveryTracker"

    private static let languageKey = "sdt.deliveryWidget.language.v1"
    /// Set while Settings has Peek AI off, which the widget gallery's sample follows.
    private static let peekAiOffKey = "sdt.deliveryWidget.peekAiOff.v1"
    private static let snapshotKey = "sdt.deliveryWidget.snapshot.v1"
    /// The days a placed widget drew its parcels, which the app sends at its next open (`noteShown`, `takeShownDays`).
    private static let shownDaysKey = "sdt.deliveryWidget.shownDays.v1"
    private let defaults: UserDefaults

    init?(appGroupIdentifier: String, fallbackToStandard: Bool = false) {
        if FileManager.default.containerURL(
            forSecurityApplicationGroupIdentifier: appGroupIdentifier
        ) != nil,
           let defaults = UserDefaults(suiteName: appGroupIdentifier) {
            self.defaults = defaults
        } else if fallbackToStandard {
            // Personal Team builds cannot carry App Group entitlements: the app then
            // keeps the widgets' data in its own defaults.
            defaults = .standard
        } else {
            return nil
        }
    }

    init(defaults: UserDefaults) {
        self.defaults = defaults
    }

    var languageCode: String? {
        defaults.string(forKey: Self.languageKey)
    }

    /// Whether the reader shows Peek AI's estimates, as Settings has it.
    var showsPeekAi: Bool { !defaults.bool(forKey: Self.peekAiOffKey) }

    func setShowsPeekAi(_ shown: Bool) {
        defaults.set(!shown, forKey: Self.peekAiOffKey)
    }

    var snapshot: DeliveryWidgetSnapshot? {
        guard let data = defaults.data(forKey: Self.snapshotKey) else { return nil }
        return try? JSONDecoder().decode(DeliveryWidgetSnapshot.self, from: data)
    }

    func setLanguageCode(_ languageCode: String) {
        defaults.set(languageCode, forKey: Self.languageKey)
    }

    @discardableResult
    func save(_ snapshot: DeliveryWidgetSnapshot) -> Bool {
        guard let data = try? JSONEncoder().encode(snapshot) else { return false }
        defaults.set(data, forKey: Self.snapshotKey)
        return true
    }

    func clearSnapshot() {
        defaults.removeObject(forKey: Self.snapshotKey)
    }

    /// Notes the day a placed widget drew its parcels, as the device's calendar names it ("2026-12-19"): the app sends a
    /// `widget-show` for each day at its next open (`takeShownDays`), as the web's widget counts the days the board
    /// showed it. Fourteen days at most.
    func noteShown(at date: Date, calendar: Calendar = .current) {
        let day = Self.day(date, calendar: calendar)
        var days = defaults.stringArray(forKey: Self.shownDaysKey) ?? []
        guard !days.contains(day) else { return }
        days.append(day)
        defaults.set(Array(days.suffix(14)), forKey: Self.shownDaysKey)
    }

    /// The days noted before today's, which are then forgotten: today's waits until it is over, so that each day counts
    /// once, however often the app opens on it.
    func takeShownDays(before date: Date, calendar: Calendar = .current) -> [String] {
        let today = Self.day(date, calendar: calendar)
        let days = defaults.stringArray(forKey: Self.shownDaysKey) ?? []
        let over = days.filter { $0 < today }
        if !over.isEmpty { defaults.set(days.filter { $0 >= today }, forKey: Self.shownDaysKey) }
        return over
    }

    static func day(_ date: Date, calendar: Calendar) -> String {
        let parts = calendar.dateComponents([.year, .month, .day], from: date)
        return String(format: "%04d-%02d-%02d", parts.year ?? 0, parts.month ?? 0, parts.day ?? 0)
    }

    static func appGroupIdentifier(bundle: Bundle = .main) -> String {
        let configured = bundle.object(forInfoDictionaryKey: "SDTAppGroupIdentifier") as? String
        guard let configured,
              !configured.isEmpty,
              !configured.contains("$(") else {
            return defaultAppGroupIdentifier
        }
        return configured
    }
}
