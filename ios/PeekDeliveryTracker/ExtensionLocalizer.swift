import Foundation
import os

/// The app's copy in its extensions, which can't reach the app's Localizer. Each extension
/// bundles its own Localization.json; a key missing in one language falls back to English.
struct ExtensionLocalizer {
    let languageCode: String
    private let dictionaries: [String: [String: String]]

    /// Every language's copy, which the app's `Localizer` switches between.
    static let bundledDictionaries: [String: [String: String]] = bundled(reading: nil).dictionaries

    /// English, the fallback, and `languageCode` from the bundled copy, each language read once.
    init(languageCode: String) {
        self.init(languageCode: languageCode, dictionaries: Self.bundled(reading: ["en", languageCode]).dictionaries)
    }

    init(languageCode: String, dictionaries: [String: [String: String]]) {
        self.languageCode = languageCode
        self.dictionaries = dictionaries
    }

    init(savedLanguageCode: String?) {
        self.init(languageCode: Self.languageCode(
            saved: savedLanguageCode,
            preferred: Locale.preferredLanguages,
            available: Self.bundled(reading: ["en"]).languages
        ))
    }

    /// The bundled copy as far as it has been read. An extension shows one language, and decoding all eleven takes
    /// about 8 MB of a widget's 30, so it reads English and the language it shows alone, from the mapped file.
    struct Bundled: Decodable {
        static let wanted = CodingUserInfoKey(rawValue: "wanted")!
        var languages: Set<String> = []
        var dictionaries: [String: [String: String]] = [:]

        init() {}

        /// The file's languages, and the copy of those the decoder's `wanted` names, or of all when it names none.
        init(from decoder: Decoder) throws {
            let file = try decoder.container(keyedBy: Language.self)
            let wanted = decoder.userInfo[Self.wanted] as? Set<String>
            languages = Set(file.allKeys.map(\.stringValue))
            for key in file.allKeys where wanted?.contains(key.stringValue) ?? true {
                dictionaries[key.stringValue] = try file.decode([String: String].self, forKey: key)
            }
        }

        private struct Language: CodingKey {
            let stringValue: String
            var intValue: Int? { nil }
            init(stringValue: String) { self.stringValue = stringValue }
            init?(intValue: Int) { nil }
        }
    }

    private static let read = OSAllocatedUnfairLock(initialState: Bundled())

    /// The bundled copy with the `wanted` languages the file has read, or every language when nil.
    private static func bundled(reading wanted: Set<String>?) -> Bundled {
        read.withLock { read in
            let known = !read.languages.isEmpty
            let missing = (wanted ?? read.languages).filter { read.dictionaries[$0] == nil && (!known || read.languages.contains($0)) }
            if known, missing.isEmpty { return read }
            let decoder = JSONDecoder()
            if known || wanted != nil { decoder.userInfo[Bundled.wanted] = missing }
            guard let url = Bundle.main.url(forResource: "Localization", withExtension: "json"),
                  let data = try? Data(contentsOf: url, options: .alwaysMapped),
                  let decoded = try? decoder.decode(Bundled.self, from: data) else {
                return read
            }
            read.languages = decoded.languages
            read.dictionaries.merge(decoded.dictionaries) { kept, _ in kept }
            return read
        }
    }

    /// The language saved by the app, else the first of the device's languages Peek speaks (`language(tag:)`),
    /// else English.
    static func languageCode(saved: String?, preferred: [String], available: Set<String>) -> String {
        ([saved].compactMap { $0 } + preferred.compactMap(language(tag:))).first { available.contains($0) } ?? "en"
    }

    /// The language a device's language tag names, as Peek's languages are named and as the web reads a tag
    /// (`tagLocale`): Portuguese from Brazil is `pt-br` and any other `pt`; Chinese is `zh`, Simplified Chinese,
    /// unless it is written in Traditional characters (`Hant`, or no script and Taiwan, Hong Kong or Macau),
    /// which Peek doesn't speak; any other language is its first subtag, which Peek may not speak either.
    static func language(tag: String) -> String? {
        let subtags = tag.trimmingCharacters(in: .whitespacesAndNewlines).lowercased()
            .replacingOccurrences(of: "_", with: "-")
            .split(separator: "-", omittingEmptySubsequences: false).map(String.init)
        guard let language = subtags.first, !language.isEmpty else { return nil }
        let rest = subtags.dropFirst()
        switch language {
        case "pt":
            return rest.contains("br") ? "pt-br" : "pt"
        case "zh":
            let script = rest.first { $0.count == 4 && $0.allSatisfy { $0.isASCII && $0.isLetter } }
            let traditional = script.map { $0 == "hant" } ?? rest.contains { ["tw", "hk", "mo"].contains($0) }
            return traditional ? nil : "zh"
        default:
            return language
        }
    }

    /// The locale dates and numbers take in a language: Portuguese is Portugal's, Brazilian Portuguese
    /// Brazil's and Chinese Simplified Chinese.
    static func locale(for languageCode: String) -> Locale {
        switch languageCode {
        case "pt": Locale(identifier: "pt-PT")
        case "pt-br": Locale(identifier: "pt-BR")
        case "zh": Locale(identifier: "zh-Hans")
        default: Locale(identifier: languageCode)
        }
    }

    func text(_ key: String) -> String {
        dictionaries[languageCode]?[key]
            ?? dictionaries["en"]?[key]
            ?? key
    }

    /// A text with its values, as the app's `Localizer` fills it.
    func text(_ key: String, _ values: [String: String]) -> String {
        LittleWords.filled(text(key), values, languageCode: languageCode)
    }

    /// A counted text with its count, in the form the app's `Localizer` picks for it: `key` is its `.many` form.
    func text(_ key: String, count: Int) -> String {
        let base = key.hasSuffix(".many") ? String(key.dropLast(5)) : key
        let form = Self.countForm(Double(count), languageCode: languageCode)
        let messages = dictionaries[languageCode] ?? dictionaries["en"]
        let chosen = form == "other" || messages?["\(base).\(form)"] == nil ? key : "\(base).\(form)"
        return text(chosen).replacingOccurrences(of: "{{count}}", with: String(count))
    }

    /// The form a count takes, as the web picks it (`translateMessage`): a whole count in Polish, Russian or Ukrainian
    /// takes CLDR's `one`, `few` or `many`, any other count `one` for exactly 1 and `other` otherwise. Russian's and
    /// Ukrainian's `one` also counts 21, 31 and 101, so their copy writes the number.
    static func countForm(_ count: Double, languageCode: String) -> String {
        if count == 1 { return "one" }
        guard languageCode == "pl" || languageCode == "ru" || languageCode == "uk", count.isFinite, count >= 0, count.rounded(.towardZero) == count else {
            return "other"
        }
        // 2–4 take the few form, except 12–14; in Russian and Ukrainian 1 takes the one form, except 11.
        let last = count.truncatingRemainder(dividingBy: 10)
        let lastTwo = count.truncatingRemainder(dividingBy: 100)
        if languageCode == "ru" || languageCode == "uk", last == 1, lastTwo != 11 { return "one" }
        return (2...4).contains(last) && !(12...14).contains(lastTwo) ? "few" : "many"
    }
}
