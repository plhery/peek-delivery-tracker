import Foundation

/// The little words, spaces and full stops a language writes otherwise beside some values, by the rules of the web
/// (`filled` in src/lib/messages.ts; `firstOfMonth`, `sentences`, `ended` and `nameList` in src/lib/format.ts) and of
/// Android (LittleWords.kt). The app, its extensions and the notification service fill their texts here.
enum LittleWords {
    private struct Rule {
        /// The word that stands before a value, up to the value. Its group is the part that stays.
        let word: String
        /// How a value starts that asks for the other form.
        let before: NSRegularExpression
        /// What follows the group before such a value.
        let written: String

        init(_ word: String, before: String, written: String) {
            self.word = word
            self.before = LittleWords.expression(before)
            self.written = written
        }
    }

    /// French drops the e of "de" and "que" before a vowel: "En attente d’Amazon", "qu’UPS"; a y before a vowel is a
    /// consonant ("de Yodel"), and an h is left alone, as most names keep it aspirated. Italian writes "ad" before an a
    /// ("Annunciato ad Amazon"), and Ukrainian "об" before eleven ("об 11:05"). One o'clock is singular: "a la 1:10",
    /// "à 1:10", and Italian's "all’1:10", which keeps "alle 01:10". A calendar day takes its article, and "hier" or
    /// "mañana" none: "depuis le lun 21 déc", "para el lun 21 dic", "Saiu para distribuição na seg 4 jan". Portugal says
    /// a carrier's or a shop's name with its article: `portugueseNames`.
    private static let rules: [String: [Rule]] = {
        let portuguese = [Rule("(?<!\\p{L})([àa]|da)s ", before: "^0?1:", written: " ")]
        return [
            "fr": [
                Rule("(?<!\\p{L})([dD]|[qQ]u)e ",
                     before: "^(?i:[aeiouàâäéèêëîïôöùûüœæ]|y(?![aeiouàâäéèêëîïôöùûü]))", written: "’"),
                Rule("(?<!\\p{L})([dD]epuis|[pP]our) ", before: "^(?:lun|mar|mer|jeu|ven|sam|dim) [0-9]", written: " le "),
            ],
            "it": [
                Rule("(?<![\\p{L}’])([aA]) ", before: "^(?i:[aàáâäå])", written: "d "),
                Rule("(?<!\\p{L})((?:al|dal|del)?l)e ", before: "^1:", written: "’"),
            ],
            "es": [
                Rule("(?<!\\p{L})(la)s ", before: "^0?1:", written: " "),
                Rule("(?<!\\p{L})([pP]ara) ", before: "^(?:lun|mar|mié|jue|vie|sáb|dom) [0-9]", written: " el "),
            ],
            "pt": portuguese + [
                Rule(portugueseDay, before: "^(?:seg|ter|qua|qui|sex)\\p{L}* [0-9](?!.* – )", written: " na "),
                Rule(portugueseDay, before: "^(?:sáb|dom)\\p{L}* [0-9](?!.* – )", written: " no "),
            ] + portugueseNames,
            "pt-br": portuguese,
            "uk": [Rule("(?<!\\p{L})([оО]) ", before: "^11(?![0-9])", written: "б ")],
        ]
    }()

    /// What Portugal says before a weekday's "na" or "no": "Chega na seg 4 jan", but "Chega seg 4 jan – qua 6 jan".
    private static let portugueseDay =
        "(?<!\\p{L})(distribuição|levantamento|[cC]hega|[eE]ntregue|abre|[eE]ncomendado|[aA]dicionado|prevista|provável) "

    /// The names Portugal says with an article, by the article: "À espera da DHL", "seguimento dos CTT", "pedido no
    /// AliExpress". A name covers the longer ones it starts ("DHL Express"), but no list ("DHL e UPS"). A name whose
    /// gender nobody can be sure of is not here and keeps the bare word: "de iMile". Brazil writes no article at all.
    private static let portugueseNames: [Rule] = [
        (article: "a", names: "4PX|Amazon(?! order)|Asendia|Azul Cargo Express|BRT|bpost|Cainiao|Celeritas|China Post|Chronopost|Correos(?! de| Panamá)|CTT Express|Delnext|Deutsche Post|DHL|DPD|Ecoscooting|Envialia|Evri|FedEx|GLS|Hermes|InPost|J&T|Jadlog|JD Logistics|Landmark Global|La Poste|Loggi|Mondial Relay|MRW|NACEX|Paack|Packeta|PostNL|PostNord|Poste Italiane|Rangel|Royal Mail|Santos e Vale|Sending|SEUR|SF Express|Shein|SkyPostal|SPX|Swiss Post|Temu(?! order)|TIPSA|TNT|Torrestir|Total Express|UPS|USPS|Vasp Expresso|Vinted|Yanwen|YTO|YunExpress|Zeleris|ZTO"),
        (article: "o", names: "AliExpress|eBay"),
        (article: "os", names: "Correios|CTT(?! Express)"),
    ].flatMap { article, names in
        // Beside its verb a plural name stays bare, as the text's verb is singular: "O que diz a DHL", "O que diz CTT".
        let besideVerb = article == "os" ? "" : "|só|diz|que|postal,|agora,"
        return [
            ("([dD])e ", "\(article) "), ("()em ", "n\(article) "), ("([pP])or ", "el\(article) "),
            ("()a ", article == "a" ? "à " : "a\(article) "),
            ("([cC]om|para|ou|[cC]ontacta|contactar|consultar|[uU]sar|Desligar|Escolheste\(besideVerb)) ", " \(article) "),
        ].map { word, written in
            Rule("(?<!\\p{L})\(word)(?=\\{\\{(?:carriers?|picked|shop|platform)\\}\\})",
                 before: "^(?:\(names))(?= |$)(?!.*(?:,| e| ou) )", written: written)
        }
    }

    /// A message with its values written in, its little words suited to them. A value with a full stop of its own ends
    /// the sentence with it: "a la 1:10 p. m.", not "p. m..". All in one pass, so that braces in a value stay as they are
    /// written: a reader may name a parcel "Gift {{carrier}}".
    static func filled(_ message: String, _ values: [String: String], languageCode: String) -> String {
        guard !values.isEmpty, message.contains("{{") else { return message }
        let message = suited(message, values, languageCode: languageCode)
        var (written, rest) = ("", message[...])
        while let open = rest.range(of: "{{"), let close = rest[open.upperBound...].range(of: "}}") {
            let value = values[String(rest[open.upperBound..<close.lowerBound])]
            written += rest[..<open.lowerBound]
            written += value ?? String(rest[open.lowerBound..<close.upperBound])
            rest = rest[close.upperBound...]
            if value?.hasSuffix(".") == true, rest.hasPrefix(".") { rest = rest.dropFirst() }
        }
        return written + rest
    }

    /// What a message says before and after one value, suited to it, for a value drawn in a type of its own.
    static func around(_ message: String, _ name: String, value: String, languageCode: String) -> (before: String, after: String) {
        let message = suited(message, [name: value], languageCode: languageCode)
        guard let slot = message.range(of: placeholder(name)) else { return (message, "") }
        return (String(message[..<slot.lowerBound]), String(message[slot.upperBound...]))
    }

    /// A message ready for its values: the little words and spaces beside them suited to what they say.
    private static func suited(_ message: String, _ values: [String: String], languageCode: String) -> String {
        var message = message
        for rule in rules[languageCode] ?? [] {
            for (name, value) in values where matches(rule.before, value) {
                message = replaced(message, rule.word + pattern(name), with: "$1\(rule.written)\(placeholder(name))")
            }
        }
        return languageCode == "zh" ? chineseSpaces(message, values) : message
    }

    /// Chinese sets a space between its characters and Latin letters or digits, and none between two characters,
    /// whatever the value: "预计今天 07:00 送达", "预计明天送达", "由 DHL 派送", "由顺丰派送".
    private static func chineseSpaces(_ message: String, _ values: [String: String]) -> String {
        values.reduce(message) { message, value in
            let (pattern, placeholder) = (pattern(value.key), placeholder(value.key))
            var message = message
            if matches(startsChinese, value.value) {
                message = replaced(message, "(?<=\\p{Script=Han}) \(pattern)", with: placeholder)
            }
            if matches(endsChinese, value.value) {
                message = replaced(message, "\(pattern) (?=\\p{Script=Han})", with: placeholder)
            } else if matches(endsLatin, value.value) {
                message = replaced(message, "\(pattern)(?=\\p{Script=Han})", with: "\(placeholder) ")
            }
            return message
        }
    }

    /// A day and its month as the system writes them ("1 janvier 2027"), with the first of the month as the language says
    /// it, where a bare "1" reads as a mistake: "1er janvier", "1º de janeiro".
    static func firstOfMonth(_ written: String, languageCode: String) -> String {
        guard let first = ["fr": "1er", "pt-br": "1º"][languageCode],
              let day = written.range(of: "(?<![0-9])1(?= \\p{L})", options: .regularExpression) else { return written }
        return written.replacingCharacters(in: day, with: first)
    }

    /// Sentences one after another. Chinese sets no space after its own full stop or question mark.
    static func sentences(_ parts: String?...) -> String {
        replaced(parts.compactMap { $0?.isEmpty == false ? $0 : nil }.joined(separator: " "), "(?<=[。？！]) ", with: "")
    }

    /// A line as a sentence, with the full stop of its language unless it ends one already.
    static func ended(_ line: String, languageCode: String) -> String {
        line.last.map { ".!?…。！？".contains($0) } ?? false ? line : line + (languageCode == "zh" ? "。" : ".")
    }

    /// Names as a list in the reader's language: "DHL, UPS and DPD". Chinese sets its "and" off from Latin names.
    static func nameList(_ names: [String], locale: Locale) -> String {
        let formatter = ListFormatter()
        formatter.locale = locale
        guard let list = formatter.string(from: names) else { return names.joined(separator: ", ") }
        guard names.count > 1, let last = names.last, list.hasSuffix("和\(last)") else { return list }
        let before = matches(endsLatin, names[names.count - 2]) ? " " : ""
        let after = matches(startsLatin, last) ? " " : ""
        return "\(list.dropLast(last.count + 1))\(before)和\(after)\(last)"
    }

    private static let startsChinese = expression("^\\p{Script=Han}")
    private static let endsChinese = expression("\\p{Script=Han}\\z")
    private static let startsLatin = expression("^[\\p{Script=Latin}0-9]")
    private static let endsLatin = expression("[\\p{Script=Latin}0-9]\\z")

    private static func placeholder(_ name: String) -> String { "{{\(name)}}" }

    private static func pattern(_ name: String) -> String { NSRegularExpression.escapedPattern(for: placeholder(name)) }

    private static func expression(_ pattern: String) -> NSRegularExpression { try! NSRegularExpression(pattern: pattern) }

    private static func matches(_ expression: NSRegularExpression, _ text: String) -> Bool {
        expression.firstMatch(in: text, range: NSRange(text.startIndex..., in: text)) != nil
    }

    private static func replaced(_ text: String, _ pattern: String, with template: String) -> String {
        text.replacingOccurrences(of: pattern, with: template, options: .regularExpression)
    }
}
