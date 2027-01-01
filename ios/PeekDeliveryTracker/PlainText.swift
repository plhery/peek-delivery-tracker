import Foundation

/// A number, and a text that holds one, as the number rules expect them: what a copy, a phone's keyboard or a mail
/// program adds around and inside a number is taken away, and no word or line break changes. The shared engine's
/// plainText.ts reads the same.
enum PlainText {
    // A date after a dash or a mark: "24.12.2026", "2026-12-24", "12月24日".
    private static let date =
        "(?:(?:[0-9]{1,2}\\.[0-9]{1,2}\\.[0-9]{4}|[0-9]{1,2}-[0-9]{1,2}-[0-9]{4}|[0-9]{4}-[0-9]{1,2}-[0-9]{1,2})(?![0-9])|[0-9]{1,2}月)"

    // JavaScript's `\s`.
    private static let space =
        "\\x{09}-\\x{0D}\\x{20}\\x{A0}\\x{1680}\\x{2000}-\\x{200A}\\x{2028}\\x{2029}\\x{202F}\\x{205F}\\x{3000}\\x{FEFF}"

    // Marks no reader sees, a zero-width space above all, where a page lets a line break. A soft hyphen is inside a word.
    private static let marks = "(?:(?!\\x{AD})\\p{Cf})+"

    // The dashes longer than a hyphen, a sentence's as often as a number's.
    static let longDashes = "\\x{2012}-\\x{2015}\\x{2212}\\x{FE58}"
    private static let long = "[\(longDashes)]"
    private static let behind = "(?<=[\\p{L}0-9])"

    // The long-vowel mark, on the same key as a Japanese keyboard's hyphen.
    private static let longVowel = expression("(?<=[0-9])ー(?=[0-9])")
    private static let unseen = expression("\\p{Cf}")

    // The spaces inside a line but the plain one.
    private static let wideSpace = expression("[\\x{A0}\\x{1680}\\x{2000}-\\x{200A}\\x{202F}\\x{205F}\\x{3000}]")
    private static let anyDash = expression("[\\p{Pd}\\x{2212}]")

    // Between two groups of a number that has not had ten characters yet: "1Z99<mark>9AA1<mark>0123".
    private static let marksInNumber = expression(
        "(?<=[0-9][A-Z]{0,3}|(?<![A-Za-z0-9_])[A-Z]{1,4})(?<!(?:[A-Za-z0-9][.-]?){10})\(marks)(?!\(date))(?=[A-Z]{0,3}[0-9])"
    )
    private static let marksBetween = expression("\(behind)\(marks)(?=[\\p{L}0-9])")

    // A no-break hyphen and its like.
    private static let hyphen = expression("\(behind)[\\x{2010}\\x{2011}\\x{FE63}\\x{FF0D}](?=[\\p{L}0-9])")
    private static let longDash = expression(long)
    // Before a digit, or before the country of a postal number: "RR–123456785–DE".
    private static let dashInNumber = expression(
        "\(behind)\(long)(?=[0-9])"
            + "|(?<=(?<![\\p{L}0-9])[A-Z]{2}(?:[\(space).\(longDashes)-]?[0-9]){9})\(long)(?=[A-Z]{2}(?![\\p{L}0-9]))"
    )
    private static let dashBeforeDay = expression(
        "(?:(?:\(behind)[\(space)]+|(?<![^\(space)]))[0-9]{1,2})?\(behind)\(long)(?=\(date))[0-9.月-]+(?:日|(?![0-9]))"
    )
    private static let dashApart = expression("[\(space)]\(long)[\(space)]")
    private static let separators = expression("[\(space).-]")

    /// Every pattern here is written out above, and the parsing tests read through each of them.
    private static func expression(_ pattern: String) -> NSRegularExpression {
        try! NSRegularExpression(pattern: pattern)
    }

    private static func replacing(_ expression: NSRegularExpression, in text: String, with replacement: String) -> String {
        expression.stringByReplacingMatches(
            in: text, range: NSRange(location: 0, length: text.utf16.count),
            withTemplate: NSRegularExpression.escapedTemplate(for: replacement)
        )
    }

    private static func holds(_ expression: NSRegularExpression, _ text: String) -> Bool {
        expression.firstMatch(in: text, range: NSRange(location: 0, length: text.utf16.count)) != nil
    }

    private static func isPlain(_ text: String) -> Bool { text.utf8.allSatisfy { (0x20...0x7E).contains($0) } }

    /// The letters and digits a Japanese or Chinese keyboard writes full width, as plain ones.
    private static func halfWidth(_ text: String) -> String {
        var plain = String.UnicodeScalarView()
        for scalar in text.unicodeScalars {
            switch scalar.value {
            case 0xFF10...0xFF19, 0xFF21...0xFF3A, 0xFF41...0xFF5A: plain.append(Unicode.Scalar(UInt8(scalar.value - 0xFEE0)))
            default: plain.append(scalar)
            }
        }
        return String(plain)
    }

    private static func narrow(_ text: String) -> String {
        let hyphenated = replacing(longVowel, in: halfWidth(text), with: "-")
        return replacing(wideSpace, in: replacing(unseen, in: hyphenated, with: ""), with: " ")
    }

    /// A number without the marks no reader sees (a zero-width space, the direction marks a phone copies with it, a
    /// soft hyphen), with plain spaces and hyphens, and with plain letters and digits: "１２３４－５６７８" reads "1234-5678".
    static func number(_ raw: String) -> String {
        isPlain(raw) ? raw : replacing(anyDash, in: narrow(raw), with: "-")
    }

    /// A text as `number` reads a number, but for what can part a number from the next word: an unseen mark is a space
    /// there ("1Z999AA10123456784<mark>Delivered"), and a long dash stays ("1234567891—keep it").
    static func text(_ raw: String) -> String {
        isPlain(raw) ? raw : replacing(hyphen, in: narrow(replacing(marksBetween, in: raw, with: " ")), with: "-")
    }

    /// The text with the marks inside a number's groups left out, nil without one: "1Z99<mark>9AA1<mark>0123".
    static func withoutMarksInNumbers(_ text: String) -> String? {
        guard !isPlain(text), holds(marksInNumber, text) else { return nil }
        return replacing(marksInNumber, in: text, with: "")
    }

    /// The two readings of a text whose long dash stands before a digit or a postal number's country, nil without one:
    /// the dash parts two things as a line's end does, in "1234567891–2 boxes", or it is a number's hyphen, as in
    /// "810–12345675". A day behind a dash is neither, so it is left out: "123456789012–24.12.2026", "24–26.12.2026".
    static func dashReadings(_ text: String) -> (parted: String, joined: String)? {
        guard !isPlain(text), holds(dashInNumber, text) else { return nil }
        let undated = replacing(dashBeforeDay, in: text, with: "")
        return (replacing(dashInNumber, in: undated, with: "\n"), replacing(dashInNumber, in: undated, with: "-"))
    }

    /// Whether a long dash stands between two spaces, so that it is a sentence's: "1234567891 – 24.12.2026".
    static func holdsDashApart(_ text: String) -> Bool { !isPlain(text) && holds(dashApart, text) }

    /// Whether a number holds a long dash.
    static func holdsLongDash(_ number: String) -> Bool { !isPlain(number) && holds(longDash, number) }

    /// Whether a long dash stands beside the number in the text, so that what is behind the dash can be a part of it. The
    /// number may be printed in groups there: "1234 5678 9012–3" for 123456789012.
    static func besideDash(_ text: String, number: String) -> Bool {
        let characters = replacing(separators, in: number, with: "").map { NSRegularExpression.escapedPattern(for: String($0)) }
        let whole = text as NSString
        guard let printed = try? NSRegularExpression(
            pattern: characters.joined(separator: "[\(space).-]*"), options: .caseInsensitive
        ).firstMatch(in: text, range: NSRange(location: 0, length: whole.length))?.range else { return false }
        let neighbours = [printed.location - 1, NSMaxRange(printed)].filter { (0..<whole.length).contains($0) }
        return neighbours.contains { holdsLongDash(whole.substring(with: NSRange(location: $0, length: 1))) }
    }
}
