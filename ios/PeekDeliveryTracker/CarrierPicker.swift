import SwiftUI

/// What the carrier pickers show: search over names, other names and countries,
/// the A–Z sections, and the carriers someone used before. Mirrors
/// `src/lib/carrierPicker.ts`.
enum CarrierPickerSearch {
    struct Result: Equatable {
        let carrier: CarrierID
        let score: Double
        /// Character offsets of the query in the name, when the name itself matched.
        let highlight: Range<Int>?
        /// The other name that matched, when only that name did.
        let alias: String?
    }

    struct LetterSection: Equatable {
        let letter: String
        let carriers: [CarrierID]
    }

    /// Lower case without accents, one character for each character, so a match can be highlighted.
    static func fold(_ value: String) -> String {
        String(value.map { character in
            let folded = String(character).folding(options: [.diacriticInsensitive, .caseInsensitive], locale: nil)
            return folded.count == 1 ? folded.first! : character
        })
    }

    private static func isLetterOrDigit(_ character: Character) -> Bool {
        character.isLetter || character.isNumber
    }

    private static func compact(_ value: String) -> String {
        String(fold(value).filter(isLetterOrDigit))
    }

    /// The first match of `query` in `text`, as a character offset; only one that starts a word when asked.
    private static func offset(of query: String, in text: String, startingWord: Bool) -> Int? {
        let characters = Array(text)
        let needle = Array(query)
        guard !needle.isEmpty, needle.count <= characters.count else { return nil }
        for index in 0...(characters.count - needle.count) where Array(characters[index..<index + needle.count]) == needle {
            if !startingWord || index == 0 || !isLetterOrDigit(characters[index - 1]) { return index }
        }
        return nil
    }

    static func match(
        _ carrier: CarrierID,
        definition: CarrierDefinition,
        query: String,
        countryNames: (String) -> [String]
    ) -> Result? {
        let folded = fold(query.trimmingCharacters(in: .whitespacesAndNewlines))
        guard !folded.isEmpty else { return nil }
        let squeezed = compact(query)
        // The Latin name, which stands under a name in the reader's own writing, is searched like that name.
        let names = [definition.displayName, definition.latinName].compactMap(\.self)
        let aliases = definition.aliases ?? []
        func lit(_ start: Int, _ score: Double) -> Result {
            Result(carrier: carrier, score: score, highlight: start..<start + folded.count, alias: nil)
        }
        func plain(_ score: Double, alias: String? = nil) -> Result {
            Result(carrier: carrier, score: score, highlight: nil, alias: alias)
        }
        for (index, written) in names.enumerated() {
            func found(_ start: Int, _ score: Double) -> Result { index == 0 ? lit(start, score) : plain(score) }
            let name = fold(written)
            if name.hasPrefix(folded) { return found(0, 0) }
            if let word = offset(of: folded, in: name, startingWord: true), word > 0 { return found(word, 1) }
            if !squeezed.isEmpty, compact(written).hasPrefix(squeezed) { return plain(1.5) }
        }
        if let alias = aliases.first(where: {
            offset(of: folded, in: fold($0), startingWord: true) != nil || (!squeezed.isEmpty && compact($0).hasPrefix(squeezed))
        }) {
            return plain(2, alias: alias)
        }
        for (index, written) in names.enumerated() {
            if let inside = offset(of: folded, in: fold(written), startingWord: false), inside > 0 { return index == 0 ? lit(inside, 3) : plain(3) }
            if squeezed.count > 1, compact(written).contains(squeezed) { return plain(3.5) }
        }
        if let alias = aliases.first(where: { fold($0).contains(folded) }) { return plain(4, alias: alias) }
        let inCountry = (definition.countries ?? []).contains { code in
            countryNames(code).contains { offset(of: folded, in: fold($0), startingWord: true) != nil }
        }
        return inCountry ? plain(5) : nil
    }

    /// The host of a web address, with or without its scheme and without its "www.".
    private static func host(of address: String) -> String {
        let bare = address.range(of: "://").map { address[$0.upperBound...] } ?? address[...]
        let host = bare.prefix { !"/?#:".contains($0) }.lowercased()
        return host.hasPrefix("www.") ? String(host.dropFirst(4)) : host
    }

    /// The carriers whose site a pasted address is on: the one a tracking page's address names, then the ones with a page
    /// (to track on, to type a number in or for help) on that very host, then on another of the same site ("dpd.de" for
    /// tracking.dpd.de).
    private static func atAddress(_ query: String, catalog: CarrierCatalog, language: AppLanguage) -> [Result] {
        guard query.range(of: #"^(https?://)?([\p{L}\p{N}-]+\.)+\p{L}{2,}(:\d+)?([/?#]\S*)?$"#,
                          options: [.regularExpression, .caseInsensitive]) != nil else { return [] }
        let host = host(of: query)
        let linked = catalog.parse(query).carrier
        return catalog.selectableCarriers.compactMap { carrier in
            func found(_ score: Double) -> Result { Result(carrier: carrier, score: score, highlight: nil, alias: nil) }
            if carrier == linked { return found(-2) }
            let definition = catalog.info(for: carrier, language: language)
            let own = [definition.trackingURLTemplate, definition.trackingSearchURL, definition.helpURL].compactMap { $0.map(Self.host) }
            if own.contains(host) { return found(-1) }
            return own.contains { $0.hasSuffix(".\(host)") || host.hasSuffix(".\($0)") } ? found(-0.5) : nil
        }
    }

    /// Carriers matching a query, best first: the name's start, a word in it, an
    /// other name ("Colissimo", "Hugger"), anywhere in the name, then a country.
    /// The carriers that fit the number rank a little higher. The address of a
    /// tracking page, or of a carrier's site, finds the carriers it belongs to.
    static func search(
        _ query: String,
        catalog: CarrierCatalog,
        language: AppLanguage,
        preferred: Set<CarrierID> = []
    ) -> [Result] {
        let names = countryNames(language)
        let located = atAddress(query.trimmingCharacters(in: .whitespacesAndNewlines), catalog: catalog, language: language)
        return (!located.isEmpty ? located : catalog.selectableCarriers.compactMap { carrier -> Result? in
            let definition = catalog.info(for: carrier, language: language)
            guard let found = match(carrier, definition: definition, query: query, countryNames: names) else { return nil }
            return Result(carrier: carrier, score: found.score - (preferred.contains(carrier) ? 0.3 : 0),
                          highlight: found.highlight, alias: found.alias)
        })
        .sorted { left, right in
            if left.score != right.score { return left.score < right.score }
            return compare(catalog.info(for: left.carrier, language: language).displayName,
                           catalog.info(for: right.carrier, language: language).displayName, language) == .orderedAscending
        }
    }

    /// Every name a country is searched by: the reader's and the English one.
    static func countryNames(_ language: AppLanguage) -> (String) -> [String] {
        { code in
            let local = TrackingLocation.countryName(code, language: language)
            let english = TrackingLocation.countryName(code, language: .en)
            return local == english ? [local] : [local, english]
        }
    }

    private static func compare(_ left: String, _ right: String, _ language: AppLanguage) -> ComparisonResult {
        left.compare(right, options: [.caseInsensitive, .diacriticInsensitive, .numeric], locale: language.locale)
    }

    /// Characters that open carriers' names with another reading than their usual one: 厦门 is Xiamen, 长江 Changjiang,
    /// 重庆 Chongqing, 秘鲁 Bilu (Peru).
    private static let readInNames = ["厦": "X", "廈": "X", "长": "C", "長": "C", "重": "C", "秘": "B"]

    /// The letter a name is filed under: its first, without accents, and for a Chinese character the first of its pinyin
    /// (中 under Z).
    static func initial(_ name: String, language: AppLanguage) -> String {
        let first = String(name.prefix(1))
        if let letter = readInNames[first] { return letter }
        let chinese = first.range(of: #"^\p{Han}"#, options: .regularExpression) != nil
        let letter = chinese ? String((first.applyingTransform(.mandarinToLatin, reverse: false) ?? first).prefix(1)) : first
        return fold(letter).uppercased(with: language.locale)
    }

    /// Carriers by initial, in the reader's alphabet; names starting with a digit come last under "#". Chinese names
    /// stand among the Latin ones, each under the letter its pinyin starts with.
    static func letterSections(catalog: CarrierCatalog, language: AppLanguage) -> [LetterSection] {
        let sorted = catalog.selectableCarriers.sorted {
            compare(catalog.info(for: $0, language: language).displayName,
                    catalog.info(for: $1, language: language).displayName, language) == .orderedAscending
        }
        var lettered: [String: [CarrierID]] = [:]
        var other: [CarrierID] = []
        for carrier in sorted {
            let letter = initial(catalog.info(for: carrier, language: language).displayName, language: language)
            if letter.count == 1, letter.first?.isLetter == true {
                lettered[letter, default: []].append(carrier)
            } else {
                other.append(carrier)
            }
        }
        let sections = lettered.map { LetterSection(letter: $0.key, carriers: $0.value) }
            .sorted { compare($0.letter, $1.letter, language) == .orderedAscending }
        return other.isEmpty ? sections : sections + [LetterSection(letter: "#", carriers: other)]
    }

    /// The line under a carrier's name: its Latin name where the name above is in the reader's own writing, then its countries.
    static func carrierLine(_ definition: CarrierDefinition, name: (String) -> String) -> String {
        [definition.latinName ?? "", countryLine(definition.countries ?? [], name: name)].filter { !$0.isEmpty }.joined(separator: " · ")
    }

    /// A carrier's countries: its first two countries, with how many
    /// more. Networks across many countries (Amazon) show none; the line would not
    /// tell them apart.
    static func countryLine(_ countries: [String], name: (String) -> String) -> String {
        guard !countries.isEmpty, countries.count <= 5 else { return "" }
        let names = countries.prefix(2).map(name).joined(separator: " · ")
        return countries.count > 2 ? "\(names) +\(countries.count - 2)" : names
    }

    /// The carriers of someone's latest parcels, newest first, each once.
    /// The carriers a number fits, the reader's country's first: those based there, then those that also serve it, as
    /// recognition ranks a country hint (`countryMatch`). Otherwise detection's order stands.
    static func inReaderCountryFirst(_ carriers: [CarrierID], country: String?, catalog: CarrierCatalog) -> [CarrierID] {
        guard let country else { return carriers }
        func rank(_ carrier: CarrierID) -> Int {
            let countries = catalog.info(for: carrier).countries ?? []
            return countries.first == country ? 0 : countries.contains(country) ? 1 : 2
        }
        // Swift's sort is not stable: the index keeps detection's order within a rank.
        return carriers.enumerated()
            .sorted { (rank($0.element), $0.offset) < (rank($1.element), $1.offset) }
            .map(\.element)
    }

    static func usedCarriers(_ parcels: [Parcel], catalog: CarrierCatalog, limit: Int = 3) -> [CarrierID] {
        var used: [CarrierID] = []
        for parcel in parcels.sorted(by: { $0.createdAt > $1.createdAt }) where used.count < limit {
            if catalog.info(for: parcel.carrier).selectable, !used.contains(parcel.carrier) { used.append(parcel.carrier) }
        }
        return used
    }
}

/// Choose one of the catalog's carriers: automatic detection first when it is
/// offered, then the sections the caller passes (the carriers that fit the
/// number, the ones used before), then every carrier from A to Z with a letter
/// index. Searching covers names, other names and countries.
///
/// The sections keep the order they opened with: an answer that arrives while
/// the list is open only changes tags and the automatic row's text, so nothing
/// moves under the reader's finger.
struct CarrierPickerView: View {
    struct PickerSection: Identifiable, Equatable {
        let id: String
        let title: String
        let carriers: [CarrierID]
    }

    struct Tag: Equatable {
        let label: String
        /// A carrier that knows the number, rather than one still being asked.
        let found: Bool
    }

    struct Automatic: Equatable {
        let description: String
        let recommended: Bool
        let busy: Bool
    }

    /// Nil while automatic detection is chosen.
    let selection: CarrierID?
    let automatic: Automatic?
    let tags: [CarrierID: Tag]
    let onSelect: (CarrierID?) -> Void

    @EnvironmentObject private var localizer: Localizer
    @Environment(\.dismiss) private var dismiss
    @Environment(\.dynamicTypeSize) private var dynamicTypeSize
    @ObservedObject private var catalog = CarrierCatalog.shared
    @State private var query = ""
    @State private var openingSections: [PickerSection]

    init(
        selection: CarrierID?,
        automatic: Automatic? = nil,
        sections: [PickerSection],
        tags: [CarrierID: Tag] = [:],
        onSelect: @escaping (CarrierID?) -> Void
    ) {
        self.selection = selection
        self.automatic = automatic
        self.tags = tags
        self.onSelect = onSelect
        _openingSections = State(initialValue: sections.filter { !$0.carriers.isEmpty })
    }

    var body: some View {
        ScrollViewReader { proxy in
            List {
                if trimmedQuery.isEmpty {
                    if let automatic {
                        Section { automaticRow(automatic) }
                    }
                    ForEach(openingSections) { section in
                        Section {
                            ForEach(section.carriers) { carrier in row(carrier) }
                        } header: {
                            Text(section.title).foregroundStyle(Brand.secondaryText)
                        }
                    }
                    ForEach(letterSections, id: \.letter) { section in
                        Section {
                            ForEach(section.carriers) { carrier in row(carrier) }
                        } header: {
                            Text(section.letter).foregroundStyle(Brand.secondaryText)
                        }
                        .id(Self.letterID(section.letter))
                    }
                } else if results.isEmpty {
                    Section {
                        Text(localizer.text("picker.empty", ["query": trimmedQuery]))
                            .foregroundStyle(Brand.secondaryText)
                    }
                } else {
                    Section {
                        ForEach(results, id: \.carrier) { result in
                            row(result.carrier, highlight: result.highlight, alias: result.alias)
                        }
                    } header: {
                        Text(localizer.text("picker.results.many", ["count": results.count])).foregroundStyle(Brand.secondaryText)
                    }
                }
            }
            // Rows keep clear of the letter rail's touch strip.
            .contentMargins(.trailing, trimmedQuery.isEmpty ? LetterRail.width : 20, for: .scrollContent)
            .overlay(alignment: .trailing) {
                if trimmedQuery.isEmpty {
                    LetterRail(letters: letterSections.map(\.letter), label: localizer.text("picker.jump")) { letter in
                        proxy.scrollTo(Self.letterID(letter), anchor: .top)
                    }
                }
            }
        }
        .searchable(
            text: $query,
            placement: .navigationBarDrawer(displayMode: .always),
            prompt: localizer.text("picker.search", ["count": catalog.selectableCarriers.count])
        )
        .autocorrectionDisabled()
        .textInputAutocapitalization(.never)
        .navigationTitle(localizer.text("add.carrier"))
        .navigationBarTitleDisplayMode(.inline)
    }

    private static func letterID(_ letter: String) -> String { "letter:\(letter)" }

    private var trimmedQuery: String { query.trimmingCharacters(in: .whitespacesAndNewlines) }

    private var results: [CarrierPickerSearch.Result] {
        CarrierPickerSearch.search(trimmedQuery, catalog: catalog, language: localizer.language,
                                   preferred: Set(openingSections.first?.carriers ?? []))
    }

    private var letterSections: [CarrierPickerSearch.LetterSection] {
        CarrierPickerSearch.letterSections(catalog: catalog, language: localizer.language)
    }

    private func choose(_ carrier: CarrierID?) {
        onSelect(carrier)
        dismiss()
    }

    private func automaticRow(_ automatic: Automatic) -> some View {
        // At the largest text sizes the tag stands above the description, which then has the whole width, and the
        // symbol gives its room to the words.
        let stacked = dynamicTypeSize.isAccessibilitySize
        let layout = stacked
            ? AnyLayout(VStackLayout(alignment: .leading, spacing: 3))
            : AnyLayout(HStackLayout(alignment: .firstTextBaseline, spacing: 6))
        return Button { choose(nil) } label: {
            HStack(spacing: 12) {
                if !stacked {
                    Group {
                        if automatic.busy {
                            ProgressView().controlSize(.small)
                        } else {
                            Image(systemName: "wand.and.sparkles")
                                .foregroundStyle(ExperimentalPalette.ochre)
                                .accessibilityHidden(true)
                        }
                    }
                    .frame(width: 27)
                }
                VStack(alignment: .leading, spacing: 3) {
                    Text(localizer.text("add.detect"))
                        .foregroundStyle(Brand.ink)
                    layout {
                        if automatic.recommended {
                            tag(localizer.text("picker.recommended"), found: false, wraps: stacked)
                        }
                        Text(automatic.description)
                            .font(.caption)
                            .foregroundStyle(Brand.secondaryText)
                            .fixedSize(horizontal: false, vertical: true)
                    }
                }
                Spacer(minLength: 8)
                if selection == nil { checkmark }
            }
            .contentShape(Rectangle())
        }
        .listRowBackground(selection == nil ? ExperimentalPalette.ochreSurface : nil)
        .accessibilityAddTraits(selection == nil ? .isSelected : [])
        .accessibilityIdentifier("carrierPicker.automatic")
    }

    private func row(_ carrier: CarrierID, highlight: Range<Int>? = nil, alias: String? = nil) -> some View {
        let definition = catalog.info(for: carrier, language: localizer.language)
        let subtitle = alias.map { localizer.text("picker.alias", ["name": $0]) }
            ?? CarrierPickerSearch.carrierLine(definition) {
                TrackingLocation.countryName($0, language: localizer.language)
            }
        let selected = selection == carrier
        let identity = CarrierVisualIdentity.of(carrier, language: localizer.language)
        return Button { choose(carrier) } label: {
            // At the largest text sizes the tag goes under the name, which then has the row's width.
            HStack(spacing: 12) {
                CarrierTruckMark(identity: identity)
                VStack(alignment: .leading, spacing: 2) {
                    nameLines(definition.displayName, highlight: highlight, subtitle: subtitle)
                    if dynamicTypeSize.isAccessibilitySize, let tag = tags[carrier] {
                        self.tag(tag.label, found: tag.found, wraps: true).padding(.top, 3)
                    }
                }
                Spacer(minLength: 8)
                if !dynamicTypeSize.isAccessibilitySize, let tag = tags[carrier] { self.tag(tag.label, found: tag.found) }
                if selected { checkmark }
            }
            .contentShape(Rectangle())
        }
        .listRowBackground(selected ? ExperimentalPalette.ochreSurface : nil)
        .accessibilityLabel(definition.displayName)
        .accessibilityValue([subtitle, tags[carrier]?.label ?? ""].filter { !$0.isEmpty }.joined(separator: ", "))
        .accessibilityAddTraits(selected ? [.isButton, .isSelected] : .isButton)
    }

    /// A carrier's name, and its Latin name and countries or the other name it was found by.
    @ViewBuilder private func nameLines(_ name: String, highlight: Range<Int>?, subtitle: String) -> some View {
        Text(highlighted(name, highlight))
            .foregroundStyle(Brand.ink)
        if !subtitle.isEmpty {
            Text(subtitle)
                .font(.caption)
                .foregroundStyle(Brand.secondaryText)
        }
    }

    private var checkmark: some View {
        Image(systemName: "checkmark")
            .font(.body.weight(.semibold))
            .foregroundStyle(ExperimentalPalette.ochre)
            .accessibilityHidden(true)
    }

    /// A tag that `wraps` may take several lines, in a rounded box rather than a capsule.
    private func tag(_ label: String, found: Bool, wraps: Bool = false) -> some View {
        Text(label)
            .font(.caption2.weight(.semibold))
            .foregroundStyle(found ? ExperimentalPalette.delivered : Brand.secondaryText)
            .padding(.horizontal, 8)
            .padding(.vertical, 2)
            .background(found ? ExperimentalPalette.deliveredSurface : Brand.cream,
                        in: wraps ? AnyShape(RoundedRectangle(cornerRadius: 8, style: .continuous)) : AnyShape(Capsule()))
            .fixedSize(horizontal: !wraps, vertical: true)
    }

    private func highlighted(_ name: String, _ range: Range<Int>?) -> AttributedString {
        var attributed = AttributedString(name)
        guard let range, range.upperBound <= name.count else { return attributed }
        let start = attributed.characters.index(attributed.startIndex, offsetBy: range.lowerBound)
        let end = attributed.characters.index(start, offsetBy: range.count)
        attributed[start..<end].backgroundColor = Brand.accent.opacity(0.45)
        attributed[start..<end].font = .body.weight(.semibold)
        return attributed
    }
}

/// The A–Z beside the list. The system's section index answers only a thin
/// strip at the screen's edge; this one takes a thumb-wide strip, jumps as soon
/// as it is pressed and follows a finger sliding along it, one tick per letter,
/// with the letter shown beside the finger.
struct LetterRail: View {
    let letters: [String]
    let label: String
    let onLetter: (String) -> Void

    @State private var current: String?
    @State private var announced = 0

    /// Apple's minimum touch target; the letters sit near the edge inside it.
    static let width: CGFloat = 44
    private static let padding: CGFloat = 12

    var body: some View {
        GeometryReader { geometry in
            let available = geometry.size.height - Self.padding * 2
            let rowHeight = min(16, max(8, available / CGFloat(max(letters.count, 1))))
            VStack(spacing: 0) {
                ForEach(letters, id: \.self) { letter in
                    Text(letter)
                        .font(.system(size: min(11, rowHeight * 0.72), weight: .semibold))
                        .foregroundStyle(letter == current ? Brand.background : ExperimentalPalette.ochre)
                        .frame(width: 20, height: rowHeight)
                        .background {
                            if letter == current {
                                RoundedRectangle(cornerRadius: 5).fill(ExperimentalPalette.ochre)
                            }
                        }
                }
            }
            .padding(.trailing, 4)
            .padding(.vertical, Self.padding)
            .frame(width: Self.width, alignment: .trailing)
            .contentShape(Rectangle())
            .overlay(alignment: .topLeading) { bubble(rowHeight: rowHeight) }
            .gesture(
                DragGesture(minimumDistance: 0)
                    .onChanged { value in select(Int(((value.location.y - Self.padding) / rowHeight).rounded(.down))) }
                    .onEnded { _ in current = nil }
            )
            .frame(width: geometry.size.width, height: geometry.size.height, alignment: .trailing)
        }
        .frame(width: Self.width)
        .sensoryFeedback(.selection, trigger: current) { _, letter in letter != nil }
        .accessibilityElement()
        .accessibilityLabel(label)
        .accessibilityValue(letters.indices.contains(announced) ? letters[announced] : "")
        .accessibilityAdjustableAction { direction in
            switch direction {
            case .increment: announced = min(announced + 1, letters.count - 1)
            case .decrement: announced = max(announced - 1, 0)
            @unknown default: return
            }
            if letters.indices.contains(announced) { onLetter(letters[announced]) }
        }
    }

    private func select(_ index: Int) {
        guard !letters.isEmpty else { return }
        // Past either end the first or last letter holds.
        let letter = letters[min(max(index, 0), letters.count - 1)]
        guard letter != current else { return }
        current = letter
        onLetter(letter)
    }

    @ViewBuilder
    private func bubble(rowHeight: CGFloat) -> some View {
        if let current, let index = letters.firstIndex(of: current) {
            Text(current)
                .font(.title2.weight(.semibold))
                .foregroundStyle(Brand.background)
                .frame(width: 52, height: 52)
                .background(Brand.ink, in: Circle())
                .offset(x: -64, y: Self.padding + CGFloat(index) * rowHeight + rowHeight / 2 - 26)
                .allowsHitTesting(false)
                .accessibilityHidden(true)
        }
    }
}
